(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var T = window.Tracto, SC = 10, NSEC = 44;
  var PRESETS = { neutra: [130, 100], grave: [95, 108], mujer: [210, 92], nino: [290, 78] };
  var NOTAS = ["Do", "", "Re", "", "Mi", "Fa", "", "Sol", "", "La", "", "Si", "Do"], NEG = { 1: 1, 3: 1, 6: 1, 8: 1, 10: 1 };
  var TECLAS = { a: 0, w: 1, s: 2, e: 3, d: 4, f: 5, t: 6, g: 7, y: 8, h: 9, u: 10, j: 11, k: 12 };
  var par = { tx: .55, ta: 2.8, pt: .88, pa: 4, jaw: .5, la: 3, lp: 0, vel: 0 };   // objetivo manual de los articuladores
  var est = null, ac = null, nodo = null, listo = false, listoP = null, analiser = null;
  var ui = { base: 130, tens: .6, vib: .3, nota: 0, voz: true, mant: false, soplo: false, ptr: false, espacio: false, teclas: {}, kb: {}, guion: 0 };
  var view = {}, k;
  for (k in par) view[k] = par[k];

  // ---------- Audio ----------
  function arranca() {
    if (listoP) { if (ac && ac.state === "suspended") ac.resume(); return listoP; }
    var A = window.AudioContext || window.webkitAudioContext;
    if (!A || !window.AudioWorkletNode) { aviso("Este navegador no soporta AudioWorklet, que se necesita para el sintetizador. Prueba con una versión reciente de Chrome, Edge, Firefox o Safari."); return (listoP = Promise.reject()); }
    ac = new A();
    listoP = ac.audioWorklet.addModule("tracto.js").then(function () {
      nodo = new AudioWorkletNode(ac, "tracto", { numberOfInputs: 0, outputChannelCount: [1] });
      nodo.port.onmessage = function (e) { if (e.data.t === "est") est = e.data; };
      var g = ac.createGain(); g.gain.value = 1.8; analiser = ac.createAnalyser(); analiser.fftSize = 2048; analiser.smoothingTimeConstant = .25; analiser.minDecibels = -100; analiser.maxDecibels = -35;
      nodo.connect(g); g.connect(analiser); analiser.connect(ac.destination); listo = true; sync(true); return true;
    }).catch(function (e) { aviso("No pude iniciar el motor de audio (" + (e && e.message ? e.message : "error") + ")."); throw e; });
    return listoP;
  }
  function aviso(t) { var a = $("aviso"); a.textContent = t; a.hidden = false; }
  function post(m) { if (nodo) nodo.port.postMessage(m); }
  function hz() { return ui.base * Math.pow(2, ui.nota / 12); }
  function aireOn() { var t; for (t in ui.teclas) return true; for (t in ui.kb) return true; return ui.soplo || ui.mant || ui.ptr || ui.espacio; }
  function sync(todo) {
    if (!listo || ui.guion > performance.now()) return;
    var on = aireOn(), p = { P: on ? .85 : 0, voz: ui.voz ? 1 : 0, asp: ui.voz ? 0 : .55, f0: hz(), tens: ui.tens, vib: ui.vib };
    if (todo) for (var k in par) p[k] = par[k];
    post({ t: "set", par: p, k: 1 });
  }
  function arts() { if (!listo || ui.guion > performance.now()) return; var p = {}; for (var k in par) p[k] = par[k]; post({ t: "set", par: p, k: 1 }); }
  function decir(texto, destacar) {
    arranca().then(function () {
      var g = T.guion(texto, { f0: hz() }); post({ t: "cancel" }); post({ t: "script", ev: g.ev });
      ui.guion = performance.now() + g.dur * 1000 + 200; clearTimeout(decir.id);
      decir.id = setTimeout(function () { if (est) for (var k in par) par[k] = est.par[k]; ui.guion = 0; sync(true); marca(null); finos(); }, g.dur * 1000 + 250);
      marca(destacar);
    }, function () {});
  }
  function vocalSolo(c) {
    arranca().then(function () {
      var s = T.vocal(c); s.f0 = hz(); s.P = .85; post({ t: "cancel" });
      post({ t: "script", ev: [{ t: 0, set: s, k: 1 }, { t: .75, set: { P: 0 }, k: 1 }] });
      ui.guion = performance.now() + 900; clearTimeout(decir.id); decir.id = setTimeout(function () { if (est) for (var k in par) par[k] = est.par[k]; ui.guion = 0; sync(true); marca(null); finos(); }, 950); marca("v" + c);
    }, function () {});
  }
  function para() { clearTimeout(decir.id); if (!listo) return; post({ t: "cancel" }); ui.guion = 0; if (est) for (var k in par) par[k] = est.par[k]; sync(true); marca(null); finos(); }
  var botones = {};
  function marca(id) { for (var k in botones) botones[k].classList.toggle("on", k === id); }

  // ---------- Geometría del corte lateral ----------
  var CW = 420, CH = 340, pared = [];
  (function () {
    var p = [], i, t;
    for (i = 0; i <= 40; i++) p.push([110, 322 - 87 * i / 40]);
    for (i = 1; i <= 40; i++) { t = i / 40; p.push([(1 - t) * (1 - t) * 110 + 2 * t * (1 - t) * 110 + t * t * 182, (1 - t) * (1 - t) * 235 + 2 * t * (1 - t) * 162 + t * t * 162]); }
    for (i = 1; i <= 40; i++) p.push([182 + 118 * i / 40, 162]);
    var L = 0, q = [[p[0][0], p[0][1], 0]];
    for (i = 1; i < p.length; i++) { L += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); q.push([p[i][0], p[i][1], L]); }
    q.forEach(function (a) { a[2] /= L; }); pared = q;
  })();
  function enPared(s) {
    s = Math.max(0, Math.min(1, s)); var i = 1; while (i < pared.length - 1 && pared[i][2] < s) i++;
    var a = pared[i - 1], b = pared[i], u = (s - a[2]) / ((b[2] - a[2]) || 1), dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1;
    return { x: a[0] + dx * u, y: a[1] + dy * u, nx: -dy / d, ny: dx / d, tx: dx / d, ty: dy / d };
  }
  function proyecta(px, py) {
    var best = 1e9, bs = 0, i;
    for (i = 0; i < pared.length; i++) { var d = Math.hypot(pared[i][0] - px, pared[i][1] - py); if (d < best) { best = d; bs = pared[i][2]; } }
    var w = enPared(bs); return { s: bs, d: (px - w.x) * w.nx + (py - w.y) * w.ny };
  }

  // ---------- Dibujo ----------
  var cv = $("boca"), c = cv.getContext("2d"), cvE = $("espec"), cE = cvE.getContext("2d"), EW = 600, EH = 150, PASO = 2;
  var handles = [], arrastre = null, Aview = new Float64Array(NSEC);
  function ajusta(canvas, ctx, w, h) {
    var dpr = Math.min(2, window.devicePixelRatio || 1), r = canvas.getBoundingClientRect(), pw = Math.max(1, Math.round(r.width * dpr));
    if (canvas.width !== pw) { canvas.width = pw; canvas.height = Math.round(pw * h / w); } ctx.setTransform(canvas.width / w, 0, 0, canvas.width / w, 0, 0);
  }
  function curva(pts, cerrar) { c.beginPath(); pts.forEach(function (p, i) { if (i) c.lineTo(p[0], p[1]); else c.moveTo(p[0], p[1]); }); if (cerrar) c.closePath(); }
  function dibuja() {
    ajusta(cv, c, CW, CH); var i, n = NSEC, tgt = est ? est.par : par, key;
    for (key in par) view[key] += (tgt[key] - view[key]) * .5;
    var A = T.areas(view, n, Aview), jawOff = view.jaw * 26, presion = est ? est.Po : 0;
    c.fillStyle = "#05060f"; c.fillRect(0, 0, CW, CH);
    // nariz
    var nar = .12 + .5 * view.vel; c.save(); c.globalAlpha = nar; c.strokeStyle = "#00e5ff"; c.lineWidth = 10; c.lineCap = "round"; c.shadowColor = "#00e5ff"; c.shadowBlur = view.vel > .3 ? 14 : 0;
    c.beginPath(); c.moveTo(168, 140); c.quadraticCurveTo(250, 112, 322, 140); c.stroke(); c.restore();
    // cabeza
    c.save(); c.strokeStyle = "rgba(143,160,200,.55)"; c.lineWidth = 2; c.lineJoin = "round"; c.lineCap = "round";
    curva([[96, 336], [96, 250], [84, 200], [74, 140], [92, 72], [150, 34], [230, 30], [284, 62], [298, 100], [314, 118], [340, 138], [332, 150], [312, 152], [304, 158]]); c.stroke();
    var lw = enPared(1), lowEnd = A[n - 1] > 0 ? SC * Math.sqrt(A[n - 1]) : 0, lipY = lw.y + lowEnd, lipX = 300 + view.lp * 9;
    c.beginPath(); c.moveTo(lipX + 4, lipY); c.quadraticCurveTo(lipX + 14, lipY + 12, lipX + 4, lipY + 24 + jawOff * .3); c.quadraticCurveTo(lipX - 2, 214 + jawOff, 258, 236 + jawOff); c.quadraticCurveTo(210, 258 + jawOff * .5, 192, 262); c.lineTo(184, 336); c.stroke(); c.restore();
    // lengua y suelo
    var lower = [], up = [], off = [];
    for (i = 0; i < n; i++) { var w = enPared((i + .5) / n), wd = SC * Math.sqrt(A[i]); up.push([w.x, w.y]); lower.push([w.x + w.nx * wd, w.y + w.ny * wd]); off.push([w.x + w.nx * (wd + 38), w.y + w.ny * (wd + 38)]); }
    var banda = lower.slice(Math.floor(n * .18)).concat(off.slice(Math.floor(n * .18)).reverse());
    c.save(); curva(banda, true); c.fillStyle = "rgba(255,90,150,.2)"; c.fill(); c.restore();
    c.save(); curva(up.concat(lower.slice().reverse()), true); c.fillStyle = "rgba(0,229,255," + (.07 + Math.min(.35, presion * .5)) + ")"; c.fill(); c.restore();
    c.save(); c.lineCap = "round"; c.lineJoin = "round";
    c.strokeStyle = "#00e5ff"; c.lineWidth = 3.5; c.shadowColor = "#00e5ff"; c.shadowBlur = 10; var paredPts = pared.map(function (p) { return [p[0], p[1]]; }); curva(paredPts); c.stroke();
    c.strokeStyle = "#ff4df0"; c.shadowColor = "#ff4df0"; c.lineWidth = 3.5; curva(lower.slice(Math.floor(n * .1))); c.stroke(); c.restore();
    // cierres
    for (i = 0; i < n; i++) if (A[i] < .08 && i > n * .3) { c.fillStyle = "#ffb300"; c.shadowColor = "#ffb300"; c.shadowBlur = 12; c.beginPath(); c.arc(up[i][0], up[i][1] + 1, 4, 0, 7); c.fill(); c.shadowBlur = 0; }
    // velo
    var hv = enPared(.37), vx = hv.x + hv.tx * 4, vy = hv.y + hv.ty * 4, tipx = vx + hv.tx * 10 + hv.nx * view.vel * 22, tipy = vy + hv.ty * 10 + hv.ny * view.vel * 22;
    c.save(); c.strokeStyle = "#ffd1fa"; c.lineWidth = 5; c.lineCap = "round"; c.shadowColor = "#ff4df0"; c.shadowBlur = 8; c.beginPath(); c.moveTo(vx, vy); c.lineTo(tipx, tipy); c.stroke(); c.restore();
    // labio superior y dientes
    c.save(); c.strokeStyle = "#ffd1fa"; c.lineWidth = 5; c.lineCap = "round"; c.beginPath(); c.moveTo(lw.x - 6, lw.y + 1); c.lineTo(lw.x + 6 + view.lp * 9, lw.y + 1); c.stroke(); c.restore();
    // glotis
    var g0 = enPared(0); c.fillStyle = "#ffb300"; c.beginPath(); c.arc(g0.x + 4, g0.y - 2, 4, 0, 7); c.fill();
    c.fillStyle = "#6f7ea6"; c.font = "10px 'IBM Plex Sans', sans-serif"; c.textAlign = "left"; c.fillText("cuerdas vocales", g0.x + 12, g0.y);
    // manijas
    var tp = enPared(view.tx), tpp = enPared(view.pt), wt = SC * Math.sqrt(Math.max(0, A[Math.min(n - 1, Math.floor(view.tx * n))])), wp = SC * Math.sqrt(Math.max(0, A[Math.min(n - 1, Math.floor(view.pt * n))]));
    handles = [
      { id: "labios", x: lipX + 4, y: lipY + 2, c: "#ffd1fa", t: "labios" },
      { id: "punta", x: tpp.x + tpp.nx * wp, y: tpp.y + tpp.ny * wp, c: "#ff4df0", t: "punta" },
      { id: "lengua", x: tp.x + tp.nx * wt, y: tp.y + tp.ny * wt, c: "#ff4df0", t: "lengua" },
      { id: "mandibula", x: 262, y: 236 + jawOff, c: "#8fa0c8", t: "mandíbula" },
      { id: "velo", x: tipx, y: tipy, c: "#ffd1fa", t: "velo" }
    ];
    c.font = "700 10px 'IBM Plex Sans', sans-serif";
    handles.forEach(function (h) {
      var act = arrastre && arrastre.id === h.id; c.save(); c.shadowColor = h.c; c.shadowBlur = act ? 18 : 8; c.fillStyle = act ? "#fff" : h.c; c.strokeStyle = "#05060f"; c.lineWidth = 2; c.beginPath(); c.arc(h.x, h.y, act ? 8 : 6.5, 0, 7); c.fill(); c.stroke(); c.restore();
      c.fillStyle = "#b6c6e8"; c.textAlign = h.id === "labios" ? "left" : h.id === "velo" ? "right" : "center"; c.fillText(h.t, h.x + (h.id === "labios" ? 11 : h.id === "velo" ? -11 : 0), h.y + (h.id === "velo" ? -8 : h.id === "mandibula" ? 20 : h.id === "labios" ? 4 : 20));
    });
    $("lectura").textContent = "Presión del aire en la boca: " + Math.round(presion * 100) + " %" + (est && est.Ac < .06 ? " · cerrado" : "");
  }
  var cols = (function () {
    var st = [[0, [5, 6, 15]], [.28, [38, 18, 120]], [.55, [255, 77, 240]], [.8, [0, 229, 255]], [1, [255, 255, 255]]], out = [], i, j;
    for (i = 0; i < 256; i++) { var u = i / 255; for (j = 1; j < st.length - 1 && u > st[j][0]; j++); var a = st[j - 1], b = st[j], kk = (u - a[0]) / (b[0] - a[0]); out.push([0, 1, 2].map(function (q) { return Math.round(a[1][q] + (b[1][q] - a[1][q]) * kk); })); }
    return out;
  })();
  var fdata = null;
  function espectro() {
    if (cvE.width !== EW) { cvE.width = EW; cvE.height = EH; cE.fillStyle = "#05060f"; cE.fillRect(0, 0, EW, EH); }
    if (!analiser) return; if (!fdata) fdata = new Uint8Array(analiser.frequencyBinCount);
    analiser.getByteFrequencyData(fdata); var hzb = ac.sampleRate / analiser.fftSize, img = cE.createImageData(PASO, EH), y, kk, o, FMIN = 80, FMAX = 8000, LR = Math.log(FMAX / FMIN);
    cE.drawImage(cvE, -PASO, 0);
    for (y = 0; y < EH; y++) { var f = FMIN * Math.exp((EH - 1 - y) / (EH - 1) * LR), b = f / hzb, b0 = Math.floor(b), v = fdata[b0] || 0; if (b > 1.5) { var b1 = Math.min(fdata.length - 1, Math.ceil(f * 1.04 / hzb)); for (kk = b0; kk <= b1; kk++) if (fdata[kk] > v) v = fdata[kk]; } var cc = cols[v]; for (kk = 0; kk < PASO; kk++) { o = (y * PASO + kk) * 4; img.data[o] = cc[0]; img.data[o + 1] = cc[1]; img.data[o + 2] = cc[2]; img.data[o + 3] = 255; } }
    cE.putImageData(img, EW - PASO, 0);
  }
  function cuadro() { requestAnimationFrame(cuadro); dibuja(); espectro(); }

  // ---------- Interacción con el dibujo ----------
  function pos(ev) { var r = cv.getBoundingClientRect(); return [(ev.clientX - r.left) / r.width * CW, (ev.clientY - r.top) / r.height * CH]; }
  function cerca(p) { var best = null, bd = 26; handles.forEach(function (h) { var d = Math.hypot(h.x - p[0], h.y - p[1]); if (d < bd) { bd = d; best = h; } }); return best; }
  function arrastra(p) {
    var id = arrastre.id, r;
    if (id === "lengua") { r = proyecta(p[0], p[1]); par.tx = Math.max(.2, Math.min(.86, r.s)); par.ta = Math.min(5, Math.pow(Math.max(0, r.d) / SC, 2)); }
    else if (id === "punta") { r = proyecta(p[0], p[1]); par.pt = Math.max(.74, Math.min(.97, r.s)); par.pa = Math.min(4, Math.pow(Math.max(0, r.d) / SC, 2)); }
    else if (id === "labios") { var w = enPared(1); par.la = Math.min(7, Math.pow(Math.max(0, p[1] - w.y) / SC, 2)); par.lp = Math.max(0, Math.min(1, (p[0] - 300) / 14)); }
    else if (id === "mandibula") par.jaw = Math.max(0, Math.min(1, (p[1] - 226) / 26));
    else if (id === "velo") { var h = enPared(.37); par.vel = Math.max(0, Math.min(1, ((p[1] - h.y) - 6) / 22)); }
    arts(); finos();
  }
  cv.addEventListener("pointerdown", function (ev) {
    if (ui.guion > performance.now()) return; var p = pos(ev), h = cerca(p); if (!h) return;
    arranca().then(function () { sync(true); }, function () {}); arrastre = { id: h.id }; ui.ptr = true; cv.classList.add("agarra"); try { cv.setPointerCapture(ev.pointerId); } catch (e) {} arrastra(p); sync(); ev.preventDefault();
  });
  cv.addEventListener("pointermove", function (ev) { if (arrastre) arrastra(pos(ev)); else cv.style.cursor = cerca(pos(ev)) ? "grab" : "default"; });
  function suelta() { arrastre = null; ui.ptr = false; cv.classList.remove("agarra"); sync(); }
  cv.addEventListener("pointerup", suelta); cv.addEventListener("pointercancel", suelta);

  // ---------- Controles ----------
  var aire = $("b-aire");
  aire.addEventListener("pointerdown", function (ev) { arranca().then(function () { sync(true); }, function () {}); ui.soplo = true; aire.classList.add("on"); try { aire.setPointerCapture(ev.pointerId); } catch (e) {} sync(); ev.preventDefault(); });
  function aireFin() { ui.soplo = false; aire.classList.remove("on"); sync(); }
  aire.addEventListener("pointerup", aireFin); aire.addEventListener("pointercancel", aireFin);
  aire.addEventListener("keydown", function (ev) { if (ev.key === " " || ev.key === "Enter") { arranca().then(function () { sync(true); }, function () {}); ui.soplo = true; aire.classList.add("on"); sync(); ev.preventDefault(); } });
  aire.addEventListener("keyup", function (ev) { if (ev.key === " " || ev.key === "Enter") aireFin(); });
  $("b-mant").addEventListener("click", function () { arranca().then(function () { sync(true); }, function () {}); ui.mant = !ui.mant; this.setAttribute("aria-pressed", ui.mant); sync(); });
  $("b-voz").addEventListener("click", function () { ui.voz = !ui.voz; this.setAttribute("aria-pressed", ui.voz); this.textContent = ui.voz ? "Cuerdas vocales: vibran" : "Cuerdas vocales: susurro"; sync(); });
  document.addEventListener("keydown", function (ev) {
    var tg = ev.target && ev.target.tagName; if (tg === "INPUT" || tg === "SELECT" || tg === "TEXTAREA" || tg === "BUTTON") return;
    if (ev.key === " " && !ev.repeat) { arranca().then(function () { sync(true); }, function () {}); ui.espacio = true; aire.classList.add("on"); sync(); ev.preventDefault(); return; }
    if (ev.repeat || ev.ctrlKey || ev.metaKey || ev.altKey) return; var n = TECLAS[ev.key.toLowerCase()]; if (n === undefined) return;
    arranca().then(function () { sync(true); }, function () {}); ui.kb[ev.key.toLowerCase()] = 1; ui.nota = n; tec.children[n].classList.add("on"); sync();
  });
  document.addEventListener("keyup", function (ev) {
    if (ev.key === " ") { ui.espacio = false; if (!ui.soplo) aire.classList.remove("on"); sync(); return; }
    var kk = ev.key.toLowerCase(), n = TECLAS[kk]; if (n === undefined) return; delete ui.kb[kk]; tec.children[n].classList.remove("on"); sync();
  });
  var tec = $("teclas");
  for (var i = 0; i < 13; i++) (function (i) {
    var b = document.createElement("button"); b.type = "button"; b.textContent = NOTAS[i]; b.setAttribute("aria-label", "Nota " + (i + 1)); if (NEG[i]) b.className = "neg"; tec.appendChild(b);
    b.addEventListener("pointerdown", function (ev) { arranca().then(function () { sync(true); }, function () {}); ui.teclas[i] = 1; ui.nota = i; b.classList.add("on"); try { b.setPointerCapture(ev.pointerId); } catch (e) {} sync(); ev.preventDefault(); });
    function up() { delete ui.teclas[i]; b.classList.remove("on"); sync(); }
    b.addEventListener("pointerup", up); b.addEventListener("pointercancel", up);
  })(i);
  function rango(id, fn, fmt) { var s = $("s-" + id), o = $("o-" + id); function f() { fn(+s.value); o.textContent = fmt(+s.value); } s.addEventListener("input", function () { f(); sync(); }); f(); return s; }
  var sBase = rango("base", function (v) { ui.base = v; }, function (v) { return v + " Hz"; });
  rango("tens", function (v) { ui.tens = v / 100; }, function (v) { return v + " %"; });
  rango("vib", function (v) { ui.vib = v / 100; }, function (v) { return v + " %"; });
  var sLen = rango("len", function () {}, function (v) { return v + " %"; });
  sLen.addEventListener("change", function () { arranca().then(function () { post({ t: "len", len: +sLen.value / 100 }); }, function () {}); });
  $("preset").addEventListener("change", function () { var p = PRESETS[this.value]; sBase.value = p[0]; sLen.value = p[1]; sBase.dispatchEvent(new Event("input")); sLen.dispatchEvent(new Event("input")); sLen.dispatchEvent(new Event("change")); });
  var FINO = [["tx", "Posición de la lengua", .2, .86, .01, 100, "%"], ["ta", "Apertura bajo la lengua", 0, 5, .05, 1, "cm²"], ["pt", "Posición de la punta", .74, .97, .01, 100, "%"], ["pa", "Apertura bajo la punta", 0, 4, .05, 1, "cm²"],
    ["jaw", "Mandíbula", 0, 1, .01, 100, "%"], ["la", "Apertura de los labios", 0, 7, .05, 1, "cm²"], ["lp", "Labios redondeados", 0, 1, .01, 100, "%"], ["vel", "Velo (aire por la nariz)", 0, 1, .01, 100, "%"]], sl = {};
  FINO.forEach(function (f) {
    var l = document.createElement("label"), s = document.createElement("span"), o = document.createElement("output"), r = document.createElement("input"); s.textContent = f[1] + " "; s.appendChild(o);
    r.type = "range"; r.min = f[2]; r.max = f[3]; r.step = f[4]; r.value = par[f[0]]; l.appendChild(s); l.appendChild(r); $("fino").appendChild(l); sl[f[0]] = [r, o, f];
    r.addEventListener("input", function () { arranca().then(function () { sync(true); }, function () {}); par[f[0]] = +r.value; o.textContent = Math.round(r.value * f[5]) + " " + f[6]; arts(); });
    o.textContent = Math.round(par[f[0]] * f[5]) + " " + f[6];
  });
  function finos() { for (var k in sl) { var x = sl[k]; if (document.activeElement !== x[0]) { x[0].value = par[k]; x[1].textContent = Math.round(par[k] * x[2][5]) + " " + x[2][6]; } } }

  // botones de fonemas
  var VOCALES = ["a", "e", "i", "o", "u"], CONS = [["p", "P"], ["b", "B"], ["t", "T"], ["d", "D"], ["k", "K"], ["g", "G"], ["m", "M"], ["n", "N"], ["ñ", "Ñ"], ["s", "S"], ["f", "F"], ["j", "J"], ["l", "L"], ["r", "R"], ["rr", "RR"], ["ch", "CH"], ["y", "Y"]];
  VOCALES.forEach(function (v) { var b = document.createElement("button"); b.type = "button"; b.textContent = v.toUpperCase(); $("g-voc").appendChild(b); botones["v" + v] = b; b.addEventListener("click", function () { vocalSolo(v); }); });
  CONS.forEach(function (cc) { var b = document.createElement("button"); b.type = "button"; b.textContent = cc[1]; $("g-con").appendChild(b); botones[cc[0]] = b; b.addEventListener("click", function () { var v = $("vac").value, l = cc[0]; decir((l === "g" && (v === "e" || v === "i") ? "gu" : l) + v, l); }); });
  $("f-pal").addEventListener("submit", function (ev) { ev.preventDefault(); decir($("t-pal").value, null); });
  $("b-para").addEventListener("click", para);
  document.addEventListener("visibilitychange", function () { if (document.hidden) { ui.mant = false; ui.soplo = false; ui.espacio = false; $("b-mant").setAttribute("aria-pressed", "false"); aire.classList.remove("on"); para(); } });
  window.__sint = { par: par, ui: ui, get est() { return est; }, decir: decir, vocalSolo: vocalSolo, arranca: arranca, get listo() { return listo; }, post: post };
  requestAnimationFrame(cuadro);
})();
