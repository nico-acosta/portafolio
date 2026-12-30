/* Quinto Reino: el terreno. Solo mira la partida: nunca la cambia ni usa su azar.
   Se pinta píxel por píxel en memoria y se copia al lienzo por trozos de 8x8 casillas (TR), así una casilla que cambia solo repinta lo que tiene cerca.
   Cada píxel mira las 4 casillas que lo rodean, movidas un poco por un ruido fijo, y gana la clase con más peso: de ahí salen los bordes suaves.
   ma: qué hay en cada píxel (0 tierra, 1 río o canal, 2 mar, 3 orilla). Lo usan las olas, el agua que corre y las fronteras. */
(function (raiz) {
"use strict";
const Q = raiz.QR, W = Q.W, H = Q.H, T = Q.T, TP = 8, PW = W * TP, PH = H * TP, NP = PW * PH, TR = 8, CW = Math.ceil(W / TR), CH = Math.ceil(H / TR);
const rn = (x, y, k) => { let n = Math.imul(x, 73856093) ^ Math.imul(y, 19349663) ^ Math.imul(k + 7, 83492791); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
const sua = t => t * t * (3 - 2 * t), ru = (x, y, e, k) => { x /= e; y /= e; const a = Math.floor(x), b = Math.floor(y), u = sua(x - a), v = sua(y - b), p = rn(a, b, k), q = rn(a + 1, b, k), r = rn(a, b + 1, k), s = rn(a + 1, b + 1, k); return (p + (q - p) * u) * (1 - v) + (r + (s - r) * u) * v; };
const cols = {}, C = h => cols[h] === undefined ? cols[h] = (() => { const n = parseInt(h.slice(1), 16); return (255 << 24 | (n & 255) << 16 | (n >> 8 & 255) << 8 | n >> 16) >>> 0; })() : cols[h];
const mez = (a, b, t) => { const f = s => Math.round((a >> s & 255) + ((b >> s & 255) - (a >> s & 255)) * t); return (255 << 24 | f(16) << 16 | f(8) << 8 | f(0)) >>> 0; };

/* ---------- lo fijo: se calcula una vez ---------- */
let cua, fu, fv, tono, azar, img, buf, ma, lienzo, gt, front, gf, imf, buq;
function prepara() {
  cua = new Uint16Array(NP); fu = new Uint8Array(NP); fv = new Uint8Array(NP); tono = new Uint8Array(NP); azar = new Uint8Array(NP); ma = new Uint8Array(NP);
  /* los ruidos suaves se miran cada 2 píxeles: no se nota y parte cuatro veces más rápido */
  for (let y = 0; y < PH; y += 2) for (let x = 0; x < PW; x += 2) {
    const dx = (ru(x, y, 13, 1) - .5) * 9 + (ru(x, y, 5, 2) - .5) * 3.4, dy = (ru(x, y, 13, 3) - .5) * 9 + (ru(x, y, 5, 4) - .5) * 3.4, t = ru(x, y, 74, 5) * .5 + ru(x, y, 23, 6) * .32 + ru(x, y, 7, 7) * .18;
    for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) { const X = x + i, Y = y + j, q = Y * PW + X, u = Math.max(0, Math.min(W - 1.001, (X + dx) / TP - .5)), v = Math.max(0, Math.min(H - 1.001, (Y + dy) / TP - .5)), a = u | 0, b = v | 0, z = rn(X, Y, 9); cua[q] = b * W + a; fu[q] = (u - a) * 64; fv[q] = (v - b) * 64; azar[q] = z * 255; tono[q] = Math.max(0, Math.min(255, (t - .5) * 420 + 128 + (z - .5) * 46)); }
  }
}
const mk = () => { const c = document.createElement("canvas"); c.width = PW; c.height = PH; return c; };
function iniciar() { if (!cua) { prepara(); lienzo = mk(); gt = lienzo.getContext("2d"); front = mk(); gf = front.getContext("2d"); img = gt.createImageData(PW, PH); buf = new Uint32Array(img.data.buffer); imf = gf.createImageData(PW, PH); buq = new Uint32Array(imf.data.buffer); } reinicia(); return [lienzo, front]; }

/* ---------- colores del suelo por estación: de oscuro a claro ---------- */
const P5 = (...l) => l.map(C), G = {
  mar: P5("#1a425d", "#1c4763", "#1e4c69", "#20516f", "#235675"), costa: P5("#2f7089", "#327690", "#367c95", "#3b839b", "#418aa1"), bajo: P5("#4c97a9", "#53a0b0", "#5ba8b6", "#63b0bc", "#6cb7c1"),
  medio: P5("#24566f", "#275c76", "#2a627c", "#2e6983", "#33718b"), arena: P5("#c9b27a", "#d1bb83", "#d9c58d", "#dfcd98", "#e6d6a4"), nieve: P5("#c6d3db", "#d2dde3", "#dde6ea", "#e7eef1", "#f1f6f7"), desierto: P5("#c4985a", "#cea362", "#d9b06c", "#e0ba78", "#e8c687"),
  pasto: [P5("#699a48", "#74a44f", "#7eae56", "#88b65e", "#95bf69"), P5("#769740", "#80a045", "#8aa84a", "#94b053", "#a0b95f"), P5("#958a40", "#9f9346", "#a99d4d", "#b4a858", "#c0b265"), P5("#bccad1", "#c9d5da", "#d5dfe3", "#dfe8ea", "#eaf0f1")],
  bosque: [P5("#4f8040", "#578946", "#5f914b", "#689a51", "#72a359"), P5("#577f3c", "#5f8840", "#679044", "#70984a", "#7aa152"), P5("#87713a", "#907a3e", "#998344", "#a38c4b", "#ad9653"), P5("#aebdc3", "#bac8cd", "#c6d2d6", "#d1dbde", "#dce4e6")],
  fertil: [P5("#54893c", "#5c9341", "#649d47", "#6da64e", "#78b057"), P5("#5f8d3b", "#679640", "#6f9f46", "#79a84e", "#85b159"), P5("#858d3e", "#8f9744", "#99a14b", "#a3aa54", "#aeb45f")],
  gastado: P5("#998d4b", "#a59852", "#b1a45b", "#bbae66", "#c6b973"), colina: P5("#7f8450", "#888d56", "#92975d", "#9ca166", "#a7ab71"), colO: P5("#8b7f4a", "#958850", "#9f9258", "#a99c62", "#b4a76e"), monte: P5("#77756d", "#807e75", "#8a887e", "#949288", "#9f9d93"), monteN: P5("#a2abb2", "#aeb7bd", "#bac2c7", "#c6cdd1", "#d3d9dc"),
  pantano: P5("#4d6843", "#557049", "#5e794f", "#688257", "#738c60"), pantN: P5("#93a29b", "#9eaca6", "#a9b6b0", "#b5c1bb", "#c1cbc6"), quemado: P5("#2a2320", "#332b27", "#3c342f", "#463d37", "#514640"), talado: P5("#80924a", "#8a9a50", "#959f58", "#a0a662", "#abae6d"),
  lava: P5("#b8351f", "#d0451f", "#e2572b", "#f0792f", "#ffb13d"), basalto: P5("#333136", "#3d3b40", "#48454a", "#525055", "#5d5a60"), inund: P5("#59756f", "#637f7a", "#6d8a86", "#78958f", "#84a09a"), seco: P5("#ab9159", "#b89f66", "#c4ab72", "#cfb87f", "#dcc58c")
};
/* clase de suelo: menos de 2 es agua. El río se pinta aparte y aquí toma la tierra que tiene al lado */
const clase = new Uint8Array(W * H), feb = new Uint8Array(W * H), firma = new Int32Array(W * H), hondo = new Uint8Array(W * H); let eti, nudo = new Set(), claro = new Set(), pal = [];
const tierraDe = (S, i) => { const x = i % W, y = i / W | 0, n = {}; let m = T.PASTO, mv = 0; for (let r = 1; r < 3 && !mv; r++) for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) { const X = x + a, Y = y + b; if (X < 0 || Y < 0 || X >= W || Y >= H) continue; let t = S.ter[Y * W + X]; if (t === T.RIO || t <= T.COSTA) continue; if (t === T.TRIGO || t === T.TALADO || t === T.BOSQUE) t = T.PASTO; n[t] = (n[t] || 0) + 1; if (n[t] > mv) { mv = n[t]; m = t; } } return m; };
function suelo5(t, e, f) {
  switch (t) { case T.MAR: return G.mar; case T.COSTA: return G.costa; case T.ARENA: return G.arena; case T.NIEVE: return G.nieve; case T.DESIERTO: return G.desierto; case T.PANTANO: return e === 3 ? G.pantN : G.pantano; case T.COLINA: return e === 3 ? G.pasto[3] : e === 2 ? G.colO : G.colina; case T.MONTE: return e === 3 ? G.monteN : G.monte; case T.BOSQUE: return G.bosque[e]; case T.QUEMADO: return G.quemado; case T.TALADO: return e === 3 ? G.pasto[3] : G.talado; case T.LAVA: return G.lava; case T.BASALTO: return G.basalto; case T.INUNDADO: return G.inund; case T.SECO: return G.seco; default: return e < 3 && f === 1 ? G.gastado : e < 3 && f > 1 ? G.fertil[e] : G.pasto[e]; }
}

/* ---------- pinceles: escriben en memoria, solo dentro del trozo que se repinta ---------- */
let c0 = 0, c1 = 0, r0 = 0, r1 = 0;
const pt = (x, y, c) => { if (x >= c0 && x < c1 && y >= r0 && y < r1) buf[y * PW + x] = c; }, rec = (c, x, y, w, h) => { for (let j = y < r0 ? r0 : y; j < y + h && j < r1; j++) for (let i = x < c0 ? c0 : x; i < x + w && i < c1; i++) buf[j * PW + i] = c; };
const NEG = C("#1a1a24"), osc = (x, y, t) => { if (x >= c0 && x < c1 && y >= r0 && y < r1) { const q = y * PW + x; buf[q] = mez(buf[q], NEG, t); } };
/* una pincelada redonda. m: marca que deja en ma; solo: 1 si no debe pisar agua de río */
function disco(X, Y, r, c, m, solo) { const a = Math.max(r0, Math.ceil(Y - r - .5)), b = Math.min(r1 - 1, Math.floor(Y + r - .5)), d = Math.max(c0, Math.ceil(X - r - .5)), e = Math.min(c1 - 1, Math.floor(X + r - .5)), rr = r * r; for (let y = a; y <= b; y++) for (let x = d; x <= e; x++) { const u = x + .5 - X, v = y + .5 - Y; if (u * u + v * v > rr) continue; const q = y * PW + x; if (solo && ma[q]) continue; if (m && ma[q] > 1) continue; buf[q] = typeof c === "number" ? c : c[tono[q] * 5 >> 8]; if (m) ma[q] = m; } }

/* ---------- ríos y caminos: curvas de una casilla a otra ---------- */
const VE = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]], dentro = (x, y) => x >= 0 && y >= 0 && x < W && y < H;
/* los vecinos con los que se une. La diagonal solo cuenta si no hay otro paso por los lados */
function une(x, y, si) { const l = []; for (let k = 0; k < 8; k++) { const [a, b] = VE[k]; if (!dentro(x + a, y + b) || !si(x + a, y + b)) continue; if (k > 3 && (si(x + a, y) || si(x, y + b))) continue; l.push(VE[k]); } return l; }
/* recorre la curva que pasa por la casilla: entra por la mitad de un lado y sale por la mitad del otro */
function curva(p, l, f) {
  const [cx, cy, me] = p; if (!l.length) return f(cx, cy, 0, 0); const m = l.map(me); if (l.length === 2) { const [a, b] = m, n = 18; for (let k = 0; k <= n; k++) { const t = k / n, u = 1 - t; f(u * u * a[0] + 2 * u * t * cx + t * t * b[0], u * u * a[1] + 2 * u * t * cy + t * t * b[1], k, n); } return; }
  for (const a of m) for (let k = 0; k <= 9; k++) f(cx + (a[0] - cx) * k / 9, cy + (a[1] - cy) * k / 9, k, 9);
}
const esRio = S => (x, y) => { const t = S.ter[y * W + x]; return t === T.RIO || t <= T.COSTA; }, cenR = (x, y) => [(x + .5) * TP + (ru(x, y, 2.3, 61) - .5) * 9, (y + .5) * TP + (ru(x, y, 2.3, 62) - .5) * 9], cen = (x, y) => nudo.has(y * W + x) ? [(x + .5) * TP, (y + .5) * TP] : [(x + .5) * TP + (ru(x, y, 2.6, 64) - .5) * 4.6, (y + .5) * TP + (ru(x, y, 2.6, 65) - .5) * 4.6], medio = (f, x, y) => { const c = f(x, y); return [c[0], c[1], ([a, b]) => { const d = f(x + a, y + b); return [(c[0] + d[0]) / 2, (c[1] + d[1]) / 2]; }]; };
const AGUA = P5("#35768f", "#3a7e98", "#4087a2", "#478fab", "#5099b4"), HIELO = P5("#74a5ba", "#7eadc1", "#88b6c8", "#95c0d0", "#a6ccd9"), RIB = [["#5d7f41", "#6f8f4b"], ["#6a7f3c", "#7c8f46"], ["#7d7036", "#8d7f40"], ["#aebcc3", "#c2ced3"]].map(l => l.map(C));
function rio(S, x, y, paso) {
  const i = y * W + x, e = eti[i], si = esRio(S), l = une(x, y, si), p = medio(cenR, x, y), r = 2.7 + rn(x, y, 63) * .8; if (!paso) curva(p, l, (a, b) => disco(a, b, r + 1.15, RIB[e][rn(a | 0, b | 0, 4) > .5 ? 1 : 0], 0, 1)); else { const c = e === 3 ? HIELO : AGUA; curva(p, l, (a, b) => disco(a, b, r, c, 1)); if (dentro(x + 1, y + 1) && si(x + 1, y) && si(x, y + 1) && si(x + 1, y + 1)) for (let k = 0; k < 4; k++) disco((x + 1) * TP + (k & 1) * 2 - 1, (y + 1) * TP + (k >> 1) * 2 - 1, 4.4, c, 1); }
}
const TIE = P5("#ab8c5a", "#b39460", "#bb9d68", "#c3a570", "#cbae7a"), TIN = P5("#a3967f", "#aa9d87", "#b2a58f", "#baae98", "#c3b7a2"), PIE = P5("#8f8d86", "#9b9991", "#a8a69d", "#b5b3aa", "#c3c1b8"), PIN = P5("#b3b8bd", "#bdc2c6", "#c7cbcf", "#d1d5d8", "#dbdee0"), BOR = [C("#8f8450"), C("#938348"), C("#94803f"), C("#b3b3a8")], BOP = [C("#6d6c60"), C("#6d6c60"), C("#6f6a58"), C("#8f959b")];
const esCam = S => (x, y) => { const s = S.sobre[y * W + x]; return s && s !== 5 && s !== 6 || nudo.has(y * W + x); };
function camino(S, x, y, paso) {
  const i = y * W + x, so = S.sobre[i], e = eti[i]; if (so === 5) { const sc = (a, b) => S.sobre[b * W + a] === 5 || S.sobre[b * W + a] === 2 || S.ter[b * W + a] === T.RIO || nudo.has(b * W + a), l = une(x, y, sc), p = medio(cen, x, y); curva(p, l, (a, b) => disco(a, b, paso ? 2.1 : 3.4, paso ? e === 3 ? HIELO : AGUA : e === 3 ? PIN : PIE, paso)); return; }
  if (so === 6) { if (!paso) for (let k = 0; k < 4; k++) disco((x + .5) * TP, (y + .5) * TP, 5.4 - k, PIE); return; }
  const l = une(x, y, esCam(S)), p = medio(cen, x, y), ag = S.ter[i] === T.RIO; if (ag && so) return puente(p, l, so === 3, paso);
  const pi = so === 4, r = (pi ? 1.7 : 1.3) + rn(x, y, 66) * .3; if (!paso) curva(p, l, (a, b) => disco(a, b, r + .75, (pi ? BOP : BOR)[e], 0, 1)); else { curva(p, l, (a, b) => disco(a, b, r, pi ? e === 3 ? PIN : PIE : e === 3 ? TIN : TIE, 0, 1)); if (pi) for (let k = 0; k < 6; k++) { const a = (x + .5) * TP + (rn(x, y, k + 40) - .5) * 3 | 0, b = (y + .5) * TP + (rn(x, y, k + 50) - .5) * 3 | 0; pt(a, b, k & 1 ? C("#85837b") : C("#cfcdc4")); } }
}
/* tablas atravesadas y barandas. Si está roto, falta el medio */
function puente(p, l, roto, paso) {
  if (!paso) return; const M = [C("#a5764a"), C("#8a6138")], B = C("#54361f"); let ux = -1, uy = 0, n = 0; const pts = []; curva(p, l.length ? l : [[1, 0], [-1, 0]], (x, y, k, m) => pts.push([x, y, k / (m || 1)]));
  for (const [x, y] of pts) { const a = pts[Math.min(pts.length - 1, n + 1)], b = pts[Math.max(0, n - 1)], d = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1; ux = (a[0] - b[0]) / d; uy = (a[1] - b[1]) / d; const t = n / (pts.length - 1); if (!(roto && t > .3 && t < .7)) for (let w = -3; w <= 3; w++) pt(Math.floor(x - uy * w), Math.floor(y + ux * w), Math.abs(w) === 3 ? B : M[(x + y | 0) & 1]); n++; }
}

