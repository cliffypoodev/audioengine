const axios = require('axios');
const { getEngine } = require('../config/engines');
const config = require('../config');
const logger = require('../utils/logger');

function engineBaseUrl(engine) {
  const protocol = engine.protocol === 'https' ? 'https' : 'http';
  return `${protocol}://${engine.host}:${engine.port}`;
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function formatPayload(engineId, body) {
  switch (engineId) {
    case 'ace-step':
      return {
        format: 'mp3',
        audio_duration: body.duration || 5,
        prompt: [body.prompt, body.style].filter(Boolean).join(', '),
        lyrics: '',
        infer_step: 10,
        scheduler_type: 'euler',
        cfg_type: 'apg',
        task_type: 'text2music',
        thinking: false,
        use_cot_caption: false,
        use_cot_language: false,
        use_cot_metas: false,
      };

    case 'levo':
      return {
        text: body.prompt,
        style: body.style || '',
        mode: body.mode || 'local',
      };

    case 'suno-remote':
      throw new Error('Suno Remote is not configured. The current placeholder endpoint is not a real working Suno API.');

    case 'yue':
      return {
        prompt: body.prompt,
        style: body.style || '',
        engine: 'yue',
      };

    default:
      return {
        prompt: body.prompt,
        style: body.style || '',
        engine: engineId,
      };
  }
}

async function proxyAceStep(engine, payload) {
  const baseURL = engineBaseUrl(engine);

  const client = axios.create({
    baseURL,
    timeout: 1000 * 60 * 10,
    headers: { 'Content-Type': 'application/json' },
  });

  const release = await client.post('/release_task', payload);
  const taskId = release.data?.data?.task_id;

  if (!taskId) {
    throw new Error(`ACE-Step did not return a task_id: ${JSON.stringify(release.data)}`);
  }

  logger.info(`[ace-step] queued task_id=${taskId}`);

  for (let i = 0; i < 180; i++) {
    await sleep(5000);

    const result = await client.post('/query_result', { task_id: taskId });
    logger.info(`[ace-step] poll ${i + 1}/180: ${JSON.stringify(result.data)}`);

    const data = result.data?.data;

    if (Array.isArray(data) && data.length > 0) {
      return {
        success: true,
        engine: 'ace-step',
        status: 'completed',
        task_id: taskId,
        data,
        raw: result.data,
        timestamp: new Date().toISOString(),
      };
    }

    if (result.data?.error) {
      throw new Error(result.data.error);
    }
  }

  throw new Error(`ACE-Step task timed out while polling: ${taskId}`);
}

async function proxyRequest(engineId, payload) {
  const engine = getEngine(engineId);

  if (engineId === 'ace-step') {
    return proxyAceStep(engine, payload);
  }

  const client = axios.create({
    baseURL: engineBaseUrl(engine),
    timeout: config.proxyTimeout,
    headers: { 'Content-Type': 'application/json' },
  });

  const response = await client.request({
    url: engine.endpoint,
    method: engine.method,
    data: payload,
  });

  return response.data;
}

module.exports = { proxyRequest, formatPayload };
