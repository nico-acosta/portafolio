/* Quinto Reino: los edificios de la ciencia (0.59.0). Ocho edificios que no existen hasta que tu capital sabe cómo hacerlos: porque lo sabe uno de tus pueblos, porque lo descubre tu universidad o porque llevas el plano.
   Van en D.EDIF con `cie` (qué ciencia los abre, basta una) y solo en la base principal. P.nue[edificio]: el día en que se abrió; una vez abierto queda abierto.
   base.js lee de aquí con NV(b): lo que fabrican, lo que ayudan a los demás y a quién poner. P.maq: máquinas de asedio, que van con tus ejércitos y defienden tu capital. Nada corre en el tutorial. */
(function (raiz) {
"use strict";
const Q = raiz.QR || require("./motor.js"), D = raiz.QD || require("./datos.js"), BA = raiz.QB || require("./base.js"), CI = raiz.QCI || require("./ciencia.js"), PC = raiz.QPC || require("./palacio.js");
const ED = D.EDIF, B = D.BIENES, R = Q.rnd, L = Object.keys(ED).filter(e => ED[e].cie), lim = (v, a, b) => v < a ? a : v > b ? b : v;
const cap = PC.cap, va = () => !!(Q.S && Q.S.P && !Q.S.tuto && !Q.S.P.obs && cap() && cap().gente);
/* lo que sabe tu gente: la universidad, tus pueblos y los planos de tu carreta */
const sabe = i => PC.sabeU(i) || CI.PL().includes(i) || !!Q.miReino() && Q.pueblosDe(Q.miReino()).some(s => CI.sabe(s, i));
const abierto = e => !!(Q.S.P.nue && Q.S.P.nue[e]), abiertos = () => L.filter(abierto), nv = (b, e) => b.ed[e] || 0;
function abre() {
  const P = Q.S.P, b = cap(), l = b.et < 2 ? [] : L.filter(e => !abierto(e) && ED[e].cie.some(sabe)); if (!l.length) return; P.nue = P.nue || {}; for (const e of l) P.nue[e] = Q.S.dia; const n = l.map(e => ED[e].n.toLowerCase()), t = n.length > 1 ? n.slice(0, -1).join(", ") + " y " + n[n.length - 1] : n[0];
  Q.aviso((l.length > 1 ? "Edificios nuevos para " : "Un edificio nuevo para ") + b.n + ": " + t + "."); BA.anota(b, "Ya saben construir algo nuevo: " + t + "."); if (l.length < 3) Q.cron("En " + b.n + " ya saben construir algo que no existía ahí: " + t + ".", "tu");
}
/* los que esperan que los construyas, para Hoy */
const espera = () => va() ? abiertos().filter(e => !nv(cap(), e) && Q.S.dia - Q.S.P.nue[e] < 90 && cap().et >= ED[e].et) : [];

/* ---------- cuánto se cubre cada ayuda, de 0 a 1 ---------- */
const g = (b, r) => Math.min(b.gente[r] || 0, BA.puestos(b, r)), MUE = ["minero", "lenador", "tejedor", "herrero", "panadero", "vidriero", "impresor"];
const hornos = b => nv(b, "fundicion") ? BA.cubre(g(b, "fundidor"), Math.max(2, (b.gente.herrero || 0) / 3)) : 0;
const motor = b => nv(b, "vapor") && b.vap === 1 ? BA.cubre(g(b, "maquinista"), Math.max(3, MUE.reduce((a, r) => a + (b.gente[r] || 0), 0) / 18)) : 0;
const cielo = b => nv(b, "observatorio") ? BA.cubre(g(b, "astronomo"), Math.max(2, (b.gente.granjero || 0) / 25)) : 0;
const cura = b => nv(b, "salud") ? BA.cubre(g(b, "cirujano"), Math.max(2, BA.pob(b) / 70)) : 0;
const rinde = (b, r) => (r === "herrero" ? 1 + .5 * hornos(b) : 1) * (r === "granjero" ? 1 + .1 * cielo(b) : 1) * (MUE.includes(r) ? 1 + .3 * motor(b) : 1), hierro = b => 1 - .3 * hornos(b);
const estudio = () => { const b = cap(); return nv(b, "observatorio") ? Math.min(.3, g(b, "astronomo") * .03) : 0; };
const defensa = () => 1 + Math.min(.3, (Q.S.P.maq || 0) * .03);

/* ---------- lo que se fabrica. en: lo que gasta por unidad. sin: con qué rinden la mitad si falta ---------- */
const HAZ = { vidriero: { k: "vidrio", v: .12, en: { madera: .3 } }, impresor: { k: "libros", v: .055, en: { madera: .5 }, sin: { telas: .15 } }, relojero: { k: "relojes", v: .022, en: { hierro: .8 }, sin: { vidrio: .5 } } };
/* cuánto se guarda antes de dejar de hacer: de lo caro se guarda poco, porque los pueblos compran poco */
const topeK = (b, k) => Math.max(12, Q.capB(b) * .07 * Math.min(1, 20 / B[k].base)), falta = (b, k) => (b.st[k] || 0) < topeK(b, k);
const cobra = (b, o, q) => { for (const k in o) { b.st[k] = (b.st[k] || 0) - o[k] * q; if (!(b.st[k] > .01)) delete b.st[k]; } }, alcanza = (b, o, q) => { let n = q; for (const k in o) n = Math.min(n, b.res && b.res[k] ? 0 : (b.st[k] || 0) / o[k]); return Math.max(0, n); };
function fabrica(b, mete, esc) {
  for (const r in HAZ) { let n = g(b, r); if (!n) continue; const h = HAZ[r]; if (Object.keys(h.en).some(k => esc[k] && (b.st[k] || 0) < 40)) continue; const y = BA.rindeB(b, r);
    /* con lentes ya descubiertos y el segundo nivel, parte de los vidrieros los hace */
    if (r === "vidriero" && nv(b, "vidrieria") > 1 && sabe("lentes") && falta(b, "lentes")) { const m = Math.floor(n * .3), q = alcanza(b, { vidrio: .6 }, m * .03 * y); if (q > 0) { cobra(b, { vidrio: .6 }, q); mete("lentes", q); n -= m; } }
    if (!falta(b, h.k)) continue; let q = n * h.v * y; const s = h.sin && alcanza(b, h.sin, q) >= q; if (h.sin && !s) q *= .5; q = alcanza(b, h.en, q); if (q <= 0) continue; cobra(b, h.en, q); if (s) cobra(b, h.sin, q); mete(h.k, q); }
}
/* máquinas de asedio: dos por nivel. Cada una gasta madera y hierro cuando se termina */
const MAQ = { madera: 14, hierro: 5 }, topeM = () => cap() ? nv(cap(), "asedio") * 2 : 0;
function maquinas(b) { const P = Q.S.P, n = g(b, "ingeniero"); if (!n || (P.maq || 0) >= topeM()) return; if (alcanza(b, MAQ, 1) < 1) return; P.maqA = (P.maqA || 0) + n * .012 * BA.rindeB(b, "ingeniero"); if (P.maqA >= 1) { P.maqA = 0; cobra(b, MAQ, 1); P.maq = (P.maq || 0) + 1; BA.anota(b, "Terminan una máquina de asedio. " + (P.maq > 1 ? "Ya son " + P.maq + "." : "Es la primera."), P.maq === 1); } }
/* tus ejércitos las llevan: abren muros. Un foso las deja a la mitad. En cada sitio se puede perder alguna */
const asedio = (k, f) => k && k.yo && Q.S.P.maq ? .06 * Q.S.P.maq * f : 0;
function tras(e, gano) { const P = Q.S.P, k = Q.S.reinos[e.k]; if (!k || !k.yo || !P.maq || gano && R() < .6) return; const n = gano ? 1 : Math.min(P.maq, 1 + Math.floor(R() * 2)); P.maq -= n; if (!P.maq) delete P.maq; Q.aviso(n > 1 ? "En el sitio se pierden " + n + " máquinas de asedio." : "En el sitio se pierde una máquina de asedio."); }

/* a quién poner el capataz, en orden. po: la base está pobre */
function pide(b, N, po) {
  const l = [], x = (r, n) => { if (n > 0 && nv(b, D.OFICIOS[r].ed)) l.push([r, Math.max(1, n)]); }; if (po) return l; x("fundidor", b.gente.herrero ? Math.max(2, b.gente.herrero / 3) : 1); x("maquinista", Math.max(2, MUE.reduce((a, r) => a + (b.gente[r] || 0), 0) / 18)); x("vidriero", falta(b, "vidrio") || sabe("lentes") && falta(b, "lentes") ? N / 18 : 1); x("impresor", falta(b, "libros") ? N / 24 : 1); x("relojero", falta(b, "relojes") ? N / 30 : 1); x("cirujano", Math.max(2, N / 70)); x("astronomo", Math.max(2, N / 90)); x("ingeniero", (Q.S.P.maq || 0) < topeM() ? N / 50 : 1); return l;
}
/* todos los días, desde base.js, solo en la capital */
function diaB(b, mete, esc) {
  if (!va() || b !== cap()) return; if (nv(b, "vapor")) { const c = g(b, "maquinista") * .22; if (c && alcanza(b, { madera: 1 }, c) >= c && (b.st.madera || 0) > 12) { cobra(b, { madera: 1 }, c); b.vap = 1; } else delete b.vap; }
  fabrica(b, mete, esc); maquinas(b); const c = cura(b); if (c && b.enf > Q.S.dia) b.enf = Math.max(Q.S.dia, b.enf - c * .8); if (c && Q.S.dia % 30 === 12 && Q.miReino()) for (const s of Q.pueblosDe(Q.miReino())) { s.mal *= 1 - .08 * c; s.peste *= 1 - .12 * c; }
}
const mugre = b => .15 * motor(b), motivo = b => cura(b) > .3 ? 5 : 0, crece = b => 1 + .25 * cura(b), sana = b => 1 - .5 * cura(b);
/* las mercancías que hace tu capital también cuentan como descubiertas */
const hace = i => { if (!va()) return false; const b = cap(); return !!nv(b, { vidrio: "vidrieria", lentes: "vidrieria", imprenta: "imprenta", reloj: "relojeria" }[i] || "_") && (i !== "lentes" || nv(b, "vidrieria") > 1 && sabe("lentes")); };
function dia() { if (!va()) return; if (Q.S.dia % 5 === 2) { abre(); if (abiertos().length) CI.mercancias(); } }
/* qué edificios abre una ciencia, para la pantalla */
const deCiencia = i => L.filter(e => ED[e].cie.includes(i));
raiz.QNV = { L, sabe, abierto, abiertos, abre, espera, hornos, motor, cielo, cura, rinde, hierro, estudio, defensa, fabrica, topeK, falta, topeM, asedio, tras, pide, diaB, mugre, motivo, crece, sana, hace, dia, deCiencia, MAQ };
if (typeof module !== "undefined") module.exports = raiz.QNV;
})(typeof window !== "undefined" ? window : globalThis);
