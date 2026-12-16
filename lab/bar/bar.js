(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); }, D = BarDatos, B = Bar;
  var esc = function (t) { return String(t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var norm = function (s) { return s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, ""); };
  var guarda = function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  var carga = function (k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
  var st = { filtro: "todos", q: "", unidad: carga("bar-unidad", "ml"), vasos: 1, jarra: false, tengo: carga("bar-tengo", []), ver: null };
  if (["ml", "cl", "oz", "cda", "partes"].indexOf(st.unidad) < 0) st.unidad = "ml";
  if (!Array.isArray(st.tengo)) st.tengo = [];
  var rec = function (id) { return D.REC.filter(function (r) { return r.id === id; })[0]; };
  var n1 = function (x, d) { return x.toLocaleString("es-CL", { maximumFractionDigits: d === undefined ? 1 : d }); };
  function frac(x) { var e = Math.floor(x), r = x - e, f = Math.round(r * 4) / 4, t = ["", "¼", "½", "¾"][Math.round(f * 4) % 4]; if (Math.round(f * 4) === 4) { e += 1; t = ""; } return (e || !t ? e : "") + t || "0"; }
  function fmt(ml, base) {
    switch (st.unidad) {
      case "cl": return n1(ml / 10) + " cl";
      case "oz": return frac(ml / B.OZ) + " oz";
      case "cda": return frac(ml / B.CDA) + " cdas";
      case "partes": return n1(ml / base) + (ml / base === 1 ? " parte" : " partes");
      default: return ml >= 1000 ? n1(ml / 1000, 2) + " L" : (ml < 10 ? n1(ml) : n1(Math.round(ml))) + " ml";
    }
  }
  /* ---------- listado ---------- */
  var FILTROS = [["todos", "Todos"], ["chile", "Chilenos"], ["sin", "Sin alcohol"], ["Pisco", "Pisco"], ["Ron", "Ron"], ["Gin", "Gin"], ["Whisky", "Whisky"], ["Vodka", "Vodka"], ["Tequila", "Tequila"], ["Vino", "Vino"]];
  $("b-filtros").innerHTML = FILTROS.map(function (f) { return '<button type="button" class="b-chip" data-f="' + f[0] + '" aria-pressed="' + (f[0] === "todos") + '">' + f[1] + "</button>"; }).join("");
  function pasa(r) {
    if (st.filtro === "chile" && !r.chile) return false; if (st.filtro === "sin" && !r.sin) return false;
    if (["Pisco", "Ron", "Gin", "Whisky", "Vodka", "Tequila", "Vino"].indexOf(st.filtro) >= 0 && r.base !== st.filtro) return false;
    if (st.q) { var h = norm(r.n + " " + r.base + " " + r.ing.map(function (x) { return D.ING[x[0]][0]; }).join(" ")); if (h.indexOf(norm(st.q)) < 0) return false; }
    return true;
  }
  function tarjeta(r, extra) {
    var a = B.abv(r), f = B.fuerza(r);
    return '<li><button type="button" class="b-card" data-id="' + r.id + '"><span class="b-nom">' + esc(r.n) + '</span><span class="b-meta">' + esc(r.base) + " · " + (a < 0.5 ? "sin alcohol" : n1(a, 0) + " % alc.") + '</span><span class="b-tag f-' + f.split(" ")[0].toLowerCase() + '">' + f + "</span>" + (extra ? '<span class="b-extra">' + extra + "</span>" : "") + "</button></li>";
  }
  function lista() {
    var rs = D.REC.filter(pasa).sort(function (a, b) { return a.n.localeCompare(b.n, "es"); });
    $("b-lista").innerHTML = rs.map(function (r) { return tarjeta(r); }).join("") || "";
    $("b-vacio").hidden = rs.length > 0; $("b-cuenta").textContent = rs.length + (rs.length === 1 ? " trago" : " tragos");
  }
  /* ---------- detalle ---------- */
  function detalle() {
    var r = rec(st.ver); if (!r) return;
    var L = B.escala(r, st.vasos), base = B.minLiquido(L), a = B.abv(r), f = B.fuerza(r), agua = B.aguaJarra(r, st.vasos), tot = B.volumenFinal(r) * st.vasos;
    var h = '<button type="button" class="hr-btn b-volver" id="b-volver">← Volver</button><h3 class="b-titulo">' + esc(r.n) + '</h3><p class="b-sub">' + esc(r.base) + " · " + esc(r.tec.charAt(0).toUpperCase() + r.tec.slice(1)) + (r.chile ? " · Chileno" : "") + (r.sin ? " · Sin alcohol" : "") + "</p>";
    h += '<div class="b-ctl"><div class="b-vasos"><span id="b-vl">Vasos</span><div role="group" aria-labelledby="b-vl"><button type="button" class="hr-btn" id="b-menos" aria-label="Un vaso menos">−</button><input id="b-nv" type="number" inputmode="numeric" min="1" max="100" value="' + st.vasos + '" aria-label="Cantidad de vasos"><button type="button" class="hr-btn" id="b-mas" aria-label="Un vaso más">+</button></div></div>' +
      '<label class="b-un"><span>Unidad</span><select id="b-unidad"><option value="ml">Mililitros (ml)</option><option value="cl">Centilitros (cl)</option><option value="oz">Onzas (oz)</option><option value="cda">Cucharadas soperas</option><option value="partes">Partes</option></select></label>' +
      ((r.tec === "agitado" || r.tec === "mezclado") && st.vasos > 1 ? '<label class="b-chk"><input type="checkbox" id="b-jarra"' + (st.jarra ? " checked" : "") + '> Preparar en jarra (sin hielo)</label>' : "") + "</div>";
    h += '<table class="b-tbl"><caption class="vh">Ingredientes para ' + st.vasos + (st.vasos === 1 ? " vaso" : " vasos") + '</caption><thead><tr><th scope="col">Ingrediente</th><th scope="col">Cantidad</th></tr></thead><tbody>';
    L.forEach(function (x) {
      var q = x.contado ? n1(x.cant, 0) + " " + (x.cant === 1 ? x.etiqueta[0] : x.etiqueta[1]) : fmt(x.cant, base);
      h += "<tr><th scope=\"row\">" + (x.contado ? "" : esc(x.nombre)) + (x.contado ? esc(x.nombre) : "") + (x.op ? ' <small class="b-op">(opcional)</small>' : "") + "</th><td>" + q + "</td></tr>";
    });
    if (st.jarra && agua > 0) h += '<tr class="b-ag"><th scope="row">Agua fría (reemplaza al hielo del agitado)</th><td>' + fmt(agua, base) + "</td></tr>";
    h += "</tbody></table>";
    if (st.unidad === "partes") h += '<p class="nota">"1 parte" equivale al ingrediente más pequeño de la receta; usa cualquier medida (un vasito, una taza) como parte.</p>';
    h += '<dl class="hr-res b-datos"><div><dt>Volumen final por vaso</dt><dd>' + n1(Math.round(B.volumenFinal(r))) + ' <small>ml</small></dd></div><div><dt>Fuerza</dt><dd>' + f + "<br><small>" + (a < 0.5 ? "sin alcohol" : "≈ " + n1(a, 0) + " % alc. vol.") + "</small></dd></div>" +
      (a >= 0.5 ? "<div><dt>Alcohol puro por vaso</dt><dd>" + n1(B.gramosAlcohol(r), 0) + " <small>g</small></dd></div>" : "") + (st.vasos > 1 ? "<div><dt>Total preparado</dt><dd>" + (tot >= 1000 ? n1(tot / 1000, 2) + " <small>L</small>" : n1(Math.round(tot)) + " <small>ml</small>") + "</dd></div>" : "") + "</dl>";
    h += '<h4>Preparación</h4><ol class="b-pasos">' + r.pasos.map(function (p) { return "<li>" + esc(p) + "</li>"; }).join("") + "</ol>";
    h += '<p class="b-ficha"><strong>Vaso:</strong> ' + esc(r.vaso) + "<br><strong>Hielo:</strong> " + esc(r.hielo) + (r.deco ? "<br><strong>Decoración:</strong> " + esc(r.deco) : "") + "</p>";
    if (r.nota) h += '<p class="b-notar">' + esc(r.nota) + "</p>";
    if (a >= 0.5) h += '<p class="b-aviso">Solo para mayores de 18 años. Si bebes, hazlo con moderación y no manejes. La graduación es una estimación.</p>';
    $("b-detalle").innerHTML = h; $("b-unidad").value = st.unidad;
    $("b-volver").addEventListener("click", volver);
    $("b-menos").addEventListener("click", function () { cambiaVasos(st.vasos - 1); }); $("b-mas").addEventListener("click", function () { cambiaVasos(st.vasos + 1); });
    $("b-nv").addEventListener("change", function () { cambiaVasos(parseInt(this.value, 10)); });
    $("b-unidad").addEventListener("change", function () { st.unidad = this.value; guarda("bar-unidad", st.unidad); detalle(); $("b-unidad").focus(); });
    var j = $("b-jarra"); if (j) j.addEventListener("change", function () { st.jarra = this.checked; detalle(); $("b-jarra").focus(); });
  }
  function cambiaVasos(n) { if (!(n >= 1)) n = 1; if (n > 100) n = 100; st.vasos = n; if (n === 1) st.jarra = false; var foco = document.activeElement && document.activeElement.id; detalle(); if (foco && $(foco)) $(foco).focus(); }
  function abre(id, push) {
    st.ver = id; st.vasos = 1; st.jarra = false; $("b-vistas").dataset.v = "det"; document.querySelectorAll(".b-tab").forEach(function (t) { t.hidden = true; });
    $("b-detalle").hidden = false; $("b-lista-vista").hidden = true; $("b-pr-vista").hidden = true; detalle(); if (push !== false) history.pushState({ id: id }, "", "#" + id);
    var t = $("b-detalle").querySelector(".b-titulo"); if (t) { t.setAttribute("tabindex", "-1"); t.focus({ preventScroll: true }); } window.scrollTo(0, $("b-vistas").offsetTop - 70);
    document.title = rec(id).n + " · Bar en casa";
  }
  function volver(noPop) { if (noPop !== true && history.state && history.state.id) { history.back(); return; } cierra(); }
  function cierra() { st.ver = null; $("b-detalle").hidden = true; document.querySelectorAll(".b-tab").forEach(function (t) { t.hidden = false; }); muestraTab(st.tab || "tragos"); document.title = "Bar en casa"; }
  window.addEventListener("popstate", function () { var id = (location.hash || "").slice(1); if (id && rec(id)) abre(id, false); else cierra(); });
  /* ---------- pestañas ---------- */
  function muestraTab(t) {
    st.tab = t; $("b-lista-vista").hidden = t !== "tragos"; $("b-pr-vista").hidden = t !== "preparar";
    document.querySelectorAll(".b-tab").forEach(function (b) { var on = b.dataset.t === t; b.setAttribute("aria-selected", on); b.tabIndex = on ? 0 : -1; });
  }
  document.querySelectorAll(".b-tab").forEach(function (b) { b.addEventListener("click", function () { muestraTab(b.dataset.t); }); b.addEventListener("keydown", function (e) { if (e.key === "ArrowRight" || e.key === "ArrowLeft") { var o = document.querySelector('.b-tab:not([data-t="' + b.dataset.t + '"])'); o.click(); o.focus(); } }); });
  /* ---------- mi bar ---------- */
  function chequeos() {
    var grupos = {}, orden = ["Destilados", "Licores y vinos", "Jugos y frutas", "Mezclas", "Dulces y otros"];
    Object.keys(D.ING).forEach(function (id) { (grupos[D.ING[id][2]] = grupos[D.ING[id][2]] || []).push(id); });
    $("b-ing").innerHTML = orden.map(function (g) { return '<fieldset class="b-grupo"><legend>' + g + "</legend>" + grupos[g].sort(function (a, b) { return D.ING[a][0].localeCompare(D.ING[b][0], "es"); }).map(function (id) { return '<label><input type="checkbox" value="' + id + '"' + (st.tengo.indexOf(id) >= 0 ? " checked" : "") + "> " + esc(D.ING[id][0]) + "</label>"; }).join("") + "</fieldset>"; }).join("");
    $("b-ing").addEventListener("change", function (e) { var v = e.target.value; if (e.target.checked) { if (st.tengo.indexOf(v) < 0) st.tengo.push(v); } else st.tengo = st.tengo.filter(function (x) { return x !== v; }); guarda("bar-tengo", st.tengo); preparar(); });
  }
  function preparar() {
    var c = B.coincidencias(st.tengo), h = "";
    $("b-pr-n").textContent = st.tengo.length ? st.tengo.length + (st.tengo.length === 1 ? " ingrediente marcado" : " ingredientes marcados") : "Marca lo que tienes en casa";
    if (!st.tengo.length) { $("b-pr-res").innerHTML = '<p class="nota">Marca arriba los ingredientes que tienes y aquí aparecerán los tragos que puedes preparar y los que te falta un solo ingrediente.</p>'; return; }
    h += "<h3>Puedes preparar ahora (" + c.ok.length + ")</h3>" + (c.ok.length ? '<ul class="b-lista">' + c.ok.map(function (r) { return tarjeta(r); }).join("") + "</ul>" : '<p class="nota">Todavía ninguno completo. Mira los que te falta uno.</p>');
    var f1 = c.falta1.sort(function (a, b) { return a.r.n.localeCompare(b.r.n, "es"); });
    h += "<h3>Te falta solo uno (" + f1.length + ")</h3>" + (f1.length ? '<ul class="b-lista">' + f1.map(function (x) { return tarjeta(x.r, "Falta: " + esc(D.ING[x.falta[0]][0])); }).join("") + "</ul>" : '<p class="nota">Ninguno por ahora.</p>');
    $("b-pr-res").innerHTML = h;
  }
  $("b-limpia").addEventListener("click", function () { st.tengo = []; guarda("bar-tengo", []); $("b-ing").querySelectorAll("input").forEach(function (i) { i.checked = false; }); preparar(); });
  $("b-basico").addEventListener("click", function () { st.tengo = ["pisco", "limon", "almibar", "cola", "tonica", "soda", "ron_b", "lima", "menta", "vino_tinto", "azucar"]; guarda("bar-tengo", st.tengo); $("b-ing").querySelectorAll("input").forEach(function (i) { i.checked = st.tengo.indexOf(i.value) >= 0; }); preparar(); });
  /* ---------- eventos ---------- */
  document.addEventListener("click", function (e) { var c = e.target.closest(".b-card"); if (c) abre(c.dataset.id); });
  $("b-filtros").addEventListener("click", function (e) { var b = e.target.closest("button"); if (!b) return; st.filtro = b.dataset.f; document.querySelectorAll(".b-chip").forEach(function (x) { x.setAttribute("aria-pressed", x === b); }); lista(); });
  $("b-q").addEventListener("input", function () { st.q = this.value.trim(); lista(); });
  chequeos(); lista(); preparar(); muestraTab("tragos");
  var h0 = (location.hash || "").slice(1); if (h0 && rec(h0)) abre(h0, false);
  window.__bar = { st: st, abre: abre };
})();
