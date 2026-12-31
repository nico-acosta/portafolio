/* Quinto Reino: los pueblos por fuera y por dentro.
   Por fuera: casa por casa (s.ca), edificios que aparecen solos (s.hit), muros con su propio radio (s.mr), caminos de piedra (S.sobre 4) y el cementerio (s.tum). dibujo.js solo pinta esto.
   Por dentro: lealtad de cada pueblo a su corona (s.le, 0 a 100), con motivos que se pueden leer y mover. */
(function (raiz) {
"use strict";
const Q = raiz.QR || require("./motor.js"), D = raiz.QD || require("./datos.js"), B = D.BIENES, T = Q.T, V = raiz.QV || require("./vida.js"), CU = raiz.QC || require("./cultura.js"), GE = raiz.QG || require("./gente.js"), L = raiz.QL || require("./lazos.js"), J = raiz.QJ || require("./camino.js"), OB = raiz.QO || require("./obras.js"), RY = raiz.QK || require("./reyes.js"), QF = raiz.QF || require("./fama.js"), I = raiz.QI || require("./red.js");
const R = Q.rnd, ent = Q.ent, lim = Q.lim, dist = Q.dist, { oro, paga, retrasa, suerte, comida, quita, fama } = J.H, C = J.C, M = t => t[0].toUpperCase() + t.slice(1), g_ = n => Math.round(n * J.H.f(Q.S)), PU = i => Q.S.pueblos[i], K = i => Q.S.reinos[i], rey = k => Q.titulo(k), vivosP = () => Q.S.pueblos.filter(s => !s.ruina);

/* ---------- las casas ---------- */
/* e: 0 en obra, 1 habitada, 2 vacía, 3 quemada, 4 en ruinas, 5 lote libre. Cada casa es [e, día, nivel, lote] */
const MAXC = 34, hz = (a, b, c) => { let h = (a * 374761393 + b * 668265263 + c * 2147483647) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const LOT = {};
/* lugares donde puede haber una casa, en píxeles desde el centro. Se salta el agua, la roca y el camino */
function lotes(s) { const c = s.sem + ":" + s.x; if (LOT[c]) return LOT[c]; const S = Q.S, r = []; for (let i = 0; r.length < 60 && i < 130; i++) { const a = i * 2.4 + hz(s.sem % 9999, i, 2) * .7, d = 7.5 + Math.sqrt(i + (s.cap0 ? 3 : .4)) * 3.95, x = Math.round(Math.cos(a) * d * 1.18), y = Math.round(Math.sin(a) * d * .84); if (y < 0 && y > -9 && Math.abs(x) < (s.cap0 ? 12 : 6)) continue; const tx = Math.floor((s.x * 8 + 4 + x) / 8), ty = Math.floor((s.y * 8 + 4 + y) / 8); if (tx < 1 || ty < 1 || tx >= Q.W - 1 || ty >= Q.H - 1) continue; const t = S.orig[Q.idx(tx, ty)]; if (t <= T.COSTA || t === T.RIO || t === T.MONTE) continue; r.push([x, y]); } return LOT[c] = r; }
const quiere = s => lim(Math.round(1 + s.pop / 32), 1, MAXC), cuenta = (s, ...e) => (s.ca || []).filter(c => e.includes(c[0])).length, casasDe = s => cuenta(s, 0, 1);
const ETAPA = ["Aldea", "Pueblo", "Villa", "Ciudad"], etapa = s => { const n = casasDe(s); return n < 7 ? 0 : n < 14 ? 1 : n < 22 ? 2 : 3; };
const radio = s => { const l = lotes(s); let r = 9; for (const c of s.ca || []) if (c[0] !== 5 && l[c[3]]) r = Math.max(r, Math.hypot(l[c[3]][0] / 1.18, l[c[3]][1] / .84)); return r; };
const libreL = s => { const l = lotes(s), us = new Set((s.ca || []).filter(c => c[0] !== 5).map(c => c[3])), h = Object.values(s.hit || {}).concat((Q.S.obras || []).filter(o => o.s === s.id && o.px !== undefined && o.e !== "caida").map(o => ({ x: o.px, y: o.py }))); for (let i = 0; i < l.length; i++) if (!us.has(i) && !h.some(p => Math.abs(p.x - l[i][0]) < 9 && Math.abs(p.y - l[i][1]) < 7)) return i; return -1; };
function levanta(s, n) { s.ca = s.ca || []; let v = s.ca.find(c => c[0] === 5); const l = libreL(s); if (l < 0) return null; if (!v) { v = [0, 0, 0, l]; s.ca.push(v); } v[0] = 0; v[1] = Q.S.dia; v[2] = n || 0; v[3] = l; return v; }
function inicia(s) { s.ca = []; s.hit = s.hit || {}; const n = quiere(s); for (let i = 0; i < n; i++) { const c = levanta(s, s.cap0 ? (i < 4 ? 2 : 1) : i < 2 ? 1 : i % 3 === 0 ? 1 : 0); if (c) { c[0] = 1; c[1] = Q.S.dia - 200; } } s.et = etapa(s); if (s.muro) s.mr = radio(s) + 6; s.hp = [Math.round(s.pop)]; }
function crece(s) {
  const S = Q.S, d = S.dia, n = quiere(s), h = casasDe(s);
  for (const c of s.ca) { const t = d - c[1]; if (c[0] === 0 && t > 9) { c[0] = 1; c[1] = d; } else if (c[0] === 3 && t > 40) { c[0] = 4; c[1] = d; } else if (c[0] === 2 && t > 110) { c[0] = 4; c[1] = d; } else if (c[0] === 4 && t > 260) c[0] = 5; }
  if (h < n && cuenta(s, 0) < 1 + (s.pop > 300 ? 1 : 0)) { const v = s.ca.find(c => c[0] === 2) || s.ca.find(c => (c[0] === 4 || c[0] === 3) && d - c[1] > 20); if (v) { v[0] = v[0] === 2 ? 1 : 0; v[1] = d; } else levanta(s, s.pop > 160 ? 1 : 0); }
  else if (h > n) { const l = s.ca.filter(c => c[0] === 1 || c[0] === 0).sort((a, b) => b[3] - a[3])[0]; if (l) { l[0] = 2; l[1] = d; } }
  /* con oro y sin hambre, las casas mejoran desde el centro hacia afuera */
  if (R() < .07 && s.hambre < .08 && s.oro > s.pop * 2.6) { const te = [1, 1, 2, 3][s.et || 0], v = s.ca.filter(c => c[0] === 1 && c[2] < te).sort((a, b) => a[2] - b[2] || a[3] - b[3])[0]; if (v) v[2]++; }
}
/* una desgracia quema o bota algunas casas; se reconstruyen si queda gente */
function dana(s, n, e) { const l = (s.ca || []).filter(c => c[0] <= 2); for (let i = 0; i < n && l.length; i++) { const c = l.splice(Math.floor(R() * l.length), 1)[0]; c[0] = e || 3; c[1] = Q.S.dia; } }

/* ---------- lo que aparece alrededor ---------- */
const PN = (s, e) => !!(s.mio && raiz.QPM && raiz.QPM.niv(s, e));
const HIT = {
  pozo:     { n: "un pozo en la plaza", si: s => s.et > 0 },
  molino:   { n: "un molino", si: s => s.et > 0 && ((s.inv || []).includes("viento") || (s.pr.trigo || 0) > 2.1) },
  herreria: { n: "una herrería", si: s => s.et > 0 && s.her > .5 || PN(s, "herreria"), pm: "herreria" },
  muelle:   { n: "un muelle", si: s => s.et > 0 && (s.pr.pescado || 0) > .3 && !!agua(s), agua: 1 },
  corral:   { n: "un corral", si: s => (s.pr.telas || 0) > .25 },
  vina:     { n: "una viña", si: s => (s.pr.vino || 0) > .16 || PN(s, "vina"), pm: "vina" },
  puestos:  { n: "puestos de mercado", si: s => s.et > 1 && s.oro > 700 || PN(s, "mercado"), pm: "mercado" },
  posada:   { n: "una posada", si: s => s.et > 1 || PN(s, "posada"), pm: "posada" },
  /* lo que construyes tú en tus pueblos (propios.js). pm es el edificio de QPM.ED: con nivel, se dibuja como en tus bases */
  pserra: { n: "un aserradero", si: s => PN(s, "taller"), pm: "taller" },
  pmina: { n: "una mina", si: s => PN(s, "mina"), pm: "mina" },
  ptelar: { n: "un telar", si: s => PN(s, "telar"), pm: "telar" },
  psalina: { n: "una salina", si: s => PN(s, "salina"), pm: "salina" },
  pgranero: { n: "un granero", si: s => PN(s, "granero"), pm: "granero" },
  pbotica: { n: "una botica", si: s => PN(s, "botica"), pm: "botica" },
  pcuartel: { n: "un cuartel", si: s => PN(s, "cuartel"), pm: "cuartel" },
  palmacen: { n: "un almacén", si: s => PN(s, "almacen"), pm: "almacen" },
  pcocina: { n: "una cocina", si: s => PN(s, "cocina"), pm: "cocina" },
  pcaza: { n: "una cabaña de caza", si: s => PN(s, "caza"), pm: "caza" },
  pmolino: { n: "un molino", si: s => PN(s, "molino"), pm: "molino" },
  pestablo: { n: "un establo", si: s => PN(s, "establo"), pm: "establo" },
  ptorre: { n: "una torre de vigía", si: s => PN(s, "torre"), pm: "torre" },
  pescuela: { n: "una escuela", si: s => PN(s, "escuela"), pm: "escuela" },
 
  templo:   { n: "", si: s => !!s.templo },
  /* lo que se levanta cuando el pueblo aprende algo (ciencia.js) */
  rueda:      { n: "una rueda de agua", si: s => (s.inv || []).includes("rueda") },
  horno:      { n: "un horno alto", si: s => (s.inv || []).includes("horno") },
  imprenta:   { n: "una imprenta", si: s => (s.inv || []).includes("imprenta") },
  observatorio: { n: "un observatorio", si: s => (s.inv || []).includes("telescopio") },
  reloj:      { n: "una torre con reloj", si: s => (s.inv || []).includes("reloj") },
  vapor:      { n: "un taller con chimenea", si: s => (s.inv || []).includes("vapor") },
  /* marcas de lo que vivió: se quedan para siempre (cambios.js) */
  columna:    { n: "una columna", si: s => raiz.QMU && raiz.QMU.marca(s, "columna") },
  fuente:     { n: "una fuente", si: s => raiz.QMU && raiz.QMU.marca(s, "fuente") },
  santuario:  { n: "un santuario", si: s => raiz.QMU && raiz.QMU.marca(s, "santuario") },
  biblioteca: { n: "una biblioteca", si: s => raiz.QMU && raiz.QMU.marca(s, "biblioteca") },
  memorial:   { n: "un jardín", si: s => raiz.QMU && raiz.QMU.marca(s, "memorial") }
};
function agua(s) { let m = null; V.ronda(s, 4, (q, d) => { const t = Q.S.orig[q]; if ((t === T.COSTA || t === T.RIO) && (!m || d < m[0])) m = [d, q]; }); return m && m[1]; }
function sitioH(s, k) { if (HIT[k] && HIT[k].agua) { const q = agua(s); return { x: (q % Q.W - s.x) * 8, y: (((q / Q.W) | 0) - s.y) * 8 }; } const r = radio(s) + 7, h = Object.values(s.hit).concat((Q.S.obras || []).filter(o => o.s === s.id && o.px !== undefined).map(o => ({ x: o.px, y: o.py }))); for (let i = 0; i < 40; i++) { const a = hz(s.sem % 9999, i, 7) * 6.283, d = r + (i / 14 | 0) * 6, x = Math.round(Math.cos(a) * d * 1.15), y = Math.round(Math.sin(a) * d * .82), t = Q.S.orig[Q.idx(lim(s.x + Math.round(x / 8), 0, Q.W - 1), lim(s.y + Math.round(y / 8), 0, Q.H - 1))]; if (t <= T.COSTA || t === T.RIO || t === T.MONTE || h.some(p => Math.abs(p.x - x) < 13 && Math.abs(p.y - y) < 10)) continue; return { x, y }; } return { x: Math.round(r * 1.1), y: 4 }; }
function alrededor(s) { let nue = 0; for (const k in HIT) { const si = HIT[k].si(s), h = s.hit[k]; if (si && !h) { if (k !== "templo" && k !== "pozo" && (nue || R() > .4)) continue; nue = 1; s.hit[k] = k === "pozo" ? { x: s.cap0 ? 13 : 9, y: 5 } : sitioH(s, k); s.hit[k].d = Q.S.dia; } else if (!si && h) { h.m = (h.m || 0) + 1; if (h.m > 6) delete s.hit[k]; } else if (h) h.m = 0; } }
/* al terminar una obra tuya, el edificio aparece ese mismo día */
function asoma(s, e) { s.hit = s.hit || {}; for (const k in HIT) if (HIT[k].pm === e && !s.hit[k]) { s.hit[k] = sitioH(s, k); s.hit[k].d = Q.S.dia; } }
function cambia(s) {
  const e = etapa(s), a = s.et === undefined ? e : s.et; if (e === a) { s.etC = 0; return; } s.etC = (s.etC || 0) + 1; if (s.etC < 3) return; s.et = e; s.etC = 0;
  const S = Q.S, no = Object.keys(s.hit).filter(k => HIT[k] && HIT[k].n && k !== "pozo").map(k => HIT[k].n); if (e > a) Q.cron(s.n + " ya es " + ["", "un pueblo", "una villa", "una ciudad"][e] + (no.length ? ", con " + no.slice(0, 2).join(" y ") : "") + ".", "pueblo"); else Q.cron(s.n + " se achica: vuelve a ser " + ["una aldea", "un pueblo", "una villa"][e] + ". " + (cuenta(s, 2, 4) > 1 ? "Hay " + cuenta(s, 2, 4) + " casas vacías." : "Se nota en el silencio."), "pueblo");
}
/* los muros no crecen solos con cada casa: primero hay arrabales, y un buen año se amplían */
function muros(s) { if (!s.muro) { s.mr = 0; return; } const r = radio(s) + 6; if (!s.mr || s.mr > r + 14) s.mr = r; else if (r > s.mr + 5 && s.oro > 450 && R() < .3) { s.mr = r; s.oro -= 150; if (R() < .5) Q.cron(s.n + " no cabe dentro de sus muros y los corre más afuera.", "pueblo"); } }
function piedra() { const S = Q.S; let n = 0; for (const k in S.paso) { if (S.sobre[k] === 1 && S.paso[k] > 9 && R() < .4) { S.sobre[k] = 4; Q._.pinta(+k); n++; } } if (S.dia % 60 === 19 && !(raiz.QY && raiz.QY.lista("calzada"))) for (let i = 0; i < Q.N; i++) if (S.sobre[i] === 4 && !(S.paso[i] > 1.2) && R() < .2) { S.sobre[i] = 1; Q._.pinta(i); } return n; }
/* tráfico entre pueblos con obra de camino: el empedrado sale desde la puerta */
function empiedra(s) { V.ronda(s, 4, q => { if (Q.S.sobre[q] === 1) { Q.S.sobre[q] = 4; Q._.pinta(q); } }); }

/* ---------- lealtad ---------- */
const mod = (s, t, v, d) => { s.lm = (s.lm || []).filter(m => m.t !== t); s.lm.push({ t, v, h: Q.S.dia + d }); };
const TRATO = { justo: ["El trono es justo", 13], pacifico: ["No los mandan a pelear", 7], piadoso: ["El trono reza con ellos", 5], borracho: ["El trono olvida cobrar, y también gobernar", 1], belicoso: ["Se llevan a sus hijos a la guerra", -6], paranoico: ["Los vigilan", -8], avaro: ["Impuestos altos", -12], cruel: ["Miedo al trono", -18] };
/* por qué quieren o no a su corona. La simulación y la pantalla usan esta lista */
function motivos(s) {
  const S = Q.S, k = K(s.k), l = [], x = (t, v) => { v = Math.round(v); if (v) l.push({ t, v }); }, c = PU(k.cap); if (k.yo) { { const pm = S.tuto ? null : raiz.QPM, im = pm && s.mio ? pm.imp(s) : k.imp; x(["Impuestos bajos", "", "Impuestos altos"][im], [9, 0, -15][im]); if (pm && s.mio) { x("Una buena taberna", pm.niv(s, "posada") * (1 + 2 * pm.cubre(s, "musico"))); x("Una plaza donde encontrarse", pm.niv(s, "plaza") * 5); x("El pueblo ha mejorado", Math.min(8, pm.niveles(s) * .5)); } } const a = afecto(s); x("Te conocen por lo que has hecho", (a - 25) * .3); if (raiz.QMA) x("El reino nació para que nadie pase hambre", raiz.QMA.pw("leal")); } else { const t = TRATO[k.rey.rasgo]; x(t[0], t[1]); }
  if (s.hambre > .05) x("Pasan hambre", -6 - s.hambre * 55); else x("Hay pan", 7); if (s.peste) x("Hay peste", -8);
  if (s.fe && c && c !== s) { const f = CU.fe(s); if (f && k.fe) x(f.id === k.fe ? "Comparten la fe de la corona" : "La corona cree en otra cosa", f.id === k.fe ? 6 : -8); if (k.cu) x(CU.cul(s) === k.cu ? "Tienen las mismas costumbres" : "Sus costumbres son otras", CU.cul(s) === k.cu ? 5 : -7); }
  if (c === s) x("Es la capital", 15); else if (c) x("La capital queda lejos", -lim((dist(c, s) - 15) * .55, 0, 13)); const gu = Object.values(k.guerra); if (gu.length) x("La guerra se alarga", -lim((S.dia - Math.min(...gu)) / 28, 1, 14));
  if (s.con && S.dia - s.con < 900) x("Los conquistaron", -26 * (1 - (S.dia - s.con) / 900)); for (const o of (S.obras || []).filter(o => o.s === s.id && o.e === "lista" && (o.de === s.k || k.yo && o.de === undefined)).slice(0, 3)) x(M(OB.T[o.t].c) + (k.yo ? " que hiciste" : " que hizo la corona"), 5);
  if (s.ira > 45) x("Están furiosos", -(s.ira - 45) * .35); if (s.gob) { const p = s.gob.p; x("Gobierna " + p.n, 9 + (L.tiene(p, "leal") ? 5 : 0) + (L.tiene(p, "compasivo") ? 3 : 0) - (L.tiene(p, "mentiroso") ? 7 : 0)); } for (const m of s.lm || []) if (m.h > S.dia) x(m.t, m.v); return l;
}
const meta = s => lim(50 + motivos(s).reduce((a, m) => a + m.v, 0), 0, 100);
const NIVEL = [[25, "A punto de irse", "Si nadie hace algo, se irán a otro reino o formarán el suyo."], [42, "Lealtad fría", "Esconden comida, pagan menos y sus guardias desertan."], [72, "Lealtad normal", "Cumplen lo que deben, sin entusiasmo."], [101, "Lealtad firme", "Pagan bien, defienden sus muros con más fuerza y atraen gente."]], nivel = s => NIVEL.find(n => s.le < n[0]) || NIVEL[3];
/* cuánto te quieren a ti en un pueblo, por lo que hiciste ahí */
function afecto(s) { const S = Q.S, P = S.P; if (!P) return 0; let a = 12 + (P.rep[s.k] || 0) * (K(s.k).yo ? .08 : .22); for (const h of P.hec || []) if (h.s === s.id) a += QF.HE[h.t].v * 11 * Math.max(.2, 1 - (S.dia - h.d) / 1500); for (const o of S.obras || []) if (o.s === s.id && o.de === undefined && o.e === "lista") a += 10; if (S.dia - (s.culpa || -9999) < 300) a -= 10; return Math.round(lim(a, 0, 100)); }
function lealtades() {
  const S = Q.S, x = S.lea || (S.lea = { p: 0 }); for (const s of S.pueblos) {
    if (s.ruina) { suelta(s); continue; } const k = K(s.k); if (s.le === undefined) { s.lk = s.k; s.le = meta(s); } if (s.lk !== s.k) { const vol = s.vol || k.cap === s.id && S.dia - (k.nac || 0) < 12; if (vol) { s.le = Math.max(s.le, 72); s.con = 0; } else { s.le = 26; s.con = S.dia; dana(s, ent(2, 5)); } s.vol = 0; s.lk = s.k; suelta(s); s.lm = []; }
    s.lm = (s.lm || []).filter(m => m.h > S.dia); s.le = lim(s.le + (meta(s) - s.le) * .05, 0, 100); if (s.le < 28 && !s.lf) { s.lf = 1; QF.pasa(s, "lealtad"); if (k.yo && !S.P.obs) Q.aviso("En " + s.n + " hablan de irse de tu reino."); } else if (s.le > 38) s.lf = 0;
    if (s.le < 42) { s.gar *= 1 - (42 - s.le) * .0006; if (S.dia % 30 < 5) for (const b of D.COMIDA) { const q = s.st[b] * .1; s.st[b] -= q; s.esc = (s.esc || 0) + q * B[b].com; } } else if (s.esc) { s.st.pan += s.esc * .9; s.esc = 0; } if (s.le > 72) s.gar += s.pop * .0006;
    if (s.le < 23 && k.cap !== s.id && x.p < S.dia && !S.ejercitos.some(e => e.sitio && e.d === s.id) && R() < .06) seVa(s, x);
  }
}
/* a qué reino preferirían irse */
function prefieren(s) { const S = Q.S, l = []; for (const k of S.reinos) { if (!k.vivo || k.id === s.k) continue; const ps = Q.pueblosDe(k); if (!ps.length || Math.min(...ps.map(p => dist(p, s))) > 17) continue; const f = CU.fe(s); let v = ps.reduce((a, p) => a + (p.le === undefined ? 50 : p.le), 0) / ps.length - 50 + (CU.cul(s) === k.cu ? 16 : 0) + (f && f.id === k.fe ? 16 : 0); if (k.yo) v += afecto(s) - 22; else v += TRATO[k.rey.rasgo][1]; l.push({ k, v }); } return l.sort((a, b) => b.v - a.v); }
function pasaA(s, k, porque) { const S = Q.S, v = K(s.k); QF.explica(s, "cambio"); QF.pasa(s, "cambio"); s.vol = 1; s.k = k.id; if (k.cap < 0) k.cap = s.id; s.ira = Math.min(s.ira, 22); S.sucio = true; Q.efecto(s.x, s.y, "guerra"); Q.cron(s.n + " deja " + v.n + " y se une a " + k.n + (porque || "") + ".", "rebelion"); if (!v.yo && !k.yo) Q.masRel(v, k, -28); if (!v.yo && v.vivo && !v.guerra[k.id] && R() < .18) Q.guerra(v, k, "por quedarse con " + s.n); }
function seVa(s, x) { const S = Q.S, l = prefieren(s), m = l[0], v = K(s.k); x.p = S.dia + ent(45, 90); if (v.yo && !S.P.obs && !s.ult) { s.ult = 1; Q.evento("lUltimo", { s: s.id }); return; } s.ult = 0; if (m && m.v > 14 && R() < .7) { if (m.k.yo && !S.P.obs) { Q.evento("lBandera", { s: s.id }); return; } return pasaA(s, m.k, CU.cul(s) === m.k.cu && CU.cul(s) !== v.cu ? ", que tiene sus mismas costumbres" : ""); } if (!Q.independizar(s, s.n + " baja la bandera de " + v.n + " y no sube ninguna. Después de una semana, cosen la suya.")) x.p = S.dia + 25; }
/* la gente se muda hacia donde se vive mejor */
function mudanzas() { const ps = vivosP(); for (const s of ps) if (s.le < 38 && s.pop > 60) { const d = ps.filter(o => o !== s && o.le > 60 && o.hambre < .06 && !o.peste && dist(o, s) < 19).sort((a, b) => b.le - a.le)[0]; if (d) { const n = s.pop * .018; s.pop -= n; d.pop += n; if (R() < .05) Q.cron("De a una carreta por semana, la gente de " + s.n + " se muda a " + d.n + ".", "pueblo"); } } }
function coronas() { for (const k of Q.S.reinos) if (k.vivo && !k.yo) for (const s of Q.pueblosDe(k)) if (s.le !== undefined) k.oro = Math.max(0, k.oro + s.pop * .2 * (s.le - 55) / 55); }

/* ---------- gobernar con alguien ---------- */
function suelta(s) { if (!s.gob) return; const p = s.gob.p, o = V.cercano(vivosP(), s); s.gob = null; if (!o) return; Object.assign(p, { en: o.id, x: o.x, y: o.y, px: o.x, py: o.y, r: null, esp: 9 }); Q.S.gente.push(p); }
const candidatos = s => K(s.k).yo && !s.gob ? (Q.S.gente || []).filter(p => !p.muerto && !p.comp && !p.cau && p.en === s.id && p.rel > -5) : [];
function nombra(i) { const S = Q.S, s = Q.lugar(), p = s && candidatos(s).find(p => p.id === i); if (!p) return { ok: 0, m: "Ya no está aquí." }; const c = g_(50); if (S.P.oro < c) return { ok: 0, m: "Pide " + c + " para empezar." }; oro(S, -c); S.gente = S.gente.filter(x => x !== p); for (const o of S.gente) if (o.lid === p.id) o.lid = 0; Object.assign(p, { r: null, en: null, lid: 0 }); s.gob = { p, d: S.dia }; GE.anota(p, "Gobierna " + s.n + "."); Q.cron(p.n + " gobierna ahora " + s.n + ".", "tu"); return { ok: 1, m: p.n + " toma las llaves de " + s.n + " y pregunta dónde duele más." }; }
function destituye() { const s = Q.lugar(); if (!s || !s.gob) return { ok: 0, m: "" }; const n = s.gob.p.n; s.gob.p.rel -= 25; suelta(s); return { ok: 1, m: n + " deja las llaves sobre la mesa. No las tira. Eso habría sido más fácil." }; }
const GOB = { medica: s => { s.mal *= .8; s.peste *= .8; }, general: s => { s.gar += 2; }, bardo: s => { s.ira = Math.max(0, s.ira - 4); }, inventora: s => { s.oro += 25; if (R() < .03) { const i = raiz.QCI && raiz.QCI.idea(s, s.gob.p); if (i) s.inv.push(i); } }, guarda: s => V.abonaRonda(s, 4, 1), cazadora: s => { s.st.pescado += 4; }, exploradora: s => { s.oro += 30; }, predicadora: s => { s.ira = Math.max(0, s.ira - 3); }, bandolera: s => { s.oro += 45; s.ira = Math.min(100, s.ira + 1); } };
function gobiernan() { for (const s of vivosP()) if (s.gob) { const p = s.gob.p; GOB[p.rol](s); if (L.tiene(p, "ambicioso") && s.le < 50 && Q.S.dia - s.gob.d > 200 && R() < .04) { const n = p.n, f = p.f, e = p.edad; s.gob = null; if (Q.independizar(s, n + " cambia las cerraduras de " + s.n + " y se queda con el pueblo que le confiaron.", 1)) { K(s.k).rey = { n, f, edad: e, rasgo: "paranoico" }; Q.aviso(n + " te traicionó: " + s.n + " ya no es tuyo."); } } } }

/* ---------- lo que tú puedes hacer ---------- */
/* lo que haces se nota en el momento; además cada acto deja un motivo que dura meses y cambia hacia dónde tiende */
const sube = (s, n) => { const a = Math.round(s.le === undefined ? 50 : s.le); s.le = lim((s.le === undefined ? 50 : s.le) + n, 0, 100); const b = Math.round(s.le); return a === b ? "" : " La lealtad " + (b > a ? "sube" : "baja") + " de " + a + " a " + b + "."; };
/* donar: hasta 6 puntos cada 25 días. La comida vale más si pasan hambre */
function dona(s, b, q) { const S = Q.S; if (!s.ld || s.ld.h <= S.dia) s.ld = { h: S.dia + 25, n: 0 }; const n = Math.min(6 - s.ld.n, q / 5 * (D.COMIDA.includes(b) ? s.hambre > .1 ? 2.5 : 1.5 : 1)); if (n <= .01) return " Por donar, la lealtad no sube más hasta dentro de " + (s.ld.h - S.dia) + " días."; s.ld.n += n; return sube(s, n); }
const espera = (s, k) => (s[k || "lt"] || 0) > Q.S.dia ? "Vuelve en " + (s[k || "lt"] - Q.S.dia) + " días" : "", com10 = () => ["trigo", "pescado", "pan"].reduce((a, b) => a + (Q.S.P.carga[b] || 0), 0), saca10 = () => { let n = 10; for (const b of ["trigo", "pescado", "pan"]) { const q = Math.min(n, Q.S.P.carga[b] || 0); if (q > 0) { quita(Q.S, b, q); n -= q; } } };
const costoF = s => Math.round(40 + s.pop * .18), costoD = () => g_(55);
const NO = { pan: s => espera(s) || (com10() < 10 ? "Necesitas 10 de comida" : ""), fiesta: s => espera(s, "ltf") || (Q.S.P.oro < costoF(s) ? "Te faltan " + Math.ceil(costoF(s) - Q.S.P.oro) : ""), duda: s => espera(s) || (K(s.k).yo ? "Es tu reino" : Q.S.P.oro < costoD() ? "Te faltan " + Math.ceil(costoD() - Q.S.P.oro) : "") };
function haz(q) {
  const S = Q.S, s = Q.lugar(); if (!s || !NO[q]) return { ok: 0, m: "" }; const no = NO[q](s), k = K(s.k); if (no) return { ok: 0, m: no + "." }; s[q === "fiesta" ? "ltf" : "lt"] = S.dia + 25;
  if (q === "pan") { saca10(); s.st.pan += 8; mod(s, k.yo ? "Repartiste pan" : "Repartieron pan en nombre de la corona", 10, 260); s.hambre *= .7; if (!k.yo) Q.masRep(k.id, 5); const t = sube(s, 6); return { ok: 1, m: (k.yo ? "Repartes el pan tú, con las manos. Eso es lo que van a contar." : ("“De parte de " + rey(k)).replace("de el ", "del ") + "”, repites en cada puerta. Algunos hasta se lo creen.") + t }; }
  if (q === "fiesta") { oro(S, -costoF(s)); s.ira = Math.max(0, s.ira - 12); s.st.vino = Math.max(0, s.st.vino - 1); mod(s, "Hubo una fiesta", 7, 150); s.fi = { d: S.dia, h: S.dia + 8, c: CU.cul(s) }; return { ok: 1, m: "Bailan hasta los que vinieron a quejarse." + sube(s, 5) }; }
  oro(S, -costoD()); if (R() < .68 + (S.P.sig || 0)) { mod(s, "Corren rumores contra la corona", -15, 260); QF.pasa(s, "rumores", 1); return { ok: 1, m: "Dejas caer tres frases en tres tabernas. Al atardecer ya son nueve, y ninguna es tuya." + sube(s, -5), exito: 1 }; } Q.masRep(k.id, -15); mod(s, "Descubrieron a quien hablaba mal de la corona", 6, 120); return { ok: 1, m: "La tercera taberna era de la prima del alcalde. Esa noche alguien describe tu cara con mucho detalle." };
}

/* ---------- decisiones ---------- */
const E = {};
E.lBandera = { ver(S, q, c) { const s = PU(c.s), m = Q.miReino(); if (!s || s.ruina || !m || K(s.k).yo) return null; const k = K(s.k), g = g_(120); return { t: s.n + " llama a tu puerta", x: "Cinco vecinos de " + s.n + " llegan sin bandera y con las botas llenas de barro. Votaron: ya no quieren ser de " + k.n + ". “Oímos cómo se vive en " + m.n + "”, dicen. “¿Hay lugar para " + Math.round(s.pop) + "?”", op: [
  { t: "“Hay lugar”", n: k.n + " no lo va a perdonar", ef() { pasaA(s, m, ", por voluntad propia"); Q.masRep(k.id, -28); return "Se abrazan entre ellos antes que a ti. Uno pregunta de qué color es la bandera. Nadie se había fijado."; } },
  { t: "Pagarle a la corona por el cambio (" + g + ")", no: paga(S, g), ef() { oro(S, -g); k.oro += g; pasaA(s, m, ", con papeles y todo"); Q.masRep(k.id, -6); return "Se firma en tres copias. " + M(rey(k)) + " cuenta el oro y dice que ese pueblo siempre le dio problemas."; } },
  { t: "Mandarlos de vuelta con un consejo", ef() { Q.masRep(k.id, 12); mod(s, "Nadie quiso recibirlos", -6, 200); return "Escuchan el consejo hasta el final, por educación. El barro de las botas se queda en tu alfombra."; } }] }; } };
E.lUltimo = { ver(S, q, c) { const s = PU(c.s), m = Q.miReino(); if (!s || s.ruina || !K(s.k).yo) return null; const g = Math.round(90 + s.pop * .3), mo = motivos(s).filter(x => x.v < 0).sort((a, b) => a.v - b.v)[0]; return { t: "La última carta de " + s.n, x: "“No es personal”, empieza. " + (mo ? "Sigue así: “" + mo.t + "”. " : "") + "Dicen que el domingo bajarán tu bandera, salvo que tengas algo que decir antes.", op: [
  { t: "Ir a escucharlos y ceder", n: "Un año sin impuestos de ese pueblo", ef() { mod(s, "Los escuchaste", 24, 360); s.le = Math.max(s.le, 45); s.oro += 40; return "Hablan once horas. A la doce alguien trae sopa. El domingo la bandera sigue ahí, un poco torcida."; } },
  { t: "Mandar oro y un juez (" + g + ")", no: paga(S, g), ef() { oro(S, -g); mod(s, "Mandaste ayuda a tiempo", 16, 260); s.le = Math.max(s.le, 38); s.ira = Math.max(0, s.ira - 15); return "El juez falla contra ti en dos de tres asuntos. Es lo que hace que se queden."; } },
  { t: "Mandar soldados", no: S.P.tropas < 6 ? "Necesitas 6 tropas" : "", ef() { s.gar += 6; S.P.tropas -= 6; mod(s, "Mandaste soldados", -12, 400); s.le = 30; s.ira = Math.min(100, s.ira + 16); return "El domingo nadie baja la bandera. Nadie sale tampoco."; } },
  { t: "Dejar que decidan", ef() { for (const o of Q.pueblosDe(m)) if (o !== s) mod(o, "Dejaste que un pueblo decidiera", 6, 300); const l = prefieren(s)[0]; if (l && l.v > 10) pasaA(s, l.k); else Q.independizar(s, s.n + " se despide de " + m.n + " con una fiesta."); return "Bajan tu bandera, la doblan bien y te la mandan de vuelta, limpia. En los otros pueblos se habla de eso durante meses, y se habla bien."; } }] }; } };
E.lPregunta = { peso: 2.6, cada: 80, si(S) { const s = Q.lugar(); return s && !K(s.k).yo && s.le < 36 && K(s.k).cap !== s.id ? { s: s.id } : null; }, ver(S, q, c) { const s = PU(c.s), k = K(s.k), m = Q.miReino(); if (s.ruina || k.yo) return null; const p = prefieren(s)[0]; return { t: "Una reunión a oscuras", x: "En un granero de " + s.n + " hay cuarenta personas y una sola vela. Te dejan entrar porque vienes de afuera. “Dinos la verdad”, piden. “¿En otras partes también es así, o solo aquí?”", op: [
  { t: "“En otras partes se vive mejor”", ef() { mod(s, "Un viajero les contó cómo se vive afuera", -12, 240); QF.pasa(s, "rumores", 1); if (R() < .25) { Q.masRep(k.id, -14); return "Alguien apaga la vela. Al salir, un hombre te sigue tres calles anotando algo."; } return "Se quedan en silencio. " + (p ? "Alguien dice “" + p.k.n + "” en voz muy baja, para ver cómo suena." : "Alguien dibuja una bandera en el polvo."); } },
  { t: "“Hablen con su corona. Yo llevo la carta”", ef() { if (["justo", "piadoso", "pacifico"].includes(k.rey.rasgo) || R() < .3) { mod(s, "La corona los escuchó", 18, 300); Q.masRep(k.id, 8); return M(rey(k)) + " lee la carta entera, de pie. Baja un impuesto y manda dos carretas de trigo. No todos los finales son tristes."; } mod(s, "La corona se burló de su carta", -9, 200); return M(rey(k)) + " usa la carta para nivelar una mesa. Lo cuentas en el granero. Nadie se sorprende, y eso es lo peor."; } },
  { t: m ? "“En " + m.n + " hay lugar”" : "“No soy quién para opinar”", ef() { if (m) { mod(s, "Oyeron hablar de " + m.n, -10, 300); QF.hecho("pan", { s: s.id }); return "Repiten el nombre: “" + m.n + "”. Una mujer pregunta si es verdad que ahí nadie duerme con hambre. Más te vale que sea verdad."; } return "“Nadie es quién”, contesta una vieja, “y así estamos”."; } }] }; } };
E.lFiel = { peso: 1.6, cada: 240, si(S) { const m = Q.miReino(), l = m ? Q.pueblosDe(m).filter(s => s.le > 78) : []; return l.length ? { s: Q.elige(l).id } : null; }, ver(S, q, c) { const s = PU(c.s); if (s.ruina || !K(s.k).yo) return null; return { t: "Una bandera hecha a mano", x: "En " + s.n + " cosieron tu bandera entre sesenta personas. Cada una puso un pedazo de su ropa vieja. No se parece mucho a la original. Es mucho mejor.", op: [
  { t: "Usarla desde hoy en todo el reino", ef() { for (const o of Q.pueblosDe(K(s.k))) mod(o, "La bandera la hizo la gente", 7, 500); return "Se ve torcida en todas partes. En todas partes la gente busca su pedazo."; } },
  { t: "Dejarla en " + s.n, ef() { mod(s, "Guardan su propia bandera", 12, 700); suerte(40); return "La cuelgan en la plaza. Los niños la señalan y dicen: “Esa manga era de mi abuelo”."; } }] }; } };
J.ev("lCancion", 6, 140, "", S => { const s = S.pueblos.filter(s => !s.ruina && s.le < 34 && !K(s.k).yo && dist(s, S.P) < 18)[0]; return s ? { s: s.id } : null; }, (S, q, c) => { const s = PU(c.s), k = K(s.k); if (s.ruina || k.yo) return null; return { t: "La canción prohibida", x: "Un pastor silba una melodía y se calla al verte. En " + s.n + " está prohibida: la letra habla " + ("de " + rey(k)).replace(/^de el /, "del ") + ", y no bien. Es muy pegajosa.", op: [
  { t: "Silbar la segunda parte", ef() { mod(s, "Todos cantan la canción prohibida", -7, 180); suerte(20); return "Se le ilumina la cara. Silban juntos hasta el cruce. En cada casa por la que pasan se abre una ventana."; } },
  { t: "Preguntarle por qué está prohibida", ef() { const m = motivos(s).filter(x => x.v < 0).sort((a, b) => a.v - b.v)[0]; return "“Porque es verdad”, dice. " + (m ? "La primera estrofa trata de esto: “" + m.t.toLowerCase() + "”." : "No explica más."); } },
  { t: "Avisar a los guardias", ef() { Q.masRep(k.id, 7); C().culpa = (C().culpa || 0) + 1; return "Prohíben también silbar. Durante meses, " + s.n + " es el pueblo más silencioso del mundo. Todos están pensando en la canción."; } }] }; });
E.lVacia = { peso: 1.8, cada: 150, si(S) { const s = Q.lugar(); return s && cuenta(s, 2) > 1 ? { s: s.id } : null; }, ver(S, q, c) { const s = PU(c.s), n = cuenta(s, 2), g = g_(35), b = S.P.base; if (s.ruina || !n) return null; return { t: "Una casa con la mesa puesta", x: "En " + s.n + " hay " + n + (n > 1 ? " casas vacías" : " casa vacía") + ". Entras en una. La mesa está puesta para cuatro y tiene dos dedos de polvo. En la pared hay marcas con las estaturas de alguien que crecía.", op: [
  { t: "Pagar para que vivan ahí los que duermen en la calle (" + g + ")", no: paga(S, g), ef() { oro(S, -g); let x = 0; for (const h of s.ca) if (h[0] === 2 && x < 2) { h[0] = 1; h[1] = S.dia; x++; } s.pop += 9; s.ira = Math.max(0, s.ira - 5); QF.hecho("dona", { s: s.id }); return "Nadie toca la mesa la primera semana. Después alguien lava los platos y agrega una marca nueva en la pared."; } },
  { t: "Llevarte la madera", ef() { const x = s.ca.find(h => h[0] === 2); if (x) { x[0] = 4; x[1] = S.dia; } const n = J.H.mete(S, "madera", 8); return "Sacas " + n + " de madera. La pared con las marcas la dejas en pie. No sabes bien por qué."; } },
  { t: b ? "Invitar a los que quedan a " + b.n : "Cerrar la puerta con cuidado", no: b && b.gente && raiz.QB.casas(b) - raiz.QB.pob(b) < 3 ? "No hay lugar en tu base" : "", ef() { if (b && b.gente) { raiz.QB.suma(b, 3); s.pop = Math.max(20, s.pop - 3); return "Tres se van contigo. Uno se lleva la puerta: dice que una casa sin puerta no es más que una excusa."; } return "Hace un ruido chico. Parece que la casa te diera las gracias por eso."; } }] }; } };
Q.registrar(J.E); Q.registrar(E);
/* los espías saben quién está por irse */
const c1 = I.H.corte; I.H.corte = (k, a, f) => { let t = c1(k, a, f); if (f) return t; const l = Q.pueblosDe(k).filter(s => s.le < 32 && s.id !== k.cap).sort((a, b) => a.le - b.le)[0]; if (l) { const p = prefieren(l)[0]; t += " En " + l.n + " ya nadie quiere a la corona" + (p && p.v > 14 ? ", y miran hacia " + (p.k.yo ? "tu reino" : p.k.n) : "") + "."; } return t; };

/* ---------- el calendario ---------- */
function iniciar() { for (const s of Q.S.pueblos) { if (!s.ca) inicia(s); if (s.le === undefined && !s.ruina) { s.lk = s.k; s.le = meta(s); } if (HIT.pozo.si(s) && !s.hit.pozo) s.hit.pozo = { x: s.cap0 ? 13 : 9, y: 5, d: Q.S.dia }; } }
function dia() {
  const S = Q.S, d = S.dia; for (const s of S.pueblos) { if (!s.ca) inicia(s); if (s.le === undefined && !s.ruina) { s.lk = s.k; s.le = meta(s); } if (s.ruina) { if ((d + s.id) % 9 === 0) for (const c of s.ca) if (c[0] < 4) { c[0] = 4; c[1] = d; } else if (c[0] === 4 && d - c[1] > 500 && R() < .1) c[0] = 5; s.et = 0; continue; } if ((d + s.id) % 4 === 0) crece(s); if ((d + s.id) % 30 === 0) { cambia(s); alrededor(s); muros(s); } if ((d + s.id) % 60 === 0) { s.hp = s.hp || []; s.hp.push(Math.round(s.pop)); if (s.hp.length > 48) s.hp.shift(); } }
  for (const o of S.obras || []) if (o.px === undefined && o.s >= 0 && PU(o.s) && PU(o.s).hit) { const p = sitioH(PU(o.s), "obra"); o.px = p.x; o.py = p.y; } else if (o.t === "camino" && o.e === "lista" && !o.emp) { o.emp = 1; empiedra(PU(o.s)); }
  if (d % 5 === 3) lealtades(); if (d % 20 === 19) piedra(); if (d % 30 === 25) { mudanzas(); coronas(); gobiernan(); }
}
raiz.QZ = { asoma, sube, dona, MAXC, ETAPA, HIT, E, lotes, quiere, casasDe, cuenta, etapa, radio, levanta, inicia, iniciar, crece, dana, dia, mod, motivos, meta, nivel, afecto, prefieren, pasaA, seVa, lealtades, haz, NO, costoF, costoD, candidatos, nombra, destituye, suelta, gobiernan, piedra, hz };
if (typeof module !== "undefined") module.exports = raiz.QZ;
})(typeof window !== "undefined" ? window : globalThis);
