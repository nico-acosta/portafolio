(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var VOC = { a: [750, 1300], e: [450, 1900], i: [300, 2200], o: [480, 950], u: [320, 800] };
  var F1R = [200, 900], F2R = [600, 2400];
  var BW = [90, 110, 160, 220], GANA = [1, 2.4, 3.4, 4.5];
  var NOTAS = ["Do", "", "Re", "", "Mi", "Fa", "", "Sol", "", "La", "", "Si", "Do"];
  var NEG = { 1: 1, 3: 1, 6: 1, 8: 1, 10: 1 };
  var TECLAS = { a: 0, w: 1, s: 2, e: 3, d: 4, f: 5, t: 6, g: 7, y: 8, h: 9, u: 10, j: 11, k: 12 };
  var PRESETS = { neutra: [165, 100], grave: [100, 88], mujer: [225, 116], nino: [300, 140] };

  var est = { f1: 750, f2: 1300, tam: 1, base: 165, nota: 0, vib: .35, sop: .15, mantener: false, ptr: false, kb: {}, teclasUI: {}, hablando: false, plan: null, espacio: false };
  var ac = null, N = null, estela = [];

  function ruidoBuf(c) {
    var n = c.sampleRate * 2, b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0);
    for (var i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    return b;
  }
  // Construye la cadena de audio en un contexto (en vivo o fuera de línea).
  function construye(c, dest) {
    var n = {}, k;
    n.osc = c.createOscillator(); n.osc.type = "sawtooth"; n.osc.frequency.value = est.base;
    n.lfo = c.createOscillator(); n.lfo.frequency.value = 5.4; n.lfoG = c.createGain(); n.lfoG.gain.value = 0; n.lfo.connect(n.lfoG); n.lfoG.connect(n.osc.frequency);
    n.glot = c.createBiquadFilter(); n.glot.type = "lowpass"; n.glot.frequency.value = 1800; n.glot.Q.value = .5;
    n.vozG = c.createGain(); n.vozG.gain.value = 0;
    n.bus = c.createGain(); n.bus.gain.value = 1;
    n.osc.connect(n.glot); n.glot.connect(n.vozG); n.vozG.connect(n.bus);
    n.ruido = c.createBufferSource(); n.ruido.buffer = ruidoBuf(c); n.ruido.loop = true;
    n.sopG = c.createGain(); n.sopG.gain.value = 0; n.ruido.connect(n.sopG); n.sopG.connect(n.bus);
    n.suma = c.createGain(); n.suma.gain.value = .9; n.bp = [];
    for (k = 0; k < 4; k++) {
      var f = c.createBiquadFilter(), g = c.createGain(); f.type = "bandpass"; f.frequency.value = 1000; f.Q.value = 10; g.gain.value = GANA[k];
      n.bus.connect(f); f.connect(g); g.connect(n.suma); n.bp.push(f);
    }
    n.fric = c.createBiquadFilter(); n.fric.type = "bandpass"; n.fric.frequency.value = 5000; n.fric.Q.value = 1;
    n.fricG = c.createGain(); n.fricG.gain.value = 0; n.ruido.connect(n.fric); n.fric.connect(n.fricG); n.fricG.connect(n.suma);
    n.master = c.createGain(); n.master.gain.value = 1; n.suma.connect(n.master);
    n.comp = c.createDynamicsCompressor(); n.master.connect(n.comp); n.comp.connect(dest);
    n.osc.start(); n.lfo.start(); n.ruido.start();
    return n;
  }
  function formantesValores(f1, f2) {
    var t = est.tam, F = [f1, f2, 2500 + (f2 - 1300) * .1, 3400];
    return F.map(function (f) { return Math.min(7000, f * t); });
  }
  function ponFormantes(n, f1, f2, t, tc) {
    var F = formantesValores(f1, f2);
    for (var k = 0; k < 4; k++) { n.bp[k].frequency.setTargetAtTime(F[k], t, tc); n.bp[k].Q.setTargetAtTime(F[k] / BW[k], t, tc); }
  }
  function frecuencia() { return est.base * Math.pow(2, est.nota / 12); }
  function ponTono(n, f, t, tc) {
    n.osc.frequency.setTargetAtTime(f, t, tc);
    n.lfoG.gain.setTargetAtTime(f * (Math.pow(2, 45 * est.vib / 1200) - 1), t, tc);
    n.sopG.gain.setTargetAtTime(est.sop * .5, t, tc);
  }
  function arranca() {
    if (ac) { if (ac.state === "suspended") ac.resume(); return ac; }
    var A = window.AudioContext || window.webkitAudioContext; if (!A) return null;
    ac = new A(); N = construye(ac, ac.destination);
    N.an = ac.createAnalyser(); N.an.fftSize = 4096; N.an.smoothingTimeConstant = .8; N.comp.connect(N.an);
    aplicaTodo(); return ac;
  }
  function aplicaTodo() {
    if (!ac) return; var t = ac.currentTime;
    ponFormantes(N, est.f1, est.f2, t, .03); ponTono(N, frecuencia(), t, .03); compuerta();
  }
  function suena() { var k; for (k in est.kb) return true; for (k in est.teclasUI) return true; return est.mantener || est.ptr || est.espacio; }
  function compuerta() {
    if (!ac || est.hablando) return; N.vozG.gain.setTargetAtTime(suena() ? 1 : 0, ac.currentTime, .025);
  }
  function ponNota(i) { est.nota = i; if (ac && !est.hablando) ponTono(N, frecuencia(), ac.currentTime, .02); }

  // ---------- Habla ----------
  function normaliza(t) {
    t = t.toLowerCase().replace(/[̀-ͯ]/g, function (m) { return m; });
    var acentos = { "á": "A", "é": "E", "í": "I", "ó": "O", "ú": "U", "ü": "u" };
    t = t.replace(/[áéíóúü]/g, function (m) { return acentos[m]; }).replace(/[^a-zñAEIOU .,!?¿¡]/g, "");
    t = t.replace(/g([eiEI])/g, "x$1").replace(/gu([ei])/g, "g$1").replace(/qu/g, "k").replace(/ll/g, "y").replace(/ch/g, "C").replace(/rr/g, "R").replace(/^r/g, "R").replace(/([nls])r/g, "$1R")
      .replace(/c([eiEI])/g, "s$1").replace(/c/g, "k").replace(/z/g, "s").replace(/v/g, "b").replace(/w/g, "u").replace(/x/g, "ks").replace(/h/g, "").replace(/j/g, "x").replace(/y(?=[ ,.!?]|$)/g, "i");
    return t;
  }
  var CONS = {
    m: { t: "n", f: [250, 1100], d: .09, g: .5 }, n: { t: "n", f: [250, 1500], d: .08, g: .5 }, "ñ": { t: "n", f: [250, 2000], d: .1, g: .5 },
    l: { t: "n", f: [380, 1500], d: .07, g: .8 }, r: { t: "n", f: [450, 1300], d: .04, g: .6 }, y: { t: "n", f: [280, 2200], d: .07, g: .8 },
    s: { t: "f", r: [6200, 1.3], rg: .5, d: .12 }, f: { t: "f", r: [2800, .5], rg: .22, d: .09 }, x: { t: "f", r: [2300, 1], rg: .38, d: .1 },
    p: { t: "p", r: [900, .8], v: 0 }, t: { t: "p", r: [4200, 1.5], v: 0 }, k: { t: "p", r: [1900, 1.2], v: 0 },
    b: { t: "p", r: [700, .8], v: 1 }, d: { t: "p", r: [3600, 1.2], v: 1 }, g: { t: "p", r: [1700, 1.2], v: 1 }
  };
  function segmentos(texto) {
    var s = normaliza(texto), segs = [], palabras = s.split(/(?=[ ,.!?¿¡])/), idx = 0;
    palabras.forEach(function (p) {
      var pausa = /^[,.!?]/.test(p) ? .3 : /^ /.test(p) ? .1 : 0;
      if (pausa) segs.push({ t: "x", d: pausa, g: 0 });
      var letras = p.replace(/^[ ,.!?¿¡]+/, "").split(""), vocales = [], i;
      letras.forEach(function (c, j) { if (/[aeiouAEIOU]/.test(c)) vocales.push(j); });
      var acentuada = -1; vocales.forEach(function (j) { if (/[AEIOU]/.test(letras[j])) acentuada = j; });
      var tonica = acentuada >= 0 ? acentuada : (vocales.length > 1 && /[aeiouns]$/.test(p) ? vocales[vocales.length - 2] : vocales[vocales.length - 1]);
      for (i = 0; i < letras.length; i++) {
        var c = letras[i], lc = c.toLowerCase();
        if (/[aeiou]/i.test(c)) {
          var tn = i === tonica, vv = VOC[lc]; segs.push({ t: "v", f: vv, d: tn ? .23 : .15, g: 1, tono: tn ? 1.09 : (i === letras.length - 1 ? .95 : 1), idx: idx++ });
        } else if (c === "C") { segs.push({ t: "x", d: .04, g: 0 }); segs.push({ t: "f", r: [4800, 1.4], rg: .45, d: .1, g: 0 }); }
        else if (c === "R") { for (var q = 0; q < 3; q++) { segs.push({ t: "n", f: [430, 1300], d: .035, g: .8 }); segs.push({ t: "n", f: [430, 1300], d: .025, g: .15 }); } }
        else if (CONS[lc]) {
          var k = CONS[lc];
          if (k.t === "p") { segs.push({ t: "x", d: .05, g: k.v ? .22 : 0, f: [300, 1200] }); segs.push({ t: "f", r: k.r, rg: .55, d: .025, g: 0 }); }
          else if (k.t === "f") segs.push({ t: "f", r: k.r, rg: k.rg, d: k.d, g: 0 });
          else segs.push({ t: "n", f: k.f, d: k.d, g: k.g });
        }
      }
    });
    return segs;
  }
  function habla(texto) {
    if (!arranca()) return; para(true);
    var segs = segmentos(texto); if (!segs.length) return;
    var t = ac.currentTime + .08, t0 = t, total = segs.reduce(function (a, s) { return a + s.d; }, 0), plan = [], f1 = 450, f2 = 1500, t1;
    est.hablando = true; est.plan = plan; N.vozG.gain.cancelScheduledValues(t0 - .08); N.fricG.gain.cancelScheduledValues(t0 - .08);
    N.vozG.gain.setValueAtTime(0, t0);
    segs.forEach(function (s) {
      var prog = (t - t0) / total, f0 = est.base * (1 - .07 * prog) * (s.tono || 1);
      if (s.f) { f1 = s.f[0]; f2 = s.f[1]; ponFormantes(N, f1, f2, t, s.t === "v" ? .03 : .015); }
      N.vozG.gain.setTargetAtTime(s.g || 0, t, .012);
      N.osc.frequency.setTargetAtTime(f0, t, .035);
      N.lfoG.gain.setTargetAtTime(f0 * (Math.pow(2, 45 * est.vib * .6 / 1200) - 1), t, .03);
      if (s.t === "f") {
        N.fric.frequency.setValueAtTime(s.r[0], t); N.fric.Q.setValueAtTime(s.r[1], t);
        N.fricG.gain.setTargetAtTime(s.rg, t, .004); N.fricG.gain.setTargetAtTime(0, t + s.d * .8, .008);
      }
      t1 = t + s.d; plan.push({ a: t, b: t1, f1: f1, f2: f2, voz: s.g > .3 }); t = t1;
    });
    N.vozG.gain.setTargetAtTime(0, t, .02); N.fricG.gain.setTargetAtTime(0, t, .01);
    clearTimeout(habla.id); habla.id = setTimeout(function () { est.hablando = false; est.plan = null; ponTono(N, frecuencia(), ac.currentTime, .05); compuerta(); }, (t - ac.currentTime) * 1000 + 250);
  }
  function para(silencio) {
    clearTimeout(habla.id); if (!ac) return; var t = ac.currentTime;
    N.vozG.gain.cancelScheduledValues(t); N.fricG.gain.cancelScheduledValues(t); N.fricG.gain.setTargetAtTime(0, t, .01); N.vozG.gain.setTargetAtTime(0, t, .02);
    est.hablando = false; est.plan = null; if (!silencio) { ponTono(N, frecuencia(), t, .05); compuerta(); }
  }

  // ---------- Dibujo ----------
  var cvM = $("mapa"), cvB = $("boca"), cvE = $("espectro"), cM = cvM.getContext("2d"), cB = cvB.getContext("2d"), cE = cvE.getContext("2d");
  var MW = 400, MH = 300, PAD = 26;
  function ajusta(cv, c, w, h) {
    var dpr = Math.min(2, window.devicePixelRatio || 1), r = cv.getBoundingClientRect(), pw = Math.max(1, Math.round(r.width * dpr));
    if (cv.width !== pw) { cv.width = pw; cv.height = Math.round(pw * h / w); }
    c.setTransform(cv.width / w, 0, 0, cv.width / w, 0, 0);
  }
  function mx(f2) { return PAD + (F2R[1] - f2) / (F2R[1] - F2R[0]) * (MW - 2 * PAD); }
  function my(f1) { return PAD + (f1 - F1R[0]) / (F1R[1] - F1R[0]) * (MH - 2 * PAD); }
  function dibujaMapa() {
    var c = cM, i, k;
    c.fillStyle = "#05060f"; c.fillRect(0, 0, MW, MH);
    c.strokeStyle = "rgba(60,80,150,.35)"; c.lineWidth = 1;
    for (i = 0; i <= 6; i++) { var x = PAD + i * (MW - 2 * PAD) / 6; c.beginPath(); c.moveTo(x, PAD); c.lineTo(x, MH - PAD); c.stroke(); }
    for (i = 0; i <= 4; i++) { var y = PAD + i * (MH - 2 * PAD) / 4; c.beginPath(); c.moveTo(PAD, y); c.lineTo(MW - PAD, y); c.stroke(); }
    c.fillStyle = "#6f7ea6"; c.font = "10px 'IBM Plex Sans', sans-serif"; c.textAlign = "center"; c.fillText("← F2 (adelante de la lengua)", MW / 2, MH - 8); c.save(); c.translate(10, MH / 2); c.rotate(-Math.PI / 2); c.fillText("F1 (apertura) →", 0, 0); c.restore();
    c.textAlign = "center"; c.textBaseline = "middle"; c.font = "700 22px 'Bricolage Grotesque', sans-serif";
    for (k in VOC) { var vx = mx(VOC[k][1]), vy = my(VOC[k][0]); c.shadowColor = "#00e5ff"; c.shadowBlur = 14; c.fillStyle = "#9ef3ff"; c.fillText(k.toUpperCase(), vx, vy); }
    c.shadowBlur = 0; c.textBaseline = "alphabetic";
    for (i = 0; i < estela.length; i++) { var e = estela[i]; c.fillStyle = "rgba(255,77,240," + (i / estela.length * .35) + ")"; c.beginPath(); c.arc(mx(e[1]), my(e[0]), 4 + i * .15, 0, 7); c.fill(); }
    var px = mx(est.f2), py = my(est.f1), on = suena() || est.hablando;
    var g = c.createRadialGradient(px, py, 0, px, py, 30); g.addColorStop(0, on ? "rgba(255,77,240,.7)" : "rgba(255,77,240,.25)"); g.addColorStop(1, "rgba(255,77,240,0)"); c.fillStyle = g; c.fillRect(px - 30, py - 30, 60, 60);
    c.fillStyle = on ? "#ffd1fa" : "#c9a0c4"; c.strokeStyle = "#ff4df0"; c.lineWidth = 2.5; c.beginPath(); c.arc(px, py, 9, 0, 7); c.fill(); c.stroke();
  }
  function dibujaBoca() {
    var c = cB, S = 160, u = (est.f2 - F2R[0]) / (F2R[1] - F2R[0]), a = (est.f1 - F1R[0]) / (F1R[1] - F1R[0]), on = suena() || est.hablando;
    c.fillStyle = "#05060f"; c.fillRect(0, 0, S, S);
    var w = 46 + 30 * u - 6 * a, h = 4 + 40 * a, cx = S / 2, cy = S / 2 + 6, col = on ? "#ff4df0" : "#a05c9a";
    c.save(); c.shadowColor = col; c.shadowBlur = on ? 16 : 6; c.lineWidth = 4; c.strokeStyle = col;
    c.beginPath(); c.ellipse(cx, cy, w, Math.max(3, h), 0, 0, 7); c.fillStyle = "#1a0620"; c.fill(); c.stroke(); c.restore();
    c.save(); c.beginPath(); c.ellipse(cx, cy, w - 2, Math.max(2, h - 2), 0, 0, 7); c.clip();
    c.fillStyle = "rgba(255,255,255,.9)"; c.fillRect(cx - w, cy - h, w * 2, Math.min(9, h * .35)); c.fillRect(cx - w, cy + h - Math.min(9, h * .35), w * 2, Math.min(9, h * .35));
    var lx = cx + (.5 - u) * 26, ly = cy + h * (.25 + .5 * (1 - u) * (1 - a * .6)); c.fillStyle = "rgba(255,110,160,.85)"; c.beginPath(); c.ellipse(lx, ly + h * .35, w * .55, h * .55, 0, 0, 7); c.fill(); c.restore();
  }
  function dibujaEspectro() {
    var c = cE, W = 600, H = 150, i; c.fillStyle = "#05060f"; c.fillRect(0, 0, W, H);
    var fmax = 4500; c.strokeStyle = "rgba(60,80,150,.3)"; c.fillStyle = "#6f7ea6"; c.font = "10px 'IBM Plex Sans', sans-serif"; c.textAlign = "center";
    for (i = 0; i <= 4; i++) { var x = i * 1000 / fmax * W; c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H - 14); c.stroke(); c.fillText(i + " kHz", Math.min(W - 18, Math.max(16, x)), H - 3); }
    if (N && N.an) {
      var bins = N.an.frequencyBinCount, data = N.an.getByteFrequencyData ? (dibujaEspectro.d = dibujaEspectro.d || new Uint8Array(bins)) : null, hz = ac.sampleRate / N.an.fftSize, nb = Math.floor(fmax / hz);
      N.an.getByteFrequencyData(data);
      var gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, "rgba(255,77,240,.85)"); gr.addColorStop(1, "rgba(0,229,255,.15)");
      c.beginPath(); c.moveTo(0, H - 14);
      for (i = 0; i < nb; i++) c.lineTo(i / nb * W, H - 14 - data[i] / 255 * (H - 24));
      c.lineTo(W, H - 14); c.closePath(); c.fillStyle = gr; c.fill(); c.strokeStyle = "#ff4df0"; c.lineWidth = 1.2; c.stroke();
      var F = formantesValores(est.f1, est.f2); c.setLineDash([3, 4]); c.lineWidth = 1.4; c.textAlign = "left";
      for (i = 0; i < 3; i++) { var fx = F[i] / fmax * W; c.strokeStyle = "rgba(0,229,255,.85)"; c.beginPath(); c.moveTo(fx, 6); c.lineTo(fx, H - 14); c.stroke(); c.fillStyle = "#9ef3ff"; c.fillText("F" + (i + 1), fx + 3, 14); }
      c.setLineDash([]);
    } else { c.fillStyle = "#8fa0c8"; c.textAlign = "center"; c.font = "13px 'IBM Plex Sans', sans-serif"; c.fillText("Toca el mapa o una tecla para empezar", W / 2, H / 2); }
  }
  function lectura() { $("lectura").textContent = "F1 " + Math.round(est.f1 * est.tam) + " Hz · F2 " + Math.round(est.f2 * est.tam) + " Hz · tono " + Math.round(frecuencia()) + " Hz"; }
  var ult = 0;
  function cuadro(ts) {
    requestAnimationFrame(cuadro);
    if (est.plan && ac) {
      var now = ac.currentTime, p = est.plan, i;
      for (i = 0; i < p.length; i++) if (now >= p[i].a && now < p[i].b) { est.f1 += (p[i].f1 - est.f1) * .35; est.f2 += (p[i].f2 - est.f2) * .35; break; }
    }
    if (ts - ult > 70) { estela.push([est.f1, est.f2]); if (estela.length > 24) estela.shift(); ult = ts; lectura(); }
    ajusta(cvM, cM, MW, MH); ajusta(cvB, cB, 160, 160); ajusta(cvE, cE, 600, 150);
    dibujaMapa(); dibujaBoca(); dibujaEspectro();
  }

  // ---------- Entrada ----------
  function desdePuntero(ev) {
    var r = cvM.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width * MW, y = (ev.clientY - r.top) / r.height * MH;
    var f2 = F2R[1] - (x - PAD) / (MW - 2 * PAD) * (F2R[1] - F2R[0]), f1 = F1R[0] + (y - PAD) / (MH - 2 * PAD) * (F1R[1] - F1R[0]);
    mueve(f1, f2);
  }
  function mueve(f1, f2) {
    est.f1 = Math.max(F1R[0], Math.min(F1R[1], f1)); est.f2 = Math.max(F2R[0], Math.min(F2R[1], f2));
    if (ac && !est.hablando) ponFormantes(N, est.f1, est.f2, ac.currentTime, .03);
  }
  cvM.addEventListener("pointerdown", function (ev) { arranca(); para(false); est.ptr = true; try { cvM.setPointerCapture(ev.pointerId); } catch (e) {} desdePuntero(ev); aplicaTodo(); ev.preventDefault(); });
  cvM.addEventListener("pointermove", function (ev) { if (est.ptr) desdePuntero(ev); });
  function suelta() { est.ptr = false; compuerta(); }
  cvM.addEventListener("pointerup", suelta); cvM.addEventListener("pointercancel", suelta);
  cvM.addEventListener("keydown", function (ev) {
    var d = ev.key === "ArrowLeft" ? [0, 60] : ev.key === "ArrowRight" ? [0, -60] : ev.key === "ArrowUp" ? [-40, 0] : ev.key === "ArrowDown" ? [40, 0] : null;
    if (d) { arranca(); mueve(est.f1 + d[0], est.f2 + d[1]); ev.preventDefault(); }
    else if (ev.key === " ") { arranca(); est.espacio = true; aplicaTodo(); ev.preventDefault(); }
  });
  cvM.addEventListener("keyup", function (ev) { if (ev.key === " ") { est.espacio = false; compuerta(); } });
  document.querySelectorAll(".fo-vocales [data-v]").forEach(function (b) {
    b.addEventListener("click", function () { arranca(); para(false); var v = VOC[b.dataset.v]; est.f1 = v[0]; est.f2 = v[1]; aplicaTodo(); est.ptr = true; compuerta(); setTimeout(function () { est.ptr = false; compuerta(); }, 700); });
  });
  $("mant").addEventListener("click", function () { arranca(); est.mantener = !est.mantener; $("mant").setAttribute("aria-pressed", est.mantener); aplicaTodo(); });

  var tec = $("teclas");
  for (var i = 0; i < 13; i++) (function (i) {
    var b = document.createElement("button"); b.type = "button"; b.textContent = NOTAS[i] || ""; b.setAttribute("aria-label", "Nota " + (i + 1)); if (NEG[i]) b.className = "neg"; tec.appendChild(b);
    b.addEventListener("pointerdown", function (ev) { arranca(); para(false); est.teclasUI[i] = 1; b.classList.add("on"); ponNota(i); aplicaTodo(); try { b.setPointerCapture(ev.pointerId); } catch (e) {} ev.preventDefault(); });
    function up() { delete est.teclasUI[i]; b.classList.remove("on"); compuerta(); }
    b.addEventListener("pointerup", up); b.addEventListener("pointercancel", up);
  })(i);
  document.addEventListener("keydown", function (ev) {
    if (ev.repeat || ev.ctrlKey || ev.metaKey || ev.altKey) return; var t = ev.target && ev.target.tagName; if (t === "INPUT" || t === "SELECT" || t === "TEXTAREA") return;
    var n = TECLAS[ev.key.toLowerCase()]; if (n === undefined) return; arranca(); para(false); est.kb[ev.key.toLowerCase()] = 1; tec.children[n].classList.add("on"); ponNota(n); aplicaTodo();
  });
  document.addEventListener("keyup", function (ev) { var k = ev.key.toLowerCase(), n = TECLAS[k]; if (n === undefined) return; delete est.kb[k]; tec.children[n].classList.remove("on"); compuerta(); });

  function rango(id, fn, fmt) { var s = $("s-" + id), o = $("o-" + id); function f() { fn(+s.value); o.textContent = fmt(+s.value); aplicaTodo(); } s.addEventListener("input", f); f(); return s; }
  var sBase = rango("base", function (v) { est.base = v; }, function (v) { return v + " Hz"; });
  var sTam = rango("tam", function (v) { est.tam = v / 100; }, function (v) { return (v / 100).toFixed(2).replace(".", ","); });
  rango("vib", function (v) { est.vib = v / 100; }, function (v) { return v + " %"; });
  rango("sop", function (v) { est.sop = v / 100; }, function (v) { return v + " %"; });
  $("preset").addEventListener("change", function () {
    var p = PRESETS[this.value]; sBase.value = p[0]; sTam.value = p[1]; sBase.dispatchEvent(new Event("input")); sTam.dispatchEvent(new Event("input"));
  });
  $("f-pal").addEventListener("submit", function (ev) { ev.preventDefault(); habla($("t-pal").value); });
  $("b-para").addEventListener("click", function () { para(false); });
  document.addEventListener("visibilitychange", function () { if (document.hidden && ac) { para(false); est.mantener = false; $("mant").setAttribute("aria-pressed", false); compuerta(); } });

  window.__voz = {
    segmentos: segmentos, est: est, VOC: VOC,
    render: function (f1, f2, dur, nota) {
      var OC = window.OfflineAudioContext || window.webkitOfflineAudioContext, c = new OC(1, Math.round(44100 * dur), 44100), n = construye(c, c.destination);
      est.nota = nota || 0; ponFormantes(n, f1, f2, 0, .001); ponTono(n, frecuencia(), 0, .001); n.vozG.gain.setValueAtTime(1, 0);
      return c.startRendering().then(function (b) { return Array.from(b.getChannelData(0)); });
    }
  };
  requestAnimationFrame(cuadro);
})();
