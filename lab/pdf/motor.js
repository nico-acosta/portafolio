/* Operaciones sobre PDF con pdf-lib. Sin DOM. PDFLib se inyecta para poder probar en Node. */
(function (raiz) {
  "use strict";
  var PT_MM = 72 / 25.4;
  var TAMANOS = { a4: [595.28, 841.89], carta: [612, 792], oficio: [612, 936] };
  var PRODUCTOR = "nicolasacosta.cl/lab/pdf";
  function esEncriptado(e) { return e && (e.name === "EncryptedPDFError" || /encrypted/i.test(String(e.message))); }
  async function abre(PDFLib, bytes) {
    try { return await PDFLib.PDFDocument.load(bytes); }
    catch (e) { var err = new Error(esEncriptado(e) ? "Este PDF está protegido con contraseña y no se puede procesar aquí." : "No pude leer este archivo: parece dañado o no es un PDF."); err.codigo = esEncriptado(e) ? "clave" : "dañado"; throw err; }
  }
  async function nuevoDoc(PDFLib) { var d = await PDFLib.PDFDocument.create(); d.setProducer(PRODUCTOR); d.setCreator(PRODUCTOR); return d; }
  /* Une varios PDF (en el orden dado) */
  async function juntar(PDFLib, lista) {
    var out = await nuevoDoc(PDFLib);
    for (var i = 0; i < lista.length; i++) {
      var src = await abre(PDFLib, lista[i]), idx = src.getPageIndices(), pgs = await out.copyPages(src, idx);
      pgs.forEach(function (p) { out.addPage(p); });
    }
    return out.save();
  }
  /* "1-3, 7, 9-" -> [0,1,2,6,8,...]. Admite orden y repeticiones. Lanza Error con mensaje claro. */
  function rangos(txt, n) {
    var partes = String(txt).split(/[,;\s]+/).filter(Boolean), out = [];
    if (!partes.length) throw new Error("Escribe qué páginas quieres, por ejemplo 1-3, 7, 9-.");
    partes.forEach(function (p) {
      var m = /^(\d*)-(\d*)$/.exec(p), a, b;
      if (m && (m[1] || m[2])) { a = m[1] ? +m[1] : 1; b = m[2] ? +m[2] : n; }
      else if (/^\d+$/.test(p)) { a = b = +p; }
      else throw new Error('No entendí "' + p + '". Usa números y guiones, por ejemplo 1-3, 7.');
      if (a < 1 || b < 1 || a > n || b > n) throw new Error("La página " + (a > n || a < 1 ? a : b) + " no existe: el PDF tiene " + n + " páginas.");
      if (a <= b) for (var k = a; k <= b; k++) out.push(k - 1); else for (var j = a; j >= b; j--) out.push(j - 1);
    });
    return out;
  }
  /* plan: [{i: indice original, r: grados extra de giro (múltiplos de 90)}] en el orden final */
  async function organizar(PDFLib, bytes, plan) {
    if (!plan.length) throw new Error("No quedó ninguna página para guardar.");
    var src = await abre(PDFLib, bytes), out = await nuevoDoc(PDFLib), total = src.getPageCount();
    plan.forEach(function (p) { if (p.i < 0 || p.i >= total) throw new Error("Página fuera de rango."); });
    var pgs = await out.copyPages(src, plan.map(function (p) { return p.i; }));
    pgs.forEach(function (pg, k) { var r = plan[k].r || 0; if (r) pg.setRotation(PDFLib.degrees(((pg.getRotation().angle + r) % 360 + 360) % 360)); out.addPage(pg); });
    return out.save();
  }
  /* grupos: [[indices...], ...] -> array de Uint8Array */
  async function dividir(PDFLib, bytes, grupos) {
    var src = await abre(PDFLib, bytes), res = [];
    for (var g = 0; g < grupos.length; g++) {
      var out = await nuevoDoc(PDFLib), pgs = await out.copyPages(src, grupos[g]); pgs.forEach(function (p) { out.addPage(p); }); res.push(await out.save());
    }
    return res;
  }
  function cadaN(total, n) { var g = []; for (var i = 0; i < total; i += n) { var a = []; for (var k = i; k < Math.min(total, i + n); k++) a.push(k); g.push(a); } return g; }
  /* items: [{bytes, tipo: "jpg"|"png", rot (grados en sentido horario)}], opc: {tamano:"a4"|"carta"|"oficio"|"imagen", orient:"auto"|"vertical"|"horizontal", margenMm, ajuste:"caber"|"llenar"} */
  async function imagenesAPdf(PDFLib, items, opc) {
    if (!items.length) throw new Error("Agrega al menos una imagen.");
    opc = opc || {}; var out = await nuevoDoc(PDFLib), m = (opc.margenMm || 0) * PT_MM;
    for (var i = 0; i < items.length; i++) {
      var it = items[i], img = it.tipo === "png" ? await out.embedPng(it.bytes) : await out.embedJpg(it.bytes), w = img.width, h = img.height, rot = ((it.rot || 0) % 360 + 360) % 360;
      if (rot === 90 || rot === 270) { var t = w; w = h; h = t; }
      var pw, ph;
      if (!opc.tamano || opc.tamano === "imagen") { pw = w + 2 * m; ph = h + 2 * m; }
      else {
        var base = TAMANOS[opc.tamano], orient = opc.orient || "auto"; pw = base[0]; ph = base[1];
        if (orient === "horizontal" || (orient === "auto" && w > h)) { var s = pw; pw = ph; ph = s; }
      }
      var aw = Math.max(1, pw - 2 * m), ah = Math.max(1, ph - 2 * m), esc = Math.min(aw / w, ah / h), dw = w * esc, dh = h * esc;
      var page = out.addPage([pw, ph]), cx = pw / 2, cy = ph / 2, ang = PDFLib.degrees((360 - rot) % 360);
      /* dibujo con giro alrededor del centro de la imagen */
      var iw = rot === 90 || rot === 270 ? dh : dw, ih = rot === 90 || rot === 270 ? dw : dh, rad = -rot * Math.PI / 180;
      var x = cx - (iw / 2) * Math.cos(rad) + (ih / 2) * Math.sin(rad), y = cy - (iw / 2) * Math.sin(rad) - (ih / 2) * Math.cos(rad);
      page.drawImage(img, { x: x, y: y, width: iw, height: ih, rotate: ang });
    }
    return out.save();
  }
  function nombreSeguro(n) { return String(n).replace(/\.[^.]+$/, "").replace(/[^\p{L}\p{N} ._-]+/gu, "").trim() || "documento"; }
  var API = { PT_MM: PT_MM, TAMANOS: TAMANOS, juntar: juntar, rangos: rangos, organizar: organizar, dividir: dividir, cadaN: cadaN, imagenesAPdf: imagenesAPdf, nombreSeguro: nombreSeguro, abre: abre };
  if (typeof module !== "undefined" && module.exports) module.exports = API; else raiz.PdfMotor = API;
})(typeof window !== "undefined" ? window : this);
