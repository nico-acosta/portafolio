(function (raiz) {
  "use strict";
  var D = raiz.SiembraDatos || require("./datos.js");
  var MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
  var CORTO = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];
  /* "7-9" -> meses 7,8,9. "12-4" da vuelta de año. "2-5,8-9" son dos tramos. */
  function parsea(s) {
    var m = []; for (var i = 0; i < 12; i++) m.push(false);
    if (!s) return m;
    s.split(",").forEach(function (tr) {
      var p = tr.split("-"), a = +p[0], b = p.length > 1 ? +p[1] : a, k = a;
      for (var n = 0; n < 13; n++) { m[(k - 1) % 12] = true; if (k % 12 === b % 12) break; k++; }
    });
    return m;
  }
  function desplaza(m, k) { var r = []; for (var i = 0; i < 12; i++) r.push(m[((i - k) % 12 + 12) % 12]); return r; }
  /* Desplazamiento en meses respecto de la zona central, por tipo de cultivo */
  var DESPL = {
    norte: { calor: -1, frio: 1, neutro: 0 },
    central: { calor: 0, frio: 0, neutro: 0 },
    centrosur: { calor: 1, frio: -1, neutro: 0 },
    sur: { calor: 2, frio: -1, neutro: 1 }
  };
  /* Zona austral: ventanas propias (primavera y verano) porque el desplazamiento no sirve en un verano tan corto */
  var AUSTRAL = {
    papa: { d: "10-11", c: "2-4" }, lechuga: { a: "8-10", t: "10-12", c: "12-3" }, acelga: { d: "10-12", c: "1-4" }, espinaca: { d: "9-12", c: "11-3" },
    cilantro: { d: "10-12", c: "12-3" }, perejil: { d: "10-11", c: "1-4" }, rabanito: { d: "9-12", c: "11-3" }, zanahoria: { d: "10-11", c: "2-4" },
    betarraga: { d: "10-11", c: "3-4" }, ajo: { d: "4-5", c: "1-2" }, cebolla: { a: "8-9", t: "10-11", c: "2-4" }, cebollin: { a: "9-10", t: "11-12", c: "2-5" },
    haba: { d: "9-11", c: "2-4" }, arveja: { d: "9-11", c: "1-3" }, brocoli: { a: "8-9", t: "10-11", c: "1-3" }, coliflor: { a: "8-9", t: "10-11", c: "2-4" },
    repollo: { a: "8-9", t: "10-11", c: "2-5" }, frutilla: { t: "10-11", c: "1-3" },
    /* solo con invernadero */
    tomate: { a: "9-10", t: "11-12", c: "2-5", inv: true }, pimenton: { a: "9", t: "11", c: "2-5", inv: true }, pepino: { d: "11-12", c: "2-4", inv: true },
    albahaca: { a: "10-11", t: "12", c: "2-4", inv: true }, zapalloit: { d: "11-12", c: "2-4", inv: true }
  };
  var INVERNADERO = { norte: [], central: [], centrosur: [], sur: ["tomate", "pimenton", "pepino", "albahaca", "zapallo", "choclo"], austral: [] };
  var NO_RECOMENDADO = { austral: ["zapallo", "choclo", "pgreen"] };

  function calendario(c, zona) {
    var r = { d: parsea(c.d), a: parsea(c.a), t: parsea(c.t), c: parsea(c.c), inv: false, no: false };
    if (zona === "austral") {
      if ((NO_RECOMENDADO.austral || []).indexOf(c.id) >= 0) { r.d = parsea(""); r.a = parsea(""); r.t = parsea(""); r.c = parsea(""); r.no = true; return r; }
      var o = AUSTRAL[c.id]; if (o) { r.d = parsea(o.d); r.a = parsea(o.a); r.t = parsea(o.t); r.c = parsea(o.c); r.inv = !!o.inv; }
      return r;
    }
    var k = DESPL[zona][c.tipo];
    ["d", "a", "t", "c"].forEach(function (f) { r[f] = desplaza(r[f], k); });
    r.inv = (INVERNADERO[zona] || []).indexOf(c.id) >= 0;
    return r;
  }
  /* Qué se puede hacer con un cultivo en un mes (0 a 11) */
  function acciones(cal, mes) {
    var a = []; if (cal.d[mes]) a.push("Sembrar directo"); if (cal.a[mes]) a.push("Almácigo"); if (cal.t[mes]) a.push("Trasplantar"); if (cal.c[mes]) a.push("Cosechar");
    return a;
  }
  var API = { MESES: MESES, CORTO: CORTO, parsea: parsea, desplaza: desplaza, calendario: calendario, acciones: acciones, CULTIVOS: D.CULTIVOS, ZONAS: D.ZONAS };
  if (typeof module !== "undefined" && module.exports) { module.exports = API; return; }
  raiz.Siembra = API;

  /* ---------- Interfaz ---------- */
  var $ = function (id) { return document.getElementById(id); };
  var selZ = $("si-zona"), selM = $("si-mes"), busca = $("si-q"), selG = $("si-grupo"), hoy = $("si-hoy"), cal = $("si-cal"), desc = $("si-zdesc");
  var GRUPOS = { todos: "Todo", hoja: "Hojas", fruto: "Frutos", raiz: "Raíces", bulbo: "Bulbos", legumbre: "Legumbres", col: "Coles", hierba: "Hierbas" };
  Object.keys(GRUPOS).forEach(function (k) { var o = document.createElement("option"); o.value = k; o.textContent = GRUPOS[k]; selG.appendChild(o); });
  D.ZONAS.forEach(function (z) { var o = document.createElement("option"); o.value = z.id; o.textContent = z.n; if (z.id === "central") o.selected = true; selZ.appendChild(o); });
  MESES.forEach(function (m, i) { var o = document.createElement("option"); o.value = i; o.textContent = m.charAt(0).toUpperCase() + m.slice(1); selM.appendChild(o); });
  selM.value = new Date().getMonth();
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  function lista() {
    var z = selZ.value, mes = +selM.value, q = busca.value.trim().toLowerCase(), g = selG.value, zz = D.ZONAS.filter(function (x) { return x.id === z; })[0];
    desc.innerHTML = '<strong>' + esc(zz.n) + '.</strong> ' + esc(zz.desc) + ' <span class="si-ej">Ejemplos: ' + esc(zz.ejemplo) + '.</span>';
    var sem = [], cos = [], todo = [];
    D.CULTIVOS.forEach(function (c) {
      if (g !== "todos" && c.g !== g) return; if (q && c.n.toLowerCase().indexOf(q) < 0) return;
      var k = calendario(c, z), a = acciones(k, mes);
      todo.push({ c: c, k: k });
      if (k.no) return;
      var siembra = a.filter(function (x) { return x !== "Cosechar"; });
      if (siembra.length) sem.push({ c: c, k: k, a: siembra });
      if (a.indexOf("Cosechar") >= 0) cos.push({ c: c, k: k, a: ["Cosechar"] });
    });
    function tarj(e) {
      var chips = e.a.map(function (x) { return '<span class="si-chip si-' + x.split(" ")[0].toLowerCase().replace("á", "a") + '">' + x + '</span>'; }).join("");
      return '<li><details><summary><span class="si-nom">' + esc(e.c.n) + '</span>' + chips + (e.k.inv ? '<span class="si-chip si-inv">Invernadero</span>' : "") + '</summary><p><strong>Cuánto tarda:</strong> ' + esc(e.c.dias) + ' días.<br>' + esc(e.c.nota) + '</p></details></li>';
    }
    var h = '<div class="si-col"><h3>Para sembrar o plantar en ' + MESES[mes] + ' <span>(' + sem.length + ')</span></h3>' + (sem.length ? '<ul class="si-lista">' + sem.map(tarj).join("") + '</ul>' : '<p class="hr-notas">No hay cultivos para sembrar este mes con ese filtro en esta zona.</p>') + '</div>';
    h += '<div class="si-col"><h3>Para cosechar en ' + MESES[mes] + ' <span>(' + cos.length + ')</span></h3>' + (cos.length ? '<ul class="si-lista">' + cos.map(tarj).join("") + '</ul>' : '<p class="hr-notas">No hay cosechas típicas este mes con ese filtro.</p>') + '</div>';
    hoy.innerHTML = h;
    /* tabla anual */
    var t = '<table class="si-tabla"><caption class="vh">Calendario de siembra y cosecha por mes</caption><thead><tr><th scope="col">Cultivo</th>';
    CORTO.forEach(function (m, i) { t += '<th scope="col"' + (i === mes ? ' class="si-sel"' : '') + '>' + m + '</th>'; });
    t += '</tr></thead><tbody>';
    todo.forEach(function (e) {
      t += '<tr><th scope="row">' + esc(e.c.n) + (e.k.inv ? ' <small>(invernadero)</small>' : '') + (e.k.no ? ' <small>(no recomendado)</small>' : '') + '</th>';
      for (var i = 0; i < 12; i++) {
        var l = "", cols = [], COL = { S: "#2f7de0", A: "#8a5ad0", T: "#d9822b", C: "#2f9a64" };
        if (e.k.d[i]) l += "S"; if (e.k.a[i]) l += "A"; if (e.k.t[i]) l += "T"; if (e.k.c[i]) l += "C";
        for (var q = 0; q < l.length; q++) cols.push(COL[l.charAt(q)]);
        var bg = cols.length === 1 ? cols[0] : cols.length > 1 ? "linear-gradient(90deg," + cols.map(function (c, j) { return c + " " + (j * 100 / cols.length) + "% " + ((j + 1) * 100 / cols.length) + "%"; }).join(",") + ")" : "";
        t += '<td class="' + (i === mes ? "si-sel " : "") + (l ? "si-x" : "") + '"' + (bg ? ' style="background:' + bg + '"' : "") + (l ? ' title="' + esc(acciones(e.k, i).join(", ")) + '"' : "") + '>' + l + '</td>';
      }
      t += '</tr>';
    });
    t += '</tbody></table>';
    cal.innerHTML = todo.length ? t : '<p class="hr-notas">Ningún cultivo coincide con la búsqueda.</p>';
  }
  [selZ, selM, selG].forEach(function (e) { e.addEventListener("change", lista); }); busca.addEventListener("input", lista);
  lista();
  window.__si = { lista: lista };
})(typeof window !== "undefined" ? window : this);
