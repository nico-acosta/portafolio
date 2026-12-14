(function (raiz) {
  "use strict";
  /* ---------- Cálculos (sin DOM) ---------- */
  var FORMULAS = {
    tanaka: { txt: "Tanaka: 208 − 0,7 × edad", f: function (e) { return 208 - 0.7 * e; } },
    clasica: { txt: "Clásica: 220 − edad", f: function (e) { return 220 - e; } },
    gulati: { txt: "Gulati (mujeres): 206 − 0,88 × edad", f: function (e) { return 206 - 0.88 * e; } }
  };
  var ZONAS = [
    { n: 1, nom: "Muy suave", lo: 0.5, hi: 0.6, uso: "Calentar, enfriar y recuperarte. Puedes cantar.", color: "#4aa3df" },
    { n: 2, nom: "Suave", lo: 0.6, hi: 0.7, uso: "Base aeróbica: caminata rápida o trote lento. Puedes conversar con frases completas.", color: "#3fae6b" },
    { n: 3, nom: "Moderada", lo: 0.7, hi: 0.8, uso: "Mejora la resistencia. Hablas, pero en frases cortas.", color: "#e6c23c" },
    { n: 4, nom: "Intensa", lo: 0.8, hi: 0.9, uso: "Ritmo exigente cerca del umbral. Solo dices palabras sueltas.", color: "#e6893c" },
    { n: 5, nom: "Máxima", lo: 0.9, hi: 1.0, uso: "Esfuerzo corto y muy duro, por ejemplo intervalos de 30 a 60 s. No se sostiene.", color: "#d9453b" }
  ];
  /* metodo "karvonen": reposo + p × (FCmáx − reposo). metodo "max": p × FCmáx. */
  function zonas(fcmax, reposo, metodo) {
    return ZONAS.map(function (z) {
      var f = function (p) { return metodo === "max" ? p * fcmax : reposo + p * (fcmax - reposo); };
      return { n: z.n, nom: z.nom, uso: z.uso, color: z.color, pctLo: z.lo, pctHi: z.hi, lo: Math.round(f(z.lo)), hi: Math.round(f(z.hi)) };
    });
  }
  /* BPM a partir de instantes de toques (ms). Promedia los últimos 12 intervalos sin los más extremos (un latido omitido o doble no arruina la medida). */
  function bpmDeToques(ts) {
    if (ts.length < 4) return null;
    var iv = []; for (var i = Math.max(1, ts.length - 12); i < ts.length; i++) iv.push(ts[i] - ts[i - 1]);
    var s = iv.slice().sort(function (a, b) { return a - b; }), k = Math.floor(s.length / 5), core = s.slice(k, s.length - k);
    var media = core.reduce(function (a, b) { return a + b; }, 0) / core.length;
    var mean = iv.reduce(function (a, b) { return a + b; }, 0) / iv.length, sd = Math.sqrt(iv.reduce(function (a, b) { return a + (b - mean) * (b - mean); }, 0) / iv.length);
    return { bpm: 60000 / media, n: ts.length, variacion: sd / mean };
  }
  var API = { FORMULAS: FORMULAS, ZONAS: ZONAS, zonas: zonas, bpmDeToques: bpmDeToques };
  if (typeof module !== "undefined" && module.exports) { module.exports = API; return; }
  raiz.Pulso = API;

  /* ---------- Interfaz ---------- */
  var $ = function (id) { return document.getElementById(id); };
  var num = function (s) { s = String(s).trim().replace(",", "."); return /^\d+(\.\d+)?$/.test(s) ? parseFloat(s) : NaN; };
  var inEdad = $("pu-edad"), inRep = $("pu-rep"), selF = $("pu-formula"), inMax = $("pu-max"), selM = $("pu-metodo"), sal = $("pu-sal"), err = $("pu-err");
  Object.keys(FORMULAS).forEach(function (k) { var o = document.createElement("option"); o.value = k; o.textContent = FORMULAS[k].txt; selF.appendChild(o); });
  function dibuja() {
    var edad = num(inEdad.value), rep = num(inRep.value), maxM = inMax.value.trim() ? num(inMax.value) : 0, msg = "";
    if (!(edad >= 10 && edad <= 100)) msg = "Escribe una edad entre 10 y 100 años.";
    else if (!(rep >= 30 && rep <= 120)) msg = "El pulso en reposo suele estar entre 40 y 100 latidos por minuto. Escribe un valor entre 30 y 120.";
    else if (isNaN(maxM) || (maxM && (maxM < 100 || maxM > 230))) msg = "La frecuencia máxima va entre 100 y 230 (o déjala vacía para estimarla).";
    err.textContent = msg; if (msg) { sal.hidden = true; return; }
    var est = Math.round(FORMULAS[selF.value].f(edad)), fcmax = maxM || est;
    if (rep >= fcmax - 20) { err.textContent = "El pulso en reposo queda demasiado cerca de la frecuencia máxima. Revisa los datos."; sal.hidden = true; return; }
    var zs = zonas(fcmax, rep, selM.value), h = '';
    h += '<dl class="hr-res"><div><dt>Frecuencia máxima' + (maxM ? "" : " (estimada)") + '</dt><dd>' + fcmax + ' <small>lpm</small></dd></div>'
      + '<div><dt>Pulso en reposo</dt><dd>' + Math.round(rep) + ' <small>lpm</small></dd></div>'
      + '<div><dt>Reserva</dt><dd>' + (fcmax - Math.round(rep)) + ' <small>lpm</small></dd></div></dl>';
    h += '<ol class="pu-zonas">';
    zs.forEach(function (z) {
      var w = Math.max(12, (z.hi - rep) / (fcmax - rep) * 100);
      h += '<li><div class="pu-barra" style="width:' + Math.min(100, w) + '%;background:' + z.color + '"><span>Zona ' + z.n + ' · ' + z.nom + '</span><b>' + z.lo + ' a ' + z.hi + ' lpm</b></div><p>' + z.uso + ' <span class="pu-pct">(' + Math.round(z.pctLo * 100) + ' a ' + Math.round(z.pctHi * 100) + ' % ' + (selM.value === "max" ? "de la frecuencia máxima" : "de la reserva") + ')</span></p></li>';
    });
    h += '</ol>';
    sal.hidden = false; sal.innerHTML = h;
    $("pu-aviso-max").textContent = maxM ? "" : "La frecuencia máxima es una estimación: la real de cada persona puede diferir en 10 o 12 latidos hacia cualquier lado.";
  }
  [inEdad, inRep, inMax, selF, selM].forEach(function (e) { e.addEventListener("input", dibuja); e.addEventListener("change", dibuja); });

  /* Medidor: toques al ritmo del pulso */
  var tap = $("pu-tap"), lect = $("pu-lect"), usar = $("pu-usar"), reinicia = $("pu-reset"), corazon = $("pu-corazon"), modo15 = $("pu-15");
  var ts = [], ultimo = 0, res = null, cuenta15 = null;
  function muestra() {
    if (cuenta15) { lect.innerHTML = '<b>' + cuenta15.n + '</b> latidos · quedan ' + Math.max(0, Math.ceil((cuenta15.fin - performance.now()) / 1000)) + ' s'; return; }
    res = bpmDeToques(ts);
    if (!res) { lect.innerHTML = ts.length ? "Sigue tocando… (" + ts.length + ")" : "Toca el botón con cada latido"; usar.disabled = true; return; }
    lect.innerHTML = '<b>' + Math.round(res.bpm) + '</b> latidos por minuto' + (res.n < 8 ? " · sigue un poco más" : "") + (res.variacion > 0.2 ? '<br><small>Tus toques son irregulares: prueba con más calma.</small>' : "");
    usar.disabled = false; pulsa(res.bpm);
  }
  var anima = null;
  function pulsa(bpm) { if (anima) anima.cancel(); anima = corazon.animate([{ transform: "scale(1)" }, { transform: "scale(1.18)", offset: .15 }, { transform: "scale(1)" }], { duration: 60000 / bpm, iterations: Infinity, easing: "ease-out" }); if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) anima.cancel(); }
  tap.addEventListener("pointerdown", function (e) {
    e.preventDefault(); var t = performance.now();
    if (cuenta15) { cuenta15.n++; if (navigator.vibrate) navigator.vibrate(15); muestra(); return; }
    if (ts.length && t - ts[ts.length - 1] > 2500) ts = [];
    ts.push(t); if (navigator.vibrate) navigator.vibrate(15); muestra();
  });
  tap.addEventListener("keydown", function (e) { if (e.key === " " || e.key === "Enter") { e.preventDefault(); tap.dispatchEvent(new PointerEvent("pointerdown")); } });
  reinicia.addEventListener("click", function () { ts = []; cuenta15 = null; modo15.disabled = false; if (anima) anima.cancel(); muestra(); });
  usar.addEventListener("click", function () { var v = cuenta15 ? cuenta15.res : res && res.bpm; if (v) { inRep.value = Math.round(v); dibuja(); inRep.focus(); } });
  modo15.addEventListener("click", function () {
    ts = []; cuenta15 = { n: 0, fin: performance.now() + 15000, res: 0 }; modo15.disabled = true; usar.disabled = true;
    var iv = setInterval(function () {
      if (!cuenta15) { clearInterval(iv); return; }
      if (performance.now() >= cuenta15.fin) { clearInterval(iv); cuenta15.res = cuenta15.n * 4; lect.innerHTML = '<b>' + cuenta15.res + '</b> latidos por minuto <small>(' + cuenta15.n + ' en 15 s × 4)</small>'; var r = cuenta15.res; usar.disabled = false; modo15.disabled = false; pulsa(r); cuenta15.fin = 0; var c = cuenta15; cuenta15 = null; res = { bpm: c.res }; return; }
      muestra();
    }, 250); muestra();
  });
  muestra(); dibuja();
  window.__pu = { dibuja: dibuja };
})(typeof window !== "undefined" ? window : this);
