/* Distancia de frenado: reacción a velocidad constante y luego frenado con desaceleración constante. Sin DOM. */
(function (raiz) {
  "use strict";
  var G = 9.81;
  var SUPERFICIES = {
    seco: { n: "Asfalto seco", mu: 0.75 },
    mojado: { n: "Asfalto mojado", mu: 0.45 },
    ripio: { n: "Ripio o tierra suelta", mu: 0.35 },
    nieve: { n: "Nieve compactada", mu: 0.2 },
    hielo: { n: "Hielo", mu: 0.1 }
  };
  /* v en km/h, tr en s, mu coeficiente de roce, pend en % (positivo = subida). Devuelve metros y segundos. */
  function frenado(v, tr, mu, pend) {
    var vs = v / 3.6, th = Math.atan((pend || 0) / 100);
    var a = G * (mu * Math.cos(th) + Math.sin(th));   /* desaceleración (m/s²); en bajada baja */
    if (a <= 0.05) a = 0.05;
    var dr = vs * tr, df = vs * vs / (2 * a);
    return { a: a, dReac: dr, dFren: df, total: dr + df, tFren: vs / a, tTotal: tr + vs / a, vs: vs };
  }
  /* Velocidad (km/h) con la que se llega a un obstáculo a d metros. 0 si alcanza a detenerse. */
  function impacto(v, tr, mu, pend, d) {
    var f = frenado(v, tr, mu, pend);
    if (d >= f.total) return 0;
    if (d <= f.dReac) return v;
    var v2 = f.vs * f.vs - 2 * f.a * (d - f.dReac);
    return Math.sqrt(Math.max(0, v2)) * 3.6;
  }
  /* Posición (m) y velocidad (m/s) en el instante t desde que aparece el obstáculo */
  function estado(f, t) {
    if (t <= 0) return { x: 0, v: f.vs, fase: "reac" };
    var tr = f.dReac / f.vs;
    if (t < tr) return { x: f.vs * t, v: f.vs, fase: "reac" };
    var s = t - tr;
    if (s >= f.tFren) return { x: f.total, v: 0, fase: "fin" };
    return { x: f.dReac + f.vs * s - 0.5 * f.a * s * s, v: f.vs - f.a * s, fase: "fren" };
  }
  var API = { G: G, SUPERFICIES: SUPERFICIES, frenado: frenado, impacto: impacto, estado: estado };
  if (typeof module !== "undefined" && module.exports) module.exports = API; else raiz.Frenado = API;
})(typeof window !== "undefined" ? window : this);
