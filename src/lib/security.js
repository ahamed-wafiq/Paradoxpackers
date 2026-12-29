import { NextResponse } from 'next/server.js';

const globalForRateLimit = globalThis;

if (!globalForRateLimit.__paradoxRateLimitStore) {
  globalForRateLimit.__paradoxRateLimitStore = new Map();
}

const rateLimitStore = globalForRateLimit.__paradoxRateLimitStore;

/**
 * Recursively sanitize incoming payload values:
 * strips control characters and HTML angle brackets, and trims strings.
 */
export function sanitizeValue(value) {
  if (typeof value === 'string') {
    return value
      .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
      .replace(/[<>]/g, '')
      .trim();
  }

  if (Array.isArray(value)) {
    return value.map(sanitizeValue);
  }

  if (value && typeof value === 'object') {
    const cleanObj = {};
    for (const [key, val] of Object.entries(value)) {
      if (key === '__proto__' || key === 'constructor' || key === 'prototype') {
        continue;
      }
      cleanObj[key] = sanitizeValue(val);
    }
    return cleanObj;
  }

  return value;
}

/**
 * Extract client IP from reverse-proxy / cPanel headers safely.
 */
function getClientIp(request) {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) {
    return forwarded.split(',')[0].trim();
  }
  const realIp = request.headers.get('x-real-ip');
  if (realIp) {
    return realIp.trim();
  }
  return 'local';
}

/**
 * Fixed-window in-memory rate limiter for single-process Node.js deployments.
 * Returns null if allowed, or a 429 NextResponse if limit exceeded.
 */
export function checkRateLimit(
  request,
  { keyPrefix = 'api', windowMs = 15 * 60 * 1000, max = 120, message } = {}
) {
  const now = Date.now();
  const ip = getClientIp(request);
  const storeKey = `${keyPrefix}:${ip}`;

  if (rateLimitStore.size > 2000) {
    for (const [k, entry] of rateLimitStore.entries()) {
      if (entry.resetAt <= now) {
        rateLimitStore.delete(k);
      }
    }
  }

  let record = rateLimitStore.get(storeKey);
  if (!record || record.resetAt <= now) {
    record = { count: 0, resetAt: now + windowMs };
  }

  record.count += 1;
  rateLimitStore.set(storeKey, record);

  if (record.count > max) {
    const retryAfterSec = Math.max(1, Math.ceil((record.resetAt - now) / 1000));
    return NextResponse.json(
      {
        success: false,
        message:
          message ||
          'Too many requests from this IP. Please try again shortly.',
      },
      {
        status: 429,
        headers: {
          'Retry-After': String(retryAfterSec),
          'X-RateLimit-Limit': String(max),
          'X-RateLimit-Remaining': '0',
        },
      }
    );
  }

  return null;
}

/**
 * Read and parse a JSON body while enforcing a byte size cap (default 50 KB).
 */
export async function readJsonBodyWithLimit(request, maxBytes = 50 * 1024) {
  const contentLength = Number(request.headers.get('content-length') || 0);
  if (contentLength > maxBytes) {
    const err = new Error('Request payload exceeds maximum allowed size (50 KB).');
    err.status = 413;
    throw err;
  }

  const rawText = await request.text();
  if (Buffer.byteLength(rawText, 'utf8') > maxBytes) {
    const err = new Error('Request payload exceeds maximum allowed size (50 KB).');
    err.status = 413;
    throw err;
  }

  if (!rawText.trim()) {
    return {};
  }

  try {
    return JSON.parse(rawText);
  } catch {
    const err = new Error('Invalid JSON payload.');
    err.status = 400;
    throw err;
  }
}

export const indianMobileRegex = /^(?:\+91[\s-]?)?[6-9]\d{9}$/;

export function normalizeIndianPhone(raw) {
  const digits = String(raw || '').replace(/[\s-]/g, '');
  if (digits.startsWith('+91')) return `+91${digits.slice(3)}`;
  if (digits.startsWith('91') && digits.length === 12) return `+91${digits.slice(2)}`;
  if (digits.startsWith('0') && digits.length === 11) return `+91${digits.slice(1)}`;
  return `+91${digits}`;
}

const MYSQL_CONNECTION_ERROR_CODES = new Set([
  'DB_UNAVAILABLE',
  'ECONNREFUSED',
  'ENOTFOUND',
  'ETIMEDOUT',
  'EHOSTUNREACH',
  'PROTOCOL_CONNECTION_LOST',
  'ER_ACCESS_DENIED_ERROR',
  'ER_BAD_DB_ERROR',
]);

export function handleApiError(error) {
  if (error?.status) {
    return NextResponse.json(
      { success: false, message: error.message },
      { status: error.status }
    );
  }

  // MySQL duplicate unique key (ER_DUP_ENTRY / errno 1062)
  if (error?.code === 'ER_DUP_ENTRY' || error?.errno === 1062) {
    return NextResponse.json(
      {
        success: false,
        message: 'Duplicate record conflict. Please try submitting again.',
      },
      { status: 409 }
    );
  }

  // MySQL invalid data / field length errors
  if (
    error?.code === 'ER_DATA_TOO_LONG' ||
    error?.code === 'ER_TRUNCATED_WRONG_VALUE' ||
    error?.code === 'ER_TRUNCATED_WRONG_VALUE_FOR_FIELD'
  ) {
    return NextResponse.json(
      {
        success: false,
        message: 'One or more submitted fields have invalid format or length.',
      },
      { status: 400 }
    );
  }

  // MySQL connectivity / configuration errors
  if (MYSQL_CONNECTION_ERROR_CODES.has(error?.code)) {
    return NextResponse.json(
      {
        success: false,
        code: 'DB_UNAVAILABLE',
        message:
          'Online database is currently unavailable. Please contact us directly via WhatsApp or phone.',
      },
      { status: 503 }
    );
  }

  console.error('[API Error]', error);
  return NextResponse.json(
    {
      success: false,
      message:
        process.env.NODE_ENV === 'production'
          ? 'An unexpected server error occurred. Please try again or contact us via WhatsApp.'
          : error?.message || 'Server error',
    },
    { status: 500 }
  );
}
