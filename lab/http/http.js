(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); }, S = ServidorHttp, est = S.nuevo(), hist = [];
  var esc = function (t) { return String(t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var J = "Content-Type: application/json";
  var EJ = [
    { n: "Listar usuarios", m: "GET", r: "/usuarios", h: "", b: "" },
    { n: "Crear usuario", m: "POST", r: "/usuarios", h: J, b: '{\n  "nombre": "Linus",\n  "correo": "linus@ejemplo.cl"\n}' },
    { n: "Crear sin correo", m: "POST", r: "/usuarios", h: J, b: '{\n  "nombre": "Linus"\n}' },
    { n: "JSON roto", m: "POST", r: "/usuarios", h: J, b: '{ "nombre": "Linus", }' },
    { n: "Olvidar Content-Type", m: "POST", r: "/usuarios", h: "", b: '{ "nombre": "Linus", "correo": "l@ejemplo.cl" }' },
    { n: "Ver usuario 1", m: "GET", r: "/usuarios/1", h: "", b: "" },
    { n: "Usuario que no existe", m: "GET", r: "/usuarios/99", h: "", b: "" },
    { n: "Actualizar parcial (PATCH)", m: "PATCH", r: "/usuarios/1", h: J, b: '{ "nombre": "Ada Lovelace" }' },
    { n: "Borrar usuario 2", m: "DELETE", r: "/usuarios/2", h: "", b: "" },
    { n: "Método no permitido", m: "DELETE", r: "/usuarios", h: "", b: "" },
    { n: "Login correcto", m: "POST", r: "/login", h: J, b: '{ "usuario": "ada", "clave": "1234" }' },
    { n: "Perfil sin token", m: "GET", r: "/perfil", h: "", b: "" },
    { n: "Perfil con token", m: "GET", r: "/perfil", h: "Authorization: Bearer abc123", b: "" },
    { n: "Zona de administradores", m: "GET", r: "/admin", h: "", b: "" },
    { n: "Ruta que cambió", m: "GET", r: "/viejo", h: "", b: "" },
    { n: "Límite de peticiones", m: "GET", r: "/limite", h: "", b: "" },
    { n: "Error del servidor", m: "GET", r: "/error", h: "", b: "" },
    { n: "Una tetera", m: "GET", r: "/cafe", h: "", b: "" }
  ];
  var lista = $("h-ej"); EJ.forEach(function (e, i) { var o = document.createElement("option"); o.value = i; o.textContent = e.n + " — " + e.m + " " + e.r; lista.appendChild(o); });
  function cargaEj() { var e = EJ[+lista.value]; $("h-m").value = e.m; $("h-r").value = e.r; $("h-h").value = e.h; $("h-b").value = e.b; }
  function parseCab(txt) { var o = {}, bad = ""; txt.split(/\n/).forEach(function (l, i) { l = l.trim(); if (!l) return; var k = l.indexOf(":"); if (k < 1) { bad = bad || "Cabecera " + (i + 1) + ': usa "Nombre: valor".'; return; } o[l.slice(0, k).trim()] = l.slice(k + 1).trim(); }); return bad ? { error: bad } : { v: o }; }
  function envia() {
    var pc = parseCab($("h-h").value), msg = $("h-aviso");
    if (pc.error) { msg.textContent = pc.error; msg.hidden = false; return; }
    var ruta = $("h-r").value.trim(); if (ruta[0] !== "/") { msg.textContent = 'La ruta debe empezar con "/", por ejemplo /usuarios.'; msg.hidden = false; return; }
    msg.hidden = true;
    var req = { metodo: $("h-m").value, ruta: ruta, cabeceras: pc.v, cuerpo: $("h-b").value };
    var r = S.atiende(est, req), cuerpoTxt = r.cuerpo === null ? "" : (typeof r.cuerpo === "string" ? r.cuerpo : JSON.stringify(r.cuerpo, null, 2));
    var cl = S.clase(r.status), cab = Object.keys(r.cabeceras).map(function (k) { return esc(k) + ": " + esc(r.cabeceras[k]); }).join("\n");
    var rq = req.metodo + " " + req.ruta + " HTTP/1.1\nHost: api.ejemplo.cl" + (Object.keys(pc.v).length ? "\n" + Object.keys(pc.v).map(function (k) { return k + ": " + pc.v[k]; }).join("\n") : "") + (req.cuerpo.trim() ? "\n\n" + req.cuerpo : "");
    $("h-req").textContent = rq;
    $("h-resp").innerHTML = '<div class="hp-estado hp-' + cl + '"><span class="hp-num">' + r.status + '</span><span>' + esc(r.texto) + '</span><span class="hp-cl">' + cl + '</span></div>' +
      '<p class="hp-expl">' + esc(S.EXPLICA[r.status] || "") + '</p>' +
      (r.status === 301 ? '<p><button type="button" class="hr-btn" id="h-sigue">Seguir la redirección a ' + esc(r.cabeceras.Location) + '</button></p>' : "") +
      '<pre class="hp-pre" aria-label="Cabeceras de la respuesta">HTTP/1.1 ' + r.status + " " + esc(r.texto) + (cab ? "\n" + cab : "") + '</pre>' + (cuerpoTxt ? '<pre class="hp-pre" aria-label="Cuerpo de la respuesta">' + esc(cuerpoTxt) + "</pre>" : '<p class="nota">Sin cuerpo en la respuesta.</p>');
    var sg = $("h-sigue"); if (sg) sg.addEventListener("click", function () { $("h-m").value = "GET"; $("h-r").value = r.cabeceras.Location; $("h-h").value = ""; $("h-b").value = ""; envia(); });
    hist.unshift({ m: req.metodo, r: req.ruta, s: r.status }); hist = hist.slice(0, 8);
    $("h-hist").innerHTML = hist.map(function (x) { return '<li><span class="hp-mini hp-' + S.clase(x.s) + '">' + x.s + "</span> " + esc(x.m) + " " + esc(x.r) + "</li>"; }).join("");
    $("h-usuarios").textContent = JSON.stringify(est.usuarios);
  }
  $("h-form").addEventListener("submit", function (e) { e.preventDefault(); envia(); });
  lista.addEventListener("change", cargaEj);
  $("h-reset").addEventListener("click", function () { est = S.nuevo(); hist = []; $("h-hist").innerHTML = ""; $("h-usuarios").textContent = JSON.stringify(est.usuarios); $("h-resp").innerHTML = '<p class="nota">Servidor reiniciado.</p>'; $("h-req").textContent = ""; });
  /* tabla de referencia */
  var ref = [[200, "Éxito"], [201, "Éxito"], [204, "Éxito"], [301, "Redirección"], [400, "Error del cliente"], [401, "Error del cliente"], [403, "Error del cliente"], [404, "Error del cliente"], [405, "Error del cliente"], [409, "Error del cliente"], [415, "Error del cliente"], [418, "Error del cliente"], [422, "Error del cliente"], [429, "Error del cliente"], [500, "Error del servidor"], [503, "Error del servidor"]];
  $("h-ref").innerHTML = ref.map(function (x) { return '<li class="hp-' + S.clase(x[0]) + '"><span class="hp-num">' + x[0] + "</span><span><strong>" + esc(S.TEXTOS[x[0]]) + "</strong> · " + x[1] + "<br>" + esc(S.EXPLICA[x[0]]) + "</span></li>"; }).join("");
  cargaEj(); $("h-usuarios").textContent = JSON.stringify(est.usuarios); envia();
  window.__http = { envia: envia };
})();
