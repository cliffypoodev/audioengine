const { createLogger, transports, format } = require('winston');
const path = require('path');
require('dotenv').config();

const LOG_FILE = process.env.LOG_FILE || path.join(__dirname, '..', 'logs', 'server.log');

const logger = createLogger({
  level: 'info',
  format: format.combine(
    format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss.SSS' }),
    format.errors({ stack: true }),
    format.json(),
    format.printf(({ timestamp, level, message, ...meta }) => {
      return `${timestamp} [${level.toUpperCase()}]: ${message}${
        Object.keys(meta).length ? ' | ' + JSON.stringify(meta) : ''
      }`;
    })
  ),
  transports: [
    new transports.File({ filename: LOG_FILE, level: 'info' }),
    new transports.File({ filename: path.join(path.dirname(LOG_FILE), 'error.log'), level: 'error' }),
  ],
});

// Also log to console in non-production
if (process.env.NODE_ENV !== 'production') {
  logger.add(new transports.Console({
    format: format.combine(format.colorize(), format.simple()),
  }));
}

module.exports = logger;
