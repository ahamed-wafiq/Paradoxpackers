import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { connectDB, isDatabaseConnected, getDatabaseError } from './config/db.js';
import { isEmailConfigured } from './config/mailer.js';
import { sanitizeRequest } from './middleware/sanitizeMiddleware.js';
import { notFound, errorHandler } from './middleware/errorMiddleware.js';
import bookingRoutes from './routes/bookingRoutes.js';
import contactRoutes from './routes/contactRoutes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '.env') });

const app = express();
const PORT = Number(process.env.PORT) || 5000;

// Security headers
app.use(helmet());

// CORS configuration
const allowedOrigins = (process.env.CORS_ORIGIN || 'http://localhost:5173,http://127.0.0.1:5173')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      // Allow requests with no Origin header (e.g., server-to-server, curl, health checks)
      if (!origin) return callback(null, true);
      if (allowedOrigins.includes(origin)) return callback(null, true);
      return callback(new Error(`CORS policy blocked origin: ${origin}`));
    },
    methods: ['GET', 'POST', 'OPTIONS'],
    allowedHeaders: ['Content-Type'],
  })
);

// Body parsers with sensible limits
app.use(express.json({ limit: '50kb' }));
app.use(express.urlencoded({ extended: true, limit: '50kb' }));

// Sanitize incoming payloads
app.use(sanitizeRequest);

// Rate limiting
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 120,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many requests from this IP. Please try again shortly.',
  },
});

const submissionLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many form submissions. Please wait a few minutes or contact us on WhatsApp.',
  },
});

app.use('/api', apiLimiter);

// Health endpoint
app.get('/api/health', (_req, res) => {
  const dbConnected = isDatabaseConnected();
  res.status(200).json({
    status: 'ok',
    service: 'Paradox Packers and Movers API',
    database: dbConnected ? 'connected' : 'disconnected',
    databaseError: dbConnected ? null : getDatabaseError(),
    emailConfigured: isEmailConfigured(),
    timestamp: new Date().toISOString(),
  });
});

// Business API routes
app.use('/api/bookings', submissionLimiter, bookingRoutes);
app.use('/api/contact', submissionLimiter, contactRoutes);

// 404 & Error handlers
app.use(notFound);
app.use(errorHandler);

const startServer = async () => {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`[Server] Paradox Packers API listening on http://localhost:${PORT}`);
  });
};

startServer();
