# Registro de avance por fases · Backline Rodante S.A.S.

## Fase 0 · Preparación e inspección de entradas — COMPLETADA
- **Leídos completos:** `Backline_Rodante_-_Documento_maestro_web.docx` (22 capítulos y anexos A–F), `plan-animaciones-y-codigo-backline-rodante.md` y `PROMPT.md`.
- **Verificación de zips:** `Rodante - material web.zip` descomprimido en `entrada/material/` con 13 fotos `.webp`, `video-equipo.mp4` (360×640, 42 s) y `video-equipo-poster.jpg` (360×640). Confirmado que `Rodante - logo oficial.zip` no fue adjuntado en la entrada.
- **Inspección visual de las 13 fotos y póster:** Revisadas todas las piezas una por una; definidas y probadas visualmente las coordenadas exactas de recorte para `foto-01`, `foto-09` y `foto-13`, y aplicado el criterio 9.3 sobre `foto-10` (`publicar: false` por ausencia de recorte limpio ≥ 600 px sin logos de terceros).
- **Documentos iniciales creados:** `docs/plan.md`, `docs/decisiones.md`, `docs/pendientes.md` y este `docs/avance.md`.
- **Siguiente paso:** Fase 1 (fundamentos, tokens, fuentes autohospedadas WOFF2 ≤ 120 KB, `data/*.json`, `build.mjs`, `verificar.mjs`, launchers y HTML semántico completo sin JS).

## Fase 1 · Fundamentos y contenido estático — COMPLETADA
- Descargadas 5 fuentes WOFF2 autohospedadas en `assets/fonts/` (`108.2 KB` total ≤ 120 KB) con subconjunto latino y signos del español + `size-adjust`.
- Procesadas `foto-01`, `foto-09`, `foto-13` con recortes verificados y compuesta `og-image.jpg` (`1200×630`) sin estirar.
- Creados `data/*.json`, `css/*`, `src/*.html`, `scripts/build.mjs` (222 líneas ≤ 250, librería estándar), `scripts/verificar.mjs`, `_headers.ejemplo` y launchers (`iniciar-local.*`, `actualizar-sitio.*`).
- `node scripts/verificar.mjs --fase=1` ejecutado con **0 fallos**.

## Fase 2 · Diseño estático de los siete actos y responsive — COMPLETADA
- Afinados los 7 actos, visor `<dialog>`, vista previa de Stage Plot en Acto 6 y mejora progresiva sin botones muertos sin JavaScript (`data-js-only`).
- Probado en Chrome real sin JS a `1280×800` y `360×780`: 0 desbordamiento horizontal; corregido desborde del encabezado móvil a 360 px por precedencia CSS y ajustada la portada para verse completa sin scroll en escritorio.
- `node scripts/verificar.mjs --fase=2` ejecutado con **0 fallos**.
- **Siguiente paso:** Fase 3 (Rider Builder interactivo en `/rider/`, Stage Plot SVG, impresión limpia, salida WhatsApp y privacidad).

## Fase 3 · Rider Builder, Stage Plot, impresión y privacidad — COMPLETADA
- Implementados módulos ES del Rider Builder (`js/rider/state.js`, `whatsapp.js`, `stageplot.js`, `ui.js`) y `js/dev.js` + `js/dev-page.js`.
- Validado flujo completo en Chrome real (`/rider/`): validación accesible en línea con foco al primer error, plantillas en un clic, catálogo genérico por categorías con cantidades 1–99 y notas, persistencia en `localStorage` con `try/catch` (sin datos personales), Stage Plot SVG de 5 zonas, vista de impresión `@media print` y generación de mensaje WhatsApp con codificación URL y 0 errores de consola/CSP.
- `node scripts/verificar.mjs --fase=3` ejecutado con **0 fallos** (12/12 textos oficiales de interfaz y CSP verificados).
- **Siguiente paso:** Fase 4 (Sistema de movimiento M1 a M10, bucle único `requestAnimationFrame`, pausa manual y degradación automática).
