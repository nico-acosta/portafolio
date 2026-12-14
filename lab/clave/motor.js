/* Estimación de la fortaleza de una contraseña (parecida a zxcvbn pero más simple) y generadores. Sin DOM. */
(function (raiz) {
  "use strict";
  var L = raiz.ClaveListas || require("./lista.js");
  var log2 = function (x) { return Math.log(x) / Math.LN2; };
  var DICC = {}, N_DICC = 0;
  /* Rango en el diccionario: contraseñas comunes primero, luego palabras. Las palabras se escalan a un diccionario de 10.000. */
  (function () {
    var lista = [];
    L.COMUNES.forEach(function (w) { lista.push(w); });
    L.EN.forEach(function (w) { lista.push(w); });
    L.FRASE.forEach(function (w) { lista.push(w); });
    lista.forEach(function (w) { if (w.length >= 3 && DICC[w] === undefined) DICC[w] = N_DICC++; });
  })();
  var ESCALA = 10000 / N_DICC;
  var COMUN = {}; L.COMUNES.forEach(function (w, i) { COMUN[w] = i + 1; });
  var TECLADO = ["qwertyuiop", "asdfghjkl", "zxcvbnm", "1234567890", "qazwsxedcrfvtgb", "1q2w3e4r5t6y", "qweasdzxc"];
  TECLADO = TECLADO.concat(TECLADO.map(function (s) { return s.split("").reverse().join(""); }));
  var LEET = { "@": "a", "4": "a", "3": "e", "0": "o", "$": "s", "5": "s", "7": "t", "!": "i", "+": "t" };

  function pozo(s) {
    var p = 0;
    if (/[a-z]/.test(s)) p += 26; if (/[A-Z]/.test(s)) p += 26; if (/[0-9]/.test(s)) p += 10;
    if (/[ -\/:-@\[-`{-~]/.test(s)) p += 33; if (/[^\x00-\x7f]/.test(s)) p += 60;
    return p || 10;
  }
  function desleet(s) {
    var r = "", cambios = 0;
    for (var i = 0; i < s.length; i++) { var c = s.charAt(i); if (LEET[c]) { r += LEET[c]; cambios++; } else r += c; }
    return { txt: r, cambios: cambios };
  }
  function costeMayus(seg) {
    if (!/[A-Z]/.test(seg)) return 0;
    if (/^[A-Z][^A-Z]*$/.test(seg) || /^[^a-z]*[A-Z]+[^a-z]*$/.test(seg) && seg === seg.toUpperCase()) return 1;
    var may = (seg.match(/[A-Z]/g) || []).length; return log2(Math.max(2, seg.length)) + log2(may + 1);
  }
  function runa(seg) { /* ¿progresión de paso +1 o -1? */
    if (seg.length < 3) return false;
    var d = seg.charCodeAt(1) - seg.charCodeAt(0); if (d !== 1 && d !== -1) return false;
    for (var i = 2; i < seg.length; i++) if (seg.charCodeAt(i) - seg.charCodeAt(i - 1) !== d) return false;
    return true;
  }
  /* Segmentación de menor costo (en bits). Devuelve {bits, partes:[{txt,tipo,bits}]} */
  function estima(orig) {
    var n = orig.length;
    if (!n) return { bits: 0, partes: [], pozo: 0 };
    /* Las vocales con tilde y la ñ se tratan como letras comunes (misma longitud, así los índices coinciden) */
    var pw = orig.replace(/[áàäâ]/g, "a").replace(/[éèëê]/g, "e").replace(/[íìïî]/g, "i").replace(/[óòöô]/g, "o").replace(/[úùüû]/g, "u").replace(/ñ/g, "n")
      .replace(/[ÁÀÄÂ]/g, "A").replace(/[ÉÈËÊ]/g, "E").replace(/[ÍÌÏÎ]/g, "I").replace(/[ÓÒÖÔ]/g, "O").replace(/[ÚÙÜÛ]/g, "U").replace(/Ñ/g, "N");
    var P = pozo(pw), brute = log2(P), best = [0], from = [null];
    for (var i = 1; i <= n; i++) { best[i] = Infinity; from[i] = null; }
    for (var j = 1; j <= n; j++) {
      for (i = 0; i < j; i++) {
        if (best[i] === Infinity) continue;
        var seg = pw.slice(i, j), low = seg.toLowerCase(), len = j - i, cands = [];
        cands.push({ c: len * brute, tipo: "azar" });
        if (len >= 3) {
          if (i === 0 && j === n && COMUN[low] !== undefined) cands.push({ c: Math.max(0.5, log2(COMUN[low])) + costeMayus(seg), tipo: "comun" });
          var d = DICC[low]; var le = null;
          if (d !== undefined) cands.push({ c: log2((d + 1) * ESCALA) + costeMayus(seg), tipo: "palabra" });
          else {
            le = desleet(low);
            if (le.cambios && DICC[le.txt] !== undefined) cands.push({ c: log2((DICC[le.txt] + 1) * ESCALA) + costeMayus(seg) + 1 + log2(le.cambios + 1), tipo: "palabra-leet" });
            else if (le.cambios) { var alt = le.txt.replace(/i/g, "l"); if (DICC[alt] !== undefined) cands.push({ c: log2((DICC[alt] + 1) * ESCALA) + costeMayus(seg) + 2 + log2(le.cambios + 1), tipo: "palabra-leet" }); }
          }
          if (runa(low)) cands.push({ c: log2(/\d/.test(low) ? 10 : 26) + 1 + log2(len), tipo: "secuencia" });
          if (/^(.)\1+$/.test(seg)) cands.push({ c: log2(pozo(seg.charAt(0))) + log2(len), tipo: "repeticion" });
          for (var k = 0; k < TECLADO.length; k++) if (TECLADO[k].indexOf(low) >= 0) { cands.push({ c: 6 + log2(len), tipo: "teclado" }); break; }
        }
        if (len === 4 && /^(19|20)\d\d$/.test(seg)) cands.push({ c: log2(130), tipo: "año" });
        for (var q = 0; q < cands.length; q++) { var t = best[i] + cands[q].c; if (t < best[j]) { best[j] = t; from[j] = { i: i, tipo: cands[q].tipo, c: cands[q].c }; } }
      }
    }
    var partes = [], x = n, total = best[n];
    while (x > 0) { var f = from[x]; partes.unshift({ txt: orig.slice(f.i, x), tipo: f.tipo, bits: f.c }); x = f.i; }
    /* un mismo separador repetido (como el guion en una frase) cuesta casi nada después de la primera vez */
    var visto = {};
    partes.forEach(function (p) {
      if (p.tipo === "azar" && p.txt.length === 1 && /[^A-Za-z0-9]/.test(p.txt)) {
        if (visto[p.txt]) { total -= p.bits - 1; p.bits = 1; } else visto[p.txt] = 1;
      }
    });
    /* juntar tramos de "azar" contiguos */
    var m = [];
    partes.forEach(function (p) { var u = m[m.length - 1]; if (u && u.tipo === "azar" && p.tipo === "azar") { u.txt += p.txt; u.bits += p.bits; } else m.push({ txt: p.txt, tipo: p.tipo, bits: p.bits }); });
    return { bits: total, partes: m, pozo: P };
  }
  /* Tiempo medio para dar con la clave (la mitad del espacio de búsqueda) con una tasa de intentos por segundo */
  function segundos(bits, tasa) { return Math.pow(2, bits) / 2 / tasa; }
  var ESCENARIOS = [
    { id: "web", nom: "Ataque en línea con bloqueos", det: "100 intentos por hora", tasa: 100 / 3600 },
    { id: "lento", nom: "Base de datos robada, hash lento (bcrypt, Argon2)", det: "10.000 intentos por segundo", tasa: 1e4 },
    { id: "rapido", nom: "Base de datos robada, hash rápido (MD5, SHA-1)", det: "10.000 millones por segundo", tasa: 1e10 }
  ];
  function formatea(s) {
    var f = function (x, u1, u) { var v = Math.round(x); return v + " " + (v === 1 ? u1 : u); };
    var AÑO = 31557600;
    if (s < 1) return "al instante";
    if (s < 60) return f(s, "segundo", "segundos");
    if (s < 3600) return f(s / 60, "minuto", "minutos");
    if (s < 86400) return f(s / 3600, "hora", "horas");
    if (s < 86400 * 30) return f(s / 86400, "día", "días");
    if (s < AÑO) return f(s / 2629800, "mes", "meses");
    var a = s / AÑO, g = function (v) { return v.toLocaleString("es-CL", { maximumSignificantDigits: 2 }); };
    if (a < 1000) return f(a, "año", "años");
    if (a < 1e6) return g(a) + " años";
    if (a < 1e9) return g(a / 1e6) + " millones de años";
    if (a < 1.38e10) return g(a / 1e9) + " mil millones de años";
    return "más que la edad del universo";
  }
  function nivel(bits) {
    if (bits < 28) return { id: 0, txt: "Muy débil" };
    if (bits < 40) return { id: 1, txt: "Débil" };
    if (bits < 60) return { id: 2, txt: "Aceptable" };
    if (bits < 80) return { id: 3, txt: "Fuerte" };
    return { id: 4, txt: "Muy fuerte" };
  }
  /* ---------- Generadores (aleatoriedad criptográfica) ---------- */
  function aleatorio(n) {
    if (n <= 1) return 0;
    var c = (typeof crypto !== "undefined" && crypto.getRandomValues) ? crypto : require("crypto").webcrypto;
    var lim = Math.floor(4294967296 / n) * n, b = new Uint32Array(1);
    do { c.getRandomValues(b); } while (b[0] >= lim);
    return b[0] % n;
  }
  var CLASES = { min: "abcdefghijkmnopqrstuvwxyz", may: "ABCDEFGHJKLMNPQRSTUVWXYZ", num: "23456789", sim: "!@#$%&*?-_+=" };
  function claveAzar(largo, usa) {
    var pozoS = "", g = [], i;
    Object.keys(CLASES).forEach(function (k) { if (usa[k]) { pozoS += CLASES[k]; g.push(CLASES[k]); } });
    if (!pozoS) return { txt: "", bits: 0 };
    var out = [];
    for (i = 0; i < largo; i++) out.push(pozoS.charAt(aleatorio(pozoS.length)));
    /* asegurar al menos un carácter de cada clase elegida */
    if (largo >= g.length) { var pos = []; for (i = 0; i < largo; i++) pos.push(i); for (i = 0; i < g.length; i++) { var k = aleatorio(pos.length), p = pos.splice(k, 1)[0]; out[p] = g[i].charAt(aleatorio(g[i].length)); } }
    return { txt: out.join(""), bits: largo * log2(pozoS.length) };
  }
  function frase(n, sep, mayus, numero) {
    var w = [], i; for (i = 0; i < n; i++) { var p = L.FRASE[aleatorio(L.FRASE.length)]; w.push(mayus ? p.charAt(0).toUpperCase() + p.slice(1) : p); }
    var bits = n * log2(L.FRASE.length), t = w.join(sep);
    if (numero) { var d = aleatorio(100); t += sep + d; bits += log2(100); }
    return { txt: t, bits: bits };
  }
  var API = { estima: estima, segundos: segundos, ESCENARIOS: ESCENARIOS, formatea: formatea, nivel: nivel, claveAzar: claveAzar, frase: frase, TAM_LISTA: L.FRASE.length, CLASES: CLASES };
  if (typeof module !== "undefined" && module.exports) module.exports = API; else raiz.Clave = API;
})(typeof window !== "undefined" ? window : this);
