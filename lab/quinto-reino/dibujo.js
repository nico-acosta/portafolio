/* Quinto Reino: dibujo del mundo en pixelart. Todo se genera por código, sin imágenes. */
(function (raiz) {
"use strict";
const Q = raiz.QR, D = raiz.QD, TP = 8, W = Q.W, H = Q.H, T = Q.T;
const mk = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };
const PAL = { k: "#1a1720", w: "#f3ead6", g: "#8b8f96", G: "#5f646e", m: "#7a5230", M: "#54361f", a: "#e2b04a", r: "#b8452f", t: "#cbb48b", T: "#a58c62", n: "#3a3330", v: "#4f8a4a", s: "#e8b98d", b: "#4a6fa5", p: "#9b7650", P: "#6d4f33", o: "#e87a2c", y: "#ffd76a", h: "#c9ccd1", d: "#7c1f2b", D: "#a8323a" };
const SP = {
  casa: ["..CCC..", ".CCCCC.", "CCCCCCC", ".wwwww.", ".wmwnw.", ".wmwww."],
  casa2: ["...CC...", "..CCCC..", ".CCCCCC.", "CCCCCCCC", ".tttttt.", ".tnttmt.", ".tttTmt."],
  torre: ["h.h.h", "hhhhh", ".ggg.", ".gng.", ".ggg.", ".gGg.", ".ggg."],
  castillo: ["......a.........", "......CC........", "......CCC.......", "h.h...k...h.h...", "hhh..h.h..hhh...", "ggg.hhhhh.ggg...", "gng.ggggg.gng...", "gggggngnggggg...", "gGggggggggGgg...", "ggggggMMggggg...", "gggggMMMMgggg...", "GGGGGMMMMGGGG..."],
  carreta: ["....wwww...", "...wwwwww..", ".pp.wwwwww.", "ppp.mmmmmm.", ".pppmmmmmm.", ".p.p.k..k.."],
  mia: ["....aaaa...", "...aaCCaa..", ".pp.aaaaaa.", "ppp.mmmmmm.", ".pppmmmmmm.", ".p.p.k..k.."],
  soldado: ["..k.", ".s.h", "CCCh", ".C.h", ".n.."],
  bandido: ["...M...", "..MmM..", ".MmmmM.", "MmmnmmM", "MmnnnmM"],
  gente: [".s.", "tTt", ".T.", ".n."],
  inspector: [".kk.", ".s..", "kkkw", ".k..", ".k.."],
  perro: ["....pk", "pwwppp", ".pppp.", ".p..p."],
  lobo: ["....G.", "GGGGGG", "GGGG..", "G..G.."],
  ciervo: ["...m.m", "....m.", "ppppp.", "ppp...", "p.p..."],
  oveja: [".www.", "wwwwn", ".n.n."],
  oso: ["..MM.", "MMMMM", "MMMM.", "M..M."],
  ruina: ["g....g.", "g.g..g.", "gGg.gg.", "gGgGgg."],
  dragon0: ["d.........d...", "dd.......dd...", "ddd..D..ddd...", ".dddDDDddd....", "..DDDDDDDDD.D.", "DD.DDDDDDDDDaD", "...DDD..DD.DDD", "....D....D...."],
  dragon1: ["..............", ".....D........", "....DDD.......", "..DDDDDDDDD.D.", "DDdDDDDDdDDDaD", ".dddDDdddD.DDD", "ddd.....ddd...", "d.........d..."]
};
SP.rival = ["....bbbb...", "...bbbbbb..", ".PP.bbbbbb.", "PPP.MMMMMM.", ".PPPMMMMMM.", ".P.P.k..k.."];
SP.torreV = ["g.g.g", "ggggg", ".gGg.", ".gng.", ".gGg.", ".vgg.", ".ggv."];
SP.santuario = ["...h...", "..hhh..", ".hhhhh.", "hhhhhhh", ".h.a.h.", ".h.a.h.", "ggggggg"];
SP.cueva = ["..gGg...", ".gggGGg.", "ggnnnGGg", "gnnnnnGG", "gnnnnnnG"];
SP.tumba = ["..hhh..", ".hhghh.", ".hgggh.", ".hhghh.", ".hhghh.", "vhhhhhv"];
SP.mina = ["mmmmmmm", "mnnnnnm", "mnnannm", "mnnnnnm", "mngGgnm"];
SP.campamento = ["....t...", "...ttT..", "..ttnTT.", ".ttnnnTT", "o......."];
SP.circulo = ["..g..g..", "g......g", "........", "g......g", "..G..G.."];
SP.biblioteca = [".aaaaa.", "aaaaaaa", "g.g.g.g", "g.g.g.g", "g.g.g.g", "ggggggg"];
Object.assign(SP, {
  conejo: ["w.w.", ".tt.", "tttw"], jabali: [".MMM..", "MMMMMw", "MMMMn.", "M..M.."], caballo: ["....mm.", "....mmm", "pppppm.", "ppppp..", "p..p...", "p..p..."], castor: [".MMM..", "MMMMn.", "GMMM.."], zorro: ["....o.", "oooooo", "wooow.", "o..o.."], cuervo: ["n...n", ".nnn.", "..n.."],
  persona: [".MM.", ".ss.", "CCCC", ".CC.", ".n.n"], colono: ["...www...", "..wwwww..", "ptmmmmmt.", "pp.k.k.t."],
  coloso0: ["......gggg......", ".....gggggg.....", ".....gngnGg.....", "...ggggggGGgg...", "..ggggvvgGGGgg..", ".ggg.gvvgGG.GGg.", ".gg..ggggGG..GG.", ".gg..ggGGGG..GG.", ".gGg.gggGGG.GGG.", ".....ggg.GG.....", ".....ggg.GGG....", "....gggg.GGG....", "....ggGg........"],
  coloso1: ["......gggg......", ".....gggggg.....", ".....gngnGg.....", "...ggggggGGgg...", "..ggggvvgGGGgg..", ".ggg.gvvgGG.GGg.", ".gg..ggggGG..GG.", ".gg..ggGGGG..GG.", ".gGg.gggGGG.GGG.", ".....ggg.GG.....", "....gggg.GG.....", "....ggGg.GGG....", ".........GGG...."],
  musgo: ["v...v.v...v", ".vv.v.v.vv.", "...vvvvv...", "......vvv..", ".vvvvvvv...", "vvvyvvv....", "vvvvvyv....", "v.v..v.v...", "p.p..p.p..."],
  serp0: ["............vv..", "..vvv......vyvv.", ".vvvvv...vvvvvn.", "vv...vv.vvv.....", "v.....vvvv......"], serp1: ["............vv..", ".....vvv...vyvv.", "v...vvvvv.vvvvn.", "vv.vv...vvvv....", ".vvv....vv......"],
  dique: ["mMmmMm..", "MmMmmMmM", ".mMmMmm."], colmena: [".aa.", "aYYa".replace(/Y/g, "y"), "anna", ".aa."]
});
Object.assign(SP, {
  casaribera: ["..CCC..", ".CCCCC.", "CCCCCCC", ".hhnhh.", ".mmmmm.", ".m...m."], casa2ribera: ["...CC...", ".CCCCCC.", "CCCCCCCC", ".hnhhnh.", ".mmmmmm.", ".m.mm.m."],
  casacumbre: ["g.....g", "CCCCCCC", "ggggggg", "gngGgng", "gggMMgg", "gGgMMgg"], casa2cumbre: ["..CCCC..", ".CCCCCC.", "gggggggg", "gngGGgng", "ggGMMGgg", "gggMMggg"],
  casabosque: ["..vvv..", ".vCCCv.", "vCCCCCv", ".MmnmM.", ".MmmmM.", "..M.M.."], casa2bosque: ["...vv...", ".vvCCvv.", "vCCCCCCv", ".MmmnmM.", ".MmmmmM.", ".MM..MM."],
  casaviento: ["...k...", "..CwC..", ".CCwCC.", "CCwwwCC", "CwwnwwC"], casa2viento: ["...kk...", "..CwwC..", ".CCwwCC.", "CCwwwwCC", "CwwnnwwC"],
  templo: ["....C....", "...CCC...", "....h....", "...hhh...", "..hhhhh..", ".hhhhhhh.", ".h.hnh.h.", ".h.hnh.h.", "ggggggggg"]
});
/* lo que crece con los pueblos */
Object.assign(SP, {
  choza: ["..tt..", ".tTTt.", "tTTTTt", ".mnnm.", ".mnnm."],
  casa3: ["...CC...", "..CCCC..", ".CCCCCC.", "CCCCCCCC", ".wwwwww.", ".wnwwnw.", ".mmmmmm.", ".wnwwnw.", ".wwmmww."],
  casa3ribera: ["...CC...", ".CCCCCC.", "CCCCCCCC", ".hnhhnh.", ".hhhhhh.", ".hnhhnh.", ".mmmmmm.", ".m.mm.m."], casa3cumbre: ["..CCCC..", ".CCCCCC.", "gggggggg", "gngGGgng", "gggggggg", "gngGGgng", "ggGMMGgg", "gggMMggg"], casa3bosque: ["...vv...", "..vCCv..", ".vCCCCv.", "vCCCCCCv", ".MnmmnM.", ".MmmmmM.", ".MnmmnM.", ".MmMMmM.", ".MM..MM."], casa3viento: ["....k....", "...CwC...", "..CCwCC..", ".CCwwwCC.", "CCCwwwCCC", "CCwwnwwCC", "CwwwnwwwC"],
  escombro: [".....m.", ".g.mM..", "gGnGgm.", "GgGnGgG"], quemada: ["..n....", ".nMn.n.", "nM.nMnM", "MnnnMnn", ".nGnGn."], yerma: ["...v...", ".gv..g.", "vGgvgGv"],
  andamio: ["t.....t", "ttttttt", "t..h..t", "ttttttt", "t.hh..t", "t.hhh.t"],
  mpozo: ["mmmmm", "m...m", "m.h.m", "ggggg", "gbbbg", "gGGGg"], mherreria: ["....GG...", "....GG...", ".nnnnnn..", "nnnnnnnn.", ".gggggg..", ".goygGg..", ".gyogmg.."], mpuestos: [".rwrwr...bwbwb.", "rwrwrwr.bwbwbwb", "m.....m.m.....m", "mapavam.mrtyrtm", "mmmmmmm.mmmmmmm"], mposada: ["..rrrrrr....", ".rrrrrrrr.aa", "rrrrrrrrrraa", ".tttttttt.m.", ".tntyytnt.m.", ".tmmmmmmt...", ".tntMMtnt...", ".tttMMttt..."], mcorral: ["m..m..m..m", "mmmmmmmmmm", "m........m", "m........m", "mmmmmmmmmm", "m..m..m..m"], mvina: ["v.v.v.v.v", "dvdvdvdvd", "m.m.m.m.m", ".v.v.v.v.", "vdvdvdvdv", "m.m.m.m.m"],
  muelle: ["mmmmmmmmm", "MmMmMmMmM", "M...M...M", "M...M...M"], bote: ["...w..", "..ww..", "..www.", "mmmmmm", ".MMMM."], lapida: [".h.", "hhh", ".h.", ".h."],
  ocamino: ["...hhhhh...", ".hhgggghhh.", "hggGGGGgggh", "gg.......gg", "gg.......gg"], ogranero: ["...rrrr...", "..rrrrrr..", ".rrrrrrrr.", ".dwddddwd.", ".ddwddwdd.", ".dddwwddd.", ".ddwddwdd.", ".dwddddwd."], ohospital: ["...bbbbb...", "..bbbbbbb..", ".bbbbbbbbb.", ".wwwwrwwww.", ".wnwrrrwnw.", ".wwwwrwwww.", ".wnwwMwwnw.", ".wwwMMMwww."], oescuela: [".....a.....", "....mmm....", "....mam....", "..bbbbbbb..", ".bbbbbbbbb.", ".ttttttttt.", ".tnntMtnnt.", ".ttttMtttt."], opozo: ["..rrr..", ".rrrrr.", ".m...m.", ".m.h.m.", "ggggggg", "gbbbbbg", "gGGGGGg"], omercado: ["..aaaaaaaaa..", ".aawaawaawaa.", "aaaaaaaaaaaaa", ".m..m...m..m.", ".mrrm.v.mppm.", ".mmmmmmmmmmm."], oasilo: ["...G......", "..ooooooo.", ".ooooooooo", "ooooooooo.", ".ttttttt..", ".tyttmty..", ".ttttmtt.."], oestatua: ["..a..", ".hhh.", "..h..", ".hhhh", ".hh..", ".h.h.", "ggggg", "gGGGg"], omuralla: ["h.h.h.h", "ggggggg", "gGgngGg", "ggnnngg", "gGnnnGg"],
  tmuro: ["h.h.h", "hhhhh", "ggggg", ".ggg.", ".gng.", ".ggg.", ".gGg."], estaca: ["m.", "mM", "mM", "mM"], piedraM: ["h.h", "ggg", "gGg", "ggG"],
  castillo2: ["........a...........", "........CC..........", "........CCC.........", "..a.....k.....a.....", "..CC...h.h.h..CC....", "..k....hhhhh..k.....", "h.h.h..ggggg.h.h.h..", "hhhhh..gngng.hhhhh..", ".ggg...ggggg..ggg...", ".gng.h.h.h.h.hgng...", ".ggggggggggggggggg..", ".gGggnggggggnggGgg..", ".ggggggggMMgggggGg..", ".gGgggggMMMMggGggg..", ".GGGGGGGMMMMGGGGGG.."]
});
const cache = {};
function claro(hex, f) { const n = parseInt(hex.slice(1), 16), c = [n >> 16, (n >> 8) & 255, n & 255].map(v => Math.max(0, Math.min(255, Math.round(v * f)))); return "rgb(" + c.join() + ")"; }
function sprite(n, col, nv) { const k = n + (col || "") + (nv ? "*" : ""); if (cache[k]) return cache[k]; const m = SP[n], w = Math.max(...m.map(r => r.length)), c = mk(w, m.length), g = c.getContext("2d"); m.forEach((r, y) => { for (let x = 0; x < r.length; x++) { const p = r[x]; if (p === ".") continue; g.fillStyle = p === "C" ? (y > 1 && (x + y) % 3 === 0 ? claro(col || "#a55", .82) : col || "#a55") : PAL[p]; g.fillRect(x, y, 1, 1); } }); if (nv) for (let x = 0; x < w; x++) for (let y = 0; y < Math.min(5, m.length); y++) { const p = m[y][x]; if (!p || p === ".") continue; if ("CvtTroba".includes(p)) { g.fillStyle = (x + y) % 5 ? "#f3f7fa" : "#d5e0e8"; g.fillRect(x, y, 1, 1); if (m[y + 1] && "CvtTroba".includes(m[y + 1][x]) && (x * 3 + y) % 4) { g.fillStyle = "#e4ecf1"; g.fillRect(x, y + 1, 1, 1); } } break; } return cache[k] = c; }

/* iconos de bienes, 10x10 */
const IC = {
  trigo: ["....a.....", "...aya.a..", "....a.aya.", ".a.aya.a..", "aya.a.aya.", ".a.aya.a..", "..T.a.T...", "...TTT....", "....T.....", "....T....."],
  pan: ["..........", "...pppp...", "..pttttp..", ".pttpttpp.", ".ptpttptp.", "pttttttttp", "pttttttttp", "pPPPPPPPPp", ".pppppppp.", ".........."],
  pescado: ["..........", "...bbb....", "..bhhhb..b", ".bhhhhhbbb", "bnhhhhhhb.", "bhhhhhhhb.", ".bhhhhhbbb", "..bhhhb..b", "...bbb....", ".........."],
  madera: ["..........", "..mmmmmmm.", ".mPmmmmmmt", ".mmmmmmmtT", "..mmmmmmmt", ".mmmmmmm..", "mPmmmmmmt.", "mmmmmmmtT.", ".mmmmmmmt.", ".........."],
  hierro: ["..........", "..........", "...hhhhh..", "..hggggGh.", "..gggggGG.", ".hhhhhh.GG", "hgggggGh..", "ggggggGG..", "GGGGGGGG..", ".........."],
  herramientas: ["..gggg....", ".ggggggg..", ".gg.mm.gg.", "....mm....", "....mm....", "....mm....", "....mm....", "....mm....", "....mm....", ".........."],
  armas: ["........hh", ".......hhg", "......hhg.", ".....hhg..", "....hhg...", ".a.hhg....", "..ahg.....", "..ma......", ".m..a.....", "m........."],
  telas: ["..........", ".rrrrrrrr.", "rrDrrDrrrd", "rrrrrrrrdd", "rDrrDrrrd.", "wwwwwwwww.", "wtwwtwwwT.", "wwwwwwwwT.", ".........."],
  medicina: ["...mm.....", "...hh.....", "...hh.....", "..h..h....", ".hvvvvh...", ".hvyvvh...", ".hvvvvh...", ".hvvyvh...", "..hhhh....", ".........."],
  vino: ["....mm....", "....vv....", "....vv....", "...vvvv...", "..vdddDv..", "..vwwwwv..", "..vwddwv..", "..vwwwwv..", "..vddddv..", "...vvvv..."],
  sal: ["..........", "....ww....", "...wwww...", "...whww...", "..wwwwhw..", "..whwwww..", ".wwwwhwww.", ".whwwwwhw.", "hhhhhhhhhh", ".........."],
  joyas: ["..........", "..........", "..DDrDDD..", ".DrrDrrDd.", "DDDDDDDDDd", ".DrDDDrDd.", "..DrDDDd..", "...DrDd...", "....Dd....", ".........."],
  oro: ["..........", "...aaaa...", "..ayyyya..", ".ayyaayya.", ".ayayyaya.", ".ayayyaya.", ".ayyaayya.", "..ayyyya..", "...aaaa...", ".........."],
  tropa: ["....hh....", "...hhhh...", "...hssh...", "....ss..h.", "..gggggg h", ".ggagggg.h", ".gggggggsh", "...gggg..h", "...n..n..h", "...n..n..."]
};
const icos = {};
/* objetos únicos: 16x16 a partir de una receta corta (ver objetos.js). sil: solo la silueta, para lo que falta descubrir */
const CO = { a: "#e9b94f", A: "#a8742c", y: "#ffe98a", r: "#c8453b", R: "#7d2b33", b: "#4f86d0", B: "#2b4a86", c: "#9fe0f0", v: "#5fae5a", V: "#2f6b45", m: "#9a6238", M: "#5f3b26", g: "#9aa0ad", G: "#5d6374", h: "#c9d2dc", w: "#f6f1e4", W: "#d8cba8", n: "#2a2433", p: "#e7a48f", u: "#8e5cc2", U: "#523384", o: "#e8863a", t: "#3fb6a8" };
function receta(d) {
  const G = {}, px = (x, y, k) => { if (x < 0 || y < 0 || x > 15 || y > 15) return; if (k === ".") delete G[x + y * 16]; else G[x + y * 16] = k; };
  for (const q of d.split(" ")) { const [, k, esp, f, n] = /^([a-zA-Z.])(\|?)([rolp])(.+)$/.exec(q), [a, b, c, e] = n.split(",").map(Number), P = (x, y) => { px(x, y, k); if (esp) px(15 - x, y, k); };
    if (f === "p") P(a, b); if (f === "r") for (let y = b; y < b + e; y++) for (let x = a; x < a + c; x++) P(x, y);
    if (f === "o") for (let y = b; y < b + e; y++) for (let x = a; x < a + c; x++) { const u = (x + .5 - a - c / 2) / (c / 2), v = (y + .5 - b - e / 2) / (e / 2); if (u * u + v * v <= 1.02) P(x, y); }
    if (f === "l") { const m = Math.max(Math.abs(c - a), Math.abs(e - b)) || 1; for (let i = 0; i <= m; i++) P(Math.round(a + (c - a) * i / m), Math.round(b + (e - b) * i / m)); } }
  return G;
}
/* el arte de gente viva se compone solo: marco, cielo, suelo y una figura, según su número */
function vivoArte(z) { const r = n => { z = (z * 1664525 + 1013904223) >>> 0; return (z >>> 8) % n; }, e = t => t[r(t.length)], x = 4 + r(6); return `${e("amMgA")}r1,2,14,12 ${e("cbuotyG")}r2,3,12,7 ${e("vVoMAB")}r2,${8 + r(2)},12,4 ${e("ywor")}o${10 - r(8)},4,3,3 ` + ["Mr" + x + ",6,3,5 rr" + (x - 1) + ",5,5,1", "po" + x + ",5,3,3 " + e("rbuV") + "r" + x + ",8,3,4", "Vo" + (x - 1) + ",4,5,5 Mr" + (x + 1) + ",9,1,3", "wo" + (x - 1) + ",7,6,3 wr" + (x + 3) + ",5,2,3 nr" + x + ",10,1,2 nr" + (x + 3) + ",10,1,2"][r(4)]; }
function objeto(o, sil) {
  const cl = "o" + o.id + (sil ? "s" : ""); if (icos[cl] && icos[cl][0] === o.n) return icos[cl][1]; const G = receta(o.d || vivoArte(o.z || 1)), c = mk(16, 16), g = c.getContext("2d");
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const k = G[x + y * 16]; if (k) g.fillStyle = sil ? "#3a394d" : CO[k]; else if (!sil && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(v => x + v[0] >= 0 && x + v[0] < 16 && G[x + v[0] + (y + v[1]) * 16])) g.fillStyle = "#0e0d15"; else continue; g.fillRect(x, y, 1, 1); if (k && !sil && !G[x + (y + 1) * 16]) { g.fillStyle = "rgba(20,10,40,.28)"; g.fillRect(x, y, 1, 1); } }
  icos[cl] = [o.n, c.toDataURL()]; return icos[cl][1];
}
function icono(b) { if (!icos[b]) { const c = mk(10, 10), g = c.getContext("2d"); IC[b].forEach((r, y) => { for (let x = 0; x < r.length; x++) if (PAL[r[x]]) { g.fillStyle = PAL[r[x]]; g.fillRect(x, y, 1, 1); } }); icos[b] = c.toDataURL(); } return icos[b]; }

