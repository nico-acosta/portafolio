/* Quinto Reino: luz, movimiento y lo que se ve pasar en el mapa. Solo mira la partida: nunca la cambia ni usa su azar.
   nivel: 2 todo, 1 sin viento ni nubes (se baja solo si el teléfono va lento), 0 "menos efectos" o el ajuste de movimiento reducido del teléfono.
   Lo que cuenta algo del mundo (peste, hambre, asedios, fiestas, obras) se dibuja siempre; en nivel 0 queda quieto. No hay día ni noche, por pedido de Nicolás. */
(function (raiz) {
"use strict";
const Q = raiz.QR, W = Q.W, H = Q.H, T = Q.T, TP = 8, TE = raiz.QTE;
let rn, pon, pref = 2, tope = 2, bandada = null;
const mezcla = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), rgba = c => "rgba(" + c.slice(0, 3).map(Math.round).join() + "," + c[3].toFixed(3) + ")";
/* luz de cada estación: de dónde viene el sol y de qué color cae la sombra */
const LUZ = [[[255, 248, 190, .13], [96, 190, 170, .07]], [[255, 232, 140, .19], [255, 176, 84, .05]], [[255, 184, 92, .24], [112, 52, 96, .15]], [[232, 243, 255, .1], [52, 88, 158, .2]]];
/* largo y fuerza de las sombras: cortas en verano, largas en invierno */
const SOMBRA = [[3, .2], [2, .22], [5, .24], [6, .2]];
const VIENTO = ["#74b266", "#66a45e", "#eda052", ""], ESPIGA = ["#b4d06c", "#f0d678", "#fbe293", ""];
const nivel = quieto => quieto ? 0 : Math.min(pref, tope);
/* 0 a 4: la estación con su avance, para que un color pase al otro de a poco */
function fecha(alfa) { const S = Q.S, d = S.dia % Q.ANIO + (alfa || 0), e = Math.floor(d / 30) % 4, r = d - e * 30, t = S.dia < 30 ? 1 : Math.min(1, r / 10); return [e, t]; }

function orilla(g, i, F, col) { if (muda) return; for (const [x, y, k] of TE.orilla(i)) if ((F + k) % 6 < 3) { col("rgba(222,242,242,.55)"); g.fillRect(x, y, 1, 1); } }
let muda = false;
/* ---------- suelo: viento en bosques y trigo, agua que corre, espuma ---------- */
function suelo(g, v, ms, F, z, est, quieto) {
  const n = nivel(quieto); if (!n || z < 1) return; const S = Q.S, x0 = Math.max(1, v.x / TP | 0), y0 = Math.max(1, v.y / TP | 0), x1 = Math.min(W - 1, (v.x + v.w) / TP + 1), y1 = Math.min(H - 1, (v.y + v.h) / TP + 1); let ult = ""; const col = c => { if (c !== ult) g.fillStyle = ult = c; }, a = ms / 430, b = ms / 2900, muchos = (x1 - x0) * (y1 - y0) > 3600; muda = muchos;
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
    const i = y * W + x, t = S.ter[i], X = x * TP, Y = y * TP;
    if (t === T.BOSQUE || t === T.TRIGO) { if (n < 2 || S.sobre[i] || muchos && (x + y & 1)) continue; const e = est[i]; if (e === 3) continue; if (Math.sin(x * .13 + y * .07 - b) < .1 || Math.sin(x * .55 + y * .35 - a) < .55) continue;
      if (t === T.BOSQUE) { col(VIENTO[e]); for (const [a, b, p, c] of TE.arboles(i)) if (p) g.fillRect(a - 1, b - (c ? 3 : 5), 1, 1); else g.fillRect(a - 1, b - (c ? 3 : 5), 2, 1); } else { col(ESPIGA[e]); g.fillRect(X, Y + 1, 8, 1); g.fillRect(X + 1, Y + 4, 7, 1); } }
    else if (t === T.RIO) { if (est[i] === 3) { if (rn(x, y, 40 + (F >> 3)) > .94) { col("#f4fbff"); g.fillRect(X + 3, Y + 3, 2, 1); } continue; } if (rn(x, y, 12) > .38) continue; const ver = S.ter[i - W] === T.RIO || S.ter[i + W] === T.RIO, p = (F + (rn(x, y, 9) * 8 | 0)) % 8; col("#9fd2e0"); const A = ver ? X + 2 + (x + y & 1) * 2 : X + p, B = ver ? Y + p : Y + 2 + (x + y & 1) * 2; if (TE.marca(A, B) === 1 && TE.marca(A + (ver ? 0 : 1), B + (ver ? 1 : 0)) === 1) g.fillRect(A, B, ver ? 1 : 2, ver ? 2 : 1); }
    else if (t === T.INUNDADO) { if ((F + x * 3 + y) % 7 === 0) { col("#a9c0ba"); g.fillRect(X + 2, Y + 3, 4, 1); } }
    else if (t !== T.MAR && t !== T.COSTA) { /* la ola entra y sale siguiendo la orilla */ if (S.ter[i - 1] > 1 && S.ter[i + 1] > 1 && S.ter[i - W] > 1 && S.ter[i + W] > 1) continue; orilla(g, i, F, col); }
    else if (t === T.COSTA) orilla(g, i, F, col);
    else if (t === T.MAR) { if (rn(x, y, 50 + (F >> 2) % 40) > .988) { col("#e6f6f8"); g.fillRect(X + 3, Y + 3, 1, 1); g.fillRect(X + 2, Y + 4, 3, 1); g.fillRect(X + 3, Y + 5, 1, 1); } }
  }
  /* de vez en cuando salta un pez */
  const c = Math.floor(ms / 7000), u = ms % 7000 / 900; if (u < 1) { const x = x0 + (rn(c, 3, 1) * (x1 - x0) | 0), y = y0 + (rn(c, 5, 2) * (y1 - y0) | 0), t = S.ter[y * W + x]; if (t <= T.COSTA) { const X = x * TP + u * 9, Y = y * TP - Math.sin(u * 3.14) * 7; g.fillStyle = "#c9d6de"; g.fillRect(X, Y, 3, 1); g.fillRect(X + (u < .5 ? 0 : 1), Y + 1, 2, 1); if (u > .82 || u < .15) { g.fillStyle = "#e6f6f8"; g.fillRect(X - 1, y * TP + 1, 5, 1); } } }
}

