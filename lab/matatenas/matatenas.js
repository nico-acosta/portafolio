/* Matatenas: interfaz. Las reglas y la IA viven en motor.js (window.Mat). */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var KEY = "lab-matatenas-v1";

  /* ---------- Guardado ---------- */
  function defecto() {
    return { son: true, vibra: true, cpu: { facil: [0, 0, 0], normal: [0, 0, 0], dificil: [0, 0, 0] },
      pref: { modo: "cpu", nivel: "normal", empieza: "azar", cara: false } };
  }
  function cargar() {
    var d = defecto();
    try {
      var o = JSON.parse(localStorage.getItem(KEY));
      if (o && typeof o === "object") {
        if (typeof o.son === "boolean") d.son = o.son;
        if (typeof o.vibra === "boolean") d.vibra = o.vibra;
        if (o.cpu) for (var k in d.cpu) if (Array.isArray(o.cpu[k]) && o.cpu[k].length === 3) d.cpu[k] = o.cpu[k].map(function (n) { return n | 0; });
        if (o.pref) for (var p in d.pref) if (typeof o.pref[p] === typeof d.pref[p]) d.pref[p] = o.pref[p];
      }
    } catch (e) { /* sin almacenamiento */ }
    return d;
  }
  var SV = cargar();
  function guardar() { try { localStorage.setItem(KEY, JSON.stringify(SV)); } catch (e) { /* nada */ } }

  /* ---------- Sonido ---------- */
  var AC = null;
  function audio() {
    if (!SV.son) return null;
    if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { AC = null; } }
    if (AC && AC.state === "suspended") AC.resume();
    return AC;
  }
  function tono(f0, f1, dur, tipo, vol, retraso) {
    var a = audio(); if (!a) return;
    var t = a.currentTime + (retraso || 0), o = a.createOscillator(), g = a.createGain();
    o.type = tipo; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + dur + 0.02);
  }
  function ruido(dur, vol, f0, f1, retraso) {
    var a = audio(); if (!a) return;
    var t = a.currentTime + (retraso || 0), n = Math.floor(a.sampleRate * dur), b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0);
    for (var i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
    var s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
    s.buffer = b; f.type = "bandpass"; f.Q.value = 0.9;
    f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(a.destination); s.start(t);
  }
  function sTick() { ruido(0.03, 0.22, 2600 + Math.random() * 1500, 900, 0); tono(520 + Math.random() * 260, 300, 0.04, "square", 0.04, 0); }
  function sColoca() { tono(190, 60, 0.18, "sine", 0.55, 0); ruido(0.07, 0.35, 900, 300, 0); }
  function sRompe(n) {
    ruido(0.3, 0.6, 3200, 250, 0); tono(320, 50, 0.3, "sawtooth", 0.16, 0);
    for (var i = 1; i < n && i < 3; i++) ruido(0.2, 0.4, 2500, 300, 0.07 * i);
  }
  function sGana() { [523, 659, 784, 1047].forEach(function (f, i) { tono(f, f, 0.22, "triangle", 0.28, i * 0.11); }); }
  function sPierde() { [330, 262, 196].forEach(function (f, i) { tono(f, f * 0.97, 0.3, "sawtooth", 0.12, i * 0.16); }); }
  function vib(p) { if (SV.vibra && navigator.vibrate) { try { navigator.vibrate(p); } catch (e) { /* nada */ } } }

  /* ---------- Dados en el DOM ---------- */
  var PIPS = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
  function pips(el, v) {
    var h = "";
    for (var k = 0; k < 9; k++) h += "<i" + (PIPS[v].indexOf(k) >= 0 ? ' class="on"' : "") + "></i>";
    el.innerHTML = h;
  }
  function crearDado(v, cls) {
    var d = document.createElement("div");
    d.className = "dado v" + v + (cls ? " " + cls : "");
    d.dataset.v = v;
    pips(d, v);
    return d;
  }
  function ponDado(el, v) {
    var r = el.classList.contains("rueda");
    el.className = "dado grande v" + v + (r ? " rueda" : "");
    el.dataset.v = v;
    pips(el, v);
  }
  function div(c) { var d = document.createElement("div"); d.className = c; return d; }

  /* ---------- Partida ---------- */
  var G = null;
  var temporizadores = [];
  function T(fn, ms) { var id = setTimeout(function () { fn(); }, ms); temporizadores.push(id); return id; }
  function limpiarT() { temporizadores.forEach(clearTimeout); temporizadores = []; }

  function nombres() {
    return G.modo === "cpu" ? ["Tú", "Rival"] : ["Jugador 1", "Jugador 2"];
  }

  function construirZona(j) {
    var z = $("zona" + j);
    z.innerHTML = "";
    var inf = j === 0 || G.rot;
    z.className = "mt-zona " + (inf ? "inf" : "sup") + (j === 1 && G.rot ? " inv" : "");
    var cab = div("mt-cab");
    cab.innerHTML = '<span class="mt-nom"></span><b class="mt-tot">0</b>';
    cab.firstChild.textContent = G.nom[j];
    var tab = div("mt-tab");
    var orden = j === 1 && G.rot ? [2, 1, 0] : [0, 1, 2];
    orden.forEach(function (c) {
      var col = document.createElement("button");
      col.type = "button";
      col.className = "mt-col";
      col.dataset.j = j; col.dataset.c = c;
      var p = div("mt-pts"), cels = div("mt-cels");
      for (var i = 0; i < 3; i++) cels.appendChild(div("mt-cel"));
      col.appendChild(p); col.appendChild(cels);
      col.addEventListener("click", function () { clicColumna(j, c); });
      var on = function () { amenaza(j, c, true); }, off = function () { amenaza(j, c, false); };
      col.addEventListener("mouseenter", on); col.addEventListener("mouseleave", off);
      col.addEventListener("focus", on); col.addEventListener("blur", off);
      tab.appendChild(col);
    });
    z.appendChild(cab); z.appendChild(tab);
  }
  function columna(j, c) { return $("zona" + j).querySelector('.mt-col[data-c="' + c + '"]'); }

  /* Resalta los dados del rival que se romperían con el dado actual */
  function amenaza(j, c, on) {
    if (!G || G.fase !== "elige" || j !== G.turno) return;
    var col = columna(1 - j, c);
    if (!col) return;
    [].forEach.call(col.querySelectorAll(".dado"), function (d) {
      d.classList.toggle("amenaza", on && +d.dataset.v === G.dado);
    });
  }

  function pinta(op) {
    op = op || {};
    var t = op.tab || G.tab;
    for (var j = 0; j < 2; j++) {
      var tot = Mat.total(t, j);
      var b = $("zona" + j).querySelector(".mt-tot");
      if (+b.textContent !== tot) {
        b.textContent = tot;
        b.classList.remove("sube"); void b.offsetWidth; b.classList.add("sube");
      }
      for (var c = 0; c < 3; c++) {
        var col = columna(j, c), cels = col.children[1].children, lista = t[j][c];
        var cnt = {};
        lista.forEach(function (v) { cnt[v] = (cnt[v] || 0) + 1; });
        var mult = false;
        for (var i = 0; i < 3; i++) {
          cels[i].innerHTML = "";
          if (lista[i] === undefined) continue;
          var v = lista[i], cls = cnt[v] >= 2 ? "c" + cnt[v] : "";
          if (cnt[v] >= 2) mult = true;
          if (op.nuevo && op.nuevo.j === j && op.nuevo.c === c && op.nuevo.i === i) cls += " cae";
          if (op.rotos && op.rotos.some(function (r) { return r.j === j && r.c === c && r.i === i; })) cls += " rompe";
          if (G.fase === "elige" && j !== G.turno && v === G.dado && !op.nuevo) cls += " igual";
          cels[i].appendChild(crearDado(v, cls));
        }
        var pts = col.children[0];
        pts.textContent = lista.length ? Mat.ptsCol(lista) : "";
        pts.classList.toggle("mult", mult);
        var juega = G.fase === "elige" && j === G.turno && G.humano[j] && lista.length < 3;
        col.disabled = !juega;
        col.classList.toggle("jugable", juega);
        col.classList.toggle("llena", lista.length >= 3);
        col.setAttribute("aria-label", G.nom[j] + ", columna " + (c + 1) + ": " + lista.length + " dados, " + Mat.ptsCol(lista) + " puntos" + (juega ? ". Toca para poner el dado." : ""));
      }
    }
    $("zona0").classList.toggle("activa", G.fase !== "fin" && G.turno === 0);
    $("zona1").classList.toggle("activa", G.fase !== "fin" && G.turno === 1);
  }

  function mensaje(m) { $("g-msg").textContent = m; }

  function siguienteTurno() {
    G.fase = "tira";
    var j = G.turno;
    $("centro").classList.toggle("inv", G.rot && j === 1);
    pinta();
    mensaje(G.modo === "cpu" ? (j === 0 ? "Tu turno" : "Turno del rival") : "Turno de " + G.nom[j]);
    var el = $("dado");
    el.classList.add("rueda");
    var iv = setInterval(function () { ponDado(el, 1 + Math.floor(Math.random() * 6)); sTick(); }, 80);
    temporizadores.push(iv);
    T(function () {
      clearInterval(iv);
      G.dado = Mat.tirar();
      el.classList.remove("rueda");
      ponDado(el, G.dado);
      if (G.humano[j]) {
        G.fase = "elige";
        mensaje(G.modo === "cpu" ? "Tu turno: elige columna" : G.nom[j] + ": elige columna");
        pinta();
      } else {
        G.fase = "piensa";
        mensaje("El rival piensa…");
        pinta();
        T(function () {
          var c = Mat.elegir(Mat.clon(G.tab), j, G.dado, G.nivel);
          juega(j, c);
        }, 650);
      }
    }, 700);
  }

  function clicColumna(j, c) {
    if (!G || G.fase !== "elige" || j !== G.turno || !G.humano[j]) return;
    if (G.tab[j][c].length >= 3) return;
    juega(j, c);
  }

  function chispas(j, c, i) {
    var cel = columna(j, c).children[1].children[i];
    if (!cel) return;
    for (var k = 0; k < 7; k++) {
      var s = document.createElement("span"), a = Math.random() * 6.283, r = 22 + Math.random() * 30;
      s.className = "chispa";
      s.style.setProperty("--x", Math.cos(a) * r + "px");
      s.style.setProperty("--y", Math.sin(a) * r + "px");
      cel.appendChild(s);
      (function (n) { T(function () { if (n.parentNode) n.parentNode.removeChild(n); }, 560); })(s);
    }
  }

  function juega(j, c) {
    G.fase = "anim";
    var v = G.dado, previa = Mat.clon(G.tab), idx = G.tab[j][c].length, rotos = [];
    G.tab[1 - j][c].forEach(function (x, i) { if (x === v) rotos.push({ j: 1 - j, c: c, i: i }); });
    previa[j][c].push(v);
    Mat.colocar(G.tab, j, c, v);
    sColoca(); vib(15);
    var dir = (j === 0 || G.rot) ? -1 : 1;
    $("mesa").style.setProperty("--dir", dir);
    [].forEach.call(document.querySelectorAll(".mt-zona"), function (z) { z.style.setProperty("--dir", (z.classList.contains("inf") ? -1 : 1)); });
    pinta({ tab: previa, nuevo: { j: j, c: c, i: idx } });
    T(function () {
      if (!rotos.length) { T(cierraTurno, 170); return; }
      pinta({ tab: previa, rotos: rotos });
      sRompe(rotos.length); vib([30, 30, 50]);
      rotos.forEach(function (r) { chispas(r.j, r.c, r.i); });
      var m = $("mesa");
      m.classList.remove("tiembla"); void m.offsetWidth; m.classList.add("tiembla");
      T(function () { pinta(); cierraTurno(); }, 460);
    }, 320);
  }

  function cierraTurno() {
    pinta();
    if (Mat.fin(G.tab)) { terminar(); return; }
    G.turno = 1 - G.turno;
    siguienteTurno();
  }

  function terminar() {
    G.fase = "fin";
    pinta();
    var a = Mat.total(G.tab, 0), b = Mat.total(G.tab, 1), g = Mat.ganador(G.tab), tit;
    if (G.modo === "cpu") {
      tit = g === 0 ? "¡Ganaste!" : g === 1 ? "Perdiste" : "Empate";
      SV.cpu[G.nivel][g === 0 ? 0 : g === 1 ? 1 : 2]++;
      guardar();
      if (g === 0) { sGana(); vib([60, 40, 60, 40, 120]); } else if (g === 1) sPierde();
    } else {
      tit = g === -1 ? "Empate" : "Gana " + G.nom[g];
      sGana();
    }
    mensaje(tit);
    T(function () {
      $("f-tit").textContent = tit;
      $("f-pts").textContent = G.nom[0] + " " + a + " · " + G.nom[1] + " " + b;
      $("fin").hidden = false;
      $("f-otra").focus();
      estadisticas();
    }, 700);
  }

  /* ---------- Menú y arranque ---------- */
  function val(n) { var e = document.querySelector('input[name="' + n + '"]:checked'); return e ? e.value : null; }
  function marca(n, v) { var e = document.querySelector('input[name="' + n + '"][value="' + v + '"]'); if (e) e.checked = true; }

  function estadisticas() {
    var m = val("modo"), n = val("nivel"), e = $("mt-stats");
    if (m !== "cpu") { e.textContent = ""; return; }
    var s = SV.cpu[n] || [0, 0, 0];
    e.textContent = s[0] + s[1] + s[2] ? "Nivel " + n.replace("facil", "fácil").replace("dificil", "difícil") + ": " + s[0] + " ganadas · " + s[1] + " perdidas · " + s[2] + " empates" : "";
  }

  function refrescaMenu() {
    var cpu = val("modo") === "cpu";
    $("g-nivel").hidden = !cpu;
    $("f-cara").hidden = cpu;
    $("t-yo").textContent = cpu ? "Yo" : "Jugador 1";
    $("t-rival").textContent = cpu ? "El rival" : "Jugador 2";
    estadisticas();
  }
  function guardaPref() {
    SV.pref = { modo: val("modo"), nivel: val("nivel"), empieza: val("empieza"), cara: $("c-cara").checked };
    guardar();
  }

  function empezar() {
    var modo = val("modo"), emp = val("empieza");
    G = {
      modo: modo, nivel: val("nivel") || "normal", tab: Mat.nuevo(), dado: 1, fase: "tira",
      humano: [true, modo === "2p"], rot: modo === "2p" && $("c-cara").checked
    };
    G.nom = nombres();
    G.turno = emp === "yo" ? 0 : emp === "rival" ? 1 : (Math.random() < 0.5 ? 0 : 1);
    limpiarT();
    $("fin").hidden = true;
    $("g-estado").textContent = modo === "cpu" ? "Contra el computador · " + (G.nivel === "facil" ? "Fácil" : G.nivel === "dificil" ? "Difícil" : "Normal") : "Dos jugadores";
    construirZona(0); construirZona(1);
    $("dado").className = "dado grande vacio";
    $("dado").innerHTML = "";
    audio();
    pinta();
    siguienteTurno();
  }

  function abrir() {
    var e = $("escena");
    if (e.hidden) {
      e.hidden = false;
      document.documentElement.style.overflow = "hidden";
      try { history.pushState({ mt: 1 }, ""); } catch (x) { /* nada */ }
    }
    empezar();
    ajusta();
    var s = $("g-salir"); s.textContent = "Salir"; s.classList.remove("alerta");
  }
  function cerrar() {
    var e = $("escena");
    if (e.hidden) return;
    e.hidden = true;
    document.documentElement.style.overflow = "";
    limpiarT();
    G = null;
    estadisticas();
    if (history.state && history.state.mt) { try { history.back(); } catch (x) { /* nada */ } }
    $("b-jugar").focus();
  }

  var confirmaSalir = null;
  function salir() {
    if (!G || G.fase === "fin") { cerrar(); return; }
    var b = $("g-salir");
    if (confirmaSalir) { clearTimeout(confirmaSalir); confirmaSalir = null; cerrar(); return; }
    b.textContent = "¿Salir?"; b.classList.add("alerta");
    confirmaSalir = setTimeout(function () { confirmaSalir = null; b.textContent = "Salir"; b.classList.remove("alerta"); }, 2500);
  }

  function ajusta() {
    var e = $("escena"), W = e.clientWidth, H = e.clientHeight;
    var chrome = H < 520 ? 150 : 250;
    var d = Math.floor(Math.max(30, Math.min(84, W * 0.205, (H - chrome) / 6.1)));
    e.style.setProperty("--d", d + "px");
    var m = $("mesa"), g = 0;
    while (m.scrollHeight > m.clientHeight + 1 && d > 24 && g++ < 40) { d -= 2; e.style.setProperty("--d", d + "px"); }
  }

  function sonidoBtn() {
    var b = $("g-son");
    b.setAttribute("aria-pressed", SV.son ? "true" : "false");
    b.textContent = SV.son ? "Sonido" : "Mudo";
  }

  /* ---------- Eventos ---------- */
  ["modo", "nivel", "empieza"].forEach(function (n) {
    [].forEach.call(document.querySelectorAll('input[name="' + n + '"]'), function (r) {
      r.addEventListener("change", function () { refrescaMenu(); guardaPref(); });
    });
  });
  $("c-cara").addEventListener("change", guardaPref);
  $("b-jugar").addEventListener("click", abrir);
  $("g-salir").addEventListener("click", salir);
  $("g-son").addEventListener("click", function () { SV.son = !SV.son; guardar(); sonidoBtn(); if (SV.son) audio(); });
  $("f-otra").addEventListener("click", function () { $("fin").hidden = true; empezar(); });
  $("f-menu").addEventListener("click", cerrar);
  window.addEventListener("resize", function () { if (!$("escena").hidden) ajusta(); });
  window.addEventListener("popstate", function () { if (!$("escena").hidden) { $("escena").hidden = true; document.documentElement.style.overflow = ""; limpiarT(); G = null; estadisticas(); } });
  document.addEventListener("keydown", function (ev) {
    if ($("escena").hidden || !G) return;
    if (ev.key === "Escape") { salir(); return; }
    var k = "123".indexOf(ev.key);
    if (k >= 0) {
      var c = G.rot && G.turno === 1 ? 2 - k : k;
      clicColumna(G.turno, c);
    }
  });

  marca("modo", SV.pref.modo); marca("nivel", SV.pref.nivel); marca("empieza", SV.pref.empieza);
  $("c-cara").checked = !!SV.pref.cara;
  sonidoBtn();
  refrescaMenu();

  window.__mt = { get G() { return G; }, SV: SV, abrir: abrir };
})();
