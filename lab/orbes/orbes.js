(function () {
  "use strict";

  // ===== Personalización =====
  var CONFIG = { nombre: "Karol", titulo: "Orbes de {nombre}" };
  // k = cuándo sale: nivel (v = orbe alcanzado), bomba, combo, puntos (v = puntaje), fiebre, perder, dia, final, extremo, gato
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
    { id: "x1", k: "extremo", t: "Cinco bombas y tú tan tranquila. Así eres." },
    { id: "x2", k: "extremo", t: "Las desactivaste todas. Eres imparable." },
    { id: "x3", k: "extremo", t: "Contigo hasta el caos es lindo." },
    { id: "g1", k: "gato", t: "Hasta los gatitos saben que eres especial." },
    { id: "g2", k: "gato", t: "Ronronea porque te quiere, y yo también." },
    { id: "g3", k: "gato", t: "Un gatito y tú: mis dos cosas favoritas." },
    { id: "d1", k: "dia", t: "Hoy también pensé en ti." },
    { id: "d2", k: "dia", t: "Que tengas un día tan lindo como tú." },
    { id: "d3", k: "dia", t: "Gracias por existir en mi vida." },
    { id: "d4", k: "dia", t: "Te escribiría mil mensajes, pero mejor te hice un juego." },
    { id: "d5", k: "dia", t: "Cada día contigo es mi favorito." },
    { id: "d6", k: "dia", t: "Seguimos compartiendo la misma neurona, ¿verdad?" }
  ];
  var HITOS = [2000, 5000, 10000, 20000, 40000];

  var $ = function (id) { return document.getElementById(id); };
  var KEY = "lab-orbes-v3";
  var W = 360, H = 640, LEFT = 14, RIGHT = 346, FLOOR = 620, DANGER = 152, SPAWN_Y = 74;
  var G = 2000, DT = 1 / 60, SUB = 4, MAXANG = .61;
  var COLORS = ["#00e5ff", "#3d8bff", "#8a5cff", "#ff4df0", "#ff3d81", "#ff7a3d", "#ffb300", "#f2ff3d", "#7dff4d", "#19ffb0", "#ffffff"];
  var MAXL = COLORS.length - 1;
  var RAD = COLORS.map(function (_, i) { return 14 * Math.pow(1.21, i); });
  var CORAZ = ["#ff4d9a", "#ff4df0", "#ff3d5e", "#ffd1fa", "#00e5ff"];
  var reducir = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  var cv = $("lienzo"), ctx = cv.getContext("2d");
  var K = 1, cuerpos = [], grises = [], brillos = [], sprCor = [];
  var orbs = [], parts = [], anillos = [], textos = [], estrellas = [], corazones = [], nebulosas = [], avisos = [];
  var destellos = [], humos = [], rayos = [], retrasos = [], grupos = {}, grupoId = 0;
  var estado = "menu", T = 0, acc = 0, last = 0, pausa = false;
  var score = 0, best = { t: 0, c: 0, e: 0 }, combo = 0, ultimaFusion = -9, comboVer = 0, maxNivel = 0, hito = 0, ultF = null;
  var actual, siguiente, aim = W / 2, cooldown = 0, sosteniendo = false;
  var temblor = 0, pulso = 0, rojo = 0, limpiaT = 0, ultimoTok = 0, flash = 0, flashB = 0, anuncio = null;
  var fiebreB = 0, fiebreT = 0, lento = 0, zx = W / 2, zy = H / 2, sismo = 0, sismoP = 0, oleadaVista = 1, ultToast = -9, ultAccion = 0;
  var evt = {}, gato = null, gatoT = 28, viento = null;
  var cfg = { sonido: true, musica: true, modo: "t", incl: false, fx: "auto", tema: "n" };
  var leidos = {};
  var tiltTarget = 0, tiltAng = 0, calib = 0, tiltRaw = 0, gotOri = false, ultSac = -99, gx = 0, gy = G, gA = 0;
  var Q = 2, lentos = 0, emaDt = 16;

  function guardado() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  function guardar() { try { localStorage.setItem(KEY, JSON.stringify({ best: best, sonido: cfg.sonido, musica: cfg.musica, modo: cfg.modo, fx: cfg.fx, tema: cfg.tema, leidos: leidos })); } catch (e) {} }
  function txt(s) { return String(s).replace(/\{nombre\}/g, CONFIG.nombre); }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function rgb(h) { var n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
  function mezcla(h, t) { var c = rgb(h); return [Math.round(c[0] + (255 - c[0]) * t), Math.round(c[1] + (255 - c[1]) * t), Math.round(c[2] + (255 - c[2]) * t)]; }
  function rgba(c, a) { return "rgba(" + c[0] + "," + c[1] + "," + c[2] + "," + a + ")"; }
  function nivelCaos() { return cfg.modo === "e" ? 2 : cfg.modo === "c" ? 1 : 0; }
  function caos() { return cfg.modo !== "t"; }
  function extremo() { return cfg.modo === "e"; }
  function oleada() { return Math.floor(T / 60) + 1; }
  function vibra(p) { if (!reducir && navigator.vibrate) { try { navigator.vibrate(p); } catch (e) {} } }
  function qm() { return [.22, .55, 1][Q]; }
  function capPart() { return [500, 1600, 3200][Q]; }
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
      case "bomba": return "Desactiva una bomba (modo Caótico o Extremo)";
      case "combo": return "Encadena fusiones seguidas";
      case "puntos": return "Llega a " + m.v + " puntos";
      case "fiebre": return "Llena la barra de fiebre";
      case "perder": return "Termina una partida";
      case "extremo": return "Desactiva un racimo entero (modo Extremo)";
      case "gato": return "Acaricia al gatito cuando visite";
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
  function bufRuido(dur) {
    var n = Math.floor(ac.sampleRate * dur), buf = ac.createBuffer(1, n, ac.sampleRate), d = buf.getChannelData(0);
    for (var i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    return buf;
  }
  function ruido(dur, vol, f0, f1) {
    if (!ac) return; var t = ac.currentTime, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = bufRuido(dur); f.type = "lowpass";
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
  function sfxMal() { if (son()) { tono(180, 0, .12, .12, "square"); tono(140, .1, .16, .12, "square"); } }
  function sfxTemblor() { if (!son()) return; ruido(2.8, .35, 380, 60); barrido(60, 38, 2.6, .25, "sine"); }
  function sfxViento() { if (!son()) return; ruido(2.2, .22, 1800, 300); }
  function sfxSacudida() { if (!son()) return; ruido(.5, .3, 3000, 200); barrido(200, 90, .4, .2, "sawtooth"); }
  function sfxOleada() { if (!son()) return; [0, 2, 4, 7, 9].forEach(function (n, i) { tono(nota(n + 3), i * .07, .4, .11, "triangle", .5); }); }
  function sfxFiebre() { if (!son()) return; for (var i = 0; i < 12; i++) tono(nota(4 + i), i * .04, .35, .1, "triangle", .6); }
  function sfxEnciende() { if (son()) { tono(nota(8), 0, .35, .12, "triangle", .6); tono(nota(10), .06, .35, .1, "sine", .6); } }
  function sfxFuego() { if (son()) { barrido(300, 900, .25, .08, "sine"); tono(nota(12 + (Math.random() * 4 | 0)), .22, .5, .1, "triangle", .8); } }
  function sfxMiau(alto) {
    if (!son()) return; var t = ac.currentTime, f0 = rnd(480, 640) * (alto || 1), dur = rnd(.45, .7);
    var o = ac.createOscillator(), bp = ac.createBiquadFilter(), g = ac.createGain(), lfo = ac.createOscillator(), lg = ac.createGain(), s = ac.createGain();
    o.type = "sawtooth"; o.frequency.setValueAtTime(f0 * .85, t); o.frequency.linearRampToValueAtTime(f0 * 1.3, t + dur * .25); o.frequency.linearRampToValueAtTime(f0 * .7, t + dur);
    lfo.frequency.value = 6; lg.gain.value = 12; lfo.connect(lg); lg.connect(o.frequency);
    bp.type = "bandpass"; bp.Q.value = 4; bp.frequency.setValueAtTime(900, t); bp.frequency.linearRampToValueAtTime(2000, t + dur * .3); bp.frequency.linearRampToValueAtTime(1000, t + dur);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.34, t + .05); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    s.gain.value = .35; o.connect(bp); bp.connect(g); g.connect(master); g.connect(s); s.connect(fx);
    o.start(t); lfo.start(t); o.stop(t + dur + .05); lfo.stop(t + dur + .05);
  }
  function sfxRonroneo(dur) {
    if (!son()) return; var t = ac.currentTime, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), lfo = ac.createOscillator(), lg = ac.createGain();
    s.buffer = bufRuido(dur); s.loop = false; f.type = "lowpass"; f.frequency.value = 260; g.gain.value = .5;
    lfo.frequency.value = 24; lg.gain.value = .5; lfo.connect(lg); lg.connect(g.gain);
    var env = ac.createGain(); env.gain.setValueAtTime(.0001, t); env.gain.exponentialRampToValueAtTime(.5, t + .15); env.gain.exponentialRampToValueAtTime(.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(env); env.connect(master); s.start(t); lfo.start(t); s.stop(t + dur); lfo.stop(t + dur);
  }
  var ACORDES = [[220, 277.2, 329.6, 440], [185, 220, 277.2, 370], [146.8, 185, 220, 293.7], [164.8, 207.7, 246.9, 329.6]];
  function intensidad() { return fiebreT > 0 ? 2 : caos() ? Math.min(1.8, (oleada() - 1) * .55 + (extremo() ? .5 : 0)) : 0; }
  function musicaTick() {
    var inten = intensidad();
    musicaT = setTimeout(musicaTick, fiebreT > 0 ? 250 : Math.max(280, 420 - 40 * Math.min(3, caos() ? oleada() - 1 : 0) - (extremo() ? 30 : 0)));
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
    x.fillStyle = rgba([255, 255, 255], gris ? .3 : .55); x.beginPath(); x.ellipse(cx - rr * .42, cx - rr * .55, rr * .2, rr * .1, -.7, 0, 7); x.fill();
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
  function spriteCor(i) {
    if (sprCor[i]) return sprCor[i];
    var s = 48, c = document.createElement("canvas"); c.width = c.height = s; var x = c.getContext("2d"), col = rgb(CORAZ[i]);
    var g = x.createRadialGradient(s / 2, s / 2, 4, s / 2, s / 2, s / 2); g.addColorStop(0, rgba(col, .55)); g.addColorStop(1, rgba(col, 0)); x.fillStyle = g; x.fillRect(0, 0, s, s);
    x.fillStyle = rgba(mezcla(CORAZ[i], .35), .95); corazon(x, s / 2, s / 2 + 2, 11); x.fill();
    x.lineWidth = 1.5; x.strokeStyle = "rgba(255,255,255,.8)"; x.stroke();
    return (sprCor[i] = c);
  }

  // ======================= Efectos =======================
  function nuevaP(o) { if (parts.length < capPart()) parts.push(o); }
  function chispas(x, y, col, n, vel) {
    n = Math.ceil(n * qm()); if (reducir) n = Math.ceil(n / 3);
    var c = typeof col === "string" ? rgb(col) : col, cs = "rgb(" + c[0] + "," + c[1] + "," + c[2] + ")";
    for (var i = 0; i < n; i++) {
      var a = Math.random() * 6.283, v = rnd(.25, 1) * vel;
      nuevaP({ x: x, y: y, px: x, py: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - vel * .15, life: rnd(.5, 1.2), w: rnd(1.5, 3.6), cs: Math.random() < .3 ? "#fff" : cs, h: 0 });
    }
  }
  function aroChispas(x, y, col, n, vel) {
    n = Math.max(8, Math.ceil(n * qm())); var c = typeof col === "string" ? rgb(col) : col, cs = "rgb(" + c[0] + "," + c[1] + "," + c[2] + ")";
    for (var i = 0; i < n; i++) { var a = i / n * 6.283; nuevaP({ x: x, y: y, px: x, py: y, vx: Math.cos(a) * vel, vy: Math.sin(a) * vel, life: rnd(.8, 1.1), w: 2.4, cs: cs, h: 0 }); }
  }
  function cora(x, y, n, vel, spread) {
    n = Math.ceil(n * qm()); if (reducir) n = Math.ceil(n / 3);
    for (var i = 0; i < n; i++) {
      var a = rnd(-Math.PI * (spread || 1), 0), v = rnd(.3, 1) * vel;
      nuevaP({ x: x, y: y, px: x, py: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: rnd(1.4, 2.4), w: rnd(.7, 1.4), ci: Math.floor(Math.random() * CORAZ.length), ph: rnd(0, 6), rb: 0, h: 1 });
    }
  }
  function anillo(x, y, col, r) { anillos.push({ x: x, y: y, r: r * .6, max: r * 2.6, life: 1, c: typeof col === "string" ? rgb(col) : col }); }
  function destello(x, y, r, col) { if (destellos.length < 20) destellos.push({ x: x, y: y, r: r, life: 1, rot: rnd(0, 1.5), c: typeof col === "string" ? rgb(col) : col }); }
  function humo(x, y, col, n) {
    n = Math.ceil(n * qm()); var c = typeof col === "string" ? rgb(col) : col;
    for (var i = 0; i < n && humos.length < 60; i++) humos.push({ x: x + rnd(-8, 8), y: y + rnd(-8, 8), vx: rnd(-40, 40), vy: rnd(-60, 10), r: rnd(14, 28), life: 1, c: c });
  }
  function rayo(x0, y0, x1, y1, col) {
    var pts = [[x0, y0]], n = 8, dx = x1 - x0, dy = y1 - y0, d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d;
    for (var i = 1; i < n; i++) { var o = rnd(-18, 18); pts.push([x0 + dx * i / n + nx * o, y0 + dy * i / n + ny * o]); }
    pts.push([x1, y1]); rayos.push({ pts: pts, life: 1, c: typeof col === "string" ? rgb(col) : col });
  }
  function retraso(t, f) { retrasos.push({ t: t, f: f }); }
  function fuego(x, y, col) {
    destello(x, y, 40, col); aroChispas(x, y, col, 40, 330); aroChispas(x, y, "#ffffff", 22, 190); cora(x, y, 16, 280, 2); anillo(x, y, col, 50); sfxFuego();
  }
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
      p.px = p.x; p.py = p.y;
      if (p.h) {
        p.vy += 300 * dt; p.vx *= .992; p.x += p.vx * dt + Math.sin(T * 3 + p.ph) * 18 * dt; p.y += p.vy * dt;
        if (p.y > FLOOR - 6 && p.vy > 0 && p.rb < 2) { p.y = FLOOR - 6; p.vy *= -.45; p.rb++; if (p.life > 1) p.life = 1; }
      } else { p.vy += 520 * dt; p.vx *= .985; p.x += p.vx * dt; p.y += p.vy * dt; }
    }
    for (i = anillos.length - 1; i >= 0; i--) { p = anillos[i]; p.life -= dt * 2.2; p.r += (p.max - p.r) * Math.min(1, dt * 9); if (p.life <= 0) anillos.splice(i, 1); }
    for (i = destellos.length - 1; i >= 0; i--) { p = destellos[i]; p.life -= dt * 2.6; if (p.life <= 0) destellos.splice(i, 1); }
    for (i = humos.length - 1; i >= 0; i--) { p = humos[i]; p.life -= dt * 1.1; p.x += p.vx * dt; p.y += p.vy * dt; p.r += 30 * dt; p.vx *= .97; p.vy *= .97; if (p.life <= 0) humos.splice(i, 1); }
    for (i = rayos.length - 1; i >= 0; i--) { p = rayos[i]; p.life -= dt * 3; if (p.life <= 0) rayos.splice(i, 1); }
    for (i = retrasos.length - 1; i >= 0; i--) { p = retrasos[i]; p.t -= dt; if (p.t <= 0) { retrasos.splice(i, 1); p.f(); } }
    for (i = textos.length - 1; i >= 0; i--) { p = textos[i]; p.life -= dt * 1.1; p.y -= 34 * dt; if (p.life <= 0) textos.splice(i, 1); }
    for (i = 0; i < corazones.length; i++) { p = corazones[i]; p.y -= p.vy * dt * (fiebreT > 0 ? 3 : 1); p.f += dt; if (p.y < -12) { p.y = H + 12; p.x = rnd(0, W); } }
    for (i = 0; i < nebulosas.length; i++) { p = nebulosas[i]; p.x += Math.sin(T * p.v + i) * 6 * dt; p.y += Math.cos(T * p.v * 1.3 + i) * 5 * dt; }
    temblor = Math.max(0, temblor - dt * 22); pulso = Math.max(0, pulso - dt * 1.6); comboVer = Math.max(0, comboVer - dt); flash = Math.max(0, flash - dt * 2.4); flashB = Math.max(0, flashB - dt * 2);
    if (anuncio && (anuncio.t -= dt) <= 0) anuncio = null;
    for (i = 0; i < orbs.length; i++) { var o = orbs[i]; if (o.pop > 0) o.pop = Math.max(0, o.pop - dt * 3.2); if (o.emoT > 0) o.emoT -= dt; }
    if (fiebreT > 0 && !reducir) {
      if (Math.random() < .55 * qm()) chispas(rnd(LEFT, RIGHT), rnd(300, FLOOR), COLORS[Math.floor(Math.random() * 10)], 1, 70);
      if (Math.random() < .35 * qm()) cora(rnd(LEFT + 10, RIGHT - 10), FLOOR - 4, 1, 220, .6);
    }
  }

  // ======================= Juego =======================
  function apagadoProb() { return Math.min(.3, .1 + .02 * (oleada() - 1) + (extremo() ? .08 : 0)); }
  function sorteo() {
    var r = Math.random() * 100, l = r < 34 ? 0 : r < 64 ? 1 : r < 86 ? 2 : r < 96 ? 3 : 4, q = Math.random(), tipo = "n";
    if (T > 8 && q < .04) { tipo = "a"; l = 2; }
    else if (caos() && q < .04 + apagadoProb()) { tipo = "x"; l = 1 + Math.floor(Math.random() * 3); }
    return { l: l, tipo: tipo, seed: Math.random() * 10, emo: null, emoT: 0, over: 0 };
  }
  function nuevoOrbe(l, x, y, tipo) {
    tipo = tipo || "n"; var r = tipo === "b" ? 22 : tipo === "g" ? 26 : RAD[l];
    return { x: x, y: y, vx: 0, vy: 0, l: l, r: r, m: r * r * (tipo === "b" ? 1.4 : tipo === "g" ? 2.6 : 1), nac: T, pop: 0, over: 0, muerto: false, tipo: tipo, fuse: 0, fuse0: 1, num: 99, seed: Math.random() * 10, emo: null, emoT: 0, ord: 0, grupo: 0, dura: 1 };
  }
  function programaEventos() {
    var E = extremo();
    evt = { lluvia: E ? 8 : 12, bomba: E ? 12 : 18, temblor: E ? 22 : 32, viento: E ? 20 : 36 };
  }
  function reinicia() {
    orbs = []; parts = []; anillos = []; textos = []; avisos = []; destellos = []; humos = []; rayos = []; retrasos = []; grupos = {}; anuncio = null; gato = null; viento = null;
    score = 0; combo = 0; ultimaFusion = -9; maxNivel = 0; hito = 0; T = 0; acc = 0; cooldown = .3; rojo = 0; ultF = null; ultAccion = 0;
    fiebreB = 0; fiebreT = 0; lento = 0; sismo = 0; sismoP = 0; oleadaVista = 1; ultToast = -9; flash = 0; flashB = 0; pausa = false; gatoT = caos() ? 30 : 26;
    programaEventos();
    actual = sorteo(); siguiente = sorteo(); aim = W / 2; $("toast").classList.remove("show");
  }
  function empieza() {
    audio(); reinicia(); estado = "play"; $("ov").hidden = true; $("col").hidden = true; $("aj").hidden = true; musicaOff(); musicaOn(); try { cv.focus({ preventScroll: true }); } catch (e) {}
  }
  function soltar() {
    if (estado !== "play" || cooldown > 0 || pausa) return;
    var r = RAD[actual.l], x = Math.max(LEFT + r, Math.min(RIGHT - r, aim)), o = nuevoOrbe(actual.l, x, SPAWN_Y, actual.tipo);
    o.vy = 60; o.pop = .35; orbs.push(o); actual = siguiente; siguiente = sorteo(); cooldown = .5; ultAccion = T; sfxSoltar();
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
    for (i = 0; i < n; i++) { o = orbs[i]; o.vx += gx * h; o.vy += gy * h; o.x += o.vx * h; o.y += o.vy * h; o.vx *= .9997; o.vy *= .9997; }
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
    o.tipo = "n"; o.pop = 1; o.emo = "feliz"; o.emoT = 1.4; chispas(o.x, o.y, COLORS[o.l], 24, 220); cora(o.x, o.y, 5, 180); anillo(o.x, o.y, COLORS[o.l], o.r); sfxEnciende();
  }
  function empuje(x, y, rad, fuerza) {
    orbs.forEach(function (q) {
      if (q.tipo === "g") return; var dx = q.x - x, dy = q.y - y, d = Math.hypot(dx, dy) || 1;
      if (d < rad) { var f = (1 - d / rad) * fuerza; q.vx += dx / d * f; q.vy += dy / d * f - f * .25; }
    });
  }
  function fusiona(a, b, l) {
    var x = (a.x + b.x) / 2, y = (a.y + b.y) / 2;
    a.muerto = b.muerto = true; ultAccion = T;
    combo = T - ultimaFusion < 1.1 ? combo + 1 : 1; ultimaFusion = T;
    var mult = fiebreT > 0 ? 2 : 1;
    if (fiebreT <= 0) {
      fiebreB = Math.min(1, fiebreB + .07 + l * .012 + (combo > 1 ? .03 : 0));
      if (fiebreB >= 1) { fiebreT = 10; anuncia("¡FIEBRE!", "#ff4df0", 1.6); sfxFiebre(); dice("fiebre", undefined, true); vibra([30, 30, 30]); cora(W / 2, FLOOR - 10, 40, 520, 1); }
    }
    if (ultF && T - ultF.t < 1.1) rayo(ultF.x, ultF.y, x, y, COLORS[Math.min(10, l + 1)]);
    ultF = { x: x, y: y, t: T };
    if (l === MAXL) {
      var gan = 5000 * combo * mult; score += gan;
      for (var k = 0; k < 9; k++) (function (k) { retraso(k * .18, function () { fuego(rnd(LEFT + 20, RIGHT - 20), rnd(170, 480), COLORS[(k * 3) % 10]); }); })(k);
      cora(x, y, 160, 700, 1); flashB = 1; destello(x, y, 140, "#ffffff"); humo(x, y, "#ffffff", 12);
      texto(x, y, "+" + gan, "#ffffff", 30); temblor = 16; pulso = 1.5; sfxFinal(); dice("final", undefined, true); lento = 1.2; zx = x; zy = y; vibra([40, 30, 80]); return;
    }
    var o = nuevoOrbe(l + 1, x, y); o.vx = (a.vx + b.vx) * .3; o.vy = (a.vy + b.vy) * .3; o.pop = 1; o.emo = "feliz"; o.emoT = 1.6; orbs.push(o);
    var pts = (l + 1) * (l + 1) * 10 * combo * mult; score += pts;
    var col = COLORS[l + 1], fuerza = 180 + l * 60;
    chispas(x, y, col, 34 + l * 11, fuerza); chispas(x, y, "#ffffff", 8 + l * 3, fuerza * .8); anillo(x, y, col, o.r); pulso = Math.min(1.4, pulso + .25 + l * .07);
    cora(x, y, 5 + l * 3, 200 + l * 40, 1);
    if (l >= 2) { aroChispas(x, y, col, 20 + l * 3, fuerza * .8); destello(x, y, 22 + l * 7, col); }
    if (l >= 4) { anillo(x, y, "#ffffff", o.r * 1.2); humo(x, y, col, 4 + l); }
    if (l >= 5) empuje(x, y, 170, 220 + l * 25);
    if (l >= 6) { retraso(.12, function () { fuego(x + rnd(-50, 50), y + rnd(-60, 20), col); }); if (l >= 8) retraso(.35, function () { fuego(rnd(LEFT + 20, RIGHT - 20), rnd(180, 420), COLORS[(l + 3) % 10]); }); }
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
    var mejor = null, md = 1e9, extra = extremo() ? 26 : 20;
    orbs.forEach(function (o) { if (o.tipo === "b" && !o.muerto) { var d = Math.hypot(o.x - x, o.y - y); if (d < o.r + extra && d < md) { md = d; mejor = o; } } });
    return mejor;
  }
  function minOrd(g) { var m = 99; orbs.forEach(function (o) { if (o.tipo === "b" && !o.muerto && o.grupo === g && o.ord < m) m = o.ord; }); return m; }
  function tocaBomba(b) {
    ultAccion = T;
    if (b.ord > 0) { var m = minOrd(b.grupo); if (b.ord !== m) { b.fuse = Math.max(.5, b.fuse - 1); temblor = Math.max(temblor, 6); texto(b.x, b.y - 40, "¡Primero la " + m + "!", "#ffb300", 16); sfxMal(); return; } }
    if (b.dura > 1) { b.dura--; chispas(b.x, b.y, "#c9d2ff", 14, 220); texto(b.x, b.y - 38, "¡Otra vez!", "#c9d2ff", 16); sfxTic(.6); vibra(15); return; }
    desactiva(b);
  }
  function desactiva(b) {
    b.muerto = true; orbs = orbs.filter(function (o) { return !o.muerto; });
    var pts = 300 * oleada() * (fiebreT > 0 ? 2 : 1); score += pts;
    chispas(b.x, b.y, "#ff4d9a", 60, 340); cora(b.x, b.y, 16, 300, 1); anillo(b.x, b.y, "#ff4d9a", 40); destello(b.x, b.y, 40, "#ff4d9a");
    for (var k = 0; k < 4; k++) texto(b.x + rnd(-34, 34), b.y + rnd(-30, 10), "♥", "#ff4d9a", rnd(16, 28));
    texto(b.x, b.y - 30, "+" + pts, "#ffd1fa", 22); sfxDesactiva(); vibra(25); dice("bomba", undefined, true);
    var g = grupos[b.grupo];
    if (g && b.grupo) {
      g.vivos--;
      if (g.vivos <= 0 && g.ok && g.n >= 2) {
        var bon = 1000 * g.n * oleada(); score += bon; anuncia("¡RACIMO DESACTIVADO!", "#19ffb0", 1.8); texto(W / 2, 360, "+" + bon, "#fff", 28);
        cora(W / 2, FLOOR - 10, 120, 620, 1); for (var q = 0; q < 3; q++) (function (q) { retraso(q * .2, function () { fuego(rnd(LEFT + 30, RIGHT - 30), rnd(200, 420), CORAZ[q]); }); })(q);
        dice("extremo", undefined, true); vibra([30, 30, 60]);
      }
    }
  }
  function explota(b) {
    var R1 = 88, R2 = 240; b.muerto = true; flash = 1; temblor = 20; anillo(b.x, b.y, "#ff7a3d", 70); anillo(b.x, b.y, "#ff3d5e", 110);
    chispas(b.x, b.y, "#ff7a3d", 120, 640); chispas(b.x, b.y, "#ff3d5e", 60, 440); aroChispas(b.x, b.y, "#ffb300", 40, 380); destello(b.x, b.y, 70, "#ffb300"); humo(b.x, b.y, "#ff7a3d", 10);
    if (grupos[b.grupo]) grupos[b.grupo].ok = false;
    orbs.forEach(function (o) {
      if (o === b || o.muerto) return;
      var dx = o.x - b.x, dy = o.y - b.y, d = Math.hypot(dx, dy) || 1;
      if (o.tipo === "b" && d < 210) { o.fuse = Math.min(o.fuse, .8); chispas(o.x, o.y, "#ffb300", 10, 160); }
      if (o.tipo !== "g" && d < R1 + o.r * .5) { o.muerto = true; chispas(o.x, o.y, o.tipo === "b" ? "#ff7a3d" : COLORS[o.l], 24, 280); }
      else if (d < R2) { var f = (1 - d / R2) * 1100; o.vx += dx / d * f; o.vy += dy / d * f - 250 * (1 - d / R2); }
    });
    sfxBoom(); vibra([120, 40, 60]);
  }
  function aviso(k, x, t, ex) { var a = { k: k, x: x, t: t || 1.1, t0: t || 1.1 }; if (ex) for (var p in ex) a[p] = ex[p]; avisos.push(a); }
  function lluvia() {
    var w = oleada(), E = extremo(), n = E ? Math.min(8, 4 + w) : 1 + (w >= 3 ? 1 : 0) + (w >= 5 ? 1 : 0), xs = [], sep = E ? 36 : 60;
    for (var i = 0, t = 0; i < n && t < 40; t++) { var x = rnd(LEFT + 24, RIGHT - 24), ok = true; xs.forEach(function (q) { if (Math.abs(q - x) < sep) ok = false; }); if (ok) { xs.push(x); aviso("lluvia", x, 1.1 + i * .05); i++; } }
    sfxAviso();
  }
  function bomba() {
    var w = oleada();
    if (!extremo()) { aviso("bomba", rnd(LEFT + 36, RIGHT - 36), 1.2, { ord: 0, grupo: 0, fuse: Math.max(3, 5 - .25 * (w - 1)), dura: 1 }); sfxAviso(); return; }
    var n = Math.min(5, 2 + Math.floor((w - 1) * .8) + (Math.random() < .35 ? 1 : 0)), xs = [], id = ++grupoId, base = Math.max(4.4, 6.2 - .35 * (w - 1)), sep = n >= 5 ? 56 : 66;
    var cand = []; for (var t = 0; cand.length < n && t < 60; t++) { var x = rnd(LEFT + 30, RIGHT - 30), ok = true; cand.forEach(function (q) { if (Math.abs(q - x) < sep) ok = false; }); if (ok) cand.push(x); }
    n = cand.length; grupos[id] = { n: n, vivos: n, ok: true };
    cand.forEach(function (x, i) { aviso("bomba", x, 1.2 + i * .08, { ord: i + 1, grupo: id, fuse: base + i * .95, dura: (w >= 2 && Math.random() < .25) ? 2 : 1 }); });
    sfxAviso();
  }
  function vientoEvt() {
    var dir = Math.random() < .5 ? -1 : 1; anuncia(dir < 0 ? "¡VIENTO ←" : "VIENTO →!", "#00e5ff", 1.4); aviso("viento", 0, 1.2, { dir: dir }); sfxViento(); vibra([40, 40, 40]);
  }
  function temblorEvt() { anuncia("¡TEMBLOR!", "#ffb300", 1.4); aviso("temblor", 0, 1.3); sfxTemblor(); vibra([80, 50, 80, 50, 120]); }
  function eventos(dt) {
    var w = oleada(), E = extremo();
    if (w !== oleadaVista) { oleadaVista = w; anuncia("OLEADA " + w, E ? "#ff3d5e" : "#00e5ff", 1.8); sfxOleada(); if (E && w === 3) dice("extremo", undefined, true); }
    evt.lluvia -= dt; if (evt.lluvia <= 0) { lluvia(); evt.lluvia = (E ? Math.max(5, 10 - 1.2 * (w - 1)) : Math.max(7, 14 - 1.3 * (w - 1))) * rnd(.85, 1.15); }
    evt.bomba -= dt; if (evt.bomba <= 0) { bomba(); evt.bomba = (E ? Math.max(8, 15 - 1.3 * (w - 1)) : Math.max(9, 17 - 1.5 * (w - 1))) * rnd(.85, 1.15); }
    evt.temblor -= dt; if (evt.temblor <= 0) { temblorEvt(); evt.temblor = (E ? Math.max(10, 20 - 2 * (w - 1)) : Math.max(16, 28 - 2 * (w - 1))) * rnd(.9, 1.15); }
    evt.viento -= dt; if (evt.viento <= 0) { vientoEvt(); evt.viento = (E ? Math.max(14, 26 - 2 * (w - 1)) : Math.max(24, 40 - 2 * (w - 1))) * rnd(.9, 1.2); }
  }
  function procesaAvisos(dt) {
    for (var i = avisos.length - 1; i >= 0; i--) {
      var a = avisos[i]; a.t -= dt; if (a.t > 0) continue; avisos.splice(i, 1);
      if (a.k === "lluvia") { var o = nuevoOrbe(Math.floor(rnd(0, 4)), a.x, 112); o.vy = 260; orbs.push(o); chispas(a.x, 108, COLORS[o.l], 14, 180); }
      else if (a.k === "bomba") { var b = nuevoOrbe(0, a.x, 114, "b"); b.vy = 140; b.fuse0 = b.fuse = a.fuse; b.ord = a.ord; b.grupo = a.grupo; b.dura = a.dura; orbs.push(b); chispas(a.x, 108, "#ff3d5e", 22, 200); }
      else if (a.k === "temblor") { sismo = 1.8 + (extremo() ? .6 : 0); sismoP = 0; }
      else if (a.k === "viento") { viento = { t: 0, dur: 3.6, dir: a.dir }; }
    }
    if (sismo > 0) {
      sismo -= dt; temblor = Math.max(temblor, 8); sismoP -= dt;
      if (sismoP <= 0) { sismoP = .22; orbs.forEach(function (o) { if (o.tipo === "g") return; o.vy -= rnd(180, 520); o.vx += rnd(-240, 240); }); }
    }
    if (viento) { viento.t += dt; if (viento.t >= viento.dur) viento = null; }
  }
  function vientoAng() { return viento ? viento.dir * .55 * Math.min(1, viento.t / .5, (viento.dur - viento.t) / .6) : 0; }
  function sacudir() {
    if (estado !== "play" || T - ultSac < 6) return false; ultSac = T; ultAccion = T;
    orbs.forEach(function (o) { if (o.tipo === "g") return; o.vy -= rnd(300, 720); o.vx += rnd(-360, 360); });
    anuncia("¡SACUDIDA!", "#ffb300", 1.2); temblor = Math.max(temblor, 12); sfxSacudida(); vibra([60, 40, 60]); return true;
  }

  // ---- Gatito ----
  var GATOS = [
    { n: "naranjo", f: [255, 154, 61], r: "#ffd08a", p: 70 },
    { n: "negro", f: [60, 40, 100], r: "#ff4df0", p: 15 },
    { n: "blanco", f: [236, 232, 255], r: "#ffffff", p: 10 },
    { n: "arcoiris", f: [255, 255, 255], r: "#ffffff", p: 5 }
  ];
  function llegaGato() {
    var q = Math.random() * 100, tipo = q < 70 ? 0 : q < 85 ? 1 : q < 95 ? 2 : 3, x = Math.random() < .5 ? LEFT + 40 : RIGHT - 40, g = nuevoOrbe(0, x, 112, "g");
    g.vy = 120; g.gs = "llega"; g.gt = .9; g.cat = GATOS[tipo]; g.hechos = 0; g.vida = 0; g.cool = 0; g.obj = null; g.par = null; g.cari = 0; g.dir = x < W / 2 ? 1 : -1; g.pata = 0; g.pd = [0, 0]; g.golpeado = false; g.zt = 0;
    orbs.push(g); gato = g; humo(x, 112, "#ffffff", 8); chispas(x, 112, "#ffffff", 20, 180); sfxMiau(1.1); ultToast = Math.min(ultToast, T - 3);
  }
  function normales() { return orbs.filter(function (o) { return o.tipo === "n" && !o.muerto && o.y > 125; }); }
  function eligeObjetivo(g) {
    var n = normales(); if (!n.length) { g.obj = null; return; }
    if (!caos()) {
      var mejor = null, md = 1e9;
      for (var i = 0; i < n.length; i++) for (var j = i + 1; j < n.length; j++) if (n[i].l === n[j].l) { var d = Math.hypot(n[i].x - n[j].x, n[i].y - n[j].y) - n[i].r - n[j].r; if (d > 6 && d < 190 && d < md) { md = d; mejor = [n[i], n[j]]; } }
      if (mejor) { g.obj = mejor[0]; g.par = mejor[1]; return; }
    }
    g.obj = n[Math.floor(Math.random() * n.length)]; g.par = null;
  }
  function iaGato(g, dt) {
    g.vida += dt; g.gt -= dt; g.cool = Math.max(0, g.cool - dt);
    var suelo = Math.abs(g.vy) < 60 && (g.y + g.r > FLOOR - 4 || orbs.some(function (o) { return o !== g && !o.muerto && Math.hypot(o.x - g.x, o.y - g.y) < o.r + g.r + 3 && o.y > g.y; }));
    var bomb = null, bd = 1e9; orbs.forEach(function (o) { if (o.tipo === "b" && !o.muerto) { var d = Math.hypot(o.x - g.x, o.y - g.y); if (d < bd) { bd = d; bomb = o; } } });
    if (bomb && bd < 150 && g.gs !== "se va") { g.gs = "asusta"; g.gt = .8; }
    if (g.gs === "asusta") { var dir = Math.sign(g.x - (bomb ? bomb.x : W / 2)) || 1; g.vx += dir * 900 * dt; g.vx = Math.max(-260, Math.min(260, g.vx)); if (suelo && g.cool <= 0 && Math.random() < .08) { g.vy = -560; g.cool = .5; } if (g.gt <= 0 && (!bomb || bd >= 150)) { g.gs = "busca"; g.obj = null; } return; }
    if (g.vida > 24 && g.gs !== "se va") { g.gs = "se va"; g.gt = 4; }
    switch (g.gs) {
      case "llega": if (g.gt <= 0) { g.gs = "busca"; g.obj = null; } break;
      case "busca":
        if (!g.obj || g.obj.muerto || g.obj.tipo !== "n") { eligeObjetivo(g); if (!g.obj) { g.gs = g.hechos ? "duerme" : "duerme"; g.gt = 3.5; break; } }
        var dx = g.obj.x - g.x, dy = g.obj.y - g.y, d = Math.hypot(dx, dy);
        g.dir = dx >= 0 ? 1 : -1;
        g.vx += Math.sign(dx) * 800 * dt; g.vx = Math.max(-190, Math.min(190, g.vx));
        if (suelo && g.cool <= 0 && (dy < -30 || d < 120) && Math.random() < .1) { g.vy = -(380 + Math.min(300, Math.abs(dy) * 1.1)); g.cool = .7; }
        if (d < g.r + g.obj.r + 12) { g.gs = "golpea"; g.gt = .4; g.golpeado = false; g.pd = [dx / (d || 1), dy / (d || 1)]; }
        break;
      case "golpea":
        g.pata = Math.min(1, (.4 - g.gt) / .2);
        if (!g.golpeado && g.gt <= .22 && g.obj && !g.obj.muerto) {
          g.golpeado = true; var o = g.obj, ix, iy;
          if (g.par && !g.par.muerto) { var px = g.par.x - o.x, py = g.par.y - o.y, pd = Math.hypot(px, py) || 1; ix = px / pd * 520; iy = py / pd * 520 - 120; }
          else { var a = rnd(-2.6, -.5); ix = Math.cos(a) * (caos() ? 640 : 260); iy = Math.sin(a) * (caos() ? 640 : 260); }
          o.vx += ix; o.vy += iy; o.emo = "sorpresa"; o.emoT = 1; chispas(o.x, o.y, "#ffffff", 12, 160); cora(o.x, o.y, 2, 140, 1); sfxMiau(1.25 + Math.random() * .2);
        }
        if (g.gt <= 0) { g.hechos++; g.pata = 0; g.obj = null; g.par = null; if (g.hechos >= (caos() ? 4 : 3)) { g.gs = "duerme"; g.gt = 4; g.zt = 0; } else g.gs = "busca"; }
        break;
      case "duerme":
        g.vx *= .9; g.zt -= dt; if (g.zt <= 0) { g.zt = .7; textos.push({ x: g.x + g.r * .7, y: g.y - g.r, t: "z", c: "#c9d2ff", s: 16, life: .9 }); }
        if (g.gt <= 0) { g.gs = "se va"; g.gt = 4; sfxMiau(.9); }
        break;
      case "se va":
        var pared = g.x < W / 2 ? -1 : 1; g.dir = pared; g.vx += pared * 900 * dt; g.vx = Math.max(-240, Math.min(240, g.vx));
        if (suelo && g.cool <= 0 && Math.random() < .06) { g.vy = -480; g.cool = .6; }
        if ((pared < 0 && g.x < LEFT + g.r + 8) || (pared > 0 && g.x > RIGHT - g.r - 8) || g.gt <= 0) despideGato(g);
        break;
    }
  }
  function despideGato(g) {
    g.muerto = true; gato = null; gatoT = rnd(34, 52); humo(g.x, g.y, "#ffffff", 8); chispas(g.x, g.y, "#ffffff", 30, 220); cora(g.x, g.y, 10, 260, 1); sfxMiau(1.15);
    var pts = 500 * oleada(); score += pts; texto(g.x, g.y - 30, "+" + pts, "#ffd1fa", 20); fiebreB = Math.min(.98, fiebreB + .2);
    texto(g.x, g.y - 52, "¡Gracias por jugar!", "#fff", 13);
  }
  function gatoEn(x, y) { if (!gato || gato.muerto) return null; return Math.hypot(gato.x - x, gato.y - y) < gato.r + 16 ? gato : null; }
  function acaricia(g) {
    ultAccion = T; g.cari++; g.feliz = 1.2; var pts = 100 * oleada(); score += pts; cora(g.x, g.y - 10, 14, 260, 1); chispas(g.x, g.y, "#ff4d9a", 16, 200); texto(g.x, g.y - g.r - 8, "+" + pts, "#ffd1fa", 18);
    sfxRonroneo(1.3); sfxMiau(1.3); vibra(20); dice("gato", undefined, true);
    if (g.cari >= 3 && g.gs !== "se va") { g.gs = "se va"; g.gt = 4; fiebreB = Math.min(.98, fiebreB + .15); }
  }

  function bestActual() { return best[cfg.modo]; }
  function guardaBest() { if (score > bestActual()) { best[cfg.modo] = score; guardar(); } }
  function derrota() {
    if (estado !== "play") return;
    estado = "limpia"; limpiaT = 0; sfxPerder(); temblor = 10; avisos = []; sismo = 0; viento = null; guardaBest();
  }
  function paso1(dt) {
    var imp = [], i, o;
    T += dt; cooldown = Math.max(0, cooldown - dt);
    tiltAng += (tiltTarget - tiltAng) * Math.min(1, dt * 8);
    gA = Math.max(-MAXANG, Math.min(MAXANG, (cfg.incl ? tiltAng : 0) + vientoAng())); gx = G * Math.sin(gA); gy = G * Math.cos(gA);
    for (var s = 0; s < SUB; s++) fisica(dt / SUB, imp);
    fusiones();
    var boom = [];
    for (i = 0; i < orbs.length; i++) {
      o = orbs[i];
      if (o.tipo === "b") {
        o.fuse -= dt; var num = Math.ceil(o.fuse);
        if (num !== o.num) { o.num = num; if (num > 0) sfxTic(1 - o.fuse / o.fuse0); }
        if (Math.random() < .5) chispas(o.x + o.r * .4, o.y - o.r - 5, "#ffb300", 1, 80);
        if (o.fuse <= 0) boom.push(o);
      } else if (o.tipo === "g") iaGato(o, dt);
    }
    boom.forEach(explota); orbs = orbs.filter(function (q) { return !q.muerto; });
    if (caos()) eventos(dt);
    gatoT -= dt; if (gatoT <= 0 && !gato) { llegaGato(); gatoT = 999; }
    procesaAvisos(dt);
    if (fiebreT > 0) { fiebreT -= dt; fiebreB = Math.max(0, fiebreT / 10); if (fiebreT <= 0) { fiebreT = 0; fiebreB = 0; } }
    else if (T - ultimaFusion > 3) fiebreB = Math.max(0, fiebreB - .04 * dt);
    if (hito < HITOS.length && score >= HITOS[hito]) { dice("puntos", HITOS[hito], true); hito++; }
    for (i = 0; i < imp.length && i < 3; i++) sfxTok(imp[i][0], imp[i][1]);
    var alerta = 0;
    for (i = 0; i < orbs.length; i++) {
      o = orbs[i]; if (o.tipo === "b" || o.tipo === "g") continue;
      if (T - o.nac > 1.2 && o.y - o.r < DANGER && Math.abs(o.vy) < 70) { o.over += dt; if (o.over > alerta) alerta = o.over; } else o.over = Math.max(0, o.over - dt * 2);
      if (o.over > 2.4) { derrota(); return; }
    }
    rojo = alerta;
  }
  function pasoLimpieza(dt) {
    limpiaT += dt; gato = null;
    var cuantos = Math.max(1, Math.ceil(orbs.length / 18));
    while (cuantos-- > 0 && orbs.length) {
      var k = Math.floor(Math.random() * orbs.length), o = orbs.splice(k, 1)[0], c = o.tipo === "b" ? "#ff3d5e" : o.tipo === "g" ? "#ffffff" : COLORS[o.l];
      chispas(o.x, o.y, c, 18 + o.l * 3, 270); cora(o.x, o.y, 2, 180, 1); anillo(o.x, o.y, c, o.r * .8);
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
  function orejas(x, y, r, col, a) {
    ctx.save(); ctx.globalAlpha = a == null ? 1 : a;
    [-1, 1].forEach(function (s) {
      ctx.beginPath(); ctx.moveTo(x + s * r * .88, y - r * .12); ctx.lineTo(x + s * r * .78, y - r * 1.2); ctx.lineTo(x + s * r * .22, y - r * .86); ctx.closePath();
      ctx.fillStyle = rgba(col, .9); ctx.fill(); ctx.lineWidth = Math.max(1.5, r * .07); ctx.strokeStyle = rgba(mezcla("#" + ((col[0] << 16) | (col[1] << 8) | col[2]).toString(16).padStart(6, "0"), .6), .95); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x + s * r * .74, y - r * .3); ctx.lineTo(x + s * r * .7, y - r * .95); ctx.lineTo(x + s * r * .38, y - r * .78); ctx.closePath(); ctx.fillStyle = "rgba(255,170,200,.55)"; ctx.fill();
    });
    ctx.restore();
  }
  function bigotes(x, y, r) {
    ctx.save(); ctx.strokeStyle = "rgba(255,255,255,.65)"; ctx.lineWidth = Math.max(1, r * .05); ctx.lineCap = "round";
    [-1, 1].forEach(function (s) { for (var i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(x + s * r * .55, y + r * .22 + i * r * .06); ctx.lineTo(x + s * r * 1.08, y + r * .12 + i * r * .2); ctx.stroke(); } });
    ctx.restore();
  }
  function emocion(o) {
    if (o.tipo === "x") return "dormido";
    if (fiebreT > 0) return "amor";
    if (sismo > 0) return "mareo";
    if (o.emoT > 0 && o.emo) return o.emo;
    if (o.over > .3) return "miedo";
    if (estado === "play" && T - ultAccion > 7) return "sueno";
    return "normal";
  }
  function cara(o, x, y, r) {
    var emo = emocion(o), s = r, er = Math.max(1.7, s * .17), ex = s * .32, ey = -s * .06, seed = o.seed || 0;
    var tx = Math.max(LEFT, Math.min(RIGHT, aim)), ty = SPAWN_Y, dx = tx - x, dy = ty - y, d = Math.hypot(dx, dy) || 1, lx = dx / d * er * .4, ly = dy / d * er * .4;
    if (estado !== "play") { lx = 0; ly = 0; }
    var blink = ((T + seed) % 4.3) < .12, dark = "#1b1038";
    ctx.save(); ctx.lineCap = "round"; ctx.lineJoin = "round";
    if (emo === "feliz" || emo === "normal" || emo === "amor" || emo === "sorpresa") { ctx.fillStyle = "rgba(255,120,170,.38)"; [-1, 1].forEach(function (sg) { ctx.beginPath(); ctx.ellipse(x + sg * s * .58, y + s * .2, s * .14, s * .09, 0, 0, 7); ctx.fill(); }); }
    ctx.strokeStyle = dark; ctx.fillStyle = dark; ctx.lineWidth = Math.max(1.3, s * .07);
    [-1, 1].forEach(function (sg) {
      var cx = x + sg * ex, cy = y + ey;
      if (emo === "dormido" || blink) { ctx.beginPath(); ctx.arc(cx, cy, er, .15 * Math.PI, .85 * Math.PI); ctx.stroke(); }
      else if (emo === "feliz") { ctx.beginPath(); ctx.arc(cx, cy + er * .5, er, 1.15 * Math.PI, 1.85 * Math.PI); ctx.stroke(); }
      else if (emo === "amor") { ctx.fillStyle = "#ff3d81"; corazon(ctx, cx, cy + er * .1, er * 1.15); ctx.fill(); ctx.fillStyle = dark; }
      else if (emo === "mareo") { ctx.beginPath(); ctx.arc(cx, cy, er * 1.05, 0, 5.2); ctx.stroke(); ctx.beginPath(); ctx.arc(cx, cy, er * .45, 1, 6); ctx.stroke(); }
      else if (emo === "sueno") { ctx.beginPath(); ctx.arc(cx, cy, er, 0, 7); ctx.fill(); ctx.fillStyle = "rgba(255,255,255,.9)"; ctx.fillRect(cx - er * 1.2, cy - er * 1.2, er * 2.4, er * 1.15); ctx.fillStyle = dark; ctx.beginPath(); ctx.moveTo(cx - er * 1.2, cy - er * .05); ctx.lineTo(cx + er * 1.2, cy - er * .05); ctx.stroke(); }
      else if (emo === "miedo") { ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(cx, cy, er * 1.3, 0, 7); ctx.fill(); ctx.strokeStyle = dark; ctx.stroke(); ctx.fillStyle = dark; ctx.beginPath(); ctx.arc(cx, cy, er * .45, 0, 7); ctx.fill(); }
      else if (emo === "sorpresa") { ctx.beginPath(); ctx.arc(cx, cy, er * 1.15, 0, 7); ctx.fill(); ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(cx - er * .3, cy - er * .3, er * .4, 0, 7); ctx.fill(); ctx.fillStyle = dark; }
      else { ctx.beginPath(); ctx.arc(cx + lx, cy + ly, er, 0, 7); ctx.fill(); ctx.fillStyle = "rgba(255,255,255,.95)"; ctx.beginPath(); ctx.arc(cx + lx - er * .3, cy + ly - er * .35, er * .38, 0, 7); ctx.fill(); ctx.fillStyle = dark; }
    });
    ctx.strokeStyle = dark; ctx.fillStyle = dark; var my = y + s * .3;
    if (emo === "feliz" || emo === "amor") { ctx.beginPath(); ctx.arc(x, my - s * .06, s * .2, .1 * Math.PI, .9 * Math.PI); ctx.closePath(); ctx.fillStyle = "#7a1d4e"; ctx.fill(); ctx.stroke(); }
    else if (emo === "miedo" || emo === "sorpresa") { ctx.beginPath(); ctx.ellipse(x, my, s * .08, s * .11, 0, 0, 7); ctx.fill(); }
    else if (emo === "mareo") { ctx.beginPath(); ctx.moveTo(x - s * .18, my); ctx.quadraticCurveTo(x - s * .06, my - s * .08, x, my); ctx.quadraticCurveTo(x + s * .06, my + s * .08, x + s * .18, my); ctx.stroke(); }
    else if (emo === "sueno" || emo === "dormido") { ctx.beginPath(); ctx.ellipse(x, my, s * .06, s * .05, 0, 0, 7); ctx.stroke(); }
    else { ctx.beginPath(); ctx.arc(x, my - s * .1, s * .14, .15 * Math.PI, .85 * Math.PI); ctx.stroke(); }
    if (emo === "dormido" && s > 18) { ctx.fillStyle = "rgba(220,230,255," + (.5 + .4 * Math.sin(T * 3 + seed)) + ")"; ctx.font = "700 " + Math.round(s * .55) + "px sans-serif"; ctx.textAlign = "left"; ctx.fillText("z", x + s * .55, y - s * .45); }
    ctx.restore();
  }
  function dibujaArco(o, x, y, esc, alfa) {
    var r = RAD[2], h = (T * 140) % 360, rr = r * esc, a = alfa == null ? 1 : alfa;
    ctx.save(); ctx.globalAlpha = a; ctx.globalCompositeOperation = "lighter";
    var gl = ctx.createRadialGradient(x, y, rr * .5, x, y, rr * 2.4); gl.addColorStop(0, "hsla(" + h + ",100%,60%,.5)"); gl.addColorStop(1, "hsla(" + h + ",100%,60%,0)");
    ctx.fillStyle = gl; ctx.fillRect(x - rr * 2.4, y - rr * 2.4, rr * 4.8, rr * 4.8);
    ctx.globalCompositeOperation = "source-over";
    var g = ctx.createRadialGradient(x - rr * .3, y - rr * .35, rr * .1, x, y, rr);
    g.addColorStop(0, "hsla(" + h + ",100%,85%,.98)"); g.addColorStop(.55, "hsla(" + ((h + 70) % 360) + ",100%,60%,.75)"); g.addColorStop(1, "hsla(" + ((h + 150) % 360) + ",100%,55%,.95)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, rr, 0, 7); ctx.fill();
    ctx.lineWidth = Math.max(2, rr * .07); ctx.strokeStyle = "rgba(255,255,255,.9)"; ctx.beginPath(); ctx.arc(x, y, rr - ctx.lineWidth / 2, 0, 7); ctx.stroke();
    ctx.restore();
    var o2 = { tipo: "n", seed: o.seed || 0, emo: "feliz", emoT: 1, over: 0 }; cara(o2, x, y, rr);
  }
  function dibujaBomba(o, x, y, esc) {
    var r = o.r * esc, urg = o.fuse0 ? 1 - o.fuse / o.fuse0 : 0, pul = .5 + .5 * Math.sin(T * (6 + urg * 20)), sig = o.ord > 0 && minOrd(o.grupo) === o.ord;
    ctx.save();
    ctx.globalCompositeOperation = "lighter"; var gl = ctx.createRadialGradient(x, y, r * .6, x, y, r * 2.8);
    gl.addColorStop(0, "rgba(255,61,94," + (.25 + .4 * pul * (.4 + urg)) + ")"); gl.addColorStop(1, "rgba(255,61,94,0)"); ctx.fillStyle = gl; ctx.fillRect(x - r * 2.8, y - r * 2.8, r * 5.6, r * 5.6);
    ctx.globalCompositeOperation = "source-over";
    var g = ctx.createRadialGradient(x - r * .3, y - r * .35, r * .1, x, y, r); g.addColorStop(0, "#3a2a55"); g.addColorStop(.6, "#150d28"); g.addColorStop(1, "#05030c");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = "rgba(255," + Math.floor(61 + 100 * (1 - urg)) + ",94," + (.6 + .4 * pul) + ")"; ctx.shadowColor = "#ff3d5e"; ctx.shadowBlur = 10; ctx.beginPath(); ctx.arc(x, y, r - 1.5, 0, 7); ctx.stroke(); ctx.shadowBlur = 0;
    if (o.dura > 1) { ctx.lineWidth = 4; ctx.strokeStyle = "rgba(200,210,255,.9)"; ctx.beginPath(); ctx.arc(x, y, r + 3, 0, 7); ctx.stroke(); }
    ctx.strokeStyle = "#8a7aa8"; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(x + r * .3, y - r * .9); ctx.quadraticCurveTo(x + r * .6, y - r * 1.3, x + r * .4, y - r * 1.45); ctx.stroke();
    ctx.fillStyle = "#ffb300"; ctx.beginPath(); ctx.arc(x + r * .4, y - r * 1.45, 2.5 + pul * 2, 0, 7); ctx.fill();
    ctx.fillStyle = "#fff"; ctx.shadowColor = "#ff3d5e"; ctx.shadowBlur = 8; ctx.font = "700 " + Math.round(r * .95) + "px 'Bricolage Grotesque', sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText(o.ord > 0 ? String(o.ord) : String(Math.max(1, Math.ceil(o.fuse))), x, y + 1); ctx.shadowBlur = 0; ctx.textBaseline = "alphabetic";
    if (o.ord > 0) { ctx.lineWidth = 3; ctx.strokeStyle = sig ? "#19ffb0" : "#ff7a3d"; ctx.beginPath(); ctx.arc(x, y, r + 8, -Math.PI / 2, -Math.PI / 2 + 6.283 * Math.max(0, o.fuse / o.fuse0)); ctx.stroke(); }
    ctx.setLineDash([4, 5]); ctx.lineDashOffset = -T * 25; ctx.lineWidth = 1.5; ctx.strokeStyle = sig || o.ord === 0 ? "rgba(255,209,250," + (.35 + .3 * pul) + ")" : "rgba(255,255,255,.12)"; ctx.beginPath(); ctx.arc(x, y, r + 14, 0, 7); ctx.stroke();
    ctx.restore();
  }
  function dibujaGato(g, x, y) {
    var r = g.r, c = g.cat, dorm = g.gs === "duerme", sust = g.gs === "asusta", feliz = g.feliz > 0, h = (T * 120) % 360;
    var rim = c.n === "arcoiris" ? "hsl(" + h + ",100%,70%)" : c.r, fill = c.n === "arcoiris" ? "hsl(" + h + ",100%,60%)" : "rgb(" + c.f[0] + "," + c.f[1] + "," + c.f[2] + ")";
    var wag = Math.sin(T * (dorm ? 1.4 : sust ? 14 : 6)) * (dorm ? .25 : .6), sq = 1 + Math.sin(T * (dorm ? 2 : 7)) * .025;
    ctx.save(); ctx.translate(x, y); ctx.scale(g.dir >= 0 ? 1 : 1, 1);
    ctx.globalCompositeOperation = "lighter"; var gl = ctx.createRadialGradient(0, 0, r * .5, 0, 0, r * 2.4); gl.addColorStop(0, c.n === "arcoiris" ? "hsla(" + h + ",100%,60%,.4)" : rgba(c.f, .35)); gl.addColorStop(1, "rgba(0,0,0,0)"); ctx.fillStyle = gl; ctx.fillRect(-r * 2.4, -r * 2.4, r * 4.8, r * 4.8);
    ctx.globalCompositeOperation = "source-over";
    var tl = -g.dir * r; ctx.strokeStyle = fill; ctx.lineWidth = r * .24; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(tl * .85, r * .35); ctx.bezierCurveTo(tl * 1.6, r * .3, tl * 1.5 + wag * r * .5, -r * .7, tl * 1.15 + wag * r * .7, -r * (sust ? 1.5 : 1.15)); ctx.stroke();
    ctx.strokeStyle = rim; ctx.lineWidth = r * .06; ctx.stroke();
    ctx.scale(1, sq);
    [-1, 1].forEach(function (s) { ctx.beginPath(); ctx.moveTo(s * r * .9, -r * .1); ctx.lineTo(s * r * .72, -r * 1.25); ctx.lineTo(s * r * .15, -r * .88); ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); ctx.lineWidth = r * .07; ctx.strokeStyle = rim; ctx.stroke(); ctx.beginPath(); ctx.moveTo(s * r * .7, -r * .3); ctx.lineTo(s * r * .66, -r * .98); ctx.lineTo(s * r * .32, -r * .8); ctx.closePath(); ctx.fillStyle = "rgba(255,150,190,.6)"; ctx.fill(); });
    var gr = ctx.createRadialGradient(-r * .3, -r * .35, r * .1, 0, 0, r); gr.addColorStop(0, "rgba(255,255,255,.55)"); gr.addColorStop(.5, fill); gr.addColorStop(1, fill);
    ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill(); ctx.lineWidth = r * .08; ctx.strokeStyle = rim; ctx.shadowColor = rim; ctx.shadowBlur = 10; ctx.stroke(); ctx.shadowBlur = 0;
    var dark = c.n === "negro" ? "#e8d9ff" : "#2a1636";
    ctx.fillStyle = dark; ctx.strokeStyle = dark; ctx.lineWidth = r * .07;
    [-1, 1].forEach(function (s) {
      var ex = s * r * .38, ey = -r * .08;
      if (dorm || feliz) { ctx.beginPath(); ctx.arc(ex, ey + (feliz && !dorm ? r * .08 : 0), r * .17, dorm ? .1 * Math.PI : 1.1 * Math.PI, dorm ? .9 * Math.PI : 1.9 * Math.PI); ctx.stroke(); }
      else { ctx.fillStyle = "#c8ff4d"; ctx.beginPath(); ctx.ellipse(ex, ey, r * (sust ? .22 : .17), r * (sust ? .27 : .2), 0, 0, 7); ctx.fill(); ctx.fillStyle = "#1a0f2a"; ctx.beginPath(); ctx.ellipse(ex + (g.dir > 0 ? 1 : -1) * r * .02, ey, r * (sust ? .05 : .06), r * .17, 0, 0, 7); ctx.fill(); ctx.fillStyle = dark; }
    });
    ctx.fillStyle = "#ff7aa8"; ctx.beginPath(); ctx.moveTo(-r * .08, r * .1); ctx.lineTo(r * .08, r * .1); ctx.lineTo(0, r * .2); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = dark; ctx.beginPath(); ctx.moveTo(0, r * .2); ctx.lineTo(0, r * .27); ctx.arc(-r * .1, r * .27, r * .1, 0, .9 * Math.PI); ctx.moveTo(0, r * .27); ctx.arc(r * .1, r * .27, r * .1, Math.PI, .1 * Math.PI, true); ctx.stroke();
    ctx.fillStyle = "rgba(255,120,170,.4)"; [-1, 1].forEach(function (s) { ctx.beginPath(); ctx.ellipse(s * r * .62, r * .2, r * .13, r * .08, 0, 0, 7); ctx.fill(); });
    ctx.strokeStyle = "rgba(255,255,255,.7)"; ctx.lineWidth = r * .04; [-1, 1].forEach(function (s) { for (var i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(s * r * .5, r * .2 + i * r * .05); ctx.lineTo(s * r * 1.15, r * .1 + i * r * .2); ctx.stroke(); } });
    ctx.fillStyle = fill; ctx.strokeStyle = rim; ctx.lineWidth = r * .05;
    var px = g.gs === "golpea" ? g.pd[0] * r * 1.1 * g.pata : 0, py = g.gs === "golpea" ? g.pd[1] * r * 1.1 * g.pata : 0;
    [-1, 1].forEach(function (s, i) { var ox = s * r * .45 + (i === 1 ? px : 0), oy = r * .95 + (i === 1 ? py : 0); ctx.beginPath(); ctx.arc(ox, oy, r * .22, 0, 7); ctx.fill(); ctx.stroke(); });
    ctx.restore();
  }
  function dibujaItem(o, x, y, esc, alfa) {
    if (o.tipo === "g") return dibujaGato(o, x, y);
    if (o.tipo === "a") return dibujaArco(o, x, y, esc, alfa);
    if (o.tipo === "b") return dibujaBomba(o, x, y, esc);
    var r = RAD[o.l] * esc, gatitos = cfg.tema === "g";
    if (gatitos) orejas(x, y, r, o.tipo === "x" ? [135, 145, 181] : rgb(COLORS[o.l]), alfa);
    dibujaOrbe(o.l, x, y, esc, alfa, o.tipo === "x");
    if (alfa == null || alfa > .6) { cara(o, x, y, r); if (gatitos) bigotes(x, y, r); }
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
    if (caos()) { ctx.fillStyle = extremo() ? "#ff8a9a" : "#8fa0c8"; ctx.fillText((extremo() ? "EXTREMO · " : "") + "OLEADA " + oleada(), 16, 86); }
    if (cfg.incl || viento) {
      var bx = W / 2, by = 14, off = gA / MAXANG * 34; ctx.strokeStyle = "rgba(143,160,200,.7)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(bx - 40, by); ctx.lineTo(bx + 40, by); ctx.stroke();
      ctx.fillStyle = viento ? "#00e5ff" : "#19ffb0"; ctx.beginPath(); ctx.arc(bx + off, by, 4.5, 0, 7); ctx.fill();
    }
    ctx.fillStyle = "#8fa0c8"; ctx.font = "700 10px 'IBM Plex Sans', sans-serif"; ctx.textAlign = "center"; ctx.fillText("SIGUIENTE", W - 44, 62);
    dibujaItem(siguiente, W - 44, 82, .62, estado === "play" ? 1 : .4);
  }
  function avisosDibuja() {
    avisos.forEach(function (a) {
      if (a.k === "temblor") return;
      var u = 1 - a.t / a.t0, p = .5 + .5 * Math.sin(T * 22);
      if (a.k === "viento") { ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.strokeStyle = "rgba(0,229,255," + (.3 + .5 * p) + ")"; ctx.lineWidth = 3; ctx.lineCap = "round"; for (var q = 0; q < 4; q++) { var yy = 200 + q * 90, xx = W / 2 - a.dir * (50 - u * 80 * 0); ctx.beginPath(); ctx.moveTo(xx - a.dir * 50, yy); ctx.lineTo(xx + a.dir * 50, yy); ctx.lineTo(xx + a.dir * 36, yy - 10); ctx.moveTo(xx + a.dir * 50, yy); ctx.lineTo(xx + a.dir * 36, yy + 10); ctx.stroke(); } ctx.restore(); return; }
      var col = a.k === "bomba" ? "255,61,94" : "0,229,255";
      ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.strokeStyle = "rgba(" + col + "," + (.35 + .5 * p) + ")"; ctx.fillStyle = ctx.strokeStyle; ctx.lineWidth = 2; ctx.setLineDash([4, 6]); ctx.lineDashOffset = -T * 40;
      ctx.beginPath(); ctx.moveTo(a.x, 112); ctx.lineTo(a.x, 112 + 70 + 40 * u); ctx.stroke(); ctx.setLineDash([]);
      ctx.beginPath(); ctx.moveTo(a.x - 11, 104); ctx.lineTo(a.x + 11, 104); ctx.lineTo(a.x, 122 + 6 * p); ctx.closePath(); ctx.fill();
      if (a.k === "bomba") { ctx.font = "700 11px 'IBM Plex Sans', sans-serif"; ctx.textAlign = "center"; ctx.fillText(a.ord > 0 ? "¡" + a.ord + "!" : "¡BOMBA!", a.x, 140); }
      ctx.restore();
    });
  }
  function dibujaFxCapa() {
    var i, p;
    for (i = 0; i < humos.length; i++) { p = humos[i]; var gr = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r); gr.addColorStop(0, rgba(p.c, .28 * p.life)); gr.addColorStop(1, rgba(p.c, 0)); ctx.fillStyle = gr; ctx.fillRect(p.x - p.r, p.y - p.r, p.r * 2, p.r * 2); }
    for (i = 0; i < anillos.length; i++) { p = anillos[i]; ctx.lineWidth = 2 + 4 * p.life; ctx.strokeStyle = rgba(p.c, Math.max(0, p.life) * .8); ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.stroke(); }
    for (i = 0; i < destellos.length; i++) {
      p = destellos[i]; var rr = p.r * (1.3 - p.life * .3); ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = rgba(p.c, Math.max(0, p.life) * .9);
      ctx.beginPath(); for (var k = 0; k < 8; k++) { var ang = k * Math.PI / 4, rad = k % 2 ? rr * .18 : rr; ctx.lineTo(Math.cos(ang) * rad, Math.sin(ang) * rad); } ctx.closePath(); ctx.fill(); ctx.restore();
    }
    for (i = 0; i < rayos.length; i++) { p = rayos[i]; ctx.lineWidth = 5 * p.life; ctx.strokeStyle = rgba(p.c, .55 * p.life); ctx.beginPath(); p.pts.forEach(function (q, j) { if (j) ctx.lineTo(q[0], q[1]); else ctx.moveTo(q[0], q[1]); }); ctx.stroke(); ctx.lineWidth = 1.8; ctx.strokeStyle = "rgba(255,255,255," + p.life + ")"; ctx.stroke(); }
    ctx.lineCap = "round";
    for (i = 0; i < parts.length; i++) {
      p = parts[i];
      if (p.h) { var s = spriteCor(p.ci), sz = 18 * p.w; ctx.globalAlpha = Math.min(1, p.life * 1.4); ctx.drawImage(s, p.x - sz / 2, p.y - sz / 2, sz, sz); }
      else { ctx.globalAlpha = Math.min(1, p.life * 1.6); ctx.lineWidth = p.w * Math.min(1, p.life * 1.6); ctx.strokeStyle = p.cs; ctx.beginPath(); ctx.moveTo(p.px, p.py); ctx.lineTo(p.x + .01, p.y); ctx.stroke(); }
    }
    ctx.globalAlpha = 1;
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
    ctx.globalCompositeOperation = "lighter"; dibujaFxCapa(); ctx.globalCompositeOperation = "source-over";
    ctx.textAlign = "center";
    for (i = 0; i < textos.length; i++) { p = textos[i]; ctx.globalAlpha = Math.max(0, Math.min(1, p.life * 1.6)); ctx.font = "700 " + p.s + "px 'Bricolage Grotesque', sans-serif"; ctx.shadowColor = p.c; ctx.shadowBlur = 10; ctx.fillStyle = "#fff"; ctx.fillText(p.t, p.x, p.y); }
    ctx.shadowBlur = 0; ctx.globalAlpha = 1;
    if (comboVer > 0 && combo >= 2) {
      var k = Math.min(1, comboVer * 2), esc = 1 + (comboVer > 1.2 ? (comboVer - 1.2) * 2.2 : 0);
      ctx.save(); ctx.translate(W / 2, 400); ctx.scale(esc, esc); ctx.globalAlpha = k; ctx.font = "700 34px 'Bricolage Grotesque', sans-serif"; ctx.shadowColor = COLORS[Math.min(10, combo + 2)]; ctx.shadowBlur = 20; ctx.fillStyle = "#fff"; ctx.fillText("COMBO ×" + combo, 0, 0); ctx.restore();
    }
    if (anuncio) {
      var u = anuncio.t / anuncio.max, e2 = 1 + Math.max(0, u - .8) * 3;
      ctx.save(); ctx.translate(W / 2, 330); ctx.scale(e2, e2); ctx.globalAlpha = Math.min(1, u * 3); ctx.font = "700 34px 'Bricolage Grotesque', sans-serif"; ctx.shadowColor = anuncio.col; ctx.shadowBlur = 24; ctx.fillStyle = "#fff"; ctx.fillText(anuncio.txt, 0, 0); ctx.restore();
    }
    ctx.restore();
    if (flash > 0) { ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.fillStyle = "rgba(255,110,70," + flash * .4 + ")"; ctx.fillRect(-20, -20, W + 40, H + 40); ctx.restore(); }
    if (flashB > 0) { ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.fillStyle = "rgba(255,255,255," + flashB * .45 + ")"; ctx.fillRect(-20, -20, W + 40, H + 40); ctx.restore(); }
    hud();
    ctx.restore();
  }

  // ======================= Bucle =======================
  function ajusta() {
    var r = cv.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1), w = Math.max(1, Math.round(r.width * dpr));
    if (cv.width !== w) { cv.width = w; cv.height = Math.round(w * H / W); K = w / W; cuerpos = []; grises = []; brillos = []; }
  }
  function adapta(realDt) {
    if (cfg.fx !== "auto") return;
    emaDt += (realDt * 1000 - emaDt) * .05;
    if (emaDt > 27 && estado !== "menu") { lentos++; if (lentos > 120 && Q > 0) { Q--; lentos = 0; emaDt = 16; } } else lentos = Math.max(0, lentos - 1);
  }
  function cuadro(ts) {
    requestAnimationFrame(cuadro);
    var real = Math.max(0, (ts - last) / 1000), dt = Math.min(.05, real); last = ts;
    ajusta();
    if (lento > 0) lento = Math.max(0, lento - dt);
    if (pausa) { dibuja(); return; }
    if (real < .5) adapta(real);
    if (estado === "play") { acc += dt * (lento > 0 ? .35 : 1); var n = 0; while (acc >= DT && n++ < 5) { paso1(DT); acc -= DT; if (estado !== "play") break; } if (n >= 5) acc = 0; }
    else if (estado === "limpia") pasoLimpieza(dt);
    else T += dt;
    actualizaFx(dt);
    if (gato && gato.feliz > 0) gato.feliz -= dt;
    dibuja();
  }

  // ======================= Entrada =======================
  function pos(ev) { var r = cv.getBoundingClientRect(); return [(ev.clientX - r.left) / r.width * W, (ev.clientY - r.top) / r.height * H]; }
  cv.tabIndex = 0;
  cv.addEventListener("pointerdown", function (ev) {
    audio(); if (pausa) return;
    var p = pos(ev);
    if (estado === "play") {
      var b = bombaEn(p[0], p[1]); if (b) { tocaBomba(b); return; }
      var g = gatoEn(p[0], p[1]); if (g) { acaricia(g); return; }
    }
    aim = p[0]; sosteniendo = true; try { cv.setPointerCapture(ev.pointerId); } catch (e) {}
  });
  cv.addEventListener("pointermove", function (ev) { if (ev.pointerType === "mouse" || sosteniendo) aim = pos(ev)[0]; });
  cv.addEventListener("pointerup", function (ev) { if (!sosteniendo) return; sosteniendo = false; aim = pos(ev)[0]; soltar(); });
  cv.addEventListener("pointercancel", function () { sosteniendo = false; });
  cv.addEventListener("keydown", function (ev) {
    if (ev.key === "ArrowLeft") { aim = Math.max(LEFT, aim - 14); ev.preventDefault(); }
    else if (ev.key === "ArrowRight") { aim = Math.min(RIGHT, aim + 14); ev.preventDefault(); }
    else if (ev.key === " " || ev.key === "ArrowDown" || ev.key === "Enter") { soltar(); ev.preventDefault(); }
    else if (ev.key === "b" || ev.key === "B") { var b = orbs.filter(function (o) { return o.tipo === "b"; }).sort(function (a, c) { return (a.ord || 99) - (c.ord || 99); })[0]; if (b && estado === "play") tocaBomba(b); }
  });
  function modos() { ["t", "c", "e"].forEach(function (m) { $("m-" + m).setAttribute("aria-pressed", cfg.modo === m); }); }
  ["t", "c", "e"].forEach(function (m) { $("m-" + m).addEventListener("click", function () { cfg.modo = m; modos(); guardar(); }); });
  $("ov-b").addEventListener("click", empieza);
  $("b-nuevo").addEventListener("click", function () { if (estado === "menu") return; if (estado === "play") guardaBest(); empieza(); });
  $("b-msgs").addEventListener("click", abreColeccion);
  function cierra(id) { $(id).hidden = true; pausa = false; last = performance.now(); try { cv.focus({ preventScroll: true }); } catch (e) {} }
  $("col-x").addEventListener("click", function () { cierra("col"); });
  $("aj-x").addEventListener("click", function () { cierra("aj"); });
  $("b-aj").addEventListener("click", function () { $("aj").hidden = false; pausa = true; ajustes(); $("aj-x").focus(); });

  // ---- Inclinación ----
  function onOri(e) {
    if (e.gamma == null) return; gotOri = true;
    var ang = (screen.orientation && typeof screen.orientation.angle === "number") ? screen.orientation.angle : (window.orientation || 0), v;
    v = ang === 0 ? e.gamma : ang === 90 ? e.beta : (ang === 270 || ang === -90) ? -e.beta : -e.gamma; tiltRaw = v;
    tiltTarget = Math.max(-MAXANG, Math.min(MAXANG, (v - calib) * Math.PI / 180));
  }
  function onMot(e) {
    if (!cfg.incl) return; var a = e.accelerationIncludingGravity; if (!a) return;
    if (Math.hypot(a.x || 0, a.y || 0, a.z || 0) > 30) sacudir();
  }
  var sensores = false;
  function activaIncl() {
    var DO = window.DeviceOrientationEvent, DM = window.DeviceMotionEvent;
    var pide = (DO && typeof DO.requestPermission === "function") ? DO.requestPermission() : Promise.resolve("granted");
    return pide.then(function (r) {
      if (r !== "granted") throw new Error("permiso");
      if (DM && typeof DM.requestPermission === "function") return DM.requestPermission().catch(function () {});
    }).then(function () {
      if (!sensores) { window.addEventListener("deviceorientation", onOri); window.addEventListener("devicemotion", onMot); sensores = true; }
      cfg.incl = true; gotOri = false; ajustes("Moviendo el teléfono ahora se inclina la gravedad.");
      setTimeout(function () { if (!gotOri && cfg.incl) { cfg.incl = false; tiltTarget = 0; ajustes("Este dispositivo no tiene sensor de inclinación."); } }, 1800);
    }, function () { cfg.incl = false; ajustes("No diste permiso para usar el sensor de movimiento."); });
  }
  function ajustes(m) {
    $("a-musica").textContent = "Música: " + (cfg.musica ? "sí" : "no"); $("a-musica").setAttribute("aria-pressed", cfg.musica);
    $("a-incl").textContent = "Inclinar el teléfono: " + (cfg.incl ? "sí" : "no"); $("a-incl").setAttribute("aria-pressed", cfg.incl);
    $("a-fx").textContent = "Efectos: " + ({ auto: "automático", "2": "máximos", "1": "normales", "0": "ligeros" })[cfg.fx];
    $("a-tema").textContent = "Orbes: " + (cfg.tema === "g" ? "gatitos" : "neón");
    $("a-cal").disabled = !cfg.incl; if (m !== undefined) $("aj-msg").textContent = m;
  }
  $("a-musica").addEventListener("click", function () {
    cfg.musica = !cfg.musica; ajustes(); guardar();
    if (cfg.musica) { if (estado !== "menu" && audio()) { if (musicaG) musicaG.gain.value = 1; musicaOn(); } } else { if (musicaG) musicaG.gain.value = 0; musicaOff(); }
  });
  $("a-incl").addEventListener("click", function () {
    if (cfg.incl) { cfg.incl = false; tiltTarget = 0; ajustes("Inclinación desactivada."); } else activaIncl();
  });
  $("a-cal").addEventListener("click", function () { calib = tiltRaw; tiltTarget = 0; ajustes("Calibrado: esta posición es el centro."); });
  $("a-sac").addEventListener("click", function () {
    if (estado !== "play") { ajustes("Sacudir sirve durante una partida."); return; }
    var ok = sacudir(); ajustes(ok ? "¡Sacudida!" : "Espera unos segundos entre sacudidas."); if (ok) cierra("aj");
  });
  $("a-fx").addEventListener("click", function () {
    var ord = ["auto", "2", "1", "0"]; cfg.fx = ord[(ord.indexOf(cfg.fx) + 1) % 4]; Q = cfg.fx === "auto" ? 2 : +cfg.fx; lentos = 0; ajustes(); guardar();
  });
  $("a-tema").addEventListener("click", function () { cfg.tema = cfg.tema === "g" ? "n" : "g"; ajustes(); guardar(); });
  function botones() { $("b-sonido").textContent = "Sonido: " + (cfg.sonido ? "sí" : "no"); $("b-sonido").setAttribute("aria-pressed", cfg.sonido); }
  $("b-sonido").addEventListener("click", function () { cfg.sonido = !cfg.sonido; botones(); guardar(); });
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) { musicaOff(); if (ac) ac.suspend(); } else { if (ac) ac.resume(); if (cfg.musica && (estado === "play" || estado === "limpia")) musicaOn(); last = performance.now(); }
  });

  // ======================= Arranque =======================
  var g0 = guardado();
  if (g0.best && typeof g0.best === "object") { best.t = +g0.best.t || 0; best.c = +g0.best.c || 0; best.e = +g0.best.e || 0; }
  if (typeof g0.sonido === "boolean") cfg.sonido = g0.sonido;
  if (typeof g0.musica === "boolean") cfg.musica = g0.musica;
  if (g0.modo === "t" || g0.modo === "c" || g0.modo === "e") cfg.modo = g0.modo;
  if (["auto", "0", "1", "2"].indexOf(g0.fx) >= 0) cfg.fx = g0.fx;
  if (g0.tema === "g" || g0.tema === "n") cfg.tema = g0.tema;
  if (g0.leidos && typeof g0.leidos === "object") leidos = g0.leidos;
  Q = cfg.fx === "auto" ? 2 : +cfg.fx;
  botones(); modos(); ajustes(""); iniciaFondo(); reinicia(); cuentaMsgs();
  var titulo = txt(CONFIG.titulo); $("or-titulo").textContent = titulo; $("ov-t").textContent = titulo; document.title = titulo + " · Lab · Nicolás Acosta";
  $("ov-dia").textContent = "“" + mensajeDelDia() + "”";
  window.__orb = {
    get estado() { return estado; }, get score() { return score; }, get orbs() { return orbs; }, get best() { return best; }, get combo() { return combo; }, get maxNivel() { return maxNivel; },
    get fiebre() { return [fiebreB, fiebreT]; }, get leidos() { return Object.keys(leidos).length; }, get avisos() { return avisos; }, get sismo() { return sismo; }, get anuncio() { return anuncio; },
    get gato() { return gato; }, get gA() { return gA; }, get parts() { return parts.length; }, get Q() { return Q; }, get grupos() { return grupos; }, get viento() { return viento; },
    RAD: RAD, LIM: { LEFT: LEFT, RIGHT: RIGHT, FLOOR: FLOOR, DANGER: DANGER }, CAT: CAT,
    aim: function (x) { aim = x; }, soltar: soltar, empieza: empieza, modo: function (m) { cfg.modo = m; modos(); },
    poner: function (l, x, y, tipo, ex) { var o = nuevoOrbe(l, x, y, tipo); o.nac = T - 2; if (tipo === "b") { o.fuse0 = o.fuse = 4; } if (ex) for (var p in ex) o[p] = ex[p]; orbs.push(o); return o; },
    forzar: function (k) { if (k === "lluvia") lluvia(); else if (k === "bomba") bomba(); else if (k === "temblor") temblorEvt(); else if (k === "viento") vientoEvt(); else if (k === "gato") llegaGato(); },
    tocar: function (x, y) { var b = bombaEn(x, y); if (b) { tocaBomba(b); return true; } var g = gatoEn(x, y); if (g) { acaricia(g); return true; } return false; },
    inclina: function (deg) { cfg.incl = true; tiltTarget = Math.max(-MAXANG, Math.min(MAXANG, deg * Math.PI / 180)); }, sacudir: sacudir, calidad: function (q) { Q = q; cfg.fx = String(q); },
    avanza: function (s) { var n = Math.round(s / DT); for (var i = 0; i < n; i++) { if (estado === "play") paso1(DT); else if (estado === "limpia") pasoLimpieza(DT); actualizaFx(DT); } cooldown = 0; }
  };
  requestAnimationFrame(function (t) { last = t; requestAnimationFrame(cuadro); });
})();
