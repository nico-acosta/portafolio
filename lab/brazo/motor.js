/* Cinemática de un brazo plano. Ángulos en radianes, absolutos respecto del eje X; angulos[i] es el ángulo relativo de la articulación i. Sin DOM. */
(function (raiz) {
  "use strict";
  function directa(L, rel) { var x = 0, y = 0, a = 0, pts = [[0, 0]]; for (var i = 0; i < L.length; i++) { a += rel[i]; x += L[i] * Math.cos(a); y += L[i] * Math.sin(a); pts.push([x, y]); } return pts; }
  /* IK analítica de 2 eslabones. codo = +1 | -1. Devuelve {rel:[q1,q2], alcanzable}. Si no alcanza, apunta hacia el objetivo con el brazo extendido o plegado. */
  function ik2(L1, L2, x, y, codo) {
    var d2 = x * x + y * y, d = Math.sqrt(d2), alc = true;
    var rmax = L1 + L2, rmin = Math.abs(L1 - L2);
    if (d > rmax) { alc = false; var k = rmax / d; x *= k; y *= k; d2 = rmax * rmax; d = rmax; }
    else if (d < rmin) { alc = false; if (d < 1e-9) { x = rmin; y = 0; d = rmin; } else { var k2 = rmin / d; x *= k2; y *= k2; d = rmin; } d2 = d * d; }
    var c2 = (d2 - L1 * L1 - L2 * L2) / (2 * L1 * L2); c2 = Math.max(-1, Math.min(1, c2));
    var q2 = codo * Math.acos(c2), q1 = Math.atan2(y, x) - Math.atan2(L2 * Math.sin(q2), L1 + L2 * Math.cos(q2));
    return { rel: [q1, q2], alcanzable: alc };
  }
  function envuelve(a) { return Math.atan2(Math.sin(a), Math.cos(a)); }
  /* IK de 3 eslabones: se barre la orientación final φ del último eslabón; para cada φ la muñeca queda fija y los dos primeros eslabones se resuelven en forma exacta (ik2).
     Entre las soluciones se elige la más cercana a la postura anterior (movimiento suave). Si el punto no es alcanzable, extiende el brazo hacia él. */
  function ik3(L, prev, tx, ty) {
    var best = null, bc = Infinity, pasos = 720, d = Math.hypot(tx, ty), total = L[0] + L[1] + L[2], rmin = Math.max(0, 2 * Math.max(L[0], L[1], L[2]) - total), ajust = false;
    var rm2 = rmin > 0 ? rmin * 1.02 + 1e-3 : 0;
    if (d < rm2) { ajust = true; if (d < 1e-9) { tx = rm2; ty = 0; } else { tx *= rm2 / d; ty *= rm2 / d; } d = rm2; }
    if (d > total) { var a = Math.atan2(ty, tx); return { rel: [envuelve(a), 0, 0], alcanzable: false, error: d - total }; }
    for (var k = 0; k < pasos; k++) {
      var phi = -Math.PI + 2 * Math.PI * k / pasos, wx = tx - L[2] * Math.cos(phi), wy = ty - L[2] * Math.sin(phi);
      for (var s = -1; s <= 1; s += 2) {
        var r = ik2(L[0], L[1], wx, wy, s); if (!r.alcanzable) continue;
        var q3 = envuelve(phi - r.rel[0] - r.rel[1]), c = Math.abs(envuelve(r.rel[0] - prev[0])) + Math.abs(envuelve(r.rel[1] - prev[1])) + Math.abs(envuelve(q3 - prev[2]));
        if (c < bc) { bc = c; best = [r.rel[0], r.rel[1], q3]; }
      }
    }
    if (!best) { tx *= 1.0005; ty *= 1.0005; return { rel: prev.slice(), alcanzable: false, error: NaN }; }
    var f = directa(L, best)[3];
    return { rel: best.map(envuelve), alcanzable: !ajust, error: Math.hypot(f[0] - tx, f[1] - ty) };
  }
  var API = { directa: directa, ik2: ik2, ik3: ik3 };
  if (typeof module !== "undefined" && module.exports) module.exports = API; else raiz.Brazo = API;
})(typeof window !== "undefined" ? window : this);
