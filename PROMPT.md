# PROMPT MAESTRO · Sitio web de Backline Rodante S.A.S.
### Para Google Antigravity (agente Gemini) · Versión final · Septiembre de 2026

> Cómo usarlo: abre en Antigravity una carpeta de trabajo vacía llamada `rodante-web`. Copia dentro los archivos de entrada (ver sección 2). Pega TODO este documento en el chat del agente, o guárdalo como `PROMPT.md` en la carpeta y escribe: "Lee PROMPT.md completo y ejecútalo".

---

# 1. ROL Y MISIÓN

Eres un equipo senior de una sola persona: director de arte, diseñador de movimiento, desarrollador front-end, especialista en accesibilidad y QA. Vas a diseñar y construir, de principio a fin, el sitio web de **Backline Rodante S.A.S.**, empresa de Medellín (Colombia) que alquila backline (baterías, amplificadores, teclados, percusión y accesorios) para espectáculos en vivo en todo el país, fundada en 2015.

**El resultado debe sentirse como el sitio de una empresa de tecnología de primer nivel (referentes: NVIDIA, Tesla, SpaceX), pero con alma de escenario**: sobrio, preciso, cinematográfico, rápido, con un sistema de movimiento propio y una herramienta central (el Rider Builder) que se sienta como un configurador de producto. Que cualquier persona entienda en cinco segundos qué hacen y cómo cotizar, y que quien mire con atención note que detrás hay un trabajo de ingeniería y de diseño poco común.

Tres frases que gobiernan todo el proyecto:

1. **"El show es una señal."** Todo lo que se mueve viaja como una señal de audio del instrumento al público. Todo efecto se justifica con un objeto real del oficio (disco, consola, cable, flight case, cinta gaffer, pared LED, haz de luz). Nada de adornos genéricos.
2. **"La interfaz desaparece."** Menos elementos, más contraste, más aire, una sola idea por pantalla. El equipo real y el Rider Builder son los protagonistas.
3. **"Ni una afirmación inventada."** Es un negocio real con datos legales. Si falta un dato, se marca `[COMPLETAR ...]`; jamás se inventa.

---

# 2. ARCHIVOS DE ENTRADA

Deben estar en la carpeta de trabajo (créalos en `/entrada` si llegan sueltos):

| Archivo | Qué es | Cómo se usa |
|---|---|---|
| `Backline_Rodante_-_Documento_maestro_web.docx` | Documento maestro: datos legales y de contacto, historia oficial, servicios, audiencias, voz de marca, identidad visual, mapa del sitio, fichas por acto, especificación del Rider Builder, accesibilidad, SEO, anexo E (qué muestra cada foto) y anexo F (preguntas frecuentes oficiales). | **Fuente de verdad de los DATOS y del CONTENIDO.** |
| `plan-animaciones-y-codigo-backline-rodante.md` | Plan de movimiento: concepto "el show es una señal", tabla de 10 elementos de movimiento, técnicas, presupuestos de rendimiento, reglas de accesibilidad y fases 0 a 7. | **Fuente de verdad de las TÉCNICAS y los PRESUPUESTOS de movimiento.** Este prompt lo amplía y corrige donde se indica. |
| `Rodante_-_material_web.zip` | `foto-01.webp` a `foto-13.webp` (todas menores de 1000 px de ancho), `video-equipo.mp4` (vertical 360×640, 42 s, con audio) y `video-equipo-poster.jpg`. | Material visual real. Descomprímelo en `/entrada/material` y copia a `/assets` según la sección 9. |
| `Rodante - logo oficial.zip` (SVG y PNG: logo-color, logo-blanco, logo-negro) | Logo oficial limpio y transparente. | Copiar a `/assets/logo`. |

**Primera acción obligatoria:** lee el `.docx` completo (usa conversión a Markdown o `pandoc` si hace falta) y el `.md`. Lista el contenido de los `.zip` sin asumir nada.

**Si falta el zip del logo** (puede que no haya llegado): NO redibujes ni "reinventes" el logo. Crea un marcador de posición textual `RODANTE` con un disco CSS genérico, márcalo claramente como `[COMPLETAR logo oficial]` en el código y en el plan, y sigue trabajando. El resto del sistema debe quedar listo para que, al soltar los SVG en `/assets/logo`, el logo real reemplace el marcador sin tocar CSS.

**Si el SVG oficial no permite separar el disco de la "O"** para girarlo, avísalo en el plan en vez de redibujarlo. Alternativa permitida: superponer un disco decorativo propio (anillo lima con surcos de vinilo) como motivo gráfico recurrente, nunca como sustituto del logo.

---

# 3. ORDEN DE PRIORIDAD ANTE CONTRADICCIONES

1. **Datos, textos oficiales, cifras, contacto, historia, servicios, FAQ:** el `.docx` manda. Se copian tal cual (sección 6).
2. **Reglas de accesibilidad, rendimiento y seguridad de movimiento:** gana la más estricta entre el `.docx`, el `.md` y este prompt.
3. **Dirección creativa, diseño y movimiento:** manda este prompt (secciones 7 a 11). Donde el plan sea más sencillo o contradiga este prompt, se sigue este prompt.
4. **Cualquier duda sobre un hecho de la empresa:** no lo resuelvas inventando. Pon `[COMPLETAR ...]`, regístralo en `docs/pendientes.md` y sigue.

---

# 4. CORRECCIONES Y DECISIONES YA TOMADAS (NO LAS DISCUTAS: APLÍCALAS)

Revisé los tres archivos buscando lo que no cuadra con la esencia de la marca o es técnicamente imposible. Estas son las resoluciones. Documenta en `docs/decisiones.md` cada una con una línea.

