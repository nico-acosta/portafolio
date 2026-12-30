/* Quinto Reino: el tutorial. Uno solo, igual para todos: siempre el mismo mundo (SEM), los mismos pasos y ningún suceso al azar.
   Aquí van los pasos y los mundos; juego.js los muestra, resalta el botón que toca y no deja usar los demás.
   Cada paso: t texto. foco: lo que se resalta (acción o selector). deja: acciones permitidas además del foco. bot: se avanza con un botón.
   ok(u): se avanza solo cuando se cumple; u.h son las acciones hechas en este paso. punto(u): lugar del mapa que hay que tocar y ficha que abre.
   crece: salta a la misma base ya crecida. etapas: muestra las tres etapas del juego. mira(): dónde poner el mapa.
   Pedido de Nicolás: enseñar solo lo principal y hacia dónde va el juego. No revelar aquí la inmortalidad ni las historias. */
(function (raiz) {
"use strict";
const Q = raiz.QR || require("./motor.js"), D = raiz.QD || require("./datos.js");
const SEM = 64, OR = "panadera", DESDE = "Belgal", HASTA = "Penquequén", SITIO = { x: 78, y: 45 }, RUTA = "Bravia", DIAS = 150;
const P = () => Q.S.P, pu = n => Q.S.pueblos.find(s => s.n === n), tab = t => ({ foco: "tab:" + t, ok: u => u.tab === t });
/* el mundo parte ya con años (tutorial.json, hecho con tools/mundo_tutorial.js) para que el mapa se vea como en una partida avanzada. Si el archivo no llega, sirve el mundo recién hecho */
let hecho = null; const NODO = typeof module !== "undefined";
const trae = () => hecho ? Promise.resolve() : fetch("tutorial.json?v=" + Q.VERSION).then(r => { if (!r.ok) throw 0; return r.text(); }).then(t => { hecho = t; }).catch(() => {});
function mundo() { if (NODO && !hecho) hecho = require("fs").readFileSync(__dirname + "/tutorial.json", "utf8"); if (hecho) Q.cargar(hecho); else Q.nuevo(SEM, OR); }
function prepara() { mundo(); Q.S.tuto = 1; }
/* la misma base, un tiempo después: se rehace desde cero para que sea igual para todos, y sus cuentas salen de las reglas de siempre */
function siembra() {
  const n = Q.S && Q.S.tuto && P().base ? P().base.n : "Mi base", BA = raiz.QB || require("./base.js"), RU = raiz.QRU || require("./rutas.js"); mundo(); const S = Q.S, p = S.P, va = s => { p.r = null; p.en = s.id; p.x = p.px = s.x; p.y = p.py = s.y; Q.visita(); };
  S.tuto = 2; p.oro = 400; p.carga = { madera: 20, hierro: 10, pan: 20 }; Q.fundar(Q.idx(SITIO.x, SITIO.y), n); const b = p.base; for (const s of S.pueblos) if (!s.ruina && Q.dist(s, b) < 26) va(s);
  b.et = 2; b.ed = { casa: 6, granja: 4, almacen: 2, granero: 1, mercado: 3, posada: 2, establo: 1, telar: 2, muelle: 3, cocina: 1, molino: 1, taller: 1, mina: 1 }; BA.suma(b, 24); b.caja = 500; Object.assign(b.st, { pan: 80, madera: 60, hierro: 20, trigo: 30 });
  Object.assign(p, { en: -2, r: null, x: b.x, y: b.y, px: b.x, py: b.y, esc: 0, carga: {} }); b.or.obras = "no";
  let i = 0; const pasa = () => { if (i === 5) RU.abre(pu(RUTA).id); if (i === DIAS - 75) b.caja = BA.guardaC(b, BA.flujo(b)); Q.tick(); S.pend = []; S.avisos = []; i++; };   /* lo que sobra es lo ganado en los últimos meses */
  /* avanza hasta la parte k (0 a 1) del tiempo, para verlo pasar; al llegar a 1 deja todo listo */
  return k => { while (i < DIAS * k) pasa(); API.k = k; if (k < 1) return;
  p.oro = 120; p.carga = {}; p.men = "todo"; S.llego = 0; b.log = b.log.filter(l => /ruta/i.test(l.t)).slice(0, 4); }; }
const crece = () => siembra()(1);
/* cómo se dibuja la base mientras crece: menos gente y edificios de los que ya tiene. Fuera de ese momento no cambia nada */
function vista(b) { const k = API.k; if (k >= 1 || !Q.S.tuto) return b; const ed = {}, l = Object.keys(b.ed); l.forEach((e, i) => { if (i < l.length * k * 1.15) ed[e] = b.ed[e]; }); return Object.assign({}, b, { et: k < .22 ? 0 : k < .7 ? 1 : b.et, gente: { a: 4 + (Object.values(b.gente).reduce((a, v) => a + v, 0) - 4) * k }, ed }); }
const G = {
  n: "Tutorial", prepara,
  fin: { t: "Listo para empezar", x: ["Hay <b>muchísimo por explorar</b>: gente, historias, objetos, inventos, espías, grandes obras. Y muchos detalles que puedes ajustar a tu gusto.", "Todo eso es <b>opcional</b>. Con lo principal, que es comerciar, cuidar tu base y hacerla crecer, ya se avanza muy bien."] },
  etapas: { t: "Hasta dónde puedes llegar", bot: "Seguir", l: [["Mercader", "Compras, vendes y levantas tu base con lo que ganas."], ["Reino", "Tu base se vuelve ciudad y fundas un reino propio, con tu bandera."], ["Dueño del mapa", "Sumas pueblos a tu reino, con oro o con ejércitos, hasta que todo el mapa sea tuyo."]], x: "No hay apuro ni fecha límite. Cada etapa llega cuando tú quieras." },
  pasos: [
    { t: "Eres un mercader con una carreta y poco oro. Este es el mapa: arrástralo para mirar y acércalo con dos dedos o con la rueda.", bot: "Seguir", tab: "" },
    { t: "Aquí arriba ves tu oro y cuánto te cabe en la carreta. Llevas algo de pan: guárdalo, lo vas a necesitar.", bot: "Seguir", foco: "#sup .oro" },
    Object.assign({ t: "Estás en " + DESDE + ". Toca <b>Pueblo</b> para ver qué venden." }, tab("pueblo")),
    { t: "Aquí hacen telas y por eso están baratas. <b>Compra 5, de a una.</b> El botón dice cuánto pagas, y sube un poco con cada compra.", foco: "compra:telas", cant: 1, sub: ["pueblo", "mercado"], ok: () => P().carga.telas >= 5 },
    { t: "¿Dónde las pagan mejor? Toca el nombre <b>Telas</b> para comparar los pueblos que conoces.", foco: "comp:telas", ok: u => u.h.has("comp") && !u.modal },
    Object.assign({ t: "En " + HASTA + " las pagan mucho más. Toca <b>Viajar</b>." }, tab("viajar")),
    { t: "El botón dice cuántos días tardas. Toca el de <b>" + HASTA + "</b>.", foco: () => "ir:" + pu(HASTA).id, ok: () => !!P().r || P().en === pu(HASTA).id },
    { t: "Vas en camino. Con estos botones pausas o aceleras el tiempo. En una partida de verdad, en el camino pasan cosas.", foco: "#vel", deja: ["vel"], ok: () => !P().r && P().en === pu(HASTA).id },
    { t: "Llegaste. Cambia la cantidad a <b>5</b> y <b>vende las telas</b> de una vez. Verde quiere decir que es bueno para ti y rojo que es malo.", foco: u => u.cant === 5 ? "vende:telas" : "cant:5", tab: "pueblo", sub: ["pueblo", "mercado"], ok: () => !P().carga.telas },
    { t: "¡Buen negocio! Cada venta baja un poco el precio, así que conviene variar. Y si te equivocas, <b>Deshacer</b> devuelve una compra o una venta mientras no pase el tiempo.", bot: "Seguir", foco: ".des" },
    Object.assign({ t: "Ahora, un lugar tuyo. Una base parte con cuatro personas y puede llegar a ser un reino. Toca <b>Base</b> para ver qué hace falta." }, tab("base")),
    { t: "Esto es lo que necesitas para fundarla. El oro y el pan ya los tienes. Faltan la madera y el hierro.", bot: "Seguir" },
    Object.assign({ t: "Aquí mismo los venden. Vuelve a <b>Pueblo</b>." }, tab("pueblo")),
    { t: "<b>Compra 10 de madera.</b> Son dos toques de 5.", foco: "compra:madera", cant: 5, sub: ["pueblo", "mercado"], ok: () => P().carga.madera >= 10 },
    { t: "Del hierro necesitas 4. Cambia la cantidad a <b>1</b> y compra <b>4 veces</b>.", foco: u => u.cant === 1 ? "compra:hierro" : "cant:1", ok: () => P().carga.hierro >= 4 },
    { t: "Este es un buen lugar: hay bosque para la madera y agua para la pesca. <b>Toca el cuadrado del mapa.</b>", tab: "", punto: () => ({ x: SITIO.x, y: SITIO.y, f: { t: "tierra", q: Q.idx(SITIO.x, SITIO.y) } }), ok: u => u.ficha && u.ficha.t === "tierra" },
    { t: "Ponle un nombre, si quieres, y <b>funda tu campamento</b>.", foco: () => "funda:" + Q.idx(SITIO.x, SITIO.y), ok: () => !!P().base },
    { t: "¡Ya tienes base! Cuatro personas van a vivir ahí y comen todos los días. <b>Compra 5 de pan</b> para llevarles.", foco: "compra:pan", cant: 5, tab: "pueblo", sub: ["pueblo", "mercado"], ok: () => P().carga.pan >= 7 },
    { t: "Listo. Ahora ve a conocerla.", foco: "ir:-2", tab: "base", sub: ["base", "resumen"], ok: () => !!P().r || Q.enBase() },
    { t: "Está cerca. Mientras viajas, tu gente ya está trabajando.", foco: "#vel", deja: ["vel"], ok: () => Q.enBase() && !P().r },
    { t: "Esta es tu gente. Abre el <b>Almacén</b> para dejarles lo que trajiste.", foco: "sub:base:almacen", tab: "base", ok: u => u.sub.base === "almacen" },
    { t: "<b>Deja toda la carga.</b> El capataz decide en qué usar cada cosa.", foco: "btodoB", ok: () => Q.cargaT(P().carga) < 1 },
    { t: "Aquí ves siempre para cuánto les alcanza la comida y el oro. Pasa a verlos seguido.", bot: "Seguir", foco: "#cbase button" },
    { t: "Al principio tu base <b>pide más de lo que da</b>: tú le traes materiales, oro y comida cuando falte. Es normal. A medida que crece, eso se da vuelta. Mira cómo puede llegar a ser.", bot: "Ver mi base crecida", crece: 1 },
    { t: "Esta es la misma base, más adelante. Tiene casas, talleres y mercado, y una <b>ruta comercial</b>: una carreta que vende lejos y vuelve sola con el oro.", bot: "Seguir", tab: "", mira: () => ({ x: SITIO.x, y: SITIO.y, z: 3.2 }) },
    Object.assign({ t: "Toca <b>Base</b> para ver cómo le va." }, tab("base")),
    { t: "Estas son sus cuentas. Ahora <b>entra más oro del que sale</b>, sin que tú le lleves nada.", bot: "Seguir", foco: ".cuentas", tab: "base", sub: ["base", "resumen"] },
    { t: "Lo que sobra es tuyo. Abre el <b>Almacén</b>.", foco: "sub:base:almacen", ok: u => u.sub.base === "almacen" },
    { t: "<b>Retira lo que sobra.</b> La caja se queda con lo que necesita para pagar.", foco: "bret", ok: u => u.h.has("bret") },
    { t: "Con ese oro compras más, construyes más y creces más rápido. Primero tú mantienes a tu base. Después <b>ella te mantiene a ti</b>.", bot: "¿Y después?", foco: "#sup .oro", etapas: 1 },
    Object.assign({ t: "Dos cosas para tener a mano. La primera: toca <b>Hoy</b>." }, tab("hoy")),
    { t: "Cuando no sepas qué hacer, mira aquí: lo urgente, dónde puedes ganar y qué cambió.", bot: "Seguir" },
    Object.assign({ t: "La segunda: toca <b>Más</b>." }, tab("mas")),
    { t: "Aquí está todo lo extra. En tu partida va apareciendo de a poco, cuando te sirve. <b>Nada es obligatorio.</b>", bot: "Seguir" },
    { t: "Y cuando tengas que decidir algo, lee la letra chica de cada opción: dice lo que cuesta o lo que puede pasar.", bot: "Terminar", tab: "" }
  ]
};
const API = { SEM, DESDE, HASTA, SITIO, RUTA, DIAS, guia: G, crece, siembra, vista, trae, k: 1 }; raiz.QTU = API; if (typeof module !== "undefined") module.exports = API;
})(typeof window !== "undefined" ? window : globalThis);
