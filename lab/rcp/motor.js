/* Generador de eventos de una reanimación: compresiones a un ritmo fijo y pausas para ventilar. Sin DOM, para poder probarlo en Node. */
(function (raiz) {
  "use strict";
  /* cfg: { bpm, ciclo (compresiones por ciclo, 30), pausa (s para las 2 ventilaciones), ventilar (bool) } */
  function Generador(cfg) {
    var dt = 60 / cfg.bpm, t = 0, n = 0, ciclo = 1, total = 0, venti = false;
    return {
      /* Devuelve el siguiente evento: {tipo:"comp", t, n, ciclo, total} o {tipo:"vent", t, dur, ciclo} */
      sig: function () {
        if (venti) { venti = false; n = 0; ciclo++; var ev = { tipo: "vent", t: t, dur: cfg.pausa, ciclo: ciclo - 1 }; t += cfg.pausa; return ev; }
        n++; total++;
        var e = { tipo: "comp", t: t, n: n, ciclo: ciclo, total: total };
        t += dt;
        if (cfg.ventilar && n === cfg.ciclo) venti = true;
        return e;
      }
    };
  }
  var API = { Generador: Generador };
  if (typeof module !== "undefined" && module.exports) module.exports = API; else raiz.Rcp = API;
})(typeof window !== "undefined" ? window : this);
