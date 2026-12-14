/* Calendario de siembra: valores de referencia para la zona central de Chile (Santiago a Maule, valle). Las demás zonas se
   obtienen desplazando los meses según el clima (ver siembra.js). Meses 1 a 12. Fuentes de contraste: INIA, INTA, guías de huerta de Chile. */
(function (raiz) {
  /* tipo: calor = no resiste heladas (se siembra en primavera); frio = resiste el frío (otoño o invierno); neutro = casi todo el año
     d: siembra directa, a: almácigo, t: trasplante, c: cosecha; dias: aproximados desde siembra o trasplante hasta cosechar */
  var CULTIVOS = [
    { id: "tomate", n: "Tomate", g: "fruto", tipo: "calor", a: "7-9", t: "10-11", c: "12-4", dias: "90 a 120 desde el trasplante", nota: "Sol pleno, tutor y riego regular sin mojar las hojas." },
    { id: "pimenton", n: "Pimentón y ají", g: "fruto", tipo: "calor", a: "8-9", t: "10-11", c: "1-5", dias: "100 a 130 desde el trasplante", nota: "Pide calor y suelo suelto; no trasplantar con riesgo de helada." },
    { id: "pepino", n: "Pepino de ensalada", g: "fruto", tipo: "calor", d: "10-12", c: "1-4", dias: "60 a 80", nota: "Mejor con tutor; riego parejo para evitar frutos amargos." },
    { id: "zapalloit", n: "Zapallo italiano", g: "fruto", tipo: "calor", d: "9-12", c: "11-4", dias: "50 a 70", nota: "Una o dos plantas rinden bastante; mucho espacio y riego." },
    { id: "zapallo", n: "Zapallo camote", g: "fruto", tipo: "calor", d: "10-11", c: "3-5", dias: "120 a 150", nota: "Ocupa mucho espacio. Se cosecha cuando el pedúnculo se seca." },
    { id: "choclo", n: "Choclo (maíz)", g: "fruto", tipo: "calor", d: "10-12", c: "1-4", dias: "90 a 120", nota: "Sembrar en bloques de varias hileras para que polinice bien." },
    { id: "pgreen", n: "Poroto verde", g: "fruto", tipo: "calor", d: "10-12", c: "12-3", dias: "60 a 80", nota: "No resiste heladas. Siembra directa, no se trasplanta." },
    { id: "albahaca", n: "Albahaca", g: "hierba", tipo: "calor", a: "9-10", t: "10-12", c: "11-4", dias: "50 a 70", nota: "Despunta las flores para que siga produciendo hojas." },
    { id: "lechuga", n: "Lechuga", g: "hoja", tipo: "neutro", a: "2-5,8-9", t: "3-6,9-10", c: "5-12", dias: "45 a 70", nota: "En pleno verano tiende a espigar (florecer): conviene sombra." },
    { id: "acelga", n: "Acelga", g: "hoja", tipo: "neutro", d: "2-4,8-10", c: "4-12", dias: "60 a 80", nota: "Se cosechan hojas externas y la planta rebrota." },
    { id: "espinaca", n: "Espinaca", g: "hoja", tipo: "frio", d: "3-8", c: "5-10", dias: "45 a 60", nota: "Con el calor y los días largos se va a flor." },
    { id: "cilantro", n: "Cilantro", g: "hierba", tipo: "frio", d: "3-9", c: "5-11", dias: "40 a 60", nota: "Siembras sucesivas cada 3 semanas; se espiga con el calor." },
    { id: "perejil", n: "Perejil", g: "hierba", tipo: "neutro", d: "3-5,8-10", c: "5-12", dias: "70 a 90", nota: "Germina lento. Remoja las semillas antes." },
    { id: "rabanito", n: "Rabanito", g: "raiz", tipo: "neutro", d: "3-5,8-10", c: "4-12", dias: "25 a 40", nota: "Es el más rápido: sirve para estrenar un huerto." },
    { id: "zanahoria", n: "Zanahoria", g: "raiz", tipo: "neutro", d: "8-12", c: "11-5", dias: "90 a 120", nota: "Suelo suelto y sin piedras; raleo cuando tenga 5 cm." },
    { id: "betarraga", n: "Betarraga", g: "raiz", tipo: "neutro", d: "8-12", c: "11-5", dias: "70 a 100", nota: "Cada semilla da varias plantas: hay que ralear." },
    { id: "papa", n: "Papa", g: "raiz", tipo: "calor", d: "8-10", c: "12-3", dias: "90 a 120", nota: "Se siembra con trozos de papa con brotes. Aporca cuando crezca." },
    { id: "ajo", n: "Ajo", g: "bulbo", tipo: "frio", d: "4-6", c: "11-1", dias: "180 a 210", nota: "Dientes con la punta hacia arriba. Se cosecha cuando se secan las hojas." },
    { id: "cebolla", n: "Cebolla", g: "bulbo", tipo: "frio", a: "3-5", t: "6-8", c: "12-3", dias: "180 a 240", nota: "Se trasplanta cuando el plantín tiene el grosor de un lápiz." },
    { id: "cebollin", n: "Cebollín", g: "bulbo", tipo: "neutro", a: "3-5,8-9", t: "5-7,9-10", c: "6-12", dias: "90 a 120", nota: "Se puede ir cortando las hojas sin sacar la planta." },
    { id: "haba", n: "Haba", g: "legumbre", tipo: "frio", d: "5-7", c: "10-12", dias: "150 a 180", nota: "Resiste heladas. Aporta nitrógeno al suelo." },
    { id: "arveja", n: "Arveja", g: "legumbre", tipo: "frio", d: "5-8", c: "9-12", dias: "90 a 120", nota: "Necesita tutor o malla. No le gusta el calor." },
    { id: "brocoli", n: "Brócoli", g: "col", tipo: "frio", a: "1-3,8", t: "3-4,9", c: "6-11", dias: "70 a 100 desde el trasplante", nota: "Después de cortar la cabeza central salen brotes laterales." },
    { id: "coliflor", n: "Coliflor", g: "col", tipo: "frio", a: "1-3", t: "3-4", c: "6-10", dias: "90 a 120 desde el trasplante", nota: "Exigente en agua y fertilidad. Protege la cabeza del sol." },
    { id: "repollo", n: "Repollo", g: "col", tipo: "frio", a: "1-3,8-9", t: "3-5,9-10", c: "6-12", dias: "90 a 130 desde el trasplante", nota: "Vigila las orugas de la mariposa de la col." },
    { id: "frutilla", n: "Frutilla", g: "fruto", tipo: "neutro", t: "4-6", c: "10-1", dias: "6 a 8 meses desde la plantación", nota: "Se planta con estolones o plantas. Da frutos varios años." }
  ];
  var ZONAS = [
    { id: "norte", n: "Norte (Arica a Coquimbo)", desc: "Clima cálido y seco, sin heladas en la costa. Las hortalizas de verano se pueden adelantar y varias de invierno crecen casi todo el año.", ejemplo: "La Serena, Copiapó, Arica" },
    { id: "central", n: "Zona central (Valparaíso a Maule)", desc: "Clima mediterráneo: inviernos fríos y lluviosos con heladas en el interior, y veranos secos y calurosos. Es la zona que usa la tabla base.", ejemplo: "Santiago, Rancagua, Talca" },
    { id: "centrosur", n: "Centro sur (Ñuble a Araucanía)", desc: "Más lluvia y más frío. Las siembras de primavera se retrasan unas semanas y el otoño llega antes.", ejemplo: "Chillán, Concepción, Temuco" },
    { id: "sur", n: "Sur (Los Ríos y Los Lagos)", desc: "Lluvioso y fresco todo el año, con veranos cortos. Conviene proteger con invernadero lo que pide calor.", ejemplo: "Valdivia, Osorno, Puerto Montt" },
    { id: "austral", n: "Austral (Aysén y Magallanes)", desc: "Verano muy corto y frío. Lo que pide calor va en invernadero; al aire libre crecen papa, col, arveja, haba, lechuga, rabanito y raíces.", ejemplo: "Coyhaique, Punta Arenas" }
  ];
  /* desplazamiento en meses por zona y tipo de cultivo. Norte adelanta las siembras de calor y atrasa las de frío. */
  var API = { CULTIVOS: CULTIVOS, ZONAS: ZONAS };
  if (typeof module !== "undefined" && module.exports) module.exports = API; else raiz.SiembraDatos = API;
})(typeof window !== "undefined" ? window : this);
