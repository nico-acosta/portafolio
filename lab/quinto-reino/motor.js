/* Quinto Reino: motor. Mundo, economía, reinos y mercader. No toca la pantalla, así que se puede probar con Node. */
(function (raiz) {
"use strict";
const D = raiz.QD || require("./datos.js");
const W = 112, H = 112, N = W * H, VERSION = "0.69.0";
const T = { MAR: 0, COSTA: 1, ARENA: 2, PASTO: 3, BOSQUE: 4, COLINA: 5, MONTE: 6, NIEVE: 7, DESIERTO: 8, PANTANO: 9, RIO: 10, TRIGO: 11, QUEMADO: 12, TALADO: 13, LAVA: 14, BASALTO: 15, INUNDADO: 16, SECO: 17 };
const COSTO = [Infinity, Infinity, 1.7, 1.3, 2.1, 2.3, 8, 2.7, 2, 3.2, 15, 1.4, 1.4, 1.5, 40, 3, 7, 1.5];
const LB = D.LB, B = D.BIENES, ANIO = 120;
/* las mercancías nuevas entran a la lista cuando el mundo las descubre. Todos los módulos comparten esta misma lista */
function bienes() { const l = Object.keys(B).filter(b => !B[b].nu || S && S.cie && S.cie.bie.includes(b)); LB.splice(0, LB.length, ...l); }
let S = null, cacheR = {};
const CU = () => raiz.QC;
const VI = () => raiz.QV; /* la naturaleza y la gente viven en vida.js */

/* ---------- utilidades ---------- */
function rnd() { let t = (S.r = (S.r + 0x6D2B79F5) | 0); t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
const ent = (a, b) => a + Math.floor(rnd() * (b - a + 1));
const elige = a => a[Math.floor(rnd() * a.length)];
const lim = (v, a, b) => v < a ? a : v > b ? b : v;
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const idx = (x, y) => y * W + x;
const dentro = (x, y) => x >= 0 && y >= 0 && x < W && y < H;
const nid = () => ++S.nid;
const estacion = () => Math.floor((S.dia % ANIO) / 30);
const anio = () => S.anio0 + Math.floor(S.dia / ANIO);
const mundo = k => S.rasgos.includes(k);

/* ---------- terreno ---------- */
function ruido(sem) {
  const h = (x, y) => { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(sem, 1274126177); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
  const v = (x, y) => { const a = Math.floor(x), b = Math.floor(y); let u = x - a, w = y - b; u = u * u * (3 - 2 * u); w = w * w * (3 - 2 * w); return (h(a, b) * (1 - u) + h(a + 1, b) * u) * (1 - w) + (h(a, b + 1) * (1 - u) + h(a + 1, b + 1) * u) * w; };
  return (x, y, e) => { let s = 0, m = 0, am = 1; for (let o = 0; o < 4; o++) { s += v(x / e + o * 37, y / e + o * 91) * am; m += am; am *= .5; e /= 2; } return s / m; };
}
function terreno() {
  const a = ruido(ent(1, 1e8)), hu = ruido(ent(1, 1e8)), cr = ruido(ent(1, 1e8)), te = ruido(ent(1, 1e8));
  const alt = new Float32Array(N), ter = new Array(N);
  const cx = W / 2 + ent(-8, 8), cy = H / 2 + ent(-8, 8), ex = .8 + rnd() * .35;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const d = Math.hypot((x - cx) / (W / 2) * ex, (y - cy) / (H / 2));
    const borde = Math.min(x, y, W - 1 - x, H - 1 - y);
    let e = a(x, y, 34) * 1.05 + .17 - Math.pow(d, 2.4) * .42; if (borde < 5) e -= (5 - borde) * .07;
    const cresta = 1 - Math.abs(cr(x + 200, y, 26) * 2 - 1); e += Math.max(0, cresta - .86) * 1.5 * (e > .5 ? 1 : 0);
    alt[idx(x, y)] = e;
    const hum = hu(x, y, 22), tmp = y / H * .62 + te(x, y, 30) * .5;
    let t;
    if (e < .4) t = T.MAR; else if (e < .455) t = T.COSTA; else if (e < .475) t = T.ARENA;
    else if (e > .79) t = T.MONTE; else if (e > .705) t = T.COLINA;
    else if (tmp < .33) t = T.NIEVE; else if (tmp > .72 && hum < .47) t = T.DESIERTO;
    else if (hum > .66 && e < .56) t = T.PANTANO; else if (hum > .53) t = T.BOSQUE; else t = T.PASTO;
    ter[idx(x, y)] = t;
  }
  /* ríos: bajan de la montaña al mar por el vecino más bajo */
  const altas = []; for (let i = 0; i < N; i++) if (ter[i] === T.MONTE || ter[i] === T.COLINA) altas.push(i);
  let rios = 0;
  for (let n = 0; n < 60 && rios < 7 && altas.length; n++) {
    let p = elige(altas); const cam = [], vis = new Set(); let ok = false;
    while (cam.length < 150) {
      vis.add(p); cam.push(p); const x = p % W, y = (p / W) | 0;
      if (ter[p] <= T.COSTA || (ter[p] === T.RIO && cam.length > 1)) { ok = true; break; }
      let m = -1, mv = 9;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const q = idx(x + dx, y + dy); if (!dentro(x + dx, y + dy) || vis.has(q)) continue; const v = alt[q] + rnd() * .012; if (v < mv) { mv = v; m = q; } }
      if (m < 0) break; p = m;
    }
    if (ok && cam.length > 13) { rios++; cam.forEach(q => { if (ter[q] > T.COSTA) ter[q] = T.RIO; }); }
  }
  return ter;
}
function mayorIsla(ter) {
  const g = new Int16Array(N).fill(-1); let mejor = [], n = 0;
  for (let i = 0; i < N; i++) if (g[i] < 0 && ter[i] > T.COSTA) {
    const c = [i]; g[i] = n;
    for (let k = 0; k < c.length; k++) { const x = c[k] % W, y = (c[k] / W) | 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const q = idx(x + dx, y + dy); if (dentro(x + dx, y + dy) && g[q] < 0 && ter[q] > T.COSTA) { g[q] = n; c.push(q); } } }
    if (c.length > mejor.length) mejor = c; n++;
  }
  return mejor;
}

/* ---------- caminos (A*) ---------- */
function costo(i) { const o = S.sobre[i]; if (o === 1 || o === 4 || o === 5) return .75; if (o === 2) return .85; return COSTO[S.ter[i]]; }
function ruta(a, b) {
  const g = new Float32Array(N).fill(Infinity), de = new Int32Array(N).fill(-1), hp = [], bx = b % W, by = (b / W) | 0;
  const h = i => { const dx = Math.abs(i % W - bx), dy = Math.abs(((i / W) | 0) - by); return .75 * (Math.max(dx, dy) + .41 * Math.min(dx, dy)); };
  const push = (f, i) => { let k = hp.length; hp.push([f, i]); while (k) { const p = (k - 1) >> 1; if (hp[p][0] <= hp[k][0]) break; [hp[p], hp[k]] = [hp[k], hp[p]]; k = p; } };
  const pop = () => { const r = hp[0], u = hp.pop(); if (hp.length) { hp[0] = u; let k = 0; for (;;) { let m = k; const l = 2 * k + 1; if (l < hp.length && hp[l][0] < hp[m][0]) m = l; if (l + 1 < hp.length && hp[l + 1][0] < hp[m][0]) m = l + 1; if (m === k) break; [hp[m], hp[k]] = [hp[k], hp[m]]; k = m; } } return r; };
  g[a] = 0; push(h(a), a);
  while (hp.length) {
    const [f, i] = pop(); if (i === b) break; if (f > g[i] + h(i) + 1e-3) continue;
    const x = i % W, y = (i / W) | 0;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (dx || dy) {
      if (!dentro(x + dx, y + dy)) continue; const q = idx(x + dx, y + dy), c = costo(q); if (c === Infinity) continue;
      const v = g[i] + c * (dx && dy ? 1.41 : 1); if (v < g[q] - 1e-4) { g[q] = v; de[q] = i; push(v + h(q), q); }
    }
  }
  if (g[b] === Infinity) return null;
  const r = []; for (let i = b; i !== a; i = de[i]) r.push(i); r.reverse(); r.c = g[b]; return r;
}
let nR = 0, malas = new Set();
function rutaP(a, b) { const k = a + ">" + b; if (!(k in cacheR)) { if (++nR > 2600) { cacheR = {}; nR = 1; } cacheR[k] = ruta(a, b); } return cacheR[k]; }
/* si una casilla se vuelve difícil, solo se olvidan las rutas que pasan por ahí; unas pocas se revisan cada día por si hay algo mejor */
function revisaRutas() { const m = malas; malas = new Set(); let i = S.dia % 90; for (const k in cacheR) { const r = cacheR[k]; if (i++ % 90 === 0 || !r || m.size && r.some(q => m.has(q))) { delete cacheR[k]; nR--; } } }
const pos = e => idx(e.x, e.y);
function distP(a, b) { const r = rutaP(pos(a), pos(b)); return r ? r.c : Infinity; }
function irA(e, dest) { const r = rutaP(pos(e), typeof dest === "number" ? dest : pos(dest)); if (!r) return false; e.r = r.slice(); e.i = 0; e.ac = 0; return true; }
function mover(e, v) {
  e.px = e.x; e.py = e.y; if (!e.r) return false; let b = v + (e.ac || 0);
  while (e.i < e.r.length) { const c = costo(e.r[e.i]); if (b < c) break; b -= c; const t = e.r[e.i++]; e.x = t % W; e.y = (t / W) | 0; }
  if (e.i >= e.r.length) { e.r = null; e.ac = 0; return true; }
  e.ac = b; return false;
}

/* ---------- crear partida ---------- */
function nombre(usados) { for (;;) { const n = elige(D.SIL_A) + (rnd() < .45 ? elige(D.SIL_B) : "") + elige(D.SIL_C); if (n.length > 4 && n.length < 11 && !usados.has(n)) { usados.add(n); return n; } } }
function monarca(edad) { const f = rnd() < .5; if (mundo("ninos")) edad = ent(9, 17); return { n: elige(f ? D.REYES_F : D.REYES_M) + (rnd() < .4 ? " " + elige(D.APODOS) : ""), f, edad: edad || ent(19, 52), rasgo: elige(Object.keys(D.RASGOS)) }; }
const titulo = k => k.yo ? "tu corona" : (k.rey.f ? "la reina " : "el rey ") + k.rey.n;

function nuevo(semilla, origen, rasgos) {
  semilla = (semilla >>> 0) || 1; cacheR = {}; nR = 0; malas = new Set(); tratos = [];
  S = { v: 1, semilla, r: semilla, nid: 0, dia: 12, anio0: 0, rasgos: [], reinos: [], pueblos: [], caravanas: [], ejercitos: [], bandas: [], fauna: [], inspectores: [], refugiados: [], fuego: {}, quemas: {}, puentes: [], cronica: [], contratos: [], clima: "despejado", climaD: 5, pend: [], cambios: [], sucio: true, dragon: null, vistos: {}, stats: { guerras: 0, caidos: 0, muertos: 0, pestes: 0 } };
  bienes();
  S.anio0 = ent(180, 900);
  S.rasgos = rasgos || (() => { const c = Object.keys(D.MUNDOS), r = []; while (r.length < 2) { const k = elige(c); if (!r.includes(k)) r.push(k); } return r; })();
  let isla; do { S.ter = terreno(); isla = mayorIsla(S.ter); } while (isla.length < N * .34 || isla.length > N * .72);
  S.orig = S.ter.slice(); S.sobre = new Array(N).fill(0);
  poblar(isla); caminos(); producir(); dominios();
  /* animales */
  const pon = (t, n, ok) => { for (let k = 0, i = 0; k < n && i < 4000; i++) { const p = elige(isla); if (ok.includes(S.ter[p])) { S.fauna.push({ t, x: p % W, y: (p / W) | 0, px: p % W, py: (p / W) | 0, h: ent(0, 20) }); k++; } } };
  pon("ciervo", 46, [T.PASTO, T.BOSQUE]); pon("lobo", mundo("lobos") ? 26 : 13, [T.BOSQUE, T.NIEVE]); pon("oso", 6, [T.BOSQUE, T.COLINA, T.NIEVE]); pon("oveja", 26, [T.PASTO]);
  for (let i = 0; i < (mundo("bandas") ? 7 : 3); i++) nuevaBanda();
  if (mundo("dragon")) nacerDragon();
  for (const a of S.reinos) for (const b of S.reinos) if (a.id < b.id) setRel(a, b, ent(-30, 30) - (mundo("rencor") ? 38 : 0));
  sitios(isla); jugador(origen || "panadera"); rivales(); if (VI()) VI().iniciar(); if (CU()) CU().iniciar(); if (raiz.QT) raiz.QT.iniciar(); if (raiz.QZ) raiz.QZ.iniciar(); listas(); if (raiz.QAN) raiz.QAN.iniciar();
  crear.precalentar();
  /* al partir ya oíste los precios de los tres pueblos más cercanos */
  S.pueblos.filter(s => s.id !== S.P.en).sort((a, b) => dist(a, S.P) - dist(b, S.P)).slice(0, 3).forEach(s => { const p = {}; LB.forEach(b => p[b] = +precio(s, b).toFixed(1)); S.P.vis[s.id] = { d: S.dia, p }; });
  cron("Llegas a estas tierras con una carreta y pocas monedas.", "tu");
  return S;
}
const crear = {
  /* el mundo corre solo unos días para que los precios partan con historia */
  precalentar() { const q = S.cronica; for (let i = 0; i < 25; i++) { economia(); caravanasNPC(); S.dia++; } S.cronica = q; visita(); }
};

function poblar(isla) {
  const enIsla = new Uint8Array(N); isla.forEach(i => enIsla[i] = 1);
  const cand = [];
  for (const i of isla) { const x = i % W, y = (i / W) | 0, t = S.ter[i]; if (x < 7 || y < 7 || x > W - 8 || y > H - 8 || ![T.PASTO, T.BOSQUE, T.NIEVE, T.DESIERTO, T.COLINA].includes(t)) continue;
    let f = 0, agua = 0; for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) { const q = S.ter[idx(x + dx, y + dy)]; if (q === T.PASTO) f++; else if (q === T.BOSQUE) f += .5; if (q === T.RIO || q === T.COSTA) agua = 6; if (q === T.MONTE) f -= .6; }
    cand.push({ x, y, v: f + agua + rnd() * 26 }); }
  cand.sort((a, b) => b.v - a.v);
  const us = new Set(), sitios = [];
  for (let min = 21; sitios.length < 4 && min > 6; min -= 2) for (const c of cand) { if (sitios.length >= 4) break; if (sitios.every(s => dist(s, c) >= min + 9)) sitios.push(c); }
  sitios.forEach(c => { const n = nombre(us), k = { id: S.reinos.length, n: nombre(us), rey: monarca(), oro: 400, rel: {}, guerra: {}, tregua: {}, vivo: true, cap: -1, nac: 0 }; S.reinos.push(k); const s = pueblo(c, n, k.id, ent(300, 420), true); k.cap = s.id; });
  let min = 10.5;
  while (S.pueblos.length < 17 && min > 6) { let puso = false; for (const c of cand) { if (S.pueblos.length >= 17) break; if (S.pueblos.some(s => dist(s, c) < min)) continue;
      const cuenta = k => S.pueblos.filter(s => s.k === k.id).length; const k = S.reinos.slice().sort((a, b) => dist(S.pueblos[a.cap], c) + cuenta(a) * 7 - dist(S.pueblos[b.cap], c) - cuenta(b) * 7)[0];
      pueblo(c, nombre(us), k.id, ent(110, 250), false); puso = true; } if (!puso || S.pueblos.length < 17) min -= 1; }
}
function pueblo(c, n, k, pop, cap) {
  const s = { id: S.pueblos.length, x: c.x, y: c.y, n, k, cap0: cap, pop, pop0: pop, st: {}, pr: {}, her: 0, oro: pop * 4, gar: Math.round(pop * .07), muro: cap ? 2 : ent(0, 1), hambre: 0, ira: ent(5, 20), peste: 0, paro: 0, vig: 0, campos: [], sem: ent(1, 1e6) };
  S.pueblos.push(s); S.ter[idx(c.x, c.y)] = S.orig[idx(c.x, c.y)] = T.PASTO;
  return s;
}
function alrededor(s, r) { const c = {}; for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) if (dentro(s.x + dx, s.y + dy)) { const t = S.orig[idx(s.x + dx, s.y + dy)]; c[t] = (c[t] || 0) + 1; } return c; }
/* qué puede dar la tierra alrededor de un pueblo */
function dotes(s) {
  const c = alrededor(s, 6), g = t => (c[t] || 0) / 169, pr = { trigo: g(T.PASTO) * 1.4 + g(T.BOSQUE) * .3 + .3, pescado: g(T.COSTA) * 1.6 + g(T.MAR) * .5 + g(T.RIO) * 1.2, madera: g(T.BOSQUE) * 1.6 + g(T.PASTO) * .1, hierro: g(T.COLINA) * 1.8 + g(T.MONTE) * 2.4, telas: g(T.PASTO) * .7 + g(T.COLINA) * .4 + g(T.NIEVE) * .5, medicina: g(T.PANTANO) * 2.4 + g(T.BOSQUE) * .5 + g(T.NIEVE) * .4, vino: g(T.DESIERTO) * 1.8 + g(T.COLINA) * .8, sal: g(T.COSTA) * .9 + g(T.DESIERTO) * 1.3 + g(T.PANTANO) * .3, joyas: g(T.MONTE) * 1.6 + g(T.COLINA) * .25 };
    for (const b in pr) { pr[b] *= Math.pow(s.pop / 200, .8) * (.7 + rnd() * .6); if (pr[b] < .06) pr[b] = 0; }
  return pr;
}
function producir() {
  for (const s of S.pueblos) {
    const c = alrededor(s, 6), g = t => (c[t] || 0) / 169;
    s.pr = dotes(s);
    s.her = (s.cap0 ? 1 : 0) + (s.pr.hierro > .5 ? .9 : 0);
    /* campos de cultivo alrededor */
    const nC = Math.round(lim(s.pr.trigo * 9, 3, 14)); const cs = [];
    for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) { const m = Math.max(Math.abs(dx), Math.abs(dy)); if (m < 2) continue; const q = idx(s.x + dx, s.y + dy); if ([T.PASTO, T.BOSQUE, T.DESIERTO, T.NIEVE].includes(S.ter[q]) && !S.sobre[q]) cs.push([Math.hypot(dx, dy) + ((dx + dy + 20) % 3) * .3, q]); }
    cs.sort((a, b) => a[0] - b[0]); s.campos = cs.slice(0, nC).map(q => q[1]); s.campos.forEach(q => { S.ter[q] = S.orig[q] = T.TRIGO; });
  }
  /* normaliza cada bien según lo que el mundo consume */
  const sum = f => S.pueblos.reduce((a, s) => a + f(s), 0), pop = sum(s => s.pop), com = pop * .009;
  const fija = (b, tot) => { const t = sum(s => s.pr[b]); if (t < .3) { S.pueblos.slice().sort(() => rnd() - .5).slice(0, 3).forEach(s => s.pr[b] = 1); return fija(b, tot); } S.pueblos.forEach(s => s.pr[b] *= tot / t); (S.nf = S.nf || {})[b] = tot / t; };
  fija("pescado", com * .32); fija("trigo", com * (mundo("fertil") ? 1.16 : 1.0));
  const dem = b => pop / 100 * B[b].dem;
  const herT = (dem("herramientas") + dem("armas") * 1.6) * 1.55, h = sum(s => s.her); S.pueblos.forEach(s => s.her *= herT / h); (S.nf = S.nf || {}).her = herT / h;
  fija("hierro", herT * .55 * 1.35); fija("madera", (dem("madera") + herT * .5) * 1.35);
  for (const b of ["telas", "medicina", "vino", "sal", "joyas"]) fija(b, dem(b) * B[b].sup * 1.12);
  for (const s of S.pueblos) for (const b of LB) s.st[b] = objetivo(s, b) * (.7 + rnd() * .6) * (s.pr[b] > .3 ? 1.5 : 1);
}
function caminos() {
  const ps = S.pueblos, en = [0], fuera = ps.map((_, i) => i).slice(1);
  const traza = (a, b) => { const r = ruta(pos(a), pos(b)); if (!r) return; r.slice(0, -1).forEach(q => { if (S.ter[q] === T.RIO) { if (S.sobre[q] !== 2) { S.sobre[q] = 2; S.puentes.push({ p: q, roto: 0 }); } } else if (!S.sobre[q]) S.sobre[q] = 1; }); };
  while (fuera.length) { let m = [1e9]; for (const a of en) for (const b of fuera) { const d = dist(ps[a], ps[b]); if (d < m[0]) m = [d, a, b]; } traza(ps[m[1]], ps[m[2]]); en.push(m[2]); fuera.splice(fuera.indexOf(m[2]), 1); }
  for (const a of ps) { const v = ps.filter(b => b !== a).sort((p, q) => dist(p, a) - dist(q, a)); traza(a, v[1]); }
  cacheR = {};
}
function dominios() {
  S.dom = new Array(N).fill(-1);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = idx(x, y); if (S.ter[i] <= T.COSTA) continue; let m = 15, k = -1; for (const s of S.pueblos) { const d = Math.hypot(s.x - x, s.y - y); if (d < m) { m = d; k = s.id; } } S.dom[i] = k; }
}
const reinoEn = i => { const s = S.pueblos[S.dom[i]]; return s ? S.reinos[s.k] : null; };

