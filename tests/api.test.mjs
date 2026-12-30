import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { afterEach, beforeEach, describe, it } from 'node:test';
import { setPoolForTesting } from '../src/lib/db.js';
import { setFetchForTesting } from '../src/lib/mailer.js';
import { GET as getHealth } from '../src/app/api/health/route.js';
import { POST as postBooking } from '../src/app/api/bookings/route.js';
import { POST as postContact } from '../src/app/api/contact/route.js';

function createMockPool({ executeImpl, queryImpl } = {}) {
  const executed = [];
  return {
    executed,
    async query(sql, params) {
      if (queryImpl) return queryImpl(sql, params);
      return [[{ 1: 1 }], []];
    },
    async execute(sql, params) {
      executed.push({ sql, params });
      if (executeImpl) return executeImpl(sql, params);
      return [{ insertId: 1, affectedRows: 1 }, []];
    },
    async end() {},
  };
}

function makeJsonRequest(url, body, ip = '10.0.0.1') {
  return new Request(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-forwarded-for': ip,
    },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });
}

function getFutureDateIso(daysAhead = 7) {
  return new Date(Date.now() + daysAhead * 86400000).toISOString().slice(0, 10);
}

describe('ParadoxPackers MySQL API Routes & Notifications', () => {
  const originalEnv = { ...process.env };

  beforeEach(() => {
    setPoolForTesting(null);
    setFetchForTesting(null);
    delete process.env.GOOGLE_SCRIPT_URL;
    delete process.env.GOOGLE_SCRIPT_SECRET;
    delete process.env.SMTP_HOST;
    delete process.env.SMTP_USER;
    delete process.env.SMTP_PASS;
  });

  afterEach(() => {
    setPoolForTesting(null);
    setFetchForTesting(null);
    process.env = { ...originalEnv };
  });

  it('SQL schema file defines idempotent bookings and contacts tables', () => {
    const schemaPath = path.resolve(process.cwd(), 'database', 'schema.sql');
    const sql = fs.readFileSync(schemaPath, 'utf8');
    assert.match(sql, /CREATE TABLE IF NOT EXISTS bookings/i);
    assert.match(sql, /CREATE TABLE IF NOT EXISTS contacts/i);
    assert.match(sql, /'1 RK'/);
    assert.match(sql, /UNIQUE KEY uq_bookings_booking_id/i);
  });

  it('GET /api/health reports disconnected when MySQL env is not configured', async () => {
    delete process.env.MYSQL_HOST;
    delete process.env.MYSQL_DATABASE;
    delete process.env.MYSQL_USER;

    const res = await getHealth(
      new Request('http://localhost/api/health', {
        headers: { 'x-forwarded-for': '10.0.0.2' },
      })
    );
    const data = await res.json();

    assert.equal(res.status, 200);
    assert.equal(data.status, 'ok');
    assert.equal(data.database, 'disconnected');
    assert.equal(data.emailConfigured, false);
    assert.ok(data.databaseError);
  });

  it('GET /api/health reports connected and emailConfigured=true when Google Apps Script is configured', async () => {
    setPoolForTesting(createMockPool());
    process.env.GOOGLE_SCRIPT_URL = 'https://script.google.com/macros/s/test-id/exec';
    process.env.GOOGLE_SCRIPT_SECRET = 'super-secret-token';

    const res = await getHealth(
      new Request('http://localhost/api/health', {
        headers: { 'x-forwarded-for': '10.0.0.3' },
      })
    );
    const data = await res.json();

    assert.equal(res.status, 200);
    assert.equal(data.database, 'connected');
    assert.equal(data.databaseError, null);
    assert.equal(data.emailConfigured, true);
  });

  it('POST /api/bookings creates a booking using parameterized SQL queries when notifications are unconfigured', async () => {
    const mockPool = createMockPool({
      executeImpl: async (sql) => {
        if (sql.startsWith('SELECT 1')) return [[], []];
        return [{ insertId: 42, affectedRows: 1 }, []];
      },
    });
    setPoolForTesting(mockPool);

    const res = await postBooking(
      makeJsonRequest(
        'http://localhost/api/bookings',
        {
          name: "Aarav <script>Patel</script> O'Reilly",
          phone: '8369876686',
          email: 'customer@example.com',
          pickupLocation: 'Bhayander',
          dropLocation: 'Borivali',
          propertyType: '1 RK',
          movingDate: getFutureDateIso(5),
          services: ['Packing', 'Transportation'],
          message: "Call before arrival'; DROP TABLE bookings; --",
        },
        '10.0.0.4'
      )
    );
    const body = await res.json();

    assert.equal(res.status, 201);
    assert.equal(body.success, true);
    assert.match(body.bookingId, /^PPM-\d{8}-[A-F0-9]{6}$/);
    assert.equal(body.data.propertyType, '1 RK');
    assert.deepEqual(body.data.services, ['Packing', 'Transportation']);
    assert.equal(body.emailStatus.configured, false);
    assert.equal(body.emailStatus.ownerNotified, false);
    assert.equal(body.emailStatus.appsScript.configured, false);
    assert.equal(body.emailStatus.appsScript.sent, false);

    assert.equal(mockPool.executed.length, 2);
    assert.match(mockPool.executed[0].sql, /SELECT 1 AS found FROM bookings WHERE booking_id = \?/);
    assert.match(mockPool.executed[1].sql, /INSERT INTO bookings/);

    const insertParams = mockPool.executed[1].params;
    assert.equal(insertParams[1], "Aarav scriptPatel/script O'Reilly");
    assert.equal(insertParams[2], '+918369876686');
    assert.equal(insertParams[6], '1 RK');
    assert.equal(insertParams[8], JSON.stringify(['Packing', 'Transportation']));
    assert.equal(insertParams[9], "Call before arrival'; DROP TABLE bookings; --");
  });

  it('POST /api/bookings sends Google Apps Script notification, follows 302 ContentService redirect, and hides secret', async () => {
    const mockPool = createMockPool({
      executeImpl: async (sql) => {
        if (sql.startsWith('SELECT 1')) return [[], []];
        return [{ insertId: 101, affectedRows: 1 }, []];
      },
    });
    setPoolForTesting(mockPool);

    process.env.GOOGLE_SCRIPT_URL = 'https://script.google.com/macros/s/deploy-123/exec';
    process.env.GOOGLE_SCRIPT_SECRET = 'secret-value-never-leak';

    const fetchCalls = [];
    setFetchForTesting(async (url, options) => {
      fetchCalls.push({ url, options });
      if (fetchCalls.length === 1) {
        return new Response('', {
          status: 302,
          headers: {
            location: 'https://script.googleusercontent.com/macros/echo?user_content_key=abc',
          },
        });
      }
      return new Response(JSON.stringify({ success: true, status: 'sent' }), {
        status: 200,
        headers: { 'content-type': 'application/json' },
      });
    });

    const movingDate = getFutureDateIso(6);
    const res = await postBooking(
      makeJsonRequest(
        'http://localhost/api/bookings',
        {
          name: 'Meera Kulkarni',
          phone: '9820123456',
          email: 'meera@example.com',
          pickupLocation: 'Mira Road',
          dropLocation: 'Borivali',
          propertyType: '2 BHK',
          movingDate,
          services: ['Packing', 'Loading', 'Transportation'],
          message: 'Ground floor to 4th floor with lift',
        },
        '10.0.0.13'
      )
    );
    const rawResponseText = await res.text();
    const body = JSON.parse(rawResponseText);

    assert.equal(res.status, 201);
    assert.equal(body.success, true);
    assert.equal(body.emailStatus.configured, true);
    assert.equal(body.emailStatus.ownerNotified, true);
    assert.equal(body.emailStatus.appsScript.configured, true);
    assert.equal(body.emailStatus.appsScript.sent, true);
    assert.equal(rawResponseText.includes('secret-value-never-leak'), false);
    assert.equal(rawResponseText.includes('deploy-123'), false);

    assert.equal(fetchCalls.length, 2);
    assert.equal(fetchCalls[0].url, 'https://script.google.com/macros/s/deploy-123/exec');
    assert.equal(fetchCalls[0].options.method, 'POST');
    assert.equal(fetchCalls[0].options.redirect, 'manual');

    const sentPayload = JSON.parse(fetchCalls[0].options.body);
    assert.equal(sentPayload.token, 'secret-value-never-leak');
    assert.equal(sentPayload.type, 'booking');
    assert.equal(sentPayload.data.name, 'Meera Kulkarni');
    assert.equal(sentPayload.data.email, 'meera@example.com');
    assert.equal(sentPayload.data.phone, '+919820123456');
    assert.equal(sentPayload.data.pickupLocation, 'Mira Road');
    assert.equal(sentPayload.data.dropLocation, 'Borivali');
    assert.equal(sentPayload.data.propertyType, '2 BHK');
    assert.equal(sentPayload.data.movingDate, movingDate);
    assert.deepEqual(sentPayload.data.services, ['Packing', 'Loading', 'Transportation']);
    assert.equal(sentPayload.data.message, 'Ground floor to 4th floor with lift');

    assert.equal(
      fetchCalls[1].url,
      'https://script.googleusercontent.com/macros/echo?user_content_key=abc'
    );
    assert.equal(fetchCalls[1].options.method, 'GET');
    assert.equal(fetchCalls[1].options.body, undefined);
  });

  it('POST /api/bookings still saves to MySQL (201) if Google Apps Script delivery fails or times out', async () => {
    const mockPool = createMockPool({
      executeImpl: async (sql) => {
        if (sql.startsWith('SELECT 1')) return [[], []];
        return [{ insertId: 102, affectedRows: 1 }, []];
      },
    });
    setPoolForTesting(mockPool);

    process.env.GOOGLE_SCRIPT_URL = 'https://script.google.com/macros/s/deploy-err/exec';
    process.env.GOOGLE_SCRIPT_SECRET = 'secret-should-stay-hidden';

    setFetchForTesting(async () => {
      const err = new Error('The operation was aborted');
      err.name = 'AbortError';
      throw err;
    });

    const res = await postBooking(
      makeJsonRequest(
        'http://localhost/api/bookings',
        {
          name: 'Vikram Joshi',
          phone: '8369876686',
          pickupLocation: 'Dahisar',
          dropLocation: 'Bhayander',
          propertyType: '1 BHK',
          movingDate: getFutureDateIso(3),
          services: ['Transportation'],
        },
        '10.0.0.14'
      )
    );
    const rawResponseText = await res.text();
    const body = JSON.parse(rawResponseText);

    assert.equal(res.status, 201);
    assert.equal(body.success, true);
    assert.match(body.bookingId, /^PPM-\d{8}-[A-F0-9]{6}$/);
    assert.equal(body.emailStatus.configured, true);
    assert.equal(body.emailStatus.ownerNotified, false);
    assert.equal(body.emailStatus.appsScript.configured, true);
    assert.equal(body.emailStatus.appsScript.sent, false);
    assert.match(body.emailStatus.appsScript.error, /timed out/i);
    assert.equal(rawResponseText.includes('secret-should-stay-hidden'), false);
    assert.equal(mockPool.executed.length, 2);
  });

  it('POST /api/bookings rejects invalid phone, past date, and empty services with 400', async () => {
    setPoolForTesting(createMockPool());

    const res = await postBooking(
      makeJsonRequest(
        'http://localhost/api/bookings',
        {
          name: 'A',
          phone: '12345',
          pickupLocation: 'Mira Road',
          dropLocation: 'Dahisar',
          propertyType: '2 BHK',
          movingDate: '2020-01-01',
          services: [],
        },
        '10.0.0.5'
      )
    );
    const body = await res.json();

    assert.equal(res.status, 400);
    assert.equal(body.success, false);
    assert.ok(body.errors);
    assert.ok(body.errors.name);
    assert.ok(body.errors.phone);
    assert.ok(body.errors.movingDate);
    assert.ok(body.errors.services);
  });

  it('POST /api/bookings rejects invalid JSON (400) and >50KB payloads (413)', async () => {
    setPoolForTesting(createMockPool());

    const badJsonRes = await postBooking(
      makeJsonRequest('http://localhost/api/bookings', '{invalid-json', '10.0.0.6')
    );
    assert.equal(badJsonRes.status, 400);

    const bigRes = await postBooking(
      makeJsonRequest(
        'http://localhost/api/bookings',
        { message: 'x'.repeat(60000) },
        '10.0.0.7'
      )
    );
    assert.equal(bigRes.status, 413);
  });

  it('POST /api/bookings returns 503 DB_UNAVAILABLE when MySQL is unreachable', async () => {
    delete process.env.MYSQL_HOST;
    delete process.env.MYSQL_DATABASE;
    delete process.env.MYSQL_USER;

    const res = await postBooking(
      makeJsonRequest(
        'http://localhost/api/bookings',
        {
          name: 'Riya Sharma',
          phone: '9820123456',
          pickupLocation: 'Mira Road',
          dropLocation: 'Borivali',
          propertyType: '2 BHK',
          movingDate: getFutureDateIso(4),
          services: ['Packing'],
        },
        '10.0.0.8'
      )
    );
    const body = await res.json();

    assert.equal(res.status, 503);
    assert.equal(body.success, false);
    assert.equal(body.code, 'DB_UNAVAILABLE');
  });

  it('POST /api/bookings returns 409 on MySQL duplicate key error (ER_DUP_ENTRY)', async () => {
    const dupPool = createMockPool({
      executeImpl: async (sql) => {
        if (sql.startsWith('SELECT 1')) return [[], []];
        const err = new Error('Duplicate entry');
        err.code = 'ER_DUP_ENTRY';
        err.errno = 1062;
        throw err;
      },
    });
    setPoolForTesting(dupPool);

    const res = await postBooking(
      makeJsonRequest(
        'http://localhost/api/bookings',
        {
          name: 'Riya Sharma',
          phone: '9820123456',
          pickupLocation: 'Mira Road',
          dropLocation: 'Borivali',
          propertyType: '1 BHK',
          movingDate: getFutureDateIso(4),
          services: ['Loading'],
        },
        '10.0.0.9'
      )
    );
    const body = await res.json();

    assert.equal(res.status, 409);
    assert.equal(body.success, false);
  });

  it('POST /api/contact creates a contact record and sends Google Apps Script notification without SMTP', async () => {
    const mockPool = createMockPool({
      executeImpl: async () => [{ insertId: 19, affectedRows: 1 }, []],
    });
    setPoolForTesting(mockPool);

    process.env.GOOGLE_SCRIPT_URL = 'https://script.google.com/macros/s/contact-exec/exec';
    process.env.GOOGLE_SCRIPT_SECRET = 'contact-secret-token';

    const fetchCalls = [];
    setFetchForTesting(async (url, options) => {
      fetchCalls.push({ url, options });
      return new Response(JSON.stringify({ status: 'ok' }), { status: 200 });
    });

    const res = await postContact(
      makeJsonRequest(
        'http://localhost/api/contact',
        {
          name: 'Priya Nair',
          phone: '+91 9820123456',
          email: 'Priya@Example.com',
          subject: 'Office Shifting Enquiry',
          message: 'Please share a quote for shifting from Dahisar to Borivali.',
        },
        '10.0.0.10'
      )
    );
    const body = await res.json();

    assert.equal(res.status, 201);
    assert.equal(body.success, true);
    assert.equal(body.data.id, 19);
    assert.equal(body.emailStatus.configured, true);
    assert.equal(body.emailStatus.ownerNotified, true);
    assert.equal(body.emailStatus.appsScript.sent, true);

    assert.equal(mockPool.executed.length, 1);
    assert.match(mockPool.executed[0].sql, /INSERT INTO contacts/);
    assert.deepEqual(mockPool.executed[0].params, [
      'Priya Nair',
      '+919820123456',
      'priya@example.com',
      'Office Shifting Enquiry',
      'Please share a quote for shifting from Dahisar to Borivali.',
    ]);

    assert.equal(fetchCalls.length, 1);
    const sentPayload = JSON.parse(fetchCalls[0].options.body);
    assert.equal(sentPayload.token, 'contact-secret-token');
    assert.equal(sentPayload.type, 'contact');
    assert.deepEqual(sentPayload.data, {
      name: 'Priya Nair',
      email: 'priya@example.com',
      phone: '+919820123456',
      subject: 'Office Shifting Enquiry',
      message: 'Please share a quote for shifting from Dahisar to Borivali.',
    });
  });

  it('POST /api/contact saves enquiry (201) even if Apps Script returns error JSON or HTML', async () => {
    const mockPool = createMockPool({
      executeImpl: async () => [{ insertId: 25, affectedRows: 1 }, []],
    });
    setPoolForTesting(mockPool);

    process.env.GOOGLE_SCRIPT_URL = 'https://script.google.com/macros/s/contact-exec/exec';
    process.env.GOOGLE_SCRIPT_SECRET = 'contact-secret-token';

    setFetchForTesting(async () => {
      return new Response(
        JSON.stringify({ success: false, message: 'Invalid token' }),
        { status: 200 }
      );
    });

    const res = await postContact(
      makeJsonRequest(
        'http://localhost/api/contact',
        {
          name: 'Karan Mehta',
          phone: '9820123456',
          email: 'karan@example.com',
          subject: 'Local Shifting',
          message: 'Looking for local shifting quote within Borivali.',
        },
        '10.0.0.15'
      )
    );
    const body = await res.json();

    assert.equal(res.status, 201);
    assert.equal(body.success, true);
    assert.equal(body.data.id, 25);
    assert.equal(body.emailStatus.configured, true);
    assert.equal(body.emailStatus.ownerNotified, false);
    assert.equal(body.emailStatus.appsScript.sent, false);
    assert.equal(body.emailStatus.appsScript.error, 'Invalid token');
  });

  it('POST /api/contact validates required fields (400) and handles DB connection errors (503)', async () => {
    setPoolForTesting(createMockPool());

    const invalidRes = await postContact(
      makeJsonRequest(
        'http://localhost/api/contact',
        {
          name: 'P',
          phone: '123',
          email: 'invalid',
          subject: 'Hi',
          message: 'short',
        },
        '10.0.0.11'
      )
    );
    const invalidBody = await invalidRes.json();
    assert.equal(invalidRes.status, 400);
    assert.ok(invalidBody.errors.email);

    const brokenPool = createMockPool({
      executeImpl: async () => {
        const err = new Error('connect ECONNREFUSED 127.0.0.1:3306');
        err.code = 'ECONNREFUSED';
        throw err;
      },
    });
    setPoolForTesting(brokenPool);

    const dbErrRes = await postContact(
      makeJsonRequest(
        'http://localhost/api/contact',
        {
          name: 'Priya Nair',
          phone: '9820123456',
          email: 'priya@example.com',
          subject: 'Home Shifting',
          message: 'Testing database failure error handling cleanly.',
        },
        '10.0.0.12'
      )
    );
    const dbErrBody = await dbErrRes.json();
    assert.equal(dbErrRes.status, 503);
    assert.equal(dbErrBody.code, 'DB_UNAVAILABLE');
  });
});
