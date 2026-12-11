(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var KEY = "lab-espectrograma-v1";
  var NOM = ["Do", "Do♯", "Re", "Re♯", "Mi", "Fa", "Fa♯", "Sol", "Sol♯", "La", "La♯", "Si"];
  var cv = $("espec"), ctx = cv.getContext("2d"), cl = $("lado"), cs = cl.getContext("2d");
  var ML = 54, MB = 22, CW = 1000, CH = 460, PW = CW - ML, PH = CH - MB;
  var S = { esc: "log", min: 20, max: 10000, T: 10, fft: 4096, piso: -95, techo: -25, pal: "neon", nota: false };
  var est = { ac: null, an: null, src: null, stream: null, modo: null, sr: 44100, bins: 0, tmp: null, td: null, pausa: false, vEnd: 0, hover: null, drag: null, TT: null, hop: .05, dur: 0, buf: null, play: null, nivel: -120, pico: -120, ultCap: 0, ultPitch: 0, f0: 0, fileName: "" };
  var hist = [], rowA, rowB, rowW, mapa = new Uint8Array(256), lut = new Uint32Array(256), img = null, u32 = null, rowsVer = 0;

  try { var g = JSON.parse(localStorage.getItem(KEY)); if (g) for (var k in S) if (k in g) S[k] = g[k]; } catch (e) {}
  function guarda() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }

  // ---------- Paletas ----------
  var PAL = {
    neon: [[0, [5, 6, 15]], [.28, [38, 18, 120]], [.55, [255, 77, 240]], [.8, [0, 229, 255]], [1, [255, 255, 255]]],
    fuego: [[0, [4, 2, 8]], [.25, [90, 10, 60]], [.5, [230, 50, 20]], [.78, [255, 190, 40]], [1, [255, 255, 235]]],
    hielo: [[0, [3, 5, 14]], [.35, [10, 40, 120]], [.7, [0, 170, 230]], [1, [235, 250, 255]]],
    arco: [[0, [8, 6, 30]], [.2, [30, 40, 190]], [.4, [0, 200, 220]], [.6, [60, 220, 60]], [.8, [250, 220, 30]], [1, [255, 40, 30]]],
    gris: [[0, [0, 0, 0]], [1, [255, 255, 255]]]
  };
  function construyeLut() {
    var st = PAL[S.pal] || PAL.neon, i, j, floor = S.piso, ceil = S.techo; if (ceil - floor < 6) ceil = floor + 6;
    for (i = 0; i < 256; i++) { var db = i / 255 * 120 - 120; mapa[i] = Math.max(0, Math.min(255, Math.round((db - floor) / (ceil - floor) * 255))); }
    for (i = 0; i < 256; i++) {
      var u = i / 255; for (j = 1; j < st.length - 1 && u > st[j][0]; j++);
      var a = st[j - 1], b = st[j], kk = (u - a[0]) / (b[0] - a[0]), r = Math.round(a[1][0] + (b[1][0] - a[1][0]) * kk), gg = Math.round(a[1][1] + (b[1][1] - a[1][1]) * kk), bl = Math.round(a[1][2] + (b[1][2] - a[1][2]) * kk);
      lut[i] = (255 << 24) | (bl << 16) | (gg << 8) | r;
    }
  }

  // ---------- Escala de frecuencia ----------
  function nyq() { return est.sr / 2; }
  function fmax() { return Math.min(S.max || nyq(), nyq()); }
  function fmin() { return S.esc === "lin" ? S.min : Math.max(S.min, 10); }
  function mel(f) { return 2595 * Math.log10(1 + f / 700); }
  function melInv(m) { return 700 * (Math.pow(10, m / 2595) - 1); }
  function fwd(f) { var a = fmin(), b = fmax(); if (S.esc === "lin") return (f - a) / (b - a); if (S.esc === "mel") return (mel(f) - mel(a)) / (mel(b) - mel(a)); return Math.log(f / a) / Math.log(b / a); }
  function inv(u) { var a = fmin(), b = fmax(); if (S.esc === "lin") return a + u * (b - a); if (S.esc === "mel") return melInv(mel(a) + u * (mel(b) - mel(a))); return a * Math.exp(u * Math.log(b / a)); }
  function prepFilas() {
    var B = est.bins || 2048, hzb = est.sr / (B * 2), r; rowA = new Int32Array(PH); rowB = new Int32Array(PH); rowW = new Float32Array(PH);
    for (r = 0; r < PH; r++) {
      var f0 = inv((PH - 1 - r) / PH), f1 = inv((PH - r) / PH), b0 = f0 / hzb, b1 = f1 / hzb;
      if (b1 - b0 < 1) { var bm = (b0 + b1) / 2, i0 = Math.max(0, Math.min(B - 2, Math.floor(bm))); rowA[r] = i0; rowB[r] = i0 + 1; rowW[r] = Math.max(0, Math.min(1, bm - i0)); }
      else { rowA[r] = Math.max(0, Math.min(B - 1, Math.floor(b0))); rowB[r] = Math.max(rowA[r], Math.min(B - 1, Math.floor(b1))); rowW[r] = -1; }
    }
    rowsVer++;
  }
  function filas(col) {
    if (col.rv === rowsVer) return col.rows; var out = col.rows && col.rows.length === PH ? col.rows : new Uint8Array(PH), raw = col.raw, r, i;
    for (r = 0; r < PH; r++) {
      if (rowW[r] < 0) { var m = 0; for (i = rowA[r]; i <= rowB[r]; i++) if (raw[i] > m) m = raw[i]; out[r] = m; }
      else out[r] = raw[rowA[r]] * (1 - rowW[r]) + raw[rowB[r]] * rowW[r];
    }
    col.rows = out; col.rv = rowsVer; return out;
  }

  // ---------- Historial ----------
  function limite() { var per = (est.bins || 2048) + PH + 64; return Math.max(600, Math.min(14000, Math.floor(36e6 / per))); }
  function empuja(raw, t) {
    hist.push({ t: t, raw: raw, rows: null, rv: -1, f0: 0 });
    var cap = limite(); if (hist.length > cap + 300) hist.splice(0, hist.length - cap);
  }
  function tFin() { return est.modo === "archivo" ? est.dur : (est.ac ? est.ac.currentTime : 0); }
  function vEnd() { return est.modo === "archivo" || est.pausa ? est.vEnd : tFin(); }
  function Tv() { return est.TT || S.T; }

  // ---------- Fuentes de audio ----------
  function estado(t) { $("estado").textContent = t; }
  function creaAudio() {
    if (!est.ac) { var A = window.AudioContext || window.webkitAudioContext; if (!A) { estado("Este navegador no soporta Web Audio."); return false; } est.ac = new A(); }
    if (est.ac.state === "suspended") est.ac.resume(); est.sr = est.ac.sampleRate; return true;
  }
  function creaAnalizador() {
    if (est.an) { try { est.an.disconnect(); } catch (e) {} }
    est.an = est.ac.createAnalyser(); est.an.fftSize = S.fft; est.an.smoothingTimeConstant = .15; est.an.minDecibels = -120; est.an.maxDecibels = 0;
    est.bins = est.an.frequencyBinCount; est.tmp = new Uint8Array(est.bins); est.td = new Float32Array(est.an.fftSize); prepFilas();
  }
  function detiene() {
    if (est.stream) { est.stream.getTracks().forEach(function (t) { t.onended = null; t.stop(); }); est.stream = null; }
    if (est.src) { try { est.src.disconnect(); } catch (e) {} est.src = null; }
    if (est.play) { try { est.play.src.onended = null; est.play.src.stop(); } catch (e) {} est.play = null; }
    est.modo = null; est.pausa = false; $("b-pausa").setAttribute("aria-pressed", "false"); $("b-mic").classList.remove("on"); $("b-mic").textContent = "Micrófono"; $("b-play").hidden = true; $("b-pausa").hidden = false;
  }
  function conectaStream(s, modo, txt) {
    est.stream = s; est.src = est.ac.createMediaStreamSource(s); creaAnalizador(); est.src.connect(est.an); est.modo = modo; hist = []; est.TT = null; est.f0 = 0;
    s.getAudioTracks().forEach(function (t) { t.onended = function () { detiene(); estado("La fuente de audio se cortó."); }; });
    estado(txt);
  }
  function mic(deviceId) {
    if (est.modo === "mic" && !deviceId) { detiene(); estado("Micrófono apagado."); return; }
    if (!creaAudio()) return; detiene();
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { estado("Este navegador no permite usar el micrófono en esta página. Prueba con un archivo de audio."); return; }
    estado("Pidiendo permiso del micrófono…");
    var a = { echoCancellation: false, noiseSuppression: false, autoGainControl: false }; if (deviceId) a.deviceId = { exact: deviceId };
    navigator.mediaDevices.getUserMedia({ audio: a }).then(function (s) {
      conectaStream(s, "mic", "Escuchando el micrófono (" + Math.round(est.sr / 1000 * 10) / 10 + " kHz de muestreo, hasta " + Math.round(est.sr / 2000 * 10) / 10 + " kHz).");
      $("b-mic").classList.add("on"); $("b-mic").textContent = "Apagar micrófono";
      if (navigator.mediaDevices.enumerateDevices) navigator.mediaDevices.enumerateDevices().then(function (ds) {
        var ins = ds.filter(function (d) { return d.kind === "audioinput"; }), sel = $("s-dev"), act = s.getAudioTracks()[0] && s.getAudioTracks()[0].getSettings().deviceId;
        if (ins.length > 1) { sel.textContent = ""; ins.forEach(function (d, i) { var o = document.createElement("option"); o.value = d.deviceId; o.textContent = d.label || "Micrófono " + (i + 1); if (d.deviceId === act) o.selected = true; sel.appendChild(o); }); sel.hidden = false; }
      });
    }, function (e) { estado(e && e.name === "NotAllowedError" ? "No diste permiso para usar el micrófono. Puedes permitirlo en la barra de direcciones o usar un archivo de audio." : "No se pudo abrir el micrófono (¿hay uno conectado?)."); });
  }
  function pestana() {
    if (!creaAudio()) return; detiene(); estado("Elige la pestaña y marca “compartir audio de la pestaña”…");
    navigator.mediaDevices.getDisplayMedia({ video: true, audio: true }).then(function (s) {
      var a = s.getAudioTracks(); s.getVideoTracks().forEach(function (t) { t.stop(); });
      if (!a.length) { estado("No llegó audio. Al elegir la pestaña hay que marcar “compartir audio”."); return; }
      conectaStream(new MediaStream(a), "pestana", "Analizando el audio de la pestaña elegida.");
    }, function () { estado("No se compartió ninguna pestaña."); });
  }

  // ---------- Archivos: STFT completo ----------
  function fftPlan(N) {
    var rev = new Uint32Array(N), bits = Math.log2(N), i; for (i = 0; i < N; i++) { var r = 0, x = i; for (var b = 0; b < bits; b++) { r = (r << 1) | (x & 1); x >>= 1; } rev[i] = r; }
    var cs = new Float64Array(N / 2), sn = new Float64Array(N / 2); for (i = 0; i < N / 2; i++) { cs[i] = Math.cos(2 * Math.PI * i / N); sn[i] = -Math.sin(2 * Math.PI * i / N); }
    return { rev: rev, cs: cs, sn: sn, N: N };
  }
  function fft(p, re, im) {
    var N = p.N, i, len, j, k;
    for (i = 0; i < N; i++) { j = p.rev[i]; if (j > i) { var t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } }
    for (len = 2; len <= N; len <<= 1) { var half = len >> 1, step = N / len; for (i = 0; i < N; i += len) for (j = 0, k = 0; j < half; j++, k += step) { var wr = p.cs[k], wi = p.sn[k], a = i + j, b = a + half, xr = re[b] * wr - im[b] * wi, xi = re[b] * wi + im[b] * wr; re[b] = re[a] - xr; im[b] = im[a] - xi; re[a] += xr; im[a] += xi; } }
  }
  var calcId = 0;
  function archivo(f) {
    if (!f || !creaAudio()) return; detiene(); est.fileName = f.name; estado("Leyendo " + f.name + "…");
    var leer = f.arrayBuffer ? f.arrayBuffer() : new Promise(function (ok, no) { var r = new FileReader(); r.onload = function () { ok(r.result); }; r.onerror = no; r.readAsArrayBuffer(f); });
    leer.then(function (ab) { return new Promise(function (ok, no) { est.ac.decodeAudioData(ab, ok, no); }); }).then(function (b) { est.buf = b; stft(); }).catch(function () { estado("No pude leer ese archivo como audio."); });
  }
  function stft() {
    var b = est.buf, N = S.fft, id = ++calcId; if (!b) return; est.sr = b.sampleRate; est.bins = N / 2; est.modo = "archivo"; est.dur = b.duration; est.TT = Math.min(b.duration, 600); est.vEnd = b.duration;
    var len = b.length, mono = new Float32Array(len), c, i; for (c = 0; c < b.numberOfChannels; c++) { var d = b.getChannelData(c); for (i = 0; i < len; i++) mono[i] += d[i] / b.numberOfChannels; }
    var ncols = Math.max(150, Math.min(2400, Math.floor(b.duration * 40))), hop = Math.max(1, Math.floor((len - N) / Math.max(1, ncols - 1))); if (len <= N) { ncols = 1; hop = 1; }
    est.hop = hop / est.sr; hist = []; prepFilas(); $("b-play").hidden = false; $("b-pausa").hidden = true; $("b-play").textContent = "Reproducir";
    var p = fftPlan(N), win = new Float64Array(N), re = new Float64Array(N), im = new Float64Array(N); for (i = 0; i < N; i++) win[i] = .42 - .5 * Math.cos(2 * Math.PI * i / (N - 1)) + .08 * Math.cos(4 * Math.PI * i / (N - 1));
    var col = 0, ini = performance.now();
    (function trozo() {
      if (id !== calcId) return; var fin = Math.min(ncols, col + 40);
      for (; col < fin; col++) {
        var s0 = col * hop; for (i = 0; i < N; i++) { re[i] = (s0 + i < len ? mono[s0 + i] : 0) * win[i]; im[i] = 0; } fft(p, re, im);
        var raw = new Uint8Array(N / 2); for (i = 0; i < N / 2; i++) { var db = 20 * Math.log10(Math.hypot(re[i], im[i]) / N + 1e-9); raw[i] = Math.max(0, Math.min(255, Math.round((db + 120) / 120 * 255))); }
        hist.push({ t: (s0 + N / 2) / est.sr, raw: raw, rows: null, rv: -1, f0: 0 });
      }
      if (col < ncols) { estado("Calculando el espectrograma de " + est.fileName + "… " + Math.round(col / ncols * 100) + " %"); setTimeout(trozo, 0); }
      else estado(est.fileName + " · " + dur(est.dur) + ". Arrastra para recorrer, cambia la “ventana de tiempo” para acercar y pulsa Reproducir.");
    })();
  }
  function dur(s) { var m = Math.floor(s / 60); return m + ":" + (s - m * 60 < 9.95 ? "0" : "") + (s - m * 60).toFixed(1).replace(".", ","); }
  function reproduce() {
    if (!est.buf) return;
    if (est.play) { try { est.play.src.onended = null; est.play.src.stop(); } catch (e) {} est.play = null; $("b-play").textContent = "Reproducir"; return; }
    if (est.ac.state === "suspended") est.ac.resume(); var s = est.ac.createBufferSource(); s.buffer = est.buf; s.connect(est.ac.destination);
    var off = est.vEnd >= est.dur - .05 ? 0 : Math.max(0, est.vEnd - Tv()); if (est.vEnd >= est.dur - .05) off = 0; s.start(0, off);
    est.play = { src: s, t0: est.ac.currentTime - off }; s.onended = function () { est.play = null; $("b-play").textContent = "Reproducir"; }; $("b-play").textContent = "Detener";
  }

  // ---------- Detección de tono (YIN), opcional ----------
  function yin(buf, sr) {
    var maxT = Math.floor(sr / 65), minT = Math.floor(sr / 1100), Wn = Math.min(2048, buf.length - maxT - 2), t, i;
    if (Wn < 700 || maxT <= minT) return null; var d = new Float32Array(maxT + 2);
    for (t = 1; t <= maxT + 1; t++) { var s = 0; for (i = 0; i < Wn; i++) { var x = buf[i] - buf[i + t]; s += x * x; } d[t] = s; }
    var run = 0; d[0] = 1; for (t = 1; t <= maxT + 1; t++) { run += d[t]; d[t] = run > 0 ? d[t] * t / run : 1; }
    var tau = -1; for (t = minT; t <= maxT; t++) if (d[t] < .15) { while (t + 1 <= maxT && d[t + 1] < d[t]) t++; tau = t; break; }
    if (tau < 0) return null; var x0 = d[tau - 1], x1 = d[tau], x2 = d[tau + 1], den = x0 - 2 * x1 + x2, sh = den !== 0 ? (x0 - x2) / (2 * den) : 0; if (Math.abs(sh) > 1) sh = 0;
    return { f: sr / (tau + sh), c: 1 - x1 };
  }
  function nota(f) { var m = 69 + 12 * Math.log2(f / 440), n = Math.round(m); return NOM[((n % 12) + 12) % 12] + (Math.floor(n / 12) - 1) + (Math.abs(m - n) >= .1 ? (m > n ? " +" : " −") + Math.round(Math.abs(m - n) * 100) + "¢" : ""); }

  // ---------- Captura ----------
  function numF(f) { return f >= 1000 ? (f / 1000).toFixed(2).replace(".", ",") + " kHz" : Math.round(f) + " Hz"; }
  function captura(ts) {
    if (!est.an || est.modo === "archivo" || !est.modo) return;
    var an = est.an; an.getFloatTimeDomainData(est.td); var i, s = 0, pk = 0; for (i = 0; i < est.td.length; i++) { var v = est.td[i]; s += v * v; if (Math.abs(v) > pk) pk = Math.abs(v); }
    est.nivel = 20 * Math.log10(Math.sqrt(s / est.td.length) + 1e-7); est.pico = 20 * Math.log10(pk + 1e-7);
    if (ts - est.ultCap < 15) return; est.ultCap = ts; an.getByteFrequencyData(est.tmp); empuja(new Uint8Array(est.tmp), est.ac.currentTime);
    if (S.nota && ts - est.ultPitch > 50) { est.ultPitch = ts; var p = est.nivel > -50 ? yin(est.td, est.sr) : null; est.f0 = p && p.c > .85 ? p.f : 0; hist[hist.length - 1].f0 = est.f0; }
    else if (S.nota && hist.length > 1) hist[hist.length - 1].f0 = est.f0;
  }

  // ---------- Dibujo ----------
  function colEn(t, gap) {
    var lo = 0, hi = hist.length - 1; if (hi < 0) return null;
    while (lo < hi) { var m = (lo + hi + 1) >> 1; if (hist[m].t <= t) lo = m; else hi = m - 1; }
    var c = hist[lo]; return Math.abs(c.t - t) <= gap ? c : (hist[lo + 1] && Math.abs(hist[lo + 1].t - t) <= gap ? hist[lo + 1] : null);
  }
  function gapMax() { return est.modo === "archivo" ? est.hop * 1.6 + .01 : Math.max(.12, Tv() / PW * 3); }
  function render() {
    if (!img || img.width !== PW || img.height !== PH) { img = ctx.createImageData(PW, PH); u32 = new Uint32Array(img.data.buffer); }
    var T = Tv(), end = vEnd(), n = hist.length, gap = gapMax(), x, y, j = 0, bg = 0xff0f0605, tx0 = end - T;
    u32.fill(bg);
    if (n) {
      var lo = 0, hi = n - 1; while (lo < hi) { var m = (lo + hi) >> 1; if (hist[m].t < tx0 - gap) lo = m + 1; else hi = m; } j = lo;
      for (x = 0; x < PW; x++) {
        var tx = tx0 + T * (x + .5) / PW; while (j + 1 < n && hist[j + 1].t <= tx) j++;
        var c = hist[j], dt = tx - c.t; if (dt > gap || dt < -gap) { if (j + 1 < n && hist[j + 1].t - tx <= gap) c = hist[j + 1]; else continue; }
        var rows = filas(c); for (y = 0; y < PH; y++) u32[y * PW + x] = lut[mapa[rows[y] | 0]];
      }
    }
    ctx.fillStyle = "#05060f"; ctx.fillRect(0, 0, CW, CH); ctx.putImageData(img, ML, 0);
    ejes(T, end);
    if (S.nota && n) { ctx.fillStyle = "#ffffff"; ctx.shadowColor = "#7dffb4"; ctx.shadowBlur = 5; for (var q = Math.max(0, j - Math.ceil(T * 70)); q < n; q++) { var cc = hist[q]; if (cc.f0 > 0 && cc.t >= tx0 && cc.t <= end) { var yy = PH - 1 - fwd(cc.f0) * PH; if (yy >= 0 && yy < PH) ctx.fillRect(ML + (cc.t - tx0) / T * PW - 1, yy - 1.5, 3, 3); } } ctx.shadowBlur = 0; }
    if (est.play) { var tp = est.ac.currentTime - est.play.t0, xp = ML + (tp - tx0) / T * PW; if (xp >= ML && xp <= CW) { ctx.strokeStyle = "#7dffb4"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(xp, 0); ctx.lineTo(xp, PH); ctx.stroke(); } }
    if (est.hover) cruz(T, end);
  }
  var FT = [20, 30, 50, 70, 100, 200, 300, 500, 700, 1000, 2000, 3000, 5000, 7000, 10000, 20000];
  function ejes(T, end) {
    var f, ul = -99, a = fmin(), b = fmax(), ticks = [], i;
    if (S.esc === "lin") { var span = b - a, st = Math.pow(10, Math.floor(Math.log10(span / 7))), st2 = st; [1, 2, 5, 10].some(function (m) { st2 = st * m; return span / st2 <= 8; }); for (f = Math.ceil(a / st2) * st2; f <= b; f += st2) ticks.push(f); }
    else ticks = FT.filter(function (x) { return x >= a * 1.001 && x <= b; });
    ctx.font = "11px 'IBM Plex Sans', sans-serif"; ctx.textAlign = "right"; ctx.textBaseline = "middle";
    ticks.forEach(function (f) { var y = PH - fwd(f) * PH; if (Math.abs(y - ul) < 20 || y < 6 || y > PH - 6) return; ul = y; ctx.strokeStyle = "rgba(143,160,200,.22)"; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(ML, Math.round(y) + .5); ctx.lineTo(CW, Math.round(y) + .5); ctx.stroke(); ctx.fillStyle = "#b6c6e8"; ctx.fillText(f >= 1000 ? (f / 1000).toString().replace(".", ",") + " kHz" : f + " Hz", ML - 6, y); });
    var steps = [.5, 1, 2, 5, 10, 15, 20, 30, 60, 120], step = steps[steps.length - 1]; for (i = 0; i < steps.length; i++) if (T / steps[i] <= 9) { step = steps[i]; break; }
    ctx.textAlign = "center"; ctx.textBaseline = "top"; var tx0 = end - T, t, rel = est.modo !== "archivo", x;
    if (rel) { for (t = 0; t <= T + 1e-6; t += step) { x = ML + PW * (1 - t / T); if (x < ML + 4 || x > CW - 4) continue; ctx.strokeStyle = "rgba(143,160,200,.14)"; ctx.beginPath(); ctx.moveTo(Math.round(x) + .5, 0); ctx.lineTo(Math.round(x) + .5, PH); ctx.stroke(); ctx.fillStyle = "#8fa0c8"; ctx.fillText(t === 0 ? (est.pausa ? "vista" : "ahora") : "−" + String(t).replace(".", ",") + " s", x, PH + 5); } }
    else for (t = Math.ceil(tx0 / step) * step; t <= end + 1e-6; t += step) { x = ML + (t - tx0) / T * PW; if (x < ML + 4 || x > CW - 4) continue; ctx.strokeStyle = "rgba(143,160,200,.14)"; ctx.beginPath(); ctx.moveTo(Math.round(x) + .5, 0); ctx.lineTo(Math.round(x) + .5, PH); ctx.stroke(); ctx.fillStyle = "#8fa0c8"; ctx.fillText(dur2(t), x, PH + 5); }
  }
  function dur2(s) { var m = Math.floor(s / 60), r = s - m * 60; return m + ":" + (r < 10 ? "0" : "") + (Math.abs(r - Math.round(r)) < .01 ? Math.round(r) : r.toFixed(1)); }
  function lectura(h) {
    var T = Tv(), end = vEnd(), tx = end - T + T * (h.x - ML) / PW, u = (PH - h.y) / PH, f = inv(Math.max(0, Math.min(1, u))), c = colEn(tx, gapMax()), r = Math.max(0, Math.min(PH - 1, Math.floor(h.y))), db = c ? filas(c)[PH - 1 - r] / 255 * 120 - 120 : null;
    var cuando = est.modo === "archivo" ? dur(tx) : (end - tx < .05 ? "ahora" : "hace " + (end - tx).toFixed(1).replace(".", ",") + " s");
    return { f: f, db: db, cuando: cuando, col: c, txt: numF(f) + " · " + nota(f) + (db === null ? "" : " · " + Math.round(db) + " dB") + " · " + cuando };
  }
  function cruz(T, end) {
    var h = est.hover; if (h.x < ML || h.x > CW || h.y < 0 || h.y > PH) return; var l = lectura(h);
    ctx.save(); ctx.strokeStyle = "rgba(255,255,255,.7)"; ctx.lineWidth = 1; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(ML, h.y); ctx.lineTo(CW, h.y); ctx.moveTo(h.x, 0); ctx.lineTo(h.x, PH); ctx.stroke(); ctx.restore();
    ctx.font = "700 12px 'IBM Plex Sans', sans-serif"; var w = ctx.measureText(l.txt).width + 14, bx = Math.min(CW - w - 4, Math.max(ML + 4, h.x + 12)), by = h.y < 30 ? h.y + 16 : h.y - 30;
    ctx.fillStyle = "rgba(5,6,15,.85)"; ctx.strokeStyle = "#00e5ff"; ctx.lineWidth = 1; ctx.fillRect(bx, by, w, 22); ctx.strokeRect(bx + .5, by + .5, w, 22); ctx.fillStyle = "#e8f1ff"; ctx.textAlign = "left"; ctx.textBaseline = "middle"; ctx.fillText(l.txt, bx + 7, by + 11);
  }
  function lado() {
    cs.fillStyle = "#05060f"; cs.fillRect(0, 0, 140, CH); var col = null, h = est.hover;
    if (h && h.x >= ML) col = lectura(h).col; if (!col && hist.length) { if (est.modo === "archivo") col = colEn(est.play ? est.ac.currentTime - est.play.t0 : vEnd() - Tv() / 2, 9) || hist[0]; else col = hist[hist.length - 1]; }
    cs.strokeStyle = "rgba(143,160,200,.14)"; cs.lineWidth = 1; for (var i = 1; i < 5; i++) { cs.beginPath(); cs.moveTo(i * 28 + .5, 0); cs.lineTo(i * 28 + .5, PH); cs.stroke(); }
    if (col) {
      var rows = filas(col), gr = cs.createLinearGradient(0, 0, 134, 0); gr.addColorStop(0, "rgba(255,77,240,.15)"); gr.addColorStop(1, "rgba(0,229,255,.95)");
      cs.beginPath(); cs.moveTo(2, PH); for (var r = PH - 1; r >= 0; r--) cs.lineTo(2 + mapa[rows[r] | 0] / 255 * 132, PH - 1 - r); cs.lineTo(2, 0); cs.closePath(); cs.fillStyle = gr; cs.fill();
    }
    cs.fillStyle = "#6f7ea6"; cs.font = "10px 'IBM Plex Sans', sans-serif"; cs.textAlign = "center"; cs.fillText("espectro del instante", 70, CH - 8);
  }
  function lecturas() {
    var dom = "—", c = hist.length ? hist[hist.length - 1] : null; if (est.modo === "archivo") c = null;
    if (c) { var B = est.bins, hzb = est.sr / (B * 2), i0 = Math.max(1, Math.floor(fmin() / hzb)), i1 = Math.min(B - 2, Math.floor(fmax() / hzb)), im = i0, m = 0, i; for (i = i0; i <= i1; i++) if (c.raw[i] > m) { m = c.raw[i]; im = i; } if (m > 40) { var a = c.raw[im - 1], b2 = c.raw[im], d = c.raw[im + 1], den = a - 2 * b2 + d, sh = den ? .5 * (a - d) / den : 0, f = (im + sh) * hzb; dom = numF(f) + " · " + nota(f); } }
    $("l-dom").textContent = dom; $("l-niv").textContent = est.modo && est.modo !== "archivo" ? Math.round(est.nivel) + " dB (pico " + Math.round(est.pico) + ")" : "—";
    $("l-cur").textContent = est.hover && est.hover.x >= ML && est.hover.y <= PH ? lectura(est.hover).txt : "pasa el cursor sobre la imagen";
    $("l-notaw").hidden = !S.nota; $("l-nota").textContent = est.f0 > 0 ? nota(est.f0) + " · " + numF(est.f0) : "—";
  }
  var ultL = 0;
  function cuadro(ts) {
    requestAnimationFrame(cuadro); captura(ts); render(); lado(); if (ts - ultL > 120) { ultL = ts; lecturas(); }
  }

  // ---------- Interacción ----------
  function pos(ev) { var r = cv.getBoundingClientRect(); return { x: (ev.clientX - r.left) / r.width * CW, y: (ev.clientY - r.top) / r.height * CH }; }
  cv.addEventListener("pointerdown", function (ev) { var p = pos(ev); est.drag = { x: p.x, v0: vEnd(), mov: false, tipo: ev.pointerType }; try { cv.setPointerCapture(ev.pointerId); } catch (e) {} if (ev.pointerType !== "mouse") est.hover = p; });
  cv.addEventListener("pointermove", function (ev) {
    var p = pos(ev), d = est.drag;
    if (d && Math.abs(p.x - d.x) > 5) d.mov = true;
    if (d && d.mov) {
      cv.classList.add("agarra"); var T = Tv(), nv = d.v0 - (p.x - d.x) / PW * T, lim = tFin(), ini = hist.length ? hist[0].t : 0;
      nv = Math.min(lim, Math.max(ini + T * .15, nv)); if (est.modo !== "archivo" && !est.pausa) { est.pausa = true; $("b-pausa").setAttribute("aria-pressed", "true"); }
      est.vEnd = nv; if (ev.pointerType !== "mouse") est.hover = null;
    } else if (!d || ev.pointerType === "mouse") est.hover = p;
  });
  function suelta(ev) { var d = est.drag; est.drag = null; cv.classList.remove("agarra"); if (d && !d.mov && ev && ev.pointerType !== "mouse") est.hover = pos(ev); }
  cv.addEventListener("pointerup", suelta); cv.addEventListener("pointercancel", function () { est.drag = null; cv.classList.remove("agarra"); });
  cv.addEventListener("pointerleave", function (ev) { if (ev.pointerType === "mouse") est.hover = null; });

  // ---------- Controles ----------
  $("b-mic").addEventListener("click", function () { mic(); });
  $("s-dev").addEventListener("change", function () { mic(this.value); });
  $("b-tab").addEventListener("click", pestana);
  $("b-file").addEventListener("change", function () { archivo(this.files[0]); this.value = ""; });
  $("b-play").addEventListener("click", reproduce);
  $("b-pausa").addEventListener("click", function () { est.pausa = !est.pausa; if (est.pausa) est.vEnd = tFin(); this.setAttribute("aria-pressed", est.pausa); this.textContent = est.pausa ? "Seguir en vivo" : "Pausar vista"; });
  $("b-png").addEventListener("click", function () {
    cv.toBlob(function (b) { if (!b) return; var a = document.createElement("a"), d = new Date(), z = function (n) { return (n < 10 ? "0" : "") + n; }; a.href = URL.createObjectURL(b); a.download = "espectrograma-" + d.getFullYear() + z(d.getMonth() + 1) + z(d.getDate()) + "-" + z(d.getHours()) + z(d.getMinutes()) + z(d.getSeconds()) + ".png"; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000); }, "image/png");
  });
  function ligaSel(id, key, fn) { var e = $(id); e.value = S[key]; e.addEventListener("change", function () { S[key] = isNaN(+this.value) || key === "esc" || key === "pal" ? this.value : +this.value; guarda(); fn(); }); }
  ligaSel("c-esc", "esc", prepFilas); ligaSel("c-min", "min", prepFilas); ligaSel("c-max", "max", prepFilas); ligaSel("c-pal", "pal", construyeLut);
  ligaSel("c-t", "T", function () { est.TT = null; est.vEnd = Math.min(est.vEnd, tFin()); });
  ligaSel("c-fft", "fft", function () { if (est.modo === "archivo") { stft(); } else if (est.an) { hist = []; creaAnalizador(); } });
  function rg(id, key, o) { var e = $(id), out = $(o); e.value = S[key]; function f() { S[key] = +e.value; out.textContent = "−" + Math.abs(S[key]) + " dB"; if (S[key] === 0) out.textContent = "0 dB"; construyeLut(); } e.addEventListener("input", function () { f(); guarda(); }); f(); }
  rg("c-piso", "piso", "o-piso"); rg("c-techo", "techo", "o-techo");
  $("c-nota").checked = !!S.nota; $("c-nota").addEventListener("change", function () { S.nota = this.checked; guarda(); if (S.nota && S.fft < 2048) estado("Para detectar la nota usa una resolución Media o mayor."); });
  function medidas() { var estrecho = window.matchMedia("(max-width: 40rem)").matches, h = estrecho ? 560 : 460, w = estrecho ? 520 : 1000; if (h !== CH || w !== CW) { CH = h; CW = w; ML = estrecho ? 46 : 54; PW = CW - ML; PH = CH - MB; cv.width = CW; cv.height = CH; cl.height = CH; img = null; prepFilas(); } }
  window.addEventListener("resize", medidas);
  if (navigator.mediaDevices && navigator.mediaDevices.getDisplayMedia && !/Android|iPhone|iPad|Mobile/i.test(navigator.userAgent)) $("b-tab").hidden = false;
  document.addEventListener("visibilitychange", function () { if (document.hidden && est.modo === "mic") { detiene(); estado("Micrófono apagado al salir de la pestaña. Vuelve a activarlo."); } });
  construyeLut(); medidas(); prepFilas();
  window.__es = { est: est, S: S, hist: function () { return hist; }, archivo: archivo, yin: yin };
  requestAnimationFrame(cuadro);
})();
