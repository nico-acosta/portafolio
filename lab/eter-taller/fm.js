/* Éter FM: reproductor de la música del juego. Usa el mismo secuenciador y las mismas pistas (../eter/funk.js y temas.js). */
(function () {
  "use strict";
  var E = window.Eter, F = E && E.Funk, T = E && E.Temas, INFO = E && E.TemasInfo;
  var $ = function (id) { return document.getElementById(id); };
  if (!F || !T || !INFO) { $("fm-estado").textContent = "No se pudo cargar la música del juego."; return; }
  var JINGLES = { cristal: 1, nivel: 1, mision: 1, secreto: 1, victoria: 1, derrota: 1 };
  var CAPAS = [["dr", "Batería"], ["pc", "Congas"], ["pb", "Clave"], ["pe", "Shaker y cencerro"], ["bs", "Bajo"], ["st", "Acordes"], ["br", "Metales"], ["ky", "Teclas"], ["ld", "Melodía"], ["ar", "Destellos"]];
  var ctx = null, outG = null, an = null, cur = null, timer = null, orden = [], pos = 0;
  var est = { i: 0, vol: .8, tempo: 1, modo: "lista", azar: false, silencio: {}, solo: null, sonando: false };
  try { var gd = JSON.parse(localStorage.getItem("eterfm") || "{}"); if (typeof gd.vol === "number") est.vol = gd.vol; if (gd.modo) est.modo = gd.modo; if (gd.azar) est.azar = true; } catch (e) {}
  function guarda() { try { localStorage.setItem("eterfm", JSON.stringify({ vol: est.vol, modo: est.modo, azar: est.azar })); } catch (e) {} }
  function estado(t) { $("fm-estado").textContent = t || ""; }

  function init() {
    if (ctx) { if (ctx.state === "suspended") ctx.resume(); return true; }
    var C = window.AudioContext || window.webkitAudioContext; if (!C) { estado("Tu navegador no admite audio Web."); return false; }
    ctx = new C(); outG = ctx.createGain(); var comp = ctx.createDynamicsCompressor(); comp.threshold.value = -6; comp.knee.value = 8; comp.ratio.value = 3; comp.attack.value = .012; comp.release.value = .25;
    an = ctx.createAnalyser(); an.fftSize = 512; an.smoothingTimeConstant = .78; outG.connect(comp); comp.connect(an); an.connect(ctx.destination); aplicaVol(); return true;
  }
  function aplicaVol() { if (outG) outG.gain.value = est.vol * est.vol * .6; }
  function base(i) { return F.prepara(T[INFO[i][0]]); }
  /* parámetros vivos: tempo y capas silenciadas se leen en cada compás */
  function activo(b) {
    var mu = {}; CAPAS.forEach(function (c) { var k = c[0]; mu[k] = est.solo ? est.solo !== k : !!est.silencio[k]; });
    var bpm = b.bpm * est.tempo, o = {}; for (var k in b) o[k] = b[k]; o.bpm = bpm; o.barDur = 60 / bpm * 4; o.mute = mu; return o;
  }
  function parar(suave) {
    if (timer) clearInterval(timer); timer = null;
    if (cur && cur.g) { try { cur.g.gain.cancelScheduledValues(ctx.currentTime); cur.g.gain.setTargetAtTime(0, ctx.currentTime, suave ? .08 : .01); } catch (e) {} }
    cur = null;
  }
  function arranca(i, barra) {
    if (!init()) return; parar(true); if (est.i !== i) { est.silencio = {}; est.solo = null; } est.i = i; est.sonando = true;
    var b = base(i), g = ctx.createGain(); g.gain.value = F.NIVEL; g.connect(outG);
    var c = { i: i, g: g, b: b, bar: barra || 0, ini: barra || 0, t: ctx.currentTime + .1, marcas: [], fin: false, tFin: 0 }; cur = c;
    function pasar() {
      if (cur !== c) return; var lim = ctx.currentTime + .5;
      while (!c.fin && c.t < lim) {
        var P = activo(b); try { F.barra(ctx, g, P, c.bar, c.t); } catch (e) {}
        c.marcas.push({ t: c.t, bar: c.bar, dur: P.barDur }); if (c.marcas.length > 40) c.marcas.shift(); c.t += P.barDur; c.bar++;
        if (est.modo !== "pista" && c.bar % b.bars === 0) { c.fin = true; c.tFin = c.t; }
      }
      if (c.fin && ctx.currentTime >= c.tFin - .05) { alTerminar(); }
    }
    pasar(); timer = setInterval(pasar, 60); pinta();
  }
  function alTerminar() {
    var i = est.i; parar(false);
    if (est.modo === "lista") siguiente(); else { est.sonando = false; pinta(); }
  }
  function alternar() {
    if (!init()) return;
    if (est.sonando && ctx.state === "running") { ctx.suspend(); est.sonando = false; } else if (cur) { ctx.resume(); est.sonando = true; } else arranca(est.i, 0);
    pinta();
  }
  function reorden() {
    orden = INFO.map(function (_, k) { return k; });
    if (est.azar) { for (var k = orden.length - 1; k > 0; k--) { var j = Math.floor(Math.random() * (k + 1)), t = orden[k]; orden[k] = orden[j]; orden[j] = t; } var q = orden.indexOf(est.i); orden.splice(q, 1); orden.unshift(est.i); }
    pos = orden.indexOf(est.i);
  }
  function siguiente() { reorden(); arranca(orden[(pos + 1) % orden.length], 0); }
  function anterior() {
    if (cur && ctx && ctx.currentTime - (cur.marcas[0] ? cur.marcas[0].t : 0) > 3 && cur.bar - cur.ini > 1) { arranca(est.i, 0); return; }
    reorden(); arranca(orden[(pos - 1 + orden.length) % orden.length], 0);
  }

  /* ---------- interfaz ---------- */
  var lista = $("fm-lista"), botones = [];
  function fmt(s) { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ":" + ("0" + (s % 60)).slice(-2); }
  function construyeLista() {
    var grupos = [["Escenas del juego", function (r) { return !JINGLES[r[0]]; }], ["Jingles", function (r) { return !!JINGLES[r[0]]; }]];
    grupos.forEach(function (gr) {
      var pie = lista.parentNode.querySelector(".fm-pie"), h = document.createElement("h3"); h.textContent = gr[0]; lista.parentNode.insertBefore(h, pie); var ul = document.createElement("ul"); ul.className = "fm-lista"; lista.parentNode.insertBefore(ul, pie);
      INFO.forEach(function (r, i) {
        if (!gr[1](r)) return; var b = base(i), li = document.createElement("li"), bt = document.createElement("button"); bt.type = "button";
        bt.innerHTML = "<b></b><small></small>"; bt.firstChild.textContent = r[1]; bt.lastChild.textContent = r[2] + " · " + b.bpm + " BPM · " + fmt(b.bars * 60 / b.bpm * 4);
        bt.addEventListener("click", function () { arranca(i, 0); }); li.appendChild(bt); ul.appendChild(li); botones[i] = bt;
      });
    });
    lista.remove();
  }
  var mixEl = $("fm-mix");
  function construyeMix() {
    mixEl.innerHTML = ""; var b = base(est.i);
    CAPAS.forEach(function (c) {
      var k = c[0], hay = /^(dr|pc|pb|pe)$/.test(k) ? !!b[k] : !!b.capas[k]; if (!hay) return;
      var w = document.createElement("div"); w.className = "fm-capa"; w.setAttribute("data-capa", k);
      var sp = document.createElement("span"); sp.textContent = c[1];
      var bm = document.createElement("button"); bm.type = "button"; bm.textContent = "Silenciar"; bm.setAttribute("aria-label", "Silenciar " + c[1]);
      var bs = document.createElement("button"); bs.type = "button"; bs.textContent = "Solo"; bs.setAttribute("aria-label", "Solo " + c[1]);
      bm.addEventListener("click", function () { est.silencio[k] = !est.silencio[k]; if (est.solo) est.solo = null; refrescaMix(); });
      bs.addEventListener("click", function () { est.solo = est.solo === k ? null : k; refrescaMix(); });
      w.appendChild(sp); w.appendChild(bm); w.appendChild(bs); mixEl.appendChild(w);
    });
    refrescaMix();
  }
  function refrescaMix() {
    Array.prototype.forEach.call(mixEl.children, function (w) {
      var k = w.getAttribute("data-capa"), off = est.solo ? est.solo !== k : !!est.silencio[k]; w.classList.toggle("off", off);
      var b = w.querySelectorAll("button"); b[0].setAttribute("aria-pressed", String(!!est.silencio[k] && !est.solo)); b[1].setAttribute("aria-pressed", String(est.solo === k));
    });
  }
  function pinta() {
    var r = INFO[est.i]; $("fm-titulo").textContent = r[1]; $("fm-escena").textContent = r[2] + " · " + r[3] + " · " + Math.round(base(est.i).bpm * est.tempo) + " BPM";
    $("fm-desc").textContent = r[4]; var pl = $("fm-play"); pl.textContent = est.sonando ? "Pausa" : "Play"; pl.setAttribute("aria-label", est.sonando ? "Pausar" : "Reproducir");
    botones.forEach(function (b, i) { if (b) b.setAttribute("aria-current", i === est.i ? "true" : "false"); });
    var bars = base(est.i).bars; $("fm-pos").max = String(bars * 100); $("fm-total").textContent = fmt(bars * 60 / (base(est.i).bpm * est.tempo) * 4);
    construyeMix();
    document.title = (est.sonando ? "▶ " : "") + r[1] + " · Éter FM";
    try { if ("mediaSession" in navigator) { navigator.mediaSession.metadata = new MediaMetadata({ title: r[1], artist: "Éter FM", album: r[2] }); } } catch (e) {}
  }
  var arrastrando = false;
  $("fm-play").addEventListener("click", alternar);
  $("fm-sig").addEventListener("click", function () { siguiente(); });
  $("fm-ant").addEventListener("click", function () { anterior(); });
  $("fm-azar").addEventListener("click", function () { est.azar = !est.azar; this.setAttribute("aria-pressed", String(est.azar)); guarda(); reorden(); });
  $("fm-modo").addEventListener("change", function () { est.modo = this.value; guarda(); if (cur) { cur.fin = false; } });
  $("fm-vol").addEventListener("input", function () { est.vol = this.value / 100; aplicaVol(); guarda(); });
  $("fm-tempo").addEventListener("input", function () { est.tempo = this.value / 100; $("fm-tempo-v").textContent = this.value + " %"; pinta(); });
  var pos0 = $("fm-pos");
  pos0.addEventListener("pointerdown", function () { arrastrando = true; });
  pos0.addEventListener("change", function () { arrastrando = false; arranca(est.i, Math.min(base(est.i).bars - 1, Math.floor(this.value / 100))); });
  document.addEventListener("keydown", function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return; var cu = document.getElementById("tl-cuerpo"); if (cu && cu.dataset.activa !== "musica") return; var t = e.target; if (t && /^(INPUT|SELECT|TEXTAREA|BUTTON)$/.test(t.tagName)) return;
    if (e.key === " ") { e.preventDefault(); alternar(); } else if (e.key === "n" || e.key === "N") siguiente(); else if (e.key === "p" || e.key === "P") anterior();
  });
  try { if ("mediaSession" in navigator) { navigator.mediaSession.setActionHandler("play", alternar); navigator.mediaSession.setActionHandler("pause", alternar); navigator.mediaSession.setActionHandler("nexttrack", siguiente); navigator.mediaSession.setActionHandler("previoustrack", anterior); } } catch (e) {}

  /* ---------- visualizador y progreso ---------- */
  var cv = $("fm-cv"), g = cv.getContext("2d"), datos = null, reducido = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function ajusta() { var r = cv.getBoundingClientRect(), d = Math.min(2, window.devicePixelRatio || 1); cv.width = Math.round(r.width * d); cv.height = Math.round(r.height * d); }
  window.addEventListener("resize", ajusta); ajusta();
  function dibuja() {
    requestAnimationFrame(dibuja); if (document.hidden) return;
    var w = cv.width, h = cv.height; g.fillStyle = "#070a16"; g.fillRect(0, 0, w, h);
    var n = 48, bw = w / n, v;
    if (an && est.sonando) { if (!datos) datos = new Uint8Array(an.frequencyBinCount); an.getByteFrequencyData(datos); } 
    for (var k = 0; k < n; k++) {
      var idx = Math.floor(Math.pow(k / n, 1.6) * datos_len()), val = datos && est.sonando ? datos[idx] / 255 : .04 + (reducido ? 0 : .02 * Math.sin(k * .5 + performance.now() / 700));
      var bh = Math.max(3, val * h * .78), x = k * bw, gr = g.createLinearGradient(0, h - bh, 0, h); gr.addColorStop(0, "#ff3df2"); gr.addColorStop(1, "#00e5ff");
      g.fillStyle = gr; g.fillRect(x + bw * .15, h - bh, bw * .7, bh);
    }
    if (cur && ctx) {
      var ahora = ctx.currentTime, m = null; for (var q = cur.marcas.length - 1; q >= 0; q--) if (cur.marcas[q].t <= ahora) { m = cur.marcas[q]; break; }
      if (m) {
        var bars = cur.b.bars, fr = Math.min(1, (ahora - m.t) / m.dur), p = (m.bar % bars) + fr;
        if (!arrastrando) pos0.value = String(Math.round(p * 100));
        $("fm-tiempo").textContent = fmt(p * m.dur);
        g.fillStyle = "#ffe97a"; g.fillRect(0, h - 4, w * (p / bars), 4);
      }
    }
  }
  function datos_len() { return an ? an.frequencyBinCount * .55 : 1; }

  /* ---------- descarga en WAV (se renderiza en tu dispositivo) ---------- */
  function wav(buf) {
    var d = buf.getChannelData(0), n = d.length, sr = buf.sampleRate, ab = new ArrayBuffer(44 + n * 2), v = new DataView(ab), i;
    function s(o, t) { for (var q = 0; q < t.length; q++) v.setUint8(o + q, t.charCodeAt(q)); }
    s(0, "RIFF"); v.setUint32(4, 36 + n * 2, true); s(8, "WAVE"); s(12, "fmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, sr, true); v.setUint32(28, sr * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); s(36, "data"); v.setUint32(40, n * 2, true);
    var pico = 0; for (i = 0; i < n; i++) pico = Math.max(pico, Math.abs(d[i])); var k = pico > 0 ? .9 / pico : 1;
    for (i = 0; i < n; i++) v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, d[i] * k)) * 32767, true);
    return new Blob([ab], { type: "audio/wav" });
  }
  $("fm-desc-wav").addEventListener("click", function () {
    var btn = this, i = est.i, b = base(i), P = activo(b), sr = 44100, dur = b.bars * P.barDur + 1.6, Off = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    if (!Off) { estado("Tu navegador no puede renderizar audio sin conexión."); return; }
    btn.disabled = true; estado("Renderizando «" + INFO[i][1] + "»…");
    setTimeout(function () {
      try {
        var oc = new Off(1, Math.ceil(dur * sr), sr), comp = oc.createDynamicsCompressor(), m = oc.createGain(); comp.threshold.value = -6; comp.knee.value = 8; comp.ratio.value = 3; comp.attack.value = .012; comp.release.value = .25; m.gain.value = .13 * F.NIVEL; m.connect(comp); comp.connect(oc.destination);
        for (var j = 0; j < b.bars; j++) F.barra(oc, m, P, j, .1 + j * P.barDur);
        var p = oc.startRendering();
        p.then(function (buf) {
          var url = URL.createObjectURL(wav(buf)), a = document.createElement("a"); a.href = url; a.download = "eter-fm-" + INFO[i][0] + ".wav"; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
          estado("Listo: se descargó eter-fm-" + INFO[i][0] + ".wav"); btn.disabled = false;
        }, function () { estado("No se pudo renderizar."); btn.disabled = false; });
      } catch (e) { estado("No se pudo renderizar."); btn.disabled = false; }
    }, 30);
  });

  $("fm-vol").value = String(Math.round(est.vol * 100)); $("fm-modo").value = est.modo; $("fm-azar").setAttribute("aria-pressed", String(est.azar));
  construyeLista(); reorden(); pinta(); dibuja();
  window.EterFM = { est: est, arranca: arranca, get ctx() { return ctx; }, get cur() { return cur; } };
})();
