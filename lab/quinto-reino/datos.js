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
  telas:        { n: "Telas",        base: 18, dem: 0.14, sup: 1.0 },
  medicina:     { n: "Medicina",     base: 28, dem: 0.07, sup: 1.12 },
  vino:         { n: "Vino",         base: 21, dem: 0.12, sup: 1.1 }
};
D.LB = Object.keys(D.BIENES);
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
  hierro:   { n: "Fiebre del hierro",  t: "Todos quieren armas y pagan el doble por ellas." }
};

D.ORIGENES = {
  panadera:  { n: "Familia panadera", t: "Conoces a la gente. Partes con pan y mejor reputación.", oro: 110, carga: { pan: 14 }, rep: 12, sigilo: 0 },
  desertor:  { n: "Desertor",         t: "Sabes pelear. Partes con 4 escoltas, pero un reino te busca.", oro: 130, carga: { armas: 2 }, rep: 0, sigilo: 0.05, escolta: 4 },
  contraband:{ n: "Contrabandista",   t: "Te mueves de noche. Tus sabotajes dejan menos pistas.", oro: 140, carga: { vino: 5 }, rep: -6, sigilo: 0.18 },
  noble:     { n: "Noble sin tierras", t: "Tienes más oro y contactos, pero también una deuda.", oro: 420, carga: {}, rep: 5, sigilo: 0, deuda: 380 }
};

D.RANGOS = [
  { n: "Buhonero",    t: "Junta 500 de fortuna y compra tu primera bodega." },
  { n: "Comerciante", t: "Junta 2.500 de fortuna y funda tu base." },
  { n: "Señor",       t: "Junta 9.000 de fortuna y mantén 25 tropas." },
  { n: "Potencia",    t: "Los reyes ya te miran como a un igual." }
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
  revuelta: { n: "Encender una revuelta",   dif: 0.25, pista: 34, afecta: [], t: "Sube mucho el descontento. Puede cambiar de bandera." },
  carta:    { n: "Falsificar una carta",    dif: 0.28, pista: 42, afecta: ["armas"], t: "Dos reinos creerán que el otro los insultó." },
  rey:      { n: "Eliminar al monarca",     dif: 0.5,  pista: 80, afecta: [], t: "Solo en la capital. La sucesión puede partir el reino." }
};
D.METODOS = {
  yo:       { n: "Ir en persona",  t: "Gratis, pero alguien puede reconocerte.", costo: 0,  exito: 0.86, pista: 1 },
  bandidos: { n: "Pagar bandidos", t: "Deja menos rastro. A veces vuelven a cobrar.", costo: 70, exito: 0.8, pista: 0.55 },
  disfraz:  { n: "Con uniformes de otro reino", t: "Necesitas 3 escoltas. Culpas a otro desde el principio.", costo: 170, exito: 0.88, pista: 0.4 }
};

/* Edificios de la base */
D.EDIF = {
  almacen: { n: "Almacén",   costo: 200, max: 4, t: "Más espacio para guardar (+150 por nivel)." },
  granja:  { n: "Granja",    costo: 260, max: 4, t: "Produce trigo cada día." },
  molino:  { n: "Molino",    costo: 320, max: 3, t: "Convierte trigo en pan." },
  taller:  { n: "Aserradero y mina", costo: 380, max: 3, t: "Extrae madera y hierro según el terreno." },
  herreria:{ n: "Herrería",  costo: 520, max: 3, t: "Convierte hierro y madera en armas." },
  cuartel: { n: "Cuartel",   costo: 350, max: 4, t: "Permite entrenar más tropas (+15 por nivel)." },
  muralla: { n: "Muralla",   costo: 400, max: 4, t: "Tus defensores pelean mucho mejor." },
  posada:  { n: "Posada",    costo: 300, max: 2, t: "Los viajeros te traen rumores gratis." }
};

D.SIL_A = ["Val", "Cor", "Tur", "Mon", "Bel", "Ar", "Os", "Lin", "Gra", "Ver", "Pen", "Sol", "Ra", "Col", "Tre", "Alm", "Bra", "Quil", "Lon", "Mal", "Ner", "Cau", "Pel", "Zar"];
D.SIL_B = ["de", "mi", "ta", "ri", "bo", "que", "la", "no", "ga", "ce", "du", "ma", "vi", "ra"];
D.SIL_C = ["ra", "nda", "rio", "zo", "lla", "ña", "gal", "dor", "mar", "cura", "nte", "seca", "rosa", "via", "quén", "hue", "co", "lén"];
D.REYES_M = ["Aldo", "Bruno", "Ciro", "Darío", "Elías", "Fermín", "Gastón", "Hernán", "Íñigo", "Joel", "Lautaro", "Marcial", "Nuño", "Ovidio", "Ramiro", "Simón", "Tadeo", "Ulises"];
D.REYES_F = ["Alba", "Berta", "Casilda", "Delia", "Elvira", "Fresia", "Greta", "Hilda", "Inés", "Jacinta", "Leonor", "Matilde", "Nora", "Olga", "Rayén", "Sabina", "Urda", "Zulema"];
D.APODOS = ["del Río", "Sin Miedo", "Manos Largas", "de Hierro", "del Norte", "Pocas Pulgas", "la Voz", "Tres Dedos", "del Alba", "Mala Cara", "Pie Ligero", "Ceja Única"];

raiz.QD = D;
if (typeof module !== "undefined") module.exports = D;
})(typeof window !== "undefined" ? window : globalThis);