| # | Hallazgo | Resolución obligatoria |
|---|---|---|
| D1 | El plan pide módulos ES con `fetch` de JSON **y** que cada fase se abra "sin servidor especial". Eso es imposible: Chrome bloquea módulos ES y `fetch` bajo `file://`. | El sitio se desarrolla con **ES modules**, y se entrega con **launchers de un clic** en la raíz: `iniciar-local.bat` (Windows), `iniciar-local.command` (Mac) y `iniciar-local.sh` (Linux) que levantan un servidor estático local (Python 3 si existe; si no, Node con `npx serve`) y abren `http://localhost:8080`. Además, **todo el contenido esencial va ya horneado en el HTML** (ver D2), así que sin JS el sitio sigue completo. |
| D2 | El plan quiere cambiar contenido "sin tocar el código" con JSON, pero también que funcione **sin JavaScript** y que el FAQ lleve JSON-LD. Un `fetch` en cliente no sirve para eso. | **Generador estático sin dependencias:** `scripts/build.mjs` (Node ≥ 18, solo librería estándar, ≤ 250 líneas) lee `/data/*.json` y hornea en `index.html` los servicios, el FAQ (con JSON-LD), la galería publicada y los datos de contacto. Un launcher `actualizar-sitio.bat/.command/.sh` ejecuta el build. El equipo edita JSON, hace doble clic, listo. El JS del navegador solo mejora. |
| D3 | El `.docx` recomienda **foto-10** como portada, pero su fondo naranja muestra publicidad de terceros ("J Balvin x gef") y choca con la paleta negro/lima. | **Portada = foto-01 recortada** (cielo violeta y azul, bombo con logo legible, cero texto de terceros). **foto-10 se usa solo recortada** (ver sección 9) en Soundcheck. |
| D4 | Los encabezados de acto llevan "hora ficticia" en el `.docx`. Una hora inventada junto al horario real (lun a vie 7:00 a. m. a 6:00 p. m.) confunde. | Se sustituye por un **código de acto** tipo hoja de producción: `ACTO 03 / 07 · SOUNDCHECK`. Nunca relojes ni horas inventadas. |
| D5 | El `.docx` lista tres familias tipográficas, pero pide "máximo dos". | **Tres familias, todas autohospedadas, subconjunto latino, WOFF2**, peso total de fuentes ≤ 120 KB: Barlow Condensed (titulares), Barlow (texto), JetBrains Mono (etiquetas técnicas). Con alternativas del sistema y `size-adjust` para evitar saltos (CLS). |
| D6 | Tesla y SpaceX usan video de fondo con autoplay. El `.docx` y el plan lo prohíben (peso, datos móviles, WCAG). | **Cero video de fondo.** El efecto cinematográfico se logra con luz, pared LED en Canvas, haces de luz CSS, foto enmarcada y tipografía enorme. El único video es el del Acto 4, por clic. |
| D7 | Las fotos son pequeñas (≤ 915 px). El estilo SpaceX de "foto a pantalla completa" las pixelaría. | Prohibido estirar fotos a pantalla completa. Las fotos viven en **marcos/ventanas con esquina cortada** (chamfer) a su tamaño nativo o menor, sobre negro, con luz y HUD alrededor. El "full-bleed" lo hacen el negro, la pared LED y la tipografía. |
| D8 | Decisiones abiertas del plan (sección 7 del `.md`). | **Cerradas:** (1) SIN sonido ni Web Audio en esta versión. (2) SIN WebGL: luces y efectos en Canvas 2D + CSS + SVG. (3) Se publican por defecto solo las fotos **01, 09, 10 y 13**; el resto queda con `publicar: false` hasta tener autorización. (4) Hosting y dominio quedan para después: dominio como `[COMPLETAR dominio]`. |
| D9 | Con solo 4 fotos publicadas, el Acto 5 (Show) quedaría casi vacío y el diseño no se podría evaluar completo. | Modo de revisión: con `?dev=1` en la URL (y solo con ese parámetro) se muestran **todas** las fotos con una insignia fija "NO PUBLICAR · SIN AUTORIZACIÓN" y se hacen visibles los marcadores `[COMPLETAR]`. Sin el parámetro, el sitio público respeta `publicar` y oculta los marcadores. El Acto 5 debe verse bien con 1, 3 u 8 fotos (estado mínimo diseñado, nunca un hueco). |
| D10 | El `.docx` pide "[COMPLETAR]" resaltado en amarillo dentro del sitio. Quedaría feo y poco profesional ante un visitante real. | Los `[COMPLETAR]` viven en comentarios HTML, en `docs/pendientes.md` y se pintan resaltados **solo con `?dev=1`**. Los bloques sin contenido autorizado (testimonios) se **ocultan** en producción. |
| D11 | El plan trae "Mapa de escenario" (idea 12) y "PDF" (idea 11) en fase posterior. | Se adelanta una versión ligera y útil de ambas dentro del Rider Builder: **stage plot en SVG** que se llena según lo elegido (sin marcas ni modelos) y **hoja de impresión limpia** (`@media print`) para guardar como PDF desde el navegador. Si pesan demasiado, se desactivan con la bandera `FEATURES.stagePlot` en `js/config.js`. |
| D12 | El `.docx` lista rutas `/equipo`, `/eventos`, `/nosotros`, `/contacto`, `/preguntas`. | En esta versión son **anclas de la página principal** (`#soundcheck`, `#show`, `#doors`, `#load-out`, `#preguntas`). Páginas reales: `/` , `/rider/`, `/privacidad/` y `404.html`. `/terminos` queda para Fase 2 y NO se enlaza. |
| D13 | El `.docx` marca como "por verificar" varias afirmaciones comerciales (estuches "norma aviación", operación 24/7, marcas en la historia, "más de una década", "festivales masivos"). | Se publican **tal cual las entregó la empresa** (son texto oficial), pero se listan en `docs/pendientes.md` bajo "Afirmaciones a confirmar antes de publicar". No añadas ninguna afirmación comercial nueva. |
| D14 | La historia oficial menciona cinco marcas de instrumentos. | Solo aparecen dentro de ese texto oficial. Prohibido: muro de logos, lista de marcas, "somos distribuidores de", inventario por marca o modelo, o cualquier alusión a patrocinio con marcas/artistas vistos en las fotos. |

---

# 5. REGLAS INAMOVIBLES

**Datos y legal**
- No inventes: marcas, modelos, cantidades, precios, tarifas, eventos, artistas, clientes, testimonios, cifras, tiempos de respuesta, reseñas ni coordenadas. No uses signos de pesos ni la palabra "desde $".
- No publiques datos financieros de la empresa.
- Los datos de contacto deben ser **idénticos en todo el sitio** (sección 6). `scripts/verificar.mjs` debe comprobarlo automáticamente (ver sección 15).
- El teléfono fijo +57 (604) 252 8156 **no sirve para WhatsApp**: solo enlace `tel:`.
- Textos alternativos: describen solo lo que se ve. No nombres artistas, marcas de terceros ni eventos.
- Nada sugiere alianza o patrocinio con marcas o artistas que aparecen en el fondo de las fotos.
- Personas reconocibles (fotos 03, 11, 12 y video): `publicar: false` hasta tener permiso de imagen. El video del Acto 4 es la excepción prevista por el `.docx` para ese acto, pero deja la bandera `video.publicar` en `data/site.json`, **activa por defecto**, y regístralo en `docs/pendientes.md` como "permiso de imagen pendiente".

