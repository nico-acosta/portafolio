(function () {
  "use strict";
  var M = window.Motor, W = M.W, H = M.H, ROCA = H - 22;
  var $ = function (id) { return document.getElementById(id); };
  var KEY = "lab-artilleria-v1";
  var NOMBRE_JEFE = { tanque: "Tanque", fortaleza: "Fortaleza", kraken: "Gusano" };

  // ---------- Guardado ----------
  var sv = cargar();
  function cargar() {
    var g = M.guardadoNuevo();
    try { var s = JSON.parse(localStorage.getItem(KEY)); if (s) { for (var k in g) if (s[k] !== undefined) g[k] = s[k]; for (var a in { racimo: 1, perf: 1, tele: 1, napalm: 1, nuke: 1 }) if (typeof g.municion[a] !== "number") g.municion[a] = 0; } } catch (e) {}
    return g;
  }
  function guardar() { try { localStorage.setItem(KEY, JSON.stringify(sv)); } catch (e) {} }

  // ---------- Audio sintetizado ----------
  var AU = { ctx: null, master: null, noise: null, ult: {} };
  function audioInit() {
    if (AU.ctx) { if (AU.ctx.state === "suspended") AU.ctx.resume(); return; }
    try {
      AU.ctx = new (window.AudioContext || window.webkitAudioContext)(); AU.master = AU.ctx.createGain(); AU.master.gain.value = .55; AU.master.connect(AU.ctx.destination);
      var b = AU.ctx.createBuffer(1, AU.ctx.sampleRate, AU.ctx.sampleRate), d = b.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; AU.noise = b;
    } catch (e) { AU.ctx = null; }
  }
  function ruido(dur, f0, f1, vol, tipo, retraso) {
    var c = AU.ctx, t = c.currentTime + (retraso || 0), s = c.createBufferSource(), fl = c.createBiquadFilter(), g = c.createGain();
    s.buffer = AU.noise; s.loop = true; fl.type = tipo || "lowpass"; fl.frequency.setValueAtTime(f0, t); fl.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur); s.connect(fl); fl.connect(g); g.connect(AU.master); s.start(t); s.stop(t + dur + .05);
  }
  function tono(f0, f1, dur, vol, tipo, retraso) {
    var c = AU.ctx, t = c.currentTime + (retraso || 0), o = c.createOscillator(), g = c.createGain();
    o.type = tipo || "sine"; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur); o.connect(g); g.connect(AU.master); o.start(t); o.stop(t + dur + .05);
  }
  function snd(n, v) {
    if (!sv.sonido || !AU.ctx) return; var now = performance.now(); if (AU.ult[n] && now - AU.ult[n] < 45) return; AU.ult[n] = now; v = v || 1;
    if (n === "boom") { ruido(.35 + v * .5, 1800, 90, .9, "lowpass"); tono(110, 32, .3 + v * .4, .9 * Math.min(1, .5 + v / 2), "sine"); }
    else if (n === "disparo") { ruido(.12, 4000, 400, .5, "highpass"); tono(420, 110, .16, .35, "triangle"); }
    else if (n === "hit") { ruido(.08, 3000, 800, .4, "bandpass"); tono(240, 120, .08, .25, "square"); }
    else if (n === "metal") { ruido(.4, 5000, 300, .5, "bandpass"); tono(180, 60, .35, .35, "sawtooth"); }
    else if (n === "click") tono(660, 520, .05, .15, "square");
    else if (n === "moneda") { tono(880, 880, .08, .2, "square"); tono(1320, 1320, .14, .2, "square", .08); }
    else if (n === "mal") tono(200, 70, .35, .3, "sawtooth");
    else if (n === "tic") tono(900, 900, .04, .12, "square");
    else if (n === "gana") { tono(523, 523, .12, .22, "square"); tono(659, 659, .12, .22, "square", .12); tono(784, 784, .25, .22, "square", .24); }
    else if (n === "rugido") { ruido(.9, 500, 80, .6, "lowpass"); tono(90, 40, .9, .5, "sawtooth"); }
  }
  function vibrar(ms) { if (sv.vibra && navigator.vibrate) { try { navigator.vibrate(ms); } catch (e) {} } }

  // ---------- Estado ----------
  var ST = { G: null, pausa: false, mov: 0, aim: null, arma: "misil", slow: 0, hold: 0, shake: 0, retro: 0, fin: false, agenda: [], mision: 1, ult: 0, combate: false, aviso: 0, inicio: 0 };
  var parts = [], rings = [], flashes = [], textos = [], marcas = [];
  var cv = $("lienzo"), ctx = cv.getContext("2d"), L = { sc: 1, ox: 0, oy: 0, dpr: 1, w: 0, h: 0 };
  var escena = $("escena");

  // ---------- Terreno (capas) ----------
  function mkCanvas(w, h) { var c = document.createElement("canvas"); c.width = w; c.height = h; return c; }
  var tcan = mkCanvas(W, H), tctx = tcan.getContext("2d"), timg = tctx.createImageData(W, H), t32 = new Uint32Array(timg.data.buffer);
  var rcan = mkCanvas(W, H), rctx = rcan.getContext("2d"), rimg = rctx.createImageData(W, H), r32 = new Uint32Array(rimg.data.buffer);
  var rsmall = mkCanvas(W / 4, H / 4), rsctx = rsmall.getContext("2d");
  var sky = mkCanvas(W, H);
  var CYAN = (255 << 24) | (255 << 16) | (229 << 8) | 0;
  function pintaTerreno(G) {
    var d = G.ter.sucio, x0 = Math.max(0, d.x0 - 3), y0 = Math.max(0, d.y0 - 3), x1 = Math.min(W - 1, d.x1 + 3), y1 = Math.min(H - 1, d.y1 + 3);
    if (x1 < x0 || y1 < y0) return; var s = G.ter.s;
    for (var y = y0; y <= y1; y++) for (var x = x0; x <= x1; x++) {
      var i = y * W + x;
      if (s[i]) {
        var edge = (y > 0 && !s[i - W]) || (x > 0 && !s[i - 1]) || (x < W - 1 && !s[i + 1]) || (y < ROCA && y < H - 1 && !s[i + W]);
        if (edge) { t32[i] = CYAN; r32[i] = CYAN; }
        else {
          var tt = y / H, n = ((x * 73856093) ^ (y * 19349663)) & 7, r, g, b;
          if (y >= ROCA) { r = 46; g = 34; b = 78; } else { r = 26 - 18 * tt + n * .5; g = 38 - 26 * tt + n * .5; b = 94 - 58 * tt + n; }
          t32[i] = (255 << 24) | ((b | 0) << 16) | ((g | 0) << 8) | (r | 0); r32[i] = 0;
        }
      } else { t32[i] = 0; r32[i] = 0; }
    }
    tctx.putImageData(timg, 0, 0, x0, y0, x1 - x0 + 1, y1 - y0 + 1); rctx.putImageData(rimg, 0, 0, x0, y0, x1 - x0 + 1, y1 - y0 + 1);
    rsctx.clearRect(0, 0, W / 4, H / 4); rsctx.drawImage(rcan, 0, 0, W / 4, H / 4);
    d.x0 = W; d.y0 = H; d.x1 = 0; d.y1 = 0;
  }
  function pintaCielo(seed) {
    var c = sky.getContext("2d"), g = c.createLinearGradient(0, 0, 0, H), r = M.detalle.mulberry(seed || 3), i;
    g.addColorStop(0, "#0b0720"); g.addColorStop(.55, "#1d1048"); g.addColorStop(1, "#3a1356"); c.fillStyle = g; c.fillRect(0, 0, W, H);
    for (i = 0; i < 110; i++) { c.globalAlpha = .25 + r() * .6; c.fillStyle = "#fff"; c.fillRect(r() * W, r() * H * .6, r() < .1 ? 2 : 1, r() < .1 ? 2 : 1); }
    c.globalAlpha = 1; var lg = c.createRadialGradient(780, 90, 4, 780, 90, 60); lg.addColorStop(0, "#fff7ff"); lg.addColorStop(.3, "rgba(255,170,255,.55)"); lg.addColorStop(1, "rgba(255,77,240,0)"); c.fillStyle = lg; c.beginPath(); c.arc(780, 90, 60, 0, 6.3); c.fill();
    for (var capa = 0; capa < 2; capa++) {
      c.fillStyle = capa ? "#150a36" : "#220f4a"; c.beginPath(); c.moveTo(0, H); var f1 = r() * 6, f2 = r() * 6, base = capa ? 350 : 320;
      for (var x = 0; x <= W; x += 8) c.lineTo(x, base - (capa ? 20 : 45) * (Math.sin(x / (capa ? 90 : 140) + f1) * .5 + .5) - 14 * Math.sin(x / 37 + f2)); c.lineTo(W, H); c.fill();
    }
  }

  // ---------- Partículas y efectos ----------
  function chispa(x, y, n, col, vel, vida, tam, g) {
    for (var i = 0; i < n && parts.length < 900; i++) { var a = Math.random() * 6.283, v = vel * (.25 + Math.random()); parts.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - vel * .15, t: 0, vida: vida * (.5 + Math.random() * .8), col: col, tam: tam * (.6 + Math.random() * .8), g: g == null ? 300 : g, add: true }); }
  }
  function escombro(x, y, n, col, vel) {
    for (var i = 0; i < n && parts.length < 900; i++) { var a = -Math.PI * (.1 + Math.random() * .8), v = vel * (.3 + Math.random()); parts.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, vida: 1 + Math.random(), col: col, tam: 2 + Math.random() * 4, g: 520, add: false }); }
  }
  function humo(x, y, n) { for (var i = 0; i < n && parts.length < 900; i++) parts.push({ x: x + (Math.random() - .5) * 20, y: y, vx: (Math.random() - .5) * 20, vy: -20 - Math.random() * 30, t: 0, vida: 1 + Math.random(), col: "#6a6a8a", tam: 6 + Math.random() * 8, g: -10, add: false, humo: true }); }
  function texto(x, y, txt, col, tam) { textos.push({ x: x, y: y, txt: txt, col: col, t: 0, tam: tam || 15 }); }
  function boomFx(e) {
    var r = e.r, big = r >= 60, col = e.dueno === "j" ? "#ffb04d" : "#ff4df0";
    flashes.push({ x: e.x, y: e.y, r: r * 1.5, t: 0, vida: big ? .45 : .25 }); rings.push({ x: e.x, y: e.y, r: r, t: 0, vida: .45, col: col });
    chispa(e.x, e.y, 14 + (r | 0) / 2, col, 120 + r * 3, .6, 2.5, 380); chispa(e.x, e.y, 8 + (r | 0) / 4, "#fff", 80 + r * 2, .35, 2, 200);
    escombro(e.x, e.y, 6 + ((r / 5) | 0), "#1a2a5a", 140 + r * 2.5); humo(e.x, e.y, 2 + ((r / 25) | 0));
    ST.shake = Math.max(ST.shake, Math.min(16, 2 + r / 7)); if (big) { ST.hold = Math.max(ST.hold, .08); if (r > 100) ST.slow = Math.max(ST.slow, .5); }
    snd("boom", Math.min(1.2, r / 70)); if (e.dueno !== "j" || r >= 60) vibrar(big ? 70 : 25);
  }

  // ---------- Armas y colores ----------
  var COL = { misil: "#00e5ff", racimo: "#ffe14d", perf: "#ff8a3d", tele: "#7dffb4", napalm: "#ff4d4d", nuke: "#ff4df0", obus: "#ff4df0", bala: "#ffd1fa", mortero: "#ff4d8d", escupo: "#7dffb4" };

  // ---------- Dibujo de jefes ----------
  function glow(c, b) { ctx.shadowColor = c; ctx.shadowBlur = b == null ? 10 : b; }
  function nglow() { ctx.shadowBlur = 0; }
  function rr(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function tinta(p) { var h = p.hp / p.max; return h < .5 ? "rgba(255,40,40," + ((.5 - h) * .9) + ")" : null; }
  function grietas(w, h, p) { var hh = p.hp / p.max; if (hh > .6) return; ctx.strokeStyle = "#ff4d4d"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(-w * .3, -h * .4); ctx.lineTo(-w * .1, 0); ctx.lineTo(-w * .22, h * .35); if (hh < .3) { ctx.moveTo(w * .2, -h * .45); ctx.lineTo(w * .05, h * .1); ctx.lineTo(w * .28, h * .4); } ctx.stroke(); }
  function dTanque(b, T) {
    var G = ST.G, mir = G.j.x > b.x, o = M.parte(b, "orugas"), c = M.parte(b, "casco"), t = M.parte(b, "torre"), k = M.parte(b, "canon"), tn;
    ctx.save(); ctx.translate(b.x, b.y); if (mir) ctx.scale(-1, 1);
    glow("#ff4df0", 12); ctx.lineWidth = 2.5; ctx.strokeStyle = "#ff4df0";
    if (!o.muerto) { ctx.fillStyle = "#1a1038"; rr(-62, -30, 124, 30, 15); ctx.fill(); ctx.stroke(); nglow(); for (var i = -2; i <= 2; i++) { ctx.beginPath(); ctx.arc(i * 23, -15, 9, 0, 6.3); ctx.strokeStyle = "#a4388f"; ctx.stroke(); ctx.beginPath(); var ra = (b.x * .08 + i) * 1; ctx.moveTo(i * 23, -15); ctx.lineTo(i * 23 + Math.cos(ra) * 8, -15 + Math.sin(ra) * 8); ctx.stroke(); } grietas(124, 30, o); tn = tinta(o); if (tn) { ctx.fillStyle = tn; rr(-62, -30, 124, 30, 15); ctx.fill(); } }
    else { ctx.fillStyle = "#0a0818"; rr(-62, -22, 124, 22, 8); ctx.fill(); ctx.strokeStyle = "#4a2a50"; ctx.stroke(); if (Math.random() < .08) humo(b.x, b.y - 24, 1); }
    if (!c.muerto) { glow("#ff4df0", 12); ctx.strokeStyle = "#ff4df0"; ctx.fillStyle = "#241446"; ctx.beginPath(); ctx.moveTo(-52, -30); ctx.lineTo(52, -30); ctx.lineTo(40, -64); ctx.lineTo(-40, -64); ctx.closePath(); ctx.fill(); ctx.stroke(); nglow(); grietas(100, 34, c); tn = tinta(c); if (tn) { ctx.fillStyle = tn; ctx.fill(); } if (!t || t.muerto) { ctx.fillStyle = "#ff4d4d"; ctx.beginPath(); ctx.arc(0, -47, 5 + Math.sin(T * 8) * 1.5, 0, 6.3); ctx.fill(); } }
    if (t && !t.muerto) { glow("#ff4df0", 12); ctx.strokeStyle = "#ff4df0"; ctx.fillStyle = "#2c1858"; rr(-32, -94, 60, 30, 9); ctx.fill(); ctx.stroke(); nglow(); grietas(60, 30, t); tn = tinta(t); if (tn) { ctx.fillStyle = tn; rr(-32, -94, 60, 30, 9); ctx.fill(); } ctx.fillStyle = "#ffd1fa"; ctx.fillRect(-38, -80, 10, 3); ctx.fillStyle = "#ff4df0"; ctx.beginPath(); ctx.arc(-3, -79, 4, 0, 6.3); ctx.fill(); }
    else if (!c.muerto) { ctx.strokeStyle = "#4a2a50"; ctx.beginPath(); ctx.moveTo(-30, -64); ctx.lineTo(-18, -78); ctx.lineTo(-6, -66); ctx.lineTo(10, -80); ctx.lineTo(24, -64); ctx.stroke(); }
    if (k && !k.muerto) { ctx.save(); ctx.translate(-32, -84); ctx.rotate(-.12 - (b.ui && b.ui.retro ? 0 : 0)); var rc = b.ui && b.ui.retro > 0 ? b.ui.retro * 18 : 0; glow("#ff4df0", 10); ctx.strokeStyle = "#ff4df0"; ctx.fillStyle = "#3a1c6e"; rr(-58 + rc, -5, 58, 10, 3); ctx.fill(); ctx.stroke(); rr(-66 + rc, -7, 12, 14, 3); ctx.fill(); ctx.stroke(); nglow(); ctx.restore(); }
    else if (k) { ctx.strokeStyle = "#4a2a50"; ctx.beginPath(); ctx.moveTo(-32, -84); ctx.lineTo(-48, -80); ctx.stroke(); }
    ctx.restore();
  }
  function dFortaleza(b, T) {
    var ps = M.posPartes(b), i, q, rubble = true;
    ctx.save();
    for (i = 0; i < ps.length; i++) {
      q = ps[i]; var p = q.p;
      if (p.id === "azotea") {
        glow("#ffe14d", 12); ctx.strokeStyle = "#ffe14d"; ctx.fillStyle = "#2a2410"; ctx.beginPath(); ctx.arc(q.x, q.y + 6, 24, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke(); nglow();
        ctx.save(); ctx.translate(q.x - 6, q.y - 6); ctx.rotate(-.5); glow("#ffe14d", 8); ctx.fillStyle = "#4a3c12"; ctx.strokeRect(-36, -4, 36, 8); ctx.fillRect(-36, -4, 36, 8); ctx.restore(); nglow(); continue;
      }
      rubble = false; var hh = p.hp / p.max;
      glow("#ffe14d", 12); ctx.strokeStyle = "#ffe14d"; ctx.fillStyle = "#1f1a0c"; ctx.lineWidth = 2.5; ctx.fillRect(q.x - 48, q.y - 24, 96, 48); ctx.strokeRect(q.x - 48, q.y - 24, 96, 48); nglow();
      for (var w = 0; w < 3; w++) { var lit = (Math.sin(T * 3 + w * 2 + p.piso) > -.4); ctx.fillStyle = lit ? "#ffe14d" : "#4a3c12"; ctx.fillRect(q.x - 36 + w * 26, q.y - 11, 16, 20); }
      ctx.fillStyle = "#ff8a3d"; ctx.fillRect(q.x - 52, q.y - 4, 8, 8);
      if (hh < .6) { ctx.strokeStyle = "#ff4d4d"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(q.x - 20, q.y - 24); ctx.lineTo(q.x - 8, q.y); ctx.lineTo(q.x - 22, q.y + 24); ctx.stroke(); ctx.lineWidth = 2.5; }
      if (hh < .35 && Math.random() < .25) { chispa(q.x + (Math.random() - .5) * 60, q.y - 24, 1, "#ff8a3d", 40, .5, 2, -50); if (Math.random() < .3) humo(q.x, q.y - 24, 1); }
      var tn = tinta(p); if (tn) { ctx.fillStyle = tn; ctx.fillRect(q.x - 48, q.y - 24, 96, 48); }
    }
    if (rubble || ps.length === 0) { ctx.fillStyle = "#1f1a0c"; ctx.strokeStyle = "#6a5a2a"; for (i = 0; i < 6; i++) { ctx.fillRect(b.x - 44 + i * 15, b.y - 8 - (i % 2) * 6, 14, 10); } }
    ctx.restore();
  }
  function dKraken(b, T) {
    var an = b.ui ? b.ui.anim : (b.oculto ? 0 : 1); if (an < .02) return;
    var G = ST.G, hx = b.x + Math.sin(T * 1.4) * 8 * an, hy = b.y - 112 * an, cab = M.parte(b, "cabeza"), cue = M.parte(b, "cuello"), ti = M.parte(b, "tentI"), td = M.parte(b, "tentD");
    ctx.save(); ctx.lineCap = "round"; ctx.lineJoin = "round";
    function tentaculo(sg, p) {
      if (p.muerto) return; var bx = b.x + sg * 30, by = b.y - 8 * an, tx = b.x + sg * (62 + Math.sin(T * 2 + sg) * 10), ty = b.y - 72 * an;
      glow("#7dffb4", 10); ctx.strokeStyle = "#7dffb4"; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(bx, by); ctx.quadraticCurveTo(b.x + sg * (70 + Math.sin(T * 2.4) * 8), b.y - 30 * an, tx, ty); ctx.stroke(); nglow(); ctx.strokeStyle = "#0f3a2a"; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(bx, by); ctx.quadraticCurveTo(b.x + sg * (70 + Math.sin(T * 2.4) * 8), b.y - 30 * an, tx, ty); ctx.stroke();
    }
    tentaculo(-1, ti); tentaculo(1, td);
    if (!cue.muerto) { glow("#7dffb4", 10); ctx.strokeStyle = "#7dffb4"; ctx.lineWidth = 46; ctx.beginPath(); ctx.moveTo(b.x, b.y + 8); ctx.quadraticCurveTo(b.x + Math.sin(T * 1.2) * 14, b.y - 56 * an, hx, hy + 10); ctx.stroke(); nglow(); ctx.strokeStyle = "#0f3a2a"; ctx.lineWidth = 40; ctx.beginPath(); ctx.moveTo(b.x, b.y + 8); ctx.quadraticCurveTo(b.x + Math.sin(T * 1.2) * 14, b.y - 56 * an, hx, hy + 10); ctx.stroke(); var tn = tinta(cue); if (tn) { ctx.strokeStyle = tn; ctx.stroke(); } ctx.strokeStyle = "rgba(125,255,180,.25)"; ctx.lineWidth = 3; for (var s = 1; s < 5; s++) { var u = s / 5; ctx.beginPath(); ctx.arc(b.x + (hx - b.x) * u, b.y - (112 * an) * u + 10, 18, Math.PI, 0); ctx.stroke(); } }
    if (!cab.muerto) {
      glow("#7dffb4", 14); ctx.strokeStyle = "#7dffb4"; ctx.fillStyle = "#12422f"; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(hx, hy, 36, 29, 0, 0, 6.3); ctx.fill(); ctx.stroke(); nglow();
      var tc = tinta(cab); if (tc) { ctx.fillStyle = tc; ctx.beginPath(); ctx.ellipse(hx, hy, 36, 29, 0, 0, 6.3); ctx.fill(); }
      var mx = G.j.x < b.x ? -1 : 1; ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(hx + mx * 12, hy - 7, 8, 0, 6.3); ctx.fill(); ctx.fillStyle = "#ff4d4d"; ctx.beginPath(); ctx.arc(hx + mx * 14, hy - 7, 4, 0, 6.3); ctx.fill();
      ctx.strokeStyle = "#fff"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(hx + mx * 4, hy + 12); for (var d = 0; d < 6; d++) ctx.lineTo(hx + mx * (4 + d * 5), hy + 12 + (d % 2 ? 6 : 0)); ctx.stroke();
    } else { ctx.strokeStyle = "#4a6a5a"; ctx.beginPath(); ctx.arc(hx, hy, 20, 0, 6.3); ctx.stroke(); }
    ctx.restore();
  }
  function dJugador(G, T) {
    var j = G.j; if (!j.vivo) return;
    var ang = ST.aim && ST.aim.on ? ST.aim.ang : .6, flip = Math.cos(ang) < 0;
    ctx.save(); ctx.translate(j.x, j.y); glow("#00e5ff", 10); ctx.strokeStyle = "#00e5ff"; ctx.lineWidth = 2.2; ctx.fillStyle = "#08243a";
    rr(-17, -9, 34, 9, 4); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.arc(0, -10, 10, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.save(); ctx.translate(0, -14); ctx.rotate(-ang + (flip ? Math.PI : 0)); var rc = ST.retro > 0 ? ST.retro * 30 : 0; if (flip) ctx.scale(1, -1); ctx.fillStyle = "#0e3a5a"; rr(2 - rc, -3, 26, 6, 2); ctx.fill(); ctx.stroke(); ctx.restore();
    nglow(); if (j.escudo) { ctx.strokeStyle = "rgba(125,255,180," + (.5 + Math.sin(T * 4) * .2) + ")"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, -12, 24, 0, 6.3); ctx.stroke(); }
    ctx.restore();
  }
  function dMarcas(T) {
    for (var i = marcas.length - 1; i >= 0; i--) {
      var m = marcas[i]; m.t += 1 / 60; if (m.t > m.vida) { marcas.splice(i, 1); continue; }
      var k = 1 - m.t / m.vida; ctx.strokeStyle = m.tipo === "golpe" ? "rgba(255,77,77," + k + ")" : "rgba(125,255,180," + k + ")"; ctx.lineWidth = 2;
      for (var r = 0; r < 3; r++) { ctx.beginPath(); ctx.ellipse(m.x, m.y, 14 + ((m.t * 40 + r * 14) % 42), 5 + ((m.t * 12 + r * 4) % 12), 0, 0, 6.3); ctx.stroke(); }
      if (m.tipo === "golpe") { ctx.fillStyle = "rgba(255,77,77," + k * .8 + ")"; ctx.beginPath(); ctx.moveTo(m.x, m.y - 40); ctx.lineTo(m.x - 8, m.y - 56); ctx.lineTo(m.x + 8, m.y - 56); ctx.fill(); }
      if (Math.random() < .3) escombro(m.x + (Math.random() - .5) * 30, m.y, 1, "#1a2a5a", 60);
    }
  }

  // ---------- Dibujo general ----------
  function trayectoria(G, ang, pot) {
    var n = [7, 12, 20, 34][G.mira] || 7, v = Math.max(.08, Math.min(1, pot)) * M.VMAX, x = G.j.x + Math.cos(ang) * 22, y = G.j.y - 20 - Math.sin(ang) * 22, vx = Math.cos(ang) * v, vy = -Math.sin(ang) * v, out = [], DT = 1 / 120;
    for (var i = 0; i < 4000 && out.length < n; i++) {
      vx += G.viento * DT; vy += M.GRAV * DT; x += vx * DT; y += vy * DT; if (i % 7 === 0) out.push([x, y]);
      if (y >= H || x < -40 || x > W + 40) break; if (i > 6 && G.ter.sol(x, y)) break;
    }
    return out;
  }
  var tempo = 0;
  function dibuja() {
    var G = ST.G, T = tempo; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = "#05060f"; ctx.fillRect(0, 0, cv.width, cv.height);
    var sx = 0, sy = 0; if (ST.shake > .3) { sx = (Math.random() - .5) * ST.shake; sy = (Math.random() - .5) * ST.shake; }
    ctx.setTransform(L.sc * L.dpr, 0, 0, L.sc * L.dpr, L.ox * L.dpr + sx * L.sc * L.dpr, L.oy * L.dpr + sy * L.sc * L.dpr);
    ctx.save(); ctx.beginPath(); ctx.rect(-20, -20, W + 40, H + 40); ctx.clip();
    ctx.drawImage(sky, 0, 0);
    if (!G) { ctx.restore(); return; }
    pintaTerreno(G); ctx.drawImage(tcan, 0, 0);
    ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = .9; ctx.imageSmoothingEnabled = true; ctx.drawImage(rsmall, -2, -2, W + 4, H + 4); ctx.drawImage(rsmall, 0, 0, W, H); ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";
    for (var f = 0; f < G.fuego.length; f++) { var fz = G.fuego[f]; for (var q = 0; q < 6; q++) { var fx = fz.x + Math.sin(T * 5 + q * 2) * fz.r * .7, fy = fz.y - Math.abs(Math.sin(T * 7 + q)) * 14; ctx.fillStyle = "rgba(255," + (80 + q * 25) + ",30,.7)"; ctx.beginPath(); ctx.arc(fx, fy, 6 + (q % 3) * 2, 0, 6.3); ctx.fill(); } }
    dMarcas(T);
    G.bosses.forEach(function (b) { if (!b.ui) b.ui = { anim: b.oculto ? 0 : 1, retro: 0 }; if (b.tipo === "tanque") dTanque(b, T); else if (b.tipo === "fortaleza") dFortaleza(b, T); else dKraken(b, T); });
    dJugador(G, T);
    // proyectiles
    for (var i = 0; i < G.pr.length; i++) {
      var p = G.pr[i]; if (!p.tr) p.tr = []; p.tr.push([p.x, p.y]); if (p.tr.length > 18) p.tr.shift(); var col = COL[p.arma] || "#fff";
      ctx.globalCompositeOperation = "lighter"; ctx.lineCap = "round";
      for (var k = 1; k < p.tr.length; k++) { ctx.strokeStyle = col; ctx.globalAlpha = k / p.tr.length * .8; ctx.lineWidth = (p.hijo ? 2 : 3.5) * k / p.tr.length + .5; ctx.beginPath(); ctx.moveTo(p.tr[k - 1][0], p.tr[k - 1][1]); ctx.lineTo(p.tr[k][0], p.tr[k][1]); ctx.stroke(); }
      ctx.globalAlpha = 1; var rad = p.arma === "nuke" ? 8 : p.hijo ? 3 : p.arma === "bala" ? 2.5 : p.arma === "mortero" ? 7 : 5; var gr = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, rad * 2.6); gr.addColorStop(0, "#fff"); gr.addColorStop(.35, col); gr.addColorStop(1, "rgba(0,0,0,0)"); ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(p.x, p.y, rad * 2.6, 0, 6.3); ctx.fill(); ctx.globalCompositeOperation = "source-over";
    }
    // partículas
    for (i = 0; i < parts.length; i++) { var pa = parts[i], a = 1 - pa.t / pa.vida; if (pa.add) { ctx.globalCompositeOperation = "lighter"; ctx.fillStyle = pa.col; ctx.globalAlpha = Math.max(0, a); ctx.beginPath(); ctx.arc(pa.x, pa.y, pa.tam * (.4 + a * .6), 0, 6.3); ctx.fill(); ctx.globalCompositeOperation = "source-over"; } else if (pa.humo) { ctx.fillStyle = "rgba(110,110,150," + Math.max(0, a * .35) + ")"; ctx.beginPath(); ctx.arc(pa.x, pa.y, pa.tam * (1.6 - a * .6), 0, 6.3); ctx.fill(); } else { ctx.globalAlpha = Math.max(0, a); ctx.fillStyle = pa.col; ctx.fillRect(pa.x - pa.tam / 2, pa.y - pa.tam / 2, pa.tam, pa.tam); } ctx.globalAlpha = 1; }
    for (i = 0; i < flashes.length; i++) { var fl = flashes[i], ka = 1 - fl.t / fl.vida, g2 = ctx.createRadialGradient(fl.x, fl.y, 0, fl.x, fl.y, fl.r); g2.addColorStop(0, "rgba(255,255,255," + ka + ")"); g2.addColorStop(.4, "rgba(255,170,80," + ka * .6 + ")"); g2.addColorStop(1, "rgba(255,77,0,0)"); ctx.globalCompositeOperation = "lighter"; ctx.fillStyle = g2; ctx.beginPath(); ctx.arc(fl.x, fl.y, fl.r, 0, 6.3); ctx.fill(); ctx.globalCompositeOperation = "source-over"; }
    for (i = 0; i < rings.length; i++) { var rg = rings[i], kr = rg.t / rg.vida; ctx.strokeStyle = rg.col; ctx.globalAlpha = 1 - kr; ctx.lineWidth = 4 * (1 - kr) + 1; ctx.beginPath(); ctx.arc(rg.x, rg.y, rg.r * (.3 + kr * 1.1), 0, 6.3); ctx.stroke(); ctx.globalAlpha = 1; }
    // apuntado
    if (ST.aim && ST.aim.on && G.fase === "jugador") {
      var ai = ST.aim, tr = trayectoria(G, ai.ang, ai.pot), col2 = COL[ST.arma];
      ctx.globalCompositeOperation = "lighter"; for (i = 0; i < tr.length; i++) { ctx.globalAlpha = 1 - i / (tr.length + 2); ctx.fillStyle = col2; ctx.beginPath(); ctx.arc(tr[i][0], tr[i][1], 3.2 - i * .04, 0, 6.3); ctx.fill(); } ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = "#fff"; ctx.font = "700 13px 'IBM Plex Sans', sans-serif"; ctx.textAlign = "center"; var deg = Math.round((ai.ang * 180 / Math.PI + 360) % 360); ctx.fillText(Math.round(ai.pot * 100) + "% · " + deg + "°", G.j.x, G.j.y - 52);
    }
    ctx.textAlign = "center"; for (i = 0; i < textos.length; i++) { var tx = textos[i], kt = tx.t / 1.1; ctx.globalAlpha = Math.max(0, 1 - kt * kt); ctx.fillStyle = tx.col; ctx.font = "700 " + tx.tam + "px 'IBM Plex Sans', sans-serif"; ctx.strokeStyle = "#05060f"; ctx.lineWidth = 3; ctx.strokeText(tx.txt, tx.x, tx.y); ctx.fillText(tx.txt, tx.x, tx.y); ctx.globalAlpha = 1; }
    ctx.restore();
  }
  function actualizaFx(dt) {
    var i; for (i = parts.length - 1; i >= 0; i--) { var p = parts[i]; p.t += dt; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.t >= p.vida) parts.splice(i, 1); }
    for (i = flashes.length - 1; i >= 0; i--) { flashes[i].t += dt; if (flashes[i].t >= flashes[i].vida) flashes.splice(i, 1); }
    for (i = rings.length - 1; i >= 0; i--) { rings[i].t += dt; if (rings[i].t >= rings[i].vida) rings.splice(i, 1); }
    for (i = textos.length - 1; i >= 0; i--) { textos[i].t += dt; textos[i].y -= 28 * dt; if (textos[i].t >= 1.1) textos.splice(i, 1); }
    ST.shake *= Math.pow(.02, dt); if (ST.retro > 0) ST.retro -= dt; for (i = ST.agenda.length - 1; i >= 0; i--) { ST.agenda[i].t -= dt; if (ST.agenda[i].t <= 0) { var f = ST.agenda[i].f; ST.agenda.splice(i, 1); f(); } }
    ST.G.bosses.forEach(function (b) { if (!b.ui) return; var tgt = b.oculto ? 0 : 1; b.ui.anim += (tgt - b.ui.anim) * Math.min(1, dt * 4.5); if (b.ui.retro > 0) b.ui.retro -= dt * 3; });
  }

  // ---------- Eventos del motor ----------
  function procesa(G) {
    for (var n = 0; n < G.ev.length; n++) {
      var e = G.ev[n];
      switch (e.k) {
        case "disparo": snd("disparo"); chispa(e.x, e.y, 8, COL[e.arma] || "#fff", 120, .25, 2, 50); if (!e.b) { ST.retro = .18; vibrar(12); } else { G.bosses.forEach(function (b) { if (b.ui) b.ui.retro = 1; }); ST.shake = Math.max(ST.shake, 3); } break;
        case "boom": boomFx(e); break;
        case "dmgB": texto(e.x + (Math.random() - .5) * 16, e.y - 10, "-" + Math.round(e.v), "#ffffff", 15); snd("hit"); break;
        case "dmgJ": texto(e.x, e.y, "-" + Math.round(e.v), "#ff4d4d", 18); vibrar(60); ST.shake = Math.max(ST.shake, 8); break;
        case "escudo": texto(e.x, e.y, "¡Escudo!", "#7dffb4", 16); snd("metal"); break;
        case "parte": (function (e) { flashes.push({ x: e.x, y: e.y, r: e.r * 3, t: 0, vida: .5 }); chispa(e.x, e.y, 30, "#ffb04d", 260, .8, 3, 400); escombro(e.x, e.y, 14, e.tipo === "fortaleza" ? "#4a3c12" : e.tipo === "kraken" ? "#0f3a2a" : "#3a1c6e", 280); humo(e.x, e.y, 6); texto(e.x, e.y - 26, "¡" + etiqueta(e.id) + " destruido!", "#ffe14d", 15); snd("metal"); vibrar(90); ST.shake = Math.max(ST.shake, 12); ST.hold = Math.max(ST.hold, .1); })(e); break;
        case "jefeMuere": (function (e) { ST.slow = 1.6; for (var i = 0; i < 9; i++) (function (i) { ST.agenda.push({ t: i * .16, f: function () { var x = e.x + (Math.random() - .5) * 120, y = e.y + (Math.random() - .3) * 90; boomFx({ x: x, y: y, r: 50 + Math.random() * 40, dueno: "b" }); chispa(x, y, 20, "#ffb04d", 300, .9, 3, 300); } }); })(i); texto(e.x, e.y - 50, "¡JEFE DERROTADO!", "#7dffb4", 24); snd("rugido"); vibrar(200); })(e); break;
        case "mueveJefe": humo(e.x, e.y, 3); break;
        case "furia": texto(e.x, e.y - 40, "¡FURIA!", "#ff4d4d", 22); snd("rugido"); ST.shake = 10; break;
        case "aviso": marcas.push({ x: e.x, y: e.y, t: 0, vida: e.tipo === "golpe" ? 1.4 : 1.8, tipo: e.tipo }); snd("tic"); break;
        case "emerge": chispa(e.x, e.y, 30, "#7dffb4", 200, .8, 3, 300); escombro(e.x, e.y, 18, "#1a2a5a", 300); snd("rugido"); ST.shake = 12; vibrar(80); break;
        case "sumerge": humo(e.x, e.y, 6); escombro(e.x, e.y, 8, "#1a2a5a", 120); break;
        case "golpe": ST.shake = 12; chispa(e.x, e.y, 24, "#ff4d4d", 220, .7, 3, 300); break;
        case "fuego": snd("tic"); break;
        case "racimo": chispa(e.x, e.y, 10, "#ffe14d", 100, .3, 2, 0); snd("hit"); break;
        case "muereJ": (function (e) { for (var i = 0; i < 4; i++) boomFx({ x: e.x + (Math.random() - .5) * 30, y: e.y + (Math.random() - .5) * 20, r: 40, dueno: "b" }); texto(e.x, e.y - 40, "¡Destruido!", "#ff4d4d", 22); snd("mal"); vibrar(250); })(e); break;
        case "turno": avisoHud(e.n === 1 ? "¡Tu turno!" : "Tu turno · " + e.n, 1100); armasUI(); break;
        default: break;
      }
    }
    G.ev.length = 0;
  }
  var ETQ = { orugas: "Orugas", casco: "Casco", torre: "Torre", canon: "Cañón", azotea: "Azotea", cuello: "Cuello", cabeza: "Cabeza", tentI: "Tentáculo", tentD: "Tentáculo" };
  function etiqueta(id) { return ETQ[id] || (id.indexOf("piso") === 0 ? "Piso" : id); }

  // ---------- HUD ----------
  var ultBosses = -1, avisoT = 0;
  function avisoHud(txt, ms) { var a = $("h-aviso"); a.textContent = txt; a.hidden = false; clearTimeout(avisoT); avisoT = setTimeout(function () { a.hidden = true; }, ms || 1500); }
  function armasUI() {
    var G = ST.G; if (!G) return; var cont = $("h-armas"), prev = cont.getAttribute("data-k"), key = M.ORDEN_ARMAS.map(function (a) { return (G.mun[a] === Infinity ? "i" : G.mun[a]) + (ST.arma === a ? "*" : ""); }).join(",") + G.fase;
    if (prev === key) return; cont.setAttribute("data-k", key); cont.textContent = "";
    M.ORDEN_ARMAS.forEach(function (id, i) {
      var A = M.ARMAS[id], n = G.mun[id], b = document.createElement("button"); b.type = "button"; b.className = "ar-arma"; b.setAttribute("role", "radio"); b.setAttribute("aria-checked", ST.arma === id ? "true" : "false"); b.style.setProperty("--c", A.col); b.disabled = !(n > 0); b.title = A.desc;
      b.innerHTML = "<b>" + (n === Infinity ? "∞" : n) + "</b>" + A.n; b.addEventListener("click", function () { ST.arma = id; snd("click"); armasUI(); }); cont.appendChild(b);
    });
  }
  function actualizaHud() {
    var G = ST.G; if (!G) return;
    $("h-turno").textContent = "Turno " + G.turno + " / " + G.mision.turnos; var t = Math.ceil(Math.max(0, G.timer)); var tm = $("h-timer"); tm.textContent = G.fase === "jugador" ? t : "—"; tm.classList.toggle("urge", G.fase === "jugador" && G.timer <= 5);
    if (G.fase === "jugador" && G.timer <= 5 && Math.ceil(G.timer) !== ST.ultTic) { ST.ultTic = Math.ceil(G.timer); snd("tic"); }
    var vp = Math.max(0, G.j.hp / G.j.max) * 100; $("h-vida").style.width = vp + "%"; $("h-vtxt2").textContent = Math.round(G.j.hp); $("h-escudo").hidden = !G.j.escudo;
    $("h-comb").style.width = Math.max(0, G.j.fuel / G.j.fuelMax) * 100 + "%";
    var w = G.viento, pc = Math.abs(w) / 60; $("h-vtxt").textContent = Math.round(Math.abs(w)); var fl = $("h-vflecha"); fl.setAttribute("transform", w < 0 ? "translate(60 0) scale(-1 1)" : ""); fl.style.opacity = .35 + Math.min(1, pc) * .65;
    var bc = $("h-bosses"); if (ultBosses !== G.bosses.length) { ultBosses = G.bosses.length; bc.textContent = ""; G.bosses.forEach(function (b) { var d = document.createElement("div"); d.className = "ar-boss"; d.innerHTML = NOMBRE_JEFE[b.tipo] + "<b><i></i></b>"; bc.appendChild(d); }); }
    for (var i = 0; i < G.bosses.length; i++) { var bb = G.bosses[i], el = bc.children[i]; if (!el) continue; el.firstChild.nodeValue = NOMBRE_JEFE[bb.tipo] + (bb.oculto && bb.vivo ? " (bajo tierra)" : ""); el.querySelector("i").style.width = Math.max(0, M.vidaRel(bb)) * 100 + "%"; }
    $("h-salta").disabled = G.fase !== "jugador"; $("h-izq").disabled = $("h-der").disabled = G.fase !== "jugador"; armasUI();
  }

  // ---------- Combate ----------
  function empezar(id) {
    audioInit(); ST.mision = id; var G = M.nuevo(id, sv); ST.G = G; ST.fin = false; ST.pausa = false; ST.aim = null; ST.mov = 0; ST.arma = "misil"; ST.slow = 0; ST.hold = 0; ST.agenda = []; ST.ultTic = -1; ST.combate = true;
    parts.length = rings.length = flashes.length = textos.length = marcas.length = 0; ultBosses = -1;
    G.ter.sucio = { x0: 0, y0: 0, x1: W, y1: H }; tctx.clearRect(0, 0, W, H); rctx.clearRect(0, 0, W, H); t32.fill(0); r32.fill(0); pintaCielo(id * 7 + 3);
    $("menu").hidden = true; $("fin").hidden = true; $("pausa").hidden = true; $("hud").hidden = false; escena.classList.add("combate"); $("h-armas").removeAttribute("data-k");
    avisoHud(G.mision.n, 1800); actualizaHud();
  }
  function abandonaGuarda() { if (ST.G) { for (var k in ST.G.mun) if (k !== "misil" && ST.G.mun[k] !== Infinity) sv.municion[k] = ST.G.mun[k]; guardar(); } }
  function mostrarFin() {
    var G = ST.G, r = G.res, esc = $("fin-in"), gan = 0; ST.fin = true; abandonaGuarda(); gan = M.premio(sv, G); guardar(); $("hud").hidden = true;
    var M0 = G.mision, sig = r.ok && M0.id < M.MISIONES.length;
    esc.innerHTML = "<h3 class='" + (r.ok ? "ok" : "mal") + "'>" + (r.ok ? "¡Victoria!" : "Derrota") + "</h3><p>" + M0.n + " · " + r.turnos + " turnos · " + Math.round(r.dano) + " de daño recibido</p>" +
      (r.ok ? "<ul><li>" + (r.obj[0] ? "✔" : "✘") + " Ganar en " + M0.turnos + " turnos o menos</li><li>" + (r.obj[1] ? "✔" : "✘") + " No recibir daño</li></ul>" : "<p>El jefe sigue en pie. Prueba otra arma o cambia de posición.</p>") +
      "<p style='color:#ffe14d;font-weight:700'>+" + gan + " monedas" + (r.bono ? " · +2 " + M.ARMAS[r.bono].n : "") + "</p><div class='ar-botones'>" + (sig ? "<button type='button' class='ar-prim' id='f-sig'>Siguiente misión</button>" : "") + "<button type='button' id='f-rep'" + (sig ? "" : " class='ar-prim'") + ">Reintentar</button><button type='button' id='f-menu'>Menú y tienda</button></div>";
    $("fin").hidden = false; snd(r.ok ? "gana" : "mal"); if (r.ok) snd("moneda");
    if (sig) $("f-sig").addEventListener("click", function () { snd("click"); empezar(M0.id + 1); });
    $("f-rep").addEventListener("click", function () { snd("click"); empezar(M0.id); });
    $("f-menu").addEventListener("click", function () { snd("click"); salirCombate(); });
  }
  function salirCombate() { abandonaGuarda(); ST.G = null; ST.combate = false; escena.classList.remove("combate"); $("hud").hidden = true; $("fin").hidden = true; $("pausa").hidden = true; abrirMenu(); }

  // ---------- Menú ----------
  var tabAct = "mis", selMis = 1;
  function abrirMenu() { $("menu").hidden = false; ST.G = null; pintaCielo(5); dibuja(); mostrarTab(tabAct); $("m-mon").textContent = sv.monedas; }
  function mostrarTab(t) {
    tabAct = t; ["mis", "tie", "aju"].forEach(function (k) { $("t-" + k).setAttribute("aria-selected", k === t); $("p-" + k).hidden = k !== t; });
    $("m-mon").textContent = sv.monedas; if (t === "mis") pMisiones(); else if (t === "tie") pTienda(); else pAjustes();
  }
  function desbloqueada(id) { return id === 1 || (sv.misiones[id - 1] && sv.misiones[id - 1].ok); }
  function pMisiones() {
    var p = $("p-mis"); p.textContent = ""; var g = document.createElement("div"); g.className = "ar-mis-grid";
    M.MISIONES.forEach(function (m) {
      var st = sv.misiones[m.id], b = document.createElement("button"); b.type = "button"; b.className = "ar-mis"; b.setAttribute("aria-pressed", selMis === m.id); b.disabled = !desbloqueada(m.id);
      b.innerHTML = "<b>" + m.id + ". " + m.n + "</b><small>" + m.jefes.map(function (j) { return NOMBRE_JEFE[j.t]; }).join(" + ") + "</small><span class='est'>" + (st && st.ok ? "★" + (st.obj[0] ? "★" : "☆") + (st.obj[1] ? "★" : "☆") : desbloqueada(m.id) ? "☆☆☆" : "🔒") + "</span>";
      b.addEventListener("click", function () { selMis = m.id; snd("click"); pMisiones(); }); g.appendChild(b);
    });
    var wrap = document.createElement("div"); wrap.className = "ar-mis-wrap"; wrap.appendChild(g); p.appendChild(wrap); var m = M.MISIONES[selMis - 1], st2 = sv.misiones[m.id] || { ok: false, obj: [false, false] }, d = document.createElement("div"); d.className = "ar-det";
    d.innerHTML = "<h4>" + m.id + ". " + m.n + "</h4><p>" + m.hist + "</p><ul><li>" + (st2.obj[0] ? "✔" : "○") + " Ganar en " + m.turnos + " turnos o menos (+60)</li><li>" + (st2.obj[1] ? "✔" : "○") + " No recibir daño (+60)</li></ul><p>Recompensa: " + m.rec + " monedas" + (st2.ok ? " (repetir da menos)" : "") + " · Viento hasta " + m.viento + "</p>";
    var bt = document.createElement("button"); bt.type = "button"; bt.className = "ar-prim"; bt.textContent = "Combatir"; bt.addEventListener("click", function () { snd("click"); empezar(m.id); }); d.appendChild(bt); wrap.appendChild(d);
  }
  function pTienda() {
    var p = $("p-tie"), h = "<div class='ar-tie'><h4>Mejoras permanentes</h4><div class='ar-items'>";
    M.TIENDA.mejoras.forEach(function (m) { var lv = sv.mejoras[m.id] || 0, max = m.precios.length, pips = ""; for (var i = 0; i < max; i++) pips += i < lv ? "●" : "○"; h += "<div class='ar-item'><b>" + m.n + "</b><span class='ar-pips'>" + pips + "</span><small>" + m.desc + "</small><button type='button' data-m='" + m.id + "'" + (lv >= max || sv.monedas < m.precios[lv] ? " disabled" : "") + ">" + (lv >= max ? "Máximo" : "Comprar · " + m.precios[lv]) + "</button></div>"; });
    h += "</div><h4>Munición</h4><div class='ar-items'>"; M.TIENDA.municion.forEach(function (m) { h += "<div class='ar-item'><b>" + m.n + "</b><small>Tienes " + (sv.municion[m.id] || 0) + " · " + M.ARMAS[m.id].desc + "</small><button type='button' data-a='" + m.id + "'" + (sv.monedas < m.precio ? " disabled" : "") + ">Comprar · " + m.precio + "</button></div>"; }); h += "</div></div>";
    p.innerHTML = h;
    p.querySelectorAll("button[data-m]").forEach(function (b) { b.addEventListener("click", function () { if (M.comprarMejora(sv, b.getAttribute("data-m"))) { snd("moneda"); guardar(); mostrarTab("tie"); } }); });
    p.querySelectorAll("button[data-a]").forEach(function (b) { b.addEventListener("click", function () { if (M.comprarMun(sv, b.getAttribute("data-a"))) { snd("moneda"); guardar(); mostrarTab("tie"); } }); });
  }
  function pAjustes() {
    var p = $("p-aju"); p.className = "ar-aju"; p.innerHTML = "<label><input type='checkbox' id='a-snd'" + (sv.sonido ? " checked" : "") + "> Sonido</label><label><input type='checkbox' id='a-vib'" + (sv.vibra ? " checked" : "") + "> Vibración al recibir impactos</label><button type='button' id='a-borrar'>Borrar progreso</button>";
    $("a-snd").addEventListener("change", function () { sv.sonido = this.checked; guardar(); audioInit(); }); $("a-vib").addEventListener("change", function () { sv.vibra = this.checked; guardar(); });
    $("a-borrar").addEventListener("click", function () { if (confirm("¿Borrar todo el progreso, las monedas y las mejoras?")) { sv = M.guardadoNuevo(); guardar(); mostrarTab("aju"); } });
  }
  $("t-mis").addEventListener("click", function () { snd("click"); mostrarTab("mis"); }); $("t-tie").addEventListener("click", function () { snd("click"); mostrarTab("tie"); }); $("t-aju").addEventListener("click", function () { snd("click"); mostrarTab("aju"); });

  // ---------- Entrada ----------
  function logico(e) { var r = cv.getBoundingClientRect(); return { x: ((e.clientX - r.left) - L.ox) / L.sc, y: ((e.clientY - r.top) - L.oy) / L.sc }; }
  cv.addEventListener("pointerdown", function (e) {
    var G = ST.G; if (!G || ST.pausa || G.fase !== "jugador" || !G.j.vivo) return; audioInit(); var p = logico(e); ST.aim = { sx: p.x, sy: p.y, on: false, ang: .8, pot: 0, id: e.pointerId }; try { cv.setPointerCapture(e.pointerId); } catch (_) {}
  });
  cv.addEventListener("pointermove", function (e) {
    var a = ST.aim; if (!a || e.pointerId !== a.id) return; var p = logico(e), dx = a.sx - p.x, dy = a.sy - p.y, d = Math.hypot(dx, dy);
    a.pot = Math.min(1, d / 170); a.on = d > 14; if (a.on) a.ang = Math.atan2(-dy, dx);
  });
  function suelta(e) {
    var a = ST.aim; if (!a || (e && e.pointerId !== a.id)) return; ST.aim = null; var G = ST.G;
    if (!G || !a.on || a.pot < .1 || G.fase !== "jugador") return; if (!M.disparar(G, ST.arma, a.ang, a.pot)) { avisoHud("Sin munición", 900); ST.arma = "misil"; } if (G.mun[ST.arma] <= 0) ST.arma = "misil"; armasUI();
  }
  cv.addEventListener("pointerup", suelta); cv.addEventListener("pointercancel", function () { ST.aim = null; });
  function liga(id, dir) { var b = $(id); b.addEventListener("pointerdown", function (e) { e.preventDefault(); ST.mov = dir; try { b.setPointerCapture(e.pointerId); } catch (_) {} }); var fin = function () { ST.mov = 0; }; b.addEventListener("pointerup", fin); b.addEventListener("pointercancel", fin); b.addEventListener("pointerleave", fin); }
  liga("h-izq", -1); liga("h-der", 1);
  $("h-salta").addEventListener("click", function () { if (ST.G) { M.pasarTurno(ST.G); snd("click"); } });
  $("h-pausa").addEventListener("click", function () { pausar(true); });
  function pausar(v) { if (!ST.G || ST.G.fase === "fin") return; ST.pausa = v; $("pausa").hidden = !v; ST.mov = 0; ST.aim = null; }
  $("p-seguir").addEventListener("click", function () { pausar(false); });
  $("p-aband").addEventListener("click", function () { salirCombate(); });
  $("g-salir").addEventListener("click", function () { salirCombate(); });
  document.addEventListener("keydown", function (e) {
    if (escena.hidden) return; var G = ST.G;
    if (e.key === "Escape") { if (G && !ST.pausa) pausar(true); else if (G) pausar(false); return; }
    if (!G || ST.pausa) return; if (e.key === "ArrowLeft") ST.mov = -1; else if (e.key === "ArrowRight") ST.mov = 1;
    else if (e.key >= "1" && e.key <= "6") { var id = M.ORDEN_ARMAS[+e.key - 1]; if (G.mun[id] > 0) { ST.arma = id; armasUI(); } }
  });
  document.addEventListener("keyup", function (e) { if (e.key === "ArrowLeft" || e.key === "ArrowRight") ST.mov = 0; });
  document.addEventListener("visibilitychange", function () { if (document.hidden) pausar(true); });

  // ---------- Bucle y ajuste de pantalla ----------
  function ajusta() {
    var w = escena.clientWidth || window.innerWidth, h = escena.clientHeight || window.innerHeight, dpr = Math.min(window.devicePixelRatio || 1, 2);
    L.dpr = dpr; L.w = w; L.h = h; L.sc = Math.min(w / W, h / H); L.ox = (w - W * L.sc) / 2; L.oy = (h - H * L.sc) / 2; cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
  }
  window.addEventListener("resize", ajusta); window.addEventListener("orientationchange", function () { setTimeout(ajusta, 250); });
  var raf = 0;
  function bucle(ts) {
    raf = requestAnimationFrame(bucle); var dt = Math.min(.05, (ts - ST.ult) / 1000 || 0); ST.ult = ts; var G = ST.G;
    if (!G) { tempo += dt; if (!$("menu").hidden) { /* fondo del menú */ } return; }
    tempo += dt; var vertical = L.h > L.w && L.w < 700; if (!ST.pausa && !vertical) {
      if (ST.hold > 0) { ST.hold -= dt; }
      else { var k = ST.slow > 0 ? .3 : 1; ST.slow = Math.max(0, ST.slow - dt); var d = dt * k; if (ST.mov) M.mover(G, ST.mov, dt); M.paso(G, d); procesa(G); actualizaFx(d); }
      if (G.fase === "fin" && !ST.fin && ST.agenda.length === 0 && ST.slow <= 0) mostrarFin();
    }
    dibuja(); actualizaHud();
  }
  function abre() {
    escena.hidden = false; document.documentElement.style.overflow = "hidden"; ajusta(); abrirMenu(); audioInit();
    try { if (escena.requestFullscreen) escena.requestFullscreen().then(function () { if (screen.orientation && screen.orientation.lock) screen.orientation.lock("landscape").catch(function () {}); }).catch(function () {}); } catch (e) {}
    if (!raf) raf = requestAnimationFrame(bucle);
  }
  function cierra() {
    ST.G = null; escena.hidden = true; escena.classList.remove("combate"); document.documentElement.style.overflow = ""; if (document.fullscreenElement && document.exitFullscreen) { try { document.exitFullscreen(); } catch (e) {} }
    cancelAnimationFrame(raf); raf = 0; try { if (screen.orientation && screen.orientation.unlock) screen.orientation.unlock(); } catch (e) {}
  }
  $("b-jugar").addEventListener("click", abre); $("m-salir").addEventListener("click", cierra);
  document.addEventListener("fullscreenchange", function () { if (!document.fullscreenElement && !escena.hidden && ST.G) pausar(true); });
  window.__ar = { ST: ST, M: M, sv: function () { return sv; }, empezar: empezar, abre: abre, pausar: pausar, tab: mostrarTab };
})();
