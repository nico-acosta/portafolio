/* Quinto Reino: administrar los pueblos de tu reino como tus bases (0.67.0, pedido de Nicolás). Todo parte en automático: lo decide el administrador.
   s.mio: { d desde cuándo, ed: { edificio: nivel }, obra: { e, f, w }, want, caja, tr: { grupo: cuánta gente } (1 es lo normal), fijo: { grupo: 1 }, or: { imp, gana, obras, guar, cuida }, p: { bien: lo que dio ayer }, c: cuentas del último mes, h: lo que dejó cada mes, log }.
   Un pueblo sigue teniendo su mercado, su gente y su lealtad: si se va, se lleva su caja. Los edificios se quedan donde están. Sin azar, y no corre en el tutorial.
   Lo que cambia se aplica en motor.js (economia, techoP, mensualMio) y en ciudad.js (motivos y lo que se ve en el mapa). */
(function (raiz) {
"use strict";
const Q = raiz.QR || require("./motor.js"), D = raiz.QD || require("./datos.js"), QZ = raiz.QZ || require("./ciudad.js"), B = D.BIENES;
const lim = (v, a, b) => v < a ? a : v > b ? b : v, K = i => Q.S.reinos[i], f0 = n => Math.round(n).toLocaleString("es-CL"), bn = k => B[k].n.toLowerCase(), hay = b => s => (s.pr[b] || 0) > .12;
/* Los mismos edificios, nombres y orden que las bases (pedido de Nicolás en la 0.69.0). k: su nombre en D.EDIF, de ahí salen el nombre y desde qué etapa va.
   o: oro del primer nivel, m: madera, h: hierro, mx: hasta dónde llega, g: la mercancía que rinde más, z: su dibujo en el mapa, no: por qué aquí no se puede */
const ED = {
  casa:     { k: "casa", t: "Cabe más gente y el pueblo crece más rápido.", o: 60, m: 14, h: 0, mx: 5 },
  campo:    { k: "granja", t: "Cada nivel da un 12% más de trigo.", o: 45, m: 8, h: 1, mx: 5, g: "trigo", no: "aquí no se da el trigo" },
  caza:     { k: "caza", t: "Los cazadores traen carne: cada nivel ahorra un 3% de la comida guardada.", o: 35, m: 6, h: 1, mx: 3, z: 1 },
  redes:    { k: "muelle", t: "Cada nivel da un 12% más de pescado.", o: 45, m: 14, h: 2, mx: 5, g: "pescado", no: "necesita agua cerca" },
  almacen:  { k: "almacen", t: "Cada nivel deja guardar un 50% más de todo lo que no es comida.", o: 60, m: 14, h: 2, mx: 5, z: 1 },
  cocina:   { k: "cocina", t: "La misma comida alcanza para más: un 9% por nivel.", o: 45, m: 6, h: 3, mx: 2, z: 1 },
  granero:  { k: "granero", t: "Cada nivel deja guardar un 50% más de comida, y se echa a perder menos.", o: 55, m: 16, h: 2, mx: 4, z: 1 },
  molino:   { k: "molino", t: "Convierte más trigo en pan, y sale más pan de cada saco.", o: 70, m: 14, h: 5, mx: 3, z: 1, si: s => (s.pr.trigo || 0) > .05, no: "aquí no se da el trigo" },
  taller:   { k: "taller", t: "Cada nivel da un 12% más de madera.", o: 50, m: 8, h: 4, mx: 5, g: "madera", z: 1, no: "no hay bosque cerca" },
  mina:     { k: "mina", t: "Cada nivel da un 12% más de hierro.", o: 65, m: 14, h: 2, mx: 5, g: "hierro", z: 1, no: "no hay hierro cerca" },
  posada:   { k: "posada", t: "Deja oro de los viajeros y sube la lealtad.", o: 70, m: 12, h: 2, mx: 3, z: 1 },
  botica:   { k: "botica", t: "Hay menos enfermos y la peste dura menos.", o: 70, m: 8, h: 3, mx: 3, z: 1 },
  establo:  { k: "establo", t: "Las carretas que comparten con tus otros lugares llevan más, y cada mes puedes sacar más del almacén.", o: 60, m: 12, h: 3, mx: 3, z: 1 },
  torre:    { k: "torre", t: "Un vigía avisa a tiempo: el pueblo se defiende un 10% mejor.", o: 70, m: 14, h: 4, mx: 1, z: 1 },
  mercado:  { k: "mercado", t: "Los puestos pagan arriendo todos los meses.", o: 80, m: 12, h: 4, mx: 5, z: 1 },
  salina:   { k: "salina", t: "Cada nivel da un 12% más de sal.", o: 50, m: 6, h: 3, mx: 5, g: "sal", z: 1, no: "aquí no hay sal" },
  telar:    { k: "telar", t: "Cada nivel da un 12% más de telas.", o: 55, m: 10, h: 3, mx: 5, g: "telas", z: 1, no: "aquí no hay lana ni lino" },
  vina:     { k: "vina", t: "Cada nivel da un 12% más de vino.", o: 60, m: 8, h: 2, mx: 5, g: "vino", z: 1, no: "aquí no se da la uva" },
  cuartel:  { k: "cuartel", t: "Cada nivel suma un 20% de guardias. También cobran.", o: 80, m: 12, h: 8, mx: 4, z: 1 },
  muro:     { k: "muralla", t: "Cuesta más tomar el pueblo.", o: 250, m: 0, h: 0, mx: 5 },
  herreria: { k: "herreria", t: "Cada nivel hace un 15% más de armas y herramientas.", o: 70, m: 10, h: 8, mx: 5, z: 1, si: s => (s.her || 0) > .05, no: "aquí nadie sabe el oficio" },
  plaza:    { k: "plaza", t: "Un lugar donde encontrarse. Sube la lealtad.", o: 90, m: 10, h: 4, mx: 1 },
  escuela:  { k: "escuela", t: "Los maestros hacen que todos rindan más: un 6% por nivel.", o: 160, m: 22, h: 6, mx: 2, z: 1 }
};
for (const e in ED) { const X = ED[e], E = D.EDIF[X.k]; X.n = E.n; X.et = E.et; if (X.z) X.z = X.k; if (X.g) X.si = hay(X.g); }
/* en qué trabaja la gente. Cada grupo junta lo que se hace con la misma gente */
const GR = {
  campo: { n: "Campo", t: "Siembran, cosechan y cuidan las viñas", b: ["trigo", "vino"] }, mar: { n: "Pesca y sal", t: "Salen en bote y juntan sal", b: ["pescado", "sal"] }, monte: { n: "Madera", t: "Cortan y asierran", b: ["madera"] },
  mina: { n: "Mina", t: "Sacan hierro y piedras finas", b: ["hierro", "joyas"] }, taller: { n: "Telares y remedios", t: "Tejen, hilan y preparan medicina", b: ["telas", "medicina"] }
};
const DE = {}; for (const g in GR) for (const b of GR[g].b) DE[b] = g;
const ORD = { imp: ["reino", "0", "1", "2"], gana: ["auto", "obras", "yo"], obras: ["auto", "no"], guar: ["auto", "poca", "mucha"], cuida: ["auto", "no"], da: ["auto", "comida", "no"], def: ["auto", "poca", "mucha", "no"], gente: ["auto", "no"] };
const PASO = .25, MANT = 1.6;

const esMio = s => !!(s && !s.ruina && !Q.S.tuto && !Q.S.P.obs && K(s.k) && K(s.k).yo), lista = () => { const m = Q.S.tuto || Q.S.P.obs ? null : Q.miReino(); return m ? Q.pueblosDe(m) : []; }, de = id => { const s = Q.S.pueblos[+id]; return esMio(s) ? s : null; };
const nace = () => ({ d: Q.S.dia, ed: {}, obra: null, want: "", caja: 0, tr: {}, fijo: {}, or: { imp: "reino", gana: "auto", obras: "auto", guar: "auto", cuida: "auto", da: "auto", def: "auto", gente: "auto" }, p: {}, c: null, h: [], log: [] });
const lee = s => s.mio || nace(), M = s => s.mio || (s.mio = nace());
const anota = (s, t) => { const l = M(s).log; l.unshift({ d: Q.S.dia, t }); if (l.length > 14) l.pop(); };
const niv = (s, e) => e === "muro" ? s.muro || 0 : s.mio ? s.mio.ed[e] || 0 : 0, /* por qué no se puede todavía, o nunca, en este lugar */ falta = (s, e) => !ED[e] ? "no existe" : niv(s, e) ? "" : ED[e].si && !ED[e].si(s) ? ED[e].no : ED[e].et > 1 && !(s.et > 0) ? "todavía no" : "", puede = (s, e) => !falta(s, e), lleno = (s, e) => niv(s, e) >= ED[e].mx, niveles = s => Object.values(lee(s).ed).reduce((a, n) => a + n, 0);

/* ---------- lo que cambia en el pueblo ---------- */
/* el trabajo: qué parte de la gente hay en cada grupo si todo está normal, y cómo queda con lo elegido */
const grupos = s => Object.keys(GR).filter(g => GR[g].b.some(b => (s.pr[b] || 0) > .02));
const peso = (s, g) => GR[g].b.reduce((a, b) => a + (s.pr[b] || 0) * B[b].base, 0), w = (s, g) => lee(s).tr[g] || 1;
function trabajo(s) { const gs = grupos(s), t = gs.reduce((a, g) => a + peso(s, g) * w(s, g), 0) || 1, t0 = gs.reduce((a, g) => a + peso(s, g), 0) || 1, N = s.pop * .55, o = {}; for (const g of gs) { const q = peso(s, g) / t0, r = peso(s, g) * w(s, g) / t; o[g] = { n: Math.max(1, Math.round(N * r)), x: Math.pow(r / Math.max(.001, q), .85), w: w(s, g), f: !!lee(s).fijo[g] }; } return o; }
function mult(s) { if (!s.mio) return null; const o = {}, t = trabajo(s); for (const b in s.pr) { const g = DE[b]; o[b] = g && t[g] ? t[g].x : 1; } for (const e in s.mio.ed) { const g = ED[e] && ED[e].g; if (g && o[g] !== undefined) o[g] *= 1 + .12 * s.mio.ed[e]; } const x = 1 + .06 * niv(s, "escuela"); if (x > 1) for (const b in o) o[b] *= x; return o; }
/* lo que ahorran la cocina y los cazadores, el molino, y cuánto cabe de cada cosa: lo que pase de ahí se pierde de a poco */
const come = s => (1 - .03 * niv(s, "caza")) * (1 - .09 * niv(s, "cocina")), muele = s => niv(s, "molino"), tope = (s, k) => Q.objetivo(s, k) * 5 * (1 + .5 * niv(s, D.COMIDA.includes(k) ? "granero" : "almacen")), vigia = s => 1 + .1 * niv(s, "torre"), carga = s => 40 + 15 * niv(s, "establo");
const cabida = s => { const r = { cosas: 0, cabeC: 0, comida: 0, cabeG: 0 }; for (const k of D.LB) { const c = D.COMIDA.includes(k); r[c ? "comida" : "cosas"] += s.st[k] || 0; r[c ? "cabeG" : "cabeC"] += tope(s, k); } return r; };
const techo = s => .14 * niv(s, "casa"), her = s => 1 + .15 * niv(s, "herreria"), guardia = s => (1 + .2 * niv(s, "cuartel")) * (esMio(s) ? { poca: .6, mucha: 1.5 }[lee(s).or.guar] || 1 : 1);
const guarda = s => niv(s, "granero"), sana = s => 1 - .22 * niv(s, "botica"), imp = s => { const v = lee(s).or.imp; return v === "reino" ? K(s.k).imp : +v; };
/* ---------- oro ---------- */
const animo = s => (1 - s.ira / 200) * (s.le === undefined ? 1 : .6 + s.le / 140) * (1 - Math.min(.6, s.hambre)) * (raiz.QGU && raiz.QGU.fase(s) === "durante" ? .3 : 1);
/* de 0 a 1: qué tan mejorado está todo lo que se produce aquí. Tener más oficios no da más oro por sí solo */
const oficios = s => { const l = Object.keys(ED).filter(e => (ED[e].g || e === "herreria") && puede(s, e)); return l.length ? l.reduce((a, e) => a + niv(s, e) / ED[e].mx, 0) / l.length : 0; };
function cuentas(s) {
  const p = s.pop, a = animo(s), au = s.aut ? .6 : 1, e = [], x = [], y = (l, n, v) => { if (v >= .5) l.push({ n, v }); };
  y(e, "Impuestos", p * [.12, .26, .5][imp(s)] * (1 - s.ira / 200) * (s.le === undefined ? 1 : .6 + s.le / 140) * au); y(e, "Arriendo del mercado", p * .075 * niv(s, "mercado") * a * au); y(e, "Viajeros en la taberna", p * .045 * niv(s, "posada") * a * au); y(e, "Lo que venden los talleres", p * .3 * oficios(s) * a * au);
  y(x, "Guardias", s.gar * .3); y(x, "Encargados", p * .035); y(x, "Cuidar los edificios", MANT * lim(p / 350, .4, 1.25) * Object.values(lee(s).ed).reduce((q, n) => q + n * (.7 + n * .15), 0)); const en = e.reduce((q, z) => q + z.v, 0), sa = x.reduce((q, z) => q + z.v, 0); return { e, s: x, en, sa, q: en - sa };
}
/* qué parte de lo que gana se queda para obras. Cuando ya no queda nada que hacer, todo es tuyo */
function parteO(s) { const m = lee(s), g = m.or.gana; if (g === "yo") return 0; if (!s.mio || !pide(s) && m.caja > 60) return 0; return g === "obras" ? 1 : .5; }
/* lo llama mensualMio: devuelve lo que entra y sale de todos tus pueblos, y cuánto queda en cada caja */
function mes(ps, tuyo) {
  let t = 0, g = 0, c = 0, v = 0; const l = []; for (const s of ps) { const m = M(s), q = cuentas(s), x = Math.max(0, q.q) * parteO(s); t += q.en; g += q.sa; c += x; l.push([s, m, q, x]); }
  const f = c > 0 ? lim((tuyo + t - g) / c, 0, 1) : 0; for (const [, m, q, x] of l) { m.caja += x * f; m.c = { e: q.e, s: q.s, q: q.q, o: x * f, d: Q.S.dia }; m.h.push(Math.round(q.q)); if (m.h.length > 12) m.h.shift(); }
  for (const s of ps) { const m = s.mio; if (m.or.gana !== "obras" && !m.obra && m.caja > 100 && !pide(s)) { v += m.caja - 100; m.caja = 100; } }   /* sin nada que construir, lo guardado también te llega */
  return { t, g, c: c * f - v };
}

/* ---------- obras ---------- */
const costo = (s, e) => { const n = niv(s, e), X = ED[e]; return e === "muro" ? { oro: 250 * (n + 1), madera: 0, hierro: 0 } : { oro: Math.round(X.o * .75 * (n + 1) * (1 + n * .45) / 5) * 5, madera: X.m * (n + 1), hierro: X.h * (n + 1) }; };
/* la madera y el hierro salen de su almacén, sin dejarlo sin nada ni tocar lo que marcaste. Lo que falte se compra */
function total(s, e) { const c = costo(s, e), r = lee(s).res || {}, da = k => r[k] ? 0 : Math.max(0, Math.floor((s.st[k] || 0) - Q.objetivo(s, k) * .35)), u = Math.min(c.madera, da("madera")), h = Math.min(c.hierro, da("hierro")), co = Math.round((c.madera - u) * B.madera.base * 1.1 + (c.hierro - h) * B.hierro.base * 1.1); return { oro: c.oro + co, base: c.oro, madera: c.madera, hierro: c.hierro, usa: u, usaH: h, compra: co }; }
const dias = (s, e) => Math.round((12 + 9 * (niv(s, e) + 1)) / lim(.7 + s.pop / 700, .8, 1.5));
const manda = s => !esMio(s) ? "Ya no es tuyo" : s.aut ? "Tiene su propio concejo y decide solo" : "";
function noObra(s, e) { const m = lee(s), t = total(s, e).oro; return !puede(s, e) ? falta(s, e)[0].toUpperCase() + falta(s, e).slice(1) : lleno(s, e) ? "Al máximo" : m.obra ? "Ya hay una obra en marcha" : m.caja < t ? "Faltan " + f0(Math.ceil(t - m.caja)) + " de oro en la caja" : ""; }
function empieza(s, e) { const m = M(s), t = total(s, e); m.caja -= t.oro; s.st.madera -= t.usa; if (t.usaH) s.st.hierro -= t.usaH; m.obra = { e, f: dias(s, e), w: dias(s, e) }; if (m.want === e) m.want = ""; anota(s, "Empieza la obra: " + ED[e].n.toLowerCase() + "."); }
function construye(id, e) { const s = de(id), no = s ? manda(s) || noObra(s, e) : "Ya no es tuyo"; if (no) return { ok: 0, m: no + "." }; empieza(s, e); return { ok: 1, m: "Empieza la obra en " + s.n + "." }; }
function quiere(id, e) { const s = de(id), no = s ? manda(s) : "Ya no es tuyo"; if (no || !puede(s, e) || lleno(s, e)) return { ok: 0, m: (no || "Aquí no se puede") + "." }; const m = M(s); if (m.want === e) { m.want = ""; return { ok: 1, m: "Ya no es lo próximo." }; } m.want = e; return { ok: 1, m: ED[e].n + " será lo próximo, en cuanto alcance el oro de la caja." }; }
function cancela(id) { const s = de(id); if (!s || !s.mio || !s.mio.obra) return { ok: 0, m: "" }; const m = s.mio, c = costo(s, m.obra.e); m.caja += Math.round(c.oro * .6 * m.obra.f / m.obra.w); m.obra = null; if (m.or.obras === "auto") m.pau = Q.S.dia + 20; return { ok: 1, m: "La obra se detiene. Vuelve a la caja una parte del oro." }; }
/* lo que haría el administrador: compara qué tan útil es cada cosa hoy con lo que cuesta */
function utiles(s) {
  const c = Q.comidaPueblo(s), p = s.pop, l = [], cab = p / s.pop0 / Math.max(.1, Q.techoP(s)); for (const e in ED) {
    if (!puede(s, e) || lleno(s, e) || e === "muro" && !(s.muro < 2)) continue; const X = ED[e], n = niv(s, e); let v = 1;
    if (e === "campo" || e === "redes") v = c < 40 ? 3 : c < 90 ? 1.5 : .8; else if (e === "granero") v = c < 60 ? 1.6 : .8; else if (e === "cocina" || e === "caza") v = c < 60 ? 1.6 : .7; else if (e === "molino") v = Q.precio(s, "pan") > B.pan.base ? 1.4 : .7; else if (e === "almacen" || e === "establo") v = .5; else if (e === "torre") v = Q.enGuerra(K(s.k)) ? 1.8 : .4; else if (e === "plaza") v = (s.le || 50) < 55 ? 2.2 : 1; else if (e === "escuela") v = 1.4; else if (e === "casa") v = cab > .85 && c > 30 ? 2.2 : .6; else if (e === "mercado") v = 2.2; else if (e === "posada") v = (s.le || 50) < 50 ? 2.2 : 1.4; else if (e === "botica") v = s.peste || s.mal > .3 ? 2.6 : .7; else if (e === "cuartel") v = Q.enGuerra(K(s.k)) ? 2.4 : .55; else if (e === "muro") v = Q.enGuerra(K(s.k)) ? 5 : 1; else v = lim(Q.precio(s, X.g || "herramientas") / B[X.g || "herramientas"].base, .6, 1.8);
    l.push({ e, v: v * Math.min(300, p) / costo(s, e).oro / (1 + n * .1) }); } return l.sort((a, b) => b.v - a.v);
}
const pide = s => { const m = lee(s); if (m.want && puede(s, m.want) && !lleno(s, m.want)) return m.want; return m.or.obras === "auto" && utiles(s)[0] ? utiles(s)[0].e : ""; };

/* ---------- gente ---------- */
function pon(id, g, d) { const s = de(id), no = s ? manda(s) : "Ya no es tuyo"; if (no) return { ok: 0, m: no + "." }; const m = M(s), v = lim(w(s, g) + d * PASO, PASO, 2.5); if (!GR[g] || v === w(s, g)) return { ok: 0, m: d > 0 ? "No cabe más gente en eso." : "Alguien tiene que seguir haciéndolo." }; m.tr[g] = v; m.fijo[g] = 1; return { ok: 1, m: "" }; }
function suelta(id, g) { const s = de(id); if (!s) return { ok: 0, m: "" }; const m = M(s); if (g) delete m.fijo[g]; else m.fijo = {}; reparte(s); return { ok: 1, m: g ? GR[g].n + " queda en automático." : "El administrador vuelve a repartir a la gente." }; }
/* en automático va más gente a lo que falta. Cambia de a poco, para que el pueblo no salte de un oficio a otro */
function reparte(s) {
  const m = M(s), c = Q.comidaPueblo(s), gs = grupos(s), v = {}; let a = 0, t = 0; for (const g of gs) { const bs = GR[g].b.filter(b => s.pr[b] > .02), q = bs.reduce((a, b) => a + s.pr[b] * B[b].base, 0) || 1; v[g] = bs.reduce((a, b) => a + Math.sqrt(Q.precio(s, b) / B[b].base) * s.pr[b] * B[b].base, 0) / q; a += v[g] * q; t += q; }
  for (const g of gs) { if (m.fijo[g]) continue; const x = lim(v[g] / (a / (t || 1) || 1) * (g === "campo" || g === "mar" ? c < 25 ? 1.7 : c < 60 ? 1.25 : 1 : 1), .75, 1.75); m.tr[g] = Math.round((w(s, g) + lim(x - w(s, g), -PASO, PASO)) * 100) / 100; }
}

/* ---------- órdenes ---------- */
function orden(id, k, v) { const s = de(id), no = s ? manda(s) : "Ya no es tuyo"; if (no) return { ok: 0, m: no + "." }; if (!Object.keys(ORD).includes(k) || !ORD[k].includes(v)) return { ok: 0, m: "" }; M(s).or[k] = v; return { ok: 1, m: k === "imp" ? s.n + ": " + ["impuestos bajos.", "impuestos normales.", "impuestos altos.", "los mismos impuestos que tu reino."][v === "reino" ? 3 : +v] : "Orden enviada a " + s.n + "." }; }
function auto(s) { const m = M(s); m.or = nace().or; m.fijo = {}; m.want = ""; delete m.res; reparte(s); } function todoAuto(id) { const l = id === undefined ? lista() : [de(id)].filter(Boolean); l.forEach(auto); return { ok: l.length ? 1 : 0, m: l.length > 1 ? "Tus " + l.length + " pueblos quedan en automático." : l.length ? l[0].n + " queda en automático." : "" }; }
function caja(id, n) { const s = de(id), P = Q.S.P, no = s ? n < 0 && manda(s) : "Ya no es tuyo"; if (no) return { ok: 0, m: no + "." }; const m = M(s), q = Math.floor(n > 0 ? Math.min(n, P.oro) : Math.min(-n, m.caja)); if (q < 1) return { ok: 0, m: n > 0 ? "No tienes oro." : "La caja está vacía." }; P.oro += n > 0 ? -q : q; m.caja += n > 0 ? q : -q; return { ok: 1, m: n > 0 ? f0(q) + " de oro a la caja de " + s.n + "." : "Retiras " + f0(q) + " de oro." }; }

/* qué comparte con tus bases y tus otros pueblos (reparto() de colonias.js). res: lo que no sale de aquí */
const comparte = (s, k) => { const m = lee(s), v = m.or.da || "auto"; return v !== "no" && !(m.res && m.res[k]) && (v !== "comida" || D.COMIDA.includes(k)); };
function reserva(id, k) { const s = de(id), no = s ? manda(s) : "Ya no es tuyo"; if (no || !B[k]) return { ok: 0, m: no ? no + "." : "" }; const m = M(s), r = m.res || (m.res = {}); if (r[k]) { delete r[k]; if (!Object.keys(r).length) delete m.res; } else r[k] = 1; return { ok: 1, m: r[k] ? s.n + " no manda ni gasta en obras: " + bn(k) + "." : "El administrador puede usarlo y compartirlo de nuevo." }; }

/* ---------- almacén: igual que en una base ---------- */
/* lo que le falta, con la misma lista que usan las carretas que reparten */
function pedidos(s) { const z = { c: s.id, p: s }, l = raiz.QCB.faltaEn(z).map(p => ({ b: p.k, n: Math.ceil(p.n), u: p.u, por: p.k === "comida" ? "queda poca para la gente" : p.k === "medicina" ? "para los enfermos" : "se está acabando" })), m = lee(s), e = pide(s); if (e && !m.obra && !s.aut) { const t = total(s, e), n = Math.ceil(t.oro - m.caja); if (n > 0) l.push({ b: "oro", n, u: 0, por: "para construir: " + ED[e].n.toLowerCase() }); } return l; }
const aqui = s => Q.lugar() === s && !Q.S.P.r, cupo = s => Math.round(s.pop * .15 * (1 + .25 * niv(s, "establo"))), queda = s => Math.max(0, Math.floor(cupo(s) - (lee(s).sac || 0)));
/* lo que puedes sacar: solo lo que sobra, y una parte por mes. Es de la gente, y en su mercado se podría volver a vender */
const sobra = (s, k) => Math.max(0, Math.floor(D.COMIDA.includes(k) ? Math.min(s.st[k] || 0, (Q.comidaPueblo(s) - 60) * s.pop * .009 / B[k].com) : (s.st[k] || 0) - Q.objetivo(s, k)));
const noSaca = (s, k) => manda(s) ? manda(s) : sobra(s, k) < 1 ? "No le sobra" : queda(s) < 1 ? "Ya sacaste lo de este mes" : Q.libre() < 1 ? "No cabe en la carreta" : "", noDeja = (s, k) => !(Q.S.P.carga[k] >= 1) ? "No llevas en la carreta" : tope(s, k) - (s.st[k] || 0) < 1 ? "No cabe más" : "";
function saca(id, k, n) { const s = de(id), P = Q.S.P; if (!s || !aqui(s)) return { ok: 0, m: "Tienes que estar ahí." }; const no = noSaca(s, k); if (no) return { ok: 0, m: no + "." }; n = Math.floor(Math.min(n, sobra(s, k), queda(s), Q.libre())); if (!(n >= 1)) return { ok: 0, m: "" }; const m = M(s); s.st[k] -= n; P.carga[k] = (P.carga[k] || 0) + n; m.sac = (m.sac || 0) + n; return { ok: 1, m: "Sacas " + n + " de " + bn(k) + "." }; }
function deja(id, k, n) { const s = de(id), P = Q.S.P; if (!s || !aqui(s)) return { ok: 0, m: "Tienes que estar ahí." }; const no = noDeja(s, k); if (no) return { ok: 0, m: no + "." }; n = Math.floor(Math.min(n, P.carga[k], tope(s, k) - (s.st[k] || 0))); if (!(n >= 1)) return { ok: 0, m: "" }; const m = M(s); P.carga[k] -= n; if (!(P.carga[k] > .001)) delete P.carga[k]; s.st[k] = (s.st[k] || 0) + n; m.sac = Math.max(0, (m.sac || 0) - n); return { ok: 1, m: "Dejas " + n + " de " + bn(k) + "." }; }
function dejaTodo(id) { const P = Q.S.P; let n = 0; for (const k of Object.keys(P.carga)) { const a = P.carga[k]; if (deja(id, k, a).ok) n += a - (P.carga[k] || 0); } return n ? { ok: 1, m: "Dejas " + n + " cosas en el almacén." + (Q.cargaT(P.carga) >= 1 ? " No cupo todo." : "") } : { ok: 0, m: Q.cargaT(P.carga) < 1 ? "Tu carreta va vacía." : "El almacén está lleno." }; }
function dejaPedido(id) { const s = de(id), P = Q.S.P, d = []; if (!s) return { ok: 0, m: "" }; for (const p of pedidos(s)) { if (p.b === "oro") continue; let n = p.n; for (const k of p.b === "comida" ? ["trigo", "pescado", "pan"] : [p.b]) { const v = p.b === "comida" ? B[k].com : 1, a = P.carga[k] || 0, q = Math.min(a, Math.ceil(n / v)); if (q < 1 || !deja(id, k, q).ok) continue; const h = a - (P.carga[k] || 0); n -= h * v; d.push(h + " de " + bn(k)); if (n <= 0) break; } } return d.length ? { ok: 1, m: "Dejas " + d.join(", ") + "." } : { ok: 0, m: "No llevas nada de lo que piden." }; }
/* el oro de la caja que no hace falta para la próxima obra */
const excede = s => { const e = pide(s); return Math.max(0, Math.floor(lee(s).caja - (e ? total(s, e).oro : 0))); }, retira = id => { const s = de(id), n = s ? excede(s) : 0; return n < 1 ? { ok: 0, m: "La caja no tiene oro de sobra." } : caja(id, -n); };

/* ---------- cada día ---------- */
function termina(s) { const m = s.mio, e = m.obra.e; m.obra = null; if (e === "muro") s.muro++; else m.ed[e] = (m.ed[e] || 0) + 1; anota(s, "Terminan la obra: " + ED[e].n.toLowerCase() + (niv(s, e) > 1 ? ", nivel " + niv(s, e) : "") + "."); if (raiz.QZ.asoma) raiz.QZ.asoma(s, e); Q.S.sucio = true; }
function cuida(s) {
  const m = s.mio; if (m.or.cuida !== "auto") return; if (s.hambre > .05 && m.caja >= 30) { const n = Math.min(m.caja, 60, s.pop * .3); m.caja -= n; s.st.pan += n / (B.pan.base * 1.3); anota(s, "Compran pan con " + f0(n) + " de la caja."); return; }
  const c = QZ.costoF(s); if ((s.ira > 45 || (s.le || 50) < 38) && m.caja >= c && (m.fi || 0) <= Q.S.dia) { m.fi = Q.S.dia + 120; m.caja -= c; s.ira = Math.max(0, s.ira - 10); QZ.sube(s, 4); QZ.mod(s, "Una fiesta para todos", 6, 90); anota(s, "El administrador paga una fiesta para calmar a la gente."); }
}
function dia() {
  const S = Q.S, P = S.P; if (S.tuto || P.obs) return; const l = lista(); if (!l.length) return; if (!P.pmA) { P.pmA = 1; Q.aviso((l.length > 1 ? "Tus pueblos se administran solos" : l[0].n + " se administra solo") + ". En Base puedes decidir obras, trabajo e impuestos."); }
  for (const s of l) {
    if (!s.mio) { s.mio = nace(); anota(s, "El pueblo parte con un administrador."); } const m = s.mio, si = raiz.QGU && raiz.QGU.fase(s) === "durante"; if (s.mal && niv(s, "botica")) s.mal *= 1 - .01 * niv(s, "botica");
    if (m.sac > 0) m.sac = Math.max(0, m.sac - cupo(s) / 30); if (m.obra && !si && --m.obra.f <= 0) termina(s); const t = (S.dia + s.id * 7) % 30; if (t === 11) reparte(s); if (t === 21) cuida(s);
    if (t % 6 === 2 && !m.obra && !si && !(m.pau > S.dia)) { const e = pide(s); if (e && !noObra(s, e)) empieza(s, e); }
  }
}
const sueltos = s => { const m = lee(s), b = nace().or; return Object.keys(b).filter(k => m.or[k] !== undefined && m.or[k] !== b[k]).length + Object.keys(m.res || {}).length + Object.keys(m.fijo).length + (m.want ? 1 : 0); };
raiz.QPM = { ED, GR, ORD, esMio, lista, de, lee, niv, puede, lleno, niveles, trabajo, grupos, mult, techo, her, guardia, guarda, sana, imp, cuentas, parteO, mes, costo, total, dias, manda, noObra, construye, quiere, cancela, utiles, pide, pon, suelta, reparte, orden, todoAuto, caja, dia, sueltos, comparte, reserva, falta, come, muele, tope, vigia, carga, cabida, pedidos, aqui, cupo, queda, sobra, noSaca, noDeja, saca, deja, dejaTodo, dejaPedido, excede, retira };
if (typeof module !== "undefined") module.exports = raiz.QPM;
})(typeof window !== "undefined" ? window : globalThis);
