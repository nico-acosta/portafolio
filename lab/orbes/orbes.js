(function () {
  "use strict";

  // ===== Personalización: cambia estos textos a gusto =====
  var CONFIG = {
    nombre: "Karol",
    titulo: "Orbes de {nombre}",
    // Mensajes que aparecen al llegar a cada orbe (número = nivel, del 1 al 11)
    mensajes: {
      5: "Hay cosas que juntas brillan más.",
      7: "Gracias por hacer mis días más luminosos.",
      9: "Contigo todo se acomoda.",
      11: "Eres mi persona favorita, {nombre}."
    },
    final: "¡Lo lograste, {nombre}! Esta luz es tuya.",
    perder: "Se llenó, pero siempre se puede empezar de nuevo."
  };

  var $ = function (id) { return document.getElementById(id); };
  var KEY = "lab-orbes-v1";
  var W = 360, H = 640, LEFT = 14, RIGHT = 346, FLOOR = 620, DANGER = 152, SPAWN_Y = 74;
  var G = 2000, DT = 1 / 60, SUB = 4;
  var COLORS = ["#00e5ff", "#3d8bff", "#8a5cff", "#ff4df0", "#ff3d81", "#ff7a3d", "#ffb300", "#f2ff3d", "#7dff4d", "#19ffb0", "#ffffff"];
  var MAXL = COLORS.length - 1;
  var RAD = COLORS.map(function (_, i) { return 14 * Math.pow(1.21, i); });
  var reducir = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  var cv = $("lienzo"), ctx = cv.getContext("2d");
  var K = 1, cuerpos = [], brillos = [];
  var orbs = [], parts = [], anillos = [], textos = [], estrellas = [], corazones = [], nebulosas = [];
  var estado = "menu", T = 0, acc = 0, last = 0;
  var score = 0, best = 0, combo = 0, ultimaFusion = -9, comboVer = 0, maxNivel = 0;
  var actual = 0, siguiente = 0, aim = W / 2, cooldown = 0, sosteniendo = false;
  var temblor = 0, pulso = 0, rojo = 0, limpiando = 0, limpiaT = 0, ultimoTok = 0;
  var cfg = { sonido: true, musica: true };

  function guardado() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  function guardar() { try { localStorage.setItem(KEY, JSON.stringify({ best: best, sonido: cfg.sonido, musica: cfg.musica })); } catch (e) {} }
  function txt(s) { return String(s).replace(/\{nombre\}/g, CONFIG.nombre); }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function rgb(h) { var n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
  function mezcla(h, t) { var c = rgb(h); return [Math.round(c[0] + (255 - c[0]) * t), Math.round(c[1] + (255 - c[1]) * t), Math.round(c[2] + (255 - c[2]) * t)]; }
  function rgba(c, a) { return "rgba(" + c[0] + "," + c[1] + "," + c[2] + "," + a + ")"; }
  function corazon(c, x, y, s) {
    c.beginPath(); c.moveTo(x, y + s * .38);
    c.bezierCurveTo(x + s * 1.0, y - s * .2, x + s * .55, y - s * .95, x, y - s * .38);
    c.bezierCurveTo(x - s * .55, y - s * .95, x - s * 1.0, y - s * .2, x, y + s * .38); c.closePath();
  }

  // ======================= Audio =======================
  var ac = null, master, fx, musicaG, musicaT = 0, paso = 0;
  var PENTA = [0, 2, 4, 7, 9];
  function nota(i) { return 220 * Math.pow(2, (12 * Math.floor(i / 5) + PENTA[i % 5]) / 12); }
  function audio() {
    if (ac) { if (ac.state === "suspended") ac.resume(); return ac; }
    var A = window.AudioContext || window.webkitAudioContext; if (!A) return null;
    ac = new A();
    var comp = ac.createDynamicsCompressor(); master = ac.createGain(); master.gain.value = .8; master.connect(comp); comp.connect(ac.destination);
    fx = ac.createGain(); var d = ac.createDelay(1), fb = ac.createGain(), lp = ac.createBiquadFilter();
    d.delayTime.value = .24; fb.gain.value = .38; lp.type = "lowpass"; lp.frequency.value = 2200;
    fx.connect(d); d.connect(lp); lp.connect(fb); fb.connect(d); lp.connect(master);
    musicaG = ac.createGain(); musicaG.gain.value = cfg.musica ? 1 : 0; musicaG.connect(master); musicaG.connect(fx);
    return ac;
  }
  function tono(f, t0, dur, vol, tipo, envio, dest) {
    if (!ac) return;
    var o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + (t0 || 0);
    o.type = tipo || "sine"; o.frequency.setValueAtTime(f, t);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(dest || master); if (envio) { var s = ac.createGain(); s.gain.value = envio; g.connect(s); s.connect(fx); }
    o.start(t); o.stop(t + dur + .05);
  }
  function sfxFusion(nivel, comb) {
    if (!cfg.sonido || !audio()) return;
    var i = nivel + Math.min(comb - 1, 3), f = nota(i);
    tono(f, 0, .5, .22, "triangle", .5); tono(f * 2, 0, .35, .09, "sine", .6);
    if (nivel >= 5) { tono(nota(i + 2), .07, .45, .14, "triangle", .6); tono(nota(i + 4), .14, .55, .12, "sine", .7); }
    if (nivel >= 8) { tono(nota(i + 7), .21, .7, .1, "sine", .8); }
  }
  function sfxSoltar() {
    if (!cfg.sonido || !audio()) return;
    var t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain();
    o.type = "sine"; o.frequency.setValueAtTime(560, t); o.frequency.exponentialRampToValueAtTime(300, t + .09);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.13, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + .12);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + .15);
  }
  function sfxTok(v, r) {
    if (!cfg.sonido || !ac || T - ultimoTok < .06) return; ultimoTok = T;
    tono(Math.max(70, 190 - r * 1.4), 0, .09, Math.min(.12, v / 3200), "sine");
  }
  function sfxFinal() {
    if (!cfg.sonido || !audio()) return;
    for (var i = 0; i < 9; i++) tono(nota(5 + i * 2), i * .08, .9, .14, "triangle", .7);
  }
  function sfxPerder() {
    if (!cfg.sonido || !audio()) return;
    [9, 7, 4, 2, 0].forEach(function (n, i) { tono(nota(n), i * .13, .6, .14, "triangle", .5); });
  }
  var ACORDES = [[220, 277.2, 329.6, 440], [185, 220, 277.2, 370], [146.8, 185, 220, 293.7], [164.8, 207.7, 246.9, 329.6]];
  function musicaOn() {
    if (musicaT || !ac || !cfg.musica) return;
    musicaT = setInterval(function () {
      if (!ac || !musicaG) return;
      var ch = ACORDES[Math.floor(paso / 8) % 4], pat = [0, 2, 1, 3, 2, 3, 1, 2], f = ch[pat[paso % 8]];
      tono(f, 0, 1.6, .06, "sine", .7, musicaG); if (paso % 8 === 0) tono(ch[0] / 2, 0, 2.6, .07, "triangle", .2, musicaG);
      paso++;
    }, 420);
  }
  function musicaOff() { clearInterval(musicaT); musicaT = 0; }

  // ======================= Sprites =======================
  function cuerpo(l) {
    if (cuerpos[l]) return cuerpos[l];
    var r = RAD[l], s = Math.ceil((2 * r + 8) * K), c = document.createElement("canvas"); c.width = c.height = s;
    var x = c.getContext("2d"), col = COLORS[l], cx = s / 2, k = K, rr = r * k;
    var g = x.createRadialGradient(cx - rr * .3, cx - rr * .35, rr * .1, cx, cx, rr);
    g.addColorStop(0, rgba(mezcla(col, .55), .95)); g.addColorStop(.55, rgba(rgb(col), .6)); g.addColorStop(1, rgba(rgb(col), .92));
    x.fillStyle = g; x.beginPath(); x.arc(cx, cx, rr, 0, 7); x.fill();
    x.lineWidth = Math.max(2, rr * .07); x.strokeStyle = rgba(mezcla(col, .7), .95); x.beginPath(); x.arc(cx, cx, rr - x.lineWidth / 2, 0, 7); x.stroke();
    x.fillStyle = rgba([255, 255, 255], .45); corazon(x, cx, cx + rr * .04, rr * .42); x.fill();
    x.fillStyle = rgba([255, 255, 255], .55); x.beginPath(); x.ellipse(cx - rr * .42, cx - rr * .5, rr * .2, rr * .1, -.7, 0, 7); x.fill();
    return (cuerpos[l] = c);
  }
  function brillo(l) {
    if (brillos[l]) return brillos[l];
    var r = RAD[l], s = Math.ceil(r * 5.2 * K), c = document.createElement("canvas"); c.width = c.height = s;
    var x = c.getContext("2d"), m = s / 2, g = x.createRadialGradient(m, m, r * K * .6, m, m, m);
    g.addColorStop(0, rgba(rgb(COLORS[l]), .5)); g.addColorStop(.35, rgba(rgb(COLORS[l]), .16)); g.addColorStop(1, rgba(rgb(COLORS[l]), 0));
    x.fillStyle = g; x.fillRect(0, 0, s, s);
    return (brillos[l] = c);
  }

  // ======================= Efectos =======================
  function chispas(x, y, col, n, vel) {
    if (reducir) n = Math.ceil(n / 3);
    for (var i = 0; i < n && parts.length < 700; i++) {
      var a = Math.random() * 6.283, v = rnd(.25, 1) * vel;
      parts.push({ x: x, y: y, px: x, py: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - vel * .15, life: rnd(.5, 1.1), max: 1, w: rnd(1.5, 3.4), c: Math.random() < .3 ? [255, 255, 255] : rgb(col) });
    }
  }
  function anillo(x, y, col, r) { anillos.push({ x: x, y: y, r: r * .6, max: r * 2.6, life: 1, c: rgb(col) }); }
  function texto(x, y, t, col, tam) { textos.push({ x: x, y: y, t: t, c: col, s: tam, life: 1 }); }

  function iniciaFondo() {
    estrellas = []; corazones = []; nebulosas = [];
    for (var i = 0; i < 70; i++) estrellas.push({ x: rnd(0, W), y: rnd(0, H), r: rnd(.4, 1.4), f: rnd(0, 6), v: rnd(.8, 2.6) });
    for (i = 0; i < 12; i++) corazones.push({ x: rnd(0, W), y: rnd(0, H), s: rnd(4, 10), vy: rnd(8, 22), f: rnd(0, 6), c: COLORS[[3, 4, 2, 0][i % 4]] });
    nebulosas = [{ x: 80, y: 200, r: 200, c: [138, 92, 255], v: .13 }, { x: 290, y: 430, r: 220, c: [255, 77, 240], v: .1 }, { x: 180, y: 600, r: 200, c: [0, 229, 255], v: .12 }];
  }
  function actualizaFx(dt) {
    var i, p;
    for (i = parts.length - 1; i >= 0; i--) {
      p = parts[i]; p.life -= dt; if (p.life <= 0) { parts.splice(i, 1); continue; }
      p.px = p.x; p.py = p.y; p.vy += 520 * dt; p.vx *= .985; p.x += p.vx * dt; p.y += p.vy * dt;
    }
    for (i = anillos.length - 1; i >= 0; i--) { p = anillos[i]; p.life -= dt * 2.2; p.r += (p.max - p.r) * Math.min(1, dt * 9); if (p.life <= 0) anillos.splice(i, 1); }
    for (i = textos.length - 1; i >= 0; i--) { p = textos[i]; p.life -= dt * 1.1; p.y -= 34 * dt; if (p.life <= 0) textos.splice(i, 1); }
    for (i = 0; i < corazones.length; i++) { p = corazones[i]; p.y -= p.vy * dt; p.f += dt; if (p.y < -12) { p.y = H + 12; p.x = rnd(0, W); } }
    for (i = 0; i < nebulosas.length; i++) { p = nebulosas[i]; p.x += Math.sin(T * p.v + i) * 6 * dt; p.y += Math.cos(T * p.v * 1.3 + i) * 5 * dt; }
    temblor = Math.max(0, temblor - dt * 22); pulso = Math.max(0, pulso - dt * 1.6); comboVer = Math.max(0, comboVer - dt);
    for (i = 0; i < orbs.length; i++) if (orbs[i].pop > 0) orbs[i].pop = Math.max(0, orbs[i].pop - dt * 3.2);
  }

  // ======================= Juego =======================
  function sorteo() { var r = Math.random() * 100; return r < 34 ? 0 : r < 64 ? 1 : r < 86 ? 2 : r < 96 ? 3 : 4; }
  function nuevoOrbe(l, x, y) {
    var r = RAD[l]; return { x: x, y: y, vx: 0, vy: 0, l: l, r: r, m: r * r, nac: T, pop: 0, over: 0, muerto: false };
  }
  function reinicia() {
    orbs = []; parts = []; anillos = []; textos = []; score = 0; combo = 0; ultimaFusion = -9; maxNivel = 0; T = 0; acc = 0; cooldown = .3; rojo = 0; limpiando = 0;
    actual = sorteo(); siguiente = sorteo(); aim = W / 2; $("toast").classList.remove("show");
  }
  function empieza() {
    audio(); reinicia(); estado = "play"; $("ov").hidden = true; musicaOn(); canvasFoco();
  }
  function canvasFoco() { try { cv.focus({ preventScroll: true }); } catch (e) {} }
  function soltar() {
    if (estado !== "play" || cooldown > 0) return;
    var r = RAD[actual], x = Math.max(LEFT + r, Math.min(RIGHT - r, aim)), o = nuevoOrbe(actual, x, SPAWN_Y);
    o.vy = 60; o.pop = .35; orbs.push(o); actual = siguiente; siguiente = sorteo(); cooldown = .5; sfxSoltar();
  }

  function contacto(a, b, imp) {
    var dx = b.x - a.x, dy = b.y - a.y, rr = a.r + b.r, d2 = dx * dx + dy * dy;
    if (d2 >= rr * rr) return;
    if (d2 < 1e-6) { dx = rnd(-.01, .01); dy = -.01; d2 = dx * dx + dy * dy; }
    var d = Math.sqrt(d2), nx = dx / d, ny = dy / d, pen = rr - d, ia = 1 / a.m, ib = 1 / b.m, s = ia + ib, c = pen * .5;
    a.x -= nx * c * ia / s; a.y -= ny * c * ia / s; b.x += nx * c * ib / s; b.y += ny * c * ib / s;
    var rvx = b.vx - a.vx, rvy = b.vy - a.vy, vn = rvx * nx + rvy * ny;
    if (vn < 0) {
      var e = vn < -140 ? .12 : 0, j = -(1 + e) * vn / s;
      a.vx -= j * ia * nx; a.vy -= j * ia * ny; b.vx += j * ib * nx; b.vy += j * ib * ny;
      var tx = -ny, ty = nx, vt = rvx * tx + rvy * ty, jt = -vt / s, lim = .3 * j; jt = Math.max(-lim, Math.min(lim, jt));
      a.vx -= jt * ia * tx; a.vy -= jt * ia * ty; b.vx += jt * ib * tx; b.vy += jt * ib * ty;
      if (imp && -vn > 220) imp.push([-vn, Math.min(a.r, b.r)]);
    }
  }
  function fisica(h, imp) {
    var n = orbs.length, i, j, o;
    for (i = 0; i < n; i++) { o = orbs[i]; o.vy += G * h; o.x += o.vx * h; o.y += o.vy * h; o.vx *= .9997; o.vy *= .9997; }
    for (var it = 0; it < 4; it++) {
      for (i = 0; i < n; i++) {
        o = orbs[i];
        if (o.x - o.r < LEFT) { o.x = LEFT + o.r; if (o.vx < 0) o.vx = 0; o.vy *= .995; }
        if (o.x + o.r > RIGHT) { o.x = RIGHT - o.r; if (o.vx > 0) o.vx = 0; o.vy *= .995; }
        if (o.y + o.r > FLOOR) { o.y = FLOOR - o.r; if (o.vy > 140 && imp) imp.push([o.vy, o.r]); if (o.vy > 0) o.vy = o.vy > 140 ? -o.vy * .1 : 0; o.vx *= .985; }
      }
      for (i = 0; i < n; i++) for (j = i + 1; j < n; j++) contacto(orbs[i], orbs[j], it === 0 ? imp : null);
    }
  }
  function fusiona(a, b) {
    var x = (a.x + b.x) / 2, y = (a.y + b.y) / 2, l = a.l;
    a.muerto = b.muerto = true;
    combo = T - ultimaFusion < 1.1 ? combo + 1 : 1; ultimaFusion = T;
    if (l === MAXL) {
      score += 5000 * combo; for (var k = 0; k < 6; k++) { chispas(x + rnd(-60, 60), y + rnd(-60, 60), COLORS[(k * 2) % 10], 40, 520); anillo(x + rnd(-40, 40), y + rnd(-40, 40), COLORS[(k * 3) % 10], 80); }
      texto(x, y, "+" + 5000 * combo, "#ffffff", 30); temblor = 16; pulso = 1.5; sfxFinal(); toast(CONFIG.final); return null;
    }
    var o = nuevoOrbe(l + 1, x, y); o.vx = (a.vx + b.vx) * .3; o.vy = (a.vy + b.vy) * .3; o.pop = 1; orbs.push(o);
    var pts = (l + 1) * (l + 1) * 10 * combo; score += pts;
    var col = COLORS[l + 1], fuerza = 160 + l * 60;
    chispas(x, y, col, 14 + l * 5, fuerza); anillo(x, y, col, o.r); pulso = Math.min(1.4, pulso + .25 + l * .07);
    if (l >= 3) temblor = Math.max(temblor, Math.min(14, 2 + l * 1.4));
    texto(x, y - o.r * .6, "+" + pts, col, 15 + Math.min(14, l * 1.6));
    if (combo >= 2) comboVer = 1.4;
    sfxFusion(l, combo);
    if (l + 2 > maxNivel) { maxNivel = l + 2; if (CONFIG.mensajes[maxNivel]) toast(CONFIG.mensajes[maxNivel]); }
    return o;
  }
  function fusiones() {
    var n = orbs.length, i, j, a, b;
    for (i = 0; i < n; i++) {
      a = orbs[i]; if (a.muerto) continue;
      for (j = i + 1; j < n; j++) {
        b = orbs[j]; if (b.muerto || a.l !== b.l) continue;
        var dx = b.x - a.x, dy = b.y - a.y, rr = a.r + b.r + 1.5;
        if (dx * dx + dy * dy < rr * rr) { fusiona(a, b); break; }
      }
    }
    orbs = orbs.filter(function (o) { return !o.muerto; });
  }
  function toast(t) { var e = $("toast"); e.textContent = txt(t); e.classList.remove("show"); void e.offsetWidth; e.classList.add("show"); }

  function derrota() {
    if (estado !== "play") return;
    estado = "limpia"; limpiaT = 0; limpiando = 1; sfxPerder(); temblor = 10;
    if (score > best) { best = score; guardar(); }
  }
  function paso1(dt) {
    var imp = [];
    T += dt; cooldown = Math.max(0, cooldown - dt);
    for (var s = 0; s < SUB; s++) fisica(dt / SUB, imp);
    fusiones();
    for (var i = 0; i < imp.length && i < 3; i++) sfxTok(imp[i][0], imp[i][1]);
    var alerta = 0;
    for (i = 0; i < orbs.length; i++) {
      var o = orbs[i];
      if (T - o.nac > 1.2 && o.y - o.r < DANGER && Math.abs(o.vy) < 70) { o.over += dt; if (o.over > alerta) alerta = o.over; } else o.over = Math.max(0, o.over - dt * 2);
      if (o.over > 2.4) { derrota(); return; }
    }
    rojo = alerta;
  }
  function pasoLimpieza(dt) {
    limpiaT += dt;
    var cuantos = Math.max(1, Math.ceil(orbs.length / 18));
    while (cuantos-- > 0 && orbs.length) {
      var k = Math.floor(Math.random() * orbs.length), o = orbs.splice(k, 1)[0];
      chispas(o.x, o.y, COLORS[o.l], 8 + o.l * 2, 260); anillo(o.x, o.y, COLORS[o.l], o.r * .8);
      if (cfg.sonido && ac && Math.random() < .35) tono(nota(rnd(2, 12) | 0), 0, .3, .05, "sine", .4);
    }
    if (!orbs.length && limpiaT > .5) {
      estado = "fin"; limpiando = 0;
      $("ov-t").textContent = "¡Fin!";
      var p = $("ov-p"); p.textContent = ""; var b = document.createElement("div"); b.className = "pt"; b.textContent = score + " puntos";
      var m = document.createElement("div"); m.textContent = (score >= best && score > 0 ? "¡Nuevo récord! " : "Mejor: " + best + ". ") + txt(CONFIG.perder);
      p.appendChild(b); p.appendChild(m); $("ov-b").textContent = "Jugar de nuevo"; $("ov").hidden = false;
    }
  }

  // ======================= Dibujo =======================
  function fondo() {
    var g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#0a0620"); g.addColorStop(.55, "#0b0a2a"); g.addColorStop(1, "#05101f");
    ctx.fillStyle = g; ctx.fillRect(-20, -20, W + 40, H + 40);
    ctx.globalCompositeOperation = "lighter";
    nebulosas.forEach(function (n) {
      var gr = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, n.r), a = .16 + pulso * .1;
      gr.addColorStop(0, rgba(n.c, a)); gr.addColorStop(1, rgba(n.c, 0)); ctx.fillStyle = gr; ctx.fillRect(n.x - n.r, n.y - n.r, n.r * 2, n.r * 2);
    });
    estrellas.forEach(function (s) { ctx.fillStyle = "rgba(200,230,255," + (.25 + .35 * Math.sin(T * s.v + s.f) * .5 + .18) + ")"; ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 7); ctx.fill(); });
    corazones.forEach(function (c) { ctx.fillStyle = rgba(rgb(c.c), .12 + .06 * Math.sin(c.f * 2)); corazon(ctx, c.x + Math.sin(c.f) * 8, c.y, c.s); ctx.fill(); });
    ctx.globalCompositeOperation = "source-over";
  }
  function marco() {
    var a = .55 + pulso * .3;
    ctx.fillStyle = "rgba(8,10,34,.55)"; ctx.fillRect(LEFT, 104, RIGHT - LEFT, FLOOR - 104);
    ctx.save(); ctx.lineWidth = 2.5; ctx.strokeStyle = "rgba(0,229,255," + Math.min(1, a) + ")"; ctx.shadowColor = "#00e5ff"; ctx.shadowBlur = 14 + pulso * 14;
    ctx.beginPath(); ctx.moveTo(LEFT, 104); ctx.lineTo(LEFT, FLOOR); ctx.lineTo(RIGHT, FLOOR); ctx.lineTo(RIGHT, 104); ctx.stroke();
    ctx.strokeStyle = "rgba(255,77,240," + Math.min(1, a * .8) + ")"; ctx.shadowColor = "#ff4df0"; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(LEFT - 3, 104); ctx.lineTo(LEFT - 3, FLOOR + 3); ctx.lineTo(RIGHT + 3, FLOOR + 3); ctx.lineTo(RIGHT + 3, 104); ctx.stroke();
    ctx.restore();
    var al = .25 + Math.min(.75, rojo / 1.2 * .75) * (rojo > .2 ? .6 + .4 * Math.sin(T * 14) : 1);
    ctx.save(); ctx.setLineDash([8, 8]); ctx.lineDashOffset = -T * 20; ctx.lineWidth = 2; ctx.strokeStyle = "rgba(255,61,94," + al + ")"; ctx.shadowColor = "#ff3d5e"; ctx.shadowBlur = rojo > .2 ? 14 : 4;
    ctx.beginPath(); ctx.moveTo(LEFT, DANGER); ctx.lineTo(RIGHT, DANGER); ctx.stroke(); ctx.restore();
  }
  function dibujaOrbe(l, x, y, escala, alfa) {
    var b = brillo(l), c = cuerpo(l), bw = b.width / K, cw = c.width / K;
    ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = (alfa == null ? 1 : alfa) * (.8 + pulso * .15);
    ctx.drawImage(b, x - bw * escala / 2, y - bw * escala / 2, bw * escala, bw * escala);
    ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = alfa == null ? 1 : alfa;
    ctx.drawImage(c, x - cw * escala / 2, y - cw * escala / 2, cw * escala, cw * escala); ctx.globalAlpha = 1;
  }
  function elastico(p) { return 1 + Math.sin(p * 9) * p * p * .22; }
  function hud() {
    ctx.save(); ctx.shadowColor = "#00e5ff"; ctx.shadowBlur = 10; ctx.fillStyle = "#e8f1ff"; ctx.font = "700 11px 'IBM Plex Sans', sans-serif"; ctx.textAlign = "left";
    ctx.fillStyle = "#8fa0c8"; ctx.shadowBlur = 0; ctx.fillText("PUNTOS", 16, 20); ctx.textAlign = "right"; ctx.fillText("MEJOR", W - 16, 20);
    ctx.shadowBlur = 10; ctx.fillStyle = "#e8f1ff"; ctx.font = "700 26px 'Bricolage Grotesque', sans-serif"; ctx.textAlign = "left"; ctx.fillText(String(score), 16, 46);
    ctx.shadowColor = "#ff4df0"; ctx.textAlign = "right"; ctx.fillStyle = "#ffd1fa"; ctx.fillText(String(Math.max(best, score)), W - 16, 46); ctx.restore();
    ctx.fillStyle = "#8fa0c8"; ctx.font = "700 10px 'IBM Plex Sans', sans-serif"; ctx.textAlign = "center"; ctx.fillText("SIGUIENTE", W - 44, 62);
    dibujaOrbe(siguiente, W - 44, 82, .62, estado === "play" ? 1 : .4);
  }
  function dibuja() {
    ctx.setTransform(K, 0, 0, K, 0, 0);
    var sx = temblor > 0 && !reducir ? rnd(-temblor, temblor) * .5 : 0, sy = temblor > 0 && !reducir ? rnd(-temblor, temblor) * .5 : 0;
    ctx.save(); ctx.translate(sx, sy);
    fondo(); marco();
    var i, o, p;
    if (estado === "play") {
      var r = RAD[actual], x = Math.max(LEFT + r, Math.min(RIGHT - r, aim));
      ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.setLineDash([3, 8]); ctx.lineDashOffset = -T * 30; ctx.lineWidth = 1.6; ctx.strokeStyle = rgba(rgb(COLORS[actual]), cooldown > 0 ? .12 : .45);
      ctx.beginPath(); ctx.moveTo(x, SPAWN_Y + r); ctx.lineTo(x, FLOOR); ctx.stroke(); ctx.restore();
      dibujaOrbe(actual, x, SPAWN_Y, cooldown > 0 ? .75 + .25 * (1 - cooldown / .5) : 1, cooldown > 0 ? .55 : 1);
    }
    for (i = 0; i < orbs.length; i++) { o = orbs[i]; dibujaOrbe(o.l, o.x, o.y, o.pop > 0 ? elastico(1 - o.pop) * (.55 + .45 * (1 - o.pop)) : 1); }
    ctx.globalCompositeOperation = "lighter";
    for (i = 0; i < anillos.length; i++) { p = anillos[i]; ctx.lineWidth = 2 + 4 * p.life; ctx.strokeStyle = rgba(p.c, Math.max(0, p.life) * .8); ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.stroke(); }
    ctx.lineCap = "round";
    for (i = 0; i < parts.length; i++) { p = parts[i]; ctx.lineWidth = p.w * Math.min(1, p.life * 1.6); ctx.strokeStyle = rgba(p.c, Math.min(1, p.life * 1.6)); ctx.beginPath(); ctx.moveTo(p.px, p.py); ctx.lineTo(p.x + .01, p.y); ctx.stroke(); }
    ctx.globalCompositeOperation = "source-over";
    ctx.textAlign = "center";
    for (i = 0; i < textos.length; i++) { p = textos[i]; ctx.globalAlpha = Math.max(0, Math.min(1, p.life * 1.6)); ctx.font = "700 " + p.s + "px 'Bricolage Grotesque', sans-serif"; ctx.shadowColor = p.c; ctx.shadowBlur = 10; ctx.fillStyle = "#fff"; ctx.fillText(p.t, p.x, p.y); }
    ctx.shadowBlur = 0; ctx.globalAlpha = 1;
    if (comboVer > 0 && combo >= 2) {
      var k = Math.min(1, comboVer * 2), esc = 1 + (comboVer > 1.2 ? (comboVer - 1.2) * 2.2 : 0);
      ctx.save(); ctx.translate(W / 2, 400); ctx.scale(esc, esc); ctx.globalAlpha = k; ctx.font = "700 34px 'Bricolage Grotesque', sans-serif"; ctx.shadowColor = COLORS[Math.min(10, combo + 2)]; ctx.shadowBlur = 20; ctx.fillStyle = "#fff"; ctx.fillText("COMBO ×" + combo, 0, 0); ctx.restore();
    }
    hud();
    ctx.restore();
  }

  // ======================= Bucle =======================
  function ajusta() {
    var r = cv.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1), w = Math.max(1, Math.round(r.width * dpr));
    if (cv.width !== w) { cv.width = w; cv.height = Math.round(w * H / W); K = w / W; cuerpos = []; brillos = []; }
  }
  function cuadro(ts) {
    requestAnimationFrame(cuadro);
    var dt = Math.min(.05, Math.max(0, (ts - last) / 1000)); last = ts;
    ajusta();
    if (estado === "play") { acc += dt; var n = 0; while (acc >= DT && n++ < 5) { paso1(DT); acc -= DT; if (estado !== "play") break; } if (n >= 5) acc = 0; }
    else if (estado === "limpia") pasoLimpieza(dt);
    else T += dt;
    actualizaFx(dt);
    dibuja();
  }

  // ======================= Entrada =======================
  function xDe(ev) { var r = cv.getBoundingClientRect(); return (ev.clientX - r.left) / r.width * W; }
  cv.tabIndex = 0;
  cv.addEventListener("pointerdown", function (ev) { aim = xDe(ev); sosteniendo = true; try { cv.setPointerCapture(ev.pointerId); } catch (e) {} audio(); });
  cv.addEventListener("pointermove", function (ev) { if (ev.pointerType === "mouse" || sosteniendo) aim = xDe(ev); });
  cv.addEventListener("pointerup", function (ev) { if (!sosteniendo) return; sosteniendo = false; aim = xDe(ev); soltar(); });
  cv.addEventListener("pointercancel", function () { sosteniendo = false; });
  cv.addEventListener("keydown", function (ev) {
    if (ev.key === "ArrowLeft") { aim = Math.max(LEFT, aim - 14); ev.preventDefault(); }
    else if (ev.key === "ArrowRight") { aim = Math.min(RIGHT, aim + 14); ev.preventDefault(); }
    else if (ev.key === " " || ev.key === "ArrowDown" || ev.key === "Enter") { soltar(); ev.preventDefault(); }
  });
  $("ov-b").addEventListener("click", empieza);
  $("b-nuevo").addEventListener("click", function () { if (estado === "menu") return; if (estado === "play" && score > best) { best = score; guardar(); } empieza(); });
  function botones() {
    $("b-sonido").textContent = "Sonido: " + (cfg.sonido ? "sí" : "no"); $("b-sonido").setAttribute("aria-pressed", cfg.sonido);
    $("b-musica").textContent = "Música: " + (cfg.musica ? "sí" : "no"); $("b-musica").setAttribute("aria-pressed", cfg.musica);
  }
  $("b-sonido").addEventListener("click", function () { cfg.sonido = !cfg.sonido; botones(); guardar(); });
  $("b-musica").addEventListener("click", function () {
    cfg.musica = !cfg.musica; botones(); guardar();
    if (cfg.musica) { if (estado !== "menu" && audio()) { if (musicaG) musicaG.gain.value = 1; musicaOn(); } } else { if (musicaG) musicaG.gain.value = 0; musicaOff(); }
  });
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) { musicaOff(); if (ac) ac.suspend(); } else { if (ac) ac.resume(); if (cfg.musica && estado !== "menu") musicaOn(); last = performance.now(); }
  });

  // ======================= Arranque =======================
  var g0 = guardado();
  if (typeof g0.best === "number") best = g0.best;
  if (typeof g0.sonido === "boolean") cfg.sonido = g0.sonido;
  if (typeof g0.musica === "boolean") cfg.musica = g0.musica;
  botones(); iniciaFondo(); reinicia();
  var titulo = txt(CONFIG.titulo); $("or-titulo").textContent = titulo; $("ov-t").textContent = titulo; document.title = titulo + " · Lab · Nicolás Acosta";
  window.__orb = {
    get estado() { return estado; }, get score() { return score; }, get orbs() { return orbs; }, get best() { return best; }, get combo() { return combo; }, get maxNivel() { return maxNivel; },
    RAD: RAD, LIM: { LEFT: LEFT, RIGHT: RIGHT, FLOOR: FLOOR, DANGER: DANGER },
    aim: function (x) { aim = x; }, soltar: soltar, empieza: empieza,
    poner: function (l, x, y) { var o = nuevoOrbe(l, x, y); o.nac = T - 2; orbs.push(o); return o; },
    avanza: function (s) { var n = Math.round(s / DT); for (var i = 0; i < n; i++) { if (estado === "play") paso1(DT); else if (estado === "limpia") pasoLimpieza(DT); actualizaFx(DT); } cooldown = 0; }
  };
  requestAnimationFrame(function (t) { last = t; requestAnimationFrame(cuadro); });
})();
