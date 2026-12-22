/* Taller de Éter: pestañas y herramientas de prueba. Maneja el juego real (../eter/) dentro de un marco, sin copiar su código. */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var cuerpo = $("tl-cuerpo"), frame = $("tl-frame"), W = null, E = null, T = null, D = null, Mo = null;
  var estado = { tab: "musica", listo: false, cola: [], montada: null, ult: 0, pausa: false };
  var ANIMS = [["tajo", "Tajo (cuerpo a cuerpo)"], ["disparo", "Disparo"], ["disparo2", "Disparo doble (arma de doble cañón)"], ["vampiro", "Disparo Vampiro"], ["transmuta", "Transmutar"], ["apunta", "Disparo apuntado (mira láser)"], ["rafaga", "Ráfaga (metralleta)"], ["rayo", "Rayo"], ["magia", "Hechizo"], ["explosion", "Granada o explosión"], ["cura", "Curar"], ["sanar", "Sanar (cura larga)"], ["flash", "Flashbang"], ["senuelo", "Señuelo (colocar)"], ["torreta", "Torreta Nv. 1 (desplegar)"], ["torreta2", "Torreta Nv. 2 (3 disparos débiles)"], ["torreta3", "Torreta Nv. 3 (ametralladora)"], ["torreta4", "Torreta Nv. 4 (cañón)"], ["torreta5", "Torreta Nv. 5 (cañón grande, 2 disparos)"], ["torreta6", "Torreta Nv. 6 (artillería steampunk)"], ["escudo", "Defender"], ["recarga", "Recargar"], ["huir", "Huir"], ["golpe", "Recibir un golpe"], ["muerte", "Caer vencido"], ["victoria", "Pose de victoria"]];
  var FONDOS = [["bosque", "Bosque"], ["mina", "Mina"], ["playa", "Playa"], ["cloaca", "Cloacas"], ["castillo", "Castillo"], ["jefe", "Sala del jefe"]];
  var FONDO_JEFE = { rey_rata: "cloaca", capitan_duque: "castillo", garra: "bosque", recolector: "mina", ardan: "jefe", varek: "jefe", moraga: "playa", sifon: "mina" };
  var HEROES = ["maren", "ysolde", "kael"];
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  function opts(sel, lista, cur) { sel.innerHTML = lista.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (o[0] === cur ? " selected" : "") + ">" + esc(o[1]) + "</option>"; }).join(""); }

  /* ---------- pestañas ---------- */
  var PANEL_ESCENA = { anim: 1, hab: 1, comb: 1 };
  function pestana(t, sinHash) {
    estado.tab = t; cuerpo.dataset.activa = t;
    Array.prototype.forEach.call(document.querySelectorAll(".tl-tabs button"), function (b) { b.setAttribute("aria-selected", b.dataset.tab === t ? "true" : "false"); });
    Array.prototype.forEach.call(document.querySelectorAll(".tl-panel"), function (p) { p.hidden = p.dataset.panel !== t; });
    $("tl-escena").hidden = !PANEL_ESCENA[t];
    if (!sinHash) { try { history.replaceState(null, "", "#" + t); } catch (e) {} }
    if (t === "musica") { window.dispatchEvent(new Event("resize")); return; }
    conJuego(function () { entra(t); });
  }
  Array.prototype.forEach.call(document.querySelectorAll(".tl-tabs button"), function (b) { b.addEventListener("click", function () { pestana(b.dataset.tab); }); });

  /* ---------- carga del juego ---------- */
  function conJuego(cb) {
    if (estado.listo) { cb(); return; }
    estado.cola.push(cb);
    if (frame.getAttribute("src")) return;
    frame.addEventListener("load", function () {
      var n = 0, t = setInterval(function () {
        W = frame.contentWindow; if (W && W.EterTest && W.Eter && W.Eter.Datos) {
          clearInterval(t); E = W.Eter; T = W.EterTest; D = E.Datos; Mo = E.Motor; T.nueva(); T.mons(false); if (T.ui) T.ui.length = 0;
          try { E.Audio.mute(!$("tl-sonido").checked); } catch (e) {} estado.listo = true; iniciaDatos(); var c = estado.cola; estado.cola = []; c.forEach(function (f) { f(); });
        } else if (++n > 100) { clearInterval(t); $("an-info").textContent = "No se pudo cargar el juego."; }
      }, 100);
    });
    frame.src = "../eter/index.html?test&taller";
  }

  /* ---------- escena de pruebas ---------- */
  var heroesSel = ["maren", "ysolde"], enemSel = ["bandido", "lobo", "", ""];
  function iniciaDatos() {
    $("tl-heroes").innerHTML = HEROES.map(function (h) { return '<label class="tl-chk"><input type="checkbox" data-h="' + h + '"' + (heroesSel.indexOf(h) >= 0 ? " checked" : "") + "> " + esc(D.PERSONAJES[h].nombre) + "</label>"; }).join("");
    $("mp-grupo").innerHTML = HEROES.map(function (h) { return '<label class="tl-chk"><input type="checkbox" data-g="' + h + '"' + (h === "maren" ? " checked" : "") + "> " + esc(D.PERSONAJES[h].nombre) + "</label>"; }).join("");
    var le = [["", "— ninguno —"]].concat(Object.keys(D.ENEMIGOS).map(function (k) { return [k, D.ENEMIGOS[k].nombre + (D.ENEMIGOS[k].jefe ? " (jefe)" : "")]; }));
    $("tl-enem").innerHTML = [0, 1, 2, 3].map(function (i) { return '<select data-e="' + i + '" aria-label="Enemigo ' + (i + 1) + '"></select>'; }).join(" ");
    Array.prototype.forEach.call($("tl-enem").querySelectorAll("select"), function (s, i) { opts(s, le, enemSel[i]); });
    opts($("tl-fondo"), FONDOS, "bosque");
    opts($("tl-arma"), Object.keys(D.EQ).filter(function (k) { return D.EQ[k].slot === "arma" && D.EQ[k].clase === "pistola"; }).map(function (k) { return [k, D.EQ[k].nombre]; }), "pistola_chispa");
    opts($("an-accion"), ANIMS, "tajo");
    /* presets de jefes */
    var pr = $("cb-presets"); pr.innerHTML = "";
    Object.keys(D.ENEMIGOS).filter(function (k) { return D.ENEMIGOS[k].jefe; }).forEach(function (k) {
      var b = document.createElement("button"); b.type = "button"; b.textContent = D.ENEMIGOS[k].nombre; b.addEventListener("click", function () { preset(k); }); pr.appendChild(b);
    });
    /* mapas y guion */
    var M = E.Mapas.M; opts($("mp-mapa"), Object.keys(M).sort().map(function (k) { return [k, (M[k].nombre || k) + " (" + k + ")"]; }), "brasa");
    opts($("mp-script"), Object.keys(E.Guion).sort().map(function (k) { return [k, k]; }), "");
    var src = JSON.stringify(E.Guion), fl = {}, m, re = /"t":"set","f":"([^"]+)"/g; while ((m = re.exec(src))) fl[m[1]] = 1;
    $("mp-flags").innerHTML = Object.keys(fl).sort().map(function (k) { return '<option value="' + esc(k) + '">'; }).join("");
    montar(false); renderChips();
  }
  function leeEscena() {
    heroesSel = Array.prototype.filter.call($("tl-heroes").querySelectorAll("input"), function (i) { return i.checked; }).map(function (i) { return i.dataset.h; });
    enemSel = Array.prototype.map.call($("tl-enem").querySelectorAll("select"), function (s) { return s.value; });
  }
  function montar(real) {
    leeEscena(); var en = enemSel.filter(Boolean);
    if (!heroesSel.length || !en.length) { $("an-info").textContent = "Elige al menos un héroe y un enemigo."; return null; }
    var jefe = $("cb-jefe").checked || en.some(function (k) { return D.ENEMIGOS[k].jefe; });
    var r = T.lab.montar(heroesSel, en, { nivel: +$("tl-nivel").value || 8, arma: $("tl-arma").value, fondo: $("tl-fondo").value, real: !!real, jefe: real && jefe, unoPV: real && $("cb-uno").checked, cheats: { inmortal: $("cb-inmortal").checked } });
    estado.montada = r; refrescaActores(); aplicaEscala(); return r;
  }
  function nombreDe(id) { var f = T.lab.figura(id); return f ? f.nombre : id; }
  function refrescaActores() {
    var r = estado.montada; if (!r) return; var todos = r.a.concat(r.e), lista = todos.map(function (id) { return [id, (r.a.indexOf(id) >= 0 ? "Héroe: " : "Enemigo: ") + nombreDe(id)]; });
    var ca = $("an-actor").value, ch = $("hb-actor").value; opts($("an-actor"), lista, ca || r.a[0]); opts($("hb-actor"), lista, ch || r.a[0]); actualizaObj(); actualizaHab();
  }
  function opuestos(actor) { var r = estado.montada; return r.a.indexOf(actor) >= 0 ? r.e : r.a; }
  function actualizaObj() {
    var r = estado.montada; if (!r) return; var a = $("an-actor").value, an = $("an-accion").value, aliado = an === "cura" || an === "escudo" || an === "recarga";
    var ids = an === "cura" ? (r.a.indexOf(a) >= 0 ? r.a : r.e) : opuestos(a); var propios = ["escudo", "recarga", "huir", "golpe", "muerte", "victoria"].indexOf(an) >= 0;
    opts($("an-obj"), propios ? [["", "(sobre sí mismo)"]] : ids.map(function (id) { return [id, nombreDe(id)]; }), propios ? "" : ids[0]); $("an-obj").disabled = propios;
  }
  $("an-actor").addEventListener("change", actualizaObj); $("an-accion").addEventListener("change", actualizaObj);
  $("tl-montar").addEventListener("click", function () { montar(false); });
  $("tl-restaurar").addEventListener("click", function () { if (T.lab.activo()) T.lab.restaurar(); });
  ["tl-nivel", "tl-fondo", "tl-arma"].forEach(function (id) { $(id).addEventListener("change", function () { if (estado.tab !== "comb") montar(false); }); });
  $("tl-heroes").addEventListener("change", function () { if (estado.tab !== "comb") montar(false); });
  $("tl-enem").addEventListener("change", function () { if (estado.tab !== "comb") montar(false); });

  /* ---------- velocidad, pausa, paso, sonido ---------- */
  function aplicaEscala() { if (T) T.lab.escala(estado.pausa ? 0 : $("tl-vel").value / 100); }
  $("tl-vel").addEventListener("input", function () { $("tl-vel-v").textContent = this.value + " %"; aplicaEscala(); });
  $("tl-pausa").addEventListener("click", function () { estado.pausa = !estado.pausa; this.setAttribute("aria-pressed", estado.pausa); this.textContent = estado.pausa ? "Reanudar" : "Pausa"; aplicaEscala(); });
  $("tl-paso").addEventListener("click", function () { if (!T) return; if (!estado.pausa) $("tl-pausa").click(); T.lab.paso(1 / 30); });
  $("tl-sonido").addEventListener("change", function () { if (!E) return; try { if (this.checked && E.Audio.init) E.Audio.init(); E.Audio.mute(!this.checked); } catch (e) {} });
  $("tl-reiniciar").addEventListener("click", function () { estado.listo = false; estado.montada = null; frame.removeAttribute("src"); conJuego(function () { entra(estado.tab); }); });

  /* ---------- animaciones ---------- */
  function reproduce() {
    if (!estado.montada || !T.lab.activo()) montar(false); var a = $("an-actor").value, an = $("an-accion").value, o = $("an-obj").value || null; estado.ult = Date.now();
    if (!T.lab.figura(a)) { montar(false); a = $("an-actor").value; }
    if (an === "golpe") T.lab.golpe(a); else if (an === "muerte") T.lab.muerte(a);
    else if (an === "victoria") { T.lab.victoria(true); setTimeout(function () { if (T.lab.activo()) T.lab.victoria(false); }, 2600 / Math.max(.1, $("tl-vel").value / 100)); }
    else T.lab.accion(a, an, o);
    $("an-info").textContent = nombreDe(a) + ": " + (ANIMS.filter(function (x) { return x[0] === an; })[0] || [0, an])[1];
  }
  $("an-play").addEventListener("click", reproduce);
  setInterval(function () {
    if (!estado.listo || estado.tab !== "anim" || !$("an-bucle").checked || estado.pausa || !T.lab.activo()) return;
    var s = T.lab.estado(), an = $("an-accion").value; if (s.ocupado) { estado.ocupado = Date.now(); return; }
    var espera = an === "victoria" ? 3200 : 700; if (Date.now() - (estado.ocupado || estado.ult) < espera / Math.max(.2, $("tl-vel").value / 100)) return;
    if (an === "muerte" || an === "victoria") T.lab.restaurar(); reproduce(); estado.ocupado = Date.now();
  }, 200);

  /* ---------- habilidades ---------- */
  var DEST = { e: "un enemigo", E: "todos los enemigos", a: "un aliado", A: "todo el grupo", s: "sí mismo" };
  function habsDe(id) {
    var r = estado.montada, own = []; if (!r) return { own: [], otras: [] };
    if (r.a.indexOf(id) >= 0) { var pj = T.S.party.filter(function (p) { return p.id === id; })[0]; own = pj ? Mo.habilidades(pj) : []; }
    else { var q = T.C && T.C.st.e.filter(function (c) { return c.id === id; })[0], d = q && q.d; if (d) { var v = {}; (d.patron || (d.acc || []).map(function (x) { return x[0]; })).forEach(function (h) { if (h && !v[h]) { v[h] = 1; own.push(h); } }); } }
    return { own: own, otras: Object.keys(D.HAB).filter(function (k) { return own.indexOf(k) < 0; }) };
  }
  function actualizaHab() {
    var a = $("hb-actor").value, h = habsDe(a), sel = $("hb-hab"), cur = sel.value, mk = function (k) { return '<option value="' + k + '">' + esc(D.HAB[k].nombre) + "</option>"; };
    sel.innerHTML = (h.own.length ? '<optgroup label="Del personaje">' + h.own.map(mk).join("") + "</optgroup>" : "") + '<optgroup label="Todas las demás">' + h.otras.map(mk).join("") + "</optgroup>";
    if (cur && D.HAB[cur] && Array.prototype.some.call(sel.options, function (o) { return o.value === cur; })) sel.value = cur; fichaHab();
  }
  function fichaHab() {
    var k = $("hb-hab").value, h = D.HAB[k], r = estado.montada; if (!h || !r) { $("hb-ficha").innerHTML = ""; return; }
    var a = $("hb-actor").value, ally = r.a.indexOf(a) >= 0, simple = h.obj === "e" || h.obj === "a";
    var ids = h.obj === "a" ? (ally ? r.a : r.e) : (ally ? r.e : r.a); opts($("hb-obj"), simple ? ids.map(function (id) { return [id, nombreDe(id)]; }) : [["", "(" + (DEST[h.obj] || "automático") + ")"]], ids[0]); $("hb-obj").disabled = !simple;
    var filas = [["Nombre", h.nombre], ["Descripción", h.desc], ["Tipo", h.tipo], ["Poder", h.p], ["Costo", [h.ep ? h.ep + " PE" : "", h.balas ? h.balas + " bala(s)" : ""].filter(Boolean).join(" + ") || "—"], ["Objetivo", DEST[h.obj] || h.obj], ["Elemento", h.elem], ["Estado", h.est ? h.est[0] + " (" + Math.round(h.est[1] * 100) + " %)" : ""], ["Animación", h.anim], ["Id", k]];
    $("hb-ficha").className = "tl-ficha"; $("hb-ficha").innerHTML = "<dl>" + filas.filter(function (f) { return f[1] !== undefined && f[1] !== ""; }).map(function (f) { return "<dt>" + f[0] + "</dt><dd>" + esc(f[1]) + "</dd>"; }).join("") + "</dl>";
  }
  $("hb-actor").addEventListener("change", actualizaHab); $("hb-hab").addEventListener("change", fichaHab);
  function lineas(ev) {
    var L = [], tot = 0;
    ev.forEach(function (e) {
      if (e.t === "acc") L.push(esc(e.s)); else if (e.t === "txt") L.push(esc(e.s));
      else if (e.t === "dmg") { tot += e.n; L.push(esc(nombreDe(e.id)) + ": −" + e.n + " PV" + (e.crit ? " (crítico)" : "") + (e.deb ? " (punto débil)" : "") + (e.dot ? " (por estado)" : "") + " → quedan " + e.hp); }
      else if (e.t === "cura") L.push(esc(nombreDe(e.id)) + ": +" + e.n + " PV" + (e.revive ? " (revive)" : ""));
      else if (e.t === "estado") L.push(esc(nombreDe(e.id)) + ": " + (e.off ? "termina " : "recibe ") + esc(e.e));
      else if (e.t === "fallo") L.push(esc(nombreDe(e.id)) + ": la acción falla");
      else if (e.t === "ep") L.push(esc(nombreDe(e.id)) + ": " + (e.n > 0 ? "+" : "") + e.n + " PE");
      else if (e.t === "muere") L.push(esc(nombreDe(e.id)) + " cae");
      else if (e.t === "invoca") L.push(esc(e.s));
    });
    if (tot) L.push("<b>Daño total: " + tot + "</b>"); return L;
  }
  $("hb-usar").addEventListener("click", function () {
    if (!estado.montada || !T.lab.activo()) montar(false); var a = $("hb-actor").value, k = $("hb-hab").value, o = $("hb-obj").value || null, ev;
    try { ev = T.lab.habilidad(a, k, o, $("hb-inf").checked); } catch (e) { $("hb-reg").innerHTML = "<li>No se pudo ejecutar: " + esc(e.message) + "</li>"; return; }
    var L = lineas(ev); $("hb-reg").innerHTML = (L.length ? L : ["Sin efecto visible."]).map(function (x) { return "<li>" + x + "</li>"; }).join("");
  });

  /* ---------- combate a medida ---------- */
  function preset(k) {
    heroesSel = ["maren", "kael", "ysolde"]; enemSel = [k, "", "", ""];
    Array.prototype.forEach.call($("tl-heroes").querySelectorAll("input"), function (i) { i.checked = heroesSel.indexOf(i.dataset.h) >= 0; });
    Array.prototype.forEach.call($("tl-enem").querySelectorAll("select"), function (s, i) { s.value = enemSel[i]; });
    $("tl-nivel").value = 10; $("tl-fondo").value = FONDO_JEFE[k] || "jefe"; $("cb-jefe").checked = true; iniciaCombate();
  }
  function iniciaCombate() { if (T.lab.activo()) T.lab.parar(); montar(true); try { frame.focus(); frame.contentWindow.focus(); } catch (e) {} }
  $("cb-ir").addEventListener("click", iniciaCombate);
  $("cb-salir").addEventListener("click", function () { T.lab.parar(); });

  /* ---------- bestiario y objetos ---------- */
  var SUB = "enem";
  var COL = {
    enem: [["Nombre", function (k, d) { return esc(d.nombre) + (d.jefe ? '<span class="tl-jefe">jefe</span>' : ""); }], ["PV", "hp"], ["ATQ", "atk"], ["DEF", "def"], ["MAG", "mag"], ["VEL", "spd"], ["XP", "xp"], ["Oro", "oro"], ["Débil", function (k, d) { return esc((d.deb || []).join(", ")); }], ["Resiste", function (k, d) { return esc((d.res || []).join(", ")); }],
      ["Habilidades", function (k, d) { var l = d.patron || (d.acc || []).map(function (x) { return x[0]; }); return esc(l.filter(function (x, i) { return x && l.indexOf(x) === i; }).map(function (h) { return D.HAB[h] ? D.HAB[h].nombre : h; }).join(", ")); }],
      ["Botín", function (k, d) { return esc((d.drops || []).map(function (x) { return (D.OBJ[x[0]] || D.EQ[x[0]] || { nombre: x[0] }).nombre + " " + Math.round(x[1] * 100) + "%"; }).join(", ")); }], ["", function (k) { return '<button type="button" data-ver="' + k + '">Ver animado</button>'; }]],
    hab: [["Nombre", function (k, d) { return esc(d.nombre); }], ["Tipo", "tipo"], ["Poder", "p"], ["PE", "ep"], ["Balas", "balas"], ["Objetivo", function (k, d) { return esc(DEST[d.obj] || d.obj || ""); }], ["Elem.", "elem"], ["Animación", "anim"], ["Descripción", "desc"]],
    obj: [["Nombre", function (k, d) { return esc(d.nombre); }], ["Precio", "precio"], ["Uso", "uso"], ["Descripción", "desc"]],
    eq: [["Nombre", function (k, d) { return esc(d.nombre); }], ["Tipo", function (k, d) { return esc(d.slot + (d.clase ? " · " + d.clase : "")); }], ["ATQ", "atk"], ["DEF", "def"], ["MAG", "mag"], ["VEL", "spd"], ["Balas", "cap"], ["Precio", "precio"], ["Descripción", "desc"]]
  };
  function tabla() {
    var src = SUB === "enem" ? D.ENEMIGOS : SUB === "hab" ? D.HAB : SUB === "obj" ? D.OBJ : D.EQ, cols = COL[SUB], q = $("bs-q").value.toLowerCase().trim();
    var filas = Object.keys(src).filter(function (k) { return !q || (src[k].nombre || k).toLowerCase().indexOf(q) >= 0 || k.indexOf(q) >= 0; });
    $("bs-tabla").innerHTML = "<thead><tr>" + cols.map(function (c) { return "<th>" + esc(c[0]) + "</th>"; }).join("") + "</tr></thead><tbody>" + filas.map(function (k) { var d = src[k]; return "<tr>" + cols.map(function (c) { var v = typeof c[1] === "function" ? c[1](k, d) : esc(d[c[1]] == null ? "" : d[c[1]]); return "<td>" + v + "</td>"; }).join("") + "</tr>"; }).join("") + "</tbody>";
  }
  $("bs-sub").addEventListener("click", function (e) { var b = e.target.closest("button"); if (!b) return; SUB = b.dataset.s; Array.prototype.forEach.call(this.children, function (x) { x.setAttribute("aria-selected", x === b ? "true" : "false"); }); tabla(); });
  $("bs-q").addEventListener("input", tabla);
  $("bs-tabla").addEventListener("click", function (e) { var b = e.target.closest("button[data-ver]"); if (!b) return; enemSel = [b.dataset.ver, "", "", ""]; Array.prototype.forEach.call($("tl-enem").querySelectorAll("select"), function (s, i) { s.value = enemSel[i]; }); pestana("anim"); montar(false); });

  /* ---------- mapas y escenas ---------- */
  function info(t) { $("mp-info").textContent = t; }
  function renderChips() { if (!T) return; var f = T.S.f || {}, k = Object.keys(f).filter(function (x) { return f[x]; }); $("mp-chips").innerHTML = k.length ? k.sort().map(function (x) { return "<span>" + esc(x) + "</span>"; }).join("") : "<em>ninguna</em>"; }
  $("mp-ir").addEventListener("click", function () { var id = $("mp-mapa").value, sp = (E.Mapas.M[id] || {}).spawn || { x: 5, y: 5, d: "down" }; if (T.lab.activo()) T.lab.parar(); T.ir(id, sp.x, sp.y, sp.d); info("Estás en " + ((E.Mapas.M[id] || {}).nombre || id) + ". Haz clic en el juego para moverte."); try { frame.contentWindow.focus(); } catch (e) {} });
  $("mp-run").addEventListener("click", function () { var id = $("mp-script").value; if (!id) return; if (T.lab.activo()) T.lab.parar(); T.correr(id); info("Escena «" + id + "» en marcha."); try { frame.contentWindow.focus(); } catch (e) {} setTimeout(renderChips, 800); });
  $("mp-on").addEventListener("click", function () { var k = $("mp-flag").value.trim(); if (k) { T.S.f[k] = 1; renderChips(); info("Marca «" + k + "» activada."); } });
  $("mp-off").addEventListener("click", function () { var k = $("mp-flag").value.trim(); if (k) { delete T.S.f[k]; renderChips(); info("Marca «" + k + "» quitada."); } });
  $("mp-obj").addEventListener("click", function () { Object.keys(D.OBJ).forEach(function (k) { if (!D.OBJ[k].clave) T.S.inv[k] = 9; }); T.S.inv.bala = 60; info("Inventario lleno (9 de cada objeto)."); });
  $("mp-oro").addEventListener("click", function () { T.S.oro += 1000; info("Oro: " + T.S.oro); });
  $("mp-curar").addEventListener("click", function () { T.S.party.forEach(function (p) { Mo.descanso(p); }); info("Grupo curado."); });
  $("mp-aplicar").addEventListener("click", function () {
    var ids = Array.prototype.filter.call($("mp-grupo").querySelectorAll("input"), function (i) { return i.checked; }).map(function (i) { return i.dataset.g; }); if (!ids.length) { info("Elige al menos un personaje."); return; }
    T.S.party = ids.map(function (id) { return Mo.nuevoPJ(id, +$("mp-nivel").value || 8); }); info("Grupo: " + ids.map(function (i) { return D.PERSONAJES[i].nombre; }).join(", ") + " · nivel " + $("mp-nivel").value + ".");
  });
  setInterval(function () { if (estado.listo && estado.tab === "mapas") renderChips(); }, 1500);

  function entra(t) {
    if (t !== "comb" && T.lab.activo() === false && PANEL_ESCENA[t]) montar(false);
    if (PANEL_ESCENA[t] && !estado.montada) montar(false);
    if (t === "bestia") tabla(); if (t === "mapas") renderChips(); aplicaEscala();
    if (t === "anim" && T.lab.activo()) setTimeout(reproduce, 300);
  }
  var h0 = (location.hash || "").replace("#", ""); if (/^(anim|hab|comb|bestia|mapas)$/.test(h0)) pestana(h0, true); else pestana("musica", true);
})();
