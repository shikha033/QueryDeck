require('dotenv').config();

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const mongoose = require('mongoose');

const { loadEnv } = require('./config/env');
const connectDB = require('./config/db');
const authRoutes = require('./routes/auth');
const databaseRoutes = require('./routes/databases');
const { tableRouter, columnRouter } = require('./routes/schema');
const library = require('./routes/library');
const searchRoutes = require('./routes/search');
const { notFound, errorHandler } = require('./middleware/errorHandler');

let env;
try {
  env = loadEnv();
} catch (error) {
  console.error(`❌ ${error.message}`);
  process.exit(1);
}

const app = express();

// Render and most hosts put the app behind a proxy; trust one hop so rate limits see real IPs
if (env.isProduction) app.set('trust proxy', 1);
app.disable('x-powered-by');

app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(
  cors({
    origin(origin, callback) {
      // Allow requests without an Origin header (health checks, curl) and configured frontends
      if (!origin || env.clientUrls.includes(origin.replace(/\/$/, ''))) return callback(null, true);
      return callback(null, false);
    },
    credentials: false,
  })
);
app.use(express.json({ limit: '100kb' }));

// Rate limits: strict for credential endpoints, general for everything else
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { success: false, message: 'Too many attempts. Please wait 15 minutes and try again.' },
});
const apiLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 300,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { success: false, message: 'Too many requests. Please slow down.' },
});

app.get('/api/health', (req, res) =>
  res.json({
    success: true,
    status: 'ok',
    database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
    uptime: Math.round(process.uptime()),
  })
);

app.use('/api', apiLimiter);
app.use('/api/auth/login', authLimiter);
app.use('/api/auth/signup', authLimiter);
app.use('/api/auth/forgot-password', authLimiter);
app.use('/api/auth/reset-password', authLimiter);

app.use('/api/auth', authRoutes);
app.use('/api/databases', databaseRoutes);
app.use('/api/tables', tableRouter);
app.use('/api/columns', columnRouter);
app.use('/api/queries', library.queries);
app.use('/api/history', library.history);
app.use('/api/collections', library.collections);
app.use('/api/templates', library.templates);
app.use('/api/favorites', library.favorites);
app.use('/api/search', searchRoutes);

app.use(notFound);
app.use(errorHandler);

const PORT = env.port;
let server;

const start = async () => {
  try {
    await connectDB();
    server = app.listen(PORT, () => console.log(`🚀 QueryDeck API listening on port ${PORT} (${env.isProduction ? 'production' : 'development'})`));
  } catch (error) {
    console.error('❌ Failed to start server:', error.message);
    process.exit(1);
  }
};

// Finish in-flight requests and close the database cleanly (Render sends SIGTERM on deploys)
const shutdown = (signal) => {
  console.log(`${signal} received, shutting down…`);
  const forceExit = setTimeout(() => process.exit(1), 10000).unref();
  const closeDb = () => mongoose.connection.close(false).finally(() => {
    clearTimeout(forceExit);
    process.exit(0);
  });
  if (server) server.close(closeDb);
  else closeDb();
};
process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
process.on('unhandledRejection', (reason) => console.error('Unhandled promise rejection:', reason));

start();
