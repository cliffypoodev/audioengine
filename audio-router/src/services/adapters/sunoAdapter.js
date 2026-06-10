const { validate } = require('./baseAdapter');

/**
 * Suno API adapter — normalizes Suno API responses.
 *
 * Expected raw shape:
 *   { clip_url: '...', gpt_generation_id: '...', status: '...' }
 */
function formatResponse(raw) {
  const normalized = {
    success: raw.status === 'complete' || raw.status === 'success',
    url: raw.clip_url || raw.audio_url || raw.url || null,
    audio_url: raw.clip_url || raw.audio_url || raw.url || null,
    generation_id: raw.gpt_generation_id || raw.id || null,
    status: raw.status === 'complete' ? 'completed' : (raw.status || 'pending'),
    engine: 'suno-remote',
    timestamp: new Date().toISOString(),
    data: {
      model: raw.model || 'suno-v3.5',
      title: raw.title || null,
      lyrics: raw.lyrics || null,
      prompt: raw.prompt || null,
      raw,
    },
  };

  return validate(normalized);
}

module.exports = { formatResponse };
