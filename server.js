import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import next from 'next';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load .env.local then .env if present (never overrides env vars injected by cPanel/hosting)
for (const envFile of ['.env.local', '.env']) {
  const fullPath = path.join(__dirname, envFile);
  if (fs.existsSync(fullPath)) {
    dotenv.config({ path: fullPath });
  }
}

const dev = process.env.NODE_ENV === 'development';
const rawPort = process.env.PORT;
const listenTarget = rawPort
  ? /^\d+$/.test(rawPort)
    ? Number(rawPort)
    : rawPort
  : 3000;

const app = next({
  dev,
  dir: __dirname,
});

const handle = app.getRequestHandler();

app
  .prepare()
  .then(() => {
    const server = http.createServer((req, res) => {
      handle(req, res);
    });

    server.listen(listenTarget, () => {
      console.log(
        `[ParadoxPackers] Next.js single-app server ready (${dev ? 'development' : 'production'}) on ${listenTarget}`
      );
    });

    const shutdown = (signal) => {
      console.log(`[ParadoxPackers] Received ${signal}, shutting down gracefully...`);
      server.close(() => {
        process.exit(0);
      });
    };

    process.on('SIGTERM', () => shutdown('SIGTERM'));
    process.on('SIGINT', () => shutdown('SIGINT'));
  })
  .catch((err) => {
    console.error('[ParadoxPackers] Failed to start Next.js server:', err);
    process.exit(1);
  });
