/* Tubo vocal: guía de ondas (Kelly-Lochbaum) con tracto oral y nasal, aerodinámica simple
   y secuenciador de gestos para español. Sirve en tres contextos: AudioWorklet, página y Node (pruebas). */
(function (root) {
  "use strict";
  var DEF = { f0: 130, voz: 1, tens: .6, P: 0, vib: .3, tx: .55, ta: 2.8, pt: .88, pa: 4, jaw: .5, la: 3, lp: 0, vel: 0, asp: 0 };
  var TC = { f0: .03, voz: .01, tens: .05, P: .02, vib: .1, tx: .03, ta: .03, pt: .012, pa: .008, jaw: .035, la: .01, lp: .04, vel: .03, asp: .01 };
  var NAMES = Object.keys(DEF);
  var CV = 343, LONG = .1725;

  // Perfil de áreas (cm²) desde el glotis (índice 0) hasta los labios (n-1).
  function areas(par, n, A) {
    var jf = .5 + .95 * par.jaw, i, p, d, g, a;
    for (i = 0; i < n; i++) { p = (i + .5) / n; a = 2.8; A[i] = p > .42 ? a * jf : p > .34 ? a * (1 + (jf - 1) * (p - .34) / .08) : a; }
    for (i = 0; i < n; i++) { p = (i + .5) / n; d = Math.abs(p - par.tx) / .13; g = Math.exp(-d * d * d * d); a = A[i]; A[i] = a + (Math.min(a, par.ta) - a) * g; }
    for (i = 0; i < n; i++) { p = (i + .5) / n; d = Math.abs(p - par.pt) / .04; g = Math.exp(-d * d * d * d); a = A[i]; A[i] = a + (Math.min(a, par.pa) - a) * g; }
    var m = 1 + Math.round(par.lp * 3), j;
    for (j = 0; j < m && j < n; j++) A[n - 1 - j] = par.la;
    for (i = 0; i < n; i++) if (A[i] < .015) A[i] = .015;
    return A;
  }

  function Tracto(sr, len) {
    this.sr = sr; this.len = len || 1; this.cur = {}; this.tgt = {}; this.k = {};
    for (var i = 0; i < NAMES.length; i++) { this.cur[NAMES[i]] = this.tgt[NAMES[i]] = DEF[NAMES[i]]; this.k[NAMES[i]] = 1; }
    this.seed = 12345; this.phase = 0; this.Po = 0; this.prev = 0; this.vibPh = 0; this.f0s = DEF.f0; this.noiseA = 0; this.srcLP = 0;
    this.setLength(this.len);
  }
  var P = Tracto.prototype;
  P.setLength = function (len) {
    this.len = len; var n = Math.max(20, Math.round(LONG * 2 * this.sr / CV * len)); this.n = n; this.v = Math.round(n * .39); this.nn = n - this.v;
    var F = function (m) { return new Float64Array(m); };
    this.R = F(n); this.L = F(n); this.R2 = F(n); this.L2 = F(n); this.A = F(n); this.K0 = F(n); this.K1 = F(n); this.Kc = F(n);
    this.nR = F(this.nn); this.nL = F(this.nn); this.nR2 = F(this.nn); this.nL2 = F(this.nn); this.nA = F(this.nn); this.nK0 = F(this.nn); this.nK1 = F(this.nn); this.nKc = F(this.nn);
    this.va0 = [1, 1, 1]; this.va1 = [1, 1, 1]; this.ic = Math.floor(n * .8); this.Ac = 3; this.ready = false;
  };
  P.set = function (par, k) { for (var key in par) if (key in this.tgt) { this.tgt[key] = par[key]; this.k[key] = k || 1; } };
  P.rnd = function () { var s = this.seed; s ^= s << 13; s ^= s >>> 17; s ^= s << 5; this.seed = s; return (s >>> 0) / 2147483648 - 1; };
  P.areasNow = function () { return areas(this.cur, this.n, this.A); };

  P.render = function (out, N) {
    var sr = this.sr, dt = N / sr, cur = this.cur, tgt = this.tgt, i, j, s, key, n = this.n, nn = this.nn, v = this.v;
    for (i = 0; i < NAMES.length; i++) { key = NAMES[i]; var tc = TC[key] * this.k[key]; if (key === "P" && tgt.P < cur.P) tc *= 1.8; cur[key] += (tgt[key] - cur[key]) * (1 - Math.exp(-dt / tc)); }
    var A = areas(cur, n, this.A), nA = this.nA, nom = .02 + cur.vel * 2.2;
    // nariz: área en el velo variable, luego cavidad
    for (j = 0; j < nn; j++) { var q = j / nn; nA[j] = j === 0 ? nom : (q < .75 ? 3 : 3 - 1.6 * (q - .75) / .25); }
    var K0 = this.K0, K1 = this.K1, nK0 = this.nK0, nK1 = this.nK1;
    if (!this.ready) { for (i = 1; i < n; i++) K1[i] = (A[i - 1] - A[i]) / (A[i - 1] + A[i]); for (j = 1; j < nn; j++) nK1[j] = (nA[j - 1] - nA[j]) / (nA[j - 1] + nA[j]); this.va1 = [A[v - 1], A[v], nom]; this.ready = true; }
    for (i = 1; i < n; i++) { K0[i] = K1[i]; K1[i] = (A[i - 1] - A[i]) / (A[i - 1] + A[i]); }
    for (j = 1; j < nn; j++) { nK0[j] = nK1[j]; nK1[j] = (nA[j - 1] - nA[j]) / (nA[j - 1] + nA[j]); }
    this.va0 = this.va1; this.va1 = [A[v - 1], A[v], nom];
    // constricción oral mínima y aerodinámica
    var i0 = Math.floor(n * .3), mn = 1e9, ic = i0; for (i = i0; i < n; i++) if (A[i] < mn) { mn = A[i]; ic = i; }
    this.ic = ic; this.Ac = mn;
    var Aeff = Math.max(0, mn - .05) + cur.vel * 1.2, Peq = cur.P / (1 + 9 * Aeff), tau = Peq > this.Po ? .010 : .006;
    this.Po += (Peq - this.Po) * (1 - Math.exp(-dt / tau));
    var shape = Math.min(1, Math.max(0, (mn - .02) / .1)); shape = shape * shape * (3 - 2 * shape) * Math.exp(-mn / .9);
    var nz1 = .45 * Math.max(0, this.Po - .08) * shape, nz0 = this.noiseA; this.noiseA = nz1;
    var ratio = cur.P > .02 ? Math.max(0, 1 - this.Po / Math.max(.08, cur.P)) : 0;
    var Av = cur.voz * (.15 + .85 * ratio) * (.35 + .65 * Math.min(1, cur.P)) * (cur.P > .005 ? 1 : 0);
    var asp = cur.asp * Math.min(1, cur.P * 1.5) + (1 - cur.tens) * .1 * Av;
    var Oq = .8 - .35 * cur.tens, Tp = Oq * .7, Tn = Oq * .3, gR = .75, lipR = -.85, noseR = -.85, loss = .9992;
    var R = this.R, L = this.L, R2 = this.R2, L2 = this.L2, nR = this.nR, nL = this.nL, nR2 = this.nR2, nL2 = this.nL2, Kc = this.Kc, nKc = this.nKc, t;
    var va0 = this.va0, va1 = this.va1, f0t = cur.f0 * (1 + .05 * (cur.P - .7));
    for (s = 0; s < N; s++) {
      var fr = (s + 1) / N, nzA = nz0 + (nz1 - nz0) * fr;
      for (i = 1; i < n; i++) Kc[i] = K0[i] + (K1[i] - K0[i]) * fr;
      for (j = 1; j < nn; j++) nKc[j] = nK0[j] + (nK1[j] - nK0[j]) * fr;
      var Al = va0[0] + (va1[0] - va0[0]) * fr, Ar = va0[1] + (va1[1] - va0[1]) * fr, An = va0[2] + (va1[2] - va0[2]) * fr, den = 2 / (Al + Ar + An);
      this.vibPh += 5.3 / sr; if (this.vibPh > 1) this.vibPh -= 1;
      var f0 = f0t * (1 + .014 * cur.vib * Math.sin(6.2832 * this.vibPh)) * (1 + .002 * this.rnd());
      this.phase += f0 / sr; if (this.phase >= 1) this.phase -= 1;
      var ph = this.phase, g = ph < Tp ? .5 * (1 - Math.cos(Math.PI * ph / Tp)) : ph < Tp + Tn ? Math.cos(Math.PI / 2 * (ph - Tp) / Tn) : 0;
      var src = Av * g + this.rnd() * asp * (.35 + .65 * g) * .5, nz = this.rnd() * nzA, outS = 0;
      if (this.ir) { src = this.irFirst ? 1 : 0; this.irFirst = false; nz = 0; }
      for (var rep = 0; rep < 2; rep++) {
        R2[0] = L[0] * gR + src; L2[n - 1] = R[n - 1] * lipR;
        for (i = 1; i < n; i++) { if (i === v) continue; var w = Kc[i] * (R[i - 1] - L[i]); R2[i] = R[i - 1] + w; L2[i - 1] = L[i] + w; }
        var pj = den * (Al * R[v - 1] + Ar * L[v] + An * nL[0]); R2[v] = pj - L[v]; L2[v - 1] = pj - R[v - 1]; nR2[0] = pj - nL[0];
        for (j = 1; j < nn; j++) { var w2 = nKc[j] * (nR[j - 1] - nL[j]); nR2[j] = nR[j - 1] + w2; nL2[j - 1] = nL[j] + w2; }
        nL2[nn - 1] = nR[nn - 1] * noseR;
        R2[ic] += nz * .5; L2[ic] += nz * .5;
        outS += R[n - 1] * A[n - 1] * .35 + nR[nn - 1] * nA[nn - 1] * .35;
        for (i = 0; i < n; i++) { R2[i] *= loss; L2[i] *= loss; } for (j = 0; j < nn; j++) { nR2[j] *= loss; nL2[j] *= loss; }
        t = R; R = R2; R2 = t; t = L; L = L2; L2 = t; t = nR; nR = nR2; nR2 = t; t = nL; nL = nL2; nL2 = t;
      }
      var y = outS * .5, d = y - this.prev; this.prev = y; out[s] = this.ir ? y : Math.tanh(d * 4.5);
    }
    this.R = R; this.L = L; this.R2 = R2; this.L2 = L2; this.nR = nR; this.nL = nL; this.nR2 = nR2; this.nL2 = nL2;
  };

  // ======================= Secuenciador de gestos =======================
  var VOC = {
    a: { tx: 0.192, ta: 0.836, jaw: 0.965, la: 6.694, lp: 0.061 },
    e: { tx: 0.621, ta: 0.774, jaw: 0.728, la: 5.42, lp: 0 },
    i: { tx: 0.647, ta: 0.1, jaw: 0.062, la: 2.724, lp: 0 },
    o: { tx: 0.372, ta: 0.968, jaw: 0.787, la: 0.956, lp: 0.721 },
    u: { tx: 0.465, ta: 0.6, jaw: 0.292, la: 0.5, lp: 0.85 }
  };
  var ART = ["tx", "ta", "jaw", "la", "lp", "pt", "pa", "vel"];
  function vocal(c) { var o = { pt: .88, pa: 4, vel: 0, voz: 1, P: .8, asp: 0 }, v = VOC[c.toLowerCase()]; for (var k in v) o[k] = v[k]; return o; }
  var CON = {
    p: { s: { la: 0, lp: 0, pa: 4, vel: 0, voz: 0, P: .95 }, d: .075, sor: 1 }, b: { s: { la: 0, lp: 0, pa: 4, vel: 0, voz: 1, P: .8 }, d: .06 },
    m: { s: { la: 0, lp: 0, pa: 4, vel: 1, voz: 1, P: .8 }, d: .085 },
    t: { s: { pt: .88, pa: 0, vel: 0, voz: 0, P: .95 }, d: .07, sor: 1 }, d: { s: { pt: .88, pa: 0, vel: 0, voz: 1, P: .8 }, d: .055 },
    n: { s: { pt: .88, pa: 0, vel: 1, voz: 1, P: .8 }, d: .075 },
    k: { s: { tx: .7, ta: 0, pa: 4, vel: 0, voz: 0, P: .95 }, d: .08, sor: 1 }, g: { s: { tx: .7, ta: 0, pa: 4, vel: 0, voz: 1, P: .8 }, d: .06 },
    s: { s: { pt: .88, pa: .1, jaw: .25, vel: 0, voz: 0, P: .95 }, d: .13 }, f: { s: { la: .1, lp: 0, pa: 4, vel: 0, voz: 0, P: .95 }, d: .1 },
    x: { s: { tx: .7, ta: .12, pa: 4, vel: 0, voz: 0, P: .95 }, d: .1 }, l: { s: { pt: .88, pa: .45, vel: 0, voz: 1, P: .8 }, d: .07 },
    r: { s: { pt: .9, pa: 0, vel: 0, voz: 1, P: .8 }, d: .03 }, y: { s: { tx: .8, ta: .28, jaw: .3, pa: 4, vel: 0, voz: 1, P: .8 }, d: .07 },
    "ñ": { s: { tx: .78, ta: 0, pa: 4, vel: 1, voz: 1, P: .8 }, d: .09 }
  };
  function normaliza(t) {
    var ac = { "á": "A", "é": "E", "í": "I", "ó": "O", "ú": "U", "ü": "u" };
    t = t.toLowerCase().replace(/[áéíóúü]/g, function (m) { return ac[m]; }).replace(/[^a-zñAEIOU .,!?¿¡]/g, "");
    return t.replace(/x/g, "ks").replace(/g([eiEI])/g, "x$1").replace(/gu([ei])/g, "g$1").replace(/qu/g, "k").replace(/ll/g, "y").replace(/ch/g, "C").replace(/rr/g, "R").replace(/^r/g, "R").replace(/([nls])r/g, "$1R")
      .replace(/c([eiEI])/g, "s$1").replace(/c/g, "k").replace(/z/g, "s").replace(/v/g, "b").replace(/w/g, "u").replace(/h/g, "").replace(/j/g, "x").replace(/y(?=[ ,.!?]|$)/g, "i");
  }
  function fonemas(texto) {
    var s = normaliza(texto), out = [], palabras = s.split(/(?=[ ,.!?¿¡])/);
    palabras.forEach(function (p) {
      var pausa = /^[,.!?]/.test(p) ? .3 : /^ /.test(p) ? .08 : 0; if (pausa) out.push({ pausa: pausa });
      var l = p.replace(/^[ ,.!?¿¡]+/, "").split(""), vs = [], i; l.forEach(function (c, j) { if (/[aeiouAEIOU]/.test(c)) vs.push(j); });
      var ac = -1; vs.forEach(function (j) { if (/[AEIOU]/.test(l[j])) ac = j; });
      var tn = ac >= 0 ? ac : (vs.length > 1 && /[aeiouns]$/.test(p) ? vs[vs.length - 2] : vs[vs.length - 1]);
      for (i = 0; i < l.length; i++) {
        var c = l[i];
        if (/[aeiouAEIOU]/.test(c)) out.push({ v: c.toLowerCase(), ton: i === tn, fin: i === l.length - 1 });
        else if (c === "C") { out.push({ c: "t" }); out.push({ c: "ch" }); }
        else if (c === "R") out.push({ c: "R" });
        else if (CON[c]) out.push({ c: c });
      }
    });
    return out;
  }
  // Devuelve eventos {t, set, k} y la duración total.
  function guion(texto, o) {
    o = o || {}; var base = o.f0 || 130, fs = fonemas(texto), ev = [], t = .02, i, k, sigV = {}, total = 0, plan = [];
    fs.forEach(function (f) { total += f.pausa || (f.v ? (f.ton ? .23 : .15) : f.c === "R" ? .2 : f.c === "ch" ? .1 : (CON[f.c] ? CON[f.c].d : 0)); });
    function sigVocal(idx) { for (var j = idx + 1; j < fs.length; j++) if (fs[j].v) return vocal(fs[j].v); return null; }
    ev.push({ t: 0, set: { P: .85, asp: 0 }, k: 1 }); var t0 = t, prevSor = false, prevVoz1 = false;
    fs.forEach(function (f, idx) {
      var prog = total > 0 ? (t - t0) / total : 0, f0 = base * (1 - .07 * prog);
      if (f.pausa) { ev.push({ t: t, set: { P: 0, voz: 1, vel: 0, asp: 0 }, k: 1 }); t += f.pausa; ev.push({ t: t - .02, set: { P: .85 }, k: 1 }); prevSor = false; return; }
      if (f.v) {
        var sp = vocal(f.v), d = f.ton ? .23 : .15, set = {}; for (k in sp) set[k] = sp[k]; set.f0 = f0 * (f.ton ? 1.08 : f.fin ? .95 : 1);
        if (prevSor) { var vz = set.voz; delete set.voz; set.asp = .45; ev.push({ t: t, set: set, k: 1 }); ev.push({ t: t + .02, set: { voz: vz, asp: 0 }, k: 1 }); }
        else ev.push({ t: t, set: set, k: 1 });
        plan.push({ a: t, b: t + d, l: f.v }); t += d; prevSor = false; return;
      }
      if (f.c === "R") {
        var nx = sigVocal(idx) || {}, tr; for (var q = 0; q < 3; q++) { ev.push({ t: t, set: { pt: .9, pa: 0, voz: 1, P: .8, vel: 0 }, k: .5 }); t += .035; ev.push({ t: t, set: { pa: 2.5 }, k: .5 }); t += .03; }
        plan.push({ a: t - .2, b: t, l: "rr" }); prevSor = false; return;
      }
      var C = f.c === "ch" ? { s: { tx: .8, ta: .12, pa: 4, vel: 0, voz: 0, P: .95 }, d: .1 } : CON[f.c], nx2 = sigVocal(idx), set2 = {}, key;
      for (key in C.s) set2[key] = C.s[key];
      if (nx2) ART.forEach(function (a) { if (!(a in set2)) set2[a] = nx2[a]; });
      if (f.c === "k" || f.c === "g") { if (nx2 && nx2.tx > .6) set2.tx = .74; else set2.tx = .62; }
      set2.f0 = f0; ev.push({ t: t, set: set2, k: .55 }); plan.push({ a: t, b: t + C.d, l: f.c });
      t += C.d; prevSor = !!C.sor || f.c === "ch";
    });
    ev.push({ t: t, set: { P: 0, vel: 0, asp: 0, voz: 1 }, k: 1 }); ev.push({ t: t + .05, set: { tx: .55, ta: 2.8, jaw: .4, la: 3, lp: 0, pt: .88, pa: 4 }, k: 2 });
    return { ev: ev, dur: t + .3, plan: plan };
  }
  Tracto.guion = guion; Tracto.areas = areas; Tracto.DEF = DEF; Tracto.VOC = VOC; Tracto.NAMES = NAMES; Tracto.fonemas = fonemas; Tracto.CON = CON; Tracto.vocal = vocal;

  // ======================= AudioWorklet =======================
  if (typeof AudioWorkletProcessor !== "undefined") {
    var Proc = class extends AudioWorkletProcessor {
      constructor() {
        super(); this.t = new Tracto(sampleRate, 1); this.q = []; this.cnt = 0; var me = this;
        this.port.onmessage = function (e) {
          var m = e.data;
          if (m.t === "set") me.t.set(m.par, m.k);
          else if (m.t === "script") { var b = currentFrame + Math.round(.05 * sampleRate); m.ev.forEach(function (x) { me.q.push({ f: b + Math.round(x.t * sampleRate), set: x.set, k: x.k || 1 }); }); me.q.sort(function (a, c) { return a.f - c.f; }); }
          else if (m.t === "cancel") me.q.length = 0;
          else if (m.t === "len") me.t.setLength(m.len);
        };
      }
      process(inputs, outputs) {
        var o = outputs[0], out = o[0], N = out.length;
        while (this.q.length && this.q[0].f < currentFrame + N) { var e = this.q.shift(); this.t.set(e.set, e.k); }
        this.t.render(out, N); for (var c = 1; c < o.length; c++) o[c].set(out);
        if (++this.cnt % 5 === 0) { var A = this.t.areasNow(); this.port.postMessage({ t: "est", par: Object.assign({}, this.t.cur), A: Array.prototype.slice.call(A), Po: this.t.Po, Ac: this.t.Ac, q: this.q.length }); }
        return true;
      }
    };
    registerProcessor("tracto", Proc);
  }
  root.Tracto = Tracto;
  if (typeof module !== "undefined" && module.exports) module.exports = Tracto;
})(typeof self !== "undefined" ? self : this);
