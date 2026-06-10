require('dotenv').config();

const config = {
  port: parseInt(process.env.PORT, 10) || 3210,
  proxyTimeout: parseInt(process.env.PROXY_TIMEOUT, 10) || 30000,
  maxRetries: parseInt(process.env.MAX_RETRIES, 10) || 3,
  apiKey: process.env.API_KEY || '',
  logFile: process.env.LOG_FILE || 'logs/server.log',
  corsOrigin: process.env.CORS_ORIGIN || '*',
};

module.exports = config;
