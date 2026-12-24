/* Quinto Reino: la vida del mundo. Suelo, muertos, agua, bosques, animales, bestias y pueblos que nacen.
   Cada sistema toca solo unas pocas cosas. Lo interesante aparece cuando se cruzan. */
(function (raiz) {
"use strict";
const Q = raiz.QR || require("./motor.js"), D = raiz.QD || require("./datos.js"), I = Q._, { W, H, N, T } = Q;
const { rnd, ent, elige, lim, dist, idx, cron, efecto } = Q, dentro = I.dentro;
const V4 = [[1, 0], [-1, 0], [0, 1], [0, -1]], NORMAL = 12;
const mundo = k => Q.S.rasgos.includes(k), px = q => q % W, py = q => (q / W) | 0, P2 = q => ({ x: q % W, y: (q / W) | 0 });
const de = t => ("de " + t).replace(/^de el /, "del ");
const vec = (q, f) => { const x = px(q), y = py(q); for (const [a, b] of V4) if (dentro(x + a, y + b)) f(idx(x + a, y + b)); };
const cercano = (l, p, r) => { let m = r === undefined ? 1e9 : r, o = null; for (const e of l) { const d = dist(e, p); if (d < m) { m = d; o = e; } } return o; };
const vivosP = () => Q.S.pueblos.filter(s => !s.ruina);
const lluvia = () => Q.S.clima === "lluvia" || Q.S.clima === "tormenta";
function cambia(q, t) { const S = Q.S; if (S.ter[q] === t) return; const c = I.COSTO[S.ter[q]], d = I.COSTO[t]; S.ter[q] = t; I.pinta(q); if (d - c > 3) I.estorba(q); }
function vuelve(q, t) { Q.S.orig[q] = t; cambia(q, t); }
function ronda(p, r, f) { for (let y = Math.max(0, p.y - r); y <= Math.min(H - 1, p.y + r); y++) for (let x = Math.max(0, p.x - r); x <= Math.min(W - 1, p.x + r); x++) f(idx(x, y), Math.hypot(x - p.x, y - p.y)); }
let baja = {}; /* hacia dónde corre cada tramo de río; se recalcula al cargar */

/* ---------- comienzo ---------- */
function iniciar() {
  const S = Q.S; S.fert = new Array(N);
  for (let i = 0; i < N; i++) { const t = S.ter[i]; S.fert[i] = t === T.DESIERTO ? 3 : t === T.PANTANO ? 17 : t === T.BOSQUE ? 14 : t === T.COLINA || t === T.NIEVE ? 8 : t === T.RIO || t <= T.ARENA || t === T.MONTE ? 6 : NORMAL + ent(-2, 2); }
  for (let q = 0; q < N; q++) if (S.orig[q] === T.RIO) vec(q, v => { if (S.ter[v] !== T.RIO) S.fert[v] = Math.min(22, S.fert[v] + 4); });
  Object.assign(S, { cad: {}, agua: {}, inund: {}, lava: {}, diques: {}, paso: {}, colmenas: [], bestias: [], colonos: [], gente: [], muertosF: [], batallas: [], mojado: 0, ceniza: 0, viento: [1, 0], pobl: [], ext: {}, fauna: [] });
  S.bosque0 = S.bosqueN = S.ter.filter(t => t === T.BOSQUE).length; S.nf = S.nf || {}; for (const s of S.pueblos) nuevosDatos(s);
  const tierra = []; for (let i = 0; i < N; i++) if (S.dom[i] >= 0) tierra.push(i);
  for (const t in D.ANIM) { const A = D.ANIM[t]; let n = Math.round(A.tope * (t === "lobo" && mundo("lobos") ? .9 : .5)); for (let k = 0; k < 6000 && n > 0; k++) { const q = elige(tierra); if (A.hab && !A.hab.includes(S.ter[q]) || t === "castor" && S.ter[q] !== T.RIO) continue; S.fauna.push(animal(t, q)); n--; } }
  for (let k = 0; k < 3000 && S.colmenas.length < 14; k++) { const q = elige(tierra); if (S.ter[q] === T.BOSQUE && !S.colmenas.some(c => dist(c, P2(q)) < 6)) S.colmenas.push({ x: px(q), y: py(q), n: 1 }); }
  const m = tierra.filter(q => { if (S.ter[q] !== T.MONTE) return false; let n = 0; vec(q, v => { if (S.ter[v] === T.MONTE) n++; }); return n === 4 && S.pueblos.every(s => dist(s, P2(q)) > 7); });
  S.volcan = null; if (m.length && (mundo("volcan") || rnd() < .55)) { const q = elige(m), pr = mundo("volcan"); S.volcan = { x: px(q), y: py(q), t: ent(pr ? 150 : 500, pr ? 420 : 1700), act: 0, fr: [] }; }
  alCargar(); if (raiz.QG) raiz.QG.iniciar(); entorno();
}
function nuevosDatos(s) { const S = Q.S; s.mal = s.mal || 0; s.ratas = .1; s.suc = .15; s.peces = 1; s.sinE = 0; s.inv = s.inv || []; let b = 0; ronda(s, 6, q => { if (S.ter[q] === T.BOSQUE) b++; }); s.b0 = Math.max(12, b); s.lena = 0; }
function alCargar() {
  const S = Q.S, d = {}, cola = []; baja = {};
  for (let q = 0; q < N; q++) if (S.orig[q] === T.RIO) vec(q, v => { if (S.ter[v] <= T.COSTA && !(q in d)) { d[q] = 0; baja[q] = -1; cola.push(q); } });
  for (let i = 0; i < cola.length; i++) vec(cola[i], v => { if (S.orig[v] === T.RIO && !(v in d)) { d[v] = 1; baja[v] = cola[i]; cola.push(v); } });
}
const animal = (t, q) => ({ t, x: px(q), y: py(q), px: px(q), py: py(q), h: ent(0, 20) });

/* ---------- suelo ---------- */
const clase = f => f < 5 ? 0 : f < 18 ? 1 : f < 26 ? 2 : 3;
function abona(q, n) { const S = Q.S; if (!S.fert || S.ter[q] <= T.COSTA) return; const a = S.fert[q]; S.fert[q] = lim(Math.round(a + n), 0, 35); if (clase(a) !== clase(S.fert[q])) I.pinta(q); }
function abonaRonda(p, r, n, pr) { ronda(p, r, (q, d) => { if (d <= r && rnd() < (pr || 1)) abona(q, n * (1 - d / (r + 1.5))); }); }

/* ---------- los muertos: carroña, podredumbre y después trigo ---------- */
function muertos(x, y, n, por, s) {
  const S = Q.S; if (!S.cad) return; if (s) { s.sinE = (s.sinE || 0) + n; s.porE = por; return; } if (n < 1) { if (rnd() > n) return; n = 1; }
  const q = idx(x, y); if (S.ter[q] <= T.COSTA) return; const c = S.cad[q] = S.cad[q] || { n: 0, e: 0, por }; c.n += n; c.por = por;
  if (n > 45) { const l = cercano(vivosP(), { x, y }); S.batallas.push({ x, y, n: Math.round(n), d: S.dia, l: l ? l.n : "el camino" }); if (S.batallas.length > 14) S.batallas.shift(); }
}
function carrona() {
  const S = Q.S, inv = Q.estacion() === 3, moja = lluvia();
  for (const k of Object.keys(S.cad)) {
    const q = +k, c = S.cad[k], p = P2(q); if (!inv) c.e += moja ? 1.5 : 1; /* el frío conserva, la lluvia apura */
    if (S.fuego[q] || S.ter[q] === T.LAVA) { delete S.cad[k]; abona(q, 3); continue; }
    if (c.e > 9 && c.e < 55) {
      for (const s of S.pueblos) if (!s.ruina && dist(s, p) < 5.5) { s.mal = Math.min(1, s.mal + Math.min(.045, c.n * .0011)); s.porMal = "los cuerpos sin enterrar " + de(c.por); if (rnd() < .06) c.n -= Math.min(c.n, s.pop * .04); }
      for (const a of S.ejercitos) if (c.n > 12 && dist(a, p) < 2.2 && rnd() < .2) { const m = a.h * .02; a.h -= m; muertos(a.x, a.y, m, "la fiebre de campamento"); }
      vec(q, v => { if (S.orig[v] === T.RIO) ensucia(v, Math.min(28, c.n * (moja ? .7 : .35)), "los muertos " + de(c.por)); });
    }
    if (c.e < 45 && rnd() < .5) for (const a of S.fauna) if (a.h > 6 && (a.t === "cuervo" || D.ANIM[a.t].come) && dist(a, p) < 1.7) { c.n -= a.t === "cuervo" ? .12 : .5; a.h = 0; }
    if (!inv) c.n -= c.n * .012 + .03; if (rnd() < .05 + c.n * .004) { abona(q, 1 + c.n * .03); if (c.n > 10) vec(q, v => { if (rnd() < .6) abona(v, 1); }); }
    if (c.n < .5) { delete S.cad[k]; abona(q, 2); }
  }
  for (const b of S.batallas) if (!b.flor && S.dia - b.d > 150 && S.dia - b.d < 900 && Q.estacion() === 0 && S.fert[idx(b.x, b.y)] > 17) { b.flor = 1; cron("Donde fue la batalla de " + b.l + " ahora crece el pasto más verde de la región.", "natura"); }
}

/* ---------- agua: lo que cae arriba lo beben abajo ---------- */
function ensucia(q, n, por) { const S = Q.S, a = S.agua[q] = S.agua[q] || { n: 0 }; a.n = Math.min(100, a.n + n); a.por = por; }
function rios() {
  const S = Q.S, moja = lluvia();
  for (let paso = 0; paso < 3; paso++) { const nu = {}; for (const k in S.agua) { const a = S.agua[k], n = a.n * (S.diques[k] ? .45 : moja ? .86 : .93), b = baja[k]; if (n < 3 || b === undefined || b < 0) continue; const v = nu[b]; nu[b] = v ? { n: Math.min(100, Math.max(n, v.n) + Math.min(n, v.n) * .4), por: n > v.n ? a.por : v.por } : { n, por: a.por }; } S.agua = nu; }
  S.mojado = lim(S.mojado + (moja ? S.clima === "tormenta" ? 3 : 1.4 : S.clima === "sequia" ? -1.2 : -.7) + (Q.estacion() === 0 && S.dia % 30 < 12 ? .9 : 0), -30, 30);
  if (S.mojado > (mundo("agua") ? 9 : 15) && rnd() < .16) crecida();
  for (const k in S.inund) if (S.inund[k] <= S.dia) { const q = +k; delete S.inund[k]; if (S.ter[q] === T.INUNDADO) cambia(q, S.orig[q]); abona(q, 4); }
}
function crecida() {
  const S = Q.S, r = Object.keys(baja); if (!r.length) return; let q = +elige(r), n = ent(14, 34); const an = new Set(), toc = new Set(); S.mojado -= 10;
  while (n-- > 0 && q >= 0) {
    if (S.diques[q]) { if (rnd() < .6) break; delete S.diques[q]; I.pinta(q); cron("La crecida revienta un dique de castores.", "natura"); }
    if (S.sobre[q] === 2 && rnd() < .12) { const p = S.puentes.find(p => p.p === q); if (p) { p.roto = S.dia + 70; S.sobre[q] = 3; I.estorba(q); I.pinta(q); } }
    vec(q, v => { an.add(v); if (rnd() < .4) vec(v, u => an.add(u)); }); q = baja[q] === undefined ? -1 : baja[q];
  }
  for (const v of an) {
    const t = S.ter[v]; if (t <= T.COSTA || [T.RIO, T.MONTE, T.COLINA, T.INUNDADO, T.LAVA].includes(t) || S.sobre[v] || S.pueblos.some(s => idx(s.x, s.y) === v)) continue; const s = S.pueblos.find(s => !s.ruina && dist(s, P2(v)) < 3.6); if (s && s.inv.includes("diques")) continue;
    const c = S.cad[v]; if (c) { vec(v, u => { if (S.orig[u] === T.RIO) ensucia(u, c.n, "los muertos " + de(c.por)); }); delete S.cad[v]; }
    S.inund[v] = S.dia + ent(9, 22); delete S.quemas[v]; delete S.fuego[v]; cambia(v, T.INUNDADO); if (s) toc.add(s);
  }
  if (!toc.size) return; for (const s of toc) { s.suc *= .4; s.ratas *= .6; s.mal = Math.min(1, s.mal + .12); s.porMal = "la crecida del río"; const m = s.pop * .012; s.pop -= m; muertos(s.x, s.y, m, "la crecida", s); }
  if (raiz.QX) raiz.QX.crecida([...toc]);
  cron("El río se desborda en " + [...toc].map(s => s.n).slice(0, 3).join(" y ") + ". Se pierde la siembra, pero queda buen barro.", "natura");
}

/* ---------- pueblos y su entorno ---------- */
function entorno() {
  const S = Q.S, moja = lluvia();
  for (const s of S.pueblos) {
    if (s.ruina) continue; const inv = s.inv;
    /* enterrar */
    if (s.sinE > .3) { const e = Math.min(s.sinE, s.pop * .012 * (1 - s.peste * .5)); s.sinE -= e; if (raiz.QC && s.cul) raiz.QC.entierro(s, e); else if (s.campos.length && rnd() < e * .25) abona(elige(s.campos), 1); if (s.sinE > s.pop * .05) { s.mal = Math.min(1, s.mal + .012); s.porMal = "los muertos sin enterrar " + de(s.porE || "la guerra"); } }
    /* mugre, ratas y enfermedad */
    const le = inv.includes("letrinas") ? .45 : 1; s.suc = lim(s.suc + (lim(s.pop / 560, 0, 1) * le - s.suc) * .01 - (moja ? .008 : 0), 0, 1);
    if (moja && s.suc > .3 && rnd() < .12) ronda(s, 3, q => { if (S.orig[q] === T.RIO && rnd() < .25) ensucia(q, s.suc * 26, "la mugre de " + s.n); });
    const zo = S.fauna.some(a => a.t === "zorro" && dist(a, s) < 6), gr = lim((s.st.trigo + s.st.pan) / (s.pop * .3 + 1), 0, 1.4); s.ratas = lim(s.ratas + (gr * (.25 + s.suc) * le * (zo ? .45 : 1) - s.ratas) * .012, 0, 1); s.st.trigo *= 1 - s.ratas * .009; s.st.pan *= 1 - s.ratas * .006;
    if (!inv.includes("acueducto")) { let peor = null; ronda(s, 3, q => { const a = S.agua[q]; if (a && (!peor || a.n > peor.n)) peor = a; }); if (peor && peor.n > 8 && peor.por !== "la mugre de " + s.n) { s.mal = Math.min(1, s.mal + peor.n * .001); s.porMal = "el agua del río, que baja con " + peor.por; s.peces = Math.max(.15, s.peces - peor.n * .0003); } }
    if (s.mal > 0) {
      const med = Math.min(s.st.medicina, s.mal * .25); s.st.medicina -= med; s.mal = Math.max(0, s.mal - .0045 - med * .05 - (inv.includes("hospital") ? .006 : 0) - (s.hambre < .05 ? .002 : 0) + s.suc * .003 + (s.ratas > .55 ? .003 : 0)); const m = s.pop * s.mal * .0009; s.pop -= m; muertos(s.x, s.y, m, "la fiebre", s);
      if (s.mal > .3 && !s.avisoM) { s.avisoM = 1; cron("Fiebres en " + s.n + " por " + (s.porMal || "la mugre") + ".", "peste"); } if (s.mal < .08) s.avisoM = 0; if (s.mal > .5 && rnd() < .004 + s.ratas * .006) Q.contagiar(s, null);
    } else if (s.suc > .6 && s.ratas > .6 && rnd() < .0012) { s.porMal = "las ratas"; Q.contagiar(s, null); }
    s.peces = lim(s.peces + (1.12 - s.peces) * .006 - (s.pr.pescado || 0) * .0009, .1, 1.5);
    /* la tierra se cansa y se abona */
    if (S.dia % 6 === s.id % 6 && s.campos.length) {
      let f = 0; for (const q of s.campos) { f += S.fert[q]; if (S.ter[q] === T.TRIGO && rnd() < .085 * D.COSECHA[Q.estacion()] * (inv.includes("rotacion") ? .5 : 1)) abona(q, -1); } if (rnd() < s.pop / 700) abona(elige(s.campos), 1);
      s.abejas = S.colmenas.some(c => c.n > .3 && dist(c, s) < 9); s.fert = f / s.campos.length; s.fF = lim(.5 + .5 * s.fert / NORMAL, .45, 1.75) * (inv.includes("arado") ? 1.15 : 1) * (s.abejas ? 1.06 : .97) * (S.ceniza > 0 ? .6 : 1);
    }
    if ((S.dia + s.id * 7) % 60 === 0) mudaCampos(s);
    /* leña */
    if ((S.dia + s.id) % 9 === 0) {
      const l = []; ronda(s, 6, q => { if (S.ter[q] === T.BOSQUE) l.push(q); }); const b = s.bos = l.length; s.fB = lim(.3 + .75 * b / s.b0, .3, 1.2); s.lena += (s.pr.madera || 0) * 9 * lim(s.pop / s.pop0, .2, 1.4) * s.fB;
      if (s.lena > 60) l.sort((a, c) => dist(P2(a), s) - dist(P2(c), s)); while (s.lena > 60 && l.length) { s.lena -= 60; vuelve(l.splice(Math.min(l.length - 1, ent(0, 3)), 1)[0], T.TALADO); }
      if (b < s.b0 * .22 && s.b0 > 25 && !s.avisoB) { s.avisoB = 1; cron("En " + s.n + " ya casi no quedan árboles que cortar.", "natura"); } if (b > s.b0 * .5) s.avisoB = 0;
      let ov = 0; for (const a of S.fauna) if (a.t === "oveja" && dist(a, s) < 11) ov++; s.fO = lim(.65 + ov * .13, .65, 1.35);
    }
    if (rnd() < .012) caceria(s);
  }
}
/* los campos se mudan a la mejor tierra: por eso terminan sembrando viejos campos de batalla */
function mudaCampos(s) {
  const S = Q.S, c = []; ronda(s, 5, (q, d) => { if (d > 1.9 && !S.sobre[q] && !S.cad[q] && [T.PASTO, T.TALADO, T.BASALTO].includes(S.ter[q]) && !S.sitios.some(l => idx(l.x, l.y) === q)) c.push([S.fert[q] - d * .7, q]); }); c.sort((a, b) => b[0] - a[0]);
  const siembra = q => { vuelve(q, T.TRIGO); const b = S.batallas.find(b => b.flor !== 2 && S.dia - b.d > 100 && Math.hypot(b.x - px(q), b.y - py(q)) < 2.2); if (b) { b.flor = 2; cron("En " + s.n + " siembran sobre el campo de batalla de " + b.l + ". Nunca vieron espigas tan altas.", "natura"); } };
  const p = s.campos.filter(q => S.ter[q] === T.TRIGO).sort((a, b) => S.fert[a] - S.fert[b]); let n = 0;
  while (n < 2 && c[n] && p[n] !== undefined && c[n][0] > S.fert[p[n]] + 3) { s.campos.splice(s.campos.indexOf(p[n]), 1, c[n][1]); vuelve(p[n], T.PASTO); siembra(c[n][1]); n++; }
  const q0 = Math.round(lim((s.pr.trigo || .2) * 9 * lim(s.pop / s.pop0, .5, 1.4), 3, 16)); if (s.campos.length < q0 && c[n]) { s.campos.push(c[n][1]); siembra(c[n][1]); }
}
function caceria(s) {
  const S = Q.S, l = S.fauna.filter(a => a.t !== "cuervo" && a.t !== "castor" && a.t !== "oveja" && dist(a, s) < 8); if (!l.length) return; const pel = l.filter(a => a.t === "lobo" || a.t === "oso");
  if (pel.length > 3 || (s.miedo || 0) > 1) { if ((s.miedo || 0) > 1 && pel.length) cron("En " + s.n + " organizan una batida contra los lobos.", "natura"); for (const a of pel) if (rnd() < (s.inv.includes("trampas") ? .8 : .5)) { a.muerto = 1; s.st.telas += .7; } s.miedo = 0; return; }
  elige(l).muerto = 1; s.st.telas += .5; if (s.hambre > .05) s.hambre *= .85;
}

/* ---------- vegetación: cada día se revisan casillas al azar ---------- */
function verde() {
  const S = Q.S, sel = mundo("selva") ? 3 : 1, sq = S.clima === "sequia"; if (S.dia % 30 === 0) S.bosqueN = S.ter.filter(t => t === T.BOSQUE).length; const lleno = S.bosqueN > S.bosque0 * (sel > 1 ? 1.7 : 1.2);
  for (let i = 0; i < 950; i++) {
    const q = ent(0, N - 1), t = S.ter[q]; if (t <= T.ARENA || t === T.RIO || t === T.MONTE) continue; const f = S.fert[q]; let bo = 0, ag = 0; vec(q, v => { if (S.ter[v] === T.BOSQUE) bo++; if (S.orig[v] === T.RIO || S.ter[v] === T.PANTANO) ag++; });
    const nor = S.orig[q] === T.DESIERTO ? 3 : t === T.BOSQUE ? 14 : t === T.COLINA || t === T.NIEVE ? 8 : NORMAL + ag; if (f < nor && rnd() < .035) abona(q, 1); else if (f > nor && rnd() < .03) abona(q, -1);
    if (t === T.TALADO && !S.sobre[q]) { if (rnd() < .1 * sel * f / NORMAL) vuelve(q, bo || rnd() < .3 ? T.BOSQUE : T.PASTO); }
    else if (t === T.PASTO && !S.sobre[q]) { if (!lleno && bo > 1 && rnd() < .012 * sel * f / NORMAL && !S.pueblos.some(s => !s.ruina && dist(s, P2(q)) < 4)) vuelve(q, T.BOSQUE); else if (f <= 3 && rnd() < (sq ? .1 : .02)) vuelve(q, T.SECO); }
    else if (t === T.SECO) { if ((f >= 7 || ag) && rnd() < .08) vuelve(q, T.PASTO); else if (sq) vec(q, v => { if (rnd() < .2) abona(v, -1); }); }
    else if (t === T.DESIERTO && f > 11 && rnd() < .06) vuelve(q, T.PASTO);
    else if (t === T.BASALTO && rnd() < .03) { S.fert[q] = 30; vuelve(q, T.PASTO); }
    if (sel > 1 && S.sobre[q] === 1 && bo > 2 && !S.paso[q] && rnd() < .02) { S.sobre[q] = 0; I.pinta(q); }
  }
  /* de tanto pasar, aparece un camino */
  for (const e of S.caravanas) pisa(e); for (const e of S.colonos) pisa(e); if (S.P && S.P.r) pisa(S.P); if (S.dia % 20 === 0) for (const k in S.paso) { S.paso[k] = Math.round(S.paso[k] * 8) / 10; if (S.paso[k] < .3) delete S.paso[k]; }
  for (const k in S.lava) if (S.lava[k] <= S.dia) { delete S.lava[k]; vuelve(+k, T.BASALTO); }
  if (S.ceniza > 0) S.ceniza--; if (S.dia % 11 === 0) S.viento = elige([[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]]);
  for (const c of S.colmenas) { c.n = lim(c.n + (S.ter[idx(c.x, c.y)] === T.BOSQUE ? Q.estacion() === 3 ? -.002 : .004 : -.02) * (S.ceniza ? -1 : 1), 0, 1); if (c.n <= 0 || rnd() < .0015) { const o = c.x + ent(-9, 9), u = c.y + ent(-9, 9); if (dentro(o, u) && S.ter[idx(o, u)] === T.BOSQUE) { c.x = o; c.y = u; c.n = .3; } } }
}
function pisa(e) { const S = Q.S, q = idx(e.x, e.y); if (S.ter[q] === T.RIO || S.ter[q] === T.TRIGO) return; S.paso[q] = (S.paso[q] || 0) + 1; if (!S.sobre[q] && S.paso[q] > 7) { S.sobre[q] = 1; if (S.ter[q] === T.BOSQUE) vuelve(q, T.PASTO); I.pinta(q); } }

/* ---------- animales ---------- */
function animales() {
  const S = Q.S, n = {}, nac = [], es = Q.estacion(), cub = {}, pz = []; for (const a of S.fauna) { n[a.t] = (n[a.t] || 0) + 1; const k = (a.x >> 3) * 100 + (a.y >> 3); (cub[k] = cub[k] || []).push(a); }
  for (const k in S.cad) if (S.cad[k].e < 45) pz.push({ x: k % W, y: (k / W) | 0, n: S.cad[k].n });
  const carne = (a, r) => { let m = r, o = null; for (const c of pz) { const d = dist(c, a) - Math.min(6, c.n * .1); if (d < m) { m = d; o = c; } } return o; };
  const cerca = (a, f, r) => { let m = r, o = null; const cx = a.x >> 3, cy = a.y >> 3; for (let y = cy - 1; y <= cy + 1; y++) for (let x = cx - 1; x <= cx + 1; x++) for (const b of cub[x * 100 + y] || []) if (!b.muerto && b !== a && f(b)) { const d = dist(a, b); if (d < m) { m = d; o = b; } } return o; };
  for (const a of S.fauna) {
    a.px = a.x; a.py = a.y; if (a.muerto) continue; const A = D.ANIM[a.t], q = idx(a.x, a.y), ap = n[a.t] / A.tope; let dx = ent(-1, 1), dy = ent(-1, 1); a.h++; const hacia = (o, k) => { dx = Math.sign(o.x - a.x) * (k || 1); dy = Math.sign(o.y - a.y) * (k || 1); };
    if (A.herb) {
      if (rnd() < .4) dx = dy = 0; const p = A.sus && rnd() < .6 && cerca(a, b => D.ANIM[b.t].come && D.ANIM[b.t].come.includes(a.t), 3.2); if (p) hacia(p, -1);
      if (S.fert[q] > 4 || S.ter[q] === T.BOSQUE) a.h = Math.max(0, a.h - 3); if (rnd() < .012) abona(q, -1); if (rnd() < .01) abona(q, 1); if (a.h > 40 && rnd() < .1) a.muerto = 2;
      if (rnd() < A.nace * (es === 0 ? 2.4 : es === 3 ? .1 : .7) * (1 - ap) * lim(S.fert[q] / NORMAL, .3, 1.7)) nac.push(a);
      if (a.t === "jabali" && S.ter[q] === T.TRIGO && rnd() < .12) { cambia(q, T.PASTO); S.quemas[q] = S.dia + ent(35, 60); } /* hocican los sembrados */
      if (a.t === "ciervo" && ap > .8 && S.ter[q] === T.TALADO && rnd() < .05) vuelve(q, T.PASTO); /* demasiados ciervos no dejan volver al bosque */
    } else if (a.t === "cuervo") {
      const c = (a.h > 4 && carne(a, 34)) || cercano(S.ejercitos, a, 26); if (c) { dx = lim(c.x + ent(-2, 2) - a.x, -4, 4); dy = lim(c.y + ent(-2, 2) - a.y, -4, 4); } else { dx = ent(-3, 3); dy = ent(-3, 3); } if (a.h > 25 && rnd() < .2) a.h -= 15; if (a.h < 5 && rnd() < A.nace * (1 - ap)) nac.push(a);
    } else if (a.t === "castor") castor(a, q, nac, A, ap);
    else {
      if (a.h > 10) {
        const c = carne(a, 7), o = c || cerca(a, b => A.come.includes(b.t) && !(b.t === "oveja" && a.h < 28), A.ve);
        if (o) { hacia(o); if (!c && dist(a, o) < 2.3 && rnd() < (o.t === "jabali" ? .4 : .7)) { o.muerto = 1; a.h = 0; dx = o.x - a.x; dy = o.y - a.y; } }
        else if (a.t === "zorro" && a.h > 30) { const s = cercano(S.pueblos, a, 12); if (s && !s.ruina) { hacia(s); if (dist(a, s) < 3) { a.h = 0; s.ratas = Math.max(0, s.ratas - .05); } } }
        else if (a.h > 55) hambriento(a, hacia);
      }
      if (a.h < 26 && rnd() < A.nace * 1.7 * (1 - ap) * (es === 3 ? .3 : 1)) nac.push(a); if (a.h > A.aguanta && rnd() < .08) a.muerto = 2;
      if (a.t === "oso" && a.h > 15) { const c = cercano(S.colmenas, a, 2); if (c) { c.n -= .25; a.h = 0; } }
    }
    const x = a.x + dx, y = a.y + dy; if (dentro(x, y)) { const v = idx(x, y), t = S.ter[v]; if (A.vuela || A.hab.includes(t) && !S.fuego[v]) { a.x = x; a.y = y; } }
    const v = idx(a.x, a.y); if (!A.vuela && (S.fuego[v] && rnd() < .45 || S.ter[v] === T.LAVA || S.ter[v] === T.INUNDADO && rnd() < .03)) a.muerto = 2; if (rnd() < .0007) a.muerto = 2;
  }
  for (const a of S.fauna) if (a.muerto === 2 && a.t !== "conejo" && a.t !== "cuervo") muertos(a.x, a.y, 1, "un animal"); S.fauna = S.fauna.filter(a => !a.muerto); for (const a of nac) if (S.fauna.length < 340) S.fauna.push(animal(a.t, idx(a.x, a.y)));
  if (S.dia % 60 === 0) censo();
}
const ADIOS = { conejo: "No queda un solo conejo", ciervo: "Desaparecen los ciervos", oveja: "Se pierde la última oveja", jabali: "Ya nadie ve jabalíes", caballo: "Desaparecen los caballos salvajes", castor: "Muere el último castor", zorro: "Se acaban los zorros, y las ratas lo celebran", lobo: "Muere el último lobo. Los ciervos se multiplican", oso: "No quedan osos en los bosques", cuervo: "Se van los cuervos. Es buena señal" };
function censo() {
  const S = Q.S, c = {}; for (const t in D.ANIM) c[t] = 0; S.fauna.forEach(a => c[a.t]++); S.pobl.push(Object.assign({ bosque: S.bosqueN }, c)); if (S.pobl.length > 90) S.pobl.shift();
  for (const t in D.ANIM) { const A = D.ANIM[t], e = S.ext[t]; if (!c[t] && !e) { S.ext[t] = S.dia; cron(ADIOS[t] + ".", "natura"); } else if (c[t] < A.tope * .12 && (!e || S.dia - e > 200) && rnd() < .5) { delete S.ext[t]; let k = 4; for (let i = 0; i < 2500 && k; i++) { const q = ent(0, N - 1); if (S.dom[q] >= 0 && (!A.hab || S.ter[q] === A.hab[0])) { S.fauna.push(animal(t, q)); k--; } } if (e) cron("Vuelven a verse: " + A.n.toLowerCase() + ". Llegaron de lejos.", "natura"); } }
}
/* sin presas, los lobos salen al camino y bajan al pueblo */
function hambriento(a, hacia) {
  const S = Q.S, c = cercano(S.caravanas.concat(S.refugiados, S.colonos), a, 5); if (c) { hacia(c); if (dist(a, c) < 1.6 && rnd() < .3) { a.h = 0; if (c.n) c.n = Math.max(1, c.n - 1); else c.q *= .8; muertos(c.x, c.y, 1, "los lobos"); } return; }
  const s = cercano(S.pueblos, a, 16); if (!s || s.ruina) return; hacia(s); if (dist(a, s) < 4 && rnd() < (s.inv.includes("trampas") ? .04 : .16)) { a.h = 0; s.pop -= 1; s.ira += .8; s.miedo = (s.miedo || 0) + 1; if (s.miedo === 2 && (s.avMi || 0) < S.dia) { s.avMi = S.dia + 200; cron("Sin presas en el bosque, los lobos bajan a " + s.n + ".", "natura"); } }
}
/* los castores cierran ríos: nace un pantano, hay más peces y el agua sale más limpia */
function castor(a, q, nac, A, ap) {
  const S = Q.S; if (S.ter[q] === T.RIO || S.ter[q] === T.PANTANO) a.h = Math.max(0, a.h - 3); if (rnd() < A.nace * (1 - ap)) nac.push(a); if (a.h > 60 && rnd() < .05) a.muerto = 2;
  if (S.ter[q] !== T.RIO || S.sobre[q] || S.diques[q] || rnd() > .012) return; const dq = Object.keys(S.diques); let b = 0; ronda(a, 2, v => { if (S.ter[v] === T.BOSQUE) b++; }); if (b < 3 || dq.length > 8 || dq.some(k => dist(P2(+k), a) < 7) || S.pueblos.some(s => !s.ruina && dist(s, a) < 4)) return;
  S.diques[q] = S.dia; I.pinta(q); let k = 0; ronda(a, 2, (v, d) => { if (d > 0 && k < 7 && !S.sobre[v] && [T.PASTO, T.TALADO, T.BOSQUE].includes(S.ter[v]) && rnd() < .6) { vuelve(v, T.PANTANO); abona(v, 5); k++; } }); const s = cercano(vivosP(), a, 12); if (s) { s.peces = Math.min(1.5, s.peces + .3); cron("Unos castores cierran el río cerca de " + s.n + ". Se forma un pantano lleno de peces.", "natura"); }
}

/* ---------- volcán ---------- */
function volcan() {
  const S = Q.S, v = S.volcan; if (!v) return;
  if (!v.act) {
    if (--v.t === 12) cron("La montaña humea. Los animales se alejan.", "natura"); if (v.t > 0) return;
    v.act = ent(9, 15); v.fr = [idx(v.x, v.y)]; S.ceniza = ent(40, 85); efecto(v.x, v.y, "fuego"); cron("¡El volcán entra en erupción cerca de " + cercano(vivosP(), v).n + "! El cielo se oscurece y las cosechas se enfrían.", "desastre"); abonaRonda(v, 20, 4, .3); for (const o of vivosP()) if (dist(o, v) < 13) Q.refugiar(o, .15); return;
  }
  const fr = []; for (const q of v.fr) { if (!S.lava[q]) { S.lava[q] = S.dia + ent(20, 45); delete S.fuego[q]; delete S.inund[q]; delete S.quemas[q]; S.sobre[q] = 0; vuelve(q, T.LAVA); I.estorba(q); } const c = []; vec(q, u => { if (!S.lava[u] && S.ter[u] > T.COSTA && S.ter[u] !== T.RIO && !S.pueblos.some(s => idx(s.x, s.y) === u)) { c.push(u); I.encender(u, 5); } }); if (c.length) { fr.push(elige(c)); if (rnd() < .35) fr.push(elige(c)); } }
  v.fr = [...new Set(fr)].slice(0, 7);
  for (const s of vivosP()) if (v.fr.some(q => dist(P2(q), s) < 2.5)) { v.fr = v.fr.filter(u => dist(P2(u), s) >= 2.5); const m = s.pop * .2; s.pop -= m; muertos(s.x, s.y, m, "la lava", s); s.muro = Math.max(0, s.muro - 1); cron("La lava alcanza las casas de " + s.n + ".", "desastre"); Q.refugiar(s, .3); }
  if (--v.act <= 0) { v.act = 0; v.fr = []; v.t = mundo("volcan") ? ent(380, 800) : ent(1500, 3200); }
}

/* ---------- tornados y bestias ---------- */
const NB = { coloso: ["Peñasco Viejo", "Mamá Cumbre", "El Que Bosteza", "Tronador"], serpiente: ["La Trenza", "Lengua Fría", "Doña Meandro", "La Sin Fondo"] };
function nuevaBestia(t, p) {
  const S = Q.S; if (S.bestias.length > 4 || S.bestias.some(b => b.t === t)) return null; let q = null; const ok = { coloso: T.MONTE, serpiente: T.RIO, ciervo: T.BOSQUE, enjambre: T.PASTO, tornado: T.PASTO }[t];
  if (p) q = idx(p.x, p.y); else for (let i = 0; i < 4000; i++) { const c = ent(0, N - 1); if (S.dom[c] >= 0 && S.ter[c] === ok) { q = c; break; } } if (q === null) return null;
  const b = { id: I.nid(), t, x: px(q), y: py(q), px: px(q), py: py(q), vida: { coloso: 160, serpiente: 80, ciervo: 60, enjambre: 30, tornado: 1 }[t], d: S.dia, h: 0, n: NB[t] ? elige(NB[t]) : D.BESTIAS[t].n }; if (t === "enjambre") b.fin = S.dia + ent(16, 30); if (t === "tornado") b.fin = S.dia + ent(6, 13); S.bestias.push(b);
  cron({ coloso: "Una ladera se pone de pie y empieza a caminar. Le dicen " + b.n + ".", serpiente: "Algo enorme nada río abajo. Lo llaman " + b.n + ".", ciervo: "Ven un ciervo cubierto de musgo. Los brotes nacen en sus huellas.", enjambre: "Se levanta una nube de langostas.", tornado: "Un tornado baja del cielo cerca de " + cercano(vivosP(), b).n + "." }[t], t === "tornado" ? "desastre" : "bestia"); return b;
}
function bestias() {
  const S = Q.S, k = mundo("bestias") ? 3 : 1, es = Q.estacion();
  if (S.dia % 30 === 0 && S.dia > 90) { for (const t of ["coloso", "serpiente", "ciervo"]) if (rnd() < .013 * k) nuevaBestia(t); if (es === 1 && rnd() < .07) nuevaBestia("enjambre"); if (es < 3 && rnd() < .05) nuevaBestia("tornado"); }
  const pierde = q => { cambia(q, T.QUEMADO); S.quemas[q] = S.dia + ent(30, 60); };
  for (const b of S.bestias) {
    b.px = b.x; b.py = b.y; b.h++; if (b.vida <= 0) continue; if (b.fin && b.fin <= S.dia) { b.vida = 0; b.ido = 1; continue; } const q = idx(b.x, b.y), s = cercano(vivosP(), b); if (!s) continue; const ds = dist(s, b);
    const va = (x, y) => { x = Math.round(lim(x, 1, W - 2)); y = Math.round(lim(y, 1, H - 2)); if (S.ter[idx(x, y)] > T.COSTA) { b.x = x; b.y = y; } };
    const golpea = (p, por, txt) => { b.ult = s.id; const m = s.pop * p; s.pop -= m; muertos(s.x, s.y, m, por, s); efecto(s.x, s.y, "batalla"); cron(txt, b.t === "tornado" ? "desastre" : "bestia"); };
    if (b.t === "tornado") {
      va(b.x + S.viento[0] * 2 + ent(-1, 1), b.y + S.viento[1] * 2 + ent(-1, 1)); ronda(b, 1, v => { if (S.ter[v] === T.BOSQUE && rnd() < .7) vuelve(v, T.TALADO); if (S.ter[v] === T.TRIGO) pierde(v); delete S.fuego[v]; });
      S.caravanas = S.caravanas.filter(c => dist(c, b) >= 1.8); for (const a of S.fauna) if (dist(a, b) < 1.5) { a.x = lim(a.x + ent(-9, 9), 0, W - 1); a.y = lim(a.y + ent(-9, 9), 0, H - 1); if (S.ter[idx(a.x, a.y)] <= T.COSTA) a.muerto = 1; }
      if (ds < 2.5 && b.ult !== s.id) { s.muro = Math.max(0, s.muro - 1); golpea(.05, "el tornado", "El tornado arranca los techos de " + s.n + "."); } continue;
    }
    if (b.t === "enjambre") { va(b.x + S.viento[0] + ent(-1, 1), b.y + S.viento[1] + ent(-1, 1)); ronda(b, 1, v => { if (S.ter[v] === T.TRIGO) { pierde(v); b.fin++; } else if (rnd() < .15) abona(v, -1); }); if (S.fauna.some(a => a.t === "cuervo" && dist(a, b) < 3)) b.fin--; if (lluvia()) b.fin--; continue; }
    if (b.t === "ciervo") { va(b.x + ent(-1, 1), b.y + ent(-1, 1)); ronda(b, 1, v => { if (rnd() < .4) abona(v, 1); if ([T.PASTO, T.TALADO, T.SECO, T.QUEMADO].includes(S.ter[v]) && !S.sobre[v] && S.orig[v] !== T.TRIGO && rnd() < .06 && dist(s, P2(v)) > 3) { delete S.quemas[v]; vuelve(v, T.BOSQUE); } }); if (ds < 5) { s.mal *= .9; s.ira = Math.max(0, s.ira - .3); } if (S.fuego[q] && rnd() < .3) b.vida -= 25; continue; }
    if (b.t === "serpiente") { let c = null; vec(q, v => { if (S.orig[v] === T.RIO && (c === null || rnd() < .5)) c = v; }); if (c !== null) { b.x = px(c); b.y = py(c); } if (ds < 6) s.peces = Math.max(.1, s.peces - .012); const pr = b.h > 8 && S.caravanas.find(c => dist(c, b) < 1.7); if (pr) { b.h = 0; S.caravanas = S.caravanas.filter(c => c !== pr); muertos(b.x, b.y, 2, "la serpiente"); if (rnd() < .4) cron(b.n + " vuelca una caravana en el río.", "bestia"); } if (S.agua[q] && S.agua[q].n > 30) b.vida -= 1.5; }
    if (b.t === "coloso") { if (!b.o || b.h > 60) { const l = vivosP().filter(o => dist(o, b) < 40), o = l.length && rnd() < .5 ? elige(l) : { x: ent(10, W - 10), y: ent(10, H - 10) }; b.o = { x: o.x, y: o.y }; b.h = 0; } if (S.dia % 2) va(b.x + Math.sign(b.o.x - b.x), b.y + Math.sign(b.o.y - b.y)); if (S.ter[q] === T.BOSQUE) vuelve(q, T.TALADO); if (ds < 2.6 && b.ult !== s.id) { s.muro = Math.max(0, s.muro - 2); b.vida -= s.gar * (.5 + Math.min(1, s.st.armas * 4 / (s.gar + 1))) * .8; golpea(.08, "el coloso", b.n + " atraviesa " + s.n + " como si no existiera."); } }
    for (const e of S.ejercitos) if (dist(e, b) < 2) { const m = Math.min(e.h * .2, b.t === "coloso" ? 9 : 5); b.vida -= I.fuerza(e) * .35; e.h -= m; muertos(e.x, e.y, m, b.t === "coloso" ? "el coloso" : "la serpiente"); efecto(e.x, e.y, "batalla"); }
    for (const o of S.bestias) if (o !== b && (o.t === "coloso" || o.t === "serpiente") && o.vida > 0 && dist(o, b) < 3) { o.vida -= ent(4, 14); if (o.vida <= 0) { o.dicho = 1; cron(b.n + " y " + o.n + " pelean durante días. " + o.n + " no se levanta.", "bestia"); } }
    if (S.dragon && S.dragon.est !== "duerme" && dist(S.dragon, b) < 3) { b.vida -= 20; S.dragon.vida -= 15; } if (S.fuego[q]) b.vida -= 2;
  }
  for (const b of S.bestias) if (b.vida <= 0 && !b.ido) {
    muertos(b.x, b.y, b.t === "coloso" ? 5 : 30, "una bestia enorme"); abonaRonda(b, 5, 12); if (!b.dicho) cron(b.t === "coloso" ? b.n + " se sienta y no se vuelve a levantar. Donde cayó queda una colina verde." : b.t === "ciervo" ? "Muere el ciervo de musgo. Alrededor brota un jardín." : b.n + " queda varada en la orilla. Se huele desde lejos.", "bestia");
    const q = idx(b.x, b.y); if (b.t === "coloso" && !S.sobre[q] && S.ter[q] !== T.RIO && S.ter[q] !== T.TRIGO) vuelve(q, T.COLINA);
  }
  S.bestias = S.bestias.filter(b => b.vida > 0);
}

/* ---------- pueblos que nacen ---------- */
const MAXP = 25;
function colonizar() { const S = Q.S; for (const s of vivosP()) { if (vivosP().length + S.colonos.length >= MAXP) return; if (s.pop > s.pop0 * 1.12 && s.hambre < .05 && s.mal < .3 && s.pop > 150 && rnd() < .022) { const d = buscaSitio(s); if (d) return salenColonos(s, d, Math.round(s.pop * .2)); } } }
function buscaSitio(s) {
  const S = Q.S, r = S.pueblos.find(o => o.ruina && dist(o, s) < 30 && !S.colonos.some(c => c.ru === o.id)); if (r && rnd() < .6) return { x: r.x, y: r.y, ru: r.id }; let m = null;
  for (let i = 0; i < 140; i++) {
    const p = { x: lim(s.x + ent(-26, 26), 7, W - 8), y: lim(s.y + ent(-26, 26), 7, H - 8) }, q = idx(p.x, p.y); if (![T.PASTO, T.TALADO, T.BOSQUE, T.COLINA].includes(S.ter[q]) || S.sobre[q]) continue;
    if (S.pueblos.some(o => dist(o, p) < 8.2) || S.colonos.some(o => dist(o.o2, p) < 9) || S.sitios.some(o => dist(o, p) < 3) || S.P && S.P.base && dist(S.P.base, p) < 7 || S.volcan && dist(S.volcan, p) < 6) continue;
    let v = -dist(s, p) * 5; ronda(p, 3, u => { const t = S.ter[u]; v += t === T.PASTO || t === T.TALADO ? S.fert[u] : t === T.BOSQUE ? 7 : t === T.COLINA ? 6 : S.orig[u] === T.RIO ? 9 : 0; }); if (!m || v > m.v) m = { x: p.x, y: p.y, v };
  }
  return m && I.rutaP(Q.pos(s), Q.pos(m)) ? m : null;
}
function salenColonos(s, d, n, lider) { const S = Q.S, c = { id: I.nid(), x: s.x, y: s.y, px: s.x, py: s.y, n, k: s.k, o: s.id, o2: { x: d.x, y: d.y }, ru: d.ru, li: lider }; if (!I.irA(c, d)) return; s.pop -= n; S.colonos.push(c); cron(n + " personas dejan " + s.n + " para fundar un pueblo" + (lider ? ". Las guía " + lider : "") + ".", "pueblo"); }
function colonos() {
  const S = Q.S; S.colonos = S.colonos.filter(c => {
    for (const b of S.bandas) if (dist(b, c) < 2 && rnd() < .08) { const m = Math.min(c.n, 4); c.n -= m; muertos(c.x, c.y, m, "un asalto"); }
    if (c.n < 12) { cron("Los colonos de " + S.pueblos[c.o].n + " nunca llegaron.", "pueblo"); return false; } if (!I.mover(c, 2.8)) return true; fundar(c); return false;
  });
}
function fundar(c) {
  const S = Q.S, k = S.reinos[c.k].vivo ? c.k : S.pueblos[c.o].k, stock = (s, f) => { s.st = {}; for (const b of I.LB) s.st[b] = Q.objetivo(s, b) * f; s.st.pan += 13; };
  if (c.ru !== undefined && S.pueblos[c.ru].ruina) { const s = S.pueblos[c.ru]; Object.assign(s, { ruina: 0, pop: c.n, pop0: Math.max(110, s.pop0 * .7), k, gar: 4, ira: 8, oro: 150, hambre: 0, peste: 0, mal: 0 }); stock(s, .5); nuevosDatos(s); replanta(s); if (raiz.QC) raiz.QC.hereda(s, S.pueblos[c.o]); I.dominios(); S.sucio = true; cron("Vuelve a salir humo de las chimeneas de " + s.n + ".", "pueblo"); return; }
  if (S.pueblos.some(o => dist(o, c) < 6)) { cercano(vivosP(), c).pop += c.n; return; }
  const s = I.pueblo({ x: c.x, y: c.y }, I.nombre(new Set(S.pueblos.map(p => p.n))), k, c.n, false); s.pop0 = ent(110, 170); s.muro = 0; s.nac = S.dia; const pr = I.dotes({ x: s.x, y: s.y, pop: s.pop0 }); s.pr = {}; for (const b in pr) s.pr[b] = pr[b] * (S.nf[b] || 1); s.her = pr.hierro > .5 ? .9 * (S.nf.her || .4) : 0; stock(s, .45); nuevosDatos(s); replanta(s); if (raiz.QC) raiz.QC.hereda(s, S.pueblos[c.o]);
  const v = vivosP().filter(o => o !== s).sort((a, b) => dist(a, s) - dist(b, s))[0], r = I.ruta(Q.pos(s), Q.pos(v)); if (r) r.slice(0, -1).forEach(q => { if (S.ter[q] === T.RIO) { if (!S.sobre[q] && !S.diques[q]) { S.sobre[q] = 2; S.puentes.push({ p: q, roto: 0 }); } } else if (!S.sobre[q] && S.ter[q] !== T.TRIGO) S.sobre[q] = 1; I.pinta(q); });
  I.dominios(); S.sucio = true; const b = S.batallas.find(b => dist(b, s) < 5 && S.dia - b.d > 150); cron("Nace " + s.n + (b ? ", sobre la tierra fértil de una vieja batalla" : "") + ". Lo fundan " + Math.round(c.n) + " personas" + (c.li ? " guiadas por " + c.li : "") + ".", "pueblo"); efecto(s.x, s.y, "guerra");
}
function replanta(s) { const S = Q.S; s.campos = (s.campos || []).filter(q => S.ter[q] === T.TRIGO); ronda(s, 3, (q, d) => { if (d > 1.9 && s.campos.length < 6 && [T.PASTO, T.TALADO, T.BOSQUE].includes(S.ter[q]) && !S.sobre[q]) { vuelve(q, T.TRIGO); s.campos.push(q); } }); }
/* lo abandonado se lo come el monte */
function ruinas() { const S = Q.S; for (const s of S.pueblos) if (s.ruina && s.campos.length && rnd() < .05) { const q = s.campos.pop(); delete S.quemas[q]; vuelve(q, T.PASTO); abona(q, 4); } }

const comp = r => { const S = Q.S; return !!(S && S.gente && S.gente.some(p => p.comp && p.rol === r)); };
/* los inventos viajan con las caravanas */
function ideas() { const S = Q.S; for (const c of S.caravanas) if (rnd() < .0025) { const a = S.pueblos[c.o], b = S.pueblos[c.d]; if (a.ruina || b.ruina || !a.inv.length) continue; const i = elige(a.inv); if (!b.inv.includes(i)) { b.inv.push(i); if (rnd() < .15) cron("En " + b.n + " copian una idea de " + a.n + ": " + D.INVENTOS[i].n.toLowerCase() + ".", "gente"); } } }
function dia() { I.revisaRutas(); rios(); carrona(); entorno(); verde(); animales(); volcan(); bestias(); colonos(); if (raiz.QG) raiz.QG.dia(); ideas(); ruinas(); if (Q.S.dia % 30 === 0) colonizar(); }

raiz.QV = { fundar, iniciar, alCargar, dia, muertos, abona, abonaRonda, ensucia, comp, nuevaBestia, crecida, salenColonos, buscaSitio, cercano, ronda, vuelve, vivosP, animal, clase, MAXP };
if (typeof module !== "undefined") module.exports = raiz.QV;
})(typeof window !== "undefined" ? window : globalThis);