/* ---------- crónica y avisos ---------- */
/* contracciones: ningún texto dice "a el" ni "de el" */
const alDel = t => t.replace(/(^|\s)([Aa]|[Dd]e) el (?=\S)/g, "$1$2l ");
function cron(txt, tipo, culpa) { txt = alDel(txt); S.cronica.push({ d: S.dia, a: anio(), e: estacion(), t: txt, c: tipo || "mundo", u: culpa ? 1 : 0 }); if (S.cronica.length > 420) S.cronica.splice(60, 40); S.nuevas = (S.nuevas || 0) + 1; }
function efecto(x, y, t) { S.cambios.push({ x, y, t }); if (S.cambios.length > 60) S.cambios.shift(); }

/* cada muerte queda en un lugar: vida.js decide si la entierran, la comen o se pudre */
function caen(x, y, n, por, s) { S.stats.muertos += n; if (s) s.tum = (s.tum || 0) + n; if (VI()) VI().muertos(lim(x, 0, W - 1), lim(y, 0, H - 1), n, por, s); }

/* ---------- economía ---------- */
function consumo(s, b) {
  const g = s.dC ? s.dC[b] || 1 : 1; return base0(s, b) * g;
}
function base0(s, b) {
  const c = s.pop * .009;
  if (b === "pan") return c * .52; if (b === "pescado") return c * .24; if (b === "trigo") return c * .55;
  let d = s.pop / 100 * B[b].dem; const g = enGuerra(S.reinos[s.k]);
  if (b === "armas") d *= (g ? 3.5 : 1) * (mundo("hierro") ? 2 : 1);
  if (b === "medicina") d *= 1 + s.peste * 9;
  if (S.moda && S.moda.b === b) d *= 2.4;
  if (b === "hierro") d += s.her * .5; if (b === "madera") d += s.her * .45;
  return d;
}
const objetivo = (s, b) => 4 + consumo(s, b) * 25;
function precio(s, b) { const o = objetivo(s, b); return B[b].base * lim(Math.pow(o / (s.st[b] + o * .12), .75), .3, B[b].nu ? 2.4 : 6); }
const vivos = s => { if (!s.campos.length) return .5; let n = 0; for (const q of s.campos) if (S.ter[q] === T.TRIGO) n++; return n / s.campos.length; };
/* hasta cuánto puede crecer un pueblo: más si es leal, tiene obras e inventos */
const PM = () => S.tuto ? null : raiz.QPM;
const techoP = s => 1.5 + (s.mio && PM() ? PM().techo(s) : 0) + (s.le > 65 ? .25 : 0) + (s.inv ? Math.min(.4, s.inv.length * .08) : 0) + Math.min(.6, (S.obras || []).reduce((a, o) => a + (o.s === s.id && o.e === "lista" ? .2 : 0), 0));
function economia() {
  const es = estacion(), cos = D.COSECHA[es] * (mundo("frio") ? (es === 3 ? .1 : es === 2 ? 1.02 : 1) : 1) * (S.clima === "sequia" ? .6 : 1);
  const nr = {}; for (const s of S.pueblos) if (!s.ruina) nr[s.k] = (nr[s.k] || 0) + 1;
  for (const s of S.pueblos) {
    if (s.ruina) continue;
    const k = S.reinos[s.k], fz = lim(s.pop / s.pop0, .15, techoP(s)) * (1 - s.peste * .6) * (1 - (s.mal || 0) * .35) * (s.st.herramientas > 1 ? 1.05 : .85), paro = s.paro > 0; if (paro) s.paro--; const pm = s.mio && PM(), pmx = pm && pm.mult(s), gn = pm ? pm.guarda(s) : 0;
    for (const b in s.pr) { let q = s.pr[b] * fz * (s.pC ? s.pC[b] || 1 : 1) * (s.cP ? s.cP[b] || 1 : 1) * (pmx ? pmx[b] || 1 : 1); if (b === "trigo") q *= cos * vivos(s) * (s.fF || 1); else if (b === "madera") q *= paro ? 0 : (s.fB === undefined ? 1 : s.fB); else if (b === "hierro") q *= paro ? 0 : 1; else if (b === "pescado") q *= s.peces === undefined ? 1 : s.peces; else if (b === "telas") q *= s.fO === undefined ? 1 : s.fO; s.st[b] += q; if (pm) s.mio.p[b] = q; }
    /* molino y herrería */
    const mo = Math.min(s.st.trigo * .12, s.pop * .0062 * (pm ? 1 + pm.muele(s) * .35 : 1) * (precio(s, "pan") > precio(s, "trigo") * 1.05 ? 1 : .15)); s.st.trigo -= mo; s.st.pan += mo * ((s.inv && s.inv.includes("viento") ? 1.22 : 1.08) + (s.inv && s.inv.includes("rueda") ? .08 : 0) + (pm ? pm.muele(s) * .04 : 0));
    if (!paro && s.her) { const q = Math.min(s.her * fz * (pm ? pm.her(s) : 1) * (s.inv && s.inv.includes("horno") ? 1.3 : 1), s.st.hierro / .55 * .3, s.st.madera / .5 * .3), a = precio(s, "armas") / B.armas.base > precio(s, "herramientas") / B.herramientas.base ? "armas" : "herramientas"; if (precio(s, a) > B[a].base * .45) { s.st.hierro -= q * .55; s.st.madera -= q * .5; s.st[a] += q; } }
    /* comer */
    const nec = s.pop * .009 * (pm ? pm.come(s) : 1); let falta = nec;
    const tot = D.COMIDA.reduce((a, b) => a + s.st[b] * B[b].com, 0);
    if (tot > .01) for (const b of D.COMIDA) { const q = Math.min(s.st[b], nec * (s.st[b] * B[b].com / tot) / B[b].com); s.st[b] -= q; falta -= q * B[b].com; }
    const f = lim(falta / nec, 0, 1); s.hambre += (f - s.hambre) * .1; if (s.hambre < .01) s.hambre = 0;
    for (const b of ["madera", "herramientas", "armas", "telas", "medicina", "vino", "sal", "joyas"]) s.st[b] = Math.max(0, s.st[b] - s.pop / 100 * B[b].dem * (s.dC ? s.dC[b] || 1 : 1) * (b === "medicina" ? 1 + s.peste * 9 : 1));
    for (const b of LB) { const cb = D.COMIDA.includes(b), m = pm ? pm.tope(s, b) : objetivo(s, b) * 5; if (s.st[b] > m) s.st[b] -= (s.st[b] - m) * .05; if (cb) s.st[b] *= 1 - (s.st.sal > 2 ? .0015 : .004) * (1 - gn * .18); }
    /* gente */
    if (s.peste > 0) { const med = Math.min(s.st.medicina, .4); s.peste += .012 * (pm ? pm.sana(s) : 1) - med * .05 - (pm ? pm.niv(s, "botica") * .006 : 0) - (s.st.medicina > 2 ? .016 : 0) + (rnd() - .55) * .015; const m = s.pop * s.peste * .0035 * (mundo("peste") ? 1.5 : 1); s.pop -= m; caen(s.x, s.y, m, "la peste", s); if (s.peste <= .01) { s.peste = 0; TRAS("peste", s, { s: s.n }); s.inm = S.dia + 240; cron("La peste abandona " + s.n + ".", "peste"); } s.peste = Math.min(s.peste, 1); }
    const muere = s.pop * s.hambre * .005; s.pop -= muere; caen(s.x, s.y, muere, "el hambre", s);
    if (s.hambre < .05 && !s.peste && precio(s, "pan") < 12) s.pop += s.pop * .0009 * (mundo("fertil") ? 1.5 : 1) * lim(3 * (techoP(s) - s.pop / s.pop0), 0, 1);
    if (s.hambre > .3 && !s.avisoH && (s.avisoD || 0) < S.dia) { s.avisoH = 1; s.avisoD = S.dia + 100; cron("Hay hambre en " + s.n + ".", "hambre", S.dia - (s.culpaComida || -999) < 120); } if (s.hambre < .08) s.avisoH = 0;
    if (s.hambre > .4 && rnd() < .02) refugiar(s, .08);
    const ob = 8 + (s.iC || 0) + (k.yo ? [-8, 0, 20][pm ? pm.imp(s) : k.imp] - (tal("corona") ? 10 : 0) + Math.max(0, nr[s.k] - 8) * 4 : Math.max(0, nr[s.k] - 6) * 9) + s.hambre * 90 + s.peste * 25 + (enGuerra(k) ? 9 : 0) + (k.rey.rasgo === "cruel" ? 18 : 0) + (precio(s, "pan") > 20 ? 8 : 0) - (s.st.vino > 3 ? 5 : 0) + (s.le === undefined ? 0 : (52 - s.le) * .2);
    s.ira = lim(s.ira + (ob - s.ira) * .025, 0, 100);
    s.oro += (s.pop * (mundo("dorado") ? 9 : 4.5) - s.oro) * .025; const gm = s.pop * (k.yo ? .1 : .065) * (pm ? pm.guardia(s) : 1) - (pm && raiz.QPT ? raiz.QPT.fuera(s) : 0); s.gar += (gm - s.gar) * (k.yo && s.gar > gm ? .002 : .012) * (raiz.QGU && !S.tuto && raiz.QGU.fase(s) === "durante" ? .3 : 1); s.vig = Math.max(0, s.vig - .006);
    if (s.ira > 72 && rnd() < .012) rebelion(s); if (k.yo && s.ira > 62 && S.dia % 30 === 0) aviso(s.n + " está al borde de la rebelión.");
    if (s.pop < 18 && !s.ruina) arruinar(s);
  }
}
function arruinar(s) { s.ruina = 1; s.pop = 0; s.gar = 0; cron(s.n + " queda abandonado. Solo se escucha el viento.", "caida"); S.stats.caidos++; const k = S.reinos[s.k]; if (k.cap === s.id) mudarCapital(k); S.contratos = S.contratos.filter(c => c.s !== s.id); S.sucio = true; TRAS("caido", s, { s: s.n }); }
/* lugares.js: lo que pasa en el mundo puede dejar un lugar */
function TRAS(t, p, c) { if (raiz.QLP) raiz.QLP.tras(t, p, c); }
const pueblosDe = k => S.pueblos.filter(s => s.k === k.id && !s.ruina);
function mudarCapital(k) { if (k.yo && !pueblosDe(k).length) { k.cap = -1; return; } const p = pueblosDe(k).sort((a, b) => b.pop - a.pop)[0]; if (p) { k.cap = p.id; p.muro = Math.max(p.muro, 1); } else caer(k); }
function caer(k) { if (!k.vivo) return; k.vivo = false; for (const o of S.reinos) { delete o.guerra[k.id]; } k.guerra = {}; TRAS("reino", S.pueblos[k.cap], { g: k.n }); S.ejercitos = S.ejercitos.filter(e => e.k !== k.id); cron(k.n + " deja de existir.", "caida"); }

/* ---------- caravanas del mundo ---------- */
const amigos = (a, b) => a === b || !S.reinos[a].guerra[b];
function caravanasNPC() {
  if (S.caravanas.length < 34) for (const s of S.pueblos) {
    if (s.ruina || rnd() > .3) continue; let m = null;
    for (const b of LB) { const ob = objetivo(s, b), so = s.st[b] - ob * .55; if (so < 3) continue; const pa = precio(s, b);
      for (const d of S.pueblos) { if (d === s || d.ruina || !amigos(s.k, d.k) || (d.peste > .1 && rnd() < .7)) continue; const r = rutaP(pos(s), pos(d)); if (!r) continue; const q = Math.min(24, so), g = (precio(d, b) * .85 - pa) * q - r.c * .55; if (g > 9 && (!m || g > m.g)) m = { g, b, d, q }; } }
    if (m) { s.st[m.b] -= m.q; const c = { id: nid(), x: s.x, y: s.y, px: s.x, py: s.y, o: s.id, d: m.d.id, b: m.b, q: m.q, k: s.k, pe: s.peste > .15 }; irA(c, m.d); S.caravanas.push(c); }
  }
  S.caravanas = S.caravanas.filter(c => {
    if (!mover(c, 4.6)) return true; const d = S.pueblos[c.d];
    if (!d.ruina) { if (CU()) CU().viaja(S.pueblos[c.o], d); d.st[c.b] += c.q; if (c.pe && !d.peste && rnd() < .1) contagiar(d, S.pueblos[c.o].n); } return false;
  });
}
function contagiar(s, de, culpa) { if (s.inv && s.inv.includes("vacuna") && rnd() < .8) return; if (s.peste || s.ruina || (s.inm || 0) > S.dia || raiz.QX && raiz.QX.frena(s)) return; s.peste = .12; S.stats.pestes++; cron(de ? "La peste llega a " + s.n + " en una carreta desde " + de + "." : "Aparece la peste en " + s.n + ".", "peste", culpa); efecto(s.x, s.y, "peste"); }
function refugiar(s, p) { const n = Math.round(s.pop * p); if (n < 6 || S.refugiados.length > 9) return; const d = S.pueblos.filter(o => o !== s && !o.ruina && o.hambre < .2).sort((a, b) => dist(a, s) - dist(b, s))[0]; if (!d) return; s.pop -= n; const r = { id: nid(), x: s.x, y: s.y, px: s.x, py: s.y, n, d: d.id, o: s.id, pe: s.peste > .2 }; if (raiz.QX && raiz.QX.refugio(s, r)) return; if (irA(r, d)) S.refugiados.push(r); else s.pop += n; }

