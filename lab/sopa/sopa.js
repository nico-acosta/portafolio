(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var KEY = "lab-sopa-v1";

  var TEMAS = {
    automatizacion: { n: "Automatización", w: ["PLC", "Sensor", "Relé", "Motor", "Escalera", "Contactor", "Válvula", "Actuador", "Temporizador", "Contador", "Variador", "SCADA", "PID", "Robot", "Control", "Señal", "Lazo", "Pulsador", "Bobina", "Neumático", "Servo", "Encoder", "Alarma", "Proceso", "Enlace", "Siemens"] },
    electronica: { n: "Electrónica", w: ["Resistencia", "Condensador", "Diodo", "Transistor", "Bobina", "Voltaje", "Corriente", "Tierra", "Circuito", "Fusible", "LED", "Placa", "Soldadura", "Ohm", "Vatio", "Frecuencia", "Tensión", "Potencia", "Cable", "Switch", "Cobre", "Onda", "Carga", "Chip"] },
    programacion: { n: "Programación", w: ["Variable", "Función", "Bucle", "Arreglo", "Clase", "Objeto", "Servidor", "Cliente", "Base", "Datos", "Algoritmo", "Compilador", "Depurar", "Puerto", "Red", "API", "Git", "Código", "Lenguaje", "Memoria", "Hilo", "Cadena", "Entero", "Script", "Rust"] },
    chile: { n: "Chile", w: ["Santiago", "Rancagua", "Valparaíso", "Atacama", "Patagonia", "Andes", "Pacífico", "Arica", "Temuco", "Empanada", "Cueca", "Huaso", "Copihue", "Cóndor", "Puma", "Huemul", "Mapocho", "Maule", "Chiloé", "Antofagasta", "Pehuén", "Sopaipilla", "Rodeo", "Lago", "Volcán", "Desierto"] },
    animales: { n: "Animales", w: ["Perro", "Gato", "Caballo", "Delfín", "Tortuga", "Elefante", "León", "Jirafa", "Águila", "Pingüino", "Ballena", "Zorro", "Lobo", "Oso", "Conejo", "Ardilla", "Tiburón", "Cebra", "Búho", "Mono", "Pulpo", "Rana", "Halcón", "Gaviota"] }
  };
  var DIRS = [
    [[0, 1], [1, 0]],
    [[0, 1], [1, 0], [1, 1], [-1, 1]],
    [[0, 1], [1, 0], [1, 1], [-1, 1], [0, -1], [-1, 0], [-1, -1], [1, -1]]
  ];
  var CUANTAS = { 10: 8, 12: 10, 15: 14 };
  var COLORES = ["#f4c7c3", "#c6dcf5", "#cdeac0", "#f7e0a3", "#dcc8f0", "#bfe8e4", "#f5cfae", "#d3d9ee", "#e6f0b3", "#efc3dc", "#c1e1ee", "#e9d6bd", "#c9e8d2", "#f3ccd6"];
  var LETRAS = "AAAAAAAAEEEEEEEEOOOOOOOIIIIIISSSSSSNNNNNRRRRRLLLLTTTTDDDCCCUUUMMPPBGVHFQYJZXK";

  function norm(w) { return w.toUpperCase().replace(/Ñ/g, "\u0001").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/\u0001/g, "Ñ"); }
  function rnd(n) { return Math.floor(Math.random() * n); }
  function mezclar(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = rnd(i + 1), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  var G = null, timer = 0, t0 = 0, activo = false, sel = null;

  function generar(palabras, N, dirs) {
    for (var intento = 0; intento < 40; intento++) {
      var g = [], i, ok = true, puestas = [];
      for (i = 0; i < N * N; i++) g.push("");
      var orden = palabras.slice().sort(function (a, b) { return b.key.length - a.key.length; });
      for (var p = 0; p < orden.length && ok; p++) {
        var w = orden[p], L = w.key.length, hecho = false;
        for (var k = 0; k < 300 && !hecho; k++) {
          var d = dirs[rnd(dirs.length)], r = rnd(N), c = rnd(N), er = r + d[0] * (L - 1), ec = c + d[1] * (L - 1);
          if (er < 0 || er >= N || ec < 0 || ec >= N) continue;
          var fit = true;
          for (i = 0; i < L; i++) { var v = g[(r + d[0] * i) * N + c + d[1] * i]; if (v && v !== w.key.charAt(i)) { fit = false; break; } }
          if (!fit) continue;
          for (i = 0; i < L; i++) g[(r + d[0] * i) * N + c + d[1] * i] = w.key.charAt(i);
          puestas.push({ key: w.key, show: w.show, r: r, c: c, dr: d[0], dc: d[1] }); hecho = true;
        }
        if (!hecho) ok = false;
      }
      if (ok) {
        for (i = 0; i < N * N; i++) if (!g[i]) g[i] = LETRAS.charAt(rnd(LETRAS.length));
        return { grid: g, placed: puestas };
      }
    }
    return null;
  }

  function mejores() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  function claveMejor() { return $("tema").value + "|" + $("tam").value + "|" + $("dif").value; }
  function fmtT(s) { return Math.floor(s / 60) + ":" + ("0" + (s % 60)).slice(-2); }
  function showMejor() { var m = mejores()[claveMejor()]; $("mejor").textContent = m ? fmtT(m) : "—"; }

  function nueva() {
    var N = +$("tam").value, dif = +$("dif").value, tema = TEMAS[$("tema").value], cuantas = CUANTAS[N], res = null;
    var pool = mezclar(tema.w.filter(function (w) { return norm(w).length <= N; }).map(function (w) { return { show: w, key: norm(w) }; }));
    while (!res && cuantas >= 4) { res = generar(pool.slice(0, cuantas), N, DIRS[dif]); if (!res) cuantas--; }
    G = { N: N, grid: res.grid, placed: res.placed, found: {}, nFound: 0, done: false, cheat: false };
    clearInterval(timer); activo = false; t0 = 0; $("tiempo").textContent = "0:00"; sel = null;
    pintar(); lista(); estado(); showMejor(); mensaje("");
  }
  function pintar() {
    var b = $("tablero"), N = G.N, h = "";
    b.style.setProperty("--n", N);
    for (var i = 0; i < N * N; i++) h += '<div class="sp-c" data-i="' + i + '">' + G.grid[i] + "</div>";
    b.innerHTML = h;
  }
  function lista() {
    G.placed.sort(function (a, b) { return a.key < b.key ? -1 : 1; });
    $("lista").innerHTML = G.placed.map(function (p, i) { return '<li data-k="' + p.key + '">' + p.show + "</li>"; }).join("");
  }
  function estado() { $("cuenta").textContent = G.nFound + " / " + G.placed.length; }
  function mensaje(t, gana) { var m = $("msg"); m.textContent = t; m.className = "sp-msg" + (gana ? " gana" : ""); }
  function celdasDe(p) { var a = []; for (var i = 0; i < p.key.length; i++) a.push((p.r + p.dr * i) * G.N + p.c + p.dc * i); return a; }
  function marcar(p, rev) {
    if (G.found[p.key]) return;
    var idx = G.placed.indexOf(p), col = COLORES[idx % COLORES.length], cells = $("tablero").children;
    G.found[p.key] = 1; if (!rev) G.nFound++;
    celdasDe(p).forEach(function (i) { cells[i].style.background = col; cells[i].classList.remove("pista"); if (rev) cells[i].classList.add("rev"); });
    var li = document.querySelector('#lista li[data-k="' + p.key + '"]'); li.classList.add("ok"); if (!rev) li.innerHTML = '<i style="background:' + col + '"></i>' + p.show;
    estado();
  }
  function termina() {
    G.done = true; clearInterval(timer);
    var s = Math.round((Date.now() - t0) / 1000);
    if (G.cheat) { mensaje("Partida terminada con ayuda."); return; }
    var m = mejores(), k = claveMejor(), nuevo = !m[k] || s < m[k];
    if (nuevo) { m[k] = s; try { localStorage.setItem(KEY, JSON.stringify(m)); } catch (e) {} showMejor(); }
    mensaje("¡Completada en " + fmtT(s) + "!" + (nuevo ? " Es tu mejor tiempo." : ""), true);
  }

  // ---------- Selección ----------
  function celdaEn(ev) {
    var r = $("tablero").getBoundingClientRect(), N = G.N;
    var c = Math.floor((ev.clientX - r.left) / (r.width / N)), f = Math.floor((ev.clientY - r.top) / (r.height / N));
    return { r: Math.max(0, Math.min(N - 1, f)), c: Math.max(0, Math.min(N - 1, c)) };
  }
  function linea(a, b) {
    var N = G.N, dr = b.r - a.r, dc = b.c - a.c;
    if (!dr && !dc) return [a.r * N + a.c];
    var st = Math.round(Math.atan2(dr, dc) / (Math.PI / 4)), sr = Math.round(Math.sin(st * Math.PI / 4)), sc = Math.round(Math.cos(st * Math.PI / 4));
    var len = Math.max(0, Math.round((dr * sr + dc * sc) / (sr * sr + sc * sc))), out = [];
    for (var i = 0; i <= len; i++) { var r = a.r + sr * i, c = a.c + sc * i; if (r < 0 || r >= N || c < 0 || c >= N) break; out.push(r * N + c); }
    return out;
  }
  function resaltar(ids) {
    var cells = $("tablero").children;
    for (var i = 0; i < cells.length; i++) cells[i].classList.remove("sel");
    ids.forEach(function (i) { cells[i].classList.add("sel"); });
  }
  var board = $("tablero");
  board.addEventListener("pointerdown", function (ev) {
    if (!G || G.done) return; ev.preventDefault();
    try { board.setPointerCapture(ev.pointerId); } catch (e) {}
    if (!activo) { activo = true; t0 = Date.now(); timer = setInterval(function () { $("tiempo").textContent = fmtT(Math.round((Date.now() - t0) / 1000)); }, 250); }
    var c = celdaEn(ev); sel = { a: c, ids: [c.r * G.N + c.c] }; resaltar(sel.ids);
    document.querySelectorAll(".sp-c.pista").forEach(function (x) { x.classList.remove("pista"); });
  });
  board.addEventListener("pointermove", function (ev) {
    if (!sel) return; sel.ids = linea(sel.a, celdaEn(ev)); resaltar(sel.ids);
  });
  function fin() {
    if (!sel) return;
    var ids = sel.ids; sel = null; resaltar([]);
    if (ids.length < 2) return;
    var w = ids.map(function (i) { return G.grid[i]; }).join(""), rv = w.split("").reverse().join(""), hit = null;
    G.placed.forEach(function (p) { if (!G.found[p.key] && (p.key === w || p.key === rv)) hit = p; });
    if (hit) { marcar(hit); mensaje("¡" + hit.show + "!"); if (G.nFound === G.placed.length) termina(); }
    else mensaje("Ahí no hay ninguna palabra de la lista.");
  }
  board.addEventListener("pointerup", fin);
  board.addEventListener("pointercancel", function () { sel = null; resaltar([]); });

  $("b-pista").addEventListener("click", function () {
    if (!G || G.done) return;
    var pend = G.placed.filter(function (p) { return !G.found[p.key]; }); if (!pend.length) return;
    var p = pend[rnd(pend.length)]; G.cheat = true;
    document.querySelectorAll(".sp-c.pista").forEach(function (x) { x.classList.remove("pista"); });
    $("tablero").children[p.r * G.N + p.c].classList.add("pista");
    mensaje("Una pista: «" + p.show + "» empieza en la celda marcada.");
  });
  $("b-rev").addEventListener("click", function () {
    if (!G || G.done) return; G.cheat = true;
    G.placed.forEach(function (p) { marcar(p, true); });
    G.done = true; clearInterval(timer); mensaje("Todas las palabras reveladas.");
  });
  $("b-nuevo").addEventListener("click", nueva);
  ["tema", "tam", "dif"].forEach(function (id) { $(id).addEventListener("change", nueva); });

  $("tema").innerHTML = Object.keys(TEMAS).map(function (k) { return '<option value="' + k + '">' + TEMAS[k].n + "</option>"; }).join("");
  nueva();
  window.__sp = { get G() { return G; }, nueva: nueva, generar: generar, norm: norm, TEMAS: TEMAS, DIRS: DIRS, CUANTAS: CUANTAS };
})();
