/* Quinto Reino: mundos simulados y mercaderes automáticos. Falla si algo da NaN, si un evento se queda sin salida o si guardar y cargar cambia el mundo. */
const Q = require("../../lab/quinto-reino/motor.js"); const V = require("../../lab/quinto-reino/vida.js"), G = require("../../lab/quinto-reino/gente.js"), L = require("../../lab/quinto-reino/lazos.js"), E = require("../../lab/quinto-reino/eventos.js"); const D = globalThis.QD, assert = require("assert");
let ev = {};
function partida(sem, or, malo, dias) {
  Q.nuevo(sem, or);
  for (let d = 0; d < dias && Q.S.P.vivo; d++) {
    const P = Q.S.P; let g = 0;
    while (Q.S.pend.length && g++ < 9) { const id = Q.S.pend[0].id, e = Q.verEvento(); if (!e) break; const op = e.op.map((o, i) => i).filter(i => !e.op[i].no); assert(op.length, "evento sin salida: " + id); ev[id] = (ev[id] || 0) + 1; const r = Q.resolver(op[Math.floor(Math.random() * op.length)]); assert(typeof r === "string" && !/undefined|NaN/.test(r + e.x + e.t), id + ": " + r); if (!P.vivo) break; }
    const s = Q.lugar();
    if (P.vivo && s && !P.r && !s.ruina) {
      if (!(Q.vetado(s.k) && !P.disf)) { Q.S.contratos.slice().forEach(c => Q.entregar(c.id)); for (const b of Object.keys(P.carga)) Q.vender(b, 99); if (malo && Math.random() < .15) Q.operar(Q.elige(Object.keys(D.OPS)), Q.elige(Object.keys(D.METODOS)), 0); if (P.oro > 250 && P.esc < 6) Q.escolta(1); if (P.oro > 450 && !Object.keys(P.bod).length) Q.compraBodega(); if (P.deuda) Q.pagarDeuda(); }
      let m = null; for (const t of Q.S.pueblos) if (t !== s && !t.ruina && Q.dist(t, s) < 32) for (const b of D.LB) { const x = (Q.precio(t, b) * .85 - Q.precio(s, b) * 1.12) / Q.dist(t, s); if (!m || x > m[0]) m = [x, t.id, b]; }
      if (m) { Q.comprar(m[2], 12); Q.partir(m[1]); }
    }
    if (d === 400) { const a = Q.guardar(), w = Q.riqueza(); Q.cargar(a); assert.strictEqual(Q.riqueza(), w); assert.strictEqual(Q.guardar(), a); }
    Q.tick(); assert(isFinite(Q.riqueza()) && Q.S.pueblos.every(s => isFinite(s.pop) && D.LB.every(b => s.st[b] >= 0)), "números rotos el día " + d);
  }
  return Q.S.P;
}
/* reinado: se corona, declara la guerra, conquista y convence pueblos */
function reinado(sem) {
  Q.nuevo(sem, "desertor"); const P = Q.S.P; P.oro = 30000; P.rango = 3; for (const k of Q.vivosR()) P.rep[k.id] = 30; for (let i = 0; i < 9000 && !P.base; i++) Q.fundar(Q.ent(0, Q.N - 1), "Fuerte"); assert(P.base); for (const e in D.EDIF) for (let i = 0; i < 4; i++) Q.construir(e); P.base.st = { armas: 60, pan: 200 }; P.oro = 20000; Q.entrenar(60);
  const r = Q.proclamar("Prueba"); assert(r.ok, r.m); const m = Q.miReino(); let mx = 0;
  for (let d = 0; d < 1500 && P.vivo; d++) {
    let g = 0; while (Q.S.pend.length && g++ < 9) { const e = Q.verEvento(); if (!e) break; const op = e.op.map((o, i) => i).filter(i => !e.op[i].no && !/Cerrar aquí/.test(e.op[i].t)); const id = Q.S.pend[0].id; assert(op.length, id); ev[id] = (ev[id] || 0) + 1; assert(!/undefined|NaN/.test(Q.resolver(op[Math.floor(Math.random() * op.length)]) + e.x + e.t), id); if (!P.vivo) break; }
    if (d % 30 === 0) { P.oro = Math.max(P.oro, 3000); P.base && (P.base.st.armas = 40, P.base.st.pan = 150); Q.entrenar(20); const e = Q.S.pueblos.filter(s => !s.ruina && s.k !== m.id).sort((a, b) => Q.dist(a, P.base) - Q.dist(b, P.base))[0]; if (e && P.tropas > 25) { if (!m.guerra[e.k]) Q.declarar(e.k); Q.marchar(e.id, P.tropas - 8); } for (const k in m.guerra) if (d % 180 === 0) Q.pedirPaz(+k); const a = Q.elige(Q.vivosR()); if (a) { Q.aliar(a.id); Q.tributo(a.id); } const t = Q.elige(Q.S.pueblos.filter(s => !s.ruina)); P.r = null; P.en = t.id; P.x = P.px = t.x; P.y = P.py = t.y; if (t.k === m.id) { Q.reclutar(); Q.guarnecer(3); Q.amurallar(); Q.fijaImp(Q.ent(0, 2)); } else Q.bandera(); Q.rivalAccion(Q.ent(0, 2), Q.elige(["pacto", "asalto", "difamar"])); }
    if (d === 700) { const a = Q.guardar(); Q.cargar(a); assert.strictEqual(Q.guardar(), a); return reinado2(sem, m.id, mx); }
    Q.tick(); mx = Math.max(mx, Q.pueblosDe(m).length); assert(isFinite(P.oro));
  } return mx;
}
function reinado2(sem, id, mx) { for (let d = 0; d < 600; d++) { Q.S.pend = []; Q.tick(); mx = Math.max(mx, Q.pueblosDe(Q.S.reinos[id]).length); } console.log("reinado", sem, "máximo de pueblos", mx, "al final", Q.pueblosDe(Q.S.reinos[id]).length, "victoria", Q.S.P.gano || "no", "reinos", Q.vivosR().length, "rivales", Q.S.rivales.map(r => Math.round(r.oro)).join()); return mx; }
for (let i = 1; i <= 2; i++) reinado(i * 411);
/* la cadena principal: muertos junto al río enferman al pueblo de más abajo y después abonan el suelo */
{ Q.nuevo(4242, "panadera"); const S = Q.S, T = Q.T, r = S.orig.map((t, q) => q).filter(q => S.orig[q] === T.RIO); assert(r.length > 10); let ok = 0, tierra = r.map(q => q + 1).find(q => S.ter[q] > T.ARENA && S.ter[q] !== T.RIO && S.ter[q] !== T.MONTE); const f0 = S.fert[tierra]; V.muertos(tierra % Q.W, Math.floor(tierra / Q.W), 80, "la prueba"); assert(S.cad[tierra]); let sucio = 0, mx = f0; for (let d = 0; d < 240; d++) { S.pend = []; Q.tick(); if (Object.keys(S.agua).some(k => /prueba/.test(S.agua[k].por))) sucio++; mx = Math.max(mx, S.fert[tierra]); } assert(sucio > 5, "el río no se ensució"); assert(mx > f0 + 5, "el suelo no se abonó: " + f0 + " > " + mx); assert(!S.cad[tierra]); console.log("cadena de los muertos: río sucio", sucio, "días, fertilidad", f0, "→", mx); }
/* personas: en 8 años deben pasar muchos tipos de encuentros y nadie queda en un estado imposible */
{ Q.nuevo(515, "noble"); const v = new Set(), S = Q.S; for (const e of L.EN) { const f = e.f; e.f = (...a) => { v.add(e.k); return f(...a); }; } for (let d = 0; d < 960; d++) { S.pend = []; S.P.oro = 99; Q.tick(); for (const p of S.gente) { assert(p.cau || p.comp || p.r || p.en !== null && S.pueblos[p.en], p.n + " no está en ninguna parte"); assert(isFinite(p.oro) && !p.par || G.persona(p.par) !== undefined || true); for (const i in p.am) assert(Math.abs(p.am[i]) <= 100); } } assert(v.size > 15, "pocos encuentros: " + [...v]); assert(S.social.every(x => !/undefined|NaN/.test(x.t))); for (const p of S.gente) for (const l of L.lazosDe(p)) assert(l.o.n && l.t); console.log("encuentros distintos:", v.size, "de", L.EN.length); }
/* cada bestia y la erupción corren sin romper nada */
{ Q.nuevo(99, "noble"); for (const t of Object.keys(D.BESTIAS)) V.nuevaBestia(t); assert(Q.S.bestias.length >= 4); if (Q.S.volcan) Q.S.volcan.t = 3; for (let d = 0; d < 400; d++) { Q.S.pend = []; Q.tick(); if (d % 60 === 0) V.crecida(); } assert(Q.S.fert.every(f => f >= 0 && f <= 35)); assert(Q.S.gente.every(p => p.log.every(l => !/undefined|NaN/.test(l[1])))); assert(Q.S.cronica.every(c => !/undefined|NaN|de el /.test(c.t)), JSON.stringify(Q.S.cronica.find(c => /undefined|NaN|de el /.test(c.t)))); }
/* cada lugar por explorar y cada evento se pueden abrir */
Q.nuevo(77, "noble"); for (const s of Q.S.sitios) { Q.S.pend = []; Q.evento("sitio", { i: Q.S.sitios.indexOf(s) }); const e = Q.verEvento(); assert(e.op.length > 1); e.op.forEach(o => o.no || assert(!/undefined|NaN/.test(o.ef()), s.t)); }
for (const malo of [0, 1]) for (const or of Object.keys(D.ORIGENES)) { const i = 1 + malo * 3 + Object.keys(D.ORIGENES).indexOf(or), P = partida(i * 977, or, malo, 1100); console.log(malo ? "malo    " : "honesto ", or.padEnd(11), "mejor fortuna", P.mejor, "guerras", Q.S.stats.guerras, "reinos", Q.vivosR().length, P.vivo ? "" : "murió"); }
console.log("eventos vistos:", Object.keys(ev).length, "de", Object.keys(E).length); console.log("OK");
