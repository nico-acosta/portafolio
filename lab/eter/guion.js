/* Guion de Éter, Capítulo 1: diálogos, misiones y escenas. Cada guion es una lista de órdenes. */
(function (raiz) {
  "use strict";
  var E = raiz.Eter = raiz.Eter || {};
  var d = function (q, s) { return { t: "d", q: q, s: s }; };
  var n = function (s) { return { t: "d", q: "", s: s }; };
  var f = function (k) { return { t: "set", f: k }; };
  var si = function (c, y, no) { return { t: "si", c: c, y: y, n: no || [] }; };
  var op = function () { return { t: "op", ops: Array.prototype.slice.call(arguments) }; };
  var G = {};
  var MAREN = "Maren", YSO = "Ysolde", ORS = "Orsen", BRA = "Brann";

  G.intro = [
    n("Villa Brasa vive del éter: el brillo azul que duerme en los cristales de la Mina Vieja. Mueve las pistolas, enciende los faroles y calienta las forjas."),
    n("Pero desde hace semanas los cristales se apagan uno a uno. Tú, Maren, eres artífice: arreglas lo que otros dan por perdido."),
    d("", "El alcalde Orsen te mandó llamar. Habla con él en su casa, la del norte de la plaza."),
    { t: "obj", s: "Habla con el alcalde Orsen (casa al norte de la plaza)." }
  ];
  G.cartel_plaza = [n("VILLA BRASA. Población 212. \"Aquí el éter nunca se apaga.\""), si("f:carta", [n("Alguien tachó la palabra \"nunca\".")])];
  G.guardia_puerta = [
    si("f:carta", [
      d("Guardia", "Con la carta del alcalde, puedes pasar. Mantén la pistola cargada: el Bosque Sombrío ya no es seguro."),
      n("Los guardias abren la barricada."), f("puerta"),
      { t: "obj", s: "Cruza el Bosque Sombrío (al este) hasta la Mina Vieja." }
    ], [
      d("Guardia", "Alto. Órdenes del alcalde: nadie sale al bosque sin permiso. Hay bandidos en el camino."),
      d("Guardia", "Habla con Orsen. Vive al norte de la plaza.")
    ])
  ];
  G.aldeano_mina = [
    d("Aldeano", "Los faroles de la plaza parpadean cada noche. Mi abuelo decía que el éter de la mina era eterno..."),
    d("Aldeano", "Ya no. Los mineros dicen que algo ahí abajo lo está chupando.")
  ];
  G.aldeana_plaza = [
    d("Aldeana", "¿Vas al bosque? Ten cuidado. Un tal Garra Roja manda a unos bandidos que cobran peaje a todo el mundo."),
    d("Aldeana", "Antes eran ladrones de gallinas. Ahora tienen pistolas buenas, de las caras.")
  ];
  G.anciano_eter = [
    d("Anciano", "El éter es la sangre de la tierra, muchacha. Refinado, hace que la pólvora no falle y que el acero brille."),
    d("Anciano", "Pero la tierra no da sangre para siempre. Mi consejo: si algo se apaga, averigua por qué antes de culpar a nadie.")
  ];
  G.orsen = [
    si("f:cap1_fin", [
      d(ORS, "Gracias a ti Villa Brasa sigue en pie. El sello del Duque Varek... esto es más grande que unos bandidos."),
      d(ORS, "Cuando estés lista, el camino al Castillo de Alba está abierto. Falta poco para el siguiente capítulo."),
      d(ORS, "Ah, y la caballera Ysolde pasó por aquí. Dijo que te esperaría en el camino al castillo.")
    ], [
      si("f:sello", [
        d(ORS, "¡Estás viva! ¿Y esa cera? ..."),
        d(ORS, "El sello personal del Duque Varek. Entonces es verdad: alguien de arriba se llevó el éter de nuestra mina."),
        d(ORS, "Toma tu paga, 150 de oro. Te la ganaste con creces."),
        { t: "oro", n: 150 }, f("cap1_fin"), { t: "obj", s: "Capítulo 1 completo. Puedes terminar misiones pendientes." },
        { t: "capitulo", s: "Fin del Capítulo 1|Continuará: El Castillo de Alba" }
      ], [
        si("f:carta", [
          d(ORS, "Cruza el Bosque Sombrío hasta la Mina Vieja. Los bandidos de Garra Roja cierran el camino."),
          d(ORS, "Si encuentras la forma de reactivar la mina, Villa Brasa te lo agradecerá.")
        ], [
          d(ORS, "Maren, gracias por venir. Mira esa ventana: los cristales de la plaza están casi apagados."),
          d(ORS, "La Mina Vieja es nuestra fuente de éter. Algo anda mal allá abajo y nadie vuelve a decirme qué."),
          d(ORS, "Los bandidos cierran el camino por el Bosque Sombrío, pero tú sabes arreglar máquinas y manejar una pistola."),
          op(["Cuenta conmigo.", [
            d(MAREN, "Cuenta conmigo, alcalde. Veré qué le pasa a esa mina."),
            d(ORS, "Esta carta te abrirá la barricada del este. Y no te vayas sin pasar por la forja: Brann te dará buen acero."),
            { t: "dar", i: "carta_orsen", n: 1 }, f("carta"),
            { t: "obj", s: "Pasa la barricada del este y cruza el Bosque Sombrío." }
          ]], ["Necesito pensarlo.", [d(ORS, "Entiendo, pero el tiempo corre. La carta te espera cuando estés lista.")]])
        ])
      ])
    ])
  ];
  G.brann = [
    d(BRA, "¡Maren! Mi mejor cliente y mi peor deudora."),
    si("f:brann_hecho", [d(BRA, "Ese arcabuz es mi mejor trabajo. No lo estropees.")], [
      si("i:mineral", [
        d(BRA, "¡Eso es Mineral Neón! Dame un momento..."), n("Brann forja durante un rato. El yunque suelta chispas azules."),
        d(BRA, "Aquí está: el Arcabuz Neón, 8 balas y tiro limpio. Va por la casa."),
        { t: "quitar", i: "mineral" }, { t: "dar", i: "arcabuz_neon", n: 1 }, f("brann_hecho"), { t: "xp", n: 60 }
      ], [
        si("f:q_brann", [d(BRA, "El Mineral Neón está en un cofre de la sala noroeste de la Mina Vieja. Tráelo y te forjo algo especial.")], [])
      ])
    ]),
    op(["Comprar y vender", [{ t: "tienda", id: "forja" }]],
      ["Hablar", [
        d(BRA, "Con el éter fallando, mis forjas apenas calientan. Si me traes Mineral Neón de la Mina Vieja, forjo algo para ti."),
        f("q_brann")
      ]], ["Nada, gracias.", []])
  ];
  G.posadero = [
    d("Posadero", "Bienvenida a El Fuelle. Cama caliente, sopa y ni una pregunta."),
    op(["Descansar (10 de oro)", [
      si("o:10", [{ t: "oro", n: -10 }, { t: "curar" }, { t: "guardar" }, n("Duermes como una piedra. Te despiertas con las fuerzas renovadas. (Partida guardada)")],
        [d("Posadero", "Sin oro, no hay cama. Lo siento.")])
    ]], ["Charlar", [d("Posadero", "Anoche un viajero dijo que vio a una caballera de armadura plateada en el bosque. Sola, contra una banda.")]], ["Nada.", []])
  ];
  G.viajero_posada = [d("Viajero", "Vine por el éter, pero aquí hay más sombras que luz. Si vas al este, no te separes del sendero.")];
  G.madre_nino = [
    si("f:gato_devuelto", [d("Mira", "Gracias por traer a Chispita. Mi hijo no para de sonreír.")], [
      d("Mira", "Mi hijo Tilo no deja de llorar. Su gato Chispita se escapó hacia el bosque y yo no puedo ir a buscarlo."),
      d("Mira", "Si lo ves, tiene la cola brillante. Ya sabrás: se pegó un trozo de cristal.")
    ])
  ];
  G.nino_gato = [
    si("f:gato_devuelto", [d("Tilo", "¡Chispita duerme en mi cama! Es la mejor.")], [
      si("i:gato", [
        d("Tilo", "¡CHISPITA! ¡Lo trajiste!"), d("Tilo", "Toma, es todo lo que tengo..."),
        { t: "quitar", i: "gato" }, { t: "dar", i: "tonico", n: 2 }, { t: "oro", n: 30 }, { t: "xp", n: 45 }, f("gato_devuelto"),
        n("Misión completada: El gato perdido.")
      ], [
        d("Tilo", "Mi gato Chispita se perdió en el bosque. Tiene la cola brillante... ¿lo buscas?"), f("q_gato"),
        { t: "obj", s: "Busca a Chispita, el gato de Tilo, en el Bosque Sombrío (rama sur)." }
      ])
    ])
  ];
  G.tendero = [d("Tendero", "¿Qué te ofrezco?"), op(["Comprar y vender", [{ t: "tienda", id: "general" }]], ["Nada.", []])];

  /* ---- Bosque ---- */
  G.mudo = [];
  G.ysolde_emboscada = [
    n("Disparos entre los árboles. Una mujer de armadura plateada lucha de espaldas a un tronco, rodeada."),
    d("Ysolde", "¡Fuera de aquí! ¡Soy de la Guardia del Duque!"),
    d("Bandido", "Aquí no hay duque que valga. ¡Suelta la espada!"),
    d(MAREN, "(Si tiro ahora, tendrán que mirar para otro lado.)"),
    { t: "pelea", enem: ["bandido_h"], fondo: "bosque", sinHuir: true, ganar: [
      d("Ysolde", "Buen disparo. Pensé que me tocaba pelear hasta el último cartucho."),
      d("Ysolde", "Soy Ysolde, caballera de la Guardia. Seguía el rastro de la banda de Garra Roja: roban éter de las caravanas."),
      d(MAREN, "Yo voy a la Mina Vieja. El éter se apaga y alguien tiene que ver por qué."),
      d("Ysolde", "Entonces vamos juntas hasta el campamento de Garra Roja, al este, pasando el puente. Ahí está la llave de la mina."),
      { t: "unir", pj: "ysolde" }, f("ysolde_unida"), { t: "ocultar", id: "ysolde_npc" }, { t: "ocultar", id: "bandido_y1" }, { t: "ocultar", id: "bandido_y2" },
      n("¡Ysolde se une al grupo!"),
      { t: "obj", s: "Sigue el sendero al este, cruza el puente y llega al campamento de Garra Roja." }
    ] }
  ];
  G.campamento_entrada = [
    f("camp_visto"),
    n("Entre los árboles aparece el campamento: tiendas remendadas, una fogata y varios hombres armados. En el centro, un hombre de sombrero rojo se limpia la pistola."),
    d("Ysolde", "Es él. Garra Roja. Si lo derrotamos, la mina vuelve a estar abierta."),
    d(MAREN, "Descansa antes. Hay un cristal verde al norte del sendero que cura y guarda tu partida.")
  ];
  G.bandido_camp = [
    d("Bandido", "¡Alto! ¿Quién os manda?"),
    { t: "pelea", enem: ["bandido", "bandido"], fondo: "bosque", ganar: [{ t: "ocultar", id: "$npc" }, n("El bandido huye entre las tiendas.")] }
  ];
  G.garra_roja = [
    d("Garra Roja", "¿Una guardia y una artífice? Qué mal día para meterse en mi bosque."),
    d(MAREN, "Venimos por la llave de la mina."),
    d("Garra Roja", "¿La llave? La tengo aquí. Y no os la vais a llevar. ¡A ellas!"),
    { t: "pelea", enem: ["garra"], jefe: true, fondo: "bosque", ganar: [
      n("Garra Roja cae de rodillas, sin aire."),
      d("Garra Roja", "Está bien, está bien... me rindo. No éramos tan malos. Nos pagaban por cerrar el camino de la mina."),
      d(MAREN, "¿Quién?"),
      d("Garra Roja", "Un hombre de capa negra con un sello de cera. No dijo su nombre. Solo que nadie debía llegar al fondo."),
      d("Ysolde", "Un sello... Hay que decidir qué hacemos con él."),
      op(["Entregarlo a la Guardia.", [
        d(MAREN, "Ysolde, llévalo a Villa Brasa. Que responda ante el alcalde."),
        d("Ysolde", "Con gusto. La Guardia paga por esta captura."), { t: "oro", n: 100 }, f("capitan_entregado")
      ]], ["Dejarlo ir.", [
        d(MAREN, "Lárgate. Si te vuelvo a ver cobrando peajes, no habrá segunda vez."),
        d("Garra Roja", "Me debes una, artífice."), f("perdono_capitan"),
        d("Ysolde", "No me gusta, pero la llave es lo que importa. Yo informaré a la Guardia de lo que pasó aquí.")
      ]]),
      { t: "dar", i: "llave_mina", n: 1 }, f("garra_vencido"), n("Obtienes la Llave de la Mina."),
      d("Ysolde", "Tu camino sigue hacia la mina; el mío, de vuelta al cuartel. Si el sello es del Duque, el Duque tiene que oírlo de mí."),
      d(MAREN, "Ten cuidado, Ysolde. Gracias por la ayuda."),
      d("Ysolde", "Tú ten cuidado, artífice. Nos volveremos a ver."),
      { t: "salir", pj: "ysolde" }, f("ysolde_fuera"), n("Ysolde se marcha. Vuelves a estar sola."),
      { t: "obj", s: "Con la llave, entra a la Mina Vieja (puerta al noreste del bosque)." },
      { t: "ocultar", id: "bandido_c1" }, { t: "ocultar", id: "bandido_c2" }
    ] }
  ];
  G.gato_chispita = [
    si("i:gato", [n("Chispita ya está contigo.")], [
      si("f:gato_devuelto", [n("Chispita duerme en casa.")], [
        n("Un gatito se frota contra tus botas. Tiene la cola pegada a un trocito de cristal que brilla."),
        d(MAREN, "Hola, Chispita. Tilo te espera en casa."),
        { t: "dar", i: "gato", n: 1 }, f("gato_encontrado"), { t: "obj", s: "Devuelve a Chispita a Tilo, en Villa Brasa." }, { t: "tile", m: "bosque", x: 8, y: 28, tile: "hierba_oscura" }
      ])
    ])
  ];
  G.cristal_guardar = [n("El cristal late con una luz verde. Te sientes renovada."), { t: "curar" }, { t: "guardar" }, n("(Partida guardada)")];

  /* ---- Mina ---- */
  function rele(k, m, x, y) {
    return [si("f:" + k, [n("El relé ya está activo.")], [
      n("Giras la palanca. El relé zumba y se enciende con luz verde."), f(k), { t: "tile", m: m, x: x, y: y, tile: "rele_on" },
      si("f:r1&f:r2&f:r3", [
        n("Un chirrido metálico retumba al norte. ¡La reja se abrió!"), f("reja_abierta"),
        { t: "tile", m: "mina1", x: 21, y: 8, tile: "reja_abierta" }, { t: "tile", m: "mina1", x: 22, y: 8, tile: "reja_abierta" },
        { t: "obj", s: "La reja de la mina se abrió. Busca las escaleras al norte." }
      ], [n("Todavía faltan relés por activar.")])
    ])];
  }
  G.rele_1 = rele("r1", "mina1", 33, 10); G.rele_2 = rele("r2", "mina1", 3, 3); G.rele_3 = rele("r3", "mina1", 31, 24);
  G.aviso_jefe = [
    f("aviso_jefe"), n("El suelo vibra con un latido grave, mecánico, que sube desde abajo."),
    d(MAREN, "(Eso no es un animal. Es una máquina.)"),
    d(MAREN, "Hay un cristal de guardado detrás de mí. Descansa y prepara tus objetos antes de bajar.")
  ];
  G.recolector = [
    n("En el centro de la sala, una máquina enorme succiona hilos de luz azul de las paredes. Un núcleo magenta late en su pecho."),
    d(MAREN, "El Recolector... Está drenando el éter de la mina."),
    d(MAREN, "Hay que desconectarlo. Aunque sea a balazos."),
    { t: "pelea", enem: ["recolector"], jefe: true, fondo: "jefe", ganar: [
      n("El núcleo del Recolector-7 se apaga con un largo suspiro. Los hilos de luz regresan a los cristales."),
      f("recolector_vencido"),
      n("Entre sus engranajes brilla un pequeño sello de cera con una corona grabada. Lo tomas."),
      { t: "dar", i: "sello_varek", n: 1 }, f("sello"),
      d(MAREN, "La corona del Duque Varek. Esta máquina no es cosa de bandidos..."),
      d(MAREN, "Alguien la instaló aquí para vaciar el éter de Villa Brasa."),
      { t: "obj", s: "Vuelve a Villa Brasa y muéstrale el sello al alcalde Orsen." },
      { t: "ocultar", id: "recolector" }, { t: "tp", m: "alcalde", x: 5, y: 8, d: "up" }
    ] }
  ];
  G.recolector_inicio = G.recolector;
  E.Guion = G;
  if (typeof module !== "undefined") module.exports = G;
})(typeof window !== "undefined" ? window : globalThis);