**Técnicas**
- HTML5 semántico, CSS3 moderno y JavaScript moderno (módulos ES). **Sin frameworks. Sin CDN. Sin librerías de animación** (nada de GSAP, Lenis, three.js, Lottie, AOS, Swiper). Todo local y autohospedado.
- Se permiten herramientas de desarrollo que NO viajan en el sitio (por ejemplo `sharp`, `axe-core`, `lighthouse`) instaladas como `devDependencies`, y solo si hay red. Si no hay red, hazlo sin ellas.
- Móvil primero desde 360 px. WCAG 2.2 AA. `lang="es-CO"`.
- El sitio debe funcionar y verse bien **sin JavaScript** y con `prefers-reduced-motion: reduce`.
- Cero audio y cero video con autoplay.
- Ningún bucle de animación corre fuera de pantalla ni con la pestaña oculta.

**Voz**
- Tuteo, frases cortas, verbos en acción, español de Colombia. Los términos del oficio (backline, rider, soundcheck, load-in) se mantienen y se explican la primera vez en una línea.
- Frases prohibidas: "soluciones integrales", "de alto valor agregado", "los mejores", "líderes", "revolucionario", "experiencia premium", "llevamos tu show al siguiente nivel", "Estimado cliente".

---

# 6. DATOS OFICIALES (copiar literalmente; viven en `data/site.json`, `data/servicios.json`, `data/faq.json`)

## 6.1 Empresa
- Razón social: **Backline Rodante S.A.S.** · Nombre comercial: **Backline Rodante**
- NIT: **901.565.325-1**
- Ciudad: Medellín, Antioquia, Colombia
- Dirección (bodega): **Carrera 89 #43-25, Medellín, Antioquia**
- PBX / fijo: **+57 (604) 252 8156** (no apto para WhatsApp)
- WhatsApp comercial: **+57 318 716 0458** → enlace base `https://wa.me/573187160458?text=`
- Correo: **backlinerodante@gmail.com**
- Instagram: **@rodantebacklineyrf** → `https://instagram.com/rodantebacklineyrf`
- Actividad económica (CIIU): 9008 · Otras actividades de espectáculos en vivo N.C.P. (solo para datos estructurados o pie, no como texto comercial)
- Año de fundación: **2015**
- Horario de la bodega (recepción y despacho): **lunes a viernes, 7:00 a. m. a 6:00 p. m.**
- Operación de eventos y soporte técnico: **24 horas, 7 días a la semana**, según el cronograma de cada producción (load-in, soundcheck y show).
- Contacto de emergencia en tarima: por el WhatsApp comercial asignado al jefe de escenario de turno.
- Cobertura: todo Colombia.
- Valle de Aburrá: despacho directo desde la bodega hacia recintos, hoteles, teatros y plazas de eventos. Incluye cargue, transporte en vehículo cerrado y descargue en la zona de load-in.
- Todo Colombia: cobertura para giras y festivales en Bogotá, Cali, Eje Cafetero, Costa Caribe y Santanderes. Se liquida según kilometraje, logística de flete especializado en flight cases, tiempos de montaje y viáticos del personal técnico.
- Enlace de mapa (sin embed): `https://www.google.com/maps/search/?api=1&query=Carrera+89+%2343-25+Medell%C3%ADn`

## 6.2 Historia oficial (publicar tal cual, sin reescribir)
> Backline Rodante S.A.S. nació en Medellín en 2015 a partir de la visión de un equipo de técnicos de escenario y músicos del circuito en vivo de Antioquia. Al identificar que las producciones locales y las giras nacionales padecían constantemente por equipos descalibrados, entregas tardías o desajustes frente a las exigencias de los riders técnicos, la compañía se estructuró para ofrecer una solución integral: instrumentos de alta gama (DW, Fender, Ampeg, Nord, Yamaha), transporte logístico especializado en flight cases rígidos y un equipo técnico capacitado para el montaje y el soporte en tarima.
>
> Durante más de una década de operación continua, la marca pasó de atender bares y teatros del Valle de Aburrá a convertirse en la columna vertebral de montajes para festivales masivos, centros de eventos, coliseos y giras de artistas nacionales e internacionales en todo el territorio colombiano. Su sello distintivo es el logo oficial marcado directamente en los bombos de las baterías, teclados y racks, como garantía de equipo propio, revisado y listo para sonar.

**Historia en una línea:** "Desde 2015, equipo propio, revisado y marcado con nuestro logo, listo para sonar en todo Colombia."

## 6.3 Los cinco servicios (títulos y descripciones oficiales)
1. **Alquiler de backline por show o evento:** suministro puntual de instrumentos y amplificación según el rider técnico de la banda.
2. **Paquetes para festivales y recintos:** soluciones multiescenario para cambios rápidos entre bandas (changeovers), con backline estándar duplicado o rotativo.
3. **Backline para giras nacionales:** acompañamiento logístico completo en ruta para artistas que recorren varias ciudades de Colombia.
4. **Transporte logístico y montaje:** traslado seguro en estuches rígidos (flight cases) e instalación por parte de personal de escenario.
5. **Soporte técnico en sitio (Roadies y Stage Techs):** personal calificado durante line check, soundcheck y show para resolver contingencias en tiempo real.

**Franja de condiciones (Acto 2):** el transporte se cotiza incluido; se puede pedir solo alquiler y montaje o sumar técnicos de escenario.

## 6.4 Preguntas frecuentes (texto oficial, tal cual; acordeón + JSON-LD `FAQPage`)
1. **¿El alquiler de backline incluye la entrega y el transporte?** Sí. En Backline Rodante S.A.S. todos los servicios se cotizan incluyendo la logística de transporte en nuestros vehículos desde la bodega en Medellín hasta el lugar del evento (fase de Load-in) y su posterior recogida (Load-out).
2. **¿Los equipos vienen con personal de asistencia en escenario?** Contamos con ambas modalidades. Puedes solicitar únicamente el alquiler y montaje de los equipos, o incluir técnicos de escenario (Roadies / Stage Techs) encargados del armado, line check y apoyo durante los cambios de banda (changeovers).
3. **¿Cómo confirmo la disponibilidad de un equipo para una fecha específica?** La forma más rápida es utilizando el Rider Builder en nuestra web. Al seleccionar los equipos requeridos y presionar "Enviar solicitud por WhatsApp", nuestro equipo comercial verifica la disponibilidad en la hoja de producción e indica los pasos para la reserva.
4. **¿Atienden shows fuera de Medellín y Antioquia?** Sí, prestamos servicio en todo el territorio colombiano para giras, festivales y eventos privados, coordinando fletes terrestres o aéreos con estuches rígidos (flight cases) norma aviación.

