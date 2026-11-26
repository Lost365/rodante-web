import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const IS_DEV = process.argv.includes('--dev');
const OUT = path.join(ROOT, IS_DEV ? 'dist-dev' : 'dist');

const readJson = (rel) => JSON.parse(fs.readFileSync(path.join(ROOT, rel), 'utf8'));
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const cpDir = (src, dst, filter = () => true) => {
  if (!fs.existsSync(src)) return;
  fs.mkdirSync(dst, { recursive: true });
  for (const e of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, e.name), d = path.join(dst, e.name);
    if (!filter(s, e)) continue;
    e.isDirectory() ? cpDir(s, d, filter) : fs.copyFileSync(s, d);
  }
};

const site = readJson('data/site.json');
const { servicios, franjaCondiciones } = readJson('data/servicios.json');
const { preguntas } = readJson('data/faq.json');
const { fotos } = readJson('data/galeria.json');
const { plantillas } = readJson('data/rider-catalogo.json');

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });

const waHref = (msg = site.whatsappMensajeInicial) => `${site.whatsappBase}${encodeURIComponent(msg)}`;
const logoFile = (variant) => ['svg', 'png'].map((ext) => `${variant}.${ext}`).find((f) => fs.existsSync(path.join(ROOT, 'assets/logo', f)));
const renderLogo = (variant = 'logo-color') => {
  const f = logoFile(variant);
  if (f) return `<img class="brand-mark__img" src="/assets/logo/${f}" alt="Backline Rodante" width="160" height="44">`;
  const note = IS_DEV ? '<!-- [COMPLETAR logo oficial] -->' : '';
  return `${note}<span class="brand-mark__placeholder"><span class="vinyl-disc" aria-hidden="true"></span><span class="brand-mark__wordmark"><span class="brand-mark__eyebrow">Backline </span><span class="brand-mark__name">RODANTE</span></span></span>`;
};

const renderPhoto = (p, isLcp = false, inShow = false) => {
  const srcset = p.archivoMovil ? ` srcset="/${p.archivoMovil} 480w, /${p.archivo} ${p.ancho}w" sizes="(max-width: 767px) 92vw, ${Math.min(p.ancho, 620)}px"` : '';
  const attrs = isLcp ? 'fetchpriority="high" decoding="async"' : 'loading="lazy" decoding="async"';
  const img = `<img class="photo-frame__img" src="/${p.archivo}"${srcset} alt="${esc(p.alt)}" width="${p.ancho}" height="${p.alto}" ${attrs}>`;
  const media = inShow ? `<a class="photo-zoom-btn" href="/${p.archivo}" target="_blank" rel="noopener noreferrer" data-zoom-src="/${p.archivo}" data-zoom-alt="${esc(p.alt)}" data-zoom-w="${p.ancho}" data-zoom-h="${p.alto}" aria-label="Ampliar imagen: ${esc(p.alt)}">${img}</a>` : img;
  const par = isLcp ? ' data-parallax' : '';
  const fig = `<figure class="photo-frame"${par}><div class="photo-frame__inner">${media}</div><figcaption class="photo-frame__hud mono"><span>${esc(p.id.toUpperCase())}</span><strong>${p.acto === 'portada' ? 'LOGO VISIBLE · TARIMA' : 'ARCHIVO REAL'}</strong></figcaption></figure>`;
  if (!inShow) return fig;
  return `<div class="show-item">${fig}<div class="hud-box"><span class="mono text-muted">ARCHIVO DE ESCENA</span><p class="mt-sm">${esc(p.alt)}</p><button class="btn btn--ghost btn--compact mt-md" type="button" data-js-only data-zoom-src="/${p.archivo}" data-zoom-alt="${esc(p.alt)}" data-zoom-w="${p.ancho}" data-zoom-h="${p.alto}">Ver en tamaño completo</button></div></div>`;
};

const jsonLd = JSON.stringify({
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'LocalBusiness',
      name: site.nombreComercial,
      legalName: site.razonSocial,
      taxID: site.nit,
      description: site.subtitulo,
      telephone: site.telefonoFijo,
      email: site.correo,
      sameAs: [site.instagramUrl],
      areaServed: { '@type': 'Country', name: 'Colombia' },
      address: {
        '@type': 'PostalAddress',
        streetAddress: 'Carrera 89 #43-25',
        addressLocality: 'Medellín',
        addressRegion: 'Antioquia',
        addressCountry: 'CO',
      },
      openingHoursSpecification: [{
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
        opens: '07:00',
        closes: '18:00',
      }],
    },
    {
      '@type': 'FAQPage',
      mainEntity: preguntas.map((q) => ({
        '@type': 'Question',
        name: q.pregunta,
        acceptedAnswer: { '@type': 'Answer', text: q.respuesta },
      })),
    },
  ],
});

