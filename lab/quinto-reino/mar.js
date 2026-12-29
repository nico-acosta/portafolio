/* Quinto Reino: el mar y las orillas (QMR). Solo estético, por pedido de Nicolás: no hay viajes, carga ni peleas en el agua.
   Solo navegador: mira la partida, nunca la cambia ni usa su azar. Nada se guarda; dónde va cada bote sale de la hora y de un número fijo.
   Dice la verdad del mundo: más pesca es más gente en la orilla y más botes; en invierno, con agua sucia o con tormenta casi nadie sale; un reino en guerra pone escudos en sus barcos.
   nivel 0 ("menos efectos" o movimiento reducido): quedan los muelles, los botes amarrados y las rocas; se va lo demás. */
(function (raiz) {
"use strict";
const Q = raiz.QR, W = Q.W, H = Q.H, N = W * H, TP = 8, TE = raiz.QTE;
const SP = {
  mr_bote: ["...w...", "..ww...", "..www..", "..www..", "mmmmmmm", ".MmmmM."],
  mr_remo: ["..s....", "..r....", "mmmmmmm", ".MMMMM."],
  mr_carga: ["..s.bb.", "..r.bhb", "mmmmmmm", ".MMMMM."],
  mr_velero: ["....k.....", "...Ck.....", "..CCkw....", ".CCCkww...", ".CCCkwww..", "CCCCkwww..", "....k.....", "MmmmmmmmmM", ".MmmmmmmM.", "..MMMMMM.."],
  mr_barco: ["......C..........", ".....kCC..k......", "....wkww.wk......", "...wwkwwwwkww....", "..CCCkCCCCkCCC...", "..wwwkwwwwkwww...", "..CCCkCCCCkCCC..m", "...wwkwwwwkww..m.", "M....k....k...mM.", "MMmmmmmmmmmmmmmM.", ".MmymmymmymmymM..", "..MmmmmmmmmmmM...", "...MMMMMMMMMM...."],
  mr_guerra: ["......r..........", ".....krr..k......", "....CkCC.Ck......", "...CCkCCCCkCC....", "..CCCkCCCCkCCC...", "..wwwkwwwwkwww...", "..CCCkCCCCkCCC..m", "...CCkCCCCkCC..m.", "M....k....k...mM.", "MMmmmmmmmmmmmmmM.", ".MrrhbbhrrhbbhM..", "..MmmmmmmmmmmM...", "...MMMMMMMMMM...."],
  mr_islote: ["......v........", ".....vvv.v.....", "...vvvvvvv.....", "..vvVvvMvvvv...", ".tvvvvvMvVvvt..", "ttTtvvtttvvtTtt", ".tttTttttttttt."],
  mr_islote2: ["...v..v....", "..vvvvv....", ".vv.M.vv...", "....M......", "...tMttt...", ".tttttTttt.", "..ttTtttt.."],
  mr_rocas: ["...gh......", "..gghG.....", "..ggGG..gh.", ".gggGG.ggG.", "GggGGG.GgGG"],
  mr_roca: ["..gh..", ".gghG.", "gggGGG"],
  mr_naufragio: ["...........m...", "..........mm...", ".m.......mm....", ".m..W...mmM....", ".mWWW..mmmM..m.", "Mm.W..mMmMM.mM.", "MmmM.mmmMM.MmM.", ".MmMmMMMM......"],
  mr_boya: ["..y..", "..k..", ".rrr.", ".www.", "rrrrr"],
  mr_faro: ["....rr....", "...rrrr...", "...yyyy...", "...kyyk...", "..kkkkkk..", "...wwww...", "...rrrR...", "...wwwW...", "...rrrR...", "..wwwwWW..", "..rrrrRR..", "..wwMwWW..", ".gghggGGg.", "gghggGGGGg", ".GGgGGGGG."],
  mr_faro0: ["....rr....", "...rrrr...", "...cccc...", "...kcck...", "..kkkkkk..", "...wwww...", "...rrrR...", "...wwwW...", "...rrrR...", "..wwwwWW..", "..rrrrRR..", "..wwMwWW..", ".gghggGGg.", "gghggGGGGg", ".GGgGGGGG."],
  mr_redes: ["m........m", "mWgWgWgWgm", "m.WgWgWg.m", "m..WgWg..m", "m........m"],
  mr_canasto: ["bhb.", "mmmm", "MmM."],
  mr_cajas: ["..mm...", "..MM.mm", "mmmm.MM", "MMMMmmm"],
  mr_delfin: ["...ggg....", ".ggGGggg..", "ggG...hggg", "g......hg."],
  mr_cola: ["bb...bb", ".bb.bb.", "..bbb..", "...b..."],
  mr_lomo: ["...bbbbb......", ".bbbbbbbbbb...", "bbbBbbbbbbbbb."]
};
const hz = (a, b, c) => { let h = Math.imul(a + 11 ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(b + 77, 0xc2b2ae35) ^ Math.imul(c + 13, 0x27d4eb2f); h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d); h ^= h >>> 12; h = Math.imul(h, 0x297a2d39); return ((h ^ h >>> 15) >>> 0) / 4294967296; };
const px = q => (q % W + .5) * TP, py = q => ((q / W | 0) + .5) * TP, V8 = [[1, 0, 10], [-1, 0, 10], [0, 1, 10], [0, -1, 10], [1, 1, 14], [1, -1, 14], [-1, 1, 14], [-1, -1, 14]], EL = ["#b8452f", "#4a6fa5", "#e2b04a", "#6d8f3c", "#8e5cc2", "#cbb48b"], nom = s => s.n;
const mar2 = (x, y) => TE.marca(x, y) > 1, mojado = (x, y) => TE.marca(x, y) > 0;

/* ---------- el mar de este mundo: qué tan lejos de tierra está cada casilla y qué agua se toca con cuál ---------- */
let M = null;
function mundo() {
  const S = Q.S; if (M && M.o === S.orig && M.sem === S.semilla) return M; const d = new Uint8Array(N).fill(255), c = new Uint16Array(N); let cola = [];
  for (let i = 0; i < N; i++) if (S.orig[i] > 1) { d[i] = 0; cola.push(i); } for (let k = 0; k < cola.length; k++) { const i = cola[k], x = i % W, y = i / W | 0; for (const [a, b] of V8) { const X = x + a, Y = y + b; if (X < 0 || Y < 0 || X >= W || Y >= H) continue; const j = Y * W + X; if (d[j] === 255) { d[j] = Math.min(30, d[i] + 1); cola.push(j); } } }
  const tam = [0]; for (let i = 0; i < N; i++) if (S.orig[i] < 2 && !c[i]) { const n = tam.length; cola = [i]; c[i] = n; for (let k = 0; k < cola.length; k++) { const x = cola[k] % W, y = cola[k] / W | 0; for (const [a, b] of V8.slice(0, 4)) { const X = x + a, Y = y + b, j = Y * W + X; if (X < 0 || Y < 0 || X >= W || Y >= H || c[j] || S.orig[j] > 1) continue; c[j] = n; cola.push(j); } } tam.push(cola.length); }
  M = { o: S.orig, sem: S.semilla, z: S.semilla % 99991, d, c, tam, no: new Uint8Array(N), rut: new Map(), cola: [], hondo: [[], [], []], deco: null, cos: new Map(), pto: null, pk: "" };
  for (let i = 0; i < N; i++) if (S.orig[i] < 2 && tam[c[i]] > 90) { if (d[i] >= 2) M.hondo[0].push(i); if (d[i] >= 4) M.hondo[1].push(i); if (d[i] >= 7) M.hondo[2].push(i); }
  decora(); return M;
}
/* rocas, islotes, naufragios y algas: siempre los mismos en cada mundo */
function decora() {
  const z = M.z; M.deco = []; let barcos = 0; for (let j = 0; j * 6 < H; j++) for (let i = 0; i * 6 < W; i++) { const x = i * 6 + 1 + Math.floor(hz(i, j, z + 41) * 5), y = j * 6 + 1 + Math.floor(hz(i, j, z + 42) * 5); if (x > W - 2 || y > H - 2) continue; const q = y * W + x, d = Q.S.orig[q] < 2 ? M.d[q] : 0, r = hz(i, j, z + 43); if (!d || M.tam[M.c[q]] < 40) continue;
    const k = d >= 3 && r < .07 ? r < .035 ? "islote" : "islote2" : d >= 2 && d < 6 && r < .1 && barcos < 5 ? (barcos++, "naufragio") : d < 5 && d > 1 && r < .3 ? r < .2 ? "rocas" : "roca" : d < 4 && r < .55 ? "algas" : ""; if (!k) continue;
    M.deco.push({ k, q, x: px(q), y: py(q), f: Math.floor(r * 1000) }); if (k !== "algas") for (const [a, b] of [[0, 0]].concat(V8)) { const n = (y + b) * W + x + a; if (n >= 0 && n < N) M.no[n] = 1; } }
}
/* camino por agua: prefiere ir lejos de la orilla y rodea las rocas */
function camino(a, b, tope) {
  const co = new Int32Array(N).fill(1e9), de = new Int32Array(N).fill(-1), B = [[a]]; co[a] = 0; let v = 0;
  for (let c = 0; c < B.length; c++) { const l = B[c]; if (!l) continue; for (let k = 0; k < l.length; k++) { const i = l[k]; if (co[i] !== c) continue; if (i === b) { const r = []; for (let j = b; j >= 0; j = de[j]) r.push(j); return r.reverse(); } if (++v > tope) return null; const x = i % W, y = i / W | 0;
    for (const [p, q, w] of V8) { const X = x + p, Y = y + q; if (X < 0 || Y < 0 || X >= W || Y >= H) continue; const j = Y * W + X; if (Q.S.orig[j] > 1) continue; if (p && q && (Q.S.orig[y * W + X] > 1 || Q.S.orig[Y * W + x] > 1)) continue; const n = c + w + (M.d[j] < 2 ? 22 : M.d[j] < 3 ? 8 : 0) + (M.no[j] ? 90 : 0); if (n < co[j]) { co[j] = n; de[j] = i; (B[n] || (B[n] = [])).push(j); } } } B[c] = null; }
  return null;
}
/* una lista de casillas hecha curva suave, con su largo */
function curva(r, x0, y0, x1, y1) {
  let p = r.map(q => [px(q), py(q)]); if (x0 !== undefined) p[0] = [x0, y0]; if (x1 !== undefined) p[p.length - 1] = [x1, y1];
  for (let k = 0; k < 5; k++) p = p.map((a, i) => i && i < p.length - 1 ? [(p[i - 1][0] + a[0] * 2 + p[i + 1][0]) / 4, (p[i - 1][1] + a[1] * 2 + p[i + 1][1]) / 4] : a);
  const l = [0]; for (let i = 1; i < p.length; i++) l.push(l[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); return { p, l, L: l[l.length - 1] };
}
function en(c, t) { const d = Math.max(0, Math.min(1, t)) * c.L; let a = 0, b = c.l.length - 1; while (b - a > 1) { const m = a + b >> 1; if (c.l[m] <= d) a = m; else b = m; } const u = (d - c.l[a]) / (c.l[b] - c.l[a] || 1), A = c.p[a], E = c.p[b] || A; return [A[0] + (E[0] - A[0]) * u, A[1] + (E[1] - A[1]) * u, E[0] - A[0]]; }

/* ---------- puertos: pueblos que pescan cerca del mar, y tus bases con muelle ---------- */
function busca(x, y, r) { const S = Q.S, l = []; for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) { const X = x + a, Y = y + b; if (X < 2 || Y < 2 || X >= W - 2 || Y >= H - 2) continue; const q = Y * W + X, d = Math.hypot(a, b); if (d <= r + .3 && S.orig[q] < 2 && M.d[q] < 3 && M.tam[M.c[q]] > 40) l.push([d, q]); } return l.sort((a, b) => a[0] - b[0] || a[1] - b[1]).slice(0, 14); }
/* el muelle sale de la orilla hacia el agua abierta: entre los lugares cercanos gana el que tiene agua a los lados y al frente, y tierra detrás */
function traza(l, L) {
  let m = null; for (const [d, q] of l) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { let x = px(q), y = py(q), k = 0; while (k < 22 && mar2(x, y)) { x -= a; y -= b; k++; } if (k >= 22) continue; while (k > -14 && !mar2(x + a, y + b)) { x += a; y += b; k--; } if (!mar2(x + a, y + b)) continue; let n = 0; while (n < L + 8 && mar2(x + a * (n + 1), y + b * (n + 1))) n++; if (n < 9) continue;
    const z = Math.min(L, n - 2), li = (i, s) => [x + a * i + b * s, y + b * i + a * s]; let v = Math.min(n, L + 4) - d * 5; for (const s of [-1, 1]) { for (const i of [5, z * .6, z]) if (mar2(...li(i, 8 * s))) v += 7; if (mar2(...li(z + 8, 7 * s))) v += 5; if (!mojado(...li(-4, 4 * s))) v += 5; } if (!mojado(...li(-7, 0))) v += 6;
    if (!m || v > m.v) m = { x: Math.round(x), y: Math.round(y), a, b, n, v, q, L: z }; } if (!m) return null; m.fx = m.x + m.a * m.L; m.fy = m.y + m.b * m.L; return m;
}
function puertos() {
  const S = Q.S, w = mundo(), k = Math.floor(S.dia / 6) + ":" + S.pueblos.length + ":" + (raiz.QCB && S.P ? raiz.QCB.todas().map(raiz.QTU.vista).map(b => (b.ed.muelle || 0) + "" + b.x).join() : ""); if (w.pk === k && w.pto) return w.pto; w.pk = k; const l = [];
  const pon = (o, id, et, pe, col, k) => { const t = traza(busca(o.x, o.y, 6), 9 + et * 7); if (t) l.push({ id, o, q: t.q, t, et, pe, col, k, sem: Math.abs(o.sem || id * 77) % 9973 }); };
  for (const s of S.pueblos) if (!s.ruina && (s.pr.pescado || 0) > .25) pon(s, s.id, s.et || 0, s.pr.pescado || 0, s.k, 0);
  if (S.P && raiz.QCB) raiz.QCB.todas().map(raiz.QTU.vista).forEach((b, i) => { if ((b.ed.muelle || 0) > 0) pon(b, 900 + i, Math.min(3, b.ed.muelle), .4 + (b.gente && b.gente.pescador || 0) * .25, -1, 1); });
  /* cada puerto se une con los dos más cercanos por el mismo mar */
  w.rutas = []; const ya = new Set(); for (const a of l) if (a.et > 0) for (const b of l.filter(b => b !== a && b.et > 0 && w.c[b.q] === w.c[a.q]).sort((x, y) => Q.dist(x.o, a.o) - Q.dist(y.o, a.o)).slice(0, 2)) { const n = Math.min(a.id, b.id) + "-" + Math.max(a.id, b.id); if (ya.has(n)) continue; ya.add(n); w.rutas.push({ n, a, b }); }
  w.rutas = w.rutas.slice(0, 14); const bor = []; for (const q of w.hondo[1]) { const x = q % W, y = q / W | 0; if (x < 2 || y < 2 || x > W - 3 || y > H - 3) bor.push(q); }
  /* barcos que pasan de largo, de un borde al otro */
  for (let i = 0; i < 3 && bor.length > 8; i++) { const a = bor[Math.floor(hz(i, 1, w.z) * bor.length)], b = bor.filter(q => w.c[q] === w.c[a]).sort((x, y) => Math.abs(Math.hypot(px(x) - px(a), py(x) - py(a)) - 560) - Math.abs(Math.hypot(px(y) - px(a), py(y) - py(a)) - 560))[0]; if (b !== undefined && b !== a) w.rutas.push({ n: "L" + i, qa: a, qb: b, lejos: 1 }); }
  return w.pto = l;
}
/* los caminos se calculan de a uno por cuadro, para que nunca se trabe */
function via(n, a, b, tope, f) { const r = M.rut.get(n); if (r !== undefined) return r; M.rut.set(n, 0); M.cola.push(() => { const c = camino(a, b, tope); M.rut.set(n, c && c.length > 2 ? f(c) : null); }); return 0; }
/* dónde pesca un bote en cada salida */
function pesca(p, k, c) { const n = "p" + p.id + ":" + p.t.fx + "," + p.t.fy + ":" + k + ":" + c % 5, r = M.rut.get(n); if (r !== undefined) return r; const S = Q.S, x0 = p.q % W, y0 = p.q / W | 0, l = []; for (let b = -11; b < 12; b++) for (let a = -11; a < 12; a++) { const X = x0 + a, Y = y0 + b, q = Y * W + X, d = Math.hypot(a, b); if (X > 0 && Y > 0 && X < W && Y < H && d > 3.5 && d < 11 && S.orig[q] < 2 && M.c[q] === M.c[p.q] && M.d[q] > 1 && !M.no[q]) l.push(q); }
  if (!l.length) { M.rut.set(n, null); return null; } return via(n, p.q, l[Math.floor(hz(p.sem, k, c % 5 + 9) * l.length)], 2600, c => curva(c, p.t.fx + p.t.a * 6, p.t.fy + p.t.b * 6 + 2)); }

/* ---------- la orilla de cada pueblo: puntos de tierra justo al lado del agua ---------- */
function costa(o, id, r) {
  const S = Q.S, k = id + ":" + r + ":" + Math.floor(S.dia / 40), v = M.cos.get(id); if (v && v.k === k) return v.l; const l = []; for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) { const X = o.x + a, Y = o.y + b, d = Math.hypot(a, b); if (X < 1 || Y < 1 || X >= W - 1 || Y >= H - 1 || d > r || d < 2) continue; const q = Y * W + X; if (S.orig[q] < 2 || S.ter[q] === 10 || S.ter[q] === 6 || S.sobre[q]) continue;
    for (const [e, f] of V8.slice(0, 4)) { const j = (Y + f) * W + X + e, t = S.orig[j]; if (t > 1 && t !== 10) continue; let x = px(q), y = py(q), n = 0; if (mojado(x, y)) break; while (n < 13 && !mojado(x, y)) { x += e; y += f; n++; } if (n >= 13) continue; l.push({ x: x - e * 3, y: y - f * 3, e, f, q: j, mar: t < 2, h: hz(q, id, 5) }); break; } }
  l.sort((a, b) => a.h - b.h); const u = []; for (const c of l) if (u.length < 16 && !u.some(v => Math.hypot(v.x - c.x, v.y - c.y) < 13)) u.push(c); M.cos.set(id, { k, l: u }); return u;
}
const gente = (g, x, y, c, s, som) => { x = Math.round(x); y = Math.round(y) - (s || 0); g.fillStyle = "#1a1720"; g.fillRect(x, y + 1, 2, 1); g.fillStyle = c; g.fillRect(x, y - 2, 2, 3); g.fillStyle = "#e8b98d"; g.fillRect(x, y - 4, 2, 2); if (som) { g.fillStyle = "#d9b45a"; g.fillRect(x - 1, y - 5, 4, 1); g.fillRect(x, y - 6, 2, 1); } };
const cana = (g, x, y, e, f, F, k) => { x = Math.round(x) + (e < 0 ? 0 : 1); y = Math.round(y) - 3; const D = e || (k & 1 ? 1 : -1), t = (F + k * 7) % 46, pica = t > 41, X = x + D * 8, Y = y + (f ? f * 6 : 5) + (pica ? 1 : 0); g.fillStyle = "#5a3d28"; for (let i = 1; i < 7; i++) g.fillRect(x + D * i, y - Math.round(i * (pica ? .4 : .75)), 1, 1); g.fillStyle = "rgba(240,244,246,.55)"; for (let i = y - 4; i < Y; i += 2) g.fillRect(x + D * 7, i, 1, 1); g.fillStyle = pica ? "#e6f6f8" : "#d8432f"; g.fillRect(X - D, Y, pica ? 3 : 1, 1); };
function trabaja(g, o, id, F, cosas, pon, pe, z) {
  const S = Q.S, c = costa(o, id, 7 + Math.min(2, o.et || 0)); if (!c.length) return; const inv = Q.estacion() === 3, mal = S.clima === "tormenta", sal = o.pr && (o.pr.sal || 0) > .4; let n = Math.round((pe * 2.6 + (o.hambre > .25 ? 2 : 0) + (o.et || 0) * .6) * (inv ? .3 : 1) * (S.clima === "lluvia" ? .6 : 1)); if (o.peste || mal || (S.ejercitos || []).some(e => e.sitio && e.d === o.id)) n = 0; n = Math.min(9, n, c.length);
  if (z < 1.1) n = Math.min(n, 4);
  c.forEach((p, i) => { const a = S.agua[p.q], sucia = a && a.n > 9; if (i >= n) { if (!inv && pe > .5 && p.mar && i < n + 2) cosas.push([p.y, () => pon(i & 1 ? "mr_redes" : "mr_canasto", "", p.x - p.e * 5, p.y - p.f * 5)]); return; } if (sucia) return; const k = Math.floor(p.h * 977) + id, col = EL[k % 6], ofi = sal && p.mar && i % 4 === 2 ? 4 : i % 5 === 1 && p.mar ? 1 : i % 5 === 3 ? 2 : 0;
    cosas.push([p.y, () => { const x = p.x, y = p.y, t = (F + k * 5) % 40;
      if (ofi === 0) { gente(g, x, y, col, 0, k & 1); cana(g, x, y, p.e, p.f, F, k); if (k % 3 === 0) pon("mr_canasto", "", x - (p.e || 1) * 5, y + 1); }
      else if (ofi === 1) { gente(g, x, y, col, t < 4 ? 1 : 0, 1); if (t < 26) { const u = Math.min(1, t / 5), R = 2 + u * 5, X = x + (p.e || .5) * (4 + u * 8), Y = y + (p.f ? p.f * (3 + u * 7) : 2) - Math.sin(u * 3.14) * 6; g.fillStyle = u < 1 ? "rgba(236,228,205,.9)" : "rgba(230,240,236,.45)"; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; g.fillRect(Math.round(X + Math.cos(a) * R), Math.round(Y + Math.sin(a) * R * .55), 1, 1); if (i % 3 === 0) g.fillRect(Math.round(X + Math.cos(a) * R * .5), Math.round(Y + Math.sin(a) * R * .28), 1, 1); } } else { g.fillStyle = "#cbd6da"; g.fillRect(Math.round(x + (p.e || 1) * 3), Math.round(y - 1), 3, 2); } }
      else if (ofi === 2) { const X = x + Math.sin(t / 40 * 6.283) * 5; if (mojado(X, y)) gente(g, x, y, col, 0); else { gente(g, X, y, col, t % 20 < 3 ? -1 : 0); g.fillStyle = "#9a6238"; g.fillRect(Math.round(X) - 2, Math.round(y) - 1, 2, 2); } }
      else { g.fillStyle = "#f6f3ea"; for (let i = 0; i < 3; i++) { const X = Math.round(x - p.e * 5 - 4 + i * 4), Y = Math.round(y - p.f * 5 + (i & 1)); g.fillRect(X, Y, 3, 1); g.fillRect(X + 1, Y - 1, 1, 1); } gente(g, x, y, col, 0, 1); g.fillStyle = "#7a5230"; g.fillRect(Math.round(x + 2 + (t >> 1) % 3), Math.round(y) - 2, 3, 1); } }]); });
}

