/* Calculadora eléctrica: potencia, corrección de cos φ, caída de tensión con sección y trifásico.
   Las funciones de cálculo no tocan el DOM, así que se pueden probar con Node. */
(function (raiz) {
  "use strict";
  var R3 = Math.sqrt(3);

  /* Secciones normalizadas (mm²) y corriente admisible del cobre con aislación PVC a 70 °C,
     30 °C ambiente, método de referencia B1 (IEC 60364-5-52): [2 conductores cargados, 3 cargados]. */
  var SECC = [1.5, 2.5, 4, 6, 10, 16, 25, 35, 50, 70, 95, 120, 150, 185, 240, 300];
  var IADM = {
    1.5: [17.5, 15.5], 2.5: [24, 21], 4: [32, 28], 6: [41, 36], 10: [57, 50], 16: [76, 68], 25: [101, 89],
    35: [125, 110], 50: [151, 134], 70: [192, 171], 95: [232, 207], 120: [269, 239]
  };
  var RHO = { cu: [0.0175, 0.0039], al: [0.0282, 0.0040] }; /* Ω·mm²/m a 20 °C y coeficiente por °C */
  var X_OHM_M = 0.00008; /* 0,08 Ω/km */
  var BANCOS = [0.5, 1, 1.5, 2, 2.5, 3, 4, 5, 6, 7.5, 10, 12.5, 15, 17.5, 20, 25, 30, 40, 50, 60, 75, 100, 125, 150, 200, 250, 300, 400, 500];

  function kF(sis) { return sis === 3 ? R3 : 1; }
  function sen(fp) { return Math.sqrt(Math.max(0, 1 - fp * fp)); }
  function grados(r) { return r * 180 / Math.PI; }

  function potencia(o) {
    var kk = kF(o.sis), s = sen(o.fp), I, S, Pin, Pu;
    if (o.modo === "I") { I = o.valor; S = kk * o.V * I / 1000; Pin = S * o.fp; Pu = Pin; }
    else { Pu = o.valor; Pin = Pu / (o.eta / 100); S = Pin / o.fp; I = S * 1000 / (kk * o.V); }
    return { I: I, S: S, P: Pin, Q: S * s, phi: grados(Math.acos(o.fp)), Pu: Pu, perd: Pin - Pu };
  }

  function corregir(o) {
    var t1 = Math.tan(Math.acos(o.fp1)), t2 = Math.tan(Math.acos(o.fp2));
    var Q1 = o.P * t1, Q2 = o.P * t2, Qc = Q1 - Q2, w = 2 * Math.PI * o.f, kk = kF(o.sis);
    var S1 = o.P / o.fp1, S2 = o.P / o.fp2, I1 = S1 * 1000 / (kk * o.V), I2 = S2 * 1000 / (kk * o.V);
    var Cmono = Qc * 1000 / (w * o.V * o.V) * 1e6;
    var banco = null; for (var i = 0; i < BANCOS.length; i++) if (BANCOS[i] >= Qc - 1e-9) { banco = BANCOS[i]; break; }
    return { Q1: Q1, Q2: Q2, Qc: Qc, S1: S1, S2: S2, I1: I1, I2: I2, rebaja: (1 - I2 / I1) * 100,
             C: o.sis === 3 ? { D: Cmono / 3, Y: Cmono } : { U: Cmono }, banco: banco };
  }

  function rhoT(mat, T) { var r = RHO[mat]; return r[0] * (1 + r[1] * (T - 20)); }
  function caida(o, S) {
    var r = rhoT(o.mat, o.T) / S, s = sen(o.fp), kk = o.sis === 3 ? R3 : 2;
    var dv = kk * o.I * o.L * (r * o.fp + X_OHM_M * s);
    return { dv: dv, pct: dv / o.V * 100 };
  }
  function adm(S, sis, mat) {
    if (mat !== "cu" || !IADM[S]) return null;
    return IADM[S][sis === 3 ? 1 : 0];
  }
  function seccionPorCaida(o, maxPct) {
    for (var i = 0; i < SECC.length; i++) if (caida(o, SECC[i]).pct <= maxPct + 1e-9) return SECC[i];
    return null;
  }
  function seccionPorCorriente(o) {
    if (o.mat !== "cu") return undefined;
    for (var i = 0; i < SECC.length; i++) { var a = adm(SECC[i], o.sis, o.mat); if (a !== null && a >= o.I) return SECC[i]; }
    return null;
  }

  function trifasico(o) {
    var Vf = o.conex === "Y" ? o.VL / R3 : o.VL, If = o.conex === "Y" ? o.IL : o.IL / R3;
    var Z = Vf / If, S = R3 * o.VL * o.IL / 1000, s = sen(o.fp);
    return { Vf: Vf, If: If, Z: Z, R: Z * o.fp, X: Z * s, S: S, P: S * o.fp, Q: S * s, phi: grados(Math.acos(o.fp)) };
  }

  var Calc = { potencia: potencia, corregir: corregir, caida: caida, adm: adm, seccionPorCaida: seccionPorCaida,
               seccionPorCorriente: seccionPorCorriente, trifasico: trifasico, rhoT: rhoT, SECC: SECC, BANCOS: BANCOS };
  if (typeof module !== "undefined" && module.exports) { module.exports = Calc; return; }
  raiz.Elec = Calc;

  /* ============================ Interfaz ============================ */
  var $ = function (id) { return document.getElementById(id); };

  function num(id) {
    var el = $(id), t = String(el.value).replace(/\s/g, "").replace(",", ".");
    var v = t === "" ? NaN : Number(t);
    return v;
  }
  function fmt(x, d) {
    if (!isFinite(x)) return "—";
    var a = Math.abs(x);
    if (d === undefined) d = a >= 1000 ? 0 : a >= 100 ? 1 : a >= 10 ? 2 : 3;
    return x.toLocaleString("es-CL", { maximumFractionDigits: d, minimumFractionDigits: 0 });
  }
  function tarj(et, valor, unidad, clase) {
    return '<div class="el-tarj' + (clase ? " " + clase : "") + '"><span>' + et + "</span><b>" + valor + (unidad ? "<small>" + unidad + "</small>" : "") + "</b></div>";
  }
  /* Marca los campos con error y devuelve true si todos son válidos. Cada regla: [id, mín, máx, mensaje, mínimoExclusivo] */
  function valida(reglas, aviso) {
    var msg = "";
    reglas.forEach(function (r) {
      var el = $(r[0]), v = num(r[0]), mal = !isFinite(v) || v > r[2] || (r[4] ? v <= r[1] : v < r[1]);
      el.setAttribute("aria-invalid", mal ? "true" : "false");
      if (mal && !msg) msg = r[3];
    });
    $(aviso).textContent = msg;
    return !msg;
  }
  function vacia(res, extra) { $(res).innerHTML = ""; (extra || []).forEach(function (id) { $(id).innerHTML = ""; }); }

  /* ----- Potencia ----- */
  function triangulo(P, Q, S, phi) {
    var fp = P / S, sn = Q / S, L = 230, x0 = 40, y0 = 185;
    var xp = x0 + L * fp, yq = y0 - L * sn;
    var a = 34, ax = x0 + a * Math.cos(phi * Math.PI / 180), ay = y0 - a * Math.sin(phi * Math.PI / 180);
    var t = '<svg viewBox="0 0 410 230" role="img" aria-label="Triángulo de potencias con P = ' + fmt(P) + ' kW, Q = ' + fmt(Q) + ' kvar y S = ' + fmt(S) + ' kVA">';
    t += '<polygon points="' + x0 + "," + y0 + " " + xp + "," + y0 + " " + xp + "," + yq + '" style="fill:var(--fondo);stroke:none"/>';
    t += '<line x1="' + x0 + '" y1="' + y0 + '" x2="' + xp + '" y2="' + y0 + '" style="stroke:var(--acero);stroke-width:4"/>';
    t += '<line x1="' + xp + '" y1="' + y0 + '" x2="' + xp + '" y2="' + yq + '" style="stroke:var(--senal);stroke-width:4"/>';
    t += '<line x1="' + x0 + '" y1="' + y0 + '" x2="' + xp + '" y2="' + yq + '" style="stroke:var(--tinta);stroke-width:4"/>';
    t += '<path d="M' + (x0 + a) + " " + y0 + " A" + a + " " + a + " 0 0 0 " + ax + " " + ay + '" style="fill:none;stroke:var(--suave);stroke-width:1.5"/>';
    t += '<text x="' + (x0 + a + 8) + '" y="' + (y0 - 6) + '" font-size="13">φ = ' + fmt(phi, 1) + "°</text>";
    t += '<text x="' + ((x0 + xp) / 2) + '" y="' + (y0 + 24) + '" font-size="14" text-anchor="middle" style="fill:var(--acero)">P = ' + fmt(P) + " kW</text>";
    t += '<text x="' + (xp + 10) + '" y="' + ((y0 + yq) / 2 + 4) + '" font-size="14" style="fill:var(--senal-texto)">Q = ' + fmt(Q) + " kvar</text>";
    t += '<text x="' + ((x0 + xp) / 2 - 12) + '" y="' + ((y0 + yq) / 2 - 8) + '" font-size="14" text-anchor="end">S = ' + fmt(S) + " kVA</text>";
    return t + "</svg>";
  }
  function calcPot() {
    var modo = $("pot-modo").value;
    $("pot-val-t").textContent = modo === "I" ? "Corriente (A)" : "Potencia útil (kW)";
    $("pot-eta-l").hidden = modo !== "P";
    var reglas = [["pot-v", 0, 1e6, "La tensión debe ser mayor que 0.", true], ["pot-val", 0, 1e9, "El dato conocido debe ser mayor que 0.", true], ["pot-fp", 0, 1, "El cos φ debe estar entre 0 y 1.", true]];
    if (modo === "P") reglas.push(["pot-eta", 0, 100, "El rendimiento debe estar entre 0 y 100 %.", true]);
    else $("pot-eta").setAttribute("aria-invalid", "false");
    if (!valida(reglas, "a-pot")) { vacia("r-pot", ["f-pot"]); return; }
    var r = potencia({ sis: +$("pot-sis").value, V: num("pot-v"), modo: modo, valor: num("pot-val"), fp: num("pot-fp"), eta: modo === "P" ? num("pot-eta") : 100 });
    var h = tarj("Corriente", fmt(r.I), "A") + tarj("Aparente S", fmt(r.S), "kVA") + tarj("Activa P", fmt(r.P), "kW") + tarj("Reactiva Q", fmt(r.Q), "kvar") + tarj("Ángulo φ", fmt(r.phi, 1), "°");
    if (modo === "P") h += tarj("Pérdidas", fmt(r.perd), "kW");
    $("r-pot").innerHTML = h;
    $("f-pot").innerHTML = triangulo(r.P, r.Q, r.S, r.phi);
  }

  /* ----- Corregir cos φ ----- */
  function calcFp() {
    var ok = valida([["fp-v", 0, 1e6, "La tensión debe ser mayor que 0.", true], ["fp-p", 0, 1e9, "La potencia debe ser mayor que 0.", true],
      ["fp-1", 0, 1, "El cos φ actual debe estar entre 0 y 1.", true], ["fp-2", 0, 1, "El cos φ deseado debe estar entre 0 y 1.", true]], "a-fp");
    if (ok && num("fp-2") <= num("fp-1")) { $("a-fp").textContent = "El cos φ deseado tiene que ser mayor que el actual."; $("fp-2").setAttribute("aria-invalid", "true"); ok = false; }
    if (!ok) { vacia("r-fp", ["n-fp"]); return; }
    var sis = +$("fp-sis").value;
    var r = corregir({ sis: sis, V: num("fp-v"), P: num("fp-p"), fp1: num("fp-1"), fp2: num("fp-2"), f: +$("fp-f").value });
    var h = tarj("Banco necesario", fmt(r.Qc), "kvar") + tarj("Banco comercial", r.banco ? fmt(r.banco, 1) : "—", "kvar");
    if (sis === 3) h += tarj("Capacidad en Δ", fmt(r.C.D), "µF por fase") + tarj("Capacidad en Y", fmt(r.C.Y), "µF por fase");
    else h += tarj("Capacidad", fmt(r.C.U), "µF");
    h += tarj("Aparente antes", fmt(r.S1), "kVA") + tarj("Aparente después", fmt(r.S2), "kVA") + tarj("Corriente antes", fmt(r.I1), "A") + tarj("Corriente después", fmt(r.I2), "A", "ok") + tarj("Baja la corriente", fmt(r.rebaja, 1), "%", "ok");
    $("r-fp").innerHTML = h;
    $("n-fp").textContent = "Reactiva antes: " + fmt(r.Q1) + " kvar. Después: " + fmt(r.Q2) + " kvar. El banco comercial es el siguiente valor de una serie habitual, para que la compensación no quede corta. Revisa con el fabricante: armónicos, pasos automáticos y tensión nominal de los condensadores.";
  }

  /* ----- Caída y sección ----- */
  function datosCaida() {
    return { sis: +$("cd-sis").value, V: num("cd-v"), I: num("cd-i"), fp: num("cd-fp"), L: num("cd-l"), mat: $("cd-mat").value, T: +$("cd-t").value };
  }
  function calcCaida() {
    var ok = valida([["cd-v", 0, 1e6, "La tensión debe ser mayor que 0.", true], ["cd-i", 0, 1e6, "La corriente debe ser mayor que 0.", true], ["cd-fp", 0, 1, "El cos φ debe estar entre 0 y 1.", true],
      ["cd-l", 0, 1e6, "El largo debe ser mayor que 0.", true], ["cd-max", 0, 100, "La caída máxima debe estar entre 0 y 100 %.", true]], "a-caida");
    if (!ok) { vacia("r-caida", ["t-caida"]); return; }
    var o = datosCaida(), max = num("cd-max"), S = +$("cd-s").value, c = caida(o, S), adS = adm(S, o.sis, o.mat);
    var sc = seccionPorCaida(o, max), si = seccionPorCorriente(o), rec = null;
    if (sc !== null && si !== undefined && si !== null) rec = Math.max(sc, si); else if (sc !== null && si === undefined) rec = sc;
    var h = tarj("Caída en " + fmt(S) + " mm²", fmt(c.dv, 2), "V") + tarj("Caída relativa", fmt(c.pct, 2), "%", c.pct <= max ? "ok" : "mal");
    h += tarj("Mín. por caída", sc === null ? "mayor a 300" : fmt(sc), "mm²");
    h += tarj("Mín. por corriente", si === undefined ? "solo cobre" : si === null ? "fuera de tabla" : fmt(si), si ? "mm²" : "");
    h += tarj("Sección recomendada", rec === null ? "—" : fmt(rec), rec ? "mm²" : "", rec ? "ok" : "");
    $("r-caida").innerHTML = h;
    var t = "<table><thead><tr><th>Sección</th><th>Caída (V)</th><th>Caída (%)</th><th>I admisible (A)</th><th>Estado</th></tr></thead><tbody>";
    SECC.forEach(function (s) {
      var k = caida(o, s), a = adm(s, o.sis, o.mat), okC = k.pct <= max, okI = a === null ? null : a >= o.I;
      var est = okC && okI !== false ? '<span class="si">Cumple</span>' : '<span class="no">' + (!okC && okI === false ? "No cumple caída ni corriente" : !okC ? "No cumple caída" : "No cumple corriente") + "</span>";
      t += '<tr class="' + (s === S ? "sel " : "") + (s === rec ? "rec" : "") + '"><td>' + fmt(s) + " mm²</td><td>" + fmt(k.dv, 2) + "</td><td>" + fmt(k.pct, 2) + "</td><td>" + (a === null ? "—" : fmt(a)) + "</td><td>" + est + "</td></tr>";
    });
    $("t-caida").innerHTML = t + "</tbody></table>";
  }

  /* ----- Trifásico ----- */
  function conexion(con) {
    var Y = con === "Y", t = '<svg viewBox="0 0 340 190" role="img" aria-label="Carga conectada en ' + (Y ? "estrella" : "triángulo") + '">';
    var ln = 'style="stroke:var(--tinta);stroke-width:2.5;fill:none"';
    if (Y) {
      t += '<line x1="20" y1="30" x2="130" y2="30" ' + ln + "/>" + '<line x1="20" y1="95" x2="130" y2="95" ' + ln + "/>" + '<line x1="20" y1="160" x2="130" y2="160" ' + ln + "/>";
      t += '<line x1="130" y1="30" x2="190" y2="95" ' + ln + "/>" + '<line x1="130" y1="160" x2="190" y2="95" ' + ln + "/>" + '<line x1="130" y1="95" x2="190" y2="95" ' + ln + "/>";
      t += '<circle cx="190" cy="95" r="5" style="fill:var(--tinta)"/>';
      [["130", "30"], ["130", "95"], ["130", "160"]].forEach(function (p) { t += '<rect x="' + (p[0] - 10) + '" y="' + (p[1] - 7) + '" width="20" height="14" style="fill:var(--panel);stroke:var(--acero);stroke-width:2"/>'; });
      t += '<text x="250" y="60" font-size="13">I línea = I fase</text><text x="250" y="86" font-size="13">V línea = √3 · V fase</text>';
    } else {
      t += '<line x1="20" y1="30" x2="170" y2="30" ' + ln + "/>" + '<line x1="20" y1="95" x2="100" y2="95" ' + ln + "/>" + '<line x1="20" y1="160" x2="170" y2="160" ' + ln + "/>";
      t += '<polygon points="170,30 170,160 100,95" ' + ln + "/>";
      [["170", "95"], ["135", "62"], ["135", "128"]].forEach(function (p) { t += '<rect x="' + (p[0] - 10) + '" y="' + (p[1] - 7) + '" width="20" height="14" style="fill:var(--panel);stroke:var(--acero);stroke-width:2"/>'; });
      t += '<text x="215" y="60" font-size="13">V línea = V fase</text><text x="215" y="86" font-size="13">I línea = √3 · I fase</text>';
    }
    return t + "</svg>";
  }
  function calcTri() {
    var ok = valida([["tr-v", 0, 1e6, "La tensión debe ser mayor que 0.", true], ["tr-i", 0, 1e6, "La corriente debe ser mayor que 0.", true], ["tr-fp", 0, 1, "El cos φ debe estar entre 0 y 1.", true]], "a-tri");
    var con = $("tr-con").value;
    $("f-tri").innerHTML = conexion(con);
    if (!ok) { vacia("r-tri"); return; }
    var r = trifasico({ conex: con, VL: num("tr-v"), IL: num("tr-i"), fp: num("tr-fp") });
    $("r-tri").innerHTML = tarj("Tensión de fase", fmt(r.Vf), "V") + tarj("Corriente de fase", fmt(r.If), "A") + tarj("Impedancia por fase", fmt(r.Z), "Ω") +
      tarj("Resistencia por fase", fmt(r.R), "Ω") + tarj("Reactancia por fase", fmt(r.X), "Ω") + tarj("Aparente S", fmt(r.S), "kVA") +
      tarj("Activa P", fmt(r.P), "kW") + tarj("Reactiva Q", fmt(r.Q), "kvar") + tarj("Ángulo φ", fmt(r.phi, 1), "°");
  }

  /* ----- Pestañas, tensión por defecto y eventos ----- */
  var CALC = { pot: calcPot, fp: calcFp, caida: calcCaida, tri: calcTri };
  var tabs = document.querySelector(".el-tabs");
  function abre(t) {
    Object.keys(CALC).forEach(function (k) { $("tab-" + k).setAttribute("aria-selected", String(k === t)); $("p-" + k).hidden = k !== t; });
    CALC[t]();
  }
  tabs.addEventListener("click", function (ev) { var t = ev.target.getAttribute && ev.target.getAttribute("data-tab"); if (t) abre(t); });
  tabs.addEventListener("keydown", function (ev) {
    var orden = Object.keys(CALC), i = orden.indexOf((document.activeElement.getAttribute("data-tab") || "")), d = ev.key === "ArrowRight" ? 1 : ev.key === "ArrowLeft" ? -1 : 0;
    if (!d || i < 0) return; ev.preventDefault(); var n = orden[(i + d + orden.length) % orden.length]; abre(n); $("tab-" + n).focus();
  });
  Object.keys(CALC).forEach(function (k) {
    var p = $("p-" + k); p.addEventListener("input", CALC[k]); p.addEventListener("change", CALC[k]);
  });
  /* Al cambiar entre monofásico y trifásico, la tensión pasa de 220 a 380 V (y al revés) solo si todavía tiene el valor típico */
  [["pot-sis", "pot-v"], ["fp-sis", "fp-v"], ["cd-sis", "cd-v"]].forEach(function (par) {
    $(par[0]).addEventListener("change", function () {
      var v = $(par[1]), n = $(par[0]).value === "3";
      if (n && num(par[1]) === 220) v.value = "380"; else if (!n && num(par[1]) === 380) v.value = "220";
      $(par[0]).closest(".el-panel").dispatchEvent(new Event("input"));
    });
  });
  $("cd-s").innerHTML = SECC.map(function (s) { return '<option value="' + s + '"' + (s === 16 ? " selected" : "") + ">" + fmt(s) + " mm²</option>"; }).join("");
  calcPot();
  raiz.__el = { abre: abre };
})(typeof window !== "undefined" ? window : this);
