(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var inp = $("cl-in"), ver = $("cl-ver"), medidor = $("cl-medidor"), sal = $("cl-sal"), partesEl = $("cl-partes"), consejos = $("cl-consejos");
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var NOM = { azar: "al azar", comun: "contraseña muy usada", palabra: "palabra común", "palabra-leet": "palabra con cambios (como @ por a)", secuencia: "secuencia", repeticion: "repetición", teclado: "recorrido del teclado", "año": "año" };
  var COLORES = ["#d9453b", "#e6893c", "#d8b72f", "#5aa84a", "#2f9a64"];
  function evalua() {
    var pw = inp.value;
    if (!pw) { medidor.hidden = true; sal.innerHTML = '<p class="hr-notas">Escribe una contraseña para ver cuánto tardaría en romperse. No uses una que uses de verdad si prefieres: prueba con una parecida.</p>'; partesEl.innerHTML = ""; consejos.innerHTML = ""; return; }
    var r = Clave.estima(pw), nv = Clave.nivel(r.bits);
    medidor.hidden = false;
    medidor.innerHTML = '<div class="cl-barras" aria-hidden="true">' + [0, 1, 2, 3, 4].map(function (i) { return '<i style="' + (i <= nv.id ? "background:" + COLORES[nv.id] : "") + '"></i>'; }).join("") + '</div><p class="cl-nivel"><strong>' + nv.txt + '</strong> · ' + Math.round(r.bits) + ' bits de entropía estimada · ' + pw.length + ' caracteres</p>';
    var h = '<dl class="hr-res cl-res">';
    Clave.ESCENARIOS.forEach(function (e) { h += '<div><dt>' + e.nom + '<br><small>' + e.det + '</small></dt><dd>' + Clave.formatea(Clave.segundos(r.bits, e.tasa)) + '</dd></div>'; });
    sal.innerHTML = h + '</dl>';
    partesEl.innerHTML = '<h3>Cómo la vería quien ataca</h3><ul class="cl-lista">' + r.partes.map(function (p) { return '<li class="cl-' + p.tipo + '"><code>' + esc(p.txt) + '</code><span>' + NOM[p.tipo] + '</span><b>' + (p.bits < 10 ? p.bits.toFixed(1).replace(".", ",") : Math.round(p.bits)) + ' bits</b></li>'; }).join("") + '</ul>';
    var c = [], tipos = {}; r.partes.forEach(function (p) { tipos[p.tipo] = (tipos[p.tipo] || 0) + 1; });
    if (tipos.comun) c.push("Está entre las contraseñas más usadas: se prueba en los primeros intentos de cualquier ataque.");
    if (tipos.palabra || tipos["palabra-leet"]) c.push("Contiene palabras del diccionario. Cambiar una letra por un número o símbolo (a por @) casi no ayuda, porque los atacantes también prueban esas variantes.");
    if (tipos.secuencia || tipos.teclado) c.push("Tiene secuencias o recorridos del teclado (123, abc, qwerty): son de las primeras cosas que se prueban.");
    if (tipos.repeticion) c.push("Repite el mismo carácter: agrega muy poca seguridad.");
    if (tipos["año"]) c.push("Incluir un año (como un cumpleaños o 2024) es muy predecible.");
    if (pw.length < 12) c.push("Es corta. La longitud pesa más que mezclar símbolos: apunta a 14 caracteres o más.");
    if (r.bits >= 60 && !c.length) c.push("Se ve bien. Lo más importante ahora: que sea única (que no la repitas en otros sitios) y activar la verificación en dos pasos.");
    consejos.innerHTML = c.length ? '<h3>Qué mejorar</h3><ul class="hr-notas">' + c.map(function (t) { return "<li>" + t + "</li>"; }).join("") + '</ul>' : "";
  }
  inp.addEventListener("input", evalua);
  ver.addEventListener("click", function () { var o = inp.type === "password"; inp.type = o ? "text" : "password"; ver.textContent = o ? "Ocultar" : "Mostrar"; ver.setAttribute("aria-pressed", o ? "true" : "false"); });
  document.querySelectorAll("[data-ej]").forEach(function (b) { b.addEventListener("click", function () { inp.value = b.dataset.ej; inp.type = "text"; ver.textContent = "Ocultar"; ver.setAttribute("aria-pressed", "true"); evalua(); }); });

  /* ---------- Generador ---------- */
  var tabs = document.querySelectorAll("[data-gen]"), pF = $("cl-g-frase"), pA = $("cl-g-azar"), out = $("cl-out"), info = $("cl-out-info"), modo = "frase";
  function genera() {
    var r;
    if (modo === "frase") r = Clave.frase(+$("cl-n").value, $("cl-sep").value === "esp" ? " " : $("cl-sep").value, $("cl-may").checked, $("cl-num").checked);
    else r = Clave.claveAzar(+$("cl-largo").value, { min: $("cl-min").checked, may: $("cl-mayus").checked, num: $("cl-nums").checked, sim: $("cl-sim").checked });
    out.textContent = r.txt || "Elige al menos un tipo de carácter";
    var s = Clave.formatea(Clave.segundos(r.bits, 1e10));
    info.textContent = r.txt ? "Al menos " + Math.round(r.bits) + " bits. " + (modo === "frase" ? "Aun si quien ataca conociera la lista de " + Clave.TAM_LISTA + " palabras, tendría que probar unas 2^" + Math.round(r.bits) + " combinaciones. " : "") + "Con un hash rápido a 10.000 millones por segundo: " + s + "." : "";
  }
  tabs.forEach(function (t) { t.addEventListener("click", function () { modo = t.dataset.gen; tabs.forEach(function (x) { x.setAttribute("aria-selected", x === t ? "true" : "false"); }); pF.hidden = modo !== "frase"; pA.hidden = modo !== "azar"; genera(); }); });
  ["cl-n", "cl-sep", "cl-may", "cl-num", "cl-largo", "cl-min", "cl-mayus", "cl-nums", "cl-sim"].forEach(function (id) { $(id).addEventListener("input", function () { var o = $(id.replace(/^cl-/, "cl-") + "-o"); if (o) o.textContent = $(id).value; genera(); }); });
  $("cl-otra").addEventListener("click", genera);
  $("cl-copia").addEventListener("click", function () {
    var t = out.textContent, b = $("cl-copia");
    function ok() { b.textContent = "Copiada"; setTimeout(function () { b.textContent = "Copiar"; }, 1500); }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(ok, function () {});
    else { var ta = document.createElement("textarea"); ta.value = t; document.body.appendChild(ta); ta.select(); try { document.execCommand("copy"); ok(); } catch (e) {} document.body.removeChild(ta); }
  });
  $("cl-prueba").addEventListener("click", function () { inp.value = out.textContent; inp.type = "text"; ver.textContent = "Ocultar"; ver.setAttribute("aria-pressed", "true"); evalua(); inp.scrollIntoView({ block: "center" }); });
  genera(); evalua();
  window.__cl = { evalua: evalua, genera: genera };
})();
