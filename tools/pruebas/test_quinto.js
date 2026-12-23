/* Quinto Reino: mundos simulados y mercaderes automáticos. Falla si algo da NaN, si un evento se queda sin salida o si guardar y cargar cambia el mundo. */
const Q = require("../../lab/quinto-reino/motor.js"); const E = require("../../lab/quinto-reino/eventos.js"); const D = globalThis.QD, assert = require("assert");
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
for (const malo of [0, 1]) for (const or of Object.keys(D.ORIGENES)) for (let i = 1; i <= 3; i++) { const P = partida(i * 977, or, malo, 1800); console.log(malo ? "malo    " : "honesto ", or.padEnd(11), "mejor fortuna", P.mejor, "guerras", Q.S.stats.guerras, "reinos", Q.vivosR().length, P.vivo ? "" : "murió"); }
console.log("eventos vistos:", Object.keys(ev).length, "de", Object.keys(E).length); console.log("OK");
