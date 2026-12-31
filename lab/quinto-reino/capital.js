/* Quinto Reino: tu base en el mapa (solo navegador). Mira la partida y nunca la cambia ni usa su azar.
   Se dibuja con la misma estética y la misma escala que los pueblos (pedido de Nicolás en la 0.66.1: nada de palacio enorme ni ciudad gigante): casas chicas, castillo del porte de las otras capitales y edificios chicos alrededor.
   El avance se ve en que hay más casas y mejores, más edificios, talleres que se agrandan, plaza y calles, y el muro que cambia. Con 1.000 vecinos queda apenas más grande que la mayor capital.
   Los lotes de las casas son fijos por base. DEN son los edificios que van entre las casas, con su sitio; FUE los que rodean el muro, con su ángulo. SP son los dibujos: nombre y nivel (z_almacen0 a z_almacen3). plano(b) arma todo y se guarda hasta que algo cambia. En el tutorial se dibuja como antes (dibujo.js). */
(function (raiz) {
"use strict";
const Q = raiz.QR, D = raiz.QD, TP = 8, W = Q.W, H = Q.H, T = Q.T, KX = 1.18, KY = .84, ORO = "#e2b04a";
const hz = (a, b, c) => { let n = Math.imul(a | 0, 73856093) ^ Math.imul(b | 0, 19349663) ^ Math.imul((c | 0) + 11, 83492791); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
const mk = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; }, pob = b => { let n = 0; for (const k in b.gente || {}) n += b.gente[k]; return n; };

/* ---------- dibujos de los edificios, con las letras de color de dibujo.js ---------- */
const BA = {
  almacen: ["..GGGGG..", ".GGGGGGG.", "GGGGGGGGG", ".mmmmmmm.", ".mmtTtmm.", ".mmTtTmm."],
  granero: ["...rrrr...", "..rrrrrr..", ".rrrrrrrr.", ".dwddddwd.", ".ddwddwdd.", ".dddwwddd.", ".dwddddwd."],
  cocina: [".....G.", "..TTTG.", ".TTTTT.", "TTTTTTT", ".tntot.", ".ttMtt."],
  herreria: ["....GG...", "....GG...", ".nnnnnn..", "nnnnnnnn.", ".gggggg..", ".goygGg..", ".gyogmg.."],
  telar: ["..bbbbb......", ".bbbbbbb.....", "bbbbbbbbb....", ".wwnwnww.mmmm", ".wwwwwww.mrya", ".wwMMwww.mr.a"],
  escuela: [".....a.....", "....mam....", "..bbbbbbb..", ".bbbbbbbbb.", ".ttttttttt.", ".tnntMtnnt.", ".ttttMtttt."],
  botica: ["...vvvv...", "..vvvvvv..", ".vvvvvvvv.", ".wwwwwwww.", ".wnwVvwnw.", ".wwwvVwww.", ".wnwMMwnw."],
  sala: ["....a....", "...aaa...", ".aaaaaaa.", ".hnhnhnh.", ".hnhnhnh.", ".hnhMhnh.", "ggggggggg"],
  cuartel: ["....r....", "h.h.k.h.h", "ggghhhggg", "gngGgGgng", "ggggggggg", "gGggMgggG", "GGgMMMgGG"],
  torre: ["..a..", ".aaa.", "aaaaa", ".mom.", ".ggg.", ".gng.", ".ggG.", ".gGg."],
  taller: ["..TTTTTT...", ".TTTTTTTT..", "TTTTTTTTTT.", ".m.hh...m..", ".m.hGh..mpp", ".mmmmmmmppp"],
  mina: ["...gggg...", "..gGgggg..", ".gggggGgg.", "gggmmmmggg", "gGgmnnmgGg", "gggmanmggg"],
  establo: ["..TTTT.........", ".TTTTTT.m..m..m", "TTTTTTTTmmmmmmm", ".mMmmMm........", ".mMmmMm.m..m..m", ".mMmmMm.mmmmmmm"],
  caza: ["..mmmm.....", ".mmmmmm....", "mmmmmmmm...", ".PPnPPP.mmm", ".PPMMPP.mpm"],
  molino: ["..m..", ".mmm.", "mmmmm", ".www.", ".wwt.", ".wwt.", ".wwt.", ".wMt."],
  posada: ["..rrrrrr....", ".rrrrrrrr.aa", "rrrrrrrrrraa", ".tttttttt.m.", ".tntyytnt.m.", ".tmmmmmmt...", ".tttMMttt..."],
  vidrieria: ["........G.", "..VVVVV.G.", ".VVVVVVVg.", "VVVVVVVVV.", ".wcwqwyw..", ".wcwqwyw..", ".wwwMwww.."],
  fundicion: ["..n....n...", "..R....R...", "..R....R...", ".RRR..RRR..", ".RRRnnnnnnn", "RRRRRgggggg", "RooRRooRgng", "RyoRRyoRgMg"],
  asedio: ["......mm.", ".....m.g.", "....m....", "mm.m.....", ".mmmmmmm.", ".m.m..m..", ".kk...kk."],
  imprenta: [".bbbbbbb.", "bbbbbbbbb", ".ttttttt.", ".twwwtnt.", ".tkkkttt.", ".twwwtMt."],
  relojeria: ["..rr..", ".rrrr.", ".tttt.", ".twkt.", ".twwt.", ".tttt.", ".tntt.", ".tMtt."],
  salud: ["....www....", "...wvvw....", "..lllllll..", ".lllllllll.", ".wnwwwwwnw.", ".wwwwwwwww.", ".wnwMMMwnw."],
  observatorio: ["......gh.", ".....gh..", "..hhhh...", ".hhhhhh..", ".gggggg..", ".gnggng..", ".gggMgg.."],
  vapor: [".......GG", ".......GG", ".......gg", "nnnnnn.gg", "nnnnnnngg", "ggggggggg", "goygnggMg", "gyoggggMg"],
  palacio: ["......a......", ".....aaa.....", ".a..aaaaa..a.", "aaaaawnwaaaaa", "aaaaawwwaaaaa", ".wnwnwwwnwnw.", ".wwwwwMwwwww.", ".wnwnMMMnwnw."],
  universidad: ["......y......", ".....VVV.....", "....VVVVV....", ".VVVVVVVVVVV.", "VVVVVVVVVVVVV", ".hnhnhnhnhnh.", ".hnhnhMhnhnh.", "ggggggggggggg"],
  mercado: ["rwrwrwr", "m.....m", "mapavam", "mmmmmmm"], vina: ["v.v.v.v.v", "dvdvdvdvd", "m.m.m.m.m", ".v.v.v.v.", "vdvdvdvdv", "m.m.m.m.m"], salina: ["TTTTTTTTT", "TcccTcccT", "TcwcTcwcT", "TccwTccwT", "TTTTTTTTT"]
};
/* al crecer se le suma una pieza al lado, y en el nivel más alto otra al otro lado: así se nota sin ocupar más ciudad */
const PIE = { almacen: "GGmT", granero: "rrdw", cocina: "TTto", herreria: "nngo", telar: "bbwn", escuela: "bbtn", botica: "vvwn", sala: "aahn", cuartel: "hhgn", taller: "TTmt", posada: "rrtn", vidrieria: "VVwc", fundicion: "nngo", asedio: "TTmM", imprenta: "bbtn", relojeria: "rrtn", salud: "llwn", observatorio: "hhgn", vapor: "nngo", palacio: "aawn", universidad: "VVhn", caza: "mmPn", establo: "TTmM" };
const pieza = k => { const [a, b, c, d] = PIE[k] || "TTmn"; return ["." + a + a + a + ".", b.repeat(5), "." + c + d + c + ".", "." + c + c + c + "."]; };
const junta = (p, q) => { const h = Math.max(p.length, q.length), w = Math.max(...p.map(r => r.length)), l = (m, i) => m[i - (h - m.length)] || "", o = []; for (let i = 0; i < h; i++) o.push(l(p, i).padEnd(w, ".") + (l(q, i) || ".".repeat(q[0].length))); return o; };
const dobla = (m, n) => { let o = m; for (let i = 1; i < n; i++) o = junta(o.map(r => r + "."), m); return o; };
const SP = {}; for (const k in BA) for (let t = 0; t < 4; t++) SP["z_" + k + t] = t < 2 ? BA[k] : PIE[k] ? t < 3 ? junta(BA[k], pieza(k)) : junta(pieza(k), junta(BA[k], pieza(k))) : k === "torre" || k === "mina" ? BA[k] : dobla(BA[k], 2);
SP.z_mercado1 = SP.z_mercado2 = [".rwrwr...bwbwb.", "rwrwrwr.bwbwbwb", "m.....m.m.....m", "mapavam.mrtyrtm", "mmmmmmm.mmmmmmm"]; SP.z_mercado3 = ["......rrrr......", "....rrrrrrrr....", "....thththth....", ".rwrwr.nn.bwbwb.", "rwrwrwrnnbwbwbwb", "m.....mttm.....m", "mapavamttmrtyrtm", "mmmmmmmMMmmmmmmm"];
const ancho = (k, t) => Math.max(...SP["z_" + k + t].map(r => r.length));
const nivelDe = (e, n) => { const f = n / (D.EDIF[e].max || 1); return D.EDIF[e].max < 2 ? 1 : f >= .72 ? 3 : f >= .42 ? 2 : n > 1 ? 1 : 0; };

/* ---------- el plano ---------- */
const DEN = { mercado: [16, 9], posada: [-16, 9], palacio: [-1, -18] };
const FUE = { escuela: 3.42, sala: -.2, botica: 1.3, cuartel: -.33, universidad: 2.95, cocina: 2.6, imprenta: 1.95, relojeria: .3, salud: -.75, almacen: 2.8, granero: .42, herreria: -.12, telar: 3.2, establo: 2.08, taller: 1.06, molino: -.95, torre: -2.4, vina: -2.05, salina: 3.62, mina: -.55, caza: -2.75, vidrieria: .72, fundicion: .15, asedio: 2.42, observatorio: -1.72, vapor: -1.3 };
const CALLE = [1.57, .28, 2.86, -1.15, -2.0], planos = new Map();
const seco = (x, y) => raiz.QTE.marca(x, y) === 0;
function sirve(b, x, y, w) { const S = Q.S, X = (b.x + .5) * TP + x, Y = (b.y + .5) * TP + y, m = w >> 1; if (X - m < 6 || Y < 20 || X + m > W * TP - 6 || Y > H * TP - 8) return false; for (let i = -m; i <= m; i += Math.max(3, m / 2 | 0)) for (const j of [-4, 1]) if (!seco(X + i, Y + j)) return false; const t = S.orig[(Y / TP | 0) * W + (X / TP | 0)]; return t !== T.MONTE && t > T.COSTA; }
/* lejos de los vecinos: a un pueblo se le deja su lugar, y entre dos bases tuyas hay un límite, así nunca se enciman */
const lejosDe = (b, l, x, y, m) => { const u = Math.hypot(x / KX, y / KY); return l.every(o => Math.hypot(((b.x + .5) * TP + x - o.x) / KX, ((b.y + .5) * TP + y - o.y) / KY) > Math.max(o.r + m, u * o.p)); };
const ajenos = b => { const S = Q.S, l = S.pueblos.filter(s => Math.abs(s.x - b.x) < 16 && Math.abs(s.y - b.y) < 16).map(s => ({ x: (s.x + .5) * TP, y: (s.y + .5) * TP, r: s.ruina ? 10 : Math.max(s.mr || 0, raiz.QZ.radio(s)) + 2, p: .45 })); for (const o of raiz.QCB.todas()) if (o !== b && Math.abs(o.x - b.x) < 16 && Math.abs(o.y - b.y) < 16) l.push({ x: (o.x + .5) * TP, y: (o.y + .5) * TP, r: 22, p: 1 }); return l; };
const enCalle = (x, y) => CALLE.some(a => { const u = Math.cos(a), v = Math.sin(a), X = x / KX, Y = y / KY, d = X * u + Y * v; return d > 0 && Math.abs(X * v - Y * u) < 2.5; });
const ang = q => Math.atan2(q[1], q[0]), dis = (x, y) => Math.hypot(x / KX, y / KY), camino = (b, x, y) => { const s = Q.S.sobre[Math.floor(b.y + .5 + y / TP) * W + Math.floor(b.x + .5 + x / TP)]; return s && s !== 3; };
/* los sitios fijos de una base: se calculan una vez */
function fijo(b) {
  const k = b.sem + ":" + b.x + ":" + b.y, nb = raiz.QCB.todas().length * 100 + Q.S.pueblos.length, v = planos.get(k); if (v && v.nb === nb) return v; const aj = ajenos(b), ed = {}, lo = [];
  for (const e in DEN) { const [x0, y0] = DEN[e]; for (let i = 0; i < 46 && !ed[e]; i++) { const a = i * 2.4, d = Math.sqrt(i) * 3.6, x = Math.round(x0 * KX + Math.cos(a) * d * KX), y = Math.round(y0 * KY + Math.sin(a) * d * KY); if (dis(x, y) < 32 && sirve(b, x, y, 12) && !camino(b, x, y) && lejosDe(b, aj, x, y, 6) && !(Math.abs(x) < 17 && y > -13 && y < 9) && Object.values(ed).every(o => Math.abs(o[0] - x) > 16 || Math.abs(o[1] - y) > 10)) ed[e] = [x, y]; } }
  for (let i = 0; i < 620; i++) { const a = i * 2.4 + hz(b.sem % 9999, i, 2) * .9, d = 9 + Math.sqrt(i) * 1.25, x = Math.round(Math.cos(a) * d * KX), y = Math.round(Math.sin(a) * d * KY); if (Math.abs(x) < 13 && y < 4 && y > -9 || Math.abs(x) < 7 && y > 0 && y < 9 || camino(b, x, y) || !sirve(b, x, y, 8) || !lejosDe(b, aj, x, y, 5)) continue; lo.push([x, y, i]); }
  const r = { ed, lo, k, nb, aj }; planos.set(k, r); return r;
}
const nCasas = b => { const n = pob(b); return n < 4 ? 1 : Math.round(Math.min(n / 4, 3 + .8 * Math.sqrt(n))); };
/* el centro: torre, castillo, y el de una capital grande. Los mismos de los otros reinos */
const centroDe = b => b.et < 3 ? "torre" : !b.ix && Q.S.P.reino != null && pob(b) > 380 ? "castillo2" : "castillo";
function plano(b) {
  const f = fijo(b), est = Q.estacion(), n = nCasas(b), niv = {}; for (const e in b.ed) if (b.ed[e] > 0 && D.EDIF[e]) niv[e] = nivelDe(e, b.ed[e]);
  const ob = b.obra ? b.obra.e : "", ce0 = centroDe(b), cl = [n, ce0, b.et, est, ob, b.ed.casa, b.ed.muralla || 0, b.ed.plaza || 0, Object.keys(niv).map(e => e + niv[e]).join("")].join(); if (f.cl === cl) return f; f.cl = cl; f.centro = ce0;
  const hay = e => niv[e] !== undefined || ob === e, tapa = [], ce = []; let R = 13;
  for (const e in DEN) if (hay(e) && f.ed[e]) { const t = niv[e] || 0, w = ancho(e, t), [x, y] = f.ed[e]; ce.push({ e, t, x, y, w, hecho: niv[e] !== undefined }); tapa.push([x - w / 2 - 1, y - 7, x + w / 2 + 1, y + 6]); R = Math.max(R, dis(x, y - 2) + w / 3); }
  const cs = [], c = b.ed.casa || 0, dos = Math.max(0, Math.min(1, (c - 3) / 12)), tres = Math.max(0, Math.min(.8, (c - 14) / 24)); for (const [x, y, i] of f.lo) { if (cs.length >= n) break; if (tapa.some(t => x + 3 > t[0] && x - 3 < t[2] && y > t[1] && y - 6 < t[3]) || cs.some(q => Math.abs(q[0] - x) < 9 && Math.abs(q[1] - y) < 7)) continue; const z = cs.length / Math.max(1, n), v = hz(b.sem % 9999, i, 4); cs.push([x, y, b.et < 2 ? v > .55 ? "casa" : "choza" : z < tres && v > .2 ? "casa3" : z < dos && v > .25 ? "casa2" : "casa", i]); R = Math.max(R, dis(x, y) + 2); }
  R = f.R = Math.ceil(R + 3);
  /* alrededor del muro. El anillo salta de a 6 píxeles, para que los talleres casi nunca cambien de lugar */
  const Ro = Math.ceil((R + 6) / 5) * 5, us = [], cabe = (x, y, w, h) => sirve(b, x, y, w) && !camino(b, x, y - 2) && lejosDe(b, f.aj, x, y, 7) && !us.some(o => Math.abs(o[0] - x) < (o[2] + w) / 2 + 1 && y - h < o[1] + 1 && y > o[1] - o[3] - 1);
  const busca = (a0, w, h) => { for (let i = 0; i < 90; i++) { const a = a0 + (i % 2 ? 1 : -1) * ((i % 18) + 1 >> 1) * .11, d = Ro + (i / 18 | 0) * 6 + Math.abs(Math.cos(a)) * w / 3, x = Math.round(Math.cos(a) * d * KX), y = Math.round(Math.sin(a) * d * KY + (Math.sin(a) > 0 ? h * .6 : 0)); if (Math.abs(x) < 13 && y > 0 || !cabe(x, y, w, h)) continue; us.push([x, y, w, h]); return [x, y]; } };
  for (const e in Object.assign({}, DEN, FUE)) if (hay(e) && !ce.some(o => o.e === e)) { const t = niv[e] || 0, w = ancho(e, t), q = busca(FUE[e] === undefined ? ang(DEN[e]) : FUE[e], w, SP["z_" + e + t].length); if (q) ce.push({ e, t, x: q[0], y: q[1], w, hecho: niv[e] !== undefined }); }
  const cam = []; if (niv.granja !== undefined) for (let i = 0; i < [1, 2, 3, 4][niv.granja]; i++) { const q = busca([1.3, 1.85, .6, 2.6][i], 15, 8); if (q) cam.push({ e: "granja", x: q[0], y: q[1], w: 15, h: 8, i }); }
  f.cs = cs; f.ce = ce; f.cam = cam; f.nv = est === 3; f.Ro = Ro; f.suelo = suelo(b, f, est); f.muro = muro(b, f); return f;
}
/* el suelo se pinta una vez en memoria, igual que en los pueblos: senderos, plaza y campos. Nunca sobre el agua */
function suelo(b, f, est) {
  const m = Math.ceil((f.Ro + 40) * KX), h = Math.ceil((f.Ro + 40) * KY), c = mk(m * 2, h * 2), g = c.getContext("2d"), X0 = Math.round((b.x + .5) * TP), Y0 = Math.round((b.y + .5) * TP), nv = est === 3, r = (k, x, y, w, l) => { g.fillStyle = k; g.fillRect(Math.round(x) + m, Math.round(y) + h, w, l); };
  const tie = nv ? "rgba(196,188,172,.75)" : "rgba(176,142,92,.6)", p = b.ed.plaza || 0;
  for (const [x, y] of f.cs.map(q => [q[0], q[1]]).concat(f.ce.map(o => [o.x, o.y]))) { const d = Math.hypot(x, y); r(tie, x - 4, y + 2, 8, 2); for (let k = 5; k < d; k += 4) r(tie, x * k / d - 1, y * k / d + 1, 2, 2); }
  if (b.et > 1 || p) { const pi = p > 1 || b.et > 2, w = Math.min(16, 10 + p * 2 + (b.et > 2 ? 1 : 0)), al = p > 2 ? 7 : 6; for (let k = -al + 1; k <= al; k++) { const an = Math.round(Math.sqrt(Math.max(0, 1 - (k / (al + 1)) ** 2)) * w); r(pi ? nv ? "#d5d9dd" : "#b3b0a6" : nv ? "#cfc7b8" : "#c2a878", -an, k + 1, an * 2, 1); } if (pi) for (let k = 0; k < 16; k++) r("rgba(90,88,84,.35)", -12 + hz(b.sem % 999, k, 3) * 24, -3 + hz(b.sem % 999, k, 4) * 9, 2, 1); }
  for (const o of f.cam) { const x = o.x - (o.w >> 1), y = o.y - o.h; r(nv ? "#b7ada0" : "#8a6a42", x - 1, y - 1, o.w + 2, o.h + 2); for (let j = 0; j < o.h; j += 2) { r(nv ? "#e6ebee" : ["#7fae4e", "#d8b04a", "#e2b04a"][est], x, y + j, o.w, 1); if (!nv) for (let i = j % 4 >> 1; i < o.w; i += 3) r(["#98c763", "#efd07a", "#f3cf72"][est], x + i, y + j - (est ? 1 : 0), 1, est ? 2 : 1); } }
  g.globalCompositeOperation = "destination-out"; g.fillStyle = "#000"; for (let y = 0; y < h * 2; y++) for (let x = 0; x < m * 2; x++) if (!seco(X0 + x - m, Y0 + y - h)) g.fillRect(x, y, 1, 1);
  c.m = m; c.h0 = h; return c;
}
/* el muro, como el de los pueblos: estacas, piedra, y piedra con torres. Abierto donde pasa un camino o hay agua */
function muro(b, f) {
  const n = b.ed.muralla || 0, l = []; if (!n) return l; const R = f.R, k = Math.round(R * 1.9); for (let i = 0; i < k; i++) { const a = i / k * 6.283, x = Math.cos(a) * R * KX, y = Math.sin(a) * R * KY, X = (b.x + .5) * TP + x, Y = (b.y + .5) * TP + y, q = (Y / TP | 0) * W + (X / TP | 0); if (Q.S.sobre[q] || !seco(X, Y) || Q.S.orig[q] === T.MONTE || !lejosDe(b, f.aj, x, y, 1) || Math.abs(Math.atan2(Math.sin(a - 1.571), Math.cos(a - 1.571))) * R < 4) continue; l.push(n > 4 && i % Math.max(3, Math.round(k / 8)) === 0 ? ["tmuro", x, y + 1] : [n > 2 ? "piedraM" : "estaca", x, y]); } return l;
}

/* ---------- dibujar ---------- */
const HUMO = { herreria: [0, 7, 2], cocina: [2, 6, 2], vidrieria: [3, 7, 2], fundicion: [-2, 8, 3], vapor: [3, 8, 4] };   /* de dónde sale el humo: x, alto y cuánto */
const COL = ["#b8452f", "#4a6fa5", "#cbb48b", "#6d8f3c", "#8e5cc2", "#4f8f86", "#c98a3a"];
function pinta(g, b, o) {
  const { cosas, ve, F, z, quieto, spr } = o, x = Math.round((b.x + .5) * TP), y = Math.round((b.y + .5) * TP); if (!ve(x, y, 110)) return; const f = plano(b), nv = f.nv, p = (c, fn) => cosas.push([y + c, fn]);
  const [sl, sf] = raiz.QLU.SOMBRA[Q.estacion()], sp = (n, c, a, d, som) => { const q = spr(n, c, nv), w = q.width; if (som) { g.fillStyle = "rgba(16,14,34," + sf + ")"; g.fillRect(Math.round(x + a - w / 2) + 1, Math.round(y + d) + 2, w + sl - 1, 2); } g.drawImage(q, Math.round(x + a - w / 2), Math.round(y + d - q.height + 3)); };
  g.drawImage(f.suelo, x - f.suelo.m, y - f.suelo.h0);
  for (const c of f.cs) p(c[1], () => sp(c[2], ORO, c[0], c[1], 1));
  p(1, () => sp(f.centro, ORO, f.centro === "torre" ? 0 : 1, 2, 1));
  for (const m of f.muro) p(m[2] + 1, () => sp(m[0], "", m[1], m[2]));
  if (b.ed.plaza > 1) p(10, () => sp("mfuente", "", 0, 9)); else if (b.ed.plaza) p(10, () => sp("mpozo", "", 0, 9));
  for (const e of f.ce) p(e.y, () => {
    if (!e.hecho) return sp("andamio", "", e.x, e.y); sp("z_" + e.e + e.t, "", e.x, e.y, 1);
    if (e.e === "molino") for (let i = 0; i < (e.t > 1 ? 2 : 1); i++) { const a = Math.round(x + e.x + (e.t > 1 ? i * 6 - 3 : 0)), c = Math.round(y + e.y) - 2, w = (quieto ? 0 : F + i) & 1; g.fillStyle = "#f6f1e4"; for (let k = 1; k < 6; k++) for (const [u, v] of w ? [[1, 1], [-1, 1], [1, -1], [-1, -1]] : [[1, 0], [-1, 0], [0, 1], [0, -1]]) g.fillRect(a + Math.round(u * k * (w ? .75 : 1)), c + Math.round(v * k * (w ? .75 : 1)), 1, 1); }
    if (e.e === "establo" && z >= .9) o.pon("caballo", "", x + e.x + 3 + (quieto ? 0 : (F >> 3) % 5), y + e.y, 0);
    if (!quieto && z >= .9 && HUMO[e.e]) for (let k = 0; k < HUMO[e.e][2]; k++) { const q = (F + k * 4) % 9; g.fillStyle = "rgba(74,70,76," + (.5 - q * .05) + ")"; g.fillRect(Math.round(x + e.x + HUMO[e.e][0] + q * .6), Math.round(y + e.y - HUMO[e.e][1] - q * 1.5), 2, 2); }
    if (b.obra && b.obra.e === e.e) sp("andamio", "", e.x + e.w / 2 + 1, e.y + 1);
  });
  if (b.obra && !f.ce.some(e => e.e === b.obra.e)) { const e = f.cam.find(c => c.e === b.obra.e), c = b.obra.e === "casa" && f.cs[f.cs.length - 1], q = e ? [e.x, e.y] : c ? [c[0] + 3, c[1] + 1] : [13, 11]; p(q[1] + 1, () => sp("andamio", "", q[0], q[1])); }
  if (z >= .9) gente(g, b, f, x, y, F, z, quieto, p);
}
/* gente que va y viene por las calles, entre su casa y su trabajo */
const LL = { lenador: ["taller", "#7a5230"], granjero: ["granja", "#e2b04a"], minero: ["mina", "#8b8f96"], pescador: ["mercado", "#4a6fa5"], tejedor: ["telar", "#b8452f"], vinatero: ["vina", "#7c1f2b"], herrero: ["herreria", "#c9ccd1"], bodeguero: ["almacen", "#8a6138"], mozo: ["establo", "#8a6138"], tendero: ["mercado", "#e2b04a"], maestro: ["escuela", "#4a6fa5"], estudioso: ["universidad", "#f3ead6"], vidriero: ["vidrieria", "#8fd0dc"], impresor: ["imprenta", "#f3ead6"], relojero: ["relojeria", "#e9b94f"], fundidor: ["fundicion", "#5f646e"], maquinista: ["vapor", "#7a5230"], cirujano: ["salud", "#fffaf0"], astronomo: ["observatorio", "#c9a24a"], ingeniero: ["asedio", "#96683f"], curandero: ["botica", "#4f8a4a"], panadero: ["molino", "#cbb48b"], cazador: ["caza", "#9b7650"], salinero: ["salina", "#f3ead6"], cocinero: ["cocina", "#cbb48b"], musico: ["posada", ""], barrendero: ["plaza", ""], cuidador: ["sala", ""] };
function gente(g, b, f, x, y, F, z, quieto, p) {
  const of = Object.keys(b.gente || {}).filter(k => b.gente[k] > 0); if (!of.length || !f.cs.length) return; const n = Math.min(raiz.QLU.menos ? 5 : 14, Math.ceil(pob(b) / 9)), w = []; for (const k of of) for (let i = 0; i < Math.max(1, Math.round(b.gente[k] / pob(b) * n)); i++) w.push(k);
  for (let k = 0; k < n; k++) { const r = w[(k * 7) % w.length], d = LL[r], e = d && (f.ce.find(o => o.e === d[0] && o.hecho) || f.cam.find(o => o.e === d[0])), A = f.cs[(k * 13 + 5) % f.cs.length], B = e ? [e.x + (k % 5) - 2, e.y + 3] : [Math.round(hz(k, 1, 7) * 18 - 9), 6 + Math.round(hz(k, 2, 7) * 5)], L = Math.max(14, dis(B[0] - A[0], B[1] - A[1])), t = quieto ? hz(k, 3, 7) : (F * .7 + k * 37) % (L * 2 + 16) / L, u = t < 1 ? t : t < 1 + 8 / L ? 1 : Math.max(0, 2 + 8 / L - t), a = Math.round(x + A[0] + (B[0] - A[0]) * u), c = Math.round(y + A[1] + 3 + (B[1] - A[1] - 3) * u); if (!seco(a, c)) continue;
    p(c - y, () => { g.fillStyle = "#e8b98d"; g.fillRect(a, c - 2, 1, 1); g.fillStyle = COL[k % 7]; g.fillRect(a, c - 1, 1, 2); if (d && d[1] && t > 1) { g.fillStyle = d[1]; g.fillRect(a, c - 3, 2, 1); } }); }
  if (!quieto) for (let k = 0; k < Math.min(6, 1 + f.cs.length / 5); k++) { const q = f.cs[(k * 5 + 1) % f.cs.length], s = (F + k * 3) % 7; p(99, () => { g.fillStyle = "rgba(232,232,232,.45)"; g.fillRect(Math.round(x + q[0] + s * .5), Math.round(y + q[1] - 6 - s * 1.3), 2, 2); }); }
}
/* las casillas que ocupa: ahí no quedan árboles ni cerros (lo mira terreno.js) */
function casillas(b) { if (!b.et || Q.S.tuto) return []; const f = planos.get(b.sem + ":" + b.x + ":" + b.y); if (!f || !f.R) return []; const k = f.cl + "c"; if (f.kc === k) return f.lc; const l = []; for (let y = Math.max(0, b.y - 10); y <= Math.min(H - 1, b.y + 10); y++) for (let x = Math.max(0, b.x - 12); x <= Math.min(W - 1, b.x + 12); x++) { const X = (x - b.x) * TP, Y = (y - b.y) * TP; if (dis(X, Y) < f.R + 2 || f.ce.concat(f.cam).some(o => Math.abs(o.x - X) < o.w / 2 + 4 && Y > o.y - 11 && Y < o.y + 6)) l.push(y * W + x); } f.kc = k; return f.lc = l; }
/* hasta dónde llega (en píxeles), y si un punto del mapa cae adentro */
const plan = b => !b.et || Q.S.tuto ? null : planos.get(b.sem + ":" + b.x + ":" + b.y), radio = b => { const f = plan(b); return f && f.R ? f.R : 22; }, dentro = (b, x, y) => { const X = (x - b.x) * TP, Y = (y - b.y) * TP, f = plan(b); return dis(X, Y) < radio(b) || !!f && !!f.ce && f.ce.some(o => Math.abs(o.x - X) < o.w / 2 + 1 && Y > o.y - 8 && Y < o.y + 4); };
raiz.QCP = { pinta, plano, casillas, radio, dentro, SP, reinicia() { planos.clear(); } };
})(window);
