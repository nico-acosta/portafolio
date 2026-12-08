(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var cv = $("juego"), ctx = cv.getContext("2d");
  var W = cv.width, H = cv.height, CX = W / 2, CY = H / 2, DT = 1 / 60;
  var CLAVE = "lab-torre-v1";

  // ---------- Guardado (solo mejoras permanentes) ----------
  var save = { cristales: 0, mejor: 0, perm: { dano: 0, oro: 0, vida: 0 } };
  try { var g = JSON.parse(localStorage.getItem(CLAVE)); if (g && g.perm) save = g; } catch (e) {}
  function guardar() { try { localStorage.setItem(CLAVE, JSON.stringify(save)); } catch (e) {} }

  // ---------- Definición de mejoras ----------
  var DEF = [
    { id: "dano",  nombre: "Daño",          base: 15, mult: 1.55, val: function (n) { return (20 * Math.pow(1.22, n)) * (1 + .1 * save.perm.dano); }, fmt: function (v) { return fmt(v); } },
    { id: "vel",   nombre: "Cadencia",      base: 20, mult: 1.6,  val: function (n) { return Math.min(12, 1.5 * Math.pow(1.12, n)); }, fmt: function (v) { return v.toFixed(1) + "/s"; } },
    { id: "alc",   nombre: "Alcance",       base: 30, mult: 1.7,  val: function (n) { return Math.min(420, 200 + 12 * n); }, fmt: function (v) { return Math.round(v); } },
    { id: "vida",  nombre: "Vida máxima",   base: 25, mult: 1.55, val: function (n) { return (100 + 30 * n) * (1 + .1 * save.perm.vida); }, fmt: function (v) { return fmt(v); } },
    { id: "reg",   nombre: "Regeneración",  base: 40, mult: 1.7,  val: function (n) { return 0.8 * n; }, fmt: function (v) { return v.toFixed(1) + "/s"; } },
    { id: "oro",   nombre: "Oro por baja",  base: 60, mult: 1.9,  val: function (n) { return (1 + .15 * n) * (1 + .1 * save.perm.oro); }, fmt: function (v) { return "x" + v.toFixed(2); } }
  ];
  var PERM = [
    { id: "dano", nombre: "Núcleo de daño", desc: "+10 % de daño por nivel" },
    { id: "vida", nombre: "Núcleo de blindaje", desc: "+10 % de vida por nivel" },
    { id: "oro",  nombre: "Núcleo de oro", desc: "+10 % de oro por nivel" }
  ];
  function costoPerm(n) { return Math.round(3 * Math.pow(1.8, n)); }

  function fmt(n) {
    if (n < 1000) return n < 10 ? n.toFixed(1).replace(/\.0$/, "") : String(Math.floor(n));
    var u = ["k", "M", "B", "T", "Qa"], i = -1;
    while (n >= 1000 && i < u.length - 1) { n /= 1000; i++; }
    return n.toFixed(n < 10 ? 2 : 1) + u[i];
  }

  // ---------- Estado de la partida ----------
  var s, pausa = false, vel = 1, acc = 0, ultimo = 0;
  function nueva() {
    s = { t: 0, oro: 25, oleada: 1, tOleada: 0, spawn: 0, nivel: {}, hp: 0, enem: [], bal: [], part: [], tex: [], muerto: false, ang: 0, cd: 0 };
    DEF.forEach(function (d) { s.nivel[d.id] = 0; });
    s.hp = stat("vida");
    $("fin").hidden = true;
    renderMejoras();
  }
  function stat(id) { for (var i = 0; i < DEF.length; i++) if (DEF[i].id === id) return DEF[i].val(s ? s.nivel[id] : 0); }
  function costo(d) { return Math.round(d.base * Math.pow(d.mult, s.nivel[d.id])); }

  // ---------- Enemigos ----------
  var TIPOS = {
    basico: { color: "#ff2e88", r: 11, hp: 1,   vel: 42, oro: 2,  dano: .8,  lados: 4 },
    rapido: { color: "#ffe14d", r: 9,  hp: .5,  vel: 85, oro: 2.5, dano: .6, lados: 3 },
    tanque: { color: "#b36bff", r: 16, hp: 4.5, vel: 26, oro: 6, dano: 2.5, lados: 6 },
    jefe:   { color: "#ff7b2e", r: 30, hp: 40,  vel: 18, oro: 40, dano: 12, lados: 8 }
  };
  function escala(o) { return Math.pow(1.13, o - 1); }
  function crear(tipo) {
    var T = TIPOS[tipo], a = Math.random() * Math.PI * 2, d = Math.hypot(W, H) / 2 + 30;
    var o = s.oleada, hp = 20 * T.hp * escala(o);
    s.enem.push({ tipo: tipo, x: CX + Math.cos(a) * d, y: CY + Math.sin(a) * d * (H / W) * 1.0, hp: hp, hpMax: hp, r: T.r, v: T.vel * (1 + .01 * o), oro: T.oro * Math.pow(1.1, o - 1), dano: 5 * T.dano * Math.pow(1.09, o - 1), rot: Math.random() * 6 });
  }
  function elegir() {
    var o = s.oleada, r = Math.random();
    if (o >= 6 && r < .15) return "tanque";
    if (o >= 3 && r < .4) return "rapido";
    return "basico";
  }

  // ---------- Simulación ----------
  function texto(x, y, t, c) { s.tex.push({ x: x, y: y, t: t, c: c, vida: .8 }); }
  function chispas(x, y, c, n) {
    for (var i = 0; i < n; i++) { var a = Math.random() * 6.28, v = 40 + Math.random() * 110; s.part.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vida: .5 + Math.random() * .3, c: c }); }
  }
  function paso() {
    s.t += DT; s.tOleada += DT;
    if (s.tOleada >= 18) {
      s.tOleada = 0; s.oleada++;
      if (s.oleada % 10 === 0) crear("jefe");
    }
    s.spawn -= DT;
    if (s.spawn <= 0) { crear(elegir()); s.spawn = Math.max(.22, 1.6 * Math.pow(.965, s.oleada - 1)); }
    s.hp = Math.min(stat("vida"), s.hp + stat("reg") * DT);

    // disparo
    var alc = stat("alc"), obj = null, mejor = 1e9;
    s.enem.forEach(function (e) { var d = Math.hypot(e.x - CX, e.y - CY) - e.r; if (d <= alc && d < mejor) { mejor = d; obj = e; } });
    s.cd -= DT;
    if (obj) {
      s.ang = Math.atan2(obj.y - CY, obj.x - CX);
      if (s.cd <= 0) { s.cd = 1 / stat("vel"); s.bal.push({ x: CX, y: CY, obj: obj, d: stat("dano") }); }
    }
    // balas
    s.bal.forEach(function (b) {
      if (b.obj.hp <= 0) { b.muerta = true; return; }
      var dx = b.obj.x - b.x, dy = b.obj.y - b.y, d = Math.hypot(dx, dy), v = 700 * DT;
      if (d <= v + b.obj.r) { b.obj.hp -= b.d; b.muerta = true; chispas(b.x, b.y, "#00f0ff", 3); }
      else { b.x += dx / d * v; b.y += dy / d * v; b.ox = b.x - dx / d * 14; b.oy = b.y - dy / d * 14; }
    });
    s.bal = s.bal.filter(function (b) { return !b.muerta; });
    // enemigos
    s.enem.forEach(function (e) {
      var dx = CX - e.x, dy = CY - e.y, d = Math.hypot(dx, dy);
      e.rot += DT * 2;
      if (d <= 34 + e.r) { s.hp -= e.dano; e.hp = -1; e.choque = true; chispas(e.x, e.y, TIPOS[e.tipo].color, 10); texto(CX, CY - 50, "-" + fmt(e.dano), "#ff4d4d"); return; }
      e.x += dx / d * e.v * DT; e.y += dy / d * e.v * DT;
    });
    s.enem = s.enem.filter(function (e) {
      if (e.hp > 0) return true;
      if (!e.choque) {
        var g = e.oro * stat("oro"); s.oro += g;
        chispas(e.x, e.y, TIPOS[e.tipo].color, 14); texto(e.x, e.y - 8, "+" + fmt(g), "#ffe14d");
      }
      return false;
    });
    s.part.forEach(function (p) { p.x += p.vx * DT; p.y += p.vy * DT; p.vida -= DT; });
    s.part = s.part.filter(function (p) { return p.vida > 0; });
    s.tex.forEach(function (x) { x.y -= 24 * DT; x.vida -= DT; });
    s.tex = s.tex.filter(function (x) { return x.vida > 0; });
    if (s.hp <= 0 && !s.muerto) terminar();
  }
  function terminar() {
    s.muerto = true;
    var cr = Math.floor(Math.pow(s.oleada, 1.3));
    save.cristales += cr; if (s.oleada > save.mejor) save.mejor = s.oleada; guardar();
    $("fin-txt").textContent = "Llegaste a la oleada " + s.oleada + " y ganaste " + cr + " cristales.";
    $("fin").hidden = false; renderMejoras();
  }

  // ---------- Dibujo ----------
  function poligono(x, y, r, n, rot) {
    ctx.beginPath();
    for (var i = 0; i < n; i++) { var a = rot + i / n * 6.2832; (i ? ctx.lineTo : ctx.moveTo).call(ctx, x + Math.cos(a) * r, y + Math.sin(a) * r); }
    ctx.closePath();
  }
  function neon(color, ancho, glow) { ctx.strokeStyle = color; ctx.lineWidth = ancho; ctx.shadowColor = color; ctx.shadowBlur = glow; }
  function dibujar() {
    ctx.shadowBlur = 0; ctx.fillStyle = "#05060f"; ctx.fillRect(0, 0, W, H);
    // rejilla
    ctx.strokeStyle = "rgba(60,90,200,.12)"; ctx.lineWidth = 1; ctx.beginPath();
    for (var x = 0; x <= W; x += 40) { ctx.moveTo(x, 0); ctx.lineTo(x, H); }
    for (var y = 0; y <= H; y += 40) { ctx.moveTo(0, y); ctx.lineTo(W, y); }
    ctx.stroke();
    // alcance
    var alc = stat("alc"); ctx.setLineDash([6, 8]); neon("rgba(0,240,255,.35)", 1.5, 0);
    ctx.beginPath(); ctx.arc(CX, CY, alc, 0, 6.2832); ctx.stroke(); ctx.setLineDash([]);
    // enemigos
    s.enem.forEach(function (e) {
      var T = TIPOS[e.tipo]; neon(T.color, 2.5, 14); poligono(e.x, e.y, e.r, T.lados, e.rot); ctx.stroke();
      if (e.hp < e.hpMax) { ctx.shadowBlur = 0; ctx.fillStyle = "rgba(255,255,255,.7)"; ctx.fillRect(e.x - e.r, e.y - e.r - 8, 2 * e.r * e.hp / e.hpMax, 3); }
    });
    // balas
    neon("#00f0ff", 3, 12);
    s.bal.forEach(function (b) { if (b.ox === undefined) return; ctx.beginPath(); ctx.moveTo(b.ox, b.oy); ctx.lineTo(b.x, b.y); ctx.stroke(); });
    // torre
    var pulso = 1 + Math.sin(s.t * 3) * .04;
    neon("#00f0ff", 3, 22); ctx.beginPath(); ctx.arc(CX, CY, 30 * pulso, 0, 6.2832); ctx.stroke();
    neon("#7df9ff", 2.5, 14); poligono(CX, CY, 20, 6, s.t * .6); ctx.stroke();
    neon("#ffffff", 4, 14); ctx.beginPath(); ctx.moveTo(CX + Math.cos(s.ang) * 20, CY + Math.sin(s.ang) * 20); ctx.lineTo(CX + Math.cos(s.ang) * 38, CY + Math.sin(s.ang) * 38); ctx.stroke();
    // partículas
    s.part.forEach(function (p) { ctx.globalAlpha = Math.max(0, p.vida * 2); ctx.fillStyle = p.c; ctx.shadowColor = p.c; ctx.shadowBlur = 8; ctx.fillRect(p.x - 1.5, p.y - 1.5, 3, 3); });
    ctx.globalAlpha = 1;
    // textos
    ctx.shadowBlur = 0; ctx.font = "bold 16px 'IBM Plex Sans','Segoe UI',sans-serif"; ctx.textAlign = "center";
    s.tex.forEach(function (x) { ctx.globalAlpha = Math.min(1, x.vida * 2); ctx.fillStyle = x.c; ctx.fillText(x.t, x.x, x.y); });
    ctx.globalAlpha = 1;
    // HUD
    ctx.textAlign = "left"; ctx.font = "600 20px 'IBM Plex Sans','Segoe UI',sans-serif";
    ctx.fillStyle = "#ffe14d"; ctx.shadowColor = "#ffe14d"; ctx.shadowBlur = 8; ctx.fillText("Oro " + fmt(s.oro), 18, 32);
    ctx.fillStyle = "#00f0ff"; ctx.shadowColor = "#00f0ff"; ctx.textAlign = "right"; ctx.fillText("Oleada " + s.oleada, W - 18, 32);
    // barra de vida
    var vm = stat("vida"), f = Math.max(0, s.hp / vm), bw = 220;
    ctx.shadowBlur = 0; ctx.strokeStyle = "rgba(255,255,255,.25)"; ctx.lineWidth = 1; ctx.strokeRect(CX - bw / 2, H - 34, bw, 12);
    var col = f > .5 ? "#39ff88" : f > .25 ? "#ffe14d" : "#ff2e4d"; ctx.fillStyle = col; ctx.shadowColor = col; ctx.shadowBlur = 10; ctx.fillRect(CX - bw / 2, H - 34, bw * f, 12);
    ctx.shadowBlur = 0; ctx.fillStyle = "#cfe8ff"; ctx.textAlign = "center"; ctx.font = "13px 'IBM Plex Sans','Segoe UI',sans-serif";
    ctx.fillText(fmt(Math.max(0, s.hp)) + " / " + fmt(vm), CX, H - 40);
  }

  // ---------- Interfaz ----------
  var btnM = {}, btnP = {};
  function armar(cont, lista, mapa, click) {
    lista.forEach(function (d) {
      var b = document.createElement("button"); b.type = "button";
      b.innerHTML = '<strong></strong><span></span><b></b>';
      b.addEventListener("click", function () { click(d); });
      cont.appendChild(b); mapa[d.id] = b;
    });
  }
  armar($("mejoras"), DEF, btnM, function (d) {
    if (s.muerto) return; var c = costo(d);
    if (s.oro >= c) { s.oro -= c; s.nivel[d.id]++; if (d.id === "vida") s.hp += 30; renderMejoras(); }
  });
  armar($("perm"), PERM, btnP, function (d) {
    var n = save.perm[d.id], c = costoPerm(n);
    if (save.cristales >= c) { save.cristales -= c; save.perm[d.id]++; guardar(); renderMejoras(); }
  });
  function renderMejoras() {
    DEF.forEach(function (d) {
      var b = btnM[d.id], n = s.nivel[d.id];
      b.children[0].textContent = d.nombre + " (nv " + n + ")";
      b.children[1].textContent = d.fmt(d.val(n)) + " → " + d.fmt(d.val(n + 1));
      b.children[2].textContent = fmt(costo(d)); b.disabled = s.muerto || s.oro < costo(d);
    });
    PERM.forEach(function (d) {
      var b = btnP[d.id], n = save.perm[d.id], c = costoPerm(n);
      b.children[0].textContent = d.nombre + " (nv " + n + ")";
      b.children[1].textContent = d.desc; b.children[2].textContent = c; b.disabled = save.cristales < c;
    });
    $("cristales").textContent = save.cristales; $("mejor").textContent = save.mejor;
  }
  $("b-otra").addEventListener("click", nueva);
  $("b-pausa").addEventListener("click", function () { pausa = !pausa; this.textContent = pausa ? "Seguir" : "Pausa"; });
  $("b-vel").addEventListener("click", function () { vel = vel === 1 ? 2 : vel === 2 ? 3 : 1; this.textContent = "Velocidad x" + vel; });

  var ultUI = 0;
  function bucle(ts) {
    if (!ultimo) ultimo = ts;
    acc += Math.min(.1, (ts - ultimo) / 1000) * vel; ultimo = ts;
    if (!pausa && !s.muerto) { while (acc >= DT) { paso(); acc -= DT; } } else acc = 0;
    dibujar();
    if (ts - ultUI > 200) { renderMejoras(); ultUI = ts; }
    requestAnimationFrame(bucle);
  }
  nueva(); requestAnimationFrame(bucle);
  window.__torre = { get s() { return s; }, paso: paso, save: save, render: renderMejoras };   // para pruebas
})();
