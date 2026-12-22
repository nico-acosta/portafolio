/* Índice del Lab: buscador, filtro por tipo, orden y enlace compartible. Sin JavaScript la lista sigue completa. */
(function () {
  "use strict";
  var lista = document.getElementById("lab-lista"), ctl = document.getElementById("lab-ctl");
  if (!lista || !ctl) return;
  var q = document.getElementById("lab-q"), cel = document.getElementById("lab-cel"), ord = document.getElementById("lab-orden");
  var cuenta = document.getElementById("lab-n"), vacio = document.getElementById("lab-vacio"), limpia = document.getElementById("lab-limpia");
  var chips = [].slice.call(ctl.querySelectorAll(".lab-filtros button"));
  var items = [].slice.call(lista.children);
  // Al filtrar por un tipo, estos van primero (en este orden): son los que más se usan.
  var FIJOS = { herramienta: ["anexos", "pdf"] };
  var ORDEN_TIPOS = ["juego", "simulador", "herramienta", "curiosidad", "audio"];

  function norm(s) { return String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, ""); }
  var datos = items.map(function (li) {
    var tipoTxt = li.querySelector(".tipo").textContent;
    return {
      li: li, id: li.dataset.id, tipo: li.dataset.tipo, fecha: li.dataset.fecha, n: +li.dataset.n, rel: +li.dataset.rel || 0, disp: li.dataset.disp,
      titulo: li.querySelector("h3").textContent,
      texto: norm(li.querySelector("h3").textContent + " " + li.querySelector("p").textContent + " " + li.dataset.tags.replace(/_/g, " ") + " " + tipoTxt)
    };
  });

  var estado = { q: "", tipo: "", cel: false, orden: "relevancia" };

  function leeUrl() {
    var p = new URLSearchParams(location.search);
    estado.q = (p.get("q") || "").slice(0, 80);
    var t = p.get("tipo") || "";
    estado.tipo = ORDEN_TIPOS.indexOf(t) >= 0 ? t : "";
    estado.cel = p.get("cel") === "1";
    var o = p.get("orden"); estado.orden = (o === "az" || o === "tipo" || o === "recientes") ? o : "relevancia";
  }
  function escribeUrl() {
    var p = new URLSearchParams();
    if (estado.q) p.set("q", estado.q);
    if (estado.tipo) p.set("tipo", estado.tipo);
    if (estado.cel) p.set("cel", "1");
    if (estado.orden !== "relevancia") p.set("orden", estado.orden);
    var s = p.toString();
    try { history.replaceState(null, "", location.pathname + (s ? "?" + s : "")); } catch (e) { /* nada */ }
  }

  function coincide(d, ignoraTipo) {
    if (estado.cel && d.disp !== "celular") return false;
    if (!ignoraTipo && estado.tipo && d.tipo !== estado.tipo) return false;
    var pal = norm(estado.q).split(/\s+/).filter(Boolean);
    for (var i = 0; i < pal.length; i++) if (d.texto.indexOf(pal[i]) < 0) return false;
    return true;
  }
  function comparar(a, b) {
    if (estado.orden === "az") return a.titulo.localeCompare(b.titulo, "es");
    if (estado.orden === "tipo") {
      var ta = ORDEN_TIPOS.indexOf(a.tipo), tb = ORDEN_TIPOS.indexOf(b.tipo);
      if (ta !== tb) return ta - tb;
    }
    if (estado.orden === "relevancia" && estado.tipo && FIJOS[estado.tipo]) {
      var fa = FIJOS[estado.tipo].indexOf(a.id), fb = FIJOS[estado.tipo].indexOf(b.id);
      if (fa < 0) fa = 99; if (fb < 0) fb = 99;
      if (fa !== fb) return fa - fb;
    }
    if (estado.orden === "relevancia" && a.rel !== b.rel) return b.rel - a.rel;
    if (a.fecha !== b.fecha) return a.fecha < b.fecha ? 1 : -1;
    return b.n - a.n;
  }

  function aplica() {
    var vis = datos.filter(function (d) { return coincide(d, false); }).sort(comparar);
    var ordenados = datos.slice().sort(comparar);
    ordenados.forEach(function (d) { lista.appendChild(d.li); d.li.hidden = vis.indexOf(d) < 0; });
    chips.forEach(function (c) {
      var t = c.dataset.tipo, n = datos.filter(function (d) { return (!t || d.tipo === t) && coincide(d, true); }).length;
      c.querySelector("span").textContent = n;
      c.setAttribute("aria-pressed", String(t === estado.tipo));
    });
    var filtrado = estado.q || estado.tipo || estado.cel;
    cuenta.textContent = filtrado ? vis.length + " de " + datos.length + " proyectos" : datos.length + " proyectos";
    vacio.hidden = vis.length > 0;
    limpia.hidden = !filtrado;
    escribeUrl();
  }

  var t0 = null;
  q.addEventListener("input", function () { estado.q = q.value; clearTimeout(t0); t0 = setTimeout(aplica, 90); });
  q.addEventListener("keydown", function (e) { if (e.key === "Escape" && q.value) { q.value = ""; estado.q = ""; aplica(); } });
  chips.forEach(function (c) { c.addEventListener("click", function () { estado.tipo = (estado.tipo === c.dataset.tipo) ? "" : c.dataset.tipo; aplica(); }); });
  cel.addEventListener("change", function () { estado.cel = cel.checked; aplica(); });
  ord.addEventListener("change", function () { estado.orden = ord.value; aplica(); });
  limpia.addEventListener("click", function () { estado = { q: "", tipo: "", cel: false, orden: estado.orden }; q.value = ""; cel.checked = false; aplica(); q.focus(); });
  document.addEventListener("keydown", function (e) {
    if (e.key === "/" && !e.ctrlKey && !e.metaKey && !/^(INPUT|SELECT|TEXTAREA)$/.test(document.activeElement.tagName)) { e.preventDefault(); q.focus(); q.select(); }
  });

  leeUrl();
  q.value = estado.q; cel.checked = estado.cel; ord.value = estado.orden;
  ctl.hidden = false;
  aplica();
})();
