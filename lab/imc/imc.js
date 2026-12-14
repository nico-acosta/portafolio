(function (raiz) {
  "use strict";
  /* ---------- Cálculos (sin DOM) ---------- */
  function imc(kg, cm) { var m = cm / 100; return kg / (m * m); }
  /* Adultos: cortes de la OMS. Desde los 65 años: cortes del MINSAL para personas mayores. */
  function categoria(i, edad) {
    if (edad >= 65) {
      if (i <= 23) return { id: "bajo", txt: "Bajo peso", cortes: [23, 28, 32] };
      if (i < 28) return { id: "normal", txt: "Peso normal", cortes: [23, 28, 32] };
      if (i < 32) return { id: "sobre", txt: "Sobrepeso", cortes: [23, 28, 32] };
      return { id: "obeso", txt: "Obesidad", cortes: [23, 28, 32] };
    }
    var c = [18.5, 25, 30];
    if (i < 18.5) return { id: "bajo", txt: "Bajo peso", cortes: c };
    if (i < 25) return { id: "normal", txt: "Peso normal", cortes: c };
    if (i < 30) return { id: "sobre", txt: "Sobrepeso", cortes: c };
    return { id: "obeso", txt: i >= 40 ? "Obesidad grado III" : i >= 35 ? "Obesidad grado II" : "Obesidad grado I", cortes: c };
  }
  /* Rango de peso (kg) que corresponde a la categoría normal para esa estatura */
  function rangoPeso(cm, edad) {
    var m2 = Math.pow(cm / 100, 2), lo = edad >= 65 ? 23.1 : 18.5, hi = edad >= 65 ? 27.9 : 24.9;
    return [lo * m2, hi * m2];
  }
  /* Tasa metabólica basal, Mifflin-St Jeor (kcal/día) */
  function tmb(sexo, kg, cm, edad) { return 10 * kg + 6.25 * cm - 5 * edad + (sexo === "h" ? 5 : -161); }
  var ACTIVIDAD = [
    { id: "sed", f: 1.2, txt: "Sedentaria: poco o nada de ejercicio", prot: [0.8, 1.0] },
    { id: "lig", f: 1.375, txt: "Ligera: ejercicio 1 a 3 días por semana", prot: [1.0, 1.2] },
    { id: "mod", f: 1.55, txt: "Moderada: ejercicio 3 a 5 días por semana", prot: [1.2, 1.6] },
    { id: "int", f: 1.725, txt: "Intensa: ejercicio 6 a 7 días por semana", prot: [1.4, 1.8] },
    { id: "muy", f: 1.9, txt: "Muy intensa: entrenamiento doble o trabajo físico pesado", prot: [1.6, 2.0] }
  ];
  function actividad(id) { for (var i = 0; i < ACTIVIDAD.length; i++) if (ACTIVIDAD[i].id === id) return ACTIVIDAD[i]; return ACTIVIDAD[0]; }
  /* Proteína diaria (g): rango por kg según la actividad; desde los 65 años el mínimo sube a 1,0 g/kg */
  function proteina(kg, act, edad) {
    var r = actividad(act).prot.slice();
    if (edad >= 65) { r[0] = Math.max(r[0], 1.0); r[1] = Math.max(r[1], 1.2); }
    return { porKg: r, g: [r[0] * kg, r[1] * kg] };
  }
  /* Índice cintura-estatura */
  function ice(cintura, cm) {
    var v = cintura / cm, t;
    if (v < 0.4) t = "Bajo"; else if (v < 0.5) t = "Sin riesgo añadido"; else if (v < 0.6) t = "Riesgo aumentado"; else t = "Riesgo alto";
    return { v: v, txt: t };
  }
  function calcula(d) {
    var i = imc(d.kg, d.cm), cat = categoria(i, d.edad), base = tmb(d.sexo, d.kg, d.cm, d.edad), a = actividad(d.act), gasto = base * a.f;
    var r = { imc: i, cat: cat, rango: rangoPeso(d.cm, d.edad), tmb: base, gasto: gasto, prot: proteina(d.kg, d.act, d.edad) };
    r.bajar = Math.max(gasto * 0.85, base); r.subir = gasto * 1.10;
    if (d.cintura) r.ice = ice(d.cintura, d.cm);
    return r;
  }
  var API = { imc: imc, categoria: categoria, rangoPeso: rangoPeso, tmb: tmb, proteina: proteina, ice: ice, calcula: calcula, ACTIVIDAD: ACTIVIDAD };
  if (typeof module !== "undefined" && module.exports) { module.exports = API; return; }
  raiz.Imc = API;

  /* ---------- Interfaz ---------- */
  var $ = function (id) { return document.getElementById(id); };
  function num(s) { s = String(s).trim().replace(",", "."); if (!/^\d+(\.\d+)?$/.test(s)) return NaN; return parseFloat(s); }
  var f0 = function (x) { return Math.round(x).toLocaleString("es-CL"); };
  var f1 = function (x) { return (Math.round(x * 10) / 10).toLocaleString("es-CL", { minimumFractionDigits: 1 }); };
  var form = $("im-form"), err = $("im-err"), sal = $("im-sal");
  ACTIVIDAD.forEach(function (a) { var o = document.createElement("option"); o.value = a.id; o.textContent = a.txt; if (a.id === "lig") o.selected = true; $("im-act").appendChild(o); });

  function escala(i, cortes) {
    var lo = 15, hi = 40, W = 600, p = function (v) { return Math.max(0, Math.min(1, (v - lo) / (hi - lo))) * W; };
    var col = ["#4aa3df", "#3fae6b", "#e6a23c", "#d9534f"], xs = [lo, cortes[0], cortes[1], cortes[2], hi], s = "";
    for (var k = 0; k < 4; k++) s += '<rect x="' + p(xs[k]) + '" y="26" width="' + (p(xs[k + 1]) - p(xs[k])) + '" height="16" fill="' + col[k] + '"/>';
    for (k = 0; k < 3; k++) s += '<text x="' + p(cortes[k]) + '" y="62" text-anchor="middle" class="im-tick">' + String(cortes[k]).replace(".", ",") + '</text>';
    var x = p(i);
    s += '<path d="M' + (x - 8) + ' 4 L' + (x + 8) + ' 4 L' + x + ' 22 Z" class="im-marca"/>';
    return '<svg viewBox="-10 0 620 72" role="img" aria-label="Tu IMC de ' + f1(i) + ' sobre la escala de categorías">' + s + '</svg>';
  }
  function dibuja() {
    var kg = num($("im-kg").value), cm = num($("im-cm").value), edad = num($("im-edad").value), cint = $("im-cin").value.trim() ? num($("im-cin").value) : 0;
    var msg = "";
    if (!(kg >= 25 && kg <= 350)) msg = "Escribe un peso entre 25 y 350 kg.";
    else if (!(cm >= 100 && cm <= 230)) msg = "Escribe una estatura entre 100 y 230 cm.";
    else if (!(edad >= 1 && edad <= 110)) msg = "Escribe una edad entre 1 y 110 años.";
    else if (isNaN(cint) || cint < 0 || (cint && (cint < 40 || cint > 250))) msg = "La cintura va en cm, entre 40 y 250 (o déjala vacía).";
    err.textContent = msg;
    if (msg) { sal.hidden = true; return; }
    if (edad < 18) {
      sal.hidden = false;
      sal.innerHTML = '<p class="hr-aviso"><strong>Menores de 18 años:</strong> en niñas, niños y adolescentes el IMC no se interpreta con los cortes de los adultos, sino con curvas por edad y sexo (percentiles). Eso lo calcula el control sano con el pediatra o la enfermera. Tampoco corresponde calcular calorías de adulto para ajustar el peso.</p>';
      return;
    }
    var d = { sexo: $("im-sexo").value, kg: kg, cm: cm, edad: edad, act: $("im-act").value, cintura: cint || 0 }, r = calcula(d);
    var mayor = edad >= 65;
    var h = '<div class="im-escala">' + escala(r.imc, r.cat.cortes) + '</div>';
    h += '<dl class="hr-res"><div><dt>IMC</dt><dd>' + f1(r.imc) + ' <small>kg/m²</small></dd></div>'
      + '<div><dt>Categoría' + (mayor ? " (MINSAL)" : " (OMS)") + '</dt><dd>' + r.cat.txt + '</dd></div>'
      + '<div><dt>Peso en rango normal</dt><dd>' + f1(r.rango[0]) + ' a ' + f1(r.rango[1]) + ' <small>kg</small></dd></div></dl>';
    h += '<h3>Energía</h3><dl class="hr-res"><div><dt>Metabolismo basal</dt><dd>' + f0(r.tmb) + ' <small>kcal/día</small></dd></div>'
      + '<div><dt>Gasto total estimado</dt><dd>' + f0(r.gasto) + ' <small>kcal/día</small></dd></div>'
      + '<div><dt>Para mantener el peso</dt><dd>' + f0(r.gasto) + ' <small>kcal</small></dd></div></dl>';
    h += '<p class="hr-notas">El metabolismo basal es lo que gasta el cuerpo en reposo. El gasto total suma la actividad. Son estimaciones con la fórmula de Mifflin-St Jeor y pueden diferir de lo real en unos 10 a 15 %. Si quieres cambiar de peso, un ajuste moderado es alrededor de <strong>' + f0(r.bajar) + ' kcal</strong> para bajar (15 % menos, sin pasar bajo el metabolismo basal) o <strong>' + f0(r.subir) + ' kcal</strong> para subir (10 % más). Lo ideal es acordarlo con un nutricionista, sobre todo si tienes una condición de salud.</p>';
    h += '<h3>Proteína</h3><dl class="hr-res"><div><dt>Por día</dt><dd>' + f0(r.prot.g[0]) + ' a ' + f0(r.prot.g[1]) + ' <small>g</small></dd></div>'
      + '<div><dt>Por kilo de peso</dt><dd>' + f1(r.prot.porKg[0]) + ' a ' + f1(r.prot.porKg[1]) + ' <small>g/kg</small></dd></div></dl>';
    h += '<p class="hr-notas">' + (mayor ? "En personas mayores se recomienda al menos 1,0 g/kg para cuidar el músculo. " : "El mínimo para evitar carencias es 0,8 g/kg; quien entrena fuerza o resistencia suele necesitar más. ") + 'Si tienes enfermedad renal, consulta antes de subir la proteína.</p>';
    if (r.ice) h += '<h3>Cintura</h3><dl class="hr-res"><div><dt>Cintura / estatura</dt><dd>' + r.ice.v.toFixed(2).replace(".", ",") + '</dd></div><div><dt>Lectura</dt><dd>' + r.ice.txt + '</dd></div></dl><p class="hr-notas">Un valor bajo 0,5 se asocia a menos grasa abdominal. Complementa al IMC porque mira dónde está la grasa.</p>';
    sal.hidden = false; sal.innerHTML = h;
  }
  form.addEventListener("input", dibuja); form.addEventListener("change", dibuja); form.addEventListener("submit", function (e) { e.preventDefault(); dibuja(); });
  dibuja();
  window.__imc = { dibuja: dibuja };
})(typeof window !== "undefined" ? window : this);
