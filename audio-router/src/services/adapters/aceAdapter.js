const axios = require('axios');

async function generate({
  engine,
  prompt,
  style,
  mode
}) {
  const baseUrl = `http://${engine.host}:${engine.port}`;

  const createRes = await axios.post(
    `${baseUrl}/release_task`,
    {
      prompt,
      tags: style || '',
    },
    {
      timeout: 30000,
    }
  );

  const taskId =
    createRes.data?.data?.task_id ||
    createRes.data?.task_id;

  if (!taskId) {
    throw new Error('No task_id returned from ACE-Step');
  }

  console.log('[ACE-Step] Task queued:', taskId);

  for (let i = 0; i < 720; i++) {
    await new Promise(r => setTimeout(r, 5000));

    const pollRes = await axios.post(
      `${baseUrl}/query_result`,
      {
        task_id: taskId,
        task_ids: [taskId],
        ids: [taskId],
      },
      {
        timeout: 30000,
      }
    );

    const result =
      pollRes.data?.data?.[0] ||
      pollRes.data?.[0] ||
      pollRes.data;

    console.log('[ACE-Step] Poll:', result);

    if (!result) continue;

    if (
      result.audio_url ||
      result.audio_path
    ) {
      return result;
    }

    if (
      result.status === 'SUCCESS' ||
      result.status === 'completed'
    ) {
      continue;
    }

    if (
      result.status === 'queued' ||
      result.status === 'processing' ||
      result.status === 'running'
    ) {
      console.log('[ACE-Step] Still processing...');
      continue;
    }

    if (
      result.status === 'FAILED' ||
      result.status === 'error'
    ) {
      throw new Error(
        result.error || 'ACE-Step generation failed'
      );
    }
  }

  throw new Error('ACE-Step generation timed out');
}

module.exports = {
  generate,

  formatResponse(result) {
    return {
      success: true,
      audio_url:
        result.audio_url ||
        result.audio_path ||
        null,
      raw: result,
    };
  },
};
