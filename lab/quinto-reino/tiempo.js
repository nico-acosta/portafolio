/* Quinto Reino: la historia del mapa. Cada 30 días guarda quién tenía cada pueblo y cuánta gente había, y se vuelve a ver en cámara rápida.
   S.his: lista de { d, p: "reino.gente,..." en el orden de S.pueblos, t: lo más importante que pasó }. "x" es un pueblo en ruinas. */
(function (raiz) {
"use strict";
const Q = raiz.QR || require("./motor.js");
const MAX = 240, IMP = { caida: 6, desastre: 5, rebelion: 5, tu: 4, rey: 4, guerra: 4, dragon: 4, paz: 3, peste: 3, pueblo: 2, cultura: 1, gente: 1 };
function foto() {
  const S = Q.S, H = S.his || (S.his = []), a = H.length ? H[H.length - 1].d : S.dia - 30, l = S.cronica.filter(c => c.d > a && IMP[c.c]).sort((x, y) => IMP[y.c] - IMP[x.c])[0];
  H.push({ d: S.dia, p: S.pueblos.map(s => s.ruina ? "x" : s.k.toString(36) + "." + Math.round(s.pop / 5).toString(36)).join(), t: l ? l.t : "" });
  if (H.length > MAX) { const m = H.length >> 1; S.his = H.filter((h, i) => i >= m || i % 2 === 0); }
}
function dia() { if (Q.S.dia % 30 === 0) foto(); }
const lee = h => h.p.split(",").map(t => t === "x" ? null : { k: parseInt(t.split(".")[0], 36), n: parseInt(t.split(".")[1], 36) * 5 });
/* dueño de cada casilla en ese momento, para pintar el mapa */
function duenos(l) { const S = Q.S, W = Q.W, H = Q.H, r = new Int16Array(W * H).fill(-1); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (S.ter[i] < 2) continue; let m = 225; for (let j = 0; j < l.length; j++) if (l[j]) { const s = S.pueblos[j], d = (s.x - x) ** 2 + (s.y - y) ** 2; if (d < m) { m = d; r[i] = l[j].k; } } } return r; }
const API = { dia, foto, lee, duenos, MAX }; raiz.QTP = API; if (typeof module !== "undefined") module.exports = API;
})(typeof window !== "undefined" ? window : globalThis);
