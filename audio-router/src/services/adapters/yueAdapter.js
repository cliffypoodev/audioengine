const { validate } = require('./baseAdapter');

/**
 * Yue adapter — normalizes Yue API responses.
 *
 * Expected raw shape:
 *   { audio_url: '...', task_id: '...', status: '...' }
 */
function formatResponse(raw) {
  const normalized = {
    success: raw.status !== 'failed',
    url: raw.audio_url || raw.url || null,
    audio_url: raw.audio_url || raw.url || null,
    generation_id: raw.task_id || raw.id || null,
    status: raw.status || 'completed',
    engine: 'yue',
    timestamp: new Date().toISOString(),
    data: {
      prompt: raw.prompt || null,
      style: raw.style || null,
      duration: raw.duration || null,
      raw,
    },
  };

  return validate(normalized);
}

module.exports = { formatResponse };
