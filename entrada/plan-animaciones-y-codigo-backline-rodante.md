# Plan de trabajo · Animaciones, transiciones y código avanzado
## Sitio web de Backline Rodante S.A.S.

Este plan es para pegar en un chat nuevo de Claude. Antes de pegarlo, adjunta en ese chat:

1. El documento maestro (.docx) actualizado.
2. `Rodante - logo oficial.zip` (SVG y PNG).
3. `Rodante - material web.zip` (foto-01 a foto-13 y el video con su póster).

Hosting y dominio quedan para después. Todo se desarrolla y se prueba en local.

---

## 1. Texto para pegar en el chat nuevo

```text
Vas a programar el sitio web de Backline Rodante S.A.S. (alquiler de backline en Medellín, todo Colombia, fundada en 2015). Lee primero el documento maestro adjunto: capítulos 2 (datos), 7 (siete actos), 8 (identidad), 10 (fichas de sección), 12 (Rider Builder) y 21 (prompts).

Tu tarea: construir el sitio completo con un sistema de movimiento propio, realista y futurista a la vez, basado en el mundo del backline: instrumentos, escenario, consolas, flight cases, cables y luces. Usa solo los colores de marca: negro #0D0D0D, amarillo lima #E7EC17, blanco #FFFFFF, gris carbón #1C1C1C y bordes #2D2D2D. El rojo #D93A2B solo para errores.

Trabaja por fases, en el orden del plan que te doy abajo. Al terminar cada fase, entrega los archivos, di cómo probarla y espera mi "seguimos" antes de la siguiente. No inventes datos: no hay inventario por marca y modelo, no hay ficha de eventos, no hay precios, y las fotos pueden tener personas y marcas de terceros sin autorización. Si falta algo, deja un marcador [COMPLETAR].

Reglas fijas:
- HTML5, CSS3 y JavaScript moderno (módulos ES). Sin frameworks. Sin CDN: todo local.
- Móvil primero, desde 360 px. WCAG 2.2 AA.
- El sitio debe funcionar y verse bien sin JavaScript y con prefers-reduced-motion.
- Nada de audio ni video con autoplay.
```

---

## 2. Concepto de movimiento: "el show es una señal"

Todo el sitio se mueve como si fuera una señal de audio que viaja del instrumento al público. Cada elemento animado se explica con un objeto real del oficio, nunca con adornos genéricos.

| Elemento | Referencia real | Efecto futurista | Dónde se usa |
|---|---|---|---|
| Disco lima del logo | Vinilo / bombo | Giro con inercia; se acelera al hacer scroll y frena al detenerse | Header, carga inicial, Acto 1 |
| Onda de señal | Osciloscopio / forma de onda | Línea lima que dibuja el recorrido de scroll y conecta los actos | Fondo de todo el sitio, barra de progreso |
| Medidores VU | Consola de mezcla | Barras que reaccionan al scroll y al pasar el cursor | Acto 2, indicadores de progreso |
| Golpe de bombo | Pulso de batería | Onda circular que se expande desde el clic; latido suave en botones principales | CTAs, botón de WhatsApp |
| Cinta gaffer | Cinta de escenario | Barrido diagonal amarillo y negro como transición entre actos | Cambio de acto |
| Latches de flight case | Estuche rígido | Tarjetas que "abren" con un giro corto y un destello al aparecer | Tarjetas de servicios, galería |
| Cable de parcheo | Patch cable / XLR | Línea SVG que se dibuja entre los elementos elegidos en el Rider Builder | Acto 6 |
| Pared LED | Pantalla de escenario | Cuadrícula de píxeles lima que se apaga y enciende en la portada | Acto 1, fondos |
| Faders y perillas | Consola y amplificador | Controles de cantidad que se sienten físicos | Rider Builder |
| Barras de luz | Cabezas móviles / haces | Haces de luz lentos sobre fondo negro, sin parpadeo | Acto 5 |