/* ---------- lo que se levanta del suelo ---------- */
const HOJA = [[["#2c5b36", "#3a7443", "#4d8c50", "#67a35f"], ["#33623a", "#447a40", "#599149", "#76a857"]], [["#28522f", "#356a3b", "#467f46", "#5e9653"], ["#33592c", "#446f36", "#578341", "#719a4f"]], [["#8a4524", "#b0602b", "#cc7a34", "#e29c4b"], ["#7d3524", "#a4482a", "#c25f33", "#da8145"], ["#8a6a24", "#ab882f", "#c8a43e", "#dfc058"]], [["#6c7f7b", "#8ea09c", "#c6d3d6", "#eef4f6"]]].map(e => e.map(t => t.map(C)));
const PINO = [[["#234c37", "#2f6145", "#3f7853", "#578f63"]], [["#204632", "#2b593e", "#3a6e4b", "#51855b"]], [["#26482f", "#33593a", "#446c45", "#5c8254"]], [["#3c5a50", "#577469", "#c3d1d4", "#f1f6f7"]]].map(e => e.map(t => t.map(C))), TRO = C("#4a3523");
const RED = ["..34..", ".3443.", "234432", "233321", ".1221.", "..t..."], RE2 = [".34.", "3432", "2321", ".t.."], CON = ["...4..", "..43..", "..321.", ".4321.", "..321.", ".43211", "...t.."], CO2 = ["..4.", ".43.", ".321", "4321", "..t."];
const fig = (m, x, y, c) => { const w = m[0].length, h = m.length; for (let j = 0; j < h; j++) { const Y = y - h + 1 + j; if (Y < r0 || Y >= r1) continue; for (let i = 0; i < w; i++) { const k = m[j][i]; if (k !== ".") pt(x - (w >> 1) + i, Y, k === "t" ? TRO : c[k - 1]); } } };
/* dónde va cada árbol de una casilla: [x, y del tronco, pino, chico] */
const arb = [], ori = [];
function arboles(i) {
  if (arb[i]) return arb[i]; const S = Q.S, x = i % W, y = i / W | 0, pino = ru(x, y, 9, 31) * .7 + rn(x, y, 32) * .3 + (S.ter[i] === T.BOSQUE && y < W * .3 ? .1 : 0) > .55, l = [], cam = S.sobre, cer = cam[i - 1] || cam[i + 1] || cam[i - W] || cam[i + W] || nudo.has(i - 1) || nudo.has(i + 1) || nudo.has(i + W) || nudo.has(i - W);
  for (let k = 0; k < 4; k++) { const a = x * TP + [1, 5, 3, 7][k] + (rn(x, y, 33 + k) * 3 | 0) - 1, b = y * TP + [2, 3, 6, 7][k] + (rn(x, y, 43 + k) * 3 | 0) - 1; if (k === 3 && (cer || rn(x, y, 53) > .7)) continue; l.push([a, b, pino !== rn(x, y, 63 + k) > .88, rn(x, y, 73 + k) > .72]); } return arb[i] = l.sort((p, q) => p[1] - q[1]);
}
function bosque(i) { const e = eti[i], n = i % W; for (const [x, y, p, c] of arboles(i)) { for (let k = -1; k < 4; k++) { osc(x + k, y + 1, .26); if (k > 0) osc(x + k, y, .2); } const h = p ? PINO[e] : HOJA[e], z = h[(rn(x, y, 5) * h.length) | 0]; fig(p ? c ? CO2 : CON : c ? RE2 : RED, x, y, z); } void n; }
/* cumbres: más altas mientras más adentro de la cordillera */
const ROC = [["#4c4a4b", "#5f5d5b", "#76736d", "#8f8c83", "#aba89c", "#c2bfb2"], ["#4a4d58", "#5e6370", "#7a818c", "#99a1aa", "#b9c1c7", "#d2d8dc"]].map(l => l.map(C)), NV = [C("#b4c4d2"), C("#d3dee6"), C("#f4f8fa"), C("#ffffff")];
function cumbre(cx, by, h, sem, inv) {
  const R = inv ? ROC[1] : ROC[0], nv = inv ? h * .62 : h > 18 ? h * .42 : h > 15 ? h * .26 : 0; let f = 0, li = 0, ld = 0;
  for (let k = 0; k <= h; k++) { const y = by - h + k, z = rn(sem, k, 81), z2 = rn(sem, k, 82); if (k) { li += .55 + z * .75; ld += .55 + z2 * .8; f += (rn(sem, k >> 1, 83) - .5) * 1.1; } const a = Math.round(cx - li), b = Math.round(cx + ld), m = Math.round(cx + f + (k > 2 ? Math.sin(k * .9 + sem) * .8 : 0)), base = k > h - 2;
    if (y < r0 || y >= r1) continue; for (let x = a; x <= b; x++) { if (base && rn(x, y, 84) > .55) continue; const izq = x <= m, d = izq ? x - a : b - x, g = rn(x >> 1, y, 85 + sem % 7), nieve = k < nv + (rn(x, sem, 86) - .5) * h * .3; let c; if (nieve) c = izq ? d < 1 ? NV[2] : g > .8 ? NV[1] : NV[3] : g > .75 ? NV[1] : NV[0]; else if (izq) c = d < 1 ? R[4] : (x + k * 2 + sem) % 5 === 0 ? R[3] : g > .74 ? R[5] : g < .22 ? R[3] : R[4]; else c = d < 1 ? R[0] : (x * 2 - k + sem) % 5 === 0 ? R[1] : g > .76 ? R[3] : g < .3 ? R[1] : R[2]; pt(x, y, c); } }
  for (let k = 0; k < ld + 2; k++) osc(Math.round(cx + k), by + 1, .22);
}
function monte(S, i) {
  const x = i % W, y = i / W | 0, d = hondo[i], e = eti[i], p = (a, b) => dentro(a, b) && S.ter[b * W + a] === T.MONTE ? rn(a, b, 91) : -1, z = p(x, y); let alto = 0;
  if (d > 1 && z > p(x + 1, y) && z > p(x - 1, y) && z > p(x, y + 1) && z > p(x, y - 1)) alto = d > 3 && rn(x, y, 99) > .55 ? 20 + rn(x, y, 92) * 4 : d > 2 ? 13 + rn(x, y, 92) * 5 : 10 + rn(x, y, 92) * 3; else if (rn(x, y, 93) > (d > 1 ? .62 : .28)) alto = 4 + rn(x, y, 94) * 4;
  if (!alto) { const a = x * TP + (rn(x, y, 95) * 5 | 0), b = y * TP + 3 + (rn(x, y, 96) * 4 | 0); rec(C(e === 3 ? "#d8dee1" : "#a5a298"), a, b - 1, 2, 1); rec(C("#6a6861"), a, b, 3, 1); return; }
  for (let k = 0; k < alto; k += 4) { const u = y - (k >> 3); if (u >= 0 && S.sobre[u * W + x]) alto = 5; } cumbre((x + .5) * TP + (rn(x, y, 97) - .5) * 5, y * TP + 6 + (rn(x, y, 98) * 3 | 0), Math.round(alto), i, e === 3);
}
const LOM = [["#6b7043", "#7d8250", "#a6ab70", "#b9bd82"], ["#6b7043", "#7d8250", "#a6ab70", "#b9bd82"], ["#76693b", "#887b48", "#b3a56b", "#c5b87d"], ["#a3b2bb", "#bccad1", "#eaf0f2", "#fbfdfd"]].map(l => l.map(C));
function loma(i) {
  const x = i % W, y = i / W | 0; if (rn(x, y, 6) < .5) { if (rn(x, y, 8) > .72) { const a = x * TP + (rn(x, y, 9) * 5 | 0), b = y * TP + 4; pt(a, b, LOM[eti[i]][0]); pt(a + 1, b - 1, LOM[eti[i]][0]); pt(a + 2, b, LOM[eti[i]][0]); } return; }
  const c = LOM[eti[i]], w = 4.5 + rn(x, y, 10) * 3.5, h = 3.4 + rn(x, y, 11) * 2.4, X = (x + .5) * TP + (rn(x, y, 12) - .5) * 6, Y = y * TP + 6 + rn(x, y, 14) * 2 | 0;
  for (let q = Math.round(X - w + 2); q <= X + w + 1; q++) osc(q, Y + 1, .16);
  for (let k = 0; k <= h; k++) { const v = k / h, a = Math.sqrt(1 - v * v) * w, y1 = Y - k; for (let q = Math.round(X - a); q <= X + a; q++) { const u = (q - X) / w, l = v * .9 - u * .75 + (rn(q, y1, 15) - .5) * .28; if (k < 1 && rn(q, y1, 16) > .6) continue; pt(q, y1, l > .95 ? c[3] : l > .5 ? c[2] : l > .02 ? pal[i][1] : l > -.35 ? c[1] : c[0]); } }
}
const TRG = [["#7fa348", "#93b856", "#6d8f3e", "#a9c96a"], ["#c69b37", "#dcb54c", "#a67f2b", "#efd074"], ["#d6a740", "#eac566", "#b38632", "#f8de8c"], ["#c3c0b6", "#dcdedd", "#b3aea2", "#eceff0"]].map(l => l.map(C));
/* sembrados: parcelas de dos casillas con los surcos hacia un lado u otro, y un borde de tierra donde se acaban */
function siembra(S, i) {
  const x = i % W, y = i / W | 0, c = TRG[eti[i]], g = rn(x >> 1, y >> 1, 21), ver = g > .5, tr = (a, b) => dentro(a, b) && S.ter[b * W + a] === T.TRIGO, L = !tr(x - 1, y), R = !tr(x + 1, y), U = !tr(x, y - 1), B = !tr(x, y + 1), bor = C(["#6c7f3d", "#9a8240", "#9c8040", "#b9b3a6"][eti[i]]);
  for (let b = 0; b < 8; b++) for (let a = 0; a < 8; a++) { const X = x * TP + a, Y = y * TP + b, k = ver ? a : b; { const m = L && a < 3 ? 2.6 - a : R && a > 4 ? a - 4.4 : 0, n = U && b < 3 ? 2.6 - b : B && b > 4 ? b - 4.4 : 0; if (m > 0 && n > 0 && m * m + n * n > 6) continue; } if ((L && a === 0) || (R && a === 7) || (U && b === 0) || (B && b === 7)) { if (rn(X, Y, 23) > .35) pt(X, Y, bor); continue; } if (g > .2 && g < .3 && eti[i] !== 3) { pt(X, Y, k % 2 ? C("#8b6b42") : C("#775833")); continue; } pt(X, Y, k % 3 === 2 ? c[2] : rn(X, Y, 22) > .82 ? c[3] : c[k % 3]); }
}
/* detalles sueltos según la tierra */
function detalle(S, i, t) {
  const x = i % W, y = i / W | 0, X = x * TP, Y = y * TP, e = eti[i], r = rn(x, y, 1), a = X + (rn(x, y, 2) * 6 | 0), b = Y + 1 + (rn(x, y, 3) * 5 | 0), p = (c, u, v, w, h) => rec(C(c), a + u, b + v, w || 1, h || 1);
  if (t === T.TALADO) { for (const [u, v] of [[0, 0], [4, 3], [-2, 5]]) { p("#5b4128", u, v + 1, 2, 1); p("#c79a62", u, v, 2, 1); } }
  else if (t === T.PANTANO) { if (r > .35) { p("#3f6470", -1, 2, 5, 2); p("#4f7884", 0, 2, 3, 1); } p("#8aa562", 4, 0, 1, 3); p("#7d9a5a", 3, 1, 1, 2); if (r > .7) p("#6b4a2f", 4, -1, 1, 1); }
  else if (t === T.DESIERTO) { if (r > .92) { p("#4f7a42", 1, 0, 1, 5); p("#5f8a4a", 0, 1, 1, 2); p("#5f8a4a", 2, 2, 2, 1); p("#6f9a56", 1, 0); } else if (r < .3) { p("#e9c98c", 0, 0, 5, 1); p("#c0935a", 1, 1, 5, 1); } }
  else if (t === T.ARENA) { if (r > .86) p("#f3e8c8", 0, 0, 2, 1); else if (r < .1) { p("#8f8874", 0, 0, 2, 1); p("#6f6a5c", 0, 1, 2, 1); } }
  else if (t === T.NIEVE) { if (r > .75) { p("#ffffff", 0, 0, 4, 1); p("#b9c9d4", 1, 1, 4, 1); } }
  else if (t === T.BASALTO) { if (r > .6) p("#2c2a2f", 0, 1, 3, 1); if (r > .8) p("#5f8f4e", 1, 3); }
  else if (t === T.QUEMADO) { if (r > .4) { p("#1f1a18", 1, 0, 1, 4); p("#1f1a18", 2, 1); } }
  else if (t === T.SECO) { p("#a08750", 0, 0, 1, 3); p("#a08750", 1, 2, 3, 1); p("#a08750", 4, 0, 1, 2); }
  else if (t === T.INUNDADO) { p("#9cb5ae", 0, 1, 4, 1); if (r > .5) p("#7d9a5a", 4, -1, 1, 2); }
  else if (t === T.LAVA) { p("#ffe98a", 0, 1, 2, 1); p("#3a2622", 3, 3, 3, 1); }
  else if (t === T.PASTO) {
    if (e === 3) { if (r > .8) { p("#9fb0a4", 0, 0, 1, 2); p("#9fb0a4", 1, 1); } return; } const os = ["#5b8b3e", "#69893a", "#857a37"][e], cl = ["#a9cd7c", "#b3c873", "#d0c27a"][e];
    if (r > .66) { p(os, 0, 1, 1, 2); p(cl, 1, 0, 1, 2); p(os, 2, 1, 1, 2); } if (r < .2) { p(os, 3, 3); p(os, 5, 3); p(cl, 4, 2); } if (e < 2 && (r > .8 || feb[i] > 2)) { const F = ["#e8a6c0", "#f2efe2", "#ffd76a", "#c9a2ec"]; p(F[r * 97 & 3], 0, 4); p(F[r * 97 & 3], 2, 5); p(F[r * 71 & 3], 4, 0); }
    if (r > .93) { p("#8b8f86", -1, 3, 2, 1); p("#6b6f68", -1, 4, 3, 1); } else if (r > .885 && !S.sobre[i]) { const c = HOJA[e][0]; pt(a + 4, b + 2, c[2]); pt(a + 5, b + 2, c[3]); pt(a + 4, b + 3, c[1]); pt(a + 5, b + 3, c[2]); pt(a + 6, b + 3, c[1]); }
  }
}

