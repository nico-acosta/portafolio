/* Matatenas: reglas e inteligencia artificial (sin DOM, funciona en navegador y en Node). */
(function (raiz, fabrica) {
  if (typeof module === "object" && module.exports) module.exports = fabrica();
  else raiz.Mat = fabrica();
})(this, function () {
  "use strict";
  var COLS = 3, ALTO = 3;

  /* Tablero: t[jugador][columna] = lista de dados (el índice 0 es el más cercano al borde del jugador). */
  function nuevo() { return [[[], [], []], [[], [], []]]; }
  function clon(t) {
    return [t[0].map(function (c) { return c.slice(); }), t[1].map(function (c) { return c.slice(); })];
  }

  /* Cada dado vale su número multiplicado por cuántos dados iguales hay en su columna. */
  function ptsCol(col) {
    var s = 0;
    for (var i = 0; i < col.length; i++) {
      var n = 0;
      for (var k = 0; k < col.length; k++) if (col[k] === col[i]) n++;
      s += col[i] * n;
    }
    return s;
  }
  function total(t, j) {
    var s = 0;
    for (var c = 0; c < COLS; c++) s += ptsCol(t[j][c]);
    return s;
  }
  function cuenta(t, j) {
    var n = 0;
    for (var c = 0; c < COLS; c++) n += t[j][c].length;
    return n;
  }
  function llena(t, j) { return cuenta(t, j) === COLS * ALTO; }
  function libres(t, j) {
    var r = [];
    for (var c = 0; c < COLS; c++) if (t[j][c].length < ALTO) r.push(c);
    return r;
  }
  function fin(t) { return llena(t, 0) || llena(t, 1); }
  /* 0 o 1 si gana ese jugador, -1 si empatan */
  function ganador(t) {
    var a = total(t, 0), b = total(t, 1);
    return a > b ? 0 : b > a ? 1 : -1;
  }
  /* Pone el dado v en la columna c del jugador j y rompe los iguales del rival. Devuelve cuántos rompió. */
  function colocar(t, j, c, v) {
    if (t[j][c].length >= ALTO) throw new Error("columna llena");
    t[j][c].push(v);
    var rival = t[1 - j][c], antes = rival.length;
    t[1 - j][c] = rival.filter(function (x) { return x !== v; });
    return antes - t[1 - j][c].length;
  }

  /* ---------- Inteligencia artificial ---------- */
  var nodos = 0;
  function dif(t, p) { return total(t, p) - total(t, 1 - p); }

  /* Valor, para p, de poner el dado v (negamax con promedio sobre los dados del rival). */
  function valor(t, p, v, prof) {
    nodos++;
    var mejor = -1e9, q = 1 - p;
    for (var c = 0; c < COLS; c++) {
      if (t[p][c].length >= ALTO) continue;
      var rivalAntes = t[q][c];
      t[p][c].push(v);
      t[q][c] = rivalAntes.filter(function (x) { return x !== v; });
      var r;
      if (fin(t)) {
        var d = dif(t, p);
        r = (d > 0 ? 100 : d < 0 ? -100 : 0) + d;
      } else if (prof <= 1) {
        r = dif(t, p);
      } else {
        var s = 0;
        for (var x = 1; x <= 6; x++) s += valor(t, q, x, prof - 1);
        r = -s / 6;
      }
      t[p][c].pop();
      t[q][c] = rivalAntes;
      if (r > mejor) mejor = r;
    }
    return mejor;
  }

  /* Evalúa cada columna posible y devuelve [{col, val}] */
  function evaluar(t, p, v, prof) {
    var q = 1 - p, res = [];
    for (var c = 0; c < COLS; c++) {
      if (t[p][c].length >= ALTO) continue;
      var rivalAntes = t[q][c];
      t[p][c].push(v);
      t[q][c] = rivalAntes.filter(function (x) { return x !== v; });
      var r;
      if (fin(t)) {
        var d = dif(t, p);
        r = (d > 0 ? 100 : d < 0 ? -100 : 0) + d;
      } else if (prof <= 1) {
        r = dif(t, p);
      } else {
        var s = 0;
        for (var x = 1; x <= 6; x++) s += valor(t, q, x, prof - 1);
        r = -s / 6;
      }
      t[p][c].pop();
      t[q][c] = rivalAntes;
      res.push({ col: c, val: r });
    }
    return res;
  }

  /* Profundidad más alta que cabe en un presupuesto de nodos */
  function profundidadAdaptada(t, tope) {
    var libresTot = (COLS * ALTO * 2) - cuenta(t, 0) - cuenta(t, 1);
    var est = 1, prof = 0, ramas = Math.min(COLS, Math.ceil(libresTot / 2));
    while (prof < 12) {
      var nuevoEst = est * (prof === 0 ? ramas : ramas * 6);
      if (nuevoEst > tope) break;
      est = nuevoEst; prof++;
      if (prof * 1 >= libresTot) break;
    }
    return Math.max(1, prof);
  }

  function aleatorio(lista) { return lista[Math.floor(Math.random() * lista.length)]; }

  /* Elige la columna para el jugador p con el dado v. nivel: facil | normal | dificil */
  function elegir(t, p, v, nivel) {
    var op = libres(t, p);
    if (op.length === 1) return op[0];
    var prof;
    if (nivel === "facil") {
      if (Math.random() > 0.45) return aleatorio(op);
      prof = 1;
    } else if (nivel === "normal") prof = 2;
    else prof = Math.min(7, Math.max(4, profundidadAdaptada(t, 900000)));
    var ev = evaluar(t, p, v, prof);
    var m = -1e9, i;
    for (i = 0; i < ev.length; i++) if (ev[i].val > m) m = ev[i].val;
    var emp = ev.filter(function (e) { return e.val >= m - 1e-9; });
    return aleatorio(emp).col;
  }

  function tirar() { return 1 + Math.floor(Math.random() * 6); }

  return {
    COLS: COLS, ALTO: ALTO, nuevo: nuevo, clon: clon, ptsCol: ptsCol, total: total, cuenta: cuenta,
    llena: llena, libres: libres, fin: fin, ganador: ganador, colocar: colocar, elegir: elegir,
    profundidadAdaptada: profundidadAdaptada, tirar: tirar,
    _nodos: function () { return nodos; }
  };
});
