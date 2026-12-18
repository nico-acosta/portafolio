/* Éter: secuenciador funk (bajo con filtro, batería, stabs, metales, teclas y lead). Sirve para tocar en vivo y para renderizar sin conexión. */
(function (raiz) {
  "use strict";
  var E = raiz.Eter = raiz.Eter || {};
  var F = {}, PASOS = 16;
  var NOTA = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };
  var CALIDAD = { "": [0, 4, 7], m: [0, 3, 7], "7": [0, 4, 7, 10], m7: [0, 3, 7, 10], "9": [0, 4, 10, 14], m9: [0, 3, 10, 14], "13": [0, 4, 10, 14, 21], maj7: [0, 4, 7, 11], maj9: [0, 4, 11, 14], m11: [0, 3, 10, 14, 17], "7#9": [0, 4, 10, 15], "7b9": [0, 4, 10, 13], dim7: [0, 3, 6, 9], "6": [0, 4, 7, 9], m6: [0, 3, 7, 9], sus4: [0, 5, 7, 10] };
  function midiNota(t) { var m = /^([a-g])([#b]?)(-?\d)$/.exec(t); if (!m) return null; return NOTA[m[1]] + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0) + (+m[3] + 1) * 12; }
  function midiAcorde(t) {
    var m = /^([A-G])([#b]?)(.*)$/.exec(t); if (!m || !CALIDAD.hasOwnProperty(m[3])) return null;
    var raiz0 = 48 + NOTA[m[1].toLowerCase()] + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0);
    return CALIDAD[m[3]].map(function (i) { return raiz0 + i; });
  }
  function hz(m) { return 440 * Math.pow(2, (m - 69) / 12); }

  /* ---- análisis de capas ---- */
  function parseMelodica(txt, nombre) {
    var ev = [], pasos = 0, ult = null, avisos = [];
    txt.trim().split(/\s+/).forEach(function (tk) {
      if (tk === "|") { if (pasos % PASOS) avisos.push(nombre + ": compás incompleto en el paso " + pasos); return; }
      if (tk === "-") { if (ult) ult.l++; pasos++; return; }
      if (tk === ".") { ult = null; pasos++; return; }
      var vel = .8, t = tk;
      if (/[!,]$/.test(t)) { vel = t.slice(-1) === "!" ? 1 : .5; t = t.slice(0, -1); }
      var n = /^[A-G]/.test(t) ? midiAcorde(t) : (function () { var q = midiNota(t); return q === null ? null : [q]; })();
      if (!n) { avisos.push(nombre + ": no entiendo '" + tk + "'"); ult = null; pasos++; return; }
      ult = { s: pasos, l: 1, n: n, v: vel }; ev.push(ult); pasos++;
    });
    if (pasos % PASOS) avisos.push(nombre + ": termina a mitad de compás (" + pasos + " pasos)");
    return { ev: ev, compases: Math.max(1, Math.ceil(pasos / PASOS)), avisos: avisos };
  }
  function parseBateria(txt, nombre) {
    var ev = [], pasos = 0, avisos = [];
    txt.split("").forEach(function (c) {
      if (c === " " || c === "\n") return;
      if (c === "|") { if (pasos % PASOS) avisos.push(nombre + ": compás incompleto en el paso " + pasos); return; }
      if (c !== ".") ev.push({ s: pasos, c: c }); pasos++;
    });
    if (pasos % PASOS) avisos.push(nombre + ": termina a mitad de compás (" + pasos + " pasos)");
    return { ev: ev, compases: Math.max(1, Math.ceil(pasos / PASOS)), avisos: avisos };
  }
  var BAT = ["dr", "pc", "pb", "pe"], CAPAS = ["bs", "st", "br", "ky", "ld", "ar"];
  F.NIVEL = .5;
  F.prepara = function (T) {
    if (T._p) return T._p;
    var P = { bpm: T.bpm, sw: T.sw || 0, una: !!T.una, gain: T.gain || 1, leadTipo: T.leadTipo || "pulso", brassOct: typeof T.brassOct === "number" ? T.brassOct : 12, capas: {}, avisos: [], bars: 1 };
    BAT.forEach(function (k) {
      if (!T[k]) return; var d = parseBateria(T[k], k); P.avisos = P.avisos.concat(d.avisos); P.bars = Math.max(P.bars, d.compases);
      d.porBarra = []; for (var j = 0; j < d.compases; j++) d.porBarra.push([]); d.ev.forEach(function (e) { d.porBarra[Math.floor(e.s / PASOS)].push(e); }); P[k] = d;
    });
    CAPAS.forEach(function (k) {
      if (!T[k]) return; var c = parseMelodica(T[k], k); P.avisos = P.avisos.concat(c.avisos); P.bars = Math.max(P.bars, c.compases);
      c.porBarra = []; for (var i = 0; i < c.compases; i++) c.porBarra.push([]);
      c.ev.forEach(function (e) { c.porBarra[Math.floor(e.s / PASOS)].push(e); }); P.capas[k] = c;
    });
    P.barDur = 60 / P.bpm * 4; T._p = P; return P;
  };

  /* ---- voces ---- */
  function ruidoBuf(ctx) {
    if (ctx._nb) return ctx._nb; var n = Math.floor(ctx.sampleRate * 1.5), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0), s = 12345;
    for (var i = 0; i < n; i++) { s = (s * 1664525 + 1013904223) >>> 0; d[i] = (s / 4294967296) * 2 - 1; }
    return (ctx._nb = b);
  }
  function pulso(ctx, duty) {
    ctx._pw = ctx._pw || {}; if (ctx._pw[duty]) return ctx._pw[duty]; var N = 48, re = new Float32Array(N), im = new Float32Array(N), n;
    for (n = 1; n < N; n++) { re[n] = 2 / (n * Math.PI) * Math.sin(n * Math.PI * duty); }
    return (ctx._pw[duty] = ctx.createPeriodicWave(re, im));
  }
  function env(g, t, a, pico, dec, sost, fin) { g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(pico, t + a); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, pico * sost), t + a + dec); g.gain.setTargetAtTime(0.0001, t + fin, 0.02); }
  function filtro(ctx, tipo, f, q) { var b = ctx.createBiquadFilter(); b.type = tipo; b.frequency.value = f; b.Q.value = q || 0.7; return b; }
  function osc(ctx, tipo, f, t, fin, detune) { var o = ctx.createOscillator(); o.type = tipo; o.frequency.value = f; if (detune) o.detune.value = detune; o.start(t); o.stop(fin); return o; }

  function bajo(ctx, d, t, dur, m, v) {
    var f = hz(m), fin = t + dur + 0.08, g = ctx.createGain(), lp = filtro(ctx, "lowpass", 300, 7);
    lp.frequency.setValueAtTime(Math.min(3200, 700 + f * 9) * (.7 + .5 * v), t); lp.frequency.exponentialRampToValueAtTime(Math.max(180, f * 1.5), t + Math.max(.07, dur * .8));
    env(g, t, .004, .5 * v, Math.max(.05, dur * .6), .55, dur);
    var o1 = osc(ctx, "sawtooth", f, t, fin), o2 = osc(ctx, "sine", f, t, fin), g2 = ctx.createGain(); g2.gain.value = .9;
    o1.connect(lp); lp.connect(g); o2.connect(g2); g2.connect(g); g.connect(d);
  }
  function stab(ctx, d, t, dur, notas, v) {
    var fin = t + dur + 0.1, g = ctx.createGain(), lp = filtro(ctx, "lowpass", 3800, 2.5), hp = filtro(ctx, "highpass", 220, .5);
    lp.frequency.setValueAtTime(4200, t); lp.frequency.exponentialRampToValueAtTime(900, t + .09);
    env(g, t, .003, .06 * v / Math.sqrt(notas.length / 3), .08, .1, Math.min(dur, .16));
    notas.forEach(function (m) { var f = hz(m); osc(ctx, "sawtooth", f, t, fin, -5).connect(lp); osc(ctx, "square", f, t, fin, 6).connect(lp); });
    lp.connect(hp); hp.connect(g); g.connect(d);
  }
  function metal(ctx, d, t, dur, notas, v, oct) {
    var fin = t + dur + 0.15, g = ctx.createGain(), lp = filtro(ctx, "lowpass", 800, 1.2);
    lp.frequency.setValueAtTime(700, t); lp.frequency.linearRampToValueAtTime(3600, t + .06); lp.frequency.exponentialRampToValueAtTime(1800, t + Math.max(.12, dur));
    env(g, t, .012, .05 * v / Math.sqrt(notas.length / 3), .1, .75, dur);
    notas.forEach(function (m) { var f = hz(m + (typeof oct === "number" ? oct : 12)); osc(ctx, "sawtooth", f, t, fin, -9).connect(lp); osc(ctx, "sawtooth", f, t, fin, 9).connect(lp); });
    lp.connect(g); g.connect(d);
  }
  function teclas(ctx, d, t, dur, notas, v) {
    var largo = Math.min(1.6, dur + .5), fin = t + largo + .1;
    notas.forEach(function (m) {
      var f = hz(m), g = ctx.createGain(), g2 = ctx.createGain(), lp = filtro(ctx, "lowpass", 2400, .5);
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(.045 * v, t + .006); g.gain.exponentialRampToValueAtTime(0.0002, t + largo);
      g2.gain.setValueAtTime(.4, t); g2.gain.exponentialRampToValueAtTime(0.001, t + .25);
      osc(ctx, "sine", f, t, fin).connect(g); osc(ctx, "triangle", f, t, fin, 3).connect(g); osc(ctx, "sine", f * 2, t, fin).connect(g2); g2.connect(g); g.connect(lp); lp.connect(d);
    });
  }
  function lead(ctx, d, t, dur, m, v) {
    var f = hz(m), fin = t + dur + .08, g = ctx.createGain(), o = ctx.createOscillator(), lfo = ctx.createOscillator(), lg = ctx.createGain(), lp = filtro(ctx, "lowpass", 5200, .6);
    o.setPeriodicWave(pulso(ctx, .27)); o.frequency.value = f; lfo.frequency.value = 5.5; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(14, t + Math.max(.15, dur * .6));
    lfo.connect(lg); lg.connect(o.detune); env(g, t, .006, .1 * v, .06, .75, dur);
    o.start(t); o.stop(fin); lfo.start(t); lfo.stop(fin); o.connect(lp); lp.connect(g); g.connect(d);
  }
  function leadSuave(ctx, d, t, dur, m, v) {
    var f = hz(m), fin = t + dur + .12, g = ctx.createGain(), lp = filtro(ctx, "lowpass", 1900, .5), lfo = ctx.createOscillator(), lg = ctx.createGain(), o1 = osc(ctx, "triangle", f, t, fin), o2 = osc(ctx, "sine", f * 2, t, fin, 4), o3 = osc(ctx, "sine", f, t, fin, -5), g2 = ctx.createGain();
    g2.gain.value = .22; lfo.frequency.value = 5; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(9, t + Math.max(.2, dur * .7)); lfo.connect(lg); lg.connect(o1.detune); lg.connect(o3.detune); lfo.start(t); lfo.stop(fin);
    env(g, t, .014, .16 * v, .12, .72, dur); o1.connect(lp); o3.connect(lp); o2.connect(g2); g2.connect(lp); lp.connect(g); g.connect(d);
  }
  function arp(ctx, d, t, dur, m, v) {
    var f = hz(m), fin = t + dur + .05, g = ctx.createGain(); env(g, t, .003, .045 * v, .05, .2, Math.min(dur, .12));
    osc(ctx, "square", f, t, fin).connect(g); g.connect(d);
  }
  function ruidoFuente(ctx, t, dur) { var s = ctx.createBufferSource(); s.buffer = ruidoBuf(ctx); s.start(t, (t * 7.3) % 1, dur + .05); return s; }
  function bombo(ctx, d, t, v) {
    var o = ctx.createOscillator(), g = ctx.createGain(); o.type = "sine"; o.frequency.setValueAtTime(155, t); o.frequency.exponentialRampToValueAtTime(46, t + .1);
    g.gain.setValueAtTime(.95 * v, t); g.gain.exponentialRampToValueAtTime(.001, t + .26); o.connect(g); g.connect(d); o.start(t); o.stop(t + .3);
    var n = ruidoFuente(ctx, t, .012), ng = ctx.createGain(); ng.gain.setValueAtTime(.25 * v, t); ng.gain.exponentialRampToValueAtTime(.001, t + .012); n.connect(filtro(ctx, "lowpass", 3000)).connect(ng); ng.connect(d); n.stop(t + .02);
  }
  function caja(ctx, d, t, v) {
    var n = ruidoFuente(ctx, t, .2), bp = filtro(ctx, "bandpass", 2100, .8), g = ctx.createGain(); g.gain.setValueAtTime(.55 * v, t); g.gain.exponentialRampToValueAtTime(.001, t + .16); n.connect(bp); bp.connect(g); g.connect(d); n.stop(t + .22);
    var o = ctx.createOscillator(), og = ctx.createGain(); o.type = "triangle"; o.frequency.setValueAtTime(215, t); o.frequency.exponentialRampToValueAtTime(150, t + .08); og.gain.setValueAtTime(.4 * v, t); og.gain.exponentialRampToValueAtTime(.001, t + .1); o.connect(og); og.connect(d); o.start(t); o.stop(t + .12);
  }
  function hat(ctx, d, t, dur, v) {
    var n = ruidoFuente(ctx, t, dur), hp = filtro(ctx, "highpass", 7200, .7), g = ctx.createGain(); g.gain.setValueAtTime(.16 * v, t); g.gain.exponentialRampToValueAtTime(.001, t + dur); n.connect(hp); hp.connect(g); g.connect(d); n.stop(t + dur + .02);
  }
  function tom(ctx, d, t, f0, v) {
    var o = ctx.createOscillator(), g = ctx.createGain(); o.type = "sine"; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f0 * .5, t + .2);
    g.gain.setValueAtTime(.7 * v, t); g.gain.exponentialRampToValueAtTime(.001, t + .24); o.connect(g); g.connect(d); o.start(t); o.stop(t + .28);
  }
  function crash(ctx, d, t) {
    var n = ruidoFuente(ctx, t, 1.3), hp = filtro(ctx, "highpass", 4500, .6), g = ctx.createGain(); g.gain.setValueAtTime(.2, t); g.gain.exponentialRampToValueAtTime(.001, t + 1.2); n.connect(hp); hp.connect(g); g.connect(d); n.stop(t + 1.35);
  }
  function conga(ctx, d, t, f0, f1, dur, v) {
    var o = ctx.createOscillator(), g = ctx.createGain(); o.type = "sine"; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur * .6);
    g.gain.setValueAtTime(.7 * v, t); g.gain.exponentialRampToValueAtTime(.001, t + dur); o.connect(g); g.connect(d); o.start(t); o.stop(t + dur + .02);
    var n = ruidoFuente(ctx, t, .03), bp = filtro(ctx, "bandpass", 1500, 1), ng = ctx.createGain(); ng.gain.setValueAtTime(.22 * v, t); ng.gain.exponentialRampToValueAtTime(.001, t + .03); n.connect(bp); bp.connect(ng); ng.connect(d); n.stop(t + .05);
  }
  function slap(ctx, d, t) {
    var n = ruidoFuente(ctx, t, .08), bp = filtro(ctx, "bandpass", 1900, 1.6), g = ctx.createGain(); g.gain.setValueAtTime(.7, t); g.gain.exponentialRampToValueAtTime(.001, t + .07); n.connect(bp); bp.connect(g); g.connect(d); n.stop(t + .1);
    conga(ctx, d, t, 430, 380, .06, .5);
  }
  function clave(ctx, d, t) {
    [2350, 1850].forEach(function (f, i) { var o = ctx.createOscillator(), g = ctx.createGain(); o.type = i ? "triangle" : "sine"; o.frequency.value = f; g.gain.setValueAtTime(.38, t); g.gain.exponentialRampToValueAtTime(.001, t + .07); o.connect(g); g.connect(d); o.start(t); o.stop(t + .09); });
  }
  function cencerro(ctx, d, t) {
    var bp = filtro(ctx, "bandpass", 1250, 1.4), g = ctx.createGain(); g.gain.setValueAtTime(.3, t); g.gain.exponentialRampToValueAtTime(.001, t + .2);
    [587, 845].forEach(function (f) { var o = ctx.createOscillator(); o.type = "square"; o.frequency.value = f; o.connect(bp); o.start(t); o.stop(t + .22); }); bp.connect(g); g.connect(d);
  }
  function shaker(ctx, d, t, v) {
    var n = ruidoFuente(ctx, t, .06), hp = filtro(ctx, "highpass", 5800, .7), g = ctx.createGain(); g.gain.setValueAtTime(.001, t); g.gain.linearRampToValueAtTime(.12 * v, t + .012); g.gain.exponentialRampToValueAtTime(.001, t + .06); n.connect(hp); hp.connect(g); g.connect(d); n.stop(t + .08);
  }
  function golpe(ctx, d, t, c) {
    switch (c) {
      case "k": bombo(ctx, d, t, 1); break; case "K": bombo(ctx, d, t, 1); crash(ctx, d, t); break;
      case "s": caja(ctx, d, t, 1); break; case "g": caja(ctx, d, t, .28); break;
      case "h": hat(ctx, d, t, .035, .7); break; case "H": hat(ctx, d, t, .04, 1.2); break; case "o": hat(ctx, d, t, .2, 1); break;
      case "x": conga(ctx, d, t, 345, 300, .14, .8); break; case "q": conga(ctx, d, t, 215, 188, .24, 1); break; case "z": slap(ctx, d, t); break;
      case "l": clave(ctx, d, t); break; case "b": cencerro(ctx, d, t); break; case "m": shaker(ctx, d, t, 1); break; case "M": shaker(ctx, d, t, 1.8); break;
      case "t": tom(ctx, d, t, 230, 1); break; case "u": tom(ctx, d, t, 150, 1); break; case "c": crash(ctx, d, t); break;
    }
  }

  /* programa un compás completo; devuelve nada */
  F.barra = function (ctx, d, P, bar, t0) {
    var pd = 60 / P.bpm / 4, tiempo = function (s) { var k = s % PASOS; return t0 + k * pd + (k % 2 ? P.sw * pd : 0); };
    var cap = P.capas;
    function cada(k, fn) { var c = cap[k]; if (!c) return; c.porBarra[bar % c.compases].forEach(function (e) { var ti = tiempo(e.s), dur = Math.max(.04, e.l * pd * (k === "bs" || k === "st" || k === "ar" ? .9 : .98)); fn(ti, dur, e); }); }
    var gv = P.gain, mu = P.mute || {};
    if (!mu.bs) cada("bs", function (t, dur, e) { bajo(ctx, d, t, dur, e.n[0], e.v * gv); });
    if (!mu.st) cada("st", function (t, dur, e) { stab(ctx, d, t, Math.min(dur, .2), e.n, e.v * gv); });
    if (!mu.br) cada("br", function (t, dur, e) { metal(ctx, d, t, dur, e.n, e.v * gv, P.brassOct); });
    if (!mu.ky) cada("ky", function (t, dur, e) { teclas(ctx, d, t, dur, e.n, e.v * gv); });
    if (!mu.ld) cada("ld", function (t, dur, e) { (P.leadTipo === "suave" ? leadSuave : lead)(ctx, d, t, dur, e.n[0], e.v * gv); });
    if (!mu.ar) cada("ar", function (t, dur, e) { e.n.forEach(function (m, i) { arp(ctx, d, t + i * pd * .5, dur * .5, m + 12, e.v * gv); }); });
    BAT.forEach(function (k) { if (P[k] && !mu[k]) P[k].porBarra[bar % P[k].compases].forEach(function (e) { golpe(ctx, d, tiempo(e.s), e.c); }); });
  };
  /* renderiza una pista completa a un OfflineAudioContext (para pruebas) */
  F.renderiza = function (ctx, T, vueltas) {
    var P = F.prepara(T), comp = ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4; comp.attack.value = .003; comp.release.value = .15;
    var m = ctx.createGain(); m.gain.value = .13 * F.NIVEL; m.connect(comp); comp.connect(ctx.destination);
    var n = P.bars * (vueltas || 1); for (var i = 0; i < n; i++) F.barra(ctx, m, P, i, .1 + i * P.barDur);
    return { duracion: .1 + n * P.barDur + 1.5, avisos: P.avisos };
  };
  E.Funk = F;
  if (typeof module !== "undefined") module.exports = F;
})(typeof window !== "undefined" ? window : globalThis);
