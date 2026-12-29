import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import mysql from 'mysql2/promise';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

for (const envFile of ['.env.local', '.env']) {
  const fullPath = path.join(rootDir, envFile);
  if (fs.existsSync(fullPath)) {
    dotenv.config({ path: fullPath });
  }
}

const host = process.env.MYSQL_HOST?.trim();
const port = Number(process.env.MYSQL_PORT) || 3306;
const database = process.env.MYSQL_DATABASE?.trim();
const user = process.env.MYSQL_USER?.trim();
const password = process.env.MYSQL_PASSWORD ?? '';

if (!host || !database || !user) {
  console.error(
    '[DB Init] Missing required MySQL environment variables: MYSQL_HOST, MYSQL_DATABASE, MYSQL_USER.'
  );
  process.exit(1);
}

const schemaPath = path.join(rootDir, 'database', 'schema.sql');
const schemaSql = fs.readFileSync(schemaPath, 'utf8');
const statements = schemaSql
  .split(/;\s*(?:\r?\n|$)/)
  .map((stmt) =>
    stmt
      .split(/\r?\n/)
      .filter((line) => !line.trim().startsWith('--'))
      .join('\n')
      .trim()
  )
  .filter(Boolean);

let connection;
try {
  connection = await mysql.createConnection({
    host,
    port,
    database,
    user,
    password,
    connectTimeout: 8000,
  });

  for (const statement of statements) {
    await connection.query(statement);
  }

  console.log(
    `[DB Init] Schema initialized successfully on ${host}:${port}/${database} (${statements.length} statements applied).`
  );
} catch (error) {
  console.error(`[DB Init] Failed to initialize MySQL schema: ${error.message}`);
  process.exitCode = 1;
} finally {
  if (connection) {
    await connection.end();
  }
}
