# Plan de proyecto · Backline Rodante S.A.S. (`rodante-web`)

## 1. Propósito y principios rectores
Construir el sitio web estático de **Backline Rodante S.A.S.** (Medellín, Colombia, fundada en 2015) bajo tres reglas de gobierno:
1. **"El show es una señal."** Todo elemento en movimiento representa una señal real del oficio (cable, consola VU, pared LED, haz de luz, disco, cinta gaffer, broche de flight case, stage plot).
2. **"La interfaz desaparece."** Contraste alto (`#0D0D0D`, `#FFFFFF`, `#E7EC17`), aire abundante, una sola idea por pantalla, protagonismo para el equipo real y el Rider Builder.
3. **"Ni una afirmación inventada."** Los datos legales, historia, servicios, FAQ y textos de interfaz provienen literalmente de `Backline_Rodante_-_Documento_maestro_web.docx` y `PROMPT.md`. Cualquier dato ausente se marca como `[COMPLETAR ...]` en desarrollo/documentación y nunca se publica inventado en producción.

## 2. Inventario de entradas revisadas (Fase 0)
- `entrada/Backline_Rodante_-_Documento_maestro_web.docx`: leído completo (capítulos 1–22 y anexos A–F). Fuente de verdad de datos legales, contacto, historia oficial, 5 servicios, 4 FAQ, voz de marca, especificaciones del Rider Builder y anexo E de material visual.
- `entrada/plan-animaciones-y-codigo-backline-rodante.md`: leído completo. Base técnica de movimiento y presupuestos de rendimiento.
- `PROMPT.md`: leído completo. Amplía y resuelve contradicciones (D1–D14) y fija la dirección visual, arquitectura y verificación automática.
- `entrada/Rodante - material web.zip`: descomprimido en `entrada/material/`. Contiene exactamente 15 archivos: `foto-01.webp` a `foto-13.webp` (todas ≤ 915 px de ancho), `video-equipo.mp4` (360×640 px, 42 s) y `video-equipo-poster.jpg`.
- `Rodante - logo oficial.zip`: **NO llegó en la carpeta de entrada.** Según la regla de la sección 2, no se redibuja ni inventa el logo: se implementa marcador textual `RODANTE` con disco CSS genérico y marcador `[COMPLETAR logo oficial]`, dejando `scripts/build.mjs` listo para sustituirlo automáticamente al colocar `logo-color.svg` y `logo-negro.svg` en `assets/logo/` sin tocar CSS.

## 3. Arquitectura y estructura
- **Generación estática sin dependencias (`scripts/build.mjs`):** Node ≥ 18, solo librería estándar, ≤ 250 líneas. Lee `data/*.json` + `src/` y genera:
  - `dist/` (producción): solo fotos con `publicar: true`, sin comentarios HTML, sin marcadores `[COMPLETAR ...]`, CSS concatenado único (`assets/css/styles.css`), JS en módulos ES sin estilos ni scripts en línea (compatible con CSP estricto).
  - `dist-dev/` (`--dev`): incluye fotos en revisión en `assets/revision/`, conserva comentarios y habilita el modo `?dev=1` (insignia "NO PUBLICAR · SIN AUTORIZACIÓN" y resaltado `[COMPLETAR ...]`).
- **Páginas en producción:** `/` (`index.html`, con los 7 actos y anclas), `/rider/` (Rider Builder, stage plot SVG, vista de impresión PDF), `/privacidad/` y `404.html`.
- **Launchers multiplataforma:** `iniciar-local.bat|.command|.sh` (build `--dev` + servidor local en `http://localhost:8080`) y `actualizar-sitio.bat|.command|.sh` (build de producción en `dist/`).
- **Herramientas de desarrollo (`devDependencies` locales, no viajan a `dist/`):** `sharp` (recorte/optimización de imágenes y composición OG), `axe-core` y `playwright-core` (auditoría automatizada WCAG, teclado, contraste y responsive).

## 4. Plan por fases y puntos de control
| Fase | Alcance | Verificación |
|---|---|---|
| **0** | Lectura completa de `.docx`, `.md` y zips; inspección visual de las 13 fotos y póster; redacción de `docs/plan.md`, `docs/decisiones.md`, `docs/pendientes.md`. | Checklist documental y revisión visual de activos. |
| **1** | Tokens CSS, fuentes WOFF2 autohospedadas (≤ 120 KB), `data/*.json`, `scripts/build.mjs`, `scripts/verificar.mjs`, launchers, HTML semántico completo sin JS. | `node scripts/verificar.mjs` + prueba sin JS en `dist/`. |
| **2** | Diseño visual estático de los 7 actos, componentes (`chamfer`, tarjetas de servicio, visor `<dialog>` en Acto 5, acordeón `<details>` en Acto 7), responsive 320–1920 px. | `node scripts/verificar.mjs` + inspección visual y layout. |
| **3** | Rider Builder completo (`/rider/`): plantillas, catálogo genérico por categorías, cantidades 1–99 + nota, validaciones AA, salida WhatsApp/copiar/mailto, `localStorage` con `try/catch`, stage plot SVG, `print.css`, `/privacidad/` y `404.html`. | `node scripts/verificar.mjs` + pruebas funcionales y casos límite. |
| **4** | Sistema de movimiento ("El show es una señal") M1–M10: bucle único `requestAnimationFrame`, pausa con pestaña oculta y fuera de viewport, botón "Pausar animaciones", `prefers-reduced-motion`, degradación automática y `FEATURES` en `js/config.js`. | `node scripts/verificar.mjs` + prueba de reducción/pausa/degradación. |
| **5** | Accesibilidad WCAG 2.2 AA (`axe-core`, teclado, `forced-colors`, `prefers-contrast`), rendimiento (presupuestos JS/CSS/fuentes/HTML/LCP), SEO (JSON-LD `LocalBusiness` y `FAQPage`, OG image 1200×630) y seguridad (CSP sin inline, `_headers.ejemplo`). | `node scripts/verificar.mjs` + `axe-core` + mediciones reales. |
| **6** | QA completo multi-resolución (360, 768, 1280, 1920 px), zoom 200%/400%, `?dev=1` en `dist-dev/` vs `dist/`, impresión PDF, WhatsApp URL encoding, y redacción de `docs/informe-final.md`. | `node scripts/verificar.mjs` en cero errores + informe final honesto. |
