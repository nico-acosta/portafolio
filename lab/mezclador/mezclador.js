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
  var decks = [], x = 0, fade = null, apiLista = false, esperaApi = [];
  var cola = [], uid = 0, enTitulos = 0, tituloOk = 0, tituloFallo = 0, tituloActivo = true, vaciarT = 0;

  function guardado() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  function guardar() {
    try { localStorage.setItem(KEY, JSON.stringify({ ids: decks.map(function (d) { return d.id || d.restore || ""; }), vol: decks.map(function (d) { return d.vol; }), master: +$("master").value, curva: $("curva").value, dur: $("fade-dur").value, pausa: $("fade-pausa").checked, auto: $("fade-cola").checked, cola: cola.map(function (i) { return { id: i.id, t: i.t || "" }; }) })); } catch (e) {}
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
  function parseLista(t) {
    var u; t = String(t || "").trim();
    try { u = new URL(/^https?:\/\//i.test(t) ? t : "https://" + t); } catch (e) { return null; }
    var h = u.hostname.replace(/^www\.|^m\./, ""), l = u.searchParams.get("list");
    return /(^|\.)youtube\.com$/.test(h) && u.pathname === "/playlist" && l && /^[\w-]{10,}$/.test(l) ? l : null;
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
  function auto(durMs) {
    if (fade) { clearInterval(fade.t); fade = null; aplicar(); return; }
    var dest = x < 0.5 ? 1 : 0, d = decks[dest], dur = typeof durMs === "number" ? durMs : +$("fade-dur").value * 1000, x0 = x, t0 = performance.now();
    if (d.ready && d.id && d.p.getPlayerState() !== 1) { try { d.p.playVideo(); } catch (e) {} }
    var f = fade = { t: 0 };
    function paso() {
      if (fade !== f) return;
      var k = Math.min(1, (performance.now() - t0) / dur); x = x0 + (dest - x0) * k; $("cross").value = Math.round(x * 1000); aplicar();
      if (k < 1) return;
      clearInterval(f.t); fade = null;
      if ($("fade-pausa").checked) { var o = decks[1 - dest]; if (o.ready) { try { o.p.pauseVideo(); } catch (e) {} } }
      aplicar();
    }
    f.t = setInterval(paso, 50); paso();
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
    if (parseLista(texto)) { msgDeck(d, "Eso es una playlist. Agrégala en la cola de abajo.", true); return; }
    var id = parseId(texto);
    if (!id) { msgDeck(d, "No reconozco ese enlace de YouTube. Pega la dirección del video, por ejemplo youtube.com/watch?v=…", true); return; }
    cargarId(d, id, "");
  }
  function cargarId(d, id, titulo) {
    if (!d.ready) { msgDeck(d, "El reproductor de YouTube todavía no está listo.", true); return; }
    d.id = id; d.usado = false; d.fallo = false; d.taps = []; d.bpm.textContent = "— BPM"; d.input.value = "https://youtu.be/" + id; msgDeck(d, titulo || "Cargando…");
    d.p.cueVideoById(id); d.p.setPlaybackRate(+d.vel.value); d.ultimo = -1; aplicar(); guardar();
  }
  function crearPlayer(d) {
    d.p = new YT.Player("yt" + d.i, {
      width: "100%", height: "100%",
      playerVars: { playsinline: 1, rel: 0, modestbranding: 1, origin: location.origin && location.origin !== "null" ? location.origin : undefined },
      events: {
        onReady: function () {
          d.ready = true; d.play.disabled = false; aplicar();
          if (d.restore) { var r = d.restore; d.restore = ""; cargarId(d, r, ""); }
        },
        onStateChange: function (ev) {
          var s = ev.data; d.play.textContent = s === 1 ? "Pausa" : "Play"; d.play.classList.toggle("on", s === 1);
          if (s === 5 || s === 1 || s === 3) { try { var vd = d.p.getVideoData(); if (vd && vd.title) msgDeck(d, vd.title); d.dur = d.p.getDuration() || 0; } catch (e) {} }
          if (s === 1) { d.usado = true; d.ultimo = -1; aplicar(); }
        },
        onError: function (ev) {
          msgDeck(d, ERR[ev.data] || "No se pudo reproducir este video (código " + ev.data + ").", true);
          d.fallo = true; if ($("fade-cola").checked) msgCola("Una canción no se puede reproducir fuera de YouTube; la cola la salta.");
        },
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
    motor();
  }, 250);

  // ======================= Cola =======================
  function msgCola(t, mal) { var m = $("cola-msg"); m.textContent = t || ""; m.className = "mx-cola-msg" + (mal ? " mal" : ""); }
  function nuevo(id, t) { return { u: ++uid, id: id, t: t || "" }; }
  function nombre(it) { return it.t || "youtu.be/" + it.id; }

  function render(foco) {
    var ul = $("cola");
    if (ul.querySelector("li.arr")) return;
    ul.textContent = "";
    $("cola-n").textContent = cola.length;
    $("cola-vacia").hidden = cola.length > 0;
    cola.forEach(function (it, k) {
      var li = document.createElement("li"); li.dataset.u = it.u;
      var asa = document.createElement("span"); asa.className = "mx-asa"; asa.title = "Arrastra para cambiar el orden"; asa.textContent = "⠿";
      var n = document.createElement("span"); n.className = "mx-n"; n.textContent = k + 1;
      var nom = document.createElement("span"); nom.className = "mx-nom"; nom.textContent = nombre(it); nom.title = nombre(it);
      var bt = document.createElement("span"); bt.className = "mx-bt";
      [["sube", "▲", "Subir"], ["baja", "▼", "Bajar"], ["a", "A", "Cargar en el deck A"], ["b", "B", "Cargar en el deck B"], ["quita", "✕", "Quitar de la cola"]].forEach(function (b) {
        var e = document.createElement("button"); e.type = "button"; e.dataset.a = b[0]; e.textContent = b[1]; e.title = b[2]; e.setAttribute("aria-label", b[2] + ": " + nombre(it));
        if (b[0] === "sube" && k === 0) e.disabled = true;
        if (b[0] === "baja" && k === cola.length - 1) e.disabled = true;
        bt.appendChild(e);
      });
      li.appendChild(asa); li.appendChild(n); li.appendChild(nom); li.appendChild(bt); ul.appendChild(li);
    });
    if (foco) { var f = ul.querySelector('li[data-u="' + foco[0] + '"] [data-a="' + foco[1] + '"]'); if (f && !f.disabled) f.focus(); }
  }
  function cambio(foco) { render(foco); guardar(); motor(); }
  function mover(k, j) { if (j < 0 || j >= cola.length) return; var t = cola[k]; cola.splice(k, 1); cola.splice(j, 0, t); }

  $("cola").addEventListener("click", function (ev) {
    var b = ev.target.closest("button[data-a]"); if (!b) return;
    var li = b.closest("li"), u = +li.dataset.u, k = cola.findIndex(function (i) { return i.u === u; }), a = b.dataset.a;
    if (k < 0) return;
    if (a === "sube") { mover(k, k - 1); cambio([u, "sube"]); }
    else if (a === "baja") { mover(k, k + 1); cambio([u, "baja"]); }
    else if (a === "quita") { cola.splice(k, 1); cambio(); }
    else { var it = cola[k], d = decks[a === "a" ? 0 : 1]; if (!d.ready) { msgCola("El reproductor todavía no está listo.", true); return; } cola.splice(k, 1); cargarId(d, it.id, it.t); cambio(); }
  });
  // Arrastrar para reordenar (ratón y táctil)
  $("cola").addEventListener("pointerdown", function (ev) {
    var h = ev.target.closest(".mx-asa"); if (!h) return;
    var ul = $("cola"), li = h.closest("li"); ev.preventDefault();
    ul.setPointerCapture(ev.pointerId); li.classList.add("arr");
    function mov(e) {
      var y = e.clientY, antes = null, hijos = [].slice.call(ul.children);
      for (var i = 0; i < hijos.length; i++) { if (hijos[i] === li) continue; var r = hijos[i].getBoundingClientRect(); if (y < r.top + r.height / 2) { antes = hijos[i]; break; } }
      if (antes !== li.nextElementSibling) ul.insertBefore(li, antes);
      if (e.clientY < 70) window.scrollBy(0, -14); else if (e.clientY > window.innerHeight - 70) window.scrollBy(0, 14);
    }
    function fin() {
      ul.removeEventListener("pointermove", mov); ul.removeEventListener("pointerup", fin); ul.removeEventListener("pointercancel", fin);
      li.classList.remove("arr");
      var orden = [].slice.call(ul.children).map(function (l) { return +l.dataset.u; });
      cola = orden.map(function (u) { return cola.find(function (i) { return i.u === u; }); });
      cambio();
    }
    ul.addEventListener("pointermove", mov); ul.addEventListener("pointerup", fin); ul.addEventListener("pointercancel", fin);
  });

  // Títulos con oEmbed (sin clave). Si el navegador no los deja leer, se muestra el código del video.
  function pedirTitulo(id) {
    var yt = "https://www.youtube.com/watch?v=" + id;
    function pide(u) { return fetch(u).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) { if (!j || !j.title) throw 0; return j.title; }); }
    return pide("https://www.youtube.com/oembed?format=json&url=" + encodeURIComponent(yt)).catch(function () { return pide("https://noembed.com/embed?url=" + encodeURIComponent(yt)); });
  }
  function titulos() {
    if (!tituloActivo) return;
    while (enTitulos < 3) {
      var it = cola.find(function (i) { return !i.t && !i.pedido; }); if (!it) return;
      (function (it) {
        it.pedido = true; enTitulos++;
        pedirTitulo(it.id).then(function (t) { it.t = t; tituloOk++; }, function () { tituloFallo++; if (!tituloOk && tituloFallo >= 4) tituloActivo = false; })
          .then(function () { enTitulos--; render(); guardar(); titulos(); });
      })(it);
    }
  }

  // Playlists: un reproductor auxiliar oculto entrega la lista de códigos
  function traerLista(lid) {
    return new Promise(function (ok, mal) {
      function ir() {
        var caja = document.createElement("div"), lugar = document.createElement("div"), p = null, t0 = Date.now(), cerrado = false;
        caja.appendChild(lugar); $("mx-aux").appendChild(caja);
        function cierra(r, e) {
          if (cerrado) return; cerrado = true; clearInterval(timer);
          try { p.destroy(); } catch (x) {} caja.remove();
          if (r) ok(r); else mal(e || new Error("lista"));
        }
        var timer = setInterval(function () {
          try { var l = p && p.getPlaylist && p.getPlaylist(); if (l && l.length) { cierra(l.slice()); return; } } catch (e) {}
          if (Date.now() - t0 > 15000) cierra(null);
        }, 400);
        p = new YT.Player(lugar, { width: 200, height: 120, playerVars: { listType: "playlist", list: lid, playsinline: 1 }, events: { onError: function (ev) { cierra(null, ev.data); } } });
      }
      if (apiLista) ir(); else esperaApi.push(ir);
    });
  }

  function agregar(texto) {
    var partes = String(texto || "").split(/[\s,;]+/).filter(Boolean), pend = [], malos = 0, nuevos = 0;
    partes.forEach(function (t) {
      var l = parseLista(t), id = l ? null : parseId(t);
      if (l) pend.push({ lista: l }); else if (id) pend.push({ id: id }); else malos++;
    });
    if (!pend.length) { msgCola(partes.length ? "No reconozco ese enlace. Pega un video de YouTube o el enlace de una playlist (youtube.com/playlist?list=…)." : "Pega uno o más enlaces.", true); return Promise.resolve(); }
    $("cola-add").disabled = true;
    var seq = Promise.resolve(), fallas = [];
    pend.forEach(function (p) {
      seq = seq.then(function () {
        if (p.id) { cola.push(nuevo(p.id)); nuevos++; cambio(); return; }
        msgCola("Leyendo la playlist…");
        return traerLista(p.lista).then(function (ids) { ids.forEach(function (id) { cola.push(nuevo(id)); nuevos++; }); cambio(); }, function () { fallas.push(p.lista); });
      });
    });
    return seq.then(function () {
      $("cola-add").disabled = false; titulos();
      var m = nuevos ? "Se agregaron " + nuevos + (nuevos === 1 ? " canción." : " canciones.") : "";
      if (fallas.length) m += (m ? " " : "") + "No se pudo leer " + (fallas.length === 1 ? "una playlist" : fallas.length + " playlists") + " (¿es privada o es una mezcla automática de YouTube?).";
      if (malos) m += (m ? " " : "") + malos + (malos === 1 ? " enlace no se reconoció." : " enlaces no se reconocieron.");
      msgCola(m, !nuevos);
      if (nuevos) $("cola-url").value = "";
    });
  }

  // ======================= Motor de auto-mezcla =======================
  function estado(d) { try { return d.p.getPlayerState(); } catch (e) { return -1; } }
  function libre(d, i) {
    if (!d.ready) return false;
    if (!d.id) return true;
    if (!$("fade-cola").checked) return false;
    if (d.fallo) return true;
    var s = estado(d);
    return d.usado && s !== 1 && (s === 0 || ganancias()[i] < 0.02);
  }
  function siguiente(d) {
    var it = cola.shift(); if (!it) return;
    cargarId(d, it.id, it.t); render(); guardar();
  }
  function motor() {
    if (!decks.every(function (d) { return d.ready; })) return;
    var on = $("fade-cola").checked, act = x < 0.5 ? 0 : 1, o = 1 - act, da = decks[act], dO = decks[o];
    if (on && !fade && da.id && dO.id && !dO.usado && !dO.fallo && !libre(dO, o)) {
      var s = estado(da), sel = +$("fade-dur").value;
      if ((da.usado && s === 0) || da.fallo) { auto(2000); return; }
      if (s === 1) {
        try {
          var du = da.p.getDuration(), t = da.p.getCurrentTime();
          if (du > 0 && t > 0 && du - t <= sel + 0.3) { auto(Math.min(sel * 1000, Math.max(2000, (du - t) * 1000))); return; }
        } catch (e) {}
      }
    }
    if (cola.length) [act, o].forEach(function (i) { if (cola.length && libre(decks[i], i)) siguiente(decks[i]); });
  }

  // ======================= Arranque =======================
  var g0 = guardado();
  crearDeck(0); crearDeck(1);
  decks.forEach(function (d, i) { d.restore = (g0.ids && g0.ids[i]) || ""; });
  if (g0.vol) decks.forEach(function (d, i) { if (typeof g0.vol[i] === "number") { d.vol = g0.vol[i]; d.volIn.value = d.vol; } });
  if (typeof g0.master === "number") $("master").value = g0.master;
  if (g0.curva) $("curva").value = g0.curva;
  if (g0.dur) $("fade-dur").value = g0.dur;
  if (typeof g0.pausa === "boolean") $("fade-pausa").checked = g0.pausa;
  if (typeof g0.auto === "boolean") $("fade-cola").checked = g0.auto;
  if (Array.isArray(g0.cola)) g0.cola.forEach(function (i) { if (i && /^[\w-]{11}$/.test(i.id)) cola.push(nuevo(i.id, typeof i.t === "string" ? i.t : "")); });
  $("cross").addEventListener("input", function () { if (fade) { clearInterval(fade.t); fade = null; } x = $("cross").value / 1000; aplicar(); });
  $("master").addEventListener("input", aplicar); $("master").addEventListener("change", guardar);
  $("curva").addEventListener("change", function () { aplicar(); guardar(); });
  $("fade-dur").addEventListener("change", guardar); $("fade-pausa").addEventListener("change", guardar);
  $("fade-cola").addEventListener("change", function () { guardar(); motor(); });
  $("b-auto").addEventListener("click", function () { auto(); });
  $("cola-form").addEventListener("submit", function (ev) { ev.preventDefault(); agregar($("cola-url").value); });
  $("cola-baraja").addEventListener("click", function () {
    for (var i = cola.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = cola[i]; cola[i] = cola[j]; cola[j] = t; }
    cambio();
  });
  $("cola-vacia-b").addEventListener("click", function () {
    var b = $("cola-vacia-b");
    if (!cola.length) return;
    if (!vaciarT) { b.textContent = "¿Seguro? Toca otra vez"; vaciarT = setTimeout(function () { vaciarT = 0; b.textContent = "Vaciar"; }, 3000); return; }
    clearTimeout(vaciarT); vaciarT = 0; b.textContent = "Vaciar"; cola = []; msgCola("Cola vacía."); cambio();
  });
  render(); titulos();
  aplicar();

  var ios = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  var av = $("mx-aviso");
  if (ios) { av.hidden = false; av.textContent = "Parece que usas un iPhone o iPad. Apple no deja que una página cambie el volumen de un video, así que el fader no va a bajar ni subir el sonido en este dispositivo. En computador y en la mayoría de los Android sí funciona."; }
  window.__mx = { get x() { return x; }, get cola() { return cola; }, parseId: parseId, parseLista: parseLista, decks: decks, aplicar: aplicar, auto: auto, motor: motor };

  window.onYouTubeIframeAPIReady = function () { apiLista = true; decks.forEach(crearPlayer); esperaApi.splice(0).forEach(function (f) { f(); }); };
  var s = document.createElement("script"); s.src = "https://www.youtube.com/iframe_api";
  s.onerror = function () { av.hidden = false; av.className = "mx-aviso mal"; av.textContent = "No se pudo cargar el reproductor de YouTube. Revisa tu conexión y que ningún bloqueador lo impida."; };
  document.head.appendChild(s);
})();
