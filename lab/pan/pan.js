(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); }, P = Pan;
  var PRESETS = {
    pan: { n: "Pan de molde / hallulla", hid: 60, sal: 2, lev: 1.5, pieza: 80 },
    marraqueta: { n: "Marraqueta / batido", hid: 62, sal: 2, lev: 1, pieza: 90 },
    ciabatta: { n: "Ciabatta", hid: 80, sal: 2, lev: 0.5, pieza: 250 },
    rustico: { n: "Pan rústico de campo", hid: 72, sal: 2, lev: 0.4, pieza: 800 },
    pizza: { n: "Pizza napolitana", hid: 62, sal: 2.8, lev: 0.2, pieza: 250 },
    focaccia: { n: "Focaccia", hid: 78, sal: 2.2, lev: 0.6, pieza: 900 },
    bagel: { n: "Bagels", hid: 55, sal: 2, lev: 0.8, pieza: 110 }
  };
  var modo = "levadura";
  var el = {}; ["p-prese", "p-modo", "p-piezas", "p-peso", "p-hid", "p-sal", "p-lev", "p-tipo", "p-mm", "p-hmm", "p-temp"].forEach(function (i) { el[i] = $(i); });
  Object.keys(PRESETS).forEach(function (k) { var o = document.createElement("option"); o.value = k; o.textContent = PRESETS[k].n; el["p-prese"].appendChild(o); });
  var f1 = function (x) { return x.toLocaleString("es-CL", { minimumFractionDigits: 0, maximumFractionDigits: 1 }); };
  var g = function (x) { return (x >= 100 ? Math.round(x) : x >= 10 ? Math.round(x * 10) / 10 : Math.round(x * 100) / 100).toLocaleString("es-CL"); };
  var num = function (id) { var v = parseFloat(String(el[id].value).replace(",", ".")); return isFinite(v) ? v : 0; };
  function hora(h) { var m = Math.round(h * 60), hh = Math.floor(m / 60), mm = m % 60; return hh + " h" + (mm ? " " + (mm < 10 ? "0" : "") + mm + " min" : ""); }
  function aplica() {
    var pr = PRESETS[el["p-prese"].value]; el["p-hid"].value = String(pr.hid).replace(".", ","); el["p-sal"].value = String(pr.sal).replace(".", ","); el["p-peso"].value = pr.pieza;
    if (modo === "levadura") el["p-lev"].value = String(pr.lev).replace(".", ","); calcula();
  }
  function modoCambia() {
    modo = el["p-modo"].value; $("p-bloque-lev").hidden = modo !== "levadura"; $("p-bloque-mm").hidden = modo !== "madre"; calcula();
  }
  function calcula() {
    var piezas = Math.round(num("p-piezas")), peso = num("p-peso"), hid = num("p-hid"), sal = num("p-sal"), err = [];
    if (!(piezas >= 1) || piezas > 500) err.push("Las piezas deben estar entre 1 y 500.");
    if (!(peso >= 10) || peso > 5000) err.push("El peso por pieza debe estar entre 10 y 5.000 g.");
    if (hid < 40 || hid > 120) err.push("La hidratación debe estar entre 40 % y 120 %.");
    if (sal < 0 || sal > 5) err.push("La sal debe estar entre 0 % y 5 %.");
    var lev = num("p-lev"), mm = num("p-mm"), hmm = num("p-hmm"), temp = num("p-temp"), tipo = el["p-tipo"].value;
    if (modo === "levadura" && (lev < 0.05 || lev > 5)) err.push("La levadura debe estar entre 0,05 % y 5 %.");
    if (modo === "madre" && (mm < 2 || mm > 60)) err.push("La masa madre debe estar entre 2 % y 60 % de la harina.");
    if (modo === "madre" && (hmm < 50 || hmm > 200)) err.push("La hidratación de la masa madre debe estar entre 50 % y 200 %.");
    if (temp < 0 || temp > 40) err.push("La temperatura debe estar entre 0 y 40 °C.");
    $("p-err").textContent = err.join(" "); $("p-err").hidden = !err.length;
    if (err.length) { $("p-res").innerHTML = ""; return; }
    var masa = piezas * peso * 1.02; /* 2 % de merma/pérdida al manipular */
    var r = P.receta({ masa: masa, hid: hid, sal: sal, modo: modo, levadura: lev, madre: mm, hidMadre: hmm });
    var f = r.harina, fila = function (n, gr, pc, nota) { return '<tr><th scope="row">' + n + '</th><td>' + g(gr) + ' g</td><td>' + f1(pc) + ' %</td><td>' + (nota || "") + '</td></tr>'; };
    var t = '<table class="pp-tbl"><caption class="vh">Receta</caption><thead><tr><th scope="col">Ingrediente</th><th scope="col">Cantidad</th><th scope="col">% panadero</th><th scope="col">Nota</th></tr></thead><tbody>';
    if (modo === "madre") {
      t += fila("Harina", r.harinaAgregar, r.harinaAgregar / f * 100, "sin contar la de la masa madre") + fila("Agua", r.aguaAgregar, r.aguaAgregar / f * 100, "sin contar la de la masa madre") +
        fila("Masa madre activa", r.madre, mm, "contiene " + g(r.harinaMadre) + " g de harina y " + g(r.aguaMadre) + " g de agua") + fila("Sal", r.sal, sal);
    } else {
      t += fila("Harina", r.harina, 100) + fila("Agua", r.agua, hid) + fila("Sal", r.sal, sal);
      var eq = tipo === "fresca" ? "" : "≈ " + g(P.aFresca(r.levadura, tipo)) + " g de levadura fresca";
      t += fila("Levadura " + el["p-tipo"].selectedOptions[0].textContent.toLowerCase(), r.levadura, lev, eq);
    }
    t += '<tr class="tot"><th scope="row">Total</th><td>' + g(r.masaCheck) + ' g</td><td>' + f1(100 + hid + sal + (modo === "levadura" ? lev : 0)) + ' %</td><td></td></tr></tbody></table>';
    var harinaTot = r.harina, aguaTot = r.agua;
    var h = t + '<dl class="hr-res"><div><dt>Harina total</dt><dd>' + g(harinaTot) + ' <small>g</small></dd></div><div><dt>Agua total</dt><dd>' + g(aguaTot) + ' <small>g</small><br><small>hidratación ' + f1(P.hidratacion(harinaTot, aguaTot)) + ' %</small></dd></div>' +
      '<div><dt>Masa total</dt><dd>' + g(masa) + ' <small>g</small><br><small>' + piezas + ' × ' + g(peso) + ' g + 2 % de margen</small></dd></div>';
    var ff = P.tiempoFermentacion(temp, modo, modo === "levadura" ? lev : mm, tipo);
    h += '<div><dt>Fermentación en bloque a ' + f1(temp) + ' °C</dt><dd>≈ ' + hora(ff) + '<br><small>estimación orientativa</small></dd></div></dl>';
    var pie = ff > 18 ? "A esa temperatura la fermentación sería muy larga: la masa se vería más afectada por la acidez y el reposo. Sube la temperatura o la cantidad de fermento." : ff < 1.2 ? "Con tan poco tiempo la masa fermenta casi sin desarrollar sabor ni estructura. Prueba con menos levadura o un ambiente más frío." : temp <= 8 ? "En refrigerador la fermentación es lenta: puedes dejarla toda la noche y hornear a la mañana siguiente." : "";
    if (pie) h += '<p class="pp-nota">' + pie + '</p>';
    $("p-res").innerHTML = h;
    $("p-tabla-t").innerHTML = tablaT();
    window.__pan = { r: r, ff: ff };
  }
  function tablaT() {
    var s = '<table class="pp-tbl"><caption class="vh">Tiempo estimado según temperatura</caption><thead><tr><th scope="col">Temperatura</th><th scope="col">Fermentación en bloque</th></tr></thead><tbody>';
    var modoV = modo, c = modoV === "levadura" ? num("p-lev") : num("p-mm"), tipo = el["p-tipo"].value;
    [4, 10, 15, 18, 20, 22, 24, 26, 28, 30, 32].forEach(function (T) { s += '<tr><th scope="row">' + T + ' °C</th><td>' + hora(P.tiempoFermentacion(T, modoV, c, tipo)) + '</td></tr>'; });
    return s + "</tbody></table>";
  }
  el["p-prese"].addEventListener("change", aplica); el["p-modo"].addEventListener("change", modoCambia);
  Object.keys(el).forEach(function (k) { if (k !== "p-prese" && k !== "p-modo") el[k].addEventListener("input", calcula); });
  $("p-hmm").value = "100"; $("p-mm").value = "20"; $("p-temp").value = "22";
  aplica(); modoCambia();
})();
