const config = require('../config');
const logger = require('../utils/logger');

/**
 * Middleware: verify X-API-Key header against the configured API_KEY.
 */
function apiKeyMiddleware(req, res, next) {
  // Skip auth for public endpoints
  if (req.path === '/health' || req.path === '/') {
    return next();
  }

  const providedKey = req.headers['x-api-key'];

  if (!config.apiKey) {
    // If no API_KEY is set in .env, skip auth (development mode)
    logger.warn('API_KEY not set in .env — authentication bypassed');
    return next();
  }

  if (!providedKey) {
    logger.warn(`Missing X-API-Key from ${req.ip}`);
    return res.status(401).json({
      success: false,
      error: {
        code: 'UNAUTHORIZED',
        message: 'Missing X-API-Key header.',
      },
    });
  }

  if (providedKey !== config.apiKey) {
    logger.warn(`Invalid API key from ${req.ip}`);
    return res.status(403).json({
      success: false,
      error: {
        code: 'FORBIDDEN',
        message: 'Invalid API key.',
      },
    });
  }

  logger.info(`Authenticated request from ${req.ip}`);
  next();
}

module.exports = apiKeyMiddleware;
