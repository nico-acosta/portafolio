/* Firewall: motor del juego (sin DOM; funciona en navegador y en Node). */
(function (raiz, fabrica) {
  if (typeof module === "object" && module.exports) module.exports = fabrica();
  else raiz.Fw = fabrica();
})(this, function () {
  "use strict";
  var W = 360, H = 640, LINE = 590, PADY = 616;
  var PADX = [36, 108, 180, 252, 324];
  var MINY = 300, MAXY = 570;
  var DT = 1 / 60;
  var TUNE = { r0: 0.95, rk: 0.0105, hp1: 0.0055, hp2: 0.00001, coin: 1.3, jefe0: 210, jefeCada: 125, jhp: [750, 1050], dm: 0.002 };

  function mulberry(a) {
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      var t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }

  /* ---------- Datos ---------- */
  var ARMAS = {
    pistola: { n: "Pistola", pr: 0, dmg: 11, rate: 3.2, vel: 560, rango: 340, r: 3, col: "#ffe14d", d: "Disparo preciso con munición infinita." },
    metra: { n: "Metralleta", pr: 160, dmg: 5.5, rate: 11, vel: 620, rango: 300, spread: 0.09, r: 2.5, col: "#ffd24d", d: "Ráfagas rápidas. Débil contra armadura." },
    escopeta: { n: "Escopeta", pr: 260, dmg: 6.5, rate: 1.3, pellets: 7, spread: 0.6, vel: 520, rango: 200, r: 2.5, col: "#ff9a4d", d: "Siete perdigones a corta distancia." },
    riel: { n: "Rifle de riel", pr: 480, dmg: 60, rate: 0.95, vel: 1300, rango: 640, pierce: 99, r: 3, col: "#7df9ff", bloq: 300, d: "Atraviesa a todos los virus en línea." },
    bazuca: { n: "Bazuca", pr: 760, dmg: 60, rate: 0.75, vel: 380, rango: 500, aoe: 62, r: 5, col: "#ff6a3d", bloq: 550, d: "Cohete con explosión en área." },
    llamas: { n: "Lanzallamas", pr: 560, dmg: 2.8, rate: 20, vel: 300, rango: 115, spread: 0.3, pierce: 99, burn: 1, r: 7, col: "#ff7a2d", bloq: 400, d: "Cono de fuego que quema a los virus." }
  };
  var ORDEN_ARMAS = ["pistola", "metra", "escopeta", "riel", "bazuca", "llamas"];
  var TORRETAS = {
    auto: { n: "Torreta automática", pr: 130, dmg: 9, rate: 2, vel: 540, rango: 290, col: "#00e5ff", d: "Dispara al virus más cercano a la línea." },
    metra: { n: "Torreta metralleta", pr: 300, dmg: 4.2, rate: 9, spread: 0.12, vel: 600, rango: 260, col: "#ffd24d", d: "Ráfaga continua de balas ligeras." },
    hell: { n: "Hellfire", pr: 560, dmg: 46, rate: 0.55, aoe: 46, rango: 540, col: "#ff6a3d", bloq: 400, d: "Misiles guiados con explosión en área." },
    tesla: { n: "Torreta Tesla", pr: 420, dmg: 17, rate: 1.15, rango: 210, cadena: 3, salto: 120, col: "#b58cff", bloq: 350, d: "Rayo que salta entre varios virus." },
    cryo: { n: "Emisor criogénico", pr: 240, dmg: 0, rate: 0, rango: 175, col: "#7dffb4", d: "Ralentiza a los virus cercanos." }
  };
  var ORDEN_TORRES = ["auto", "metra", "hell", "tesla", "cryo"];

  var ENEM = {
    bit: { n: "Bit", hp: 13, sp: 62, r: 8, dmg: 3, coin: 2, cost: 1, desde: 0, w: 1 },
    spam: { n: "Spam", hp: 6, sp: 88, r: 5, dmg: 1.5, coin: 1, cost: 0.4, desde: 12, w: 0.9 },
    gusano: { n: "Gusano", hp: 26, sp: 52, r: 8, dmg: 4, coin: 3, cost: 1.6, desde: 28, w: 0.8 },
    troyano: { n: "Troyano", hp: 95, sp: 26, r: 14, dmg: 12, coin: 10, cost: 4, desde: 50, w: 0.7 },
    fantasma: { n: "Glitch", hp: 32, sp: 48, r: 9, dmg: 6, coin: 5, cost: 2.2, desde: 75, w: 0.6 },
    rootkit: { n: "Rootkit", hp: 80, sp: 32, r: 12, dmg: 9, coin: 9, cost: 4.5, arm: 3, desde: 100, w: 0.5 },
    phishing: { n: "Phishing", hp: 34, sp: 40, r: 9, dmg: 5, coin: 7, cost: 3, desde: 125, w: 0.5 },
    bomba: { n: "Bomba lógica", hp: 22, sp: 84, r: 9, dmg: 22, coin: 6, cost: 2.6, desde: 150, w: 0.45 },
    divisor: { n: "Divisor", hp: 70, sp: 34, r: 13, dmg: 8, coin: 8, cost: 4.5, desde: 180, w: 0.5 },
    jefe1: { n: "HIDRA", hp: 900, sp: 16, r: 34, dmg: 60, coin: 140, jefe: 1 },
    jefe2: { n: "DAEMON", hp: 1300, sp: 16, r: 30, dmg: 60, coin: 180, jefe: 1 }
  };
  var ORDEN_ENEM = ["bit", "spam", "gusano", "troyano", "fantasma", "rootkit", "phishing", "bomba", "divisor"];

  var META = {
    nucleo: { n: "Núcleo reforzado", max: 10, c0: 40, g: 1.45, d: "+14 de vida de la base" },
    blindaje: { n: "Blindaje del programa", max: 8, c0: 35, g: 1.45, d: "+12 de vida del personaje" },
    dano: { n: "Compilador optimizado", max: 10, c0: 50, g: 1.5, d: "+5% de daño a todo" },
    cadencia: { n: "Overclock", max: 10, c0: 50, g: 1.5, d: "+3% de cadencia" },
    botin: { n: "Minería de datos", max: 10, c0: 45, g: 1.45, d: "+6% de monedas por virus" },
    capital: { n: "Fondos iniciales", max: 8, c0: 30, g: 1.5, d: "+35 monedas al empezar" },
    motor: { n: "Procesador veloz", max: 6, c0: 40, g: 1.5, d: "+5% de velocidad al moverte" },
    regen: { n: "Autoreparación", max: 5, c0: 80, g: 1.6, d: "+0,12 de vida por segundo en la base" },
    pulso: { n: "Pulso EMP", max: 6, c0: 60, g: 1.5, d: "Menos enfriamiento y más daño del pulso" },
    kit: { n: "Kit inicial", max: 2, c0: 150, g: 2.2, d: "Empiezas con torretas automáticas ya instaladas" },
    ranura4: { n: "Ranura de torreta 4", max: 1, c0: 260, g: 1, d: "Abre una cuarta ranura de torreta" },
    ranura5: { n: "Ranura de torreta 5", max: 1, c0: 620, g: 1, d: "Abre la quinta ranura de torreta" }
  };
  var ORDEN_META = ["nucleo", "blindaje", "dano", "cadencia", "botin", "capital", "motor", "regen", "pulso", "kit", "ranura4", "ranura5"];

  /* ---------- Guardado ---------- */
  function guardadoNuevo() {
    return { datos: 0, niv: {}, desb: {}, rec: { tiempo: 0, kills: 0 }, partidas: 0, son: true, vibra: true, total: 0 };
  }
  function normaliza(o) {
    var s = guardadoNuevo();
    if (!o || typeof o !== "object") return s;
    if (typeof o.datos === "number" && o.datos >= 0) s.datos = Math.floor(o.datos);
    if (o.niv && typeof o.niv === "object") ORDEN_META.forEach(function (k) { var v = o.niv[k] | 0; s.niv[k] = Math.max(0, Math.min(META[k].max, v)); });
    if (o.desb && typeof o.desb === "object") Object.keys(o.desb).forEach(function (k) { if ((ARMAS[k] && ARMAS[k].bloq) || (TORRETAS[k] && TORRETAS[k].bloq)) s.desb[k] = !!o.desb[k]; });
    if (o.rec) { s.rec.tiempo = +o.rec.tiempo || 0; s.rec.kills = +o.rec.kills | 0; }
    s.partidas = o.partidas | 0; s.total = o.total | 0;
    if (typeof o.son === "boolean") s.son = o.son;
    if (typeof o.vibra === "boolean") s.vibra = o.vibra;
    return s;
  }
  function costeMeta(S, id) {
    var m = META[id], l = S.niv[id] | 0;
    if (l >= m.max) return 0;
    return Math.round(m.c0 * Math.pow(m.g, l));
  }
  function comprarMeta(S, id) {
    var m = META[id]; if (!m) return false;
    var c = costeMeta(S, id);
    if (!c || S.datos < c) return false;
    S.datos -= c; S.niv[id] = (S.niv[id] | 0) + 1;
    return true;
  }
  function desbloqueado(S, tipo, id) {
    var d = tipo === "arma" ? ARMAS[id] : TORRETAS[id];
    return !d.bloq || !!(S && S.desb && S.desb[id]);
  }
  function desbloquear(S, tipo, id) {
    var d = tipo === "arma" ? ARMAS[id] : TORRETAS[id];
    if (!d || !d.bloq || S.desb[id] || S.datos < d.bloq) return false;
    S.datos -= d.bloq; S.desb[id] = true;
    return true;
  }

  /* ---------- Partida ---------- */
  function nuevo(S, semilla) {
    S = S || guardadoNuevo();
    var L = function (k) { return (S.niv && S.niv[k]) | 0; };
    var m = {
      baseHp: 100 + 14 * L("nucleo"), jugHp: 60 + 12 * L("blindaje"), dano: 1 + 0.05 * L("dano"), cad: 1 + 0.03 * L("cadencia"),
      coin: 1 + 0.06 * L("botin"), cap: 35 * L("capital"), vel: 1 + 0.05 * L("motor"), regen: 0.12 * L("regen"),
      pulsoCd: 45 * (1 - 0.07 * L("pulso")), pulsoDmg: 1 + 0.1 * L("pulso"), kit: L("kit"),
      pads: [L("ranura4") > 0, true, true, true, L("ranura5") > 0]
    };
    var G = {
      W: W, H: H, t: 0, fase: "juego", m: m, S: S, rnd: mulberry(semilla || (Date.now() & 0xffffff)),
      hpm: 1, vel: 1, dmgm: 1,
      base: { hp: m.baseHp, max: m.baseHp, flash: 0, refuerzos: 0 },
      jug: { x: W / 2, y: 520, hp: m.jugHp, max: m.jugHp, muerto: false, rev: 0, inv: 0, cd: 0, ang: -Math.PI / 2, tx: W / 2, ty: 520 },
      armas: { pistola: { lv: 1 } }, eq: "pistola", monedas: m.cap, ganadas: 0,
      pads: [null, null, null, null, null],
      enemigos: [], balas: [], ebalas: [], drops: [], ev: [], sinEv: false,
      dir: { cred: 2, sig: null, enj: 38, jefe: TUNE.jefe0, jefeN: 0 },
      kills: 0, jefes: 0, jefeVivo: 0, pulso: { cd: 8, max: m.pulsoCd }
    };
    if (m.kit >= 1) { G.pads[2] = nuevaTorre("auto"); }
    if (m.kit >= 2) { G.pads[1] = nuevaTorre("auto"); G.pads[3] = nuevaTorre("auto"); }
    G.dir.sig = elegir(G);
    return G;
  }
  function nuevaTorre(tipo) { return { tipo: tipo, lv: 1, cd: 0.3, ang: -Math.PI / 2, inv: TORRETAS[tipo].pr }; }
  function rnd(G) { return G.rnd(); }
  function ev(G, o) { if (!G.sinEv) G.ev.push(o); }

  /* ---------- Estadísticas ---------- */
  function statsArma(G, id) {
    var d = ARMAS[id], lv = G.armas[id].lv, m = G.m;
    var s = { dmg: d.dmg * (1 + 0.38 * (lv - 1)) * m.dano, rate: d.rate * (1 + 0.11 * (lv - 1)) * m.cad, pellets: d.pellets || 1,
      pierce: d.pierce || 0, aoe: d.aoe || 0, rango: d.rango, crit: lv >= 6 ? 0.2 : 0, vel: d.vel, spread: d.spread || 0 };
    if (lv >= 3) {
      if (id === "pistola" || id === "metra") s.pierce += 1;
      else if (id === "escopeta") s.pellets += 2;
      else if (id === "bazuca") s.aoe *= 1.25;
      else if (id === "llamas") s.rango *= 1.3;
      else if (id === "riel") s.dmg *= 1.15;
    }
    return s;
  }
  function statsTorre(G, t) {
    var d = TORRETAS[t.tipo], lv = t.lv, m = G.m;
    var s = { dmg: d.dmg * (1 + 0.4 * (lv - 1)) * m.dano, rate: d.rate * (1 + 0.15 * (lv - 1)) * m.cad, rango: d.rango, vel: d.vel || 0,
      aoe: d.aoe || 0, pierce: 0, spread: d.spread || 0, cadena: d.cadena || 0, salto: d.salto || 0, misiles: 1, slow: 0 };
    if (t.tipo === "auto" && lv >= 3) s.pierce = 1;
    if (t.tipo === "metra" && lv >= 4) s.dmg *= 1.25;
    if (t.tipo === "hell") { if (lv >= 3) s.misiles++; if (lv >= 5) s.misiles++; }
    if (t.tipo === "tesla") s.cadena = d.cadena + (lv >= 3 ? 1 : 0) + (lv >= 5 ? 2 : 0);
    if (t.tipo === "cryo") { s.slow = 0.35 + 0.06 * (lv - 1); s.rango = d.rango + 12 * (lv - 1); }
    return s;
  }
  function dps(G, tipo, id, lv) {
    if (tipo === "arma") {
      var G2 = { armas: {}, m: G.m }; G2.armas[id] = { lv: lv };
      var s = statsArma(G2, id);
      return s.dmg * s.rate * s.pellets * (1 + (s.pierce > 1 ? 0.8 : 0) + (s.aoe ? 0.6 : 0));
    }
    var t = { tipo: id, lv: lv }, st = statsTorre(G, t);
    if (id === "cryo") return 8 * lv;
    return st.dmg * st.rate * (st.misiles || 1) * (st.cadena ? st.cadena * 0.8 : 1) * (st.aoe ? 1.5 : 1);
  }

  /* ---------- Enemigos ---------- */
  function crear(G, tipo, x, y, mult) {
    var d = ENEM[tipo], hm = G.hpm * (mult || 1);
    var e = { tipo: tipo, x: x, y: y, vx: 0, vy: 0, hp: d.hp * hm, mhp: d.hp * hm, r: d.r, sp: d.sp, dmg: d.dmg * G.dmgm, coin: d.coin,
      arm: d.arm || 0, age: 0, burn: 0, burnDps: 0, slow: 0, stun: 0, ph: G.rnd() * 6.28, cd: 1 + G.rnd() * 1.5, flash: 0, x0: x,
      fase: 0, jefe: !!d.jefe, ey: 130 + G.rnd() * 110 };
    if (tipo === "jefe1") { e.hp = e.mhp = TUNE.jhp[0] * (1 + 0.6 * G.dir.jefeN) * G.hpm; e.cd = 2; }
    if (tipo === "jefe2") { e.hp = e.mhp = TUNE.jhp[1] * (1 + 0.6 * G.dir.jefeN) * G.hpm; e.cd = 2.5; }
    G.enemigos.push(e);
    return e;
  }
  function pesos(G) {
    var t = G.t, r = [], tot = 0;
    ORDEN_ENEM.forEach(function (k) {
      var d = ENEM[k];
      if (t < d.desde) return;
      var w = d.w * Math.min(1, 0.2 + (t - d.desde) / 40);
      r.push([k, w]); tot += w;
    });
    return { l: r, tot: tot };
  }
  function elegir(G) {
    var p = pesos(G), x = G.rnd() * p.tot, k = p.l[0][0], i;
    for (i = 0; i < p.l.length; i++) { x -= p.l[i][1]; if (x <= 0) { k = p.l[i][0]; break; } }
    return { t: k, cost: ENEM[k].cost };
  }
  function director(G, dt) {
    var d = G.dir, t = G.t;
    G.hpm = 1 + TUNE.hp1 * t + TUNE.hp2 * t * t;
    G.vel = Math.min(1.55, 1 + t / 800);
    G.dmgm = 1 + TUNE.dm * t;
    var ritmo = (TUNE.r0 + TUNE.rk * t) * (1 + 0.28 * Math.sin(t * 6.283 / 52)) * (G.jefeVivo ? 0.6 : 1);
    d.cred += ritmo * dt;
    var guard = 0;
    while (d.cred >= d.sig.cost && guard++ < 12) {
      d.cred -= d.sig.cost;
      crear(G, d.sig.t, 22 + G.rnd() * (W - 44), -18);
      d.sig = elegir(G);
    }
    if (t >= d.enj) { enjambre(G); d.enj = t + 38 + G.rnd() * 26; }
    if (t >= d.jefe) {
      crear(G, d.jefeN % 2 === 0 ? "jefe1" : "jefe2", W / 2, -50);
      G.jefeVivo++; d.jefeN++; d.jefe = t + TUNE.jefeCada;
      ev(G, { k: "jefe" });
    }
  }
  function enjambre(G) {
    var tipo = G.t > 110 && G.rnd() < 0.5 ? "gusano" : (G.rnd() < 0.5 ? "spam" : "bit");
    var patron = G.rnd();
    var n = tipo === "spam" ? 14 : 8, i;
    if (patron < 0.5) { /* fila ancha */
      for (i = 0; i < n; i++) crear(G, tipo, 22 + (W - 44) * i / (n - 1), -18 - (i % 2) * 14);
    } else { /* columna desde un lado */
      var x = G.rnd() < 0.5 ? 60 : W - 60;
      for (i = 0; i < n; i++) crear(G, tipo, x, -18 - i * 24);
    }
    ev(G, { k: "enjambre" });
  }

  function matar(G, e, causa) {
    if (e.muerto) return;
    e.muerto = true;
    G.kills++;
    var d = ENEM[e.tipo];
    var v = Math.max(1, Math.round(d.coin * TUNE.coin * G.m.coin * (1 + 0.003 * G.t)));
    var n = e.jefe ? 14 : v >= 12 ? 3 : v >= 5 ? 2 : 1, i;
    if (G.drops.length > 110) { G.monedas += v; G.ganadas += v; }
    else for (i = 0; i < n; i++) {
      var a = G.rnd() * 6.283, s = 40 + G.rnd() * 90;
      G.drops.push({ x: e.x, y: e.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 20, v: Math.max(1, Math.round(v / n)), age: 0 });
    }
    ev(G, { k: "mata", x: e.x, y: e.y, t: e.tipo, r: e.r, causa: causa });
    if (e.tipo === "divisor") for (i = 0; i < 3; i++) { var h = crear(G, "spam", e.x + (i - 1) * 12, e.y, 1.5); h.vx = (i - 1) * 40; }
    if (e.tipo === "jefe1") { crear(G, "troyano", e.x - 20, e.y, 1); crear(G, "troyano", e.x + 20, e.y, 1); }
    if (e.jefe) { G.jefeVivo = Math.max(0, G.jefeVivo - 1); G.jefes++; ev(G, { k: "jefeMuere", x: e.x, y: e.y }); }
  }
  function dañar(G, e, d, crit, sinArm) {
    if (e.muerto || d <= 0) return;
    var real = sinArm ? d : Math.max(d * 0.25, d - e.arm);
    e.hp -= real; e.flash = 0.08;
    if (e.hp <= 0) matar(G, e, "dmg");
    else ev(G, { k: "hit", x: e.x, y: e.y, crit: !!crit });
  }
  function explota(G, x, y, r, dmg) {
    ev(G, { k: "boom", x: x, y: y, r: r });
    for (var i = 0; i < G.enemigos.length; i++) {
      var e = G.enemigos[i]; if (e.muerto) continue;
      var dx = e.x - x, dy = e.y - y, d = Math.sqrt(dx * dx + dy * dy) - e.r * 0.6;
      if (d < r) dañar(G, e, dmg * (1 - 0.5 * Math.max(0, d) / r), false);
    }
  }

  /* ---------- Disparos ---------- */
  function objetivo(G, ox, oy, rango, modo) {
    var mejor = null, md = 1e9, i;
    for (i = 0; i < G.enemigos.length; i++) {
      var e = G.enemigos[i];
      if (e.muerto || e.y < 6) continue;
      var dx = e.x - ox, dy = e.y - oy, d = Math.sqrt(dx * dx + dy * dy) - e.r;
      if (d > rango) continue;
      var val = modo === "linea" ? (LINE - e.y) + d * 0.15 : d;
      if (val < md) { md = val; mejor = e; }
    }
    return mejor;
  }
  function angA(e, ox, oy, vel) {
    var dx = e.x - ox, dy = e.y - oy, d = Math.sqrt(dx * dx + dy * dy), tt = vel > 0 ? Math.min(0.9, d / vel) : 0;
    return Math.atan2(e.y + e.vy * tt - oy, e.x + e.vx * tt - ox);
  }
  function bala(G, o) { G.balas.push(o); return o; }

  function dispararArma(G, id) {
    var j = G.jug, d = ARMAS[id], s = statsArma(G, id);
    var e = objetivo(G, j.x, j.y, s.rango, "cerca");
    if (!e) { j.ang = -Math.PI / 2; return false; }
    var ox = j.x, oy = j.y - 8, ang = angA(e, ox, oy, s.vel);
    j.ang = ang;
    var n = s.pellets, i;
    for (i = 0; i < n; i++) {
      var a = n > 1 ? ang + (i / (n - 1) - 0.5) * s.spread * 2 + (G.rnd() - 0.5) * 0.06 : ang + (G.rnd() - 0.5) * s.spread * 2;
      var crit = s.crit && G.rnd() < s.crit;
      var vel = s.vel * (id === "llamas" ? 0.8 + G.rnd() * 0.4 : 1);
      bala(G, { x: ox + Math.cos(a) * 10, y: oy + Math.sin(a) * 10, vx: Math.cos(a) * vel, vy: Math.sin(a) * vel, dmg: s.dmg * (crit ? 2 : 1), life: s.rango / vel + 0.02,
        r: d.r, col: d.col, pierce: s.pierce, aoe: s.aoe, hits: s.pierce > 0 ? [] : null, burn: d.burn ? s.dmg * 1.1 : 0, crit: !!crit, id: id, own: "j" });
    }
    ev(G, { k: "disp", id: id, x: ox, y: oy, a: ang });
    return true;
  }

  function dispararTorre(G, t, px) {
    var d = TORRETAS[t.tipo], s = statsTorre(G, t), ox = px, oy = PADY - 12, i;
    if (t.tipo === "cryo") return false;
    var e = objetivo(G, ox, oy, s.rango, "linea");
    if (!e) return false;
    var ang = angA(e, ox, oy, s.vel || 400);
    t.ang = ang;
    if (t.tipo === "tesla") {
      var lista = [e], ult = e, k;
      for (k = 1; k < s.cadena; k++) {
        var sig = null, md = 1e9;
        for (i = 0; i < G.enemigos.length; i++) {
          var c = G.enemigos[i];
          if (c.muerto || lista.indexOf(c) >= 0 || c.y < 4) continue;
          var dx = c.x - ult.x, dy = c.y - ult.y, dd = Math.sqrt(dx * dx + dy * dy);
          if (dd < s.salto && dd < md) { md = dd; sig = c; }
        }
        if (!sig) break;
        lista.push(sig); ult = sig;
      }
      var pts = [{ x: ox, y: oy }];
      lista.forEach(function (c) { pts.push({ x: c.x, y: c.y }); });
      ev(G, { k: "rayo", pts: pts });
      lista.forEach(function (c) { dañar(G, c, s.dmg, false); });
      return true;
    }
    if (t.tipo === "hell") {
      for (i = 0; i < s.misiles; i++) {
        var a = -Math.PI / 2 + (i - (s.misiles - 1) / 2) * 0.55 + (G.rnd() - 0.5) * 0.3;
        bala(G, { x: ox, y: oy, vx: Math.cos(a) * 160, vy: Math.sin(a) * 160, dmg: s.dmg, life: 3.2, r: 4, col: d.col, pierce: 0, aoe: s.aoe, hom: true, tg: i === 0 ? e : null,
          sp: 160, id: "hell", own: "t", hits: null });
      }
      ev(G, { k: "disp", id: "hell", x: ox, y: oy, a: ang });
      return true;
    }
    var n = 1;
    for (i = 0; i < n; i++) {
      var a2 = ang + (G.rnd() - 0.5) * s.spread * 2;
      bala(G, { x: ox + Math.cos(a2) * 10, y: oy + Math.sin(a2) * 10, vx: Math.cos(a2) * s.vel, vy: Math.sin(a2) * s.vel, dmg: s.dmg, life: s.rango / s.vel + 0.02, r: 2.6,
        col: d.col, pierce: s.pierce, aoe: 0, hits: s.pierce > 0 ? [] : null, id: t.tipo, own: "t" });
    }
    ev(G, { k: "disp", id: t.tipo, x: ox, y: oy, a: ang });
    return true;
  }

  /* ---------- Paso de simulación ---------- */
  function paso(G, dt, inp) {
    if (G.fase !== "juego") return;
    if (G.sinEv) G.ev.length = 0;
    G.t += dt;
    var m = G.m, j = G.jug, i, e, b;
    director(G, dt);
    if (G.base.flash > 0) G.base.flash -= dt;
    if (m.regen) G.base.hp = Math.min(G.base.max, G.base.hp + m.regen * dt);
    if (G.pulso.cd > 0) G.pulso.cd -= dt;

    /* jugador */
    if (j.inv > 0) j.inv -= dt;
    if (!j.muerto && j.hp < j.max) { j.sinGolpe = (j.sinGolpe || 0) + dt; if (j.sinGolpe > 4) j.hp = Math.min(j.max, j.hp + j.max * 0.06 * dt); }
    if (j.muerto) {
      j.rev -= dt;
      if (j.rev <= 0) { j.muerto = false; j.hp = j.max * 0.7; j.x = W / 2; j.y = 520; j.tx = j.x; j.ty = j.y; j.inv = 2; ev(G, { k: "revive" }); }
    } else {
      if (inp && inp.tx != null) { j.tx = Math.max(14, Math.min(W - 14, inp.tx)); j.ty = Math.max(MINY, Math.min(MAXY, inp.ty)); }
      var dx = j.tx - j.x, dy = j.ty - j.y, dd = Math.sqrt(dx * dx + dy * dy);
      if (dd > 0.3) { var st = Math.min(dd, 250 * m.vel * dt); j.x += dx / dd * st; j.y += dy / dd * st; }
      j.cd -= dt;
      var s = statsArma(G, G.eq);
      if (j.cd <= 0) { if (dispararArma(G, G.eq)) j.cd = 1 / s.rate; else j.cd = 0.05; }
    }

    /* torretas */
    for (i = 0; i < 5; i++) {
      var t = G.pads[i]; if (!t) continue;
      var ts = statsTorre(G, t);
      if (t.tipo === "cryo") continue;
      t.cd -= dt;
      if (t.cd <= 0) { if (dispararTorre(G, t, PADX[i])) t.cd = 1 / ts.rate; else t.cd = 0.08; }
    }

    /* ralentización */
    for (i = 0; i < G.enemigos.length; i++) G.enemigos[i].slow = 0;
    for (i = 0; i < 5; i++) {
      var c = G.pads[i];
      if (!c || c.tipo !== "cryo") continue;
      var cs = statsTorre(G, c);
      for (var k = 0; k < G.enemigos.length; k++) {
        var en = G.enemigos[k], ddx = en.x - PADX[i], ddy = en.y - PADY;
        if (ddx * ddx + ddy * ddy < cs.rango * cs.rango && cs.slow > en.slow) en.slow = cs.slow;
      }
    }

    balas(G, dt);
    enemigos(G, dt);
    ebalas(G, dt);
    monedas(G, dt);

    /* limpieza */
    G.enemigos = G.enemigos.filter(function (x) { return !x.muerto; });
    if (G.base.hp <= 0) { G.base.hp = 0; G.fase = "fin"; ev(G, { k: "fin" }); }
  }

  function balas(G, dt) {
    var i, k, out = [];
    for (i = 0; i < G.balas.length; i++) {
      var b = G.balas[i], vivo = true;
      b.life -= dt;
      if (b.hom) {
        if (!b.tg || b.tg.muerto) { b.tg = objetivo(G, b.x, b.y, 700, "linea"); }
        b.sp = Math.min(340, b.sp + 260 * dt);
        var ang = Math.atan2(b.vy, b.vx);
        if (b.tg) {
          var want = Math.atan2(b.tg.y - b.y, b.tg.x - b.x), df = want - ang;
          while (df > Math.PI) df -= 6.283; while (df < -Math.PI) df += 6.283;
          ang += Math.max(-4.4 * dt, Math.min(4.4 * dt, df));
        }
        b.vx = Math.cos(ang) * b.sp; b.vy = Math.sin(ang) * b.sp;
      }
      var sp = Math.sqrt(b.vx * b.vx + b.vy * b.vy), sub = Math.max(1, Math.ceil(sp * dt / 9)), sd = dt / sub, s2;
      for (s2 = 0; s2 < sub && vivo; s2++) {
        b.x += b.vx * sd; b.y += b.vy * sd;
        for (k = 0; k < G.enemigos.length; k++) {
          var e = G.enemigos[k];
          if (e.muerto) continue;
          var dx = e.x - b.x, dy = e.y - b.y, rr = e.r + b.r;
          if (dx * dx + dy * dy > rr * rr) continue;
          if (b.hits && b.hits.indexOf(e) >= 0) continue;
          if (b.aoe) { explota(G, b.x, b.y, b.aoe, b.dmg); vivo = false; break; }
          dañar(G, e, b.dmg, b.crit);
          if (b.burn) { e.burn = 2.2; e.burnDps = Math.max(e.burnDps, b.burn); }
          if (b.pierce > 0 && b.hits) { b.hits.push(e); b.pierce--; }
          else { vivo = false; break; }
        }
      }
      if (vivo && (b.life <= 0 || b.x < -30 || b.x > W + 30 || b.y < -30 || b.y > H + 30)) {
        vivo = false;
        if (b.aoe && b.y > 0) explota(G, b.x, b.y, b.aoe, b.dmg);
      }
      if (vivo) out.push(b);
    }
    G.balas = out;
  }

  function dispEnemigo(G, e, ox, oy, ang, vel, dmg) {
    G.ebalas.push({ x: ox, y: oy, vx: Math.cos(ang) * vel, vy: Math.sin(ang) * vel, dmg: dmg * G.dmgm, r: 4, life: 8 });
  }
  function haciaObjetivo(G, ox, oy) {
    var j = G.jug;
    if (!j.muerto) return Math.atan2(j.y - oy, j.x - ox);
    return Math.atan2(LINE - oy, W / 2 - ox);
  }

  function enemigos(G, dt) {
    var j = G.jug, i, n = G.enemigos.length;
    for (i = 0; i < n; i++) {
      var e = G.enemigos[i];
      if (e.muerto) continue;
      e.age += dt;
      if (e.flash > 0) e.flash -= dt;
      var ox = e.x, oy = e.y;
      if (e.burn > 0) { e.burn -= dt; dañar(G, e, e.burnDps * dt * 3, false, true); if (e.muerto) continue; }
      if (e.stun > 0) { e.stun -= dt; e.vx = e.vy = 0; continue; }
      var sp = e.sp * G.vel * (1 - e.slow);
      switch (e.tipo) {
        case "gusano": e.y += sp * dt; e.x = e.x0 + Math.sin(e.age * 2.2 + e.ph) * 36; break;
        case "fantasma":
          e.y += sp * dt; e.cd -= dt;
          if (e.cd <= 0) { e.cd = 1.2 + G.rnd() * 0.9; e.x = Math.max(16, Math.min(W - 16, e.x + (G.rnd() < 0.5 ? -1 : 1) * (45 + G.rnd() * 50))); ev(G, { k: "glitch", x: e.x, y: e.y }); }
          break;
        case "bomba": e.y += sp * (1 + Math.min(1.2, e.age * 0.18)) * dt; break;
        case "phishing":
          if (e.y < e.ey && e.fase === 0) e.y += sp * dt * 1.4;
          else {
            e.fase = 1; e.cd -= dt; e.x += Math.sin(e.age * 1.3 + e.ph) * 22 * dt;
            if (e.cd <= 0) { e.cd = 4.2; dispEnemigo(G, e, e.x, e.y + 8, haciaObjetivo(G, e.x, e.y), 140, 7); ev(G, { k: "edisp", x: e.x, y: e.y }); }
            if (e.age > 12) e.y += sp * 0.8 * dt;
          }
          break;
        case "jefe1": jefe1(G, e, dt, sp); break;
        case "jefe2": jefe2(G, e, dt, sp); break;
        default: e.y += sp * dt;
      }
      e.vx = (e.x - ox) / dt; e.vy = (e.y - oy) / dt;
      if (e.vx > 400 || e.vx < -400) e.vx = 0;
      /* contacto con el jugador */
      if (!j.muerto && j.inv <= 0) {
        var dx = e.x - j.x, dy = e.y - j.y, rr = e.r + 8;
        if (dx * dx + dy * dy < rr * rr) { dañaJug(G, e.jefe ? 25 : e.dmg * 1.4); }
      }
      /* cruza la línea */
      if (e.y + e.r * 0.4 >= LINE && !e.muerto) {
        G.base.hp -= e.jefe ? e.dmg : e.dmg; G.base.flash = 0.4;
        ev(G, { k: "basehit", x: e.x, y: LINE, d: e.dmg, t: e.tipo });
        e.muerto = true;
        if (e.jefe) G.jefeVivo = Math.max(0, G.jefeVivo - 1);
      }
    }
  }
  function jefe1(G, e, dt, sp) {
    var ty = e.age > 40 ? 120 + (e.age - 40) * 18 : 120;
    if (e.y < ty) e.y += Math.min(sp * 2.5, ty - e.y) * dt; else e.y += (ty - e.y) * dt;
    e.x = W / 2 + Math.sin(e.age * 0.55) * 110;
    e.cd -= dt;
    if (e.cd <= 0) {
      e.cd = 4;
      var a = haciaObjetivo(G, e.x, e.y), k;
      for (k = -1; k <= 1; k++) dispEnemigo(G, e, e.x, e.y + 20, a + k * 0.28, 150, 7);
      e.fase++;
      if (e.fase % 2 === 0) { for (k = 0; k < 3; k++) crear(G, "spam", e.x + (k - 1) * 22, e.y + 26, 1.2); }
      ev(G, { k: "edisp", x: e.x, y: e.y });
    }
  }
  function jefe2(G, e, dt, sp) {
    var ty = e.age > 40 ? 90 + (e.age - 40) * 18 : 90;
    if (e.y < ty) e.y += Math.min(sp * 2.5, ty - e.y) * dt; else e.y += (ty - e.y) * dt;
    e.x = W / 2 + Math.sin(e.age * 0.8) * 120;
    e.cd -= dt;
    if (e.cd <= 0) {
      e.cd = 5;
      var k, a = haciaObjetivo(G, e.x, e.y);
      if (e.fase % 2 === 0) { for (k = 0; k < 8; k++) dispEnemigo(G, e, e.x, e.y, k / 8 * 6.283 + e.age, 100, 6); }
      else { for (k = -1; k <= 1; k++) dispEnemigo(G, e, e.x, e.y + 14, a + k * 0.14, 180, 7); }
      e.fase++;
      ev(G, { k: "edisp", x: e.x, y: e.y });
    }
    if (!e.mitad && e.hp < e.mhp * 0.5) { e.mitad = true; for (var q = 0; q < 3; q++) crear(G, "fantasma", e.x + (q - 1) * 30, e.y + 24, 1); ev(G, { k: "glitch", x: e.x, y: e.y }); }
  }

  function dañaJug(G, d) {
    var j = G.jug;
    if (j.muerto || j.inv > 0) return;
    j.hp -= d; j.inv = 0.7; j.sinGolpe = 0;
    ev(G, { k: "jughit", x: j.x, y: j.y });
    if (j.hp <= 0) { j.hp = 0; j.muerto = true; j.rev = 5; ev(G, { k: "jugmuere", x: j.x, y: j.y }); }
  }

  function ebalas(G, dt) {
    var j = G.jug, out = [], i;
    for (i = 0; i < G.ebalas.length; i++) {
      var b = G.ebalas[i];
      b.life -= dt; b.x += b.vx * dt; b.y += b.vy * dt;
      if (b.life <= 0 || b.x < -20 || b.x > W + 20 || b.y < -20) continue;
      if (!j.muerto) {
        var dx = b.x - j.x, dy = b.y - j.y;
        if (dx * dx + dy * dy < 12 * 12) { dañaJug(G, b.dmg); continue; }
      }
      if (b.y >= LINE) { G.base.hp -= b.dmg * 0.25; G.base.flash = 0.25; ev(G, { k: "basehit", x: b.x, y: LINE, d: b.dmg * 0.25, t: "bala" }); continue; }
      out.push(b);
    }
    G.ebalas = out;
  }

  function monedas(G, dt) {
    var j = G.jug, out = [], i, tx = j.muerto ? W / 2 : j.x, ty = j.muerto ? LINE - 20 : j.y;
    for (i = 0; i < G.drops.length; i++) {
      var d = G.drops[i];
      d.age += dt;
      if (d.age < 0.4) { d.x += d.vx * dt; d.y += d.vy * dt; d.vx *= 0.93; d.vy *= 0.93; out.push(d); continue; }
      var dx = tx - d.x, dy = ty - d.y, dd = Math.sqrt(dx * dx + dy * dy), v = 220 + (d.age - 0.4) * 520;
      if (dd < 12) { G.monedas += d.v; G.ganadas += d.v; ev(G, { k: "moneda", v: d.v, x: d.x, y: d.y }); continue; }
      d.x += dx / dd * Math.min(dd, v * dt); d.y += dy / dd * Math.min(dd, v * dt);
      out.push(d);
    }
    G.drops = out;
  }

  /* ---------- Acciones del jugador ---------- */
  function pulso(G) {
    if (G.fase !== "juego" || G.pulso.cd > 0) return false;
    G.pulso.cd = G.pulso.max;
    var dm = 70 * G.m.pulsoDmg, i;
    for (i = 0; i < G.enemigos.length; i++) {
      var e = G.enemigos[i];
      if (e.muerto || e.y < -10) continue;
      e.stun = Math.max(e.stun, e.jefe ? 1 : 2); dañar(G, e, dm, false, true);
    }
    G.ebalas = [];
    ev(G, { k: "pulso", x: G.jug.x, y: G.jug.y });
    return true;
  }
  function costeMejoraArma(G, id) {
    var a = G.armas[id]; if (!a || a.lv >= 6) return 0;
    return Math.round(Math.max(55, ARMAS[id].pr * 0.42) * Math.pow(1.55, a.lv - 1));
  }
  function costeMejoraTorre(t) {
    if (t.lv >= 5) return 0;
    return Math.round(TORRETAS[t.tipo].pr * 0.55 * Math.pow(1.5, t.lv - 1));
  }
  function comprarArma(G, id) {
    var d = ARMAS[id];
    if (!d || G.armas[id] || !desbloqueado(G.S, "arma", id) || G.monedas < d.pr) return false;
    G.monedas -= d.pr; G.armas[id] = { lv: 1 }; G.eq = id; ev(G, { k: "compra" });
    return true;
  }
  function equipar(G, id) { if (!G.armas[id]) return false; G.eq = id; return true; }
  function mejorarArma(G, id) {
    var c = costeMejoraArma(G, id);
    if (!c || G.monedas < c) return false;
    G.monedas -= c; G.armas[id].lv++; ev(G, { k: "mejora" });
    return true;
  }
  function construir(G, pad, tipo) {
    var d = TORRETAS[tipo];
    if (!d || G.pads[pad] || !G.m.pads[pad] || !desbloqueado(G.S, "torre", tipo) || G.monedas < d.pr) return false;
    G.monedas -= d.pr; G.pads[pad] = nuevaTorre(tipo); ev(G, { k: "compra" });
    return true;
  }
  function mejorarTorre(G, pad) {
    var t = G.pads[pad]; if (!t) return false;
    var c = costeMejoraTorre(t);
    if (!c || G.monedas < c) return false;
    G.monedas -= c; t.lv++; t.inv += c; ev(G, { k: "mejora" });
    return true;
  }
  function valorVenta(t) { return Math.floor(t.inv * 0.6); }
  function venderTorre(G, pad) {
    var t = G.pads[pad]; if (!t) return false;
    G.monedas += valorVenta(t); G.pads[pad] = null; ev(G, { k: "compra" });
    return true;
  }
  function costeReparar(G) { return Math.ceil((G.base.max - G.base.hp) * 2.2); }
  function reparar(G) {
    var falta = G.base.max - G.base.hp;
    if (falta < 1) return false;
    var c = costeReparar(G);
    if (G.monedas >= c) { G.monedas -= c; G.base.hp = G.base.max; }
    else if (G.monedas >= 20) { var hp = Math.floor(G.monedas / 2.2); G.monedas -= Math.ceil(hp * 2.2); G.base.hp += hp; }
    else return false;
    ev(G, { k: "mejora" });
    return true;
  }
  function costeRepararJug(G) { return Math.ceil((G.jug.max - G.jug.hp) * 1.4); }
  function repararJug(G) {
    var j = G.jug, falta = j.max - j.hp;
    if (j.muerto || falta < 1) return false;
    var c = costeRepararJug(G);
    if (G.monedas >= c) { G.monedas -= c; j.hp = j.max; }
    else if (G.monedas >= 10) { var hp = Math.floor(G.monedas / 1.4); G.monedas -= Math.ceil(hp * 1.4); j.hp += hp; }
    else return false;
    ev(G, { k: "mejora" });
    return true;
  }
  function costeReforzar(G) { return Math.round(140 * Math.pow(1.38, G.base.refuerzos)); }
  function reforzar(G) {
    var c = costeReforzar(G);
    if (G.monedas < c) return false;
    G.monedas -= c; G.base.refuerzos++; G.base.max += 25; G.base.hp += 25; ev(G, { k: "mejora" });
    return true;
  }
  function resumen(G) {
    var datos = Math.floor(G.kills * 0.2 + G.t * 0.4 + G.jefes * 30 + G.ganadas * 0.03);
    return { tiempo: G.t, kills: G.kills, jefes: G.jefes, ganadas: G.ganadas, datos: datos };
  }

  return {
    W: W, H: H, LINE: LINE, PADY: PADY, PADX: PADX, MINY: MINY, MAXY: MAXY, DT: DT,
    ARMAS: ARMAS, ORDEN_ARMAS: ORDEN_ARMAS, TORRETAS: TORRETAS, ORDEN_TORRES: ORDEN_TORRES, ENEM: ENEM, META: META, ORDEN_META: ORDEN_META,
    guardadoNuevo: guardadoNuevo, normaliza: normaliza, costeMeta: costeMeta, comprarMeta: comprarMeta, desbloqueado: desbloqueado, desbloquear: desbloquear,
    nuevo: nuevo, paso: paso, pulso: pulso, statsArma: statsArma, statsTorre: statsTorre, dps: dps,
    costeMejoraArma: costeMejoraArma, costeMejoraTorre: costeMejoraTorre, comprarArma: comprarArma, equipar: equipar, mejorarArma: mejorarArma,
    construir: construir, mejorarTorre: mejorarTorre, venderTorre: venderTorre, valorVenta: valorVenta, costeReparar: costeReparar, reparar: reparar,
    costeReforzar: costeReforzar, reforzar: reforzar, costeRepararJug: costeRepararJug, repararJug: repararJug, resumen: resumen, mulberry: mulberry, TUNE: TUNE
  };
});