const headMeta = (relUrl) => {
  const csp = `<meta http-equiv="Content-Security-Policy" content="default-src 'self'; img-src 'self' data:; media-src 'self'; font-src 'self'; style-src 'self'; script-src 'self'; object-src 'none'; base-uri 'self'">`;
  if (!site.dominio) return csp;
  const full = `${site.dominio.replace(/\/$/, '')}${relUrl}`;
  return `${csp}\n  <link rel="canonical" href="${esc(full)}">\n  <meta property="og:url" content="${esc(full)}">`;
};

const renderServicios = () => {
  const cards = servicios.map((s, i) => `<article class="service-card" data-service-id="${esc(s.id)}" data-service-num="${esc(s.numero)}" data-service-title="${esc(s.titulo)}" data-service-desc="${esc(s.descripcion)}" data-reveal="${i + 1}"${i === 0 ? ' aria-current="true"' : ''}>
    <div class="service-card__top"><span class="service-card__num">${esc(s.numero)}</span><h3 class="service-card__title">${esc(s.titulo)}</h3></div>
    <p class="service-card__desc">${esc(s.descripcion)}</p>
    <div class="service-card__actions">
      <a class="btn btn--ghost btn--compact" href="${waHref(`Hola Backline Rodante, quiero cotizar: ${s.titulo}.`)}" target="_blank" rel="noopener noreferrer">Cotizar este servicio</a>
    </div>
  </article>`).join('\n');
  const first = servicios[0];
  return `<div class="services-layout" id="servicios-layout">
    <div class="services-list">${cards}</div>
    <aside class="hud-box service-panel" id="service-panel" aria-live="polite">
      <span class="mono text-lima">DETALLE DEL SERVICIO · <span data-panel-num>${esc(first.numero)}</span></span>
      <h3 data-panel-title>${esc(first.titulo)}</h3>
      <p class="text-muted" data-panel-desc>${esc(first.descripcion)}</p>
      <p class="text-muted">Incluye logística de transporte desde Medellín y confirmación según rider técnico.</p>
      <div class="hero-actions">
        <a class="btn btn--primary" href="/rider/">Armar mi rider</a>
        <a class="btn btn--secondary btn--compact" data-panel-wa href="${waHref(`Hola Backline Rodante, quiero cotizar: ${first.titulo}.`)}" target="_blank" rel="noopener noreferrer">Escribir por WhatsApp</a>
      </div>
    </aside>
  </div>
  <div class="conditions-strip" data-reveal="6">
    <p><strong>Condiciones:</strong> ${esc(franjaCondiciones)}</p>
    <a class="btn btn--ghost btn--compact" href="/rider/">Configurar modalidad</a>
  </div>
  <div class="coverage-grid">
    <article class="hud-box" data-reveal="7"><span class="mono text-lima">COBERTURA LOCAL</span><h3 class="mt-xs mb-sm">Valle de Aburrá</h3><p class="text-muted">${esc(site.cobertura.valleAburra)}</p></article>
    <article class="hud-box" data-reveal="8"><span class="mono text-lima">COBERTURA NACIONAL</span><h3 class="mt-xs mb-sm">Todo Colombia</h3><p class="text-muted">${esc(site.cobertura.todoColombia)}</p></article>
  </div>`;
};

const renderVideo = () => {
  if (!site.video.publicar) return '';
  const devComment = IS_DEV ? `<!-- ${esc(site.video.notaPermiso)} · [COMPLETAR subtítulos .vtt] -->` : '';
  return `${devComment}<div class="video-shell" data-reveal="1">
    <div class="photo-frame"><div class="photo-frame__inner video-player-wrap">
      <video id="video-doors" controls playsinline preload="none" poster="/${site.video.poster}" width="${site.video.ancho}" height="${site.video.alto}">
        <source src="/${site.video.archivo}" type="video/mp4">
      </video>
    </div><div class="photo-frame__hud mono"><span>ACTO 04 · EQUIPO EN MONTAJE</span><strong>360×640 · 42 S</strong></div></div>
    <button class="btn btn--secondary btn--compact video-play-btn" type="button" data-video-play data-js-only>Reproducir video del equipo</button>
  </div>`;
};

const soundcheckPub = fotos.filter((f) => f.publicar && f.acto === 'soundcheck');
const showPub = fotos.filter((f) => f.publicar && f.acto === 'show');
const portada = fotos.find((f) => f.publicar && f.acto === 'portada');

