// Shared header, footer and demo banner.
import { isDemo } from './data.js';

const page = document.body.dataset.page;
const links = [
  ['gallery', 'index.html', 'Gallery'],
  ['assignment', 'assignment.html', 'Assignment'],
  ['upload', 'upload.html', 'Upload'],
  ['resources', 'resources.html', 'Resources'],
];

const header = document.createElement('header');
header.className = 'site-header';
header.innerHTML = `
  <a class="wordmark" href="index.html">
    <span class="wordmark-mark" aria-hidden="true"><i></i><i></i><i></i></span>
    <span>One System<br><b>Three Formats</b></span>
  </a>
  <nav aria-label="Main">
    ${links
      .map(([key, href, label]) =>
        `<a href="${href}"${key === page ? ' aria-current="page"' : ''}>${label}</a>`)
      .join('')}
  </nav>`;
document.body.prepend(header);

if (isDemo) {
  const banner = document.createElement('div');
  banner.className = 'demo-banner';
  banner.textContent =
    'Demo mode: Supabase is not connected, so uploads are only saved in this browser.';
  header.after(banner);
}

const footer = document.createElement('footer');
footer.className = 'site-footer';
footer.innerHTML =
  '<p>Figma exercise · Auto Layout &amp; Components (+ Properties) · Multimedia Design</p>';
document.body.append(footer);
