import { FEATURES } from './config.js';
import { initDevMode } from './dev.js';
import { createMotionLoop } from './motion/loop.js';
import { initScrollSignal } from './motion/scroll-signal.js';
import { initLedWall } from './motion/led-wall.js';
import { initBeams } from './motion/beams.js';
import { initVinyl } from './motion/vinyl.js';
import { initReveal } from './motion/reveal.js';

const MOTION_PREF_KEY = 'rodante_motion_paused';
const WA_BASE = 'https://wa.me/573187160458?text=';

function readMotionPaused() {
  try {
    return window.localStorage.getItem(MOTION_PREF_KEY) === '1';
  } catch {
    return false;
  }
}

function writeMotionPaused(val) {
  try {
    window.localStorage.setItem(MOTION_PREF_KEY, val ? '1' : '0');
  } catch {
    // Sin acceso a localStorage: continúa en memoria
  }
}

function detectLowCapability() {
  const cores = typeof navigator.hardwareConcurrency === 'number' ? navigator.hardwareConcurrency : 8;
  const saveData = Boolean(navigator.connection && navigator.connection.saveData);
  return cores <= 4 || saveData;
}

function initMobileMenu() {
  const dialog = document.getElementById('menu-movil');
  const openBtn = document.querySelector('[data-menu-open]');
  const closeBtn = document.querySelector('[data-menu-close]');
  if (!dialog || !openBtn) return;

  openBtn.addEventListener('click', () => {
    if (typeof dialog.showModal === 'function') dialog.showModal();
    openBtn.setAttribute('aria-expanded', 'true');
  });

  const closeMenu = () => {
    if (dialog.open) dialog.close();
    openBtn.setAttribute('aria-expanded', 'false');
    openBtn.focus();
  };

  if (closeBtn) closeBtn.addEventListener('click', closeMenu);
  dialog.addEventListener('cancel', () => {
    openBtn.setAttribute('aria-expanded', 'false');
  });

  for (const link of dialog.querySelectorAll('a')) {
    link.addEventListener('click', () => {
      if (dialog.open) dialog.close();
      openBtn.setAttribute('aria-expanded', 'false');
    });
  }
}

function initServicePanel() {
  const layout = document.getElementById('servicios-layout');
  const panel = document.getElementById('service-panel');
  if (!layout || !panel) return;

  layout.classList.add('services-layout--enhanced');
  const cards = Array.from(layout.querySelectorAll('.service-card'));
  const numEl = panel.querySelector('[data-panel-num]');
  const titleEl = panel.querySelector('[data-panel-title]');
  const descEl = panel.querySelector('[data-panel-desc]');
  const waEl = panel.querySelector('[data-panel-wa]');

  function selectCard(card) {
    for (const c of cards) c.setAttribute('aria-current', c === card ? 'true' : 'false');
    const title = card.dataset.serviceTitle || '';
    if (numEl) numEl.textContent = card.dataset.serviceNum || '';
    if (titleEl) titleEl.textContent = title;
    if (descEl) descEl.textContent = card.dataset.serviceDesc || '';
    if (waEl) waEl.href = `${WA_BASE}${encodeURIComponent('Hola Backline Rodante, quiero cotizar: ' + title + '.')}`;
  }

  for (const card of cards) {
    const top = card.querySelector('.service-card__top');
    if (!top) continue;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn btn--ghost btn--compact';
    btn.textContent = 'Ver detalle';
    btn.addEventListener('click', () => selectCard(card));
    const actions = card.querySelector('.service-card__actions');
    if (actions) actions.appendChild(btn);
  }
}

function initDoorsVideo() {
  const video = document.getElementById('video-doors');
  const playBtn = document.querySelector('[data-video-play]');
  if (!video || !playBtn) return;

  const syncLabel = () => {
    playBtn.textContent = video.paused ? 'Reproducir video del equipo' : 'Pausar video del equipo';
  };

  playBtn.addEventListener('click', () => {
    if (video.paused) video.play().catch(() => {});
    else video.pause();
  });

  video.addEventListener('play', syncLabel);
  video.addEventListener('pause', syncLabel);
  video.addEventListener('ended', syncLabel);
}

