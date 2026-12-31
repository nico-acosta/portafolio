/* Quinto Reino: qué suena según lo que hay en pantalla. Solo mira la partida: nunca la cambia ni usa su azar. */
(function (raiz) {
"use strict";
const Q = raiz.QR, T = Q.T, lim = (v, a, b) => Math.max(a, Math.min(b, v)), azar = l => l[Math.floor(Math.random() * l.length)];

/* --- qué sonido lleva cada decisión. Primero por id; si no, por lo que dice el texto, de lo más concreto a lo más general. El 1 final: solo vale en el título --- */
const ID = {
  rango: "gloria", victoria: "gloria", doRey: "papel", mPlaza: "vitores", mCaja: "papel", mOferta: "puerta", mjimpuesto: "papel", mjgranero: "tierra", mjescuela: "papel", mjfrontera: "tambor", mjmoneda: "bolsa", mjley: "papel", mjejercito: "tambor", mjfiesta: "vitores", mjagua: "agua", mjvecinos: "puerta", mjcapital: "martillo", mjbosque: "hojas", mjpreso: "tranca", mjoficio: "yunque", doUnirse: "gloria", qMesa: "papel", qFirma: "papel", qMarcha: "tambor", qVuelta: "campana", qPared: "sombra", qLider: "agua", qNoche: "sombra", qCarta: "papel", qHeredera: "puerta", qUltimo: "brindis", coronacion: "gloria", talento: "gloria", oTitulo: "gloria", gFin: "gloria", uSerie: "gloria", oFin: "vitores", oCae: "derrumbe", uDerrumbe: "derrumbe", cAlud: "derrumbe",
  asalto: "espada", captura: "tranca", descubierto: "guardias", chantaje: "sombra", cobrador: "tranca", asesino: "sombra", conjuraEv: "sombra", espadaVieja: "espada", wPreso: "espada", pelea2: "espada", espiaPreso: "sombra", bLadron: "sombra", wRobo: "sombra", cLadron: "sombra", uLadron: "sombra", dDesertores: "espada", bRebelion: "tambor", revolucion: "tambor",
  tormenta: "rayo", tormentaMusica: "rayo", fiebre: "peste", sPeste: "peste", plagaRatas: "peste", cCuarentena: "peste", volcanEv: "derrumbe", dragonEv: "oso", colosoCerca: "oso", ciervoCerca: "misterio", rioPodrido: "agua", cRio: "agua", cBallena: "agua", dVado: "agua", cPozo: "agua", cHielo: "viento",
  boda: "boda", cBoda: "boda", casamentera: "amor", bFiesta: "fiesta", fiestaPueblo: "fiesta", feria: "fiesta", dTeatro: "aplauso", vCancion: "laud", lCancion: "laud", funeralRio: "duelo", nAdios: "duelo", dViudo: "triste", uViuda: "triste", huerfano: "triste", dNoche: "buho", cEstrellas: "misterio",
  guerraArmas: "guerra", guerraSanta: "guerra", cEjercito: "tambor", campoBatalla: "cuervo", audiencia: "puerta", rPide: "puerta", puerta: "puerta", reyOro: "puerta", pagoRey: "bolsa", rFavor: "gloria", rCarta: "papel", cCarta: "papel", cCartaFin: "papel", cartaAjena: "papel", dCorreo: "papel", cMapa: "papel", uMapa: "papel", cartografo: "papel",
  wPuja: "tranca", uVendedor: "bolsa", cTesoro: "misterio", uCofre: "misterio", uExcava: "tierra", sitio: "misterio", cAdivina: "misterio", profeta: "misterio", temploPide: "campana", predicador: "campana", dCampana: "campana", dSermon: "campana", invierno: "viento", cNiebla: "viento", cArena: "viento", cRueda: "parte", cAguas: "agua", cCarrera: "cascos", cJinete: "cascos", dJinete: "cascos", caballada: "caballo",
  cOso: "oso", cOsoVuelve: "oso", cPerro: "perro", cPerroOlfato: "perro", perroFin: "triste", cLoba: "lobo", lobos: "lobo", cUrraca: "cuervo", dCiervo: "hojas", cHerrero: "yunque", minero: "yunque", lenadores: "hacha", cFogata: "fuego", vFogon: "fuego", cFuego: "fuego", bFuego: "fuego", bBebe: "vitores", cFin: "misterio", cReloj: "campana", s4Turba: "tambor", s3Tumba: "duelo", rBanda: "espada", cHongos: "hojas", cArbol: "hacha",
  refugiados: "triste", bFiera: "lobo", zBase: "fuego", zCaza: "tambor", zNace: "sombra", cPatrulla: "tambor", cProhibido: "sombra", cNombre: "perro", ruina: "misterio", gDespues: "pajaro", ofertaPaz: "campana", dGloria: "laud", vApodo: "laud", cCosecha: "hojas", h_moraseca: "duelo", cPeregrinos: "laud", h_ahijado: "vitores", oMedio: "martillo", gMedio: "martillo", nDespues: "triste"
};
const DICE = [
  [/\b(un|el|tu|su) perro\b|ladra/i, "perro"], [/cachorro/i, "cachorro"], [/\blob[oa]s?\b|aúlla/i, "lobo"], [/\boso\b/i, "oso"], [/zorro/i, "zorro"], [/jabal/i, "jabali"], [/cuervo/i, "cuervo"], [/\bovejas?\b|\bcabras?\b/i, "oveja"], [/\bgat[oa]\b/i, "gato"], [/castor/i, "castor"], [/relincha|caballo/i, "caballo", 1], [/nido|pajar|pájaro/i, "pajaro"],
  [/funeral|entierr|velorio/i, "duelo"], [/ha muerto|murió|tumba/i, "duelo", 1], [/\bboda\b|se casan|novia/i, "boda"], [/incendio|se quema|en llamas|arde\b/i, "fuego"], [/derrumb|se cae el|se vino abajo/i, "derrumbe"], [/trueno|tormenta|\brayo\b/i, "rayo"], [/fiebre|\bpeste\b|enferm/i, "peste", 1], [/bandid|emboscada|desenvaina/i, "espada"], [/duelo|espada|cuchillo|asalt/i, "espada", 1], [/ejército|soldados/i, "tambor"], [/guerra|tropas/i, "tambor", 1],
  [/\bcantan?\b|canción|laúd|flauta|cantor/i, "laud"], [/\bfiesta\b|bailan/i, "fiesta"], [/baile|bailar|torneo|feria/i, "fiesta", 1], [/enamor|\bbeso|corteja/i, "amor"], [/amor\b/i, "amor", 1], [/llora\b|llorando|se despide/i, "triste"], [/triste|extraña|despedida/i, "triste", 1], [/aplau|celebra/i, "vitores"], [/campana\b|campanas/i, "campana"], [/templo|sacerdot|reliquia|milagro/i, "campana", 1], [/\bcarta\b|\bmapa\b|pergamino/i, "papel"], [/libro|escrib/i, "papel", 1],
  [/martillo|andamio/i, "martillo"], [/taller|constru|carpinter/i, "martillo", 1], [/forja|yunque/i, "yunque"], [/herrer|\bmina\b/i, "yunque", 1], [/excava|cavar\b/i, "tierra"], [/semilla|siembr|tierra/i, "tierra", 1], [/\brío\b|\bpozo\b|crecida/i, "agua"], [/ladr[oó]n|encapuch|traici/i, "sombra"], [/\brob[oóa]\b|sombra|espía|secreto/i, "sombra", 1], [/taberna|posada|cerveza|\bvino\b|brind/i, "brindis"], [/golpea.{0,12}puerta|tocan a la puerta/i, "tranca"], [/puerta/i, "tranca", 1], [/monedas/i, "bolsa"], [/deuda|\bpagar?\b|\boro\b/i, "bolsa", 1], [/duda|pregunta/i, "duda", 1]
];
const VALE = { guardias: "tranca", viento: "misterio" };   // los que se apoyan en otro
/* las escenas de la plaza llevan el ánimo que ya muestra su burbuja */
const CARA = { amor: "amor", pelea: "espada", triste: "triste", musica: "laud", oro: "bolsa", hambre: "triste", risa: "fiesta", alerta: "tambor", duda: "duda" };
const ESC = { boda: "boda", funeral: "duelo", torneo: "vitores", separa: "triste", techo: "fuego", perro: "perro", cachorro: "cachorro", trampa: "zorro", barro: "caballo", nido: "pajaro", milagro: "campana", pregon: "guerra", cantan: "laud", ninos: "aplauso", pelota: "vitores", leva: "tambor", feria: "fiesta", nieve: "aplauso", siega: "hojas" };
const ASUN = { amor: "amor", pelea: "espada", casa: "triste", paga: "bolsa", sueno: "laud", dados: "bolsa", miedo: "buho", regalo: "amor", verdad: "sombra", huerto: "tierra", oficio: "martillo", echa: "triste", teatro: "aplauso", gato: "gato", escuela: "papel", ruido: "duda", piedra: "duda", fiesta: "fiesta" };
const ANI = { lobo: "lobo", oso: "oso", ciervo: "hojas", conejo: "hojas", oveja: "oveja", caballo: "caballo", castor: "castor", zorro: "zorro", jabali: "jabali", cuervo: "cuervo" };
function deEvento(p, e) {
  const c = p.c || {}, S = Q.S; const B = (raiz.QBU || {}).SO || {}, x0 = p.id === "busca" ? (S.P.bus || []).find(x => x.id === c.i) : p.id === "asunto" ? (S.P.cgo || []).find(x => x.id === c.i) : null; let n = ID[p.id] || B[p.id] || x0 && B[(p.id === "busca" ? "p:" : "a:") + x0.k]; if (n) return VALE[n] || n;
  if (p.id === "escena") { const x = (S.esc || []).find(x => x.id === c.i); if (x) return deEscena(x); } if (p.id === "animal") { const a = S.fauna.find(a => a.id === c.i); if (a && ANI[a.t]) return ANI[a.t]; } if (p.id === "marca") return "pajaro"; if (p.id === "asunto") { const x = (S.P.cgo || []).find(x => x.id === c.i); if (x && ASUN[x.k]) return ASUN[x.k]; }
  const t = DICE.find(d => d[0].test(e.t)) || DICE.find(d => !d[2] && d[0].test(e.x.replace(/ del? [A-ZÁÉÍÓÚÑ][a-zñáéíóú]+/g, ""))); return t ? t[1] : "evento";
}
const deEscena = x => ESC[x.k] || (x.q || {}).so || (raiz.QPL.ESC[x.k] || {}).so || CARA[(raiz.QPL.ESC[x.k] || {}).i] || "evento";
/* lo que suena al tocar un botón. Lo que no está aquí suena a madera */
const BOTON = {
  compra: "compraS", objC: "bolsa", vende: "vendeS", entrega: "vende", carV: "vende", paga: "bolsa", presta: "bolsa", regala: "bolsa", dona: "bolsa", ofrenda: "bolsa", soborna: "bolsa", esc: "bolsa", graP: "bolsa", cieF: "bolsa", tributo: "bolsa", ir: "parte", va: "parte", carN: "parte", ritmo: "cascos", rumor: "brindis", invita: "brindis", juega: "perro",
  edif: "martillo", bret: "bolsa", domP: "bolsa", domX: "bolsa", domF: "vitores", domA: "papel", encE: "papel", encB: "puerta", encD: "puerta", encT: "papel", rum: "campana", rabre: "parte", rguar: "espada", funda: "martillo", obOk: "martillo", obF: "martillo", graOk: "martillo", mej: "martillo", amur: "martillo", bodega: "tranca", bguarda: "tranca", bsaca: "tranca", guarda: "tranca", saca: "tranca", btodoB: "tranca", bpide: "tranca", entrena: "tambor", reclu: "tambor", marcha: "tambor", guarn: "tambor", tro: "tambor", declara: "guerra", ataca: "batalla", paz: "campana", alia: "campana", predica: "campana", fundaFe: "campana",
  pt: "papel", ptT: "papel", mudar: "parte", cieC: "papel", cieE: "papel", nombra: "gloria", destituye: "puerta", espia: "sombra", manda: "sombra", ponInf: "sombra", intriga: "sombra", culpa: "sombra", pista: "misterio", leal: "vitores", audiencia: "puerta", favorK: "puerta", subasta: "tranca", sala: "misterio", oye: "", mesa: "", mira: "", asun: "", marca: "", puerta: "", explora: ""
};
const DEJA = { arbol: "tierra", piedra: "piedra", banca: "martillo" };
function deBoton(p, r) { if (r && r.m && !r.ok && p[0] !== "juega" && p[0] !== "ataca" && p[0] !== "tro") return "no"; if (p[0] === "pm") return { construye: "martillo", quiere: "martillo", caja: "bolsa", orden: "papel", reserva: "tranca", deja: "tranca", saca: "tranca", dejaTodo: "tranca", dejaPedido: "tranca", retira: "bolsa" }[p[1]] || "toca"; if (p[0] === "op") return r && r.exito ? "sombra" : "no"; if (p[0] === "deja") return DEJA[p[1]] || "tierra"; return p[0] in BOTON ? BOTON[p[0]] : "toca"; }

/* --- lo que se oye de fondo --- */
let v = null, sig = 0, prox = 6000, part = null, vistas = new Set();
const FUERTE = new Set(["gloria", "guerra", "boda", "duelo", "triste", "amor", "fiesta", "laud"]);
function toca(n, f, pan) { if (n && raiz.QA.suena(n, f, pan) && FUERTE.has(n) && (f === undefined || f > .55)) raiz.QM.baja(n === "duelo" ? 5 : 3.2); }
/* un punto del mapa: más suave mientras más lejos del centro, y al lado que corresponde */
function en(x, y, n, f, lejos) {
  if (!v) return; const dx = ((x + .5) * 8 - v.x) * v.z / (v.w / 2), dy = ((y + .5) * 8 - v.y) * v.z / (v.h / 2), d = Math.max(Math.abs(dx), Math.abs(dy)); if (d > (lejos || 1.05)) return; toca(n, (f || 1) * lim(1.1 - d * .55, .12, 1) * lim(.45 + v.z * .35, .4, 1), dx * .7);
}
function mezcla(o) {
  const S = Q.S, P = S.P, es = Q.estacion(), z = v.z, R = lim(v.w / 2 / z / 8, 5, 10), cx = v.x / 8, cy = v.y / 8, n = {}; let tot = 0;
  for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) { const x = Math.floor(cx + i * R / 4), y = Math.floor(cy + j * R / 4); if (x < 0 || y < 0 || x >= Q.W || y >= Q.H) continue; const p = 1 / (1 + Math.hypot(i, j) * .6), t = S.ter[Q.idx(x, y)]; n[t] = (n[t] || 0) + p; tot += p; }
  const de = (...l) => l.reduce((a, t) => a + (n[t] || 0), 0) / (tot || 1), moja = S.clima === "lluvia" || S.clima === "tormenta", vida = [1, .8, .5, .1][es] * (moja ? .35 : 1) * (S.clima === "sequia" ? .6 : 1), m = {};
  const bos = de(T.BOSQUE), cam = de(T.PASTO, T.TRIGO, T.TALADO), alto = de(T.MONTE, T.NIEVE) + de(T.COLINA) * .6 + de(T.DESIERTO, T.SECO, T.QUEMADO, T.BASALTO) * .7;
  m.bosque = lim(bos * 1.7, 0, .85) * vida; m.campo = lim(cam * 1, 0, .7) * vida * (1 - bos * .6); m.rio = lim(de(T.RIO, T.INUNDADO) * 6, 0, .7) * (es === 3 ? .4 : 1); m.olas = lim((n[T.COSTA] || 0) / (tot || 1) * 3 + de(T.MAR) * .6, 0, .7); m.pantano = lim(de(T.PANTANO) * 3, 0, .6) * vida;
  m.viento = lim(.06 + alto * .8 + (es === 3 ? .28 : 0) + (S.clima === "tormenta" ? .3 : 0) + (z < 1 ? .2 : 0), 0, .85); if (moja && es !== 3) m.lluvia = S.clima === "tormenta" ? .85 : .6; if (es === 1 && !moja) m.cigarras = lim((cam + bos) * .45, 0, .32);
  let g = 0; for (const s of S.pueblos) if (!s.ruina) { const d = Math.hypot(s.x - cx, s.y - cy); if (d < 8) g = Math.max(g, (1 - d / 8) * lim(.35 + s.pop / 420, 0, 1) * (s.peste ? .35 : 1)); } if (P && P.base && P.base.gente) { const d = Math.hypot(P.base.x - cx, P.base.y - cy), h = Object.values(P.base.gente).reduce((a, b) => a + b, 0); if (d < 7) g = Math.max(g, (1 - d / 7) * lim(.2 + h / 60, 0, .8)); } m.pueblo = g * .8;
  if (P && (P.r || P.en === -3) && !P.obs && Math.hypot(P.x - cx, P.y - cy) < R + 2) { if (o.vel && P.r) m.ruedas = .55; else { m.fogata = .6; m.grillos = es === 3 ? 0 : .3; } }   // detenido en el camino: se acampa
  let f = 0; for (const q in S.fuego) if (Math.hypot(q % Q.W - cx, Math.floor(q / Q.W) - cy) < R) f++; if (f) m.fogata = Math.max(m.fogata || 0, lim(.35 + f * .05, 0, .9));
  const k = lim(.35 + z * .45, .45, 1) * (o.modal ? .6 : 1); for (const a in m) m[a] *= k; return m;
}
/* de vez en cuando se oye algo de lo que se ve */
function suelto(o) {
  const S = Q.S, P = S.P, l = [], ve = e => Math.abs((e.x + .5) * 8 - v.x) * v.z < v.w / 2 && Math.abs((e.y + .5) * 8 - v.y) * v.z < v.h / 2, pon = (e, n, f, p) => { for (let i = 0; i < p; i++) l.push([e, n, f]); };
  if (v.z >= .9) { const a = S.fauna.filter(a => !a.muerto && ve(a)); if (a.length) { const x = azar(a); pon(x, ANI[x.t], x.t === "lobo" ? .4 : .3, 2); } } for (const e of S.ejercitos) if (ve(e)) pon(e, e.sitio ? "batalla" : "tambor", .45, 2);
  for (const s of S.pueblos) if (!s.ruina && ve(s)) { pon(s, s.peste ? "duelo" : azar(["campana", "martillo", "yunque", "gato", "perro", "cascos"]), .22, 1); } if (P && !P.obs) { if (P.cam && P.cam.perro) pon(P, "perro", .3, 1); if (P.r && !o.vel) pon(P, "buho", .4, 3); if (P.base && P.base.obra && ve(P.base)) pon(P.base, "martillo", .35, 2); } if (S.dragon && S.dragon.est !== "duerme" && ve(S.dragon)) pon(S.dragon, "oso", .6, 2);
  if (l.length) { const [e, n, f] = azar(l); en(e.x, e.y, n, f); }
}
/* se llama en cada cuadro y trabaja dos veces por segundo */
function paso(t, o) {
  if (t < sig) return; sig = t + 500; if (!raiz.QA.on) return; if (!o.jugando) { raiz.QA.ambiente({}); part = null; return; }
  v = o.v; const S = Q.S; raiz.QA.ambiente(mezcla(o)); const es = S.esc || [];
  if (part !== S) { part = S; vistas = new Set(es.map(e => e.id)); prox = t + 5000; } else for (const e of es) if (!vistas.has(e.id)) { vistas.add(e.id); if (o.vel) en(e.x, e.y, deEscena(e), .45); }
  if (t > prox && !o.modal) { prox = t + 5000 + Math.random() * 9000; suelto(o); }
}
raiz.QAM = { paso, en, toca, deEvento, deEscena, deBoton, mezcla(o) { v = o.v; return mezcla(o); }, ID, DICE, BOTON, ESC, ANI, CARA };
})(typeof window !== "undefined" ? window : globalThis);