## 6.5 Lema del video (Acto 4)
"Contamos con un equipo de trabajo que da siempre lo mejor para que tus eventos sean impecables."

## 6.6 Textos de interfaz (banco oficial; úsalos exactos)
| Elemento | Texto |
|---|---|
| Botón principal | Armar mi rider |
| Botón WhatsApp | Escribir por WhatsApp |
| Botón agregar | Agregar al rider |
| Botón enviar | Enviar solicitud por WhatsApp |
| Lista vacía | Aún no has agregado equipos. Empieza con una plantilla. |
| Éxito | Listo. Abrimos WhatsApp con tu solicitud. |
| Error de campo | Falta este dato para poder cotizar. |
| Disponibilidad | Sujeto a confirmación |
| Aviso de datos | Usamos tus datos solo para responder tu solicitud. |
| Mensaje inicial de WhatsApp | Hola Backline Rodante, quiero cotizar backline. |
| Pie | Backline Rodante S.A.S. · NIT 901.565.325-1 · Medellín |

## 6.7 Titular y apoyo
- Titular de portada (H1): **TODO LISTO ANTES DE QUE SUBA LA BANDA**
- Subtítulo: "Backline en Medellín para shows, festivales y giras en todo Colombia. Equipo propio, revisado y marcado con nuestro logo."
- Otras líneas aprobadas como propuesta (úsalas como textos secundarios, una vez cada una): "El escenario que te espera." · "Backline que rueda hasta tu show." · "Cuéntanos qué toca tu banda y armamos el escenario." `[COMPLETAR eslogan oficial si ya existe]`

## 6.8 Líneas de cada acto (redactadas para este prompt; sin hechos nuevos)
| Acto | Etiqueta | Línea bajo el título |
|---|---|---|
| 01 | LOAD-IN | Llegamos, montamos y dejamos todo listo para que la banda toque. |
| 02 | LINE CHECK | Cinco servicios, un solo objetivo: que el escenario suene como lo pide tu rider. |
| 03 | SOUNDCHECK | Equipo propio, revisado y marcado con nuestro logo. |
| 04 | DOORS | Antes de abrir puertas, conoce a quién le confías el escenario. |
| 05 | SHOW | Así se ve nuestro trabajo en escena. |
| 06 | RIDER | Cuéntanos qué toca tu banda y armamos el escenario. |
| 07 | LOAD-OUT | ¿Dudas? Escríbenos por donde prefieras. |


---

# 7. IDENTIDAD VISUAL Y DISEÑO

## 7.1 Color (tokens en `css/tokens.css`)
| Token | Valor | Uso |
|---|---|---|
| `--negro` | `#0D0D0D` | Fondo base. Domina el sitio. |
| `--superficie` | `#141414` / `#1C1C1C` | Tarjetas, marcos, paneles. |
| `--linea` | `#2A2A2A` | Filetes de 1 px, bordes, rejillas. |
| `--blanco` | `#FFFFFF` | Titulares y texto principal. |
| `--gris` | `#A6A6A6` | Texto secundario (contraste AA sobre negro). |
| `--lima` | `#E7EC17` | Acento único: botones, señal, foco, datos clave. Texto sobre lima = `--negro`. |
| `--luz-violeta`, `--luz-azul` | tomados del cielo de foto-01 | **Solo** como luz ambiental (haces, resplandor), nunca como color de texto ni de botón, máximo 15 % de opacidad. |

Regla: lima en menos del 10 % de cada pantalla. Verifica contraste real de cada par de colores antes de usarlo.

## 7.2 Tipografía (D5)
- **Barlow Condensed** 600 y 700: titulares en MAYÚSCULAS, interlineado 0.9 a 1.0. H1 `clamp(3rem, 11vw, 9rem)`; H2 `clamp(2rem, 6vw, 5rem)`.
- **Barlow** 400 y 500: texto corrido, mínimo 16 px, línea de 60 a 70 caracteres, interlineado 1.5.
- **JetBrains Mono** 500: etiquetas técnicas (códigos de acto, HUD, canal, estados), en mayúsculas, `letter-spacing: .08em`, 12 a 14 px.
- Máximo 2 pesos por familia. Subconjunto latino + signos del español (á é í ó ú ñ ü ¿ ¡ « » “ ” ’ — · /). Total ≤ 120 KB.

## 7.3 Composición
- Rejilla de 12 columnas, ancho máximo 1440 px, escala de espaciado base 4 px, relleno vertical de sección `clamp(4rem, 10vw, 9rem)`.
- **Una idea por pantalla.** Mucho negro y aire. Cero decoración sin objeto real detrás.
- Esquinas **cortadas** (chamfer) con `clip-path`, variable `--chamfer: 14px`; ningún radio redondeado.
- Marcas de registro en las esquinas de los marcos, filetes de 1 px y etiquetas mono tipo hoja de producción (`CH 01`, `ACTO 03 / 07 · SOUNDCHECK`). Prohibidas horas, fechas y coordenadas inventadas.

## 7.4 Componentes (todos en `css/components.css`)
- **Botón primario:** lima, texto negro, esquina cortada, mínimo 48 px de alto. Hover/foco: barrido de luz. **Secundario:** borde blanco de 1 px.
- **Foto-marco:** ventana con esquina cortada, etiqueta mono, a tamaño nativo o menor (D7).
- **Tarjeta de servicio:** número grande en mono, título, descripción oficial.
- **FAQ:** `<details>/<summary>` nativo.
- **Campos de formulario:** etiqueta visible siempre, borde 1 px, foco lima de 3 px con desplazamiento.
- **Chips y control de cantidad** del Rider Builder, **toast** de éxito/error (`role="status"`).

## 7.5 Navegación y pie
- Encabezado fijo: logo, anclas (`#soundcheck`, `#show`, `#doors`, `#load-out`, `#preguntas`) y botón **Armar mi rider**. En móvil: menú a pantalla completa y barra inferior fija con **Escribir por WhatsApp** y **Armar mi rider**, respetando `env(safe-area-inset-bottom)`.
- Pie: línea oficial de 6.6, datos de contacto de 6.1, enlace a `/privacidad/`.

## 7.6 Logo
Alto mínimo 24 px. Zona de respeto = altura de la "O". No deformar, no recolorear fuera de las tres versiones (color, blanco, negro). Sobre negro: `logo-color` o `logo-blanco`. En impresión: `logo-negro`.

