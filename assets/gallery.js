import { listSubmissions, UPLOADS } from './data.js';

const grid = document.getElementById('grid');
const state = document.getElementById('state');
const count = document.getElementById('count');

const lb = document.getElementById('lightbox');
const lbTitle = document.getElementById('lb-title');
const lbImg = document.getElementById('lb-img');
const lbTabs = document.getElementById('lb-tabs');
const lbFigma = document.getElementById('lb-figma');

let items = [];
let current = 0;
let format = 'poster';
let opener = null;

function showState(html) {
  state.innerHTML = html;
  state.hidden = false;
}

async function load() {
  showState('<p>Loading submissions…</p>');
  try {
    items = await listSubmissions();
  } catch (err) {
    console.error(err);
    showState('<p>Could not load the gallery. Try refreshing the page.</p>');
    return;
  }
  render();
}

function render() {
  grid.replaceChildren();
  count.textContent = items.length === 1 ? '1 submission' : `${items.length} submissions`;
  if (!items.length) {
    showState('<p>No submissions yet. Be the first!</p><a class="btn" href="upload.html">Upload your work</a>');
    return;
  }
  state.hidden = true;
  items.forEach((item, i) => {
    const li = document.createElement('li');
    li.className = 'card';
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.setAttribute('aria-label', `View work by ${item.contributor}`);
    const img = document.createElement('img');
    img.src = item.images.poster;
    img.alt = `A3 poster by ${item.contributor}`;
    img.loading = 'lazy';
    btn.append(img);
    btn.addEventListener('click', () => open(i, btn));
    const name = document.createElement('span');
    name.className = 'name';
    name.textContent = item.contributor;
    li.append(btn, name);
    grid.append(li);
  });
}

// ---------- lightbox ----------

UPLOADS.forEach(({ key, label }) => {
  const b = document.createElement('button');
  b.type = 'button';
  b.dataset.format = key;
  b.textContent = label;
  b.addEventListener('click', () => { format = key; show(); });
  lbTabs.append(b);
});

function open(i, trigger) {
  opener = trigger;
  current = i;
  format = 'poster';
  show();
  lb.showModal();
}

function show() {
  const item = items[current];
  const fmt = UPLOADS.find((f) => f.key === format);
  lbTitle.innerHTML = '';
  lbTitle.append(item.contributor);
  const pos = document.createElement('span');
  pos.className = 'lb-pos';
  pos.textContent = `${current + 1} / ${items.length}`;
  lbTitle.append(pos);
  lbImg.src = item.images[format];
  lbImg.alt = `${fmt.label} by ${item.contributor}`;
  lbFigma.href = item.figmaUrl;
  lbTabs.querySelectorAll('button').forEach((b) => {
    b.setAttribute('aria-pressed', String(b.dataset.format === format));
    b.hidden = !item.images[b.dataset.format]; // older entries have no properties screenshot
  });
  const single = items.length < 2;
  document.getElementById('lb-prev').hidden = single;
  document.getElementById('lb-next').hidden = single;
}

function step(d) {
  current = (current + d + items.length) % items.length;
  format = 'poster';
  show();
}

document.getElementById('lb-prev').addEventListener('click', () => step(-1));
document.getElementById('lb-next').addEventListener('click', () => step(1));
document.getElementById('lb-close').addEventListener('click', () => lb.close());
lb.addEventListener('close', () => opener?.focus());
// Click on the dark background closes the lightbox
lb.addEventListener('click', (e) => {
  if (e.target.classList.contains('lb-stage') || e.target === lb) lb.close();
});
lb.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowLeft') step(-1);
  if (e.key === 'ArrowRight') step(1);
});

load();
