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
  <a class="wordmark" href="index.html" aria-label="One System, Three Formats: home">
    <dotlottie-wc class="logo" src="assets/logo.lottie" aria-hidden="true"></dotlottie-wc>
  </a>
  <nav aria-label="Main">
    ${links
      .map(([key, href, label]) =>
        `<a href="${href}"${key === page ? ' aria-current="page"' : ''}>${label}</a>`)
      .join('')}
  </nav>`;
document.body.prepend(header);

// Animated logo (dotLottie): plays once on load and again on hover.
// With reduced motion it jumps straight to the finished logo.
const LOTTIE_WC = 'https://cdn.jsdelivr.net/npm/@lottiefiles/dotlottie-wc@0.12.3/+esm';
const logo = header.querySelector('.logo');
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
import(LOTTIE_WC).then(() => customElements.whenDefined('dotlottie-wc')).then(() => {
  const waitForPlayer = () => {
    const player = logo.dotLottie;
    if (!player) return requestAnimationFrame(waitForPlayer);
    player.addEventListener('load', () => {
      if (reduceMotion) player.setFrame(player.totalFrames - 1);
      else player.play();
    });
    if (!reduceMotion) {
      header.querySelector('.wordmark').addEventListener('mouseenter', () => {
        player.stop();
        player.play();
      });
    }
  };
  waitForPlayer();
});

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
