/* Juego de la vida: interfaz. Un dedo dibuja, dos dedos mueven y acercan; la rueda del mouse hace zoom. */
(function () {
  "use strict";
  var V = window.Vida, $ = function (id) { return document.getElementById(id); };
  var W = 200, H = 200;
  var M = new V.Mundo(W, H, "conway", true);
  var edad = new Uint8Array(W * H);
  var cv = $("cv"), ctx = cv.getContext("2d");
  var reducido = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  var vista = { cs: 9, cx: W / 2, cy: H / 2 };   /* cs: píxeles CSS por celda; (cx, cy): celda en el centro */
  var corre = false, vel = 12, acc = 0, sucio = true;
  var patId = "", giro = 0, mover = false, fantasma = null;
  var dpr = 1, cw = 0, ch = 0;

  /* ---------- Listas y textos ---------- */
  var sp = $("pat"), sr = $("regla");
  sp.innerHTML = '<option value="">Pincel (dibujar celdas)</option>' + Object.keys(V.PATRONES).map(function (k) { return '<option value="' + k + '">' + V.PATRONES[k].nombre + "</option>"; }).join("");
  sr.innerHTML = Object.keys(V.REGLAS).map(function (k) { return '<option value="' + k + '">' + V.REGLAS[k].nombre + "</option>"; }).join("");
  function textos() {
    $("n-pat").textContent = patId ? V.PATRONES[patId].nota + " Toca el tablero para ponerlo." : "";
    $("n-regla").textContent = V.REGLAS[M.reglaId].nota;
    $("b-rot").disabled = !patId;
    $("o-vel").textContent = vel + " pasos/s";
    $("o-zoom").textContent = (Math.round(vista.cs * 10) / 10).toLocaleString("es-CL") + " px por celda";
  }

  /* ---------- Tamaño y conversión de coordenadas ---------- */
  function ajusta() {
    var r = cv.getBoundingClientRect(); if (r.width < 2) return;
    dpr = Math.min(window.devicePixelRatio || 1, 2); cw = r.width; ch = r.height;
    var w = Math.round(cw * dpr), h = Math.round(ch * dpr);
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    sucio = true;
  }
  if (window.ResizeObserver) new ResizeObserver(ajusta).observe(cv); else window.addEventListener("resize", ajusta);
  function aCelda(px, py) { return [Math.floor(vista.cx + (px - cw / 2) / vista.cs), Math.floor(vista.cy + (py - ch / 2) / vista.cs)]; }
  function limita() {
    var mx = cw / vista.cs / 2, my = ch / vista.cs / 2;
    vista.cx = Math.max(-mx + 4, Math.min(W + mx - 4, vista.cx)); vista.cy = Math.max(-my + 4, Math.min(H + my - 4, vista.cy));
  }
  function zoomEn(px, py, factor) {
    var antes = [vista.cx + (px - cw / 2) / vista.cs, vista.cy + (py - ch / 2) / vista.cs];
    vista.cs = Math.max(2, Math.min(40, vista.cs * factor));
    vista.cx = antes[0] - (px - cw / 2) / vista.cs; vista.cy = antes[1] - (py - ch / 2) / vista.cs;
    limita(); $("zoom").value = String(Math.round(Math.log(vista.cs / 2) / Math.log(20) * 100)); textos(); sucio = true;
  }

  /* ---------- Dibujo ---------- */
  var BUCKETS = ["#eaffff", "#63e6ff", "#3a9bff", "#8a6bff"];
  function cubo(e) { return e <= 1 ? 0 : e <= 4 ? 1 : e <= 24 ? 2 : 3; }
  function dibuja() {
    if (!cw) return;
    var k = dpr, cs = vista.cs * k, ox = (cw / 2 - vista.cx * vista.cs) * k, oy = (ch / 2 - vista.cy * vista.cs) * k;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = "#04060e"; ctx.fillRect(0, 0, cv.width, cv.height);
    ctx.fillStyle = "#0a1022"; ctx.fillRect(ox, oy, W * cs, H * cs);
    var x0 = Math.max(0, Math.floor(vista.cx - cw / 2 / vista.cs)), x1 = Math.min(W - 1, Math.ceil(vista.cx + cw / 2 / vista.cs));
    var y0 = Math.max(0, Math.floor(vista.cy - ch / 2 / vista.cs)), y1 = Math.min(H - 1, Math.ceil(vista.cy + ch / 2 / vista.cs));
    if (vista.cs >= 7) {
      ctx.strokeStyle = "rgba(120,150,220,.10)"; ctx.lineWidth = 1; ctx.beginPath();
      for (var gx = x0; gx <= x1 + 1; gx++) { var sx = Math.round(ox + gx * cs) + .5; ctx.moveTo(sx, Math.max(0, oy)); ctx.lineTo(sx, Math.min(cv.height, oy + H * cs)); }
      for (var gy = y0; gy <= y1 + 1; gy++) { var sy = Math.round(oy + gy * cs) + .5; ctx.moveTo(Math.max(0, ox), sy); ctx.lineTo(Math.min(cv.width, ox + W * cs), sy); }
      ctx.stroke();
    }
    var hueco = vista.cs >= 6 ? Math.max(1, Math.round(k)) : 0, a = M.a, vis = 0;
    for (var b = 0; b < 4; b++) {
      ctx.fillStyle = BUCKETS[b];
      for (var y = y0; y <= y1; y++) {
        var f = y * W, py = oy + y * cs;
        for (var x = x0; x <= x1; x++) {
          if (a[f + x] && cubo(edad[f + x]) === b) {
            ctx.fillRect(ox + x * cs, py, cs - hueco, cs - hueco); vis++;
          }
        }
      }
    }
    $("i-vis").textContent = vis.toLocaleString("es-CL");
    if (fantasma && patId) {
      var cs2 = V.gira(V.celdas(V.PATRONES[patId].txt), giro), bb = V.caja(cs2), gx0 = fantasma[0] - Math.floor(bb.w / 2), gy0 = fantasma[1] - Math.floor(bb.h / 2);
      ctx.fillStyle = "rgba(255,138,71,.65)";
      cs2.forEach(function (p) { ctx.fillRect(ox + (gx0 + p[0]) * cs, oy + (gy0 + p[1]) * cs, cs - hueco, cs - hueco); });
      ctx.strokeStyle = "rgba(255,138,71,.9)"; ctx.lineWidth = Math.max(1, k); ctx.strokeRect(ox + gx0 * cs, oy + gy0 * cs, bb.w * cs, bb.h * cs);
    }
    ctx.strokeStyle = "rgba(150,180,255,.45)"; ctx.lineWidth = Math.max(1, k); ctx.strokeRect(ox, oy, W * cs, H * cs);
    sucio = false;
  }
  function info() { $("i-gen").textContent = M.gen.toLocaleString("es-CL"); $("i-pob").textContent = M.pob.toLocaleString("es-CL"); }

  /* ---------- Simulación ---------- */
  function paso() {
    M.paso();
    var a = M.a, n = a.length; for (var i = 0; i < n; i++) edad[i] = a[i] ? (edad[i] < 255 ? edad[i] + 1 : 255) : 0;
    sucio = true;
  }
  function pon(play) { corre = play; $("b-play").textContent = play ? "Pausa" : "Reproducir"; acc = 0; }
  function limpia() { M.limpia(); edad.fill(0); sucio = true; info(); }
  function estampa(px, py) {
    var cs = V.gira(V.celdas(V.PATRONES[patId].txt), giro), bb = V.caja(cs), c = aCelda(px, py);
    var x0 = c[0] - Math.floor(bb.w / 2), y0 = c[1] - Math.floor(bb.h / 2);
    cs.forEach(function (p) { var x = x0 + p[0], y = y0 + p[1]; if (x >= 0 && y >= 0 && x < W && y < H) edad[y * W + x] = 1; });
    M.estampa(cs, x0, y0); sucio = true; info();
  }
  function aleatorio() {
    limpia();
    var x0 = Math.max(0, Math.floor(vista.cx - cw / 2 / vista.cs)), x1 = Math.min(W - 1, Math.ceil(vista.cx + cw / 2 / vista.cs));
    var y0 = Math.max(0, Math.floor(vista.cy - ch / 2 / vista.cs)), y1 = Math.min(H - 1, Math.ceil(vista.cy + ch / 2 / vista.cs));
    for (var y = y0; y <= y1; y++) for (var x = x0; x <= x1; x++) if (Math.random() < 0.3) { M.a[y * W + x] = 1; edad[y * W + x] = 1; }
    M.cuenta(); sucio = true; info();
  }

  /* ---------- Punteros: dibujar, estampar, mover y pellizcar ---------- */
  var punt = {}, pintando = null, ult = null, movio = false, pellizco = null;
  function pos(e) { var r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
  function linea(a, b, v) {
    var dx = Math.abs(b[0] - a[0]), dy = Math.abs(b[1] - a[1]), sx = a[0] < b[0] ? 1 : -1, sy = a[1] < b[1] ? 1 : -1, er = dx - dy, x = a[0], y = a[1];
    for (var n = 0; n < 2000; n++) {
      if (x >= 0 && y >= 0 && x < W && y < H) { M.a[y * W + x] = v; edad[y * W + x] = v ? 1 : 0; }
      if (x === b[0] && y === b[1]) break;
      var e2 = 2 * er; if (e2 > -dy) { er -= dy; x += sx; } if (e2 < dx) { er += dx; y += sy; }
    }
  }
  function nPunt() { return Object.keys(punt).length; }
  cv.addEventListener("pointerdown", function (e) {
    cv.focus({ preventScroll: true }); try { cv.setPointerCapture(e.pointerId); } catch (x) { /* nada */ }
    punt[e.pointerId] = pos(e);
    if (nPunt() === 2) {
      var ks = Object.keys(punt), p1 = punt[ks[0]], p2 = punt[ks[1]];
      pellizco = { d: Math.hypot(p1[0] - p2[0], p1[1] - p2[1]), m: [(p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2] }; pintando = null; movio = true; return;
    }
    if (nPunt() > 2) return;
    movio = false; var p = punt[e.pointerId], c = aCelda(p[0], p[1]);
    if (mover || e.button === 1 || e.button === 2) { pintando = null; return; }
    if (patId) { fantasma = c; sucio = true; return; }
    if (c[0] >= 0 && c[1] >= 0 && c[0] < W && c[1] < H) {
      var nuevo = M.a[c[1] * W + c[0]] ? 0 : 1; pintando = nuevo; ult = c; linea(c, c, nuevo); M.cuenta(); sucio = true; info();
    }
  });
  cv.addEventListener("pointermove", function (e) {
    var p = pos(e);
    if (!punt[e.pointerId]) { if (patId && e.pointerType === "mouse") { fantasma = aCelda(p[0], p[1]); sucio = true; } return; }
    var prev = punt[e.pointerId]; punt[e.pointerId] = p;
    if (nPunt() === 2 && pellizco) {
      var ks = Object.keys(punt), p1 = punt[ks[0]], p2 = punt[ks[1]], d = Math.hypot(p1[0] - p2[0], p1[1] - p2[1]), m = [(p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2];
      vista.cx -= (m[0] - pellizco.m[0]) / vista.cs; vista.cy -= (m[1] - pellizco.m[1]) / vista.cs;
      if (pellizco.d > 8 && d > 8) zoomEn(m[0], m[1], d / pellizco.d);
      limita(); pellizco = { d: d, m: m }; sucio = true; return;
    }
    if (nPunt() !== 1) return;
    if (Math.hypot(p[0] - prev[0], p[1] - prev[1]) > 0.5) movio = movio || (mover || e.buttons === 4 || e.buttons === 2);
    if (mover || e.buttons === 4 || e.buttons === 2) { vista.cx -= (p[0] - prev[0]) / vista.cs; vista.cy -= (p[1] - prev[1]) / vista.cs; limita(); sucio = true; return; }
    var c = aCelda(p[0], p[1]);
    if (patId) { fantasma = c; sucio = true; return; }
    if (pintando !== null && ult && (c[0] !== ult[0] || c[1] !== ult[1])) { linea(ult, c, pintando); ult = c; M.cuenta(); sucio = true; info(); }
  });
  function suelta(e) {
    var p = punt[e.pointerId]; delete punt[e.pointerId];
    if (nPunt() < 2) pellizco = null;
    if (p && patId && !movio && !mover && nPunt() === 0 && e.type === "pointerup" && e.button !== 1 && e.button !== 2) { estampa(p[0], p[1]); }
    if (nPunt() === 0) { pintando = null; ult = null; if (e.pointerType !== "mouse") { fantasma = null; sucio = true; } }
  }
  cv.addEventListener("pointerup", suelta); cv.addEventListener("pointercancel", suelta);
  cv.addEventListener("pointerleave", function (e) { if (e.pointerType === "mouse" && !punt[e.pointerId]) { fantasma = null; sucio = true; } });
  cv.addEventListener("contextmenu", function (e) { e.preventDefault(); });
  cv.addEventListener("wheel", function (e) { e.preventDefault(); var p = pos(e); zoomEn(p[0], p[1], Math.exp(-e.deltaY * (e.deltaMode ? 0.05 : 0.0015))); }, { passive: false });
  cv.addEventListener("keydown", function (e) {
    var k = e.key, d = 4 / Math.max(1, vista.cs / 8);
    if (k === " ") { pon(!corre); }
    else if (k === "s" || k === "S") { paso(); info(); }
    else if (k === "ArrowLeft") vista.cx -= d; else if (k === "ArrowRight") vista.cx += d;
    else if (k === "ArrowUp") vista.cy -= d; else if (k === "ArrowDown") vista.cy += d;
    else if (k === "+" || k === "=") zoomEn(cw / 2, ch / 2, 1.25); else if (k === "-" || k === "_") zoomEn(cw / 2, ch / 2, 0.8);
    else return;
    e.preventDefault(); limita(); sucio = true;
  });

  /* ---------- Controles ---------- */
  $("b-play").addEventListener("click", function () { pon(!corre); });
  $("b-step").addEventListener("click", function () { pon(false); paso(); info(); });
  $("b-rand").addEventListener("click", aleatorio);
  $("b-clear").addEventListener("click", limpia);
  $("vel").addEventListener("input", function () { vel = +$("vel").value; textos(); });
  sp.addEventListener("change", function () { patId = sp.value; giro = 0; fantasma = null; textos(); sucio = true; });
  $("b-rot").addEventListener("click", function () { giro = (giro + 1) % 4; sucio = true; });
  $("b-move").addEventListener("click", function () { mover = !mover; $("b-move").setAttribute("aria-pressed", String(mover)); cv.style.cursor = mover ? "grab" : ""; });
  $("zoom").addEventListener("input", function () { var cs = 2 * Math.pow(20, +$("zoom").value / 100); zoomEn(cw / 2, ch / 2, cs / vista.cs); });
  sr.addEventListener("change", function () { M.fijaRegla(sr.value); textos(); });
  $("toro").addEventListener("change", function () { M.toro = $("toro").checked; });

  /* ---------- Bucle ---------- */
  var t0 = 0;
  function bucle(t) {
    var dt = Math.min(0.1, (t - t0) / 1000 || 0); t0 = t;
    if (corre) {
      acc += dt * vel; var n = Math.min(8, Math.floor(acc)); acc -= Math.floor(acc);
      for (var i = 0; i < n; i++) paso();
      if (n) info();
    }
    if (sucio && !document.hidden) dibuja();
    requestAnimationFrame(bucle);
  }

  /* ---------- Inicio: una bellota en el centro ---------- */
  var csI = V.celdas(V.PATRONES.bellota.txt), bbI = V.caja(csI), xI = W / 2 - Math.floor(bbI.w / 2), yI = H / 2 - Math.floor(bbI.h / 2);
  M.estampa(csI, xI, yI); csI.forEach(function (p) { edad[(yI + p[1]) * W + xI + p[0]] = 1; });
  $("zoom").value = String(Math.round(Math.log(vista.cs / 2) / Math.log(20) * 100));
  textos(); info(); ajusta(); pon(!reducido);
  requestAnimationFrame(bucle);
  window.__vida = { M: M, vista: vista, paso: function (n) { for (var i = 0; i < (n || 1); i++) paso(); info(); sucio = true; }, pon: pon, dibuja: function () { ajusta(); dibuja(); }, estampa: function (id, x, y) { patId = id; giro = 0; estampa(x, y); }, estampaMundo: function (id, x0, y0) { var cs = V.celdas(V.PATRONES[id].txt); cs.forEach(function (p) { edad[(y0 + p[1]) * W + x0 + p[0]] = 1; }); M.estampa(cs, x0, y0); sucio = true; info(); }, limpia: limpia, get corre() { return corre; } };
})();
