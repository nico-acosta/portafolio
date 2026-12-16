/* Servidor HTTP de juguete (todo ocurre en memoria; no hay red). Sin DOM. */
(function (raiz) {
  "use strict";
  var TEXTOS = { 200: "OK", 201: "Created", 204: "No Content", 301: "Moved Permanently", 304: "Not Modified", 400: "Bad Request", 401: "Unauthorized", 403: "Forbidden", 404: "Not Found", 405: "Method Not Allowed", 409: "Conflict", 415: "Unsupported Media Type", 418: "I'm a teapot", 422: "Unprocessable Content", 429: "Too Many Requests", 500: "Internal Server Error", 503: "Service Unavailable" };
  var EXPLICA = {
    200: "Todo salió bien y la respuesta trae lo que pediste.",
    201: "Se creó un recurso nuevo. Suele traer la cabecera Location con su dirección.",
    204: "Funcionó, pero no hay nada que devolver (típico al borrar).",
    301: "El recurso cambió de dirección para siempre. Mira la cabecera Location y vuelve a pedir ahí.",
    400: "La petición está mal formada (por ejemplo un JSON roto). El problema está en lo que envió el cliente.",
    401: "Falta autenticación o no es válida: el servidor no sabe quién eres.",
    403: "Sabe quién eres, pero no tienes permiso para esto.",
    404: "No existe nada en esa dirección.",
    405: "La ruta existe, pero no acepta ese método. La cabecera Allow dice cuáles sí.",
    409: "Choca con el estado actual (por ejemplo, un dato que debe ser único y ya existe).",
    415: "El servidor no acepta el tipo de contenido enviado (revisa Content-Type).",
    418: "Soy una tetera. Es un código de broma (RFC 2324) y aquí lo usamos de adorno.",
    422: "El JSON está bien escrito, pero los datos no cumplen las reglas (campo faltante o inválido).",
    429: "Demasiadas peticiones en poco tiempo. Espera lo que indica Retry-After.",
    500: "Falló algo dentro del servidor; el cliente no tuvo la culpa.",
    503: "El servidor no puede atender ahora (mantención o sobrecarga). Reintenta más tarde."
  };
  function nuevo() {
    return { usuarios: [{ id: 1, nombre: "Ada", correo: "ada@ejemplo.cl" }, { id: 2, nombre: "Grace", correo: "grace@ejemplo.cl" }], sig: 3, contador: 0, ventana: [] };
  }
  var TOKEN = "abc123";
  function resp(status, cuerpo, cab) { var h = cab || {}; if (cuerpo !== undefined && cuerpo !== null && !h["Content-Type"]) h["Content-Type"] = typeof cuerpo === "string" ? "text/plain" : "application/json"; return { status: status, texto: TEXTOS[status] || "", cabeceras: h, cuerpo: cuerpo === undefined ? null : cuerpo }; }
  function err(status, msg, cab) { return resp(status, { error: msg }, cab); }
  /* req: {metodo, ruta, cabeceras:{}, cuerpo:string}; estado se muta */
  function atiende(est, req) {
    var m = String(req.metodo || "GET").toUpperCase(), ruta = String(req.ruta || "/"), qi = ruta.indexOf("?"), ps = qi < 0 ? ruta : ruta.slice(0, qi), cab = {};
    Object.keys(req.cabeceras || {}).forEach(function (k) { cab[k.toLowerCase()] = req.cabeceras[k]; });
    var cuerpo = req.cuerpo || "", json = null, t = Date.now ? req.ahora || 0 : 0;
    function leeJson() {
      if (!cuerpo.trim()) return { e: err(400, "La petición no trae cuerpo.") };
      if (!/application\/json/i.test(cab["content-type"] || "")) return { e: err(415, "Se esperaba Content-Type: application/json.") };
      try { return { v: JSON.parse(cuerpo) }; } catch (x) { return { e: err(400, "JSON inválido: " + x.message) }; }
    }
    var mm;
    if (ps === "/") return m === "GET" ? resp(200, { mensaje: "Bienvenida/o a la API de práctica", rutas: ["/usuarios", "/usuarios/1", "/login", "/perfil", "/admin", "/viejo", "/cafe", "/limite", "/error", "/mantencion"] }) : met(["GET"]);
    function met(ok) { return err(405, "Método " + m + " no permitido aquí.", { Allow: ok.join(", ") }); }
    if (ps === "/usuarios") {
      if (m === "GET") return resp(200, est.usuarios);
      if (m === "POST") {
        var j = leeJson(); if (j.e) return j.e; var d = j.v;
        if (!d || typeof d !== "object" || !d.nombre || !d.correo) return err(422, "Faltan campos obligatorios: nombre y correo.");
        if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(d.correo)) return err(422, "El correo no tiene un formato válido.");
        if (est.usuarios.some(function (u) { return u.correo === d.correo; })) return err(409, "Ya existe un usuario con ese correo.");
        var u = { id: est.sig++, nombre: String(d.nombre), correo: String(d.correo) }; est.usuarios.push(u); return resp(201, u, { Location: "/usuarios/" + u.id });
      }
      return met(["GET", "POST"]);
    }
    if ((mm = /^\/usuarios\/(\d+)$/.exec(ps))) {
      var id = +mm[1], i = est.usuarios.findIndex(function (u) { return u.id === id; });
      if (["GET", "PUT", "PATCH", "DELETE"].indexOf(m) < 0) return met(["GET", "PUT", "PATCH", "DELETE"]);
      if (i < 0) return err(404, "No existe el usuario " + id + ".");
      if (m === "GET") return resp(200, est.usuarios[i]);
      if (m === "DELETE") { est.usuarios.splice(i, 1); return resp(204); }
      var j2 = leeJson(); if (j2.e) return j2.e; var q = j2.v; if (!q || typeof q !== "object") return err(422, "El cuerpo debe ser un objeto JSON.");
      if (m === "PUT") { if (!q.nombre || !q.correo) return err(422, "PUT reemplaza todo: necesita nombre y correo."); est.usuarios[i] = { id: id, nombre: String(q.nombre), correo: String(q.correo) }; }
      else { if (q.nombre !== undefined) est.usuarios[i].nombre = String(q.nombre); if (q.correo !== undefined) est.usuarios[i].correo = String(q.correo); }
      return resp(200, est.usuarios[i]);
    }
    if (ps === "/login") {
      if (m !== "POST") return met(["POST"]); var j3 = leeJson(); if (j3.e) return j3.e;
      if (j3.v && j3.v.usuario === "ada" && j3.v.clave === "1234") return resp(200, { token: TOKEN, tipo: "Bearer" });
      return err(401, "Usuario o clave incorrectos. Prueba con usuario \"ada\" y clave \"1234\".", { "WWW-Authenticate": "Bearer" });
    }
    if (ps === "/perfil") {
      if (m !== "GET") return met(["GET"]); var a = cab["authorization"] || "";
      if (a !== "Bearer " + TOKEN) return err(401, "Falta el token. Inicia sesión en /login y envía Authorization: Bearer <token>.", { "WWW-Authenticate": "Bearer" });
      return resp(200, { usuario: "ada", rol: "usuaria" });
    }
    if (ps === "/admin") return m === "GET" ? err(403, "Esta zona es solo para administradores.") : met(["GET"]);
    if (ps === "/viejo") return m === "GET" ? resp(301, null, { Location: "/usuarios" }) : met(["GET"]);
    if (ps === "/cafe") return m === "GET" || m === "POST" ? err(418, "No puedo preparar café: soy una tetera.") : met(["GET", "POST"]);
    if (ps === "/error") return m === "GET" ? err(500, "Algo falló dentro del servidor (simulado).") : met(["GET"]);
    if (ps === "/mantencion") return m === "GET" ? err(503, "En mantención, vuelve en unos minutos.", { "Retry-After": "120" }) : met(["GET"]);
    if (ps === "/limite") {
      if (m !== "GET") return met(["GET"]); est.contador++;
      if (est.contador > 3) return err(429, "Superaste el límite de 3 peticiones. Usa «Reiniciar servidor» para empezar de nuevo.", { "Retry-After": "30" });
      return resp(200, { restantes: 3 - est.contador, nota: "Tienes 3 peticiones a /limite; luego recibirás 429." }, { "X-RateLimit-Remaining": String(3 - est.contador) });
    }
    return err(404, "La ruta " + ps + " no existe.");
  }
  function clase(s) { return s >= 500 ? "5xx" : s >= 400 ? "4xx" : s >= 300 ? "3xx" : s >= 200 ? "2xx" : "1xx"; }
  var API = { TEXTOS: TEXTOS, EXPLICA: EXPLICA, nuevo: nuevo, atiende: atiende, clase: clase, TOKEN: TOKEN };
  if (typeof module !== "undefined" && module.exports) module.exports = API; else raiz.ServidorHttp = API;
})(typeof window !== "undefined" ? window : this);
