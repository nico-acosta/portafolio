/* Porcentajes del panadero. Sin DOM. Todo en gramos. */
(function (raiz) {
  "use strict";
  var FACT = { fresca: 1, seca: 0.5, instantanea: 0.33 }; /* equivalencia respecto de levadura fresca */
  /* p: masa (g), hid (% hidratación total), sal (%), modo "levadura" | "madre",
     levadura: % de levadura (del tipo elegido) sobre harina; madre: % de masa madre sobre harina total; hidMadre: hidratación de la masa madre (%) */
  function receta(p) {
    var otros = p.sal / 100 + (p.extra || 0) / 100, lev = 0, levMad = 0;
    if (p.modo === "levadura") lev = p.levadura / 100;
    var harina = p.masa / (1 + p.hid / 100 + otros + lev);
    var r = { harina: harina, agua: harina * p.hid / 100, sal: harina * p.sal / 100, extra: harina * (p.extra || 0) / 100, levadura: harina * lev, madre: 0, harinaMadre: 0, aguaMadre: 0, harinaAgregar: harina, aguaAgregar: harina * p.hid / 100 };
    if (p.modo === "madre") {
      var m = harina * p.madre / 100, h = p.hidMadre / 100, hm = m / (1 + h), am = m - hm;
      r.madre = m; r.harinaMadre = hm; r.aguaMadre = am; r.harinaAgregar = harina - hm; r.aguaAgregar = r.agua - am;
      r.masaCheck = r.harinaAgregar + r.aguaAgregar + m + r.sal + r.extra;
    } else r.masaCheck = r.harinaAgregar + r.agua + r.sal + r.extra + r.levadura;
    return r;
  }
  function aFresca(pct, tipo) { return pct / FACT[tipo]; }
  /* Hidratación de masa a partir de ingredientes */
  function hidratacion(harina, agua) { return harina > 0 ? agua / harina * 100 : 0; }
  /* Tiempo estimado de fermentación en bloque (horas). Referencia: 4 h a 24 °C con 1 % de levadura fresca o 6 h a 24 °C con 20 % de masa madre. Q10 ≈ 2,5. */
  function tiempoFermentacion(temp, modo, cantidadPct, tipo) {
    var q10 = 2.5, f = Math.pow(q10, (24 - temp) / 10), base;
    if (modo === "levadura") { var fresca = Math.max(0.05, aFresca(cantidadPct, tipo)); base = 4 * Math.pow(1 / fresca, 0.6); }
    else { base = 6 * Math.pow(20 / Math.max(2, cantidadPct), 0.6); }
    return base * f;
  }
  var API = { FACT: FACT, receta: receta, aFresca: aFresca, hidratacion: hidratacion, tiempoFermentacion: tiempoFermentacion };
  if (typeof module !== "undefined" && module.exports) module.exports = API; else raiz.Pan = API;
})(typeof window !== "undefined" ? window : this);
