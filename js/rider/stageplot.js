import { FEATURES } from '../config.js';

export function updateStagePlot(containerEl, activeZones) {
  if (!containerEl) return;
  if (!FEATURES.stagePlot) {
    containerEl.hidden = true;
    return;
  }
  containerEl.hidden = false;

  const groups = containerEl.querySelectorAll('.stageplot-zone-group');
  for (const g of groups) {
    const zone = g.dataset.zone;
    const active = activeZones.has(zone);
    g.classList.toggle('is-active', active);
    const rect = g.querySelector('.stageplot-zone');
    if (rect) rect.classList.toggle('is-active', active);
  }
}
