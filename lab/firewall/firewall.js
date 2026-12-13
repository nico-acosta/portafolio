/* Firewall: interfaz, render neón, sonido y menús. Las reglas viven en motor.js (window.Fw). */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var KEY = "lab-firewall-v1";
  var W = Fw.W, H = Fw.H, LINE = Fw.LINE, PADY = Fw.PADY, PADX = Fw.PADX;

  /* ---------- Guardado ---------- */
  function cargar() { try { return Fw.normaliza(JSON.parse(localStorage.getItem(KEY))); } catch (e) { return Fw.guardadoNuevo(); } }
  var SV = cargar();
  function guardar() { try { localStorage.setItem(KEY, JSON.stringify(SV)); } catch (e) { /* sin almacenamiento */ } }

  /* ---------- Estado de la interfaz ---------- */
  var ST = { modo: "cerrado", G: null, tab: "jugar", tt: "armas", padSel: 1, cuenta: 0, acc: 0, last: 0, finT: 0, tut: 0 };
  var L = { sc: 1, dpr: 1, shake: 0, flash: 0, rojo: 0, lento: 0, cal: 1, rayos: [], t: 0, combo: 0, comboT: 0, ft: 0, nft: 0, bg: null };
  var inp = { tx: null, ty: null };
  var drag = null, keys = {};
  var stage = $("stage"), cv = $("lienzo"), cx = cv.getContext("2d");

  /* ---------- Sonido ---------- */
  var AC = null, voces = 0, ultimo = {};
  function audio() {
    if (!SV.son) return null;
    if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { AC = null; } }
    if (AC && AC.state === "suspended") AC.resume();
    return AC;
  }
  function limita(k, ms) {
    var n = performance.now();
    if (ultimo[k] && n - ultimo[k] < ms) return true;
    ultimo[k] = n; return false;
  }
  function tono(f0, f1, dur, tipo, vol, ret) {
    var a = audio(); if (!a || voces > 16) return;
    var t = a.currentTime + (ret || 0), o = a.createOscillator(), g = a.createGain();
    o.type = tipo; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + dur + 0.02);
    voces++; o.onended = function () { voces--; };
  }
  function ruido(dur, vol, f0, f1, ret) {
    var a = audio(); if (!a || voces > 16) return;
    var t = a.currentTime + (ret || 0), n = Math.floor(a.sampleRate * dur), b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0);
    for (var i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
    var s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
    s.buffer = b; f.type = "bandpass"; f.Q.value = 0.8;
    f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(40, f1), t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(a.destination); s.start(t);
    voces++; s.onended = function () { voces--; };
  }
  function sDisp(id) {
    switch (id) {
      case "pistola": if (!limita("pi", 70)) { ruido(0.04, 0.06, 1300, 450); tono(250, 120, 0.06, "triangle", 0.05); } break;
      case "metra": if (!limita("me", 60)) { ruido(0.035, 0.07, 1800, 600); tono(300, 150, 0.04, "triangle", 0.035); } break;
      case "escopeta": ruido(0.14, 0.3, 1800, 250); tono(190, 60, 0.12, "sawtooth", 0.14); break;
      case "riel": tono(2000, 150, 0.2, "sine", 0.18); ruido(0.1, 0.2, 4000, 500); break;
      case "bazuca": tono(130, 55, 0.22, "sawtooth", 0.2); ruido(0.2, 0.3, 900, 200); break;
      case "llamas": if (!limita("ll", 80)) ruido(0.1, 0.12, 700, 300); break;
      case "auto": if (!limita("au", 60)) tono(620, 320, 0.05, "triangle", 0.05); break;
      case "hell": if (!limita("he", 90)) { ruido(0.28, 0.16, 500, 2200); tono(300, 700, 0.2, "sine", 0.05); } break;
      default: if (!limita("tm", 55)) tono(450, 220, 0.04, "square", 0.035);
    }
  }
  function sHit() { if (!limita("hit", 45)) tono(380 + Math.random() * 120, 200, 0.03, "square", 0.025); }
  function sPop(r) { if (limita("pop", 25)) return; ruido(0.1, 0.12 + r * 0.004, 1800, 300); tono(260 + Math.random() * 80, 90, 0.1, "triangle", 0.08); }
  function sBoom(r) { ruido(0.3 + r * 0.004, 0.32, 1400, 90); tono(110, 40, 0.28, "sawtooth", 0.18); }
  function sMoneda() {
    if (limita("mo", 38)) return;
    var n = performance.now();
    L.combo = n - L.comboT < 450 ? Math.min(L.combo + 1, 14) : 0; L.comboT = n;
    var f = 880 * Math.pow(1.045, L.combo);
    tono(f, f * 1.4, 0.07, "sine", 0.035);
  }
  function sBase() { if (limita("ba", 140)) return; tono(140, 55, 0.3, "sawtooth", 0.2); ruido(0.2, 0.25, 700, 120); }
  function sJug() { tono(220, 70, 0.28, "square", 0.14); }
  function sPulso() { tono(90, 1300, 0.55, "sine", 0.22); ruido(0.45, 0.2, 500, 5000); }
  function sCompra() { tono(660, 660, 0.09, "triangle", 0.12); tono(990, 990, 0.14, "triangle", 0.12, 0.08); }
  function sMejora() { tono(520, 520, 0.08, "triangle", 0.12); tono(660, 660, 0.08, "triangle", 0.12, 0.07); tono(880, 880, 0.14, "triangle", 0.12, 0.14); }
  function sClick() { tono(700, 500, 0.04, "square", 0.05); }
  function sNo() { tono(180, 120, 0.12, "square", 0.08); }
  function sJefe() { for (var i = 0; i < 3; i++) { tono(440, 440, 0.18, "sawtooth", 0.1, i * 0.32); tono(330, 330, 0.18, "sawtooth", 0.1, i * 0.32 + 0.16); } }
  function sRayo() { if (!limita("ra", 70)) { tono(90, 1100, 0.1, "sawtooth", 0.08); ruido(0.08, 0.12, 3500, 800); } }
  function sFin() { tono(330, 40, 1.0, "sawtooth", 0.2); ruido(0.9, 0.3, 1200, 60); }
  function vib(p) { if (SV.vibra && navigator.vibrate) { try { navigator.vibrate(p); } catch (e) { /* nada */ } } }

  /* ---------- Partículas ---------- */
  var P = [];
  function cap() { return Math.floor(360 * L.cal); }
  function chispas(x, y, col, n, vel, vida) {
    for (var i = 0; i < n && P.length < cap(); i++) {
      var a = Math.random() * 6.283, s = vel * (0.3 + Math.random() * 0.7);
      P.push({ k: 0, x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, l: vida * (0.6 + Math.random() * 0.4), m: vida, c: col });
    }
  }
  function anillo(x, y, col, r1, r2, dur) { if (P.length < cap() + 30) P.push({ k: 2, x: x, y: y, r1: r1, r2: r2, l: dur, m: dur, c: col }); }
  function brillo(x, y, col, r, dur) { if (P.length < cap() + 30) P.push({ k: 1, x: x, y: y, r1: r, l: dur, m: dur, c: col }); }
  function estela(x, y, col) { if (P.length < cap()) P.push({ k: 1, x: x, y: y, r1: 3, l: 0.35, m: 0.35, c: col, vx: 0, vy: 10 }); }
  function shake(v) { L.shake = Math.min(14, Math.max(L.shake, v)); }

  var COL = { bit: "#ff4df0", spam: "#ff7bd5", gusano: "#b6ff4d", troyano: "#ff4d4d", fantasma: "#a58bff", rootkit: "#ff9a3d", phishing: "#ff3d8a", bomba: "#ff3d3d", divisor: "#4dffb0", jefe1: "#ff4df0", jefe2: "#b58cff" };

  /* ---------- Eventos del motor ---------- */
  function procesaEv(G) {
    var ev = G.ev, i;
    for (i = 0; i < ev.length; i++) {
      var e = ev[i];
      switch (e.k) {
        case "disp":
          sDisp(e.id);
          if (e.id !== "llamas" && L.cal > 0.6 && Math.random() < 0.8) chispas(e.x + Math.cos(e.a) * 10, e.y + Math.sin(e.a) * 10, "#ffe9a0", 2, 90, 0.12);
          if (e.id === "escopeta" || e.id === "bazuca" || e.id === "riel") shake(2);
          break;
        case "hit": sHit(); if (Math.random() < 0.7) chispas(e.x, e.y, e.crit ? "#fff" : "#ffd9a0", e.crit ? 5 : 2, 110, 0.2); break;
        case "mata": {
          var c = COL[e.t] || "#ff4df0", big = e.r >= 12;
          chispas(e.x, e.y, c, big ? 16 : 7, big ? 200 : 140, big ? 0.5 : 0.35);
          anillo(e.x, e.y, c, e.r * 0.5, e.r * 2.6, 0.3);
          sPop(e.r); if (big) { sBoom(e.r); shake(3); }
          break;
        }
        case "boom": anillo(e.x, e.y, "#ff9a3d", 4, e.r, 0.32); brillo(e.x, e.y, "#ff6a3d", e.r * 0.9, 0.25); chispas(e.x, e.y, "#ffb347", 14, 220, 0.45); sBoom(e.r); shake(e.r / 10); vib(12); break;
        case "rayo": L.rayos.push({ pts: e.pts, t: 0.14 }); sRayo(); break;
        case "moneda": sMoneda(); break;
        case "basehit": shake(5); L.rojo = Math.min(0.6, L.rojo + 0.35); chispas(e.x, LINE, "#ff4d4d", 8, 160, 0.4); sBase(); vib(40); break;
        case "jughit": shake(6); chispas(e.x, e.y, "#00e5ff", 10, 180, 0.4); sJug(); vib(60); break;
        case "jugmuere": shake(10); anillo(e.x, e.y, "#00e5ff", 6, 90, 0.6); chispas(e.x, e.y, "#00e5ff", 24, 260, 0.7); sBoom(40); aviso("Programa caído: reiniciando…", 2200, true); vib([80, 40, 120]); break;
        case "revive": anillo(G.jug.x, G.jug.y, "#7dffb4", 60, 6, 0.5); sMejora(); break;
        case "pulso": anillo(e.x, e.y, "#b58cff", 10, 520, 0.7); anillo(e.x, e.y, "#fff", 10, 380, 0.5); L.flash = 0.5; sPulso(); shake(7); vib([30, 30, 80]); break;
        case "jefe": aviso("¡AMENAZA DETECTADA!", 2400, true); sJefe(); L.rojo = 0.5; vib([100, 60, 100]); break;
        case "jefeMuere": anillo(e.x, e.y, "#ff4df0", 10, 220, 0.9); anillo(e.x, e.y, "#fff", 8, 140, 0.7); chispas(e.x, e.y, "#ff4df0", 40, 300, 0.9); chispas(e.x, e.y, "#fff", 20, 220, 0.6); sBoom(60); shake(12); L.flash = 0.5; L.lento = 0.9; vib([60, 40, 60, 40, 150]); aviso("AMENAZA ELIMINADA", 1800); break;
        case "enjambre": aviso("Tráfico sospechoso…", 1400, true); break;
        case "edisp": if (!limita("ed", 80)) tono(300, 180, 0.12, "sawtooth", 0.05); break;
        case "glitch": chispas(e.x, e.y, "#a58bff", 5, 120, 0.25); if (!limita("gl", 60)) tono(1400, 300, 0.05, "square", 0.025); break;
        case "compra": sCompra(); break;
        case "mejora": sMejora(); break;
        case "fin": break;
      }
    }
    ev.length = 0;
  }

  /* ---------- Avisos ---------- */
  var avisoT = 0;
  function aviso(txt, ms, peligro) {
    var a = $("h-aviso");
    a.textContent = txt; a.classList.add("on"); a.classList.toggle("peligro", !!peligro);
    clearTimeout(avisoT); avisoT = setTimeout(function () { a.classList.remove("on"); }, ms);
  }

  /* ---------- Dibujo ---------- */
  function redim() {
    var vw = window.innerWidth, vh = window.innerHeight;
    var w = Math.min(vw, vh * 9 / 16), h = w * 16 / 9;
    stage.style.width = w + "px"; stage.style.height = h + "px";
    stage.style.setProperty("--u", (w / W) + "px");
    L.sc = w / W; L.dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = Math.round(w * L.dpr); cv.height = Math.round(h * L.dpr);
    L.bg = null;
  }
  function fondo() {
    var c = document.createElement("canvas"); c.width = cv.width; c.height = cv.height;
    var g = c.getContext("2d"), k = L.sc * L.dpr;
    g.scale(k, k);
    var gr = g.createLinearGradient(0, 0, 0, H);
    gr.addColorStop(0, "#0a0a22"); gr.addColorStop(0.7, "#070818"); gr.addColorStop(1, "#050612");
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    g.strokeStyle = "rgba(0,229,255,0.07)"; g.lineWidth = 1;
    g.beginPath();
    for (var x = 0; x <= W; x += 30) { g.moveTo(x, 0); g.lineTo(x, H); }
    g.stroke();
    var vg = g.createRadialGradient(W / 2, H / 2, H * 0.25, W / 2, H / 2, H * 0.75);
    vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, "rgba(0,0,0,0.55)");
    g.fillStyle = vg; g.fillRect(0, 0, W, H);
    g.fillStyle = "rgba(0,229,255,0.04)"; g.fillRect(0, LINE, W, H - LINE);
    L.bg = c;
  }
  var glifos = [];
  for (var gi = 0; gi < 12; gi++) glifos.push({ x: 15 + gi * 30, y: Math.random() * H, v: 18 + Math.random() * 30, s: Math.random() < 0.5 ? "0" : "1" });

  function trazo(col, w) {
    cx.strokeStyle = col; cx.globalAlpha = 0.22; cx.lineWidth = w * 3.2; cx.stroke();
    cx.globalAlpha = 1; cx.lineWidth = w; cx.stroke();
  }
  function poli(n, r, rot) {
    for (var i = 0; i <= n; i++) {
      var a = rot + i / n * 6.2832, x = Math.cos(a) * r, y = Math.sin(a) * r;
      if (i === 0) cx.moveTo(x, y); else cx.lineTo(x, y);
    }
  }
  function dibujaEnemigo(e) {
    var col = e.flash > 0 ? "#ffffff" : e.stun > 0 ? "#bfe9ff" : (COL[e.tipo] || "#ff4df0"), r = e.r, i;
    if (e.tipo === "gusano") {
      for (i = 5; i >= 0; i--) {
        var sx = e.x0 + Math.sin((e.age - i * 0.13) * 2.2 + e.ph) * 36, sy = e.y - i * 6.5, sr = r * (1 - i * 0.1);
        cx.beginPath(); cx.arc(sx, sy, sr, 0, 6.283);
        cx.globalAlpha = 0.18; cx.fillStyle = col; cx.fill(); trazo(col, i === 0 ? 2 : 1.4);
      }
      return;
    }
    cx.save(); cx.translate(e.x, e.y);
    cx.beginPath();
    switch (e.tipo) {
      case "bit": poli(4, r * 1.25, e.age * 1.6); break;
      case "spam": poli(3, r * 1.3, Math.PI / 2); break;
      case "troyano": poli(6, r, 0); cx.moveTo(r * 0.45, 0); cx.arc(0, 0, r * 0.45, 0, 6.283); break;
      case "fantasma":
        cx.moveTo(-r, r); cx.lineTo(-r, -r * 0.2); cx.arc(0, -r * 0.2, r, Math.PI, 0); cx.lineTo(r, r);
        cx.lineTo(r * 0.5, r * 0.55); cx.lineTo(0, r); cx.lineTo(-r * 0.5, r * 0.55); cx.closePath();
        break;
      case "rootkit": cx.rect(-r, -r, r * 2, r * 2); cx.moveTo(-r * 0.6, -r * 0.6); cx.lineTo(r * 0.6, r * 0.6); cx.moveTo(r * 0.6, -r * 0.6); cx.lineTo(-r * 0.6, r * 0.6); break;
      case "phishing": cx.ellipse(0, 0, r * 1.35, r * 0.85, 0, 0, 6.283); cx.moveTo(r * 0.35, 0); cx.arc(0, 0, r * 0.35, 0, 6.283); break;
      case "bomba": {
        var pu = 1 + Math.sin(e.age * 10) * 0.12;
        for (i = 0; i < 8; i++) { var a = i / 8 * 6.283 + e.age; cx.moveTo(Math.cos(a) * r * 0.8 * pu, Math.sin(a) * r * 0.8 * pu); cx.lineTo(Math.cos(a) * r * 1.5 * pu, Math.sin(a) * r * 1.5 * pu); }
        cx.moveTo(r * 0.8 * pu, 0); cx.arc(0, 0, r * 0.8 * pu, 0, 6.283);
        break;
      }
      case "divisor": poli(5, r, -Math.PI / 2); cx.moveTo(r * 0.55, -r * 0.1); cx.arc(-r * 0.1, -r * 0.1, r * 0.45, 0, 6.283); break;
      case "jefe1": poli(6, r, e.age * 0.3); cx.moveTo(r * 0.62, 0); poli(6, r * 0.62, -e.age * 0.5); cx.moveTo(r * 0.2, 0); cx.arc(0, 0, r * 0.2, 0, 6.283); break;
      case "jefe2":
        for (i = 0; i <= 16; i++) { var aa = i / 16 * 6.283 + e.age * 0.4, rr = i % 2 ? r * 0.62 : r * 1.08; if (i === 0) cx.moveTo(Math.cos(aa) * rr, Math.sin(aa) * rr); else cx.lineTo(Math.cos(aa) * rr, Math.sin(aa) * rr); }
        cx.moveTo(r * 0.28, 0); cx.arc(0, 0, r * 0.28, 0, 6.283);
        break;
      default: cx.arc(0, 0, r, 0, 6.283);
    }
    cx.globalAlpha = 0.16; cx.fillStyle = col; cx.fill();
    trazo(col, e.jefe ? 2.4 : 1.7);
    if (e.tipo === "fantasma" && Math.random() < 0.3) {
      cx.translate(2.5, 0); cx.beginPath(); cx.arc(0, -r * 0.2, r, Math.PI, 0); trazo("#00e5ff", 1);
    }
    if (e.slow > 0) { cx.beginPath(); cx.arc(0, 0, r + 4, 0, 6.283); cx.globalAlpha = 0.5; cx.strokeStyle = "#7dffb4"; cx.lineWidth = 1; cx.stroke(); }
    cx.restore();
    cx.globalAlpha = 1;
    if (e.hp < e.mhp && (e.r >= 10)) {
      var bw = Math.max(18, r * 1.8);
      cx.fillStyle = "rgba(0,0,0,.6)"; cx.fillRect(e.x - bw / 2, e.y - r - 8, bw, 3);
      cx.fillStyle = e.jefe ? "#ff4df0" : "#ff6a6a"; cx.fillRect(e.x - bw / 2, e.y - r - 8, bw * Math.max(0, e.hp / e.mhp), 3);
    }
  }
  function dibujaTorre(G, t, i) {
    var x = PADX[i], y = PADY, d = Fw.TORRETAS[t.tipo], col = d.col;
    cx.save(); cx.translate(x, y);
    if (t.tipo === "cryo") {
      var st = Fw.statsTorre(G, t), pu = (L.t * 0.6) % 1;
      cx.beginPath(); cx.arc(0, 0, st.rango, 0, 6.283); cx.globalAlpha = 0.05; cx.fillStyle = col; cx.fill();
      cx.beginPath(); cx.arc(0, 0, st.rango * pu, 0, 6.283); cx.globalAlpha = 0.25 * (1 - pu); cx.strokeStyle = col; cx.lineWidth = 1.5; cx.stroke();
    }
    cx.globalAlpha = 1;
    cx.beginPath(); poli(6, 13, 0); cx.fillStyle = "#05060f"; cx.fill(); trazo(col, 1.8);
    cx.beginPath();
    if (t.tipo === "cryo") { cx.arc(0, 0, 5, 0, 6.283); poli(6, 8, L.t); }
    else if (t.tipo === "tesla") { cx.arc(0, 0, 5, 0, 6.283); cx.moveTo(0, -5); cx.lineTo(0, -14); cx.moveTo(-3, -12); cx.lineTo(3, -12); }
    else {
      var a = t.ang, w = t.tipo === "metra" ? 2.5 : t.tipo === "hell" ? 4 : 3;
      cx.moveTo(0, 0); cx.lineTo(Math.cos(a) * 17, Math.sin(a) * 17);
      cx.arc(0, 0, 4, 0, 6.283);
      cx.lineWidth = w;
    }
    trazo(col, 2);
    cx.restore();
    cx.fillStyle = col; cx.globalAlpha = 0.9;
    for (var k = 0; k < t.lv; k++) cx.fillRect(x - t.lv * 2.5 + k * 5, y + 17, 3, 2);
    cx.globalAlpha = 1;
  }
  function dibujaJugador(G) {
    var j = G.jug;
    if (j.muerto) {
      cx.beginPath(); cx.arc(j.x, j.y, 14, 0, 6.283 * (1 - j.rev / 5)); cx.strokeStyle = "#7dffb4"; cx.globalAlpha = 0.6; cx.lineWidth = 2; cx.stroke(); cx.globalAlpha = 1;
      return;
    }
    if (j.inv > 0 && Math.floor(L.t * 14) % 2 === 0) return;
    cx.save(); cx.translate(j.x, j.y); cx.rotate(j.ang + Math.PI / 2);
    cx.beginPath(); cx.moveTo(0, -12); cx.lineTo(8, 8); cx.lineTo(0, 4); cx.lineTo(-8, 8); cx.closePath();
    cx.globalAlpha = 0.2; cx.fillStyle = "#00e5ff"; cx.fill(); trazo("#00e5ff", 2);
    cx.restore();
    cx.beginPath(); cx.arc(j.x, j.y, 15, 0, 6.283); cx.globalAlpha = 0.18; cx.strokeStyle = "#00e5ff"; cx.lineWidth = 1; cx.stroke();
    var f = j.hp / j.max;
    cx.beginPath(); cx.arc(j.x, j.y, 18, -Math.PI / 2, -Math.PI / 2 + 6.283 * f); cx.globalAlpha = 0.9; cx.strokeStyle = f > 0.4 ? "#7dffb4" : "#ff4d4d"; cx.lineWidth = 2; cx.stroke();
    cx.globalAlpha = 1;
  }
  function dibujaLinea(G) {
    var f = G.base.hp / G.base.max, col = f > 0.5 ? "#00e5ff" : f > 0.25 ? "#ffe14d" : "#ff4d4d";
    cx.beginPath(); cx.moveTo(0, LINE); cx.lineTo(W, LINE);
    if (G.base.flash > 0) { cx.strokeStyle = "#fff"; cx.globalAlpha = 0.9; cx.lineWidth = 5; cx.stroke(); }
    trazo(col, 2.4 + Math.sin(L.t * 4) * 0.4);
    cx.setLineDash([6, 10]); cx.lineDashOffset = -L.t * 20;
    cx.beginPath(); cx.moveTo(0, LINE + 6); cx.lineTo(W, LINE + 6); cx.globalAlpha = 0.35; cx.strokeStyle = col; cx.lineWidth = 1; cx.stroke();
    cx.setLineDash([]); cx.globalAlpha = 1;
    if (G.base.flash > 0) {
      var gr = cx.createLinearGradient(0, LINE - 60, 0, LINE);
      gr.addColorStop(0, "rgba(255,77,77,0)"); gr.addColorStop(1, "rgba(255,77,77," + (G.base.flash * 0.6) + ")");
      cx.fillStyle = gr; cx.fillRect(0, LINE - 60, W, 60);
    }
    for (var i = 0; i < 5; i++) {
      if (G.pads[i]) continue;
      cx.save(); cx.translate(PADX[i], PADY); cx.beginPath(); poli(6, 13, 0);
      if (G.m.pads[i]) {
        cx.setLineDash([3, 4]); cx.globalAlpha = 0.4; cx.strokeStyle = "#00e5ff"; cx.lineWidth = 1.2; cx.stroke(); cx.setLineDash([]);
        cx.beginPath(); cx.moveTo(-4, 0); cx.lineTo(4, 0); cx.moveTo(0, -4); cx.lineTo(0, 4); cx.globalAlpha = 0.5; cx.stroke();
      } else { cx.globalAlpha = 0.12; cx.strokeStyle = "#8fa0c8"; cx.lineWidth = 1; cx.stroke(); }
      cx.restore();
    }
    cx.globalAlpha = 1;
  }
  function dibujaBalas(G) {
    var i, b;
    cx.lineCap = "round";
    for (i = 0; i < G.balas.length; i++) {
      b = G.balas[i];
      if (b.id === "llamas") {
        var ed = 1 - Math.max(0, b.life) / 0.45;
        cx.beginPath(); cx.arc(b.x, b.y, 4 + ed * 7, 0, 6.283); cx.globalAlpha = 0.28 * (1 - ed * 0.6); cx.fillStyle = ed < 0.4 ? "#ffd24d" : "#ff5a1d"; cx.fill();
        continue;
      }
      var s = b.hom ? 0.05 : b.id === "riel" ? 0.04 : 0.028;
      cx.beginPath(); cx.moveTo(b.x - b.vx * s, b.y - b.vy * s); cx.lineTo(b.x, b.y);
      cx.globalAlpha = 0.28; cx.strokeStyle = b.col; cx.lineWidth = b.r * 3; cx.stroke();
      cx.globalAlpha = 1; cx.lineWidth = b.r * 1.3; cx.strokeStyle = b.crit ? "#fff" : b.col; cx.stroke();
      if (b.hom) estela(b.x - b.vx * 0.02, b.y - b.vy * 0.02, "#ff7a3d");
      else if (b.aoe) estela(b.x, b.y, "#ffb347");
    }
    for (i = 0; i < G.ebalas.length; i++) {
      b = G.ebalas[i];
      cx.beginPath(); cx.arc(b.x, b.y, 8, 0, 6.283); cx.globalAlpha = 0.22; cx.fillStyle = "#ff3d6a"; cx.fill();
      cx.beginPath(); cx.arc(b.x, b.y, 3.6, 0, 6.283); cx.globalAlpha = 1; cx.fillStyle = "#ffd0da"; cx.fill();
    }
    cx.globalAlpha = 1;
  }
  function dibujaDrops(G) {
    if (!G.drops.length) return;
    cx.beginPath();
    for (var i = 0; i < G.drops.length; i++) { var d = G.drops[i]; cx.moveTo(d.x, d.y - 5); cx.lineTo(d.x + 4, d.y); cx.lineTo(d.x, d.y + 5); cx.lineTo(d.x - 4, d.y); cx.closePath(); }
    cx.globalAlpha = 0.3; cx.fillStyle = "#ffe14d"; cx.fill(); trazo("#ffe14d", 1.2);
  }
  function dibujaRayos(dt) {
    for (var i = L.rayos.length - 1; i >= 0; i--) {
      var r = L.rayos[i]; r.t -= dt;
      if (r.t <= 0) { L.rayos.splice(i, 1); continue; }
      cx.beginPath();
      for (var k = 0; k < r.pts.length - 1; k++) {
        var a = r.pts[k], b = r.pts[k + 1], n = 6;
        cx.moveTo(a.x, a.y);
        for (var q = 1; q <= n; q++) {
          var tt = q / n, jx = q < n ? (Math.random() - 0.5) * 12 : 0, jy = q < n ? (Math.random() - 0.5) * 12 : 0;
          cx.lineTo(a.x + (b.x - a.x) * tt + jx, a.y + (b.y - a.y) * tt + jy);
        }
      }
      trazo("#c9a8ff", 2);
    }
    cx.globalAlpha = 1;
  }
  function dibujaParticulas(dt) {
    var i, p, n = 0;
    for (i = 0; i < P.length; i++) {
      p = P[i]; p.l -= dt;
      if (p.l <= 0) continue;
      var a = p.l / p.m;
      if (p.k === 0) {
        p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.95; p.vy *= 0.95;
        cx.beginPath(); cx.moveTo(p.x - p.vx * 0.04, p.y - p.vy * 0.04); cx.lineTo(p.x, p.y);
        cx.globalAlpha = a; cx.strokeStyle = p.c; cx.lineWidth = 1.8; cx.stroke();
      } else if (p.k === 1) {
        if (p.vy) p.y += p.vy * dt;
        cx.beginPath(); cx.arc(p.x, p.y, p.r1 * (0.5 + a * 0.6), 0, 6.283); cx.globalAlpha = a * 0.35; cx.fillStyle = p.c; cx.fill();
      } else {
        var r = p.r1 + (p.r2 - p.r1) * (1 - a);
        cx.beginPath(); cx.arc(p.x, p.y, Math.max(0.5, r), 0, 6.283); cx.globalAlpha = a * 0.8; cx.strokeStyle = p.c; cx.lineWidth = 2.2; cx.stroke();
      }
      P[n++] = p;
    }
    P.length = n;
    cx.globalAlpha = 1;
  }
  function dibujaFondoDin(dt) {
    cx.strokeStyle = "rgba(0,229,255,0.05)"; cx.lineWidth = 1; cx.beginPath();
    var off = (L.t * 24) % 30;
    for (var y = off; y < LINE; y += 30) { cx.moveTo(0, y); cx.lineTo(W, y); }
    cx.stroke();
    cx.font = "10px monospace"; cx.fillStyle = "rgba(0,229,255,0.1)";
    for (var i = 0; i < glifos.length; i++) {
      var g = glifos[i]; g.y += g.v * dt; if (g.y > LINE) { g.y = -10; g.s = Math.random() < 0.5 ? "0" : "1"; }
      cx.fillText(g.s, g.x, g.y);
    }
  }

  function dibuja(dt) {
    if (!L.bg) fondo();
    var G = ST.G, k = L.sc * L.dpr;
    cx.setTransform(1, 0, 0, 1, 0, 0);
    cx.globalAlpha = 1; cx.globalCompositeOperation = "source-over";
    cx.drawImage(L.bg, 0, 0);
    var ox = 0, oy = 0;
    if (L.shake > 0.2) { ox = (Math.random() - 0.5) * L.shake; oy = (Math.random() - 0.5) * L.shake; L.shake *= 0.86; } else L.shake = 0;
    cx.setTransform(k, 0, 0, k, ox * k, oy * k);
    dibujaFondoDin(dt);
    cx.globalCompositeOperation = "lighter";
    if (G) {
      dibujaLinea(G);
      var i;
      for (i = 0; i < 5; i++) if (G.pads[i]) dibujaTorre(G, G.pads[i], i);
      dibujaDrops(G);
      for (i = 0; i < G.enemigos.length; i++) dibujaEnemigo(G.enemigos[i]);
      dibujaBalas(G);
      dibujaJugador(G);
    }
    dibujaRayos(dt);
    dibujaParticulas(dt);
    cx.globalCompositeOperation = "source-over";
    cx.setTransform(k, 0, 0, k, 0, 0);
    if (L.flash > 0) { cx.fillStyle = "rgba(255,255,255," + Math.min(0.5, L.flash) + ")"; cx.fillRect(0, 0, W, H); L.flash -= dt * 2; }
    if (L.rojo > 0) {
      var gr = cx.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, H * 0.75);
      gr.addColorStop(0, "rgba(255,0,40,0)"); gr.addColorStop(1, "rgba(255,0,40," + L.rojo + ")");
      cx.fillStyle = gr; cx.fillRect(0, 0, W, H); L.rojo -= dt * 0.8;
    }
  }

  /* ---------- HUD ---------- */
  var hc = {};
  function setTxt(id, v) { if (hc[id] !== v) { hc[id] = v; $(id).textContent = v; } }
  var ABR = { pistola: "P", metra: "M", escopeta: "E", riel: "R", bazuca: "B", llamas: "L" };
  function hud() {
    var G = ST.G; if (!G) return;
    var t = Math.floor(G.t);
    setTxt("h-tiempo", Math.floor(t / 60) + ":" + (t % 60 < 10 ? "0" : "") + (t % 60));
    setTxt("h-mon", String(Math.floor(G.monedas)));
    var f = Math.max(0, G.base.hp / G.base.max);
    setTxt("h-basetxt", Math.ceil(G.base.hp) + " / " + Math.round(G.base.max));
    var w = (f * 100).toFixed(1) + "%";
    if (hc.bw !== w) { hc.bw = w; $("h-basebar").style.width = w; $("h-basebar").parentNode.classList.toggle("bajo", f < 0.3); }
    var pc = G.pulso.cd <= 0 ? 1 : 1 - G.pulso.cd / G.pulso.max;
    var pv = pc.toFixed(2);
    if (hc.pc !== pv) { hc.pc = pv; $("h-pulso").style.setProperty("--p", pv); $("h-pulso").classList.toggle("lista", pc >= 1); }
    var jf = null, i;
    for (i = 0; i < G.enemigos.length; i++) if (G.enemigos[i].jefe) { jf = G.enemigos[i]; break; }
    var jb = $("h-jefe");
    if (jf) {
      if (jb.hidden) jb.hidden = false;
      setTxt("h-jefen", Fw.ENEM[jf.tipo].n);
      var jw = "scaleX(" + Math.max(0, jf.hp / jf.mhp).toFixed(3) + ")";
      if (hc.jw !== jw) { hc.jw = jw; $("h-jefebar").style.transform = jw; }
    } else if (!jb.hidden) jb.hidden = true;
    var key = G.eq + "|" + Fw.ORDEN_ARMAS.map(function (a) { return G.armas[a] ? G.armas[a].lv : 0; }).join("");
    if (hc.ak !== key) {
      hc.ak = key;
      var h = "";
      Fw.ORDEN_ARMAS.forEach(function (a) {
        if (!G.armas[a]) return;
        h += '<button type="button" class="fw-arma" data-arma="' + a + '" style="--c:' + Fw.ARMAS[a].col + '" aria-pressed="' + (G.eq === a) + '" aria-label="' + Fw.ARMAS[a].n + ' nivel ' + G.armas[a].lv + '">' + ABR[a] + "<small>" + G.armas[a].lv + "</small></button>";
      });
      $("h-armas").innerHTML = h;
    }
  }

  /* ---------- Entrada ---------- */
  function logico(ev) {
    var r = stage.getBoundingClientRect();
    return { x: (ev.clientX - r.left) / L.sc, y: (ev.clientY - r.top) / L.sc };
  }
  stage.addEventListener("pointerdown", function (ev) {
    if (ST.modo !== "juego" || !ST.G || ev.target.closest("button")) return;
    var p = logico(ev);
    drag = { id: ev.pointerId, px: p.x, py: p.y, jx: ST.G.jug.x, jy: ST.G.jug.y };
    try { stage.setPointerCapture(ev.pointerId); } catch (e) { /* nada */ }
    audio();
  });
  stage.addEventListener("pointermove", function (ev) {
    if (!drag || ev.pointerId !== drag.id || !ST.G) return;
    var p = logico(ev);
    inp.tx = drag.jx + (p.x - drag.px) * 1.15;
    inp.ty = drag.jy + (p.y - drag.py) * 1.15;
  });
  function suelta(ev) { if (drag && ev.pointerId === drag.id) { drag = null; inp.tx = null; } }
  stage.addEventListener("pointerup", suelta);
  stage.addEventListener("pointercancel", suelta);
  stage.addEventListener("contextmenu", function (ev) { ev.preventDefault(); });

  document.addEventListener("keydown", function (ev) {
    if ($("escena").hidden) return;
    var k = ev.key.toLowerCase();
    keys[k] = true;
    if (["arrowleft", "arrowright", "arrowup", "arrowdown", " "].indexOf(k) >= 0) ev.preventDefault();
    var G = ST.G;
    if (k === "escape") { if (ST.modo === "juego") pausar(); else if (ST.modo === "pausa") reanudar(); else if (ST.modo === "tienda") cerrarTienda(); return; }
    if (ST.modo === "juego" && G) {
      if (k === " " || k === "e") { if (Fw.pulso(G)) procesaEv(G); }
      else if (k === "t") abrirTienda();
      else if (k >= "1" && k <= "6") { var id = Fw.ORDEN_ARMAS[+k - 1]; if (G.armas[id]) Fw.equipar(G, id); }
    } else if (ST.modo === "tienda" && k === "t") cerrarTienda();
  });
  document.addEventListener("keyup", function (ev) { keys[ev.key.toLowerCase()] = false; });
  function tecladoMov(dt) {
    var G = ST.G, dx = 0, dy = 0;
    if (keys.arrowleft || keys.a) dx -= 1;
    if (keys.arrowright || keys.d) dx += 1;
    if (keys.arrowup || keys.w) dy -= 1;
    if (keys.arrowdown || keys.s) dy += 1;
    if (dx || dy) { inp.tx = G.jug.x + dx * 60; inp.ty = G.jug.y + dy * 60; return true; }
    return false;
  }

  /* ---------- Flujo de la partida ---------- */
  function empezar() {
    ST.G = Fw.nuevo(SV);
    ST.modo = "juego"; ST.acc = 0; ST.finT = 0; inp.tx = null; drag = null; P.length = 0; L.rayos.length = 0; hc = {};
    ["menu", "tienda", "pausa", "fin"].forEach(function (id) { $(id).hidden = true; });
    $("hud").hidden = false;
    if (SV.partidas === 0) aviso("Arrastra el dedo para moverte. Disparas solo.", 4500);
    else aviso("Defiende la línea", 1400);
    audio(); hud();
  }
  function pausar() { if (ST.modo !== "juego" && ST.modo !== "cuenta") return; ST.modo = "pausa"; $("pausa").hidden = false; sClick(); }
  function reanudar() { $("pausa").hidden = true; iniciaCuenta(); sClick(); }
  function iniciaCuenta() { ST.modo = "cuenta"; ST.cuenta = 1.2; drag = null; inp.tx = null; }
  function abrirTienda() {
    if (ST.modo !== "juego") return;
    ST.modo = "tienda"; drag = null; inp.tx = null;
    $("tienda").hidden = false; renderTienda(); sClick();
  }
  function cerrarTienda() { $("tienda").hidden = true; iniciaCuenta(); sClick(); }

  function terminar() {
    var G = ST.G, r = Fw.resumen(G);
    ST.modo = "fin";
    var nuevoRec = r.tiempo > SV.rec.tiempo;
    SV.datos += r.datos; SV.total += r.datos; SV.partidas++;
    if (nuevoRec) SV.rec.tiempo = r.tiempo;
    if (r.kills > SV.rec.kills) SV.rec.kills = r.kills;
    guardar();
    var seg = Math.floor(r.tiempo);
    $("f-datos").innerHTML = "<div>Resististe <em>" + Math.floor(seg / 60) + ":" + (seg % 60 < 10 ? "0" : "") + (seg % 60) + "</em>" + (nuevoRec ? " · <em>¡nuevo récord!</em>" : "") + "</div>" +
      "<div>Virus eliminados: " + r.kills + " · Jefes: " + r.jefes + "</div>" +
      "<div>Datos obtenidos</div><b>+" + r.datos + "</b><div>Total: " + SV.datos + "</div>";
    $("hud").hidden = true; $("fin").hidden = false;
    $("f-otra").focus();
  }
  function rendirse() {
    var G = ST.G; if (!G) return;
    $("pausa").hidden = true; G.fase = "fin"; terminar();
  }

  /* ---------- Bucle ---------- */
  function bucle(ts) {
    requestAnimationFrame(bucle);
    if ($("escena").hidden) { ST.last = 0; return; }
    var dt = ST.last ? Math.min(0.05, (ts - ST.last) / 1000) : 0.016;
    ST.last = ts;
    /* calidad adaptable */
    L.ft += dt; L.nft++;
    if (L.nft >= 120) { if (L.ft / L.nft > 0.027 && L.cal > 0.5) L.cal = 0.5; L.ft = 0; L.nft = 0; }
    L.t += dt;
    var G = ST.G;
    if (G && (ST.modo === "juego" || ST.modo === "cuenta" || ST.modo === "morir")) {
      var esc = L.lento > 0 ? 0.35 : 1;
      if (L.lento > 0) L.lento -= dt;
      if (ST.modo === "cuenta") {
        ST.cuenta -= dt;
        var n = Math.ceil(ST.cuenta / 0.4);
        if (ST.cuenta <= 0) { ST.modo = "juego"; $("h-aviso").classList.remove("on"); }
        else aviso(String(n), 300);
      } else if (ST.modo === "juego" || ST.modo === "morir") {
        ST.acc += dt * esc;
        var pasos = 0, usaTeclado = tecladoMov(dt);
        while (ST.acc >= Fw.DT && pasos < 4) {
          Fw.paso(G, Fw.DT, inp.tx != null ? inp : null);
          procesaEv(G);
          ST.acc -= Fw.DT; pasos++;
          if (G.fase === "fin") break;
        }
        if (pasos >= 4) ST.acc = 0;
        if (usaTeclado && !drag) inp.tx = null;
        if (G.fase === "fin" && ST.modo === "juego") {
          ST.modo = "morir"; ST.finT = 1.6; L.lento = 1.2; shake(12); L.flash = 0.4; sFin(); vib([100, 60, 200]);
          for (var q = 0; q < 6; q++) { anillo(40 + q * 56, LINE, "#ff4d4d", 6, 90, 0.8); chispas(40 + q * 56, LINE, "#ff9a3d", 12, 240, 0.8); }
        }
        if (ST.modo === "morir") { ST.finT -= dt; if (ST.finT <= 0) terminar(); }
      }
    }
    dibuja(dt);
    hud();
  }

  /* ---------- Menú principal ---------- */
  function fmtT(s) { s = Math.floor(s); return Math.floor(s / 60) + ":" + (s % 60 < 10 ? "0" : "") + (s % 60); }
  function renderMenu() {
    $("m-datos").innerHTML = "Datos <b>" + SV.datos + "</b>";
    var tabs = $("menu").querySelectorAll(".fw-tabs button");
    [].forEach.call(tabs, function (b) { b.setAttribute("aria-selected", b.getAttribute("data-tab") === ST.tab ? "true" : "false"); });
    $("m-son").setAttribute("aria-pressed", SV.son ? "true" : "false");
    $("m-vib").setAttribute("aria-pressed", SV.vibra ? "true" : "false");
    var c = $("m-cuerpo"), h = "", sc = c.scrollTop;
    if (ST.tab === "jugar") {
      h = '<div class="fw-jugar-m"><p>Mejor tiempo: <b>' + (SV.rec.tiempo ? fmtT(SV.rec.tiempo) : "—") + "</b> · Partidas: " + SV.partidas + "</p>" +
        '<button type="button" class="fw-prim" data-a="jugar">Iniciar defensa</button>' +
        "<p>Arrastra el dedo para moverte; tu programa dispara solo. Compra armas y torretas en la tienda (pausa el juego) y gasta tus datos en mejoras permanentes.</p></div>";
    } else if (ST.tab === "mejoras") {
      Fw.ORDEN_META.forEach(function (id) {
        var m = Fw.META[id], lv = SV.niv[id] | 0, co = Fw.costeMeta(SV, id), pips = "";
        for (var i = 0; i < m.max; i++) pips += '<i class="' + (i < lv ? "on" : "") + '"></i>';
        h += '<div class="fw-it"><div class="fw-it-t"><b>' + m.n + "</b><small>" + lv + "/" + m.max + '</small></div><p>' + m.d + '</p><div class="fw-pips">' + pips + '</div><div class="fw-it-b">' +
          (co ? '<button type="button" data-a="meta" data-id="' + id + '"' + (SV.datos < co ? " disabled" : "") + ">Mejorar · " + co + " datos</button>" : '<button type="button" class="sec" disabled>Máximo</button>') + "</div></div>";
      });
    } else {
      h = '<p class="fw-datos" style="margin:0">Desbloquea armas y torretas para la tienda de cada partida.</p>';
      var filas = [];
      Fw.ORDEN_ARMAS.forEach(function (id) { filas.push({ tipo: "arma", id: id, d: Fw.ARMAS[id] }); });
      Fw.ORDEN_TORRES.forEach(function (id) { filas.push({ tipo: "torre", id: id, d: Fw.TORRETAS[id] }); });
      filas.forEach(function (f) {
        var libre = Fw.desbloqueado(SV, f.tipo, f.id);
        h += '<div class="fw-it" style="--c:' + f.d.col + '"><div class="fw-it-t"><b>' + (f.tipo === "arma" ? "Arma · " : "Torreta · ") + f.d.n + "</b><small>" + (libre ? "Desbloqueada" : f.d.bloq + " datos") + "</small></div><p>" + f.d.d + "</p>" +
          (libre ? "" : '<div class="fw-it-b"><button type="button" data-a="desb" data-t="' + f.tipo + '" data-id="' + f.id + '"' + (SV.datos < f.d.bloq ? " disabled" : "") + ">Desbloquear</button></div>") + "</div>";
      });
    }
    c.innerHTML = h; c.scrollTop = sc;
  }
  $("menu").addEventListener("click", function (ev) {
    var b = ev.target.closest("button"); if (!b) return;
    var tab = b.getAttribute("data-tab"), a = b.getAttribute("data-a"), id = b.getAttribute("data-id");
    if (tab) { ST.tab = tab; sClick(); renderMenu(); return; }
    if (a === "jugar") { empezar(); return; }
    if (a === "meta") { if (Fw.comprarMeta(SV, id)) { sMejora(); guardar(); } else sNo(); renderMenu(); return; }
    if (a === "desb") { if (Fw.desbloquear(SV, b.getAttribute("data-t"), id)) { sMejora(); guardar(); } else sNo(); renderMenu(); return; }
    if (b.id === "m-son") { SV.son = !SV.son; guardar(); if (SV.son) sClick(); renderMenu(); return; }
    if (b.id === "m-vib") { SV.vibra = !SV.vibra; guardar(); vib(30); renderMenu(); return; }
    if (b.id === "m-salir") cerrarEscena();
  });

  /* ---------- Tienda de la partida ---------- */
  var PERK_A = { pistola: "Nv 3: las balas atraviesan 1 virus", metra: "Nv 3: balas perforantes", escopeta: "Nv 3: +2 perdigones", riel: "Nv 3: +15% de daño", bazuca: "Nv 3: explosión 25% mayor", llamas: "Nv 3: +30% de alcance" };
  var PERK_T = { auto: "Nv 3: balas perforantes", metra: "Nv 4: +25% de daño", hell: "Nv 3 y 5: un misil más por salva", tesla: "Nv 3: +1 salto, Nv 5: +2 saltos", cryo: "Más nivel: ralentiza más y llega más lejos" };
  function renderTienda() {
    var G = ST.G; if (!G) return;
    $("t-mon").textContent = Math.floor(G.monedas);
    var tabs = $("tienda").querySelectorAll(".fw-tabs button");
    [].forEach.call(tabs, function (b) { b.setAttribute("aria-selected", b.getAttribute("data-tt") === ST.tt ? "true" : "false"); });
    var c = $("t-cuerpo"), h = "", sc = c.scrollTop, m = Math.floor(G.monedas);
    if (ST.tt === "armas") {
      Fw.ORDEN_ARMAS.forEach(function (id) {
        var d = Fw.ARMAS[id], a = G.armas[id], libre = Fw.desbloqueado(G.S, "arma", id);
        h += '<div class="fw-it' + (G.eq === id ? " sel" : "") + '" style="--c:' + d.col + '"><div class="fw-it-t"><b>' + d.n + "</b><small>" + (a ? "Nv " + a.lv + (a.lv >= 6 ? " (máx)" : "") : libre ? d.pr + " monedas" : "Bloqueada") + "</small></div><p>" + d.d + "</p>";
        if (libre || a) {
          var d1 = Math.round(Fw.dps(G, "arma", id, a ? a.lv : 1));
          h += "<p>Daño por segundo: <span class=\"num\">" + d1 + "</span>" + (a && a.lv < 6 ? " → <span class=\"num\">" + Math.round(Fw.dps(G, "arma", id, a.lv + 1)) + "</span>" : "") + " · alcance " + d.rango + "</p><p>" + PERK_A[id] + ". Nv 6: 20% de críticos ×2.</p>";
        } else h += "<p>Desbloquéala en Mejoras → Arsenal.</p>";
        h += '<div class="fw-it-b">';
        if (!a && libre) h += '<button type="button" data-a="buy" data-id="' + id + '"' + (m < d.pr ? " disabled" : "") + ">Comprar · " + d.pr + "</button>";
        if (a) {
          h += '<button type="button" class="sec" data-a="eq" data-id="' + id + '"' + (G.eq === id ? " disabled" : "") + ">" + (G.eq === id ? "Equipada" : "Equipar") + "</button>";
          if (a.lv < 6) { var co = Fw.costeMejoraArma(G, id); h += '<button type="button" data-a="up" data-id="' + id + '"' + (m < co ? " disabled" : "") + ">Mejorar · " + co + "</button>"; }
        }
        h += "</div></div>";
      });
    } else if (ST.tt === "torres") {
      h += '<div class="fw-pads">';
      for (var i = 0; i < 5; i++) {
        var t = G.pads[i], on = G.m.pads[i];
        h += '<button type="button" data-a="pad" data-id="' + i + '" aria-pressed="' + (ST.padSel === i) + '"' + (on ? "" : " disabled") + ">" + (i + 1) + "<br>" + (!on ? "Bloq." : t ? Fw.TORRETAS[t.tipo].n.split(" ").pop().slice(0, 7) + " " + t.lv : "Libre") + "</button>";
      }
      h += "</div>";
      var p = ST.padSel, tt = G.pads[p];
      if (!G.m.pads[p]) h += '<p class="fw-datos" style="margin:0">Ranura bloqueada: ábrela en Mejoras.</p>';
      else if (tt) {
        var td = Fw.TORRETAS[tt.tipo], st = Fw.statsTorre(G, tt);
        h += '<div class="fw-it sel" style="--c:' + td.col + '"><div class="fw-it-t"><b>' + td.n + "</b><small>Nv " + tt.lv + (tt.lv >= 5 ? " (máx)" : "") + "</small></div><p>" + td.d + "</p>";
        h += "<p>Daño por segundo: <span class=\"num\">" + Math.round(Fw.dps(G, "torre", tt.tipo, tt.lv)) + "</span>" + (tt.lv < 5 && tt.tipo !== "cryo" ? " → <span class=\"num\">" + Math.round(Fw.dps(G, "torre", tt.tipo, tt.lv + 1)) + "</span>" : "") + " · alcance " + Math.round(st.rango) + "</p><p>" + PERK_T[tt.tipo] + "</p>";
        h += '<div class="fw-it-b">';
        if (tt.lv < 5) { var cu = Fw.costeMejoraTorre(tt); h += '<button type="button" data-a="upt" data-id="' + p + '"' + (m < cu ? " disabled" : "") + ">Mejorar · " + cu + "</button>"; }
        h += '<button type="button" class="sec peligro" data-a="sell" data-id="' + p + '">Vender · ' + Fw.valorVenta(tt) + "</button></div></div>";
      } else {
        h += '<p class="fw-datos" style="margin:0">Elige una torreta para la ranura ' + (p + 1) + ":</p>";
        Fw.ORDEN_TORRES.forEach(function (id) {
          var td2 = Fw.TORRETAS[id], libre = Fw.desbloqueado(G.S, "torre", id);
          h += '<div class="fw-it" style="--c:' + td2.col + '"><div class="fw-it-t"><b>' + td2.n + "</b><small>" + (libre ? td2.pr + " monedas" : "Bloqueada") + "</small></div><p>" + td2.d + "</p>" +
            (libre ? "<p>Daño por segundo (nv1): <span class=\"num\">" + Math.round(Fw.dps(G, "torre", id, 1)) + "</span> · alcance " + td2.rango + '</p><div class="fw-it-b"><button type="button" data-a="build" data-id="' + id + '"' + (m < td2.pr ? " disabled" : "") + ">Construir · " + td2.pr + "</button></div>" : "<p>Desbloquéala en Mejoras → Arsenal.</p>") + "</div>";
        });
      }
    } else {
      var cr = Fw.costeReparar(G), cf = Fw.costeReforzar(G), cj = Fw.costeRepararJug(G);
      h += '<div class="fw-it"><div class="fw-it-t"><b>Reparar programa</b><small>' + Math.ceil(G.jug.hp) + " / " + Math.round(G.jug.max) + '</small></div><p>Cura a tu personaje (1,4 monedas por punto). También se cura solo si pasan unos segundos sin recibir daño.</p><div class="fw-it-b"><button type="button" data-a="repj"' + (G.jug.max - G.jug.hp < 1 || G.jug.muerto || m < 10 ? " disabled" : "") + ">Reparar · " + cj + "</button></div></div>";
      h += '<div class="fw-it"><div class="fw-it-t"><b>Reparar firewall</b><small>' + Math.ceil(G.base.hp) + " / " + Math.round(G.base.max) + '</small></div><p>Recupera la vida de la base (2,2 monedas por punto).</p><div class="fw-it-b"><button type="button" data-a="rep"' + (G.base.max - G.base.hp < 1 || m < 20 ? " disabled" : "") + ">Reparar · " + cr + "</button></div></div>";
      h += '<div class="fw-it"><div class="fw-it-t"><b>Reforzar el muro</b><small>Nivel ' + G.base.refuerzos + "</small></div><p>+25 de vida máxima y +25 de vida actual.</p><div class=\"fw-it-b\"><button type=\"button\" data-a=\"ref\"" + (m < cf ? " disabled" : "") + ">Reforzar · " + cf + "</button></div></div>";
      h += '<div class="fw-it"><div class="fw-it-t"><b>Pulso EMP</b><small>' + (G.pulso.cd > 0 ? Math.ceil(G.pulso.cd) + " s" : "Listo") + "</small></div><p>Aturde a todos los virus y borra los disparos enemigos. Enfriamiento " + Math.round(G.pulso.max) + " s. Se mejora en Mejoras permanentes.</p></div>";
    }
    c.innerHTML = h; c.scrollTop = sc;
  }
  $("tienda").addEventListener("click", function (ev) {
    var b = ev.target.closest("button"); if (!b) return;
    var G = ST.G, tt = b.getAttribute("data-tt"), a = b.getAttribute("data-a"), id = b.getAttribute("data-id");
    if (b.id === "t-cerrar") { cerrarTienda(); return; }
    if (tt) { ST.tt = tt; sClick(); renderTienda(); return; }
    var ok = true;
    if (a === "pad") { ST.padSel = +id; sClick(); }
    else if (a === "buy") ok = Fw.comprarArma(G, id);
    else if (a === "eq") ok = Fw.equipar(G, id);
    else if (a === "up") ok = Fw.mejorarArma(G, id);
    else if (a === "build") ok = Fw.construir(G, ST.padSel, id);
    else if (a === "upt") ok = Fw.mejorarTorre(G, +id);
    else if (a === "sell") ok = Fw.venderTorre(G, +id);
    else if (a === "rep") ok = Fw.reparar(G);
    else if (a === "repj") ok = Fw.repararJug(G);
    else if (a === "ref") ok = Fw.reforzar(G);
    if (!ok) sNo();
    procesaEv(G); hc.ak = null; renderTienda();
  });

  /* ---------- Controles del HUD ---------- */
  $("h-pausa").addEventListener("click", pausar);
  $("h-tienda").addEventListener("click", abrirTienda);
  $("h-pulso").addEventListener("click", function () { var G = ST.G; if (ST.modo === "juego" && G) { if (!Fw.pulso(G)) sNo(); procesaEv(G); } });
  $("h-armas").addEventListener("click", function (ev) {
    var b = ev.target.closest("button"); if (!b || ST.modo !== "juego") return;
    var id = b.getAttribute("data-arma");
    if (ST.G.eq === id) return;
    if (Fw.equipar(ST.G, id)) { sClick(); hc.ak = null; }
  });
  $("p-seguir").addEventListener("click", reanudar);
  $("p-rendir").addEventListener("click", rendirse);
  $("f-otra").addEventListener("click", empezar);
  $("f-menu").addEventListener("click", function () { ST.modo = "menu"; $("fin").hidden = true; $("menu").hidden = false; ST.tab = "mejoras"; renderMenu(); });

  /* ---------- Escena ---------- */
  function actualizaPagina() {
    var el = $("p-resumen");
    if (SV.partidas) el.textContent = "Mejor tiempo " + fmtT(SV.rec.tiempo) + " · " + SV.partidas + " partidas · " + SV.datos + " datos para gastar.";
  }
  function abrirEscena() {
    var e = $("escena");
    if (e.hidden) {
      e.hidden = false;
      document.documentElement.style.overflow = "hidden";
      try { history.pushState({ fw: 1 }, ""); } catch (x) { /* nada */ }
    }
    redim();
    ST.G = null; ST.modo = "menu"; ST.tab = "jugar";
    ["tienda", "pausa", "fin"].forEach(function (id) { $(id).hidden = true; });
    $("hud").hidden = true; $("menu").hidden = false;
    renderMenu(); audio();
  }
  function cerrarEscena(desdePop) {
    var e = $("escena");
    if (e.hidden) return;
    e.hidden = true; ST.modo = "cerrado"; ST.G = null;
    document.documentElement.style.overflow = "";
    actualizaPagina();
    if (!desdePop && history.state && history.state.fw) { try { history.back(); } catch (x) { /* nada */ } }
    $("b-jugar").focus();
  }
  $("b-jugar").addEventListener("click", abrirEscena);
  window.addEventListener("resize", function () { if (!$("escena").hidden) redim(); });
  window.addEventListener("popstate", function () {
    if ($("escena").hidden) return;
    if (ST.modo === "juego" || ST.modo === "cuenta") { pausar(); try { history.pushState({ fw: 1 }, ""); } catch (x) { /* nada */ } }
    else cerrarEscena(true);
  });
  document.addEventListener("visibilitychange", function () { if (document.hidden && (ST.modo === "juego" || ST.modo === "cuenta")) pausar(); });

  actualizaPagina();
  redim();
  requestAnimationFrame(bucle);
  window.__fw = { ST: ST, SV: SV, L: L, abrir: abrirEscena, empezar: empezar, dibuja: dibuja, avanza: function (s) { var G = ST.G; for (var i = 0; i < s * 60 && G.fase === 'juego'; i++) { Fw.paso(G, Fw.DT, null); procesaEv(G); } }, get G() { return ST.G; } };
})();
