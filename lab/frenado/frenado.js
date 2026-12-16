(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var F = Frenado;
  var cv = $("fr-cv"), g = cv.getContext("2d"), cg = $("fr-grafico"), gg = cg.getContext("2d");
  var inV = $("fr-v"), selT = $("fr-tr"), selS = $("fr-sup"), inP = $("fr-pend"), inD = $("fr-d"), res = $("fr-res"), msg = $("fr-msg"), btn = $("fr-play");
  var TR = [["Atento y preparado", 0.8], ["Normal", 1.5], ["Cansado o distraído", 2.0], ["Mirando el celular", 2.5]];
  TR.forEach(function (t, i) { var o = document.createElement("option"); o.value = t[1]; o.textContent = t[0] + " (" + String(t[1]).replace(".", ",") + " s)"; if (i === 1) o.selected = true; selT.appendChild(o); });
  Object.keys(F.SUPERFICIES).forEach(function (k) { var o = document.createElement("option"); o.value = k; o.textContent = F.SUPERFICIES[k].n; selS.appendChild(o); });
  var fm = function (x, d) { return x.toLocaleString("es-CL", { minimumFractionDigits: d || 0, maximumFractionDigits: d === undefined ? 1 : d }); };
  var st = { t: 0, anim: 0, last: 0, f: null };
  function datos() { return { v: +inV.value, tr: +selT.value, mu: F.SUPERFICIES[selS.value].mu, pend: +inP.value, d: +inD.value }; }
  function recalcula() {
    var p = datos(), f = F.frenado(p.v, p.tr, p.mu, p.pend), imp = F.impacto(p.v, p.tr, p.mu, p.pend, p.d);
    st.f = f; $("fr-v-o").textContent = p.v; $("fr-pend-o").textContent = p.pend > 0 ? "+" + p.pend : p.pend; $("fr-d-o").textContent = p.d;
    var autos = f.total / 4.5;
    var h = '<dl class="hr-res"><div><dt>Distancia de reacción</dt><dd>' + fm(f.dReac) + ' <small>m</small></dd></div><div><dt>Distancia de frenado</dt><dd>' + fm(f.dFren) + ' <small>m</small></dd></div><div><dt>Total para detenerse</dt><dd>' + fm(f.total) + ' <small>m</small><br><small>≈ ' + fm(autos, 0) + ' autos en fila</small></dd></div><div><dt>Tiempo total</dt><dd>' + fm(f.tTotal, 1) + ' <small>s</small></dd></div></dl>';
    var t;
    if (imp === 0) t = "Con el obstáculo a " + p.d + " m, <strong>alcanzas a detenerte</strong> con " + fm(p.d - f.total, 1) + " m de sobra.";
    else if (imp >= p.v - 0.05) t = "Con el obstáculo a " + p.d + " m, <strong>ni alcanzas a empezar a frenar</strong>: lo golpeas a " + fm(imp, 0) + " km/h.";
    else t = "Con el obstáculo a " + p.d + " m, <strong>lo golpeas a " + fm(imp, 0) + " km/h</strong> (la energía del choque es " + fm(Math.pow(imp / p.v, 2) * 100, 0) + " % de la que tendrías sin frenar).";
    res.innerHTML = h + '<p class="fr-sal ' + (imp === 0 ? "ok" : "mal") + '">' + t + '</p>';
    msg.textContent = f.a < 0.3 ? "En bajada con poco roce casi no se frena: la desaceleración es muy baja." : "";
    cv.setAttribute("aria-label", "Auto a " + p.v + " kilómetros por hora. Se detiene en " + fm(f.total) + " metros. " + t.replace(/<[^>]+>/g, ""));
    if (!st.anim) st.t = 0; dibuja(); grafico();
  }
  function dimensiona(c, ctx, hRel) {
    var d = window.devicePixelRatio || 1, w = c.clientWidth, h = c.clientHeight;
    if (c.width !== Math.round(w * d) || c.height !== Math.round(h * d)) { c.width = Math.round(w * d); c.height = Math.round(h * d); }
    ctx.setTransform(d, 0, 0, d, 0, 0); return [w, h];
  }
  var css = function (v, def) { return (getComputedStyle(document.documentElement).getPropertyValue(v).trim() || def); };
  function dibuja() {
    var wh = dimensiona(cv, g), W = wh[0], H = wh[1], p = datos(), f = st.f;
    var tx = getComputedStyle(cv).color, suave = css("--suave", "#667"), linea = css("--linea", "#ccd");
    g.clearRect(0, 0, W, H);
    var maxM = Math.max(f.total, p.d) * 1.08 + 6, sc0 = (W - 38) / (maxM + 4.5), m = { l: 20 + Math.max(4.5 * sc0, 18), r: 18 }, sc = (W - m.l - m.r) / maxM, X = function (x) { return m.l + x * sc; };
    var roadY = H * 0.30, roadH = H * 0.30;
    g.fillStyle = "rgba(100,110,125,.28)"; g.fillRect(0, roadY, W, roadH);
    g.strokeStyle = "rgba(255,255,255,.55)"; g.setLineDash([14, 12]); g.lineWidth = 2; g.beginPath(); g.moveTo(0, roadY + roadH / 2); g.lineTo(W, roadY + roadH / 2); g.stroke(); g.setLineDash([]);
    /* tramos */
    var by = roadY + roadH + 16, bh = 18;
    g.fillStyle = "#e6892c"; g.fillRect(X(0), by, Math.max(1, f.dReac * sc), bh);
    g.fillStyle = "#d9453b"; g.fillRect(X(f.dReac), by, Math.max(1, f.dFren * sc), bh);
    g.font = '500 12px "IBM Plex Sans", system-ui, sans-serif'; g.textBaseline = "middle"; g.textAlign = "left";
    g.fillStyle = tx; g.fillText("reacción " + fm(f.dReac) + " m", X(0) + 2, by + bh + 12);
    g.textAlign = "right"; g.fillText("frenado " + fm(f.dFren) + " m", X(f.total), by + bh + 28);
    /* escala de metros */
    g.strokeStyle = linea; g.fillStyle = suave; g.textAlign = "center"; g.lineWidth = 1;
    var paso = maxM > 150 ? 50 : maxM > 70 ? 20 : 10;
    for (var k = 0; k <= maxM; k += paso) { g.beginPath(); g.moveTo(X(k) + .5, roadY + roadH + 2); g.lineTo(X(k) + .5, roadY + roadH + 8); g.stroke(); g.fillText(k + " m", X(k), roadY + roadH + 10 + 0); }
    /* obstáculo */
    var ox = X(p.d); g.fillStyle = "#2f7de0"; g.beginPath(); g.arc(ox, roadY + roadH * 0.5, 8, 0, 6.2832); g.fill(); g.fillRect(ox - 2, roadY + roadH * 0.5 + 6, 4, 16);
    g.strokeStyle = "#2f7de0"; g.lineWidth = 2; g.beginPath(); g.moveTo(ox, roadY - 10); g.lineTo(ox, roadY + roadH + 6); g.stroke();
    g.fillStyle = "#2f7de0"; g.textAlign = "center"; g.fillText("obstáculo", ox, roadY - 18);
    /* auto */
    var e = F.estado(f, st.t); if (F.impacto(p.v, p.tr, p.mu, p.pend, p.d) > 0 && e.x > p.d) e.x = p.d; var largo = 4.5 * sc, ancho = Math.min(roadH * 0.7, 2 * sc + 14), cx = X(e.x) - largo, cy = roadY + roadH * 0.5 - ancho / 2;
    var choque = e.x >= p.d && e.fase !== undefined && st.t > 0 && chocado();
    g.fillStyle = e.fase === "fren" || e.fase === "fin" ? "#d9453b" : "#3a4a63"; g.beginPath(); if (g.roundRect) g.roundRect(cx, cy, Math.max(largo, 18), ancho, 5); else g.rect(cx, cy, Math.max(largo, 18), ancho); g.fill();
    g.fillStyle = "rgba(255,255,255,.7)"; g.fillRect(cx + Math.max(largo, 18) * 0.62, cy + 3, Math.max(largo, 18) * 0.22, ancho - 6);
    if (st.t > 0) { g.fillStyle = tx; g.textAlign = "left"; g.fillText(fm(e.v * 3.6, 0) + " km/h", Math.max(4, cx), cy - 8); }
    if (chocado()) { g.fillStyle = "#ffcf5a"; g.beginPath(); g.arc(ox, roadY + roadH * 0.5, 15, 0, 6.2832); g.fill(); g.fillStyle = "#14181f"; g.textAlign = "center"; g.fillText("¡impacto!", ox, roadY + roadH + 40); }
  }
  function chocado() { var p = datos(); return st.t > 0 && F.estado(st.f, st.t).x >= p.d - 0.001 && F.impacto(p.v, p.tr, p.mu, p.pend, p.d) > 0; }
  /* gráfico distancia vs velocidad */
  function grafico() {
    var wh = dimensiona(cg, gg), W = wh[0], H = wh[1], p = datos(), tx = getComputedStyle(cg).color, suave = css("--suave", "#667"), linea = css("--linea", "#ccd");
    var m = { l: 44, r: 12, t: 12, b: 30 }, pw = W - m.l - m.r, ph = H - m.t - m.b, vmax = 140, ymax = 0, keys = Object.keys(F.SUPERFICIES);
    keys.forEach(function (k) { ymax = Math.max(ymax, F.frenado(vmax, p.tr, F.SUPERFICIES[k].mu, p.pend).total); });
    ymax = Math.min(ymax, 700); ymax = Math.ceil(ymax / 50) * 50;
    var X = function (v) { return m.l + v / vmax * pw; }, Y = function (d) { return m.t + ph - Math.min(1, d / ymax) * ph; };
    gg.clearRect(0, 0, W, H); gg.font = '12px "IBM Plex Sans", system-ui, sans-serif'; gg.textBaseline = "middle";
    gg.strokeStyle = linea; gg.fillStyle = suave; gg.lineWidth = 1;
    for (var i = 0; i <= 4; i++) { var d = ymax * i / 4, y = Math.round(Y(d)) + .5; gg.beginPath(); gg.moveTo(m.l, y); gg.lineTo(W - m.r, y); gg.stroke(); gg.textAlign = "right"; gg.fillText(Math.round(d) + " m", m.l - 6, y); }
    for (var v = 0; v <= vmax; v += 20) { gg.textAlign = "center"; gg.fillText(v, X(v), H - m.b + 14); }
    gg.fillText("km/h", W - m.r - 12, H - 6);
    var col = { seco: "#3a9d5d", mojado: "#2f7de0", ripio: "#a58a3c", nieve: "#6b86a6", hielo: "#8a5ad0" };
    keys.forEach(function (k) {
      gg.strokeStyle = col[k]; gg.lineWidth = k === selS.value ? 3.2 : 1.6; gg.globalAlpha = k === selS.value ? 1 : 0.7; gg.beginPath();
      for (var v = 0; v <= vmax; v += 2) { var d = F.frenado(v, p.tr, F.SUPERFICIES[k].mu, p.pend).total, x = X(v), y = Y(d); v ? gg.lineTo(x, y) : gg.moveTo(x, y); }
      gg.stroke(); gg.globalAlpha = 1;
    });
    var f = st.f; gg.fillStyle = tx; gg.beginPath(); gg.arc(X(p.v), Y(f.total), 5, 0, 6.2832); gg.fill();
    gg.textAlign = p.v > 100 ? "right" : "left"; gg.fillText(Math.round(f.total) + " m", X(p.v) + (p.v > 100 ? -9 : 9), Y(f.total) - 10);
    var leg = $("fr-leyenda"); if (!leg.innerHTML) leg.innerHTML = keys.map(function (k) { return '<span><i style="background:' + col[k] + '"></i>' + F.SUPERFICIES[k].n + '</span>'; }).join("");
  }
  function cuadro(ts) {
    if (!st.anim) return; if (!st.last) st.last = ts; var dt = Math.min(0.05, (ts - st.last) / 1000) * (+$("fr-vel").value); st.last = ts; st.t += dt;
    dibuja();
    if (st.t > st.f.tTotal + 0.8) { st.anim = 0; btn.textContent = "Reproducir"; btn.setAttribute("aria-pressed", "false"); return; }
    requestAnimationFrame(cuadro);
  }
  btn.addEventListener("click", function () {
    if (st.anim) { st.anim = 0; btn.textContent = "Reproducir"; btn.setAttribute("aria-pressed", "false"); return; }
    st.t = 0.0001; st.last = 0; st.anim = 1; btn.textContent = "Detener"; btn.setAttribute("aria-pressed", "true"); requestAnimationFrame(cuadro);
  });
  [inV, selT, selS, inP, inD].forEach(function (e) { e.addEventListener("input", function () { st.anim = 0; btn.textContent = "Reproducir"; btn.setAttribute("aria-pressed", "false"); st.t = 0; recalcula(); }); });
  window.addEventListener("resize", function () { dibuja(); grafico(); });
  if (window.matchMedia) { var mq = matchMedia("(prefers-color-scheme: dark)"); if (mq.addEventListener) mq.addEventListener("change", function () { dibuja(); grafico(); }); }
  recalcula();
  window.__fr = { recalcula: recalcula, set: function (t) { st.anim = 0; st.t = t; dibuja(); } };
})();
