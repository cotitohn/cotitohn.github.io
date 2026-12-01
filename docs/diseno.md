# Diseño — CotitoHN

Nivel **B**. CSS propio, View Transitions declaradas, animación por scroll en CSS donde el navegador la soporta, y GSAP (ScrollTrigger, SplitText y CustomEase) autohospedado para la interacción firma.

No hay logo ni fotos del estudio. La paleta es una propuesta a partir del material de trabajo (papel de prueba y tinta de registro) y queda anotada en `docs/pendientes.md` hasta que Mauricio entregue la marca. No se inventan clientes, cifras, testimonios ni años de oficio.

## Ficha

- Cliente: CotitoHN Autonomous Digital Studio.
- Rubro: estudio digital. Landing pages, sitios comerciales, catálogos, formularios que abren WhatsApp, reservas simples, APIs REST, integraciones, apps Flutter y documentación técnica.
- Ciudad: Honduras. No hay dirección confirmada del estudio.
- Fundador: Mauricio Díaz, desarrollador.
- Público: dueños de negocios en Honduras que quieren ver cómo se vería su página y escribir por WhatsApp.
- Objetivo de la web: que escriban por WhatsApp a +504 3395-7261.

## Adjetivos

De oficio, seco, local.

## Referencias

1. [Klim Type Foundry](https://klim.co.nz/). Se toma que el nombre, a una escala que arma la página, es el objeto. No una foto de stock con dos botones.
2. [OK-RM](https://www.ok-rm.co.uk/). Se toma el bloque desigual y la nota al margen al lado del trabajo, no una grilla de servicios.
3. [Grilli Type](https://www.grillitype.com/). Se toma la hoja de specimen: una muestra grande, una nota técnica al lado y las marcas de una prueba de imprenta.

Anti-referencias: [shadcn/ui](https://ui.shadcn.com/) (radio 0.5 rem, gris de sistema, anillo azul, tarjetas iguales) y [las plantillas de agencia de Wix](https://www.wix.com/website/templates) (hero centrado, píldora, dos botones y fila de logos).

## Tipografía

Distinta de las demos (allá son Bluu Next, Sporting Grotesque y Libertinus Sans).

- Display: **Besley ExtraBold**, de Owen Earl / Indestructible Type. Slab de letrero de imprenta, no la romana comprimida de la barbería ni la grotesca de la bahía. Subconjunto latino (ñ, tildes, ¿, ¡, raya, comillas) en `fonts/Besley-ExtraBold.woff2`. SIL OFL 1.1, en `fonts/OFL-Besley.txt`. El nombre de familia del archivo es «Besley ExtraBold»; no se renombró.
- Texto: **Atkinson Hyperlegible**, del Braille Institute. Sans sobria, hecha para leer sin confundir caracteres, acorde a un estudio que también escribe documentación. `fonts/AtkinsonHyperlegible-Regular.woff2` y `fonts/AtkinsonHyperlegible-Bold.woff2`. SIL OFL 1.1, en `fonts/OFL-AtkinsonHyperlegible.txt`.

`font-display: swap`. Precarga solo Besley, la del hero. La escala usa `clamp()` y, en el nombre enorme, `cqi` para que llene la columna sin desbordar.

## Paleta

No sale de un logo: no hay. Sale del papel de una prueba y de la tinta de registro, a confirmar.

- `--paper`: `oklch(0.955 0.015 95)` — papel cálido.
- `--ink`: `oklch(0.27 0.032 255)` — negro con un poco de azul de imprenta.
- `--muted`: `oklch(0.43 0.025 255)` — notas secundarias. Contraste mayor a 7:1 sobre el papel.
- `--accent`: `oklch(0.45 0.115 255)` — el azul de registro. Solo en el rodillo, el sello DEMO, el enlace de WhatsApp, el botón y el foco. Contraste mayor a 6:1, en texto y como fondo con el papel encima.

Radio 0. Borde de 1 px en tinta. Sin sombra de color.

## Interacción firma

**La prueba de tinta.** CotitoHN ya está en tinta negra: se lee antes de que corra nada. SplitText parte el nombre en caracteres. Un rodillo azul lo cruza y, al pasar, deja una línea de registro bajo cada letra (`scaleX` y opacidad). ScrollTrigger dispara la línea de tiempo al entrar el hero. CustomEase usa las dos curvas del sitio. Al terminar, el rodillo y la línea se van: queda el nombre, quieto. Con `prefers-reduced-motion`, ahorro de datos o poca memoria, GSAP no se descarga y no hay rodillo.

No es código que cae ni una terminal.

## Movimiento

Dos curvas, en todo el sitio:

- `--ease-press`: `cubic-bezier(0.19, 1, 0.22, 1)`. En GSAP, el ease `press`.
- `--ease-corte`: `cubic-bezier(0.45, 0, 0.15, 1)`. En GSAP, el ease `corte`.

Tres duraciones: `--dur-1` 120 ms, `--dur-2` 240 ms, `--dur-3` 480 ms. Hasta 700 px bajan a 90, 160 y 280 ms. La prueba de tinta dura como máximo `--dur-3`. Solo se animan `transform` y `opacity`.

Las marcas de corte de las esquinas, solo en escritorio, se desplazan 8 px con `animation-timeline: scroll()` dentro de `@supports`. Con movimiento reducido no hay scroll suave, ni esa deriva, ni el rodillo.

No hay Lenis: en un Android de gama media el scroll nativo cuida el INP. No hay cursor propio ni sonido.

## View Transitions

`@view-transition { navigation: auto; }` está en la hoja. El sitio es un solo documento y los trabajos abren otro origen, así que no hay una navegación interna que transicionar. No se fuerza un fundido al hidratar la lista: el HTML estático y el JSON dicen lo mismo, y un fundido ahí movería el LCP.

## Prueba de intercambio

El hero dice CotitoHN, Mauricio Díaz, WhatsApp, la Kennedy y la Satélite, y avisa que las dos fichas son demos y que no hay cliente en el aire. Cambiar un isotipo no lo vuelve el portafolio de otra agencia.

## Checklist de las 10 señales

1. Sin degradado índigo–violeta, sin orbes, sin glow, sin blobs.
2. Ni Inter, ni Roboto, ni Arial, ni la pila del sistema como familia principal. Georgia y Segoe UI solo cubren mientras llega el woff2.
3. El hero no está centrado, no tiene píldora «Nuevo» y no ofrece dos botones gemelos. Hay un botón y el número al lado, en texto.
4. No hay tres tarjetas iguales. Don Lito sangra a la izquierda y el texto se le monta; Pavón es una tira con otra proporción. La orden es una lista, no un trío de cards. La tirada vacía es una hoja, no una card.
5. Sin vidrio, sin sombra de color, sin modo oscuro. `color-scheme: light`.
6. Sin emojis y sin set de iconos de línea. La marca de registro y las esquinas son la hoja de prueba, no una interfaz de iconos. WhatsApp es una palabra.
7. Radio 0, borde de 1 px, espaciado y color propios. El foco es el acento, no un anillo azul.
8. Sin etiquetas en mayúsculas sobre cada título, sin 01/02/03, sin el mismo fade en cada sección. DEMO es el sello de la ficha ficticia, no un kicker.
9. Los textos nombran a Mauricio, la Kennedy, la Satélite, L 150, L 1,800 y el WhatsApp. No hay «soluciones integrales».
10. La prueba de intercambio está arriba.

## GSAP

`vendor/gsap/` versión 3.15.0, del paquete npm. Licencia estándar sin cargo: `vendor/gsap/LICENSE.txt` y la línea de copyright dentro de cada archivo. Se piden después de `load`, y solo si no hay reduced-motion, ni `saveData`, ni `deviceMemory` de 2 GB o menos.

## Lo que no se pudo cumplir tal cual, y por qué

- No hay logo ni fotos del estudio, así que la paleta no sale de una marca entregada y el hero es tipográfico (la guía lo permite cuando el tipo es el elemento visual). El producto real que sí existe —las dos demos— está en las capturas de la mesa.
- View Transitions no tiene una segunda página interna donde verse. La regla CSS queda para cuando el sitio crezca.
- El comparador y la tira de las demos no se rehacen aquí: este sitio solo las enseña.