/* ---------- terreno ---------- */
const rn = (x, y, k) => { let n = Math.imul(x, 73856093) ^ Math.imul(y, 19349663) ^ Math.imul(k + 7, 83492791); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
const PASTO = [["#7fae55", "#76a44d", "#8bb961"], ["#8aa84a", "#80a044", "#96b355"], ["#a89c4c", "#9d9246", "#b6a957"], ["#d3dcdf", "#c8d3d8", "#dfe6e8"]];
const ARBOL = [["#3f7a45", "#2f6238"], ["#386f3f", "#2a5833"], ["#c0702f", "#96502a"], ["#5f7f74", "#dfe8ea"]];
const TRIG = [["#8dae4f", "#9fc05a"], ["#cfa83f", "#e0bc52"], ["#e2b84c", "#f0cf6e"], ["#b9b3a0", "#cfcabb"]];
let tierra, gt, front, gf, est = -1;
function iniciar() { tierra = mk(W * TP, H * TP); gt = tierra.getContext("2d"); front = mk(W * TP, H * TP); gf = front.getContext("2d"); est = -1; }
function base(t, e, x, y) { const P = PASTO[e]; switch (t) { case T.MAR: return ["#1d4a66", "#1f4e6b", "#1b4661"]; case T.COSTA: return ["#357a92", "#3a8299", "#31738b"]; case T.ARENA: return ["#d9c58d", "#d2bd82", "#e2d09c"]; case T.NIEVE: return ["#dde6ea", "#d1dce2", "#eaf0f2"]; case T.DESIERTO: return ["#d9b06c", "#d0a561", "#e2bd7d"]; case T.PANTANO: return e === 3 ? ["#a9b6b0", "#9aa9a2", "#b8c4be"] : ["#5e7a4e", "#546f49", "#6a8857"]; case T.RIO: return e === 3 ? ["#7fb0c4", "#8dbccd", "#74a5ba"] : ["#3f86a3", "#4790ad", "#3a7d99"]; case T.COLINA: return e === 3 ? P : ["#93985c", "#8a8f54", "#9fa468"]; case T.MONTE: return e === 3 ? ["#a9b0b6", "#9ba3aa", "#b9c0c5"] : ["#8c8a80", "#807e75", "#98968c"]; default: return P; } }
function tile(i) {
  const S = Q.S, x = i % W, y = (i / W) | 0, t = S.ter[i], e = est, X = x * TP, Y = y * TP, r = rn(x, y, 1), b = base(t, e, x, y), so = S.sobre[i];
  gt.fillStyle = b[0]; gt.fillRect(X, Y, TP, TP);
  const px = (c, a, d, w, h) => { gt.fillStyle = c; gt.fillRect(X + a, Y + d, w || 1, h || 1); };
  for (let k = 0; k < 4; k++) px(b[1 + (k & 1)], (rn(x, y, k + 3) * 7) | 0, (rn(x, y, k + 13) * 7) | 0, 2, 1);
  if (t === T.TRIGO) { const c = TRIG[e]; px(c[0], 0, 0, 8, 8); for (let k = 0; k < 8; k += 2) { px(c[1], k, 0, 1, 8); if ((x + y) % 2) px(c[1], 0, k, 8, 1); } px("#7a5f35", 0, 7, 8, 1); }
  else if (t === T.QUEMADO) { px("#3b322d", 0, 0, 8, 8); px("#2a2320", 1, 2, 3, 1); px("#514640", 4, 5, 3, 1); px("#241e1b", 5, 1, 1, 3); }
  else if (t === T.TALADO && !so) { for (const [a, d] of [[1, 1], [5, 3], [2, 5]]) { px("#5b4128", a, d + 1, 2, 1); px("#c79a62", a, d, 2, 1); } if (r > .6) px("#4f8a4a", 5, 0, 1, 2); }
  else if (t === T.LAVA) { px("#e2572b", 0, 0, 8, 8); px("#ffb13d", (r * 5) | 0, 2, 3, 1); px("#ffe98a", (rn(x, y, 4) * 6) | 0, 5, 2, 1); px("#3a2622", (rn(x, y, 6) * 5) | 0, 0, 3, 1); px("#3a2622", (rn(x, y, 7) * 5) | 0, 7, 3, 1); }
  else if (t === T.BASALTO) { px("#4a474c", 0, 0, 8, 8); px("#38363b", 1, 2, 3, 2); px("#5d5a60", 5, 4, 2, 2); px("#2c2a2f", 3, 6, 3, 1); if (r > .7) px("#5f8f4e", 2, 5, 1, 1); }
  else if (t === T.INUNDADO) { px("#6d8a86", 0, 0, 8, 8); px("#84a09a", 1, 2, 4, 1); px("#59756f", 3, 5, 4, 1); if (r > .5) px("#7d9a5a", 6, 1, 1, 2); }
  else if (t === T.SECO) { px("#c9b076", 0, 0, 8, 8); px("#ab9159", 1, 1, 1, 3); px("#ab9159", 2, 4, 3, 1); px("#ab9159", 5, 2, 1, 2); px("#dcc58c", 4, 6, 2, 1); }
  else if (t === T.BOSQUE && !so) { const c = ARBOL[e]; for (const [a, d] of [[0, 1], [4, 0], [2, 4]]) { const o = r > .5 ? 1 : 0; px("#4a3523", a + 1 + o, d + 3, 1, 1); if (e === 3) { px(c[0], a + o - 0, d, 3, 3); px(c[1], a + o, d, 3, 1); } else { px(c[1], a + o, d, 3, 3); px(c[0], a + o, d, 2, 2); } } }
  else if (t === T.COLINA && !so) { const a = r * 3 | 0, d = rn(x, y, 5) * 3 | 0; if (rn(x, y, 6) > .35) { px("#777b4b", a, d + 4, 6, 1); px(b[2], a + 1, d + 2, 4, 2); px(b[2], a + 2, d + 1, 2, 1); if (e === 3) px("#eef3f5", a + 2, d + 1, 2, 1); } if (rn(x, y, 8) > .8) px("#6d7a45", 6 - a, 6, 2, 1); }
  else if (t === T.MONTE) { /* cumbres sueltas y de distinto alto, para que la cordillera no parezca una grilla */ if ((x + (y >> 0) * 2 + (r * 2 | 0)) % 3 !== 1) { const al = 6 + (r * 5 | 0), a = (rn(x, y, 9) * 3 | 0) - 1; for (let k = 0; k < al; k++) { const an = 1 + k * 1.25 | 0, Y0 = 8 - al + k, c = 3 + a - (an >> 1); px("#a9a69b", c, Y0, Math.ceil(an / 2), 1); px("#64625c", c + Math.ceil(an / 2), Y0, an - (an >> 1) + 1, 1); if (al > 7 && k < 3 || e === 3 && k < 5) { px("#f4f7f8", c, Y0, Math.ceil(an / 2), 1); px("#cfd8dd", c + Math.ceil(an / 2), Y0, Math.max(1, an >> 1), 1); } } } else { px("#75736b", 1, 3, 3, 2); px("#a09d92", 1, 3, 2, 1); px("#6a6861", 5, 6, 2, 1); } }
  else if (t === T.PANTANO) { px("#3f6470", 1, 4, 4, 2); px("#7d9a5a", 6, 1, 1, 3); px("#7d9a5a", 5, 2, 1, 2); }
  else if (t === T.DESIERTO && r > .9) { px("#5f8a4a", 3, 2, 1, 5); px("#5f8a4a", 2, 3, 1, 2); px("#5f8a4a", 4, 4, 2, 1); }
  else if (t === T.PASTO && S.fert && e < 3 && (S.fert[i] >= 18 || S.fert[i] < 5)) { const f = S.fert[i]; if (f < 5) { px("#b3a65c", 0, 0, 8, 8); px("#a39650", 2, 2, 2, 1); px("#c2b56b", 5, 5, 2, 1); } else { px(e === 2 ? "#8f9a45" : "#5f9a45", 0, 0, 8, 8); px(e === 2 ? "#9ea84f" : "#6eab50", 1, 1, 2, 2); px(e === 2 ? "#83903f" : "#548c3d", 4, 4, 3, 1); if (f > 25) { px("#f2efe2", 2, 5); px("#e8a6c0", 5, 2); px("#ffd76a", 6, 6); px("#c9a2ec", 1, 2); } else if (r > .5) px("#ffd76a", 3, 3); } }
  else if (t === T.PASTO && e < 2 && r > .82) { px(e ? "#e7d36a" : "#e8a6c0", 2, 3); px("#f2efe2", 5, 5); }
  else if (t === T.COSTA) { for (const [dx, dy, a, d, w, h] of [[1, 0, 7, 0, 1, 8], [-1, 0, 0, 0, 1, 8], [0, 1, 0, 7, 8, 1], [0, -1, 0, 0, 8, 1]]) { const q = Q.idx(x + dx, y + dy); if (S.ter[q] > T.COSTA && S.ter[q] !== T.RIO) px("#a8d4d6", a, d, w, h); } }
  if (so) { const c = so === 4 ? e === 3 ? "#c9cdd2" : "#a9a79f" : so === 2 ? "#8a6138" : so === 3 ? "#2f2722" : e === 3 ? "#b3a58c" : "#b89a68"; const v = (dx, dy) => { const X2 = x + dx, Y2 = y + dy; return X2 >= 0 && Y2 >= 0 && X2 < W && Y2 < H && (S.sobre[Q.idx(X2, Y2)] || S.pueblos.some(p => p.x === X2 && p.y === Y2)); };
    if (so === 3) { px(c, 0, 1, 2, 2); px(c, 6, 5, 2, 2); } else { px(c, 3, 3, 3, 3); if (v(1, 0)) px(c, 5, 3, 3, 3); if (v(-1, 0)) px(c, 0, 3, 3, 3); if (v(0, 1)) px(c, 3, 5, 3, 3); if (v(0, -1)) px(c, 3, 0, 3, 3); for (const [dx, dy, a, d] of [[1, 1, 5, 5], [-1, -1, 1, 1], [1, -1, 5, 1], [-1, 1, 1, 5]]) if (v(dx, dy) && !v(dx, 0) && !v(0, dy)) { px(c, a, d, 2, 2); px(c, dx > 0 ? 6 : 0, dy > 0 ? 6 : 0, 2, 2); } if (so === 4) { for (let k = 0; k < 5; k++) { const a = 2 + (rn(x, y, k + 40) * 4 | 0), d = 2 + (rn(x, y, k + 50) * 4 | 0); px(k & 1 ? "#8b8a84" : "#c3c1b8", a, d, 1, 1); } } if (so === 2) { px("#5f4022", 2, 2, 5, 1); px("#5f4022", 2, 6, 5, 1); } } }
}
function todo() { est = Q.estacion(); for (let i = 0; i < Q.N; i++) tile(i); }
function colorReino(k) { if (Q.S && Q.S.reinos[k] && Q.S.reinos[k].yo) return "#e9b94f"; return D.COLORES[k % D.COLORES.length]; }
function fronteras() {
  const S = Q.S; gf.clearRect(0, 0, W * TP, H * TP); const de = i => { const s = S.pueblos[S.dom[i]]; return s && !s.ruina ? s.k : -1; };
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const i = Q.idx(x, y), k = de(i); if (k < 0) continue; const c = colorReino(k); gf.fillStyle = c; gf.globalAlpha = .11; gf.fillRect(x * TP, y * TP, TP, TP); gf.globalAlpha = .8; if (de(i + 1) !== k) gf.fillRect(x * TP + 7, y * TP, 1, TP); if (de(i - 1) !== k) gf.fillRect(x * TP, y * TP, 1, TP); if (de(i + W) !== k) gf.fillRect(x * TP, y * TP + 7, TP, 1); if (de(i - W) !== k) gf.fillRect(x * TP, y * TP, TP, 1); }
  gf.globalAlpha = 1; S.sucio = false;
}
function refrescar() { const S = Q.S; if (est !== Q.estacion()) { todo(); S.repinta = []; } if (S.repinta && S.repinta.length) { S.repinta.forEach(tile); S.repinta = []; } if (S.sucio) { fronteras(); todo(); } }