/* ---------- lo que pasa en un pueblo, según su estado real ---------- */
const agua = (x, y) => { const t = Q.S.ter[(y / TP | 0) * W + (x / TP | 0)]; return t <= T.COSTA || t === T.RIO; };
const persona = (g, x, y, c, s) => { if (agua(x, y)) return; x = Math.round(x); y = Math.round(y) - (s || 0); g.fillStyle = "#1a1720"; g.fillRect(x, y + 1, 2, 1); g.fillStyle = c; g.fillRect(x, y - 2, 2, 3); g.fillStyle = "#e8b98d"; g.fillRect(x, y - 4, 2, 2); };
const ROPA = ["#b8452f", "#4a6fa5", "#e2b04a", "#6d8f3c", "#8e5cc2", "#cbb48b", "#4f8f86"];
const humo = (g, x, y, F, k, c, n) => { for (let i = 0; i < (n === undefined ? 6 : n); i++) { const f = (F + k * 3 + i * 2) % 12, r = 2 + f * .35; g.fillStyle = "rgba(" + c + "," + (.5 - f * .038).toFixed(3) + ")"; g.fillRect(Math.round(x + f * .8 + Math.sin(f + k)), Math.round(y - f * 2.6), Math.round(r), Math.round(r)); } };
const llama = (g, x, y, F, k) => { if (agua(x, y)) return; const f = (F + k) % 3; g.fillStyle = "#e2572b"; g.fillRect(x, y - 2 - f, 3, 3 + f); g.fillStyle = "#ffb13d"; g.fillRect(x + (f & 1), y - 1 - (f >> 1), 2, 2); g.fillStyle = "#ffe98a"; g.fillRect(x + 1, y, 1, 1); };
function tela(g, x, y, c, F, w) { for (let i = 0; i < w; i++) { g.fillStyle = c; g.fillRect(x + i, y + (i > 0 && (F + i >> 1) & 1 ? 1 : 0), 1, 3); } }
/* martillazos en una obra */
const obrero = (g, x, y, F, k) => { const a = (F + k) % 4; persona(g, x, y, ROPA[k % 7]); g.fillStyle = "#8b8f96"; if (a < 2) g.fillRect(x + 2, y - 5, 2, 1); else { g.fillRect(x + 3, y - 2, 1, 2); if (a === 2) { g.fillStyle = "#ffe98a"; g.fillRect(x + 4, y - 3, 1, 1); g.fillRect(x + 5, y - 1, 1, 1); } } };
function pueblo(g, p, s, x, y, F, z, o) {
  const S = Q.S, viv = o.viv, col = o.col, et = s.et || 0, cap = o.cap, luto = s.cam && s.cam.m > 55; if (z < 1) return;
  /* bandera de quien manda. Negra y a media asta si el pueblo está de luto */
  if (et || cap) p(3, () => { const X = Math.round(x + (cap ? et > 2 ? 2 : 1 : 0)), Y = Math.round(y - (o.alto + 7)); g.fillStyle = "#1a1720"; g.fillRect(X, Y, 1, 9); tela(g, X + 1, Y + (luto ? 3 : 0), luto ? "#23202c" : col, F, cap ? 7 : 5); });
  if (!viv.length) return;
  const e = S.ejercitos.find(e => e.d === s.id && !e.vuelve && e.k !== s.k), R = Math.max(s.mr || 0, 16);
  for (const [i, c] of (s.ca || []).entries()) if (c[0] === 0 && o.l[c[3]]) { const [a, b] = o.l[c[3]]; p(b + 1, () => obrero(g, Math.round(x + a + 5), Math.round(y + b + 2), F, i)); }
  for (const b of S.obras || []) if (b.s === s.id && b.e === "obra" && b.px !== undefined) for (let k = 0; k < 2; k++) p(b.py + 2, () => obrero(g, Math.round(x + b.px - 7 + k * 12), Math.round(y + b.py + 3), F, k * 2 + s.id));
  if (e && e.sitio) {   /* asedio: flechas que van y vienen, y humo sobre los techos */
    p(200, () => { for (let k = 0; k < 7; k++) { const u = (F * 1.4 + k * 5) % 14 / 14, a = k * 2.1 + s.id, dx = Math.cos(a) * R * 1.35, dy = Math.sin(a) * R, w = k & 1 ? u : 1 - u, X = x + dx * w, Y = y + dy * w - Math.sin(u * 3.14) * 13; g.fillStyle = "#2a2433"; g.fillRect(Math.round(X), Math.round(Y), 3, 1); g.fillStyle = "#f3ead6"; g.fillRect(Math.round(X) + (dx * (k & 1 ? 1 : -1) > 0 ? 3 : -1), Math.round(Y), 1, 1); }
      const n = s.gar < 6 ? 4 : 2; for (let k = 0; k < Math.min(n, viv.length); k++) { const q = viv[(k * 5 + 2) % viv.length]; if (s.gar < 14) llama(g, Math.round(x + q[0] - 1), Math.round(y + q[1] - 5), F, k); humo(g, x + q[0], y + q[1] - 6, F, k, "52,46,52", 7); } });
  } else if (e && !e.junta) p(190, () => { const X = Math.round(x - R), Y = Math.round(y - 4); g.fillStyle = "#6b4a2f"; g.fillRect(X, Y - 7, 1, 9); llama(g, X - 1, Y - 8, F, 1); humo(g, X, Y - 11, F, 1, "120,112,112", 5); });
  if (s.peste) p(180, () => { viv.forEach((q, k) => { if (k % 2) return; const X = Math.round(x + q[0]), Y = Math.round(y + q[1]); g.fillStyle = "#1a1720"; g.fillRect(X - 2, Y - 2, 5, 5); g.fillStyle = "#f6e9d0"; for (const [a, b] of [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]]) g.fillRect(X + a, Y + b, 1, 1); }); for (const k of [0, 1]) { const X = Math.round(x + (k ? 12 : -13)), Y = Math.round(y + 8 - k * 3); llama(g, X, Y, F, k); humo(g, X, Y - 3, F, k, "96,116,58", agua(X, Y) ? 0 : 7); } });
  else if (s.mal > .2) p(180, () => { g.fillStyle = "rgba(206,160,196,.28)"; for (let k = 0; k < 5; k++) { const q = viv[(k * 3 + 1) % viv.length], a = Math.sin(F * .12 + k * 2) * 4; g.fillRect(Math.round(x + q[0] - 5 + a), Math.round(y + q[1]), 9, 2); } });
  if (s.hambre > .25 && !s.peste) p(12, () => { const l = agua(x - 20, y + 7) && !agua(x + 20, y + 7) ? -1 : 1; for (let k = 0; k < 7; k++) { const X = x - l * (7 + k * 4), Y = y + 7 + (k & 1); persona(g, X, Y, ROPA[(k + s.id) % 7], (F + k) % 9 === 0 ? 1 : 0); if (agua(X, Y)) continue; g.fillStyle = "#e6dfcb"; g.fillRect(Math.round(X) + 2, Math.round(Y) - 1, 1, 1); } g.fillStyle = "#4a4550"; g.fillRect(Math.round(x) - 3, Math.round(y) + 5, 4, 3); });
  if (s.ira > 60) p(14, () => { for (let k = 0; k < 9; k++) { const a = k * .7 + 1, X = x + Math.cos(a) * 13, Y = y + 5 + Math.sin(a) * 6; persona(g, X, Y, ROPA[(k * 3 + s.id) % 7], (F + k) & 1); if (agua(X, Y)) continue; if (k % 3 === 0) llama(g, Math.round(X) + 2, Math.round(Y) - 6 - ((F + k) & 1), F, k); else if (k % 3 === 1) { g.fillStyle = "#6b4a2f"; g.fillRect(Math.round(X) + 2, Math.round(Y) - 7, 1, 6); g.fillStyle = "#f3ead6"; g.fillRect(Math.round(X), Math.round(Y) - 10, 5, 3); g.fillStyle = "#b8281e"; g.fillRect(Math.round(X) + 1, Math.round(Y) - 9, 3, 1); } } });
  if (s.fi && s.fi.h > S.dia && !s.peste) {   /* fiesta: banderines entre los techos y gente bailando */
    const C = ["#ffd76a", "#f08bb0", "#8cb8e8", "#8fce7a"]; for (let k = 0; k + 1 < Math.min(viv.length, 8); k += 2) { const A = viv[k], B = viv[k + 1]; if (Math.hypot(A[0] - B[0], A[1] - B[1]) > 46) continue; p(Math.max(A[1], B[1]) + 9, () => { const n = Math.max(4, Math.round(Math.hypot(A[0] - B[0], A[1] - B[1]) / 4)); for (let i = 0; i <= n; i++) { const t = i / n; g.fillStyle = C[(i + k) & 3]; g.fillRect(Math.round(x + A[0] + (B[0] - A[0]) * t), Math.round(y + A[1] + (B[1] - A[1]) * t - 7 + Math.sin(t * 3.14) * 4), 2, 2 + ((F + i) & 1)); } }); }
    p(11, () => { for (let k = 0; k < 8; k++) { const a = k * .785 + F * .14; persona(g, x + Math.cos(a) * 12, y + 6 + Math.sin(a) * 5, ROPA[k % 7], (F + k) & 1 ? 1 : 0); } });
  }
  /* en invierno salen más chimeneas */
  if (o.est === 3 && !s.hambre && !s.peste && !o.quieto) p(181, () => { for (let k = 0; k < Math.min(7, viv.length); k++) { const q = viv[(k * 3 + s.id) % viv.length], f = (F + k * 5) % 10; g.fillStyle = "rgba(244,246,250," + (.6 - f * .05).toFixed(2) + ")"; g.fillRect(Math.round(x + q[0] + f * .5), Math.round(y + q[1] - 7 - f * 1.5), f > 5 ? 3 : 2, 2); } });
}
/* tu base: gente que va y viene con lo que produce */
const LLEVA = { lenador: "#7a5230", granjero: "#e2b04a", minero: "#8b8f96", pescador: "#4a6fa5", tejedor: "#b8452f", vinatero: "#7c1f2b", recolector: "#4f8a4a", salinero: "#f3ead6", cazador: "#9b7650" };
function base(g, b, cs, x, y, F, z, quieto) {
  if (z < 1 || !b.gente) return; const of = Object.keys(b.gente).filter(k => b.gente[k] > 0); if (!of.length) return; const n = Math.min(12, Math.ceil(Object.values(b.gente).reduce((a, v) => a + v, 0) / 4));
  if (cs.length) for (let k = 0; k < n; k++) { const r = of[k % of.length], a = k * 2.4 + 1, D = 24 + rn(k, 7, 3) * 14, A = [Math.cos(a) * D * 1.15, Math.sin(a) * D * .82], C = cs[k % cs.length], t = quieto ? .4 + k * .03 : (F * .55 + k * 11) % 60 / 60, m = t < .5 ? t * 2 : 2 - t * 2, X = x + A[0] + (C[0] - A[0]) * m, Y = y + A[1] + (C[1] + 5 - A[1]) * m; persona(g, X, Y, ROPA[k % 7], (F + k) & 1 && !quieto ? 1 : 0); if (LLEVA[r] && t < .5 && !agua(X, Y)) { g.fillStyle = LLEVA[r]; g.fillRect(Math.round(X) - 1, Math.round(Y) - 5, 3, 2); } }
  for (let k = 0; k < 3; k++) { const a = quieto ? k : Math.floor((F + k * 13) / 9) + k * 5; g.fillStyle = "#f6f1e4"; g.fillRect(Math.round(x - 10 + rn(a, k, 1) * 22), Math.round(y + 9 + rn(a, k, 2) * 6), 2, 1); g.fillStyle = "#c8453b"; g.fillRect(Math.round(x - 10 + rn(a, k, 1) * 22) + 2, Math.round(y + 8 + rn(a, k, 2) * 6), 1, 1); }
  if (!quieto && cs.length) for (let k = 0; k < Math.min(4, cs.length); k++) { const q = cs[(k * 3) % cs.length], f = (F + k * 4) % 9; g.fillStyle = "rgba(236,236,240," + (.5 - f * .05).toFixed(2) + ")"; g.fillRect(Math.round(x + q[0] + f * .5), Math.round(y + q[1] - 6 - f * 1.4), 2, 2); }
  if (b.obra) { obrero(g, Math.round(x + 9), Math.round(y + 5), F, 1); obrero(g, Math.round(x + 18), Math.round(y + 5), F, 3); }
}
/* un ejército que todavía se junta: tiendas y fogatas */
function junta(g, e, x, y, F) { if (!(e.junta > 0)) return; for (const [a, b] of [[-17, 3], [16, 5], [-8, 12], [9, 13]].slice(0, Math.min(4, 1 + e.h / 12 | 0))) pon("campamento", "", Math.round(x + a), Math.round(y + b)); llama(g, Math.round(x) - 1, Math.round(y) + 9, F, 2); humo(g, x, y + 6, F, 2, "140,134,134", 5); }

