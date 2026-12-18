import { createSubmission, UPLOADS } from './data.js';

const MAX_BYTES = 10 * 1024 * 1024;
const TYPES = ['image/png', 'image/jpeg', 'image/webp'];
const FIGMA_RE = /^https:\/\/([a-z0-9-]+\.)?figma\.com\/(design|file|proto|board|community\/file)\//i;

const form = document.getElementById('form');
const drops = document.getElementById('drops');
const nameInput = document.getElementById('contributor');
const figmaInput = document.getElementById('figma');
const figmaHint = document.getElementById('figma-hint');
const statusEl = document.getElementById('status');
const submitBtn = document.getElementById('submit');

const files = {};
const hints = {};

// ---------- image drop zones ----------

UPLOADS.forEach(({ key, label, w, h, note }) => {
  const size = w ? `${w} × ${h} px` : note;
  const wrap = document.createElement('div');
  wrap.className = 'drop';
  wrap.dataset.format = key;
  wrap.innerHTML = `
    <div class="drop-label">${label} <span class="req">*</span><small>${size}</small></div>
    <label class="drop-zone">
      <span class="drop-text">Drop image or click</span>
      <input type="file" accept="${TYPES.join(',')}" aria-label="${label} image (${size})">
    </label>
    <p class="hint"></p>`;
  const zone = wrap.querySelector('.drop-zone');
  const input = wrap.querySelector('input');
  hints[key] = wrap.querySelector('.hint');

  input.addEventListener('change', () => input.files[0] && setFile(key, input.files[0], zone, w, h));
  zone.addEventListener('dragover', (e) => { e.preventDefault(); zone.classList.add('over'); });
  zone.addEventListener('dragleave', () => zone.classList.remove('over'));
  zone.addEventListener('drop', (e) => {
    e.preventDefault();
    zone.classList.remove('over');
    const f = e.dataTransfer.files[0];
    if (f) setFile(key, f, zone, w, h);
  });
  drops.append(wrap);
});

async function setFile(key, file, zone, w, h) {
  const hint = hints[key];
  zone.querySelector('img')?.remove();
  zone.classList.remove('filled');
  delete files[key];

  if (!TYPES.includes(file.type)) return setHint(hint, 'error', 'Use PNG, JPG or WebP.');
  if (file.size > MAX_BYTES) return setHint(hint, 'error', 'File is larger than 10 MB.');

  const url = URL.createObjectURL(file);
  const img = new Image();
  img.src = url;
  img.alt = '';
  try { await img.decode(); } catch { return setHint(hint, 'error', 'Could not read this image.'); }
  zone.append(img);
  zone.classList.add('filled');
  files[key] = file;

  // Friendly check of the proportions – a warning, not a blocker.
  if (!w) return setHint(hint, 'ok', `✓ ${img.naturalWidth} × ${img.naturalHeight}`);
  const off = Math.abs(img.naturalWidth / img.naturalHeight - w / h) / (w / h);
  if (off > 0.03) {
    setHint(hint, 'warn', `${img.naturalWidth} × ${img.naturalHeight}: proportions differ from ${w} × ${h}.`);
  } else {
    setHint(hint, 'ok', `✓ ${img.naturalWidth} × ${img.naturalHeight}`);
  }
}

function setHint(el, kind, text) {
  el.className = `hint ${kind}`;
  el.textContent = text;
}

// ---------- validation + submit ----------

figmaInput.addEventListener('input', () => figmaInput.removeAttribute('aria-invalid'));
nameInput.addEventListener('input', () => nameInput.removeAttribute('aria-invalid'));

function validate() {
  const problems = [];
  UPLOADS.forEach(({ key, label }) => {
    if (!files[key]) {
      problems.push(`${label} image`);
      if (!hints[key].classList.contains('error')) setHint(hints[key], 'error', 'Required.');
    }
  });
  const name = nameInput.value.trim();
  if (!name) { problems.push('name'); nameInput.setAttribute('aria-invalid', 'true'); }
  const url = figmaInput.value.trim();
  if (!FIGMA_RE.test(url)) {
    problems.push('a valid Figma link');
    figmaInput.setAttribute('aria-invalid', 'true');
    setHint(figmaHint, 'error', 'Paste the link to your Figma file (https://www.figma.com/design/…).');
  } else {
    setHint(figmaHint, '', 'Remember to set sharing to “Anyone with the link can view”.');
  }
  return { problems, name, url };
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const { problems, name, url } = validate();
  if (problems.length) {
    statusEl.className = 'status error';
    statusEl.textContent = `Missing: ${problems.join(', ')}.`;
    return;
  }
  submitBtn.disabled = true;
  statusEl.className = 'status';
  statusEl.textContent = 'Uploading…';
  try {
    await createSubmission({ contributor: name, figmaUrl: url, files });
    form.hidden = true;
    const success = document.getElementById('success');
    success.hidden = false;
    success.focus();
  } catch (err) {
    statusEl.className = 'status error';
    statusEl.textContent = `Upload failed: ${err.message || err}. Please try again.`;
    submitBtn.disabled = false;
  }
});
