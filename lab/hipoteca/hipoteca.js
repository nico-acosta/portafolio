(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); }, H = Hipoteca;
  var UF0 = 41558.04; /* UF del 16-12-2026 (editable por la persona) */
  var cl = function (n) { return "$" + Math.round(n).toLocaleString("es-CL"); };
  var uf = function (n, d) { return n.toLocaleString("es-CL", { minimumFractionDigits: d === undefined ? 2 : d, maximumFractionDigits: d === undefined ? 2 : d }) + " UF"; };
  var pct = function (n, d) { return n.toLocaleString("es-CL", { minimumFractionDigits: d || 2, maximumFractionDigits: d || 2 }) + " %"; };
  var ids = ["h-uf", "h-valor", "h-pie", "h-tasa", "h-plazo", "h-des", "h-inc", "h-gas", "h-extra"], moneda = "uf", verTodo = false;
  var inputs = {}; ids.forEach(function (i) { inputs[i] = $(i); });
  var num = function (id) { var v = parseFloat(String(inputs[id].value).replace(",", ".")); return isFinite(v) ? v : 0; };
  function params() {
    var u = num("h-uf") || UF0, f = moneda === "uf" ? u : 1;
    return { u: u, p: { valor: num("h-valor") * f, piePct: num("h-pie"), tasa: num("h-tasa"), meses: Math.round(num("h-plazo") * 12), desgrav: num("h-des"), incendio: num("h-inc"), gastos: num("h-gas") * f, extra: num("h-extra") * f } };
  }
  function valida(P) {
    var e = [];
    if (!(P.valor > 0)) e.push("Ingresa el valor de la propiedad.");
    if (P.piePct < 0 || P.piePct > 90) e.push("El pie debe estar entre 0 % y 90 %.");
    if (P.tasa < 0 || P.tasa > 30) e.push("La tasa anual debe estar entre 0 % y 30 %.");
    if (P.meses < 12 || P.meses > 480) e.push("El plazo debe estar entre 1 y 40 años.");
    return e;
  }
  function fmt(x, u) { return moneda === "uf" ? uf(x / u) : cl(x); }
  var chart = $("h-grafico"), g = chart.getContext("2d");
  function calcula() {
    var R = params(), P = R.p, u = R.u, err = valida(P), out = $("h-res"), err$ = $("h-err");
    err$.textContent = err.join(" "); err$.hidden = !err.length;
    if (err.length) { out.innerHTML = ""; $("h-tabla").innerHTML = ""; limpia(); return; }
    var r = H.plan(P), base = H.plan(Object.assign({}, P, { extra: 0 }));
    var unid = moneda === "uf" ? "UF" : "$";
    var ahorro = P.extra > 0 ? base.interesTotal - r.interesTotal : 0, mesesMenos = base.meses - r.meses;
    var h = '<dl class="hr-res"><div><dt>Monto del crédito</dt><dd>' + fmt(r.monto, u) + '<br><small>pie ' + fmt(P.valor * P.piePct / 100, u) + '</small></dd></div>' +
      '<div><dt>Dividendo mensual (cuota)</dt><dd>' + fmt(r.cuota, u) + (moneda === "uf" ? '<br><small>≈ ' + cl(r.cuota) + ' hoy</small>' : '') + '</dd></div>' +
      '<div><dt>Con seguros (primer mes)</dt><dd>' + fmt(r.primera, u) + (moneda === "uf" ? '<br><small>≈ ' + cl(r.primera) + ' hoy</small>' : '') + '</dd></div>' +
      '<div><dt>Intereses totales</dt><dd>' + fmt(r.interesTotal, u) + '<br><small>' + pct(r.interesTotal / r.monto * 100, 0) + ' del crédito</small></dd></div>' +
      '<div><dt>Costo total del crédito (CTC)</dt><dd>' + fmt(r.ctc, u) + '</dd></div>' +
      '<div><dt>CAE aproximado</dt><dd>' + pct(r.cae) + '<br><small>incluye seguros y gastos</small></dd></div></dl>';
    if (P.extra > 0) h += '<p class="hh-nota">Con el pago extra de ' + fmt(P.extra, u) + ' al mes terminas <strong>' + Math.floor(mesesMenos / 12) + ' años y ' + (mesesMenos % 12) + ' meses antes</strong> y te ahorras <strong>' + fmt(ahorro, u) + '</strong> en intereses.</p>';
    var sueldo = Math.ceil(r.primera * (moneda === "uf" ? u : 1) / 0.25 / 1000) * 1000;
    h += '<p class="hh-nota">Los bancos suelen pedir que el dividendo no pase de cerca de 25 %–30 % del ingreso líquido: para un dividendo de ' + cl(r.primera * (moneda === "uf" ? u : 1)) + ' eso equivale a ingresos de unos <strong>' + cl(sueldo) + '</strong> mensuales (a 25 %).</p>';
    out.innerHTML = h;
    comparaPlazos(P, u); tablaHtml(r, u); grafico(r);
    $("h-tabla-btn").textContent = verTodo ? "Mostrar solo años" : "Mostrar todos los meses";
    window.__hip = { r: r };
  }
  function comparaPlazos(P, u) {
    var pl = [10, 15, 20, 25, 30], tb = '<table class="hh-tbl"><caption class="vh">Comparación de plazos</caption><thead><tr><th scope="col">Plazo</th><th scope="col">Dividendo</th><th scope="col">Intereses totales</th></tr></thead><tbody>';
    pl.forEach(function (a) { var r = H.plan(Object.assign({}, P, { meses: a * 12, extra: 0 })); tb += '<tr' + (a * 12 === P.meses ? ' class="sel"' : '') + '><th scope="row">' + a + ' años</th><td>' + fmt(r.primera, u) + '</td><td>' + fmt(r.interesTotal, u) + '</td></tr>'; });
    $("h-plazos").innerHTML = tb + '</tbody></table>';
    var ta = [P.tasa - 1, P.tasa - 0.5, P.tasa, P.tasa + 0.5, P.tasa + 1].filter(function (t) { return t >= 0; });
    tb = '<table class="hh-tbl"><caption class="vh">Comparación de tasas</caption><thead><tr><th scope="col">Tasa anual</th><th scope="col">Dividendo</th><th scope="col">Intereses totales</th></tr></thead><tbody>';
    ta.forEach(function (t) { var r = H.plan(Object.assign({}, P, { tasa: t, extra: 0 })); tb += '<tr' + (t === P.tasa ? ' class="sel"' : '') + '><th scope="row">' + pct(t) + '</th><td>' + fmt(r.primera, u) + '</td><td>' + fmt(r.interesTotal, u) + '</td></tr>'; });
    $("h-tasas").innerHTML = tb + '</tbody></table>';
  }
  function tablaHtml(r, u) {
    var f = r.filas, rows = verTodo ? f : f.filter(function (x) { return x.n % 12 === 0 || x.n === f.length; }), t = '<table class="hh-tbl hh-det"><caption class="vh">Tabla de amortización</caption><thead><tr><th scope="col">' + (verTodo ? "Mes" : "Mes (fin de año)") + '</th><th scope="col">Cuota</th><th scope="col">Interés</th><th scope="col">Capital</th><th scope="col">Saldo</th></tr></thead><tbody>';
    rows.forEach(function (x) { t += '<tr><th scope="row">' + x.n + '</th><td>' + fmt(x.cuota, u) + '</td><td>' + fmt(x.interes, u) + '</td><td>' + fmt(x.amort, u) + '</td><td>' + fmt(x.saldo, u) + '</td></tr>'; });
    $("h-tabla").innerHTML = t + '</tbody></table>';
  }
  function limpia() { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, chart.width, chart.height); }
  function grafico(r) {
    var d = window.devicePixelRatio || 1, W = chart.clientWidth, Hh = chart.clientHeight; chart.width = Math.round(W * d); chart.height = Math.round(Hh * d); g.setTransform(d, 0, 0, d, 0, 0);
    var cs = getComputedStyle(chart), tx = cs.color, f = r.filas, m = { l: 12, r: 12, t: 14, b: 28 }, pw = W - m.l - m.r, ph = Hh - m.t - m.b, n = f.length, mx = 0;
    f.forEach(function (x) { mx = Math.max(mx, x.interes + x.amort); });
    var bw = pw / n, X = function (k) { return m.l + k * bw; }, Y = function (v) { return m.t + ph - v / mx * ph; };
    g.clearRect(0, 0, W, Hh);
    f.forEach(function (x, k) { g.fillStyle = "#d9453b"; g.fillRect(X(k), Y(x.interes), Math.max(1, bw - (bw > 3 ? 0.6 : 0)), x.interes / mx * ph); g.fillStyle = "#2f7de0"; g.fillRect(X(k), Y(x.interes + x.amort), Math.max(1, bw - (bw > 3 ? 0.6 : 0)), x.amort / mx * ph); });
    g.fillStyle = tx; g.font = '12px "IBM Plex Sans", system-ui, sans-serif'; g.textBaseline = "alphabetic"; g.textAlign = "center";
    var paso = n > 300 ? 10 : n > 150 ? 5 : n > 60 ? 2 : 1; for (var a = 0; a * 12 <= n; a += paso) { g.fillText(a + " a", Math.min(W - 14, Math.max(14, X(a * 12))), Hh - 8); }
    chart.setAttribute("aria-label", "Gráfico de cada dividendo dividido en interés (rojo) y capital (azul) a lo largo de " + Math.round(n / 12) + " años. Al inicio el interés es " + Math.round(f[0].interes / (f[0].interes + f[0].amort) * 100) + " % del pago y al final es " + Math.round(f[n - 1].interes / (f[n - 1].interes + f[n - 1].amort) * 100) + " %.");
  }
  ids.forEach(function (i) { inputs[i].addEventListener("input", calcula); });
  document.querySelectorAll("[name=h-mon]").forEach(function (r) { r.addEventListener("change", function () {
    var nuevo = r.value; if (!r.checked || nuevo === moneda) return; var u = num("h-uf") || UF0, k = nuevo === "uf" ? 1 / u : u;
    ["h-valor", "h-gas", "h-extra"].forEach(function (i) { var v = num(i); if (v) inputs[i].value = nuevo === "uf" ? (Math.round(v * k * 100) / 100) : Math.round(v * k); });
    moneda = nuevo; document.querySelectorAll(".h-un").forEach(function (e) { e.textContent = moneda === "uf" ? "UF" : "$"; }); calcula(); }); });
  $("h-tabla-btn").addEventListener("click", function () { verTodo = !verTodo; calcula(); });
  window.addEventListener("resize", function () { if (window.__hip) grafico(window.__hip.r); });
  inputs["h-uf"].value = String(UF0).replace(".", ","); calcula();
})();
