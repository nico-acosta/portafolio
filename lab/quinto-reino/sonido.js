/* Quinto Reino: efectos y ambiente. Los sonidos se modelan y graban con tools/musica/sonidos.py; aquí solo se mezclan.
   efectos.mp3 trae todos los efectos seguidos y mapa.js dice dónde está cada uno. Cada ambiente se baja solo cuando hace falta. */
(function (raiz) {
"use strict";
const M = raiz.QSON || { L: 18, E: {}, A: [] }, K = "quinto-reino-sonido", V = "?v=1", TOPE = 5, red = navigator.connection, lim = v => Math.max(0, Math.min(1, +v || 0));
let on = true, ve = .7, va = red && red.saveData ? 0 : .5;
try { const g = localStorage.getItem(K); if (g === "0") on = false; else if (g && g[0] === "{") { const o = JSON.parse(g); on = !!o.on; ve = lim(o.ve); va = lim(o.va); } } catch (e) { /* sin almacenamiento */ }
const guarda = () => { try { localStorage.setItem(K, JSON.stringify({ on, ve, va })); } catch (e) { /* sin almacenamiento */ } };
let ctx = null, gE = null, gA = null, tocado = false, banco = null, pide = null, vivos = 0; const ult = {}, capas = {}, fallo = {};
function listo() {
  if (!on || !tocado) return false;
  if (!ctx) { const C = raiz.AudioContext || raiz.webkitAudioContext; if (!C) return false; try { ctx = new C(); } catch (e) { return false; } const c = ctx.createDynamicsCompressor(); c.threshold.value = -14; c.ratio.value = 4; c.connect(ctx.destination); gE = ctx.createGain(); gA = ctx.createGain(); gE.gain.value = ve * ve; gA.gain.value = va * va; gE.connect(c); gA.connect(c); }
  if (ctx.state === "suspended" && !document.hidden) ctx.resume().catch(() => {}); return true;
}
const baja = ruta => fetch("sonidos/" + ruta + V).then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).then(b => new Promise((si, no) => { const p = ctx.decodeAudioData(b, si, no); if (p && p.catch) p.catch(no); }));
function carga() { if (banco || pide || !listo()) return; pide = baja("efectos.mp3").then(b => { banco = b; }).catch(() => { setTimeout(() => { pide = null; }, 20000); }); }
/* lo que se toca muchas veces seguidas (comprar y vender) suena corto y apagado, y cada repetición baja un poco más: [desde dónde del efecto, cuánto dura, cuándo, tono, fuerza] */
const LEVE = { compraS: [["compra", .2, .08, 0, .95, .6]], vendeS: [["compra", .06, .09, 0, .95, .6], ["compra", .015, .09, .085, 1.12, .45]] }; let seg = 0, tL = -9e9;
function leve(n, v) {
  const t = performance.now(); if (!ve || !listo()) return false; carga(); if (!banco || vivos > 9 || t - tL < 60) return false; seg = t - tL < 2500 ? Math.min(seg + 1, 4) : 0; tL = t; const k = (v === undefined ? 1 : lim(v)) * Math.pow(.78, seg);
  try { for (const [de, a, d, en, tono, f] of LEVE[n]) { const s = ctx.createBufferSource(), q = ctx.createBiquadFilter(), g = ctx.createGain(), t0 = ctx.currentTime + en; s.buffer = banco; s.playbackRate.value = tono * (.97 + Math.random() * .06); q.type = "lowpass"; q.frequency.value = 3000; q.Q.value = .4; g.gain.setValueAtTime(f * k, t0); g.gain.exponentialRampToValueAtTime(.0008, t0 + d * 1.6); s.connect(q); q.connect(g); g.connect(gE); vivos++; s.onended = () => { vivos--; g.disconnect(); }; s.start(t0, M.E[de][0] + a, d * 1.8); } return true; } catch (e) { return false; }
}
/* n: nombre; v: fuerza de 0 a 1; pan: de -1 a 1 */
function suena(n, v, pan) {
  if (LEVE[n]) return leve(n, v);
  const m = M.E[n], t = performance.now(); if (!m || !ve || !listo()) return false; carga(); if (!banco || vivos > 9 || t - (ult[n] || -9e9) < 90) return false; ult[n] = t;
  try {
    const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = banco; s.playbackRate.value = .96 + Math.random() * .08; g.gain.value = v === undefined ? 1 : lim(v); s.connect(g); let f = g;
    if (pan && ctx.createStereoPanner) { f = ctx.createStereoPanner(); f.pan.value = Math.max(-.8, Math.min(.8, pan)); g.connect(f); } f.connect(gE); vivos++; s.onended = () => { vivos--; f.disconnect(); }; s.start(0, m[0], m[1] + .06); return true;
  } catch (e) { return false; }   // el sonido nunca detiene el juego
}
/* mezcla de ambientes: {bosque: .6, rio: .3}. Cada uno sube y baja de a poco. Dos copias corridas, una a cada lado, dan amplitud */
function enciende(n) {
  const c = capas[n]; if (!c || !c.b || c.s) return; c.g = ctx.createGain(); c.g.gain.value = 0; c.g.connect(gA); const p = Math.random() * M.L;
  c.s = [-.6, .6].map((x, i) => { const s = ctx.createBufferSource(); s.buffer = c.b; s.loop = true; s.loopStart = .2; s.loopEnd = .2 + M.L; let f = s; if (ctx.createStereoPanner) { f = ctx.createStereoPanner(); f.pan.value = x; s.connect(f); } f.connect(c.g); s.start(0, .2 + (p + i * M.L * .43) % M.L); return s; });
}
function apaga(n) { const c = capas[n]; if (c && c.s) { c.s.forEach(s => { try { s.stop(); } catch (e) { /* ya estaba detenido */ } }); c.g.disconnect(); c.s = c.g = null; } }
function ambiente(mix) {
  const t = performance.now(); if (!va || !on) mix = {}; const q = Object.keys(mix).filter(n => mix[n] > .03 && M.A.includes(n)).sort((a, b) => mix[b] - mix[a]).slice(0, TOPE); if (!q.length && !Object.keys(capas).length || !listo()) return;
  for (const n of q) {
    const c = capas[n] || (capas[n] = {}); c.v = Math.min(1, mix[n]); c.t = t;
    if (!c.b && !c.p && t > (fallo[n] || 0)) c.p = baja("amb_" + n + ".mp3").then(b => { c.p = null; if (capas[n] === c) c.b = b; }).catch(() => { fallo[n] = performance.now() + 30000; if (capas[n] === c) delete capas[n]; });
    enciende(n); if (c.g) c.g.gain.setTargetAtTime(c.v, ctx.currentTime, .9);
  }
  for (const n in capas) if (!q.includes(n)) { const c = capas[n]; c.v = 0; if (c.g) c.g.gain.setTargetAtTime(0, ctx.currentTime, .9); if (t - c.t > 6000) apaga(n); if (t - c.t > 90000 && !c.p) delete capas[n]; }   // lo que no se usa libera memoria
}
function primer() { if (tocado) return; tocado = true; carga(); }
["pointerup", "keydown"].forEach(e => raiz.addEventListener(e, primer));
document.addEventListener("visibilitychange", () => { if (!ctx) return; if (document.hidden) ctx.suspend().catch(() => {}); else if (on) ctx.resume().catch(() => {}); });
raiz.QA = {
  suena, ambiente, get on() { return on; }, get ve() { return ve; }, get va() { return va; }, get capas() { return Object.keys(capas).filter(n => capas[n].s && capas[n].v > 0); }, get listo() { return !!banco; },
  cambia() { on = !on; guarda(); if (on) { tocado = true; carga(); } else if (ctx) { Object.keys(capas).forEach(n => { apaga(n); delete capas[n]; }); ctx.suspend().catch(() => {}); } return on; },
  volumen(q, v) { if (q === "e") ve = lim(v); else va = lim(v); guarda(); if (ctx) { gE.gain.setTargetAtTime(ve * ve, ctx.currentTime, .03); gA.gain.setTargetAtTime(va * va, ctx.currentTime, .05); } }
};
})(window);
