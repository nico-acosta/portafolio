/* Quinto Reino: el resumen de hoy. Solo lee el estado, nunca lo cambia.
   urgente(): lo que pide atención, con el botón que lo resuelve. negocios(): dónde ganar. novedades(): lo último que importa. */
(function (raiz) {
"use strict";
const Q = raiz.QR || require("./motor.js"), D = raiz.QD || require("./datos.js"), Y = raiz.QY || require("./grandes.js");
const m0 = () => Q.miReino(), dias = n => n === 1 ? "1 día" : n + " días", f0 = n => Math.round(n).toLocaleString("es-CL");
/* cada aviso: t título, x detalle, a acción de pantalla, b texto del botón, g gravedad (3 es lo peor) */
function urgente() {
  const S = Q.S, P = S.P, l = [], BA = raiz.QB, RY = raiz.QK; const pon = (g, t, x, a, b) => l.push({ g, t, x, a, b });
  const s = Q.lugar();
  if (P.base && P.base.gente && BA) {
    const f = BA.flujo(P.base), n = P.base.n; if (f.hay < .1) pon(3, "No queda comida en " + n, "La gente se irá si no llega pronto.", "irbase", "Ver"); else if (f.dias < 8) pon(3, "Comida para " + dias(Math.floor(f.dias)) + " en " + n, "Lleva pan, pescado o trigo.", "irbase", "Ver"); if (f.oro < 8) pon(2, "Se acaba el oro de " + n, "Alcanza para " + dias(Math.floor(f.oro)) + " de sueldos.", "irbase", "Ver");
    if (S.ejercitos.some(e => e.base && !e.vuelve)) pon(3, "Un ejército marcha hacia " + n, (raiz.QPT && raiz.QPT.ayuda(-2)) || "Entrena tropas o busca la paz.", "irbase", "Ver");
  }
  if (P.deuda > 0) { const q = P.deudaH - S.dia; if (q < 45) pon(q < 15 ? 3 : 2, "Tienes que pagar " + f0(P.deuda), q > 0 ? "Quedan " + dias(q) + "." : "El plazo ya venció.", s ? "vePueblo:servicios" : "tab:pueblo", "Ver"); }
  const ca = P.casos.filter(c => !c.cerrado && (c.inv || c.pista > 40)).sort((a, b) => b.pista - a.pista)[0]; if (ca) pon(ca.inv ? 3 : 2, "Te investigan en " + S.pueblos[ca.s].n, "Sospecha de " + Math.round(ca.pista) + " sobre 100.", "vePueblo:sombras", "Ver");
  if (RY && P.ped) for (const o of P.ped.l) { const q = o.h - S.dia, li = !RY.falta(o) && RY.EV[o.t], x = RY.T[o.t].n + ", para " + S.reinos[o.k].n + ". " + RY.meta(o) + ". Paga " + f0(RY.paga(o)) + "."; if (li) pon(2, "Puedes cumplir un pedido", x, "verPed:" + o.id, "Ver"); else if (q < 25 && o.t !== "embargo") pon(q < 10 ? 3 : 2, "Un pedido vence en " + dias(Math.max(0, q)), x, "verPed:" + o.id, "Ver"); }
  for (const c of S.contratos) { const t = P.carga[c.b] || 0; if (t >= c.q) pon(P.en === c.s && !P.r ? 3 : 2, "Tienes lo que pide " + S.pueblos[c.s].n, f0(c.q) + " de " + D.BIENES[c.b].n.toLowerCase() + ". Paga " + f0(c.p) + ".", P.en === c.s && !P.r ? "entrega:" + c.id : "ver:" + c.s, P.en === c.s && !P.r ? "Entregar" : "Ver"); }
  for (const g of Y.marcha()) if (g.e === "espera") { const c = Y.costo(g).oro; pon(P.oro >= c ? 2 : 1, Y.nom(g) + " espera un pago", "Etapa " + (g.et + 1) + " de " + Y.def(g).et + ", " + f0(c) + " de oro.", "veGra", "Ver"); }
  const VN = raiz.QVN, ET = raiz.QET; if (VN && P.vin) for (const v of VN.vivos()) { const d = VN.donde(v); if (typeof d !== "number" || d === P.en && !P.r) continue; if (v.ago) pon(3, v.n + " se está muriendo en " + S.pueblos[d].n, "Le quedan unos " + dias(Math.max(1, v.ago - S.dia)) + ". Quiere verte.", "ver:" + d, "Ver"); else if (VN.espera(v)) pon(1, VN.corto(v) + " quiere verte", "Está en " + S.pueblos[d].n + ".", "ver:" + d, "Ver"); }
  { const n = raiz.QI ? raiz.QI.R().nue : 0; if (n) pon(1, n === 1 ? "Tienes un informe sin leer" : "Tienes " + n + " informes sin leer", "Escribieron tus espías o informantes.", "mas:red", "Leer"); }
  if (raiz.QRU && P.base && P.base.gente && P.base.et > 1 && !S.tuto) { const U = raiz.QRU, b = P.base, ma = raiz.QMA, de = k => ma && ma.de(k), x = de("rutas") || U.noPuede(b) ? null : U.opciones(b)[0]; if (x && !x.no && x.g > 40) pon(1, "Tu base puede abrir una ruta", "Con " + x.s.n + " dejaría unos " + f0(x.g) + " de oro al mes.", "veRutas", "Ver");
    const d = U.L(b).find(r => U.detenida(b, r)); if (d && !de("rutas")) pon(1, "Una ruta está detenida", U.detenida(b, d) + ".", "veRutas", "Ver"); const n = BA.excede(b); if (n > 400 && !de("base")) pon(1, "Tu base juntó oro para ti", "Hay " + f0(n) + " de sobra en la caja.", "irbase", "Ver"); }
  if (raiz.QMA && !S.tuto) { const ma = raiz.QMA; if (m0() && !P.rum && Q.pueblosDe(m0()).length) pon(1, "Tu reino no tiene rumbo", "Elige una dirección para todos tus pueblos.", "veReino", "Elegir"); const li = Object.keys(ma.ROL).filter(k => ma.abierto(k) && !ma.de(k)); if (li.length && P.oro > 600) pon(1, "Puedes dejarle algo a otra persona", (ma.ROL[li[0]].ti && m0() ? ma.ROL[li[0]].ti[0] : ma.ROL[li[0]].n) + (li.length > 1 ? " y " + (li.length - 1) + (li.length > 2 ? " cosas" : " cosa") + " más" : "") + ". Lo pequeño se hace solo.", "veEnc", "Ver"); }
  const z = ET && P.et && P.et.caz; if (z && z.g.some(g => Q.dist(g, P) < 14)) pon(3, z.n + " andan cerca", "Te buscan a ti. Están a poco camino.", "veVida", "Ver");
  const m = Q.miReino(); if (m) { const p = Q.pueblosDe(m).filter(s => s.le !== undefined && s.le < 30 || s.ira > 60)[0]; if (p) pon(2, p.n + " está por perderse", p.ira > 60 ? "El descontento es alto." : "Ya casi no quiere a tu corona.", "ver:" + p.id, "Ver"); }
  if (raiz.QNV && !S.tuto) { const l = raiz.QNV.espera(); if (l.length) pon(1, l.length > 1 ? "Puedes construir edificios nuevos" : "Puedes construir un edificio nuevo", l.map((e, i) => i ? D.EDIF[e].n.toLowerCase() : D.EDIF[e].n).join(", ").replace(/, ([^,]*)$/, " y $1") + ". Tu gente ya sabe cómo.", "irbase", "Ver"); }
  if (raiz.QCB) for (const a of raiz.QCB.avisos()) pon(a[0], a[1], a[2], a[3], a[4]);
  if (raiz.QTO) for (const a of raiz.QTO.avisos()) pon(a[0], a[1], a[2], a[3], a[4]);
  if (raiz.QDO && m) { const x = raiz.QDO.lista().filter(s => !raiz.QDO.noVende(s) && raiz.QDO.precio(s) <= P.oro).sort((a, b) => raiz.QDO.precio(a) - raiz.QDO.precio(b))[0]; if (x) pon(1, "Puedes comprar " + x.n, "Cuesta " + f0(raiz.QDO.precio(x)) + ". Pasa a tu reino sin pelear.", "ver:" + x.id, "Ver"); }
  if (P.oro > 6000 && !Y.marcha().length) pon(1, "Tienes mucho oro quieto", "Cuidarlo cuesta " + f0(Y.cuidado()) + " al mes. Alcanza para una gran obra.", "veGra", "Ver");
  return l.sort((a, b) => b.g - a.g).slice(0, 6);
}
/* lo que te darían allá por n unidades: cada una que vendes baja el precio, igual que al vender de verdad */
function vende(o, b, p, n) { const B = D.BIENES[b].base, ob = Q.objetivo(o, b), k = Q.pVenta(o, b, p) / p, x = Math.pow(B / Math.max(p, B * .3), 4 / 3), g = Q.campos(); let t = 0; for (let i = 0; i < n; i++) t += B * Math.max(.3, Math.min(D.BIENES[b].nu ? 2.4 : 6, Math.pow(1 / (x + (i + .5) * g / ob), .75))) * k; return Math.min(t, o.oro / g); }
/* mejores viajes con lo que sabes: vender lo que llevas y comprar algo aquí para vender allá */
function negocios() {
  const S = Q.S, P = S.P; if (P.r) return []; const s = Q.lugar(), r = [], cab = Q.libre();
  for (const i in P.vis) {
    const o = S.pueblos[i], v = P.vis[i]; if (!o || o.ruina || o.id === P.en || Q.vetado(o.k)) continue; let ga = 0; const lle = [];
    for (const b in P.carga) if (v.p[b]) { const u = vende(o, b, v.p[b], P.carga[b]) - (P.med[b] || 0) * P.carga[b]; if (u > 0) { ga += u; lle.push([u, b]); } }
    let co = null; if (s && !s.ruina && !Q.vetado(s.k)) for (const b of D.LB) if (v.p[b] && s.st[b] > 3) { if (Q.pVenta(o, b, v.p[b]) <= Q.pCompra(s, b)) continue; const mx = Q.comprable(s, b); for (const f of [.2, .4, .7, 1]) { const n = Math.floor(mx * f); if (n < 1) continue; const u = vende(o, b, v.p[b], n) - Q.cotiza(s, b, n, true, Q.campos()).t; if (u > 0 && (!co || u > co.g)) co = { b, n, g: u }; } }
    const t = ga + (co ? co.g : 0); if (t < 4) continue; const w = Q.viaje(o.id); if (!w) continue; lle.sort((a, b) => b[0] - a[0]); r.push({ id: o.id, n: o.n, dias: w.dias, g: t, lleva: lle.slice(0, 2).map(x => x[1]), compra: co, viejo: S.dia - v.d, pd: t / (w.dias + 1) });
  }
  return r.sort((a, b) => b.pd - a.pd).slice(0, 3);
}
const IMP = { tu: 3, desastre: 3, rebelion: 3, guerra: 2, paz: 2, rey: 2, dragon: 2, caida: 3, peste: 2, vida: 2, causa: 1, bestia: 1, pueblo: 1 };
function novedades(n) { const S = Q.S, l = S.cronica.filter(c => (IMP[c.c] || c.u) && S.dia - c.d < 45); return l.map((c, i) => [c.u ? 3 : IMP[c.c], i, c]).sort((a, b) => b[0] - a[0] || b[1] - a[1]).slice(0, n || 5).sort((a, b) => b[1] - a[1]).map(x => x[2]); }
const API = { vende, urgente, negocios, novedades }; raiz.QHY = API; if (typeof module !== "undefined") module.exports = API;
})(typeof window !== "undefined" ? window : globalThis);
