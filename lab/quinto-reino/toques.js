/* Quinto Reino: toques (QTC). Cosas del mapa que no llevan burbuja y que, al tocarlas de cerca, dan una decisión: caravanas, rivales, puentes, cumbres, huertos…
   E[id] = { t: tipos, si, ver }. Cada cosa responde una sola vez (o.tc en lo que se mueve, P.tc para los lugares); después se ve su ficha de siempre.
   Entre una y otra pasan 2 días (P.tcD). Ver y nuevo() solo leen. No hay ninguna señal en pantalla: es para quien curiosea. */
(function (raiz) {
"use strict";
if (!raiz.QBU) require("./burbujas2.js");
const B = raiz.QBU, { Q, D, R, elige, lim, dist, T, OR, P_, g_, K, RP, I, ST, G, H_, X, vivos, cerca, F_, daC, demora, tarda, o, di, precios, otroP, sitio, suerte, C } = B.H, { rapido, animo } = B.H2, CO = raiz.QCO;
const E = {}, SO = B.SO, PU = i => Q.S.pueblos[i], bn = b => D.BIENES[b].n.toLowerCase(), W = Q.W, xy = q => ({ x: q % W, y: Math.floor(q / W) }), rel = (r, n) => { r.rel = lim((r.rel || 0) + n, -100, 100); }, corre = n => { if (Q.S.P.r) rapido(n); };
const t = (id, tipos, so, ver, si) => { E[id] = { t: tipos.split(" "), si, ver }; SO[id] = so; };
const nota = s => { precios(s); return "Anotas los precios de " + s.n + "."; };

/* ---------- los que pasan ---------- */
t("tcprecio", "caravana", "bolsa", a => { const s = PU(a.o), b = a.b, p = Math.round(D.BIENES[b].base * 4); return di("Dos carretas se cruzan", "Quien conduce viene de " + s.n + " y lleva " + bn(b) + " a " + PU(a.d).n + ". Los caballos se saludan antes que ustedes.", [
  o("Preguntar cómo están los precios", () => "“Caros los que quiero, baratos los que llevo”, dice. Después se pone serio y te los recita todos. " + nota(s), "Sabrás los precios de " + s.n),
  o("Comprarle 5 de " + bn(b) + " (" + p + ")", () => { OR(-p); a.q -= 5; return "Cierran el trato sin bajarse. " + G(b, 5) + " Nadie firmó nada, y es el negocio más limpio del mes."; }, "Más barato que lo normal", a.q < 8 ? "No le sobra" : Q.libre() < 5 ? "No te cabe" : P_(p)),
  o("Saludar con el sombrero", () => { suerte(5); return "Responde con el suyo. Debajo del sombrero lleva otro sombrero. No preguntas."; })]); });
t("tcrueda", "caravana", "martillo", a => di("La rueda canta", "Una rueda de esa carreta suena como un pato triste. Quien conduce mira hacia adelante, fingiendo que es normal.", [
  o("Engrasarla y calzarla (1 de madera)", () => { X("madera", 1); const n = g_(9); OR(n); RP(PU(a.o), 2); return "Queda muda. A la persona se le llenan los ojos: llevaba once días con ese pato. Te da " + n + " de oro y un abrazo raro."; }, "En " + PU(a.o).n + " se enterarán", H_("madera", 1)),
  o("Decirle que suena muy bien", () => { animo(2); return "“¿Verdad que sí?”, dice, y se le endereza la espalda. Tus escoltas esperan a que se aleje para reírse. Casi lo logran."; }),
  o("Seguir el ritmo con las palmas", () => { suerte(6); return "Cuac, palma, palma, cuac. Durante un rato es música de verdad. Después cada pato sigue su camino."; })]));
t("tcdormido", "caravana", "caballo", a => di("Nadie conduce", "La carreta avanza derecha y a buen paso. Quien conduce duerme con la boca abierta. El caballo te mira como diciendo: “lo tengo controlado”.", [
  o("Despertarle con cuidado", () => { RP(PU(a.d), 2); return "Abre un ojo. “¿Ya estamos en " + PU(a.d).n + "?” Todavía no. “Entonces ¿para qué?”, dice, y vuelve a lo suyo."; }),
  o("Darle 1 de trigo al caballo", () => { X("trigo", 1); CO.sube("caballo", 1); suerte(6); return "Lo mastica sin dejar de caminar, como quien almuerza en la oficina. Hace una pequeña inclinación. Con respeto."; }, "Se lo merece", H_("trigo", 1)),
  o("Dejarle una nota en el pecho", () => { animo(2); return "Pones: “Pasaste por el mejor paisaje de tu vida”. Es mentira, pero va a pensar en eso durante años."; })]));
t("tccambio", "caravana", "bolsa", a => di("Me sobra de esto", "“Llevo tanto " + bn(a.b) + " que ya sueño con eso”, dice quien conduce. “Cámbiame un poco por comida, te lo ruego.”", [
  o("Cambiarle 3 de comida", () => { daC(3); a.q -= Math.min(a.q, 3); return "Come antes de cerrar el trato, lo que le quita fuerza para negociar. " + G(a.b, 3); }, "Recibes 3 de " + bn(a.b), F_(3) || (a.q < 4 ? "Ya casi no le queda" : "")),
  o("Convidarle 1 de comida, sin cambio", () => { daC(1); RP(PU(a.o), 3); suerte(5); return "Busca la trampa por todos lados. No la hay. Se va mirando el pan como si fuera a hablar."; }, "", F_(1)),
  o("Contarle un sueño peor", () => "Le cuentas el del ganso contador. Se queda en silencio. “Está bien”, dice, “me quedo con el mío”.")]));
t("tcsaludo", "rival", "duda", r => { const s = PU(r.d) && !PU(r.d).ruina ? PU(r.d) : cerca(vivos(), r); return di(r.n, "Es tu competencia. Se miran las carretas de reojo, igual que se miran dos personas que fueron al baile con la misma ropa.", [
  o("Proponerle cambiar noticias", () => { rel(r, 6); return "Dice la verdad en casi todo. Lo sabes porque tú haces lo mismo. " + nota(s); }, "Sabrás los precios de " + s.n),
  o("Preguntarle por su familia", () => { rel(r, 10); return "Baja la guardia. Tiene una hermana que hace mermelada y un perro que le teme a la mermelada. Al irse, saluda distinto."; }, "Mejora el trato"),
  o("Taparle la vista a tu carga", () => { rel(r, -4); animo(2); return "Extiendes la lona con mucha elegancia. Ahora está seguro de que llevas algo increíble. Va a dormir mal."; }, "No le va a gustar")]); }, r => Math.abs(r.rel || 0) < 60);
t("tcapuesta", "rival", "bolsa", r => { const n = g_(10); return di("Cara o cruz", r.n + " lanza una moneda al aire y la atrapa, varias veces, para que la veas. “¿Diez segundos de emoción?”, pregunta.", [
  o("Apostar " + n, () => { if (R() < .5) { OR(n); r.oro = Math.max(0, r.oro - n); rel(r, 2); return "Cara. Te paga " + n + " mirando la moneda con rencor, como si fuera ella."; } OR(-n); r.oro += n; rel(r, 5); return "Cruz. Pierdes " + n + ". “La próxima traigo una con tres lados”, dice, de excelente humor."; }, "5 de cada 10 veces", P_(n)),
  o("Pedir ver la moneda", () => { rel(r, -3); return "Tiene dos caras. Las dos son la misma. “Es un recuerdo de familia”, explica, y la guarda muy rápido."; }),
  o("Decir que ya tienes emociones", () => { rel(r, 2); return "“¿Cuáles?”, pregunta, con interés de verdad. Lo piensas todo el camino."; })]); });
t("tcbarro", "rival", "tierra", r => di("Atascado hasta los ejes", r.n + " empuja su carreta en el barro. Lleva así un buen rato. Cuando te ve, empieza a empujar con más dignidad.", [
  o("Bajarte a empujar", () => { demora(1); rel(r, 18); return "Sale con un ruido larguísimo. Quedan los dos iguales, café de pies a cabeza. “Si alguien pregunta, fue al revés”, dice."; }, "Lo recordará" + (Q.S.P.r ? ". Te atrasa 1 día" : "")),
  o("Venderle 1 de madera a buen precio", () => { X("madera", 1); const n = g_(12); OR(n); r.oro = Math.max(0, r.oro - n); rel(r, -3); return "Una tabla por " + n + " de oro. La paga. La mira. Es, con toda justicia, la tabla más cara del reino."; }, "Ganas " + g_(12), H_("madera", 1)),
  o("Pasar despacio, saludando", () => { rel(r, -9); animo(3); return "Tan despacio que alcanzas a saludar dos veces. Tus escoltas lo van a contar en todas las posadas."; }, "No lo olvidará")]));
t("tccopia", "rival", "duda", r => di("Se te parece mucho", r.n + " pintó su carreta igual que la tuya. Hasta el rayón del costado está copiado, y ese te lo hiciste contra un árbol.", [
  o("Felicitarle por el rayón", () => { rel(r, 8); return "“Me tomó dos días”, confiesa. Se quedan un rato comparando. El tuyo tiene más vida."; }),
  o("Decirle que este año se usa el verde", () => { rel(r, -2); suerte(6); return "Asiente como si ya lo supiera. A las semanas aparece por los caminos una carreta verde rabioso, con un rayón."; }),
  o("Aprovechar la confusión", () => { const s = cerca(vivos(), r), n = g_(8); OR(n); rel(r, -7); return "En " + s.n + " alguien te paga " + n + " que le debía a " + r.n + ". Tú solo dijiste “buenas tardes”."; }, "Ganas algo, y se enterará")]));
t("tcpan", "refugiado", "triste", r => di("Gente con bultos", r.n + " personas dejaron " + PU(r.o).n + ". Nadie pide nada. Un niño mira tu carreta y después mira a su madre, que le dice que no con la cabeza.", [
  o("Bajar 5 de comida", () => { daC(5); const k = K(PU(r.d)); if (!k.yo) Q.masRep(k.id, 6); animo(4); return "Reparten sin apuro, primero los chicos. La madre se guarda un pedazo en el pañuelo. “Para mañana”, dice."; }, "En " + PU(r.d).n + " se sabrá", F_(5)),
  o("Llevar a los más cansados un trecho", () => { demora(1); RP(PU(r.d), 5); return "Suben dos abuelos y una gallina. Hablan de su calle, casa por casa. Al bajar te la sabes de memoria."; }, tarda(1)),
  o("Decirles cómo está el camino", () => { RP(PU(r.d), 1); return "Les dices dónde hay agua y dónde no conviene dormir. Lo repiten entre todos, en voz baja, hasta que se lo aprenden."; })]));
t("tcllave", "refugiado", "puerta", r => di("La llave", "Una niña camina con una llave enorme colgada al cuello. Es de su casa en " + PU(r.o).n + ". “Para cuando volvamos”, te explica.", [
  o("Hacerle una cajita (1 de madera)", () => { X("madera", 1); RP(PU(r.d), 3); suerte(10); return "La llave entra justa. La niña la cierra, la abre, la cierra. Ya no le pega en el pecho al caminar."; }, "", H_("madera", 1)),
  o("Preguntarle cómo era la casa", () => { animo(2); return "Tenía una ventana, un gato y un escalón que sonaba. “El tercero”, dice. Te muestra cómo sonaba. Lo hace igual, seguro."; }),
  o("Darle " + g_(5) + " a su familia", () => { OR(-g_(5)); RP(PU(r.d), 3); return "El padre los cuenta y te devuelve uno. “Con esto alcanza”, dice. Discuten un poco. Pierdes tú."; }, "", P_(g_(5)))]));
t("tcnombre", "colono", "aplauso", c => di("Falta el nombre", c.n + " personas de " + PU(c.o).n + " van a fundar un pueblo. Ya tienen semillas, herramientas y tres propuestas de nombre. Por el nombre casi se vuelven.", [
  o("Proponer que lo elija el más chico", () => { const k = K(PU(c.o)); if (!k.yo) Q.masRep(k.id, 3); return "El más chico tiene dos años. Dice “pato”. Hay un silencio largo. “Podría ser peor”, admite alguien."; }),
  o("Regalarles 2 de madera", () => { X("madera", 2); c.n += 1; suerte(9); RP(PU(c.o), 4); return "“La primera puerta va a ser con esto”, dicen. Una persona de tus escoltas se queda mirando el horizonte. Tienes que ir a buscarla."; }, "Empezarán mejor", H_("madera", 2)),
  o("Contarles qué no hacer", () => { animo(2); return "No construir junto al río, no confiar en el primer alcalde, no dejar las gallinas al último. Toman nota de lo de las gallinas."; })]));
t("tcgallina", "colono", "oveja", c => di("La última gallina", "En la última carreta viaja una sola gallina, en una jaula con cortinas. “Es la que pone”, explica quien la cuida. “Las otras opinan.”", [
  o("Darle 1 de trigo", () => { X("trigo", 1); suerte(9); return "Pone un huevo ahí mismo, mirándote a los ojos. Toda la caravana aplaude. Te lo regalan, envuelto en una bufanda."; }, "", H_("trigo", 1)),
  o("Escoltarlos un rato", () => { demora(1); RP(PU(c.o), 5); return "No pasa nada, que era la idea. Al despedirse, cada familia te da la mano. La gallina, una pata."; }, tarda(1)),
  o("Cerrar bien la cortina", () => "Se estaba colando el viento. Desde adentro se oye un “coc” breve. Es de gratitud, o de crítica.")]));
const amigo = e => { const m = Q.miReino(), k = Q.S.reinos[e.k]; return !(m && k !== m && m.guerra[e.k]) && !e.sitio; };
t("tcsoldado", "ejercito", "tambor", e => { const n = Math.round(D.BIENES.pan.base * 1.7 * 5); return di("Botas y polvo", "Los soldados de " + Q.S.reinos[e.k].n + " pasan a tu lado. Nadie canta. Alguien mira tu carreta con hambre y después mira a su capitana, para ver si ella también.", [
  o("Venderles 5 de pan (" + n + ")", () => { X("pan", 5); OR(n); e.com += 1; return "La capitana paga sin regatear, que es mala señal para ella y buena para ti. El pan no llega a la tercera fila."; }, "Pagan más que un pueblo", H_("pan", 5)),
  o("Regalar 3 de comida a los de atrás", () => { daC(3); const k = Q.S.reinos[e.k]; if (!k.yo) Q.masRep(k.id, 5); return "Los de atrás siempre comen polvo. Hoy no. Una muchacha se guarda la mitad en el casco."; }, "Lo recordarán", F_(3)),
  o("Hacerte a un lado", () => e.vuelve ? "Pasan de vuelta a casa. Caminan más rápido que cuando iban. Todos los que vuelven caminan así." : "Pasan uno por uno. Sin querer, los cuentas. Después intentas olvidar el número.")]); }, amigo);
t("tcbota", "ejercito", "triste", e => di("Un pie descalzo", "Un soldado marcha con una bota sí y una bota no. Lleva la que falta en la mano, abierta por abajo como una boca.", [
  o("Coserla (1 de telas)", () => { X("telas", 1); const k = Q.S.reinos[e.k]; if (!k.yo) Q.masRep(k.id, 4); e.eq = Math.min(1, e.eq + .01); return "Pega dos saltos para probarla. “Ahora sí puedo salir corriendo”, dice. El de al lado asiente: buena idea."; }, "", H_("telas", 1)),
  o("Cambiarle las botas por las tuyas", () => { demora(1); suerte(16); return "Le quedan perfectas. A ti la suya te habla todo el camino. En el próximo pueblo consigues otras, y las ampollas te las regalan."; }, tarda(1)),
  o("Enseñarle a rellenarla con pasto", () => { suerte(5); return "Funciona bastante bien. Cuando se aleja, la mitad del batallón está arrancando pasto."; })]), amigo);
t("tctambor", "ejercito", "tambor", e => di("El que lleva el ritmo", "La tamborilera del ejército va medio paso atrasada. Por eso todos marchan como si el suelo quemara.", [
  o("Marcarle el ritmo con la mano", () => { const k = Q.S.reinos[e.k]; if (!k.yo) Q.masRep(k.id, 3); return "Uno, dos. Lo agarra. De golpe son un ejército. Te arrepientes un poco."; }, "Quedarán agradecidos"),
  o("Aplaudir a destiempo", () => { animo(4); return "Tres filas chocan entre sí. La tamborilera se ríe tanto que se le cae un palillo. Fue la mejor batalla del año."; }),
  o("Preguntarle si le gusta", () => "“Prefiero el laúd”, dice, “pero no se oye en las guerras”. Sigue tocando. Ahora suena un poco a laúd.")]), amigo);

/* ---------- puentes, ruinas y diques ---------- */
t("tcmonedas", "puente", "agua", (c, s) => di("Desde el puente", "El agua pasa por debajo sin mirarte. En el fondo brillan monedas. Alguien, en algún momento, quiso muchas cosas aquí.", [
  o("Tirar una moneda", () => { OR(-1); suerte(14); return "Pides algo. Cae justo encima de otra. Ese día no pasa nada malo, lo que quizás era el deseo."; }, "Da suerte en el camino", P_(1)),
  o("Bajar a sacar unas cuantas", () => { const n = g_(12); OR(n); RP(s, -2); return "Sacas " + n + ". Una mujer de " + s.n + " te mira desde la orilla. “Una era mía”, dice. “Pedí que volviera.”"; }, "Ganas " + g_(12) + ", y alguien puede verte"),
  o("Escupir y contar", () => "Uno, dos, tres. Tres segundos de altura. No sirve para nada, y lo vas a hacer en todos los puentes que quedan.")]));
t("tctallado", "puente", "hacha", (c, s) => di("Nombres en la baranda", "La baranda está llena de nombres. Los más viejos ya casi son lisos. Queda un espacio, justo del tamaño de uno.", [
  o("Tallar el tuyo", () => { suerte(8); return "Queda torcido. Dentro de cien años alguien va a pasar el dedo por encima y va a pensar: qué letra."; }),
  o("Repasar uno que se está borrando", () => { RP(s, 2); suerte(8); return "“Inés y Bruno”. O “Inés y Bueno”. Eliges la primera. Una pareja muy vieja, al otro lado, deja de caminar."; }),
  o("Reforzar la baranda (2 de madera)", () => { X("madera", 2); RP(s, 5); return "Clavas las tablas por fuera, para no tapar ningún nombre. En " + s.n + " lo comentan durante semanas."; }, "En " + s.n + " lo agradecerán", H_("madera", 2))]));
t("tcanzuelo", "puente", "agua", (c, s) => di("Pesca sin anzuelo", "Un hombre pesca desde el puente. Tiene caña, hilo y paciencia. Anzuelo, no. “Así no me interrumpen”, explica.", [
  o("Sentarte al lado", () => { demora(1); suerte(16); animo(3); return "Pasan horas. No pica nada y es maravilloso. Al anochecer recoge el hilo. “Buen día”, dice, y tiene razón."; }, tarda(1)),
  o("Regalarle un anzuelo", () => { return "Lo mira como se mira la carta de un cobrador. Pesca de inmediato. Se enoja. " + G("pescado", 2) + " “Llévatelos”, dice, “y el anzuelo también”."; }, "No es lo que quiere"),
  o("Preguntar de qué se esconde", () => { RP(s, 1); return "“Hoy viene mi cuñado.” Le prometes no haberlo visto. Más adelante te cruzas con el cuñado. No lo has visto."; })]));
t("tcpuerta", "ruina", "puerta", c => { const s = PU(c.s); return di("Una puerta en pie", "De " + s.n + " queda poco. Una puerta sigue de pie, sin pared. Alguien le dejó flores. Están frescas.", [
  o("Golpear antes de pasar", () => { suerte(12); return "Esperas un momento, por educación. Después entras a donde ya no hay nada. Se siente como una visita."; }),
  o("Buscar entre las piedras", () => { const n = g_(10); OR(n); return "Encuentras " + n + " de oro, una cuchara y un zapato de baile. Te llevas el oro. La cuchara la dejas sobre una mesa que no está."; }, "Puede haber algo"),
  o("Esperar a quien trae las flores", () => { demora(1); animo(3); return "Es una anciana. Venía a cambiar el agua. “Yo vivía al frente”, dice, y mira al frente un buen rato."; }, tarda(1))]); });
t("tcbronce", "ruina", "campana", c => { const s = PU(c.s), v = cerca(vivos().filter(x => x !== s), s); return di("Algo de bronce", "Entre el pasto de lo que fue " + s.n + " asoma un borde de bronce. Es la campana del pueblo. Está entera.", [
  o("Hacerla sonar una vez", () => { suerte(14); return "Suena honda y larga. Salen volando todos los pájaros. En " + v.n + ", una persona deja de amasar y levanta la cabeza."; }),
  o("Llevarla hasta " + v.n, () => { demora(1); RP(v, 7); I(v, -3); return "Pesa como un pueblo. La cuelgan esa misma tarde. Los que venían de " + s.n + " la reconocen antes de verla."; }, "Allá vive gente de aquí" + (Q.S.P.r ? ". Te atrasa 1 día" : "")),
  o("Taparla con tierra", () => "La cubres bien y dejas una piedra encima. Hay cosas que están mejor esperando.")]); });
t("tcdique", "dique", "castor", (c, s) => di("Una obra muy seria", "El dique cruje, gotea y aguanta. Dos castores revisan una rama, discuten y la cambian de lugar. Está igual que antes, pero ahora están conformes.", [
  o("Dejarles 2 de madera", () => { X("madera", 2); CO.sube("castor", 2); s.peces = Math.min(1.5, (s.peces || 1) + .06); return "La reciben en fila. Uno la mide con los dientes. Habrá más peces en " + s.n + ", aunque allá nadie sabrá por qué."; }, "Más peces para " + s.n, H_("madera", 2)),
  o("Sacar unas ramas", () => { CO.sube("castor", -2); return "Te miran sin decir nada. Es una mirada muy parecida a la de una abuela. " + G("madera", 3); }, "Son 3 de madera, y no les gustará"),
  o("Opinar sobre la obra", () => { animo(2); return "Dices que le falta apoyo a la izquierda. Se miran. Le ponen apoyo a la izquierda. Te vas antes de que pregunten algo más."; })]));

/* ---------- el terreno ---------- */
t("tcvista", "cumbre", "misterio", (c, s) => { const p = otroP(s), x = sitio(c, 40); return di("Desde arriba", "Desde aquí el mundo parece un mantel. Se ven los caminos, el humo y las nubes por el lado que nadie les conoce.", [
  o("Mirar con calma", () => { suerte(6); return x ? "Entre dos lomas hay algo que no debería estar ahí: " + x + "." : "Encuentras tu propio camino, todo entero. Desde arriba parece que siempre supiste a dónde ibas."; }, "Quizás veas algo"),
  o("Estudiar el mercado de " + p.n, () => "Se ven las carretas que entran y las que salen. Con eso, y algo de oficio, te alcanza. " + nota(p), "Sabrás sus precios"),
  o("Hacer señas a alguien muy lejos", () => { animo(2); return "Un puntito levanta un brazo. No sabes quién es. Nunca lo sabrás. Es de las mejores conversaciones del año."; })]); });
t("tceco", "cumbre", "hojas", (c, s) => di("El eco", "Gritas “¡hola!”. El cerro contesta “¡hola!”. Gritas “¿quién eres?”. El cerro lo piensa un poco más de lo normal.", [
  o("Gritar el precio del trigo", () => { const n = g_(6); OR(n); return "“¡Es muy caro!”, contesta el cerro. Era un campesino al otro lado. Terminan cerrando un trato a gritos: ganas " + n + "."; }, "Nunca se sabe"),
  o("Contarle un secreto", () => { suerte(9); return "Lo dices bajito, para que no lo repita. Lo repite bajito."; }),
  o("Cantarle algo", () => { animo(4); return "Tus escoltas hacen la primera voz, el cerro la segunda. Entra tarde, pero con sentimiento."; })]));
t("tccabra", "cumbre", "oveja", (c, s) => di("La dueña del sendero", "Una cabra ocupa el único paso. Detrás de ella hay un precipicio. Delante de ella estás tú. Se la ve muy tranquila con las dos cosas.", [
  o("Ofrecerle 1 de comida", () => { daC(1); corre(1); return "Come, se da vuelta y camina. La sigues por un atajo que no está en ningún mapa y que casi tampoco está."; }, Q.S.P.r ? "Quizás te muestre un atajo" : "", F_(1)),
  o("Negociar", () => { suerte(7); return "Le explicas tu punto de vista. Ella te explica el suyo con la frente. Llegan a un acuerdo: pasas por debajo."; }),
  o("Sentarte a esperar", () => { demora(1); return "Se sienta también. Amanece. Cuando por fin se va, te da la impresión de que esperaba que tú te fueras primero."; }, tarda(1))]));
t("tchueco", "bosque", "hojas", (c, s) => di("Un árbol hueco", "En el hueco de un roble hay una taza, una vela y un papel: “Deja algo, llévate algo”. La letra es muy cuidadosa.", [
  o("Dejar 1 de comida y sacar algo", () => { daC(1); const r = R(); if (r < .35) return "Hay un rollo de tela envuelto con una cinta. " + G("telas", 1); if (r < .6) return "Hay un frasco con una etiqueta: “para la tos y para lo otro”. " + G("medicina", 1); suerte(18); return "Hay una piedra con un agujero en el medio. Miras por el agujero. Se ve lo mismo, pero te gusta más."; }, "Es una sorpresa", F_(1)),
  o("Encender la vela", () => { suerte(8); return "La luz queda temblando dentro del árbol. Desde lejos parece que el bosque tuviera una ventana."; }),
  o("Dejar una carta", () => { animo(2); return "Escribes tres líneas para nadie. Meses después sabrás que alguien contestó, porque la taza está cambiada de lugar."; })]));
t("tcsetas", "bosque", "tierra", (c, s) => di("Un círculo de setas", "Hay un círculo perfecto de setas. Son rojas, son lindas, y esas dos cosas juntas no siempre son buena noticia.", [
  o("Juntar las que conoces", () => { if (R() < .75) return "Dejas las rojas y sacas las feas, que son las buenas. En la próxima parada las cambias por harina. " + G("pan", 3); demora(1); return "Una no la conocías tan bien. Pasas un día entero hablando con una piedra. Era simpática."; }, "8 de cada 10 veces sale bien"),
  o("Pisar solo por fuera", () => { suerte(10); return "Rodeas el círculo entero en puntas de pie. Nadie te vio. Igual saludas."; }),
  o("Preguntarle a tu caballo", () => (C().cab || "Tu caballo") + " las huele, estornuda y se va. No hay más preguntas.")]));
t("tccolumpio", "bosque", "aplauso", (c, s) => di("Un columpio en medio de nada", "De una rama altísima cuelga un columpio. No hay casas cerca. No hay huellas. Se mueve un poco.", [
  o("Subirte", () => { animo(4); suerte(8); return "Tienes la edad que tienes. No importa. En lo más alto se ve " + s.n + " por encima de los árboles."; }),
  o("Cambiarle la cuerda (1 de telas)", () => { X("telas", 1); RP(s, 4); return "La vieja estaba por cortarse. Lo pruebas cuatro veces, por seguridad. La quinta fue por gusto."; }, "Alguien de " + s.n + " lo usa", H_("telas", 1)),
  o("Empujarlo una vez e irte", () => "Va y viene solo a tu espalda. Tarda muchísimo en quedarse quieto.")]));
t("tcbarquito", "rio", "agua", (c, s) => di("Un barco de papel", "Por la corriente baja un barco de papel. Lleva una flor de pasajera y algo escrito en el casco.", [
  o("Leerlo y devolverlo al agua", () => { suerte(9); return "Dice: “Si lo encuentras, estoy bien”. Lo sueltas donde el río corre más. Te quedas hasta que da la vuelta."; }),
  o("Hacer otro que lo acompañe", () => { animo(3); return "El tuyo se hunde un poco de un lado, pero lo alcanza. Se van los dos, chocando de vez en cuando."; }),
  o("Buscar a quien lo mandó", () => { demora(1); RP(s, 4); return "Es un niño, río arriba. Lleva veinte. “¿Llegó alguno?”, pregunta. Le dices que uno. Con eso le basta para hacer veinte más."; }, tarda(1))]));
t("tcarenas", "rio", "bolsa", (c, s) => di("Algo brilla en el agua", "Entre la arena del río hay puntitos que brillan. Podría ser oro. Podría ser mica. Podría ser un pez muy vanidoso.", [
  o("Colar arena toda la tarde", () => { demora(1); if (R() < .55) { const n = g_(20); OR(n); return "Es oro. Poquito, pero testarudo. Juntas lo que vale " + n + " y una espalda nueva, que no pediste."; } return "Era el pez. Tenía razón en ser vanidoso."; }, "Cerca de la mitad de las veces hay oro" + (Q.S.P.r ? ". Te atrasa 1 día" : "")),
  o("Llenar los barriles", () => { suerte(9); return "El agua está tan fría que duele y tan limpia que da pena tomársela. Todos se la toman igual."; }),
  o("Lanzar una piedra plana", () => { const n = 3 + Math.floor(R() * 5); return "Salta " + n + " veces. Tus escoltas dicen que fueron " + (n - 1) + ". Se abre una discusión que dura hasta la noche."; })]));
t("tcsiega", "trigo", "hojas", (c, s) => di("Entre el trigo", "Una mujer de " + s.n + " mira su campo con las manos en la cintura. “Está listo”, dice. “La que no está lista soy yo.”", [
  o("Ayudarle una tarde", () => { demora(1); RP(s, 5); return "Terminas con paja hasta en las ideas. " + G("trigo", 4) + " Te enseña un truco para afilar que ya no vas a olvidar."; }, tarda(1)),
  o("Prestarle un escolta", () => { RP(s, 3); animo(2); return "Vuelve al rato, colorado y contento, con un pan bajo cada brazo. " + G("pan", 2); }, "", Q.S.P.esc < 1 ? "No llevas escoltas" : ""),
  o("Decirle que se ve hermoso", () => "“Desde ahí, sí”, contesta. Te hace un lugar a su lado, y desde ahí también.")]), c => Q.estacion() !== 3);
t("tcfigura", "trigo", "misterio", (c, s) => di("Una figura en el trigo", "Alguien aplastó el trigo formando un dibujo enorme. Desde el suelo no se entiende. En " + s.n + " ya hay cuatro teorías.", [
  o("Subirte a la carreta a mirar", () => { suerte(8); return "Es una oveja. O una nube. O un señor de perfil. Le dices a la gente que es una oveja, y se van tranquilos."; }),
  o("Buscar a quien lo hizo", () => { RP(s, 2); return "Dos hermanos con las rodillas verdes. “Iba a ser un dragón”, dicen. Les guardas el secreto. Les das ideas para el cuello."; }),
  o("Agregar una quinta teoría", () => { animo(3); return "Dices que es un mapa. Al irte, medio pueblo está cavando donde iría la pata izquierda."; })]), c => Q.estacion() !== 3);
t("tchuellas", "seco", "hojas", (c, s) => di("Huellas", "En la arena hay huellas de una carreta. Las sigues un rato. Son tuyas.", [
  o("Dejar una marca, por si acaso", () => { corre(1); suerte(6); return "Clavas un palo con un trapo rojo. Media hora después ves un palo con un trapo rojo. Esta vez giras al otro lado."; }, "Para no dar vueltas"),
  o("Guiarte por el sol", () => { suerte(7); return "El sol está donde debe. Tú también, resulta. El que estaba mal era el camino."; }),
  o("Buscar sombra y pensar", () => { animo(2); return "La única sombra es la de la carreta. Caben todos, si nadie respira al mismo tiempo."; })]));
t("tcseco", "seco", "piedra", (c, s) => di("Un pozo seco", "Un pozo sin agua, con el balde puesto. Alguien lo sigue cuidando: la cuerda es nueva.", [
  o("Bajar a mirar", () => { if (R() < .5) { const n = g_(14); OR(n); return "En el fondo hay " + n + " de oro y una cama de hojas. Alguien ahorra aquí. Dejas un poco para que no se note tanto."; } suerte(8); return "Hay fresco, silencio y un sapo que te mira como un portero. Subes con las disculpas del caso."; }, "Se oye algo abajo"),
  o("Dejar 2 de comida en el balde", () => { daC(2); RP(s, 3); return "Lo bajas despacio. La cuerda se mueve sola antes de tocar el fondo. “Gracias”, dice el pozo."; }, "", F_(2)),
  o("Pedir un deseo igual", () => { suerte(6); return "La moneda tarda, y suena seco. Quizás los deseos también funcionan sin agua."; }, "", P_(1))]));
t("tcranas", "pantano", "agua", (c, s) => di("Ensayo general", "Cientos de ranas cantan a la vez. Cuando te acercas, se callan. Todas. Esperan algo de ti.", [
  o("Cantar tú", () => { animo(4); suerte(6); return "Tres versos. Silencio. Después, una sola rana, al fondo, dice “cro”. Es muy difícil saber si fue un aplauso."; }),
  o("Quedarte inmóvil", () => { suerte(12); return "Vuelven de a una. Primero las graves. Cierras los ojos y es exactamente como la lluvia."; }),
  o("Juntar plantas de la orilla", () => { if (R() < .5) return "Conoces una que baja la fiebre, y ahí está. " + G("medicina", 1); demora(1); return "Era la que da fiebre. Se parecen mucho. Descansas un día entero, por ciencia."; }, "La mitad de las veces sirven")]));
t("tcluces", "pantano", "misterio", (c, s) => di("Luces bajas", "Sobre el agua flotan luces chiquitas. Son luciérnagas. Tantas que se ve el camino sin farol.", [
  o("Viajar un rato con ellas", () => { corre(1); suerte(6); return "Te acompañan hasta que cambia el aire. Llegas más lejos de lo que pensabas y no te acuerdas de haber apurado el paso."; }),
  o("Apagar todos los faroles", () => { animo(4); return "Nadie habla. Uno de tus escoltas se saca el sombrero y se le llena de luces. Lo lleva así, quieto, como una sopa."; }),
  o("Atrapar una", () => "Brilla en tu mano, tibia, sin apuro. La sueltas. Todas las demás fingen que no estaban mirando.")]));
t("tcbrote", "quemado", "tierra", (c, s) => di("Entre lo que queda", "Aquí hubo árboles. En medio de los troncos hay un brote verde del tamaño de un dedo, muy convencido.", [
  o("Ponerle una cerca (1 de madera)", () => { X("madera", 1); s.lena = (s.lena || 0) + 1; RP(s, 3); suerte(8); return "Queda como el jardín más chico del mundo. En " + s.n + " alguien empieza a regarlo sin decirle a nadie."; }, "", H_("madera", 1)),
  o("Darle de tu agua", () => { suerte(12); return "Dos sorbos para él, uno para ti. Se ve igual que antes. Pero lo viste beber."; }),
  o("Juntar leña de los troncos", () => "Todavía sirve. Trabajas alrededor del brote con muchísimo cuidado. " + G("madera", 3), "Son 3 de madera")]));
t("tctrebol", "pasto", "hojas", (c, s) => di("Cuatro hojas", "Te agachas a amarrarte la bota y ahí está: un trébol de cuatro hojas. Al lado hay otro. Al lado, otro más.", [
  o("Guardar uno", () => { suerte(22); return "Lo pones entre las páginas del libro de cuentas, justo donde ibas perdiendo."; }, "Da suerte en el camino"),
  o("Vender unos cuantos en " + s.n, () => { const n = g_(9); OR(n); RP(s, -1); return "Se venden solos: " + n + " de oro. Después descubren que hay un campo entero y la suerte baja de precio."; }, "Ganas " + g_(9)),
  o("Dejarlos para otra persona", () => { animo(2); suerte(6); return "Pones una ramita para marcar el lugar. Alguien con una bota desamarrada va a tener un buen día."; })]));
t("tcsiesta", "pasto", "oveja", (c, s) => di("Un buen lugar", "El pasto está tibio, el viento viene bajito y no hay nadie. Es un lugar perfecto para no hacer nada.", [
  o("Dormir una siesta", () => { demora(1); suerte(18); animo(4); return "Duermes como si nadie te debiera dinero. Despiertas con una oveja en los pies. No es tuya. Tampoco se va."; }, tarda(1) || "Todos descansan"),
  o("Cinco minutos y nada más", () => { suerte(6); return "Son cuarenta. Tus escoltas juran que fueron cinco, con marcas de pasto en la cara."; }),
  o("Mirar las nubes", () => "Una parece un barco. Otra parece un barco hundiéndose. La tercera es, sin discusión, un pollo.")]));
t("tcherradura", "camino", "cascos", (c, s) => di("Una herradura", "En medio del camino hay una herradura. Está gastada de un solo lado. Quien la perdió anda chueco desde entonces.", [
  o("Clavarla en la carreta", () => { suerte(20); return "Con las puntas hacia arriba, para que no se caiga la suerte. Eso dicen. También dicen que hacia abajo."; }, "Da suerte en el camino"),
  o("Ponérsela a tu caballo", () => { const c = C(); c.brio = Math.max(c.brio || 0, Q.S.dia + 9); return "Le queda. " + (c.cab || "Tu caballo") + " da unos pasos y mira para atrás, como quien estrena zapatos."; }, "Viajas más rápido 9 días"),
  o("Preguntar por el dueño en " + s.n, () => { RP(s, 4); return "Es de una yegua que está en la plaza, en tres patas y muy ofendida. Te perdona apenas la ve."; })]));
t("tchito", "camino", "piedra", (c, s) => { const p = otroP(s); return di("Una piedra con distancias", "La piedra dice cuánto falta para " + s.n + " y para " + p.n + ". Alguien agregó abajo, a mano: “y para mi casa, nada”.", [
  o("Descansar apoyando la espalda", () => { suerte(8); return "Está tibia del sol. Se ve que es un lugar donde se apoya mucha gente: la piedra tiene forma de espalda."; }),
  o("Limpiarle el musgo", () => { RP(s, 3); return "Debajo del musgo hay otra línea: “gracias por limpiar”. Miras a todos lados."; }),
  o("Preguntar a quien pasa por " + p.n, () => "Viene de allá y habla como si le pagaran por palabra. " + nota(p), "Sabrás sus precios")]); });

/* ---------- lo que hay en los pueblos ---------- */
t("tchuerto", "huerto terraza vina", "tierra", (c, s) => di("Un huerto ajeno", "Hay hileras derechas, un balde y un letrero: “Se ve pero no se toca”. Un viejo te mira desde una silla. Tiene una rama en la mano.", [
  o("Pedir permiso para tocar", () => { RP(s, 2); return "“Nadie pregunta”, dice, y se emociona. Te muestra cada planta por su nombre. La lechuga se llama Matilde. " + G("trigo", 2); }),
  o("Regarle una hilera", () => { RP(s, 3); ST(s, "trigo", 3); return "La haces chueca. La mira en silencio y mueve un tomate para que calce con la chuecura."; }, "En " + s.n + " crecerá un poco más"),
  o("Robar un tomate", () => { if (R() < .5) { animo(3); return "Es el mejor tomate que has probado. Te giras. El viejo levanta dos dedos: viste uno, vio dos."; } RP(s, -2); return "La rama era para eso. Te cae en la mano con muchísima puntería."; }, "La mitad de las veces te ve")]));
t("tcredes", "redes botetierra", "agua", (c, s) => di("Redes al sol", "Una mujer remienda una red más larga que la calle. “Por cada agujero que cierro, se me escapa un pez de la memoria”, dice. No explica más.", [
  o("Ayudarle con un tramo", () => { demora(1); RP(s, 3); return "Aprendes un nudo. Se te olvida. Lo aprendes otra vez. " + G("pescado", 3); }, "Paga en pescado"),
  o("Darle 1 de telas para parches", () => { X("telas", 1); RP(s, 4); ST(s, "pescado", 6); return "La red queda con un parche de flores. Los peces entran igual, y dicen que hasta con más ganas."; }, "Pescarán más", H_("telas", 1)),
  o("Preguntarle por la mejor pesca", () => { suerte(5); return "Abre los brazos todo lo que puede. Mira alrededor. Los abre un poco más."; })]));
t("tctotem", "totem mojon", "misterio", (c, s) => di("Una figura que mira", "La figura tiene cuatro caras. Tres miran a los cerros. La cuarta, a ti. Hay pan y piedritas a sus pies.", [
  o("Dejar 1 de comida", () => { daC(1); RP(s, 4); suerte(10); return "La dejas junto a las otras. Una niña asiente desde lejos, con cara de inspectora. Lo hiciste bien."; }, "En " + s.n + " lo respetan", F_(1)),
  o("Caminar alrededor", () => { suerte(6); return "Das la vuelta completa. Te siguen mirando las cuatro. No puede ser. Das otra vuelta."; }),
  o("Preguntar qué significa", () => { RP(s, 1); return "“La primera es la paciencia, la segunda la memoria, la tercera la lluvia.” ¿Y la cuarta? “Mi tío. La talló él.”"; })]));
t("tccintas", "cintas tienda", "hojas", (c, s) => di("Cintas al viento", "Las cintas suenan como si hablaran bajito. Cada una es de alguien que se fue de " + s.n + " y todavía no vuelve.", [
  o("Amarrar una (1 de telas)", () => { X("telas", 1); suerte(18); RP(s, 2); return "La amarras sin decir para quién. Nadie pregunta. El viento la toma de inmediato, como si la estuviera esperando."; }, "Da suerte en el camino", H_("telas", 1)),
  o("Desenredar las que se juntaron", () => { RP(s, 3); return "Dos estaban hechas un solo nudo. Una mujer te detiene la mano. “Esas no”, dice. “Esas dos se fueron juntas.”"; }),
  o("Escuchar", () => { animo(2); return "Si pones atención, dicen algo. Si pones demasiada atención, es viento."; })]));
t("tcpotro", "potro corral", "caballo", (c, s) => di("El que no obedece", "En el corral hay un animal joven que no deja que nadie se le acerque. Los dueños ya probaron con comida, con cuerda y con un discurso.", [
  o("Sentarte adentro, de espaldas", () => { CO.sube("caballo", 1); RP(s, 4); return "Pasa un rato largo. Sientes un soplido en la nuca. Los dueños se miran: tres semanas, y era solo no mirarlo."; }),
  o("Darle 1 de sal", () => { X("sal", 1); CO.sube("caballo", 2); return "La lame de tu mano con los ojos cerrados. Después recuerda que es rebelde y se va, pero caminando."; }, "Confiarán más en ti", H_("sal", 1)),
  o("Dar otro discurso", () => { animo(3); return "El tuyo es mejor. El animal escucha hasta el final, se da vuelta y se sienta. Tus escoltas aplauden de pie."; })]));
t("tcmolino", "molino", "hojas", (c, s) => di("Al pie del molino", "Las aspas pasan tan bajo que te despeinan. El molinero cuenta las vueltas en voz alta. Va en once mil cuatrocientas.", [
  o("Moler 3 de trigo", () => { X("trigo", 3); return "Entra trigo y sale harina, y alguien ya tenía el horno encendido. " + G("pan", 3); }, "Te llevas 3 de pan", H_("trigo", 3)),
  o("Hablarle justo ahora", () => { RP(s, -1); animo(2); return "“Once mil cuatrocientas…” Te mira. Mira las aspas. Empieza de nuevo, desde uno, sin sacarte los ojos de encima."; }, "Va a perder la cuenta"),
  o("Contar con él hasta doce mil", () => { demora(1); RP(s, 4); suerte(8); return "En la doce mil se abrazan. No había premio. Nunca lo hubo. Es difícil explicar por qué valió la pena."; }, tarda(1))]));
t("tcfragua", "herreria horno", "yunque", (c, s) => { const n = g_(8); return di("Chispas", "La herrera golpea sin mirar, conversando con la vecina. Cada golpe cae exactamente donde debe. La vecina no se da cuenta de nada.", [
  o("Pedirle que revise tus ruedas (" + n + ")", () => { OR(-n); suerte(16); C().brio = Math.max(C().brio || 0, Q.S.dia + 8); return "Tres golpes. “Listo.” La carreta ya no suena como tu carreta. Te cuesta reconocerla."; }, "Viajas más rápido 8 días", P_(n)),
  o("Darle 1 de hierro", () => { X("hierro", 1); if (R() < .6) return "Lo pesa con la mirada. En un rato te devuelve algo bastante mejor. " + G("herramientas", 1); RP(s, 5); return "“Con esto termino la reja de la escuela”, dice. No era el trato, pero quedó una reja preciosa."; }, "Quizás te haga algo", H_("hierro", 1)),
  o("Tocar el yunque", () => "Estaba caliente. Todo el mundo lo toca una vez. Nadie lo toca dos.")]); });
t("tclapida", "cementerio", "duelo", (c, s) => di("Donde descansan", "Las piedras están ordenadas por familias, menos una que está sola, mirando al camino. Dice: “Venía de paso”.", [
  o("Dejar una flor en esa", () => { suerte(12); animo(2); return "Hay otras flores, de otros caminos. Todas las dejó gente que también iba de paso."; }),
  o("Limpiar las que nadie visita", () => { demora(1); RP(s, 5); return "Aparecen nombres que en " + s.n + " ya nadie decía. Esa noche, en la posada, alguien los dice."; }, "En " + s.n + " se darán cuenta" + (Q.S.P.r ? ". Te atrasa 1 día" : "")),
  o("Leer los nombres en voz baja", () => "Los lees todos. No tardas tanto. Al final te quedas un momento, por si alguien quiere corregirte.")]));
t("tcheno", "heno", "hojas", (c, s) => di("Alguien ronca en el heno", "Del montón de heno salen dos pies y un ronquido. Al lado hay una escoba, que es lo que esa persona debería estar usando.", [
  o("Barrer un poco por ella", () => { RP(s, 3); return "Cuando despierta está todo limpio. Mira la escoba. Mira el piso. Decide no contárselo a nadie y dormir más seguido."; }),
  o("Hacerle cosquillas con una paja", () => { animo(4); return "Estornuda, se da vuelta y sigue. Tus escoltas hacen fila para intentarlo. Gana la quinta, con una pluma."; }),
  o("Acostarte al otro lado", () => { suerte(10); return "Está tibio y huele a verano. Despiertan a la vez. “¿Eres mi reemplazo?”, pregunta, con mucha esperanza."; })]));
t("tcarbolon", "arbolon", "pajaro", (c, s) => di("El árbol más viejo", "Hacen falta seis personas para abrazarlo. En " + s.n + " dicen que el pueblo nació a su sombra. El árbol no ha dicho lo contrario.", [
  o("Abrazarlo con tus escoltas", () => { animo(4); RP(s, 2); return "Falta una persona para cerrar la ronda. Se suma una vecina con las manos llenas de harina. Ahora sí."; }, "", Q.S.P.esc < 2 ? "Necesitas 2 escoltas" : ""),
  o("Apoyar la oreja", () => { suerte(10); return "Se oye algo muy lento, como un paso cada cien años. Quizás eres tú. Quizás no."; }),
  o("Juntar las semillas del suelo", () => { RP(s, 1); suerte(6); return "Las repartes por el camino, sin ningún orden. Alguna va a tener que ser la más vieja dentro de mil años."; })]));
t("tcsabios", "observatorio biblioteca imprenta reloj", "papel", (c, s) => di("Gente que piensa", "Dos estudiosos discuten en la puerta. Uno dice que el tiempo es redondo. El otro, que ya es la hora de almuerzo.", [
  o("Darles la razón a los dos", () => { RP(s, 3); B.H.CM(s, "s", 2); return "Se callan. Lo piensan. Escriben un libro entero con eso, y te mencionan en una nota al pie, con el nombre mal escrito."; }, "En " + s.n + " aprenderán algo"),
  o("Invitarles 2 de comida", () => { daC(2); RP(s, 4); return "Resulta que el segundo tenía razón. Con la boca llena te cuentan cómo andan los pueblos vecinos. " + nota(otroP(s)); }, "Suelen saber cosas", F_(2)),
  o("Preguntarles la hora", () => "Tardan mucho. Te dan un número, un margen de error y una bibliografía.")]));

/* ---------- los adornos del paisaje (lugares.js) ---------- */
t("tcfigurones", "estatuacaida cabezapiedra", "piedra", (c, s) => di("Alguien importante, antes", "La figura tiene musgo en la nariz y una expresión muy segura. En la base se lee “siempre”. Lo demás se borró.", [
  o("Limpiarle la cara", () => { suerte(12); RP(s, 1); return "Aparece una sonrisa que no esperabas. Con esa cara, piensas, debe haber mandado poco y bien."; }),
  o("Preguntar en " + s.n + " quién era", () => { RP(s, 2); return "Te dan tres nombres distintos. En lo único que coinciden es en que era de baja estatura."; }),
  o("Ponerte en la misma pose", () => { animo(4); return "Tus escoltas te miran, miran la figura, y se ríen durante dos días. Te sale bastante bien."; })]));
t("tcarco", "arco columnas", "viento", (c, s) => di("Una puerta a ninguna parte", "No queda casa ni muro. Queda el lugar por donde se entraba.", [
  o("Pasar por debajo", () => { suerte(18); return "Del otro lado todo sigue igual, pero te sacas el sombrero sin pensarlo. Algo en la piedra todavía recibe visitas."; }),
  o("Llevarte unas piedras a " + s.n, () => { const n = g_(16); OR(n); return "Un albañil te paga " + n + ". Dice que las piedras viejas ya saben lo que tienen que hacer."; }, "Ganas " + g_(16)),
  o("Sentarte a la sombra", () => { animo(3); return "Es una sombra angosta que se va moviendo. Te cambias de lugar con ella tres veces, como un reloj."; })]));
t("tcrotas", "carretarota tiendarota", "hojas", (c, s) => di("Hasta aquí llegaron", "Las cosas están donde las dejaron: una olla, una manta, un zapato sin par. Nadie volvió por ellas.", [
  o("Revisar con cuidado", () => { return R() < .5 ? "Debajo de la manta hay algo bien envuelto. " + G("telas", 2) : "Hay una lata con botones. Son lindísimos. Los reparten entre todos. " + G("madera", 2); }, "Algo servirá"),
  o("Doblar la manta", () => { suerte(14); return "La doblas y la dejas sobre la olla. Ahora parece que alguien fuera a volver. Es mejor así."; }),
  o("Preguntar por ellos en " + s.n, () => { RP(s, 3); return "“Llegaron”, te dicen. “A pie, muertos de la risa.” Viven en la esquina. Les cuentas lo del zapato."; })]));
t("tcbarco", "barcoseco", "misterio", (c, s) => di("Lejos del agua", "Un barco entero, acostado en la tierra. El ancla está echada, por si acaso. En la proa vive una familia de pájaros.", [
  o("Subir al timón", () => { animo(4); suerte(12); return "Lo giras. Cruje. Por un momento, con el viento en el pasto, navegan."; }),
  o("Sacar tablas del costado", () => "Es buena madera y no la va a necesitar. " + G("madera", 5) + " Los pájaros te miran como a un pirata.", "Son 5 de madera"),
  o("Escribir tu nombre en la bitácora", () => { suerte(8); return "La última entrada dice: “Tierra a la vista”. Escribes debajo: “Confirmado”."; })]));
t("tcfarol", "farolviejo", "fuego", (c, s) => di("El farol del cruce", "Un farol en medio de nada. Está apagado, pero alguien le limpia el vidrio.", [
  o("Encenderlo", () => { suerte(20); return "Lo miras desde lejos hasta que es un punto. Esa noche, en otra parte, alguien lo usa para no perderse."; }),
  o("Dejarle leña (1 de madera)", () => { X("madera", 1); RP(s, 4); return "La acomodas en la base. Mañana alguien de " + s.n + " va a pensar que el mundo anda mejor de lo que dicen."; }, "", H_("madera", 1)),
  o("Esperar a quien lo limpia", () => { demora(1); RP(s, 3); return "Es un niño. “Mi papá viene por este camino”, explica. No dice desde cuándo. Le sostienes la escalera."; }, tarda(1))]));
t("tcaltar", "altar monolito tumulo", "campana", (c, s) => di("Donde la gente deja cosas", "Hay semillas, una cinta, una cuchara y un dibujo. Todo está ordenado, y nada está ahí por casualidad.", [
  o("Dejar 1 de comida", () => { daC(1); suerte(22); return "La pones junto a la cuchara. Encajan. Alguien, antes que tú, dejó la mitad de algo."; }, "Da suerte en el camino", F_(1)),
  o("Ordenar lo que botó el viento", () => { RP(s, 3); return "Pones cada cosa derecha. El dibujo es de una carreta. Tiene las ruedas cuadradas, y aun así avanza."; }),
  o("Quedarte un momento", () => { animo(2); suerte(8); return "No hay que decir nada. Igual dices algo, bajito, y te sorprende qué fue."; })]));
t("tcesqueleto", "esqueleto nidazo", "misterio", (c, s) => di("Era grande", "Muy grande. Tus escoltas hablan en voz baja sin que nadie se los pida.", [
  o("Medirlo a pasos", () => { const n = g_(14); OR(n); return "Lo anotas todo. Una estudiosa de " + s.n + " te paga " + n + " por el dato y te pide que no se lo cuentes a los niños."; }, "Ganas " + g_(14)),
  o("Buscar por el suelo", () => { return R() < .5 ? "Entre el pasto hay una escama del tamaño de un plato. Un joyero la confunde con otra cosa. " + G("joyas", 1) : "Hay plumas, pelo y una bota. La bota no trae a nadie adentro. Revisas dos veces."; }, "Puede haber algo"),
  o("Irte en puntas de pie", () => { suerte(12); corre(1); return "Avanzan media hora sin hacer ruido. Nunca habían ido tan rápido ni tan callados."; })]));
t("tcespada", "espadapiedra trono", "espada", (c, s) => di("Se ve que esperan a alguien", "Hay marcas de manos, de botas y de sogas. Mucha gente vino hasta aquí a probar si era para ellos.", [
  o("Probar tú", () => { animo(4); suerte(10); return R() < .3 ? "Se mueve. Un dedo, quizás dos. La sueltas enseguida. Hay cosas que es mejor no ganar." : "Nada. Ni un milímetro. Al bajar te sientes, por alguna razón, con bastante menos peso encima."; }, "Nadie está mirando"),
  o("Cobrar por la fila", () => { const n = g_(22); OR(n); RP(s, -1); return "Pones un letrero: “Una moneda, tres intentos”. Ganas " + n + " en una tarde. Una señora casi lo logra."; }, "Ganas " + g_(22)),
  o("Preguntar qué pasa si resulta", () => "“Mandas en todo esto”, te dicen. Miras todo esto. Es pasto, principalmente.")]));
t("tcpozo2", "pozoroto jaula", "agua", (c, s) => di("Algo vivió aquí", "El suelo alrededor está gastado de tanto paso. Quien haya sido, ya no está, y no se fue a la carrera.", [
  o("Asomarte", () => { suerte(9); return "Adentro hay un nido, y en el nido, cuatro picos abiertos que te confunden con su madre. Haces lo que puedes."; }),
  o("Repararlo un poco (1 de madera)", () => { X("madera", 1); RP(s, 5); return "Con dos tablas ya parece otra cosa. En " + s.n + " alguien va a decir que lo hizo él. No importa."; }, "En " + s.n + " lo notarán", H_("madera", 1)),
  o("Gritar adentro", () => { animo(2); return "Tu voz vuelve más grave y con mejores ideas. Tus escoltas hacen fila para probar."; })]));
t("tctronco", "troncocaido hongazos espantapajaros", "hojas", (c, s) => di("Un buen descanso", "Es del alto justo para sentarse. Alguien más lo pensó antes: hay migas y un juego de gato dibujado en la tierra. Le toca a la cruz.", [
  o("Jugar la cruz", () => { suerte(14); return "Tapas la jugada del otro. Cuando vuelvas a pasar, un día, va a haber un círculo donde más te duele."; }),
  o("Buscar algo que se coma", () => { if (R() < .65) return "Hay de todo, si sabes mirar. " + G("pan", 3); suerte(6); return "Hay hormigas. Te miran con tu misma idea."; }, "Suele haber"),
  o("Contar una historia", () => { animo(5); return "La cuentas mal y termina bien. Es la única manera de que tus escoltas la pidan de nuevo."; })]));

/* ---------- qué responde y cuándo ---------- */
const LISTA = { caravana: () => Q.S.caravanas, rival: () => Q.S.rivales, refugiado: () => Q.S.refugiados, colono: () => Q.S.colonos || [], ejercito: () => Q.S.ejercitos }, TX = { [T.MONTE]: "cumbre", [T.COLINA]: "cumbre", [T.NIEVE]: "cumbre", [T.BOSQUE]: "bosque", [T.RIO]: "rio", [T.TRIGO]: "trigo", [T.DESIERTO]: "seco", [T.SECO]: "seco", [T.PANTANO]: "pantano", [T.QUEMADO]: "quemado", [T.TALADO]: "quemado", [T.PASTO]: "pasto" };
/* de qué tipo es una casilla. El terreno abierto solo guarda algo en algunos rincones de 6x6, siempre los mismos en cada mundo */
function tierra(q) { const S = Q.S, a = S.sobre[q]; if (a === 2) return "puente"; if (S.diques[q]) return "dique"; const { x, y } = xy(q), h = ((Math.floor(x / 6) * 374761 + Math.floor(y / 6) * 668265 + S.semilla % 99991 * 7) >>> 0) % 100; if (h > 46) return ""; return a === 1 || a === 4 ? "camino" : TX[S.ter[q]] || ""; }
const clave = (tp, c) => c.s !== undefined ? tp + c.s : tp === "puente" || tp === "dique" ? tp + c.ca : "z" + Math.floor(xy(c.ca).x / 6) + "," + Math.floor(xy(c.ca).y / 6);
/* lo que se guarda en la decisión: nada más que números, para poder guardar la partida a la mitad. No usar c.q: es el camino de los de dos toques */
const dato = (tp, x) => LISTA[tp] ? { tp, i: x.id } : x.s !== undefined ? { tp, s: x.s } : { tp, ca: x.q };
const cosa = c => LISTA[c.tp] ? LISTA[c.tp]().find(x => x.id === c.i) : c;
const donde = c => { const x = cosa(c); return !x ? null : LISTA[c.tp] ? x : c.s !== undefined ? PU(c.s) : xy(c.ca); };
const libreK = id => { const v = (Q.S.P.vs || {})[id]; return !v || Q.S.dia - v[1] > 480; };
const cand = c => { const x = cosa(c), l = []; if (x) for (const id in E) if (E[id].t.includes(c.tp) && libreK(id) && (!E[id].si || E[id].si(x))) l.push(id); return l; };
function nuevo(tp, x) {
  const S = Q.S, P = S.P; if (P.obs || S.tuto || !x || S.pend.length || (P.tcD || 0) > S.dia) return false; const c = dato(tp, x), p = donde(c); if (!p || c.i === undefined && !tp) return false;
  if (c.s !== undefined && tp !== "ruina" ? !(P.en === c.s && !P.r || dist(p, P) < 4) : dist(p, P) >= 7) return false; if (c.i !== undefined ? x.tc : (P.tc || []).includes(clave(tp, c))) return false; return cand(c).length > 0;
}
function toca(tp, x) { const S = Q.S, P = S.P, c = dato(tp, x), l = cand(c); if (!l.length) return false; const nv = l.filter(id => Q.nuevoE(id) >= 1), id = elige(nv.length ? nv : l); if (c.i !== undefined) x.tc = 1; else P.tc = (P.tc || []).concat(clave(tp, c)).slice(-300); P.tcD = S.dia + 2; Q.evento(id, c); return true; }
const REG = {}; for (const id in E) REG[id] = { ver(S, q, c) { const x = cosa(c), p = x && donde(c); if (!p) return null; if (LISTA[c.tp]) return E[id].ver(x); const s = c.s !== undefined ? PU(c.s) : cerca(vivos(), p); return E[id].ver(c.s !== undefined ? Object.assign({ x: p.x, y: p.y }, c) : Object.assign({}, p, c), s); } };
Q.registrar(REG);
raiz.QTC = { E, LISTA, tierra, nuevo, toca, cand, cosas: [...new Set([].concat(...Object.values(E).map(e => e.t)))] };
if (typeof module !== "undefined") module.exports = raiz.QTC;
})(typeof window !== "undefined" ? window : globalThis);
