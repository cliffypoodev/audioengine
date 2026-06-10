const $ = (sel) => document.querySelector(sel);
const statusDot = $('#statusDot');
const statusText = $('#statusText');
const engineList = $('#engineList');
const engineSelect = $('#engine');
const promptInput = $('#prompt');
const styleInput = $('#style');
const modeSelect = $('#mode');
const generateBtn = $('#generateBtn');
const output = $('#output');

let engines = [];

async function loadStatus() {
  try {
    const res = await fetch('/api/v1/health');
    const data = await res.json();
    if (data.status === 'ok') {
      statusDot.className = 'dot ok';
      statusText.textContent = 'Online — active';
    } else {
      statusDot.className = 'dot err';
      statusText.textContent = 'Unknown';
    }
  } catch {
    statusDot.className = 'dot err';
    statusText.textContent = 'Offline';
  }
}

async function loadEngines() {
  try {
    const res = await fetch('/api/v1/engines');
    const data = await res.json();
    engines = data.engines || [];
    engineList.innerHTML = engines.map(e => `<span class="engine-tag">${e.name}</span>`).join('');
    engineSelect.innerHTML = '<option value="">Select engine...</option>' +
      engines.map(e => `<option value="${e.id}">${e.name}</option>`).join('');
    generateBtn.disabled = false;
  } catch {
    engineList.innerHTML = '<span class="engine-tag" style="color:#f85149">Failed to load</span>';
  }
}

async function generate() {
  const engineId = engineSelect.value;
  const prompt = promptInput.value.trim();
  const style = styleInput.value.trim();
  const mode = modeSelect.value;

  if (!engineId) { alert('Please select an engine.'); return; }
  if (!prompt) { alert('Please enter a prompt.'); return; }

  generateBtn.disabled = true;
  generateBtn.textContent = 'Generating...';
  output.className = 'output show';
  output.textContent = 'Sending request...';

  try {
    const res = await fetch('/api/v1/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt, style, engine_id: engineId, mode }),
    });
    const data = await res.json();
    output.textContent = JSON.stringify(data, null, 2);
    output.className = 'output show ' + (data.success ? 'success' : 'error');
  } catch (err) {
    output.textContent = 'Request failed: ' + err.message;
    output.className = 'output show error';
  } finally {
    generateBtn.disabled = false;
    generateBtn.textContent = 'Generate';
  }
}

generateBtn.addEventListener('click', generate);

loadStatus();
loadEngines();
setInterval(loadStatus, 30000);