/* ---------- por encima de todo: nubes, aves, hojas y luz ---------- */
let nube = null;
function haceNube() { nube = document.createElement("canvas"); nube.width = 180; nube.height = 96; const h = nube.getContext("2d"); for (const [x, y, r] of [[48, 56, 34], [84, 42, 40], [124, 52, 36], [72, 66, 28], [108, 68, 28]]) { const d = h.createRadialGradient(x, y, r * .35, x, y, r); d.addColorStop(0, "rgba(20,32,58,.8)"); d.addColorStop(1, "rgba(20,32,58,0)"); h.fillStyle = d; h.fillRect(x - r, y - r, r * 2, r * 2); } }
function encima(g, v, ms, F, z, quieto) {
  if (nivel(quieto) < 2) return; if (!nube) haceNube(); const S = Q.S, nub = S.clima === "despejado" || S.clima === "sequia" ? 3 : 6; g.globalAlpha = .15; const liso = g.imageSmoothingEnabled; g.imageSmoothingEnabled = true;
  for (let k = 0; k < nub; k++) { const an = W * TP + 360, X = (rn(k, 2, 60) * an + ms * (.0045 + k * .0007)) % an - 220, Y = rn(k, 9, 61) * H * TP * .95 - 40, f = 1.7 + rn(k, 4, 62); if (X + 90 * f < v.x || X > v.x + v.w || Y + 48 * f < v.y || Y > v.y + v.h) continue; g.drawImage(nube, X, Y, 90 * f, 48 * f); } g.imageSmoothingEnabled = liso; g.globalAlpha = 1;
  /* una bandada que cruza: al sur en otoño, de vuelta en primavera */
  const c = Math.floor(ms / 19000), e = Math.floor(S.dia % Q.ANIO / 30); if (!bandada || bandada.c !== c) bandada = { c, x: v.x + v.w / 2, y: v.y + v.h / 2, r: Math.max(v.w, v.h) * .62 + 20, d: e === 2 ? [.35, 1] : e === 0 ? [-.35, -1] : rn(c, 1, 63) > .5 ? [1, .3] : [-1, -.25], n: e === 3 ? 3 : 5 + (rn(c, 2, 64) * 4 | 0), l: (rn(c, 3, 65) - .5) * .9 };
  const u = ms % 19000 / 9500; if (u < 1) { const b = bandada, L = Math.hypot(b.d[0], b.d[1]), dx = b.d[0] / L, dy = b.d[1] / L, q = (u * 2 - 1) * b.r, X = b.x + dx * q - dy * b.l * b.r, Y = b.y + dy * q + dx * b.l * b.r; for (let k = 0; k < b.n; k++) { const s = k & 1 ? 1 : -1, m = (k + 1 >> 1) * 6, px = Math.round(X - dx * m - dy * s * m * .8), py = Math.round(Y - dy * m + dx * s * m * .8), al = (Math.floor(ms / 170) + k) % 3; g.fillStyle = "rgba(10,14,30,.16)"; g.fillRect(px + 7, py + 15, 4, 1); g.fillStyle = e === 3 ? "#23202c" : "#f4f1e8"; g.fillRect(px, py, 2, 1); g.fillRect(px - 2, py + (al ? -1 : 1), 2, 1); g.fillRect(px + 2, py + (al ? -1 : 1), 2, 1); } }
}
const HOJA = [["#f9cfdd", "#ffffff", "#f3aec6"], ["#fff2b8", "#fff8d8"], ["#d9822c", "#f0b04a", "#a8481f", "#c96a28"]];
/* en tamaño de pantalla: tinte de la estación, rayos de sol y lo que lleva el viento */
function luz(g, w, h, ms, alfa, quieto) {
  const S = Q.S, [e, t] = fecha(alfa), an = (e + 3) % 4, A = mezcla(LUZ[an][0], LUZ[e][0], t), B = mezcla(LUZ[an][1], LUZ[e][1], t), gris = S.clima === "lluvia" || S.clima === "tormenta"; if (gris) A[3] *= .35;
  const G = g.createLinearGradient(0, 0, w * .75, h); G.addColorStop(0, rgba(A)); G.addColorStop(.55, rgba([A[0], A[1], A[2], A[3] * .25])); G.addColorStop(1, rgba(B)); g.fillStyle = G; g.fillRect(0, 0, w, h);
  const n = nivel(quieto); if (n < 2 || gris) return;
  if (e !== 3 && S.clima !== "sequia") { g.fillStyle = "rgba(255,240,190," + (e === 2 ? .05 : .032) + ")"; for (let k = 0; k < 3; k++) { const x = w * (.06 + k * .3) + Math.sin(ms / 7000 + k * 2) * 22, a = 26 + k * 18; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + a, 0); g.lineTo(x + a + h * .42, h); g.lineTo(x + h * .42 - 14, h); g.fill(); } }
  const C = HOJA[e]; if (!C) return; const m = Math.min(34, w * h / (e === 2 ? 11000 : e === 0 ? 17000 : 24000)) * t; for (let k = 0; k < m; k++) { const v = .5 + rn(k, 3, 70), y0 = rn(k, 2, 71) * (h + 40), x = (rn(k, 1, 72) * (w + 60) + ms * .016 * v + Math.sin(ms / 800 + k * 1.7) * 16) % (w + 60) - 30, y = e === 1 ? h + 20 - (y0 + ms * .007 * v) % (h + 40) : (y0 + ms * .024 * v) % (h + 40) - 20, f = Math.floor(ms / 240 + k) & 1; g.fillStyle = C[k % C.length]; if (e === 1) { g.globalAlpha = .55; g.fillRect(x, y, 2, 2); } else g.fillRect(x, y, f ? 4 : 2, f ? 2 : 4); } g.globalAlpha = 1;
}
/* si el teléfono no alcanza a dibujar todo, se quita primero lo que más cuesta. No cambia lo que el jugador eligió */
let suma = 0, cu = 0; function mide(dt) { if (dt > 190) return; suma += dt; if (++cu < 100) return; const m = suma / cu; suma = cu = 0; if (m > 42 && tope > 0) tope--; }
try { if (raiz.localStorage.getItem("quinto-fx") === "menos") pref = 0; } catch (e) {}
raiz.QLU = { conecta(a, b) { rn = a; pon = b; }, set pon(f) { pon = f; }, suelo, pueblo, base, junta, encima, luz, mide, SOMBRA, get menos() { return pref === 0; }, set menos(v) { pref = v ? 0 : 2; tope = 2; try { raiz.localStorage.setItem("quinto-fx", v ? "menos" : "todo"); } catch (e) {} }, get tope() { return tope; } };
})(window);
