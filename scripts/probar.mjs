import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";
import path from "node:path";

const base = process.argv[2] || "http://127.0.0.1:8765/";
const salida = process.argv[3] || path.resolve("capturas");
const chrome = process.env.CHROME || "/usr/local/bin/google-chrome";

const vistas = [
  { nombre: "1440x900", width: 1440, height: 900 },
  { nombre: "390x844", width: 390, height: 844 },
];

const fallos = [];

function anotar(mensaje) {
  fallos.push(mensaje);
  console.error("ERROR", mensaje);
}

async function revisar(browser, vista, reducido) {
  const context = await browser.newContext({
    viewport: { width: vista.width, height: vista.height },
    reducedMotion: reducido ? "reduce" : "no-preference",
    deviceScaleFactor: 1,
  });
  const page = await context.newPage();
  const consola = [];
  page.on("console", (msg) => {
    if (msg.type() === "error") consola.push(msg.text());
  });
  page.on("pageerror", (err) => consola.push(String(err)));
  await page.goto(base, { waitUntil: "networkidle", timeout: 30000 });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(reducido ? 200 : 800);
  const estado = await page.evaluate(() => {
    const h1 = document.querySelectorAll("h1").length;
    const boton = document.querySelector("a.wa-boton");
    const href = boton ? boton.getAttribute("href") : "";
    const texto = href.includes("text=") ? decodeURIComponent(href.split("text=")[1]) : "";
    const desborde = document.documentElement.scrollWidth > document.documentElement.clientWidth + 1;
    return {
      h1,
      lang: document.documentElement.lang,
      href,
      texto,
      numero: document.querySelector("[data-wa-numero]")?.textContent || "",
      vacio: document.querySelector("#proyectos-produccion")?.textContent || "",
      demos: document.querySelectorAll(".sello").length,
      don: !!document.querySelector('a[href*="demos-locales/barberia"]'),
      taller: !!document.querySelector('a[href*="demos-locales/taller"]'),
      desborde,
    };
  });
  const etiqueta = `${vista.nombre}${reducido ? "-reducido" : ""}`;
  if (consola.length) anotar(`${etiqueta} consola: ${consola.join(" | ")}`);
  if (estado.h1 !== 1) anotar(`${etiqueta} h1=${estado.h1}`);
  if (estado.lang !== "es-HN") anotar(`${etiqueta} lang=${estado.lang}`);
  if (!estado.href.includes("wa.me/50433957261?text=")) anotar(`${etiqueta} whatsapp ${estado.href}`);
  if (!estado.texto.includes("Mauricio")) anotar(`${etiqueta} mensaje ${estado.texto}`);
  if (estado.numero !== "+504 3395-7261") anotar(`${etiqueta} numero ${estado.numero}`);
  if (!estado.vacio.includes("Todavía no hay un sitio de cliente")) anotar(`${etiqueta} tirada vacía`);
  if (estado.demos !== 2) anotar(`${etiqueta} sellos DEMO=${estado.demos}`);
  if (!estado.don || !estado.taller) anotar(`${etiqueta} faltan enlaces de las demos`);
  if (estado.desborde) anotar(`${etiqueta} hay scroll horizontal`);
  await mkdir(salida, { recursive: true });
  const archivo = path.join(salida, `portafolio-${etiqueta}.png`);
  await page.screenshot({ path: archivo, fullPage: false });
  console.log("captura", archivo);
  await context.close();
}

const browser = await chromium.launch({
  executablePath: chrome,
  args: ["--no-sandbox", "--disable-dev-shm-usage"],
});

try {
  for (const vista of vistas) {
    await revisar(browser, vista, false);
    await revisar(browser, vista, true);
  }
} finally {
  await browser.close();
}

if (fallos.length) {
  console.error(`${fallos.length} fallo(s)`);
  process.exit(1);
}
console.log("OK navegador");
