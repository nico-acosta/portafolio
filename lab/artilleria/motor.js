/* Motor de Artillería: lógica pura (sin DOM). Se usa en la página y en Node para simular. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.Motor = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  var W = 960, H = 540, GRAV = 520, VMAX = 760, ROCA = H - 22, DT = 1 / 120;

  // ---------- Datos ----------
  var ARMAS = {
    misil:  { id: "misil",  n: "Misil",        dmg: 45,  r: 42,  col: "#00e5ff", inf: true,  desc: "Explosión media, munición infinita." },
    racimo: { id: "racimo", n: "Racimo",       dmg: 22,  r: 26,  col: "#ffe14d", desc: "Se divide en 5 bombas en lo más alto del vuelo." },
    perf:   { id: "perf",   n: "Perforante",   dmg: 70,  r: 36,  col: "#ff8a3d", desc: "Atraviesa hasta 160 px de terreno antes de explotar." },
    tele:   { id: "tele",   n: "Teledirigido", dmg: 52,  r: 36,  col: "#7dffb4", desc: "Corrige su rumbo hacia el jefe después de salir." },
    napalm: { id: "napalm", n: "Napalm",       dmg: 30,  r: 40,  col: "#ff4d4d", desc: "Deja fuego 3 rondas que daña a quien toque." },
    nuke:   { id: "nuke",   n: "Nuclear",      dmg: 170, r: 125, col: "#ff4df0", desc: "Explosión enorme. Una sola vez." }
  };
  var ORDEN_ARMAS = ["misil", "racimo", "perf", "tele", "napalm", "nuke"];
  var MUN_INICIAL = { racimo: 4, perf: 3, tele: 3, napalm: 2, nuke: 0 };
  var TIER = { hp: [1, 1.15, 1.3], dmg: [1, 1.08, 1.15], err: [9, 7, 5.5] };

  var TIENDA = {
    municion: [
      { id: "racimo", n: "Racimo ×3", cant: 3, precio: 80 }, { id: "perf", n: "Perforante ×3", cant: 3, precio: 100 },
      { id: "tele", n: "Teledirigido ×3", cant: 3, precio: 140 }, { id: "napalm", n: "Napalm ×2", cant: 2, precio: 120 },
      { id: "nuke", n: "Nuclear ×1", cant: 1, precio: 450 }
    ],
    mejoras: [
      { id: "blindaje", n: "Blindaje", desc: "+20 de vida por nivel.", precios: [150, 250, 400, 600, 900] },
      { id: "dano", n: "Pólvora", desc: "+8 % de daño por nivel.", precios: [200, 350, 550, 800, 1100] },
      { id: "comb", n: "Combustible", desc: "+40 px de movimiento por turno.", precios: [100, 200, 350] },
      { id: "mira", n: "Mira láser", desc: "La línea de puntería llega más lejos.", precios: [150, 300, 500] },
      { id: "escudo", n: "Escudo", desc: "Absorbe el primer impacto de cada misión.", precios: [400] }
    ]
  };

  var MISIONES = [
    { id: 1, n: "Bruto-7", jefes: [{ t: "tanque", x: 800, tier: 0 }], terreno: "colinas", viento: 20, rec: 190, turnos: 12, hist: "Un tanque colosal avanza hacia tu posición." },
    { id: 2, n: "Torre Omega", jefes: [{ t: "fortaleza", x: 790, tier: 0 }], terreno: "llano", viento: 20, rec: 220, turnos: 9, hist: "Una fortaleza con torretas en cada piso. Derrumba todos los pisos." },
    { id: 3, n: "Gusano de arena", jefes: [{ t: "kraken", x: 740, tier: 0 }], terreno: "colinas", viento: 25, rec: 260, turnos: 12, hist: "Emerge del suelo y se esconde. Golpéalo cuando asome." },
    { id: 4, n: "Bruto-7 furioso", jefes: [{ t: "tanque", x: 800, tier: 1 }], terreno: "mesetas", viento: 40, rec: 350, turnos: 14, hist: "Más blindaje, más puntería. El viento empieza a molestar." },
    { id: 5, n: "Torre Omega II", jefes: [{ t: "fortaleza", x: 790, tier: 1 }], terreno: "colinas", viento: 40, rec: 400, turnos: 10, hist: "Los pisos aguantan más y la azotea lanza morteros." },
    { id: 6, n: "Gusano de arena II", jefes: [{ t: "kraken", x: 740, tier: 1 }], terreno: "mesetas", viento: 45, rec: 450, turnos: 13, hist: "Más rápido y más agresivo." },
    { id: 7, n: "Bruto-7 final", jefes: [{ t: "tanque", x: 820, tier: 2 }], terreno: "colinas", viento: 55, rec: 560, turnos: 17, hist: "La versión blindada. Rompe la torre antes de intentar el casco." },
    { id: 8, n: "Torre Omega III", jefes: [{ t: "fortaleza", x: 800, tier: 2 }], terreno: "llano", viento: 55, rec: 620, turnos: 10, hist: "Muchas torretas, mucha vida." },
    { id: 9, n: "Gusano de arena III", jefes: [{ t: "kraken", x: 740, tier: 2 }], terreno: "mesetas", viento: 60, rec: 690, turnos: 16, hist: "El más peligroso de la arena." },
    { id: 10, n: "Doble amenaza", jefes: [{ t: "tanque", x: 870, tier: 1 }, { t: "kraken", x: 640, tier: 1 }], terreno: "colinas", viento: 50, rec: 1000, turnos: 16, hist: "Un tanque y un gusano a la vez. Usa todo lo que tengas." }
  ];

  // ---------- Utilidades ----------
  function mulberry(a) { return function () { a |= 0; a = (a + 0x6D2B79F5) | 0; var t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function sstep(a, b, x) { var t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }

  // ---------- Terreno ----------
  function Terreno(tipo, rnd, planos) {
    this.s = new Uint8Array(W * H); this.v = 1; this.sucio = { x0: 0, y0: 0, x1: W, y1: H };
    var f1 = rnd() * 6.28, f2 = rnd() * 6.28, f3 = rnd() * 6.28, h = new Float32Array(W), x, y;
    for (x = 0; x < W; x++) {
      if (tipo === "llano") y = 400 + 9 * Math.sin(x / 70 + f1) + 5 * Math.sin(x / 23 + f2);
      else if (tipo === "mesetas") y = 392 - 46 * sstep(-.3, .3, Math.sin(x / 140 + f1)) + 12 * Math.sin(x / 41 + f2);
      else y = 392 + 34 * Math.sin(x / 105 + f1) + 20 * Math.sin(x / 43 + f2) + 8 * Math.sin(x / 19 + f3);
      h[x] = y;
    }
    for (var k = 0; k < planos.length; k++) {
      var p = planos[k], nivel = 0, n = 0; for (x = Math.max(0, p.x - 12); x < Math.min(W, p.x + 12); x++) { nivel += h[x]; n++; } nivel = n ? nivel / n : 400; if (k === 0) nivel = 404;
      for (x = Math.max(0, p.x - p.w - 70); x < Math.min(W, p.x + p.w + 70); x++) { var d = Math.abs(x - p.x), t = d <= p.w ? 1 : 1 - sstep(p.w, p.w + 70, d); h[x] = h[x] * (1 - t) + nivel * t; }
    }
    for (x = 0; x < W; x++) for (y = Math.max(40, Math.floor(h[x])); y < H; y++) this.s[y * W + x] = 1;
  }
  Terreno.prototype.sol = function (x, y) { x = Math.floor(x); y = Math.floor(y); if (x < 0 || x >= W || y < 0) return false; if (y >= H) return true; return this.s[y * W + x] === 1; };
  Terreno.prototype.sup = function (x, desde) { x = clamp(Math.floor(x), 0, W - 1); for (var y = Math.max(0, Math.floor(desde || 0)); y < H; y++) if (this.s[y * W + x]) return y; return H; };
  Terreno.prototype.cavar = function (cx, cy, r) {
    var x0 = Math.max(0, Math.floor(cx - r)), x1 = Math.min(W - 1, Math.ceil(cx + r)), y0 = Math.max(0, Math.floor(cy - r)), y1 = Math.min(ROCA - 1, Math.ceil(cy + r)), r2 = r * r, n = 0;
    for (var y = y0; y <= y1; y++) for (var x = x0; x <= x1; x++) { var dx = x - cx, dy = y - cy; if (dx * dx + dy * dy <= r2 && this.s[y * W + x]) { this.s[y * W + x] = 0; n++; } }
    if (n) { this.v++; var d = this.sucio; d.x0 = Math.min(d.x0, x0); d.y0 = Math.min(d.y0, y0); d.x1 = Math.max(d.x1, x1); d.y1 = Math.max(d.y1, y1); }
    return n;
  };

  // ---------- Jefes ----------
  function mkParte(id, dx, dy, r, hp, extra) { var p = { id: id, dx: dx, dy: dy, r: r, hp: hp, max: hp, muerto: false }; if (extra) for (var k in extra) p[k] = extra[k]; return p; }
  function crearJefe(def, G) {
    var tipo = def.t, tier = def.tier, hm = TIER.hp[tier], b = { tipo: tipo, tier: tier, x: def.x, y: 0, vivo: true, err: TIER.err[tier] * 1.7, dm: TIER.dmg[tier], turnos: 0, partes: [], oculto: false, fase2: false };
    b.y = G.ter.sup(b.x, 0);
    if (tipo === "tanque") {
      b.partes = [mkParte("orugas", 0, -16, 40, 160 * hm), mkParte("casco", 0, -50, 34, 330 * hm, { vital: true }), mkParte("torre", -4, -82, 26, 200 * hm), mkParte("canon", -52, -86, 16, 110 * hm)];
    } else if (tipo === "fortaleza") {
      b.partes = [mkParte("piso0", 0, 0, 40, 150 * hm, { piso: 0, vital: true }), mkParte("piso1", 0, 0, 40, 150 * hm, { piso: 1, vital: true }), mkParte("piso2", 0, 0, 40, 150 * hm, { piso: 2, vital: true }), mkParte("piso3", 0, 0, 40, 150 * hm, { piso: 3, vital: true }), mkParte("azotea", 0, 0, 24, 90 * hm)];
    } else {
      b.partes = [mkParte("cuello", 0, -55, 26, 180 * hm), mkParte("cabeza", 0, -112, 30, 280 * hm, { vital: true }), mkParte("tentI", -62, -40, 20, 100 * hm), mkParte("tentD", 62, -40, 20, 100 * hm)];
    }
    return b;
  }
  function parte(b, id) { for (var i = 0; i < b.partes.length; i++) if (b.partes[i].id === id) return b.partes[i]; return null; }
  function vive(b, id) { var p = parte(b, id); return p && !p.muerto; }
  function posPartes(b) {
    var out = [], i, p;
    if (b.oculto || !b.vivo) return out;
    if (b.tipo === "fortaleza") {
      var rango = 0;
      for (i = 0; i < b.partes.length; i++) { p = b.partes[i]; if (p.piso === undefined) continue; if (!p.muerto) { p.dx = 0; p.dy = -(26 + 52 * rango); rango++; } }
      var az = parte(b, "azotea"); if (!az.muerto) { az.dx = 0; az.dy = -(52 * rango + 14); }
    }
    for (i = 0; i < b.partes.length; i++) { p = b.partes[i]; if (!p.muerto) out.push({ b: b, p: p, x: b.x + p.dx, y: b.y + p.dy, r: p.r }); }
    return out;
  }
  function armadura(b, p) {
    if (b.tipo === "tanque" && p.id === "casco" && vive(b, "torre")) return .35;
    if (b.tipo === "kraken" && p.id === "cuello") return .6;
    return 1;
  }
  function jefeMuerto(b) {
    if (b.tipo === "tanque") return parte(b, "casco").muerto;
    if (b.tipo === "kraken") return parte(b, "cabeza").muerto;
    for (var i = 0; i < b.partes.length; i++) if (b.partes[i].piso !== undefined && !b.partes[i].muerto) return false; return true;
  }
  function vidaRel(b) { var t = 0, m = 0; for (var i = 0; i < b.partes.length; i++) { var p = b.partes[i]; if (b.tipo === "fortaleza" && p.piso === undefined) continue; if (b.tipo === "tanque" && p.id !== "casco" && p.id !== "torre") continue; if (b.tipo === "kraken" && p.id !== "cabeza" && p.id !== "cuello") continue; t += Math.max(0, p.hp); m += p.max; } return m ? t / m : 0; }

  // ---------- Juego ----------
  function nuevo(misionId, guardado, semilla) {
    var M = MISIONES[misionId - 1], sv = guardado || {}, mej = sv.mejoras || {}, rnd = mulberry(semilla == null ? (Date.now() & 0xffffff) : semilla);
    var G = { rnd: rnd, mision: M, ev: [], pr: [], fuego: [], cola: [], fase: "jugador", turno: 1, t: 0, timer: 25, tiempoTurno: 25, espera: 0, res: null, dano: 0, stats: { dano: 0, tiros: 0 }, bosses: [], wmax: M.viento, viento: 0 };
    var planos = [{ x: 130, w: 50 }]; M.jefes.forEach(function (j) { planos.push({ x: j.x, w: j.t === "fortaleza" ? 70 : 60 }); });
    G.ter = new Terreno(M.terreno, rnd, planos);
    var hpMax = 120 + 20 * (mej.blindaje || 0);
    G.j = { x: 130, y: G.ter.sup(130, 0), hp: hpMax, max: hpMax, fuel: 120 + 40 * (mej.comb || 0), fuelMax: 120 + 40 * (mej.comb || 0), escudo: (mej.escudo || 0) > 0, vivo: true, dir: 1 };
    G.mult = 1 + .08 * (mej.dano || 0); G.mira = mej.mira || 0;
    G.mun = {}; ORDEN_ARMAS.forEach(function (a) { G.mun[a] = a === "misil" ? Infinity : (sv.municion && sv.municion[a] != null ? sv.municion[a] : MUN_INICIAL[a] || 0); });
    M.jefes.forEach(function (j) { G.bosses.push(crearJefe(j, G)); });
    cambiaViento(G, true); return G;
  }
  function gauss(G) { return (G.rnd() + G.rnd() + G.rnd() + G.rnd() - 2) * 1.2; }
  function cambiaViento(G, ini) { var v = ini ? (G.rnd() * 2 - 1) * G.wmax : G.viento + (G.rnd() * 2 - 1) * G.wmax * .6; G.viento = clamp(v, -G.wmax, G.wmax); }
  function ev(G, o) { G.ev.push(o); }

  // Simulación balística sin efectos (para puntería de jefes y del bot)
  function simular(G, x0, y0, vx, vy, o) {
    o = o || {}; var x = x0, y = y0, i, n = o.pasos || 1400, pj = G.j, partes = o.partes ? G.bosses.reduce(function (a, b) { return a.concat(posPartes(b)); }, []) : null, k;
    for (i = 0; i < n; i++) {
      vx += G.viento * DT; vy += GRAV * DT; x += vx * DT; y += vy * DT;
      if (x < -80 || x > W + 80) return { x: x, y: y, tipo: "fuera" };
      if (y >= H) return { x: x, y: H, tipo: "suelo" };
      if (i > 6) {
        if (partes) for (k = 0; k < partes.length; k++) { var q = partes[k], dx = x - q.x, dy = y - q.y; if (dx * dx + dy * dy <= q.r * q.r) return { x: x, y: y, tipo: "parte", q: q }; }
        if (o.jugador && pj.vivo) { var ddx = x - pj.x, ddy = y - (pj.y - 14); if (ddx * ddx + ddy * ddy <= 18 * 18) return { x: x, y: y, tipo: "jugador" }; }
        if (G.ter.sol(x, y)) return { x: x, y: y, tipo: "terreno" };
      }
    }
    return { x: x, y: y, tipo: "tiempo" };
  }
  function resolverTiro(G, ox, oy, tx, ty, signo, vs, err) {
    var best = null, v, a;
    for (var iv = 0; iv < vs.length; iv++) for (a = 20; a <= 80; a += 2) {
      v = vs[iv]; var vx = signo * Math.cos(a * Math.PI / 180) * v, vy = -Math.sin(a * Math.PI / 180) * v, r = simular(G, ox, oy, vx, vy, { jugador: true }), d = Math.hypot(r.x - tx, r.y - ty);
      if (!best || d < best.d) best = { d: d, a: a, v: v, signo: signo };
    }
    var ang = (best.a + gauss(G) * err) * Math.PI / 180, vel = best.v * (1 + gauss(G) * .012);
    return { vx: best.signo * Math.cos(ang) * vel, vy: -Math.sin(ang) * vel, d: best.d };
  }

  // ---------- Proyectiles y explosiones ----------
  function lanzar(G, arma, x, y, vx, vy, dueno, dmg, r, extra) {
    var p = { arma: arma, x: x, y: y, vx: vx, vy: vy, dueno: dueno, dmg: dmg, r: r, t: 0, dentro: 0, ult: null, vivo: true };
    if (extra) for (var k in extra) p[k] = extra[k]; G.pr.push(p); return p;
  }
  function disparar(G, arma, ang, pot) {
    if (G.fase !== "jugador" || !G.j.vivo) return false;
    var A = ARMAS[arma]; if (!A || (!A.inf && G.mun[arma] <= 0)) return false;
    if (!A.inf) G.mun[arma]--; G.stats.tiros++;
    var v = clamp(pot, .08, 1) * VMAX, vx = Math.cos(ang) * v, vy = -Math.sin(ang) * v, ox = G.j.x + Math.cos(ang) * 22, oy = G.j.y - 20 - Math.sin(ang) * 22;
    lanzar(G, arma, ox, oy, vx, vy, "j", A.dmg * G.mult, A.r, arma === "tele" ? { vel: 430 } : null);
    ev(G, { k: "disparo", x: ox, y: oy, arma: arma, b: false, ang: ang }); G.fase = "vuelo"; G.siguiente = "jefe"; G.espera = 0; return true;
  }
  function daniarJugador(G, v, x, y) {
    var j = G.j; if (!j.vivo || v < .5) return;
    if (j.escudo) { j.escudo = false; ev(G, { k: "escudo", x: j.x, y: j.y - 20 }); return; }
    j.hp -= v; G.dano += v; ev(G, { k: "dmgJ", x: j.x, y: j.y - 40, v: v });
    if (j.hp <= 0) { j.hp = 0; j.vivo = false; ev(G, { k: "muereJ", x: j.x, y: j.y - 14 }); }
  }
  function explotar(G, x, y, r, dmg, dueno, arma) {
    var big = r >= 60; G.ter.cavar(x, y, arma === "nuke" ? r * .9 : r * .85);
    ev(G, { k: "boom", x: x, y: y, r: r, dueno: dueno, big: big, arma: arma });
    var j = G.j, d = Math.hypot(j.x - x, (j.y - 14) - y) - 18;
    if (j.vivo && d < r) daniarJugador(G, dmg * (1 - .65 * Math.max(0, d) / r) * (dueno === "j" ? .5 : 1), x, y);
    if (dueno !== "j") return;
    for (var bi = 0; bi < G.bosses.length; bi++) {
      var b = G.bosses[bi], ps = posPartes(b);
      for (var i = 0; i < ps.length; i++) {
        var q = ps[i], dd = Math.hypot(q.x - x, q.y - y) - q.r;
        if (dd < r) {
          var v = dmg * (1 - .65 * Math.max(0, dd) / r) * armadura(b, q.p); q.p.hp -= v; G.stats.dano += v; ev(G, { k: "dmgB", x: q.x, y: q.y, v: v, parte: q.p.id });
          if (q.p.hp <= 0 && !q.p.muerto) { q.p.muerto = true; ev(G, { k: "parte", x: q.x, y: q.y, id: q.p.id, tipo: b.tipo, r: q.r }); }
        }
      }
      if (b.vivo && jefeMuerto(b)) { b.vivo = false; b.partes.forEach(function (p) { p.muerto = true; }); ev(G, { k: "jefeMuere", x: b.x, y: b.y - 60, tipo: b.tipo }); }
    }
  }
  function detona(G, p) {
    p.vivo = false;
    if (p.arma === "napalm") { explotar(G, p.x, p.y, p.r, p.dmg, "j", "napalm"); G.fuego.push({ x: p.x, y: p.y, r: 52, rondas: 3, dmg: 18 * G.mult }); ev(G, { k: "fuego", x: p.x, y: p.y }); }
    else explotar(G, p.x, p.y, p.r, p.dmg, p.dueno, p.arma);
  }
  function moverProy(G, p, dt) {
    var pasos = Math.max(1, Math.ceil(dt / DT)), sub = dt / pasos;
    for (var s = 0; s < pasos && p.vivo; s++) {
      p.t += sub;
      if (p.arma === "tele" && p.t > .3) {
        var objetivo = null, mejor = 1e9; G.bosses.forEach(function (b) { posPartes(b).forEach(function (q) { var d = Math.hypot(q.x - p.x, q.y - p.y); if (d < mejor) { mejor = d; objetivo = q; } }); });
        if (objetivo) { var ang = Math.atan2(p.vy, p.vx), obj = Math.atan2(objetivo.y - p.y, objetivo.x - p.x), da = obj - ang; while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI; ang += clamp(da, -3.2 * sub, 3.2 * sub); p.vx = Math.cos(ang) * p.vel; p.vy = Math.sin(ang) * p.vel; }
        else { p.vx += G.viento * sub; p.vy += GRAV * sub; }
        if (p.t > 5) { detona(G, p); return; }
      } else if (p.arma === "tele") { p.vx += G.viento * sub; p.vy += GRAV * sub; }
      else { p.vx += G.viento * sub; p.vy += GRAV * sub; }
      p.ult = { x: p.x, y: p.y }; p.x += p.vx * sub; p.y += p.vy * sub;
      if (p.arma === "racimo" && !p.hijo && p.vy >= 0 && p.t > .15) {
        p.vivo = false; [-90, -45, 0, 45, 90].forEach(function (o) { lanzar(G, "racimo", p.x, p.y, p.vx * .6 + o, p.vy * .3 - 20, p.dueno, p.dmg, p.r, { hijo: true }); }); ev(G, { k: "racimo", x: p.x, y: p.y }); return;
      }
      if (p.x < -80 || p.x > W + 80) { p.vivo = false; return; }
      if (p.y >= H) { detona(G, p); return; }
      if (p.t < .05) continue;
      if (p.dueno === "j") {
        var ps = []; G.bosses.forEach(function (b) { ps = ps.concat(posPartes(b)); });
        for (var i = 0; i < ps.length; i++) { var dx = p.x - ps[i].x, dy = p.y - ps[i].y; if (dx * dx + dy * dy <= ps[i].r * ps[i].r) { detona(G, p); return; } }
      } else {
        var j = G.j, ddx = p.x - j.x, ddy = p.y - (j.y - 14); if (j.vivo && ddx * ddx + ddy * ddy <= 18 * 18) { detona(G, p); return; }
      }
      if (G.ter.sol(p.x, p.y)) {
        if (p.arma === "perf") { p.dentro += Math.hypot(p.vx, p.vy) * sub; G.ter.cavar(p.x, p.y, 9); if (p.dentro >= 160 || p.y >= ROCA) { detona(G, p); return; } }
        else { detona(G, p); return; }
      }
    }
  }

  // ---------- Movimiento del jugador y gravedad ----------
  function mover(G, dir, dt) {
    var j = G.j; if (G.fase !== "jugador" || !j.vivo || j.fuel <= 0 || !dir) return; j.dir = dir;
    var dx = dir * 70 * dt, nx = clamp(j.x + dx, 24, W - 24), ny = G.ter.sup(nx, j.y - 7);
    if (ny - j.y < -7) return; // pendiente demasiado empinada
    j.fuel -= Math.abs(nx - j.x); j.x = nx; if (ny < j.y) j.y = ny;
  }
  function gravedad(G, dt) {
    var j = G.j; if (j.vivo && !G.ter.sol(j.x, j.y + 1)) { j.y += 260 * dt; if (j.y > H) j.y = H; }
    G.bosses.forEach(function (b) { if (b.tipo === "kraken" || !b.vivo) return; if (!G.ter.sol(b.x, b.y + 1) && !G.ter.sol(b.x - 26, b.y + 1) && !G.ter.sol(b.x + 26, b.y + 1)) b.y = Math.min(H, b.y + 150 * dt); });
  }

  // ---------- Turnos de los jefes ----------
  function disparoJefe(G, b, ox, oy, arma, r, dmg, vs, err, objetivo) {
    var j = G.j, tx = objetivo ? objetivo.x : j.x, ty = objetivo ? objetivo.y : j.y - 14, signo = tx < ox ? -1 : 1, t = resolverTiro(G, ox, oy, tx, ty, signo, vs, err);
    lanzar(G, arma, ox, oy, t.vx, t.vy, "b", dmg * b.dm, r, null); ev(G, { k: "disparo", x: ox, y: oy, arma: arma, b: true, ang: Math.atan2(-t.vy, Math.abs(t.vx)) });
  }
  function moverJefe(G, b, dir, px) {
    var nx = clamp(b.x + dir * px, 40, W - 40), ny = G.ter.sup(nx, b.y - 20); if (Math.abs(ny - b.y) > 38) return;
    b.x = nx; b.y = ny; ev(G, { k: "mueveJefe", x: b.x, y: b.y });
  }
  function turnoTanque(G, b) {
    var a = [], j = G.j, signo = j.x < b.x ? -1 : 1, canon = vive(b, "canon"), torre = vive(b, "torre");
    if (!b.fase2 && vidaRel(b) < .5) { b.fase2 = true; ev(G, { k: "furia", x: b.x, y: b.y - 60 }); }
    if (vive(b, "orugas") && Math.abs(j.x - b.x) > 300) a.push({ e: .3, f: function () { moverJefe(G, b, signo, 38); } });
    var obus = b.fase2 ? 2 : 1;
    if (canon) for (var i = 0; i < obus; i++) (function (i) { a.push({ e: .55, sync: true, f: function () { var p = posPartes(b).filter(function (q) { return q.p.id === "canon"; })[0]; if (p) disparoJefe(G, b, p.x - 12 * (signo < 0 ? 1 : -1), p.y, "obus", 44, 30, [380, 480, 580, 680], b.err * (i ? 1.8 : 1)); } }); })(i);
    if (torre) for (var k = 0; k < 3; k++) a.push({ e: .16, sync: false, f: function () { var p = posPartes(b).filter(function (q) { return q.p.id === "torre"; })[0]; if (p) disparoJefe(G, b, p.x, p.y - 12, "bala", 14, 6, [420, 520], b.err * 2.2); } });
    if (!canon && !torre && Math.abs(j.x - b.x) < 140) a.push({ e: .5, sync: true, f: function () { explotar(G, j.x, j.y - 10, 40, 20 * b.dm, "b", "embestida"); } });
    b.err = Math.max(2.5, b.err * .8); return a;
  }
  function turnoFortaleza(G, b) {
    var a = [], pisos = b.partes.filter(function (p) { return p.piso !== undefined && !p.muerto; }), az = parte(b, "azotea");
    pisos.slice(0, 3).forEach(function (pi, idx) { a.push({ e: idx ? .4 : .5, sync: true, f: function () { var q = posPartes(b).filter(function (z) { return z.p === pi; })[0]; if (q) disparoJefe(G, b, q.x - 30, q.y, "obus", 30, 7, [360, 450, 540, 620], b.err * 1.3); } }); });
    if (!az.muerto && G.turno % 3 === 0) a.push({ e: .6, sync: true, f: function () { var q = posPartes(b).filter(function (z) { return z.p === az; })[0]; if (q) disparoJefe(G, b, q.x - 10, q.y - 8, "mortero", 62, 20, [420, 520, 620, 700], b.err); } });
    b.err = Math.max(3, b.err * .82); return a;
  }
  function turnoKraken(G, b) {
    var a = [], j = G.j; b.turnos++;
    if (b.turnos % 4 === 0 && !b.oculto) { a.push({ e: .2, f: function () { b.oculto = true; ev(G, { k: "sumerge", x: b.x, y: b.y }); } }); return a; }
    if (!b.oculto) a.push({ e: .2, f: function () { b.oculto = true; ev(G, { k: "sumerge", x: b.x, y: b.y }); } });
    var nx = 0; a.push({ e: .5, f: function () { do { nx = W * .5 + G.rnd() * (W * .5 - 80); } while (Math.abs(nx - b.x) < 110); ev(G, { k: "aviso", x: nx, y: G.ter.sup(nx, 0), tipo: "emerge" }); } });
    a.push({ e: 1, f: function () { b.x = nx; b.y = G.ter.sup(nx, 0); G.ter.cavar(nx, b.y + 6, 34); b.y = Math.min(G.ter.sup(nx, 0), ROCA); b.oculto = false; ev(G, { k: "emerge", x: b.x, y: b.y }); explotar(G, b.x, b.y, 42, 6 * b.dm, "b", "emerge"); } });
    var tent = vive(b, "tentI") || vive(b, "tentD");
    if (tent && Math.abs(j.x - b.x) < 520) { var gx = 0; a.push({ e: .5, f: function () { gx = j.x; ev(G, { k: "aviso", x: gx, y: G.ter.sup(gx, 0), tipo: "golpe" }); } }); a.push({ e: .8, sync: true, f: function () { var yy = G.ter.sup(gx, 0); ev(G, { k: "golpe", x: gx, y: yy }); explotar(G, gx, yy + 4, 46, 11 * b.dm, "b", "golpe"); } }); }
    if (vive(b, "cabeza")) a.push({ e: .5, sync: true, f: function () { var q = posPartes(b).filter(function (z) { return z.p.id === "cabeza"; })[0]; if (q) disparoJefe(G, b, q.x - 10, q.y - 8, "escupo", 30, 12, [380, 480, 580, 680], b.err * 1.1); } });
    b.err = Math.max(3, b.err * .82); return a;
  }
  function empiezaTurnoJefe(G) {
    G.fase = "jefe"; G.cola = []; G.espera = 0.35;
    G.bosses.forEach(function (b) { if (!b.vivo) return; var acts = b.tipo === "tanque" ? turnoTanque(G, b) : b.tipo === "fortaleza" ? turnoFortaleza(G, b) : turnoKraken(G, b); G.cola = G.cola.concat(acts); });
  }
  function empiezaTurnoJugador(G) {
    G.turno++; G.fase = "jugador"; G.timer = G.tiempoTurno; G.j.fuel = G.j.fuelMax; cambiaViento(G, false);
    for (var i = G.fuego.length - 1; i >= 0; i--) {
      var f = G.fuego[i];
      G.bosses.forEach(function (b) { posPartes(b).forEach(function (q) { if (Math.hypot(q.x - f.x, q.y - f.y) < f.r + q.r) { q.p.hp -= f.dmg * armadura(b, q.p); G.stats.dano += f.dmg; ev(G, { k: "dmgB", x: q.x, y: q.y, v: f.dmg, parte: q.p.id }); if (q.p.hp <= 0 && !q.p.muerto) { q.p.muerto = true; ev(G, { k: "parte", x: q.x, y: q.y, id: q.p.id, tipo: b.tipo, r: q.r }); } } }); if (b.vivo && jefeMuerto(b)) { b.vivo = false; b.partes.forEach(function (p) { p.muerto = true; }); ev(G, { k: "jefeMuere", x: b.x, y: b.y - 60, tipo: b.tipo }); } });
      if (--f.rondas <= 0) G.fuego.splice(i, 1);
    }
    ev(G, { k: "turno", n: G.turno });
  }
  function pasarTurno(G) { if (G.fase === "jugador") { G.fase = "vuelo"; G.siguiente = "jefe"; G.espera = .2; ev(G, { k: "salta" }); } }
  function termina(G, ok) {
    G.fase = "fin"; var M = G.mision, obj1 = ok && G.turno <= M.turnos, obj2 = ok && G.dano <= 0.01;
    G.res = { ok: ok, turnos: G.turno, obj: [obj1, obj2], dano: G.dano, danoJefe: G.stats.dano, rec: M.rec };
  }

  function paso(G, dt) {
    if (G.fase === "fin") return; dt = Math.min(dt, .05); G.t += dt; gravedad(G, dt);
    if (G.fase === "jugador") { G.timer -= dt; if (G.timer <= 0) { pasarTurno(G); } return; }
    var i; for (i = 0; i < G.pr.length; i++) moverProy(G, G.pr[i], dt); G.pr = G.pr.filter(function (p) { return p.vivo; });
    if (G.bosses.every(function (b) { return !b.vivo; })) { if (!G.pr.length) { G.espera -= dt; if (G.espera <= -1) termina(G, true); } else G.espera = 0; return; }
    if (!G.j.vivo) { if (!G.pr.length) { G.espera -= dt; if (G.espera <= -1) termina(G, false); } return; }
    if (G.fase === "vuelo") { if (G.pr.length) { G.espera = 0; return; } G.espera -= dt; if (G.espera > -.7) return; if (G.siguiente === "jefe") empiezaTurnoJefe(G); else empiezaTurnoJugador(G); return; }
    if (G.fase === "jefe") {
      if (G.bloq && G.pr.length) return; G.bloq = false; G.espera -= dt; if (G.espera > 0) return;
      if (!G.cola.length) { if (G.pr.length) return; G.fase = "vuelo"; G.siguiente = "jugador"; G.espera = .1; return; }
      var a = G.cola.shift(); G.espera = G.cola.length ? G.cola[0].e : .2; a.f();
      if (a.sync) { G.bloq = true; G.espera = Math.max(G.espera, .2); }
    }
  }

  // ---------- Tienda y guardado ----------
  function guardadoNuevo() { return { monedas: 0, mejoras: {}, municion: JSON.parse(JSON.stringify(MUN_INICIAL)), misiones: {}, sonido: true, vibra: true }; }
  function comprarMun(sv, id) { var it = TIENDA.municion.filter(function (m) { return m.id === id; })[0]; if (!it || sv.monedas < it.precio) return false; sv.monedas -= it.precio; sv.municion[id] = (sv.municion[id] || 0) + it.cant; return true; }
  function comprarMejora(sv, id) { var it = TIENDA.mejoras.filter(function (m) { return m.id === id; })[0]; if (!it) return false; var lv = sv.mejoras[id] || 0; if (lv >= it.precios.length || sv.monedas < it.precios[lv]) return false; sv.monedas -= it.precios[lv]; sv.mejoras[id] = lv + 1; return true; }
  function premio(sv, G) {
    var M = G.mision, r = G.res, prev = sv.misiones[M.id] || { ok: false, obj: [false, false] }, total = 0;
    if (r.ok) { total = prev.ok ? Math.round(M.rec * .35) : M.rec; r.obj.forEach(function (o, i) { if (o && !prev.obj[i]) total += 60; }); sv.misiones[M.id] = { ok: true, obj: [prev.obj[0] || r.obj[0], prev.obj[1] || r.obj[1]] }; if (!prev.ok) { var bono = ["racimo", "perf", "tele"][M.id % 3]; sv.municion[bono] = (sv.municion[bono] || 0) + 2; r.bono = bono; } }
    else { var rel = 0; G.bosses.forEach(function (b) { rel += 1 - vidaRel(b); }); total = Math.round(M.rec * .3 * rel / G.bosses.length); }
    sv.monedas += total; return total;
  }

  return { W: W, H: H, GRAV: GRAV, VMAX: VMAX, ARMAS: ARMAS, ORDEN_ARMAS: ORDEN_ARMAS, TIENDA: TIENDA, MISIONES: MISIONES, TIER: TIER, nuevo: nuevo, paso: paso, disparar: disparar, mover: mover, pasarTurno: pasarTurno, simular: simular, posPartes: posPartes, vive: vive, parte: parte, vidaRel: vidaRel, guardadoNuevo: guardadoNuevo, comprarMun: comprarMun, comprarMejora: comprarMejora, premio: premio, detalle: { mulberry: mulberry } };
});
