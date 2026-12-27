/* Quinto Reino: lo que cambia de una partida a otra.
   1) Memoria entre partidas (QAN.mem): en el navegador queda { id: veces } de todo lo visto en cualquier partida. Q.nuevoE y QPL.nuevo la usan para que gane lo que nunca te tocó.
      Solo vive en este dispositivo, no va en el guardado y en el tutorial no cuenta. En las pruebas está apagada hasta llamar a prende().
   2) Cómo es la gente (S.ani): cada mundo nuevo sortea 3 de 12 con su semilla, sin gastar azar del mundo. Cada uno tiene un efecto mensual chico y 2 eventos. No se anuncian: se descubren (P.des). */
(function (raiz) {
"use strict";
const B = raiz.QBU || require("./burbujas5.js"), { Q, R, elige, lim, OR, P_, g_, K, RP, I, SO, CM, ST, G, H_, X, F_, daC, precios, otroP, sitio, suerte } = B.H, { animo } = B.H2, SOE = B.SO = B.SO || {};
/* ---------- memoria entre partidas ---------- */
const LL = "quinto-visto"; let m = null, t = null;
const guarda = () => { t = null; try { localStorage.setItem(LL, JSON.stringify(m)); } catch (e) { /* sin almacenamiento */ } };
const prende = o => { m = o || {}; }, apaga = () => { m = null; };
if (typeof document !== "undefined") { try { m = JSON.parse(localStorage.getItem(LL) || "{}"); } catch (e) { m = {}; } if (!m || typeof m !== "object" || Array.isArray(m)) m = {}; addEventListener("pagehide", () => { if (t) { clearTimeout(t); guarda(); } }); }
const pronto = () => { if (typeof document !== "undefined" && !t) t = setTimeout(guarda, 1500); };
const vio = id => { if (!m || Q.S.tuto) return; m[id] = (+m[id] || 0) + 1; pronto(); };
/* cuánto pesa algo que esta partida aún no ha mostrado: 1 si jamás lo viste, menos mientras más veces salió antes */
const peso = id => { if (!m || Q.S.tuto) return 1; const n = +m[id] || 0; return n ? .12 / Math.min(4, n) : 1; };
/* una partida que ya venía jugándose aporta lo que tiene visto */
const suma = () => { const P = Q.S.P; if (!m || !P || Q.S.tuto || P.obs) return; let c = 0; for (const [o, pre] of [[P.vs, ""], [P.bv, "b:"]]) for (const id in o || {}) if (!m[pre + id]) { m[pre + id] = 1; c = 1; } if (c) pronto(); };

/* ---------- cómo es la gente de este mundo ---------- */
const viv = () => Q.S.pueblos.filter(s => !s.ruina), le = (s, n) => { if (s.le !== undefined) s.le = lim(s.le + n, 0, 100); };
const ANI = {
  cantan:  { n: "Todos cantan", t: "En estas tierras todos cantan, hasta los que no deberían.", mes: s => { if (s.ira < 50) I(s, -1.5); } },
  reyes:   { n: "Nadie confía en los reyes", t: "Aquí nadie confía en los reyes. Lo aprenden antes que a caminar.", mes: s => le(s, -.6) },
  gatos:   { n: "Mandan los gatos", t: "En estas tierras mandan los gatos. La gente cree que no se nota.", mes: s => { s.ratas = (s.ratas || 0) * .9; } },
  apuestan: { n: "Todo se apuesta", t: "Aquí todo se apuesta: la lluvia, los bautizos, quién estornuda primero.", mes: s => { if (R() < .5) s.oro = Math.max(0, s.oro + (R() < .5 ? 8 : -8)); } },
  agueros: { n: "Ven señales en todo", t: "La gente de aquí ve señales en todo. A veces acierta.", mes: s => CM(s, "f", .6) },
  hora:    { n: "Nadie llega tarde", t: "En estas tierras nadie llega tarde. Llegar temprano también está mal visto.", mes: s => CM(s, "p", .5) },
  callados: { n: "Hablan poco", t: "Aquí se habla poco. Lo que se dice, se dice en serio.", mes: s => le(s, .5) },
  juntan:  { n: "Todos coleccionan algo", t: "En este mundo todos coleccionan algo, y todos creen que lo suyo es normal.", mes: s => ST(s, "telas", .5) },
  cocinan: { n: "Orgullosos de su cocina", t: "Aquí nadie perdona una mala sopa, ni olvida una buena.", mes: s => ST(s, "pan", 2) },
  cartas:  { n: "Todos escriben cartas", t: "La gente de estas tierras escribe cartas para todo, también a quien vive enfrente.", mes: s => CM(s, "s", .6) },
  siesta:  { n: "La siesta es sagrada", t: "En estas tierras la siesta es sagrada. Se han firmado treguas por ella.", mes: s => { s.mal = Math.max(0, s.mal - .004); } },
  cielo:   { n: "Miran el cielo", t: "Aquí todos miran el cielo, y tropiezan bastante.", mes: s => { CM(s, "s", .4); } }
};
const AK = Object.keys(ANI), hay = k => !!(Q.S.ani && Q.S.ani.includes(k));
/* con la semilla y nada más: la misma semilla da siempre el mismo mundo */
function iniciar() { const S = Q.S, l = AK.slice(), r = []; let h = (S.semilla ^ 0x5bd1e995) >>> 0; while (r.length < 3) { h = (Math.imul(h ^ h >>> 15, 0x2c1b3c6d) + 0x9e3779b9) >>> 0; r.push(l.splice((h >>> 8) % l.length, 1)[0]); } S.ani = r; }
const nota = k => { const S = Q.S, P = S.P, d = P.des || (P.des = []); if (P.obs || d.includes(k)) return; d.push(k); Q.cron("Te vas dando cuenta: " + ANI[k].t[0].toLowerCase() + ANI[k].t.slice(1), "tu"); };
function dia() { const S = Q.S; if (S.tuto || !S.ani || S.dia % 30 !== 11) return; for (const k of S.ani) for (const s of viv()) ANI[k].mes(s); }

const o = (t, ef, n, no) => ({ t, n, no: no || "", ef }), di = (t, x, op) => ({ t, x, op }), REG = {};
const A = (k, ani, so, si, ver) => { SOE[k] = so; REG[k] = { ani, peso: 28, cada: 300, si: S => { if (S.tuto || !hay(ani)) return null; const s = Q.lugar(); return s && !s.ruina && !S.P.r && !Q.vetado(s.k) && (!si || si(s, S)) ? { s: s.id } : null; }, ver: (S, q, c) => { const s = S.pueblos[c.s]; if (!s || s.ruina) return null; const v = ver(s, S); if (!v) return null; v.op.forEach(y => { const f = y.ef; y.ef = () => { nota(ani); return f(); }; }); return v; } }; };

A("icoro", "cantan", "laud", null, s => di("Se regatea cantando", "En el mercado de " + s.n + " los precios se cantan. El vendedor sostiene una nota larguísima y te mira. Te toca contestar.", [
  o("Contestar una octava más abajo", () => { if (R() < .6) { OR(g_(16)); return "Es una armonía perfecta. El mercado entero se detiene. Te rebaja " + g_(16) + " y te pide que vuelvas el jueves, que falta un bajo."; } return "Se quiebra a la mitad. Hay un silencio compasivo. Una niña te presta su nota."; }, "Puede salir bien"),
  o("Pagar lo que pide, hablando", () => { OR(-g_(4)); I(s, 1); return "“¿Está enfermo?”, te pregunta, bajito, y te da un té."; }, "Cuesta " + g_(4), P_(g_(4))),
  o("Aplaudir", () => { RP(s, 3); return "Hace una reverencia. Se le olvida venderte. Se va a contarle a su esposa, cantando."; })]));
A("iduelocanto", "cantan", "vitores", s => s.pop > 100, s => di("Una pelea cantada", "Dos vecinos de " + s.n + " se insultan en la calle. Cantando. Rima cada cosa que se dicen. La gente está dividida: los insultos son terribles, pero el segundo desafina.", [
  o("Hacer de coro", () => { I(s, -6); return "Repites el final de cada estrofa. Se entusiasman. Al sexto insulto ya nadie se acuerda del motivo, y están afinando juntos el séptimo."; }),
  o("Pedirles que lo digan hablando", () => { RP(s, 2); return "Lo intentan. “Me debes un balde”, dice uno. “Sí”, dice el otro. Se miran, decepcionados. Así no tiene ninguna gracia."; }),
  o("Quedarte con la melodía", () => { animo(5); suerte(6); return "La tarareas toda la semana. Tu gente le pone otra letra. Es más insultante, y habla de ti."; })]));
A("icorona", "reyes", "sombra", s => !K(s).yo, s => di("Un decreto en la puerta", "Llegó a " + s.n + " un decreto del palacio. Lo leen entre varios, buscando la trampa. Dice: “Se reparte pan gratis el domingo”. Están muy preocupados.", [
  o("Decir que tal vez es verdad", () => { le(s, 5); RP(s, 5); return "Se ríen con cariño. El domingo hay pan. Lo miran. Lo parten con un cuchillo largo, desde lejos. Es pan. Nadie sabe qué pensar."; }, "Ayudará a la corona"),
  o("Buscar la trampa con ellos", () => { I(s, -4); le(s, -2); return "La encuentran: viene firmado un martes. “Ahí está”, dicen, aliviados, y se van a dormir tranquilos."; }),
  o("Vender pan el sábado (3 de comida)", () => { daC(3); OR(g_(26)); return "Ganas " + g_(26) + ". “Por si acaso”, dice cada uno, y guarda el tuyo debajo de la almohada."; }, "Ganas " + g_(26), F_(3))]));
A("ivisitareal", "reyes", "tranca", s => !K(s).yo && s.pop > 90, s => di("Pasó el rey, dicen", "En " + s.n + " todos aseguran que ayer pasó alguien de la corte, disfrazado, haciendo preguntas. Sospechan de tres personas. Eres una de las tres.", [
  o("Reírte", () => { I(s, -3); return "“Eso haría alguien de la corte”, dicen. Uno de los otros dos se ríe también. El tercero, que no se ríe, sale esa noche por la ventana, y su caballo es carísimo."; }),
  o("Quejarte de los impuestos", () => { I(s, 1); suerte(6); RP(s, -1); return "Te abrazan. Eres de los suyos. Pagas la cena de nadie: te la pagan a ti."; }),
  o("Prometer que arreglarás el puente", () => { if (R() < .3) { I(s, -5); return "Lo dices en broma, con voz grave. Al mes llega una cuadrilla y lo arregla. No fuiste tú. Ya nadie te va a creer."; } I(s, 2); return "Asienten despacio. “Eso mismo dijo el anterior.” Miran el puente. El puente no dice nada."; })]));
A("igato1", "gatos", "gato", null, s => di("Ese es su asiento", "Entras a la posada de " + s.n + ". Hay una sola silla libre, junto al fuego. Te sientas. Se hace un silencio espantoso. Un gato gris te mira desde el suelo.", [
  o("Levantarte y pedir disculpas", () => { suerte(12); RP(s, 2); return "El gato sube. Da tres vueltas. Se acomoda. La posada vuelve a respirar. Te sirven doble."; }),
  o("Compartir la silla", () => { suerte(9); I(s, -3); return "Lo piensa. Se instala encima tuyo. Alguien dice “nunca lo había hecho”. No puedes moverte en cuatro horas. Es un honor."; }),
  o("Quedarte en la silla", () => { RP(s, -3); return "Nadie dice nada. La sopa llega fría. Tu cama está mojada. Por la ventana, veintidós pares de ojos, y ninguno parpadea."; }, "No lo recomiendan")]));
A("igato2", "gatos", "gato", s => s.pop > 80, s => di("El concejo se suspende", "El concejo de " + s.n + " lleva dos días suspendido. Un gato se durmió encima de los papeles. Había que votar algo urgente, pero nadie se atreve a sacarlo.", [
  o("Poner una caja vacía al lado", () => { RP(s, 6); I(s, -3); return "Abre un ojo. Se muda. El concejo te mira como si hubieras movido un cerro. Votan. Era sobre las cajas."; }),
  o("Proponer que vote él", () => { I(s, -5); return "Le ponen dos platos. Va al de la izquierda. Se aprueba. Resulta ser la mejor ley en años."; }),
  o("Esperar con ellos", () => { suerte(7); return "Hablan en susurros. Hace mucho que no se escuchaban tan bien. Al despertar el gato, ya se habían puesto de acuerdo en todo."; })]));
A("iapuesta1", "apuestan", "bolsa", null, s => { const n = g_(12); return di("¿Con qué pie?", "En " + s.n + " apostaron a con qué pie ibas a entrar a la plaza. Estás justo en el borde. Se callaron todos. Un hombre reza. Una mujer te hace un gesto muy leve con la rodilla izquierda.", [
  o("Entrar con el izquierdo", () => { OR(Math.round(n * .7)); return "Un grito. Abrazos. La mujer te pasa " + Math.round(n * .7) + " al saludarte, sin mirarte. El hombre que rezaba se sienta en el suelo."; }, "Quizás haya una parte para ti"),
  o("Saltar con los dos", () => { I(s, -7); suerte(6); return "Nadie lo había previsto. Se devuelve todo. Es el escándalo más feliz del año."; }),
  o("Apostar " + n + " al derecho y entrar con el derecho", () => { if (R() < .5) { OR(n * 2); return "“¡Hey!” Discuten el reglamento. No hay regla que lo impida, porque a nadie se le había ocurrido. Cobras " + n * 2 + "."; } RP(s, -4); OR(-n); return "“¡Hey!” Ahora hay regla. Lleva tu nombre, y no te devuelven los " + n + "."; }, "Arriesgado", P_(n))]); });
A("iapuesta2", "apuestan", "duda", s => s.pop > 70, s => di("Apostó la casa", "Un hombre de " + s.n + " apostó su casa a que llovería hoy. No hay una nube. Está parado en la puerta, con su mujer, que tiene los brazos cruzados y un balde.", [
  o("Mirar el cielo con ellos", () => { if (R() < .4) { I(s, -5); return "Una gota. Una sola, enorme, le cae en la frente. Hay testigos. Hay un debate de tres horas. Una gota es lluvia."; } return "No llueve. Ella sube al techo y vuelca el balde. “Llovió”, dice. Nadie se atreve a contradecirla."; }),
  o("Pagar la apuesta por él (" + g_(18) + ")", () => { OR(-g_(18)); RP(s, 9); I(s, -4); return "Él llora. Ella te da la mano y no la suelta. “¿Apostamos a que no lo hace más?”, dice. Nadie toma la apuesta."; }, "", P_(g_(18))),
  o("Apostar a que ella gana", () => { OR(g_(5)); return "“¿Gana qué?” “Lo que sea.” Cobras " + g_(5) + ". Era la apuesta más segura de " + s.n + "."; })]));
A("isenal1", "agueros", "misterio", null, s => di("Una señal", "Se te cayó una cuchara en " + s.n + ". Cayó de punta y quedó parada. La posada se vacía. Vuelven con la anciana. La anciana mira la cuchara un buen rato. Después te mira a ti.", [
  o("“¿Es bueno o malo?”", () => { suerte(15); return "“Es una cuchara”, dice. Todos respiran. Al irse te dice, bajito: “Pero hoy no cruce el puente viejo”. Esa noche se cae el puente viejo."; }, "Quizás te convenga oírla"),
  o("Dejar otra cuchara igual", () => { I(s, -5); return "Lo intentas once veces. A la doce resulta. Hay dos cucharas paradas. En " + s.n + " eso significa boda, y hay tres personas mirando al suelo."; }),
  o("Recogerla y seguir comiendo", () => { SO(s, 3); RP(s, -1); return "Se oye un grito ahogado. Nadie se sienta cerca. A la mañana siguiente la cuchara está enmarcada."; }, "Dará que hablar")]));
A("isenal2", "agueros", "cuervo", s => s.pop > 60, s => di("No se puede empezar", "En " + s.n + " van a poner la primera piedra de una casa. Pasó un cuervo. Esperan. Pasó otro. Eso anula el primero, pero ahora hay un tercero y está comiendo.", [
  o("Espantarlo con disimulo", () => { RP(s, 4); I(s, -3); return "Toses. Se va. “¡Hacia el este!”, gritan, felices. Pusieron la piedra corriendo, antes de que se arrepintiera."; }),
  o("Darle de comer (1 de comida)", () => { daC(1); suerte(16); return "Llegan cuarenta. La familia los cuenta, pálida. Cuarenta, dice el libro, es “una mesa siempre llena”. Hay llanto y vino."; }, "", F_(1)),
  o("Decir que donde naciste es buena señal", () => { SO(s, 2); I(s, -3); return "“¿Dónde es eso?” Dices el nombre. Nadie lo conoce. Un viejo sí: “Mi bisabuelo hablaba de ese lugar”. Ponen la piedra."; })]));
A("ihora1", "hora", "campana", null, s => di("Llegaste a las tres", "En " + s.n + " tenías hora con un comerciante a las tres. Llegas a las tres. Hay cuatro personas más, llegando, exactas, por cuatro calles distintas, a la misma puerta.", [
  o("Dar un paso atrás", () => { RP(s, 5); suerte(4); return "Los otros también lo dan. Nadie entra. A las tres y un minuto ya es una falta de respeto, y se perdonan todos entre todos."; }),
  o("Entrar primero", () => { OR(g_(14)); return "Cierras el mejor trato del día: " + g_(14) + ". Al salir, los cuatro te miran con el odio limpio de la gente puntual."; }, "Ganas " + g_(14)),
  o("Preguntar la hora", () => { return "Contestan los cuatro a la vez, igual. Se miran, conmovidos. Dos de ellos se casarán, a las once en punto."; })]));
A("ihora2", "hora", "duda", s => s.pop > 80, s => di("El que llegó tarde", "Un hombre de " + s.n + " llegó tarde por primera vez en su vida. Está sentado en la plaza, solo, y la gente pasa sin mirarlo. “Me detuve a ver un pato”, dice.", [
  o("“¿Y cómo era el pato?”", () => { I(s, -5); suerte(10); return "Se le enciende la cara. Te lo cuenta entero. Se va juntando gente. A las seis nadie ha cerrado su tienda, y nadie ha visto nunca tan bien un pato."; }),
  o("Decir que fue culpa tuya", () => { RP(s, -2); suerte(12); return "“Me preguntó una dirección”, dices. Le perdonan. A ti no. Él te manda, durante años, a la hora exacta, una pluma."; }),
  o("Regalarle un reloj de arena (4)", () => { OR(-4); RP(s, 3); return "Lo da vuelta. Lo mira caer. Se le pasa la tarde mirándolo. Llega tarde a la cena."; }, "", P_(4))]));
A("icallan1", "callados", "misterio", null, s => di("“Hm”", "En " + s.n + " le preguntas a un hombre por el camino. “Hm”, contesta. Su vecino asiente. Una mujer, desde la ventana, agrega: “Hm”. Parece que hay un desacuerdo.", [
  o("“Hm”", () => { RP(s, 6); I(s, -4); return "Se hace un silencio. El hombre te pone la mano en el hombro. En " + s.n + " dirán que hablas muy bien."; }),
  o("Insistir con palabras", () => { RP(s, -1); return "Te oyen hasta el final, con cortesía, como quien espera que pase una carreta larga. Después el hombre señala. Era ahí mismo."; }),
  o("Sentarte con ellos", () => { suerte(12); return "Atardece. Nadie dice nada. Un perro suspira. Al levantarte tienes la impresión de que te contaron algo muy importante."; })]));
A("icallan2", "callados", "amor", s => s.pop > 50, s => di("Lo dijo", "En " + s.n + " un viejo le dijo a su esposa “te quiero”. Es la primera vez en cuarenta años. Ella fue a buscar al médico. El médico dice que está sano, y que habrá que hablar con él.", [
  o("Explicarle a ella que quizás es solo eso", () => { I(s, -6); suerte(8); return "Lo piensa. Vuelve a la casa. Se demora en la puerta. “Yo también”, dice, desde afuera, y sale corriendo a darles de comer a las gallinas."; }),
  o("Preguntarle a él por qué ahora", () => "“Se iba al pozo”, dice. “Tenía el sol detrás.” Es la conversación más larga que se le conoce."),
  o("Callarte", () => { RP(s, 4); return "Todo " + s.n + " aprecia tu discreción. Nadie lo comenta. Esa noche, en muchas casas, alguien carraspea y al final no dice nada, pero casi."; })]));
A("ijunta1", "juntan", "bolsa", null, s => di("Colección privada", "Un hombre de " + s.n + " te muestra, con guantes, su colección. Son botones. Uno solo está en una caja aparte. “Éste no se toca”, dice. Es igual al de tu abrigo.", [
  o("Regalarle el tuyo", () => { RP(s, 5); suerte(8); return "Le tiemblan las manos. Los pone uno al lado del otro. “Un par”, dice. Tiene que sentarse. Tu abrigo ya no cierra, y no te importa."; }),
  o("Venderle el tuyo (" + g_(20) + ")", () => { OR(g_(20)); return "Paga " + g_(20) + " sin regatear. Mientras cuentas las monedas, su esposa te susurra que tiene otra pieza, llena, de tapas de olla."; }, "Ganas " + g_(20)),
  o("Preguntar de dónde salió el otro", () => { SO(s, 4); return "“De una excavación. Doscientos años.” Los miras. Es el que perdiste. No recuerdas dónde, pero ahora recuerdas cuándo."; }, "Mejor no saberlo")]));
A("ijunta2", "juntan", "aplauso", s => s.pop > 90, s => di("La gran exposición", "Hoy " + s.n + " expone sus colecciones. Hay piedras con cara, llaves sin puerta, bigotes. Una niña expone “cosas que casi se me perdieron”. Hay fila para verla.", [
  o("Votar por la niña", () => { I(s, -7); suerte(8); return "Un guante. Un diente. Su hermano chico, que está sentado en la mesa con una etiqueta. Gana. Lo agrega todo de nuevo a los bolsillos, salvo al hermano, que lo lleva de la mano."; }),
  o("Exponer algo tuyo", () => { SO(s, 3); RP(s, 3); return "Pones una moneda que ya no se acuña. Un experto la muerde. Se pone pálido. “¿Tiene más?” Tienes. Dices que no."; }),
  o("Vender “una pieza rara”", () => { OR(g_(24)); return "Es una herradura doblada. “Pisada por un rey”, inventas. Ganas " + g_(24) + ". Al salir ves otras dos, con el mismo cartel."; }, "Ganas " + g_(24))]));
A("icocina1", "cocinan", "fuego", null, s => di("“¿Y?”", "La cocinera de " + s.n + " te sirvió la sopa y se quedó de pie, mirándote. La posada entera dejó de masticar. Está salada. Muy salada. “¿Y?”, dice.", [
  o("“Está salada”", () => { if (R() < .6) { RP(s, 6); I(s, -3); return "Un vaso cae al suelo. Ella prueba. Mastica la sopa. “Está salada”, dice. Te abraza. En veinte años nadie se lo había dicho."; } RP(s, -3); return "Un vaso cae al suelo. “Fuera”, dice. Comes en la escalera. A la hora sale con otro plato y lo deja a tu lado, sin mirarte. Está perfecta."; }, "Se necesita valor"),
  o("Comerla toda y pedir más", () => { RP(s, 5); suerte(4); return "Te trae más. Y más. Bebes agua hasta el amanecer. En " + s.n + " te consideran una persona de paladar."; }),
  o("Ofrecer cocinar tú (2 de comida)", () => { daC(2); I(s, -6); SO(s, 2); return "Haces una sopa vieja. Ella la prueba con los ojos cerrados. “Esto lleva una hierba que ya no crece”, dice. Se miran un rato."; }, "", F_(2))]));
A("icocina2", "cocinan", "espada", s => s.pop > 100, s => di("La receta es nuestra", "Los de " + s.n + " y los de otro pueblo pelean por quién inventó un guiso. Hay documentos, hay heridos leves. Te piden que pruebes los dos y digas la verdad.", [
  o("“Son el mismo”", () => { I(s, -5); RP(s, -1); return "Se ofenden todos, juntos, por primera vez en la vida. Siguen ofendidos contigo durante la cena, que es una sola, larguísima, y con las dos ollas."; }),
  o("“El de aquí”", () => { RP(s, 7); G("pan", 4); return "Te cargan en hombros. " + "Te dan 4 de pan" + ". Los otros se van jurando venganza y, por si acaso, la receta."; }),
  o("Pedir una segunda ronda", () => { suerte(8); return "“Para no equivocarme.” Y una tercera. A la quinta ya nadie espera una respuesta. Te despiertas en una silla, entre los dos jefes, que roncan apoyados."; })]));
A("icarta1", "cartas", "papel", null, s => di("De la casa de enfrente", "Una mujer de " + s.n + " recibe una carta de su vecino. Vive a seis pasos. Él la mira desde la ventana mientras ella lee. Ella no levanta la vista. Moja la pluma y contesta.", [
  o("Hacer de cartero", () => { suerte(9); I(s, -3); return "Cruzas la calle catorce veces. En la última, el sobre viene vacío. “Se me acabó el papel”, dice ella. “Que venga.”"; }),
  o("Regalarles papel (3)", () => { OR(-3); RP(s, 4); return "Se reparten las hojas con mucho cuidado de no verse. Escriben hasta que no queda luz. Entonces cada uno pone una vela en su ventana."; }, "", P_(3)),
  o("Preguntarle qué dice", () => "“Que tengo una mancha en la mejilla”, dice ella, roja. Se la limpia. Desde la ventana, él escribe algo a toda velocidad.")]));
A("icarta2", "cartas", "papel", s => s.pop > 60, (s, S) => { const x = otroP(s); return di("Una para ti", "En " + s.n + " te espera una carta. Es de alguien que no conoces. “No nos conocemos”, empieza, “pero todos escriben y yo no tenía a quién.”", [
  o("Contestarle", () => { suerte(16); return "Le cuentas del camino, de una mosca, de cómo está el tiempo. Meses después, en otra posada, hay otra carta. Empieza: “Ahora ya nos conocemos”."; }, "Trae suerte"),
  o("Leer el resto", () => { if (x) precios(x); return x ? "Son tres hojas. En la segunda, sin darle importancia, cuenta a cuánto está todo en " + x.n + ". En la tercera te desea buenas noches." : "Son tres hojas sobre un gato que no viene. En la tercera, viene."; }, "Quizás traiga noticias"),
  o("Dársela a alguien que tampoco tenga a quién", () => { I(s, -5); RP(s, 2); return "La lee un viejo en la puerta del templo. La lee otra vez. Pide prestada una pluma. Hay que enseñarle a sujetarla."; })]); });
A("isiesta1", "siesta", "buho", null, s => di("Tregua", "Mediodía en " + s.n + ". Hay un ladrón y un guardia durmiendo en el mismo banco. El ladrón tiene la bolsa en la mano. El guardia, la cuerda. Se despertarán en una hora y seguirán.", [
  o("Dormir también", () => { suerte(11); return "Hay lugar en la otra punta. Despiertas y ya no están. En el banco está la bolsa, con una nota de los dos: “No valía la pena”."; }),
  o("Poner la cuerda más cerca del guardia", () => { RP(s, 5); return "Dan la una. Se despiertan. El guardia tiene ventaja y lo sabe. “Eso no se hace”, dice el ladrón, mirándote a ti."; }, "Le caerá bien a quien manda"),
  o("Poner la bolsa más lejos", () => { I(s, -3); return "Dan la una. El ladrón la busca. El guardia la busca. La encuentran juntos, en la rama de un árbol, y se ríen. Se la devuelven a la dueña, que dormía."; })]));
A("isiesta2", "siesta", "derrumbe", s => s.pop > 60, s => di("Shhh", "Se te cayó un barril en " + s.n + " a la hora de la siesta. Rodó por toda la calle principal, que tiene bastante pendiente y es de piedra. Se abren, una a una, todas las ventanas.", [
  o("Pedir disculpas a gritos", () => { I(s, 3); return "“¡PERDÓN!” Se abren las que faltaban."; }, "No parece buena idea"),
  o("Cantar algo para dormir", () => { I(s, -7); suerte(9); return "Empiezas muy bajito. Bostezan dos. Se cierran las ventanas, de arriba hacia abajo, como quien cierra los ojos. Al final te duermes tú, de pie."; }),
  o("Regalar el vino del barril (1)", () => { X("vino", 1); I(s, -8); RP(s, 3); return "Bajan en camisa de dormir, con un vaso cada uno. Es la única siesta de la historia de " + s.n + " que terminó en baile."; }, "", H_("vino", 1))]));
A("icielo1", "cielo", "misterio", () => Q.S.clima !== "lluvia" && Q.S.clima !== "tormenta", s => di("Esa es mía", "En " + s.n + " cada familia tiene una estrella. Se heredan. Una muchacha te ofrece la de su abuelo, que murió sin nietos hombres ni mujeres que miraran bien. “Tiembla un poco”, advierte.", [
  o("Aceptarla", () => { suerte(20); animo(3); return "Te la señala con el brazo largo rato, hasta que no te queda duda. Es chica, y sí, tiembla. Te descubres buscándola todas las noches."; }, "Trae suerte"),
  o("Decir que ya tienes una", () => { SO(s, 5); return "Señalas un lugar. “Ahí no hay nada”, dice. “Ya no”, dices. Un viejo levanta la cabeza: en su libro, muy antiguo, ahí había una."; }, "Se apagó hace mucho"),
  o("Ponerla a nombre de alguien que ya no está", () => { suerte(12); I(s, -2); return "Dices el nombre. Lo escribe en una lista muy larga. “¿Con be?”, pregunta. Hace mucho que nadie te preguntaba cómo se escribe."; })]));
A("icielo2", "cielo", "aplauso", s => s.pop > 60, (s, S) => { const x = sitio(s, 50); return di("Un pueblo que tropieza", "En " + s.n + " miran tanto el cielo que nadie mira el suelo. Hay un hoyo en la calle principal. Hoy ya cayeron seis. Los seis dicen que desde adentro se ve mejor.", [
  o("Bajar a mirar", () => { suerte(8); return x ? "Es verdad. Un círculo de cielo, muy hondo. Uno de los seis te cuenta algo: al cavar otro hoyo oyó hablar de " + x + "." : "Es verdad. Un círculo de cielo, muy hondo, y una nube que lo cruza entera, solo para ustedes siete."; }, "Quizás te enteres de algo"),
  o("Taparlo (1 de madera)", () => { X("madera", 1); RP(s, 5); I(s, 1); return "Ya no cae nadie. Al día siguiente la tapa está corrida, y hay un letrero: “De a uno”."; }, "", H_("madera", 1)),
  o("Pintar estrellas en el suelo (2)", () => { OR(-2); CM(s, "s", 2); I(s, -6); return "Ahora miran también hacia abajo. Discuten si la del zapatero está bien puesta. Se saludan más, porque a veces, entre una y otra, se encuentran las caras."; }, "", P_(2))]); });
Q.registrar(REG);
raiz.QAN = { LL, vio, peso, suma, prende, apaga, todo: () => m, ANI, REG, iniciar, dia, hay };
if (typeof module !== "undefined") module.exports = raiz.QAN;
})(typeof window !== "undefined" ? window : globalThis);
