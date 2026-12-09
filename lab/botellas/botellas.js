(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var KEY = "lab-botellas-v1", CAP = 4;
  var COL = ["#ff2e63", "#00e5ff", "#b8ff1a", "#ffb000", "#9b5cff", "#ff6a00", "#00ff9c", "#3a6bff", "#ff4df0", "#fff04d", "#e8f0ff", "#8f9bb3"];
  var NIVELES = [{ n: 5, v: 2, nom: "Fácil" }, { n: 8, v: 2, nom: "Media" }, { n: 10, v: 2, nom: "Difícil" }, { n: 12, v: 2, nom: "Extrema" }];
  var D = { a: 300, b: 360, c: 260 };   // tiempos de animación (ms)

  var S = null;    // {b: [[..]], hist: [], ini: [[..]], ref, extra, movs, nivel, listo}
  var els = [], sel = -1, bloqueado = false;

  function rnd(n) { return Math.floor(Math.random() * n); }
  function copia(b) { return b.map(function (x) { return x.slice(); }); }
  function run(bt) { var n = 0, c = bt[bt.length - 1]; for (var i = bt.length - 1; i >= 0 && bt[i] === c; i--) n++; return n; }
  function puedeVerter(b, i, j) {
    if (i === j || !b[i].length || b[j].length >= CAP) return false;
    return !b[j].length || b[j][b[j].length - 1] === b[i][b[i].length - 1];
  }
  function verter(b, i, j) {
    var n = Math.min(run(b[i]), CAP - b[j].length), c = b[i][b[i].length - 1];
    for (var k = 0; k < n; k++) { b[i].pop(); b[j].push(c); }
    return n;
  }
  function ganado(b) { return b.every(function (x) { return !x.length || (x.length === CAP && run(x) === CAP); }); }

  // ======================= Solucionador (A* ponderado) =======================
  function clave(b) { return b.map(function (x) { return x.map(function (c) { return String.fromCharCode(65 + c); }).join(""); }).sort().join(","); }
  function heur(b) {
    var h = 0; b.forEach(function (x) { var r = 0; for (var i = 0; i < x.length; i++) if (i === 0 || x[i] !== x[i - 1]) r++; if (r > 1) h += r - 1; });
    return h;
  }
  function resolver(b0, tope, ms) {
    var heap = [], vistos = {}, n = 0, t0 = Date.now();
    function push(it) { heap.push(it); var i = heap.length - 1; while (i > 0) { var p = (i - 1) >> 1; if (heap[p].f <= heap[i].f) break; var t = heap[p]; heap[p] = heap[i]; heap[i] = t; i = p; } }
    function pop() { var top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; var i = 0; for (;;) { var l = 2 * i + 1, r = l + 1, m = i; if (l < heap.length && heap[l].f < heap[m].f) m = l; if (r < heap.length && heap[r].f < heap[m].f) m = r; if (m === i) break; var t = heap[m]; heap[m] = heap[i]; heap[i] = t; i = m; } } return top; }
    push({ b: b0, g: 0, f: 2.5 * heur(b0), mv: null, pad: null }); vistos[clave(b0)] = 0;
    while (heap.length) {
      var it = pop(); if (++n > tope || (n % 500 === 0 && Date.now() - t0 > ms)) return null;
      if (ganado(it.b)) { var path = []; for (var x = it; x.mv; x = x.pad) path.push(x.mv); return path.reverse(); }
      var b = it.b;
      for (var i = 0; i < b.length; i++) {
        if (!b[i].length) continue;
        var uni = run(b[i]) === b[i].length;
        for (var j = 0; j < b.length; j++) {
          if (!puedeVerter(b, i, j)) continue;
          if (uni && !b[j].length) continue;          // pasar un color puro a una vacía no sirve
          var nb = copia(b); verter(nb, i, j);
          var k = clave(nb), g = it.g + 1;
          if (vistos[k] !== undefined && vistos[k] <= g) continue;
          vistos[k] = g; push({ b: nb, g: g, f: g + 2.5 * heur(nb), mv: [i, j], pad: it });
        }
      }
    }
    return null;
  }

  function generar(nivel) {
    var L = NIVELES[nivel];
    for (var intento = 0; intento < 60; intento++) {
      var pool = [], i, k;
      for (i = 0; i < L.n; i++) for (k = 0; k < CAP; k++) pool.push(i);
      for (i = pool.length - 1; i > 0; i--) { var j = rnd(i + 1), t = pool[i]; pool[i] = pool[j]; pool[j] = t; }
      var b = []; for (i = 0; i < L.n; i++) b.push(pool.slice(i * CAP, (i + 1) * CAP));
      if (b.some(function (x) { return run(x) === CAP; })) continue;
      for (i = 0; i < L.v; i++) b.push([]);
      var sol = resolver(b, 40000, 700);
      if (sol) return { b: b, ref: sol.length };
    }
    return null;
  }

  // ======================= Sonidos de gatitos (síntesis Web Audio) =======================
  var AC = null, master = null, desbloqueado = false, sonido = true;
  try { sonido = localStorage.getItem(KEY + "-snd") !== "0"; } catch (e) {}
  function R(a, b) { return a + Math.random() * (b - a); }
  function ctxAudio() {
    if (!AC) {
      var C = window.AudioContext || window.webkitAudioContext; if (!C) return null;
      AC = new C(); master = AC.createGain(); master.gain.value = 0.55;
      var comp = AC.createDynamicsCompressor(); master.connect(comp); comp.connect(AC.destination);
    }
    if (AC.state === "suspended") AC.resume();
    return AC;
  }
  function ruido(ac) {
    if (!ac._ruido) { var b = ac.createBuffer(1, ac.sampleRate, ac.sampleRate), d = b.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; ac._ruido = b; }
    var n = ac.createBufferSource(); n.buffer = ac._ruido; n.loop = true; return n;
  }
  function sobre(ac, g, t, dur, pico, ata) {
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(pico, t + (ata || 0.03));
    g.gain.setValueAtTime(pico, t + Math.max(ata || 0.03, dur * 0.65)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  }
  // Voz de gato: fuente en diente de sierra con glissando de tono y tres formantes que se abren y cierran («mi-au»).
  function maullido(ac, out, t, p) {
    var osc = ac.createOscillator(), env = ac.createGain(), mix = ac.createGain(), f = osc.frequency, d = p.dur;
    osc.type = "sawtooth";
    f.setValueAtTime(p.f0, t); f.linearRampToValueAtTime(p.fp, t + d * p.pk); f.linearRampToValueAtTime(p.fe, t + d);
    if (p.vib) { var lfo = ac.createOscillator(), lg = ac.createGain(); lfo.frequency.value = p.vib; lg.gain.value = p.vd; lfo.connect(lg); lg.connect(f); lfo.start(t); lfo.stop(t + d + 0.05); }
    [[p.f1, 1, 5], [p.f2, 0.75, 7], [p.f3, 0.3, 9]].forEach(function (fm) {
      var bp = ac.createBiquadFilter(), g = ac.createGain(); bp.type = "bandpass"; bp.Q.value = fm[2]; g.gain.value = fm[1];
      bp.frequency.setValueAtTime(fm[0][0], t); bp.frequency.linearRampToValueAtTime(fm[0][1], t + d * 0.5); bp.frequency.linearRampToValueAtTime(fm[0][2], t + d);
      osc.connect(bp); bp.connect(g); g.connect(mix);
    });
    if (p.gr) { var am = ac.createGain(), al = ac.createOscillator(), ag = ac.createGain(); am.gain.value = 0.55; al.frequency.value = p.gr; ag.gain.value = 0.45; al.connect(ag); ag.connect(am.gain); al.start(t); al.stop(t + d + 0.05); mix.connect(am); am.connect(env); } else mix.connect(env);
    sobre(ac, env, t, d, p.v * 1.8, 0.035); env.connect(out);
    if (p.soplo) { var nz = ruido(ac), nb = ac.createBiquadFilter(), ng = ac.createGain(); nb.type = "bandpass"; nb.frequency.value = 3200; nb.Q.value = 1.2; nz.connect(nb); nb.connect(ng); ng.connect(out); ng.gain.setValueAtTime(0.0001, t); ng.gain.exponentialRampToValueAtTime(0.06, t + 0.02); ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.12); nz.start(t); nz.stop(t + 0.15); }
    osc.start(t); osc.stop(t + d + 0.05);
  }
  function chillido(ac, out, t, f0, f1, d, tipo) {
    var o = ac.createOscillator(), g = ac.createGain(); o.type = tipo || "triangle"; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + d);
    sobre(ac, g, t, d, 0.5, 0.015); o.connect(g); g.connect(out); o.start(t); o.stop(t + d + 0.03);
  }
  function ronroneo(ac, out, t, d) {
    var n = ruido(ac), lp = ac.createBiquadFilter(), tr = ac.createGain(), lfo = ac.createOscillator(), lg = ac.createGain(), env = ac.createGain(), fr = R(22, 29);
    lp.type = "lowpass"; lp.frequency.value = R(260, 380); lp.Q.value = 1.5; tr.gain.value = 0.5; lfo.frequency.value = fr; lg.gain.value = 0.5; lfo.connect(lg); lg.connect(tr.gain);
    var o = ac.createOscillator(), og = ac.createGain(); o.type = "sawtooth"; o.frequency.value = R(52, 70); og.gain.value = 0.25; o.connect(lp);
    n.connect(lp); lp.connect(tr); tr.connect(env);
    env.gain.setValueAtTime(0.0001, t); env.gain.exponentialRampToValueAtTime(0.45, t + 0.3); env.gain.setValueAtTime(0.45, t + d - 0.4); env.gain.exponentialRampToValueAtTime(0.0001, t + d);
    env.connect(out); n.start(t); n.stop(t + d + 0.05); o.start(t); o.stop(t + d + 0.05); lfo.start(t); lfo.stop(t + d + 0.05);
  }
  function siseo(ac, out, t) {
    var n = ruido(ac), hp = ac.createBiquadFilter(), g = ac.createGain(); hp.type = "highpass"; hp.frequency.value = R(3200, 4500);
    n.connect(hp); hp.connect(g); sobre(ac, g, t, 0.35, 0.3, 0.04); g.connect(out); n.start(t); n.stop(t + 0.4);
  }
  var VOCES = {
    gatito: function () { return { dur: R(0.35, 0.6), f0: R(620, 760), fp: R(900, 1150), fe: R(520, 640), pk: R(0.28, 0.4), f1: [R(380, 450), R(850, 1000), R(550, 700)], f2: [R(2300, 2800), R(1500, 1800), R(1700, 2100)], f3: [3300, 3200, 3000], vib: R(5, 7), vd: R(4, 9), v: 0.8, soplo: Math.random() < 0.3 }; },
    mew: function () { return { dur: R(0.17, 0.28), f0: R(900, 1050), fp: R(1250, 1500), fe: R(800, 950), pk: 0.4, f1: [500, 950, 700], f2: [R(2600, 3000), R(1900, 2200), 2200], f3: [3500, 3400, 3300], vib: 0, vd: 0, v: 1.5 }; },
    largo: function () { return { dur: R(0.9, 1.4), f0: R(470, 560), fp: R(760, 900), fe: R(380, 460), pk: R(0.3, 0.5), f1: [420, 900, 600], f2: [2500, 1500, 1700], f3: [3300, 3100, 2900], vib: R(5.5, 6.5), vd: R(10, 16), v: 0.85, soplo: true }; },
    adulto: function () { return { dur: R(0.6, 0.95), f0: R(330, 400), fp: R(520, 620), fe: R(290, 350), pk: R(0.3, 0.45), f1: [380, 850, 550], f2: [2000, 1250, 1400], f3: [3000, 2800, 2600], vib: R(4, 6), vd: R(5, 9), v: 0.9 }; },
    gruñon: function () { return { dur: R(0.45, 0.7), f0: R(250, 300), fp: R(290, 340), fe: R(180, 230), pk: 0.3, f1: [500, 800, 600], f2: [1400, 1100, 1000], f3: [2700, 2500, 2400], vib: 0, vd: 0, gr: R(35, 55), v: 0.95 }; }
  };
  function voz(ac, out, tipo, t) {
    t = t || ac.currentTime + 0.01;
    if (tipo === "mrrp") {
      maullido(ac, out, t, { dur: 0.13, f0: R(330, 400), fp: R(520, 620), fe: R(500, 580), pk: 0.6, f1: [420, 800, 700], f2: [2200, 1700, 1800], f3: [3200, 3100, 3000], vib: 0, vd: 0, gr: R(24, 32), v: 0.8 });
      maullido(ac, out, t + 0.15, { dur: R(0.12, 0.2), f0: R(420, 480), fp: R(680, 780), fe: R(600, 700), pk: 0.6, f1: [450, 850, 750], f2: [2300, 1750, 1850], f3: [3300, 3200, 3100], vib: 0, vd: 0, gr: R(24, 32), v: 0.8 });
    } else if (tipo === "chirp") chillido(ac, out, t, R(1100, 1500), R(1900, 2600), R(0.07, 0.13));
    else if (tipo === "chirp2") { chillido(ac, out, t, R(1300, 1600), R(2000, 2400), 0.07); chillido(ac, out, t + 0.1, R(1500, 1800), R(2300, 2800), 0.09); }
    else if (tipo === "ronroneo") ronroneo(ac, out, t, R(1.5, 2.2));
    else if (tipo === "siseo") siseo(ac, out, t);
    else maullido(ac, out, t, VOCES[tipo]());
  }
  var EVENTOS = {
    selecciona: ["mew", "chirp", "chirp2", "mew"],
    vierte: ["gatito", "mrrp", "mew", "adulto", "mrrp", "gatito", "chirp2"],
    no: ["gruñon", "siseo", "gruñon"],
    deshace: ["mew", "chirp", "mrrp"],
    nuevo: ["chirp2", "mrrp", "mew"],
    pista: ["largo", "gatito", "adulto"],
    miau: ["gatito", "mew", "largo", "adulto", "mrrp", "chirp", "chirp2", "gruñon", "siseo", "ronroneo"]
  };
  function sonar(ev, tipo) {
    if (!sonido || !desbloqueado) return;
    var ac = ctxAudio(); if (!ac) return;
    try {
      if (ev === "gana") {
        var t = ac.currentTime + 0.02; voz(ac, master, "gatito", t); voz(ac, master, "mrrp", t + 0.7); voz(ac, master, "largo", t + 1.1); voz(ac, master, "ronroneo", t + 2.3);
        return;
      }
      var l = EVENTOS[ev]; voz(ac, master, tipo || l[rnd(l.length)]);
    } catch (e) {}
  }
  function vibrar(ms) { try { if (navigator.vibrate) navigator.vibrate(ms); } catch (e) {} }
  document.addEventListener("pointerdown", function () { if (!desbloqueado) { desbloqueado = true; if (sonido) ctxAudio(); } }, true);

  // ======================= Interfaz =======================
  var board = $("tablero");
  function mejores() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  function msg(t, gana) { var m = $("msg"); m.textContent = t || ""; m.className = "bt-msg" + (gana ? " gana" : ""); }
  function crear() {
    board.innerHTML = ""; els = [];
    S.b.forEach(function (x, i) {
      var e = document.createElement("button"); e.type = "button"; e.className = "bt"; e.setAttribute("data-i", i); e.setAttribute("aria-label", "Botella " + (i + 1));
      board.appendChild(e); els.push(e);
    });
    pintar(); ajustar();
  }
  // En pantallas pequeñas se agranda o achica la botella para que el tablero use como máximo dos filas.
  function ajustar() {
    if (!S) return;
    var rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
    if (window.innerWidth > 700) { board.style.removeProperty("--seg"); return; }
    var W = board.clientWidth - 16, gap = 0.6 * rem, n = S.b.length, mejor = 1.4;
    for (var s = 2.4; s >= 1.4; s -= 0.1) {
      var bw = s * 1.25 * rem, por = Math.max(1, Math.floor((W + gap) / (bw + gap)));
      if (Math.ceil(n / por) <= 2) { mejor = s; break; }
    }
    board.style.setProperty("--seg", mejor.toFixed(2) + "rem");
  }
  window.addEventListener("resize", ajustar);
  window.addEventListener("orientationchange", function () { setTimeout(ajustar, 200); });
  function pintar() {
    if (els.length !== S.b.length) { crear(); return; }
    S.b.forEach(function (x, i) {
      var e = els[i], sig = x.join("");
      if (e._sig !== sig) {
        e.innerHTML = x.map(function (c) { return '<div class="cap" style="--c:' + COL[c] + '"></div>'; }).join(""); e._sig = sig;
      }
      e.classList.toggle("lleno", x.length === CAP && run(x) === CAP);
      e.classList.toggle("sel", i === sel);
    });
    $("movs").textContent = S.movs; $("ref").textContent = S.ref || "—";
    $("b-undo").disabled = !S.hist.length || bloqueado; $("b-extra").disabled = S.extra || S.listo;
  }
  function showMejor() { var m = mejores()[S.nivel]; $("mejor").textContent = m || "—"; }

  function nueva() {
    var nivel = +$("dif").value, g = generar(nivel);
    if (!g) { g = generar(Math.max(0, nivel - 1)); nivel = Math.max(0, nivel - 1); $("dif").value = nivel; }
    S = { b: g.b, ini: copia(g.b), hist: [], ref: g.ref, extra: false, movs: 0, nivel: nivel, listo: false };
    sel = -1; bloqueado = false; msg(""); crear(); showMejor(); sonar("nuevo");
  }
  function reiniciar() {
    if (!S || bloqueado) return;
    S.b = copia(S.ini); S.hist = []; S.movs = 0; S.listo = false; sel = -1; msg(""); crear();
  }

  function quitarPista() { els.forEach(function (e) { e.classList.remove("pista", "dest"); }); }
  function click(i) {
    if (bloqueado || S.listo) return; quitarPista();
    if (sel < 0) { if (S.b[i].length) { sel = i; sonar("selecciona"); pintar(); } return; }
    if (sel === i) { sel = -1; pintar(); return; }
    if (puedeVerter(S.b, sel, i)) { hacer(sel, i); return; }
    sonar("no"); vibrar(40);
    if (S.b[i].length) { sel = i; msg("No se puede verter ahí."); } else { sel = -1; }
    pintar();
  }
  function hacer(i, j) {
    bloqueado = true; msg(""); sonar("vierte");
    S.hist.push({ b: copia(S.b), movs: S.movs });
    var a = els[i], b = els[j], ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect(), br = board.getBoundingClientRect();
    var dir = rb.left >= ra.left ? 1 : -1, col = COL[S.b[i][S.b[i].length - 1]];
    var cx = rb.left + rb.width / 2 - dir * ra.width * 0.75, cy = rb.top - ra.height * 0.12;
    var tx = cx - (ra.left + ra.width / 2), ty = cy - (ra.top + ra.height / 2);
    a.classList.remove("sel"); a.classList.add("volando");
    a.style.transform = "translate(" + tx + "px," + ty + "px) rotate(" + (dir * 75) + "deg)";
    setTimeout(function () {
      var n = verter(S.b, i, j), ch = document.createElement("div");
      S.movs++;
      var surf = rb.bottom - (S.b[j].length / CAP) * (rb.height - 10) - 6;
      ch.className = "bt-chorro"; ch.style.setProperty("--c", col);
      ch.style.left = (rb.left + rb.width / 2 - br.left) + "px"; ch.style.top = (rb.top - br.top - 6) + "px"; ch.style.height = Math.max(8, surf - rb.top + 6) + "px";
      board.appendChild(ch); sel = -1; pintar();
      setTimeout(function () {
        ch.remove(); a.style.transform = "";
        setTimeout(function () {
          a.classList.remove("volando"); bloqueado = false;
          if (ganado(S.b)) gana(); else pintar();
        }, D.c);
      }, D.b);
    }, D.a);
  }
  function gana() {
    S.listo = true; pintar(); sonar("gana"); vibrar([60, 40, 60, 40, 120]);
    if (S.extra) { msg("¡Completado en " + S.movs + " movimientos, con botella extra!", true); return; }
    var m = mejores(), nuevo = !m[S.nivel] || S.movs < m[S.nivel];
    if (nuevo) { m[S.nivel] = S.movs; try { localStorage.setItem(KEY, JSON.stringify(m)); } catch (e) {} showMejor(); }
    msg("¡Completado en " + S.movs + " movimientos!" + (S.movs <= S.ref ? " Igualaste o superaste la referencia." : "") + (nuevo ? " Nueva mejor marca." : ""), true);
  }
  function deshacer() {
    if (bloqueado || !S.hist.length || S.listo) return;
    sonar("deshace"); var h = S.hist.pop(); S.b = h.b; S.movs = h.movs; sel = -1; quitarPista(); msg(""); pintar();
  }
  function pista() {
    if (bloqueado || S.listo) return; quitarPista(); sel = -1; pintar(); msg("Calculando…"); sonar("pista");
    setTimeout(function () {
      var sol = resolver(copia(S.b), 120000, 1800);
      if (!sol) { msg("No pude calcular una pista desde esta posición. Prueba deshacer algunos movimientos."); return; }
      els[sol[0][0]].classList.add("pista"); els[sol[0][1]].classList.add("pista", "dest");
      msg("Vierte la botella amarilla en la verde. Quedan " + sol.length + " movimientos en esta solución.");
    }, 20);
  }
  function extra() {
    if (bloqueado || S.extra || S.listo) return;
    S.hist.push({ b: copia(S.b), movs: S.movs }); S.b.push([]); S.extra = true; sel = -1; crear(); msg("Botella vacía agregada.");
  }

  board.addEventListener("click", function (ev) { var b = ev.target.closest(".bt"); if (b) click(+b.getAttribute("data-i")); });
  $("b-nuevo").addEventListener("click", nueva);
  $("dif").addEventListener("change", nueva);
  $("b-undo").addEventListener("click", deshacer);
  $("b-reset").addEventListener("click", reiniciar);
  $("b-pista").addEventListener("click", pista);
  $("b-extra").addEventListener("click", extra);
  $("b-miau").addEventListener("click", function () { sonar("miau"); });
  function pintaSonido() { $("b-sonido").textContent = "Sonido: " + (sonido ? "sí" : "no"); $("b-sonido").setAttribute("aria-pressed", String(sonido)); }
  $("b-sonido").addEventListener("click", function () { sonido = !sonido; try { localStorage.setItem(KEY + "-snd", sonido ? "1" : "0"); } catch (e) {} pintaSonido(); if (sonido) { desbloqueado = true; sonar("miau", "mew"); } });
  pintaSonido();
  document.addEventListener("keydown", function (ev) { if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === "z") { ev.preventDefault(); deshacer(); } });

  nueva();
  window.__bt = { voz: voz, VOCES: VOCES, get S() { return S; }, nueva: nueva, resolver: resolver, generar: generar, click: click, D: D, ganado: ganado, copia: copia };
})();
