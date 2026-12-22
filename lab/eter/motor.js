/* Motor de reglas de Éter: personajes, estadísticas y combate por rondas. Sin DOM. */
(function (raiz) {
  "use strict";
  var E = raiz.Eter = raiz.Eter || {};
  var D = E.Datos || (typeof require !== "undefined" ? require("./datos.js") : null);
  var M = {}, rnd = Math.random;
  M.setRnd = function (f) { rnd = f; };
  M.semilla = function (s) { s = s >>> 0 || 1; rnd = function () { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; };
  var clamp = function (x, a, b) { return Math.max(a, Math.min(b, x)); };
  var R = function (x) { return Math.round(x); };

  /* ---------- personajes ---------- */
  M.mej = {};
  M.setMej = function (m) { M.mej = m || {}; };
  /* maestría: rango (0..3) de una clase para un personaje */
  M.rango = function (pj, k) { var r = D.MAESTRIA[k].rangos, n = (pj.mae && pj.mae[k]) || 0, i = 0; while (i < r.length && n >= r[i]) i++; return i; };
  function claveArma(pj) { var a = pj.eq && pj.eq.arma && D.EQ[pj.eq.arma]; return a && D.MAESTRIA[a.clase] ? a.clase : null; }
  M.stats = function (pj) {
    var d = D.PERSONAJES[pj.id], n = pj.nivel - 1, b = d.base, c = d.crece, s = {};
    ["hp", "ep", "atk", "def", "mag", "spd", "lck"].forEach(function (k) { s[k] = R(b[k] + c[k] * n); });
    s.cap = 0;
    ["arma", "armadura", "acc", "tomo"].forEach(function (sl) {
      var e = pj.eq[sl] && D.EQ[pj.eq[sl]]; if (!e) return;
      if (e.atk) s.atk += e.atk; if (e.def) s.def += e.def; if (e.hp) s.hp += e.hp; if (e.ep) s.ep += e.ep; if (e.spd) s.spd += e.spd; if (e.lck) s.lck += e.lck; if (e.mag) s.mag += e.mag; if (e.cap) s.cap = e.cap; if (e.capMas && s.cap > 0) s.cap += e.capMas;
      if (e.rafaga) s.rafaga = e.rafaga; if (e.sobre) s.sobre = e.sobre; if (e.perfora) s.perfora = 1; if (e.tiro) s.tiro = e.tiro;
      if (e.doble) s.doble = 1; if (e.guardian) s.guardian = 1; if (e.robo) s.robo = (s.robo || 0) + e.robo;
      var lv = M.mej[pj.eq[sl]] || 0; if (lv) { if (sl === "arma") s.atk += lv * 2; else if (sl === "armadura") s.def += lv * 2; else if (sl === "tomo" && e.mej) { if (e.mej[0] === "cap") { if (s.cap > 0) s.cap += Math.floor(lv * e.mej[1]); } else s[e.mej[0]] += lv * e.mej[1]; } }
    });
    var ka = claveArma(pj); if (ka) { var ra = M.rango(pj, ka) * 2; if (D.MAESTRIA[ka].bono === "mag") s.mag += ra; else s.atk += ra; }
    return s;
  };
  M.nuevoPJ = function (id, nivel) {
    var d = D.PERSONAJES[id], pj = { id: id, nombre: d.nombre, nivel: nivel || 1, xp: 0, eq: JSON.parse(JSON.stringify(d.eq)), estados: {} };
    var s = M.stats(pj); pj.hp = s.hp; pj.ep = s.ep; pj.balas = s.cap; return pj;
  };
  /* habilidades: las del equipo (arma, tomo...) y las propias del personaje */
  function entradasHab(pj) {
    var r = []; ["arma", "tomo", "armadura", "acc"].forEach(function (sl) { var e = pj.eq && pj.eq[sl] && D.EQ[pj.eq[sl]]; if (e && e.hab) e.hab.forEach(function (h) { r.push(h); }); });
    var ka = claveArma(pj);
    if (ka) { var ra = M.rango(pj, ka); for (var i = 0; i < ra; i++) r.push([D.MAESTRIA[ka].hab[i], 1]); }
    return r.concat(D.PERSONAJES[pj.id].hab);
  }
  M.habilidades = function (pj) {
    var v = {}, l = entradasHab(pj).filter(function (h) { return h[1] <= pj.nivel && !v[h[0]] && (v[h[0]] = 1); }).map(function (h) { return h[0]; }), it = l.indexOf("torreta");
    if (it >= 0) l.splice(it + 1, 0, "mejorar_torreta"); return l;
  };
  M.proximaHab = function (pj) { var m = null; entradasHab(pj).forEach(function (h) { if (h[1] > pj.nivel && (!m || h[1] < m[1])) m = h; }); return m; };
  /* la clase depende de lo que lleva equipado */
  M.clase = function (pj) {
    var a = pj.eq && pj.eq.arma && D.EQ[pj.eq.arma], t = pj.eq && pj.eq.tomo && D.EQ[pj.eq.tomo], c = a ? a.clase : null;
    if (c === "pistola") return "Artífice";
    if (c === "espada") return "Caballera";
    if (c === "baston") return "Hechicera";
    return "Aprendiz";
  };
  /* suma xp; devuelve lista de mensajes de subida */
  M.ganarXp = function (pj, xp) {
    var msgs = []; if (pj.nivel >= D.NIVEL_MAX) return msgs; pj.xp += xp;
    while (pj.nivel < D.NIVEL_MAX && pj.xp >= D.xpNecesaria(pj.nivel)) {
      var a = M.stats(pj), antes = M.habilidades(pj); pj.xp -= D.xpNecesaria(pj.nivel); pj.nivel++; var b = M.stats(pj);
      pj.hp += b.hp - a.hp; pj.ep += b.ep - a.ep;
      var nuevas = M.habilidades(pj).filter(function (h) { return antes.indexOf(h) < 0; }).map(function (h) { return D.HAB[h].nombre; });
      msgs.push({ nivel: pj.nivel, hp: b.hp - a.hp, ep: b.ep - a.ep, atk: b.atk - a.atk, def: b.def - a.def, mag: b.mag - a.mag, nuevas: nuevas });
    }
    if (pj.nivel >= D.NIVEL_MAX) pj.xp = 0; return msgs;
  };
  M.descanso = function (pj) { var s = M.stats(pj); pj.hp = s.hp; pj.ep = s.ep; pj.balas = s.cap; pj.estados = {}; };

  /* ---------- combate ---------- */
  function cPJ(pj) { var c = { id: pj.id, nombre: pj.nombre, bando: "a", pj: pj, st: M.stats(pj), est: {}, def: 0 }; if (c.st.guardian) c.est.defup = 3; return c; }
  function cEne(clave, idx) {
    var d = D.ENEMIGOS[clave]; return { id: "e" + idx, clave: clave, nombre: d.nombre, bando: "e", d: d, hp: d.hp, maxHp: d.hp, ep: 99, st: { atk: d.atk, def: d.def, mag: d.mag, spd: d.spd, lck: d.lck }, est: {}, turno: 0, sprite: d.sprite };
  }
  M.nuevoCombate = function (party, enemigos, inv, opts) {
    opts = opts || {}; var cont = {}, lista = enemigos.map(function (k) { cont[k] = (cont[k] || 0) + 1; return k; });
    var es = lista.map(function (k, i) { return cEne(k, i); });
    var tot = {}; lista.forEach(function (k) { tot[k] = (tot[k] || 0) + 1; }); var vistos = {};
    es.forEach(function (e) { if (tot[e.clave] > 1) { vistos[e.clave] = (vistos[e.clave] || 0) + 1; e.nombre += " " + String.fromCharCode(64 + vistos[e.clave]); } });
    return { lider: party[0].id, sorpresa: opts.sorpresa || null, nextE: es.length, a: party.map(cPJ), e: es, inv: inv, ronda: 0, jefe: !!opts.jefe, sinHuir: !!opts.jefe, fin: null };
  };
  var vivos = function (l) { return l.filter(function (c) { return c.pj ? c.pj.hp > 0 : c.hp > 0; }); };
  var hpDe = function (c) { return c.pj ? c.pj.hp : c.hp; };
  var maxHpDe = function (c) { return c.pj ? c.st.hp : c.maxHp; };
  function setHp(c, v) { v = clamp(v, 0, maxHpDe(c)); if (c.pj) c.pj.hp = v; else c.hp = v; }
  var epDe = function (c) { return c.pj ? c.pj.ep : c.ep; };
  function setEp(c, v) { if (c.pj) c.pj.ep = clamp(v, 0, c.st.ep); }
  M.hp = hpDe; M.maxHp = maxHpDe; M.vivos = vivos;
  M.ordenTurnos = function (st) {
    return vivos(st.a).concat(vivos(st.e)).map(function (c, i) { return { c: c, i: i }; }).sort(function (p, q) { return q.c.st.spd - p.c.st.spd || p.i - q.i; }).map(function (x) { return x.c; });
  };
  /* costo en PE de una habilidad (la mejora de la torreta cuesta más a cada nivel) */
  function epHab(st, h) { return h.tipo === "mejora_torreta" ? (D.TORRETA_COSTO[st.torreta ? st.torreta.nivel : 1] || 0) : (h.ep || 0); }
  M.epHab = epHab;
  M.puedeUsar = function (st, c, hid) {
    var h = D.HAB[hid]; if (!h) return false;
    if (epHab(st, h) > epDe(c)) return false;
    if (h.tipo === "torreta" && st.torreta) return false;
    if (h.tipo === "mejora_torreta" && (!st.torreta || st.torreta.nivel >= 6)) return false;
    if ((h.balas || 0) > 0 && (!c.pj || c.pj.balas < h.balas)) return false;
    if (h.minBalas && (!c.pj || c.pj.balas < h.minBalas)) return false;
    if (h.hpCosto && (!c.pj || c.pj.hp <= Math.round(c.st.hp * h.hpCosto))) return false; return true;
  };
  M.puedeRecargar = function (st, c) { return !!(c.pj && c.st.cap > 0 && c.pj.balas < c.st.cap && (st.inv.bala || 0) > 0); };
  M.tieneArmaFuego = function (c) { return !!(c.pj && c.st.cap > 0); };

  function defensa(c, mag) { var d = c.st.def * (c.est.defup ? 1.5 : 1); return mag ? d * 0.5 : d; }
  function ataqueV(c, tipo) { var a = (tipo === "mag" ? c.st.mag : c.st.atk) * (c.est.atkup ? 1.35 : 1); return a; }
  /* ráfagas largas: pasado el umbral cada tiro pega menos, sin bajar nunca del piso */
  function castigo(sobre, k) { if (!sobre || k + 1 <= sobre[0]) return 1; return sobre[1] + (1 - sobre[1]) * Math.pow(.85, k + 1 - sobre[0]); }
  M.castigo = castigo;
  function daño(a, b, tipo, p, elem, o) {
    o = o || {}; var base = ataqueV(a, tipo) * p * (0.9 + rnd() * 0.2) - defensa(b, tipo === "mag") * (o.perfora ? 0.12 : 0.6);
    var crit = !o.sinCrit && rnd() < 0.05 + a.st.lck * 0.004; if (crit) base *= 1.5;
    var deb = false, res = false;
    if (elem && b.d) { if ((b.d.deb || []).indexOf(elem) >= 0) { base *= 1.5; deb = true; } if ((b.d.res || []).indexOf(elem) >= 0) { base *= 0.5; res = true; } }
    if (b.est.defiende) base *= 0.5;
    return { n: Math.max(1, R(base)), crit: crit, deb: deb, res: res };
  }
  function falla(a, b, h) {
    if (h && h.sinFallo) return false;
    if (a.est && a.est.cegado) return rnd() < (a.d && a.d.jefe ? .35 : .5);
    return rnd() < clamp(0.03 + (b.st.spd - a.st.spd) * 0.012, 0.02, 0.22); }

  /* muerte de un combatiente (el evento "muere" y lo que suelta al morir) */
  function muerte(ev, b) {
    b.est = {}; b.pend = 0; ev.push({ t: "muere", id: b.id });
    if (b.robos && !b.pj) { b.robos.forEach(function (x) { var n = Math.floor(x.q / 2), antes = x.c.pj ? x.c.pj.ep : 0; if (n > 0 && x.c.pj && hpDe(x.c) > 0) { setEp(x.c, antes + n); var g = x.c.pj.ep - antes; if (g > 0) ev.push({ t: "ep", id: x.c.id, ep: x.c.pj.ep, n: g }); } }); b.robos = null; }
  }
  /* dif: en ráfagas la muerte se anuncia al final, y los tiros que sobran igual muestran su daño */
  function aplicarDaño(ev, b, r, elem, dif) {
    var ya = hpDe(b) <= 0; if (!ya) setHp(b, hpDe(b) - r.n);
    ev.push({ t: "dmg", id: b.id, n: r.n, hp: hpDe(b), crit: r.crit, deb: r.deb, res: r.res, elem: elem });
    if (ya) return;
    if (hpDe(b) <= 0) { if (dif) b.pend = 1; else muerte(ev, b); }
  }
  function cierraRafaga(ev, b) { if (b.pend) muerte(ev, b); }
  function estado(ev, c, nom, dur, prob, esJefeRes) {
    if (hpDe(c) <= 0) return; var p = prob; if (c.d && c.d.resEst != null && nom !== "defup" && nom !== "atkup") p *= c.d.resEst;
    if (rnd() >= p) return; if (c.est[nom] && c.est[nom] >= dur) return; c.est[nom] = dur; ev.push({ t: "estado", id: c.id, e: nom });
  }
  function objetivos(st, a, h, plan) {
    var amigos = a.bando === "a" ? st.a : st.e, rivales = a.bando === "a" ? st.e : st.a, o = h.obj || "e";
    if (a.bando === "e" && o === "e" && st.sen && st.sen.hp > 0) return [st.sen];
    if (o === "y") return [a]; if (o === "A") return vivos(amigos); if (o === "E") return vivos(rivales);
    var lista = o === "a" ? amigos : rivales, t = plan && plan.obj ? lista.filter(function (c) { return c.id === plan.obj; })[0] : null;
    if (t && (hpDe(t) > 0 || h.revive)) return [t]; var v = vivos(lista); return v.length ? [v[Math.floor(rnd() * v.length)]] : [];
  }
  function sumaMae(ev, a, k) {
    if (!a.pj || !k || !D.MAESTRIA[k]) return;
    var antes = M.rango(a.pj, k), antesH = M.habilidades(a.pj); a.pj.mae = a.pj.mae || {}; a.pj.mae[k] = (a.pj.mae[k] || 0) + 1;
    var ahora = M.rango(a.pj, k); if (ahora > antes) { a.st = M.stats(a.pj); ev.push({ t: "maestria", id: a.id, k: k, r: ahora, nom: D.MAESTRIA[k].nombre, nuevas: M.habilidades(a.pj).filter(function (x) { return antesH.indexOf(x) < 0; }).map(function (x) { return D.HAB[x].nombre; }) }); }
  }
  function usarHab(st, ev, a, hid, plan) {
    var h = D.HAB[hid], ts, i, k, nr = 0;
    if (h.rafaga && a.pj) { nr = a.pj.balas; a.pj.balas = 0; }
    if (a.pj) { if (epHab(st, h) > 0) { setEp(a, a.pj.ep - epHab(st, h)); } if (h.balas) a.pj.balas = Math.max(0, a.pj.balas - h.balas); }
    ev.push({ t: "acc", id: a.id, s: a.nombre + " usa " + h.nombre + "!", anim: h.anim === "disparo" && (h.golpes || 1) > 1 ? "disparo2" : h.anim, n: nr || undefined, ep: a.pj ? a.pj.ep : null, balas: a.pj ? a.pj.balas : null });
    if (h.tipo === "senuelo") {
      var hs = R(h.base + a.st.mag * h.p); st.sen = { id: "senuelo", nombre: "Señuelo", bando: "a", sen: 1, hp: hs, maxHp: hs, st: { atk: 0, def: 0, mag: 0, spd: 0, lck: 0 }, est: {}, dur: h.dur };
      ev.push({ t: "senuelo", id: "senuelo", hp: hs, max: hs }); return;
    }
    if (h.tipo === "transmuta") {
      var pv = Math.round(a.st.hp * h.hpCosto), pe = Math.round(a.st.ep * h.epGana), antes = a.pj.ep; setHp(a, hpDe(a) - pv); setEp(a, a.pj.ep + pe);
      ev.push({ t: "dmg", id: a.id, n: pv, hp: hpDe(a), dot: 1 }); ev.push({ t: "ep", id: a.id, ep: a.pj.ep, n: a.pj.ep - antes }); return;
    }
    if (h.tipo === "torreta") { st.torreta = { nivel: 1, dueno: a.id }; ev.push({ t: "torreta", id: "torreta", nv: 1 }); return; }
    if (h.tipo === "mejora_torreta") {
      if (!st.torreta) { ev.push({ t: "txt", s: "No hay torreta." }); return; }
      if (st.torreta.nivel < 6) st.torreta.nivel++; ev.push({ t: "tmejora", id: "torreta", nv: st.torreta.nivel }); return;
    }
    if (h.tipo === "nada") { ev.push({ t: "txt", s: h.msg || "..." }); return; }
    if (h.tipo === "postura") { a.est.defiende = 1; ev.push({ t: "txt", s: a.nombre + " carga un golpe pesado!" }); return; }
    if (h.tipo === "invoca") {
      if (st.e.length >= 5) { ev.push({ t: "txt", s: "Nadie responde." }); return; }
      var ne = cEne(h.invoca, st.nextE++); ne.d = Object.assign({}, ne.d, { xp: 0, oro: 0, drops: [] }); a.invocados = (a.invocados || 0) + 1; st.e.push(ne); renombra(st);
      ev.push({ t: "invoca", id: ne.id, s: ne.nombre + " acude al llamado!" }); return;
    }
    ts = objetivos(st, a, h, plan);
    ts.forEach(function (b) {
      if (h.tipo === "cura") { if (!a.pj) a.curas = (a.curas || 0) + 1; var n = R(a.st.mag * h.p + (h.base || 0)); setHp(b, hpDe(b) + n); ev.push({ t: "cura", id: b.id, n: n, hp: hpDe(b) }); return; }
      if (h.tipo === "buff") { if (h.est) { b.est[h.est[0]] = h.dur || 3; ev.push({ t: "estado", id: b.id, e: h.est[0] }); } return; }
      if (hpDe(b) <= 0) return;
      var golpes = nr || h.golpes || 1, multi = golpes > 1 && h.tipo === "fis" && (h.rafaga || h.anim === "disparo");
      for (k = 0; k < golpes; k++) {
        if (hpDe(b) <= 0 && !multi) break;
        if (falla(a, b, h)) { ev.push({ t: "fallo", id: b.id }); continue; }
        var r = daño(a, b, h.tipo === "drena" ? "mag" : h.tipo, h.p * (h.rafaga ? castigo(a.st.sobre, k) : 1), h.elem, { perfora: h.perfora || (a.st.perfora && h.tipo === "fis") }); aplicarDaño(ev, b, r, h.elem, multi);
        if (h.tipo === "drena" && b.pj) { var q = Math.min(h.drenaEp || 5, b.pj.ep); if (q > 0) { setEp(b, b.pj.ep - q); ev.push({ t: "ep", id: b.id, ep: b.pj.ep, n: -q }); a.robos = a.robos || []; a.robos.push({ c: b, q: q }); } if (a.hp != null) { setHp(a, hpDe(a) + r.n); ev.push({ t: "cura", id: a.id, n: r.n, hp: hpDe(a) }); } }
        if (h.cura && hpDe(a) > 0) { var c2 = R(r.n * h.cura); setHp(a, hpDe(a) + c2); ev.push({ t: "cura", id: a.id, n: c2, hp: hpDe(a) }); }
        if (h.est && hpDe(b) > 0) estado(ev, b, h.est[0], h.est[0] === "aturdido" ? 1 : 3, h.est[1]);
      }
      cierraRafaga(ev, b);
    });
    if (a.pj) { if (h.tipo === "fis") sumaMae(ev, a, claveArma(a.pj)); else if (h.tipo === "mag") sumaMae(ev, a, "magia"); }
    if (h.recarga && a.pj && hpDe(a) > 0) { var nb = Math.min(a.st.cap - a.pj.balas, st.inv.bala || 0); if (nb > 0) { st.inv.bala -= nb; a.pj.balas += nb; ev.push({ t: "balas", id: a.id, balas: a.pj.balas, s: a.nombre + " recarga al instante." }); } }
  }
  function ataqueBasico(st, ev, a, plan) {
    var ts = objetivos(st, a, { obj: "e" }, plan), b = ts[0]; if (!b) return;
    var gun = a.pj && a.st.cap > 0, culata = false, p = 1, tiros = 1, total = 0, raf = gun && a.st.rafaga, tir = gun && a.st.tiro, sf = false;
    if (gun) { if (a.pj.balas > 0) a.pj.balas--; else { culata = true; p = 0.5; } }
    if (raf && !culata) { tiros = Math.min(raf.n, a.pj.balas + 1); a.pj.balas -= tiros - 1; p = raf.p; }
    else if (tir && !culata) { p = tir.p; sf = true; }
    else if (gun && !culata && a.st.doble && a.pj.balas > 0) { a.pj.balas--; tiros = 2; p = 0.75; }
    var rafaga = raf && !culata && tiros > 1;
    var txt = gun ? (culata ? a.nombre + " golpea con la culata." : rafaga ? a.nombre + " abre fuego en ráfaga!" : tir ? a.nombre + " apunta y dispara!" : tiros === 2 ? a.nombre + " dispara dos veces!" : a.nombre + " dispara!") : a.nombre + " ataca!";
    ev.push({ t: "acc", id: a.id, s: txt, anim: gun && !culata ? (rafaga ? "rafaga" : tir ? "apunta" : tiros === 2 ? "disparo2" : "disparo") : "tajo", n: rafaga ? tiros : undefined, cad: rafaga ? .14 : undefined, balas: a.pj ? a.pj.balas : null });
    for (var i = 0; i < tiros; i++) {
      if (!sf && falla(a, b)) { ev.push({ t: "fallo", id: b.id }); continue; }
      var r = daño(a, b, "fis", p * (rafaga ? castigo(a.st.sobre, i) : 1), null, { perfora: a.st.perfora }); aplicarDaño(ev, b, r, null, tiros > 1); total += r.n;
    }
    cierraRafaga(ev, b);
    if (a.pj) sumaMae(ev, a, claveArma(a.pj));
    if (a.pj && a.st.robo && total > 0 && hpDe(a) > 0) { var cu = Math.max(1, R(total * a.st.robo)); setHp(a, hpDe(a) + cu); ev.push({ t: "cura", id: a.id, n: cu, hp: hpDe(a) }); }
  }
  function usarObjeto(st, ev, a, plan) {
    var o = D.OBJ[plan.item]; if (!o || !(st.inv[plan.item] > 0)) { ev.push({ t: "txt", s: "No queda de eso." }); return; }
    var lista = o.uso === "E" ? null : st.a, t = lista && lista.filter(function (c) { return c.id === plan.obj; })[0] || a;
    st.inv[plan.item]--; ev.push({ t: "acc", id: a.id, s: a.nombre + " usa " + o.nombre + ".", anim: o.dano ? "explosion" : "cura" });
    if (o.dano) { vivos(st.e).forEach(function (b) { var n = o.dano, deb = false; if (b.d && (b.d.deb || []).indexOf(o.elem) >= 0) { n = R(n * 1.5); deb = true; } if (b.d && (b.d.res || []).indexOf(o.elem) >= 0) n = R(n * .5); aplicarDaño(ev, b, { n: n, crit: false, deb: deb }, o.elem); }); return; }
    if (o.revive) { if (hpDe(t) > 0) { st.inv[plan.item]++; ev.push({ t: "txt", s: "No hace falta." }); return; } setHp(t, R(t.st.hp / 2)); ev.push({ t: "cura", id: t.id, n: hpDe(t), hp: hpDe(t), revive: 1 }); return; }
    if (hpDe(t) <= 0) { st.inv[plan.item]++; ev.push({ t: "txt", s: "Está fuera de combate." }); return; }
    if (o.hp) { var n = Math.min(o.hp, maxHpDe(t) - hpDe(t)); setHp(t, hpDe(t) + o.hp); ev.push({ t: "cura", id: t.id, n: n, hp: hpDe(t) }); }
    if (o.ep) { setEp(t, t.pj.ep + o.ep); ev.push({ t: "ep", id: t.id, ep: t.pj.ep, n: o.ep }); }
    if (o.cura) o.cura.forEach(function (e) { if (t.est[e]) { delete t.est[e]; ev.push({ t: "estado", id: t.id, e: e, off: 1 }); } });
  }
  var fracDe = function (c) { return hpDe(c) / maxHpDe(c); };
  function renombra(st) {
    var cuenta = {}; st.e.forEach(function (e) { cuenta[e.clave] = (cuenta[e.clave] || 0) + 1; });
    var vistos = {}; st.e.forEach(function (e) { var base = e.d.nombre; if (cuenta[e.clave] > 1) { vistos[e.clave] = (vistos[e.clave] || 0) + 1; e.nombre = base + " " + String.fromCharCode(64 + vistos[e.clave]); } else e.nombre = base; });
  }
  /* IA de enemigos: patrones de jefe, roles (curandero, cazador de heridos, invocador) o acciones al azar */
  function iaEnemigo(st, e) {
    var d = e.d, hid, i, aliados = vivos(st.e), rivales = vivos(st.a);
    if (d.patron) { hid = d.patron[e.turno % d.patron.length]; e.turno++; return { hab: hid }; }
    var cand = d.acc.filter(function (a) {
      var h = a[0] && D.HAB[a[0]]; if (!h || !h.req) return true;
      if (h.req === "aliadoHerido") return (e.curas || 0) < (h.max || 99) && aliados.some(function (x) { return fracDe(x) < 0.7; });
      if (h.req === "pocos") return aliados.length < 4 && (e.invocados || 0) < (h.max || 1);
      return true;
    });
    var tot = 0; cand.forEach(function (a) { tot += a[1]; }); var x = rnd() * tot;
    for (i = 0; i < cand.length; i++) { x -= cand[i][1]; if (x <= 0) { hid = cand[i][0]; break; } }
    e.turno++;
    var plan = hid ? { hab: hid } : { t: "atacar" }, h = hid && D.HAB[hid];
    if (h && h.tipo === "cura") plan.obj = aliados.slice().sort(function (p, q) { return fracDe(p) - fracDe(q); })[0].id;
    else if ((!h || h.obj === "e") && d.foco === "herido" && rivales.length) plan.obj = rivales.slice().sort(function (p, q) { return fracDe(p) - fracDe(q); })[0].id;
    return plan;
  }
  /* IA de los aliados: actúan solos; el jugador solo da órdenes al líder */
  M.iaAliado = function (st, c) {
    var pj = c.pj, amigos = vivos(st.a), rivales = vivos(st.e), lider = st.a[0];
    var frac = function (x) { return hpDe(x) / maxHpDe(x); };
    var usables = M.habilidades(pj).filter(function (h) { return M.puedeUsar(st, c, h); });
    var curas = usables.filter(function (h) { return D.HAB[h].tipo === "cura"; });
    var peor = amigos.slice().sort(function (p, q) { return frac(p) - frac(q); })[0];
    if (peor && frac(peor) < (peor.id === st.lider ? 0.55 : 0.4)) {
      var heridos = amigos.filter(function (x) { return frac(x) < 0.7; }).length, hc = null;
      curas.forEach(function (h) { var o = D.HAB[h].obj; if (!hc || (heridos > 1 && o === "A") || (heridos <= 1 && o === "a")) hc = h; });
      if (hc) return { t: "hab", hab: hc, obj: peor.id };
      var it = frac(peor) < 0.3 && (st.inv.pocion_g || 0) > 0 ? "pocion_g" : (st.inv.pocion || 0) > 0 ? "pocion" : null;
      if (it && frac(peor) < 0.35 && rnd() < 0.8) return { t: "obj", item: it, obj: peor.id };
    }
    var i, h, hb;
    for (i = 0; i < usables.length; i++) {
      h = usables[i]; hb = D.HAB[h];
      if (hb.tipo === "buff" && hb.est && rivales.length && !amigos.some(function (a) { return a.est[hb.est[0]]; }) && (st.jefe || rivales.length > 1 || st.ronda <= 2) && rnd() < 0.75) return { t: "hab", hab: h };
    }
    if (c.st.cap > 0 && pj.balas <= 0 && M.puedeRecargar(st, c)) return { t: "rec" };
    if (frac(c) < 0.25 && rnd() < 0.4) return { t: "def" };
    var reserva = curas.length ? Math.min.apply(null, curas.map(function (x) { return D.HAB[x].ep || 0; })) : 0;
    var ataques = usables.filter(function (x) { var q = D.HAB[x]; return (q.tipo === "fis" || q.tipo === "mag" || q.tipo === "drena") && ((q.ep || 0) === 0 || pj.ep - q.ep >= reserva); });
    var objetivoPara = function (q) {
      var deb = rivales.filter(function (e) { return q && q.elem && e.d && (e.d.deb || []).indexOf(q.elem) >= 0; });
      var l = deb.length ? deb : rivales; return l.slice().sort(function (a, b) { return hpDe(a) - hpDe(b); })[0];
    };
    if (ataques.length && rnd() < 0.78) {
      var varios = rivales.length >= 3, pool = ataques.filter(function (x) { return varios ? D.HAB[x].obj === "E" : true; });
      if (!pool.length) pool = ataques;
      var tot = 0; pool.forEach(function (x) { tot += D.HAB[x].p * (D.HAB[x].obj === "E" ? (varios ? 2 : 0.8) : 1); });
      var r = rnd() * tot, ch = pool[0]; for (i = 0; i < pool.length; i++) { r -= D.HAB[pool[i]].p * (D.HAB[pool[i]].obj === "E" ? (varios ? 2 : 0.8) : 1); if (r <= 0) { ch = pool[i]; break; } }
      var q = D.HAB[ch]; return q.obj === "e" ? { t: "hab", hab: ch, obj: objetivoPara(q).id } : { t: "hab", hab: ch };
    }
    return { t: "atacar", obj: objetivoPara(null).id };
  };
  function ejecutar(st, ev, a, plan) {
    if (!plan) plan = { t: "atacar" };
    if (plan.t === "def") { a.est.defiende = 1; ev.push({ t: "acc", id: a.id, s: a.nombre + " se cubre.", anim: "escudo" }); return; }
    if (plan.t === "hab" || plan.hab) { usarHab(st, ev, a, plan.hab, plan); return; }
    if (plan.t === "obj") { usarObjeto(st, ev, a, plan); return; }
    if (plan.t === "rec") {
      if (!M.puedeRecargar(st, a)) { ev.push({ t: "txt", s: a.nombre + " no puede recargar." }); return; }
      var nb = Math.min(a.st.cap - a.pj.balas, st.inv.bala); st.inv.bala -= nb; a.pj.balas += nb; ev.push({ t: "acc", id: a.id, s: a.nombre + " recarga el arma.", anim: "recarga", balas: a.pj.balas }); return;
    }
    if (plan.t === "huir") {
      if (st.sinHuir) { ev.push({ t: "txt", s: "¡No hay escapatoria!" }); return; }
      var pa = vivos(st.a), pe = vivos(st.e), sa = Math.max.apply(null, pa.map(function (c) { return c.st.spd; })), se = Math.max.apply(null, pe.map(function (c) { return c.st.spd; }));
      var ok = rnd() < clamp(0.55 + (sa - se) * 0.03, 0.15, 0.9);
      ev.push({ t: "acc", id: a.id, s: ok ? "¡El grupo logra huir!" : "¡No se puede huir!", anim: "huir" }); if (ok) st.fin = "huida"; return;
    }
    ataqueBasico(st, ev, a, plan);
  }
  function revisaFin(st, ev) {
    if (st.fin) return true;
    if (!vivos(st.e).length) { st.fin = "victoria"; ev.push({ t: "fin", r: "victoria" }); return true; }
    var L = st.a.filter(function (c) { return c.id === st.lider; })[0];
    if (!vivos(st.a).length || (L && hpDe(L) <= 0)) { st.fin = "derrota"; ev.push({ t: "fin", r: "derrota" }); return true; }
    return false;
  }
  /* la torreta dispara sola una vez por ronda, hasta que termina el combate; sus disparos dependen del nivel */
  function tiroTorreta(st, ev) {
    var T = st.torreta; if (!T) return; var due = st.a.filter(function (c) { return c.id === T.dueno; })[0], N = D.TORRETA[T.nivel], i;
    if (!due) { st.torreta = null; ev.push({ t: "tfin", id: "torreta" }); return; }
    var fijo = null;
    if (N.todos) {
      /* artillería: primero salen los disparos y luego caen todos los impactos */
      var r0 = vivos(st.e); if (!r0.length) return;
      for (i = 0; i < N.tiros; i++) ev.push({ t: "ttiro", id: "torreta", nv: T.nivel, todos: r0.map(function (c) { return c.id; }), lanza: 1 });
      for (i = 0; i < N.tiros; i++) {
        var rv2 = vivos(st.e); if (!rv2.length) break;
        ev.push({ t: "ttiro", id: "torreta", nv: T.nivel, todos: rv2.map(function (c) { return c.id; }), impacto: 1 });
        rv2.forEach(function (b) { var r = daño(due, b, "fis", N.p, null, { perfora: N.perfora }); aplicarDaño(ev, b, r, null); });
      }
      return;
    }
    for (i = 0; i < N.tiros; i++) {
      var rv = vivos(st.e); if (!rv.length) break;
      /* niveles 1 a 3: ráfaga sobre un mismo enemigo mientras siga vivo */
      var b = (T.nivel <= 3 && fijo && hpDe(fijo) > 0) ? fijo : rv[Math.floor(rnd() * rv.length)]; fijo = b;
      ev.push({ t: "ttiro", id: "torreta", nv: T.nivel, a: b.id, rafaga: T.nivel >= 2 && T.nivel <= 3 ? 1 : 0 });
      var r2 = daño(due, b, "fis", N.p, null, { perfora: N.perfora }); aplicarDaño(ev, b, r2, null);
    }
  }
  /* una ronda completa. planes: {id: plan} de los aliados vivos */
  M.resolverRonda = function (st, planes) {
    var ev = [], acts = [], i;
    var sor = st.ronda === 0 ? st.sorpresa : null;
    st.ronda++; vivos(st.a).forEach(function (c) { delete c.est.defiende; });
    if (sor) ev.push({ t: "txt", s: sor === "a" ? "¡Ataque sorpresa! Los enemigos no reaccionan." : "¡Los enemigos atacan primero!" });
    vivos(st.e).forEach(function (c) { delete c.est.defiende; });
    vivos(st.a).forEach(function (c) { var p = planes[c.id], auto = !p && c.id !== st.lider; acts.push({ c: c, plan: p || { t: "atacar" }, auto: auto, prio: p && p.t === "def" ? 1 : 0 }); });
    vivos(st.e).forEach(function (c) { if (sor === "a") return; acts.push({ c: c, plan: iaEnemigo(st, c), prio: sor === "e" ? 5 : 0 }); });
    acts.forEach(function (x) { x.v = x.c.st.spd * (0.85 + rnd() * 0.3); });
    acts.sort(function (p, q) { return q.prio - p.prio || q.v - p.v; });
    for (i = 0; i < acts.length; i++) {
      var x = acts[i], c = x.c; if (hpDe(c) <= 0) continue;
      if (c.est.aturdido) { delete c.est.aturdido; ev.push({ t: "txt", s: c.nombre + " está aturdido." }); ev.push({ t: "estado", id: c.id, e: "aturdido", off: 1 }); continue; }
      if (x.auto) x.plan = M.iaAliado(st, c);
      ejecutar(st, ev, c, x.plan);
      if (revisaFin(st, ev)) return ev;
    }
    /* fin de ronda: torreta, señuelo, venenos y duración de estados */
    if (st.torreta) { tiroTorreta(st, ev); if (revisaFin(st, ev)) return ev; }
    if (st.sen) { st.sen.dur--; if (st.sen.hp <= 0) st.sen = null; else if (st.sen.dur <= 0) { st.sen = null; ev.push({ t: "sfin", id: "senuelo" }); } }
    vivos(st.a).concat(vivos(st.e)).forEach(function (c) {
      ["veneno", "quemadura"].forEach(function (k) { if (c.est[k] && hpDe(c) > 0) { var n = Math.max(1, R(maxHpDe(c) * (k === "veneno" ? 0.06 : 0.05))); setHp(c, hpDe(c) - n); ev.push({ t: "dmg", id: c.id, n: n, hp: hpDe(c), elem: k, dot: 1 }); if (hpDe(c) <= 0) { c.est = {}; ev.push({ t: "muere", id: c.id }); } } });
      ["veneno", "quemadura", "defup", "atkup", "cegado"].forEach(function (k) { if (c.est[k]) { c.est[k]--; if (c.est[k] <= 0) { delete c.est[k]; ev.push({ t: "estado", id: c.id, e: k, off: 1 }); } } });
    });
    revisaFin(st, ev); return ev;
  };
  /* recompensas tras victoria */
  /* un solo actor ejecuta una acción, sin IA, sin turnos y sin cierre del combate (lo usa el Taller de Éter) */
  M.ejecutarSolo = function (st, c, plan) { var ev = []; ejecutar(st, ev, c, plan); if (st.torreta && plan && (plan.hab === "torreta" || plan.hab === "mejorar_torreta")) tiroTorreta(st, ev); return ev; };
  M.recompensa = function (st) {
    var xp = 0, oro = 0, drops = {}; st.e.forEach(function (e) { xp += e.d.xp; oro += e.d.oro; (e.d.drops || []).forEach(function (d) { if (rnd() < d[1]) drops[d[0]] = (drops[d[0]] || 0) + (d[2] || 1); }); });
    return { xp: xp, oro: oro, drops: drops };
  };
  M.finCombate = function (st, party) {
    party.forEach(function (pj) { pj.estados = {}; if (pj.hp <= 0) pj.hp = 1; });
  };
  M.elegirEncuentro = function (zona) {
    var t = D.ENCUENTROS[zona], tot = 0, i; t.forEach(function (x) { tot += x[1]; }); var r = rnd() * tot;
    for (i = 0; i < t.length; i++) { r -= t[i][1]; if (r <= 0) return t[i][0].slice(); } return t[0][0].slice();
  };
  E.Motor = M;
  if (typeof module !== "undefined") module.exports = M;
})(typeof window !== "undefined" ? window : globalThis);
