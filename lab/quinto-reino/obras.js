/* Quinto Reino: obras en los reinos. Tú propones, el rey pone una parte y eliges materiales, constructor y cuánto te guardas.
   Todo vive en S.obras. cal: calidad de 0 a 1. fa: día en que se cae, si quedó mal hecha (nadie lo sabe hasta que la revisan). */
(function (raiz) {
"use strict";
const Q = raiz.QR || require("./motor.js"), D = raiz.QD || require("./datos.js"), B = D.BIENES;
const R = Q.rnd, ent = Q.ent, lim = (v, a, b) => v < a ? a : v > b ? b : v, M = t => t[0].toUpperCase() + t.slice(1);
const L = () => Q.S.obras || (Q.S.obras = []), K = s => Q.S.reinos[s.k];
const oro = n => { Q.S.P.oro = Math.max(0, Q.S.P.oro + n); };
const mueren = (s, n, por) => { n = Math.min(Math.round(n), Math.floor(s.pop * .3)); if (n < 1) return 0; s.pop -= n; if (raiz.QV) raiz.QV.muertos(s.x, s.y, n, por); return n; };
/* g: género del nombre. dia: lo que hace mientras funciona. mal: lo que pasa si se cae */
const T = {
  camino:   { n: "Puente y camino", c: "el puente", g: 0, oro: 170, madera: 12, hierro: 4, dias: 32, t: "Viajas un 20% más rápido desde y hacia aquí.", r: "Si se cae, será con gente encima.", dia(s) { s.oro += s.pop * .004; }, mal(s) { const n = mueren(s, ent(4, 12), "el puente de " + s.n); s.oro *= .8; return "Se vino abajo con dos carretas encima. " + (n > 1 ? "Murieron " + n + " personas." : "Nadie se explica cómo salieron vivos."); } },
  granero:  { n: "Granero", c: "el granero", g: 0, oro: 130, madera: 14, hierro: 2, dias: 24, t: "El hambre baja y se guarda más comida.", r: "Si queda mal, se llena de ratas.", dia(s) { s.hambre *= .97; s.st.trigo += s.pop * .0009; s.ratas *= .985; }, mal(s) { s.ratas = Math.min(1, s.ratas + .6); D.COMIDA.forEach(b => s.st[b] *= .4); s.hambre = Math.min(1, s.hambre + .18); return "Las ratas entraron por el piso podrido. Se perdió más de la mitad de la comida."; } },
  hospital: { n: "Hospital", c: "el hospital", g: 0, oro: 240, madera: 12, hierro: 6, dias: 42, t: "Las fiebres y la peste se frenan.", r: "Si queda mal, la reparte.", dia(s) { s.mal *= .97; s.peste *= .965; }, mal(s) { Q.contagiar(s, null, 0); s.mal = Math.min(1, s.mal + .3); s.porMal = "el hospital mal ventilado"; return "Juntaron a los enfermos en salas sin aire. La fiebre salió por la puerta y se repartió por todo el pueblo."; } },
  muralla:  { n: "Muralla", c: "la muralla", g: 1, oro: 280, madera: 14, hierro: 12, dias: 50, t: "Dos niveles más de muro.", r: "Los enemigos de este reino se enteran de quién la pagó.", ini(s) { s.muro = Math.min(6, s.muro + 2); s.gar += 4; }, dia() {}, mal(s) { s.muro = Math.max(0, s.muro - 3); const n = mueren(s, ent(2, 7), "la muralla de " + s.n); return "Un lado entero se acostó sobre las casas" + (n ? ". Murieron " + n + " personas" : "") + ". El pueblo quedó abierto como una puerta."; } },
  escuela:  { n: "Escuela", c: "la escuela", g: 1, oro: 210, madera: 14, hierro: 3, dias: 38, t: "Todo se produce mejor y aparecen inventoras.", r: "También se aprende a hacer preguntas incómodas.", dia(s, o) { s.oro += s.pop * .003; if (Q.S.dia % 30 === 0) { for (const b in s.pr) s.pr[b] *= o.sube < 8 ? 1.012 : 1; o.sube = (o.sube || 0) + 1; if (raiz.QG && R() < .05) raiz.QG.nace({ s, rol: "inventora", edad: 19, fama: 8, log: h => (h.f ? "Alumna" : "Alumno") + " de la escuela de " + s.n + "." }); } }, mal(s) { s.ira = Math.min(100, s.ira + 38); return "El techo cayó de noche, sin nadie adentro. Los estudiantes se reunieron en la plaza a preguntar dónde quedó el dinero, y ya no se fueron."; } },
  pozo:     { n: "Pozo hondo", c: "el pozo", g: 0, oro: 90, madera: 6, hierro: 4, dias: 18, t: "Agua limpia y campos más verdes.", r: "Si queda mal, enferma a todos.", dia(s) { s.mal *= .98; if (Q.S.dia % 40 === 0 && raiz.QV) raiz.QV.abonaRonda(s, 3, 1); }, mal(s) { s.mal = Math.min(1, s.mal + .5); s.porMal = "el pozo mal sellado"; return "El pozo se juntó con las letrinas. Medio pueblo está en cama, y la otra mitad, en la fila."; } },
  mercado:  { n: "Mercado techado", c: "el mercado", g: 0, oro: 190, madera: 16, hierro: 3, dias: 30, t: "El pueblo tiene más oro para comprarte.", r: "Un techo grande también arde en grande.", dia(s) { s.oro += s.pop * .012; }, mal(s) { s.oro *= .4; for (const b of ["telas", "vino", "herramientas"]) s.st[b] *= .3; Q.efecto(s.x, s.y, "fuego"); return "Ardió en una tarde. Los pasillos eran tan angostos que nadie pudo sacar nada."; } },
  asilo:    { n: "Casa de acogida", c: "la casa de acogida", g: 1, oro: 120, madera: 10, hierro: 1, dias: 22, t: "Baja el descontento, sobre todo tras guerras y pestes.", r: "Si la administran mal, se vuelve un escándalo.", dia(s) { s.ira = Math.max(0, s.ira - .06); }, mal(s) { s.ira = Math.min(100, s.ira + 26); return "Se supo que los niños dormían en el suelo y que las camas nunca existieron."; } },
  estatua:  { n: "Monumento", c: "el monumento", g: 0, oro: 150, madera: 2, hierro: 8, dias: 26, t: "Al rey le encanta. Al pueblo, depende.", r: "Si queda feo, se ríen por generaciones.", ini(s) { Q.masRep(s.k, 8); if (s.hambre > .1) s.ira = Math.min(100, s.ira + 14); }, dia(s) { s.ira = Math.max(0, s.ira - .02); }, mal(s) { Q.masRep(s.k, -10); s.ira = Math.max(0, s.ira - 8); return "La cabeza del rey rodó calle abajo y quedó en la fuente. El pueblo entero se rio por primera vez en meses. El rey no."; } }
};
const MAT = [{ n: "Baratos", f: .65, c: -.28, t: "Cuestan un tercio menos. Duran lo que duran." }, { n: "Normales", f: 1, c: 0, t: "Los de siempre." }, { n: "Los mejores", f: 1.45, c: .2, t: "Piedra buena y madera seca. Cuestan casi la mitad más." }];
const QUIEN = {
  gremio:  { n: "Gremio local", f: 1, d: 1, c: 0, t: "El pueblo trabaja y te lo agradece." },
  maestra: { n: "Una maestra famosa", f: 1.35, d: 1.3, c: .2, t: "Lenta, cara y muy difícil de contentar." },
  rapido:  { n: "El que promete la mitad del tiempo", f: .85, d: .5, c: -.17, t: "Muy simpático. Nadie sabe qué construyó antes." },
  mios:    { n: "Gente de tu base", f: .7, d: 1, c: .04, t: "Solo pagas materiales y comida. Necesitas 12 habitantes." }
};
const ROBO = [{ n: "Nada", p: 0 }, { n: "Un poco", p: .2 }, { n: "Bastante", p: .4 }];
const vivas = s => L().filter(o => o.s === s.id && o.e !== "caida");
const sirve = (s, t) => L().some(o => o.s === s.id && o.t === t && o.e === "lista");

/* ---------- proponer ---------- */
/* cuentas de una propuesta. La pantalla y la regla usan esta misma función */
function cuenta(s, t, p) {
  const S = Q.S, P = S.P, X = T[t], k = K(s), m = MAT[p.mat], w = QUIEN[p.quien], g = 1 + Math.min(3, P.rango) * .25, base = X.oro * g * m.f * w.f; const c = { mat: {}, carreta: {}, oro: Math.round(base) };
  for (const b of ["madera", "hierro"]) { const n = Math.round(X[b] * m.f), q = Math.min(n, P.carga[b] || 0); c.mat[b] = n; c.carreta[b] = q; if (n > q) c.oro += Math.ceil((n - q) * Q.precio(s, b) * 1.2); }
  const pr = k.yo ? 0 : lim(.12 + (P.rep[k.id] || 0) * .006 + (["justo", "piadoso"].includes(k.rey.rasgo) ? .1 : k.rey.rasgo === "avaro" ? -.12 : 0), 0, .6); c.rey = Math.round(Math.min(c.oro * pr, Math.max(0, k.oro * .5))); c.robo = Math.round(c.oro * ROBO[p.robo].p); c.tu = c.oro - c.rey; c.mano = c.tu - c.robo;
  c.dias = Math.max(8, Math.round(X.dias * w.d * ((s.inv || []).includes("grua") ? .85 : 1))); c.cal = lim(.74 + m.c + w.c - ROBO[p.robo].p * .85, .05, .97); return c;
}
function noPuede(s, t, p) { const S = Q.S, P = S.P, k = K(s); if (!k.yo && (P.rep[k.id] || 0) < -10) return "En " + k.n + " no confían en ti"; if (vivas(s).some(o => o.t === t)) return "Ya existe"; if (vivas(s).some(o => o.e === "obra")) return "Ya hay una obra en marcha"; if (p && p.quien === "mios" && !(P.base && raiz.QB && raiz.QB.pob(P.base) >= 12)) return "Tu base necesita 12 habitantes"; if (p) { const c = cuenta(s, t, p); if (P.oro < c.mano) return "Te faltan " + Math.ceil(c.mano - P.oro); } return ""; }
function propone(t, p) {
  const S = Q.S, P = S.P, s = Q.lugar(); if (!s || s.ruina || !T[t]) return { ok: 0, m: "Debes estar en un pueblo." }; const no = noPuede(s, t, p); if (no) return { ok: 0, m: no + "." }; const c = cuenta(s, t, p), k = K(s);
  P.oro = Math.max(0, P.oro - c.mano); k.oro = Math.max(0, k.oro - c.rey); for (const b in c.carreta) if (c.carreta[b]) { P.carga[b] -= c.carreta[b]; if (P.carga[b] <= .001) delete P.carga[b]; } s.oro += (c.oro - c.robo) * .35; Q.masRep(k.id, 4); if (p.quien === "gremio") s.ira = Math.max(0, s.ira - 4);
  L().push({ id: Q._.nid(), t, s: s.id, d: S.dia, fin: S.dia + c.dias, w: c.dias, cal: c.cal, robo: ROBO[p.robo].p, mat: p.mat, quien: p.quien, costo: c.oro, rey: c.rey, e: "obra", med: S.dia + Math.round(c.dias * (.35 + R() * .3)), nom: "" }); Q.cron("Empieza la obra: " + T[t].n.toLowerCase() + " en " + s.n + ", por encargo tuyo.", "tu"); return { ok: 1, m: "Empieza la obra. Estará lista en " + c.dias + " días." };
}
/* ---------- revisar y reforzar ---------- */
const estado = o => o.e === "obra" ? "en obra" : o.vista ? (o.cal > .75 ? "firme" : o.cal > .5 ? "con algunas grietas" : "se sostiene de milagro") : "funcionando";
const costoRef = o => Math.round(o.costo * .35);
function revisa(id) { const o = L().find(o => o.id === id); if (!o) return { ok: 0, m: "" }; if (Q.S.P.oro < 10) return { ok: 0, m: "Cuesta 10." }; oro(-10); o.vista = 1; return { ok: 1, m: M(T[o.t].c) + " de " + Q.S.pueblos[o.s].n + ": " + estado(o) + "." }; }
function refuerza(id) { const o = L().find(o => o.id === id), c = o && costoRef(o); if (!o) return { ok: 0, m: "" }; if (Q.S.P.oro < c) return { ok: 0, m: "Cuesta " + c + "." }; oro(-c); o.cal = Math.min(.97, o.cal + .32); if (o.cal > .62) o.fa = 0; else if (o.fa) o.fa += 200; o.vista = 1; o.robo *= .5; return { ok: 1, m: "Refuerzan todo de noche, sin preguntas. Ahora está " + estado(o) + "." }; }

/* ---------- favores que ganas en cada reino ---------- */
const FAV = [["", 1], ["Amistad de la corona", .5], ["Benefactor del reino", 0], ["Título de nobleza", 0]];
const nivel = k => { const n = (Q.S.P.favor || {})[k] || 0; return n >= 7 ? 3 : n >= 4 ? 2 : n >= 2 ? 1 : 0; };
const desc = k => FAV[nivel(k)][1];
function favor(s, n) { const P = Q.S.P, k = K(s); if (k.yo) return; P.favor = P.favor || {}; const a = nivel(k.id); P.favor[k.id] = Math.max(0, (P.favor[k.id] || 0) + n); const b = nivel(k.id); if (b > a) Q.evento("oTitulo", { k: k.id, n: b }); else if (b < a) Q.aviso("En " + k.n + " ya no te llaman " + ["", "amigo", "benefactor", "noble"][a] + "."); }

/* ---------- el día ---------- */
function dia() {
  const S = Q.S; if (!S.obras || !S.obras.length) return;
  for (const o of S.obras) {
    const s = S.pueblos[o.s], X = T[o.t]; if (s.ruina) { o.e = "caida"; o.dc = S.dia; continue; } if (o.e === "lista") X.dia(s, o);
    if (o.de !== undefined) { if (o.e === "obra" && S.dia >= o.fin) termina(o, s); else if (o.fa && S.dia >= o.fa) cae(o, s); continue; } if (S.P.obs) continue; if (o.e === "obra") { if (o.med && S.dia >= o.med && S.pend.length < 2) { o.med = 0; if (R() < .7) Q.evento("oMedio", { o: o.id, v: ent(0, 5) }); } if (S.dia >= o.fin && S.pend.length < 3) termina(o, s); }
    else if (o.fa && S.dia >= o.fa && S.pend.length < 3) cae(o, s);
  }
  S.obras = S.obras.filter(o => o.e !== "caida" || S.dia - (o.dc || 0) < 400);
}
/* las obras de los reyes no cambian tu fama */
const sinRep = (s, o, f) => { const P = Q.S.P, r = P.rep[s.k], x = f(); if (o.de !== undefined) { if (r === undefined) delete P.rep[s.k]; else P.rep[s.k] = r; } return x; };
function termina(o, s) {
  const S = Q.S, X = T[o.t]; if (R() < (1 - o.cal) * .25) { cae(o, s, 1); return; } o.e = "lista"; o.d = S.dia; if (X.ini) sinRep(s, o, () => X.ini(s)); o.fa = o.cal < .85 && R() < (1 - o.cal) * .95 ? S.dia + 100 + Math.round(R() * 800 * (.3 + o.cal)) : 0; if (raiz.QX) raiz.QX.obraLista(o, s); if (o.de !== undefined) { s.ira = Math.max(0, s.ira - 5); S.sucio = true; if (R() < .6) Q.cron("En " + s.n + " estrenan " + X.c + " que mandó a hacer la corona.", "mundo"); return; } Q.masRep(s.k, 9); s.ira = Math.max(0, s.ira - 5);
  if (o.t === "muralla") for (const e in K(s).guerra) if (S.reinos[e] && !S.reinos[e].yo) Q.masRep(+e, -7); S.sucio = true; Q.evento("oFin", { o: o.id }); }
function cae(o, s, ya) { const S = Q.S, P = S.P, X = T[o.t], en = P.r && (P.dest === o.s || P.cam && P.cam.desde === o.s) && o.t === "camino"; o.e = "caida"; o.dc = S.dia; o.fa = 0; const tx = sinRep(s, o, () => X.mal(s)); if (raiz.QX) raiz.QX.obraCae(o, s); Q.efecto(s.x, s.y, "batalla"); Q.cron((ya ? "Antes de estrenarse, falla " : "Se viene abajo ") + X.c + (o.nom ? " “" + o.nom + "”" : "") + " de " + s.n + (o.por ? ", por " + o.por : "") + ".", "desastre", o.de === undefined ? 1 : 0); S.sucio = true; if (o.de !== undefined) return; Q.evento("oCae", { o: o.id, tx, ya: ya ? 1 : 0, en: en ? 1 : 0, sa: R() < o.robo * 1.7 + (o.mat ? 0 : .2) ? 1 : 0 }); }
/* camino empedrado: acelera los viajes que empiezan o terminan ahí */
const ruta = (a, d) => { const S = Q.S; return S.obras && S.obras.some(o => o.t === "camino" && o.e === "lista" && (o.s === a || o.s === d)) ? 1.2 : 1; };

/* ---------- decisiones ---------- */
const E = {}, busca = c => L().find(o => o.id === c.o);
const falta = n => Q.S.P.oro < n ? "Te faltan " + Math.ceil(n - Q.S.P.oro) : "";
E.oMedio = { ver(S, q, c) {
  const o = busca(c); if (!o || o.e !== "obra") return null; const s = S.pueblos[o.s], X = T[o.t], g = Math.round(o.costo * .18), mas = n => { o.cal = lim(o.cal + n, .03, .98); };
  return [
    { t: "Faltan clavos", x: "Escriben desde " + s.n + ": para terminar " + X.c + " hacen falta " + g + " de oro más. La carta trae una lista de gastos que incluye “cosas” y “otras cosas”.", op: [
      { t: "Mandar " + g, no: falta(g), ef() { oro(-g); mas(.1); return "La segunda carta dice “gracias” y trae los recibos. Hasta el de “otras cosas”."; } },
      { t: "Que se arreglen con lo que hay", ef() { mas(-.12); return "Se arreglan. Esa es justamente la palabra que te preocupa."; } }] },
    { t: "Un proveedor muy generoso", x: "Un hombre ofrece piedra para " + X.c + " de " + s.n + " a mitad de precio. La piedra flota un poco.", op: [
      { t: "Aceptar y guardarte la diferencia (+" + g + ")", ef() { oro(g); mas(-.17); o.robo = Math.min(.6, o.robo + .12); return "Firma con una cruz. La cruz también flota."; } },
      { t: "Rechazarlo", ef() { mas(.03); return "Se encoge de hombros y se va a hablar con el rey del lado."; } },
      { t: "Denunciarlo", ef() { Q.masRep(s.k, 5); return "Resulta que ya lo buscaban por un faro que se fue navegando."; } }] },
    { t: "Un accidente", x: "Se cayó un andamio en la obra de " + s.n + ". Un muchacho no va a volver a caminar. Los demás dejaron las herramientas en el suelo.", op: [
      { t: "Pagarle a la familia de por vida (" + g + ")", no: falta(g), ef() { oro(-g); Q.masRep(s.k, 5); mas(.06); s.ira = Math.max(0, s.ira - 5); return "Vuelven al trabajo al día siguiente. Alguien talla su nombre en una piedra, donde solo ellos saben."; } },
      { t: "Mandar a revisar todos los andamios", n: "Atrasa la obra", ef() { o.fin += 8; mas(.08); return "Encuentran otros tres a punto de caer. Ocho días de atraso y ningún muerto más."; } },
      { t: "Pedir que sigan", ef() { s.ira = Math.min(100, s.ira + 10); mas(-.05); Q.masRep(s.k, -4); return "Siguen. Pero ahora trabajan mirando hacia arriba."; } }] },
    { t: "Algo bajo la tierra", x: "Cavando en " + s.n + " apareció un piso de mosaicos, muy antiguo. Muestra a gente bailando. La obra tendría que pasar justo por encima.", op: [
      { t: "Mover la obra unos pasos", n: "Atrasa la obra", ef() { o.fin += 10; s.ira = Math.max(0, s.ira - 6); Q.masRep(s.k, 4); return "Los viejos del pueblo barren el mosaico cada mañana. Dicen que uno de los que bailan se parece a ti."; } },
      { t: "Venderlo por partes", ef() { const n = Math.round(o.costo * .4); oro(n); s.ira = Math.min(100, s.ira + 9); return "Te dan " + n + ". Los que bailaban ahora adornan cuatro casas distintas, y ninguno tiene pareja."; } },
      { t: "Taparlo y seguir", ef() { return "La obra sigue. A veces, de noche, alguien jura oír música debajo."; } }] },
    { t: "La maestra y el alcalde", x: "En " + s.n + " discuten a gritos por " + X.c + ". Ella quiere que dure cien años. Él quiere que tenga su cara.", op: [
      { t: "Apoyarla a ella", ef() { mas(.12); Q.masRep(s.k, -2); return "El alcalde no te invita a almorzar. La obra, en cambio, queda derecha."; } },
      { t: "Apoyarlo a él", ef() { mas(-.08); Q.masRep(s.k, 6); return "Queda preciosa la cara. El resto, uno se lo puede imaginar."; } },
      { t: "Dejar que lo decida el pueblo", ef() { if (R() < .6) { mas(.06); s.ira = Math.max(0, s.ira - 5); return "Votan por ella. El alcalde pide que se vote de nuevo."; } o.fin += 6; return "Votan por un tercer diseño que incluye una vaca. Cuesta convencerlos."; } }] },
    { t: "Niños con preguntas", x: "Los niños de " + s.n + " mandaron una carta con dibujos. Quieren saber si " + X.c + " aguantará “cuando seamos grandes”.", op: [
      { t: "Responder que sí, y asegurarte (" + g + ")", no: falta(g), ef() { oro(-g); mas(.16); return "Pagas un refuerzo que nadie pidió. Te mandan otro dibujo: sales tú, muy alto."; } },
      { t: "Responder que sí", ef() { s.ira = Math.max(0, s.ira - 2); return "Pegan tu carta en la pared. Ahora es una promesa."; } },
      { t: "No responder", ef() { return "Al mes llega otra carta, más corta."; } }] }
  ][c.v % 6]; } };
E.oFin = { ver(S, q, c) { const o = busca(c); if (!o || o.e !== "lista") return null; const s = S.pueblos[o.s], X = T[o.t], a = X.g ? "terminada" : "terminado"; return { t: M(X.c) + " de " + s.n, x: "Está " + a + ". " + ({ camino: "La primera carreta cruza despacio, y la segunda ya va cantando.", granero: "Huele a madera nueva y a tranquilidad.", hospital: "La primera paciente es la mujer que limpiaba la obra.", muralla: "Desde arriba se ve venir al que sea con dos días de ventaja.", escuela: "El primer día llegan veinte niños, tres abuelos y un perro.", pozo: "Todos quieren tirar del balde primero.", mercado: "Por fin llueve sobre el techo y no sobre el pan.", asilo: "Encienden la chimenea antes que las velas.", estatua: "Destapan la tela. El rey mira, ladea la cabeza y asiente." }[o.t]) + " Falta ponerle un nombre.", op: [
  { t: "Que lleve tu nombre", n: "Más fama en el reino", ef() { o.nom = "tuyo"; Q.masRep(s.k, 7); favor(s, 1); Q.cron(s.n + " estrena " + X.c + " que lleva tu nombre.", "tu"); return "Lo tallan en la entrada. Queda para siempre, y eso incluye lo bueno y lo malo que le pase."; } },
  { t: "Que lleve el de quienes trabajaron", n: "El pueblo no lo olvida", ef() { s.ira = Math.max(0, s.ira - 14); favor(s, 1); Q.masRep(s.k, 3); o.cal = Math.min(.98, o.cal + .06); return "Son cuarenta y un nombres. Desde entonces lo cuidan como si fuera su casa."; } },
  { t: "Que lo decida el rey", ef() { favor(s, 1.5); return "Le pone su propio nombre, por supuesto. Y se acuerda de quién se lo regaló."; } }] }; } };
E.oCae = { ver(S, q, c) { const o = busca(c); if (!o) return null; const s = S.pueblos[o.s], X = T[o.t], g = Math.round(o.costo * .4), P = S.P; const baja = n => { Q.masRep(s.k, -n); }; return { t: c.en ? "El suelo desaparece" : c.ya ? "No alcanzó a estrenarse" : "Malas noticias de " + s.n, x: (c.en ? "Vas cruzando el puente que tú mismo mandaste a hacer cuando oyes un crujido largo. " : "") + c.tx + (o.nom === "tuyo" ? " En lo que quedó en pie todavía se lee tu nombre." : "") + (c.sa ? " Alguien está revisando las cuentas de la obra." : ""), op: (c.en ? [
  { t: "Soltar la carreta y agarrarte", ef() { let v = 0; for (const b in P.carga) { const n = Math.ceil(P.carga[b] * .5); v += n * B[b].base; P.carga[b] -= n; if (P.carga[b] <= .001) delete P.carga[b]; } baja(8); favor(s, -1); return "Quedas colgando de una viga que sí era buena. El río se lleva la mitad de tu carga, unos " + Math.round(v) + " de oro. Piensas en cuánto te ahorraste."; } },
  { t: "Tirar de los que van contigo", ef() { baja(2); const m = P.esc > 0; if (m) P.esc--; s.ira = Math.max(0, s.ira - 4); return "Sacas a tres del agua" + (m ? ". A uno de tus escoltas no alcanzas a verlo" : "") + ". En la orilla nadie pregunta quién construyó el puente. Todavía."; } }] : [
  { t: "Hacerte cargo (" + g + ")", no: falta(g), ef() { oro(-g); baja(3); s.ira = Math.max(0, s.ira - 8); return "Pagas entierros, techos y pan. Una mujer te dice que al menos diste la cara. No suena a perdón, pero se parece."; } },
  { t: "Culpar al constructor", ef() { if (c.sa) { baja(24); favor(s, -2); s.ira = Math.min(100, s.ira + 12); Q.cron("Se descubre que alguien se guardó dinero de la obra de " + s.n + ".", "tu", 1); return "El constructor muestra los recibos. Los de verdad. Hay un silencio largo, y todos te miran a ti."; } baja(5); return "El constructor ya va muy lejos, y no puede defenderse. Te creen, más o menos."; } },
  { t: "No aparecer", ef() { baja(c.sa ? 20 : 12); favor(s, -1); s.ira = Math.min(100, s.ira + 8); return "Esperan tu carta durante semanas. Después dejan de esperar, que es peor."; } }]) }; } };
E.oTitulo = { ver(S, q, c) { const k = S.reinos[c.k]; if (!k || !k.vivo) return null; return { t: FAV[c.n][0], x: M(Q.titulo(k)) + " de " + k.n + " te recibe con la puerta abierta. Por todo lo que has hecho, " + (c.n === 3 ? "ahora tienes un título, un escudo con una carreta y 35 de oro al mes. Una vez al año puedes pedirle un favor a la corona." : c.n === 2 ? "no volverás a pagar impuestos en sus pueblos." : "pagarás la mitad de los impuestos en sus pueblos."), op: [
  { t: "Agradecer con una reverencia", ef() { Q.masRep(k.id, 6); return "Te sale bastante bien, para ser alguien que duerme en una carreta."; } },
  { t: "Pedir otra cosa: que perdone a los presos por deudas", n: "Pierdes el privilegio por ahora", ef() { S.P.favor[k.id] = Math.max(0, S.P.favor[k.id] - 1); Q.pueblosDe(k).forEach(s => { s.ira = Math.max(0, s.ira - 12); }); Q.masRep(k.id, 10); return "Se queda pensando. Esa tarde se abren las celdas, y durante meses te saludan personas que no conoces."; } }] }; } };
Q.registrar(E);
raiz.QO = { favor, T, MAT, QUIEN, ROBO, E, L, vivas, sirve, cuenta, noPuede, propone, estado, revisa, refuerza, costoRef, dia, ruta, desc, nivel, FAV, cae, termina };
if (typeof module !== "undefined") module.exports = raiz.QO;
})(typeof window !== "undefined" ? window : globalThis);
