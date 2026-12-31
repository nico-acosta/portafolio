/* Quinto Reino: la base. Gente con oficio que come, cobra y tiene lealtad; obras, etapas y un capataz que decide lo que tú no decidas.
   Todo vive en P.base. gente: cuántos hay en cada oficio. fijo: los que tú fijaste a mano. L: lealtad por oficio. or: tus órdenes ("auto" = capataz). */
(function (raiz) {
"use strict";
const Q = raiz.QR || require("./motor.js"), D = raiz.QD || require("./datos.js"), B = D.BIENES, OF = D.OFICIOS, ED = D.EDIF, T = Q.T;
const R = Q.rnd, lim = (v, a, b) => v < a ? a : v > b ? b : v, bn = b => B[b].n.toLowerCase(), ent = Q.ent;
const COME = .2, COMES = .1, PAGO = [.08, .14, .25], PAGOS = .13;       // lo que come y cobra cada uno por día; S: soldados
const VALE = { trigo: .7, pan: 1.1, pescado: 1 };                       // cuánto alimenta cada unidad
const RACION = { poca: .65, normal: 1, mucha: 1.35 }, SUELDO = { bajo: .6, normal: 1, alto: 1.5 };
const ORDEN = { racion: "auto", sueldo: "auto", puertas: "auto", obras: "auto", venta: "auto", fragua: "auto", tropas: "auto", imp: "auto", caja: "auto", reserva: "auto", compra: "auto", asuntos: "yo" };
const SIEMBRA = [.8, 1.15, 1.65, .4];                                  // cuánto rinde el trigo en cada estación
const b0 = () => Q.S.P.base, tal = t => Q.S.P.tal && Q.S.P.tal.includes(t);
const pob = b => { let n = 0; for (const r in b.gente) n += b.gente[r]; return n; };
/* desde el nivel 21 son casas de piedra para muchas familias: así la capital de tu reino llega a unas 1.000 personas (0.57.0, pedido de Nicolás) */
const casas = b => 6 + Math.min(20, b.ed.casa || 0) * (7 + 2 * (b.et || 0)) + Math.max(0, (b.ed.casa || 0) - 20) * 37;
/* desde esta cantidad de gente es una ciudad: necesita limpieza y leña, y casi todos nacen ahí o llegan de lejos */
const GRAN = 150;
const comida = b => { let n = b.desp || 0; for (const c in VALE) n += (b.st[c] || 0) * VALE[c]; return n; };
const anota = (b, t, aviso) => { b.log.unshift({ d: Q.S.dia, t }); if (b.log.length > 30) b.log.pop(); if (aviso && !b.ix) Q.aviso(t); };
const mod = (b, t, v, d) => { b.mod = b.mod.filter(m => m.t !== t); b.mod.push({ t, v, h: Q.S.dia + d }); };
const animo = (b, v, r) => { for (const k in b.L) if (!r || k === r) b.L[k] = lim(b.L[k] + v, 0, 100); };
const lealtad = b => { let s = 0, n = 0; for (const r in b.gente) { s += (b.L[r] === undefined ? 60 : b.L[r]) * b.gente[r]; n += b.gente[r]; } return n ? s / n : 0; };

/* ---------- la tierra ---------- */
function tierra(b) {
  const S = Q.S, c = { agua: 0, costa: 0, bosque: 0 }; for (let y = -5; y <= 5; y++) for (let x = -5; x <= 5; x++) { const u = b.x + x, v = b.y + y; if (u < 0 || v < 0 || u >= Q.W || v >= Q.H) continue; const t = S.ter[Q.idx(u, v)]; if (t === T.RIO || t === T.COSTA) c.agua++; if (t === T.COSTA) c.costa++; if (t === T.BOSQUE) c.bosque++; }
  const f = S.fert ? S.fert[Q.idx(b.x, b.y)] : 12, a = S.fauna.filter(a => ["ciervo", "conejo", "jabali", "oveja", "oso"].includes(a.t) && Q.dist(a, b) < 13).length;
  return b.ti = { agua: c.agua, costa: c.costa, bosque: lim(.35 + c.bosque / 45, .35, 1.3), caza: lim(.35 + a / 9, .35, 1.4), fert: lim(f / 13, .5, 1.6), d: S.dia };
}
/* cuánta gente puede comer aquí todo el año con los puestos que hay */
const techo = b => { let v = 0; for (const r of ["granjero", "cazador", "pescador", "recolector"]) { const d = da(b, r), e = Q.estacion(); v += puestos(b, r) * ((d.trigo || 0) * .7 / SIEMBRA[e] + (d.pescado || 0) / (e === 3 ? .55 : 1) + (d.desp || 0) / (r === "recolector" ? [.9, 1.15, 1.4, .3][e] * 1.05 : e === 3 ? .75 : 1)); } return v * .8 / COME; };
const ti = b => b.ti || tierra(b);
const hayZona = (b, z) => !z || ti(b)[z] > 0;

/* ---------- la bodega: el capataz usa lo que dejes, salvo lo que marques como "No tocar" ---------- */
const sirve = (b, k, n) => (b.st[k] || 0) >= n && !(b.res && b.res[k]);
const gasta = (b, k, n) => { b.st[k] -= n; if (!(b.st[k] > .01)) delete b.st[k]; };
const anoB = () => Math.floor(Q.S.dia / Q.ANIO);
function aprovecha(b, le) {
  if (sirve(b, "libros", 1) && !b.mod.some(m => m.t === "Se lee en voz alta de noche")) { gasta(b, "libros", 1); mod(b, "Se lee en voz alta de noche", 7, 60); anota(b, "Alguien lee en voz alta y todos se quedan hasta el final. Mejora el ánimo."); }
  const S = Q.S, N = pob(b); if (!N) return; if (sirve(b, "herramientas", .05)) gasta(b, "herramientas", Math.min(b.st.herramientas, N * .003)); if (sirve(b, "sal", .05)) gasta(b, "sal", Math.min(b.st.sal, N * .003));
  if (b.enf > S.dia && sirve(b, "medicina", 1)) { gasta(b, "medicina", 1); b.enf -= 4; anota(b, "El capataz reparte medicina entre los enfermos."); }
  if (Q.estacion() === 3 && b.abr !== anoB() && sirve(b, "telas", Math.ceil(N / 6))) { gasta(b, "telas", Math.ceil(N / 6)); b.abr = anoB(); anota(b, "Con las telas del almacén hacen mantas para el invierno."); }
  if (le < 60 && sirve(b, "vino", Math.ceil(N / 8)) && !b.mod.some(m => m.t === "Hubo vino para todos")) { gasta(b, "vino", Math.ceil(N / 8)); mod(b, "Hubo vino para todos", 9, 28); anota(b, "El capataz abre el vino del almacén. Mejora el ánimo."); }
}
/* lo que el capataz necesita: { b, n, por, u } con u de 3 (urgente) a 0 (vendría bien). b puede ser "comida" u "oro" */
function pedidos(b, f) {
  f = f || flujo(b); const N = pob(b), l = [], x = (k, n, por, u) => { n = Math.ceil(n); if (n > 0) l.push({ b: k, n, por, u }); }, e = Q.estacion(), P = Q.S.P; if (!N) return l;
  const me = e === 2 ? 25 : 15; if (f.dias < 14 || f.sin < 8) x("comida", f.co * me - f.hay, "para llegar a " + me + " días", f.dias < 5 ? 3 : 2);
  const id = !b.obra && (b.want || b.or.obras === "auto" && idea(b, f)), c = id && precio(id), nm = id && ED[id].n.toLowerCase(), su = f.pa * 15 - b.caja; if (f.oro < 8) x("oro", su, "para los sueldos", f.oro < 3 ? 3 : 2); else if (c && (b.want || b.et < 2 || !cuentas(b).sola)) x("oro", c.oro + f.pa * (b.want ? 0 : 4) - b.caja, "para la próxima obra: " + nm, 1);
  if (c) for (const k of ["madera", "hierro"]) x(k, c[k] - (b.res && b.res[k] && !b.want ? 0 : b.st[k] || 0), "para la próxima obra: " + nm, 2);
  if (b.ed.cuartel && b.or.tropas === "auto") x("armas", Math.min(5, Math.min(Q.maxTropas(), N * .3) - P.tropas) - (b.st.armas || 0), "para nuevos soldados", 1);
  if (b.enf > Q.S.dia) x("medicina", 3 - (b.st.medicina || 0), "hay enfermos", 2); if (N > 4 && e > 1 && b.abr !== anoB()) x("telas", Math.ceil(N / 6) - (b.st.telas || 0), "para las mantas de invierno", 1);
  if (N > 5) x("herramientas", Math.ceil(N / 12) - (b.st.herramientas || 0) * 2, "todos rinden un 10% más", 0); if (lealtad(b) < 60) x("vino", Math.ceil(N / 8) - (b.st.vino || 0), "para subir el ánimo", 1); if (b.desp + (b.st.pescado || 0) > 15 && !b.ed.granero) x("sal", 2 - (b.st.sal || 0) * 2, "para que la comida no se eche a perder", 0);
  return l.sort((p, q) => q.u - p.u);
}
const nomP = k => k === "comida" || k === "oro" ? k : bn(k), esCom = k => k in VALE;
/* cuánto de un bien del mercado sirve para lo que piden */
const pide = k => { const b = b0(); if (!b || !b.gente) return 0; const p = pedidos(b).find(p => p.b === k || p.b === "comida" && esCom(k)); return p ? p.b === "comida" ? Math.ceil(p.n / VALE[k]) : p.n : 0; };
function dejaTodo() { const P = Q.S.P; let n = 0; for (const k of Object.keys(P.carga)) { const a = P.carga[k]; if (Q.mueveBase(k, a).ok) n += a - (P.carga[k] || 0); } return n ? { ok: 1, m: "Dejas " + n + " cosas en el almacén." + (Q.cargaT(P.carga) >= 1 ? " No cupo todo." : "") } : { ok: 0, m: Q.cargaT(P.carga) < 1 ? "Tu carreta va vacía." : "El almacén está lleno." }; }
function dejaPedido() { const P = Q.S.P, d = []; for (const p of pedidos(b0())) { if (p.b === "oro") continue; let n = p.n; for (const k of p.b === "comida" ? ["trigo", "pescado", "pan"] : [p.b]) { const v = p.b === "comida" ? VALE[k] : 1, q = Math.min(P.carga[k] || 0, Math.ceil(n / v)); if (q < 1) continue; const a = P.carga[k]; if (!Q.mueveBase(k, q).ok) continue; const h = a - (P.carga[k] || 0); n -= h * v; d.push(h + " de " + bn(k)); if (n <= 0) break; } } return d.length ? { ok: 1, m: "Dejas " + d.join(", ") + "." } : { ok: 0, m: "No llevas nada de lo que piden." }; }
function toca(k) { const b = b0(); b.res = b.res || {}; if (b.res[k]) delete b.res[k]; else b.res[k] = 1; return { ok: 1, m: b.res[k] ? "Nadie tocará " + bn(k) + " sin tu permiso." : "El capataz puede usar " + bn(k) + "." }; }

/* ---------- puestos, producción y gasto ---------- */
/* carreteros que se suman a los del establo mientras más grande es lo tuyo: 2 al ser ciudad, 1 con reino y 1 más por cada 4 pueblos, hasta 3 */
const masRutas = b => { if (b.ix) return b.et > 2 ? 1 : 0; const m = Q.miReino(); return (b.et > 2 ? 2 : 0) + (m ? 1 + Math.min(3, Math.floor(Q.pueblosDe(m).length / 4)) : 0); };
/* las otras bases tienen un oficio propio, ver colonias.js */
const esp = b => b.esp && raiz.QCB ? raiz.QCB.ESP[b.esp].of : [], evento = (id, c) => b0().ix && raiz.QCB ? raiz.QCB.evento(id) : Q.evento(id, c);
/* en las otras bases, el establo y el mercado crecen menos: la principal sigue siendo el centro */
/* ch: hasta dónde llega antes de ser reino, y siempre en las otras bases */
const PC = b => !b.ix && raiz.QPC && raiz.QPC.vale() ? raiz.QPC : null;   /* palacio y universidad: solo en la capital */
const NV = b => !b.ix && raiz.QNV && !Q.S.tuto ? raiz.QNV : null;   /* edificios de la ciencia: también solo ahí */
const tope = (b, e) => ED[e].cie && !(NV(b) && NV(b).abierto(e)) ? 0 : ED[e].rey && (b.ix || Q.S.P.reino == null) ? 0 : b.ix ? e === "establo" ? 3 : e === "mercado" ? 4 : e === "herreria" ? 3 : ED[e].ch || ED[e].max : Q.S.P.reino == null ? ED[e].ch || ED[e].max : ED[e].max;
/* puestos: sl por nivel hasta ch, y sm por nivel desde ahí. de: niveles que funcionan sin nadie */
const porEd = (o, e, n) => { const ch = ED[e].ch || 99, de = o.de || 0; return Math.max(0, Math.min(n, ch) - de) * o.sl + Math.max(0, n - ch) * (o.sm === undefined ? o.sl : o.sm); };
const puestos = (b, r) => { const o = OF[r]; if (o.zona && !hayZona(b, o.zona)) return 0; return o.lib + (o.etapa || 0) * b.et + (o.ed ? porEd(o, o.ed, b.ed[o.ed] || 0) : 0) + (o.ed2 ? porEd(o, o.ed2, b.ed[o.ed2] || 0) : 0) + (r === "carretero" && b.ed.establo ? masRutas(b) : 0) + (r === "albanil" ? Math.max(0, Math.floor((pob(b) - GRAN) / 22)) : 0); };
/* de 0 a 1, cuánto se cubre de lo que hace falta en cada oficio de servicio */
const cubre = (n, falta) => falta <= 0 ? 1 : Math.min(1, (n || 0) / falta), maestros = b => .28 * cubre(b.gente.maestro, Math.max(4, pob(b) / 40)) + (b.gente.maestro ? .02 * Math.max(0, (b.ed.escuela || 0) - 2) : 0);
const bodega = b => cubre(b.gente.bodeguero, Math.ceil(puestos(b, "bodeguero") * .7)), mozos = b => (b.rut || []).length ? .25 * cubre(b.gente.mozo, b.rut.length * 3) : 0, limpia = b => Math.min(1, cubre(b.gente.barrendero, pob(b) / 35) + (PC(b) ? PC(b).limpia() : 0)) * (NV(b) ? 1 - NV(b).mugre(b) : 1);
const rinde = (b, r) => lim(.42 + (b.L[r] === undefined ? 60 : b.L[r]) / 110, .4, 1.25) * (1 + maestros(b)) * (tal("tierra") ? 1.5 : 1) * (b.enf > Q.S.dia ? .6 : 1) * (sirve(b, "herramientas", .05) ? 1.1 : 1) * (Q.S.gente && Q.S.gente.some(p => p.comp && p.rol === "inventora") ? 1.25 : 1) * (racion(b) === "poca" ? .9 : 1) * (b.voc === "campo" && OF[r].g === "comida" || b.voc === "oficio" && (OF[r].g === "oficio" || OF[r].g === "material") ? 1.2 : 1) * (b.esp && esp(b).includes(r) ? 1.35 : 1) * (PC(b) ? PC(b).rinde(r) : 1) * (NV(b) ? NV(b).rinde(b, r) : 1);
/* desde el segundo nivel, el aserradero y la mina también hacen rendir más a cada uno */
const mejor = n => 1 + .07 * Math.max(0, Math.min(10, n || 0) - 1) + .02 * Math.max(0, (n || 0) - 10);
/* lo que da una persona de ese oficio en un día: { bien: cantidad }. "desp" es comida de despensa, que no se vende */
function da(b, r) {
  const t = ti(b), e = Q.estacion(), k = rinde(b, r), z = x => ({ desp: x * k });
  switch (r) {
    case "granjero": return { trigo: 1.7 * lim(b.fe.trigo, .45, 1.3) * SIEMBRA[e] * t.fert * k };
    case "cazador": return z(.92 * t.caza * (e === 3 ? .75 : 1)); case "pescador": return { pescado: (t.agua ? 1 : 0) * (e === 3 ? .55 : 1) * k };
    case "recolector": return z(.56 * t.bosque * [.9, 1.15, 1.4, .3][e]);
    case "lenador": return { madera: .5 * lim(b.fe.madera, .25, 1.5) * k * mejor(b.ed.taller) }; case "minero": return { hierro: .22 * lim(b.fe.hierro, .15, 1.6) * k * mejor(b.ed.mina) };
    case "salinero": return { sal: .17 * k }; case "tejedor": return { telas: .14 * k }; case "vinatero": return { vino: .12 * (e === 2 ? 1.6 : .9) * k }; case "curandero": return { medicina: .05 * k };
  } return {};
}
const racion = b => { if (b.or.racion !== "auto") return b.or.racion; const d = comida(b) / Math.max(.01, comen(b, 1)); return d < 5 ? "poca" : d > 60 && (b.et < 2 || d >= diasG(b) * .9) ? "mucha" : "normal"; };   /* comen de más solo cuando la reserva ya está llena */
const sueldo = b => { if (b.or.sueldo !== "auto") return b.or.sueldo; const d = b.caja / Math.max(.01, pagan(b, 1)); return d < 4 ? "bajo" : "normal"; };
const comen = (b, m) => (pob(b) * COME + Q.S.P.tropas * COMES) * m * (1 - .28 * cubre(b.gente.cocinero, Math.max(2, pob(b) / 60)));
const pagan = (b, m) => { let n = 0; for (const r in b.gente) n += b.gente[r] * (OF[r] ? PAGO[OF[r].pago] : .06); return n * m + (tal("cuentas") ? .5 : 1) * Q.S.P.tropas * PAGOS; };
/* oro que entra solo cada día: el arriendo de los puestos del mercado, los viajeros de la taberna y lo que pagan los vecinos */
const impB = b => { const v = b.or.imp || "auto"; return v === "auto" ? b.et > 1 ? "bajo" : "no" : v; }, IMPV = { no: 0, bajo: .05, alto: .13 };
/* con mucha gente los puestos y la taberna siguen dando más, pero cada vez menos: si no, una ciudad grande se llenaría de oro sola */
const menos = (n, d, k) => Math.min(n, d) + Math.max(0, n - d) * k;
function fijos(b) { const N = pob(b), m = menos(b.ed.mercado || 0, 8, .5); return { puestos: m && b.gente.tendero ? m * (.45 + menos(N, 200, .25) * .014) * (N > 200 ? .4 + .6 * cubre(b.gente.tendero, N / 28) : 1) : 0, viajeros: menos(b.ed.posada || 0, 4, .5) * (1 + (b.rut || []).length * .35), vecinos: N * IMPV[impB(b)] * (PC(b) && PC(b).rige("ferias") ? .66 : 1) }; }
/* cuentas del día. La usan la simulación y la pantalla, para que nunca digan cosas distintas */
function flujo(b) {
  const p = {}; for (const r in b.gente) { if (!OF[r]) continue; const x = da(b, r); for (const k in x) p[k] = (p[k] || 0) + x[k] * Math.min(b.gente[r], puestos(b, r)); }
  let al = p.desp || 0; for (const c in VALE) al += (p[c] || 0) * VALE[c]; const co = comen(b, RACION[racion(b)]), pa = pagan(b, SUELDO[sueldo(b)]), hay = comida(b), net = co - al, fi = fijos(b), en = fi.puestos + fi.viajeros + fi.vecinos;
  return { p, al, co, pa, hay, dias: net <= .005 ? Infinity : hay / net, sin: hay / Math.max(.01, co), en, fi, oro: pa - en > .005 ? b.caja / (pa - en) : Infinity };
}
/* qué empuja la lealtad hacia arriba o hacia abajo, con palabras */
function motivos(b, f) {
  const S = Q.S, l = [], x = (t, v) => { if (v) l.push({ t, v: Math.round(v) }); }, ra = racion(b), su = sueldo(b), v = S.dia - (b.vis || S.dia);
  if (f.hay <= .05) x("No hay nada que comer", -62); else if (f.sin < 4 && f.dias < 6) x("Se está acabando la comida", -14); else x("Hay comida", 10);
  if (f.hay > .05) x(ra === "poca" ? "Ración chica" : ra === "mucha" ? "Comen bien" : "", ra === "poca" ? -13 : ra === "mucha" ? 11 : 0);
  if (b.debe > .12) x(b.debe > .6 ? "No se les paga" : "Se les debe parte del sueldo", -38 * b.debe); else x(su === "bajo" ? "Sueldo bajo" : su === "alto" ? "Buen sueldo" : "Se les paga", su === "bajo" ? -9 : su === "alto" ? 15 : 6);
  if (b.et > 1 || impB(b) === "alto") x(impB(b) === "alto" ? "Impuestos altos" : impB(b) === "no" ? "No pagan impuestos" : "", impB(b) === "alto" ? -13 : impB(b) === "no" ? 5 : 0); const pl = pob(b) - casas(b); if (pl > 0) x("Duermen amontonados", -Math.min(20, 6 + pl * 2)); x("Hay música en la taberna", Math.min(10, (b.gente.musico || 0) * 6)); x("La plaza", b.ed.plaza ? 5 + b.ed.plaza : 0); if (b.mu > 25) x("Las calles están sucias", -Math.round(b.mu / 8)); if (b.fria > S.dia) x("Falta leña", -6); if (NV(b)) x("Hay una casa de salud", NV(b).motivo(b)); x("Alguien cuida a los enfermos", b.gente.curandero ? 4 : 0);
  if (Q.enBase()) x("Estás con ellos", 7); else if (v > 90) x("Hace mucho que no vienes", -Math.min(14, 4 + (v - 90) / 20)); if (b.enf > S.dia) x("Hay enfermos", -10); if (Q.estacion() === 3) x(b.abr === anoB() ? "Tienen mantas" : "Pasan frío", b.abr === anoB() ? 4 : -5); if (b.voc === "libre") x("Votan sus propias reglas", 8); for (const m of b.mod) x(m.t, m.v); return l;
}
const meta = (l, r) => { let v = 56; for (const m of l) v += m.v * (!OF[r] ? 1 : OF[r].pago === 2 && /ueldo|paga/.test(m.t) ? 1.35 : OF[r].pago === 0 && /comida|comer|Ración|Comen/.test(m.t) ? 1.12 : 1); return lim(v, 0, 100); };

/* ---------- el capataz reparte los oficios ---------- */
function mueve(b, a, c, n) { n = Math.min(n, b.gente[a] || 0); if (n < 1) return 0; const l = b.L[a] === undefined ? 60 : b.L[a], y = b.gente[c] || 0; b.L[c] = ((b.L[c] === undefined ? l : b.L[c]) * y + l * n) / (y + n); b.gente[c] = y + n; b.gente[a] -= n; if (!b.gente[a]) { delete b.gente[a]; delete b.L[a]; } return n; }
function reparte(b) {
  const N = pob(b), q = {}, f = flujo(b); let r = N; const pon = (k, n) => { if (b.fijo[k] !== undefined) return 0; n = Math.max(0, Math.min(Math.floor(n), r, puestos(b, k) - (q[k] || 0))); if (n) { q[k] = (q[k] || 0) + n; r -= n; } return n; };
  for (const k in b.fijo) { const n = Math.min(b.fijo[k], puestos(b, k), r); if (n > 0) { q[k] = n; r -= n; } }
  /* primero comer: se eligen los oficios que más alimentan aquí y ahora, hasta cubrir el gasto con holgura */
  const al = k => { const x = da(b, k); return (x.desp || 0) + (x.trigo || 0) * VALE.trigo + (x.pescado || 0) * VALE.pescado; }, me = comen(b, 1) * (f.sin < 12 ? 1.6 : f.sin < 30 ? 1.25 : f.sin < 60 ? .95 : f.hay < reservaC(b, f) * .97 ? b.caja > f.pa * 90 + 400 ? 1.45 : 1.15 : .45); let s = 0; for (const k in q) s += al(k) * q[k];
  const l = ["granjero", "cazador", "pescador", "recolector"].sort((x, y) => al(y) - al(x)); for (const k of l) { const u = al(k); if (u < .03) continue; while (s < me && r > 0 && pon(k, 1)) s += u; }
  for (const k of esp(b)) pon(k, Math.ceil(N * .28)); const ob = b.obra || b.or.obras === "auto"; const po = f.oro < 9 && ingreso(b, f) < f.pa * 1.15; if (ob) pon("albanil", N < 6 || po ? 1 : Math.ceil(N / 10)); pon("cocinero", N > 7 ? Math.max(2, Math.ceil(N / 60)) : 0); if (N > GRAN) { pon("barrendero", Math.ceil(N / 35)); pon("maestro", N / 40); } if (b.ed.universidad) pon("estudioso", po ? 0 : Math.max(2, N / 26)); if (NV(b)) for (const [k, n] of NV(b).pide(b, N, po)) pon(k, n); pon("lenador", 1 + (N > 11 ? 1 : 0)); if (b.et > 1 && N > 11) { let m = Math.ceil(N / 6); for (const k of dinero(b).filter(k => OF[k].g === "oficio")) m -= pon(k, m); }   /* lo que más oro deja va antes que guardias y maestros */ pon("guardia", po ? 0 : N / 14); pon("curandero", N > GRAN ? 4 + (N - GRAN) / 45 : N / 20); pon("musico", N > GRAN ? 4 + (N - GRAN) / 120 : N / 14); pon("tendero", N > 200 ? N / 28 : Math.max(1, Math.min(b.ed.mercado || 0, Math.floor(N / 14)))); pon("carretero", Math.max(f.sin < 20 ? 1 : 0, (b.rut || []).length)); pon("bodeguero", Math.ceil(puestos(b, "bodeguero") * .7)); pon("mozo", (b.rut || []).length * 3); pon("cuidador", raiz.QW && !b.ix && raiz.QW.sala().length ? puestos(b, "cuidador") : 0); pon("vigia", 1); if (N <= GRAN) pon("maestro", N / 22);
  if (po) for (const k of dinero(b)) pon(k, r);
  if ((b.st.trigo || 0) > 6) pon("panadero", Math.min(Math.max(3, N / 40), b.st.trigo / 8)); if ((b.st.hierro || 0) > 6 && (b.st.madera || 0) > 6) pon("herrero", N > GRAN && (b.st.herramientas || 0) + (b.st.armas || 0) > Q.capB(b) * .08 ? 3 : Math.max(2, Math.min(N / 16, b.st.hierro / 4, b.st.madera / 6))); /* si falta madera o hierro para lo próximo que hay que construir, van más */
  const fm = b.et > 0 && !po ? escaso(b, f) : {}; const hart = k => N > GRAN && (b.st[k] || 0) > Q.capB(b) * .1 && !fm[k] ? .3 : 1;   /* si ya hay de sobra, trabajan en otra cosa */ pon("minero", hart("hierro") * Math.ceil(menos(N, GRAN, .6) / (fm.hierro ? 7 : (b.ed.herreria || 0) > 3 ? 8 : 14))); pon("lenador", hart("madera") * Math.ceil(menos(N, GRAN, .6) / (fm.madera ? 6 : 9)));
  const vaya = k => N <= GRAN || (VALE[QUE[k]] ? !repleto(b) : (b.st[QUE[k]] || 0) < Q.capB(b) * .1); for (const k of (repleto(b) ? dinero(b).filter(vaya).concat(["guardia", "maestro", "musico", "tendero", "bodeguero", "mozo", "barrendero", "curandero", "albanil"]) : dinero(b).filter(vaya).concat(["albanil", "guardia"], l))) pon(k, r); if (r) q.libre = r;
  for (const k of Object.keys(b.gente)) { const n = (b.gente[k] || 0) - (q[k] || 0); if (n > 0) mueve(b, k, "_", n); } for (const k in q) { const n = q[k] - (b.gente[k] || 0); if (n > 0) mueve(b, "_", k, n); } delete b.gente._; delete b.L._;
}
const escaso = (b, f) => { const id = (b.want || b.or.obras === "auto") && idea(b, f), pr = id && precio(id), o = {}; for (const k of ["madera", "hierro"]) if (pr && (b.st[k] || 0) < pr[k] * 1.3) o[k] = 1; return o; };
/* oro que dejaría al día vender lo que no se come, y los oficios que más dejan aquí */
const vale1 = (b, r) => { const x = da(b, r); let v = 0; for (const k in x) if (k !== "desp") v += x[k] * B[k].base; return v; };
const ingreso = (b, f) => { let v = 0; for (const k in f.p) if (k !== "desp" && !VALE[k]) v += f.p[k] * B[k].base; if (f.sin > 18) v += Math.max(0, f.al - f.co) * 5; return v * (b.gente.tendero ? .9 : .7) + (f.en || 0); };
/* en una ciudad grande importa cuánto hay guardado: de lo que ya sobra se hace menos */
const QUE = { salinero: "sal", tejedor: "telas", vinatero: "vino", minero: "hierro", lenador: "madera", granjero: "trigo", pescador: "pescado", herrero: "herramientas" };
/* los graneros ya no dan más: nadie más va al campo ni a pescar por hacer algo */
const repleto = b => pob(b) > GRAN && Q.comB(b) > Q.granB(b) * .92;
const dinero = b => { const gr = pob(b) > GRAN, c = Q.capB(b) * .07, v = r => vale1(b, r) * (gr && !VALE[QUE[r]] ? lim(1.35 - (b.st[QUE[r]] || 0) / c, .05, 1) : gr ? (repleto(b) ? .02 : .6) : 1), l = ["salinero", "tejedor", "vinatero", "minero", "lenador", "granjero", "pescador"], o = {}; for (const r of l) o[r] = v(r); return l.sort((x, y) => o[y] - o[x]); };
/* sacar gente: primero los que no tienen oficio, después los menos leales */
function quita(b, n, r) { let x = 0; while (x < n && pob(b) > 0) { const k = r && b.gente[r] ? r : b.gente.libre ? "libre" : Object.keys(b.gente).sort((a, c) => (b.L[a] || 0) - (b.L[c] || 0))[0]; b.gente[k]--; if (!b.gente[k]) { delete b.gente[k]; delete b.L[k]; } x++; } return x; }
function suma(b, n) { b.L.libre = ((b.L.libre === undefined ? 62 : b.L.libre) * (b.gente.libre || 0) + 62 * n) / ((b.gente.libre || 0) + n); b.gente.libre = (b.gente.libre || 0) + n; reparte(b); }

/* ---------- obras ---------- */
/* desde el sexto nivel cada uno cuesta solo un poco más que el anterior. Las casas de piedra, desde el 21, también */
const sube = (g, n, d, h) => Math.pow(g, Math.min(n, d)) * Math.pow(h, Math.max(0, n - d));
const precio = e => { const n = b0().ed[e] || 0, E = ED[e], c = e === "casa", ba = PC(b0()) ? PC(b0()).obra().c : 1; return { oro: Math.round(ba * E.costo * (c ? sube(1.2, n, 20, 1.04) : sube(1.55, n, 5, 1.23))), madera: Math.round(E.m * (c ? sube(1.12, n, 20, 1.03) : sube(1.35, n, 5, 1.1))), hierro: Math.round(E.h * sube(1.35, n, 5, 1.1)), w: Math.round(E.w * (c ? sube(1.08, n, 20, 1.03) : sube(1.3, n, 5, 1.1))) }; };
/* devuelve por qué no se puede, o "" */
function noObra(e) { const b = b0(), E = ED[e], c = precio(e); return b.ix && (e === "sala" || E.rey || E.cie) ? "Solo en tu base principal" : E.cie && !(NV(b) && NV(b).abierto(e)) ? "Todavía nadie sabe hacerlo" : E.rey && Q.S.P.reino == null ? "Se abre al fundar tu reino" : (b.ed[e] || 0) >= tope(b, e) ? !b.ix && (b.ed[e] || 0) < ED[e].max ? "Más niveles cuando fundes tu reino" : "Al máximo" : E.et > b.et ? "Se abre al ser " + D.ETAPAS[E.et].n : !hayZona(b, E.zona) ? E.zona === "costa" ? "Necesita mar cerca" : "Necesita agua cerca" : b.obra ? "Ya hay una obra en marcha" : b.caja < c.oro ? "Faltan " + Math.ceil(c.oro - b.caja) + " de oro en la caja" : (b.st.madera || 0) < c.madera ? "Faltan " + Math.ceil(c.madera - (b.st.madera || 0)) + " de madera" : (b.st.hierro || 0) < c.hierro ? "Faltan " + Math.ceil(c.hierro - (b.st.hierro || 0)) + " de hierro" : ""; }
function obra(e, auto) { const b = b0(), no = noObra(e), c = precio(e); if (no) return { ok: 0, m: no + "." }; b.caja -= c.oro; apunta(b, "obras", c.oro); for (const k of ["madera", "hierro"]) if (c[k]) { b.st[k] -= c[k]; if (b.st[k] < .01) delete b.st[k]; } b.obra = { e, w: c.w, f: c.w }; if (b.want === e) b.want = ""; reparte(b); anota(b, (auto ? "El capataz empieza: " : "Empieza la obra: ") + ED[e].n.toLowerCase() + "."); return { ok: 1, m: "Empieza la obra: " + ED[e].n.toLowerCase() + "." }; }
const manos = b => Math.max(.4, (b.gente.albanil || 0) * rinde(b, "albanil")) * (PC(b) ? PC(b).obra().v : 1);
/* todos los puestos de trabajo que hay */
const todos = b => { let n = 0; for (const r in OF) n += puestos(b, r); return n; };
/* lo próximo que haría el capataz */
function idea(b, f) {
  if (b.want) return b.want; const n = b.ed, N = pob(b), sg = D.ETAPAS[b.et + 1], ok = e => !(b.ix && e === "sala") && !(ED[e].rey && (b.ix || b.caja < precio(e).oro * 2.5 + 600)) && !(ED[e].cie && (b.ix || b.caja < precio(e).oro * 1.8 + 400)) && (n[e] || 0) < tope(b, e) && ED[e].et <= b.et && hayZona(b, ED[e].zona), l = [];
  const co = [["granjero", "granja"], ["cazador", "caza"], ["pescador", "muelle"]].filter(x => ok(x[1])).sort((x, y) => { const v = r => { const d = da(b, r); return (d.desp || 0) + (d.trigo || 0) * .7 / SIEMBRA[Q.estacion()] + (d.pescado || 0); }; return v(y[0]) - v(x[0]); })[0];
  if (co && (N + 4 > techo(b) || f.al < f.co * 1.1 && puestos(b, co[0]) <= (b.gente[co[0]] || 0))) l.push(co[1]); if (b.ix && sg && N > sg.pop * .6) for (const e in sg.ed) if ((n[e] || 0) < sg.ed[e]) l.push(e); const pp = N > 7 && ingreso(b, f) < f.pa * 1.2 && dinero(b).map(r => OF[r].ed).find(e => ok(e) && (n[e] || 0) < 1 + b.et); if (pp) l.push(pp); if (N > GRAN) for (const [e, si] of [["cocina", puestos(b, "cocinero") < N / 60], ["plaza", puestos(b, "barrendero") < N / 35], ["botica", puestos(b, "curandero") < 4 + (N - GRAN) / 45], ["escuela", puestos(b, "maestro") < N / 40]]) if (si) l.push(e); if (casas(b) - N < (N > GRAN ? 8 : 2) && (N <= GRAN || todos(b) > N * 1.04)) l.push("casa"); if (Q.usoB(b) > Q.capB(b) * .8) l.push("almacen"); if (b.et > 1 && Q.granB(b) && Q.comB(b) > Q.granB(b) * .75 && f.hay < diasG(b) * f.co * .9) l.push("granero");
  if (b.esp) for (const e of (b.esp === "fuerte" ? ["cuartel", "torre", "muralla"] : esp(b).map(r => OF[r].ed))) if ((n[e] || 0) < Math.max(1, b.et)) l.push(e);
  if (b.et > 1 && !n.establo) l.push("establo"); if (sg) for (const e in sg.ed) if ((n[e] || 0) < sg.ed[e]) l.push(e); if (N > 8 && !n.granja) l.push("granja"); if (!n.cocina) l.push("cocina");
  if (N > GRAN) { const v = e => (n[e] || 0) / tope(b, e); return l.find(ok) || Object.keys(ED).filter(e => ok(e) && !(e === "casa" && casas(b) - N > 40 || e === "almacen" && lleno(b) < .4 || e === "granero" && f.hay > Q.granB(b) * .7 && 0 || b.ix && e === "granero" && f.sin > 90)).sort((x, y) => v(x) - v(y))[0] || ""; }   /* en una ciudad grande, lo que va más atrás */
  for (const e in ED) if (ED[e].cie && !n[e]) l.push(e);   /* lo nuevo, en cuanto la caja lo permite */
  if (b.et > 1) for (const e of ["taller", "mina"].sort((x, y) => (n[x] || 0) - (n[y] || 0))) if ((n[e] || 0) < b.et * 2) l.push(e); for (const e of ["taller", "mina", "botica", "telar", "vina", "salina", "establo", "torre", "molino", "plaza", "herreria", "casa"]) if ((n[e] || 0) < 1 + (b.et > 2 ? 1 : 0)) l.push(e); for (const e of Object.keys(ED).filter(e => !["taller", "mina", "granero"].includes(e)).concat(["mina", "taller", "granero"])) if (!(e === "casa" && casas(b) - N > 12 || e === "almacen" && lleno(b) < .4)) l.push(e); return l.find(ok) || "";
}

/* ---------- cuentas: qué entra y qué sale de la caja. Se guardan los últimos tres meses ---------- */
const apunta = (b, k, n) => { if (n > 0) { const c = b.cu || (b.cu = { d: Q.S.dia, m: {} }); c.m[k] = (c.m[k] || 0) + n; } };
function mes(b) { if (Q.S.tuto === 1) return; const c = b.cu || (b.cu = { d: Q.S.dia, m: {} }); if (Q.S.dia - c.d < 30) return; (b.cuM = b.cuM || []).push(c.m); if (b.cuM.length > 3) b.cuM.shift(); b.cu = { d: Q.S.dia, m: {} }; }
const ENTRA = { rutas: "Rutas comerciales", ventas: "Ventas en la base", mayor: "Lo que sobraba en el almacén", compradores: "Compradores que llegan", puestos: "Arriendo del mercado", viajeros: "Viajeros en la taberna", vecinos: "Impuesto a los vecinos", museo: "Visitas al museo", bases: "Lo que mandan tus otras bases", ayuda: "Ayuda de la base principal" }, SALE = { sueldos: "Sueldos", compras: "Comida y materiales", guardias: "Guardias de las rutas", obras: "Obras, rutas y bases nuevas", apoyo: "Ayuda a tus otras bases", envio: "Lo que manda a la base principal" };
function cuentas(b) { const l = b.cuM || [], n = l.length, t = k => l.reduce((a, m) => a + (m[k] || 0), 0) / Math.max(1, n), x = o => Object.keys(o).map(k => ({ k, n: o[k], v: t(k) })).filter(x => x.v >= .5), e = x(ENTRA), s = x(SALE), en = e.reduce((a, x) => a + x.v, 0), sa = s.reduce((a, x) => a + (x.k === "obras" || x.k === "envio" ? 0 : x.v), 0); return { n, e, s, en, sa, sola: n > 0 && en >= sa && (b.debe || 0) < .12 }; }

/* ---------- el día ---------- */
function defensa(b) { const P = Q.S.P; return (P.tropas * (tal("general") ? 1.3 : 1) + (b.gente.guardia || 0) * 1.3 + pob(b) * .3) * (1 + .4 * (b.ed.muralla || 0)) * (PC(b) ? 1 + PC(b).def() : 1) * (NV(b) ? NV(b).defensa() : 1) * (b.voc === "armas" ? 1.2 : 1) * (b.esp === "fuerte" ? 1.6 : 1) + 2; }
function dia() {
  const S = Q.S, P = S.P, b = P.base; if (!b) return; if (!b.gente) completa(b); const e = b.ed, N0 = pob(b); if (Q.enBase()) b.vis = S.dia; if (S.dia % 10 === 0) tierra(b); b.mod = b.mod.filter(m => m.h > S.dia); mes(b);
  for (const k in b.sat = b.sat || {}) if ((b.sat[k] *= .965) < .1) delete b.sat[k];   /* vender mucho de lo mismo baja su precio */
  const f = flujo(b), mete = (k, q) => { q = Math.min(q, Q.cabeB(b, k)); if (q > 0) b.st[k] = (b.st[k] || 0) + q; };
  for (const k in f.p) if (k === "desp") b.desp = Math.min(40 + 60 * (e.granero || 0) + 20 * b.et, b.desp + f.p.desp); else mete(k, f.p[k]);
  if (f.p.desp && b.gente.cazador && R() < .006 * b.gente.cazador) { const i = S.fauna.findIndex(a => (a.t === "ciervo" || a.t === "jabali" || a.t === "conejo") && Q.dist(a, b) < 13); if (i >= 0) S.fauna.splice(i, 1); }
  if (b.gente.panadero && b.st.trigo > .3) { const q = Math.min(b.st.trigo, b.gente.panadero * 1.3 * rinde(b, "panadero")); b.st.trigo -= q; mete("pan", q * 1.05); }
  /* en automático, la herrería no gasta el hierro que espera la próxima obra */
  const esc = b.gente.herrero && (b.or.fragua || "auto") === "auto" ? escaso(b, f) : {}; if (b.gente.herrero && b.st.hierro > .6 && b.st.madera > .6 && !esc.hierro && !esc.madera) { const q = Math.min(b.st.hierro / .55, b.st.madera / .5, b.gente.herrero * .16 * rinde(b, "herrero") * mejor(e.herreria)), a = b.or.fragua === "armas" || b.or.fragua === "auto" && (b.st.armas || 0) < Math.max(4, Q.maxTropas() - P.tropas) ? "armas" : "herramientas"; b.st.hierro -= q * .55 * (NV(b) ? NV(b).hierro(b) : 1); b.st.madera -= q * .5; mete(a, q); }
  if (NV(b)) NV(b).diaB(b, mete, escaso(b, f));
  /* comer: primero la despensa, después lo que menos vale */
  let c = f.co; const usa = Math.min(c, b.desp); b.desp -= usa; c -= usa; for (const k of ["trigo", "pescado", "pan"]) { const q = Math.min(c / VALE[k], b.st[k] || 0); if (q > 0) { b.st[k] -= q; c -= q * VALE[k]; } }
  guardaMas(b, f); const pu = [.005, .001, .0004, .0002][Math.min(3, e.granero || 0)] * (sirve(b, "sal", .05) ? .4 : 1) * (puestos(b, "bodeguero") ? 1.5 - .7 * bodega(b) : 1); b.desp *= 1 - pu * 2; for (const k in VALE) if (b.st[k]) b.st[k] *= 1 - pu; for (const k in b.st) if (!(b.st[k] > .01)) delete b.st[k];
  b.hambre = c > f.co * .2 ? (b.hambre || 0) + 1 : 0;
  b.caja += f.en; for (const k in f.fi) apunta(b, k, f.fi[k]);
  const im = f.pa > .01 ? lim(1 - b.caja / f.pa, 0, 1) : 0; b.debe = (b.debe || 0) * .85 + im * .15; apunta(b, "sueldos", Math.min(b.caja, f.pa)); b.caja = Math.max(0, b.caja - f.pa);   /* debe: qué parte del sueldo quedó sin pagar últimamente */
  /* lealtad */
  const mo = motivos(b, f); for (const r in b.gente) { const m = meta(mo, r), a = b.L[r] === undefined ? 60 : b.L[r]; b.L[r] = a + (m - a) * (m < a ? .06 : .04); }
  if (P.tropas) { const m = meta(mo, "herrero"), a = b.L.soldado === undefined ? 60 : b.L.soldado; b.L.soldado = a + (m - a) * .05; if (b.L.soldado < 22 && R() < .12) { P.tropas--; anota(b, "Un soldado deserta."); } } else delete b.L.soldado;
  for (const r of Object.keys(b.gente)) if (b.L[r] < 24 && R() < (24 - b.L[r]) * .012 + b.gente[r] * .01) { const n = quita(b, b.gente[r] > 8 ? ent(1, 3) + Math.floor(b.gente[r] / 60) : 1, r); anota(b, (n > 1 ? n + " personas se van" : "Se va " + (OF[r] ? "un " + OF[r].n.toLowerCase() : "alguien")) + (b.hambre ? ". Tenían hambre." : b.debe > .3 ? ". Nadie les pagaba." : ". Ya no creían en este lugar."), 1); fuera(b, n); }
  const le = lealtad(b); if (le < 38 && !b.gente.guardia && R() < .03 && (b.caja > 8 || Q.cargaT(b.st) > 8)) { if (b.caja > 8) { const g = Math.ceil(b.caja * .12); b.caja -= g; anota(b, "Desaparecen " + g + " de oro de la caja."); } else for (const k in b.st) b.st[k] *= .92; }
  if (le < 19 && pob(b) >= 8 && !(b.reb > S.dia) && !S.pend.some(p => p.id === "bRebelion")) { b.reb = S.dia + 45; evento("bRebelion", {}); }
  if (!pob(b) && N0) { Q.cron(b.n + " se queda sin nadie. El fuego se apaga solo.", "tu"); anota(b, "No queda nadie.", 1); }
  aprovecha(b, le); if (N0 > GRAN && !S.tuto) ciudad(b, N0);
  /* obra */
  if (b.obra && pob(b)) { b.obra.f -= manos(b); if (b.obra.f <= 0) { const k = b.obra.e; b.ed[k] = (b.ed[k] || 0) + 1; b.obra = null; b.fin = S.dia; anota(b, "Terminan: " + ED[k].n.toLowerCase() + (b.ed[k] > 1 ? ", nivel " + b.ed[k] : "") + ".", 1); Q.S.sucio = true; reparte(b); } }
  const id = b.or.obras === "auto" || b.want ? idea(b, f) : "", pr = id && precio(id), col = f.pa * (ingreso(b, f) < f.pa && f.oro > 3 ? 4 : 10);
  if (id && !b.obra && pob(b) && !noObra(id) && (b.want || !(b.res && (b.res.madera && pr.madera || b.res.hierro && pr.hierro)) && b.caja - pr.oro >= Math.max(col, +b.or.caja || 0) && S.dia - (b.fin || 0) > (pob(b) > GRAN ? 4 : 7 + b.et * 3))) obra(id, !b.want);   /* el capataz va sin apuro: lo que pides tú parte de inmediato */
  vende(b, f, id && !b.obra ? pr : null, col); if (S.dia % 3 === 1) compra(b, f, pr);
  salida(b, f); if (raiz.QRU) raiz.QRU.dia(b, f);
  if (b.gente.carretero && f.sin < 10 && S.dia % 6 === 0) compraComida(b, f);
  if (S.dia % 5 === 0 || !b.gente.granjero && f.sin < 8) reparte(b);
  llegan(b, f, le); tropas(b, f); etapa(b, f); avisos(b, f); mandaPedir(b, f); bandidos(b);
  if (e.posada && !b.ix && R() < .02 * e.posada) Q.aviso("Rumor en tu taberna: " + Q.rumor(true).m);
}
/* lo que pide una ciudad: leña todos los días y calles limpias. Sin barrenderos se junta mugre (b.mu, de 0 a 100) y vienen enfermedades */
function ciudad(b, N) {
  const S = Q.S, q = (N - GRAN) * .012 * (Q.estacion() === 3 ? 1.8 : 1), h = Math.min(q, b.st.madera || 0); if (h > 0) gasta(b, "madera", h); if (h < q * .5) b.fria = S.dia + 5;
  /* y en el mercado de la ciudad se gasta de todo */
  let hay = 0; for (const [k, v] of [["telas", .004], ["vino", .005], ["sal", .002]]) if ((b.st[k] || 0) > N * .1 && !(b.res && b.res[k])) { gasta(b, k, (N - GRAN) * v); hay++; } if (hay > 1 && S.dia % 20 === 3) mod(b, "En el mercado hay de todo", 5, 22);
  const m = 100 * (1 - limpia(b)) * Math.min(1, (N - GRAN) / 200); b.mu = (b.mu || 0) + (m - (b.mu || 0)) * .03;
  if (S.dia % 15 === 7 && b.mu > 30 && !(b.enf > S.dia) && R() < (b.mu - 25) / 220 * (1 - .5 * cubre(b.gente.curandero, N / 50)) * (PC(b) ? PC(b).sana() : 1) * (NV(b) ? NV(b).sana(b) : 1)) { b.enf = S.dia + ent(8, 16); anota(b, "Las calles sucias enferman a la gente. Hacen falta barrenderos: caben más si mejoras la plaza.", 1); }
}
/* reserva de comida (pedido de Nicolás, 0.55.0): en automático el capataz junta de a poco para unos 950 días, mientras el oro alcance; si la caja baja mucho, vuelve a vender. b.rg: los días que hoy no se venden.
   Nunca pide más de lo que cabe en los graneros y un tercio del almacén: para llegar a 950 días hay que mejorar el granero */
const RESERVA = 950, diasG = b => { const v = b.or.reserva; return v && v !== "auto" ? +v : b.rg || 30; };
const topeR = b => b.ix ? 120 : RESERVA;   /* las otras bases guardan menos: lo demás se lo mandan a la principal */
function guardaMas(b, f) { if (Q.S.tuto || b.et < 2) return; const r = b.rg || 30; b.rg = f.pa < .01 ? r : b.caja > f.pa * 45 + 200 ? Math.min(topeR(b), r + (b.caja > f.pa * 90 + 400 ? 6 : 2)) : b.caja < f.pa * 18 ? Math.max(30, r - 8) : r; }
const reservaC = (b, f) => { const c = Q.comB(b), v = c > 1 ? (f.hay - (b.desp || 0)) / c : .9; return Math.max(f.co * 30, Math.min(diasG(b) * f.co, (b.desp || 0) + (Q.granB(b) * .98 + Q.capB(b) * (pob(b) > GRAN ? .12 : .33)) * v)); };
/* lo que nunca se vende: la próxima obra, los soldados, las mantas y un poco de todo */
const reserva = (b, f, pr, ap) => ({ madera: ap * Math.max(16, pr ? pr.madera * 1.2 : 0), hierro: ap * Math.max(6, pr ? pr.hierro * 1.2 : 0), armas: ap && b.or.tropas === "auto" && b.ed.cuartel ? 6 : 0, herramientas: ap * Math.ceil(pob(b) / 12), telas: ap * (Q.estacion() > 1 && b.abr !== anoB() ? Math.ceil(pob(b) / 6) : 0), medicina: ap * 2, vino: ap * Math.ceil(pob(b) / 8), sal: ap });
/* lo que puede salir en una carreta sin que nadie lo eche de menos */
function sobra(b, f, dar) { const id = (b.want || b.or.obras === "auto") && !b.obra && idea(b, f), gu = reserva(b, f, id ? precio(id) : null, 1), o = {}; if (b.or.venta === "no" && !dar) return o; let co = f.hay - reservaC(b, f); for (const k of ["trigo", "pescado", "pan"].concat(Object.keys(b.st).filter(k => !VALE[k]))) { if (b.res && b.res[k]) continue; let n = (b.st[k] || 0) - (gu[k] || 0); if (VALE[k]) { n = Math.min(n, co / VALE[k]); if (n > 0) co -= n * VALE[k]; } if (n >= 1) o[k] = n; } return o; }
/* vender lo que sobra. En automático, solo lo necesario para sueldos y para la próxima obra */
function vende(b, f, pr, col) {
  if (b.or.venta === "no") return; const te = b.gente.tendero || 0, ru = (b.rut || []).length, si = b.or.venta === "todo" && (!ru || Q.usoB(b) > Q.capB(b) * .6), falta = Math.max(f.pa * 18, pr ? pr.oro + col : 0) - b.caja; if (!si && falta <= 0) return; let q = 1.2 + pob(b) * .16 + te * 6, g = 0; const v = te ? .9 : .7;
  /* si la caja está por vaciarse, se vende hasta la reserva */
  const gu = reserva(b, f, pr, b.caja < f.pa * 7 ? 0 : 1);
  const l = ["relojes", "lentes", "libros", "vidrio", "vino", "telas", "sal", "medicina", "joyas", "herramientas", "armas", "madera", "hierro", "pan", "pescado", "trigo"]; if (ru) l.reverse();   /* lo más caro se guarda para las rutas */
  for (const k of l) { if (b.res && b.res[k]) continue; let n = (b.st[k] || 0) - (gu[k] || 0); if (VALE[k]) n = Math.min(n, (f.hay - (b.caja < f.pa * 7 ? f.co * 22 : reservaC(b, f))) / VALE[k]); n = Math.min(n, q); if (n < .05) continue; b.st[k] -= n; q -= n; g += n * B[k].base * v * lim(1 - (b.sat[k] || 0) / 45, .3, 1); b.sat[k] = (b.sat[k] || 0) + n; if (q <= .01 || !si && g > falta) break; }
  if (g) { b.caja += g; b.gan = (b.gan || 0) + g; apunta(b, "ventas", g); }
}
/* cuando el almacén pasa del 55%, cada tres días un pueblo cercano se lleva por mayor lo que sobra (pedido de Nicolás, 0.52.0: se le llenaba de trigo, pan y pescado).
   Paga poco, con el oro que tenga, y a quien pasa hambre le llega comida. Siempre queda la reserva de comida (reservaC) y lo que nadie toca. Con "Nunca" no se vende */
const LLENO = .55, lleno = b => Q.usoB(b) / Q.capB(b);
function salida(b, f) {
  const S = Q.S; if (S.tuto === 1 || S.dia % 3 || b.or.venta === "no" || !pob(b)) return; const T0 = Q.usoB(b), cap = Q.capB(b), u = T0 / cap, so = sobra(b, f), ex = Object.keys(so).reduce((a, k) => a + (VALE[k] ? so[k] : 0), 0), ya = f.hay >= reservaC(b, f) && (b.or.reserva && b.or.reserva !== "auto" || b.rg >= topeR(b)) && ex > 20; const de = pob(b) > GRAN ? Math.max(0, Q.comB(b) - Q.granB(b)) : 0;   /* comida que ya no cabe en los graneros */ if (u < LLENO && !ya && !de) return; let q = u < LLENO ? Math.min(ex, 20 + pob(b) * .6) : Math.max(ya ? Math.min(ex, 20 + pob(b) * .6) : 0, Math.min(T0 - cap * LLENO * .9, cap * .16) * (u > .8 ? 1 : .5)); q = Math.max(q, de * .2);
  const de0 = pob(b) > GRAN && !de, l = Object.keys(so).filter(k => so[k] >= 4 && (VALE[k] || u > (pob(b) > GRAN ? .5 : .7))).sort((x, y) => so[y] * (VALE[y] && !de0 ? 2 : 1) - so[x] * (VALE[x] && !de0 ? 2 : 1)); if (!l.length) return;
  const ps = S.pueblos.filter(s => !s.ruina && s.oro > 25 && !Q.vetado(s.k) && Q.dist(s, b) < 45 && !(raiz.QGU && raiz.QGU.fase(s) === "durante")); if (!ps.length) return; let g = 0, n = 0, s1 = null, k1 = "";
  const gr = pob(b) > GRAN; for (const k of l.slice(0, gr ? 6 : 3)) for (const s of ps.slice().sort((x, y) => (y.hambre || 0) * 60 + Q.precio(y, k) / B[k].base * 9 - Q.dist(y, b) * .2 - ((x.hambre || 0) * 60 + Q.precio(x, k) / B[k].base * 9 - Q.dist(x, b) * .2)).slice(0, gr ? 4 : 1)) { const p = Math.min(Q.precio(s, k), B[k].base) * MAYOR, c = Math.floor(Math.min(q, so[k], s.oro * .5 / p)); if (c < 1) continue; so[k] -= c; const o = c * p; gasta(b, k, c); s.st[k] = (s.st[k] || 0) + c; s.oro -= o; g += o; n += c; q -= c; if (!s1) { s1 = s; k1 = k; } if (q < 1) break; }
  if (!n) return; b.caja += g; apunta(b, "mayor", g); if (S.dia - (b.mayD || -99) > 20) { b.mayD = S.dia; anota(b, (u < LLENO ? "Ya hay comida guardada de sobra. Gente de " : "El almacén se estaba llenando. Gente de ") + s1.n + " se lleva " + bn(k1) + " por mayor."); }
}
const MAYOR = .22;
/* con oro en la caja, el capataz compra en los pueblos cercanos lo que falta (pedido de Nicolás, 0.55.0): madera y hierro para la próxima obra y un poco de reserva, y lo demás que pide.
   Nunca toca los sueldos y gasta como mucho una parte de la caja cada vez */
const compraB = b => (b.or.compra || "auto") !== "no";
function falta(b, f, pr) {
  const l = [], x = (k, n, u) => { if (n >= 1) l.push({ k, n: Math.ceil(n), u }); }; for (const k of ["madera", "hierro"]) { const q = pr ? pr[k] : 0, hay = b.st[k] || 0; if (hay < q) x(k, q - hay, 1); else x(k, Math.max(q, Math.max(pob(b) > GRAN ? pob(b) * .12 : 0, b.et * (k === "madera" ? 25 : b.caja > 3000 ? 35 : 12))) - hay, 0); }
  for (const p of pedidos(b, f)) if (p.b !== "oro" && p.b !== "comida" && p.b !== "madera" && p.b !== "hierro") x(p.b, p.n, 0); return l;
}
function compra(b, f, pr) {
  if (Q.S.tuto || !compraB(b) || !pob(b)) return; const S = Q.S, ps = S.pueblos.filter(s => !s.ruina && !Q.vetado(s.k) && !(S.reinos[s.k].exp > S.dia) && Q.dist(s, b) < 40 && !(raiz.QGU && raiz.QGU.fase(s) === "durante")); let li = Math.max(0, b.caja) * .3, g = 0;
  for (const { k, n, u } of falta(b, f, pr)) {
    const s = ps.filter(s => (s.st[k] || 0) > 6).sort((x, y) => Q.precio(x, k) * (1 + Q.dist(x, b) / 80) - Q.precio(y, k) * (1 + Q.dist(y, b) / 80))[0]; if (!s) continue; const p = Q.precio(s, k) * (S.reinos[s.k].yo ? 1 : 1.2);
    const q = Math.floor(Math.min(n, (6 + 5 * b.et) * (1 + pob(b) / 250), s.st[k] - 4, Q.cabeB(b, k), Math.min(li, b.caja - f.pa * (u ? 9 : 25) - (u || !pr ? 0 : pr.oro)) / p)); if (q < 1) continue;
    const c = q * p; s.st[k] -= q; s.oro += c; b.caja -= c; li -= c; g += c; b.st[k] = (b.st[k] || 0) + q; const m = b.cpD || (b.cpD = {}); if (S.dia - (m[k] || -99) > 15) { m[k] = S.dia; anota(b, "El capataz compra " + q + " de " + bn(k) + " en " + s.n + "."); }
  }
  if (g) apunta(b, "compras", g);
}
function compraComida(b, f) { const s = Q.S.pueblos.filter(s => !s.ruina && !Q.vetado(s.k)).sort((x, y) => Q.dist(x, b) - Q.dist(y, b))[0]; if (!s) return; const k = ["trigo", "pescado", "pan"].filter(k => s.st[k] > 6).sort((x, y) => Q.precio(s, x) / VALE[x] - Q.precio(s, y) / VALE[y])[0]; if (!k) return; const p = Q.precio(s, k) * 1.15, n = Math.min(14, s.st[k] - 4, (b.caja - f.pa * 5) / p, Q.cabeB(b, k)); if (n < 1) return; s.st[k] -= n; s.oro += n * p; b.caja -= n * p; apunta(b, "compras", n * p); b.st[k] = (b.st[k] || 0) + n; anota(b, "El carretero trae " + Math.round(n) + " de " + bn(k) + " desde " + s.n + "."); }
function llegan(b, f, le) {
  const S = Q.S, o = b.or.puertas; if (o === "cerradas" || b.enf > S.dia) return; const N = pob(b), hu = casas(b) - N; if (hu < 1 && o !== "abiertas" || hu < -6) return; if (o === "auto" && (f.sin < 6 && f.dias < 25 || N > 7 && (f.oro < 30 && ingreso(b, f) < f.pa * .95 || le < 46 || N >= techo(b) * (N > GRAN && f.sin > 400 ? 1.12 : 1) || (b.gente.libre || 0) > Math.max(1, N * .03)))) return;
  const gr = N > GRAN; if (R() > Math.min(.9, .065 + N * .004) * lim((le - 38) / 30, 0, 1.5) * (f.sin < 6 ? .3 : 1) * (o === "abiertas" ? 1.6 : 1) * (PC(b) && PC(b).rige("puertas") ? 1.5 : 1) * (NV(b) ? NV(b).crece(b) : 1) * (S.dia - b.dia < 60 ? 1.4 : 1)) return; const s = S.pueblos.filter(s => !s.ruina && s.pop > 30 && !(s.mio && Q.S.reinos[s.k].yo && s.pop < s.pop0) /* tus bases no vacían a tus pueblos */ && Q.dist(s, b) < 30).sort((x, y) => y.ira + y.hambre * 90 - Q.dist(y, b) - (x.ira + x.hambre * 90 - Q.dist(x, b)))[0], n = Math.min(Math.max(1, hu), 1 + (R() < .3 ? 1 : 0) + (N > 25 ? ent(0, 2) : 0) + (gr ? ent(0, Math.floor(N / 250)) : 0));
  /* en una ciudad la mayoría nace ahí o viene de lejos: los pueblos vecinos no se vacían */
  if (gr) { if (s && s.pop > 120 && R() < .3) s.pop -= n; suma(b, n); b.lleg = (b.lleg || 0) + n; b.lle = (b.lle || 0) + n; if (S.dia - (b.lleD || 0) > 24) { anota(b, "Este último mes la ciudad creció en " + b.lle + (b.lle > 1 ? " personas" : " persona") + ", entre los que nacieron y los que llegaron."); b.lleD = S.dia; b.lle = 0; } return; }
  if (s) s.pop -= n; suma(b, n); b.lleg = (b.lleg || 0) + n; anota(b, (n > 1 ? "Llegan " + n + " personas" : "Llega una persona") + (s ? " desde " + s.n : "") + "."); 
}
function fuera(b, n) { const s = Q.S.pueblos.filter(s => !s.ruina).sort((x, y) => Q.dist(x, b) - Q.dist(y, b))[0]; if (s) s.pop += n; }
function tropas(b, f) { const P = Q.S.P; if (b.or.tropas !== "auto" || !b.ed.cuartel || Q.S.dia % 8 || !sirve(b, "armas", 1) || P.tropas >= Math.min(Q.maxTropas(), pob(b) * .3) || f.sin < 12 || b.caja < f.pa * 20 || pob(b) < 14) return; b.st.armas--; if (b.st.armas < .01) delete b.st.armas; quita(b, 1); P.tropas++; anota(b, "Un vecino se hace soldado."); }
const reqEtapa = b => { const g = D.ETAPAS[b.et + 1]; if (!g) return []; const f = flujo(b), r = (t, a, z, d) => ({ t, a: Math.max(0, Math.min(a, z)), z, ok: a >= z, d }), l = [r("Tener " + g.pop + " habitantes", pob(b), g.pop, "Llegan solos si hay casas, comida y lealtad"), r("Comida para " + g.dias + " días sin trabajar", Math.floor(f.sin), g.dias, "Guarda más de lo que comen")]; for (const e in g.ed) l.push(r(ED[e].n + (g.ed[e] > 1 ? " nivel " + g.ed[e] : ""), b.ed[e] || 0, g.ed[e], "Constrúyelo en Obras")); return l; };
function etapa(b, f) { const l = reqEtapa(b); if (!l.length || !l.every(x => x.ok)) return; b.et++; const g = D.ETAPAS[b.et]; Q.cron(b.n + " ya es " + (b.et === 2 ? "un pueblo" : "una " + g.n.toLowerCase()) + ".", "tu"); anota(b, "Desde hoy, " + b.n + " es " + (b.et === 2 ? "un pueblo" : "una " + g.n.toLowerCase()) + "."); animo(b, 12); Q.S.sucio = true; evento("bEtapa", { e: b.et }); }
/* avisos con tiempo para volver */
function avisos(b, f) {
  const S = Q.S, P = S.P; if (!pob(b) || b.ix) return; const d = f.dias, n = d < 2 ? 3 : d < 5 ? 2 : d < 10 ? 1 : 0, a = b.av || (b.av = { c: 0, o: 0 }), l = !Q.enBase() && !P.r ? Q.viaje(-2) : null;
  if (n > a.c) Q.aviso(n === 3 ? (f.hay < .1 ? "¡En " + b.n + " no queda comida!" : "¡En " + b.n + " la comida se acaba mañana!") : "En " + b.n + " la comida durará " + Math.max(1, Math.floor(d)) + " días" + (l ? ". Estás a " + l.dias + " de viaje." : ".")); a.c = d > 14 ? 0 : Math.max(a.c, n);
  const o = f.oro < 1 ? 2 : f.oro < 6 ? 1 : 0; if (o > a.o) Q.aviso(o === 2 ? "En " + b.n + " no queda oro para pagar." : "En " + b.n + " el oro para pagar durará " + Math.max(1, Math.floor(f.oro)) + " días."); a.o = f.oro > 9 ? 0 : Math.max(a.o, o);
}
/* de vez en cuando manda a decir qué falta. La comida y el oro ya tienen su propio aviso */
function mandaPedir(b, f) { const S = Q.S; if (b.ix || Q.enBase() || S.dia < (b.pid || 0) || S.dia % 3) return; const l = pedidos(b, f).filter(p => p.u > 0 && p.b !== "comida" && p.b !== "oro").slice(0, 2); if (!l.length) return; b.pid = S.dia + 20; const t = "Tu capataz pide " + l.map(p => p.n + " de " + nomP(p.b)).join(" y ") + " " + (/^hay/.test(l[0].por) ? "porque " : "") + l[0].por + "."; anota(b, t, 1); }
function bandidos(b) {
  const S = Q.S, P = S.P; if (S.dia - b.dia < 30 || R() > (.0015 + Math.min(.004, (Q.valorB(b) + b.caja) / 4e5)) * (b.gente.vigia ? .5 : 1)) return; const n = Math.min(ent(2, 5) + Math.floor(pob(b) / 5) + Math.floor(S.dia / 300) * 2, 60), d = defensa(b); Q.efecto(b.x, b.y, "batalla");
  if (d * (.7 + R() * .6) > n) { Q.cron(b.n + " rechaza a " + n + " bandidos.", "tu"); anota(b, "Rechazan a " + n + " bandidos.", 1); animo(b, 5); if (R() < .4 && P.tropas) P.tropas--; return; }
  for (const k in b.st) b.st[k] *= .65; b.desp *= .7; const g = Math.round(b.caja * .4); b.caja -= g; P.tropas = Math.floor(P.tropas * .8); const m = Math.min(pob(b) - 1, ent(0, 2)); if (m > 0) { quita(b, m); if (raiz.QV) raiz.QV.muertos(b.x, b.y, m, "el ataque a " + b.n); } mod(b, "Los atacaron", -12, 40); Q.cron(n + " bandidos saquean " + b.n + ".", "tu"); anota(b, n + " bandidos saquean la base" + (m > 0 ? ". Muere" + (m > 1 ? "n " + m + " personas" : " una persona") : "") + ".", 1);
}
/* cuando un ejército arrasa la base */
function arrasa(b) { b.caja *= .3; b.desp *= .3; const m = Math.floor(pob(b) * .35); quita(b, m); if (m && raiz.QV) raiz.QV.muertos(b.x, b.y, Math.ceil(m / 2), "la caída de " + b.n); mod(b, "Los arrasaron", -20, 80); b.obra = null; reparte(b); }

/* ---------- lo que decides tú ---------- */
function pon(r, d) { const b = b0(); if (!OF[r]) return { ok: 0, m: "" }; const n = lim((b.gente[r] || 0) + d, 0, Math.min(puestos(b, r), pob(b))); b.fijo[r] = n; reparte(b); return { ok: 1, m: "" }; }
function suelta(r) { const b = b0(); if (r) delete b.fijo[r]; else b.fijo = {}; reparte(b); return { ok: 1, m: r ? "El capataz decide." : "El capataz reparte todos los oficios." }; }
function orden(k, v) { const b = b0(); if (!(k in ORDEN)) return { ok: 0, m: "" }; b.or[k] = v; reparte(b); return { ok: 1, m: "" }; }
function todoAuto() { const b = b0(); b.or = Object.assign({}, ORDEN); b.fijo = {}; b.want = ""; reparte(b); return { ok: 1, m: "El capataz se encarga de todo." }; }
function quiere(e) { const b = b0(); b.want = b.want === e ? "" : e; return { ok: 1, m: b.want ? "Será lo próximo que construyan, en cuanto alcance." : "Quitado de la lista." }; }
function cancela() { const b = b0(), o = b.obra; if (!o) return { ok: 0, m: "" }; const c = precio(o.e); b.caja += Math.round(c.oro * .6); b.st.madera = (b.st.madera || 0) + Math.round(c.madera * .6); if (c.hierro) b.st.hierro = (b.st.hierro || 0) + Math.round(c.hierro * .6); b.obra = null; reparte(b); return { ok: 1, m: "Obra cancelada. Recuperas más de la mitad." }; }
function caja(n) { const P = Q.S.P, b = b0(); n = n > 0 ? Math.min(n, Math.floor(P.oro)) : -Math.min(-n, Math.floor(b.caja)); if (!n) return { ok: 0, m: n === 0 && P.oro < 1 ? "No tienes oro." : "La caja está vacía." }; P.oro -= n; b.caja += n; return { ok: 1, m: n > 0 ? "Dejas " + n + " en la caja." : "Sacas " + -n + " de la caja." }; }
/* lo que pasa de lo que la caja tiene que guardar. En automático guarda un mes de sueldos y la próxima obra */
const guardaC = (b, f) => { const n = +b.or.caja; if (n) return n; const id = !b.obra && (b.want || b.or.obras === "auto") && idea(b, f); return Math.ceil(f.pa * 30 + (id ? precio(id).oro : 0)); };
const excede = b => Math.max(0, Math.floor(b.caja - guardaC(b, flujo(b))));
function retira() { const b = b0(), n = excede(b); if (n < 1) return { ok: 0, m: "La caja no tiene oro de sobra." }; b.caja -= n; Q.S.P.oro += n; return { ok: 1, m: "Retiras " + n + " de oro. La caja guarda " + Math.floor(b.caja) + "." }; }
/* invitar gente desde un pueblo */
const costoInv = () => 10; function invita(n) { const P = Q.S.P, b = P.base, s = Q.lugar(); if (!b || !s || s.ruina) return { ok: 0, m: "Debes estar en un pueblo." }; n = Math.min(n, casas(b) - pob(b), Math.floor(s.pop * .04)); if (n < 1) return { ok: 0, m: casas(b) - pob(b) < 1 ? "En " + b.n + " no hay casas para nadie más." : "Nadie quiere irse de " + s.n + "." }; if (P.oro < n * costoInv()) return { ok: 0, m: "Cuesta " + n * costoInv() + "." }; P.oro -= n * costoInv(); s.pop -= n; suma(b, n); anota(b, "Llegan " + n + " personas de " + s.n + ", invitadas por ti."); return { ok: 1, m: n + (n > 1 ? " personas parten" : " persona parte") + " hacia " + b.n + "." }; }
/* entrenar: se usan vecinos; si no alcanzan, se contrata gente de afuera al doble */
function recluta(n) { const b = b0(); if (pob(b) - n >= 4) { quita(b, n); reparte(b); return 1; } return 2; }

/* ---------- inicio y partidas antiguas ---------- */
function nueva(b, com) { Object.assign(b, { gente: { libre: D.FUNDAR.gente }, L: { libre: 68 }, fijo: {}, or: Object.assign({}, ORDEN), caja: D.FUNDAR.caja, desp: 0, et: 0, obra: null, want: "", mod: [], log: [], vis: Q.S.dia, enf: 0, hambre: 0, av: { c: 0, o: 0 } }); for (const k in com) b.st[k] = (b.st[k] || 0) + com[k]; tierra(b); reparte(b); anota(b, "Cuatro personas encienden el primer fuego."); }
function completa(b) {
  if (b.gente) return; const n = Object.values(b.ed).reduce((a, v) => a + v, 0), g = 5 + n * 2; Object.assign(b, { gente: { libre: g }, L: { libre: 66 }, fijo: {}, or: Object.assign({}, ORDEN), caja: 150 + g * 8, desp: 40, et: g >= 24 ? 2 : g >= 9 ? 1 : 0, obra: null, want: "", mod: [], log: [], vis: Q.S.dia, enf: 0, hambre: 0, av: { c: 0, o: 0 } }); if (n > 10 && Q.S.P.reino != null) b.et = 3;
  while (casas(b) < g + 2 && (b.ed.casa || 0) < 12) b.ed.casa = (b.ed.casa || 0) + 1; b.st.trigo = (b.st.trigo || 0) + Math.min(80, g * 5); for (const e in b.ed) if (!ED[e]) delete b.ed[e]; else b.ed[e] = Math.min(b.ed[e], ED[e].max); tierra(b); reparte(b); anota(b, "Ahora aquí viven " + g + " personas. Necesitan comer y cobrar.", 1);
}

/* ---------- historias de la base ---------- */
const E = {}, con = n => S => S.P.base && S.P.base.gente && pob(S.P.base) >= n;
const saca = (b, k, n) => { b.st[k] = Math.max(0, (b.st[k] || 0) - n); if (b.st[k] < .01) delete b.st[k]; };
const faltaC = (b, n) => b.caja < n ? "La caja tiene " + Math.floor(b.caja) : "";
/* au: opción que elige el capataz si le dejaste los asuntos del día a día */
const ev = (id, peso, cada, si, ver, au) => { E[id] = { peso, cada, si, ver, au: au || 0, base: 1 }; };
ev("bTierras", 6, 300, (S, q) => { const b = S.P.base, k = b && b.gente && S.dia - b.dia > 25 && q.reinoEn(q.pos(b)); return k && !k.yo && k.vivo && (S.P.rep[k.id] || 0) < 25 ? { k: k.id } : null; }, (S, q, c) => { const b = b0(), k = S.reinos[c.k]; if (!b || !k.vivo) return null; const p = Math.round(40 + Math.min(pob(b), 200) * 5); return { t: "Tierra con dueño", x: "Una recaudadora de " + k.n + " baja del caballo en " + b.n + ". Dice que el suelo que pisan tiene rey, y que el rey tiene memoria.", op: [
  { t: "Pagar el arriendo del año (" + p + ")", no: S.P.oro < p ? "Te faltan " + Math.ceil(p - S.P.oro) : "", ef() { S.P.oro -= p; k.oro += p; q.masRep(k.id, 12); return "Firma, sella y sonríe por primera vez. Hasta el próximo año."; } },
  { t: "Invitarla a comer y conversar", ef() { b.desp *= .7; if (R() < .55) { q.masRep(k.id, 5); return "Se va con pan bajo el brazo y un informe muy favorable: “Aquí no hay nada que cobrar. Todavía”."; } q.masRep(k.id, -4); return "Come por tres y anota todo lo que ve. Volverá."; } },
  { t: "“Esta tierra es de quien la trabaja”", ef() { q.masRep(k.id, -14); animo(b, 8); return "Tu gente aplaude. Ella también anota eso."; } }] }; });
ev("bFamilia", 4, 90, con(5), S => { const b = b0(); return { t: "Alguien en la puerta", x: "Una familia de cinco llega a " + b.n + " de noche. El más chico tose. Los tuyos te miran a ti.", op: [
  { t: "Abrirles", ef() { suma(b, 4); if (R() < .35) { b.enf = S.dia + 18; return "La tos era contagiosa. Media base cae en cama, pero nadie se arrepiente. Casi nadie."; } animo(b, 4); return "El niño solo tenía frío. A la semana corre detrás de las gallinas."; } },
  { t: "Darles comida y que sigan", ef() { b.desp = Math.max(0, b.desp - 4); return "Comen en silencio y se pierden en el camino. Alguien deja la puerta entreabierta toda la noche."; } },
  { t: "Cerrar", ef() { animo(b, -6); return "No golpean otra vez. Al otro día, varios trabajan sin hablarte."; } }] }; }, 1);
ev("bPelea", 4, 80, con(7), S => { const b = b0(), h = b.gente.cazador ? "un cazador" : "un granjero"; return { t: "Dos que no se soportan", x: "En " + b.n + ", un leñador y " + h + " se pelean por un perro. El perro parece disfrutarlo.", op: [
  { t: "Escuchar a los dos", ef() { if (R() < .6) { animo(b, 5); return "Al final el perro duerme una noche en cada casa. Todos hablan de lo justo que fuiste."; } return "Dos horas después entiendes menos que antes. El perro se queda contigo."; } },
  { t: "Que trabajen juntos una semana", ef() { if (R() < .5) { animo(b, 7); return "Vuelven amigos y con un chiste que nadie más entiende."; } animo(b, -4); return "Vuelven con un ojo morado cada uno."; } },
  { t: "Echar al que empezó", ef() { quita(b, 1); animo(b, -3); return "Los dos dicen que empezó el otro. Eliges, y te equivocas o no."; } }] }; });
ev("bIdea", 4, 120, con(8), S => { const b = b0(), g = Math.round(30 + Math.min(pob(b), 200) * 2); return { t: "Una idea peligrosa", x: "Una muchacha de " + b.n + " dibujó en la tierra una máquina que riega sola. O que explota. No está segura.", op: [
  { t: "Darle " + g + " de la caja y tiempo", no: faltaC(b, g), ef() { b.caja -= g; if (R() < .6) { b.fe.trigo = Math.min(1.6, b.fe.trigo + .15); return "Riega. Hace un ruido espantoso, pero riega. La tierra rinde más desde hoy, y para siempre."; } saca(b, "madera", 8); return "Explota. Nadie sale herido y todos piden que lo haga de nuevo."; } },
  { t: "Que lo haga con lo que encuentre", ef() { if (R() < .3) { b.fe.madera = Math.min(1.7, b.fe.madera + .12); return "No riega, pero corta madera sin que nadie se lo pida."; } return "Construye algo. Nadie sabe qué. Lo usan para colgar ropa."; } },
  { t: "Pedirle que vuelva a la siembra", ef() { animo(b, -2); return "Obedece. El dibujo dura hasta la primera lluvia."; } }] }; }, 1);
ev("bFiesta", 5, 200, (S, q) => con(8)(S) && q.estacion() === 2, S => { const b = b0(); return { t: "Fiesta de la cosecha", x: "En " + b.n + " quieren celebrar. Hay mesas largas, una cabra con flores y ninguna intención de trabajar mañana.", op: [
  { t: "Que coman todo lo que quieran", ef() { b.desp *= .5; saca(b, "trigo", (b.st.trigo || 0) * .15); mod(b, "La fiesta de la cosecha", 14, 90); return "Se va mucha comida. Vuelve en forma de canciones, abrazos y dos bodas."; } },
  { t: "Una fiesta corta", ef() { b.desp *= .85; mod(b, "La fiesta de la cosecha", 6, 60); return "Hasta la medianoche, dijiste. A las tres apagan el último farol."; } },
  { t: "Hay que guardar para el invierno", ef() { mod(b, "Se quedaron sin fiesta", -7, 50); return "Tienen que guardar la comida y las flores. La cabra se come las flores."; } }] }; }, 1);
ev("bFiera", 4, 110, S => con(5)(S) && S.P.base.gente.cazador, S => { const b = b0(); return { t: "Algo ronda de noche", x: "Los cazadores de " + b.n + " encontraron huellas del tamaño de un plato alrededor del corral.", op: [
  { t: "Salir a buscarlo", ef() { if (R() < .6) { b.desp += 14; animo(b, 5, "cazador"); return "Un jabalí enorme. Hay carne para muchos días y una historia que crece cada vez que la cuentan."; } quita(b, 1, "cazador"); animo(b, -4); return "Vuelven todos menos uno."; } },
  { t: "Encender fuegos y esperar", ef() { saca(b, "madera", 5); return "No vuelve. O está esperando a que se acabe la madera."; } },
  { t: "Dejarle un animal afuera", ef() { b.desp = Math.max(0, b.desp - 6); return "A la mañana siguiente no queda nada, ni huellas. Algunos empiezan a dejarle comida cada luna."; } }] }; }, 1);
ev("bMina", 5, 160, S => con(6)(S) && S.P.base.gente.minero, S => { const b = b0(); return { t: "La veta", x: "Los mineros de " + b.n + " dieron con una veta gruesa, en una parte del túnel que cruje.", op: [
  { t: "Apuntalar con 8 de madera y seguir", no: (b.st.madera || 0) < 8 ? "Faltan 8 de madera en el almacén" : "", ef() { saca(b, "madera", 8); b.st.hierro = (b.st.hierro || 0) + 14; return "Lento y seguro. Sacan 14 de hierro y salen todos a ver el sol."; } },
  { t: "Sacarlo rápido", ef() { if (R() < .55) { b.st.hierro = (b.st.hierro || 0) + 20; if (R() < .4) b.st.joyas = (b.st.joyas || 0) + 2; return "El túnel aguanta lo justo. Salen con 20 de hierro y la cara blanca."; } quita(b, 2, "minero"); mod(b, "El derrumbe de la mina", -13, 70); return "El túnel no aguanta. Dos no salen. Nadie dice que fue tu orden, y todos lo piensan."; } },
  { t: "Cerrar ese túnel", ef() { animo(b, 5, "minero"); return "Los mineros te dan las gracias sin decirlo. Se les nota en cómo saludan."; } }] }; }, 2);
ev("bLadron", 5, 100, S => con(8)(S) && S.P.base.caja > 20, S => { const b = b0(); return { t: "Falta oro en la caja", x: "Pillaron a un hombre de " + b.n + " con la mano adentro. Dice que su hija está enferma. La hija tose, para ayudar.", op: [
  { t: "Perdonarlo", ef() { if (R() < .6) { animo(b, 6); b.perdon = 1; return "No vuelve a robar. Y ahora, cuando alguien lo intenta, es él quien lo pilla."; } b.caja *= .8; animo(b, -3); return "A la semana desaparece él, la hija y otro poco de oro."; } },
  { t: "Que lo devuelva trabajando", ef() { b.caja += 12; return "Trabaja doble durante un mes. Al final nadie se acuerda de por qué."; } },
  { t: "Echarlo", ef() { quita(b, 1); if (R() < .5) { animo(b, -5); return "Se va con la niña en brazos. Es una imagen difícil de olvidar."; } mod(b, "Aquí se respeta la ley", 5, 60); return "Los demás asienten. La caja amanece ordenada."; } }] }; }, 1);
ev("bBebe", 4, 220, con(9), S => { const b = b0(); return { t: "El primer llanto", x: "Nace una niña en " + b.n + ". Los padres quieren ponerle tu nombre, y nadie se atreve a decirles que no combina con el apellido.", op: [
  { t: "Aceptar y regalarle " + (b.caja >= 15 ? "15 de la caja" : "una manta"), ef() { if (b.caja >= 15) b.caja -= 15; suma(b, 1); mod(b, "Nacen niños aquí", 9, 120); return "Llora fuerte. Dicen que es buena señal, y que también se parece a ti en eso."; } },
  { t: "Sugerir un nombre más bonito", ef() { suma(b, 1); animo(b, 3); return "Se llama Alba. Todos respiran aliviados."; } }] }; });
ev("bLider", 4, 260, S => con(16)(S) && S.P.base.voc !== "libre", S => { const b = b0(); return { t: "La que todos escuchan", x: "En " + b.n + " hay una mujer que habla subida a un barril. No habla mal de ti. Todavía. Pide que las decisiones se voten.", op: [
  { t: "Escuchar su propuesta y aceptar algunas cosas", ef() { mod(b, "Los escuchas", 10, 150); b.lid = 1; return "Pide tres cosas: descanso, un techo mejor y que saludes. Te cuesta más la tercera."; } },
  { t: "Darle un cargo", n: "Es muy buena", ef() { b.lid = 2; b.et >= 1 && mod(b, "Una buena capataz", 7, 200); return "Resulta que organiza mejor que tú. Se lo reconoces, pero en voz baja."; } },
  { t: "Mandar a romper el barril", ef() { mod(b, "Rompiste el barril", -15, 120); b.lid = 3; return "Al día siguiente hay tres barriles."; } }] }; });
ev("bFuego", 3, 240, S => con(8)(S) && Object.keys(S.P.base.ed).length > 1, S => { const b = b0(); return { t: "¡Fuego!", x: "Una lámpara mal puesta. En " + b.n + " arde un techo y el viento empuja hacia el almacén.", op: [
  { t: "Salvar el almacén", ef() { const e = Object.keys(b.ed).filter(e => e !== "almacen" && e !== "muralla")[0]; if (e) { b.ed[e]--; if (!b.ed[e]) delete b.ed[e]; } return "Todos en fila con baldes. Se pierde un nivel de " + (e ? ED[e].n.toLowerCase() : "techo") + ", pero hay qué comer."; } },
  { t: "Salvar las casas", ef() { for (const k in b.st) b.st[k] *= .5; b.desp *= .5; animo(b, 9); return "La mitad del almacén se hace humo. Nadie pierde su cama, y no lo olvidan."; } },
  { t: "Usar el agua del pozo hasta la última gota", ef() { if (R() < .55) { animo(b, 5); return "El último balde apaga la última llama. Alguien se ríe y contagia a todos."; } b.desp *= .6; b.enf = S.dia + 10; return "Se apaga, pero el pozo queda con barro y ceniza. Varios se enferman."; } }] }; });
ev("bComprador", 4, 130, S => { const b = S.P.base; if (!b || !b.gente) return null; const k = Object.keys(b.st).filter(k => !VALE[k] && b.st[k] >= 12).sort((x, y) => b.st[y] * B[y].base - b.st[x] * B[x].base)[0]; return k ? { k } : null; }, (S, q, c) => { const b = b0(), k = c.k, n = Math.floor(b.st[k] || 0); if (n < 5) return null; const g = Math.round(n * B[k].base * 1.15); return { t: "Lo quiero todo", x: "Una mercader pasa por " + b.n + " y ofrece " + g + " por tus " + n + " de " + bn(k) + ". Tiene prisa y no dice por qué.", op: [
  { t: "Vender (" + g + " a la caja)", ef() { saca(b, k, n); b.caja += g; return "Paga con monedas de cuatro reinos distintos. No mira atrás."; } },
  { t: "Pedir el doble", ef() { if (R() < .35) { saca(b, k, n); b.caja += g * 1.7; return "Aprieta los dientes y paga " + Math.round(g * 1.7) + ". Algo sabe que tú no sabes."; } return "Se ríe, se sube a la carreta y se va."; } },
  { t: "Preguntarle por qué la prisa", ef() { return "“" + Q.rumor(true).m + "” Y no dice más."; } }] }; });
E.bEtapa = { base: 1, ver(S, q, c) { const b = b0(); if (!b) return null; const g = D.ETAPAS[c.e]; return { t: b.n + ", " + g.n.toLowerCase(), x: g.t + (c.e === 1 ? " Es hora de decidir qué clase de lugar quieres que sea." : " Tu gente celebra en la calle, que ahora existe."), op: c.e === 1 || !b.voc ? [
  { t: "Un lugar de campos y ollas", n: "Un 20% más de comida", ef() { b.voc = "campo"; return "Plantan un árbol en el centro. Va a dar sombra en unos quince años."; } }, { t: "Un lugar de oficios", n: "Un 20% más de materiales y mercancía", ef() { b.voc = "oficio"; return "Desde temprano se oyen martillos. Es un ruido bonito, dicen, si uno se acostumbra."; } },
  { t: "Un lugar que no se rinde", n: "Un 20% más de defensa", ef() { b.voc = "armas"; return "Cada familia guarda una lanza detrás de la puerta."; } }, { t: "Un lugar libre", n: "Más lealtad, siempre", ef() { b.voc = "libre"; return "Lo votan, y gana por uno. El que votó en contra organiza la fiesta."; } }] : [
  { t: "Celebrar con ellos", ef() { mod(b, "Lo que construyeron juntos", 10, 120); return "Brindan por ti, por ellos y por la cabra."; } }, { t: "Pagarles un extra (" + pob(b) * 2 + " de la caja)", no: faltaC(b, pob(b) * 2), ef() { b.caja -= pob(b) * 2; mod(b, "Recibieron un premio", 16, 140); return "Nadie se lo esperaba. Algunos cuentan las monedas dos veces."; } }] }; } };
E.bRebelion = { base: 1, ver(S, q) { const b = b0(); if (!b || pob(b) < 3) return null; const N = pob(b), p = Math.round(20 + N * 6), f = flujo(b), P = S.P; return { t: "Se acabó la paciencia", x: "En " + b.n + " cerraron las puertas. " + (f.hay < 1 ? "No hay qué comer" : b.debe > .3 ? "Nadie les ha pagado" : "Dicen que ya no te creen") + ", y " + N + " personas decidieron que ese lugar es suyo.", op: [
  { t: "Mandar " + p + " de oro y pedir perdón", no: P.oro < p ? "Te faltan " + Math.ceil(p - P.oro) : "", ef() { P.oro -= p; b.caja += p * .7; b.desp += N * 1.2; animo(b, 32); mod(b, "Cumpliste tu palabra", 8, 60); return "Compran comida con la mitad y con la otra se pagan lo que les debías. Abren las puertas. Por ahora."; } },
  { t: "Prometer que todo va a cambiar", ef() { if (R() < .45 && !b.prom) { b.prom = 1; animo(b, 16); return "Te creen esta vez. Lo dicen así: “esta vez”."; } return pierdeBase(b); } },
  { t: "Mandar a los soldados", no: P.tropas < 3 ? "Necesitas 3 soldados" : "", ef() { if (P.tropas * (.6 + R() * .8) > N * .32) { const m = Math.max(1, Math.floor(N * .15)); quita(b, m + Math.floor(N * .15)); for (const k in b.L) b.L[k] = 34; mod(b, "Lo que hicieron los soldados", -14, 200); if (raiz.QV) raiz.QV.muertos(b.x, b.y, m, "la revuelta de " + b.n); return "Se acaba en una tarde. Las puertas se abren, y nadie levanta la vista cuando pasas."; } P.tropas = Math.floor(P.tropas * .4); return "La mitad de los soldados se cambia de lado. " + pierdeBase(b); } },
  { t: "Dejarles el lugar", ef() { for (const k of q.vivosR()) q.masRep(k.id, 5); return pierdeBase(b, 1); } }] }; } };
/* la base deja de ser tuya y sigue viva: pasa a ser un pueblo del mundo */
function pierdeBase(b, bien) {
  const S = Q.S, P = S.P, N = pob(b), s = S.pueblos.filter(s => !s.ruina).sort((x, y) => Q.dist(x, b) - Q.dist(y, b))[0]; P.base = null; if (P.en === -2) { P.en = s.id; P.x = P.px = s.x; P.y = P.py = s.y; } else if (P.dest === -2 && P.r) { P.dest = s.id; const r = Q._.rutaP(Q.pos(P), Q.pos(s)); if (r) { P.r = r; P.i = 0; } else { P.r = null; P.en = s.id; P.x = P.px = s.x; P.y = P.py = s.y; } }
  P.cars = P.cars.filter(c => c.a !== -2 && c.b !== -2); P.tropas = Math.floor(P.tropas * .3); const n0 = S.pueblos.length; if (N >= 6 && raiz.QV && raiz.QV.fundar) { raiz.QV.fundar({ x: b.x, y: b.y, n: Math.max(30, N * 1.5), k: s.k, o: s.id }); if (S.pueblos.length > n0) S.pueblos[n0].n = b.n; }
  Q.cron(b.n + " ya no es tuya. Sus habitantes la gobiernan ahora.", "tu"); return S.pueblos.length > n0 ? (bien ? "Te despiden en la puerta, casi con cariño. " : "") + b.n + " ahora es un pueblo más del mapa. Puedes comerciar ahí, si te dejan entrar." : "Se reparten lo que queda y se van. " + b.n + " queda vacía.";
}
/* si le dejaste los asuntos del día a día, el capataz resuelve solo */
function capataz() { const S = Q.S, b = S.P.base; if (!b || !b.or || b.or.asuntos !== "auto") return; const i = S.pend.findIndex(p => E[p.id] && E[p.id].peso); if (i < 0) return; const p = S.pend[i], e = E[p.id].ver(S, Q, p.c); S.pend.splice(i, 1); if (!e) return; let o = e.op[E[p.id].au]; if (!o || o.no) o = e.op.find(o => !o.no); if (o) anota(b, e.t + ". " + o.t + ": " + o.ef()); }

Q.registrar(E);
/* mira con otra base puesta, para las pantallas que no son la de la base */
const con0 = (b, f) => b.ix && raiz.QCB ? raiz.QCB.con(b, f) : f();
raiz.QB = { rindeB: rinde, con0, E, GRAN, tope, todos, bodega, mozos, limpia, cubre, nueva, completa, dia, flujo, motivos, reparte, puestos, da, racion, sueldo, pob, casas, comida, lealtad, pon, suelta, orden, todoAuto, precio, noObra, obra, quiere, cancela, idea, manos, caja, invita, costoInv, recluta, reqEtapa, arrasa, defensa, animo, mod, anota, quita, suma, capataz, hayZona, pierdeBase, pedidos, nomP, pide, fijos, impB, dejaTodo, dejaPedido, toca, ORDEN, VALE, sobra, lleno, LLENO, RESERVA, diasG, reservaC, compraB, escaso, apunta, cuentas, guardaC, excede, retira };
if (typeof module !== "undefined") module.exports = raiz.QB;
})(typeof window !== "undefined" ? window : globalThis);
