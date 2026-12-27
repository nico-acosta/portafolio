/* escenas, gente que te busca, promesas, canciones y reacciones. La usa test_quinto.js; también corre sola: node tools/pruebas/plaza_quinto.js */
const assert = require("assert"), d = "../../lab/quinto-reino/"; for (const m of "motor vida gente lazos cultura red sucesos eventos camino base obras reyes camino2 objetos tesoros cruces fama remates ciudad grandes hoy vinculos eterno tiempo ciencia cambios pelea ecos plaza reacciones compania burbujas burbujas2 tutorial".split(" ")) require(d + m + ".js");
const { QR: Q, QPL: PL, QRE: RE, QD: D } = globalThis, mal = /undefined|NaN|null|(?:^|\s)(?:a|de) el |\[object|Infinity/;
const sano = t => assert(Q.S.P.oro >= 0 && Q.S.P.oro < 1e7 && Q.S.pueblos.every(s => s.pop >= 0 && isFinite(s.oro) && isFinite(s.ira) && Object.values(s.st).every(isFinite)) && Object.values(Q.S.P.carga).every(v => v > 0 && isFinite(v)), "mundo roto tras " + t);
const llena = () => { const P = Q.S.P; P.oro = 3000; P.cap = 400; P.carga = { pan: 40, pescado: 10, trigo: 10, medicina: 6, vino: 4, telas: 4, armas: 3 }; P.esc = 4; };
const prueba = (abre, n) => { const g = Q.guardar(); for (let v = 0; v < 3; v++) for (let i = 0; i < 6; i++) { Q.cargar(g); abre(); const e = Q.verEvento(); if (!e) return 0; for (const y of e.op) assert(!mal.test(e.t + e.x + y.t + (y.n || "") + (y.no || "")), n + ": " + e.t + " / " + e.x + " / " + y.t + " / " + y.n + " / " + y.no); if (i >= e.op.length) break; assert(e.op.some(o => !o.no)); if (e.op[i].no) continue; const t = Q.resolver(i); assert(!mal.test(t), n + ": " + t); if (i < e.op.length - 1) assert(t.length > 8, n + " no cuenta nada"); assert(Q.S.P.vivo); sano(n); } Q.cargar(g); return 1; };
const esc = new Set(), pet = new Set(), re = new Set(), can = [0, 0]; let maxE = 0, porA = 0, lleg = 0;
for (const sem of process.argv[3] ? [+process.argv[3]] : [3, 7, 21, 64, 90, 133]) {
  Q.nuevo(sem, "panadera");
  for (let i = 0; i < 1100; i++) {
    const S = Q.S, P = S.P, n0 = S.cronica.length, u = S.cronica[n0 - 1]; llena(); Q.tick(); S.pend = []; S.avisos = []; maxE = Math.max(maxE, S.esc.length); if (S.can.length) can[0]++; if (S.can.some(c => c.m > 1)) can[1]++;
    for (let j = S.cronica.length - 1; j >= 0 && S.cronica[j] !== u; j--) assert(!mal.test(S.cronica[j].t), S.cronica[j].t); for (const k in S.reD || {}) if (S.reD[k] === S.dia) re.add(k);
    if (i % 4 === 0) for (const k in RE.RE) if (!re.has(k)) { const c = RE.RE[k].si(S); if (!c) continue; const g = Q.guardar(), t = RE.hace(k, c), x = t ? Q.S.cronica[Q.S.cronica.length - 1].t : ""; assert(!mal.test(x), k + ": " + x); sano(k); re.add(k); Q.cargar(g); break; }
    if (Q.S !== S) continue;
    const s = Q.lugar(); if (!P.r && s && !s.ruina) {
      const g = Q.guardar(); PL.pasa(); PL.buscan(); PL.promesas().forEach(x => assert(!mal.test(x.t + x.x), x.t + x.x)); PL.suenan(s); assert.strictEqual(Q.guardar(), g, "mirar cambió la partida"); if (S.llego) { S.llego = 0; lleg++; porA += PL.pasa().length + PL.buscan().length; }
      for (const e of PL.aqui()) if (!esc.has(e.k) || i % 9 === 0) { if (prueba(() => Q.evento("escena", { i: e.id }), e.k)) esc.add(e.k); }
      for (const x of (Q.S.P.bus || []).slice()) if (prueba(() => Q.evento("busca", { i: x.id }), x.k)) { pet.add(x.k); if (Q.rnd() < .9) { Q.evento("busca", { i: x.id }); if (Q.verEvento()) Q.resolver(0); Q.S.pend = []; } }
      /* lo que todavía no ha salido se busca a propósito */
      for (const k in PL.PET) if (PL.PET[k].w && !pet.has(k)) for (const p of PL.enP(s)) { if (k === "medicina") s.mal = .3; const c = PL.PET[k].si(p, s); if (!c) continue; Q.S.P.bus = [{ id: 7, k, p: p.id, s: s.id, d: Q.S.dia, c }]; const ok = prueba(() => Q.evento("busca", { i: 7 }), k); Q.S.P.bus = []; Q.S.pend = []; if (ok) { pet.add(k); break; } }
      const l = Q.S.pueblos.filter(o => !o.ruina && o.id !== s.id && Q.dist(o, s) < 30); if (l.length) Q.partir(Q.elige(l).id);
    } else if (!P.r) { const l = Q.S.pueblos.filter(o => !o.ruina); Q.partir(l[0].id); }
  }
}
/* las que no salieron solas se fuerzan, para que ninguna quede sin leer */
Q.nuevo(12, "panadera"); for (let i = 0; i < 40; i++) { Q.tick(); Q.S.pend = []; } { const S = Q.S, s = Q.lugar(); llena(); S.P.r = null; const g = PL.enP(s); while (PL.enP(s).length < 3) { const p = globalThis.QG.nace({ s, edad: 55 }); if (!p) S.gente.splice(0, 5); } const ps = PL.enP(s); void g; const [a, b] = ps; a.fe = S.fes[0].id; b.fe = (S.fes[1] || S.fes[0]).id; b.deu = { [a.id]: { n: 20, d: S.dia } }; PL.canta(s, 1, a);
  for (const k in PL.ESC) if (!esc.has(k)) { S.esc = []; Q.S.esc = []; const q = { cantan: Q.S.can[0] && Q.S.can[0].id, funeral: "Ana Luna", llegan: "Solvia" }[k], e = PL.abre(k, Q.S.pueblos[s.id], ["boda", "rechazo", "separa", "pelea", "ladron", "deuda", "debate", "estafa", "apuesta", "familia", "paces"].includes(k) ? [a, b] : ["torneo", "huelga"].includes(k) || PL.ESC[k].w ? k === "banco" ? [a] : [] : [a], q); if (e && prueba(() => Q.evento("escena", { i: e.id }), k)) esc.add(k); } }
/* las más raras, con la situación armada a mano */
{ const S = Q.S, vs = S.pueblos.filter(s => !s.ruina), s = S.pueblos[Q.S.P.en] || vs[0], fuerza = (k, f) => { if (re.has(k)) return; const g = Q.guardar(); f(Q.S); const c = RE.RE[k].si(Q.S); assert(c, "no aparece " + k); const t = RE.hace(k, c); assert(!t || !mal.test(Q.S.cronica[Q.S.cronica.length - 1].t), k); sano(k); re.add(k); Q.cargar(g); };
  fuerza("aguaSucia", S => { const v = S.pueblos.filter(s => !s.ruina); v[0].mal = .4; v[0].porMal = "el agua del río, que baja con la mugre de " + v[1].n; }); fuerza("molinoFantasma", S => { const v = S.pueblos.filter(s => !s.ruina), m = v.map(s => [Math.min(...v.filter(o => o !== s).map(o => Q.dist(o, s))), s]).sort((a, b) => a[0] - b[0])[0]; m[1].ruina = true; });
  fuerza("nombre", S => { S.obras.push({ id: 1, t: "pozo", s: s.id, d: 1, e: "lista", cal: .9 }); }); fuerza("queso", S => { const v = S.pueblos.find(s => !s.ruina); v.hambre = 0; S.P.rep[v.k] = 40; S.P.base = { n: "Prueba", x: v.x + 3, y: v.y, gente: { libre: 4 }, L: { libre: 60 }, st: {}, ed: {} }; });
  if (!pet.has("reclamo")) { const S = Q.S, p = PL.enP(S.pueblos[s.id])[0]; p.rel = -20; p.mem = []; PL.mem(p, "te reíste en su cara", -14); const x = PL.PET.reclamo.si(p); assert(x); S.P.r = null; S.P.en = s.id; S.P.bus = [{ id: 5, k: "reclamo", p: p.id, s: s.id, d: S.dia, c: x }]; assert(prueba(() => Q.evento("busca", { i: 5 }), "reclamo")); pet.add("reclamo"); }
  if (!pet.has("rescate")) { const S = Q.S, v = S.pueblos[s.id]; while (PL.enP(v).length < 2 && globalThis.QG.nace({ s: v })); const [p, q] = PL.enP(v); if (!S.bandas.length) Q.nuevaBanda(v); q.cau = S.bandas[0].id; q.resc = 60; q.en = null; p.am[q.id] = 80; const x = PL.PET.rescate.si(p); assert(x, "rescate"); S.P.r = null; S.P.en = v.id; S.P.bus = [{ id: 6, k: "rescate", p: p.id, s: v.id, d: S.dia, c: x }]; assert(prueba(() => Q.evento("busca", { i: 6 }), "rescate")); pet.add("rescate"); } }
const falta = Object.keys(PL.ESC).filter(k => !esc.has(k) && !PL.ESC[k].so), faltaP = Object.keys(PL.PET).filter(k => !pet.has(k)), faltaR = Object.keys(RE.RE).filter(k => !re.has(k));
console.log("escenas", esc.size, "de", Object.keys(PL.ESC).length, falta.join(" ")); console.log("gente que busca", pet.size, "de", Object.keys(PL.PET).length, faltaP.join(" ")); console.log("reacciones", re.size, "de", Object.keys(RE.RE).length, faltaR.join(" ")); console.log("máximo de escenas a la vez", maxE, "por llegada", (porA / lleg).toFixed(2), "días con canción", can.join(" / "));
assert(!falta.length && maxE <= PL.MAXE); assert(!faltaP.length && faltaR.length <= 3);
/* el tutorial no tiene nada de esto */
globalThis.QTU.avanzado.prepara(); assert(!Q.S.esc.length && !Q.S.can.length && !Q.S.reD, "la vida nueva se metió en el tutorial");
console.log("plaza OK");
