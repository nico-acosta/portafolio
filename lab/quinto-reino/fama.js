/* Quinto Reino: el mundo habla de ti. P.hec guarda hechos reales de la partida; de ahí salen tu apodo (P.ap), lo que se comenta en pueblos y caminos,
   y los encuentros con gente que oyó hablar de ti. También guarda lo que le pasa a cada pueblo (s.hi) para que la crónica explique por qué. */
(function (raiz) {
"use strict";
const Q = raiz.QR || require("./motor.js"), D = raiz.QD || require("./datos.js"), B = D.BIENES, J = raiz.QJ || require("./camino.js"), OB = raiz.QO || require("./obras.js"), TS = raiz.QT || require("./tesoros.js"), L = raiz.QL || require("./lazos.js"), GE = raiz.QG || require("./gente.js"), CU = raiz.QC || require("./cultura.js");
const R = Q.rnd, { oro, paga, retrasa, suerte, fama, pueblo, caballo } = J.H, C = J.C, M = t => t[0].toUpperCase() + t.slice(1), g_ = n => Math.round(n * J.H.f(Q.S)), PU = i => Q.S.pueblos[i], K = i => Q.S.reinos[i];
const de = t => ("de " + t).replace(/^de el /, "del "), H = () => Q.S.P.hec || (Q.S.P.hec = []);

/* ---------- hechos ---------- */
/* v: 1 bueno, -1 malo, 0 según quién lo cuente. t: lo que se dice de ti, con el lugar ya puesto */
const HE = {
  obra:     { v: 1,  t: h => "mandó a hacer " + h.x + " de " + h.n + " y no se ha caído" },
  caida:    { v: -1, t: h => "hizo " + h.x + " de " + h.n + ", que se vino abajo" },
  cara:     { v: 1,  t: h => "volvió a " + h.n + " a dar la cara cuando se cayó la obra" },
  huyo:     { v: -1, t: h => "nunca apareció por " + h.n + " después del derrumbe" },
  salvo:    { v: 1,  t: h => "hizo " + h.x + " que salvó a " + h.n },
  reliquia: { v: 1,  t: h => "devolvió " + h.x + " en " + h.n + " sin cobrar nada" },
  promesa:  { v: -1, t: h => "le prometió algo a un moribundo y lo vendió en " + h.n },
  tesoro:   { v: 0,  t: h => "encontró " + h.x },
  pedido:   { v: 1,  t: h => "le cumplió a la corona de " + h.x },
  pan:      { v: 1,  t: h => "llevó ayuda a " + h.n + " cuando nadie más iba" },
  paz:      { v: 1,  t: h => "terminó una guerra devolviendo " + h.x },
  refugio:  { v: 1,  t: h => "le abrió la puerta a la gente de " + h.n },
  cerro:    { v: -1, t: h => "dejó afuera a la gente de " + h.n + ", de noche" },
  entrego:  { v: -1, t: h => "entregó a alguien que confiaba en su palabra" },
  cobro:    { v: -1, t: h => "le cobró a " + h.n + " hasta el reloj parado" },
  deuda:    { v: 1,  t: h => "pagó la deuda de " + h.n + " de su propio bolsillo" },
  sembro:   { v: 1,  t: h => "se quedó dos días plantando árboles cerca de " + h.n },
  nieta:    { v: 1,  t: h => "le devolvió a una nieta lo que era de su abuela" },
  sombra:   { v: -1, t: h => "tuvo algo que ver con lo que pasó en " + h.n },
  base:     { v: 0,  t: h => "vive donde nadie quería vivir, en " + h.x },
  reino:    { v: 0,  t: h => "se puso una corona sin pedirle permiso a nadie" },
  guerra:   { v: -1, t: h => "le declaró la guerra a " + h.x },
  remate:   { v: 0,  t: h => "pagó una fortuna por " + h.x + " en la subasta de " + h.n },
  falso:    { v: -1, t: h => "vendió una copia como si fuera " + h.x },
  dona:     { v: 1,  t: h => "regala mercancía en " + h.n + " y no pide nada" }
};
function hecho(t, c) { const S = Q.S, P = S.P; if (!P || P.obs || !HE[t]) return; c = c || {}; let s = c.s !== undefined ? PU(c.s) : null; if (!s) s = Q.lugar() || S.pueblos.filter(s => !s.ruina).sort((a, b) => Q.dist(a, P) - Q.dist(b, P))[0]; const h = H(); h.push({ t, d: S.dia, s: s ? s.id : 0, n: s ? s.n : "", x: c.x || "" }); if (h.length > 60) h.splice(h.findIndex(x => HE[x.t].v === 0) >= 0 ? h.findIndex(x => HE[x.t].v === 0) : 0, 1); }
/* decisiones que dejan hecho */
const MARCA = { "xRefugio:0": "refugio", "xRefugio:2": "cerro", "xCobra:2": "entrego", "rCobrar:0": "cobro", "rCobrar:1": "deuda", "dDesertores:2": "entrego", "dHuerta:0": "sembro", "uHeredera:0": "nieta", "oCae:0": "cara", "oCae:2": "huyo", "dObraCaida:1": "cara" };
function marca(id, i, c) { const t = MARCA[id + ":" + i]; if (!t) return; let s = c && (id === "xRefugio" ? c.o : c.s); if (id[0] === "o" || id === "dObraCaida") { const o = OB.L().find(o => o.id === c.o); s = o && o.s; if (id === "oCae" && c.en) return; } if (id === "rCobrar") s = undefined; hecho(t, { s }); }
const n = (t, d) => H().filter(h => h.t === t && Q.S.dia - h.d < (d || 1200)).length;

/* ---------- el apodo ---------- */
/* p: cuánto lo mereces (desde 1 te lo pueden poner). pw: lo que cambia */
const AP = {
  piedra:  { n: "Manos de Piedra", p: () => n("caida") ? 0 : n("obra") / 3, e: "Todos los reinos te aprecian un poco más cada mes", pw: { fama: 1 }, s: "“Manos de Piedra”, dice alguien, y golpea la pared para mostrar que no se mueve." },
  puente:  { n: "Puente Caído", p: () => (n("caida") + n("huyo") * .5 - n("cara") * .7) / 1.6, e: "Compras un 2% más caro y tu fama baja de a poco", pw: { compra: -.02, fama: -1 }, s: "Una madre toma de la mano a su hijo cuando pasas. “Es Puente Caído”, le explica." },
  pan:     { n: "Pan Caliente", p: () => (n("pan") + n("dona") * .7 + n("deuda") * .7) / 2.4, e: "Te asaltan un 20% menos: hasta los bandidos comieron gracias a ti", pw: { riesgo: .8, fama: .7 }, s: "“¡Llegó Pan Caliente!” Los niños corren antes de saber si traes pan." },
  puerta:  { n: "Puerta Abierta", p: () => (n("refugio") + n("nieta") * .4) / 1.7, e: "Todos los reinos te aprecian un poco más cada mes", pw: { fama: 1 }, s: "Alguien deja su puerta abierta cuando pasas. Es un saludo, te explican." },
  cerrada: { n: "Puerta Cerrada", p: () => (n("cerro") + n("huyo") * .3) / 1.7, e: "Tu fama baja de a poco", pw: { fama: -1 }, s: "“¿Hay alojamiento?” “Para Puerta Cerrada, no”, contestan, y cierran la puerta." },
  palabra: { n: "Palabra de Oro", p: () => (n("pedido") - n("promesa") * 2 - n("entrego")) / 4, e: "Vendes un 3% más caro", pw: { vende: .03 }, s: "“Con Palabra de Oro no hace falta firmar”, dice el escriba, y guarda la pluma." },
  rota:    { n: "Palabra Rota", p: () => (n("promesa") + n("entrego") + n("falso") * .5) / 1.6, e: "Vendes un 3% más barato", pw: { vende: -.03 }, s: "Te piden que pagues por adelantado. A los demás, no." },
  negras:  { n: "Manos Negras", p: () => Q.S.P.casos.some(c => !c.cerrado && c.pista > 30) ? Q.S.P.culpas / 4 : 0, e: "Te asaltan un 25% menos por miedo, pero tu fama baja", pw: { riesgo: .75, fama: -1.4 }, s: "La conversación se corta cuando entras. Vuelve a empezar cuando sales." },
  urraca:  { n: "Ojo de Urraca", p: () => (Q.S.uni ? Q.S.uni.n : 0) / 12, e: "Te pagan un 8% más por los objetos únicos", pw: { objeto: .08 }, s: "Una señora esconde su broche cuando te ve. Después lo saca, a ver si le ofreces algo." },
  rama:    { n: "Rama en la Boca", p: () => n("paz") * 1.5, e: "Todos los reinos te aprecian más cada mes", pw: { fama: 1.6 }, s: "Un soldado sin guerra te invita a un trago. “Por la rama”, brinda." },
  volvio:  { n: "", p: () => n("reliquia") * 1.2, e: "Los fieles hablan bien de ti en todas partes", pw: { fama: 1 }, s: "Alguien se toca la frente al verte pasar. No lo hace por cualquiera." },
  caminos: { n: "Mil Caminos", p: () => Q.S.P.st.viajes / 110, e: "Viajas un 4% más rápido", pw: { vel: .04 }, s: "“Por ahí hay un atajo, Mil Caminos”. Ya lo conocías, pero das las gracias." },
  corona:  { n: "Quinta Corona", p: () => Q.S.P.reino != null ? 1.4 : 0, e: "Te asaltan un 20% menos", pw: { riesgo: .8 }, s: "Se inclinan a medias. No están seguros de si corresponde, y tú tampoco." },
  lata:    { n: "Oro de Lata", p: () => n("falso") / 1.6, e: "Te pagan un 15% menos por los objetos únicos", pw: { objeto: -.15 }, s: "Muerden tus monedas. Todas. Delante de ti." },
  martillo:{ n: "Último Martillo", p: () => n("remate") / 2.6, e: "Compras un 2% más barato", pw: { compra: .02 }, s: "Un vendedor te ve levantar la mano para rascarte y te baja el precio por reflejo." }
};
const apodo = () => { const a = Q.S.P && Q.S.P.ap; return a && AP[a.id] ? a : null; }, nomA = a => a ? a.n || AP[a.id].n : "", pw = x => { const a = Q.S && Q.S.P ? apodo() : null; return a && x !== "riesgo" ? AP[a.id].pw[x] || 0 : 0; }, riesgo = () => { const a = apodo(); return a ? AP[a.id].pw.riesgo || 1 : 1; };
function revisa() {
  const S = Q.S, P = S.P, a = apodo(), l = Object.keys(AP).map(id => [id, AP[id].p()]).sort((x, y) => y[1] - x[1]), m = l[0], ac = a ? AP[a.id].p() : 0; if (m[1] < 1 || a && m[0] === a.id || a && m[1] < Math.max(1, ac) * 1.2 || P.apN && P.apN[m[0]] > S.dia || P.apD > S.dia || S.pend.length) return; P.apD = S.dia + 480;   /* un apodo dura: a lo más uno cada cuatro años */
  const h = m[0] === "volvio" ? H().filter(h => h.t === "reliquia").pop() : null; Q.evento("vApodo", { id: m[0], n: h ? "Quien Devolvió " + M(h.x) : AP[m[0]].n });
}

/* ---------- lo que se conversa ---------- */
const az = (a, b) => { let z = (a * 7919 + b * 104729 + 17) >>> 0; return () => { z = (z * 1664525 + 1013904223) >>> 0; return (z >>> 8) / 16777216; }; };
const hace = d => { const m = Math.round((Q.S.dia - d) / 30); return m < 1 ? "hace poco" : m < 2 ? "hace un mes" : m < 4 ? "hace " + m + " meses" : m < 7 ? "hace dos temporadas" : m < 14 ? "hace un año" : "hace años"; };
const TONO = { "1": [t => "“¿Sabes quién " + t + "? Ese mismo carro que está ahí afuera”.", t => "“Dirán lo que quieran, pero " + t + ". Yo estuve”.", t => "“Mi cuñada dice que " + t + ". Mi cuñada no habla bien de nadie”."], "-1": [t => "“No mires ahora. Es de quien dicen que " + t + "”.", t => "“Sonríe mucho para alguien que " + t + "”.", t => "“¿Te sirvo a ti? Primero contéstame: ¿es verdad que " + t + "?”"], "0": [t => "“Me contaron que " + t + ". No sé si admirarle o tenerle miedo”.", t => "“Dicen que " + t + ". Yo también lo habría hecho, si hubiera tenido tiempo”."] };
const LEJOS = [t => "“Allá lejos hubo alguien que " + t + ". Medía dos metros y no dormía nunca”.", t => "“Dicen que " + t + ". Con una sola mano, y lloviendo”.", t => "“¿Quien " + t + "? Eso es un cuento. Nadie hace eso”."];
/* frases reales para este pueblo. No gasta azar del mundo: mirar no cambia nada */
function habla(s, cu) {
  const S = Q.S, P = S.P, k = K(s.k), r = az(s.id + 1, Math.floor(S.dia / 6)), l = [], x = (w, t) => l.push([w * (.4 + r()), t]), e = t => t[Math.floor(r() * t.length)];
  if (!P.obs) { for (const h of H().slice(-14)) { const v = HE[h.t].v, ce = Q.dist(PU(h.s) || s, s) < 16, a = Math.max(.25, 1 - (S.dia - h.d) / 900); x((ce ? 5 : 2.4) * a, ce ? e(TONO[v])(HE[h.t].t(h)) : e(LEJOS)(HE[h.t].t(h))); } const a = apodo(); if (a) x(3, AP[a.id].s); }
  for (const o of OB.L().filter(o => o.s === s.id)) { const T = OB.T[o.t]; if (o.e === "caida") x(3, "“Desde que se cayó " + T.c + ", mi tía no pasa por ahí. Vive ahí”."); else if (o.e === "obra") x(2, "“¿Que para cuándo " + T.c + "? Para cuando sea”."); else x(1.4, "“Con " + T.c + " la vida es otra. Ahora nos quejamos de otras cosas”."); }
  if (s.hambre > .12) x(4, "“Hoy comimos sopa de cuchara. La cuchara estaba muy buena”."); if (s.peste) x(5, "“No me des la mano. No es nada personal”."); if (s.corte) x(4, "“Sin puente, el trigo está a dos días. El trigo no sabe nadar”."); if (s.le < 34) x(3.6, e(["“¿La bandera? La usamos para tapar la leña”.", "“Mi hijo preguntó cómo se llama nuestro rey. Le dije que no hacía falta aprendérselo”.", "“Dicen que del otro lado el pan es más grande. Dicen tantas cosas”."])); if (s.le > 76) x(1.8, e(["“Aquí se vive bien. Si preguntas quién gobierna, te lo dicen con gusto”.", "“Pagué el impuesto y me sobró para vino. Algo están haciendo mal”."])); if (s.et === 3) x(1.4, "“Mi abuelo cazaba conejos donde ahora está la zapatería”."); if (s.ca && s.ca.filter(c => c[0] === 2).length > 2) x(2.8, "“De noche se cuentan las ventanas con luz. Ayer conté una menos”."); if (s.ira > 45) x(3.5, "“Aquí en la plaza ya no caben los enojados”, dice un hombre, muy tranquilo, afilando algo."); if (s.pop > s.pop0 * 1.35) x(2, "“Antes conocía a todos. Ahora saludo por las dudas”."); if (s.pop < s.pop0 * .6) x(3, "“En mi calle éramos nueve familias. Ahora la calle es mía”.");
  for (const i in k.guerra) if (S.reinos[i]) x(2.6, "“La guerra con " + S.reinos[i].n + " va bien, dicen. Los que lo dicen no van”."); x(1, "“" + M(Q.titulo(k)) + "? " + { belicoso: "Duerme con las botas puestas", pacifico: "Le pide perdón a las hormigas", avaro: "Cuenta las velas cuando te vas", justo: "Pierde los juicios contra sí mismo", paranoico: "Tiene un catador para el agua, y otro para vigilar al catador", cruel: "Mejor hablemos de otra cosa", piadoso: "Reza por nosotros. Preferiríamos pan", borracho: "Firmó una ley que hace obligatoria la siesta. Es lo mejor que ha hecho" }[k.rey.rasgo] + "”.");
  if (S.uni) for (const id of TS.aqui()) { const o = S.uni.o[id]; if (!o || o.su) continue; x(1.8, o.w === "gente" ? "“¿Viste lo que lleva " + ((S.gente.find(p => p.id === o.g) || {}).n || "esa persona") + "? " + M(TS.nom(id)) + ". Duerme abrazando eso”." : "“Tienen " + TS.nom(id) + " aquí mismo. Mi primo lo tocó. Ahora no deja que nadie le toque la mano”."); }
  const g = (S.gente || []).filter(p => !p.comp && !p.muerto && p.en === s.id); for (const p of g.slice(0, 4)) { const q = p.par && g.find(o => o.id === p.par), en = g.find(o => o !== p && L.op(p, o) < -40); if (en) x(2.6, "“Sienta a " + p.n + " lejos de " + en.n + ". Muy lejos. Mejor en otro pueblo”."); else if (q) x(1.6, "“" + p.n + " y " + q.n + " comparten hasta la sopa. Da un poco de asco y un poco de envidia”."); else if (p.ven) x(2.4, "“" + p.n + " pregunta por " + p.ven.n + " en todas las mesas. No pregunta para saludar”."); else if (p.log.length) x(1.1, "“¿" + p.n + "? " + p.log[p.log.length - 1][1] + " Eso dicen”."); }
  for (const v of S.rivales || []) if (!v.fuera && v.en === s.id && !v.r) x(2, "“" + v.n + " pasó preguntando los precios de todo. No compró ni una aceituna”."); if (S.sub && S.sub.s === s.id) x(4, "“Viene gente rara por la subasta. Gente que se lava las manos antes de comer”."); const f = CU.fe(s); if (f) x(1, "“Yo soy de " + f.n + ". Los días de lluvia, por lo menos”."); if (S.clima === "sequia") x(2.4, "“Mi pozo tiene eco. Eso no es bueno en un pozo”.");
  const ch = (S.cau || []).filter(c => c.s === s.id).pop(); if (ch && S.dia - ch.d < 700) x(3.4, "“Le echan la culpa al clima, pero no fue el clima”, dice una vieja. “" + ch.t + "”.");
  x(.7, "“¿Forastero? No. Nadie que llega con esa cara es forastero. Es cansado”."); return l.sort((a, b) => b[0] - a[0]).slice(0, cu || 3).map(x => x[1]);
}
function llega() { const S = Q.S, s = Q.lugar(); if (!s || s.ruina || S.P.obs || (S.P.habD || 0) > S.dia || S.pend.length) return; const l = habla(s, 1); if (l.length && R() < .45) { S.P.habD = S.dia + 6; Q.aviso("En " + s.n + ": " + l[0]); } }

/* ---------- por qué pasó lo que pasó ---------- */
const PQ = { puente: "cayó el puente", crecida: "se desbordó el río", sequia: "no llovió", hambre: "faltó el pan", peste: "llegó la peste", robo: "un ministro se robó el oro de la obra", reliquia: "se llevaron su reliquia", conquista: "entró un ejército", campos: "ardieron los campos", obra: "se vino abajo una obra", lealtad: "ya nadie quería a su corona", rumores: "alguien habló mal del trono" }, FIN = { rebelion: "el pueblo se rebeló", exodo: "la mitad de la gente se fue", ruina: "no quedó nadie", conquista: "los vecinos lo tomaron sin mucho esfuerzo", cambio: "el pueblo cambió de reino" };
/* anota algo en la historia de un pueblo. u: tuviste que ver */
function pasa(s, q, u) { const S = Q.S, h = s.hi || (s.hi = []); if (h.some(x => x.q === q && S.dia - x.d < 45)) return; h.push({ d: S.dia, a: Q.anio(), q, u: u ? 1 : 0 }); if (h.length > 14) h.shift(); }
const junta = l => l.length < 2 ? l[0] || "" : l.slice(0, -1).join(", ") + " y " + l[l.length - 1];
function explica(s, fin) {
  const S = Q.S, l = (s.hi || []).filter(x => PQ[x.q] && S.dia - x.d < 280 && x.q !== fin), u = l.some(x => x.u); if (!l.length) return; const v = []; for (const x of l) { const t = x.u && x.q === "puente" ? "cayó el puente que hiciste tú" : x.u && x.q === "campos" ? "alguien quemó los campos" : PQ[x.q]; if (!v.includes(t)) v.push(t); } const t = M("en " + s.n + " " + v.slice(-4).join(", ") + (v.length > 1 ? ", y al final " : " y ") + FIN[fin]) + "."; S.cau = (S.cau || []).concat({ d: S.dia, s: s.id, t: t.slice(0, -1) }).slice(-30); Q.cron(t, "causa", u);
}
function pueblos() {
  const S = Q.S; for (const s of S.pueblos) {
    if (s.ruina) { if (!s.hr) { s.hr = 1; if (S.dia > 30 && s.hf !== undefined) explica(s, "ruina"); } continue; } const f = s.hf || {}, y = { h: s.hambre > .18 ? 1 : 0, p: s.peste > .05 ? 1 : 0, q: S.clima === "sequia" ? 1 : 0, k: s.k, m: Math.max(s.pop, (f.m || s.pop) * .9985) }; if (s.hf) {
      if (y.h && !f.h) pasa(s, "hambre", S.dia - (s.culpaComida || -999) < 90); if (y.p && !f.p) pasa(s, "peste"); if (y.q && !f.q) pasa(s, "sequia"); if (y.k !== f.k) { const k = S.reinos[s.k]; if (k.cap === s.id && S.dia - (k.nac || 0) < 12) { explica(s, "rebelion"); pasa(s, "rebelion"); } else if (!(s.hi || []).some(x => x.q === "cambio" && S.dia - x.d < 12)) { explica(s, "conquista"); pasa(s, "conquista"); } }
      if (s.pop < y.m * .55 && !f.e) { y.e = 1; explica(s, "exodo"); pasa(s, "exodo"); } else y.e = f.e && s.pop < y.m * .8 ? 1 : 0;
      if (!f.g && s.pop > s.pop0 * 1.5 && s.hambre < .08) { y.g = 1; const o = OB.vivas(s).filter(o => o.e === "lista").map(o => OB.T[o.t].n.toLowerCase()); pasa(s, "auge"); if (o.length) { const t = "En " + s.n + " hay " + junta(o) + ", no falta el pan y ya vive la mitad más de gente que antes."; S.cau = (S.cau || []).concat({ d: S.dia, s: s.id, t: t.slice(0, -1) }).slice(-30); Q.cron(t, "causa", 0); } } else y.g = f.g && s.pop > s.pop0 * 1.2 ? 1 : 0; }
    s.hf = y;
  }
}
const VIDA = { rebelion: "Se rebeló y formó su propio reino", exodo: "Se fue la mitad de la gente", conquista: "Cambió de reino a la fuerza", cambio: "Cambió de reino porque quiso", auge: "Creció como nunca" };
const historia = s => (s.hi || []).slice().reverse().map(x => ({ a: x.a, u: x.u, t: VIDA[x.q] || M(PQ[x.q] || x.q) }));

/* ---------- encuentros con tu fama ---------- */
const E = {}, val = h => HE[h.t].v, uno = v => { const l = H().filter(h => val(h) === v && Q.S.dia - h.d > 25); return l.length ? H().indexOf(Q.elige(l)) : -1; }, cual = c => H()[c.h];
E.vApodo = { ver(S, q, c) { const a = AP[c.id]; if (!a) return null; const P = S.P, pon = () => { P.ap = { id: c.id, n: c.n, d: S.dia }; }, bueno = (a.pw.fama || 0) >= 0 && !((a.pw.vende || 0) < 0 || (a.pw.compra || 0) < 0 || (a.pw.objeto || 0) < 0), g = g_(70); return { t: "“" + c.n + "”", x: "Un desconocido te saluda desde el otro lado del camino: “¡Buenas, " + c.n + "!” No te había visto nunca. El nombre llegó antes que tú." + (P.ap ? " Ya nadie te dice " + nomA(P.ap) + "." : ""), op: [
  { t: bueno ? "Levantar la mano" : "Aguantar", n: a.e, ef() { pon(); return bueno ? "Te queda bien. Lo pruebas en voz baja un par de veces cuando nadie escucha." : "No contestas. Pero tampoco lo corriges, y eso también es una respuesta."; } },
  { t: "Pagarle a un juglar para que lo cambie (" + g + ")", no: paga(S, g), ef() { oro(S, -g); (P.apN = P.apN || {})[c.id] = S.dia + 400; if (R() < .7) return "El juglar canta otra cosa durante un mes. " + (P.ap ? "Vuelven a decirte " + nomA(P.ap) + "." : "El nombre se pierde, por ahora."); pon(); return "El juglar hace una canción tan buena sobre el nombre que ahora lo sabe todo el mundo."; } },
  { t: "“¿Quién?”", ef() { pon(); return "“Perdón, te confundí”, dice. No te confundió. Lo dice a todos los que vienen detrás."; } }] }; } };
const ev = (id, w, cada, tipo, si, ver) => J.ev(id, w, cada, tipo, S => S.P.hec && S.P.hec.length ? si(S) : null, ver);
ev("vFogon", 8, 90, "", S => { const i = uno(R() < .5 ? 1 : -1); return i < 0 ? null : { h: i }; }, (S, q, c) => { const h = cual(c); if (!h) return null; const t = HE[h.t].t(h), v = val(h); return { t: "Una historia conocida", x: "En una fogata, cuatro arrieros cuentan historias. Una te suena. “Y entonces”, dice uno, “ese mercader " + t + "”. Los demás " + (v > 0 ? "silban de admiración" : "escupen al fuego") + ". No saben quién eres.", op: [
  { t: "“Fui yo”", ef() { if (v > 0) { fama(S, 7); return "Nadie te cree hasta que ven " + "tu carreta. Después no te dejan pagar nada."; } if (R() < .5) { fama(S, 4); return "Se hace un silencio. Cuentas tu parte. No es bonita, pero es entera. Uno te pasa la botella."; } retrasa(1); return "Te piden, con mucha educación, que duermas lejos del fuego. Hace frío."; } },
  { t: "Corregir un detalle", ef() { return "“¿Y tú cómo sabes?”, preguntan. “Me contaron”, dices. La historia sigue su camino con un detalle verdadero más."; } },
  { t: v > 0 ? "Agrandarla un poco" : "Contar que fue otra persona", ef() { if (v > 0) { for (const k of Q.vivosR()) Q.masRep(k.id, 2); return "Agregas un oso. Al mes te la cuentan a ti, y ahora hay dos osos."; } h.d -= 500; C().culpa = (C().culpa || 0) + 1; return "Le pones la culpa a un nombre inventado. Se te da con una facilidad que preocupa."; } }] }; });
ev("vNinos", 6, 160, "bien", S => S.P.ap ? {} : null, S => { const a = apodo(); if (!a) return null; return { t: "Hoy me toca a mí", x: "Unos niños juegan en el camino con un cajón tirado por un perro. “¡Hoy me toca ser " + nomA(a) + " a mí!”, grita la más chica. Los demás son bandidos, un rey y una cabra.", op: [
  { t: "Pedir ser la cabra", ef() { suerte(30); return "Te dan el papel sin dudar. Eres una cabra excelente. " + M(caballo()) + " mira para otro lado."; } },
  { t: "Mirar cómo lo hace", ef() { return "Camina con las manos atrás, regatea con una piedra y al final reparte el pan imaginario entre todos. Te preguntas si de verdad eres así, o si es lo que deberías ser."; } },
  { t: "Darle tu sombrero", ef() { fama(S, 5); return "Le tapa los ojos. No se lo saca ni para dormir, según su madre. Tú pasas calor toda la semana, y vale la pena."; } }] }; });
ev("vGracias", 10, 100, "bien", S => { const l = H().filter(h => ["pan", "deuda", "refugio", "salvo", "cara", "nieta", "paz"].includes(h.t) && S.dia - h.d > 40); return l.length ? { h: H().indexOf(Q.elige(l)) } : null; }, (S, q, c) => { const h = cual(c); if (!h) return null; const b = ["pan", "vino", "telas"][h.d % 3]; return { t: "Alguien de " + (h.n || "lejos"), x: "Una persona se baja de una mula y te mira largo rato. “Tú eres quien " + HE[h.t].t(h) + "”, dice. No es una pregunta. Trae algo envuelto en un paño.", op: [
  { t: "Aceptarlo", ef() { return "Es lo que tenía. " + J.H.gana(S, b, 4) + " No espera que digas nada, y haces bien en no decirlo."; } },
  { t: "Preguntarle cómo están allá", ef() { suerte(30); const s = PU(h.s); return s && !s.ruina ? "“" + (s.hambre > .12 ? "Con hambre otra vez" : s.peste ? "Enfermos" : s.pop > s.pop0 ? "Creciendo. Hay tres bebés nuevos y uno se llama como tu caballo" : "Quedamos menos, pero los que quedamos cantamos fuerte") + "”, contesta."  : "“Ya no hay allá”, contesta. “Pero estamos”."; } }] }; });
ev("vReclamo", 10, 110, "", S => { const l = H().filter(h => ["caida", "huyo", "cobro", "cerro", "entrego", "falso"].includes(h.t) && S.dia - h.d > 40 && !h.r); return l.length ? { h: H().indexOf(Q.elige(l)) } : null; }, (S, q, c) => { const h = cual(c); if (!h) return null; const g = g_(50); return { t: "Te estaba esperando", x: "Hay alguien sentado sobre una piedra, en un camino por donde no pasa nadie. Lleva ahí desde ayer. “Tú eres quien " + HE[h.t].t(h) + "”, dice, y no se levanta. “Quería verte la cara”.", op: [
  { t: "Sentarte en la piedra del lado", ef() { h.r = 1; retrasa(1); C().culpa = 0; if (R() < .6) { h.d -= 400; return "Hablas poco y escuchas mucho. Cuando se va, no te perdona, pero te cuenta cómo se llamaba su hermano. Es más de lo que tenías."; } return "No te dice nada en todo el día. Al atardecer se levanta, asiente y se va. Todavía no sabes qué significaba."; } },
  { t: "Ofrecerle oro (" + g + ")", no: paga(S, g), ef() { h.r = 1; oro(S, -g); if (R() < .5) { h.d -= 250; return "Lo mira un buen rato. Lo toma. “No es por esto”, dice. Tú sabes que no, y que también."; } return "Deja las monedas sobre la piedra, una por una, y se va. Nadie las recoge."; } },
  { t: "“Y ya la viste”", ef() { fama(S, -6); return "“Sí”, contesta. Al mes, tu cara está dibujada en tres tabernas. Es un buen dibujo."; } }] }; });
ev("vDebate", 7, 170, "", S => { const a = uno(1), b = uno(-1); return a >= 0 && b >= 0 ? { a, b } : null; }, (S, q, c) => { const a = H()[c.a], b = H()[c.b]; if (!a || !b) return null; return { t: "Dos opiniones", x: "Dos viejos discuten a gritos en un banco. “¡Es buena gente! ¡" + M(HE[a.t].t(a)) + "!” “¡Es una rata! ¡" + M(HE[b.t].t(b)) + "!” Hablan de ti. Cuando te ven, los dos preguntan lo mismo: “¿Y tú qué dices?”", op: [
  { t: "“Los dos tienen razón”", ef() { fama(S, 5); return "Se quedan callados. Llevaban tres años discutiendo eso. “¿Y ahora qué hacemos?”, pregunta uno."; } },
  { t: "“El primero”", ef() { return "El segundo se levanta y se cambia de banco. Desde el otro banco sigue teniendo razón, solo que más lejos."; } },
  { t: "“No conozco a esa persona”", ef() { return "“Nadie la conoce”, dice uno, “ese es el problema”. Es lo más sabio que has oído en meses."; } }] }; });
ev("vCancion", 7, 220, "bien", S => { const l = H().map((h, i) => i).filter(i => S.dia - H()[i].d > 30); return l.length > 2 && S.gente && S.gente.some(p => !p.muerto && p.rol === "bardo") ? { l: l.sort(() => R() - .5).slice(0, 2), p: Q.elige(S.gente.filter(p => !p.muerto && p.rol === "bardo")).id } : null; }, (S, q, c) => { const p = S.gente.find(p => p.id === c.p && !p.muerto), a = H()[c.l[0]], b = H()[c.l[1]]; if (!p || !a || !b || a.t === b.t && a.s === b.s) return null; const el = h => () => { H().push(Object.assign({}, h, { d: S.dia })); p.fama += 5; p.rel += 5; GE.anota(p, "Escribe una canción sobre un mercader."); return "La estrena esa misma noche. Tiene un estribillo pegajoso. En un mes la silban hasta los que no te quieren, y todos se acuerdan de eso como si fuera ayer."; }; return { t: "Una canción sobre ti", x: p.n + " quiere escribir una canción sobre ti y solo tiene cuerda para una. “Tengo dos”, dice. “En una, " + HE[a.t].t(a) + ". En la otra, " + HE[b.t].t(b) + "”.", op: [{ t: "La primera", ef: el(a) }, { t: "La segunda", ef: el(b) }, { t: "Una sobre " + caballo(), ef() { suerte(25); p.fama += 9; return "Es la mejor de las tres. " + M(caballo()) + " camina distinto desde entonces."; } }] }; });
Q.registrar(J.E); Q.registrar(E);
function dia() { const S = Q.S; if (S.dia % 5 === 1) pueblos(); if (S.P.obs) return; if (S.dia % 30 === 17) { const f = pw("fama"); if (f) for (const k of Q.vivosR()) Q.masRep(k.id, f); revisa(); } }
raiz.QF = { HE, AP, MARCA, E, H, hecho, marca, apodo, nomA, pw, riesgo, revisa, habla, llega, pasa, explica, pueblos, historia, dia };
if (typeof module !== "undefined") module.exports = raiz.QF;
})(typeof window !== "undefined" ? window : globalThis);
