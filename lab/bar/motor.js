/* Cálculos del recetario. Sin DOM. */
(function (raiz) {
  "use strict";
  var D = (typeof module !== "undefined" && module.exports) ? require("./datos.js") : raiz.BarDatos;
  var OZ = 29.5735, CDA = 15, DENS_ETANOL = 0.789;
  var contado = function (id) { return !!D.ING[id][3]; };
  function volumen(r) { var v = 0; r.ing.forEach(function (x) { if (!contado(x[0])) v += x[1]; }); return v; }
  /* % de alcohol por volumen en la copa, considerando la dilución del hielo */
  function abv(r) { var a = 0, v = volumen(r); r.ing.forEach(function (x) { if (!contado(x[0])) a += x[1] * D.ING[x[0]][1] / 100; }); return v ? a / (v * (1 + r.dil)) * 100 : 0; }
  function mlAlcohol(r) { var a = 0; r.ing.forEach(function (x) { if (!contado(x[0])) a += x[1] * D.ING[x[0]][1] / 100; }); return a; }
  function gramosAlcohol(r) { return mlAlcohol(r) * DENS_ETANOL; }
  function volumenFinal(r) { return volumen(r) * (1 + r.dil); }
  function fuerza(r) { var a = abv(r); return a < 0.5 ? "Sin alcohol" : a < 10 ? "Suave" : a < 20 ? "Media" : "Fuerte"; }
  /* Escala: vasos -> lista de {id, nombre, cant, contado, op} */
  function escala(r, vasos) { return r.ing.map(function (x) { return { id: x[0], nombre: D.ING[x[0]][0], cant: x[1] * vasos, contado: contado(x[0]), op: !!x[2], etiqueta: D.ING[x[0]][3] || null }; }); }
  /* Agua a agregar si se prepara en jarra sin hielo: reemplaza la dilución del agitado */
  function aguaJarra(r, vasos) { return (r.tec === "agitado" || r.tec === "mezclado") ? volumen(r) * r.dil * vasos : 0; }
  function minLiquido(lista) { var m = Infinity; lista.forEach(function (x) { if (!x.contado && x.cant > 0 && x.cant < m) m = x.cant; }); return m === Infinity ? 1 : m; }
  /* ¿Qué puedo preparar? tengo = conjunto de ids. Devuelve {ok:[recetas], falta1:[{r, falta:[ids]}], faltan:[...]} */
  function coincidencias(tengo) {
    var set = {}; (tengo || []).forEach(function (i) { set[i] = 1; });
    var ok = [], falta1 = [];
    D.REC.forEach(function (r) {
      var falta = r.ing.filter(function (x) { return !x[2] && !set[x[0]]; }).map(function (x) { return x[0]; });
      if (!falta.length) ok.push(r); else if (falta.length === 1) falta1.push({ r: r, falta: falta });
    });
    return { ok: ok, falta1: falta1 };
  }
  var API = { OZ: OZ, CDA: CDA, volumen: volumen, volumenFinal: volumenFinal, abv: abv, mlAlcohol: mlAlcohol, gramosAlcohol: gramosAlcohol, fuerza: fuerza, escala: escala, aguaJarra: aguaJarra, minLiquido: minLiquido, coincidencias: coincidencias, contado: contado };
  if (typeof module !== "undefined" && module.exports) module.exports = API; else raiz.Bar = API;
})(typeof window !== "undefined" ? window : this);
