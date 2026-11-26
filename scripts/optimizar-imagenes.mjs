import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const root = path.resolve(import.meta.dirname, '..');
const srcDir = path.join(root, 'entrada', 'material');
const imgDir = path.join(root, 'assets', 'img');
const revDir = path.join(imgDir, 'revision');
const vidDir = path.join(root, 'assets', 'video');

fs.mkdirSync(imgDir, { recursive: true });
fs.mkdirSync(revDir, { recursive: true });
fs.mkdirSync(vidDir, { recursive: true });

// Recortes verificados visualmente (nunca se amplía ninguna foto)
const CROPS = [
  { file: 'foto-01.webp', extract: { left: 0, top: 0, width: 755, height: 850 }, mobileWidth: 480 },
  { file: 'foto-09.webp', extract: { left: 0, top: 0, width: 871, height: 625 }, mobileWidth: 480 },
  { file: 'foto-13.webp', extract: { left: 0, top: 442, width: 735, height: 384 }, mobileWidth: 480 },
];

for (const item of CROPS) {
  const input = path.join(srcDir, item.file);
  const base = item.file.replace('.webp', '');
  await sharp(input)
    .extract(item.extract)
    .webp({ quality: 82 })
    .toFile(path.join(imgDir, `${base}.webp`));

  await sharp(input)
    .extract(item.extract)
    .resize({ width: item.mobileWidth })
    .webp({ quality: 80 })
    .toFile(path.join(imgDir, `${base}-${item.mobileWidth}.webp`));
}

// Copiar fotos no autorizadas para publicación a revisión (?dev=1)
for (const id of ['02', '03', '04', '05', '06', '07', '08', '10', '11', '12']) {
  fs.copyFileSync(path.join(srcDir, `foto-${id}.webp`), path.join(revDir, `foto-${id}.webp`));
}

// Copiar video y póster del Acto 4
fs.copyFileSync(path.join(srcDir, 'video-equipo.mp4'), path.join(vidDir, 'video-equipo.mp4'));
fs.copyFileSync(path.join(srcDir, 'video-equipo-poster.jpg'), path.join(vidDir, 'video-equipo-poster.jpg'));

// Composición Open Graph 1200x630 con foto-01 reducida sobre negro #0D0D0D (sin estirar)
const ogPhoto = await sharp(path.join(imgDir, 'foto-01.webp'))
  .resize({ width: 510, height: 574 })
  .toBuffer();

const ogSvg = Buffer.from(`<svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg">
  <rect width="1200" height="630" fill="#0D0D0D"/>
  <rect x="36" y="36" width="1128" height="558" fill="none" stroke="#2A2A2A" stroke-width="1.5"/>
  <rect x="36" y="36" width="8" height="558" fill="#E7EC17"/>
  <circle cx="112" cy="116" r="24" fill="none" stroke="#E7EC17" stroke-width="6"/>
  <circle cx="112" cy="116" r="12" fill="none" stroke="#E7EC17" stroke-width="1.5"/>
  <circle cx="112" cy="116" r="3.5" fill="#E7EC17"/>
  <text x="152" y="108" fill="#E7EC17" font-family="Arial, sans-serif" font-weight="700" font-size="16" letter-spacing="3">BACKLINE S.A.S.</text>
  <text x="152" y="134" fill="#FFFFFF" font-family="Arial, sans-serif" font-weight="700" font-size="32" letter-spacing="3">RODANTE</text>
  <text x="88" y="250" fill="#FFFFFF" font-family="Arial, sans-serif" font-weight="800" font-size="52">TODO LISTO ANTES</text>
  <text x="88" y="314" fill="#FFFFFF" font-family="Arial, sans-serif" font-weight="800" font-size="52">DE QUE SUBA</text>
  <text x="88" y="378" fill="#E7EC17" font-family="Arial, sans-serif" font-weight="800" font-size="52">LA BANDA</text>
  <text x="88" y="450" fill="#A6A6A6" font-family="Arial, sans-serif" font-size="22">Backline en Medellín · Shows, festivales</text>
  <text x="88" y="482" fill="#A6A6A6" font-family="Arial, sans-serif" font-size="22">y giras en todo Colombia · Desde 2015</text>
  <text x="88" y="548" fill="#E7EC17" font-family="monospace" font-size="17" letter-spacing="2">EQUIPO PROPIO · WHATSAPP +57 318 716 0458</text>
</svg>`);

await sharp(ogSvg)
  .composite([{ input: ogPhoto, left: 646, top: 28 }])
  .jpeg({ quality: 86 })
  .toFile(path.join(imgDir, 'og-image.jpg'));

for (const f of fs.readdirSync(imgDir)) {
  const full = path.join(imgDir, f);
  if (fs.statSync(full).isFile()) {
    console.log(f, fs.statSync(full).size, 'B');
  }
}
