/* Quinto Reino: rutas comerciales de la base. Una carreta por ruta lleva lo que sobra a un pueblo, lo vende al precio real de ahí y vuelve con el oro.
   Todo vive en P.base.rut. en: -2 en la base o el id del pueblo; r: el camino que falta (como cualquiera que viaja); via: viajes completos; g: con guardia.
   Cada ruta ocupa a un carretero. Si faltan, las últimas de la lista esperan. En el tutorial solo corre cuando se muestra la base ya crecida (S.tuto 2). */
(function (raiz) {
"use strict";
const Q = raiz.QR || require("./motor.js"), D = raiz.QD || require("./datos.js"), BA = raiz.QB || require("./base.js"), B = D.BIENES;
const R = Q.rnd, VEL = 4.6, GUARDIA = .4, bn = k => B[k].n.toLowerCase();
const NIVEL = [{ v: 0, n: "Nueva", x: 0 }, { v: 6, n: "Conocida", x: .05 }, { v: 18, n: "Firme", x: .1 }, { v: 45, n: "Antigua", x: .15 }];
const b0 = () => Q.S.P.base, L = b => b && b.rut || [], PU = i => Q.S.pueblos[i], nivel = r => { let n = 0; NIVEL.forEach((x, i) => { if (r.via >= x.v) n = i; }); return n; };
const CABE = 18, cabe = r => CABE + 4 * nivel(r), lejos = b => 9 + (b.et > 2 ? 6 : 0) + (Q.miReino() ? 4 : 0), cupo = b => b.et < 2 ? 0 : BA.puestos(b, "carretero"), de = () => raiz.QCB ? raiz.QCB.todas() : [b0()], otra = (b, s) => de().find(o => o && o !== b && L(o).some(r => r.s === s.id)), asedio = s => !!raiz.QGU && raiz.QGU.fase(s) === "durante";
const camino = (b, s) => { const r = Q._.rutaP(Q.pos(b), Q.pos(s)); return r ? Math.max(1, Math.ceil(r.c / VEL)) : 0; };
const costo = b => 120 + 80 * L(b).length;
/* por qué está detenida, o "" */
function detenida(b, r) { const s = PU(r.s), ex = (Q.S.reinos[s.k].exp || 0) - Q.S.dia; return Q.vetado(s.k) ? "No dejan entrar a tu gente en " + s.n : ex > 0 ? Q.S.reinos[s.k].n + " echó a tus carretas. Pueden volver en " + ex + " días" : asedio(s) ? "Hay un asedio en " + s.n : !r.r && r.en === -2 && L(b).indexOf(r) >= (b.gente.carretero || 0) ? "Falta un carretero" : ""; }
function donde(b, r) { const no = detenida(b, r), s = PU(r.s); return r.r ? (r.va === -2 ? "Vuelve a la base" : "Va hacia " + s.n) + (no ? ". " + no : "") : no || (r.en === -2 ? "Carga en la base" : "Vende en " + s.n); }
/* cuánto dejaría al mes, con los precios que conoces de ese pueblo y lo que hoy le sobra a la base */
function estima(b, s, f, dentro) {
  const v = Q.S.P.vis[s.id], d = camino(b, s); if (!v || !d) return 0; f = f || BA.flujo(b); const so = BA.sobra(b, f), n = L(b).length + (dentro ? 0 : 1), l = [];
  for (const k of D.LB) { if (!v.p[k]) continue; const pr = BA.VALE[k] ? Math.max(0, f.al - f.co) / BA.VALE[k] * (f.p[k] ? .6 : 0) : f.p[k] || 0, q = (pr + (so[k] || 0) / 60) / n; if (q > .01) l.push([Q.pVenta(s, k, v.p[k]), q]); }
  let c = (dentro ? cabe(dentro) : CABE) / (2 * d + 3), t = 0; for (const [p, q] of l.sort((x, y) => y[0] - x[0])) { const x = Math.min(q, c); t += x * p * .6; c -= x; if (c <= 0) break; } return Math.round(t * 30 * Math.min(1, (2 * d + 3) / 11));   /* un pueblo muy cerca se llena luego de lo mismo */
}
/* pueblos a los que se podría abrir una ruta, del que más deja al que menos */
function opciones(b) { const f = BA.flujo(b), P = Q.S.P; return Q.S.pueblos.filter(s => !s.ruina && P.vis[s.id] && !L(b).some(r => r.s === s.id) && !otra(b, s) && Q.dist(s, b) < 80).map(s => ({ s, d: camino(b, s), no: Q.vetado(s.k) ? "No te dejan entrar" : Q.S.reinos[s.k].exp > Q.S.dia ? "Echaron a tus carretas" : asedio(s) ? "Está bajo asedio" : "" })).filter(o => o.d && o.d <= lejos(b)).map(o => (o.g = estima(b, o.s, f), o)).sort((x, y) => !!x.no - !!y.no || y.g - x.g); }
/* por qué no se puede abrir otra */
function noPuede(b) { const c = costo(b), n = L(b).length; return b.et < 2 ? "Se abre al ser Pueblo" : !b.ed.establo ? "Necesitas un establo" : n >= cupo(b) ? b.ed.establo < BA.tope(b, "establo") ? "Mejora el establo para tener otra" : b.ix && b.et > 2 ? "No caben más" : b.et < 3 ? "Al ser Ciudad podrás tener más" : !Q.miReino() ? "Con un reino podrás tener más" : Q.pueblosDe(Q.miReino()).length < 12 ? "Con más pueblos en tu reino podrás tener otra" : "No caben más" : b.caja + Q.S.P.oro < c ? "Faltan " + Math.ceil(c - b.caja - Q.S.P.oro) + " de oro" : ""; }
function abre(id) {
  const b = b0(), P = Q.S.P, o = b && opciones(b).find(o => o.s.id === +id), no = b && (noPuede(b) || o && o.no); if (!o || no) return { ok: 0, m: (no || "Está muy lejos") + "." };
  const c = costo(b), x = Math.min(c, b.caja); b.caja -= x; P.oro -= c - x; BA.apunta(b, "obras", x); (b.rut = b.rut || []).push({ id: Q._.nid(), s: o.s.id, d: Q.S.dia, x: b.x, y: b.y, px: b.x, py: b.y, r: null, en: -2, va: 0, carga: {}, oro: 0, via: 0, gan: 0, ult: 0, esp: 0, g: 0 });
  BA.reparte(b); BA.anota(b, "Se abre una ruta comercial con " + o.s.n + "."); Q.cron(b.n + " abre una ruta comercial con " + o.s.n + ".", "tu"); return { ok: 1, m: "Ruta abierta con " + o.s.n + ". Trabaja sola: el oro llega a la caja." };
}
function guarda(b, r) { b.caja += r.oro; r.oro = 0; for (const k in r.carga) { const n = Math.min(r.carga[k], Q.cabeB(b, k)); if (n > 0) b.st[k] = (b.st[k] || 0) + n; } r.carga = {}; }
function cierra(id, t) { const b = b0(), r = L(b).find(r => r.id === +id); if (!r) return { ok: 0, m: "" }; guarda(b, r); b.rut = b.rut.filter(x => x !== r); BA.reparte(b); t = t || "Cierras la ruta con " + PU(r.s).n + "."; BA.anota(b, t); return { ok: 1, m: t }; }
function guardia(id) { const b = b0(), r = L(b).find(r => r.id === +id); if (!r) return { ok: 0, m: "" }; r.g = r.g ? 0 : 1; return { ok: 1, m: r.g ? "Un guardia cuida la carreta." : "La carreta viaja sin guardia." }; }

/* ---------- el día de cada carreta ---------- */
/* con dos rutas o más, la base también revende: lo que está barato en un pueblo se trae y sale por la ruta donde vale más */
const mejorOtra = (b, r, k) => { let m = 0; for (const o of L(b)) if (o !== r && !detenida(b, o)) m = Math.max(m, Q.pVenta(PU(o.s), k)); return m; };
function trueque(b, r, s) {
  if (L(b).length < 2) return; let li = Math.min(r.oro * .45, 120), q = Math.min(cabe(r) * .7, cabe(r) - Q.cargaT(r.carga), Q.capB(b) * .85 - Q.usoB(b));
  const l = D.LB.filter(k => !BA.VALE[k] && (s.st[k] || 0) > 14 && (b.st[k] || 0) < 30).map(k => [mejorOtra(b, r, k) - Q.pCompra(s, k) * 1.4, k]).filter(x => x[0] > 0).sort((x, y) => y[0] - x[0]).slice(0, 2);
  for (const [, k] of l) { let n = Math.floor(Math.min(q, s.st[k] * .25, 7)); if (n < 1) continue; let c = Q.cotiza(s, k, n, true); while (n > 1 && c.t > li) { n = Math.floor(n * .7); c = Q.cotiza(s, k, n, true); } if (c.n < 1 || c.t > li) continue; li -= c.t; q -= c.n; r.oro -= c.t; s.oro += c.t; s.st[k] -= c.n; r.carga[k] = (r.carga[k] || 0) + c.n; r.com = (r.com || 0) + c.t; }
}
function carga(b, f, r, s) {
  const so = BA.sobra(b, f), tot = Math.round(cabe(r) * (1 + BA.mozos(b) + .15 * Math.max(0, (b.ed.establo || 0) - 6)) * (BA.puestos(b, "bodeguero") ? .9 + .2 * BA.bodega(b) : 1)); let q = tot, v = 0; const l = Object.keys(so).filter(k => so[k] >= 1).map(k => [Q.pVenta(s, k), k]).filter(([p, k]) => p >= mejorOtra(b, r, k) * .72).sort((x, y) => y[0] - x[0]);
  for (const tope of [12, 99]) for (const [p, k] of l) { const n = Math.min(Math.floor(so[k]), q, tope); if (n < 1) continue; r.carga[k] = (r.carga[k] || 0) + n; so[k] -= n; q -= n; v += n * p; }
  /* con el almacén lleno, la carreta sale con la mitad más: el resto es comida, aunque pague menos */
  if (BA.lleno(b) > .55) { let e = Math.floor(tot * .5); for (const [p, k] of Object.keys(BA.VALE).filter(k => so[k] >= 1 && !(b.res && b.res[k])).map(k => [Q.pVenta(s, k), k]).sort((x, y) => y[0] - x[0])) { const n = Math.min(Math.floor(so[k]), e); if (n < 1 || p < 1) continue; r.carga[k] = (r.carga[k] || 0) + n; so[k] -= n; e -= n; v += n * p; } }
  if (q > tot * .4 && v < 90 && ++r.esp < 10 || v < 12) { r.carga = {}; return false; }   /* no sale casi vacía */
  r.esp = 0; for (const k in r.carga) { b.st[k] -= r.carga[k]; if (!(b.st[k] > .01)) delete b.st[k]; } return true;
}
/* vende lo que lleva y, de vuelta, trae lo que el capataz necesita */
function trata(b, f, r, s) {
  if (Q.vetado(s.k) || asedio(s) || Q.S.reinos[s.k].exp > Q.S.dia) return; const x = 1 + NIVEL[nivel(r)].x + (raiz.QMA ? raiz.QMA.pw("rutas") : 0); let t = 0;
  for (const k of Object.keys(r.carga)) { const c = Q.cotiza(s, k, r.carga[k], false); if (c.n < 1) continue; const g = Math.min(c.t * x, s.oro); t += g; s.oro -= g; s.st[k] += c.n; r.carga[k] -= c.n; if (r.carga[k] < 1) delete r.carga[k]; }
  r.oro += t; r.ven = t; if (t) { Q.masRep(s.k, .15); if (raiz.QDO) raiz.QDO.comercio(s, t * .5); } let li = t * .4;
  for (const p of BA.pedidos(b, f)) { if (p.b === "oro" || li < 5) continue; const ks = (p.b === "comida" ? Object.keys(BA.VALE) : [p.b]).filter(k => (s.st[k] || 0) > 12).sort((a, c) => Q.precio(s, a) / (BA.VALE[a] || 1) - Q.precio(s, c) / (BA.VALE[c] || 1)), k = ks[0]; if (!k) continue;
    const ya = L(b).reduce((a, o) => a + (o !== r && o.va === -2 && o.carga[k] || 0), 0); let n = Math.min(Math.ceil(p.n / (BA.VALE[k] || 1)) - ya, cabe(r) - Q.cargaT(r.carga), Math.floor(s.st[k] - 8)); if (n < 1) continue; let c = Q.cotiza(s, k, n, true); while (n > 1 && c.t > li) { n = Math.floor(n * .7); c = Q.cotiza(s, k, n, true); } if (c.n < 1 || c.t > li) continue;
    li -= c.t; r.oro -= c.t; s.oro += c.t; s.st[k] -= c.n; r.carga[k] = (r.carga[k] || 0) + c.n; r.com = (r.com || 0) + c.t; }
  trueque(b, r, s);
}
function vuelve(b, r, s) {
  const n0 = nivel(r); if (r.ven) { r.via++; r.ult = Math.round(r.oro * 10) / 10; r.gan += r.oro; BA.apunta(b, "rutas", r.ven); if (r.com) BA.apunta(b, "compras", r.com); } r.ven = r.com = 0; guarda(b, r);
  if (nivel(r) > n0) BA.anota(b, "La ruta con " + s.n + " ya es " + NIVEL[nivel(r)].n.toLowerCase() + ": ahí pagan un " + Math.round(NIVEL[nivel(r)].x * 100) + "% más.", 1);
}
function asalto(b, r, s) {
  for (const z of Q.S.bandas) { if (z.paz || Q.dist(z, r) > 2.6 || R() > .12) continue; Q.efecto(r.x, r.y, "batalla"); if (r.g && R() < .85) { z.h--; BA.anota(b, "El guardia de la ruta con " + s.n + " espanta a unos bandidos."); return; }
    const v = Math.round(r.oro + Q.valor(r.carga)); if (v < 1) return; r.oro = 0; r.carga = {}; r.ven = 0; r.com = 0; BA.anota(b, "Bandidos asaltan la ruta con " + s.n + ". Se pierden unos " + v + " de oro." + (r.g ? "" : " Iba sin guardia."), 1); return; }
}
function dia(b, f) {
  if (Q.S.tuto === 1) return; const l = L(b); if (l.length) for (const r of l.slice()) { const s = PU(r.s); if (s.ruina) { cierra(r.id, s.n + " ya no existe. Se cierra esa ruta."); Q.aviso("Se cierra la ruta con " + s.n + ": ya no existe."); continue; }
    r.px = r.x; r.py = r.y; if (r.g) { const c = Math.min(b.caja, GUARDIA); b.caja -= c; BA.apunta(b, "guardias", c); }
    if (r.r) { if (Q._.mover(r, VEL)) { r.en = r.va; r.va = 0; if (r.en === -2) { r.x = r.px = b.x; r.y = r.py = b.y; vuelve(b, r, s); } else trata(b, f, r, s); } else asalto(b, r, s); continue; }
    if (r.en === -2) { if (detenida(b, r) || !carga(b, f, r, s)) continue; r.va = r.s; if (!Q._.irA(r, s)) { guarda(b, r); continue; } } else { r.va = -2; if (!Q._.irA(r, b)) continue; } r.en = null; if (!r.r.length) { r.r = null; r.en = r.va; } }
  compradores(b, f);
}
/* desde el mercado nivel 3, a veces llega alguien a comprar a tu puerta. Paga con el oro de su pueblo y se lleva la mercancía para allá */
function compradores(b, f) {
  const n = b.ed.mercado || 0; if (n < 3 || !b.gente.tendero || b.or.venta === "no" || R() > .1 + (n - 3) * .045) return; const l = Q.S.pueblos.filter(s => !s.ruina && s.oro > 80 && !Q.vetado(s.k) && !asedio(s) && Q.dist(s, b) < 80); if (!l.length) return;
  const s = Q.elige(l), so = BA.sobra(b, f), k = Object.keys(so).filter(k => so[k] >= 3).sort((x, y) => Q.precio(s, y) - Q.precio(s, x))[0]; if (!k) return; const p = Math.max(B[k].base, Q.precio(s, k)) * .95, q = Math.floor(Math.min(so[k], 16 + (n - 3) * 9, s.oro * .3 / p)); if (q < 1) return;
  b.st[k] -= q; if (!(b.st[k] > .01)) delete b.st[k]; s.oro -= q * p; s.st[k] += q; b.caja += q * p; BA.apunta(b, "compradores", q * p); BA.anota(b, "Llega gente de " + s.n + " y compra " + q + " de " + bn(k) + " por " + Math.round(q * p) + ".");
}
const riqueza = b => L(b).reduce((a, r) => a + r.oro + Q.valor(r.carga), 0);
raiz.QRU = { L, NIVEL, nivel, cupo, costo, camino, detenida, donde, estima, opciones, noPuede, abre, cierra, guardia, dia, riqueza, cabe, GUARDIA };
if (typeof module !== "undefined") module.exports = raiz.QRU;
})(typeof window !== "undefined" ? window : globalThis);
