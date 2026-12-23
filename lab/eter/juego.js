/* Éter: motor del juego (exploración, diálogos, menús, combate, tiendas y guardado). */
(function () {
  "use strict";
  var E = window.Eter, A = E.Arte, D = E.Datos, Mo = E.Motor, Mp = E.Mapas.M, G = E.Guion, Au = E.Audio;
  var cv = document.getElementById("ec"), g = cv.getContext("2d");
  var W = 320, H = 180, TS = 16;
  g.imageSmoothingEnabled = false;
  var VERSION = "0.9.6"; // sube con cada tanda de cambios (ver CLAUDE.md)
  var S = null, modo = "titulo", ui = [], tiempo = 0, pausa = false;
  var rnd = Math.random, clamp = function (x, a, b) { return Math.max(a, Math.min(b, x)); };
  var tmpC = A.mk(160, 140), tmpG = tmpC.getContext("2d");

  /* ---------- entrada ---------- */
  var KEYMAP = { ArrowUp: "up", w: "up", W: "up", ArrowDown: "down", s: "down", S: "down", ArrowLeft: "left", a: "left", A: "left", ArrowRight: "right", d: "right", D: "right", Enter: "ok", z: "ok", Z: "ok", " ": "ok", Escape: "cancel", x: "cancel", X: "cancel", Backspace: "cancel", m: "menu", M: "menu" };
  var DIRS = { up: 1, down: 1, left: 1, right: 1 };
  var held = {}, cola = [], ordenDir = [];
  function pulsa(tok) { if (held[tok]) return; held[tok] = { t: 0, r: 0 }; cola.push(tok); if (DIRS[tok]) { ordenDir = ordenDir.filter(function (x) { return x !== tok; }); ordenDir.push(tok); } }
  function suelta(tok) { delete held[tok]; ordenDir = ordenDir.filter(function (x) { return x !== tok; }); }
  window.addEventListener("keydown", function (e) { if ((e.key === "F5" || e.key === "F9") && !e.ctrlKey && !e.metaKey) { e.preventDefault(); if (e.repeat) return; if (modo === "mapa" && mapa && !ui.length && !modoMapaBloqueo && !P.mov) { if (e.key === "F5") { if (guardar("rapido")) { Au.sfx("guardar"); toastMsg("Guardado rápido"); } } else { var dq = leerSlot("rapido"); if (dq) { cargarDatos(dq); empezar(false); } else toastMsg("No hay guardado rápido"); } } return; } if (e.ctrlKey || e.metaKey || e.altKey) return; var t = KEYMAP[e.key]; if (!t) return; if ((e.key === "Enter" || e.key === " ") && e.target && e.target.closest && e.target.closest("button,a,input,select,textarea")) return; e.preventDefault(); Au.init(); pulsa(t); });
  window.addEventListener("keyup", function (e) { var t = KEYMAP[e.key]; if (t) suelta(t); });
  window.addEventListener("blur", function () { Object.keys(held).forEach(suelta); });
  /* los navegadores bloquean el audio hasta el primer toque o tecla: cualquiera de ellos lo activa */
  ["pointerdown", "touchend", "click", "keydown"].forEach(function (ev) { document.addEventListener(ev, function () { Au.init(); }, { passive: true }); });
  document.addEventListener("visibilitychange", function () { if (!document.hidden && Au.ctx && Au.ctx.state === "suspended") Au.init(); });
  document.querySelectorAll("[data-k]").forEach(function (b) {
    var k = b.getAttribute("data-k");
    b.addEventListener("pointerdown", function (e) { e.preventDefault(); Au.init(); try { b.setPointerCapture(e.pointerId); } catch (x) {} b.classList.add("on"); pulsa(k); });
    var fin = function (e) { b.classList.remove("on"); suelta(k); };
    b.addEventListener("pointerup", fin); b.addEventListener("pointercancel", fin); b.addEventListener("lostpointercapture", fin);
    b.addEventListener("contextmenu", function (e) { e.preventDefault(); });
  });
  function leer(dt) {
    Object.keys(held).forEach(function (k) { if (!DIRS[k]) return; var h = held[k]; h.t += dt; if (h.t > 0.32) { h.r += dt; if (h.r > 0.1) { h.r = 0; cola.push(k); } } });
    var c = cola; cola = []; return c;
  }
  function dirHeld() { return ordenDir.length ? ordenDir[ordenDir.length - 1] : null; }

  /* ---------- dibujo básico ---------- */
  function txt(s, x, y, c, esc) { return A.texto(g, s, x, y, c || "5", esc); }
  function txtD(s, x, y, c) { txt(s, x + 1, y + 1, "0"); return txt(s, x, y, c); }
  function txtC(s, y, c, esc) { var w = A.ancho(s) * (esc || 1); txt(s, Math.round((W - w) / 2), y, c, esc); }
  function ventana(x, y, w, h, hl) {
    g.fillStyle = "rgba(8,10,28,.97)"; g.fillRect(x, y, w, h);
    g.fillStyle = hl ? "#00e5ff" : "#4b568f"; g.fillRect(x + 1, y, w - 2, 1); g.fillRect(x + 1, y + h - 1, w - 2, 1); g.fillRect(x, y + 1, 1, h - 2); g.fillRect(x + w - 1, y + 1, 1, h - 2);
    g.fillStyle = hl ? "#0097ad" : "#2e3560"; g.fillRect(x + 2, y + 1, w - 4, 1); g.fillRect(x + 2, y + h - 2, w - 4, 1); g.fillRect(x + 1, y + 2, 1, h - 4); g.fillRect(x + w - 2, y + 2, 1, h - 4);
  }
  function barra(x, y, w, h, v, mx, c, bg) { g.fillStyle = bg || "#1c2038"; g.fillRect(x, y, w, h); var a = Math.round(w * clamp(v / Math.max(1, mx), 0, 1)); g.fillStyle = A.col(c); g.fillRect(x, y, a, h); }
  function nombreObj(id) { var o = D.OBJ[id] || D.EQ[id] || { nombre: id }, lv = typeof S !== "undefined" && S && S.mej && S.mej[id]; return o.nombre + (lv ? " +" + lv : ""); }
  function toastMsg(s) { toast = { s: s, t: 2.4 }; }
  var toast = null;

  /* ---------- partida ---------- */
  function nuevaPartida() {
    S = { v: 1, party: [Mo.nuevoPJ("maren", 1)], inv: { pocion: 3, bala: 24 }, oro: 30, f: {}, mapa: "brasa", x: 17, y: 15, d: "up", obj: "", cambios: [], pasos: 0, tiempo: 0, pe: 0, mej: {}, vistos: {} };
    Mo.setMej(S.mej);
  }
  function resumenSlot(d) { if (!d) return "- vacío -"; var s = d.S, m = Mp[s.mapa]; return "Nv " + s.party[0].nivel + " · " + (m ? m.nombre : s.mapa) + " · " + fmtTiempo(s.tiempo); }
  function fmtTiempo(t) { t = Math.floor(t); var h = Math.floor(t / 3600), m = Math.floor(t / 60) % 60; return h + ":" + (m < 10 ? "0" : "") + m; }
  function guardar(slot) {
    if (MODO_LAB) return;
    try { localStorage.setItem("eter_" + slot, JSON.stringify({ v: 1, t: Date.now(), S: { v: 1, party: S.party, reserva: S.reserva, mej: S.mej, vistos: S.vistos, inv: S.inv, oro: S.oro, f: S.f, mapa: S.mapa, x: P.x, y: P.y, d: P.d, obj: S.obj, cambios: S.cambios, pasos: S.pasos, tiempo: S.tiempo } })); return true; } catch (e) { return false; }
  }
  function leerSlot(slot) { try { var d = JSON.parse(localStorage.getItem("eter_" + slot)); return d && d.v === 1 && d.S && d.S.party ? d : null; } catch (e) { return null; } }
  function ultimoSlot() { var mejor = null; ["auto", "rapido", "1", "2", "3", "4", "5"].forEach(function (k) { var d = leerSlot(k); if (d && (!mejor || d.t > mejor.t)) mejor = d; }); return mejor; }
  var TOMO_VIEJO = { tomo_brasas: "tomo_poder", tomo_cantos: "tomo_eter", tomo_tormenta: "tomo_cargador", pistola_hierro: "rifle_auto" };
  function migraTomos(o) { Object.keys(TOMO_VIEJO).forEach(function (k) { if (o && o[k] != null) { o[TOMO_VIEJO[k]] = (o[TOMO_VIEJO[k]] || 0) + o[k]; delete o[k]; } }); }
  function cargarDatos(d) { S = JSON.parse(JSON.stringify(d.S)); migraTomos(S.inv); if (S.inv.cartucho != null) { S.inv.bala = (S.inv.bala || 0) + S.inv.cartucho * 6; delete S.inv.cartucho; } migraTomos(S.mej); var pjs = S.party.concat(Object.keys(S.reserva || {}).map(function (k) { return S.reserva[k]; })); pjs.forEach(function (p) { if (p.eq && TOMO_VIEJO[p.eq.tomo]) p.eq.tomo = TOMO_VIEJO[p.eq.tomo]; if (p.eq && TOMO_VIEJO[p.eq.arma]) p.eq.arma = TOMO_VIEJO[p.eq.arma]; if (p.mae) delete p.mae.magia; }); S.party.forEach(function (p) { p.estados = {}; }); S.mej = S.mej || {}; S.vistos = S.vistos || {}; Mo.setMej(S.mej); }
  var OPC = (function () { var o = { mus: 10, sfx: 10, vib: 1, cont: 0, red: 0 }; try { var d = JSON.parse(localStorage.getItem("eter_opc")); if (d) Object.keys(o).forEach(function (k) { if (typeof d[k] === "number") o[k] = d[k]; }); } catch (e) {} return o; })();
  function guardaOpc() { try { localStorage.setItem("eter_opc", JSON.stringify(OPC)); } catch (e) {} }
  function aplicaOpc() { Au.vol(OPC.mus / 10, OPC.sfx / 10); cv.style.filter = OPC.cont ? "contrast(1.3) saturate(1.25) brightness(1.06)" : ""; }
  aplicaOpc();
  function vibra(n) { if (OPC.vib && navigator.vibrate) { try { navigator.vibrate(n); } catch (e) {} } }
  function sonidoPref() { try { return localStorage.getItem("eter_sonido") !== "0"; } catch (e) { return true; } }
  function guardaSonido(b) { try { localStorage.setItem("eter_sonido", b ? "1" : "0"); } catch (e) {} }

  /* ---------- widgets (pila) ---------- */
  function quita(w) { var i = ui.indexOf(w); if (i >= 0) ui.splice(i, 1); }
  function Lista(o) {
    var w = { sel: o.sel || 0, off: 0, o: o };
    w.items = o.items;
    w.cols = o.cols || 1; w.filas = o.filas || 6;
    w.entrada = function (k) {
      var n = w.items.length, c = w.cols, s = w.sel;
      if (k === "up") { s -= c; if (s < 0) s = c > 1 ? s + Math.ceil(n / c) * c : n - 1; if (s >= n) s = n - 1; }
      else if (k === "down") { s += c; if (s >= n) s = c > 1 ? s % c : 0; if (s >= n) s = n - 1; }
      else if (k === "left" && c > 1) { if (s % c > 0) s--; }
      else if (k === "right" && c > 1) { if (s % c < c - 1 && s + 1 < n) s++; }
      else if (k === "ok") { var it = w.items[s]; if (it && !it.off) { Au.sfx("ok"); if (o.onOk) o.onOk(s, w); } else Au.sfx("error"); return; }
      else if (k === "cancel") { if (o.onCancel) { Au.sfx("cancel"); o.onCancel(w); } return; }
      else return;
      if (s !== w.sel) { w.sel = s; Au.sfx("mover"); if (o.onMove) o.onMove(s, w); }
    };
    w.dib = function () {
      var x = o.x, y = o.y, ww = o.w, hh = o.h || (w.filas * 11 + 8 + (o.titulo ? 12 : 0));
      if (!o.sinMarco) ventana(x, y, ww, hh, o.hl);
      var ty = y + 4; if (o.titulo) { txt(o.titulo, x + 6, ty, "c"); ty += 12; }
      var cw = Math.floor((ww - 8) / w.cols), fil = Math.ceil(w.items.length / w.cols), vis = Math.max(1, Math.floor((hh - (ty - y) - 4) / 11));
      var fs = Math.floor(w.sel / w.cols); if (fs < w.off) w.off = fs; if (fs >= w.off + vis) w.off = fs - vis + 1;
      for (var i = 0; i < w.items.length; i++) {
        var r = Math.floor(i / w.cols), cc = i % w.cols; if (r < w.off || r >= w.off + vis) continue;
        var it = w.items[i], px = x + 4 + cc * cw, py = ty + (r - w.off) * 11, col = it.off ? "3" : (i === w.sel ? "w" : "5");
        if (i === w.sel) { var pu = 0.22 + 0.1 * Math.sin(tiempo * 8); g.fillStyle = "rgba(0,229,255," + pu + ")"; g.fillRect(px - 2, py - 1, cw - 3, 11); g.fillStyle = "#00e5ff"; g.fillRect(px - 2, py - 1, 2, 11); txt("▶", px + 1, py, "y"); }
        txt(it.t, px + 9, py, i === w.sel && !it.off ? "y" : it.c && !it.off ? it.c : col);
        if (it.der != null) txt(String(it.der), px + cw - 8 - A.ancho(String(it.der)), py, it.off ? "3" : "4");
      }
      if (fil > vis) { if (w.off > 0) txt("▲", x + ww - 10, ty - 1, "4"); if (w.off + vis < fil) txt("▼", x + ww - 10, y + hh - 12, "4"); }
      if (o.desc) { var it2 = w.items[w.sel]; if (it2 && it2.desc) { o.desc(it2); } }
    };
    ui.push(w); return w;
  }
  function descBar(s) { var y = modo === "combate" ? 4 : H - 18; ventana(4, y, W - 8, 14, 1); txt(s, 10, y + 3, "5"); }
  function pagina(lineas, cb, titulo) {
    var w = { entrada: function (k) { if (k === "ok" || k === "cancel") { Au.sfx("ok"); quita(w); if (cb) cb(); } } };
    w.dib = function () { var h = lineas.length * 11 + 12 + (titulo ? 12 : 0), y = modo === "combate" ? Math.min(H - h - 2, 116) : Math.round((H - h) / 2); ventana(30, y, W - 60, h, 1); var ty = y + 6; if (titulo) { txtC(titulo, ty, "l"); ty += 12; } lineas.forEach(function (l, i) { txt(l, 40, ty + i * 11, "5"); }); if (Math.floor(tiempo * 2) % 2) txt("▼", W - 46, y + h - 12, "c"); };
    ui.push(w); return w;
  }
  function dialogo(q, s, cb) {
    var lin = A.envuelve(s, 47), pags = []; for (var i = 0; i < lin.length; i += 3) pags.push(lin.slice(i, i + 3)); if (!pags.length) pags.push([""]);
    var w = { pag: 0, car: 0 };
    var total = function () { return pags[w.pag].join("").length; };
    w.act = function (dt) { w.car = Math.min(total() + 1, w.car + dt * 55); };
    w.entrada = function (k) {
      if (k !== "ok" && k !== "cancel") return;
      if (w.car < total()) { w.car = total() + 1; return; }
      Au.sfx("mover"); if (w.pag + 1 >= pags.length) { quita(w); if (cb) cb(); } else { w.pag++; w.car = 0; }
    };
    w.dib = function () {
      ventana(6, H - 58, W - 12, 52, 1);
      if (q) { ventana(12, H - 66, A.ancho(q) + 12, 14, 1); txt(q, 18, H - 63, "y"); }
      var n = Math.floor(w.car);
      pags[w.pag].forEach(function (l, i) { var cut = Math.max(0, Math.min(l.length, n)); txt(l.slice(0, cut), 14, H - 50 + i * 12, "5"); n -= l.length; });
      if (w.car >= total() && Math.floor(tiempo * 2.5) % 2) txt("▼", W - 22, H - 18, "c");
    };
    ui.push(w); return w;
  }
  function opcion(ops, cb, cx) {
    var items = ops.map(function (o) { return { t: o[0] }; }), mx = 0; items.forEach(function (i) { mx = Math.max(mx, A.ancho(i.t)); });
    var ww = mx + 28, hh = items.length * 11 + 10;
    var w = Lista({ items: items, x: W - ww - 10, y: H - 58 - hh - 6, w: ww, h: hh, hl: 1, onOk: function (i) { quita(w); correr(ops[i][1], cb, cx); }, onCancel: function () { var i = ops.length - 1; quita(w); correr(ops[i][1], cb, cx); } });
    return w;
  }
  function tarjeta(texto, cb) {
    var partes = texto.split("|"), t0 = tiempo;
    var w = { entrada: function (k) { if ((k === "ok") && tiempo - t0 > 1.2) { quita(w); cb(); } } };
    w.dib = function () { g.fillStyle = "#05060f"; g.fillRect(0, 0, W, H); var a = clamp((tiempo - t0) / 1.2, 0, 1); g.globalAlpha = a; txtC(partes[0], 60, "c", 2); txtC(partes[1] || "", 96, "m", 1); if (tiempo - t0 > 1.2 && Math.floor(tiempo * 2) % 2) txtC("Pulsa A para continuar", 150, "4"); g.globalAlpha = 1; };
    ui.push(w);
  }

  /* ---------- guion ---------- */
  function cond(c) {
    if (!c) return true;
    return c.split("&").every(function (t) {
      var neg = t[0] === "!"; if (neg) t = t.slice(1); var k = t.slice(0, 2), v = t.slice(2), r;
      if (k === "f:") r = !!S.f[v]; else if (k === "i:") { var vv = v.split(":"); r = (S.inv[vv[0]] || 0) >= (+vv[1] || 1); } else if (k === "o:") r = S.oro >= +v; else if (k === "n:") r = S.party[0].nivel >= +v; else r = false;
      return neg ? !r : r;
    });
  }
  function correr(lista, cb, cx) {
    var i = 0; cx = cx || {}; lista = lista || [];
    (function sig() { if (i >= lista.length) { if (cb) cb(); return; } var c = lista[i++]; paso(c, sig, cx); })();
  }
  function dar(id, n) { S.inv[id] = (S.inv[id] || 0) + n; }
  function nivelMsgs(msgs, quien, cb) {
    var i = 0; (function sig() {
      if (i >= msgs.length) { if (cb) cb(); return; } var m = msgs[i++], l = [quien + " sube al nivel " + m.nivel + "!"];
      l.push("PV +" + m.hp + "  PE +" + m.ep + "  ATQ +" + m.atk + "  DEF +" + m.def + "  MAG +" + m.mag); m.nuevas.forEach(function (h) { l.push("Aprende: " + h); });
      Au.sfx("nivel"); Au.jingle("nivel"); pagina(l, sig, "¡Subida de nivel!");
    })();
  }
  function darXp(xp, cb) {
    var i = 0; (function sig() { if (i >= S.party.length) { if (cb) cb(); return; } var p = S.party[i++], m = Mo.ganarXp(p, xp); nivelMsgs(m, p.nombre, sig); })();
  }
  function paso(c, sig, cx) {
    switch (c.t) {
      case "d": dialogo(c.q, c.s, sig); break;
      case "set": S.f[c.f] = 1; sig(); break;
      case "si": correr(cond(c.c) ? c.y : c.n, sig, cx); break;
      case "op": opcion(c.ops, sig, cx); break;
      case "obj": S.obj = c.s; toastMsg("Misión actualizada"); sig(); break;
      case "dar": dar(c.i, c.n); Au.sfx("cofre"); dialogo("", "Obtienes: " + nombreObj(c.i) + (c.n > 1 ? " x" + c.n : "") + ".", sig); break;
      case "quitar": S.inv[c.i] = Math.max(0, (S.inv[c.i] || 0) - (c.n || 1)); sig(); break;
      case "mejorar": menuMejoras(sig); break;
      case "oro": S.oro = Math.max(0, S.oro + c.n); if (c.n > 0) { toastMsg("+" + c.n + " de oro"); Au.sfx("comprar"); } sig(); break;
      case "xp": toastMsg("+" + c.n + " XP"); darXp(c.n, sig); break;
      case "tp": transicion(function () { cargaMapa(c.m, c.x, c.y, c.d); }, sig); break;
      case "tienda": tienda(c.id, sig); break;
      case "curar": S.party.forEach(Mo.descanso); Au.sfx("cura"); sig(); break;
      case "guardar": guardar("auto"); Au.sfx("guardar"); sig(); break;
      case "unir": if (!S.party.some(function (p) { return p.id === c.pj; })) {
          var rv = S.reserva && S.reserva[c.pj], np = rv || Mo.nuevoPJ(c.pj, Math.max(3, S.party[0].nivel));
          if (rv) { delete S.reserva[c.pj]; while (np.nivel < S.party[0].nivel - 1 && np.nivel < D.NIVEL_MAX) np.nivel++; Mo.descanso(np); }
          S.party.push(np);
        } sig(); break;
      case "salir": (function () {
        var ix = S.party.map(function (p) { return p.id; }).indexOf(c.pj); if (ix < 1) return;
        var q = S.party.splice(ix, 1)[0], base = D.PERSONAJES[q.id].eq;
        ["arma", "tomo", "armadura", "acc"].forEach(function (sl) { var it = q.eq[sl]; if (it && base[sl] !== it) { dar(it, 1); q.eq[sl] = null; } });
        S.reserva = S.reserva || {}; S.reserva[q.id] = q;
      })(); sig(); break;
      case "ocultar": S.f["oc_" + (c.id === "$npc" ? cx.npc : c.id)] = 1; sig(); break;
      case "tile": S.cambios.push({ m: c.m, x: c.x, y: c.y, tile: c.tile }); if (mapa && mapa.id === c.m) mapa.g[c.y][c.x] = c.tile; Au.sfx("puerta"); sig(); break;
      case "musica": Au.musica(c.s || (mapa ? mapa.def.musica : "pueblo")); sig(); break;
      case "jingle": Au.jingle(c.s); sig(); break;
      case "titulo": tarjeta(c.s, sig); break;
      case "ir": correr(G[c.s] || [], sig, cx); break;
      case "capitulo": guardar("auto"); Au.musica("creditos"); tarjeta(c.s, function () { Au.musica(mapa ? mapa.def.musica : "pueblo"); sig(); }); break;
      case "pelea": combate(c.enem, { jefe: c.jefe, fondo: c.fondo, musica: c.musica, sinHuir: c.sinHuir || c.jefe }, function (r) { if (r === "victoria") correr(c.ganar, sig, cx); else if (r === "huida") sig(); else gameOver(); }); break;
      default: sig();
    }
  }
  function ejecutarGuion(id, cx) { if (!G[id]) return; modoMapaBloqueo++; correr(G[id], function () { modoMapaBloqueo--; }, cx); }
  var modoMapaBloqueo = 0;

  /* ---------- transiciones ---------- */
  var fade = null;
  function transicion(mid, cb, color, dur) { fade = { fase: "out", t: 0, dur: dur || 0.25, mid: mid, cb: cb, color: color || "#000" }; }
  function actualizaFade(dt) {
    if (!fade) return; fade.t += dt;
    if (fade.fase === "out" && fade.t >= fade.dur) { fade.mid && fade.mid(); fade.fase = "in"; fade.t = 0; }
    else if (fade.fase === "in" && fade.t >= fade.dur) { var cb = fade.cb; fade = null; cb && cb(); }
  }
  function dibFade() { if (!fade) return; var a = fade.fase === "out" ? fade.t / fade.dur : 1 - fade.t / fade.dur; g.globalAlpha = clamp(a, 0, 1); g.fillStyle = fade.color; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }

  /* ---------- mapa ---------- */
  var aviso = null, monsOn = true, MON = { lobo: [3.8, 5], murcielago: [4.0, 5], murcielago_f: [4.0, 5], limo: [1.8, 3], limo_c: [1.8, 3], bandido: [3.2, 5], saqueador: [3, 5], cosechador: [2.6, 4], automata: [1.6, 4], guardia_duque: [2.6, 5], perro_caza: [4.4, 5], rata_cloaca: [4.6, 5], aprendiz: [2.8, 5], centinela: [1.8, 5], cangrejo_neon: [2.2, 4], medusa_neon: [2.8, 5], contrabandista: [3.2, 5], pirata: [2.8, 5] };
  var mapa = null, trail = [], P = { x: 0, y: 0, d: "down", mov: null, paso: 0, anim: 0 }, camX = 0, camY = 0, dkC = A.mk(W, H), dkG = dkC.getContext("2d");
  function cargaMapa(id, x, y, d) {
    var def = Mp[id];
    mapa = { id: id, def: def, g: def.t.map(function (r) { return r.slice(); }), npcs: def.npcs.map(function (n) { return { id: n.id, x: n.x, y: n.y, ox: n.x, oy: n.y, sp: n.sp, g: n.g, dir: n.dir, si: n.si, vaga: n.vaga, enemigo: n.enemigo, mov: null, t: 1 + rnd() * 2, paso: 0 }; }) };
    S.cambios.forEach(function (c) { if (c.m === id && mapa.g[c.y]) mapa.g[c.y][c.x] = c.tile; });
    def.cofres.forEach(function (c) { if (S.f["c_" + c.id]) mapa.g[c.y][c.x] = "cofre_abierto"; });
    S.mapa = id; P.x = x; P.y = y; P.d = d || "down"; P.mov = null; iniciaTrail(); Au.musica(def.musica); toastMsg(def.nombre); S.pe = 0; aviso = null; generaMons(); marcaVisto(); centra(); modo = "mapa";
  }
  function iniciaTrail() {
    trail = []; var v = VD[P.d], bx = P.x, by = P.y;
    for (var i = 0; i < 3; i++) { var nx = bx - v[0], ny = by - v[1]; if (nx >= 0 && ny >= 0 && nx < mapa.def.w && ny < mapa.def.h && !solido(nx, ny)) { bx = nx; by = ny; } trail.push({ x: bx, y: by, d: P.d }); }
  }
  function centra() {
    var mw = mapa.def.w * TS, mh = mapa.def.h * TS, px = P.x * TS + 8, py = P.y * TS + 8;
    camX = mw <= W ? -Math.round((W - mw) / 2) : clamp(Math.round(px - W / 2), 0, mw - W);
    camY = mh <= H ? -Math.round((H - mh) / 2) : clamp(Math.round(py - H / 2), 0, mh - H);
  }
  var TILES = A.TILES;
  function visible(n) { return (!n.si || cond(n.si)) && !S.f["oc_" + n.id]; }
  function npcEn(x, y) { for (var i = 0; i < mapa.npcs.length; i++) { var n = mapa.npcs[i]; if (!visible(n)) continue; if ((n.x === x && n.y === y) || (n.mov && n.x + n.mov.dx === x && n.y + n.mov.dy === y)) return n; } return null; }
  function solido(x, y) { var t = mapa.g[y] && mapa.g[y][x]; if (!t) return true; var d = TILES[t]; return !!(d && d.sol); }
  function pasable(x, y) { if (x < 0 || y < 0 || x >= mapa.def.w || y >= mapa.def.h) return false; if (solido(x, y)) return false; if (npcEn(x, y)) return false; if (monEn(x, y)) return false; return true; }
  var VD = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }, OP = { up: "down", down: "up", left: "right", right: "left" };
  function bloqueado() { return ui.length > 0 || modoMapaBloqueo > 0 || !!fade || !!aviso || modo !== "mapa"; }
  function actualizaMapa(dt, toks) {
    mapa.npcs.forEach(function (n) {
      if (!visible(n)) return;
      if (n.mov) { n.mov.p += 36 * dt; if (n.mov.p >= TS) { n.x += n.mov.dx; n.y += n.mov.dy; n.mov = null; n.paso ^= 1; } return; }
      if (n.vaga && !bloqueado()) { n.t -= dt; if (n.t <= 0) { n.t = 1.5 + rnd() * 3; var ks = ["up", "down", "left", "right"], k = ks[Math.floor(rnd() * 4)], v = VD[k], nx = n.x + v[0], ny = n.y + v[1]; n.dir = k; if (Math.abs(nx - n.ox) <= 2 && Math.abs(ny - n.oy) <= 2 && pasable(nx, ny) && !(nx === P.x && ny === P.y) && !(P.mov && nx === P.x + P.mov.dx && ny === P.y + P.mov.dy)) n.mov = { dx: v[0], dy: v[1], p: 0 }; } }
    });
    if (aviso) { aviso.t += dt; if (aviso.t > 0.75) { var az = aviso.z; aviso = null; encuentro(az); } if (P.mov) avanza(dt); return; }
    if (bloqueado()) { if (P.mov) avanza(dt); return; }
    actualizaMons(dt);
    if (bloqueado()) { if (P.mov) avanza(dt); return; }
    toks.forEach(function (k) { if (k === "ok") interactuar(); else if (k === "menu") abrirMenu(); });
    if (bloqueado()) return;
    if (!P.mov) { var dir = dirHeld(); if (dir) { P.d = dir; var v = VD[dir], nx = P.x + v[0], ny = P.y + v[1]; var mo = monEn(nx, ny); if (mo) { contactoMon(mo, mo.est !== "persigue" ? "a" : null); return; } if (pasable(nx, ny)) P.mov = { dx: v[0], dy: v[1], p: 0 }; } }
    if (P.mov) avanza(dt);
  }
  function avanza(dt) {
    P.mov.p += 66 * dt; P.anim += dt;
    if (P.mov.p >= TS) { trail.unshift({ x: P.x, y: P.y, d: P.d }); trail.length = 3; P.x += P.mov.dx; P.y += P.mov.dy; P.mov = null; P.paso ^= 1; S.pasos++; marcaVisto(); llegada(); }
  }
  function llegada() {
    var def = mapa.def, i;
    for (i = 0; i < def.portales.length; i++) { var p = def.portales[i]; if (p.x === P.x && p.y === P.y) { viaPortal(p); return; } }
    for (i = 0; i < def.eventos.length; i++) { var e = def.eventos[i]; if (P.x >= e.x && P.y >= e.y && P.x < e.x + e.w && P.y < e.y + e.h && cond(e.si)) { P.mov = null; ejecutarGuion(e.g, {}); return; } }
    for (i = 0; i < def.zonas.length; i++) { var z = def.zonas[i]; if (P.x >= z.x && P.y >= z.y && P.x < z.x + z.w && P.y < z.y + z.h) { S.pe++; if (modoMapaBloqueo === 0 && !aviso && S.pe >= 14 && rnd() < z.tasa * 0.3) { S.pe = 0; P.mov = null; aviso = { t: 0, z: z }; Au.sfx("alerta"); } break; } }
  }
  function viaPortal(p) {
    modoMapaBloqueo++; Au.sfx("puerta");
    transicion(function () { cargaMapa(p.a, p.ax, p.ay, p.d); guardar("auto"); }, function () { modoMapaBloqueo--; });
  }
  function fondoDe() { var m = mapa.def.musica || ""; return /costa|puerto|marea/.test(m) ? "playa" : /faro/.test(m) ? "mina" : /sifon|moraga/.test(m) ? "jefe" : /cloacas/.test(m) ? "cloaca" : /castillo/.test(m) ? "castillo" : /mina/.test(m) ? "mina" : /jefe|camara|ardan|varek/.test(m) ? "jefe" : "bosque"; }
  /* ---------- exploración y minimapa ---------- */
  function marcaVisto() {
    var def = mapa.def, w = def.w, a = S.vistos[mapa.id], i, x, y;
    if (!a) { a = S.vistos[mapa.id] = []; for (i = 0; i < w * def.h; i++) a.push(0); }
    if (def.interior) { for (i = 0; i < a.length; i++) a[i] = 1; return; }
    var R = def.oscuro && def.oscuro < 100 ? 4 : 5;
    for (y = Math.max(0, P.y - R); y <= Math.min(def.h - 1, P.y + R); y++) for (x = Math.max(0, P.x - R); x <= Math.min(def.w - 1, P.x + R); x++) {
      if (a[y * w + x]) continue; var dx = x - P.x, dy = y - P.y; if (dx * dx + dy * dy > R * R + 1) continue;
      if (linea(P.x, P.y, x, y)) a[y * w + x] = 1;
    }
  }
  var colTile = {};
  function colorTile(nm) {
    if (colTile[nm]) return colTile[nm];
    var c = A.tile(nm, 0), t = A.mk(16, 16), tg = t.getContext("2d"); tg.drawImage(c, 0, 0); var d = tg.getImageData(0, 0, 16, 16).data, r = 0, gg = 0, b = 0, n = 0;
    for (var i = 0; i < d.length; i += 4) { r += d[i]; gg += d[i + 1]; b += d[i + 2]; n++; }
    return (colTile[nm] = "rgb(" + Math.round(r / n) + "," + Math.round(gg / n) + "," + Math.round(b / n) + ")");
  }
  function menuMapa() {
    var def = mapa.def, a = S.vistos[mapa.id] || [], w = { entrada: function (k) { if (k === "ok" || k === "cancel" || k === "menu") { Au.sfx("cancel"); quita(w); } } };
    var esc = Math.max(1, Math.min(Math.floor((W - 24) / def.w), Math.floor((H - 52) / def.h))), vistas = 0, solidas = 0;
    for (var i = 0; i < a.length; i++) if (a[i]) vistas++;
    var pct = Math.round(100 * vistas / (def.w * def.h)), cof = def.cofres.filter(function (c) { return S.f["c_" + c.id]; }).length;
    w.dib = function () {
      g.fillStyle = "#0b0d1a"; g.fillRect(6, 6, W - 12, H - 12); ventana(6, 6, W - 12, H - 12, 1);
      txt(def.nombre, 14, 11, "y"); var inf = "Explorado " + pct + "%  Cofres " + cof + "/" + def.cofres.length; txt(inf, W - 14 - A.ancho(inf), 11, "c");
      var ox = Math.round((W - def.w * esc) / 2), oy = 25, x, y;
      g.fillStyle = "#05060f"; g.fillRect(ox - 1, oy - 1, def.w * esc + 2, def.h * esc + 2);
      for (y = 0; y < def.h; y++) for (x = 0; x < def.w; x++) if (a[y * def.w + x]) { g.fillStyle = colorTile(mapa.g[y][x]); g.fillRect(ox + x * esc, oy + y * esc, esc, esc); }
      var mk = function (x, y, col) { g.fillStyle = col; g.fillRect(ox + x * esc - (esc < 3 ? 1 : 0), oy + y * esc - (esc < 3 ? 1 : 0), Math.max(esc, 3), Math.max(esc, 3)); };
      def.portales.forEach(function (q) { if (a[q.y * def.w + q.x]) mk(q.x, q.y, "#00e5ff"); });
      def.cofres.forEach(function (q) { if (a[q.y * def.w + q.x]) mk(q.x, q.y, S.f["c_" + q.id] ? "#6b6f86" : "#ff9d3a"); });
      if (Math.floor(tiempo * 3) % 2) mk(P.x, P.y, "#ffe97a");
      var lg = [["#ffe97a", "Tú"], ["#00e5ff", "Salida"], ["#ff9d3a", "Cofre"], ["#6b6f86", "Abierto"]], lx = 14;
      lg.forEach(function (q) { g.fillStyle = q[0]; g.fillRect(lx, H - 19, 5, 5); txt(q[1], lx + 8, H - 21, "4"); lx += 16 + A.ancho(q[1]); });
    };
    ui.push(w);
  }
  /* ---------- monstruos visibles en el mapa ---------- */
  var vetados = [];
  function signo(x, y) { g.fillStyle = "#05060f"; g.fillRect(x - 1, y - 1, 6, 12); g.fillRect(x - 1, y + 11, 6, 5); g.fillStyle = "#ffd23f"; g.fillRect(x, y, 4, 8); g.fillRect(x, y + 11, 4, 4); }
  function monEn(x, y) { for (var i = 0; i < mapa.mons.length; i++) { var m = mapa.mons[i]; if ((m.x === x && m.y === y) || (m.mov && m.x + m.mov.dx === x && m.y + m.mov.dy === y)) return m; } return null; }
  function cercaVetado(x, y, r) { for (var i = 0; i < vetados.length; i++) if (Math.abs(vetados[i][0] - x) <= r && Math.abs(vetados[i][1] - y) <= r) return true; return false; }
  function generaMons() {
    var def = mapa.def, i, j; mapa.mons = []; mapa.resp = []; mapa.alcance = null; vetados = [];
    def.portales.forEach(function (p) { vetados.push([p.x, p.y]); }); def.cofres.forEach(function (c) { vetados.push([c.x, c.y]); }); def.inter.forEach(function (c) { vetados.push([c.x, c.y]); });
    def.npcs.forEach(function (n) { vetados.push([n.x, n.y]); });
    def.eventos.forEach(function (e) { for (i = e.x; i < e.x + e.w; i++) for (j = e.y; j < e.y + e.h; j++) vetados.push([i, j]); });
    if (!monsOn || !def.zonas.some(function (z) { return z.mons; })) return;
    var vis = {}, cola = [[P.x, P.y]]; vis[P.x + "," + P.y] = 1;
    while (cola.length) { var c = cola.pop(); [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) { var nx = c[0] + d[0], ny = c[1] + d[1], k = nx + "," + ny; if (!vis[k] && nx >= 0 && ny >= 0 && nx < def.w && ny < def.h && !solido(nx, ny)) { vis[k] = 1; cola.push([nx, ny]); } }); }
    mapa.alcance = vis;
    def.zonas.forEach(function (z, zi) { for (var k = 0; k < (z.mons || 0); k++) creaMon(zi, 7); });
  }
  function creaMon(zi, lejos) {
    var z = mapa.def.zonas[zi];
    for (var t = 0; t < 120; t++) {
      var x = z.x + Math.floor(rnd() * z.w), y = z.y + Math.floor(rnd() * z.h);
      if (!mapa.alcance[x + "," + y] || solido(x, y) || cercaVetado(x, y, 2) || npcEn(x, y) || monEn(x, y)) continue;
      if (Math.abs(x - P.x) + Math.abs(y - P.y) < lejos) continue;
      if (mapa.mons.some(function (m) { return Math.abs(m.x - x) + Math.abs(m.y - y) < 4; })) continue;
      var grupo = Mo.elegirEncuentro(z.enc), v = 9, r = 0;
      grupo.forEach(function (k) { var q = MON[k] || [3, 4]; v = Math.min(v, q[0]); r = Math.max(r, q[1]); });
      mapa.mons.push({ x: x, y: y, ox: x, oy: y, zi: zi, grupo: grupo, v: v, r: r, est: "idle", t: 1 + rnd() * 2, cool: 0, perdido: 0, mov: null, fase: rnd() * 6, fx: rnd() < .5 ? 1 : -1, fy: 0 });
      return true;
    }
    return false;
  }
  function linea(x0, y0, x1, y1) {
    var dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1, e = dx - dy;
    while (!(x0 === x1 && y0 === y1)) { var e2 = 2 * e; if (e2 > -dy) { e -= dy; x0 += sx; } if (e2 < dx) { e += dx; y0 += sy; } if (!(x0 === x1 && y0 === y1) && solido(x0, y0)) return false; }
    return true;
  }
  function libreMon(m, x, y) {
    var z = mapa.def.zonas[m.zi], pj = P.mov ? { x: P.x + P.mov.dx, y: P.y + P.mov.dy } : P;
    if (x < z.x || y < z.y || x >= z.x + z.w || y >= z.y + z.h || solido(x, y) || npcEn(x, y) || monEn(x, y)) return false;
    if ((x === P.x && y === P.y) || (x === pj.x && y === pj.y)) return false;
    for (var i = 0; i < vetados.length; i++) if (vetados[i][0] === x && vetados[i][1] === y) return false;
    return true;
  }
  function pasoMon(m, tx, ty) {
    var dx = tx - m.x, dy = ty - m.y, opc = [], i;
    var h = dx ? [dx > 0 ? 1 : -1, 0] : null, v = dy ? [0, dy > 0 ? 1 : -1] : null;
    if (Math.abs(dx) >= Math.abs(dy)) { if (h) opc.push(h); if (v) opc.push(v); } else { if (v) opc.push(v); if (h) opc.push(h); }
    for (i = 0; i < opc.length; i++) if (libreMon(m, m.x + opc[i][0], m.y + opc[i][1])) { m.mov = { dx: opc[i][0], dy: opc[i][1], p: 0 }; m.fx = opc[i][0]; m.fy = opc[i][1]; return true; }
    return false;
  }
  function actualizaMons(dt) {
    if (mapa.resp.length && S.pasos >= mapa.resp[0].p) { var rr = mapa.resp.shift(); creaMon(rr.zi, 12); }
    mapa.mons.slice().forEach(function (m) {
      if (m.mov) { m.mov.p += m.v * (m.est === "persigue" ? 0.8 : 1) * TS * dt; if (m.mov.p >= TS) { m.x += m.mov.dx; m.y += m.mov.dy; m.mov = null; } else return; }
      if (m.cool > 0) m.cool -= dt;
      var pj = P.mov ? { x: P.x + P.mov.dx, y: P.y + P.mov.dy } : P, d = Math.sqrt((P.x - m.x) * (P.x - m.x) + (P.y - m.y) * (P.y - m.y));
      var dx0 = P.x - m.x, dy0 = P.y - m.y, lat, dot = dx0 * m.fx + dy0 * m.fy, lat = Math.abs(dx0 * m.fy - dy0 * m.fx), rv = m.est === "persigue" ? m.r * 0.8 : (dot > 0 && lat <= dot) ? m.r * 0.6 : 0;
      var ve = m.cool <= 0 && d <= rv && linea(m.x, m.y, P.x, P.y);
      if (m.est === "alerta") { m.t -= dt; if (m.t <= 0) { m.est = "persigue"; m.perdido = 0; } return; }
      if (m.est === "persigue") {
        if (ve) m.perdido = 0; else { m.perdido += dt; if (m.perdido > 1.2 || d > m.r + 2) { m.est = "vuelve"; return; } }
        if (Math.abs(pj.x - m.x) + Math.abs(pj.y - m.y) <= 1) { var vd = VD[P.d]; contactoMon(m, (m.x - pj.x) * vd[0] + (m.y - pj.y) * vd[1] < 0 ? "e" : null); return; }
        pasoMon(m, pj.x, pj.y); return;
      }
      if (ve) { m.est = "alerta"; m.t = 0.9; m.fx = Math.abs(dx0) >= Math.abs(dy0) ? (dx0 > 0 ? 1 : -1) : 0; m.fy = m.fx ? 0 : (dy0 > 0 ? 1 : -1); Au.sfx("alerta"); return; }
      if (m.est === "vuelve") { if (m.x === m.ox && m.y === m.oy) { m.est = "idle"; m.t = 1; } else if (!pasoMon(m, m.ox, m.oy)) m.est = "idle"; return; }
      m.t -= dt;
      if (m.t <= 0) { m.t = 1.5 + rnd() * 3; var ks = [[0, -1], [0, 1], [-1, 0], [1, 0]], k = ks[Math.floor(rnd() * 4)], nx = m.x + k[0], ny = m.y + k[1]; m.fx = k[0]; m.fy = k[1]; if (Math.abs(nx - m.ox) <= 2 && Math.abs(ny - m.oy) <= 2 && libreMon(m, nx, ny)) m.mov = { dx: k[0], dy: k[1], p: 0 }; }
    });
  }
  function contactoMon(m, sorpresa) {
    if (modoMapaBloqueo > 0 || !mapa.mons.some(function (q) { return q === m; })) return;
    modoMapaBloqueo++; Au.sfx("encuentro"); m.mov = null; P.mov = null;
    combate(m.grupo.slice(), { fondo: fondoDe(), sorpresa: sorpresa || null }, function (r) {
      modoMapaBloqueo--;
      if (r === "derrota") { gameOver(); return; }
      mapa.mons = mapa.mons.filter(function (q) { return q !== m; });
      if (r === "victoria") { if (!/^mina/.test(mapa.def.zonas[m.zi].enc)) mapa.resp.push({ p: S.pasos + 220 + Math.floor(rnd() * 160), zi: m.zi }); } else { m.cool = 5; m.est = "vuelve"; mapa.mons.push(m); }
      mapa.mons.forEach(function (q) { if (q.est === "alerta" || q.est === "persigue") { q.est = "vuelve"; q.cool = 2; } });
    });
  }
  function encuentro(z) {
    modoMapaBloqueo++; Au.sfx("encuentro");
    var lista = Mo.elegirEncuentro(z.enc);
    combate(lista, { fondo: fondoDe() }, function (r) { modoMapaBloqueo--; if (r === "derrota") gameOver(); });
  }
  function interactuar() {
    var v = VD[P.d], tx = P.x + v[0], ty = P.y + v[1], n = npcEn(tx, ty), t = mapa.g[ty] && mapa.g[ty][tx], i;
    if (!n && (t === "mostrador" || t === "mesa")) n = npcEn(tx + v[0], ty + v[1]);
    if (n) { if (!n.enemigo) n.dir = OP[P.d]; ejecutarGuion(n.g, { npc: n.id }); return; }
    for (i = 0; i < mapa.def.inter.length; i++) { var it = mapa.def.inter[i]; if (it.x === tx && it.y === ty) { ejecutarGuion(it.g, {}); return; } }
    if (t === "cofre") { for (i = 0; i < mapa.def.cofres.length; i++) { var c = mapa.def.cofres[i]; if (c.x === tx && c.y === ty && !S.f["c_" + c.id]) { abrirCofre(c); return; } } }
  }
  function abrirCofre(c) {
    S.f["c_" + c.id] = 1; mapa.g[c.y][c.x] = "cofre_abierto"; Au.sfx("cofre"); var partes = [];
    Object.keys(c.loot).forEach(function (k) { var n = c.loot[k]; if (k === "oro") { S.oro += n; partes.push(n + " de oro"); } else { dar(k, n); partes.push(nombreObj(k) + (n > 1 ? " x" + n : "")); } });
    modoMapaBloqueo++; dialogo("", "Abres el cofre: " + partes.join(", ") + ".", function () { modoMapaBloqueo--; });
  }
  /* ---------- dibujo del mapa ---------- */
  function dibMapa() {
    var def = mapa.def, fr = Math.floor(tiempo * 2.6), x0, y0, x, y, glows = [];
    g.fillStyle = "#05060f"; g.fillRect(0, 0, W, H);
    var px = P.x * TS + (P.mov ? P.mov.dx * P.mov.p : 0), py = P.y * TS + (P.mov ? P.mov.dy * P.mov.p : 0);
    var mw = def.w * TS, mh = def.h * TS;
    camX = mw <= W ? -Math.round((W - mw) / 2) : clamp(Math.round(px + 8 - W / 2), 0, mw - W);
    camY = mh <= H ? -Math.round((H - mh) / 2) : clamp(Math.round(py + 8 - H / 2), 0, mh - H);
    x0 = Math.max(0, Math.floor(camX / TS)); y0 = Math.max(0, Math.floor(camY / TS));
    for (y = y0; y <= Math.min(def.h - 1, y0 + 12); y++) for (x = x0; x <= Math.min(def.w - 1, x0 + 20); x++) {
      var nm = mapa.g[y][x], td = TILES[nm]; g.drawImage(A.tile(nm, fr), x * TS - camX, y * TS - camY);
      if (td && td.glow) glows.push([x * TS - camX + 8, y * TS - camY + 8, td.glow, td.glowR]);
    }
    var ents = [{ y: py, dib: function () { var f = P.mov ? (Math.floor(P.anim * 7) % 2) : 0; g.drawImage(A.personaje(D.PERSONAJES.maren.sprite, P.d, f), Math.round(px - camX), Math.round(py - camY)); } }];
    for (var fi = 1; fi < S.party.length && fi <= 3; fi++) (function (j) {
      var a = trail[j - 1] || { x: P.x, y: P.y, d: P.d }, dest = j === 1 ? { x: P.x, y: P.y } : trail[j - 2] || { x: P.x, y: P.y }, sP = P.mov ? P.mov.p / TS : 0;
      var fx = (a.x + (dest.x - a.x) * sP) * TS, fy = (a.y + (dest.y - a.y) * sP) * TS, dd = dest.x > a.x ? "right" : dest.x < a.x ? "left" : dest.y > a.y ? "down" : dest.y < a.y ? "up" : a.d;
      ents.push({ y: fy - 0.5 * j, dib: function () { g.drawImage(A.personaje(D.PERSONAJES[S.party[j].id].sprite, dd, P.mov ? (Math.floor(P.anim * 7) % 2) : 0), Math.round(fx - camX), Math.round(fy - camY)); } });
    })(fi);
    mapa.npcs.forEach(function (n) {
      if (!visible(n)) return; var nx = n.x * TS + (n.mov ? n.mov.dx * n.mov.p : 0), ny = n.y * TS + (n.mov ? n.mov.dy * n.mov.p : 0);
      ents.push({ y: ny, dib: function () {
        if (n.enemigo) { var e = A.ENEMIGOS[D.ENEMIGOS[n.enemigo].sprite], c = A.enemigo(D.ENEMIGOS[n.enemigo].sprite); g.drawImage(c, Math.round(nx - camX + 8 - e.w / 2), Math.round(ny - camY + 16 - e.h), e.w, e.h); }
        else g.drawImage(A.personaje(n.sp, n.dir, n.mov ? (Math.floor(tiempo * 6) % 2) : 0), Math.round(nx - camX), Math.round(ny - camY));
      } });
    });
    mapa.mons.forEach(function (m) {
      var mx = m.x * TS + (m.mov ? m.mov.dx * m.mov.p : 0), my = m.y * TS + (m.mov ? m.mov.dy * m.mov.p : 0), n = m.grupo.length;
      ents.push({ y: my, dib: function () {
        var rebote = m.mov || m.est === "persigue" ? Math.abs(Math.sin(tiempo * 9 + m.fase)) * 2 : 0, topY = 16;
        [m.grupo[0]].forEach(function (k, i) {
          var sp = D.ENEMIGOS[k].sprite, e = A.ENEMIGOS[sp], c = A.enemigo(sp), sc = Math.min(1, 24 / e.w), w = Math.round(e.w * sc), h = Math.round(e.h * sc);
          var dxp = Math.round(mx - camX + 8 - w / 2), dyp = Math.round(my - camY + 16 - h - rebote);
          if (m.fx < 0) { g.save(); g.translate(dxp + w, 0); g.scale(-1, 1); g.drawImage(c, 0, dyp, w, h); g.restore(); } else g.drawImage(c, dxp, dyp, w, h); topY = Math.min(topY, 16 - h);
        });
        if (m.est === "alerta" || m.est === "persigue") { var ey = Math.round(my - camY + topY - 17 - rebote); signo(Math.round(mx - camX + 6), ey); }
      } });
    });
    ents.sort(function (a, b) { return a.y - b.y; }).forEach(function (e) { e.dib(); });
    if (aviso) { var ax = Math.round(px - camX + 6), ay = Math.round(py - camY - 17 - Math.abs(Math.sin(aviso.t * 14)) * 3); signo(ax, ay); }
    if (def.oscuro) {
      dkG.globalCompositeOperation = "source-over"; dkG.fillStyle = "rgba(2,3,10,.93)"; dkG.fillRect(0, 0, W, H); dkG.globalCompositeOperation = "destination-out";
      var cx = px - camX + 8, cy = py - camY + 8, R = def.oscuro, gr = dkG.createRadialGradient(cx, cy, 2, cx, cy, R); gr.addColorStop(0, "rgba(0,0,0,1)"); gr.addColorStop(.6, "rgba(0,0,0,.8)"); gr.addColorStop(1, "rgba(0,0,0,0)");
      dkG.fillStyle = gr; dkG.beginPath(); dkG.arc(cx, cy, R, 0, 7); dkG.fill();
      glows.forEach(function (l) { var r = l[3] * 0.95, g2 = dkG.createRadialGradient(l[0], l[1], 1, l[0], l[1], r); g2.addColorStop(0, "rgba(0,0,0,.95)"); g2.addColorStop(1, "rgba(0,0,0,0)"); dkG.fillStyle = g2; dkG.beginPath(); dkG.arc(l[0], l[1], r, 0, 7); dkG.fill(); });
      dkG.globalCompositeOperation = "source-over"; g.drawImage(dkC, 0, 0);
    }
    g.globalCompositeOperation = "lighter";
    glows.forEach(function (l) { var r = l[3] * (0.92 + 0.08 * Math.sin(tiempo * 4 + l[0])), g2 = g.createRadialGradient(l[0], l[1], 1, l[0], l[1], r); g2.addColorStop(0, hexA(l[2], .42)); g2.addColorStop(1, hexA(l[2], 0)); g.fillStyle = g2; g.beginPath(); g.arc(l[0], l[1], r, 0, 7); g.fill(); });
    g.globalCompositeOperation = "source-over";
    if (!def.interior && !def.oscuro) { g.fillStyle = "rgba(10,12,40,.10)"; g.fillRect(0, 0, W, H); }
    if (toast && toast.t > 0 && !ui.length) { var w = A.ancho(toast.s) + 14; ventana(Math.round((W - w) / 2), 6, w, 16, 1); txt(toast.s, Math.round((W - w) / 2) + 7, 9, "5"); }
  }
  function hexA(h, a) { var n = parseInt(h.slice(1), 16); return "rgba(" + (n >> 16) + "," + ((n >> 8) & 255) + "," + (n & 255) + "," + a + ")"; }

  /* ---------- menús ---------- */
  function panelFondo(fn) { var w = { dib: fn, entrada: function () {} }; ui.push(w); return w; }
  function selMiembro(titulo, cb, filtro, x, der) {
    var items = S.party.map(function (p) { var s = Mo.stats(p); return { t: p.nombre, der: der ? der(p) : p.hp + "/" + s.hp, off: filtro && !filtro(p) }; });
    var w = Lista({ items: items, titulo: titulo, x: x || 100, y: 6, w: 214, hl: 1, h: items.length * 11 + 20, onOk: function (i) { cb(S.party[i], w); }, onCancel: function () { quita(w); } });
    return w;
  }
  function estadoPJ(pj) {
    var w = { entrada: function (k) { if (k === "ok" || k === "cancel") { Au.sfx("cancel"); quita(w); } } }, s = Mo.stats(pj), d = D.PERSONAJES[pj.id];
    w.dib = function () {
      g.fillStyle = "#0b0d1a"; g.fillRect(6, 6, W - 12, H - 12); ventana(6, 6, W - 12, H - 12, 1); txt(pj.nombre + " - " + Mo.clase(pj), 14, 12, "y"); txt("Nv " + pj.nivel, W - 60, 12, "c");
      g.drawImage(A.personaje(d.sprite, "down", 0), 16, 30, 32, 32);
      txt("XP " + (pj.nivel >= D.NIVEL_MAX ? "MAX" : pj.xp + "/" + D.xpNecesaria(pj.nivel)), 14, 70, "4");
      var st = [["PV", pj.hp + "/" + s.hp], ["PE", pj.ep + "/" + s.ep], ["ATQ", s.atk], ["DEF", s.def], ["MAG", s.mag], ["VEL", s.spd], ["SUE", s.lck]];
      st.forEach(function (r, i) { txt(r[0], 66, 28 + i * 11, "4"); txt(String(r[1]), 98, 28 + i * 11, "5"); });
      txt("Equipo", 170, 28, "c"); ["arma", "tomo", "armadura", "acc"].forEach(function (sl, i) { txt((pj.eq[sl] ? nombreObj(pj.eq[sl]) : "-"), 170, 40 + i * 11, "5"); });
      if (s.cap) txt("Balas " + pj.balas + "/" + s.cap, 170, 86, "y");
      txt("Habilidades", 14, 104, "c"); Mo.habilidades(pj).forEach(function (h, i) { var hb = D.HAB[h], cost = ((hb.ep ? hb.ep + "PE " : "") + (hb.balas ? hb.balas + "b" : "") + (hb.rafaga ? "todas" : "") + (hb.hpCosto ? Math.round(hb.hpCosto * 100) + "%PV" : "")).trim(), cx = 14 + (i % 2) * 156, cy = 115 + Math.floor(i / 2) * 11; txt(hb.nombre, cx, cy, "5"); txt(cost, cx + 146 - A.ancho(cost), cy, "4"); });
      var ms = []; Object.keys(D.MAESTRIA).forEach(function (k) { var ar = pj.eq.arma && D.EQ[pj.eq.arma], pts = (pj.mae && pj.mae[k]) || 0, rg = Mo.rango(pj, k), tope = D.MAESTRIA[k].rangos; if ((ar && ar.clase === k)) ms.push(D.MAESTRIA[k].nombre + " R" + rg + (rg < 3 ? " " + pts + "/" + tope[rg] : " MAX")); });
      if (ms.length) txt(ms.join("  "), 92, 104, "4");
      var prox = Mo.proximaHab(pj); if (prox) txt("Próxima: " + D.HAB[prox[0]].nombre + " (Nv " + prox[1] + ")", 14, H - 10, "3");
    };
    ui.push(w);
  }
  function usarFuera(id, pj) {
    var o = D.OBJ[id], s = Mo.stats(pj);
    if (o.revive) { if (pj.hp > 0) return false; pj.hp = Math.round(s.hp / 2); return true; }
    if (pj.hp <= 0) return false;
    var ok = false; if (o.hp && pj.hp < s.hp) { pj.hp = Math.min(s.hp, pj.hp + o.hp); ok = true; } if (o.ep && pj.ep < s.ep) { pj.ep = Math.min(s.ep, pj.ep + o.ep); ok = true; }
    return ok;
  }
  function menuHabFuera() {
    var tiene = function (p) { return p.hp > 0 && Mo.habilidades(p).some(function (h) { return D.HAB[h].tipo === "cura"; }); };
    if (!S.party.some(tiene)) { toastMsg("Nadie tiene habilidades de curación."); return; }
    selMiembro("¿Quién usa?", function (pj) { habsDe(pj); }, tiene, 100);
  }
  function habsDe(pj) {
    var hs = Mo.habilidades(pj), s = Mo.stats(pj);
    var items = hs.map(function (h) { var hb = D.HAB[h], ok = hb.tipo === "cura" && pj.ep >= (hb.ep || 0); return { t: hb.nombre, der: (hb.ep ? hb.ep + " PE" : ""), id: h, desc: hb.tipo === "cura" ? hb.desc : "Solo en combate.", off: hb.tipo !== "cura" || pj.ep < (hb.ep || 0) }; });
    var w = Lista({ items: items, x: 100, y: 6, w: 214, h: items.length * 11 + 20, hl: 1, titulo: pj.nombre + "  PE " + pj.ep + "/" + s.ep, desc: function (it) { descBar(it.desc); }, onCancel: function () { quita(w); },
      onOk: function (i) {
        var h = items[i].id, hb = D.HAB[h], cura = function (p) { var n = Math.round(Mo.stats(pj).mag * hb.p + (hb.base || 0)), mx = Mo.stats(p).hp, antes = p.hp; p.hp = Math.min(mx, p.hp + n); return p.hp - antes; };
        var fin = function () { pj.ep -= hb.ep || 0; Au.sfx("cura"); quita(w); habsDe(pj); };
        if (hb.obj === "A") { var hay = S.party.some(function (p) { return p.hp > 0 && p.hp < Mo.stats(p).hp; }); if (!hay) { Au.sfx("error"); toastMsg("Nadie necesita curación."); return; } S.party.forEach(function (p) { if (p.hp > 0) cura(p); }); fin(); }
        else selMiembro("¿A quién?", function (p, wm) { if (p.hp <= 0 || p.hp >= Mo.stats(p).hp) { Au.sfx("error"); toastMsg("No tendría efecto."); return; } cura(p); quita(wm); fin(); }, function (p) { return p.hp > 0 && p.hp < Mo.stats(p).hp; }, 100);
      } });
  }
  function menuRecargaFuera() {
    var puede = function (p) { var c = Mo.stats(p).cap; return c > 0 && p.balas < c; };
    if (!S.party.some(function (p) { return Mo.stats(p).cap > 0; })) { toastMsg("Nadie lleva arma de fuego."); return; }
    if (!(S.inv.bala > 0)) { Au.sfx("error"); toastMsg("No tienes balas."); return; }
    if (!S.party.some(puede)) { toastMsg("Las armas ya están cargadas."); return; }
    selMiembro("¿Recargar a quién?  Balas x" + S.inv.bala, function (pj, wm) { if (!puede(pj) || !(S.inv.bala > 0)) { Au.sfx("error"); return; } var nb = Math.min(Mo.stats(pj).cap - pj.balas, S.inv.bala); S.inv.bala -= nb; pj.balas += nb; Au.sfx("recarga"); toastMsg(pj.nombre + " recarga el arma."); quita(wm); menuRecargaFuera(); }, puede, 100, function (p) { var c = Mo.stats(p).cap; return c > 0 ? "Balas " + p.balas + "/" + c : "-"; });
  }
  function menuObjetos() {
    var ids = Object.keys(S.inv).filter(function (k) { return S.inv[k] > 0 && D.OBJ[k]; }).sort(function (a, b) { return (D.OBJ[a].clave ? 1 : 0) - (D.OBJ[b].clave ? 1 : 0); });
    if (!ids.length) { toastMsg("No llevas objetos."); return; }
    var w = Lista({ items: ids.map(function (k) { return { t: D.OBJ[k].nombre, der: "x" + S.inv[k], id: k, desc: D.OBJ[k].desc, c: D.OBJ[k].clave ? "y" : null }; }), x: 100, y: 6, w: 214, h: 140, hl: 1, desc: function (it) { descBar(it.desc); },
      onOk: function (i) {
        var id = ids[i], o = D.OBJ[id];
        if (o.uso === "retorno") { usaRetorno(w); return; }
        if (o.clave || o.uso === "rec" || o.uso === "E") { toastMsg(o.clave ? "Objeto clave." : "Solo se usa en combate."); return; }
        selMiembro("¿A quién?", function (pj) { if (usarFuera(id, pj)) { S.inv[id]--; Au.sfx("cura"); quita(w); quitaTop(); menuObjetos(); } else { Au.sfx("error"); toastMsg("No tendría efecto."); } }, null, 100);
      }, onCancel: function () { quita(w); } });
  }
  function quitaTop() { ui.pop(); }
  function usaRetorno(w) {
    if (mapa.id === "brasa") { Au.sfx("error"); toastMsg("Ya estás en Villa Brasa."); return; }
    if (mapa.id === "mina_jefe" || modoMapaBloqueo > 0) { Au.sfx("error"); toastMsg("No puedes usarlo aquí."); return; }
    var wc = Lista({ items: [{ t: "Usar el pergamino" }, { t: "Cancelar" }], x: 100, y: 6, w: 150, h: 36, hl: 1, titulo: "Volver a Villa Brasa", onOk: function (i) {
      if (i === 1) { quita(wc); return; }
      S.inv.pergamino--; ui.length = 0; Au.sfx("cura"); Au.jingle("secreto"); cargaMapa("brasa", 17, 15, "up"); toastMsg("El pergamino te devuelve a Villa Brasa.");
    }, onCancel: function () { quita(wc); } });
  }
  function menuEquipo() {
    selMiembro("¿Quién?", function (pj, wm) { slotsEquipo(pj); }, null, 100);
  }
  function slotsEquipo(pj) {
    var nombres = { arma: "Arma", tomo: "Tomo", armadura: "Armadura", acc: "Accesorio" }, slots = ["arma", "tomo", "armadura", "acc"];
    var items = slots.map(function (sl) { return { t: nombres[sl], der: pj.eq[sl] ? nombreObj(pj.eq[sl]) : "-" }; });
    var w = Lista({ items: items, x: 100, y: 6, w: 214, h: 70, hl: 1, titulo: pj.nombre + " - " + Mo.clase(pj), onOk: function (i) { candidatos(pj, slots[i], w); }, onCancel: function () { quita(w); } });
  }
  function candidatos(pj, sl, wPadre) {
    var d = D.PERSONAJES[pj.id], ids = Object.keys(S.inv).filter(function (k) { var e = D.EQ[k]; return e && S.inv[k] > 0 && e.slot === sl; });
    var items = [{ t: "(Quitar)", id: null, desc: 1 }].concat(ids.map(function (k) { return { t: nombreObj(k), id: k, der: "x" + S.inv[k], desc: 1 }; }));
    if (pj.eq[sl] === undefined) pj.eq[sl] = null;
    var diff = function (id) {
      var antes = Mo.stats(pj), eq = pj.eq[sl]; pj.eq[sl] = id; var desp = Mo.stats(pj); pj.eq[sl] = eq; var r = [];
      [["atk", "ATQ"], ["def", "DEF"], ["hp", "PV"], ["ep", "PE"], ["spd", "VEL"], ["mag", "MAG"], ["lck", "SUE"], ["cap", "BALAS"]].forEach(function (k) { if (antes[k[0]] !== desp[k[0]]) r.push(k[1] + " " + antes[k[0]] + "→" + desp[k[0]]); });
      var e = id && D.EQ[id], h = e && e.hab && e.hab.length ? "  +" + e.hab.length + " habilidades" : "", t = (r.length ? r.join("  ") : "Sin cambios") + h;
      return t.length > 46 ? t.slice(0, 46) : t;
    };
    var w = Lista({ items: items, x: 100, y: 80, w: 214, h: Math.min(items.length, 6) * 11 + 10, hl: 1, desc: function (it) { descBar(diff(it.id)); },
      onOk: function (i) {
        var nuevo = items[i].id, viejo = pj.eq[sl]; if (viejo === nuevo) return;
        if (viejo) dar(viejo, 1); if (nuevo) S.inv[nuevo]--; pj.eq[sl] = nuevo;
        var s = Mo.stats(pj); pj.hp = Math.min(pj.hp, s.hp); pj.ep = Math.min(pj.ep, s.ep); pj.balas = Math.min(pj.balas, s.cap); if (sl === "arma" && s.cap && !viejo) pj.balas = s.cap;
        Au.sfx("ok"); quita(w); quita(wPadre); slotsEquipo(pj);
      }, onCancel: function () { quita(w); } });
  }
  function menuMejoras(cb) {
    var base = ui.length, sel = 0;
    function abre() {
      var ids = {}, dueños = S.party.concat(Object.keys(S.reserva || {}).map(function (k) { return S.reserva[k]; }));
      dueños.forEach(function (pj) { ["arma", "armadura", "tomo"].forEach(function (sl) { if (pj.eq[sl]) ids[pj.eq[sl]] = 1; }); });
      Object.keys(S.inv).forEach(function (k) { var e = D.EQ[k]; if (e && S.inv[k] > 0 && (e.slot === "arma" || e.slot === "armadura" || e.slot === "tomo")) ids[k] = 1; });
      var ks = Object.keys(ids).filter(function (k) { return D.EQ[k] && (D.EQ[k].slot !== "tomo" || D.EQ[k].mej); });
      var bono = { arma: "+2 ATQ", armadura: "+2 DEF" }, TM = { ep: "+3 PE", hp: "+8 PV", atk: "+1 ATQ", cap: "+1 bala cada 2 niveles" };
      var items = ks.map(function (k) {
        var lv = S.mej[k] || 0, c = D.MEJORAS[lv], e = D.EQ[k];
        return { t: nombreObj(k), der: c ? c.oro + "o " + c.es + "E" : "Máx", id: k, desc: c ? "Siguiente: " + (e.slot === "tomo" ? TM[e.mej[0]] : bono[e.slot]) + "  (" + c.oro + " oro, " + c.es + " esq.)" : "Ya está al máximo." };
      });
      if (!items.length) { ui.length = base; toastMsg("No tienes equipo que mejorar."); if (cb) cb(); return; }
      var w = Lista({ items: items, sel: Math.min(sel, items.length - 1), x: 6, y: 22, w: 308, h: Math.min(items.length, 7) * 11 + 10, hl: 1, desc: function (it) { descBar(it.desc); },
        onMove: function (i) { sel = i; },
        onOk: function (i) {
          var k = items[i].id, lv = S.mej[k] || 0, c = D.MEJORAS[lv]; sel = i;
          if (!c) { Au.sfx("error"); return; }
          if (S.oro < c.oro || (S.inv.esquirla || 0) < c.es) { Au.sfx("error"); var antes = items[i].desc; items[i].desc = "Faltan oro o esquirlas de éter."; setTimeout(function () { items[i].desc = antes; }, 1400); return; }
          S.oro -= c.oro; S.inv.esquirla -= c.es; S.mej[k] = lv + 1; Au.sfx("guardar"); quita(w); abre();
        }, onCancel: function () { ui.length = base; if (cb) cb(); } });
    }
    panelFondo(function () { ventana(6, 4, 308, 16, 0); txt("Esquirlas " + (S.inv.esquirla || 0) + "    Oro " + S.oro, 14, 8, "y"); });
    abre();
  }
  function menuMision() {
    var l = ["Objetivo:"].concat(A.envuelve(S.obj || "Explora Villa Brasa.", 44)); l.push("");
    var q = [["El gato perdido", "gato_devuelto", "q_gato"], ["Mineral para Brann", "brann_hecho", "q_brann"], ["Colmillos para la aldeana", "colmillos_hecho", "q_colmillos", function () { return " (" + (S.inv.colmillo || 0) + "/3)"; }], ["Flores para Tilo", "flores_hecho", "q_flores", function () { return " (" + (S.inv.flor_neon || 0) + "/3)"; }], ["El viajero enfermo", "viajero_curado", "q_viajero"]];
    l.push("Misiones secundarias:"); q.forEach(function (x) { l.push((S.f[x[1]] ? "[x] " : S.f[x[2]] ? "[ ] " : "[?] ") + x[0] + (!S.f[x[1]] && S.f[x[2]] && x[3] ? x[3]() : "")); });
    pagina(l, null, "Misión");
  }
  function menuGuardar() {
    var ks = ["rapido", "1", "2", "3", "4", "5"];
    var items = ks.map(function (k) { return { t: k === "rapido" ? "Guardado rápido" : "Ranura " + k, der: "", desc: resumenSlot(leerSlot(k)) }; });
    var w = Lista({ items: items, x: 100, y: 6, w: 214, h: items.length * 11 + 10, hl: 1, titulo: null, desc: function (it) { descBar(it.desc); }, onOk: function (i) { if (guardar(ks[i])) { Au.sfx("guardar"); toastMsg("Partida guardada"); items[i].desc = resumenSlot(leerSlot(ks[i])); } else toastMsg("No se pudo guardar"); }, onCancel: function () { quita(w); } });
  }
  var SLOTS = ["auto", "rapido", "1", "2", "3", "4", "5"];
  function nombreSlot(k) { return k === "auto" ? "Auto  " : k === "rapido" ? "Rápido  " : "Ranura " + k + "  "; }
  function menuCargar(x, y) {
    var its = SLOTS.map(function (k) { var d = leerSlot(k); return { t: nombreSlot(k) + resumenSlot(d), off: !d }; });
    var w = Lista({ items: its, x: x, y: y, w: 308, h: its.length * 11 + 10, hl: 1, onOk: function (j) { var d = leerSlot(SLOTS[j]); if (d) { cargarDatos(d); empezar(false); } else Au.sfx("error"); }, onCancel: function () { quita(w); } });
  }
  function menuOpciones(x, y) {
    var items = [];
    function pon() {
      items.length = 0;
      items.push({ t: "Sonido: " + (Au.activo ? "sí" : "no"), k: "son", desc: "Activa o silencia todo el audio." });
      items.push({ t: "Música: " + OPC.mus + "/10", k: "mus", desc: "Volumen de la música." });
      items.push({ t: "Efectos: " + OPC.sfx + "/10", k: "sfx", desc: "Volumen de los efectos de sonido." });
      items.push({ t: "Vibración: " + (OPC.vib ? "sí" : "no"), k: "vib", desc: "En el celular, vibra al recibir golpes." });
      items.push({ t: "Alto contraste: " + (OPC.cont ? "sí" : "no"), k: "cont", desc: "Colores más intensos y definidos." });
      items.push({ t: "Menos destellos: " + (OPC.red ? "sí" : "no"), k: "red", desc: "Sin temblor de pantalla ni parpadeos blancos en combate." });
      items.push({ t: "Combate: " + (velRapida ? "rápido" : "normal"), k: "vel", desc: "Velocidad de las animaciones de combate." });
    }
    pon();
    var w = Lista({ items: items, x: x, y: y, w: 200, h: 7 * 11 + 10, hl: 1, desc: function (it) { descBar(it.desc); }, onCancel: function () { quita(w); },
      onOk: function (i) {
        var k = items[i].k;
        if (k === "son") { Au.mute(Au.activo); guardaSonido(Au.activo); }
        else if (k === "mus") OPC.mus = (OPC.mus + 2) % 12; else if (k === "sfx") OPC.sfx = (OPC.sfx + 2) % 12;
        else if (k === "vib") { OPC.vib ^= 1; if (OPC.vib) vibra(40); } else if (k === "cont") OPC.cont ^= 1; else if (k === "red") OPC.red ^= 1;
        else if (k === "vel") { velRapida = !velRapida; guardaVel(); }
        guardaOpc(); aplicaOpc(); Au.sfx("ok"); pon();
      } });
  }
  function pistaActual() {
    var f = S.f;
    if (f.cap3_fin) return "El capítulo 3 terminó. Visita a los vecinos de Puerto Salobre, equípate y espera el siguiente capítulo.";
    if (f.faro_abierto) return "Baja por el Faro Hueco: baja las tres palancas para abrir la reja del fondo y desciende al sótano. Lleva pociones: el Sifón es fuerte.";
    if (f.moraga_vencida) return "Con la llave del faro, ve al muelle al este de la costa y cruza hasta el Faro Hueco.";
    if (f.puerto_visto) return "La Capitana Moraga está en la taberna La Sirena Gris. Antes, mejora tu equipo en el puerto y ayuda a los vecinos (Bruno y Pelaya).";
    if (f.cap2_fin) return "Sigue el camino al norte desde el camino de Alba hasta la costa y busca Puerto Salobre.";
    if (f.cap2_fin_old) return "El capítulo 2 terminó. Visita a los vecinos de Alba, equípate y espera el siguiente capítulo.";
    if (f.varek_llega) return "El Duque Varek llega a la Cámara del Éter. Habla con él para el combate final.";
    if (f.roldan_vencido) return "Sube por la escalera del fondo del salón hasta la Cámara del Éter. Prepara pociones y guarda antes del jefe.";
    if (f.ysolde_libre) return "Sube al salón del castillo. El Capitán Roldán te cierra el paso: lleva pociones y usa Disparo Certero.";
    if (f.rey_rata_vencido) return "Recorre las cloacas hasta la reja del norte: abre las tres válvulas y sube al calabozo.";
    if (f.cloacas_entrada) return "En las cloacas, busca las dos válvulas (norte y oeste) para abrir la compuerta del este. Hay una sala con un jefe más allá.";
    if (f.kael_acido) return "Kael te espera en la reja de las cloacas, al sur de la plaza de Alba.";
    if (f.kael_hablado) return "Kael necesita una Esquirla de Éter, un Antídoto y un Tónico. Compra los dos últimos en el Emporio; la esquirla cae de bichos de las minas.";
    if (f.alba_entrada) return "Estás en Alba. Pregunta en la taberna y en la plaza; el taller de Kael (sureste) tiene lo que buscas.";
    if (f.cap2_inicio) return "Sigue el camino al oeste. En el puente te pedirán un salvoconducto: puedes pagar 150 de oro o abrirte paso peleando. En la puerta de Alba se lo entregas al guardia.";
    if (f.cap1_fin) return "Sal por el oeste de Villa Brasa hacia Alba. Antes, busca secretos (grietas con Granada, una puerta oxidada, bolsillos ocultos del bosque), termina misiones y mejora tu equipo con Brann.";
    if (f.recolector_vencido) return "El peligro de la mina pasó. Vuelve con el alcalde de Villa Brasa.";
    if (f.reja_abierta) return "Baja hasta el fondo de la mina. Lleva pociones, cúrate, guarda la partida y mejora tu equipo antes del jefe.";
    if (f.garra_vencido) return "Con la llave, entra a la Mina Vieja. Si te cuesta, habla con Brann y sube tu nivel en el bosque.";
    if (f.ysolde_unida) return "Sigue el sendero del bosque al este, cruza el puente y busca el campamento. Ysolde te ayuda sola en combate.";
    return "Habla con el alcalde y recorre Villa Brasa. Luego cruza la puerta del este hacia el Bosque Sombrío.";
  }
  function menuAyuda() {
    var items = [{ t: "Pista", k: "p" }, { t: "Controles", k: "c" }, { t: "Consejos", k: "t" }];
    var w = Lista({ items: items, x: 100, y: 6, w: 100, h: 3 * 11 + 10, hl: 1, onCancel: function () { quita(w); },
      onOk: function (i) {
        var k = items[i].k;
        if (k === "p") pagina(["Objetivo:"].concat(A.envuelve(S.obj || "Explora Villa Brasa.", 40), [""], ["Pista:"], A.envuelve(pistaActual(), 40)), null, "Pista");
        else if (k === "c") pagina(["Mover: flechas o WASD (o la cruz táctil)", "Aceptar / hablar: Enter, Z o Espacio (A)", "Volver: Esc, X o Retroceso (B)", "Menú: M", "Guardado rápido: F5   Carga rápida: F9", "En combate: M cambia la velocidad"], null, "Controles");
        else pagina(["No hay combates al azar: los enemigos se ven en el mapa y solo te notan de frente.", "Atacarlos antes de que te vean da ventaja en combate.", "Las armas de fuego gastan balas: lleva balas de sobra.", "Tus aliados luchan solos; tú diriges a Maren.", "Cada tomo da una mejora o una habilidad; solo puedes llevar uno.", "Las grietas y rocas sospechosas esconden secretos."], null, "Consejos");
      } });
  }
  function abrirMenu() {
    Au.sfx("ok"); var base = ui.length;
    var panel = panelFondo(function () {
      g.fillStyle = "#0b0d1a"; g.fillRect(100, 6, 214, 38 + S.party.length * 24); ventana(100, 6, 214, 38 + S.party.length * 24, 0); txt("Oro " + S.oro, 108, 11, "y"); txt(fmtTiempo(S.tiempo), 280, 11, "4");
      S.party.forEach(function (p, i) { var s = Mo.stats(p), y = 26 + i * 24; g.drawImage(A.personaje(D.PERSONAJES[p.id].sprite, "down", 0), 106, y - 2); txt(p.nombre + "  Nv " + p.nivel, 126, y, "5"); txt("PV " + p.hp + "/" + s.hp + "  PE " + p.ep + "/" + s.ep, 126, y + 11, p.hp <= 0 ? "R" : "4"); });
      txt(mapa.def.nombre, 108, 28 + S.party.length * 24 + 4, "3");
    });
    var items = [{ t: "Estado", k: "estado" }, { t: "Objetos", k: "obj" }, { t: "Habilidades", k: "hab" }, { t: "Recargar", k: "rec" }, { t: "Equipo", k: "eq" }, { t: "Mapa", k: "mapa" }, { t: "Misión", k: "mision" }, { t: "Guardar", k: "guardar" }, { t: "Cargar", k: "cargar" }, { t: "Ayuda", k: "ayuda" }, { t: "Opciones", k: "opc" }, { t: "Título", k: "titulo" }];
    var w = Lista({ items: items, x: 6, y: 6, w: 90, h: items.length * 11 + 10, hl: 1, onCancel: function () { cerrar(); },
      onOk: function (i) {
        var k = items[i].k;
        if (k === "estado") selMiembro("Estado", function (pj) { estadoPJ(pj); }, null, 100);
        else if (k === "obj") menuObjetos(); else if (k === "hab") menuHabFuera(); else if (k === "rec") menuRecargaFuera(); else if (k === "eq") menuEquipo(); else if (k === "mapa") menuMapa(); else if (k === "mision") menuMision(); else if (k === "guardar") menuGuardar();
        else if (k === "cargar") menuCargar(6, 40); else if (k === "ayuda") menuAyuda(); else if (k === "opc") menuOpciones(100, 6);
        else { var c = Lista({ items: [{ t: "Volver al título (sin guardar)" }, { t: "Cancelar" }], x: 100, y: 120, w: 214, h: 32, hl: 1, onOk: function (j) { if (j === 0) { ui.length = base; volverTitulo(); } else quita(c); }, onCancel: function () { quita(c); } }); }
      } });
    function cerrar() { ui.length = base; }
  }
  /* ---------- tienda ---------- */
  function tienda(id, cb) {
    var T = D.TIENDAS[id], base = ui.length;
    var lcomp = null;
    panelFondo(function () { ventana(84, 6, 150, 16, 0); txt("Oro " + S.oro, 92, 9, "y"); if (lcomp && lcomp.items[lcomp.sel]) txt("Tienes " + (S.inv[lcomp.items[lcomp.sel].id] || 0), 166, 9, "c"); });
    var raiz = Lista({ items: [{ t: "Comprar" }, { t: "Vender" }, { t: "Salir" }], x: 6, y: 6, w: 70, h: 44, hl: 1, titulo: null,
      onOk: function (i) { if (i === 0) comprar(); else if (i === 1) vender(0); else salir(); }, onCancel: salir });
    function salir() { ui.length = base; if (cb) cb(); }
    /* el equipo se compra una sola vez: si ya lo tienes (en la mochila o puesto en alguien) no se vende de nuevo */
    function yaTiene(k) {
      if (!D.EQ[k]) return false; if (S.inv[k] > 0) return true;
      return S.party.concat(Object.keys(S.reserva || {}).map(function (q) { return S.reserva[q]; })).some(function (p) { return p.eq && Object.keys(p.eq).some(function (sl) { return p.eq[sl] === k; }); });
    }
    function comprar() {
      var items = T.items.map(function (k) { var o = D.OBJ[k] || D.EQ[k], ya = yaTiene(k); return { t: o.nombre + (o.paq ? " x" + o.paq : ""), der: ya ? "Ya lo tienes" : o.precio + "o", id: k, desc: o.desc, off: ya }; });
      var w = Lista({ items: items, x: 6, y: 52, w: 308, h: 7 * 11 + 8, hl: 1, desc: function (it) { descBar(it.desc); },
        onOk: function (i) { var o = D.OBJ[items[i].id] || D.EQ[items[i].id]; if (yaTiene(items[i].id)) { Au.sfx("error"); toastMsg("Ya lo tienes"); } else if (S.oro >= o.precio) { S.oro -= o.precio; dar(items[i].id, o.paq || 1); Au.sfx("comprar"); items[i].off = yaTiene(items[i].id); items[i].der = items[i].off ? "Ya lo tienes" : o.precio + "o"; } else { Au.sfx("error"); toastMsg("Oro insuficiente"); } }, onCancel: function () { lcomp = null; quita(w); } });
      lcomp = w;
    }
    function vender(sel) {
      var ids = Object.keys(S.inv).filter(function (k) { var o = D.OBJ[k] || D.EQ[k]; return S.inv[k] > 0 && o && !o.clave && o.precio > 0; });
      if (!ids.length) { toastMsg("No tienes nada que vender."); return; }
      var items = ids.map(function (k) { var o = D.OBJ[k] || D.EQ[k]; return { t: o.nombre + " x" + S.inv[k], der: Math.max(1, Math.floor(o.precio / (o.paq || 1) / 2)) + "o", id: k, desc: o.desc }; });
      var w = Lista({ items: items, sel: Math.min(sel, items.length - 1), x: 6, y: 52, w: 308, h: 7 * 11 + 8, hl: 1, desc: function (it) { descBar(it.desc); },
        onOk: function (i) { var k = ids[i], o = D.OBJ[k] || D.EQ[k]; S.inv[k]--; S.oro += Math.max(1, Math.floor(o.precio / (o.paq || 1) / 2)); Au.sfx("comprar"); var s = w.sel; quita(w); vender(s); }, onCancel: function () { quita(w); } });
    }
  }

  /* ---------- combate ---------- */
  var velRapida = (function () { try { return localStorage.getItem("eter_vel") === "1"; } catch (e) { return false; } })();
  function guardaVel() { try { localStorage.setItem("eter_vel", velRapida ? "1" : "0"); } catch (e) {} }
  var C = null, EST_LETRA = { aturdido: ["Z", "y"], veneno: ["V", "l"], quemadura: ["Q", "o"], defup: ["D", "c"], atkup: ["A", "R"], cegado: ["C", "w"] };
  function combate(lista, o, fin) {
    var st = Mo.nuevoCombate(S.party, lista, S.inv, { jefe: o.jefe, sorpresa: o.sorpresa }); if (o.sinHuir || o.jefe) st.sinHuir = true;
    C = { st: st, fin: fin, o: o, fase: "intro", t: 0, msg: "", cola: [], vis: {}, fx: [], pop: [], planes: {}, qi: 0, shake: 0, fondo: o.fondo || "bosque", espera: 0, anim: null, cmd: null, cursor: null, cmdSel: {}, parts: [], proy: [], act: null, hold: 0, musicaPrev: mapa ? mapa.def.musica : "pueblo" };
    snapVis(true); Object.keys(C.vis).forEach(function (k) { if (C.vis[k].ally && C.vis[k].muerto) C.vis[k].kop = 1; });
    var n = st.e.length; C.msg = o.sorpresa === "a" ? "¡Ataque sorpresa!" : o.sorpresa === "e" ? "¡Te emboscaron!" : o.jefe ? st.e[0].nombre + " bloquea el camino!" : (n > 1 ? "Aparecen " + n + " enemigos!" : st.e[0].nombre + " aparece!");
    transicion(function () { modo = "combate"; Au.musica(o.musica || (o.jefe ? "jefe" : "combate")); C.t = 0; }, null, "#ffffff", 0.22);
  }
  function snapVis(nuevo) {
    var all = C.st.a.concat(C.st.e);
    all.forEach(function (c) {
      var v = C.vis[c.id] || (C.vis[c.id] = { flash: 0, alpha: 1, muerto: false, est: {} });
      v.ally = c.bando === "a"; if (v.kop == null) v.kop = 0; v.hp = Mo.hp(c); v.ep = c.pj ? c.pj.ep : 0; v.balas = c.pj ? c.pj.balas : 0; v.muerto = Mo.hp(c) <= 0; if (v.muerto) v.alpha = 0; else v.alpha = 1;
      v.est = {}; Object.keys(c.est).forEach(function (k) { if (EST_LETRA[k]) v.est[k] = 1; });
    });
  }
  var LABesc = 1, LABc = {}, MODO_LAB = /[?&]test/.test(location.search);
  var L = E.Lucha, HPOS = [[88, 106], [54, 98], [24, 108]];
  function tamEne(e) { var hm = L.HUM[e.sprite]; if (hm) return { w: 22 * hm[1], h: 38 * hm[1] }; var c = A.enemigo(e.sprite); return { w: c.width, h: c.height }; }
  function posEneXY(i) { var n = C.st.e.length, xs = n <= 1 ? [236] : n === 2 ? [206, 264] : n === 3 ? [180, 232, 286] : [172, 210, 250, 290]; return { x: xs[Math.min(i, xs.length - 1)], y: n <= 1 ? 104 : (i % 2 ? 107 : 99) }; }
  function figDe(id) {
    var i, a = C.st.a, e = C.st.e;
    if (id === "senuelo") return C.vis.senuelo ? { lado: "a", i: -1, x: 128, y: 106, w: 16, h: 38, c: C.st.sen || { id: id } } : null;
    if (id === "torreta") return C.vis.torreta ? { lado: "a", i: -1, x: 36, y: 113, w: 16, h: 20, c: { id: id } } : null;
    for (i = 0; i < a.length; i++) if (a[i].id === id) { var hp = HPOS[Math.min(i, 2)]; return { lado: "a", i: i, x: hp[0], y: hp[1], w: 22, h: 38, c: a[i] }; }
    for (i = 0; i < e.length; i++) if (e[i].id === id) { var p = posEneXY(i), tm = tamEne(e[i]); return { lado: "e", i: i, x: p.x, y: p.y, w: tm.w, h: tm.h, c: e[i] }; }
    return null;
  }
  function centroTarget(id) { var f = figDe(id), v = C.vis[id]; if (!f) return { x: 160, y: 70 }; return { x: f.x + (v && v.ox || 0), y: f.y - f.h * .5 }; }
  function quienLab(id) { return C.st.a.concat(C.st.e).filter(function (c) { return c.id === id; })[0]; }
  function popup(id, s, c) { var p = centroTarget(id), r = C.act && (C.act.anim === "rafaga" || C.act.anim === "disparo2") && C.act.id !== id, k = r ? (C.act.pk = (C.act.pk || 0) + 1) : 0; C.pop.push({ x: p.x + (r ? ((k % 3) - 1) * 15 : 0), y: p.y - 8 - (r ? (k % 2) * 7 : 0), s: s, c: c, t: 0 }); }
  var espFija = false;
  function espEntre(def) { var q = C.cola[0], a = C.act; if (C.anim === "torre_art" && q && q.t === "dmg") return .08; if (C.anim === "torre_art" && q && q.t === "ttiro") return .25; if (C.anim === "torre_raf" && q && q.t === "ttiro") return .1; if (C.anim === "torre_can" && q && q.t === "ttiro") return .2; if (a && q && (q.t === "dmg" || q.t === "fallo") && !q.dot && (a.anim === "rafaga" || a.anim === "disparo2")) { espFija = true; return a.anim === "rafaga" ? a.cad || .22 : .19; } return def; }
  function efecto(tipo, id) { var p = centroTarget(id); C.fx.push({ tipo: tipo || "tajo", x: p.x, y: p.y, t: 0, dur: tipo === "explosion" ? 0.5 : 0.35 }); }
  function nuevaRonda() {
    if (LABc.inmortal) { C.st.a.forEach(function (a) { a.pj.hp = a.st.hp; a.pj.ep = a.st.ep; a.pj.balas = a.st.cap; }); snapVis(); }
    C.planes = {}; var lid = Mo.vivos(C.st.a).filter(function (c) { return c.id === C.st.lider; })[0] || Mo.vivos(C.st.a)[0]; C.vivosA = [lid.id]; C.qi = 0; C.fase = "menu"; C.msg = ""; abreComandos();
  }
  function actorActual() { return C.st.a.filter(function (c) { return c.id === C.vivosA[C.qi]; })[0]; }
  function abreComandos() {
    var a = actorActual(), pj = a.pj, gun = a.st.cap > 0, hayHab = Mo.habilidades(pj).some(function (h) { return D.HAB[h].tipo !== "buff" || true ? Mo.puedeUsar(C.st, a, h) : false; });
    var hayObj = Object.keys(S.inv).some(function (k) { var o = D.OBJ[k]; return o && S.inv[k] > 0 && !o.clave && o.uso !== "rec" && o.uso !== "retorno"; });
    var items = [{ t: gun && pj.balas <= 0 ? "Culata" : "Atacar" }, { t: "Habilidad", off: !hayHab }, { t: "Objeto", off: !hayObj }, { t: "Defender" }, { t: "Recargar" + (gun ? " (" + (S.inv.bala || 0) + ")" : ""), off: !Mo.puedeRecargar(C.st, a) }, { t: "Huir", off: !!C.st.sinHuir }];
    C.cmd = Lista({ items: items, cols: 3, x: 4, y: 150, w: 312, h: 30, hl: 1, sel: C.cmdSel[a.id] || 0,
      onMove: function (s) { C.cmdSel[a.id] = s; },
      onOk: function (i) { C.cmdSel[a.id] = i; comando(i, a); },
      onCancel: function () { if (C.qi > 0) { quita(C.cmd); C.qi--; delete C.planes[C.vivosA[C.qi]]; abreComandos(); } } });
  }
  function confirmaPlan(plan) {
    var base = ui.indexOf(C.cmd); if (base >= 0) ui.length = base;
    C.planes[C.vivosA[C.qi]] = plan; C.qi++; C.cursor = null;
    if (C.qi >= C.vivosA.length) ejecutarRonda(); else abreComandos();
  }
  function elige(tipo, cb, filtro) {
    var lista = (tipo === "e" ? C.st.e : C.st.a).filter(function (c) { return filtro ? filtro(c) : Mo.hp(c) > 0; });
    if (!lista.length) { Au.sfx("error"); return; }
    if (tipo === "e" && lista.length === 1) { cb(lista[0].id); return; }
    var w = { i: 0, solo: true };
    C.cursor = lista[0];
    w.entrada = function (k) {
      if (k === "left" || k === "up") w.i = (w.i + lista.length - 1) % lista.length; else if (k === "right" || k === "down") w.i = (w.i + 1) % lista.length;
      else if (k === "ok") { var id = lista[w.i].id; quita(w); C.cursor = null; Au.sfx("ok"); cb(id); return; } else if (k === "cancel") { quita(w); C.cursor = null; Au.sfx("cancel"); return; } else return;
      C.cursor = lista[w.i]; Au.sfx("mover");
    };
    w.dib = function () { if (C.cursor) { ventana(4, 4, 312, 15, 1); txtC(C.cursor.nombre + (tipo === "e" ? "" : "  PV " + Mo.hp(C.cursor)), 6, "y"); } };
    ui.push(w);
  }
  function comando(i, a) {
    var pj = a.pj;
    if (i === 0) elige("e", function (id) { confirmaPlan({ t: "atacar", obj: id }); });
    else if (i === 1) {
      var hs = Mo.habilidades(pj), items = hs.map(function (h) { var hb = D.HAB[h], c = [], epc = Mo.epHab(C.st, hb); if (epc) c.push(epc + " PE"); if (hb.balas) c.push(hb.balas + " bala" + (hb.balas > 1 ? "s" : "")); if (hb.rafaga) c.push("todas las balas"); if (hb.hpCosto) c.push(Math.round(hb.hpCosto * 100) + "% PV"); return { t: hb.nombre, der: c.join(" + "), off: !Mo.puedeUsar(C.st, a, h), id: h, desc: hb.desc }; });
      var w = Lista({ items: items, cols: 1, x: 6, y: 24, w: 308, h: Math.min(items.length, 6) * 11 + 10, hl: 1, desc: function (it) { descBar(it.desc); }, onCancel: function () { quita(w); },
        onOk: function (k) { var hb = D.HAB[items[k].id], id = items[k].id;
          if (hb.obj === "e") elige("e", function (t) { confirmaPlan({ t: "hab", hab: id, obj: t }); });
          else if (hb.obj === "a") elige("a", function (t) { confirmaPlan({ t: "hab", hab: id, obj: t }); });
          else confirmaPlan({ t: "hab", hab: id }); } });
    } else if (i === 2) {
      var ids = Object.keys(S.inv).filter(function (k) { var o = D.OBJ[k]; return o && S.inv[k] > 0 && !o.clave && o.uso !== "rec" && o.uso !== "retorno"; });
      var it2 = ids.map(function (k) { return { t: D.OBJ[k].nombre, der: "x" + S.inv[k], id: k, desc: D.OBJ[k].desc }; });
      var w2 = Lista({ items: it2, x: 6, y: 24, w: 308, h: Math.min(it2.length, 6) * 11 + 10, hl: 1, desc: function (it) { descBar(it.desc); }, onCancel: function () { quita(w2); },
        onOk: function (k) { var id = ids[k], o = D.OBJ[id];
          if (o.uso === "E") confirmaPlan({ t: "obj", item: id });
          else if (o.uso === "k") elige("a", function (t) { confirmaPlan({ t: "obj", item: id, obj: t }); }, function (c) { return Mo.hp(c) <= 0; });
          else elige("a", function (t) { confirmaPlan({ t: "obj", item: id, obj: t }); }); } });
    } else if (i === 3) confirmaPlan({ t: "def" });
    else if (i === 4) confirmaPlan({ t: "rec" });
    else if (i === 5) confirmaPlan({ t: "huir" });
  }
  function ejecutarRonda() {
    C.fase = "anim"; snapVis(); C.cola = Mo.resolverRonda(C.st, C.planes); C.espera = 0.15; C.anim = null;
  }
  function sigEvento() {
    if (!C.lab && C.cola[0] && C.cola[0].t === "acc" && C.msgT != null && C.t - C.msgT < 1.2) { C.espera = 1.2 - (C.t - C.msgT); return; }
    var m0 = C.msg, e = C.cola.shift(); if (!e) { if (C.lab) { C.fase = "lab"; return; } if (C.st.fin) terminar(C.st.fin); else nuevaRonda(); return; }
    var v = C.vis[e.id];
    switch (e.t) {
      case "acc": C.msg = e.s; C.anim = e.anim; C.actor = e.id; if (e.ep != null && v) v.ep = e.ep; if (e.balas != null && v) v.balas = e.balas; if (e.anim !== "disparo" && e.anim !== "vampiro" && e.anim !== "transmuta" && e.anim !== "disparo2" && e.anim !== "apunta" && e.anim !== "rafaga" && e.anim !== "flash" && e.anim !== "senuelo" && e.anim !== "torreta") Au.sfx(e.anim === "tajo" ? "tajo" : e.anim === "rayo" ? "rayo" : e.anim === "explosion" ? "explosion" : e.anim === "cura" || e.anim === "sanar" ? "cura" : e.anim === "escudo" ? "escudo" : e.anim === "recarga" ? "recarga" : e.anim === "huir" ? "huir" : "magia"); C.act = creaAccion(e); C.espera = C.act ? (C.act.tg.length || C.act.usaImp ? C.act.imp : C.act.dur) : .7; break;
      case "txt": C.msg = e.s; C.espera = 0.8; break;
      case "balas": if (v) v.balas = e.balas; C.msg = e.s || C.msg; Au.sfx("recarga"); C.espera = 0.7; break;
      case "dmg": if (C.anim === "vampiro" && !e.dot && e.id !== C.actor) C.chupa = centroTarget(e.id);
        if (C.sonImp && C.anim === "torre_art") { C.sonImp = false; Au.sfx("explosion"); } if (v) { v.hp = e.hp; v.flash = OPC.red ? 0 : 0.2; if (!e.dot) v.hit = .35; } if (!e.dot) golpeVisual(e); popup(e.id, "-" + e.n + (e.crit ? "!" : ""), e.dot ? "l" : e.crit ? "y" : e.deb ? "o" : "w"); if (!e.dot) efecto(C.anim === "disparo" || C.anim === "vampiro" || C.anim === "apunta" || C.anim === "rafaga" ? "impacto" : C.anim === "torre_raf" || C.anim === "torre_can" ? "impacto" : C.anim === "torre_art" ? "explosion" : C.anim === "sanar" ? "cura" : C.anim, e.id); if (v && C.vis[e.id] && C.st.a.some(function (a) { return a.id === e.id; })) { C.shake = OPC.red ? 0 : 0.25; vibra(e.crit ? 70 : 35); } if (!e.dot) Au.sfx("golpe"); if (e.crit) C.msg += " ¡Crítico!"; else if (e.deb) C.msg += " ¡Es su punto débil!"; C.espera = espEntre(0.55); break;
      case "cura": if (C.anim === "vampiro" && C.chupa) { var cf = centroTarget(e.id); for (var kk = 0; kk < 10; kk++) { var px = C.chupa.x + (Math.random() - .5) * 14, py = C.chupa.y + (Math.random() - .5) * 18; C.parts.push({ x: px, y: py, vx: (cf.x - px) * 2.2, vy: (cf.y - py) * 2.2, g: 0, t: 0, life: .45, c: kk % 2 ? "#ff2a55" : "#ffffff", s: kk % 3 ? 1 : 2 }); } }
        if (v) v.hp = e.hp; popup(e.id, "+" + e.n, "l"); if (e.revive && v) { v.muerto = false; v.alpha = 1; } efecto("cura", e.id); C.espera = 0.5; break;
      case "ep": if (v) v.ep = e.ep; popup(e.id, (e.n > 0 ? "+" : "") + e.n + " PE", "c"); C.espera = 0.4; break;
      case "fallo": popup(e.id, "Falla", "4"); if (v && !v.ally) v.esq = .3; if (C.act && C.act.anim === "rafaga") tiroRafaga(centroTarget(e.id), true); C.espera = espEntre(0.4); break;
      case "estado": if (v) { if (e.off) delete v.est[e.e]; else if (EST_LETRA[e.e]) v.est[e.e] = 1; } if (!e.off && D.ESTADOS[e.e]) { var q = C.st.a.concat(C.st.e).filter(function (c) { return c.id === e.id; })[0]; C.msg = (q ? q.nombre : "") + ": " + D.ESTADOS[e.e] + "!"; C.espera = 0.55; } else C.espera = 0.05; break;
      case "muere": if (e.id === "senuelo" && v) { v.muerto = true; v.morir = .6; chispas(128, 94, 14, ["#a8763f", "#d8b46a", "#ffffff", "#00e5ff"], 90, 260); C.msg = "El señuelo se rompe."; Au.sfx("golpe"); C.espera = .5; break; } if (v) { v.muerto = true; if (!v.ally) { v.morir = 0.7; var cm = centroTarget(e.id); chispas(cm.x, cm.y, 18, ["#ff2fd0", "#00e5ff", "#ffffff"], 110, 80); } } Au.sfx("muerte"); C.espera = 0.6; break;
      case "maestria": C.msg = "¡Maestría de " + e.nom + ": rango " + e.r + "!"; if (e.nuevas.length) C.cola.unshift({ t: "txt", s: "Aprende: " + e.nuevas.join(", ") }); Au.sfx("nivel"); C.espera = 1.2; break;
      case "senuelo": C.vis.senuelo = { flash: 0, alpha: 0, entra: .45, muerto: false, est: {}, hp: e.hp, max: e.max, ally: true, kop: 0, hit: 0 }; C.msg = "¡El señuelo atrae a los enemigos!"; chispas(128, 106, 8, ["#a8763f", "#d8b46a", "#ffffff"], 50, 120); C.espera = .7; break;
      case "torreta": C.vis.torreta = { flash: 0, alpha: 0, entra: .5, muerto: false, est: {}, hp: 1, ally: true, kop: 0, hit: 0, ang: 0, rc: 0, nv: e.nv || 1 }; C.msg = "¡Torreta desplegada!"; Au.sfx("escudo"); C.espera = .7; break;
      case "tmejora": { var vm = C.vis.torreta; if (vm) { vm.nv = e.nv; vm.up = .6; } var fm = figDe("torreta"); if (fm) chispas(fm.x, fm.y - 14, 16, ["#ffffff", "#00e5ff", "#f2c94c"], 90, 0); C.msg = "¡Torreta mejorada! Nv. " + e.nv; Au.sfx("ok"); Au.sfx("comprar"); C.espera = .9; break; }
      case "ttiro": {
        var vt = C.vis.torreta, nv = e.nv || (vt && vt.nv) || 1, mt = vt && vt.muz || { x: 76, y: 108 };
        if (e.todos) {
          C.anim = "torre_art";
          if (e.lanza) {
            if (vt) { vt.rc = .3; vt.ang = -1.0; vt.humo = .5; }
            C.msg = "¡La artillería abre fuego!"; Au.sfx("explosion"); C.shake = Math.max(C.shake || 0, .16);
            C.fx.push({ tipo: "destello", x: mt.x, y: mt.y, dir: 1, t: 0, dur: .22 }); chispas(mt.x, mt.y, 10, ["#e9ecf7", "#9aa3c7", "#ffffff"], 55, -50);
            C.proy.push({ x0: mt.x, y0: mt.y, x1: mt.x + 4 + Math.random() * 14, y1: -30, t: 0, dur: .36, tipo: "obus", c: "#d9a566" });
            C.espera = .5; break;
          }
          C.msg = "¡Los proyectiles caen del cielo!"; C.sonImp = true;
          e.todos.forEach(function (id, k) { var ob = centroTarget(id); C.proy.push({ x0: ob.x, y0: -30, x1: ob.x, y1: ob.y, t: -k * .05, dur: .2, tipo: "obus", c: "#d9a566" }); });
          C.espera = .2; espFija = true; break;
        }
        var tt = centroTarget(e.a), can = nv >= 4; if (vt) { vt.ang = Math.atan2(tt.y - mt.y, tt.x - mt.x); vt.rc = can ? .25 : e.rafaga ? .08 : .15; }
        C.anim = e.rafaga ? "torre_raf" : can ? "torre_can" : "disparo"; C.msg = can ? "¡El cañón de la torreta dispara!" : "La torreta dispara!"; Au.sfx(can ? "explosion" : "disparo"); if (can) C.shake = Math.max(C.shake || 0, .1);
        C.fx.push({ tipo: "destello", x: mt.x, y: mt.y, dir: 1, t: 0, dur: can ? .16 : .1 }); C.proy.push({ x0: mt.x, y0: mt.y, x1: tt.x, y1: tt.y, t: 0, dur: can ? .14 : .1, tipo: "bala", c: can ? "#ffb347" : "#fff3a0", gr: can ? 6 : 3 }); chispas(mt.x - 2, mt.y + 3, can ? 5 : 2, ["#f2c94c", "#a8763f"], 40, 300); C.espera = can ? .15 : e.rafaga ? .12 : .3; break; }
      case "tfin": if (C.vis.torreta) { C.vis.torreta.muerto = true; C.vis.torreta.morir = .5; } C.msg = "La torreta se apaga."; C.espera = .5; break;
      case "sfin": if (C.vis.senuelo) { C.vis.senuelo.muerto = true; C.vis.senuelo.morir = .5; } C.msg = "El señuelo se deshace."; C.espera = .5; break;
      case "invoca": C.msg = e.s; C.vis[e.id] = { flash: 0, alpha: 0, entra: 0.5, muerto: false, est: {}, hp: C.st.e.filter(function (q) { return q.id === e.id; })[0].hp, ep: 0, balas: 0 }; Au.sfx("escudo"); C.espera = 0.9; break;
      case "fin": C.espera = 0.3; break;
      default: C.espera = 0.05;
    }
    if (C.msg !== m0) C.msgT = C.t;
    if (e.t !== "acc" && e.t !== "fin" && !espFija) C.espera *= 1.4; espFija = false;
  }
  function terminar(r) {
    C.fase = "fin";
    if (r === "victoria") {
      Au.musica("victoria"); var rec = Mo.recompensa(C.st), l = ["¡Victoria!"], mensaje = ["Obtienes " + rec.xp + " de XP y " + rec.oro + " de oro."];
      S.oro += rec.oro; Object.keys(rec.drops).forEach(function (k) { dar(k, rec.drops[k]); mensaje.push("Botín: " + nombreObj(k) + (rec.drops[k] > 1 ? " x" + rec.drops[k] : "")); });
      Mo.finCombate(C.st, S.party);
      pagina(mensaje, function () { darXp(rec.xp, function () { cierraCombate("victoria"); }); }, "¡Victoria!");
    } else if (r === "huida") { Mo.finCombate(C.st, S.party); cierraCombate("huida"); }
    else { Au.musica("derrota"); C.msg = "El grupo ha caído..."; setTimeout(function () { var f = C.fin; C = null; f("derrota"); }, 1500); }
  }
  function cierraCombate(r) {
    var f = C.fin; transicion(function () { C = null; modo = "mapa"; Au.musica(mapa.def.musica); }, function () { f(r); }, "#000", 0.2);
  }
  function actualizaCombate(dt, toks) {
    if (!C) return;
    if (toks.indexOf("menu") >= 0 && C.fase !== "fin") { velRapida = !velRapida; guardaVel(); C.velAviso = 1.4; Au.sfx("ok"); }
    if (C.velAviso > 0) C.velAviso -= dt;
    if (velRapida) dt *= 2; dt *= LABesc;
    C.t += dt; if (C.shake > 0) C.shake -= dt;
    C.pop.forEach(function (p) { p.t += dt; p.y -= 14 * dt; }); C.pop = C.pop.filter(function (p) { return p.t < 0.9; });
    C.fx.forEach(function (f) { f.t += dt; }); C.fx = C.fx.filter(function (f) { return f.t < f.dur; });
    Object.keys(C.vis).forEach(function (k) { var v = C.vis[k]; if (v.entra > 0) { v.entra -= dt; v.alpha = 1 - Math.max(0, v.entra) / 0.5; } if (v.flash > 0) v.flash -= dt; if (v.muerto && v.morir > 0) { v.morir -= dt; v.alpha = Math.max(0, v.morir / 0.7); }
      if (v.hit > 0) v.hit -= dt; if (v.esq > 0) v.esq -= dt; if (v.rc > 0) v.rc -= dt; v.ox = v.ox || 0;
      if (v.ally) { v.kop += ((v.muerto ? 1 : 0) - v.kop) * Math.min(1, dt * 6); var ac0 = C.fase === "menu" && C.vivosA && C.vivosA[C.qi] === k && !v.muerto; v.stepx = (v.stepx || 0) + ((ac0 ? 8 : 0) - (v.stepx || 0)) * Math.min(1, dt * 10); } });
    actualizaFx(dt, toks);
    if (C.fase === "intro") { if (C.t > 1.2) { nuevaRonda(); } return; }
    if (C.fase === "anim" && !ui.length) {
      var rapido = toks.indexOf("ok") >= 0 || held.ok; C.espera -= dt * (rapido ? 3 : 1); if (C.espera <= 0 && !(C.act && C.act.t < C.act.dur && (!C.cola.length || C.cola[0].t === "acc"))) sigEvento();
    }
  }

  /* ---------- combate lateral: acciones, partículas y dibujo ---------- */
  function objetivosDe() {
    var ids = [], k; for (k = 0; k < C.cola.length; k++) { var q = C.cola[k]; if (q.t === "acc" || q.t === "fin") break; if (((q.t === "dmg" && !q.dot) || q.t === "cura" || q.t === "fallo") && ids.indexOf(q.id) < 0) ids.push(q.id); }
    return ids;
  }
  function creaAccion(e) {
    var f = figDe(e.id); if (!f) return null;
    var an = L.DUR[e.anim] ? e.anim : "magia", tg = objetivosDe(), ac = { id: e.id, anim: an, t: 0, lado: f.lado, dir: f.lado === "a" ? 1 : -1, tg: tg, dur: L.DUR[an], imp: L.IMP[an], dx: 0, dy: 0, nd: 0, aw: f.w };
    if (tg.length) { var sx = 0, sy = 0; tg.forEach(function (id) { var c = centroTarget(id); sx += c.x; sy += c.y; }); ac.T = { x: sx / tg.length, y: sy / tg.length }; var ft = figDe(tg[0]); ac.tw = ft ? ft.w : 20; ac.ty = ft ? ft.y : f.y; ac.propio = tg.length === 1 && tg[0] === e.id; }
    if (an === "flash" || an === "senuelo" || an === "torreta" || an === "transmuta") ac.usaImp = true;
    if (an === "flash") { var sx2 = 0, sy2 = 0, n2 = 0; C.st.e.forEach(function (q) { var v2 = C.vis[q.id]; if (v2 && !v2.muerto) { var c2 = centroTarget(q.id); sx2 += c2.x; sy2 += c2.y; n2++; } }); if (n2) ac.T = { x: sx2 / n2, y: sy2 / n2 - 6 }; }
    if (an === "rafaga") { ac.n = e.n || 4; ac.cad = e.cad || (ac.n <= 8 ? .22 : Math.max(.055, 1.8 / ac.n)); ac.fin = .9 + ac.n * ac.cad; ac.dur = ac.fin + .35; }
    if (an === "tajo" && ac.T && !ac.propio) { ac.dx = L.cl(ac.T.x - ac.dir * (ac.tw * .5 + f.w * .5 + 2) - f.x, -230, 230); ac.dy = L.cl(ac.ty - f.y, -10, 10); }
    return ac;
  }
  function offAccion(ac) {
    var t = ac.t, o = { x: 0, y: 0, mov: false };
    if (ac.anim === "tajo") { var p = L.K(t, [[0, 0], [.2, 0], [.38, 1], [.5, 1], [.95, 0]]), w = L.K(t, [[0, 0], [.2, 1], [.3, 1], [.36, 0], [.95, 0]]); o.x = ac.dx * p - ac.dir * 4 * w; o.y = ac.dy * p; o.mov = (t > .2 && t < .4) || (t > .52 && t < .95); }
    else if (ac.anim === "huir") { o.x = -ac.dir * 70 * L.sm(L.cl(t / .6, 0, 1)); o.mov = true; }
    return o;
  }
  function faseMon(ac) {
    if (!ac) return { car: 0, gol: 0, mv: false };
    var t = ac.t, r = L.ramp;
    if (ac.anim === "tajo") return { car: r(t, 0, .2) * (t < .34 ? 1 : 1 - r(t, .34, .4)), gol: t < .38 ? 0 : t < .5 ? r(t, .38, .44) : 1 - r(t, .5, .9), mv: (t > .2 && t < .4) || (t > .52 && t < .95) };
    if (ac.anim === "disparo" || ac.anim === "disparo2") return { car: r(t, 0, .16) * (1 - r(t, .3, .5)), gol: t > .16 && t < .3 ? 1 - Math.abs(t - .2) * 8 : 0, mv: false };
    if (ac.anim === "recarga" || ac.anim === "escudo") return { car: r(t, 0, .2) * (1 - r(t, .5, .7)), gol: 0, mv: false };
    return { car: r(t, 0, .38) * (t < .42 ? 1 : 1 - r(t, .42, .5)), gol: r(t, .42, .5) * (1 - r(t, .5, .8)), mv: false };
  }
  function chispas(x, y, n, cols, vel, grav) { for (var i = 0; i < n; i++) C.parts.push({ x: x, y: y, vx: (Math.random() - .5) * vel * 2, vy: -Math.random() * vel - 10, g: grav == null ? 240 : grav, t: 0, life: .3 + Math.random() * .35, c: cols[i % cols.length], s: Math.random() < .3 ? 2 : 1 }); }
  function tiroRafaga(c, falla) {
    var ac = C.act, v = C.vis[ac.id], mz = v && v.muz || centroTarget(ac.id), T = falla ? { x: c.x + (Math.random() - .5) * 34, y: c.y - 10 - Math.random() * 16 } : { x: c.x + (Math.random() - .5) * 8, y: c.y + (Math.random() - .5) * 12 };
    Au.sfx("disparo"); C.fx.push({ tipo: "destello", x: mz.x, y: mz.y, dir: ac.dir, t: 0, dur: .07 }); chispas(mz.x - ac.dir * 4, mz.y + 3, 1, ["#f2c94c", "#a8763f"], 40, 300);
    C.proy.push({ x0: mz.x, y0: mz.y, x1: T.x, y1: T.y, t: 0, dur: .06, tipo: "bala", c: "#fff3a0" });
  }
  function golpeVisual(e) {
    var c = centroTarget(e.id), v = C.vis[e.id], ally = v && v.ally;
    chispas(c.x, c.y, e.crit ? 16 : 9, ally ? ["#ff9d3a", "#ffffff", "#ff2f2f"] : ["#ffffff", "#ffe97a", "#00e5ff"], e.crit ? 130 : 90);
    var ar = C.act && (C.act.anim === "rafaga" || C.act.anim === "disparo2") && C.act.id !== e.id; if (ar && C.act.anim === "rafaga") tiroRafaga(c, false);
    if (!OPC.red && !ar) { C.hold = e.crit ? .11 : .06; if (!ally && e.crit) C.shake = Math.max(C.shake, .15); }
    var ac = C.act; if (ac && ac.anim === "disparo" && ac.id !== e.id) { if (ac.nd++ > 0) { ac.T = c; ac.t = .12; } }
  }
  function actualizaFx(dt, toks) {
    C.parts.forEach(function (p) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.g * dt; }); C.parts = C.parts.filter(function (p) { return p.t < p.life; });
    C.proy.forEach(function (p) { p.t += dt; if (p.tipo === "orbe" && Math.random() < .6) { var q = proyPos(p); chispas(q.x, q.y, 1, [p.c, "#ffffff"], 18, 0); } }); C.proy = C.proy.filter(function (p) { return p.t < p.dur; });
    if (C.hold > 0) C.hold -= dt; else if (C.act) { var rap = C.fase === "anim" && (toks.indexOf("ok") >= 0 || held.ok) ? 3 : 1; avanzaAccion(C.act, dt * rap); if (C.act && C.act.t >= C.act.dur) C.act = null; }
  }
  function avanzaAccion(ac, dt) {
    var t0 = ac.t, t1 = ac.t = t0 + dt, v = C.vis[ac.id], T = ac.T, mz = v && v.muz || centroTarget(ac.id), an = ac.anim, ally = ac.lado === "a", cc = ally ? "#00e5ff" : "#ff2fd0";
    function cruza(x) { return t0 < x && t1 >= x; }
    if ((an === "disparo" || an === "vampiro") && cruza(.16)) {
      Au.sfx("disparo"); C.fx.push({ tipo: "destello", x: mz.x, y: mz.y, dir: ac.dir, t: 0, dur: .1 }); chispas(mz.x - ac.dir * 4, mz.y + 3, 2, an === "vampiro" ? ["#ff2a55", "#ffffff"] : ["#f2c94c", "#a8763f"], 40, 300);
      if (T) C.proy.push({ x0: mz.x, y0: mz.y, x1: T.x, y1: T.y, t: 0, dur: .11, tipo: "bala", c: an === "vampiro" ? "#ff5a7a" : "#fff3a0" });
    }
    if (an === "transmuta") {
      var cb = centroTarget(ac.id);
      if (t1 > .1 && t1 < .55 && Math.random() < .8) { var gx = cb.x + (Math.random() - .5) * 14, gy = cb.y + 4 + Math.random() * 10; C.parts.push({ x: gx, y: gy, vx: (mz.x - gx) * 2.4, vy: (mz.y - gy) * 2.4, g: 0, t: 0, life: .4, c: Math.random() < .5 ? "#ff2a55" : "#ffffff", s: Math.random() < .3 ? 2 : 1 }); }
      if (t1 > .5 && t1 < .95 && Math.random() < .7) chispas(mz.x + (Math.random() - .5) * 20, mz.y + 4 + Math.random() * 10, 1, ["#00e5ff", "#ffffff"], 10, -90);
      if (cruza(.35)) Au.sfx("escudo"); if (cruza(.8)) { Au.sfx("cura"); C.fx.push({ tipo: "escudo", x: cb.x, y: cb.y, t: 0, dur: .4 }); }
    }
    if (an === "disparo2" && (cruza(.16) || cruza(.36))) {
      Au.sfx("disparo"); C.fx.push({ tipo: "destello", x: mz.x, y: mz.y, dir: ac.dir, t: 0, dur: .1 }); chispas(mz.x - ac.dir * 4, mz.y + 3, 2, ["#f2c94c", "#a8763f"], 40, 300);
      if (T) C.proy.push({ x0: mz.x, y0: mz.y, x1: T.x, y1: T.y, t: 0, dur: .11, tipo: "bala", c: "#fff3a0" });
    }
    if (an === "apunta") {
      if (cruza(.8)) Au.sfx("ok");
      if (cruza(.84)) { Au.sfx("disparo"); C.fx.push({ tipo: "destello", x: mz.x, y: mz.y, dir: ac.dir, t: 0, dur: .12 }); chispas(mz.x - ac.dir * 4, mz.y + 3, 3, ["#f2c94c", "#a8763f"], 40, 300); if (T) C.proy.push({ x0: mz.x, y0: mz.y, x1: T.x, y1: T.y, t: 0, dur: .09, tipo: "bala", c: "#fff3a0" }); }
    }
    if (an === "flash") {
      if (cruza(.4) && T) C.proy.push({ x0: mz.x, y0: mz.y, x1: T.x, y1: T.y, t: 0, dur: .3, tipo: "granada", c: "#ffffff" });
      if (cruza(.7)) { Au.sfx("explosion"); C.fx.push({ tipo: "flashscreen", x: 0, y: 0, t: 0, dur: .55 }); chispas(T ? T.x : 200, T ? T.y : 90, 14, ["#ffffff", "#fff3a0"], 120, 0); C.st.e.forEach(function (q) { var v2 = C.vis[q.id]; if (v2 && !v2.muerto) v2.flash = .5; }); }
    }
    if (an === "senuelo" && cruza(.5)) { Au.sfx("recarga"); chispas(128, 106, 6, ["#a8763f", "#d8b46a", "#ffffff"], 40, 120); }
    if (an === "torreta") { if (cruza(.3) || cruza(.5) || cruza(.68)) { Au.sfx("recarga"); chispas(mz.x + 8, mz.y + 14, 3, ["#ffffff", "#00e5ff"], 40, 200); } }
    if (an === "rafaga") { if (cruza(.16) || cruza(.38)) Au.sfx("recarga"); if (cruza(.62)) Au.sfx("ok"); }
    if (an === "sanar") {
      if (t1 > .1 && t1 < .95 && Math.random() < .8) { var ang = Math.random() * 6.28, rd = 26 + Math.random() * 10, hx = mz.x, hy = mz.y - 2; C.parts.push({ x: hx + Math.cos(ang) * rd, y: hy + Math.sin(ang) * rd, vx: -Math.cos(ang) * rd * 2.4, vy: -Math.sin(ang) * rd * 2.4, g: 0, t: 0, life: .4, c: Math.random() < .5 ? "#9dff3a" : "#ffffff", s: Math.random() < .3 ? 2 : 1 }); }
      if (cruza(.35)) Au.sfx("escudo");
      if (cruza(.98) && T && !ac.propio) C.proy.push({ x0: mz.x, y0: mz.y, x1: T.x, y1: T.y - 6, t: 0, dur: .24, tipo: "orbe", c: "#9dff3a" });
    }
    if (an === "recarga" && cruza(.3)) { for (var k = 0; k < 3; k++) chispas(mz.x, mz.y + 2, 1, ["#f2c94c"], 20, 340); }
    if (an === "recarga" && cruza(.56)) { C.fx.push({ tipo: "impacto", x: mz.x, y: mz.y, t: 0, dur: .2 }); }
    if ((an === "magia" || an === "rayo") && t1 > .05 && t1 < .4 && Math.random() < .5) chispas(mz.x + (Math.random() - .5) * 14, mz.y + (Math.random() - .5) * 14, 1, [an === "rayo" ? "#9dffff" : cc, "#ffffff"], 20, -60);
    if (an === "magia" && cruza(.42) && T && !ac.propio) C.proy.push({ x0: mz.x, y0: mz.y, x1: T.x, y1: T.y, t: 0, dur: .12, tipo: "orbe", c: cc });
    if (an === "rayo" && cruza(.42)) { C.fx.push({ tipo: "impacto", x: mz.x, y: mz.y, t: 0, dur: .2 }); }
    if (an === "explosion" && cruza(.4) && T && !ac.propio) C.proy.push({ x0: mz.x, y0: mz.y, x1: T.x, y1: T.y, t: 0, dur: .3, tipo: "granada", c: "#ff9d3a" });
    if (an === "cura" && t1 < .7 && Math.random() < .5) chispas(mz.x + (Math.random() - .5) * 26, mz.y + 14, 1, ["#9dff3a", "#ffffff"], 10, -90);
    if (an === "escudo" && cruza(.12)) C.fx.push({ tipo: "escudo", x: centroTarget(ac.id).x, y: centroTarget(ac.id).y, t: 0, dur: .35 });
    if (an === "tajo" && cruza(.4)) { chispas(T ? T.x - ac.dir * 6 : mz.x, T ? T.y : mz.y, 3, ["#ffffff", "#9dffff"], 60, 60); }
  }
  function proyPos(p) {
    var u = Math.min(1, p.t / p.dur), x = p.x0 + (p.x1 - p.x0) * u, y = p.y0 + (p.y1 - p.y0) * u; if (p.tipo === "granada") y -= Math.sin(u * Math.PI) * 26; return { x: x, y: y };
  }
  function dibProy(p) {
    var q = proyPos(p), u = p.t / p.dur;
    if (p.tipo === "bala") { var dx = p.x1 - p.x0, dy = p.y1 - p.y0, l = Math.sqrt(dx * dx + dy * dy) || 1; g.strokeStyle = p.c === "#ff5a7a" ? "rgba(255,42,85,.6)" : p.c === "#ffb347" ? "rgba(255,179,71,.6)" : "rgba(255,243,160,.55)"; g.lineWidth = p.gr || 3; g.beginPath(); g.moveTo(q.x - dx / l * 16, q.y - dy / l * 16); g.lineTo(q.x, q.y); g.stroke(); g.strokeStyle = "#ffffff"; g.lineWidth = 1; g.beginPath(); g.moveTo(q.x - dx / l * 9, q.y - dy / l * 9); g.lineTo(q.x, q.y); g.stroke(); }
    else if (p.tipo === "obus") { if (p.t < 0) return; var sube = p.y1 < p.y0; g.fillStyle = "rgba(220,225,245,.35)"; for (var oi = 1; oi <= 4; oi++) g.fillRect(Math.round(q.x) - 1, Math.round(q.y) + (sube ? oi * 4 : -oi * 4), 2, 3); g.fillStyle = "#3b3f55"; g.fillRect(Math.round(q.x) - 2, Math.round(q.y) - 4, 4, 8); g.fillStyle = "#d9a566"; g.fillRect(Math.round(q.x) - 2, Math.round(q.y) + (sube ? -4 : 2), 4, 3); g.fillStyle = "#fff3a0"; g.fillRect(Math.round(q.x), Math.round(q.y) - 3, 1, 5); }
    else if (p.tipo === "orbe") { var r = 3 + Math.sin(u * 20); g.fillStyle = p.c; g.globalAlpha = .6; g.beginPath(); g.arc(q.x, q.y, r + 2, 0, 7); g.fill(); g.globalAlpha = 1; g.fillStyle = "#ffffff"; g.beginPath(); g.arc(q.x, q.y, r - 1, 0, 7); g.fill(); }
    else { g.fillStyle = "#14161f"; g.beginPath(); g.arc(q.x, q.y, 3, 0, 7); g.fill(); g.fillStyle = Math.floor(C.t * 20) % 2 ? "#ffe97a" : "#ff9d3a"; g.fillRect(Math.round(q.x) - 1, Math.round(q.y) - 5, 2, 2); }
  }
  function dibLaser() {
    var ac = C.act; if (!ac || ac.anim !== "apunta" || !ac.T || ac.t < .12 || ac.t > .9) return;
    var v = C.vis[ac.id], mz = v && v.muz; if (!mz) return; var t = ac.t, r = L.ramp, a = r(t, .12, .3) * (1 - r(t, .84, .9)), T = ac.T, k = r(t, .3, .8), lock = t > .78;
    g.globalAlpha = a * (.65 + Math.sin(t * 60) * .12); g.strokeStyle = "#ff2a2a"; g.lineWidth = 1; g.beginPath(); g.moveTo(mz.x, mz.y); g.lineTo(T.x, T.y); g.stroke();
    g.globalAlpha = a * .25; g.lineWidth = 3; g.stroke(); g.globalAlpha = a;
    var rad = 15 - 10 * L.sm(k); g.lineWidth = 1; g.strokeStyle = lock ? "#ffffff" : "#ff4a4a"; g.beginPath(); g.arc(Math.round(T.x), Math.round(T.y), rad, 0, 7); g.stroke();
    g.fillStyle = lock ? "#ffffff" : "#ff2a2a"; var x = Math.round(T.x), y = Math.round(T.y); g.fillRect(x - 1, y - 1, 3, 3); g.fillRect(x - rad - 3, y, 3, 1); g.fillRect(x + rad, y, 3, 1); g.fillRect(x, y - rad - 3, 1, 3); g.fillRect(x, y + rad, 1, 3);
    g.globalAlpha = 1;
  }
  function dibParts() { C.parts.forEach(function (p) { g.globalAlpha = Math.max(0, 1 - p.t / p.life); g.fillStyle = p.c; g.fillRect(Math.round(p.x), Math.round(p.y), p.s, p.s); }); g.globalAlpha = 1; }
  function dibCursorFig(bb) {
    g.globalAlpha = 1; var bx = bb.x - 3, by = bb.y - 3, bw = bb.w + 6, bh = bb.h + 6, Ln = 7; g.fillStyle = Math.floor(tiempo * 6) % 2 ? "#ffe97a" : "#ffffff";
    [[bx, by, 1, 1], [bx + bw - Ln, by, -1, 1], [bx, by + bh - 1, 1, -1], [bx + bw - Ln, by + bh - 1, -1, -1]].forEach(function (q) { g.fillRect(q[0], q[1], Ln, 1); g.fillRect(q[2] === -1 ? q[0] + Ln - 1 : q[0], q[1] + (q[3] === -1 ? -Ln + 1 : 0), 1, Ln); });
  }
  var spCache = {};
  function spHeroe(id) { return spCache[id] || (spCache[id] = Object.assign({}, D.PERSONAJES[id].sprite, L.HERO_EXTRA[id] || {})); }
  var TIPO_ARMA = { pistola: "pistola", espada: "espada", baston: "baston" };
  function dibSombra(x, y, w) { g.fillStyle = "rgba(0,0,0,.38)"; g.beginPath(); g.ellipse(Math.round(x), Math.round(y) + 1, w, 3, 0, 0, 7); g.fill(); }
  function introOff(lado) { if (C.fase !== "intro") return 0; return lado === "a" ? -(1 - L.ramp(C.t, 0, .85)) * 100 : (1 - L.ramp(C.t, .1, .9)) * 80; }
  function dibHumano(c, i, f, v, sp, arma, esc, flip) {
    var act = C.act && C.act.id === c.id ? C.act : null, o = act ? offAccion(act) : { x: 0, y: 0, mov: false }, ally = flip ? false : true, io = introOff(f.lado), dir = f.lado === "a" ? 1 : -1;
    var activo = ally && C.fase === "menu" && C.vivosA && C.vivosA[C.qi] === c.id && !v.muerto;
    var hurt = v.hit > 0 ? v.hit / .35 : 0, x = f.x + o.x + (v.stepx || 0) * dir + io - dir * 7 * hurt + (v.esq > 0 ? dir * 5 * (v.esq / .3) : 0), y = f.y + o.y;
    var vic = ally && C.fase === "fin" && C.st.fin === "victoria" && !v.muerto, bajo = ally && !v.muerto && v.hp / c.st.hp < .25;
    var pose = L.poseHumano({ anim: act ? act.anim : null, t: act ? act.t : 0, idle: C.t + i * 1.3, mov: o.mov || io !== 0 && C.t < .85, activo: activo && !act, bajo: bajo, ko: ally && v.muerto, vic: vic, golpe: hurt, glowC: ally ? "c" : "m", fin: act ? act.fin : null, cad: act ? act.cad : null });
    var rot = 0, al = ally ? 1 : (v.alpha == null ? 1 : v.alpha);
    if (ally && v.kop > .01) { rot = -Math.PI / 2 * L.sm(Math.min(1, v.kop)); y -= 3 * v.kop; }
    if (!ally && v.muerto) { var pm = 1 - Math.max(0, v.morir || 0) / .7; rot = Math.PI / 2 * L.sm(Math.min(1, pm * 2.2)); al = 1 - L.ramp(pm, .45, 1); }
    if (!ally && v.entra > 0) al = Math.min(al, 1 - v.entra / .5);
    if (C.fase === "intro" && !ally) al = L.ramp(C.t, 0, .5);
    dibSombra(x, f.y + o.y, 10 * esc);
    L.titere(sp, arma, pose);
    v.muz = { x: x + (flip ? -1 : 1) * pose.out.tx * esc, y: y + pose.out.ty * esc }; v.cab = { x: x, y: y - 38 * esc };
    L.blit(g, x, y, esc, flip, { flash: v.flash > 0 ? v.flash / .2 : 0, rot: rot, alpha: al });
    v.bb = { x: Math.round(x - 11 * esc), y: Math.round(y - 40 * esc), w: Math.round(22 * esc), h: Math.round(40 * esc) };
    if (act && act.anim === "tajo" && act.t > .33 && act.t < .6) { (v.tr = v.tr || []).push({ x: v.muz.x, y: v.muz.y }); if (v.tr.length > 7) v.tr.shift(); } else v.tr = null;
    if (v.tr && v.tr.length > 1) { for (var k = 1; k < v.tr.length; k++) { g.strokeStyle = "rgba(255,255,255," + (k / v.tr.length * .8) + ")"; g.lineWidth = 2; g.beginPath(); g.moveTo(v.tr[k - 1].x, v.tr[k - 1].y); g.lineTo(v.tr[k].x, v.tr[k].y); g.stroke(); } }
    return { x: x, y: y, al: al };
  }
  function dibHeroe(a, i) {
    var v = C.vis[a.id], f = figDe(a.id), pj = a.pj; if (!v || !f) return;
    dibHumano(a, i, f, v, spHeroe(pj.id), (pj.eq.arma && D.EQ[pj.eq.arma] && D.EQ[pj.eq.arma].modelo) || TIPO_ARMA[D.PERSONAJES[pj.id].armas[0]] || "pistola", 1, false);
    if (C.cursor === a) dibCursorFig(v.bb);
  }
  function dibEnemigo(e, i) {
    var v = C.vis[e.id], f = figDe(e.id); if (!v || !f || (v.muerto && v.alpha <= 0)) return;
    var hm = L.HUM[e.sprite], r;
    if (e.d.jefe) { var gr = g.createRadialGradient(f.x, f.y - f.h / 2, 10, f.x, f.y - f.h / 2, 70); gr.addColorStop(0, e.clave === "recolector" ? "rgba(255,47,208,.35)" : "rgba(255,80,60,.25)"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(f.x - 80, f.y - f.h / 2 - 80, 160, 160); }
    if (hm) r = dibHumano(e, i, f, v, A.ENEMIGOS[e.sprite].fn.sp, hm[0], hm[1], true);
    else {
      var act = C.act && C.act.id === e.id ? C.act : null, o = act ? offAccion(act) : { x: 0, y: 0 }, fm = faseMon(act), c = A.enemigo(e.sprite), io = introOff("e"), hurt = v.hit > 0 ? v.hit / .35 : 0;
      var x = f.x + o.x + io + 7 * hurt + (v.esq > 0 ? -5 * (v.esq / .3) : 0), y = f.y + o.y, al = v.alpha == null ? 1 : v.alpha, pm = v.muerto ? 1 - Math.max(0, v.morir || 0) / .7 : 0;
      if (C.fase === "intro") al = L.ramp(C.t, 0, .5);
      dibSombra(x, f.y + o.y, Math.max(8, c.width * .38));
      L.monstruo(g, e.sprite, c, x, y, { t: C.t + i * 1.7, flip: true, carga: fm.car, golpe: fm.gol, mueve: fm.mv || (C.fase === "intro" && C.t < .85), hit: hurt, flash: v.flash > 0 ? v.flash / .2 : 0, muerte: pm, alpha: al });
      v.bb = { x: Math.round(x - c.width / 2), y: Math.round(y - c.height), w: c.width, h: c.height };
      v.muz = { x: x - c.width * .4, y: y - c.height * .5 }; r = { x: x, y: y, al: al };
    }
    if (C.cursor === e) dibCursorFig(v.bb);
    g.globalAlpha = 1;
    if (!e.d.jefe && !v.muerto) { barra(Math.round(f.x - 16), Math.round(f.y) + 4, 32, 3, v.hp, e.maxHp, v.hp / e.maxHp > .5 ? "l" : v.hp / e.maxHp > .25 ? "y" : "R"); var lt = "", kk; for (kk in v.est) lt += EST_LETRA[kk][0]; if (lt) txt(lt, Math.round(f.x + 19), Math.round(f.y) + 3, "y"); }
  }
  function dibSenuelo() {
    var v = C.vis.senuelo; if (!v || (v.muerto && v.alpha <= 0)) return; var f = figDe("senuelo"), x = f.x, y = f.y, hurt = v.hit > 0 ? v.hit / .35 : 0, drop = v.entra > 0 ? -Math.round(v.entra / .45 * 30) : 0;
    g.globalAlpha = v.alpha == null ? 1 : v.alpha; dibSombra(x, y, 9);
    g.save(); g.translate(Math.round(x + Math.sin(C.t * 70) * hurt * 2.5), Math.round(y + drop)); var ble = Math.floor(C.t * 3) % 2;
    g.fillStyle = "#5b3a1e"; g.fillRect(-7, -2, 15, 2); g.fillRect(-1, -31, 3, 29); g.fillStyle = "#7a4f2a"; g.fillRect(-1, -31, 1, 29);
    g.fillStyle = "#a8763f"; g.fillRect(-11, -23, 23, 3); g.fillStyle = "#c79a5a"; g.fillRect(-11, -23, 23, 1);
    g.fillStyle = "#d8b46a"; g.fillRect(-6, -27, 13, 14); g.fillStyle = "#b8934a"; g.fillRect(-6, -19, 13, 1); g.fillRect(3, -27, 1, 14);
    g.fillStyle = "#c0392b"; g.fillRect(-3, -25, 7, 7); g.fillStyle = "#f5f0e0"; g.fillRect(-2, -24, 5, 5); g.fillStyle = "#c0392b"; g.fillRect(-1, -23, 3, 3); g.fillStyle = "#ffffff"; g.fillRect(0, -22, 1, 1);
    g.fillStyle = "#e2c27a"; g.fillRect(-4, -36, 9, 9); g.fillStyle = "#b8934a"; g.fillRect(-4, -31, 9, 1); g.fillStyle = "#2b2b2b"; g.fillRect(0, -34, 2, 2); g.fillRect(3, -34, 2, 2);
    g.fillStyle = ble ? "#00e5ff" : "#0a7f90"; g.fillRect(0, -41, 2, 4); g.fillStyle = "#ffffff"; if (ble) g.fillRect(0, -41, 1, 1);
    if (v.flash > 0) { g.globalAlpha = Math.min(.8, v.flash * 4); g.fillStyle = "#ffffff"; g.fillRect(-6, -36, 13, 34); }
    g.restore(); g.globalAlpha = 1;
    if (!v.muerto) barra(Math.round(x - 12), Math.round(y) + 4, 24, 3, v.hp, v.max, v.hp / v.max > .5 ? "l" : v.hp / v.max > .25 ? "y" : "R");
  }
  function dibTorreta() {
    var v = C.vis.torreta; if (!v || (v.muerto && v.alpha <= 0)) return; var f = figDe("torreta"), x = f.x, y = f.y, k = 1 - Math.max(0, v.entra || 0) / .5, nv = v.nv || 1, ble = Math.floor(C.t * 5) % 2;
    var rec = v.rc > 0 ? Math.min(1, v.rc / (nv >= 4 ? .25 : .15)) : 0, off = -Math.round(rec * (nv >= 5 ? 5 : nv === 4 ? 4 : 3)), ang = v.ang || 0, px = 0, py = -14, L = 15, topH = 22, ti = C.t;
    if (v.up > 0) v.up -= 1 / 60;
    function rect(c, a1, b1, w, h) { g.fillStyle = c; g.fillRect(a1, b1, w, h); }
    g.globalAlpha = v.alpha == null ? 1 : v.alpha; dibSombra(x, y, nv >= 4 ? 14 : 9 + nv); g.save(); g.translate(Math.round(x), Math.round(y)); g.scale(1, Math.max(.05, k));
    if (nv <= 3) {
      var sz = nv === 1 ? 0 : nv === 2 ? 2 : 3, bw = 14 + sz * 2, bh = 10 + sz;
      g.strokeStyle = "#4a5280"; g.lineWidth = 2; g.beginPath(); g.moveTo(0, -9 - sz); g.lineTo(-8 - sz, 0); g.moveTo(0, -9 - sz); g.lineTo(8 + sz, 0); g.moveTo(0, -9 - sz); g.lineTo(0, 0); g.stroke();
      rect("#3b4470", -bw / 2, -9 - bh - sz, bw, bh); rect("#00e5ff", -bw / 2, -9 - bh - sz, bw, 1); rect("#2a3052", -bw / 2, -10 - sz, bw, 1);
      rect(ble ? "#ff2a2a" : "#7a1515", -bw / 2 + 2, -16 - sz, 2, 2);
      py = -9 - bh / 2 - sz; L = nv === 1 ? 15 : nv === 2 ? 17 : 21; topH = 10 + bh + sz;
      if (nv === 3) { rect("#2a3052", -bw / 2 - 7, -17, 6, 9); rect("#f2c94c", -bw / 2 - 6, -15, 4, 1); rect("#f2c94c", -bw / 2 - 6, -12, 4, 1); }
      g.save(); g.translate(0, py); g.rotate(ang);
      if (nv === 1) { rect("#9aa3c7", 2 + off, -2, 13, 4); rect("#d7ddf5", 2 + off, -2, 13, 1); rect("#00e5ff", 13 + off, -3, 2, 6); }
      else if (nv === 2) { rect("#9aa3c7", 2 + off, -3, 15, 6); rect("#d7ddf5", 2 + off, -3, 15, 1); rect("#454a5e", 5 + off, -3, 2, 6); rect("#00e5ff", 15 + off, -4, 2, 8); }
      else { rect("#6e7388", 1 + off, -3, 15, 6); rect("#454a5e", 4 + off, -3, 1, 6); rect("#454a5e", 8 + off, -3, 1, 6); rect("#454a5e", 12 + off, -3, 1, 6); rect("#9aa3c7", 1 + off, -3, 15, 1); rect("#2a2a2a", 16 + off, -1, 6, 2); rect("#d7ddf5", 21 + off, -2, 1, 4); rect("#00e5ff", 17 + off, -4, 1, 1); }
      g.restore();
    } else if (nv <= 5) {
      /* cañón medieval sin ruedas: tubo de hierro con aros de bronce sobre un bloque de madera */
      var gr = nv === 5, lg = gr ? 31 : 23, th0 = gr ? 12 : 9, th1 = gr ? 9 : 7, bw2 = gr ? 32 : 25, bh2 = gr ? 9 : 7;
      g.fillStyle = "#4a2f18"; g.beginPath(); g.moveTo(-bw2 / 2, 0); g.lineTo(bw2 / 2, 0); g.lineTo(bw2 / 2 - 3, -bh2); g.lineTo(-bw2 / 2 + 3, -bh2); g.closePath(); g.fill();
      rect("#6b4524", -bw2 / 2 + 3, -bh2, bw2 - 6, 2); rect("#2a1a0c", -bw2 / 2, -1, bw2, 1);
      rect("#2a2d36", -bw2 / 2 + 4, -bh2, 2, bh2); rect("#2a2d36", bw2 / 2 - 6, -bh2, 2, bh2); rect("#2a2d36", -1, -bh2, 2, bh2);
      rect("#8a8f9e", -bw2 / 2 + 4, -bh2 + 1, 1, 1); rect("#8a8f9e", bw2 / 2 - 6, -bh2 + 1, 1, 1);
      rect("#5a3a1e", -6, -bh2 - 4, 12, 4); rect("#2a2d36", -6, -bh2 - 4, 12, 1);
      px = 0; py = -bh2 - (gr ? 7 : 6); L = lg; topH = bh2 + th0 / 2 + 11;
      g.save(); g.translate(0, py); g.rotate(ang);
      g.fillStyle = "#3b3f4f"; g.beginPath(); g.moveTo(-7 + off, -th0 / 2 - 1); g.lineTo(lg + off, -th1 / 2); g.lineTo(lg + off, th1 / 2); g.lineTo(-7 + off, th0 / 2 + 1); g.closePath(); g.fill();
      g.fillStyle = "#6e7388"; g.beginPath(); g.moveTo(-6 + off, -th0 / 2); g.lineTo(lg + off, -th1 / 2); g.lineTo(lg + off, -th1 / 2 + 1); g.lineTo(-6 + off, -th0 / 2 + 1); g.closePath(); g.fill();
      g.fillStyle = "#3b3f4f"; g.beginPath(); g.arc(-8 + off, 0, th0 / 2 - 2, 0, 7); g.fill(); rect("#6e7388", -10 + off, -1, 1, 2);
      rect("#b8863a", 1 + off, -th0 / 2 - 1, 2, th0 + 2); rect("#d9a566", 1 + off, -th0 / 2 - 1, 1, th0 + 2);
      rect("#b8863a", Math.round(lg * .5) + off, -th0 / 2 + 1, 2, th0 - 1); if (gr) rect("#b8863a", Math.round(lg * .75) + off, -th1 / 2 - 1, 2, th1 + 2);
      rect("#5a5f73", lg - 2 + off, -th1 / 2 - 2, 4, th1 + 4); rect("#b8863a", lg - 2 + off, -th1 / 2 - 2, 4, 1); rect("#0a0a0f", lg + 2 + off, -th1 / 2 + 1, 1, th1 - 2);
      g.restore();
    } else {
      /* Nv 6: obús de artillería oscuro y robusto, sin ruedas, con vapor saliendo de la base */
      var vib = rec > 0 ? Math.round((Math.random() - .5) * 2) : 0; g.translate(vib, 0);
      if (v.humo > 0) v.humo -= 1 / 60; var fuerte = v.humo > 0 ? 1 : 0;
      rect("#0f1119", -22, -9, 44, 9); rect("#1d2030", -22, -9, 44, 2); rect("#05060c", -22, -1, 44, 1);
      for (var rv2 = -19; rv2 <= 17; rv2 += 6) rect("#3a4056", rv2, -6, 2, 2);
      rect("#05060c", -20, -4, 6, 3); rect("#05060c", 14, -4, 6, 3);
      g.fillStyle = "#181b28"; g.beginPath(); g.moveTo(-16, -9); g.lineTo(16, -9); g.lineTo(11, -19); g.lineTo(-11, -19); g.closePath(); g.fill();
      rect("#262a3c", -11, -19, 22, 2); rect("#3a4056", -11, -19, 22, 1);
      rect("#7a5a2a", -9, -15, 18, 1); rect("#7a5a2a", -9, -12, 18, 1);
      rect("#d9703a", -6, -14, 2, 1); rect("#d9703a", 4, -14, 2, 1);
      px = 2; py = -24; L = 43; topH = 58; ang = -1.0;
      rect("#10121b", -8, -30, 6, 12); rect("#262a3c", -8, -30, 6, 1); rect("#262a3c", -8, -30, 1, 12);
      g.save(); g.translate(px, py); g.rotate(ang); g.scale(.8, .8);
      rect("#10121b", -9 + off, -6, 13, 12); rect("#262a3c", -9 + off, -6, 13, 1); rect("#05060c", -6 + off, 0, 2, 5);
      rect("#262a3c", 0 + off, 3, 20, 4); rect("#3a4056", 0 + off, 3, 20, 1); rect("#7a5a2a", 8 + off, 3, 2, 4);
      g.fillStyle = "#181b28"; g.beginPath(); g.moveTo(3 + off, -4); g.lineTo(37 + off, -3); g.lineTo(37 + off, 3); g.lineTo(3 + off, 4); g.closePath(); g.fill();
      rect("#3a4056", 3 + off, -4, 34, 1); rect("#05060c", 3 + off, 3, 34, 1);
      rect("#7a5a2a", 10 + off, -5, 2, 10); rect("#7a5a2a", 22 + off, -5, 2, 10); rect("#a67c3c", 10 + off, -5, 1, 10); rect("#a67c3c", 22 + off, -5, 1, 10);
      rect("#10121b", 36 + off, -6, 7, 12); rect("#3a4056", 36 + off, -6, 7, 1); rect("#05060c", 38 + off, -6, 1, 3); rect("#05060c", 38 + off, 3, 1, 3); rect("#05060c", 41 + off, -2, 2, 4); rect("#d9703a", 43 + off, -2, 1, 4);
      g.restore(); L = 35;
      for (var si = 0; si < 8; si++) { var ph = (ti * (fuerte ? 1.3 : .8) + si * .125) % 1, lado = si % 2 ? 1 : -1; g.globalAlpha = (v.alpha == null ? 1 : v.alpha) * (1 - ph) * (fuerte ? .85 : .6); g.fillStyle = "#cfd5ea"; g.beginPath(); g.arc(lado * (15 + (si % 3) * 2) + Math.sin(ph * 7 + si) * 3, -6 - ph * (fuerte ? 30 : 22), 1.5 + ph * (fuerte ? 3.5 : 2.5), 0, 7); g.fill(); }
      g.globalAlpha = v.alpha == null ? 1 : v.alpha;
    }
    if (v.up > 0) { g.globalAlpha = Math.min(1, v.up / .6) * .6; rect("#ffffff", -20, -36, 40, 36); g.globalAlpha = v.alpha == null ? 1 : v.alpha; }
    g.restore(); g.globalAlpha = 1;
    v.muz = { x: x + px + Math.cos(ang) * L, y: y + (py + Math.sin(ang) * L) * Math.max(.05, k) };
    if (!v.muerto) { var lb = "Nv. " + nv; txtD(lb, Math.round(x - A.ancho(lb) / 2), Math.round(y - topH - 9), "y"); }
  }
  function dibFiguras() {
    var lista = [];
    C.st.a.forEach(function (a, i) { var f = figDe(a.id); lista.push({ y: f ? f.y : 0, d: function () { dibHeroe(a, i); } }); });
    C.st.e.forEach(function (e, i) { var f = figDe(e.id); lista.push({ y: f ? f.y : 0, d: function () { dibEnemigo(e, i); } }); });
    if (C.vis.senuelo) lista.push({ y: 106, d: dibSenuelo });
    if (C.vis.torreta) lista.push({ y: 113, d: dibTorreta });
    lista.sort(function (p, q) { return p.y - q.y; }); lista.forEach(function (q) { q.d(); });
  }
  function dibFx(f) {
    var p = f.t / f.dur, x = Math.round(f.x), y = Math.round(f.y), i;
    if (f.tipo === "disparo") { g.fillStyle = "#fff3a0"; g.fillRect(x - 1, y - 10 + p * 4, 2, 20); g.fillRect(x - 10, y - 1, 20, 2); g.fillStyle = "#ff9d3a"; g.fillRect(x - 3, y - 3, 6, 6); }
    else if (f.tipo === "impacto") { var rr = 3 + p * 12; g.globalAlpha = 1 - p; g.fillStyle = "#fff3a0"; for (i = 0; i < 8; i++) { var an = i * .785 + .3; g.fillRect(Math.round(x + Math.cos(an) * rr) - 1, Math.round(y + Math.sin(an) * rr) - 1, 2, 2); } g.fillStyle = "#ffffff"; g.beginPath(); g.arc(x, y, 5 * (1 - p), 0, 7); g.fill(); g.globalAlpha = 1; }
    else if (f.tipo === "destello") { var Lg = Math.round(12 * (1 - p)) + 3, d0 = f.dir || 1; g.fillStyle = "#fff3a0"; g.fillRect(d0 > 0 ? x : x - Lg, y - 1, Lg, 3); g.fillStyle = "#ff9d3a"; g.fillRect(d0 > 0 ? x : x - Lg + 3, y - 3, Lg - 3, 7); g.fillStyle = "#ffffff"; g.fillRect(d0 > 0 ? x : x - Lg, y, Lg, 1); g.fillRect(x - 1, y - 5, 3, 11); }
    else if (f.tipo === "tajo") { g.fillStyle = "#ffffff"; for (i = 0; i < 3; i++) { var o = i * 5 - 5, L = Math.round(26 * Math.min(1, p * 2.2)); for (var s = 0; s < L; s++) g.fillRect(x - 14 + s + o, y - 14 + s, 2, 2); } g.fillStyle = "#00e5ff"; for (i = 0; i < 18 * Math.min(1, p * 2.2); i++) g.fillRect(x - 14 + i, y - 14 + i + 5, 1, 1); }
    else if (f.tipo === "rayo") { g.strokeStyle = "#9dffff"; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y - 30); for (i = 1; i <= 6; i++) g.lineTo(x + ((i * 53 + Math.floor(f.t * 40) * 17) % 17) - 8, y - 30 + i * 10); g.stroke(); g.strokeStyle = "#fff"; g.lineWidth = 1; g.stroke(); }
    else if (f.tipo === "explosion") { var r = 6 + p * 30; g.globalAlpha = 1 - p; g.fillStyle = "#ff9d3a"; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.fillStyle = "#ff2fd0"; g.beginPath(); g.arc(x, y, r * .6, 0, 7); g.fill(); g.fillStyle = "#fff"; g.beginPath(); g.arc(x, y, r * .25, 0, 7); g.fill(); g.globalAlpha = 1; }
    else if (f.tipo === "cura") { g.fillStyle = "#9dff3a"; for (i = 0; i < 3; i++) { var yy = y + 12 - p * 30 - i * 5, xx = x - 8 + i * 8; g.fillRect(xx - 1, yy - 3, 2, 6); g.fillRect(xx - 3, yy - 1, 6, 2); } }
    else if (f.tipo === "flashscreen") { g.globalAlpha = Math.max(0, 1 - p) * (OPC.red ? .3 : .92); g.fillStyle = "#ffffff"; g.fillRect(-10, -10, W + 20, H + 20); g.globalAlpha = 1; }
    else if (f.tipo === "escudo") { g.strokeStyle = "#00e5ff"; g.lineWidth = 2; g.globalAlpha = 1 - p; g.beginPath(); g.arc(x, y, 6 + p * 22, 0, 7); g.stroke(); g.globalAlpha = 1; }
    else { g.fillStyle = "#fff"; g.fillRect(x - 6, y - 1, 12, 2); g.fillRect(x - 1, y - 6, 2, 12); }
  }
  function dibTurnos() {
    var orden = Mo.ordenTurnos(C.st).slice(0, 7), x = W - 15, y0 = C.st.e.some(function (e) { return e.d.jefe; }) ? 48 : 31;
    orden.forEach(function (c, i) {
      var ally = c.bando === "a", y = y0 + i * 12, sel = C.cursor === c, ini = (c.pj ? c.nombre : c.nombre).charAt(0), suf = !ally && /\s[A-Z]$/.test(c.nombre) ? c.nombre.slice(-1) : "";
      g.fillStyle = "rgba(5,6,15,.88)"; g.fillRect(x, y, 11, 11);
      g.fillStyle = sel ? "#ffffff" : i === 0 ? "#ffe97a" : ally ? "#00e5ff" : "#ff2fd0"; g.fillRect(x, y, 11, 1); g.fillRect(x, y + 10, 11, 1); g.fillRect(x, y, 1, 11); g.fillRect(x + 10, y, 1, 11);
      txt(ini + suf, x + (suf ? 1 : 3), y + 2, c.est.aturdido ? "3" : ally ? "c" : "5");
    });
  }
  function dibCombate() {
    var sx = C.shake > 0 ? Math.round((Math.random() - .5) * 5) : 0, sy = C.shake > 0 ? Math.round((Math.random() - .5) * 3) : 0;
    g.fillStyle = "#05060f"; g.fillRect(0, 0, W, H); g.save(); g.translate(sx, sy); g.drawImage(A.fondo(C.fondo), 0, 0);
    dibFiguras(); dibLaser(); C.proy.forEach(dibProy); C.fx.forEach(dibFx); dibParts();
    C.pop.forEach(function (p) { var a = clamp(2 - p.t * 2.2, 0, 1); g.globalAlpha = a; txtD(p.s, Math.round(p.x - A.ancho(p.s) / 2), Math.round(p.y), p.c); g.globalAlpha = 1; });
    g.restore();
    if (C.fase === "fin" && C.st.fin === "derrota") { g.fillStyle = "rgba(60,0,0,.5)"; g.fillRect(0, 0, W, H); }
    var jefe = C.st.e.filter(function (e) { return e.d.jefe && C.vis[e.id] && !C.vis[e.id].muerto; })[0];
    if (jefe) { var v = C.vis[jefe.id]; ventana(60, 22, 200, 14, 0); txt(jefe.nombre, 66, 24, "y"); barra(66 + A.ancho(jefe.nombre) + 6, 26, 188 - A.ancho(jefe.nombre) - 8, 4, v.hp, jefe.maxHp, "R"); }
    if (C.msg && !C.cursor) { ventana(4, 4, 312, 15, 0); txtC(C.msg.slice(0, 50), 6, "5"); }
    if (C.fase === "menu") dibTurnos();
    if (velRapida && C.fase !== "intro") { txt(">>", W - 17, jefe ? 40 : 22, "y"); }
    if (C.velAviso > 0) { var vt = velRapida ? "Combate rapido" : "Combate normal", vw = A.ancho(vt) + 14; ventana(Math.round((W - vw) / 2), 24, vw, 15, 1); txt(vt, Math.round((W - vw) / 2) + 7, 27, "y"); }
    C.st.a.forEach(function (a, i) {
      var v = C.vis[a.id], x = i * 80, y = 114, s = a.st, act = C.fase === "menu" && C.vivosA && C.vivosA[C.qi] === a.id, pj = a.pj;
      ventana(x, y, 79, 36, act); txt(pj.nombre, x + 4, y + 3, v.hp <= 0 ? "3" : act ? "y" : "5");
      if (s.cap) { for (var b = 0; b < s.cap; b++) { g.fillStyle = b < v.balas ? "#f2c94c" : "#2e3560"; g.fillRect(x + 78 - (s.cap - b) * 4, y + 5, 3, 5); } }
      var hpc = v.hp / s.hp > .5 ? "5" : v.hp / s.hp > .25 ? "y" : "R"; var hpt = v.hp + "/" + s.hp; if (A.ancho(hpt) > 39) hpt = String(v.hp); txt(hpt, x + 4, y + 13, v.hp <= 0 ? "3" : hpc);
      barra(x + 44, y + 16, 30, 4, v.hp, s.hp, v.hp / s.hp > .5 ? "l" : v.hp / s.hp > .25 ? "y" : "R");
      txt(String(v.ep), x + 4, y + 23, "c"); barra(x + 44, y + 26, 30, 3, v.ep, s.ep, "c");
      var l = "", k; for (k in v.est) l += EST_LETRA[k][0]; if (l) txt(l, x + 24, y + 23, "y");
    });
  }
  /* ---------- fin del juego ---------- */
  function gameOver() {
    modo = "gameover"; ui.length = 0; modoMapaBloqueo = 0; Au.musica("derrota");
    var ult = ultimoSlot(), items = []; if (ult) items.push({ t: "Cargar la última partida" }); items.push({ t: "Volver al título" });
    Lista({ items: items, x: 90, y: 110, w: 140, h: items.length * 11 + 10, hl: 1, onOk: function (i) { if (ult && i === 0) { ui.length = 0; transicion(function () { cargarDatos(ult); cargaMapa(S.mapa, S.x, S.y, S.d); }); } else { ui.length = 0; volverTitulo(); } } });
  }

  /* ---------- título ---------- */
  var estrellas = (function () { var r = A.azar(5), l = []; for (var i = 0; i < 70; i++) l.push([Math.floor(r() * W), Math.floor(r() * 110), r() * 6]); return l; })();
  function dibTitulo() {
    var gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, "#05060f"); gr.addColorStop(.62, "#1a1040"); gr.addColorStop(1, "#3b1a5e"); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    estrellas.forEach(function (s) { g.fillStyle = Math.sin(tiempo * 2 + s[2]) > 0 ? "#d4dbff" : "#4b568f"; g.fillRect(s[0], s[1], 1, 1); });
    var sg = g.createLinearGradient(0, 62, 0, 118); sg.addColorStop(0, "#ff2fd0"); sg.addColorStop(1, "#ff9d3a"); g.fillStyle = sg; g.beginPath(); g.arc(262, 98, 30, 0, 7); g.fill();
    g.fillStyle = "#1a1040"; for (var i = 0; i < 6; i++) g.fillRect(224, 92 + i * 6, 80, 1 + i * .5);
    var m = [0, 150, 30, 128, 60, 142, 100, 112, 140, 140, 180, 120, 230, 146, 280, 118, 320, 140, 320, H, 0, H];
    g.fillStyle = "#0b0d1a"; g.beginPath(); g.moveTo(m[0], m[1]); for (i = 2; i < m.length; i += 2) g.lineTo(m[i], m[i + 1]); g.closePath(); g.fill();
    g.strokeStyle = "#00e5ff"; g.lineWidth = 1; g.beginPath(); g.moveTo(m[0], m[1] + .5); for (i = 2; i < 18; i += 2) g.lineTo(m[i], m[i + 1] + .5); g.stroke();
    g.fillStyle = "#0b0d1a"; g.fillRect(150, 150, 22, 30); g.fillRect(176, 156, 18, 24); g.fillStyle = "#f2c94c"; g.fillRect(154, 156, 3, 3); g.fillRect(162, 160, 3, 3); g.fillRect(181, 162, 3, 3);
    var p = Math.sin(tiempo * 2) * .5 + .5; g.fillStyle = "rgba(0,229,255," + (.3 + p * .4) + ")"; g.fillRect(60, 160, 2, 12); g.fillRect(57, 164, 2, 8); g.fillRect(64, 166, 2, 6);
    var t = "ÉTER", w = A.ancho(t) * 5, x = Math.round((W - w) / 2);
    A.texto(g, t, x + 3, 25, "#ff2fd0", 5); A.texto(g, t, x - 2, 22, "#00e5ff", 5); A.texto(g, t, x, 22, "#ffffff", 5);
    txtC("Crónicas de las Minas", 82, "c"); txtC("Capítulo 1", 94, "m");
    var vt = "v" + VERSION; txt(vt, W - A.ancho(vt) - 4, H - 9, "4");
    if (Au.activo && (!Au.ctx || Au.ctx.state !== "running") && Math.floor(tiempo * 1.5) % 2 === 0) { txtC("Toca la pantalla o pulsa una tecla", 4, "4"); txtC("para activar el sonido", 14, "4"); }
  }
  function volverTitulo() { modo = "titulo"; ui.length = 0; modoMapaBloqueo = 0; C = null; fade = null; mapa = null; Au.musica("titulo"); menuTitulo(); }
  function empezar(nueva) {
    ui.length = 0; modoMapaBloqueo++;
    transicion(function () { cargaMapa(S.mapa, S.x, S.y, S.d); }, function () { modoMapaBloqueo--; if (nueva) ejecutarGuion("intro"); }, "#000", 0.5);
  }
  function menuTitulo() {
    var ult = ultimoSlot(), items = [];
    if (ult) items.push({ t: "Continuar", k: "c" }); items.push({ t: "Nueva partida", k: "n" }); if (ult) items.push({ t: "Cargar", k: "l" }); items.push({ t: "Opciones", k: "s" });
    var w = Lista({ items: items, x: 110, y: 112, w: 100, h: items.length * 11 + 10, hl: 1,
      onOk: function (i) {
        var k = items[i].k;
        if (k === "c") { cargarDatos(ult); empezar(false); }
        else if (k === "n") { nuevaPartida(); empezar(true); }
        else if (k === "s") menuOpciones(60, 30);
        else if (k === "l") menuCargar(6, 24);
      } });
  }
  /* ---------- bucle principal ---------- */
  var ultimo = 0;
  function frame(ts) {
    requestAnimationFrame(frame); var dt = Math.min(0.05, Math.max(0, (ts - ultimo) / 1000)); ultimo = ts; tiempo += dt;
    var toks = leer(dt); if (fade) { actualizaFade(dt); toks = []; }
    if (toast) { toast.t -= dt; if (toast.t <= 0) toast = null; }
    if (ui.length) { var top0 = ui[ui.length - 1]; if (top0 && top0.act) top0.act(dt); for (var i = 0; i < toks.length; i++) { var t = ui[ui.length - 1]; if (!t) break; if (t.entrada) t.entrada(toks[i]); } toks = []; }
    if (modo === "mapa" && mapa) { S.tiempo += dt; actualizaMapa(dt, toks); }
    else if (modo === "combate" && C) actualizaCombate(dt, toks);
    if (modo === "titulo") dibTitulo(); else if (modo === "mapa" && mapa) dibMapa(); else if (modo === "combate" && C) dibCombate(); else if (modo === "gameover") { g.fillStyle = "#05060f"; g.fillRect(0, 0, W, H); txtC("Maren y su grupo han caído...", 60, "R", 1); txtC("El éter se apaga un poco más.", 76, "4"); }
    else { g.fillStyle = "#05060f"; g.fillRect(0, 0, W, H); }
    var topUi = ui[ui.length - 1]; if (topUi && topUi.solo) { if (topUi.dib) topUi.dib(); } else ui.forEach(function (w) { if (w.dib) w.dib(); });
    if (toast && toast.t > 0 && modo !== "mapa" && modo !== "combate") { var wd = A.ancho(toast.s) + 14; ventana(Math.round((W - wd) / 2), 6, wd, 16, 1); txt(toast.s, Math.round((W - wd) / 2) + 7, 9, "5"); }
    dibFade();
  }
  var fsBtn = document.getElementById("fs"), wrap = document.getElementById("eterWrap");
  if (fsBtn) {
    if (!(wrap && wrap.requestFullscreen && document.fullscreenEnabled)) fsBtn.hidden = true;
    else fsBtn.addEventListener("click", function () {
      if (document.fullscreenElement) { document.exitFullscreen(); return; }
      cv.focus(); wrap.requestFullscreen().then(function () { try { screen.orientation.lock("landscape").catch(function () {}); } catch (e) {} }).catch(function () {});
    });
    document.addEventListener("fullscreenchange", function () { fsBtn.textContent = document.fullscreenElement ? "Salir de pantalla completa" : "Pantalla completa"; });
  }
  Au.activo = sonidoPref(); Au.musica("titulo"); volverTitulo(); try { Au.init(); } catch (e) {}
  requestAnimationFrame(frame);
  if (/[?&]test/.test(location.search)) {
    window.EterTest = { lab: {
        montar: function (party, enem, o) {
          o = o || {}; ui.length = 0; modoMapaBloqueo = 0; fade = null; if (!S || !mapa) { nuevaPartida(); empezar(false); ui.length = 0; }
          S.party = party.map(function (id) { var pj = Mo.nuevoPJ(id, o.nivel || 5); if (o.arma && id === "maren" && D.EQ[o.arma]) { pj.eq.arma = o.arma; pj.balas = Mo.stats(pj).cap; } return pj; });
          Object.keys(D.OBJ).forEach(function (k) { if (!D.OBJ[k].clave) S.inv[k] = 9; }); S.inv.bala = 99; LABesc = 1; LABc = o.cheats || {};
          modoMapaBloqueo++;
          combate(enem, { fondo: o.fondo || "bosque", jefe: !!o.jefe, musica: o.musica }, function (r) { modoMapaBloqueo = Math.max(0, modoMapaBloqueo - 1); if (r === "derrota") { modo = "mapa"; } });
          if (o.unoPV) C.st.e.forEach(function (e) { e.hp = 1; });
          if (!o.real) { C.fase = "lab"; C.lab = true; C.t = 3; }
          return { a: C.st.a.map(function (c) { return c.id; }), e: C.st.e.map(function (c) { return c.id; }) };
        },
        activo: function () { return !!C && !!C.lab; },
        estado: function () { return { fase: C ? C.fase : null, ocupado: !!C && (!!C.act || C.cola.length > 0 || C.fase === "anim"), t: C && C.act ? C.act.t : 0, dur: C && C.act ? C.act.dur : 0 }; },
        figura: function (id) { var q = C && quienLab(id); return q ? { id: id, nombre: q.nombre, bando: q.bando, hp: Mo.hp(q), sprite: q.sprite || null } : null; },
        accion: function (actor, anim, tgt, dmg) {
          var nvT = 1, mT = /^torreta(\d)?$/.exec(anim); if (mT) { nvT = +(mT[1] || 1); anim = "torreta"; }
          var q = quienLab(actor), ev = [{ t: "acc", id: actor, s: q.nombre + " usa " + anim + ".", anim: anim, n: anim === "rafaga" ? Math.max(6, Math.min(50, q.pj && q.pj.balas || 6)) : undefined }], d = dmg || 12;
          if (anim === "senuelo") ev.push({ t: "senuelo", id: "senuelo", hp: 60, max: 60 });
          if (anim === "torreta") {
            ev.push({ t: "torreta", id: "torreta", nv: nvT }); var NT = D.TORRETA[nvT], ti2;
            for (ti2 = 0; ti2 < NT.tiros; ti2++) {
              if (NT.todos) { var ids = C.st.e.map(function (c) { return c.id; }), tj; for (tj = 0; tj < NT.tiros; tj++) ev.push({ t: "ttiro", id: "torreta", nv: nvT, todos: ids, lanza: 1 }); for (tj = 0; tj < NT.tiros; tj++) { ev.push({ t: "ttiro", id: "torreta", nv: nvT, todos: ids, impacto: 1 }); ids.forEach(function (id2) { var q2 = quienLab(id2); ev.push({ t: "dmg", id: id2, n: d, hp: q2.maxHp || q2.st.hp }); }); } }
              else if (tgt) { var q3 = quienLab(tgt); ev.push({ t: "ttiro", id: "torreta", nv: nvT, a: tgt, rafaga: nvT === 2 || nvT === 3 ? 1 : 0 }, { t: "dmg", id: tgt, n: d, hp: q3.maxHp || q3.st.hp }); }
            }
          }
          if (anim === "flash") C.st.e.forEach(function (q) { ev.push({ t: "estado", id: q.id, e: "cegado" }); });
          if (tgt && anim !== "flash" && anim !== "senuelo" && anim !== "transmuta" && anim !== "torreta") { var tq = quienLab(tgt), mx = tq.maxHp || tq.st.hp; if (anim === "cura" || anim === "sanar") ev.push({ t: "cura", id: tgt, n: d, hp: mx }); else if (anim === "disparo2") { ev.push({ t: "dmg", id: tgt, n: d, hp: mx }, { t: "dmg", id: tgt, n: d, hp: mx }); } else if (anim === "rafaga") { for (var rk = 0; rk < 6; rk++) ev.push(rk === 3 ? { t: "fallo", id: tgt } : { t: "dmg", id: tgt, n: 5, hp: mx }); } else if (anim !== "escudo" && anim !== "recarga" && anim !== "huir") ev.push({ t: "dmg", id: tgt, n: d, hp: mx }); }
          if (anim === "vampiro" && tgt) ev.push({ t: "cura", id: actor, n: 6, hp: q.st ? q.st.hp : 40 });
          if (anim === "transmuta") ev.push({ t: "dmg", id: actor, n: 20, hp: q.st.hp, dot: 1 }, { t: "ep", id: actor, ep: q.st.ep, n: 12 });
          C.lab = true; C.fase = "anim"; C.cola = ev; C.espera = .05; C.act = null;
        },
        habilidad: function (actor, hab, tgt, inf) {
          var q = quienLab(actor); if (inf !== false && q.pj) { q.pj.ep = q.st.ep; q.pj.balas = q.st.cap; }
          var pl = { t: "hab", hab: hab }; if (tgt) pl.obj = tgt; snapVis(); var ev = Mo.ejecutarSolo(C.st, q, pl);
          C.lab = true; C.fase = "anim"; C.cola = ev.slice(); C.espera = .05; C.act = null; return JSON.parse(JSON.stringify(ev));
        },
        golpe: function (id) { var q = quienLab(id); C.anim = "tajo"; C.lab = true; C.fase = "anim"; C.cola = [{ t: "dmg", id: id, n: 6, hp: q.maxHp || q.st.hp }]; C.espera = .05; },
        muerte: function (id) { var q = quienLab(id); C.lab = true; C.fase = "anim"; C.anim = "tajo"; C.cola = [{ t: "dmg", id: id, n: 99, hp: 0 }, { t: "muere", id: id }]; if (q.pj) q.pj.hp = 0; else q.hp = 0; C.espera = .05; },
        restaurar: function () {
          C.st.a.forEach(function (a) { a.pj.hp = a.st.hp; a.pj.ep = a.st.ep; a.pj.balas = a.st.cap; a.est = {}; }); C.st.e.forEach(function (e) { e.hp = e.maxHp; e.est = {}; });
          C.act = null; C.cola = []; C.parts = []; C.proy = []; C.fx = []; C.pop = []; C.fase = "lab"; C.st.fin = null; C.st.sen = null; C.st.torreta = null; delete C.vis.senuelo; delete C.vis.torreta;
          Object.keys(C.vis).forEach(function (k) { var v = C.vis[k]; v.muerto = false; v.alpha = 1; v.morir = 0; v.kop = 0; v.hit = 0; v.flash = 0; v.est = {}; v.ox = 0; }); snapVis();
        },
        victoria: function (on) { C.st.fin = on ? "victoria" : null; C.fase = on ? "fin" : "lab"; },
        escala: function (k) { LABesc = k; },
        paso: function (dt) { var s0 = LABesc; LABesc = 1; if (C) actualizaCombate(dt || 1 / 60, []); LABesc = s0; },
        parar: function () { ui.length = 0; if (C) { C.fase = "fin"; } C = null; modo = "mapa"; modoMapaBloqueo = 0; }
      }, get S() { return S; }, get P() { return P; }, get modo() { return modo; }, get C() { return C; }, get ui() { return ui; }, get mapa() { return mapa; }, get bloqueo() { return modoMapaBloqueo; }, Mo: Mo, D: D,
      mons: function (on) { monsOn = on; if (mapa) generaMons(); }, ir: function (id, x, y, d) { ui.length = 0; modoMapaBloqueo = 0; fade = null; cargaMapa(id, x, y, d || "down"); }, nueva: function () { nuevaPartida(); empezar(false); }, pulsa: pulsa, suelta: suelta, correr: function (id) { ejecutarGuion(id, {}); }, dar: dar, guardar: guardar, gameOver: gameOver, volverTitulo: volverTitulo, cargarDatos: cargarDatos, accion: function (id, anim, tg) { C.fase = "test"; C.cola = tg ? [{ t: "fallo", id: tg }] : []; C.act = creaAccion({ id: id, anim: anim }); }, encuentro: function (enc) { modoMapaBloqueo++; combate(Array.isArray(enc) ? enc : Mo.elegirEncuentro(enc), { fondo: fondoDe() }, function (r) { modoMapaBloqueo--; if (r === "derrota") gameOver(); }); } };
  }
})();
