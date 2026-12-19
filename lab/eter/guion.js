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
    si("f:recolector_vencido", [
      d("Aldeano", "¡Los faroles ya no parpadean! Mi abuelo tenía razón: el éter volvió a su cauce."),
      d("Aldeano", "Dicen que fuiste tú quien bajó a la mina. Esta noche la plaza invita.")
    ], [
      d("Aldeano", "Los faroles de la plaza parpadean cada noche. Mi abuelo decía que el éter de la mina era eterno..."),
      d("Aldeano", "Ya no. Los mineros dicen que algo ahí abajo lo está chupando.")
    ])
  ];
  G.aldeana_plaza = [
    si("f:colmillos_hecho", [d("Aldeana", "¿Te sienta bien el anillo? Mi hijo dice que pareces una cazadora de verdad.")], [
      si("f:q_colmillos", [
        si("i:colmillo:3", [
          d("Aldeana", "¡Tres colmillos! Con esto tendré amuletos para todo el barrio. Toma, este lo hice para ti."),
          { t: "quitar", i: "colmillo", n: 3 }, { t: "oro", n: 60 }, { t: "dar", i: "anillo_colmillo", n: 1 }, { t: "xp", n: 34 }, f("colmillos_hecho"), { t: "jingle", s: "mision" },
          n("Misión completada: Colmillos para la aldeana.")
        ], [d("Aldeana", "Aún no tienes tres colmillos de lobo. Los lobos del bosque los sueltan a veces.")])
      ], [
        si("f:garra_vencido", [d("Aldeana", "Ya no cobran peaje en el camino. ¡Qué alivio!")], [
          d("Aldeana", "¿Vas al bosque? Ten cuidado. Un tal Garra Roja manda a unos bandidos que cobran peaje a todo el mundo."),
          d("Aldeana", "Antes eran ladrones de gallinas. Ahora tienen pistolas buenas, de las caras.")
        ]),
        d("Aldeana", "Los lobos me tienen sin dormir. Si me traes tres colmillos de lobo, te regalo un amuleto que hice."),
        op(["Cuenta con ello.", [d(MAREN, "Tres colmillos. Entendido."), f("q_colmillos")]], ["Ahora no.", []])
      ])
    ])
  ];
  G.anciano_eter = [
    d("Anciano", "El éter es la sangre de la tierra, muchacha. Refinado, hace que la pólvora no falle y que el acero brille."),
    si("f:cap1_fin", [d("Anciano", "El sello del Duque... Mala señal. Cuando el hielo cruje, es que hay un peso arriba.")], [
      d("Anciano", "Pero la tierra no da sangre para siempre. Mi consejo: si algo se apaga, averigua por qué antes de culpar a nadie.")
    ])
  ];
  G.guardia_plaza = [
    si("f:capitan_entregado", [d("Guardia", "Garra Roja está en la celda. No para de preguntar por su sombrero.")], [
      si("f:perdono_capitan", [d("Guardia", "Dicen que dejaste ir a Garra Roja. No pregunto, pero lo estamos vigilando.")], [d("Guardia", "El camino del bosque está más tranquilo.")])
    ])
  ];
  G.ysolde_plaza = [
    si("f:ysolde_regalo", [
      si("f:capitan_entregado", [d("Ysolde", "Garra Roja habló en el interrogatorio: el sello es del Duque. Lo llevaré yo misma a la capital cuando esto termine.")], [d("Ysolde", "Sigo pensando que lo dejaste ir. Pero la mina está a salvo, y eso pesa más. Vigilaré el camino.")])
    ], [
      si("f:recolector_vencido", [
        d("Ysolde", "Me enteré de lo del fondo de la mina. Eso no lo hace cualquiera."),
        si("f:capitan_entregado", [d("Ysolde", "Y entregaste a Garra Roja a la ley. La Guardia no olvida eso. Toma, mi insignia de repuesto.")], [d("Ysolde", "Aun si no estoy de acuerdo con cómo acabó lo del bandido, tú cumpliste. Toma, mi insignia de repuesto.")]),
        { t: "dar", i: "insignia_guardia", n: 1 }, f("ysolde_regalo"), n("Obtienes la Insignia de la Guardia.")
      ], [
        si("f:capitan_entregado", [d("Ysolde", "Garra Roja está en la celda. Dice que solo cobraba peaje y que lo contrataron. El sello da vueltas en mi cabeza.")], [d("Ysolde", "Lo dejaste ir. Te seguí la corriente, pero no me quedo tranquila. Cuando termines en la mina, hablamos.")])
      ])
    ])
  ];
  G.garra_libre = [
    si("f:garra_regalo", [d("Garra Roja", "Ando de honrado ahora, artífice. Es aburrido, pero duermo mejor.")], [
      si("f:recolector_vencido", [
        d("Garra Roja", "¡Bajaste hasta el fondo y volviste! Eso merece algo. Es mi pañuelo de la suerte; a mí me falló."),
        { t: "dar", i: "panuelo_rojo", n: 1 }, f("garra_regalo"), n("Obtienes el Pañuelo Rojo.")
      ], [
        si("f:garra_tip", [
          si("f:s_tronco", [d("Garra Roja", "Cuando salgas de la mina, ven a verme. Tengo algo para ti.")], [d("Garra Roja", "Acuérdate: un tronco hueco, al oeste del bosque. Algo brillaba adentro. Yo nunca metí la mano.")])
        ], [
          d("Garra Roja", "Artífice. Dije que te debía una. Toma, tres granadas: sirven para algo más que pelear."),
          { t: "dar", i: "granada", n: 3 }, f("garra_tip"),
          d("Garra Roja", "Y un dato: en el bosque, al oeste, hay un tronco hueco. Algo brilla adentro. Nunca me atreví a meter la mano.")
        ])
      ])
    ])
  ];
  G.minero_plaza = [d("Minero", "¡Las luces volvieron! Mañana bajamos otra vez. Gracias por lo que hiciste ahí abajo.")];
  G.nino_juego = [d("Tilo", "Chispita y yo jugamos a ser artífices. Él es el ayudante, claro."), d("Tilo", "¡Cuando sea grande tendré una pistola como la tuya!")];
  G.orsen = [
    si("f:cap1_fin", [
      d(ORS, "Gracias a ti Villa Brasa sigue en pie. El sello del Duque Varek... esto es más grande que unos bandidos."),
      d(ORS, "El camino al oeste, hacia el Castillo de Alba, ya está abierto. Los guardias de la salida te dejarán pasar."),
      d(ORS, "Ysolde dice que conoce cómo se mueve la gente de Varek. Escúchala, y lleva pociones: el camino es largo.")
    ], [
      si("f:sello", [
        d(ORS, "¡Estás viva! ¿Y esa cera? ..."),
        d(ORS, "El sello personal del Duque Varek. Entonces es verdad: alguien de arriba se llevó el éter de nuestra mina."),
        d(ORS, "Toma tu paga, 150 de oro. Te la ganaste con creces."),
        { t: "oro", n: 150 }, f("cap1_fin"), { t: "obj", s: "Sal de Villa Brasa por el oeste y sigue el camino hasta el Castillo de Alba." }, { t: "jingle", s: "mision" },
        d(ORS, "Villa Brasa te debe mucho. Ve a Alba: si el éter se fue hacia allá, ahí está la respuesta.")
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
        { t: "quitar", i: "mineral" }, { t: "dar", i: "arcabuz_neon", n: 1 }, f("brann_hecho"), { t: "jingle", s: "mision" }, { t: "xp", n: 45 }
      ], [
        si("f:q_brann", [d(BRA, "El Mineral Neón está en un cofre de la sala noroeste de la Mina Vieja. Tráelo y te forjo algo especial.")], [])
      ])
    ]),
    op(["Comprar y vender", [{ t: "tienda", id: "forja" }]],
      ["Mejorar equipo", [
        si("f:brann_hecho", [d(BRA, "Tráeme esquirlas de éter y oro, y le saco más filo a lo que lleves."), { t: "mejorar" }], [
          d(BRA, "Mejorar equipo... Primero trae el Mineral Neón, y hablamos de esquirlas.")
        ])
      ]],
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
    ]], ["Charlar", [si("f:recolector_vencido", [d("Posadero", "Desde que volvió la luz hay hasta cola en la barra. Hoy invita la casa... a medias.")], [d("Posadero", "Anoche un viajero dijo que vio a una caballera de armadura plateada en el bosque. Sola, contra una banda.")])]], ["Nada.", []])
  ];
  G.viajero_posada = [
    si("f:viajero_curado", [d("Tobías", "Ya no me arde la frente. Si pasas por el Castillo de Alba, pregunta por Tobías el viajero.")], [
      si("f:q_viajero", [
        si("i:antidoto", [
          d("Viajero", "¡Un antídoto! Me llamo Tobías, y te debo una."),
          { t: "quitar", i: "antidoto" }, { t: "dar", i: "cartucho", n: 3 }, { t: "oro", n: 25 }, { t: "xp", n: 22 }, f("viajero_curado"), { t: "jingle", s: "mision" },
          n("Misión completada: El viajero enfermo.")
        ], [d("Viajero", "El almacén debería vender antídotos... Esto no aguanta mucho más.")])
      ], [
        d("Viajero", "Vine por el éter, pero aquí hay más sombras que luz. Si vas al este, no te separes del sendero."),
        d("Viajero", "Me picó algo en el camino y el veneno no se me va. Un Antídoto me salvaría."),
        op(["Te traigo uno.", [f("q_viajero")]], ["Suerte.", []])
      ])
    ])
  ];
  G.madre_nino = [
    si("f:gato_devuelto", [
      si("f:flores_hecho", [d("Mira", "Tilo pasó la tarde haciendo coronas con las flores. Eres un sol.")], [
        si("f:q_flores", [
          si("i:flor_neon:3", [
            d("Mira", "¡Flores neón! Qué bellas... Toma, es lo mínimo."),
            { t: "quitar", i: "flor_neon", n: 3 }, { t: "dar", i: "tonico", n: 2 }, { t: "oro", n: 35 }, { t: "xp", n: 30 }, f("flores_hecho"), { t: "jingle", s: "mision" },
            n("Misión completada: Flores para Tilo.")
          ], [d("Mira", "Busca tres flores que brillen celeste entre la maleza del bosque. Tilo las vio una vez desde la ventana.")])
        ], [
          d("Mira", "Gracias por traer a Chispita. Mi hijo no para de sonreír."),
          d("Mira", "Ahora sueña con un ramo de flores neón, de esas que brillan en el bosque. ¿Me traerías tres?"),
          op(["Claro.", [f("q_flores")]], ["Luego.", []])
        ])
      ])
    ], [
      d("Mira", "Mi hijo Tilo no deja de llorar. Su gato Chispita se escapó hacia el bosque y yo no puedo ir a buscarlo."),
      d("Mira", "Si lo ves, tiene la cola brillante. Ya sabrás: se pegó un trozo de cristal.")
    ])
  ];
  G.nino_gato = [
    si("f:gato_devuelto", [d("Tilo", "¡Chispita duerme en mi cama! Es la mejor.")], [
      si("i:gato", [
        d("Tilo", "¡CHISPITA! ¡Lo trajiste!"), d("Tilo", "Toma, es todo lo que tengo..."),
        { t: "quitar", i: "gato" }, { t: "dar", i: "tonico", n: 2 }, { t: "oro", n: 30 }, { t: "xp", n: 34 }, f("gato_devuelto"), { t: "jingle", s: "mision" },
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
      { t: "musica", s: "ysolde" }, d("Ysolde", "Buen disparo. Pensé que me tocaba pelear hasta el último cartucho."),
      d("Ysolde", "Soy Ysolde, caballera de la Guardia. Seguía el rastro de la banda de Garra Roja: roban éter de las caravanas."),
      d(MAREN, "Yo voy a la Mina Vieja. El éter se apaga y alguien tiene que ver por qué."),
      d("Ysolde", "Entonces vamos juntas hasta el campamento de Garra Roja, al este, pasando el puente. Ahí está la llave de la mina."),
      { t: "unir", pj: "ysolde" }, f("ysolde_unida"), { t: "ocultar", id: "ysolde_npc" }, { t: "ocultar", id: "bandido_y1" }, { t: "ocultar", id: "bandido_y2" },
      n("¡Ysolde se une al grupo!"),
      { t: "obj", s: "Sigue el sendero al este, cruza el puente y llega al campamento de Garra Roja." }, { t: "musica" }
    ] }
  ];
  G.campamento_entrada = [
    f("camp_visto"), { t: "musica", s: "campamento" },
    n("Entre los árboles aparece el campamento: tiendas remendadas, una fogata y varios hombres armados. En el centro, un hombre de sombrero rojo se limpia la pistola."),
    d("Ysolde", "Es él. Garra Roja. Si lo derrotamos, la mina vuelve a estar abierta."),
    d("Ysolde", "Deberías curar tus puntos de salud y guardar la partida aquí, antes de enfrentarlo.")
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
  /* ---- Secretos ---- */
  function grieta(k, m, x, y) {
    return [si("f:" + k, [], [si("i:granada", [
      { t: "quitar", i: "granada" }, n("Lanzas una Granada a la grieta... ¡BUM! La pared se derrumba y deja ver un hueco."), { t: "tile", m: m, x: x, y: y, tile: "cueva" }, { t: "jingle", s: "secreto" }, f(k)
    ], [n("La pared está agrietada y suena hueca. Una Granada podría abrirla.")])])];
  }
  G.grieta_m1a = grieta("g_m1a", "mina1", 9, 4); G.grieta_m2a = grieta("g_m2a", "mina2", 10, 14); G.grieta_m2b = grieta("g_m2b", "mina2", 24, 19);
  G.puerta_oxidada = [si("f:puerta_ox", [], [si("i:llave_oxidada", [
    { t: "quitar", i: "llave_oxidada" }, n("La Llave Oxidada gira con un chirrido. La puerta cede."), { t: "tile", m: "mina1", x: 6, y: 19, tile: "cueva" }, { t: "jingle", s: "secreto" }, f("puerta_ox")
  ], [n("Una puerta vieja, cerrada con una cerradura oxidada. Necesita una llave.")])])];
  G.arbusto_raro = [si("f:s_arbusto", [], [n("Entre las ramas hay un hueco. Las apartas y se abre un pasaje oculto."), { t: "tile", m: "bosque", x: 14, y: 19, tile: "hierba_oscura" }, { t: "jingle", s: "secreto" }, f("s_arbusto")])];
  G.roca_grande = [si("f:s_roca", [], [si("i:granada", [
    { t: "quitar", i: "granada" }, n("Pones una Granada al pie de la roca y te apartas... ¡BUM! El camino queda libre."), { t: "tile", m: "bosque", x: 26, y: 21, tile: "hierba_oscura" }, { t: "jingle", s: "secreto" }, f("s_roca")
  ], [n("Una roca enorme bloquea el paso hacia un claro. Una Granada podría volarla.")])])];
  G.tronco_hueco = [si("f:s_tronco", [n("El tronco está vacío.")], [
    n("Metes la mano en el hueco del tronco y tocas algo frío."), { t: "dar", i: "llave_oxidada", n: 1 }, f("s_tronco")
  ])];
  function flor(k) { return [si("f:" + k, [n("Ya recogiste esta flor.")], [n("Una flor neón brilla entre la maleza. La recoges con cuidado."), { t: "dar", i: "flor_neon", n: 1 }, f(k)])]; }
  G.flor_1 = flor("fl1"); G.flor_2 = flor("fl2"); G.flor_3 = flor("fl3");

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
  G.mina_pergamino = [
    n("Junto a la entrada hay una caja de provisiones con el sello de Villa Brasa. Dentro hay dos Pergaminos de Retorno: sirven para volver al pueblo si te quedas sin pociones."),
    { t: "dar", i: "pergamino", n: 2 }, f("pergamino_dado"), n("Obtienes 2 Pergaminos de Retorno. Se usan desde Objetos, fuera de combate.")
  ];
  G.aviso_jefe = [
    f("aviso_jefe"), n("El suelo vibra con un latido grave, mecánico, que sube desde abajo."),
    d(MAREN, "(Eso no es un animal. Es una máquina.)"),
    d(MAREN, "Mejor me curo, guardo la partida y preparo mis objetos antes de bajar.")
  ];
  G.recolector = [
    n("En el centro de la sala, una máquina enorme succiona hilos de luz azul de las paredes. Un núcleo magenta late en su pecho."),
    d(MAREN, "El Recolector... Está drenando el éter de la mina."),
    d(MAREN, "Hay que desconectarlo. Aunque sea a balazos."),
    { t: "pelea", enem: ["recolector"], jefe: true, musica: "jefe_final", fondo: "jefe", ganar: [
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

  /* ============ CAPÍTULO 2 ============ */
  G.guardia_oeste = [d("Guardia", "El camino al oeste está cerrado hasta que se arregle lo de la mina. Órdenes del alcalde.")];
  G.cap2_inicio = [
    { t: "titulo", s: "Capítulo 2|El Castillo de Alba" },
    d(MAREN, "El sello del Duque Varek. Y ahora su camino lleva directo a su castillo."),
    d(YSO, "Alba es la ciudad más grande de la región. Si el éter de la mina se fue para allá, ahí habrá pruebas."),
    d(YSO, "Pero ojo: la guardia de Alba responde a Varek, no al Reino. No confíes en un uniforme solo porque se parezca al mío."),
    f("cap2_inicio"), { t: "obj", s: "Sigue el camino al oeste, cruza el río y llega a la ciudad de Alba." }
  ];
  G.mercader_camino = [d("Mercader", "Voy y vengo entre Alba y Villa Brasa. Desde hace unas semanas el camino está lleno de perros de caza del Duque."), { t: "tienda", id: "general" }];
  var DUQ = "Guardia del Duque";
  G.peaje = [
    d(DUQ, "¡Alto! Puente cerrado por orden del Duque. Tasa de éter: 150 de oro por cabeza, o un salvoconducto."),
    d(YSO, "Eso no existe. La Guardia jamás cobró por cruzar un puente."),
    d(DUQ, "Ahora sí. Paguen, o den media vuelta."),
    op(["Pagar 150 de oro.", [si("o:150", [
        { t: "oro", n: -150 }, d(DUQ, "Cruzan bajo su responsabilidad. Y esto, para la puerta de Alba."), { t: "dar", i: "salvoconducto", n: 1 }, n("Obtienes el Salvoconducto del Duque."),
        f("peaje_vencido"), { t: "ocultar", id: "guardia_peaje1" }, { t: "ocultar", id: "guardia_peaje2" }
      ], [d(MAREN, "No me alcanza el oro para esto.")])]],
      ["Abrirnos paso.", [d(YSO, "Ya hemos pagado demasiado en Villa Brasa. Apártense."), { t: "pelea", enem: ["guardia_duque", "guardia_duque"], fondo: "bosque", ganar: [
        n("Los guardias caen. En el bolsillo de uno encuentras un Salvoconducto sellado."), { t: "dar", i: "salvoconducto", n: 1 }, n("Obtienes el Salvoconducto del Duque."), f("peaje_vencido"),
        { t: "ocultar", id: "guardia_peaje1" }, { t: "ocultar", id: "guardia_peaje2" }, { t: "jingle", s: "mision" },
        d(YSO, "Y yo que juré servir a la ley... Ahora la ley la dicta quien cobra por pasar.")
      ] }]],
      ["Todavía no.", [d(MAREN, "Volvamos. Aún no estamos listas.")]])
  ];
  G.tizon = [
    d(MAREN, "Un perro de caza flaco, con el collar roto. Debe ser el de Pip."),
    n("Tizón te huele las manos y mueve la cola. Después sale corriendo hacia el oeste, rumbo a Alba."),
    f("perro_hallado"), { t: "ocultar", id: "tizon" }, { t: "jingle", s: "mision" }
  ];
  G.guardia_puerta_alba = [
    si("i:salvoconducto:1", [
      d(DUQ, "Salvoconducto sellado y en regla. Adelante. Y nada de armas desenfundadas dentro de las murallas."),
      { t: "quitar", i: "salvoconducto" }, f("alba_entrada"), { t: "ocultar", id: "guardia_alba1" }, { t: "ocultar", id: "guardia_alba2" },
      { t: "obj", s: "Averigua en Alba qué se hizo con el éter robado. Empieza por la taberna y el taller del alquimista." }
    ], [d(DUQ, "Alba solo admite a quien trae salvoconducto. Pídanlo en el puente, como todos."), d(YSO, "Lo del puente fue un abuso...")])
  ];
  G.alba_llegada = [
    d(MAREN, "Alba... Brilla toda la ciudad. Los faroles, los estandartes, hasta las fuentes."),
    d(YSO, "Todo ese éter que no llegó a Villa Brasa. Mira cuánto sobra aquí."),
    d(MAREN, "Hay que preguntar. La gente de la taberna sabe más que cualquier guardia."),
    f("alba_visto")
  ];
  G.guardia_castillo = [
    si("f:castillo_abierto", [], [
      d(DUQ, "El castillo no recibe visitas. El Duque Varek solo concede audiencia con cita previa."),
      d(MAREN, "Tenemos un sello suyo. Salió de la mina de Villa Brasa."),
      d(DUQ, "¿Un sello? Entonces tendrán que explicarlo ante el Capitán, no ante mí. Mañana. Hoy no."),
      d(YSO, "Entrar por la puerta principal no va a funcionar. Busquemos otra forma.")
    ])
  ];
  G.guardia_ronda = [d(DUQ, "Circulen. El Duque se preocupa de que Alba esté siempre tranquila y bien iluminada.")];
  G.noble_alba = [
    d("Noble", "¿Visitan Alba? El Duque es un benefactor: gracias a él esta ciudad no se apaga jamás."),
    d("Noble", "Dicen que la mina de Villa Brasa dejó de dar éter, pero aquí no falta ni una lámpara. Cosas de la administración, supongo.")
  ];
  G.cronista_alba = [
    si("f:cronista_hablado", [d("Cronista", "Ya te lo conté todo. Cuando el hielo cruje, es que hay un peso arriba.")], [
      d("Cronista", "Hace treinta años el Duque Varek era un hombre cercano. Después construyó la Cámara del Éter bajo el castillo."),
      d("Cronista", "Nadie la ha visto. Las carretas entran de noche y salen vacías. Dicen que las cloacas pasan justo por debajo."),
      f("cronista_hablado"), { t: "obj", s: "Un cronista habla de la Cámara del Éter bajo el castillo. Las cloacas de Alba podrían llegar hasta allí." }
    ])
  ];
  G.vendedora_alba = [d("Vendedora", "¡Flores del jardín del Duque! Bueno... flores que crecieron cerca del jardín del Duque."), d("Vendedora", "Eso sí: desde que subieron la tasa de éter, hasta las velas cuestan el doble.")];
  G.cartel_alba = [n("ALBA. \"Bajo la luz del Duque, nadie camina a oscuras.\""), si("f:alba_visto", [n("Alguien rayó debajo: \"Pregunta quién paga la luz\".")])];
  G.reja_cloaca = [
    si("f:kael_unido", [
      d("Kael", "La reja de las cloacas. Está sellada con un candado de éter: se abre con ácido de alquimista, no con llaves."),
      d("Kael", "Necesito preparar el ácido. Dame un poco de tiempo y algunos materiales, y mañana abrimos paso.")
    ], [n("Una reja de hierro cubre una entrada a las cloacas. Está sellada con un candado de éter.")])
  ];
  G.pip = [
    si("f:perro_devuelto", [d("Pip", "¡Tizón duerme en mi cama! Ahora tengo un perro y un amigo guardia, jaja.")], [
      si("f:perro_hallado", [
        d("Pip", "¡Tizón volvió solo! Dijo mi mamá que lo habías encontrado tú. ¡Gracias!"),
        { t: "oro", n: 50 }, { t: "dar", i: "granada", n: 2 }, { t: "xp", n: 40 }, f("perro_devuelto"), { t: "jingle", s: "mision" },
        n("Misión completada: El perro de Pip. Recibes 2 Granadas.")
      ], [
        si("f:q_perro", [d("Pip", "¿Has visto a Tizón? Es marrón, flaco, con un collar roto. Se escapó hacia las ruinas del camino.")], [
          d("Pip", "Perdí a Tizón, mi perro. Se escapó cuando los guardias soltaron a los perros de caza."),
          d("Pip", "Seguro se fue a las ruinas del camino, al este. ¿Me ayudas a buscarlo?"),
          op(["Claro.", [d(MAREN, "Lo buscaré en las ruinas del camino."), f("q_perro")]], ["Ahora no.", []])
        ])
      ])
    ])
  ];
  G.tabernera_alba = [
    si("f:lamparas_hecho", [d("Rosalba", "Las lámparas brillan como nunca. Este vaso va por la casa.")], [
      si("f:q_lamparas", [
        si("i:esquirla:2", [
          d("Rosalba", "¡Dos esquirlas! Con esto las lámparas aguantan un mes entero. Toma, te lo ganaste."),
          { t: "quitar", i: "esquirla", n: 2 }, { t: "oro", n: 150 }, { t: "dar", i: "tonico", n: 2 }, { t: "xp", n: 55 }, f("lamparas_hecho"), { t: "jingle", s: "mision" },
          n("Misión completada: Las lámparas de Rosalba.")
        ], [d("Rosalba", "Necesito dos Esquirlas de Éter. Las sueltan algunos bichos de las minas.")])
      ], [
        d("Rosalba", "Bienvenidas a El Alambique. ¡Las lámparas se me apagan cada noche, por culpa de los recortes del Duque!"),
        d("Rosalba", "Si me consiguen dos Esquirlas de Éter, las lámparas aguantan un mes. Les pago bien."),
        op(["Cuenta con ello.", [d(MAREN, "Dos esquirlas. Veré qué puedo hacer."), f("q_lamparas")]], ["Ahora no.", []])
      ])
    ])
  ];
  G.bardo_alba = [
    d("Bardo", "♪ Sube, sube la luz del Duque, baja, baja la bolsa del pueblo... ♪"),
    d("Bardo", "Es una canción vieja. A los guardias no les hace gracia, pero a la gente sí.")
  ];
  G.parroquiano_alba = [
    d("Parroquiano", "Yo trabajaba cargando las carretas del Duque. Siempre de noche, siempre hacia la Cámara."),
    d("Parroquiano", "Dicen que hay un viejo alquimista, Kael, que trabajó allí abajo. Tiene su taller al otro lado de la plaza."),
    { t: "obj", s: "Un parroquiano dice que Kael, un alquimista de la plaza, trabajó en la Cámara del Éter. Visita su taller." }
  ];
  G.tendero_alba = [d("Tendero", "El Emporio de Alba, para servirles. Equipo de la mejor guardia, y a precio de ciudad."), { t: "tienda", id: "emporio_alba" }];
  G.tobias = [
    si("f:botiquin_hecho", [d("Tobías", "Sigo vivo gracias a ti. Pasa cuando quieras.")], [
      si("f:q_botiquin", [
        si("i:pocion:3", [
          d("Tobías", "¡Tres pociones! Ahora sí puedo atender a los heridos de la guardia. Toma, esto es lo mejor que tengo."),
          { t: "quitar", i: "pocion", n: 3 }, { t: "oro", n: 40 }, { t: "dar", i: "talisman_alba", n: 1 }, { t: "xp", n: 65 }, f("botiquin_hecho"), { t: "jingle", s: "mision" },
          n("Misión completada: El botiquín de Tobías. Obtienes el Talismán de Alba.")
        ], [d("Tobías", "Aún me faltan tres pociones para el botiquín.")])
      ], [
        d("Tobías", si_viajero()),
        d("Tobías", "Me quedé sin pociones: la guardia del Duque confiscó mi botica por 'faltar a la tasa'. Si me consigues tres, atiendo a los heridos del barrio."),
        op(["Te las traigo.", [d(MAREN, "Tres pociones. Voy a por ellas."), f("q_botiquin")]], ["Ahora no.", []])
      ])
    ])
  ];
  function si_viajero() { return "Maren, ¿cierto? El viajero de Villa Brasa me habló de ti: dice que le curaste la frente. Gracias a ti ya estoy de pie de nuevo."; }
  G.kael = [
    si("f:sello", [
      d("Kael", "¿Visitas? Pasen, pero sin tocar nada: casi todo explota."),
      d(MAREN, "Buscamos información sobre la Cámara del Éter. Me dijeron que usted trabajó ahí abajo."),
      d("Kael", "Trabajé. Fui aprendiz del Maestro Ardan, alquimista de la corte. Me echaron cuando pregunté a dónde iba tanto éter."),
      d(MAREN, "A Villa Brasa le quitaron el suyo. Salió de la mina. Había una máquina... con este sello."),
      d("Kael", "...El sello personal de Varek. Entonces es cierto. Se lo llevaba todo: la ciudad no es luz, es un saqueo a quien no puede quejarse."),
      d("Kael", "Conozco la ruta hasta la Cámara: pasa por las cloacas. Necesitaré ir con ustedes: yo sé abrir lo que está cerrado."),
      d(YSO, "No esperaba un tercer aliado. Pero te prefiero a ti que a la guardia."),
      { t: "unir", pj: "kael" }, f("kael_unido"), { t: "ocultar", id: "kael" }, { t: "jingle", s: "mision" },
      n("Kael se une al grupo."),
      d("Kael", "Primero hay que preparar el ácido para la reja de las cloacas. Descansen, equípense en el Emporio, y vuelvan a hablarme cuando estén listas."),
      { t: "obj", s: "Kael se une al grupo. Equípate en Alba y termina las misiones de la ciudad; luego se abrirá el camino por las cloacas." }
    ], [d("Kael", "No hay visitas hoy. Salvo que traigas algo que me interese... un sello, una carta. Algo del Duque.")])
  ];
  E.Guion = G;
  if (typeof module !== "undefined") module.exports = G;
})(typeof window !== "undefined" ? window : globalThis);