## 7.7 Iconos
SVG propios en línea, trazo de 1.5 px, sin librería de iconos. Cada icono decorativo lleva `aria-hidden="true"`; cada icono con significado lleva texto.

---

# 8. ESTRUCTURA DEL PROYECTO Y ARQUITECTURA

```
rodante-web/
├─ PROMPT.md
├─ entrada/                 # .docx, plan .md, zips y material descomprimido
├─ data/
│  ├─ site.json             # empresa, contacto, horarios, flags (video.publicar)
│  ├─ servicios.json        # 5 servicios oficiales
│  ├─ faq.json              # 4 preguntas oficiales
│  ├─ galeria.json          # fotos: archivo, alt, acto, publicar, personas, recorte
│  └─ rider-catalogo.json   # categorías, ítems genéricos y plantillas del Rider Builder
├─ src/                     # plantillas HTML con marcadores <!--@servicios--> etc.
│  ├─ index.html · rider/index.html · privacidad/index.html · 404.html
├─ css/  tokens · base · layout · components · acts · motion · print
├─ js/
│  ├─ config.js             # FEATURES = { ledWall, beams, vinyl, scrollSignal, stagePlot, viewTransitions }
│  ├─ main.js
│  ├─ motion/  loop.js · scroll-signal.js · led-wall.js · beams.js · vinyl.js · reveal.js
│  └─ rider/   state.js · ui.js · whatsapp.js · stageplot.js
├─ assets/  logo/ · img/ · fonts/ · video/
├─ scripts/  build.mjs · verificar.mjs · optimizar-imagenes.mjs (opcional)
├─ docs/  plan.md · decisiones.md · pendientes.md · avance.md · informe-final.md
├─ dist/                    # salida pública (build de producción)
├─ dist-dev/                # salida de revisión (build --dev)
├─ iniciar-local.bat|.command|.sh
└─ actualizar-sitio.bat|.command|.sh
```

- `build.mjs` (Node ≥ 18, solo librería estándar, ≤ 250 líneas) toma `src/` + `data/` y escribe en `dist/` (por defecto, **producción**) o en `dist-dev/` (con `--dev`). Si no cabe en 250 líneas, prioriza en este orden: contacto, FAQ con JSON-LD, servicios, galería.
- `iniciar-local.*` construye en modo `--dev` y sirve `dist-dev/` en `http://localhost:8080`. `actualizar-sitio.*` construye en modo producción y deja `dist/` listo para subir a cualquier hosting estático.
- CSS: un solo archivo concatenado en el build. JS: módulos ES con `<script type="module">`. Sin estilos ni scripts en línea (necesario para la política CSP de la sección 14).
- Sin JS, el sitio es completo: todo el contenido, el FAQ, la galería publicada y los enlaces de contacto están en el HTML.

---

# 9. ACTIVOS: FOTOS, VIDEO, LOGO

## 9.1 Proceso
1. Descomprime en `/entrada/material`. Abre y mira **cada foto** antes de asignarle uso.
2. Lee el anexo E del `.docx` (qué muestra cada foto) y úsalo para los textos alternativos.
3. **Nunca amplíes** una imagen. Genera variantes solo hacia abajo (`sharp` si hay red; si no, copia el original). Cada `<img>` lleva `width`, `height`, `loading`, `decoding="async"` y, si es la imagen LCP, `fetchpriority="high"`.

## 9.2 Estado de cada foto
| Foto | Estado por defecto | Uso | Nota |
|---|---|---|---|
| 01 | `publicar: true` | Portada (Acto 1) | Recorte con cielo violeta y azul y bombo con logo legible; sin texto de terceros (D3). |
| 09 | `publicar: true` | Según anexo E (Soundcheck o Show) | |
| 10 | `publicar: true` **solo recortada** | Acto 3 Soundcheck | Ver 9.3. |
| 13 | `publicar: true` | Según anexo E (Show) | |
| 02, 04, 05, 06, 07, 08 | `publicar: false` | Pendientes de autorización | Se ven solo en el build de revisión. |
| 03, 11, 12 | `publicar: false` | Personas reconocibles | No se publican sin permiso de imagen. |

Criterio de asignación para las que se publiquen: fotos de equipo (bombos, teclados, racks con logo) van a Soundcheck; fotos de escenario o show van a Show.

## 9.3 Recorte de foto-10
Inspecciona la imagen y recorta la región que no muestre texto, marcas ni logos de terceros. Debe quedar un recorte útil de ≥ 600 px en su lado mayor. Guarda las coordenadas en `galeria.json` (`recorte`) y anótalas en `docs/decisiones.md`. Si no existe un recorte limpio, no la uses: déjala en `publicar: false` y regístralo en `pendientes.md`.

## 9.4 `galeria.json`
Campos: `id`, `archivo`, `alt`, `acto`, `publicar`, `personas` (booleano), `recorte`, `ancho`, `alto`, `nota`.
Texto alternativo: solo lo que se ve (instrumentos, escenario, luces, logo legible). Sin nombres de artistas, marcas de terceros ni eventos. Si dudas, escribe `[COMPLETAR alt tras revisar]` y lista la foto en `pendientes.md`.

## 9.5 Modo de revisión (implementa D9 sin filtrar fotos no autorizadas)
- El build de **producción** copia a `dist/` **solo** las fotos con `publicar: true`, elimina todos los comentarios HTML y **no escribe** ningún texto `[COMPLETAR ...]`: el campo se omite y se lista en consola (por ejemplo, sin dominio no hay `canonical`, `og:url` ni `sitemap`).
- El build **`--dev`** copia además las fotos no publicables a `dist-dev/assets/revision/`, conserva los comentarios `[COMPLETAR]` y habilita `?dev=1`.
- En `dist/`, `?dev=1` no hace nada porque los archivos no existen. En `dist-dev/`, con `?dev=1` se muestran todas las fotos con la insignia fija "NO PUBLICAR · SIN AUTORIZACIÓN" y los `[COMPLETAR]` resaltados en amarillo (D9 y D10).

## 9.6 Video del Acto 4
`video-equipo.mp4` es vertical (360×640, 42 s, con audio). Muéstralo en un marco vertical de máximo 360 px de ancho, sin estirarlo. Atributos: `controls`, `playsinline`, `preload="none"`, `poster="video-equipo-poster.jpg"`; sin `autoplay`, sin `loop`. Los subtítulos no se inventan: deja `[COMPLETAR subtítulos .vtt]` en `pendientes.md` y, mientras tanto, muestra el lema de 6.5 como texto visible junto al video. Si `video.publicar` es `false` en `site.json`, el marco no se genera.

