import { FEATURES } from '../config.js';

export function initLedWall(loop, { isReduced, isDegraded }) {
  const canvas = document.getElementById('hero-led-canvas');
  const host = document.getElementById('inicio');
  if (!canvas || !host) return { stop() {}, setReduced() {} };

  if (!FEATURES.ledWall) {
    canvas.hidden = true;
    return { stop() {}, setReduced() {} };
  }

  const ctx = canvas.getContext('2d');
  if (!ctx) return { stop() {}, setReduced() {} };

  let width = 0;
  let height = 0;
  let cols = 0;
  let rows = 0;
  let inView = true;
  let staticOnly = isReduced || isDegraded;
  let lastDraw = 0;
  const STEP = 28;
  const FRAME_MS = 1000 / 30;

  function resize() {
    const rect = host.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    width = Math.max(320, Math.floor(rect.width));
    height = Math.max(320, Math.floor(rect.height));
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cols = Math.ceil(width / STEP);
    rows = Math.ceil(height / STEP);
    drawFrame(performance.now());
  }

  function drawFrame(now) {
    ctx.clearRect(0, 0, width, height);
    const t = staticOnly ? 1.2 : now * 0.0012;
    const sweep = (t * 2.2) % (cols + 10);

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const wave = Math.sin(c * 0.35 + t) * Math.cos(r * 0.4 - t * 0.7);
        const distSweep = Math.abs(c - sweep);
        const boost = distSweep < 2.2 ? (1 - distSweep / 2.2) * 0.24 : 0;
        const alpha = Math.max(0.03, Math.min(0.28, 0.06 + wave * 0.05 + boost));

        if (boost > 0.08) {
          ctx.fillStyle = `rgba(231, 236, 23, ${alpha.toFixed(3)})`;
        } else if ((r + c) % 7 === 0) {
          ctx.fillStyle = `rgba(105, 2, 235, ${(alpha * 0.75).toFixed(3)})`;
        } else {
          ctx.fillStyle = `rgba(42, 42, 42, ${(alpha * 1.4).toFixed(3)})`;
        }
        ctx.fillRect(c * STEP + 6, r * STEP + 6, 4, 4);
      }
    }
  }

  function syncLoop() {
    if (staticOnly || !inView) {
      loop.unregister('led-wall');
      drawFrame(performance.now());
      return;
    }
    loop.register('led-wall', (now) => {
      if (!inView || staticOnly) return false;
      if (now - lastDraw >= FRAME_MS) {
        lastDraw = now;
        drawFrame(now);
      }
      return true;
    });
  }

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      inView = entries[0]?.isIntersecting ?? true;
      syncLoop();
    }, { threshold: 0.05 });
    io.observe(host);
  }

  window.addEventListener('resize', resize, { passive: true });
  resize();
  syncLoop();

  return {
    stop() {
      staticOnly = true;
      syncLoop();
    },
    setReduced(next) {
      staticOnly = Boolean(next) || isDegraded;
      syncLoop();
    }
  };
}
