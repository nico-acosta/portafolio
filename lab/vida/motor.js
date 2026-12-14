/* Motor del Juego de la vida (autómata celular tipo "vida"). Sin DOM, se prueba con Node. */
(function (raiz) {
  "use strict";

  var REGLAS = {
    conway: { nombre: "Conway (B3/S23)", nac: [3], sob: [2, 3], nota: "La clásica: una celda viva sobrevive con 2 o 3 vecinas y una muerta nace con 3." },
    highlife: { nombre: "HighLife (B36/S23)", nac: [3, 6], sob: [2, 3], nota: "Como Conway, pero también nace con 6 vecinas. Tiene un replicador pequeño." },
    semillas: { nombre: "Semillas (B2/S)", nac: [2], sob: [], nota: "Ninguna celda sobrevive: todas mueren en cada paso, y nacen con 2 vecinas. Explota con muy poco." },
    diaynoche: { nombre: "Día y noche (B3678/S34678)", nac: [3, 6, 7, 8], sob: [3, 4, 6, 7, 8], nota: "Simétrica: el negativo de un patrón evoluciona igual que el patrón." },
    laberinto: { nombre: "Laberinto (B3/S12345)", nac: [3], sob: [1, 2, 3, 4, 5], nota: "Las celdas viven mucho y se forman pasillos como en un laberinto." },
    replicador: { nombre: "Replicador (B1357/S1357)", nac: [1, 3, 5, 7], sob: [1, 3, 5, 7], nota: "Cualquier patrón se copia a sí mismo en cuatro copias." }
  };

  /* Patrones en texto: O = viva, . = muerta */
  var PATRONES = {
    planeador: { nombre: "Planeador", txt: [".O.", "..O", "OOO"], nota: "Se desplaza en diagonal una celda cada 4 pasos." },
    nave: { nombre: "Nave ligera", txt: [".O..O", "O....", "O...O", "OOOO."], nota: "Cruza el mundo en horizontal, dos celdas cada 4 pasos." },
    parpadeador: { nombre: "Parpadeador", txt: ["OOO"], nota: "El oscilador más simple: periodo 2." },
    pulsar: { nombre: "Púlsar", txt: ["..OOO...OOO..", ".............", "O....O.O....O", "O....O.O....O", "O....O.O....O", "..OOO...OOO..", ".............", "..OOO...OOO..", "O....O.O....O", "O....O.O....O", "O....O.O....O", ".............", "..OOO...OOO.."], nota: "Oscilador de periodo 3, muy vistoso." },
    pentadecatlon: { nombre: "Pentadecatlón", txt: ["..O....O..", "OO.OOOO.OO", "..O....O.."], nota: "Oscilador de periodo 15." },
    canon: { nombre: "Cañón de Gosper", txt: ["........................O...........", "......................O.O...........", "............OO......OO............OO", "...........O...O....OO............OO", "OO........O.....O...OO..............", "OO........O...O.OO....O.O...........", "..........O.....O.......O...........", "...........O...O....................", "............OO......................"], nota: "Lanza un planeador cada 30 pasos, para siempre." },
    rpentomino: { nombre: "Pentominó R", txt: [".OO", "OO.", ".O."], nota: "Solo 5 celdas, pero tarda 1103 pasos en estabilizarse." },
    bellota: { nombre: "Bellota", txt: [".O.....", "...O...", "OO..OOO"], nota: "7 celdas que crecen durante 5206 pasos." },
    duro: { nombre: "Duro de matar", txt: ["......O.", "OO......", ".O...OOO"], nota: "Parece que va a crecer, pero desaparece del todo a los 130 pasos." }
  };

  function celdas(txt) {
    var out = [];
    txt.forEach(function (f, y) { for (var x = 0; x < f.length; x++) if (f[x] === "O") out.push([x, y]); });
    return out;
  }
  /* Gira 90° en sentido horario (n veces) un conjunto de celdas y lo normaliza a (0,0) */
  function gira(cs, n) {
    n = ((n % 4) + 4) % 4;
    for (var i = 0; i < n; i++) cs = cs.map(function (p) { return [-p[1], p[0]]; });
    var mx = Infinity, my = Infinity; cs.forEach(function (p) { mx = Math.min(mx, p[0]); my = Math.min(my, p[1]); });
    return cs.map(function (p) { return [p[0] - mx, p[1] - my]; });
  }
  function caja(cs) {
    var w = 0, h = 0; cs.forEach(function (p) { w = Math.max(w, p[0] + 1); h = Math.max(h, p[1] + 1); });
    return { w: w, h: h };
  }

  function Mundo(W, H, regla, toro) {
    this.W = W; this.H = H; this.a = new Uint8Array(W * H); this.b = new Uint8Array(W * H);
    this.gen = 0; this.pob = 0; this.toro = toro !== false; this.fijaRegla(regla || "conway");
  }
  Mundo.prototype.fijaRegla = function (id) {
    var r = REGLAS[id] || REGLAS.conway; this.reglaId = REGLAS[id] ? id : "conway";
    this.nac = new Uint8Array(9); this.sob = new Uint8Array(9);
    r.nac.forEach(function (n) { this.nac[n] = 1; }, this); r.sob.forEach(function (n) { this.sob[n] = 1; }, this);
  };
  Mundo.prototype.cuenta = function () { var n = 0, a = this.a; for (var i = 0; i < a.length; i++) n += a[i]; this.pob = n; return n; };
  Mundo.prototype.limpia = function () { this.a.fill(0); this.gen = 0; this.pob = 0; };
  Mundo.prototype.pon = function (x, y, v) {
    if (this.toro) { x = ((x % this.W) + this.W) % this.W; y = ((y % this.H) + this.H) % this.H; }
    else if (x < 0 || y < 0 || x >= this.W || y >= this.H) return;
    this.a[y * this.W + x] = v ? 1 : 0;
  };
  Mundo.prototype.da = function (x, y) {
    if (this.toro) { x = ((x % this.W) + this.W) % this.W; y = ((y % this.H) + this.H) % this.H; }
    else if (x < 0 || y < 0 || x >= this.W || y >= this.H) return 0;
    return this.a[y * this.W + x];
  };
  Mundo.prototype.aleatorio = function (dens, rnd) {
    rnd = rnd || Math.random;
    for (var i = 0; i < this.a.length; i++) this.a[i] = rnd() < dens ? 1 : 0;
    this.gen = 0; this.cuenta();
  };
  Mundo.prototype.paso = function () {
    var W = this.W, H = this.H, a = this.a, b = this.b, nac = this.nac, sob = this.sob, pob = 0, toro = this.toro;
    for (var y = 0; y < H; y++) {
      var yu = y === 0 ? (toro ? H - 1 : -1) : y - 1, yd = y === H - 1 ? (toro ? 0 : -1) : y + 1;
      var ru = yu < 0 ? -1 : yu * W, rm = y * W, rd = yd < 0 ? -1 : yd * W;
      for (var x = 0; x < W; x++) {
        var xl = x === 0 ? (toro ? W - 1 : -1) : x - 1, xr = x === W - 1 ? (toro ? 0 : -1) : x + 1, n = 0;
        if (ru >= 0) { if (xl >= 0) n += a[ru + xl]; n += a[ru + x]; if (xr >= 0) n += a[ru + xr]; }
        if (xl >= 0) n += a[rm + xl]; if (xr >= 0) n += a[rm + xr];
        if (rd >= 0) { if (xl >= 0) n += a[rd + xl]; n += a[rd + x]; if (xr >= 0) n += a[rd + xr]; }
        var v = a[rm + x] ? sob[n] : nac[n]; b[rm + x] = v; pob += v;
      }
    }
    this.a = b; this.b = a; this.gen++; this.pob = pob;
  };
  /* Estampa un patrón (lista de celdas) con su esquina superior izquierda en (x0, y0) */
  Mundo.prototype.estampa = function (cs, x0, y0) { for (var i = 0; i < cs.length; i++) this.pon(x0 + cs[i][0], y0 + cs[i][1], 1); this.cuenta(); };

  var API = { REGLAS: REGLAS, PATRONES: PATRONES, celdas: celdas, gira: gira, caja: caja, Mundo: Mundo };
  if (typeof module !== "undefined" && module.exports) module.exports = API; else raiz.Vida = API;
})(typeof window !== "undefined" ? window : this);
