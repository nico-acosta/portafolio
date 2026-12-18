(function () {
  "use strict";
  var KEY_E = "sudoku_estado_v1", KEY_M = "sudoku_mejores_v1";
  var NIVELES = { facil: { n: "Fácil", dados: 42 }, medio: { n: "Medio", dados: 35 }, dificil: { n: "Difícil", dados: 30 }, experto: { n: "Experto", dados: 25 } };
  var $ = function (id) { return document.getElementById(id); };
  var tab = $("tablero"), cel = [], E = null, sel = -1, notasModo = false, timer = null, msgT = null;

  /* ---------- generador y solucionador ---------- */
  var FILA = [], COL = [], CAJA = [], PARES = [];
  for (var i = 0; i < 81; i++) { FILA[i] = Math.floor(i / 9); COL[i] = i % 9; CAJA[i] = Math.floor(FILA[i] / 3) * 3 + Math.floor(COL[i] / 3); }
  for (i = 0; i < 81; i++) { PARES[i] = []; for (var j = 0; j < 81; j++) if (j !== i && (FILA[j] === FILA[i] || COL[j] === COL[i] || CAJA[j] === CAJA[i])) PARES[i].push(j); }
  function barajar(a) { for (var k = a.length - 1; k > 0; k--) { var r = Math.floor(Math.random() * (k + 1)), t = a[k]; a[k] = a[r]; a[r] = t; } return a; }
  function bits(m) { var n = 0; while (m) { m &= m - 1; n++; } return n; }
  /* cuenta soluciones (hasta lim); si aleatorio, guarda la primera en 'out' con orden de valores al azar */
  function resolver(g, lim, aleatorio, out) {
    var f = new Array(9).fill(0), c = new Array(9).fill(0), b = new Array(9).fill(0), v = g.slice(), n = 0, k;
    for (k = 0; k < 81; k++) if (v[k]) { var bit = 1 << v[k]; if ((f[FILA[k]] & bit) || (c[COL[k]] & bit) || (b[CAJA[k]] & bit)) return 0; f[FILA[k]] |= bit; c[COL[k]] |= bit; b[CAJA[k]] |= bit; }
    function rec() {
      var mejor = -1, mm = 0, bc = 10, k2, m;
      for (k2 = 0; k2 < 81; k2++) if (!v[k2]) { m = 0x3FE & ~(f[FILA[k2]] | c[COL[k2]] | b[CAJA[k2]]); var q = bits(m); if (q < bc) { bc = q; mejor = k2; mm = m; if (q <= 1) break; } }
      if (mejor < 0) { n++; if (out && n === 1) for (var z = 0; z < 81; z++) out[z] = v[z]; return n >= lim; }
      if (bc === 0) return false;
      var ds = []; for (var d = 1; d <= 9; d++) if (mm & (1 << d)) ds.push(d);
      if (aleatorio) barajar(ds);
      for (var t = 0; t < ds.length; t++) {
        var dd = ds[t], bi = 1 << dd; v[mejor] = dd; f[FILA[mejor]] |= bi; c[COL[mejor]] |= bi; b[CAJA[mejor]] |= bi;
        if (rec()) return true;
        v[mejor] = 0; f[FILA[mejor]] &= ~bi; c[COL[mejor]] &= ~bi; b[CAJA[mejor]] &= ~bi;
      }
      return false;
    }
    rec(); return n;
  }
  function generar(nivel) {
    var sol = new Array(81).fill(0); resolver(sol, 1, true, sol);
    var p = sol.slice(), orden = barajar(Array.apply(null, { length: 81 }).map(function (_, k) { return k; })), quedan = 81, meta = NIVELES[nivel].dados;
    for (var t = 0; t < 81 && quedan > meta; t++) {
      var k = orden[t], guardado = p[k]; p[k] = 0;
      if (resolver(p, 2, false, null) !== 1) p[k] = guardado; else quedan--;
    }
    return { puz: p, sol: sol };
  }

  /* ---------- estado ---------- */
  function nuevo(nivel) {
    var g = generar(nivel);
    E = { nivel: nivel, puz: g.puz, sol: g.sol, val: g.puz.slice(), notas: new Array(81).fill(0), pistaV: new Array(81).fill(0), pila: [], errores: 0, pistas: 0, t: 0, fin: false };
    sel = -1; guardar(); render(); arranca(); mensaje("");
  }
  function guardar() { try { localStorage.setItem(KEY_E, JSON.stringify(E)); } catch (e) {} }
  function cargar() { try { var s = JSON.parse(localStorage.getItem(KEY_E)); if (s && s.puz && s.puz.length === 81 && s.val.length === 81 && s.sol.length === 81 && NIVELES[s.nivel]) return s; } catch (e) {} return null; }
  function mejores() { try { return JSON.parse(localStorage.getItem(KEY_M)) || {}; } catch (e) { return {}; } }
  function fmt(s) { var m = Math.floor(s / 60), r = s % 60; return m + ":" + (r < 10 ? "0" : "") + r; }
  function arranca() { clearInterval(timer); if (E.fin) return; timer = setInterval(function () { if (!document.hidden && !E.fin) { E.t++; $("tiempo").textContent = fmt(E.t); if (E.t % 5 === 0) guardar(); } }, 1000); }
  function mensaje(s, gana) { var m = $("msg"); m.textContent = s; m.className = "su-msg" + (gana ? " gana" : ""); clearTimeout(msgT); if (s && !gana) msgT = setTimeout(function () { if (!E.fin) m.textContent = ""; }, 3500); }

  /* ---------- dibujo ---------- */
  function construir() {
    for (var k = 0; k < 81; k++) {
      var b = document.createElement("button"); b.type = "button"; b.className = "su-c"; b.setAttribute("role", "gridcell"); b.dataset.k = k;
      b.addEventListener("click", (function (kk) { return function () { elegir(kk); }; })(k)); tab.appendChild(b); cel.push(b);
    }
    var tc = $("teclado"); for (var d = 1; d <= 9; d++) { var t = document.createElement("button"); t.type = "button"; t.dataset.d = d; t.innerHTML = d + "<small></small>"; t.addEventListener("click", (function (dd) { return function () { poner(dd); }; })(d)); tc.appendChild(t); }
  }
  function conflicto(k) { var v = E.val[k]; if (!v) return false; return E.val[k] !== E.sol[k]; }
  function render() {
    var sv = sel >= 0 ? E.val[sel] : 0, cuenta = new Array(10).fill(0), k, d;
    for (k = 0; k < 81; k++) {
      var c = cel[k], v = E.val[k], cls = "su-c";
      if (E.puz[k]) cls += " dado";
      if (sel >= 0) { if (k === sel) cls += " sel"; else if (sv && v === sv) cls += " igual"; else if (FILA[k] === FILA[sel] || COL[k] === COL[sel] || CAJA[k] === CAJA[sel]) cls += " par"; }
      if (!E.puz[k] && v && $("marcar").checked && conflicto(k)) cls += " mal";
      if (E.pistaV[k]) cls += " pista-v";
      c.className = cls; if (v) cuenta[v]++;
      var html = ""; if (v) html = v; else if (E.notas[k]) { html = '<span class="su-notas">'; for (d = 1; d <= 9; d++) html += "<i>" + (E.notas[k] & (1 << d) ? d : "") + "</i>"; html += "</span>"; }
      if (c._h !== html) { c.innerHTML = html; c._h = html; }
      c.setAttribute("aria-label", "Fila " + (FILA[k] + 1) + ", columna " + (COL[k] + 1) + ": " + (v ? v : "vacía"));
    }
    var bt = $("teclado").children; for (d = 1; d <= 9; d++) { bt[d - 1].disabled = cuenta[d] >= 9 || E.fin; bt[d - 1].lastChild.textContent = 9 - cuenta[d] > 0 ? 9 - cuenta[d] : ""; }
    $("tiempo").textContent = fmt(E.t); $("errores").textContent = E.errores; $("pistas").textContent = E.pistas;
    $("b-notas").classList.toggle("activo", notasModo); $("b-notas").textContent = "Notas: " + (notasModo ? "sí" : "no");
    $("b-undo").disabled = !E.pila.length || E.fin; $("b-borrar").disabled = E.fin; $("b-pista").disabled = E.fin;
    $("nivel").value = E.nivel; listaMejores();
  }
  function listaMejores() { var m = mejores(), h = ""; Object.keys(NIVELES).forEach(function (n) { h += "<span>" + NIVELES[n].n + "</span><b>" + (m[n] ? fmt(m[n]) : "—") + "</b>"; }); $("mejores").innerHTML = h; }

  /* ---------- acciones ---------- */
  function elegir(k) { sel = k; render(); }
  var G = null;
  function ini() { G = []; }
  function empuja(k) { G.push([k, E.val[k], E.notas[k], E.pistaV[k]]); }
  function cierra() { if (G && G.length) { E.pila.push(G); if (E.pila.length > 300) E.pila.shift(); } G = null; }
  function poner(d) {
    if (E.fin || sel < 0) { if (sel < 0) mensaje("Primero elige una casilla."); return; }
    if (E.puz[sel] || E.pistaV[sel]) { mensaje("Esa casilla ya está fija."); return; }
    ini();
    if (notasModo) { if (E.val[sel]) { G = null; return; } empuja(sel); E.notas[sel] ^= (1 << d); }
    else {
      if (E.val[sel] === d) { G = null; return; }
      empuja(sel); E.val[sel] = d; E.notas[sel] = 0;
      PARES[sel].forEach(function (p) { if (E.notas[p] & (1 << d)) { empuja(p); E.notas[p] &= ~(1 << d); } });
      if (d !== E.sol[sel]) { E.errores++; if (!$("marcar").checked) mensaje("Anotado."); else mensaje("Ese número no va ahí."); }
    }
    cierra(); guardar(); render(); revisaFin();
  }
  function borrar() {
    if (E.fin || sel < 0 || E.puz[sel] || E.pistaV[sel]) return;
    if (!E.val[sel] && !E.notas[sel]) return;
    ini(); empuja(sel); E.val[sel] = 0; E.notas[sel] = 0; cierra(); guardar(); render();
  }
  function deshacer() {
    if (E.fin || !E.pila.length) return;
    var g = E.pila.pop(); for (var q = g.length - 1; q >= 0; q--) { var u = g[q]; E.val[u[0]] = u[1]; E.notas[u[0]] = u[2]; E.pistaV[u[0]] = u[3]; }
    sel = g[0][0]; guardar(); render();
  }
  function candidatos(k) { var m = 0x3FE; PARES[k].forEach(function (p) { if (E.val[p]) m &= ~(1 << E.val[p]); }); return m; }
  function pista() {
    if (E.fin) return; var k = -1;
    if (sel >= 0 && !E.val[sel]) k = sel; else if (sel >= 0 && conflicto(sel) && !E.puz[sel]) k = sel;
    if (k < 0) { var mn = 10; for (var i = 0; i < 81; i++) if (!E.val[i] || conflicto(i)) { var q = bits(candidatos(i)); if (q < mn) { mn = q; k = i; } } }
    if (k < 0) return;
    ini(); empuja(k); E.val[k] = E.sol[k]; E.notas[k] = 0; E.pistaV[k] = 1; E.pistas++; sel = k;
    PARES[k].forEach(function (p) { if (E.notas[p] & (1 << E.sol[k])) { empuja(p); E.notas[p] &= ~(1 << E.sol[k]); } }); cierra();
    mensaje("Pista: la casilla fila " + (FILA[k] + 1) + ", columna " + (COL[k] + 1) + " es un " + E.sol[k] + "."); guardar(); render(); revisaFin();
  }
  function revisaFin() {
    for (var k = 0; k < 81; k++) if (E.val[k] !== E.sol[k]) return;
    E.fin = true; clearInterval(timer); sel = -1;
    var m = mejores(), rec = false; if (!E.pistas && (!m[E.nivel] || E.t < m[E.nivel])) { m[E.nivel] = E.t; rec = true; try { localStorage.setItem(KEY_M, JSON.stringify(m)); } catch (e) {} }
    mensaje("¡Resuelto en " + fmt(E.t) + "! " + E.errores + " error" + (E.errores === 1 ? "" : "es") + ", " + E.pistas + " pista" + (E.pistas === 1 ? "" : "s") + "." + (rec ? " Nuevo mejor tiempo." : (E.pistas ? " (Con pistas no cuenta como récord.)" : "")), true);
    guardar(); render();
  }

  /* ---------- teclado ---------- */
  document.addEventListener("keydown", function (e) {
    if (e.target && /^(SELECT|INPUT|TEXTAREA)$/.test(e.target.tagName)) return;
    if (e.ctrlKey || e.metaKey || e.altKey) { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") { e.preventDefault(); deshacer(); } return; }
    var k = e.key;
    if (/^[1-9]$/.test(k)) { e.preventDefault(); poner(+k); }
    else if (k === "Backspace" || k === "Delete" || k === "0") { e.preventDefault(); borrar(); }
    else if (k.indexOf("Arrow") === 0) { e.preventDefault(); var s = sel < 0 ? 40 : sel, f = FILA[s], c = COL[s]; if (k === "ArrowUp") f = (f + 8) % 9; if (k === "ArrowDown") f = (f + 1) % 9; if (k === "ArrowLeft") c = (c + 8) % 9; if (k === "ArrowRight") c = (c + 1) % 9; elegir(f * 9 + c); cel[f * 9 + c].focus(); }
    else if (k === "n" || k === "N") { notasModo = !notasModo; render(); }
    else if (k === "h" || k === "H") pista();
  });

  /* ---------- inicio ---------- */
  construir();
  $("b-nuevo").addEventListener("click", function () { nuevo($("nivel").value); });
  $("b-undo").addEventListener("click", deshacer); $("b-borrar").addEventListener("click", borrar); $("b-pista").addEventListener("click", pista);
  $("b-notas").addEventListener("click", function () { notasModo = !notasModo; render(); });
  $("marcar").addEventListener("change", render);
  document.addEventListener("visibilitychange", function () { if (E) guardar(); });
  window.addEventListener("pagehide", function () { if (E) guardar(); });
  E = cargar(); if (E) { render(); arranca(); if (E.fin) mensaje("Partida terminada. Pulsa «Nueva partida» para jugar otra.", true); } else nuevo("medio");
  window.Sudoku = { get E() { return E; }, generar: generar, resolver: resolver, nuevo: nuevo, poner: poner, elegir: elegir, pista: pista, deshacer: deshacer, borrar: borrar };
})();
