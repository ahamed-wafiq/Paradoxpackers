import mysql from 'mysql2/promise';

const globalForMysql = globalThis;

if (!globalForMysql.__paradoxMysql) {
  globalForMysql.__paradoxMysql = {
    pool: null,
    configKey: null,
    connected: false,
    error: null,
  };
}

const cache = globalForMysql.__paradoxMysql;

function getMysqlConfig() {
  const host = process.env.MYSQL_HOST?.trim() || '';
  const port = Number(process.env.MYSQL_PORT) || 3306;
  const database = process.env.MYSQL_DATABASE?.trim() || '';
  const user = process.env.MYSQL_USER?.trim() || '';
  const password = process.env.MYSQL_PASSWORD ?? '';

  return { host, port, database, user, password };
}

/**
 * Reusable MySQL connection pool utility for Next.js App Router and custom Node server.
 * Uses mysql2/promise prepared statements and caches the pool across requests.
 */
export async function connectDB() {
  if (cache.pool && cache.configKey === '__test__') {
    try {
      await cache.pool.query('SELECT 1');
      cache.connected = true;
      cache.error = null;
      return true;
    } catch (error) {
      cache.connected = false;
      cache.error = error.message;
      return false;
    }
  }

  const { host, port, database, user, password } = getMysqlConfig();

  if (!host || !database || !user) {
    cache.connected = false;
    cache.error =
      'MySQL environment variables (MYSQL_HOST, MYSQL_DATABASE, MYSQL_USER) are not fully configured.';
    return false;
  }

  const nextKey = `${host}:${port}:${database}:${user}`;
  if (!cache.pool || cache.configKey !== nextKey) {
    if (cache.pool) {
      try {
        await cache.pool.end();
      } catch {
        // Ignore cleanup errors on stale pool replacement
      }
    }

    cache.pool = mysql.createPool({
      host,
      port,
      database,
      user,
      password,
      waitForConnections: true,
      connectionLimit: 5,
      maxIdle: 5,
      idleTimeout: 60000,
      queueLimit: 0,
      enableKeepAlive: true,
      connectTimeout: 5000,
      charset: 'utf8mb4',
    });
    cache.configKey = nextKey;
  }

  try {
    await cache.pool.query('SELECT 1');
    cache.connected = true;
    cache.error = null;
    return true;
  } catch (error) {
    cache.connected = false;
    cache.error = error.message;
    console.error(`[DB] MySQL connection failed: ${error.message}`);
    return false;
  }
}

export function getPool() {
  return cache.pool;
}

/**
 * Execute a parameterized SQL query using prepared statement binding.
 */
export async function query(sql, params = []) {
  if (!cache.pool) {
    const ok = await connectDB();
    if (!ok || !cache.pool) {
      const err = new Error(cache.error || 'Database pool is not initialized.');
      err.code = 'DB_UNAVAILABLE';
      throw err;
    }
  }
  const [rows] = await cache.pool.execute(sql, params);
  return rows;
}

export function isDatabaseConnected() {
  return Boolean(cache.connected && cache.pool);
}

export function getDatabaseError() {
  return cache.error;
}

/**
 * Test helper to inject a mock or isolated pool without touching production config.
 */
export function setPoolForTesting(testPool) {
  cache.pool = testPool;
  cache.configKey = testPool ? '__test__' : null;
  cache.connected = Boolean(testPool);
  cache.error = null;
}

export async function closeDB() {
  if (cache.pool && cache.configKey !== '__test__') {
    await cache.pool.end();
  }
  cache.pool = null;
  cache.configKey = null;
  cache.connected = false;
  cache.error = null;
}
