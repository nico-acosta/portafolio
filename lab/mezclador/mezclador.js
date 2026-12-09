(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var KEY = "lab-mezclador-v1";
  var ERR = {
    2: "El enlace no es válido.", 5: "El reproductor de YouTube tuvo un error. Prueba de nuevo.", 100: "El video no existe o es privado.",
    101: "El dueño del video no permite reproducirlo fuera de YouTube.", 150: "El dueño del video no permite reproducirlo fuera de YouTube.",
    153: "YouTube no pudo verificar el origen de la página. Abre esta página desde el sitio publicado, no como archivo local."
  };
  var VEL = [0.5, 0.75, 1, 1.25, 1.5, 1.75, 2];
  var decks = [], x = 0, fade = null, apiLista = false;

  function guardado() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  function guardar() {
    try { localStorage.setItem(KEY, JSON.stringify({ ids: decks.map(function (d) { return d.id || d.restore || ""; }), vol: decks.map(function (d) { return d.vol; }), master: +$("master").value, curva: $("curva").value, dur: $("fade-dur").value, pausa: $("fade-pausa").checked })); } catch (e) {}
  }
  function parseId(t) {
    t = String(t || "").trim(); if (/^[\w-]{11}$/.test(t)) return t;
    var u; try { u = new URL(/^https?:\/\//i.test(t) ? t : "https://" + t); } catch (e) { return null; }
    var h = u.hostname.replace(/^www\.|^m\./, ""), id = null, m;
    if (h === "youtu.be") id = u.pathname.slice(1).split("/")[0];
    else if (/(^|\.)youtube(-nocookie)?\.com$/.test(h)) {
      id = u.searchParams.get("v");
      if (!id && (m = /^\/(?:shorts|embed|live|v)\/([\w-]{11})/.exec(u.pathname))) id = m[1];
    }
    return id && /^[\w-]{11}$/.test(id) ? id : null;
  }
  function fmt(s) { s = Math.max(0, Math.floor(s || 0)); var h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), r = s % 60; return (h ? h + ":" + ("0" + m).slice(-2) : m) + ":" + ("0" + r).slice(-2); }

  // ======================= Mezcla =======================
  function ganancias() {
    return $("curva").value === "lineal" ? [1 - x, x] : [Math.cos(x * Math.PI / 2), Math.sin(x * Math.PI / 2)];
  }
  function aplicar() {
    var g = ganancias(), m = +$("master").value / 100;
    $("g-a").textContent = Math.round(g[0] * 100) + " %"; $("g-b").textContent = Math.round(g[1] * 100) + " %";
    decks.forEach(function (d, i) {
      var v = Math.round(100 * m * (d.vol / 100) * g[i]);
      d.salida.textContent = v + " %";
      if (d.ready && v !== d.ultimo) { try { d.p.setVolume(v); d.ultimo = v; } catch (e) {} }
    });
    $("b-auto").textContent = fade ? "Cancelar mezcla" : "Mezclar hacia " + (x < 0.5 ? "B" : "A");
    $("b-auto").classList.toggle("on", !!fade);
  }
  function auto() {
    if (fade) { cancelAnimationFrame(fade.raf); fade = null; aplicar(); return; }
    var dest = x < 0.5 ? 1 : 0, d = decks[dest], dur = +$("fade-dur").value * 1000, x0 = x, t0 = performance.now();
    if (d.ready && d.id && d.p.getPlayerState() !== 1) { try { d.p.playVideo(); } catch (e) {} }
    fade = { raf: 0 };
    (function paso(t) {
      if (!fade) return;
      var k = Math.min(1, (t - t0) / dur); x = x0 + (dest - x0) * k; $("cross").value = Math.round(x * 1000); aplicar();
      if (k < 1) { fade.raf = requestAnimationFrame(paso); return; }
      fade = null;
      if ($("fade-pausa").checked) { var o = decks[1 - dest]; if (o.ready) { try { o.p.pauseVideo(); } catch (e) {} } }
      aplicar();
    })(t0);
  }

  // ======================= Decks =======================
  function crearDeck(i) {
    var letra = i ? "B" : "A", el = document.createElement("div");
    el.className = "mx-deck " + letra.toLowerCase();
    el.innerHTML =
      "<h3>Deck " + letra + "</h3>" +
      '<form class="mx-carga"><input type="text" placeholder="Pega un enlace de YouTube" aria-label="Enlace de YouTube del deck ' + letra + '" autocomplete="off" spellcheck="false"><button type="submit">Cargar</button></form>' +
      '<div class="mx-video"><div id="yt' + i + '"></div></div>' +
      '<div class="mx-tit" aria-live="polite">Sin video cargado</div>' +
      '<div class="mx-pos"><output>0:00</output><input type="range" min="0" max="1000" value="0" aria-label="Posición del deck ' + letra + '"><output>0:00</output></div>' +
      '<div class="mx-fila"><button type="button" class="mx-play" disabled>Play</button>' +
      '<label>Velocidad <select aria-label="Velocidad del deck ' + letra + '">' + VEL.map(function (v) { return '<option value="' + v + '"' + (v === 1 ? " selected" : "") + ">" + v + "×</option>"; }).join("") + "</select></label>" +
      '<button type="button" class="mx-tap" title="Golpea al ritmo de la canción">Tap</button><span class="mx-bpm" aria-live="polite">— BPM</span></div>' +
      '<div class="mx-vol"><span>Volumen</span><input type="range" min="0" max="100" value="100" aria-label="Volumen del deck ' + letra + '"><output>100 %</output></div>';
    $("decks").appendChild(el);
    var q = function (s) { return el.querySelector(s); };
    var d = { i: i, el: el, p: null, ready: false, id: "", vol: 100, taps: [], ultimo: -1, dur: 0,
      input: q("input[type=text]"), tit: q(".mx-tit"), play: q(".mx-play"), pos: q(".mx-pos input"), t0: q(".mx-pos output"), t1: q(".mx-pos output:last-child"),
      vel: q("select"), bpm: q(".mx-bpm"), volIn: q(".mx-vol input"), salida: q(".mx-vol output") };
    q("form").addEventListener("submit", function (ev) { ev.preventDefault(); cargar(d, d.input.value); });
    d.play.addEventListener("click", function () {
      if (!d.ready || !d.id) return;
      if (d.p.getPlayerState() === 1) d.p.pauseVideo(); else d.p.playVideo();
    });
    d.pos.addEventListener("change", function () { if (d.ready && d.dur) d.p.seekTo(d.dur * d.pos.value / 1000, true); });
    d.vel.addEventListener("change", function () { if (d.ready) d.p.setPlaybackRate(+d.vel.value); });
    d.volIn.addEventListener("input", function () { d.vol = +d.volIn.value; aplicar(); });
    d.volIn.addEventListener("change", guardar);
    q(".mx-tap").addEventListener("click", function () {
      var t = performance.now();
      if (d.taps.length && t - d.taps[d.taps.length - 1] > 2000) d.taps = [];
      d.taps.push(t); if (d.taps.length > 9) d.taps.shift();
      if (d.taps.length >= 3) { var med = (d.taps[d.taps.length - 1] - d.taps[0]) / (d.taps.length - 1); d.bpm.textContent = (60000 / med).toFixed(1) + " BPM"; }
      else d.bpm.textContent = "… sigue el ritmo";
    });
    decks.push(d);
    return d;
  }
  function msgDeck(d, t, mal) { d.tit.textContent = t; d.tit.className = "mx-tit" + (mal ? " mal" : ""); }
  function cargar(d, texto) {
    var id = parseId(texto);
    if (!id) { msgDeck(d, "No reconozco ese enlace de YouTube. Pega la dirección del video, por ejemplo youtube.com/watch?v=…", true); return; }
    if (!d.ready) { msgDeck(d, "El reproductor de YouTube todavía no está listo.", true); return; }
    d.id = id; d.taps = []; d.bpm.textContent = "— BPM"; msgDeck(d, "Cargando…");
    d.p.cueVideoById(id); d.p.setPlaybackRate(+d.vel.value); d.ultimo = -1; aplicar(); guardar();
  }
  function crearPlayer(d) {
    d.p = new YT.Player("yt" + d.i, {
      width: "100%", height: "100%",
      playerVars: { playsinline: 1, rel: 0, modestbranding: 1, origin: location.origin && location.origin !== "null" ? location.origin : undefined },
      events: {
        onReady: function () {
          d.ready = true; d.play.disabled = false; aplicar();
          if (d.restore) { var r = d.restore; d.restore = ""; d.input.value = "https://youtu.be/" + r; cargar(d, r); }
        },
        onStateChange: function (ev) {
          var s = ev.data; d.play.textContent = s === 1 ? "Pausa" : "Play"; d.play.classList.toggle("on", s === 1);
          if (s === 5 || s === 1 || s === 3) { try { var vd = d.p.getVideoData(); if (vd && vd.title) msgDeck(d, vd.title); d.dur = d.p.getDuration() || 0; } catch (e) {} }
          if (s === 1) { d.ultimo = -1; aplicar(); }
        },
        onError: function (ev) { msgDeck(d, ERR[ev.data] || "No se pudo reproducir este video (código " + ev.data + ").", true); },
        onAutoplayBlocked: function () { msgDeck(d, "El navegador bloqueó la reproducción; toca Play.", true); }
      }
    });
  }
  setInterval(function () {
    decks.forEach(function (d) {
      if (!d.ready || !d.id) return;
      try {
        var t = d.p.getCurrentTime(), du = d.p.getDuration() || d.dur; d.dur = du;
        d.t0.textContent = fmt(t); d.t1.textContent = fmt(du);
        if (document.activeElement !== d.pos && du) d.pos.value = Math.round(t / du * 1000);
      } catch (e) {}
    });
  }, 250);

  // ======================= Arranque =======================
  var g0 = guardado();
  crearDeck(0); crearDeck(1);
  decks.forEach(function (d, i) { d.restore = (g0.ids && g0.ids[i]) || ""; });
  if (g0.vol) decks.forEach(function (d, i) { if (typeof g0.vol[i] === "number") { d.vol = g0.vol[i]; d.volIn.value = d.vol; } });
  if (typeof g0.master === "number") $("master").value = g0.master;
  if (g0.curva) $("curva").value = g0.curva;
  if (g0.dur) $("fade-dur").value = g0.dur;
  if (typeof g0.pausa === "boolean") $("fade-pausa").checked = g0.pausa;
  $("cross").addEventListener("input", function () { if (fade) { cancelAnimationFrame(fade.raf); fade = null; } x = $("cross").value / 1000; aplicar(); });
  $("master").addEventListener("input", aplicar); $("master").addEventListener("change", guardar);
  $("curva").addEventListener("change", function () { aplicar(); guardar(); });
  $("fade-dur").addEventListener("change", guardar); $("fade-pausa").addEventListener("change", guardar);
  $("b-auto").addEventListener("click", auto);
  aplicar();

  var ios = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  var av = $("mx-aviso");
  if (ios) { av.hidden = false; av.textContent = "Parece que usas un iPhone o iPad. Apple no deja que una página cambie el volumen de un video, así que el fader no va a bajar ni subir el sonido en este dispositivo. En computador y en la mayoría de los Android sí funciona."; }
  window.__mx = { get x() { return x; }, parseId: parseId, decks: decks, aplicar: aplicar, auto: auto };

  window.onYouTubeIframeAPIReady = function () { apiLista = true; decks.forEach(crearPlayer); };
  var s = document.createElement("script"); s.src = "https://www.youtube.com/iframe_api";
  s.onerror = function () { av.hidden = false; av.className = "mx-aviso mal"; av.textContent = "No se pudo cargar el reproductor de YouTube. Revisa tu conexión y que ningún bloqueador lo impida."; };
  document.head.appendChild(s);
})();
