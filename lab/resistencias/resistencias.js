(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };

  // ======================= Datos =======================
  var COLS = [
    { n: "Negro", h: "#16181b" }, { n: "Marrón", h: "#7a4a21" }, { n: "Rojo", h: "#d03232" }, { n: "Naranja", h: "#f08a1c" },
    { n: "Amarillo", h: "#f3c52c" }, { n: "Verde", h: "#2f8f43" }, { n: "Azul", h: "#2468c9" }, { n: "Violeta", h: "#7d3fa3" },
    { n: "Gris", h: "#8d9196" }, { n: "Blanco", h: "#f6f6f3" }
  ];
  var GOLD = { n: "Dorado", h: "#c9a227" }, SILV = { n: "Plateado", h: "#bcc1c6" };
  var MULT_TXT = ["×1", "×10", "×100", "×1 k", "×10 k", "×100 k", "×1 M", "×10 M", "×100 M", "×1 G"];
  var TOL = [
    { v: 1, c: COLS[1] }, { v: 2, c: COLS[2] }, { v: 0.5, c: COLS[5] }, { v: 0.25, c: COLS[6] },
    { v: 0.1, c: COLS[7] }, { v: 0.05, c: COLS[8] }, { v: 5, c: GOLD }, { v: 10, c: SILV }
  ];
  var TCO = [
    { v: 250, c: COLS[0] }, { v: 100, c: COLS[1] }, { v: 50, c: COLS[2] }, { v: 15, c: COLS[3] }, { v: 25, c: COLS[4] },
    { v: 20, c: COLS[5] }, { v: 10, c: COLS[6] }, { v: 5, c: COLS[7] }, { v: 1, c: COLS[8] }
  ];
  var E12 = [10, 12, 15, 18, 22, 27, 33, 39, 47, 56, 68, 82];
  var E24 = [10, 11, 12, 13, 15, 16, 18, 20, 22, 24, 27, 30, 33, 36, 39, 43, 47, 51, 56, 62, 68, 75, 82, 91];
  var E96 = [100, 102, 105, 107, 110, 113, 115, 118, 121, 124, 127, 130, 133, 137, 140, 143, 147, 150, 154, 158, 162, 165, 169, 174, 178, 182, 187, 191, 196, 200, 205, 210, 215, 221, 226, 232, 237, 243, 249, 255, 261, 267, 274, 280, 287, 294, 301, 309, 316, 324, 332, 340, 348, 357, 365, 374, 383, 392, 402, 412, 422, 432, 442, 453, 464, 475, 487, 499, 511, 523, 536, 549, 562, 576, 590, 604, 619, 634, 649, 665, 681, 698, 715, 732, 750, 768, 787, 806, 825, 845, 866, 887, 909, 931, 953, 976];
  var SERIES = { E12: { l: E12, nd: 2, tol: 10 }, E24: { l: E24, nd: 2, tol: 5 }, E96: { l: E96, nd: 3, tol: 1 } };
  var EIA_L = { Z: -3, Y: -2, R: -2, X: -1, S: -1, A: 0, B: 1, H: 1, C: 2, D: 3, E: 4, F: 5 };
  var EIA_OUT = { "-3": "Z", "-2": "Y", "-1": "X", "0": "A", "1": "B", "2": "C", "3": "D", "4": "E", "5": "F" };

  // ======================= Números =======================
  function pot(e) { return Math.pow(10, e); }
  function num(x, p) { var s = String(parseFloat(x.toPrecision(p || 4))); if (/e/.test(s)) s = x.toFixed(3); return s.replace(".", ","); }
  function fmtOhm(v) {
    if (v === 0) return "0 Ω";
    var u = [[1e9, "GΩ"], [1e6, "MΩ"], [1e3, "kΩ"], [1, "Ω"]];
    for (var i = 0; i < u.length; i++) if (v >= u[i][0] * (1 - 1e-12)) return num(v / u[i][0]) + " " + u[i][1];
    return num(v) + " Ω";
  }
  function short(v) {
    if (v === 0) return "0R";
    var u = [[1e9, "G"], [1e6, "M"], [1e3, "k"], [1, "R"]], sc = 1, L = "R";
    for (var i = 0; i < u.length; i++) if (v >= u[i][0] * (1 - 1e-12)) { sc = u[i][0]; L = u[i][1]; break; }
    var s = String(parseFloat((v / sc).toPrecision(4)));
    return s.indexOf(".") >= 0 ? s.replace(".", L) : s + L;
  }
  // Descompone v en s (nd cifras) y exponente e, con v = s·10^e.
  function dec(v, nd) {
    if (v === 0) return { s: 0, e: 0, exact: true };
    var e = Math.floor(Math.log10(v)) - (nd - 1), s = Math.round(v / pot(e));
    if (s >= pot(nd)) { s = Math.round(s / 10); e++; }
    if (s < pot(nd - 1)) { s = Math.round(v / pot(e - 1)); e--; }
    return { s: s, e: e, exact: Math.abs(s * pot(e) - v) <= v * 1e-9 };
  }
  function parseVal(t) {
    t = String(t).trim().toLowerCase().replace(/\s+/g, "").replace(/ω|ohms?/g, "").replace(",", ".");
    var M = { r: 1, k: 1e3, m: 1e6, g: 1e9, "": 1 }, m;
    if (!t) return null;
    if ((m = /^(\d*)([rkmg])(\d*)$/.exec(t))) { if (!m[1] && !m[3]) return null; return parseFloat((m[1] || "0") + "." + (m[3] || "0")) * M[m[2]]; }
    if ((m = /^(\d+\.?\d*|\.\d+)([rkmg]?)$/.exec(t))) return parseFloat(m[1]) * M[m[2]];
    return null;
  }
  function inSerie(v, name) {
    var S = SERIES[name], d = dec(v, S.nd); return v > 0 && d.exact && S.l.indexOf(d.s) >= 0;
  }
  function nearest(v, name) {
    var S = SERIES[name], best = null, bd = 1e99, k0 = Math.floor(Math.log10(v)) - S.nd + 1;
    for (var k = k0 - 2; k <= k0 + 2; k++) S.l.forEach(function (s) { var c = s * pot(k), d = Math.abs(Math.log(c / v)); if (d < bd) { bd = d; best = c; } });
    return best;
  }
  function html(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;"); }

  // ======================= Código de colores =======================
  var st = { n: 4, d: [4, 7, 0], e: 2, tol: 5, tc: 250, sel: 0, serie: "libre" };
  function nDig() { return st.n === 4 ? 2 : 3; }
  function bandas() {
    var b = [], i;
    for (i = 0; i < nDig(); i++) b.push({ k: "d", i: i, name: (i + 1) + ".ª cifra" });
    b.push({ k: "m", name: "Multiplicador" }); b.push({ k: "t", name: "Tolerancia" });
    if (st.n === 6) b.push({ k: "c", name: "Coef. temperatura" });
    return b;
  }
  function valor() { var s = 0; for (var i = 0; i < nDig(); i++) s = s * 10 + st.d[i]; return st.e >= 0 ? s * pot(st.e) : s / pot(-st.e); }
  function multColor(e) { return e >= 0 ? COLS[e] : (e === -1 ? GOLD : SILV); }
  function colorDe(b) {
    if (b.k === "d") return COLS[st.d[b.i]];
    if (b.k === "m") return multColor(st.e);
    if (b.k === "t") return TOL.filter(function (t) { return t.v === st.tol; })[0].c;
    return TCO.filter(function (t) { return t.v === st.tc; })[0].c;
  }
  function opciones(b) {
    var o = [], i;
    if (b.k === "d") for (i = 0; i < 10; i++) o.push({ c: COLS[i], t: String(i), key: i });
    else if (b.k === "m") {
      for (i = 0; i < 10; i++) o.push({ c: COLS[i], t: MULT_TXT[i], key: i });
      o.push({ c: GOLD, t: "×0,1", key: -1 }); o.push({ c: SILV, t: "×0,01", key: -2 });
    } else if (b.k === "t") TOL.forEach(function (t) { o.push({ c: t.c, t: "±" + String(t.v).replace(".", ",") + " %", key: t.v }); });
    else TCO.forEach(function (t) { o.push({ c: t.c, t: t.v + " ppm/K", key: t.v }); });
    return o;
  }
  function actual(b) { return b.k === "d" ? st.d[b.i] : b.k === "m" ? st.e : b.k === "t" ? st.tol : st.tc; }

  function setFromValue(v) {
    var nd = nDig();
    if (!(v >= 0) || v >= pot(nd + 9)) return { err: "El valor es demasiado grande para " + st.n + " bandas." };
    var d = dec(v, nd), s = d.s, e = d.e, exact = d.exact;
    if (e < -2) { e = -2; s = Math.round(v / 0.01); exact = Math.abs(s * 0.01 - v) <= v * 1e-9; }
    var str = String(s); while (str.length < nd) str = "0" + str;
    for (var i = 0; i < nd; i++) st.d[i] = +str.charAt(i);
    st.e = e;
    return { exact: exact, v: s * pot(e) };
  }

  function dibujo(bs, sel) {
    var n = bs.length, total = (n - 1) * 40 + 24 + 16, x0 = 260 - total / 2, g = "";
    var body = "M130,38 H390 C400,38 408,28 424,28 C446,28 446,122 424,122 C408,122 400,112 390,112 H130 C120,112 112,122 96,122 C74,122 74,28 96,28 C112,28 120,38 130,38 Z";
    var h = '<svg viewBox="0 0 520 150" role="img" aria-label="Resistencia de ' + st.n + ' bandas"><defs><clipPath id="cp"><path d="' + body + '"/></clipPath>' +
      '<linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e6d5ad"/><stop offset=".5" stop-color="#d8c493"/><stop offset="1" stop-color="#bba878"/></linearGradient>' +
      '<linearGradient id="sh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".22"/></linearGradient></defs>' +
      '<line x1="8" y1="75" x2="100" y2="75" stroke="#9aa0a6" stroke-width="7" stroke-linecap="round"/><line x1="420" y1="75" x2="512" y2="75" stroke="#9aa0a6" stroke-width="7" stroke-linecap="round"/>' +
      '<path d="' + body + '" fill="url(#bg)"/><g clip-path="url(#cp)">';
    bs.forEach(function (b, i) {
      var x = x0 + i * 40 + (i >= n - (st.n === 6 ? 2 : 1) ? 24 : 0);
      if (st.n === 6 && i === n - 1) x = x0 + i * 40 + 24;
      b.x = x;
      g += '<rect class="banda" data-b="' + i + '" x="' + x + '" y="20" width="16" height="110" fill="' + colorDe(b).h + '"><title>' + b.name + ": " + colorDe(b).n + "</title></rect>";
    });
    h += g + '<rect x="70" y="20" width="380" height="110" fill="url(#sh)" pointer-events="none"/></g><path d="' + body + '" fill="none" stroke="#6f6444" stroke-opacity=".55" stroke-width="1.5"/>';
    var s = bs[sel]; if (s) h += '<rect x="' + (s.x - 5) + '" y="14" width="26" height="122" rx="4" fill="none" stroke="#1d2733" stroke-width="2" stroke-dasharray="5 4" pointer-events="none"/>';
    return h + "</svg>";
  }

  function sw(c) { return '<span class="rs-sw" style="background:' + c.h + '"></span>'; }
  function renderCol(skipInput) {
    var bs = bandas(); if (st.sel >= bs.length) st.sel = bs.length - 1;
    $("rs-svg").innerHTML = dibujo(bs, st.sel);
    $("rs-chips").innerHTML = bs.map(function (b, i) {
      return '<button type="button" data-chip="' + i + '" aria-pressed="' + (i === st.sel) + '">' + b.name + " " + sw(colorDe(b)) + "</button>";
    }).join("");
    var b = bs[st.sel], act = actual(b);
    $("rs-pal").innerHTML = opciones(b).map(function (o) {
      return '<button type="button" data-opt="' + o.key + '" class="' + (o.key === act ? "act" : "") + '"' + (o.off ? " disabled" : "") + ">" + sw(o.c) + "<span>" + o.c.n + " · " + o.t + "</span></button>";
    }).join("");
    var v = valor(), t = st.tol / 100, nd = nDig(), s = 0, i;
    for (i = 0; i < nd; i++) s = s * 10 + st.d[i];
    var ser = ["E12", "E24", "E96"].filter(function (k) { return inSerie(v, k); });
    var h = '<div><dt>Valor</dt><dd class="grande">' + fmtOhm(v) + "</dd></div>" +
      "<div><dt>Código corto</dt><dd>" + short(v) + "</dd></div>" +
      "<div><dt>Cálculo</dt><dd>" + s + " × 10<sup>" + st.e + "</sup> Ω</dd></div>" +
      "<div><dt>Tolerancia</dt><dd>±" + String(st.tol).replace(".", ",") + " %</dd></div>" +
      "<div><dt>Rango real</dt><dd>" + fmtOhm(v * (1 - t)) + " a " + fmtOhm(v * (1 + t)) + "</dd></div>";
    if (st.n === 6) h += "<div><dt>Coef. de temperatura</dt><dd>±" + st.tc + " ppm/K</dd></div>";
    h += "<div><dt>Serie normalizada</dt><dd>" + (ser.length ? ser.join(", ") : "No es un valor estándar de las series E12, E24 ni E96") + "</dd></div>";
    $("rs-res").innerHTML = h;
    if (!skipInput) $("v-in").value = short(v);
  }
  function notaCol(texto, mal, boton) {
    var el = $("rs-nota"); el.className = "rs-aviso" + (mal ? " mal" : ""); el.textContent = texto || "";
    if (boton) { var b = document.createElement("button"); b.type = "button"; b.textContent = boton.t; b.addEventListener("click", boton.f); el.appendChild(b); }
  }
  function revisarSerie(pedido) {
    if (st.serie === "libre") return false;
    var v = valor();
    if (inSerie(v, st.serie)) return false;
    var c = nearest(v, st.serie);
    notaCol("El valor " + fmtOhm(v) + " no pertenece a la serie " + st.serie + ". El más cercano es " + fmtOhm(c) + ".", false, { t: "Usar " + fmtOhm(c), f: function () { setFromValue(c); notaCol(""); renderCol(); } });
    return true;
  }
  function cambio(skipInput) { renderCol(skipInput); if (!revisarSerie()) notaCol(""); }

  $("n-bandas").addEventListener("change", function () {
    var v = valor(); st.n = +this.value; var r = setFromValue(v); st.sel = 0; cambio();
    if (r.err) notaCol(r.err, true); else if (!r.exact) notaCol("Con " + st.n + " bandas no se puede dibujar " + fmtOhm(v) + " exacto; se muestra " + fmtOhm(r.v) + ".");
  });
  $("serie").addEventListener("change", function () {
    st.serie = this.value;
    if (SERIES[st.serie]) {
      st.tol = SERIES[st.serie].tol;
      if (SERIES[st.serie].nd === 3 && st.n === 4) { var v = valor(); st.n = 5; $("n-bandas").value = "5"; setFromValue(v); }
    }
    st.sel = 0; cambio();
  });
  $("v-in").addEventListener("input", function () {
    var t = this.value, v = parseVal(t);
    if (!t.trim()) { notaCol(""); return; }
    if (v === null) { notaCol("No entiendo ese valor. Prueba con 4k7, 4700, 2.2M o 0R47.", true); return; }
    var r = setFromValue(v);
    if (r.err) { notaCol(r.err, true); return; }
    renderCol(true);
    if (!r.exact) {
      var otros = st.n === 4 && dec(v, 3).exact && v < pot(12) ? " Con 5 bandas sí es exacto." : "";
      notaCol("Con " + st.n + " bandas no se puede dibujar " + fmtOhm(v) + " exacto; se muestra el más cercano, " + fmtOhm(r.v) + "." + otros, false);
    } else if (!revisarSerie()) notaCol("");
  });
  $("v-in").addEventListener("blur", function () { if (parseVal(this.value) !== null && !$("rs-nota").classList.contains("mal")) this.value = short(valor()); });
  $("rs-svg").addEventListener("click", function (ev) {
    var b = ev.target.getAttribute && ev.target.getAttribute("data-b"); if (b === null || b === undefined) return;
    st.sel = +b; renderCol(true);
  });
  $("rs-chips").addEventListener("click", function (ev) {
    var b = ev.target.closest("[data-chip]"); if (!b) return; st.sel = +b.getAttribute("data-chip"); renderCol(true);
  });
  $("rs-pal").addEventListener("click", function (ev) {
    var b = ev.target.closest("[data-opt]"); if (!b || b.disabled) return;
    var key = +b.getAttribute("data-opt"), bd = bandas()[st.sel];
    if (bd.k === "d") st.d[bd.i] = key; else if (bd.k === "m") st.e = key; else if (bd.k === "t") st.tol = key; else st.tc = key;
    if (st.sel < bandas().length - 1) st.sel++;
    cambio();
  });

  // ======================= SMD =======================
  function pad(s, n) { s = String(s); while (s.length < n) s = "0" + s; return s; }
  function multDig(d) { return d <= 7 ? pot(d) : d === 8 ? 0.01 : 0.1; }
  function smdParse(c) {
    c = c.trim().toUpperCase().replace(/\s+/g, ""); var m;
    if (!c) return null;
    if (/^0{1,4}$/.test(c)) return { v: 0, tipo: "puente" };
    if ((m = /^(\d*)R(\d*)$/.exec(c)) && (m[1] || m[2])) {
      var r = { v: parseFloat((m[1] || "0") + "." + (m[2] || "0")), tipo: "R" };
      if (/^\d{2}R$/.test(c) && +m[1] >= 1 && +m[1] <= 96) r.alt = "Si fuera código EIA-96 valdría " + fmtOhm(E96[+m[1] - 1] * 0.01) + ".";
      return r;
    }
    if ((m = /^(\d{2})([ZYXSABHCDEF])$/.exec(c))) {
      var i = +m[1]; if (i < 1 || i > 96) return { err: "En el código EIA-96 las dos cifras van de 01 a 96." };
      return { v: E96[i - 1] * pot(EIA_L[m[2]]), tipo: "EIA-96" };
    }
    if (/^\d{3}$/.test(c)) return { v: +c.slice(0, 2) * multDig(+c[2]), tipo: "3" };
    if (/^\d{4}$/.test(c)) return { v: +c.slice(0, 3) * multDig(+c[3]), tipo: "4" };
    return { err: "No reconozco ese código. Usa 3 o 4 cifras (472, 1002), una R decimal (4R7) o EIA-96 (01C)." };
  }
  function multCode(e) { return e >= 0 && e <= 7 ? String(e) : e === -1 ? "9" : e === -2 ? "8" : null; }
  function smdCodes(v) {
    var o = { c3: null, c4: null, r: null, eia: null }, d, m;
    if (v === 0) return { c3: "000", c4: "0000", r: "0R", eia: null };
    d = dec(v, 2); if (d.exact && (m = multCode(d.e)) !== null) o.c3 = pad(d.s, 2) + m;
    d = dec(v, 3); if (d.exact && (m = multCode(d.e)) !== null) o.c4 = pad(d.s, 3) + m;
    if (d.exact && E96.indexOf(d.s) >= 0 && EIA_OUT[d.e]) o.eia = pad(E96.indexOf(d.s) + 1, 2) + EIA_OUT[d.e];
    if (v < 1000 && dec(v, 3).exact) o.r = short(v);
    return o;
  }
  function chip(texto) {
    var t = texto ? html(texto) : "—", fs = t.length > 4 ? 40 : 52;
    return '<svg viewBox="0 0 320 150" role="img" aria-label="Resistencia SMD con el código ' + t + '"><rect x="30" y="30" width="260" height="90" fill="#bfc3c7"/><rect x="62" y="30" width="196" height="90" rx="2" fill="#1b1d20"/><rect x="62" y="30" width="196" height="90" rx="2" fill="none" stroke="#000" stroke-opacity=".5"/>' +
      '<text x="160" y="' + (75 + fs * 0.35) + '" text-anchor="middle" font-family="IBM Plex Sans, Arial, sans-serif" font-weight="500" font-size="' + fs + '" letter-spacing="3" fill="#f2f2ee">' + t + "</text></svg>";
  }
  function smdRender(v, codigo, info, aviso) {
    $("smd-svg").innerHTML = chip(codigo);
    if (v === null) { $("smd-res").innerHTML = ""; $("smd-nota").className = "rs-aviso" + (aviso && aviso.mal ? " mal" : ""); $("smd-nota").textContent = aviso ? aviso.t : ""; return; }
    var c = smdCodes(v), no = "No se puede representar";
    var h = '<div><dt>Valor</dt><dd class="grande">' + fmtOhm(v) + "</dd></div>" +
      "<div><dt>Código corto</dt><dd>" + short(v) + "</dd></div>" +
      "<div><dt>3 cifras</dt><dd>" + (c.c3 || no) + "</dd></div>" +
      "<div><dt>4 cifras</dt><dd>" + (c.c4 || no) + "</dd></div>" +
      "<div><dt>Con R decimal</dt><dd>" + (c.r || (v >= 1000 ? "Solo para valores bajo 1 kΩ" : no)) + "</dd></div>" +
      "<div><dt>EIA-96</dt><dd>" + (c.eia || "No es un valor de la serie E96") + "</dd></div>";
    var tipo = info && info.tipo, tol = tipo === "3" ? "Lo habitual con 3 cifras es ±5 %." : tipo === "4" || tipo === "EIA-96" ? "Lo habitual con este código es ±1 %." : "";
    $("smd-res").innerHTML = h;
    $("smd-nota").className = "rs-aviso"; $("smd-nota").textContent = ((info && info.alt) || "") + (info && info.alt && tol ? " " : "") + tol;
  }
  $("s-code").addEventListener("input", function () {
    var t = this.value, r = smdParse(t);
    if (!t.trim()) { $("s-val").value = ""; smdRender(null, ""); return; }
    if (r.err) { $("s-val").value = ""; smdRender(null, t.toUpperCase(), null, { t: r.err, mal: true }); return; }
    $("s-val").value = short(r.v); smdRender(r.v, t.trim().toUpperCase(), r);
  });
  $("s-val").addEventListener("input", function () {
    var t = this.value, v = parseVal(t);
    if (!t.trim()) { $("s-code").value = ""; smdRender(null, ""); return; }
    if (v === null) { smdRender(null, "", null, { t: "No entiendo ese valor. Prueba con 4k7, 4700 o 0R47.", mal: true }); return; }
    var c = smdCodes(v), cod = c.c3 || c.c4 || c.eia || c.r || "";
    $("s-code").value = cod; smdRender(v, cod, { tipo: c.c3 ? "3" : c.c4 ? "4" : "" });
    if (!cod) { $("smd-nota").className = "rs-aviso"; $("smd-nota").textContent = "Ese valor no se puede escribir con un código SMD estándar."; }
  });

  // ======================= Pestañas y tablas =======================
  document.querySelector(".rs-tabs").addEventListener("click", function (ev) {
    var t = ev.target.getAttribute && ev.target.getAttribute("data-tab"); if (!t) return;
    ["col", "smd"].forEach(function (k) { $("tab-" + k).setAttribute("aria-selected", String(k === t)); $("p-" + k).hidden = k !== t; });
  });
  (function tablas() {
    var h = "<table><thead><tr><th>Color</th><th>Cifra</th><th>Multiplicador</th><th>Tolerancia</th><th>Temperatura</th></tr></thead><tbody>";
    var tolDe = {}; TOL.forEach(function (t) { tolDe[t.c.n] = "±" + String(t.v).replace(".", ",") + " %"; });
    var tcDe = {}; TCO.forEach(function (t) { tcDe[t.c.n] = t.v + " ppm/K"; });
    COLS.forEach(function (c, i) { h += "<tr><td>" + sw(c) + " " + c.n + "</td><td>" + i + "</td><td>" + MULT_TXT[i] + "</td><td>" + (tolDe[c.n] || "—") + "</td><td>" + (tcDe[c.n] || "—") + "</td></tr>"; });
    h += "<tr><td>" + sw(GOLD) + " Dorado</td><td>—</td><td>×0,1</td><td>±5 %</td><td>—</td></tr><tr><td>" + sw(SILV) + " Plateado</td><td>—</td><td>×0,01</td><td>±10 %</td><td>—</td></tr></tbody></table>";
    $("tabla-col").innerHTML = h;
    $("tabla-eia").innerHTML = "<table><thead><tr><th>Letra</th><th>Multiplicador</th></tr></thead><tbody><tr><td>Z</td><td>×0,001</td></tr><tr><td>Y o R</td><td>×0,01</td></tr><tr><td>X o S</td><td>×0,1</td></tr><tr><td>A</td><td>×1</td></tr><tr><td>B o H</td><td>×10</td></tr><tr><td>C</td><td>×100</td></tr><tr><td>D</td><td>×1 000</td></tr><tr><td>E</td><td>×10 000</td></tr><tr><td>F</td><td>×100 000</td></tr></tbody></table>";
  })();

  renderCol();
  smdRender(null, "472"); $("s-code").value = "472"; $("s-code").dispatchEvent(new Event("input"));
  window.__rs = { st: st, parseVal: parseVal, dec: dec, smdParse: smdParse, smdCodes: smdCodes, setFromValue: setFromValue, valor: valor, E96: E96, short: short, fmtOhm: fmtOhm, inSerie: inSerie, nearest: nearest };
})();