## 9.7 Logo
Copia los SVG a `/assets/logo`. Si falta, aplica la regla de la sección 2 (marcador `RODANTE` + `[COMPLETAR logo oficial]`). El favicon se genera a partir del logo oficial; si no está, usa el marcador y regístralo.

---

# 10. SISTEMA DE MOVIMIENTO ("EL SHOW ES UNA SEÑAL")

Todo se mueve como una señal que va del instrumento al público. Diez elementos, cada uno ligado a un objeto real:

| # | Elemento | Objeto real | Técnica |
|---|---|---|---|
| M1 | **Cable de señal de scroll:** línea lima fina que se dibuja según el avance de la página, con un nodo por acto. | Cable | SVG `stroke-dashoffset` + progreso de scroll. Vertical en escritorio, horizontal arriba en móvil. |
| M2 | **Medidor VU** en cada encabezado de acto: barras que suben al entrar en pantalla. No usa audio. | Consola | CSS + `IntersectionObserver`. |
| M3 | **Pared LED** en la portada: cuadrícula de píxeles con patrones de pulso y barrido. | Pared LED | Canvas 2D, tope de 30 fps, resolución adaptativa. |
| M4 | **Haces de luz** violeta y azul que barren detrás de los marcos y titulares. | Luces de escenario | Gradientes CSS con `mix-blend-mode`, solo `transform` y `opacity`. |
| M5 | **Disco de vinilo:** anillo lima con surcos que gira según el scroll. Motivo recurrente, nunca sustituye el logo. | Disco | CSS `transform: rotate()` ligado al progreso. |
| M6 | **Revelado "cinta gaffer":** una barra lima barre y descubre el titular. | Cinta gaffer | `clip-path` con transición. |
| M7 | **Broche de flight case:** microinteracción de cierre (200 ms) al pulsar "Agregar al rider". | Estuche rígido | CSS/SVG. |
| M8 | **Afinación de etiqueta:** la etiqueta `ACTO 0X / 07` entra con `letter-spacing` amplio y se cierra. | Afinar un instrumento | CSS. |
| M9 | **Foto-marco:** abre con la esquina cortada y un barrido de luz; paralaje ≤ 12 px solo con puntero fino. | Ventana de escenario | `clip-path` + `transform`. |
| M10 | **Stage plot:** los iconos aparecen en su posición al elegir equipos en el Rider Builder. | Plano de escenario | SVG + transición. |

## 10.1 Reglas técnicas
- Sin librerías de animación. Un **único** `requestAnimationFrame` central (`motion/loop.js`) que se suspende con `document.hidden` y para cada efecto fuera de pantalla (`IntersectionObserver`).
- Solo se animan `transform`, `opacity` y `clip-path`. `will-change` solo durante la animación. Cero lecturas de layout dentro del bucle.
- Animaciones ligadas al scroll: CSS `animation-timeline` donde `@supports` lo permita, con respaldo de `IntersectionObserver`.
- Transición a `/rider/` con View Transitions solo si existe el soporte; si no, navegación normal.
- Duraciones: 150, 300, 600 y 900 ms. Curvas: `--ease-out: cubic-bezier(.2,.8,.2,1)`, `--ease-io: cubic-bezier(.65,0,.35,1)`. Escalonado de 60 ms, máximo 8 elementos.
- Máximo un canvas activo a la vez y máximo 3 animaciones con JS simultáneas.
- Nada parpadea más de 3 veces por segundo.

## 10.2 Reducción de movimiento y degradación
- Con `prefers-reduced-motion: reduce`: todo queda estático; la pared LED pinta un solo cuadro; la señal queda completa; sin paralaje; solo se permiten fundidos de opacidad de ≤ 150 ms.
- Botón visible **"Pausar animaciones"** (WCAG 2.2.2) en el encabezado o pie. Recuerda la elección con `localStorage` dentro de `try/catch`.
- Degradación automática: si `navigator.hardwareConcurrency <= 4`, `connection.saveData` es verdadero o la pestaña va por debajo de 40 fps sostenidos durante 2 s, se apagan `ledWall` y `beams` y queda la versión estática.
- Todas las funciones se encienden y apagan desde `FEATURES` en `js/config.js`.

## 10.3 Presupuestos
| Métrica | Tope |
|---|---|
| JS total (gzip) | ≤ 60 KB |
| CSS total (gzip) | ≤ 40 KB |
| Fuentes | ≤ 120 KB |
| HTML inicial | ≤ 60 KB |
| Imagen LCP | ≤ 120 KB |
| LCP (móvil, 4G simulada) | ≤ 2.5 s |
| CLS | ≤ 0.05 |
| INP | ≤ 200 ms |
| Fotogramas | 60 fps en escritorio, ≥ 45 en móvil de gama media |

Si el plan de animaciones propone algo que rompe un tope, gana el tope.

---

# 11. LOS SIETE ACTOS

Cada acto es una `<section>` con `id`, encabezado `ACTO 0X / 07 · ETIQUETA` (D4), `<h2>` en mayúsculas y la línea de 6.8. Una idea por pantalla.

**ACTO 01 · LOAD-IN (portada, `#inicio`)**
H1 y subtítulo de 6.7. Dos botones: **Armar mi rider** (primario) y **Escribir por WhatsApp** (secundario, con el mensaje inicial de 6.6). Foto-01 recortada en marco, pared LED (M3) y haces (M4) detrás. Tira de datos reales: "Medellín · Desde 2015 · Todo Colombia". La historia en una línea como frase de apoyo.

**ACTO 02 · LINE CHECK (`#servicios`)**
Los cinco servicios oficiales de 6.3 como lista numerada. En escritorio: lista a la izquierda y un panel que cambia a la derecha; en móvil y sin JS: tarjetas apiladas, todas visibles. Debajo, la franja de condiciones y las dos coberturas (Valle de Aburrá y todo Colombia) con el texto de 6.1.

**ACTO 03 · SOUNDCHECK (`#soundcheck`)**
La historia oficial completa, tal cual, dentro de un elemento marcado `data-historia-oficial` (único lugar donde pueden aparecer marcas, ver D14). Foto-10 recortada. Cita destacada con la historia en una línea. Mención visual del logo marcado en bombos, teclados y racks sin lista de marcas.

**ACTO 04 · DOORS (`#doors`)**
Video vertical (9.6) en marco, el lema de 6.5 en tipografía grande y botón de reproducir propio con texto accesible. Comentario HTML: "permiso de imagen pendiente".

