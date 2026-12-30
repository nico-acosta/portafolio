/* reserva de comida, aserradero y mina por separado, compras del capataz y reparto entre bases y pueblos (0.55.0). Corre sola: node reserva_quinto.js */
const assert = require("assert"), d = __dirname + "/../../lab/quinto-reino/";
for (const m of require("fs").readFileSync(__dirname + "/toques_quinto.js", "utf8").match(/of "([^"]+)"/)[1].split(" ")) require(d + m + ".js");
const Q = globalThis.QR, B = globalThis.QB, C = globalThis.QCB, LB = globalThis.QD.LB;
function base(sem, reino) {
  Q.nuevo(sem, "panadera"); const S = Q.S, P = S.P; P.cap = 300; P.carga = { madera: 80, hierro: 30, pan: 60 }; P.oro = 9000; const l = []; for (let q = 0; q < Q.N; q++) if (!Q.puedeFundar(q)) l.push([S.pueblos.reduce((a, s) => Math.min(a, Q.dist(s, { x: q % Q.W, y: q / Q.W | 0 })), 99), q]); l.sort((a, b) => a[0] - b[0]); Q.fundar(l[Math.floor(l.length * .1)][1], "Base");
  const b = P.base; b.et = 3; b.ed = { casa: 12, granja: 5, muelle: 3, telar: 3, mercado: 4, almacen: 5, granero: 1, taller: 4, cocina: 2, establo: 2, cuartel: 1, muralla: 1, posada: 1, escuela: 1 }; delete P.sep; Q.cargar(Q.guardar()); const c = Q.S.P.base; B.suma(c, 70); c.caja = 4000; Object.assign(c.st, { trigo: 500, pan: 500, pescado: 300, madera: 60, hierro: 5 });
  if (reino) { Q.S.P.rango = 3; assert(Q.proclamar("Prueba").ok); const m = Q.miReino(); Q.S.pueblos.filter(s => !s.ruina && Q.S.reinos[s.k].cap !== s.id).sort((x, y) => Q.dist(x, c) - Q.dist(y, c)).slice(0, 4).forEach(s => s.k = m.id); } return c;
}
/* partidas de antes: cada edificio queda con el nivel que tenía, y una sola vez */
{ const b = base(52); assert.equal(b.ed.taller, 4); assert.equal(b.ed.mina, 4); assert(B.puestos(b, "minero") >= 12 && B.puestos(b, "lenador") >= 12); b.ed.mina = 0; Q.cargar(Q.guardar()); assert.equal(Q.S.P.base.ed.mina, 0); }
/* graneros: solo comida, aparte del almacén */
{ const b = base(7); b.st = { trigo: 4000, madera: 100 }; assert.equal(Q.usoB(b), 100); b.st.trigo = 5200; assert.equal(Q.usoB(b), 300); assert(Q.cabeB(b, "madera") === Q.capB(b) - 300); b.st = { trigo: 3000 }; assert.equal(Q.cabeB(b, "pan"), Q.capB(b) + 2000); }
/* la comida se junta de a poco, nunca pasa de lo que cabe, y con 30 días se vende como antes */
{ const b = base(19); let d0 = B.flujo(b).sin; for (let i = 0; i < 480; i++) { Q.tick(); Q.S.pend = []; b.caja = Math.max(b.caja, 4000); assert(Q.usoB(b) <= Q.capB(b) + 1, "se pasa del almacén"); } const d1 = B.flujo(b).sin; assert(d1 > 220 && d1 > d0 * 2, "no junta: " + d1); b.or.reserva = "30"; for (let i = 0; i < 120; i++) { Q.tick(); Q.S.pend = []; } const d2 = B.flujo(b).sin; assert(d2 < d1 * .8, "no vende lo que pasa de la reserva: " + d2); assert(d2 > 25); console.log("reserva:", Math.round(d0), "→", Math.round(d1), "días, y con 30 baja a", Math.round(d2)); }
/* compra lo que falta solo si se lo permites, sin tocar los sueldos */
{ for (const no of [0, 1]) { const b = base(33); if (no) b.or.compra = "no"; b.or.obras = "auto"; let c = 0; for (let i = 0; i < 90; i++) { b.st.hierro = Math.min(b.st.hierro || 0, 3); Q.tick(); Q.S.pend = []; c += b.log.filter(x => x.d === Q.S.dia && /^El capataz compra/.test(x.t)).length; assert(b.caja >= 0); } assert(no ? c === 0 : c > 0, "compras " + c); } }
{ const b = base(33); b.caja = B.flujo(b).pa * 5; const s0 = JSON.stringify(b.st.hierro); Q.S.dia += 3 - Q.S.dia % 3; Q.tick(); assert(b.caja > 0); }
/* reparto: nada se vende ni aparece de la nada, y se puede apagar */
{ let n = 0, tip = new Set(); for (const sem of [52, 7]) { const b = base(sem, 1), P = Q.S.P; for (let i = 0; i < 360; i++) { Q.tick(); Q.S.pend = []; for (const c of (P.tru || { l: [] }).l) if (!c.v) { c.v = 1; n++; tip.add((c.o < 0 ? "base" : "pueblo") + ">" + (c.d < 0 ? "base" : "pueblo")); assert(c.n >= 3 && c.n <= 40 + 1000 / 8 && LB.includes(c.k)); assert(!(c.o < 0 && c.d < 0)); } }
  JSON.parse(Q.guardar()); C.reparte("no"); P.tru.l = []; for (let i = 0; i < 60; i++) { Q.tick(); Q.S.pend = []; } assert.equal(P.tru.l.length, 0); for (const s of Q.S.pueblos) for (const k in s.st) assert(s.st[k] >= 0 && isFinite(s.st[k]), s.n + " " + k); }
  assert(n > 20 && tip.size > 1, n + " " + [...tip]); console.log("reparto:", n, "envíos,", [...tip].join(", ")); }
{ const b = base(52, 1), m = Q.miReino(), s = Q.pueblosDe(m)[0]; for (const k of ["trigo", "pan", "pescado"]) s.st[k] = 0; s.hambre = .3; b.st.pan = 3000; for (const o of Q.pueblosDe(m)) if (o !== s) for (const k of ["trigo", "pan", "pescado"]) o.st[k] = 1; const P = Q.S.P; let v = 0; for (let i = 0; i < 12 && !v; i++) { Q.tick(); Q.S.pend = []; v = (P.tru || { l: [] }).l.some(c => c.o === -2 && ["trigo", "pan", "pescado"].includes(c.k)); } assert(v, "la base no ayuda a quien pasa hambre"); }
console.log("reserva y reparto: OK");
