(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); }, B = Brazo;
  var cv = $("b-cv"), g = cv.getContext("2d");
  var st = { n: 3, L: [10, 8, 5], codo: 1, rel: [0.5, 0.8, 0.5], obj: [14, 8], tray: [], auto: true, rastro: true, suave: true, alc: true, W: 600, H: 400, sc: 10, ox: 0, oy: 0, raf: 0, t: 0 };
  var $L = [$("b-l1"), $("b-l2"), $("b-l3")];
  var deg = function (r) { return r * 180 / Math.PI; }, fm = function (x, d) { return x.toLocaleString("es-CL", { minimumFractionDigits: d, maximumFractionDigits: d }); };
  var wrap = function (a) { return Math.atan2(Math.sin(a), Math.cos(a)); };
  var Ls = function () { return st.L.slice(0, st.n); };
  function resuelve() {
    var L = Ls(), r;
    if (st.n === 2) { r = B.ik2(L[0], L[1], st.obj[0], st.obj[1], st.codo); st.alc = r.alcanzable; return r.rel; }
    r = B.ik3(L, st.rel.slice(0, 3), st.obj[0], st.obj[1]); st.alc = r.alcanzable; return r.rel;
  }
  var meta = st.rel.slice();
  function actualiza() {
    var rel = resuelve(); meta = rel;
    if (!st.suave) st.rel = rel.slice();
  }
  function paso() {
    var movio = false;
    if (st.suave) { for (var i = 0; i < st.n; i++) { var d = wrap(meta[i] - st.rel[i]), lim = 0.22; if (Math.abs(d) > 1e-4) { st.rel[i] += Math.max(-lim, Math.min(lim, d * 0.35)); movio = true; } else st.rel[i] = meta[i]; } }
    return movio;
  }
  function geom() {
    var w = cv.clientWidth, h = cv.clientHeight, d = window.devicePixelRatio || 1;
    if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); }
    g.setTransform(d, 0, 0, d, 0, 0); st.W = w; st.H = h;
    var total = st.L.slice(0, st.n).reduce(function (a, b) { return a + b; }, 0), alto = h / 2 - 20, ancho = w / 2 - 20;
    st.sc = Math.min(alto, ancho) / total; st.ox = w / 2; st.oy = h / 2;
  }
  var P = function (x, y) { return [st.ox + x * st.sc, st.oy - y * st.sc]; };
  var css = function (v, d) { return getComputedStyle(document.documentElement).getPropertyValue(v).trim() || d; };
  function dibuja() {
    geom(); var W = st.W, H = st.H, tx = getComputedStyle(cv).color, linea = css("--linea", "#ccd"), suave = css("--suave", "#667");
    g.clearRect(0, 0, W, H);
    var L = Ls(), total = L.reduce(function (a, b) { return a + b; }, 0), rmin = st.n === 2 ? Math.abs(L[0] - L[1]) : Math.max(0, 2 * Math.max.apply(null, L) - total);
    /* rejilla y área de trabajo */
    g.strokeStyle = linea; g.lineWidth = 1; g.fillStyle = suave; g.font = '11px "IBM Plex Sans", system-ui, sans-serif'; g.textAlign = "left"; g.textBaseline = "top";
    var paso = total > 40 ? 10 : 5;
    for (var k = -Math.floor(total / paso) * paso; k <= total; k += paso) { var a = P(k, 0), b = P(0, k); g.globalAlpha = 0.5; g.beginPath(); g.moveTo(a[0] + .5, 0); g.lineTo(a[0] + .5, H); g.moveTo(0, b[1] + .5); g.lineTo(W, b[1] + .5); g.stroke(); g.globalAlpha = 1; if (k) { g.fillText(k, a[0] + 2, st.oy + 2); } }
    g.setLineDash([6, 5]); g.beginPath(); g.arc(st.ox, st.oy, total * st.sc, 0, 6.2832); g.stroke();
    if (rmin > 0.01) { g.beginPath(); g.arc(st.ox, st.oy, rmin * st.sc, 0, 6.2832); g.stroke(); } g.setLineDash([]);
    /* rastro */
    if (st.rastro && st.tray.length > 1) { g.strokeStyle = "#2f7de0"; g.lineWidth = 2; g.beginPath(); st.tray.forEach(function (p, i) { var q = P(p[0], p[1]); i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); }); g.stroke(); }
    /* objetivo */
    var o = P(st.obj[0], st.obj[1]); g.strokeStyle = st.alc ? "#2e9d57" : "#d9453b"; g.lineWidth = 2; g.beginPath(); g.arc(o[0], o[1], 9, 0, 6.2832); g.moveTo(o[0] - 14, o[1]); g.lineTo(o[0] + 14, o[1]); g.moveTo(o[0], o[1] - 14); g.lineTo(o[0], o[1] + 14); g.stroke();
    /* brazo */
    var pts = B.directa(L, st.rel.slice(0, st.n)).map(function (p) { return P(p[0], p[1]); });
    g.lineCap = "round"; g.lineJoin = "round";
    var col = ["#3a4a63", "#4a6fa5", "#6b94c9"];
    for (var i = 0; i < pts.length - 1; i++) { g.strokeStyle = col[i]; g.lineWidth = 12 - i * 2; g.beginPath(); g.moveTo(pts[i][0], pts[i][1]); g.lineTo(pts[i + 1][0], pts[i + 1][1]); g.stroke(); }
    g.fillStyle = tx; g.strokeStyle = css("--fondo", "#fff"); g.lineWidth = 2;
    pts.forEach(function (p, i) { g.beginPath(); g.arc(p[0], p[1], i === 0 ? 11 : 6, 0, 6.2832); g.fill(); g.stroke(); });
    var e = pts[pts.length - 1]; g.fillStyle = st.alc ? "#2e9d57" : "#d9453b"; g.beginPath(); g.arc(e[0], e[1], 5, 0, 6.2832); g.fill();
    var pe = B.directa(L, st.rel.slice(0, st.n))[st.n];
    if (st.tray.length === 0 || Math.hypot(st.tray[st.tray.length - 1][0] - pe[0], st.tray[st.tray.length - 1][1] - pe[1]) > 0.15) { st.tray.push(pe); if (st.tray.length > 260) st.tray.shift(); }
    /* lecturas */
    var abs = 0, linea2 = [];
    for (var j = 0; j < st.n; j++) { linea2.push("θ" + (j + 1) + " = " + fm(deg(wrap(st.rel[j])), 1) + "°"); abs += st.rel[j]; }
    $("b-ang").textContent = linea2.join("   ") + "   (orientación de la punta " + fm(deg(wrap(abs)), 1) + "°)";
    $("b-pos").textContent = "Punta: (" + fm(pe[0], 1) + ", " + fm(pe[1], 1) + ") cm · Objetivo: (" + fm(st.obj[0], 1) + ", " + fm(st.obj[1], 1) + ") cm · Alcance: " + fm(Math.hypot(pe[0], pe[1]), 1) + " de " + fm(total, 1) + " cm";
    var es = $("b-estado"); es.textContent = st.alc ? "Objetivo alcanzable." : (Math.hypot(st.obj[0], st.obj[1]) > total ? "Fuera del alcance: el brazo se estira hacia el objetivo." : "Dentro de la zona muerta central: el brazo no puede llegar tan cerca.");
    es.className = "bz-estado " + (st.alc ? "ok" : "mal");
    cv.setAttribute("aria-label", "Brazo robótico de " + st.n + " eslabones. Punta en " + fm(pe[0], 1) + ", " + fm(pe[1], 1) + " centímetros. " + es.textContent);
  }
  function bucle() { var m = paso(); dibuja(); st.raf = (m || st.auto) ? requestAnimationFrame(bucle) : 0; if (!m) st.raf = 0; }
  function pide() { if (!st.raf) st.raf = requestAnimationFrame(bucle); }
  function aMundo(ev) { var r = cv.getBoundingClientRect(); return [(ev.clientX - r.left - st.ox) / st.sc, -(ev.clientY - r.top - st.oy) / st.sc]; }
  function mueve(x, y) { st.obj = [Math.round(x * 100) / 100, Math.round(y * 100) / 100]; $("b-x").value = Math.round(st.obj[0]); $("b-y").value = Math.round(st.obj[1]); actualiza(); pide(); }
  var arrastra = false;
  cv.addEventListener("pointerdown", function (e) { arrastra = true; cv.setPointerCapture(e.pointerId); var w = aMundo(e); mueve(w[0], w[1]); e.preventDefault(); });
  cv.addEventListener("pointermove", function (e) { if (arrastra || (e.pointerType === "mouse" && $("b-sigue").checked)) { var w = aMundo(e); mueve(w[0], w[1]); } });
  cv.addEventListener("pointerup", function () { arrastra = false; }); cv.addEventListener("pointercancel", function () { arrastra = false; });
  cv.addEventListener("keydown", function (e) { var d = e.shiftKey ? 3 : 1, m = { ArrowLeft: [-d, 0], ArrowRight: [d, 0], ArrowUp: [0, d], ArrowDown: [0, -d] }[e.key]; if (m) { e.preventDefault(); mueve(st.obj[0] + m[0], st.obj[1] + m[1]); } });
  function lee() {
    st.n = +$("b-n").value; $L.forEach(function (s, i) { st.L[i] = +s.value; $("b-l" + (i + 1) + "-o").textContent = s.value; }); $("b-bl3").hidden = st.n < 3; $("b-codo-bl").hidden = st.n !== 2;
    st.codo = +$("b-codo").value; st.suave = $("b-suave").checked; st.rastro = $("b-rastro").checked; if (!st.rastro) st.tray = [];
    var tot = Ls().reduce(function (a, b) { return a + b; }, 0); $("b-x").min = $("b-y").min = -Math.ceil(tot); $("b-x").max = $("b-y").max = Math.ceil(tot);
    if (st.n === 3 && Math.abs(st.rel[2]) < 1e-9) st.rel[2] = 0.3;
    st.tray = []; actualiza(); pide();
  }
  ["b-n", "b-l1", "b-l2", "b-l3", "b-codo", "b-suave", "b-rastro"].forEach(function (i) { $(i).addEventListener("input", lee); });
  $("b-x").addEventListener("input", function () { mueve(+$("b-x").value, st.obj[1]); }); $("b-y").addEventListener("input", function () { mueve(st.obj[0], +$("b-y").value); });
  $("b-borra").addEventListener("click", function () { st.tray = []; pide(); });
  $("b-circulo").addEventListener("click", function () { var tot = Ls().reduce(function (a, b) { return a + b; }, 0), R = tot * 0.6, t0 = performance.now(); if (st.anim) { st.anim = 0; $("b-circulo").textContent = "Dibujar un círculo"; return; } st.anim = 1; $("b-circulo").textContent = "Detener círculo";
    (function f(t) { if (!st.anim) return; var a = (t - t0) / 3000 * 6.2832; mueve(R * Math.cos(a) , R * Math.sin(a)); requestAnimationFrame(f); })(t0); });
  window.addEventListener("resize", function () { dibuja(); });
  $("b-sigue").checked = false;
  lee(); window.__brazo = { st: st, lee: lee, mueve: mueve, dibuja: dibuja, paso: paso };
})();
