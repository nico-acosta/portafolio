/* Bandadas: interfaz y dibujo. El modelo está en motor.js */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var cv = $("cv"), ctx = cv.getContext("2d");
  var reducido = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var cw = 0, ch = 0, dpr = 1;
  var chico = window.innerWidth < 640;
  var B = new window.Boids.Bandada(chico ? 220 : 350, 700, 440);
  var corre = !reducido, pulsando = false;

  var CAMPOS = [["coh", "coh", 2], ["sep", "sep", 2], ["ali", "ali", 2], ["rui", "ruido", 2], ["vis", "vision", 0], ["vmax", "vmax", 0]];
  function lee() {
    CAMPOS.forEach(function (c) { B.p[c[1]] = +$(c[0]).value; var o = $("o-" + c[0]); o.textContent = (+$(c[0]).value).toLocaleString("es-CL", { maximumFractionDigits: c[2] }) + (c[0] === "vis" ? " px" : c[0] === "vmax" ? " px/s" : ""); });
    var n = +$("n").value; B.pon(n); $("o-n").textContent = String(n);
    B.p.envuelve = $("borde").value === "1";
  }
  function ajusta() {
    var r = cv.getBoundingClientRect(); if (r.width < 2) return;
    dpr = Math.min(window.devicePixelRatio || 1, 2); cw = r.width; ch = r.height;
    var w = Math.round(cw * dpr), h = Math.round(ch * dpr);
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; ctx.fillStyle = "#050710"; ctx.fillRect(0, 0, w, h); }
    B.tamano(cw, ch);
  }
  if (window.ResizeObserver) new ResizeObserver(ajusta).observe(cv); else window.addEventListener("resize", ajusta);

  var PRE = {
    bandada: { coh: 1, sep: 1.4, ali: 1, rui: 0.4, vis: 55, vmax: 180, n: chico ? 220 : 350 },
    cardumen: { coh: 1.8, sep: 1, ali: 1.6, rui: 0.2, vis: 75, vmax: 150, n: chico ? 500 : 800 },
    moscas: { coh: 0.5, sep: 1.2, ali: 0.05, rui: 0.8, vis: 40, vmax: 140, n: chico ? 150 : 250 }
  };
  document.querySelector("[aria-label='Ajustes preparados']").addEventListener("click", function (e) {
    var k = e.target.getAttribute && e.target.getAttribute("data-pre"); if (!k) return;
    var p = PRE[k]; Object.keys(p).forEach(function (id) { $(id).value = p[id]; }); lee();
  });
  ["coh", "sep", "ali", "rui", "vis", "vmax", "n"].forEach(function (id) { $(id).addEventListener("input", lee); });
  $("borde").addEventListener("change", lee);
  $("b-play").addEventListener("click", function () { corre = !corre; $("b-play").textContent = corre ? "Pausa" : "Reproducir"; });
  $("b-reset").addEventListener("click", function () { B.reinicia(); ctx.fillStyle = "#050710"; ctx.fillRect(0, 0, cv.width, cv.height); });
  cv.addEventListener("keydown", function (e) { if (e.key === " ") { e.preventDefault(); $("b-play").click(); } });

  /* ---------- Puntero ---------- */
  function actualiza(e) {
    var r = cv.getBoundingClientRect(); B.punt = { x: e.clientX - r.left, y: e.clientY - r.top, modo: +$("modo").value, r: Math.max(70, Math.min(150, cw * 0.18)) };
  }
  cv.addEventListener("pointerdown", function (e) { cv.focus({ preventScroll: true }); try { cv.setPointerCapture(e.pointerId); } catch (x) { /* nada */ } pulsando = true; actualiza(e); });
  cv.addEventListener("pointermove", function (e) { if (pulsando) actualiza(e); });
  function suelta() { pulsando = false; B.punt = null; }
  cv.addEventListener("pointerup", suelta); cv.addEventListener("pointercancel", suelta);

  /* ---------- Dibujo ---------- */
  var NB = 16, cubos = [], cuenta = new Int32Array(NB), cols = [];
  for (var b = 0; b < NB; b++) { cubos.push(new Uint16Array(window.Boids.MAX)); cols.push("hsl(" + Math.round(b / NB * 360) + ",90%,62%)"); }
  function dibuja() {
    var k = dpr, n = B.n, x = B.x, y = B.y, vx = B.vx, vy = B.vy, i, s = n > 900 ? 5.5 : n > 400 ? 7 : 8.5;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = $("estelas").checked ? "rgba(5,7,16,0.2)" : "#050710"; ctx.fillRect(0, 0, cv.width, cv.height);
    ctx.setTransform(k, 0, 0, k, 0, 0);
    cuenta.fill(0);
    for (i = 0; i < n; i++) { var a = Math.atan2(vy[i], vx[i]); var q = Math.floor((a / 6.2832 + 0.5) * NB) % NB; cubos[q][cuenta[q]++] = i; }
    for (var c = 0; c < NB; c++) {
      if (!cuenta[c]) continue;
      ctx.beginPath();
      for (var m = 0; m < cuenta[c]; m++) {
        i = cubos[c][m]; var sp = Math.hypot(vx[i], vy[i]) || 1, ux = vx[i] / sp, uy = vy[i] / sp;
        ctx.moveTo(x[i] + ux * s * 1.1, y[i] + uy * s * 1.1);
        ctx.lineTo(x[i] - ux * s * 0.8 - uy * s * 0.5, y[i] - uy * s * 0.8 + ux * s * 0.5);
        ctx.lineTo(x[i] - ux * s * 0.8 + uy * s * 0.5, y[i] - uy * s * 0.8 - ux * s * 0.5);
        ctx.closePath();
      }
      ctx.fillStyle = cols[c]; ctx.fill();
    }
    if (B.punt) {
      ctx.beginPath(); ctx.arc(B.punt.x, B.punt.y, B.punt.r, 0, 6.2832); ctx.setLineDash([6, 6]);
      ctx.strokeStyle = B.punt.modo > 0 ? "rgba(120,255,170,.8)" : "rgba(255,120,90,.85)"; ctx.lineWidth = 1.5; ctx.stroke(); ctx.setLineDash([]);
    }
  }

  var t0 = 0, acumFps = 0, cuadros = 0, tInfo = 0;
  function bucle(t) {
    var dt = Math.min(0.033, (t - t0) / 1000 || 0.016); t0 = t;
    if (!document.hidden && cw) {
      if (corre) B.paso(dt);
      dibuja();
      acumFps += dt; cuadros++;
      if (t - tInfo > 400) {
        tInfo = t; $("i-n").textContent = String(B.n); $("i-vec").textContent = B.vecinos.toLocaleString("es-CL", { maximumFractionDigits: 1 });
        $("i-ord").textContent = B.orden_global().toLocaleString("es-CL", { maximumFractionDigits: 2, minimumFractionDigits: 2 });
        $("i-fps").textContent = String(Math.round(cuadros / Math.max(acumFps, 0.001))); acumFps = 0; cuadros = 0;
      }
    }
    requestAnimationFrame(bucle);
  }
  if (chico) { $("n").value = 220; }
  ajusta(); lee();
  if (reducido) { $("b-play").textContent = "Reproducir"; B.paso(0.016); }
  requestAnimationFrame(bucle);
  window.__bo = { B: B, pasos: function (n) { for (var i = 0; i < n; i++) B.paso(1 / 60); dibuja(); }, dibuja: dibuja, lee: lee, get corre() { return corre; } };
})();