/* ---------- muelles ---------- */
function amarra(t, k) { const i = 7 + (k >> 1) * 10; return i > t.L - 1 ? null : t.a ? [t.x + t.a * i, t.y + (k & 1 ? -3 : 9)] : [t.x + (k & 1 ? -7 : 8), t.y + t.b * i + 2]; }
function muelle(g, p, F, ms, pon, cosas, z, quieto) {
  const t = p.t, an = p.et > 2 ? 5 : p.et ? 4 : 3, L = t.L, S = Q.S, calma = S.clima !== "tormenta";
  cosas.push([Math.min(t.y, t.fy) - 6, () => {
    if (t.a) { const x = t.a > 0 ? t.x - 3 : t.x - L, y = t.y - 2; g.fillStyle = "rgba(10,28,44,.35)"; g.fillRect(x, y + an, L + 3, 3); g.fillStyle = "#4d3522"; for (let i = 1; i < L + 3; i += 6) g.fillRect(x + i, y + an, 1, 3); g.fillStyle = "#a87c4f"; g.fillRect(x, y, L + 3, an); g.fillStyle = "#855c37"; for (let i = 0; i < L + 3; i += 3) g.fillRect(x + i, y, 1, an); g.fillStyle = "#6b4a2f"; g.fillRect(x, y + an - 1, L + 3, 1); if (p.et > 2) { g.fillStyle = "#a87c4f"; g.fillRect(t.fx - (t.a > 0 ? 4 : 1), y - 6, 6, 17); g.fillStyle = "#855c37"; for (let i = 0; i < 17; i += 3) g.fillRect(t.fx - (t.a > 0 ? 4 : 1), y - 6 + i, 6, 1); g.fillStyle = "#4d3522"; for (const i of [0, 5]) g.fillRect(t.fx - (t.a > 0 ? 4 : 1) + i, y + 11, 1, 3); } }
    else { const x = t.x - 2, y = t.b > 0 ? t.y - 3 : t.y - L; g.fillStyle = "rgba(10,28,44,.35)"; g.fillRect(x + an, y + 2, 2, L + 2); g.fillStyle = "#a87c4f"; g.fillRect(x, y, an, L + 3); g.fillStyle = "#855c37"; for (let i = 0; i < L + 3; i += 3) g.fillRect(x, y + i, an, 1); g.fillStyle = "#4d3522"; for (let i = 2; i < L + 3; i += 6) { g.fillRect(x - 1, y + i, 1, 3); g.fillRect(x + an, y + i, 1, 3); } if (t.b > 0) g.fillRect(x, y + L + 3, an, 2); if (p.et > 2) { const Y = t.fy - 3; g.fillStyle = "#a87c4f"; g.fillRect(x - 6, Y, an + 12, 5); g.fillStyle = "#855c37"; for (let i = 0; i < an + 12; i += 3) g.fillRect(x - 6 + i, Y, 1, 5); g.fillStyle = "#4d3522"; g.fillRect(x - 6, Y + 5, 1, 2); g.fillRect(x + an + 5, Y + 5, 1, 2); } }
  }]);
  const Yb = Math.max(t.y, t.fy) + 1; if (p.et) cosas.push([Yb, () => pon("mr_cajas", "", t.x - t.a * 7 + (t.b ? 7 : 0), t.y - t.b * 5 - (t.a ? 1 : 0))]); if (p.et > 1 && p.pe > .5) cosas.push([Yb - 1, () => pon("mr_redes", "", t.x - t.a * 9 - (t.b ? 10 : 0), t.y - t.b * 6 + (t.a ? 9 : 0))]);
  if (p.et > 2) cosas.push([Yb + 1, () => { const X = t.x + t.a * (L - 7), Y = t.y + t.b * (L - 9), s = Math.round(Math.sin(ms / 1100 + p.sem) * 1.4), c = Math.floor(F / 3 + p.sem) % 24; g.fillStyle = "#5a3d28"; g.fillRect(X, Y - 15, 2, 15); for (let i = 0; i < 9; i++) g.fillRect(X + i, Y - 15 - (i >> 2), 1, 2); g.fillStyle = "#cbb48b"; const h = c < 12 ? c : 24 - c; g.fillRect(X + 8, Y - 15, 1, 4 + (h >> 1)); g.fillStyle = "#9a6238"; g.fillRect(X + 6 + (quieto ? 0 : s), Y - 11 + (h >> 1), 5, 4); g.fillStyle = "#5f3b26"; g.fillRect(X + 6 + (quieto ? 0 : s), Y - 9 + (h >> 1), 5, 1); }]);
  if (z < 1 || !calma) return; const n = Math.min(5, Math.round(p.pe + p.et)); if (quieto) return;
  for (let k = 0; k < n; k++) { const u = (F * .7 + k * 23 + p.sem) % 74 / 74, m = u < .5 ? u * 2 : 2 - u * 2, i = -2 + m * (L - 3), x = t.x + t.a * i + (t.b ? -1 + (k & 1) : 0), y = t.y + t.b * i + (t.a ? (k & 1) : 0); cosas.push([Yb + 2, () => { gente(g, x, y, EL[(k + p.sem) % 6], F + k & 1); if (u > .5) { g.fillStyle = k & 1 ? "#4a6fa5" : "#c9d6de"; g.fillRect(Math.round(x) - 1, Math.round(y) - 6, 4, 2); } }]); }
  if (Q.estacion() !== 3 || p.et > 1) cosas.push([Yb + 3, () => { const x = t.fx - t.a * 2 - (t.b ? 1 : 0), y = t.fy - t.b * 2; gente(g, x, y, EL[p.sem % 6], 0, 1); cana(g, x, y, t.a, t.b, F, p.sem); }]);
}
/* cuántos botes tiene y cuántos salen hoy */
const flota = p => Math.min(5, 1 + p.et + (p.pe > 1.6 ? 1 : 0)), salen = p => { const S = Q.S, a = S.agua[p.q]; if (p.o.peste || S.ejercitos.some(e => e.sitio && e.d === p.id)) return 0; return Math.round(flota(p) * (Q.estacion() === 3 ? .4 : a && a.n > 9 ? .3 : 1)); };

