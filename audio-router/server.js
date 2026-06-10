require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const path = require('path');
const logger = require('./src/utils/logger');
const config = require('./src/config');
const generateRoutes = require('./src/routes/generate');

const app = express();

// --- Security & Middleware ---

app.use(helmet());
app.use(
  cors({
    origin: config.corsOrigin,
  })
);
app.use(rateLimit({ windowMs: 60 * 1000, max: 100 })); // 100 req/min
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// --- Static Files (UI) ---

app.use(express.static(path.join(__dirname, 'public')));

// --- Routes ---

app.use('/api/v1', generateRoutes);

// --- Root (serve UI) ---

app.get('/', (_req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// --- 404 handler ---

app.use((_req, res) => {
  res.status(404).json({
    success: false,
    error: { code: 'NOT_FOUND', message: 'Route not found.' },
  });
});

// --- Error handler ---

app.use((err, _req, res, _next) => {
  logger.error(`Unhandled error: ${err.message}`);
  res.status(500).json({
    success: false,
    error: { code: 'INTERNAL_ERROR', message: 'An unexpected error occurred.' },
  });
});

// --- Start server ---

app.listen(config.port, () => {
  logger.info(`audio-router listening on port ${config.port}`);
  logger.info(`Available engines: ${require('./src/config/engines').listEngines().join(', ')}`);
});
