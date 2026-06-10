require('dotenv').config();

/**
 * Engine registry: maps engine_id strings to their local service ports.
 * Add or remove entries here to support new audio engines.
 */
const ENGINES = {
  'ace-step': {
    id: 'ace-step',
    name: 'ACE-Step',
    host: process.env.ACE_STEP_HOST || '127.0.0.1',
    port: process.env.ACE_STEP_PORT || 8001,
    endpoint: '/release_task',
    method: 'POST',
  },
  'levo': {
    id: 'levo',
    name: 'Levo2',
    host: process.env.LEVO_HOST || '127.0.0.1',
    port: process.env.LEVO_PORT || 7861,
    endpoint: '/release_task',
    method: 'POST',
  },
  'suno-remote': {
    id: 'suno-remote',
    name: 'Suno API (Remote)',
    host: process.env.SUNO_HOST || 'api.suno.ai',
    port: process.env.SUNO_PORT || 443,
    endpoint: '/release_task',
    method: 'POST',
    protocol: 'https',
  },
  'yue': {
    id: 'yue',
    name: 'Yue',
    host: process.env.YUE_HOST || '127.0.0.1',
    port: process.env.YUE_PORT || 7862,
    endpoint: '/api/generate',
    method: 'POST',
  },
};

/**
 * Resolve an engine config by its id.
 */
function getEngine(engineId) {
  const engine = ENGINES[engineId];
  if (!engine) {
    throw new Error(`Unknown engine_id: "${engineId}". Available: ${Object.keys(ENGINES).join(', ')}`);
  }
  return { ...engine };
}

/**
 * Return the full URL for a given engine.
 */
function getEngineUrl(engine) {
  const protocol = (engine.protocol === 'https' ? 'https' : 'http');
  return `${protocol}://${engine.host}:${engine.port}${engine.endpoint}`;
}

/**
 * List all registered engine ids.
 */
function listEngines() {
  return Object.keys(ENGINES);
}

module.exports = { ENGINES, getEngine, getEngineUrl, listEngines };
