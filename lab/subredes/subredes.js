(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); }, S = Subredes;
  var inp = $("s-ip"), esc = function (t) { return String(t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var n = function (x) { return x.toLocaleString("es-CL"); };
  function binColor(v, p) {
    var b = S.bin(v).replace(/\./g, ""), out = "", i;
    for (i = 0; i < 32; i++) { if (i && i % 8 === 0) out += '<span class="ss-p">.</span>'; out += '<span class="' + (i < p ? "ss-r" : "ss-h") + '">' + b[i] + "</span>"; }
    return out;
  }
  function fila(nom, v, p) { return '<tr><th scope="row">' + nom + '</th><td class="ss-ip">' + S.aIp(v) + '</td><td class="ss-bin" aria-label="' + S.bin(v) + '">' + binColor(v, p) + "</td></tr>"; }
  var ult = null;
  function calcula() {
    var r = S.parsea(inp.value), out = $("s-res"), err = $("s-err");
    if (r.error) { err.textContent = r.error; err.hidden = false; out.innerHTML = ""; $("s-split").hidden = true; ult = null; return; }
    err.hidden = true; ult = r;
    var h = '<dl class="hr-res"><div><dt>Red</dt><dd>' + S.aIp(r.red) + "/" + r.prefijo + '</dd></div><div><dt>Máscara</dt><dd>' + S.aIp(r.mascara) + '<br><small>wildcard ' + S.aIp(r.wildcard) + '</small></dd></div>' +
      '<div><dt>Broadcast</dt><dd>' + (r.prefijo >= 31 ? "—" : S.aIp(r.broadcast)) + '</dd></div><div><dt>Rango de hosts</dt><dd>' + S.aIp(r.primero) + (r.primero === r.ultimo ? "" : "<br>" + S.aIp(r.ultimo)) + '</dd></div>' +
      '<div><dt>Hosts útiles</dt><dd>' + n(r.utiles) + '<br><small>' + n(r.total) + ' direcciones en total</small></dd></div><div><dt>Clase y tipo</dt><dd>Clase ' + r.clase + '<br><small>' + r.tipo + '</small></dd></div></dl>';
    if (r.prefijo >= 31) h += '<p class="ss-nota">' + (r.prefijo === 31 ? "Un /31 se usa en enlaces punto a punto (RFC 3021): ambas direcciones son utilizables y no hay broadcast." : "Un /32 identifica un único host (por ejemplo, una dirección loopback o una ruta a un equipo).") + "</p>";
    h += '<h3>Vista binaria</h3><table class="ss-tbl ss-bint"><caption class="vh">Representación binaria</caption><tbody>' + fila("Dirección", r.ip, r.prefijo) + fila("Máscara", r.mascara, r.prefijo) + fila("Red", r.red, r.prefijo) + (r.prefijo < 31 ? fila("Broadcast", r.broadcast, r.prefijo) : "") + '</tbody></table>' +
      '<p class="ss-leyenda"><span class="ss-r">■</span> bits de red (' + r.prefijo + ') &nbsp; <span class="ss-h">■</span> bits de host (' + (32 - r.prefijo) + ")</p>";
    out.innerHTML = h; $("s-split").hidden = false;
    var sel = $("s-nuevo"), cur = +sel.value; sel.innerHTML = ""; for (var q = r.prefijo + 1; q <= Math.min(32, r.prefijo + 12); q++) { var o = document.createElement("option"); o.value = q; o.textContent = "/" + q + " (" + n(Math.pow(2, q - r.prefijo)) + " subredes de " + n(q >= 31 ? Math.pow(2, 32 - q) : Math.pow(2, 32 - q) - 2) + " hosts)"; sel.appendChild(o); }
    if (cur > r.prefijo && cur <= r.prefijo + 12) sel.value = cur; else if (sel.options.length) sel.selectedIndex = Math.min(1, sel.options.length - 1);
    divide(); vlsm();
  }
  function divide() {
    var box = $("s-div"); if (!ult) return; var q = +$("s-nuevo").value;
    if (!q) { box.innerHTML = '<p class="nota">Esta red ya no se puede dividir más.</p>'; return; }
    var l = S.divide(ult.red, ult.prefijo, q);
    var t = '<table class="ss-tbl ss-lista"><caption class="vh">Subredes</caption><thead><tr><th scope="col">#</th><th scope="col">Red</th><th scope="col">Hosts útiles</th><th scope="col">Broadcast</th></tr></thead><tbody>';
    l.slice(0, 64).forEach(function (x, i) { t += "<tr><th scope=\"row\">" + (i + 1) + "</th><td>" + S.aIp(x.red) + "/" + x.prefijo + "</td><td>" + (x.prefijo >= 31 ? S.aIp(x.primero) + (x.primero === x.ultimo ? "" : " – " + S.aIp(x.ultimo)) : S.aIp(x.primero) + " – " + S.aIp(x.ultimo)) + "</td><td>" + (x.prefijo >= 31 ? "—" : S.aIp(x.broadcast)) + "</td></tr>"; });
    box.innerHTML = t + "</tbody></table>" + (l.length > 64 ? '<p class="nota">Se muestran las primeras 64 de ' + n(l.length) + " subredes.</p>" : "");
  }
  function vlsm() {
    var box = $("s-vlsm-res"); if (!ult) return; var lines = $("s-vlsm").value.split(/\n/).map(function (s) { return s.trim(); }).filter(Boolean), reqs = [], bad = "";
    lines.forEach(function (ln, i) { var m = /^(.*?)[,;:\s]+(\d+)$/.exec(ln); if (!m) { bad = bad || "Línea " + (i + 1) + ': usa el formato "Nombre, hosts".'; return; } reqs.push({ nombre: m[1] || "Subred " + (i + 1), hosts: +m[2] }); });
    if (bad) { box.innerHTML = '<p class="hr-err" role="alert">' + esc(bad) + "</p>"; return; }
    if (!reqs.length) { box.innerHTML = ""; return; }
    var v = S.vlsm(ult.red, ult.prefijo, reqs);
    if (v.error) { box.innerHTML = '<p class="hr-err" role="alert">' + esc(v.error) + "</p>"; return; }
    var t = '<table class="ss-tbl ss-lista"><caption class="vh">Subredes VLSM</caption><thead><tr><th scope="col">Nombre</th><th scope="col">Pedidos</th><th scope="col">Red</th><th scope="col">Rango útil</th><th scope="col">Útiles</th></tr></thead><tbody>';
    v.subredes.forEach(function (x) { t += "<tr><th scope=\"row\">" + esc(x.nombre) + "</th><td>" + x.pedidos + "</td><td>" + S.aIp(x.red) + "/" + x.prefijo + "</td><td>" + S.aIp(x.primero) + " – " + S.aIp(x.ultimo) + "</td><td>" + n(x.utiles) + "</td></tr>"; });
    box.innerHTML = t + "</tbody></table><p class=\"nota\">Direcciones libres al final del bloque: " + n(v.libre) + ".</p>";
  }
  inp.addEventListener("input", calcula); $("s-nuevo").addEventListener("change", divide); $("s-vlsm").addEventListener("input", vlsm);
  document.querySelectorAll("[data-ej]").forEach(function (b) { b.addEventListener("click", function () { inp.value = b.getAttribute("data-ej"); calcula(); }); });
  calcula();
})();
