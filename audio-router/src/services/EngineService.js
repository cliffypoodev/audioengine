const aceAdapter = require('./adapters/aceAdapter');
const sunoAdapter = require('./adapters/sunoAdapter');
const levoAdapter = require('./adapters/levoAdapter');
const yueAdapter = require('./adapters/yueAdapter');
const { getEngine } = require('../config/engines');
const { proxyRequest, formatPayload } = require('./proxy');
const logger = require('../utils/logger');

/**
 * EngineService — the "Director" that:
 *   1. Proxies the request to the target engine
 *   2. Dispatches the raw response to the correct adapter
 *   3. Returns a unified, Zod-validated response
 */

const ADAPTERS = {
  'ace-step': aceAdapter,
  'levo': levoAdapter,
  'suno-remote': sunoAdapter,
  'yue': yueAdapter,
};

/**
 * Get the adapter for a given engine_id.
 */
function getAdapter(engineId) {
  const adapter = ADAPTERS[engineId];
  if (!adapter) {
    throw new Error(`No adapter registered for engine: "${engineId}"`);
  }
  return adapter;
}

/**
 * Call an engine and return a normalized response.
 */
async function callEngine(engineId, prompt, style, mode) {
  const engine = getEngine(engineId);
  const adapter = getAdapter(engineId);

  logger.info(`[EngineService] Calling engine="${engineId}" (${engine.name})`);

  let rawData;

  if (engineId === 'ace-step' && typeof adapter.generate === 'function') {
    rawData = await adapter.generate({ engine, prompt, style, mode });
  } else {
    const formattedPayload = formatPayload(engineId, { prompt, style, mode });
    rawData = await proxyRequest(engineId, formattedPayload);
  }

  logger.info(`[EngineService] Raw response received from "${engineId}"`);

  const normalized = adapter.formatResponse(rawData);

  logger.info(`[EngineService] Normalized response — status=${normalized.status} url=${normalized.url || 'N/A'}`);

  return normalized;
}

module.exports = { callEngine, getAdapter, ADAPTERS };
