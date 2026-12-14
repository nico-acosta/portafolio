(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var aro = $("rcp-aro"), num = $("rcp-num"), etq = $("rcp-etq"), btn = $("rcp-start"), voz = $("rcp-voz");
  var bpmIn = $("rcp-bpm"), bpmOut = $("rcp-bpm-o"), solo = $("rcp-solo"), sonido = $("rcp-sonido"), vibra = $("rcp-vibra"), pantalla = $("rcp-pantalla");
  var dTiempo = $("rcp-t"), dTotal = $("rcp-total"), dCiclo = $("rcp-ciclo");
  var CAMBIO_S = 120, PAUSA_S = 5, ADELANTE = 0.35;
  var ctx = null, gen = null, cola = [], activo = false, t0 = 0, sigCambio = CAMBIO_S, temporizador = 0, raf = 0, wake = null;
  var movReducido = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  function reloj() { return ctx ? ctx.currentTime : performance.now() / 1000; }
  function pitido(t, f, dur, vol) {
    if (!ctx || !sonido.checked) return;
    var o = ctx.createOscillator(), g = ctx.createGain();
    o.type = "sine"; o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(ctx.destination); o.start(t); o.stop(t + dur + 0.02);
  }
  function anuncia(txt) { voz.textContent = txt; }
  function cfg() { return { bpm: +bpmIn.value, ciclo: 30, pausa: PAUSA_S, ventilar: !solo.checked }; }

  function programa() {
    /* Programa los sonidos de los próximos eventos y los deja en la cola para la parte visual */
    var limite = reloj() + ADELANTE;
    while (cola.length === 0 || cola[cola.length - 1].tt < limite) {
      var e = gen.sig(); e.tt = t0 + e.t; cola.push(e);
      if (e.tipo === "comp") pitido(e.tt, e.n === 1 && !solo.checked ? 1350 : 1000, 0.06, 0.5);
      else { pitido(e.tt, 520, 0.25, 0.45); pitido(e.tt + 2.5, 520, 0.25, 0.45); }
    }
  }
  function pintaPulso() { aro.classList.add("pulso"); setTimeout(function () { aro.classList.remove("pulso"); }, 110); if (vibra.checked && navigator.vibrate) navigator.vibrate(25); }
  var ventHasta = 0;
  function cuadro() {
    if (!activo) return;
    var ahora = reloj();
    while (cola.length && cola[0].tt <= ahora) {
      var e = cola.shift();
      if (e.tipo === "comp") {
        aro.classList.remove("vent"); ventHasta = 0;
        num.textContent = solo.checked ? e.total : e.n;
        etq.textContent = solo.checked ? "compresiones" : "compresión · ciclo " + e.ciclo;
        dTotal.textContent = e.total; dCiclo.textContent = solo.checked ? "–" : e.ciclo;
        pintaPulso();
        if (!solo.checked && e.n === 1 && e.ciclo > 1) anuncia("Compresiones, ciclo " + e.ciclo);
      } else {
        aro.classList.add("vent"); ventHasta = e.tt + e.dur;
        anuncia("Dos ventilaciones");
      }
    }
    if (ventHasta) { var r = Math.max(0, Math.ceil(ventHasta - ahora)); num.textContent = r; etq.textContent = "2 ventilaciones: boca a boca, 1 s cada una"; }
    var seg = ahora - t0; if (seg < 0) seg = 0;
    var m = Math.floor(seg / 60), s = Math.floor(seg % 60); dTiempo.textContent = m + ":" + (s < 10 ? "0" : "") + s;
    if (seg >= sigCambio) {
      sigCambio += CAMBIO_S; aro.classList.add("cambio"); anuncia("Han pasado 2 minutos: si hay alguien más, cambien de reanimador");
      pitido(ahora, 1800, 0.08, 0.5); pitido(ahora + 0.15, 1800, 0.08, 0.5); pitido(ahora + 0.3, 1800, 0.08, 0.5);
      setTimeout(function () { aro.classList.remove("cambio"); }, 6000);
    }
    raf = requestAnimationFrame(cuadro);
  }
  function inicia() {
    try { if (!ctx) { var AC = window.AudioContext || window.webkitAudioContext; if (AC) ctx = new AC(); } } catch (e) { ctx = null; }
    var arrancado = false;
    function arranca() {
      if (arrancado) return; arrancado = true;
      if (ctx && ctx.state !== "running") ctx = null;   /* sin audio: el reloj pasa a performance.now y no suena nada */
      gen = Rcp.Generador(cfg()); cola = []; t0 = reloj() + 0.25; sigCambio = CAMBIO_S; activo = true;
      btn.textContent = "Detener"; btn.setAttribute("aria-pressed", "true");
      dTotal.textContent = "0"; dCiclo.textContent = "1"; dTiempo.textContent = "0:00";
      num.textContent = "…"; etq.textContent = "prepara las manos";
      anuncia("Comienzan las compresiones");
      programa(); temporizador = setInterval(programa, 40); raf = requestAnimationFrame(cuadro);
      if (pantalla.checked && navigator.wakeLock) navigator.wakeLock.request("screen").then(function (w) { wake = w; }, function () {});
    }
    if (ctx && ctx.state === "suspended") { ctx.resume().then(arranca, arranca); setTimeout(arranca, 400); } else arranca();
  }
  function detiene() {
    activo = false; clearInterval(temporizador); cancelAnimationFrame(raf); cola = [];
    aro.classList.remove("vent", "cambio", "pulso");
    btn.textContent = "Comenzar"; btn.setAttribute("aria-pressed", "false");
    etq.textContent = "detenido"; anuncia("Detenido");
    if (wake) { try { wake.release(); } catch (e) {} wake = null; }
  }
  btn.addEventListener("click", function () { activo ? detiene() : inicia(); });
  function reinicia() { bpmOut.textContent = bpmIn.value; if (activo) { detiene(); inicia(); } }
  bpmIn.addEventListener("input", function () { bpmOut.textContent = bpmIn.value; });
  bpmIn.addEventListener("change", reinicia);
  solo.addEventListener("change", reinicia);
  document.addEventListener("visibilitychange", function () { if (!document.hidden && activo && pantalla.checked && navigator.wakeLock && !wake) navigator.wakeLock.request("screen").then(function (w) { wake = w; }, function () {}); });
  document.addEventListener("keydown", function (e) { if ((e.key === " " || e.key === "Enter") && e.target === document.body) { e.preventDefault(); btn.click(); } });
  window.__rcp = { inicia: inicia, detiene: detiene, estado: function () { return { activo: activo, n: num.textContent, tot: dTotal.textContent }; } };
})();
