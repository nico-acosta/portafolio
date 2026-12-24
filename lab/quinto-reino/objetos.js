/* Quinto Reino: los 80 objetos únicos. Cada uno existe una sola vez por mundo.
   id, nombre, valor, dibujo, historia, extra. Extra: cr (creencia que lo venera), ar (sirve de arma), pw (efecto mientras lo llevas a mano) y e (cómo se cuenta ese efecto).
   Dibujo en 16x16: color, "|" si va reflejado, forma (r rectángulo, o óvalo, l línea, p punto) y números. El borde se pone solo. */
(function (raiz) {
"use strict";
const SERIES = {
  osm: { n: "La herencia de Osmunda", c: "tesoro",    t: "Lo que se repartieron los cuatro reinos cuando murió la reina de todo esto." },
  mar: { n: "Oro del fondo",          c: "tesoro",    t: "Viajaba en barcos que nunca llegaron." },
  may: { n: "Reliquias mayores",      c: "reliquia",  t: "Una por cada creencia. Quien la comparte paga mucho más. A los demás les da un poco lo mismo." },
  men: { n: "Reliquias menores",      c: "reliquia",  t: "Las que cabían en un bolsillo y por eso sobrevivieron." },
  abr: { n: "Los inventos de Abril",  c: "artefacto", t: "Abril Sosa inventó durante 60 años. Nada hacía lo que ella esperaba, pero todo hacía algo." },
  imp: { n: "Cosas que no deberían funcionar", c: "artefacto", t: "Nadie sabe quién las hizo. Quien dice saberlo, miente." },
  cua: { n: "Cuadros y esculturas",   c: "arte",      t: "Fueron un escándalo, después una moda y después un problema de humedad." },
  lib: { n: "Libros e instrumentos",  c: "arte",      t: "Para leer, para tocar y para tener miedo de prestar." },
  bes: { n: "El gabinete de las bestias", c: "rareza", t: "Pedazos de animales que la gente seria dice que no existen." },
  cie: { n: "Del cielo y de la tierra", c: "rareza",  t: "Cosas que nadie hizo. Aparecieron." }
};
const O = {
osm: [
  ["corona", "Corona de Osmunda III", 900, "a|r3,7,5,5 y|r3,4,1,4 y|r6,5,1,3 yr7,3,2,5 rr7,9,2,2 b|p4,9 A|r3,11,5,1", "Le quedaba grande. Decía que era para que nadie notara cuándo bajaba la cabeza.", { pw: { fama: 1 }, e: "Todos los reinos te aprecian un poco más cada mes" }],
  ["cetro", "Cetro partido", 420, "ml5,13,10,4 al6,13,11,4 yo9,1,5,5 rr11,3,2,2 np8,8 np9,9", "Lo rompió ella misma sobre una mesa, para terminar una guerra. Funcionó tres años."],
  ["sello", "Sello real", 380, "m|r6,2,2,5 ar4,7,8,2 Ar4,9,8,2 rr4,11,8,2", "Con él se podía firmar cualquier cosa. Por eso lo buscan los que quieren firmar cualquier cosa.", { pw: { vende: .03 }, e: "Vendes un 3% más caro" }],
  ["anillo", "Anillo de la paz corta", 340, "ao4,6,8,8 .o6,8,4,4 co6,2,4,5 wp7,3", "Selló una paz que duró una tarde. Fue una tarde muy bonita."],
  ["espejo", "Espejo que no la favorecía", 300, "ao4,1,8,9 co5,2,6,7 wl6,5,8,3 Ar7,10,2,4", "Mandó a pintar encima una cara más joven. La pintura se cayó antes que ella."],
  ["copa", "Copa del último brindis", 480, "a|r4,2,4,3 a|r5,5,3,2 rr5,3,6,1 Ar7,7,2,4 ar5,11,6,2", "Dentro queda una mancha oscura. Tres expertos dicen que es vino. El cuarto no quiso opinar."],
  ["espadaO", "Espada que nunca usó", 560, "hl7,1,7,10 wl8,1,8,10 a|r5,10,3,1 mr7,11,2,3 rp7,14 rp8,14", "La llevó 31 años y jamás la sacó. En su funeral descubrieron que era de madera, muy bien pintada.", { ar: 1 }],
  ["testamento", "Testamento de Osmunda", 700, "Wr4,2,8,11 W|r3,2,2,2 W|r3,12,2,2 Ml5,5,10,5 Ml5,7,10,7 Ml5,9,8,9 ro9,9,4,4", "Dice a quién le tocaba todo. Los cuatro reinos coinciden en una sola cosa: es falso."]
],
mar: [
  ["cofre", "Cofre de la Gaviota Ciega", 520, "mr2,6,12,7 mo2,3,12,7 ar2,7,12,1 ar7,6,2,4 Mr2,11,12,1 a|r3,4,1,9", "El barco no llegó, pero el cofre sí. Flotó once años porque adentro solo había deudas."],
  ["ancla", "Ancla de oro", 640, "ao6,1,4,4 .o7,2,2,2 ar7,4,2,9 a|r5,6,3,1 a|l2,9,4,12 a|r4,12,4,1 y|p2,8", "El peor invento de la historia de la navegación. El más caro también."],
  ["brujula", "Brújula del capitán terco", 410, "ao2,2,12,12 wo4,4,8,8 rl8,5,8,8 bl7,8,7,10 np7,7", "No apunta al norte. Apunta a donde el capitán quería ir.", { pw: { pista: 1 }, e: "Cada mes te acerca a algún objeto escondido" }],
  ["perla", "Perla del tamaño de un huevo", 750, "Wo4,3,8,10 wo5,4,6,8 pp6,6 wr6,5,2,2 G|r3,12,5,2", "Un buzo la encontró y la soltó del susto. Volvió a bajar. Ese segundo viaje no lo cuenta."],
  ["mascaron", "Mascarón que mira atrás", 360, "mr6,2,4,5 mo5,1,6,6 W|p6,4 mr5,7,6,4 ml4,11,9,14 ml5,11,10,14 ol5,1,10,1", "La esculpieron mirando a popa. Los marineros decían que se despedía de alguien."],
  ["doblones", "Los nueve doblones", 390, "ao2,9,6,4 ao8,9,6,4 yo5,6,6,4 ao2,7,6,3 yo8,7,6,3 yo5,3,6,4", "Eran diez. La historia entera trata del que falta."],
  ["farolB", "Farol del Dulce Error", 330, "a|r5,2,3,1 yr5,4,6,7 wr7,5,2,4 G|r4,3,1,9 Gr4,11,8,2 Gr4,3,8,1", "Alumbró el camino equivocado y descubrió una isla. Le dieron el nombre al barco, no a la isla."],
  ["collar", "Collar de la contrabandista", 580, "a|l3,3,3,7 a|l3,7,6,11 r|p3,5 r|p4,8 vr6,10,4,4 cp7,11", "Entre las cuentas hay una que se abre. Dentro cabía una llave, un mapa o un mensaje. Cabía."]
],
may: [
  ["brasa", "La brasa que no se apaga", 620, "Gr3,10,10,4 G|r2,9,2,2 oo4,4,8,8 yo6,6,4,5 rr5,10,6,1 yp7,2 op9,3", "Lleva 200 años encendida. Se puede sostener si uno no tiene nada que esconder. Casi nadie la sostiene.", { cr: "llama" }],
  ["semilla", "La primera semilla", 540, "mo4,4,8,10 Ml7,5,7,12 vl8,4,8,1 vr9,1,3,2 Wp6,7", "Nunca la plantaron por miedo a que no creciera. Discuten desde entonces si eso es fe o lo contrario.", { cr: "honda" }],
  ["parpado", "El párpado de piedra", 580, "go1,4,14,8 wo3,6,10,5 bo6,6,4,5 np7,8 np8,8 gr3,4,10,2", "Una vez por generación, alguien jura que pestañeó. Siempre es alguien que llevaba tres días sin dormir.", { cr: "ojo" }],
  ["balanza", "La balanza que nunca empata", 600, "ar7,2,2,11 a|r2,4,6,1 A|l2,5,2,8 a|r1,8,3,2 ar5,13,6,1", "Pesaron en ella una promesa y una moneda. Ganó la moneda, pero por muy poco.", { cr: "cuentas" }],
  ["asta", "El asta verde", 560, "V|l6,13,4,8 v|l4,8,2,3 v|l4,8,6,3 v|l3,5,1,5 M|r6,12,2,2 v|p5,10", "Es de hueso y en primavera echa hojas. Los que cortan leña cruzan la calle para no verla.", { cr: "cierva" }],
  ["frasco", "El frasco del séptimo viento", 570, "m|r6,1,2,2 c|r6,3,2,3 co3,5,10,9 wl5,9,9,8 wl6,11,10,10 wp6,7", "Tiene seis hermanos vacíos. Este todavía empuja el corcho por las noches.", { cr: "vientos", pw: { vel: .08 }, e: "Viajas un 8% más rápido" }],
  ["caracola", "La caracola de la primera ola", 590, "Wo2,4,11,9 po4,6,7,6 ro6,8,3,3 Wl12,10,14,13 wl4,5,8,4", "No suena como el mar. Suena como alguien que imita el mar, muy lejos, para que no tengas miedo.", { cr: "marea" }],
  ["filo", "El filo que perdonó", 640, "gl3,12,11,4 hl4,12,12,4 wl4,11,11,3 ml2,13,4,14 ar3,10,3,3 rp12,3", "Se detuvo solo, a un dedo de un cuello. Por eso es sagrado. El dueño del cuello vendía entradas.", { cr: "espada", ar: 1 }]
],
men: [
  ["ceniza", "Cajita de ceniza dulce", 210, "mr3,6,10,7 Mr3,9,10,1 gr4,4,8,3 wr6,3,3,2 ar7,9,2,2", "Es ceniza de un pan. El primero que se quemó y el primero que se compartió igual.", { cr: "llama" }],
  ["punado", "Puñado de tierra atado", 180, "Wo3,5,10,9 Mo5,6,6,4 rr6,4,4,2 rl9,3,12,1 rl6,3,4,1", "Cada peregrino saca un poco y pone un poco. Hace siglos que no es la misma tierra.", { cr: "honda" }],
  ["mordaza", "Mordaza del que juró callar", 220, "W|r2,6,6,4 Wr5,5,6,6 G|r1,7,2,2 gl5,8,10,8", "Cumplió 40 años de silencio. Su primera palabra después fue “auch”.", { cr: "ojo" }],
  ["moneda", "Moneda de la deuda perdonada", 260, "ao3,3,10,10 yo5,5,6,6 Al5,10,10,5 Al5,5,10,10", "Se la debían a un hombre que prefirió no cobrarla. Nadie supo nunca qué hacer con ese gesto.", { cr: "cuentas", pw: { compra: .03 }, e: "Compras un 3% más barato" }],
  ["huella", "Huella en musgo", 230, "Vo2,3,12,11 vo3,4,10,9 M|o4,5,4,7", "La pisada de una cierva que nadie vio. El musgo sigue creciendo alrededor, con respeto.", { cr: "cierva" }],
  ["cinta", "Cinta que siempre ondea", 200, "cl2,5,5,3 cl5,3,9,6 cl9,6,13,3 bl2,7,5,5 bl5,5,9,8 bl9,8,13,5 cl2,10,5,8 cl5,8,9,11", "También adentro. También en un cajón. Es muy difícil de guardar.", { cr: "vientos" }],
  ["vasija", "Vasija que no se llena", 250, "tr6,2,4,3 t|r5,1,2,1 to3,4,10,10 bl4,8,11,8 cl4,10,11,10", "No tiene hoyos. Le echaron el río entero una vez, por turnos, y pidieron perdón río abajo.", { cr: "marea" }],
  ["mella", "Punta con una mella", 240, "gr7,1,2,3 g|r6,4,2,5 h|p7,5 gr5,8,6,2 ml7,10,7,14 ml8,10,8,14 np10,8", "La mella es de cuando golpeó un pan añejo. En los sermones dicen que fue un escudo.", { cr: "espada", ar: 1 }]
],
abr: [
  ["reloj", "Reloj que atrasa si mientes", 450, "ao3,2,10,10 wo4,3,8,8 nl8,4,8,7 nl8,7,10,7 A|r4,12,2,2 rp8,2", "Abril lo usaba con sus proveedores. En las cenas familiares lo dejaba en otra pieza.", { pw: { vende: .04 }, e: "Vendes un 4% más caro" }],
  ["mosca", "Mosca de bronce", 380, "Ao5,5,6,8 oo6,4,4,3 c|o1,5,5,6 r|p6,4 Al4,13,5,11 Al11,13,10,11", "Vuela, escucha y vuelve. No sabe repetir lo que oyó, pero pone cara.", { pw: { rumor: 1 }, e: "Cada mes te trae un rumor" }],
  ["zapatos", "Zapatos que conocen el camino", 420, "mr2,8,5,4 mr2,5,3,4 mr9,8,5,4 mr9,5,3,4 Mr2,12,5,1 Mr9,12,5,1 y|p3,9", "Llegan antes que su dueño. Encontraron varios pares esperando en puertas cerradas.", { pw: { vel: .1, riesgo: 1.2 }, e: "Viajas un 10% más rápido, pero eligen atajos con más bandidos" }],
  ["paraguas", "Paraguas que llueve hacia adentro", 290, "bo2,2,12,9 .r2,8,12,4 b|r2,6,6,1 cr7,1,2,1 ml7,8,7,13 mp6,13 cp5,9 cp10,10", "Abril lo llamaba “regadera de viaje” para no admitir nada."],
  ["mano", "Mano que saluda", 340, "g|p5,3 gr5,4,1,5 gr7,2,1,7 gr9,3,1,6 gr11,5,1,4 gr5,8,7,4 Gr6,12,5,2 op8,9", "Saluda a todo el mundo, sobre todo a los guardias. Ellos contestan sin pensar.", { pw: { riesgo: .85 }, e: "Te asaltan un 15% menos" }],
  ["tostador", "Caja que hace ruido de lluvia", 260, "mr3,5,10,8 Mr3,9,10,1 c|p5,3 cp7,2 cp9,4 ar6,7,4,2", "La hizo para dormir. Los vecinos, para vengarse, le regalaron un gallo."],
  ["lentes", "Lentes para ver el precio", 520, "ao1,5,6,6 ao9,5,6,6 co2,6,4,4 co10,6,4,4 ar7,7,2,1 wp3,7 wp11,7", "Todo tiene un número flotando encima. Abril se miró en un espejo una sola vez.", { pw: { compra: .05 }, e: "Compras un 5% más barato" }],
  ["corazon", "Corazón de repuesto", 610, "r|o2,3,7,6 rr4,7,8,3 rr6,10,4,2 rr7,12,2,1 ar7,1,2,3 A|p5,6 yo6,6,4,3", "Late solo cuando alguien lo necesita. Está latiendo."]
],
imp: [
  ["llave", "Llave sin puerta", 470, "ao3,1,7,7 .o5,3,3,3 al7,7,7,13 al8,7,8,13 ar9,10,2,1 ar9,12,3,1", "Entra en todas las cerraduras y no abre ninguna. A veces, al girarla, se oye a alguien del otro lado.", { pw: { sig: .05 }, e: "Tus trabajos sucios salen mejor" }],
  ["dado", "Dado de siete caras", 350, "wr3,4,9,9 Wr3,11,9,2 rp5,6 rp9,6 rp7,8 rp5,10 rp9,10 wl4,3,12,3 Wr12,4,1,8", "Cuéntalas. Cuéntalas de nuevo.", { pw: { suerte: 1 }, e: "Todo te sale un poco mejor en el camino" }],
  ["sombra", "Sombra enrollada", 480, "nr3,5,10,6 Ur3,5,10,1 uo2,5,3,6 no3,6,1,4 rr7,5,1,6", "Pertenecía a un hombre alto. Él todavía camina por ahí, y la gente se incomoda sin saber por qué.", { pw: { sig: .04, fama: -1 }, e: "Tus trabajos sucios salen mejor, pero la gente desconfía" }],
  ["carta", "Carta que todavía no te escriben", 390, "wr2,4,12,8 Wl2,4,7,8 Wl13,4,8,8 ro6,7,4,4", "Tiene tu letra y una fecha que no ha llegado. No la abras. Todos la abren.", { pw: { rumor: 1 }, e: "Cada mes te adelanta un rumor" }],
  ["cuchara", "Cuchara siempre tibia", 270, "go5,1,6,6 ho6,2,4,4 gl7,6,7,13 gl8,6,8,13", "Alguien acaba de usarla. Eso lleva pasando ciento diez años."],
  ["silbato", "Silbato que solo oyen los perros malos", 310, "ar3,6,8,3 ao2,6,6,6 .o4,8,2,2 yr10,6,3,2 rl11,8,13,12", "Con los perros buenos no pasa nada. Es una buena manera de averiguarlo.", { pw: { comb: .1 }, e: "Tu gente pelea un 10% mejor" }],
  ["piedraC", "Piedra que pesa distinto cada día", 230, "Go2,4,12,9 go3,4,10,7 hl5,6,8,5 Gp9,9 Gp6,10", "Los martes casi flota. Los comerciantes honestos nunca la usaron en la balanza. Los otros no la soltaban."],
  ["botella", "Botella con un barco adentro que se mueve", 540, "co1,5,11,8 cr11,7,3,4 mr14,7,1,4 mr4,9,5,2 wr6,6,2,3 bl2,11,10,11", "La tripulación es diminuta y va atrasada. Si uno acerca la oreja, los oye discutir."]
],
cua: [
  ["retrato", "Retrato de nadie", 430, "ar2,1,12,14 Ur3,2,10,12 Wo5,3,6,7 nr4,10,8,4", "Un marco, un fondo y un espacio con forma de persona. Todos reconocen a alguien."],
  ["tormentaC", "Tormenta vista desde la cocina", 380, "mr1,2,14,12 Gr2,3,12,10 yl8,3,6,7 yl6,7,9,8 yl9,8,7,12 or2,11,4,2", "Lo mejor del cuadro es el olor a sopa. No se ve en ninguna parte y todos lo mencionan."],
  ["batalla", "La batalla que no ocurrió", 460, "ar1,2,14,12 cr2,3,12,5 vr2,8,12,5 r|r3,6,1,4 g|r5,7,1,3 wp7,5", "Dos ejércitos frente a frente, almorzando. El pintor fue acusado de mentiroso. Había estado ahí.", {}],
  ["busto", "Busto con la nariz de otro", 320, "Wo4,1,8,8 wo5,2,5,6 Wr6,8,4,2 W|r3,10,5,2 Gr5,12,6,2 pr8,5,3,1", "Cambiaron la nariz tres veces, según quién gobernara. Esta es la de un panadero."],
  ["caballoB", "Caballo de bronce cansado", 400, "Ar3,6,8,4 Ar10,3,3,4 A|r4,10,1,4 Ar10,10,1,4 Ap2,7 ol4,6,9,6 Ml10,2,9,5", "Todos los monumentos tienen caballos furiosos. Este mira al suelo. Es el único que la gente acaricia."],
  ["bailarina", "La bailarina de una pierna", 510, "po6,1,4,4 rr6,5,4,3 r|l5,8,3,9 rr4,8,8,2 pl7,10,7,14 pl9,5,13,2 pl6,5,2,3", "La otra pierna se la llevó un rey como recuerdo. Baila igual. Baila mejor."],
  ["sieteP", "Siete puertas, siete tardes", 620, "mr1,3,14,10 or2,4,2,8 rr4,4,2,8 yr6,4,2,8 vr8,4,2,8 cr10,4,2,8 ur12,4,2,8", "La misma puerta pintada siete días seguidos. En la última está abierta."],
  ["nino", "Niño que se aguanta la risa", 490, "ar2,1,12,14 vr3,2,10,12 po5,4,6,7 m|r5,3,3,2 n|p6,7 rl7,9,8,9 br4,11,8,3", "Nadie sabe de qué se ríe. Los guardias que lo cuidan terminan riéndose también. Los rotan cada mes."]
],
lib: [
  ["bestiario", "Bestiario con mordiscos", 360, "Mr3,2,10,12 mr4,2,9,11 Wr4,12,9,1 ao6,5,5,5 .p12,2 .p12,3 .p11,2 rp8,7", "Algo se comió la página de los lobos. Desde afuera hacia adentro, dice el librero. No, corrige: al revés."],
  ["recetas", "Recetario de la cocinera envenenada", 330, "Vr3,2,10,12 vr4,2,9,11 Wr4,12,9,1 rl6,5,10,5 rl6,7,10,7 up8,9", "Murió probando la receta 41. Las otras 40 son maravillosas, y hay quienes siguen en desacuerdo sobre la 41."],
  ["diario", "Diario de un verdugo amable", 410, "nr3,2,10,12 Rr4,2,9,11 Wr4,12,9,1 ml7,4,7,11 gr8,4,3,4 gp11,5 gp11,6", "Anotaba las últimas palabras de cada uno. Casi todas son sobre comida."],
  ["atlas", "Atlas de lugares que ya no están", 520, "mr1,3,14,10 W|r2,3,6,9 Ml7,3,7,12 v|o3,5,3,3 bl9,9,12,7 rp11,5", "Cada página es un pueblo borrado. Hay hojas en blanco al final, con los marcos ya dibujados.", { pw: { pista: 1 }, e: "Cada mes te acerca a algún objeto escondido" }],
  ["laud", "Laúd con una cuerda de más", 440, "mo3,7,9,8 oo4,8,7,6 no6,10,3,3 ml9,8,13,2 ml10,8,14,2 wl7,12,12,3", "La cuerda extra no suena. Los demás músicos la oyen igual y se equivocan."],
  ["campanaM", "Campana muda", 300, "A|r5,3,3,8 ar6,2,4,9 A|r3,10,5,2 yp7,5 Gr7,12,2,2", "Se quedó sin voz el día que tocó por una niña. El herrero la revisó. Está perfecta, dice. No quiere."],
  ["poemas", "Poemas de amor a una deuda", 280, "rr3,2,10,12 pr4,2,9,11 Wr4,12,9,1 r|o5,5,4,4 rr6,8,4,2", "Ciento dos poemas. La deuda, según consta en la última página, nunca le correspondió."],
  ["tambor", "Tambor de la retirada feliz", 350, "Wo2,2,12,5 rr2,5,12,7 ro2,9,12,5 al2,5,5,12 al5,12,8,5 al8,5,11,12 al11,12,13,6", "Lo tocó un chico que se confundió de señal. Dos ejércitos se fueron a casa a la vez."]
],
bes: [
  ["diente", "Diente de dragón", 680, "w|r5,2,3,3 W|r5,2,3,2 wr5,5,6,3 wr6,8,4,3 wr7,11,2,3 Wr10,5,1,3 ar5,1,6,2", "Se le cayó. No hubo pelea ni héroe. Los cinco héroes que dicen lo contrario no han podido ponerse de acuerdo.", { ar: 1 }],
  ["ojoC", "Ojo de coloso", 720, "Go1,2,14,12 oo3,4,10,8 yo5,5,6,6 nr7,5,2,6", "De noche refleja lugares que no están enfrente. Probablemente, donde está el otro ojo."],
  ["escama", "Escama de serpiente de río", 390, "to3,2,10,12 bo4,3,8,10 cl5,5,8,3 cl5,8,9,4 cl6,11,11,6", "Si se moja, crece. La familia que la usaba de techo tuvo que mudarse hacia arriba."],
  ["pluma", "Pluma de un pájaro sin nombre", 310, "ul3,13,12,3 uo6,2,7,7 cl7,8,12,3 po8,3,4,3 Wl3,13,5,11", "Cambia de color cuando alguien le pone nombre al pájaro. Todos se equivocan."],
  ["huevo", "Huevo que late", 830, "Wo3,2,10,12 wo4,3,7,9 rp6,6 rp9,8 rp7,10 op8,5", "Hay dos opiniones sobre qué hacer con él. La primera es huir."],
  ["cuerno", "Cuerno del ciervo de musgo", 450, "vl4,13,6,8 Vl5,13,7,8 vl6,8,3,5 vl6,8,10,4 vl10,4,8,1 vl10,4,13,3 yp8,1 pp13,2", "Donde lo apoyas, brota algo. No lo olvides sobre un documento importante."],
  ["langosta", "Langosta de ámbar", 280, "oo2,3,12,10 yo3,4,9,7 Mr5,7,6,2 Ml6,9,5,11 Ml9,9,10,11 Mp11,6", "La última de una nube que se comió tres reinos. Se ve satisfecha."],
  ["gato", "Bigote del gato que mira", 240, "or4,5,8,6 o|r4,3,2,3 n|p6,7 pp7,9 pp8,9 w|l1,8,4,9 w|l1,10,4,10", "Nadie vio nunca al gato. Todos se sintieron observados.", { pw: { riesgo: .9 }, e: "Te asaltan un 10% menos" }]
],
cie: [
  ["meteoro", "Piedra que cayó el día de la boda", 510, "Go3,5,10,9 go4,6,7,6 op6,8 op9,10 yp8,7 ol10,4,13,1 yl9,4,11,1", "Atravesó el techo, la torta y el piso. Los novios lo tomaron como un sí."],
  ["hielo", "Hielo que no se derrite", 560, "cr3,3,10,10 wl4,4,8,4 wl4,5,4,8 bl12,6,12,12 bl6,12,12,12 rp8,8", "Adentro hay una flor. O la hubo siempre, o alguien fue muy paciente."],
  ["rayo", "Rayo hecho vidrio", 480, "cl9,1,5,6 cl10,1,6,6 wl5,6,9,7 cl9,7,5,13 cl10,7,6,13 yp5,14", "Cayó en la arena y se quedó. Si lo apoyas en la oreja, todavía está enojado.", { pw: { comb: .08 }, e: "Tu gente pelea un 8% mejor" }],
  ["raiz", "Raíz con cara de señor", 260, "mo4,3,8,8 n|p6,6 Mr6,8,4,1 mr6,10,1,4 mr9,10,2,3 vl7,3,5,1 vl8,3,11,1", "Se parece mucho a un juez que todos recuerdan. El juez pidió que la destruyeran. Eso subió el precio."],
  ["geoda", "Geoda con el cielo adentro", 590, "Go1,3,14,11 uo3,5,10,7 Uo5,6,6,5 wp6,7 wp9,8 wp7,10 cp11,8", "Las estrellas de adentro se mueven. Un astrónomo dice que van tres noches adelantadas.", { pw: { suerte: 1 }, e: "Todo te sale un poco mejor en el camino" }],
  ["fosil", "Pan fósil", 220, "Go2,4,12,8 go3,5,10,6 Gl5,6,6,9 Gl8,6,9,9 Wp11,7", "Demuestra que alguien horneaba mucho antes que nosotros, y que también se distraía."],
  ["nube", "Nube en un frasco", 500, "mr6,1,4,2 cr4,3,8,11 wo5,6,6,5 wo4,7,4,3 bp6,12 bp8,13 bp9,11", "Llueve a las cuatro. Se deprime si la guardas en un cajón."],
  ["oroM", "Pepita con forma de pregunta", 670, "ar5,2,6,2 ar10,3,2,4 ar7,6,4,2 ar7,8,2,2 yr6,2,3,1 ar7,11,2,2", "Salió así de la tierra. El minero que la encontró dejó el oficio y todavía no sabe contestar."]
]
};
const L = {}; for (const s in O) O[s].forEach(o => { L[o[0]] = Object.assign({ id: o[0], n: o[1], v: o[2], d: o[3], t: o[4], s, c: SERIES[s].c }, o[5] || {}); });
raiz.QN = { SERIES, L, IDS: Object.keys(L), CAT: { tesoro: "Tesoro", reliquia: "Reliquia", artefacto: "Artefacto", arte: "Arte", rareza: "Rareza" } };
if (typeof module !== "undefined") module.exports = raiz.QN;
})(typeof window !== "undefined" ? window : globalThis);
