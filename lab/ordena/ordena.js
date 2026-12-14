(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var ALGOS = Orden.ALGOS, POR_ID = {}; ALGOS.forEach(function (a) { POR_ID[a.id] = a; });
  var estiloRaiz = getComputedStyle(document.documentElement);
  var COL = { base: (estiloRaiz.getPropertyValue("--acero") || "#4a6b8f").trim() || "#4a6b8f", c: "#e6892c", m: "#d9453b", p: "#8a5ad0", ok: "#3a9d5d" };
  var sel = ["burbuja", "rapido"], panelesEl = $("or-paneles"), chipsEl = $("or-chips"), resEl = $("or-res");
  var inN = $("or-n"), inNo = $("or-n-o"), selOrden = $("or-orden"), inVel = $("or-vel"), inVelo = $("or-vel-o"), bIni = $("or-ini"), bPaso = $("or-paso"), bMez = $("or-mez"), bRei = $("or-rei"), chkSon = $("or-son");
  var P = [], base = [], corriendo = false, ultimoT = 0, resto = 0, ctxA = null, msg = $("or-msg");
  var fmt = function (x) { return x.toLocaleString("es-CL"); };
  function sps() { return Math.round(Math.pow(10, 0.3 + (+inVel.value / 100) * 3.4)); }

  function chips() {
    chipsEl.innerHTML = "";
    ALGOS.forEach(function (a) {
      var b = document.createElement("button"); b.type = "button"; b.textContent = a.nom; var on = sel.indexOf(a.id) >= 0; b.setAttribute("aria-pressed", on ? "true" : "false");
      b.addEventListener("click", function () {
        var i = sel.indexOf(a.id);
        if (i >= 0) { if (sel.length === 1) { msg.textContent = "Deja al menos un algoritmo."; return; } sel.splice(i, 1); msg.textContent = ""; }
        else { if (sel.length >= 4) { msg.textContent = "Máximo 4 a la vez."; return; } sel.push(a.id); msg.textContent = ""; }
        /* mantener el orden de la lista */
        sel.sort(function (x, y) { return ALGOS.indexOf(POR_ID[x]) - ALGOS.indexOf(POR_ID[y]); });
        chips(); reinicia(false);
      });
      chipsEl.appendChild(b);
    });
  }
  function construye() {
    panelesEl.innerHTML = ""; P = [];
    sel.forEach(function (id) {
      var al = POR_ID[id], art = document.createElement("article"); art.className = "or-panel";
      art.innerHTML = '<header><h3>' + al.nom + '</h3><p class="or-bad"><span title="Mejor caso">mejor ' + al.mejor + '</span><span title="Caso promedio">medio ' + al.medio + '</span><span title="Peor caso">peor ' + al.peor + '</span><span title="Memoria extra">memoria ' + al.mem + '</span><span>' + (al.est ? "estable" : "no estable") + '</span></p></header>'
        + '<canvas aria-label="Barras de ' + al.nom + '" role="img"></canvas><p class="or-stats"></p>'
        + '<details><summary>Cómo funciona</summary><p>' + al.desc + '</p></details>';
      panelesEl.appendChild(art);
      P.push({ al: al, art: art, cv: art.querySelector("canvas"), stats: art.querySelector(".or-stats"), a: null, gen: null, st: null, hl: {}, done: false, barrido: 0, ops: 0, fin: 0 });
    });
  }
  function nuevoBase() { base = Orden.creaArreglo(+inN.value, selOrden.value); }
  function reinicia(nuevo) {
    pausa(); if (nuevo || !base.length || base.length !== +inN.value) nuevoBase();
    construye();
    P.forEach(function (p) { p.a = base.slice(); p.st = { cmp: 0, mov: 0 }; p.gen = p.al.gen(p.a, p.st); p.hl = {}; p.done = false; p.barrido = 0; p.fin = 0; });
    resEl.textContent = ""; dibujaTodo();
  }
  function dibujaPanel(p) {
    var cv = p.cv, g = cv.getContext("2d"), d = window.devicePixelRatio || 1, w = cv.clientWidth, h = cv.clientHeight; if (!w) return;
    if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); }
    g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, h);
    var a = p.a, n = a.length, mx = 0, i; for (i = 0; i < n; i++) if (a[i] > mx) mx = a[i];
    var bw = w / n, gap = bw > 4 ? 1 : 0, hl = p.hl, marca = {};
    if (hl.c) hl.c.forEach(function (k) { marca[k] = "c"; }); if (hl.m) hl.m.forEach(function (k) { marca[k] = "m"; }); if (hl.p !== undefined) marca[hl.p] = marca[hl.p] || "p";
    for (i = 0; i < n; i++) {
      var bh = Math.max(1, a[i] / mx * (h - 2));
      g.fillStyle = p.done ? (i < p.barrido ? COL.ok : COL.base) : COL[marca[i]] || COL.base;
      g.fillRect(i * bw, h - bh, Math.max(.6, bw - gap), bh);
    }
    p.stats.innerHTML = '<span>Comparaciones <b>' + fmt(p.st.cmp) + '</b></span><span>Movimientos <b>' + fmt(p.st.mov) + '</b></span><span>Total <b>' + fmt(p.st.cmp + p.st.mov) + '</b></span>' + (p.done ? '<span class="or-ok">Ordenado</span>' : "");
  }
  function dibujaTodo() { P.forEach(dibujaPanel); }
  function tono(p) {
    if (!chkSon.checked || !p || p.done) return;
    var k = p.hl.m ? p.hl.m[0] : p.hl.c ? p.hl.c[0] : -1; if (k < 0) return;
    try {
      if (!ctxA) { var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; ctxA = new AC(); }
      if (ctxA.state === "suspended") ctxA.resume();
      var mx = Math.max.apply(null, p.a), f = 180 + 900 * (p.a[k] / mx), t = ctxA.currentTime, o = ctxA.createOscillator(), gn = ctxA.createGain();
      o.type = "triangle"; o.frequency.value = f; gn.gain.setValueAtTime(0.0001, t); gn.gain.exponentialRampToValueAtTime(0.12, t + 0.004); gn.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
      o.connect(gn); gn.connect(ctxA.destination); o.start(t); o.stop(t + 0.06);
    } catch (e) {}
  }
  function avanza(p, k) {
    var i, r;
    for (i = 0; i < k && !p.done; i++) {
      r = p.gen.next();
      if (r.done) { p.done = true; p.hl = {}; p.barrido = 0; p.fin = performance.now(); p.ops = p.st.cmp + p.st.mov; break; }
      p.hl = r.value;
    }
  }
  function cuadro(ts) {
    if (!corriendo) return;
    if (!ultimoT) ultimoT = ts; var dt = Math.min(0.1, (ts - ultimoT) / 1000); ultimoT = ts;
    resto += sps() * dt; var k = Math.floor(resto); resto -= k;
    var vivos = false;
    P.forEach(function (p) {
      if (!p.done) { avanza(p, k); vivos = true; }
      if (p.done && p.barrido < p.a.length) { p.barrido = Math.min(p.a.length, p.barrido + Math.max(1, p.a.length / 40)); vivos = true; }
    });
    if (chkSon.checked && sps() <= 400) tono(P.filter(function (p) { return !p.done; })[0]);
    dibujaTodo();
    if (!vivos) { fin(); return; }
    requestAnimationFrame(cuadro);
  }
  function fin() {
    pausa();
    var r = P.slice().sort(function (a, b) { return a.ops - b.ops; });
    resEl.innerHTML = P.length > 1 ? '<strong>Clasificación por operaciones</strong> (comparaciones más movimientos): ' + r.map(function (p, i) { return (i + 1) + '. ' + p.al.nom + ' ' + fmt(p.ops); }).join(" · ") : '<strong>' + P[0].al.nom + ' terminó</strong> con ' + fmt(P[0].st.cmp) + ' comparaciones y ' + fmt(P[0].st.mov) + ' movimientos.';
  }
  function inicia() { if (P.every(function (p) { return p.done && p.barrido >= p.a.length; })) reinicia(false); corriendo = true; ultimoT = 0; resto = 0; bIni.textContent = "Pausa"; bIni.setAttribute("aria-pressed", "true"); requestAnimationFrame(cuadro); }
  function pausa() { corriendo = false; bIni.textContent = "Iniciar"; bIni.setAttribute("aria-pressed", "false"); }
  bIni.addEventListener("click", function () { corriendo ? pausa() : inicia(); });
  bPaso.addEventListener("click", function () { pausa(); P.forEach(function (p) { avanza(p, 1); if (p.done) p.barrido = p.a.length; }); dibujaTodo(); tono(P[0]); if (P.every(function (p) { return p.done; })) fin(); });
  bMez.addEventListener("click", function () { reinicia(true); });
  bRei.addEventListener("click", function () { reinicia(false); });
  inN.addEventListener("input", function () { inNo.textContent = inN.value; });
  inN.addEventListener("change", function () { reinicia(true); });
  selOrden.addEventListener("change", function () { reinicia(true); });
  inVel.addEventListener("input", function () { inVelo.textContent = fmt(sps()) + " operaciones por segundo"; });
  window.addEventListener("resize", function () { dibujaTodo(); });
  inVelo.textContent = fmt(sps()) + " operaciones por segundo";
  chips(); reinicia(true);
  window.__or = { P: function () { return P; }, reinicia: reinicia, avanza: avanza, dibujaTodo: dibujaTodo };
})();
