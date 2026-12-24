/* Quinto Reino: grandes proyectos. Tardan años, se pagan por etapas y se ven crecer en el mapa.
   Todo vive en S.gra. e: espera (falta pagar la etapa), obra, lista o ruina. et: etapas terminadas. av(g) va de 0 a 1.
   via: casillas del canal o la calzada. to: pueblos con torre de señales. lu: qué tan querida es la obra, de -1 a 1. */
(function (raiz) {
"use strict";
const Q = raiz.QR || require("./motor.js"), D = raiz.QD || require("./datos.js"), V = raiz.QV || require("./vida.js"), B = D.BIENES, T = Q.T;
const R = Q.rnd, ent = Q.ent, lim = (v, a, b) => v < a ? a : v > b ? b : v, M = t => t[0].toUpperCase() + t.slice(1);
const L = () => Q.S.gra || (Q.S.gra = []), PU = i => Q.S.pueblos[i], K = s => Q.S.reinos[s.k];
const oro = n => { Q.S.P.oro = Math.max(0, Q.S.P.oro + n); };
const vivosP = () => Q.S.pueblos.filter(s => !s.ruina), cerca = (s, n) => vivosP().filter(o => o !== s).sort((a, b) => Q.dist(a, s) - Q.dist(b, s)).slice(0, n || 99);
const XY = q => ({ x: q % Q.W, y: (q / Q.W) | 0 });
const MARAV = {
  torre: { n: "La torre más alta", c: "la torre", t: "Se ve desde tres reinos. Los pájaros la rodean, molestos." },
  jardin: { n: "Los jardines en el aire", c: "los jardines", pl: 1, t: "Terrazas llenas de árboles, una sobre otra, regadas por ruedas que no se detienen." },
  reloj: { n: "El gran reloj", c: "el reloj", m: 1, t: "Da la hora, las estaciones y, según algunos, consejos." }
};
/* n: etapas. oro: total. mat: por etapa. w: días por etapa. ed: es un edificio junto al pueblo */
const G = {
  bosque: { n: "Bosque nuevo", c: "el bosque", m: 1, oro: 2400, et: 4, w: 75, mat: { trigo: 14, herramientas: 3 }, t: "Plantas miles de árboles alrededor del pueblo. Vuelven la madera, la caza y la tierra buena.", rep: 1 },
  senales: { n: "Torres de señales", c: "la red de torres", oro: 4500, et: 5, w: 45, mat: { madera: 14, hierro: 6 }, t: "Fuegos y espejos de pueblo en pueblo. Conoces siempre los precios de todos los lugares con torre." },
  calzada: { n: "La gran calzada", c: "la calzada", oro: 5200, et: 5, w: 55, mat: { herramientas: 8, hierro: 8 }, t: "Piedra desde aquí hasta todas las capitales. Viajas un 15% más rápido en todo el mundo." },
  graneros: { n: "Los graneros del mundo", c: "los graneros", m: 1, pl: 1, ed: 1, oro: 5600, et: 4, w: 65, mat: { madera: 18, sal: 8 }, t: "Guardan lo que sobra en los años buenos y lo mandan donde hay hambre." },
  canal: { n: "Un canal", c: "el canal", m: 1, oro: 6500, et: 6, w: 50, mat: { madera: 10, herramientas: 8 }, t: "Agua entre dos pueblos: riega los campos, mueve la mercancía y viajas un 35% más rápido entre ellos.", rep: 1 },
  salud: { n: "La casa de la salud", c: "la casa de la salud", ed: 1, oro: 7500, et: 5, w: 65, mat: { madera: 10, medicina: 8 }, t: "Forma a médicas para todos los reinos. La peste y las fiebres se frenan en todo el mundo." },
  universidad: { n: "La universidad", c: "la universidad", ed: 1, oro: 9000, et: 5, w: 80, mat: { madera: 12, telas: 6 }, t: "Te da un talento al abrir y otro cada tres años. De aquí salen inventos que llegan a otros pueblos." },
  maravilla: { n: "Una maravilla", c: "la maravilla", ed: 1, oro: 24000, et: 8, w: 75, mat: { hierro: 14, herramientas: 8, joyas: 3 }, t: "Algo que nadie ha visto nunca. Llega gente de todas partes, deja oro y vuelve distinta." }
};
const def = g => g.t === "maravilla" ? Object.assign({}, G.maravilla, MARAV[g.v]) : G[g.t];
const nom = g => g.t === "canal" ? "El canal de " + PU(g.s).n + (g.d2 !== undefined ? " a " + PU(g.d2).n : "") : def(g).n + (["bosque", "maravilla"].includes(g.t) ? " de " + PU(g.s).n : "");
const lista = t => L().some(g => g.t === t && g.e === "lista" && !(G[t].ed && PU(g.s).ruina));
const marcha = () => L().filter(g => g.e === "obra" || g.e === "espera");
const av = g => { const n = def(g).et; return g.e === "lista" ? 1 : lim((g.et + (g.e === "obra" ? lim(1 - (g.fin - Q.S.dia) / Math.max(1, g.w), 0, .99) : 0)) / n, 0, .999); };

/* ---------- cuentas: la pantalla y la regla usan la misma función ---------- */
/* las primeras etapas cuestan menos que las últimas; en total suman X.oro */
const oroEt = (g, i) => { const X = def(g), n = X.et; return Math.round(X.oro / n * (.7 + .6 * i / (n - 1)) * (g.f || 1)); };
function costo(g) {
  const S = Q.S, P = S.P, X = def(g), aqui = P.en === g.s && !P.r, bo = P.bod[g.s], c = { base: oroEt(g, g.et), mat: {}, tuyo: {}, oro: 0 }; c.oro = c.base;
  for (const b in X.mat) { const n = X.mat[b], a = aqui ? Math.min(n, Math.floor(P.carga[b] || 0)) : 0, d = bo ? Math.min(n - a, Math.floor(bo.st[b] || 0)) : 0; c.mat[b] = n; c.tuyo[b] = [a, d]; c.oro += Math.ceil((n - a - d) * B[b].base * 1.5); } return c;
}
function noPuede(s, t) {
  const S = Q.S, P = S.P; if (!s || s.ruina) return "Debes estar en un pueblo"; const k = K(s); if (P.rango < 1) return "Necesitas ser Comerciante"; if (!k.yo && (P.rep[k.id] || 0) < 0) return "En " + k.n + " no confían en ti";
  if (marcha().length >= 2) return "Ya tienes dos en marcha"; if (L().some(g => g.t === t && g.e !== "ruina" && (!G[t].rep || g.s === s.id || g.d2 === s.id))) return G[t].rep ? "Este pueblo ya tiene uno" : "Ya existe"; return "";
}
/* lugar libre cerca del pueblo para los edificios grandes */
function sitio(s) { const S = Q.S, c = []; V.ronda(s, 6, (q, d) => { if (d < 3.4 || d > 6 || S.sobre[q] || ![T.PASTO, T.BOSQUE, T.TALADO, T.SECO, T.NIEVE, T.DESIERTO, T.COLINA].includes(S.ter[q]) || S.sitios.some(l => Q.idx(l.x, l.y) === q)) return; const p = XY(q); if (L().some(g => g.x !== undefined && Q.dist(g, p) < 3) || S.pueblos.some(o => o !== s && Q.dist(o, p) < 4)) return; c.push([Math.abs(d - 4) + (p.y > s.y ? .8 : 0) + (S.ter[q] === T.COLINA ? .6 : 0), q]); }); c.sort((a, b) => a[0] - b[0]); return c.length ? XY(c[0][1]) : null; }
/* el canal busca su propio camino: evita calles, cerros y campos, y los cruza con puentes */
function cauce(a, b) {
  const S = Q.S, N = Q.N, W = Q.W, g = new Float32Array(N).fill(Infinity), de = new Int32Array(N).fill(-1), fin = Q.idx(b.x, b.y), ini = Q.idx(a.x, a.y); let bs = [ini]; g[ini] = 0; const cu = [bs], P = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  const cs = q => { const t = S.ter[q]; if (q === fin) return 1; if (t <= T.COSTA) return 0; if (S.pueblos.some(s => Math.abs(s.x - q % W) < 2 && Math.abs(s.y - ((q / W) | 0)) < 2 && s !== a && s !== b)) return 0; return t === T.MONTE ? 16 : t === T.COLINA ? 6 : t === T.LAVA ? 0 : t === T.RIO ? 2 : (S.sobre[q] ? 6 : t === T.TRIGO ? 4 : t === T.BOSQUE ? 3 : 2); };
  for (let d = 0; d < 900; d++) { const l = cu[d]; if (!l) continue; for (const q of l) { if (g[q] !== d) continue; if (q === fin) { const r = []; for (let i = de[q]; i !== ini && i >= 0; i = de[i]) r.push(i); return r.reverse(); } const x = q % W, y = (q / W) | 0; for (const [i, j] of P) { if (!Q._.dentro(x + i, y + j)) continue; const v = Q.idx(x + i, y + j), c = cs(v); if (!c || g[v] <= d + c) continue; g[v] = d + c; de[v] = q; (cu[d + c] = cu[d + c] || []).push(v); } } } return null;
}
const vecinosC = s => cerca(s, 8).filter(o => { const d = Q.dist(o, s); return d > 5 && d < 34; }).slice(0, 5);

/* ---------- empezar y pagar ---------- */
function empieza(t, o) {
  const S = Q.S, s = Q.lugar(), no = noPuede(s, t); if (no) return { ok: 0, m: no + "." }; o = o || {}; const X = G[t]; const g = { id: Q._.nid(), t, s: s.id, d: S.dia, e: "espera", et: 0, fin: 0, w: 0, lu: 0, f: 1, gas: 0, au: 0, ev: 0, vi: [], pa: S.dia, ma: Q.elige(["Aurelia", "Benigna", "Casilda", "Domitila", "Eulalia", "Fermina", "Gaspara", "Hortensia"]) + " " + Q.elige(["la Zurda", "Piedrafina", "de los Planos", "Tres Reglas", "la Sorda", "Milhojas"]), me: ent(44, 60) };
  if (t === "maravilla") g.v = MARAV[o.v] ? o.v : "torre";
  if (X.ed) { const p = sitio(s); if (!p) return { ok: 0, m: "No queda terreno libre cerca de " + s.n + "." }; g.x = p.x; g.y = p.y; }
  if (t === "canal") { const b = PU(+o.d); if (!b || b.ruina || b === s) return { ok: 0, m: "Elige hasta dónde llega." }; const r = cauce(s, b); if (!r || r.length < 3) return { ok: 0, m: "El agua no tiene por dónde pasar hasta " + b.n + "." }; g.d2 = b.id; g.via = r; }
  if (t === "calzada") { const set = new Set(); for (const k of Q.vivosR().concat(Q.miReino() || [])) { const c = PU(k.cap); if (!c || c === s) continue; const r = Q._.rutaP(Q.pos(s), Q.pos(c)); if (r) r.slice(0, -1).forEach(q => set.add(q)); } g.via = [...set]; if (g.via.length < 5) return { ok: 0, m: "No hay capitales a las que llegar." }; }
  if (t === "senales") g.to = [s].concat(cerca(s)).map(o => o.id);
  const c = costo(g); if (S.P.oro < c.oro) return { ok: 0, m: "La primera etapa cuesta " + c.oro + " y tienes " + Math.floor(S.P.oro) + "." };
  L().push(g); if (g.x !== undefined) { const q = Q.idx(g.x, g.y); S.sobre[q] = 6; Q._.pinta(q); } Q.cron("Empieza algo enorme en " + s.n + ": " + nom(g) + ". Lo encargas tú.", "tu"); const r = paga(g.id); return { ok: 1, m: "Empieza " + def(g).c + ". " + r.m };
}
function paga(id) {
  const S = Q.S, P = S.P, g = L().find(g => g.id === id); if (!g || g.e !== "espera") return { ok: 0, m: "" }; const c = costo(g), X = def(g); if (P.oro < c.oro) return { ok: 0, m: "Cuesta " + c.oro + "." };
  oro(-c.oro); g.gas += c.oro; for (const b in c.tuyo) { const [a, d] = c.tuyo[b]; if (a) { P.carga[b] -= a; if (P.carga[b] <= .001) delete P.carga[b]; } if (d) { const st = P.bod[g.s].st; st[b] -= d; if (st[b] <= .001) delete st[b]; } } const s = PU(g.s); s.oro += c.base * .12; s.ira = Math.max(0, s.ira - 4);
  g.e = "obra"; g.w = X.w; g.fin = S.dia + X.w; g.ev = S.dia + Math.round(X.w * (.3 + R() * .5)); return { ok: 1, m: "Etapa " + (g.et + 1) + " de " + X.et + ": lista en " + X.w + " días." };
}
const auto = id => { const g = L().find(g => g.id === id); if (!g) return { ok: 0, m: "" }; g.au = g.au ? 0 : 1; return { ok: 1, m: g.au ? "Se pagará cada etapa apenas te alcance, dejándote 300 de oro." : "Volverás a pagar cada etapa a mano." }; };
/* lo que cuesta cuidar mucho oro junto. Se cobra cada mes */
const cuidado = o => Math.round(Math.max(0, (o === undefined ? Q.S.P.oro : o) - 5000) * .012);

/* ---------- el mundo cambia mientras se construye ---------- */
function avanza(g) {
  const S = Q.S, X = def(g), a = av(g);
  if (g.via) { const n = Math.round(g.via.length * a); while ((g.hi || 0) < n) { const q = g.via[g.hi = (g.hi || 0) + 1, g.hi - 1]; traza(g, q); } }
  if (g.to) g.nt = Math.max(g.nt || 0, Math.round(g.to.length * a));
  if (g.t === "bosque" && S.dia % 3 === 0) planta(g, 2);
}
function traza(g, q) { const S = Q.S, t = S.ter[q], so = S.sobre[q]; if (t === T.LAVA) return; if (g.t === "canal") { if (t === T.RIO) return; if (so === 5) return; S.sobre[q] = so === 1 || so === 2 || so === 4 ? 2 : 5; } else { if (t === T.RIO) { if (!so) { S.sobre[q] = 2; S.puentes.push({ p: q, roto: 0 }); } } else if (so !== 5 && so !== 2 && so !== 6 && so !== 3) S.sobre[q] = 4; } Q._.pinta(q); Q._.estorba(q); }
function planta(g, n) { const S = Q.S, s = PU(g.s), c = []; if ((g.ar || 0) > 190) return; V.ronda(s, 9, (q, d) => { if (d > 3.8 && d < 9.5 && !S.sobre[q] && !S.cad[q] && [T.PASTO, T.TALADO, T.SECO, T.QUEMADO].includes(S.ter[q]) && !S.sitios.some(l => Q.idx(l.x, l.y) === q) && !S.pueblos.some(o => !o.ruina && Q.dist(o, XY(q)) < 3.5) && !(S.P.base && Q.dist(S.P.base, XY(q)) < 2.5)) c.push(q); }); for (let i = 0; i < n && c.length; i++) { const q = c.splice(ent(0, c.length - 1), 1)[0]; delete S.quemas[q]; V.vuelve(q, T.BOSQUE); V.abona(q, 2); g.ar = (g.ar || 0) + 1; } }
const HACE = {
  bosque(g, s) { if (Q.S.dia % 12 === 0) planta(g, 1); if (Q.S.dia % 30 === 0) { s.st.madera += 5; s.suc *= .95; } },
  senales(g) { const S = Q.S, P = S.P; if (S.dia % 4 || P.obs) return; for (const i of g.to) { const s = PU(i); if (s.ruina) continue; const p = {}; D.LB.forEach(b => p[b] = +Q.precio(s, b).toFixed(1)); P.vis[i] = { d: S.dia, p }; } },
  calzada(g) { if (Q.S.dia % 30 === 0) for (const q of g.via) if (Q.S.sobre[q] === 1) { Q.S.sobre[q] = 4; Q._.pinta(q); } },
  graneros(g) {
    const S = Q.S; if (S.dia % 10) return; g.st = g.st || 0; for (const s of vivosP()) { const so = s.st.trigo - s.pop * .55; if (so > 0 && s.hambre < .02 && g.st < 1400) { const n = Math.min(so * .12, 25); s.st.trigo -= n; g.st += n; s.oro += n * 2; } }
    for (const s of vivosP().filter(s => s.hambre > .06).sort((a, b) => b.hambre - a.hambre).slice(0, 4)) { const n = Math.min(g.st, s.pop * .3); if (n < 4) break; g.st -= n; s.st.trigo += n; s.hambre *= .6; s.ira = Math.max(0, s.ira - 3); g.sal = (g.sal || 0) + 1; if (S.dia > (g.av || 0)) { g.av = S.dia + 200; Q.cron("Llegan carretas de los graneros del mundo a " + s.n + ". Nadie pasa hambre esta vez.", "tu"); } }
  },
  canal(g, s) { const S = Q.S, b = PU(g.d2); if (S.dia % 20 === 0) for (let i = S.dia / 20 % 3; i < g.via.length; i += 3) V.abonaRonda(XY(g.via[i]), 2, 1.4, .5); if (S.dia % 6 || s.ruina || b.ruina) return; for (const x of D.LB) { const n = (s.st[x] / s.pop - b.st[x] / b.pop) * Math.min(s.pop, b.pop) * .1; if (Math.abs(n) < .4) continue; if (n > 0 ? s.st[x] > n + 1 : b.st[x] > -n + 1) { s.st[x] -= n; b.st[x] += n; } } s.oro += s.pop * .01; b.oro += b.pop * .01; },
  salud() { for (const s of vivosP()) { s.peste *= .97; s.mal *= .985; } },
  universidad(g, s) {
    const S = Q.S, h = S.dia - g.d3; if (!h) return; if (h % 360 === 0 && !S.P.obs) { Q.ofreceTalento(); Q.aviso("La universidad te enseña algo nuevo."); }
    if (h % 240 === 0) { const C = raiz.QCI, l = C ? C.puede(s) : []; if (l.length) { const i = Q.elige(l); C.aprende(s, i, "la universidad"); Q.cron("De la universidad de " + s.n + " sale un invento: " + D.INVENTOS[i].n.toLowerCase() + ".", "gente"); } }
    if (h % 60 === 0 && s.inv.length) { const o = Q.elige(cerca(s, 12)), C = raiz.QCI, l = o && C ? C.puede(o).filter(i => s.inv.includes(i)) : []; if (l.length) C.aprende(o, Q.elige(l)); }
  },
  maravilla(g, s) { const S = Q.S; s.oro += s.pop * .03; if (S.dia % 30) return; s.ira = Math.max(0, s.ira - 4); if (s.le !== undefined) s.le = Math.min(100, s.le + 1); if (s.pop < 420 && s.hambre < .1) s.pop *= 1.008; if (!S.P.obs) { g.lt = 180 + Math.round(60 * (g.lu + 1)); oro(g.lt); } }
};
function dia() {
  const S = Q.S; if (!S.gra || !S.gra.length) return;
  for (const g of S.gra) {
    const s = PU(g.s), X = def(g);
    if (g.e === "ruina") continue;
    if (g.e === "lista") { if (!(X.ed && s.ruina)) HACE[g.t](g, s); if (g.des && S.dia >= g.des && S.pend.length < 2 && !s.ruina) { g.des = g.vd ? 0 : S.dia + ent(500, 900); g.vd = 1; Q.evento("gDespues", { g: g.id }); } continue; }
    if (s.ruina) { g.e = "ruina"; Q.cron("Con " + s.n + " en ruinas, nadie sigue construyendo " + X.c + ". Quedan los andamios.", "tu"); Q.aviso("Se abandona tu proyecto en " + s.n + "."); continue; }
    if (g.e === "obra") {
      if (S.ejercitos.some(e => e.sitio && e.d === s.id)) g.fin++; avanza(g);
      if (S.dia >= g.fin) { g.et++; g.pa = S.dia; if (g.et >= X.et) termina(g, s); else { g.e = "espera"; if (!(g.au && S.P.oro >= costo(g).oro + 300 && paga(g.id).ok)) Q.aviso(M(X.c) + " de " + s.n + (X.pl ? " esperan" : " espera") + " el pago de la etapa " + (g.et + 1) + "."); } }
      else if (g.ev && S.dia >= g.ev && S.pend.length < 2 && !S.P.obs) { const l = Object.keys(ME).filter(m => !g.vi.includes(m) && (!ME[m].si || ME[m].si(g, s))); g.ev = 0; if (l.length) { const m = Q.elige(l); g.vi.push(m); Q.evento("gMedio", { g: g.id, m }); } }
    } else { if (g.au && S.P.oro >= costo(g).oro + 300) paga(g.id); else if (S.dia - g.pa === 240 && S.pend.length < 3) Q.evento("gVacio", { g: g.id }); }
  }
}
function termina(g, s) {
  const S = Q.S, P = S.P, X = def(g); g.e = "lista"; g.d3 = S.dia; g.des = S.dia + ent(200, 380); avanza(g); if (g.to) g.nt = g.to.length; if (g.via) while ((g.hi || 0) < g.via.length) { g.hi = (g.hi || 0) + 1; traza(g, g.via[g.hi - 1]); }
  for (const k of Q.vivosR()) Q.masRep(k.id, g.t === "maravilla" ? 14 : 5); s.ira = Math.max(0, s.ira - 20); if (raiz.QO) raiz.QO.favor(s, g.t === "maravilla" ? 3 : 2); if (s.le !== undefined) s.le = Math.min(100, s.le + 8); if (raiz.QF) raiz.QF.hecho("obra", { s: s.id, x: X.c });
  Q.efecto(s.x, s.y, "guerra"); Q.cron("Después de " + tiempo(S.dia - g.d) + ", " + (X.pl ? "están terminados " : g.t === "maravilla" && g.v === "torre" || !X.m ? "está terminada " : "está terminado ") + X.c + " de " + s.n + ".", "tu"); Q._.limpia(); S.sucio = true; Q.evento("gFin", { g: g.id });
}
const tiempo = d => d < 120 ? Math.max(1, Math.round(d / 30)) + (Math.round(d / 30) > 1 ? " meses" : " mes") : Math.floor(d / 120) + (d >= 240 ? " años" : " año");
/* viajes: calzada en todo el mundo, canal entre sus dos pueblos */
const ruta = (a, d) => { const l = Q.S.gra; if (!l || !l.length) return 1; let v = lista("calzada") ? 1.15 : 1; for (const g of l) if (g.t === "canal" && g.e === "lista") { if ((g.s === a && g.d2 === d) || (g.s === d && g.d2 === a)) v *= 1.35; } return v; };
/* victoria por legado: cuatro terminados y uno es una maravilla */
const legado = () => { const l = L().filter(g => g.e === "lista"), m = l.some(g => g.t === "maravilla"); return { n: l.length, m, ok: l.length >= D.VICT.legado && m }; };

/* ---------- lo que pasa en la obra ---------- */
const busca = c => L().find(g => g.id === c.g), falta = n => Q.S.P.oro < n ? "Te faltan " + Math.ceil(n - Q.S.P.oro) : "";
const mas = (g, n) => { g.lu = lim(g.lu + n, -1, 1); }, tarda = (g, n) => { g.fin += n; g.w += Math.max(0, n); }, cd = g => ("de " + def(g).c).replace(/^de el /, "del ");
const ME = {
  huelga: { v: (g, s, n) => ({ t: "Manos cruzadas", x: "En la obra de " + s.n + " nadie trabaja desde el martes. Piden comer carne una vez por semana y volver a casa en la cosecha.", op: [
    { t: "Aceptar las dos cosas (" + n + ")", no: falta(n), ef() { oro(-n); mas(g, .25); return "El miércoles trabajan cantando. Cantan pésimo, pero avanzan."; } },
    { t: "Aceptar solo la carne (" + Math.round(n / 2) + ")", no: falta(n / 2), ef() { oro(-n / 2); tarda(g, 6); return "Aceptan a medias, y trabajan igual."; } },
    { t: "Contratar a otros", ef() { mas(g, -.3); s.ira = Math.min(100, s.ira + 12); tarda(g, -8); return "Los nuevos son rápidos. En el pueblo nadie les vende pan."; } }] }) },
  casa: { si: g => g.t !== "bosque", v: (g, s, n) => ({ t: "Una casa en el medio", x: "Justo donde tiene que pasar " + def(g).c + " vive una mujer de noventa años. No quiere oro. Dice que ahí enterró a tres maridos y que le gusta tenerlos cerca.", op: [
    { t: "Cambiar los planos", n: "Atrasa la obra", ef() { tarda(g, 14); g.f *= 1.03; mas(g, .3); return "La obra hace una curva que nadie entiende. Los que saben la historia, cuando pasan, saludan a la casa."; } },
    { t: "Esperar", n: "Atrasa la obra", ef() { tarda(g, 22); mas(g, .1); return "Se sienta afuera a mirar cómo no trabajan. A las tres semanas se aburre y les dice por dónde pasar."; } },
    { t: "Sacarla", ef() { mas(g, -.45); s.ira = Math.min(100, s.ira + 14); Q.masRep(s.k, -4); return "Se va sin decir nada, con tres cajas. Todos vieron las cajas."; } }] }) },
  hallazgo: { v: (g, s, n) => ({ t: "Debajo de todo", x: "Cavando los cimientos " + cd(g) + " encuentran otros cimientos, enormes, iguales a los de tu plano. Alguien ya intentó esto, hace muchísimo.", op: [
    { t: "Construir encima", ef() { tarda(g, -12); g.f *= .95; return "Son mejores que los que ibas a hacer tú. Ahorras tiempo y oro, y duermes un poco peor."; } },
    { t: "Averiguar por qué no lo terminaron (" + Math.round(n * .6) + ")", no: falta(n * .6), ef() { oro(-n * .6); mas(g, .2); return "Se acabó el oro en la última etapa. Hay una lista de deudas tallada en la piedra. Mandas a copiarla y la cuelgas donde la veas."; } },
    { t: "Dejarlos a la vista y correr la obra", n: "Atrasa la obra", ef() { tarda(g, 16); mas(g, .35); return "Llegan curiosos de lejos a ver lo que no fue. Después se dan vuelta y miran lo que va a ser."; } }] }) },
  maestra: { si: g => g.et >= 2, v: (g, s, n) => ({ t: "Las manos de " + g.ma, x: g.ma + " dirige la obra desde el primer día. Hoy le pidió a un aprendiz que le leyera el plano, y todos fingieron no darse cuenta.", op: [
    { t: "Pedirle que enseñe a quien siga", ef() { mas(g, .3); tarda(g, 5); return "Elige a la más callada de la cuadrilla. Pasan tardes enteras tocando paredes con los ojos cerrados."; } },
    { t: "Dejar que siga hasta donde pueda", ef() { if (R() < .55) { mas(g, .2); return "Se equivoca menos que los demás. Dice que las piedras se oyen."; } g.f *= 1.06; tarda(g, 9); return "Hay que rehacer una parte entera. Nadie dice de quién fue la culpa, y ella tampoco pregunta."; } },
    { t: "Pagarle un retiro largo (" + n + ")", no: falta(n), ef() { oro(-n); mas(g, .05); return "Se va a vivir frente a la obra. Cada mañana pregunta qué falta."; } }] }) },
  corona: { si: (g, s) => !K(s).yo, v: (g, s, n) => { const k = K(s); return { t: "Un interés repentino", x: M(Q.titulo(k)) + " de " + k.n + " nunca preguntó por " + def(g).c + ". Ahora que se ve desde el palacio, ofrece " + n * 2 + " de oro a cambio de que lleve su nombre.", op: [
    { t: "Aceptar el oro", n: "+" + n * 2 + " de oro", ef() { oro(n * 2); g.no = "corona"; mas(g, -.1); Q.masRep(k.id, 8); return "Mandan a un escultor con treinta y dos letras de bronce. Alcanzan justo."; } },
    { t: "Decir que será del pueblo", ef() { mas(g, .25); Q.masRep(k.id, -4); return "La respuesta tarda. Dice “qué bonito”, y nada más."; } },
    { t: "Pedir materiales en vez de oro", ef() { g.f *= .9; Q.masRep(k.id, 2); return "Llegan doce carretas de piedra. Seis traían otra dirección. No haces preguntas."; } }] }; } },
  invierno: { si: () => Q.estacion() >= 2, v: (g, s, n) => ({ t: "El frío llega antes", x: "En " + s.n + " amaneció con hielo en los andamios. " + g.ma + " dice que se puede seguir, pero que alguien se va a caer.", op: [
    { t: "Parar hasta que pase", n: "Atrasa la obra", ef() { tarda(g, 18); mas(g, .15); return "Pasan el mes tallando adornos bajo techo. La obra se atrasa y queda más linda."; } },
    { t: "Seguir, con fuego y abrigo (" + n + ")", no: falta(n), ef() { oro(-n); mas(g, .1); return "Queman tanta leña que la nieve no se junta. Desde lejos parece una fiesta."; } },
    { t: "Seguir", ef() { if (R() < .5) { mas(g, -.3); s.pop = Math.max(5, s.pop - 2); s.ira = Math.min(100, s.ira + 8); return "Se caen dos. Uno era el que siempre decía que tuvieran cuidado."; } return "No se cae nadie. " + g.ma + " no te lo celebra."; } }] }) },
  robo: { v: (g, s, n) => ({ t: "Las cuentas no cierran", x: "Se compró piedra para dos obras y solo hay una. En " + s.n + ", el que lleva las cuentas estrenó casa, y la casa es de piedra.", op: [
    { t: "Echarlo y quedarte con la casa", n: "+" + Math.round(n * .8) + " de oro", ef() { oro(n * .8); mas(g, .05); return "Vendes la casa. Los que la compran dicen que es muy firme."; } },
    { t: "Hacerlo cargar piedra hasta pagar", ef() { tarda(g, -7); mas(g, .15); return "A los dos meses es el mejor de la cuadrilla. A los tres, conoce por primera vez el precio de las cosas."; } },
    { t: "Dejarlo pasar", ef() { g.f *= 1.08; return "Al mes, otros dos empiezan a construir."; } }] }) },
  ideaRara: { v: (g, s, n) => ({ t: "Una idea en un saco de harina", x: "Un muchacho de " + s.n + " que reparte el pan dibujó en un saco " + def(g).c + " de otra manera. " + g.ma + " miró el dibujo mucho rato y después se fue a caminar sola.", op: [
    { t: "Probar su idea", ef() { if (R() < .6) { g.f *= .88; mas(g, .15); return "Funciona. Es más simple, más barata y más linda. El muchacho sigue repartiendo pan, pero ahora llega tarde."; } g.f *= 1.07; tarda(g, 10); return "No funciona. Pero el error le enseña a " + g.ma + " algo que no sabía, y eso ya es raro."; } },
    { t: "Contratarlo como aprendiz (" + Math.round(n / 2) + ")", no: falta(n / 2), ef() { oro(-n / 2); mas(g, .2); return "Aprende tan rápido que da rabia. El pan de " + s.n + " empeora."; } },
    { t: "Seguir con el plano", ef() { return "Guardas el dibujo. A veces lo miras."; } }] }) },
  boda: { v: (g, s, n) => ({ t: "Entre los andamios", x: "Dos de la cuadrilla se conocieron cargando el mismo tronco. Se quieren casar en la obra, a medio hacer, porque dicen que ellos también están a medio hacer.", op: [
    { t: "Pagar la fiesta (" + Math.round(n * .7) + ")", no: falta(n * .7), ef() { oro(-n * .7); mas(g, .3); s.ira = Math.max(0, s.ira - 8); tarda(g, 3); return "Bailan hasta que se hunde una tarima. Al otro día la arreglan gratis."; } },
    { t: "Prestarles el lugar", ef() { mas(g, .12); return "Va todo el pueblo. Alguien talla dos nombres donde no se ven."; } },
    { t: "Aquí se trabaja", ef() { mas(g, -.15); return "Se casan en el camino. La cuadrilla entera llega tarde, con flores en el pelo."; } }] }) },
  vision: { si: g => g.et >= 1, v: (g, s, n) => ({ t: "Desde el cerro", x: "Subes a mirar. Desde arriba se entiende por primera vez " + def(g).c + ". A tu lado, un viejo dice que no alcanzará a verlo terminado.", op: [
    { t: "Traer a más gente para terminar antes (" + Math.round(n * 1.4) + ")", no: falta(n * 1.4), ef() { oro(-n * 1.4); tarda(g, -20); mas(g, .1); return "Trabajan de noche con antorchas. El viejo sube todas las noches a mirarlas."; } },
    { t: "Contarle cómo va a quedar", ef() { mas(g, .15); return "Le hablas hasta que se hace oscuro. Corrige dos cosas. Tenía razón en las dos."; } },
    { t: "Quedarte callado", ef() { return "Se quedan ahí los dos. Es un buen rato."; } }] }) },
  rumor: { v: (g, s, n) => ({ t: "Se dice en la feria", x: "En " + s.n + " corre el rumor de que " + def(g).c + " en realidad es una cárcel, una tumba o un horno, según a quién le preguntes.", op: [
    { t: "Abrir la obra a quien quiera mirar", n: "Atrasa la obra", ef() { tarda(g, 6); mas(g, .25); return "Entra todo el pueblo. Tres personas se pierden y a una le gusta tanto que se queda a trabajar."; } },
    { t: "Inventar un rumor mejor", ef() { if (R() < .6) { mas(g, .15); return "Ahora se dice que trae buena suerte tocarlo. Hay una parte brillante de tanto que la tocan."; } mas(g, -.1); return "Ahora se dice que es una cárcel que trae buena suerte."; } },
    { t: "No hacer caso", ef() { mas(g, -.1); return "Los rumores crecen más rápido que la obra."; } }] }) },
  guerra: { si: (g, s) => Object.values(K(s).guerra).some(Boolean), v: (g, s, n) => ({ t: "Piedra para otra cosa", x: "Un capitán de " + K(s).n + " llega con cuarenta soldados. Hay guerra, y quiere la piedra " + cd(g) + " para levantar un muro.", op: [
    { t: "Dársela", n: "Cuesta más oro", ef() { g.f *= 1.08; tarda(g, 10); s.muro = Math.min(6, s.muro + 1); Q.masRep(s.k, 12); return "El muro queda listo en dos semanas. Se nota que la piedra soñaba con otra cosa."; } },
    { t: "Pagarle por otra piedra (" + n + ")", no: falta(n), ef() { oro(-n); s.muro = Math.min(6, s.muro + 1); Q.masRep(s.k, 8); return "Le da lo mismo de dónde salga. A ti no."; } },
    { t: "Negarte", ef() { Q.masRep(s.k, -9); mas(g, .1); return "Se va, pero antes cuenta las piedras en voz alta."; } }] }) }
};
const E = {};
E.gMedio = { ver(S, q, c) { const g = busca(c); if (!g || g.e !== "obra" || !ME[c.m]) return null; return ME[c.m].v(g, PU(g.s), Math.round(oroEt(g, g.et) * .16)); } };
E.gVacio = { ver(S, q, c) { const g = busca(c); if (!g || g.e !== "espera") return null; const s = PU(g.s), co = costo(g).oro; return { t: "Andamios vacíos", x: "Hace dos años que nadie trabaja en " + def(g).c + " de " + s.n + ". Los niños juegan ahí. Han inventado un juego en el que uno hace de ti y nunca llega.", op: [
  { t: "Pagar la etapa que sigue (" + co + ")", no: falta(co), ef() { paga(g.id); mas(g, .2); return "La cuadrilla vuelve. Los niños tienen que cambiar las reglas."; } },
  { t: "Mandar a cuidar lo hecho (" + Math.round(co * .1) + ")", no: falta(co * .1), ef() { oro(-co * .1); return "Lo cubren con lonas. Desde lejos parece algo dormido."; } },
  { t: "Que esperen", ef() { mas(g, -.25); g.f *= 1.04; return "La lluvia entra por donde quiere. Arreglarlo también va a costar."; } }] }; } };
const FIN = { bosque: "Donde había tierra pelada ahora hay sombra. El primer ciervo aparece antes que el primer leñador.", senales: "Encienden la primera torre y, una por una, contestan todas. Una noticia cruza el mundo antes de que se enfríe la sopa.", calzada: "Un hueso de durazno rueda desde la puerta de @ y dicen que llegó a la siguiente capital. Alguien lo guardó.", graneros: "Son tan grandes que adentro hay eco. Los ratones miran la puerta y no se atreven.", canal: "Sueltan el agua y todo el pueblo corre a su lado, gritándole por dónde ir, como si no supiera.", salud: "La primera noche llegan once enfermos y salen caminando nueve. Antes salía uno.", universidad: "El primer día alguien hace una pregunta que nadie sabe contestar. Todos aplauden.", torre: "Desde arriba no se ven las fronteras. Varios reyes suben, miran y bajan callados.", jardin: "Florece todo la misma semana. Hay gente que llega, se sienta y no dice a qué vino.", reloj: "Suena la primera campanada y el pueblo entero se queda quieto, contando." };
E.gFin = { ver(S, q, c) { const g = busca(c); if (!g || g.e !== "lista") return null; const s = PU(g.s), k = K(s), X = def(g), am = g.lu > .5 ? " Lo quieren como si lo hubieran hecho ellos. Lo hicieron ellos." : g.lu < -.3 ? " En la inauguración hay sillas vacías, y todos saben de quiénes eran." : ""; return { t: nom(g), x: FIN[g.v || g.t].replace("@", s.n) + am + " Tardó " + tiempo(g.d3 - g.d) + " y te costó " + Math.round(g.gas) + " de oro.", op: [
  { t: "Que lleve tu nombre", no: g.no === "corona" ? "Ya vendiste el nombre" : "", n: "Tu fama sube en todos los reinos", ef() { g.fi = "tu"; for (const r of Q.vivosR()) Q.masRep(r.id, 6); return "Lo tallan arriba de la entrada. Es raro leerlo ahí, tan quieto."; } },
  { t: "Que lleve el de " + g.ma, no: g.no === "corona" ? "Ya vendiste el nombre" : "", n: "El pueblo no lo olvida", ef() { g.fi = "ma"; mas(g, .3); s.ira = 0; if (s.le !== undefined) s.le = Math.min(100, s.le + 12); return "La buscan entre la gente para contarle. Está revisando una esquina que no la convence."; } },
  { t: g.no === "corona" ? "Dejar que la corona corte la cinta" : "Regalárselo a la corona", n: "Mucha fama en " + k.n, ef() { g.fi = "corona"; Q.masRep(k.id, 22); if (raiz.QO && !k.yo) raiz.QO.favor(s, 2); return "Hay un discurso larguísimo. Te nombran al final, casi bien."; } }] }; } };
const DES = {
  bosque: s => ["Los árboles de " + s.n, "En el bosque que mandaste a plantar aparecieron lobos. Nadie los trajo. La gente de " + s.n + " no sabe si alegrarse."], senales: s => ["Un mensaje sin dueño", "Las torres repiten desde anoche un mensaje que nadie reconoce haber mandado: “¿sigues ahí?”."],
  calzada: s => ["Lo que trae un camino", "Por la calzada llegaron especias, canciones y un hombre que vende remedios falsos. En " + s.n + " preguntan si se puede cerrar por las noches."], graneros: s => ["Una llave", "Hay cosecha buena y los graneros están llenos. Un rey te ofrece mucho oro por ser el único que tenga la llave."],
  canal: s => ["Dos orillas", "El canal partió en dos un campo de " + s.n + ". Dos hermanos quedaron uno a cada lado y llevan meses sin hablarse, gritando."], salud: s => ["Una médica joven", "Una de las médicas que se formó en " + s.n + " quiere abrir un cuerpo muerto para ver cómo funciona. Medio pueblo quiere quemar la casa."],
  universidad: s => ["Una clase peligrosa", "En la universidad de " + s.n + " una maestra enseña que los reyes son personas comunes que nacieron en una casa grande. Hay lista de espera para entrar."], maravilla: s => ["Alguien que vino a pie", "Una mujer caminó dos meses para ver lo que hiciste en " + s.n + ". Lo miró un momento, dijo “ah” y se puso a llorar. Quiere conocerte."]
};
E.gDespues = { ver(S, q, c) {
  const g = busca(c); if (!g || g.e !== "lista") return null; const s = PU(g.s), k = K(s), [t, x] = DES[g.t](s), rep = n => Q.masRep(k.id, n); const O = {
    bosque: [["Dejarlos vivir", () => { s.ira = Math.min(100, s.ira + 4); mas(g, .1); return "Al año hay menos conejos y mejores huertos. Los lobos no piden las gracias."; }], ["Pagar cazadores (120)", () => { oro(-120); rep(3); return "Vuelven con dos pieles y una historia mucho más grande que los lobos."; }, 120]],
    senales: [["Contestar “sí”", () => { if (raiz.QF) mas(g, .2); return "Las torres se quedan a oscuras un momento. Después, una por una, contestan: “bien”."; }], ["Buscar quién fue (80)", () => { oro(-80); return "Era un aprendiz de catorce años, de turno, solo, en la torre más lejana. Le mandas compañía."; }, 80], ["Prohibir los mensajes sin firma", () => { mas(g, -.2); return "Desde entonces solo pasan precios. Las torres hacen su trabajo."; }]],
    calzada: [["Poner guardias en las posadas (200)", () => { oro(-200); rep(6); mas(g, .1); return "El de los remedios se va. Al mes vuelve, con otro sombrero."; }, 200], ["Cobrar un peaje", () => { oro(450); mas(g, -.25); s.ira = Math.min(100, s.ira + 6); return "Juntas 450 de oro en un mes. También juntas una fila."; }], ["Un camino no se cierra", () => { mas(g, .15); return "Llega también una mujer que sabe hacer queso. Nadie vuelve a mencionar lo de cerrar."; }]],
    graneros: [["Vendérsela (+1.200)", () => { oro(1200); rep(14); mas(g, -.6); g.st = 0; for (const o of Q.vivosR()) if (o !== k) Q.masRep(o.id, -8); return "Es una llave muy linda. Ese invierno, varios pueblos se acuerdan de quién la vendió."; }], ["Mandar a hacer cinco llaves", () => { mas(g, .3); for (const o of Q.vivosR()) Q.masRep(o.id, 4); return "Una para cada reino y otra para la mujer que barre. Hay que juntarse para abrir, y juntarse les cuesta más que el hambre."; }]],
    canal: [["Pagar un puente (150)", () => { oro(-150); mas(g, .2); s.ira = Math.max(0, s.ira - 6); return "El día que lo abren se encuentran en la mitad. Discuten de inmediato, pero más bajito."; }, 150], ["Que uno le compre al otro", () => { rep(2); return "Tardan un año en ponerse de acuerdo en el precio. En ese año se hablan todos los días."; }]],
    salud: [["Defenderla", () => { mas(g, .1); s.ira = Math.min(100, s.ira + 9); for (const o of vivosP()) o.mal *= .6; Q.cron("En " + s.n + " una médica dibuja por primera vez el corazón por dentro.", "tu"); return "Encuentra algo que nadie había visto. Ese año se salva gente en pueblos donde nunca oyeron su nombre."; }], ["Pedirle que espere", () => { rep(5); return "Espera. Escribe. Años después, otra abre el cuaderno y sigue donde ella quedó."; }]],
    universidad: [["Dejar que enseñe", () => { mas(g, .25); rep(-10); s.ira = Math.min(100, s.ira + 5); return "La lista de espera crece. En la última fila se sienta siempre alguien del palacio, tomando notas. A veces levanta la mano."; }], ["Cambiarla a clases de números", () => { rep(9); mas(g, -.2); return "Enseña a sumar con ejemplos de impuestos. Es peor para el rey."; }]],
    maravilla: [["Recibirla", () => { mas(g, .2); return "No quiere nada. Te cuenta que su madre le hablaba de un lugar así, inventado, para que se durmiera."; }], ["Ofrecerle que se quede a cuidarla (100)", () => { oro(-100); mas(g, .3); s.pop += 1; return "Acepta. Desde entonces hay alguien que explica todo con cariño y con fechas equivocadas."; }, 100]] }[g.t];
  return { t, x, op: O.map(o => ({ t: o[0], no: o[2] ? falta(o[2]) : "", ef: o[1] })) }; } };
Q.registrar(E);
const API = { G, MARAV, ME, E, L, def, nom, av, lista, marcha, costo, oroEt, noPuede, vecinosC, cauce, empieza, paga, auto, cuidado, dia, ruta, legado, termina, tiempo, HACE };
raiz.QY = API; if (typeof module !== "undefined") module.exports = API;
})(typeof window !== "undefined" ? window : globalThis);
