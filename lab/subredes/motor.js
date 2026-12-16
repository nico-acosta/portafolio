/* Subredes IPv4. Sin DOM. */
(function (raiz) {
  "use strict";
  function aInt(s) {
    var m = /^\s*(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})\s*$/.exec(s); if (!m) return null;
    var v = 0; for (var i = 1; i <= 4; i++) { var o = +m[i]; if (o > 255 || (m[i].length > 1 && m[i][0] === "0")) return null; v = v * 256 + o; }
    return v;
  }
  function aIp(n) { return [n >>> 24, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join("."); }
  function mascara(p) { return p === 0 ? 0 : (0xFFFFFFFF << (32 - p)) >>> 0; }
  function bin(n) { var s = (n >>> 0).toString(2); while (s.length < 32) s = "0" + s; return s.replace(/(.{8})(?=.)/g, "$1."); }
  /* Acepta "192.168.1.10/24" o "192.168.1.10 255.255.255.0" */
  function parsea(txt) {
    txt = String(txt).trim(); var ip, p;
    var a = /^(\S+)\s*\/\s*(\d{1,2})$/.exec(txt), b = /^(\S+)\s+(\S+)$/.exec(txt);
    if (a) { ip = aInt(a[1]); p = +a[2]; if (p > 32) return { error: "El prefijo debe estar entre 0 y 32." }; }
    else if (b) { ip = aInt(b[1]); var m = aInt(b[2]); if (m === null) return { error: "Máscara no válida." }; var inv = (~m) >>> 0; if ((inv & (inv + 1)) !== 0 && inv !== 0xFFFFFFFF) return { error: "La máscara debe tener todos sus unos juntos a la izquierda." }; p = 32 - Math.round(Math.log2(inv + 1)); }
    else { ip = aInt(txt); if (ip === null) return { error: "Escribe una dirección como 192.168.1.10/24." }; p = 24; }
    if (ip === null) return { error: "Dirección IP no válida: cada número debe estar entre 0 y 255." };
    return calcula(ip, p);
  }
  function calcula(ip, p) {
    var m = mascara(p), red = (ip & m) >>> 0, bc = (red | (~m >>> 0)) >>> 0, total = Math.pow(2, 32 - p), util, pri, ult;
    if (p === 32) { util = 1; pri = ult = ip; } else if (p === 31) { util = 2; pri = red; ult = bc; } else { util = total - 2; pri = red + 1; ult = bc - 1; }
    return { ip: ip, prefijo: p, mascara: m, wildcard: (~m) >>> 0, red: red, broadcast: bc, primero: pri, ultimo: ult, total: total, utiles: util, clase: clase(ip), tipo: tipo(ip) };
  }
  function clase(ip) { var o = ip >>> 24; return o < 128 ? "A" : o < 192 ? "B" : o < 224 ? "C" : o < 240 ? "D (multicast)" : "E (reservada)"; }
  function tipo(ip) {
    var a = ip >>> 24, b = (ip >>> 16) & 255;
    if (a === 10) return "Privada (RFC 1918)"; if (a === 172 && b >= 16 && b <= 31) return "Privada (RFC 1918)"; if (a === 192 && b === 168) return "Privada (RFC 1918)";
    if (a === 127) return "Loopback"; if (a === 169 && b === 254) return "Link-local (APIPA)"; if (a === 100 && b >= 64 && b <= 127) return "CGNAT (RFC 6598)";
    if (a >= 224 && a <= 239) return "Multicast"; if (a === 0) return "Red 'esta red'"; if (a >= 240) return "Reservada"; return "Pública";
  }
  /* Divide una red en 2^k subredes iguales de prefijo p+k */
  function divide(red, p, nuevoP) {
    if (nuevoP <= p || nuevoP > 32) return []; var n = Math.pow(2, nuevoP - p), tam = Math.pow(2, 32 - nuevoP), out = [];
    if (n > 4096) return null;
    for (var i = 0; i < n; i++) out.push(calcula((red + i * tam) >>> 0, nuevoP)); return out;
  }
  /* VLSM: reqs = [{nombre, hosts}] en cualquier orden; asigna de mayor a menor dentro de red/p */
  function vlsm(red, p, reqs) {
    var base = red, fin = red + Math.pow(2, 32 - p), cur = base, out = [];
    var ord = reqs.map(function (r, i) { return { n: r.nombre, h: r.hosts, i: i }; }).sort(function (a, b) { return b.h - a.h || a.i - b.i; });
    for (var k = 0; k < ord.length; k++) {
      var need = ord[k].h + 2, bits = Math.max(2, Math.ceil(Math.log2(need))); if (ord[k].h <= 0) return { error: "Cada subred necesita al menos 1 host." };
      if (ord[k].h === 1 && false) bits = 1;
      var pr = 32 - bits, tam = Math.pow(2, bits); if (cur % tam) cur += tam - (cur % tam);
      if (cur + tam > fin) return { error: "No caben: las subredes pedidas necesitan más espacio que /" + p + "." };
      var c = calcula(cur >>> 0, pr); c.nombre = ord[k].n; c.pedidos = ord[k].h; out.push(c); cur += tam;
    }
    return { subredes: out, usado: cur - base, libre: fin - cur };
  }
  var API = { aInt: aInt, aIp: aIp, mascara: mascara, bin: bin, parsea: parsea, calcula: calcula, divide: divide, vlsm: vlsm };
  if (typeof module !== "undefined" && module.exports) module.exports = API; else raiz.Subredes = API;
})(typeof window !== "undefined" ? window : this);