/* ---------- reinos, guerras y ejércitos ---------- */
const rel = (a, b) => a.rel[b.id] || 0;
function setRel(a, b, v) { a.rel[b.id] = b.rel[a.id] = lim(v, -100, 100); }
const masRel = (a, b, d) => setRel(a, b, rel(a, b) + d);
const enGuerra = k => Object.keys(k.guerra).length > 0;
const vivosR = () => S.reinos.filter(k => k.vivo);
function guerra(a, b, porque, culpa) { if (a.guerra[b.id] || !a.vivo || !b.vivo) return; a.guerra[b.id] = b.guerra[a.id] = S.dia || 1; setRel(a, b, Math.min(rel(a, b), -60)); S.stats.guerras++; cron(a.n + " declara la guerra a " + b.n + (porque ? " " + porque : "") + ".", "guerra", culpa); const c = S.pueblos[a.cap] || S.pueblos[b.cap]; if (c) efecto(c.x, c.y, "guerra"); if (a.yo) masRep(b.id, -45); if (b.yo) { masRep(a.id, -30); aviso(a.n + " te declara la guerra."); } }
function paz(a, b, txt) { if (!a.guerra[b.id]) return; delete a.guerra[b.id]; delete b.guerra[a.id]; a.tregua[b.id] = b.tregua[a.id] = S.dia + 260; setRel(a, b, -15); { const p = S.pueblos[a.cap], q = S.pueblos[b.cap]; if (p && q) TRAS("paz", { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 }, { g: a.n, n: b.n }); } cron(txt || (a.n + " y " + b.n + " firman la paz."), "paz"); S.ejercitos.forEach(e => { if ((e.k === a.id || e.k === b.id) && !e.vuelve && e.d >= 0 && [a.id, b.id].includes(S.pueblos[e.d].k)) volver(e); }); }
const poder = k => pueblosDe(k).reduce((a, s) => a + s.pop, 0);
const MOTIVOS = ["por un viejo mapa mal dibujado", "por los impuestos de un puente", "tras un banquete que terminó en insultos", "por unas tierras de pastoreo", "por una boda cancelada", "por una vaca robada", "diciendo que se lo pidió un sueño"];
/* las guerras se preparan con semanas de anticipación: por eso un buen espía vale lo que cuesta */
function planes() { for (const k of vivosR()) { const p = k.plan; if (!p || p.d > S.dia) { if (p && S.dia % 10 === 0) { const c = S.pueblos[k.cap]; if (c && k.oro > 60) { k.oro -= 40; c.st.armas += 1; } } continue; } k.plan = null; const o = S.reinos[p.o]; if (!o.vivo || k.guerra[o.id] || (k.tregua[o.id] || 0) > S.dia || o.ali && k.yo) continue; const r = o.yo ? S.P.rep[k.id] || 0 : rel(k, o); if (r > -12) { if (rnd() < .5) cron(k.n + " guarda los tambores: ya no quiere ir a la guerra contra " + o.n + ".", "paz"); continue; } guerra(k, o, p.m); } }
function mensual() {
  if (S.P && !S.P.obs && raiz.QY) S.P.oro -= raiz.QY.cuidado();
  const vs = vivosR();
  if (S.P && S.P.reino != null) mensualMio();
  for (const k of vs) {
    if (k.yo) continue;
    k.oro = Math.min(6000, k.oro + poder(k) * .22); const c = S.pueblos[k.cap];
    if (S.dia % ANIO < 30) { k.rey.edad++; }
    const e = k.rey.edad; if (rnd() < (e > 72 ? .09 : e > 58 ? .028 : .003)) sucesion(k, "Muere " + titulo(k) + " de " + k.n + ".");
    if (!k.vivo) continue;
    if (enGuerra(k)) {
      const mios = S.ejercitos.filter(x => x.k === k.id && !x.vuelve).length;
      if (mios < (pueblosDe(k).length > 4 ? 2 : 1) && rnd() < .7) levantar(k);
    }
    if (S.P && S.P.base && S.P.base.dia && (S.P.rep[k.id] || 0) < -55 && rnd() < .16 && !S.ejercitos.some(x => x.base)) levantar(k, true);
    if (c.st.herramientas > 8 && k.oro > 900 && rnd() < .2) { const s = elige(pueblosDe(k)); if (s && s.muro < 4) { s.muro++; k.oro -= 400; } }
  }
  for (const a of vs) for (const b of vs) if (a.id < b.id && a.vivo && b.vivo) {
    if (a.yo || b.yo) { const o = a.yo ? b : a, m = a.yo ? a : b; setRel(a, b, S.P.rep[o.id] || 0); if (!m.guerra[o.id] && (o.tregua[m.id] || 0) < S.dia && !o.ali && (S.P.rep[o.id] || 0) < -22 && rnd() < .13 * D.RASGOS[o.rey.rasgo].g) (o.plan = o.plan || { o: m.id, d: S.dia + ent(20, 50), m: "porque ningún mercader debería llevar corona" }); else if (m.guerra[o.id] && S.dia - m.guerra[o.id] > 110 && !(raiz.QTO && raiz.QTO.enPacto(o.id)) && rnd() < .2) evento("ofertaPaz", { k: o.id }); continue; }
    masRel(a, b, (CU() ? CU().afin(a, b) : 0) + (rnd() - .5) * 24 - Math.sign(rel(a, b)) * 1 - (D.RASGOS[a.rey.rasgo].g + D.RASGOS[b.rey.rasgo].g > 2.6 ? 1.6 : 0) - (mundo("rencor") ? 1.5 : 0));
    if (a.guerra[b.id]) { const d = S.dia - a.guerra[b.id]; if (d > 150 && rnd() < .1 + (d - 150) / 1500) paz(a, b); continue; }
    if ((a.tregua[b.id] || 0) > S.dia) continue;
    const g = (D.RASGOS[a.rey.rasgo].g + D.RASGOS[b.rey.rasgo].g) / 2; if (rel(a, b) < -26 && rnd() < .17 * g) { const x = rnd() < D.RASGOS[a.rey.rasgo].g / (2 * g) ? [a, b] : [b, a]; if (!x[0].plan) x[0].plan = { o: x[1].id, d: S.dia + ent(18, 55), m: CU() && CU().motivo(x[0], x[1]) || elige(MOTIVOS) }; }
  }
  /* peste, bandidos, dragón */
  if (rnd() < (mundo("peste") ? .09 : .035)) contagiar(elige(S.pueblos.filter(s => !s.ruina)));
  const lb = mundo("bandas") ? 11 : 6, mal = S.pueblos.reduce((a, s) => a + (s.ira > 40 ? 1 : 0), 0); if (S.bandas.length < lb && rnd() < .16 + mal * .06 + (mundo("bandas") ? .25 : 0)) nuevaBanda();
  desastres();
  if (!S.dragon && S.dia > ANIO * 4 && rnd() < .012) nacerDragon();
  const cap = S.P && S.P.casos; if (cap) cap.forEach(c => { if (c.inv && !S.reinos[c.k].vivo) c.cerrado = 1; });
}
function sucesion(k, txt, culpa) {
  cron(txt, "rey", culpa); const viejo = k.rey; TRAS("rey", S.pueblos[k.cap], { n: viejo.n, g: k.n }); k.rey = monarca(ent(17, 40)); cron((k.rey.f ? "Coronan a la reina " : "Coronan al rey ") + k.rey.n + " en " + k.n + ". Dicen que es " + genero(D.RASGOS[k.rey.rasgo].n, k.rey.f) + ".", "rey");
  if (S.P) S.P.rep[k.id] = (S.P.rep[k.id] || 0) * .6; if (k.ali) { k.ali = 0; aviso("La alianza con " + k.n + " murió con su monarca."); }
  const m = pueblosDe(k).filter(s => s.id !== k.cap).sort((a, b) => b.ira - a.ira)[0]; if (m && (rnd() < .22 || m.ira > 45 || culpa && rnd() < .5)) independizar(m, m.n + " no reconoce a " + titulo(k) + " y proclama su independencia.", culpa); return viejo;
}
const genero = (t, f) => f ? t.replace(/oso$/, "osa").replace(/aro$/, "ara").replace(/ífico$/, "ífica").replace(/sto$/, "sta").replace(/oico$/, "oica").replace(/ueno /, "uena ") : t;
function independizar(s, txt, culpa, calma) {
  const v = S.reinos[s.k]; if (vivosR().length >= 8 || s.ruina) return false;
  const k = { id: S.reinos.length, n: elige(["Liga de ", "Comuna de ", "Señorío de "]) + s.n, rey: monarca(), oro: 200, rel: {}, guerra: {}, tregua: {}, vivo: true, cap: s.id, nac: S.dia }; S.reinos.push(k); s.k = k.id; s.ira = 15; s.muro = Math.max(1, s.muro); s.gar += 10; cron(txt, "rebelion", culpa); setRel(k, v, -45); if (v.cap === s.id) mudarCapital(v); S.sucio = true; efecto(s.x, s.y, "guerra"); if (!calma && rnd() < .6 && v.vivo) guerra(v, k, "para recuperar lo que era suyo", culpa); return true;
}
function rebelion(s) {
  const k = S.reinos[s.k], culpa = S.dia - (s.culpa || -999) < 200;
  if (rnd() < .5 && independizar(s, "¡Revuelta en " + s.n + "! El pueblo echa a los soldados de " + k.n + ".", culpa)) return;
  s.ira = 35; s.gar *= .5; s.pop *= .95; cron("Aplastan una revuelta en " + s.n + ". Hay mucha rabia guardada.", "rebelion", culpa); nuevaBanda(s);
}
function levantar(k, base, dest) {   /* dest: a qué pueblo va, si no lo elige el reino. Devuelve si salió */
  const c = S.pueblos[k.cap]; if (!c || c.pop < 60) return; let d = -1, r;
  if (base) r = S.P.base; else if (dest) { r = dest; d = dest.id; } else { const es = S.pueblos.filter(s => !s.ruina && k.guerra[s.k]); if (!es.length && S.P.reino != null && k.guerra[S.P.reino] && S.P.base) return levantar(k, true); if (!es.length) return; r = es.sort((a, b) => dist(a, c) + a.gar * .15 - dist(b, c) - b.gar * .15)[0]; d = r.id; }
  let h = 0; for (const s of pueblosDe(k)) { const n = Math.round(s.pop * (s === c ? .13 : .07)); s.pop -= n; h += n; } if (h < 12) return;
  const ar = Math.min(c.st.armas, h / 4); c.st.armas -= ar; const co = Math.min(c.st.pan * .5, h * .12); c.st.pan -= co;
  const e = { id: nid(), k: k.id, x: c.x, y: c.y, px: c.x, py: c.y, h, h0: h, eq: ar * 4 / h, com: co + 4, d, base: base ? 1 : 0, t: 0 }; if (!base && !S.tuto) e.junta = ent(9, 15); if (!irA(e, r)) { c.pop += h; return; } S.ejercitos.push(e);
  if (base) cron("Un ejército de " + k.n + " marcha hacia tu base.", "guerra", 1); return true;
}
function volver(e) { const k = S.reinos[e.k]; e.vuelve = 1; e.sitio = 0; if (k.yo) { const c = S.P.base || S.pueblos[k.cap]; if (!c || !irA(e, c)) { S.P.tropas += Math.floor(e.h); e.h = 0; } else if (!e.r.length) e.r = [pos(c)]; return; } if (!k.vivo || !irA(e, S.pueblos[k.cap])) e.h = 0; }
const fuerza = e => e.h * (.6 + .8 * Math.min(1, e.eq)) * (e.com > 0 ? 1 : .7) * (S.reinos[e.k].yo ? 1.25 * (tal("general") ? 1.3 : 1) : 1);
function defensa(s) { return (s.le === undefined ? 1 : .8 + s.le / 260) * (S.reinos[s.k].yo ? 1.45 : 1) * (s.gar + s.pop * .045) * (1 + .32 * s.muro) * (s.mio && PM() ? PM().vigia(s) : 1) * (.65 + .6 * Math.min(1, s.st.armas * 4 / (s.gar + 1))); }
function ejercitos() {
  for (const e of S.ejercitos) {
    if (e.h < 1) continue; if (e.junta > 0) { e.junta--; const s = S.pueblos[e.d], q = S.reinos[e.k]; if (!q.vivo || s.ruina || !q.guerra[s.k]) { e.junta = 0; volver(e); } continue; } e.t++; e.com -= e.h * .0045 * (e.sitio && !S.tuto ? .3 : 1); if (e.com < 0) { caen(e.x, e.y, e.h * .006, "el hambre de un ejército"); e.h -= e.h * .006; }
    const k = S.reinos[e.k];
    const o = S.ejercitos.find(x => x !== e && x.h >= 1 && k.guerra[x.k] && dist(x, e) < 1.6);
    if (o) { batalla(e, o); continue; }
    if (e.sitio) { sitio(e); continue; }
    if (e.r) { if (mover(e, k.yo ? 3.8 : 3.1)) { if (e.vuelve && k.yo) { S.P.tropas += Math.floor(e.h); e.h = 0; aviso("Tu ejército vuelve a casa."); } else if (e.vuelve) { S.pueblos[k.cap].pop += e.h; S.pueblos[k.cap].st.armas += e.h * e.eq / 5; e.h = 0; } else if (e.base) asaltoBase(e); else { const s = S.pueblos[e.d]; if (k.guerra[s.k] && !s.ruina) { e.sitio = 1; cron(k.n + " pone sitio a " + s.n + ".", "guerra"); } else volver(e); } } }
    else volver(e);
    if (e.t > 130 && !e.vuelve && !e.sitio) volver(e);
  }
  S.ejercitos = S.ejercitos.filter(e => e.h >= 1);
}
function batalla(a, b) {
  const fa = fuerza(a) * (.7 + rnd() * .6), fb = fuerza(b) * (.7 + rnd() * .6), [g, p] = fa > fb ? [a, b] : [b, a], ra = Math.min(fa, fb) / Math.max(fa, fb), mg = g.h * ra * .4, mp = p.h * (.5 + rnd() * .3); g.h -= mg; p.h -= mp; caen(a.x, a.y, mg + mp, "la batalla"); efecto(a.x, a.y, "batalla");
  const s = S.pueblos.filter(x => !x.ruina).sort((x, y) => dist(x, a) - dist(y, a))[0]; cron("Batalla cerca de " + s.n + ": " + S.reinos[g.k].n + " vence a " + S.reinos[p.k].n + ". Caen " + Math.round(mg + mp) + ".", "guerra"); if (S.reinos[g.k].yo) botin(60 + mp * 5); if (p.h < 10) p.h = 0; else if (!p.vuelve) volver(p); if (rnd() < .35) nuevaBanda(p);
}
function sitio(e) {
  const s = S.pueblos[e.d], k = S.reinos[e.k]; if (!k.guerra[s.k] || s.ruina) { if (raiz.QGU && !s.ruina) raiz.QGU.fin(s, "bien", e.k, s.k); return volver(e); } const L = S.tuto ? 1 : .3, GU = raiz.QGU ? raiz.QGU.pesa(s, e) : [1, 1];   /* L: los sitios duran unas tres veces más que en el tutorial, con el mismo resultado; GU: lo que hizo el jugador */
  const ci = raiz.QCI, A = fuerza(e) * (ci ? ci.asedia(k, s) : 1) * GU[0] * L * (S.tuto ? 1 : 1.06), Df = defensa(s) * (ci ? ci.resiste(s) : 1) * GU[1] * L, la = Df * .045 * (.6 + rnd()), ld = A * .04 * (.6 + rnd()); e.h -= la; s.gar -= ld * .7; s.pop -= ld * .3; s.ira += .4 * L; caen(e.x + ent(-2, 2), e.y + ent(-2, 2), la, "el sitio de " + s.n); caen(s.x, s.y, ld, "el sitio de " + s.n, s); s.st.armas = Math.max(0, s.st.armas - .12 * L);
  if (rnd() < .3) efecto(s.x, s.y, "batalla"); if (rnd() < .035 * L) quemarCampos(s, .4);
  if (s.gar <= 1) { if (raiz.QNV) raiz.QNV.tras(e, 1); s.gar = k.yo ? Math.max(14, e.h * .4) : Math.max(6, e.h * .25); e.h *= k.yo ? .6 : .75; const v = S.reinos[s.k]; s.k = k.id; s.ira = lim(s.ira + 22, 0, 90); s.oro *= .4; S.sucio = true; const culpa = (s.culpaArmas || {})[k.id] > S.dia - 240; cron(k.n + " conquista " + s.n + (culpa ? " con las armas que tú vendiste." : "."), "guerra", culpa); efecto(s.x, s.y, "fuego"); refugiar(s, .15); if (ci) ci.saqueo(s); if (raiz.QGU) raiz.QGU.fin(s, "mal", k.id, v.id); if (k.yo) { s.por = "guerra"; if (raiz.QDO) for (const o of ajenos()) raiz.QDO.alarma(o, 8); s.ira = Math.max(16, s.ira - 28); if (k.cap < 0) k.cap = s.id; botin(150 + s.pop); S.P.st.conq = (S.P.st.conq || 0) + 1; aviso("¡Conquistas " + s.n + "!"); for (const o of vivosR()) if (o !== v && !o.yo && !o.ali) masRep(o.id, -3); } else { if (v.yo) aviso(k.n + " te arrebata " + s.n + "."); } if (v.cap === s.id) mudarCapital(v); if (v.vivo && !k.yo && !v.yo && rnd() < .7) paz(k, v); volver(e); return; }
  if (e.h < e.h0 * .4 || (e.com < -6 && rnd() < .06 * L)) { cron("Fracasa el sitio de " + s.n + ".", "guerra"); if (raiz.QNV) raiz.QNV.tras(e, 0); if (raiz.QGU) raiz.QGU.fin(s, "bien", e.k, s.k); volver(e); }
}

/* ---------- fuego, clima, animales, bandidos, dragón ---------- */
const ARDE = t => t === T.TRIGO || t === T.BOSQUE;
function encender(q, d) { if (ARDE(S.ter[q]) && !S.fuego[q]) { S.fuego[q] = d || 4; return true; } return false; }
function quemarCampos(s, p) { let n = 0; for (const q of s.campos) if (rnd() < p && encender(q, ent(3, 6))) n++; if (n) efecto(s.x, s.y, "fuego"); return n; }
function clima() {
  if (--S.climaD <= 0) { const e = estacion(), r = rnd(); const sq = (mundo("seco") ? .22 : .06) * (e === 1 ? 2 : e === 3 ? 0 : 1), ll = [.4, .16, .36, .45][e] * (mundo("seco") ? .5 : 1);
    S.clima = r < ll ? "lluvia" : r < ll + .08 ? "tormenta" : r < ll + .08 + sq ? "sequia" : "despejado"; S.climaD = S.clima === "sequia" ? ent(14, 30) : S.clima === "tormenta" ? ent(2, 4) : ent(4, 10); }
  if (S.clima === "tormenta" && rnd() < .5) { const x = ent(6, W - 7), y = ent(6, H - 7); if (S.ter[idx(x, y)] > 1) { efecto(x, y, "rayo"); if (rnd() < .4) encender(idx(x, y)); } }
  if (S.clima === "sequia" && rnd() < .05) { const i = ent(0, N - 1); encender(i); }
  const moja = S.clima === "lluvia" || S.clima === "tormenta", pr = moja ? .02 : S.clima === "sequia" ? .17 : .085;
  for (const q of Object.keys(S.fuego)) { const i = +q, x = i % W, y = (i / W) | 0;
    const vt = S.viento || [0, 0]; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (dentro(x + dx, y + dy) && rnd() < pr * (1 + (dx * vt[0] + dy * vt[1]) * .8)) encender(idx(x + dx, y + dy), ent(2, 5));
    S.fuego[q] -= moja ? 2 : 1; if (S.fuego[q] <= 0) { delete S.fuego[q]; if (ARDE(S.ter[i])) { if (S.orig[i] === T.BOSQUE) { S.ter[i] = S.orig[i] = T.TALADO; if (rnd() < .5) S.ter[i] = T.QUEMADO, S.quemas[i] = S.dia + ent(75, 130); } else { S.ter[i] = T.QUEMADO; S.quemas[i] = S.dia + ent(75, 130); } if (VI()) VI().abona(i, 2); pinta(i); } } }
  if (S.dia % 5 === 0) for (const q in S.quemas) if (S.quemas[q] <= S.dia) { S.ter[q] = S.orig[q]; delete S.quemas[q]; pinta(+q); }
  if (S.dia % 5 === 0) for (const p of S.puentes) if (p.roto && p.roto <= S.dia) { p.roto = 0; S.sobre[p.p] = 2; cacheR = {}; pinta(p.p); }
}
function pinta(i) { (S.repinta = S.repinta || []).push(i); }
const HABITAT = { ciervo: [3, 4, 11], lobo: [3, 4, 5, 7, 9], oso: [4, 5, 7], oveja: [3] };
function fauna() {
  if (VI()) return VI().dia(); const cz = S.fauna.filter(a => a.t === "ciervo" || a.t === "oveja"), nac = [];
  for (const a of S.fauna) {
    a.px = a.x; a.py = a.y; if (a.muerto) continue; let dx = ent(-1, 1), dy = ent(-1, 1);
    if (a.t === "lobo") { a.h++; if (a.h > 14) { let m = 8, p = null; for (const c of cz) if (!c.muerto) { const d = dist(a, c); if (d < m) { m = d; p = c; } } if (p) { dx = Math.sign(p.x - a.x); dy = Math.sign(p.y - a.y); if (m < 1.6) { p.muerto = 1; a.h = 0; if (rnd() < .25 && S.fauna.length < 130) nac.push(a); } } } if (a.h > 95 && rnd() < .05) a.muerto = 1; }
    else if (rnd() < .5) { dx = dy = 0; }
    const x = a.x + dx, y = a.y + dy; if (dentro(x, y) && HABITAT[a.t].includes(S.ter[idx(x, y)]) && !S.fuego[idx(x, y)]) { a.x = x; a.y = y; }
    if (S.fuego[idx(a.x, a.y)] && rnd() < .4) a.muerto = 1;
    if ((a.t === "ciervo" || a.t === "oveja") && rnd() < .0045 && cz.length < 95) nac.push(a);
    if (a.t === "oso" && rnd() < .0008 && S.fauna.length < 130) nac.push(a);
  }
  S.fauna = S.fauna.filter(a => !a.muerto); nac.forEach(a => S.fauna.push({ t: a.t, x: a.x, y: a.y, px: a.x, py: a.y, h: 0 }));
  if (S.dia % 60 === 0) { const c = t => S.fauna.filter(a => a.t === t).length; const mig = (t, ok) => { for (let i = 0; i < 400; i++) { const q = ent(0, N - 1); if (ok.includes(S.ter[q])) { S.fauna.push({ t, x: q % W, y: (q / W) | 0, px: q % W, py: (q / W) | 0, h: 0 }); return; } } }; if (c("ciervo") < 14) for (let i = 0; i < 5; i++) mig("ciervo", [3, 4]); if (c("lobo") < (mundo("lobos") ? 14 : 5)) mig("lobo", [4, 7]); if (c("oveja") < 8) for (let i = 0; i < 4; i++) mig("oveja", [3]); }
}
function nuevaBanda(cerca) {
  for (let i = 0; i < 300; i++) { const x = cerca ? lim(cerca.x + ent(-7, 7), 2, W - 3) : ent(4, W - 5), y = cerca ? lim(cerca.y + ent(-7, 7), 2, H - 3) : ent(4, H - 5), q = idx(x, y); if (![3, 4, 5, 9].includes(S.ter[q]) || S.dom[q] < 0 || S.pueblos.some(s => dist(s, { x, y }) < 4) || S.bandas.some(b => dist(b, { x, y }) < 6)) continue;
    let cam = 0; for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) if (dentro(x + dx, y + dy) && S.sobre[idx(x + dx, y + dy)]) cam++; if (!cam) continue;
    const b = { id: nid(), x, y, px: x, py: y, h: ent(5, 13) + Math.floor(S.dia / 400), oro: ent(30, 120), n: elige(D.APODOS), t: 0 }; S.bandas.push(b); return b; }
}
function bandas() {
  for (const b of S.bandas) {
    b.t++; if (b.paz && b.paz < S.dia) b.paz = 0;
    for (const c of S.caravanas) if (!c.x0 && dist(b, c) < 2.6 && rnd() < .16) { c.muerta = 1; caen(c.x, c.y, 2, "un asalto"); b.oro += c.q * B[c.b].base * .5; b.h += rnd() < .3 ? 1 : 0; efecto(c.x, c.y, "batalla"); if (rnd() < .07) cron("Bandidos asaltan una caravana de " + B[c.b].n.toLowerCase() + " camino a " + S.pueblos[c.d].n + ".", "bandido"); }
    for (const e of S.ejercitos) if (dist(b, e) < 2.6 && rnd() < .4) { b.h = 0; }
    const s = S.pueblos[S.dom[pos(b)]]; if (s && !s.ruina && s.gar > b.h * 2.2 && b.t > 60 && rnd() < .006) { b.h = 0; cron("La guardia de " + s.n + " desarma un campamento de bandidos.", "bandido"); }
  }
  S.caravanas = S.caravanas.filter(c => !c.muerta); S.bandas = S.bandas.filter(b => b.h >= 1);
}
function nacerDragon() { let q, i = 0; do { q = ent(0, N - 1); } while (S.ter[q] !== T.MONTE && ++i < 9000); S.dragon = { x: q % W, y: (q / W) | 0, px: q % W, py: (q / W) | 0, gx: q % W, gy: (q / W) | 0, vida: 100, est: "duerme", t: ent(40, 80), n: elige(["Vharg", "Colcura", "Ascuaña", "Mordelume", "Trauquil"]) }; if (S.dia > 40) cron("Un dragón anida en las montañas. Lo llaman " + S.dragon.n + ".", "dragon"); }
function dragon() {
  const d = S.dragon; if (!d) return; d.px = d.x; d.py = d.y;
  if (d.est === "duerme") { if (--d.t <= 0) { const s = elige(S.pueblos.filter(s => !s.ruina && !(tal("lobos") && S.reinos[s.k].yo))) || S.pueblos[0]; d.o = s.id; d.est = "va"; } return; }
  const o = d.est === "va" ? S.pueblos[d.o] : { x: d.gx, y: d.gy }, m = dist(d, o);
  if (m < 4) { d.x = o.x; d.y = o.y; if (d.est === "va") { const s = o; quemarCampos(s, .7); s.pop *= .95; s.oro *= .6; s.ira += 8; efecto(s.x, s.y, "fuego"); cron(d.n + " quema los campos de " + s.n + " y se lleva parte de su oro.", "dragon"); d.vida -= s.gar * (.2 + .6 * Math.min(1, s.st.armas * 4 / (s.gar + 1))) * rnd() * .55; if (d.vida <= 0) { cron("¡" + s.n + " da muerte a " + d.n + "! Lo cantarán por siglos.", "dragon"); s.oro += 900; s.ira = 0; S.dragon = null; return; } d.est = "vuelve"; } else { d.est = "duerme"; d.t = ent(70, 130); d.vida = Math.min(100, d.vida + 15); } }
  else { d.x = Math.round(d.x + (o.x - d.x) / m * 4); d.y = Math.round(d.y + (o.y - d.y) / m * 4); }
}