/* ---------- un trozo del mapa ---------- */
const sinA = new Set([T.MONTE, T.BOSQUE, T.COLINA, T.TRIGO, T.RIO, T.MAR, T.COSTA]);
function trozo(n) {
  let agA = 0, agD = 0;
  const S = Q.S, tx = n % CW * TR, ty = (n / CW | 0) * TR; c0 = tx * TP; c1 = Math.min(PW, c0 + TR * TP); r0 = ty * TP; r1 = Math.min(PH, r0 + TR * TP); const FOA = C("#d9efee"), HUM = C("#b59f6b"), FON = C("#1d4a66"), aren = G.arena;
  for (let y = r0; y < r1; y++) for (let x = c0, q = y * PW + c0; x < c1; x++, q++) {
    const i = cua[q], A = clase[i], B = clase[i + 1], D = clase[i + W], E = clase[i + W + 1]; let j = i, k = A, tn = tono[q] * 5 >> 8, m = 0; if (ma[q] > 1) agA += q;
    if (A === B && A === D && A === E) { const u = fu[q] > 31, v = fv[q] > 31; j = i + (u ? 1 : 0) + (v ? W : 0); const f = azar[q] > 150 && (u ? 64 - fu[q] : fu[q]) > 18; if (f) j = i + (u ? 0 : 1) + (v ? W : 0); let c = pal[j][tn]; if (A === 0) { const o = Math.min(x, y, PW - 1 - x, PH - 1 - y); if (o < 56) c = mez(FON, c, o / 56); } buf[q] = c; ma[q] = A < 2 ? 2 : 0; if (A < 2) agD += q; continue; }
    const u = fu[q], v = fv[q], wa = (64 - u) * (64 - v), wb = u * (64 - v), wd = (64 - u) * v, we = u * v; let mar = 0; if (A < 2) mar += wa; if (B < 2) mar += wb; if (D < 2) mar += wd; if (E < 2) mar += we;
    /* primero, agua o tierra; después, qué clase gana. Entre dos tierras el límite es una mezcla de puntos, nunca una línea */
    const ag = mar > 2048; let b1 = -1, k1 = 0, b2 = -1, k2 = 0, j2 = 0; for (let z = 0; z < 4; z++) { const c = z === 0 ? A : z === 1 ? B : z === 2 ? D : E, J = z === 0 ? i : z === 1 ? i + 1 : z === 2 ? i + W : i + W + 1; if (c < 2 !== ag) continue; if (z && (c === A && A < 2 === ag || z > 1 && c === B || z > 2 && c === D)) continue; const s = (c === A ? wa : 0) + (c === B ? wb : 0) + (c === D ? wd : 0) + (c === E ? we : 0); if (s > b1) { b2 = b1; k2 = k1; j2 = j; b1 = s; k1 = c; j = J; } else if (s > b2) { b2 = s; k2 = c; j2 = J; } }
    if (b2 > 0 && b2 / (b1 + b2) > .34 && azar[q] < (b2 / (b1 + b2) - .34) * 800) { j = j2; k1 = k2; } k = k1; let c = pal[j][tn];
    if (ag) { m = 2; if (mar < 2300) { c = FOA; m = 3; } else if (mar < 3200 && k === 1) c = G.bajo[tn]; else if (b2 > 0 && k2 < 2) c = G.medio[tn]; } else if (mar > 1500 && k !== T.MONTE) c = mar > 1880 ? HUM : aren[tn]; buf[q] = c; ma[q] = m; if (m > 1) agD += q;
  }
  for (let y = Math.max(0, ty - 1); y <= Math.min(H - 1, ty + TR); y++) for (let x = Math.max(0, tx - 1); x <= Math.min(W - 1, tx + TR); x++) arb[y * W + x] = ori[y * W + x] = null;
  if (agA !== agD) colaF.add(n);
  const x0 = Math.max(0, tx - 1), x1 = Math.min(W - 1, tx + TR), y0 = Math.max(0, ty - 1), y1 = Math.min(H - 1, ty + TR);
  for (let p = 0; p < 2; p++) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (S.ter[y * W + x] === T.RIO) rio(S, x, y, p);
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const i = y * W + x, t = S.ter[i]; if (t === T.TRIGO) siembra(S, i); else if (!sinA.has(t)) detalle(S, i, t); }
  for (let p = 0; p < 2; p++) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (S.sobre[y * W + x]) camino(S, x, y, p);
  /* de atrás hacia adelante, con tres filas más abajo por lo alto que llegan las cumbres */
  for (let y = y0; y <= Math.min(H - 1, ty + TR + 2); y++) for (let x = Math.max(0, tx - 2); x <= Math.min(W - 1, tx + TR + 1); x++) { const i = y * W + x, t = S.ter[i]; if (S.sobre[i] || nudo.has(i)) continue; if (t === T.MONTE) monte(S, i); else if (claro.has(i)) continue; else if (t === T.COLINA) loma(i); else if (t === T.BOSQUE) bosque(i); }
  caja[0] = Math.min(caja[0], c0); caja[1] = Math.min(caja[1], r0); caja[2] = Math.max(caja[2], c1); caja[3] = Math.max(caja[3], r1);
}
/* copia al lienzo de una sola vez todo lo pintado: hacerlo por partes es lo más lento de todo */
let caja = [PW, PH, 0, 0];
function copia() { const [a, b, c, d] = caja; if (c > a) gt.putImageData(img, 0, 0, a, b, c - a, d - b); caja = [PW, PH, 0, 0]; }

