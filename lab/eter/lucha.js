/* Éter: arte y animación del combate lateral (títeres de píxeles para humanos, rigs por rebanadas para monstruos). */
(function (raiz) {
  "use strict";
  var E = raiz.Eter = raiz.Eter || {}, A = E.Arte, col = A.col, mk = A.mk;
  var cvT = mk(80, 80), gT = cvT.getContext("2d"), cvF = mk(80, 80), gF = cvF.getContext("2d");
  var FX = 40, FY = 70;
  function cl(x, a, b) { return x < a ? a : x > b ? b : x; }
  function ramp(t, a, b) { return cl((t - a) / (b - a), 0, 1); }
  function sm(x) { return x * x * (3 - 2 * x); }
  function K(t, p) { if (t <= p[0][0]) return p[0][1]; for (var i = 1; i < p.length; i++) if (t <= p[i][0]) { var a = p[i - 1], b = p[i]; return a[1] + (b[1] - a[1]) * sm((t - a[0]) / (b[0] - a[0])); } return p[p.length - 1][1]; }
  function lin(g, x0, y0, x1, y1, w, c) {
    g.fillStyle = c; var dx = x1 - x0, dy = y1 - y0, n = Math.max(Math.abs(dx), Math.abs(dy), 1), h = w >> 1;
    for (var i = 0; i <= n; i++) g.fillRect(Math.round(x0 + dx * i / n) - h, Math.round(y0 + dy * i / n) - h, w, w);
  }

  /* ---------- armas ---------- */
  function arma(g, tipo, x, y, a, P) {
    var c = Math.cos(a), s = Math.sin(a), tx, ty;
    if (tipo === "pistola") {
      lin(g, x, y, x - s * 4, y + c * 4, 2, col("E")); lin(g, x, y, x + c * 7, y + s * 7, 2, col("e")); lin(g, x + c * 2, y + s * 2, x + c * 3, y + s * 3 - 1, 3, col("E")); lin(g, x + c * 5, y + s * 5, x + c * 8, y + s * 8, 1, col("f"));
      tx = x + c * 9; ty = y + s * 9;
    } else if (tipo === "revolver" || tipo === "salobre" || tipo === "abordaje" || tipo === "arcabuz" || tipo === "doble") {
      var nx = -s, ny = c, pt2 = function (d, o) { return [x + c * d + nx * o, y + s * d + ny * o]; }, q0, q1;
      function seg(d0, o0, d1, o1, w, k) { q0 = pt2(d0, o0); q1 = pt2(d1, o1); lin(g, q0[0], q0[1], q1[0], q1[1], w, col(k)); }
      var Lb = tipo === "salobre" ? 12 : tipo === "abordaje" ? 6 : tipo === "arcabuz" ? 10 : tipo === "doble" ? 9 : 8;
      seg(0, 0, -4, 4, tipo === "abordaje" ? 3 : 2, tipo === "salobre" || tipo === "abordaje" ? "7" : "E");
      if (tipo === "doble") {
        seg(0, -2, Lb, -2, 1, "f"); seg(0, 2, Lb, 2, 1, "f"); seg(0, 0, Lb - 1, 0, 1, "n"); seg(0, 0, 4, 0, 5, "E"); seg(3, -2, 3, 2, 1, "f"); seg(Lb - 1, -2, Lb - 1, 2, 1, "y");
      } else if (tipo === "revolver") {
        seg(0, 0, Lb, 0, 2, "e"); seg(1, 0, 4, 0, 4, "f"); seg(2, 0, 3, 0, 2, "n"); seg(Lb - 1, -1, Lb, -1, 1, "w");
      } else if (tipo === "salobre") {
        seg(0, 0, Lb, 0, 2, "e"); seg(1, 0, 5, 0, 4, "y"); seg(2, 0, 4, 0, 2, "8"); seg(Lb - 2, -1, Lb - 2, 2, 1, "y"); seg(Lb - 1, 0, Lb, 0, 2, "f");
      } else if (tipo === "arcabuz") {
        seg(0, 0, Lb, 0, 3, "E"); seg(1, -1, Lb - 1, -1, 1, "c"); seg(3, 0, 6, 0, 5, "e"); seg(Lb - 2, 0, Lb, 0, 4, "f"); seg(7, 1, 8, 1, 1, "c");
      } else {
        seg(0, 0, 3, 0, 5, "8"); seg(3, 0, Lb, 0, 4, "e"); seg(Lb - 1, -1, Lb, -1, 4, "f"); seg(1, 0, 3, 0, 2, "6");
      }
      tx = x + c * (Lb + 1); ty = y + s * (Lb + 1);
    } else if (tipo === "rifle") {
      lin(g, x - c * 5, y - s * 5, x + c * 1, y + s * 1, 3, col("7")); lin(g, x, y, x + c * 14, y + s * 14, 2, col("E")); lin(g, x + c * 2, y + s * 2, x + c * 9, y + s * 9, 3, col("e"));
      lin(g, x + c * 4 - s * 2, y + s * 4 + c * 2, x + c * 6 - s * 5, y + s * 6 + c * 5, 2, col("n")); lin(g, x + c * 12, y + s * 12, x + c * 14, y + s * 14, 1, col("f"));
      tx = x + c * 15; ty = y + s * 15;
    } else if (tipo === "francotirador") {
      lin(g, x - c * 6, y - s * 6, x + c * 1, y + s * 1, 3, col("6")); lin(g, x - c * 1, y - s * 1, x + c * 17, y + s * 17, 2, col("E")); lin(g, x + c * 1, y + s * 1, x + c * 8, y + s * 8, 3, col("e"));
      lin(g, x + c * 3 + s * 3, y + s * 3 - c * 3, x + c * 11 + s * 3, y + s * 11 - c * 3, 3, col("n")); lin(g, x + c * 4 + s * 2, y + s * 4 - c * 2, x + c * 4 + s * 3, y + s * 4 - c * 3, 1, col("n"));
      lin(g, x + c * 11 + s * 3, y + s * 11 - c * 3, x + c * 12 + s * 3, y + s * 12 - c * 3, 3, col("c")); lin(g, x + c * 16, y + s * 16, x + c * 18, y + s * 18, 1, col("f"));
      tx = x + c * 19; ty = y + s * 19;
    } else if (tipo === "gatling") {
      var sp = P.spin || 0, nxg = -s, nyg = c, ox = [0, 2.1, 4.2];
      lin(g, x - c * 5, y - s * 5, x + c * 1, y + s * 1, 3, col("7"));
      lin(g, x + c * 1, y + s * 1, x + c * 6, y + s * 6, 7, col("E")); lin(g, x + c * 2, y + s * 2, x + c * 5, y + s * 5, 3, col("e"));
      for (var ib = 0; ib < 3; ib++) { var ang = sp + ox[ib], off = Math.sin(ang) * 3, fr = Math.cos(ang) > 0; lin(g, x + c * 6 + nxg * off, y + s * 6 + nyg * off, x + c * 16 + nxg * off, y + s * 16 + nyg * off, fr ? 2 : 1, col(fr ? "f" : "e")); }
      lin(g, x + c * 9 + nxg * -4, y + s * 9 + nyg * -4, x + c * 9 + nxg * 4, y + s * 9 + nyg * 4, 1, col("y")); lin(g, x + c * 15 + nxg * -4, y + s * 15 + nyg * -4, x + c * 15 + nxg * 4, y + s * 15 + nyg * 4, 1, col("y"));
      lin(g, x + c * 3 + nxg * 4, y + s * 3 + nyg * 4, x + c * 5 + nxg * 8, y + s * 5 + nyg * 8, 5, col("6")); lin(g, x + c * 4 + nxg * 6, y + s * 4 + nyg * 6, x + c * 5 + nxg * 6, y + s * 5 + nyg * 6, 2, col("y"));
      lin(g, x - c * 1 + nxg * -3, y - s * 1 + nyg * -3, x - c * 1 + nxg * -6, y - s * 1 + nyg * -6, 1, col("e"));
      tx = x + c * 17; ty = y + s * 17;
    } else if (tipo === "espada" || tipo === "cuchillo" || tipo === "sable") {
      var L = tipo === "cuchillo" ? 7 : tipo === "sable" ? 13 : 16;
      lin(g, x - c * 3, y - s * 3, x + c * 1, y + s * 1, 2, col("6")); lin(g, x - s * 3 + c, y + c * 3 + s, x + s * 3 + c, y - c * 3 + s, 1, col("y"));
      lin(g, x + c * 2, y + s * 2, x + c * L, y + s * L, 2, col(tipo === "sable" ? "4" : "f")); lin(g, x + c * 3, y + s * 3, x + c * (L - 1), y + s * (L - 1), 1, col("w"));
      tx = x + c * (L + 1); ty = y + s * (L + 1);
    } else if (tipo === "baston") {
      lin(g, x - c * 8, y - s * 8, x + c * 11, y + s * 11, 2, col("7")); lin(g, x - c * 8, y - s * 8, x + c * 11, y + s * 11, 1, col("9"));
      tx = x + c * 13; ty = y + s * 13; g.fillStyle = col(P.orbe || "c"); g.fillRect(Math.round(tx) - 2, Math.round(ty) - 2, 4, 4); g.fillStyle = col("w"); g.fillRect(Math.round(tx) - 1, Math.round(ty) - 1, 1, 1);
    } else if (tipo === "garrote") {
      lin(g, x - c * 2, y - s * 2, x + c * 10, y + s * 10, 3, col("7")); lin(g, x + c * 8, y + s * 8, x + c * 11, y + s * 11, 4, col("6")); tx = x + c * 11; ty = y + s * 11;
    } else { tx = x + c * 3; ty = y + s * 3; }
    return [tx, ty];
  }

  /* ---------- títere humano (mira a la derecha; se voltea al dibujar) ---------- */
  function titere(sp, tipoArma, P) {
    var g = gT; g.clearRect(0, 0, 80, 80);
    var piel = col(sp.piel || "s"), pelo = col(sp.pelo || "7"), ropa = col(sp.ropa || "b"), ropa2 = col(sp.ropa2 || "B"), botas = col(sp.botas || "6"), capa = sp.capa ? col(sp.capa) : null, i, r;
    var cr = P.crouch || 0, hx = FX + Math.round(P.bx || 0), hipY = FY - 13 + Math.round(cr * 4) + (P.by || 0), lean = P.lean || 0;
    var sY = hipY - 11, sX = hx + Math.round(lean * .6), heX = hx + Math.round(lean), heY = sY - 9 + Math.round(P.tilt || 0);
    var t = P.t || 0, out = P.out = {};
    function brazo(x, y, a, L, c) { var ex = x + Math.cos(a) * L, ey = y + Math.sin(a) * L; lin(g, x, y, ex, ey, 3, c); g.fillStyle = piel; g.fillRect(Math.round(ex) - 1, Math.round(ey) - 1, 3, 3); return [ex, ey]; }
    /* brazo trasero */
    brazo(sX - 1, sY + 2, P.a2 == null ? .7 : P.a2, 8, ropa2);
    /* capa */
    if (capa) { var emp = P.cap || 0; for (r = 0; r < 14; r++) { var w = 3 + r * .22 + emp * r * .12, o = Math.round(Math.sin(t * 5 + r * .55) * .9); g.fillStyle = capa; g.fillRect(Math.round(sX - 3 - w - o), sY + r, Math.round(w + 1), 1); } }
    if (sp.larga) { g.fillStyle = pelo; for (r = 0; r < 9; r++) g.fillRect(heX - 7 - Math.round(Math.sin(t * 4 + r * .5) * 1) - (P.cap || 0) * (r * .1 | 0), heY + 3 + r, 3, 1); }
    if (sp.mochila) { g.fillStyle = col("6"); g.fillRect(hx - 8, sY + 1, 5, 8); g.fillStyle = col("8"); g.fillRect(hx - 8, sY + 1, 5, 2); g.fillStyle = col("y"); g.fillRect(hx - 6, sY + 5, 2, 1); }
    /* piernas */
    function pierna(front) {
      var fx, lift;
      if (P.ph != null) { var s = Math.sin(P.ph + (front ? 0 : Math.PI)), c2 = Math.cos(P.ph + (front ? 0 : Math.PI)); fx = s * 5; lift = Math.max(0, c2) * 4; }
      else { fx = (front ? 3 : -3) * (1 + cr * .5); lift = 0; }
      var px = hx + (front ? 1 : -1), fx2 = hx + Math.round(fx) + (front ? 1 : -1), fy = FY - Math.round(lift);
      lin(g, px, hipY, fx2, fy - 2, 3, ropa2);
      g.fillStyle = botas; g.fillRect(fx2 - 2, fy - 3, 6, 3); g.fillStyle = "rgba(255,255,255,.15)"; g.fillRect(fx2 - 2, fy - 3, 6, 1);
    }
    pierna(false);
    /* torso */
    for (r = 0; r < 11; r++) {
      var x0 = hx - 4 + Math.round(lean * .6 * (1 - r / 10)); g.fillStyle = r >= 9 ? ropa2 : ropa; g.fillRect(x0, sY + r, 8, 1);
      if (sp.armadura && r > 0 && r < 6) { g.fillStyle = r === 1 || r === 5 ? col("f") : col("e"); g.fillRect(x0 + 1, sY + r, 7, 1); }
      if (sp.delantal && r > 4 && r < 11) { g.fillStyle = col("t"); g.fillRect(x0 + 3, sY + r, 5, 1); }
    }
    if (sp.armadura) { g.fillStyle = col("f"); g.fillRect(sX - 1, sY - 1, 5, 3); g.fillStyle = col("c"); g.fillRect(sX + 1, sY + 2, 2, 2); }
    g.fillStyle = col("n"); g.fillRect(hx - 4, hipY - 2, 8, 1); g.fillStyle = col("y"); g.fillRect(hx, hipY - 2, 2, 1);
    pierna(true);
    /* cabeza */
    if (!sp.capucha) {
      g.fillStyle = piel; g.fillRect(heX - 4, heY, 9, 9); g.fillRect(heX + 5, heY + 4, 1, 2);
      g.fillStyle = pelo; g.fillRect(heX - 5, heY - 1, 11, 3); g.fillRect(heX - 5, heY, 4, 9); g.fillRect(heX + 1, heY + 2, 5, 1);
      var ojo = P.ojos ? 1 : 2; g.fillStyle = col("n"); g.fillRect(heX + 2, heY + 4, 2, ojo); g.fillStyle = col("S"); g.fillRect(heX + 2, heY + 7, 3, 1);
      if (P.grita) { g.fillStyle = col("n"); g.fillRect(heX + 2, heY + 6, 3, 2); }
      if (sp.gafas) { g.fillStyle = col("3"); g.fillRect(heX - 3, heY + 3, 9, 1); g.fillStyle = col("c"); g.fillRect(heX + 2, heY + 3, 3, 3); g.fillStyle = col("n"); g.fillRect(heX + 3, heY + 4, 1, 1); }
      if (sp.mascara) { g.fillStyle = col(sp.mascara); g.fillRect(heX, heY + 5, 6, 4); }
      if (sp.barba) { g.fillStyle = col("5"); g.fillRect(heX - 1, heY + 6, 6, 5); g.fillStyle = col("4"); g.fillRect(heX + 2, heY + 8, 3, 1); }
      if (sp.sombrero) { var sc = col(sp.sombrero); g.fillStyle = sc; g.fillRect(heX - 7, heY - 2, 14, 2); g.fillRect(heX - 4, heY - 6, 9, 5); g.fillStyle = "rgba(255,255,255,.18)"; g.fillRect(heX - 4, heY - 6, 9, 1); }
    } else {
      var hc = col(sp.capucha); g.fillStyle = hc; g.fillRect(heX - 6, heY - 3, 12, 14); g.fillRect(heX + 4, heY - 1, 3, 7); g.fillStyle = col("n"); g.fillRect(heX + 0, heY + 2, 6, 6);
      g.fillStyle = col(sp.neon || "m"); g.fillRect(heX + 2, heY + 4, 2, 2); g.fillRect(heX + 5, heY + 4, 1, 2);
    }
    /* brazo delantero + arma */
    var a1 = P.a1 == null ? .5 : P.a1, sx2 = sX + 1, sy2 = sY + 2, mano = brazo(sx2, sy2, a1, 8, ropa);
    var wa = P.w == null ? a1 : P.w, pt = [mano[0], mano[1]];
    if (tipoArma && tipoArma !== "ninguna") pt = arma(g, tipoArma, mano[0], mano[1], wa, P);
    if (P.objeto && tipoArma !== "granada") { g.fillStyle = col("n"); g.fillRect(Math.round(mano[0]) - 2, Math.round(mano[1]) - 6, 5, 5); g.fillStyle = col("E"); g.fillRect(Math.round(mano[0]) - 1, Math.round(mano[1]) - 5, 3, 3); g.fillStyle = col("y"); g.fillRect(Math.round(mano[0]), Math.round(mano[1]) - 8, 1, 2); }
    if (P.glow > 0) {
      var gx = mano[0] + Math.cos(a1) * 5, gy = mano[1] + Math.sin(a1) * 5 - 2, gr = 2 + P.glow * 4; g.globalAlpha = .55 + Math.sin(t * 40) * .15; g.fillStyle = col(P.glowC || "c"); g.beginPath(); g.arc(gx, gy, gr, 0, 7); g.fill();
      g.globalAlpha = 1; g.fillStyle = col("w"); g.beginPath(); g.arc(gx, gy, gr * .45, 0, 7); g.fill(); pt = [gx, gy];
    }
    out.hx = mano[0] - FX; out.hy = mano[1] - FY; out.tx = pt[0] - FX; out.ty = pt[1] - FY; out.cx = heX - FX; out.cy = heY + 4 - FY;
    return cvT;
  }
  function blit(g, x, y, esc, flip, o) {
    var src = cvT, a = o && o.alpha != null ? o.alpha : 1;
    if (o && o.flash > 0) { gF.clearRect(0, 0, 80, 80); gF.globalCompositeOperation = "source-over"; gF.drawImage(cvT, 0, 0); gF.globalCompositeOperation = "source-atop"; gF.fillStyle = "rgba(255,255,255," + Math.min(.9, o.flash) + ")"; gF.fillRect(0, 0, 80, 80); gF.globalCompositeOperation = "source-over"; src = cvF; }
    g.save(); g.translate(Math.round(x), Math.round(y)); if (o && o.rot) g.rotate(o.rot); g.scale(flip ? -esc : esc, esc); g.globalAlpha = a; g.imageSmoothingEnabled = false; g.drawImage(src, -FX, -FY); g.restore();
  }

  /* ---------- poses ---------- */
  function poseHumano(o) {
    var P = { bx: 0, by: 0, lean: 0, a1: .55, a2: .75, w: null, crouch: 0, tilt: 0, ph: null, ojos: 0, cap: 0, glow: 0, glowC: "c", t: o.idle || 0, orbe: o.orbe }, t = o.t, an = o.anim, i = o.idle || 0;
    var respira = Math.sin(i * 3) > .35 ? -1 : 0; P.by = respira; P.a1 += Math.sin(i * 3) * .04;
    if (o.activo) { P.a1 = -.25; P.a2 = -.1; P.lean = 1; P.by = Math.sin(i * 5) > .4 ? -1 : 0; }
    if (o.bajo) { P.lean = -1; P.a1 = .9; P.a2 = 1; P.crouch = .3; P.by = 0; }
    if (o.ko) { P.a1 = 1.2; P.a2 = 1.4; P.ojos = 1; P.lean = -2; return P; }
    if (o.vic) { var b = Math.abs(Math.sin(i * 6)); P.by = -Math.round(b * 5); P.a1 = -2.5 + Math.sin(i * 10) * .25; P.a2 = -2.2; P.grita = 1; P.lean = 1; return P; }
    if (an) {
      if (an === "tajo") {
        P.a1 = K(t, [[0, .55], [.2, -2.5], [.34, -2.5], [.44, 1.15], [.62, 1.0], [.95, .55]]); P.a2 = K(t, [[0, .75], [.2, -1.9], [.34, -1.9], [.44, .7], [.95, .75]]);
        P.lean = K(t, [[0, 0], [.2, -2.5], [.34, -2.5], [.44, 3.5], [.62, 2], [.95, 0]]); P.crouch = K(t, [[0, 0], [.2, .5], [.34, .25], [.44, 0]]); P.cap = o.mov ? 3 : 0; P.grita = t > .3 && t < .6 ? 1 : 0;
      } else if (an === "disparo" || an === "vampiro") {
        P.a1 = K(t, [[0, .55], [.15, -.05], [.17, -.42], [.27, -.07], [.42, -.05], [.62, .55]]); P.a2 = K(t, [[0, .75], [.15, .02], [.17, -.35], [.27, 0], [.42, 0], [.62, .75]]);
        P.lean = K(t, [[0, 0], [.15, 2], [.17, 0], [.27, 2], [.62, 0]]); P.bx = K(t, [[0, 0], [.15, 2], [.17, -1], [.27, 1], [.62, 0]]);
      } else if (an === "transmuta") {
        P.a1 = K(t, [[0, .55], [.3, -1.2], [.8, -1.2], [1.1, .55]]); P.a2 = K(t, [[0, .75], [.3, -1.0], [.8, -1.0], [1.1, .75]]); P.lean = K(t, [[0, 0], [.3, -1.5], [.8, -1.5], [1.1, 0]]);
        P.by = Math.round(K(t, [[0, 0], [.3, -1], [.8, -1], [1.1, 0]])); P.glow = K(t, [[0, 0], [.2, .8], [.55, 1.3], [.8, 1], [1.05, 0]]); P.glowC = t < .5 ? "R" : "c"; P.ojos = t > .2 && t < .85 ? 1 : 0;
      } else if (an === "disparo2") {
        P.a1 = K(t, [[0, .55], [.15, -.05], [.17, -.42], [.27, -.07], [.34, -.05], [.36, -.42], [.46, -.07], [.55, -.05], [.8, .55]]); P.a2 = K(t, [[0, .75], [.15, .02], [.17, -.35], [.27, 0], [.34, 0], [.36, -.35], [.46, 0], [.55, 0], [.8, .75]]);
        P.lean = K(t, [[0, 0], [.15, 2], [.17, 0], [.27, 2], [.36, 0], [.46, 2], [.8, 0]]); P.bx = K(t, [[0, 0], [.15, 2], [.17, -1], [.27, 1], [.36, -1], [.46, 1], [.8, 0]]);
      } else if (an === "apunta") {
        var sw = Math.sin(t * 13) * .05 * (1 - ramp(t, .25, .8));
        P.a1 = K(t, [[0, .55], [.24, -.05], [.84, -.05], [.9, -.42], [1.0, -.07], [1.3, .55]]) + sw; P.a2 = K(t, [[0, .75], [.24, .02], [.84, .02], [.9, -.35], [1.0, 0], [1.3, .75]]) + sw;
        P.lean = K(t, [[0, 0], [.24, 2.5], [.84, 2.5], [.9, 0], [1.0, 1.5], [1.3, 0]]); P.crouch = K(t, [[0, 0], [.24, .35], [.84, .35], [1.0, 0]]); P.bx = K(t, [[0, 0], [.84, 0], [.9, -1.5], [1.0, 0]]);
        P.ojos = t > .3 && t < .88 ? 1 : 0;
      } else if (an === "rafaga") {
        var fin = o.fin || 1.3, rr = ramp(t, fin, fin + .3);
        P.a1 = K(t, [[0, .55], [.12, 1.2], [.48, 1.2], [.64, -.03]]); P.a2 = K(t, [[0, .75], [.12, 1.0], [.22, 1.5], [.3, .9], [.4, 1.5], [.5, 1.0], [.64, .03]]);
        P.lean = K(t, [[0, 0], [.12, 1], [.64, 2.5]]); P.crouch = K(t, [[0, 0], [.64, .4]]); if (t < .56) P.w = P.a1 + .15; P.ojos = t > .62 && t < fin ? 1 : 0;
        var cd = o.cad || .22; P.spin = t > .3 && t < fin + .25 ? t * 26 : 0;
        if (t > .9 && t < fin) { var kp = ((t - .9) / cd) % 1; P.a1 += kp < .3 ? -.1 * (1 - kp / .3) : .02; P.bx = kp < .3 ? -1 : 0; P.grita = kp < .4 ? 1 : 0; }
        if (t >= fin) { P.a1 += (.55 - P.a1) * rr; P.a2 += (.75 - P.a2) * rr; P.lean *= 1 - rr; P.crouch *= 1 - rr; }
      } else if (an === "sanar") {
        P.a1 = K(t, [[0, .55], [.35, -1.55], [.95, -1.55], [1.1, -.15], [1.25, -.1], [1.6, .55]]); P.a2 = K(t, [[0, .75], [.35, -1.4], [.95, -1.4], [1.1, -.2], [1.6, .75]]);
        P.by = Math.round(K(t, [[0, 0], [.35, -2], [.95, -2], [1.1, 0]])); P.glow = K(t, [[0, 0], [.35, .6], [.95, 1.4], [1.1, 1], [1.25, 0]]); P.glowC = "l"; P.lean = K(t, [[0, 0], [.35, -1], [.95, -1.5], [1.1, 2], [1.6, 0]]);
      } else if (an === "rayo" || an === "magia") {
        P.a1 = K(t, [[0, .55], [.35, -1.4], [.4, -1.4], [.47, -.1], [.58, -.1], [.88, .55]]); P.a2 = K(t, [[0, .75], [.35, -1.1], [.47, -.2], [.88, .75]]);
        P.lean = K(t, [[0, 0], [.35, -2], [.47, 2.5], [.88, 0]]); P.glow = K(t, [[0, 0], [.1, .3], [.38, 1], [.42, 1], [.48, 0]]); P.glowC = an === "rayo" ? "c" : o.glowC || "m"; P.cap = 2;
      } else if (an === "senuelo") {
        P.crouch = K(t, [[0, 0], [.25, .7], [.7, .7], [1.1, 0]]); P.a1 = K(t, [[0, .55], [.25, .9], [.5, 1.2], [.7, 1.2], [1.1, .55]]); P.a2 = K(t, [[0, .75], [.25, 1.0], [.5, 1.3], [.7, 1.3], [1.1, .75]]);
        P.lean = K(t, [[0, 0], [.25, 2], [.7, 2.5], [1.1, 0]]); if (t < .55) P.objeto = 1;
      } else if (an === "torreta") {
        P.crouch = K(t, [[0, 0], [.2, .8], [.8, .8], [1.2, 0]]); P.a1 = K(t, [[0, .55], [.2, 1.05], [.85, 1.05], [1.2, .55]]) + (t > .2 && t < .8 ? Math.sin(t * 34) * .13 : 0); P.a2 = K(t, [[0, .75], [.2, 1.2], [.85, 1.2], [1.2, .75]]);
        P.lean = K(t, [[0, 0], [.2, 2.5], [.85, 2.5], [1.2, 0]]); P.ojos = t > .2 && t < .85 ? 1 : 0;
      } else if (an === "explosion" || an === "flash") {
        P.a1 = K(t, [[0, .55], [.26, -2.8], [.34, -2.8], [.42, .9], [.75, .55]]); P.a2 = K(t, [[0, .75], [.26, -2.2], [.42, .5], [.75, .75]]);
        P.lean = K(t, [[0, 0], [.26, -3], [.42, 3.5], [.75, 0]]); P.crouch = K(t, [[0, 0], [.26, .4], [.42, 0]]); if (t < .4) P.objeto = 1;
      } else if (an === "cura") {
        P.a1 = K(t, [[0, .55], [.3, -1.55], [.68, -1.55], [.9, .55]]); P.a2 = K(t, [[0, .75], [.3, -1.4], [.68, -1.4], [.9, .75]]); P.by = Math.round(K(t, [[0, 0], [.3, -2], [.68, -2], [.9, 0]]));
        P.glow = K(t, [[0, 0], [.3, 1], [.68, 1], [.9, 0]]); P.glowC = "l"; P.lean = -1;
      } else if (an === "escudo") {
        P.crouch = K(t, [[0, 0], [.15, 1], [.45, 1], [.6, 0]]); P.a1 = K(t, [[0, .55], [.15, -.95], [.45, -.95], [.6, .55]]); P.a2 = K(t, [[0, .75], [.15, -.7], [.45, -.7], [.6, .75]]); P.lean = K(t, [[0, 0], [.15, 2], [.45, 2], [.6, 0]]);
      } else if (an === "recarga") {
        P.a1 = K(t, [[0, .55], [.12, 1.25], [.62, 1.25], [.82, .55]]); P.w = P.a1 + .15; P.a2 = K(t, [[0, .75], [.15, 1.0], [.3, 1.5], [.4, .9], [.52, 1.35], [.82, .75]]);
        P.lean = K(t, [[0, 0], [.12, 1.5], [.7, 1.5], [.85, 0]]); P.tilt = Math.round(K(t, [[0, 0], [.12, 1], [.7, 1], [.85, 0]]));
      } else if (an === "huir") { P.lean = 2; P.a1 = -.4; P.a2 = .6; }
    }
    if (o.golpe > 0) { var h = o.golpe; P.lean = -3 * h; P.a1 = .9 + h * .4; P.a2 = 1.1; P.crouch = .5 * h; P.tilt = Math.round(h); P.ojos = 1; P.bx = -2 * h; P.grita = h > .3 ? 1 : 0; }
    if (o.mov) P.ph = i * 16;
    return P;
  }

  /* ---------- monstruos: rebanadas del sprite original (mira a la derecha) ---------- */
  var RIG = { lobo: "cuad", perro: "cuad", rata: "cuad", rey_rata: "cuad", limo: "blob", cangrejo: "cangrejo", murcielago: "ave", medusa: "flota", "autómata": "robot", recolector: "robot", sifon: "hidra" };
  var cvM = mk(220, 190), gM = cvM.getContext("2d"), cvMF = mk(220, 190), gMF = cvMF.getContext("2d"), MX = 30, MY = 36;
  function monstruo(g, nombre, c, x, y, o) {
    var w = c.width, h = c.height, tp = RIG[nombre] || "blob", t = o.t || 0, car = o.carga || 0, gol = o.golpe || 0, mv = o.mueve ? 1 : 0, hit = o.hit || 0, ph = t * 15, i;
    gM.clearRect(0, 0, 220, 190); gM.imageSmoothingEnabled = false;
    function S(sx, sy, sw, sh, dx, dy, k) { sw = Math.round(sw); sh = Math.round(sh); if (sw < 1 || sh < 1) return; var dh = Math.round(sh * (k || 1)); gM.drawImage(c, sx, sy, sw, sh, MX + sx + Math.round(dx), MY + sy + Math.round(dy) + (sh - dh), sw, dh); }
    var recoil = -hit * 4;
    if (tp === "cuad") {
      var hxx = Math.round(w * .64), ly = Math.round(h * .7), bob = Math.sin(t * 3.2) > .3 ? -1 : 0, cd = Math.round(car * 3);
      var hdx = Math.round(-5 * car + 11 * gol + recoil), hdy = Math.round(2 * car - 2 * gol), bdx = Math.round(-2 * car + 4 * gol + recoil * .5), amp = mv ? 3 : 0;
      for (i = 0; i < 4; i++) { var sx0 = Math.round(i * w / 4), sx1 = Math.round((i + 1) * w / 4), lift = Math.round(Math.max(0, Math.sin(ph + i * Math.PI / 2)) * amp); S(sx0, ly - 1, sx1 - sx0, h - ly + 1, bdx * .5, -lift); }
      S(0, 0, hxx, ly, bdx, bob + cd);
      S(hxx - 3, 0, w - hxx + 3, ly, hdx, hdy + bob + cd);
    } else if (tp === "blob") {
      var q = 1 + .07 * Math.sin(t * 3) + .3 * gol - .22 * car - .1 * hit, sy = 1 - .07 * Math.sin(t * 3) - .22 * gol + .3 * car + .1 * hit, dw = Math.round(w * q), dh = Math.round(h * sy);
      gM.drawImage(c, MX + Math.round((w - dw) / 2 + gol * 9 - car * 3), MY + h - dh, dw, dh);
    } else if (tp === "cangrejo") {
      var cw = Math.round(w * .3), up = Math.round(car * 6 - gol * 3 + Math.sin(t * 7) * 1 + (gol > 0 ? Math.sin(t * 40) * 1 : 0)), ch = Math.round(h * .58), lf = Math.round(Math.max(0, Math.sin(ph)) * (mv ? 2 : 0)), lf2 = Math.round(Math.max(0, -Math.sin(ph)) * (mv ? 2 : 0));
      S(cw, 0, w - 2 * cw, h, recoil * .5, Math.round(Math.sin(t * 4) * .6) + Math.round(car * 2));
      S(0, 0, cw, ch, Math.round(gol * 6 + recoil), -up + (gol > .3 ? 2 : 0)); S(w - cw, 0, cw, ch, Math.round(gol * 6 + recoil), -up + (gol > .3 ? 2 : 0));
      S(0, ch, cw, h - ch, 0, -lf); S(w - cw, ch, cw, h - ch, 0, -lf2);
    } else if (tp === "ave") {
      var bw = Math.round(w * .24), cx = Math.round(w / 2 - bw / 2), fl = .55 + .5 * (.5 + .5 * Math.cos(t * (mv || gol ? 16 : 9) + (car ? 3 : 0))) - car * .2, hov = Math.round(Math.sin(t * 5) * 3 - car * 4 - gol * 2);
      var piv = Math.round(h * .45), ox = Math.round(gol * 8 + recoil - car * 3);
      for (var side = 0; side < 2; side++) { var sx = side ? cx + bw : 0, sw = side ? w - sx : cx, dh = Math.round(h * fl); gM.drawImage(c, sx, 0, sw, h, MX + sx + ox, MY + hov + Math.round(piv - piv * fl), sw, dh); }
      S(cx, 0, bw, h, ox, hov);
    } else if (tp === "flota") {
      var bh = Math.round(h * .55), pul = 1 + .06 * Math.sin(t * 3) + .08 * car - .1 * gol, bwid = Math.round(w * pul), hv = Math.round(Math.sin(t * 2.5) * 3 - car * 3 + gol * 2), ox2 = Math.round(gol * 8 + recoil);
      gM.drawImage(c, 0, 0, w, bh, MX + Math.round((w - bwid) / 2) + ox2, MY + hv, bwid, Math.round(bh / pul * (2 - pul)));
      for (i = 0; i < w; i += 2) { var d = Math.round(Math.sin(t * 5 + i * .45) * 2 + gol * 3 * Math.sin(i * .3)); S(i, bh, 2, h - bh, ox2 + Math.round(Math.sin(t * 3 + i * .3) * 1.5), hv + d); }
    } else if (tp === "robot") {
      var ly2 = Math.round(h * .8), aw = Math.round(w * .14), bb = mv ? Math.round(Math.abs(Math.sin(ph)) * -2) : Math.round(Math.sin(t * 3) * .6), lx = Math.round(gol * 5 + recoil - car * 2);
      var armUp = Math.round(car * 8 - gol * 6 + Math.sin(t * 2) * 1), armF = Math.round(gol * 8);
      S(aw, 0, w - 2 * aw, ly2, lx, bb + Math.round(car * 2));
      S(0, 0, aw, ly2, lx - 1 + armF * .3, bb - armUp + (gol ? 2 : 0)); S(w - aw, 0, aw, ly2, lx + armF, bb - armUp + (gol ? 2 : 0));
      var hf = Math.round(w / 2); S(0, ly2, hf, h - ly2, lx * .5, -Math.round(Math.max(0, Math.sin(ph)) * (mv ? 3 : 0))); S(hf, ly2, w - hf, h - ly2, lx * .5, -Math.round(Math.max(0, -Math.sin(ph)) * (mv ? 3 : 0)));
    } else if (tp === "hidra") {
      var by = Math.round(h * .66), pls = 1 + .03 * Math.sin(t * 2.2), up2 = Math.round(car * 10 - gol * 6), lxx = Math.round(gol * 8 + recoil);
      gM.drawImage(c, 0, 0, w, by, MX + lxx - Math.round(w * (pls - 1) / 2), MY - up2 + Math.round(by * (1 - pls)), Math.round(w * pls), Math.round(by * pls));
      for (i = 0; i < w; i += 3) { var dd = Math.round(Math.sin(t * 3 + i * .22) * 3 + car * 4 * Math.sin(i * .5) + gol * 2); S(i, by, 3, h - by, lxx + Math.round(Math.sin(t * 2 + i * .2) * 2), dd - up2 * .5); }
    }
    var src = cvM, W = 2 * MX + w, H = MY + h + 8;
    if (o.flash > 0) { gMF.clearRect(0, 0, 220, 190); gMF.globalCompositeOperation = "source-over"; gMF.drawImage(cvM, 0, 0); gMF.globalCompositeOperation = "source-atop"; gMF.fillStyle = "rgba(255,255,255," + Math.min(.9, o.flash) + ")"; gMF.fillRect(0, 0, 220, 190); gMF.globalCompositeOperation = "source-over"; src = cvMF; }
    g.save(); g.translate(Math.round(x), Math.round(y)); g.imageSmoothingEnabled = false; if (o.rot) g.rotate(o.rot);
    var f = o.flip ? -1 : 1, ax = -MX - w / 2, ay = -MY - h;
    if (o.muerte > 0) {
      var p = o.muerte; g.globalAlpha = Math.max(0, 1 - p * 1.1);
      for (var yy = 0; yy < H; yy += 2) { var jit = Math.round(Math.sin(yy * 7.3 + p * 9) * p * 10 + (yy % 4 ? 0 : p * 6)); var lift = Math.round(p * p * 14); g.save(); g.scale(f, 1); g.drawImage(src, 0, yy, W, 2, ax + jit, ay + yy - lift, W, 2); g.restore(); }
    } else { g.globalAlpha = o.alpha == null ? 1 : o.alpha; g.scale(f, 1); g.drawImage(src, 0, 0, W, H, ax, ay, W, H); }
    g.restore();
  }

  /* ---------- tiempos y datos ---------- */
  var HUM = { bandido: ["cuchillo", 1], saqueador: ["garrote", 1], cosechador: ["baston", 1.1], capitan: ["sable", 1.3], guardia_duque: ["espada", 1.05], aprendiz: ["baston", 1], capitan_duque: ["espada", 1.3], ardan: ["baston", 1.3], varek: ["espada", 1.5], contrabandista: ["pistola", 1], pirata: ["sable", 1.05], moraga: ["pistola", 1.3] };
  var HERO_EXTRA = { maren: { mochila: 1 }, ysolde: { larga: 1 } };
  var DUR = { tajo: .95, disparo: .62, rayo: .88, magia: .88, explosion: .78, cura: .9, apunta: 1.3, rafaga: 2, sanar: 1.6, disparo2: .8, vampiro: .62, transmuta: 1.1, flash: 1.05, senuelo: 1.1, torreta: 1.2, escudo: .6, recarga: .82, huir: .6 };
  var IMP = { tajo: .44, disparo: .28, rayo: .54, magia: .54, explosion: .7, cura: .4, apunta: .96, rafaga: .9, sanar: 1.22, disparo2: .28, vampiro: .28, transmuta: .8, flash: .7, senuelo: .62, torreta: .78, escudo: .6, recarga: .82, huir: .6 };
  E.Lucha = { titere: titere, blit: blit, poseHumano: poseHumano, monstruo: monstruo, RIG: RIG, HUM: HUM, HERO_EXTRA: HERO_EXTRA, DUR: DUR, IMP: IMP, K: K, ramp: ramp, sm: sm, cl: cl, FX: FX, FY: FY };
})(typeof window !== "undefined" ? window : globalThis);
