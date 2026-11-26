import { FEATURES } from '../config.js';

export function initVinyl(loop, { isReduced }) {
  const discs = Array.from(document.querySelectorAll('.vinyl-disc'));
  if (discs.length === 0 || !FEATURES.vinyl) return { setPaused() {} };

  let paused = isReduced;
  let currentAngle = 0;
  let targetAngle = 0;
  let lastScrollY = window.scrollY;

  function applyAngle(deg) {
    for (const d of discs) {
      d.style.setProperty('--vinyl-angle', `${deg.toFixed(1)}deg`);
    }
  }

  function step() {
    if (paused) return false;
    const diff = targetAngle - currentAngle;
    if (Math.abs(diff) < 0.15) {
      currentAngle = targetAngle;
      applyAngle(currentAngle);
      return false;
    }
    currentAngle += diff * 0.14;
    applyAngle(currentAngle);
    return true;
  }

  window.addEventListener('scroll', () => {
    if (paused) return;
    const y = window.scrollY;
    const delta = y - lastScrollY;
    lastScrollY = y;
    targetAngle += delta * 0.28;
    loop.register('vinyl', step);
  }, { passive: true });

  return {
    setPaused(next) {
      paused = Boolean(next);
      if (paused) {
        loop.unregister('vinyl');
        applyAngle(0);
      }
    }
  };
}
