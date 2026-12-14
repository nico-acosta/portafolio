(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var C = { S: "#3a7bd5", I: "#d9453b", R: "#3a9d5d", V: "#8fd3a8", base: "#8a8f98", cap: "#d98e1f" };
  var cv = $("ep-cv"), g = cv.getContext("2d"), cp = $("ep-pt"), gp = cp.getContext("2d");
  var ids = ["R0", "dias", "cob", "efi", "red", "desde", "dur", "cap"], el = {};
  ids.forEach(function (k) { el[k] = $("ep-" + k); });
  var pobSel = $("ep-pob"), todos = $("ep-todos"), diaIn = $("ep-dia"), diaOut = $("ep-dia-o"), play = $("ep-play"), resEl = $("ep-res"), vivo = $("ep-vivo");
  var estilo = getComputedStyle(document.documentElement);
  var R = null, B = null, S = null, dia = 0, anim = 0, ultimoT = 0;
  var fmtN = function (x) { return Math.round(x).toLocaleString("es-CL"); };
  var pct = function (x, d) { return (x * 100).toLocaleString("es-CL", { maximumFractionDigits: d === undefined ? 1 : d, minimumFractionDigits: d === undefined ? 0 : d }) + " %"; };
  function tinta() { var c = getComputedStyle(cv).color; return c; }
  function params() {
    var p = { R0: +el.R0.value, dias: +el.dias.value, cob: +el.cob.value / 100, efi: +el.efi.value / 100, i0: 1e-4, red: +el.red.value / 100, desde: +el.desde.value, dur: +el.dur.value, horizonte: 400 };
    return p;
  }
  function salidas() {
    ids.forEach(function (k) { var o = $("ep-" + k + "-o"); if (o) o.textContent = el[k].value; });
    $("ep-R0-o").textContent = (+el.R0.value).toLocaleString("es-CL", { minimumFractionDigits: 1 });
  }
  function recalcula() {
    salidas();
    var p = params();
    R = Sir.simula(p);
    var pb = Object.assign({}, p, { cob: 0, red: 0 }); B = Sir.simula(pb);
    var cap = +el.cap.value / 100;
    S = Sir.resumen(R, p, cap);
    var Sb = Sir.resumen(B, pb, cap);
    S.base = Sb;
    var fin = Math.max(60, Math.min(400, Math.ceil(Math.max(S.duracion, Sb.duracion) * 1.1 / 10) * 10));
    S.xmax = fin;
    diaIn.max = fin; if (dia > fin) dia = fin; diaIn.value = Math.round(dia);
    resumen(); dibuja(); puntos();
  }
  function resumen() {
    var pob = +pobSel.value, p = params(), cap = +el.cap.value / 100, b = S.base;
    var h = '<dl class="hr-res">';
    h += '<div><dt>Umbral de inmunidad de rebaño</dt><dd>' + pct(S.umbral, 0) + '</dd></div>';
    h += '<div><dt>Inmunes al inicio</dt><dd>' + pct(R.inm, 0) + '</dd></div>';
    h += '<div><dt>R efectivo al inicio</dt><dd>' + S.Re.toLocaleString("es-CL", { maximumFractionDigits: 2, minimumFractionDigits: 2 }) + '</dd></div>';
    h += '<div><dt>Pico de infectados a la vez</dt><dd>' + (S.Re <= 1 && p.red === 0 ? "sin brote" : pct(S.pico, 1)) + '<br><small>' + (S.Re <= 1 && p.red === 0 ? "" : "día " + Math.round(S.diaPico) + " · " + fmtN(S.pico * pob) + " personas") + '</small></dd></div>';
    h += '<div><dt>Se infectan en total</dt><dd>' + pct(S.afectados, 1) + '<br><small>' + fmtN(S.afectados * pob) + " personas" + '</small></dd></div>';
    h += '<div><dt>Sin vacuna ni medidas</dt><dd>' + pct(b.afectados, 0) + '<br><small>pico ' + pct(b.pico, 1) + '</small></dd></div>';
    h += '</dl>';
    var msg;
    if (R.inm >= S.umbral && p.red === 0) msg = "La inmunidad inicial supera el umbral: el brote no despega. Eso es la inmunidad de rebaño: protege incluso a quienes no están inmunizados.";
    else if (S.pico > cap) msg = "El pico supera la capacidad del sistema de salud durante " + Math.round(S.diasSobre) + " días.";
    else msg = "El pico queda bajo la capacidad del sistema de salud: la curva está aplanada.";
    h += '<p class="hr-notas"><strong>' + msg + '</strong></p>';
    resEl.innerHTML = h;
    vivo.textContent = msg + " Pico de " + pct(S.pico, 1) + " el día " + Math.round(S.diaPico) + ". Se infecta el " + pct(S.afectados, 0) + " de la población.";
    cv.setAttribute("aria-label", "Gráfico de infectados en el tiempo. " + vivo.textContent);
  }
  /* ---------- Gráfico ---------- */
  function ajusta(c, ctx) {
    var d = window.devicePixelRatio || 1, w = c.clientWidth, h = c.clientHeight;
    if (c.width !== Math.round(w * d) || c.height !== Math.round(h * d)) { c.width = Math.round(w * d); c.height = Math.round(h * d); }
    ctx.setTransform(d, 0, 0, d, 0, 0); return [w, h];
  }
  function dibuja() {
    if (!R) return;
    var wh = ajusta(cv, g), W = wh[0], H = wh[1], col = tinta(), suave = estilo.getPropertyValue("--suave").trim() || "#667", linea = estilo.getPropertyValue("--linea").trim() || "#ccd";
    var m = { l: 46, r: 14, t: 14, b: 34 }, pw = W - m.l - m.r, ph = H - m.t - m.b;
    var cap = +el.cap.value / 100, all = todos.checked;
    var ymax = all ? 1 : Math.max(0.02, Math.max.apply(null, R.I), Math.max.apply(null, B.I), cap) * 1.12;
    if (!all) { var nice = [0.02, 0.05, 0.1, 0.2, 0.25, 0.3, 0.4, 0.5, 0.6]; for (var q = 0; q < nice.length; q++) if (nice[q] >= ymax) { ymax = nice[q]; break; } }
    var xmax = S.xmax, X = function (t) { return m.l + t / xmax * pw; }, Y = function (v) { return m.t + ph - v / ymax * ph; };
    g.clearRect(0, 0, W, H); g.font = '12px "IBM Plex Sans", system-ui, sans-serif'; g.textBaseline = "middle";
    g.strokeStyle = linea; g.fillStyle = suave; g.lineWidth = 1;
    var ty = all ? [0, .25, .5, .75, 1] : [0, .25, .5, .75, 1].map(function (f) { return f * ymax; });
    ty.forEach(function (v) { var y = Math.round(Y(v)) + .5; g.beginPath(); g.moveTo(m.l, y); g.lineTo(W - m.r, y); g.stroke(); g.textAlign = "right"; g.fillText((v * 100).toLocaleString("es-CL", { maximumFractionDigits: 1 }) + " %", m.l - 6, y); });
    var paso = xmax <= 80 ? 10 : xmax <= 160 ? 20 : xmax <= 260 ? 50 : 100;
    for (var d = 0; d <= xmax; d += paso) { g.textAlign = "center"; g.fillText(d, X(d), H - m.b + 14); }
    g.textAlign = "center"; g.fillText("días", m.l + pw / 2, H - 8);
    function curva(arr, color, ancho, dash) {
      g.beginPath(); g.strokeStyle = color; g.lineWidth = ancho; g.setLineDash(dash || []);
      for (var i = 0; i < R.t.length && R.t[i] <= xmax; i++) { var x = X(R.t[i]), y = Y(arr[i]); i ? g.lineTo(x, y) : g.moveTo(x, y); }
      g.stroke(); g.setLineDash([]);
    }
    /* tramo de distanciamiento */
    if (+el.red.value > 0) { var a = X(+el.desde.value), b = X(Math.min(xmax, +el.desde.value + +el.dur.value)); g.fillStyle = "rgba(120,140,170,.14)"; g.fillRect(a, m.t, Math.max(0, b - a), ph); }
    /* capacidad */
    if (!all) { g.beginPath(); g.strokeStyle = C.cap; g.lineWidth = 1.5; g.setLineDash([2, 4]); g.moveTo(m.l, Y(cap)); g.lineTo(W - m.r, Y(cap)); g.stroke(); g.setLineDash([]); g.fillStyle = C.cap; g.textAlign = "right"; g.fillText("capacidad del sistema", W - m.r - 2, Y(cap) - 8); }
    /* sin medidas (referencia) */
    if (!all) { g.beginPath(); g.strokeStyle = C.base; g.lineWidth = 2; g.setLineDash([6, 4]); for (var i = 0; i < B.t.length && B.t[i] <= xmax; i++) { var x = X(B.t[i]), y = Y(B.I[i]); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); g.setLineDash([]); }
    if (all) { curva(R.S, C.S, 2.5); curva(R.R, C.R, 2.5); }
    curva(R.I, C.I, 3);
    /* cursor del día */
    var cx = X(dia); g.strokeStyle = col; g.globalAlpha = .55; g.lineWidth = 1; g.beginPath(); g.moveTo(cx + .5, m.t); g.lineTo(cx + .5, m.t + ph); g.stroke(); g.globalAlpha = 1;
    var k = Math.min(R.t.length - 1, Math.round(dia)); g.fillStyle = C.I; g.beginPath(); g.arc(cx, Y(R.I[k]), 4.5, 0, 6.3); g.fill();
    g.fillStyle = col; g.textAlign = cx > W * .7 ? "right" : "left"; g.fillText("día " + Math.round(dia) + ": " + pct(R.I[k], 1) + " infectados", cx + (cx > W * .7 ? -8 : 8), m.t + 10);
  }
  /* ---------- Puntos (1000 personas) ---------- */
  var NP = 1000, perm = (function () { var a = [], i, s = 12345; for (i = 0; i < NP; i++) a.push(i); function rnd() { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; } for (i = NP - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; })();
  function puntos() {
    if (!R) return;
    var wh = ajusta(cp, gp), W = wh[0], H = wh[1], cols = 50, rows = 20, cw = W / cols, rh = H / rows, r = Math.min(cw, rh) * .36;
    var k = Math.min(R.t.length - 1, Math.round(dia)), nV = Math.round(R.inm * NP), nI = Math.round(R.I[k] * NP), nR = Math.max(0, Math.round(R.R[k] * NP) - nV);
    if (nI === 0 && R.I[k] * 1e5 >= 1) nI = 1;
    var col = new Array(NP);
    for (var i = 0; i < NP; i++) col[perm[i]] = i < nV ? C.V : i < nV + nR ? C.R : i < nV + nR + nI ? C.I : C.S;
    gp.clearRect(0, 0, W, H);
    for (i = 0; i < NP; i++) { gp.fillStyle = col[i]; gp.beginPath(); gp.arc((i % cols + .5) * cw, (Math.floor(i / cols) + .5) * rh, r, 0, 6.3); gp.fill(); }
  }
  function setDia(d) { dia = Math.max(0, Math.min(S.xmax, d)); diaIn.value = Math.round(dia); diaOut.textContent = "día " + Math.round(dia); dibuja(); puntos(); }
  diaIn.addEventListener("input", function () { detiene(); setDia(+diaIn.value); });
  function detiene() { if (anim) { cancelAnimationFrame(anim); anim = 0; play.textContent = "Reproducir"; play.setAttribute("aria-pressed", "false"); } }
  function reproduce() {
    if (anim) { detiene(); return; }
    if (dia >= S.xmax) dia = 0; play.textContent = "Pausa"; play.setAttribute("aria-pressed", "true"); ultimoT = 0;
    var vel = function (ts) { if (!ultimoT) ultimoT = ts; var dt = (ts - ultimoT) / 1000; ultimoT = ts; setDia(dia + dt * S.xmax / 14); if (dia >= S.xmax) { detiene(); return; } anim = requestAnimationFrame(vel); };
    anim = requestAnimationFrame(vel);
  }
  play.addEventListener("click", reproduce);
  function desdeEvento(e) { var r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * cv.clientWidth, m = { l: 46, r: 14 }, pw = cv.clientWidth - m.l - m.r; return Math.max(0, Math.min(S.xmax, (x - m.l) / pw * S.xmax)); }
  var arrastra = false;
  cv.addEventListener("pointerdown", function (e) { arrastra = true; detiene(); cv.setPointerCapture(e.pointerId); setDia(desdeEvento(e)); });
  cv.addEventListener("pointermove", function (e) { if (arrastra || e.pointerType === "mouse") setDia(desdeEvento(e)); });
  cv.addEventListener("pointerup", function () { arrastra = false; });
  cv.addEventListener("keydown", function (e) { if (e.key === "ArrowRight") { setDia(dia + 1); e.preventDefault(); } if (e.key === "ArrowLeft") { setDia(dia - 1); e.preventDefault(); } });
  /* ---------- Controles ---------- */
  ids.forEach(function (k) { el[k].addEventListener("input", recalcula); });
  todos.addEventListener("change", dibuja); pobSel.addEventListener("change", resumen);
  var PRE = {
    gripe: { R0: 1.3, dias: 4, cob: 0, efi: 60, red: 0 },
    covid: { R0: 2.5, dias: 8, cob: 0, efi: 90, red: 0 },
    sarampion: { R0: 12, dias: 8, cob: 0, efi: 97, red: 0 },
    sarampion95: { R0: 12, dias: 8, cob: 95, efi: 97, red: 0 },
    medidas: { R0: 2.5, dias: 8, cob: 0, efi: 90, red: 50, desde: 25, dur: 90 },
    vac: { R0: 2.5, dias: 8, cob: 70, efi: 90, red: 0 }
  };
  document.querySelectorAll("[data-pre]").forEach(function (b) {
    b.addEventListener("click", function () {
      var p = PRE[b.dataset.pre]; el.R0.value = p.R0; el.dias.value = p.dias; el.cob.value = p.cob; el.efi.value = p.efi; el.red.value = p.red;
      if (p.desde !== undefined) { el.desde.value = p.desde; el.dur.value = p.dur; }
      detiene(); dia = 0; recalcula(); setDia(0);
    });
  });
  var rz; window.addEventListener("resize", function () { clearTimeout(rz); rz = setTimeout(function () { dibuja(); puntos(); }, 80); });
  if (window.matchMedia && matchMedia("(prefers-color-scheme: dark)").addEventListener) matchMedia("(prefers-color-scheme: dark)").addEventListener("change", function () { dibuja(); });
  recalcula(); setDia(0);
  window.__ep = { recalcula: recalcula, setDia: setDia, S: function () { return S; }, R: function () { return R; } };
})();
