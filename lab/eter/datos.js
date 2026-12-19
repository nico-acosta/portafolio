/* Datos de Éter: personajes, habilidades, objetos, equipo, enemigos y tiendas (Capítulo 1). */
(function (raiz) {
  "use strict";
  var E = raiz.Eter = raiz.Eter || {};
  var D = {};
  D.NIVEL_MAX = 14;
  /* crecimiento: base en nivel 1 + por nivel */
  D.PERSONAJES = {
    maren: { id: "maren", nombre: "Maren", clase: "Artífice", sprite: { pelo: "7", ropa: "b", ropa2: "B", gafas: 1, arma: 1, piel: "s", botas: "6" }, armas: ["pistola"],
      base: { hp: 40, ep: 14, atk: 6, def: 3, mag: 7, spd: 9, lck: 6 }, crece: { hp: 7, ep: 3.5, atk: 1.3, def: 1, mag: 1.5, spd: .8, lck: .4 },
      hab: [["trampa_chispa", 2], ["parche", 3], ["granada_eter", 7]],
      eq: { arma: "pistola_chispa", armadura: "chaleco_cuero", acc: null } },
    ysolde: { id: "ysolde", nombre: "Ysolde", clase: "Caballera", sprite: { pelo: "R", ropa: "e", ropa2: "E", armadura: 1, capa: "R", piel: "s", botas: "E" }, armas: ["espada"],
      base: { hp: 56, ep: 10, atk: 9, def: 6, mag: 3, spd: 7, lck: 4 }, crece: { hp: 9.5, ep: 2.6, atk: 1.8, def: 1.4, mag: .8, spd: .6, lck: .3 },
      hab: [["muro_escudo", 2], ["voz_mando", 6]],
      eq: { arma: "espada_guardia", armadura: "cota_malla", acc: null } },
    kael: { id: "kael", nombre: "Kael", clase: "Alquimista", sprite: { pelo: "5", ropa: "L", ropa2: "g", delantal: 1, gafas: 1, capa: "C", piel: "S", botas: "6" }, armas: ["baston"],
      base: { hp: 38, ep: 24, atk: 4, def: 3, mag: 9, spd: 8, lck: 5 }, crece: { hp: 6.5, ep: 4.5, atk: .8, def: .9, mag: 1.9, spd: .7, lck: .4 },
      hab: [["frasco_acido", 1], ["elixir_alba", 3], ["bruma_torpe", 6]],
      eq: { arma: "baston_eter", armadura: "chaleco_cuero", acc: null } }
  };
  /* habilidades: tipo fis|mag, p = multiplicador, obj: e (un enemigo) | E (todos) | a (un aliado) | A (todos aliados) | y (uno mismo) */
  D.HAB = {
    disparo_certero: { nombre: "Disparo Certero", desc: "Tiro preciso. Nunca falla. Cuesta 2 PE.", tipo: "fis", p: 1.9, balas: 1, ep: 2, obj: "e", sinFallo: 1, anim: "disparo" },
    trampa_chispa: { nombre: "Trampa de Chispa", desc: "Descarga eléctrica. Puede aturdir.", tipo: "mag", p: 1.5, ep: 5, obj: "e", elem: "rayo", est: ["aturdido", .45], anim: "rayo" },
    parche: { nombre: "Parche", desc: "Cura a un aliado.", tipo: "cura", p: 2.2, base: 14, ep: 6, obj: "a", anim: "cura" },
    sobrecarga: { nombre: "Sobrecarga Neón", desc: "Dispara todo el cargador de éter.", tipo: "fis", p: 3.2, balas: 2, ep: 8, obj: "e", elem: "eter", anim: "disparo" },
    granada_eter: { nombre: "Granada de Éter", desc: "Explosión a todos los enemigos.", tipo: "mag", p: 1.7, ep: 14, obj: "E", elem: "eter", anim: "explosion" },
    tajo_neon: { nombre: "Tajo Neón", desc: "Corte cargado de éter.", tipo: "fis", p: 1.8, ep: 4, obj: "e", elem: "eter", anim: "tajo" },
    muro_escudo: { nombre: "Muro de Escudo", desc: "Sube la defensa del grupo.", tipo: "buff", ep: 6, obj: "A", est: ["defup", 1], dur: 3, anim: "escudo" },
    estocada_rayo: { nombre: "Estocada Rayo", desc: "Embestida eléctrica. Puede aturdir.", tipo: "fis", p: 2.4, ep: 8, obj: "e", elem: "rayo", est: ["aturdido", .5], anim: "rayo" },
    voz_mando: { nombre: "Voz de Mando", desc: "Sube el ataque del grupo.", tipo: "buff", ep: 9, obj: "A", est: ["atkup", 1], dur: 3, anim: "escudo" },
    bola_fuego: { nombre: "Bola de Fuego", desc: "Esfera ardiente. Puede quemar.", tipo: "mag", p: 1.9, ep: 6, obj: "e", elem: "fuego", est: ["quemadura", .35], anim: "explosion" },
    lluvia_ascuas: { nombre: "Lluvia de Ascuas", desc: "Ascuas sobre todos los enemigos.", tipo: "mag", p: 1.15, ep: 12, obj: "E", elem: "fuego", anim: "explosion" },
    cantico: { nombre: "Cántico de Éter", desc: "Cura a todo el grupo.", tipo: "cura", p: 1.3, base: 12, ep: 13, obj: "A", anim: "cura" },
    luz_eter: { nombre: "Luz de Éter", desc: "Haz de luz pura contra un enemigo.", tipo: "mag", p: 1.7, ep: 7, obj: "e", elem: "eter", anim: "rayo" },
    rayo_arcano: { nombre: "Rayo Arcano", desc: "Rayo del tomo. Puede aturdir.", tipo: "mag", p: 1.8, ep: 7, obj: "e", elem: "rayo", est: ["aturdido", .35], anim: "rayo" },
    tormenta_eter: { nombre: "Tormenta de Éter", desc: "Rayos sobre todos los enemigos.", tipo: "mag", p: 1.35, ep: 14, obj: "E", elem: "rayo", anim: "rayo" },
    frasco_acido: { nombre: "Frasco Ácido", desc: "Frasco corrosivo. Puede envenenar.", tipo: "mag", p: 1.6, ep: 5, obj: "e", elem: "eter", est: ["veneno", .5], anim: "explosion" },
    elixir_alba: { nombre: "Elixir de Alba", desc: "Cura a todo el grupo.", tipo: "cura", p: 1.0, base: 18, ep: 11, obj: "A", anim: "cura" },
    bruma_torpe: { nombre: "Bruma Torpe", desc: "Niebla que puede aturdir a todos.", tipo: "mag", p: .9, ep: 12, obj: "E", elem: "eter", est: ["aturdido", .3], anim: "explosion" },
    /* maestría de armas */
    tiro_rapido: { nombre: "Tiro Rápido", desc: "Dos disparos veloces. Cuesta 2 PE.", tipo: "fis", p: 1.05, balas: 2, golpes: 2, ep: 2, obj: "e", anim: "disparo" },
    bala_perforante: { nombre: "Bala Perforante", desc: "Ignora casi toda la defensa.", tipo: "fis", p: 2.3, balas: 1, ep: 4, obj: "e", perfora: 1, sinFallo: 1, anim: "disparo" },
    lluvia_plomo: { nombre: "Lluvia de Plomo", desc: "Balas sobre todos los enemigos.", tipo: "fis", p: 1.3, balas: 3, ep: 8, obj: "E", anim: "disparo" },
    corte_cruzado: { nombre: "Corte Cruzado", desc: "Dos tajos seguidos.", tipo: "fis", p: 1.1, golpes: 2, ep: 5, obj: "e", anim: "tajo" },
    embestida: { nombre: "Embestida", desc: "Golpe que casi siempre aturde.", tipo: "fis", p: 1.6, ep: 6, obj: "e", est: ["aturdido", .7], anim: "tajo" },
    torbellino: { nombre: "Torbellino", desc: "Gira y corta a todos.", tipo: "fis", p: 1.5, ep: 10, obj: "E", anim: "tajo" },
    descarga_eter: { nombre: "Descarga de Éter", desc: "Pulso de éter concentrado.", tipo: "mag", p: 2.0, ep: 5, obj: "e", elem: "eter", anim: "rayo" },
    barrera_eter: { nombre: "Barrera de Éter", desc: "Defensa+ al grupo (4 turnos).", tipo: "buff", ep: 7, obj: "A", est: ["defup", 1], dur: 4, anim: "escudo" },
    nova_eter: { nombre: "Nova de Éter", desc: "Explosión de éter a todos.", tipo: "mag", p: 1.8, ep: 14, obj: "E", elem: "eter", anim: "explosion" },
    resonancia: { nombre: "Resonancia", desc: "Dos pulsos mágicos.", tipo: "mag", p: 1.0, golpes: 2, ep: 6, obj: "e", elem: "eter", anim: "rayo" },
    meteoro: { nombre: "Meteoro", desc: "Lluvia de fuego a todos.", tipo: "mag", p: 1.7, ep: 16, obj: "E", elem: "fuego", anim: "explosion" },
    cataclismo: { nombre: "Cataclismo", desc: "Devastación sobre un enemigo.", tipo: "mag", p: 3.6, ep: 20, obj: "e", elem: "eter", anim: "explosion" },
    /* habilidades enemigas */
    e_mordisco: { nombre: "Mordisco Neón", tipo: "fis", p: 1.15, obj: "e", anim: "tajo" },
    e_aullido: { nombre: "Aullido", tipo: "buff", obj: "y", est: ["atkup", 1], dur: 3, anim: "escudo" },
    e_chupa: { nombre: "Chupa Éter", tipo: "drena", p: .9, obj: "e", anim: "rayo", ep: 0, drenaEp: 3 },
    e_veneno: { nombre: "Baba Corrosiva", tipo: "fis", p: .9, obj: "e", est: ["veneno", .6], anim: "tajo" },
    e_disparo: { nombre: "Tiro de Chispa", tipo: "fis", p: 1.2, obj: "e", anim: "disparo" },
    e_golpe: { nombre: "Culatazo", tipo: "fis", p: 1.0, obj: "e", est: ["aturdido", .12], anim: "tajo" },
    e_embiste: { nombre: "Embestida de Escudo", tipo: "fis", p: 1.25, obj: "e", est: ["aturdido", .3], anim: "tajo" },
    e_tiro_doble: { nombre: "Tiro Doble", tipo: "fis", p: .85, obj: "e", golpes: 2, anim: "disparo" },
    e_sucia: { nombre: "Cuchillada Sucia", tipo: "fis", p: 1.2, obj: "e", est: ["veneno", .8], anim: "tajo" },
    e_grito: { nombre: "Grito de Guerra", tipo: "buff", obj: "y", est: ["atkup", 1], dur: 3, anim: "escudo" },
    e_magia: { nombre: "Rayo Corrupto", tipo: "mag", p: 1.3, obj: "e", elem: "eter", anim: "rayo" },
    e_brazo: { nombre: "Puño de Hierro", tipo: "fis", p: 1.2, obj: "e", anim: "tajo" },
    e_drenar: { nombre: "Drenar Éter", tipo: "mag", p: .8, obj: "E", elem: "eter", anim: "explosion", cura: .5 },
    e_carga: { nombre: "Cargando núcleo...", tipo: "nada", obj: "y", msg: "¡El núcleo brilla con furia!", anim: "escudo" },
    e_descarga: { nombre: "Descarga del Núcleo", tipo: "mag", p: 1.6, obj: "E", elem: "eter", anim: "explosion" },
    e_cura_eter: { nombre: "Sanar Éter", tipo: "cura", p: 1.3, base: 8, obj: "a", req: "aliadoHerido", max: 2, anim: "cura" },
    e_llamar: { nombre: "Silbato de Auxilio", tipo: "invoca", invoca: "bandido", req: "pocos", max: 1, obj: "y", anim: "escudo" },
    e_postura: { nombre: "Postura Pesada", tipo: "postura", obj: "y", anim: "escudo" },
    e_pesado: { nombre: "Golpe Demoledor", tipo: "fis", p: 2.4, obj: "e", est: ["aturdido", .3], anim: "tajo" },
    e_acido: { nombre: "Frasco de Ácido", tipo: "mag", p: 1.25, obj: "e", est: ["veneno", .6], anim: "explosion" },
    e_bruma: { nombre: "Bruma Tóxica", tipo: "mag", p: .85, obj: "E", est: ["veneno", .7], anim: "explosion" },
    e_orden: { nombre: "Orden del Duque", tipo: "buff", obj: "y", est: ["atkup", 1], dur: 3, anim: "escudo" },
    e_estoque: { nombre: "Estocada Real", tipo: "fis", p: 1.5, obj: "e", est: ["aturdido", .2], anim: "tajo" },
    e_decreto: { nombre: "Decreto de Éter", tipo: "mag", p: 1.9, obj: "E", elem: "eter", anim: "explosion" },
    e_onda: { nombre: "Onda Dorada", tipo: "mag", p: 1.15, obj: "E", elem: "eter", anim: "rayo" },
    e_absorbe: { nombre: "Absorber Flujo", tipo: "mag", p: .9, obj: "e", elem: "eter", anim: "rayo", cura: .6 },
    e_vigia: { nombre: "Haz Vigilante", tipo: "mag", p: 1.1, obj: "e", elem: "eter", anim: "rayo" },
    e_pinza: { nombre: "Pinzazo", tipo: "fis", p: 1.3, obj: "e", est: ["aturdido", .25], anim: "tajo" },
    e_descarga_m: { nombre: "Latigazo Eléctrico", tipo: "mag", p: 1.2, obj: "e", elem: "rayo", est: ["aturdido", .2], anim: "rayo" },
    e_sable: { nombre: "Sablazo", tipo: "fis", p: 1.35, obj: "e", anim: "tajo" },
    e_pisotón: { nombre: "Pisotón", tipo: "fis", p: 1.3, obj: "e", est: ["aturdido", .25], anim: "tajo" }
  };
  /* maestría: cada acción con esa clase suma puntos; rangos dan bono y habilidades */
  D.MAESTRIA = {
    pistola: { nombre: "Pistola", rangos: [20, 60, 120], bono: "atk", hab: ["tiro_rapido", "bala_perforante", "lluvia_plomo"] },
    espada: { nombre: "Espada", rangos: [20, 60, 120], bono: "atk", hab: ["corte_cruzado", "embestida", "torbellino"] },
    baston: { nombre: "Bastón", rangos: [20, 60, 120], bono: "mag", hab: ["descarga_eter", "barrera_eter", "nova_eter"] },
    magia: { nombre: "Magia", rangos: [20, 60, 120], bono: "mag", hab: ["resonancia", "meteoro", "cataclismo"] }
  };
  /* mejoras de la forja: costo por nivel */
  D.MEJORAS = [{ oro: 60, es: 1 }, { oro: 120, es: 2 }, { oro: 240, es: 3 }];
  D.ESTADOS = { aturdido: "Aturdido", veneno: "Veneno", quemadura: "Quemadura", defup: "Defensa+", atkup: "Ataque+", defiende: "Guardia" };
  /* objetos */
  D.OBJ = {
    pocion: { nombre: "Poción", desc: "Restaura 45 PV.", hp: 45, precio: 15, uso: "a" },
    pocion_g: { nombre: "Poción Grande", desc: "Restaura 110 PV.", hp: 110, precio: 45, uso: "a" },
    tonico: { nombre: "Tónico de Éter", desc: "Restaura 22 PE.", ep: 22, precio: 28, uso: "a" },
    antidoto: { nombre: "Antídoto", desc: "Cura veneno y quemaduras.", cura: ["veneno", "quemadura"], precio: 10, uso: "a" },
    pergamino: { nombre: "Pergamino de Retorno", desc: "Te lleva de vuelta a Villa Brasa. Solo fuera de combate.", precio: 60, uso: "retorno" },
    llave_faro: { nombre: "Llave del Faro", desc: "Abre el portón del Faro Hueco.", clave: 1, uso: "k" },
    llave_calabozo: { nombre: "Llave del Calabozo", desc: "Abre las celdas del castillo.", clave: 1, uso: "k" },
    salvoconducto: { nombre: "Salvoconducto del Duque", desc: "Documento sellado que permite entrar a Alba.", clave: 1, uso: "k" },
    cartucho: { nombre: "Cartucho", desc: "Recarga un arma de fuego.", precio: 12, uso: "rec" },
    granada: { nombre: "Granada", desc: "Daña a todos los enemigos (35).", dano: 35, elem: "fuego", precio: 32, uso: "E" },
    sal_eter: { nombre: "Sal de Éter", desc: "Revive a un aliado con la mitad de PV.", revive: 1, precio: 70, uso: "k" },
    esquirla: { nombre: "Esquirla de Éter", desc: "Material. Brann mejora equipo con ella.", clave: 1 },
    colmillo: { nombre: "Colmillo de Lobo", desc: "Una aldeana los pide.", clave: 1 },
    flor_neon: { nombre: "Flor Neón", desc: "Brilla en la oscuridad del bosque.", clave: 1 },
    llave_oxidada: { nombre: "Llave Oxidada", desc: "Abre una puerta vieja de la mina.", clave: 1 },
    llave_mina: { nombre: "Llave de la Mina", desc: "Abre la puerta de la Mina Vieja.", clave: 1 },
    carta_orsen: { nombre: "Carta del Alcalde", desc: "Orden para entrar a la mina.", clave: 1 },
    sello_varek: { nombre: "Sello del Duque", desc: "Sello de cera del Duque Varek. Algo huele mal.", clave: 1 },
    mineral: { nombre: "Mineral Neón", desc: "Brann lo necesita para forjar.", clave: 1 },
    gato: { nombre: "Chispita", desc: "Un gatito con la cola brillante.", clave: 1 },
    cristal_rojo: { nombre: "Cristal Roto", desc: "Un cristal de éter casi apagado.", clave: 1 }
  };
  /* equipo */
  var GUN = [["disparo_certero", 1], ["sobrecarga", 5]], SW = [["tajo_neon", 1], ["estocada_rayo", 4]];
  D.EQ = {
    pistola_chispa: { nombre: "Pistola de Chispa", slot: "arma", clase: "pistola", atk: 5, cap: 6, precio: 0, desc: "Tu fiel pistola. 6 balas.", hab: GUN },
    pistola_hierro: { nombre: "Pistola de Hierro", slot: "arma", clase: "pistola", atk: 9, cap: 6, precio: 140, desc: "Cañón reforzado. 6 balas.", hab: GUN },
    arcabuz_neon: { nombre: "Arcabuz Neón", slot: "arma", clase: "pistola", atk: 14, cap: 8, precio: 420, desc: "Forjado por Brann. 8 balas.", hab: GUN },
    espada_guardia: { nombre: "Espada de la Guardia", slot: "arma", clase: "espada", atk: 7, precio: 90, desc: "Acero honesto.", hab: SW },
    espada_neon: { nombre: "Espada Neón", slot: "arma", clase: "espada", atk: 13, precio: 360, desc: "El filo brilla con éter.", hab: SW },
    baston_eter: { nombre: "Bastón de Éter", slot: "arma", clase: "baston", atk: 2, mag: 5, ep: 6, precio: 150, desc: "+5 MAG +6 PE. Para hechiceras." },
    tomo_brasas: { nombre: "Tomo de Brasas", slot: "tomo", mag: 3, ep: 6, precio: 130, desc: "Bola de Fuego, Ascuas. +3 MAG", hab: [["bola_fuego", 1], ["lluvia_ascuas", 5]] },
    tomo_cantos: { nombre: "Libro de Cantos", slot: "tomo", mag: 2, ep: 10, precio: 150, desc: "Cántico, Luz de Éter. +2 MAG", hab: [["cantico", 1], ["luz_eter", 4]] },
    tomo_tormenta: { nombre: "Tomo de Tormenta", slot: "tomo", mag: 4, ep: 8, precio: 260, desc: "Rayo Arcano, Tormenta. +4 MAG", hab: [["rayo_arcano", 1], ["tormenta_eter", 6]] },
    pistola_gemela: { nombre: "Pistolas Gemelas", slot: "arma", clase: "pistola", atk: 9, cap: 8, doble: 1, precio: 0, desc: "Atacar dispara dos veces. 8 balas.", hab: GUN },
    amuleto_guardian: { nombre: "Amuleto Guardián", slot: "acc", def: 1, guardian: 1, precio: 0, desc: "Empiezas cada combate con Defensa+." },
    anillo_colmillo: { nombre: "Anillo del Colmillo", slot: "acc", atk: 2, robo: .25, precio: 0, desc: "Atacar cura el 25% del daño." },
    chaleco_cuero: { nombre: "Chaleco de Cuero", slot: "armadura", def: 3, precio: 60, desc: "Ligero y barato." },
    cota_malla: { nombre: "Cota de Malla", slot: "armadura", def: 6, precio: 170, desc: "Anillos de acero." },
    peto_acero: { nombre: "Peto de Acero", slot: "armadura", def: 10, precio: 400, desc: "Pesado, pero firme." },
    amuleto_eter: { nombre: "Amuleto de Éter", slot: "acc", ep: 8, precio: 95, desc: "+8 PE máximos." },
    anillo_chispa: { nombre: "Anillo de Chispa", slot: "acc", spd: 3, precio: 110, desc: "+3 velocidad." },
    brazalete_hierro: { nombre: "Brazalete de Hierro", slot: "acc", def: 2, hp: 10, precio: 120, desc: "+2 DEF, +10 PV." },
    insignia_guardia: { nombre: "Insignia de la Guardia", slot: "acc", def: 3, hp: 12, clave: 0, precio: 0, desc: "+3 DEF, +12 PV. Regalo de Ysolde." },
    panuelo_rojo: { nombre: "Pañuelo Rojo", slot: "acc", atk: 3, spd: 2, precio: 0, desc: "+3 ATQ, +2 velocidad. Regalo de Garra Roja." },
    revolver_alba: { nombre: "Revólver de Alba", slot: "arma", clase: "pistola", atk: 19, cap: 8, precio: 620, desc: "Acabado de la guardia de Alba. 8 balas.", hab: GUN },
    espada_alba: { nombre: "Espada de Alba", slot: "arma", clase: "espada", atk: 18, precio: 560, desc: "Hoja templada con éter refinado.", hab: SW },
    baston_alba: { nombre: "Bastón de Alba", slot: "arma", clase: "baston", atk: 3, mag: 9, ep: 10, precio: 520, desc: "+9 MAG +10 PE." },
    coraza_alba: { nombre: "Coraza de Alba", slot: "armadura", def: 14, precio: 720, desc: "Placas con filo neón." },
    jubon_alquimista: { nombre: "Jubón de Alquimista", slot: "armadura", def: 8, mag: 4, ep: 8, precio: 480, desc: "+8 DEF, +4 MAG, +8 PE." },
    talisman_alba: { nombre: "Talismán de Alba", slot: "acc", hp: 20, def: 2, precio: 360, desc: "+20 PV, +2 DEF." },
    revolver_salobre: { nombre: "Revólver Salobre", slot: "arma", clase: "pistola", atk: 24, cap: 8, precio: 900, desc: "Pistola de corsario. 8 balas.", hab: GUN },
    sable_corsario: { nombre: "Sable Corsario", slot: "arma", clase: "espada", atk: 23, precio: 840, desc: "Filo curvo, hecho para abordajes.", hab: SW },
    baston_marea: { nombre: "Bastón de Marea", slot: "arma", clase: "baston", atk: 4, mag: 12, ep: 12, precio: 800, desc: "+12 MAG +12 PE." },
    coraza_salobre: { nombre: "Coraza Salobre", slot: "armadura", def: 18, precio: 1000, desc: "Escamas de metal pulido por la sal." },
    chaleco_marino: { nombre: "Chaleco Marino", slot: "armadura", def: 11, mag: 5, ep: 10, precio: 760, desc: "+11 DEF, +5 MAG, +10 PE." },
    amuleto_marea: { nombre: "Amuleto de Marea", slot: "acc", hp: 30, mag: 3, precio: 520, desc: "+30 PV, +3 MAG." },
    pistola_abordaje: { nombre: "Pistola de Abordaje", slot: "arma", clase: "pistola", atk: 27, cap: 6, desc: "Premio de la Capitana Moraga. 6 balas, golpea fuerte.", hab: GUN },
    lente_neon: { nombre: "Lente Neón", slot: "acc", lck: 5, mag: 2, precio: 130, desc: "+5 suerte, +2 MAG." }
  };
  /* enemigos: hp, atk, def, mag, spd, lck; xp, oro; deb/res: elementos; acc: [[hab, peso]] o patron para jefes */
  D.ENEMIGOS = {
    lobo: { nombre: "Lobo Neón", sprite: "lobo", hp: 38, atk: 10, def: 2, mag: 4, spd: 10, lck: 3, xp: 8, oro: 5, deb: ["fuego"], acc: [[null, 3], ["e_mordisco", 2], ["e_aullido", 1]], drops: [["pocion", .12], ["colmillo", .4]] },
    murcielago: { nombre: "Murciélago de Éter", sprite: "murcielago", hp: 26, atk: 8, def: 1, mag: 8, spd: 14, lck: 4, xp: 7, oro: 4, deb: ["rayo"], acc: [[null, 2], ["e_chupa", 2]], drops: [["tonico", .12]] },
    limo: { nombre: "Limo de Cristal", sprite: "limo", hp: 62, atk: 9, def: 5, mag: 4, spd: 5, lck: 2, xp: 9, oro: 6, deb: ["fuego"], res: ["rayo"], acc: [[null, 2], ["e_veneno", 2]], drops: [["antidoto", .2]] },
    guardia_duque: { nombre: "Guardia del Duque", sprite: "guardia_duque", hp: 100, atk: 16, def: 7, mag: 3, spd: 7, lck: 3, xp: 46, oro: 28, deb: ["rayo"], acc: [[null, 2], ["e_embiste", 2], ["e_disparo", 2]], drops: [["pocion", .3], ["cartucho", .25], ["esquirla", .1]] },
    perro_caza: { nombre: "Perro de Caza", sprite: "perro", hp: 66, atk: 15, def: 3, mag: 3, spd: 13, lck: 4, xp: 22, oro: 9, deb: ["fuego"], acc: [[null, 2], ["e_mordisco", 3], ["e_aullido", 1]], drops: [["pocion", .2]] },
    bandido: { nombre: "Bandido", sprite: "bandido", foco: "herido", hp: 56, atk: 13, def: 3, mag: 2, spd: 8, lck: 5, xp: 11, oro: 14, acc: [["e_disparo", 3], [null, 2], ["e_golpe", 1]], drops: [["cartucho", .25], ["pocion", .1]] },
    saqueador: { nombre: "Saqueador", sprite: "saqueador", hp: 82, atk: 16, def: 5, mag: 2, spd: 7, lck: 4, xp: 14, oro: 18, acc: [["e_sucia", 2], ["e_disparo", 2], [null, 1], ["e_llamar", 2]], drops: [["cartucho", .3], ["antidoto", .15]] },
    cosechador: { nombre: "Cosechador", sprite: "cosechador", hp: 89, atk: 14, def: 5, mag: 14, spd: 9, lck: 4, xp: 18, oro: 22, deb: ["rayo"], acc: [["e_magia", 3], [null, 1], ["e_chupa", 2], ["e_cura_eter", 2]], drops: [["pocion", .3], ["tonico", .25], ["esquirla", .15]] },
    automata: { nombre: "Autómata Minero", sprite: "autómata", hp: 141, atk: 18, def: 9, mag: 4, spd: 6, lck: 1, xp: 26, oro: 30, deb: ["rayo"], res: ["fuego"], acc: [["e_brazo", 3], ["e_pisotón", 2]], patron: ["e_brazo", "e_pisotón", "e_postura", "e_pesado"], drops: [["pocion", .3], ["pocion_g", .15], ["cartucho", .3], ["esquirla", .4]] },
    murcielago_f: { nombre: "Murciélago Fulgurante", sprite: "murcielago", hp: 56, atk: 12, def: 3, mag: 12, spd: 15, lck: 5, xp: 14, oro: 12, deb: ["rayo"], acc: [[null, 2], ["e_chupa", 1], ["e_magia", 1]], drops: [["tonico", .15], ["pocion", .2]] },
    limo_c: { nombre: "Limo Corrupto", sprite: "limo", hp: 106, atk: 13, def: 7, mag: 4, spd: 6, lck: 2, xp: 17, oro: 14, deb: ["fuego"], res: ["rayo"], acc: [[null, 2], ["e_veneno", 3]], drops: [["antidoto", .25], ["pocion", .3], ["esquirla", .1]] },
    bandido_h: { nombre: "Bandido herido", sprite: "bandido", hp: 30, atk: 9, def: 3, mag: 2, spd: 8, lck: 5, xp: 12, oro: 10, acc: [["e_disparo", 3], [null, 2]], drops: [] },
    /* jefes */
    garra: { nombre: "Garra Roja", sprite: "capitan", jefe: 1, hp: 400, atk: 21, def: 7, mag: 4, spd: 9, lck: 8, xp: 119, oro: 120, resEst: .4, patron: ["e_disparo", "e_tiro_doble", "e_grito", "e_sucia", "e_tiro_doble"], drops: [] },
    rata_cloaca: { nombre: "Rata de Cloaca", sprite: "rata", hp: 60, atk: 15, def: 3, mag: 2, spd: 12, lck: 4, xp: 22, oro: 8, deb: ["fuego"], acc: [[null, 2], ["e_mordisco", 2], ["e_veneno", 1]], drops: [["pocion", .15], ["antidoto", .15]] },
    aprendiz: { nombre: "Aprendiz Renegado", sprite: "aprendiz", hp: 64, atk: 9, def: 4, mag: 15, spd: 9, lck: 3, xp: 36, oro: 22, deb: ["rayo"], acc: [["e_acido", 3], [null, 1], ["e_magia", 1]], drops: [["tonico", .2], ["pocion", .2], ["esquirla", .15]] },
    centinela: { nombre: "Centinela de Éter", sprite: "autómata", hp: 150, atk: 21, def: 11, mag: 5, spd: 6, lck: 1, xp: 54, oro: 34, deb: ["rayo"], res: ["fuego"], acc: [["e_brazo", 3], ["e_vigia", 2], ["e_pisotón", 1]], drops: [["pocion", .3], ["esquirla", .3], ["cartucho", .3]] },
    capitan_duque: { nombre: "Capitán Roldán", sprite: "capitan_duque", jefe: 1, hp: 230, atk: 17, def: 10, mag: 4, spd: 8, lck: 4, xp: 190, oro: 150, deb: ["rayo"], patron: ["e_orden", "e_estoque", "e_embiste", "e_disparo", "e_estoque", "e_pesado"], drops: [] },
    rey_rata: { nombre: "Rey de las Cloacas", sprite: "rey_rata", jefe: 1, hp: 520, atk: 22, def: 7, mag: 3, spd: 9, lck: 3, xp: 170, oro: 120, deb: ["fuego"], patron: ["e_mordisco", "e_veneno", "e_aullido", "e_pesado", "e_mordisco", "e_veneno"], drops: [] },
    ardan: { nombre: "Maestro Ardan", sprite: "ardan", jefe: 1, hp: 400, atk: 12, def: 8, mag: 16, spd: 10, lck: 4, xp: 420, oro: 260, deb: ["rayo"], patron: ["e_acido", "e_magia", "e_bruma", "e_carga", "e_descarga", "e_acido"], drops: [] },
    varek: { nombre: "Duque Varek", sprite: "varek", jefe: 1, hp: 1900, atk: 34, def: 14, mag: 30, spd: 10, lck: 5, xp: 900, oro: 600, patron: ["e_estoque", "e_onda", "e_orden", "e_absorbe", "e_carga", "e_decreto", "e_estoque", "e_onda"], drops: [] },
    cangrejo_neon: { nombre: "Cangrejo Neón", sprite: "cangrejo", hp: 120, atk: 19, def: 14, mag: 3, spd: 5, lck: 2, xp: 58, oro: 30, deb: ["rayo"], acc: [[null, 3], ["e_pinza", 2]], drops: [["pocion", .25], ["colmillo", .3]] },
    medusa_neon: { nombre: "Medusa Eléctrica", sprite: "medusa", hp: 85, atk: 8, def: 3, mag: 22, spd: 10, lck: 3, xp: 56, oro: 26, deb: ["fuego"], res: ["rayo"], acc: [["e_descarga_m", 3], [null, 1], ["e_bruma", 1]], drops: [["tonico", .25], ["antidoto", .2], ["esquirla", .15]] },
    contrabandista: { nombre: "Contrabandista", sprite: "contrabandista", hp: 130, atk: 21, def: 9, mag: 4, spd: 9, lck: 4, xp: 64, oro: 40, acc: [["e_disparo", 3], [null, 1], ["e_tiro_doble", 2]], drops: [["cartucho", .35], ["pocion", .3], ["esquirla", .15]] },
    pirata: { nombre: "Pirata del Sifón", sprite: "pirata", hp: 150, atk: 21, def: 10, mag: 3, spd: 7, lck: 4, xp: 78, oro: 52, acc: [[null, 2], ["e_sable", 3], ["e_grito", 1]], drops: [["pocion", .3], ["pocion_g", .12]] },
    moraga: { nombre: "Capitana Moraga", sprite: "moraga", jefe: 1, hp: 380, atk: 20, def: 9, mag: 6, spd: 12, lck: 6, xp: 620, oro: 400, patron: ["e_tiro_doble", "e_disparo", "e_grito", "e_sable", "e_tiro_doble", "e_pesado"], drops: [] },
    sifon: { nombre: "El Sifón", sprite: "sifon", jefe: 1, hp: 640, atk: 20, def: 11, mag: 19, spd: 6, lck: 2, xp: 1100, oro: 700, res: ["fuego"], deb: ["rayo"], resEst: .25, patron: ["e_brazo", "e_absorbe", "e_pisotón", "e_carga", "e_descarga", "e_bruma"], drops: [] },
    recolector: { nombre: "Recolector-7", sprite: "recolector", jefe: 1, hp: 581, atk: 25, def: 11, mag: 21, spd: 7, lck: 2, xp: 357, oro: 300, deb: ["rayo"], resEst: .25, patron: ["e_brazo", "e_drenar", "e_pisotón", "e_carga", "e_descarga"], drops: [] }
  };
  /* grupos de encuentros: [lista de enemigos] */
  D.ENCUENTROS = {
    bosque: [[["lobo"], 3], [["lobo", "lobo"], 3], [["murcielago", "lobo"], 2], [["limo"], 2], [["bandido"], 1], [["bandido", "lobo"], 1]],
    bosque_hondo: [[["lobo", "lobo"], 2], [["bandido", "bandido"], 3], [["bandido", "saqueador"], 2], [["limo", "limo"], 2], [["murcielago", "murcielago", "lobo"], 2]],
    cloacas1: [[["rata_cloaca"], 3], [["rata_cloaca", "rata_cloaca"], 2], [["limo_c"], 2], [["rata_cloaca", "limo_c"], 1]],
    cloacas2: [[["rata_cloaca", "rata_cloaca"], 2], [["aprendiz"], 3], [["aprendiz", "rata_cloaca"], 2], [["limo_c", "aprendiz"], 1]],
    castillo: [[["guardia_duque"], 3], [["centinela"], 2], [["guardia_duque", "perro_caza"], 1], [["aprendiz", "guardia_duque"], 1]],
    camara: [[["centinela"], 2], [["aprendiz", "aprendiz"], 2], [["centinela", "aprendiz"], 1]],
    costa: [[["cangrejo_neon"], 3], [["medusa_neon"], 3], [["cangrejo_neon", "medusa_neon"], 2], [["contrabandista"], 2], [["contrabandista", "medusa_neon"], 1]],
    faro1: [[["contrabandista"], 3], [["pirata"], 2], [["contrabandista", "contrabandista"], 2], [["pirata", "contrabandista"], 1], [["medusa_neon", "contrabandista"], 1]],
    camino_alba: [[["perro_caza"], 3], [["perro_caza", "perro_caza"], 2], [["guardia_duque"], 3], [["bandido", "perro_caza"], 1], [["guardia_duque", "perro_caza"], 1]],
    mina1: [[["murcielago_f", "murcielago_f"], 3], [["limo_c"], 3], [["limo_c", "murcielago_f"], 2], [["cosechador"], 2], [["murcielago_f", "cosechador"], 1]],
    mina2: [[["cosechador", "murcielago_f"], 3], [["cosechador", "limo_c"], 2], [["automata"], 3], [["cosechador", "cosechador"], 2], [["murcielago_f", "murcielago_f", "limo_c"], 2], [["cosechador", "limo_c", "murcielago_f"], 1]]
  };
  D.TIENDAS = {
    tienda_puerto: { nombre: "Aparejos Salobre", items: ["pocion", "pocion_g", "tonico", "antidoto", "pergamino", "cartucho", "granada", "sal_eter", "revolver_salobre", "sable_corsario", "baston_marea", "coraza_salobre", "chaleco_marino", "amuleto_marea"] },
    emporio_alba: { nombre: "Emporio de Alba", items: ["pocion", "pocion_g", "tonico", "antidoto", "pergamino", "cartucho", "granada", "sal_eter", "revolver_alba", "espada_alba", "baston_alba", "coraza_alba", "jubon_alquimista", "talisman_alba"] },
    general: { nombre: "Almacén de Villa Brasa", items: ["pocion", "pocion_g", "tonico", "antidoto", "pergamino", "cartucho", "granada", "sal_eter", "tomo_brasas", "tomo_cantos"] },
    forja: { nombre: "Forja de Brann", items: ["pistola_hierro", "espada_guardia", "espada_neon", "baston_eter", "cota_malla", "chaleco_cuero", "brazalete_hierro", "anillo_chispa", "amuleto_eter", "lente_neon", "peto_acero", "cartucho"] }
  };
  D.xpNecesaria = function (n) { return Math.round(20 * Math.pow(n, 1.6)); };
  E.Datos = D;
  if (typeof module !== "undefined") module.exports = D;
})(typeof window !== "undefined" ? window : globalThis);
