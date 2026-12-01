(function () {
  "use strict";

  var WA = "https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(WHATSAPP_MENSAJE);

  function formatearNumero(n) {
    if (n.length !== 11) return "+" + n;
    return "+" + n.slice(0, 3) + " " + n.slice(3, 7) + "-" + n.slice(7);
  }

  function aplicarWhatsApp() {
    var visible = formatearNumero(WHATSAPP_NUMBER);
    var enlaces = document.querySelectorAll("[data-wa]");
    for (var i = 0; i < enlaces.length; i++) {
      enlaces[i].href = WA;
    }
    var numeros = document.querySelectorAll("[data-wa-numero]");
    for (var j = 0; j < numeros.length; j++) {
      numeros[j].textContent = visible;
    }
  }

  function urlSegura(url) {
    return typeof url === "string" && url.indexOf("https://") === 0 ? url : "";
  }

  function textoAlt(p) {
    var rubro = String(p.rubro || "").toLowerCase();
    if (p.tipo === "demo") {
      return "Captura de la demo " + p.nombre + ", " + rubro + " en " + p.ciudad + ". Negocio ficticio.";
    }
    return "Captura del sitio de " + p.nombre + ", " + rubro + " en " + p.ciudad + ".";
  }

  function variantes(imagen) {
    var stem = imagen.replace(/-escritorio\.webp$/, "");
    return {
      escritorio: stem + "-escritorio.webp",
      escritorioAvif: stem + "-escritorio.avif",
      pequeno: stem + "-escritorio-720.webp",
      pequenoAvif: stem + "-escritorio-720.avif",
      movil: stem + "-movil.webp",
      movilAvif: stem + "-movil.avif",
      movilChico: stem + "-movil-390.webp",
      movilChicoAvif: stem + "-movil-390.avif"
    };
  }

  function fuente(el, tipo, srcset, media) {
    var source = document.createElement("source");
    source.type = tipo;
    source.srcset = srcset;
    source.sizes = media ? "100vw" : "(min-width: 1100px) 58vw, 80vw";
    if (media) source.media = media;
    el.appendChild(source);
  }

  function ficha(p, indice) {
    var v = variantes(p.imagen);
    var href = urlSegura(p.url);
    var article = document.createElement("article");
    article.className = "prueba " + (indice % 2 === 0 ? "prueba-placa" : "prueba-tira");
    article.id = "proyecto-" + p.id;
    article.dataset.tipo = p.tipo;

    var foto = document.createElement("div");
    foto.className = "prueba-foto";
    var picture = document.createElement("picture");
    var movil = "(max-width: 800px)";
    fuente(picture, "image/avif", v.movilChicoAvif + " 390w, " + v.movilAvif + " 780w", movil);
    fuente(picture, "image/webp", v.movilChico + " 390w, " + v.movil + " 780w", movil);
    fuente(picture, "image/avif", v.pequenoAvif + " 720w, " + v.escritorioAvif + " 1200w", "");
    var img = document.createElement("img");
    img.src = v.escritorio;
    img.srcset = v.pequeno + " 720w, " + v.escritorio + " 1200w";
    img.sizes = "(min-width: 1100px) 58vw, 80vw";
    img.alt = textoAlt(p);
    img.width = 1200;
    img.height = 750;
    img.loading = "lazy";
    img.decoding = "async";
    picture.appendChild(img);
    foto.appendChild(picture);

    var texto = document.createElement("div");
    texto.className = "prueba-texto";
    if (p.tipo === "demo") {
      var sello = document.createElement("p");
      sello.className = "sello";
      sello.textContent = "DEMO";
      texto.appendChild(sello);
    }
    var h3 = document.createElement("h3");
    var titulo = document.createElement("a");
    titulo.href = href;
    titulo.target = "_blank";
    titulo.rel = "noopener noreferrer";
    titulo.textContent = p.nombre;
    h3.appendChild(titulo);
    var meta = document.createElement("p");
    meta.className = "prueba-meta";
    meta.textContent = p.rubro + " · " + p.ciudad + " · " + p.anio;
    var desc = document.createElement("p");
    desc.className = "prueba-desc";
    desc.textContent = p.descripcion;
    var abrir = document.createElement("a");
    abrir.className = "abrir";
    abrir.href = href;
    abrir.target = "_blank";
    abrir.rel = "noopener noreferrer";
    abrir.textContent = p.tipo === "demo" ? "Abrir la demo" : "Abrir el sitio";
    var sr = document.createElement("span");
    sr.className = "sr";
    sr.textContent = " (se abre en otra pestaña)";
    abrir.appendChild(sr);
    texto.appendChild(h3);
    texto.appendChild(meta);
    texto.appendChild(desc);
    texto.appendChild(abrir);

    article.appendChild(foto);
    article.appendChild(texto);
    return article;
  }

  // Con dos demos no hay botones de filtro: la página ya separa la mesa de la tirada.
  // filtrarPorTipo queda listo para cuando haya más fichas.
  function filtrarPorTipo(lista, tipo) {
    if (tipo !== "demo" && tipo !== "produccion") return lista.slice();
    return lista.filter(function (p) { return p.tipo === tipo; });
  }

  function agrupar(lista) {
    return {
      demo: filtrarPorTipo(lista, "demo"),
      produccion: filtrarPorTipo(lista, "produccion")
    };
  }

  function pintar(data) {
    if (!data || !Array.isArray(data.proyectos)) return;
    var grupos = agrupar(data.proyectos);
    var demoHost = document.getElementById("proyectos-demo");
    var prodHost = document.getElementById("proyectos-produccion");
    if (demoHost && grupos.demo.length) {
      var nodos = grupos.demo.map(ficha);
      demoHost.replaceChildren.apply(demoHost, nodos);
    }
    if (prodHost && grupos.produccion.length) {
      prodHost.classList.remove("hoja-vacia");
      var reales = grupos.produccion.map(ficha);
      prodHost.replaceChildren.apply(prodHost, reales);
    }
  }

  function cargarProyectos() {
    fetch("data/proyectos.json", { headers: { Accept: "application/json" } })
      .then(function (respuesta) {
        if (!respuesta.ok) throw new Error("proyectos");
        return respuesta.json();
      })
      .then(pintar)
      .catch(function () {
        /* Si el JSON falla, se queda el HTML estático. */
      });
  }

  function cargarScript(src) {
    return new Promise(function (ok, mal) {
      var s = document.createElement("script");
      s.src = src;
      s.async = false;
      s.onload = function () { ok(); };
      s.onerror = function () { mal(new Error(src)); };
      document.body.appendChild(s);
    });
  }

  function correrTinta() {
    var placa = document.querySelector(".placa");
    var tinta = document.querySelector(".placa-tinta");
    var rodillo = document.querySelector(".rodillo");
    if (!placa || !tinta || !rodillo || !window.gsap || !window.SplitText) return;

    window.gsap.registerPlugin(window.ScrollTrigger, window.SplitText, window.CustomEase);
    window.CustomEase.create("press", "0.19,1,0.22,1");
    window.CustomEase.create("corte", "0.45,0,0.15,1");

    var split = window.SplitText.create(tinta, {
      type: "chars",
      charsClass: "letra",
      tag: "span",
      aria: "auto"
    });
    split.chars.forEach(function (ch) {
      var linea = document.createElement("span");
      linea.className = "entintado";
      linea.setAttribute("aria-hidden", "true");
      ch.appendChild(linea);
    });

    var corto = window.matchMedia("(max-width: 700px)").matches;
    var total = corto ? 0.28 : 0.48;
    var anchoPlaca = placa.getBoundingClientRect().width;
    var anchoRodillo = rodillo.getBoundingClientRect().width;

    window.gsap.set(rodillo, { x: 0, opacity: 1 });
    window.gsap.set(".entintado", { scaleX: 0, transformOrigin: "0% 50%" });
    var tl = window.gsap.timeline({
      scrollTrigger: {
        trigger: ".hero",
        start: "top bottom",
        once: true
      }
    });
    tl.to(rodillo, {
      x: Math.max(0, anchoPlaca - anchoRodillo),
      duration: total * 0.8,
      ease: "press"
    }, 0);
    tl.to(".entintado", {
      scaleX: 1,
      duration: total * 0.34,
      stagger: total * 0.05,
      ease: "press"
    }, 0);
    tl.to(rodillo, { opacity: 0, duration: total * 0.2, ease: "corte" }, total * 0.8);
    tl.to(".entintado", { opacity: 0, duration: total * 0.2, ease: "corte" }, total * 0.8);
  }

  function prepararTinta() {
    if (!document.documentElement.classList.contains("js-motion")) return;
    cargarScript("vendor/gsap/gsap.min.js")
      .then(function () { return cargarScript("vendor/gsap/CustomEase.min.js"); })
      .then(function () { return cargarScript("vendor/gsap/ScrollTrigger.min.js"); })
      .then(function () { return cargarScript("vendor/gsap/SplitText.min.js"); })
      .then(function () { return document.fonts.ready; })
      .then(correrTinta)
      .catch(function () {});
  }

  aplicarWhatsApp();
  cargarProyectos();
  if (document.readyState === "complete") prepararTinta();
  else window.addEventListener("load", prepararTinta);
})();
