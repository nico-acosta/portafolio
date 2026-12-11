(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var ES = ["Do", "Do♯", "Re", "Re♯", "Mi", "Fa", "Fa♯", "Sol", "Sol♯", "La", "La♯", "Si"], EN = ["C", "C♯", "D", "D♯", "E", "F", "F♯", "G", "G♯", "A", "A♯", "B"];
  var FMIN = 60, FMAX = 5000, LOGR = Math.log(FMAX / FMIN);
  var est = { ac: null, an: null, stream: null, src: null, archivo: null, buf: null, fdata: null, pausa: false, a4: 440, nom: "es", min: null, max: null, hist: [], estable: 0, ultOk: -9, ultUI: 0, midi: null, modo: null };
  var cvE = $("espec"), cE = cvE.getContext("2d"), cvA = $("aguja"), cA = cvA.getContext("2d"), W = cvE.width, H = cvE.height, PASO = 2;
  var LUT = (function () {
    var st = [[0, [5, 6, 15]], [.28, [38, 18, 120]], [.55, [255, 77, 240]], [.8, [0, 229, 255]], [1, [255, 255, 255]]], out = [], i, j;
    for (i = 0; i < 256; i++) {
      var u = i / 255; for (j = 1; j < st.length - 1 && u > st[j][0]; j++);
      var a = st[j - 1], b = st[j], k = (u - a[0]) / (b[0] - a[0]);
      out.push([0, 1, 2].map(function (c) { return Math.round(a[1][c] + (b[1][c] - a[1][c]) * k); }));
    }
    return out;
  })();
  var yFreq = function (f) { return H - 1 - Math.log(Math.max(FMIN, Math.min(FMAX, f)) / FMIN) / LOGR * (H - 1); };

  // ---------- Detección de tono (YIN) ----------
  function yin(buf, sr) {
    var Wn = 2048, maxT = Math.min(buf.length - Wn - 2, Math.floor(sr / 65)), minT = Math.floor(sr / 1100), d = new Float32Array(maxT + 2), t, i;
    if (maxT <= minT) return null;
    for (t = 1; t <= maxT + 1; t++) { var s = 0; for (i = 0; i < Wn; i++) { var x = buf[i] - buf[i + t]; s += x * x; } d[t] = s; }
    var run = 0; d[0] = 1; for (t = 1; t <= maxT + 1; t++) { run += d[t]; d[t] = run > 0 ? d[t] * t / run : 1; }
    var tau = -1; for (t = minT; t <= maxT; t++) { if (d[t] < .15) { while (t + 1 <= maxT && d[t + 1] < d[t]) t++; tau = t; break; } }
    if (tau < 0) return null;
    var x0 = d[tau - 1], x1 = d[tau], x2 = d[tau + 1], den = x0 - 2 * x1 + x2, sh = den !== 0 ? (x0 - x2) / (2 * den) : 0;
    if (Math.abs(sh) > 1) sh = 0;
    return { f: sr / (tau + sh), c: 1 - x1 };
  }
  function nombre(m) { return (est.nom === "es" ? ES : EN)[((m % 12) + 12) % 12]; }
  function etiqueta(m) { return nombre(m) + (Math.floor(m / 12) - 1); }

  // ---------- Audio ----------
  function inicia() {
    if (est.ac) { if (est.ac.state === "suspended") est.ac.resume(); return true; }
    var A = window.AudioContext || window.webkitAudioContext; if (!A) { estado("Este navegador no soporta Web Audio."); return false; }
    est.ac = new A(); est.an = est.ac.createAnalyser(); est.an.fftSize = 4096; est.an.smoothingTimeConstant = .35; est.an.minDecibels = -95; est.an.maxDecibels = -25;
    est.buf = new Float32Array(est.an.fftSize); est.fdata = new Uint8Array(est.an.frequencyBinCount); return true;
  }
  function estado(t) { $("estado").textContent = t; }
  function paraFuentes() {
    if (est.stream) { est.stream.getTracks().forEach(function (t) { t.stop(); }); est.stream = null; }
    if (est.src) { try { est.src.disconnect(); } catch (e) {} est.src = null; }
    if (est.archivo) { try { est.archivo.onended = null; est.archivo.stop(); } catch (e) {} try { est.archivo.disconnect(); } catch (e) {} est.archivo = null; }
    est.modo = null; $("b-mic").textContent = "Activar micrófono"; $("b-mic").setAttribute("aria-pressed", "false");
  }
  function mic() {
    if (est.modo === "mic") { paraFuentes(); estado("Micrófono apagado."); return; }
    if (!inicia()) return; paraFuentes();
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { estado("Este navegador no permite usar el micrófono aquí. Prueba con “Analizar un archivo”."); return; }
    estado("Pidiendo permiso del micrófono…");
    navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }).then(function (s) {
      est.stream = s; est.src = est.ac.createMediaStreamSource(s); est.src.connect(est.an); est.modo = "mic";
      $("b-mic").textContent = "Apagar micrófono"; $("b-mic").setAttribute("aria-pressed", "true"); estado("Escuchando… canta o toca una nota sostenida.");
    }, function (e) {
      estado(e && e.name === "NotAllowedError" ? "No diste permiso para usar el micrófono. Puedes permitirlo en la barra de direcciones o usar “Analizar un archivo”." : "No se pudo abrir el micrófono (¿hay uno conectado?). Prueba con “Analizar un archivo”.");
    });
  }
  function archivo(f) {
    if (!f || !inicia()) return; paraFuentes(); estado("Leyendo " + f.name + "…");
    var leer = f.arrayBuffer ? f.arrayBuffer() : new Promise(function (ok, no) { var r = new FileReader(); r.onload = function () { ok(r.result); }; r.onerror = no; r.readAsArrayBuffer(f); });
    leer.then(function (ab) { return new Promise(function (ok, no) { est.ac.decodeAudioData(ab, ok, no); }); }).then(function (b) {
      var s = est.ac.createBufferSource(); s.buffer = b; s.connect(est.an); est.an.connect(est.ac.destination); s.start(); est.archivo = s; est.modo = "archivo";
      s.onended = function () { if (est.archivo === s) { paraFuentes(); try { est.an.disconnect(est.ac.destination); } catch (e) {} estado("Terminó el archivo."); } };
      $("b-mic").textContent = "Detener"; $("b-mic").setAttribute("aria-pressed", "true"); estado("Reproduciendo y analizando: " + f.name);
    }).catch(function () { estado("No pude leer ese archivo como audio."); });
  }

  // ---------- Análisis por cuadro ----------
  function mediana(a) { var b = a.slice().sort(function (x, y) { return x - y; }); return b[Math.floor(b.length / 2)]; }
  var estadoNota = { m: null, cents: 0, f: 0, conf: 0 };
  function analiza(ahora) {
    var an = est.an, sr = est.ac.sampleRate, rms = 0, i;
    an.getFloatTimeDomainData(est.buf); for (i = 0; i < est.buf.length; i++) rms += est.buf[i] * est.buf[i]; rms = Math.sqrt(rms / est.buf.length);
    var p = rms > .006 ? yin(est.buf, sr) : null;
    if (p && p.c > .8 && p.f > 65 && p.f < 1100) {
      var m = 69 + 12 * Math.log2(p.f / est.a4); est.hist.push(m); if (est.hist.length > 5) est.hist.shift();
      var med = mediana(est.hist), n = Math.round(med); est.midi = med; est.ultOk = ahora;
      estadoNota.m = n; estadoNota.cents = (med - n) * 100; estadoNota.f = p.f; estadoNota.conf = p.c;
      var estab = est.hist.length >= 5 && Math.max.apply(null, est.hist) - Math.min.apply(null, est.hist) < 1;
      est.estable = estab ? est.estable + 1 : 0;
      if (est.estable >= 4 && p.c > .9) { var mm = Math.round(med); if (est.min === null || mm < est.min) est.min = mm; if (est.max === null || mm > est.max) est.max = mm; }
      return p;
    }
    if (ahora - est.ultOk > .35) { est.hist = []; est.estable = 0; est.midi = null; }
    return null;
  }
  function columna(p) {
    var an = est.an, hz = est.ac.sampleRate / an.fftSize, img = cE.createImageData(PASO, H), y, k, o;
    an.getByteFrequencyData(est.fdata);
    cE.drawImage(cvE, -PASO, 0);
    for (y = 0; y < H; y++) {
      var f = FMIN * Math.exp((H - 1 - y) / (H - 1) * LOGR), b = f / hz, b0 = Math.floor(b), v = est.fdata[b0] || 0;
      if (b > 1.5) { var b1 = Math.min(est.fdata.length - 1, Math.ceil(f * 1.03 / hz)); for (k = b0; k <= b1; k++) if (est.fdata[k] > v) v = est.fdata[k]; }
      var c = LUT[v];
      for (k = 0; k < PASO; k++) { o = (y * PASO + k) * 4; img.data[o] = c[0]; img.data[o + 1] = c[1]; img.data[o + 2] = c[2]; img.data[o + 3] = 255; }
    }
    cE.putImageData(img, W - PASO, 0);
    if (p) { var yy = yFreq(p.f); cE.fillStyle = "#ffffff"; cE.shadowColor = "#7dffb4"; cE.shadowBlur = 6; cE.fillRect(W - PASO - 1, yy - 2, PASO + 1, 4); cE.shadowBlur = 0; }
  }
  function dibujaAguja() {
    var w = 300, h = 70, c = cA, k = cvA.width / w, cents = estadoNota.cents, vivo = est.midi !== null;
    var dpr = Math.min(2, window.devicePixelRatio || 1), r = cvA.getBoundingClientRect(), pw = Math.max(1, Math.round(r.width * dpr));
    if (cvA.width !== pw) { cvA.width = pw; cvA.height = Math.round(pw * h / w); } k = cvA.width / w;
    c.setTransform(k, 0, 0, k, 0, 0); c.fillStyle = "#05060f"; c.fillRect(0, 0, w, h);
    for (var i = -50; i <= 50; i += 10) { var x = w / 2 + i * (w - 40) / 100, g = i === 0; c.strokeStyle = g ? "#7dffb4" : "rgba(143,160,200,.55)"; c.lineWidth = g ? 2.5 : 1.2; c.beginPath(); c.moveTo(x, g ? 14 : 24); c.lineTo(x, 44); c.stroke(); }
    c.fillStyle = "#6f7ea6"; c.font = "10px 'IBM Plex Sans', sans-serif"; c.textAlign = "center"; c.fillText("♭ bajo", 34, 62); c.fillText("afinado", w / 2, 62); c.fillText("alto ♯", w - 34, 62);
    if (vivo) {
      var ok = Math.abs(cents) < 6, nx = w / 2 + Math.max(-50, Math.min(50, cents)) * (w - 40) / 100;
      c.save(); c.shadowColor = ok ? "#19ffb0" : "#ff4df0"; c.shadowBlur = 12; c.strokeStyle = ok ? "#7dffb4" : "#ff4df0"; c.lineWidth = 4; c.lineCap = "round"; c.beginPath(); c.moveTo(nx, 8); c.lineTo(nx, 50); c.stroke(); c.restore();
    }
  }
  function ui(ahora) {
    var vivo = est.midi !== null, n = $("nota");
    if (vivo) {
      var nn = estadoNota.m; n.textContent = nombre(nn); n.className = "an-n" + (Math.abs(estadoNota.cents) < 6 ? " ok" : ""); $("oct").textContent = "octava " + (Math.floor(nn / 12) - 1);
      $("hz").textContent = estadoNota.f.toFixed(1).replace(".", ",") + " Hz"; var c = Math.round(estadoNota.cents); $("cents").textContent = (c > 0 ? "+" : "") + c + " cents" + (Math.abs(c) < 6 ? " · afinado" : c > 0 ? " · un poco alto" : " · un poco bajo");
    } else if (ahora - est.ultOk > .8) { n.textContent = "—"; n.className = "an-n"; $("oct").innerHTML = "&nbsp;"; $("hz").textContent = est.modo ? "Sin tono claro" : "Sin señal"; $("cents").innerHTML = "&nbsp;"; }
    $("rango").textContent = est.min === null ? "—" : etiqueta(est.min) + " a " + etiqueta(est.max);
  }
  var ultT = 0;
  function cuadro(ts) {
    requestAnimationFrame(cuadro); var ahora = ts / 1000;
    if (est.an && est.modo && !est.pausa) {
      var p = analiza(ahora); columna(p);
      if (ahora - est.ultUI > .06) { est.ultUI = ahora; ui(ahora); dibujaAguja(); }
    } else if (ts - ultT > 200) { ultT = ts; dibujaAguja(); }
  }

  // ---------- Controles ----------
  function ejes() {
    var cont = $("ejes"), fs = [100, 200, 400, 800, 1600, 3200];
    fs.forEach(function (f) { var y = yFreq(f) / H * 100, s = document.createElement("span"), l = document.createElement("i"); s.style.top = y + "%"; s.textContent = f >= 1000 ? (f / 1000).toString().replace(".", ",") + " kHz" : f + " Hz"; l.style.top = y + "%"; cont.appendChild(l); cont.appendChild(s); });
  }
  $("b-mic").addEventListener("click", function () { if (est.modo === "archivo") { paraFuentes(); estado("Detenido."); } else mic(); });
  $("b-file").addEventListener("change", function () { archivo(this.files[0]); this.value = ""; });
  $("b-pausa").addEventListener("click", function () { est.pausa = !est.pausa; this.setAttribute("aria-pressed", est.pausa); this.textContent = est.pausa ? "Seguir" : "Pausar"; });
  $("a4").addEventListener("input", function () { var v = +this.value; if (v >= 400 && v <= 480) { est.a4 = v; est.hist = []; } });
  $("nom").addEventListener("change", function () { est.nom = this.value; ui(performance.now() / 1000); });
  $("b-rango").addEventListener("click", function () { est.min = est.max = null; $("rango").textContent = "—"; });
  document.addEventListener("visibilitychange", function () { if (document.hidden && est.modo === "mic") { paraFuentes(); estado("Micrófono apagado al salir de la pestaña. Vuelve a activarlo."); } });
  cE.fillStyle = "#05060f"; cE.fillRect(0, 0, W, H); ejes(); dibujaAguja();
  window.__an = { est: est, yin: yin, estadoNota: estadoNota, archivo: archivo };
  requestAnimationFrame(cuadro);
})();
