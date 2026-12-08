import mysql from 'mysql2/promise';

let pool = null;

function buildPoolConfig({ includeDatabase = true } = {}) {
  const databaseUrl = process.env.DATABASE_URL?.trim();
  const useSsl = String(process.env.DB_SSL).toLowerCase() === 'true';

  if (databaseUrl) {
    const parsed = new URL(databaseUrl);
    return {
      host: parsed.hostname,
      port: Number(parsed.port || 3306),
      user: decodeURIComponent(parsed.username),
      password: decodeURIComponent(parsed.password),
      ...(includeDatabase && parsed.pathname.length > 1
        ? { database: parsed.pathname.slice(1) }
        : {}),
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
      ...(useSsl ? { ssl: { rejectUnauthorized: false } } : {})
    };
  }

  return {
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD ?? '',
    ...(includeDatabase ? { database: process.env.DB_NAME || 'student_management_db' } : {}),
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    ...(useSsl ? { ssl: { rejectUnauthorized: false } } : {})
  };
}

export function getDatabaseName() {
  const databaseUrl = process.env.DATABASE_URL?.trim();
  if (databaseUrl) {
    const parsed = new URL(databaseUrl);
    return parsed.pathname.length > 1 ? parsed.pathname.slice(1) : 'student_management_db';
  }
  return process.env.DB_NAME || 'student_management_db';
}

export function getPool() {
  if (!pool) {
    pool = mysql.createPool(buildPoolConfig({ includeDatabase: true }));
  }
  return pool;
}

export function setPool(customPool) {
  pool = customPool;
}

export function createBootstrapConnection() {
  return mysql.createConnection(buildPoolConfig({ includeDatabase: false }));
}

export async function checkDatabaseHealth() {
  try {
    const activePool = getPool();
    await activePool.query('SELECT 1 AS ok');
    return { connected: true, database: getDatabaseName() };
  } catch (error) {
    return {
      connected: false,
      database: getDatabaseName(),
      error: error.code || error.message
    };
  }
}

export async function closePool() {
  if (pool) {
    await pool.end();
    pool = null;
  }
}
