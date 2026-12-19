/* Mapas de Éter (Capítulo 1): constructor y definiciones. */
(function (raiz) {
  "use strict";
  var E = raiz.Eter = raiz.Eter || {};
  function azar(sem) { var s = sem >>> 0 || 1; return function () { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
  function B(id, w, h, base) {
    this.id = id; this.w = w; this.h = h; this.t = [];
    for (var y = 0; y < h; y++) { var r = []; for (var x = 0; x < w; x++) r.push(base); this.t.push(r); }
    this.d = { id: id, nombre: id, w: w, h: h, zonas: [], portales: [], npcs: [], cofres: [], eventos: [], inter: [], oscuro: 0, musica: "pueblo", interior: false };
  }
  var P = B.prototype;
  P.set = function (x, y, t) { if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.t[y][x] = t; return this; };
  P.get = function (x, y) { return (this.t[y] || [])[x]; };
  P.rect = function (x, y, w, h, t) { for (var j = y; j < y + h; j++) for (var i = x; i < x + w; i++) this.set(i, j, t); return this; };
  P.borde = function (t, g) { var w = this.w, h = this.h; this.rect(0, 0, w, g, t).rect(0, h - g, w, g, t).rect(0, 0, g, h, t).rect(w - g, 0, g, h, t); return this; };
  P.scatter = function (t, n, solo, sem, evitar) {
    var r = azar(sem || 5), k = 0, tries = 0, self = this; evitar = evitar || [];
    while (k < n && tries++ < n * 60) {
      var x = Math.floor(r() * this.w), y = Math.floor(r() * this.h);
      if (solo && solo.indexOf(this.get(x, y)) < 0) continue;
      if (evitar.some(function (a) { return x >= a[0] && y >= a[1] && x < a[0] + a[2] && y < a[1] + a[3]; })) continue;
      this.set(x, y, t); k++;
    } return this;
  };
  P.lago = function (cx, cy, rx, ry) { for (var y = -ry; y <= ry; y++) for (var x = -rx; x <= rx; x++) if (x * x / (rx * rx + .2) + y * y / (ry * ry + .2) <= 1) this.set(cx + x, cy + y, "agua"); return this; };
  /* casa: w x h; devuelve [x,y] de la puerta (fila inferior) */
  P.casa = function (x, y, w, h, dx) {
    this.rect(x, y, w, h - 2, "techo").rect(x, y + h - 2, w, 1, "alero").rect(x, y + h - 1, w, 1, "muro");
    for (var i = 1; i < w - 1; i += 2) if (i !== dx) this.set(x + i, y + h - 1, "ventana");
    this.set(x + dx, y + h - 1, "puerta"); return [x + dx, y + h - 1];
  };
  P.portal = function (x, y, a, ax, ay, d) { this.d.portales.push({ x: x, y: y, a: a, ax: ax, ay: ay, d: d || "down" }); return this; };
  P.npc = function (id, x, y, sp, g, dir, o) { var n = { id: id, x: x, y: y, sp: sp, g: g, dir: dir || "down" }; if (o) for (var k in o) n[k] = o[k]; this.d.npcs.push(n); return this; };
  P.cofre = function (id, x, y, loot) { this.set(x, y, "cofre"); this.d.cofres.push({ id: id, x: x, y: y, loot: loot }); return this; };
  P.evento = function (x, y, w, h, g, si) { this.d.eventos.push({ x: x, y: y, w: w, h: h, g: g, si: si || null }); return this; };
  P.inter = function (x, y, g) { this.d.inter.push({ x: x, y: y, g: g }); return this; };
  P.zona = function (x, y, w, h, enc, tasa, mons) { this.d.zonas.push({ x: x, y: y, w: w, h: h, enc: enc, tasa: 0, mons: mons || 0 }); return this; };
  P.fin = function (nombre, extra) { this.d.nombre = nombre; this.d.t = this.t; for (var k in extra) this.d[k] = extra[k]; return this.d; };
  /* interior básico: devuelve constructor con puerta en el centro inferior */
  function interior(id, w, h, suelo, salida) {
    var b = new B(id, w, h, suelo); b.rect(0, 0, w, 2, "pared").rect(0, 0, 1, h, "pared").rect(w - 1, 0, 1, h, "pared").rect(0, h - 1, w, 1, "pared");
    var cx = salida; b.set(cx, h - 1, "alfombra"); return b;
  }
  var SP = {
    aldeano: { pelo: "7", ropa: "8", ropa2: "6", piel: "s", botas: "6" }, aldeana: { pelo: "R", ropa: "m", ropa2: "M", piel: "s", botas: "6" }, anciano: { pelo: "5", ropa: "p", ropa2: "P", piel: "S", barba: 1, botas: "6" },
    nino: { pelo: "9", ropa: "y", ropa2: "o", piel: "s", botas: "6" }, guardia: { pelo: "k", ropa: "e", ropa2: "E", armadura: 1, piel: "s", botas: "E", sombrero: "E", arma: 1 },
    herrero: { pelo: "k", ropa: "6", ropa2: "0", delantal: 1, barba: 1, piel: "S", botas: "6" }, posadero: { pelo: "5", ropa: "G", ropa2: "g", delantal: 1, piel: "s", botas: "6" },
    alcalde: { pelo: "5", ropa: "P", ropa2: "p", sombrero: "P", barba: 1, piel: "s", botas: "6", capa: "M" }, tendero: { pelo: "8", ropa: "b", ropa2: "B", delantal: 1, piel: "s", gafas: 1, botas: "6" },
    ysolde: { pelo: "R", ropa: "e", ropa2: "E", armadura: 1, capa: "R", piel: "s", botas: "E" }, madre: { pelo: "6", ropa: "c", ropa2: "C", piel: "s", botas: "6" },
    capitan: { pelo: "R", ropa: "R", ropa2: "6", sombrero: "r", botas: "n", capa: "r", arma: 1, piel: "S", barba: 1 }, bandido: { pelo: "k", ropa: "r", ropa2: "n", mascara: "n", botas: "n", arma: 1, piel: "S" },
    cosechador: { capucha: "M", neon: "m", ropa: "2", ropa2: "n", botas: "n", capa: "P" },
    guardiaD: { pelo: "k", ropa: "B", ropa2: "P", armadura: 1, sombrero: "E", botas: "n", capa: "m", arma: 1, piel: "s" }, noble: { pelo: "9", ropa: "p", ropa2: "P", sombrero: "m", capa: "M", piel: "s", botas: "6" },
    kael: { pelo: "5", ropa: "L", ropa2: "g", delantal: 1, gafas: 1, capa: "C", piel: "S", botas: "6" }, tobias: { pelo: "4", ropa: "G", ropa2: "g", barba: 1, capa: "7", piel: "s", botas: "6" },
    tabernera: { pelo: "R", ropa: "o", ropa2: "R", delantal: 1, piel: "s", botas: "6" }, bardo: { pelo: "y", ropa: "m", ropa2: "M", sombrero: "m", piel: "s", botas: "6" }
  };
  var M = {};
  /* ===== VILLA BRASA ===== */
  (function () {
    var b = new B("brasa", 36, 28, "hierba");
    b.scatter("flores", 50, ["hierba"], 3).borde("arbol", 2);
    b.rect(2, 13, 34, 2, "camino").rect(17, 8, 2, 18, "camino").rect(3, 24, 30, 2, "camino").rect(12, 10, 12, 8, "camino");
    var pAlc = b.casa(15, 2, 6, 6, 2), pForja = b.casa(24, 3, 6, 5, 2), pPos = b.casa(6, 3, 8, 6, 3), pCasa = b.casa(5, 19, 5, 5, 2), pAlm = b.casa(25, 19, 7, 5, 3);
    b.rect(26, 8, 1, 5, "camino").rect(9, 9, 1, 4, "camino");
    b.rect(2, 13, 34, 2, "camino");
    b.set(14, 11, "pozo").set(12, 10, "farol").set(23, 10, "farol").set(12, 17, "farol").set(23, 17, "farol").set(20, 15, "cartel");
    b.set(21, 8, "valla").set(22, 8, "valla").set(13, 8, "valla").set(12, 8, "valla");
    b.rect(34, 13, 2, 2, "camino");
    b.scatter("arbol", 30, ["hierba", "flores"], 9, [[2, 2, 32, 24]]); /* nada fuera del borde */
    b.scatter("arbusto", 22, ["hierba", "flores"], 14, [[12, 8, 12, 10], [15, 2, 6, 7], [24, 3, 6, 6], [6, 3, 8, 7], [5, 19, 5, 6], [25, 19, 7, 6], [0, 12, 36, 4], [16, 7, 4, 20], [2, 23, 32, 4]]);
    b.scatter("roca", 8, ["hierba"], 21, [[12, 8, 12, 10], [0, 12, 36, 4], [16, 7, 4, 20], [2, 23, 32, 4], [5, 19, 5, 6], [25, 19, 7, 6]]);
    b.cofre("brasa_c1", 3, 17, { oro: 40, pocion: 1 });
    b.cofre("brasa_c2", 32, 9, { cartucho: 2, tonico: 1 });
    b.portal(pAlc[0], pAlc[1], "alcalde", 5, 8, "up").portal(pForja[0], pForja[1], "forja", 6, 8, "up").portal(pPos[0], pPos[1], "posada", 7, 8, "up").portal(pCasa[0], pCasa[1], "casa1", 4, 6, "up").portal(pAlm[0], pAlm[1], "almacen", 5, 7, "up");
    b.portal(35, 13, "bosque", 1, 15, "right").portal(35, 14, "bosque", 1, 16, "right");
    b.rect(0, 13, 3, 2, "camino").portal(0, 13, "camino_alba", 52, 11, "left").portal(0, 14, "camino_alba", 52, 12, "left");
    b.npc("guardia_oeste1", 3, 13, SP.guardia, "guardia_oeste", "left", { si: "!f:cap1_fin" }).npc("guardia_oeste2", 3, 14, SP.guardia, "guardia_oeste", "left", { si: "!f:cap1_fin" });
    b.npc("guardia1", 33, 13, SP.guardia, "guardia_puerta", "right", { si: "!f:puerta" }).npc("guardia2", 33, 14, SP.guardia, "guardia_puerta", "right", { si: "!f:puerta" });
    b.npc("guardia_plaza", 23, 13, SP.guardia, "guardia_plaza", "left", { si: "f:garra_vencido" }).npc("minero_plaza", 14, 16, SP.aldeano, "minero_plaza", "up", { si: "f:recolector_vencido", vaga: 1 }).npc("nino2", 19, 18, SP.nino, "nino_juego", "left", { si: "f:gato_devuelto", vaga: 1 }).npc("ysolde_plaza", 24, 14, SP.ysolde, "ysolde_plaza", "left", { si: "f:garra_vencido" }).npc("garra_libre", 28, 17, SP.bandido, "garra_libre", "left", { si: "f:perdono_capitan", vaga: 1 });
    b.npc("aldeano1", 15, 12, SP.aldeano, "aldeano_mina", "right").npc("aldeana1", 21, 16, SP.aldeana, "aldeana_plaza", "left").npc("nino", 11, 22, SP.nino, "nino_gato", "up", { si: "!f:gato_devuelto" }).npc("anciano", 30, 15, SP.anciano, "anciano_eter", "left", { vaga: 1 });
    b.inter(20, 15, "cartel_plaza");
    M.brasa = b.fin("Villa Brasa", { musica: "pueblo", spawn: { x: 17, y: 15, d: "up" } });
  })();
  /* ===== INTERIORES ===== */
  (function () {
    var b = interior("forja", 12, 10, "piedra", 6);
    b.set(9, 2, "hogar").set(3, 3, "yunque").set(1, 2, "estante").set(2, 2, "estante").set(10, 4, "barril").set(10, 5, "barril").rect(3, 5, 6, 1, "mostrador").rect(4, 7, 4, 2, "alfombra");
    b.npc("brann", 5, 4, SP.herrero, "brann", "down"); b.portal(6, 9, "brasa", 26, 8, "down");
    b.cofre("forja_c1", 1, 7, { oro: 25 });
    M.forja = b.fin("Forja de Brann", { musica: "forja", interior: true, spawn: { x: 6, y: 8, d: "up" } });
    b = interior("posada", 14, 10, "madera", 7);
    b.rect(1, 2, 2, 1, "cama").rect(4, 2, 2, 1, "cama").rect(10, 2, 3, 1, "estante").set(12, 4, "barril").set(12, 5, "barril").rect(4, 5, 6, 1, "mostrador").rect(10, 7, 2, 1, "mesa").rect(2, 7, 2, 1, "mesa").rect(5, 7, 4, 2, "alfombra");
    b.npc("posadero", 6, 4, SP.posadero, "posadero", "down").npc("viajero", 11, 8, SP.aldeano, "viajero_posada", "left"); b.portal(7, 9, "brasa", 9, 9, "down");
    M.posada = b.fin("Posada El Fuelle", { musica: "posada", interior: true, spawn: { x: 7, y: 8, d: "up" } });
    b = interior("alcalde", 12, 10, "madera", 5);
    b.rect(1, 2, 3, 1, "estante").rect(8, 2, 3, 1, "estante").rect(4, 3, 4, 1, "mesa").rect(3, 5, 6, 3, "alfombra").set(10, 5, "barril");
    b.npc("orsen", 5, 2, SP.alcalde, "orsen", "down"); b.portal(5, 9, "brasa", 17, 8, "down");
    b.cofre("alcalde_c1", 1, 7, { pocion: 2 });
    M.alcalde = b.fin("Casa del Alcalde", { musica: "casa", interior: true, spawn: { x: 5, y: 8, d: "up" } });
    b = interior("casa1", 10, 8, "madera", 4);
    b.set(1, 2, "cama").set(2, 2, "cama").rect(6, 2, 3, 1, "estante").rect(5, 4, 3, 1, "mesa").rect(3, 5, 4, 2, "alfombra");
    b.npc("madre", 3, 4, SP.madre, "madre_nino", "right"); b.portal(4, 7, "brasa", 7, 23, "down");
    M.casa1 = b.fin("Casa de Mira", { musica: "casa", interior: true, spawn: { x: 4, y: 6, d: "up" } });
    b = interior("almacen", 12, 9, "madera", 5);
    b.rect(1, 2, 4, 1, "estante").rect(7, 2, 4, 1, "estante").rect(3, 4, 6, 1, "mostrador").set(10, 5, "barril").set(10, 6, "barril").set(1, 6, "barril").rect(4, 6, 4, 2, "alfombra");
    b.npc("tendero", 5, 3, SP.tendero, "tendero", "down"); b.portal(5, 8, "brasa", 28, 23, "down");
    M.almacen = b.fin("Almacén de Villa Brasa", { musica: "casa", interior: true, spawn: { x: 5, y: 7, d: "up" } });
  })();
  /* ===== BOSQUE SOMBRÍO 44x32 ===== */
  (function () {
    var b = new B("bosque", 44, 32, "hierba_oscura");
    b.scatter("maleza", 160, ["hierba_oscura"], 31).scatter("flores", 14, ["hierba_oscura"], 33).borde("arbol", 2);
    /* sendero principal: oeste -> claro -> puente -> campamento */
    function cam(pts, ancho) { for (var i = 0; i < pts.length - 1; i++) { var a = pts[i], c = pts[i + 1], x0 = Math.min(a[0], c[0]), x1 = Math.max(a[0], c[0]), y0 = Math.min(a[1], c[1]), y1 = Math.max(a[1], c[1]); b.rect(x0, y0, x1 - x0 + ancho, y1 - y0 + ancho, "camino"); } }
    cam([[2, 15], [12, 15], [12, 12], [18, 12], [18, 15], [24, 15], [24, 17], [30, 17], [30, 10]], 2);
    cam([[12, 15], [12, 24], [8, 24], [8, 27]], 2); /* rama sur: gato */
    cam([[30, 10], [30, 8], [34, 8], [34, 5], [40, 5]], 2); /* hacia el campamento y la mina */
    cam([[18, 12], [18, 6], [8, 6]], 2); /* rama norte: cofre */
    cam([[24, 17], [24, 26], [34, 26]], 2); /* rama sureste */
    b.rect(0, 15, 3, 2, "camino");
    /* claro de Ysolde */
    b.rect(13, 12, 7, 5, "hierba");
    /* río con puente */
    b.rect(21, 2, 2, 28, "agua"); b.rect(21, 14, 2, 4, "puente");
    b.rect(21, 14, 2, 4, "puente");
    /* camino bajo el puente: asegurar que el sendero cruza por x 21-22 en y 15-16 */
    b.rect(20, 15, 4, 2, "camino"); b.rect(21, 15, 2, 2, "puente");
    /* campamento bandido */
    b.rect(28, 3, 12, 9, "camino"); b.rect(27, 6, 1, 4, "camino");
    b.set(31, 5, "tienda").set(36, 4, "tienda").set(31, 9, "tienda").set(38, 9, "tienda").set(34, 7, "fogata").set(30, 4, "barril").set(37, 10, "barril").set(29, 10, "barril");
    /* maleza que bloquee campamentos innecesarios: árboles densos fuera de los senderos */
    b.scatter("arbol", 260, ["hierba_oscura", "maleza", "flores"], 77, [[2, 2, 40, 28]].map(function () { return [0, 0, 0, 0]; }));
    b.scatter("roca", 14, ["hierba_oscura"], 78);
    b.set(39, 5, "camino").set(40, 5, "camino").rect(40, 2, 2, 4, "camino");
    b.set(41, 2, "boca_mina").set(40, 2, "cueva_muro");
    b.cofre("bosque_c1", 9, 6, { pocion: 2, cartucho: 2, tomo_brasas: 1 }).cofre("bosque_c2", 33, 26, { brazalete_hierro: 1, oro: 60 }).cofre("bosque_c3", 17, 29, { tonico: 2 }).cofre("bosque_c4", 36, 11, { cartucho: 3, oro: 30 });
    b.set(8, 28, "gato"); b.inter(8, 28, "gato_chispita");
    /* secretos del bosque: bolsillos rodeados de árboles */
    function bolsillo(x, y, w, h, ex, ey, tile, g, cid, loot) {
      b.rect(x - 1, y - 1, w + 2, h + 2, "arbol").rect(x, y, w, h, "hierba_oscura").set(ex, ey, tile).inter(ex, ey, g);
      b.cofre(cid, x + w - 1, y + h - 1, loot);
    }
    bolsillo(15, 19, 3, 2, 14, 19, "arbusto_raro", "arbusto_raro", "bosque_s1", { esquirla: 1, granada: 3, oro: 80 });
    bolsillo(27, 21, 3, 2, 26, 21, "roca_grande", "roca_grande", "bosque_s2", { esquirla: 1, tomo_cantos: 1 });
    b.set(7, 8, "tronco_hueco").inter(7, 8, "tronco_hueco");
    b.set(11, 13, "flor_neon").inter(11, 13, "flor_1").set(9, 23, "flor_neon").inter(9, 23, "flor_2").set(32, 17, "flor_neon").inter(32, 17, "flor_3");
    b.portal(0, 15, "brasa", 33, 15, "left").portal(0, 16, "brasa", 33, 15, "left");
    b.portal(41, 2, "mina1", 3, 25, "up");
    b.evento(14, 12, 2, 5, "ysolde_emboscada", "!f:ysolde_unida");
    b.npc("ysolde_npc", 18, 14, SP.ysolde, "mudo", "left", { si: "!f:ysolde_unida" }).npc("bandido_y1", 17, 13, SP.bandido, "mudo", "right", { si: "!f:ysolde_unida" }).npc("bandido_y2", 17, 15, SP.bandido, "mudo", "right", { si: "!f:ysolde_unida" });
    b.evento(28, 5, 3, 7, "campamento_entrada", "!f:camp_visto");
    b.npc("garra", 35, 5, SP.capitan, "garra_roja", "down", { si: "!f:garra_vencido" });
    b.npc("bandido_c1", 32, 7, SP.bandido, "bandido_camp", "right", { si: "!f:garra_vencido" }).npc("bandido_c2", 38, 7, SP.bandido, "bandido_camp", "left", { si: "!f:garra_vencido" });
    b.zona(2, 2, 18, 28, "bosque", .07, 8).zona(23, 2, 19, 28, "bosque_hondo", .08, 9);
    M.bosque = b.fin("Bosque Sombrío", { musica: "bosque", spawn: { x: 2, y: 15, d: "right" } });
  })();
  /* ===== MINAS ===== */
  (function () {
    var b = new B("mina1", 36, 28, "cueva_muro");
    function sala(x, y, w, h) { b.rect(x, y, w, h, "cueva"); }
    function pas(x0, y0, x1, y1, a) { a = a || 2; var xa = Math.min(x0, x1), xb = Math.max(x0, x1), ya = Math.min(y0, y1), yb = Math.max(y0, y1); b.rect(xa, ya, xb - xa + a, yb - ya + a, "cueva"); }
    sala(2, 22, 6, 5); pas(4, 22, 4, 17); sala(2, 12, 9, 6); pas(10, 14, 18, 14); sala(18, 10, 8, 8); pas(24, 14, 31, 14); sala(29, 8, 5, 12); pas(29, 18, 29, 24); sala(22, 22, 9, 4); pas(22, 23, 10, 23);
    pas(21, 10, 21, 4); sala(14, 2, 14, 4); sala(2, 2, 7, 5); pas(5, 6, 5, 12);
    b.rect(4, 8, 1, 1, "cueva");
    b.rect(5, 23, 1, 1, "cueva"); b.rect(8, 23, 14, 2, "riel"); b.rect(3, 24, 2, 3, "cueva");
    b.set(3, 25, "cueva"); b.set(3, 26, "esc_arriba");
    b.set(3, 26, "esc_arriba");
    b.rect(14, 14, 4, 1, "riel"); b.set(12, 13, "carro"); b.set(26, 20, "carro");
    b.scatter("cristal", 14, ["cueva_muro"], 91, [[0, 0, 0, 0]]);
    b.set(4, 21, "antorcha").set(12, 12, "antorcha").set(19, 10, "antorcha").set(29, 8, "antorcha");
    b.set(21, 8, "reja").set(22, 8, "reja");
    /* relés */
    b.set(33, 10, "rele_off").set(3, 3, "rele_off").set(31, 24, "rele_off");
    b.inter(33, 10, "rele_1").inter(3, 3, "rele_2").inter(31, 24, "rele_3");
    b.set(20, 3, "esc_abajo");
    b.cofre("mina1_c1", 8, 3, { mineral: 1 }).cofre("mina1_c2", 25, 24, { pocion_g: 1, cartucho: 2 }).cofre("mina1_c3", 33, 18, { anillo_chispa: 1 });
    b.rect(10, 4, 2, 1, "cueva").set(9, 4, "grieta").inter(9, 4, "grieta_m1a").cofre("mina1_s1", 12, 4, { esquirla: 2, granada: 2 });
    b.rect(7, 19, 3, 1, "cueva").set(6, 19, "puerta_oxidada").inter(6, 19, "puerta_oxidada").cofre("mina1_s2", 10, 19, { amuleto_guardian: 1 });
    b.portal(3, 26, "bosque", 41, 3, "down");
    b.portal(20, 3, "mina2", 3, 25, "down");
    b.zona(0, 0, 36, 28, "mina1", .04, 7);
    b.evento(1, 22, 6, 6, "mina_pergamino", "!f:pergamino_dado");
    M.mina1 = b.fin("Mina Vieja (nivel 1)", { musica: "mina", oscuro: 64, spawn: { x: 3, y: 25, d: "up" } });
  })();
  (function () {
    var b = new B("mina2", 36, 28, "cueva_muro");
    function sala(x, y, w, h) { b.rect(x, y, w, h, "cueva"); }
    function pas(x0, y0, x1, y1, a) { a = a || 2; var xa = Math.min(x0, x1), xb = Math.max(x0, x1), ya = Math.min(y0, y1), yb = Math.max(y0, y1); b.rect(xa, ya, xb - xa + a, yb - ya + a, "cueva"); }
    sala(2, 22, 6, 5); pas(4, 14, 4, 22); sala(2, 7, 8, 8); pas(9, 10, 16, 10); sala(15, 6, 8, 9); pas(22, 10, 27, 10); sala(26, 4, 8, 12); pas(30, 15, 30, 21); sala(24, 20, 10, 6); pas(10, 23, 24, 23); sala(10, 19, 7, 8);
    b.rect(10, 23, 14, 1, "riel");
    b.set(3, 26, "esc_arriba").set(3, 25, "cueva");
    b.scatter("cristal", 10, ["cueva_muro"], 71);
    b.set(5, 8, "runa").set(19, 7, "runa").set(31, 5, "runa").set(14, 22, "runa");
    b.set(2, 10, "antorcha").set(16, 6, "antorcha").set(33, 20, "antorcha").set(15, 19, "antorcha");
    b.cofre("mina2_c1", 9, 25, { pocion_g: 2, tonico: 2 }).cofre("mina2_c2", 33, 7, { sal_eter: 1, cartucho: 3 }).cofre("mina2_c3", 22, 6, { oro: 120, tomo_tormenta: 1 }).cofre("mina2_c4", 11, 20, { lente_neon: 1 });
    b.rect(11, 14, 2, 1, "cueva").set(10, 14, "grieta").inter(10, 14, "grieta_m2a").cofre("mina2_s1", 13, 14, { esquirla: 2, pocion_g: 1 });
    b.rect(24, 17, 1, 2, "cueva").set(24, 19, "grieta").inter(24, 19, "grieta_m2b").cofre("mina2_s2", 24, 16, { pistola_gemela: 1 });
    b.set(30, 22, "esc_abajo"); b.set(30, 5, "cueva");
    b.rect(30, 21, 1, 1, "cueva");
    b.portal(30, 22, "mina_jefe", 10, 14, "up");
    b.portal(3, 26, "mina1", 20, 4, "up");
    b.zona(0, 0, 36, 28, "mina2", .04, 7);
    b.evento(28, 14, 5, 2, "aviso_jefe", "!f:aviso_jefe");
    M.mina2 = b.fin("Mina Vieja (nivel 2)", { musica: "mina2", oscuro: 66, spawn: { x: 3, y: 25, d: "up" } });
  })();
  (function () {
    var b = new B("mina_jefe", 20, 16, "cueva_muro");
    b.rect(2, 2, 16, 12, "cueva").rect(9, 14, 2, 1, "cueva");
    b.set(10, 15, "esc_arriba").rect(9, 14, 2, 1, "cueva");
    b.set(10, 15, "esc_arriba");
    b.rect(5, 5, 10, 6, "piedra"); b.set(5, 5, "runa").set(14, 5, "runa").set(5, 10, "runa").set(14, 10, "runa");
    b.set(3, 3, "cristal").set(16, 3, "cristal").set(3, 12, "cristal").set(16, 12, "cristal").set(2, 7, "antorcha").set(17, 7, "antorcha");
    b.portal(10, 15, "mina2", 30, 21, "up");
    b.evento(5, 9, 10, 2, "recolector_inicio", "!f:recolector_vencido");
    b.npc("recolector", 10, 6, null, "recolector", "down", { si: "!f:recolector_vencido", enemigo: "recolector" });
    M.mina_jefe = b.fin("Cámara del Núcleo", { musica: "jefe", oscuro: 230, spawn: { x: 10, y: 14, d: "up" } });
  })();
  /* ===== CAPÍTULO 2: CAMINO DE ALBA 54x24 ===== */
  (function () {
    var b = new B("camino_alba", 54, 24, "hierba");
    b.scatter("flores", 70, ["hierba"], 41).borde("arbol", 2);
    b.rect(0, 11, 54, 2, "camino");
    b.rect(16, 5, 2, 7, "camino").rect(7, 6, 2, 5, "camino").rect(41, 13, 2, 7, "camino").rect(37, 18, 9, 4, "camino");
    b.rect(26, 2, 2, 20, "agua").rect(26, 11, 2, 2, "puente");
    b.rect(14, 3, 9, 5, "adoquin").set(14, 3, "columna").set(22, 3, "columna").set(14, 7, "columna").set(22, 7, "columna");
    b.set(25, 10, "farol").set(28, 10, "farol").set(25, 13, "farol").set(28, 13, "farol");
    b.set(40, 19, "fogata").set(38, 19, "barril").set(44, 19, "barril");
    var libre = [[0, 9, 54, 6], [6, 4, 4, 7], [13, 2, 11, 10], [36, 12, 11, 10], [24, 1, 6, 22]];
    b.scatter("arbol", 170, ["hierba", "flores"], 55, libre).scatter("arbusto", 46, ["hierba", "flores"], 56, libre).scatter("roca", 16, ["hierba"], 57, libre);
    b.cofre("camino_c1", 7, 5, { pocion: 2, cartucho: 2 }).cofre("camino_c2", 19, 4, { oro: 90, tonico: 1, esquirla: 1 }).cofre("camino_c3", 44, 20, { pocion_g: 1, granada: 2 }).cofre("camino_c4", 8, 19, { oro: 60, cartucho: 3 });
    b.portal(53, 11, "brasa", 1, 13, "right").portal(53, 12, "brasa", 1, 14, "right");
    b.portal(0, 11, "alba", 42, 16, "left").portal(0, 12, "alba", 42, 17, "left");
    b.evento(46, 9, 6, 6, "cap2_inicio", "!f:cap2_inicio");
    b.evento(26, 10, 2, 4, "peaje", "!f:peaje_vencido");
    b.npc("guardia_peaje1", 24, 11, SP.guardiaD, "mudo", "right", { si: "!f:peaje_vencido" }).npc("guardia_peaje2", 24, 12, SP.guardiaD, "mudo", "right", { si: "!f:peaje_vencido" });
    b.npc("mercader_camino", 41, 17, SP.tendero, "mercader_camino", "down");
    b.npc("tizon", 18, 6, null, "tizon", "down", { si: "f:q_perro&!f:perro_hallado", enemigo: "perro_caza" });
    b.zona(2, 2, 50, 20, "camino_alba", 0, 10);
    M.camino_alba = b.fin("Camino de Alba", { musica: "bosque", spawn: { x: 50, y: 11, d: "left" } });
  })();
  /* ===== CIUDAD DE ALBA 44x34 ===== */
  (function () {
    var b = new B("alba", 44, 34, "adoquin");
    b.borde("muralla", 2).rect(2, 2, 40, 1, "almena");
    b.rect(3, 4, 7, 5, "hierba").scatter("flores", 14, ["hierba"], 61).rect(37, 3, 5, 4, "hierba").scatter("flores", 8, ["hierba"], 62);
    b.scatter("arbusto", 4, ["hierba"], 63);
    /* castillo */
    b.rect(12, 2, 20, 8, "muralla").rect(12, 2, 20, 1, "almena").set(15, 5, "estandarte").set(28, 5, "estandarte").set(19, 5, "estandarte").set(24, 5, "estandarte");
    b.rect(21, 8, 2, 2, "puerta").rect(21, 10, 2, 6, "alfombra_roja");
    /* corredor de la puerta este */
    b.rect(38, 14, 6, 2, "muralla").rect(38, 18, 6, 2, "muralla").rect(42, 16, 2, 2, "adoquin");
    /* plaza */
    b.set(21, 19, "fuente").set(17, 16, "columna").set(26, 16, "columna").set(17, 22, "columna").set(26, 22, "columna");
    b.set(14, 14, "farol").set(28, 14, "farol").set(14, 24, "farol").set(29, 24, "farol");
    /* edificios */
    var pTab = b.casa(4, 13, 8, 6, 3), pEmp = b.casa(29, 8, 8, 6, 3), pTob = b.casa(4, 24, 6, 5, 2), pKael = b.casa(33, 24, 7, 5, 3);
    b.rect(13, 25, 8, 4, "muralla").set(14, 26, "ventana").set(17, 26, "ventana").set(20, 26, "ventana").set(16, 28, "cartel");
    b.portal(pTab[0], pTab[1], "taberna_alba", 7, 8, "up").portal(pEmp[0], pEmp[1], "emporio_alba", 5, 7, "up").portal(pTob[0], pTob[1], "casa_tobias", 4, 6, "up").portal(pKael[0], pKael[1], "taller_kael", 6, 7, "up");
    /* reja de las cloacas */
    b.set(21, 31, "reja_cloaca").inter(21, 31, "reja_cloaca");
    b.inter(20, 24, "cartel_alba"); b.set(20, 24, "cartel");
    b.cofre("alba_c1", 4, 7, { oro: 70, pocion: 2 }).cofre("alba_c2", 40, 5, { tonico: 2, cartucho: 2 });
    b.portal(43, 16, "camino_alba", 1, 11, "right").portal(43, 17, "camino_alba", 1, 12, "right");
    b.npc("guardia_alba1", 38, 16, SP.guardiaD, "guardia_puerta_alba", "right", { si: "!f:alba_entrada" }).npc("guardia_alba2", 38, 17, SP.guardiaD, "guardia_puerta_alba", "right", { si: "!f:alba_entrada" });
    b.npc("guardia_castillo1", 21, 11, SP.guardiaD, "guardia_castillo", "down", { si: "!f:castillo_abierto" }).npc("guardia_castillo2", 22, 11, SP.guardiaD, "guardia_castillo", "down", { si: "!f:castillo_abierto" });
    b.npc("guardia_ronda", 26, 18, SP.guardiaD, "guardia_ronda", "left", { vaga: 1 }).npc("noble_alba", 24, 20, SP.noble, "noble_alba", "left").npc("cronista", 16, 20, SP.anciano, "cronista_alba", "right").npc("vendedora", 30, 20, SP.aldeana, "vendedora_alba", "down", { vaga: 1 });
    b.npc("pip", 9, 21, SP.nino, "pip", "right");
    b.evento(37, 16, 2, 2, "alba_llegada", "f:alba_entrada&!f:alba_visto");
    M.alba = b.fin("Ciudad de Alba", { musica: "pueblo", spawn: { x: 42, y: 16, d: "left" } });
    /* interiores */
    b = interior("taberna_alba", 14, 10, "madera", 7);
    b.rect(1, 2, 2, 1, "cama").rect(10, 2, 3, 1, "estante").rect(4, 2, 4, 1, "estante").set(12, 4, "barril").set(12, 5, "barril").rect(4, 5, 6, 1, "mostrador").rect(10, 7, 2, 1, "mesa").rect(2, 7, 2, 1, "mesa").rect(5, 7, 3, 2, "alfombra");
    b.npc("tabernera", 6, 4, SP.tabernera, "tabernera_alba", "down").npc("bardo", 3, 8, SP.bardo, "bardo_alba", "right").npc("parroquiano", 11, 8, SP.aldeano, "parroquiano_alba", "left"); b.portal(7, 9, "alba", 7, 19, "down");
    M.taberna_alba = b.fin("Taberna El Alambique", { musica: "posada", interior: true, spawn: { x: 7, y: 8, d: "up" } });
    b = interior("emporio_alba", 12, 9, "madera", 5);
    b.rect(1, 2, 3, 1, "estante").rect(8, 2, 3, 1, "estante").rect(3, 4, 6, 1, "mostrador").rect(3, 6, 6, 2, "alfombra").set(10, 5, "barril");
    b.npc("tendero_alba", 5, 3, SP.tendero, "tendero_alba", "down"); b.portal(5, 8, "alba", 32, 14, "down");
    M.emporio_alba = b.fin("Emporio de Alba", { musica: "casa", interior: true, spawn: { x: 5, y: 7, d: "up" } });
    b = interior("casa_tobias", 10, 8, "madera", 4);
    b.rect(1, 2, 2, 1, "cama").rect(6, 2, 3, 1, "estante").rect(3, 4, 4, 1, "mesa").set(8, 5, "barril").rect(3, 5, 4, 2, "alfombra");
    b.npc("tobias", 4, 3, SP.tobias, "tobias", "down"); b.portal(4, 7, "alba", 6, 29, "down");
    b.cofre("tobias_c1", 1, 6, { pocion: 1, antidoto: 2 });
    M.casa_tobias = b.fin("Casa de Tobías", { musica: "casa", interior: true, spawn: { x: 4, y: 6, d: "up" } });
    b = interior("taller_kael", 12, 9, "piedra", 6);
    b.rect(1, 2, 4, 1, "estante").rect(8, 2, 3, 1, "estante").set(10, 4, "hogar").rect(3, 4, 5, 1, "mesa").set(1, 5, "barril").set(1, 6, "barril").rect(4, 6, 4, 2, "alfombra");
    b.npc("kael", 6, 3, SP.kael, "kael", "down", { si: "!f:kael_unido" }); b.portal(6, 8, "alba", 36, 29, "down");
    b.cofre("taller_c1", 10, 7, { esquirla: 2, tonico: 1 });
    M.taller_kael = b.fin("Taller de Kael", { musica: "forja", interior: true, spawn: { x: 6, y: 7, d: "up" } });
  })();
  /* aplica cambios de tiles por banderas (cofres abiertos, reja, relés) */
  E.Mapas = { M: M, SP: SP, B: B, azar: azar };
  if (typeof module !== "undefined") module.exports = E.Mapas;
})(typeof window !== "undefined" ? window : globalThis);