/* ---------- qué cambió ---------- */
let cola = new Set(), nuevo = true;
function reinicia() { nuevo = true; due.fill(-9); for (const k in tinte) delete tinte[k]; colaF.clear(); firma.fill(-1); cola.clear(); }
const ferB = f => f < 5 ? 1 : f > 25 ? 3 : f >= 18 ? 2 : 0;
function revisa(e) {
  const S = Q.S; eti = e; nudo = new Set(S.pueblos.map(p => p.y * W + p.x)); if (S.P && raiz.QCB) for (const b of raiz.QCB.todas()) nudo.add(b.y * W + b.x); claro = new Set(); if (S.P && raiz.QCB && raiz.QCP) for (const b of raiz.QCB.todas()) for (const i of raiz.QCP.casillas(b)) claro.add(i); let mont = nuevo; const cam = [];
  for (let i = 0; i < W * H; i++) { const f = S.fert && S.ter[i] === T.PASTO ? ferB(S.fert[i]) : 0, z = S.ter[i] | S.sobre[i] << 6 | e[i] << 10 | f << 13 | (nudo.has(i) ? 1 << 16 : 0) | (claro.has(i) ? 1 << 17 : 0); if (z === firma[i]) continue; if (firma[i] < 0 || (firma[i] & 63) !== S.ter[i]) mont = mont || S.ter[i] === T.MONTE || (firma[i] & 63) === T.MONTE; firma[i] = z; feb[i] = f; cam.push(i); }
  if (!cam.length) return; for (const i of cam) { const x = i % W, y = i / W | 0; for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) if (dentro(x + a, y + b)) { const j = (y + b) * W + x + a; if (!a && !b || S.ter[j] === T.RIO) { let t = S.ter[j]; if (t === T.RIO) t = tierraDe(S, j); if (t === T.TRIGO) t = T.PASTO; clase[j] = t; pal[j] = suelo5(t, e[j], feb[j]); } }
    if (!nuevo) for (const [a, b] of [[-2, -3], [2, -3], [-2, 0], [2, 0], [-2, 2], [2, 2]]) { const X = Math.max(0, Math.min(W - 1, x + a)), Y = Math.max(0, Math.min(H - 1, y + b)); cola.add((Y / TR | 0) * CW + (X / TR | 0)); } }
  if (mont) { let cur = 1; for (let i = 0; i < W * H; i++) hondo[i] = S.ter[i] === T.MONTE ? 1 : 0; for (; cur < 4; cur++) { const l = []; for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x; if (hondo[i] === cur && hondo[i - 1] >= cur && hondo[i + 1] >= cur && hondo[i - W] >= cur && hondo[i + W] >= cur) l.push(i); } l.forEach(i => hondo[i] = cur + 1); } }
  if (nuevo) { nuevo = false; cola.clear(); for (let n = 0; n < CW * CH; n++) trozo(n); copia(); }
}
/* repinta lo pendiente que se está mirando, con un tope por cuadro para no pegar tirones. Lo que no se ve espera hasta que se mire */
function avanza(vx, vy, vw, vh) {
  if (!cola.size) return; const ini = performance.now(); for (const n of [...cola]) { const x = n % CW * TR * TP, y = (n / CW | 0) * TR * TP; if (x > vx + vw || x + TR * TP < vx || y > vy + vh || y + TR * TP < vy) continue; cola.delete(n); trozo(n); if (performance.now() - ini > 14) break; }
  copia(); if (colaF.size) linde(k => tinte[k]);
}

