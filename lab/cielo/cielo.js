(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var R = Math.PI / 180, D = 180 / Math.PI;
  var DAT = window.CIELO_DATOS, EST = DAT.estrellas, N = EST.length;
  var cv = $("ci-cv"), g = cv.getContext("2d");
  var LUGARES = [
    ["Arica", -18.48, -70.32], ["Iquique", -20.21, -70.15], ["Antofagasta", -23.65, -70.40], ["San Pedro de Atacama", -22.91, -68.20], ["Copiapó", -27.37, -70.33], ["La Serena", -29.90, -71.25],
    ["Valparaíso", -33.05, -71.62], ["Santiago", -33.45, -70.67], ["Rancagua", -34.17, -70.74], ["Talca", -35.43, -71.66], ["Concepción", -36.83, -73.05], ["Temuco", -38.74, -72.59],
    ["Valdivia", -39.81, -73.25], ["Puerto Montt", -41.47, -72.94], ["Coyhaique", -45.57, -72.07], ["Punta Arenas", -53.16, -70.91], ["Isla de Pascua", -27.15, -109.43]
  ];
  var DIRS = ["N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE", "S", "SSO", "SO", "OSO", "O", "ONO", "NO", "NNO"];
  var dir = function (az) { return DIRS[Math.round(az / 22.5) % 16]; };
  var FAMOSAS = { Cru: 1, Ori: 1, Sco: 1, Cen: 1, CMa: 1, Tau: 1, Gem: 1, Leo: 1, Sgr: 1, Peg: 1, Lyr: 1, Cyg: 1, Aql: 1, Aur: 1, Car: 1, Vir: 1, Cap: 1, Aqr: 1, Eri: 1, Pav: 1, Tuc: 1, Gru: 1, Lib: 1, Oph: 1, Boo: 1, PsA: 1, Phe: 1, Ari: 1, Psc: 1, Cnc: 1 };
  /* ---------- Estado ---------- */
  var st = { lat: -33.45, lon: -70.67, lugar: "Santiago", ms: Date.now(), mag: 4.5, nombres: true, lineas: true, consNombres: window.innerWidth > 560, eclip: true, anillos: true, frente: 180, sel: null, juega: 0 };
  var etqLugar = "Santiago";
  /* ---------- Datos de estrellas y precesión ---------- */
  var ra0 = new Float64Array(N), de0 = new Float64Array(N), mg = new Float32Array(N), nm = new Array(N);
  EST.forEach(function (e, i) { ra0[i] = e[0]; de0[i] = e[1]; mg[i] = e[2]; nm[i] = e[3] && e[3] !== "Toliman" ? e[3] : ""; });
  var raP = new Float64Array(N), sD = new Float64Array(N), cD = new Float64Array(N), Tprec = -99;
  var LIN = []; Object.keys(DAT.lineas).forEach(function (id) { DAT.lineas[id].forEach(function (seg) { LIN.push({ id: id, ra: seg.map(function (p) { return p[0]; }), de: seg.map(function (p) { return p[1]; }) }); }); });
  var ETQ = DAT.etiquetas.map(function (e) { return { id: e[0], n: e[1], ra0: e[2], de0: e[3] }; });
  function precesiona(T) {
    if (Math.abs(T - Tprec) < 2e-5) return; Tprec = T;
    var i, p;
    for (i = 0; i < N; i++) { p = Efem.precesion(ra0[i], de0[i], T); raP[i] = p.ra; var d = p.dec * R; sD[i] = Math.sin(d); cD[i] = Math.cos(d); }
    LIN.forEach(function (l) { l.pr = []; l.pd = []; for (var k = 0; k < l.ra.length; k++) { var q = Efem.precesion(l.ra[k], l.de[k], T); l.pr.push(q.ra); l.pd.push(q.dec); } });
    ETQ.forEach(function (e) { var q = Efem.precesion(e.ra0, e.de0, T); e.ra = q.ra; e.de = q.dec; });
  }
  /* ---------- Proyección ---------- */
  var W = 600, H = 600, cx = 300, cy = 300, RR = 270, LST = 0, sf = 0, cf = 1;
  function hor(ra, sd, cd) {
    var h = (LST - ra) * R, ch = Math.cos(h), sh = Math.sin(h);
    var sa = sf * sd + cf * cd * ch, alt = Math.asin(sa < -1 ? -1 : sa > 1 ? 1 : sa) * D;
    var az = Math.atan2(-cd * sh, sd * cf - cd * sf * ch) * D; if (az < 0) az += 360;
    return [alt, az];
  }
  function proy(alt, az) {
    var rho = (90 - alt) / 90 * RR, a = (az - st.frente + 180) * R;
    return [cx - rho * Math.sin(a), cy - rho * Math.cos(a)];
  }
  /* ---------- Cuerpos ---------- */
  var C = null, Lu = null, Fase = null, sol = null;
  var COL_PLANETA = { mercurio: "#c9b8a8", venus: "#fff3c4", marte: "#ff8a5c", jupiter: "#ffe2b0", saturno: "#f0d88a" };
  function cuerpos() {
    C = Efem.cuerpos(st.ms); Lu = Efem.luna(st.ms); Fase = Efem.faseLuna(Lu, C.sol);
    precesiona(C.T);
    LST = Efem.gmst(st.ms) + st.lon; sf = Math.sin(st.lat * R); cf = Math.cos(st.lat * R);
    var out = {};
    var s = hor(C.sol.ra, Math.sin(C.sol.dec * R), Math.cos(C.sol.dec * R)); out.sol = { alt: s[0], az: s[1] };
    var m = hor(Lu.ra, Math.sin(Lu.dec * R), Math.cos(Lu.dec * R)); out.luna = { alt: Efem.conParalaje(m[0], Lu.par), az: m[1] };
    out.pl = {}; Efem.PLANETAS.forEach(function (id) { var p = C.planetas[id], h = hor(p.ra, Math.sin(p.dec * R), Math.cos(p.dec * R)); out.pl[id] = { alt: h[0], az: h[1] }; });
    return out;
  }
  /* ---------- Dibujo ---------- */
  function mezcla(a, b, t) { return [Math.round(a[0] + (b[0] - a[0]) * t), Math.round(a[1] + (b[1] - a[1]) * t), Math.round(a[2] + (b[2] - a[2]) * t)]; }
  var FONDOS = [[0, [90, 160, 220], [165, 205, 240]], [-6, [44, 74, 133], [217, 136, 90]], [-12, [20, 35, 74], [59, 74, 122]], [-18, [4, 8, 26], [10, 19, 48]]];
  function fondo(sa) {
    var i = 0; if (sa >= 0) return [FONDOS[0][1], FONDOS[0][2]]; if (sa <= -18) return [FONDOS[3][1], FONDOS[3][2]];
    while (sa < FONDOS[i + 1][0]) i++;
    var t = (FONDOS[i][0] - sa) / (FONDOS[i][0] - FONDOS[i + 1][0]);
    return [mezcla(FONDOS[i][1], FONDOS[i + 1][1], t), mezcla(FONDOS[i][2], FONDOS[i + 1][2], t)];
  }
  var rgb = function (c) { return "rgb(" + c[0] + "," + c[1] + "," + c[2] + ")"; };
  function lunaDisco(x, y, r, k, ang) {
    g.save(); g.translate(x, y); g.rotate(ang);
    g.fillStyle = "rgba(60,66,84,.92)"; g.beginPath(); g.arc(0, 0, r, 0, 6.2832); g.fill();
    var rx = Math.abs(1 - 2 * k) * r; g.fillStyle = "#f4f0e0"; g.beginPath(); g.arc(0, 0, r, -Math.PI / 2, Math.PI / 2, false);
    if (k < 0.5) g.ellipse(0, 0, rx, r, 0, Math.PI / 2, -Math.PI / 2, true); else g.ellipse(0, 0, rx, r, 0, Math.PI / 2, 3 * Math.PI / 2, false);
    g.closePath(); g.fill(); g.restore();
    g.strokeStyle = "rgba(255,255,255,.35)"; g.lineWidth = 1; g.beginPath(); g.arc(x, y, r, 0, 6.2832); g.stroke();
  }
  var objs = [], cuer = null;
  function dibuja() {
    var d = window.devicePixelRatio || 1, w = cv.clientWidth; if (!w) return;
    var h = w; if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); }
    g.setTransform(d, 0, 0, d, 0, 0); W = w; H = h; cx = W / 2; cy = H / 2; RR = Math.min(W, H) / 2 - 24;
    cuer = cuerpos();
    var sa = cuer.sol.alt, bg = fondo(sa), noche = Math.max(0, Math.min(1, (-sa - 2) / 10)), fm = Math.max(0, Math.min(1, (-sa - 1) / 12));
    g.clearRect(0, 0, W, H); objs = [];
    g.font = '500 13px "IBM Plex Sans", system-ui, sans-serif'; g.textBaseline = "middle"; g.textAlign = "center";
    var estilo = getComputedStyle(cv), tx = estilo.color;
    /* cardinales (fuera del círculo) */
    [["N", 0], ["E", 90], ["S", 180], ["O", 270]].forEach(function (c) { var p = proy(-6 * 0 - 0 + (-6.5), c[1]); g.fillStyle = tx; g.fillText(c[0], p[0], p[1]); });
    g.save(); g.beginPath(); g.arc(cx, cy, RR, 0, 6.2832); g.clip();
    var gr = g.createRadialGradient(cx, cy, 0, cx, cy, RR); gr.addColorStop(0, rgb(bg[0])); gr.addColorStop(1, rgb(bg[1])); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    /* anillos de altura */
    if (st.anillos) { g.strokeStyle = "rgba(160,180,220," + (0.08 + 0.12 * noche) + ")"; g.lineWidth = 1; [30, 60].forEach(function (a) { g.beginPath(); g.arc(cx, cy, (90 - a) / 90 * RR, 0, 6.2832); g.stroke(); }); [0, 90, 180, 270].forEach(function (a) { var p = proy(0, a), q = proy(90, a); g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); g.stroke(); }); }
    /* eclíptica */
    if (st.eclip) {
      g.strokeStyle = "rgba(255,210,120," + (0.15 + 0.35 * noche) + ")"; g.setLineDash([5, 5]); g.lineWidth = 1; g.beginPath(); var pen = false, eps = (23.4393 - 0.013 * C.T) * R;
      for (var l = 0; l <= 360; l += 2) { var lr = l * R, ra = Math.atan2(Math.sin(lr) * Math.cos(eps), Math.cos(lr)) * D, dd = Math.asin(Math.sin(lr) * Math.sin(eps)), hh = hor(ra < 0 ? ra + 360 : ra, Math.sin(dd), Math.cos(dd)); if (hh[0] > -8) { var p = proy(hh[0], hh[1]); pen ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); pen = true; } else pen = false; }
      g.stroke(); g.setLineDash([]);
    }
    /* constelaciones */
    if (st.lineas && noche > 0.02) {
      g.strokeStyle = "rgba(140,170,230," + (0.45 * noche) + ")"; g.lineWidth = 1; g.beginPath();
      LIN.forEach(function (ln) {
        var pv = null;
        for (var k = 0; k < ln.pr.length; k++) { var dd = ln.pd[k] * R, hh = hor(ln.pr[k], Math.sin(dd), Math.cos(dd)); if (hh[0] > -4) { var p = proy(hh[0], hh[1]); if (pv) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); pv = p; } else pv = null; }
      });
      g.stroke();
    }
    /* estrellas */
    var fa = noche; var visibles = [];
    if (fa > 0.01) {
      g.fillStyle = "#fff";
      for (var i = 0; i < N; i++) {
        var m = mg[i]; if (m > st.mag) break;  /* ordenadas por brillo */
        var hh2 = hor(raP[i], sD[i], cD[i]); if (hh2[0] < -0.5) continue;
        var pp = proy(hh2[0], hh2[1]), ext = Math.min(1, (hh2[0] + 1) / 10), rad = Math.max(0.55, (5.9 - m) * 0.46 + (m < 1 ? 0.8 : 0)), al = Math.min(1, (0.35 + (st.mag - m) * 0.25)) * ext * fa;
        g.globalAlpha = al; g.beginPath(); g.arc(pp[0], pp[1], rad, 0, 6.2832); g.fill();
        if (nm[i] && m < 2.7) objs.push({ x: pp[0], y: pp[1], r: rad, tipo: "estrella", i: i, alt: hh2[0], az: hh2[1], nombre: nm[i], mag: m });
      }
      g.globalAlpha = 1;
    }
    /* nombres de estrellas */
    if (st.nombres && fa > 0.3) { g.font = '400 11.5px "IBM Plex Sans", system-ui, sans-serif'; g.fillStyle = "rgba(235,240,255," + (0.85 * fa) + ")"; g.textAlign = "left"; objs.forEach(function (o) { if (o.tipo === "estrella" && o.mag < (W < 480 ? 1.3 : 2.2) && o.alt > 3) g.fillText(o.nombre, o.x + 6, o.y - 5); }); g.textAlign = "center"; }
    if (st.consNombres && fa > 0.3) {
      g.font = '500 10.5px "IBM Plex Sans", system-ui, sans-serif'; g.fillStyle = "rgba(150,185,255," + (0.8 * fa) + ")";
      ETQ.forEach(function (e) { var dd = e.de * R, hh = hor(e.ra, Math.sin(dd), Math.cos(dd)); if (hh[0] > 6) { var p = proy(hh[0], hh[1]); g.fillText(e.n.toUpperCase(), p[0], p[1]); } });
    }
    /* planetas */
    Efem.PLANETAS.forEach(function (id) {
      var pl = C.planetas[id], pos = cuer.pl[id]; if (pos.alt < -0.5) return;
      var vis = Math.max(noche * 1.2, sa < 0 && pl.mag < -2 ? 0.5 : 0); if (sa > 2 && pl.mag > -3.5) vis = 0; if (vis <= 0.03) return;
      var p = proy(pos.alt, pos.az), rad = Math.max(2.8, 2.6 + (-pl.mag) * 1.1); g.globalAlpha = Math.min(1, vis);
      var gl = g.createRadialGradient(p[0], p[1], 0, p[1] * 0 + p[0], p[1], rad * 3); gl.addColorStop(0, "rgba(255,255,255,.35)"); gl.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gl; g.beginPath(); g.arc(p[0], p[1], rad * 3, 0, 6.2832); g.fill();
      g.fillStyle = COL_PLANETA[id]; g.beginPath(); g.arc(p[0], p[1], rad, 0, 6.2832); g.fill();
      g.font = '500 12.5px "IBM Plex Sans", system-ui, sans-serif'; g.fillStyle = "#ffe9b0"; g.textAlign = "left"; g.fillText(pl.nombre, p[0] + rad + 5, p[1] - rad); g.textAlign = "center"; g.globalAlpha = 1;
      objs.push({ x: p[0], y: p[1], r: rad, tipo: "planeta", id: id, alt: pos.alt, az: pos.az, nombre: pl.nombre, mag: pl.mag });
    });
    /* Sol y Luna */
    var ps = proy(cuer.sol.alt, cuer.sol.az);
    if (cuer.sol.alt > -1) {
      var gs = g.createRadialGradient(ps[0], ps[1], 0, ps[0], ps[1], 46); gs.addColorStop(0, "rgba(255,240,170,.95)"); gs.addColorStop(.25, "rgba(255,220,120,.5)"); gs.addColorStop(1, "rgba(255,200,80,0)"); g.fillStyle = gs; g.beginPath(); g.arc(ps[0], ps[1], 46, 0, 6.2832); g.fill();
      g.fillStyle = "#fff6c8"; g.beginPath(); g.arc(ps[0], ps[1], 9, 0, 6.2832); g.fill();
      objs.push({ x: ps[0], y: ps[1], r: 12, tipo: "sol", alt: cuer.sol.alt, az: cuer.sol.az, nombre: "Sol" });
    }
    if (cuer.luna.alt > -1) {
      var pm = proy(cuer.luna.alt, cuer.luna.az), ang = Math.atan2(ps[1] - pm[1], ps[0] - pm[0]);
      if (cuer.sol.alt < -1) { /* Sol bajo el horizonte: la proyección sigue siendo útil para orientar el brillo */ }
      var rl = 10; var gl2 = g.createRadialGradient(pm[0], pm[1], rl * .8, pm[0], pm[1], rl * 3.2); gl2.addColorStop(0, "rgba(235,235,255," + (0.25 * (0.3 + Fase.k)) + ")"); gl2.addColorStop(1, "rgba(235,235,255,0)"); g.fillStyle = gl2; g.beginPath(); g.arc(pm[0], pm[1], rl * 3.2, 0, 6.2832); g.fill();
      lunaDisco(pm[0], pm[1], rl, Fase.k, ang);
      objs.push({ x: pm[0], y: pm[1], r: 13, tipo: "luna", alt: cuer.luna.alt, az: cuer.luna.az, nombre: "Luna" });
    }
    /* selección */
    if (st.sel) {
      var so = null; objs.forEach(function (o) { if ((o.tipo === "planeta" && st.sel === o.id) || (o.tipo !== "planeta" && o.tipo !== "estrella" && st.sel === o.tipo) || (o.tipo === "estrella" && st.sel === "e" + o.i)) so = o; });
      if (so) { g.strokeStyle = "#ffcf5a"; g.lineWidth = 1.5; g.beginPath(); g.arc(so.x, so.y, Math.max(11, so.r + 7), 0, 6.2832); g.stroke(); }
    }
    g.restore();
    /* horizonte */
    g.strokeStyle = tx; g.globalAlpha = .55; g.lineWidth = 1.5; g.beginPath(); g.arc(cx, cy, RR, 0, 6.2832); g.stroke(); g.globalAlpha = 1;
    cv.setAttribute("aria-label", "Mapa del cielo para " + etqLugar + ", " + fechaTxt(st.ms) + ". " + resumenCorto());
  }
  /* ---------- Texto y panel ---------- */
  var f2 = function (n) { return (n < 10 ? "0" : "") + n; };
  var refDia = 0;
  function hhmm(ms) { if (ms === null || ms === undefined) return "—"; var d = new Date(ms), t = f2(d.getHours()) + ":" + f2(d.getMinutes()); var d0 = new Date(refDia); d0.setHours(0, 0, 0, 0); if (d.getTime() >= d0.getTime() + 86400000) t += " (+1)"; return t; }
  function fechaTxt(ms) { return new Date(ms).toLocaleString("es-CL", { weekday: "short", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" }); }
  function resumenCorto() {
    var v = [], q = cuer; if (!q) return "";
    if (q.sol.alt > -6) return "Es de día o crepúsculo: el Sol está a " + Math.round(q.sol.alt) + " grados de altura.";
    Efem.PLANETAS.forEach(function (id) { if (q.pl[id].alt > 5) v.push(C.planetas[id].nombre + " al " + dir(q.pl[id].az)); });
    if (q.luna.alt > 0) v.push("la Luna al " + dir(q.luna.az));
    return v.length ? "Se ven: " + v.join(", ") + "." : "No hay planetas sobre el horizonte.";
  }
  function inicioDia(ms) { var d = new Date(ms); d.setHours(12, 0, 0, 0); if (new Date(ms).getHours() < 12) d.setDate(d.getDate() - 1); return d.getTime(); }
  var panelCache = { clave: "" };
  function panel() {
    var q = cuer, ini = inicioDia(st.ms), clave = ini + "|" + st.lat + "|" + st.lon;
    refDia = ini;
    if (panelCache.clave !== clave) {
      panelCache = { clave: clave };
      var i0 = ini - 12 * 3600000, H36 = 36;
      panelCache.sol = Efem.salidaPuesta(function (t) { return Efem.cuerpos(t).sol; }, st.lat, st.lon, i0, -0.833, null, H36);
      panelCache.luna = Efem.salidaPuesta(Efem.luna, st.lat, st.lon, i0, 0.125, function (a, p) { return Efem.conParalaje(a, p.par); }, H36);
      panelCache.pl = {};
      Efem.PLANETAS.forEach(function (id) { panelCache.pl[id] = Efem.salidaPuesta(function (t) { return Efem.cuerpos(t).planetas[id]; }, st.lat, st.lon, i0, -0.57, null, H36); });
    }
    var P = panelCache, h = '';
    h += '<h3>En el cielo ahora</h3><p class="hr-notas">' + resumenCorto() + '</p>';
    h += '<dl class="hr-res"><div><dt>Sol</dt><dd>' + (q.sol.alt > 0 ? "sobre el horizonte" : "bajo el horizonte") + '<br><small>sale ' + hhmm(P.sol.sale) + ' · se pone ' + hhmm(P.sol.pone) + '</small></dd></div>';
    h += '<div><dt>Luna</dt><dd>' + Fase.nombre + '<br><small>' + Math.round(Fase.k * 100) + ' % iluminada · sale ' + hhmm(P.luna.sale) + ' · se pone ' + hhmm(P.luna.pone) + '</small></dd></div></dl>';
    h += '<p class="hr-notas" style="margin-bottom:0"><small>Horas de salida y puesta de la noche del ' + new Date(ini).toLocaleDateString("es-CL", { day: "numeric", month: "long" }) + ', hora de tu dispositivo. (+1) es el día siguiente.</small></p><div class="ci-tabla"><table class="ci-t"><caption class="vh">Planetas visibles a simple vista</caption><thead><tr><th scope="col">Planeta</th><th scope="col">Brillo</th><th scope="col">Ahora</th><th scope="col">Sale</th><th scope="col">Se pone</th></tr></thead><tbody>';
    Efem.PLANETAS.forEach(function (id) {
      var pl = C.planetas[id], pos = q.pl[id], est;
      if (pos.alt < 0) est = "bajo el horizonte"; else if (q.sol.alt > -6) est = "luz del día"; else if (pl.elong < 15) est = "muy cerca del Sol"; else est = "visible, " + Math.round(pos.alt) + "° al " + dir(pos.az);
      h += '<tr><th scope="row"><button type="button" class="ci-lnk" data-sel="' + id + '">' + pl.nombre + '</button></th><td>' + pl.mag.toFixed(1).replace(".", ",").replace("-", "−") + '</td><td>' + est + '</td><td>' + hhmm(P.pl[id].sale) + '</td><td>' + hhmm(P.pl[id].pone) + '</td></tr>';
    });
    h += '</tbody></table></div>';
    if (q.sol.alt < -6) {
      var br = [], i; for (i = 0; i < N && mg[i] < 1.6; i++) { var hh = hor(raP[i], sD[i], cD[i]); if (hh[0] > 12 && nm[i]) br.push(nm[i] + " (" + dir(hh[1]) + ")"); }
      var con = []; ETQ.forEach(function (e) { if (FAMOSAS[e.id]) { var dd = e.de * R, hh = hor(e.ra, Math.sin(dd), Math.cos(dd)); if (hh[0] > 20) con.push({ n: e.n, a: hh[0] }); } });
      con.sort(function (a, b) { return b.a - a.a; });
      if (br.length) h += '<p class="hr-notas"><strong>Estrellas brillantes que se ven:</strong> ' + br.join(", ") + '.</p>';
      if (con.length) h += '<p class="hr-notas"><strong>Constelaciones conocidas sobre el horizonte:</strong> ' + con.slice(0, 12).map(function (c) { return c.n; }).join(", ") + '.</p>';
    }
    $("ci-panel").innerHTML = h;
    document.querySelectorAll("[data-sel]").forEach(function (b) { b.addEventListener("click", function () { st.sel = b.dataset.sel; redibuja(); info(); }); });
  }
  function info() {
    var el = $("ci-info"); if (!st.sel) { el.hidden = true; return; }
    var o = null, id = st.sel;
    objs.forEach(function (x) { if ((x.tipo === "planeta" && id === x.id) || (x.tipo === "estrella" && id === "e" + x.i) || (x.tipo === id)) o = x; });
    var alt, az, titulo, det = "";
    if (id === "sol") { alt = cuer.sol.alt; az = cuer.sol.az; titulo = "Sol"; det = "Distancia: " + (C.sol.dist).toLocaleString("es-CL", { maximumFractionDigits: 3 }) + " UA (" + Math.round(C.sol.dist * 149597870.7 / 1e6).toLocaleString("es-CL") + " millones de km)."; }
    else if (id === "luna") { alt = cuer.luna.alt; az = cuer.luna.az; titulo = "Luna · " + Fase.nombre; det = Math.round(Fase.k * 100) + " % iluminada. Distancia: " + Math.round(Lu.dist).toLocaleString("es-CL") + " km."; }
    else if (C.planetas[id]) { var p = C.planetas[id]; alt = cuer.pl[id].alt; az = cuer.pl[id].az; titulo = p.nombre; det = "Brillo aproximado: " + p.mag.toFixed(1).replace(".", ",").replace("-", "−") + ". Distancia a la Tierra: " + p.dist.toLocaleString("es-CL", { maximumFractionDigits: 2 }) + " UA (" + Math.round(p.dist * 149597870.7 / 1e6).toLocaleString("es-CL") + " millones de km). Elongación del Sol: " + Math.round(p.elong) + "°. " + Math.round(p.fase * 100) + " % iluminado."; }
    else if (id.charAt(0) === "e") { var i = +id.slice(1), hh = hor(raP[i], sD[i], cD[i]); alt = hh[0]; az = hh[1]; titulo = nm[i] || "Estrella"; det = "Brillo (magnitud): " + mg[i].toFixed(2).replace(".", ",").replace("-", "−") + "."; }
    el.hidden = false;
    el.innerHTML = '<strong>' + titulo + '</strong> · altura ' + Math.round(alt) + '° · dirección ' + dir(az) + ' (' + Math.round(az) + '°)' + (alt < 0 ? ' · <em>bajo el horizonte</em>' : '') + '<br><span>' + det + '</span>';
  }
  /* ---------- Entrada ---------- */
  var sucio = true;
  function redibuja() { sucio = true; }
  function loop() { if (st.juega) { st.ms += st.juega * 16.7; sucio = true; if (++cuentaPanel % 30 === 0) pendientePanel = true; setFecha(); } if (sucio) { sucio = false; dibuja(); if (pendientePanel) { pendientePanel = false; panel(); info(); } } requestAnimationFrame(loop); }
  var cuentaPanel = 0, pendientePanel = true;
  function aFechaLocal(ms) { var d = new Date(ms); return d.getFullYear() + "-" + f2(d.getMonth() + 1) + "-" + f2(d.getDate()) + "T" + f2(d.getHours()) + ":" + f2(d.getMinutes()); }
  var inFecha = $("ci-fecha");
  function setFecha() { inFecha.value = aFechaLocal(st.ms); }
  function cambiaTiempo(ms) { st.ms = ms; setFecha(); pendientePanel = true; redibuja(); }
  inFecha.addEventListener("change", function () { var t = new Date(inFecha.value).getTime(); if (!isNaN(t)) cambiaTiempo(t); });
  document.querySelectorAll("[data-dt]").forEach(function (b) { b.addEventListener("click", function () { pausa(); cambiaTiempo(st.ms + (+b.dataset.dt) * 60000); }); });
  $("ci-ahora").addEventListener("click", function () { pausa(); cambiaTiempo(Date.now()); });
  $("ci-noche").addEventListener("click", function () { pausa(); var d = new Date(); d.setHours(22, 0, 0, 0); if (new Date(st.ms).getHours() >= 22 || new Date(st.ms).getHours() < 6) d = new Date(st.ms), d.setHours(22, 0, 0, 0); cambiaTiempo(d.getTime()); });
  var play = $("ci-play"), vel = $("ci-vel");
  function pausa() { st.juega = 0; play.textContent = "Reproducir"; play.setAttribute("aria-pressed", "false"); }
  play.addEventListener("click", function () { if (st.juega) { pausa(); return; } st.juega = +vel.value; play.textContent = "Pausa"; play.setAttribute("aria-pressed", "true"); });
  vel.addEventListener("change", function () { if (st.juega) st.juega = +vel.value; });
  var selL = $("ci-lugar"), otro = $("ci-otro"), inLat = $("ci-lat"), inLon = $("ci-lon");
  LUGARES.forEach(function (l, i) { var o = document.createElement("option"); o.value = i; o.textContent = l[0]; if (l[0] === "Santiago") o.selected = true; selL.appendChild(o); });
  [["gps", "Mi ubicación (GPS)"], ["otro", "Otras coordenadas…"]].forEach(function (x) { var o = document.createElement("option"); o.value = x[0]; o.textContent = x[1]; selL.appendChild(o); });
  function lugar(lat, lon, nombre) { st.lat = lat; st.lon = lon; etqLugar = nombre; panelCache.clave = ""; pendientePanel = true; redibuja(); }
  selL.addEventListener("change", function () {
    otro.hidden = selL.value !== "otro";
    if (selL.value === "gps") { if (!navigator.geolocation) { $("ci-msg").textContent = "Tu navegador no permite obtener la ubicación."; return; } $("ci-msg").textContent = "Buscando tu ubicación…"; navigator.geolocation.getCurrentPosition(function (p) { $("ci-msg").textContent = "Ubicación: " + p.coords.latitude.toFixed(2) + ", " + p.coords.longitude.toFixed(2) + " (no sale de tu dispositivo)."; lugar(p.coords.latitude, p.coords.longitude, "tu ubicación"); }, function () { $("ci-msg").textContent = "No pude obtener tu ubicación (permiso denegado). Elige una ciudad o escribe las coordenadas."; }, { timeout: 10000, maximumAge: 600000 }); }
    else if (selL.value === "otro") { $("ci-msg").textContent = ""; aplicaOtro(); }
    else { var l = LUGARES[+selL.value]; $("ci-msg").textContent = ""; lugar(l[1], l[2], l[0]); }
  });
  function aplicaOtro() { var la = parseFloat(inLat.value.replace(",", ".")), lo = parseFloat(inLon.value.replace(",", ".")); if (la >= -90 && la <= 90 && lo >= -180 && lo <= 180) { $("ci-msg").textContent = ""; lugar(la, lo, "lat " + la + ", lon " + lo); } else $("ci-msg").textContent = "Latitud entre −90 y 90 (sur negativo) y longitud entre −180 y 180 (oeste negativo)."; }
  inLat.addEventListener("input", aplicaOtro); inLon.addEventListener("input", aplicaOtro);
  [["ci-mag", "mag", Number], ["ci-frente", "frente", Number]].forEach(function (x) { $(x[0]).addEventListener("change", function () { st[x[1]] = x[2]($(x[0]).value); redibuja(); }); });
  [["ci-nombres", "nombres"], ["ci-lineas", "lineas"], ["ci-cons", "consNombres"], ["ci-eclip", "eclip"], ["ci-anillos", "anillos"]].forEach(function (x) { var e = $(x[0]); e.checked = st[x[1]]; e.addEventListener("change", function () { st[x[1]] = e.checked; redibuja(); }); });
  function toca(e) {
    var r = cv.getBoundingClientRect(), x = (e.clientX - r.left) * (W / r.width), y = (e.clientY - r.top) * (H / r.height), mejor = null, md = 1e9;
    objs.forEach(function (o) { var d = Math.hypot(o.x - x, o.y - y), lim = Math.max(16, o.r + 9); if (d < lim && d < md) { md = d; mejor = o; } });
    st.sel = mejor ? (mejor.tipo === "planeta" ? mejor.id : mejor.tipo === "estrella" ? "e" + mejor.i : mejor.tipo) : null;
    redibuja(); setTimeout(info, 0);
  }
  cv.addEventListener("pointerup", toca);
  window.addEventListener("resize", redibuja);
  if (window.matchMedia) { var mq = matchMedia("(prefers-color-scheme: dark)"); if (mq.addEventListener) mq.addEventListener("change", redibuja); }
  /* Si es de día, partir con la noche de hoy a las 22:00 */
  (function () { var t = Date.now(), c = Efem.cuerpos(t), h = Efem.horizontal(c.sol.ra, c.sol.dec, st.lat, st.lon, t); if (h.alt > -6) { var d = new Date(); d.setHours(22, 0, 0, 0); st.ms = d.getTime(); } })();
  setFecha(); requestAnimationFrame(loop);
  window.__ci = { st: st, dibuja: function () { sucio = false; dibuja(); panel(); info(); }, setMs: cambiaTiempo, lugar: lugar, objs: function () { return objs; }, cuer: function () { return cuer; }, C: function () { return C; } };
})();
