/* Quinto Reino: cómo se ve lo militar. Escudos de cada reino, ejércitos en formación, asedios, guardias, tu tropa y lo que queda después.
   Solo dibuja: ninguna regla de guerra vive aquí. */
(function (raiz) {
"use strict";
const Q = raiz.QR, TP = 8;
/* ---------- escudo de armas: color del reino, segundo color, partición y figura. El tuyo lleva una rueda ---------- */
const SEG = ["#f3ead6", "#ffd76a", "#1f2b4a", "#f3ead6", "#3a1f2e", "#ffd76a", "#f3ead6", "#e0b04a"];
const FIG = [
  ["..k..", ".kkk.", "kkkkk", ".k.k.", ".kkk."], ["k.k.k", "kkkkk", ".kkk.", ".k.k.", ".kkk."], ["..k..", "..k..", "kkkkk", ".kkk.", ".k.k."], [".kk..", "k....", "k....", "kk.k.", ".kkk."],
  [".kkk.", "kkkkk", ".kkk.", "..k..", "..k.."], ["k...k", "kk.kk", "kkkkk", ".kkk.", "..k.."], [".kk..", "kkkk.", ".kkkk", "kkkk.", ".kk.."], [".kkk.", ".k.k.", ".kkk.", "..k..", "..kk."]
], RUEDA = [".kkk.", "k.k.k", "kkkkk", "k.k.k", ".kkk."];
const colorDe = k => k < 0 ? "#e9b94f" : raiz.QP.colorReino(k), esc = new Map();
function escudo(k) {
  const c1 = colorDe(k), yo = k < 0 || Q.S && Q.S.reinos[k] && Q.S.reinos[k].yo, id = c1 + k + (yo ? "y" : ""); if (esc.has(id)) return esc.get(id); const c = document.createElement("canvas"); c.width = 13; c.height = 15; const g = c.getContext("2d"), c2 = yo ? "#7a2f24" : SEG[k % 8], dentro = (x, y) => y < 9 ? x > 0 && x < 12 && y > 0 : x > y - 8 && x < 20 - y, p = k % 6;
  for (let y = 0; y < 15; y++) for (let x = 0; x < 13; x++) { const en = dentro(x, y), bo = !en && (dentro(x + 1, y) || dentro(x - 1, y) || dentro(x, y + 1) || dentro(x, y - 1)); if (!en && !bo) continue; let q = c1; if (en && !yo) { if (p === 0 && x > 6 || p === 1 && (x > 6) !== (y > 6) || p === 2 && Math.abs(x - y + 1) < 2 || p === 3 && Math.abs(x - 6) < 2 || p === 4 && y < 4 || p === 5 && Math.abs(y - 9 + Math.abs(x - 6)) < 2) q = c2; } if (yo && y < 3) q = c2; g.fillStyle = bo ? "#1a1720" : q; g.fillRect(x, y, 1, 1); }
  const f = yo ? RUEDA : FIG[(k * 3 + 1) % 8]; for (const [c, l] of [["#1a1720", [[-1, 0], [1, 0], [0, -1], [0, 1]]], [yo ? "#7a2f24" : "#fff3d0", [[0, 0]]]]) for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) if (f[y][x] === "k") for (const [a, b] of yo && l.length > 1 ? [] : l) { g.fillStyle = c; g.fillRect(x + 4 + a, y + 4 + b, 1, 1); }
  g.fillStyle = "rgba(255,255,255,.28)"; g.fillRect(1, 1, 1, 7); g.fillStyle = "rgba(20,10,30,.2)"; g.fillRect(11, 2, 1, 7); c.u = c.toDataURL(); esc.set(id, c); return c;
}
const segundo = k => k < 0 || Q.S.reinos[k] && Q.S.reinos[k].yo ? "#7a2f24" : SEG[k % 8];
/* ---------- figuras del mapa. C es el color del reino ---------- */
const SP = {
  mlanza0: ["....h", ".hh.h", ".ss.m", "CCCsm", "CCC.m", ".n.nm"], mlanza1: ["....h", ".hh.h", ".ss.m", "CCCsm", "CCC.m", ".nn.m"],
  mescudo0: [".hh..", ".ss..", "CCaC.", "CCCCg", ".CC.g", ".n.n."], mescudo1: [".hh..", ".ss..", "CCaCg", "CCCCg", ".CC..", ".nn.."],
  marco0: [".mm.m.", ".ss..m", "tCCs.m", "tCC..m", ".CC.m.", ".n.n.."], marco1: [".mm.m.", ".ss..m", "tCCs.m", "tCC..m", ".CC.m.", ".nn..."],
  mleva0: ["....g", ".TT.g", ".ss.m", "ttTsm", ".tT.m", ".n.nm"], mleva1: ["....g", ".TT.g", ".ss.m", "ttTsm", ".tT.m", ".nn.m"],
  mjinete0: ["....h....", "...hh....", "...ss.pp.", "..CCCpppp", "ppCCCpp..", "pppppppp.", "PPPPPPP..", "p.p..p.p."], mjinete1: ["....h....", "...hh....", "...ss.pp.", "..CCCpppp", "ppCCCpp..", "pppppppp.", "PPPPPPP..", ".pp...pp."],
  mcarro: [".........", "..tttttt.", ".tttttttt", ".mmmmmmm.", ".MMMMMMM.", "..k...k.."], mtienda: ["....C....", "...CCw...", "..CCCww..", ".CCCkwww.", "CCCkkkwww", "CCCkkkwww"], mfortin: ["m.m.m.m", "mMmMmMm", "mMmMmMm"], mdiana: ["..t..", ".trt.", "trart", ".trt.", "..m..", ".m.m."],
  mlanzaR: ["m....g", ".mm...", "...mm.", ".....m"], mescR: [".CC.", "CaCC", "CCCC", ".CC."]
};
let pon = null, restos = [];
const seco = (x, y) => { const i = Math.max(0, Math.min(Q.W - 1, x / TP | 0)) + Math.max(0, Math.min(Q.H - 1, y / TP | 0)) * Q.W, t = Q.S.ter[i]; return t > 1 && t !== Q.T.RIO; };
const pt = (n, c, x, y, inv) => { if (seco(x, y)) pon(n, c, x, y, inv); };
/* estandarte con los dos colores del reino, ondeando */
function pendon(g, k, x, y, F, al) { x = Math.round(x); y = Math.round(y); const a = colorDe(k), b = segundo(k); al = al || 13; g.fillStyle = "#1a1720"; g.fillRect(x, y - al, 1, al); g.fillStyle = "#ffd76a"; g.fillRect(x, y - al - 1, 1, 1); for (let i = 0; i < 7; i++) { const o = i && (F + i >> 1) & 1 ? 1 : 0, h = i === 6 ? 3 : 5; g.fillStyle = a; g.fillRect(x + 1 + i, y - al + o, 1, h); g.fillStyle = b; g.fillRect(x + 1 + i, y - al + 2 + o, 1, 1); } }
const sombra = (g, x, y, w) => { g.fillStyle = "rgba(16,14,34,.22)"; g.fillRect(Math.round(x - w / 2), Math.round(y + 2), w, 2); };
/* un ejército. Marcha en filas hacia donde va; si junta gente, acampa; en un sitio rodea el pueblo con campamentos y arqueros */
function ejercito(g, e, x, y, F, quieto) {
  const S = Q.S, c = colorDe(e.k), n = Math.min(26, Math.max(5, Math.round(e.h / 4))), mal = e.eq < .3, paso = k => quieto ? 0 : (F + k) & 1, d = e.base ? S.P.base : S.pueblos[e.vuelve ? S.reinos[e.k].cap : e.d] || e;
  if (e.sitio) {
    const s = S.pueblos[e.d], R = Math.round(Math.max(s.mr || 0, raiz.QZ.radio(s)) * 1.18 + 9), t = Math.min(6, 2 + (e.h / 18 | 0));
    for (let k = 0; k < t; k++) { const a = k / t * 6.283 + .5, X = x + Math.cos(a) * (R + 13), Y = y + Math.sin(a) * (R * .75 + 9); if (!seco(X, Y)) continue; sombra(g, X, Y, 10); pon("mtienda", c, X, Y); if (k % 2 === 0) pendon(g, e.k, X + 6, Y + 2, F + k, 11); }
    for (let k = 0; k < n; k++) { const a = k / n * 6.283, X = x + Math.cos(a) * R, Y = y + Math.sin(a) * R * .75, arq = k % 3 === 1; if (k % 3 === 0) pt("mfortin", "", X, Y + 2); pt((mal && k % 2 ? "mleva" : arq ? "marco" : k % 3 ? "mlanza" : "mescudo") + paso(k), c, X + (k % 3 ? 0 : (Math.cos(a) > 0 ? 4 : -4)), Y, Math.cos(a) > 0); }
    pt("mjinete" + paso(1), c, x + R + 5, y + 6, true); return;
  }
  if (e.junta > 0) { for (let k = 0; k < n; k++) { const f = Math.floor(k / 6), X = x - 13 + k % 6 * 5, Y = y - 4 + f * 5; pt((k % 3 === 0 ? "mescudo" : k % 3 === 1 ? "mlanza" : mal ? "mleva" : "marco") + (quieto ? 0 : (F + f * 2 >> 2) & 1), c, X, Y); } pendon(g, e.k, x + 18, y + 2, F); return; }
  let dx = d.x - e.x, dy = d.y - e.y; if (e.x !== e.px || e.y !== e.py) { dx = e.x - e.px; dy = e.y - e.py; } const h = Math.abs(dx) >= Math.abs(dy), sg = (h ? dx : dy) < 0 ? -1 : 1, inv = dx < 0, fi = 3, L = []; sombra(g, x, y + 1, h ? Math.min(44, n / fi * 6) : 18);
  /* adelante lanzas, después escudos, atrás arcos; la leva mal armada marcha con lo que tiene */
  for (let k = 0; k < n; k++) { const col = k / fi | 0, f = k % fi, t = col / (n / fi), X = h ? x - sg * (col * 5 - 8) : x + (f - 1) * 6, Y = h ? y + (f - 1) * 5 : y - sg * (col * 5 - 8); L.push([Y, () => pt((mal && (k * 7) % 10 > e.eq * 18 ? "mleva" : t < .4 ? "mlanza" : t < .72 ? "mescudo" : "marco") + paso(col), c, X, Y, inv)]); }
  const X = h ? x + sg * 15 : x - 9, Y = h ? y : y + sg * 14; L.push([Y + 1, () => { pt("mjinete" + paso(0), c, X, Y, inv); if (seco(X, Y)) pendon(g, e.k, X - (inv ? -3 : 3), Y, F, 15); }]); if (e.h > 45) { const co = n / fi + 1, a = h ? x - sg * (co * 5 - 4) : x + 13, b = h ? y + 1 : y - sg * (co * 5 - 6); L.push([b + 1, () => pt("mcarro", "", a, b, inv)]); }
  L.sort((a, b) => a[0] - b[0]).forEach(l => l[1]()); if (!quieto) for (let k = 0; k < 4; k++) { const f = (F + k * 2) % 7; g.fillStyle = "rgba(206,188,150," + (.34 - f * .045) + ")"; g.fillRect(Math.round(h ? x - sg * (n / fi * 5 + f * 2) : x + k * 4 - 6), Math.round((h ? y + k * 3 - 2 : y - sg * (n / fi * 5 + f * 2)) - f * .5), 3, 2); }
}
/* guardias a la vista: en la puerta, y sobre las torres si hay muros. Son más mientras más guarnición tenga el pueblo */
function guardias(g, p, s, x, y, F, z, quieto) {
  if (z < 1 || !(s.gar >= 4) || s.ruina) return; const c = colorDe(s.k), n = Math.min(7, 1 + (s.gar / 9 | 0)), r = Math.max(s.mr || 0, 17);
  for (let k = 0; k < n; k++) { if (s.muro > 0) { const a = k / n * 6.283 + .35 + (quieto ? 0 : Math.sin(F * .03 + k) * .22), X = x + Math.cos(a) * r * 1.18, Y = y + Math.sin(a) * r * .84; p(Y - y + (Math.sin(a) > 0 ? 3 : 0), () => pt("mlanza" + (quieto ? 0 : (F >> 2) + k & 1), c, X, Y - (s.muro > 1 ? 2 : 0), Math.cos(a) < 0)); } else { const a = quieto ? k : F * .02 + k * 6.283 / n; p(Math.sin(a) * 13 + 3, () => pt("mlanza" + (quieto ? 0 : (F >> 1) + k & 1), c, x + Math.cos(a) * 18, y + Math.sin(a) * 13, Math.sin(a) > 0)); } }
  if (s.muro > 2) for (const q of [0, 1]) p(r * .84 + 4, () => pendon(g, s.k, x + (q ? 9 : -9), y + r * .84 + 3, F + q, 13));
}
/* tu tropa: entrena junto a la base en filas, con un blanco para practicar */
function tropa(g, x, y, P, F, z, quieto, e = 0) {
  if (z < 1 || !(P.tropas > 0)) return; const c = "#e9b94f", n = Math.min(12, Math.ceil(P.tropas / 3)), X = x - 34 - e, Y = y + 24 + e * .62, ok = seco(X, Y) ? 1 : -1, bx = ok > 0 ? X : x + 24 + e, by = ok > 0 ? Y : y - 20 - e * .6;
  if (P.tropas > 7) { pt("mdiana", "", bx - 12, by + 4); if (!quieto && F % 10 < 4 && seco(bx - 5, by)) { g.fillStyle = "#1a1720"; g.fillRect(Math.round(bx - 3 - F % 10 * 2), Math.round(by), 3, 1); } } for (let k = 0; k < n; k++) { const f = k / 4 | 0; pt((k % 4 === 3 ? "marco" : k % 2 ? "mescudo" : "mlanza") + (quieto ? 0 : (F >> 1) + f & 1), c, bx + k % 4 * 6 - 2, by - 3 + f * 6, true); } if (seco(bx + 24, by)) pendon(g, P.reino != null ? P.reino : -1, bx + 24, by + 4, F); 
}
/* tu escolta camina contigo */
function escolta(g, x, y, P, F, inv, quieto) { const n = Math.min(5, P.esc | 0); for (let k = 0; k < n; k++) pt((k & 1 ? "mescudo" : "mlanza") + (quieto ? 0 : F + k & 1), "#c8493a", x + (inv ? 1 : -1) * (9 + (k >> 1) * 6) * (k === 4 ? -1.3 : 1), y + (k & 1 ? 5 : -4), inv); }
/* después de una pelea quedan cosas en el suelo por un tiempo. Solo se recuerdan mientras el juego está abierto */
function queda(f, k) { restos = restos.filter(r => r.x !== f.x || r.y !== f.y).slice(-24); restos.push({ x: f.x, y: f.y, d: Q.S.dia, k: k === undefined ? f.x * 7 % 6 : k }); }
function suelo(g, ve, F) { const S = Q.S; restos = restos.filter(r => S.dia >= r.d && S.dia - r.d < 40); for (const r of restos) { const x = (r.x + .5) * TP, y = (r.y + .5) * TP; if (!ve(x, y, 20)) continue; g.globalAlpha = Math.min(1, (40 - S.dia + r.d) / 14); pt("mlanzaR", "", x - 9, y + 10); pt("mescR", colorDe(r.k), x + 8, y + 12); pt("mlanzaR", "", x + 13, y + 5, true); g.globalAlpha = 1; if (S.dia - r.d < 22) for (let k = 0; k < 2; k++) if (seco(x + k * 9 - 3, y + 14)) pon("cuervo", "", x + k * 9 - 3, y + 14 - ((F + k * 5) % 13 < 2 ? 2 : 0)); } }
/* choque: aceros que se cruzan y chispas */
function choque(g, x, y, p) { if (p > .75) return; const a = Math.floor(p * 12) & 1; for (const s of [-1, 1]) for (let i = 0; i < 8; i++) { g.fillStyle = i < 2 ? "#e2b04a" : i & 1 ? "#f3f6fa" : "#c9ccd1"; g.fillRect(Math.round(x + s * (7 - i * 1.6 - a)), Math.round(y - 5 - i * 1.3), 2, 2); } g.fillStyle = "#fff3a8"; for (let k = 0; k < 7; k++) { const an = k * .9 + p * 5, d = 3 + p * 13; g.fillRect(Math.round(x + Math.cos(an) * d), Math.round(y - 11 + Math.sin(an) * d), 1 + (k & 1), 1); } }
raiz.QMI = { SP, escudo, segundo, color: colorDe, conecta(f) { pon = f; }, ejercito, guardias, tropa, escolta, pendon, queda, suelo, choque, reiniciar() { restos = []; } };
})(window);
