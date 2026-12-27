/* Quinto Reino: eventos de dos toques del camino, de tu gente, de tu base y de los reyes. Ver pasos.js. */
(function (raiz) {
"use strict";
const PS = raiz.QPS || require("./pasos.js"), B = raiz.QBU, { Q, R, lim, OR, P_, g_, K, RP, I, SO, CM, ST, G, H_, X, corto, NO, F_, daC, demora, precios, otroP, sitio, suerte, C, QT } = B.H, { rapido, sube, animo } = B.H2, { o, p, T, Z, di, arma, z, at, SOE } = PS.H, BA = raiz.QB, CO = raiz.QCO, RY = raiz.QK, { sien, le } = CO.H, REG = PS.REG;
const pierdeAlgo = f => B.H.pierde(Q.S, f) ? "Pierdes parte de la carga." : "Por suerte no se cae nada más.";
const M = t => t[0].toUpperCase() + t.slice(1);

T("pzvuelto", 8, "bolsa", null, (s, h) => { const n = g_(13); return di("El vuelto", "Una vendedora de " + s.n + " te dio " + n + " de oro de más. No se ha dado cuenta. Ya está atendiendo a otro, y le tiembla la voz de cansancio.", [
  p("Devolverlo", "Mira las monedas en tu mano. Las cuenta. Se sienta en un cajón. “Es el tercero de hoy”, dice. “Los otros no volvieron.”", [
    o("Atender tú un rato", () => { RP(s, 4); I(s, -4); return "Duerme veinte minutos con la cabeza en los melones. Vendes nueve. Uno se lo vendes a ella, sin querer."; }),
    o("Revisar las cuentas con ella", () => { RP(s, 5); CM(s, "p", 2); suerte(6); return "Está sumando los sacos con los precios. Lo arreglan. Descubre que lleva un año perdiendo, y que desde mañana, no."; })]),
  p("Quedártelo", "Caminas media calle. Las monedas suenan más que las otras. Un niño te mira la bolsa, y después la cara.", [
    o("Seguir caminando", () => { OR(n); return "Ganas " + n + ". Nadie te dice nada. Esa noche cuentas tu oro dos veces, y las dos te sobra."; }, "Ganas " + n),
    o("Darle las monedas al niño", () => { I(s, -4); suerte(7); return "Las cuenta. Sale corriendo. Es el hijo de la vendedora. Vuelve con un melón: “Dice mi mamá que gracias por la prueba”."; })]),
  p("Comprar algo más, para darle tiempo", "Pides peras. Te pone siete en vez de seis. Se frota los ojos.", [
    o("Pagar de más tú también (" + n + ")", () => { RP(s, 3); suerte(8); return "Quedan a mano. No se dio cuenta de ninguna de las dos cosas. Es el trato más parejo que has hecho."; }, "Con lo que te dio de más"),
    o("Decirle que cierre por hoy", () => { RP(s, 4); I(s, -2); return "“¿Se puede?”, pregunta. Baja la cortina. Le devuelves lo suyo. Al otro lado se oye un suspiro que parece de caballo."; })])]); });

/* ---------- en el camino ---------- */
Z("pcpuente", 7, "mal", "parte", null, (s, h) => { const ag = h(1) < .55; return di("Un puente que cruje", "El puente está viejo. " + (ag ? "Las vigas se ven negras, pero firmes." : "Una viga está partida, y alguien la tapó con hojas.") + " Rodear toma un día.", [
  p("Cruzar despacio", "A la mitad, cruje. Los caballos se detienen. Debajo se oye el agua, bastante abajo.", [
    o("Seguir sin parar", () => { if (ag) { rapido(1); return "Crujen todas las tablas, en orden, como una escala. Llegas. Detrás de ti el puente suspira."; } const t = pierdeAlgo(.14); return "Se va una tabla. Se va otra. Llegas al otro lado con una rueda menos y el corazón en la nuca. " + t; }, "Según cómo esté"),
    o("Bajarse todos y pasar de a uno", () => { suerte(5); return "Primero los caballos. Después la gente. Al final la carreta, empujada por el que menos pesa. Demora una hora y nadie se cae."; })]),
  p("Arreglarlo (2 de madera)", "Ponen dos vigas nuevas. Mientras trabajan llega otra carreta y espera del otro lado, sin decir nada.", [
    o("Dejarla pasar primero", () => { RP(s, 5); suerte(4); return "Aguanta. El hombre se quita el sombrero al pasar. Tú ya sabes que aguanta."; }),
    o("Cobrarle por el arreglo (" + g_(6) + ")", () => { OR(g_(6)); return "Paga " + g_(6) + " sin discutir. Después paga otro. Al tercero ya parece un negocio, y te vas antes de que lo sea."; }, "Ganas " + g_(6))], "", H_("madera", 2), () => X("madera", 2)),
  p("Rodear", "El camino largo pasa por un bosque quieto. Hay moras, y marcas de ruedas que nadie usa hace tiempo.", [
    o("Seguir las marcas", () => { const x = sitio(Q.S.P, 46); demora(1); return x ? "Terminan de golpe. Alguien grabó en un tronco: “" + x + "”. Demoras un día y sabes algo nuevo." : "Terminan de golpe, en un claro. No hay nada. Es un claro precioso. Demoras un día."; }, "Quizás lleven a algo"),
    o("Juntar moras", () => { demora(1); animo(4); return "Demoras un día. Llegan todos con la boca morada, y nadie se arrepiente. Quedaron para el desayuno. " + G("pan", 2); }, "A tu gente le gustará")], at(1))]); });
Z("pcvolcada", 8, "", "derrumbe", null, (s, h) => { const n = g_(16); return di("Una carreta volcada", "Hay una carreta volcada en la zanja. Sacos por todas partes, un caballo comiendo pasto y nadie a la vista.", [
  p("Buscar al dueño", "Está debajo de un árbol, con la pierna estirada. “Llévese lo que quiera”, dice, “pero páseme el agua.”", [
    o("Entablillarle la pierna (1 de madera)", () => { X("madera", 1); RP(s, 7); suerte(7); return "Aprieta los dientes y te cuenta un chiste malísimo para no gritar. Meses después lo oyes en una taberna, y te da risa solo por acordarte."; }, "", H_("madera", 1)),
    o("Llevarlo contigo hasta " + s.n, () => { RP(s, 5); OR(g_(12)); return "Va acostado sobre los sacos, dando indicaciones. Su familia te da " + g_(12) + " y un abrazo cada uno. Son catorce."; }, "Ganas " + g_(12))]),
  p("Enderezarla", "Entre todos, a la cuenta de tres. Se levanta. Debajo hay un cofre chico que no se había visto.", [
    o("Dejarlo en su sitio", () => { RP(s, 5); suerte(10); return "Sale un hombre de los matorrales, subiéndose los pantalones. Había ido un momento. Cuenta todo. Está todo. Te besa la frente."; }),
    o("Mirar adentro", () => { if (h(1) < .5) { OR(n); return "Hay " + n + ". Te lo llevas antes de que alguien aparezca. Alguien aparece. Ya estás lejos."; } SO(s, 1); return "Hay cartas de amor, muchas, sin mandar. Las lees casi todas. Dejas el cofre donde estaba, muy despacio."; }, "No es tuyo")]),
  p("Llevarte los sacos", "Son buenos. Ya cargaste dos cuando el caballo levanta la cabeza y te mira fijo.", [
    o("Seguir cargando", () => { RP(s, -5); return G("trigo", 6) + " El caballo te sigue con la mirada hasta la curva. Sueñas con él."; }, "Es robar"),
    o("Devolverlos y darle una manzana", () => { sube("caballo", 1); suerte(6); return "Mastica. Camina hasta un árbol y se detiene. Ahí está su dueño, dormido, y ya no hará falta que lo busques."; })])]); });
Z("pccueva", 7, "mal", "rayo", S => S.clima === "tormenta" || S.clima === "lluvia", (s, h) => { const oso = h(1) < .4; return di("Una cueva a tiempo", "La lluvia no deja ver el camino. Hay una cueva. " + (oso ? "Huele fuerte, a animal mojado." : "Huele a humo viejo."), [
  p("Entrar con un farol", oso ? "Al fondo duerme una osa enorme. Tiene dos crías encima. Las crías están despiertas y encantadas de verte." : "Hay ceniza, dibujos en la pared y un montón de leña seca con una nota: “Dejar igual”.", [
    o("Quedarse en la entrada", () => { suerte(8); if (oso) sube("oso", 2); return oso ? "Pasan la noche en silencio absoluto. Una cría se duerme en tu bota. Al amanecer te vas sin la bota." : "Duermen secos. Al irte dejas la leña igual, y agregas un palo, por el que viene."; }),
    o(oso ? "Salir caminando hacia atrás" : "Agregar un dibujo", () => { if (oso) { demora(1); return "Un paso. Otro. La osa abre un ojo y decide que no vales la pena. Se mojan todos, muy agradecidos."; } SO(s, 1); suerte(9); return "Dibujas una carreta. Al alejar el farol ves que ya había una, muy vieja, con el mismo caballo torcido."; })]),
  p("Mandar a alguien a mirar", (NO()[0] ? corto(NO()[0]) + " entra. " : "Tiras una piedra. ") + "Silencio. Se oye un estornudo que no es de nadie del grupo.", [
    o("Pedir permiso en voz alta", () => { RP(s, 3); animo(3); return "“Pasen, pasen”, dice una voz. Es un pastor con cuarenta ovejas. No cabe nadie más, y caben. Es la noche más abrigada del año."; }),
    o("Seguir bajo la lluvia", () => { demora(1); return "Se empapan. A media legua escampa. Se ve un arcoíris, y nadie quiere hablar del tema."; })]),
  p("Armar un techo con la lona (1 de telas)", "Queda bien. Queda tan bien que llega una familia mojada y se detiene a mirarlo.", [
    o("Hacerles lugar", () => { RP(s, 5); suerte(8); animo(3); return "Traen una olla y una tía que canta. A medianoche nadie quiere que pare de llover."; }),
    o("Venderles un techo igual (" + g_(8) + ")", () => { OR(g_(8)); return "Pagan " + g_(8) + ". Lo armas en diez minutos. El de ellos no gotea. El tuyo, desde entonces, sí."; }, "Ganas " + g_(8))], "", H_("telas", 1), () => X("telas", 1))]); });
Z("pccruce", 8, "", "duda", null, (s, h) => { const b = h(1) < .55; return di("El atajo", "Un viejo sentado en el cruce dice que hay un atajo. “Se ahorra un día”, dice. Tiene los zapatos " + (b ? "llenos de barro fresco." : "limpísimos."), [
  p("Tomar el atajo", b ? "Es angosto y hermoso. A la hora se abre en dos." : "Es angosto. Después más angosto. Después hay que pedirle permiso a un arbusto.", [
    o("A la derecha, hacia arriba", () => { if (b) { rapido(1); return "Desde la loma se ve " + s.n + ", ahí mismo. Ganas un día. El viejo sabía."; } demora(1); return "Termina en una pared de roca. Alguien escribió: “Yo también le creí”. Pierdes un día."; }),
    o("A la izquierda, junto al agua", () => { if (b) { suerte(10); return "Es igual de largo que el camino, pero con agua, sombra y truchas. No se ahorra nada. Vale la pena."; } return G("pescado", 3) + " Es lo único bueno del atajo. Regresas al cruce al anochecer. El viejo ya no está."; })]),
  p("Preguntarle si él lo usa", b ? "“Todos los días”, dice. “Mi mujer vive al otro lado.”" : "“¿Yo? No”, dice. “Yo lo recomiendo.”", [
    o("Ofrecerle llevarlo", () => { RP(s, 3); if (b) rapido(1); return b ? "Va señalando dónde pisar. Ahorras un día. La mujer sale a la puerta y les grita a los dos por llegar tarde." : "Sube encantado. No conoce nada. Lleva seis años sentado ahí, y todo le parece maravilloso."; }),
    o("Seguir por el camino de siempre", () => { suerte(3); return "“Hace bien”, dice. No sabes si es un consejo o una burla. Lo piensas durante leguas."; })]),
  p("Sentarte un rato con él", "Se corre en la piedra. Miran pasar una nube. “Todos quieren llegar”, dice.", [
    o("Compartir el almuerzo (1 de comida)", () => { daC(1); const x = sitio(Q.S.P, 46); suerte(6); return x ? "Mastica. “Le voy a decir una cosa que sí es cierta”, dice, y te habla de " + x + "." : "Mastica. “El atajo es para los que no almuerzan”, dice, y se limpia el bigote."; }, "", F_(1)),
    o("Preguntarle adónde iba él", () => { suerte(7); return "Se queda callado. “A ver a mi hermana”, dice al fin, sorprendido. Se levanta. Se sacude el polvo. Se va, por el camino largo."; })])]); });
Z("pcpasajero", 7, "", "misterio", null, (s, h) => { const t = h(1); return di("Viaja sin equipaje", "Una mujer elegante te hace señas en medio de la nada. No lleva equipaje. “¿Va para " + s.n + "?”, pregunta. " + (t < .5 ? "Mira hacia atrás todo el tiempo." : "Tiene las manos llenas de tierra."), [
  p("Llevarla", "Viaja callada. A mitad de camino dice: “Si alguien pregunta, soy su prima”. A lo lejos se ve polvo.", [
    o("Seguirle la corriente", () => { if (t < .5) { OR(g_(20)); return "Llega un hombre a caballo. “¿La ha visto?” “A mi prima, sí.” Se va. Ella llora un poco y te deja " + g_(20) + ". Huía de una boda."; } RP(s, 3); return "El polvo es un rebaño. “Qué vergüenza”, dice. Entierra tesoros para que la gente tenga algo que buscar. Es su trabajo, dice."; }),
    o("Preguntarle la verdad", () => { suerte(8); return t < .5 ? "“Mañana me casaban con alguien que no pregunta nada”, dice. “Usted ya lleva dos preguntas.” Se baja en " + s.n + " y camina muy liviana." : "“Fui a enterrar a mi perro”, dice, mirándose las manos. “Le gustaba ese cerro.” No hablan más. No hace falta."; })]),
  p("Preguntarle qué hace ahí", t < .5 ? "“Me bajé de una carreta en movimiento”, dice, con toda naturalidad. Tiene una rodilla rota y la espalda muy derecha." : "“Vine a dejar algo”, dice. Se limpia las manos en un vestido que cuesta más que tu carreta.", [
    o("Curarla y seguir juntos", () => { RP(s, 4); suerte(6); return "Le vendas la rodilla, o las manos: tenía de todo. En " + s.n + " la recibe una vieja que solo dice “ya era hora”."; }),
    o("Señalarle el camino y seguir", () => "“Gracias por no preguntar más”, dice. Al rato te pasa una carreta. Va ella, manejando. No es su carreta.")]),
  p("Pedirle que pague (" + g_(10) + ")", "Se saca un pendiente. Uno solo. “El otro es para la vuelta”, dice.", [
    o("Aceptarlo", () => { OR(g_(18)); return "Vale " + g_(18) + ". Desde entonces miras las orejas de la gente, buscando el otro."; }, "Vale más de lo que pediste"),
    o("Decirle que suba igual", () => { suerte(12); RP(s, 3); return "Se lo vuelve a poner. En todo el viaje no dice nada. Al bajarse te da la mano, y te queda un poco de perfume, o de tierra."; })])]); });
Z("pctrampa", 7, "", "lobo", null, (s, h) => di("Algo se queja", "Fuera del camino hay un lobo joven con la pata en una trampa. Te muestra los dientes. Los dientes le tiemblan.", [
  p("Acercarte muy lento", "Deja de gruñir. Te huele la mano. Atrás, entre los árboles, hay otros ojos. Muchos.", [
    o("Abrir la trampa", () => { sube("lobo", 3); suerte(10); return "Se suelta. Se aleja tres pasos, cojeando. Los ojos se apagan de a pares. Esa noche algo camina cerca del campamento, y no es una amenaza."; }, "Los lobos lo recordarán"),
    o("Dejarle comida y retroceder (1)", () => { daC(1); sube("lobo", 1); return "Come. Con la barriga llena tira de la pata con más fuerza, y la trampa cede. Se miran un momento. Ninguno de los dos sabe bien qué hacer."; }, "", F_(1))]),
  p("Buscar al que puso la trampa", "Vive cerca. Tiene nueve ovejas menos y un niño que ya no sale a jugar. “¿Y qué quiere que haga?”, dice.", [
    o("Hacer un cerco con él (2 de madera)", () => { X("madera", 2); RP(s, 7); sube("lobo", 1); return "Trabajan hasta la noche. Él mismo va a soltar al lobo. Vuelve corriendo, muy rápido, pero vuelve contento."; }, "", H_("madera", 2)),
    o("Decirle que tiene razón", () => { RP(s, 4); return "Se queda mirando la puerta. “No me gusta hacerlo”, dice. Te regala lana, para no tener que decir más. " + G("telas", 1); })]),
  p("Tirarle una manta encima", "Se queda quieto en la oscuridad. Le oyes el corazón. O es el tuyo.", [
    o("Soltarlo a ciegas", () => { sube("lobo", 2); suerte(7); return "Sale corriendo con la manta puesta. En " + s.n + " hablan ahora de un fantasma que aúlla."; }),
    o("Llevarlo al bosque en la carreta", () => { sube("lobo", 3); demora(1); return "Demoras un día. Viaja sin moverse, con la cabeza en el borde. Al bajar no corre. Camina, como quien llega a su parada."; }, at(1))])]));
Z("pcpeaje", 7, "mal", "tranca", null, (s, h) => { const n = g_(8), falso = h(1) < .6; return di("Peaje nuevo", "Hay una barrera que antes no estaba. Dos hombres con uniforme piden " + n + ". " + (falso ? "Los uniformes no son del mismo reino." : "Tienen un papel con sello."), [
  p("Pagar (" + n + ")", "Levantan la barrera. Uno anota en un cuaderno. Lo tiene al revés.", [
    o("Seguir", () => { return "Pasas. Atrás oyes que discuten cómo se escribe “carreta”. Uno propone un dibujo."; }),
    o("Pedir un recibo", () => { if (falso) { OR(n); return "Se miran. “¿Un qué?” Transpiran. Te devuelven los " + n + " y te piden, por favor, que no le cuentes a nadie."; } RP(s, 3); return "Te lo dan, con sello y firma. Es el primer recibo que entregan. Se dan la mano entre ellos."; })], "", P_(n), () => OR(-n)),
  p("Preguntar de qué reino son", falso ? "Contestan los dos a la vez. Dicen reinos distintos." : "Se cuadran. Lo dicen a gritos, con mucho orgullo. Llevan dos días ahí y eres la primera carreta.", [
    o(falso ? "Esperar a que se pongan de acuerdo" : "Felicitarlos", () => { if (falso) { suerte(5); return "Discuten la frontera. Discuten la historia. Cuando llegan a los abuelos, ya cruzaste."; } RP(s, 4); return "Te dejan pasar gratis, “por ser inauguración”. Cortan una cinta. La cinta era la barrera."; }),
    o("Ofrecerles trabajo honrado", () => { if (Q.S.P.esc < 24 && falso) { Q.S.P.esc++; return "Uno se ríe. El otro se saca la gorra. “¿Se come todos los días?”, pregunta. Viaja contigo desde hoy."; } RP(s, 2); return "“Ya es honrado”, dicen, un poco dolidos. Te convidan de su almuerzo para demostrarlo."; }, "Quizás alguno acepte")]),
  p("Dar la vuelta por el campo", "Pasas por detrás de la barrera. La barrera mide cuatro pasos. El campo, varias leguas.", [
    o("Saludarlos desde el otro lado", () => { I(s, -2); suerte(4); return "Te miran. Miran la barrera. Al día siguiente, dicen, la barrera medía cinco pasos."; }),
    o("Alejarte en silencio", () => { Q.S.P.sig = lim((Q.S.P.sig || 0) + .015, 0, .35); return "Ni te oyeron. Es fácil cuando el otro solo mira hacia un lado."; }, "Ganas algo de sigilo")])]); });
Z("pcrio", 7, "mal", "agua", null, (s, h) => { const hondo = h(1) < .5; return di("El río creció", "El vado está más " + (hondo ? "oscuro" : "ancho") + " que de costumbre. En la orilla hay un hombre mirando su sombrero, que se aleja flotando.", [
  p("Preguntarle por dónde cruzar", "“Por ahí no”, dice, señalando al sombrero. Tira una piedra. “Por ahí”, dice después, no muy seguro.", [
    o("Hacerle caso", () => { if (h(2) < .7) { rapido(1); return "El agua llega justo al eje. Pasas. El hombre celebra más que tú: es la primera vez que acierta."; } const t = pierdeAlgo(.1); return "Había un hoyo. " + t + " El hombre se saca el sombrero para pedir perdón, y no tiene sombrero."; }, "Suele acertar"),
    o("Medir con un palo", () => { demora(1); suerte(6); return "Tardas un día, paso a paso, y cruzas sin mojar un saco. Dejas el palo clavado para el que viene."; }, at(1) || "Más seguro")]),
  p("Rescatar el sombrero", "Corres por la orilla. Se engancha en una rama. Está a tres pasos de donde alcanzas.", [
    o("Meterte al agua", () => { RP(s, 5); suerte(9); return "Está helada. Lo agarras. Adentro del sombrero hay un papel mojado. “Era el nombre de ella”, dice él. “Se me olvida.”"; }),
    o("Usar una cuerda", () => { RP(s, 3); return "Al sexto intento. Entre tanto ves que ahí el río es bajito. Cruzas por ahí, con el hombre y con el sombrero."; })]),
  p("Hacer una balsa (3 de madera)", "Queda decente. Alguien que pasaba pregunta cuánto cobras por el cruce.", [
    o("Cruzar y dejarla para todos", () => { RP(s, 8); suerte(6); return "Años después sigue ahí, con otras tablas, otra cuerda y tu nombre mal escrito."; }),
    o("Cobrar un día entero", () => { OR(g_(26)); demora(1); return "Ganas " + g_(26) + " y se te quema la nuca. Al final vendes también la balsa, con la nuca no hay nada que hacer."; }, "Ganas " + g_(26))], "", H_("madera", 3), () => X("madera", 3))]); });
Z("pcrival", 6, "", "parte", null, (s, h) => { const n = g_(14); return di("Otro mercader en problemas", "Un mercader que te ha quitado clientes está a un lado del camino con la rueda rota. Te ve. Hace como que admira el paisaje.", [
  p("Detenerte", "“Qué lindo día”, dice. Mira tu rueda de repuesto. Mira el paisaje.", [
    o("Arreglarle la rueda", () => { if (H_("madera", 1)) demora(1); else X("madera", 1); RP(s, 3); suerte(10); return "Trabaja contigo, en silencio. Al final dice: “Yo no me habría detenido”. Lo piensa. “La próxima, sí.”"; }, H_("madera", 1) ? "Sin madera, " + at(1).toLowerCase() : "Usas 1 de madera"),
    o("Comprarle la carga barata (" + n + ")", () => { OR(-n); OR(g_(30)); return "No tiene opción y los dos lo saben. La vendes en " + s.n + " por " + g_(30) + ". Es un gran negocio, y no se lo cuentas a nadie."; }, "Ganas " + (g_(30) - n), P_(n))]),
  p("Saludar y seguir", "Levantas el sombrero. Él también. Cien pasos más allá, tu gente va muy callada.", [
    o("Volver", () => { animo(7); RP(s, 2); suerte(6); return "“Se me olvidó algo”, dices. “¿Qué?” “Tú.” Se le escapa la risa. Es un buen tipo, por desgracia."; }, "Tu gente lo aprobará"),
    o("Seguir igual", () => { OR(g_(16)); animo(-3); return "Llegas primero a " + s.n + " y vendes " + g_(16) + " que habrían sido de él. En la cena nadie te pasa la sal."; }, "Ganas " + g_(16))]),
  p("Proponerle ser socios por hoy", "Te mira como si le hubieras hablado en otra lengua. “¿Tú y yo?”", [
    o("Dividir la ganancia", () => { OR(g_(18)); suerte(4); return "Cargan todo en la tuya. En " + s.n + " no saben a quién regatearle. Te toca " + g_(18) + ", y mucho mejor conversación."; }, "Ganas " + g_(18)),
    o("Intercambiar secretos del oficio", () => { const x = otroP(s); if (x) precios(x); return x ? "Te cuenta lo que pagan en " + x.n + ". Tú le cuentas dónde no comprar pescado. Quedan los dos con la duda de quién salió ganando." : "Los dos cuentan mentiras. Los dos se dan cuenta. Se ríen."; }, "Quizás sepas precios")])]); });
Z("pccampo", 7, "", "fuego", null, (s, h) => { const m = h(1) < .5; return di("Un campamento sin nadie", "Hay un campamento con el fuego prendido, sopa caliente y seis mantas. " + (m ? "Las huellas se van corriendo hacia el bosque." : "Hay seis pares de botas bien ordenados."), [
  p("Llamar", "“¡Hola!” Silencio. Después, una voz muy bajita, desde arriba: “¿Ya se fue?”.", [
    o("Mirar hacia arriba", () => { RP(s, 3); I(s, -2); return "Hay seis hombres en un árbol. Le tienen miedo a un jabalí. El jabalí duerme al otro lado del tronco, mucho más tranquilo que ellos."; }),
    o("“¿Quién?”", () => { suerte(6); return "“¡Shhh!” Dan la descripción entre todos: enorme, peludo, con dos cuernos. Es una cabra. Se la presentas."; })]),
  p("Probar la sopa", "Está riquísima. Le falta sal. Agregas un poco. Se oye una rama quebrarse justo detrás.", [
    o("Ofrecer un plato sin darte vuelta", () => { RP(s, 4); suerte(6); return "Alguien se sienta. Come. “Ahora sí”, dice, por la sal. Eran seis bandidos con un mal cocinero. Se despiden con respeto."; }),
    o("Darte vuelta despacio", () => { return m ? "Es un ciervo. Se miran. Le interesa la sopa. Los dueños regresan y te encuentran negociando." : "Son los seis, descalzos, volviendo del río. “¿Quién le puso sal?”, pregunta uno. Hay un aplauso."; })]),
  p("Llevarte las mantas", "Son buenas. Todavía están tibias. Una tiene bordado un nombre de niño.", [
    o("Llevarte las otras cinco", () => { RP(s, -4); return G("telas", 3) + " Dejas la del nombre. Te parece que eso arregla algo, y no arregla casi nada."; }, "Es robar"),
    o("Taparlas del rocío y seguir", () => { suerte(11); return "Doblas las seis. Pones más leña. Esa noche, en tu propio campamento, alguien dejó una olla de sopa. Con sal."; })])]); });
Z("pcoro", 6, "", "bolsa", null, (s, h) => { const n = g_(24); return di("Una bolsa en el camino", "En medio del camino hay una bolsa con " + n + " de oro. No hay nadie. Hay, eso sí, un arbusto que no deja de moverse.", [
  p("Recogerla", "El arbusto contiene la respiración. La bolsa tiene un hilo muy delgado, que entra en el arbusto.", [
    o("Seguir el hilo", () => { I(s, -2); suerte(5); return "Al final del hilo hay dos hermanos muertos de la risa. Llevan todo el día en eso. Te dejan tirar de él para la siguiente carreta."; }),
    o("Cortar el hilo", () => { if (h(1) < .6) { OR(n); RP(s, -3); return "Te llevas " + n + ". Se oye un “¡Oiga!” muy agudo. Eran los ahorros de alguien muy bajito."; } return "Se oye un llanto. No puedes. Vuelves. Te lo agradecen con un caramelo pegado a un botón."; }, "Es una crueldad")]),
  p("Preguntarle al arbusto", "“¿Es suya?” Silencio. “No”, contesta el arbusto.", [
    o("“Entonces la entrego en " + s.n + "”", () => { RP(s, 4); return "“¡No!”, grita. Sale un hombre con hojas en la barba. La dejó ahí para ver si quedaba gente honrada. Se sienta, muy cansado, y sonríe."; }),
    o("Sentarte a conversar con el arbusto", () => { suerte(9); return "Hablan una hora. De la soledad, sobre todo. Al irte, el arbusto te dice “gracias”. Nunca le viste la cara."; })]),
  p("Dejar una moneda más (1)", "Suena al caer. El arbusto deja de moverse por completo.", [
    o("Irte sin mirar", () => { suerte(14); return "Cien pasos después alguien llega corriendo, te pone algo en la mano y se va. Es tu moneda, y otra."; }),
    o("Mirar de reojo", () => { SO(s, 1); return "Una vieja sale, cuenta, frunce el ceño. Vuelve a contar. Mira hacia ti. Se le arruga toda la cara, de alegría o de sospecha."; })], "", P_(1), () => OR(-1))]); });
Z("pcsoldado", 7, "", "tambor", null, (s, h) => di("Un soldado muy joven", "Un soldado de unos dieciséis años está sentado en el camino con la lanza en las rodillas. “¿Sabe si ya terminó la batalla?”, pregunta.", [
  p("Decirle que sí", "“¿Y ganamos?”, dice. Se mira el uniforme, para acordarse de quiénes eran.", [
    o("“Ganaste tú”", () => { suerte(9); RP(s, 2); return "Lo piensa. Deja la lanza contra un árbol. “Entonces ya puedo ir a mi casa”, dice, y se saca el casco. Tiene el pelo aplastado."; }),
    o("“No sé, no estuve”", () => { suerte(4); return "“Yo tampoco”, confiesa. “Me quedé dormido.” Se ríen los dos, él un poco más."; })]),
  p("Ofrecerle comida (1)", "Come con las dos manos. “Mi mamá hace esto mejor”, dice, y se queda con la boca llena, quieto.", [
    o("Preguntarle dónde vive ella", () => { RP(s, 5); suerte(7); return "En " + s.n + ". Lo dejas en la puerta. Ella lo mira. Le quita la lanza, la usa para colgar ropa y le sirve un plato."; }),
    o("Darle ropa común (1 de telas)", () => { X("telas", 1); suerte(9); animo(3); return "Se cambia detrás de un árbol. Sale un muchacho. El uniforme queda sobre un espantapájaros, que se ve bastante más feroz."; }, "", H_("telas", 1))], "", F_(1), () => daC(1)),
  p("Enseñarle el camino a su tropa", "Mira hacia allá. Se levanta. Da dos pasos. Se da vuelta.", [
    o("No decir nada", () => { suerte(3); return "Se queda en medio del camino. Al final toma el tercero, el que no lleva a ninguna de las dos partes. Silba."; }),
    o("Decirle que allá dan sopa", () => { RP(s, 3); return "“¿De qué?” Es la única pregunta que le importa. Se va contento. A la semana es ayudante de cocina, y no ha vuelto a tocar la lanza."; })])]));
Z("pcbulto", 7, "", "toca", null, (s, h) => { const v = h(1); return di("Un bulto que se mueve", "Una anciana camina con un bulto en la espalda más grande que ella. El bulto se mueve. “No pregunte”, dice, sin que hayas preguntado.", [
  p("Ofrecerle llevarlo", "Lo piensa. Te lo pasa. Pesa como una persona. Tibio, además.", [
    o("Preguntar", () => { suerte(6); return v < .5 ? "“Es mi marido”, dice. “Se cansa.” Del bulto sale una mano arrugada y saluda." : "“Son gansos”, dice. “Siete.” Del bulto sale una cabeza, te mira con odio y vuelve a entrar."; }),
    o("No preguntar", () => { RP(s, 3); suerte(10); return "Caminan tres leguas. Al despedirse, el bulto dice “gracias”. Ella te guiña un ojo. Tú sigues sin preguntar, y eso te cuesta más que el peso."; })]),
  p("Preguntar igual", "Suspira. Se sienta. “Es lo que me queda de la casa”, dice. El bulto estornuda.", [
    o("Invitarlos a los dos a la carreta", () => { RP(s, 5); I(s, -2); return v < .5 ? "Sale el marido, chiquito y contentísimo. Canta todo el viaje. Ahora entiendes por qué lo traía tapado." : "Salen siete gansos y se reparten la carreta por jerarquía. Tu gente viaja a pie."; }),
    o("Darle algo para el camino (" + g_(5) + ")", () => { OR(-g_(5)); suerte(7); return "Mete las monedas en el bulto. “Cuéntalas tú”, le dice al bulto. Se oyen contar."; }, "", P_(g_(5)))]),
  p("Seguir de largo", "La adelantas. Una hora después la ves adelante, sentada en una piedra, esperándote. No hay otro camino.", [
    o("Saludarla con respeto", () => { SO(s, 1); suerte(9); return "“Apúrese”, te dice. “Que a usted le queda mucho.” Se ríe. El bulto también."; }),
    o("Preguntarle cómo lo hizo", () => "“Caminando”, dice, extrañada. Se ajusta el bulto. En la curva siguiente ya no está, y la curva se ve entera.")])]); });
Z("pcnieve", 6, "mal", "misterio", S => Q.estacion() === 3, (s, h) => { const c = h(1) < .5; return di("Huellas en la nieve", "Hay huellas de una sola persona. Salen del camino y suben al cerro. Van cada vez más juntas. Está oscureciendo.", [
  p("Seguirlas", "Suben. Al principio pisaban firme. Después hay marcas de manos. Se oye el viento, y algo que no es viento.", [
    o("Gritar", () => { RP(s, 6); suerte(9); return c ? "Contesta un perro. Al lado del perro hay un cartero, medio dormido de frío. “Llegué tarde”, dice. “Llegó justo”, le dices." : "Contesta una muchacha, furiosa. Subió a ver las estrellas y no quería compañía. Tiene los labios azules. Baja igual."; }),
    o("Encender un fuego grande (1 de madera)", () => { X("madera", 1); RP(s, 8); suerte(7); return "Las huellas vienen hacia el fuego. Detrás de ellas viene alguien. Detrás, otros dos que nadie sabía que estaban perdidos."; }, "", H_("madera", 1))]),
  p("Avisar en " + s.n, "Llegas de noche. Se juntan veinte con faroles. “Cuente cómo eran las huellas”, te piden.", [
    o("Guiarlos de vuelta", () => { demora(1); RP(s, 9); return "Demoras un día. La fila de faroles subiendo el cerro se ve desde muy lejos. La persona perdida la vio primero, y bajó a encontrarlos."; }, at(1)),
    o("Dibujarles el lugar", () => { RP(s, 4); return "Lo dibujas en la nieve de la plaza. Lo encuentran al alba, dentro de un tronco, abrazado a una oveja. Los dos se ven un poco avergonzados."; })]),
  p("Armar campamento ahí mismo", "Dejas una luz prendida, por si acaso. A medianoche, la luz se mueve.", [
    o("Salir a mirar", () => { RP(s, 5); suerte(6); return "Alguien la había tomado con las dos manos para calentarse. No puede hablar todavía. Le haces lugar, y a la mañana habla sin parar."; }),
    o("Dejar otra manta afuera", () => { suerte(12); return "Al amanecer no están ni la manta ni las huellas. En su lugar hay una piedra redonda, seca, muy bien puesta."; })])]); });
Z("pcfuente", 7, "bien", "agua", null, (s, h) => di("La fuente de las preguntas", "Hay una fuente con una inscripción: “Beba y conteste”. Debajo está la pregunta, casi borrada: “¿De qué se arrepiente?”.", [
  p("Beber y contestar", "El agua está helada. No hay nadie. Lo dices igual, en voz alta. El eco lo repite, un poco más bajo.", [
    o("Decir otra cosa más", () => { suerte(18); return "La segunda sale más fácil. La tercera sale sola. Cuando te vas, la inscripción se lee mejor, o quizás es la luz."; }, "Trae suerte"),
    o("Preguntarle a la fuente", () => { suerte(9); return "“¿Y tú?” Silencio. Una burbuja. Te vas con la sensación de haber ofendido a una piedra."; })]),
  p("Invitar a tu gente a beber", "Se miran. Beben. Nadie dice nada. Después, sin aviso, empieza uno.", [
    o("Escucharlos a todos", () => { animo(9); return "Oscurece. Hay cosas chicas y cosas enormes. Nadie da consejos. Esa noche nadie necesita que le pidan hacer la guardia."; }, "Los unirá"),
    o("Hablar tú al final", () => { animo(5); SO(s, 1); suerte(8); return "Dices un nombre. Preguntan hace cuánto. Dices “mucho”. Nadie pregunta cuánto es mucho."; })]),
  p("Borrar la pregunta y escribir otra", "Tienes la piedra mojada, un cincel y ninguna idea. Pasa un pájaro.", [
    o("“¿Qué fue lo mejor de hoy?”", () => { I(s, -5); suerte(9); return "En " + s.n + " empiezan a venir por las tardes. La fila es larga: resulta que a la gente le cuesta mucho más esta."; }),
    o("“¿Tiene sed?”", () => { I(s, -3); return "Los que pasan leen, se ríen y beben. Es la fuente más usada de la región. Nadie se queda pensando, y a veces eso también se agradece."; })])]));

/* ---------- tu gente ---------- */
const N = (k, peso, so, dos, si, ver) => { SOE[k] = so; REG[k] = { peso, cada: 200, si: S => { if (S.tuto || S.P.obs) return null; const l = NO().filter(a => !si || si(a)), a = l[S.dia % Math.max(1, l.length)], b = a && NO().find(x => x !== a); return a && (!dos || b) ? { a: a.id, b: b ? b.id : 0, z: z(S) } : null; }, ver: arma(k, (S, h, c) => { const a = NO().find(x => x.id === c.a), b = NO().find(x => x.id === c.b); return a && (!dos || b) ? ver(a, b, h, S) : null; }) }; };
const g3 = (a, m, f) => a.f ? f : m;
N("paaumento", 8, "bolsa", 0, null, (a, b, h) => { const n = g_(10), of = h(1) < .5; return di("“¿Tiene un momento?”", corto(a) + " da vueltas alrededor de la carreta. Ordena lo ordenado. Al fin lo dice: quiere ganar más. " + (of ? "Se le ve en el bolsillo una carta con otro sello." : "Se mira las botas."), [
  p("Preguntarle cuánto", "“" + n + "”, dice, y se arrepiente. “O la mitad.” Se arrepiente de eso también.", [
    o("Darle " + n, () => { OR(-n); le(a, 18); return "Lo guarda sin contar. Esa noche hace dos guardias. En la segunda se duerme, pero de pie."; }, "", P_(n)),
    o("Darle un adelanto y una promesa", () => { OR(-Math.min(Math.round(n / 2), Math.floor(Q.S.P.oro))); le(a, 8); return "“¿Cuándo sería el resto?” “Pronto.” Anota “pronto” en un papel y le pone fecha."; }, "Cuesta hasta " + Math.round(n / 2))]),
  p("Preguntarle qué pasó", of ? "Saca la carta. Otro mercader le ofrece el doble. “No le he contestado”, dice." : "“Mi hermano se casa”, dice. “Quería llegar con algo más que las manos.”", [
    o(of ? "“Haz lo que te convenga”" : "Darle vino para la boda (1)", () => { if (of) { le(a, h(2) < .75 ? 20 : -10); return h(2) < .75 ? "Lo piensa dos días. Rompe la carta y la usa para prender el fuego. “Ronca mucho ese otro”, explica." : "Lo piensa dos días. Se queda, pero con cara de haberse quedado."; } X("vino", 1); le(a, 20); return "Vuelve a los tres días, con dolor de cabeza y un pedazo de torta aplastado, para ti."; }, "", of ? "" : H_("vino", 1)),
    o("Contarle cómo están las cuentas", () => { le(a, 11); return "Le muestras el libro. Lo lee en serio. Encuentra un error a tu favor. “Bueno”, dice, “entonces de ahí.” Es muy razonable."; })]),
  p("Decirle que no", "Asiente. Asiente demasiado. Vuelve a ordenar lo ordenado, ahora con más ruido.", [
    o("Dejar que se le pase", () => { le(a, -9); return "Se le pasa el ruido. Lo otro, no tanto."; }, "Le va a doler"),
    o("Nombrarl" + g3(a, "o", "a") + " “" + g3(a, "jefe", "jefa") + " de carga”", () => { le(a, 10); return "“¿Y qué hace?” “Lo mismo.” Se le endereza la espalda. Al otro día se hizo una insignia con una tapa de olla."; }, "No cuesta nada")])]); });
N("parobo", 7, "sombra", 1, null, (a, b, h) => { const n = g_(9), fue = h(1) < .4; return di("Falta oro", "Falta oro de la caja. Son " + n + ". " + corto(b) + " dice que vio a " + corto(a) + " cerca. " + corto(a) + " se pone " + g3(a, "rojo", "roja") + ", lo que no prueba nada.", [
  p("Hablar con " + corto(a) + " a solas", fue ? "No lo niega. “Era para mi madre”, dice. “Iba a devolverlo.” Tiene el oro envuelto en un pañuelo, entero." : "“Yo no fui”, dice. Le tiembla el mentón. “Y me duele que me lo pregunte.”", [
    o(fue ? "Dejar que se lo mande a su madre" : "Pedirle disculpas", () => { if (fue) { OR(-Math.min(n, Math.floor(Q.S.P.oro))); le(a, 22); return "No dice nada. Meses después falta algo de nuevo, pero al revés: sobran " + n + ". Los pone todos los viernes, de a poco, hasta que ya no sabe parar."; } le(a, 12); return "Las acepta. Entre los dos revisan la caja. Había un agujero, y debajo de la carreta, un reguero de monedas de media legua."; }),
    o("Pedirle que lo aclare delante de todos", () => { le(a, fue ? 6 : -4); sien(a, b, fue ? 6 : -10); return fue ? "Lo dice de pie, con la voz rota. Silencio. " + corto(b) + " es quien se levanta primero y le pasa un plato." : "Lo dice de pie. " + corto(b) + " mira al suelo. Entonces una moneda cae de la caja, sola, por el agujero. Todos la miran rodar."; })]),
  p("Reunir a todos", "Se sientan en círculo. Nadie mira a nadie. El fuego cruje como si supiera algo.", [
    o("“Quien haya sido, que lo deje esta noche”", () => { if (fue) { le(a, 10); return "Al alba está todo, y además una nota: “Perdón”. La letra es de " + corto(a) + ". Nadie comenta la letra."; } animo(5); return "Al alba hay el doble. Cada uno puso algo, por si pensaban mal de los demás. Resulta que era un agujero."; }),
    o("Contar la caja entre todos", () => { animo(3); return "Está mal sumada desde el jueves. Sumaste tú. Hay un silencio muy educado."; })]),
  p("No decir nada", "Pasan dos días. Nadie canta. La sopa sabe a pregunta.", [
    o("Seguir callando", () => { animo(-4); sien(a, b, -8); return "Se acomodan de otra manera alrededor del fuego. Falta un lugar entre " + corto(a) + " y " + corto(b) + ", y todos lo ven."; }, "Se notará"),
    o("Poner tú el oro y olvidarlo (" + n + ")", () => { OR(-n); animo(5); suerte(5); return "“Lo tenía yo”, dices. Nadie te cree. Se los agradece todo el mundo, incluso los que no hicieron nada."; }, "", P_(n))])]); });
N("panohablan", 7, "duda", 1, null, (a, b, h) => di("No se hablan", corto(a) + " y " + corto(b) + " llevan tres días sin hablarse. Se pasan recados a través del caballo. Al caballo se le nota el cansancio.", [
  p("Preguntarle a " + corto(a), "“Dijo que yo ronco”, dice. Hay un silencio. " + corto(a) + " ronca. Lo sabe hasta el caballo.", [
    o("Decirle la verdad", () => { le(a, 4); sien(a, b, 16); return "“¿Mucho?” “Mucho.” Se queda pensando. Va donde " + corto(b) + " y le ofrece dormir con una media en la boca. Lo prueban. Es peor."; }),
    o("Decirle que no se oye tanto", () => { le(a, 9); sien(a, b, -3); return "Queda feliz. " + corto(b) + " te mira. Esa noche te despierta cada vez que " + corto(a) + " ronca, para que cuentes tú."; })]),
  p("Ponerlos a hacer algo juntos", "Hay que cambiar una rueda. Uno sostiene, otro empuja. Es imposible sin hablar.", [
    o("Dejarlos solos", () => { sien(a, b, h(1) < .7 ? 20 : -5); return h(1) < .7 ? "Se oye un golpe, un grito, una palabrota y después, por fin, una risa. La rueda queda al revés." : "Lo hacen con señas. Queda perfecta. Siguen sin hablarse, y ahora encima con orgullo."; }),
    o("Hacer tú de rueda", () => { animo(5); sien(a, b, 10); return "Te acuestas en el suelo. “¿Así?” Se miran. Es tan ridículo que se les olvida todo."; })]),
  p("Pedirle consejo al caballo", "Te acercas y le hablas al oído, con mucha seriedad, delante de los dos. El caballo resopla.", [
    o("“Dice que ya no lleva más recados”", () => { sien(a, b, 15); animo(3); return "Se quedan sin mensajero. Pasa una hora. “Pásame la sal”, dice " + corto(a) + ". Se la pasan. Ya está."; }),
    o("“Dice que le tocó dormir al medio”", () => { sien(a, b, 9); sube("caballo", 1); return "“Pobre”, dicen los dos, al mismo tiempo. Lo cepillan juntos. El caballo te mira: le debes una."; })])]));
N("paenfermo", 8, "triste", 0, null, (a, b, h) => { const g = h(1) < .4; return di("Tiene fiebre", corto(a) + " tirita junto al fuego y dice que está bien. Lo dice con los dientes golpeándose. " + (g ? "Tiene los ojos muy brillantes." : "Estornuda y se disculpa con la olla."), [
  p("Darle medicina (1)", "La toma haciendo una mueca. “Sabe a castigo”, dice. Se acuesta y pide que nadie le hable bajito.", [
    o("Quedarte a su lado", () => { le(a, 20); return "De madrugada te toma por su padre. Le contestas como contestaría un padre. A la mañana tiene hambre y no se acuerda, o eso dice."; }),
    o("Hablarle fuerte, como pidió", () => { le(a, 13); animo(2); return "Le cuentan chistes toda la noche. Son pésimos. Se cura para que paren."; })], "", H_("medicina", 1), () => X("medicina", 1)),
  p("Detenerse un día", "Arman campamento temprano. Nadie se queja. Todos encuentran algo que coser.", [
    o("Hacer sopa (1 de comida)", () => { daC(1); demora(1); le(a, g ? 12 : 16); return g ? "La fiebre tarda tres noches en bajar. Baja. El primer día de pie camina junto a la carreta, tocándola." : "Repite tres veces. Era hambre, resfrío y un poco de ganas de que alguien se detuviera."; }, at(1), F_(1)),
    o("Buscar hierbas", () => { demora(1); le(a, 11); suerte(5); return "Encuentras una que conoces de hace mucho. Se la preparas como te enseñaron. “¿Quién le enseñó?”, pregunta. “Alguien”, dices."; }, at(1))]),
  p("Seguir viaje con cuidado", "Le haces un lugar entre los sacos. En cada piedra se le escapa un quejido, y en cada quejido, un “no fue nada”.", [
    o("Ir más lento", () => { demora(1); le(a, 9); return "Avanzan a paso de abuela. Duerme. Llega mejor. “¿Ya llegamos?”, dice, decepcionad" + g3(a, "o", "a") + ": estaba en lo mejor del sueño."; }, at(1)),
    o("Ir más rápido, para llegar antes", () => { rapido(1); le(a, g ? -12 : 4); return g ? "Llegan. Tarda dos semanas en recuperarse, y otras dos en volver a mirarte igual." : "Llegan. El viento le quita la fiebre o la fiebre se quedó atrás. “Hagámoslo de nuevo”, pide."; }, g ? "Sus ojos no te gustan" : "")])]); });
N("pacasa", 7, "amor", 0, null, (a, b, h) => di("Se ve su casa", "El camino pasa cerca de donde nació " + corto(a) + ". Se ve el humo de una chimenea. No dice nada. Lleva una hora sin decir nada, y es de hablar.", [
  p("Desviarse", "Llegan. " + corto(a) + " se queda en la reja, con la mano en alto, sin golpear.", [
    o("Golpear tú", () => { demora(1); le(a, 22); return "Abre una mujer con harina. Mira. Se le cae la cuchara. Comen todos ahí, y te tratan como si se" + g3(a, "lo", "la") + " hubieras fabricado."; }, at(1)),
    o("Esperar", () => { demora(1); le(a, 16); suerte(6); return "Pasa un rato largo. Baja la mano. Toma una piedrita del suelo y se la guarda. “Ya está”, dice. “Todavía hay humo.”"; }, at(1))]),
  p("Darle el día libre", "“¿De verdad?” Ya va corriendo. Se detiene. Vuelve. “¿Qué les digo que soy?”, pregunta.", [
    o("“Mi mejor " + g3(a, "hombre", "mujer") + "”", () => { le(a, 21); demora(1); return "Vuelve al alba con pan, dos chalecos y los ojos hinchados. “No me creyeron”, dice, feliz, “hasta que vieron cómo como.”"; }, at(1)),
    o("“La verdad”", () => { le(a, 12); demora(1); return "Vuelve al alba. “Les dije que cuido una carreta”, cuenta. “Mi padre dijo que alguien tiene que hacerlo bien.” Se le nota que es un elogio."; }, at(1))]),
  p("Preguntarle si quiere ir", "“No”, dice. Mira el humo. “Se enojaron cuando me fui.”", [
    o("Mandar un regalo sin nombre (" + g_(8) + ")", () => { OR(-g_(8)); le(a, 17); return "Desde el cerro ven salir a una vieja. Mira el paquete. Mira el cerro. Levanta la mano, segura, hacia donde están escondidos."; }, "", P_(g_(8))),
    o("Contarle de tu propia casa", () => { le(a, 15); suerte(5); return "“¿Y todavía está?” “No.” “¿Y la gente?” No contestas. Al rato, " + corto(a) + " da media vuelta y baja corriendo hacia el humo."; })])]));

/* ---------- tu base ---------- */
const BZ = (k, peso, so, si, ver) => { SOE[k] = so; REG[k] = { peso, cada: 200, si: S => { const b = S.P.base; return !S.tuto && b && b.gente && Q.enBase() && !S.P.r && BA.pob(b) > 3 && (!si || si(b)) ? { z: z(S) } : null; }, ver: arma(k, (S, h) => { const b = S.P.base; return b && b.gente ? ver(b, h, S) : null; }) }; };
const md = (b, t, v) => BA.mod(b, t, v, 150);
BZ("pbgotera", 14, "agua", null, (b, h) => di("La gotera", "En " + b.n + " hay una gotera justo encima de la mesa grande. Llevan una semana comiendo alrededor del balde. Al balde ya le pusieron nombre.", [
  p("Subir a arreglarla", "Desde el techo ves el problema: falta una tabla. Ves también que alguien duerme ahí arriba. Tiene una almohada.", [
    o("Poner la tabla (1 de madera)", () => { X("madera", 1); md(b, "Ya no gotea sobre la mesa", 7); return "Queda seco. La primera noche nadie sabe qué hacer con el centro de la mesa. Ponen el balde, con flores."; }, "", H_("madera", 1)),
    o("Preguntar quién duerme ahí", () => { md(b, "Se puede dormir en el techo", 6); return "Un muchacho que nunca pudo dormir encerrado. Le hacen un lugar de verdad, con baranda. La gotera era él, que movía la tabla para ver las estrellas."; })]),
  p("Preguntar por qué no la han arreglado", "Se miran. “Es que ahora comemos todos juntos”, dice una mujer. “Para vaciar el balde por turnos.”", [
    o("Dejarla", () => { md(b, "Comen todos juntos alrededor del balde", 8); return "Aplausos. El balde queda oficializado. En los días secos alguien lo llena a escondidas."; }),
    o("Arreglarla, y hacer una mesa más grande (2 de madera)", () => { X("madera", 2); md(b, "La mesa grande alcanza para todos", 11); return "Caben todos y sobran dos puestos. Los dejan puestos, por si llega alguien. Siempre llega alguien."; }, "", H_("madera", 2))]),
  p("Poner una multa a quien la rompió", "Levantan la mano cuatro personas. Después, otras tres. Cada una cree que fue ella.", [
    o("Perdonarlos a todos", () => { md(b, "Perdonaste lo de la gotera", 6); return "Se arma una fiesta de culpables. Es, por algún motivo, muy alegre."; }),
    o("Cobrarles una hora de trabajo a cada uno", () => { md(b, "Trabajaron todos en el techo", 3); b.desp = (b.desp || 0) + 5; return "Siete horas. Alcanza para el techo, la cerca y un gallinero. “¿Qué más rompimos?”, preguntan al terminar."; }, "Quedará bien arreglado")])]));
BZ("pbagua", 14, "tranca", null, (b, h) => di("El turno del pozo", "En " + b.n + " dos familias discuten por el turno del pozo. Una riega de día. La otra también. El pozo, mientras tanto, los oye y no dice nada.", [
  p("Fijar horarios", "Una de mañana, otra de tarde. Lo escriben. A la semana, alguien riega a medianoche, con farol y cara de inocente.", [
    o("Hacer como que no lo ves", () => { md(b, "Hay tolerancia con el pozo", 6); return "A la noche siguiente hay dos faroles. A la otra, cinco. Riegan juntos, conversando bajito, y de día el pozo está libre."; }),
    o("Hacer cumplir el horario", () => { md(b, "El pozo tiene reglas claras", 2); b.desp = (b.desp || 0) + 6; return "Se cumple. Las huertas crecen parejas. Nadie se quiere más que antes, pero hay más zapallos."; }, "Más comida, menos cariño")]),
  p("Cavar otro pozo (2 de madera)", "Cavan entre las dos familias. A los diez pasos aparece algo duro. Suena a hueco.", [
    o("Seguir cavando", () => { if (h(1) < .5) { OR(g_(24)); md(b, "Hay dos pozos", 7); return "Es una tinaja vieja con " + g_(24) + " de oro. Debajo, por fin, agua. Celebran el agua."; } md(b, "Hay dos pozos", 9); return "Es una roca hueca, con un sapo muy sorprendido. Debajo, agua. El sapo se queda con el cargo de encargado."; }),
    o("Cavar un poco más allá", () => { md(b, "Hay dos pozos", 8); return "Agua a la primera. Las dos familias la prueban y dicen que la otra era más rica. Vuelven a discutir, ahora contentas."; })], "", H_("madera", 2), () => X("madera", 2)),
  p("Que decida un niño", "Le explican el problema. Se rasca una rodilla. “¿Por qué no hacen una sola huerta?”, pregunta.", [
    o("Probarlo", () => { md(b, "Hay una sola huerta para todos", 10); b.desp = (b.desp || 0) + 4; return "Nadie sabe qué zapallo es de quién, así que los cuidan todos. El niño pide, como pago, no comer zapallo."; }),
    o("Darle las gracias y seguir igual", () => { BA.animo(b, -1); return "Siguen discutiendo. El niño saca agua, riega las dos huertas y se va a jugar."; })])]));
BZ("pbforastero", 14, "puerta", b => BA.pob(b) > 5, (b, h) => { const bueno = h(1) < .65; return di("Golpean de noche", "Un hombre golpea la puerta de " + b.n + " en plena noche. Pide techo. " + (bueno ? "Trae las manos vacías y a la vista." : "Trae un saco y no quiere decir qué lleva."), [
  p("Dejarlo entrar", "Come poco. Duerme en el suelo, cerca de la puerta. A la mañana ya barrió el patio.", [
    o("Ofrecerle quedarse", () => { md(b, bueno ? "Llegó un vecino que sabe arreglar todo" : "El forastero ronca, pero caza", bueno ? 9 : 4); return bueno ? "Sabe arreglar todo menos lo suyo. No lo cuenta y nadie pregunta. Al mes hay un clavo con su nombre para colgar el abrigo." : "El saco estaba lleno de trampas para conejos. Es cazador. Hay guiso. Ronca de una manera que habrá que conversar."; }),
    o("Darle provisiones y despedirlo (2 de comida)", () => { daC(2); suerte(9); return "Se va antes del mediodía. En el lugar donde durmió dejó una cuchara tallada, muy fina. Todos quieren esa cuchara."; }, "", F_(2))]),
  p("Preguntarle de qué huye", bueno ? "“De una guerra que ya terminó”, dice. “Pero a mí no me ha terminado.”" : "“De un cuñado”, dice, mirando el saco. El saco cloquea.", [
    o("Sentarte con él hasta el alba", () => { md(b, "Aquí se recibe a la gente", 8); suerte(6); return bueno ? "No duermen. Al amanecer se oye un gallo y da un salto. Después se ríe, por primera vez en mucho rato." : "Son las gallinas del cuñado. Son, dice, las mejores que hay. Tiene razón. Se quedan los once."; }),
    o("Mandarlo a dormir al granero", () => { b.desp = (b.desp || 0) + (bueno ? 3 : 5); return bueno ? "A la mañana el granero está ordenado por tamaños. Él ya no está. Hay más espacio, y un poco más de silencio del necesario." : "A la mañana hay once huevos y ninguna gallina. Tampoco está el hombre. Es un trato justo."; })]),
  p("No abrir", "Se oyen pasos que se alejan. Después, la lluvia. Adentro nadie se vuelve a acostar.", [
    o("Salir a buscarlo", () => { md(b, "Saliste a buscar a un desconocido", 10); return "Lo encuentras debajo de un árbol. “Pensé que era aquí”, dice. “Era aquí”, le dices. Entra. Todos hacen como que recién despiertan."; }),
    o("Dejar un farol afuera", () => { md(b, "Hay un farol encendido para quien pase", 6); return "A la mañana el farol está más lleno de aceite que antes. Desde entonces se deja prendido, todas las noches."; })])]); });
BZ("pbcosecha", 14, "aplauso", b => Q.estacion() < 3, (b, h) => di("Sobran manzanas", "En " + b.n + " hay tantas manzanas que ya no caben. Hay manzanas en las camas. Alguien propone una idea nueva cada hora.", [
  p("Hacer sidra", "Las aplastan con los pies. El primer jarro sale turbio. Nadie quiere ser el primero en probar.", [
    o("Probarla tú", () => { if (h(1) < .7) { md(b, "La sidra salió buenísima", 9); return "Está buenísima. Lo dices. No te creen. La prueban todos, por turnos, para comprobar. Comprueban hasta la medianoche. " + G("vino", 2); } md(b, "La sidra salió fuerte", 3); return "Te lloran los ojos. “Está buena”, logras decir. Sirve para limpiar herramientas, y para una historia."; }),
    o("Guardarla hasta el invierno", () => { md(b, "Hay sidra guardada para el invierno", 8); return "Le escriben la fecha. Todas las semanas alguien baja a ver si ya es invierno."; })]),
  p("Regalarlas a los vecinos", "Cargan una carreta. En el primer pueblo desconfían: “¿Y qué quieren a cambio?”", [
    o("“Nada”", () => { for (const k of Q.vivosR()) Q.masRep(k.id, 1); md(b, "Regalaron manzanas a todos", 7); return "Lo piensan. A la semana llega una carreta desde allá, llena de peras. “Nosotros tampoco queremos nada”, dicen."; }, "Mejora un poco tu fama"),
    o("“Que nos visiten”", () => { md(b, "Vienen visitas los domingos", 9); return "Vienen el domingo. Son sesenta. Traen sillas. Se comen, entre otras cosas, todas las manzanas."; })]),
  p("Venderlas", "En el camino paran las carretas. Un hombre las huele. “¿Son de aquí?”, pregunta.", [
    o("Contarle de dónde salieron", () => { OR(g_(18)); md(b, "Se habla bien de las manzanas de aquí", 4); return "Le cuentas del primer árbol, que plantaron el primer año. Compra todas. Ganas " + g_(18) + "."; }, "Ganas " + g_(18)),
    o("Decir que son especiales y cobrar el triple", () => { OR(g_(30)); return "“Curan la melancolía.” Ganas " + g_(30) + ". Al mes regresa por más. “Funcionan”, dice, y los dejas a todos pensando."; }, "Ganas " + g_(30))])]));
BZ("pbfuerte", 14, "martillo", null, (b, h) => di("Territorio enemigo", "Los niños de " + b.n + " hicieron un fuerte con tu mejor madera. Hay bandera, guardia y una lista de personas que no pueden entrar. Estás en la lista.", [
  p("Pedir audiencia", "Te reciben. Hay que agacharse. La generala tiene siete años. “¿Viene en paz?”, pregunta.", [
    o("Ofrecer un tratado", () => { md(b, "Hay un tratado con los niños", 8); return "Firman: ellos cuidan las gallinas, tú no entras sin golpear. Lo cumplen mejor que muchos reyes."; }),
    o("Rendirte", () => { md(b, "Los niños ganaron la guerra", 10); suerte(6); return "Hay un silencio. No estaba previsto. Te hacen quedar y te dan pan con miel. Te liberan a la hora de la cena, a cambio de una galleta."; })]),
  p("Pedir la madera de vuelta", "Deliberan. Se oye la palabra “injusticia”, muy bien pronunciada.", [
    o("Insistir", () => { G("madera", 2); BA.animo(b, -2); return "Te la devuelven, tabla por tabla, mirándote a los ojos. Recuperas 2 de madera. El patio queda enorme."; }, "Recuperas madera"),
    o("Cambiarla por madera peor (1)", () => { X("madera", 1); md(b, "Los niños tienen un fuerte propio", 7); return "Revisan la calidad. Aceptan. El nuevo fuerte tiene goteras y torre, y lo quieren más porque les costó una negociación."; }, "", H_("madera", 1))]),
  p("Construir otro fuerte enfrente", "Un herrero y dos abuelas se ponen de tu lado sin preguntar por qué. A la tarde hay dos banderas.", [
    o("Declarar la guerra de almohadas", () => { md(b, "Hubo una guerra de almohadas", 11); return "Dura tres horas. Hay plumas hasta en la sopa. Las abuelas fueron decisivas, y despiadadas."; }),
    o("Unir los dos fuertes con un puente", () => { md(b, "Hay un puente entre dos fuertes", 9); return "Lo inauguran con discursos. El de la generala dura cuatro palabras: “Ahora es más grande”."; })])]));

/* ---------- los reyes ---------- */
const RZ = (k, peso, so, ver) => { SOE[k] = so; REG[k] = { peso: peso * 9, cada: 260, si: S => { const s = Q.lugar(); if (S.tuto || !s || s.ruina || S.P.r || Q.vetado(s.k)) return null; const r = K(s); return r.vivo && !r.yo && r.cap === s.id ? { s: s.id, k: r.id, z: z(S) } : null; }, ver: arma(k, (S, h, c) => { const s = S.pueblos[c.s], r = S.reinos[c.k]; return s && !s.ruina && r.vivo && !r.yo ? ver(s, r, h, S) : null; }) }; };
const rey = k => Q.titulo(k), fv = (k, n) => RY.H.favor(k, n), ge = (k, m, f) => k.rey.f ? f : m, fa = (k, n) => Q.masRep(k.id, n);
RZ("prbanquete", 11, "brindis", (s, k, h) => di("A la mesa del palacio", "Te invitan a cenar en el palacio de " + s.n + ". Te sientan frente a " + rey(k) + ". Hay once cubiertos. Todos esperan a ver cuál tomas.", [
  p("El primero que alcances", "Es el del pescado. No hay pescado. Se oye una risita en la punta de la mesa.", [
    o("Seguir comiendo con ése", () => { fa(k, 6); suerte(4); return M(rey(k)) + " te mira. Toma el mismo cubierto. En un segundo, treinta nobles comen la sopa con tenedor de pescado."; }),
    o("Preguntar para qué son los otros diez", () => { fa(k, 5); return "“Nadie lo sabe”, confiesa " + rey(k) + ", en voz baja. “Yo uso siempre el tercero.” Desde ahí conversan como personas."; })]),
  p("Esperar a que empiece quien reina", "Espera también. Espera toda la mesa. La sopa se enfría en un silencio elegantísimo.", [
    o("Decir “buen provecho”", () => { fa(k, 7); return "Se oye un suspiro de alivio de treinta pechos. Nadie se atrevía. “Que venga siempre”, dice " + rey(k) + "."; }),
    o("Aguantar", () => { fa(k, h(1) < .5 ? 9 : -2); return h(1) < .5 ? "Pasan diez minutos. A " + rey(k) + " se le escapa la risa. “Por fin alguien con paciencia”, dice. La sopa está helada y le da lo mismo." : "Pasan veinte minutos. Se duerme un conde. Queda la sensación de que era tu culpa."; })]),
  p("Comer con las manos", "Un murmullo recorre la mesa. Una marquesa se abanica. " + M(rey(k)) + " deja la copa.", [
    o("Ofrecerle un pedazo de pan", () => { fa(k, h(2) < .6 ? 11 : -4); return h(2) < .6 ? "Lo toma. Con la mano. Lo moja en la salsa. Cierra los ojos. “No hacía esto desde los siete años”, dice." : "Lo mira como si fuera un ratón. Un criado se lleva el pan, el plato y casi tu mano."; }, "Es un atrevimiento"),
    o("Decir que así se come en tu tierra", () => { fa(k, 4); SO(s, 1); return "“¿Dónde queda?” Dices el nombre. Un cronista levanta la vista: ese reino está en sus libros, muy al principio."; })])]));
RZ("prministro", 10, "sombra", (s, k, h) => { const n = g_(30), cul = h(1) < .5; return di("Un ministro nervioso", "En un pasillo del palacio de " + s.n + " un ministro te aprieta un papel en la mano. “Guárdelo”, dice. “No lo lea.” Vienen pasos.", [
  p("Guardarlo", "Es la guardia. Revisan al ministro. No encuentran nada. Él te mira con los ojos como huevos.", [
    o("Devolvérselo después", () => { OR(g_(18)); return "Te besa las manos y te da " + g_(18) + ". No lo leíste. Lo sabes porque llevas una semana inventando qué decía."; }, "Ganas " + g_(18)),
    p("Leerlo a solas", cul ? "Son cuentas. Falta oro del tesoro, y está anotado quién lo tomó: él." : "Es un poema. Está dedicado a " + rey(k) + ". Rima muy mal.", [
      o("Entregárselo a " + rey(k), () => { fa(k, cul ? 14 : 6); if (cul) fv(k, 1); return cul ? "Lee. Cierra los ojos. “Era mi maestro”, dice. Te lo agradece sin mirarte." : "Lee. Se pone " + ge(k, "rojo", "roja") + ". Lo dobla con mucho cuidado. En la cena siguiente el ministro se sienta más cerca."; }),
      o(cul ? "Pedirle " + n + " por el silencio" : "Corregirle las rimas y devolvérselo", () => { if (cul) { OR(n); fa(k, -3); return "Paga " + n + ". Paga demasiado rápido. Los dos bajan la vista cuando se cruzan, y ahora se cruzan siempre."; } fa(k, 4); suerte(9); return "“¿‘Corona’ con ‘persona’?”, dice, emocionado. En primavera hay boda en el palacio."; }, cul ? "Ganas " + n + ", y es sucio" : "")])]),
  p("Entregarlo a la guardia en el momento", "El capitán lo lee. Se pone " + (cul ? "pálido" : "rojo") + ". “¿Usted sabe qué es esto?”, pregunta.", [
    o("“No, y no quiero saber”", () => { fa(k, 7); return "“Mejor”, dice. Te acompaña a la puerta con una amabilidad enorme. El ministro tiene, desde ese día, " + (cul ? "un sucesor." : "un club de lectores."); }),
    o("“Claro que sí”", () => { fa(k, h(2) < .5 ? 10 : -7); return h(2) < .5 ? "Asientes con misterio. Te toman por alguien importante. Te consultan cosas toda la tarde." : "Asientes con misterio. Te interrogan hasta la noche. Es muy difícil explicar algo que no sabes."; }, "Arriesgado")]),
  p("Comértelo", "Es un papel grande. Masticas. El ministro te mira con una mezcla de horror y gratitud.", [
    o("Pedir agua", () => { OR(g_(14)); suerte(4); return "Te traen vino. El ministro te manda " + g_(14) + " y una caja de papel de arroz, “por si se repite”."; }, "Ganas " + g_(14)),
    o("Decir que está sabroso", () => { fa(k, 3); return "Los guardias se miran. Al otro día, en " + s.n + ", hay nobles comiendo papel. Es la moda."; })])]); });
RZ("prregalo", 10, "aplauso", (s, k, h) => di("El cumpleaños del trono", "Hoy es el cumpleaños de quien reina en " + s.n + ". Todos llevan regalos. Hay una pila enorme de copas de oro. " + M(rey(k)) + " las mira como quien mira platos sucios.", [
  p("Regalar algo de tu carreta (1 de telas)", "Es una tela sencilla. La toca. Se la pone en los hombros. “¿No tiene escudo?”, pregunta.", [
    o("“No. Es solo abrigada”", () => { fa(k, 13); fv(k, 1); return "Se la deja puesta toda la fiesta. A la semana, dicen, todavía. Las copas las mandan a derretir."; }, "Contará como un favor"),
    o("Ofrecer bordárselo", () => { fa(k, 7); return "“Entonces ya no”, dice, y se la saca con pena. La cuelgan en un salón. Tiene un escudo precioso y nadie se abriga."; })], "", H_("telas", 1), () => X("telas", 1)),
  p("Regalar una historia", "Se hace un círculo. Los nobles se sientan en el suelo, cosa que no hacían desde chicos.", [
    o("Una de risa", () => { fa(k, 9); I(s, -4); return "La del ganso y el juez. " + M(rey(k)) + " se ríe con un ruido rarísimo, como de puerta. Nadie lo había oído nunca."; }),
    o("Una verdadera", () => { fa(k, 11); SO(s, 4); return "Cuentas la de quien fundó este palacio, y cómo tenía miedo a la oscuridad. “Eso no está en los libros”, dice. “No”, dices."; }, "Quizás demasiado verdadera")]),
  p("Preguntarle qué quiere", "Nadie se lo había preguntado. Mira la puerta. “Salir un rato”, dice.", [
    o("Sacarl" + ge(k, "o", "a") + " por la cocina", () => { fa(k, h(1) < .7 ? 16 : -5); if (h(1) < .7) fv(k, 1); return h(1) < .7 ? "Caminan por " + s.n + " con capuchas. Compra una manzana. No sabe cuánto cuesta. Paga con un botón de oro y le dan vuelto en manzanas." : "Los pillan en la cocina. Parece un secuestro durante una hora bastante larga."; }, "Si los pillan, será incómodo"),
    o("Abrir una ventana", () => { fa(k, 8); return "Entra el ruido de la calle. Se queda ahí, con los codos en el marco, toda la fiesta. “Cierren cuando me duerma”, pide."; })])]));
RZ("prconsejo", 9, "tambor", (s, k, h) => { const o2 = Q.vivosR().filter(x => x !== k)[0]; const n2 = o2 ? o2.n : "otro reino"; return di("Te piden opinión", "En " + s.n + ", " + rey(k) + " está delante de un mapa. Un general quiere atacar " + n2 + ". Un consejero quiere esperar. “Usted viaja”, te dice. “¿Qué se ve desde el camino?”", [
  p("Hablar de la gente", "“Tienen miedo de lo mismo que aquí”, dices. El general resopla. " + M(rey(k)) + " levanta una mano.", [
    o("Contar algo que viste", () => { fa(k, 7); if (o2) Q.setRel(k, o2, Q.rel(k, o2) + 14); return "Cuentas de un niño que saludaba a todas las carretas, sin mirar la bandera. Doblan el mapa. No se habla más por hoy."; }, "Los acercará un poco"),
    o("Proponer una carta", () => { fa(k, 5); if (o2) Q.setRel(k, o2, Q.rel(k, o2) + 20); return "La escriben entre los tres. Borran la palabra “exigimos” cuatro veces. La respuesta llega con un queso."; }, "Mejora la relación entre los dos")]),
  p("Hablar de los caminos", "“Hay barro hasta las rodillas”, dices. El general mira sus botas. Son nuevas.", [
    o("Exagerar el barro", () => { fa(k, 3); if (o2) Q.setRel(k, o2, Q.rel(k, o2) + 8); suerte(5); return "Mencionas un caballo que se hundió saludando. El ataque se posterga hasta el verano. En verano mencionas el polvo."; }, "Quizás no ataquen"),
    o("Decir la verdad completa", () => { fa(k, 10); return "Barro, puentes, distancias. Lo anotan todo. Te miran con mucho respeto. Te vas pensando en para qué lo van a usar."; }, "Quien reina lo valorará")]),
  p("Decir que no es asunto tuyo", "“De eso me quejo”, dice " + rey(k) + ". “No es asunto de nadie, y al final es mío.”", [
    o("Quedarte en silencio a su lado", () => { fa(k, 8); return "Miran el mapa los dos, un buen rato. “Es bonito, visto así”, dice. El general y el consejero salen en puntillas."; }),
    o("Venderle provisiones al ejército (" + g_(30) + " de ganancia)", () => { OR(g_(30)); if (o2) Q.setRel(k, o2, Q.rel(k, o2) - 10); return "Ganas " + g_(30) + ". El general te palmea la espalda. En el camino de salida, el mapa sigue sobre la mesa, con una taza encima de " + n2 + "."; }, "Ganas " + g_(30) + ", y la guerra se acerca")])]); });
RZ("princognito", 9, "misterio", (s, k, h) => di("Alguien con capucha", "En la taberna de " + s.n + " alguien con capucha pregunta demasiado: qué se come, qué se teme, cuánto cuesta el pan. Tiene las manos muy limpias y un anillo dado vuelta.", [
  p("Contestarle con franqueza", "Le dices que el pan está caro y que la gente baja la voz al nombrar el palacio. La capucha se queda quieta.", [
    o("Seguir", () => { fa(k, h(1) < .75 ? 9 : -6); I(s, h(1) < .75 ? -10 : 2); return h(1) < .75 ? "Paga la cuenta de todos. A la semana baja el pan. Nadie en " + s.n + " sabe por qué, salvo tú y un anillo." : "“Suficiente”, dice, y se va. A la mañana hay un guardia nuevo en la taberna, tomando apuntes."; }, "Puede cambiar algo"),
    o("Preguntarle qué come normalmente", () => { fa(k, 7); I(s, -4); return "“Lo que me ponen”, dice. Lo piensa. “Nunca elegí.” Le pides una sopa. Raspa el plato con pan, y se le cae la capucha. Nadie dice nada."; })]),
  p("Hacer como que sabes quién es", "Inclinas la cabeza, apenas. Se le tensa la espalda. “¿Tanto se nota?”, susurra.", [
    o("“El anillo”", () => { fa(k, 10); fv(k, 1); return "Se lo saca. Se mira el dedo, blanco donde estaba. “Guárdemelo hasta mañana”, dice. Baila hasta el alba. Te lo pide de vuelta con pena."; }, "Contará como un favor"),
    o("“Las manos”", () => { fa(k, 8); return "Las mira. Se levanta, va a la cocina y lava platos toda la noche. Rompe siete. Es, según el dueño, su mejor ayudante."; })]),
  p("Hacer como que no sabes", "“¿Y a usted cómo le va?”, le preguntas. Abre la boca. Se demora mucho.", [
    o("Escuchar", () => { fa(k, 9); suerte(9); return "Te cuenta, sin nombres, de una casa demasiado grande. Al final te da las gracias por la conversación, y la voz ya no le suena a corona."; }),
    o("Presentarl" + ge(k, "o", "a") + " a la mesa", () => { fa(k, 6); I(s, -8); return "Le enseñan a jugar a las cartas. Pierde todo. Un carpintero le presta dos monedas. Al otro día, en el palacio, buscan a un carpintero."; })])]));
Q.registrar(PS.REG); Object.assign(PS.H, { N, BZ, RZ, md, g3, rey, fv, ge, fa, M, pierdeAlgo });
if (typeof module !== "undefined") module.exports = PS;
})(typeof window !== "undefined" ? window : globalThis);