const footerHtml = `<footer class="site-footer">
  <div class="container">
    <div class="site-footer__grid">
      <div>${renderLogo('logo-color')}<p class="text-muted mt-sm">${esc(site.pieOficial)}</p><p class="text-muted">${esc(site.direccion)}</p></div>
      <div><p class="mono text-lima mb-sm">CONTACTO DIRECTO</p><p><a href="${waHref()}" target="_blank" rel="noopener noreferrer">WhatsApp ${esc(site.whatsappNumero)}</a></p><p><a href="mailto:${esc(site.correo)}">${esc(site.correo)}</a></p><p><a href="${esc(site.telefonoFijoHref)}">${esc(site.telefonoFijo)}</a> (fijo, no WhatsApp)</p></div>
      <div><p class="mono text-lima mb-sm">HORARIOS Y REDES</p><p class="text-muted">Bodega: ${esc(site.horarioBodega)}</p><p><a href="${esc(site.instagramUrl)}" target="_blank" rel="noopener noreferrer">Instagram ${esc(site.instagram)}</a></p><p><a href="/privacidad/">Política de privacidad</a></p></div>
    </div>
    <div class="site-footer__meta"><span>${esc(site.pieOficial)}</span><div class="site-footer__links"><a href="/rider/">Armar mi rider</a><a href="/privacidad/">Privacidad</a><a href="/#preguntas">Preguntas frecuentes</a></div></div>
  </div>
</footer>`;

const devBanner = IS_DEV ? `<div class="dev-banner" hidden data-dev-only>MODO REVISIÓN (?dev=1) · FOTOS SIN AUTORIZACIÓN Y MARCADORES VISIBLES</div>` : '';

const tokensMap = (relUrl) => ({
  '<!--@head-meta-->': headMeta(relUrl),
  '<!--@logo-->': renderLogo('logo-color'),
  '<!--@logo-print-->': renderLogo('logo-negro'),
  '<!--@json-ld-->': `<script type="application/ld+json">${jsonLd}</script>`,
  '<!--@whatsapp-cta-->': `<a class="btn btn--secondary" href="${waHref()}" target="_blank" rel="noopener noreferrer">Escribir por WhatsApp</a>`,
  '<!--@whatsapp-dock-->': `<a class="btn btn--secondary btn--compact" href="${waHref()}" target="_blank" rel="noopener noreferrer">Escribir por WhatsApp</a>`,
  '<!--@whatsapp-link-->': `<a href="${waHref()}" target="_blank" rel="noopener noreferrer">${esc(site.whatsappNumero)}</a>`,
  '<!--@portada-foto-->': portada ? renderPhoto(portada, true, false) : '',
  '<!--@servicios-->': renderServicios(),
  '<!--@historia-oficial-->': `<div class="historia-oficial" data-historia-oficial>${site.historiaOficial.map((p) => `<p>${esc(p)}</p>`).join('')}</div>`,
  '<!--@soundcheck-galeria-->': `<div id="soundcheck-list" class="soundcheck-gallery">${soundcheckPub.map((p) => renderPhoto(p, false, false)).join('')}</div>`,
  '<!--@video-acto4-->': renderVideo(),
  '<!--@show-galeria-->': `<div id="show-gallery" class="show-gallery" data-count="${showPub.length}"${showPub.length >= 4 ? ' data-carousel="true"' : ''}>${showPub.map((p) => renderPhoto(p, false, true)).join('')}</div>`,
  '<!--@plantillas-preview-->': `<div class="rider-templates-grid">${plantillas.map((t) => `<a class="template-card" href="/rider/?plantilla=${esc(t.id)}"><span class="mono text-lima">PLANTILLA</span><strong>${esc(t.nombre)}</strong><span class="text-muted">${esc(t.resumen)}</span></a>`).join('')}</div>`,
  '<!--@faq-->': `<div class="faq-list">${preguntas.map((q) => `<details class="faq-item" id="${esc(q.id)}"><summary class="faq-item__q"><span>${esc(q.pregunta)}</span><svg class="faq-item__icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></summary><div class="faq-item__a"><p>${esc(q.respuesta)}</p></div></details>`).join('')}</div>`,
  '<!--@contacto-->': `<div class="contact-grid">
    <div class="contact-card"><span class="mono text-lima">WHATSAPP COMERCIAL (PRINCIPAL)</span><p>${esc(site.whatsappNumero)}</p><a class="btn btn--primary btn--compact w-fit" href="${waHref()}" target="_blank" rel="noopener noreferrer">Escribir por WhatsApp</a><p class="text-muted">${esc(site.emergenciaTarima)}</p></div>
    <div class="contact-card"><span class="mono text-lima">FIJO · CORREO · INSTAGRAM</span><p>Teléfono fijo: <a href="${esc(site.telefonoFijoHref)}">${esc(site.telefonoFijo)}</a> (${esc(site.telefonoFijoNota)})</p><p>Correo: <a href="mailto:${esc(site.correo)}">${esc(site.correo)}</a></p><p>Instagram: <a href="${esc(site.instagramUrl)}" target="_blank" rel="noopener noreferrer">${esc(site.instagram)}</a></p></div>
    <div class="contact-card"><span class="mono text-lima">BODEGA Y HORARIO</span><p>${esc(site.direccion)}</p><p class="text-muted">Horario bodega: ${esc(site.horarioBodega)}</p><a class="btn btn--ghost btn--compact w-fit" href="${esc(site.mapaUrl)}" target="_blank" rel="noopener noreferrer">Ver ubicación en mapa</a></div>
    <div class="contact-card"><span class="mono text-lima">OPERACIÓN DE EVENTOS</span><p>${esc(site.operacionEventos)}</p><p class="text-muted">${esc(site.ui.avisoDatos)}</p></div>
  </div>`,
  '<!--@privacidad-pendiente-->': IS_DEV ? '<p class="dev-placeholder mt-md" data-dev-only>[COMPLETAR texto de tratamiento de datos, revisado por abogado]</p>' : '',
  '<!--@footer-->': footerHtml,
  '<!--@dev-banner-->': devBanner,
});

