import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const ROOT = path.resolve(import.meta.dirname, '..');
const DIST = path.join(ROOT, 'dist');
const faseArg = process.argv.find((a) => a.startsWith('--fase='));
const FASE = faseArg ? Number(faseArg.split('=')[1]) : 99;

const errors = [];
const ok = (msg) => console.log(`PASS: ${msg}`);
const fail = (msg) => {
  errors.push(msg);
  console.error(`FAIL: ${msg}`);
};

if (!fs.existsSync(DIST)) {
  console.error('FAIL: No existe dist/. Ejecuta primero node scripts/build.mjs');
  process.exit(1);
}

const walk = (dir) => {
  const out = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...walk(p));
    else out.push(p);
  }
  return out;
};

const readJson = (rel) => JSON.parse(fs.readFileSync(path.join(ROOT, rel), 'utf8'));
const site = readJson('data/site.json');
const { servicios } = readJson('data/servicios.json');
const { preguntas } = readJson('data/faq.json');
const { fotos } = readJson('data/galeria.json');

const allFiles = walk(DIST);
const htmlFiles = allFiles.filter((f) => f.endsWith('.html'));
const textFiles = allFiles.filter((f) => /\.(html|css|js|json|txt|xml)$/i.test(f));
const jsFiles = allFiles.filter((f) => f.endsWith('.js'));
const cssFiles = allFiles.filter((f) => f.endsWith('.css'));
const fontFiles = allFiles.filter((f) => f.endsWith('.woff2'));

const readAll = (files) => files.map((f) => ({ file: path.relative(DIST, f), text: fs.readFileSync(f, 'utf8') }));
const htmlDocs = readAll(htmlFiles);
const textDocs = readAll(textFiles);
const jsDocs = readAll(jsFiles);

// 1. Contacto idéntico y ningún teléfono o correo ajeno
const allowedEmails = new Set([site.correo.toLowerCase()]);
const allowedPhoneDigits = new Set(['573187160458', '576042528156', '6042528156', '3187160458']);
for (const doc of textDocs) {
  const emails = doc.text.match(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g) || [];
  for (const em of emails) {
    if (!allowedEmails.has(em.toLowerCase())) fail(`Correo no oficial "${em}" en ${doc.file}`);
  }
  const telMatches = doc.text.match(/(?:wa\.me\/|tel:)\+?[\d\s()-]{7,}|(?:\+57|57)\s*\(?\d{3}\)?[\s.-]*\d{3}[\s.-]*\d{4}/g) || [];
  for (const tm of telMatches) {
    const digits = tm.replace(/\D/g, '');
    if (!allowedPhoneDigits.has(digits)) fail(`Teléfono no oficial "${tm}" en ${doc.file}`);
  }
}
const indexHtml = htmlDocs.find((d) => d.file === 'index.html')?.text || '';
for (const req of [site.nit, site.direccion, site.correo, site.telefonoFijo, site.whatsappNumero, site.instagram, site.pieOficial]) {
  if (!indexHtml.includes(req)) fail(`Falta dato oficial "${req}" en dist/index.html`);
}
for (const doc of htmlDocs) {
  if (!doc.text.includes(site.pieOficial)) fail(`Falta pie oficial en ${doc.file}`);
}
ok('1. Contacto y datos legales idénticos');

// 2. Frases prohibidas y precios
const bannedPhrases = [
  'soluciones integrales',
  'de alto valor agregado',
  'los mejores',
  'líderes',
  'revolucionario',
  'experiencia premium',
  'llevamos tu show al siguiente nivel',
  'estimado cliente',
  'desde $'
];
for (const doc of textDocs) {
  const low = doc.text.toLowerCase();
  for (const p of bannedPhrases) {
    if (low.includes(p)) fail(`Frase prohibida "${p}" en ${doc.file}`);
  }
  if (/\$\s*\d/.test(doc.text)) fail(`Signo $ seguido de cifra en ${doc.file}`);
  if (/\bCOP\b/.test(doc.text)) fail(`Moneda COP detectada en ${doc.file}`);
}
ok('2. Cero frases prohibidas y cero precios');

