(function () {
  "use strict";

  // ===== Personalización =====
  var CONFIG = { nombre: "Karol", titulo: "Orbes de {nombre}" };
  // k = cuándo sale: nivel (v = orbe alcanzado), bomba, combo, puntos (v = puntaje), fiebre, perder, dia, final
  var CAT = [
    { id: "n3", k: "nivel", v: 3, t: "Cada cosa pequeña contigo se vuelve grande." },
    { id: "n4", k: "nivel", v: 4, t: "Eres la mejor parte de mis días." },
    { id: "n5", k: "nivel", v: 5, t: "Hay cosas que juntas brillan más." },
    { id: "n6", k: "nivel", v: 6, t: "Contigo todo se acomoda, hasta mis días más desordenados." },
    { id: "n7", k: "nivel", v: 7, t: "Gracias por hacer mis días más luminosos." },
    { id: "n8", k: "nivel", v: 8, t: "Me encanta lo que somos cuando estamos juntos." },
    { id: "n9", k: "nivel", v: 9, t: "Contigo hasta lo difícil se siente liviano." },
    { id: "n10", k: "nivel", v: 10, t: "Si hubiera un récord de suerte, yo lo tendría por tenerte." },
    { id: "n11", k: "nivel", v: 11, t: "Eres mi persona favorita, {nombre}." },
    { id: "fin", k: "final", t: "¡Lo lograste, {nombre}! Esta luz es tuya." },
    { id: "b1", k: "bomba", t: "Desactivaste la bomba. Contigo todo se calma." },
    { id: "b2", k: "bomba", t: "Buenos reflejos, {nombre}. Así de bien cuidas lo que quieres." },
    { id: "b3", k: "bomba", t: "Tú sí sabes qué hacer cuando todo parece explotar." },
    { id: "b4", k: "bomba", t: "Esa bomba no tenía ninguna posibilidad contigo." },
    { id: "b5", k: "bomba", t: "Cuidar lo que importa: eso lo haces de maravilla." },
    { id: "c1", k: "combo", t: "¡Qué combo! Así de bien nos sale todo juntos." },
    { id: "c2", k: "combo", t: "Así se siente cuando todo encaja." },
    { id: "c3", k: "combo", t: "Otra vez la misma neurona. ¡Combo perfecto!" },
    { id: "c4", k: "combo", t: "Imparable, como mis ganas de verte." },
    { id: "p1", k: "puntos", v: 2000, t: "Cada punto es un motivo más para sonreír contigo." },
    { id: "p2", k: "puntos", v: 5000, t: "Me gustas más de lo que se puede medir." },
    { id: "p3", k: "puntos", v: 10000, t: "Si esto fuera un récord, igual te lo dedicaría." },
    { id: "p4", k: "puntos", v: 20000, t: "Ni los números alcanzan para lo que siento." },
    { id: "p5", k: "puntos", v: 40000, t: "Eres increíble, en el juego y fuera de él." },
    { id: "f1", k: "fiebre", t: "¡Fiebre! Pero de la buena: la que me das tú." },
    { id: "f2", k: "fiebre", t: "Así late mi corazón cuando te veo." },
    { id: "f3", k: "fiebre", t: "Modo fiebre, modo ganas de abrazarte." },
    { id: "l1", k: "perder", t: "Se llenó, pero siempre se puede empezar de nuevo." },
    { id: "l2", k: "perder", t: "Perder contigo también es ganar tiempo juntos." },
    { id: "l3", k: "perder", t: "Un intento más. Yo te espero." },
    { id: "l4", k: "perder", t: "No importa el puntaje, igual eres mi campeona." },
    { id: "d1", k: "dia", t: "Hoy también pensé en ti." },
    { id: "d2", k: "dia", t: "Que tengas un día tan lindo como tú." },
    { id: "d3", k: "dia", t: "Gracias por existir en mi vida." },
    { id: "d4", k: "dia", t: "Te escribiría mil mensajes, pero mejor te hice un juego." },
    { id: "d5", k: "dia", t: "Cada día contigo es mi favorito." },
    { id: "d6", k: "dia", t: "Seguimos compartiendo la misma neurona, ¿verdad?" }
  ];
  var HITOS = [2000, 5000, 10000, 20000, 40000];

  var $ = function (id) { return document.getElementById(id); };
  var KEY = "lab-orbes-v2";
  var W = 360, H = 640, LEFT = 14, RIGHT = 346, FLOOR = 620, DANGER = 152, SPAWN_Y = 74;
  var G = 2000, DT = 1 / 60, SUB = 4;
  var COLORS = ["#00e5ff", "#3d8bff", "#8a5cff", "#ff4df0", "#ff3d81", "#ff7a3d", "#ffb300", "#f2ff3d", "#7dff4d", "#19ffb0", "#ffffff"];
  var MAXL = COLORS.length - 1;
  var RAD = COLORS.map(function (_, i) { return 14 * Math.pow(1.21, i); });
  var reducir = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  var cv = $("lienzo"), ctx = cv.getContext("2d");
  var K = 1, cuerpos = [], grises = [], brillos = [];
  var orbs = [], parts = [], anillos = [], textos = [], estrellas = [], corazones = [], nebulosas = [], avisos = [];
  var estado = "menu", T = 0, acc = 0, last = 0, pausa = false;
  var score = 0, best = { t: 0, c: 0 }, combo = 0, ultimaFusion = -9, comboVer = 0, maxNivel = 0, hito = 0;
  var actual, siguiente, aim = W / 2, cooldown = 0, sosteniendo = false;
  var temblor = 0, pulso = 0, rojo = 0, limpiaT = 0, ultimoTok = 0, flash = 0, anuncio = null;
  var fiebreB = 0, fiebreT = 0, lento = 0, zx = W / 2, zy = H / 2, sismo = 0, sismoP = 0, oleadaVista = 1, ultToast = -9;
  var evt = { lluvia: 12, bomba: 18, temblor: 32 };
  var cfg = { sonido: true, musica: true, modo: "t" };
  var leidos = {};

  function guardado() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  function guardar() { try { localStorage.setItem(KEY, JSON.stringify({ best: best, sonido: cfg.sonido, musica: cfg.musica, modo: cfg.modo, leidos: leidos })); } catch (e) {} }
  function txt(s) { return String(s).replace(/\{nombre\}/g, CONFIG.nombre); }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function rgb(h) { var n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
  function mezcla(h, t) { var c = rgb(h); return [Math.round(c[0] + (255 - c[0]) * t), Math.round(c[1] + (255 - c[1]) * t), Math.round(c[2] + (255 - c[2]) * t)]; }
  function rgba(c, a) { return "rgba(" + c[0] + "," + c[1] + "," + c[2] + "," + a + ")"; }
  function caos() { return cfg.modo === "c"; }
  function oleada() { return Math.floor(T / 60) + 1; }
  function vibra(p) { if (!reducir && navigator.vibrate) { try { navigator.vibrate(p); } catch (e) {} } }
  function corazon(c, x, y, s) {
    c.beginPath(); c.moveTo(x, y + s * .38);
    c.bezierCurveTo(x + s * 1.0, y - s * .2, x + s * .55, y - s * .95, x, y - s * .38);
    c.bezierCurveTo(x - s * .55, y - s * .95, x - s * 1.0, y - s * .2, x, y + s * .38); c.closePath();
  }

  // ======================= Mensajes =======================
  function unlock(m) { if (!leidos[m.id]) { leidos[m.id] = 1; guardar(); cuentaMsgs(); } }
  function elige(k, v) {
    var c = CAT.filter(function (m) { return m.k === k && (v === undefined || m.v === v); });
    if (!c.length) return null;
    var nuevos = c.filter(function (m) { return !leidos[m.id]; }), l = nuevos.length ? nuevos : c;
    return l[Math.floor(Math.random() * l.length)];
  }
  function dice(k, v, fuerza) {
    if (!fuerza && T - ultToast < 2.6) return null;
    var m = elige(k, v); if (!m) return null;
    ultToast = T; unlock(m); toast(m.t); return m;
  }
  function toast(t) { var e = $("toast"); e.textContent = txt(t); e.classList.remove("show"); void e.offsetWidth; e.classList.add("show"); }
  function pista(m) {
    switch (m.k) {
      case "nivel": return "Llega al orbe " + m.v;
      case "bomba": return "Desactiva una bomba (modo Caótico)";
      case "combo": return "Encadena fusiones seguidas";
      case "puntos": return "Llega a " + m.v + " puntos";
      case "fiebre": return "Llena la barra de fiebre";
      case "perder": return "Termina una partida";
      case "dia": return "Abre el juego otro día";
      default: return "Fusiona dos orbes del último nivel";
    }
  }
  function cuentaMsgs() { var n = CAT.filter(function (m) { return leidos[m.id]; }).length; $("b-msgs").textContent = "Mensajes " + n + "/" + CAT.length; }
  function abreColeccion() {
    var ul = $("col-l"); ul.textContent = "";
    var n = CAT.filter(function (m) { return leidos[m.id]; }).length;
    $("col-n").textContent = "Descubiertos " + n + " de " + CAT.length;
    CAT.forEach(function (m) {
      var li = document.createElement("li");
      if (leidos[m.id]) { li.textContent = txt(m.t); } else { li.className = "bloq"; li.textContent = "🔒 " + pista(m); }
      ul.appendChild(li);
    });
    $("col").hidden = false; pausa = true; $("col-x").focus();
  }
  function mensajeDelDia() {
    var pool = CAT.filter(function (m) { return m.k === "dia"; }), d = new Date();
    var m = pool[(d.getFullYear() * 372 + d.getMonth() * 31 + d.getDate()) % pool.length]; unlock(m); return txt(m.t);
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
  function barrido(f0, f1, dur, vol, tipo, dest) {
    if (!ac) return; var t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain();
    o.type = tipo || "sine"; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(g); g.connect(dest || master); o.start(t); o.stop(t + dur + .05);
  }
  function ruido(dur, vol, f0, f1) {
    if (!ac) return; var t = ac.currentTime, n = Math.floor(ac.sampleRate * dur), buf = ac.createBuffer(1, n, ac.sampleRate), d = buf.getChannelData(0);
    for (var i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    var s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = buf; f.type = "lowpass";
    f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(master); s.start(t);
  }
  function son() { return cfg.sonido && audio(); }
  function sfxFusion(nivel, comb) {
    if (!son()) return;
    var i = nivel + Math.min(comb - 1, 3), f = nota(i);
    tono(f, 0, .5, .22, "triangle", .5); tono(f * 2, 0, .35, .09, "sine", .6);
    if (nivel >= 5) { tono(nota(i + 2), .07, .45, .14, "triangle", .6); tono(nota(i + 4), .14, .55, .12, "sine", .7); }
    if (nivel >= 8) tono(nota(i + 7), .21, .7, .1, "sine", .8);
  }
  function sfxSoltar() { if (son()) barrido(560, 300, .1, .13); }
  function sfxTok(v, r) { if (!cfg.sonido || !ac || T - ultimoTok < .06) return; ultimoTok = T; tono(Math.max(70, 190 - r * 1.4), 0, .09, Math.min(.12, v / 3200), "sine"); }
  function sfxFinal() { if (!son()) return; for (var i = 0; i < 9; i++) tono(nota(5 + i * 2), i * .08, .9, .14, "triangle", .7); }
  function sfxPerder() { if (!son()) return; [9, 7, 4, 2, 0].forEach(function (n, i) { tono(nota(n), i * .13, .6, .14, "triangle", .5); }); }
  function sfxTic(u) { if (son()) tono(900 + u * 900, 0, .06, .08 + u * .06, "square"); }
  function sfxBoom() { if (!son()) return; ruido(.7, .5, 2600, 90); barrido(140, 38, .6, .35, "sine"); }
  function sfxDesactiva() { if (!son()) return; [0, 4, 7, 9].forEach(function (n, i) { tono(nota(n + 5), i * .06, .5, .14, "triangle", .6); }); }
  function sfxAviso() { if (!son()) return; tono(660, 0, .12, .09, "square"); tono(495, .14, .16, .09, "square"); }
  function sfxTemblor() { if (!son()) return; ruido(2.8, .35, 380, 60); barrido(60, 38, 2.6, .25, "sine"); }
  function sfxOleada() { if (!son()) return; [0, 2, 4, 7, 9].forEach(function (n, i) { tono(nota(n + 3), i * .07, .4, .11, "triangle", .5); }); }
  function sfxFiebre() { if (!son()) return; for (var i = 0; i < 12; i++) tono(nota(4 + i), i * .04, .35, .1, "triangle", .6); }
  function sfxEnciende() { if (son()) { tono(nota(8), 0, .35, .12, "triangle", .6); tono(nota(10), .06, .35, .1, "sine", .6); } }
  var ACORDES = [[220, 277.2, 329.6, 440], [185, 220, 277.2, 370], [146.8, 185, 220, 293.7], [164.8, 207.7, 246.9, 329.6]];
  function intensidad() { return fiebreT > 0 ? 2 : caos() ? Math.min(1.6, (oleada() - 1) * .55) : 0; }
  function musicaTick() {
    var inten = intensidad();
    musicaT = setTimeout(musicaTick, fiebreT > 0 ? 250 : Math.max(300, 420 - 40 * Math.min(3, caos() ? oleada() - 1 : 0)));
    if (!ac || !musicaG || !cfg.musica || estado === "menu" || pausa) return;
    var ch = ACORDES[Math.floor(paso / 8) % 4], pat = [0, 2, 1, 3, 2, 3, 1, 2], f = ch[pat[paso % 8]];
    tono(f, 0, 1.6, .06, "sine", .7, musicaG); if (paso % 8 === 0) tono(ch[0] / 2, 0, 2.6, .07, "triangle", .2, musicaG);
    if (inten >= .5) tono(f * 2, .05, .5, .035, "triangle", .5, musicaG);
    if (inten >= 1 && paso % 2 === 0) barrido(120, 48, .2, .13, "sine", musicaG);
    paso++;
  }
  function musicaOn() { if (musicaT || !ac || !cfg.musica) return; musicaTick(); }
  function musicaOff() { clearTimeout(musicaT); musicaT = 0; }

  // ======================= Sprites =======================
  function cuerpo(l, gris) {
    var cache = gris ? grises : cuerpos;
    if (cache[l]) return cache[l];
    var r = RAD[l], s = Math.ceil((2 * r + 8) * K), c = document.createElement("canvas"); c.width = c.height = s;
    var x = c.getContext("2d"), col = gris ? "#8791b5" : COLORS[l], cx = s / 2, rr = r * K;
    var g = x.createRadialGradient(cx - rr * .3, cx - rr * .35, rr * .1, cx, cx, rr);
    g.addColorStop(0, rgba(mezcla(col, .45), gris ? .75 : .95)); g.addColorStop(.55, rgba(rgb(col), gris ? .35 : .6)); g.addColorStop(1, rgba(rgb(col), gris ? .6 : .92));
    x.fillStyle = g; x.beginPath(); x.arc(cx, cx, rr, 0, 7); x.fill();
    x.lineWidth = Math.max(2, rr * .07); x.strokeStyle = rgba(mezcla(col, .6), gris ? .7 : .95); x.beginPath(); x.arc(cx, cx, rr - x.lineWidth / 2, 0, 7); x.stroke();
    x.fillStyle = rgba([255, 255, 255], gris ? .18 : .45); corazon(x, cx, cx + rr * .04, rr * .42); x.fill();
    x.fillStyle = rgba([255, 255, 255], gris ? .3 : .55); x.beginPath(); x.ellipse(cx - rr * .42, cx - rr * .5, rr * .2, rr * .1, -.7, 0, 7); x.fill();
    return (cache[l] = c);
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
    var c = typeof col === "string" ? rgb(col) : col;
    for (var i = 0; i < n && parts.length < 800; i++) {
      var a = Math.random() * 6.283, v = rnd(.25, 1) * vel;
      parts.push({ x: x, y: y, px: x, py: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - vel * .15, life: rnd(.5, 1.1), w: rnd(1.5, 3.4), c: Math.random() < .3 ? [255, 255, 255] : c });
    }
  }
  function anillo(x, y, col, r) { anillos.push({ x: x, y: y, r: r * .6, max: r * 2.6, life: 1, c: typeof col === "string" ? rgb(col) : col }); }
  function texto(x, y, t, col, tam) { textos.push({ x: x, y: y, t: t, c: col, s: tam, life: 1 }); }
  function anuncia(t, col, dur) { anuncio = { t: dur || 1.8, max: dur || 1.8, txt: t, col: col || "#fff" }; }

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
    for (i = 0; i < corazones.length; i++) { p = corazones[i]; p.y -= p.vy * dt * (fiebreT > 0 ? 3 : 1); p.f += dt; if (p.y < -12) { p.y = H + 12; p.x = rnd(0, W); } }
    for (i = 0; i < nebulosas.length; i++) { p = nebulosas[i]; p.x += Math.sin(T * p.v + i) * 6 * dt; p.y += Math.cos(T * p.v * 1.3 + i) * 5 * dt; }
    temblor = Math.max(0, temblor - dt * 22); pulso = Math.max(0, pulso - dt * 1.6); comboVer = Math.max(0, comboVer - dt); flash = Math.max(0, flash - dt * 2.4);
    if (anuncio && (anuncio.t -= dt) <= 0) anuncio = null;
    for (i = 0; i < orbs.length; i++) if (orbs[i].pop > 0) orbs[i].pop = Math.max(0, orbs[i].pop - dt * 3.2);
    if (fiebreT > 0 && !reducir && Math.random() < .5) chispas(rnd(LEFT, RIGHT), rnd(300, FLOOR), COLORS[Math.floor(Math.random() * 10)], 1, 70);
  }

  // ======================= Juego =======================
  function apagadoProb() { return Math.min(.22, .1 + .02 * (oleada() - 1)); }
  function sorteo() {
    var r = Math.random() * 100, l = r < 34 ? 0 : r < 64 ? 1 : r < 86 ? 2 : r < 96 ? 3 : 4, q = Math.random(), tipo = "n";
    if (T > 8 && q < .04) { tipo = "a"; l = 2; }
    else if (caos() && q < .04 + apagadoProb()) { tipo = "x"; l = 1 + Math.floor(Math.random() * 3); }
    return { l: l, tipo: tipo };
  }
  function nuevoOrbe(l, x, y, tipo) {
    tipo = tipo || "n"; var r = tipo === "b" ? 22 : RAD[l];
    return { x: x, y: y, vx: 0, vy: 0, l: l, r: r, m: r * r * (tipo === "b" ? 1.4 : 1), nac: T, pop: 0, over: 0, muerto: false, tipo: tipo, fuse: 0, fuse0: 1, num: 99 };
  }
  function reinicia() {
    orbs = []; parts = []; anillos = []; textos = []; avisos = []; anuncio = null; score = 0; combo = 0; ultimaFusion = -9; maxNivel = 0; hito = 0; T = 0; acc = 0; cooldown = .3; rojo = 0;
    fiebreB = 0; fiebreT = 0; lento = 0; sismo = 0; sismoP = 0; oleadaVista = 1; ultToast = -9; flash = 0; pausa = false;
    evt = { lluvia: 12, bomba: 18, temblor: 32 };
    actual = sorteo(); siguiente = sorteo(); aim = W / 2; $("toast").classList.remove("show");
  }
  function empieza() {
    audio(); reinicia(); estado = "play"; $("ov").hidden = true; $("col").hidden = true; musicaOff(); musicaOn(); try { cv.focus({ preventScroll: true }); } catch (e) {}
  }
  function soltar() {
    if (estado !== "play" || cooldown > 0 || pausa) return;
    var r = RAD[actual.l], x = Math.max(LEFT + r, Math.min(RIGHT - r, aim)), o = nuevoOrbe(actual.l, x, SPAWN_Y, actual.tipo);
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
  function enciende(o) {
    o.tipo = "n"; o.pop = 1; chispas(o.x, o.y, COLORS[o.l], 12, 200); anillo(o.x, o.y, COLORS[o.l], o.r); sfxEnciende();
  }
  function fusiona(a, b, l) {
    var x = (a.x + b.x) / 2, y = (a.y + b.y) / 2;
    a.muerto = b.muerto = true;
    combo = T - ultimaFusion < 1.1 ? combo + 1 : 1; ultimaFusion = T;
    var mult = fiebreT > 0 ? 2 : 1;
    if (fiebreT <= 0) {
      fiebreB = Math.min(1, fiebreB + .07 + l * .012 + (combo > 1 ? .03 : 0));
      if (fiebreB >= 1) { fiebreT = 10; anuncia("¡FIEBRE!", "#ff4df0", 1.6); sfxFiebre(); dice("fiebre", undefined, true); vibra([30, 30, 30]); }
    }
    if (l === MAXL) {
      var gan = 5000 * combo * mult; score += gan;
      for (var k = 0; k < 6; k++) { chispas(x + rnd(-60, 60), y + rnd(-60, 60), COLORS[(k * 2) % 10], 40, 520); anillo(x + rnd(-40, 40), y + rnd(-40, 40), COLORS[(k * 3) % 10], 80); }
      texto(x, y, "+" + gan, "#ffffff", 30); temblor = 16; pulso = 1.5; sfxFinal(); dice("final", undefined, true); lento = 1.2; zx = x; zy = y; vibra([40, 30, 80]); return;
    }
    var o = nuevoOrbe(l + 1, x, y); o.vx = (a.vx + b.vx) * .3; o.vy = (a.vy + b.vy) * .3; o.pop = 1; orbs.push(o);
    var pts = (l + 1) * (l + 1) * 10 * combo * mult; score += pts;
    var col = COLORS[l + 1], fuerza = 160 + l * 60;
    chispas(x, y, col, 14 + l * 5, fuerza); anillo(x, y, col, o.r); pulso = Math.min(1.4, pulso + .25 + l * .07);
    if (l >= 3) temblor = Math.max(temblor, Math.min(14, 2 + l * 1.4));
    if (l >= 6) { lento = .5; zx = x; zy = y; vibra(20); }
    texto(x, y - o.r * .6, "+" + pts, col, 15 + Math.min(14, l * 1.6));
    if (combo >= 2) comboVer = 1.4;
    sfxFusion(l, combo);
    orbs.forEach(function (q) { if (q.tipo === "x" && !q.muerto && Math.hypot(q.x - x, q.y - y) < 110 + q.r) enciende(q); });
    if (combo === 3 || combo === 5) dice("combo");
    if (l + 2 > maxNivel) { maxNivel = l + 2; dice("nivel", maxNivel, true); }
  }
  function fusiones() {
    var n = orbs.length, i, j, a, b, ok, nr;
    for (i = 0; i < n; i++) {
      a = orbs[i]; if (a.muerto || (a.tipo !== "n" && a.tipo !== "a")) continue;
      for (j = i + 1; j < n; j++) {
        b = orbs[j]; if (b.muerto || (b.tipo !== "n" && b.tipo !== "a")) continue;
        if (a.tipo === "n" && b.tipo === "n") ok = a.l === b.l; else ok = a.tipo !== b.tipo;
        if (!ok) continue;
        nr = a.tipo === "n" ? a : b; if ((a.tipo === "a" || b.tipo === "a") && nr.l === MAXL) continue;
        var dx = b.x - a.x, dy = b.y - a.y, rr = a.r + b.r + 1.5;
        if (dx * dx + dy * dy < rr * rr) { fusiona(a, b, nr.l); break; }
      }
    }
    orbs = orbs.filter(function (o) { return !o.muerto; });
  }

  // ---- Bombas y eventos ----
  function bombaEn(x, y) {
    var mejor = null, md = 1e9;
    orbs.forEach(function (o) { if (o.tipo === "b" && !o.muerto) { var d = Math.hypot(o.x - x, o.y - y); if (d < o.r + 20 && d < md) { md = d; mejor = o; } } });
    return mejor;
  }
  function desactiva(b) {
    b.muerto = true; orbs = orbs.filter(function (o) { return !o.muerto; });
    var pts = 300 * oleada() * (fiebreT > 0 ? 2 : 1); score += pts;
    chispas(b.x, b.y, "#ff4d9a", 30, 320); anillo(b.x, b.y, "#ff4d9a", 40);
    for (var k = 0; k < 5; k++) texto(b.x + rnd(-34, 34), b.y + rnd(-30, 10), "♥", "#ff4d9a", rnd(16, 28));
    texto(b.x, b.y - 30, "+" + pts, "#ffd1fa", 22); sfxDesactiva(); vibra(25); dice("bomba", undefined, true);
  }
  function explota(b) {
    var R1 = 88, R2 = 240; b.muerto = true; flash = 1; temblor = 20; anillo(b.x, b.y, "#ff7a3d", 70); anillo(b.x, b.y, "#ff3d5e", 110);
    chispas(b.x, b.y, "#ff7a3d", 60, 620); chispas(b.x, b.y, "#ff3d5e", 30, 420);
    orbs.forEach(function (o) {
      if (o === b || o.muerto) return;
      var dx = o.x - b.x, dy = o.y - b.y, d = Math.hypot(dx, dy) || 1;
      if (d < R1 + o.r * .5) { o.muerto = true; chispas(o.x, o.y, o.tipo === "b" ? "#ff7a3d" : COLORS[o.l], 10, 260); }
      else if (d < R2) { var f = (1 - d / R2) * 1100; o.vx += dx / d * f; o.vy += dy / d * f - 250 * (1 - d / R2); }
    });
    sfxBoom(); vibra([120, 40, 60]);
  }
  function aviso(k, x, t) { avisos.push({ k: k, x: x, t: t || 1.1, t0: t || 1.1 }); }
  function lluvia() {
    var w = oleada(), n = 1 + (w >= 3 ? 1 : 0) + (w >= 5 ? 1 : 0), xs = [];
    for (var i = 0; i < n; i++) { var x = rnd(LEFT + 30, RIGHT - 30), ok = true; xs.forEach(function (q) { if (Math.abs(q - x) < 60) ok = false; }); if (ok) { xs.push(x); aviso("lluvia", x); } }
    sfxAviso();
  }
  function bomba() { aviso("bomba", rnd(LEFT + 36, RIGHT - 36), 1.2); sfxAviso(); }
  function temblorEvt() { anuncia("¡TEMBLOR!", "#ffb300", 1.4); aviso("temblor", 0, 1.3); sfxTemblor(); vibra([80, 50, 80, 50, 120]); }
  function eventos(dt) {
    var w = oleada();
    if (w !== oleadaVista) { oleadaVista = w; anuncia("OLEADA " + w, "#00e5ff", 1.8); sfxOleada(); }
    evt.lluvia -= dt; if (evt.lluvia <= 0) { lluvia(); evt.lluvia = Math.max(7, 14 - 1.3 * (w - 1)) * rnd(.85, 1.15); }
    evt.bomba -= dt; if (evt.bomba <= 0) { bomba(); evt.bomba = Math.max(9, 17 - 1.5 * (w - 1)) * rnd(.85, 1.15); }
    evt.temblor -= dt; if (evt.temblor <= 0) { temblorEvt(); evt.temblor = Math.max(16, 28 - 2 * (w - 1)) * rnd(.9, 1.15); }
  }
  function procesaAvisos(dt) {
    for (var i = avisos.length - 1; i >= 0; i--) {
      var a = avisos[i]; a.t -= dt; if (a.t > 0) continue; avisos.splice(i, 1);
      if (a.k === "lluvia") { var o = nuevoOrbe(Math.floor(rnd(0, 4)), a.x, 112); o.vy = 260; orbs.push(o); chispas(a.x, 108, COLORS[o.l], 8, 180); }
      else if (a.k === "bomba") { var b = nuevoOrbe(0, a.x, 114, "b"); b.vy = 140; b.fuse0 = b.fuse = Math.max(3, 5 - .25 * (oleada() - 1)); orbs.push(b); chispas(a.x, 108, "#ff3d5e", 12, 200); }
      else if (a.k === "temblor") { sismo = 1.8; sismoP = 0; }
    }
    if (sismo > 0) {
      sismo -= dt; temblor = Math.max(temblor, 8); sismoP -= dt;
      if (sismoP <= 0) { sismoP = .22; orbs.forEach(function (o) { o.vy -= rnd(180, 520); o.vx += rnd(-240, 240); }); }
    }
  }

  function bestActual() { return caos() ? best.c : best.t; }
  function guardaBest() { if (score > bestActual()) { if (caos()) best.c = score; else best.t = score; guardar(); } }
  function derrota() {
    if (estado !== "play") return;
    estado = "limpia"; limpiaT = 0; sfxPerder(); temblor = 10; avisos = []; sismo = 0; guardaBest();
  }
  function paso1(dt) {
    var imp = [], i, o;
    T += dt; cooldown = Math.max(0, cooldown - dt);
    for (var s = 0; s < SUB; s++) fisica(dt / SUB, imp);
    fusiones();
    var boom = [];
    for (i = 0; i < orbs.length; i++) {
      o = orbs[i]; if (o.tipo !== "b") continue;
      o.fuse -= dt; var num = Math.ceil(o.fuse);
      if (num !== o.num) { o.num = num; if (num > 0) sfxTic(1 - o.fuse / o.fuse0); }
      if (Math.random() < .5) chispas(o.x + o.r * .4, o.y - o.r - 5, "#ffb300", 1, 80);
      if (o.fuse <= 0) boom.push(o);
    }
    boom.forEach(explota); if (boom.length) orbs = orbs.filter(function (q) { return !q.muerto; });
    if (caos()) eventos(dt);
    procesaAvisos(dt);
    if (fiebreT > 0) { fiebreT -= dt; fiebreB = Math.max(0, fiebreT / 10); if (fiebreT <= 0) { fiebreT = 0; fiebreB = 0; } }
    else if (T - ultimaFusion > 3) fiebreB = Math.max(0, fiebreB - .04 * dt);
    if (hito < HITOS.length && score >= HITOS[hito]) { dice("puntos", HITOS[hito], true); hito++; }
    for (i = 0; i < imp.length && i < 3; i++) sfxTok(imp[i][0], imp[i][1]);
    var alerta = 0;
    for (i = 0; i < orbs.length; i++) {
      o = orbs[i]; if (o.tipo === "b") continue;
      if (T - o.nac > 1.2 && o.y - o.r < DANGER && Math.abs(o.vy) < 70) { o.over += dt; if (o.over > alerta) alerta = o.over; } else o.over = Math.max(0, o.over - dt * 2);
      if (o.over > 2.4) { derrota(); return; }
    }
    rojo = alerta;
  }
  function pasoLimpieza(dt) {
    limpiaT += dt;
    var cuantos = Math.max(1, Math.ceil(orbs.length / 18));
    while (cuantos-- > 0 && orbs.length) {
      var k = Math.floor(Math.random() * orbs.length), o = orbs.splice(k, 1)[0], c = o.tipo === "b" ? "#ff3d5e" : COLORS[o.l];
      chispas(o.x, o.y, c, 8 + o.l * 2, 260); anillo(o.x, o.y, c, o.r * .8);
      if (cfg.sonido && ac && Math.random() < .35) tono(nota(rnd(2, 12) | 0), 0, .3, .05, "sine", .4);
    }
    if (!orbs.length && limpiaT > .5) {
      estado = "fin"; musicaOff(); fiebreT = 0; fiebreB = 0;
      var m = elige("perder"); unlock(m);
      $("ov-t").textContent = "¡Fin!";
      var p = $("ov-p"); p.textContent = ""; var b = document.createElement("div"); b.className = "pt"; b.textContent = score + " puntos";
      var r = document.createElement("div"); r.textContent = (score >= bestActual() && score > 0 ? "¡Nuevo récord! " : "Mejor: " + bestActual() + ". ") + txt(m.t);
      p.appendChild(b); p.appendChild(r); $("ov-b").textContent = "Jugar de nuevo"; $("ov-dia").textContent = ""; $("ov").hidden = false;
    }
  }

  // ======================= Dibujo =======================
  function fh(i, a) { return "hsla(" + Math.floor((T * 90 + i * 120) % 360) + ",100%,60%," + a + ")"; }
  function fondo() {
    var g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#0a0620"); g.addColorStop(.55, "#0b0a2a"); g.addColorStop(1, "#05101f");
    ctx.fillStyle = g; ctx.fillRect(-20, -20, W + 40, H + 40);
    ctx.globalCompositeOperation = "lighter";
    nebulosas.forEach(function (n, i) {
      var gr = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, n.r), a = .16 + pulso * .1 + (fiebreT > 0 ? .14 : 0);
      gr.addColorStop(0, fiebreT > 0 ? fh(i, a) : rgba(n.c, a)); gr.addColorStop(1, fiebreT > 0 ? fh(i, 0) : rgba(n.c, 0)); ctx.fillStyle = gr; ctx.fillRect(n.x - n.r, n.y - n.r, n.r * 2, n.r * 2);
    });
    estrellas.forEach(function (s) { ctx.fillStyle = "rgba(200,230,255," + (.25 + .35 * Math.sin(T * s.v + s.f) * .5 + .18) + ")"; ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 7); ctx.fill(); });
    corazones.forEach(function (c) { ctx.fillStyle = rgba(rgb(c.c), .12 + .06 * Math.sin(c.f * 2) + (fiebreT > 0 ? .12 : 0)); corazon(ctx, c.x + Math.sin(c.f) * 8, c.y, c.s); ctx.fill(); });
    ctx.globalCompositeOperation = "source-over";
  }
  function marco() {
    var a = .55 + pulso * .3, f = fiebreT > 0;
    ctx.fillStyle = "rgba(8,10,34,.55)"; ctx.fillRect(LEFT, 104, RIGHT - LEFT, FLOOR - 104);
    ctx.save(); ctx.lineWidth = 2.5; ctx.strokeStyle = f ? fh(0, 1) : "rgba(0,229,255," + Math.min(1, a) + ")"; ctx.shadowColor = f ? fh(0, 1) : "#00e5ff"; ctx.shadowBlur = 14 + pulso * 14;
    ctx.beginPath(); ctx.moveTo(LEFT, 104); ctx.lineTo(LEFT, FLOOR); ctx.lineTo(RIGHT, FLOOR); ctx.lineTo(RIGHT, 104); ctx.stroke();
    ctx.strokeStyle = f ? fh(1, .9) : "rgba(255,77,240," + Math.min(1, a * .8) + ")"; ctx.shadowColor = f ? fh(1, 1) : "#ff4df0"; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(LEFT - 3, 104); ctx.lineTo(LEFT - 3, FLOOR + 3); ctx.lineTo(RIGHT + 3, FLOOR + 3); ctx.lineTo(RIGHT + 3, 104); ctx.stroke();
    ctx.restore();
    var al = .25 + Math.min(.75, rojo / 1.2 * .75) * (rojo > .2 ? .6 + .4 * Math.sin(T * 14) : 1);
    ctx.save(); ctx.setLineDash([8, 8]); ctx.lineDashOffset = -T * 20; ctx.lineWidth = 2; ctx.strokeStyle = "rgba(255,61,94," + al + ")"; ctx.shadowColor = "#ff3d5e"; ctx.shadowBlur = rojo > .2 ? 14 : 4;
    ctx.beginPath(); ctx.moveTo(LEFT, DANGER); ctx.lineTo(RIGHT, DANGER); ctx.stroke(); ctx.restore();
  }
  function dibujaOrbe(l, x, y, escala, alfa, gris) {
    var c = cuerpo(l, gris), cw = c.width / K, a = alfa == null ? 1 : alfa;
    if (!gris) { var b = brillo(l), bw = b.width / K; ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = a * (.8 + pulso * .15 + (fiebreT > 0 ? .2 : 0)); ctx.drawImage(b, x - bw * escala / 2, y - bw * escala / 2, bw * escala, bw * escala); }
    ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = a;
    ctx.drawImage(c, x - cw * escala / 2, y - cw * escala / 2, cw * escala, cw * escala); ctx.globalAlpha = 1;
  }
  function dibujaArco(x, y, r, esc, alfa) {
    var h = (T * 140) % 360, rr = r * esc, a = alfa == null ? 1 : alfa;
    ctx.save(); ctx.globalAlpha = a; ctx.globalCompositeOperation = "lighter";
    var gl = ctx.createRadialGradient(x, y, rr * .5, x, y, rr * 2.4); gl.addColorStop(0, "hsla(" + h + ",100%,60%,.5)"); gl.addColorStop(1, "hsla(" + h + ",100%,60%,0)");
    ctx.fillStyle = gl; ctx.fillRect(x - rr * 2.4, y - rr * 2.4, rr * 4.8, rr * 4.8);
    ctx.globalCompositeOperation = "source-over";
    var g = ctx.createRadialGradient(x - rr * .3, y - rr * .35, rr * .1, x, y, rr);
    g.addColorStop(0, "hsla(" + h + ",100%,85%,.98)"); g.addColorStop(.55, "hsla(" + ((h + 70) % 360) + ",100%,60%,.75)"); g.addColorStop(1, "hsla(" + ((h + 150) % 360) + ",100%,55%,.95)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, rr, 0, 7); ctx.fill();
    ctx.lineWidth = Math.max(2, rr * .07); ctx.strokeStyle = "rgba(255,255,255,.9)"; ctx.beginPath(); ctx.arc(x, y, rr - ctx.lineWidth / 2, 0, 7); ctx.stroke();
    ctx.fillStyle = "rgba(255,255,255,.6)"; corazon(ctx, x, y + rr * .04, rr * .42); ctx.fill();
    ctx.restore();
  }
  function dibujaBomba(o, x, y, esc) {
    var r = o.r * esc, urg = o.fuse0 ? 1 - o.fuse / o.fuse0 : 0, pul = .5 + .5 * Math.sin(T * (6 + urg * 20));
    ctx.save();
    ctx.globalCompositeOperation = "lighter"; var gl = ctx.createRadialGradient(x, y, r * .6, x, y, r * 2.8);
    gl.addColorStop(0, "rgba(255,61,94," + (.25 + .4 * pul * (.4 + urg)) + ")"); gl.addColorStop(1, "rgba(255,61,94,0)"); ctx.fillStyle = gl; ctx.fillRect(x - r * 2.8, y - r * 2.8, r * 5.6, r * 5.6);
    ctx.globalCompositeOperation = "source-over";
    var g = ctx.createRadialGradient(x - r * .3, y - r * .35, r * .1, x, y, r); g.addColorStop(0, "#3a2a55"); g.addColorStop(.6, "#150d28"); g.addColorStop(1, "#05030c");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = "rgba(255," + Math.floor(61 + 100 * (1 - urg)) + ",94," + (.6 + .4 * pul) + ")"; ctx.shadowColor = "#ff3d5e"; ctx.shadowBlur = 10; ctx.beginPath(); ctx.arc(x, y, r - 1.5, 0, 7); ctx.stroke(); ctx.shadowBlur = 0;
    ctx.strokeStyle = "#8a7aa8"; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(x + r * .3, y - r * .9); ctx.quadraticCurveTo(x + r * .6, y - r * 1.3, x + r * .4, y - r * 1.45); ctx.stroke();
    ctx.fillStyle = "#ffb300"; ctx.beginPath(); ctx.arc(x + r * .4, y - r * 1.45, 2.5 + pul * 2, 0, 7); ctx.fill();
    ctx.fillStyle = "#fff"; ctx.shadowColor = "#ff3d5e"; ctx.shadowBlur = 8; ctx.font = "700 " + Math.round(r * .95) + "px 'Bricolage Grotesque', sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText(String(Math.max(1, Math.ceil(o.fuse))), x, y + 1); ctx.shadowBlur = 0; ctx.textBaseline = "alphabetic";
    ctx.setLineDash([4, 5]); ctx.lineDashOffset = -T * 25; ctx.lineWidth = 1.5; ctx.strokeStyle = "rgba(255,209,250," + (.35 + .3 * pul) + ")"; ctx.beginPath(); ctx.arc(x, y, r + 9, 0, 7); ctx.stroke();
    ctx.restore();
  }
  function dibujaItem(o, x, y, esc, alfa) {
    if (o.tipo === "a") dibujaArco(x, y, RAD[2], esc, alfa);
    else if (o.tipo === "b") dibujaBomba(o, x, y, esc);
    else dibujaOrbe(o.l, x, y, esc, alfa, o.tipo === "x");
  }
  function elastico(p) { return 1 + Math.sin(p * 9) * p * p * .22; }
  function hud() {
    ctx.save(); ctx.shadowColor = "#00e5ff"; ctx.font = "700 11px 'IBM Plex Sans', sans-serif"; ctx.textAlign = "left";
    ctx.fillStyle = "#8fa0c8"; ctx.shadowBlur = 0; ctx.fillText("PUNTOS", 16, 20); ctx.textAlign = "right"; ctx.fillText("MEJOR", W - 16, 20);
    ctx.shadowBlur = 10; ctx.fillStyle = "#e8f1ff"; ctx.font = "700 26px 'Bricolage Grotesque', sans-serif"; ctx.textAlign = "left"; ctx.fillText(String(score), 16, 46);
    ctx.shadowColor = "#ff4df0"; ctx.textAlign = "right"; ctx.fillStyle = "#ffd1fa"; ctx.fillText(String(Math.max(bestActual(), score)), W - 16, 46); ctx.restore();
    var bw = 120, f = fiebreT > 0;
    ctx.fillStyle = "rgba(255,255,255,.1)"; ctx.fillRect(16, 54, bw, 7);
    if (fiebreB > 0) { var g = ctx.createLinearGradient(16, 0, 16 + bw, 0); if (f) { g.addColorStop(0, fh(0, 1)); g.addColorStop(.5, fh(1, 1)); g.addColorStop(1, fh(2, 1)); } else { g.addColorStop(0, "#00e5ff"); g.addColorStop(1, "#ff4df0"); } ctx.fillStyle = g; ctx.fillRect(16, 54, bw * fiebreB, 7); }
    ctx.font = "700 9px 'IBM Plex Sans', sans-serif"; ctx.textAlign = "left"; ctx.fillStyle = f ? "#fff" : "#8fa0c8";
    ctx.fillText(f ? "FIEBRE ×2 · " + Math.ceil(fiebreT) + " s" : "FIEBRE", 16, 73);
    if (caos()) { ctx.fillStyle = "#8fa0c8"; ctx.fillText("OLEADA " + oleada(), 16, 86); }
    ctx.fillStyle = "#8fa0c8"; ctx.font = "700 10px 'IBM Plex Sans', sans-serif"; ctx.textAlign = "center"; ctx.fillText("SIGUIENTE", W - 44, 62);
    dibujaItem(siguiente, W - 44, 82, .62, estado === "play" ? 1 : .4);
  }
  function avisosDibuja() {
    avisos.forEach(function (a) {
      if (a.k === "temblor") return;
      var u = 1 - a.t / a.t0, p = .5 + .5 * Math.sin(T * 22), col = a.k === "bomba" ? "255,61,94" : "0,229,255";
      ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.strokeStyle = "rgba(" + col + "," + (.35 + .5 * p) + ")"; ctx.fillStyle = ctx.strokeStyle; ctx.lineWidth = 2; ctx.setLineDash([4, 6]); ctx.lineDashOffset = -T * 40;
      ctx.beginPath(); ctx.moveTo(a.x, 112); ctx.lineTo(a.x, 112 + 70 + 40 * u); ctx.stroke(); ctx.setLineDash([]);
      ctx.beginPath(); ctx.moveTo(a.x - 11, 104); ctx.lineTo(a.x + 11, 104); ctx.lineTo(a.x, 122 + 6 * p); ctx.closePath(); ctx.fill();
      if (a.k === "bomba") { ctx.font = "700 11px 'IBM Plex Sans', sans-serif"; ctx.textAlign = "center"; ctx.fillText("¡BOMBA!", a.x, 140); }
      ctx.restore();
    });
  }
  function dibuja() {
    ctx.setTransform(K, 0, 0, K, 0, 0);
    var sx = temblor > 0 && !reducir ? rnd(-temblor, temblor) * .5 : 0, sy = temblor > 0 && !reducir ? rnd(-temblor, temblor) * .5 : 0;
    ctx.save(); ctx.translate(sx, sy);
    var zm = lento > 0 && !reducir ? 1 + .07 * Math.min(1, lento / .35) : 1;
    ctx.save(); if (zm > 1) { ctx.translate(zx, zy); ctx.scale(zm, zm); ctx.translate(-zx, -zy); }
    fondo(); marco(); avisosDibuja();
    var i, o, p;
    if (estado === "play") {
      var r = RAD[actual.l], x = Math.max(LEFT + r, Math.min(RIGHT - r, aim));
      ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.setLineDash([3, 8]); ctx.lineDashOffset = -T * 30; ctx.lineWidth = 1.6; ctx.strokeStyle = rgba(rgb(actual.tipo === "x" ? "#8791b5" : COLORS[actual.l]), cooldown > 0 ? .12 : .45);
      ctx.beginPath(); ctx.moveTo(x, SPAWN_Y + r); ctx.lineTo(x, FLOOR); ctx.stroke(); ctx.restore();
      dibujaItem(actual, x, SPAWN_Y, cooldown > 0 ? .75 + .25 * (1 - cooldown / .5) : 1, cooldown > 0 ? .55 : 1);
    }
    for (i = 0; i < orbs.length; i++) { o = orbs[i]; dibujaItem(o, o.x, o.y, o.pop > 0 ? elastico(1 - o.pop) * (.55 + .45 * (1 - o.pop)) : 1); }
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
    if (anuncio) {
      var u = anuncio.t / anuncio.max, e2 = 1 + Math.max(0, u - .8) * 3;
      ctx.save(); ctx.translate(W / 2, 330); ctx.scale(e2, e2); ctx.globalAlpha = Math.min(1, u * 3); ctx.font = "700 40px 'Bricolage Grotesque', sans-serif"; ctx.shadowColor = anuncio.col; ctx.shadowBlur = 24; ctx.fillStyle = "#fff"; ctx.fillText(anuncio.txt, 0, 0); ctx.restore();
    }
    ctx.restore();
    if (flash > 0) { ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.fillStyle = "rgba(255,110,70," + flash * .4 + ")"; ctx.fillRect(-20, -20, W + 40, H + 40); ctx.restore(); }
    hud();
    ctx.restore();
  }

  // ======================= Bucle =======================
  function ajusta() {
    var r = cv.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1), w = Math.max(1, Math.round(r.width * dpr));
    if (cv.width !== w) { cv.width = w; cv.height = Math.round(w * H / W); K = w / W; cuerpos = []; grises = []; brillos = []; }
  }
  function cuadro(ts) {
    requestAnimationFrame(cuadro);
    var dt = Math.min(.05, Math.max(0, (ts - last) / 1000)); last = ts;
    ajusta();
    if (lento > 0) lento = Math.max(0, lento - dt);
    if (pausa) { dibuja(); return; }
    if (estado === "play") { acc += dt * (lento > 0 ? .35 : 1); var n = 0; while (acc >= DT && n++ < 5) { paso1(DT); acc -= DT; if (estado !== "play") break; } if (n >= 5) acc = 0; }
    else if (estado === "limpia") pasoLimpieza(dt);
    else T += dt;
    actualizaFx(dt);
    dibuja();
  }

  // ======================= Entrada =======================
  function pos(ev) { var r = cv.getBoundingClientRect(); return [(ev.clientX - r.left) / r.width * W, (ev.clientY - r.top) / r.height * H]; }
  cv.tabIndex = 0;
  cv.addEventListener("pointerdown", function (ev) {
    audio(); if (pausa) return;
    var p = pos(ev);
    if (estado === "play") { var b = bombaEn(p[0], p[1]); if (b) { desactiva(b); return; } }
    aim = p[0]; sosteniendo = true; try { cv.setPointerCapture(ev.pointerId); } catch (e) {}
  });
  cv.addEventListener("pointermove", function (ev) { if (ev.pointerType === "mouse" || sosteniendo) aim = pos(ev)[0]; });
  cv.addEventListener("pointerup", function (ev) { if (!sosteniendo) return; sosteniendo = false; aim = pos(ev)[0]; soltar(); });
  cv.addEventListener("pointercancel", function () { sosteniendo = false; });
  cv.addEventListener("keydown", function (ev) {
    if (ev.key === "ArrowLeft") { aim = Math.max(LEFT, aim - 14); ev.preventDefault(); }
    else if (ev.key === "ArrowRight") { aim = Math.min(RIGHT, aim + 14); ev.preventDefault(); }
    else if (ev.key === " " || ev.key === "ArrowDown" || ev.key === "Enter") { soltar(); ev.preventDefault(); }
    else if (ev.key === "b" || ev.key === "B") { var b = orbs.filter(function (o) { return o.tipo === "b"; })[0]; if (b && estado === "play") desactiva(b); }
  });
  function modos() { $("m-t").setAttribute("aria-pressed", cfg.modo === "t"); $("m-c").setAttribute("aria-pressed", cfg.modo === "c"); }
  $("m-t").addEventListener("click", function () { cfg.modo = "t"; modos(); guardar(); });
  $("m-c").addEventListener("click", function () { cfg.modo = "c"; modos(); guardar(); });
  $("ov-b").addEventListener("click", empieza);
  $("b-nuevo").addEventListener("click", function () { if (estado === "menu") return; if (estado === "play") guardaBest(); empieza(); });
  $("b-msgs").addEventListener("click", abreColeccion);
  $("col-x").addEventListener("click", function () { $("col").hidden = true; pausa = false; last = performance.now(); try { cv.focus({ preventScroll: true }); } catch (e) {} });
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
    if (document.hidden) { musicaOff(); if (ac) ac.suspend(); } else { if (ac) ac.resume(); if (cfg.musica && (estado === "play" || estado === "limpia")) musicaOn(); last = performance.now(); }
  });

  // ======================= Arranque =======================
  var g0 = guardado();
  if (g0.best && typeof g0.best === "object") { best.t = +g0.best.t || 0; best.c = +g0.best.c || 0; }
  if (typeof g0.sonido === "boolean") cfg.sonido = g0.sonido;
  if (typeof g0.musica === "boolean") cfg.musica = g0.musica;
  if (g0.modo === "t" || g0.modo === "c") cfg.modo = g0.modo;
  if (g0.leidos && typeof g0.leidos === "object") leidos = g0.leidos;
  botones(); modos(); iniciaFondo(); reinicia(); cuentaMsgs();
  var titulo = txt(CONFIG.titulo); $("or-titulo").textContent = titulo; $("ov-t").textContent = titulo; document.title = titulo + " · Lab · Nicolás Acosta";
  $("ov-dia").textContent = "“" + mensajeDelDia() + "”";
  window.__orb = {
    get estado() { return estado; }, get score() { return score; }, get orbs() { return orbs; }, get best() { return best; }, get combo() { return combo; }, get maxNivel() { return maxNivel; },
    get fiebre() { return [fiebreB, fiebreT]; }, get leidos() { return Object.keys(leidos).length; }, get avisos() { return avisos; }, get sismo() { return sismo; }, get anuncio() { return anuncio; },
    RAD: RAD, LIM: { LEFT: LEFT, RIGHT: RIGHT, FLOOR: FLOOR, DANGER: DANGER }, CAT: CAT,
    aim: function (x) { aim = x; }, soltar: soltar, empieza: empieza, modo: function (m) { cfg.modo = m; modos(); },
    poner: function (l, x, y, tipo) { var o = nuevoOrbe(l, x, y, tipo); o.nac = T - 2; if (tipo === "b") { o.fuse0 = o.fuse = 4; } orbs.push(o); return o; },
    forzar: function (k) { if (k === "lluvia") lluvia(); else if (k === "bomba") bomba(); else if (k === "temblor") temblorEvt(); },
    tocar: function (x, y) { var b = bombaEn(x, y); if (b) { desactiva(b); return true; } return false; },
    avanza: function (s) { var n = Math.round(s / DT); for (var i = 0; i < n; i++) { if (estado === "play") paso1(DT); else if (estado === "limpia") pasoLimpieza(DT); actualizaFx(DT); } cooldown = 0; }
  };
  requestAnimationFrame(function (t) { last = t; requestAnimationFrame(cuadro); });
})();
