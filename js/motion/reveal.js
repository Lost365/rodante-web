export function initReveal({ isReduced }) {
  const sections = Array.from(document.querySelectorAll('.act-section'));

  if (isReduced || !('IntersectionObserver' in window)) {
    for (const s of sections) s.classList.add('is-inview');
  } else {
    const io = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-inview');
          io.unobserve(entry.target);
        }
      }
    }, { rootMargin: '120px 0px', threshold: 0.01 });

    for (const s of sections) io.observe(s);
  }

  // M9: Paralaje sutil <= 12 px solo con puntero fino
  const finePointer = window.matchMedia && window.matchMedia('(pointer: fine)').matches;
  const parallaxFrames = Array.from(document.querySelectorAll('.photo-frame[data-parallax]'));
  let paused = isReduced;
  let pendingEv = null;

  if (finePointer && parallaxFrames.length > 0) {
    window.addEventListener('pointermove', (ev) => {
      if (paused) return;
      pendingEv = ev;
      if (initReveal._raf) return;
      initReveal._raf = window.requestAnimationFrame(() => {
        initReveal._raf = 0;
        if (!pendingEv || paused) return;
        const nx = (pendingEv.clientX / window.innerWidth - 0.5) * 2;
        const ny = (pendingEv.clientY / window.innerHeight - 0.5) * 2;
        const px = Math.max(-10, Math.min(10, nx * 10));
        const py = Math.max(-10, Math.min(10, ny * 10));
        for (const f of parallaxFrames) {
          f.style.setProperty('--px', `${px.toFixed(1)}px`);
          f.style.setProperty('--py', `${py.toFixed(1)}px`);
        }
      });
    }, { passive: true });
  }

  return {
    setPaused(next) {
      paused = Boolean(next);
      if (paused) {
        for (const s of sections) s.classList.add('is-inview');
        for (const f of parallaxFrames) {
          f.style.setProperty('--px', '0px');
          f.style.setProperty('--py', '0px');
        }
      }
    }
  };
}
