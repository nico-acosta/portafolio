/* Quinto Reino: tus otras bases. Viven en P.otras y usan las mismas reglas que la principal (base.js y rutas.js): con(o, f) la pone un momento en P.base y corre f.
   ix: 1 a 3, su lugar es P.en = -4 - ix. esp: su oficio (ESP). tr: sus soldados. car: la carreta que va y viene de la principal. or.env y or.rut: qué hace sola.
   P.col: { d: desde cuándo se puede fundar otra, no: 1 si el capataz no debe elegir }. No corre en el tutorial. */
(function (raiz) {
"use strict";
const Q = raiz.QR || require("./motor.js"), D = raiz.QD || require("./datos.js"), BA = raiz.QB || require("./base.js"), RU = raiz.QRU || require("./rutas.js"), B = D.BIENES, T = Q.T;
const MAX = 3, ESPERA = 90, ENTRE = 120, GENTE = 6, VEL = 4.6, lim = (v, a, b) => v < a ? a : v > b ? b : v, bn = b => B[b].n.toLowerCase();
/* of: el oficio que rinde más ahí; ed: lo primero que construye. v: qué tan buena es la tierra */
const ESP = {
  campo:  { n: "Campo",   c: "campos",  of: ["granjero"], t: "Da comida para todas tus bases.", v: x => x.trigo * x.fert * .8, nom: ["Tres Espigas", "La Siembra", "Buena Tierra"] },
  bosque: { n: "Bosque",  c: "madera",  of: ["lenador"], t: "Da mucha madera.", v: x => x.madera * 1.05, nom: ["El Aserradero", "Los Troncos", "Hacha Vieja"] },
  mina:   { n: "Mina",    c: "hierro",  of: ["minero"], t: "Da hierro para obras, armas y herramientas.", v: x => x.hierro * .6, nom: ["La Veta", "Piedra Honda", "Farol Negro"] },
  puerto: { n: "Puerto",  c: "pesca y sal", of: ["pescador", "salinero"], t: "Da pescado y sal, que se venden bien tierra adentro.", v: x => x.costa ? .75 + Math.min(.35, x.agua / 90) : 0, nom: ["Las Redes", "Puerto Chico", "La Caleta"] },
  fuerte: { n: "Fuerte",  c: "soldados", of: ["guardia"], t: "Se defiende muy bien y prepara soldados para ti.", v: x => .4 + x.alto * .7, nom: ["El Mirador", "La Empalizada", "Guardia Alta"] }
};
let act = null, pr = null; const principal = () => act ? pr : Q.S.P && Q.S.P.base; const lista = () => Q.S.P && Q.S.P.otras || [], cod = o => -4 - o.ix, de = ix => lista().find(o => o.ix === +ix) || null, enCod = i => lista().find(o => cod(o) === i) || null;
const todas = () => { const b = principal(); return b ? [b].concat(lista()) : lista().slice(); }, aqui = () => { const P = Q.S.P; return P.r || P.en === null ? null : enCod(P.en); };
/* todo lo que se hace con una base sirve para cualquiera: mientras corre f, esa es la base */
function con(o, f) {
  if (act === o) return f(o); const P = Q.S.P, b = P.base, t = P.tropas, en = P.en, a0 = act, p0 = pr, e1 = en === cod(o) ? -2 : en === -2 ? -4 : en; if (!act) pr = b; act = o; P.base = o; P.tropas = o.tr || 0; P.en = e1;
  try { return f(o); } finally { o.tr = P.tropas; P.base = b; P.tropas = t; if (P.en === e1) P.en = en; act = a0; pr = p0; }
}
const cap = b => Q.capB(b), mete = (b, k, n) => { n = Math.min(n, Q.cabeB(b, k)); if (n > 0) b.st[k] = (b.st[k] || 0) + n; return Math.max(0, n); }, saca = (b, k, n) => { b.st[k] -= n; if (!(b.st[k] > .01)) delete b.st[k]; };

/* ---------- fundar ---------- */
/* por qué todavía no se puede tener otra, o "" */
function cerrado() {
  const S = Q.S, P = S.P, l = lista(), n = l.length, u = Math.max(0, ...l.map(o => o.dia)); if (!P.base || !P.base.gente || S.tuto || P.obs) return "Primero necesitas una base"; if (n >= MAX) return "Ya no puedes cuidar más bases";
  if (P.base.et < 3) return "Cuando " + P.base.n + " sea Ciudad podrás fundar otra base"; if (n === 1 && l[0].et < 2) return "Cuando " + l[0].n + " sea Pueblo podrás fundar otra"; if (n === 2 && P.reino == null) return "Con un reino podrás fundar otra base";
  return n && S.dia - u < ENTRE ? "Tu gente todavía se está acomodando en la última. Podrás fundar otra en " + (ENTRE - S.dia + u) + " días" : "";
}
const ORO = [500, 1000, 1800], MAT = { madera: 40, hierro: 12, comida: 40 };
/* sale de la caja de la principal, y si falta, de tu bolsillo. Lo que no hay en el almacén se compra y va en el mismo precio */
function costo() {
  const b = Q.S.P.base, oro = ORO[Math.min(lista().length, MAX - 1)], u = {}; let f = 0; for (const k of ["madera", "hierro"]) { u[k] = Math.min(MAT[k], Math.floor(b.st[k] || 0)); f += (MAT[k] - u[k]) * B[k].base * 1.4; }
  let c = MAT.comida; for (const k of ["trigo", "pescado", "pan"]) { const n = Math.min(Math.floor((b.st[k] || 0) * .4), Math.ceil(c / BA.VALE[k])); if (n > 0) { u[k] = n; c -= n * BA.VALE[k]; } } f += Math.max(0, c) * 6; return { oro: Math.round(oro + f), base: oro, usa: u };
}
function datos(q) { const x = q % Q.W, y = (q / Q.W) | 0, a = Q._.alrededor({ x, y }, 5), g = t => (a[t] || 0) / 121; return { trigo: .35 + g(T.PASTO) + g(T.TRIGO) * .6, madera: .15 + g(T.BOSQUE) * 1.5, hierro: .08 + g(T.COLINA) * 1.4 + g(T.MONTE) * 2, alto: g(T.COLINA) + g(T.MONTE), costa: a[T.COSTA] || 0, agua: (a[T.COSTA] || 0) + (a[T.RIO] || 0), fert: lim((Q.S.fert ? Q.S.fert[q] : 12) / 13, .5, 1.6) }; }
const tipos = q => { const d = datos(q); return Object.keys(ESP).map(t => ({ t, v: ESP[t].v(d) })).filter(x => x.v > .3).sort((a, b) => b.v - a.v); };
/* por qué ese punto no sirve, o "" */
function malo(q) {
  const S = Q.S, p = { x: q % Q.W, y: (q / Q.W) | 0 }; if (![3, 4, 5, 7, 8].includes(S.ter[q]) || S.sobre[q]) return "Ese terreno no sirve"; if (S.pueblos.some(s => Q.dist(s, p) < 7)) return "Muy cerca de un pueblo"; if (S.sitios.some(s => !s.visto && Q.dist(s, p) < 2)) return "Ahí hay algo por explorar";
  if (todas().some(b => Q.dist(b, p) < 9)) return "Muy cerca de otra de tus bases"; if (Q.dist(S.P.base, p) > 48) return "Muy lejos de " + S.P.base.n; return Q._.rutaP(Q.pos(S.P.base), q) ? "" : "No se puede llegar";
}
/* el mejor lugar para cada oficio, sin azar. Pesan la tierra, la distancia y los pueblos cercanos a los que ninguna ruta tuya llega */
let memo = { k: "" };
function lugares() {
  const S = Q.S, b = S.P.base; if (!b) return []; const key = [S.sem, S.dia - S.dia % 5, b.x, b.y, lista().length].join(); if (memo.k === key && memo.S === S) return memo.l.filter(x => !malo(x.q));
  const con_ = new Set(todas().flatMap(o => RU.L(o).map(r => r.s))), li = S.pueblos.filter(s => !s.ruina && !con_.has(s.id)), op = {}; for (const t in ESP) op[t] = [];
  for (let y = 3; y < Q.H - 3; y += 2) for (let x = 3; x < Q.W - 3; x += 2) { const p = { x, y }, q = Q.idx(x, y), ds = Q.dist(b, p); if (ds < 11 || ds > 44 || ![3, 4, 5].includes(S.ter[q]) || S.sobre[q] || S.pueblos.some(s => Q.dist(s, p) < 8) || todas().some(o => Q.dist(o, p) < 11)) continue; const pu = Math.min(5, li.filter(s => Q.dist(s, p) < 17).length) * .07 - ds / 110; for (const z of tipos(q)) op[z.t].push({ q, t: z.t, v: z.v, p: z.v + pu, ds }); }
  const l = []; for (const t in op) { op[t].sort((a, c) => c.p - a.p || a.q - c.q); const x = op[t].slice(0, 25).find(x => !malo(x.q) && !l.some(o => Q.dist({ x: o.q % Q.W, y: (o.q / Q.W) | 0 }, { x: x.q % Q.W, y: (x.q / Q.W) | 0 }) < 5)); if (x) { const p = { x: x.q % Q.W, y: (x.q / Q.W) | 0 }; x.cerca = S.pueblos.filter(s => !s.ruina).sort((a, c) => Q.dist(a, p) - Q.dist(c, p)).slice(0, 2).map(s => s.n); x.d = RU.camino(b, p); l.push(x); } }
  l.sort((a, c) => c.p - a.p); memo = { k: key, S, l }; return l;
}
const nombre = t => { const u = todas().map(b => b.n); return ESP[t].nom.find(n => !u.includes(n)) || ESP[t].n + " " + (lista().length + 1); };
function puede(q, solo) { const P = Q.S.P, no = cerrado() || malo(q); if (no) return no; if (BA.pob(P.base) < 20) return "Tu base tiene muy poca gente"; const c = costo().oro, h = P.base.caja + (solo ? 0 : P.oro); return h < c ? "Faltan " + Math.ceil(c - h) + " de oro" : ""; }
function funda(q, t, n, solo) {
  q = +q; const no = puede(q, solo); if (no) return { ok: 0, m: no + "." }; if (!ESP[t]) t = tipos(q)[0].t; const S = Q.S, P = S.P, b = P.base, c = costo(), x = Math.min(b.caja, c.oro); b.caja -= x; P.oro -= c.oro - x; BA.apunta(b, "obras", x); for (const k in c.usa) if (c.usa[k]) saca(b, k, c.usa[k]); BA.quita(b, GENTE); BA.reparte(b);
  let ix = 1; while (de(ix)) ix++; const o = Q._.asienta(q, (n || "").trim() || nombre(t)); Object.assign(o, { ix, esp: t, tr: 0 }); (P.otras = P.otras || []).push(o); con(o, () => { BA.nueva(o, { pan: Math.round(MAT.comida / BA.VALE.pan), madera: 26, hierro: 8 }); o.ed.casa = 1; o.caja = c.base * .4; o.gente = { libre: GENTE }; o.or.asuntos = "auto"; o.or.env = "auto"; o.or.rut = "auto"; o.or.tropas = t === "fuerte" ? "auto" : "no"; o.log = []; BA.reparte(o); }); Q._.camina(o);
  BA.anota(o, GENTE + " personas llegan desde " + b.n + " y encienden el primer fuego."); BA.anota(b, "Parten " + GENTE + " personas a fundar " + o.n + "."); P.col = Object.assign({}, P.col, { d: 0 }); S.pueblos.filter(s => !s.ruina).sort((a, c) => Q.dist(a, o) - Q.dist(c, o)).slice(0, 3).forEach(s => { if (!P.vis[s.id]) { const p = {}; D.LB.forEach(k => p[k] = +Q.precio(s, k).toFixed(1)); P.vis[s.id] = { d: S.dia, p }; } });
  const k = Q.reinoEn(q), ajeno = k && !k.yo && k.vivo; if (ajeno) Q.masRep(k.id, -8); if (raiz.QDO) for (const r of Q.vivosR()) raiz.QDO.alarma(r, r === k ? 14 : 4); Q.efecto(o.x, o.y, "bandera"); Q.cron((solo ? "Tu capataz funda " : "Fundas ") + o.n + (ajeno ? ", en tierras de " + k.n : "") + ". Será un lugar de " + ESP[t].c + ".", "tu"); S.sucio = true;
  return { ok: 1, o, m: "Nace " + o.n + ". Trabaja sola, y puedes cambiar lo que quieras." };
}

/* ---------- el día ---------- */
/* lo que en la principal preguntaría una decisión, aquí lo resuelve su encargado */
function evento(id) {
  const o = act; if (id === "bEtapa") { if (!o.voc) o.voc = o.esp === "campo" ? "campo" : o.esp === "fuerte" ? "armas" : "oficio"; else BA.mod(o, "Lo que construyeron juntos", 10, 120); Q.aviso(o.n + " ya es " + (o.et === 2 ? "un pueblo" : "una " + D.ETAPAS[o.et].n.toLowerCase()) + "."); return; }
  if (id === "bRebelion") { o.enojo = (o.enojo || 0) + 1; if (o.enojo > 2) o.adios = 1; else { o.pide = 1; BA.animo(o, 14); BA.anota(o, "Cierran las puertas por un día. El encargado promete que todo va a cambiar."); Q.aviso("En " + o.n + " están muy enojados. Mira qué les falta."); } }
}
function dia() {
  const S = Q.S, P = S.P; if (S.tuto || P.obs || !P.vivo) return; if (!P.base) { if (lista().length) hereda(); return; }
  for (const o of lista().slice()) { con(o, () => BA.dia()); if (o.adios || !BA.pob(o)) { pierde(o); continue; } carro(o); if ((S.dia + o.ix * 7) % 30 === 0) mes(o); } manda(); reparto();
}
/* una vez al mes: rutas nuevas, guardias y soldados */
function mes(o) {
  con(o, () => { if (o.et < 2 || o.or.rut === "no") return; for (const r of RU.L(o).slice()) { if (!r.g && o.caja > 90) r.g = 1; r.nd = RU.detenida(o, r) ? (r.nd || 0) + 1 : 0; if (r.nd > 2) RU.cierra(r.id); }
    if (!o.ed.establo && !o.want) o.want = "establo"; if (!RU.noPuede(o) && o.caja >= RU.costo(o) + 40) { const x = RU.opciones(o).find(x => !x.no && x.g > 25); if (x) RU.abre(x.s.id); } });
}
/* si no eliges tú en un tiempo, elige el capataz, con el oro de la caja */
function manda() {
  const S = Q.S, P = S.P; if (cerrado()) { if (P.col) P.col.d = 0; return; } const c = P.col = P.col || { d: 0 }; if (!c.d) { c.d = S.dia; Q.aviso("Ya puedes fundar otra base."); return; }
  if (c.no || S.dia - c.d < ESPERA || S.dia % 5 || P.r && P.dest === -2 || P.base.caja < costo().oro + BA.guardaC(P.base, BA.flujo(P.base)) * .4) return; const x = propone(); if (!x) return; const r = funda(x.q, x.t, "", 1); if (r.ok) Q.aviso("Tu capataz eligió un lugar y fundó " + r.o.n + ".");
}
const propone = () => { const u = lista().map(o => o.esp), l = lugares().filter(x => !u.includes(x.t)); return l[0] || lugares()[0] || null; }, falta = () => { const P = Q.S.P; return P.col && P.col.d ? Math.max(0, ESPERA - (Q.S.dia - P.col.d)) : ESPERA; };
/* la carreta que une cada base con la principal: lleva lo que sobra y el oro, y vuelve con lo que hace falta */
const donde = o => { const c = o.car; return c && c.r ? (c.va === 2 ? "Va hacia " + principal().n : "Vuelve a " + o.n) : "Carga en " + o.n; };
function carro(o) {
  const M = Q.S.P.base, c = o.car || (o.car = { x: o.x, y: o.y, px: o.x, py: o.y, r: null, i: 0, va: 0, en: 1, carga: {}, oro: 0, esp: 0 }); c.px = c.x; c.py = c.y; if (c.r) { if (Q._.mover(c, VEL)) { c.en = c.va; c.va = 0; c.r = null; if (c.en === 2) llegaM(o, M, c); else llegaO(o, c); } else for (const z of Q.S.bandas) if (!z.paz && Q.dist(z, c) < 2.4 && Q.rnd() < .06) { const v = Math.round(c.oro + Q.valor(c.carga)); if (v < 5) break; c.oro = 0; c.carga = {}; Q.efecto(c.x, c.y, "batalla"); BA.anota(o, "Bandidos asaltan la carreta que une " + o.n + " con " + M.n + ". Se pierden unos " + v + " de oro."); break; } return; }
  if (++c.esp < 3) return; if (c.en === 1) { cargaO(o, M, c); const pide = con(o, () => BA.pedidos(o).some(p => p.u > 0)); if (!(Q.cargaT(c.carga) > 6 || c.oro > 20 || pide)) { devuelve(o, c); c.esp = -2; return; } sale(c, 2, M); } else sale(c, 1, o);
}
function sale(c, va, d) { c.esp = 0; c.va = va; if (!Q._.irA(c, d)) { c.va = 0; c.esp = -10; return; } if (!c.r.length) c.r = [Q.pos(d)]; }
const devuelve = (b, c) => { for (const k in c.carga) mete(b, k, c.carga[k]); c.carga = {}; b.caja += c.oro; c.oro = 0; };
function cargaO(o, M, c) {
  if (o.or.env === "no") return; con(o, () => { const so = BA.sobra(o, BA.flujo(o), 1), ru = RU.L(o).length; let q = 24 + 12 * o.et; const l = Object.keys(so).filter(k => k !== "armas" || !o.tr).sort((a, b) => (B[b].base - B[a].base)); for (const k of l) { const n = Math.floor(Math.min(q, so[k] * (ru ? .5 : .9), 24, Q.cabeB(M, k) * .5)); if (n < 1) continue; saca(o, k, n); c.carga[k] = (c.carga[k] || 0) + n; q -= n; } const e = BA.excede(o); if (e > 25) { const n = Math.floor(e * .8); o.caja -= n; c.oro += n; BA.apunta(o, "envio", n); } });
}
function llegaM(o, M, c) {
  let t = 0; for (const k in c.carga) t += mete(M, k, c.carga[k]); if (c.oro) { M.caja += c.oro; BA.apunta(M, "bases", c.oro); } o.man = { n: Math.round(t), oro: Math.round(c.oro), d: Q.S.dia }; o.dado = (o.dado || 0) + c.oro; c.carga = {}; c.oro = 0; c.esp = 2;
  /* lo que hace falta allá sale de lo que aquí sobra */
  const pe = con(o, () => BA.pedidos(o)), so = BA.sobra(M, BA.flujo(M), 1); let q = 40 + 14 * o.et; for (const k of ["madera", "hierro"]) so[k] = Math.max(so[k] || 0, (M.st[k] || 0) - 18);
  if (o.et < 3 && !pe.some(p => p.b === "oro") && BA.excede(M) > 500) pe.push({ b: "oro", n: 60 + 40 * o.et });
  for (const p of pe) { if (p.b === "oro") { const n = Math.floor(Math.min(p.n * 1.5, 300, M.caja - BA.guardaC(M, BA.flujo(M)) * .5)); if (n > 4) { M.caja -= n; c.oro += n; BA.apunta(M, "apoyo", n); } continue; } let f = p.n; for (const k of p.b === "comida" ? ["pan", "pescado", "trigo"] : [p.b]) { const v = p.b === "comida" ? BA.VALE[k] : 1, n = Math.floor(Math.min(q, so[k] || 0, Math.ceil(f / v))); if (n < 1) continue; saca(M, k, n); so[k] -= n; c.carga[k] = (c.carga[k] || 0) + n; q -= n; f -= n * v; if (f <= 0) break; } }
}
function llegaO(o, c) { const g = c.oro; devuelve(o, c); if (g) BA.apunta(o, "ayuda", g); c.esp = 0; }

/* ---------- lo que se mandan entre ellos ---------- */
/* tu base, tus otras bases y los pueblos de tu reino se reparten lo que a uno le sobra y a otro le falta, sin vender (pedido de Nicolás, 0.55.0).
   P.tru: { no: 1 si lo apagaste, l: carretas en viaje { o, d, k, n }, log: los últimos envíos }. Entre dos bases lo hace la carreta de siempre (carro) */
const COM = D.COMIDA, REP = ["madera", "hierro", "herramientas", "medicina", "telas", "sal"], DA = ["madera", "hierro", "herramientas", "medicina"], tru = () => { const P = Q.S.P; return P.tru || (P.tru = { l: [], log: [] }); };
const lugarT = c => c < 0 ? c === -2 ? principal() : enCod(c) : Q.S.pueblos[c], vivo = c => { const s = lugarT(c); return s && !s.ruina ? s : null; }, asedio = s => !!(raiz.QGU && raiz.QGU.fase(s) === "durante");
const nodos = () => { const m = Q.miReino(); if (!m) return []; return todas().map(b => ({ c: b.ix ? cod(b) : -2, p: b, b: 1 })).concat(Q.pueblosDe(m).filter(s => !s.ruina && !asedio(s)).map(s => ({ c: s.id, p: s }))); };
/* lo que falta en un lugar: { k (o "comida"), n, u } */
function faltaEn(z) {
  if (z.b) return (z.p.ix ? con(z.p, o => BA.pedidos(o)) : BA.pedidos(z.p)).filter(p => p.b !== "oro" && p.b !== "vino" && p.b !== "armas").map(p => ({ k: p.b, n: p.n, u: p.u }));
  const s = z.p, l = [], d = Q.comidaPueblo(s); if (d < 40) l.push({ k: "comida", n: (65 - d) * s.pop * .009, u: s.hambre > .1 || d < 12 ? 3 : 1.5 }); for (const k of REP) { const ob = Q.objetivo(s, k), h = s.st[k] || 0; if (h < ob * .3) l.push({ k, n: ob * .75 - h, u: k === "medicina" && s.peste ? 2.5 : .5 }); } return l;
}
/* lo que puede dar sin quedarse corto. Las bases ayudan a quien pasa hambre aunque no hayan llenado su reserva, pero siempre se quedan con cuatro meses */
function daDe(z, k, u) {
  if (z.b) { if (!COM.includes(k) && !DA.includes(k)) return 0; const f = z.p.ix ? con(z.p, o => BA.flujo(o)) : BA.flujo(z.p), so = z.p.ix ? con(z.p, o => BA.sobra(o, f, 1)) : BA.sobra(z.p, f, 1), res = z.p.res && z.p.res[k]; if (res) return 0; if (COM.includes(k)) return u > 2 ? Math.max(so[k] || 0, Math.min(z.p.st[k] || 0, (f.hay - f.co * 120) / BA.VALE[k])) : so[k] || 0; return (so[k] || 0) * .5; }
  const s = z.p, h = s.st[k] || 0; if (raiz.QPM && !raiz.QPM.comparte(s, k)) return 0; if (COM.includes(k)) { const d = Q.comidaPueblo(s); return d < 80 ? 0 : Math.min(h * .5, (d - 65) * s.pop * .009 / B[k].com); } return Math.max(0, h - Q.objetivo(s, k) * 1.15);
}
function reparto() {
  const S = Q.S, T_ = S.P.tru; if (T_ && T_.l.length) T_.l = T_.l.filter(c => {
    c.px = c.x; c.py = c.y; if (Q._.mover(c, VEL)) { const d = vivo(c.d); if (!d) return false; const b = c.d < 0, n = b ? mete(d, c.k, c.n) : c.n; if (!b) { d.st[c.k] = (d.st[c.k] || 0) + n; if (c.u > 2 && raiz.QZ && COM.includes(c.k)) raiz.QZ.sube(d, 2); } c.r = null; T_.log.unshift({ d: S.dia, t: c.on + " le manda " + Math.round(n) + " de " + bn(c.k) + " a " + d.n + "." }); if (T_.log.length > 8) T_.log.pop(); return false; }
    for (const z of S.bandas) if (!z.paz && Q.dist(z, c) < 2.4 && Q.rnd() < .05) { Q.efecto(c.x, c.y, "batalla"); T_.log.unshift({ d: S.dia, t: "Bandidos se quedan con " + Math.round(c.n) + " de " + bn(c.k) + " que iban a " + (lugarT(c.d) || {}).n + "." }); if (T_.log.length > 8) T_.log.pop(); return false; } return true; });
  if (S.dia % 4 !== 1 || T_ && T_.no) return; const zs = nodos(); if (zs.length < 2 || !zs.some(z => !z.b)) return; const P = tru(), max = Math.min(8, 1 + Math.ceil(zs.length / 2)); if (P.l.length >= max) return;
  const pide = zs.flatMap(z => faltaEn(z).map(p => Object.assign({ z }, p))).filter(p => p.n >= 3 && !P.l.some(c => c.d === p.z.c && (c.k === p.k || p.k === "comida" && COM.includes(c.k)))).sort((a, c) => c.u - a.u || c.n - a.n);
  let q = 2; for (const p of pide) {
    let m = null; for (const z of zs) { if (z === p.z || z.b && p.z.b) continue; const ds = Q.dist(z.p, p.z.p); if (ds > 60) continue; for (const k of p.k === "comida" ? COM : [p.k]) { const h = Math.min(daDe(z, k, p.u), p.k === "comida" ? p.n / (p.z.b ? BA.VALE[k] : B[k].com) : p.n, z.b ? 40 + BA.pob(z.p) / 8 : raiz.QPM ? raiz.QPM.carga(z.p) : 40), v = h * (1 - ds / 90); if (h >= 3 && (!m || v > m.v)) m = { v, z, k, n: Math.floor(h) }; } }
    if (!m) continue; const o = m.z.p, c = { id: Q._.nid(), x: o.x, y: o.y, px: o.x, py: o.y, r: null, i: 0, o: m.z.c, d: p.z.c, k: m.k, n: m.n, u: p.u, on: o.n }; if (!Q._.irA(c, p.z.p) || !c.r.length) continue; saca(o, m.k, m.n); if (!m.z.b && o.st[m.k] === undefined) o.st[m.k] = 0; P.l.push(c); if (--q < 1 || P.l.length >= max) break;
  }
}
const reparte = v => { tru().no = v === "no" ? 1 : 0; return { ok: 1, m: v === "no" ? "Cada uno se las arregla con lo suyo." : "Tus bases y tus pueblos se reparten lo que falta." }; }, envios = () => Q.S.P.tru || { l: [], log: [] };

/* ---------- lo que decides tú ---------- */
function ordena(ix, k, v) { const o = de(ix); if (!o) return { ok: 0, m: "" }; if (k === "esp") { if (!ESP[v]) return { ok: 0, m: "" }; if (v === "puerto" && !con(o, () => BA.hayZona(o, "agua"))) return { ok: 0, m: "Necesita agua cerca." }; if (o.esp !== v) { o.esp = v; o.or.tropas = v === "fuerte" ? "auto" : o.or.tropas; BA.anota(o, "Desde hoy, " + o.n + " se dedica a otra cosa: " + ESP[v].c + "."); con(o, () => BA.reparte(o)); } } else if (k === "env" || k === "rut") o.or[k] = v; return { ok: 1, m: "" }; }
const espera = v => { const P = Q.S.P; P.col = Object.assign({ d: 0 }, P.col); if (v === "no") P.col.no = 1; else { delete P.col.no; } return { ok: 1, m: "" }; };
function trae(ix) { const o = de(ix), P = Q.S.P, n = o ? Math.min(o.tr || 0, Math.max(0, Q.maxTropas() - P.tropas)) : 0; if (n < 1) return { ok: 0, m: o && o.tr ? "No caben más soldados en " + P.base.n + "." : "No hay soldados." }; o.tr -= n; P.tropas += n; return { ok: 1, m: n + (n > 1 ? " soldados parten" : " soldado parte") + " hacia " + P.base.n + "." }; }

/* ---------- perder una ---------- */
function mueveJ(c, d) { const P = Q.S.P; if (P.en === c) { P.en = d.c; P.x = P.px = d.x; P.y = P.py = d.y; } else if (P.r && P.dest === c) { P.dest = d.c; if (!Q._.irA(P, d) || !P.r.length) { P.r = null; P.en = d.c; P.x = P.px = d.x; P.y = P.py = d.y; } } if (P.via && P.via.d === c) P.via = null; }
function pierde(o) {
  const S = Q.S, P = S.P, N = BA.pob(o), s = S.pueblos.filter(s => !s.ruina).sort((x, y) => Q.dist(x, o) - Q.dist(y, o))[0]; P.otras = lista().filter(x => x !== o); mueveJ(cod(o), { c: s.id, x: s.x, y: s.y }); const n0 = S.pueblos.length; if (N >= 6 && raiz.QV && raiz.QV.fundar) { raiz.QV.fundar({ x: o.x, y: o.y, n: Math.max(30, N * 1.5), k: s.k, o: s.id }); if (S.pueblos.length > n0) S.pueblos[n0].n = o.n; }
  Q.cron(N ? o.n + " ya no es tuya. Sus habitantes la gobiernan ahora." : "En " + o.n + " no queda nadie.", "tu"); Q.aviso("Pierdes " + o.n + "."); S.sucio = true;
}
/* si pierdes la principal, la más grande de las otras toma su lugar */
function hereda() { const P = Q.S.P, o = lista().slice().sort((a, b) => b.et - a.et || BA.pob(b) - BA.pob(a))[0], c = cod(o); P.otras = lista().filter(x => x !== o); if (o.car) devuelve(o, o.car); P.base = o; P.tropas += o.tr || 0; if (P.en === c) P.en = -2; if (P.dest === c) P.dest = -2; for (const k of ["ix", "esp", "tr", "car"]) delete o[k]; o.or.asuntos = "yo"; o.or.tropas = "auto"; Q.cron(o.n + " es ahora tu base principal.", "tu"); Q.aviso(o.n + " es ahora tu base principal."); }

/* ---------- lo que se nota afuera ---------- */
const riqueza = () => lista().reduce((a, o) => { let v = 100 + o.caja + Q.valorB(o) + RU.riqueza(o) + (o.tr || 0) * 20 + (o.car ? o.car.oro + Q.valor(o.car.carga) : 0); for (const e in o.ed) v += D.EDIF[e].costo * o.ed[e] * .7; return a + v; }, 0);
/* cuánto pesa en un pueblo tener una de tus bases cerca */
const cerca = s => { let m = 0, n = ""; for (const o of lista()) { const d = Q.dist(o, s); if (d < 15) { const v = (4 + o.et * 3) * (1 - d / 40); if (v > m) { m = v; n = o.n; } } } return { v: m, n }; };
function avisos() {
  const l = []; if (Q.S.tuto || !Q.S.P.base) return l; for (const o of lista()) { const f = con(o, () => BA.flujo(o)), le = BA.lealtad(o); if (f.hay < .1) l.push([2, "No queda comida en " + o.n, "Puedes llevarles tú o esperar la carreta.", "veBase:" + o.ix, "Ver"]); else if (le < 32) l.push([2, "En " + o.n + " están enojados", "Lealtad: " + Math.round(le) + " de 100.", "veBase:" + o.ix, "Ver"]); }
  const P = Q.S.P; if (P.col && P.col.d && !cerrado() && !P.col.no) { const n = falta(); l.push([1, "Puedes fundar otra base", n ? "Elige tú el lugar, o lo hará tu capataz en " + (n > 1 ? n + " días" : "un día") + "." : "Elige tú el lugar. Si no, tu capataz lo hará cuando le alcance el oro.", "veBase:n", "Elegir"]); } return l;
}
raiz.QCB = { ESP, MAX, ESPERA, get act() { return act; }, lista, todas, principal, de, cod, enCod, aqui, con, cerrado, costo, tipos, malo, lugares, puede, funda, nombre, evento, dia, donde, ordena, espera, falta, trae, riqueza, cerca, avisos, cap, reparte, envios, faltaEn, daDe, nodos };
if (typeof module !== "undefined") module.exports = raiz.QCB;
})(typeof window !== "undefined" ? window : globalThis);
