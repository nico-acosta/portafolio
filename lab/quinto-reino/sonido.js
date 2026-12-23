/* Quinto Reino: efectos de sonido cortos, sintetizados en el navegador. */
(function (raiz) {
"use strict";
let ctx = null, sal = null, on = true, ult = {}; const K = "quinto-reino-sonido"; try { on = localStorage.getItem(K) !== "0"; } catch (e) { /* sin almacenamiento */ }
function listo() { if (!on) return false; if (!ctx) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return false; ctx = new A(); sal = ctx.createGain(); sal.gain.value = .32; const c = ctx.createDynamicsCompressor(); sal.connect(c); c.connect(ctx.destination); } if (ctx.state === "suspended") ctx.resume(); return true; }
function nota(f, t, d, tipo, v, f2) { const o = ctx.createOscillator(), g = ctx.createGain(), a = ctx.currentTime + t; o.type = tipo || "square"; o.frequency.setValueAtTime(f, a); if (f2) o.frequency.exponentialRampToValueAtTime(f2, a + d); g.gain.setValueAtTime(0, a); g.gain.linearRampToValueAtTime(v || .2, a + .008); g.gain.exponentialRampToValueAtTime(.0008, a + d); o.connect(g); g.connect(sal); o.start(a); o.stop(a + d + .02); }
function ruido(t, d, fr, v, q) { const n = Math.floor(ctx.sampleRate * d), b = ctx.createBuffer(1, n, ctx.sampleRate), x = b.getChannelData(0); for (let i = 0; i < n; i++) x[i] = Math.random() * 2 - 1; const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), a = ctx.currentTime + t; s.buffer = b; f.type = "bandpass"; f.frequency.value = fr; f.Q.value = q || .8; g.gain.setValueAtTime(v, a); g.gain.exponentialRampToValueAtTime(.0008, a + d); s.connect(f); f.connect(g); g.connect(sal); s.start(a); }
const SON = {
  compra() { nota(520, 0, .07, "square", .1); nota(390, .06, .09, "square", .1); },
  vende() { nota(880, 0, .06, "square", .1); nota(1320, .06, .14, "square", .11); },
  toca() { nota(330, 0, .04, "triangle", .16); },
  no() { nota(170, 0, .12, "square", .09, 120); },
  llega() { [392, 494, 587, 784].forEach((f, i) => nota(f, i * .09, .18, "triangle", .22)); },
  parte() { for (let i = 0; i < 5; i++) ruido(i * .11, .05, i % 2 ? 500 : 800, .22, 3); },
  evento() { nota(294, 0, .3, "triangle", .25); nota(440, .12, .4, "triangle", .22); },
  fuego() { ruido(0, 1, 900, .3, .5); ruido(.2, .8, 2400, .1, 1); },
  batalla() { for (let i = 0; i < 4; i++) { ruido(i * .1, .05, 3200, .2, 5); nota(1500 + i * 230, i * .1, .1, "square", .035); } },
  guerra() { nota(147, 0, .5, "sawtooth", .16); nota(196, .28, .7, "sawtooth", .16); },
  rayo() { ruido(0, 1.1, 130, .7, .5); },
  peste() { nota(220, 0, .5, "sine", .22, 104); },
  gloria() { [392, 523, 659, 784, 1047].forEach((f, i) => { nota(f, i * .13, .4, "square", .09); nota(f / 2, i * .13, .45, "triangle", .2); }); },
  sombra() { nota(196, 0, .5, "sine", .25, 185); nota(233, .16, .6, "sine", .2, 220); }
};
raiz.QA = { suena(n) { const t = performance.now(); if (!SON[n] || t - (ult[n] || -9e9) < 90 || !listo()) return; ult[n] = t; try { SON[n](); } catch (e) { /* el sonido nunca detiene el juego */ } }, get on() { return on; }, cambia() { on = !on; try { localStorage.setItem(K, on ? "1" : "0"); } catch (e) { /* sin almacenamiento */ } if (!on && ctx) ctx.suspend(); return on; } };
})(window);
