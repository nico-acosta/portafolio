/* Modelo SIR con vacunación inicial y distanciamiento por tramo. Sin DOM, para probarlo en Node. */
(function (raiz) {
  "use strict";
  /* p: R0, dias (duración infecciosa), cob (0..1), efi (0..1), i0 (fracción inicial de infectados),
     red (0..1 reducción de contactos), desde (día), dur (días), horizonte (días) */
  function simula(p) {
    var gamma = 1 / p.dias, beta0 = p.R0 * gamma, dt = 0.1, n = Math.round(p.horizonte / dt);
    var inm = Math.min(0.999, p.cob * p.efi), I = p.i0, S = Math.max(0, 1 - inm - I), R = inm;
    var t = [], Sa = [], Ia = [], Ra = [], paso = 10; /* se guarda un punto por día */
    function beta(tt) { return (p.red > 0 && tt >= p.desde && tt < p.desde + p.dur) ? beta0 * (1 - p.red) : beta0; }
    function f(tt, s, i) { var b = beta(tt) * s * i; return [-b, b - gamma * i]; }
    for (var k = 0; k <= n; k++) {
      var tt = k * dt;
      if (k % paso === 0) { t.push(tt); Sa.push(S); Ia.push(I); Ra.push(1 - S - I); }
      /* RK4 con beta constante dentro del paso (la beta cambia solo en los bordes del tramo) */
      var b = beta(tt + dt / 2);
      var g = function (s, i) { var q = b * s * i; return [-q, q - gamma * i]; };
      var k1 = g(S, I), k2 = g(S + dt / 2 * k1[0], I + dt / 2 * k1[1]), k3 = g(S + dt / 2 * k2[0], I + dt / 2 * k2[1]), k4 = g(S + dt * k3[0], I + dt * k3[1]);
      S += dt / 6 * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]); I += dt / 6 * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]);
      if (S < 0) S = 0; if (I < 0) I = 0;
    }
    return { t: t, S: Sa, I: Ia, R: Ra, inm: inm };
  }
  function resumen(r, p, capacidad) {
    var pico = 0, dPico = 0, i;
    for (i = 0; i < r.I.length; i++) if (r.I[i] > pico) { pico = r.I[i]; dPico = r.t[i]; }
    var fin = r.t.length - 1, afectados = (1 - r.S[fin] - r.inm) ;
    var sobre = 0; if (capacidad) for (i = 0; i < r.I.length; i++) if (r.I[i] > capacidad) sobre++;
    var ultimo = 0; for (i = 0; i < r.I.length; i++) if (r.I[i] > 1e-5) ultimo = r.t[i];
    return { pico: pico, diaPico: dPico, afectados: Math.max(0, afectados), diasSobre: sobre, umbral: Math.max(0, 1 - 1 / p.R0), Re: p.R0 * (1 - r.inm), duracion: ultimo };
  }
  var API = { simula: simula, resumen: resumen };
  if (typeof module !== "undefined" && module.exports) module.exports = API; else raiz.Sir = API;
})(typeof window !== "undefined" ? window : this);