// 3. Marcas solo dentro de data-historia-oficial
const brandWords = [
  'dw', 'fender', 'ampeg', 'nord', 'yamaha', 'gibson', 'marshall', 'roland', 'korg',
  'pearl', 'tama', 'ludwig', 'zildjian', 'sabian', 'paiste', 'shure', 'sennheiser',
  'midas', 'behringer', 'qsc', 'jbl', 'pioneer', 'technics', 'ibanez', 'prs',
  'mesa boogie', 'vox', 'gretsch', 'mapex', 'sonor', 'remo', 'evans', 'dunlop',
  'boss', 'moog', 'morat', 'balvin', 'budweiser', 'gef', 'montage'
];
const brandRe = new RegExp(`(?<![\\p{L}\\p{N}])(${brandWords.join('|')})(?![\\p{L}\\p{N}])`, 'giu');
for (const doc of textDocs) {
  const scrubbed = doc.file.endsWith('.html')
    ? doc.text.replace(/<div[^>]*data-historia-oficial[^>]*>[\s\S]*?<\/div>/gi, '')
    : doc.text;
  const m = scrubbed.match(brandRe);
  if (m) fail(`Marca detectada fuera de data-historia-oficial (${m.join(', ')}) en ${doc.file}`);
}
ok('3. Marcas restringidas exclusivamente a data-historia-oficial');

// 4. Producción limpia
for (const doc of textDocs) {
  if (doc.text.includes('[COMPLETAR')) fail(`Marcador [COMPLETAR] encontrado en ${doc.file}`);
}
for (const doc of htmlDocs) {
  if (doc.text.includes('<!--')) fail(`Comentario HTML encontrado en ${doc.file}`);
}
ok('4. Producción limpia sin [COMPLETAR] ni comentarios HTML');

// 5. Fotos: sin publicar:false en dist/, alt/width/height obligatorios, sin ampliar
const getWebpDims = (buf) => {
  if (buf.subarray(12, 16).toString() === 'VP8X') {
    return [1 + (buf[24] | (buf[25] << 8) | (buf[26] << 16)), 1 + (buf[27] | (buf[28] << 8) | (buf[29] << 16))];
  }
  if (buf.subarray(12, 16).toString() === 'VP8 ') {
    return [(buf.readUInt16LE(26) & 0x3fff), (buf.readUInt16LE(28) & 0x3fff)];
  }
  if (buf.subarray(12, 16).toString() === 'VP8L') {
    const b = buf.readUInt32LE(21);
    return [(b & 0x3fff) + 1, ((b >> 14) & 0x3fff) + 1];
  }
  return null;
};

if (fs.existsSync(path.join(DIST, 'assets/revision'))) fail('Carpeta assets/revision no debe existir en dist/');
for (const f of fotos.filter((x) => !x.publicar)) {
  const name = path.basename(f.archivo);
  if (allFiles.some((af) => path.basename(af) === name)) fail(`Foto no autorizada "${name}" copiada a dist/`);
}
for (const doc of htmlDocs) {
  const imgs = doc.text.match(/<img\b[^>]*>/gi) || [];
  for (const tag of imgs) {
    const src = /src="([^"]+)"/i.exec(tag)?.[1];
    const alt = /alt="([^"]*)"/i.exec(tag)?.[1];
    const w = Number(/width="(\d+)"/i.exec(tag)?.[1]);
    const h = Number(/height="(\d+)"/i.exec(tag)?.[1]);
    if (alt === undefined || alt.trim() === '') fail(`<img> sin alt descriptivo en ${doc.file}: ${src}`);
    if (!w || !h) fail(`<img> sin width/height en ${doc.file}: ${src}`);
    if (src && src.endsWith('.webp')) {
      const diskPath = path.join(DIST, src.replace(/^\//, ''));
      if (!fs.existsSync(diskPath)) fail(`Imagen inexistente ${src} en ${doc.file}`);
      else {
        const dims = getWebpDims(fs.readFileSync(diskPath));
        if (dims && (w > dims[0] || h > dims[1])) fail(`Imagen ampliada (${w}x${h} > ${dims[0]}x${dims[1]}) en ${src}`);
      }
    }
  }
}
ok('5. Fotos autorizadas, con alt/dimensiones y sin ampliación');

