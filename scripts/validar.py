#!/usr/bin/env python3
"""Revisa el portafolio antes de publicarlo. Solo biblioteca estándar."""

import json
import re
import sys
from html.parser import HTMLParser
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
TELEFONO = "50433957261"
SITIO = "https://cotitohn.github.io/"
CAMPOS = (
    "id",
    "nombre",
    "rubro",
    "ciudad",
    "tipo",
    "url",
    "descripcion",
    "imagen",
    "anio",
)
EXTENSIONES = (".js", ".css", ".woff2", ".webp", ".avif", ".svg", ".png", ".json", ".txt")
CDN = (
    "fonts.googleapis.com",
    "fonts.gstatic.com",
    "cdn.jsdelivr.net",
    "unpkg.com",
    "cdnjs.cloudflare.com",
    "fontshare.com",
    "use.typekit.net",
)

errores = []


def fallo(mensaje):
    errores.append(mensaje)


class Pagina(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.lang = None
        self.h1 = 0
        self.imagenes = []
        self.recursos = []
        self.metas = []
        self.title = 0
        self._en_title = False

    def handle_starttag(self, tag, attrs):
        datos = {clave: valor or "" for clave, valor in attrs}
        if tag == "html":
            self.lang = datos.get("lang")
        elif tag == "h1":
            self.h1 += 1
        elif tag == "title":
            self._en_title = True
            self.title += 1
        elif tag == "img":
            self.imagenes.append((self.getpos(), datos))
            if datos.get("src"):
                self.recursos.append(datos["src"])
            if datos.get("srcset"):
                self.recursos.extend(urls_srcset(datos["srcset"]))
        elif tag in ("script", "link", "a", "source"):
            for clave in ("href", "src"):
                if datos.get(clave):
                    self.recursos.append(datos[clave])
            if datos.get("srcset"):
                self.recursos.extend(urls_srcset(datos["srcset"]))
        elif tag == "meta":
            self.metas.append(datos)
            if datos.get("content") and datos.get("property") == "og:image":
                self.recursos.append(datos["content"])

    def handle_endtag(self, tag):
        if tag == "title":
            self._en_title = False


def urls_srcset(valor):
    urls = []
    for parte in valor.split(","):
        parte = parte.strip()
        if parte:
            urls.append(parte.split()[0])
    return urls


def es_externo(url):
    return url.startswith("http://") or url.startswith("https://") or url.startswith("//")


def a_ruta(url, base):
    url = url.strip()
    if not url or url.startswith(("#", "mailto:", "tel:", "data:", "javascript:")):
        return None
    if url.startswith(SITIO):
        relativo = url[len(SITIO):]
    elif es_externo(url):
        return None
    else:
        relativo = url
    relativo = relativo.split("?", 1)[0].split("#", 1)[0]
    if not relativo or relativo.endswith("/"):
        return None
    return (base / relativo).resolve()


def derivados(imagen):
    if not imagen.endswith("-escritorio.webp"):
        fallo(f"imagen debe terminar en -escritorio.webp: {imagen}")
        return []
    tallo = imagen[: -len("-escritorio.webp")]
    return [
        f"{tallo}-escritorio.webp",
        f"{tallo}-escritorio.avif",
        f"{tallo}-escritorio-720.webp",
        f"{tallo}-escritorio-720.avif",
        f"{tallo}-movil.webp",
        f"{tallo}-movil.avif",
        f"{tallo}-movil-390.webp",
        f"{tallo}-movil-390.avif",
    ]


def revisar_html():
    ruta = ROOT / "index.html"
    if not ruta.is_file():
        fallo("falta index.html")
        return ""
    texto = ruta.read_text(encoding="utf-8")
    pagina = Pagina()
    pagina.feed(texto)
    if pagina.lang != "es-HN":
        fallo(f'lang debe ser es-HN, es {pagina.lang!r}')
    if pagina.h1 != 1:
        fallo(f"debe haber un solo h1, hay {pagina.h1}")
    if pagina.title != 1:
        fallo(f"debe haber un title, hay {pagina.title}")
    descripcion = [m for m in pagina.metas if m.get("name") == "description" and m.get("content", "").strip()]
    if not descripcion:
        fallo("falta meta description")
    for prop in ("og:title", "og:description", "og:image"):
        if not any(m.get("property") == prop and m.get("content", "").strip() for m in pagina.metas):
            fallo(f"falta {prop}")
    for i, (pos, img) in enumerate(pagina.imagenes, start=1):
        alt = img.get("alt", "")
        if not alt.strip():
            fallo(f"img {i} (línea {pos[0]}) sin alt")
        if not img.get("width", "").isdigit() or not img.get("height", "").isdigit():
            fallo(f"img {i} (línea {pos[0]}) sin width y height numéricos")
    for url in pagina.recursos:
        if any(host in url for host in CDN):
            fallo(f"recurso externo no permitido: {url}")
        destino = a_ruta(url, ROOT)
        if destino is not None and not destino.is_file():
            fallo(f"no existe el archivo de {url} → {destino.relative_to(ROOT)}")
    return texto


def revisar_css_y_js():
    for ruta in [ROOT / "css" / "estilos.css", ROOT / "js" / "config.js", ROOT / "js" / "main.js"]:
        if not ruta.is_file():
            fallo(f"falta {ruta.relative_to(ROOT)}")
            continue
        texto = ruta.read_text(encoding="utf-8")
        for host in CDN:
            if host in texto:
                fallo(f"{ruta.name} apunta a {host}")
        if ruta.suffix == ".css":
            for crudo in re.findall(r"url\(\s*[\"']?([^)\"']+)", texto):
                if crudo.startswith("data:"):
                    continue
                destino = a_ruta(crudo, ruta.parent)
                if destino is not None and not destino.is_file():
                    fallo(f"css url no existe: {crudo}")
        else:
            for citado in re.findall(r"[\"']([^\"']+)[\"']", texto):
                if not citado.endswith(EXTENSIONES):
                    continue
                if citado.startswith(("http://", "https://", "data:")):
                    if any(host in citado for host in CDN):
                        fallo(f"CDN en {ruta.name}: {citado}")
                    continue
                destino = (ROOT / citado).resolve()
                if not destino.is_file():
                    fallo(f"{ruta.name} cita un archivo que no está: {citado}")


def revisar_json(html):
    ruta = ROOT / "data" / "proyectos.json"
    if not ruta.is_file():
        fallo("falta data/proyectos.json")
        return
    try:
        datos = json.loads(ruta.read_text(encoding="utf-8"))
    except json.JSONDecodeError as exc:
        fallo(f"proyectos.json no es JSON válido: {exc}")
        return
    proyectos = datos.get("proyectos") if isinstance(datos, dict) else None
    if not isinstance(proyectos, list):
        fallo("proyectos.json debe tener una lista 'proyectos'")
        return
    ids = set()
    for i, p in enumerate(proyectos, start=1):
        if not isinstance(p, dict):
            fallo(f"proyecto {i} no es un objeto")
            continue
        for campo in CAMPOS:
            if campo not in p:
                fallo(f"proyecto {i} sin campo {campo}")
        pid = str(p.get("id", ""))
        if not re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*", pid):
            fallo(f"id inválido: {pid!r}")
        elif pid in ids:
            fallo(f"id repetido: {pid}")
        ids.add(pid)
        if p.get("tipo") not in ("demo", "produccion"):
            fallo(f"{pid}: tipo debe ser demo o produccion")
        url = p.get("url", "")
        if not isinstance(url, str) or not url.startswith("https://"):
            fallo(f"{pid}: url debe ser https")
        elif url not in html:
            fallo(f"{pid}: la url no está en el HTML de respaldo")
        nombre = p.get("nombre", "")
        if not isinstance(nombre, str) or not nombre.strip():
            fallo(f"{pid}: nombre vacío")
        elif nombre not in html:
            fallo(f"{pid}: el nombre no está en el HTML de respaldo")
        if not isinstance(p.get("descripcion"), str) or len(p.get("descripcion", "").strip()) < 20:
            fallo(f"{pid}: descripcion corta ausente")
        anio = p.get("anio")
        if not isinstance(anio, int):
            fallo(f"{pid}: anio debe ser número")
        imagen = p.get("imagen", "")
        if not isinstance(imagen, str):
            fallo(f"{pid}: imagen inválida")
            continue
        for relativo in derivados(imagen):
            if not (ROOT / relativo).is_file():
                fallo(f"{pid}: falta {relativo}")


def revisar_telefono():
    archivos = [
        ROOT / "index.html",
        ROOT / "css" / "estilos.css",
        ROOT / "js" / "config.js",
        ROOT / "js" / "main.js",
        ROOT / "data" / "proyectos.json",
        ROOT / "README.md",
        ROOT / "docs" / "diseno.md",
        ROOT / "docs" / "pendientes.md",
    ]
    config = (ROOT / "js" / "config.js").read_text(encoding="utf-8")
    asignaciones = re.findall(r"const\s+WHATSAPP_NUMBER\s*=\s*[\"'](\d+)[\"']", config)
    if asignaciones != [TELEFONO]:
        fallo(f"WHATSAPP_NUMBER debe ser la única constante {TELEFONO}, hay {asignaciones}")
    vistos = 0
    for ruta in archivos:
        if not ruta.is_file():
            continue
        texto = ruta.read_text(encoding="utf-8")
        for hallazgo in re.findall(r"(?<!\d)(\d{8,})(?!\d)", texto):
            vistos += 1
            if hallazgo != TELEFONO:
                fallo(f"teléfono distinto de {TELEFONO} en {ruta.relative_to(ROOT)}: {hallazgo}")
        for hallazgo in re.findall(r"\+504[\s.\-]*\d[\d\s.\-]*\d", texto):
            digitos = re.sub(r"\D", "", hallazgo)
            vistos += 1
            if digitos != TELEFONO:
                fallo(f"teléfono distinto de {TELEFONO} en {ruta.relative_to(ROOT)}: {hallazgo}")
        for wa in re.findall(r"wa\.me/(\d+)", texto):
            vistos += 1
            if wa != TELEFONO:
                fallo(f"wa.me distinto de {TELEFONO} en {ruta.relative_to(ROOT)}: {wa}")
    if vistos == 0:
        fallo("no aparece el teléfono")


def revisar_raices():
    if not (ROOT / ".nojekyll").is_file():
        fallo("falta .nojekyll")
    if not (ROOT / "favicon.svg").is_file():
        fallo("falta favicon.svg")
    for nombre in ("gsap.min.js", "ScrollTrigger.min.js", "SplitText.min.js", "CustomEase.min.js", "LICENSE.txt"):
        if not (ROOT / "vendor" / "gsap" / nombre).is_file():
            fallo(f"falta vendor/gsap/{nombre}")


def main():
    html = revisar_html()
    revisar_css_y_js()
    revisar_json(html)
    revisar_telefono()
    revisar_raices()
    if errores:
        print(f"{len(errores)} error(es):")
        for item in errores:
            print(f"- {item}")
        return 1
    print("OK: un h1, lang es-HN, imágenes con alt/width/height, JSON https, teléfono 50433957261, archivos locales.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
