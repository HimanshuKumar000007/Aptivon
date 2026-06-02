require('dotenv').config();
const express = require('express');
const cors = require('cors');

const authRoutes = require('./routes/auth');
const aiRoutes = require('./routes/ai');
const userRoutes = require('./routes/users');

const helmet = require('helmet');
const { rateLimit } = require('express-rate-limit');
const logger = require('./lib/logger');

const app = express();
const PORT = process.env.PORT || 5000;

// Trust reverse proxy for rate limit headers in production (Cloudflare, AWS ALB, etc.)
app.set('trust proxy', 1);

// ─── Middleware ───────────────────────────────────────────────────────────────

// Security headers
app.use(helmet());

// CORS
app.use(cors({
  origin: (process.env.CORS_ORIGIN || 'http://localhost:5173').split(','),
  credentials: true,
}));

// Rate limiting — general
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 100, // Limit each IP to 100 requests per window
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { error: 'Too many requests, please try again later.' }
});
app.use(limiter);

app.use(express.json());

// ─── Stricter Rate Limit for AI ─────────────────────────────────────────────
const aiLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  limit: 20, // Limit each IP to 20 AI requests per hour
  message: { error: 'AI limit reached for this hour. Please try again later.' }
});
app.use('/api/ai', aiLimiter);

// ─── Routes ───────────────────────────────────────────────────────────────────

app.use('/api/auth', authRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/users', userRoutes);

// ─── Health check ─────────────────────────────────────────────────────────────

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// ─── 404 handler ──────────────────────────────────────────────────────────────

app.use((_req, res) => {
  res.status(404).json({ error: 'Route not found.' });
});

// ─── Error handler ────────────────────────────────────────────────────────────

app.use((err, _req, res, _next) => {
  const isProduction = process.env.NODE_ENV === 'production';
  logger.error('Unhandled request error', { 
    message: err.message, 
    stack: isProduction ? undefined : err.stack 
  });
  res.status(500).json({ 
    error: isProduction ? 'Internal server error.' : err.message 
  });
});

// ─── Start ────────────────────────────────────────────────────────────────────

app.listen(PORT, () => {
  logger.info(`AptivonAI Backend running on port ${PORT}`, {
    url: `http://localhost:${PORT}`,
    health: `http://localhost:${PORT}/api/health`,
    env: process.env.NODE_ENV || 'development'
  });
});

// ─── Global crash protection ──────────────────────────────────────────────────
process.on('unhandledRejection', (reason) => {
  logger.error('Unhandled Promise Rejection', { reason: reason instanceof Error ? reason.message : reason });
});

process.on('uncaughtException', (err) => {
  logger.error('Uncaught Exception', { message: err.message, stack: err.stack });
});
