/* Quinto Reino: música de fondo. Las piezas se graban con tools/musica (instrumentos modelados y partituras propias).
   Cada pieza suena entera; al terminar hay un silencio y la siguiente se elige según lo que pasa. Solo se descarga la que va a sonar. */
(function (raiz) {
"use strict";
const LISTA = { camino: "Camino de sal", mercado: "Día de mercado", tejados: "Humo en los tejados", hierro: "Sal y hierro", nieve: "Nieve en el granero", velas: "Diez velas" };
const K = "quinto-reino-musica", red = navigator.connection; let on = !(red && red.saveData), vol = .6;
try { const g = JSON.parse(localStorage.getItem(K) || "null"); if (g) { on = !!g.on; vol = Math.max(0, Math.min(1, +g.vol || 0)); } } catch (e) { /* sin almacenamiento */ }
let au = null, act = "", ant = "", espera = 0, tocado = false, fallas = 0, donde = () => ["camino"], urge = () => "";
const guarda = () => { try { localStorage.setItem(K, JSON.stringify({ on, vol })); } catch (e) { /* sin almacenamiento */ } };
let bajo = 1, sube = 0;
const nivel = () => vol * vol * bajo;   // el oído percibe el volumen en escala no lineal
function funde(a, hasta, seg, fin) { clearInterval(a.fu); const de = a.volume, t0 = performance.now(); a.fu = setInterval(() => { const k = Math.min(1, (performance.now() - t0) / 1000 / seg); a.volume = Math.max(0, Math.min(1, de + (hasta - de) * k)); if (k === 1) { clearInterval(a.fu); if (fin) fin(); } }, 50); }
function suelta(seg) { if (!au) return; const a = au; au = null; act = ""; a.onended = a.onerror = null; funde(a, 0, seg, () => { a.pause(); a.removeAttribute("src"); a.load(); }); }
function elige() { const l = donde().filter(p => LISTA[p]), n = l.filter(p => p !== ant); const o = n.length ? n : Object.keys(LISTA).filter(p => p !== ant); return o[Math.floor(Math.random() * o.length)]; }
function pon(id, entra) {
  clearTimeout(espera); espera = 0; if (!on || !tocado || document.hidden) return; suelta(2.5); const a = new Audio("musica/" + id + ".mp3"); a.volume = 0; au = a; act = ant = id;
  a.onended = () => { if (au === a) { au = null; act = ""; fallas = 0; espera = setTimeout(() => pon(elige()), 5000); } };
  a.onerror = () => { if (au === a) { au = null; act = ""; if (++fallas < 4) espera = setTimeout(() => pon(elige()), 15000 * fallas); } };
  const p = a.play(); if (p) p.then(() => { if (au === a) funde(a, nivel(), entra || .8); else a.pause(); }).catch(e => { if (au === a && e.name === "NotAllowedError") { au = null; act = ""; tocado = false; } });
}
/* los navegadores solo permiten sonido después de un toque */
function primer() { if (tocado) return; tocado = true; if (on && !au) pon(act || elige()); }
["pointerup", "keydown"].forEach(e => addEventListener(e, primer));
document.addEventListener("visibilitychange", () => { if (document.hidden) { clearTimeout(espera); espera = 0; if (au) au.pause(); } else if (on && tocado) { if (au) au.play().catch(() => {}); else pon(elige()); } });
/* solo un peligro que ya está encima corta la pieza que suena */
setInterval(() => { if (!on || !au || document.hidden) return; const u = urge(); if (u && u !== act && au.currentTime > 20) pon(u, 2); }, 4000);
raiz.QM = {
  LISTA, get on() { return on; }, get vol() { return vol; }, get suena() { return act; }, get audio() { return au; },
  segun(f, g) { donde = f; urge = g; },
  cambia() { on = !on; guarda(); if (on) { tocado = true; fallas = 0; pon(elige()); } else { clearTimeout(espera); espera = 0; suelta(.6); } return on; },
  volumen(v) { vol = Math.max(0, Math.min(1, +v)); guarda(); if (au) { clearInterval(au.fu); au.volume = nivel(); } },
  /* cede el paso unos segundos cuando suena algo importante */
  baja(seg) { bajo = .3; clearTimeout(sube); if (au && !au.paused) funde(au, nivel(), .25); sube = setTimeout(() => { bajo = 1; if (au && !au.paused) funde(au, nivel(), 1.4); }, seg * 1000); },
  otra() { if (on) { tocado = true; pon(elige()); } }
};
})(window);
