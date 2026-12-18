/* Audio de Éter: música chiptune y efectos con Web Audio. Todo se sintetiza en el navegador. */
(function (raiz) {
  "use strict";
  var E = raiz.Eter = raiz.Eter || {};
  var NOTAS = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };
  function freq(n) {
    var m = /^([a-g])([#b]?)(\d)$/.exec(n); if (!m) return 0; var s = NOTAS[m[1]] + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0) + (+m[3] + 1) * 12;
    return 440 * Math.pow(2, (s - 69) / 12);
  }
  /* "e4:1 g4:.5 r:.5" -> eventos [inicio, dur, freq] y longitud en tiempos */
  function parsea(txt) {
    var ev = [], t = 0; txt.trim().split(/\s+/).forEach(function (tk) { var p = tk.split(":"), d = parseFloat(p[1] || "1"); if (p[0] !== "r") ev.push([t, d, freq(p[0])]); t += d; });
    return { ev: ev, len: t };
  }
  var PISTAS = {
    titulo: { bpm: 66, mel: "a4:2 c5:2 e5:3 d5:1 c5:2 a4:2 b4:4  a4:2 c5:2 f5:3 e5:1 d5:2 c5:2 e5:4 ", bajo: "a2:4 a2:4 f2:4 f2:4 c3:4 c3:4 g2:4 g2:4" },
    pueblo: { bpm: 104, mel: "e5:1 d5:.5 c5:.5 e5:1 g5:1 d5:1 b4:.5 d5:.5 g5:2 c5:1 e5:.5 a4:.5 c5:1 e5:1 a4:1 c5:.5 f5:.5 e5:2", bajo: "c3:1 g3:1 c3:1 g3:1 g2:1 d3:1 g2:1 d3:1 a2:1 e3:1 a2:1 e3:1 f2:1 c3:1 f2:1 c3:1" },
    casa: { bpm: 84, mel: "a4:1.5 c5:.5 e5:2 d5:1.5 c5:.5 b4:2 a4:1.5 c5:.5 f5:2 e5:4", bajo: "a2:2 e3:2 a2:2 e3:2 d3:2 a3:2 e3:2 b3:2" },
    bosque: { bpm: 80, mel: "e4:2 g4:1 b4:1 a4:2 g4:2 e4:2 d4:1 e4:1 g4:4  e4:2 b4:1 a4:1 g4:2 e4:2 a4:2 g4:1 e4:1 d4:4", bajo: "e2:4 e2:4 a2:4 a2:4 e2:4 e2:4 d2:4 d2:4", arp: "e3:.5 g3:.5 b3:.5 g3:.5 e3:.5 g3:.5 b3:.5 g3:.5 e3:.5 a3:.5 c4:.5 a3:.5 e3:.5 a3:.5 c4:.5 a3:.5 e3:.5 g3:.5 b3:.5 g3:.5 e3:.5 g3:.5 b3:.5 g3:.5 d3:.5 f#3:.5 a3:.5 f#3:.5 d3:.5 f#3:.5 a3:.5 f#3:.5 e3:.5 g3:.5 b3:.5 g3:.5 e3:.5 g3:.5 b3:.5 g3:.5 e3:.5 a3:.5 c4:.5 a3:.5 e3:.5 a3:.5 c4:.5 a3:.5 e3:.5 g3:.5 b3:.5 g3:.5 e3:.5 g3:.5 b3:.5 g3:.5 d3:.5 f#3:.5 a3:.5 f#3:.5 d3:.5 f#3:.5 a3:.5 f#3:.5" },
    mina: { bpm: 60, mel: "d4:3 r:1 f4:2 e4:2 d4:3 r:1 a3:4  d4:3 r:1 f4:2 g4:2 a4:4 r:4", bajo: "d2:8 d2:8 bb1:8 a1:8", arp: "d4:.5 r:1.5 a4:.5 r:1.5 d4:.5 r:1.5 f4:.5 r:1.5 bb3:.5 r:1.5 f4:.5 r:1.5 a3:.5 r:1.5 e4:.5 r:1.5 d4:.5 r:1.5 a4:.5 r:1.5 d4:.5 r:1.5 f4:.5 r:1.5 bb3:.5 r:1.5 f4:.5 r:1.5 a3:.5 r:1.5 e4:.5 r:1.5" },
    jefe: { bpm: 140, mel: "e5:.5 e5:.5 g5:.5 e5:.5 b5:1 a5:1 c6:.5 b5:.5 a5:.5 g5:.5 e5:2  d5:.5 d5:.5 f#5:.5 d5:.5 a5:1 g5:1 b5:.5 a5:.5 g5:.5 f#5:.5 e5:2", bajo: "e2:.5 e2:.5 e3:.5 e2:.5 e2:.5 e2:.5 e3:.5 e2:.5 c2:.5 c2:.5 c3:.5 c2:.5 c2:.5 c2:.5 c3:.5 c2:.5 d2:.5 d2:.5 d3:.5 d2:.5 d2:.5 d2:.5 d3:.5 d2:.5 b1:.5 b1:.5 b2:.5 b1:.5 b1:.5 b1:.5 b2:.5 b1:.5", perc: 1 },
    combate: { bpm: 150, mel: "a4:.5 a4:.5 c5:.5 a4:.5 e5:1 d5:.5 c5:.5 b4:.5 b4:.5 d5:.5 b4:.5 g5:1 f5:.5 e5:.5 a4:.5 c5:.5 e5:.5 a5:.5 g5:1 e5:1 f5:.5 e5:.5 d5:.5 c5:.5 b4:2", bajo: "a2:.5 a2:.5 a3:.5 a2:.5 a2:.5 a2:.5 a3:.5 a2:.5 g2:.5 g2:.5 g3:.5 g2:.5 g2:.5 g2:.5 g3:.5 g2:.5 f2:.5 f2:.5 f3:.5 f2:.5 f2:.5 f2:.5 f3:.5 f2:.5 e2:.5 e2:.5 e3:.5 e2:.5 e2:.5 e2:.5 e3:.5 e2:.5", perc: 1 },
    victoria: { bpm: 132, mel: "c5:.5 c5:.5 c5:.5 c5:1.5 g4:1 a4:1 c5:.5 a4:.25 c5:2", bajo: "c3:.5 c3:.5 c3:.5 c3:1.5 e3:1 f3:1 c3:.5 f3:.25 c3:2", una: 1 },
    derrota: { bpm: 56, mel: "e4:2 d4:2 c4:2 b3:2 a3:6", bajo: "a2:4 f2:4 e2:6", una: 1 }
  };
  Object.keys(PISTAS).forEach(function (k) { var p = PISTAS[k]; p.m = parsea(p.mel); p.b = parsea(p.bajo); p.a = p.arp ? parsea(p.arp) : null; p.len = Math.max(p.m.len, p.b.len); });
  var A = { PISTAS: PISTAS, freq: freq, parsea: parsea, activo: true, vm: 1, vs: 1, ctx: null, pista: null }, master, mus, sfxG, timer = null, cur = null;
  A.init = function () {
    if (A.ctx) { if (A.ctx.state === "suspended") A.ctx.resume(); return; }
    var C = raiz.AudioContext || raiz.webkitAudioContext; if (!C) return;
    try { A.ctx = new C(); master = A.ctx.createGain(); master.gain.value = A.activo ? 1 : 0; master.connect(A.ctx.destination); mus = A.ctx.createGain(); mus.gain.value = 0.13 * A.vm; var cmp = A.ctx.createDynamicsCompressor(); cmp.threshold.value = -6; cmp.knee.value = 8; cmp.ratio.value = 3; cmp.attack.value = 0.012; cmp.release.value = 0.25; mus.connect(cmp); cmp.connect(master); sfxG = A.ctx.createGain(); sfxG.gain.value = 0.22 * A.vs; sfxG.connect(master); }
    catch (e) { A.ctx = null; return; }
    if (A.pista) { var p = A.pista; A.pista = null; A.musica(p); }
  };
  A.vol = function (vm, vs) { A.vm = vm; A.vs = vs; if (mus) mus.gain.value = 0.13 * vm; if (sfxG) sfxG.gain.value = 0.22 * vs; };
  A.mute = function (b) { A.activo = !b; if (master) master.gain.value = b ? 0 : 1; };
  function nota(t, dur, f, tipo, vol, dest) {
    var o = A.ctx.createOscillator(), g = A.ctx.createGain(); o.type = tipo; o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol * 0.55), t + Math.max(0.02, dur * 0.6)); g.gain.linearRampToValueAtTime(0.0001, t + dur * 0.98);
    o.connect(g); g.connect(dest); o.start(t); o.stop(t + dur + 0.02);
  }
  var ruidoBuf = null;
  function ruido(t, dur, vol, dest, hp) {
    if (!ruidoBuf) { ruidoBuf = A.ctx.createBuffer(1, A.ctx.sampleRate * 0.5, A.ctx.sampleRate); var d = ruidoBuf.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    var s = A.ctx.createBufferSource(), g = A.ctx.createGain(), f = A.ctx.createBiquadFilter(); s.buffer = ruidoBuf; f.type = "highpass"; f.frequency.value = hp || 1500;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0002, t + dur); s.connect(f); f.connect(g); g.connect(dest); s.start(t); s.stop(t + dur + 0.02);
  }
  A.musica = function (nombre) {
    if (A.pista === nombre && cur) return; A.pista = nombre; if (!A.ctx) return;
    if (timer) clearInterval(timer); timer = null;
    var TF = E.Temas && E.Funk && E.Temas[nombre], p = PISTAS[nombre];
    if (!TF && !p) { cur = null; return; }
    if (cur && cur.g) { try { cur.g.gain.cancelScheduledValues(A.ctx.currentTime); cur.g.gain.setTargetAtTime(0, A.ctx.currentTime, 0.08); } catch (e) {} }
    if (TF) {
      var P = E.Funk.prepara(TF), gF = A.ctx.createGain(); gF.gain.value = E.Funk.NIVEL; gF.connect(mus);
      var cf = { g: gF, F: 1 }, tb = A.ctx.currentTime + 0.12, bar = 0; cur = cf;
      var pasarF = function () {
        if (cur !== cf) return; var lim = A.ctx.currentTime + 0.5;
        while (tb < lim) { try { E.Funk.barra(A.ctx, gF, P, bar, tb); } catch (e) {} bar++; tb += P.barDur; if (P.una && bar >= P.bars) { clearInterval(timer); timer = null; return; } }
      };
      pasarF(); timer = setInterval(pasarF, 60); return;
    }
    var g = A.ctx.createGain(); g.gain.value = 1; g.connect(mus); var bs = 60 / p.bpm, t0 = A.ctx.currentTime + 0.12;
    cur = { p: p, g: g, bs: bs, t0: t0, ciclo: 0, im: 0, ib: 0, ia: 0, ip: 0 };
    var c = cur;
    function pasar() {
      if (cur !== c) return; var lim = A.ctx.currentTime + 0.35, base;
      for (var n = 0; n < 8; n++) {
        base = c.t0 + c.ciclo * p.len * bs; if (base > lim) break;
        var voz = function (arr, idx, tipo, vol, oct) { var e = arr.ev; while (c[idx] < e.length && base + e[c[idx]][0] * bs < lim) { var x = e[c[idx]++]; nota(base + x[0] * bs, x[1] * bs, x[2] * (oct || 1), tipo, vol, g); } };
        voz(p.m, "im", "square", 0.22); voz(p.b, "ib", "triangle", 0.34); if (p.a) voz(p.a, "ia", "square", 0.09);
        if (p.perc) { var e = p.b.ev; while (c.ip < Math.floor(p.len * 2) && base + c.ip * 0.5 * bs < lim) { ruido(base + c.ip * 0.5 * bs, c.ip % 2 ? 0.05 : 0.09, c.ip % 2 ? 0.1 : 0.2, g, c.ip % 4 === 0 ? 400 : 5000); c.ip++; } }
        var fin = c.im >= p.m.ev.length && c.ib >= p.b.ev.length && (!p.a || c.ia >= p.a.ev.length) && (!p.perc || c.ip >= Math.floor(p.len * 2));
        if (fin && base + p.len * bs <= lim + 0.01 + 4) { if (p.una) { clearInterval(timer); timer = null; return; } c.ciclo++; c.im = c.ib = c.ia = c.ip = 0; } else break;
      }
    }
    pasar(); timer = setInterval(pasar, 60);
  };
  A.jingle = function (nombre) {
    var TF = E.Temas && E.Funk && E.Temas[nombre]; if (!A.ctx || !A.activo || !TF) return;
    var P = E.Funk.prepara(TF), g = A.ctx.createGain(), t0 = A.ctx.currentTime + 0.03; g.gain.value = E.Funk.NIVEL * 1.15; g.connect(mus);
    for (var i = 0; i < P.bars; i++) E.Funk.barra(A.ctx, g, P, i, t0 + i * P.barDur);
    var dur = P.bars * P.barDur + 0.6;
    if (cur && cur.g) { try { cur.g.gain.setTargetAtTime(0.3, t0 - 0.03, 0.05); cur.g.gain.setTargetAtTime(1, t0 + dur - 0.4, 0.3); } catch (e) {} }
  };
  A.parar = function () { A.pista = null; if (timer) clearInterval(timer); timer = null; if (cur && cur.g && A.ctx) cur.g.gain.setTargetAtTime(0, A.ctx.currentTime, 0.08); cur = null; };
  function barrido(tipo, f0, f1, dur, vol, delay) {
    var t = A.ctx.currentTime + (delay || 0), o = A.ctx.createOscillator(), g = A.ctx.createGain(); o.type = tipo; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0002, t + dur); o.connect(g); g.connect(sfxG); o.start(t); o.stop(t + dur + 0.02);
  }
  var SFX = {
    ok: function () { barrido("square", 880, 1100, .06, .5); }, cancel: function () { barrido("square", 520, 300, .08, .5); }, mover: function () { barrido("square", 700, 700, .025, .25); },
    error: function () { barrido("square", 180, 150, .12, .5); }, paso: function () { },
    disparo: function () { ruido(A.ctx.currentTime, .16, .9, sfxG, 700); barrido("sawtooth", 900, 90, .14, .4); }, tajo: function () { ruido(A.ctx.currentTime, .12, .6, sfxG, 3000); barrido("square", 1400, 500, .09, .3); },
    golpe: function () { ruido(A.ctx.currentTime, .1, .8, sfxG, 300); barrido("sine", 160, 50, .12, .8); }, magia: function () { barrido("sawtooth", 300, 1600, .3, .35); barrido("square", 600, 2000, .25, .2, .05); },
    rayo: function () { ruido(A.ctx.currentTime, .22, .7, sfxG, 2500); barrido("sawtooth", 2000, 200, .2, .4); }, explosion: function () { ruido(A.ctx.currentTime, .5, 1, sfxG, 150); barrido("sine", 120, 30, .45, 1); },
    cura: function () { [523, 659, 784, 1047].forEach(function (f, i) { barrido("triangle", f, f, .12, .5, i * .07); }); }, escudo: function () { barrido("triangle", 400, 800, .3, .5); },
    recarga: function () { barrido("square", 300, 500, .05, .4); barrido("square", 500, 800, .05, .4, .1); }, muerte: function () { barrido("sawtooth", 400, 40, .5, .5); },
    puerta: function () { barrido("triangle", 330, 440, .12, .5); barrido("triangle", 440, 660, .12, .5, .1); }, cofre: function () { [523, 659, 784, 1047, 1319].forEach(function (f, i) { barrido("square", f, f, .1, .35, i * .06); }); },
    nivel: function () { [523, 659, 784, 1047, 784, 1047, 1319].forEach(function (f, i) { barrido("square", f, f, .12, .4, i * .09); }); }, huir: function () { barrido("square", 800, 200, .3, .4); },
    alerta: function () { barrido("square", 760, 760, .07, .35); barrido("square", 1080, 1080, .1, .35, .08); },
    encuentro: function () { barrido("sawtooth", 200, 1200, .35, .5); ruido(A.ctx.currentTime + .1, .25, .5, sfxG, 800); }, guardar: function () { [659, 784, 988, 1319].forEach(function (f, i) { barrido("triangle", f, f, .16, .5, i * .08); }); },
    comprar: function () { barrido("square", 1200, 1600, .05, .4); barrido("square", 1600, 2000, .06, .4, .06); }
  };
  A.sfx = function (n) { if (!A.ctx || !A.activo || !SFX[n]) return; try { SFX[n](); } catch (e) {} };
  E.Audio = A;
  if (typeof module !== "undefined") module.exports = A;
})(typeof window !== "undefined" ? window : globalThis);