/* ---------- un pueblo, pieza por pieza ---------- */
const NOMC = ["choza", "casa", "casa2", "casa3"], OBS = { camino: "ocamino", granero: "ogranero", hospital: "ohospital", muralla: "omuralla", escuela: "oescuela", pozo: "opozo", mercado: "omercado", asilo: "oasilo", estatua: "oestatua" };
function pintaPueblo(g, pon, s, x, y, F, quieto, z) {
  const S = Q.S, Z = raiz.QZ, d = S.dia, nv = est === 3, col = colorReino(s.k), cu = s.cul && raiz.QC ? raiz.QC.cul(s) : "", suf = cu && cu !== "valle" ? cu : "", l = Z.lotes(s), ps = [], et = s.et || 0, cap = !s.ruina && S.reinos[s.k].cap === s.id, h = s.hit || {}, viv = [];
  const p = (dy, f) => ps.push([dy, f]), sp = (n, c, a, b) => { const q = sprite(n, c, nv); g.drawImage(q, Math.round(x + a - q.width / 2), Math.round(y + b - q.height + 3)); };
  if (s.ruina) { let n = 0; for (const c of s.ca || []) { if (c[0] === 5 || !l[c[3]]) continue; n++; const [a, b] = l[c[3]]; p(b, () => sp(d - c[1] > 260 ? "yerma" : "escombro", "", a, b)); } p(0, () => sp("ruina", "", 0, 0)); if (n < 3) { p(4, () => sp("ruina", "", 8, 4)); p(-3, () => sp("yerma", "", -9, -3)); } ps.sort((a, b) => a[0] - b[0]).forEach(q => q[1]()); return; }
  /* suelo pisado: mientras más grande, más plaza */
  g.fillStyle = nv ? "rgba(196,188,172,.75)" : "rgba(184,154,104,.55)"; for (const c of s.ca || []) if (c[0] < 3 && l[c[3]]) { const [a, b] = l[c[3]], m = Math.hypot(a, b); g.fillRect(Math.round(x + a - 4), Math.round(y + b + 2), 8, 2); for (let k = 5; k < m; k += 4) g.fillRect(Math.round(x + a * k / m) - 1, Math.round(y + b * k / m) + 1, 2, 2); }
  if (et > 1) { g.fillStyle = et > 2 ? nv ? "#d5d9dd" : "#b3b0a6" : nv ? "#cfc7b8" : "#c2a878"; const w = et > 2 ? 15 : 12; for (let k = -5; k <= 6; k++) { const an = Math.round(Math.sqrt(1 - (k / 7) * (k / 7)) * w); g.fillRect(Math.round(x) - an, Math.round(y) + k + 1, an * 2, 1); } if (et > 2) { g.fillStyle = "rgba(90,88,84,.35)"; for (let k = 0; k < 16; k++) g.fillRect(Math.round(x - 12 + rn(s.id, k, 3) * 24), Math.round(y - 3 + rn(s.id, k, 4) * 9), 2, 1); } }
  /* casas */
  for (const c of s.ca || []) { const q = l[c[3]]; if (!q || c[0] === 5) continue; const [a, b] = q, n = NOMC[c[2]] || "casa", nm = SP[n + suf] ? n + suf : n; if (c[0] === 1) viv.push(q); p(b, () => {
    if (c[0] === 4) return sp(d - c[1] > 160 ? "yerma" : "escombro", "", a, b); if (c[0] === 3) { sp("quemada", "", a, b); if (d - c[1] < 14) { g.fillStyle = "rgba(60,55,55,.5)"; const f = F % 4; g.fillRect(x + a + (f & 1), y + b - 6 - f * 2, 2, 2); } return; }
    if (c[0] === 0) return sp("andamio", "", a, b); sp(nm, c[0] === 2 ? "#6f6a66" : col, a, b); if (c[0] === 2) { g.fillStyle = "rgba(24,20,30,.42)"; const w = sprite(nm, "", nv).width; g.fillRect(Math.round(x + a - w / 2) + 1, Math.round(y + b) - 1, w - 2, 3); } }); }
  /* centro */
  p(1, () => cap ? sp(et > 2 ? "castillo2" : "castillo", col, 1, 2) : et ? sp("torre", col, 0, 1) : (() => { g.fillStyle = "#5f646e"; g.fillRect(x - 2, y + 1, 5, 1); g.fillStyle = F & 1 ? "#ffb13d" : "#e87a2c"; g.fillRect(x - 1, y - 1, 2, 2); g.fillStyle = "#1a1720"; g.fillRect(x + 5, y - 9, 1, 11); g.fillStyle = col; g.fillRect(x + 6, y - 9, 5, 3); })());
  /* lo que aparece alrededor */
  if (h.pozo) p(h.pozo.y, () => sp("mpozo", "", h.pozo.x, h.pozo.y)); for (const k of ["herreria", "puestos", "posada", "vina"]) if (h[k]) p(h[k].y, () => { sp("m" + k, "", h[k].x, h[k].y); if (k === "herreria" && !quieto) { g.fillStyle = "rgba(70,66,70,.55)"; const f = (F + s.id) % 5; g.fillRect(Math.round(x + h[k].x + f * .6), Math.round(y + h[k].y - 6 - f * 2), 2, 2); } });
  if (h.corral) p(h.corral.y, () => { sp("mcorral", "", h.corral.x, h.corral.y); for (let k = 0; k < 3; k++) { g.fillStyle = "#f3ead6"; g.fillRect(Math.round(x + h.corral.x - 3 + ((k * 3 + (F >> 2) + s.id) % 7)), Math.round(y + h.corral.y - 1 + (k & 1)), 2, 1); } });
  if (h.molino) p(h.molino.y, () => { const a = Math.round(x + h.molino.x), b = Math.round(y + h.molino.y); g.fillStyle = "#e6dcc4"; g.fillRect(a - 2, b - 7, 5, 9); g.fillStyle = "#cbb48b"; g.fillRect(a + 1, b - 7, 2, 9); g.fillStyle = nv ? "#f3f7fa" : "#7a5230"; g.fillRect(a - 3, b - 9, 7, 2); g.fillStyle = "#3a3330"; g.fillRect(a, b, 2, 2); g.fillStyle = "#f6f1e4"; const w = (quieto ? 0 : F + s.id) & 1; for (let k = 1; k < 6; k++) for (const [u, v] of w ? [[1, 1], [-1, 1], [1, -1], [-1, -1]] : [[1, 0], [-1, 0], [0, 1], [0, -1]]) g.fillRect(a + Math.round(u * k * (w ? .75 : 1)), b - 6 + Math.round(v * k * (w ? .75 : 1)), 1, 1); });
  if (h.muelle) p(h.muelle.y - 3, () => { sp("muelle", "", h.muelle.x, h.muelle.y); for (let k = 0; k < Math.min(3, et); k++) { const t = quieto ? 0 : Math.sin((F * .09 + k * 2 + s.id)) * 5; sp("bote", "", h.muelle.x + (k - 1) * 9 + t, h.muelle.y + 5 + k * 2); } });
  if (h.templo && raiz.QC) { const f = raiz.QC.feDe(s.templo); if (f) p(h.templo.y, () => sp("templo", f.col, h.templo.x, h.templo.y)); }
  const tu = Math.min(16, Math.floor((s.tum || 0) / 14)); if (tu) { const a0 = Z.hz(s.sem % 9999, 5, 9) * 6.283, r = Z.radio(s) + 15, a = Math.cos(a0) * r * 1.15, b = Math.sin(a0) * r * .82; p(b, () => { for (let k = 0; k < tu; k++) sp("lapida", "", a + (k % 5) * 4 - 8, b + (k / 5 | 0) * 4 + (k & 1)); }); }
  /* obras, tuyas o de la corona */
  for (const o of S.obras || []) if (o.s === s.id && o.px !== undefined) p(o.py, () => { if (o.e === "caida") sp("escombro", "", o.px, o.py), sp("escombro", "", o.px + 6, o.py + 2); else if (o.e === "obra") sp("andamio", "", o.px - 2, o.py), sp("andamio", "", o.px + 4, o.py + 1); else { sp(OBS[o.t], "", o.px, o.py); if (o.cal < .5 && o.vista) { g.fillStyle = "#1a1720"; g.fillRect(x + o.px, y + o.py - 4, 1, 4); g.fillRect(x + o.px + 1, y + o.py - 2, 1, 2); } } });
  /* muros: empalizada, piedra y torres. Quedan abiertos donde pasa un camino */
  if (s.muro) { const ot = S.pueblos.filter(o => o !== s && !o.ruina && Math.abs(o.x - s.x) < 14 && Math.abs(o.y - s.y) < 14).map(o => [(o.x - s.x) * 8, (o.y - s.y) * 8]), r = s.mr || 18, n = Math.round(r * 1.9), nm = s.muro > 1 ? "piedraM" : "estaca"; for (let k = 0; k < n; k++) { const a = k / n * 6.283, u = Math.cos(a) * r * 1.18, v = Math.sin(a) * r * .84, tx = s.x + Math.round(u / 8), ty = s.y + Math.round(v / 8), q = Q.idx(Math.max(0, Math.min(W - 1, tx)), Math.max(0, Math.min(H - 1, ty))); if (S.sobre[q] || S.orig[q] <= T.COSTA || S.orig[q] === T.RIO || ot.some(o => Math.hypot(o[0] - u, o[1] - v) < 24)) continue; if (s.muro > 2 && k % Math.round(n / 8) === 0) p(v + 2, () => sp("tmuro", "", u, v + 1)); else p(v + 1, () => sp(nm, "", u, v)); } }
  /* gente en la calle y humo: menos cuando hay hambre o peste */
  if (!quieto && viv.length > 1) { if (z >= 1.2) { const n = s.peste ? 0 : Math.min(9, Math.round(viv.length / 3)); for (let k = 0; k < n; k++) { const A = viv[(k * 7 + s.id) % viv.length], C2 = viv[(k * 11 + 3 + s.id) % viv.length], t = ((F * .5 + k * 9) % 46) / 46, m = t < .5 ? t * 2 : 2 - t * 2, a = m < .5 ? A[0] * (1 - m * 2) : C2[0] * (m * 2 - 1), b = (m < .5 ? A[1] * (1 - m * 2) : C2[1] * (m * 2 - 1)) + 4; p(b, () => { g.fillStyle = "#e8b98d"; g.fillRect(Math.round(x + a), Math.round(y + b) - 2, 1, 1); g.fillStyle = ["#b8452f", "#4a6fa5", "#e2b04a", "#6d8f3c", "#8e5cc2"][k % 5]; g.fillRect(Math.round(x + a), Math.round(y + b) - 1, 1, 2); }); } }
    const hu = s.hambre > .2 ? 1 : Math.min(6, 1 + (viv.length / 5 | 0)); p(99, () => { g.fillStyle = "rgba(232,232,232,.45)"; for (let k = 0; k < hu; k++) { const q = viv[(k * 5 + 1) % viv.length], f = (F + k * 3) % 7; g.fillRect(Math.round(x + q[0] + f * .5), Math.round(y + q[1] - 6 - f * 1.3), 2, 2); } }); }
  if (s.fi && s.fi.h > d) p(98, () => { for (let k = 0; k < 9; k++) { g.fillStyle = ["#ffd76a", "#f08bb0", "#8cb8e8", "#8fce7a"][(k + F) & 3]; const a = k * .7; g.fillRect(x + Math.cos(a) * 17, y + Math.sin(a) * 12 - 2, 2, 2); } });
  if (s.le < 25 && z >= 1.2) p(97, () => { g.fillStyle = "#1a1720"; g.fillRect(x + 9, y - 15, 1, 8); g.fillStyle = F & 1 ? "#8a3a30" : "#7e3427"; g.fillRect(x + 10, y - 15, 4, 2); g.fillRect(x + 10, y - 12, 2, 1); });
  ps.sort((a, b) => a[0] - b[0]).forEach(q => q[1]());
}
/* ---------- cuadro ---------- */
const EDB = [["molino", "ogranero"], ["mercado", "mpuestos"], ["posada", "mposada"], ["herreria", "mherreria"], ["botica", "ohospital"], ["sala", "oescuela"], ["vina", "mvina"], ["establo", "mcorral"], ["cuartel", "omuralla"]];
const casasDe = {};
function casas(s) { const n = Math.min(16, 2 + Math.floor(s.pop / 26)), k = s.sem + ":" + n; if (casasDe[k]) return casasDe[k]; const r = [], cap = s.cap0; for (let i = 0; i < n; i++) { const a = i * 2.4 + rn(s.sem % 9999, i, 2), d = 5 + Math.sqrt(i + (cap ? 1.6 : 0)) * 4.4; r.push([Math.round(Math.cos(a) * d * 1.15), Math.round(Math.sin(a) * d * .8), rn(i, s.sem % 9999, 4) > .6 ? "casa2" : "casa"]); } r.sort((a, b) => a[1] - b[1]); return casasDe[k] = r; }
let fx = [];
function cuadro(g, cam, w, h, alfa, ms, sel, quieto) {
  const S = Q.S, z = cam.z; refrescar(); while (S.cambios.length) { const c = S.cambios.shift(); fx.push({ x: c.x, y: c.y, t: c.t, i: ms }); }
  g.fillStyle = "#1d4a66"; g.fillRect(0, 0, w, h); g.save(); g.translate(Math.round(w / 2 - cam.x * z), Math.round(h / 2 - cam.y * z)); g.scale(z, z); g.imageSmoothingEnabled = z < 1;
  const vx = cam.x - w / 2 / z, vy = cam.y - h / 2 / z, vw = w / z, vh = h / z, ve = (x, y, m) => x > vx - m && y > vy - m && x < vx + vw + m && y < vy + vh + m;
  const sx = Math.max(0, Math.floor(vx)), sy = Math.max(0, Math.floor(vy)), sw = Math.min(W * TP - sx, Math.ceil(vw) + 2), sh = Math.min(H * TP - sy, Math.ceil(vh) + 2);
  if (sw > 0 && sh > 0) { g.drawImage(tierra, sx, sy, sw, sh, sx, sy, sw, sh); g.drawImage(front, sx, sy, sw, sh, sx, sy, sw, sh); }
  const F = quieto ? 0 : Math.floor(ms / 260);
  /* olas */
  if (z >= 1) { g.fillStyle = "rgba(190,226,232,.35)"; for (let y = Math.max(0, vy / TP | 0); y < Math.min(H, (vy + vh) / TP + 1); y++) for (let x = Math.max(0, vx / TP | 0); x < Math.min(W, (vx + vw) / TP + 1); x++) { const t = S.ter[y * W + x]; if (t < 2 && rn(x, y, 21 + (F + ((x * 7 + y * 3) % 5) >> 2) % 6) > .9) g.fillRect(x * TP + 2, y * TP + 4, 4, 1); } }
  /* agua sucia, diques, colmenas y lo que queda en el suelo */
  for (const q in S.agua || {}) { const x = q % W * TP, y = ((q / W) | 0) * TP; if (!ve(x, y, 10)) continue; g.fillStyle = "rgba(96,104,44," + Math.min(.6, .14 + S.agua[q].n / 130) + ")"; g.fillRect(x, y, TP, TP); }
  for (const q in S.lava || {}) if ((F + +q) % 5 === 0) { const x = q % W * TP, y = ((q / W) | 0) * TP; if (ve(x, y, 10)) { g.fillStyle = "#ffe98a"; g.fillRect(x + 2, y + 3, 3, 1); } }
  for (const q in S.diques || {}) { const x = q % W * TP, y = ((q / W) | 0) * TP; if (ve(x, y, 10)) g.drawImage(sprite("dique"), x, y + 3); }
  if (z >= 1.3) for (const c of S.colmenas || []) if (c.n > .2) { const x = c.x * TP, y = c.y * TP; if (ve(x, y, 10)) { g.drawImage(sprite("colmena"), x + 2, y + 1); if (F % 2) { g.fillStyle = "#ffd76a"; g.fillRect(x + (F % 7), y - 1, 1, 1); } } }
  for (const q in S.cad || {}) { const c = S.cad[q], x = q % W * TP, y = ((q / W) | 0) * TP; if (!ve(x, y, 10)) continue; const n = Math.min(6, 1 + c.n / 7), h = c.e > 24; for (let k = 0; k < n; k++) { const a = (rn(+q, k, 1) * 6) | 0, b = 1 + (rn(+q, k, 2) * 6) | 0; g.fillStyle = h ? "#e6dfcb" : k & 1 ? "#5a4640" : "#6f4a44"; g.fillRect(x + a, y + b, h ? 2 : 3, 1); if (h) { g.fillStyle = "#8f8874"; g.fillRect(x + a + 1, y + b + 1, 1, 1); } } if (c.e > 9 && c.e < 55 && c.n > 6) { g.fillStyle = "rgba(150,170,70,.5)"; g.fillRect(x + (F + +q) % 7, y - 2 - (F % 3), 2, 1); } }
  if (capa) pintaCapa(g, S, vx, vy, vw, vh);
  /* fuego */
  for (const q in S.fuego) { const x = q % W * TP, y = ((q / W) | 0) * TP; if (!ve(x, y, 10)) continue; const f = (F + +q) % 3; g.fillStyle = "#e2572b"; g.fillRect(x + 1, y + 2 + f, 6, 5 - f); g.fillStyle = "#ffb13d"; g.fillRect(x + 2, y + 1 + f, 3, 5 - f); g.fillStyle = "#ffe98a"; g.fillRect(x + 3, y + 4, 2, 2); g.fillStyle = "rgba(60,55,55,.4)"; g.fillRect(x + 2 + f, y - 4 - f * 2, 3, 3); }
  const P = S.P, lx = e => ((e.px + (e.x - e.px) * alfa) + .5) * TP, ly = e => ((e.py + (e.y - e.py) * alfa) + .5) * TP;
  const pon = (n, col, x, y, inv) => { const s = sprite(n, col); x = Math.round(x - s.width / 2); y = Math.round(y - s.height + 3); if (inv) { g.save(); g.translate(x + s.width, y); g.scale(-1, 1); g.drawImage(s, 0, 0); g.restore(); } else g.drawImage(s, x, y); };
  /* ruta del jugador */
  if (P && P.r) { g.fillStyle = "#fff3c4"; for (let k = P.i; k < P.r.length; k += 1) { const q = P.r[k]; g.fillRect(q % W * TP + 3, ((q / W) | 0) * TP + 3, 2, 2); } }
  /* pueblos */
  const cosas = [];
  for (const s of S.pueblos) { const x = (s.x + .5) * TP, y = (s.y + .5) * TP; if (ve(x, y, 40)) cosas.push([y, () => {
    pintaPueblo(g, pon, s, x, y, F, quieto, z);
  }]); }
  if (P && P.base) { const b = P.base, x = (b.x + .5) * TP, y = (b.y + .5) * TP; cosas.push([y, () => { const pb = b.gente ? Object.values(b.gente).reduce((a, v) => a + v, 0) : 8, et = b.et || 0, n = Math.min(16, Math.ceil(pb / 4)); if (b.obra) { g.fillStyle = "#cbb48b"; g.fillRect(x + 11, y - 5, 1, 9); g.fillRect(x + 17, y - 5, 1, 9); g.fillRect(x + 10, y - 3, 9, 1); g.fillRect(x + 10, y + 1, 9, 1); } if (!et) { for (let k = 0; k < Math.min(4, 1 + n); k++) pon("campamento", "", x + [-8, 8, -2, 2][k], y + [1, 0, -7, 8][k]); if (pb) { g.fillStyle = F & 1 ? "#ffb13d" : "#e87a2c"; g.fillRect(x - 1, y - 1, 2, 3); } g.fillStyle = "#e2b04a"; g.fillRect(x + 1, y - 13, 5, 3); g.fillStyle = "#1a1720"; g.fillRect(x, y - 13, 1, 9); return; } if (b.ed.muralla) { g.fillStyle = "#9a9da3"; const r = 13 + n * .5; for (let k = 0; k < 30; k++) { const a = k / 30 * 6.283; if (k % 15 === 7) continue; g.fillRect(Math.round(x + Math.cos(a) * r * 1.15) - 1, Math.round(y + Math.sin(a) * r * .82) - 1, 3, 3); } } const cs = casas({ sem: b.sem, pop: 26 * Math.max(0, n - 2), cap0: 1 }); for (const c of cs) if (c[1] < 0) pon(c[2], "#e2b04a", x + c[0], y + c[1]); pon(et > 2 ? "castillo" : "torre", "#e2b04a", x, y + 1); g.fillStyle = "#e2b04a"; g.fillRect(x, y - 9, 5, 3); g.fillStyle = "#1a1720"; g.fillRect(x - 1, y - 9, 1, 5); for (const c of cs) if (c[1] >= 0) pon(c[2], "#e2b04a", x + c[0], y + c[1] + 2); let k = 0; const R0 = 12 + Math.sqrt(n) * 4.4; for (const [ed, sp] of EDB) if (b.ed[ed]) { const a = .4 + k++ * 1.05; pon(sp, "", x + Math.round(Math.cos(a) * R0 * 1.15), y + Math.round(Math.sin(a) * R0 * .82) + 2); } }]); }
  const ag = (arr, f, m) => arr.forEach(e => { const x = lx(e), y = ly(e); if (ve(x, y, 16)) cosas.push([y + (m || 0), () => f(e, x, y, e.x < e.px)]); });
  if (z >= .9) ag(S.fauna, (a, x, y, i) => pon(a.t, "", x, a.t === "cuervo" ? y - 7 - (F + a.y & 1) : y, i));
  ag(S.bandas, (b, x, y) => { pon("bandido", "", x, y); if (b.h > 9) pon("bandido", "", x + 7, y + 3); if (F % 2) { g.fillStyle = "#ffb13d"; g.fillRect(x - 5, y + 2, 2, 2); } });
  ag(S.caravanas, (c, x, y, i) => pon("carreta", "", x, y + (F & 1 ? 0 : -.5), !i));
  for (const s of S.sitios || []) { const x = (s.x + .5) * TP, y = (s.y + .5) * TP; if (ve(x, y, 16)) cosas.push([y, () => { if (s.t === "marca") { if (!s.visto) { g.fillStyle = "#14131d"; for (let i = -4; i <= 4; i++) { g.fillRect(x + i - 1, y + i - 1, 3, 3); g.fillRect(x + i - 1, y - i - 1, 3, 3); } g.fillStyle = "#e04a3a"; for (let i = -4; i <= 4; i++) { g.fillRect(x + i, y + i, 1, 1); g.fillRect(x + i, y - i, 1, 1); g.fillRect(x + i + (i < 4 ? 1 : 0), y + i, 1, 1); g.fillRect(x + i + (i < 4 ? 1 : 0), y - i, 1, 1); } } return; } pon(s.t === "torre" ? "torreV" : s.t, "", x, y + 1); if (!s.visto && F % 4) { g.fillStyle = "#ffe98a"; g.fillRect(x + 4, y - 9, 1, 3); g.fillRect(x + 3, y - 8, 3, 1); } }]); }
  ag(S.colonos || [], (c, x, y, i) => { pon("colono", "", x, y, i); for (let k = 0; k < 3; k++) pon("gente", "", x + (i ? 6 : -6) + k * 3 * (i ? 1 : -1), y + (k & 1)); });
  if (z >= 1) ag((S.gente || []).filter(p => !p.comp && p.r), (p, x, y, i) => { pon("persona", D.ROLC[p.rol], x, y + (F & 1 ? 0 : -1), i); });
  ag(S.bestias || [], (b, x, y, i) => { if (b.t === "coloso") pon("coloso" + (F & 1), "", x, y + 4, i); if (b.t === "serpiente") pon("serp" + (F & 1), "", x, y + 2, i); if (b.t === "ciervo") pon("musgo", "", x, y + 2, !i); if (b.t === "enjambre") for (let k = 0; k < 34; k++) { g.fillStyle = k & 1 ? "#6b7a2c" : "#3e451c"; g.fillRect(x + Math.sin(k * 7.1 + ms / 190) * 15 * rn(k, 1, 1), y - 5 + Math.cos(k * 3.3 + ms / 150) * 10 * rn(k, 2, 2), 2, 1); } if (b.t === "tornado") for (let k = 0; k < 13; k++) { const w2 = 3 + k * 1.5, o = Math.sin(ms / 110 + k * .6) * 2.5; g.fillStyle = k % 3 ? "rgba(205,208,214,.75)" : "rgba(130,134,144,.8)"; g.fillRect(x - w2 / 2 + o, y - k * 2.4, w2, 2); } });
  if (S.volcan) { const v = S.volcan, x = (v.x + .5) * TP, y = (v.y + .5) * TP; if (ve(x, y, 30)) cosas.push([y + 2, () => { g.fillStyle = "#4a4148"; for (let k = 0; k < 13; k++) g.fillRect(x - 3 - k * .8, y - 9 + k, 6 + k * 1.6, 1); g.fillStyle = "#6a5d63"; for (let k = 0; k < 13; k++) g.fillRect(x - 3 - k * .8, y - 9 + k, 2 + k * .5, 1); g.fillStyle = v.act ? "#ffb13d" : v.t < 60 ? "#e2572b" : "#2b2529"; g.fillRect(x - 2, y - 9, 4, 2); if (v.act || v.t < 60) for (let k = 0; k < 4; k++) { const f = (F + k * 2) % 9; g.fillStyle = "rgba(74,68,72," + (.65 - f * .06) + ")"; g.fillRect(x - 3 + Math.sin(k + f) * 3, y - 13 - f * 2.4, 4 + f * .6, 3); } }]); }
  ag((S.rivales || []).filter(r => !r.fuera && r.r), (c, x, y, i) => pon("rival", "", x, y + (F & 1 ? 0 : -.5), !i));
  ag(S.refugiados, (r, x, y) => { for (let k = 0; k < Math.min(4, 1 + r.n / 8); k++) pon("gente", "", x + k * 3 - 4, y + (k & 1)); });
  ag(S.inspectores, (r, x, y) => { pon("inspector", "", x, y); });
  ag(S.ejercitos, (e, x, y) => { const c = colorReino(e.k), n = Math.min(12, Math.max(3, Math.round(e.h / 7))), R = e.sitio ? 1 : 0; for (let k = 0; k < n; k++) { const a = k * 2.4, d = R ? 20 : 1.8 * Math.sqrt(k + .5) * 1.8; pon("soldado", c, x + Math.cos(a) * d * 1.1, y + Math.sin(a) * d * .7 + ((F + k) & 1 ? 0 : -1)); } g.fillStyle = "#1a1720"; g.fillRect(x, y - 13, 1, 9); g.fillStyle = c; g.fillRect(x + 1, y - 13, 6, 4); });
  if (P) { ag(P.cars, (c, x, y, i) => { if (c.r) pon("mia", "#c8493a", x, y, !i); }); if (P.r) ag([P], (p, x, y, i) => { pon("mia", "#c8493a", x, y + (F & 1 ? 0 : -1), !i); if (P.cam && P.cam.perro) pon("perro", "", x + (i ? 11 : -11), y + 1 + (F & 1 ? 0 : -1), i); }, 1); }
  cosas.sort((a, b) => a[0] - b[0]).forEach(c => c[1]());
  if (P && P.vivo && !P.obs) { const x = lx(P), y = ly(P) - (P.r ? 12 : 20) + (F & 1); g.fillStyle = "#1a1720"; g.fillRect(x - 4, y - 1, 9, 4); g.fillRect(x - 2, y + 2, 5, 3); g.fillStyle = "#ffd76a"; g.fillRect(x - 3, y, 7, 2); g.fillRect(x - 1, y + 2, 3, 1); g.fillRect(x, y + 3, 1, 1); }
  if (S.dragon) { const d = S.dragon, x = lx(d), y = ly(d) - (d.est === "duerme" ? 0 : 14); if (d.est !== "duerme") { g.fillStyle = "rgba(0,0,0,.25)"; g.fillRect(x - 8, y + 16, 16, 4); } pon(d.est === "duerme" ? "dragon1" : "dragon" + (F & 1), "", x, y, d.x < d.px); }
  /* efectos */
  fx = fx.filter(f => ms - f.i < 1500); for (const f of fx) { const x = (f.x + .5) * TP, y = (f.y + .5) * TP, p = (ms - f.i) / 1500; if (f.t === "rayo") { if (p < .25) { g.fillStyle = "#fffbe0"; let a = x; for (let k = 0; k < 9; k++) { a += rn(k, f.x, f.y) > .5 ? 2 : -2; g.fillRect(a, y - 40 + k * 5, 2, 6); } } continue; } const c = { batalla: ["#f3ead6", "#b8452f"], fuego: ["#ffb13d", "#e2572b"], peste: ["#a8c256", "#5d7a2c"], guerra: ["#e2b04a", "#b8452f"] }[f.t] || ["#fff", "#ccc"]; for (let k = 0; k < 10; k++) { const a = rn(k, f.x, 5) * 6.28, d = p * (14 + rn(k, f.y, 6) * 14); g.fillStyle = c[k & 1]; g.globalAlpha = 1 - p; g.fillRect(x + Math.cos(a) * d, y + Math.sin(a) * d * .7 - p * 8, 2, 2); } g.globalAlpha = 1; }
  if (sel) { const x = (sel.x + .5) * TP, y = (sel.y + .5) * TP, r = (sel.r || 7) + (F & 1); g.fillStyle = "#fff3c4"; for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { g.fillRect(x + a * r - (a > 0 ? 4 : 0), y + b * r * .85, 4, 1); g.fillRect(x + a * r - (a > 0 ? 1 : 0), y + b * r * .85 - (b > 0 ? 3 : 0), 1, 4); } }
  g.restore();
  /* nombres, en tamaño de pantalla */
  g.textAlign = "center"; g.lineJoin = "round";
  if (z >= .75) for (const s of S.pueblos) { const x = ((s.x + .5) * TP - cam.x) * z + w / 2, y = ((s.y + .5) * TP - cam.y) * z + h / 2 + (Math.max(12, raiz.QZ.radio(s) * .84) + (s.muro ? 5 : 2)) * z + 13; if (x < -60 || y < -20 || x > w + 60 || y > h + 30) continue; const cap = !s.ruina && S.reinos[s.k].cap === s.id; g.font = (cap ? "600 14px" : "500 12px") + ' "IBM Plex Sans",system-ui,sans-serif'; g.lineWidth = 4; g.strokeStyle = "rgba(20,17,26,.85)"; const n = s.n + (s.ruina ? " †" : ""); g.strokeText(n, x, y); g.fillStyle = s.ruina ? "#a9a49a" : cap ? "#ffe2a0" : "#f6efdf"; g.fillText(n, x, y);
      if (!s.ruina) { const av = []; if (s.peste) av.push(["#a8c256", "peste"]); if (s.mal > .2) av.push(["#d59ac2", "fiebres"]); if (s.hambre > .25) av.push(["#f0b04a", "hambre"]); if (s.ira > 60) av.push(["#ff7d5c", "revuelta"]); if (S.contratos.some(c => c.s === s.id)) av.push(["#ffe07a", "encargo"]); if (av.length && z >= 1.2) { g.font = '500 11px "IBM Plex Sans",sans-serif'; const t = av.map(a => a[1]).join(" · "); g.lineWidth = 3; g.strokeText(t, x, y + 13); g.fillStyle = av[0][0]; g.fillText(t, x, y + 13); } } }
  if (P && P.base && z >= .75) { const b = P.base, x = ((b.x + .5) * TP - cam.x) * z + w / 2, y = ((b.y + .5) * TP - cam.y) * z + h / 2 + 22 * z; g.font = '600 13px "IBM Plex Sans",system-ui,sans-serif'; g.lineWidth = 4; g.strokeStyle = "rgba(20,17,26,.85)"; g.strokeText(b.n, x, y); g.fillStyle = "#ffd76a"; g.fillText(b.n, x, y); }
  /* clima */
  const e = Q.estacion(), c = S.clima, agua = c === "lluvia" || c === "tormenta";
  if (agua && e !== 3) { g.fillStyle = c === "tormenta" ? "rgba(18,24,46,.34)" : "rgba(28,42,66,.17)"; g.fillRect(0, 0, w, h); if (!quieto) { g.strokeStyle = "rgba(190,214,232,.42)"; g.lineWidth = 1; g.beginPath(); for (let k = 0; k < w * h / 5200; k++) { const x = (rn(k, 1, 1) * (w + 80) + ms * .06) % (w + 40) - 20, y = (rn(k, 2, 2) * h + ms * (.55 + rn(k, 3, 3) * .3)) % (h + 20) - 10; g.moveTo(x, y); g.lineTo(x + 2, y + 9); } g.stroke(); } }
  else if (e === 3 && (agua || rn(S.dia >> 3, 1, 1) > .5)) { g.fillStyle = "rgba(255,255,255,.8)"; for (let k = 0; k < w * h / 6500; k++) { const x = (rn(k, 1, 1) * w + (quieto ? 0 : Math.sin(ms / 900 + k) * 14 + ms * .012)) % w, y = (rn(k, 2, 2) * h + (quieto ? 0 : ms * (.03 + rn(k, 3, 3) * .04))) % h; g.fillRect(x, y, k % 3 ? 2 : 3, k % 3 ? 2 : 3); } }
  if (S.ceniza > 0) { g.fillStyle = "rgba(48,40,44," + Math.min(.34, .12 + S.ceniza / 300) + ")"; g.fillRect(0, 0, w, h); if (!quieto) { g.fillStyle = "rgba(190,184,184,.5)"; for (let k = 0; k < w * h / 9000; k++) g.fillRect((rn(k, 5, 5) * w + ms * .01) % w, (rn(k, 6, 6) * h + ms * .025) % h, 2, 2); } }
  if (c === "sequia") { g.fillStyle = "rgba(226,140,40,.1)"; g.fillRect(0, 0, w, h); }
}
/* capas: ver el mundo por lo que normalmente no se ve */
let capa = "";
function pintaCapa(g, S, vx, vy, vw, vh) {
  const malos = capa === "enfermedad" ? S.pueblos.filter(s => !s.ruina && s.mal + s.peste + s.ratas * .3 > .05) : null;
  for (let y = Math.max(0, vy / TP | 0); y < Math.min(H, (vy + vh) / TP + 1); y++) for (let x = Math.max(0, vx / TP | 0); x < Math.min(W, (vx + vw) / TP + 1); x++) {
    const i = y * W + x; if (S.ter[i] <= T.COSTA) continue; let c = "";
    if (capa === "lealtad") { const s = S.pueblos[S.dom[i]]; if (!s || s.ruina || s.le === undefined) continue; g.fillStyle = s.le < 25 ? "rgba(214,60,44,.62)" : s.le < 42 ? "rgba(232,140,60,.55)" : s.le < 72 ? "rgba(226,206,110,.4)" : "rgba(80,180,110,.55)"; g.fillRect(x * TP, y * TP, TP, TP); continue; }
    if (capa === "cultura" || capa === "fe") { const s = S.pueblos[S.dom[i]]; if (!s || s.ruina) continue; const f = capa === "fe" ? raiz.QC.fe(s) : null, col = capa === "fe" ? f ? f.col : "#4a4958" : D.CULTURAS[raiz.QC.cul(s)].col, o2 = capa === "cultura" ? Object.keys(s.cul).sort((a, b) => s.cul[b] - s.cul[a])[1] : Object.keys(s.fe).sort((a, b) => s.fe[b] - s.fe[a])[1], n2 = o2 ? (capa === "cultura" ? s.cul[o2] : s.fe[o2]) : 0; g.globalAlpha = .58; g.fillStyle = n2 > .15 && rn(x, y, 31) < n2 ? capa === "cultura" ? D.CULTURAS[o2].col : (raiz.QC.feDe(o2) || { col: "#4a4958" }).col : col; g.fillRect(x * TP, y * TP, TP, TP); g.globalAlpha = 1; continue; }
    if (capa === "fertilidad") { const f = S.fert[i]; c = f < 5 ? "rgba(190,70,40,.62)" : f < 10 ? "rgba(226,150,60,.5)" : f < 15 ? "rgba(232,212,90,.42)" : f < 21 ? "rgba(120,190,70,.5)" : "rgba(40,150,80,.66)"; }
    else { let n = S.agua[i] ? S.agua[i].n / 60 : 0; const d = S.cad[i]; if (d) n = Math.max(n, d.e > 9 && d.e < 55 ? 1 : .4); for (const s of malos) { const u = Math.hypot(s.x - x, s.y - y); if (u < 5) n = Math.max(n, (s.mal + s.peste + s.ratas * .3) * (1.3 - u / 5)); } c = n > .08 ? "rgba(178,60,120," + Math.min(.72, .2 + n * .6).toFixed(2) + ")" : "rgba(20,24,40,.28)"; }
    g.fillStyle = c; g.fillRect(x * TP, y * TP, TP, TP);
  }
}
raiz.QP = { TP, get capa() { return capa; }, set capa(c) { capa = c; }, iniciar, cuadro, icono, objeto, colorReino, sprite, reiniciar() { est = -1; fx = []; } };
})(window);