/* ====================== EL MERCADER ====================== */
function jugador(or) {
  const o = D.ORIGENES[or], s = S.pueblos.filter(p => !p.cap0 && S.pueblos.filter(q => q !== p && dist(p, q) < 20).length > 2).sort((a, b) => S.pueblos.reduce((t, q) => t + dist(q, a) - dist(q, b), 0))[ent(0, 2)] || S.pueblos[5];
  const P = S.P = { or, sep: 1, tal: o.tal ? [o.tal] : [], metas: 0, esp: {}, reino: null, men: {}, x: s.x, y: s.y, px: s.x, py: s.y, en: s.id, dest: -1, r: null, oro: o.oro, carga: Object.assign({}, o.carga), cap: 30, cab: o.cab || 0, esc: o.escolta || 0, rep: {}, veto: {}, vis: {}, bod: {}, cars: [], base: null, tropas: 0, casos: [], deuda: o.deuda || 0, deudaH: o.deuda ? S.dia + 220 : 0, rango: 0, sig: o.sigilo, vivo: true, culpas: 0, mejor: 0, ult: {}, med: {}, uv: {}, disf: 0, st: { ventas: 0, compras: 0, ops: 0, encargos: 0, viajes: 0 } };
  S.reinos.forEach(k => P.rep[k.id] = o.rep); if (or === "desertor") { const k = elige(S.reinos.filter(k => k.id !== s.k)); P.rep[k.id] = -45; P.busca = k.id; }
}
const cargaT = c => { let n = 0; for (const b in c) n += c[b]; return n; };
const capac = () => S.P.cap;
const libre = () => capac() - cargaT(mezcla ? resta() : S.P.carga);
/* en tu base, si a una opción le falta mercancía que está en la despensa, se saca de ahí: primero se usa lo de la carreta y después lo guardado.
   Mientras se decide, P.carga es la suma de las dos; al terminar, lo gastado se descuenta de donde corresponde */