function initLightbox() {
  const dialog = document.getElementById('visor-galeria');
  const stage = document.getElementById('visor-stage');
  const caption = document.getElementById('visor-pie');
  const closeBtn = document.querySelector('[data-lightbox-close]');
  const prevBtn = document.querySelector('[data-lightbox-prev]');
  const nextBtn = document.querySelector('[data-lightbox-next]');
  if (!dialog || !stage) return;

  let items = [];
  let index = 0;
  let opener = null;

  function collectItems() {
    items = [];
    const seen = new Set();
    for (const el of document.querySelectorAll('#show [data-zoom-src]')) {
      const src = el.dataset.zoomSrc;
      if (!src || seen.has(src)) continue;
      seen.add(src);
      items.push({
        src,
        alt: el.dataset.zoomAlt || '',
        w: Number(el.dataset.zoomW) || 800,
        h: Number(el.dataset.zoomH) || 600
      });
    }
  }

  function showIndex(i) {
    if (items.length === 0) return;
    index = (i + items.length) % items.length;
    const item = items[index];
    stage.replaceChildren();
    const img = document.createElement('img');
    img.className = 'lightbox__img';
    img.src = item.src;
    img.alt = item.alt;
    img.width = item.w;
    img.height = item.h;
    stage.appendChild(img);
    if (caption) caption.textContent = item.alt;
    if (prevBtn) prevBtn.hidden = items.length <= 1;
    if (nextBtn) nextBtn.hidden = items.length <= 1;
  }

  document.getElementById('show')?.addEventListener('click', (ev) => {
    const trigger = ev.target.closest('[data-zoom-src]');
    if (!trigger) return;
    ev.preventDefault();
    collectItems();
    opener = trigger;
    const targetIdx = items.findIndex((x) => x.src === trigger.dataset.zoomSrc);
    showIndex(Math.max(0, targetIdx));
    if (typeof dialog.showModal === 'function') dialog.showModal();
  });

  if (prevBtn) prevBtn.addEventListener('click', () => showIndex(index - 1));
  if (nextBtn) nextBtn.addEventListener('click', () => showIndex(index + 1));

  const closeDialog = () => {
    if (dialog.open) dialog.close();
  };

  if (closeBtn) closeBtn.addEventListener('click', closeDialog);
  dialog.addEventListener('close', () => {
    if (opener && typeof opener.focus === 'function') opener.focus();
  });
  dialog.addEventListener('keydown', (ev) => {
    if (ev.key === 'ArrowLeft') showIndex(index - 1);
    if (ev.key === 'ArrowRight') showIndex(index + 1);
  });
}

function initPreviewStagePlot() {
  const svg = document.getElementById('preview-stageplot');
  if (!svg || !FEATURES.stagePlot) {
    if (svg) svg.closest('.rider-stage-preview').hidden = true;
    return;
  }
  const tplZones = {
    'rock-5': ['bateria', 'bajo', 'guitarras', 'teclados'],
    'tropical-percusion': ['bateria', 'bajo', 'guitarras', 'teclados', 'percusion'],
    'festival-rotativo': ['bateria', 'bajo', 'guitarras', 'teclados'],
    'acustico-teatro': ['bateria', 'bajo', 'percusion', 'teclados']
  };
  const cards = document.querySelectorAll('#rider .template-card');
  for (const card of cards) {
    const href = card.getAttribute('href') || '';
    const id = href.split('plantilla=')[1];
    const zones = tplZones[id];
    if (!zones) continue;
    const activate = () => {
      for (const g of svg.querySelectorAll('.stageplot-zone-group')) {
        const on = zones.includes(g.dataset.zone);
        g.classList.toggle('is-active', on);
        const r = g.querySelector('.stageplot-zone');
        if (r) r.classList.toggle('is-active', on);
      }
    };
    card.addEventListener('mouseenter', activate);
    card.addEventListener('focus', activate);
  }
}

async function main() {
  document.documentElement.classList.add('js-ready');

  const mqReduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  let userPaused = readMotionPaused();
  const lowCap = detectLowCapability();
  const isReduced = () => mqReduce.matches || userPaused;

  if (!isReduced()) {
    document.documentElement.classList.add('js-motion');
  } else {
    document.documentElement.classList.add('motion-paused');
  }

  initMobileMenu();
  initServicePanel();
  initDoorsVideo();
  initLightbox();
  initPreviewStagePlot();
  await initDevMode();

  let ledWall;
  let beams;
  const loop = createMotionLoop({
    onLowFps: () => {
      ledWall?.stop();
      beams?.stop();
    }
  });

  ledWall = initLedWall(loop, { isReduced: isReduced(), isDegraded: lowCap });
  beams = initBeams({ isReduced: isReduced(), isDegraded: lowCap });
  const scrollSignal = initScrollSignal({ isReduced: isReduced() });
  const vinyl = initVinyl(loop, { isReduced: isReduced() });
  const reveal = initReveal({ isReduced: isReduced() });

  if (!FEATURES.viewTransitions) {
    document.documentElement.classList.add('no-view-transitions');
  }

  const toggles = Array.from(document.querySelectorAll('[data-motion-toggle]'));
  function syncMotionState() {
    const osReduced = mqReduce.matches;
    const off = osReduced || userPaused;
    document.documentElement.classList.toggle('motion-paused', off);
    document.documentElement.classList.toggle('js-motion', !off);
    loop.setPaused(off);
    ledWall.setReduced(off);
    scrollSignal.setPaused(off);
    vinyl.setPaused(off);
    reveal.setPaused(off);
    for (const btn of toggles) {
      btn.setAttribute('aria-pressed', off ? 'true' : 'false');
      btn.disabled = osReduced;
      btn.textContent = osReduced ? 'Movimiento reducido (sistema)' : (off ? 'Activar animaciones' : 'Pausar animaciones');
    }
  }

  for (const btn of toggles) {
    btn.addEventListener('click', () => {
      userPaused = !userPaused;
      writeMotionPaused(userPaused);
      syncMotionState();
    });
  }

  mqReduce.addEventListener('change', syncMotionState);
  syncMotionState();
}

main();
