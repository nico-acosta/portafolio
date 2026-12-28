/* Quinto Reino: apoderarse del mapa con oro. Un pueblo depende de ti por tus rutas, obras, préstamos y comercio; mientras más depende, menos impuestos
   cobra, acepta a tu administrador, sale más barato comprarlo y al final pide unirse solo. Los reyes se dan cuenta y reaccionan.
   s.dp: dependencia de 0 a 100. s.cv: lo que comerciaste hace poco. s.deu: lo que te debe. s.adm: tu administrador. s.por: cómo llegó a ser tuyo.
   En el reino: k.al (alarma, 0 a 100), k.tra (trabas), k.exp (expulsó tus carretas hasta), k.nov (no vende hasta). No corre en el tutorial. */
(function (raiz) {
"use strict";
const Q = raiz.QR || require("./motor.js"), D = raiz.QD || require("./datos.js"), QZ = raiz.QZ || require("./ciudad.js"), QF = raiz.QF || require("./fama.js");
const lim = (v, a, b) => v < a ? a : v > b ? b : v, K = i => Q.S.reinos[i], PU = i => Q.S.pueblos[i], f0 = n => Math.round(n).toLocaleString("es-CL"), M = t => t[0].toUpperCase() + t.slice(1), rey = k => Q.titulo(k), ORO = n => { Q.S.P.oro += n; };
const G = () => Q.S.inf || (Q.S.inf = { sig: 0, ped: 0 });
const NIVEL = [[0, "Apenas te conocen", ""], [25, "Te compran seguido", "Pagas un cuarto menos de impuestos"], [45, "Cuentan contigo", "Pagas la mitad de impuestos y aceptan a tu administrador"], [65, "Te necesitan", "Casi no pagas impuestos"], [80, "Viven de ti", "No pagas impuestos y pueden pedir unirse a tu reino"]], IMP = [1, .75, .5, .25, 0];
const dp = s => s.dp || 0, nivel = s => { let n = 0; NIVEL.forEach((x, i) => { if (dp(s) >= x[0]) n = i; }); return n; };
/* por qué dependen de ti. La usan la simulación y la pantalla */
function motivos(s) {
  const S = Q.S, P = S.P, k = K(s.k), l = [], x = (t, v) => { v = Math.round(v); if (v) l.push({ t, v }); }, U = raiz.QRU, CB = raiz.QCB, r = U && (CB ? CB.todas() : [P.base]).reduce((a, b) => a || b && U.L(b).find(r => r.s === s.id), null);
  if (r && r.via) x("Tu ruta comercial", [12, 18, 26, 34][U.nivel(r)]); if (CB) { const c = CB.cerca(s); if (c.v) x(c.n + " está cerca", c.v); } const o = (S.obras || []).filter(o => o.s === s.id && o.de === undefined && o.e === "lista").length; if (o) x(o > 1 ? "Las " + o + " obras que hiciste" : "La obra que hiciste", Math.min(27, o * 9));
  if (s.deu) x("Te deben oro", Math.min(28, s.deu / (s.pop * 2 + 1) * 28)); if (s.cv) x("Comercias aquí", Math.min(18, s.cv / (s.pop * 1.2 + 1) * 18)); if (s.adm) x("Tienes un administrador", 8); x("Lo que sienten por ti", lim((QZ.afecto(s) - 20) * .25, -8, 10));
  if (s.hambre > .1) x("Necesitan ayuda", 6); if (s.le > 72) x("Quieren mucho a su corona", -5); if (k.tra > S.dia) x("Su corona les pone trabas", -16); return l;
}
const meta = s => lim(motivos(s).reduce((a, m) => a + m.v, 0), 0, 100);
/* cuánto del impuesto se paga */
const desc = s => s.dp && !Q.S.tuto ? IMP[nivel(s)] : 1, recargo = s => K(s.k).tra > Q.S.dia ? .06 : 0;
const comercio = (s, n) => { if (!Q.S.tuto && !K(s.k).yo) s.cv = (s.cv || 0) + n; };

/* ---------- préstamos: pagan un 6% de lo que deben cada mes, y la deuda crece un 2,5% ---------- */
const tope = s => Math.max(0, Math.round((s.pop * 3 - (s.deu || 0)) / 10) * 10), montos = s => [.7, 2].map(x => Math.round(s.pop * x / 10) * 10).filter(n => n > 0 && n <= tope(s));
const aqui = () => { const s = Q.lugar(); return s && !s.ruina && !K(s.k).yo ? s : null; };
const presta = n => prestaA(aqui(), n);
function prestaA(s, n) { const P = Q.S.P; n = +n; if (!s) return { ok: 0, m: "" }; if (!(n > 0) || n > tope(s)) return { ok: 0, m: s.n + " no puede deber más." }; if (P.oro < n) return { ok: 0, m: "Te faltan " + Math.ceil(n - P.oro) + "." }; ORO(-n); s.oro += n; s.deu = (s.deu || 0) + n; s.ira = Math.max(0, s.ira - 4); return { ok: 1, m: s.n + " te debe " + f0(s.deu) + ". Te pagan cada mes." }; }
function perdona() { const s = aqui(); if (!s || !s.deu) return { ok: 0, m: "" }; const n = s.deu; s.deu = 0; s.dp = lim(dp(s) + 6, 0, 100); s.ira = Math.max(0, s.ira - 15); QZ.mod(s, "Tú les perdonaste, la corona no", -10, 360); QF.hecho("pan", { s: s.id }); return { ok: 1, m: "Rompes el papel frente a todos. Eran " + f0(n) + " de oro. Nadie sabe qué hacer con las manos." + QZ.sube(s, -5) }; }
function cobra() { const s = aqui(); if (!s || !s.deu) return { ok: 0, m: "" }; const n = Math.round(Math.min(s.deu, s.oro * .6)); if (n < 1) return { ok: 0, m: "No tienen con qué pagar." }; s.oro -= n; ORO(n); s.deu -= n; if (s.deu < 1) s.deu = 0; s.ira = Math.min(100, s.ira + 12); s.dp = lim(dp(s) - 10, 0, 100); return { ok: 1, m: "Pagan " + f0(n) + " de una vez, sin mirarte." + (s.deu ? " Todavía deben " + f0(s.deu) + "." : "") }; }

/* ---------- tu administrador: te manda una parte de lo que gana el pueblo ---------- */
const costoAdm = s => Math.round((60 + s.pop * .4) / 10) * 10, renta = s => Math.round(Math.min(s.oro * .06, s.pop * .12) * dp(s) / 60);
const admin = () => adminA(aqui());
function adminA(s) { const P = Q.S.P, c = s && costoAdm(s); if (!s) return { ok: 0, m: "" }; if (s.adm) { s.adm = 0; return { ok: 1, m: "Tu administrador deja las cuentas ordenadas y se va." }; } if (dp(s) < 45) return { ok: 0, m: "Todavía no confían tanto en ti." }; if (P.oro < c) return { ok: 0, m: "Te faltan " + Math.ceil(c - P.oro) + "." }; ORO(-c); s.adm = Q.S.dia; return { ok: 1, m: "Tu administrador abre una oficina en " + s.n + ". Te mandará unos " + renta(s) + " de oro al mes." }; }

/* ---------- comprar un pueblo: el precio no tiene azar y se explica ---------- */
const CAR = { avaro: .85, borracho: .9, pacifico: .95, justo: 1, piadoso: 1.05, cruel: 1.1, paranoico: 1.2, belicoso: 1.25 }, mios = () => { const m = Q.miReino(); return m ? Q.pueblosDe(m).length : 0; };
function precio(s) { const k = K(s.k); return Math.round((s.pop * 13 * (.55 + (s.le === undefined ? 50 : s.le) / 75) * (1 - dp(s) * .0068) * (k.cap === s.id ? 1.6 : 1) * (CAR[k.rey.rasgo] || 1) * (1 + .04 * mios()) * (k.rec === 0 ? 1.12 : 1) + s.muro * 60) / 10) * 10; }
/* qué sube y qué baja el precio, con palabras */
function porque(s) { const k = K(s.k), l = [], x = (t, v) => l.push({ t, v }), le = s.le === undefined ? 50 : s.le; if (le > 60) x("Quieren a su corona", 1); if (le < 40) x("Ya no quieren a su corona", -1); if (dp(s) >= 25) x("Dependen de ti", -1); if (k.cap === s.id) x("Es la capital", 1); if ((CAR[k.rey.rasgo] || 1) > 1.1) x(M(rey(k)) + " no quiere soltar nada", 1); if ((CAR[k.rey.rasgo] || 1) < .92) x(M(rey(k)) + " necesita el oro", -1); if (k.rec === 0) x(k.n + " no reconoce tu reino", 1); if (mios() > 4) x("Ya tienes " + mios() + " pueblos", 1); return l; }
/* por qué no se puede, o "" */
function noVende(s) {
  const S = Q.S, k = K(s.k), m = Q.miReino(); return k.yo ? "Ya es tuyo" : !m ? "Para ser dueño de un pueblo primero necesitas tener un reino" : m.guerra[k.id] ? "Estás en guerra con " + k.n : (S.ejercitos || []).some(e => e.sitio && e.d === s.id) ? "Está bajo asedio" : k.cap === s.id && Q.pueblosDe(k).length > 1 ? "Es la capital. Se vende cuando sea el último pueblo de " + k.n
    : k.nov > S.dia ? "Prometiste no comprar nada de " + k.n + ". Quedan " + (k.nov - S.dia) + " días" : (S.P.rep[k.id] || 0) < -20 ? M(rey(k)) + " no quiere tratos contigo" : dp(s) < 15 ? "Aquí apenas te conocen. Necesitas 15 de dependencia" : "";
}
function toma(s, como, txt) {
  const S = Q.S, m = Q.miReino(), v = K(s.k), cap = v.cap === s.id; QF.explica(s, "cambio"); QF.pasa(s, "cambio"); s.vol = 1; s.por = como; s.k = m.id; if (m.cap < 0) m.cap = s.id; s.ira = Math.min(s.ira, 15); s.deu = 0; s.adm = 0; if (cap) Q._.mudarCapital(v); else if (!Q.pueblosDe(v).length) Q._.mudarCapital(v);
  S.sucio = true; Q.efecto(s.x, s.y, "bandera"); Q.cron(txt, "tu"); for (const k of Q.vivosR()) alarma(k, k === v ? 24 : 10);
}
function compra() {
  const s = aqui(), P = Q.S.P; if (!s) return { ok: 0, m: "" }; const no = noVende(s), c = precio(s), v = K(s.k); if (no) return { ok: 0, m: no + "." }; if (P.oro < c) return { ok: 0, m: "Te faltan " + f0(Math.ceil(c - P.oro)) + "." };
  ORO(-c); v.oro += c * .5; s.oro += c * .15; toma(s, "oro", s.n + " pasa a ser de " + Q.miReino().n + ". Se firmó, se pagó y nadie sacó una espada."); return { ok: 1, m: "¡" + s.n + " es tuyo! " + (v.vivo ? M(rey(v)) + " cuenta el oro dos veces." : v.n + " ya no existe.") };
}

/* ---------- los reyes se dan cuenta ---------- */
const alarma = (k, n) => { k.al = lim((k.al || 0) + n, 0, 100); };
const duro = k => ["belicoso", "cruel"].includes(k.rey.rasgo) ? "guerra" : k.rey.rasgo === "paranoico" ? "liga" : ["avaro", "borracho"].includes(k.rey.rasgo) ? "trabas" : "carretas";
const AMENAZA = { guerra: "Podría preparar una guerra", liga: "Hablará con los otros reyes", trabas: "Subirá los impuestos y pondrá trabas", carretas: "Echará a tus carretas por un tiempo" };
function castiga(k) {
  const S = Q.S, m = Q.miReino(), d = duro(k); k.al = Math.max(0, (k.al || 0) - 18);
  if (d === "guerra" && m && !m.guerra[k.id] && !k.ali) { k.plan = k.plan || { o: m.id, d: S.dia + Q.ent(30, 60), m: "porque le estaban comprando el reino" }; const r = S.P.rep[k.id] || 0; Q.masRep(k.id, Math.min(-18, -25 - r)); return M(rey(k)) + " deja de contestar cartas. En los cuarteles de " + k.n + " se oye martillar toda la noche. Tienes unas semanas para mejorar tu fama ahí, o para juntar soldados."; }
  if (d === "liga") { for (const o of Q.vivosR()) if (o !== k) { alarma(o, 12); Q.masRep(o.id, -6); Q.masRel(o, k, 12); } return M(rey(k)) + " junta a los otros reyes en una mesa muy larga. Hablan de ti toda la tarde y no se ponen de acuerdo en casi nada más."; }
  if (d === "carretas") { k.exp = S.dia + 60; return "Tus carretas tienen que irse de " + k.n + " antes del domingo. Podrán volver en 60 días."; }
  k.tra = S.dia + 150; return "Hay un guardia nuevo en cada puerta de " + k.n + ", con una lista. Tú sales en ella. Pagarás más impuestos por 150 días.";
}
const E = {};
E.doRey = { ver(S, q, c) {
  const k = K(c.k); if (!k || !k.vivo || k.yo) return null; const l = Q.pueblosDe(k).filter(s => dp(s) >= 45).sort((a, b) => dp(b) - dp(a)), s = l[0], n = mios(), g = Math.round((90 + S.reinos.length * 10 + Math.min(600, S.P.oro * .05)) / 10) * 10; if (!s && !n) return null;
  return { t: "Una carta con el sello de " + k.n, x: M(rey(k)) + " hizo cuentas. " + (s ? "“En " + s.n + " preguntan por ti antes que por mí”, escribe. " : "“Tienes " + n + (n > 1 ? " pueblos" : " pueblo") + ". Antes tenías una carreta”, escribe. ") + (l.length > 1 ? "“Y no es el único pueblo.” " : "") + "La letra parte ordenada y termina bastante menos ordenada.", op: [
    { t: "Mandar un regalo a la corte (" + g + ")", no: S.P.oro < g ? "Te faltan " + Math.ceil(g - S.P.oro) : "", ef() { ORO(-g); k.oro += g; alarma(k, -34); Q.masRep(k.id, 6); return "El regalo llega envuelto en tela buena. La respuesta es una sola palabra, y es amable."; } },
    { t: "Prometer no comprarle nada por un año", n: "Podrás seguir comerciando", ef() { k.nov = S.dia + 120; alarma(k, -26); Q.masRep(k.id, 3); return "Firmas. " + M(rey(k)) + " guarda el papel en un cajón con llave, y la llave en otro cajón."; } },
    { t: "Contestar que solo vendes pan", n: AMENAZA[duro(k)], ef() { Q.masRep(k.id, -6); return castiga(k); } }] }; } };
E.doUnirse = { ver(S, q, c) {
  const s = PU(c.s), m = Q.miReino(); if (!s || s.ruina || !m || K(s.k).yo) return null; const k = K(s.k), g = Math.round(precio(s) * .4 / 10) * 10;
  return { t: s.n + " quiere cambiar de bandera", x: "Llegan nueve personas de " + s.n + " con una lista. El pozo, el grano, los sueldos, la escuela: todo lo de la lista pasa por ti. “Ya somos tuyos en todo menos en el papel”, dice la que habla. “Venimos por el papel.”", op: [
    { t: "Recibirlos", n: k.n + " lo tomará como un robo", ef() { toma(s, "paz", s.n + " pide unirse a " + m.n + ", y nadie logra encontrar una razón para decir que no."); Q.masRep(k.id, -20); alarma(k, 14); return "Firman los nueve. Una pregunta si ahora tienen que saludar distinto. Lo piensas. Que no."; } },
    { t: "Pagarle algo a la corona (" + f0(g) + ")", no: S.P.oro < g ? "Te faltan " + Math.ceil(g - S.P.oro) : "", ef() { ORO(-g); k.oro += g; toma(s, "paz", s.n + " se une a " + m.n + " con el permiso de su antigua corona."); Q.masRep(k.id, -3); return M(rey(k)) + " firma y suspira. Dice que hace años que ese pueblo le escribía solo para pedir cosas."; } },
    { t: "Decirles que todavía no", ef() { Q.masRep(k.id, 9); alarma(k, -12); s.dp = lim(dp(s) - 8, 0, 100); return "Doblan la lista. “Volveremos”, dicen, y no suena a amenaza. Suena a calendario."; } }] }; } };
Q.registrar(E);

/* ---------- el día ---------- */
function dia() {
  const S = Q.S, P = S.P; if (P.obs || S.tuto || S.dia % 5) return; const g = G(), l = S.pueblos;
  for (const s of l) {
    if (s.ruina) { if (s.deu) { Q.aviso("Lo que te debía " + s.n + " se pierde con sus ruinas."); s.deu = 0; } s.dp = s.adm = s.cv = 0; continue; } if (K(s.k).yo) { if (s.dp) s.dp = 0; if (s.adm) s.adm = 0; continue; }
    if (s.cv) { s.cv *= .965; if (s.cv < 1) s.cv = 0; } const m = meta(s); if (!s.dp && m < 1) continue; const n0 = nivel(s); s.dp = lim(dp(s) + (m - dp(s)) * .07, 0, 100); if (s.dp < .3 && m < 1) s.dp = 0;
    const n = nivel(s); if (n > n0 && n > (s.dpM || 0)) { s.dpM = n; Q.aviso("En " + s.n + " " + ["", "ya te compran seguido", "ya cuentan contigo", "ya te necesitan", "ya viven de ti"][n] + ". " + NIVEL[n][2] + "."); }
    if (s.adm && s.dp < 30) { s.adm = 0; Q.aviso("Tu administrador vuelve de " + s.n + ": ya no le hacen caso."); }
  }
  if (S.dia % 30 === 0) mes(l);
  if (S.dia % 10 === 0) for (const k of Q.vivosR()) { const ps = Q.pueblosDe(k); let n = -1.5; for (const s of ps) n += dp(s) >= 65 ? 1.8 : dp(s) >= 45 ? .9 : 0; const pa = mios() / l.length; n += pa > .6 ? 2.2 : pa > .35 ? 1.3 : pa > .2 ? .5 : 0; alarma(k, k.ali ? Math.min(0, n) : n); }
  if (S.pend.length || P.r && S.dia % 10) return; if (S.dia >= g.sig) { const k = Q.vivosR().filter(k => (k.al || 0) > 34 && !k.ali && !(k.nov > S.dia) && Q.pueblosDe(k).length).sort((a, b) => b.al - a.al)[0]; if (k) { g.sig = S.dia + Q.ent(130, 200); if (raiz.QMA && raiz.QMA.responde(k)) return; Q.evento("doRey", { k: k.id }); return; } }
  if (Q.miReino() && S.dia >= g.ped) { const s = l.find(s => !s.ruina && !K(s.k).yo && dp(s) >= 80 && (s.le === undefined || s.le < 66) && K(s.k).cap !== s.id && !(K(s.k).nov > S.dia) && !(s.dpP > S.dia)); if (s) { g.ped = S.dia + 60; s.dpP = S.dia + 300; Q.evento("doUnirse", { s: s.id }); } }
}
function mes(l) {
  let r = 0, d = 0; for (const s of l) { if (s.ruina || K(s.k).yo) continue; if (s.deu) { const n = Math.min(s.deu * .06, s.oro * .4); s.oro -= n; ORO(n); d += n; s.deu = s.deu * 1.025 - n; if (s.deu < 3) { s.deu = 0; Q.aviso(s.n + " termina de pagarte."); } } if (s.adm) { const n = Math.min(renta(s), s.oro); s.oro -= n; ORO(n); r += n; QZ.mod(s, "Le hacen más caso a ti", -7, 40); } }
  G().ult = { r: Math.round(r), d: Math.round(d) };
}
/* pueblos que conoces, del que más depende al que menos */
const lista = () => Q.S.pueblos.filter(s => !s.ruina && !K(s.k).yo && dp(s) >= 1).sort((a, b) => dp(b) - dp(a));
raiz.QDO = { E, NIVEL, dp, nivel, motivos, meta, desc, recargo, comercio, tope, montos, presta, prestaA, adminA, perdona, cobra, costoAdm, renta, admin, precio, porque, noVende, compra, toma, alarma, duro, AMENAZA, castiga, dia, lista, G };
if (typeof module !== "undefined") module.exports = raiz.QDO;
})(typeof window !== "undefined" ? window : globalThis);
