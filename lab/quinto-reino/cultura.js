/* Quinto Reino: culturas y creencias. Cada pueblo es una mezcla que cambia con las caravanas, los refugiados, las bodas y las desgracias.
   De ahí salen gustos, precios, fiestas, formas de despedir a los muertos, amistades entre reinos y guerras. */
(function (raiz) {
"use strict";
const Q = raiz.QR || require("./motor.js"), D = raiz.QD || require("./datos.js"), V = raiz.QV || require("./vida.js"), I = Q._, T = Q.T;
const { rnd, ent, elige, lim, dist, idx, cron } = Q, C = D.CULTURAS, vivosP = () => V.vivosP();
const mayor = o => { let m = null; for (const k in o) if (m === null || o[k] > o[m]) m = k; return m; };
const cul = s => mayor(s.cul), fe = s => { const m = mayor(s.fe); return m !== null && s.fe[m] > .12 ? Q.S.fes.find(f => f.id === +m) || null : null; };
const feDe = i => Q.S.fes.find(f => f.id === +i) || null;
/* sube una parte y achica el resto */
function mezcla(o, k, n, tope) { const a = o[k] || 0; tope = tope || .84; if (a >= tope) return; o[k] = Math.min(tope, a + n); let t = 0; for (const x in o) t += o[x]; if (t > 1) for (const x in o) if (x !== String(k)) o[x] *= (1 - o[k]) / Math.max(.0001, t - o[k]); for (const x in o) if (o[x] < .015) delete o[x]; }

/* ---------- comienzo ---------- */
function iniciar() {
  const S = Q.S; S.fes = []; const l = Object.keys(D.CREDOS).slice(); for (let i = 0; i < 3; i++) nuevaFe(l.splice(Math.floor(rnd() * l.length), 1)[0]);
  for (const s of S.pueblos) if (!s.cul) s.cul = { [segunTierra(s)]: 1 }; for (const k of S.reinos) { const c = S.pueblos[k.cap]; if (c && !k.yo) { k.cu = cul(c); for (const s of S.pueblos) if (s.k === k.id && s !== c && rnd() < .6) mezcla(s.cul, k.cu, .25 + rnd() * .35); } }
  const cs = S.pueblos.filter(s => s.cap0 && !s.ruina); S.pueblos.forEach(s => { s.fe = s.fe || {}; }); S.fes.forEach((f, i) => { const s = cs[i % Math.max(1, cs.length)] || S.pueblos[i]; s.fe = { [f.id]: .6 }; s.templo = f.id; f.o = s.id; for (const o of S.pueblos) if (o !== s && dist(o, s) < 24) mezcla(o.fe, f.id, .3 + rnd() * .3); }); for (const k of S.reinos) reyCree(k); for (const p of S.gente || []) completa(p); calcula();
}
function segunTierra(s) { const c = {}; V.ronda(s, 6, q => { const t = Q.S.orig[q]; c[t] = (c[t] || 0) + 1; }); const g = t => c[t] || 0, v = { valle: g(T.PASTO) * .8 + g(T.TRIGO) * 1.4 + 12, ribera: g(T.COSTA) * 1.6 + g(T.MAR) * .5 + g(T.RIO) * 2.6 + g(T.ARENA), cumbre: g(T.COLINA) * 1.3 + g(T.MONTE) * 2 + g(T.NIEVE) * .8, bosque: g(T.BOSQUE) * 1.3 + g(T.PANTANO) * 1.6, viento: g(T.DESIERTO) * 2 + g(T.PASTO) * .35 + g(T.SECO) }; return mayor(v); }
function nuevaFe(credo, o) { const S = Q.S, c = D.CREDOS[credo], f = Object.assign({ id: (S.fes.length ? Math.max(...S.fes.map(f => f.id)) : 0) + 1, cr: credo, n: elige(c.n), col: D.COLFE[S.fes.length % D.COLFE.length], d: S.dia, o: -1 }, o || {}); S.fes.push(f); return f; }
function completa(p) { const s = Q.S.pueblos[p.h]; if (!s || !s.cul) return; if (!p.cu) p.cu = rnd() < .8 ? cul(s) : elige(Object.keys(s.cul)); if (p.fe === undefined) { const f = fe(s); p.fe = f && rnd() < .7 ? f.id : 0; } }
function reyCree(k) { const c = Q.S.pueblos[k.cap]; if (k.yo || !c || !c.fe) return; const f = fe(c); k.fe = f ? f.id : 0; }
/* pueblo recién fundado: hereda de donde viene la gente */
function hereda(s, o) { s.cul = Object.assign({}, o && o.cul || { [segunTierra(s)]: 1 }); s.fe = Object.assign({}, o && o.fe || {}); s.templo = 0; calculaP(s); }

/* ---------- lo que cambia en el día a día: se calcula cada 10 días por pueblo ---------- */
function calculaP(s) {
  const S = Q.S, d = {}, p = {}; for (const b of I.LB) { let x = 0, y = 0, t = 0; for (const c in s.cul) { const k = C[c], n = s.cul[c]; t += n; x += n * (k.gusta[b] || 1); y += n * (k.hace[b] || 1); } x /= t || 1; y /= t || 1; for (const i in s.fe) { const f = feDe(i); if (!f) continue; const m = D.CREDOS[f.cr].dem[b]; if (m) x *= 1 + (m - 1) * s.fe[i]; } d[b] = x; p[b] = y; } s.dC = d; s.pC = p;
  const k = S.reinos[s.k], ts = Object.values(s.cul).sort((a, b) => b - a)[1] || 0, fs = Object.values(s.fe).sort((a, b) => b - a), f = fe(s); let t = ts > .22 ? ts * 14 : 0; if (fs[1] > .25) t += fs[1] * 18; if (!k.yo && k.cu && cul(s) !== k.cu) t += k.rey.rasgo === "cruel" ? 14 : 5; if (!k.yo && k.fe && f && k.fe !== f.id) t += k.rey.rasgo === "piadoso" || k.rey.rasgo === "cruel" ? 13 : 5; if (s.templo && f && f.id === s.templo) t -= 9; if (k.yo && S.P.fe && f && f.id === S.P.fe) t -= 8; s.iC = t;
}
function calcula() { for (const s of vivosP()) calculaP(s); }
const dem = (s, b) => s.dC ? s.dC[b] || 1 : 1, prod = (s, b) => s.pC ? s.pC[b] || 1 : 1;
/* cuánto se entienden dos reinos por sus costumbres y su fe */
function afin(a, b) { let n = 0; if (a.cu && b.cu) n += a.cu === b.cu ? 1 : C[a.cu].roce.includes(b.cu) ? -1.6 : 0; if (a.fe && b.fe) n += a.fe === b.fe ? 1.5 : -1.3; return n; }
function motivo(a, b) { const fa = feDe(a.fe), fb = feDe(b.fe); if (fa && fb && fa !== fb && rnd() < .55) { a.santa = b.id; return "en nombre de " + fa.n; } if (a.cu && b.cu && a.cu !== b.cu && rnd() < .3) return elige(["porque se burlaron de sus costumbres", "por una fiesta que terminó mal", "por la forma en que tratan a sus muertos"]); return ""; }

/* ---------- los muertos: cada cultura se despide a su manera, y eso cambia la tierra ---------- */
function entierro(s, e) {
  const S = Q.S, c = elige(Object.keys(s.cul).concat(cul(s), cul(s))), m = C[c].muertos, f = fe(s), q = () => { const l = []; V.ronda(s, 5, (q, d) => { if (d > 2) l.push(q); }); return elige(l); };
  const modo = f && D.CREDOS[f.cr].muertos && rnd() < s.fe[f.id] ? D.CREDOS[f.cr].muertos : m; if (rnd() > e * .22) return;
  if (modo === "tierra") { if (s.campos.length) V.abona(elige(s.campos), 1); }
  else if (modo === "rio") V.ronda(s, 3, v => { if (S.orig[v] === T.RIO && rnd() < .12) V.ensucia(v, 9 + e * 3, "los funerales de " + s.n); });
  else if (modo === "arbol") { for (let i = 0; i < 9; i++) { const v = q(); if ((S.ter[v] === T.PASTO || S.ter[v] === T.TALADO) && !S.sobre[v]) { V.vuelve(v, T.BOSQUE); break; } } }
  else if (modo === "fuego") { s.st.madera = Math.max(0, s.st.madera - .25); if (s.campos.length && rnd() < .3) V.abona(elige(s.campos), 1); }
}

/* ---------- las ideas viajan ---------- */
function viaja(o, d) { if (!o.cul || !d.cul) return; const f = fe(o); if (f && rnd() < .5) mezcla(d.fe, f.id, .006 * o.fe[f.id] * (D.CREDOS[f.cr].celo || 1)); if (rnd() < .3) mezcla(d.cul, cul(o), .003); }
function llegan(o, d, n) { if (!o.cul || !d.cul) return; const p = Math.min(.5, n / (d.pop + n)); mezcla(d.cul, cul(o), p); const f = fe(o); if (f) mezcla(d.fe, f.id, p * o.fe[f.id]); }

const fiel = f => { let n = 0; for (const s of vivosP()) n += s.pop * (s.fe[f.id] || 0); return n; };
function mensual() {
  const S = Q.S, ps = vivosP();
  for (const s of ps) {
    const c = cul(s), k = S.reinos[s.k]; mezcla(s.cul, c, .004); if (k.cu && k.cu !== c) mezcla(s.cul, k.cu, .005); const f = fe(s); if (f) { mezcla(s.fe, f.id, s.templo === f.id ? .012 : .004); if (k.fe && k.fe !== f.id) mezcla(s.fe, k.fe, k.rey.rasgo === "piadoso" ? .02 : .006); }
    const c2 = cul(s); if (c2 !== c) cron("En " + s.n + " ya se vive más a la manera " + C[c2].adj + " que a la " + C[c].adj + ".", "cultura");
    /* en la desgracia, la gente busca respuestas */
    if ((s.peste || s.mal > .35 || s.hambre > .25) && rnd() < .25) { const l = S.fes.filter(x => fiel(x) > 5), x = l.length && elige(l.concat(f ? [f] : [])); if (x) { mezcla(s.fe, x.id, .1); if (rnd() < .2) cron("Con la desgracia encima, en " + s.n + " muchos se vuelcan hacia " + x.n + ".", "cultura"); } }
    if (f && !s.templo && s.fe[f.id] > .5 && s.oro > 350 && rnd() < .09) { s.templo = f.id; s.oro -= 250; cron("Levantan en " + s.n + " un templo de " + f.n + ".", "cultura"); }
    if (s.templo && (!f || f.id !== s.templo) && (s.fe[s.templo] || 0) < .2 && rnd() < .3) { const v = feDe(s.templo); s.templo = 0; s.ira += 9; cron("En " + s.n + " echan abajo el templo de " + (v ? v.n : "los antiguos") + ".", "cultura"); }
    /* minorías maltratadas */
    const t2 = Object.keys(s.cul).sort((a, b) => s.cul[b] - s.cul[a])[1]; if (t2 && s.cul[t2] > .25 && s.ira > 38 && C[c].roce.includes(t2) && rnd() < .06) { s.pop *= .96; s.cul[t2] *= .5; s.ira += 7; V.muertos(s.x, s.y, s.pop * .015, "los disturbios de " + s.n, s); cron("Noche de piedras en " + s.n + ". Persiguen a la gente de costumbres " + C[t2].adjp + ", y muchas familias se van.", "cultura"); Q.refugiar(s, .08); }
    if (Q.estacion() === C[c].mes && S.dia % 120 < 30 + C[c].mes * 30 && s.fiD !== Q.anio() && !s.peste && s.hambre < .2) { s.fiD = Q.anio(); fiesta(s, c); }
    calculaP(s);
  }
  for (const k of Q.vivosR()) { const c = S.pueblos[k.cap]; if (!c) continue; k.cu = cul(c); const f = fe(c); if (f && k.fe !== f.id && rnd() < (k.rey.rasgo === "piadoso" ? .3 : .1)) { const v = feDe(k.fe); k.fe = f.id; if (S.dia > 60) cron((k.rey.f ? "La reina " : "El rey ") + k.rey.n + " de " + k.n + " abraza " + f.n + (v ? " y abandona " + v.n : "") + ".", "cultura"); } }
  /* cismas: una fe muy grande se parte */
  if (S.fes.length < 8) for (const f of S.fes) { if (S.dia - f.d < 700 || fiel(f) < ps.reduce((a, s) => a + s.pop, 0) * .3 || rnd() > .02) continue; const l = ps.filter(s => (s.fe[f.id] || 0) > .5 && s.id !== f.o).sort((a, b) => b.ira - a.ira)[0]; if (!l) continue; const n = nuevaFe(f.cr, { n: elige(D.CISMAS)(f.n, ("de " + f.n[0].toLowerCase() + f.n.slice(1)).replace(/^de el /, "del ")), o: l.id }); l.fe[n.id] = l.fe[f.id] * .8; l.fe[f.id] *= .2; l.templo = l.templo ? n.id : 0; cron("Los de " + l.n + " dicen que " + f.n + " perdió el rumbo. Nace " + n.n + ".", "cultura"); break; }
  /* cuando casi todos creen lo mismo, alguien empieza a decir otra cosa */
  if (S.fes.filter(f => !f.fin).length < 3 && rnd() < .12) { const u = Object.keys(D.CREDOS).filter(c => !S.fes.some(f => f.cr === c && !f.fin)), s = ps.slice().sort((a, b) => b.ira - a.ira)[ent(0, 2)]; if (u.length && s && S.fes.length < 14) { const f = nuevaFe(elige(u), { o: s.id }); mezcla(s.fe, f.id, .45); for (const o of ps) if (o !== s && dist(o, s) < 18) mezcla(o.fe, f.id, .2); cron("En " + s.n + " alguien sueña algo raro y lo cuenta en la plaza. Así empieza " + f.n + ".", "cultura"); } }
  for (const f of S.fes) if (!f.fin && !f.tuya && S.dia - f.d > 200 && fiel(f) < 6) { f.fin = S.dia; cron("Se apaga la última vela de " + f.n + ". Ya nadie recuerda bien qué creían.", "cultura"); }
  /* tu propia fe paga diezmo */
  const P = S.P, m = feDe(P.fe); if (m && !P.obs) { const g = Math.round(fiel(m) * .06); P.oro += g; m.ult = g; for (const k of Q.vivosR()) if (k.fe && k.fe !== m.id && (k.rey.rasgo === "piadoso" || k.rey.rasgo === "cruel") && rnd() < .12) { Q.masRep(k.id, -9); const s = ps.find(s => s.k === k.id && s.fe[m.id] > .1); if (s) { s.fe[m.id] *= .6; Q.aviso(k.n + " persigue a los fieles de " + m.n + " en " + s.n + "."); } } }
}
function fiesta(s, c) {
  const S = Q.S, K = C[c]; s.ira = Math.max(0, s.ira - 9); for (const b in K.fiesta.usa) s.st[b] = Math.max(0, s.st[b] - s.pop * K.fiesta.usa[b]); if (c === "bosque") { let n = 0; V.ronda(s, 6, q => { if (S.ter[q] === T.TALADO && rnd() < .35) { V.vuelve(q, T.BOSQUE); n++; } }); } if (c === "ribera") V.ronda(s, 3, q => { if (S.orig[q] === T.RIO && S.agua[q]) S.agua[q].n *= .4; }); if (c === "cumbre" && s.st.hierro > 3) { s.st.herramientas += 2; s.st.hierro -= 1.5; } if (c === "viento") s.pop += 2;
  s.fi = { d: S.dia, h: S.dia + 14, c }; if (rnd() < .12) cron(K.fiesta.t.replace("@", s.n), "cultura"); const L = raiz.QL; if (L && S.social) { const l = S.gente.filter(p => p.en === s.id && !p.comp && !p.muerto); if (l.length > 1) { for (const a of l) for (const b of l) if (a !== b) L.siente(a, b, 5, 1); L.cuenta(l.slice(0, 3).map(p => p.n).join(" y ") + " celebran juntos " + K.fiesta.n + " en " + s.n + ".", 0, ...l.slice(0, 3)); } }
}
function dia() { const S = Q.S; if (!S.fes) return; if (S.dia % 30 === 7) mensual(); else if (S.dia % 10 === 0) calcula(); }

/* ---------- lo que puedes hacer con la fe ---------- */
const costoFe = () => 700;
function fundaFe(credo, n) { const S = Q.S, P = S.P, s = Q.lugar(); if (P.fe) return { ok: 0, m: "Ya fundaste una fe." }; if (!s) return { ok: 0, m: "Debes estar en un pueblo." }; if (P.rango < 1) return { ok: 0, m: "Nadie sigue a un buhonero. Vuelve cuando seas Comerciante." }; if (P.oro < costoFe()) return { ok: 0, m: "Cuesta " + costoFe() + "." }; P.oro -= costoFe(); const f = nuevaFe(credo, { n: (n || elige(D.CREDOS[credo].n)).slice(0, 26), o: s.id, tuya: 1, col: "#e9b94f" }); P.fe = f.id; mezcla(s.fe, f.id, .35); calculaP(s); cron("Un mercader reúne gente en la plaza de " + s.n + " y nace " + f.n + ".", "tu"); return { ok: 1, m: "Nace " + f.n + ". Cada fiel te dará una moneda de vez en cuando." }; }
function predica(id) { const S = Q.S, P = S.P, s = Q.lugar(), f = feDe(id); if (!s || !f) return { ok: 0, m: "" }; if (P.oro < 80) return { ok: 0, m: "Cuesta 80." }; P.oro -= 80; mezcla(s.fe, f.id, .12 + rnd() * .1); const k = S.reinos[s.k]; if (k.fe && k.fe !== f.id && rnd() < .4) { Q.masRep(k.id, -7); calculaP(s); return { ok: 1, m: "La plaza se llena. A la corona de " + k.n + " no le hace ninguna gracia." }; } calculaP(s); return { ok: 1, m: "La plaza se llena. " + Math.round(s.fe[f.id] * 100) + " de cada 100 ya siguen " + f.n + "." }; }
function ofrenda(n) { const S = Q.S, P = S.P, s = Q.lugar(), f = feDe(s.templo); if (!f) return { ok: 0, m: "No hay templo." }; if (P.oro < n) return { ok: 0, m: "No te alcanza." }; P.oro -= n; mezcla(s.fe, f.id, .02); for (const k of Q.vivosR()) if (k.fe === f.id) Q.masRep(k.id, n * .06); P.casos.forEach(c => { if (!c.cerrado && c.s === s.id) c.pista *= .8; }); return { ok: 1, m: "Los fieles de " + f.n + " rezan por ti, en todos los reinos donde hay." }; }

raiz.QC = { iniciar, completa, hereda, dem, prod, afin, motivo, entierro, viaja, llegan, dia, cul, fe, feDe, fiel, mezcla, calculaP, nuevaFe, fundaFe, predica, ofrenda, costoFe, mensual };
if (typeof module !== "undefined") module.exports = raiz.QC;
})(typeof window !== "undefined" ? window : globalThis);
