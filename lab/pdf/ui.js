(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); }, PL = PDFLib, M = PdfMotor;
  var MAXMB = 150;
  function h(tag, at, kids) {
    var e = document.createElement(tag); at = at || {};
    Object.keys(at).forEach(function (k) { if (k === "class") e.className = at[k]; else if (k === "text") e.textContent = at[k]; else if (k.slice(0, 2) === "on") e.addEventListener(k.slice(2), at[k]); else if (at[k] !== false && at[k] != null) e.setAttribute(k, at[k] === true ? "" : at[k]); });
    (kids || []).forEach(function (c) { if (c) e.appendChild(typeof c === "string" ? document.createTextNode(c) : c); }); return e;
  }
  var peso = function (b) { return b < 1024 * 1024 ? Math.max(1, Math.round(b / 1024)) + " KB" : (b / 1048576).toLocaleString("es-CL", { maximumFractionDigits: 1 }) + " MB"; };
  var leer = function (f) { return f.arrayBuffer().then(function (b) { return new Uint8Array(b); }); };
  function estado(txt, malo) { var e = $("p-estado"); e.textContent = txt || ""; e.className = "pdf-estado" + (malo ? " mal" : txt ? " ok" : ""); }
  function descarga(bytes, nombre, mime) { var u = URL.createObjectURL(new Blob([bytes], { type: mime || "application/pdf" })), a = h("a", { href: u, download: nombre }); document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 4000); }
  function ocupado(on, btns) { document.body.classList.toggle("pdf-ocupado", !!on); (btns || []).forEach(function (b) { b.disabled = !!on; }); }
  /* ---- pdf.js (miniaturas) ---- */
  var pdfjs = null;
  async function cargaPdfjs() { if (!pdfjs) { pdfjs = await import("./vendor/pdf.min.mjs"); pdfjs.GlobalWorkerOptions.workerSrc = new URL("./vendor/pdf.worker.min.mjs", location.href).href; } return pdfjs; }
  async function abrePdfjs(bytes) { var lib = await cargaPdfjs(); return lib.getDocument({ data: bytes.slice(), isEvalSupported: false }).promise; }
  async function miniatura(doc, n, ancho) {
    var page = await doc.getPage(n), v0 = page.getViewport({ scale: 1 }), d = Math.min(2, window.devicePixelRatio || 1), v = page.getViewport({ scale: ancho * d / v0.width }), c = document.createElement("canvas");
    c.width = Math.ceil(v.width); c.height = Math.ceil(v.height); var ctx = c.getContext("2d"); ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, c.width, c.height);
    await page.render({ canvas: c, canvasContext: ctx, viewport: v }).promise; page.cleanup(); return c;
  }
  /* ---- pestañas ---- */
  function tab(t) { document.querySelectorAll(".pdf-tab").forEach(function (b) { var on = b.dataset.t === t; b.setAttribute("aria-selected", on); b.tabIndex = on ? 0 : -1; }); ["juntar", "imagenes", "paginas"].forEach(function (k) { $("v-" + k).hidden = k !== t; }); estado(""); }
  document.querySelectorAll(".pdf-tab").forEach(function (b) { b.addEventListener("click", function () { tab(b.dataset.t); }); b.addEventListener("keydown", function (e) { var ts = [].slice.call(document.querySelectorAll(".pdf-tab")), i = ts.indexOf(b); if (e.key === "ArrowRight" || e.key === "ArrowLeft") { var n = ts[(i + (e.key === "ArrowRight" ? 1 : ts.length - 1)) % ts.length]; n.click(); n.focus(); } }); });
  /* ---- zona de arrastre ---- */
  function zona(el, input, alSoltar) {
    ["dragenter", "dragover"].forEach(function (ev) { el.addEventListener(ev, function (e) { e.preventDefault(); el.classList.add("sobre"); }); });
    ["dragleave", "drop"].forEach(function (ev) { el.addEventListener(ev, function (e) { e.preventDefault(); el.classList.remove("sobre"); }); });
    el.addEventListener("drop", function (e) { alSoltar([].slice.call(e.dataTransfer.files)); });
    input.addEventListener("change", function () { alSoltar([].slice.call(input.files)); input.value = ""; });
  }
  function mover(arr, i, d) { var j = i + d; if (j < 0 || j >= arr.length) return false; var x = arr.splice(i, 1)[0]; arr.splice(j, 0, x); return true; }
  function chequeaTam(f) { if (f.size > MAXMB * 1048576) { estado("«" + f.name + "» pesa " + peso(f.size) + ". Para que no se quede sin memoria, el límite es " + MAXMB + " MB por archivo.", true); return false; } return true; }
  /* ================= JUNTAR ================= */
  var J = [], jId = 0;
  zona($("j-zona"), $("j-input"), async function (fs) {
    fs = fs.filter(function (f) { return /\.pdf$/i.test(f.name) || f.type === "application/pdf"; });
    if (!fs.length) { estado("Elige archivos PDF.", true); return; }
    for (var k = 0; k < fs.length; k++) {
      var f = fs[k]; if (!chequeaTam(f)) continue; var it = { id: ++jId, nombre: f.name, tam: f.size, bytes: null, pags: 0, err: "", thumb: null }; J.push(it); pintaJ();
      try { it.bytes = await leer(f); var d = await M.abre(PL, it.bytes); it.pags = d.getPageCount(); pintaJ(); var doc = await abrePdfjs(it.bytes); it.thumb = await miniatura(doc, 1, 90); doc.destroy(); } catch (e) { if (!it.pags) it.err = e.message; }
      pintaJ();
    }
  });
  function pintaJ() {
    var ul = $("j-lista"); ul.textContent = "";
    J.forEach(function (it, i) {
      var th = h("div", { class: "pdf-th" }); if (it.thumb) { it.thumb.style.cssText = "max-width:100%;max-height:100%"; th.appendChild(it.thumb); } else th.textContent = it.err ? "⚠" : "…";
      ul.appendChild(h("li", { class: "pdf-it" + (it.err ? " err" : "") }, [th,
        h("div", { class: "pdf-info" }, [h("strong", { text: it.nombre }), h("span", { text: it.err || (it.pags + (it.pags === 1 ? " página" : " páginas") + " · " + peso(it.tam)) })]),
        h("div", { class: "pdf-acc" }, [
          h("button", { type: "button", class: "hr-btn", "aria-label": "Subir " + it.nombre, disabled: i === 0, onclick: function () { mover(J, i, -1); pintaJ(); } , text: "↑" }),
          h("button", { type: "button", class: "hr-btn", "aria-label": "Bajar " + it.nombre, disabled: i === J.length - 1, onclick: function () { mover(J, i, 1); pintaJ(); }, text: "↓" }),
          h("button", { type: "button", class: "hr-btn", "aria-label": "Quitar " + it.nombre, onclick: function () { J.splice(i, 1); pintaJ(); }, text: "✕" })])]));
    });
    var ok = J.filter(function (x) { return x.pags && !x.err; }), tot = ok.reduce(function (a, x) { return a + x.pags; }, 0);
    $("j-resumen").textContent = J.length ? ok.length + " de " + J.length + " archivos listos · " + tot + " páginas en total" : "";
    $("j-go").disabled = ok.length < 2 || ok.length !== J.length;
    $("j-limpia").hidden = !J.length;
  }
  $("j-limpia").addEventListener("click", function () { J = []; pintaJ(); estado(""); });
  $("j-go").addEventListener("click", async function () {
    var b = $("j-go"); ocupado(true, [b]); estado("Uniendo…");
    try { var bytes = await M.juntar(PL, J.map(function (x) { return x.bytes; })), nom = (M.nombreSeguro($("j-nombre").value) || "unido") + ".pdf"; descarga(bytes, nom); estado("Listo: " + nom + " (" + peso(bytes.length) + ", " + J.reduce(function (a, x) { return a + x.pags; }, 0) + " páginas)."); }
    catch (e) { estado(e.message, true); } ocupado(false, [b]); pintaJ();
  });
  /* ================= IMÁGENES ================= */
  var I = [], iId = 0;
  function orientExif(b) {
    if (b[0] !== 0xFF || b[1] !== 0xD8) return 1; var p = 2;
    while (p + 4 < b.length) { if (b[p] !== 0xFF) return 1; var m = b[p + 1], len = (b[p + 2] << 8) | b[p + 3];
      if (m === 0xE1 && b[p + 4] === 0x45 && b[p + 5] === 0x78) { var t = p + 10, le = b[t] === 0x49, g16 = function (o) { return le ? b[t + o] | (b[t + o + 1] << 8) : (b[t + o] << 8) | b[t + o + 1]; }, g32 = function (o) { return le ? (b[t + o] | (b[t + o + 1] << 8) | (b[t + o + 2] << 16) | (b[t + o + 3] << 24)) : ((b[t + o] << 24) | (b[t + o + 1] << 16) | (b[t + o + 2] << 8) | b[t + o + 3]); };
        var ifd = g32(4), n = g16(ifd); for (var k = 0; k < n; k++) { var e = ifd + 2 + k * 12; if (g16(e) === 0x0112) return g16(e + 8); } return 1; }
      if (m === 0xDA) return 1; p += 2 + len; }
    return 1;
  }
  async function aCanvasJpg(blob) { var bmp = await createImageBitmap(blob), c = document.createElement("canvas"); c.width = bmp.width; c.height = bmp.height; var x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); x.drawImage(bmp, 0, 0); if (bmp.close) bmp.close(); var bl = await new Promise(function (r) { c.toBlob(r, "image/jpeg", 0.92); }); return { bytes: new Uint8Array(await bl.arrayBuffer()), w: c.width, h: c.height }; }
  async function prepara(f) {
    var raw = await leer(f), esPng = raw[0] === 0x89 && raw[1] === 0x50, esJpg = raw[0] === 0xFF && raw[1] === 0xD8, tipo, bytes = raw;
    if (esPng) tipo = "png"; else if (esJpg && orientExif(raw) === 1) tipo = "jpg"; else { var r = await aCanvasJpg(f); bytes = r.bytes; tipo = "jpg"; }
    return { bytes: bytes, tipo: tipo };
  }
  zona($("i-zona"), $("i-input"), async function (fs) {
    fs = fs.filter(function (f) { return /^image\//.test(f.type) || /\.(jpe?g|png|webp|gif|bmp|avif)$/i.test(f.name); });
    if (!fs.length) { estado("Elige imágenes (JPG, PNG, WebP, GIF…).", true); return; }
    for (var k = 0; k < fs.length; k++) {
      var f = fs[k]; if (!chequeaTam(f)) continue;
      var it = { id: ++iId, nombre: f.name, tam: f.size, rot: 0, url: URL.createObjectURL(f), bytes: null, tipo: null, err: "" }; I.push(it); pintaI();
      try { var p = await prepara(f); it.bytes = p.bytes; it.tipo = p.tipo; } catch (e) { it.err = "No pude leer esta imagen."; }
      pintaI();
    }
  });
  function pintaI() {
    var ul = $("i-lista"); ul.textContent = "";
    I.forEach(function (it, i) {
      var img = h("img", { src: it.url, alt: "", style: "transform:rotate(" + it.rot + "deg)" });
      ul.appendChild(h("li", { class: "pdf-it" + (it.err ? " err" : "") }, [h("div", { class: "pdf-th" }, [img]),
        h("div", { class: "pdf-info" }, [h("strong", { text: it.nombre }), h("span", { text: it.err || (peso(it.tam) + (it.rot ? " · girada " + it.rot + "°" : "")) })]),
        h("div", { class: "pdf-acc" }, [
          h("button", { type: "button", class: "hr-btn", "aria-label": "Girar " + it.nombre, onclick: function () { it.rot = (it.rot + 90) % 360; pintaI(); }, text: "↻" }),
          h("button", { type: "button", class: "hr-btn", "aria-label": "Subir " + it.nombre, disabled: i === 0, onclick: function () { mover(I, i, -1); pintaI(); }, text: "↑" }),
          h("button", { type: "button", class: "hr-btn", "aria-label": "Bajar " + it.nombre, disabled: i === I.length - 1, onclick: function () { mover(I, i, 1); pintaI(); }, text: "↓" }),
          h("button", { type: "button", class: "hr-btn", "aria-label": "Quitar " + it.nombre, onclick: function () { URL.revokeObjectURL(it.url); I.splice(i, 1); pintaI(); }, text: "✕" })])]));
    });
    var ok = I.filter(function (x) { return x.bytes; }).length; $("i-resumen").textContent = I.length ? ok + " de " + I.length + " imágenes listas" : "";
    $("i-go").disabled = !ok || ok !== I.length; $("i-limpia").hidden = !I.length;
  }
  $("i-limpia").addEventListener("click", function () { I.forEach(function (x) { URL.revokeObjectURL(x.url); }); I = []; pintaI(); estado(""); });
  $("i-go").addEventListener("click", async function () {
    var b = $("i-go"); ocupado(true, [b]); estado("Creando PDF…");
    try { var bytes = await M.imagenesAPdf(PL, I.map(function (x) { return { bytes: x.bytes, tipo: x.tipo, rot: x.rot }; }), { tamano: $("i-tam").value, orient: $("i-ori").value, margenMm: +$("i-mar").value }), nom = (M.nombreSeguro($("i-nombre").value) || "imagenes") + ".pdf"; descarga(bytes, nom); estado("Listo: " + nom + " (" + I.length + (I.length === 1 ? " página" : " páginas") + ", " + peso(bytes.length) + ")."); }
    catch (e) { estado(e.message, true); } ocupado(false, [b]); pintaI();
  });
  /* ================= ORGANIZAR PÁGINAS ================= */
  var O = { bytes: null, nombre: "", doc: null, total: 0, pgs: [], tok: 0 }, obs = null;
  zona($("o-zona"), $("o-input"), async function (fs) {
    var f = fs.filter(function (x) { return /\.pdf$/i.test(x.name) || x.type === "application/pdf"; })[0]; if (!f) { estado("Elige un archivo PDF.", true); return; } if (!chequeaTam(f)) return;
    estado("Leyendo…"); var tok = ++O.tok;
    try {
      var bytes = await leer(f), d = await M.abre(PL, bytes); if (O.doc) { O.doc.destroy(); O.doc = null; }
      O.bytes = bytes; O.nombre = f.name; O.total = d.getPageCount(); O.pgs = []; for (var i = 0; i < O.total; i++) O.pgs.push({ i: i, r: 0, sel: false });
      O.doc = await abrePdfjs(bytes); if (tok !== O.tok) return;
      $("o-nombre").value = M.nombreSeguro(f.name) + " editado"; $("o-panel").hidden = false; $("o-zona").classList.add("compacta"); $("o-archivo").textContent = f.name + " · " + O.total + (O.total === 1 ? " página" : " páginas") + " · " + peso(f.size); estado(""); pintaO();
    } catch (e) { $("o-panel").hidden = true; estado(e.message, true); }
  });
  function sizeCard(c, cv, r) {
    var th = c.querySelector(".pdf-pth"), bw = th.clientWidth, bh = th.clientHeight, w = cv.width, hh = cv.height, rot = r % 180 !== 0, s = Math.min(bw / (rot ? hh : w), bh / (rot ? w : hh));
    cv.style.cssText = "position:absolute;left:50%;top:50%;width:" + w * s + "px;height:" + hh * s + "px;transform:translate(-50%,-50%) rotate(" + r + "deg)";
  }
  function pintaO() {
    if (obs) obs.disconnect(); var cont = $("o-grid"); cont.textContent = "";
    obs = new IntersectionObserver(function (en) { en.forEach(function (e) { if (e.isIntersecting) { obs.unobserve(e.target); cargaThumb(e.target); } }); }, { rootMargin: "300px" });
    O.pgs.forEach(function (p, k) {
      var li = h("li", { class: "pdf-pg" + (p.sel ? " sel" : ""), "data-k": k, draggable: "true" }, [
        h("label", { class: "pdf-pchk" }, [h("input", { type: "checkbox", checked: p.sel, "aria-label": "Seleccionar la página " + (p.i + 1) + " (posición " + (k + 1) + ")", onchange: function () { p.sel = this.checked; li.classList.toggle("sel", p.sel); resumenO(); } }), h("span", { text: String(k + 1) + (p.i !== k ? " (orig. " + (p.i + 1) + ")" : "") })]),
        h("div", { class: "pdf-pth" }), 
        h("div", { class: "pdf-pacc" }, [
          h("button", { type: "button", class: "hr-btn", "aria-label": "Girar a la izquierda la posición " + (k + 1), onclick: function () { p.r = (p.r + 270) % 360; reth(li, p); }, text: "↺" }),
          h("button", { type: "button", class: "hr-btn", "aria-label": "Girar a la derecha la posición " + (k + 1), onclick: function () { p.r = (p.r + 90) % 360; reth(li, p); }, text: "↻" }),
          h("button", { type: "button", class: "hr-btn", "aria-label": "Mover antes la posición " + (k + 1), disabled: k === 0, onclick: function () { mover(O.pgs, k, -1); pintaO(); foco(k - 1, 2); }, text: "◀" }),
          h("button", { type: "button", class: "hr-btn", "aria-label": "Mover después la posición " + (k + 1), disabled: k === O.pgs.length - 1, onclick: function () { mover(O.pgs, k, 1); pintaO(); foco(k + 1, 3); }, text: "▶" }),
          h("button", { type: "button", class: "hr-btn", "aria-label": "Eliminar la posición " + (k + 1), onclick: function () { O.pgs.splice(k, 1); pintaO(); }, text: "✕" })])]);
      li.addEventListener("dragstart", function (e) { e.dataTransfer.setData("text/plain", String(k)); li.classList.add("arr"); }); li.addEventListener("dragend", function () { li.classList.remove("arr"); });
      li.addEventListener("dragover", function (e) { e.preventDefault(); }); li.addEventListener("drop", function (e) { e.preventDefault(); var a = parseInt(e.dataTransfer.getData("text/plain"), 10); if (!isNaN(a) && a !== k) { var x = O.pgs.splice(a, 1)[0]; O.pgs.splice(k, 0, x); pintaO(); } });
      cont.appendChild(li); obs.observe(li);
    });
    resumenO();
  }
  function foco(k, idx) { var li = $("o-grid").children[k]; if (li) { var bs = li.querySelectorAll(".pdf-pacc button"); if (bs[idx] && !bs[idx].disabled) bs[idx].focus(); else if (bs[idx - 1]) bs[idx - 1].focus(); } }
  function reth(li, p) { var cv = li.querySelector("canvas"); if (cv) sizeCard(li, cv, p.r); }
  async function cargaThumb(li) {
    var k = +li.dataset.k, p = O.pgs[k], tok = O.tok; if (!p || !O.doc) return;
    try { var cv = await miniatura(O.doc, p.i + 1, 160); if (tok !== O.tok || !li.isConnected) return; li.querySelector(".pdf-pth").appendChild(cv); sizeCard(li, cv, p.r); } catch (e) { li.querySelector(".pdf-pth").textContent = "Sin vista previa"; }
  }
  function resumenO() { var n = O.pgs.filter(function (p) { return p.sel; }).length; $("o-resumen").textContent = O.pgs.length + " páginas en el documento" + (n ? " · " + n + " seleccionadas" : ""); ["o-rotar", "o-borrar", "o-extraer"].forEach(function (id) { $(id).disabled = !n; }); $("o-guardar").disabled = !O.pgs.length; }
  $("o-todas").addEventListener("click", function () { var t = O.pgs.some(function (p) { return !p.sel; }); O.pgs.forEach(function (p) { p.sel = t; }); pintaO(); });
  $("o-impares").addEventListener("click", function () { O.pgs.forEach(function (p, k) { p.sel = k % 2 === 0; }); pintaO(); });
  $("o-pares").addEventListener("click", function () { O.pgs.forEach(function (p, k) { p.sel = k % 2 === 1; }); pintaO(); });
  $("o-rotar").addEventListener("click", function () { O.pgs.forEach(function (p) { if (p.sel) p.r = (p.r + 90) % 360; }); pintaO(); });
  $("o-borrar").addEventListener("click", function () { O.pgs = O.pgs.filter(function (p) { return !p.sel; }); pintaO(); estado(O.pgs.length ? "" : "Borraste todas las páginas: no quedó nada para guardar.", !O.pgs.length); });
  $("o-invertir").addEventListener("click", function () { O.pgs.reverse(); pintaO(); });
  $("o-restaurar").addEventListener("click", function () { O.pgs = []; for (var i = 0; i < O.total; i++) O.pgs.push({ i: i, r: 0, sel: false }); pintaO(); estado("Documento restaurado al original."); });
  function planDe(arr) { return arr.map(function (p) { return { i: p.i, r: p.r }; }); }
  async function guarda(arr, sufijo, btn) { ocupado(true, [btn]); estado("Guardando…"); try { var bytes = await M.organizar(PL, O.bytes, planDe(arr)), nom = (M.nombreSeguro($("o-nombre").value) || "documento") + (sufijo || "") + ".pdf"; descarga(bytes, nom); estado("Listo: " + nom + " (" + arr.length + (arr.length === 1 ? " página" : " páginas") + ", " + peso(bytes.length) + ")."); } catch (e) { estado(e.message, true); } ocupado(false, [btn]); resumenO(); }
  $("o-guardar").addEventListener("click", function () { guarda(O.pgs, "", $("o-guardar")); });
  $("o-extraer").addEventListener("click", function () { guarda(O.pgs.filter(function (p) { return p.sel; }), " (extracto)", $("o-extraer")); });
  /* por rangos (sobre la posición actual en la cuadrícula) */
  function selRango(mod) { try { var idx = M.rangos($("o-rango").value, O.pgs.length); $("o-rango-err").textContent = ""; mod(idx); } catch (e) { $("o-rango-err").textContent = e.message; } }
  $("o-sel-r").addEventListener("click", function () { selRango(function (idx) { O.pgs.forEach(function (p) { p.sel = false; }); idx.forEach(function (k) { O.pgs[k].sel = true; }); pintaO(); estado(idx.length + " páginas seleccionadas."); }); });
  $("o-quitar-r").addEventListener("click", function () { selRango(function (idx) { var s = {}; idx.forEach(function (k) { s[k] = 1; }); var n = O.pgs.length; O.pgs = O.pgs.filter(function (p, k) { return !s[k]; }); pintaO(); estado("Quité " + (n - O.pgs.length) + " páginas. Quedan " + O.pgs.length + "."); }); });
  $("o-dejar-r").addEventListener("click", function () { selRango(function (idx) { var nuevo = idx.map(function (k) { return { i: O.pgs[k].i, r: O.pgs[k].r, sel: false }; }); O.pgs = nuevo; pintaO(); estado("Quedaron " + nuevo.length + " páginas."); }); });
  /* dividir */
  $("o-div-modo").addEventListener("change", function () { var m = this.value; $("o-div-n").hidden = m !== "n"; $("o-div-r").hidden = m !== "r"; });
  $("o-dividir").addEventListener("click", async function () {
    var b = $("o-dividir"), grupos, n = O.pgs.length; $("o-div-err").textContent = "";
    try {
      if ($("o-div-modo").value === "n") { var k = parseInt($("o-div-nv").value, 10); if (!(k >= 1)) throw new Error("Escribe cuántas páginas va a tener cada parte."); grupos = M.cadaN(n, k); }
      else { grupos = String($("o-div-rv").value).split(";").map(function (s) { return s.trim(); }).filter(Boolean).map(function (s) { return M.rangos(s, n); }); if (!grupos.length) throw new Error('Escribe los grupos separados por punto y coma, por ejemplo "1-3; 4-6; 7-".'); }
    } catch (e) { $("o-div-err").textContent = e.message; return; }
    if (grupos.length > 200) { $("o-div-err").textContent = "Saldrían " + grupos.length + " archivos: es demasiado. Usa partes más grandes."; return; }
    ocupado(true, [b]); estado("Dividiendo…");
    try {
      var base = M.nombreSeguro(O.nombre), actuales = await M.organizar(PL, O.bytes, planDe(O.pgs)), partes = await M.dividir(PL, actuales, grupos), z = {}, ancho = String(partes.length).length;
      partes.forEach(function (bt, g) { z[base + " parte " + String(g + 1).padStart(ancho, "0") + ".pdf"] = [bt, { level: 0 }]; });
      var zip = fflate.zipSync(z); descarga(zip, base + " (partes).zip", "application/zip"); estado("Listo: " + partes.length + " archivos PDF dentro de un ZIP (" + peso(zip.length) + ").");
    } catch (e) { estado(e.message, true); } ocupado(false, [b]);
  });
  tab("juntar"); pintaJ(); pintaI();
  window.__pdf = { J: function () { return J; }, I: function () { return I; }, O: function () { return O; } };
})();
