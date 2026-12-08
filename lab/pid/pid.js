(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var cv = $("cv"), ctx = cv.getContext("2d");
  var DT = 0.02, VENT = 40;           // paso de simulación (s) y ventana visible (s)
  var el = { planta: $("planta"), kp: $("kp"), ki: $("ki"), kd: $("kd"), sp: $("sp") };

  var s;                               // estado
  function reiniciar() {
    s = { t: 0, y: 0, y1: 0, v: 0, integ: 0, prevY: 0, dF: 0, u: 0, pert: s ? s.pert : false,
          buf: [], hist: [], tCambio: 0, ySp0: 0, pico: 0, ultFuera: 0, spPrev: +el.sp.value };
    s.pert = false; $("b-pert").textContent = "Perturbación";
  }
  function planta(u) {
    var tipo = el.planta.value, d = s.pert ? -20 : 0, uin = u + d;
    if (tipo === "1") {                 // K=1, tau=3
      s.y += DT * (-s.y + uin) / 3;
    } else if (tipo === "2") {          // K=1, tau=3, retardo 1.5 s
      s.buf.push(uin); var n = Math.round(1.5 / DT);
      var ur = s.buf.length > n ? s.buf.shift() : 0;
      s.y += DT * (-s.y + ur) / 3;
    } else if (tipo === "3") {          // wn=1.2, zeta=0.25
      var wn = 1.2, z = 0.25;
      var a = wn * wn * (uin - s.y) - 2 * z * wn * s.v;
      s.v += DT * a; s.y += DT * s.v;
    } else {                            // integrador con pérdida leve
      s.y += DT * (0.15 * uin - 0.02 * s.y);
    }
    if (s.y < 0) { s.y = 0; if (s.v < 0) s.v = 0; }
  }
  function paso() {
    var kp = +el.kp.value, ki = +el.ki.value, kd = +el.kd.value, sp = +el.sp.value;
    if (sp !== s.spPrev) { s.tCambio = s.t; s.ySp0 = s.y; s.pico = s.y; s.ultFuera = s.t; s.spPrev = sp; }
    var e = sp - s.y;
    var dY = (s.y - s.prevY) / DT; s.prevY = s.y;
    s.dF += (dY - s.dF) * Math.min(1, DT / 0.2);     // filtro de la derivada
    var uSinSat = kp * e + s.integ - kd * s.dF;
    var u = Math.max(0, Math.min(100, uSinSat));
    if (u === uSinSat || (u > 0 && e < 0) || (u < 100 && e > 0)) s.integ += ki * e * DT;   // anti-windup
    s.u = u;
    planta(u);
    s.t += DT;
    if (s.y > s.pico) s.pico = s.y;
    if (Math.abs(sp - s.y) > 0.02 * Math.max(Math.abs(sp), 1)) s.ultFuera = s.t;
    s.hist.push([s.t, s.y, sp, u]);
    var lim = s.t - VENT - 1; while (s.hist.length && s.hist[0][0] < lim) s.hist.shift();
  }

  function css(n) { return getComputedStyle(document.documentElement).getPropertyValue(n).trim(); }
  function dibujar() {
    var W = cv.width, H = cv.height, m = { l: 56, r: 34, t: 16, b: 40 };
    var tinta = css("--tinta"), suave = css("--suave"), linea = css("--linea");
    ctx.clearRect(0, 0, W, H);
    var t1 = Math.max(s.t, VENT), t0 = t1 - VENT;
    function X(t) { return m.l + (t - t0) / VENT * (W - m.l - m.r); }
    function Y(v) { return H - m.b - v / 110 * (H - m.t - m.b); }
    ctx.font = "20px 'IBM Plex Sans','Segoe UI',sans-serif"; ctx.fillStyle = suave; ctx.strokeStyle = linea; ctx.lineWidth = 1;
    ctx.textAlign = "right"; ctx.textBaseline = "middle";
    for (var v = 0; v <= 100; v += 20) { ctx.beginPath(); ctx.moveTo(m.l, Y(v)); ctx.lineTo(W - m.r, Y(v)); ctx.stroke(); ctx.fillText(v, m.l - 8, Y(v)); }
    ctx.textAlign = "center"; ctx.textBaseline = "top";
    for (var k = Math.ceil(t0 / 5) * 5; k <= t1; k += 5) { ctx.fillText(k + " s", X(k), H - m.b + 10); }
    function linea_(idx, color, ancho, dash) {
      ctx.beginPath(); ctx.setLineDash(dash || []); ctx.strokeStyle = color; ctx.lineWidth = ancho;
      var primero = true;
      for (var i = 0; i < s.hist.length; i++) {
        var p = s.hist[i]; if (p[0] < t0) continue;
        if (primero) { ctx.moveTo(X(p[0]), Y(p[idx])); primero = false; } else ctx.lineTo(X(p[0]), Y(p[idx]));
      }
      ctx.stroke(); ctx.setLineDash([]);
    }
    ctx.globalAlpha = .45; linea_(3, suave, 2); ctx.globalAlpha = 1;
    linea_(2, suave, 2.5, [10, 7]);
    linea_(1, tinta, 3.5);
  }
  function metricas() {
    var sp = s.spPrev, salto = sp - s.ySp0;
    var os = "—";
    if (salto > 1) { var o = (s.pico - sp) / salto * 100; os = (o > 0.5 ? o : 0).toFixed(1) + " %"; }
    $("m-os").textContent = os;
    var asentado = s.t - s.ultFuera > 2;
    $("m-ts").textContent = (s.t - s.tCambio < 1) ? "—" : asentado ? (s.ultFuera - s.tCambio).toFixed(1) + " s" : "…";
    $("m-ess").textContent = (sp - s.y).toFixed(1);
  }
  function etiquetas() {
    $("o-kp").textContent = (+el.kp.value).toFixed(2); $("o-ki").textContent = (+el.ki.value).toFixed(2);
    $("o-kd").textContent = (+el.kd.value).toFixed(2); $("o-sp").textContent = el.sp.value;
  }

  var pausa = false, ultimo = 0, acc = 0, ultMet = 0;
  function bucle(ts) {
    if (!ultimo) ultimo = ts;
    var dt = Math.min(0.1, (ts - ultimo) / 1000); ultimo = ts;
    if (!pausa) { acc += dt; while (acc >= DT) { paso(); acc -= DT; } }
    dibujar();
    if (ts - ultMet > 150) { metricas(); ultMet = ts; }
    requestAnimationFrame(bucle);
  }

  ["kp", "ki", "kd", "sp"].forEach(function (k) { el[k].addEventListener("input", etiquetas); });
  el.planta.addEventListener("change", reiniciar);
  $("b-reset").addEventListener("click", reiniciar);
  $("b-pert").addEventListener("click", function () { s.pert = !s.pert; this.textContent = s.pert ? "Quitar perturbación" : "Perturbación"; });
  $("b-pausa").addEventListener("click", function () { pausa = !pausa; this.textContent = pausa ? "Seguir" : "Pausa"; });

  etiquetas(); reiniciar();
  requestAnimationFrame(bucle);
})();
