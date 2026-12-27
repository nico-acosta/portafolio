/* Quinto Reino: tutorial básico y avanzado. Es igual para todos: siempre el mismo mundo (SEM), los mismos pasos y ningún suceso al azar.
   Aquí van los pasos y los mundos; juego.js los muestra, resalta el botón que toca y no deja usar los demás.
   Cada paso: t texto. foco: lo que se resalta (acción o selector). deja: acciones permitidas además del foco. bot: se avanza con un botón.
   ok(u): se avanza solo cuando se cumple; u.h son las acciones hechas en este paso. punto(u): lugar del mapa que hay que tocar y ficha que abre.
   Nicolás pidió que el avanzado muestre dónde mirar, pero que deje mucho por descubrir: no revelar aquí la inmortalidad ni las historias. */
(function (raiz) {
"use strict";
const Q = raiz.QR || require("./motor.js"), D = raiz.QD || require("./datos.js");
const SEM = 64, OR = "panadera", DESDE = "Belgal", HASTA = "Penquequén", SITIO = { x: 74, y: 43 }, DIAS = 380;
const P = () => Q.S.P, pu = n => Q.S.pueblos.find(s => s.n === n), tab = t => ({ foco: "tab:" + t, ok: u => u.tab === t }), ficha = n => { const s = pu(n); return { x: s.x, y: s.y, f: { t: "pueblo", id: s.id } }; };
function basico() { Q.nuevo(SEM, OR); Q.S.tuto = 1; }
/* el avanzado parte con el mundo ya andando, para que haya algo que leer */
function avanzado() { Q.nuevo(SEM, OR); const S = Q.S; S.tuto = 2; S.P.men = "todo"; for (let i = 0; i < DIAS; i++) { Q.tick(); S.pend = []; S.avisos = []; S.P.oro = 600; } const s = pu(HASTA); S.P.r = null; S.P.en = s.id; S.P.x = S.P.px = s.x; S.P.y = S.P.py = s.y; S.P.oro = 600; S.P.esc = 5; S.P.carga = { telas: 6, vino: 3 }; S.P.med = { telas: 9, vino: 30 }; Q.visita(); S.pend = []; S.avisos = []; S.llego = 0; }
/* llegar a una sección que está a varios toques: resalta siempre el siguiente */
const aqui = (t, k) => ({ t, foco: u => u.tab !== "pueblo" ? "tab:pueblo" : u.sub.pueblo !== "aqui" ? "sub:pueblo:aqui" : "sub:pueblo:" + k, ok: u => u.tab === "pueblo" && u.sub.pueblo === k });
const mas = (t, k) => ({ t, foco: u => u.tab !== "mas" ? "tab:mas" : u.sub.mas ? "mas:" : "mas:" + k, ok: u => u.tab === "mas" && u.sub.mas === k });
const B = {
  n: "Tutorial básico", prepara: basico,
  ini: { t: "Un mundo que vive solo", x: ["Aquí la gente trabaja, se enamora, pelea y muere aunque tú no hagas nada. Los precios suben y bajan por lo que les pasa.", "Tú eres un mercader con una carreta y poco oro. En unos minutos vas a aprender a <b>comerciar</b>, a <b>viajar</b> y a <b>fundar tu base</b>."] },
  fin: { t: "Ya sabes lo básico", x: ["Compra barato, viaja, vende caro y cuida tu base. Con eso puedes empezar.", "Recuerda que este es <b>un mundo vivo</b>: lo que hagas deja huella y lo que no hagas también pasa. Hay muchísimo más por conocer."] },
  pasos: [
    { t: "Este es el mapa. Arrástralo para mirar y acércalo con dos dedos o con la rueda.", bot: "Seguir", tab: "" },
    { t: "Aquí arriba ves tu oro y cuánto te cabe en la carreta. Llevas algo de pan: guárdalo, lo vas a necesitar.", bot: "Seguir", foco: "#sup .oro" },
    Object.assign({ t: "Estás en " + DESDE + ". Toca <b>Pueblo</b> para ver qué venden." }, tab("pueblo")),
    { t: "Aquí hacen telas y por eso están baratas. <b>Compra 5.</b> El botón dice cuánto pagas por cada una.", foco: "compra:telas", cant: 5, sub: ["pueblo", "mercado"], ok: () => P().carga.telas >= 5 },
    { t: "¿Dónde las pagan mejor? Toca el nombre <b>Telas</b> para comparar los pueblos que conoces.", foco: "comp:telas", ok: u => u.h.has("comp") && !u.modal },
    Object.assign({ t: "En " + HASTA + " las pagan mucho más. Toca <b>Viajar</b>." }, tab("viajar")),
    { t: "El botón dice cuántos días tardas. Toca el de <b>" + HASTA + "</b>.", foco: () => "ir:" + pu(HASTA).id, ok: () => !!P().r || P().en === pu(HASTA).id },
    { t: "Vas en camino. Con estos botones pausas o aceleras el tiempo. En una partida de verdad, en el camino pasan cosas.", foco: "#vel", deja: ["vel"], ok: () => !P().r && P().en === pu(HASTA).id },
    { t: "Llegaste. <b>Vende las 5 telas.</b> Verde quiere decir que es bueno para ti y rojo que es malo.", foco: "vende:telas", cant: 5, tab: "pueblo", sub: ["pueblo", "mercado"], ok: () => !P().carga.telas },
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
    { t: "Esta es tu gente. Abre la <b>Despensa</b> para dejarles lo que trajiste.", foco: "sub:base:almacen", tab: "base", ok: u => u.sub.base === "almacen" },
    { t: "<b>Deja toda la carga.</b> El capataz decide en qué usar cada cosa.", foco: "btodoB", ok: () => Q.cargaT(P().carga) < 1 },
    { t: "Aquí ves siempre para cuánto les alcanza la comida y el oro. El capataz se encarga del resto, y tú puedes dar órdenes cuando quieras. Pasa a verlos seguido.", bot: "Terminar", foco: "#cbase button" }
  ]
};
const A = {
  n: "Tutorial avanzado", prepara: avanzado,
  ini: { t: "Aprender a mirar", x: ["Pasaron unos años y el mundo no se quedó quieto. Quien sabe leerlo gana más que quien solo carga sacos.", "Te voy a mostrar <b>dónde mirar</b>. Qué hacer con lo que veas es cosa tuya."] },
  fin: { t: "El resto es tuyo", x: ["Ya sabes dónde mirar. Lo demás no te lo vamos a contar.", "Hay <b>mucho contenido y muchas historias por descubrir</b>: gente que se acuerda de ti, decisiones que vuelven años después, cosas enterradas y lugares que nadie nombra. Cada partida es un mundo distinto.", "Explora, prueba y equivócate."] },
  pasos: [
    Object.assign({ t: "Cuando no sepas qué hacer, empieza por <b>Hoy</b>.", tab: "" }, tab("hoy")),
    { t: "Reúne lo urgente, dónde podrías ganar y lo que cambió en el mundo. Baja con el dedo y mira todo.", bot: "Seguir" },
    { t: "El mapa también se lee. <b>Toca el cuadrado</b>, que es " + DESDE + ".", tab: "", punto: () => ficha(DESDE), ok: u => u.ficha && u.ficha.t === "pueblo" },
    { t: "Son los precios que conoces y hace cuántos días los supiste. <b>La información envejece.</b> Más abajo está lo que ha vivido este pueblo. Casi todo en el mapa se puede tocar.", bot: "Seguir" },
    Object.assign({ t: "¿Cómo saber más sin viajar? Toca <b>Pueblo</b>." }, tab("pueblo")),
    { t: "Entra a la <b>Taberna</b>.", foco: "sub:pueblo:servicios", ok: u => u.sub.pueblo === "servicios" },
    { t: "<b>Pide rumores.</b> Por unas monedas te cuentan precios de otros pueblos y algo más.", foco: "rumor", ok: u => u.h.has("rumor") },
    aqui("En <b>Más aquí</b> está lo opcional de cada pueblo. Ábrelo y toca <b>La corte</b>.", "corte"),
    { t: "Quién manda, cómo es y cuánto te aprecian. Tu fama con cada reino abre puertas y también las cierra.", bot: "Seguir" },
    aqui("Ahora mira <b>Cómo viven</b>. También está en Más aquí.", "entorno"),
    { t: "La tierra, la salud, las costumbres y lo que sabe hacer este pueblo. De aquí salen los precios de mañana.", bot: "Seguir" },
    mas("Y ahora, lo que se maneja desde cualquier parte. Toca <b>Más</b> y abre <b>Noticias</b>.", "cronica"),
    { t: "Aquí se cuenta lo que pasa en todas partes. Toca <b>Por qué</b>.", foco: "filtro:causa", ok: u => u.filtro === "causa" },
    { t: "Nada pasa porque sí. Una sequía puede terminar en hambre, y el hambre en una rebelión. Quien ve venir la segunda parte llega antes.", bot: "Seguir" },
    mas("Vuelve a <b>Más</b> y abre <b>Personas</b>.", "gente"),
    { t: "Cada persona tiene su carácter, sus amistades y sus cuentas pendientes. <b>Toca a alguien.</b>", foco: "#hoja [data-a^='per:']", deja: ["per"], ok: u => u.ficha && u.ficha.t === "per" },
    { t: "Vive su vida aunque nadie la mire. Puedes cruzarte con ella, o con lo que haya hecho.", bot: "Seguir" },
    mas("Una cosa más del mapa. Toca <b>Más</b> y abre <b>Naturaleza</b>.", "natura"),
    { t: "El mapa se puede pintar según lo que quieras saber. Elige <b>Fertilidad</b>.", foco: "capa:fertilidad", ok: u => u.capa === "fertilidad" },
    { t: "Verde es tierra buena y rojo es tierra cansada. Hay más capas: úsalas antes de elegir dónde fundar.", bot: "Seguir", tab: "" },
    Object.assign(aqui("La última. En <b>Pueblo</b>, abre Más aquí y toca <b>Trabajos sucios</b>.", "sombras"), { capa: "" }),
    { t: "Hay formas menos honradas de ganar. Todas dejan pistas, y alguien las sigue. No te diremos más.", bot: "Seguir" },
    { t: "En el camino tendrás que decidir. Lee siempre <b>la letra chica</b> de cada opción: dice lo que cuesta y qué tan probable es. Prueba con esta.", bot: "Decidir", decide: 1, tab: "" },
    { t: "Lo que elegiste ya es parte de la historia. Algunas decisiones se olvidan. Otras vuelven.", bot: "Terminar" }
  ]
};
/* el asalto con que termina el avanzado: siempre la misma banda */
function asalto() { const S = Q.S, b = { id: Q._.nid(), x: S.P.x, y: S.P.y, px: S.P.x, py: S.P.y, t: 0 }; S.bandas.push(b); b.n = "la Garza"; b.h = 5; b.oro = 60; S.pend = [{ id: "asalto", c: { b: b.id } }]; }
const API = { SEM, DESDE, HASTA, SITIO, DIAS, basico: B, avanzado: A, asalto }; raiz.QTU = API; if (typeof module !== "undefined") module.exports = API;
})(typeof window !== "undefined" ? window : globalThis);