Tiempos y curvas (definir como variables CSS):
- Microinteracciones: 120 a 200 ms.
- Aparición de bloques: 400 a 600 ms.
- Transiciones entre actos: 700 a 900 ms.
- Curvas: `cubic-bezier(.2,.8,.2,1)` para entradas y `cubic-bezier(.6,0,.2,1)` para salidas. Ningún rebote exagerado.

---

## 3. Técnicas avanzadas a usar

Base, sin librerías:
- **CSS scroll-driven animations** (`animation-timeline: scroll()` y `view()`) para revelados y la onda de scroll, con reserva por IntersectionObserver.
- **View Transitions API** para el cambio de vista entre secciones y el visor de la galería.
- **Web Animations API** para secuencias controladas desde JavaScript.
- **CSS `@property`** para animar variables (ángulo del disco, intensidad de luz) sin saltos.
- **Canvas 2D** para la onda de señal, los medidores y la pared LED, con `requestAnimationFrame` y pausa cuando la pestaña o el elemento no se ven.
- **SVG con `stroke-dashoffset`** para dibujar cables y trazos.
- **`OffscreenCanvas` y Web Workers** solo si un efecto lo necesita.

Opcional, solo si la base no alcanza y cabe en el presupuesto de peso:
- **WebGL con un shader propio y pequeño** (haces de luz o ruido de la pared LED), cargado por importación dinámica solo en dispositivos capaces.
- **Web Audio API** para un sonido corto (golpe de bombo o clic de perilla) que se active solo por decisión del usuario, con un interruptor visible de "Sonido". Por defecto, apagado.

No usar: GSAP, three.js completo, Lottie ni videos de fondo, salvo que se justifique con medición de peso y se aprueben.

---

## 4. Presupuestos y reglas de seguridad de movimiento

**Rendimiento**
- JavaScript inicial menor a 60 KB. Todo lo avanzado se carga por importación dinámica tras la primera interacción o cuando el elemento entra en pantalla.
- Animar solo `transform` y `opacity` en el hilo del compositor. Nada de animar `width`, `top` ni `box-shadow` grandes.
- LCP menor a 2,5 s, INP menor a 200 ms, CLS menor a 0,1.
- Detección de capacidad: si el dispositivo es de gama baja (`hardwareConcurrency`, `deviceMemory`) o tiene `Save-Data`, se usa la versión ligera (solo CSS).
- Todos los bucles se pausan fuera de pantalla y con la pestaña oculta.

**Accesibilidad**
- `prefers-reduced-motion: reduce`: sin scroll suave, sin giros ni parallax; los cambios se hacen con un fundido corto o sin animación.
- Un botón visible "Pausar animaciones" que apague todo el movimiento decorativo y recuerde la elección (con try/catch).
- Nada parpadea más de 3 veces por segundo (WCAG 2.3.1). Las barras de luz y la pared LED cambian de forma gradual.
- El movimiento nunca es el único portador de información. El foco visible de 3 px amarillo se mantiene siempre.
- El contenido debe ser legible y usable con las animaciones desactivadas.

**Fotos y video**
- Las fotos miden menos de 1000 px de ancho: no se usan como fondo de pantalla completa ni con zoom fuerte. El movimiento va en el marco, la máscara y la luz, no en escalar la foto.
- El video es de 360 × 640 px: se muestra en marco vertical, con clic para reproducir.
- Antes de publicar, se ocultan las fotos con personas o marcas de terceros sin autorización.

---

## 5. Fases de trabajo

Cada fase termina con archivos entregados, instrucciones de prueba y una revisión mía.

### Fase 0 · Preparación
- Leer el documento maestro y listar dudas indispensables.
- Crear la estructura: `index.html`, `/css`, `/js` (módulos), `/assets/img`, `/assets/logo`, `/assets/video`, `/data`.
- Preparar el SVG del logo con el disco separado como elemento propio para poder girarlo. Si el SVG oficial no lo permite, avisar en vez de redibujarlo.
- Entregable: proyecto que abre en local con el logo y la base sin animar.

