const { validate } = require('./baseAdapter');

/**
 * LeVo2 adapter — normalizes LeVo2 API responses.
 *
 * Expected raw shape:
 *   { audio_path: '...', task_id: '...', status: '...' }
 */
function formatResponse(raw) {
  const normalized = {
    success: raw.status !== 'failed',
    url: raw.audio_path || raw.audio_url || raw.url || null,
    audio_url: raw.audio_path || raw.audio_url || raw.url || null,
    generation_id: raw.task_id || raw.id || null,
    status: raw.status || 'completed',
    engine: 'levo',
    timestamp: new Date().toISOString(),
    data: {
      style: raw.style || null,
      mode: raw.mode || null,
      duration: raw.duration || null,
      raw,
    },
  };

  return validate(normalized);
}

module.exports = { formatResponse };