for (const [srcRel, relUrl] of [['src/index.html', '/'], ['src/rider/index.html', '/rider/'], ['src/privacidad/index.html', '/privacidad/'], ['src/404.html', '/404.html']]) {
  let html = fs.readFileSync(path.join(ROOT, srcRel), 'utf8');
  for (const [k, v] of Object.entries(tokensMap(relUrl))) html = html.replaceAll(k, v);
  if (!IS_DEV) html = html.replace(/<!--[\s\S]*?-->/g, '');
  const dest = path.join(OUT, srcRel.replace(/^src\//, ''));
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.writeFileSync(dest, html);
}

// CSS único concatenado
const cssOrder = ['tokens.css', 'base.css', 'layout.css', 'components.css', 'acts.css', 'motion.css', 'print.css'];
const cssText = cssOrder.map((f) => fs.readFileSync(path.join(ROOT, 'css', f), 'utf8')).join('\n').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\n{2,}/g, '\n');
fs.mkdirSync(path.join(OUT, 'assets/css'), { recursive: true });
fs.writeFileSync(path.join(OUT, 'assets/css/styles.css'), cssText.trim());

// JS y JSON del Rider
cpDir(path.join(ROOT, 'js'), path.join(OUT, 'assets/js'));
fs.mkdirSync(path.join(OUT, 'assets/data'), { recursive: true });
fs.copyFileSync(path.join(ROOT, 'data/rider-catalogo.json'), path.join(OUT, 'assets/data/rider-catalogo.json'));
cpDir(path.join(ROOT, 'assets/fonts'), path.join(OUT, 'assets/fonts'));
cpDir(path.join(ROOT, 'assets/logo'), path.join(OUT, 'assets/logo'));
if (site.video.publicar) cpDir(path.join(ROOT, 'assets/video'), path.join(OUT, 'assets/video'));
cpDir(path.join(ROOT, 'assets/img'), path.join(OUT, 'assets/img'), (s) => !s.includes(`${path.sep}revision`));
if (IS_DEV) {
  cpDir(path.join(ROOT, 'assets/img/revision'), path.join(OUT, 'assets/revision'));
  fs.copyFileSync(path.join(ROOT, 'data/galeria.json'), path.join(OUT, 'assets/data/galeria.json'));
}

if (site.dominio) {
  const dom = site.dominio.replace(/\/$/, '');
  fs.writeFileSync(path.join(OUT, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${dom}/sitemap.xml\n`);
  fs.writeFileSync(path.join(OUT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${dom}/</loc></url><url><loc>${dom}/rider/</loc></url><url><loc>${dom}/privacidad/</loc></url></urlset>\n`);
} else {
  console.log('[COMPLETAR dominio]: omitidos canonical, og:url, robots.txt y sitemap.xml en build.');
}
if (!logoFile('logo-color')) console.log('[COMPLETAR logo oficial]: usando marcador textual RODANTE hasta recibir assets/logo/logo-color.svg.');
if (!IS_DEV) console.log('[COMPLETAR] Omitido texto legal pendiente en /privacidad/ y marcadores de revisión en dist/.');
console.log(`Build ${IS_DEV ? 'DESARROLLO (dist-dev/)' : 'PRODUCCIÓN (dist/)'} completado.`);
