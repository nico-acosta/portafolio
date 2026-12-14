/* Sistema solar a escala: interfaz y dibujo. La mecánica orbital está en motor.js */
(function () {
  "use strict";
  var S = window.Solar, CU = S.CUERPOS, UA = S.UA_KM, $ = function (id) { return document.getElementById(id); };
  var cv = $("cv"), ctx = cv.getContext("2d");
  var reducido = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var cw = 0, ch = 0, dpr = 1;
  var ESC_MIN = 3, ESC_MAX = 4e6;

  var cam = { x: 0, y: 0, esc: 100 }, viaje = null, seguir = null, sel = "tierra";
  var t = S.diasDesdeFecha(Date.now()), vel = 7, corre = !reducido;
  var P = {}, pant = [], estrellas = [];
  for (var i = 0; i < 230; i++) estrellas.push([Math.random(), Math.random(), Math.random() * 0.6 + 0.15, Math.random() < 0.12 ? 1.6 : 1]);

  /* ---------- Formatos ---------- */
  function f(x, d) { return x.toLocaleString("es-CL", { maximumFractionDigits: d }); }
  function cifras(x, n) { return Number(x.toPrecision(n)); }
  function distancia(ua) {
    var km = ua * UA;
    if (ua >= 0.05) return f(cifras(ua, 4), 4) + " UA · " + f(cifras(km / 1e6, 4), 1) + " millones de km";
    return f(cifras(km, 4), 0) + " km";
  }
  function luz(seg) {
    if (seg < 60) return f(cifras(seg, 3), 2) + " s";
    if (seg < 3600) return Math.floor(seg / 60) + " min " + Math.round(seg % 60) + " s";
    return f(seg / 3600, 2) + " h";
  }
  function anchoTxt(ua) {
    if (ua >= 0.05) return f(cifras(ua, 3), 3) + " UA";
    var km = ua * UA; return km >= 1e6 ? f(cifras(km / 1e6, 3), 2) + " millones de km" : f(cifras(km, 3), 0) + " km";
  }
  function bonito(x) { var p = Math.pow(10, Math.floor(Math.log10(x))), m = x / p; return (m >= 5 ? 5 : m >= 2 ? 2 : 1) * p; }

  /* ---------- Tamaño y cámara ---------- */
  function ajusta() {
    var r = cv.getBoundingClientRect(); if (r.width < 2) return;
    dpr = Math.min(window.devicePixelRatio || 1, 2); cw = r.width; ch = r.height;
    var w = Math.round(cw * dpr), h = Math.round(ch * dpr); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
  }
  if (window.ResizeObserver) new ResizeObserver(ajusta).observe(cv); else window.addEventListener("resize", ajusta);
  function calculaPos() { CU.forEach(function (c) { P[c.id] = c.id === "sol" ? { x: 0, y: 0, r: 0, dr: 0 } : S.pos(c.id, t); }); }
  function esc2slider() { $("zoom").value = String(Math.max(0, Math.min(100, Math.log(cam.esc / ESC_MIN) / Math.log(ESC_MAX / ESC_MIN) * 100))); }
  function zoomEn(px, py, factor) {
    var antes = [cam.x + (px - cw / 2) / cam.esc, cam.y - (py - ch / 2) / cam.esc];
    cam.esc = Math.max(ESC_MIN, Math.min(ESC_MAX, cam.esc * factor)); viaje = null;
    if (!seguir) { cam.x = antes[0] - (px - cw / 2) / cam.esc; cam.y = antes[1] + (py - ch / 2) / cam.esc; }
    esc2slider();
  }
  function actualizaChips() {
    [].forEach.call($("chips").children, function (b) { b.setAttribute("aria-pressed", String(b.dataset.id === (sel === "luna" && seguir === "tierra" ? "luna" : seguir))); });
  }
  function vista(tipo, anima) {
    var m = 0.5 * Math.min(cw, ch), esc = tipo === "interior" ? m / 1.85 : tipo === "neptuno" ? m / 31 : m / 50;
    seguir = null; viaje = { esc: esc, x: 0, y: 0 };
    if (!anima) { cam.esc = esc; cam.x = 0; cam.y = 0; viaje = null; esc2slider(); }
    actualizaChips();
  }
  function ir(id) {
    var c = S.POR_ID[id], esc; sel = id;
    if (id === "luna") { seguir = "tierra"; esc = 0.42 * Math.min(cw, ch) / (c.a * (1 + c.e)); }
    else { seguir = id; esc = (id === "sol" ? 40 : 22) / (c.R / UA); }
    viaje = { esc: Math.max(ESC_MIN, Math.min(ESC_MAX, esc)), x: 0, y: 0 }; actualizaChips(); fichaHtml();
  }

  /* ---------- Dibujo ---------- */
  function sx(x) { return cw / 2 + (x - cam.x) * cam.esc; }
  function sy(y) { return ch / 2 - (y - cam.y) * cam.esc; }
  function orbita(c, cx0, cy0, sel2) {
    var esc = cam.esc, diag = Math.hypot(cw, ch), rpx = c.a * esc; if (rpx < 3) return;
    var ox = sx(cx0), oy = sy(cy0), Ea, Eb, n, i;
    if (rpx * (1 + c.e) < 1.6 * diag) { Ea = 0; Eb = 2 * Math.PI; n = Math.max(72, Math.min(800, Math.ceil(2 * Math.PI * rpx / 9))); }
    else {
      var dx = cam.x - cx0, dy = cam.y - cy0, phi = Math.atan2(dy, dx), E0 = S.EdeAngulo(c, phi), p0 = S.puntoOrbita(c, E0);
      if (Math.hypot(p0[0] - dx, p0[1] - dy) * esc > diag) return;
      var dE = Math.min(Math.PI, 1.6 * diag / (Math.hypot(p0[0], p0[1]) * esc)); Ea = E0 - dE; Eb = E0 + dE;
      n = Math.max(48, Math.min(900, Math.ceil((Eb - Ea) * rpx / 9)));
    }
    ctx.beginPath();
    for (i = 0; i <= n; i++) { var q = S.puntoOrbita(c, Ea + (Eb - Ea) * i / n), x = ox + q[0] * esc, y = oy - q[1] * esc; if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); }
    ctx.strokeStyle = sel2 ? "rgba(255,170,110,.65)" : "rgba(150,180,235,.24)"; ctx.lineWidth = sel2 ? 1.5 : 1; ctx.stroke();
  }
  function barraEscala() {
    var ua = bonito(120 / cam.esc), px = ua * cam.esc, x0 = 14, y0 = ch - 18;
    ctx.strokeStyle = "rgba(220,235,255,.85)"; ctx.lineWidth = 1.5; ctx.beginPath();
    ctx.moveTo(x0, y0 - 5); ctx.lineTo(x0, y0); ctx.lineTo(x0 + px, y0); ctx.lineTo(x0 + px, y0 - 5); ctx.stroke();
    var txt = ua >= 0.1 ? f(cifras(ua, 2), 2) + " UA" : (ua * UA >= 1e6 ? f(cifras(ua * UA / 1e6, 2), 2) + " millones de km" : f(cifras(ua * UA, 2), 0) + " km");
    var seg = ua * UA / S.C_KMS; txt += seg >= 0.05 ? "  ·  " + luz(seg) + " luz" : "";
    ctx.font = "500 12px 'IBM Plex Sans', sans-serif"; ctx.fillStyle = "rgba(220,235,255,.9)"; ctx.textAlign = "left"; ctx.fillText(txt, x0, y0 - 9);
  }
  function dibuja() {
    if (!cw) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = "#02040c"; ctx.fillRect(0, 0, cw, ch);
    estrellas.forEach(function (e) { ctx.fillStyle = "rgba(220,230,255," + e[2] + ")"; ctx.fillRect(e[0] * cw, e[1] * ch, e[3], e[3]); });
    var grande = $("grande").checked, esc = cam.esc;
    CU.forEach(function (c) {
      if (c.id === "sol") return;
      var cx0 = 0, cy0 = 0; if (c.centro) { cx0 = P[c.centro].x; cy0 = P[c.centro].y; }
      orbita(c, cx0, cy0, sel === c.id);
    });
    pant = [];
    CU.forEach(function (c) {
      var p = P[c.id], x = sx(p.x), y = sy(p.y), real = c.R / UA * esc, rr = Math.max(real, c.id === "sol" ? (grande ? 9 : 3.6) : (grande ? 6 : 2.4));
      pant.push({ id: c.id, x: x, y: y, rr: rr });
      if (x < -rr - 80 || y < -rr - 40 || x > cw + rr + 80 || y > ch + rr + 40) return;
      if (c.id === "sol") {
        var g = ctx.createRadialGradient(x, y, rr * 0.8, x, y, Math.max(rr * 2.8, 18)); g.addColorStop(0, "rgba(255,190,80,.6)"); g.addColorStop(1, "rgba(255,190,80,0)");
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, Math.max(rr * 2.8, 18), 0, 6.2832); ctx.fill();
      }
      if (c.anillos && rr >= 3.5) {
        ctx.beginPath(); ctx.arc(x, y, real * 2.35 > rr ? real * 2.35 : rr * 2.35, 0, 6.2832); ctx.arc(x, y, (real * 1.28 > rr ? real * 1.28 : rr * 1.28), 0, 6.2832, true);
        ctx.fillStyle = "rgba(230,210,160,.45)"; ctx.fill("evenodd");
      }
      ctx.beginPath(); ctx.arc(x, y, rr, 0, 6.2832);
      if (rr > 12) { var gr = ctx.createRadialGradient(x - rr * 0.35, y - rr * 0.35, rr * 0.1, x, y, rr); gr.addColorStop(0, "#ffffff"); gr.addColorStop(0.12, c.color); gr.addColorStop(1, c.id === "sol" ? c.color : "#0b0f1a"); ctx.fillStyle = c.id === "sol" ? c.color : gr; }
      else ctx.fillStyle = c.color;
      ctx.fill();
      var orb = c.centro ? Math.hypot(p.x - P[c.centro].x, p.y - P[c.centro].y) * esc : c.a * esc;
      var etiqueta = c.id === "sol" || sel === c.id || seguir === c.id || orb > (c.centro ? 24 : 22);
      if (sel === c.id) { ctx.beginPath(); ctx.arc(x, y, Math.max(rr + 6, 10), 0, 6.2832); ctx.setLineDash([4, 4]); ctx.strokeStyle = "#ff8a47"; ctx.lineWidth = 1.5; ctx.stroke(); ctx.setLineDash([]); }
      if (etiqueta && rr < Math.min(cw, ch) * 0.4) {
        ctx.font = "500 12px 'IBM Plex Sans', sans-serif"; ctx.fillStyle = "rgba(225,238,255,.92)"; ctx.textAlign = "left";
        ctx.fillText(c.nombre, x + Math.max(rr, 8) + 5, y - Math.max(rr, 8) * 0.6 - 2);
      }
    });
    barraEscala();
  }

  /* ---------- Textos ---------- */
  function fechaTxt() {
    var d = S.fechaDeDias(t); if (isNaN(d.getTime())) return "—";
    var s = d.toLocaleDateString("es-CL", { day: "numeric", month: "long", year: "numeric" });
    if (Math.abs(vel) <= 1.01) s += " · " + d.toLocaleTimeString("es-CL", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
    return s;
  }
  function textos() {
    $("i-fecha").textContent = fechaTxt();
    var w = cw / cam.esc; $("i-ancho").textContent = "Ancho de pantalla: " + anchoTxt(w);
    $("o-zoom").textContent = cam.esc >= 1000 ? "1 px = " + f(cifras(UA / cam.esc, 2), 0) + " km" : f(cifras(cam.esc, 3), 1) + " px por UA";
  }
  function periodo(d) { return d < 500 ? f(cifras(d, 4), 2) + " días" : f(cifras(d / 365.25, 4), 2) + " años"; }
  function fichaHtml() {
    var c = S.POR_ID[sel], p = P[sel], h, real = c.R / UA * cam.esc, tierra = S.POR_ID.tierra.R;
    h = '<h3><i style="background:' + c.color + '"></i>' + c.nombre + '</h3><p class="tipo-c">' + c.tipo.charAt(0).toUpperCase() + c.tipo.slice(1) + "</p><dl>";
    if (c.id === "sol") {
      h += "<div><dt>Radio</dt><dd>" + f(c.R, 0) + " km (" + f(cifras(c.R / tierra, 4), 1) + " × la Tierra)</dd></div><div><dt>Diámetro</dt><dd>" + f(cifras(2 * c.R / UA, 3), 4) + " UA</dd></div>" +
        "<div><dt>Luz hasta la Tierra</dt><dd>" + luz(P.tierra.r * UA / S.C_KMS) + "</dd></div>";
    } else {
      var d = c.centro ? p.dr : p.r, centro = c.centro ? "la Tierra" : "el Sol", haciaCentro = c.centro ? "a la Tierra" : "al Sol";
      h += "<div><dt>Distancia " + haciaCentro + "</dt><dd>" + distancia(d) + "</dd></div>" +
        "<div><dt>Velocidad orbital</dt><dd>" + f(cifras(S.velocidad(c, d), 4), 2) + " km/s (" + f(Math.round(S.velocidad(c, d) * 3600), 0) + " km/h)</dd></div>" +
        "<div><dt>Periodo orbital</dt><dd>" + periodo(c.P) + "</dd></div>" +
        "<div><dt>Radio</dt><dd>" + f(c.R, 0) + " km (" + f(cifras(c.R / tierra, 3), 2) + " × la Tierra)</dd></div>" +
        "<div><dt>Luz desde " + centro + "</dt><dd>" + luz(d * UA / S.C_KMS) + "</dd></div>";
      if (c.id === "luna") { var fa = S.faseLuna(t); h += "<div><dt>Fase aproximada</dt><dd>" + f(Math.round(fa.ilum * 100), 0) + " % iluminada, " + (fa.ilum < 0.03 ? "nueva" : fa.ilum > 0.97 ? "llena" : fa.crece ? "creciente" : "menguante") + "</dd></div>"; }
    }
    h += "</dl>";
    var min = c.id === "sol" ? 3.6 : 2.4;
    if (real < min) h += '<p class="aviso">A esta escala mide ' + f(cifras(real, 2), 3) + " px, así que se dibuja como un punto. Acércate con el zoom o con «Ir a un cuerpo» para verlo con su tamaño real.</p>";
    $("ficha").innerHTML = h;
  }

  /* ---------- Punteros ---------- */
  var punt = {}, inicio = null, movio = false, pellizco = null;
  function pos(e) { var r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
  function selecciona(px, py) {
    var mejor = null, md = 1e9;
    pant.forEach(function (b) { var d = Math.hypot(b.x - px, b.y - py); if (d < Math.max(18, b.rr + 8) && d < md) { md = d; mejor = b.id; } });
    if (mejor) { sel = mejor; actualizaChips(); fichaHtml(); }
  }
  cv.addEventListener("pointerdown", function (e) {
    cv.focus({ preventScroll: true }); try { cv.setPointerCapture(e.pointerId); } catch (x) { /* nada */ }
    punt[e.pointerId] = pos(e); var ks = Object.keys(punt);
    if (ks.length === 2) { var a = punt[ks[0]], b = punt[ks[1]]; pellizco = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), m: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] }; movio = true; }
    else if (ks.length === 1) { inicio = punt[e.pointerId].slice(); movio = false; }
  });
  cv.addEventListener("pointermove", function (e) {
    if (!punt[e.pointerId]) return;
    var p = pos(e), prev = punt[e.pointerId]; punt[e.pointerId] = p; var ks = Object.keys(punt);
    if (ks.length === 2 && pellizco) {
      var a = punt[ks[0]], b = punt[ks[1]], d = Math.hypot(a[0] - b[0], a[1] - b[1]), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      if (!seguir) { cam.x -= (m[0] - pellizco.m[0]) / cam.esc; cam.y += (m[1] - pellizco.m[1]) / cam.esc; }
      if (pellizco.d > 8 && d > 8) zoomEn(m[0], m[1], d / pellizco.d);
      pellizco = { d: d, m: m }; return;
    }
    if (ks.length !== 1) return;
    if (!movio && Math.hypot(p[0] - inicio[0], p[1] - inicio[1]) > 6) { movio = true; seguir = null; viaje = null; actualizaChips(); }
    if (movio) { cam.x -= (p[0] - prev[0]) / cam.esc; cam.y += (p[1] - prev[1]) / cam.esc; }
  });
  function suelta(e) {
    var p = punt[e.pointerId]; delete punt[e.pointerId]; var n = Object.keys(punt).length; if (n < 2) pellizco = null;
    if (p && !movio && n === 0 && e.type === "pointerup") selecciona(p[0], p[1]);
  }
  cv.addEventListener("pointerup", suelta); cv.addEventListener("pointercancel", suelta);
  cv.addEventListener("wheel", function (e) { e.preventDefault(); var p = pos(e); zoomEn(p[0], p[1], Math.exp(-e.deltaY * (e.deltaMode ? 0.05 : 0.0016))); }, { passive: false });
  cv.addEventListener("keydown", function (e) {
    var k = e.key, d = 40 / cam.esc;
    if (k === " ") $("b-play").click();
    else if (k === "+" || k === "=") zoomEn(cw / 2, ch / 2, 1.3); else if (k === "-" || k === "_") zoomEn(cw / 2, ch / 2, 1 / 1.3);
    else if (k === "ArrowLeft" || k === "ArrowRight" || k === "ArrowUp" || k === "ArrowDown") {
      seguir = null; viaje = null; actualizaChips();
      if (k === "ArrowLeft") cam.x -= d; else if (k === "ArrowRight") cam.x += d; else if (k === "ArrowUp") cam.y += d; else cam.y -= d;
    } else return;
    e.preventDefault();
  });

  /* ---------- Controles ---------- */
  $("chips").innerHTML = CU.map(function (c) { return '<button type="button" data-id="' + c.id + '" aria-pressed="false"><i style="background:' + c.color + '"></i>' + c.nombre + "</button>"; }).join("");
  $("chips").addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) ir(b.dataset.id); });
  document.querySelector("[aria-label='Vistas']").addEventListener("click", function (e) { var v = e.target.getAttribute && e.target.getAttribute("data-vista"); if (v) vista(v, true); });
  $("b-play").addEventListener("click", function () { corre = !corre; $("b-play").textContent = corre ? "Pausa" : "Reproducir"; });
  $("b-hoy").addEventListener("click", function () { t = S.diasDesdeFecha(Date.now()); });
  $("vel").addEventListener("change", function () { vel = +$("vel").value; });
  $("b-libre").addEventListener("click", function () { seguir = null; viaje = null; actualizaChips(); });
  $("zoom").addEventListener("input", function () { var e = ESC_MIN * Math.pow(ESC_MAX / ESC_MIN, +$("zoom").value / 100); zoomEn(cw / 2, ch / 2, e / cam.esc); });

  /* ---------- Bucle ---------- */
  var t0 = 0, tTxt = 0;
  function bucle(ms) {
    var dt = Math.min(0.1, (ms - t0) / 1000 || 0.016); t0 = ms;
    if (!document.hidden && cw) {
      if (corre) { t += vel * dt * ($("atras").checked ? -1 : 1); t = Math.max(-9.9e7, Math.min(9.9e7, t)); }
      calculaPos();
      var dest = seguir ? P[seguir] : null;
      if (viaje) {
        var k = 1 - Math.exp(-7 * dt), le = Math.log(cam.esc) + (Math.log(viaje.esc) - Math.log(cam.esc)) * k;
        cam.esc = Math.exp(le); var tx = dest ? dest.x : viaje.x, ty = dest ? dest.y : viaje.y;
        cam.x += (tx - cam.x) * k; cam.y += (ty - cam.y) * k; esc2slider();
        if (Math.abs(Math.log(viaje.esc / cam.esc)) < 0.01 && Math.hypot(tx - cam.x, ty - cam.y) * cam.esc < 1.5) { cam.esc = viaje.esc; viaje = null; }
      } else if (dest) { cam.x = dest.x; cam.y = dest.y; }
      dibuja();
      if (ms - tTxt > 150) { tTxt = ms; textos(); fichaHtml(); }
    }
    requestAnimationFrame(bucle);
  }
  ajusta(); calculaPos(); vista("interior", false); textos(); fichaHtml(); actualizaChips();
  if (reducido) $("b-play").textContent = "Reproducir";
  requestAnimationFrame(bucle);
  window.__ss = { S: S, cam: cam, ir: ir, vista: vista, fija: function (td) { t = td; }, pausa: function () { corre = false; }, dibuja: function () { ajusta(); calculaPos(); dibuja(); textos(); fichaHtml(); },
    get t() { return t; }, set vel(v) { vel = v; }, get seguir() { return seguir; }, get sel() { return sel; }, get viaje() { return viaje; } };
})();