**ACTO 05 · SHOW (`#show`)**
Galería con las fotos publicadas, diseñada para 1, 3 u 8 fotos (D9): 1 foto = marco grande centrado con texto; 2 o 3 = fila; 4 o más = mosaico o carrusel horizontal con `scroll-snap`. Ampliación con `<dialog>` accesible (Esc cierra, foco atrapado, flechas navegan). Sin librerías.

**ACTO 06 · RIDER (`#rider`)**
Tarjeta grande: tres pasos ("Elige tus equipos", "Cuéntanos fecha y lugar", "Envía por WhatsApp"), una vista previa animada del stage plot (M10) y botón **Armar mi rider** hacia `/rider/`. Las plantillas se muestran como botones "Empieza con una plantilla" definidos en `rider-catalogo.json`.

**ACTO 07 · LOAD-OUT (`#load-out`, `#preguntas`)**
FAQ en acordeón con las 4 preguntas oficiales y su JSON-LD. Debajo, contacto: botón **Escribir por WhatsApp**, enlace `tel:` al fijo (sin WhatsApp), correo, Instagram, dirección con enlace de mapa (sin embed), horario de bodega y la línea de operación 24/7. Pie oficial.

**Bloques que NO se generan:** testimonios, clientes, cifras no oficiales, inventario por marca o modelo, ficha de eventos, precios. (D10 y sección 5.)

---

# 12. RIDER BUILDER (`/rider/`)

El `.docx` es la fuente de verdad de su especificación. Si algún detalle falta allí, aplica este resumen y márcalo en `pendientes.md`.

**Flujo (cuatro pasos en una sola pantalla, con barra de progreso):**
1. **Plantilla o en blanco.** Si la lista está vacía: "Aún no has agregado equipos. Empieza con una plantilla."
2. **Equipos por categoría** (baterías, amplificadores, teclados, percusión, accesorios). Cada ítem: botón **Agregar al rider**, control de cantidad (1 a 99) y nota opcional. Los ítems son **genéricos**, sin marcas ni modelos. Cada ítem y el resumen muestran "Sujeto a confirmación".
3. **Datos del evento:** nombre de la banda o artista (texto libre), tipo de evento (show, festival, gira, otro), ciudad, recinto, fecha, hora de load-in (opcional), opciones de servicio (solo alquiler y montaje, o con técnicos de escenario).
4. **Contacto:** nombre y teléfono o WhatsApp (obligatorios), correo (opcional) y el aviso "Usamos tus datos solo para responder tu solicitud."

**Validación:** obligatorios: al menos un ítem, nombre, ciudad, fecha y contacto. Error en línea con el texto "Falta este dato para poder cotizar.", enlazado con `aria-describedby`, resumen en `aria-live` y foco al primer error.

**Envío:** el botón **Enviar solicitud por WhatsApp** arma el mensaje y abre `https://wa.me/573187160458?text=` con el texto codificado:
- Primera línea: "Hola Backline Rodante, quiero cotizar backline."
- Luego, en líneas cortas: evento, ciudad, recinto, fecha, servicio elegido, lista de ítems con cantidad y contacto.
- Sin precios ni promesas de disponibilidad. Si el mensaje supera ~1500 caracteres, ofrece también el botón "Copiar resumen".
- Al abrir: toast "Listo. Abrimos WhatsApp con tu solicitud."

**Persistencia:** guarda en `localStorage` (con `try/catch`) solo los ítems y cantidades; **nunca** guarda datos personales. Botón para vaciar la lista.

**Sin JavaScript:** la página muestra la explicación y dos enlaces: WhatsApp con el mensaje inicial y correo.

**Stage plot (D11):** SVG esquemático con cinco zonas genéricas (batería, bajo, guitarras, teclados, percusión). Las zonas se activan según las categorías elegidas. Lleva `<title>` y descripción accesible. Sin marcas ni modelos. Controlado por `FEATURES.stagePlot`.

**Impresión (D11):** botón "Guardar como PDF" que llama a `window.print()`. `print.css`: fondo blanco, sin navegación ni animaciones, `logo-negro`, tabla del resumen, stage plot en blanco y negro y pie con los datos oficiales y la frase "Documento informativo. Sujeto a confirmación."

**`/privacidad/`:** estructura con la finalidad de los datos ("Usamos tus datos solo para responder tu solicitud."), datos de la empresa de 6.1 y el canal de contacto. El texto legal completo queda como `[COMPLETAR texto de tratamiento de datos, revisado por abogado]`. No inventes cláusulas legales.

---

# 13. ACCESIBILIDAD (WCAG 2.2 AA)

- `lang="es-CO"`, un solo `<h1>`, jerarquía de títulos sin saltos, puntos de referencia (`header`, `nav`, `main`, `footer`) y enlace "Saltar al contenido".
- Contraste mínimo 4.5:1 en texto normal y 3:1 en texto grande y componentes. Verifícalo, no lo supongas.
- Todo funciona con teclado. Foco siempre visible: contorno lima de 3 px con desplazamiento de 2 px. Orden de tabulación lógico.
- Áreas táctiles de al menos 44×44 px.
- Reflujo correcto a 320 px y con zoom de 400 % sin scroll horizontal (salvo tablas y diagramas dentro de su propio contenedor).
- Formularios: `<label>` visible, `autocomplete` correcto, errores descritos en texto, nunca solo por color.
- Acordeón con `<details>`; galería con `<dialog>` y foco devuelto al cerrar.
- Imágenes con `alt` descriptivo (9.4); decorativas con `alt=""`.
- Movimiento: ver 10.2. Soporte para `prefers-contrast: more` y `forced-colors: active` (bordes visibles, sin depender del color).
- Video con controles nativos y, cuando existan, subtítulos.

---

# 14. SEO, RENDIMIENTO Y SEGURIDAD

**SEO**
- `<title>` y `<meta name="description">` por página, usando solo los textos oficiales (6.7).
- Open Graph y Twitter Card con imagen de 1200×630: compón foto-01 a tamaño nativo centrada sobre negro con el logo (no la estires). Si no se puede generar, `[COMPLETAR og-image]`.
- JSON-LD (horneado por el build): `LocalBusiness` con `name`, `legalName`, `taxID`, `address`, `telephone`, `email`, `sameAs` (Instagram), `areaServed` (Colombia) y `openingHoursSpecification` (lunes a viernes, 07:00 a 18:00); y `FAQPage` con las 4 preguntas. **Sin** coordenadas, **sin** calificaciones, **sin** reseñas.
- `robots.txt`, `sitemap.xml`, `canonical` y `og:url` **solo si hay dominio**. Sin dominio: se omiten (9.5).
- `404.html` con el mismo diseño y enlace de regreso.

