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
  M.stats = function (pj) {
    var d = D.PERSONAJES[pj.id], n = pj.nivel - 1, b = d.base, c = d.crece, s = {};
    ["hp", "ep", "atk", "def", "mag", "spd", "lck"].forEach(function (k) { s[k] = R(b[k] + c[k] * n); });
    s.cap = 0;
    ["arma", "armadura", "acc"].forEach(function (sl) {
      var e = pj.eq[sl] && D.EQ[pj.eq[sl]]; if (!e) return;
      if (e.atk) s.atk += e.atk; if (e.def) s.def += e.def; if (e.hp) s.hp += e.hp; if (e.ep) s.ep += e.ep; if (e.spd) s.spd += e.spd; if (e.lck) s.lck += e.lck; if (e.mag) s.mag += e.mag; if (e.cap) s.cap = e.cap;
    });
    return s;
  };
  M.nuevoPJ = function (id, nivel) {
    var d = D.PERSONAJES[id], pj = { id: id, nombre: d.nombre, nivel: nivel || 1, xp: 0, eq: JSON.parse(JSON.stringify(d.eq)), estados: {} };
    var s = M.stats(pj); pj.hp = s.hp; pj.ep = s.ep; pj.balas = s.cap; return pj;
  };
  M.habilidades = function (pj) { return D.PERSONAJES[pj.id].hab.filter(function (h) { return h[1] <= pj.nivel; }).map(function (h) { return h[0]; }); };
  /* suma xp; devuelve lista de mensajes de subida */
  M.ganarXp = function (pj, xp) {
    var msgs = []; if (pj.nivel >= D.NIVEL_MAX) return msgs; pj.xp += xp;
    while (pj.nivel < D.NIVEL_MAX && pj.xp >= D.xpNecesaria(pj.nivel)) {
      var a = M.stats(pj); pj.xp -= D.xpNecesaria(pj.nivel); pj.nivel++; var b = M.stats(pj);
      pj.hp += b.hp - a.hp; pj.ep += b.ep - a.ep;
      var nuevas = D.PERSONAJES[pj.id].hab.filter(function (h) { return h[1] === pj.nivel; }).map(function (h) { return D.HAB[h[0]].nombre; });
      msgs.push({ nivel: pj.nivel, hp: b.hp - a.hp, ep: b.ep - a.ep, atk: b.atk - a.atk, def: b.def - a.def, mag: b.mag - a.mag, nuevas: nuevas });
    }
    if (pj.nivel >= D.NIVEL_MAX) pj.xp = 0; return msgs;
  };
  M.descanso = function (pj) { var s = M.stats(pj); pj.hp = s.hp; pj.ep = s.ep; pj.balas = s.cap; pj.estados = {}; };

  /* ---------- combate ---------- */
  function cPJ(pj) { return { id: pj.id, nombre: pj.nombre, bando: "a", pj: pj, st: M.stats(pj), est: {}, def: 0 }; }
  function cEne(clave, idx) {
    var d = D.ENEMIGOS[clave]; return { id: "e" + idx, clave: clave, nombre: d.nombre, bando: "e", d: d, hp: d.hp, maxHp: d.hp, ep: 99, st: { atk: d.atk, def: d.def, mag: d.mag, spd: d.spd, lck: d.lck }, est: {}, turno: 0, sprite: d.sprite };
  }
  M.nuevoCombate = function (party, enemigos, inv, opts) {
    opts = opts || {}; var cont = {}, lista = enemigos.map(function (k) { cont[k] = (cont[k] || 0) + 1; return k; });
    var es = lista.map(function (k, i) { return cEne(k, i); });
    var tot = {}; lista.forEach(function (k) { tot[k] = (tot[k] || 0) + 1; }); var vistos = {};
    es.forEach(function (e) { if (tot[e.clave] > 1) { vistos[e.clave] = (vistos[e.clave] || 0) + 1; e.nombre += " " + String.fromCharCode(64 + vistos[e.clave]); } });
    return { a: party.map(cPJ), e: es, inv: inv, ronda: 0, jefe: !!opts.jefe, sinHuir: !!opts.jefe, fin: null };
  };
  var vivos = function (l) { return l.filter(function (c) { return c.pj ? c.pj.hp > 0 : c.hp > 0; }); };
  var hpDe = function (c) { return c.pj ? c.pj.hp : c.hp; };
  var maxHpDe = function (c) { return c.pj ? c.st.hp : c.maxHp; };
  function setHp(c, v) { v = clamp(v, 0, maxHpDe(c)); if (c.pj) c.pj.hp = v; else c.hp = v; }
  var epDe = function (c) { return c.pj ? c.pj.ep : c.ep; };
  function setEp(c, v) { if (c.pj) c.pj.ep = clamp(v, 0, c.st.ep); }
  M.hp = hpDe; M.maxHp = maxHpDe; M.vivos = vivos;
  M.puedeUsar = function (st, c, hid) {
    var h = D.HAB[hid]; if (!h) return false;
    if ((h.ep || 0) > epDe(c)) return false;
    if ((h.balas || 0) > 0 && (!c.pj || c.pj.balas < h.balas)) return false; return true;
  };
  M.puedeRecargar = function (st, c) { return !!(c.pj && c.st.cap > 0 && c.pj.balas < c.st.cap && (st.inv.cartucho || 0) > 0); };
  M.tieneArmaFuego = function (c) { return !!(c.pj && c.st.cap > 0); };

  function defensa(c, mag) { var d = c.st.def * (c.est.defup ? 1.5 : 1); return mag ? d * 0.5 : d; }
  function ataqueV(c, tipo) { var a = (tipo === "mag" ? c.st.mag : c.st.atk) * (c.est.atkup ? 1.35 : 1); return a; }
  function daño(a, b, tipo, p, elem, o) {
    o = o || {}; var base = ataqueV(a, tipo) * p * (0.9 + rnd() * 0.2) - defensa(b, tipo === "mag") * 0.6;
    var crit = !o.sinCrit && rnd() < 0.05 + a.st.lck * 0.004; if (crit) base *= 1.5;
    var deb = false, res = false;
    if (elem && b.d) { if ((b.d.deb || []).indexOf(elem) >= 0) { base *= 1.5; deb = true; } if ((b.d.res || []).indexOf(elem) >= 0) { base *= 0.5; res = true; } }
    if (b.est.defiende) base *= 0.5;
    return { n: Math.max(1, R(base)), crit: crit, deb: deb, res: res };
  }
  function falla(a, b, h) { if (h && h.sinFallo) return false; return rnd() < clamp(0.03 + (b.st.spd - a.st.spd) * 0.012, 0.02, 0.22); }

  function aplicarDaño(ev, b, r, elem) {
    setHp(b, hpDe(b) - r.n); ev.push({ t: "dmg", id: b.id, n: r.n, hp: hpDe(b), crit: r.crit, deb: r.deb, res: r.res, elem: elem });
    if (hpDe(b) <= 0) { b.est = {}; ev.push({ t: "muere", id: b.id }); }
  }
  function estado(ev, c, nom, dur, prob, esJefeRes) {
    if (hpDe(c) <= 0) return; var p = prob; if (c.d && c.d.resEst != null && nom !== "defup" && nom !== "atkup") p *= c.d.resEst;
    if (rnd() >= p) return; if (c.est[nom] && c.est[nom] >= dur) return; c.est[nom] = dur; ev.push({ t: "estado", id: c.id, e: nom });
  }
  function objetivos(st, a, h, plan) {
    var amigos = a.bando === "a" ? st.a : st.e, rivales = a.bando === "a" ? st.e : st.a, o = h.obj || "e";
    if (o === "y") return [a]; if (o === "A") return vivos(amigos); if (o === "E") return vivos(rivales);
    var lista = o === "a" ? amigos : rivales, t = plan && plan.obj ? lista.filter(function (c) { return c.id === plan.obj; })[0] : null;
    if (t && (hpDe(t) > 0 || h.revive)) return [t]; var v = vivos(lista); return v.length ? [v[Math.floor(rnd() * v.length)]] : [];
  }
  function usarHab(st, ev, a, hid, plan) {
    var h = D.HAB[hid], ts, i, k;
    if (a.pj) { if ((h.ep || 0) > 0) { setEp(a, a.pj.ep - h.ep); } if (h.balas) a.pj.balas = Math.max(0, a.pj.balas - h.balas); }
    ev.push({ t: "acc", id: a.id, s: a.nombre + " usa " + h.nombre + "!", anim: h.anim, ep: a.pj ? a.pj.ep : null, balas: a.pj ? a.pj.balas : null });
    if (h.tipo === "nada") { ev.push({ t: "txt", s: h.msg || "..." }); return; }
    ts = objetivos(st, a, h, plan);
    ts.forEach(function (b) {
      if (h.tipo === "cura") { var n = R(a.st.mag * h.p + (h.base || 0)); setHp(b, hpDe(b) + n); ev.push({ t: "cura", id: b.id, n: n, hp: hpDe(b) }); return; }
      if (h.tipo === "buff") { if (h.est) { b.est[h.est[0]] = h.dur || 3; ev.push({ t: "estado", id: b.id, e: h.est[0] }); } return; }
      if (hpDe(b) <= 0) return;
      var golpes = h.golpes || 1;
      for (k = 0; k < golpes; k++) {
        if (hpDe(b) <= 0) break;
        if (falla(a, b, h)) { ev.push({ t: "fallo", id: b.id }); continue; }
        var r = daño(a, b, h.tipo === "drena" ? "mag" : h.tipo, h.p, h.elem); aplicarDaño(ev, b, r, h.elem);
        if (h.tipo === "drena" && b.pj) { var q = Math.min(h.drenaEp || 5, b.pj.ep); if (q > 0) { setEp(b, b.pj.ep - q); ev.push({ t: "ep", id: b.id, ep: b.pj.ep, n: -q }); } if (a.hp != null) { setHp(a, hpDe(a) + r.n); ev.push({ t: "cura", id: a.id, n: r.n, hp: hpDe(a) }); } }
        if (h.cura && a.hp != null) { var c2 = R(r.n * h.cura); setHp(a, hpDe(a) + c2); ev.push({ t: "cura", id: a.id, n: c2, hp: hpDe(a) }); }
        if (h.est && hpDe(b) > 0) estado(ev, b, h.est[0], h.est[0] === "aturdido" ? 1 : 3, h.est[1]);
      }
    });
  }
  function ataqueBasico(st, ev, a, plan) {
    var ts = objetivos(st, a, { obj: "e" }, plan), b = ts[0]; if (!b) return;
    var gun = a.pj && a.st.cap > 0, culata = false, p = 1;
    if (gun) { if (a.pj.balas > 0) a.pj.balas--; else { culata = true; p = 0.5; } }
    var txt = gun ? (culata ? a.nombre + " golpea con la culata." : a.nombre + " dispara!") : a.nombre + " ataca!";
    ev.push({ t: "acc", id: a.id, s: txt, anim: gun && !culata ? "disparo" : "tajo", balas: a.pj ? a.pj.balas : null });
    if (falla(a, b)) { ev.push({ t: "fallo", id: b.id }); return; }
    var r = daño(a, b, "fis", p, null); aplicarDaño(ev, b, r, null);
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
  function iaEnemigo(st, e) {
    var d = e.d, hid;
    if (d.patron) { hid = d.patron[e.turno % d.patron.length]; e.turno++; return { hab: hid }; }
    var tot = 0, i; d.acc.forEach(function (a) { tot += a[1]; }); var x = rnd() * tot;
    for (i = 0; i < d.acc.length; i++) { x -= d.acc[i][1]; if (x <= 0) { hid = d.acc[i][0]; break; } }
    e.turno++; return hid ? { hab: hid } : { t: "atacar" };
  }
  function ejecutar(st, ev, a, plan) {
    if (!plan) plan = { t: "atacar" };
    if (plan.t === "def") { a.est.defiende = 1; ev.push({ t: "acc", id: a.id, s: a.nombre + " se cubre.", anim: "escudo" }); return; }
    if (plan.t === "hab" || plan.hab) { usarHab(st, ev, a, plan.hab, plan); return; }
    if (plan.t === "obj") { usarObjeto(st, ev, a, plan); return; }
    if (plan.t === "rec") {
      if (!M.puedeRecargar(st, a)) { ev.push({ t: "txt", s: a.nombre + " no puede recargar." }); return; }
      st.inv.cartucho--; a.pj.balas = a.st.cap; ev.push({ t: "acc", id: a.id, s: a.nombre + " recarga el arma.", anim: "recarga", balas: a.pj.balas }); return;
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
    if (!vivos(st.a).length) { st.fin = "derrota"; ev.push({ t: "fin", r: "derrota" }); return true; }
    return false;
  }
  /* una ronda completa. planes: {id: plan} de los aliados vivos */
  M.resolverRonda = function (st, planes) {
    var ev = [], acts = [], i;
    st.ronda++; vivos(st.a).forEach(function (c) { delete c.est.defiende; });
    vivos(st.e).forEach(function (c) { delete c.est.defiende; });
    vivos(st.a).forEach(function (c) { var p = planes[c.id] || { t: "atacar" }; acts.push({ c: c, plan: p, prio: p.t === "def" ? 1 : 0 }); });
    vivos(st.e).forEach(function (c) { acts.push({ c: c, plan: iaEnemigo(st, c), prio: 0 }); });
    acts.forEach(function (x) { x.v = x.c.st.spd * (0.85 + rnd() * 0.3); });
    acts.sort(function (p, q) { return q.prio - p.prio || q.v - p.v; });
    for (i = 0; i < acts.length; i++) {
      var x = acts[i], c = x.c; if (hpDe(c) <= 0) continue;
      if (c.est.aturdido) { delete c.est.aturdido; ev.push({ t: "txt", s: c.nombre + " está aturdido." }); ev.push({ t: "estado", id: c.id, e: "aturdido", off: 1 }); continue; }
      ejecutar(st, ev, c, x.plan);
      if (revisaFin(st, ev)) return ev;
    }
    /* fin de ronda: venenos y duración de estados */
    vivos(st.a).concat(vivos(st.e)).forEach(function (c) {
      ["veneno", "quemadura"].forEach(function (k) { if (c.est[k] && hpDe(c) > 0) { var n = Math.max(1, R(maxHpDe(c) * (k === "veneno" ? 0.06 : 0.05))); setHp(c, hpDe(c) - n); ev.push({ t: "dmg", id: c.id, n: n, hp: hpDe(c), elem: k, dot: 1 }); if (hpDe(c) <= 0) { c.est = {}; ev.push({ t: "muere", id: c.id }); } } });
      ["veneno", "quemadura", "defup", "atkup"].forEach(function (k) { if (c.est[k]) { c.est[k]--; if (c.est[k] <= 0) { delete c.est[k]; ev.push({ t: "estado", id: c.id, e: k, off: 1 }); } } });
    });
    revisaFin(st, ev); return ev;
  };
  /* recompensas tras victoria */
  M.recompensa = function (st) {
    var xp = 0, oro = 0, drops = {}; st.e.forEach(function (e) { xp += e.d.xp; oro += e.d.oro; (e.d.drops || []).forEach(function (d) { if (rnd() < d[1]) drops[d[0]] = (drops[d[0]] || 0) + 1; }); });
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