// 6. Sin recursos externos no autorizados
const allowedHosts = ['wa.me', 'instagram.com', 'www.instagram.com', 'www.google.com', 'schema.org', 'www.w3.org'];
for (const doc of textDocs) {
  const urls = doc.text.match(/https?:\/\/[^\s"'<>)]+/gi) || [];
  for (const u of urls) {
    try {
      const host = new URL(u).hostname.toLowerCase();
      const allowed = allowedHosts.includes(host) && (host !== 'www.google.com' || u.includes('/maps'));
      if (!allowed) fail(`Recurso externo no autorizado "${u}" en ${doc.file}`);
    } catch {
      fail(`URL malformada "${u}" en ${doc.file}`);
    }
  }
}
ok('6. Cero recursos externos fuera de lista blanca');

// 7. Presupuestos de peso
const fontBytes = fontFiles.reduce((a, f) => a + fs.statSync(f).size, 0);
const jsGzip = jsFiles.reduce((a, f) => a + zlib.gzipSync(fs.readFileSync(f)).length, 0);
const cssGzip = cssFiles.reduce((a, f) => a + zlib.gzipSync(fs.readFileSync(f)).length, 0);
if (fontBytes > 120 * 1024) fail(`Fuentes superan 120 KB: ${(fontBytes / 1024).toFixed(1)} KB`);
if (jsGzip > 60 * 1024) fail(`JS gzip supera 60 KB: ${(jsGzip / 1024).toFixed(1)} KB`);
if (cssGzip > 40 * 1024) fail(`CSS gzip supera 40 KB: ${(cssGzip / 1024).toFixed(1)} KB`);
for (const hf of htmlFiles) {
  const sz = fs.statSync(hf).size;
  if (sz > 60 * 1024) fail(`HTML ${path.relative(DIST, hf)} supera 60 KB: ${(sz / 1024).toFixed(1)} KB`);
}
const lcpImg = path.join(DIST, 'assets/img/foto-01.webp');
if (fs.existsSync(lcpImg) && fs.statSync(lcpImg).size > 120 * 1024) {
  fail(`Imagen LCP supera 120 KB: ${(fs.statSync(lcpImg).size / 1024).toFixed(1)} KB`);
}
ok(`7. Pesos OK (fuentes ${(fontBytes / 1024).toFixed(1)} KB, CSS gzip ${(cssGzip / 1024).toFixed(1)} KB, JS gzip ${(jsGzip / 1024).toFixed(1)} KB)`);

// 8. HTML válido, un h1, lang, IDs únicos, anclas resueltas, JSON-LD, CSP sin inline
const idsByPage = new Map();
for (const doc of htmlDocs) {
  if (!/<html[^>]*lang="es-CO"/i.test(doc.text)) fail(`Falta lang="es-CO" en ${doc.file}`);
  const h1Count = (doc.text.match(/<h1\b/gi) || []).length;
  if (h1Count !== 1) fail(`Se esperaba exactamente 1 <h1> en ${doc.file}, encontrados ${h1Count}`);
  if (/\sstyle="/i.test(doc.text) || /<style\b/i.test(doc.text)) fail(`Estilo inline prohibido por CSP en ${doc.file}`);
  const inlineScripts = (doc.text.match(/<script\b(?![^>]*\bsrc=)(?![^>]*application\/ld\+json)[^>]*>/gi) || []);
  if (inlineScripts.length > 0) fail(`Script inline prohibido por CSP en ${doc.file}`);

  const ids = new Set();
  for (const m of doc.text.matchAll(/\sid="([^"]+)"/g)) {
    if (ids.has(m[1])) fail(`ID duplicado "#${m[1]}" en ${doc.file}`);
    ids.add(m[1]);
  }
  idsByPage.set(doc.file, ids);

  for (const m of doc.text.matchAll(/<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)) {
    try { JSON.parse(m[1]); } catch (e) { fail(`JSON-LD inválido en ${doc.file}: ${e.message}`); }
  }
}
for (const doc of htmlDocs) {
  const pageIds = idsByPage.get(doc.file);
  for (const m of doc.text.matchAll(/href="([^"]*#[^"]+)"/g)) {
    const href = m[1];
    const [targetPath, hash] = href.split('#');
    const targetFile = !targetPath || targetPath === '/' ? 'index.html' : targetPath.replace(/^\//, '').replace(/\/$/, '') + '/index.html';
    const targetIds = targetPath === '' ? pageIds : idsByPage.get(targetFile);
    if (targetIds && !targetIds.has(hash)) fail(`Ancla rota "${href}" en ${doc.file}`);
  }
}
ok('8. Estructura HTML, anclas, JSON-LD y CSP sin inline');

// 9. Sin JS: contenido completo horneado
for (const s of servicios) {
  if (!indexHtml.includes(s.titulo)) fail(`Falta servicio "${s.titulo}" en HTML estático`);
}
for (const q of preguntas) {
  if (!indexHtml.includes(q.pregunta)) fail(`Falta FAQ "${q.pregunta}" en HTML estático`);
}
if (!indexHtml.includes('data-historia-oficial')) fail('Falta data-historia-oficial en index.html');
ok('9. Contenido completo disponible sin JavaScript');

// 10. Tecnologías prohibidas
const bannedTech = [/\bautoplay\b/i, /<audio\b/i, /\bAudioContext\b/, /\bwebkitAudioContext\b/, /\bwebgl\b/i, /\bgsap\b/i, /\blenis\b/i, /\bthree\b/i, /\blottie\b/i, /\baos\b/i, /\bswiper\b/i];
for (const doc of textDocs) {
  if (doc.file.endsWith('.json')) continue;
  for (const rx of bannedTech) {
    if (rx.test(doc.text)) fail(`Tecnología prohibida (${rx}) detectada en ${doc.file}`);
  }
}
ok('10. Cero tecnologías prohibidas');

// 11. Movimiento y prefers-reduced-motion
const allCss = cssFiles.map((f) => fs.readFileSync(f, 'utf8')).join('\n');
if (!/prefers-reduced-motion:\s*reduce/.test(allCss)) fail('Falta @media (prefers-reduced-motion: reduce) en CSS');
if (FASE >= 4) {
  const allJs = jsDocs.map((d) => d.text).join('\n');
  if (!/matchMedia\([^)]*prefers-reduced-motion/.test(allJs)) fail('El JS no consulta matchMedia(prefers-reduced-motion)');
}
ok('11. Reglas de movimiento reducido presentes');

// 12. Textos de interfaz oficiales (6.6)
if (FASE >= 3) {
  const corpus = [...htmlDocs, ...jsDocs].map((d) => d.text).join('\n');
  const requiredUi = [
    'Armar mi rider',
    'Escribir por WhatsApp',
    'Agregar al rider',
    'Enviar solicitud por WhatsApp',
    'Aún no has agregado equipos. Empieza con una plantilla.',
    'Listo. Abrimos WhatsApp con tu solicitud.',
    'Falta este dato para poder cotizar.',
    'Sujeto a confirmación',
    'Usamos tus datos solo para responder tu solicitud.',
    'Hola Backline Rodante, quiero cotizar backline.',
    'Backline Rodante S.A.S. · NIT 901.565.325-1 · Medellín'
  ];
  for (const txt of requiredUi) {
    if (!corpus.includes(txt)) fail(`Texto de interfaz oficial faltante: "${txt}"`);
  }
  ok('12. Textos oficiales de interfaz verificados');
} else {
  ok(`12. Textos base verificados (fase ${FASE}; textos dinámicos del Rider se validan desde fase 3)`);
}

if (errors.length > 0) {
  console.error(`\nTOTAL FALLOS: ${errors.length}`);
  process.exit(1);
}
console.log('\nVERIFICACIÓN COMPLETA: 0 FALLOS');
