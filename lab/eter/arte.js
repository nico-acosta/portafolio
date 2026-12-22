/* Arte de Éter: paleta, fuente de píxeles, tiles, personajes y enemigos dibujados desde código. */
(function (raiz) {
  "use strict";
  var E = raiz.Eter = raiz.Eter || {};
  var PAL = {
    "0": "#0b0d1a", "1": "#1c2038", "2": "#2e3560", "3": "#4b568f", "4": "#8a95c9", "5": "#d4dbff",
    "6": "#3b2a1e", "7": "#6b4a2f", "8": "#a8763f", "9": "#d9a566",
    g: "#1f4d2b", G: "#2f7a3c", h: "#5fae4f", r: "#7a1f2b", R: "#c0392b", o: "#e07a2a", y: "#f2c94c",
    c: "#00e5ff", C: "#0097ad", m: "#ff2fd0", M: "#9b1c85", l: "#9dff3a", L: "#4f9a18",
    w: "#ffffff", s: "#e0b48c", S: "#a8785a", k: "#2a2a2a", b: "#3a78d8", B: "#1d3f86", p: "#6a4bd0", P: "#3b2a85",
    e: "#6e7388", E: "#454a5e", f: "#9aa0b8", n: "#14161f", t: "#c8b08a"
  };
  var col = function (c) { return PAL[c] || c; };
  var mk = function (w, h) { var c = document.createElement("canvas"); c.width = w; c.height = h; return c; };
  function azar(sem) { var s = sem >>> 0 || 1; return function () { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
  function pincel(g) {
    return {
      R: function (x, y, w, h, c) { g.fillStyle = col(c); g.fillRect(x, y, w, h); },
      P: function (x, y, c) { g.fillStyle = col(c); g.fillRect(x, y, 1, 1); },
      O: function (cx, cy, rx, ry, c) { g.fillStyle = col(c); for (var y = -ry; y <= ry; y++) for (var x = -rx; x <= rx; x++) if ((x * x) / (rx * rx + .3) + (y * y) / (ry * ry + .3) <= 1) g.fillRect(Math.round(cx + x), Math.round(cy + y), 1, 1); }
    };
  }
  /* ---------- fuente 5x7 (celda 6x11: 2 filas arriba para acentos) ---------- */
  var F = {
    A: ".###.|#...#|#...#|#####|#...#|#...#|#...#", B: "####.|#...#|#...#|####.|#...#|#...#|####.", C: ".###.|#...#|#....|#....|#....|#...#|.###.", D: "####.|#...#|#...#|#...#|#...#|#...#|####.",
    E: "#####|#....|#....|####.|#....|#....|#####", F: "#####|#....|#....|####.|#....|#....|#....", G: ".###.|#...#|#....|#.###|#...#|#...#|.###.", H: "#...#|#...#|#...#|#####|#...#|#...#|#...#",
    I: ".###.|..#..|..#..|..#..|..#..|..#..|.###.", J: "..###|...#.|...#.|...#.|...#.|#..#.|.##..", K: "#...#|#..#.|#.#..|##...|#.#..|#..#.|#...#", L: "#....|#....|#....|#....|#....|#....|#####",
    M: "#...#|##.##|#.#.#|#.#.#|#...#|#...#|#...#", N: "#...#|##..#|#.#.#|#..##|#...#|#...#|#...#", O: ".###.|#...#|#...#|#...#|#...#|#...#|.###.", P: "####.|#...#|#...#|####.|#....|#....|#....",
    Q: ".###.|#...#|#...#|#...#|#.#.#|#..#.|.##.#", R: "####.|#...#|#...#|####.|#.#..|#..#.|#...#", S: ".####|#....|#....|.###.|....#|....#|####.", T: "#####|..#..|..#..|..#..|..#..|..#..|..#..",
    U: "#...#|#...#|#...#|#...#|#...#|#...#|.###.", V: "#...#|#...#|#...#|#...#|#...#|.#.#.|..#..", W: "#...#|#...#|#...#|#.#.#|#.#.#|##.##|#...#", X: "#...#|#...#|.#.#.|..#..|.#.#.|#...#|#...#",
    Y: "#...#|#...#|.#.#.|..#..|..#..|..#..|..#..", Z: "#####|....#|...#.|..#..|.#...|#....|#####",
    a: ".....|.....|.###.|....#|.####|#...#|.####", b: "#....|#....|####.|#...#|#...#|#...#|####.", c: ".....|.....|.###.|#...#|#....|#...#|.###.", d: "....#|....#|.####|#...#|#...#|#...#|.####",
    e: ".....|.....|.###.|#...#|#####|#....|.###.", f: "..##.|.#...|####.|.#...|.#...|.#...|.#...", g: ".....|.####|#...#|#...#|.####|....#|.###.", h: "#....|#....|####.|#...#|#...#|#...#|#...#",
    i: "..#..|.....|.##..|..#..|..#..|..#..|.###.", j: "...#.|.....|..##.|...#.|...#.|#..#.|.##..", k: "#....|#....|#..#.|#.#..|##...|#.#..|#..#.", l: ".##..|..#..|..#..|..#..|..#..|..#..|.###.",
    m: ".....|.....|##.#.|#.#.#|#.#.#|#.#.#|#.#.#", n: ".....|.....|####.|#...#|#...#|#...#|#...#", o: ".....|.....|.###.|#...#|#...#|#...#|.###.", p: ".....|####.|#...#|#...#|####.|#....|#....",
    q: ".....|.####|#...#|#...#|.####|....#|....#", r: ".....|.....|#.##.|##..#|#....|#....|#....", s: ".....|.....|.####|#....|.###.|....#|####.", t: ".#...|.#...|####.|.#...|.#...|.#..#|..##.",
    u: ".....|.....|#...#|#...#|#...#|#..##|.##.#", v: ".....|.....|#...#|#...#|#...#|.#.#.|..#..", w: ".....|.....|#...#|#...#|#.#.#|#.#.#|.#.#.", x: ".....|.....|#...#|.#.#.|..#..|.#.#.|#...#",
    y: ".....|#...#|#...#|#...#|.####|....#|.###.", z: ".....|.....|#####|...#.|..#..|.#...|#####",
    "0": ".###.|#...#|#..##|#.#.#|##..#|#...#|.###.", "1": "..#..|.##..|..#..|..#..|..#..|..#..|.###.", "2": ".###.|#...#|....#|...#.|..#..|.#...|#####", "3": "####.|....#|....#|.###.|....#|....#|####.",
    "4": "...#.|..##.|.#.#.|#..#.|#####|...#.|...#.", "5": "#####|#....|####.|....#|....#|#...#|.###.", "6": "..##.|.#...|#....|####.|#...#|#...#|.###.", "7": "#####|....#|...#.|..#..|.#...|.#...|.#...",
    "8": ".###.|#...#|#...#|.###.|#...#|#...#|.###.", "9": ".###.|#...#|#...#|.####|....#|...#.|.##..",
    ".": ".....|.....|.....|.....|.....|.##..|.##..", ",": ".....|.....|.....|.....|.##..|..#..|.#...", ":": ".....|.##..|.##..|.....|.##..|.##..|.....", ";": ".....|.##..|.##..|.....|.##..|..#..|.#...",
    "!": "..#..|..#..|..#..|..#..|..#..|.....|..#..", "?": ".###.|#...#|....#|...#.|..#..|.....|..#..", "¿": "..#..|.....|..#..|.#...|#....|#...#|.###.", "¡": "..#..|.....|..#..|..#..|..#..|..#..|..#..",
    "-": ".....|.....|.....|#####|.....|.....|.....", "+": ".....|..#..|..#..|#####|..#..|..#..|.....", "=": ".....|.....|#####|.....|#####|.....|.....", "/": "....#|....#|...#.|..#..|.#...|#....|#....",
    "(": "...#.|..#..|.#...|.#...|.#...|..#..|...#.", ")": ".#...|..#..|...#.|...#.|...#.|..#..|.#...", "'": "..#..|..#..|.#...|.....|.....|.....|.....", '"': ".#.#.|.#.#.|.....|.....|.....|.....|.....",
    "%": "##..#|##..#|...#.|..#..|.#...|#..##|#..##", "*": ".....|#.#.#|.###.|#####|.###.|#.#.#|.....", "<": "...#.|..#..|.#...|#....|.#...|..#..|...#.", ">": ".#...|..#..|...#.|....#|...#.|..#..|.#...",
    "&": ".##..|#..#.|#.#..|.#...|#.#.#|#..#.|.##.#", "#": ".#.#.|#####|.#.#.|.#.#.|#####|.#.#.|.....", "•": ".....|.....|.###.|.###.|.###.|.....|.....", "♥": ".....|.#.#.|#####|#####|.###.|..#..|.....",
    "▶": "#....|##...|###..|####.|###..|##...|#....", "▼": ".....|#####|.###.|..#..|.....|.....|.....", "▲": "..#..|.###.|#####|.....|.....|.....|.....", "←": ".....|..#..|.#...|#####|.#...|..#..|.....", "→": ".....|..#..|...#.|#####|...#.|..#..|.....", "↑": "..#..|.###.|#.#.#|..#..|..#..|..#..|.....",
    "_": ".....|.....|.....|.....|.....|.....|#####", "·": ".....|.....|.....|..#..|.....|.....|.....", "~": ".....|.....|.#..#|#.##.|.....|.....|.....", "@": ".###.|#...#|#.###|#.#.#|#.###|#....|.###.", "$": "..#..|.####|#.#..|.###.|..#.#|####.|..#..", "[": ".###.|.#...|.#...|.#...|.#...|.#...|.###.", "]": ".###.|...#.|...#.|...#.|...#.|...#.|.###."
  };
  var BASEACC = { "á": "a", "é": "e", "í": "i", "ó": "o", "ú": "u", "ü": "u", "ñ": "n", "Á": "A", "É": "E", "Í": "I", "Ó": "O", "Ú": "U", "Ü": "U", "Ñ": "N" };
  var ACC = { "á": "'", "é": "'", "í": "'", "ó": "'", "ú": "'", "ü": ":", "ñ": "~", "Á": "'", "É": "'", "Í": "'", "Ó": "'", "Ú": "'", "Ü": ":", "Ñ": "~" };
  var cacheG = {};
  function glifo(ch, color) {
    var k = ch + color; if (cacheG[k]) return cacheG[k];
    var base = BASEACC[ch] || ch, filas = (F[base] || F["?"]).split("|"), c = mk(6, 11), g = c.getContext("2d"), may = ch === ch.toUpperCase() && ch !== ch.toLowerCase();
    g.fillStyle = color;
    filas.forEach(function (f, y) { for (var x = 0; x < 5; x++) if (f[x] === "#") g.fillRect(x, y + 2, 1, 1); });
    if (ACC[ch]) {
      var y0 = may ? 0 : 2, t = ACC[ch];
      if (ch === "í") g.clearRect(2, 2, 1, 1);
      if (t === "'") { g.fillRect(3, y0, 1, 1); g.fillRect(2, y0 + 1, 1, 1); }
      else if (t === ":") { g.fillRect(1, y0 + 1, 1, 1); g.fillRect(3, y0 + 1, 1, 1); }
      else { g.fillRect(0, y0 + 1, 1, 1); g.fillRect(1, y0, 1, 1); g.fillRect(2, y0 + 1, 1, 1); g.fillRect(3, y0, 1, 1); }
    }
    return (cacheG[k] = c);
  }
  /* dibuja texto; devuelve el ancho en píxeles. escala entera opcional */
  function texto(g, s, x, y, color, esc) {
    esc = esc || 1; color = col(color || "5"); s = String(s); var cx = x;
    for (var i = 0; i < s.length; i++) { var ch = s[i]; if (ch !== " ") g.drawImage(glifo(ch, color), cx, y, 6 * esc, 11 * esc); cx += 6 * esc; }
    return cx - x;
  }
  function ancho(s) { return String(s).length * 6; }
  /* ajusta texto a un ancho máximo (en caracteres) */
  function envuelve(s, max) {
    var out = [], pals = String(s).split(" "), l = "";
    pals.forEach(function (p) { if ((l + " " + p).trim().length > max) { out.push(l); l = p; } else l = (l + " " + p).trim(); });
    if (l) out.push(l); return out;
  }
  /* ---------- tiles ---------- */
  function proc(base, motas, sem, extra) {
    var c = mk(16, 16), g = c.getContext("2d"), r = azar(sem); g.fillStyle = col(base); g.fillRect(0, 0, 16, 16);
    for (var y = 0; y < 16; y++) for (var x = 0; x < 16; x++) { var v = r(); for (var i = 0; i < motas.length; i++) { if (v < motas[i][1]) { g.fillStyle = col(motas[i][0]); g.fillRect(x, y, 1, 1); break; } v -= motas[i][1]; } }
    if (extra) extra(pincel(g), r, g); return c;
  }
  var DIBUJO = {}, TILES = {};
  function def(nombre, props, fn) { TILES[nombre] = props || {}; DIBUJO[nombre] = fn; }
  var pared = function (b, mortero, claro, sem) { return proc(b, [[claro, .18]], sem, function (p) { for (var y = 3; y < 16; y += 4) p.R(0, y, 16, 1, mortero); for (var j = 0; j < 4; j++) { var off = j % 2 ? 4 : 0; for (var x = off; x < 16; x += 8) p.R(x, j * 4, 1, 3, mortero); } }); };
  def("hierba", {}, function () { return proc("G", [["g", .1], ["h", .06]], 11); });
  def("hierba_oscura", {}, function () { return proc("g", [["G", .08], ["0", .05]], 12); });
  def("flores", {}, function () { return proc("G", [["g", .1], ["h", .05]], 13, function (p, r) { [[3, 4, "y"], [10, 3, "m"], [7, 11, "w"], [13, 12, "y"]].forEach(function (f) { p.P(f[0], f[1], f[2]); p.P(f[0], f[1] + 1, "g"); }); }); });
  def("camino", {}, function () { return proc("8", [["9", .1], ["7", .1], ["t", .03]], 14); });
  def("agua", { sol: 1, anim: 2 }, function (f) { return proc("B", [["b", .12]], 15 + f, function (p) { for (var i = 0; i < 4; i++) { var x = (i * 5 + f * 3) % 14; p.R(x, 3 + i * 4, 3, 1, "c"); } }); });
  def("puente", {}, function () { return proc("7", [["6", .1], ["8", .1]], 16, function (p) { for (var x = 0; x < 16; x += 4) p.R(x, 0, 1, 16, "6"); p.R(0, 0, 16, 1, "6"); p.R(0, 15, 16, 1, "6"); }); });
  def("arbol", { sol: 1, sobre: 1 }, function () { return proc("G", [["g", .1], ["h", .05]], 11, function (p) { p.R(7, 10, 3, 6, "7"); p.R(7, 10, 1, 6, "6"); p.O(8, 6, 7, 6, "g"); p.O(8, 6, 6, 5, "G"); p.O(6, 4, 3, 2, "h"); p.O(11, 7, 2, 2, "h"); p.P(5, 8, "g"); p.P(10, 9, "g"); p.P(8, 3, "h"); }); });
  def("roca", { sol: 1 }, function () { return proc("G", [["g", .1], ["h", .05]], 11, function (p) { p.O(8, 11, 7, 4, "E"); p.O(8, 10, 6, 4, "e"); p.O(6, 8, 3, 2, "f"); p.R(4, 13, 9, 1, "E"); }); });
  def("hierba_alta", {}, function () { return proc("G", [["g", .1], ["h", .05]], 17, function (p) { [[2, 14, 8], [5, 13, 10], [8, 14, 11], [11, 13, 9], [13, 14, 7]].forEach(function (b) { for (var i = 0; i < b[2]; i++) { var x = b[0] + (i > b[2] - 4 ? (b[0] < 8 ? 1 : -1) : 0); p.P(x, b[1] - i, i < 2 ? "g" : i < b[2] - 2 ? "h" : "l"); p.P(x + 1, b[1] - i, i < 3 ? "g" : "G"); } }); p.P(6, 3, "y"); p.P(12, 5, "w"); p.P(3, 5, "m"); }); });
  def("arbusto", { sol: 1 }, function () { return proc("G", [["g", .1], ["h", .05]], 11, function (p) { p.O(8, 10, 6, 4, "g"); p.O(8, 9, 5, 3, "G"); p.P(6, 8, "h"); p.P(10, 9, "h"); p.P(8, 7, "R"); p.P(5, 10, "R"); }); });
  def("muro", { sol: 1 }, function () { return pared("f", "E", "4", 21); });
  def("techo", { sol: 1 }, function () { return proc("r", [["R", .1]], 22, function (p) { for (var y = 0; y < 16; y += 4) { p.R(0, y + 3, 16, 1, "n"); for (var x = (y / 4) % 2 ? 4 : 0; x < 16; x += 8) p.R(x, y, 1, 3, "n"); } p.R(0, 0, 16, 1, "o"); }); });
  def("alero", { sol: 1 }, function () { return proc("r", [["R", .1]], 22, function (p) { for (var x = 0; x < 16; x += 4) p.R(x, 0, 1, 10, "n"); p.R(0, 10, 16, 2, "n"); p.R(0, 12, 16, 4, "0"); p.R(0, 12, 16, 1, "o"); }); });
  def("puerta", {}, function () { return pared("f", "E", "4", 21); });
  def("ventana", { sol: 1 }, function () { var c = pared("f", "E", "4", 21), g = c.getContext("2d"), p = pincel(g); p.R(3, 3, 10, 9, "6"); p.R(4, 4, 8, 7, "y"); p.R(4, 7, 8, 1, "6"); p.R(7, 4, 2, 7, "6"); p.R(4, 4, 8, 1, "9"); return c; });
  DIBUJO.puerta_f = null;
  DIBUJO.puerta = function () { var c = pared("f", "E", "4", 21), g = c.getContext("2d"), p = pincel(g); p.R(3, 1, 10, 15, "6"); p.R(4, 2, 8, 14, "7"); p.R(4, 2, 1, 14, "8"); p.R(8, 2, 1, 14, "6"); p.R(10, 9, 1, 2, "y"); p.R(4, 2, 8, 1, "6"); return c; };
 /* ciudad de Alba */
  def("adoquin", {}, function () { return proc("e", [["f", .12], ["3", .1]], 41, function (p) { for (var y = 0; y < 16; y += 4) p.R(0, y, 16, 1, "E"); for (var j = 0; j < 4; j++) for (var x = (j % 2 ? 4 : 0); x < 16; x += 8) p.R(x, j * 4, 1, 4, "E"); }); });
  def("muralla", { sol: 1 }, function () { return pared("e", "E", "f", 42); });
  def("almena", { sol: 1 }, function () { var c = pared("e", "E", "f", 42), g = c.getContext("2d"), p = pincel(g); p.R(0, 0, 16, 5, "n"); p.R(0, 0, 4, 5, "e"); p.R(6, 0, 4, 5, "e"); p.R(12, 0, 4, 5, "e"); p.R(0, 4, 16, 1, "E"); return c; });
  def("estandarte", { sol: 1, glow: "#ff2fd0", glowR: 26 }, function () { var c = pared("e", "E", "f", 42), g = c.getContext("2d"), p = pincel(g); p.R(4, 1, 8, 11, "M"); p.R(5, 2, 6, 9, "m"); p.R(6, 12, 4, 1, "M"); p.R(7, 13, 2, 1, "M"); p.R(7, 4, 2, 4, "w"); p.R(3, 0, 10, 1, "y"); return c; });
  def("fuente", { sol: 1, glow: "#00e5ff", glowR: 30 }, function () { return proc("e", [["f", .12], ["3", .1]], 41, function (p) { p.O(8, 9, 7, 5, "E"); p.O(8, 9, 6, 4, "f"); p.O(8, 9, 5, 3, "B"); p.R(7, 3, 2, 6, "f"); p.P(8, 2, "c"); p.P(6, 4, "c"); p.P(10, 4, "c"); p.R(7, 9, 2, 1, "c"); }); });
  def("columna", { sol: 1 }, function () { return proc("e", [["f", .12], ["3", .1]], 41, function (p) { p.R(5, 1, 6, 2, "f"); p.R(6, 3, 4, 10, "f"); p.R(7, 3, 1, 10, "5"); p.R(9, 3, 1, 10, "E"); p.R(4, 13, 8, 2, "f"); p.R(4, 14, 8, 1, "E"); }); });
  def("alfombra_roja", {}, function () { return proc("r", [["R", .1]], 43, function (p) { p.R(0, 0, 1, 16, "y"); p.R(15, 0, 1, 16, "y"); }); });
  def("reja_cloaca", { sol: 1 }, function () { return proc("e", [["f", .12], ["3", .1]], 41, function (p) { p.R(2, 2, 12, 12, "n"); for (var x = 3; x < 14; x += 3) p.R(x, 2, 1, 12, "e"); p.R(2, 7, 12, 1, "e"); p.P(5, 11, "l"); p.P(10, 12, "L"); }); });
  /* capítulo 2: cloacas, castillo y cámara */
  def("cloaca", {}, function () { return proc("2", [["1", .14], ["3", .08], ["G", .03]], 71, function (p) { for (var y = 0; y < 16; y += 4) p.R(0, y, 16, 1, "1"); for (var j = 0; j < 4; j++) for (var x = (j % 2 ? 4 : 0); x < 16; x += 8) p.R(x, j * 4, 1, 4, "1"); }); });
  def("muro_cloaca", { sol: 1 }, function () { return pared("1", "0", "2", 72); });
  def("agua_cloaca", { sol: 1, anim: 2 }, function (f) { return proc("G", [["g", .12]], 75 + f, function (p) { for (var i = 0; i < 4; i++) { var x = (i * 5 + f * 3) % 14; p.R(x, 3 + i * 4, 3, 1, "h"); } }); });
  def("tuberia", { sol: 1 }, function () { return proc("1", [["0", .1]], 77, function (p) { p.R(0, 5, 16, 6, "e"); p.R(0, 5, 16, 1, "f"); p.R(0, 10, 16, 1, "E"); p.R(7, 3, 3, 10, "E"); p.R(7, 3, 1, 10, "e"); p.P(3, 8, "L"); }); });
  def("baldosa", {}, function () { return proc("f", [["e", .08]], 82, function (p) { for (var y = 0; y < 16; y += 8) for (var x = 0; x < 16; x += 8) { p.R(x + (y ? 0 : 0), y, 8, 8, ((x + y) / 8) % 2 ? "e" : "f"); } p.R(0, 0, 16, 1, "E"); p.R(0, 0, 1, 16, "E"); }); });
  def("trono", { sol: 1 }, function () { return proc("r", [["R", .1]], 83, function (p) { p.R(3, 0, 10, 12, "y"); p.R(4, 1, 8, 10, "r"); p.R(3, 12, 10, 3, "o"); p.R(2, 5, 2, 8, "y"); p.R(12, 5, 2, 8, "y"); p.P(8, 3, "w"); }); });
  def("nucleo", { sol: 1, anim: 3, glow: "#ff2fd0", glowR: 46 }, function (f) { return proc("1", [["2", .1]], 84, function (p) { p.R(2, 12, 12, 3, "E"); p.O(8, 7, 5, 6, f % 2 ? "M" : "m"); p.O(8, 7, 3, 4, "w"); p.R(7, 0, 2, 3, "c"); p.P(3, 8, "c"); p.P(12, 6, "c"); }); });
  def("jaula", { sol: 1 }, function () { return proc("1", [["2", .1]], 85, function (p) { for (var x = 2; x < 15; x += 3) p.R(x, 0, 1, 16, "e"); p.R(0, 3, 16, 1, "f"); p.R(0, 12, 16, 1, "f"); }); });
  /* capítulo 3: costa */
  def("arena", {}, function () { return proc("y", [["o", .05], ["8", .02]], 91, function (p) { }); });
  def("caja", { sol: 1 }, function () { return proc("8", [["7", .1]], 92, function (p) { p.R(2, 3, 12, 11, "6"); p.R(3, 4, 10, 9, "8"); p.R(2, 8, 12, 1, "6"); p.R(7, 3, 2, 11, "6"); p.R(2, 3, 12, 1, "9"); }); });
  def("ancla", { sol: 1 }, function () { return proc("y", [["o", .1]], 93, function (p) { p.R(7, 1, 2, 11, "E"); p.R(5, 3, 6, 1, "E"); p.R(3, 9, 2, 3, "E"); p.R(11, 9, 2, 3, "E"); p.R(3, 12, 10, 1, "E"); p.R(7, 1, 2, 2, "f"); }); });
  def("tubo_eter", { sol: 1, anim: 3, glow: "#ff2fd0", glowR: 30 }, function (f) { return proc("1", [["2", .1]], 94, function (p) { p.R(0, 5, 16, 6, "e"); p.R(0, 6, 16, 4, f % 2 ? "M" : "m"); p.R(0, 5, 16, 1, "f"); p.R(0, 10, 16, 1, "E"); p.R(6, 3, 4, 10, "E"); p.R(7, 4, 2, 8, "e"); }); });
  def("faro_t", { sol: 1, glow: "#ffd23a", glowR: 40 }, function () { return proc("e", [["f", .12], ["3", .1]], 95, function (p) { p.R(4, 0, 8, 16, "f"); p.R(5, 0, 6, 16, "e"); p.R(6, 2, 4, 4, "y"); p.R(7, 3, 2, 2, "w"); p.R(4, 8, 8, 1, "r"); p.R(4, 12, 8, 1, "r"); }); });
  def("valla", { sol: 1 }, function () { return proc("G", [["g", .1], ["h", .05]], 11, function (p) { p.R(1, 6, 3, 8, "7"); p.R(12, 6, 3, 8, "7"); p.R(0, 8, 16, 2, "8"); p.R(0, 11, 16, 2, "8"); p.R(1, 6, 3, 1, "9"); p.R(12, 6, 3, 1, "9"); }); });
  def("cartel", { sol: 1 }, function () { return proc("G", [["g", .1]], 11, function (p) { p.R(7, 8, 2, 7, "7"); p.R(2, 2, 12, 7, "8"); p.R(2, 2, 12, 1, "9"); p.R(2, 8, 12, 1, "6"); p.R(4, 4, 8, 1, "6"); p.R(4, 6, 6, 1, "6"); }); });
  def("pozo", { sol: 1 }, function () { return proc("G", [["g", .1]], 11, function (p) { p.O(8, 9, 7, 5, "E"); p.O(8, 9, 6, 4, "e"); p.O(8, 9, 4, 3, "B"); p.R(5, 8, 6, 1, "c"); p.R(2, 1, 1, 9, "7"); p.R(13, 1, 1, 9, "7"); p.R(2, 1, 12, 2, "8"); }); });
  def("farol", { sol: 1, glow: "#00e5ff", glowR: 30 }, function () { return proc("8", [["9", .1], ["7", .1]], 14, function (p) { p.R(7, 5, 2, 10, "E"); p.R(5, 13, 6, 2, "e"); p.R(5, 1, 6, 5, "1"); p.R(6, 2, 4, 3, "c"); p.P(7, 3, "w"); }); });
  /* interiores */
  def("madera", {}, function () { return proc("8", [["7", .08], ["9", .06]], 31, function (p) { for (var y = 0; y < 16; y += 5) p.R(0, y, 16, 1, "6"); }); });
  def("piedra", {}, function () { return pared("3", "2", "4", 32); });
  def("pared", { sol: 1 }, function () { return pared("2", "1", "3", 33); });
  def("alfombra", {}, function () { return proc("R", [["r", .1]], 34, function (p) { p.R(0, 0, 16, 1, "y"); p.R(0, 15, 16, 1, "y"); p.R(0, 0, 1, 16, "y"); p.R(15, 0, 1, 16, "y"); p.R(6, 6, 4, 4, "y"); p.R(7, 7, 2, 2, "r"); }); });
  def("cama", { sol: 1 }, function () { return proc("8", [["7", .08]], 31, function (p) { p.R(1, 1, 14, 14, "6"); p.R(2, 2, 12, 4, "5"); p.R(2, 6, 12, 8, "b"); p.R(2, 6, 12, 1, "c"); p.R(3, 3, 4, 2, "w"); }); });
  def("mesa", { sol: 1 }, function () { return proc("8", [["7", .08]], 31, function (p) { p.R(1, 3, 14, 9, "9"); p.R(1, 11, 14, 2, "6"); p.R(3, 5, 3, 3, "R"); p.R(10, 5, 3, 2, "5"); }); });
  def("estante", { sol: 1 }, function () { return proc("6", [["7", .1]], 35, function (p) { p.R(0, 0, 16, 16, "6"); for (var y = 0; y < 16; y += 5) p.R(0, y + 4, 16, 1, "8"); var cs = ["R", "b", "l", "m", "c", "y"]; for (var i = 0; i < 12; i++) p.R(1 + (i % 6) * 2 + (i % 6 > 2 ? 1 : 0), 1 + Math.floor(i / 6) * 5, 2, 3, cs[(i * 5) % 6]); p.R(1, 11, 14, 3, "7"); }); });
  def("barril", { sol: 1 }, function () { return proc("8", [["7", .08]], 31, function (p) { p.O(8, 8, 6, 7, "6"); p.O(8, 8, 5, 6, "7"); p.R(3, 4, 10, 1, "e"); p.R(3, 11, 10, 1, "e"); p.R(6, 3, 2, 10, "8"); }); });
  def("cofre", { sol: 1, inter: 1 }, function () { return proc("G", [["g", .1], ["h", .05]], 11, function (p) { p.R(2, 5, 12, 9, "6"); p.R(3, 6, 10, 7, "8"); p.R(2, 5, 12, 2, "9"); p.R(2, 9, 12, 1, "6"); p.R(7, 8, 2, 3, "y"); p.R(2, 13, 12, 1, "0"); }); });
  def("cofre_abierto", { sol: 1 }, function () { return proc("G", [["g", .1], ["h", .05]], 11, function (p) { p.R(2, 7, 12, 7, "6"); p.R(3, 8, 10, 5, "0"); p.R(2, 3, 12, 4, "7"); p.R(3, 4, 10, 2, "8"); p.R(2, 13, 12, 1, "0"); }); });
  def("mostrador", { sol: 1 }, function () { return proc("8", [["7", .08]], 31, function (p) { p.R(0, 4, 16, 8, "9"); p.R(0, 11, 16, 5, "6"); p.R(0, 4, 16, 1, "t"); p.R(3, 6, 2, 2, "c"); p.R(10, 6, 3, 2, "y"); }); });
  def("yunque", { sol: 1, anim: 2, glow: "#ff8a2a", glowR: 26 }, function (f) { return proc("3", [["2", .1]], 32, function (p) { p.R(1, 10, 14, 5, "E"); p.R(2, 11, 12, 3, f ? "o" : "R"); p.R(3, 12, 10, 1, f ? "y" : "o"); p.R(4, 5, 9, 3, "e"); p.R(2, 6, 3, 2, "e"); p.R(5, 8, 6, 2, "E"); p.P(7, 4, "c"); p.P(9, 3, "c"); }); });
  def("hogar", { sol: 1, anim: 2, glow: "#ff8a2a", glowR: 28 }, function (f) { return proc("2", [["1", .1]], 33, function (p) { p.R(1, 1, 14, 15, "3"); p.R(3, 4, 10, 12, "0"); p.R(4, 10, 8, 5, f ? "o" : "R"); p.R(6, 8, 4, 6, f ? "y" : "o"); p.P(7, 7, "y"); }); });
  /* mina */
  def("cueva", {}, function () { return proc("1", [["2", .12], ["0", .08]], 41); });
  def("cueva_muro", { sol: 1 }, function () { return proc("0", [["1", .2], ["2", .06]], 42, function (p, r) { for (var i = 0; i < 5; i++) p.R(Math.floor(r() * 14), Math.floor(r() * 14), 3, 2, "1"); }); });
  def("cristal", { sol: 1, anim: 3, glow: "#00e5ff", glowR: 38 }, function (f) { return proc("1", [["2", .12], ["0", .08]], 41, function (p) { var a = ["c", "w", "c"][f]; p.R(7, 3, 3, 12, "C"); p.R(8, 2, 2, 12, a); p.R(3, 8, 3, 7, "C"); p.R(4, 7, 2, 7, "c"); p.R(11, 9, 3, 6, "C"); p.R(12, 8, 2, 6, "c"); p.P(8, 4, "w"); }); });
  def("cristal_off", { sol: 1 }, function () { return proc("1", [["2", .12], ["0", .08]], 41, function (p) { p.R(7, 3, 3, 12, "E"); p.R(8, 2, 2, 12, "e"); p.R(3, 8, 3, 7, "E"); p.R(4, 7, 2, 7, "e"); p.R(11, 9, 3, 6, "E"); p.R(12, 8, 2, 6, "e"); }); });
  def("esc_abajo", {}, function () { return proc("1", [["2", .1]], 41, function (p) { p.R(2, 2, 12, 12, "0"); for (var i = 0; i < 4; i++) p.R(3, 3 + i * 3, 10, 2, i % 2 ? "3" : "e"); p.R(7, 11, 2, 3, "c"); }); });
  def("esc_arriba", {}, function () { return proc("1", [["2", .1]], 41, function (p) { p.R(2, 2, 12, 12, "3"); for (var i = 0; i < 4; i++) p.R(3, 3 + i * 3, 10, 2, i % 2 ? "e" : "f"); p.R(7, 2, 2, 3, "y"); }); });
  def("riel", {}, function () { return proc("1", [["2", .12], ["0", .08]], 41, function (p) { p.R(0, 4, 16, 1, "e"); p.R(0, 11, 16, 1, "e"); for (var x = 1; x < 16; x += 4) p.R(x, 3, 2, 10, "6"); }); });
  def("carro", { sol: 1 }, function () { return proc("1", [["2", .12]], 41, function (p) { p.R(1, 5, 14, 8, "E"); p.R(2, 6, 12, 6, "e"); p.R(1, 5, 14, 1, "f"); p.R(3, 3, 3, 3, "c"); p.R(8, 2, 3, 4, "C"); p.O(4, 14, 2, 2, "k"); p.O(12, 14, 2, 2, "k"); }); });
  def("antorcha", { sol: 1, anim: 2, glow: "#ff9d3a", glowR: 34 }, function (f) { return proc("0", [["1", .2]], 42, function (p) { p.R(7, 7, 2, 7, "7"); p.R(6, 3, 4, 4, f ? "o" : "R"); p.R(7, 2, 2, 4, f ? "y" : "o"); p.P(8, 1, f ? "y" : "o"); }); });
  def("rele_off", { sol: 1, inter: 1 }, function () { return proc("1", [["2", .12]], 41, function (p) { p.R(4, 3, 8, 11, "E"); p.R(5, 4, 6, 9, "n"); p.R(6, 5, 4, 3, "M"); p.R(7, 9, 2, 3, "m"); p.R(4, 13, 8, 1, "e"); }); });
  def("rele_on", { sol: 1, anim: 2, glow: "#9dff3a", glowR: 36 }, function (f) { return proc("1", [["2", .12]], 41, function (p) { p.R(4, 3, 8, 11, "E"); p.R(5, 4, 6, 9, "n"); p.R(6, 5, 4, 3, "L"); p.R(7, 9, 2, 3, f ? "w" : "l"); p.R(4, 13, 8, 1, "e"); }); });
  def("reja", { sol: 1 }, function () { return proc("0", [["1", .2]], 42, function (p) { p.R(1, 0, 14, 16, "E"); p.R(2, 1, 12, 14, "0"); for (var x = 3; x < 14; x += 3) p.R(x, 1, 1, 14, "e"); p.R(2, 5, 12, 1, "e"); p.R(2, 10, 12, 1, "e"); p.R(6, 7, 4, 2, "m"); }); });
  def("reja_abierta", {}, function () { return proc("1", [["2", .1]], 41, function (p) { p.R(1, 0, 2, 16, "e"); p.R(13, 0, 2, 16, "e"); p.R(3, 0, 10, 2, "E"); }); });
  def("runa", { anim: 2, glow: "#ff2fd0", glowR: 30 }, function (f) { return proc("1", [["2", .1]], 41, function (p) { p.O(8, 8, 6, 6, "M"); p.O(8, 8, 5, 5, "1"); p.R(7, 3, 2, 10, f ? "m" : "M"); p.R(3, 7, 10, 2, f ? "m" : "M"); p.O(8, 8, 2, 2, "w"); }); });
  def("vacio", { sol: 1 }, function () { var c = mk(16, 16), g = c.getContext("2d"); g.fillStyle = "#05060f"; g.fillRect(0, 0, 16, 16); return c; });
  def("maleza", {}, function () { return proc("g", [["G", .1], ["0", .06]], 12, function (p) { p.P(4, 10, "h"); p.P(5, 9, "h"); p.P(11, 6, "h"); p.P(12, 5, "h"); p.P(8, 12, "G"); }); });
  def("lapida", { sol: 1 }, function () { return proc("G", [["g", .1]], 11, function (p) { p.R(4, 4, 8, 10, "e"); p.O(8, 4, 4, 2, "e"); p.R(5, 5, 6, 8, "f"); p.R(7, 6, 2, 5, "E"); p.R(6, 8, 4, 1, "E"); }); });
  def("fogata", { sol: 1, anim: 2, glow: "#ff9d3a", glowR: 40 }, function (f) { return proc("g", [["G", .1], ["0", .05]], 12, function (p) { p.O(8, 12, 5, 2, "E"); p.R(4, 11, 8, 2, "e"); p.R(6, 5, 4, 7, f ? "o" : "R"); p.R(7, 3, 2, 8, f ? "y" : "o"); p.P(8, 2, f ? "y" : "o"); p.R(5, 9, 1, 3, "R"); p.R(10, 8, 1, 4, "R"); }); });
  def("tienda", { sol: 1 }, function () { return proc("g", [["G", .1]], 12, function (p) { for (var y = 2; y < 14; y++) { var w = Math.min(7, y - 1); p.R(8 - w, y, w * 2, 1, y % 2 ? "t" : "9"); } p.R(1, 13, 14, 2, "0"); p.R(7, 8, 2, 6, "6"); p.R(7, 9, 2, 5, "0"); p.R(7, 1, 2, 2, "R"); }); });
  def("gato", { sol: 1, inter: 1 }, function () { return proc("G", [["g", .1], ["h", .05]], 11, function (p) { p.O(8, 11, 4, 3, "t"); p.R(11, 10, 4, 1, "9"); p.R(12, 8, 1, 3, "9"); p.O(5, 8, 2, 2, "t"); p.P(4, 6, "t"); p.P(6, 6, "t"); p.P(4, 8, "n"); p.P(6, 8, "n"); p.P(15, 7, "c"); p.P(14, 8, "c"); p.R(6, 13, 2, 2, "9"); p.R(10, 13, 2, 2, "9"); }); });
  def("cristal_guardar", { sol: 1, inter: 1, anim: 3, glow: "#9dff3a", glowR: 40 }, function (f) { return proc("1", [["2", .12], ["0", .08]], 41, function (p) { var a = ["l", "w", "l"][f]; p.R(7, 3, 3, 12, "L"); p.R(8, 2, 2, 12, a); p.R(3, 8, 3, 7, "L"); p.R(4, 7, 2, 7, "l"); p.R(11, 9, 3, 6, "L"); p.R(12, 8, 2, 6, "l"); p.P(8, 4, "w"); p.R(5, 14, 6, 1, "c"); }); });
  def("boca_mina", { anim: 2, glow: "#00e5ff", glowR: 24 }, function (f) { return proc("G", [["g", .1], ["0", .06]], 12, function (p) { p.R(0, 0, 16, 16, "E"); p.R(1, 1, 14, 15, "e"); p.R(3, 4, 10, 12, "n"); p.R(2, 3, 12, 2, "6"); p.R(2, 3, 2, 13, "6"); p.R(12, 3, 2, 13, "6"); p.R(7, 8, 2, 6, f ? "C" : "c"); p.R(1, 1, 14, 1, "f"); }); });
  def("tablas", {}, function () { return proc("6", [["7", .12], ["0", .05]], 36, function (p) { for (var x = 0; x < 16; x += 4) p.R(x, 0, 1, 16, "0"); }); });
  /* secretos y coleccionables */
  def("grieta", { sol: 1, inter: 1 }, function () { return proc("0", [["1", .2], ["2", .06]], 42, function (p, r) { for (var i = 0; i < 3; i++) p.R(Math.floor(r() * 14), Math.floor(r() * 14), 3, 2, "1"); [[8, 1], [7, 2], [7, 3], [8, 4], [9, 5], [9, 6], [8, 7], [7, 8], [7, 9], [8, 10], [9, 11], [8, 12], [8, 13], [7, 14]].forEach(function (q) { p.P(q[0], q[1], "n"); p.P(q[0] + 1, q[1], "e"); }); p.P(8, 5, "c"); p.P(8, 9, "c"); }); });
  def("puerta_oxidada", { sol: 1, inter: 1 }, function () { return proc("0", [["1", .2], ["2", .06]], 42, function (p) { p.R(2, 1, 12, 14, "E"); p.R(3, 2, 10, 12, "t"); p.R(3, 2, 10, 2, "9"); for (var y = 5; y < 14; y += 3) p.R(3, y, 10, 1, "6"); p.R(10, 7, 2, 3, "n"); p.P(10, 8, "k"); p.P(11, 8, "k"); p.R(4, 4, 1, 9, "R"); p.R(8, 6, 1, 7, "R"); }); });
  def("roca_grande", { sol: 1, inter: 1 }, function () { return proc("g", [["G", .1], ["0", .05]], 12, function (p) { p.O(8, 9, 8, 7, "E"); p.O(8, 8, 7, 6, "e"); p.O(6, 6, 4, 3, "f"); p.R(2, 12, 12, 1, "E"); p.R(5, 8, 1, 3, "E"); p.R(10, 10, 1, 3, "E"); p.P(7, 5, "w"); p.P(8, 5, "w"); }); });
  def("arbusto_raro", { sol: 1, inter: 1, anim: 2, glow: "#ff2fd0", glowR: 16 }, function (f) { return proc("g", [["G", .1], ["0", .06]], 12, function (p) { p.O(8, 10, 6, 5, "G"); p.O(8, 9, 5, 4, "g"); p.P(5, 8, "h"); p.P(10, 9, "h"); p.P(7, 7, f ? "M" : "m"); p.P(9, 10, f ? "m" : "M"); p.P(6, 11, "m"); p.P(11, 7, "m"); }); });
  def("tronco_hueco", { sol: 1, inter: 1 }, function () { return proc("g", [["G", .1], ["0", .06]], 12, function (p) { p.R(4, 2, 8, 13, "7"); p.R(4, 2, 2, 13, "6"); p.R(10, 2, 2, 13, "8"); p.O(8, 2, 4, 2, "9"); p.O(8, 9, 2, 3, "0"); p.R(7, 8, 2, 1, "6"); p.R(3, 14, 10, 1, "6"); }); });
  def("flor_neon", { sol: 1, inter: 1, anim: 2, glow: "#00e5ff", glowR: 22 }, function (f) { return proc("g", [["G", .1], ["0", .06]], 12, function (p) { p.R(7, 7, 1, 7, "h"); p.R(5, 9, 1, 5, "h"); p.R(10, 8, 1, 6, "h"); [[7, 5], [5, 7], [10, 6]].forEach(function (q, i) { p.R(q[0] - 1, q[1], 3, 2, f ? "c" : "C"); p.R(q[0], q[1] - 1, 1, 4, f ? "w" : "c"); }); }); });
  var cacheT = {};
  function tile(nombre, frame) {
    var def_ = TILES[nombre]; if (!def_) nombre = "vacio"; frame = def_ && def_.anim ? (frame % def_.anim) : 0;
    var k = nombre + "|" + frame; return cacheT[k] || (cacheT[k] = DIBUJO[nombre](frame));
  }
  /* ---------- personajes (16x16, 4 direcciones x 2 pasos) ---------- */
  function pj(sp, dir, f) {
    var c = mk(16, 16), g = c.getContext("2d"), p = pincel(g), piel = sp.piel || "s", pelo = sp.pelo || "7", ropa = sp.ropa || "b", ropa2 = sp.ropa2 || "B", botas = sp.botas || "6", capa = sp.capa, ojo = "n";
    p.R(4, 14, 8, 2, "rgba(0,0,0,.35)");
    var lado = dir === "left" || dir === "right", arr = dir === "up";
    if (capa && (arr || lado)) p.R(lado ? 5 : 3, 7, lado ? 6 : 10, 7, capa);
    var l1 = 3 - (f ? 1 : 0), l2 = 3 - (f ? 0 : 1);
    if (lado) { p.R(6, 11 + (3 - l1), 2, l1, botas); p.R(8, 11 + (3 - l2), 2, l2, botas); }
    else { p.R(5, 11 + (3 - l1), 2, l1, botas); p.R(9, 11 + (3 - l2), 2, l2, botas); }
    var bx = lado ? 5 : 4, bw = lado ? 6 : 8;
    p.R(bx, 7, bw, 5, ropa); p.R(bx, 11, bw, 1, ropa2);
    if (sp.armadura) { p.R(bx, 8, bw, 1, "c"); if (!lado) { p.R(3, 7, 2, 2, "f"); p.R(11, 7, 2, 2, "f"); } }
    if (sp.delantal && !arr) p.R(bx + 1, 9, bw - 2, 4, "t");
    if (!lado) { p.R(3, 8, 1, 3, ropa); p.R(12, 8, 1, 3, ropa); p.P(3, 11, piel); p.P(12, 11, piel); } else p.R(dir === "left" ? 4 : 11, 8, 1, 3, ropa2);
    if (capa && !arr && !lado) { p.R(3, 7, 1, 6, capa); p.R(12, 7, 1, 6, capa); }
    p.R(5, 2, 6, 5, piel);
    if (arr) p.R(4, 1, 8, 6, pelo);
    else if (lado) { p.R(dir === "left" ? 7 : 4, 1, 5, 6, pelo); p.R(4, 1, 8, 2, pelo); p.P(dir === "left" ? 5 : 10, 4, ojo); p.R(dir === "left" ? 5 : 10, 3, 1, 1, piel); }
    else { p.R(4, 1, 8, 2, pelo); p.R(4, 2, 1, 4, pelo); p.R(11, 2, 1, 4, pelo); p.P(6, 4, ojo); p.P(9, 4, ojo); }
    if (sp.barba && !arr) p.R(lado ? (dir === "left" ? 5 : 8) : 5, 5, lado ? 3 : 6, 2, "5");
    if (sp.gafas && !arr) { if (lado) p.P(dir === "left" ? 5 : 10, 3, "c"); else { p.R(5, 3, 6, 1, "3"); p.P(6, 3, "c"); p.P(9, 3, "c"); } }
    if (sp.sombrero) { p.R(3, 1, 10, 1, sp.sombrero); p.R(5, 0, 6, 2, sp.sombrero); }
    if (sp.pluma) { p.R(7, -0, 3, 1, "b"); p.P(10, 0, "c"); }
    if (sp.capucha) { p.R(4, 1, 8, arr ? 6 : 3, sp.capucha); if (!arr) { p.R(4, 1, 1, 6, sp.capucha); p.R(11, 1, 1, 6, sp.capucha); p.R(5, 3, 6, 3, "n"); p.P(6, 4, sp.neon || "m"); p.P(9, 4, sp.neon || "m"); } }
    if (sp.mascara && !arr) p.R(5, 5, 6, 2, sp.mascara);
    if (sp.arma && !arr) { if (lado) p.R(dir === "left" ? 2 : 11, 9, 3, 1, "e"); else { p.P(12, 11, "e"); p.P(12, 12, "E"); } }
    return c;
  }
  var cacheP = {};
  function personaje(sp, dir, paso) { var k = JSON.stringify(sp) + dir + paso; if (cacheP[k]) return cacheP[k]; var d = dir === "right" ? "left" : dir, c = pj(sp, d === "left" && dir === "right" ? "right" : d, paso); return (cacheP[k] = c); }
  /* ---------- enemigos (se dibujan a baja resolución y se amplían) ---------- */
  var ENE = {};
  function enemigo(nombre, w, h, esc, fn) { ENE[nombre] = { w: w, h: h, esc: esc, fn: fn }; }
  enemigo("lobo", 30, 22, 2, function (p) {
    p.R(0, 7, 3, 3, "E"); p.R(2, 8, 5, 2, "E"); p.O(14, 13, 10, 5, "E"); p.O(14, 15, 7, 2, "e");
    p.R(6, 16, 3, 6, "E"); p.R(10, 17, 3, 5, "n"); p.R(17, 17, 3, 5, "n"); p.R(21, 16, 3, 6, "E");
    p.O(24, 9, 5, 5, "E"); p.R(26, 11, 4, 3, "e"); p.P(29, 11, "n"); p.R(22, 3, 2, 3, "E"); p.R(26, 3, 2, 3, "E"); p.R(24, 8, 2, 1, "c"); p.P(25, 8, "w");
    p.R(8, 9, 14, 1, "C"); p.R(10, 10, 10, 1, "c"); p.R(27, 14, 1, 2, "w");
  });
  enemigo("murcielago", 34, 22, 2, function (p) {
    for (var i = 0; i < 14; i++) { p.R(15 - i, 4 + (i >> 1), 1, 8 - (i >> 2), i % 4 === 3 ? "P" : "p"); p.R(18 + i, 4 + (i >> 1), 1, 8 - (i >> 2), i % 4 === 3 ? "P" : "p"); }
    p.O(17, 11, 4, 5, "P"); p.O(17, 10, 3, 4, "p"); p.R(14, 4, 2, 3, "P"); p.R(19, 4, 2, 3, "P"); p.P(15, 9, "m"); p.P(19, 9, "m"); p.P(16, 13, "w"); p.P(18, 13, "w"); p.R(16, 14, 3, 1, "M");
  });
  enemigo("limo", 30, 22, 2, function (p) {
    p.O(15, 14, 14, 8, "C"); p.O(15, 13, 13, 7, "b"); p.O(12, 9, 5, 3, "c"); p.R(7, 7, 3, 2, "w"); p.O(15, 15, 5, 4, "c"); p.O(15, 15, 3, 2, "w");
    p.R(10, 12, 2, 2, "n"); p.R(19, 12, 2, 2, "n"); p.R(2, 19, 26, 1, "B"); p.P(5, 17, "c"); p.P(25, 16, "c");
  });
  var humano = function (sp) { var f = function (p, g) { var s = pj(sp, "down", 0); g.imageSmoothingEnabled = false; g.drawImage(s, 0, 0); }; f.sp = sp; return f; };
  enemigo("bandido", 16, 16, 3, humano({ pelo: "k", ropa: "r", ropa2: "n", mascara: "n", botas: "n", arma: 1, piel: "S" }));
  enemigo("saqueador", 16, 16, 3, humano({ pelo: "7", ropa: "E", ropa2: "n", sombrero: "n", botas: "n", arma: 1, piel: "s", barba: 1 }));
  enemigo("cosechador", 16, 16, 3, humano({ capucha: "M", neon: "m", ropa: "2", ropa2: "n", botas: "n", capa: "P", arma: 1 }));
  enemigo("capitan", 16, 16, 4, humano({ pelo: "R", ropa: "R", ropa2: "6", sombrero: "r", botas: "n", capa: "r", arma: 1, piel: "S", barba: 1 }));
  enemigo("guardia_duque", 16, 16, 3, humano({ pelo: "k", ropa: "B", ropa2: "P", armadura: 1, sombrero: "E", botas: "n", capa: "m", arma: 1, piel: "s" }));
  enemigo("perro", 30, 22, 2, function (p) {
    p.R(0, 8, 3, 2, "7"); p.R(2, 9, 5, 2, "7"); p.O(14, 13, 10, 5, "7"); p.O(14, 15, 7, 2, "9");
    p.R(6, 16, 3, 6, "7"); p.R(10, 17, 3, 5, "6"); p.R(17, 17, 3, 5, "6"); p.R(21, 16, 3, 6, "7");
    p.O(24, 9, 5, 5, "7"); p.R(26, 11, 4, 3, "9"); p.P(29, 11, "n"); p.R(22, 4, 2, 4, "6"); p.R(26, 5, 2, 3, "6"); p.R(24, 8, 2, 1, "R"); p.P(25, 8, "w");
    p.R(9, 12, 12, 1, "m"); p.R(23, 13, 4, 1, "m"); p.R(27, 14, 1, 2, "w");
  });
  enemigo("autómata", 24, 26, 2, function (p) {
    p.R(4, 2, 16, 9, "E"); p.R(5, 3, 14, 7, "e"); p.R(7, 5, 3, 2, "c"); p.R(14, 5, 3, 2, "c"); p.R(9, 8, 6, 1, "n");
    p.R(2, 12, 20, 9, "E"); p.R(3, 13, 18, 7, "e"); p.R(9, 14, 6, 5, "n"); p.R(10, 15, 4, 3, "m"); p.R(0, 12, 3, 8, "E"); p.R(21, 12, 3, 8, "E");
    p.R(5, 21, 4, 5, "E"); p.R(15, 21, 4, 5, "E"); p.R(11, 0, 2, 3, "k"); p.P(11, 0, "m");
  });
  enemigo("recolector", 40, 36, 2, function (p) {
    p.R(10, 0, 20, 12, "E"); p.R(11, 1, 18, 10, "e"); p.R(14, 4, 4, 3, "m"); p.R(22, 4, 4, 3, "m"); p.R(14, 8, 12, 2, "n"); p.R(16, 8, 1, 2, "e"); p.R(20, 8, 1, 2, "e"); p.R(19, -0, 2, 1, "c");
    p.R(4, 12, 32, 16, "E"); p.R(5, 13, 30, 14, "e"); p.R(12, 15, 16, 10, "n"); p.R(14, 16, 12, 8, "M"); p.O(20, 20, 4, 3, "m"); p.O(20, 20, 2, 1, "w");
    p.R(0, 12, 6, 14, "E"); p.R(34, 12, 6, 14, "E"); p.R(1, 13, 4, 12, "e"); p.R(35, 13, 4, 12, "e"); p.R(0, 26, 6, 4, "n"); p.R(34, 26, 6, 4, "n"); p.R(8, 28, 8, 8, "E"); p.R(24, 28, 8, 8, "E"); p.R(9, 29, 6, 6, "e"); p.R(25, 29, 6, 6, "e");
    for (var i = 0; i < 4; i++) { p.R(7 + i * 8, 13, 1, 13, "C"); }
  });
  enemigo("aprendiz", 16, 16, 3, humano({ pelo: "9", ropa: "L", ropa2: "g", gafas: 1, delantal: 1, capucha: "g", botas: "n", arma: 1, piel: "s" }));
  enemigo("capitan_duque", 16, 16, 4, humano({ pelo: "k", ropa: "B", ropa2: "P", armadura: 1, sombrero: "r", botas: "n", capa: "r", arma: 1, piel: "s", barba: 1 }));
  enemigo("ardan", 16, 16, 4, humano({ pelo: "5", ropa: "M", ropa2: "P", gafas: 1, barba: 1, capa: "m", sombrero: "M", botas: "n", arma: 1, piel: "S" }));
  enemigo("varek", 16, 16, 5, humano({ pelo: "5", ropa: "y", ropa2: "R", armadura: 1, sombrero: "y", capa: "M", botas: "n", arma: 1, barba: 1, piel: "s" }));
  enemigo("rata", 28, 18, 2, function (p) {
    p.O(11, 11, 9, 5, "6"); p.O(11, 12, 6, 3, "7"); p.O(22, 9, 5, 4, "6"); p.R(24, 10, 4, 3, "7"); p.P(27, 10, "n"); p.R(21, 4, 2, 3, "7"); p.R(24, 4, 2, 3, "7"); p.P(25, 8, "R"); p.P(23, 8, "w");
    p.R(5, 15, 3, 3, "6"); p.R(10, 16, 3, 2, "6"); p.R(15, 16, 3, 2, "6"); p.R(18, 15, 3, 3, "7"); p.R(0, 12, 3, 1, "7"); p.R(2, 13, 3, 1, "7"); p.R(4, 13, 3, 1, "7");
  });
  enemigo("rey_rata", 44, 32, 2, function (p) {
    p.O(20, 20, 16, 9, "6"); p.O(20, 22, 11, 5, "7"); p.O(37, 15, 8, 7, "6"); p.R(40, 17, 4, 5, "7"); p.P(43, 18, "n"); p.R(34, 6, 3, 5, "7"); p.R(39, 6, 3, 5, "7"); p.P(40, 14, "R"); p.P(38, 14, "w");
    p.R(33, 4, 9, 2, "y"); p.R(34, 2, 2, 3, "y"); p.R(37, 1, 2, 4, "y"); p.R(40, 2, 2, 3, "y");
    p.R(8, 26, 4, 6, "6"); p.R(16, 28, 4, 4, "6"); p.R(26, 28, 4, 4, "6"); p.R(31, 26, 4, 6, "7"); p.R(0, 20, 6, 2, "7"); p.R(0, 22, 4, 2, "7"); p.R(3, 24, 6, 2, "7");
    p.R(13, 14, 14, 1, "m"); p.R(15, 16, 3, 3, "G"); p.R(21, 18, 3, 3, "G");
  });
  enemigo("cangrejo", 26, 18, 2, function (p) {
    p.O(13, 11, 9, 5, "r"); p.O(13, 12, 7, 3, "R"); p.R(2, 3, 5, 6, "r"); p.R(3, 4, 3, 3, "m"); p.R(19, 3, 5, 6, "r"); p.R(20, 4, 3, 3, "m"); p.R(5, 8, 3, 2, "r"); p.R(18, 8, 3, 2, "r");
    p.R(6, 15, 2, 3, "r"); p.R(10, 16, 2, 2, "r"); p.R(15, 16, 2, 2, "r"); p.R(19, 15, 2, 3, "r"); p.P(11, 7, "w"); p.P(15, 7, "w"); p.R(11, 8, 1, 3, "r"); p.R(15, 8, 1, 3, "r"); p.P(11, 6, "n"); p.P(15, 6, "n");
  });
  enemigo("medusa", 24, 26, 2, function (p) {
    p.O(12, 8, 10, 8, "M"); p.O(12, 9, 8, 6, "m"); p.R(2, 8, 20, 4, "m"); p.O(12, 7, 6, 4, "c"); p.P(9, 8, "w"); p.P(15, 8, "w");
    for (var i = 0; i < 6; i++) { p.R(3 + i * 3, 14, 1, 8 + (i % 2) * 3, "M"); p.P(3 + i * 3, 22 + (i % 2) * 3, "c"); }
  });
  enemigo("contrabandista", 16, 16, 3, humano({ pelo: "k", ropa: "b", ropa2: "n", sombrero: "n", mascara: "n", botas: "n", arma: 1, piel: "s", capa: "B" }));
  enemigo("pirata", 16, 16, 3, humano({ pelo: "7", ropa: "r", ropa2: "6", sombrero: "n", botas: "n", arma: 1, piel: "S", barba: 1 }));
  enemigo("moraga", 16, 16, 4, humano({ pelo: "R", ropa: "B", ropa2: "n", sombrero: "n", capa: "r", botas: "n", arma: 1, piel: "S" }));
  enemigo("sifon", 56, 44, 2, function (p) {
    p.R(6, 2, 44, 14, "E"); p.R(8, 3, 40, 12, "e"); p.R(10, 5, 8, 6, "c"); p.R(38, 5, 8, 6, "c"); p.R(20, 6, 16, 4, "n"); for (var k = 0; k < 7; k++) p.R(21 + k * 2, 7, 1, 2, k % 2 ? "m" : "M");
    p.R(2, 16, 52, 14, "E"); p.R(4, 17, 48, 12, "e"); p.O(28, 23, 12, 7, "n"); p.O(28, 23, 10, 6, "M"); p.O(28, 23, 6, 4, "m"); p.O(28, 23, 3, 2, "w");
    for (var t = 0; t < 4; t++) { p.R(2 + t * 14, 30, 6, 14, "E"); p.R(3 + t * 14, 31, 4, 12, "m"); }
    p.R(0, 18, 4, 18, "f"); p.R(52, 18, 4, 18, "f");
  });
  var cacheE = {};
  function enemigoCanvas(nombre) {
    if (cacheE[nombre]) return cacheE[nombre]; var d = ENE[nombre], b = mk(d.w, d.h), g = b.getContext("2d"); d.fn(pincel(g), g);
    var c = mk(d.w * d.esc, d.h * d.esc), g2 = c.getContext("2d"); g2.imageSmoothingEnabled = false; g2.drawImage(b, 0, 0, c.width, c.height); return (cacheE[nombre] = c);
  }
  /* ---------- fondos de combate (320x110) ---------- */
  function fondo(nombre) {
    var k = "f_" + nombre; if (cacheE[k]) return cacheE[k]; var c = mk(320, 118), g = c.getContext("2d"), p = pincel(g), r = azar(77), i;
    var grad = g.createLinearGradient(0, 0, 0, 118);
    if (nombre === "mina") { grad.addColorStop(0, "#05060f"); grad.addColorStop(1, "#1c2038"); } else if (nombre === "jefe") { grad.addColorStop(0, "#14051f"); grad.addColorStop(1, "#2a0f3a"); } else if (nombre === "cloaca") { grad.addColorStop(0, "#04100c"); grad.addColorStop(1, "#143228"); } else if (nombre === "castillo") { grad.addColorStop(0, "#0a0a1e"); grad.addColorStop(1, "#2a1a3c"); } else if (nombre === "playa") { grad.addColorStop(0, "#0b1d4a"); grad.addColorStop(1, "#1d5a8a"); } else { grad.addColorStop(0, "#0c1230"); grad.addColorStop(1, "#1f4d2b"); }
    g.fillStyle = grad; g.fillRect(0, 0, 320, 118);
    if (nombre === "bosque" || nombre === "camino") {
      for (i = 0; i < 40; i++) p.P(Math.floor(r() * 320), Math.floor(r() * 50), i % 5 ? "4" : "w");
      for (i = 0; i < 9; i++) { var x = Math.floor(i * 40 + r() * 20); p.R(x, 40, 10, 78, "1"); p.O(x + 5, 36, 24, 20, "0"); p.O(x + 5, 34, 20, 15, "g"); p.O(x + 2, 30, 10, 7, "G"); }
      for (i = 0; i < 14; i++) p.P(Math.floor(r() * 320), 50 + Math.floor(r() * 50), "l");
      p.R(0, 98, 320, 20, "g"); for (i = 0; i < 60; i++) p.P(Math.floor(r() * 320), 98 + Math.floor(r() * 20), i % 2 ? "G" : "0");
    } else if (nombre === "playa") {
      for (i = 0; i < 50; i++) p.P(Math.floor(r() * 320), Math.floor(r() * 40), i % 4 ? "4" : "w");
      p.O(250, 38, 18, 18, "y"); p.O(250, 38, 12, 12, "w");
      p.R(0, 55, 320, 30, "B"); for (i = 0; i < 40; i++) p.R(Math.floor(r() * 320), 55 + Math.floor(r() * 30), 6, 1, i % 2 ? "c" : "b");
      p.R(0, 84, 320, 34, "y"); for (i = 0; i < 80; i++) p.P(Math.floor(r() * 320), 84 + Math.floor(r() * 34), i % 2 ? "o" : "8");
      p.R(30, 28, 5, 56, "7"); p.R(26, 26, 13, 3, "G"); p.R(240, 70, 3, 18, "7");
    } else if (nombre === "cloaca") {
      for (i = 0; i < 24; i++) { var by = i * 5; for (var bx = (i % 2 ? 0 : 16); bx < 320; bx += 32) p.R(bx, by, 30, 4, i % 3 ? "2" : "1"); }
      p.R(0, 28, 320, 6, "e"); p.R(0, 29, 320, 1, "f"); for (i = 0; i < 6; i++) p.R(20 + i * 56, 28, 8, 40, "E");
      p.R(0, 92, 320, 26, "G"); for (i = 0; i < 70; i++) p.R(Math.floor(r() * 320), 92 + Math.floor(r() * 26), 4, 1, i % 2 ? "g" : "h");
    } else if (nombre === "castillo") {
      for (i = 0; i < 5; i++) { var ax = 10 + i * 64; p.R(ax, 20, 8, 80, "e"); p.R(ax + 1, 20, 2, 80, "f"); p.R(ax + 30, 40, 4, 60, "E"); p.O(ax + 32, 40, 26, 22, "1"); p.R(ax + 12, 0, 30, 3, "r"); }
      p.R(0, 96, 320, 22, "n"); p.R(100, 96, 120, 22, "r"); for (i = 0; i < 40; i++) p.P(Math.floor(r() * 320), 96 + Math.floor(r() * 22), "y");
    } else {
      for (i = 0; i < 90; i++) { p.R(Math.floor(r() * 320), Math.floor(r() * 70), 2 + Math.floor(r() * 5), 1, "1"); }
      for (i = 0; i < 7; i++) { var cx = Math.floor(10 + i * 46 + r() * 20), a = 14 + Math.floor(r() * 20); p.R(cx, 70 - a, 5, a + 30, nombre === "jefe" ? "M" : "C"); p.R(cx + 1, 70 - a - 3, 3, 4, nombre === "jefe" ? "m" : "c"); p.R(cx + 1, 70 - a, 1, a + 20, "w"); }
      p.R(0, 98, 320, 20, "0"); for (i = 0; i < 50; i++) p.R(Math.floor(r() * 320), 98 + Math.floor(r() * 20), 3, 1, "1");
    }
    p.R(0, 98, 320, 1, nombre === "jefe" ? "m" : "c"); return (cacheE[k] = c);
  }
  E.Arte = { PAL: PAL, col: col, mk: mk, azar: azar, texto: texto, ancho: ancho, envuelve: envuelve, tile: tile, TILES: TILES, personaje: personaje, enemigo: enemigoCanvas, ENEMIGOS: ENE, fondo: fondo, pincel: pincel };
})(typeof window !== "undefined" ? window : globalThis);
