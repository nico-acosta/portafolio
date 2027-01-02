/* Quinto Reino: cuando un ejército ataca un pueblo (0.71.0, pedido de Nicolás). Solo dibuja: mira S.ejercitos y nunca cambia la partida ni usa su azar.
   Un ataque típico dura 6 días (6 segundos a 2.0x) y uno de cada cuatro 3 días o menos, así que la batalla va en segundos reales, no en días: parte al tiro, cada carrera al muro
   dura unos 2 segundos y el final se queda unos 4 segundos en pantalla aunque los días sigan. Si el juego está en pausa, se congela.
   BT: una batalla por pueblo y atacante. a es el lado por donde llegan, R el radio del muro, d la distancia hacia afuera y l el corrimiento a lo largo del muro. */
(function (raiz) {
"use strict";
const Q = raiz.QR, MI = raiz.QMI, TP = 8, FIN = 4.2, LL = 1.2, VU = 5;
const lim = (v, a, b) => v < a ? a : v > b ? b : v, mz = (a, b, t) => a + (b - a) * t, su = t => t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t), az = (a, b) => { const n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return n - Math.floor(n); };
const SP = {
  bcae: ["......", ".CCCh.", "nnCCss"], bescala: ["m.m", "mmm", "m.m", "m.m", "mmm", "m.m", "m.m", "mmm", "m.m", "m.m", "mmm", "m.m"], bariete: ["..ttttttt..", ".tTtTtTtTt.", ".m.......m.", "ppppppppphh", "PPPPPPPPPGG", ".m.......m.", ".kk.....kk."],
  bpuerta: ["..ggggg..", ".ghhhhhg.", "gGmmMmmGg", "gGmMMMmGg", "gGmmMmmGg", "gGhhhhhGg", "gGmmMmmGg", "gGmmMmmGg"], brota: ["..ggg.g..", ".gh..hhg.", "gGnnnnnGg", "gGnnnnnGg", "gGmnnnnGg", "gGmnnnnGg", "gGmMnnmGg", "gGmmnmmGg"], bempa: ["m.m.m.m.m", "mMmMmMmMm", "mMmMmMmMm", "mhhhhhhhm", "mMmMmMmMm", "mMmMmMmMm"], bemparota: ["m.......m", "mM.....Mm", "mM......m", "mM.....Mm", "mMm...M.m", "mMmM.mmMm"],
  bvalla: ["m..m..m..m", ".mm.mm.mm.", "m..m..m..m", "kTTTTTTTTk"], bescombro: ["..g...", ".gGh.g", "gGgGgG"]
};
let BT = new Map(), de = null, rel = 0, ms0 = 0, fe0 = -1, lle = new Map(), antes = new Map(), pon = null;
const color = k => MI.color(k), seco = (x, y) => { const q = Q.idx(lim(x / TP | 0, 0, Q.W - 1), lim(y / TP | 0, 0, Q.H - 1)), t = Q.S.ter[q]; return t > 1 && t !== Q.T.RIO; };
const radioP = s => s.muro ? s.mr || 18 : Math.max(14, raiz.QZ.radio(s) + 2), en = (B, l, d) => { const r = B.R + d, a = B.a + l / Math.max(20, B.R + d * .6); return [B.x + Math.cos(a) * r * 1.18, B.y + Math.sin(a) * r * .84]; };
/* por dónde atacan: el lado por el que vienen, corrido si ahí hay agua, y un poco hacia el frente para que se vea */
function lado(B, w) { let m = null; const S = Q.S, ot = S.pueblos.filter(o => o.id !== B.s && !o.ruina && Math.hypot(o.x - B.x / TP, o.y - B.y / TP) < 22).map(o => [(o.x + .5) * TP, (o.y + .5) * TP, radioP(o) + 3]); if (B.s >= 0 && S.P) for (const b of raiz.QCB.todas()) ot.push([(b.x + .5) * TP, (b.y + .5) * TP, raiz.QCP.radio(b) + 5]); for (let k = 0; k < 15; k++) { const o = (k + 1 >> 1) * .22 * (k & 1 ? 1 : -1), a = w + o; B.a = a; let n = 0; for (const d of [3, 9, 16, 24, 34]) for (const l of [-24, -9, 9, 24]) { const p = en(B, l, d); if (!seco(p[0], p[1]) || ot.some(o => Math.hypot((o[0] - p[0]) / 1.18, (o[1] - p[1]) / .84) < o[2])) n++; } const v = n * .28 + Math.abs(o) * .5 + (Math.sin(a) < -.5 ? .5 : 0); if (!m || v < m[0]) m = [v, a]; } return m[1]; }
const rumbo = (x, y, X, Y) => Math.atan2((y - Y) / .84, (x - X) / 1.18);
function nueva(e, s, b) {
  const S = Q.S, B = { k: e.k, e: e.id, s: s ? s.id : -1, k0: s ? s.k : S.P.reino != null ? S.P.reino : -1, x: ((s || b).x + .5) * TP, y: ((s || b).y + .5) * TP, R: s ? radioP(s) : raiz.QCP.radio(b) + .5, mu: s ? s.muro || 0 : b.ed && b.ed.muralla ? 2 : 0, ini: rel, h: e.h, h0: Math.max(e.h, e.h0 || 0), g: s ? s.gar : 20, g0: s ? Math.max(1, s.gar) : 20, f: 0 }, c = S.pueblos[S.reinos[e.k].cap];
  const w = lle.has(e.id) ? lle.get(e.id) : c && c !== s ? rumbo(c.x, c.y, (s || b).x, (s || b).y) : 1; B.a = lado(B, w); lle.set(e.id, B.a); return B;
}
function acaba(B, f) { B.f = f; B.fi = rel; const p = en(B, 0, 8); if (f !== "paz") MI.queda({ x: p[0] / TP - .5, y: p[1] / TP - .5 }, B.k); }
/* compara con lo último que vio y anota qué batalla empieza, sigue o termina */
function mira(ms, alfa) {
  const S = Q.S, fe = S.dia + alfa; if (de !== S || fe < fe0 - 2) { de = S; BT = new Map(); lle = new Map(); antes = new Map(); } const dt = lim(ms - ms0, 0, 200) / 1000; if (fe !== fe0) rel += dt; ms0 = ms; fe0 = fe; if (S.tuto) return;
  const hay = new Set(), ah = new Map();
  for (const e of S.ejercitos) {
    ah.set(e.id, { v: e.vuelve, h: e.h, b: e.base });
    if (e.sitio && !e.vuelve && S.pueblos[e.d]) { const s = S.pueblos[e.d], id = s.id + ":" + e.k; let B = BT.get(id); if (!B || B.f) { B = nueva(e, s); if (!antes.has(e.id)) B.ini = rel - 3; BT.set(id, B); } hay.add(id); B.h = e.h; B.g = s.gar; B.g0 = Math.max(B.g0, s.gar); B.mu = s.muro || 0; B.R = radioP(s); }
    else { const a = antes.get(e.id), b = S.P && S.P.base; if (e.base && e.vuelve && a && !a.v && b) { const B = nueva(e, null, b); B.g = 12; B.pr = e.h < a.h * .6 ? "bien" : "mal"; BT.set("b:" + e.k, B); } }
  }
  for (const [id, B] of BT) { if (B.pr && !B.f && rel - B.ini > LL + 3.1) acaba(B, B.pr); if (!B.pr && !B.f && !hay.has(id)) { const s = S.pueblos[B.s], k = S.reinos[B.k]; acaba(B, s.k === B.k ? "mal" : k.vivo && k.guerra[s.k] || B.h < B.h0 * .45 ? "bien" : "paz"); } if (B.f && rel - B.fi > FIN) BT.delete(id); }
  antes = ah; if (lle.size > 60) for (const i of lle.keys()) if (!ah.has(i)) lle.delete(i);
}
const de_ = s => { for (const B of BT.values()) if (B.s === s.id) return B; return null; }, viva = s => { const B = de_(s); return !!B && B.f !== "paz"; };
/* quién se ve que manda: la bandera cambia cuando entran, no antes */
const dueno = s => { const B = de_(s); return B && B.f === "mal" && rel - B.fi < FIN * .5 && Q.S.reinos[B.k0] ? B.k0 : s.k; };
const dano = B => B.f === "mal" ? 1 : lim(1 - (B.g - 1) / Math.max(1, B.g0 - 1), 0, 1);
/* los trozos de muro que faltan en el lado del ataque. 2: ahí va la puerta */
function roto(s, a, k) { const B = de_(s); if (!B) return 0; let d = Math.abs(a - B.a) % 6.2832; if (d > 3.1416) d = 6.2832 - d; if (d * B.R < 5.5) return 2; return d * B.R < 32 && az(k, s.id) < dano(B) * .72 ? 1 : 0; }
const calla = c => { for (const B of BT.values()) if (Math.abs((c.x + .5) * TP - B.x) < 6 && Math.abs((c.y + .5) * TP - B.y) < 6) return true; return false; };
/* un ejército que va o vuelve no camina sobre las casas: se ve junto al muro. null: lo dibuja la batalla */
function afuera(e, x, y) {
  const S = Q.S; if (S.tuto || e.junta > 0) return [x, y]; for (const B of BT.values()) if (B.e === e.id) { if (!B.f || rel - B.fi < FIN * .62) return null; } if (e.sitio) return null;
  const b = S.P && S.P.base, l = e.base ? b && [b, raiz.QCP.radio(b) + 4] : null, c = l || (() => { let m = null; for (const s of S.pueblos) { if (s.ruina || !(s.id === e.d && !e.vuelve || lle.has(e.id) && e.vuelve && s.id === e.d)) continue; m = [s, radioP(s)]; } return m; })(); if (!c) return [x, y];
  const X = (c[0].x + .5) * TP, Y = (c[0].y + .5) * TP, r = Math.hypot((x - X) / 1.18, (y - Y) / .84), R = c[1] + 32; if (r >= R) return [x, y]; if (!lle.has(e.id)) lle.set(e.id, rumbo(x, y, X, Y)); const a = r > R * .7 && !e.vuelve ? rumbo(x, y, X, Y) : lle.get(e.id); return [X + Math.cos(a) * R * 1.18, Y + Math.sin(a) * R * .84];
}
/* ---------- piezas ---------- */
function flecha(g, x0, y0, x1, y1, u, al, fu) { if (u <= 0 || u >= 1) return; const f = t => [mz(x0, x1, t), mz(y0, y1, t) - Math.sin(t * 3.1416) * al], a = f(u), b = f(Math.max(0, u - .07)), dx = a[0] - b[0], dy = a[1] - b[1], n = Math.hypot(dx, dy) || 1; for (let k = 0; k < 4; k++) { g.fillStyle = k ? "#2a2433" : fu ? "#ffb13d" : "#f3f6fa"; g.fillRect(Math.round(a[0] - dx / n * k), Math.round(a[1] - dy / n * k), 1, 1); } if (fu) { g.fillStyle = "rgba(255,150,50,.5)"; g.fillRect(Math.round(a[0]) - 1, Math.round(a[1]) - 1, 2, 2); } }
function polvo(g, x, y, u, n, c) { if (u < 0 || u > 1) return; g.fillStyle = "rgba(" + (c || "216,204,178") + "," + (.7 * (1 - u)).toFixed(2) + ")"; for (let k = 0; k < n; k++) { const a = k * 2.4, r = (2 + az(k, 3) * 8) * (.3 + u), t = k % 3 ? 2 : 3; g.fillRect(Math.round(x + Math.cos(a) * r), Math.round(y - 2 - u * 6 + Math.sin(a) * r * .6), t, t); } }
function astillas(g, x, y, u, n, c) { if (u < 0 || u > 1) return; for (let k = 0; k < n; k++) { const a = az(k, 7) * 6.283, v = 8 + az(k, 9) * 14; g.fillStyle = c[k % c.length]; g.fillRect(Math.round(x + Math.cos(a) * v * u), Math.round(y - 4 + Math.sin(a) * v * .5 * u - Math.sin(u * 3.1416) * (7 + k % 4 * 2)), 2, 1 + (k & 1)); } }
function chispa(g, x, y, T, k) { const f = (T * 7 + k * 1.7) % 3; if (f > 1) return; g.fillStyle = "#fff3a8"; g.fillRect(Math.round(x), Math.round(y - 4), 2, 1); g.fillRect(Math.round(x + (f * 4 - 2)), Math.round(y - 6 - f * 2), 1, 1); g.fillStyle = "#f3f6fa"; g.fillRect(Math.round(x - 1), Math.round(y - 5), 1, 1); }
function humo(g, x, y, T, n, c, z) { for (let k = 0; k < n; k++) { const f = (T * .22 + k / n) % 1, r = (3 + f * 7) * z; g.fillStyle = "rgba(" + c + "," + (.42 * (1 - f)).toFixed(3) + ")"; g.fillRect(Math.round(x + f * 16 * z + Math.sin(f * 7 + k) * 3 - r / 2), Math.round(y - f * 52 * z - r / 2), Math.round(r), Math.round(r)); } }
/* ---------- una batalla completa ---------- */
function pinta(g, B, F, quieto, z) {
  const S = Q.S, T = quieto ? LL + 2.6 : rel - B.ini, tf = B.f ? rel - B.fi : 0, uf = B.f ? quieto ? .8 : lim(tf / FIN, 0, 1) : 0, cA = color(B.k), cD = B.k0 < 0 ? "#e9b94f" : color(B.k0), P = [], p = (y, f) => P.push([y, f]), D = dano(B), iz = Math.cos(B.a) > 0, mu = B.mu > 0, rk = S.reinos[B.k], s = S.pueblos[B.s], sabe = i => raiz.QCI && rk && raiz.QCI.reinoSabe(rk, i);
  const so = (n, c, x, y, inv) => { if (seco(x, y)) p(y, () => pon(n, c, x, y, inv)); }, ej = S.ejercitos.find(e => e.id === B.e), paso = (k, v) => quieto ? 0 : Math.floor(T * (v || 7) + k) & 1, sale = B.f && uf > .78 ? 1 - (uf - .78) / .22 : 1;
  const N0 = lim(Math.round(B.h0 / 3.2), 8, 30), n = B.f === "bien" ? Math.max(4, Math.round(N0 * .55)) : Math.max(5, Math.ceil(N0 * lim(B.h / B.h0, 0, 1))), nf = Math.round(N0 * .6), na = N0 - nf, mal = ej && ej.eq < .3, lleg = su(T / LL);
  let meta = null; if (B.f && B.f !== "mal") { if (ej) { const al = S.dia === Math.floor(fe0) ? fe0 - S.dia : 1, q = afueraD(ej, ((ej.px + (ej.x - ej.px) * al) + .5) * TP, ((ej.py + (ej.y - ej.py) * al) + .5) * TP, B); meta = q; } else meta = en(B, 0, 80); }
  /* campamento detrás y quien manda, a caballo */
  const nt = Math.min(5, 2 + (B.h0 / 22 | 0)), mo = su((T - .5) / .5); if (mo > 0) for (let k = 0; k < nt; k++) { const q = en(B, (k - (nt - 1) / 2) * 17, 45 + (k & 1) * 6); if (seco(q[0], q[1])) p(q[1], () => { g.globalAlpha = mo * sale; pon("mtienda", cA, q[0], q[1] + 2); g.globalAlpha = 1; }); }
  { const q = en(B, 26, 40); if (seco(q[0], q[1]) && !B.f) p(q[1] + 1, () => MI.pendon(g, B.k, q[0], q[1], F, 15)); }
  /* la puerta: cerrada mientras aguanta */
  const pu = en(B, 0, 0), gol = (T * .8) % 1, ar = mu && B.h0 > 18 && T > LL; if (mu) p(pu[1] + 1, () => { const r = B.f === "mal", t = B.mu > 1; pon(r ? t ? "brota" : "bemparota" : t ? "bpuerta" : "bempa", "", pu[0] + (ar && !B.f && gol > .24 && gol < .34 ? iz ? -1 : 1 : 0), pu[1] + 1); if (D > .45 && !r) { g.fillStyle = "#1a1720"; g.fillRect(Math.round(pu[0]) - 1, Math.round(pu[1]) - 4, 1, 3); g.fillRect(Math.round(pu[0]), Math.round(pu[1]) - 2, 1, 2); } });
  else for (let k = -1; k < 2; k++) { const q = en(B, k * 12, 0); if (B.f === "mal" && k === 0) continue; so(k ? "bvalla" : "mcarro", "", q[0], q[1] + 1); }
  if (mu) for (let k = 0; k < Math.round(D * 6); k++) { const q = en(B, (az(k, 21) - .5) * 52, 2 + az(k, 22) * 3); so("bescombro", "", q[0], q[1] + 1); }
  /* el ariete golpea la puerta todo el tiempo */
  if (ar && !B.f) { const d = mz(30, 8, su((T - LL) / 1.1)) + (T > LL + 1.1 ? gol < .25 ? -gol * 18 : gol < .6 ? -4.5 + (gol - .25) * 13 : 0 : 0), q = en(B, 0, d); if (seco(q[0], q[1])) p(q[1] + 2, () => { pon("bariete", "", q[0], q[1] + 2, iz); for (const k of [-1, 1]) pon((k > 0 ? "mescudo" : "mleva") + paso(k, 4), cA, q[0] + k * 3, q[1] + (k > 0 ? 5 : -2), iz); }); if (T > LL + 1.1) p(pu[1] + 9, () => { polvo(g, pu[0], pu[1], (gol - .22) / .5, 7); astillas(g, pu[0], pu[1], (gol - .22) / .4, 5, ["#7a5230", "#54361f"]); }); }
  /* el grupo de asalto: dos mitades que se turnan para correr al muro con escaleras */
  const fila = Math.max(2, Math.ceil(nf / 4)), fondo = [];
  const caido = (x, y, k) => { if (seco(x, y)) p(y - 2, () => { g.globalAlpha = sale; pon("bcae", cA, x, y, k & 1); g.globalAlpha = 1; }); };
  for (let k = 0; k < N0; k++) {
    if (k >= nf ? k - nf >= Math.ceil(na * n / N0) : k >= Math.ceil(nf * n / N0)) { if (k < nf + 4) { const q = en(B, (az(k, 31) - .5) * 56, 5 + az(k, 32) * 13); caido(q[0], q[1], k); } continue; }
    const arq = k >= nf, i = arq ? k - nf : k, L = arq ? 0 : k & 1 ? 1 : -1, j = arq ? i : i >> 1, co = arq ? i % Math.ceil(na / 2) - (Math.ceil(na / 2) - 1) / 2 : j % fila, fi = arq ? Math.floor(i / Math.ceil(na / 2)) : Math.floor(j / fila), l0 = arq ? co * 6.5 + fi * 3 : L * (9 + co * 5.5), d0 = arq ? 27 + fi * 6 : 14 + fi * 5, tipo = mal && k % 2 ? "mleva" : arq ? "marco" : fi ? "mescudo" : "mlanza"; let d = d0, l = l0, dy = 0, cae = 0, mov = 0, pel = 0;
    const c = ((T - LL) / VU + (L > 0 ? .5 : 0) + .1) % 1, v = Math.floor((T - LL) / VU + (L > 0 ? .5 : 0) + .1);
    if (!B.f && !arq && T > LL) {
      const r = co * .012 + fi * .03, x = c - r; if (x > .1 && x < .32) { d = mz(d0, 2.5 + fi * 3.5, (x - .1) / .22); mov = 1; dy = -Math.abs(Math.sin(x * 90 + k)) * 1.3; } else if (x >= .32 && x < .74) { d = 2.5 + fi * 3.5; pel = 1; const sube = mu && fi === 0 && (co === 1 || co === 2 && fila > 3); if (sube) { const h = lim((x - .36) / .16, 0, 1); dy = -h * 9 + (h === 1 ? Math.sin(T * 9 + k) * .7 : 0); l = L * (9 + 5.5 * (co === 1 ? 1 : 2.4)); if (co === 1 + v % 2 && x > .58) { const t = lim((x - .58) / .07, 0, 1); dy = mz(-9, 0, t * t); d += t * 5; if (t === 1) cae = 1; } } else l += Math.sin(T * 6 + k * 2) * 1.2; } else if (x >= .74 && x < .96) { const t = (x - .74) / .22; if (fi === 0 && co === 1 + v % 2 && mu) cae = x < .9 ? 1 : 0; d = cae ? 7.5 : mz(2.5 + fi * 3.5, d0, t); mov = -1; }
    }
    let [x, y] = en(B, l, d), inv = mov < 0 ? !iz : iz, a = 1;
    if (lleg < 1 && !B.f) { const q = en(B, (k % 6 - 2.5) * 6, 26 + (k / 6 | 0) * 5); x = mz(q[0], x, lleg); y = mz(q[1], y, lleg); mov = 1; }
    if (B.f === "mal") { const r = lim((uf - .1 - (k % 9) * .018) / .5, 0, 1), m = .3, an = B.a + (az(k, 41) - .5) * 4.4, rr = B.R * (.25 + az(k, 42) * .55), q = [B.x + Math.cos(an) * rr * 1.18, B.y + Math.sin(an) * rr * .84]; if (r < m) { const t = r / m; x = mz(x, pu[0] + (k % 3 - 1) * 2, t); y = mz(y, pu[1] + 3, t); } else { const t = (r - m) / (1 - m); x = mz(pu[0] + (k % 3 - 1) * 2, q[0], t); y = mz(pu[1] + 3, q[1], t); } mov = r > 0 && r < 1 ? 1 : 0; if (r === 1) y -= Math.abs(Math.sin(T * 7 + k)) * 3; a = sale; }
    else if (B.f) { const r = lim((uf - (B.f === "bien" ? az(k, 51) * .1 : 0)) / .62, 0, 1), t = su(r), jx = B.f === "bien" ? Math.sin(T * 5 + k * 2.3) * 5 * r : 0; x = mz(x, meta[0] + (k % 6 - 2.5) * (B.f === "bien" ? 8 : 5) + jx, t); y = mz(y, meta[1] + ((k / 6 | 0) - 1.5) * 5, t); { const e = Math.hypot((x - B.x) / 1.18, (y - B.y) / .84), m = B.R + 7; if (e < m && t > .02) { x = B.x + (x - B.x) * m / (e || 1); y = B.y + (y - B.y) * m / (e || 1); } } mov = -1; inv = meta[0] < B.x ? true : false; a = uf > .62 ? lim(1 - (uf - .62) / .12, 0, 1) : 1; }
    if (a <= 0 || !seco(x, y)) continue; if (cae) { caido(x, y, k); continue; }
    p(y, () => { g.globalAlpha = a; pon(tipo + (mov ? paso(k, 9) : pel ? paso(k, 5) : 0), cA, x, y + dy, inv); g.globalAlpha = 1; if (pel && !quieto && k % 3 === 0) chispa(g, x + (iz ? -3 : 3), y + dy, T, k); if (mov > 0 && !arq && k % 2 === 0) { g.fillStyle = "rgba(216,204,178,.4)"; g.fillRect(Math.round(x + (iz ? 3 : -4)), Math.round(y + 2), 2, 1); } });
    if (arq) fondo.push([x, y]);
  }
  /* escaleras: se cargan entre varios y después quedan apoyadas */
  if (mu && !B.f && T > LL) for (const L of [-1, 1]) { const c = ((T - LL) / VU + (L > 0 ? .5 : 0) + .1) % 1; for (const e of fila > 3 ? [1, 2.4] : [1]) { const l = L * (9 + 5.5 * e), car = c < .34 || c > .76, d = c < .1 ? 14 : c < .32 ? mz(14, 3, (c - .1) / .22) : c < .76 ? 2 : c < .97 ? mz(3, 14, (c - .76) / .2) : 14, q = en(B, l, d); if (!seco(q[0], q[1])) continue; p(q[1] - .5, () => { if (car) { g.fillStyle = "#54361f"; g.fillRect(Math.round(q[0]) - 6, Math.round(q[1]) - 4, 12, 1); g.fillStyle = "#a8743f"; g.fillRect(Math.round(q[0]) - 6, Math.round(q[1]) - 6, 12, 1); for (let i = -5; i < 6; i += 3) g.fillRect(Math.round(q[0]) + i, Math.round(q[1]) - 5, 1, 1); } else pon("bescala", "", q[0], q[1] + 1); }); } }
  /* quienes defienden: sobre el muro, o detrás de las carretas si no hay */
  const nd = B.f === "mal" ? 0 : B.f ? 9 : lim(Math.ceil(B.g / B.g0 * 9), 1, 9), ayu = S.P && S.P.sol && S.P.sol.l.some(c => c.d === B.s && c.f === "esta"); const gd = [];
  for (let k = 0; k < nd; k++) { const o = (k + 1 >> 1) * (k & 1 ? 1 : -1), q = en(B, o * 7 + (o ? 0 : 1), mu ? -2 : -7), fe = B.f === "bien" ? -Math.abs(Math.sin(T * 8 + k)) * 4 : 0, Y = q[1] - (mu ? 4 : 0); gd.push([q[0], Y]); p(q[1] + (mu ? -1.5 : 0), () => { if (B.f === "bien" && k > 4) { const X = Math.round(q[0]), y = Math.round(Y + fe); g.fillStyle = ["#b8452f", "#4a6fa5", "#e2b04a", "#6d8f3c"][k & 3]; g.fillRect(X, y - 2, 2, 3); g.fillStyle = "#e8b98d"; g.fillRect(X, y - 4, 2, 2); g.fillRect(X - 1, y - 5, 1, 2); g.fillRect(X + 2, y - 5, 1, 2); } else pon((k & 1 ? "marco" : "mlanza") + (B.f ? 0 : paso(k, 3)), cD, q[0], Y + fe, !iz); }); }
  if (ayu && !B.f) { const q = en(B, 20, mu ? -4 : -10); p(q[1], () => MI.pendon(g, S.P.reino, q[0], q[1] - 2, F, 14)); }
  /* máquinas de asedio, si ese reino sabe hacerlas */
  if (!B.f && sabe("trabuquete")) { const q = en(B, -38, 36), t = (T / 2.6) % 1, v = Math.floor(T / 2.6), m = en(B, (az(v, 61) - .5) * 44, 0); so("catapulta", "", q[0], q[1], iz); if (!quieto && T > LL && seco(q[0], q[1])) p(9999, () => { const u = t / .36; if (u < 1) { g.fillStyle = "#3a3640"; g.fillRect(Math.round(mz(q[0], m[0], u)), Math.round(mz(q[1] - 6, m[1] - 3, u) - Math.sin(u * 3.1416) * 26), 3, 3); g.fillStyle = "#8b8f96"; g.fillRect(Math.round(mz(q[0], m[0], u)), Math.round(mz(q[1] - 6, m[1] - 3, u) - Math.sin(u * 3.1416) * 26), 2, 1); } else { polvo(g, m[0], m[1], (t - .36) / .3, 12); astillas(g, m[0], m[1], (t - .36) / .25, 8, ["#8b8f96", "#c9ccd1", "#5f646e"]); } }); }
  if (!B.f && sabe("torreA")) { const q = en(B, 34, mz(30, 7, su((T - LL) / 2))); so("torreA", "", q[0], q[1] + 1); }
  /* flechas por tandas, de los dos lados */
  if (!quieto && !B.f && T > LL * .8) p(9998, () => {
    const pa = (T % 1.7) / .62, v = Math.floor(T / 1.7), fu = B.g / B.g0 < .45; fondo.forEach((q, k) => { const m = en(B, (az(k + v * 9, 71) - .5) * 44, -5 - az(k, v) * B.R * .35); flecha(g, q[0], q[1] - 5, m[0], m[1] - 2, pa - k * .035, 17, fu && k % 2 === 0); });
    const pd = ((T + .8) % 1.4) / .5, w = Math.floor((T + .8) / 1.4); gd.forEach((q, k) => { const m = en(B, (az(k + w * 7, 81) - .5) * 46, 12 + az(k, w + 3) * 18); flecha(g, q[0], q[1] - 4, m[0], m[1], pd - k * .05, 9); if (pd > 1 + k * .05 && seco(m[0], m[1])) { g.fillStyle = "#2a2433"; g.fillRect(Math.round(m[0]), Math.round(m[1]) - 2, 1, 3); g.fillStyle = "#f3ead6"; g.fillRect(Math.round(m[0]), Math.round(m[1]) - 3, 1, 1); } });
  });
  /* el final: revienta la puerta y sube la bandera nueva, o los de adentro celebran */
  if (B.f === "mal") { p(9997, () => { astillas(g, pu[0], pu[1], uf / .2, 16, ["#7a5230", "#54361f", "#a8743f", "#8b8f96"]); polvo(g, pu[0], pu[1], uf / .3, 14); if (uf > .5 && B.s >= 0) { const t = su((uf - .5) / .16); g.globalAlpha = sale; MI.pendon(g, B.k, B.x - 3, B.y + 2, F, Math.round(mz(16, 36, t))); g.globalAlpha = 1; } }); }
  if (B.f === "bien") { const q = en(B, 0, -3); p(q[1] - 1, () => { g.globalAlpha = sale; MI.pendon(g, B.k0, q[0], q[1] - 3 - Math.abs(Math.sin(T * 6)) * 2, F, 20); g.globalAlpha = 1; }); }
  P.sort((a, b) => a[0] - b[0]).forEach(q => q[1]());
}
/* hacia dónde huyen: donde va de verdad su ejército, sin pasar por las casas */
function afueraD(e, x, y, B) { const r = Math.hypot((x - B.x) / 1.18, (y - B.y) / .84), R = B.R + 34; if (r >= R) return [x, y]; return [B.x + Math.cos(B.a) * R * 1.18, B.y + Math.sin(B.a) * R * .84]; }
/* los dos escudos con lo que le queda a cada uno, y humo que se ve de lejos */
const bajo = B => Math.sin(B.a) < -.35;   /* si atacan por arriba, el cartel va abajo para no tapar la pelea */
function cartel(g, B, z, quieto) {
  const k = Math.max(1, 1.5 / z), al = B.f ? lim((1 - (rel - B.fi) / FIN) * 4, 0, 1) : su((rel - B.ini) / .6), y = bajo(B) ? B.y + B.R * .84 + 12 : B.y - B.R * .84 - 16 - 12 * k, x = B.x; if (al <= 0) return;
  if (!B.f || B.f === "mal") humo(g, B.x + 6, B.y - 8, quieto ? 2 : rel, B.f ? 9 : 7, "58,52,58", Math.max(1, 1.1 / z)); if (B.f === "paz") return;
  const a = B.f === "bien" ? 0 : lim((B.h / B.h0 - .4) / .6, .04, 1), d = B.f === "mal" ? 0 : lim((B.g - 1) / Math.max(1, B.g0 - 1), .04, 1), b = 20; g.save(); g.translate(Math.round(x), Math.round(y)); g.scale(k, k); g.globalAlpha = al; g.fillStyle = "#1a1720"; g.fillRect(-b - 1, 4, b * 2 + 2, 6); g.fillStyle = "#3a3544"; g.fillRect(-b, 5, b * 2, 4);
  g.fillStyle = color(B.k); g.fillRect(-Math.round(b * a), 5, Math.round(b * a), 4); g.fillStyle = B.k0 < 0 ? "#e9b94f" : color(B.k0); g.fillRect(0, 5, Math.round(b * d), 4); g.fillStyle = "rgba(255,255,255,.3)"; g.fillRect(-Math.round(b * a), 5, Math.round(b * a) + Math.round(b * d), 1); g.fillStyle = "#1a1720"; g.fillRect(-1, 3, 2, 8); g.drawImage(MI.escudo(B.k), -b - 15, 0); g.drawImage(MI.escudo(B.k0), b + 2, 0); g.restore(); g.globalAlpha = 1;
}
function todo(g, o) { pon = o.pon; for (const B of BT.values()) { if (!o.ve(B.x, B.y, B.R + 90)) continue; o.cosas.push([B.y + .6, () => pinta(g, B, o.F, o.quieto, o.z)]); o.encima.push(() => cartel(g, B, o.z, o.quieto)); } }
/* alto del cartel en el mapa: ahí va el nombre del pueblo mientras pelean, para no tapar la puerta */
const arriba = (s, z) => { const B = de_(s), k = Math.max(1, 1.5 / z); return B && B.f !== "paz" ? bajo(B) ? -(B.R * .84 + 12 + 17 * k + 12 / z) : B.R * .84 + 20 + 12 * k : 0; };
raiz.QBA = { SP, arriba, mira, todo, viva, dueno, roto, calla, afuera, get lista() { return [...BT.values()]; }, reiniciar() { de = null; } };
})(window);
