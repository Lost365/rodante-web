export async function initDevMode() {
  const params = new URLSearchParams(window.location.search);
  if (params.get('dev') !== '1') return false;

  const devEls = document.querySelectorAll('[data-dev-only]');
  if (devEls.length === 0) return false;

  for (const el of devEls) {
    el.hidden = false;
  }

  // Solo dist-dev contiene /assets/data/galeria.json y /assets/revision/
  try {
    const res = await fetch('/assets/data/galeria.json');
    if (!res.ok) return true;
    const { fotos } = await res.json();
    const unpub = fotos.filter((f) => !f.publicar);

    const soundList = document.getElementById('soundcheck-list');
    const showGal = document.getElementById('show-gallery');

    for (const foto of unpub) {
      const target = foto.acto === 'soundcheck' ? soundList : showGal;
      if (!target) continue;
      target.appendChild(buildDevFigure(foto, foto.acto === 'show'));
    }

    if (showGal) {
      const count = showGal.children.length;
      showGal.setAttribute('data-count', String(count));
      if (count >= 4) showGal.setAttribute('data-carousel', 'true');
    }
  } catch {
    // En producción (dist/) no existe galeria.json ni assets/revision/
  }

  return true;
}

function buildDevFigure(foto, inShow) {
  const fig = document.createElement('figure');
  fig.className = 'photo-frame';

  const inner = document.createElement('div');
  inner.className = 'photo-frame__inner';

  const badge = document.createElement('span');
  badge.className = 'dev-badge';
  badge.textContent = 'NO PUBLICAR · SIN AUTORIZACIÓN';
  inner.appendChild(badge);

  const img = document.createElement('img');
  img.className = 'photo-frame__img';
  img.src = `/${foto.archivo}`;
  img.alt = foto.alt;
  img.width = foto.ancho;
  img.height = foto.alto;
  img.loading = 'lazy';
  img.decoding = 'async';

  if (inShow) {
    const link = document.createElement('a');
    link.className = 'photo-zoom-btn';
    link.href = `/${foto.archivo}`;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.dataset.zoomSrc = `/${foto.archivo}`;
    link.dataset.zoomAlt = foto.alt;
    link.dataset.zoomW = String(foto.ancho);
    link.dataset.zoomH = String(foto.alto);
    link.setAttribute('aria-label', `Ampliar imagen: ${foto.alt}`);
    link.appendChild(img);
    inner.appendChild(link);
  } else {
    inner.appendChild(img);
  }

  const cap = document.createElement('figcaption');
  cap.className = 'photo-frame__hud mono';
  const left = document.createElement('span');
  left.textContent = foto.id.toUpperCase();
  const right = document.createElement('strong');
  right.textContent = foto.personas ? 'PERMISO DE IMAGEN' : 'EN REVISIÓN';
  cap.append(left, right);

  fig.append(inner, cap);
  if (!inShow) return fig;

  const wrap = document.createElement('div');
  wrap.className = 'show-item';
  const box = document.createElement('div');
  box.className = 'hud-box';
  const tag = document.createElement('span');
  tag.className = 'mono text-muted';
  tag.textContent = 'REVISIÓN INTERNA';
  const p = document.createElement('p');
  p.className = 'mt-sm';
  p.textContent = foto.nota || foto.alt;
  box.append(tag, p);
  wrap.append(fig, box);
  return wrap;
}
