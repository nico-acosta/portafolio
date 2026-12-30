/* Quinto Reino: tablas de datos. Sin lógica, para poder ajustar el equilibrio en un solo lugar. */
(function (raiz) {
"use strict";
const D = {};

/* base: precio normal · dem: consumo diario por cada 100 habitantes · sup: cuánto produce el mundo respecto de lo que consume */
D.BIENES = {
  trigo:        { n: "Trigo",        base: 4,  dem: 0,    sup: 1,    com: 0.7 },
  pan:          { n: "Pan",          base: 8,  dem: 0,    sup: 1,    com: 1.15 },
  pescado:      { n: "Pescado",      base: 7,  dem: 0,    sup: 1,    com: 1 },
  madera:       { n: "Madera",       base: 5,  dem: 0.34, sup: 1.5 },
  hierro:       { n: "Hierro",       base: 12, dem: 0.03, sup: 1.4 },
  herramientas: { n: "Herramientas", base: 26, dem: 0.1,  sup: 1.1 },
  armas:        { n: "Armas",        base: 34, dem: 0.03, sup: 1.1 },
  telas:        { n: "Telas",        base: 18, dem: 0.14, sup: 1.3 },
  medicina:     { n: "Medicina",     base: 28, dem: 0.07, sup: 1.12 },
  vino:         { n: "Vino",         base: 21, dem: 0.12, sup: 1.1 },
  sal:          { n: "Sal",          base: 14, dem: 0.16, sup: 1.08 },
  joyas:        { n: "Joyas",        base: 64, dem: 0.03, sup: 1.05 },
  /* nu: no existen hasta que alguien las descubre (ciencia.js) */
  vidrio:       { n: "Vidrio",       base: 20, dem: 0.045, sup: 1, nu: 1 },
  libros:       { n: "Libros",       base: 42, dem: 0.03,  sup: 1, nu: 1 },
  lentes:       { n: "Lentes",       base: 70, dem: 0.014, sup: 1, nu: 1 },
  relojes:      { n: "Relojes",      base: 110, dem: 0.009, sup: 1, nu: 1 }
};
D.LB = Object.keys(D.BIENES).filter(b => !D.BIENES[b].nu);
D.COMIDA = ["pan", "pescado", "trigo"];

D.ESTACIONES = ["primavera", "verano", "otoño", "invierno"];
D.COSECHA = [0.6, 1.15, 2.05, 0.2];

D.COLORES = ["#c8493a", "#3f78c4", "#8a5cc2", "#2f9a78", "#d08a2c", "#c2578f", "#6f8f2f", "#5c6b80"];

D.RASGOS = {
  belicoso:  { n: "belicoso",  g: 2.2, t: "Busca guerras" },
  pacifico:  { n: "pacífico",  g: 0.3, t: "Evita la guerra" },
  avaro:     { n: "avaro",     g: 1,   t: "Cobra más impuestos y acepta sobornos" },
  justo:     { n: "justo",     g: 0.7, t: "Paga sus deudas y no se deja sobornar" },
  paranoico: { n: "paranoico", g: 1.3, t: "Investiga todo dos veces más rápido" },
  cruel:     { n: "cruel",     g: 1.4, t: "Su pueblo se rebela con facilidad" },
  piadoso:   { n: "piadoso",   g: 0.7, t: "Aprecia mucho las donaciones" },
  borracho:  { n: "bueno para el vino", g: 1, t: "Se le compra con vino y firma sin leer" }
};

D.MUNDOS = {
  fertil:   { n: "Tierra generosa",    t: "Las cosechas rinden más y los pueblos crecen rápido." },
  frio:     { n: "Inviernos crueles",  t: "En invierno casi nada crece y la comida vale oro." },
  rencor:   { n: "Viejos rencores",    t: "Los reinos ya se odian. La guerra está a un paso." },
  bandas:   { n: "Caminos sin ley",    t: "Hay el doble de bandidos y reclutan más barato." },
  peste:    { n: "Aire enfermo",       t: "La peste aparece más seguido y mata más." },
  dragon:   { n: "El dragón despierta", t: "Algo enorme sobrevuela los campos en busca de fuego." },
  seco:     { n: "Años de sequía",     t: "Llueve poco y cualquier chispa se vuelve incendio." },
  lobos:    { n: "Tierra de lobos",    t: "Las manadas son grandes y no le temen a las carretas." },
  ferias:   { n: "Años de modas",     t: "Cada par de meses todo el mundo quiere lo mismo, y lo paga caro." },
  ninos:    { n: "Reyes niños",       t: "Los monarcas son muy jóvenes, muy caprichosos y fáciles de reemplazar." },
  merce:    { n: "Soldados sin rey",  t: "Sobran espadas en venta: escoltas y tropas cuestan la mitad." },
  dorado:   { n: "Edad de oro",       t: "Los pueblos tienen el doble de oro para gastar. Y tus rivales también." },
  ruinas:   { n: "Tierra de ruinas",  t: "Hubo un imperio aquí. Quedan muchos más lugares por explorar." },
  temblor:  { n: "Suelo inquieto",    t: "La tierra tiembla seguido. Los muros y las minas no duran." },
  volcan:   { n: "Montaña de fuego",  t: "Un volcán despierta cada pocos años. Donde pasa la lava, después crece todo." },
  agua:     { n: "Ríos bravos",       t: "Llueve mucho y los ríos se desbordan. Arrasan los campos, pero dejan buen barro." },
  selva:    { n: "Bosque voraz",      t: "Los árboles avanzan rápido y se tragan caminos, campos y ruinas." },
  bestias:  { n: "Tierra de colosos", t: "Criaturas enormes despiertan más seguido." },
  hierro:   { n: "Fiebre del hierro",  t: "Todos quieren armas y pagan el doble por ellas." }
};

D.ORIGENES = {
  panadera:  { n: "Familia panadera", t: "Conoces a la gente. Partes con pan y mejor reputación.", oro: 110, carga: { pan: 14 }, rep: 12, sigilo: 0 },
  desertor:  { n: "Desertor",         t: "Sabes pelear. Partes con 4 escoltas, pero un reino te busca.", oro: 130, carga: { armas: 2 }, rep: 0, sigilo: 0.05, escolta: 4 },
  contraband:{ n: "Contrabandista",   t: "Te mueves de noche. Tus sabotajes dejan menos pistas.", oro: 140, carga: { vino: 5 }, rep: -6, sigilo: 0.18 },
  noble:     { n: "Noble sin tierras", t: "Tienes más oro y contactos, pero también una deuda.", oro: 420, carga: {}, rep: 5, sigilo: 0, deuda: 380 },
  curandera: { n: "Curandera",        t: "Partes con medicina y nadie desconfía de ti. No sabes negociar armas.", oro: 90, carga: { medicina: 5 }, rep: 18, sigilo: 0, tal: "pueblo" },
  espia:     { n: "Espía retirado",   t: "Escuchas rumores gratis, pero todos los reinos tienen dudas sobre ti.", oro: 150, carga: { telas: 3 }, rep: -14, sigilo: 0.08, tal: "oido" },
  domadora:  { n: "Domadora",         t: "Los lobos te respetan y tus caballos vuelan. Partes casi sin oro.", oro: 45, carga: { trigo: 10 }, rep: 0, sigilo: 0, cab: 2, tal: "lobos" }
};

D.RANGOS = [
  { n: "Buhonero",    t: "Junta 500 de fortuna y haz tus primeros 5 viajes." },
  { n: "Comerciante", t: "Junta 2.500 de fortuna y ten una base." },
  { n: "Señor",       t: "Junta 9.000 de fortuna y mantén 25 tropas." },
  { n: "Potencia",    t: "Proclama tu propio reino en Más, dentro de Mi reino." },
  { n: "Quinto reino", t: "Haz tuyo todo el mapa, con oro, con acuerdos o por la fuerza." }
];

/* dif: dificultad · pista: rastro que deja · afecta: bienes que se encarecen */
D.OPS = {
  campos:   { n: "Quemar los campos",       dif: 0.1,  pista: 40, afecta: ["trigo", "pan"], t: "Sin cosecha por meses. El pan se dispara." },
  granero:  { n: "Incendiar el granero",    dif: 0.22, pista: 45, afecta: ["trigo", "pan", "pescado"], t: "Destruye casi toda la comida guardada." },
  robo:     { n: "Robar la bodega",         dif: 0.2,  pista: 36, afecta: [], t: "Te llevas lo más valioso que quepa en tu carreta." },
  mina:     { n: "Derrumbar la producción", dif: 0.2,  pista: 38, afecta: ["hierro", "madera", "armas"], t: "Minas y aserraderos paran por dos meses." },
  armeria:  { n: "Volar la armería",        dif: 0.3,  pista: 50, afecta: ["armas"], t: "Sus soldados pelean casi sin armas." },
  puente:   { n: "Quemar un puente",        dif: 0.08, pista: 26, afecta: [], t: "Caravanas y ejércitos tendrán que rodear." },
  pozo:     { n: "Ensuciar el pozo",        dif: 0.2,  pista: 55, afecta: ["medicina"], t: "Provoca un brote de enfermedad que puede viajar." },
  ratas:    { n: "Soltar ratas en el granero", dif: 0.06, pista: 18, afecta: ["trigo", "pan"], t: "Se comen el grano, ensucian todo y a veces traen peste. Casi nadie sospecha." },
  revuelta: { n: "Encender una revuelta",   dif: 0.25, pista: 34, afecta: [], t: "Sube mucho el descontento. Puede cambiar de bandera." },
  carta:    { n: "Falsificar una carta",    dif: 0.28, pista: 42, afecta: ["armas"], t: "Dos reinos creerán que el otro los insultó." },
  moneda:   { n: "Meter moneda falsa",      dif: 0.2,  pista: 34, afecta: ["joyas"], t: "Vacías la caja del pueblo y te quedas con una parte." },
  emboscada:{ n: "Emboscar sus caravanas",  dif: 0.12, pista: 28, afecta: [], t: "Todo lo que viaje desde o hacia aquí se pierde. Tú recoges algo." },
  rey:      { n: "Eliminar al monarca",     dif: 0.5,  pista: 80, afecta: [], t: "Solo en la capital. La sucesión puede partir el reino." }
};
D.METODOS = {
  yo:       { n: "Ir en persona",  t: "Gratis, pero alguien puede reconocerte.", costo: 0,  exito: 0.86, pista: 1 },
  bandidos: { n: "Pagar bandidos", t: "Deja menos rastro. A veces vuelven a cobrar.", costo: 70, exito: 0.8, pista: 0.55 },
  disfraz:  { n: "Con uniformes de otro reino", t: "Necesitas 3 escoltas. Culpas a otro desde el principio.", costo: 170, exito: 0.88, pista: 0.4 }
};

/* Talentos: uno a elegir entre tres en cada ascenso y al llegar a ciertas fortunas */
D.TALENTOS = {
  labia:    { n: "Labia",             t: "Pagas 4 puntos menos de impuesto en todas partes." },
  sombra:   { n: "Paso de gato",      t: "Tus golpes tienen más éxito y dejan un 12% menos de pistas." },
  lomo:     { n: "Carreta reforzada", t: "Tu carreta carga 25 más, desde ahora." },
  oido:     { n: "Buen oído",         t: "Los rumores son gratis." },
  olvido:   { n: "Gente olvidadiza",  t: "Las pistas en tu contra se enfrían el triple de rápido." },
  general:  { n: "Alma de general",   t: "Tus tropas y escoltas pelean un 30% mejor." },
  tierra:   { n: "Mano verde",        t: "En tu base todos producen un 50% más." },
  pueblo:   { n: "Querido por todos", t: "Las donaciones valen el doble y vender comida al hambriento da mucha más fama." },
  buitre:   { n: "Olfato de buitre",  t: "Ganas un 20% más vendiendo en pueblos con hambre, peste o asedio." },
  armero:   { n: "Maestro armero",    t: "Entrenar soldados no cuesta oro, solo armas." },
  caras:    { n: "Mil caras",         t: "Los disfraces no necesitan escoltas y siempre puedes entrar a un pueblo que te vetó." },
  lobos:    { n: "Amigo de las bestias", t: "Los lobos no te atacan. El dragón nunca elige tus pueblos." },
  cuentas:  { n: "Contador",          t: "Tus caravanas cargan 12 más y no te cobran sueldo." },
  fuego:    { n: "Piromante",         t: "Quemar es casi infalible, incluso con lluvia." },
  corona:   { n: "Presencia real",    t: "Los pueblos aceptan tu bandera con más facilidad y se rebelan menos." },
  saqueo:   { n: "Botín de guerra",   t: "Cada batalla o conquista ganada trae el triple de oro." }
};
D.METAS = [1500, 5000, 14000, 30000];
/* Hitos: se celebran una vez y el juego sigue. Solo termina si todo el mapa es tuyo */
D.VICT = { pueblos: 8, oro: 80000, paz: 65, legado: 4 };
D.SITIOS = {
  torre:     { n: "Torre de vigía" },
  santuario: { n: "Santuario olvidado" },
  cueva:     { n: "Cueva honda" },
  tumba:     { n: "Tumba real" },
  mina:      { n: "Mina perdida" },
  campamento:{ n: "Campamento abandonado" },
  circulo:   { n: "Círculo de piedras" },
  biblioteca:{ n: "Biblioteca enterrada" }
};
D.RIVALES = [["Doña Quintral", "ambiciosa"], ["Maese Orrego", "tramposo"], ["Baltazar Funes", "simpático"], ["La Viuda Carmine", "vengativa"], ["Hugo Tresplatas", "cobarde"], ["Ermelinda Roca", "honesta"]];

/* Naturaleza. tope: cuántos caben en el mundo · nace: nacimientos por día · come: presas */
D.ANIM = {
  conejo:  { n: "Conejo",  tope: 80, nace: 0.03,   hab: [3, 11, 13], herb: 1, sus: 1 },
  ciervo:  { n: "Ciervo",  tope: 62, nace: 0.009,  hab: [3, 4, 13], herb: 1, sus: 1 },
  oveja:   { n: "Oveja",   tope: 44, nace: 0.009,  hab: [3, 13], herb: 1 },
  jabali:  { n: "Jabalí",  tope: 24, nace: 0.007,  hab: [4, 3, 9, 11], herb: 1 },
  caballo: { n: "Caballo salvaje", tope: 16, nace: 0.004, hab: [3, 13], herb: 1, sus: 1 },
  castor:  { n: "Castor",  tope: 12, nace: 0.004,  hab: [10, 4, 3, 9] },
  zorro:   { n: "Zorro",   tope: 18, nace: 0.014, hab: [3, 4, 5, 13], come: ["conejo"], ve: 7, aguanta: 130 },
  lobo:    { n: "Lobo",    tope: 26, nace: 0.011, hab: [3, 4, 5, 7, 9, 13], come: ["ciervo", "jabali", "conejo", "oveja"], ve: 9, aguanta: 130 },
  oso:     { n: "Oso",     tope: 10, nace: 0.0045, hab: [4, 5, 7, 3], come: ["ciervo", "jabali"], ve: 6, aguanta: 190 },
  cuervo:  { n: "Cuervo",  tope: 26, nace: 0.01,  hab: null, vuela: 1, aguanta: 120 }
};
D.INVENTOS = {
  arado:    { n: "Arado de hierro", ra: "campo",    t: "cosecha un 15% más" },
  rotacion: { n: "Rotación de cultivos", ra: "campo", t: "la tierra se cansa la mitad" },
  acueducto:{ n: "Acueducto", ra: "salud",          t: "agua limpia aunque el río venga podrido" },
  letrinas: { n: "Letrinas", ra: "salud",           t: "menos mugre y menos ratas" },
  viento:   { n: "Molino de viento", ra: "campo",   t: "más pan con el mismo trigo" },
  trampas:  { n: "Trampas para lobos", ra: "campo", t: "las manadas lo piensan dos veces" },
  hospital: { n: "Casa de salud", ra: "salud",      t: "la gente se recupera antes" },
  diques:   { n: "Muros de río", ra: "asedio",       t: "las crecidas no entran al pueblo" },
  /* v: dificultad. r: lo que hay que saber antes. ra: rama. g: sirve para la guerra. Los efectos están en ciencia.js */
  rueda:      { n: "Rueda de agua",       ra: "campo",  v: 0, t: "el río muele el trigo y sale más pan" },
  sierra:     { n: "Sierra de agua",      ra: "metal",  v: 1, r: ["rueda"], t: "un 30% más de madera" },
  bomba:      { n: "Bomba de agua",       ra: "campo",  v: 1, r: ["rueda"], t: "las minas no se inundan: un 20% más de hierro" },
  cirugia:    { n: "Cirugía",             ra: "salud",  v: 1, r: ["hospital"], t: "las fiebres y heridas duran menos" },
  vacuna:     { n: "Vacunas",             ra: "salud",  v: 4, r: ["cirugia", "microscopio"], t: "la peste casi nunca entra" },
  vidrio:     { n: "Vidrio soplado",      ra: "vidrio", v: 1, t: "se fabrica vidrio" },
  lentes:     { n: "Lentes",              ra: "vidrio", v: 2, r: ["vidrio"], t: "se fabrican lentes, y quien trabaja con las manos trabaja mejor" },
  telescopio: { n: "Telescopio",          ra: "vidrio", v: 3, r: ["lentes"], t: "aquí se descubre más rápido" },
  microscopio:{ n: "Microscopio",         ra: "vidrio", v: 3, r: ["lentes"], t: "se entiende por qué enferma la gente" },
  papel:      { n: "Papel",               ra: "papel",  v: 1, r: ["rueda"], t: "las ideas viajan más rápido desde aquí" },
  imprenta:   { n: "Imprenta",            ra: "papel",  v: 3, r: ["papel", "horno"], t: "se fabrican libros y las ideas corren" },
  periodico:  { n: "Periódico",           ra: "papel",  v: 4, r: ["imprenta"], t: "siempre conoces sus precios, si has estado ahí" },
  mapas:      { n: "Mapas exactos",       ra: "papel",  v: 4, r: ["papel", "telescopio"], t: "viajas un 8% más rápido desde y hacia aquí" },
  horno:      { n: "Horno alto",          ra: "metal",  v: 1, t: "mejor acero: la herrería rinde un 30% más" },
  telar:      { n: "Telar mecánico",      ra: "metal",  v: 2, r: ["rueda", "horno"], t: "un 35% más de telas" },
  reloj:      { n: "Reloj de torre",      ra: "metal",  v: 3, r: ["horno", "vidrio"], t: "se fabrican relojes y todo rinde un poco más" },
  vapor:      { n: "Máquina de vapor",    ra: "metal",  v: 5, r: ["horno", "bomba", "reloj"], t: "se produce mucho más, con humo y agua sucia" },
  grua:       { n: "Grúa de pisar",       ra: "asedio", v: 1, r: ["viento"], t: "las obras tardan un 15% menos" },
  arco:       { n: "Puente de arco",      ra: "asedio", v: 2, r: ["grua"], t: "viajas un 6% más rápido desde y hacia aquí" },
  ballesta:   { n: "Ballesta grande",     ra: "asedio", v: 1, g: 1, t: "el pueblo se defiende un 20% mejor" },
  trabuquete: { n: "Trabuquete",          ra: "asedio", v: 2, g: 1, r: ["grua"], t: "los ejércitos de su reino rompen muros" },
  torreA:     { n: "Torre de asalto",     ra: "asedio", v: 2, g: 1, r: ["grua"], t: "los ejércitos de su reino suben los muros" },
  foso:       { n: "Foso y doble muro",   ra: "asedio", v: 3, g: 1, r: ["grua", "trabuquete"], t: "las máquinas de asedio sirven la mitad" }
};
D.ROLES = {
  cazadora:    { m: "cazador",       f: "cazadora",       t: "Persigue bestias y manadas.", c: "Los lobos no te molestan y tu gente pelea un poco mejor." },
  medica:      { m: "médico",        f: "médica",         t: "Va donde hay enfermos.", c: "No te enfermas nunca y curas los pueblos que visitas." },
  general:     { m: "general",       f: "generala",       t: "Conduce los ejércitos de su reino.", c: "Tu gente pelea un 30% mejor." },
  bandolera:   { m: "bandolero",     f: "bandolera",      t: "Vive de los caminos.", c: "Las bandas te dejan pasar." },
  inventora:   { m: "inventor",      f: "inventora",      t: "Piensa cosas que después se copian en todas partes.", c: "Tu base produce un 25% más." },
  bardo:       { m: "bardo",         f: "juglaresa",      t: "Lleva canciones y rumores.", c: "Cada mes te quieren un poco más en todas partes." },
  exploradora: { m: "explorador",    f: "exploradora",    t: "Busca lugares nuevos donde vivir.", c: "Viajas un 15% más rápido." },
  predicadora: { m: "predicador",    f: "predicadora",    t: "Va de plaza en plaza llevando su fe.", c: "Los reinos que comparten su fe te tratan mejor." },
  guarda:      { m: "guardabosques", f: "guardabosques",  t: "Planta árboles y odia a los leñadores.", c: "Las bestias grandes no te atacan." }
};
/* carácter: dos por persona. no: rasgos que no van juntos */
D.CARACTER = {
  leal: { m: "leal", f: "leal", no: ["mentiroso"] }, mentiroso: { m: "mentiroso", f: "mentirosa", no: ["leal"] }, generoso: { m: "generoso", f: "generosa", no: ["ambicioso"] }, ambicioso: { m: "ambicioso", f: "ambiciosa", no: ["generoso"] },
  orgulloso: { m: "orgulloso", f: "orgullosa" }, envidioso: { m: "envidioso", f: "envidiosa" }, romantico: { m: "romántico", f: "romántica" }, chismoso: { m: "chismoso", f: "chismosa" }, valiente: { m: "valiente", f: "valiente", no: ["cobarde"] }, cobarde: { m: "cobarde", f: "cobarde", no: ["valiente"] },
  rencoroso: { m: "rencoroso", f: "rencorosa", no: ["compasivo"] }, compasivo: { m: "compasivo", f: "compasiva", no: ["rencoroso"] }, alegre: { m: "alegre", f: "alegre" }
};
D.RECUERDOS = ["un anillo de hueso", "la espada de su abuela", "un violín sin una cuerda", "un cuchillo con nombre", "un reloj que atrasa", "una capa remendada mil veces", "un mapa con una mancha de sangre", "una moneda de dos caras", "un silbato para lobos", "un libro que nadie sabe leer", "un collar de dientes", "una llave sin puerta"];
D.ROLC = { cazadora: "#6d8f3c", medica: "#e6e2da", general: "#b8452f", bandolera: "#3a3330", inventora: "#4a6fa5", bardo: "#c2578f", exploradora: "#e2b04a", guarda: "#3f7a45", predicadora: "#b078d8" };
D.BESTIAS = {
  coloso:    { n: "Coloso",           t: "Una montaña que camina. Despierta con los temblores y las minas." },
  serpiente: { n: "Serpiente de río", t: "Come peces, y también lo que cruce un puente." },
  ciervo:    { n: "Ciervo de musgo",  t: "Donde pisa, crece el bosque." },
  enjambre:  { n: "Nube de langostas", t: "Va con el viento y se come lo verde." },
  tornado:   { n: "Tornado",          t: "Arranca árboles, techos y carretas." }
};

/* Culturas. gusta: cuánto más o menos compran · hace: cuánto mejor producen · muertos: cómo se despiden · mes: estación de su fiesta */
D.CULTURAS = {
  valle:  { n: "Gente del Valle", adj: "del valle", adjp: "del valle", col: "#d9b84a", t: "Campesinos hospitalarios. Nada los une más que una mesa larga.", gusta: { pan: 1.2, vino: 1.35, joyas: .7, armas: .8 }, hace: { trigo: 1.15 }, muertos: "tierra", mt: "Entierran a los suyos en los campos, y la tierra lo agradece.", roce: ["viento"], cost: "nadie come hasta que se sirve el más viejo", mes: 2, fiesta: { n: "la Siega Larga", usa: { vino: .012, pan: .02 }, t: "En @ celebran la Siega Larga. La mesa cruza todo el pueblo." } },
  ribera: { n: "Gente de la Ribera", adj: "ribereña", adjp: "ribereñas", col: "#4f9fd0", t: "Pescadores y comerciantes. Hablan rápido y regatean por deporte.", gusta: { pescado: 1.4, sal: 1.4, telas: 1.15, trigo: .85 }, hace: { pescado: 1.2, sal: 1.2 }, muertos: "rio", mt: "Dejan ir a sus muertos por el río. Los de más abajo no lo ven con la misma poesía.", roce: ["cumbre"], cost: "se escupe tres veces antes de subir a un bote", mes: 1, fiesta: { n: "la Noche de Faroles", usa: { vino: .008, madera: .004 }, t: "Cientos de faroles bajan por el agua en @. Antes limpian la orilla." } },
  cumbre: { n: "Gente de la Cumbre", adj: "de la cumbre", adjp: "de la cumbre", col: "#a7a9b4", t: "Mineros orgullosos. Cumplen lo que firman y no olvidan lo que les deben.", gusta: { hierro: 1.4, joyas: 1.6, armas: 1.3, vino: 1.1, pescado: .7 }, hace: { hierro: 1.2, joyas: 1.25 }, muertos: "piedra", mt: "Tallan nichos en la roca. Sus muertos no molestan a nadie.", roce: ["bosque", "ribera"], cost: "se golpea dos veces la mesa para cerrar un trato", mes: 3, fiesta: { n: "el Día del Martillo", usa: { vino: .01, hierro: .003 }, t: "En @ todos los martillos golpean al mismo tiempo. Es el Día del Martillo." } },
  bosque: { n: "Gente del Bosque", adj: "del bosque", adjp: "del bosque", col: "#5fae5a", t: "Callados, saben de hierbas. Si cortas un árbol, preguntan por qué.", gusta: { medicina: 1.4, madera: .7, telas: 1.1, hierro: .6, armas: .8 }, hace: { medicina: 1.25, madera: .85 }, muertos: "arbol", mt: "Plantan un árbol sobre cada tumba. Sus cementerios son bosques.", roce: ["cumbre"], cost: "se pide permiso en voz baja antes de cortar una rama", mes: 0, fiesta: { n: "la Plantada", usa: { pan: .008, medicina: .001 }, t: "En @ cada familia planta un árbol. A los niños les toca elegirle nombre." } },
  viento: { n: "Gente del Viento", adj: "del viento", adjp: "del viento", col: "#e08a4a", t: "Vienen de pueblos que nunca se quedaban quietos. Aman los caballos y las telas.", gusta: { telas: 1.45, sal: 1.2, joyas: 1.2, madera: .8 }, hace: { telas: 1.25, vino: 1.1 }, muertos: "fuego", mt: "Queman a sus muertos y sueltan la ceniza al viento.", roce: ["valle"], cost: "al huésped se le regala lo que elogia, así que cuidado con elogiar", mes: 1, fiesta: { n: "la Gran Carrera", usa: { vino: .008, telas: .002 }, t: "Se corre la Gran Carrera en @. Gana una yegua sin jinete." } }
};
/* Creencias: cada mundo elige tres. dem: cambia lo que se compra · celo: qué tan rápido se expande */
D.CREDOS = {
  llama:  { n: ["La Llama Paciente", "El Fuego Bueno", "Las Hijas de la Brasa"], t: "Todo lo que arde vuelve limpio.", dem: { madera: 1.4, joyas: .8 }, muertos: "fuego", celo: 1.2 },
  honda:  { n: ["La Madre Honda", "La Raíz Dormida", "El Vientre de Barro"], t: "La tierra da de comer a quien la alimenta. Las minas la lastiman.", dem: { hierro: .6, joyas: .5, trigo: 1.1 }, muertos: "tierra", celo: 1 },
  ojo:    { n: ["El Ojo Quieto", "La Orden del Silencio", "Los que Miran"], t: "Quien bebe no ve. Quien grita no oye.", dem: { vino: .25, medicina: 1.2 }, celo: .9 },
  cuentas:{ n: ["El Libro de Cuentas", "La Balanza Justa", "La Moneda Doble"], t: "Toda deuda se paga, en esta vida o en la otra.", dem: { joyas: 1.3, telas: 1.1 }, celo: 1.4 },
  cierva: { n: ["La Cierva Verde", "Los Pasos de Musgo", "El Primer Árbol"], t: "Antes de los reyes hubo un bosque, y va a volver.", dem: { madera: .6, medicina: 1.3 }, muertos: "arbol", celo: .9 },
  vientos:{ n: ["Los Siete Vientos", "La Voz del Norte", "El Soplo Antiguo"], t: "Nada es de nadie, y menos el camino.", dem: { telas: 1.3, armas: .8 }, celo: 1.5 },
  marea:  { n: ["La Marea Eterna", "El Señor del Agua", "Las Siete Olas"], t: "Todo baja al mar. No le pongas diques a nada.", dem: { sal: 1.4, pescado: 1.2 }, muertos: "rio", celo: 1.1 },
  espada: { n: ["El Filo Sagrado", "La Guerra Buena", "Los Hermanos del Yunque"], t: "La paz es el descanso entre dos pruebas.", dem: { armas: 1.8, hierro: 1.2, vino: 1.1 }, celo: 1.1 }
};
/* reciben el nombre sin artículo y con "de" ya puesto */
D.CISMAS = [(n, d) => "Los Verdaderos " + d, (n, d) => "La Reforma " + d, (n, d) => "Los Viejos " + d, (n, d) => "Los Descalzos " + d, () => "El Otro Camino"];
D.COLFE = ["#d8593f", "#4f9fd0", "#5fae5a", "#b078d8", "#e0a33a", "#d86a9a", "#4fc0b0", "#a7a9b4"];
D.GREMIOS = ["la Hermandad de la Sopa Fría", "el Gremio de los Tercos", "la Compañía del Perro Rojo", "la Liga de las Manos Sucias", "la Sociedad del Último Vaso", "los Amigos del Mapa Roto", "la Cofradía del Sombrero"];
/* Red de información */
D.MISIONES = {
  corte:    { n: "Escuchar a la corte",   t: "Guerras planeadas, oro de la corona, conspiraciones y qué piensan de ti.", dias: 16, riesgo: .1 },
  ejercito: { n: "Contar soldados",       t: "Guardia y muros de cada pueblo, y ejércitos en campaña.", dias: 12, riesgo: .08 },
  graneros: { n: "Revisar los graneros",  t: "Cuántos días de comida quedan y qué está por faltar.", dias: 10, riesgo: .03 },
  secretos: { n: "Buscar secretos",       t: "Lo que esconde la gente importante. Puedes cobrar por callar.", dias: 18, riesgo: .06 },
  objeto:   { n: "Robar un objeto único", t: "Lo más valioso que tenga la corona, o lo que te pidió recuperar otra. Si lo atrapan, dirá tu nombre.", dias: 20, riesgo: .22 },
  silencio: { n: "Borrar tus huellas",    t: "Hace desaparecer pruebas y testigos en tu contra.", dias: 14, riesgo: .12 },
  rival:    { n: "Seguir a un rival",     t: "Su oro, su ruta y si trama algo contra ti.", dias: 10, riesgo: .02 }
};
D.ALIAS = ["Gorrión", "La Tuerta", "Señor Nadie", "Media Suela", "La Prima", "Ceniza", "Dedal", "El Monaguillo", "Lluvia", "Tía Cuervo", "Botón", "El Sordo", "Mermelada", "Sin Sombra"];

/* Edificios de la base. costo oro, m madera, h hierro, w días de trabajo de una persona, et etapa mínima, zona: qué necesita cerca */
D.EDIF = {
  casa:     { n: "Casas",      costo: 25,  m: 8,  h: 0,  w: 4,  max: 40, ch: 20, et: 0, t: "Lugar para más gente. Caben más por nivel mientras más crece la base, y desde el nivel 21 son casas de piedra para muchas familias." },
  granja:   { n: "Granja",     costo: 40,  m: 6,  h: 1,  w: 6,  max: 15, ch: 5, et: 0, t: "Puestos para granjeros. Desde el nivel 6 cada nivel suma muchos más." },
  caza:     { n: "Cabaña de caza", costo: 30, m: 6, h: 1, w: 5, max: 5, ch: 3, et: 0, t: "Puestos para cazadores." },
  muelle:   { n: "Muelle",     costo: 45,  m: 12, h: 2,  w: 7,  max: 10, ch: 3, et: 0, zona: "agua", t: "Puestos para pescadores. Desde el nivel 4 cada nivel suma muchos más." },
  almacen:  { n: "Almacén",    costo: 60,  m: 14, h: 2,  w: 7,  max: 14, ch: 8, et: 0, t: "Caben 500 cosas más por nivel, y 1.000 desde el nivel 9. Desde el nivel 3 necesita bodegueros." },
  cocina:   { n: "Cocina",     costo: 45,  m: 6,  h: 3,  w: 5,  max: 6, ch: 2, et: 0, t: "Los cocineros hacen que la comida rinda hasta un 28% más. Se necesita uno cada 60 personas." },
  granero:  { n: "Granero",    costo: 70,  m: 14, h: 2,  w: 8,  max: 16, ch: 6, et: 1, t: "Guarda 5.000 de comida por nivel, y 8.000 desde el nivel 7, aparte del almacén, y casi no se echa a perder. Desde el nivel 3 necesita bodegueros." },
  molino:   { n: "Molino",     costo: 90,  m: 14, h: 5,  w: 9,  max: 10, ch: 3, et: 1, t: "Los panaderos convierten trigo en pan." },
  taller:   { n: "Aserradero", costo: 45,  m: 8,  h: 4,  w: 6,  max: 20, ch: 10, et: 1, t: "Puestos para leñadores, y cada nivel les da mejores sierras." },
  mina:     { n: "Mina",       costo: 45,  m: 10, h: 2,  w: 6,  max: 20, ch: 10, et: 1, t: "Puestos para mineros, y cada nivel llega a mejor hierro." },
  posada:   { n: "Taberna",    costo: 80,  m: 12, h: 2,  w: 8,  max: 8, ch: 4, et: 1, t: "Los viajeros pagan por comer y dormir, más si tienes rutas. Un músico sube el ánimo y llegan rumores." },
  botica:   { n: "Botica",     costo: 80,  m: 8,  h: 3,  w: 8,  max: 8, ch: 2, et: 1, t: "Los curanderos hacen medicina y frenan enfermedades." },
  establo:  { n: "Establo",    costo: 70,  m: 12, h: 3,  w: 8,  max: 10, ch: 6, et: 1, t: "Hasta el nivel 6, cada nivel da un carretero para una ruta comercial. Desde el nivel 3 trabajan mozos, y las carretas salen con más carga." },
  torre:    { n: "Torre de vigía", costo: 70, m: 14, h: 4, w: 8, max: 1, et: 1, t: "Un vigía hace más difícil que los bandidos sorprendan." },
  mercado:  { n: "Mercado",    costo: 120, m: 16, h: 4,  w: 12, max: 12, ch: 8, et: 1, t: "Se arriendan puestos: cada nivel deja oro todos los días, y más mientras más gente viva aquí. Desde el nivel 3 llegan compradores." },
  salina:   { n: "Salina",     costo: 90,  m: 10, h: 6,  w: 9,  max: 8, ch: 2, et: 1, zona: "costa", t: "Puestos para salineros." },
  telar:    { n: "Telar",      costo: 110, m: 12, h: 6,  w: 10, max: 12, ch: 6, et: 1, t: "Puestos para tejedores. Desde el nivel 7 cada nivel suma muchos más." },
  vina:     { n: "Viña",       costo: 110, m: 14, h: 3,  w: 10, max: 12, ch: 6, et: 1, t: "Puestos para viñateros. Desde el nivel 7 cada nivel suma muchos más." },
  cuartel:  { n: "Cuartel",    costo: 160, m: 20, h: 10, w: 12, max: 4,  et: 1, t: "Permite 15 soldados más por nivel." },
  muralla:  { n: "Muralla",    costo: 180, m: 20, h: 14, w: 16, max: 8, ch: 4, et: 1, t: "Todos defienden mucho mejor." },
  herreria: { n: "Herrería",   costo: 150, m: 14, h: 14, w: 12, max: 10, ch: 5, et: 2, t: "Los herreros convierten hierro y madera en armas o herramientas. Cada nivel suma puestos y mejores hornos." },
  sala:     { n: "Sala de objetos", costo: 150, m: 18, h: 4,  w: 12, max: 6, ch: 4, et: 1, t: "Exhibe 4 objetos únicos más por nivel. Las visitas dejan oro, y más si hay cuidadores." },
  plaza:    { n: "Plaza",      costo: 90,  m: 10, h: 4,  w: 8,  max: 6, ch: 1, et: 2, t: "Un lugar donde encontrarse. Sube la lealtad, y de aquí salen los barrenderos que limpian la ciudad." },
  /* rey: solo en la capital de tu reino */
  palacio:  { n: "Palacio",    costo: 1500, m: 90, h: 40, w: 90, max: 5, et: 3, rey: 1, t: "Abre los cargos de tu consejo y permite una ley por nivel. Se maneja en Más, Mi palacio." },
  universidad: { n: "Universidad", costo: 900, m: 60, h: 20, w: 70, max: 6, et: 3, rey: 1, t: "Puestos para 4 estudiosos por nivel. Descubren inventos, los enseñan a tus pueblos y mejoran el trabajo de tu capital." },
  escuela:  { n: "Escuela",    costo: 200, m: 22, h: 6,  w: 16, max: 8, ch: 2, et: 2, t: "Los maestros hacen que todos rindan más." },
  /* cie: se abren al saber una de esas ciencias (nuevos.js) */
  vidrieria: { n: "Vidriería", costo: 380, m: 36, h: 14, w: 34, max: 5, et: 2, cie: ["vidrio"], t: "Los vidrieros hacen vidrio con madera para los hornos. Desde el nivel 2, si ya saben, también lentes." },
  fundicion: { n: "Fundición", costo: 480, m: 40, h: 34, w: 40, max: 5, et: 2, cie: ["horno"], t: "Hornos altos para la herrería: los herreros hacen hasta un 50% más y gastan menos hierro." },
  asedio:   { n: "Taller de asedio", costo: 520, m: 60, h: 24, w: 40, max: 5, et: 2, cie: ["trabuquete", "torreA"], t: "Hasta 2 máquinas de asedio por nivel. Van con tus ejércitos, abren muros y ayudan a defender tu capital." },
  imprenta: { n: "Imprenta", costo: 620, m: 44, h: 22, w: 42, max: 5, et: 2, cie: ["imprenta"], t: "Los impresores hacen libros con madera. Con telas para el papel hacen el doble." },
  relojeria: { n: "Relojería", costo: 700, m: 36, h: 34, w: 44, max: 5, et: 2, cie: ["reloj"], t: "Los relojeros hacen relojes con hierro. Con vidrio hacen el doble. Es lo más caro que se puede vender." },
  salud:    { n: "Casa de salud", costo: 520, m: 44, h: 12, w: 40, max: 5, et: 2, cie: ["cirugia", "hospital"], t: "Los cirujanos sanan antes a los enfermos, también en tus pueblos. Llega y nace más gente." },
  observatorio: { n: "Observatorio", costo: 760, m: 40, h: 26, w: 48, max: 5, et: 2, cie: ["telescopio"], t: "Los astrónomos saben cuándo sembrar: los granjeros cosechan un 10% más. Tu universidad avanza hasta un 30% más rápido." },
  vapor:    { n: "Casa de máquinas", costo: 1100, m: 60, h: 70, w: 60, max: 5, et: 2, cie: ["vapor"], t: "Las máquinas mueven minas, sierras, telares, molinos y talleres: hasta un 30% más. Gasta madera todos los días y ensucia." }
};
/* Oficios. pago 0 bajo, 1 medio, 2 alto. lib: cuántos caben sin edificio. ed y sl: edificio y puestos que agrega por nivel */
D.OFICIOS = {
  granjero:    { n: "Granjero",    p: "Granjeros",    g: "comida",   pago: 0, lib: 2, ed: "granja",  sl: 4, sm: 28, t: "Siembra trigo. Mucho en otoño, casi nada en invierno." },
  cazador:     { n: "Cazador",     p: "Cazadores",    g: "comida",   pago: 0, lib: 2, ed: "caza",    sl: 3, sm: 4, t: "Trae carne para comer. Rinde según los animales que queden cerca." },
  pescador:    { n: "Pescador",    p: "Pescadores",   g: "comida",   pago: 0, lib: 2, ed: "muelle",  sl: 4, sm: 12, zona: "agua", t: "Pesca todo el año, menos en invierno." },
  recolector:  { n: "Recolector",  p: "Recolectores", g: "comida",   pago: 0, lib: 4, t: "Junta frutos y raíces en el bosque. Poco, pero sin edificio." },
  cocinero:    { n: "Cocinero",    p: "Cocineros",    g: "comida",   pago: 1, lib: 0, ed: "cocina",  sl: 1, sm: 4, t: "Hace que la misma comida alcance para más. Uno cada 60 personas." },
  panadero:    { n: "Panadero",    p: "Panaderos",    g: "comida",   pago: 1, lib: 0, ed: "molino",  sl: 2, sm: 5, t: "Convierte trigo en pan, que alimenta y vale más." },
  lenador:     { n: "Leñador",     p: "Leñadores",    g: "material", pago: 1, lib: 2, etapa: 2, ed: "taller",  sl: 3, sm: 6, t: "Corta madera. Rinde según el bosque." },
  minero:      { n: "Minero",      p: "Mineros",      g: "material", pago: 1, lib: 1, etapa: 1, ed: "mina",  sl: 3, sm: 5, t: "Saca hierro. Rinde según colinas y montañas." },
  albanil:     { n: "Constructor", p: "Constructores", g: "material", pago: 1, lib: 3, etapa: 2, t: "Levanta los edificios." },
  salinero:    { n: "Salinero",    p: "Salineros",    g: "oficio",   pago: 1, lib: 0, ed: "salina",  sl: 2, sm: 5, t: "Saca sal del mar para vender." },
  tejedor:     { n: "Tejedor",     p: "Tejedores",    g: "oficio",   pago: 1, lib: 0, ed: "telar",   sl: 2, sm: 10, t: "Hace telas para vender." },
  vinatero:    { n: "Viñatero",    p: "Viñateros",    g: "oficio",   pago: 1, lib: 0, ed: "vina",    sl: 2, sm: 10, t: "Hace vino para vender." },
  herrero:     { n: "Herrero",     p: "Herreros",     g: "oficio",   pago: 2, lib: 0, ed: "herreria", sl: 2, sm: 10, t: "Hace armas o herramientas con hierro y madera." },
  curandero:   { n: "Curandero",   p: "Curanderos",   g: "servicio", pago: 2, lib: 0, ed: "botica",  sl: 2, sm: 6, t: "Hace medicina y cuida a la gente." },
  musico:      { n: "Músico",      p: "Músicos",      g: "servicio", pago: 1, lib: 0, ed: "posada",  sl: 1, sm: 4, t: "Sube el ánimo de todos." },
  estudioso:   { n: "Estudioso",   p: "Estudiosos",   g: "servicio", pago: 2, lib: 0, ed: "universidad", sl: 4, t: "Investiga en la universidad. Mientras más hay, antes descubren." },
  maestro:     { n: "Maestro",     p: "Maestros",     g: "servicio", pago: 2, lib: 0, ed: "escuela", sl: 2, sm: 6, t: "Con uno cada 40 personas, todos rinden hasta un 28% más." },
  tendero:     { n: "Tendero",     p: "Tenderos",     g: "servicio", pago: 1, lib: 0, ed: "mercado", sl: 1, sm: 14, t: "Vende lo que sobra a buen precio." },
  carretero:   { n: "Carretero",   p: "Carreteros",   g: "servicio", pago: 1, lib: 0, ed: "establo", sl: 1, sm: 0, t: "Lleva una ruta comercial, y compra comida afuera cuando falta." },
  bodeguero:   { n: "Bodeguero",   p: "Bodegueros",   g: "servicio", pago: 0, lib: 0, ed: "almacen", ed2: "granero", de: 2, sl: 2, sm: 5, t: "Ordena el almacén y los graneros. Se echa a perder menos comida y las carretas salen mejor cargadas." },
  mozo:        { n: "Mozo de carga", p: "Mozos de carga", g: "servicio", pago: 0, lib: 0, ed: "establo", de: 2, sl: 3, sm: 10, t: "Carga las carretas de las rutas. Con tres por ruta llevan un 25% más." },
  barrendero:  { n: "Barrendero",  p: "Barrenderos",  g: "servicio", pago: 0, lib: 0, ed: "plaza", sl: 6, sm: 10, t: "Barre, saca la basura y trae agua limpia. Pasados los 150 vecinos, sin ellos la gente se enferma." },
  cuidador:    { n: "Cuidador",    p: "Cuidadores",   g: "servicio", pago: 1, lib: 0, ed: "sala", sl: 2, sm: 2, t: "Muestra los objetos del museo. Vienen hasta un 30% más de visitas." },
  vidriero:    { n: "Vidriero",    p: "Vidrieros",    g: "oficio",   pago: 1, lib: 0, ed: "vidrieria", sl: 5, t: "Hace vidrio para vender, y lentes cuando ya saben cómo." },
  impresor:    { n: "Impresor",    p: "Impresores",   g: "oficio",   pago: 2, lib: 0, ed: "imprenta", sl: 4, t: "Hace libros para vender." },
  relojero:    { n: "Relojero",    p: "Relojeros",    g: "oficio",   pago: 2, lib: 0, ed: "relojeria", sl: 3, t: "Hace relojes. Son pocos y valen mucho." },
  fundidor:    { n: "Fundidor",    p: "Fundidores",   g: "material", pago: 1, lib: 0, ed: "fundicion", sl: 4, t: "Mantiene los hornos altos. Se necesita uno cada tres herreros." },
  maquinista:  { n: "Maquinista",  p: "Maquinistas",  g: "material", pago: 2, lib: 0, ed: "vapor", sl: 4, t: "Mueve las máquinas de todos los talleres. Gasta madera cada día." },
  cirujano:    { n: "Cirujano",    p: "Cirujanos",    g: "servicio", pago: 2, lib: 0, ed: "salud", sl: 3, t: "Sana a los enfermos. Se necesita uno cada 70 personas." },
  astronomo:   { n: "Astrónomo",   p: "Astrónomos",   g: "servicio", pago: 2, lib: 0, ed: "observatorio", sl: 2, t: "Mira el cielo: ayuda a sembrar a tiempo y a los estudiosos." },
  ingeniero:   { n: "Ingeniero",   p: "Ingenieros",   g: "defensa",  pago: 2, lib: 0, ed: "asedio", sl: 3, t: "Construye máquinas de asedio para tus ejércitos." },
  guardia:     { n: "Guardia",     p: "Guardias",     g: "defensa",  pago: 1, lib: 2, ed: "muralla", sl: 3, sm: 18, t: "Cuida de ladrones y pelea si atacan." },
  vigia:       { n: "Vigía",       p: "Vigías",       g: "defensa",  pago: 1, lib: 0, ed: "torre",   sl: 1, t: "Ve venir a los bandidos." }
};
D.GRUPOS_O = { comida: "Comida", material: "Materiales y obras", oficio: "Mercancía para vender", servicio: "Servicios", defensa: "Defensa" };
D.ETAPAS = [
  { n: "Campamento", t: "Unas carpas, un fuego y muchas ganas." },
  { n: "Aldea",  pop: 10, dias: 6,  ed: { casa: 1 }, t: "Ya hay puertas que cerrar de noche." },
  { n: "Pueblo", pop: 24, dias: 10, ed: { almacen: 1, granero: 1, mercado: 1 }, t: "Los viajeros empiezan a preguntar por ti." },
  { n: "Ciudad", pop: 50, dias: 12, ed: { muralla: 1, cuartel: 1, posada: 1, escuela: 1 }, t: "Los reyes la miran en el mapa y arrugan la frente." }
];
/* lo que cuesta fundar. comida: cualquier mezcla de pan, pescado y trigo */
D.FUNDAR = { oro: 100, madera: 10, hierro: 4, comida: 12, caja: 50, gente: 4 };

D.SIL_A = ["Val", "Cor", "Tur", "Mon", "Bel", "Ar", "Os", "Lin", "Gra", "Ver", "Pen", "Sol", "Ra", "Col", "Tre", "Alm", "Bra", "Quil", "Lon", "Mal", "Ner", "Cau", "Pel", "Zar"];
D.SIL_B = ["de", "mi", "ta", "ri", "bo", "que", "la", "no", "ga", "ce", "du", "ma", "vi", "ra"];
D.SIL_C = ["ra", "nda", "rio", "zo", "lla", "ña", "gal", "dor", "mar", "cura", "nte", "seca", "rosa", "via", "quén", "hue", "co", "lén"];
D.REYES_M = ["Aldo", "Bruno", "Ciro", "Darío", "Elías", "Fermín", "Gastón", "Hernán", "Íñigo", "Joel", "Lautaro", "Marcial", "Nuño", "Ovidio", "Ramiro", "Simón", "Tadeo", "Ulises"];
D.REYES_F = ["Alba", "Berta", "Casilda", "Delia", "Elvira", "Fresia", "Greta", "Hilda", "Inés", "Jacinta", "Leonor", "Matilde", "Nora", "Olga", "Rayén", "Sabina", "Urda", "Zulema"];
D.APODOS = ["del Río", "Sin Miedo", "Manos Largas", "de Hierro", "del Norte", "Pocas Pulgas", "la Voz", "Tres Dedos", "del Alba", "Mala Cara", "Pie Ligero", "Ceja Única"];

raiz.QD = D;
if (typeof module !== "undefined") module.exports = D;
})(typeof window !== "undefined" ? window : globalThis);
