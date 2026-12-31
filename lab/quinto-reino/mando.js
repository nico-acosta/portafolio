/* Quinto Reino: tu trabajo cambia. Encargados que hacen lo pequeño, un consejo que trae decisiones generales, el rumbo de tu reino y la fundación por pasos.
   P.enc[rol]: quién está a cargo (n nombre, f, ed edad al llegar, d día, tr cómo es, to tope de gasto al mes, xp). P.encB[rol]: tres personas para elegir.
   P.encL: lo que hicieron. P.rum: { k rumbo, d día }. P.idr: para qué se fundó el reino. k.rec: ese rey reconoce tu reino. No corre en el tutorial. */
(function (raiz) {
"use strict";
const Q = raiz.QR || require("./motor.js"), D = raiz.QD || require("./datos.js"), BA = raiz.QB || require("./base.js"), RU = raiz.QRU || require("./rutas.js"), QZ = raiz.QZ || require("./ciudad.js"), DO = raiz.QDO || require("./dominio.js"), QF = raiz.QF || require("./fama.js");
const R = Q.rnd, lim = (v, a, b) => v < a ? a : v > b ? b : v, K = i => Q.S.reinos[i], PU = i => Q.S.pueblos[i], M = t => t[0].toUpperCase() + t.slice(1), f0 = n => Math.round(n).toLocaleString("es-CL"), rey = k => Q.titulo(k);
const mios = () => { const m = Q.miReino(); return m ? Q.pueblosDe(m) : []; }, ORO = n => { Q.S.P.oro = Math.max(0, Q.S.P.oro + n); }, falta = n => Q.S.P.oro < n ? "Te faltan " + Math.ceil(n - Q.S.P.oro) : "";

/* ---------- encargados ---------- */
const ROL = {
  base: { n: "Tu base", s: 25, t: "Resuelve los problemas del día a día y cada mes te manda el oro que sobra en la caja.", no: P => !P.base || !P.base.gente || P.base.et < 2 ? "Cuando tu base sea Pueblo" : "" },
  rutas: { n: "Tus rutas", s: 30, t: "Abre las rutas que más dejan, les pone guardia y cierra las que llevan meses detenidas. Además vende un poco mejor.", no: P => !P.base || !P.base.gente || P.base.et < 2 ? "Cuando tu base sea Pueblo" : !P.base.ed.establo ? "Necesitas un establo" : "" },
  tesoro: { n: "Tu influencia", s: 35, to: 1, t: "Presta oro a los pueblos que conoces y pone administradores donde los aceptan. No compra pueblos: eso lo decides tú.", no: P => P.rango < 2 && P.reino == null ? "Cuando seas Señor" : "" },
  pueblos: { n: "Tus pueblos", s: 40, to: 1, t: "Manda pan donde falta, calma a la gente y cuida la lealtad antes de que sea tarde.", no: P => P.reino == null ? "Cuando tengas un reino" : "" },
  cartas: { n: "Los otros reyes", s: 35, to: 1, t: "Escribe a las cortes, manda regalos y responde las cartas de los reyes que se preocupan por ti.", no: P => P.reino == null ? "Cuando tengas un reino" : "" },
  tropas: { n: "Los soldados", s: 45, to: 1, t: "Compra armas y entrena gente. En guerra, además, refuerza los pueblos que tienen pocos guardias.", no: P => P.reino == null ? "Cuando tengas un reino" : !P.base ? "Necesitas una base" : "" }
};
/* cómo es cada uno. f: qué tan bien lo hace; s: cuánto cobra; r: qué parte del oro que pasa por sus manos se pierde */
const TR = {
  prolija: { n: "Todo lo anota dos veces", f: 1.15, s: 1.4 }, joven: { n: "Le falta experiencia, pero aprende rápido", f: .85, s: .7, ap: 1 }, veterana: { n: "Lleva toda la vida en esto", f: 1.25, s: 1.2, ed: 18 },
  larga: { n: "Rápida y barata. Dicen que la caja nunca le cuadra", f: 1.15, s: .7, r: .1 }, querida: { n: "Todos le abren la puerta", f: 1, s: 1.1, le: 1 }, terca: { n: "No escucha, pero casi siempre tiene razón", f: 1.1, s: .95 },
  /* pel: casi siempre se lleva mal con alguien; paz: nunca */
  soberbia: { n: "Brillante, y se lo recuerda a todos", f: 1.35, s: 1.25, pel: 1 }, tranquila: { n: "Nunca ha levantado la voz", f: .95, s: .85, paz: 1 }
};
const E_ = () => Q.S.P.enc || {}, de = k => E_()[k], /* dos cargos que se llevan mal rinden menos los dos: e.ri es el otro cargo y e.rn su nombre */ rival = e => { const x = e && e.ri && de(e.ri); return x && x.n === e.rn ? x : null; }, enredo = e => !!rival(e) || Object.values(E_()).some(x => x !== e && x.rn === e.n && rival(x) === e), pelea = k => !!rival(de(k)), nivel = e => (e.f0 !== undefined ? e.f0 + Math.min(.4, (e.xp || 0) * .015) : 1) - (enredo(e) ? .12 : 0), edad = e => Math.floor(e.ed + (Q.S.dia - e.d) / Q.ANIO), pago = (k, e) => Math.round(ROL[k].s * TR[e.tr].s * (1 + mios().length * .03) * (raiz.QPC && raiz.QPC.rige("cuentas") ? 1.15 : 1)), mano = e => raiz.QPC && raiz.QPC.rige("cuentas") ? 0 : TR[e.tr].r || 0;
const TOPES = [100, 300, 800], abierto = k => !ROL[k].no(Q.S.P), anota = (k, t) => { const P = Q.S.P; (P.encL = P.encL || []).unshift({ d: Q.S.dia, k, t }); if (P.encL.length > 24) P.encL.pop(); };
function nueva(tr) { const f = R() < .5, l = f ? D.REYES_F : D.REYES_M, ed = Q.ent(22, 40) + (TR[tr].ed || 0) - (TR[tr].ap ? 6 : 0); return { n: Q.elige(l) + " " + Q.elige(APE), f, ed, tr }; }
const APE = ["Rojas", "Salas", "Prado", "del Molino", "Fuentes", "Vega", "Cano", "Montes", "del Puente", "Bravo", "Lozano", "Pardo", "Rivas", "Olmo", "Sotelo", "Arce"];
function busca(k) { const P = Q.S.P; if (!ROL[k] || !abierto(k)) return { ok: 0, m: ROL[k] ? ROL[k].no(P) + "." : "" }; const t = Object.keys(TR), l = []; while (l.length < 3) { const i = Math.floor(R() * t.length), p = nueva(t.splice(i, 1)[0]); if (!l.some(x => x.n === p.n)) l.push(p); else t.push(p.tr); }
  { const ot = Object.keys(E_()).filter(x => x !== k); if (P.reino != null && ot.length) for (const p of l) if (!TR[p.tr].paz && R() < (TR[p.tr].pel ? .8 : .22)) { p.ri = Q.elige(ot); p.rn = de(p.ri).n; } }
  (P.encB = P.encB || {})[k] = { d: Q.S.dia, l }; return { ok: 1, m: "" }; }
function toma(k, i) { const P = Q.S.P, b = (P.encB || {})[k], p = b && b.l[+i]; if (!p || !abierto(k)) return { ok: 0, m: "" }; if (de(k)) deja(k); (P.enc = P.enc || {})[k] = Object.assign({}, p, { d: Q.S.dia, f0: TR[p.tr].f, xp: 0, to: 100, mal: 0 }); delete P.encB[k]; if (k === "base") { P.base.or.asuntos = "auto"; } anota(k, p.n + " empieza a trabajar contigo."); return { ok: 1, m: p.n + " se encarga desde hoy." }; }
function deja(k) { const P = Q.S.P, e = de(k); if (!e) return { ok: 0, m: "" }; delete P.enc[k]; if (k === "base" && P.base && P.base.or) P.base.or.asuntos = "yo"; anota(k, e.n + " deja el cargo."); return { ok: 1, m: e.n + " te entrega las llaves y los cuadernos." }; }
function tope(k, n) { const e = de(k); if (e && TOPES.includes(+n)) e.to = +n; return { ok: 1, m: "" }; }
const roba = (e, n) => { const r = mano(e), x = n * r; e.rob = (e.rob || 0) + x; return n - x; };

const HACE = {
  base(e, P) { const b = P.base; if (!b || !b.gente) return ""; b.or.asuntos = "auto"; if (!b.want && b.or.obras === "auto" && b.caja > 350) for (const [x, m] of [["establo", b.et > 2 ? 5 : 2], ["mercado", b.et + 1]]) if ((b.ed[x] || 0) < Math.min(m, D.EDIF[x].max)) { b.want = x; break; } const n = BA.excede(b); if (n < 20) return ""; b.caja -= n; const g = roba(e, n); ORO(g); return "Te manda " + f0(g) + " de oro desde " + b.n + "."; },
  rutas(e, P) {
    const b = P.base, l = []; if (!b || !b.gente) return ""; for (const r of RU.L(b).slice()) { if (!r.g && b.caja > 60) r.g = 1; r.nd = RU.detenida(b, r) ? (r.nd || 0) + 1 : 0; if (r.nd > 2) { const s = PU(r.s).n; RU.cierra(r.id); l.push("Cierra la ruta con " + s + ", que llevaba meses detenida"); } }
    if (!RU.noPuede(b) && b.caja >= RU.costo(b) + 40) { const o = RU.opciones(b)[0]; if (o && !o.no && o.g > 40 && RU.abre(o.s.id).ok) l.push("Abre una ruta con " + o.s.n); } return l.length ? l.join(". ") + "." : "";
  },
  tesoro(e, P) {
    const l = []; let q = Math.min(e.to, P.oro - 400); const ps = Q.S.pueblos.filter(s => !s.ruina && !K(s.k).yo && P.vis[s.id] && !Q.vetado(s.k)).sort((a, b) => DO.dp(b) - DO.dp(a));
    for (const s of ps) { if (q < 40) break; if (!s.adm && DO.dp(s) >= 45 && DO.costoAdm(s) <= q) { const c = DO.costoAdm(s); if (DO.adminA(s).ok) { q -= c; l.push("Pone un administrador en " + s.n); } } }
    for (const s of ps.filter(s => (s.deu || 0) < s.pop * 1.2)) { const n = Math.min(DO.tope(s), Math.floor(q / 10) * 10, Math.round(s.pop * nivel(e) / 10) * 10); if (n < 40) continue; if (DO.prestaA(s, n).ok) { q -= n; l.push("Presta " + f0(n) + " a " + s.n); } if (l.length > 2) break; } return l.length ? l.join(". ") + "." : "";
  },
  pueblos(e, P) {
    const l = [], n = nivel(e); let q = Math.min(e.to, P.oro - 200), g = 0; for (const s of mios().sort((a, b) => (a.le || 50) - (b.le || 50))) {
      if (s.hambre > .06 && q >= 50) { q -= 50; g += 50; s.st.pan += 10 * n; s.hambre *= .75; l.push("manda pan a " + s.n); } if (s.ira > 40 && q >= 30) { q -= 30; g += 30; s.ira = Math.max(0, s.ira - 12 * n); l.push("escucha las quejas de " + s.n); }
      if ((s.le === undefined ? 50 : s.le) < 52 && q >= 40) { q -= 40; g += 40; QZ.mod(s, "Alguien se ocupa de ellos", 8 + (TR[e.tr].le ? 4 : 0), 60); QZ.sube(s, 3 * n); l.push("se ocupa de " + s.n); } }
    ORO(-g); e.rob = (e.rob || 0) + g * mano(e); return l.length ? M(l.slice(0, 4).join(", ")) + (l.length > 4 ? " y de " + (l.length - 4) + " asuntos más" : "") + ". Gasta " + f0(g) + "." : "";
  },
  cartas(e, P) { const m = Q.miReino(), l = Q.vivosR().filter(k => !(m && m.guerra[k.id]) && (P.rep[k.id] || 0) < 55).sort((a, b) => (P.rep[a.id] || 0) - (b.al || 0) * .4 - (P.rep[b.id] || 0) + (a.al || 0) * .4), h = []; let q = Math.min(e.to, P.oro - 200); for (const k of l) { if (q < 50 || h.length > 2) break; q -= 50; ORO(-50); k.oro += 50; Q.masRep(k.id, 4 * nivel(e) + (TR[e.tr].le ? 1.5 : 0)); DO.alarma(k, -6); h.push(k.n); } return h.length ? "Manda regalos y cartas a " + h.join(", ").replace(/, ([^,]*)$/, " y $1") + "." : ""; },
  tropas(e, P) {
    const b = P.base, l = []; if (!b || !b.st) return ""; let q = Math.min(e.to, P.oro - 300); const mx = Q.maxTropas(), pr = D.BIENES.armas.base * 1.15; if (P.tropas < mx * .75 && q > 60) { const n = Math.min(10, Math.floor(q / (pr + 20)), mx - P.tropas), f = Math.max(0, n - Math.floor(b.st.armas || 0)); if (n > 0) { ORO(-f * pr); b.st.armas = (b.st.armas || 0) + f; const t0 = P.tropas; Q.entrenar(n); if (P.tropas > t0) l.push("Entrena " + (P.tropas - t0) + " soldados"); } }
    const s = Q.enGuerra(Q.miReino()) && mios().filter(s => s.gar < 9 + s.pop * .03).sort((a, c) => a.gar - c.gar)[0]; if (s && P.tropas > 18) { const n = Math.min(5, P.tropas - 15); P.tropas -= n; s.gar += n; l.push("Deja " + n + " guardias en " + s.n); } return l.length ? l.join(". ") + "." : "";
  }
};
/* una carta de un rey preocupado: quien lleva las cartas la responde si alcanza el oro. Devuelve si la atendió */
function responde(k) { const e = de("cartas"), P = Q.S.P; if (!e) return false; const g = Math.round((110 + Math.min(400, P.oro * .03)) / 10) * 10; if (P.oro < g * 2.5) return false; ORO(-g); k.oro += g; DO.alarma(k, -26 * nivel(e)); Q.masRep(k.id, 3); anota("cartas", M(rey(k)) + " mandó una carta preocupada. " + e.n + " contestó con un regalo de " + f0(g) + "."); return true; }
function mesE() {
  const P = Q.S.P; for (const k of Object.keys(E_())) {
    const e = de(k); if (!abierto(k)) { deja(k); continue; } const c = pago(k, e); if (P.oro < c) { e.mal++; if (e.mal > 1) { deja(k); Q.aviso(e.n + " se va: hace dos meses que no cobra."); continue; } } else { ORO(-c); e.mal = 0; } if (TR[e.tr].ap) e.xp = (e.xp || 0) + 1.5; else e.xp = (e.xp || 0) + .3;
    const t = HACE[k](e, P); if (t) { if (t[0] !== "~") anota(k, t); e.ult = t.replace(/^~/, ""); e.ud = Q.S.dia; } if (edad(e) >= 66 && R() < .06 * (edad(e) - 65)) { const n = e.n, a = edad(e); deja(k); Q.aviso(n + " se retira a los " + a + " años. Falta alguien a cargo de " + ROL[k].n.toLowerCase() + "."); Q.cron(n + " se retira después de trabajar contigo por años.", "tu"); }
  }
}

/* ---------- el rumbo del reino: una sola dirección para todos los pueblos ---------- */
const RUM = {
  trigo: { n: "Sembrar más", t: "Cada mes entra más trigo a los graneros de todos tus pueblos.", f: s => { s.st.trigo += s.pop * .05; } },
  caminos: { n: "Abrir caminos", t: "Tus pueblos ganan más oro y tus rutas venden un 8% mejor.", f: s => { s.oro += s.pop * .15; } },
  muros: { n: "Reforzar las defensas", t: "Suman guardias cada mes y, de a poco, mejores muros.", f: s => { s.gar += Math.max(1, s.pop * .008); if (s.muro < 4 && R() < .03) s.muro++; } },
  saber: { n: "Enseñar", t: "En tus pueblos se descubren cosas más seguido.", f: s => { const c = raiz.QCI; if (c && R() < .05) { const i = c.idea(s); if (i) c.aprende(s, i); } } },
  calma: { n: "Trabajar menos", t: "Baja el descontento y sube la lealtad en todas partes.", f: s => { s.ira = Math.max(0, s.ira - 7); QZ.mod(s, "Se trabaja menos horas", 7, 40); } }
};
const costoRum = () => Math.round(20 + mios().reduce((a, s) => a + s.pop, 0) * .05), faltaRum = () => { const r = Q.S.P.rum; return r ? Math.max(0, r.d + 120 - Q.S.dia) : 0; };
function rumbo(k) { const P = Q.S.P; if (!RUM[k] || !Q.miReino()) return { ok: 0, m: "" }; if (P.rum && P.rum.k === k) return { ok: 0, m: "Ya van por ahí." }; if (faltaRum()) return { ok: 0, m: "Podrás cambiarlo en " + faltaRum() + " días." }; P.rum = { k, d: Q.S.dia }; Q.cron(Q.miReino().n + " toma un rumbo: " + RUM[k].n.toLowerCase() + ".", "tu"); return { ok: 1, m: "Desde hoy, todo el reino a lo mismo: " + RUM[k].n.toLowerCase() + "." }; }

/* ---------- fundar el reino ---------- */
const IDEAL = {
  caminos: { n: "Un reino de caminos", t: "Tus rutas venden un 8% mejor, para siempre", x: "de los caminos" },
  pan: { n: "Un reino donde nadie pase hambre", t: "Tus pueblos te son más leales, para siempre", x: "del pan" },
  muros: { n: "Un reino que nadie pueda tomar", t: "Puedes tener 20 soldados más, para siempre", x: "de las murallas" }
};
const CORONA = {
  oro: { n: "Una corona de oro", c: 1500, t: "Los otros reyes entienden ese idioma", f() { for (const k of Q.vivosR()) Q.masRep(k.id, 7); return "El orfebre lloró al entregarla. Dijo que era de emoción."; } },
  rueda: { n: "La rueda de tu primera carreta", c: 900, t: "Tu gente no lo va a olvidar", f() { const b = Q.S.P.base; if (b && b.gente) { BA.mod(b, "Te coronaste con una rueda de carreta", 14, 900); BA.animo(b, 12); } return "Pesa bastante y todavía tiene barro. Nadie se ríe. Después sí, todos juntos, y tú también."; } },
  nada: { n: "Nada. Con la palabra basta", c: 500, t: "Unos reyes lo respetan y otros se burlan", f() { for (const k of Q.vivosR()) Q.masRep(k.id, ["belicoso", "cruel", "avaro"].includes(k.rey.rasgo) ? -7 : 12); return "Te paras, lo dices y te sientas. Es la coronación más corta de la historia y la más comentada."; } }
};
/* quién reconoce tu reino. Quien no, se preocupa más y vende más caro */
function reconocen() { const P = Q.S.P, l = []; for (const k of Q.vivosR()) { k.rec = (P.rep[k.id] || 0) >= 10 ? 1 : 0; if (!k.rec) DO.alarma(k, 12); l.push(k); } return l; }
function funda(x) { const P = Q.S.P; P.idr = IDEAL[x.id] ? x.id : "caminos"; const t = (CORONA[x.c] || CORONA.oro).f(); reconocen(); if (P.base) Q.efecto(P.base.x, P.base.y, "bandera"); return t; }
const pw = k => pw0(k) + (raiz.QPC ? raiz.QPC.pw(k) : 0), pw0 = k => { const P = Q.S.P; if (!P || Q.S.tuto) return 0; if (k === "rutas") return (P.idr === "caminos" ? .08 : 0) + (P.rum && P.rum.k === "caminos" && P.reino != null ? .08 : 0) + (de("rutas") ? .05 * nivel(de("rutas")) : 0); if (k === "leal") return P.idr === "pan" ? 7 : 0; if (k === "tropas") return P.idr === "muros" ? 20 : 0; return 0; };

/* ---------- decisiones ---------- */
const E = {}, C = [], g = n => Math.round(n * (1 + mios().length * .22) / 10) * 10, T = f => { for (const s of mios()) f(s); }, le = n => T(s => QZ.sube(s, n)), ira = n => T(s => { s.ira = lim(s.ira + n, 0, 100); }), RP = n => { for (const k of Q.vivosR()) Q.masRep(k.id, n); }, uno = z => { const l = mios(); return l[z % l.length]; };
E.mPlaza = { ver(S) { const b = S.P.base; if (!b || S.P.reino != null) return null; return { t: "Hay gente en la plaza", x: "En " + b.n + " dejaron de trabajar al mediodía. No hay fiesta ni pelea. Están todos de pie, con el sombrero en la mano, mirando hacia tu puerta. Una mujer dice lo que venían ensayando: “Ya vivimos como un reino. Falta que alguien lo diga.”", op: [
  { t: "Decirlo", n: "Empieza la fundación de tu reino", ef() { S.cer = 1; return "Nadie aplaude todavía. Primero hay que decidir un par de cosas."; } },
  { t: "Preguntarles por qué ahora", ef() { BA.mod(b, "Te sentaste a escucharlos", 9, 240); return "“Porque ayer un cobrador preguntó de quién éramos”, dice un niño, “y nos dio vergüenza no saber.” Volverán a preguntártelo."; } },
  { t: "Pedirles que esperen", ef() { return "Se ponen los sombreros. Vuelven al trabajo sin apuro, como quien deja una olla a fuego lento."; } }] }; } };
E.mCaja = { ver(S, q, c) { const e = de(c.k); if (!e || !(e.rob > 0)) return null; const n = Math.max(10, Math.round(e.rob)); return { t: "Las cuentas de " + e.n, x: "Alguien deja un cuaderno en tu mesa. Son las cuentas de " + e.n + ", y son muy ordenadas. Faltan " + f0(n) + " de oro. Al margen, con letra chica, dice: “lo devuelvo el lunes”. No dice cuál.", op: [
  { t: "Pedirle el oro de vuelta", ef() { const v = Math.round(n * .7); ORO(v); e.rob = 0; e.tr = "terca"; return "Trae " + f0(v) + " en una media. El resto, jura, fue para una muela. Desde ese día anota todo, hasta los suspiros."; } },
  { t: "Hacer como que no viste nada", ef() { e.rob = 0; e.xp = (e.xp || 0) + 8; return "Al día siguiente trabaja el doble. Sabe que sabes. Los dos lo encuentran cómodo."; } },
  { t: "Echar a esa persona", ef() { ORO(Math.round(n * .3)); deja(c.k); return "Se va sin discutir. En la puerta pregunta si puede quedarse con la media."; } }] }; } };
E.mOferta = { ver(S, q, c) { const e = de(c.k), k = K(c.r); if (!e || !k || !k.vivo || k.yo) return null; const n = pago(c.k, e) * 5; return { t: "Quieren llevarse a " + e.n, x: M(rey(k)) + " le ofreció a " + e.n + " el triple, una casa con dos chimeneas y un caballo que no muerde. Te lo cuenta en persona, con la carta en la mano. “Preferí que lo supieras por mí.”", op: [
  { t: "Darle un premio (" + n + ")", no: falta(n), ef() { ORO(-n); e.xp = (e.xp || 0) + 12; return "Guarda la carta como recuerdo. Le hace gracia lo del caballo."; } },
  { t: "Preguntarle qué quiere hacer", ef() { if (R() < .6) { e.xp = (e.xp || 0) + 6; return "Lo piensa una noche entera. “Allá nadie me preguntaría eso”, dice, y se queda."; } deja(c.k); Q.masRep(k.id, 8); return "“Quiero ver ese caballo”, admite. Se despiden bien. El caballo, escribe después, sí muerde."; } },
  { t: "Dejar que se vaya con una recomendación", ef() { deja(c.k); Q.masRep(k.id, 14); return "En la corte de " + k.n + " hay ahora alguien que habla bien de ti todos los días, y a la hora de la cena."; } }] }; } };

/* consejo del reino: j(id, sonido, condición, ver). Afectan a todos tus pueblos a la vez */
const j = (id, so, si, ver) => { C.push(id); E[id] = { con: 1, so, si, ver(S, q, c) { return Q.miReino() && mios().length ? ver(S, c, Q.miReino()) : null; } }; }, o = (t, ef, n, no) => ({ t, n: n || "", no: no || "", ef }), di = (t, x, op) => ({ t, x, op });
j("mjimpuesto", "papel", null, (S, c, m) => di("Consejo: cómo se cobra", "Tres consejeros, cuatro opiniones. Uno quiere cobrar por casa, otro por persona y el tercero por ventana. El cuarto es el que sirve el vino, y dice que cobren después de la cosecha.", [
  o("Cobrar por casa", () => { const n = T_oro(.9); ira(3); return "Entran " + f0(n) + " de oro. En una semana hay familias enteras jurando que siempre vivieron en el granero."; }, "Entra oro, sube el descontento"),
  o("Cobrar por ventana", () => { const n = T_oro(.4); le(2); return "Entran " + f0(n) + " de oro. Los ricos tapian ventanas y los pobres se ríen por primera vez de un impuesto."; }, "Entra un poco de oro"),
  o("Cobrar después de la cosecha", () => { le(5); ira(-5); return "Ascienden al del vino. Lo primero que hace es servir mejor vino."; }, "Sube la lealtad")]));
j("mjgranero", "tierra", null, (S, c) => { const n = g(120); return di("Consejo: los años malos", "Una consejera trae un saco de trigo y lo deja en la mesa. “Esto es un año bueno”, dice. Saca un puñado y deja el resto en el suelo. “Y esto es uno malo.”", [
  o("Comprar trigo para todos (" + n + ")", () => { ORO(-n); T(s => { s.st.trigo += s.pop * .12; }); le(3); return "Los graneros se llenan. Los gatos del reino viven su mejor época."; }, "Más trigo en todos tus pueblos", falta(n)),
  o("Obligar a guardar una parte", () => { T(s => { s.st.trigo += s.pop * .1; }); ira(6); return "Guardan. Protestan mientras guardan. Alguien inventa una canción sobre tus graneros, y es pegajosa."; }, "Más trigo, más descontento"),
  o("Confiar en la suerte", () => { if (R() < .5) { T(s => { s.st.pan += s.pop * .05; }); return "Llueve cuando debe. La consejera guarda el saco sin decir nada, y ese silencio dura meses."; } T(s => { s.st.trigo *= .85; }); return "Entra humedad a los graneros. La consejera no dice “te lo dije”. Lo borda en un cojín."; }, "Puede salir bien o mal")]); });
j("mjescuela", "papel", null, (S, c) => { const n = g(150); return di("Consejo: quién aprende a leer", "En tu reino leen los escribanos, los sacerdotes y una cabra que se comió un libro. La consejera más joven pregunta qué pasaría si leyeran todos. Hay un silencio de muebles.", [
  o("Que lean todos (" + n + ")", () => { ORO(-n); le(4); let a = 0; if (raiz.QCI) T(s => { if (R() < .35) { const i = raiz.QCI.idea(s); if (i) { raiz.QCI.aprende(s, i); a++; } } }); return "Al año hay cartas de amor con faltas de ortografía en cada pueblo." + (a ? " Y alguien entiende por fin un plano que llevaba décadas de mantel." : ""); }, "Más lealtad, y puede haber descubrimientos", falta(n)),
  o("Que lean los hijos de los artesanos", () => { le(1); T(s => { s.oro += s.pop * .2; }); return "Los talleres empiezan a llevar cuentas. Descubren que llevaban años regalando los martes."; }, "Tus pueblos ganan oro"),
  o("Que lea la cabra", () => { ira(-6); RP(2); return "La cabra es nombrada consejera. Asiste a todo, no vota nunca y nadie nota la diferencia."; }, "Baja el descontento")]); });
j("mjfrontera", "tambor", null, (S, c) => di("Consejo: las puertas", "Los guardias de las fronteras escriben la misma pregunta desde todos los pueblos: “¿Abrimos o cerramos?”. Llevan semanas dejando la puerta a la mitad y se cuela el frío.", [
  o("Abrir a quien venga", () => { T(s => { s.pop *= 1.03; s.oro += s.pop * .12; }); if (R() < .3) T(s => { s.mal = Math.min(1, s.mal + .06); }); return "Llega gente con herramientas, recetas y una tos. La tos se pasa."; }, "Más gente y oro, algo de riesgo"),
  o("Cerrar de noche", () => { T(s => { s.gar += 2; }); RP(-1); return "De día entra el mundo. De noche, el mundo golpea y explica por qué llegó tarde."; }, "Más guardias"),
  o("Preguntar a cada pueblo", () => { le(6); return "Cada pueblo decide lo contrario que su vecino, y todos quedan contentísimos."; }, "Sube la lealtad")]));
j("mjmoneda", "bolsa", null, (S, c, m) => { const n = g(100); return di("Consejo: tu cara en una moneda", "El que acuña monedas necesita un retrato. Trae tres bocetos. En uno pareces más joven, en otro más rico y en el último, que hizo de memoria, te pareces.", [
  o("Moneda buena, con tu cara (" + n + ")", () => { ORO(-n); T(s => { s.oro += s.pop * .35; }); RP(4); return "La aceptan hasta en las tierras vecinas. Un tendero la muerde, te mira y se disculpa contigo y con la moneda."; }, "Tus pueblos ganan oro y mejora tu fama", falta(n)),
  o("Moneda con menos plata", () => { ORO(g(140)); ira(5); RP(-4); return "Sobra plata y la guardas. A los tres meses los niños descubren que flota."; }, "Ganas oro ahora, baja la confianza"),
  o("Moneda con una carreta", () => { le(5); return "Nadie sale en ella. La gente la llama “la rodada”. Es la primera moneda que alguien guarda por cariño."; }, "Sube la lealtad")]); });
j("mjley", "papel", null, (S, c) => di("Consejo: una ley para todos", "Cada pueblo tiene sus leyes. En uno está prohibido silbar, en otro es obligatorio. Un hombre que vive justo en el límite pide que alguien decida.", [
  o("Una sola ley para todo el reino", () => { le(-3); T(s => { s.oro += s.pop * .25; s.ira = Math.max(0, s.ira - 4); }); return "Cuesta un invierno escribirla. Se podrá silbar los martes. El hombre del límite se muda, por si acaso."; }, "Más oro y orden, algo menos de lealtad"),
  o("Que cada uno guarde la suya", () => { le(5); return "El hombre del límite aprende a silbar con una sola mitad de la boca."; }, "Sube la lealtad"),
  o("Ninguna ley que no quepa en una puerta", () => { ira(-7); return "Se clavan las leyes en las puertas. Las puertas chicas resultan ser las más felices."; }, "Baja el descontento")]));
j("mjejercito", "tambor", null, (S, c) => { const n = g(130); return di("Consejo: cuántos soldados", "“Si tenemos muchos, nos temen”, dice el que usa casco en la mesa. “Si tenemos pocos, nos visitan”, dice la que lleva las cuentas. Los dos creen que están ganando la discusión.", [
  o("Pagar más guardias (" + n + ")", () => { ORO(-n); T(s => { s.gar += Math.max(3, s.pop * .02); }); for (const k of Q.vivosR()) DO.alarma(k, 3); return "Hay cascos nuevos en cada puerta. Los vecinos preguntan, con muchísimo cariño, contra quién."; }, "Más guardias en todos tus pueblos", falta(n)),
  o("Mandar soldados a sembrar", () => { T(s => { const n = s.gar * .12; s.gar -= n; s.pop += n; s.st.trigo += s.pop * .06; }); le(3); return "Resulta que saben marchar en línea recta. Son los surcos más derechos que se han visto."; }, "Menos guardias, más comida"),
  o("Un desfile", () => { ira(-4); for (const k of Q.vivosR()) if (R() < .5) Q.masRep(k.id, 3); return "Los mismos cuarenta soldados dan seis vueltas a la plaza cambiándose el sombrero. Los embajadores cuentan doscientos cuarenta."; }, "Baja el descontento")]); });
j("mjfiesta", "fiesta", null, (S, c, m) => { const n = g(110); return di("Consejo: el día del reino", m.n + " no tiene fiesta propia. Se han colgado de las fiestas ajenas, y los vecinos empiezan a contar los platos.", [
  o("Una fiesta en cada pueblo (" + n + ")", () => { ORO(-n); T(s => { s.fi = { d: S.dia, h: S.dia + 8, c: raiz.QC ? raiz.QC.cul(s) : 0 }; }); le(6); ira(-8); return "Se baila el mismo día en todas partes. Alguien nota que es la primera vez que todos hacen algo a la vez, aparte de estornudar."; }, "Sube la lealtad y baja el descontento", falta(n)),
  o("Que sea el día en que llegaste con la carreta", () => { le(4); QF.hecho("pan", { s: uno(S.dia).id }); return "Nadie se pone de acuerdo en la fecha. Al final eligen un día con buen clima, que es como se escriben las historias."; }, "Sube la lealtad"),
  o("Un día sin nada que hacer", () => { ira(-10); T(s => { s.oro = Math.max(0, s.oro - s.pop * .08); }); return "Los talleres cierran. A media tarde la gente no sabe dónde poner las manos. Al año siguiente ya saben."; }, "Baja mucho el descontento")]); });
j("mjagua", "agua", null, (S, c) => { const n = g(140); return di("Consejo: de dónde sale el agua", "Una médica pone dos vasos en la mesa. “Uno es del pozo y otro es de más abajo del matadero”, dice. Se ven iguales. Nadie toma ninguno. Ella espera.", [
  o("Pozos limpios en todo el reino (" + n + ")", () => { ORO(-n); T(s => { s.mal *= .55; s.peste *= .5; s.suc = (s.suc || 0) * .5; }); le(3); return "En un año hay menos entierros chicos. No se hace ninguna fiesta por eso, pero todos lo saben."; }, "Mejora la salud en todas partes", falta(n)),
  o("Mover los mataderos río abajo", () => { T(s => { s.mal *= .8; }); ira(3); RP(-2); return "Tus pueblos huelen mejor. Los que viven río abajo escriben una carta. La carta también huele."; }, "Mejora un poco la salud, molesta a los vecinos"),
  o("Tomarte uno de los vasos", () => { le(4); return "Era el del pozo. O tienes un estómago de hierro. La médica te mira con respeto científico."; }, "Sube la lealtad")]); });
j("mjvecinos", "puerta", () => Q.vivosR().length > 0, (S, c, m) => { const l = Q.vivosR(), k = l[(c.z || 0) % l.length], n = g(90); return di("Consejo: qué hacer con " + k.n, "Hay un mapa sobre la mesa y un vaso apoyado justo encima de " + k.n + ". Unos quieren sacar el vaso. Otros quieren dejarlo ahí y ver qué pasa.", [
  o("Mandar un embajador con regalos (" + n + ")", () => { ORO(-n); k.oro += n; Q.masRep(k.id, 14); DO.alarma(k, -20); return M(rey(k)) + " lo recibe con música. El embajador vuelve con tres kilos más y una receta."; }, "Mejora mucho tu fama ahí", falta(n)),
  o("Poner a comerciar a los pueblos de la frontera", () => { T(s => { s.oro += s.pop * .15; }); Q.masRep(k.id, 5); return "Se venden cosas por encima del cerco. Primero huevos, después muebles, después alguien se casa."; }, "Tus pueblos ganan oro"),
  o("Dejar el vaso donde está", () => { T(s => { s.gar += 1.5; }); Q.masRep(k.id, -5); return "El vaso deja una marca redonda en el mapa. Años después alguien preguntará qué laguna es esa."; }, "Más guardias, baja tu fama ahí")]); });
j("mjcapital", "martillo", () => mios().length > 2, (S, c, m) => { const n = g(160), k = PU(m.cap) || mios()[0]; return di("Consejo: la capital", "Los que vienen de afuera preguntan dónde está el palacio. Les muestran " + k.n + ". Asienten con educación y preguntan dónde está el otro.", [
  o("Hacer crecer " + k.n + " (" + n + ")", () => { ORO(-n); k.pop *= 1.08; k.oro += n * .5; k.muro = Math.min(5, k.muro + 1); QZ.sube(k, 10); T(s => { if (s !== k) QZ.sube(s, -2); }); return "Se levanta una torre con un reloj de sol. Los días nublados nadie sabe qué hora es, pero lo hacen con orgullo."; }, "La capital crece, el resto se molesta un poco", falta(n)),
  o("Gobernar viajando de pueblo en pueblo", () => { le(6); return "La corte cabe en seis carretas. Llegas, escuchas, comes algo y sigues. Es lo que siempre has hecho, pero ahora con sello."; }, "Sube la lealtad en todas partes"),
  o("Repartir los ministerios", () => { T(s => { s.oro += s.pop * .2; }); ira(2); return "Un ministerio en cada pueblo. Para firmar un papel hay que cruzar el reino. Los posaderos te adoran."; }, "Tus pueblos ganan oro")]); });
j("mjbosque", "hojas", null, (S, c) => di("Consejo: la madera", "El que hace barcos, el que hace casas y el que hace carbón quieren el mismo bosque. El guardabosques vino también. No dijo nada. Trajo una ardilla.", [
  o("Cortar lo que haga falta", () => { T(s => { s.st.madera += s.pop * .12; s.oro += s.pop * .1; }); le(-2); return "Sobra madera. El guardabosques se va temprano. La ardilla se queda un rato más, mirándote."; }, "Mucha madera, baja un poco la lealtad"),
  o("Plantar dos por cada uno", () => { T(s => { s.st.madera += s.pop * .05; if (s.fert) s.fert = Math.min(24, s.fert + 1.5); }); le(3); return "Los niños plantan torcido. Dentro de cien años habrá bosques con forma de recreo, y tú los vas a ver."; }, "Algo de madera y mejor tierra"),
  o("Nombrar a la ardilla", () => { ira(-6); return "La ardilla recibe el título de Inspectora. Es muy estricta con las nueces."; }, "Baja el descontento")]));
j("mjpreso", "tranca", null, (S, c) => { const n = g(80); return di("Consejo: las cárceles están llenas", "Hay más gente adentro que camas. La mitad está ahí por robar pan y la otra mitad por vender el pan robado. Se llevan muy bien.", [
  o("Que trabajen y salgan antes", () => { T(s => { s.oro += s.pop * .12; s.pop *= 1.01; }); if (R() < .3) ira(3); else le(3); return "Arreglan el camino que usaban para huir. Queda excelente."; }, "Tus pueblos ganan oro"),
  o("Perdonar a los del pan (" + n + " en pan)", () => { ORO(-n); T(s => { s.st.pan += s.pop * .04; }); le(6); return "Salen con un pan debajo del brazo, esta vez con recibo."; }, "Sube la lealtad", falta(n)),
  o("Construir más celdas", () => { T(s => { s.gar += 2; s.ira = Math.max(0, s.ira - 3); }); le(-3); return "Las celdas nuevas son mejores que algunas casas. Eso trae otro problema."; }, "Más orden, menos lealtad")]); });
j("mjoficio", "yunque", null, (S, c) => { const n = g(130); return di("Consejo: los gremios piden algo", "Los herreros, los tejedores y los panaderos llegan juntos, que ya es noticia. Quieren que nadie de afuera venda lo que ellos hacen. Traen pan, un cuchillo y un pañuelo, por orden.", [
  o("Cerrarles la puerta a los de afuera", () => { T(s => { s.oro += s.pop * .25; }); RP(-5); return "Los talleres trabajan hasta la noche. Los vecinos dejan de comprarte también. El pañuelo era bueno."; }, "Tus pueblos ganan oro, baja tu fama afuera"),
  o("Pagarles herramientas nuevas (" + n + ")", () => { ORO(-n); T(s => { s.st.herramientas += s.pop * .02; s.st.telas += s.pop * .02; }); le(4); return "Prefieren eso. Los herreros prueban los martillos ahí mismo, sobre la mesa del consejo."; }, "Más mercancía y lealtad", falta(n)),
  o("Pedirles que compitan", () => { T(s => { s.st.pan += s.pop * .03; }); RP(4); ira(2); return "Se ofenden. Después compiten. El pan mejora tanto que nadie recuerda por qué estaban enojados, salvo ellos."; }, "Mejora tu fama afuera")]); });
const T_oro = x => { let n = 0; T(s => { const q = Math.min(s.oro * .3, s.pop * .12 * x); s.oro -= q; n += q; }); n = Math.round(n); ORO(n); return n; };
Q.registrar(E);
/* el consejo se junta unas cinco veces al año cuando ya tienes pueblos que gobernar, y ese día no pasa nada más: reemplaza a otra decisión */
function toca() { const S = Q.S; if (S.tuto || !Q.miReino() || !mios().length || S.P.r || S.pend.length || S.dia < (S.P.coD || 0)) return null; const l = C.filter(id => (S.vistos[id] || -999) < S.dia - 240 && (!E[id].si || E[id].si(S))).map(id => [Q.nuevoE(id), id]).filter(x => x[0] > 0); if (!l.length) return null; let r = R() * l.reduce((a, x) => a + x[0], 0); return { id: (l.find(x => (r -= x[0]) <= 0) || l[0])[1], c: { z: Q.ent(0, 99) } }; }

/* ---------- el día ---------- */
function dia() {
  const S = Q.S, P = S.P; if (P.obs || S.tuto) return;
  if (S.dia % 30 === 0) { if (P.enc) mesE(); const m = Q.miReino(); if (m) { if (P.rum && RUM[P.rum.k] && mios().length) { const c = costoRum(); if (P.oro >= c) { ORO(-c); T(RUM[P.rum.k].f); } } for (const k of Q.vivosR()) { if (m.guerra[k.id]) k.rec = 0; else if (!k.rec && (P.rep[k.id] || 0) >= 20) { k.rec = 1; Q.cron(k.n + " reconoce a " + m.n + " como reino.", "paz"); Q.aviso(k.n + " reconoce tu reino."); } } } }
  const co = toca(); if (co) { if (!P.coD) P.coD = S.dia + 12; else { P.coD = S.dia + Q.ent(18, 30); S.vistos[co.id] = S.dia; S.proxEv = Math.max(S.proxEv || 0, S.dia + Q.ent(12, 21)); S.pend.push(co); return; } }
  if (S.dia % 10 || S.pend.length || P.r) return; const x = P.encX || 0; if (P.base && P.reino == null && !Q.puedeProclamar() && S.dia >= (P.pzR || 0)) { P.pzR = S.dia + 300; return Q.evento("mPlaza", {}); }
  if (S.dia > x) { const e = E_(), l = Object.keys(e).filter(k => e[k].rob > 60); if (l.length && R() < .3) { P.encX = S.dia + 240; return Q.evento("mCaja", { k: l[0] }); } const o = Object.keys(e).filter(k => S.dia - e[k].d > 300); if (o.length && Q.vivosR().length && R() < .03) { P.encX = S.dia + 360; return Q.evento("mOferta", { k: Q.elige(o), r: Q.elige(Q.vivosR()).id }); } }
}
raiz.QMA = { E, C, ROL, TR, TOPES, RUM, IDEAL, CORONA, de, nivel, edad, pago, abierto, busca, toma, deja, tope, responde, rumbo, costoRum, faltaRum, funda, reconocen, pw, toca, dia, mesE, HACE, rival, enredo, pelea, _: { j, o, di, g, ORO, T, le, ira, RP, falta, mios } };
if (typeof module !== "undefined") module.exports = raiz.QMA;
})(typeof window !== "undefined" ? window : globalThis);
