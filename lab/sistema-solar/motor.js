/* Mecánica orbital simple del Sistema Solar: elementos keplerianos medios (J2000), sin perturbaciones ni inclinaciones.
   Fuente de los elementos: JPL, "Keplerian Elements for Approximate Positions of the Major Planets" (1800–2050). */
(function (raiz) {
  "use strict";
  var UA_KM = 149597870.7, GM_SOL = 1.32712440018e11, GM_TIERRA = 398600.4418, C_KMS = 299792.458;
  var J2000_MS = 946728000000;   /* 2000-01-01 12:00 UTC */
  var DIA = 86400;

  /* a en UA, e, L = longitud media en J2000 (°), w = longitud del perihelio (°), P = periodo sidéreo (días), R = radio (km) */
  var CUERPOS = [
    { id: "sol", nombre: "Sol", R: 695700, color: "#ffd36b", tipo: "estrella" },
    { id: "mercurio", nombre: "Mercurio", a: 0.38709927, e: 0.20563593, L: 252.2503235, w: 77.45779628, P: 87.9691, R: 2439.7, color: "#b5aca3", tipo: "planeta" },
    { id: "venus", nombre: "Venus", a: 0.72333566, e: 0.00677672, L: 181.9790995, w: 131.60246718, P: 224.701, R: 6051.8, color: "#e8c98a", tipo: "planeta" },
    { id: "tierra", nombre: "Tierra", a: 1.00000261, e: 0.01671123, L: 100.46457166, w: 102.93768193, P: 365.25636, R: 6371.0, color: "#5aa8ff", tipo: "planeta" },
    { id: "marte", nombre: "Marte", a: 1.52371034, e: 0.0933941, L: -4.55343205, w: 336.05637041, P: 686.98, R: 3389.5, color: "#e0623d", tipo: "planeta" },
    { id: "jupiter", nombre: "Júpiter", a: 5.202887, e: 0.04838624, L: 34.39644051, w: 14.72847983, P: 4332.589, R: 69911, color: "#d9b38c", tipo: "planeta" },
    { id: "saturno", nombre: "Saturno", a: 9.53667594, e: 0.05386179, L: 49.95424423, w: 92.59887831, P: 10759.22, R: 58232, color: "#e6d29a", tipo: "planeta", anillos: true },
    { id: "urano", nombre: "Urano", a: 19.18916464, e: 0.04725744, L: 313.23810451, w: 170.9542763, P: 30688.5, R: 25362, color: "#8fe3e3", tipo: "planeta" },
    { id: "neptuno", nombre: "Neptuno", a: 30.06992276, e: 0.00859048, L: -55.12002969, w: 44.96476227, P: 60182, R: 24622, color: "#5b7cff", tipo: "planeta" },
    { id: "pluton", nombre: "Plutón", a: 39.48211675, e: 0.2488273, L: 238.92903833, w: 224.06891629, P: 90560, R: 1188.3, color: "#c9b6a3", tipo: "planeta enano" },
    { id: "luna", nombre: "Luna", centro: "tierra", a: 384400 / UA_KM, e: 0.0549, L: 218.3165, w: 83.353, P: 27.321661, R: 1737.4, color: "#cfd3da", tipo: "satélite" }
  ];
  var POR_ID = {}; CUERPOS.forEach(function (c) { POR_ID[c.id] = c; });

  var RAD = Math.PI / 180;
  function kepler(M, e) {
    M = ((M + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI;
    var E = e < 0.8 ? M : Math.PI;
    for (var i = 0; i < 12; i++) { var d = (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E)); E -= d; if (Math.abs(d) < 1e-13) break; }
    return E;
  }
  /* Posición respecto a su centro (UA, plano de la eclíptica, sentido antihorario) en t días desde J2000 */
  function relativa(c, t) {
    if (!c.a) return { x: 0, y: 0, r: 0, E: 0 };
    var M = (c.L - c.w + 360 * t / c.P) * RAD, E = kepler(M, c.e), w = c.w * RAD;
    var xp = c.a * (Math.cos(E) - c.e), yp = c.a * Math.sqrt(1 - c.e * c.e) * Math.sin(E);
    return { x: xp * Math.cos(w) - yp * Math.sin(w), y: xp * Math.sin(w) + yp * Math.cos(w), r: c.a * (1 - c.e * Math.cos(E)), E: E };
  }
  /* Posición heliocéntrica (UA) */
  function pos(id, t) {
    var c = POR_ID[id], p = relativa(c, t);
    if (c.centro) { var q = relativa(POR_ID[c.centro], t); return { x: q.x + p.x, y: q.y + p.y, r: Math.hypot(q.x + p.x, q.y + p.y), dr: p.r }; }
    return { x: p.x, y: p.y, r: p.r, dr: p.r };
  }
  /* Punto de la órbita (relativo al centro) para una anomalía excéntrica E */
  function puntoOrbita(c, E) {
    var w = c.w * RAD, xp = c.a * (Math.cos(E) - c.e), yp = c.a * Math.sqrt(1 - c.e * c.e) * Math.sin(E);
    return [xp * Math.cos(w) - yp * Math.sin(w), xp * Math.sin(w) + yp * Math.cos(w)];
  }
  /* Anomalía excéntrica del punto de la órbita que está en la dirección polar φ desde el centro */
  function EdeAngulo(c, phi) {
    var nu = phi - c.w * RAD, E = 2 * Math.atan2(Math.sqrt(1 - c.e) * Math.sin(nu / 2), Math.sqrt(1 + c.e) * Math.cos(nu / 2));
    return E;
  }
  /* Velocidad orbital (km/s) con la ecuación vis-viva y distancia al centro (UA) */
  function velocidad(c, rUA) {
    var GM = c.centro ? GM_TIERRA : GM_SOL, r = rUA * UA_KM, a = c.a * UA_KM;
    return Math.sqrt(GM * (2 / r - 1 / a));
  }
  function diasDesdeFecha(ms) { return (ms - J2000_MS) / (DIA * 1000); }
  function fechaDeDias(t) { return new Date(J2000_MS + t * DIA * 1000); }
  /* Fase de la Luna: fracción iluminada (0–1) y si crece */
  function faseLuna(t) {
    var T = pos("tierra", t), L = pos("luna", t), mx = L.x - T.x, my = L.y - T.y, sx = -T.x, sy = -T.y;
    var cosPsi = (mx * sx + my * sy) / (Math.hypot(mx, my) * Math.hypot(sx, sy)), cruz = sx * my - sy * mx;
    return { ilum: (1 - cosPsi) / 2, crece: cruz > 0, elong: Math.acos(Math.max(-1, Math.min(1, cosPsi))) / RAD };
  }
  var API = { UA_KM: UA_KM, C_KMS: C_KMS, CUERPOS: CUERPOS, POR_ID: POR_ID, pos: pos, relativa: relativa, puntoOrbita: puntoOrbita, EdeAngulo: EdeAngulo,
              velocidad: velocidad, diasDesdeFecha: diasDesdeFecha, fechaDeDias: fechaDeDias, faseLuna: faseLuna, kepler: kepler };
  if (typeof module !== "undefined" && module.exports) module.exports = API; else raiz.Solar = API;
})(typeof window !== "undefined" ? window : this);
