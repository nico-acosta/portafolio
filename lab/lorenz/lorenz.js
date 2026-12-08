(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var cv = $("lz"), ctx = cv.getContext("2d"), dv = $("dv"), dctx = dv.getContext("2d");
  var W = cv.width, H = cv.height;
  var COLORES = ["#00f0ff", "#ff2e88", "#ffe14d", "#39ff88", "#b36bff", "#ff7b2e", "#4d8dff", "#ff5c5c", "#7dffd9", "#ffb3f0", "#c8ff4d", "#ffffff"];
  var MAXN = 12, MAXL = 4000, DT = 0.005;

  var P = { s: 10, r: 28, b: 8 / 3 };
  var cam = { yaw: 0.6, pitch: 0.3, zoom: 1 };
  var estado = [], hist = [], t = 0, pausa = false, acc = 0, ultimo = 0, trailLen = 1500, nTray = 4;

  function nueva(i, eps) { return { x: 1 + i * eps, y: 1, z: 1, buf: new Float32Array(MAXL * 3), cab: 0, n: 0 }; }
  function reiniciar() {
    var eps = Math.pow(10, +$("e").value);
    estado = []; for (var i = 0; i < MAXN; i++) estado.push(nueva(i, eps));
    hist = []; t = 0; acc = 0;
  }

  // ---------- Física (RK4) ----------
  function f(x, y, z, out) { out[0] = P.s * (y - x); out[1] = x * (P.r - z) - y; out[2] = x * y - P.b * z; }
  var k1 = [0, 0, 0], k2 = [0, 0, 0], k3 = [0, 0, 0], k4 = [0, 0, 0];
  function paso(e) {
    var x = e.x, y = e.y, z = e.z, h = DT;
    f(x, y, z, k1); f(x + h / 2 * k1[0], y + h / 2 * k1[1], z + h / 2 * k1[2], k2);
    f(x + h / 2 * k2[0], y + h / 2 * k2[1], z + h / 2 * k2[2], k3); f(x + h * k3[0], y + h * k3[1], z + h * k3[2], k4);
    e.x = x + h / 6 * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]);
    e.y = y + h / 6 * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]);
    e.z = z + h / 6 * (k1[2] + 2 * k2[2] + 2 * k3[2] + k4[2]);
    var o = e.cab * 3; e.buf[o] = e.x; e.buf[o + 1] = e.y; e.buf[o + 2] = e.z;
    e.cab = (e.cab + 1) % MAXL; if (e.n < MAXL) e.n++;
  }
  function avanzar(pasos) {
    for (var s = 0; s < pasos; s++) {
      for (var i = 0; i < nTray; i++) paso(estado[i]);
      t += DT;
      if (nTray > 1 && s % 4 === 0) {
        var a = estado[0], b = estado[1], d = Math.sqrt((a.x - b.x) * (a.x - b.x) + (a.y - b.y) * (a.y - b.y) + (a.z - b.z) * (a.z - b.z));
        hist.push(Math.log10(Math.max(d, 1e-12))); if (hist.length > 900) hist.shift();
      }
    }
  }

  // ---------- Proyección ----------
  function radio() { return 0.55 * P.r + 12; }
  var cs, sn, cp, sp, K, D, ZC;
  function preparar() {
    var R = radio(); cs = Math.cos(cam.yaw); sn = Math.sin(cam.yaw); cp = Math.cos(cam.pitch); sp = Math.sin(cam.pitch);
    K = 0.6 * H / R * cam.zoom; D = 3.2 * R; ZC = P.r - 1;
  }
  var pr = { x: 0, y: 0, p: 1 };
  function proy(x, y, z) {
    var Z = z - ZC, x1 = x * cs - y * sn, y1 = x * sn + y * cs;
    var yy = y1 * cp - Z * sp, zz = y1 * sp + Z * cp, p = D / (D + yy);
    pr.x = W / 2 + x1 * K * p; pr.y = H / 2 - zz * K * p; pr.p = p;
  }

  // ---------- Dibujo ----------
  var CHUNKS = 18;
  function dibujar() {
    preparar();
    ctx.globalCompositeOperation = "source-over"; ctx.fillStyle = "#05060f"; ctx.fillRect(0, 0, W, H);
    // plano de referencia
    ctx.strokeStyle = "rgba(60,90,200,.14)"; ctx.lineWidth = 1; ctx.beginPath();
    var R = radio();
    for (var g = -2; g <= 2; g++) {
      var a = g * R / 2;
      proy(a, -R, 0 - ZC + ZC); var ax = pr.x, ay = pr.y; proy(a, R, 0); ctx.moveTo(ax, ay); ctx.lineTo(pr.x, pr.y);
      proy(-R, a, 0); ax = pr.x; ay = pr.y; proy(R, a, 0); ctx.moveTo(ax, ay); ctx.lineTo(pr.x, pr.y);
    }
    ctx.stroke();
    // puntos de equilibrio
    if ($("eq").checked) {
      var pts = [[0, 0, 0]];
      if (P.r > 1) { var c = Math.sqrt(P.b * (P.r - 1)); pts.push([c, c, P.r - 1], [-c, -c, P.r - 1]); }
      ctx.strokeStyle = "rgba(255,255,255,.45)"; ctx.lineWidth = 1.5;
      pts.forEach(function (q) { proy(q[0], q[1], q[2]); ctx.beginPath(); ctx.arc(pr.x, pr.y, 6 * pr.p, 0, 6.2832); ctx.stroke(); });
    }
    // estelas
    ctx.globalCompositeOperation = "lighter"; ctx.lineCap = "round"; ctx.lineJoin = "round";
    for (var i = 0; i < nTray; i++) {
      var e = estado[i], n = Math.min(e.n, trailLen), col = COLORES[i];
      if (n < 2) continue;
      var por = Math.max(1, Math.ceil(n / CHUNKS / 2)); // puntos por tramo (se cubre toda la estela)
      var tramo = Math.ceil(n / CHUNKS);
      var idx = (e.cab - n + MAXL * 2) % MAXL;
      var kk = 0;
      while (kk < n - 1) {
        var fin = Math.min(n - 1, kk + tramo), al = Math.pow(fin / n, 1.8);
        ctx.beginPath();
        for (var m = kk; m <= fin; m++) {
          var o = ((idx + m) % MAXL) * 3; proy(e.buf[o], e.buf[o + 1], e.buf[o + 2]);
          if (m === kk) ctx.moveTo(pr.x, pr.y); else ctx.lineTo(pr.x, pr.y);
        }
        ctx.globalAlpha = al * .28; ctx.strokeStyle = col; ctx.lineWidth = 4.5; ctx.stroke();
        ctx.globalAlpha = al * .95; ctx.lineWidth = 1.4; ctx.stroke();
        kk = fin;
      }
      ctx.globalAlpha = 1; proy(e.x, e.y, e.z);
      ctx.fillStyle = "#fff"; ctx.shadowColor = col; ctx.shadowBlur = 16; ctx.beginPath(); ctx.arc(pr.x, pr.y, 3.2 * pr.p + 1, 0, 6.2832); ctx.fill(); ctx.shadowBlur = 0;
    }
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";
  }
  function dibujarDiv() {
    var w = dv.width, h = dv.height, lo = -8, hi = 2;
    dctx.fillStyle = "#05060f"; dctx.fillRect(0, 0, w, h);
    dctx.font = "13px 'IBM Plex Sans','Segoe UI',sans-serif"; dctx.fillStyle = "rgba(200,220,255,.55)"; dctx.strokeStyle = "rgba(60,90,200,.25)"; dctx.lineWidth = 1;
    [-6, -4, -2, 0, 2].forEach(function (v) { var y = h - (v - lo) / (hi - lo) * h; dctx.beginPath(); dctx.moveTo(34, y); dctx.lineTo(w, y); dctx.stroke(); dctx.fillText("10^" + v, 2, y + 4); });
    if (hist.length < 2) { $("dist").textContent = "—"; return; }
    dctx.strokeStyle = "#00f0ff"; dctx.shadowColor = "#00f0ff"; dctx.shadowBlur = 8; dctx.lineWidth = 2; dctx.beginPath();
    for (var i = 0; i < hist.length; i++) {
      var x = 34 + i / 900 * (w - 34), y = h - (Math.min(hi, Math.max(lo, hist[i])) - lo) / (hi - lo) * h;
      if (i) dctx.lineTo(x, y); else dctx.moveTo(x, y);
    }
    dctx.stroke(); dctx.shadowBlur = 0;
    var d = Math.pow(10, hist[hist.length - 1]); $("dist").textContent = d < 0.01 ? d.toExponential(1) : d.toFixed(2);
  }

  // ---------- Interacción ----------
  var punteros = {}, prevD = 0;
  function pos(e) { var r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
  cv.addEventListener("pointerdown", function (e) { cv.setPointerCapture(e.pointerId); punteros[e.pointerId] = pos(e); prevD = 0; $("giro").checked = false; });
  cv.addEventListener("pointermove", function (e) {
    if (!punteros[e.pointerId]) return;
    var p = pos(e), a = punteros[e.pointerId], ids = Object.keys(punteros); punteros[e.pointerId] = p;
    if (ids.length === 1) { cam.yaw += (p.x - a.x) * 0.008; cam.pitch = Math.max(-1.5, Math.min(1.5, cam.pitch + (p.y - a.y) * 0.008)); }
    else { var q = punteros[ids[0]], r = punteros[ids[1]], d = Math.hypot(q.x - r.x, q.y - r.y); if (prevD) cam.zoom = Math.max(.4, Math.min(6, cam.zoom * d / prevD)); prevD = d; }
  });
  function soltar(e) { delete punteros[e.pointerId]; prevD = 0; }
  cv.addEventListener("pointerup", soltar); cv.addEventListener("pointercancel", soltar);
  cv.addEventListener("wheel", function (e) { e.preventDefault(); cam.zoom = Math.max(.4, Math.min(6, cam.zoom * Math.pow(1.0015, -e.deltaY))); }, { passive: false });

  var PRESETS = { clasico: [10, 28, 8 / 3], fijo: [10, 14, 8 / 3], periodico: [10, 100, 8 / 3] };
  function etiquetas() {
    $("o-s").textContent = (+$("s").value).toFixed(1); $("o-r").textContent = (+$("r").value).toFixed(1); $("o-b").textContent = (+$("b").value).toFixed(2);
    $("o-n").textContent = $("n").value; $("o-e").textContent = "10^" + (+$("e").value).toFixed(1); $("o-l").textContent = $("l").value; $("o-v").textContent = "x" + $("v").value;
  }
  function leer() { P.s = +$("s").value; P.r = +$("r").value; P.b = +$("b").value; nTray = +$("n").value; trailLen = +$("l").value; }
  ["s", "r", "b", "n", "l", "v"].forEach(function (k) { $(k).addEventListener("input", function () { leer(); etiquetas(); }); });
  $("e").addEventListener("input", function () { etiquetas(); reiniciar(); });
  $("preset").addEventListener("change", function () {
    var p = PRESETS[this.value]; $("s").value = p[0]; $("r").value = p[1]; $("b").value = p[2].toFixed(3); leer(); etiquetas(); reiniciar();
  });
  ["s", "r", "b"].forEach(function (k) { $(k).addEventListener("change", reiniciar); });
  $("b-reset").addEventListener("click", reiniciar);
  $("b-pausa").addEventListener("click", function () { pausa = !pausa; this.textContent = pausa ? "Seguir" : "Pausa"; });

  function bucle(ts) {
    if (!ultimo) ultimo = ts;
    var dt = Math.min(.05, (ts - ultimo) / 1000); ultimo = ts;
    if (!pausa) { acc += dt * 1.2 * +$("v").value; var n = Math.min(250, Math.floor(acc / DT)); acc -= n * DT; avanzar(n); }
    if ($("giro").checked) cam.yaw += dt * 0.25;
    dibujar(); dibujarDiv(); requestAnimationFrame(bucle);
  }
  leer(); etiquetas(); reiniciar(); requestAnimationFrame(bucle);
  window.__lz = { avanzar: avanzar };
})();
