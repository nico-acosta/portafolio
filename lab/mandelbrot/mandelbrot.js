(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var cv = $("fr"), ctx = cv.getContext("2d");
  var W = cv.width, H = cv.height;
  var LUT_N = 1024;

  // ---------- Paletas ----------
  var PALETAS = {
    neon:  [[5, 6, 30], [20, 40, 160], [0, 240, 255], [255, 255, 255], [255, 46, 136], [120, 30, 200], [5, 6, 30]],
    fuego: [[10, 0, 0], [120, 10, 0], [255, 90, 0], [255, 220, 80], [255, 255, 255], [160, 30, 0], [10, 0, 0]],
    hielo: [[0, 5, 20], [10, 60, 140], [90, 200, 240], [240, 250, 255], [60, 120, 200], [0, 5, 20]],
    gris:  [[10, 10, 12], [90, 100, 110], [235, 240, 245], [90, 100, 110], [10, 10, 12]]
  };
  var lut = new Uint32Array(LUT_N);
  function armarPaleta(nombre) {
    var p = PALETAS[nombre], seg = p.length - 1;
    for (var i = 0; i < LUT_N; i++) {
      var t = i / LUT_N * seg, k = Math.min(seg - 1, Math.floor(t)), f = t - k;
      var a = p[k], b = p[k + 1];
      var r = a[0] + (b[0] - a[0]) * f, g = a[1] + (b[1] - a[1]) * f, bl = a[2] + (b[2] - a[2]) * f;
      lut[i] = (255 << 24) | ((bl | 0) << 16) | ((g | 0) << 8) | (r | 0);
    }
  }

  // ---------- Estado ----------
  var julia = false, cJ = { r: -0.8, i: 0.156 };
  var view = { cx: -0.5, cy: 0, w: 3.5 };
  var W0 = 3.5, hover = { r: -0.5, i: 0 };
  function vistaInicial() { return julia ? { cx: 0, cy: 0, w: 3.2 } : { cx: -0.5, cy: 0, w: 3.5 }; }
  var LUGARES = {
    caballito: { cx: -0.743643887037151, cy: 0.131825904205330, w: 0.004 },
    espiral:   { cx: -0.7453, cy: 0.1127, w: 0.0065 },
    antena:    { cx: -1.768778833, cy: -0.001738996, w: 0.0012 }
  };

  function iteraciones() {
    if ($("auto").checked) {
      var z = Math.max(0, Math.log2(W0 / view.w));
      var n = Math.round((120 + 55 * z) / 10) * 10;
      $("it").value = Math.min(3000, Math.max(50, n));
    }
    $("o-it").textContent = $("it").value;
    return +$("it").value;
  }

  // ---------- Cálculo ----------
  function pintar(buf, bw, bh, fila0, fila1, v, maxIt, jul, cr0, ci0) {
    var dx = v.w / bw, xi = v.cx - v.w / 2, yi = v.cy + (v.w * bh / bw) / 2;
    for (var y = fila0; y < fila1; y++) {
      var im = yi - (y + .5) * dx, o = y * bw;
      for (var x = 0; x < bw; x++) {
        var re = xi + (x + .5) * dx, zr, zi, cr, ci;
        if (jul) { zr = re; zi = im; cr = cr0; ci = ci0; }
        else {
          zr = 0; zi = 0; cr = re; ci = im;
          var q = (re - .25) * (re - .25) + im * im;                    // cardioide y bulbo principal
          if (q * (q + (re - .25)) <= .25 * im * im || (re + 1) * (re + 1) + im * im <= .0625) { buf[o + x] = 0xff000000; continue; }
        }
        var n = 0, zr2 = zr * zr, zi2 = zi * zi;
        while (n < maxIt && zr2 + zi2 <= 256) { zi = 2 * zr * zi + ci; zr = zr2 - zi2 + cr; zr2 = zr * zr; zi2 = zi * zi; n++; }
        if (n >= maxIt) buf[o + x] = 0xff000000;
        else {
          var nu = n + 1 - Math.log(Math.log(zr2 + zi2) / 2) / Math.LN2;
          buf[o + x] = lut[((nu * 22) | 0) & (LUT_N - 1)];
        }
      }
    }
  }

  // vista previa (baja resolución) y render completo por tandas
  var PW = 192, PH = 120;
  var pvCv = document.createElement("canvas"); pvCv.width = PW; pvCv.height = PH;
  var pvCtx = pvCv.getContext("2d"), pvImg = pvCtx.createImageData(PW, PH), pvBuf = new Uint32Array(pvImg.data.buffer);
  var img = ctx.createImageData(W, H), buf = new Uint32Array(img.data.buffer);
  var token = 0, temporizador = 0, actual = null;

  function vistaPrevia() {
    var it = iteraciones();
    pintar(pvBuf, PW, PH, 0, PH, view, Math.min(it, 1000), julia, cJ.r, cJ.i);
    pvCtx.putImageData(pvImg, 0, 0);
    ctx.imageSmoothingEnabled = false; ctx.drawImage(pvCv, 0, 0, W, H);
    info();
  }
  function completo() {
    var mi = ++token, it = iteraciones(), v = { cx: view.cx, cy: view.cy, w: view.w }, y = 0, jl = julia, cr = cJ.r, ci = cJ.i;
    (function tanda() {
      if (mi !== token) return;
      var t0 = performance.now();
      while (y < H && performance.now() - t0 < 14) { var y1 = Math.min(H, y + 8); pintar(buf, W, H, y, y1, v, it, jl, cr, ci); y = y1; }
      ctx.putImageData(img, 0, 0, 0, 0, W, y);
      if (y < H) { ctx.imageSmoothingEnabled = false; requestAnimationFrame(tanda); }
    })();
  }
  function actualizar(rapido) {
    token++; vistaPrevia();
    clearTimeout(temporizador); temporizador = setTimeout(completo, rapido ? 140 : 30);
  }
  function info() {
    var z = W0 / view.w;
    $("info").textContent = "Centro: " + view.cx.toPrecision(12) + (view.cy < 0 ? " − " : " + ") + Math.abs(view.cy).toPrecision(12) + "i  ·  Zoom: " + (z < 1000 ? z.toFixed(1) : z.toExponential(2)) + "×  ·  Iteraciones: " + $("it").value;
  }

  // ---------- Interacción ----------
  function aComplejo(px, py) { return { r: view.cx + (px / W - .5) * view.w, i: view.cy - (py / H - .5) * view.w * H / W }; }
  function zoomEn(px, py, f) {
    var p = aComplejo(px, py), w2 = Math.min(6, Math.max(2e-13, view.w * f));
    view.cx = p.r - (px / W - .5) * w2; view.cy = p.i + (py / H - .5) * w2 * H / W; view.w = w2;
  }
  function pos(e) { var r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height, k: W / r.width }; }

  var punteros = {}, prevDist = 0;
  cv.addEventListener("pointerdown", function (e) { cv.setPointerCapture(e.pointerId); var p = pos(e); punteros[e.pointerId] = p; prevDist = 0; });
  cv.addEventListener("pointermove", function (e) {
    var p = pos(e), ids = Object.keys(punteros);
    if (!punteros[e.pointerId]) { var c = aComplejo(p.x, p.y); hover = { r: c.r, i: c.i }; return; }
    var ant = punteros[e.pointerId]; punteros[e.pointerId] = p;
    if (ids.length === 1) {
      view.cx -= (p.x - ant.x) / W * view.w; view.cy += (p.y - ant.y) / W * view.w; actualizar(true);
    } else if (ids.length === 2) {
      var a = punteros[ids[0]], b = punteros[ids[1]], d = Math.hypot(a.x - b.x, a.y - b.y);
      if (prevDist) { zoomEn((a.x + b.x) / 2, (a.y + b.y) / 2, prevDist / d); actualizar(true); }
      prevDist = d;
    }
  });
  function soltar(e) { delete punteros[e.pointerId]; prevDist = 0; }
  cv.addEventListener("pointerup", soltar); cv.addEventListener("pointercancel", soltar);
  cv.addEventListener("wheel", function (e) { e.preventDefault(); var p = pos(e); zoomEn(p.x, p.y, Math.pow(1.0015, e.deltaY)); actualizar(true); }, { passive: false });
  cv.addEventListener("dblclick", function (e) { var p = pos(e); zoomEn(p.x, p.y, .4); actualizar(false); });

  $("b-mas").addEventListener("click", function () { zoomEn(W / 2, H / 2, .5); actualizar(false); });
  $("b-menos").addEventListener("click", function () { zoomEn(W / 2, H / 2, 2); actualizar(false); });
  $("b-reset").addEventListener("click", function () { view = vistaInicial(); W0 = view.w; $("lugar").value = ""; actualizar(false); });
  $("b-png").addEventListener("click", function () {
    cv.toBlob(function (b) { var a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = "fractal.png"; a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000); });
  });
  function poner(j) {
    julia = j; $("modo").value = j ? "j" : "m"; $("jul").hidden = !j; $("b-julia").hidden = j;
    view = vistaInicial(); W0 = view.w; $("lugar").value = "";
  }
  $("b-julia").addEventListener("click", function () {
    cJ = { r: hover.r, i: hover.i }; $("cr").value = cJ.r.toFixed(3); $("ci").value = cJ.i.toFixed(3); etiquetasJ(); poner(true); actualizar(false);
  });
  $("modo").addEventListener("change", function () { poner(this.value === "j"); actualizar(false); });
  $("lugar").addEventListener("change", function () {
    if (!this.value) { view = vistaInicial(); }
    else { if (julia) poner(false); var l = LUGARES[this.value]; view = { cx: l.cx, cy: l.cy, w: l.w }; this.value = this.value; }
    $("modo").value = julia ? "j" : "m"; actualizar(false);
  });
  $("paleta").addEventListener("change", function () { armarPaleta(this.value); actualizar(false); });
  $("it").addEventListener("input", function () { $("auto").checked = false; actualizar(true); });
  $("auto").addEventListener("change", function () { actualizar(false); });
  function etiquetasJ() { $("o-cr").textContent = (+$("cr").value).toFixed(3); $("o-ci").textContent = (+$("ci").value).toFixed(3); }
  ["cr", "ci"].forEach(function (k) { $(k).addEventListener("input", function () { cJ = { r: +$("cr").value, i: +$("ci").value }; etiquetasJ(); actualizar(true); }); });

  armarPaleta("neon"); etiquetasJ(); $("b-julia").hidden = false; actualizar(false);
  window.__fr = { get view() { return view; }, set view(v) { view = v; }, actualizar: actualizar, poner: poner };
})();