let mezcla = null;
const resta = () => { const r = {}, c = S.P.carga, m = mezcla; for (const b of new Set(Object.keys(c).concat(Object.keys(m.ini)))) { const n = (m.real[b] || 0) + (c[b] || 0) - (m.ini[b] || 0); if (n > .001) r[b] = n; } return r; };
const hayDesp = () => { const b = S.P.base; return !S.tuto && enBase() && b && b.st && Object.keys(b.st).some(k => b.st[k] >= 1); };
function conDespensa(f, cobra) {
  const P = S.P, b = P.base, real = P.carga, r0 = S.r; mezcla = { real, ini: Object.assign({}, real) }; for (const k in b.st) if (B[k] && b.st[k] >= 1) mezcla.ini[k] = (mezcla.ini[k] || 0) + Math.floor(b.st[k]); P.carga = Object.assign({}, mezcla.ini);
  try { return f(); } finally { if (cobra) { const c = P.carga, m = mezcla.ini, q = resta(); for (const k in m) { const n = m[k] - (c[k] || 0) - (real[k] || 0); if (n > .001) { b.st[k] = (b.st[k] || 0) - n; if (!(b.st[k] > .01)) delete b.st[k]; } } P.carga = q; } else { P.carga = real; S.r = r0; } mezcla = null; }
}
/* la misma opción, vista con la despensa a mano. Solo si así se puede */
function deDespensa(p, e, i) { if (!e.op[i].no || !hayDesp()) return null; const x = conDespensa(() => EV[p.id].ver(S, API, p.c)), o = x && x.op.length === e.op.length && x.op[i]; return o && !o.no ? o : null; }
const lugar = () => S.P.en >= 0 && S.P.en !== null ? S.pueblos[S.P.en] : null;
const enBase = () => S.P.en === -2;
const masRep = (k, d) => { const P = S.P; P.rep[k] = lim((P.rep[k] || 0) + d, -100, 100); };
function valor(st) { let v = 0; for (const b in st) v += st[b] * B[b].base * .8; return v; }
/* lo que vale un almacén. La comida guardada para años cuenta hasta 4.000: es para comer, no para hacerse rico */
function valorB(b) { let c = 0, o = 0; for (const k in b.st) if (D.COMIDA.includes(k)) c += b.st[k] * B[k].base * .8; else o += b.st[k] * B[k].base * .8; return o + Math.min(c, 4000); }
/* hasta la 0.54.0 el aserradero y la mina eran un solo edificio: cada uno queda con el nivel que tenía */
function partidaB() { const P = S.P; if (P && !P.sep) { P.sep = 1; for (const b of (P.base ? [P.base] : []).concat(P.otras || [])) if (b.ed) { if (b.ed.taller && !b.ed.mina) b.ed.mina = b.ed.taller; } } }
function riqueza() { const P = S.P; let v = P.oro + valor(P.carga) + (P.cap - 30) * 6 + P.cars.length * 200 - P.deuda; for (const c of P.cars) v += valor(c.carga); if (P.base) { v += 100 + (raiz.QRU ? raiz.QRU.riqueza(P.base) : 0) + (raiz.QCB ? raiz.QCB.riqueza() : 0) + (P.base.caja || 0) + valorB(P.base) + P.tropas * 20; for (const e in P.base.ed) v += D.EDIF[e].costo * P.base.ed[e] * .7; } if (raiz.QT) v += raiz.QT.riqueza(); if (PM()) for (const s of PM().lista()) if (s.mio) v += s.mio.caja; return Math.round(v); }
function visita() { const s = lugar(); if (!s) return; const p = {}; LB.forEach(b => p[b] = +precio(s, b).toFixed(1)); S.P.vis[s.id] = { d: S.dia, p }; }
const tal = t => !!(S.P && S.P.tal && S.P.tal.includes(t));
function impuesto(s) { const k = S.reinos[s.k], re = raiz.QET ? raiz.QET.recargo(s) : 0; if (k.yo) return 0; let i = impB(s, k); if (re) i = Math.max(0, i + re); const DO = raiz.QDO; if (DO) { if (i > 0) i *= DO.desc(s); i += DO.recargo(s); } return i; }
function impB(s, k) { const x = raiz.QO && S.P.favor ? raiz.QO.desc(k.id) : 1; if (x < 1) return Math.max(0, imp0(s, k)) * x; return imp0(s, k); }
function imp0(s, k) { const r = S.P.rep[k.id] || 0; return lim((k.rey.rasgo === "avaro" ? .12 : .06) - r * .0005 - (tal("labia") ? .04 : 0), tal("labia") ? -.02 : .01, .18); }
/* lo que de verdad pagas y te pagan por unidad, con impuesto y margen. m: precio de mercado conocido; sin él, el de hoy */
const pCompra = (s, b, m) => (m || precio(s, b)) * (1.03 + impuesto(s)) * TE("compra", -1);
const pVenta = (s, b, m) => (m || precio(s, b)) * (.97 - impuesto(s)) * TE("vende", 1) * (tal("buitre") && malPueblo(s) ? 1.2 : 1);
/* cuántas unidades tienes en total: carreta y base. Sirve para promediar lo que te costaron */
function tengo(b) { const P = S.P; let n = P.carga[b] || 0; if (P.base) n += P.base.st[b] || 0; return n; }
const malPueblo = s => s.hambre > .12 || s.peste > 0 || S.ejercitos.some(e => e.sitio && e.d === s.id);
/* recorre unidad por unidad: comprar mucho encarece, vender mucho abarata */
const dec1 = n => n.toLocaleString("es-CL", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
/* cuando llegas con varias carretas, la gente de los campos también viene a comerciar contigo: por cada unidad, el pueblo solo pone una parte (g) de la mercancía y del oro, así el precio se mueve menos y la fila sirve de algo */
const campos = () => 1 / (1 + .35 * (S.P.fila || 0));
function cotiza(s, b, q, compra, g = 1) { const o = objetivo(s, b), im = impuesto(s); let st = s.st[b], t = 0, n = 0; for (; n < q; n++) { if (compra && st < 1) break; const p = B[b].base * lim(Math.pow(o / (st + (compra ? -1 : 1) * .5 + o * .12), .75), .3, B[b].nu ? 2.4 : 6); const u = compra ? p * (1.03 + im) : p * (.97 - im) * (tal("buitre") && malPueblo(s) ? 1.2 : 1); if (!compra && (t + u) * g > s.oro) break; t += u; st += compra ? -g : g; } return { t: Math.round(t * 10) / 10, n }; }
function comprable(s, b) { const g = campos(); let q = s.st[b] < 1 ? 0 : Math.min(libre(), Math.floor((s.st[b] - 1) / g + 1e-9) + 1), n = 0, t = 0; const o = objetivo(s, b), im = impuesto(s); let st = s.st[b]; while (n < q) { const p = B[b].base * lim(Math.pow(o / (st - .5 + o * .12), .75), .3, B[b].nu ? 2.4 : 6) * (1.03 + im); if (t + p > S.P.oro) break; t += p; st -= g; n++; } return n; }
function comprar(b, q) { const s = lugar(), P = S.P; q = Math.min(q, comprable(s, b)); if (q < 1) return { ok: 0, m: "No te alcanza el oro, el espacio o no queda." }; const g = campos(), c = cotiza(s, b, q, true, g), ya = P.med[b] ? tengo(b) : 0; P.med[b] = ((P.med[b] || 0) * ya + c.t) / (ya + c.n); P.oro -= c.t; s.oro += c.t * g; if (raiz.QDO) raiz.QDO.comercio(s, c.t); s.st[b] = Math.max(0, s.st[b] - c.n * g); P.carga[b] = (P.carga[b] || 0) + c.n; P.st.compras += c.t; P.ult[b] = c.t / c.n; visita(); return { ok: 1, m: "Compras " + c.n + " de " + B[b].n.toLowerCase() + " por " + dec1(c.t) + "." }; }
/* deshacer: solo compras y ventas, de la última a la primera. Cada trato guarda cómo estaba todo lo que toca (también el azar, para que
   repetirlo dé lo mismo) y una huella de cómo quedó. Si pasa un día o haces cualquier otra cosa, la huella no calza y ya no se puede */
let tratos = [];
const huella = () => { const P = S.P, s = lugar(); return s ? JSON.stringify([S.dia, S.r, P.en, P.oro, P.cap, P.carga, P.rep, P.deuda, P.st, s.oro, s.st, S.pend.length, S.casos, P.casos]) : ""; };
function trato(f, compra) {
  return (b, q) => {
    const P = S.P, s = lugar(); if (!s) return { ok: 0, m: "No hay a quién." }; if (!deshacible()) tratos = []; const c = JSON.stringify, a = { S, s, r: S.r, b, compra, P: c({ oro: P.oro, carga: P.carga, med: P.med, uv: P.uv, ult: P.ult, rep: P.rep, st: P.st, vis: P.vis }), so: s.oro, cv: s.cv, st: c(s.st), pi: P.casos.map(x => x.pista), ca: S.pueblos.map(o => o.culpaArmas ? c(o.culpaArmas) : "") };
    const oro = P.oro, n = P.carga[b] || 0, x = f(b, q); if (x.ok) { a.n = Math.abs((P.carga[b] || 0) - n); a.t = Math.abs(P.oro - oro); a.h = huella(); tratos.push(a); } return x;
  };
}
function deshacible() { const a = tratos[tratos.length - 1]; return a && a.S === S && !S.P.r && a.h === huella() ? a : null; }
function deshacer() {
  const a = deshacible(), P = S.P; if (!a) { tratos = []; return { ok: 0, m: "Ya no se puede deshacer." }; } tratos.pop(); Object.assign(P, JSON.parse(a.P)); a.s.oro = a.so; if (a.cv === undefined) delete a.s.cv; else a.s.cv = a.cv; a.s.st = JSON.parse(a.st); P.casos.forEach((x, i) => { x.pista = a.pi[i]; });
  S.pueblos.forEach((o, i) => { if (a.ca[i]) o.culpaArmas = JSON.parse(a.ca[i]); else delete o.culpaArmas; }); S.r = a.r; return { ok: 1, m: "Deshecho: " + (a.compra ? "devuelves " : "recuperas ") + a.n + " de " + B[a.b].n.toLowerCase() + "." };
}
function casoDe(s, b) { return S.P.casos.find(c => !c.cerrado && c.k === s.k && S.dia - c.d < 50 && c.bienes.includes(b)); }
function vender(b, q) {
  const s = lugar(), P = S.P; q = Math.min(q, P.carga[b] || 0); const g = campos(), c = cotiza(s, b, q, false, g); if (c.n < 1) return { ok: 0, m: "A " + s.n + " no le queda oro para comprarte." };
  P.oro += c.t; s.oro = Math.max(0, s.oro - c.t * g); if (raiz.QDO) raiz.QDO.comercio(s, c.t); s.st[b] += c.n * g; P.carga[b] -= c.n; if (P.carga[b] <= 0) delete P.carga[b]; P.st.ventas += c.t; let m = "Vendes " + c.n + " de " + B[b].n.toLowerCase() + " por " + dec1(c.t) + "."; const gan = P.med[b] ? Math.round((c.t - P.med[b] * c.n) * 10) / 10 : 0; if (gan) m += gan > 0 ? " Ganas " + dec1(gan) + "." : " Pierdes " + dec1(-gan) + "."; P.uv[b] = { u: c.t / c.n, s: s.id, d: S.dia };
  const k = S.reinos[s.k]; masRep(k.id, .02 * c.n); if (D.COMIDA.includes(b) && s.hambre > .12) { masRep(k.id, (tal("pueblo") ? .5 : .22) * c.n); m += " La gente te lo agradece."; }
  if (b === "medicina" && s.peste) masRep(k.id, .5 * c.n);
  if (b === "armas" && enGuerra(k)) { (s.culpaArmas = s.culpaArmas || {}); S.pueblos.forEach(o => { if (k.guerra[o.k]) (o.culpaArmas = o.culpaArmas || {})[k.id] = S.dia; }); masRep(k.id, .25 * c.n); for (const e in k.guerra) if (rnd() < .5) { masRep(+e, -.55 * c.n); m += " Espías de " + S.reinos[e].n + " tomaron nota."; } }
  const ca = casoDe(s, b); if (ca) { ca.pista = Math.min(100, ca.pista + c.n * 1.1 * (S.dia - ca.d < 15 ? 1.5 : 1)); m += " Alguien se pregunta cómo llegaste tan oportunamente."; }
  visita(); return { ok: 1, m, sospecha: !!ca };
}
function viaje(d) { if (!sitioDe(d)) return null; const P = S.P, r = rutaP(pos(P), pos(sitioDe(d))); return r ? { r, dias: Math.max(1, Math.ceil(r.c / velocidad(d))) } : null; }
const CA = () => raiz.QJ, BA = () => raiz.QB;
const TE = (n, v) => raiz.QT ? 1 + v * (raiz.QT.pw(n) + (raiz.QF ? raiz.QF.pw(n) : 0)) : 1;
const HEC = (t, c) => { if (raiz.QF) raiz.QF.hecho(t, c); };
const velocidad = d => 5 * TE("vel", 1) * (CA() ? CA().mas(d) : 1) * (1 + S.P.cab * .14) * (1 - .22 * cargaT(S.P.carga) / capac()) * (estacion() === 3 ? .88 : 1) * (VI() && VI().comp("exploradora") ? 1.15 : 1);
function partir(d) { const P = S.P; P.px = P.x; P.py = P.y; const v = viaje(d); if (!v) return { ok: 0, m: "No hay camino por tierra." }; if (!irA(P, sitioDe(d))) return { ok: 0, m: "No hay camino." }; if (!P.r.length) { P.r = null; P.en = d; if (d !== -3) P.via = null; return { ok: 1, m: "Ya estás ahí." }; } if (CA()) { CA().parte(); if (d !== -3 && P.via && P.via.d === d) CA().C().desde = P.via.o; } if (d !== -3) { P.via = null; P.st.viajes++; } P.en = null; P.dest = d; P.disf = 0; return { ok: 1, m: "Partes. Llegas en " + (v.dias === 1 ? "un día." : "unos " + v.dias + " días.") }; }
const vetado = k => !(S.reinos[k] && S.reinos[k].yo) && !tal("caras") && ((S.P.veto[k] || 0) > S.dia || (S.P.rep[k] || 0) <= -70 || (S.P.reino != null && !!S.reinos[k].guerra[S.P.reino]));

/* pueblo: compras y servicios */
const costoCarreta = () => Math.round(160 * Math.pow(1.7, (S.P.cap - 30) / 20)), costoCaballo = () => 140 + S.P.cab * 190;
/* tus carretas: cuando la tuya ya no crece, se suman otras detrás (P.fila, hasta 4). No frenan; cada una suma carga, cobra quien la lleva y llama un poco más a los bandidos */
const FILA = { max: 4, cabe: 70, oro: [2000, 3500, 6000, 10000], paga: .5 }, enFila = () => S.P.fila || 0, costoFila = () => FILA.oro[Math.min(enFila(), FILA.max - 1)];
const noFila = () => { const n = enFila(); return n >= FILA.max ? "Ya llevas todas las que puedes" : S.P.cap < 130 ? "Primero agranda la tuya al máximo" : S.P.rango < n ? "Necesitas ser " + D.RANGOS[n].n : ""; };
/* en una fila, un golpe alcanza a una carreta, no a todas: qué parte de la carga total se pierde */
const parte = p => { const n = enFila(); return p >= .9 || !n ? p : p * (1 + .35 * n) / (1 + n); };
function mejorar(q) { const P = S.P; if (q === "fila") { const no = noFila(), c = costoFila(); if (no) return { ok: 0, m: no + "." }; if (P.oro < c) return { ok: 0, m: "No te alcanza." }; P.oro -= c; P.fila = enFila() + 1; P.cap += FILA.cabe; return { ok: 1, m: "Otra carreta se suma a tu viaje. Ahora cargas " + P.cap + "." }; } if (q === "carreta") { const c = costoCarreta(); if (P.oro < c || P.cap >= 130) return { ok: 0, m: "No te alcanza." }; P.oro -= c; P.cap += 20; return { ok: 1, m: "Ahora cargas " + P.cap + "." }; } const c = costoCaballo(); if (P.oro < c || P.cab >= 4) return { ok: 0, m: "No te alcanza." }; P.oro -= c; P.cab++; return { ok: 1, m: "Tus viajes serán más rápidos." }; }
const costoEsc = () => Math.round((28 + S.P.esc * 2) * (mundo("merce") ? .5 : 1));
function escolta(n) { const P = S.P, c = costoEsc(); if (n > 0) { if (P.oro < c) return { ok: 0, m: "No te alcanza." }; if (P.esc >= 24) return { ok: 0, m: "No puedes mandar a más gente en el camino." }; P.oro -= c; P.esc++; return { ok: 1, m: "Se une un escolta." }; } if (P.esc < 1) return { ok: 0, m: "" }; P.esc--; return { ok: 1, m: "Despides a un escolta." }; }
function pasa(a, b, k, q) { a[k] -= q; if (a[k] <= .001) delete a[k]; b[k] = (b[k] || 0) + q; }
function donar(b, q) { const s = lugar(), P = S.P; q = Math.min(q, P.carga[b] || 0); if (q < 1) return { ok: 0, m: "No llevas eso." }; pasa(P.carga, s.st, b, q); const k = S.reinos[s.k], u = q * B[b].base * (s.hambre > .1 && D.COMIDA.includes(b) ? .16 : .07) * (k.rey.rasgo === "piadoso" ? 1.6 : 1) * (tal("pueblo") ? 2 : 1); masRep(k.id, u); if (raiz.QH) raiz.QH.dona(s, q * B[b].base); P.donT = (P.donT || 0) + q * B[b].base; if (P.donT > 140) { P.donT = 0; HEC(s.hambre > .1 ? "pan" : "dona", { s: s.id }); } s.ira = Math.max(0, s.ira - q * .5); P.casos.forEach(c => { if (!c.cerrado && c.s === s.id) c.pista = Math.max(0, c.pista - q * 1.2); }); return { ok: 1, m: "Regalas " + q + " de " + B[b].n.toLowerCase() + ". Tu nombre suena mejor en " + k.n + "." + (raiz.QZ ? raiz.QZ.dona(s, b, q) : "") }; }
function regalar(o) { const s = lugar(), k = S.reinos[s.k], P = S.P; if (P.oro < o) return { ok: 0, m: "No te alcanza." }; P.oro -= o; k.oro += o; const g = Math.sqrt(o) * .75 * (k.rey.rasgo === "avaro" ? 1.5 : 1); masRep(k.id, g); if (P.rep[k.id] > -30) delete P.veto[k.id]; return { ok: 1, m: titulo(k)[0].toUpperCase() + titulo(k).slice(1) + " acepta tu regalo." }; }
function intrigar(a, b, sube) { /* pagar para influir entre dos reinos */ const P = S.P, c = sube ? 160 : 130; if (P.oro < c) return { ok: 0, m: "Necesitas " + c + "." }; P.oro -= c; const A = S.reinos[a], Bq = S.reinos[b]; masRel(A, Bq, sube ? 18 : -18); if (!sube) culpaCaso(S.pueblos[A.cap], "carta", 14, []); if (sube && A.guerra[b] && rel(A, Bq) > -35) { paz(A, Bq, "Gracias a un mercader, " + A.n + " y " + Bq.n + " firman la paz."); masRep(a, 14); masRep(b, 14); } return { ok: 1, m: sube ? "Tus emisarios calman los ánimos entre " + A.n + " y " + Bq.n + "." : "Siembras desconfianza entre " + A.n + " y " + Bq.n + "." }; }
function prestamo(n) { const P = S.P; if (P.deuda > 0) return { ok: 0, m: "Ya tienes una deuda." }; P.oro += n; P.deuda = Math.round(n * 1.3); P.deudaH = S.dia + 150; return { ok: 1, m: "Recibes " + n + ". Debes devolver " + P.deuda + " en 150 días." }; }
function pagarDeuda() { const P = S.P, q = Math.min(P.oro, P.deuda); if (q < 1) return { ok: 0, m: "No tienes oro." }; P.oro -= q; P.deuda -= q; if (P.deuda < 1) P.deuda = 0; return { ok: 1, m: P.deuda ? "Aún debes " + Math.round(P.deuda) + "." : "Quedas libre de deudas." }; }

/* rumores: casi siempre ciertos, porque salen del estado real del mundo */
function rumor(gratis) {
  const P = S.P, c = 6; gratis = gratis || tal("oido"); if (!gratis) { if (P.oro < c) return { ok: 0, m: "Nadie habla gratis." }; P.oro -= c; } const op = [], ps = S.pueblos.filter(s => !s.ruina && s.id !== P.en);
  for (const s of ps) for (const b of LB) { const r = precio(s, b) / B[b].base; if (r > 2.1) op.push([r * (30 / (12 + dist(s, P))), "En " + s.n + " pagan una fortuna por " + B[b].n.toLowerCase() + ": cerca de " + Math.round(precio(s, b)) + ".", s, b]); else if (r < .5) op.push([.9 * (30 / (12 + dist(s, P))), "En " + s.n + " casi regalan " + B[b].n.toLowerCase() + ": cerca de " + Math.round(precio(s, b)) + ".", s, b]); }
  for (const k of ajenos()) { for (const o of ajenos()) if (k.id < o.id && !k.guerra[o.id] && rel(k, o) < -30) op.push([1.8, k.n + " y " + o.n + " no se pueden ni ver. Huele a guerra."]); if (k.rey.edad > 62) op.push([1.1, "Dicen que " + titulo(k) + " de " + k.n + " no pasará muchos inviernos."]); }
  for (const s of ps) { if (s.peste) op.push([1.6, "Hay peste en " + s.n + ". No bebas el agua."]); if (s.ira > 55) op.push([1.5, s.n + " está a punto de levantarse contra " + S.reinos[s.k].n + "."]); }
  for (const b of S.bandas) { const s = S.pueblos[S.dom[pos(b)]]; if (s) { op.push([.8, "La banda de " + b.n + " acampa cerca de " + s.n + ". Son unos " + b.h + "."]); } }
  for (const i of S.inspectores) op.push([2.4, "Un inspector de " + S.reinos[i.k].n + " anda haciendo preguntas sobre " + S.pueblos[i.s].n + "."]);
  if (raiz.QT) raiz.QT.rumorea(op);
  if (!op.length) return { ok: 1, m: "Hoy nadie sabe nada interesante." };
  const tot = op.reduce((a, o) => a + o[0], 0); let r = rnd() * tot; const e = op.find(o => (r -= o[0]) <= 0) || op[0]; if (e[4]) e[1] = e[4]();
  if (e[2] && rnd() < .9) { const v = P.vis[e[2].id] = P.vis[e[2].id] || { d: S.dia, p: {} }; v.p[e[3]] = +precio(e[2], e[3]).toFixed(1); v.d = Math.max(v.d, S.dia); (v.r = v.r || {})[e[3]] = 1; }
  P.rumores = [{ d: S.dia, t: e[1] }].concat(P.rumores || []).slice(0, 12); return { ok: 1, m: e[1] };
}

/* encargos: nacen de la escasez real */
function encargos() {
  S.contratos = S.contratos.filter(c => { if (c.h < S.dia || S.pueblos[c.s].ruina) return false; return true; });
  if (S.contratos.length < 5 && rnd() < .09) { const op = []; for (const s of S.pueblos) if (!s.ruina && !S.contratos.some(c => c.s === s.id)) for (const b of LB) if (precio(s, b) / B[b].base > 1.55) op.push([s, b]); if (op.length) { const [s, b] = elige(op); const q = B[b].nu ? ent(2, 3) : Math.max(4, Math.min(ent(8, 24) + S.P.rango * 8, Math.round(420 * (1 + S.P.rango) / B[b].base))); S.contratos.push({ id: nid(), s: s.id, b, q, p: Math.round(q * precio(s, b) * 1.12), h: S.dia + ent(26, 50), t: b === "medicina" ? "por la salud del pueblo" : D.COMIDA.includes(b) ? "para no pasar hambre" : b === "armas" ? "para la guardia" : "con urgencia" }); } }
}
function entregar(id) { const c = S.contratos.find(c => c.id === id), P = S.P; if (!c || P.en !== c.s || (P.carga[c.b] || 0) < c.q) return { ok: 0, m: "Te falta mercancía." }; const s = S.pueblos[c.s]; pasa(P.carga, s.st, c.b, c.q); P.oro += c.p; masRep(s.k, 7); P.st.encargos++; P.st.ventas += c.p; S.contratos = S.contratos.filter(x => x !== c); visita(); return { ok: 1, m: "Encargo cumplido: +" + c.p + " de oro y mejor fama en " + S.reinos[s.k].n + "." }; }

/* ---------- sombras: sabotaje, pistas e investigación ---------- */
function puenteCerca() { const P = S.P; return S.puentes.filter(p => !p.roto && Math.hypot(p.p % W - P.x, ((p.p / W) | 0) - P.y) < 13).sort((a, b) => Math.hypot(a.p % W - P.x, ((a.p / W) | 0) - P.y) - Math.hypot(b.p % W - P.x, ((b.p / W) | 0) - P.y))[0]; }
const costoOp = (op, me) => Math.round((D.METODOS[me].costo * (mundo("bandas") && me === "bandidos" ? .6 : 1) + ({ revuelta: 90, carta: 80, rey: 700 }[op] || 0)) * (1 + S.P.rango * .35));
function preveeOp(op, me) {
  const s = lugar(), O = D.OPS[op], M = D.METODOS[me], P = S.P; let no = ""; const lluvia = S.clima === "lluvia" || S.clima === "tormenta";
  if (me === "disfraz" && P.esc < 3 && !tal("caras")) no = "Necesitas 3 escoltas"; if (op === "puente" && !puenteCerca()) no = "No hay puentes cerca"; if (op === "rey" && S.reinos[s.k].cap !== s.id) no = "El monarca no está aquí"; if (op === "campos" && vivos(s) < .25) no = "Ya no queda qué quemar"; if (op === "robo" && libre() < 1) no = "No tienes espacio"; if (op === "pozo" && s.peste) no = "Ya hay peste"; if (op === "mina" && s.paro) no = "Ya está detenida"; if (S.reinos[s.k].yo) no = "Es tu propio pueblo"; if (op === "carta" && vivosR().length < 2) no = "No hay a quién culpar";
  if (P.oro < costoOp(op, me)) no = no || "No te alcanza"; if (P.en !== s.id) no = "Debes estar ahí";
  const ex = lim(M.exito - O.dif + P.sig * .5 - s.vig * .35 - s.gar * .0022 - (lluvia && !tal("fuego") && ["campos", "granero", "puente"].includes(op) ? .25 : 0) + (tal("fuego") && ["campos", "granero", "puente", "armeria"].includes(op) ? .3 : 0) + (tal("sombra") ? .1 : 0), .05, .96), pi = lim(O.pista * M.pista * (1 - P.sig) * (1 + s.vig * .5) * (lluvia ? .8 : 1) * (tal("sombra") ? .88 : 1), 4, 100);
  return { ex, pi, costo: costoOp(op, me), no };
}
function culpaCaso(s, tipo, pista, bienes) { const c = { id: nid(), s: s.id, k: s.k, tipo, pista, d: S.dia, bienes, inv: 0, cerrado: 0 }; S.P.casos.push(c); return c; }
function operar(op, me, otro) {
  const p = preveeOp(op, me); if (p.no) return { ok: 0, m: p.no }; const s = lugar(), O = D.OPS[op], P = S.P, k = S.reinos[s.k]; P.oro -= p.costo; P.st.ops++; const ok = rnd() < p.ex; let m = ""; s.vig = Math.min(1, s.vig + .3); s.culpa = S.dia;
  if (ok) { P.culpas++; if (raiz.QH) raiz.QH.marca("op:" + op, null, { s: s.id }, ""); HEC("sombra", { s: s.id }); if (raiz.QF && ["campos", "granero"].includes(op)) raiz.QF.pasa(s, "campos", 1);
    if (O.afecta.some(b => D.COMIDA.includes(b))) s.culpaComida = S.dia;
    if (op === "campos") { quemarCampos(s, 1); m = "Los campos de " + s.n + " arden toda la noche."; }
    if (op === "granero") { D.COMIDA.forEach(b => s.st[b] *= .18); efecto(s.x, s.y, "fuego"); m = "El granero de " + s.n + " queda en cenizas."; }
    if (op === "robo") { const r = LB.slice().sort((a, b) => B[b].base - B[a].base); let q = Math.min(libre(), 10 + P.esc * 3), t = []; for (const b of r) { const n = Math.min(q, Math.floor(s.st[b] * .5)); if (n > 0) { s.st[b] -= n; P.carga[b] = (P.carga[b] || 0) + n; q -= n; t.push(n + " de " + B[b].n.toLowerCase()); } if (q < 1) break; } m = "Sales de " + s.n + " con " + (t.join(", ") || "nada") + "."; }
    if (op === "mina") { s.paro = 60; m = "La producción de " + s.n + " queda detenida."; }
    if (op === "armeria") { s.st.armas = 0; s.gar *= .75; efecto(s.x, s.y, "batalla"); m = "Vuela por los aires la armería de " + s.n + "."; }
    if (op === "puente") { const b = puenteCerca(); b.roto = S.dia + 100; S.sobre[b.p] = 3; cacheR = {}; pinta(b.p); efecto(b.p % W, (b.p / W) | 0, "fuego"); m = "Un puente cerca de " + s.n + " se quema y cae al río."; }
    if (op === "pozo") { contagiar(s, null, 1); s.peste = .2; m = "Algo anda mal con el agua de " + s.n + "."; }
    if (op === "ratas") { s.ratas = Math.min(1, (s.ratas || 0) + .55); s.culpaComida = S.dia; m = "Algo corre entre los sacos del granero de " + s.n + "."; }
    if (op === "revuelta") { s.ira = Math.min(100, s.ira + 42); m = "En " + s.n + " ya nadie habla en voz baja contra " + titulo(k) + "."; }
    if (op === "carta") { const o = S.reinos[otro] && otro !== k.id && S.reinos[otro].vivo ? S.reinos[otro] : elige(ajenos().filter(x => x !== k)); masRel(k, o, -45); m = "Una carta insultante de " + o.n + " llega a manos de " + titulo(k) + "."; if (k.rey.rasgo === "belicoso" && rnd() < .5) guerra(k, o, "por una carta que nadie recuerda haber escrito", 1); }
    if (op === "moneda") { const g = Math.round(s.oro * .3); s.oro *= .15; P.oro += g; m = s.n + " queda llena de monedas que no valen nada. Te guardas " + g + " de las buenas."; }
    if (op === "emboscada") { let n = 0, v = 0; for (const c of S.caravanas) if (c.o === s.id || c.d === s.id) { c.muerta = 1; n++; const q = Math.min(libre(), Math.floor(c.q * .4)); if (q > 0) { P.carga[c.b] = (P.carga[c.b] || 0) + q; v += q; } efecto(c.x, c.y, "batalla"); } S.caravanas = S.caravanas.filter(c => !c.muerta); m = n ? "Caen " + n + " caravanas de " + s.n + ". Recoges " + v + " bultos." : "Nadie pasó por el camino. Mala noche."; }
    if (op === "rey") { const v = k.rey.n; m = v + " no despierta."; sucesion(k, (k.rey.f ? "La reina " : "El rey ") + v + " de " + k.n + " aparece sin vida. Nadie vio nada.", 1); }
    if (op !== "rey") cron(m, "sombra", 1);
  } else { m = "Sale mal. " + { yo: "Escapas por los tejados.", bandidos: "Los bandidos se dispersan y dicen tu nombre en voz muy alta.", disfraz: "Los uniformes no engañaron a nadie." }[me]; if (me !== "yo" && P.esc && rnd() < .4 && me === "disfraz") P.esc--; }
  let pi = p.pi * (ok ? 1 : 1.35);
  if (me === "disfraz" && ok) { const o = S.reinos[otro] && otro !== k.id ? S.reinos[otro] : elige(ajenos().filter(x => x !== k)); if (o) { masRel(k, o, -32); m += " Los testigos juran que eran soldados de " + o.n + "."; } }
  const c = culpaCaso(s, op, pi, O.afecta); if (me === "bandidos" && rnd() < .3) c.chan = S.dia + ent(25, 70);
  if (!ok && me === "yo" && rnd() < .3) { c.pista = 100; }
  return { ok: 1, exito: ok, m };
}
function casos() {
  const P = S.P;
  for (const c of P.casos) {
    if (c.cerrado) continue; const k = S.reinos[c.k]; if (!k.vivo) { c.cerrado = 1; continue; }
    if (c.chan === S.dia) evento("chantaje", { c: c.id });
    if (c.pista >= 100) { descubierto(c); continue; }
    if (c.inv) { const i = S.inspectores.find(i => i.c === c.id); if (!i) { c.inv = 0; } else if (!i.r) { c.pista += .95 * (k.rey.rasgo === "paranoico" ? 2 : 1); if (++i.t > 45) { i.vuelve = 1; if (!irA(i, S.pueblos[k.cap])) i.t = 999; cron("El inspector de " + k.n + " se va de " + S.pueblos[c.s].n + " con las manos vacías.", "sombra"); c.pista *= .4; c.inv = 0; i.c = -1; } } }
    else { c.pista -= .22 * (tal("olvido") ? 3 : 1); if (c.pista > 27 && S.dia - c.d > 3 && rnd() < .045) { const o = S.pueblos[k.cap], i = { id: nid(), c: c.id, k: k.id, s: c.s, x: o.x, y: o.y, px: o.x, py: o.y, t: 0 }; c.inv = 1; if (o.id !== c.s) irA(i, S.pueblos[c.s]); S.inspectores.push(i); cron(k.n + " envía un inspector a " + S.pueblos[c.s].n + ".", "sombra"); if (P.esp[c.s]) aviso("Tu informante avisa: va un inspector hacia " + S.pueblos[c.s].n + "."); } if (c.pista <= 0) c.cerrado = 1; }
  }
  if (P.casos.length > 30) P.casos = P.casos.filter(c => !c.cerrado);
  S.inspectores = S.inspectores.filter(i => { const ll = mover(i, 4.5); return !(i.vuelve && ll) && i.t < 900 && S.reinos[i.k].vivo; });
}
function descubierto(c) {
  const P = S.P, k = S.reinos[c.k]; c.cerrado = 1; S.inspectores = S.inspectores.filter(i => i.c !== c.id); const g = c.tipo === "rey" ? 100 : c.tipo === "carta" ? 35 : 55; masRep(k.id, -g); P.veto[k.id] = S.dia + 150; for (const o of ajenos()) if (o !== k) masRep(o.id, k.guerra[o.id] || rel(k, o) < -40 ? 8 : -6);
  cron(k.n + " descubre que fuiste tú: " + D.OPS[c.tipo].n.toLowerCase() + " en " + S.pueblos[c.s].n + ".", "tu", 1);
  const s = lugar(); evento(s && s.k === k.id ? "captura" : "descubierto", { k: k.id, t: c.tipo });
}
function sobornar(id) { const c = S.P.casos.find(c => c.id === id), P = S.P, k = S.reinos[c.k], co = Math.round(50 + c.pista * 3 * (1 + P.rango * .4)); if (P.oro < co) return { ok: 0, m: "Pide " + co + "." }; P.oro -= co; if (rnd() < (k.rey.rasgo === "justo" ? .3 : k.rey.rasgo === "avaro" ? .92 : .72)) { c.pista *= .25; const i = S.inspectores.find(i => i.c === c.id); if (i) { i.vuelve = 1; i.c = -1; irA(i, S.pueblos[k.cap]); } c.inv = 0; return { ok: 1, m: "El inspector pierde sus notas. Qué mala suerte." }; } c.pista = Math.min(100, c.pista + 18); return { ok: 1, m: "Se guarda tu oro y también tu nombre." }; }
function culpar(id, o) { const c = S.P.casos.find(c => c.id === id), P = S.P, co = 110 + P.rango * 60; if (P.oro < co) return { ok: 0, m: "Necesitas " + co + "." }; P.oro -= co; const k = S.reinos[c.k], x = S.reinos[o]; if (rnd() < .62 + P.sig * .5 - (c.inv ? .12 : 0)) { c.cerrado = 1; const i = S.inspectores.find(i => i.c === c.id); if (i) { i.vuelve = 1; i.c = -1; irA(i, S.pueblos[k.cap]); } masRel(k, x, -38); cron(k.n + " culpa a " + x.n + " por lo ocurrido en " + S.pueblos[c.s].n + ".", "sombra", 1); return { ok: 1, m: "Aparecen monedas de " + x.n + " en el lugar. Caso cerrado." }; } c.pista = Math.min(100, c.pista + 22); return { ok: 1, m: "La prueba falsa era demasiado perfecta. Sospechan más." }; }

/* ---------- caravanas propias ---------- */
const maxCars = () => [0, 3, 6, 10, 14][S.P.rango];
const capCar = c => c.cap + (tal("cuentas") ? 12 : 0);
function nuevaCar(a, b, ba, bb) { const P = S.P, c = 220 + P.cars.length * 60; if (P.cars.length >= maxCars()) return { ok: 0, m: "Tu rango no permite más caravanas." }; if (P.oro < c) return { ok: 0, m: "Cuesta " + c + "." }; if (a === b) return { ok: 0, m: "Elige dos lugares distintos." }; P.oro -= c; const s = sitioDe(a); P.cars.push({ id: nid(), a, b, ba, bb: bb || "", x: s.x, y: s.y, px: s.x, py: s.y, en: a, hacia: b, carga: {}, cap: 24, esc: 0, gan: 0, costo: 0, esp: 0, act: 1 }); return { ok: 1, m: "Caravana lista. Trabaja sola." }; }
const sitioDe = i => i === -2 ? S.P.base : i === -3 ? S.P.pto : i < -4 && i > -10 ? raiz.QCB && raiz.QCB.enCod(i) :   /* -5 a -7: tus otras bases */   /* -3: un punto del camino, ver QCO.ve */ i <= -10 ? S.sitios[-10 - i] : S.pueblos[i];
function misCaravanas() {
  const P = S.P;
  for (const c of P.cars) {
    c.px = c.x; c.py = c.y; if (!tal("cuentas")) { P.oro -= .5; c.gan -= .5; }
    if (c.r) { const ll = mover(c, 4.6);
      for (const b of S.bandas) if (!b.paz && dist(b, c) < 2.6 && rnd() < .12) { const f = c.esc * 1.25 * (tal("general") ? 1.3 : 1) * (.6 + rnd() * .8), g = b.h * (.6 + rnd() * .8); efecto(c.x, c.y, "batalla"); if (f >= g) { b.h -= Math.ceil(f * .5); if (rnd() < .4) c.esc = Math.max(0, c.esc - 1); aviso("Tu escolta defiende la caravana de los bandidos."); } else { const v = Math.round(valor(c.carga)); c.carga = {}; c.esc = Math.floor(c.esc * .5); aviso("Bandidos roban tu caravana. Pierdes unos " + v + " de oro en mercancía."); cron("Asaltan una de tus caravanas.", "tu"); } }
      if (ll) { c.en = c.hacia; descarga(c); } continue; }
    if (c.en === undefined || c.en === null) { irA(c, sitioDe(c.hacia)); continue; }
    const s = sitioDe(c.en); if (!s) continue; const otro = c.en === c.a ? c.b : c.a, d = sitioDe(otro), bn = c.en === c.a ? c.ba : c.bb;
    if (!d || (d.k !== undefined && vetado(d.k)) || (s.k !== undefined && vetado(s.k)) || d.ruina) { c.esp++; continue; }
    if (bn && !cargaT(c.carga)) carga(c, s, d, bn === "*" ? mejorBien(s, d) : bn);
    if (!cargaT(c.carga) && bn && ++c.esp < 7) continue;
    c.esp = 0; c.hacia = otro; c.en = null; irA(c, d);
  }
}
/* modo automático: el bien que más gana entre los dos lugares */
function mejorBien(s, d) { const P = S.P; if (s === P.base) return LB.filter(b => (s.st[b] || 0) >= 3).sort((a, b) => precio(d, b) * Math.min(24, s.st[b]) - precio(d, a) * Math.min(24, s.st[a]))[0]; if (d === P.base) return ""; let m = [25, ""]; for (const b of LB) { if (s.st[b] < 4) continue; const g = (precio(d, b) * .82 - precio(s, b) * 1.12) * Math.min(20, s.st[b] * .6); if (g > m[0]) m = [g, b]; } return m[1]; }
function carga(c, s, d, b) {
  if (!b) return; const P = S.P; if (s === P.base) { const q = Math.min(capCar(c), Math.floor(s.st[b] || 0)); if (q > 0) pasa(s.st, c.carga, b, q); return; }
  let q = 0, t = 0; while (q < capCar(c) && s.st[b] >= 2) { const u = cotiza(s, b, 1, true).t; if (P.oro - u < 15) break; if (d !== P.base && u > precio(d, b) * .8) break; P.oro -= u; s.oro += u; s.st[b]--; q++; t += u; } if (q) { c.carga[b] = q; c.gan -= t; P.st.compras += t; }
}
function descarga(c) {
  const s = sitioDe(c.en), P = S.P; if (!s) return; for (const b in c.carga) { let q = c.carga[b]; if (s === P.base) { const n = Math.min(q, cabeB(s, b)); if (n > 0) pasa(c.carga, s.st, b, n); continue; }
    if (vetado(s.k) || s.ruina) continue; const v = cotiza(s, b, q, false); if (v.n) { P.oro += v.t; s.oro -= v.t; s.st[b] += v.n; c.gan += v.t; P.st.ventas += v.t; pasa({ [b]: v.n }, {}, b, v.n); c.carga[b] -= v.n; if (c.carga[b] <= 0) delete c.carga[b]; const ca = casoDe(s, b); if (ca) ca.pista += v.n * .5; } }
}
function escCar(id, n) { const c = S.P.cars.find(c => c.id === id), P = S.P; if (n > 0) { if (P.tropas > 0) P.tropas--; else if (P.oro >= 28) P.oro -= 28; else return { ok: 0, m: "No te alcanza." }; c.esc++; } else if (c.esc > 0) { c.esc--; if (P.base) P.tropas++; } return { ok: 1, m: "" }; }
function venderCar(id) { const P = S.P, c = P.cars.find(c => c.id === id); P.cars = P.cars.filter(x => x !== c); P.oro += 100; return { ok: 1, m: "Vendes la caravana por 100." }; }

/* ---------- base ---------- */
/* el almacén (capB) es para todo. Los graneros guardan solo comida (granB), aparte: lo que no cabe ahí ocupa lugar en el almacén. usoB: cuánto del almacén está ocupado; cabeB: cuánto cabe todavía de un bien */
const esCom = k => D.COMIDA.includes(k), comB = b => { let n = 0; for (const k of D.COMIDA) n += b.st[k] || 0; return n; }, granB = b => (b.ed.granero || 0) * 5000 + Math.max(0, (b.ed.granero || 0) - 6) * 3000, usoB = b => cargaT(b.st) - Math.min(comB(b), granB(b)), cabeB = (b, k) => Math.max(0, capB(b) - usoB(b)) + (esCom(k) ? Math.max(0, granB(b) - comB(b)) : 0);
const capB = b => 100 + (b.ed.almacen || 0) * 500 + Math.max(0, (b.ed.almacen || 0) - 8) * 500 + (b.ed.granero || 0) * 200, capBase = () => capB(S.P.base), maxTropas = () => S.P.base && S.P.base.ix ? (S.P.base.ed.cuartel || 0) * 15 + 5 : S.P.base ? (S.P.base.ed.cuartel || 0) * 15 + 5 + (S.P.reino != null ? 20 + pueblosDe(S.reinos[S.P.reino]).length * 15 : 0) + (raiz.QMA ? raiz.QMA.pw("tropas") : 0) : 0;
const comidaCarga = () => D.COMIDA.reduce((a, b) => a + (S.P.carga[b] || 0), 0);
/* fundar no pide rango ni permiso: solo materiales. El dueño de la tierra ya vendrá a hablar (evento bTierras) */
function faltaFundar() { const P = S.P, F = D.FUNDAR, r = (t, a, z) => ({ t, a: Math.max(0, Math.min(a, z)), z, ok: a >= z, d: "" }); return [r(F.oro + " de oro", Math.floor(P.oro), F.oro), r(F.madera + " de madera", P.carga.madera || 0, F.madera), r(F.hierro + " de hierro", P.carga.hierro || 0, F.hierro), r(F.comida + " de comida (pan, pescado o trigo)", comidaCarga(), F.comida)]; }
function puedeFundar(q) { const P = S.P, x = q % W, y = (q / W) | 0; if (P.base) return "Ya tienes una base."; if (![3, 4, 5, 7, 8].includes(S.ter[q]) || S.sobre[q]) return "Ese terreno no sirve."; if (S.pueblos.some(s => dist(s, { x, y }) < 5)) return "Muy cerca de un pueblo."; if (S.sitios.some(s => !s.visto && dist(s, { x, y }) < 2)) return "Ahí hay algo por explorar."; if (!rutaP(pos(P), q)) return "No se puede llegar."; const f = faltaFundar().filter(x => !x.ok); return f.length ? "Te falta: " + f.map(x => x.t).join(", ") + "." : ""; }
/* una base nueva sobre el mapa, y su camino hasta el pueblo más cercano. Sirve para la primera y para las otras */
function asienta(q, n) { const x = q % W, y = (q / W) | 0, a = alrededor({ x, y }, 5), g = t => (a[t] || 0) / 121; return { x, y, n: (n || "Mi base").slice(0, 16), st: {}, ed: {}, dia: S.dia, fe: { trigo: .35 + g(T.PASTO) + g(T.TRIGO) * .6, madera: .15 + g(T.BOSQUE) * 1.5, hierro: .08 + g(T.COLINA) * 1.4 + g(T.MONTE) * 2 }, sem: ent(1, 1e6), muro: 0 }; }
function camina(b) { const q = pos(b); S.ter[q] = S.orig[q] = T.PASTO; const c = S.pueblos.slice().sort((p, r) => dist(p, b) - dist(r, b))[0], r = ruta(q, pos(c)); if (r) r.slice(0, -1).forEach(i => { if (S.ter[i] === T.RIO) { if (!S.sobre[i]) { S.sobre[i] = 2; S.puentes.push({ p: i, roto: 0 }); } } else if (!S.sobre[i]) S.sobre[i] = 1; }); cacheR = {}; S.sucio = true; }
function fundar(q, n) { const no = puedeFundar(q); if (no) return { ok: 0, m: no }; const P = S.P, x = q % W, y = (q / W) | 0; P.oro -= D.FUNDAR.oro; const com = {}; for (const b of ["madera", "hierro"]) pasa(P.carga, {}, b, D.FUNDAR[b]); let fc = D.FUNDAR.comida; for (const b of ["trigo", "pescado", "pan"]) { const n = Math.min(fc, P.carga[b] || 0); if (n) { pasa(P.carga, com, b, n); fc -= n; } } P.base = asienta(q, n); BA().nueva(P.base, com); HEC("base", { x: P.base.n });
  camina(P.base); cron("Fundas " + P.base.n + ". Por primera vez tienes un lugar propio.", "tu"); return { ok: 1, m: "Fundaste " + P.base.n + "." }; }
const costoEd = e => BA().precio(e).oro;
const construir = e => BA().obra(e);
const costoTropa = () => tal("armero") ? 0 : mundo("merce") ? 9 : 18;
function entrenar(n) { const P = S.P, b = P.base, ct = costoTropa(); let i = 0, af = 0; while (i < n && P.tropas < maxTropas() && (b.st.armas || 0) >= 1) { const m = BA().pob(b) > 4 ? 1 : 2; if (P.oro < ct * m) break; BA().recluta(1); if (m > 1) af++; P.oro -= ct * m; b.st.armas--; if (!(b.st.armas > .01)) delete b.st.armas; P.tropas++; i++; } return i ? { ok: 1, m: "Entrenas " + i + (i > 1 ? " soldados" : " soldado") + (af ? ", " + af + " contratados afuera al doble" : "") + "." } : { ok: 0, m: P.tropas >= maxTropas() ? "No caben más. Amplía el cuartel." : (b.st.armas || 0) < 1 ? "Faltan armas en la despensa (1 por soldado)." : "Falta oro." }; }
function mueveBase(b, q) { const P = S.P, bs = P.base; if (q > 0) { q = Math.min(q, P.carga[b] || 0, Math.floor(cabeB(bs, b))); if (q < 1) return { ok: 0, m: "No cabe más." }; pasa(P.carga, bs.st, b, q); } else { q = Math.min(-q, Math.floor(bs.st[b] || 0), libre()); if (q < 1) return { ok: 0, m: "No cabe en la carreta." }; pasa(bs.st, P.carga, b, q); } return { ok: 1, m: "Listo." }; }
function asaltoBase(a) {
  const P = S.P, b = P.base, k = S.reinos[a.k]; if (!b) return volver(a); const A = fuerza(a) * (.75 + rnd() * .5), Df = (BA().defensa(b) * 1.4 + 2) * (.75 + rnd() * .5); efecto(b.x, b.y, "batalla");
  if (Df > A) { a.h *= .45; P.tropas = Math.floor(P.tropas * (1 - .5 * A / Df)); masRep(k.id, 25); cron(P.base.n + " resiste al ejército de " + k.n + ". Ya no te miran como a un simple mercader.", "tu"); aviso("¡Tu base resiste al ejército de " + k.n + "!"); }
  else { for (const e in b.ed) if (b.ed[e] > 0 && rnd() < .6) b.ed[e]--; b.st = {}; BA().arrasa(b); P.tropas = Math.floor(P.tropas * .3); P.oro *= .7; masRep(k.id, 30); cron("El ejército de " + k.n + " arrasa " + b.n + ".", "tu"); aviso("El ejército de " + k.n + " arrasa tu base."); } volver(a);
}
/* atacar a una banda cercana al camino */
/* lo que ayuda a pelear. La pantalla muestra esta misma lista. q: "esc" si pelean tus escoltas, "tropas" si son soldados */
function ventajas(q) { const P = S.P, l = [], te = TE("comb", 1); if (te !== 1) l.push([te > 1 ? "tus objetos y tu fama" : "tu mala fama", te]); if (VI() && VI().comp("general")) l.push(["viajas con un general", 1.3]); if (VI() && VI().comp("cazadora")) l.push(["viajas con alguien que caza", 1.12]); if (tal("general")) l.push(["tu talento", 1.3]);
  if (q !== "tropas" && P.esc > 0) { const ar = Math.min(1, (P.carga.armas || 0) / P.esc); if (ar > .1) l.push(["llevas armas para " + (ar >= 1 ? "todos" : "algunos"), 1 + ar * .25]); if (raiz.QPE) { const v = raiz.QPE.vet(); if (v) l.push(["tu gente tiene experiencia", 1 + v]); } } return l; }
function combate(mios, suyos, bono, q) { const r = combate0(mios, suyos, bono, q); if (raiz.QPE) raiz.QPE.tras(r, mios, q || "esc"); return r; }
function combate0(mios, suyos, bono, q) { const a = mios * 1.15 * ventajas(q).reduce((x, v) => x * v[1], 1) * (bono || 1) * (.65 + rnd() * .7), b = suyos * (.65 + rnd() * .7), g = a > b, r = Math.min(a, b) / Math.max(a, b, .01); return { gana: g, bajas: Math.min(mios, Math.round(mios * (g ? r * .35 : .45 + rnd() * .3))) }; }

/* ====================== EL QUINTO REINO ====================== */
const ajenos = () => vivosR().filter(k => !k.yo), miReino = () => S.P.reino != null ? S.reinos[S.P.reino] : null;
function botin(n) { n = Math.round(n * (tal("saqueo") ? 3 : 1)); S.P.oro += n; return n; }
function puedeProclamar() { const P = S.P; return P.reino != null ? "Ya tienes un reino." : !P.base ? "Necesitas una base." : P.rango < 3 && P.base.et < 3 ? "Tu base debe ser una Ciudad, o tú una Potencia." : P.oro < 500 ? "Fundar un reino cuesta al menos 500 de oro." : ""; }
/* x: { id: para qué se funda, c: con qué te coronas }. Lo que cambia cada cosa está en mando.js */
function proclamar(n, x) {
  const MA = raiz.QMA, no = puedeProclamar(), P = S.P, cu = MA && x && MA.CORONA[x.c] ? MA.CORONA[x.c].c : 1500; if (no) return { ok: 0, m: no }; if (P.oro < cu) return { ok: 0, m: "Cuesta " + cu.toLocaleString("es-CL") + " de oro." }; P.oro -= cu; const k = { id: S.reinos.length, n: (n || "Quinto Reino").slice(0, 18), rey: { n: "", f: false, edad: 30, rasgo: "justo" }, oro: 0, rel: {}, guerra: {}, tregua: {}, vivo: true, cap: -1, nac: S.dia, yo: 1, imp: 1 }; S.reinos.push(k); P.reino = k.id; P.rep[k.id] = 100; P.rango = 4; HEC("reino", {});
  cron("Te coronas en " + P.base.n + ". Nace " + k.n + ", el quinto reino.", "tu"); efecto(P.base.x, P.base.y, "guerra"); for (const o of ajenos()) { const r = P.rep[o.id] || 0; masRep(o.id, r > 25 ? 5 : -12); setRel(o, k, P.rep[o.id]); if (r < -30 && rnd() < .6) guerra(o, k, "porque ningún mercader debería llevar corona"); } const t = MA && x ? MA.funda(x) : ""; if (MA && !x) MA.reconocen(); evento("coronacion", {}); ofreceTalento(); return { ok: 1, m: "¡Nace " + k.n + "!", t };
}
const probBandera = s => { const P = S.P, k = S.reinos[s.k]; return lim((s.ira - 28) * .012 + (P.rep[k.id] || 0) * .002 + (s.hambre > .1 ? .12 : 0) + (tal("corona") ? .25 : 0) - s.gar * .004 + (s.le === undefined ? 0 : (50 - s.le) * .006 + raiz.QZ.afecto(s) * .003) - (k.cap === s.id ? .35 : 0), .02, .95); };
const costoBandera = s => Math.round(150 + s.pop * 2.5);
function bandera() { const s = lugar(), k = S.reinos[s.k], m = miReino(), P = S.P, c = costoBandera(s); if (!m || k.yo) return { ok: 0, m: "" }; if (P.oro < c) return { ok: 0, m: "Necesitas " + c + "." }; P.oro -= c; if (rnd() < probBandera(s)) { s.vol = 1; s.k = m.id; if (m.cap < 0) m.cap = s.id; s.ira = 18; if (k.cap === s.id) mudarCapital(k); S.sucio = true; masRep(k.id, -35); cron(s.n + " cambia de bandera y se une a " + m.n + ".", "tu"); efecto(s.x, s.y, "guerra"); if (k.vivo && rnd() < .45) guerra(k, m, "por la traición de " + s.n); return { ok: 1, m: "¡" + s.n + " se une a tu reino!" }; } masRep(k.id, -12); return { ok: 1, m: "Escuchan tu oferta, toman tu oro y se quedan como están." }; }
function marchar(d, n) { const P = S.P, m = miReino(), s = S.pueblos[d]; n = Math.min(n, P.tropas); if (!m || n < 8) return { ok: 0, m: "Un ejército necesita al menos 8 tropas." }; if (!m.guerra[s.k]) return { ok: 0, m: "Primero declara la guerra a " + S.reinos[s.k].n + "." }; const o = P.base || S.pueblos[m.cap]; if (!o) return { ok: 0, m: "No tienes desde dónde partir." }; let com = 4; if (P.base) for (const b of D.COMIDA) { const q = Math.min(P.base.st[b] || 0, n * .5 - com); if (q > 0) { P.base.st[b] -= q; com += q; } } const e = { id: nid(), k: m.id, x: o.x, y: o.y, px: o.x, py: o.y, h: n, h0: n, eq: 1, com, d, t: 0 }; if (!irA(e, s)) return { ok: 0, m: "No hay camino." }; P.tropas -= n; S.ejercitos.push(e); return { ok: 1, m: n + " soldados marchan hacia " + s.n + "." }; }
function retirar(id) { const e = S.ejercitos.find(e => e.id === id); if (e) volver(e); return { ok: 1, m: "Tocan retirada." }; }
function declarar(k) { const m = miReino(), o = S.reinos[k]; if ((o.tregua[m.id] || 0) > S.dia) return { ok: 0, m: "Hay una tregua por " + (o.tregua[m.id] - S.dia) + " días más." }; o.ali = 0; guerra(m, o, "", 1); HEC("guerra", { x: o.n }); return { ok: 1, m: "Estás en guerra con " + o.n + "." }; }
const costoPaz = o => Math.round(200 + poder(o) * .6);
function pedirPaz(k) { const m = miReino(), o = S.reinos[k], c = costoPaz(o), P = S.P; if (P.oro < c) return { ok: 0, m: "Piden " + c + "." }; if (S.dia - m.guerra[k] < 25) return { ok: 0, m: "Es muy pronto: ni siquiera han enterrado a sus muertos." }; if (rnd() < .35 + (S.dia - m.guerra[k]) / 500 + (o.rey.rasgo === "avaro" ? .25 : 0) - (o.rey.rasgo === "belicoso" ? .2 : 0)) { P.oro -= c; o.oro += c; paz(m, o); masRep(k, 25); return { ok: 1, m: "Firman la paz." }; } return { ok: 1, m: "Devuelven tu carta sin abrir." }; }
function aliar(k) { const o = S.reinos[k], P = S.P; if ((P.rep[k] || 0) < 40) return { ok: 0, m: "Necesitas 40 de reputación con ellos." }; if (P.oro < 300) return { ok: 0, m: "Los regalos cuestan 300." }; P.oro -= 300; o.ali = 1; masRep(k, 10); cron(o.n + " y " + miReino().n + " firman una alianza.", "paz"); return { ok: 1, m: o.n + " peleará a tu lado." }; }
function tributo(k) { const o = S.reinos[k], P = S.P; if ((P.trib || 0) > S.dia) return { ok: 0, m: "Ya exigiste tributo hace poco." }; P.trib = S.dia + 120; const f = P.tropas * 1.6 / (pueblosDe(o).reduce((a, s) => a + s.gar, 0) + 1); if (rnd() < lim(f - .25, .03, .9)) { const g = Math.round(200 + o.oro * .3); o.oro = Math.max(0, o.oro - g); P.oro += g; masRep(k, -18); return { ok: 1, m: "Pagan " + g + " con los dientes apretados." }; } masRep(k, -25); if (rnd() < .4) guerra(o, miReino(), "tras una exigencia insolente"); return { ok: 1, m: "Se ríen de tu mensajero." }; }
function guarnecer(n) { const s = lugar(), P = S.P; n = Math.min(n, P.tropas); if (n < 1) return { ok: 0, m: "No tienes tropas en la base." }; P.tropas -= n; s.gar += n; return { ok: 1, m: n + " soldados se quedan en " + s.n + "." }; }
function amurallar() { const s = lugar(), P = S.P, c = 250 * (s.muro + 1); if (s.muro >= 5) return { ok: 0, m: "No pueden ser más altos." }; if (P.oro < c) return { ok: 0, m: "Cuesta " + c + "." }; P.oro -= c; s.muro++; return { ok: 1, m: "Suben los muros de " + s.n + "." }; }
function reclutar() { const s = lugar(), P = S.P, n = Math.floor(Math.min(10, s.pop * .06, maxTropas() - P.tropas)); if (n < 1) return { ok: 0, m: "No hay lugar para más tropas." }; if (P.oro < n * 12) return { ok: 0, m: "Cuesta " + n * 12 + "." }; P.oro -= n * 12; s.pop -= n; s.ira += 9; P.tropas += n; return { ok: 1, m: n + " vecinos de " + s.n + " se suman a tus tropas." }; }
/* en tus pueblos los guardias y encargados cobran cada mes, y la gente come de su propio granero */
const costoPueblo = s => s.gar * .3 + s.pop * .035, comidaPueblo = s => D.COMIDA.reduce((a, b) => a + s.st[b] * B[b].com, 0) / Math.max(.01, s.pop * .009 * (s.mio && PM() ? PM().come(s) : 1));
const fijaImp = n => { miReino().imp = n; return { ok: 1, m: ["Impuestos bajos: la gente respira.", "Impuestos normales.", "Impuestos altos: más oro y más rabia."][n] }; };
function mensualMio() {
  const m = miReino(), P = S.P, ps = pueblosDe(m), pm = PM(), r = pm ? pm.mes(ps, P.oro) : null; let t = r ? r.t : 0; if (!r) for (const s of ps) t += s.pop * [.12, .26, .5][m.imp] * (1 - s.ira / 200) * (s.le === undefined ? 1 : .6 + s.le / 140) * (s.aut ? .6 : 1); const g = r ? r.g : ps.reduce((a, s) => a + costoPueblo(s), 0), al = P.oro + t >= g; P.oro = Math.max(0, P.oro + t - g - (r ? r.c : 0)); m.obr = r ? Math.round(r.c) : 0; m.ult = Math.round(t); m.gas = Math.round(g);
  if (!al) { aviso("No alcanza el oro para pagar a la gente de " + m.n + "."); for (const s of ps) { s.ira = Math.min(100, s.ira + 9); s.gar = Math.max(1, s.gar * .88); } }
  for (const o of ajenos()) if (o.ali) { if ((P.rep[o.id] || 0) < 20) { o.ali = 0; cron(o.n + " rompe su alianza con " + m.n + ".", "guerra"); continue; } for (const e in m.guerra) if (!o.guerra[e] && S.reinos[e].vivo && !S.reinos[e].ali && rnd() < .4) guerra(o, S.reinos[e], "para honrar su alianza con " + m.n); }
}
function ventasV() { const m = miReino(), a = ajenos(); return { pueblos: m ? pueblosDe(m).length : 0, total: S.pueblos.filter(s => !s.ruina).length, oro: riqueza(), paz: a.filter(k => (S.P.rep[k.id] || 0) >= D.VICT.paz && !(m && m.guerra[k.id])).length, reinos: a.length }; }
/* el juego no termina hasta que todo el mapa es tuyo (decisión de Nicolás). Lo demás son hitos: se celebran una vez, dan un talento y todo sigue */
const HITOS = { corona: "Ocho pueblos viven bajo tu bandera.", oro: "Eres la persona más rica de la que se tenga memoria.", paz: "Todos los reinos te llaman amigo.", legado: "Lo que construiste va a durar más que todos los reinos." };
function victoria() {
  const v = ventasV(), P = S.P, V = D.VICT, h = P.hit || {}, m = miReino(), ok = { corona: v.pueblos >= V.pueblos, legado: raiz.QY && raiz.QY.legado().ok, oro: m && v.oro >= V.oro, paz: m && v.reinos > 0 && v.paz === v.reinos && v.pueblos >= 3 && S.dia - m.nac > 360 };
  if (!P.gano && m && v.total > 0 && v.pueblos === v.total) { P.gano = "todo"; const g = pueblosDe(m).filter(s => s.por !== "guerra").length; cron("Todo el mapa vive bajo tu bandera.", "tu"); evento("victoria", { c: g * 2 >= v.total ? "oro" : "guerra" }); return; }
  for (const k in HITOS) if (ok[k] && !h[k]) { (P.hit = h)[k] = S.dia; cron(HITOS[k], "tu"); aviso(HITOS[k]); if (S.pend.length < 3) ofreceTalento(); return; }
}

/* ---------- talentos ---------- */
function ofreceTalento() { if (S.P.obs) return; const P = S.P, l = Object.keys(D.TALENTOS).filter(t => !P.tal.includes(t)), o = []; while (o.length < 3 && l.length) o.push(l.splice(Math.floor(rnd() * l.length), 1)[0]); if (o.length) S.pend.push({ id: "talento", c: { o } }); }
function darTalento(t) { const P = S.P; P.tal.push(t); if (t === "lomo") P.cap += 25; }

/* ---------- lugares por explorar ---------- */
function sitios(isla) { S.sitios = []; const tp = Object.keys(D.SITIOS), n = mundo("ruinas") ? 16 : 8; for (let i = 0; i < 6000 && S.sitios.length < n; i++) { const q = elige(isla), p = { x: q % W, y: (q / W) | 0 }; if (S.sobre[q] || S.ter[q] === T.RIO || S.ter[q] === T.TRIGO || S.pueblos.some(s => dist(s, p) < 6) || S.sitios.some(s => dist(s, p) < 9)) continue; if (S.P && !rutaP(pos(S.pueblos[0]), q)) continue; const t = tp[S.sitios.length % tp.length]; S.sitios.push({ x: p.x, y: p.y, t, n: D.SITIOS[t].n, visto: 0 }); } }

/* ---------- mercaderes rivales ---------- */
function rivales() { const l = D.RIVALES.slice(), ps = S.pueblos.filter(s => !s.ruina); S.rivales = []; for (let i = 0; i < 3; i++) { const [n, c] = l.splice(Math.floor(rnd() * l.length), 1)[0], s = elige(ps); S.rivales.push({ id: i, n, c, x: s.x, y: s.y, px: s.x, py: s.y, en: s.id, d: -1, oro: ent(200, 420) * (mundo("dorado") ? 2 : 1), rel: c === "simpático" ? 15 : c === "vengativa" ? -10 : 0, b: "", q: 0, esp: 0 }); } }
function misRivales() {
  const P = S.P; for (const r of S.rivales) {
    if (r.fuera) continue; if (S.dia % 30 === 0) r.oro = Math.max(60, r.oro * .88); if (r.r) { if (!mover(r, 5)) { for (const b of S.bandas) if (dist(b, r) < 2.4 && rnd() < .04 && r.q) { r.q = 0; efecto(r.x, r.y, "batalla"); } continue; } r.en = r.d; const s = S.pueblos[r.d]; if (!s.ruina && r.q) { const g = Math.min(s.oro, precio(s, r.b) * r.q * .72); s.st[r.b] += r.q; s.oro -= g; r.oro += g; } r.q = 0; r.esp = ent(1, 4); const c = S.contratos.find(c => c.s === r.d); if (c && r.oro > 150 && rnd() < .3) { S.contratos = S.contratos.filter(x => x !== c); r.oro += c.p * .3; s.st[c.b] += c.q; if (P.vis[s.id]) aviso(r.n + " te gana el encargo de " + s.n + "."); } continue; }
    r.px = r.x; r.py = r.y; if (--r.esp > 0) continue; const s = S.pueblos[r.en]; let m = null; if (!s.ruina) for (let i = 0; i < 4; i++) { const d = elige(S.pueblos); if (d === s || d.ruina) continue; for (const b of LB) { const q = Math.min(15, s.st[b] * .35, r.oro / precio(s, b)); if (q < 3) continue; const g = (precio(d, b) * .8 - precio(s, b)) * q / (6 + dist(s, d)); if (!m || g > m.g) m = { g, b, d, q }; } }
    const d = m && m.g > 0 ? m.d : elige(S.pueblos.filter(p => !p.ruina && p !== s)); if (!irA(r, d) || !r.r.length) { r.r = null; r.esp = 5; continue; } r.d = d.id; if (m && m.g > 0) { const c = precio(s, m.b) * m.q; r.b = m.b; r.q = m.q; r.oro -= c; s.oro += c; s.st[m.b] -= m.q; }
    /* de vez en cuando juegan sucio */
    if (rnd() < (r.c === "tramposo" ? .02 : r.c === "honesta" ? 0 : .007) && !s.ruina && !S.reinos[s.k].yo) { quemarCampos(s, .8); s.culpaComida = 0; cron("Arden los campos de " + s.n + ". Vieron irse de ahí la carreta de " + r.n + ".", "sombra"); if (rnd() < .3) { culpaCaso(s, "campos", 26, []); aviso("Alguien dice que fuiste tú quien quemó los campos de " + s.n + "."); } }
    if (r.rel < -35 && rnd() < .035) { const g = Math.round(P.oro * .08); P.oro -= g; aviso(r.n + " te arruina un negocio: pierdes " + g + "."); r.rel += 10; }
  }
}
function rivalAccion(i, q) {
  const r = S.rivales[i], P = S.P; const paga = c => P.oro < c ? { ok: 0, m: "Necesitas " + c + "." } : (P.oro -= c, 0); let no;
  if (q === "pacto") { if ((no = paga(100))) return no; r.rel = lim(r.rel + 30, -100, 100); const a = rumor(true); return { ok: 1, m: r.n + " acepta el trato y te cuenta algo: " + a.m }; }
  if (q === "asalto") { if ((no = paga(110))) return no; r.rel -= 25; if (rnd() < .65) { const g = Math.round(r.q ? r.q * B[r.b].base * .6 : r.oro * .15); r.q = 0; r.oro = Math.max(0, r.oro * .8); P.oro += g; efecto(r.x, r.y, "batalla"); return { ok: 1, m: "Tu gente vuelve con " + g + " de oro y una carreta ajena menos en el camino." }; } return { ok: 1, m: "La emboscada falla y " + r.n + " sabe quién la pagó." }; }
  if (q === "difamar") { if ((no = paga(60))) return no; r.rel -= 15; if (rnd() < .6) { r.oro *= .75; return { ok: 1, m: "Los clientes empiezan a revisar dos veces lo que vende " + r.n + "." }; } return { ok: 1, m: "Nadie cree el rumor." }; }
  if (q === "comprar") { const c = costoRival(r); if (P.rango < 1) return { ok: 0, m: "Necesitas ser Comerciante." }; if ((no = paga(c))) return no; r.fuera = 1; const s = S.pueblos[r.en] && !S.pueblos[r.en].ruina ? S.pueblos[r.en] : S.pueblos.find(s => !s.ruina), d = S.pueblos.filter(p => p !== s && !p.ruina).sort((a, b) => dist(a, s) - dist(b, s)); for (let k = 0; k < 2 && d[k]; k++) P.cars.push({ id: nid(), a: s.id, b: d[k].id, ba: "*", bb: "*", x: s.x, y: s.y, px: s.x, py: s.y, en: s.id, hacia: d[k].id, carga: {}, cap: 30, esc: 2, gan: 0, costo: 0, esp: 0, act: 1 }); cron("Compras el negocio de " + r.n + ". Un competidor menos.", "tu"); return { ok: 1, m: "El negocio de " + r.n + " es tuyo, con dos caravanas incluidas." }; }
}
const costoRival = r => Math.round(400 + r.oro * 1.4 - Math.max(0, r.rel) * 3);

/* ---------- desastres y modas ---------- */
function desastres() {
  if (!S.moda && rnd() < (mundo("ferias") ? .5 : .1)) { const b = elige(["telas", "vino", "joyas", "sal", "medicina", "herramientas"]); S.moda = { b, h: S.dia + ent(45, 80) }; cron({ telas: "Un color nuevo causa furor: todos quieren telas.", vino: "Un buen año para las fiestas: todos quieren vino.", joyas: "Una reina estrena collar y ahora todos quieren joyas.", sal: "Se pone de moda la carne salada: falta sal en todas partes.", medicina: "Un médico famoso receta de todo: la medicina vuela.", herramientas: "Todo el mundo construye: faltan herramientas." }[b], "moda"); }
  const ps = S.pueblos.filter(s => !s.ruina), r = rnd();
  if (r < (mundo("temblor") ? .16 : .02)) { const s = elige(ps); for (const p of ps) if (dist(p, s) < 14) { p.muro = Math.max(0, p.muro - 1); if (rnd() < .5) p.paro = 30; p.pop *= .985; efecto(p.x, p.y, "batalla"); } cron("La tierra tiembla cerca de " + s.n + ". Caen muros y se cierran minas.", "desastre"); }
  else if (r > .975 && estacion() < 3 && VI()) VI().nuevaBestia("enjambre");
  else if (r > .975 && estacion() < 3) { const s = elige(ps); for (const p of ps) if (dist(p, s) < 15) for (const q of p.campos) if (rnd() < .6 && S.ter[q] === T.TRIGO) { S.ter[q] = T.QUEMADO; S.quemas[q] = S.dia + ent(40, 80); pinta(q); } cron("Una nube de langostas se come los campos alrededor de " + s.n + ".", "desastre"); }
  else if (r > .955) { const s = elige(ps); s.st.trigo += s.pop * .4; s.ira = Math.max(0, s.ira - 15); cron("Cosecha milagrosa en " + s.n + ". Regalan trigo en la plaza.", "desastre"); }
  else if (r > .94) { const s = elige(ps); s.st.joyas += 10; s.pr.joyas = (s.pr.joyas || 0) + .15; s.oro *= 1.5; cron("Encuentran una veta de piedras preciosas en " + s.n + ".", "desastre"); }
}

/* ---------- eventos ---------- */
let EV = {}; const registrar = e => { EV = Object.assign({}, EV, e); };
function evento(id, c) { if (S.P.obs) return; if (S.pend.length < 4 && EV[id]) S.pend.push({ id, c: c || {} }); }
function aviso(t) { t = alDel(t); (S.avisos = S.avisos || []).push(t); if (S.avisos.length > 6) S.avisos.shift(); }
/* lo que ya viste vuelve de a poco: P.vs = { id: [veces, último día] }. Lo nuevo siempre pesa más. Lo usan todos los eventos sin burbuja */
const nuevoE = id => { const b = (S.P.vs || {})[id]; if (!b) return raiz.QAN ? raiz.QAN.peso(id) : 1; const t = (S.dia - b[1]) / 900; return t < .27 ? 0 : Math.min(1, t * t) * .3 / Math.min(4, b[0]); };
const yaVio = id => { if (S.tuto || S.P.obs) return; if (raiz.QAN) raiz.QAN.vio(id); const v = S.P.vs || (S.P.vs = {}); v[id] = [v[id] ? v[id][0] + 1 : 1, S.dia]; };
function azar() {
  const P = S.P; if (P.obs || S.pend.length || S.dia < (S.proxEv || 40) || (S.tuto ? !P.r && rnd() < .6 : rnd() < (P.r ? .86 : .15))) return;    /* viajando casi siempre espera a que llegues: si no, los de pueblo no saldrían nunca */ const op = [];
  for (const id in EV) { const e = EV[id]; if (!e.peso) continue; if ((S.vistos[id] || -999) > S.dia - (e.cada || 140)) continue; const c = e.si ? e.si(S, API) : {}; const w = c && e.peso * nuevoE(id); if (w) op.push([w, id, c === true ? {} : c]); } if (!op.length) return;
  let r = rnd() * op.reduce((a, o) => a + o[0], 0); const x = op.find(o => (r -= o[0]) <= 0) || op[0]; S.vistos[x[1]] = S.dia; S.proxEv = S.dia + ent(16, 30); S.pend.push({ id: x[1], c: x[2] });
}
function verEvento() { if (BA()) BA().capataz(); const p = S.pend[0]; if (!p) return null; const e = EV[p.id].ver(S, API, p.c); if (!e) { S.pend.shift(); return verEvento(); } if (e.op.some(o => o.no) && hayDesp()) e.op = e.op.map((o, i) => { const x = deDespensa(p, e, i); return x ? Object.assign({}, x, { n: (x.n ? x.n + ". " : "") + "Sale de tu almacén" }) : o; }); e.t = alDel(e.t); e.x = alDel(e.x); if (e.hi) e.hi = e.hi.map(alDel); for (const o of e.op) o.t = alDel(o.t); return e; }
function resolver(i) { const p = S.pend[0], e = EV[p.id].ver(S, API, p.c), o = e.op[i], des = o.no && deDespensa(p, e, i); if (o.no && !des) return null; S.pend.shift(); if (!(p.c && p.c.q)) yaVio(p.id); const t = alDel((des ? conDespensa(() => EV[p.id].ver(S, API, p.c).op[i].ef(), 1) : o.ef()) || ""); if (raiz.QF) raiz.QF.marca(p.id, i, p.c || {}); return raiz.QH ? raiz.QH.marca(p.id, i, p.c, t) : t; }

/* ---------- día a día ---------- */
function tick() {
  const P = S.P; if (!P.vivo) return; S.dia++; clima(); economia(); caravanasNPC();
  S.refugiados = S.refugiados.filter(r => { if (!mover(r, 2.6)) return true; const d = S.pueblos[r.d]; if (!d.ruina) { if (CU()) CU().llegan(S.pueblos[r.o], d, r.n); d.pop += r.n; d.ira += 3; if (r.pe && rnd() < .5) contagiar(d, S.pueblos[r.o].n); } return false; });
  ejercitos(); bandas(); fauna(); dragon(); if (S.dia % 5 === 0) planes(); if (S.dia % 30 === 0) mensual(); if (CU()) CU().dia(); if (raiz.QU) raiz.QU.dia(); if (raiz.QI) raiz.QI.dia(); if (raiz.QO) raiz.QO.dia(); if (raiz.QK) raiz.QK.dia(); if (raiz.QT) raiz.QT.dia(); if (raiz.QX) raiz.QX.dia(); if (raiz.QF) raiz.QF.dia(); if (raiz.QW) raiz.QW.dia(); if (raiz.QZ) raiz.QZ.dia(); if (raiz.QY) raiz.QY.dia(); if (raiz.QDO) raiz.QDO.dia(); if (raiz.QTO) raiz.QTO.dia(); if (raiz.QMA) raiz.QMA.dia(); if (raiz.QTP) raiz.QTP.dia(); if (raiz.QCI) raiz.QCI.dia(); if (raiz.QPC) raiz.QPC.dia(); if (raiz.QNV) raiz.QNV.dia(); if (raiz.QMU) raiz.QMU.dia(); if (raiz.QPE) raiz.QPE.dia(); if (raiz.QPL) raiz.QPL.dia(); if (raiz.QRE) raiz.QRE.dia(); if (raiz.QAC) raiz.QAC.dia(); if (raiz.QCD) raiz.QCD.dia(); if (raiz.QGU) raiz.QGU.dia(); if (raiz.QAN) raiz.QAN.dia(); if (raiz.QCO) raiz.QCO.dia(); if (raiz.QLP) raiz.QLP.dia(); encargos(); misRivales(); if (S.moda && S.moda.h < S.dia) S.moda = null;
  if (S.dia % 5 === 0) for (const i in P.esp) { const s = S.pueblos[i]; if (s.ruina) { delete P.esp[i]; continue; } const p = {}; LB.forEach(b => p[b] = +precio(s, b).toFixed(1)); P.vis[i] = { d: S.dia, p }; }
  if (S.P.r) {
    if (CA() && CA().quieto()) { P.px = P.x; P.py = P.y; } else if (mover(P, velocidad(P.dest))) { P.en = P.dest; P.r = null; llegada(); }
    else { for (const b of S.bandas) if (!b.paz && !(VI() && VI().comp("bandolera")) && dist(b, P) < 2.7 && rnd() < .3 * (1 + enFila() * .1) * (CA() ? CA().riesgo() : 1) && !S.pend.length) { evento("asalto", { b: b.id }); break; }
      if (!S.pend.length && !tal("lobos") && !(P.cam && P.cam.lobo)) for (const a of S.fauna) if (a.t === "lobo" && a.h > 40 && dist(a, P) < 1.6 && rnd() < .12 && !(VI() && VI().comp("cazadora"))) { evento("lobos", {}); a.h = 0; break; } }
  } else { P.px = P.x; P.py = P.y; if (S.dia % 5 === 0) visita(); }
  if (raiz.QVN) raiz.QVN.dia(); if (raiz.QET) raiz.QET.dia(); if (raiz.QH) raiz.QH.dia(); if (CA()) CA().dia();
  if (P.fila) P.oro = Math.max(0, P.oro - P.fila * FILA.paga); if (P.esc) { P.oro -= P.esc * .13; if (P.oro < 0) { P.oro = 0; if (rnd() < .25) { P.esc--; aviso("Un escolta se va porque no puedes pagarle."); } } }
  if (S.dia % 10 === 0) for (const k in P.rep) if (+k !== P.reino) P.rep[k] *= P.rep[k] < 0 ? .982 : .996; /* el tiempo enfría rencores y gratitudes */
  misCaravanas(); if (BA() && P.base) BA().dia(); if (raiz.QCB) raiz.QCB.dia(); if (PM()) PM().dia(); if (PM() && raiz.QPT) raiz.QPT.dia(); if (P.oro < 0) P.oro = 0; casos();
  if (P.deuda > 0 && S.dia === P.deudaH) evento("cobrador", {});
  const w = riqueza(); P.mejor = Math.max(P.mejor, w);
  const rq = requisitos(); if (rq.length && rq.every(x => x.ok)) sube(P.rango + 1);
  if (P.metas < D.METAS.length && w >= D.METAS[P.metas] && S.pend.length < 3) { P.metas++; ofreceTalento(); }
  if (!P.obs && !S.tuto && S.dia % 10 === 0) victoria();
  if (S.dia % 15 === 0) (S.graf = S.graf || []).push(w);
  azar();
}
/* lo que falta para el próximo rango. La pantalla muestra esta misma lista, así nunca dice algo distinto a la regla */
function requisitos() {
  const P = S.P, w = riqueza(), r = (t, a, z, d) => ({ t, a: Math.max(0, Math.min(a, z)), z, ok: a >= z, d }), nv = (P.st || {}).viajes || 0;
  return P.rango === 0 ? [r("Tener 500 de fortuna", w, 500, "Cuenta tu oro y tu mercancía"), r("Hacer 5 viajes", nv, 5, "Cada vez que sales de un pueblo hacia otro")]
    : P.rango === 1 ? [r("Tener 2.500 de fortuna", w, 2500, "Cuenta tu oro, tu mercancía y tus caravanas"), r("Tener una base", P.base ? 1 : 0, 1, "Toca Base, abajo")]
    : P.rango === 2 ? [r("Tener 9.000 de fortuna", w, 9000, "Cuenta todo lo que tienes, incluida tu base"), r("Tener 25 tropas", P.tropas, 25, "Se entrenan en tu base")] : [];
}
function sube(r) { S.P.rango = r; cron("Ahora te llaman " + D.RANGOS[r].n.toLowerCase() + ".", "tu"); evento("rango", { r }); ofreceTalento(); }
function llegada() { if (S.P.en === -3) return raiz.QCO.alli(); if (CA()) CA().llega(); if (S.P.en <= -10) return evento("sitio", { i: -10 - S.P.en }); const s = lugar(); if (!s) return; if (s.ruina) return; visita(); S.llego = 1; if (raiz.QK) raiz.QK.llega(); if (raiz.QT) raiz.QT.llega(); if (raiz.QF) raiz.QF.llega(); if (raiz.QVN) raiz.QVN.llega(); if (raiz.QET) raiz.QET.llega(); if (raiz.QCI) raiz.QCI.llega(); if (raiz.QPL) raiz.QPL.llega(); if (raiz.QCO) raiz.QCO.llega(); if (raiz.QTB) raiz.QTB.llega(); if (vetado(s.k) && !S.P.disf) evento("puerta", { s: s.id }); if ((s.peste > .15 || s.mal > .45) && rnd() < .25 && !(VI() && VI().comp("medica"))) evento("fiebre", {}); }
function terminar(como) { S.P.vivo = false; S.fin = { como, w: riqueza(), d: S.dia }; cron(como, "tu"); }

/* ---------- guardar ---------- */
function guardar() { const o = Object.assign({}, S, { ter: cod(S.ter), orig: cod(S.orig), sobre: cod(S.sobre), fert: S.fert ? cod(S.fert) : null, dom: S.dom.join(), repinta: null, cambios: [] }); return JSON.stringify(o); }
const cod = a => a.map(v => v.toString(36)).join(""), dec = t => Array.from(t, c => parseInt(c, 36));
function cargar(t) { const o = JSON.parse(t); if (o.v !== 1) throw new Error("versión"); const vieja = !o.rivales, sinVida = !o.fert; o.ter = dec(o.ter); o.orig = dec(o.orig); o.sobre = dec(o.sobre); o.dom = o.dom.split(",").map(Number); S = o; bienes(); S.sucio = true; cacheR = {}; if (S.fert && typeof S.fert === "string") S.fert = dec(S.fert); if (vieja) migrar(); if (S.P && !S.P.med) { S.P.med = Object.assign({}, S.P.ult); S.P.uv = {}; } if (S.P && S.P.base && !S.P.base.gente && BA()) BA().completa(S.P.base); if (VI()) { if (sinVida) VI().iniciar(); else VI().alCargar(); } if (raiz.QL && S.gente && (!S.social || !S.planes)) raiz.QL.iniciar(); if (CU() && !S.fes) CU().iniciar(); if (raiz.QT && !S.uni) raiz.QT.iniciar(); if (raiz.QZ) raiz.QZ.iniciar(); if (S.P && S.P.gano && S.P.gano !== "todo") { (S.P.hit = S.P.hit || {})[S.P.gano] = S.dia; S.P.gano = ""; } listas(); partidaB(); cierraBodegas(); if (raiz.QAN) raiz.QAN.suma(); return S; }
/* listas que los módulos leen: si existen desde el comienzo, mirar una pantalla nunca cambia el guardado */
/* hasta la 0.27.0 el viaje pendiente compartía nombre con el sigilo y lo borraba: se devuelve lo del origen y lo que lleva a mano */
function sigilo0() { const P = S.P, u = S.uni || {}, N = raiz.QN; let b = (D.ORIGENES[P.or] || {}).sigilo || 0; for (const id of u.mano || []) if (N && N.L[id] && N.L[id].pw) b += N.L[id].pw.sig || 0; P.via = P.sig && typeof P.sig === "object" ? P.sig : null; P.sig = Math.max(typeof P.sig === "number" && isFinite(P.sig) ? P.sig : 0, b); }
function listas() { S.esc = S.esc || []; S.can = S.can || []; S.obras = S.obras || []; S.gra = S.gra || []; S.his = S.his || []; S.cie = S.cie || { prim: {}, per: {}, proh: {}, bie: [], fin: null, sig: 0 }; S.cau = S.cau || []; if (S.P) { if (S.P.men === undefined) S.P.men = "todo"; S.P.bus = S.P.bus || []; if (S.P.via === undefined) sigilo0(); S.P.pro = S.P.pro || []; S.P.mar = S.P.mar || []; S.P.cgo = S.P.cgo || []; S.P.hec = S.P.hec || []; S.P.vin = S.P.vin || []; S.P.pla = S.P.pla || []; S.P.re = S.P.re || {}; S.P.not = S.P.not || []; S.P.pel = S.P.pel || { vu: [], cic: 0, sig: 0 }; S.P.et = S.P.et || { caz: null, dev: null, est: null, rv: null, res: 0, sig: 0 }; S.P.vec = S.P.vec || []; S.P.hu = S.P.hu || []; if (!S.tuto && !S.P.vs) { S.P.vs = {}; if ((S.P.st || {}).viajes > 10) { S.P.bv = S.P.bv || {}; for (const k of ["ninos", "perro", "mercado", "pelota"]) S.P.bv[k] = S.P.bv[k] || [3, S.dia]; } } } }   /* en partidas de antes, las burbujas más comunes cuentan como vistas */

/* las bodegas de los pueblos ya no existen (0.34.1, pedido de Nicolás): se devuelve lo que costaron y lo que tenían adentro */
function cierraBodegas() { const P = S.P; if (!P || S.tuto) return; let n = 0, v = 0; for (const i in P.bod || {}) { const b = P.bod[i]; n++; for (let c = 100; c < b.cap; c += 100) v += 150 + c; v += 140; for (const x in b.st) v += b.st[x] * B[x].base; } P.bod = {}; if (n && !P.obs) { P.oro += Math.round(v); S.avisos = S.avisos || []; aviso("Ya no hay bodegas en los pueblos. Te devuelven " + Math.round(v) + " de oro por " + (n > 1 ? "las tuyas" : "la tuya") + " y lo que guardabas."); } }
/* las partidas de la 0.1 reciben lo nuevo sin perder nada */
function migrar() {
  const P = S.P; P.tal = P.tal || []; P.metas = 0; P.esp = {}; P.reino = null; const w = P.mejor; while (P.metas < D.METAS.length && w >= D.METAS[P.metas]) { P.metas++; ofreceTalento(); }
  const pop = S.pueblos.reduce((a, s) => a + s.pop0, 0); for (const b of ["sal", "joyas"]) { let t = 0; for (const s of S.pueblos) { const c = alrededor(s, 6); s.pr[b] = b === "sal" ? ((c[T.COSTA] || 0) * .9 + (c[T.DESIERTO] || 0) * 1.3 + (c[T.PANTANO] || 0) * .3) / 169 : ((c[T.MONTE] || 0) * 1.6 + (c[T.COLINA] || 0) * .25) / 169; if (s.pr[b] < .04) s.pr[b] = 0; t += s.pr[b]; } if (!t) { S.pueblos[3].pr[b] = t = 1; } for (const s of S.pueblos) { s.pr[b] *= pop / 100 * B[b].dem * 1.2 / t; s.st[b] = 0; s.st[b] = objetivo(s, b); } }
  sitios(S.ter.map((v, i) => i).filter(i => S.ter[i] > T.COSTA && S.dom[i] >= 0)); rivales();
}
const API = { techoP, capB, granB, comB, usoB, cabeB, valorB, partidaB, FILA, enFila, costoFila, noFila, parte, campos, _: { asienta, camina, dotes, get cache() { return cacheR; }, limpia() { cacheR = {}; nR = 0; }, estorba(q) { malas.add(q); }, revisaRutas, pinta, pueblo, alrededor, dominios, ruta, rutaP, irA, mover, costo, COSTO, dentro, defensa, nombre, monarca, arruinar, mudarCapital, levantar, encender, ARDE, caen, nid, mundo, volver, fuerza, bienes, B, LB }, W, H, N, T, VERSION, ANIO, get S() { return S; }, nuevo, tick, nuevoE, yaVio, guardar, cargar, rnd, ent, elige, lim, dist, idx, pos, estacion, anio, titulo, genero, precio, objetivo, vivos, impuesto, cotiza, pCompra, pVenta, comprable, comprar: trato(comprar, 1), vender: trato(vender, 0), deshacible, deshacer, velocidad, requisitos, faltaFundar, costoPueblo, comidaPueblo, casoDe, viaje, partir, vetado, lugar, enBase, libre, cargaT, riqueza, masRep, rel, masRel, enGuerra, guerra, paz, get vivosR() { return ajenos; }, pueblosDe, poder, reinoEn, mejorar, costoCarreta, costoCaballo, escolta, costoEsc, donar, regalar, intrigar, prestamo, pagarDeuda, rumor, entregar, preveeOp, operar, sobornar, culpar, nuevaCar, maxCars, escCar, venderCar, sitioDe, puedeFundar, fundar, costoEd, construir, entrenar, maxTropas, capBase, mueveBase, combate, ventajas, registrar, evento, verEvento, resolver, aviso, cron, terminar, contagiar, quemarCampos, costoRival, costoBandera, costoPaz, nuevaBanda, refugiar, tal, proclamar, puedeProclamar, miReino, marchar, retirar, declarar, pedirPaz, aliar, tributo, bandera, probBandera, guarnecer, amurallar, reclutar, fijaImp, ventasV, HITOS, rivalAccion, ofreceTalento, darTalento, costoTropa, botin, sucesion, independizar, setRel, distP, valor, visita, efecto, pasa, mundo };
raiz.QR = API; if (typeof module !== "undefined") module.exports = API;
})(typeof window !== "undefined" ? window : globalThis);
