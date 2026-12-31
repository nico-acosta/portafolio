/* Quinto Reino: lo que comparten tus bases y tus pueblos (0.68.0, pedido de Nicolás). Los recursos viajan en reparto() de colonias.js; aquí van los soldados y las familias.
   Soldados: sin guerra cada uno se queda en su lugar de origen (decisión de Nicolás). Solo si un ejército enemigo marcha contra un lugar tuyo, o lo sitia, los más cercanos mandan ayuda, nunca todos, y al terminar vuelven a casa.
   P.sol = { no: 1 si lo apagaste, l: columnas { id, o de dónde son, d a quién ayudan, n, f: "va", "esta" o "vuelve", g: guardia que había al llegar }, or: { lugar: "poca", "mucha" o "no" } }. Los pueblos lo guardan en s.mio.or.def.
   Familias: P.mud = { l: en camino { o, d, n, on }, no, or: { lugar: "no" } }; en los pueblos, s.mio.or.gente. Cada mes se mudan de donde ya no cabe gente a donde sobra lugar. Lugar: -2 tu base, -5 a -7 las otras, y los pueblos por su número.
   Sin azar, y no corre en el tutorial. */
(function (raiz) {
"use strict";
const Q = raiz.QR || require("./motor.js"), BA = raiz.QB || require("./base.js"), OT = raiz.QCB || require("./colonias.js"), PM = raiz.QPM || require("./propios.js"), QZ = raiz.QZ || require("./ciudad.js"), CU = raiz.QC || require("./cultura.js");
const lim = (v, a, b) => v < a ? a : v > b ? b : v, K = i => Q.S.reinos[i], VS = 3.8, VF = 3, PARTE = { auto: .5, poca: .25, mucha: .8, no: 0 };
const sol = () => { const P = Q.S.P; return P.sol || (P.sol = { l: [], or: {} }); }, mud = () => { const P = Q.S.P; return P.mud || (P.mud = { l: [], or: {} }); }, leeS = () => Q.S.P.sol || { l: [], or: {} }, leeM = () => Q.S.P.mud || { l: [], or: {} };
const vale = () => { const S = Q.S; return !S.tuto && !S.P.obs && S.P.reino != null && !!Q.miReino(); };
/* todos tus lugares. c: su número, p: la base o el pueblo, b: si es base */
const lugares = () => vale() ? OT.todas().map(b => ({ c: b.ix ? OT.cod(b) : -2, p: b, b: 1 })).concat(PM.lista().map(s => ({ c: s.id, p: s }))) : [], uno = c => lugares().find(z => z.c === +c) || null;
const anota = (z, t) => { if (z.b) { if (z.p.log) BA.anota(z.p, t); } else if (z.p.mio) { z.p.mio.log.unshift({ d: Q.S.dia, t }); if (z.p.mio.log.length > 14) z.p.mio.log.pop(); } };

/* ---------- soldados ---------- */
const hay = z => z.b ? z.p.ix ? z.p.tr || 0 : Q.S.P.tropas : Math.floor(z.p.gar), pone = (z, n) => { if (!z.b) z.p.gar = Math.max(0, z.p.gar + n); else if (z.p.ix) z.p.tr = Math.max(0, (z.p.tr || 0) + n); else Q.S.P.tropas = Math.max(0, Q.S.P.tropas + n); };
const modoS = z => (z.b ? leeS().or[z.c] : PM.lee(z.p).or.def) || "auto", puesto = (z, x) => leeS().l.filter(x).reduce((a, c) => a + c.n, 0);
/* los que están lejos siguen siendo de su pueblo: mientras tanto no se contratan otros en su lugar (motor.js) */
const fuera = s => { const l = Q.S.P.sol; return l && l.l.length ? l.l.reduce((a, c) => a + (c.o === s.id ? c.n : 0), 0) : 0; };
const amenaza = z => { const l = Q.S.ejercitos.filter(e => e.h >= 1 && !e.vuelve && K(e.k) && !K(e.k).yo && (z.b ? !z.p.ix && e.base : !e.base && e.d === z.c)); return l.find(e => e.sitio) || l[0] || null; };
/* cuánto puede mandar: una parte de los suyos, y siempre se quedan algunos. La ayuda que llegó de otro lugar no se vuelve a mandar */
const puede = z => { const ajenos = puesto(z, c => c.d === z.c && c.f === "esta"), n = hay(z) - ajenos, ya = puesto(z, c => c.o === z.c); return Math.max(0, Math.floor(Math.min((n + ya) * PARTE[modoS(z)] - ya, n - 4))); };
/* qué tan bien resistiría con n más, sin azar, de 0 a 1 */
function firme(z, e, n) {
  if (z.b) { const P = Q.S.P, t = P.tropas; P.tropas = t + n; const d = BA.defensa(z.p) * 1.4 + 2; P.tropas = t; return lim(d / Math.max(1, Q._.fuerza(e)) * .5, 0, 1); }
  const g = z.p.gar; z.p.gar = g + n; const v = raiz.QGU ? raiz.QGU.previa(z.p) : 0; z.p.gar = g; return v;
}
const tarda = (a, b) => { const c = { x: a.x, y: a.y }; if (!Q._.irA(c, b)) return 0; return Math.max(1, Math.ceil(c.r.length / VS)); };
function manda(z, e) {
  const viene = puesto(z, c => c.d === z.c && c.f === "va"), META = z.b ? .72 : .8; if (firme(z, e, viene) >= META) return; const llega = e.sitio ? 0 : (e.junta || 0) + ((e.r && e.r.length) || 6) / 3.1;
  const l = lugares().filter(o => o.c !== z.c && !amenaza(o) && puede(o) >= 3 && Q.dist(o.p, z.p) < 60).map(o => ({ o, t: tarda(o.p, z.p), n: puede(o) })).filter(x => x.t && x.t < llega + (z.b ? 0 : 24)).sort((a, b) => a.t - b.t || a.o.c - b.o.c); if (!l.length) return;
  const tot = l.reduce((a, x) => a + x.n, 0); if (firme(z, e, viene + tot) < firme(z, e, viene) + .04) return; const hubo = puesto(z, c => c.d === z.c); let ya = viene, van = 0; const de = [];
  for (const x of l) { if (firme(z, e, ya) >= META) break; let n = Math.min(3, x.n); while (n < x.n && firme(z, e, ya + n) < META) n++; const a = x.o.p, c = { id: Q._.nid(), o: x.o.c, d: z.c, n, on: a.n, dn: z.p.n, f: "va", x: a.x, y: a.y, px: a.x, py: a.y, r: null, i: 0 }; if (!Q._.irA(c, z.p)) continue; if (!c.r.length) c.r = [Q.pos(z.p)]; pone(x.o, -n); sol().l.push(c); ya += n; van += n; de.push(a.n); anota(x.o, "Parten " + n + " soldados a defender " + z.p.n + "."); }
  if (van) { anota(z, "Vienen " + van + " soldados a ayudar."); if (!hubo) Q.aviso(van + " soldados de " + de.slice(0, 3).join(", ").replace(/, ([^,]*)$/, " y $1") + (de.length > 3 ? " y otros lugares" : "") + " van a defender " + z.p.n + "."); }
}
function acasa(c) { const o = uno(c.o) || uno(-2) || lugares()[0]; c.f = "vuelve"; c.a = o ? o.c : null; if (!o) return false; if (!Q._.irA(c, o.p)) { pone(o, c.n); return false; } if (!c.r.length) c.r = [Q.pos(o.p)]; return true; }
function soldados() {
  const S = Q.S, T = S.P.sol; if (T && T.l.length) T.l = T.l.filter(c => {
    c.px = c.x; c.py = c.y; const z = uno(c.d);
    if (c.f === "vuelve") { if (!uno(c.a)) return acasa(c); if (!Q._.mover(c, VS)) return true; const o = uno(c.a); pone(o, c.n); anota(o, "Vuelven a casa " + c.n + " soldados que defendieron " + c.dn + "."); return false; }
    if (c.f === "va") { const o = uno(c.o); if (!z || !amenaza(z) || T.no || o && amenaza(o)) return acasa(c); if (!Q._.mover(c, VS)) return true; pone(z, c.n); c.f = "esta"; c.r = null; for (const x of T.l) if (x.f === "esta" && x.d === c.d) x.g = hay(z); anota(z, "Llegan " + c.n + " soldados de " + c.on + "."); return true; }
    if (z) { const q = Math.min(c.n, Math.floor(c.n * lim(hay(z) / Math.max(1, c.g), 0, 1))); if (amenaza(z)) return true; pone(z, -q); c.n = q; } else c.n = Math.floor(c.n * .15); return c.n > 0 && acasa(c);
  });
  if (T && T.no || !S.ejercitos.length) return; for (const z of lugares()) { const e = amenaza(z); if (e && (S.dia + z.c) % 2 === 0) manda(z, e); }
}
/* para Hoy: la ayuda que va o ya está en un lugar */
const ayuda = c => { const l = leeS().l.filter(x => x.d === c), va = l.filter(x => x.f === "va"), es = l.filter(x => x.f === "esta"), n = l => l.reduce((a, x) => a + x.n, 0), d = va.length ? Math.max(1, Math.ceil(Math.min(...va.map(x => (x.r.length - (x.i || 0)) / VS)))) : 0; return (es.length ? "Ya ayudan " + n(es) + " soldados tuyos. " : "") + (va.length ? "Van " + n(va) + " a ayudar" + (es.length ? " también" : "") + ", los primeros llegan en " + (d === 1 ? "1 día" : d + " días") + "." : ""); };

/* ---------- familias ---------- */
const gente = z => z.b ? BA.pob(z.p) : z.p.pop, cabe = z => z.b ? BA.casas(z.p) : z.p.pop0 * Q.techoP(z.p), modoG = z => (z.b ? leeM().or[z.c] : PM.lee(z.p).or.gente) || "auto";
const comidaZ = z => z.b ? (z.p.ix ? OT.con(z.p, b => BA.flujo(b).sin) : BA.flujo(z.p).sin) : Q.comidaPueblo(z.p), vienen = z => leeM().l.reduce((a, c) => a + (c.d === z.c ? c.n : 0), 0);
const mal = z => !!amenaza(z) || (z.b ? z.p.enf > Q.S.dia : z.p.peste > .02 || z.p.hambre > .08);
/* cuántas personas aceptarían irse sin dejar el lugar vacío, y cuántas caben todavía */
const pueden = z => Math.max(0, Math.floor(z.b ? gente(z) - 12 : gente(z) - 40)), hueco = z => Math.max(0, Math.floor(cabe(z) - gente(z) - vienen(z)));
function parten(o, d, n) { const c = { id: Q._.nid(), o: o.c, d: d.c, n, on: o.p.n, dn: d.p.n, x: o.p.x, y: o.p.y, px: o.p.x, py: o.p.y, r: null, i: 0 }; if (!Q._.irA(c, d.p)) return false; if (!c.r.length) c.r = [Q.pos(d.p)]; if (o.b) { if (o.p.ix) OT.con(o.p, b => { BA.quita(b, n); BA.reparte(b); }); else { BA.quita(o.p, n); BA.reparte(o.p); } } else o.p.pop -= n; mud().l.push(c); return true; }
/* si lo decides tú se nota: nadie se muda feliz porque se lo ordenen */
function muda(o, d, n) {
  o = uno(o); d = uno(d); n = Math.floor(+n); if (!o || !d || o.c === d.c || !(n > 0)) return { ok: 0, m: "" }; if (!o.b && PM.manda(o.p)) return { ok: 0, m: PM.manda(o.p) + "." }; if (mal(d)) return { ok: 0, m: "Nadie quiere ir a " + d.p.n + " ahora." }; n = Math.min(n, pueden(o), hueco(d)); if (n < 1) return { ok: 0, m: pueden(o) < 1 ? "En " + o.p.n + " queda muy poca gente." : "En " + d.p.n + " no cabe nadie más." };
  const p = gente(o); if (!parten(o, d, n)) return { ok: 0, m: "No hay camino." }; const x = Math.max(1, Math.round(n / p * 70)); if (o.b) BA.mod(o.p, "Mandaste familias lejos", -x, 90); else { QZ.sube(o.p, -Math.min(12, x)); QZ.mod(o.p, "Mandaste familias lejos", -Math.min(12, x), 120); } anota(o, "Mandas " + n + (n > 1 ? " personas" : " persona") + " a vivir a " + d.p.n + "."); return { ok: 1, m: n + (n > 1 ? " personas parten" : " persona parte") + " hacia " + d.p.n + "." };
}
function familias() {
  const S = Q.S, T = S.P.mud; if (T && T.l.length) T.l = T.l.filter(c => {
    c.px = c.x; c.py = c.y; let d = uno(c.d); if (!d || mal(d) && !c.v) { const o = [uno(c.o), uno(-2)].find(z => z && z !== d) || lugares().find(z => z !== d); c.v = 1; if (!o || !Q._.irA(c, o.p)) return false; c.d = o.c; c.dn = o.p.n; if (!c.r.length) c.r = [Q.pos(o.p)]; d = o; }
    if (!Q._.mover(c, VF)) return true; if (d.b) { if (d.p.ix) OT.con(d.p, b => BA.suma(b, c.n)); else BA.suma(d.p, c.n); } else { if (c.o >= 0 && S.pueblos[c.o]) CU.llegan(S.pueblos[c.o], d.p, c.n); d.p.pop += c.n; } anota(d, "Llegan a vivir " + c.n + (c.n > 1 ? " personas" : " persona") + " de " + c.on + "."); return false; });
  if (T && T.no || S.dia % 30 !== 17) return; const l = lugares(); if (l.length < 2) return; let q = 3;
  const van = l.filter(z => modoG(z) === "auto" && !(!z.b && z.p.aut) && (gente(z) > cabe(z) * .93 || !z.b && z.p.hambre > .12) && gente(z) > (z.b ? 40 : 110)).sort((a, b) => gente(b) / cabe(b) - gente(a) / cabe(a));
  const hacia = l.filter(z => !mal(z) && gente(z) < cabe(z) * .75 && comidaZ(z) > 30 && !(z.b && z.p.or.puertas === "cerradas") && !(!z.b && (z.p.le || 50) < 35));
  for (const o of van) { if (q < 1) break; const d = hacia.filter(z => z.c !== o.c && Q.dist(z.p, o.p) < 45 && hueco(z) >= 4).sort((a, b) => gente(a) / cabe(a) + Q.dist(a.p, o.p) / 90 - gente(b) / cabe(b) - Q.dist(b.p, o.p) / 90)[0]; if (!d) continue; const n = Math.floor(Math.min(14, gente(o) * .04, hueco(d) * .4)); if (n < 2 || !parten(o, d, n)) continue; q--; anota(o, "Ya no cabe más gente. " + n + " personas se mudan a " + d.p.n + "."); }
}

/* ---------- órdenes ---------- */
const DICE = { def: ["auto", "poca", "mucha", "no"], gente: ["auto", "no"] };
function orden(c, k, v) { const z = uno(c); if (!z || !Object.keys(DICE).includes(k) || !DICE[k].includes(v)) return { ok: 0, m: "" }; if (!z.b) return PM.orden(z.c, k, v); const o = (k === "def" ? sol() : mud()).or; if (v === "auto") delete o[z.c]; else o[z.c] = v; return { ok: 1, m: "Orden enviada a " + z.p.n + "." }; }
function todo(k, v) { if (k === "def") { sol().no = v === "no" ? 1 : 0; return { ok: 1, m: v === "no" ? "Cada lugar se defiende solo. Los que iban en camino vuelven." : "En guerra, tus lugares se van a defender entre ellos." }; } mud().no = v === "no" ? 1 : 0; return { ok: 1, m: v === "no" ? "Nadie se muda sin que tú lo pidas." : "Las familias se mudan a donde hay más lugar." }; }
function dia() { if (!vale()) return; soldados(); familias(); }
raiz.QPT = { PARTE, lugares, uno, hay, puede, amenaza, firme, fuera, ayuda, modoS, modoG, gente, cabe, pueden, hueco, muda, orden, todo, soldados: leeS, familias: leeM, dia };
if (typeof module !== "undefined") module.exports = raiz.QPT;
})(typeof window !== "undefined" ? window : globalThis);