let calma = 1, antes = 0, vistos = [];
const estela = (g, x, y, d, n) => { g.fillStyle = "rgba(226,244,246,.5)"; const s = d < 0 ? 1 : -1; for (let i = 0; i < n; i++) { g.fillRect(Math.round(x + s * (4 + i * 3)), Math.round(y + 1 + (i & 1)), 2, 1); } };
const gaviota = (g, x, y, F, k) => { x = Math.round(x); y = Math.round(y); g.fillStyle = "#f8fafb"; g.fillRect(x, y, 1, 1); const a = (F + k) % 4 < 2 ? -1 : 0; g.fillRect(x - 2, y + a, 2, 1); g.fillRect(x + 1, y + a, 2, 1); };
function pinta(g, o) {
  const { cosas, encima, ve, ms, F, z, quieto, pon: P0 } = o, S = Q.S; if (!S || z < .45) return; mundo(); const l = puertos(); vistos = []; if (M.cola.length) M.cola.shift()();
  calma += ((S.clima === "tormenta" ? 0 : 1) - calma) * Math.min(1, Math.abs(ms - antes) / 1400); antes = ms; const T = ms / 1000, mira = (x, y, n, t) => vistos.push({ x: x / TP - .5, y: y / TP - .5, n, t }), pon = P0, clara = (a, f) => { if (a > .97) return f(); if (a < .03) return; g.save(); g.globalAlpha = a; f(); g.restore(); };
  /* rocas, islotes, naufragios y algas */
  for (const d of M.deco) { if (!ve(d.x, d.y, 16) || d.k !== "algas" && l.some(p => Math.hypot(p.t.fx - d.x, p.t.fy - d.y) < 27 || Math.hypot(p.t.x - d.x, p.t.y - d.y) < 24 || p.fa && Math.hypot(p.fa[0] - d.x, p.fa[1] - d.y) < 18)) continue; if (d.k === "algas") { if (z >= 1) { g.fillStyle = "rgba(34,84,74,.5)"; for (let i = 0; i < 9; i++) { const X = d.x + Math.sin(i * 2.3 + d.f) * 9, Y = d.y + Math.cos(i * 1.7 + d.f) * 6, s = quieto ? 0 : Math.round(Math.sin(T * .9 + i)); if (mar2(X, Y)) { g.fillRect(Math.round(X) + s, Math.round(Y), 1, 1); g.fillRect(Math.round(X), Math.round(Y) + 1, 1, 2); } } } continue; }
    cosas.push([d.y, () => { pon("mr_" + d.k, "", d.x, d.y); const a = d.k.startsWith("islote") ? 9 : d.k === "roca" ? 4 : 7, f = (F + d.f) % 6; g.fillStyle = "rgba(230,246,248," + (f < 3 ? .7 : .4) + ")"; for (let i = -a; i <= a; i += 2) g.fillRect(Math.round(d.x + i), Math.round(d.y + 3 + (i + f & 2 ? 1 : 0)), 2, 1); if (d.k !== "roca" && !quieto && z >= 1 && d.f % 2) for (let i = 0; i < 2; i++) gaviota(g, d.x + Math.cos(T * .5 + i * 3 + d.f) * 13, d.y - 11 + Math.sin(T * .5 + i * 3 + d.f) * 4, F, i); }]);
    if (d.k !== "roca") mira(d.x, d.y, d.k === "naufragio" ? "Naufragio" : d.k === "rocas" ? "Rocas" : "Islote", d.k === "naufragio" ? "Nadie recuerda su nombre. Los peces sí." : d.k === "rocas" ? ["Los barcos las rodean de memoria.", "Con la marea baja, los niños buscan cangrejos aquí."][d.f % 2] : ["Ahí viven dos gaviotas y un árbol con mucho carácter.", "Alguien dejó una silla mirando al oeste.", "Los pescadores almuerzan aquí cuando no pica nada."][d.f % 3]); }
  /* puertos y sus botes de pesca */
  for (const p of l) { const t = p.t, s = p.o, fl = flota(p), sa = quieto ? 0 : salen(p); if (ve(t.x, t.y, 60)) { muelle(g, p, F, ms, pon, cosas, z, quieto); mira(t.fx, t.fy, p.et > 2 ? "Puerto de " + nom(s) : "Muelle de " + nom(s), p.pe > 1.5 ? "Huele a pescado hasta en los libros de cuentas." : "Siempre hay alguien mirando el agua, por si acaso."); }
    /* faro sobre una roca y boyas, en los puertos grandes */
    if (p.et > 2) { if (p.fa === undefined) { p.fa = null; for (let i = 0; i < 40 && !p.fa; i++) { const a = i * 2.4 + p.sem, r = 30 + i, x = t.fx + Math.cos(a) * r, y = t.fy + Math.sin(a) * r, q = Math.floor(y / TP) * W + Math.floor(x / TP); if (x > 20 && y > 20 && x < W * TP - 20 && y < H * TP - 20 && M.d[q] >= 2 && Q.S.orig[q] < 2 && mar2(x - 8, y) && mar2(x + 8, y) && mar2(x, y + 5)) p.fa = [Math.round(x), Math.round(y)]; } } if (p.fa && ve(p.fa[0], p.fa[1], 60)) { const [x, y] = p.fa, luz = !quieto && (S.clima !== "despejado" && S.clima !== "sequia" || Q.estacion() > 1); cosas.push([y + 2, () => { pon(luz ? "mr_faro" : "mr_faro0", "", x, y); g.fillStyle = "rgba(230,246,248,.6)"; for (let i = -6; i <= 6; i += 2) g.fillRect(x + i, y + 3 + ((F + i) & 2 ? 1 : 0), 2, 1); }]); if (luz) encima.push(() => { const a = T * .9 + p.sem, c = Math.cos(a), h = Math.sin(a); g.fillStyle = "rgba(255,236,160,.15)"; for (let i = 0; i < 13; i++) g.fillRect(Math.round(x + c * (4 + i * 3)) - 2, Math.round(y - 9 + h * i * 1.1 - i * .2), 4, 3 + (i >> 1)); }); mira(x, y - 4, "Faro de " + nom(s), "Su luz ayuda a volver a quien se quedó pescando de más."); } }
    if (!ve(t.x, t.y, 130)) continue;
    for (let k = 0; k < fl; k++) { const am = amarra(t, k), D = 58 + hz(p.sem, k, 1) * 26, u0 = T / D + hz(p.sem, k, 2), c = Math.floor(u0), u = u0 - c, ruta = k < sa ? pesca(p, k, c) : null, fu = ruta && u > .16 && u < .96, dib = k % 3 === 2 ? "mr_remo" : "mr_bote";
      if (am && (!fu || calma < .97)) { const m = quieto ? 0 : Math.sin(T * 1.3 + k * 2) * .8; if (ve(am[0], am[1], 12)) cosas.push([am[1] + 3, () => clara(fu ? 1 - calma : 1, () => pon(dib, "", am[0] + m, am[1] + 1, k & 1))]); }
      if (!fu) continue; const f = u < .4 ? 0 : u < .74 ? 1 : 2, q = en(ruta, f === 0 ? (u - .16) / .24 : f === 1 ? 1 : 1 - (u - .74) / .22), x = q[0] + (f === 1 ? Math.sin(T * .35 + k) * 5 : 0), y = q[1] + (f === 1 ? Math.cos(T * .27 + k) * 3 : 0), dx = f === 2 ? -q[2] : f === 1 ? Math.cos(T * .35 + k) : q[2]; if (!ve(x, y, 24)) continue;
      cosas.push([y, () => clara(calma, () => { const b = Math.sin(T * 2 + k * 3) > .3 ? -1 : 0; if (f !== 1) estela(g, x, y, dx, 4); if (f === 1) { const n = (T * .16 + k * .37) % 1; if (n < .7) { const R = 3 + Math.min(1, n * 5) * 5; g.fillStyle = "rgba(236,244,240,.45)"; for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283; g.fillRect(Math.round(x + 9 + Math.cos(a) * R), Math.round(y + 2 + Math.sin(a) * R * .5), 1, 1); } } } pon(f === 2 ? "mr_carga" : dib, "", x, y + b, dx < 0); })]);
      if (f && z >= 1) encima.push(() => { if (calma < .5) return; for (let i = 0; i < 3; i++) { const a = T * (.9 + i * .13) + i * 2.1 + k; gaviota(g, x + Math.cos(a) * (8 + i * 2), y - 11 + Math.sin(a) * 4, F, i + k); } });
      mira(x, y, "Bote de " + nom(s), f === 0 ? "Sale temprano. Alguien olvidó la carnada." : f === 1 ? "Pescan en silencio. Las gaviotas, no." : "Vuelve a " + nom(s) + " con las redes llenas."); } }
  if (quieto) return;
  /* barcos entre puertos, y los que pasan de largo */
  const gu = k => k >= 0 && S.reinos[k] && Object.keys(S.reinos[k].guerra || {}).length > 0;
  for (const r of M.rutas) { const A = r.a, B = r.b, n = "r" + r.n + (A ? A.t.fx + "," + B.t.fx + "," + A.t.fy + "," + B.t.fy : ""), c = A ? via(n, A.q, B.q, 1e6, c => curva(c, A.t.fx + A.t.a * 9, A.t.fy + A.t.b * 9 + 2, B.t.fx + B.t.a * 9, B.t.fy + B.t.b * 9 + 2)) : via(n, r.qa, r.qb, 1e6, c => curva(c)); if (!c || c.L < 60) continue; const h = Math.abs(r.n.split("").reduce((a, c) => a * 31 + c.charCodeAt(0) | 0, 7)) % 997;
    if (A && ((A.o.peste || B.o.peste) || gu(A.col) && h % 3 === 0)) continue; const v = 8 + h % 4, via1 = c.L / v, esp = A ? 14 : 30 + h % 30, D = 2 * (via1 + esp), u = (T + h * 7) % D, ida = u < via1 + esp, w = ida ? u : u - via1 - esp, t = Math.min(1, w / via1), par = w >= via1, q = en(c, ida ? t : 1 - t), x = q[0], y = q[1], dx = ida ? q[2] : -q[2]; if (!A && par) continue; if (!ve(x, y, 30)) continue;
    const og = A ? ida ? A : B : null, de = A ? ida ? B : A : null, col = !A ? ["#cfc6b0", "#b9a2c9", "#a5bcb2"][h % 3] : og.col < 0 ? "#e9b94f" : o.color(og.col), gr = !A || A.et + B.et > 4, dib = A && gu(og.col) ? "mr_guerra" : gr ? "mr_barco" : "mr_velero", fade = A ? 1 : Math.min(1, t * 14, (1 - t) * 14);
    cosas.push([y + 2, () => clara((A ? Math.max(calma, par ? 1 : 0) : .35 + calma * .65) * fade, () => { const b = Math.sin(T * 1.4 + h) > 0 ? -1 : 0; if (!par) { estela(g, x - (dx < 0 ? -3 : 3), y, dx, gr ? 7 : 5); g.fillStyle = "rgba(236,248,250,.7)"; g.fillRect(Math.round(x + (dx < 0 ? -1 : 1) * (gr ? 8 : 5)), Math.round(y + 2), 2, 1); } g.fillStyle = "rgba(10,28,44,.3)"; g.fillRect(Math.round(x - (gr ? 7 : 4)), Math.round(y + 3), gr ? 14 : 8, 1); pon(dib, col, x, y + b, dx < 0); })]);
    mira(x, y - 4, !A ? "Barco de muy lejos" : gu(og.col) ? "Barco armado de " + nom(og.o) : gr ? "Barco de " + nom(og.o) : "Velero de " + nom(og.o), !A ? "Pasa de largo. Saludan desde la cubierta, en un idioma que no conoces." : par ? "Descansa antes de volver a salir." : ["Va hacia " + nom(de.o) + ". A bordo discuten sobre el almuerzo.", "Va hacia " + nom(de.o) + " con viento a favor.", "Lleva cartas para " + nom(de.o) + ". Dos ya están mojadas."][h % 3] + (gu(og.col) ? " Lleva escudos en la borda: su reino está en guerra." : "")); }
  /* ballenas, delfines y cardúmenes */
  if (z >= .9 && calma > .5) for (let k = 0; k < 26; k++) { const D = 17 + k % 5 * 3, u0 = T / D + hz(k, 3, M.z), c = Math.floor(u0), u = u0 - c, r = hz(k, c % 997, M.z + 1), fr = Q.estacion() > 1, ti = r < (fr ? .3 : .16) ? 2 : r < .6 ? 0 : 1, li = M.hondo[ti === 2 ? 1 : 0]; if (li.length < 20) continue; const q = li[Math.floor(hz(k, c % 997, M.z + 2) * li.length)], s = hz(k, c % 997, 9) < .5 ? -1 : 1, x = px(q) + s * u * (ti === 1 ? 26 : 46), y = py(q) + Math.sin(u * 5 + k) * 3; if (!ve(x, y, 26) || !mar2(x + 8, y) || !mar2(x - 8, y)) continue;
    if (ti === 0) { cosas.push([y, () => { for (let i = 0; i < 3; i++) { const w = u * 9 + i * .31, f = w % 1; if (f > .55) continue; const a = f / .55, X = x - s * i * 9 + s * a * 8, Y = y + (i & 1) * 4 - Math.sin(a * 3.14) * 6; if (!mar2(X, y)) continue; g.fillStyle = "rgba(230,246,248,.7)"; if (a < .2 || a > .8) g.fillRect(Math.round(X) - 2, Math.round(y + (i & 1) * 4) + 1, 5, 1); pon("mr_delfin", "", X, Y, s > 0); } }]); mira(x, y, "Delfines", "Van apurados a ninguna parte."); }
    else if (ti === 1) { const a = Math.min(1, u * 6, (1 - u) * 6); g.fillStyle = "rgba(14,44,66," + (.45 * a).toFixed(2) + ")"; for (let i = 0; i < 22; i++) { const b = i * 2.4 + T * .5, R = 3 + i % 6 * 1.7; g.fillRect(Math.round(x + Math.cos(b) * R * 1.5), Math.round(y + Math.sin(b) * R * .7), 2, 1); } g.fillStyle = "rgba(214,232,236," + (.7 * a).toFixed(2) + ")"; const b = F % 22 * 2.4 + T * .5; g.fillRect(Math.round(x + Math.cos(b) * 8), Math.round(y + Math.sin(b) * 4), 2, 1); }
    else { cosas.push([y, () => { if (u < .72) { const a = Math.min(1, u * 8), so = u * 4 % 1; g.save(); g.globalAlpha = a; pon("mr_lomo", "", x, y, s < 0); g.restore(); g.fillStyle = "rgba(230,246,248,.6)"; g.fillRect(Math.round(x) - 8, Math.round(y) + 3, 16, 1); if (so < .4) for (let i = 0; i < 7; i++) { g.fillStyle = "rgba(240,250,252," + (.85 - so * 1.8).toFixed(2) + ")"; const X = x + s * 3; g.fillRect(Math.round(X + (i - 3) * so * 3), Math.round(y - 4 - Math.min(9, so * 34) + Math.abs(i - 3)), 1, 2); } } else if (u < .9) { const a = (u - .72) / .18; pon("mr_cola", "", x + s * 5, y + 1 + a * 3); g.fillStyle = "rgba(230,246,248,.8)"; for (let i = -5; i < 6; i += 2) g.fillRect(Math.round(x + s * 5 + i), Math.round(y + 3 + (i & 2 ? 1 : 0)), 2, 1); } }]); if (u < .9) mira(x, y, "Ballena", "Canta tan grave que se siente en las ruedas."); } }
  /* gente que trabaja en la orilla, en el mar y en los ríos */
  if (z >= .9) { for (const s of S.pueblos) if (!s.ruina && (s.pr.pescado || 0) > .2 && ve((s.x + .5) * TP, (s.y + .5) * TP, 84)) trabaja(g, s, s.id, F, cosas, pon, s.pr.pescado, z); if (S.P && raiz.QCB) raiz.QCB.todas().forEach((b, i) => { const n = b.gente && b.gente.pescador || 0; if (n && ve((b.x + .5) * TP, (b.y + .5) * TP, 84)) trabaja(g, b, 900 + i, F, cosas, pon, Math.min(2.4, n * .35), z); }); }
}
/* ¿el pueblo ya tiene su muelle dibujado aquí? El de río se sigue pintando como antes */
const tiene = s => !!(M && M.pto && M.pto.some(p => p.o === s));
/* lo que se ve en el agua, para tocarlo: solo da una frase */
raiz.QMR = { SP, pinta, tiene, lista: () => vistos, mundo, puertos };
})(window);
