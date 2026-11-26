import { MOTION_LIMITS } from '../config.js';

export function createMotionLoop({ onLowFps } = {}) {
  const tasks = new Map();
  let rafId = 0;
  let lastTime = 0;
  let lowFpsStart = 0;
  let paused = false;
  let degraded = false;

  function tick(now) {
    rafId = 0;
    if (paused || document.hidden || tasks.size === 0) {
      lastTime = 0;
      lowFpsStart = 0;
      return;
    }

    if (lastTime > 0) {
      const dt = now - lastTime;
      const fps = dt > 0 ? 1000 / dt : 60;
      if (!degraded && fps < MOTION_LIMITS.minFps && dt < 250) {
        if (!lowFpsStart) lowFpsStart = now;
        else if (now - lowFpsStart >= MOTION_LIMITS.lowFpsWindowMs) {
          degraded = true;
          if (typeof onLowFps === 'function') onLowFps();
        }
      } else {
        lowFpsStart = 0;
      }
    }
    lastTime = now;

    for (const [id, fn] of tasks) {
      const keepGoing = fn(now);
      if (keepGoing === false) tasks.delete(id);
    }

    if (tasks.size > 0 && !paused && !document.hidden) {
      rafId = window.requestAnimationFrame(tick);
    } else {
      lastTime = 0;
    }
  }

  function ensureRunning() {
    if (!rafId && !paused && !document.hidden && tasks.size > 0) {
      rafId = window.requestAnimationFrame(tick);
    }
  }

  function register(id, fn) {
    tasks.set(id, fn);
    ensureRunning();
  }

  function unregister(id) {
    tasks.delete(id);
  }

  function setPaused(nextPaused) {
    paused = Boolean(nextPaused);
    if (paused && rafId) {
      window.cancelAnimationFrame(rafId);
      rafId = 0;
      lastTime = 0;
    } else if (!paused) {
      ensureRunning();
    }
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && rafId) {
      window.cancelAnimationFrame(rafId);
      rafId = 0;
      lastTime = 0;
    } else if (!document.hidden && !paused) {
      ensureRunning();
    }
  });

  return { register, unregister, setPaused };
}
