/* Quinto Reino: eventos de dos toques. Eliges una de tres opciones y esa abre dos más (a veces una de esas abre otras dos).
   o(texto, efecto, nota, no) es un final. p(texto, lo que pasa, [dos opciones], nota, no, efecto) abre otro paso: su efecto ocurre al elegirlo y su texto es lo que se lee en la ventana siguiente.
   El camino elegido va en c.q y se guarda con la partida. h(n) es un número fijo de este evento entre 0 y 1: lo escondido se decide al empezar, así las pistas dicen la verdad y leer nunca gasta azar.
   T(...) pasa en un pueblo, Z(...) en el camino; los de tu gente, la base y los reyes están en pasos2.js. Las peleas siguen siendo de un toque. */
(function (raiz) {
"use strict";
const B = raiz.QBU || require("./burbujas5.js"), { Q, R, OR, P_, g_, K, RP, I, SO, CM, ST, G, H_, X, vivos, cerca, F_, daC, demora, precios, otroP, sitio, suerte, pierde } = B.H, { rapido, sube, animo } = B.H2, J = raiz.QJ, SOE = B.SO = B.SO || {}, REG = {};
const o = (t, ef, n, no) => ({ t, n: n || "", no: no || "", ef }), p = (t, x, op, n, no, ef) => ({ t, n: n || "", no: no || "", x, op, ef });
const hash = (a, b, c) => { let h = Math.imul(a ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(b + 77, 0xc2b2ae35) ^ Math.imul(c + 13, 0x27d4eb2f); h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d); h ^= h >>> 12; h = Math.imul(h, 0x297a2d39); return ((h ^ h >>> 15) >>> 0) / 4294967296; };
const letras = k => { let n = 0; for (const x of k) n = n * 31 + x.charCodeAt(0) | 0; return n; };
/* recorre el camino ya elegido y arma la ventana que toca */
const arma = (k, raizEv) => (S, q, c) => {
  const h = n => hash(c.z || 0, letras(k), n), v = raizEv(S, h, c); if (!v) return null; let op = v.op, x = v.x; const hi = [];
  for (const i of c.q || []) { const m = op[i]; if (!m || !m.op) return null; hi.push(m.t.replace(/ \(.*?\)$/, "")); x = m.x; op = m.op; }
  return { t: v.t, x, hi: hi.length ? hi : null, op: op.map((m, i) => m.op ? { t: m.t, n: m.n, no: m.no, ef() { if (m.ef) m.ef(); Q.S.pend.unshift({ id: k, c: Object.assign({}, c, { q: (c.q || []).concat(i) }) }); return ""; } } : { t: m.t, n: m.n, no: m.no, ef() { const t = m.ef(), P = Q.S.P; if (!Q.S.tuto) (P.ps || (P.ps = {}))[k] = [(c.q || []).concat(i).join(""), Q.S.dia, c.s === undefined ? -1 : c.s, 0]; return t; } }) };
};
/* lo que elegiste vuelve: P.ps[id] = [camino, día, pueblo, ya volvió]. hizo() dice si pasó hace más de n días por un camino que calza, y en este pueblo si se da s */
const hizo = (k, re, s, n) => { const a = (Q.S.P.ps || {})[k]; return !!a && !a[3] && Q.S.dia - a[1] > (n || 300) && (!re || re.test(a[0])) && (!s || a[2] === s.id); }, cam = k => ((Q.S.P.ps || {})[k] || [""])[0], usa = k => { const a = (Q.S.P.ps || {})[k]; if (a) a[3] = 1; }, CON = {};
const z = S => (S.dia * 8191 + (S.semilla || 0)) % 1000003;
const T = (k, peso, so, si, ver) => { SOE[k] = so; REG[k] = { peso: peso * 4.5, cada: 200, si: S => { const s = Q.lugar(); return !S.tuto && s && !s.ruina && !S.P.r && !Q.vetado(s.k) && (!si || si(s, S)) ? { s: s.id, z: z(S) } : null; }, ver: arma(k, (S, h, c) => { const s = S.pueblos[c.s]; return s && !s.ruina ? ver(s, h, S) : null; }) }; };
const Z = (k, w, tipo, so, si, ver) => { SOE[k] = so; J.ev(k, w * 2.2, 200, tipo, S => !S.tuto && (!si || si(S)) ? { z: z(S) } : null, arma(k, (S, h, c) => ver(cerca(vivos(), S.P), h, S, c))); REG[k] = J.E[k]; };
const di = (t, x, op) => ({ t, x, op }), at = n => Q.S.P.r ? "Te atrasa " + (n > 1 ? n + " días" : "1 día") : "";

/* ---------- en los pueblos ---------- */
T("pzcofre", 9, "tranca", null, (s, h) => { const n = g_(20), lleno = h(1) < .5, v = g_(lleno ? 58 : 6); return di("El cofre cerrado", "Un hombre de " + s.n + " te vende un cofre cerrado por " + n + ". No tiene la llave. Tampoco quiere hablar del tema.", [
  p("Comprarlo (" + n + ")", "Es tuyo. El hombre se va caminando muy rápido. El cofre pesa " + (lleno ? "bastante" : "poco") + " y algo suena adentro.", [
    o("Abrirlo ahí mismo", () => { OR(v); return lleno ? "Hay cubiertos de plata, envueltos en un mantel. Los vendes por " + v + ". Nadie en " + s.n + " pregunta de quién eran, y eso también es una respuesta." : "Hay una piedra y una nota: “Yo también caí”. La cerradura, al menos, la vendes por " + v + "."; }),
    o("Venderlo cerrado, igual que él", () => { OR(g_(26)); I(s, 2); return "Lo vendes por " + g_(26) + " a un señor con sombrero. No tienes la llave. Tampoco quieres hablar del tema."; }, "Ganas " + (g_(26) - n))], "", P_(n), () => OR(-n)),
  p("Examinarlo", lleno ? "La cerradura es buena y está raspada: alguien trató de abrirlo a la fuerza. Pesa. Al hombre le empieza a sudar la frente." : "Pesa poco y suena a piedra suelta. Al hombre le empieza a sudar la frente.", [
    o("Ofrecerle la mitad (" + Math.round(n / 2) + ")", () => { OR(-Math.round(n / 2)); OR(v); return "Acepta demasiado rápido. " + (lleno ? "Adentro hay cubiertos de plata. Los vendes por " + v + "." : "Adentro hay una piedra. La cerradura te deja " + v + "."); }, "", P_(Math.round(n / 2))),
    o("Decir en voz alta que es robado", () => { if (lleno) { RP(s, 6); OR(g_(10)); return "Lo era. Aparece la dueña, que lloraba por el mantel, no por la plata. Te da " + g_(10) + "."; } RP(s, -2); return "Lo abren entre todos. Hay una piedra. No se puede robar una piedra. El hombre te mira con lástima."; }, "Más vale que sea verdad")]),
  p("Preguntar de dónde salió", "“De mi tía”, dice. “De mi abuela”, dice después. “Mi tía abuela”, concluye, aliviado.", [
    o("Seguirle el juego", () => { I(s, -2); suerte(6); return "Le preguntas el nombre, la edad, qué cocinaba. Inventa una mujer maravillosa. Al final los dos la echan un poco de menos."; }),
    o("Llamar a la guardia", () => { RP(s, lleno ? 7 : 1); return lleno ? "Sale corriendo y deja el cofre. Era plata robada del templo. Te lo agradecen con un apretón de manos." : "La guardia abre el cofre: una piedra. Multan al hombre por mentir y a la piedra la dejan ir."; })])]); });
T("pzfiado", 9, "bolsa", null, (s, h) => { const n = g_(16), paga = h(1) < .6; return di("“Te pago el jueves”", "Un vecino de " + s.n + " quiere llevarse mercancía por " + n + " y pagar después. " + (paga ? "Te mira a los ojos y se le quiebra un poco la voz." : "Habla muy bien, y mira mucho hacia la puerta."), [
  p("Fiarle", "Se lleva todo con las dos manos. “El jueves”, repite.", [
    o("Esperar tranquilamente", () => { if (paga) { OR(n + g_(8)); RP(s, 3); return "El jueves, al alba, está sentado en tu puerta. Paga completo y agrega " + g_(8) + ". “Por no preguntar”, dice."; } OR(-Math.min(n, Math.floor(Q.S.P.oro))); return "Es jueves. Es viernes. Pierdes " + n + ". Un niño te cuenta que se mudó, y que se llevó también la puerta."; }, "O paga, o no"),
    o("Pedirle algo en prenda", () => { if (paga) { OR(n); suerte(5); return "Te deja su anillo. El jueves paga y tú se lo devuelves. Se lo pone enseguida, como quien vuelve a respirar."; } OR(g_(10)); return "Te deja un anillo y no vuelve. Lo vendes por " + g_(10) + ". No pierdes tanto."; }, "Más seguro")]),
  p("Preguntarle para qué es", paga ? "“Se casa mi hija”, dice. “Quería que hubiera algo en la mesa.”" : "“Para... un enfermo”, dice. Un amigo suyo, atrás, se tapa la risa.", [
    o("Regalarle una parte (2 de comida)", () => { daC(2); if (paga) { RP(s, 6); I(s, -4); return "Te guardan un puesto en la boda, entre la abuela y el juez. Te hacen bailar con los dos."; } I(s, -2); return "Se queda quieto. Deja de sonreír. “No hay ningún enfermo”, confiesa, y se lleva el pan a una casa donde sí."; }, "", F_(2)),
    o("Decirle que no", () => { RP(s, -1); return paga ? "“Entiendo”, dice. En la noche se oye música, algo flaca de comida." : "“Tenía que intentarlo”, dice, sin rencor. Te recomienda al del puesto de enfrente, que es más blando."; })]),
  p("Ofrecerle trabajo a cambio", "“¿Trabajo?”, pregunta, como si fuera una moneda extranjera.", [
    o("Cargar la carreta toda la tarde", () => { if (paga) { rapido(1); RP(s, 2); return "Ordena todo por peso, por tamaño y por color. Nunca había cabido tan bien. Sales con ventaja."; } return "Carga un saco. Se sienta en el saco. A la tarde han hablado de todo y el saco no se ha movido."; }),
    o("Que cuente en el pueblo lo bueno que vendes", () => { OR(g_(14)); return paga ? "Lo cuenta con lágrimas. Vendes " + g_(14) + " más." : "Exagera tanto que llega gente a ver si es verdad. Vendes " + g_(14) + " más."; }, "Venderás algo más")])]); });
T("pzvaca", 8, "duda", s => s.pop > 60, (s, h) => { const a = h(1) < .5; return di("¿De quién es la vaca?", "Dos granjeros de " + s.n + " dicen que la misma vaca es suya. El juez está con gripe. “Que decida alguien de afuera”, dicen, y todos miran hacia ti.", [
  p("Soltar la vaca y ver a dónde va", "La sueltan. Camina hasta " + (a ? "la casa del granjero alto" : "la casa del granjero gordo") + ". Se detiene. Mira el pasto del otro.", [
    o("Fallar ahí mismo", () => { RP(s, 5); I(s, -3); return "“Ella ya decidió”, dices. Nadie puede discutirlo. El otro granjero le hace un cariño, y se le nota que era un buen perdedor."; }),
    o("Esperar un poco más", () => { I(s, 1); suerte(6); return "Da media vuelta y se va caminando por el camino, sola, para siempre. Los dos granjeros se consuelan juntos."; }, "La vaca todavía piensa")]),
  p("Preguntarles cómo se llama", "“Margarita”, dice el alto. “Margarita”, dice el gordo. Es la primera vez que están de acuerdo en algo.", [
    o("Llamarla", () => { I(s, -4); RP(s, 3); return "“¡Margarita!” Levantan la cabeza la vaca, la esposa del alto y una niña. Se aclara todo en un momento, y es bastante incómodo."; }),
    o("Proponer que la compartan", () => { if (h(2) < .6) { RP(s, 4); I(s, -4); return "Una semana cada uno. La vaca tiene ahora dos casas, dos nombres cariñosos y mucho mejor carácter."; } I(s, 3); return "Discuten a quién le toca el lunes. Hay un ojo morado. Es del juez, que se había levantado a mirar."; }, "Puede salir bien")]),
  p("Ofrecer comprarla (" + g_(24) + ")", "Se miran. " + g_(24) + " es mucho. La vaca, dicen los dos, quizás no sea tan importante.", [
    o("Pagar y dejársela al pueblo (" + g_(24) + ")", () => { OR(-g_(24)); I(s, -9); RP(s, 7); return "La leche es de todos. Los granjeros se reparten el oro y ella se reparte sola, casa por casa, a la hora del desayuno."; }, "Alegrará a la gente", P_(g_(24))),
    o("Decir que era broma", () => { I(s, 1); RP(s, 1); return "Se quedan callados. Acaban de venderla los dos, delante de todos. Les da tanta vergüenza que cada uno insiste en que es del otro."; })])]); });
T("pzladron", 9, "sombra", null, (s, h) => { const n = g_(9); return di("Una mano en tu bolsa", "En el mercado de " + s.n + " sientes una mano en tu bolsa. La sujetas. Es una mano chica. Pertenece a una niña de unos nueve años, que te mira sin parpadear.", [
  p("Soltarla", "No corre. Eso la desconcierta más a ella que a ti. “¿Y ahora?”, pregunta.", [
    o("Darle " + g_(4) + " de oro", () => { OR(-g_(4)); suerte(8); I(s, -2); return "Lo cuenta. Te devuelve además tu cuchillo, tu pañuelo y un botón. No habías notado nada."; }, "", P_(g_(4))),
    o("Preguntarle cómo lo hace", () => { Q.S.P.sig = Math.min(.35, (Q.S.P.sig || 0) + .02); return "Te enseña dos trucos. Son buenísimos. El tercero te lo cobra, y pagas sin darte cuenta."; }, "Ganas algo de sigilo")]),
  p("Preguntarle dónde vive", "“En ninguna parte”, dice. Mira hacia un callejón. Hay otros tres, más chicos, haciendo como que no te miran.", [
    o("Darles comida de la carreta (3)", () => { daC(3); RP(s, 3); I(s, -5); return "Comen en silencio, muy rápido. Al irte, tu bolsa pesa más que antes: metieron una piedra bonita."; }, "", F_(3)),
    p("Hablar con la panadera de al lado", "La panadera los mira. Suspira. “Necesito a alguien que se levante temprano”, dice. “Pero son cuatro.”", [
      o("Pagar el primer mes (" + n + ")", () => { OR(-n); RP(s, 7); I(s, -6); suerte(8); return "Al alba hay cuatro niños con harina hasta las cejas. La niña cuida la caja. Nunca falta una moneda: sabe todos los trucos."; }, "", P_(n)),
      o("Decirle que son muy honrados", () => { if (h(1) < .6) { I(s, -4); return "La niña te mira con espanto. Pero cumple. Años después, dicen, es la dueña, y todavía te debe esa mentira."; } RP(s, -3); return "Duran dos días. Falta una torta entera. La panadera te guarda rencor, y ellos un pedazo."; }, "No es del todo cierto")])]),
  p("Llamar a la guardia", "Viene un guardia enorme. La niña no llora. Se limpia la nariz y le ofrece las muñecas, como quien ya conoce el trámite.", [
    o("Arrepentirte", () => { suerte(7); RP(s, -1); return "“Me equivoqué. Es mi sobrina.” El guardia mira a uno, mira a la otra. “Se parecen”, dice, y se va. Ella te roba el sombrero, de puro cariño."; }),
    o("Dejar que se la lleve", () => { RP(s, 4); I(s, 4); return "Se la lleva. A la hora está libre, por la ventana. El guardia te devuelve las llaves de tu carreta, que ella le quitó a él, que ella te quitó a ti."; }, "Le gustará a quien manda")])]); });
T("pzpadrino", 8, "boda", s => s.hambre < .15, (s, h) => di("Falta el padrino", "En " + s.n + " hay una boda detenida. El padrino no llegó. La novia recorre la calle con la mirada, elimina a tres borrachos y se queda contigo.", [
  p("Aceptar", "Te ponen una flor. Hay que decir unas palabras. Se hace silencio. No conoces a nadie.", [
    o("Improvisar con el corazón", () => { RP(s, 5); I(s, -6); suerte(9); return "Hablas de la paciencia y de compartir la frazada. Llora la suegra. Llora el suegro. Llora un señor que solo venía pasando."; }),
    o("Contar una anécdota inventada", () => { if (h(1) < .6) { I(s, -7); return "“El día que él se cayó al río por ella...” Se ríen todos. Resulta que sí se cayó. Te miran con mucho respeto."; } I(s, 2); return "“El día que él se cayó al río por ella...” Silencio. Se había caído por otra. Hay que partir la torta muy rápido."; }, "Un riesgo")]),
  p("Ir a buscar al verdadero", "Lo encuentras detrás del molino, sentado, con el anillo en la mano. “¿Y si digo algo mal?”, pregunta.", [
    o("Ensayar con él", () => { RP(s, 4); suerte(8); return "Lo dice once veces. Llega y se le olvida todo. Dice “los quiero” y se sienta. Es el mejor discurso que se recuerda."; }),
    o("Traer el anillo y dejarlo tranquilo", () => { RP(s, 2); I(s, -2); return "“Tuvo que salir”, dices. La novia mira el molino. Le guarda el pedazo más grande y se lo lleva ella misma, con vestido y todo."; })]),
  p("Ofrecer un regalo en vez de eso", "“¿Qué regalo?”, preguntan veinte personas a la vez.", [
    o("Vino para la mesa (1)", () => { X("vino", 1); I(s, -8); RP(s, 5); return "Te nombran padrino igual, a la tercera copa. Firmas donde no era. Hay una pareja más de la que había."; }, "", H_("vino", 1)),
    o("Una canción", () => { animo(3); I(s, -3); return "Cantas. Alguien te acompaña con una olla. El padrino, atraído por el ruido, aparece y pregunta si llega tarde."; })])]));
T("pzpozo", 7, "agua", s => s.pop > 50, (s, h) => { const viva = h(1) < .5; return di("El agua sabe raro", "El agua del pozo de " + s.n + " sabe raro desde ayer. Unos dicen que a hierro. Otros, que a castigo. Nadie quiere bajar.", [
  p("Bajar tú", "Está oscuro y resbala. Al fondo hay algo que brilla" + (viva ? " y que se mueve." : ", muy quieto."), [
    o("Agarrarlo con la mano", () => { if (viva) { RP(s, 5); return "Es un pez. Enorme. Vive ahí hace años y está de mal humor. Lo suben, lo admiran y lo sueltan en el río, con discurso."; } OR(g_(22)); RP(s, 3); return "Es un farol de bronce, lleno de monedas que tiraron sin puntería. Te dejan quedarte con " + g_(22) + "."; }),
    o("Limpiar el fondo con cuidado", () => { s.mal = Math.max(0, s.mal - .06); RP(s, 7); return "Sacas nueve baldes de barro. " + (viva ? "Un pez gordo te mira trabajar todo el rato, sin ayudar." : "Aparece un zapato, y después el otro.") + " El agua vuelve a saber a agua."; }, "Ayudará a la salud")]),
  p("Seguir el agua hacia arriba", "El arroyo que alimenta el pozo pasa por una curtiembre nueva. El dueño te ve y tapa algo con el pie.", [
    o("Convencerlo de mover los barriles", () => { if (h(2) < .65) { s.mal = Math.max(0, s.mal - .07); RP(s, 5); return "“Mi hija toma de ese pozo”, le dices. No es tu hija: es la suya. Se queda blanco. Los mueve esa misma tarde."; } I(s, 2); return "“Pruébelo”, dice. Tiene barriles muy grandes y dos hermanos más grandes todavía."; }),
    o("Contárselo a todo el pueblo", () => { I(s, 4); s.mal = Math.max(0, s.mal - .07); RP(s, 4); return "Van cuarenta personas con baldes. No hay violencia. Le hacen tomar un vaso a él. Los barriles se mueven solos."; }, "Habrá enojo")]),
  p("Vender agua limpia de otro lado", "Llenas barriles en el río de arriba. Hay fila. Un viejo cuenta sus monedas dos veces.", [
    o("Cobrar un precio justo", () => { OR(g_(15)); RP(s, 2); return "Ganas " + g_(15) + ". El pozo se arregla solo en tres días. El viejo dice que la tuya era más rica."; }, "Ganas " + g_(15)),
    o("Cobrar lo que se pueda", () => { OR(g_(34)); I(s, 7); RP(s, -5); return "Ganas " + g_(34) + ". Al tercer día el pozo se limpia, y a tu nombre no le pasa lo mismo."; }, "Ganas " + g_(34) + ", y mala fama")])]); });
T("pzmedico", 8, "sombra", null, (s, h) => { const bueno = h(1) < .4; return di("Cura todo", "En la plaza de " + s.n + " un hombre vende un frasco que cura todo. “El reuma, la tristeza, la calvicie”, grita. Él es calvo.", [
  p("Comprar un frasco (" + g_(5) + ")", "Es verde y huele a " + (bueno ? "menta" : "col") + ". El hombre te mira esperando que lo bebas.", [
    o("Beberlo", () => { if (bueno) { suerte(16); return "Sabe a menta. Te sientes excelente. No cura todo, pero sí algo, y no sabes qué era."; } I(s, -4); return "Sabe a col. Es col. Te pones del mismo color. La plaza entera deja de comprar, así que alguien se salvó."; }),
    o("Dárselo a una planta", () => { CM(s, "s", 2); return bueno ? "La planta florece ahí mismo. La gente vacía el puesto. El hombre está más sorprendido que nadie." : "La planta se inclina. Se sienta. Se muere con dignidad. El hombre ya no está."; })], "", P_(g_(5)), () => OR(-g_(5))),
  p("Preguntarle por la calvicie", "Se toca la cabeza. Hay un silencio horrible. “Es que éste es el de la tristeza”, dice, en voz baja.", [
    o("Reírte con cariño", () => { I(s, -4); suerte(5); return "Se ríe él también. Resulta que se le pasa la tristeza a media plaza. Vende todos los frascos, vacíos."; }),
    o("Mostrar a la gente que es un engaño", () => { RP(s, 5); I(s, 1); return "Le tiran dos coles. Las recoge. “Materia prima”, dice, y se va sin guardar rencor."; })]),
  p("Ofrecerle medicina de verdad para vender (1)", "La mira a contraluz. “¿Y esto qué hace?”, pregunta. Le explicas. “¿De verdad?”, dice, y se tiene que sentar.", [
    o("Pedirle la mitad de la ganancia", () => { X("medicina", 1); OR(g_(28)); s.mal = Math.max(0, s.mal - .04); return "Vende como nunca. Te da " + g_(28) + ". Al otro día vuelve una mujer a darle las gracias, y él no sabe dónde poner las manos."; }, "Ganas " + g_(28)),
    o("Regalársela, si promete no mentir más", () => { X("medicina", 1); s.mal = Math.max(0, s.mal - .05); RP(s, 4); suerte(7); return "Promete. En primavera te cuentan de un médico calvo, muy serio, que siempre dice: “No sé, pero vamos a ver”."; })], "", H_("medicina", 1))]); });
T("pzremate", 7, "martillo", s => s.pop > 70, (s, h) => { const n = g_(26), mala = h(1) < .45, otro = h(2) < .5; return di("Se remata una casa", "En " + s.n + " rematan una casa vacía. Parte en " + n + ". Nadie levanta la mano. Todos miran el suelo, como si el suelo fuera nuevo.", [
  p("Levantar la mano (" + n + ")", "Es tuya. Se oye un suspiro general. La llave está tibia. " + (mala ? "“Que duerma bien”, te dice una vieja, y se aleja rápido." : "“Por fin”, dice el rematador, y te da la mano de más."), [
    o("Pasar la noche adentro", () => { if (mala) { SO(s, 2); OR(g_(30)); return "Cruje, golpea y llora. Es una familia de gatos en la chimenea. La vendes, con gatos, por " + g_(30) + "."; } suerte(14); OR(g_(34)); return "No pasa nada. Duermes como un tronco. Hay una caja bajo la escalera, y con la casa te deja " + g_(34) + "."; }),
    o("Venderla en el momento", () => { OR(otro ? g_(32) : g_(20)); return otro ? "Una pareja recién llegada paga " + g_(32) + ". No son de aquí. Les dejas los gatos, por si acaso." : "Solo te ofrecen " + g_(20) + ". Pierdes un poco. El que la compra tampoco duerme."; }, "Puedes ganar o perder")], "", P_(n), () => OR(-n)),
  p("Preguntar qué tiene de malo", "“Nada”, dicen cuatro personas a la vez. Una quinta baja la voz: “De noche se oye a alguien”.", [
    o("Ir a mirar", () => { RP(s, 4); I(s, -3); return "Es el antiguo dueño. Lo echaron por una deuda y vuelve a dormir en la cocina. Hacen una colecta. Se quedan todos mirando el suelo, ahora con razón."; }),
    o("Decir que tú también lo oíste", () => { I(s, 2); suerte(4); return "No has oído nada. Esa noche van treinta personas con velas. Se hacen amigos. La casa es ahora un lugar de reunión."; })]),
  p("Pujar contra ti para calentar el remate", "Haces dos voces. Al principio nadie lo nota. Después levanta la mano un hombre de verdad.", [
    o("Dejar que gane él", () => { RP(s, 5); OR(g_(8)); return "El rematador te pasa " + g_(8) + " por debajo de la mesa. El hombre mira la casa con otra cara: si otros la querían, por algo será."; }, "Ganas " + g_(8)),
    o("Pujar una vez más", () => { if (h(3) < .5) { RP(s, 6); OR(g_(16)); return "Sube él. Cierra en el doble. Tu parte es de " + g_(16) + ", y te tiemblan las piernas."; } const m = Math.min(g_(12), Math.floor(Q.S.P.oro)); OR(-m); return "Silencio. Ganaste tú contra ti. Te cuesta " + m + " que olviden el asunto."; }, "Más ganancia, o una vergüenza")])]); });
T("pzperro", 8, "perro", null, (s, h) => di("Te sigue un perro", "Un perro te sigue por " + s.n + " desde la mañana. No pide comida. Cuando te detienes, se detiene. Cuando te das vuelta, mira un árbol.", [
  p("Hablarle", "Escucha todo. Ladea la cabeza en las partes importantes. Después camina tres pasos y espera a que lo sigas.", [
    o("Seguirlo", () => { RP(s, 5); suerte(8); return h(1) < .5 ? "Te lleva a una casa. Adentro hay un viejo en el suelo, que se cayó ayer. Lo levantas entre dos. El perro se acuesta, por fin." : "Te lleva a un hoyo. Adentro hay seis cachorros y una madre muy cansada. Te mira: “Ahora ya sabes tú también”."; }),
    o("Decirle que otro día", () => { suerte(2); return "Lo entiende. Se va a sentar delante de otra persona. A la hora la ves pasar corriendo detrás de él."; })]),
  p("Darle 1 de comida", "Se la lleva en la boca, sin probarla. Se pierde detrás de la herrería. Vuelve. Se sienta. Mira tu carreta.", [
    o("Darle más (2)", () => { daC(2); I(s, -3); suerte(10); return "Hace tres viajes. Detrás de la herrería hay un perro viejo que ya no camina. Comen los dos, y el que te seguía te lame la mano, una vez."; }, "", F_(2)),
    o("Ir a ver a dónde la lleva", () => { suerte(6); return "Tiene un escondite con once panes, un zapato y una muñeca. Todo ordenado por tamaño. Se pone muy nervioso. No tocas nada."; })], "", F_(1), () => daC(1)),
  p("Preguntar de quién es", "“De nadie”, dice el herrero. “De todos”, dice la costurera. “Mío”, dice un niño, sin mucha fuerza.", [
    o("Darle la razón al niño", () => { I(s, -5); RP(s, 2); return "“¿Lo oyeron?”, dice el niño, y crece un palmo. El perro lo piensa. Camina hasta él y se le sienta encima de los pies."; }),
    o("Llevártelo unos días", () => { animo(5); return "Viaja contigo una semana, muy atento a todo. Una mañana se baja, orina una rueda y se vuelve a " + s.n + " por el camino más corto."; }, "A tu gente le gustará")])]));
T("pzdados", 8, "toca", null, (s, h) => { const n = g_(12), tr = h(1) < .55; return di("Una partida de dados", "En la taberna de " + s.n + " tres hombres juegan a los dados. Te hacen un lugar. " + (tr ? "Uno de ellos sopla los suyos y siempre gana." : "Se ríen mucho y pierden todos por igual."), [
  p("Apostar " + n, "Ganas la primera. Ganas la segunda. “Tiene la mano caliente”, dice uno, y te sirve otra copa. Vas ganando " + n + ".", [
    o("Retirarte ahora", () => { OR(n * 2); RP(s, -1); return "Te levantas con " + n + " de ganancia. Se hace un silencio. Nadie se levantaba nunca en esa parte."; }, "Te llevas " + n + " de ganancia"),
    p("Doblar la apuesta", "Los dados ruedan. Ruedan un poco más de lo normal. Uno se detiene en el borde de la mesa y se queda ahí, temblando.", [
      o("Mirar el dado", () => { if (tr) { OR(n * 2); return "Tiene plomo. Lo pones sobre la mesa sin decir nada. Te devuelven tu apuesta y la segunda copa."; } OR(n * 4); return "Cae del lado bueno. Ganas el doble. El que perdió se ríe y te pide que le enseñes a soplar."; }),
      o("Mirar al que lo tiró", () => { if (tr) { OR(n); return "Se pone rojo. “Se me cayó la mano”, dice. Te devuelve la mitad y se cambia de mesa."; } return "Sonríe. El dado cae. Pierdes la apuesta. Son cosas que pasan cuando uno mira a la gente en vez de los dados."; })])], "", P_(n), () => OR(-n)),
  p("Mirar un rato antes", tr ? "El que sopla cambia los dados cada vez que tose. Tose mucho para lo sano que se ve." : "No hay trampa. Son tres amigos que se pasan las mismas nueve monedas hace veinte años.", [
    o("Ofrecerle algo para la tos", () => { if (tr) { OR(g_(14)); return "Te entiende enseguida. Te pasa " + g_(14) + " por debajo de la mesa. “Es muy efectivo”, dice."; } suerte(5); return "“No estoy enfermo”, dice, extrañado. Pero lo acepta, y brindan por la salud."; }),
    o("Jugar por la honra, sin oro", () => { I(s, -3); suerte(6); return "Pierdes siete veces. A la octava ganas un botón. Te aplauden de pie, y uno te cuenta una pena que nunca había contado."; })]),
  p("Invitar una ronda (1 de vino)", "Dejan los dados. “Hace años que nadie invita”, dicen, y ahora la mesa es tuya.", [
    o("Pedirles noticias", () => { const x = otroP(s); if (x) precios(x); return x ? "Uno acaba de volver de " + x.n + ". Te cuenta los precios de todo, hasta los que no importan." : "No saben nada nuevo. Te cuentan lo viejo, mejorado."; }, "Quizás sepan precios"),
    o("Contar tú una historia", () => { I(s, -5); SO(s, 1); RP(s, 2); return "Cuentas una de hace mucho. Uno dice que su abuelo la contaba igual. Se quedan callados, y después piden otra."; })], "", H_("vino", 1), () => X("vino", 1))]); });
T("pzgranero", 6, "fuego", s => Q.S.clima !== "lluvia", (s, h) => di("Humo en el granero", "Sale humo de un granero en " + s.n + ". Hay gente gritando, un balde y nadie que mande. Miran hacia todos lados. También hacia ti.", [
  p("Dar órdenes", "“¡Una fila!”, gritas. Se forma. El agua empieza a pasar de mano en mano. Pero el fuego llegó a la puerta y adentro algo se queja.", [
    o("Seguir con el agua", () => { ST(s, "trigo", 8); RP(s, 7); I(s, -4); return "La fila no se rompe. Se apaga. Se salvó casi todo el trigo. Lo que se quejaba era una viga, que ya se había resignado."; }),
    p("Entrar", "Adentro no se ve nada. Oyes el quejido a la izquierda. A la derecha hay sacos ardiendo muy cerca de los barriles.", [
      o("Ir hacia el quejido", () => { RP(s, 9); I(s, -7); suerte(12); return "Es un ternero. Lo sacas en brazos, con el abrigo humeando. El ternero te lame la cara. Media aldea también lo intenta."; }),
      o("Apartar los barriles", () => { ST(s, "trigo", 12); RP(s, 8); return "Los haces rodar afuera. El fuego se queda sin nada que contar. El ternero que se quejaba sale solo, caminando, bastante ofendido."; })])]),
  p("Buscar quién está adentro", "“¡Falta el Tomás!”, grita una mujer. Hay una ventana chica, atrás. Se oye una tos.", [
    o("Romper la ventana", () => { RP(s, 8); suerte(9); return "Sale Tomás, negro de hollín, con una gallina en cada brazo. “Tomás es ésta”, aclara la mujer, y abraza a la gallina."; }),
    o("Llamarlo para que siga tu voz", () => { RP(s, 6); I(s, -3); return "Le hablas. Le cuentas cualquier cosa. La tos se va acercando. Sale gateando, y durante años reconocerá tu voz en cualquier mercado."; })]),
  p("Sacar tu carreta de ahí", "La alejas. Tienes sitio, caballos y barriles vacíos. Un hombre te mira la carreta y no se atreve a pedírtela.", [
    o("Ofrecérsela", () => { RP(s, 8); I(s, -4); ST(s, "trigo", 9); return "Traen agua del río en un solo viaje. Se apaga. El hombre lava la carreta después, tres veces, aunque no hacía falta."; }),
    o("Mirar desde lejos", () => { ST(s, "trigo", -10); I(s, 3); RP(s, -2); return "Se pierde el granero. Nadie te dice nada. En la posada, esa noche, tu mesa es la única con sillas libres."; })])]));
T("pzguardia", 8, "tranca", s => !K(s).yo, (s, h) => { const n = g_(7), hon = h(1) < .35; return di("“Falta un papel”", "Un guardia de " + s.n + " revisa tu carreta. “Aquí falta un papel”, dice. Mira tu bolsa, después el cielo. " + (hon ? "Parece que de verdad le preocupa el papel." : "Silba."), [
  p("Preguntar cuánto cuesta el papel", hon ? "Se pone rojo. “¡Yo no recibo...!”, empieza, y se le quiebra la voz. Es nuevo." : "“Depende de la tinta”, dice. La tinta, por lo visto, está en " + n + ".", [
    o("Dejar " + n + " en el barril", () => { OR(-n); if (hon) { RP(s, -4); return "Se queda mirando las monedas con una tristeza enorme. Te devuelve el oro y te hace llenar once papeles."; } RP(s, 2); return "“Ah, aquí estaba”, dice, y levanta el barril. Debajo hay, efectivamente, un papel."; }, "", P_(n)),
    o("Pedir disculpas y llenar el formulario", () => { RP(s, 5); return hon ? "Lo llenan juntos. Le explicas una palabra. “Nadie los llena nunca”, dice, y lo archiva con cuidado." : "No sabe cuál es. Nadie lo había pedido. Lo inventan entre los dos, y queda bastante bien."; })]),
  p("Mostrarle todos tus papeles", "Los lee. Los lee de verdad. Se detiene en uno. “Esto lo firmó un inspector que murió hace mucho”, dice.", [
    o("“Era muy joven”", () => { SO(s, 5); RP(s, 2); return "“¿Él?” “Yo también.” Se ríe. Después cuenta con los dedos. Para cuando termina, ya te fuiste."; }, "Dará que pensar"),
    o("Decir que es de tu familia", () => { SO(s, 1); return "“Ah. Misma cara”, dice, mirando la descripción. Te sella todo. Le encanta sellar."; })]),
  p("Invitarlo a comer (1 de comida)", "Mira a los lados. Se sienta en la rueda. Lleva desde ayer de pie, dice, y se le cierran los ojos.", [
    o("Dejarlo dormir una hora", () => { RP(s, 4); I(s, -2); suerte(6); return "Vigilas la puerta por él. Sellas dos carretas. Cuando despierta está todo en orden, incluso mejor que antes."; }),
    o("Preguntarle por el capitán", () => { RP(s, 3); const x = otroP(s); if (x) precios(x); return "Habla mal de él hasta el postre. Entre queja y queja te cuenta quién pasa, con qué y a cuánto" + (x ? " se vende en " + x.n : "") + "."; }, "Quizás sepas algo útil")], "", F_(1), () => daC(1))]); });
T("pzlengua", 7, "duda", null, (s, h) => di("Nadie le entiende", "Una mujer habla en medio de la plaza de " + s.n + ". Nadie conoce su idioma. Señala el cielo, señala su pecho y hace un gesto que puede ser “pájaro” o “cuñado”.", [
  p("Contestar con gestos", "Haces “pájaro”. Se le ilumina la cara. Contesta con un gesto larguísimo, que incluye una caída.", [
    o("Aplaudir", () => { I(s, -5); suerte(6); return "Hace una reverencia. ¡Era actriz! La plaza le tira monedas. Ella las mira, muy confundida, y sigue preguntando por su cuñado."; }),
    o("Hacer la caída tú", () => { RP(s, 3); return "Te tiras al suelo. Se asusta. Trae agua. Llega un médico. Entre los tres se dan cuenta de que buscaba precisamente a un médico."; })]),
  p("Buscar en tu memoria", "Esa lengua la oíste, hace muchísimo. Te quedan tres palabras: “pan”, “gracias” y otra que no recuerdas qué era.", [
    o("Decir “pan”", () => { SO(s, 2); RP(s, 4); return "Se echa a llorar. Le traen pan de cinco casas. Lo toca, dice la palabra, y ahora la sabe todo " + s.n + "."; }),
    p("Decir la que no recuerdas", "Se tapa la boca con las dos manos. Te mira. Se acerca un paso.", [
      o("Repetirla", () => { suerte(14); SO(s, 3); return "Significaba “casa”. La dicen los dos, por turnos, muy bajito, hasta que se hace de noche."; }),
      o("Pedir perdón, por si acaso", () => { I(s, -4); return "Significaba algo muy distinto. Se ríe tanto que tiene que sentarse. Se la enseña a los niños. En " + s.n + " ya no se puede decir en la mesa."; })])]),
  p("Llevarla con la maestra", "La maestra saca un libro viejo. Pasan las páginas juntas. La mujer pone el dedo en un dibujo: un puente.", [
    o("Acompañarla al puente", () => { RP(s, 4); suerte(9); return "Debajo hay un hombre con una maleta, esperando hace dos días. Había dos puentes. Se dicen algo que no necesita traducción."; }),
    o("Dejarle el libro (3)", () => { OR(-3); CM(s, "s", 5); RP(s, 3); return "Al mes la mujer da clases. La maestra, también, pero ahora de alumna. Hay una tercera lengua, medio inventada, solo de ellas."; }, "Ayuda al saber", P_(3))])]));
T("pzfalsa", 8, "bolsa", null, (s, h) => { const n = g_(18); return di("Una moneda muy brillante", "Te pagaron en " + s.n + " y una de las monedas brilla demasiado. La muerdes. Queda la marca. Tienes " + n + " de esas.", [
  p("Gastarlas rápido", "Un vendedor de quesos las recibe sin mirar. Atrás, su hija las mira. Las mira muy bien.", [
    o("Salir caminando con calma", () => { if (h(1) < .55) { OR(n); return "Nadie dice nada. Te quedas con el valor de las " + n + ". El queso, en cambio, sabe a cosa mal hecha."; } RP(s, -6); return "“¡Papá!” Te alcanzan en la esquina. Devuelves todo, más el queso, más la cara."; }, "Puede salir mal"),
    o("Volver y decir la verdad", () => { RP(s, 5); suerte(7); return "La hija asiente, como quien aprueba un examen. “Hay un taller detrás del molino”, dice. “Pero yo no le dije nada.”"; })]),
  p("Buscar quién te las dio", "Lo encuentras contando otras iguales. Le tiemblan los dedos. “A mí también me las pasaron”, dice.", [
    o("Creerle y buscar juntos al de antes", () => { RP(s, 6); I(s, -3); OR(g_(10)); return "Van de uno en uno. Son catorce. El último es el alcalde, que las encontró en una caja. Reparten la pérdida. Te tocan de vuelta " + g_(10) + "."; }),
    o("Exigirle las buenas", () => { OR(n); I(s, 3); return "Te las da. Se queda con las falsas en la mano. Tenía razón, y lo sabes desde la segunda moneda."; }, "Recuperas " + n)]),
  p("Entregárselas a la guardia", "El capitán las pesa. Baja la voz. “Hace un año que buscamos ese taller”, dice.", [
    o("Ofrecerte como cebo", () => { if (h(2) < .6) { RP(s, 9); OR(g_(24)); return "Compras más, haciéndote el ingenuo. Cae todo el taller. La recompensa es de " + g_(24) + ". La cuentas moneda por moneda, y el capitán lo entiende."; } RP(s, 3); return "Se dan cuenta antes de que abras la boca. El taller se muda esa noche. Queda una prensa y una sopa tibia."; }, "Hay recompensa"),
    o("Decir solo lo que sabes", () => { RP(s, 4); return "Anotan. Te dan las gracias y un recibo por " + n + " monedas falsas, con sello verdadero."; })])]); });
T("pzperdida", 8, "triste", null, (s, h) => { const m = h(1) < .5; return di("Está perdida", "Una niña llora sin ruido en una esquina de " + s.n + ". “No me perdí yo”, aclara. “Se perdió mi mamá.”", [
  p("Preguntarle cómo es su mamá", "“Alta”, dice. “La más bonita. Y tiene " + (m ? "un delantal azul" : "la voz ronca") + ".”", [
    o(m ? "Buscar delantales azules" : "Buscar una voz ronca", () => { RP(s, 4); suerte(6); return m ? "Hay tres. Una es bajita, tiene harina en el pelo y viene corriendo. La niña te mira: “¿Ve? Altísima”." : "La oyes a dos calles, llamando un nombre, cada vez más ronca. Cuando se encuentran, ninguna de las dos puede hablar."; }),
    o("Preguntar en el mercado por la más bonita", () => { I(s, -5); return "Levantan la mano once mujeres. La niña las revisa, una por una, y niega con la cabeza, con educación. La número doce llega llorando."; })]),
  p("Subirla a la carreta para que vea", "Desde arriba se le pasa el llanto. “Se ve todo”, dice. Mira los techos, el río, las cabezas de la gente.", [
    o("Dar una vuelta lenta por el pueblo", () => { RP(s, 5); I(s, -3); return "“¡Ahí!” Salta antes de que frenes. La madre la abraza y después la reta. Después la abraza otra vez. Después te reta a ti."; }),
    o("Hacer sonar una olla", () => { RP(s, 3); I(s, -2); return "Se asoma todo " + s.n + ". También la madre, dos cobradores y un hombre que creía que se había incendiado algo."; })]),
  p("Quedarte esperando con ella", "Se sientan. Te toma de la mano sin preguntar. “¿Usted también está esperando a alguien?”, dice.", [
    o("“Hace mucho”", () => { suerte(12); return "“¿Y va a venir?” No sabes. Ella lo piensa. “La mía sí”, dice, y te aprieta la mano. Tiene razón. Llega. Te deja su pañuelo, por si acaso."; }, "Te hará bien"),
    o("Enseñarle un juego", () => { suerte(5); I(s, -2); return "Contar zapatos marrones. Van ochenta y dos. El ochenta y tres se detiene delante. “Mamá, espera, que voy ganando.”"; })])]); });
T("pzrumor", 7, "duda", null, (s, h) => { const malo = h(1) < .5; return di("Hablan de ti", "Entras a la posada de " + s.n + " y se callan todos. " + (malo ? "Alguien contó que vendes trigo con piedras." : "Alguien contó que salvaste a un rey de ahogarse.") + " No es verdad.", [
  p("Desmentirlo", malo ? "“Eso diría alguien que vende trigo con piedras”, contesta una voz del fondo." : "“¡Y es humilde!”, dice una voz del fondo. Aplauden.", [
    o("Insistir", () => { if (malo) { RP(s, 3); return "Abres un saco delante de todos. Cae trigo. Cae más trigo. Cae una piedra. Era una sola, y te la guardan de recuerdo."; } RP(s, 4); I(s, -2); return "Mientras más lo niegas, más grande era el rey. A medianoche eran dos."; }),
    o("Invitarlos a una ronda (" + g_(6) + ")", () => { OR(-g_(6)); RP(s, 6); I(s, -4); return malo ? "Después de la segunda copa ya nadie se acuerda del trigo. Ahora el rumor es que invitas." : "Brindan por el rey. Alguien pregunta cuál. Nadie sabe. Brindan igual."; }, "", P_(g_(6)))]),
  p("Buscar quién lo empezó", "Es un muchacho pecoso. Se esconde detrás de su propia jarra. “Es que nadie me escuchaba”, dice.", [
    o("Regalarle una historia de verdad", () => { I(s, -4); suerte(7); return "Le cuentas una buena, con detalles. La repite toda la noche. La repite tan bien que empiezas a dudar de si pasó."; }),
    o("Hacerlo pedir disculpas", () => { RP(s, 3); I(s, 1); return "Las pide, de pie, con la voz temblando. Es tan bueno pidiendo disculpas que le aplauden. Le piden otra."; })]),
  p("Agrandarlo", malo ? "“¿Piedras? Una vez vendí un cerro”, dices. Hay un silencio. Alguien se ríe. Después, otro." : "“No fue uno. Eran dos, y uno iba con el caballo”, dices. Los ojos como platos.", [
    o("Seguir hasta que nadie te crea", () => { I(s, -7); RP(s, 2); return "Llegas a la parte de la luna. Se ríen hasta llorar. De ahí en adelante nadie en " + s.n + " cree nada malo de ti. Ni nada bueno."; }),
    o("Detenerte justo a tiempo", () => { if (malo) OR(g_(10)); else RP(s, 6); return malo ? "Bajas la voz. “Pero el trigo es bueno.” Te compran " + g_(10) + " solo para ver." : "Bajas la voz. “No puedo contar más.” Nunca te habían servido tan bien."; })])]); });
T("pzsocio", 7, "papel", s => s.pop > 60, (s, h) => { const n = g_(22), sale = h(1) < .55; return di("“Tengo una idea”", "Una mujer de " + s.n + " quiere abrir un negocio y necesita un socio. " + (sale ? "Tiene cuentas, dibujos y ojeras." : "Tiene un nombre buenísimo y nada más."), [
  p("Preguntar qué negocio", sale ? "“Zapatos para caminar por el barro”, dice. Se levanta la falda un palmo. Lleva unos puestos. Están secos." : "“Todavía no sé”, dice. “Pero se va a llamar ‘La Estrella’.”", [
    o("Poner " + n, () => { OR(-n); if (sale) { OR(n + g_(26)); RP(s, 3); return "En un mes medio " + s.n + " camina sin hacer ruido. Te devuelve lo tuyo y " + g_(26) + " más."; } OR(Math.round(n * .3)); return "“La Estrella” cierra antes de abrir. Recuperas " + Math.round(n * .3) + ". El letrero, eso sí, era precioso."; }, "Puedes ganar o perder", P_(n)),
    o("Darle un consejo", () => { CM(s, "p", 3); RP(s, 2); return sale ? "“Hazlos también para niños.” Lo anota. Te mira. Lo subraya. Los niños rompen el doble." : "“Primero la idea, después el nombre.” Se queda pensando. “¿Y si vendo nombres?”, dice."; })]),
  p("Pedir ver las cuentas", sale ? "Están bien. Están muy bien. Hay una columna que dice “por si me equivoco”." : "Hay una sola hoja. Dice “ganancia” y tiene un signo de pregunta.", [
    o("Poner la mitad (" + Math.round(n / 2) + ")", () => { const m = Math.round(n / 2); OR(-m); if (sale) { OR(m + g_(14)); return "Resulta. Te devuelve lo tuyo más " + g_(14) + ". La columna de los errores quedó vacía, y le da un poco de pena."; } OR(Math.round(m * .5)); return "No resulta. Te devuelve la mitad, y te lo dice mirándote a los ojos."; }, "Menos riesgo", P_(Math.round(n / 2))),
    o("Presentarle al herrero, que también tiene ideas", () => { CM(s, "p", 4); I(s, -4); return "Hablan hasta que se apaga la fragua. No abren ningún negocio. Abren una familia."; })]),
  p("Contarle lo que te salió mal a ti", "Escucha con la mano en la boca. “¿Un cargamento entero de quesos?”, dice. “¿En verano?”", [
    o("Contarle también cómo saliste", () => { RP(s, 4); suerte(8); return "Toma notas. Meses después la gente repite en " + s.n + " una frase tuya que no recuerdas haber dicho, y que es bastante buena."; }),
    o("Recomendarle que no lo haga", () => { I(s, 1); return sale ? "Asiente. Al otro día abre igual. Te manda un par de zapatos, sin nota. Te quedan perfectos." : "Asiente, aliviada. “Era por el nombre”, dice. Le pone “La Estrella” a su gallina."; })])]); });
T("pztestigo", 7, "sombra", s => s.pop > 80, (s, h) => di("Lo viste todo", "Viste a un hombre bien vestido de " + s.n + " robar un pan. Ahora culpan a un mendigo que estaba al lado. El hombre bien vestido te mira y niega apenas con la cabeza.", [
  p("Decir la verdad", "“¿Don Aurelio?”, dice el guardia, y se ríe. El pan le asoma a don Aurelio por el abrigo.", [
    o("Señalar el pan", () => { RP(s, -2); I(s, -7); suerte(8); return "Silencio. Don Aurelio se pone a llorar: hace meses que no tiene nada, y nadie lo sabía. El mendigo le parte la mitad del pan."; }),
    o("Pedirle a él que lo diga", () => { I(s, -6); RP(s, 3); return "Pasa un rato larguísimo. “Fui yo”, dice. Le abren paso, y de pronto se le ve más alto que con el sombrero."; })]),
  p("Pagar el pan (2)", "El panadero toma las monedas. El asunto se acaba. El mendigo te mira. Don Aurelio también.", [
    o("Seguir a don Aurelio", () => { suerte(7); I(s, -2); return "Entra a una casa enorme, sin muebles. Come de pie. Cuando te ve, te ofrece la mitad con una cortesía impecable."; }),
    o("Sentarte con el mendigo", () => { const x = sitio(s, 44); suerte(6); return "“Él viene todas las semanas”, dice. “Yo me dejo culpar. Total, me da hambre igual.” " + (x ? "Después te cuenta de " + x + "." : "Es el hombre más educado de " + s.n + "."); })], "", P_(2), () => OR(-2)),
  p("Hablar con don Aurelio a solas", "“¿Cuánto quiere?”, susurra. Abre la bolsa. Adentro hay dos botones y una llave.", [
    o("“Nada. Coma con nosotros”", () => { animo(4); RP(s, 3); suerte(6); return "Come con tu gente, muy derecho, usando el cuchillo como en un palacio. Al final lava los platos de todos. No sabe cómo se hace. Aprende."; }),
    o("Aceptar la llave", () => { OR(g_(20)); I(s, 1); return "Es de una bodega vacía, salvo por un reloj. Lo vendes por " + g_(20) + ". El mendigo queda libre. Tú, no tanto."; }, "Ganas " + g_(20))])]));
T("pzactor", 7, "aplauso", s => s.pop > 90, (s, h) => di("Se busca actor", "Una compañía va a actuar en " + s.n + " y el actor principal perdió la memoria. No la voz: la memoria. Pregunta quién es toda esta gente tan amable.", [
  p("Reemplazarlo", "Te ponen una capa. La obra empieza. Tu primera línea es “¡Traición!”. Después no sabes qué sigue.", [
    o("Inventar todo", () => { if (h(1) < .65) { OR(g_(18)); I(s, -7); return "El villano se vuelve bueno, la princesa se hace herrera y al final hay sopa. Te pagan " + g_(18) + ". El autor llora, no se sabe de qué."; } I(s, 2); return "Matas al héroe en la primera escena. Eras tú. Quedan dos horas de obra y un silencio muy atento."; }, "Te pagarán, si sale bien"),
    o("Repetir “¡Traición!” cada vez más triste", () => { I(s, -6); OR(g_(10)); return "La dices diecinueve veces. En la última no respira nadie. Ganas " + g_(10) + " y una mujer que quiere hablar de su primer marido."; }, "Te pagarán algo")]),
  p("Ayudarle a recordar", "Le muestras su capa. Nada. Su espada. Nada. Le mencionas al público, y algo se le mueve en la espalda.", [
    o("Empujarlo al escenario", () => { I(s, -6); RP(s, 3); return "Se queda parado en la luz. Un segundo. Dos. “¡Traición!”, grita, perfecto. De su esposa se acuerda en el segundo acto."; }),
    o("Traer a su esposa", () => { suerte(8); I(s, -2); return "“¿Nos conocemos?”, dice él. “Un poco”, dice ella. Se enamora de ella otra vez, en cuarenta minutos. La función se suspende por amor."; })]),
  p("Proponer que actúe la gente del pueblo", "Se miran. Un herrero levanta la mano. Detrás, veinte más.", [
    o("Repartir los papeles", () => { I(s, -9); CM(s, "p", 3); return "Hay cuatro reyes, ninguna espada y un árbol que habla. Dura seis horas. Nadie se va, porque todos están arriba."; }),
    o("Dejarles un solo papel: público", () => { I(s, -3); OR(g_(8)); return "Los actores se sientan abajo y aplauden. Los vecinos, arriba, no saben qué hacer con las manos. Ganas " + g_(8) + " y nadie entiende por qué."; })])]));
T("pzusura", 7, "papel", s => s.pop > 70, (s, h) => { const n = g_(16); return di("La deuda", "Un prestamista de " + s.n + " se lleva la vaca, la mesa y la puerta de una familia. Debían " + n + ". “La puerta es por los intereses”, explica.", [
  p("Pagar la deuda (" + n + ")", "El prestamista cuenta. Sonríe. “Falta lo de hoy”, dice, y sostiene la puerta con más fuerza.", [
    o("Pedir el contrato", () => { RP(s, 6); I(s, -6); return "Lo lees en voz alta, despacio, en plena calle. En la parte de la puerta se junta gente. Suelta la puerta. Suelta la vaca. Suelta un “buenas tardes”."; }),
    o("Pagar también eso (" + g_(5) + ")", () => { OR(-g_(5)); RP(s, 4); suerte(8); return "Se va contento. La familia pone la puerta en su lugar. La abren y la cierran varias veces, solo para oírla."; }, "", P_(g_(5)))], "", P_(n), () => OR(-n)),
  p("Ofrecerle un trato", "“Lo escucho”, dice, y se sienta en la mesa ajena.", [
    o("Que la familia trabaje para ti y tú le pagas a él", () => { RP(s, 3); ST(s, "telas", 4); suerte(5); return "Tejen de noche. En dos meses están libres. La abuela te manda una frazada con una puerta bordada."; }),
    o("Apostar la deuda a cara o cruz", () => { if (h(1) < .5) { I(s, -7); RP(s, 3); return "Cara. Se queda mirando la moneda. Nunca había perdido nada tan rápido. La familia tampoco lo había recuperado."; } OR(-Math.min(n, Math.floor(Q.S.P.oro))); return "Cruz. Pagas tú, " + n + ". La familia recupera la puerta igual: él no quiere oír hablar del asunto."; }, "Si pierdes, pagas tú", P_(n))]),
  p("Hablar con los vecinos", "Están mirando por las rendijas. “Es que a todos nos presta”, susurra una mujer.", [
    o("“¿Y si no le pagara nadie?”", () => { I(s, 5); RP(s, -3); CM(s, "p", 3); return "La idea corre de rendija en rendija. A la semana el prestamista tiene cuarenta puertas, ningún comprador y mucha corriente de aire."; }, "Habrá revuelo"),
    o("Hacer una colecta", () => { I(s, -7); RP(s, 4); return "Una moneda, un huevo, un botón. Alcanza. Sobra un huevo. El prestamista, sin saber por qué, pone el que faltaba para la docena."; })])]); });
T("pzpared", 6, "misterio", null, (s, h) => { const x = h(1); return di("La pared hueca", "Tu pieza en la posada de " + s.n + " tiene una pared que suena a hueco. Detrás de un cuadro hay una puertita. Está cerrada por dentro.", [
  p("Golpear", "Pasan unos segundos. Desde adentro, alguien golpea de vuelta. Dos veces.", [
    o("Golpear tres veces", () => { suerte(8); return "Se abre. Es la hija del posadero, con una vela y un libro. “Aquí leo”, dice. “No le diga a mi papá.” Te presta uno."; }),
    o("Preguntar quién es", () => { I(s, -2); return "“¡Nadie!”, dice una voz. “Yo tampoco”, dice otra. Son los novios de la pieza de al lado. La boda es el sábado, si no la suspenden por esto."; })]),
  p("Forzarla con cuidado", x < .5 ? "Cede. Hay un pasillo angosto, polvo de años y una huella fresca." : "Cede. Hay un hueco del tamaño de un armario. Está lleno de sombreros.", [
    o(x < .5 ? "Seguir la huella" : "Probarte uno", () => { if (x < .5) { OR(g_(20)); return "Termina en la cocina, detrás de los quesos. El posadero te pide silencio y te devuelve " + g_(20) + ": era por ahí que les cobraba dos veces."; } suerte(10); return "Te queda perfecto. Tiene un nombre bordado. Es el tuyo. No recuerdas haber dormido nunca aquí, pero hace mucho tiempo de todo."; }),
    o("Cerrar y poner el cuadro", () => { suerte(4); return "Duermes mal. A la mañana el cuadro está torcido hacia el otro lado."; })]),
  p("Preguntarle al posadero", "Palidece. “No hay ninguna puerta”, dice. Te cambia de pieza, te rebaja el precio y te sirve doble postre.", [
    o("Aceptar todo", () => { OR(g_(8)); return "Te ahorras " + g_(8) + ". Desde la pieza nueva se oye, muy lejos, a alguien que tose detrás de una pared."; }, "Ahorras " + g_(8)),
    o("Decirle que puede confiar en ti", () => { RP(s, 4); I(s, -3); suerte(6); return "Se sienta. Es su hermano. Lo buscan por negarse a ir a la guerra. Baja a cenar con ustedes, por primera vez en un año."; })])]); });
T("pzparto", 7, "puerta", null, (s, h) => di("“¿Usted sabe de esto?”", "Un hombre te agarra del brazo en plena calle de " + s.n + ". Su mujer va a tener un hijo. La partera está en otro pueblo. “¿Usted sabe de esto?”, pregunta.", [
  p("Decir que sí", "Entras. Hay agua, trapos y una mujer que claramente sabe mucho más que tú. “¿Es su primera vez?”, te pregunta ella.", [
    o("“Sí”", () => { RP(s, 5); suerte(10); return "“Yo le digo qué hacer”, dice. Te va dando órdenes entre grito y grito. Nace. Es ella quien te felicita a ti."; }),
    o("“No, he hecho cientos”", () => { RP(s, 4); SO(s, 1); return "Sale todo bien, a pesar de ti. Le ponen tu nombre. Es niña. Le queda rarísimo y le encanta."; })]),
  p("Ir a buscar a la partera", "Sales al galope. La encuentras a medio camino, en burro, comiendo una manzana. “Los niños no se apuran por nadie”, dice.", [
    o("Subirla a tu caballo", () => { RP(s, 7); sube("caballo", 1); return "Llegan en diez minutos. La partera baja, pálida. “Prefiero al niño”, dice. Nace justo después, gordo y tranquilo."; }),
    o("Acompañarla al paso del burro", () => { RP(s, 3); suerte(8); return "Te cuenta de los novecientos que ha recibido. Llegan. Ya nació. Ella le mira la cara y dice: “Lo sabía”. Son novecientos uno."; })]),
  p("Calmar al padre", "Camina en círculos. Ya hizo un surco. “¿Y si no le gusto?”, pregunta de pronto.", [
    o("Caminar con él", () => { I(s, -3); suerte(7); return "Dan cuatrocientas vueltas. A la última se oye un llanto. Se quedan los dos plantados en el surco, sin atreverse a entrar."; }),
    o("Darle algo que hacer (1 de madera)", () => { X("madera", 1); RP(s, 4); return "Le pones un cuchillo y un pedazo de madera en las manos. Le sale una cuchara. Torcida. La niña la usará hasta los treinta."; }, "", H_("madera", 1))])]));
T("pzleer", 7, "papel", null, (s, h) => { const amor = h(1) < .5; return di("Léame esto", "Un viejo de " + s.n + " tiene una carta de hace cuarenta años. Nunca aprendió a leer y nunca se atrevió a preguntar. Hoy te la da a ti.", [
  p("Leerla primero en silencio", amor ? "Es de una mujer. Le decía que sí, y que lo esperaría en el puente hasta el domingo." : "Es de su hermano. Le pedía perdón por una pelea y le decía que podía volver.", [
    o("Leérsela tal como es", () => { suerte(12); I(s, -2); return "La escucha con los ojos cerrados. No llora. Dobla el papel. “" + (amor ? "Hasta el domingo" : "Que podía volver") + "”, repite. Te pide que se la leas una vez más."; }),
    o("Cambiarle el final", () => { suerte(5); return "“Dice que fue feliz igual”, le cuentas. Te mira. “Gracias”, dice. Se nota que no te creyó, y se nota que lo agradece."; }, "Una mentira amable")]),
  p("Leerla en voz alta de inmediato", amor ? "“Te espero en el puente”, empiezas. Él levanta la mano. “Espere”, dice. “Espere un poco.”" : "“Hermano”, empiezas. Él levanta la mano. “Espere”, dice. “Espere un poco.”", [
    o("Esperar todo lo que haga falta", () => { suerte(9); RP(s, 2); return "Pasa la tarde. “Ahora”, dice. Lees el resto. Se queda mirando la calle. " + (amor ? "“Yo pasé por ese puente”, dice. “El lunes.”" : "“Voy a ir”, dice, y se levanta a buscar las botas."); }),
    o("Devolvérsela sin terminar", () => { suerte(6); return "La guarda en el mismo bolsillo. “Con eso alcanza”, dice. “Ya sé cómo empieza.”"; })]),
  p("Ofrecerte a enseñarle a leer", "Se ríe. Deja de reírse. “¿A mí?”, dice. Se mira las manos, como si fueran a delatarlo.", [
    o("Quedarte la tarde", () => { CM(s, "s", 3); suerte(10); return "Aprende once letras. Con esas once busca en la carta. Encuentra una palabra entera, solo. Es su nombre."; }),
    o("Presentarle a la maestra (3)", () => { OR(-3); CM(s, "s", 4); I(s, -3); return "Va todas las mañanas, en primera fila, entre dos niños de seis años. En invierno la lee él. No le cuenta a nadie qué dice."; }, "", P_(3))])]); });
T("pzvino", 7, "brindis", null, (s, h) => { const n = g_(13); return di("Vino con agua", "Compraste vino en " + s.n + " y es casi todo agua. El vinatero te ve venir y empieza a limpiar una mesa que ya estaba limpia.", [
  p("Reclamarle en privado", "“Baje la voz”, ruega. “Se me quemó la bodega. Si se enteran, me hundo.” Hay, es verdad, olor a humo viejo.", [
    o("Darle un mes para reponerlo", () => { RP(s, 4); G("vino", 2); return "Cumple antes. Te da 2 de vino, del bueno. En la etiqueta puso: “Para el que bajó la voz”."; }),
    o("Pedirle tu oro (" + n + ")", () => { OR(n); return "Te lo devuelve en monedas chicas. Son muchas. Se nota que juntarlas le tomó el día."; }, "Recuperas " + n)]),
  p("Reclamarle delante de todos", "La taberna se da vuelta. Un cliente mira su vaso. Lo mira a contraluz. Se ve perfectamente a través.", [
    o("Exigir que beba el suyo", () => { I(s, -5); RP(s, 2); return "Lo bebe. “Está suave”, admite. Se ríen. Baja los precios esa misma noche, y curiosamente vende más."; }),
    o("Pedir una indemnización (" + g_(22) + ")", () => { OR(g_(22)); I(s, 3); RP(s, -2); return "Paga " + g_(22) + " con la cara roja. Cierra en otoño. En ese lugar ahora venden agua, con toda honestidad."; }, "Ganas " + g_(22))]),
  p("Vendérselo a otro", "Hay un hombre muy sediento junto a la puerta. No parece exigente.", [
    o("Vendérselo como agua fina", () => { OR(g_(9)); I(s, -2); return "“Con un dejo de uva”, dices. Paga " + g_(9) + ". Vuelve por más. Es, al final, el único negocio honesto del día."; }, "Ganas " + g_(9)),
    o("Vendérselo como vino", () => { if (h(1) < .5) { OR(g_(20)); return "Paga " + g_(20) + ", bebe, sonríe. No distingue. O distingue, y tenía sed."; } RP(s, -5); return "Era el inspector de vinos. Era su primer trago en años. Se le caen las lágrimas por todas las razones equivocadas."; }, "Una estafa")])]); });
T("pzapuro", 8, "toca", null, (s, h) => { const n = g_(14); return di("Para hoy", "Una mujer de " + s.n + " necesita 3 de comida para una cena de esta noche. Viene la familia del novio. Paga " + n + ", y le tiembla un ojo.", [
  p("Vendérselos (3 de comida)", "Los recibe. Mira la cocina. Mira la comida. “¿Y esto cómo se hace?”, pregunta.", [
    o("Cocinar con ella", () => { RP(s, 5); I(s, -4); suerte(5); return "Se quema una olla y se salvan tres. La suegra repite. “¿Receta de familia?”, pregunta. “Desde hoy”, dice ella."; }),
    o("Desearle suerte", () => { RP(s, 1); return "Al otro día la ves del brazo del novio. “Se incendió”, cuenta, feliz. “Tuvimos que ir todos a su casa.”"; })], "Ganas " + n, F_(3), () => { daC(3); OR(n); }),
  p("Pedir más", "“¿Cuánto más?”, dice. El ojo tiembla el doble.", [
    o("El doble (" + n * 2 + ") por 3 de comida", () => { daC(3); OR(n * 2); RP(s, -3); return "Paga " + n * 2 + ". La cena resulta un éxito. En el brindis te mencionan, y no es para bien."; }, "", F_(3)),
    o("Un puesto en la mesa", () => { I(s, -4); suerte(8); return "Te sientan entre el novio y el tío. Cuando la charla se muere, cuentas lo del cofre. Salvas la noche."; })]),
  p("Preguntar qué pasa si no hay cena", "Se sienta en tu carreta. “Que me dejan de mirar así”, dice, y hace una cara de suegra muy lograda.", [
    o("Prestarle a tu gente para hacer de criados", () => { animo(4); I(s, -4); OR(g_(8)); return "Sirven con guantes. A uno se le escapa un eructo y dice “con permiso”. La familia del novio queda impresionada. Te da " + g_(8) + "."; }),
    o("Decirle que sirva pan y diga la verdad", () => { suerte(9); I(s, -3); return "“No sé cocinar”, anuncia, con el pan en la mano. Silencio. “Yo tampoco”, dice la suegra. “Nunca supe.” Se ríen hasta el postre, que es pan."; })])]); });
T("pzmapero", 7, "papel", s => !!sitio(s, 60), (s, h) => { const n = g_(15), x = sitio(s, 60); return di("El vendedor de mapas", "Un hombre de " + s.n + " vende un mapa por " + n + ". “Marca algo que nadie más sabe”, dice. Lo mismo le dijo al cliente anterior.", [
  p("Comprarlo (" + n + ")", "Hay una marca cerca de " + s.n + ". Al darlo vuelta aparece otra, con otra tinta, medio borrada.", [
    o("Fiarte de la marca de adelante", () => { suerte(5); return "Dice “buena sombra”. Vas. Es verdad: es muy buena sombra."; }),
    o("Mirar la de atrás con una vela", () => "Con el calor aparece entera. Dice: “" + x + "”. El vendedor lo lee por encima de tu hombro. “Eso no lo sabía ni yo”, dice.", "Más prometedora")], "", P_(n), () => OR(-n)),
  p("Preguntarle si ha ido", "“Yo no salgo”, dice. “Me mareo.” Señala el mapa. “Pero mi hija sí.”", [
    o("Buscar a la hija", () => "Está pelando papas. “Papá los dibuja como le suenan”, dice. “El de verdad es éste.” Pone una papa en la mesa: “" + x + "”."),
    o("Contarle cómo es lo que dibuja", () => { suerte(9); I(s, -3); return "Le describes tres lugares. Va corrigiendo el mapa mientras hablas. En uno pone árboles. “Siempre quise que hubiera árboles ahí”, dice."; })]),
  p("Mostrarle el tuyo", "Los pone uno al lado del otro. Le sudan las manos. “El suyo está bien”, dice. “Está todo bien.”", [
    o("Dejar que lo copie", () => { RP(s, 5); suerte(6); return "Copia hasta el alba. Desde entonces los viajeros que compran en " + s.n + " llegan a donde iban. Algunos se quejan: antes era más entretenido."; }),
    o("Vendérselo (" + g_(28) + ")", () => { OR(g_(28)); return "Paga " + g_(28) + ". Tú lo sabes de memoria. Él lo cuelga en la pared y, por primera vez, le dan ganas de salir."; }, "Ganas " + g_(28))])]); });
T("pzarbol", 6, "hacha", s => s.pop > 50, (s, h) => di("El árbol de la plaza", "En " + s.n + " quieren cortar el árbol de la plaza para ensanchar el camino. Una muchacha se amarró al tronco. El leñador está sentado al lado, comiendo con ella.", [
  p("Hablar con el alcalde", "“Las carretas no caben”, dice. “La suya, por ejemplo.” Es cierto: rozaste la esquina al entrar.", [
    o("Proponer que el camino dé la vuelta", () => { RP(s, 3); I(s, -5); return "Lo dibujas con un palo. Queda una curva. A la semana la gente se cita “en la curva”. Nadie se acuerda de cuando era recto."; }),
    o("Darle la razón", () => { RP(s, 6); I(s, 5); ST(s, "madera", 8); return "Lo cortan. Entran las carretas. En verano no hay dónde esperar a nadie. El alcalde pone un toldo, y no es lo mismo."; }, "Le gustará a quien manda")]),
  p("Hablar con la muchacha", "“Aquí se conocieron mis abuelos”, dice. El leñador deja de masticar. “Los míos también”, dice.", [
    o("Preguntar a los demás", () => { I(s, -7); return "Resulta que ahí se conocieron todos. La mitad de " + s.n + " existe por ese árbol. El alcalde, muy rojo, pide que no se hable más del asunto."; }),
    o("Amarrarte también", () => { I(s, -5); RP(s, -3); suerte(8); return "Al atardecer son treinta. El leñador se amarra solo, con mucha técnica. El alcalde apaga la luz y se va a dormir."; }, "A quien manda no le gustará")]),
  p("Hablar con el leñador", "“Me pagan por cortarlo”, dice. “No me pagan por querer.” Mira el hacha. Mira el árbol.", [
    o("Pagarle por no cortarlo (" + g_(9) + ")", () => { OR(-g_(9)); I(s, -5); suerte(6); return "“Es el trabajo más fácil que he tenido”, dice. Se queda dormido contra el tronco, con la muchacha todavía amarrada."; }, "", P_(g_(9))),
    o("Pedirle una sola rama", () => { G("madera", 2); I(s, -3); return "Corta la que estorbaba. Con eso pasan las carretas. Te da 2 de madera. “¿Nadie lo había pensado?”, preguntas. Nadie contesta."; })])]));
T("pzbanquete", 6, "brindis", s => s.hambre < .1 && s.pop > 100, (s, h) => di("No estabas en la lista", "En " + s.n + " hay un banquete privado. Por error te anuncian con el nombre de otra persona. Se ponen de pie. Esperaban a esa persona hace años.", [
  p("Entrar como si nada", "Te sientan en la cabecera. “Cuéntenos del viaje”, dicen. Una señora te mira con los ojos muy finos.", [
    o("Contar uno tuyo", () => { SO(s, 1); I(s, -3); RP(s, 3); return "Cuentas uno de verdad. Se quedan sin comer. La señora de los ojos finos te dice al irte: “Él nunca fue tan entretenido”."; }),
    p("Mantener el personaje", "“¿Y su pierna?”, pregunta el dueño de casa. Todos te miran la pierna.", [
      o("Cojear", () => { if (h(1) < .5) { OR(g_(26)); return "Suspiros. Te pagan una deuda vieja que no era contigo: " + g_(26) + ". Sales cojeando y sigues cojeando dos calles, por respeto."; } RP(s, -4); return "“Era el brazo”, dice la señora. Hay un silencio de nueve platos. Sales por la cocina, con un pastel."; }, "Es una apuesta"),
      o("“Ya casi ni me acuerdo”", () => { suerte(6); RP(s, 2); return "“¡Qué entereza!”, dicen. Brindan por tu pierna. Comes por tres. La señora te guiña un ojo: ella tampoco es quien dicen."; })])]),
  p("Aclarar el error", "Se oye un cubierto caer. El dueño de casa se sienta muy despacio. “Entonces no viene”, dice.", [
    o("Quedarte a hacerles compañía", () => { RP(s, 5); I(s, -4); suerte(7); return "La silla se queda ocupada, al menos. Hablan de él hasta tarde. Al final parece que hubiera venido."; }),
    o("Ofrecerte a buscarlo", () => { suerte(6); RP(s, 3); return "Te dan un nombre y un retrato. Dos pueblos más allá alguien te dice que murió, riéndose, hace mucho. Se los escribes. Agradecen la parte de la risa."; })]),
  p("Dar el nombre de quien venía detrás", "Detrás venía un cartero. Lo sientan en la cabecera. Le ponen una servilleta. Él mira el pavo. Te mira a ti.", [
    o("Asentirle con la cabeza", () => { I(s, -5); return "Se queda. Come. Reparte las cartas ahí mismo, con mucha solemnidad. Lo invitan todos los años."; }),
    o("Entrar como su ayudante", () => { I(s, -3); animo(2); return "Comen los dos. Inventan un idioma. A los postres ya no saben cuál de ustedes era el importante. " + G("pan", 3); })])]));
T("pzcampana", 6, "campana", s => s.pop > 70, (s, h) => { const f = h(1) < .5; return di("Suena sola", "De noche, la campana de " + s.n + " suena sola. Tres golpes. La gente se asoma y nadie quiere subir. “Es una señal”, dicen. No se ponen de acuerdo en cuál.", [
  p("Subir a la torre", f ? "Arriba hay un búho enorme. Se posa en la cuerda, se balancea y suena. Se nota que le encanta." : "Arriba hay un niño en camisa de dormir. Está dormido. Tira de la cuerda y sonríe.", [
    o(f ? "Dejarlo tranquilo" : "Bajarlo en brazos", () => { RP(s, 5); suerte(8); return f ? "Bajas y dices que no viste nada. Queda como señal de buena suerte. Lo es, para los ratones no." : "No despierta. Pesa poco. Lo acuestas. Al otro día cuenta que soñó que era importante."; }),
    o("Amarrar la cuerda", () => { I(s, -2); RP(s, 3); return "Duermen todos. A la noche siguiente, a la misma hora, se despiertan solos y esperan. No suena. Tardan en volver a dormirse."; })]),
  p("Decir que es buena señal", "“¿De qué?”, preguntan cien personas en camisa de dormir.", [
    o("“De que hay que hacer una fiesta”", () => { I(s, -9); return "Sacan mesas. A las tres de la mañana hay baile. La campana vuelve a sonar y brindan por ella."; }),
    o("“De lluvia”", () => { if (h(2) < .5) { RP(s, 5); SO(s, 3); return "Llueve. Esa misma noche. Te miran con la boca abierta y el agua entrando."; } I(s, 2); return "No llueve. Hay gente con baldes hasta el jueves."; }, "Puede que aciertes")]),
  p("Preguntar cuándo empezó", "“Desde que murió el campanero”, dice alguien. Se arropan un poco más. Una viuda, atrás, no dice nada.", [
    o("Acompañar a la viuda a su casa", () => { suerte(11); I(s, -3); return "“Él tocaba tres para avisarme que ya bajaba”, dice. En la puerta deja el farol encendido. Que sea lo que sea, dice, pero que no llegue a oscuras."; }),
    o("Proponer un campanero nuevo", () => { RP(s, 5); I(s, -2); return "Se ofrece una muchacha. Toca al alba, al mediodía y a la noche. La de las tres de la mañana no la toca nadie, y sigue sonando."; })])]); });
Q.registrar(REG);
raiz.QPS = { REG, hizo, cam, usa, CON, H: { o, p, T, Z, di, arma, z, at, SOE } };
if (typeof module !== "undefined") module.exports = raiz.QPS;
})(typeof window !== "undefined" ? window : globalThis);
