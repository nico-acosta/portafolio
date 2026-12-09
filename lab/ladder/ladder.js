(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var CW = 92, RH = 84, PADX = 30, BOXW = 132, BOXBLOCK = 140, BOXOFS = 48, COILOFS = 42, HEAD = 10;
  var KEY = "lab-ladder-v1", SCAN_MS = 10;
  var uid = 1; function nid() { return uid++; }

  // ======================= Modelo =======================
  var KIND_OUT = { coil: 1, set: 1, reset: 1, ton: 1, tof: 1, tp: 1, ctu: 1, ctd: 1 };
  var NOMBRES = { no: "Contacto NA", nc: "Contacto NC", pos: "Flanco positivo", neg: "Flanco negativo", cmp: "Comparador", coil: "Bobina", set: "Set (S)", reset: "Reset (R)", ton: "Temporizador TON", tof: "Temporizador TOF", tp: "Temporizador TP", ctu: "Contador CTU", ctd: "Contador CTD", paste: "Elemento copiado" };
  function S(items) { return { t: "s", id: nid(), items: items || [] }; }
  function Pa(branches) { return { t: "p", id: nid(), br: branches }; }
  function E(k, props) { var e = { t: "e", id: nid(), k: k }; for (var p in props) e[p] = props[p]; return e; }
  function NET(title, logic, outs) { return { id: nid(), title: title || "", logic: S(logic), outs: outs || [] }; }
  var prog = { nets: [], tags: {}, modes: {} };

  function no(a) { return E("no", { a: a }); } function nc(a) { return E("nc", { a: a }); }
  function coil(a) { return E("coil", { a: a }); } function set_(a) { return E("set", { a: a }); } function rst(a) { return E("reset", { a: a }); }
  function ton(i, ms) { return E("ton", { inst: i, pt: ms }); }
  function ctu(i, pv, r) { return E("ctu", { inst: i, pv: pv, r: r || "" }); }
  function cmp(a, op, b) { return E("cmp", { a: a, op: op, b: String(b) }); }
  function par() { var b = [].slice.call(arguments); return Pa(b.map(function (x) { return S(Array.isArray(x) ? x : [x]); })); }

  var EJEMPLOS = {
    arranque: { nombre: "Arranque y parada con enclavamiento", build: function () { return {
      tags: { "%I0.0": "Marcha", "%I0.1": "Paro", "%Q0.0": "Motor" }, modes: { "%I0.0": "push", "%I0.1": "push" },
      nets: [NET("Arranque y parada con enclavamiento", [par(no("%I0.0"), no("%Q0.0")), nc("%I0.1")], [coil("%Q0.0")])] }; } },
    semaforo: { nombre: "Semáforo con temporizadores", build: function () { return {
      tags: { "%I0.0": "Marcha", "%Q0.0": "Verde", "%Q0.1": "Amarillo", "%Q0.2": "Rojo" }, modes: {},
      nets: [
        NET("Fase verde", [no("%I0.0"), nc("T3.Q")], [ton("T1", 4000)]),
        NET("Fase amarilla", [no("T1.Q")], [ton("T2", 1500)]),
        NET("Fase roja", [no("T2.Q")], [ton("T3", 4000)]),
        NET("Luz verde", [no("%I0.0"), nc("T1.Q")], [coil("%Q0.0")]),
        NET("Luz amarilla", [no("T1.Q"), nc("T2.Q")], [coil("%Q0.1")]),
        NET("Luz roja", [no("T2.Q")], [coil("%Q0.2")])] }; } },
    llenado: { nombre: "Llenado con Set y Reset", build: function () { return {
      tags: { "%I0.0": "Nivel bajo", "%I0.1": "Nivel alto", "%Q0.0": "Bomba" }, modes: {},
      nets: [NET("Arrancar la bomba con nivel bajo (Set)", [no("%I0.0")], [set_("%Q0.0")]),
             NET("Parar la bomba con nivel alto (Reset, gana al Set)", [no("%I0.1")], [rst("%Q0.0")])] }; } },
    contador: { nombre: "Contador de piezas", build: function () { return {
      tags: { "%I0.0": "Sensor pieza", "%I0.1": "Reiniciar", "%Q0.0": "Lote completo", "%Q0.1": "Aviso (3 o más)" }, modes: { "%I0.0": "push", "%I0.1": "push" },
      nets: [NET("Contar piezas hasta 5", [no("%I0.0")], [ctu("C1", 5, "%I0.1")]),
             NET("Lote completo", [no("C1.Q")], [coil("%Q0.0")]),
             NET("Aviso desde la pieza 3", [cmp("C1.CV", ">=", 3)], [coil("%Q0.1")])] }; } },
    parpadeo: { nombre: "Luz intermitente", build: function () { return {
      tags: { "%I0.0": "Activar", "%Q0.0": "Lámpara" }, modes: {},
      nets: [NET("Tiempo apagada", [no("%I0.0"), nc("T2.Q")], [ton("T1", 1000)]),
             NET("Tiempo encendida", [no("T1.Q")], [ton("T2", 1000)]),
             NET("Lámpara", [no("T1.Q"), nc("T2.Q")], [coil("%Q0.0")])] }; } },
    estrella: { nombre: "Arranque estrella-triángulo", build: function () { return {
      tags: { "%I0.0": "Marcha", "%I0.1": "Paro", "%Q0.0": "K1 principal", "%Q0.1": "K2 estrella", "%Q0.2": "K3 triángulo", "%M0.0": "Marcha memorizada" }, modes: { "%I0.0": "push", "%I0.1": "push" },
      nets: [NET("Marcha con enclavamiento", [par(no("%I0.0"), no("%M0.0")), nc("%I0.1")], [coil("%M0.0")]),
             NET("Contactor principal", [no("%M0.0")], [coil("%Q0.0")]),
             NET("Tiempo de arranque en estrella (5 s)", [no("%M0.0")], [ton("T1", 5000)]),
             NET("Estrella", [no("%M0.0"), nc("T1.Q"), nc("%Q0.2")], [coil("%Q0.1")]),
             NET("Triángulo", [no("%M0.0"), no("T1.Q"), nc("%Q0.1")], [coil("%Q0.2")])] }; } }
  };

  // ======================= Direcciones =======================
  var RE_I = /^%I0\.[0-7]$/, RE_Q = /^%Q0\.[0-7]$/, RE_M = /^%M[0-3]\.[0-7]$/, RE_TQ = /^[TC]\d+\.Q$/;
  function bitOk(a) { return RE_I.test(a) || RE_Q.test(a) || RE_M.test(a) || RE_TQ.test(a); }
  function writable(a) { return RE_Q.test(a) || RE_M.test(a); }
  function opOk(s) { return /^-?\d+$/.test(s) || /^[TC]\d+\.(ET|CV)$/.test(s); }

  // ======================= Recorridos =======================
  function eachEl(fn) {
    prog.nets.forEach(function (n) { walk(n.logic); n.outs.forEach(fn); });
    function walk(s) { s.items.forEach(function (i) { if (i.t === "e") fn(i); else i.br.forEach(walk); }); }
  }
  function findEl(id) {
    for (var n = 0; n < prog.nets.length; n++) {
      var net = prog.nets[n], r = inSeries(net.logic, id, []);
      if (r) { r.net = net; return r; }
      for (var o = 0; o < net.outs.length; o++) if (net.outs[o].id === id) return { out: true, net: net, index: o, el: net.outs[o] };
    }
    return null;
  }
  function inSeries(s, id, trail) {
    for (var i = 0; i < s.items.length; i++) {
      var it = s.items[i];
      if (it.t === "e") { if (it.id === id) return { series: s, index: i, el: it, trail: trail }; }
      else for (var b = 0; b < it.br.length; b++) { var r = inSeries(it.br[b], id, trail.concat([it])); if (r) return r; }
    }
    return null;
  }
  function findSeries(id) {
    for (var n = 0; n < prog.nets.length; n++) { var r = serS(prog.nets[n].logic, id); if (r) return r; }
    return null;
  }
  function serS(s, id) {
    if (s.id === id) return s;
    for (var i = 0; i < s.items.length; i++) if (s.items[i].t === "p") for (var b = 0; b < s.items[i].br.length; b++) { var r = serS(s.items[i].br[b], id); if (r) return r; }
    return null;
  }
  function findPar(id) {
    for (var n = 0; n < prog.nets.length; n++) { var r = parS(prog.nets[n].logic, id); if (r) return r; }
    return null;
  }
  function parS(s, id) {
    for (var i = 0; i < s.items.length; i++) {
      var it = s.items[i];
      if (it.t === "p") { if (it.id === id) return { series: s, index: i, par: it }; for (var b = 0; b < it.br.length; b++) { var r = parS(it.br[b], id); if (r) return r; } }
    }
    return null;
  }
  function reindex() {
    uid = 1;
    prog.nets.forEach(function (n) { n.id = nid(); ri(n.logic); n.outs.forEach(function (o) { o.id = nid(); }); });
    function ri(s) { s.t = "s"; s.id = nid(); s.items.forEach(function (i) { if (i.t === "e") i.id = nid(); else { i.t = "p"; i.id = nid(); i.br.forEach(ri); } }); }
  }

  // ======================= Ejecución =======================
  var run = false, paused = false, mem = {}, inst = {}, inState = {}, scans = 0, acc = 0, speed = 1;
  function resetFlow() {
    function clr(s) { s.pin = s.pout = false; s.items.forEach(function (i) { if (i.t === "e") { i.pin = i.pout = false; i.prev = false; } else { i.pin = i.pout = false; i.br.forEach(clr); } }); }
    prog.nets.forEach(function (n) { clr(n.logic); n.p = false; n.outs.forEach(function (o) { o.pin = o.pout = false; }); });
  }
  function buildRuntime() {
    mem = {}; inst = {}; scans = 0; acc = 0; resetFlow();
    prog.nets.forEach(function (n) { n.outs.forEach(function (o) {
      if (o.k === "ton" || o.k === "tof" || o.k === "tp" || o.k === "ctu" || o.k === "ctd") {
        if (!inst[o.inst]) inst[o.inst] = { k: o.k, et: 0, q: false, cv: o.k === "ctd" ? (+o.pv || 0) : 0, run: false, prev: false };
      }
    }); });
  }
  function readBit(a) {
    if (!a) return false;
    if (a.charAt(0) === "%") return !!mem[a];
    var m = /^([TC]\d+)\.Q$/.exec(a); if (m && inst[m[1]]) return !!inst[m[1]].q;
    return false;
  }
  function opVal(s) {
    s = String(s).trim();
    if (/^-?\d+$/.test(s)) return +s;
    var m = /^([TC]\d+)\.(ET|CV)$/.exec(s);
    if (m && inst[m[1]]) return m[2] === "ET" ? inst[m[1]].et : inst[m[1]].cv;
    return 0;
  }
  function evalNode(n, pin) {
    if (n.t === "p") { var o = false; n.pin = pin; n.br.forEach(function (b) { if (evalSeries(b, pin)) o = true; }); n.pout = o; return o; }
    var v = false;
    if (n.k === "no") v = readBit(n.a);
    else if (n.k === "nc") v = !readBit(n.a);
    else if (n.k === "pos") { var c = readBit(n.a); v = c && !n.prev; n.prev = c; }
    else if (n.k === "neg") { var c2 = readBit(n.a); v = !c2 && n.prev; n.prev = c2; }
    else if (n.k === "cmp") {
      var A = opVal(n.a), B = opVal(n.b);
      v = n.op === ">=" ? A >= B : n.op === "<=" ? A <= B : n.op === ">" ? A > B : n.op === "<" ? A < B : n.op === "<>" ? A !== B : A === B;
    }
    n.pin = pin; n.pout = pin && v; return n.pout;
  }
  function evalSeries(s, pin) {
    var p = pin; s.pin = pin;
    s.items.forEach(function (i) { p = evalNode(i, p); });
    s.pout = p; return p;
  }
  function execOut(o, p, dt) {
    o.pin = p; o.pout = p;
    var a = o.a;
    if (o.k === "coil") { if (writable(a)) mem[a] = p; o.pout = p; }
    else if (o.k === "set") { if (p && writable(a)) mem[a] = true; }
    else if (o.k === "reset") { if (p && writable(a)) mem[a] = false; }
    else if (o.k === "ton" || o.k === "tof" || o.k === "tp") {
      var t = inst[o.inst], pt = Math.max(0, +o.pt || 0); if (!t) return;
      if (o.k === "ton") { t.et = p ? Math.min(pt, t.et + dt) : 0; t.q = p && t.et >= pt; }
      else if (o.k === "tof") {
        if (p) { t.q = true; t.et = 0; } else if (t.q) { t.et += dt; if (t.et >= pt) { t.q = false; t.et = pt; } } else t.et = 0;
      } else {
        if (!t.run && p && !t.prev) { t.run = true; t.et = 0; t.q = true; }
        if (t.run) { t.et += dt; if (t.et >= pt) { t.run = false; t.q = false; t.et = pt; } }
        else if (!p) t.et = 0;
        t.prev = p;
      }
      o.pout = t.q;
    } else if (o.k === "ctu") {
      var c = inst[o.inst], pv = +o.pv || 0; if (!c) return;
      if (p && !c.prev && c.cv < 32767) c.cv++;
      if (o.r && readBit(o.r)) c.cv = 0;
      c.prev = p; c.q = c.cv >= pv; o.pout = c.q;
    } else if (o.k === "ctd") {
      var d = inst[o.inst], pv2 = +o.pv || 0; if (!d) return;
      if (o.r && readBit(o.r)) d.cv = pv2; else if (p && !d.prev && d.cv > -32768) d.cv--;
      d.prev = p; d.q = d.cv <= 0; o.pout = d.q;
    }
  }
  function scan() {
    for (var i = 0; i < 8; i++) { var a = "%I0." + i; mem[a] = !!inState[a]; }
    prog.nets.forEach(function (n) {
      var p = evalSeries(n.logic, true); n.p = p;
      n.outs.forEach(function (o) { execOut(o, p, SCAN_MS); });
    });
    scans++;
  }

  // ======================= Dibujo SVG =======================
  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  function cut(s, n) { s = String(s); return s.length > n ? s.slice(0, n - 1) + "…" : s; }
  function lab(a) { return prog.tags[a] || a || "?"; }
  function sub(a) { return prog.tags[a] ? a : ""; }
  function fmt(ms) { ms = Math.round(ms); return ms >= 1000 ? (ms / 1000).toFixed(ms % 1000 ? 2 : 0).replace(/0$/, "").replace(/\.$/, "") + " s" : ms + " ms"; }
  function ln(x1, y1, x2, y2, on) { return '<line class="w' + (on ? " on" : "") + '" x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '"/>'; }
  function rowsS(s) { var r = 1; s.items.forEach(function (i) { if (i.t === "p") r = Math.max(r, rowsP(i)); }); return r; }
  function rowsP(p) { var r = 0; p.br.forEach(function (b) { r += rowsS(b); }); return r; }
  function widS(s) { if (!s.items.length) return CW; var w = 0; s.items.forEach(function (i) { w += i.t === "p" ? widP(i) : CW; }); return w; }
  function widP(p) { var m = 0; p.br.forEach(function (b) { m = Math.max(m, widS(b)); }); return m + 2 * PADX; }

  var armed = null, selId = null, ctx = null;
  var clip = null, netClip = null;   // portapapeles interno
  function armedIsOut() { return armed === "paste" ? !!(clip && clip.out) : !!KIND_OUT[armed]; }   // ctx: {edit: bool}
  function slot(sid, idx, x, y) {
    if (!ctx.slots) return "";
    return '<g class="slot" data-sid="' + sid + '" data-idx="' + idx + '"><circle cx="' + x + '" cy="' + y + '" r="10"/><text x="' + x + '" y="' + (y + 5.5) + '">+</text></g>';
  }
  function drawS(s, x, top) {
    var yc = top + RH / 2, out = "", cx = x;
    if (!s.items.length) {
      out += ln(x, yc, x + CW, yc, s.pin) + slot(s.id, 0, x + CW / 2, yc);
      return out;
    }
    s.items.forEach(function (it, i) {
      out += slot(s.id, i, cx, yc);
      if (it.t === "e") { out += drawEl(it, cx, yc); cx += CW; }
      else { out += drawP(it, cx, top); cx += widP(it); }
    });
    out += slot(s.id, s.items.length, cx, yc);
    return out;
  }
  function drawP(p, x, top) {
    var W = widP(p), out = "", yTop = top, firstY = top + RH / 2, lastY = firstY, maxw = W - 2 * PADX;
    p.br.forEach(function (b, bi) {
      var yc = yTop + RH / 2, bw = widS(b), on = !!b.pin;
      out += ln(x, yc, x + PADX, yc, p.pin);
      out += drawS(b, x + PADX, yTop);
      var endx = x + PADX + bw;
      out += ln(endx, yc, x + W, yc, b.pout);
      if (bi > 0 || p.br.length > 0) lastY = yc;
      if (ctx.slots === undefined || ctx.edit) {
        if (!b.items.length && p.br.length > 1 && ctx.edit) out += '<g class="brdel" data-par="' + p.id + '" data-br="' + bi + '"><circle cx="' + (x + PADX + 18) + '" cy="' + (yc - 22) + '" r="8"/><text x="' + (x + PADX + 18) + '" y="' + (yc - 17.5) + '">×</text></g>';
      }
      yTop += rowsS(b) * RH;
    });
    out += ln(x, firstY, x, lastY, p.pin) + ln(x + W, firstY, x + W, lastY, p.pout);
    return out;
  }
  function labels(e, cx, yc) {
    var a = e.a, o = '<text class="t-nom" x="' + cx + '" y="' + (yc - 24) + '" text-anchor="middle">' + esc(cut(lab(a), 17)) + "</text>";
    if (sub(a)) o += '<text class="t-dir" x="' + cx + '" y="' + (yc + 36) + '" text-anchor="middle">' + esc(a) + "</text>";
    return o;
  }
  function drawEl(e, x, yc) {
    var cx = x + CW / 2, on = !!e.pout, sel = selId === e.id, o = "", bad = false;
    if (e.k === "cmp") bad = !(opOk(String(e.a).trim()) && opOk(String(e.b).trim())); else bad = !bitOk(e.a);
    o += '<g' + (bad ? ' class="bad"' : "") + ">";
    if (sel) o += '<rect class="selbox" x="' + (x + 4) + '" y="' + (yc - 40) + '" width="' + (CW - 8) + '" height="80" rx="6"/>';
    if (e.k === "cmp") {
      o += ln(x, yc, x + 8, yc, e.pin) + ln(x + CW - 8, yc, x + CW, yc, e.pout);
      o += '<rect class="box' + (on ? " on" : "") + '" x="' + (x + 8) + '" y="' + (yc - 24) + '" width="' + (CW - 16) + '" height="48" rx="3"/>';
      o += '<text class="t-pin" x="' + cx + '" y="' + (yc - 10) + '" text-anchor="middle">' + esc(cut(e.a, 11)) + '</text>';
      o += '<text class="t-sym" x="' + cx + '" y="' + (yc + 5) + '" text-anchor="middle">' + esc(e.op) + '</text>';
      o += '<text class="t-pin" x="' + cx + '" y="' + (yc + 19) + '" text-anchor="middle">' + esc(cut(e.b, 11)) + '</text>';
    } else {
      o += ln(x, yc, cx - 14, yc, e.pin) + ln(cx + 14, yc, x + CW, yc, e.pout);
      var c = "sym" + (on ? " on" : "");
      o += '<line class="' + c + '" x1="' + (cx - 14) + '" y1="' + (yc - 16) + '" x2="' + (cx - 14) + '" y2="' + (yc + 16) + '"/><line class="' + c + '" x1="' + (cx + 14) + '" y1="' + (yc - 16) + '" x2="' + (cx + 14) + '" y2="' + (yc + 16) + '"/>';
      if (e.k === "nc") o += '<line class="' + c + '" x1="' + (cx + 10) + '" y1="' + (yc - 14) + '" x2="' + (cx - 10) + '" y2="' + (yc + 14) + '"/>';
      if (e.k === "pos" || e.k === "neg") o += '<text class="t-sym" x="' + cx + '" y="' + (yc + 5) + '" text-anchor="middle">' + (e.k === "pos" ? "P" : "N") + "</text>";
      o += labels(e, cx, yc);
    }
    if (e.k === "cmp") o += '<text class="t-dir" x="' + cx + '" y="' + (yc + 38) + '" text-anchor="middle">comparar</text>';
    o += '<rect class="hit" data-id="' + e.id + '" x="' + (x + 4) + '" y="' + (yc - 40) + '" width="' + (CW - 8) + '" height="80"/></g>';
    return o;
  }
  function outH(e) { return e.k === "coil" || e.k === "set" || e.k === "reset" ? RH : BOXBLOCK; }
  function outOfs(e) { return e.k === "coil" || e.k === "set" || e.k === "reset" ? COILOFS : BOXOFS; }
  function outW(e) { return e.k === "coil" || e.k === "set" || e.k === "reset" ? CW : BOXW; }
  function drawOut(e, x, top) {
    var yc = top + outOfs(e), o = "", sel = selId === e.id, on = !!e.pout, pin = !!e.pin, bad = false;
    if (e.k === "coil" || e.k === "set" || e.k === "reset") {
      bad = !(bitOk(e.a) && writable(e.a));
      var cx = x + CW / 2;
      o += '<g' + (bad ? ' class="bad"' : "") + ">";
      if (sel) o += '<rect class="selbox" x="' + (x + 4) + '" y="' + (yc - 40) + '" width="' + (CW - 8) + '" height="80" rx="6"/>';
      o += ln(x, yc, cx - 16, yc, pin) + ln(cx + 16, yc, x + CW, yc, on);
      var c = "sym" + (on ? " on" : "");
      o += '<path class="' + c + '" d="M' + (cx - 8) + " " + (yc - 16) + " Q" + (cx - 20) + " " + yc + " " + (cx - 8) + " " + (yc + 16) + '"/><path class="' + c + '" d="M' + (cx + 8) + " " + (yc - 16) + " Q" + (cx + 20) + " " + yc + " " + (cx + 8) + " " + (yc + 16) + '"/>';
      if (e.k !== "coil") o += '<text class="t-sym" x="' + cx + '" y="' + (yc + 5) + '" text-anchor="middle">' + (e.k === "set" ? "S" : "R") + "</text>";
      o += labels(e, cx, yc);
      o += '<rect class="hit" data-id="' + e.id + '" x="' + (x + 4) + '" y="' + (yc - 40) + '" width="' + (CW - 8) + '" height="80"/></g>';
    } else {
      var timer = e.k === "ton" || e.k === "tof" || e.k === "tp", t = inst[e.inst] || { et: 0, cv: 0, q: false };
      var bx = x + 8, bw = BOXW - 16, by = yc - 40, bh = 124 - 0;
      bad = !e.inst || (e.k === "ctu" || e.k === "ctd") && e.r && !bitOk(e.r);
      o += '<g' + (bad ? ' class="bad"' : "") + ">";
      if (sel) o += '<rect class="selbox" x="' + (x + 2) + '" y="' + (by - 14) + '" width="' + (BOXW - 4) + '" height="' + (bh + 20) + '" rx="6"/>';
      o += ln(x, yc, bx, yc, pin) + ln(bx + bw, yc, x + BOXW, yc, on);
      o += '<rect class="box' + (on ? " on" : "") + '" x="' + bx + '" y="' + by + '" width="' + bw + '" height="' + bh + '" rx="4"/>';
      o += '<text class="t-nom" x="' + (bx + bw / 2) + '" y="' + (by - 4) + '" text-anchor="middle">' + esc(e.inst || "?") + "</text>";
      o += '<text class="t-tit" x="' + (bx + bw / 2) + '" y="' + (by + 17) + '" text-anchor="middle">' + e.k.toUpperCase() + "</text>";
      var pinIn = timer ? "IN" : (e.k === "ctu" ? "CU" : "CD");
      o += '<text class="t-pin" x="' + (bx + 6) + '" y="' + (yc + 4) + '">' + pinIn + "</text>";
      o += '<text class="t-pin" x="' + (bx + bw - 6) + '" y="' + (yc + 4) + '" text-anchor="end">Q</text>';
      if (timer) {
        o += '<text class="t-pin" x="' + (bx + 6) + '" y="' + (yc + 34) + '">PT</text><text class="t-val" x="' + (bx + 28) + '" y="' + (yc + 34) + '">' + esc(fmt(+e.pt || 0)) + "</text>";
        o += '<text class="t-pin" x="' + (bx + bw - 6) + '" y="' + (yc + 34) + '" text-anchor="end">ET ' + esc(fmt(t.et)) + "</text>";
      } else {
        o += '<text class="t-pin" x="' + (bx + 6) + '" y="' + (yc + 26) + '">' + (e.k === "ctu" ? "R" : "LD") + '</text><text class="t-val" x="' + (bx + 28) + '" y="' + (yc + 26) + '">' + esc(cut(lab(e.r || "—"), 11)) + "</text>";
        o += '<text class="t-pin" x="' + (bx + 6) + '" y="' + (yc + 50) + '">PV</text><text class="t-val" x="' + (bx + 28) + '" y="' + (yc + 50) + '">' + esc(e.pv) + "</text>";
        o += '<text class="t-pin" x="' + (bx + bw - 6) + '" y="' + (yc + 50) + '" text-anchor="end">CV ' + t.cv + "</text>";
      }
      o += '<rect class="hit" data-id="' + e.id + '" x="' + bx + '" y="' + (by - 14) + '" width="' + bw + '" height="' + (bh + 14) + '"/></g>';
    }
    return o;
  }
  function drawNet(n, edit) {
    var armedIn = armed && !armedIsOut(), armedOut = armed && armedIsOut();
    ctx = { edit: edit, slots: edit && armedIn };
    var rows = rowsS(n.logic), logicW = widS(n.logic), x0 = 24, y0 = HEAD + RH / 2, o = "";
    var xLogic = x0 + 8, xBus = xLogic + logicW + 22, xOut = xBus + 22;
    // salidas
    var tops = [], cy = y0 - (n.outs.length ? outOfs(n.outs[0]) : COILOFS), maxOW = CW;
    n.outs.forEach(function (e) { tops.push(cy); cy += outH(e); maxOW = Math.max(maxOW, outW(e)); });
    var nextTop = cy, outsBottom = n.outs.length ? cy : y0 - COILOFS + RH;
    var slotOut = !!(edit && armedOut);
    var xR = xOut + maxOW + 22;
    var logicH = HEAD + rows * RH;
    var H = Math.max(logicH, outsBottom + HEAD, slotOut ? nextTop + RH + HEAD : 0) + 8;
    var W = xR + 24;
    // rieles
    o += '<line class="w' + (run ? " on" : "") + '" x1="' + x0 + '" y1="' + y0 + '" x2="' + xLogic + '" y2="' + y0 + '"/>';
    o += '<line class="w" x1="' + x0 + '" y1="' + (HEAD / 2) + '" x2="' + x0 + '" y2="' + (H - 6) + '" style="stroke:#8da0cc;stroke-width:3"/>';
    o += '<line class="w" x1="' + xR + '" y1="' + (HEAD / 2) + '" x2="' + xR + '" y2="' + (H - 6) + '" style="stroke:#8da0cc;stroke-width:3"/>';
    // lógica
    o += drawS(n.logic, xLogic, HEAD);
    o += ln(xLogic + logicW, y0, xBus, y0, n.p);
    // bus y salidas
    var lastY = y0;
    n.outs.forEach(function (e, i) {
      var yc = tops[i] + outOfs(e); lastY = yc;
      o += ln(xBus, yc, xOut, yc, n.p);
      o += drawOut(e, xOut, tops[i]);
      o += ln(xOut + outW(e), yc, xR, yc, e.pout);
    });
    if (slotOut) {
      var ys = nextTop + COILOFS;
      o += ln(xBus, lastY, xBus, ys, n.p) + ln(xBus, ys, xOut, ys, false);
      o += '<g class="slot-out" data-net="' + n.id + '"><rect x="' + xOut + '" y="' + (ys - 24) + '" width="' + (CW) + '" height="48" rx="6"/><text x="' + (xOut + CW / 2) + '" y="' + (ys + 4) + '">+ salida</text></g>';
    } else if (n.outs.length > 1) o += ln(xBus, y0, xBus, lastY, n.p);
    return '<svg width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + " " + H + '">' + o + "</svg>";
  }

  // ======================= Interfaz =======================
  var elNets = $("nets"), svgs = {};
  function toast(t) { $("msg").textContent = t; clearTimeout(toast.t); toast.t = setTimeout(function () { $("msg").textContent = ""; }, 3500); }
  function canEdit() { if (run) { toast("Detén el PLC (STOP) para editar el programa."); return false; } return true; }
  var saveT = 0;
  function save() { clearTimeout(saveT); saveT = setTimeout(function () { try { localStorage.setItem(KEY, ser()); } catch (e) {} }, 300); }

  function buildNets() {
    elNets.innerHTML = ""; svgs = {};
    if (!prog.nets.length) { elNets.innerHTML = '<div class="ld-vacio">No hay segmentos. Agrega uno para comenzar, o carga un ejemplo.</div>'; return; }
    prog.nets.forEach(function (n, i) {
      var d = document.createElement("div"); d.className = "ld-net";
      d.innerHTML = '<div class="ld-net-cab"><span class="num">N' + (i + 1) + '</span><input type="text" value="' + esc(n.title) + '" placeholder="Título del segmento" aria-label="Título del segmento ' + (i + 1) + '"><button type="button" data-a="copy" title="Copiar segmento">Copiar</button><button type="button" data-a="dup" title="Duplicar segmento">Duplicar</button><button type="button" data-a="up" title="Subir">&uarr;</button><button type="button" data-a="down" title="Bajar">&darr;</button><button type="button" data-a="del" title="Eliminar segmento">&times;</button></div><div class="ld-svgwrap"></div>';
      var inp = d.querySelector("input");
      inp.addEventListener("focus", function () { snap(); });
      inp.addEventListener("input", function () { n.title = inp.value; save(); });
      d.querySelector(".ld-net-cab").addEventListener("click", function (ev) {
        var a = ev.target.getAttribute && ev.target.getAttribute("data-a"); if (!a) return;
        var idx = prog.nets.indexOf(n);
        if (a === "copy") { netClip = JSON.stringify(n, REP); toast("Segmento copiado. Usa «Pegar segmento» para insertarlo."); updPaste(); return; }
        if (!canEdit()) return;
        if (a === "dup") { snap(); prog.nets.splice(idx + 1, 0, cloneNet(n)); reindex(); selId = null; buildNets(); buildInsp(); buildIO(); buildRev(); save(); return; }
        if (a === "del") { if (n.outs.length || n.logic.items.length) { if (!confirm("¿Eliminar este segmento?")) return; } snap(); prog.nets.splice(idx, 1); }
        else if (a === "up" && idx > 0) { snap(); prog.nets.splice(idx, 1); prog.nets.splice(idx - 1, 0, n); }
        else if (a === "down" && idx < prog.nets.length - 1) { snap(); prog.nets.splice(idx, 1); prog.nets.splice(idx + 1, 0, n); }
        else return;
        selId = null; buildNets(); buildInsp(); buildIO(); buildRev(); save();
      });
      d.querySelector(".ld-svgwrap").addEventListener("pointerdown", onSvg);
      elNets.appendChild(d); svgs[n.id] = d.querySelector(".ld-svgwrap");
    });
    drawNets(); buildRev();
  }
  function drawNets() {
    var edit = !run;
    prog.nets.forEach(function (n) { if (svgs[n.id]) svgs[n.id].innerHTML = drawNet(n, edit); });
  }
  function onSvg(ev) {
    var t = ev.target;
    var g = t.closest ? t.closest(".slot,.slot-out,.brdel") : null;
    if (g) {
      ev.preventDefault();
      if (!canEdit()) return;
      if (g.classList.contains("slot")) { insertAt(+g.getAttribute("data-sid"), +g.getAttribute("data-idx")); return; }
      if (g.classList.contains("slot-out")) { insertOut(+g.getAttribute("data-net")); return; }
      removeBranch(+g.getAttribute("data-par"), +g.getAttribute("data-br")); return;
    }
    var id = t.getAttribute && t.getAttribute("data-id");
    if (id) { selId = +id; armed = null; syncPalette(); buildInsp(); drawNets(); }
  }

  // ---------- Edición ----------
  function nextInst(letter) { var n = 1; while (true) { var nm = letter + n, used = false; eachEl(function (e) { if (e.inst === nm) used = true; }); if (!used) return nm; n++; } }
  function make(k) {
    if (k === "paste") { var c = JSON.parse(JSON.stringify(clip.el, REP)); c.id = nid(); if (c.inst) c.inst = nextInst(c.k === "ctu" || c.k === "ctd" ? "C" : "T"); return c; }
    if (k === "no" || k === "nc" || k === "pos" || k === "neg") return E(k, { a: "%I0.0" });
    if (k === "cmp") return E("cmp", { a: "T1.ET", op: ">=", b: "1000" });
    if (k === "coil" || k === "set" || k === "reset") return E(k, { a: "%Q0.0" });
    if (k === "ton" || k === "tof" || k === "tp") return E(k, { inst: nextInst("T"), pt: 3000 });
    if (k === "ctu") return E("ctu", { inst: nextInst("C"), pv: 5, r: "%I0.1" });
    return E("ctd", { inst: nextInst("C"), pv: 5, r: "%I0.1" });
  }
  function afterEdit(newId) { if (newId) selId = newId; armed = null; syncPalette(); buildInsp(); drawNets(); buildIO(); buildRev(); save(); }
  function insertAt(sid, idx) {
    var s = findSeries(sid); if (!s || !armed || armedIsOut()) return;
    snap();
    var e = make(armed); s.items.splice(idx, 0, e); afterEdit(e.id);
  }
  function insertOut(netId) {
    var n = prog.nets.filter(function (x) { return x.id === netId; })[0]; if (!n || !armed || !armedIsOut()) return;
    snap();
    var e = make(armed); n.outs.push(e); afterEdit(e.id);
  }
  function removeBranch(parId, bi) {
    var r = findPar(parId); if (!r) return;
    snap();
    r.par.br.splice(bi, 1);
    if (r.par.br.length === 1) { var rest = r.par.br[0].items; r.series.items.splice.apply(r.series.items, [r.index, 1].concat(rest)); }
    afterEdit(); 
  }
  function deleteSel() {
    if (!canEdit()) return; var r = findEl(selId); if (!r) return;
    snap();
    if (r.out) r.net.outs.splice(r.index, 1); else r.series.items.splice(r.index, 1);
    selId = null; afterEdit();
  }
  function wrapSel() {
    if (!canEdit()) return; var r = findEl(selId); if (!r || r.out) return;
    snap();
    r.series.items[r.index] = Pa([S([r.el]), S([])]); afterEdit();
  }
  function otherBranch() {
    if (!canEdit()) return; var r = findEl(selId); if (!r || r.out || !r.trail.length) { toast("Este elemento no está dentro de una rama paralela. Usa «Rama paralela»."); return; }
    snap();
    r.trail[r.trail.length - 1].br.push(S([])); afterEdit();
  }

  // ---------- Historial, copiar y pegar ----------
  var undoS = [], redoS = [];
  function REP(k, v) { return (k === "pin" || k === "pout" || k === "prev" || k === "p") ? undefined : v; }
  function ser() { return JSON.stringify(prog, REP); }
  function updHist() {
    if ($("b-undo")) $("b-undo").disabled = !undoS.length;
    if ($("b-redo")) $("b-redo").disabled = !redoS.length;
    updPaste();
  }
  function updPaste() { var b = document.querySelector('#paleta [data-k="paste"]'); if (b) b.disabled = !clip; if ($("b-pastenet")) $("b-pastenet").disabled = !netClip; }
  function snap() {
    var s = ser(); if (undoS.length && undoS[undoS.length - 1] === s) return;
    undoS.push(s); if (undoS.length > 100) undoS.shift(); redoS = []; updHist();
  }
  function restore(s) {
    prog = JSON.parse(s); reindex(); selId = null; armed = null;
    syncPalette(); buildNets(); buildInsp(); buildIO(); buildRev(); save(); updHist();
  }
  function undo() {
    if (!canEdit()) return; var cur = ser();
    while (undoS.length && undoS[undoS.length - 1] === cur) undoS.pop();
    if (!undoS.length) { updHist(); toast("No hay nada que deshacer."); return; }
    redoS.push(cur); restore(undoS.pop());
  }
  function redo() {
    if (!canEdit()) return; var cur = ser();
    while (redoS.length && redoS[redoS.length - 1] === cur) redoS.pop();
    if (!redoS.length) { updHist(); toast("No hay nada que rehacer."); return; }
    undoS.push(cur); restore(redoS.pop());
  }
  function copySel() {
    var r = selId && findEl(selId); if (!r) { toast("Selecciona un elemento para copiarlo."); return; }
    clip = { el: JSON.parse(JSON.stringify(r.el, REP)), out: !!r.out };
    updHist(); toast("Copiado: " + NOMBRES[r.el.k] + ". Pégalo con «Pegar» de la paleta o Ctrl+V.");
  }
  function dupSel() {
    if (!canEdit()) return; var r = selId && findEl(selId); if (!r) return;
    snap();
    var c = JSON.parse(JSON.stringify(r.el, REP)); c.id = nid(); if (c.inst) c.inst = nextInst(c.k === "ctu" || c.k === "ctd" ? "C" : "T");
    if (r.out) r.net.outs.splice(r.index + 1, 0, c); else r.series.items.splice(r.index + 1, 0, c);
    afterEdit(c.id);
  }
  function cloneNet(n) {
    var c = JSON.parse(JSON.stringify(n, REP)), map = {}, taken = {};
    eachEl(function (e) { if (e.inst) taken[e.inst] = 1; });
    c.outs.forEach(function (o) {
      if (o.inst && !map[o.inst]) {
        var letter = o.k === "ctu" || o.k === "ctd" ? "C" : "T", i = 1; while (taken[letter + i]) i++;
        taken[letter + i] = 1; map[o.inst] = letter + i;
      }
    });
    function rn(e) { ["a", "b", "r"].forEach(function (key) { var m = typeof e[key] === "string" && /^([A-Z0-9_]+)\.(Q|ET|CV)$/i.exec(e[key]); if (m && map[m[1].toUpperCase()]) e[key] = map[m[1].toUpperCase()] + "." + m[2]; }); }
    function walk(s) { s.items.forEach(function (i) { if (i.t === "e") rn(i); else i.br.forEach(walk); }); }
    walk(c.logic); c.outs.forEach(function (o) { rn(o); if (o.inst && map[o.inst]) o.inst = map[o.inst]; });
    return c;
  }

  // ---------- Revisión ----------
  function revisar() {
    var L = [], defs = {}, reads = {}, writes = {}, coils = {}, usedI = {};
    prog.nets.forEach(function (n) { n.outs.forEach(function (o) {
      if (o.inst) { if (defs[o.inst]) L.push({ s: "error", m: "La instancia " + o.inst + " está definida más de una vez.", id: o.id }); defs[o.inst] = 1;
        if (!/^[TC]\d+$/.test(o.inst)) L.push({ s: "error", m: "El nombre «" + o.inst + "» no es válido; usa T1, T2… o C1, C2…", id: o.id }); }
    }); });
    function readBitChk(e, a, tag) {
      if (!a) { L.push({ s: "error", m: tag + ": el elemento no tiene dirección.", id: e.id }); return; }
      if (RE_TQ.test(a)) { var nm = a.split(".")[0]; usedI[nm] = 1; if (!defs[nm]) L.push({ s: "error", m: tag + ": lee " + a + " pero no existe el temporizador o contador " + nm + ".", id: e.id }); return; }
      if (!bitOk(a)) { L.push({ s: "error", m: tag + ": la dirección «" + a + "» no es válida.", id: e.id }); return; }
      reads[a] = reads[a] || e.id;
    }
    function opChk(e, v, tag) {
      if (!opOk(String(v).trim())) { L.push({ s: "error", m: tag + ": el operando «" + v + "» no es válido.", id: e.id }); return; }
      var m = /^([TC]\d+)\.(ET|CV)$/.exec(String(v).trim()); if (m) { usedI[m[1]] = 1; if (!defs[m[1]]) L.push({ s: "error", m: tag + ": usa " + v + " pero " + m[1] + " no existe.", id: e.id }); }
    }
    prog.nets.forEach(function (n, ni) {
      var tag = "N" + (ni + 1), conds = 0;
      (function walk(s) { s.items.forEach(function (i) {
        if (i.t === "e") {
          conds++;
          if (i.k === "cmp") { opChk(i, i.a, tag); opChk(i, i.b, tag); } else readBitChk(i, i.a, tag);
        } else i.br.forEach(function (b) { if (!b.items.length) L.push({ s: "aviso", m: tag + ": hay una rama paralela vacía; deja pasar la energía siempre (cortocircuito).", net: n.id }); walk(b); });
      }); })(n.logic);
      n.outs.forEach(function (o) {
        if (o.k === "coil" || o.k === "set" || o.k === "reset") {
          if (!writable(o.a)) L.push({ s: "error", m: tag + ": no se puede escribir en «" + (o.a || "") + "»; usa %Q o %M.", id: o.id });
          else { writes[o.a] = 1; if (o.k === "coil") { if (coils[o.a]) L.push({ s: "aviso", m: tag + ": la bobina " + o.a + " ya se usa en otro segmento; gana la última.", id: o.id }); coils[o.a] = 1; } }
        } else if (o.k === "ctu" || o.k === "ctd") { if (o.r) readBitChk(o, o.r, tag); }
      });
      if (!n.outs.length && conds) L.push({ s: "info", m: tag + ": tiene condiciones pero ninguna salida.", net: n.id });
      if (n.outs.length && !conds) L.push({ s: "info", m: tag + ": no tiene condiciones; sus salidas siempre se ejecutan.", net: n.id });
    });
    Object.keys(reads).forEach(function (a) { if ((RE_Q.test(a) || RE_M.test(a)) && !writes[a]) L.push({ s: "aviso", m: "Se lee " + a + " pero ninguna bobina la escribe; siempre vale 0.", id: reads[a] }); });
    Object.keys(defs).forEach(function (k) { if (!usedI[k]) L.push({ s: "info", m: "La instancia " + k + " nunca se usa en el programa.", id: null }); });
    var ord = { error: 0, aviso: 1, info: 2 }; L.sort(function (a, b) { return ord[a.s] - ord[b.s]; });
    return L;
  }
  var revL = [];
  function buildRev() {
    var box = $("rev"); if (!box) return;
    revL = revisar();
    var ne = revL.filter(function (x) { return x.s === "error"; }).length, nw = revL.filter(function (x) { return x.s === "aviso"; }).length;
    var h = "<h3>Revisión</h3>";
    if (!revL.length) h += "<p class='ld-ok'>Sin problemas detectados.</p>";
    else {
      h += "<p>" + ne + " error" + (ne === 1 ? "" : "es") + ", " + nw + " aviso" + (nw === 1 ? "" : "s") + ".</p><ul class='ld-rev'>";
      revL.forEach(function (x, i) { h += '<li class="' + x.s + '"><button type="button" data-rv="' + i + '"><b>' + (x.s === "error" ? "Error" : x.s === "aviso" ? "Aviso" : "Nota") + "</b> " + esc(x.m) + "</button></li>"; });
      h += "</ul>";
    }
    box.innerHTML = h;
  }
  document.addEventListener("click", function (ev) {
    var b = ev.target.closest && ev.target.closest("[data-rv]"); if (!b) return;
    var x = revL[+b.getAttribute("data-rv")]; if (!x) return;
    if (x.id) { selId = x.id; armed = null; syncPalette(); buildInsp(); drawNets(); var el = document.querySelector('[data-id="' + x.id + '"]'); if (el && el.scrollIntoView) el.scrollIntoView({ block: "center", behavior: "smooth" }); }
    else if (x.net && svgs[x.net]) svgs[x.net].scrollIntoView({ block: "center", behavior: "smooth" });
  });

  // ---------- Paleta ----------
  function syncPalette() {
    document.querySelectorAll("#paleta button").forEach(function (b) { b.classList.toggle("sel", b.getAttribute("data-k") === armed); });
    $("ayuda").textContent = armed ? "Colocando: " + (armed === "paste" ? "copia de " + NOMBRES[clip.el.k] : NOMBRES[armed]) + ". Haz clic en un «+» " + (armedIsOut() ? "de la columna de salidas" : "del peldaño") + " (Esc para cancelar)." : "Elige un elemento y haz clic en un «+» del peldaño.";
  }
  $("paleta").addEventListener("click", function (ev) {
    var k = ev.target.getAttribute && ev.target.getAttribute("data-k"); if (!k) return;
    if (!canEdit()) return;
    if (k === "paste") { if (!clip) { toast("Primero copia un elemento (botón «Copiar» del panel Elemento)."); return; } }
    armed = armed === k ? null : k; syncPalette(); drawNets();
  });
  document.addEventListener("keydown", function (ev) {
    var tag = ev.target.tagName;
    if (tag === "INPUT" || tag === "SELECT" || tag === "TEXTAREA") return;
    var ctl = ev.ctrlKey || ev.metaKey, kk = (ev.key || "").toLowerCase();
    if (ctl && kk === "z" && !ev.shiftKey) { ev.preventDefault(); undo(); return; }
    if (ctl && (kk === "y" || (kk === "z" && ev.shiftKey))) { ev.preventDefault(); redo(); return; }
    if (ctl && kk === "c" && selId) { ev.preventDefault(); copySel(); return; }
    if (ctl && kk === "v") { ev.preventDefault(); if (clip && canEdit()) { armed = "paste"; syncPalette(); drawNets(); } return; }
    if (ctl && kk === "d" && selId) { ev.preventDefault(); dupSel(); return; }
    if (ev.key === "Escape") { armed = null; selId = null; syncPalette(); buildInsp(); drawNets(); }
    else if ((ev.key === "Delete" || ev.key === "Backspace") && selId) { ev.preventDefault(); deleteSel(); }
  });

  // ---------- Inspector ----------
  function addrList() {
    var l = []; for (var i = 0; i < 8; i++) l.push("%I0." + i); for (i = 0; i < 8; i++) l.push("%Q0." + i);
    for (i = 0; i < 16; i++) l.push("%M" + (i >> 3) + "." + (i & 7));
    Object.keys(inst).length || buildRuntimeNames(l);
    return l;
  }
  function buildRuntimeNames(l) { eachEl(function (e) { if (e.inst) { l.push(e.inst + ".Q"); l.push(e.inst + ".ET"); l.push(e.inst + ".CV"); } }); }
  function dl() { var l = addrList(), seen = {}, h = ""; l.forEach(function (a) { if (!seen[a]) { seen[a] = 1; h += '<option value="' + a + '">'; } }); $("dl-addr").innerHTML = h; }
  function fld(label, key, val, el, opts) {
    return '<label>' + label + '<input type="text" list="' + (opts && opts.list || "dl-addr") + '" data-f="' + key + '" value="' + esc(val) + '"' + (run ? " disabled" : "") + "></label>";
  }
  function buildInsp() {
    var box = $("insp"), r = selId && findEl(selId);
    dl();
    if (!r) { box.innerHTML = "<h3>Elemento</h3><p>Selecciona un elemento del programa para editar sus datos, o elige uno de la paleta para agregarlo.</p>"; return; }
    var e = r.el, h = "<h3>" + NOMBRES[e.k] + "</h3>";
    if (e.k === "cmp") {
      h += fld("Operando A (valor, T1.ET o C1.CV)", "a", e.a) + '<label>Operador<select data-f="op"' + (run ? " disabled" : "") + ">" + [">=", "<=", ">", "<", "==", "<>"].map(function (o) { return "<option" + (o === e.op ? " selected" : "") + ">" + esc(o) + "</option>"; }).join("") + "</select></label>" + fld("Operando B", "b", e.b);
      h += "<p>Los tiempos se comparan en milisegundos.</p>";
    } else if (e.k === "ton" || e.k === "tof" || e.k === "tp") {
      h += fld("Nombre de la instancia", "inst", e.inst, null, { list: "" }) + '<label>Tiempo PT (segundos)<input type="number" min="0" step="0.1" data-f="ptS" value="' + (e.pt / 1000) + '"' + (run ? " disabled" : "") + "></label>";
      h += "<p>Sus bits se leen como <b>" + esc(e.inst) + ".Q</b>, y el tiempo transcurrido como <b>" + esc(e.inst) + ".ET</b>.</p>";
    } else if (e.k === "ctu" || e.k === "ctd") {
      h += fld("Nombre de la instancia", "inst", e.inst, null, { list: "" }) + '<label>Valor preestablecido PV<input type="number" min="1" step="1" data-f="pv" value="' + e.pv + '"' + (run ? " disabled" : "") + "></label>" + fld(e.k === "ctu" ? "Bit de reinicio (R)" : "Bit de carga (LD)", "r", e.r);
      h += "<p>Lee el estado como <b>" + esc(e.inst) + ".Q</b> y la cuenta como <b>" + esc(e.inst) + ".CV</b>.</p>";
    } else h += fld("Dirección", "a", e.a) + "<p>" + (RE_Q.test(e.a) ? "Salida del PLC." : RE_I.test(e.a) ? "Entrada del PLC." : RE_M.test(e.a) ? "Marca de memoria." : /\.Q$/.test(e.a) ? "Bit de un temporizador o contador." : "Dirección no válida. Usa por ejemplo %I0.0, %Q0.1 o %M0.0.") + "</p>";
    h += '<div class="ld-acciones"><button type="button" data-a="del"' + (run ? " disabled" : "") + '>Eliminar</button><button type="button" data-a="copy">Copiar</button><button type="button" data-a="dup"' + (run ? " disabled" : "") + ">Duplicar</button>";
    if (!r.out) h += '<button type="button" data-a="wrap"' + (run ? " disabled" : "") + '>Rama paralela</button><button type="button" data-a="otra"' + (run ? " disabled" : "") + ">Otra rama aquí</button>";
    h += "</div>";
    box.innerHTML = h;
  }
  $("insp").addEventListener("change", function (ev) {
    var f = ev.target.getAttribute && ev.target.getAttribute("data-f"); if (!f || !selId) return;
    if (run) return;
    var r = findEl(selId); if (!r) return; snap(); var e = r.el, v = ev.target.value.trim();
    if (f === "a" || f === "r" || f === "b") v = v.toUpperCase();
    if (f === "ptS") e.pt = Math.max(0, Math.round((+v || 0) * 1000));
    else if (f === "pv") e.pv = Math.max(1, Math.round(+v || 1));
    else if (f === "inst") {
      v = v.replace(/[^A-Za-z0-9_]/g, "").toUpperCase(); if (!v) v = e.inst;
      var old = e.inst; e.inst = v;
      eachEl(function (x) { ["a", "b", "r"].forEach(function (key) { if (typeof x[key] === "string") x[key] = x[key].replace(new RegExp("^" + old + "\\.", "i"), v + "."); }); });
    } else e[f] = v;
    buildInsp(); drawNets(); buildIO(); buildRev(); save();
  });
  $("insp").addEventListener("click", function (ev) {
    var a = ev.target.getAttribute && ev.target.getAttribute("data-a");
    if (a === "del") deleteSel(); else if (a === "wrap") wrapSel(); else if (a === "otra") otherBranch(); else if (a === "copy") copySel(); else if (a === "dup") dupSel();
  });

  // ---------- Entradas, salidas y monitor ----------
  function usedM() {
    var s = {}; eachEl(function (e) { ["a", "r"].forEach(function (k) { if (e[k] && RE_M.test(e[k])) s[e[k]] = 1; }); });
    Object.keys(prog.tags).forEach(function (k) { if (RE_M.test(k)) s[k] = 1; });
    return Object.keys(s).sort();
  }
  function buildIO() {
    var h = '<div class="ld-io"><div><h4>Entradas <small style="text-transform:none;letter-spacing:0">(P = pulsador)</small></h4>', i, a;
    for (i = 0; i < 8; i++) {
      a = "%I0." + i;
      h += '<div class="ld-fila ld-fin"><button type="button" class="ld-in" data-in="' + a + '">' + a + '</button><input type="text" data-tag="' + a + '" value="' + esc(prog.tags[a] || "") + '" placeholder="nombre"><label class="ld-p" title="Pulsador: se suelta al dejar de presionar"><input type="checkbox" data-mode="' + a + '"' + (prog.modes[a] === "push" ? " checked" : "") + '>P</label></div>';
    }
    h += '</div><div><h4>Salidas</h4>';
    for (i = 0; i < 8; i++) { a = "%Q0." + i; h += '<div class="ld-fila"><span><span class="ld-led" data-led="' + a + '"></span><small>' + a + '</small></span><input type="text" data-tag="' + a + '" value="' + esc(prog.tags[a] || "") + '" placeholder="nombre"></div>'; }
    var ms = usedM();
    if (ms.length) { h += "<h4 style='margin-top:.6rem'>Marcas</h4>"; ms.forEach(function (m) { h += '<div class="ld-fila"><span><span class="ld-led" data-led="' + m + '"></span><small>' + m + '</small></span><input type="text" data-tag="' + m + '" value="' + esc(prog.tags[m] || "") + '" placeholder="nombre"></div>'; }); }
    h += "</div></div>";
    $("io").innerHTML = h; refreshIO();
  }
  function refreshIO() {
    document.querySelectorAll("[data-in]").forEach(function (b) { b.classList.toggle("on", !!inState[b.getAttribute("data-in")]); });
    document.querySelectorAll("[data-led]").forEach(function (l) { l.classList.toggle("on", run && !!mem[l.getAttribute("data-led")]); });
  }
  $("io").addEventListener("pointerdown", function (ev) {
    var a = ev.target.getAttribute && ev.target.getAttribute("data-in"); if (!a) return;
    if (prog.modes[a] === "push") { inState[a] = true; try { ev.target.setPointerCapture(ev.pointerId); } catch (e) {} } else inState[a] = !inState[a];
    refreshIO();
  });
  function soltarIn(ev) { var a = ev.target.getAttribute && ev.target.getAttribute("data-in"); if (a && prog.modes[a] === "push") { inState[a] = false; refreshIO(); } }
  $("io").addEventListener("pointerup", soltarIn); $("io").addEventListener("pointercancel", soltarIn);
  $("io").addEventListener("focusin", function (ev) { if (ev.target.getAttribute && ev.target.getAttribute("data-tag")) snap(); });
  $("io").addEventListener("input", function (ev) {
    var t = ev.target.getAttribute && ev.target.getAttribute("data-tag"); if (!t) return;
    var v = ev.target.value.trim(); if (v) prog.tags[t] = v; else delete prog.tags[t]; drawNets(); save();
  });
  $("io").addEventListener("change", function (ev) {
    var m = ev.target.getAttribute && ev.target.getAttribute("data-mode"); if (!m) return;
    snap(); prog.modes[m] = ev.target.checked ? "push" : "latch"; inState[m] = false; refreshIO(); save();
  });
  function refreshMon() {
    var h = "", names = Object.keys(inst);
    if (names.length) {
      h += "<table><tr><th>Bloque</th><th>Q</th><th>Valor</th></tr>";
      names.forEach(function (k) { var t = inst[k], timer = t.k === "ton" || t.k === "tof" || t.k === "tp"; h += "<tr><td>" + esc(k) + " (" + t.k.toUpperCase() + ")</td><td>" + (t.q ? "1" : "0") + "</td><td>" + (timer ? "ET " + fmt(t.et) : "CV " + t.cv) + "</td></tr>"; });
      h += "</table>";
    } else h += "<p>Sin temporizadores ni contadores en ejecución.</p>";
    h += "<p style='margin-top:.5rem'>Ciclos ejecutados: <b>" + scans + "</b> (" + SCAN_MS + " ms por ciclo)</p>";
    $("mon").className = "ld-mon"; $("mon").innerHTML = h;
  }

  // ---------- Control ----------
  function setEstado() {
    var e = $("estado"); e.className = "ld-estado" + (run ? (paused ? " pausa" : " run") : "");
    e.textContent = run ? (paused ? "PAUSA" : "RUN") : "STOP";
    $("b-run").disabled = run && !paused; $("b-stop").disabled = !run;
    $("b-pausa").textContent = paused ? "Continuar" : "Pausa";
  }
  function doRun() { if (!run) { var er = revisar().filter(function (x) { return x.s === "error"; }).length; if (er) toast("Atención: la revisión encontró " + er + " error" + (er === 1 ? "" : "es") + "."); buildRuntime(); run = true; armed = null; syncPalette(); buildInsp(); } paused = false; setEstado(); drawNets(); }
  function doStop() { run = false; paused = false; mem = {}; resetFlow(); setEstado(); buildInsp(); drawNets(); refreshIO(); refreshMon(); }
  $("b-undo").addEventListener("click", undo);
  $("b-redo").addEventListener("click", redo);
  $("b-run").addEventListener("click", doRun);
  $("b-stop").addEventListener("click", doStop);
  $("b-pausa").addEventListener("click", function () { if (!run) { toast("Primero pon el PLC en RUN."); return; } paused = !paused; setEstado(); });
  $("b-paso").addEventListener("click", function () { if (!run) { buildRuntime(); run = true; armed = null; syncPalette(); buildInsp(); } paused = true; scan(); setEstado(); drawNets(); refreshIO(); refreshMon(); });
  $("vel").addEventListener("change", function () { speed = +this.value; });
  $("b-addnet").addEventListener("click", function () { if (!canEdit()) return; snap(); prog.nets.push(NET("", [], [])); buildNets(); save(); });
  $("b-pastenet").addEventListener("click", function () {
    if (!netClip) { toast("Primero copia un segmento con su botón «Copiar»."); return; }
    if (!canEdit()) return; snap();
    prog.nets.push(cloneNet(JSON.parse(netClip))); reindex(); selId = null; buildNets(); buildInsp(); buildIO(); buildRev(); save();
  });

  function load(obj) {
    prog = { nets: obj.nets || [], tags: obj.tags || {}, modes: obj.modes || {} };
    reindex(); inState = {}; selId = null; armed = null; run = false; paused = false; mem = {}; inst = {}; scans = 0;
    resetFlow(); syncPalette(); setEstado(); buildNets(); buildInsp(); buildIO(); refreshMon(); buildRev(); updHist();
  }
  var sel = $("ejemplo");
  sel.innerHTML = '<option value="">Elegir ejemplo…</option>' + Object.keys(EJEMPLOS).map(function (k) { return '<option value="' + k + '">' + esc(EJEMPLOS[k].nombre) + "</option>"; }).join("");
  sel.addEventListener("change", function () {
    var k = this.value; this.value = ""; if (!k) return;
    if (run) doStop();
    if (prog.nets.length && !confirm("Se reemplazará el programa actual. ¿Continuar?")) return;
    snap(); load(EJEMPLOS[k].build()); save();
  });
  $("b-nuevo").addEventListener("click", function () {
    if (run) doStop();
    if (prog.nets.length && !confirm("¿Borrar el programa actual y empezar uno nuevo?")) return;
    snap(); load({ nets: [NET("", [], [])], tags: {}, modes: {} }); save();
  });
  $("b-exp").addEventListener("click", function () {
    var blob = new Blob([JSON.stringify(prog, REP, 2)], { type: "application/json" });
    var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "programa-ladder.json"; a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
  });
  $("b-imp").addEventListener("click", function () { $("f-imp").click(); });
  $("f-imp").addEventListener("change", function () {
    var f = this.files[0]; if (!f) return; var rd = new FileReader();
    rd.onload = function () { try { var o = JSON.parse(rd.result); if (!o || !Array.isArray(o.nets)) throw 0; if (run) doStop(); snap(); load(o); save(); toast("Programa importado."); } catch (e) { toast("El archivo no es un programa válido."); } };
    rd.readAsText(f); this.value = "";
  });

  // ---------- Bucle ----------
  var ultimo = 0, tDib = 0, tMon = 0;
  function bucle(ts) {
    if (!ultimo) ultimo = ts;
    var dt = Math.min(100, ts - ultimo); ultimo = ts;
    if (run && !paused) { acc += dt * speed; var n = Math.min(200, Math.floor(acc / SCAN_MS)); acc -= n * SCAN_MS; if (acc > 500) acc = 0; for (var i = 0; i < n; i++) scan(); }
    if (ts - tDib > 60) { tDib = ts; if (run) drawNets(); refreshIO(); }
    if (ts - tMon > 150) { tMon = ts; if (run) refreshMon(); }
    requestAnimationFrame(bucle);
  }

  // ---------- Inicio ----------
  var inicial = null;
  try { inicial = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
  load(inicial && Array.isArray(inicial.nets) ? inicial : EJEMPLOS.arranque.build());
  requestAnimationFrame(bucle);
  window.__ld = {
    get prog() { return prog; }, load: load, EJ: EJEMPLOS, run: doRun, stop: doStop,
    set: function (a, v) { inState[a] = !!v; }, scan: function (n) { for (var i = 0; i < (n || 1); i++) scan(); },
    mem: function () { return mem; }, inst: function () { return inst; }, arm: function (k) { armed = k; }, draw: drawNets,
    insertAt: insertAt, insertOut: insertOut, findEl: findEl,
    undo: undo, redo: redo, snap: snap, copySel: copySel, dupSel: dupSel, cloneNet: cloneNet, revisar: revisar, sel: function (id) { selId = id; buildInsp(); },
    get clip() { return clip; }, set clip(v) { clip = v; updHist(); }, stacks: function () { return [undoS.length, redoS.length]; }
  };
})();
