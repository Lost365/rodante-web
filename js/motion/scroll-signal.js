import { FEATURES } from '../config.js';

export function initScrollSignal({ isReduced }) {
  const rail = document.querySelector('.signal-rail');
  const line = document.querySelector('.signal-rail__line');
  const nodes = Array.from(document.querySelectorAll('.signal-rail__node'));
  const navLinks = Array.from(document.querySelectorAll('.site-nav__link'));
  const sections = Array.from(document.querySelectorAll('section[data-act]'));

  if (!rail) return { setPaused() {} };

  if (!FEATURES.scrollSignal) {
    rail.hidden = true;
    return { setPaused() {} };
  }

  const TOTAL_LEN = 272;
  let paused = isReduced;
  let ticking = false;
  let maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);

  function measure() {
    maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    updateProgress();
  }

  function paintStaticFull() {
    rail.style.setProperty('--signal-progress', '1');
    if (line) line.setAttribute('stroke-dashoffset', '0');
  }

  function updateProgress() {
    ticking = false;
    if (paused) {
      paintStaticFull();
      return;
    }
    const ratio = Math.min(1, Math.max(0, window.scrollY / maxScroll));
    rail.style.setProperty('--signal-progress', ratio.toFixed(4));
    if (line) {
      line.setAttribute('stroke-dashoffset', (TOTAL_LEN * (1 - ratio)).toFixed(1));
    }
  }

  function onScroll() {
    if (paused || ticking) return;
    ticking = true;
    window.requestAnimationFrame(updateProgress);
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', measure, { passive: true });

  if ('IntersectionObserver' in window && sections.length > 0) {
    const io = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const id = entry.target.id;
        for (const n of nodes) {
          n.setAttribute('aria-current', n.getAttribute('href') === `#${id}` ? 'true' : 'false');
        }
        for (const l of navLinks) {
          l.setAttribute('aria-current', l.getAttribute('href') === `#${id}` ? 'true' : 'false');
        }
      }
    }, { rootMargin: '-35% 0px -50% 0px', threshold: 0.01 });

    for (const s of sections) io.observe(s);
  }

  if (paused) paintStaticFull();
  else updateProgress();

  return {
    setPaused(next) {
      paused = Boolean(next);
      if (paused) paintStaticFull();
      else updateProgress();
    }
  };
}
