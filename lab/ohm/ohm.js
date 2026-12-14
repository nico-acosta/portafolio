/* Ley de Ohm y divisor de tensión con corriente animada. Los cálculos no tocan el DOM (se prueban con Node). */
(function (raiz) {
  "use strict";

  /* Valor con prefijo de ingeniería: 0,0255 A -> "25,5 mA" */
  function eng(x, u) {
    if (!isFinite(x)) return "—";
    if (x === 0) return "0 " + u;
    var pre = ["p", "n", "µ", "m", "", "k", "M", "G"], e = Math.floor(Math.log10(Math.abs(x)) / 3);
    e = Math.max(-4, Math.min(3, e));
    var v = Number((x / Math.pow(10, 3 * e)).toPrecision(3));
    if (Math.abs(v) >= 1000 && e < 3) { e++; v = Number((x / Math.pow(10, 3 * e)).toPrecision(3)); }
    return v.toLocaleString("es-CL", { maximumFractionDigits: 2 }) + " " + pre[e + 4] + u;
  }
  /* Texto de resistencia para la caja: 4700 -> "4,7k" */
  function textoR(R) { return eng(R, "").replace(/\s/g, ""); }
  /* "4k7", "2,2M", "470", "0r47", "10 kΩ" -> ohmios (NaN si no se entiende) */
  function leeR(t) {
    t = String(t).trim().toLowerCase().replace(/ω|ohm(ios?)?/g, "").replace(/\s+/g, "").replace(",", ".");
    var d = /^(\d+(?:\.\d+)?)(k|meg|m|r)?$/.exec(t);
    if (d) { var n = Number(d[1]); return d[2] === "k" ? n * 1e3 : (d[2] === "m" || d[2] === "meg") ? n * 1e6 : n; }
    var c = /^(\d+)(k|m|r)(\d+)$/.exec(t);
    if (c) { var v = Number(c[1] + "." + c[3]); return c[2] === "k" ? v * 1e3 : c[2] === "m" ? v * 1e6 : v; }
    return NaN;
  }

  function ohm(V, R, Pmax) { var I = V / R, P = V * I; return { I: I, P: P, uso: P / Pmax }; }
  function divisor(Vin, R1, R2, RL) {
    var carga = RL > 0, Rp = carga ? R2 * RL / (R2 + RL) : R2;
    var I = Vin / (R1 + Rp), Vout = I * Rp, I2 = Vout / R2, IL = carga ? Vout / RL : 0;
    return { I: I, Vout: Vout, V1: Vin - Vout, I2: I2, IL: IL, P1: I * I * R1, P2: Vout * Vout / R2, PL: carga ? Vout * Vout / RL : 0,
             Pfuente: Vin * I, Vabierto: Vin * R2 / (R1 + R2), Rsal: R1 * R2 / (R1 + R2), caida: Vin * R2 / (R1 + R2) - Vout };
  }
  var Calc = { eng: eng, leeR: leeR, textoR: textoR, ohm: ohm, divisor: divisor };
  if (typeof module !== "undefined" && module.exports) { module.exports = Calc; return; }

  /* ============================ Interfaz ============================ */
  var $ = function (id) { return document.getElementById(id); };
  var reducido = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var col = {};
  function colores() {
    var s = getComputedStyle(document.documentElement);
    ["--fondo", "--panel", "--tinta", "--suave", "--linea", "--acero", "--senal"].forEach(function (n) { col[n] = s.getPropertyValue(n).trim(); });
  }
  colores();
  if (window.matchMedia) matchMedia("(prefers-color-scheme: dark)").addEventListener("change", colores);

  function prep(cv, LW, LH) {
    var r = cv.getBoundingClientRect(); if (r.width < 2) return null;
    var dpr = Math.min(window.devicePixelRatio || 1, 2), w = Math.round(r.width * dpr), h = Math.round(w * LH / LW);
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    var c = cv.getContext("2d"); c.setTransform(w / LW, 0, 0, h / LH, 0, 0); return c;
  }
  function camino(pts) {
    var L = [0];
    for (var i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    return { p: pts, L: L, T: L[L.length - 1] };
  }
  function en(cm, s) {
    s = ((s % cm.T) + cm.T) % cm.T;
    for (var i = 1; i < cm.p.length; i++) if (s <= cm.L[i]) {
      var t = (s - cm.L[i - 1]) / ((cm.L[i] - cm.L[i - 1]) || 1);
      return [cm.p[i - 1][0] + (cm.p[i][0] - cm.p[i - 1][0]) * t, cm.p[i - 1][1] + (cm.p[i][1] - cm.p[i - 1][1]) * t];
    }
    return cm.p[cm.p.length - 1];
  }
  function vel(I) { return I > 0 ? Math.min(180, 18 + 30 * Math.log10(1 + I / 1e-4)) : 0; }
  var fases = {};
  function puntos(c, id, cm, I, dt) {
    fases[id] = ((fases[id] || 0) + vel(I) * dt) % 24;
    c.fillStyle = col["--senal"];
    for (var s = fases[id]; s < cm.T; s += 24) { var q = en(cm, s); c.beginPath(); c.arc(q[0], q[1], 3.2, 0, 7); c.fill(); }
  }
  function cable(c, pts) {
    c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (var i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
    c.strokeStyle = col["--tinta"]; c.lineWidth = 2.4; c.lineJoin = "round"; c.stroke();
  }
  /* Resistencia en zigzag entre (x1,y1) y (x2,y2) con terminales cortos */
  function resistor(c, x1, y1, x2, y2, calor) {
    var L = Math.hypot(x2 - x1, y2 - y1), a = Math.atan2(y2 - y1, x2 - x1), lead = 12, z = 7;
    c.save(); c.translate(x1, y1); c.rotate(a);
    if (calor > 0.35) {
      var g = c.createRadialGradient(L / 2, 0, 4, L / 2, 0, 46); var al = Math.min(0.85, Math.max(0, calor - 0.35) * 1.1);
      g.addColorStop(0, "rgba(255,70,40," + al + ")"); g.addColorStop(1, "rgba(255,70,40,0)");
      c.fillStyle = g; c.fillRect(-10, -50, L + 20, 100);
    }
    c.beginPath(); c.moveTo(0, 0); c.lineTo(lead, 0);
    var n = 6, w = (L - 2 * lead) / n; for (var i = 0; i < n; i++) c.lineTo(lead + w * (i + 0.5), (i % 2 ? z : -z));
    c.lineTo(L - lead, 0); c.lineTo(L, 0);
    c.strokeStyle = calor > 1 ? "#ff5a3c" : col["--acero"]; c.lineWidth = 3.2; c.lineJoin = "round"; c.stroke();
    c.restore();
  }
  function bateria(c, x, y1, y2, V) {
    var ym = (y1 + y2) / 2;
    c.fillStyle = col["--panel"]; c.fillRect(x - 24, y1 + 4, 48, y2 - y1 - 8);
    c.strokeStyle = col["--tinta"]; c.lineWidth = 2.4;
    c.beginPath(); c.moveTo(x, y1); c.lineTo(x, ym - 9); c.moveTo(x, ym + 9); c.lineTo(x, y2); c.stroke();
    c.lineWidth = 3;
    c.beginPath(); c.moveTo(x - 18, ym - 9); c.lineTo(x + 18, ym - 9); c.stroke();
    c.beginPath(); c.lineWidth = 5; c.moveTo(x - 9, ym + 9); c.lineTo(x + 9, ym + 9); c.stroke();
    c.fillStyle = col["--tinta"]; c.font = "700 13px 'IBM Plex Sans', sans-serif"; c.textAlign = "left";
    c.fillText("+", x + 22, ym - 8); c.fillText("−", x + 22, ym + 16);
    c.textAlign = "right"; c.font = "500 15px 'IBM Plex Sans', sans-serif"; c.fillText(eng(V, "V"), x - 24, ym + 5);
  }
  function texto(c, t, x, y, al, tam, col2, peso) {
    c.font = (peso || 400) + " " + (tam || 14) + "px 'IBM Plex Sans', sans-serif"; c.textAlign = al || "left"; c.fillStyle = col2 || col["--tinta"]; c.fillText(t, x, y);
  }

  /* ----- Estado ----- */
  var E = { ohm: { V: 9, R: 470, Pmax: 0.25 }, div: { Vin: 12, R1: 1000, R2: 1000, RL: 1000, carga: false } };
  var cmOhm = camino([[80, 100], [80, 50], [400, 50], [400, 250], [80, 250], [80, 200], [80, 100]]);
  var cmD = {
    A: camino([[70, 135], [70, 36], [230, 36], [230, 160]]),
    B1: camino([[230, 160], [230, 290]]),
    C: camino([[230, 160], [330, 160], [330, 290], [230, 290]]),
    B2: camino([[230, 290], [70, 290], [70, 135]])
  };

  /* ----- Dibujo: Ley de Ohm ----- */
  function dibujaOhm(dt) {
    var c = prep($("c-ohm"), 480, 300); if (!c) return;
    var s = E.ohm, r = ohm(s.V, s.R, s.Pmax);
    c.clearRect(0, 0, 480, 300);
    cable(c, [[80, 100], [80, 50], [400, 50], [400, 90]]); cable(c, [[400, 210], [400, 250], [80, 250], [80, 200]]);
    puntos(c, "o", cmOhm, r.I, dt);
    bateria(c, 80, 100, 200, s.V);
    resistor(c, 400, 90, 400, 210, r.uso);
    texto(c, eng(s.R, "Ω"), 388, 155, "right", 16, null, 500);
    texto(c, "I = " + eng(r.I, "A"), 240, 38, "center", 15, col["--senal"], 500);
    c.fillStyle = col["--suave"]; c.beginPath(); c.moveTo(300, 31); c.lineTo(312, 36); c.lineTo(300, 41); c.closePath();
    c.fillStyle = col["--senal"]; c.fill();
    texto(c, "P = " + eng(r.P, "W"), 388, 182, "right", 13, r.uso > 1 ? "#ff5a3c" : col["--suave"], r.uso > 1 ? 700 : 400);
  }
  function dibujaGraf() {
    var c = prep($("c-graf"), 480, 190); if (!c) return;
    var s = E.ohm, r = ohm(s.V, s.R, s.Pmax), x0 = 58, y0 = 10, w = 408, h = 144;
    var lx0 = Math.log10(0.1), lx1 = Math.log10(30), ly0 = -6, ly1 = 1;
    var X = function (v) { return x0 + (Math.log10(v) - lx0) / (lx1 - lx0) * w; }, Y = function (i) { return y0 + h - (Math.log10(i) - ly0) / (ly1 - ly0) * h; };
    c.clearRect(0, 0, 480, 190);
    c.font = "12px 'IBM Plex Sans', sans-serif"; c.fillStyle = col["--suave"]; c.strokeStyle = col["--linea"]; c.lineWidth = 1;
    for (var e = -6; e <= 1; e++) { var y = Y(Math.pow(10, e)); c.beginPath(); c.moveTo(x0, y); c.lineTo(x0 + w, y); c.stroke(); c.textAlign = "right"; c.fillText(eng(Math.pow(10, e), "A"), x0 - 6, y + 4); }
    [0.1, 1, 10].forEach(function (v) { var x = X(v); c.beginPath(); c.moveTo(x, y0); c.lineTo(x, y0 + h); c.stroke(); c.textAlign = "center"; c.fillText(eng(v, "V"), x, y0 + h + 16); });
    c.save(); c.beginPath(); c.rect(x0, y0, w, h); c.clip();
    var N = 60, i, v;
    /* zona de sobrecarga: sobre la curva de potencia máxima */
    c.beginPath(); c.moveTo(X(0.1), Y(s.Pmax / 0.1));
    for (i = 0; i <= N; i++) { v = Math.pow(10, lx0 + (lx1 - lx0) * i / N); c.lineTo(X(v), Y(s.Pmax / v)); }
    c.lineTo(x0 + w, y0 - 5); c.lineTo(x0, y0 - 5); c.closePath(); c.fillStyle = "rgba(211,58,44,.12)"; c.fill();
    c.beginPath(); for (i = 0; i <= N; i++) { v = Math.pow(10, lx0 + (lx1 - lx0) * i / N); i ? c.lineTo(X(v), Y(s.Pmax / v)) : c.moveTo(X(v), Y(s.Pmax / v)); }
    c.setLineDash([6, 4]); c.strokeStyle = "#d33a2c"; c.lineWidth = 2; c.stroke(); c.setLineDash([]);
    [1, 10, 100, 1e3, 1e4, 1e5, 1e6].forEach(function (R) {
      c.beginPath(); c.moveTo(X(0.1), Y(0.1 / R)); c.lineTo(X(30), Y(30 / R)); c.strokeStyle = col["--linea"]; c.lineWidth = 1.5; c.stroke();
      c.fillStyle = col["--suave"]; c.textAlign = "left"; c.font = "11px 'IBM Plex Sans', sans-serif";
      if (30 / R >= 1e-6 * 1.6 && 30 / R <= 10) c.fillText(eng(R, "Ω"), X(30) - 34, Y(30 / R) - 3);
    });
    c.beginPath(); c.moveTo(X(0.1), Y(0.1 / s.R)); c.lineTo(X(30), Y(30 / s.R)); c.strokeStyle = col["--acero"]; c.lineWidth = 3; c.stroke();
    c.restore();
    var px = X(s.V), py = Math.max(y0, Math.min(y0 + h, Y(r.I)));
    c.beginPath(); c.arc(px, py, 6.5, 0, 7); c.fillStyle = r.uso > 1 ? "#ff5a3c" : col["--senal"]; c.fill(); c.strokeStyle = col["--panel"]; c.lineWidth = 2; c.stroke();
  }

  /* ----- Dibujo: Divisor ----- */
  function dibujaDiv(dt) {
    var c = prep($("c-div"), 480, 330); if (!c) return;
    var s = E.div, r = divisor(s.Vin, s.R1, s.R2, s.carga ? s.RL : 0);
    c.clearRect(0, 0, 480, 330);
    cable(c, [[70, 135], [70, 36], [230, 36], [230, 60]]); cable(c, [[230, 140], [230, 180]]); cable(c, [[230, 260], [230, 290], [70, 290], [70, 190]]);
    if (s.carga) { cable(c, [[230, 160], [330, 160], [330, 190]]); cable(c, [[330, 270], [330, 290], [230, 290]]); }
    puntos(c, "A", cmD.A, r.I, dt); puntos(c, "B1", cmD.B1, r.I2, dt); puntos(c, "B2", cmD.B2, r.I, dt);
    if (s.carga) puntos(c, "C", cmD.C, r.IL, dt);
    bateria(c, 70, 90, 190, s.Vin);
    resistor(c, 230, 60, 230, 140, 0); resistor(c, 230, 180, 230, 260, 0);
    if (s.carga) resistor(c, 330, 190, 330, 270, 0);
    c.beginPath(); c.arc(230, 160, 4.5, 0, 7); c.fillStyle = col["--tinta"]; c.fill();
    texto(c, "R1  " + eng(s.R1, "Ω"), 246, 105, "left", 14, null, 500);
    texto(c, "R2  " + eng(s.R2, "Ω"), 246, 225, "left", 14, null, 500);
    if (s.carga) texto(c, "RL  " + eng(s.RL, "Ω"), 342, 235, "left", 14, null, 500);
    texto(c, "Vout", 214, 150, "right", 12, col["--suave"]); texto(c, eng(r.Vout, "V"), 214, 168, "right", 15, col["--senal"], 700);
    /* barras de tensión */
    var bx = [392, 424, 456], vals = [s.Vin, r.V1, r.Vout], et = ["Vin", "R1", "R2"], base = 262, alto = 190;
    c.strokeStyle = col["--linea"]; c.lineWidth = 1; c.beginPath(); c.moveTo(380, base); c.lineTo(476, base); c.stroke();
    for (var i = 0; i < 3; i++) {
      var hh = Math.max(1, vals[i] / 24 * alto);
      c.fillStyle = i === 0 ? col["--tinta"] : i === 1 ? col["--acero"] : col["--senal"]; c.fillRect(bx[i] - 10, base - hh, 20, hh);
      texto(c, et[i], bx[i], base + 16, "center", 12, col["--suave"]);
      texto(c, Number(vals[i].toPrecision(3)).toLocaleString("es-CL"), bx[i], base - hh - 5, "center", 11, null, 500);
    }
  }

  /* ----- Datos y textos ----- */
  function card(et, v, mal) { return '<div class="' + (mal ? "mal" : "") + '"><span>' + et + "</span><b>" + v + "</b></div>"; }
  function datosOhm() {
    var s = E.ohm, r = ohm(s.V, s.R, s.Pmax), mal = r.uso > 1;
    $("o-v").textContent = eng(s.V, "V");
    $("m-ohm").innerHTML = card("Corriente", eng(r.I, "A")) + card("Potencia", eng(r.P, "W"), mal) + card("Uso de la potencia máxima", Number((r.uso * 100).toPrecision(3)).toLocaleString("es-CL") + " %", mal) + card("Conductancia", eng(1 / s.R, "S"));
    $("fo-ohm").innerHTML = "I = V / R = " + eng(s.V, "V") + " / " + eng(s.R, "Ω") + " = <b>" + eng(r.I, "A") + "</b><br>P = V · I = " + eng(s.V, "V") + " · " + eng(r.I, "A") + " = <b>" + eng(r.P, "W") + "</b>";
    var a = $("a-ohm");
    a.className = "oh-aviso" + (mal ? " mal" : "");
    a.textContent = mal ? "La resistencia disipa " + Number(r.uso.toPrecision(2)).toLocaleString("es-CL") + " veces lo que aguanta: se calentaría hasta quemarse." : r.uso > 0.8 ? "Cerca del límite de potencia: conviene una resistencia de más vatios." : "";
  }
  function datosDiv() {
    var s = E.div, r = divisor(s.Vin, s.R1, s.R2, s.carga ? s.RL : 0);
    $("o-vin").textContent = eng(s.Vin, "V");
    var h = card("Vout", eng(r.Vout, "V")) + card("Relación Vout / Vin", Number((r.Vout / s.Vin * 100).toPrecision(3)).toLocaleString("es-CL") + " %");
    if (s.carga) h += card("Vout sin carga", eng(r.Vabierto, "V")) + card("Caída por la carga", eng(r.caida, "V"), r.caida / r.Vabierto > 0.1);
    h += card("Corriente de la fuente", eng(r.I, "A")) + card("Potencia de la fuente", eng(r.Pfuente, "W")) + card("Pot. en R1", eng(r.P1, "W")) + card("Pot. en R2", eng(r.P2, "W")) + card("Resistencia de salida", eng(r.Rsal, "Ω"));
    if (s.carga) h += card("Pot. en la carga", eng(r.PL, "W"));
    $("m-div").innerHTML = h;
    $("fo-div").innerHTML = "Vout = Vin · R2 / (R1 + R2) = " + eng(s.Vin, "V") + " · " + eng(s.R2, "Ω") + " / (" + eng(s.R1, "Ω") + " + " + eng(s.R2, "Ω") + ") = <b>" + eng(r.Vabierto, "V") + "</b> sin carga" +
      (s.carga ? "<br>Con RL en paralelo con R2 (" + eng(s.R2 * s.RL / (s.R2 + s.RL), "Ω") + "): Vout = <b>" + eng(r.Vout, "V") + "</b>" : "");
    var a = $("a-div"), fuerte = s.carga && r.caida / r.Vabierto > 0.1;
    a.className = "oh-aviso" + (fuerte ? " mal" : "");
    a.textContent = fuerte ? "La carga hunde la salida " + Number((r.caida / r.Vabierto * 100).toPrecision(2)).toLocaleString("es-CL") + " %. Usa una RL mucho mayor que R2 o resistencias más pequeñas." : "";
  }

  /* ----- Controles ----- */
  function rDesdeSlider(v) { return Number(Math.pow(10, v / 100).toPrecision(3)); }
  function ligaR(idS, idT, get, set) {
    var sl = $(idS), tx = $(idT);
    function aplica(R) { R = Math.max(1, Math.min(1e6, R)); set(R); tx.value = textoR(R); sl.value = String(Math.round(Math.log10(R) * 100)); tx.setAttribute("aria-invalid", "false"); datos(); }
    sl.addEventListener("input", function () { aplica(rDesdeSlider(+sl.value)); });
    tx.addEventListener("change", function () { var R = leeR(tx.value); if (!isFinite(R) || R <= 0) { tx.setAttribute("aria-invalid", "true"); return; } aplica(R); });
    tx.addEventListener("keydown", function (e) { if (e.key === "Enter") tx.dispatchEvent(new Event("change")); });
    aplica(leeR(tx.value));
  }
  var actual = "ohm";
  function datos() { if (actual === "ohm") datosOhm(); else datosDiv(); }
  $("v").addEventListener("input", function () { E.ohm.V = +$("v").value; datosOhm(); });
  $("pmax").addEventListener("change", function () { E.ohm.Pmax = +$("pmax").value; datosOhm(); });
  $("vin").addEventListener("input", function () { E.div.Vin = +$("vin").value; datosDiv(); });
  $("cg").addEventListener("change", function () { E.div.carga = $("cg").checked; $("l-rl").hidden = !E.div.carga; datosDiv(); });
  ligaR("rs", "r", null, function (R) { E.ohm.R = R; });
  ligaR("r1s", "r1", null, function (R) { E.div.R1 = R; });
  ligaR("r2s", "r2", null, function (R) { E.div.R2 = R; });
  ligaR("rls", "rl", null, function (R) { E.div.RL = R; });
  function fijaR(idT, R) { $(idT).value = textoR(R); $(idT).dispatchEvent(new Event("change")); }
  document.querySelector("[data-ej=led]").addEventListener("click", function () { $("v").value = 5; E.ohm.V = 5; fijaR("r", 220); });
  document.querySelector("[data-ej=quema]").addEventListener("click", function () { $("v").value = 24; E.ohm.V = 24; fijaR("r", 47); });
  document.querySelector("[data-ej=mitad]").addEventListener("click", function () { $("vin").value = 12; E.div.Vin = 12; $("cg").checked = false; E.div.carga = false; $("l-rl").hidden = true; fijaR("r1", 1000); fijaR("r2", 1000); });
  document.querySelector("[data-ej=carga]").addEventListener("click", function () { $("vin").value = 12; E.div.Vin = 12; $("cg").checked = true; E.div.carga = true; $("l-rl").hidden = false; fijaR("r1", 10000); fijaR("r2", 10000); fijaR("rl", 1000); });

  function abre(t) {
    actual = t;
    ["ohm", "div"].forEach(function (k) { $("tab-" + k).setAttribute("aria-selected", String(k === t)); $("p-" + k).hidden = k !== t; });
    datos();
  }
  document.querySelector(".oh-tabs").addEventListener("click", function (ev) { var t = ev.target.getAttribute && ev.target.getAttribute("data-tab"); if (t) abre(t); });
  document.querySelector(".oh-tabs").addEventListener("keydown", function (ev) {
    if (ev.key !== "ArrowRight" && ev.key !== "ArrowLeft") return; ev.preventDefault();
    var n = actual === "ohm" ? "div" : "ohm"; abre(n); $("tab-" + n).focus();
  });

  /* ----- Bucle de animación ----- */
  var ult = 0;
  function cuadro(t) {
    var dt = Math.min(0.05, (t - ult) / 1000 || 0); ult = t;
    if (!document.hidden) {
      if (reducido) dt = 0;
      if (actual === "ohm") { dibujaOhm(dt); dibujaGraf(); } else dibujaDiv(dt);
    }
    requestAnimationFrame(cuadro);
  }
  datosOhm(); datosDiv(); actual = "ohm";
  requestAnimationFrame(cuadro);
  raiz.__oh = { E: E, abre: abre, datos: datos };
})(typeof window !== "undefined" ? window : this);