/* ---------- fronteras: siguen la misma forma del suelo, y no se dibujan sobre el mar ---------- */
/* solo rehace los trozos donde cambió de quién es la tierra, o hasta dónde llega el agua */
const due = new Int16Array(W * H), tinte = {}, colaF = new Set();
function fronteras(de, color) {
  for (let i = 0; i < W * H; i++) { const k = de(i); let c = false; if (k >= 0 && tinte[k] !== color(k)) { for (const z in tinte) if (+z === k) c = true; tinte[k] = color(k); if (c) { for (let n = 0; n < CW * CH; n++) colaF.add(n); } } if (k === due[i]) continue; due[i] = k; const x = i % W, y = i / W | 0; for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) colaF.add((Math.max(0, Math.min(H - 1, y + b)) / TR | 0) * CW + (Math.max(0, Math.min(W - 1, x + a)) / TR | 0)); }
  linde(color);
}
function linde(color) {
  if (!colaF.size) return; const pc = {}, col = k => pc[k] || (pc[k] = (() => { const n = parseInt(color(k).slice(1), 16), c = (n & 255) << 16 | (n >> 8 & 255) << 8 | n >> 16; return a => (a << 24 | c) >>> 0; })());
  for (const n of colaF) { const X0 = n % CW * TR * TP, Y0 = (n / CW | 0) * TR * TP, X1 = Math.min(PW, X0 + TR * TP), Y1 = Math.min(PH, Y0 + TR * TP); for (let y = Y0; y < Y1; y++) for (let q = y * PW + X0; q < y * PW + X1; q++) { buq[q] = 0; if (ma[q] > 1) continue; const i = cua[q], A = due[i], B = due[i + 1], D = due[i + W], E = due[i + W + 1]; if (A === B && A === D && A === E) { if (A >= 0) buq[q] = col(A)(26); continue; }
    const u = fu[q], v = fv[q], w = [(64 - u) * (64 - v), u * (64 - v), (64 - u) * v, u * v], c = [A, B, D, E]; let t = 0, b = 0, k = -1; for (let z = 0; z < 4; z++) { const J = z === 0 ? i : z === 1 ? i + 1 : z === 2 ? i + W : i + W + 1; if (clase[J] < 2) w[z] = 0; t += w[z]; } for (let z = 0; z < 4; z++) { let s = 0; for (let y = 0; y < 4; y++) if (c[y] === c[z]) s += w[y]; if (s > b) { b = s; k = c[z]; } }
    if (k < 0 || !t) continue; const p = b / t; buq[q] = col(k)(p < .585 ? 215 : p < .7 ? 105 : p < .84 ? 56 : 30); }
    gf.putImageData(imf, 0, 0, X0, Y0, X1 - X0, Y1 - Y0); } colaF.clear();
}
/* por dónde entra y sale la ola en una casilla: cada punto de la orilla con su lado de mar */
function orilla(i) {
  if (ori[i]) return ori[i]; const l = [], X = i % W * TP, Y = (i / W | 0) * TP, m = (x, y) => x < 0 || y < 0 || x >= PW || y >= PH ? 2 : ma[y * PW + x]; for (let b = 0; b < TP; b++) for (let a = b & 1; a < TP; a += 2) { const x = X + a, y = Y + b; if (m(x, y) !== 3) continue; const dx = m(x - 2, y) === 2 ? -1 : m(x + 2, y) === 2 ? 1 : 0, dy = m(x, y - 2) === 2 ? -1 : m(x, y + 2) === 2 ? 1 : 0; if (dx || dy) l.push([x + dx * 2, y + dy * 2, (x >> 3) + (y >> 3)]); } return ori[i] = l;
}
raiz.QTE = { orilla, iniciar, reinicia, revisa, avanza, fronteras, arboles, marca: (x, y) => x < 0 || y < 0 || x >= PW || y >= PH ? 2 : ma[(y | 0) * PW + (x | 0)] };
})(window);