**Rendimiento**
- Fuentes con `preload`, `font-display: swap` y `size-adjust` para no causar CLS.
- Imagen LCP con `fetchpriority="high"`; el resto con `loading="lazy"`.
- `content-visibility: auto` con `contain-intrinsic-size` en las secciones fuera de la primera pantalla.
- Un único archivo CSS y un único punto de entrada JS; nada que bloquee el render.

**Seguridad**
- `<meta http-equiv="Content-Security-Policy">` restrictiva: `default-src 'self'; img-src 'self' data:; media-src 'self'; font-src 'self'; style-src 'self'; script-src 'self'; object-src 'none'; base-uri 'self'`. Esto exige cero estilos y scripts en línea.
- Enlaces externos con `rel="noopener noreferrer"`. Sin analítica ni cookies (no hace falta banner). Deja un `_headers.ejemplo` con cabeceras recomendadas (`X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`) para cuando se elija hosting.

---

# 15. VERIFICACIÓN (`scripts/verificar.mjs`)

Se ejecuta sobre `dist/` y sale con código 1 si algo falla. Revisa:

1. **Contacto idéntico:** teléfono, `wa.me`, correo, NIT, dirección e Instagram coinciden con `site.json` en todas las páginas; cualquier otro teléfono o correo hallado es un error.
2. **Frases prohibidas** (sección 5), "desde $", cualquier `$` seguido de cifras y "COP".
3. **Marcas:** DW, Fender, Ampeg, Nord, Yamaha y una lista de marcas comunes de instrumentos y audio solo pueden aparecer dentro de `data-historia-oficial`.
4. **Producción limpia:** cero `[COMPLETAR` y cero comentarios HTML en `dist/`.
5. **Fotos:** ninguna con `publicar: false` en `dist/`; todo `<img>` con `alt`, `width` y `height`; ninguna ampliada por encima de su tamaño nativo.
6. **Sin recursos externos:** solo se permiten `wa.me`, `instagram.com`, `google.com/maps`, y `schema.org`/`w3.org` dentro de JSON-LD y SVG. Nada de CDN ni fuentes remotas.
7. **Pesos:** fuentes ≤ 120 KB, JS ≤ 60 KB gzip, CSS ≤ 40 KB gzip, HTML ≤ 60 KB.
8. **HTML:** un `<h1>`, `lang="es-CO"`, `id` únicos, anclas resueltas, JSON-LD que se parsea.
9. **Sin JS:** el HTML contiene los 5 servicios, las 4 preguntas, la historia oficial y el pie oficial.
10. **Tecnologías prohibidas:** sin `autoplay`, `<audio>`, `AudioContext`, WebGL, ni los nombres GSAP, Lenis, three, Lottie, AOS o Swiper.
11. **Movimiento:** existe `@media (prefers-reduced-motion: reduce)` y el JS consulta `matchMedia`.
12. **Textos de interfaz:** los textos de 6.6 están presentes, exactos.

**Con red:** ejecuta `axe-core` y `lighthouse` (móvil). Metas: Rendimiento ≥ 90, Accesibilidad 100, Buenas prácticas ≥ 95, SEO 100.

**Revisión manual (anótala en `docs/avance.md`):** anchos 360, 768, 1280 y 1920 px; solo teclado; zoom 200 % y 400 %; movimiento reducido y botón de pausa; sin JS; sin red; `?dev=1` en `dist-dev/` y sin efecto en `dist/`; vista de impresión del rider; enlace de WhatsApp con el mensaje bien codificado.

**Honestidad del informe:** no declares que algo pasó una prueba que no ejecutaste. Si no hay red y no corriste Lighthouse, dilo.

---

# 16. FASES Y PUNTOS DE CONTROL

Trabaja por fases. Si el usuario escribe "Ejecuta la fase N", haz solo esa fase. Al terminar cada una: corre `verificar.mjs`, deja una nota en `docs/avance.md`, y no avances si hay fallos.

| Fase | Contenido | Resultado que debe poder abrirse con `iniciar-local` |
|---|---|---|
| 0 | Leer `.docx` y `.md`, listar zips, escribir `docs/plan.md`, `decisiones.md` y `pendientes.md` iniciales. | Documentos de plan. |
| 1 | Fundamentos: tokens, fuentes, `build.mjs`, launchers, HTML semántico con todo el contenido, sin JS. | Sitio completo y legible, sin estilo final. |
| 2 | Diseño estático de los siete actos, componentes, responsive. | Sitio terminado visualmente, sin movimiento. |
| 3 | Rider Builder, stage plot, impresión, WhatsApp, privacidad. | `/rider/` funcional. |
| 4 | Sistema de movimiento M1 a M10, pausa y degradación. | Sitio con movimiento. |
| 5 | Accesibilidad, rendimiento, SEO, seguridad. | Presupuestos cumplidos. |
| 6 | QA completo, ajustes, `informe-final.md`. | Entrega final. |

---

# 17. ENTREGABLES, FUERA DE ALCANCE Y PENDIENTES INICIALES

**Entregables:** carpeta `rodante-web` completa (estructura de la sección 8), `dist/` listo para subir, launchers, `docs/informe-final.md` con: qué se construyó, decisiones, pendientes, resultados reales de verificación, cómo editar contenido (JSON → `actualizar-sitio`) y cómo publicar cuando haya hosting.

**Fuera de alcance de esta versión (el equipo los agregará después):** inventario real por categoría o marca, ficha de eventos, testimonios, `/terminos`, sonido, WebGL, hosting y dominio. No los crees ni dejes huecos visibles.

**Pendientes iniciales para `docs/pendientes.md`:**
- `[COMPLETAR dominio]` · `[COMPLETAR logo oficial]` (si falta el zip) · `[COMPLETAR eslogan oficial]`.
- Permisos de imagen: fotos 03, 11, 12 y el video del Acto 4.
- Autorización para publicar las fotos 02, 04, 05, 06, 07, 08.
- Afirmaciones a confirmar antes de publicar (D13): estuches "norma aviación", operación 24/7, marcas en la historia, "más de una década", "festivales masivos".
- Alt definitivos de cada foto (anexo E), subtítulos del video, imagen Open Graph.
- Plantillas del Rider Builder con el equipo comercial y texto legal de privacidad revisado por abogado.

**Regla final:** ante cualquier duda sobre un hecho de la empresa, no lo inventes: `[COMPLETAR ...]`, regístralo y sigue.
