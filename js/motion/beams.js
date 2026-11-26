import { FEATURES } from '../config.js';

export function initBeams({ isReduced, isDegraded }) {
  const beams = document.querySelectorAll('.beam');
  if (beams.length === 0) return { stop() {} };

  if (!FEATURES.beams || isReduced || isDegraded) {
    for (const b of beams) {
      if (!FEATURES.beams) b.hidden = true;
    }
  }

  return {
    stop() {
      document.documentElement.classList.add('motion-paused');
    }
  };
}
