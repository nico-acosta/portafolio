/* Posiciones aparentes del Sol, la Luna y los planetas, y conversión a coordenadas horizontales. Sin DOM, para probarlo en Node.
   Planetas: elementos keplerianos medios de JPL (Standish), válidos 1800-2050, precisión de unos 0,1 a 0,3 grados.
   Luna: fórmulas de baja precisión del Astronomical Almanac (unos 0,3 grados). Todo se lleva al equinoccio de la fecha. */
(function (raiz) {
  "use strict";
  var R = Math.PI / 180, D = 180 / Math.PI;
  var ELEM = {
    mercurio: { n: "Mercurio", a: 0.38709927, e: 0.20563593, I: 7.00497902, L: 252.2503235, w: 77.45779628, O: 48.33076593, P: 87.9691, H: -0.42 },
    venus: { n: "Venus", a: 0.72333566, e: 0.00677672, I: 3.39467605, L: 181.9790995, w: 131.60246718, O: 76.67984255, P: 224.701, H: -4.40 },
    tierra: { n: "Tierra", a: 1.00000261, e: 0.01671123, I: -0.00001531, L: 100.46457166, w: 102.93768193, O: 0, P: 365.25636 },
    marte: { n: "Marte", a: 1.52371034, e: 0.0933941, I: 1.84969142, L: -4.55343205, w: -23.94362959, O: 49.55953891, P: 686.98, H: -1.52 },
    jupiter: { n: "Júpiter", a: 5.202887, e: 0.04838624, I: 1.30439695, L: 34.39644051, w: 14.72847983, O: 100.47390909, P: 4332.589, H: -9.40 },
    saturno: { n: "Saturno", a: 9.53667594, e: 0.05386179, I: 2.48599187, L: 49.95424423, w: 92.59887831, O: 113.66242448, P: 10759.22, H: -8.88 }
  };
  var PLANETAS = ["mercurio", "venus", "marte", "jupiter", "saturno"];
  function jd(ms) { return ms / 86400000 + 2440587.5; }
  function norm(x) { x = x % 360; return x < 0 ? x + 360 : x; }
  function kepler(M, e) {
    M = ((M + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI;
    var E = e < 0.8 ? M : Math.PI;
    for (var i = 0; i < 15; i++) { var d = (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E)); E -= d; if (Math.abs(d) < 1e-12) break; }
    return E;
  }
  /* Posición heliocéntrica (UA), eclíptica media J2000 */
  function helio(id, T) {
    var c = ELEM[id], t = T * 36525, M = (c.L + 360 * t / c.P - c.w) * R, E = kepler(M, c.e);
    var xp = c.a * (Math.cos(E) - c.e), yp = c.a * Math.sqrt(1 - c.e * c.e) * Math.sin(E);
    var w = (c.w - c.O) * R, O = c.O * R, I = c.I * R, cw = Math.cos(w), sw = Math.sin(w), cO = Math.cos(O), sO = Math.sin(O), cI = Math.cos(I), sI = Math.sin(I);
    return [(cw * cO - sw * sO * cI) * xp + (-sw * cO - cw * sO * cI) * yp, (cw * sO + sw * cO * cI) * xp + (-sw * sO + cw * cO * cI) * yp, sw * sI * xp + cw * sI * yp];
  }
  var EPS0 = 23.43929111 * R;
  /* eclíptica J2000 -> ecuatorial J2000 */
  function eclEq(v) { var c = Math.cos(EPS0), s = Math.sin(EPS0); return [v[0], v[1] * c - v[2] * s, v[1] * s + v[2] * c]; }
  function raDec(v) { var r = Math.hypot(v[0], v[1], v[2]); return { ra: norm(Math.atan2(v[1], v[0]) * D), dec: Math.asin(v[2] / r) * D, r: r }; }
  /* Precesión de coordenadas ecuatoriales J2000 a la fecha (T siglos desde J2000) */
  function precesion(ra, dec, T) {
    var z1 = (2306.2181 * T + 0.30188 * T * T + 0.017998 * T * T * T) / 3600 * R, z2 = (2306.2181 * T + 1.09468 * T * T + 0.018203 * T * T * T) / 3600 * R, th = (2004.3109 * T - 0.42665 * T * T - 0.041833 * T * T * T) / 3600 * R;
    var a = ra * R, d = dec * R, A = Math.cos(d) * Math.sin(a + z1), B = Math.cos(th) * Math.cos(d) * Math.cos(a + z1) - Math.sin(th) * Math.sin(d), C = Math.sin(th) * Math.cos(d) * Math.cos(a + z1) + Math.cos(th) * Math.sin(d);
    return { ra: norm((Math.atan2(A, B) + z2) * D), dec: Math.asin(Math.max(-1, Math.min(1, C))) * D };
  }
  function elongacion(ra1, dec1, ra2, dec2) {
    var a = ra1 * R, b = dec1 * R, c = ra2 * R, d = dec2 * R;
    return Math.acos(Math.max(-1, Math.min(1, Math.sin(b) * Math.sin(d) + Math.cos(b) * Math.cos(d) * Math.cos(a - c)))) * D;
  }
  /* Sol y planetas (geocéntricos, de la fecha). Devuelve {sol:{ra,dec,dist}, planetas:{id:{ra,dec,dist,mag,fase}}} */
  function cuerpos(ms) {
    var T = (jd(ms) - 2451545) / 36525, tie = helio("tierra", T), out = { T: T, planetas: {} };
    var sv = eclEq([-tie[0], -tie[1], -tie[2]]), s = raDec(sv), sp = precesion(s.ra, s.dec, T);
    out.sol = { ra: sp.ra, dec: sp.dec, dist: s.r, ra0: s.ra, dec0: s.dec };
    PLANETAS.forEach(function (id) {
      var h = helio(id, T), g = [h[0] - tie[0], h[1] - tie[1], h[2] - tie[2]], q = raDec(eclEq(g)), p = precesion(q.ra, q.dec, T);
      var r = Math.hypot(h[0], h[1], h[2]), Dl = q.r, Rs = s.r, ci = (r * r + Dl * Dl - Rs * Rs) / (2 * r * Dl), i = Math.acos(Math.max(-1, Math.min(1, ci))) * D, c = ELEM[id], m;
      if (id === "mercurio") m = c.H + 5 * Math.log10(r * Dl) + 0.038 * i - 0.000273 * i * i + 2e-6 * i * i * i;
      else if (id === "venus") m = c.H + 5 * Math.log10(r * Dl) + 0.0009 * i + 0.000239 * i * i - 6.5e-7 * i * i * i;
      else if (id === "marte") m = c.H + 5 * Math.log10(r * Dl) + 0.016 * i;
      else if (id === "jupiter") m = c.H + 5 * Math.log10(r * Dl) + 0.005 * i;
      else m = c.H + 5 * Math.log10(r * Dl);
      out.planetas[id] = { nombre: c.n, ra: p.ra, dec: p.dec, ra0: q.ra, dec0: q.dec, dist: Dl, mag: m, fase: (1 + Math.cos(i * R)) / 2, elong: elongacion(p.ra, p.dec, sp.ra, sp.dec) };
    });
    return out;
  }
  /* Luna (geocéntrica, de la fecha) con paralaje horizontal en grados */
  function luna(ms) {
    var T = (jd(ms) - 2451545) / 36525, s = function (a, b) { return Math.sin((a + b * T) * R); }, c = function (a, b) { return Math.cos((a + b * T) * R); };
    var lam = 218.32 + 481267.881 * T + 6.29 * s(135.0, 477198.87) - 1.27 * s(259.3, -413335.36) + 0.66 * s(235.7, 890534.22) + 0.21 * s(269.9, 954397.74) - 0.19 * s(357.5, 35999.05) - 0.11 * s(186.5, 966404.03);
    var bet = 5.13 * s(93.3, 483202.02) + 0.28 * s(228.2, 960400.89) - 0.28 * s(318.3, 6003.15) - 0.17 * s(217.6, -407332.21);
    var par = 0.9508 + 0.0518 * c(135.0, 477198.87) + 0.0095 * c(259.3, -413335.36) + 0.0078 * c(235.7, 890534.22) + 0.0028 * c(269.9, 954397.74);
    var eps = (23.439291 - 0.0130042 * T) * R, l = lam * R, b = bet * R;
    var x = Math.cos(b) * Math.cos(l), y = Math.cos(b) * Math.sin(l) * Math.cos(eps) - Math.sin(b) * Math.sin(eps), z = Math.cos(b) * Math.sin(l) * Math.sin(eps) + Math.sin(b) * Math.cos(eps);
    return { ra: norm(Math.atan2(y, x) * D), dec: Math.asin(z) * D, lam: norm(lam), bet: bet, par: par, dist: 6378.14 / Math.sin(par * R) };
  }
  /* Fase: ángulo Sol-Luna-Tierra aproximado por la elongación */
  function faseLuna(lun, sol) {
    var psi = elongacion(lun.ra, lun.dec, sol.ra, sol.dec), k = (1 - Math.cos(psi * R)) / 2;
    /* edad en grados de elongación eclíptica (0 nueva, 180 llena) */
    var lamSol = norm(Math.atan2(Math.sin(sol.ra * R) * Math.cos(EPS0) + Math.tan(sol.dec * R) * Math.sin(EPS0), Math.cos(sol.ra * R)) * D);
    var ang = norm(lun.lam - lamSol);
    var nom = ang < 22.5 || ang >= 337.5 ? "Luna nueva" : ang < 67.5 ? "Creciente" : ang < 112.5 ? "Cuarto creciente" : ang < 157.5 ? "Gibosa creciente" : ang < 202.5 ? "Luna llena" : ang < 247.5 ? "Gibosa menguante" : ang < 292.5 ? "Cuarto menguante" : "Menguante";
    return { k: k, ang: ang, nombre: nom, creciente: ang < 180 };
  }
  function gmst(ms) { var d = jd(ms) - 2451545, T = d / 36525; return norm(280.46061837 + 360.98564736629 * d + 0.000387933 * T * T - T * T * T / 38710000); }
  /* Coordenadas horizontales. lat y lon en grados (lon este positivo). az desde el norte hacia el este. */
  function horizontal(ra, dec, lat, lon, ms) {
    var H = (gmst(ms) + lon - ra) * R, d = dec * R, f = lat * R;
    var sa = Math.sin(f) * Math.sin(d) + Math.cos(f) * Math.cos(d) * Math.cos(H);
    var norte = Math.sin(d) * Math.cos(f) - Math.cos(d) * Math.sin(f) * Math.cos(H), este = -Math.cos(d) * Math.sin(H);
    return { alt: Math.asin(Math.max(-1, Math.min(1, sa))) * D, az: norm(Math.atan2(este, norte) * D) };
  }
  /* Paralaje de la Luna en altura (grados) */
  function conParalaje(alt, par) { return alt - par * Math.cos(alt * R); }
  /* Salida y puesta de un cuerpo entre ms0 y ms0 + 24 h (pasos de 5 min). f(ms) -> {ra,dec}; h0 altura del horizonte aparente. */
  function salidaPuesta(f, lat, lon, ms0, h0, ajustaAlt, horas) {
    var sal = null, pue = null, paso = 300000, prev = null;
    for (var t = ms0; t <= ms0 + (horas || 24) * 3600000; t += paso) {
      var p = f(t), a = horizontal(p.ra, p.dec, lat, lon, t).alt; if (ajustaAlt) a = ajustaAlt(a, p) ; a -= h0;
      if (prev !== null && ((prev < 0) !== (a < 0))) {
        var tt = t - paso + paso * (0 - prev) / (a - prev);
        if (a > prev) { if (sal === null) sal = tt; } else { if (pue === null) pue = tt; }
      }
      prev = a;
    }
    return { sale: sal, pone: pue };
  }
  var API = { ELEM: ELEM, PLANETAS: PLANETAS, jd: jd, gmst: gmst, cuerpos: cuerpos, luna: luna, faseLuna: faseLuna, precesion: precesion, horizontal: horizontal, conParalaje: conParalaje, salidaPuesta: salidaPuesta, elongacion: elongacion, norm: norm, EPS0: EPS0 };
  if (typeof module !== "undefined" && module.exports) module.exports = API; else raiz.Efem = API;
})(typeof window !== "undefined" ? window : this);