### Fase 1 · Sistema de diseño y de movimiento
- Variables CSS de color, tipografía, espaciado, tiempos y curvas.
- Utilidades de movimiento reutilizables: aparición, salida, retardo escalonado.
- Interruptor de "Pausar animaciones" y detección de capacidad y de `prefers-reduced-motion`.
- Entregable: página de pruebas con todos los componentes de movimiento.

### Fase 2 · Elementos firma
- Disco lima con inercia ligada al scroll.
- Onda de señal en Canvas y barra de progreso de los siete actos.
- Medidores VU, golpe de bombo en botones, pared LED.
- Entregable: cada elemento aislado, con versión completa y versión ligera.

### Fase 3 · Los siete actos con sus transiciones
- Acto 1 Load-in: portada con foto-10, disco y pared LED.
- Acto 2 Line check: cinco tarjetas de servicio con apertura tipo flight case.
- Acto 3 Soundcheck: galería visual del equipo (sin inventario), con estado vacío si aún no hay catálogo.
- Acto 4 Doors: historia oficial, ficha corporativa y video en marco vertical.
- Acto 5 Show: galería sin ficha de eventos, control `publicar`, visor con View Transitions y trampa de foco.
- Acto 6 Rider: ver Fase 4.
- Acto 7 Load-out: contacto, preguntas frecuentes en acordeón y pie.
- Transición entre actos con barrido de cinta gaffer y la etiqueta de acto tipo flight case.
- Entregable: recorrido completo de arriba abajo, funcional.

### Fase 4 · Rider Builder con interacciones
- Pasos, categorías de equipo con campo de notas, cantidades con faders, logística.
- Cables SVG que se dibujan entre lo elegido y el "rack" resumen.
- Resumen editable, salida por WhatsApp (`wa.me/573187160458`), copiar y mailto.
- Persistencia en `localStorage` con try/catch; validación con casos límite (sin ítems, textos largos, caracteres especiales).
- Entregable: flujo completo probado a 360 px.

### Fase 5 · Contenido y datos
- `data/galeria.json` con el campo `publicar`.
- `data/inventario.json` vacío y preparado (el sitio no debe romperse si está vacío o no existe).
- Preguntas frecuentes del anexo F como acordeón accesible con JSON-LD `FAQPage`.
- Entregable: cambios de contenido sin tocar el código.

### Fase 6 · Rendimiento, accesibilidad y pruebas
- Auditoría WCAG 2.2 AA, Lighthouse móvil, INP y CLS.
- Pruebas: Safari iOS, Chrome Android de gama baja, Firefox y Edge; 360 px y zoom al 200 %.
- Comprobar `prefers-reduced-motion`, el botón de pausa y la versión ligera.
- Entregable: tabla de resultados con estado PASS/FAIL y correcciones.

### Fase 7 · Entrega
- README para el equipo: estructura, cómo cambiar fotos y textos, cómo apagar animaciones.
- Lista de pendientes: originales de fotos y video, autorizaciones de imagen, año y datos de la historia por verificar, dominio y hosting.
- Entregable: carpeta lista para desplegar más adelante.

---

## 6. Criterios de aceptación generales

- Se ve y funciona sin JavaScript y con las animaciones desactivadas.
- Cumple los presupuestos de rendimiento de la sección 4.
- Solo usa los colores y el logo oficiales; el amarillo lima solo sobre fondos oscuros.
- No hay marcas, modelos, eventos, artistas, precios ni cifras inventados.
- Todos los datos de contacto son idénticos en todo el sitio: WhatsApp +57 318 716 0458, PBX +57 (604) 252 8156, backlinerodante@gmail.com, Carrera 89 #43-25, Medellín, NIT 901.565.325-1.
- Cada fase se puede abrir en local y probar sin servidor especial.

---

## 7. Decisiones abiertas para resolver en el chat nuevo

1. ¿El sonido opcional (Web Audio) entra en esta versión o se deja para después?
2. ¿Se usa un shader WebGL propio para las luces o se queda todo en Canvas 2D y CSS?
3. ¿Hay originales de fotos y video en mayor resolución antes de empezar la Fase 3?
4. ¿Qué fotos se pueden publicar ya, sin problemas de autorización?
