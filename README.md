# CotitoHN

Portafolio de CotitoHN Autonomous Digital Studio, el estudio de Mauricio Díaz en Honduras. Sitio estático (HTML, CSS y JS) para GitHub Pages desde la rama `main`, carpeta raíz: [https://cotitohn.github.io/](https://cotitohn.github.io/).

El archivo `.nojekyll` le dice a Pages que publique los archivos tal como están.

## Verlo en local

Desde la raíz del repositorio:

```bash
python3 -m http.server
```

Abrí http://127.0.0.1:8000/ . Conviene un servidor y no el archivo en doble clic, para que las rutas relativas y el JSON se comporten como en Pages.

## Qué hay hoy

Dos demos de venta (negocios ficticios), leídas de `data/proyectos.json` y también escritas en el HTML por si el JS no corre:

- Barbería Don Lito, Colonia Kennedy, Tegucigalpa.
- Taller Pavón, Colonia Satélite, San Pedro Sula.

No hay sitios de clientes en producción. La sección «La tirada» lo dice. No hay correo, dirección, redes ni otro teléfono: el único contacto es el WhatsApp `+504 3395-7261`.

## Agregar un proyecto

Se editan dos lugares. El JSON arma las fichas cuando hay JS. El HTML es el respaldo.

1. Guardá las capturas en `img/` con este nombre, a partir del `id` (ejemplo `mi-negocio`):

   - `img/mi-negocio-escritorio.webp` y `.avif` — 1200×750
   - `img/mi-negocio-escritorio-720.webp` y `.avif` — 720×450
   - `img/mi-negocio-movil.webp` y `.avif` — captura de celular, 780 px de ancho
   - `img/mi-negocio-movil-390.webp` y `.avif` — la misma, a 390 px

   Cada `img` del HTML lleva `alt`, `width` y `height`.

2. Agregá un objeto a la lista `proyectos` de `data/proyectos.json`:

   | Campo | Qué es |
   | --- | --- |
   | `id` | minúsculas y guiones, igual al nombre de archivo |
   | `nombre` | como se lee en la ficha |
   | `rubro` | oficio del negocio |
   | `ciudad` | colonia y ciudad |
   | `tipo` | `demo` o `produccion` |
   | `url` | `https://` del sitio real |
   | `descripcion` | un párrafo corto, fiel al sitio |
   | `imagen` | ruta de la webp de escritorio, `img/mi-negocio-escritorio.webp` |
   | `anio` | año del trabajo, número |

3. Copiá la ficha al HTML, dentro de `#proyectos-demo` si es demo o en lugar del texto vacío de `#proyectos-produccion` si ya está en el aire. El validador exige que el nombre y la url del JSON también estén en `index.html`.

4. Corré `python3 scripts/validar.py`.

El orden del JSON es el orden en la página. La primera ficha de cada grupo sangra como lámina; la segunda va en tira. Con solo dos demos no hay botones de filtro: la mesa y la tirada ya separan `demo` de `produccion`. `filtrarPorTipo` en `js/main.js` queda listo para cuando haya más.

## WhatsApp

El número vive en una sola constante, `WHATSAPP_NUMBER`, en `js/config.js`. Hoy es `50433957261`. El JS arma `https://wa.me/NUMERO?text=...` con `encodeURIComponent` y reescribe los enlaces `data-wa`. El HTML trae el mismo enlace ya codificado para cuando no hay JS. El número visible, `+504 3395-7261`, sale de esa constante.

## Fuentes y GSAP

Besley ExtraBold (OFL, `fonts/OFL-Besley.txt`) y Atkinson Hyperlegible (OFL, `fonts/OFL-AtkinsonHyperlegible.txt`), en woff2 y con subconjunto latino. GSAP 3.15.0 está en `vendor/gsap/` con `LICENSE.txt`. No hay CDN ni paso de build.

## Comprobaciones

```bash
python3 scripts/validar.py
```

Revisa un solo `h1`, `lang="es-HN"`, alt/width/height de las imágenes, que los archivos citados existan, que `proyectos.json` sea válido y cada `url` sea `https`, y que el único teléfono sea `50433957261`. En cada pull request lo corre `.github/workflows/validar.yml`.

La prueba en navegador (consola limpia, 390×844 y 1440×900, también con `prefers-reduced-motion`) está en `scripts/probar.mjs`. Hace falta Node, Playwright y el Chrome del sistema, con el sitio ya servido:

```bash
npm install --no-save playwright
python3 -m http.server 8765
node scripts/probar.mjs http://127.0.0.1:8765/
```

El criterio de diseño está en `docs/diseno.md`. Lo que falta de un cliente real, en `docs/pendientes.md`.
