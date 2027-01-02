/* Quinto Reino: dibujo del mundo en pixelart. Todo se genera por código, sin imágenes. */
(function (raiz) {
"use strict";
const PA = raiz.QPA, Q = raiz.QR, D = raiz.QD, LU = raiz.QLU, MI = raiz.QMI, TP = 8, W = Q.W, H = Q.H, T = Q.T;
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
Object.assign(SP, {
  mrueda: ["....mmm..", "..mm.m.mm", "rrm..m..m", "rrrmmmmmm", "tttm.m..m", "tnt.mm.mm", "ttt..mmm."], mhorno: ["...GG...", "...gg...", "..gGgg..", "..gggG..", ".gGgggg.", ".ggoygG.", "gGgyogggg"], mimprenta: [".bbbbbbb.", "bbbbbbbbb", ".ttttttt.", ".twwwtnt.", ".tkkkttt.", ".twwwtMt."],
  mobservatorio: ["......gh.", ".....gh..", "..hhhh...", ".hhhhhh..", ".gggggg..", ".gnggng..", ".gggMgg.."], mreloj: ["..rr..", ".rrrr.", ".tttt.", ".twkt.", ".twwt.", ".tttt.", ".tntt.", ".tttt.", ".tMtt."], mvapor: [".......GG", ".......GG", ".......gg", "nnnnnn.gg", "nnnnnnngg", "ggggggggg", "goygnggMg", "gyoggggMg"],
  mcolumna: ["..a..", ".hhh.", "..h..", "..g..", "..h..", "..g..", ".ggg.", "ggggg"], mfuente: ["...h...", "..bhb..", ".b.h.b.", "ggggggg", "gbbhbbg", ".ggggg."], msantuario: ["..a..", ".rrr.", "rrrrr", ".wkw.", ".wkw.", "ggggg"], mbiblioteca: ["...ggg...", "..ggggg..", ".ggggggg.", ".wgwgwgw.", ".wnwnwnw.", ".wgwMwgw.", "ggggggggg"], mmemorial: ["..vvv..", ".vvvvv.", ".vvvvv.", "...m...", ".y.m.r.", "vvvvvvv"],
  catapulta: ["......mm.", ".....m.g.", "....m....", "mm.m.....", ".mmmmmmm.", ".m.m..m..", ".kk...kk.", ".kk...kk."], torreA: [".mmmmm.", ".mPmPm.", ".mmmmm.", ".mPnPm.", ".mmmmm.", ".mPmPm.", ".mmmmm.", ".mPnPm.", ".kk.kk."]
});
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
/* lo propio de cada cultura: la torre del centro y dos cosas que solo ellos tienen */
Object.assign(SP, {
  torreribera: ["..w..", ".CCC.", "CCCCC", ".hyh.", ".hhh.", ".mmm.", ".hhh.", ".hnh.", ".m.m."], torrecumbre: ["g.g.g.g", "ggggggg", ".hgggG.", ".hgngG.", ".hgggG.", "hggggGG", "hggngGG", "hggggGG"], torrebosque: ["...v...", "..vvv..", ".vvCvv.", "vvCCCvv", ".vMMMv.", "..MnM..", "..MMM..", "..MmM..", ".MMmMM."], torreviento: ["...a...", "...k...", "..CwC..", ".CwCwC.", "CwCwCwC", "wCwCwCw", ".wtttw.", ".wtntw."],
  huerto: [".vv..vv.", "vrvvvvrv", "vvvrvrvv", ".M..vvv.", ".M...M..", "........"], heno: ["..aa..", ".ayya.", "ayyaya", "aaaaaa", "TaTaTT"],
  redes: ["m.....m", "mhhhhhm", "mh.h.hm", "m.h.h.m", "mhbh.hm", "m.....m"], botetierra: [".m....m.", "mmmmmmmm", ".MPMPMM.", "..k..k.."],
  mojon: ["..h..", ".hhg.", "..g..", ".ggG.", "ggggG"], terraza: ["vyvvyvvv", "hggghggG", ".vvyvvy.", "ghgggGgg"],
  arbolon: ["...vvvv...", ".vvyvvvvv.", "vvvvvvyvvv", "vyvvvvvvvv", ".vvvMMvvy.", "...MMM....", "...MmM....", "..MMmMM..."], totem: [".r.", "mam", ".m.", "vmv", ".m.", "mrm", ".M."],
  tienda: ["...k...", "...a...", "..rwr..", ".rrwrr.", "rrwnwrr", "rwwnwwr"], potro: ["...mm.", "..mmmm", "PPPPm.", "PPPP..", "P..P.."], cintas: ["r.....", "mrra..", "m..aab", "m....b", "m.....", "m....."]
});
const PROPIO = { valle: ["huerto", "heno"], ribera: ["redes", "botetierra"], cumbre: ["mojon", "terraza"], bosque: ["arbolon", "totem"], viento: ["tienda", "cintas", "potro"] }, PISO = { valle: "184,154,104", ribera: "196,178,136", cumbre: "150,148,142", bosque: "124,120,74", viento: "206,172,112" };
Object.assign(SP, MI.SP, raiz.QBA.SP); Object.assign(PAL, raiz.QPA.PAL); Object.assign(SP, raiz.QPA.SP); Object.assign(SP, raiz.QMR.SP); Object.assign(SP, raiz.QCP.SP);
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
  vidrio: ["..........", "...hhhh...", "....hh....", "...hbbh...", "..hbwbbh..", "..hbwbbh..", "..hbbbbh..", "..hbbbbh..", "...hhhh...", ".........."],
  libros: ["..........", ".rrrrrrr..", ".rwwwwwr..", ".rrrrrrr..", "..bbbbbbb.", "..bwwwwwb.", "..bbbbbbb.", ".aaaaaaa..", ".awwwwwa..", ".aaaaaaa.."],
  lentes: ["..........", "..........", "..........", ".mmm..mmm.", "mhwhmmhwhm", "mwhhm.mwhhm", "mhhhm.mhhhm", ".mmm..mmm.", "..........", ".........."],
  relojes: ["...aaaa...", "..awwwwa..", ".awwkwwwa.", ".awwkwwwa.", ".awwkkwwa.", ".awwwwwwa.", "..awwwwa..", "...aaaa...", "..mm..mm..", ".........."],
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
const TE = raiz.QTE;
let tierra, front, est = -1, ud = -1;
const eti = new Uint8Array(W * H);   /* en qué estación va cada casilla: el paisaje cambia de a poco, en diez días */
function etiqueta(i) { const S = Q.S, d = S.dia % 30, e = Q.estacion(); if (S.dia < 30 || d > 9) return e; const x = i % W, y = (i / W) | 0, m = .5 + .25 * Math.sin(x * .31 + y * .17 + 1) + .25 * Math.sin(y * .37 - x * .11), v = S.ter[i] <= T.RIO ? m : m * .62 + rn(x, y, 77) * .38; return v * 10 < d + 1 ? e : (e + 3) % 4; }
function iniciar() { LU.conecta(rn, null); [tierra, front] = TE.iniciar(); est = -1; }
function colorReino(k) { if (Q.S && Q.S.reinos[k] && Q.S.reinos[k].yo) return "#e9b94f"; return D.COLORES[k % D.COLORES.length]; }
function fronteras() { const S = Q.S; TE.fronteras(i => { const s = S.pueblos[S.dom[i]]; return s && !s.ruina ? s.k : -1; }, colorReino); S.sucio = false; }
/* un punto del camino recorrido, a d píxeles por detrás: por ahí vienen las otras carretas. Al salir de un pueblo van apareciendo de a una */
function atras(e, x, y, d) {
  const l = []; for (let j = Math.max(0, e.i - 16); j <= Math.min(e.i, e.r.length - 1); j++) l.push([(e.r[j] % Q.W + .5) * TP, ((e.r[j] / Q.W | 0) + .5) * TP]); if (l.length < 2) return null;
  let b = null, m = 1e9, s = 0; for (let j = 1; j < l.length; j++) { const [ax, ay] = l[j - 1], dx = l[j][0] - ax, dy = l[j][1] - ay, t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1))), px = ax + dx * t, py = ay + dy * t, q = Math.hypot(px - x, py - y); if (q < m) { m = q; b = [px, py]; s = j; } }
  for (let j = s - 1; j >= 0; j--) { const dx = l[j][0] - b[0], dy = l[j][1] - b[1], h = Math.hypot(dx, dy); if (h >= d) return [b[0] + dx / h * d, b[1] + dy / h * d, dx > 0]; d -= h; b = l[j]; } return null;
}
function refrescar() {
  const S = Q.S, nu = est < 0; let ve = nu || S.sucio || S.repinta && S.repinta.length; if (nu) { TE.reinicia(); for (let i = 0; i < Q.N; i++) eti[i] = etiqueta(i); ud = S.dia; } else if (ud !== S.dia) { ud = S.dia; ve = true; if (S.dia % 30 < 12) for (let i = 0; i < Q.N; i++) eti[i] = etiqueta(i); }
  est = S.dia < 30 || S.dia % 30 > 4 ? Q.estacion() : (Q.estacion() + 3) % 4; if (ve) TE.revisa(eti); S.repinta = []; if (S.sucio || nu) fronteras();
}

/* ---------- un pueblo, pieza por pieza ---------- */
const NOMC = ["choza", "casa", "casa2", "casa3"], OBS = { camino: "ocamino", granero: "ogranero", hospital: "ohospital", muralla: "omuralla", escuela: "oescuela", pozo: "opozo", mercado: "omercado", asilo: "oasilo", estatua: "oestatua" };
/* proyectos grandes: se levantan de abajo hacia arriba, con andamios mientras no están listos */
function grande(g, o, x, y, F) {
  const t = o.v || o.t, a = raiz.QY.av(o), L = a >= 1, r = (c, i, j, w, h) => { g.fillStyle = c; g.fillRect(x + i, y + j, w, h); }, H = { torre: 62, jardin: 40, reloj: 50, universidad: 28, salud: 24, graneros: 22 }[t], W2 = { torre: 11, jardin: 24, reloj: 11, universidad: 23, salud: 19, graneros: 21 }[t], nv = est === 3;
  r("rgba(0,0,0,.28)", -W2, 3, W2 * 2 + 4, 4); r("#6f6a60", -W2, 1, W2 * 2, 4); r("#8d877a", -W2, 0, W2 * 2, 2); g.save(); g.beginPath(); const alto = Math.max(2, Math.round((H + 14) * (L ? 1 : a * .94))); g.rect(x - W2 - 8, y - alto, W2 * 2 + 16, alto + 1); g.clip();
  if (t === "torre") { for (let k = 0; k < 6; k++) { const w = 8 - k, b = -k * 10; r("#4a4a55", -w - 1, b - 10, w * 2 + 2, 10); r("#c9c2ae", -w, b - 10, w * 2, 10); r("#a39c88", w - 3, b - 10, 3, 10); r("#e6dfca", -w, b - 10, 2, 10); r("#8a5a3a", -w - 1, b - 10, w * 2 + 2, 1); r("#3a3440", -1, b - 7, 2, 4); if (k) r("#3a3440", -w + 3, b - 6, 1, 3); } r("#b8452f", -3, -66, 6, 6); r("#d9673f", -2, -70, 4, 4); r("#e9b94f", 0, -74, 1, 5); if (L && F % 4) r("#fff3a8", -1, -59, 2, 2); }
  if (t === "jardin") { for (let k = 0; k < 4; k++) { const w = 22 - k * 5, b = -k * 9; r("#4f4a44", -w - 1, b - 9, w * 2 + 2, 9); r("#c8b48c", -w, b - 9, w * 2, 9); r("#a8946e", -w, b - 3, w * 2, 3); for (let i = -w + 3; i < w - 2; i += 6) r("#6f5f48", i, b - 6, 3, 6); for (let i = -w; i < w; i += 3) { const v = rn(i, k, 3); r(nv ? v > .5 ? "#e8edf0" : "#7d9a80" : v > .6 ? "#3f8a4a" : "#5aa84f", i, b - 11 - (v * 4 | 0), 4, 5 + (v * 3 | 0)); if (!nv && v > .72) r(v > .86 ? "#e8a6c0" : "#ffd76a", i + 1, b - 10, 1, 1); } if (L) r("#7cc0d4", (k % 2 ? -1 : 1) * (w - 3), b - 8 + (F + k) % 3, 2, 7); } r("#6b4a2f", -1, -44, 2, 8); r(nv ? "#dfe7ea" : "#3f8a4a", -5, -52, 10, 9); r(nv ? "#fff" : "#6cbb5a", -4, -53, 6, 5); }
  if (t === "reloj") { r("#3d3a48", -9, -40, 18, 40); r("#b06a4a", -8, -39, 16, 39); r("#8c4f38", 4, -39, 4, 39); r("#d08a62", -8, -39, 2, 39); for (let k = 0; k < 4; k++) r("#e8d9b0", -9, -10 - k * 9, 18, 1); r("#3a2a28", -2, -7, 4, 7); r("#2b2836", -7, -33, 14, 14); r("#f6efdf", -6, -32, 12, 12); r("#f6efdf", -5, -33, 10, 14); const h = (F >> 3) % 12 / 12 * 6.283; for (let k = 1; k < 5; k++) r("#1a1720", Math.round(Math.sin(h) * k) - 1, Math.round(-26 - Math.cos(h) * k), 1, 1); for (let k = 1; k < 3; k++) r("#b8452f", Math.round(Math.sin(h / 12) * k) - 1, Math.round(-26 - Math.cos(h / 12) * k), 1, 1); r("#4a5a78", -9, -44, 18, 5); r("#5f7396", -6, -49, 12, 5); r("#7a90b4", -3, -54, 6, 5); r("#e9b94f", 0, -60, 1, 6); }
  if (t === "universidad") { r("#3d3a48", -22, -15, 44, 15); r("#d8cba8", -21, -14, 42, 14); r("#b5a784", -21, -3, 42, 3); for (let i = -18; i < 18; i += 6) { r("#f3ead0", i, -13, 2, 12); r("#5a5470", i + 3, -10, 2, 5); } r("#6b4a86", -23, -19, 46, 5); r("#8560a4", -23, -19, 46, 1); r("#d8cba8", -6, -25, 12, 8); r("#f3ead0", -5, -23, 10, 5); r("#6b4a86", -8, -27, 16, 3); r("#8560a4", -4, -30, 8, 3); r("#e9b94f", 0, -36, 1, 6); r("#3a2a28", -2, -7, 4, 7); }
  if (t === "salud") { r("#3d3a48", -18, -13, 36, 13); r("#f0ebdf", -17, -12, 34, 12); r("#cfc7b4", 11, -12, 6, 12); r("#3f8a86", -19, -17, 38, 5); r("#5fb0aa", -19, -17, 38, 1); r("#f0ebdf", -6, -22, 12, 10); r("#3f8a86", -8, -25, 16, 4); r("#c8493a", -1, -21, 2, 6); r("#c8493a", -3, -19, 6, 2); for (const i of [-14, -9, 7, 12]) r("#5a7a8a", i, -8, 2, 4); r("#5b4030", -2, -7, 4, 7); r("#5aa84f", -22, -3, 4, 4); r("#5aa84f", 18, -3, 4, 4); }
  if (t === "graneros") for (const [i, h] of [[-14, 14], [0, 18], [14, 14]]) { r("#3d3a48", i - 6, -h, 12, h); r("#c99a5b", i - 5, -h + 1, 10, h - 1); r("#a87b42", i + 2, -h + 1, 3, h - 1); r("#e2ba7c", i - 5, -h + 1, 1, h - 1); r("#7a5530", i - 5, -h + 5, 10, 1); r("#7a5530", i - 5, -4, 10, 1); r("#8a4a34", i - 7, -h - 2, 14, 3); r("#a85f40", i - 4, -h - 5, 8, 3); r("#a85f40", i - 1, -h - 7, 2, 2); }
  g.restore();
  if (nv && L && t !== "jardin") r("rgba(255,255,255,.75)", -3, -H, 6, 1);
  if (!L) { const h = alto + 5; for (const i of [-W2 - 2, 0, W2 + 1]) r("#8a6138", i, -h, 1, h); for (let k = 4; k < h; k += 8) r("#b08452", -W2 - 2, -k, W2 * 2 + 4, 1); if (o.e === "obra") { r("#c8493a", -6 + (F >> 1) % 12, -h - 2, 2, 3); r("#e9b94f", 6 - (F >> 1) % 12, -3, 2, 3); } r("#8d877a", W2 + 3, 0, 5, 3); r("#a87b42", -W2 - 9, 0, 6, 2); }
}
function senal(g, x, y, F, k) { const r = (c, i, j, w, h) => { g.fillStyle = c; g.fillRect(x + i, y + j, w, h); }; r("rgba(0,0,0,.25)", -3, 1, 8, 2); r("#4a4a55", -3, -15, 6, 16); r("#b8b1a0", -2, -14, 4, 15); r("#8f8874", 1, -14, 1, 15); r("#6b4a2f", -4, -16, 8, 2); const f = (F + k * 3) % 11 < 3; r(f ? "#fff3a8" : "#c8602b", -1, -19, 2, 3); if (f) r("#ffb13d", -2, -20, 4, 2); }
let props = [];   /* dónde quedó dibujada cada cosa de los pueblos, para poder tocarla */
function pintaPueblo(g, pon, s, x, y, F, quieto, z) {
  const S = Q.S, Z = raiz.QZ, d = S.dia, nv = est === 3, col = colorReino(raiz.QBA.dueno(s)), cu = s.cul && raiz.QC ? raiz.QC.cul(s) : "", suf = cu && cu !== "valle" ? cu : "", l = Z.lotes(s), ps = [], et = s.et || 0, cap = !s.ruina && S.reinos[s.k].cap === s.id, h = s.hit || {}, viv = [];
  const p = (dy, f) => ps.push([dy, f]), sp = (n, c, a, b) => { const q = sprite(n, c, nv); g.drawImage(q, Math.round(x + a - q.width / 2), Math.round(y + b - q.height + 3)); };
  const toc = (n, a, b) => props.push({ s: s.id, n, x: (x + a) / TP - .5, y: (y + b - 4) / TP - .5 }); if (!s.ruina && z >= 1.2) for (const k in h) if (k !== "pozo" && h[k].x !== undefined) toc(k, h[k].x, h[k].y);
  if (s.ruina) { let n = 0; for (const c of s.ca || []) { if (c[0] === 5 || !l[c[3]]) continue; n++; const [a, b] = l[c[3]]; p(b, () => sp(d - c[1] > 260 ? "yerma" : "escombro", "", a, b)); } p(0, () => sp("ruina", "", 0, 0)); if (n < 3) { p(4, () => sp("ruina", "", 8, 4)); p(-3, () => sp("yerma", "", -9, -3)); } ps.sort((a, b) => a[0] - b[0]).forEach(q => q[1]()); return; }
  const [sl, sf] = LU.SOMBRA[est], somb = (a, b, w) => { g.fillStyle = "rgba(16,14,34," + sf + ")"; g.fillRect(Math.round(x + a - w / 2) + 1, Math.round(y + b) + 2, w + sl - 1, 2); if (sl > 2) g.fillRect(Math.round(x + a + w / 2), Math.round(y + b), sl - 1, 2); };
  /* suelo pisado: mientras más grande, más plaza */
  g.fillStyle = nv ? "rgba(196,188,172,.75)" : "rgba(" + (PISO[cu] || PISO.valle) + ",.6)"; for (const c of s.ca || []) if (c[0] < 3 && l[c[3]]) { const [a, b] = l[c[3]], m = Math.hypot(a, b); g.fillRect(Math.round(x + a - 4), Math.round(y + b + 2), 8, 2); for (let k = 5; k < m; k += 4) g.fillRect(Math.round(x + a * k / m) - 1, Math.round(y + b * k / m) + 1, 2, 2); }
  if (et > 1) { g.fillStyle = et > 2 ? nv ? "#d5d9dd" : "#b3b0a6" : nv ? "#cfc7b8" : "#c2a878"; const w = et > 2 ? 15 : 12; for (let k = -5; k <= 6; k++) { const an = Math.round(Math.sqrt(1 - (k / 7) * (k / 7)) * w); g.fillRect(Math.round(x) - an, Math.round(y) + k + 1, an * 2, 1); } if (et > 2) { g.fillStyle = "rgba(90,88,84,.35)"; for (let k = 0; k < 16; k++) g.fillRect(Math.round(x - 12 + rn(s.id, k, 3) * 24), Math.round(y - 3 + rn(s.id, k, 4) * 9), 2, 1); } }
  /* casas */
  for (const c of s.ca || []) { const q = l[c[3]]; if (!q || c[0] === 5) continue; const [a, b] = q, n = NOMC[c[2]] || "casa", nm = SP[n + suf] ? n + suf : n; if (c[0] === 1) viv.push(q); p(b, () => {
    if (c[0] === 4) return sp(d - c[1] > 160 ? "yerma" : "escombro", "", a, b); if (c[0] === 3) { sp("quemada", "", a, b); if (d - c[1] < 14) { g.fillStyle = "rgba(60,55,55,.5)"; const f = F % 4; g.fillRect(x + a + (f & 1), y + b - 6 - f * 2, 2, 2); } return; }
    if (c[0] === 0) return sp("andamio", "", a, b); somb(a, b, sprite(nm, "", nv).width); sp(nm, c[0] === 2 ? "#6f6a66" : col, a, b); if (c[0] === 2) { g.fillStyle = "rgba(24,20,30,.42)"; const w = sprite(nm, "", nv).width; g.fillRect(Math.round(x + a - w / 2) + 1, Math.round(y + b) - 1, w - 2, 3); } }); }
  /* centro */
  p(1, () => { if (et || cap) somb(1, 1, cap ? et > 2 ? 20 : 16 : 5); }); p(1, () => cap ? sp(et > 2 ? "castillo2" : "castillo", col, 1, 2) : et ? sp(SP["torre" + suf] ? "torre" + suf : "torre", col, 0, 1) : (() => { g.fillStyle = "#5f646e"; g.fillRect(x - 2, y + 1, 5, 1); g.fillStyle = F & 1 ? "#ffb13d" : "#e87a2c"; g.fillRect(x - 1, y - 1, 2, 2); g.fillStyle = "#1a1720"; g.fillRect(x + 5, y - 9, 1, 11); g.fillStyle = col; g.fillRect(x + 6, y - 9, 5, 3); })());
  /* lo que solo tiene esa cultura, en los sitios que las casas todavía no usan */
  if (cu && z >= .9) { const us = new Set((s.ca || []).filter(c => c[0] !== 5).map(c => c[3])), oc = Object.values(h).filter(o => o && o.x !== undefined).concat((S.obras || []).filter(o => o.s === s.id && o.px !== undefined).map(o => ({ x: o.px, y: o.py }))), L = PROPIO[cu] || PROPIO.valle; let n = 0; for (let k = 2; k < l.length && n < 2 + et; k++) { if (us.has(k)) continue; const [a, b] = l[k]; if (oc.some(o => Math.abs(o.x - a) < 10 && Math.abs(o.y - b) < 8)) continue; oc.push({ x: a, y: b }); const nm = L[n++ % L.length]; toc(nm, a, b); p(b, () => { somb(a, b, sprite(nm, "", nv).width - 1); sp(nm, "", a, b); }); } }
  /* lo que aparece alrededor */
  if (h.pozo) p(h.pozo.y, () => sp("mpozo", "", h.pozo.x, h.pozo.y)); const PMn = k => { const e = raiz.QPM && s.mio && !S.tuto && Z.HIT[k] && Z.HIT[k].pm, n = e ? raiz.QPM.niv(s, e) : 0; return n ? "z_" + e + (n > 3 ? 3 : n > 2 ? 2 : n - 1) : ""; };
  for (const k in h) { const n = h[k].x !== undefined && PMn(k); if (n) p(h[k].y, () => { somb(h[k].x, h[k].y, sprite(n, "", nv).width); sp(n, "", h[k].x, h[k].y); if (k === "herreria" && !quieto) { const f = (F + s.id) % 5; g.fillStyle = "rgba(70,66,70,.55)"; g.fillRect(Math.round(x + h[k].x + f * .6), Math.round(y + h[k].y - 7 - f * 2), 2, 2); } }); }
  if (s.mio && s.mio.obra && raiz.QPM && raiz.QPM.esMio(s)) { const e = s.mio.obra.e, k = Object.keys(h).find(k => Z.HIT[k] && Z.HIT[k].pm === e), q = k ? h[k] : { x: 16, y: 12 }; p(q.y + 1, () => sp("andamio", "", q.x + (k ? 7 : 0), q.y + 1)); }
  for (const k of ["herreria", "puestos", "posada", "vina"]) if (h[k] && !PMn(k)) p(h[k].y, () => { sp("m" + k, "", h[k].x, h[k].y); if (k === "herreria" && !quieto) { g.fillStyle = "rgba(70,66,70,.55)"; const f = (F + s.id) % 5; g.fillRect(Math.round(x + h[k].x + f * .6), Math.round(y + h[k].y - 6 - f * 2), 2, 2); } });
  for (const k of ["rueda", "horno", "imprenta", "observatorio", "reloj", "vapor", "columna", "fuente", "santuario", "biblioteca", "memorial"]) if (h[k]) p(h[k].y, () => { sp("m" + k, "", h[k].x, h[k].y); if (quieto || k !== "horno" && k !== "vapor") return; const n = k === "vapor" ? 4 : 2, dx = k === "vapor" ? 3 : 0; for (let i = 0; i < n; i++) { const f = (F + s.id + i * 3) % 11; g.fillStyle = "rgba(70,66,70," + (.6 - f * .045) + ")"; g.fillRect(Math.round(x + h[k].x + dx + f * .7), Math.round(y + h[k].y - 6 - f * 2), 2 + (f > 5 ? 1 : 0), 2); } });
  if (h.corral) p(h.corral.y, () => { sp("mcorral", "", h.corral.x, h.corral.y); for (let k = 0; k < 3; k++) { g.fillStyle = "#f3ead6"; g.fillRect(Math.round(x + h.corral.x - 3 + ((k * 3 + (F >> 2) + s.id) % 7)), Math.round(y + h.corral.y - 1 + (k & 1)), 2, 1); } });
  if (h.molino) p(h.molino.y, () => { const a = Math.round(x + h.molino.x), b = Math.round(y + h.molino.y); g.fillStyle = "#e6dcc4"; g.fillRect(a - 2, b - 7, 5, 9); g.fillStyle = "#cbb48b"; g.fillRect(a + 1, b - 7, 2, 9); g.fillStyle = nv ? "#f3f7fa" : "#7a5230"; g.fillRect(a - 3, b - 9, 7, 2); g.fillStyle = "#3a3330"; g.fillRect(a, b, 2, 2); g.fillStyle = "#f6f1e4"; const w = (quieto ? 0 : F + s.id) & 1; for (let k = 1; k < 6; k++) for (const [u, v] of w ? [[1, 1], [-1, 1], [1, -1], [-1, -1]] : [[1, 0], [-1, 0], [0, 1], [0, -1]]) g.fillRect(a + Math.round(u * k * (w ? .75 : 1)), b - 6 + Math.round(v * k * (w ? .75 : 1)), 1, 1); });
  if (h.muelle && !raiz.QMR.tiene(s)) p(h.muelle.y - 3, () => { sp("muelle", "", h.muelle.x, h.muelle.y); for (let k = 0; k < Math.min(3, et); k++) { const t = quieto ? 0 : Math.sin((F * .09 + k * 2 + s.id)) * 5; sp("bote", "", h.muelle.x + (k - 1) * 9 + t, h.muelle.y + 5 + k * 2); } });
  if (h.templo && raiz.QC) { const f = raiz.QC.feDe(s.templo); if (f) p(h.templo.y, () => sp("templo", f.col, h.templo.x, h.templo.y)); }
  const tu = Math.min(16, Math.floor((s.tum || 0) / 14)); if (tu) { const a0 = Z.hz(s.sem % 9999, 5, 9) * 6.283, r = Z.radio(s) + 15, a = Math.cos(a0) * r * 1.15, b = Math.sin(a0) * r * .82; toc("cementerio", a, b + 4); p(b, () => { for (let k = 0; k < tu; k++) sp("lapida", "", a + (k % 5) * 4 - 8, b + (k / 5 | 0) * 4 + (k & 1)); }); }
  /* obras, tuyas o de la corona */
  for (const o of S.obras || []) if (o.s === s.id && o.px !== undefined) p(o.py, () => { if (o.e === "caida") sp("escombro", "", o.px, o.py), sp("escombro", "", o.px + 6, o.py + 2); else if (o.e === "obra") sp("andamio", "", o.px - 2, o.py), sp("andamio", "", o.px + 4, o.py + 1); else { sp(OBS[o.t], "", o.px, o.py); if (o.cal < .5 && o.vista) { g.fillStyle = "#1a1720"; g.fillRect(x + o.px, y + o.py - 4, 1, 4); g.fillRect(x + o.px + 1, y + o.py - 2, 1, 2); } } });
  /* muros: empalizada, piedra y torres. Quedan abiertos donde pasa un camino */
  if (s.muro) { const ot = S.pueblos.filter(o => o !== s && !o.ruina && Math.abs(o.x - s.x) < 14 && Math.abs(o.y - s.y) < 14).map(o => [(o.x - s.x) * 8, (o.y - s.y) * 8]), r = s.mr || 18, n = Math.round(r * 1.9), nm = s.muro > 1 ? "piedraM" : "estaca"; for (let k = 0; k < n; k++) { const a = k / n * 6.283, u = Math.cos(a) * r * 1.18, v = Math.sin(a) * r * .84, tx = s.x + Math.round(u / 8), ty = s.y + Math.round(v / 8), q = Q.idx(Math.max(0, Math.min(W - 1, tx)), Math.max(0, Math.min(H - 1, ty))); if (S.sobre[q] || S.orig[q] <= T.COSTA || S.orig[q] === T.RIO || ot.some(o => Math.hypot(o[0] - u, o[1] - v) < 24)) continue; const ro = raiz.QBA.roto(s, a, k); if (ro) { if (ro < 2) p(v + 1, () => sp("bescombro", "", u, v)); continue; } if (s.muro > 2 && k % Math.round(n / 8) === 0) p(v + 2, () => sp("tmuro", "", u, v + 1)); else p(v + 1, () => sp(nm, "", u, v)); } }
  /* gente en la calle y humo: menos cuando hay hambre o peste */
  if (!quieto && viv.length > 1) { if (z >= 1.2) { const n = s.peste || raiz.QBA.viva(s) ? 0 : Math.min(9, Math.round(viv.length / 3)); for (let k = 0; k < n; k++) { const A = viv[(k * 7 + s.id) % viv.length], C2 = viv[(k * 11 + 3 + s.id) % viv.length], t = ((F * .5 + k * 9) % 46) / 46, m = t < .5 ? t * 2 : 2 - t * 2, a = m < .5 ? A[0] * (1 - m * 2) : C2[0] * (m * 2 - 1), b = (m < .5 ? A[1] * (1 - m * 2) : C2[1] * (m * 2 - 1)) + 4; p(b, () => { g.fillStyle = "#e8b98d"; g.fillRect(Math.round(x + a), Math.round(y + b) - 2, 1, 1); g.fillStyle = ["#b8452f", "#4a6fa5", "#e2b04a", "#6d8f3c", "#8e5cc2"][k % 5]; g.fillRect(Math.round(x + a), Math.round(y + b) - 1, 1, 2); }); } }
    const hu = s.hambre > .2 ? 1 : Math.min(6, 1 + (viv.length / 5 | 0)); p(99, () => { g.fillStyle = "rgba(232,232,232,.45)"; for (let k = 0; k < hu; k++) { const q = viv[(k * 5 + 1) % viv.length], f = (F + k * 3) % 7; g.fillRect(Math.round(x + q[0] + f * .5), Math.round(y + q[1] - 6 - f * 1.3), 2, 2); } }); }
  MI.guardias(g, p, s, x, y, F, z, quieto);
  LU.pueblo(g, p, s, x, y, F, z, { viv, l, col, cap, est, quieto, alto: cap ? sprite(et > 2 ? "castillo2" : "castillo", col).height - 6 : sprite(SP["torre" + suf] ? "torre" + suf : "torre", col).height - 5 });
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
  const S = Q.S, z = cam.z; refrescar(); raiz.QBA.mira(ms, alfa); while (S.cambios.length) { const c = S.cambios.shift(); if (c.t === "batalla" && raiz.QBA.calla(c)) continue; if (c.t === "batalla") MI.queda(c); fx.push({ x: c.x, y: c.y, t: c.t, i: ms }); }
  g.fillStyle = "#1d4a66"; g.fillRect(0, 0, w, h); g.save(); g.translate(Math.round(w / 2 - cam.x * z), Math.round(h / 2 - cam.y * z)); g.scale(z, z); g.imageSmoothingEnabled = z < 1;
  const vx = cam.x - w / 2 / z, vy = cam.y - h / 2 / z, vw = w / z, vh = h / z, ve = (x, y, m) => x > vx - m && y > vy - m && x < vx + vw + m && y < vy + vh + m;
  const sx = Math.max(0, Math.floor(vx)), sy = Math.max(0, Math.floor(vy)), sw = Math.min(W * TP - sx, Math.ceil(vw) + 2), sh = Math.min(H * TP - sy, Math.ceil(vh) + 2);
  TE.avanza(vx, vy, vw, vh);
  if (sw > 0 && sh > 0) { g.drawImage(tierra, sx, sy, sw, sh, sx, sy, sw, sh); g.drawImage(front, sx, sy, sw, sh, sx, sy, sw, sh); }
  const vis = { x: vx, y: vy, w: vw, h: vh }, F = quieto ? 0 : Math.floor(ms / 260);
  LU.suelo(g, vis, ms, F, z, eti, quieto || LU.menos);
  /* olas */
  if (z >= 1) { g.fillStyle = "rgba(190,226,232,.35)"; for (let y = Math.max(0, vy / TP | 0); y < Math.min(H, (vy + vh) / TP + 1); y++) for (let x = Math.max(0, vx / TP | 0); x < Math.min(W, (vx + vw) / TP + 1); x++) { const t = S.ter[y * W + x]; if (t < 2 && rn(x, y, 21 + (F + ((x * 7 + y * 3) % 5) >> 2) % 6) > .9) g.fillRect(x * TP + 2, y * TP + 4, 4, 1); } }
  /* agua sucia, diques, colmenas y lo que queda en el suelo */
  for (const q in S.agua || {}) { const x = q % W * TP, y = ((q / W) | 0) * TP; if (!ve(x, y, 10)) continue; g.fillStyle = "rgba(96,104,44," + Math.min(.6, .14 + S.agua[q].n / 130) + ")"; for (let b = 0; b < TP; b += 2) for (let a = 0; a < TP; a += 2) if (TE.marca(x + a, y + b) === 1) g.fillRect(x + a, y + b, 2, 2); }
  for (const q in S.lava || {}) if ((F + +q) % 5 === 0) { const x = q % W * TP, y = ((q / W) | 0) * TP; if (ve(x, y, 10)) { g.fillStyle = "#ffe98a"; g.fillRect(x + 2, y + 3, 3, 1); } }
  for (const q in S.diques || {}) { const x = q % W * TP, y = ((q / W) | 0) * TP; if (ve(x, y, 10)) g.drawImage(sprite("dique"), x, y + 3); }
  if (z >= 1.3) for (const c of S.colmenas || []) if (c.n > .2) { const x = c.x * TP, y = c.y * TP; if (ve(x, y, 10)) { g.drawImage(sprite("colmena"), x + 2, y + 1); if (F % 2) { g.fillStyle = "#ffd76a"; g.fillRect(x + (F % 7), y - 1, 1, 1); } } }
  for (const q in S.cad || {}) { const c = S.cad[q], x = q % W * TP, y = ((q / W) | 0) * TP; if (!ve(x, y, 10)) continue; const n = Math.min(6, 1 + c.n / 7), h = c.e > 24; for (let k = 0; k < n; k++) { const a = (rn(+q, k, 1) * 6) | 0, b = 1 + (rn(+q, k, 2) * 6) | 0; g.fillStyle = h ? "#e6dfcb" : k & 1 ? "#5a4640" : "#6f4a44"; g.fillRect(x + a, y + b, h ? 2 : 3, 1); if (h) { g.fillStyle = "#8f8874"; g.fillRect(x + a + 1, y + b + 1, 1, 1); } } if (c.e > 9 && c.e < 55 && c.n > 6) { g.fillStyle = "rgba(150,170,70,.5)"; g.fillRect(x + (F + +q) % 7, y - 2 - (F % 3), 2, 1); } }
  if (capa) pintaCapa(g, S, vx, vy, vw, vh);
  /* fuego */
  for (const q in S.fuego) { const x = q % W * TP, y = ((q / W) | 0) * TP; if (!ve(x, y, 10)) continue; const f = (F + +q) % 3; g.fillStyle = "#e2572b"; g.fillRect(x + 1, y + 2 + f, 6, 5 - f); g.fillStyle = "#ffb13d"; g.fillRect(x + 2, y + 1 + f, 3, 5 - f); g.fillStyle = "#ffe98a"; g.fillRect(x + 3, y + 4, 2, 2); g.fillStyle = "rgba(60,55,55,.4)"; g.fillRect(x + 2 + f, y - 4 - f * 2, 3, 3); }
  const P = S.P, lx = e => ((e.px + (e.x - e.px) * alfa) + .5) * TP, ly = e => ((e.py + (e.y - e.py) * alfa) + .5) * TP;
  const pon = (n, col, x, y, inv) => { const s = sprite(n, col); x = Math.round(x - s.width / 2); y = Math.round(y - s.height + 3); if (inv) { g.save(); g.translate(x + s.width, y); g.scale(-1, 1); g.drawImage(s, 0, 0); g.restore(); } else g.drawImage(s, x, y); }; LU.conecta(rn, pon); MI.conecta(pon); MI.suelo(g, ve, F);
  /* ruta del jugador */
  if (P && P.r) { g.fillStyle = "#fff3c4"; for (let k = P.i; k < P.r.length; k += 1) { const q = P.r[k]; g.fillRect(q % W * TP + 3, ((q / W) | 0) * TP + 3, 2, 2); } }
  /* pueblos */
  const cosas = [], encima = []; props = [];
  for (const s of S.pueblos) { const x = (s.x + .5) * TP, y = (s.y + .5) * TP; if (ve(x, y, 40)) cosas.push([y, () => {
    pintaPueblo(g, pon, s, x, y, F, quieto, z);
  }]); }
  for (const o of S.gra || []) { if (o.x !== undefined && o.e !== "ruina") { const x = (o.x + .5) * TP, y = (o.y + .5) * TP; if (ve(x, y, 80)) cosas.push([y + 3, () => grande(g, o, x, y, F)]); } else if (o.x !== undefined) { const x = (o.x + .5) * TP, y = (o.y + .5) * TP; if (ve(x, y, 20)) cosas.push([y, () => { pon("escombro", "", x - 4, y); pon("escombro", "", x + 5, y + 2); }]); } if (o.to) for (let k = 0; k < (o.nt || 0); k++) { const s = S.pueblos[o.to[k]], x = (s.x + .5) * TP + 19, y = (s.y + .5) * TP - 14; if (ve(x, y, 30)) cosas.push([y, () => senal(g, x, y, s.ruina ? 5 : F, k)]); } }
  if (P) for (const bb of raiz.QCB.todas()) { if (bb.et && !S.tuto) { raiz.QCP.pinta(g, bb, { cosas, ve, F, z, quieto, pon, spr: sprite }); const R = raiz.QCP.radio(bb, 2.45), X = (bb.x + .5) * TP, Y = (bb.y + .5) * TP; if (ve(X, Y, 120)) cosas.push([Y + R * .8, () => MI.tropa(g, X, Y, bb.ix ? { tropas: bb.tr || 0, reino: P.reino } : P, F, z, quieto, Math.max(0, R - 24))]); continue; } const b = raiz.QTU.vista(bb), x = (b.x + .5) * TP, y = (b.y + .5) * TP; cosas.push([y, () => { const pb = b.gente ? Object.values(b.gente).reduce((a, v) => a + v, 0) : 8, et = b.et || 0, n = Math.min(16, Math.ceil(pb / 4)); if (b.obra) { g.fillStyle = "#cbb48b"; g.fillRect(x + 11, y - 5, 1, 9); g.fillRect(x + 17, y - 5, 1, 9); g.fillRect(x + 10, y - 3, 9, 1); g.fillRect(x + 10, y + 1, 9, 1); } if (!et) { for (let k = 0; k < Math.min(4, 1 + n); k++) pon("campamento", "", x + [-8, 8, -2, 2][k], y + [1, 0, -7, 8][k]); if (pb) { g.fillStyle = F & 1 ? "#ffb13d" : "#e87a2c"; g.fillRect(x - 1, y - 1, 2, 3); } g.fillStyle = "#e2b04a"; g.fillRect(x + 1, y - 13, 5, 3); g.fillStyle = "#1a1720"; g.fillRect(x, y - 13, 1, 9); return; } if (b.ed.muralla) { g.fillStyle = "#9a9da3"; const r = 13 + n * .5; for (let k = 0; k < 30; k++) { const a = k / 30 * 6.283; if (k % 15 === 7) continue; g.fillRect(Math.round(x + Math.cos(a) * r * 1.15) - 1, Math.round(y + Math.sin(a) * r * .82) - 1, 3, 3); } } const cs = casas({ sem: b.sem, pop: 26 * Math.max(0, n - 2), cap0: 1 }); for (const c of cs) if (c[1] < 0) pon(c[2], "#e2b04a", x + c[0], y + c[1]); pon(et > 2 ? "castillo" : "torre", "#e2b04a", x, y + 1); g.fillStyle = "#e2b04a"; g.fillRect(x, y - 9, 5, 3); g.fillStyle = "#1a1720"; g.fillRect(x - 1, y - 9, 1, 5); for (const c of cs) if (c[1] >= 0) pon(c[2], "#e2b04a", x + c[0], y + c[1] + 2); let k = 0; const R0 = 12 + Math.sqrt(n) * 4.4; for (const [ed, sp] of EDB) if (b.ed[ed]) { const a = .4 + k++ * 1.05; pon(sp, "", x + Math.round(Math.cos(a) * R0 * 1.15), y + Math.round(Math.sin(a) * R0 * .82) + 2); } LU.base(g, b, cs, x, y, F, z, quieto); MI.tropa(g, x, y, b.ix ? { tropas: b.tr || 0, reino: P.reino } : P, F, z, quieto); }]); }
  const ag = (arr, f, m) => arr.forEach(e => { const x = lx(e), y = ly(e); if (ve(x, y, 16)) cosas.push([y + (m || 0), () => f(e, x, y, e.x < e.px)]); });
  if (z >= .9) ag(S.fauna, (a, x, y, i) => pon(a.t, "", x, a.t === "cuervo" ? y - 7 - (F + a.y & 1) : y, i));
  ag(S.bandas, (b, x, y) => { pon("bandido", "", x, y); if (b.h > 9) pon("bandido", "", x + 7, y + 3); if (F % 2) { g.fillStyle = "#ffb13d"; g.fillRect(x - 5, y + 2, 2, 2); } });
  if (P && P.et && P.et.caz) ag(P.et.caz.g, (e, x, y) => { for (let k = 0; k < Math.min(5, 1 + e.h / 3); k++) { const X = x + k * 5 - 8, Y = y + (k & 1) * 3; pon("persona", k ? "#4a3040" : "#8a1f2c", X, Y + ((F + k) & 1 ? 0 : -1)); if (k % 2 === 0) { g.fillStyle = "#6b4a2f"; g.fillRect(X + 4, Y - 6, 1, 6); g.fillStyle = (F + k) & 1 ? "#ffb13d" : "#ffe98a"; g.fillRect(X + 3, Y - 9, 3, 3); } } });
  ag(S.caravanas, (c, x, y, i) => pon("carreta", "", x, y + (F & 1 ? 0 : -.5), !i));
  raiz.QMR.pinta(g, { cosas, encima, ve, ms, F, z, pon, color: colorReino, quieto: quieto || LU.menos });
  PA.pinta(g, { sprite, globo, cosas, encima, ve, F, z, nv: est === 3, quieto, menos: LU.menos });
  for (const s of S.sitios || []) { const x = (s.x + .5) * TP, y = (s.y + .5) * TP; if (ve(x, y, 16)) cosas.push([y, () => { if (s.t === "marca") { if (!s.visto) { g.fillStyle = "#14131d"; for (let i = -4; i <= 4; i++) { g.fillRect(x + i - 1, y + i - 1, 3, 3); g.fillRect(x + i - 1, y - i - 1, 3, 3); } g.fillStyle = "#e04a3a"; for (let i = -4; i <= 4; i++) { g.fillRect(x + i, y + i, 1, 1); g.fillRect(x + i, y - i, 1, 1); g.fillRect(x + i + (i < 4 ? 1 : 0), y + i, 1, 1); g.fillRect(x + i + (i < 4 ? 1 : 0), y - i, 1, 1); } } return; } pon(s.t === "torre" ? "torreV" : s.t, "", x, y + 1); if (!s.visto && F % 4) { g.fillStyle = "#ffe98a"; g.fillRect(x + 4, y - 9, 1, 3); g.fillRect(x + 3, y - 8, 3, 1); } }]); }
  ag(S.colonos || [], (c, x, y, i) => { pon("colono", "", x, y, i); for (let k = 0; k < 3; k++) pon("gente", "", x + (i ? 6 : -6) + k * 3 * (i ? 1 : -1), y + (k & 1)); });
  if (z >= 1) ag((S.gente || []).filter(p => !p.comp && p.r), (p, x, y, i) => { pon("persona", D.ROLC[p.rol], x, y + (F & 1 ? 0 : -1), i); });
  ag(S.bestias || [], (b, x, y, i) => { if (b.t === "coloso") pon("coloso" + (F & 1), "", x, y + 4, i); if (b.t === "serpiente") pon("serp" + (F & 1), "", x, y + 2, i); if (b.t === "ciervo") pon("musgo", "", x, y + 2, !i); if (b.t === "enjambre") for (let k = 0; k < 34; k++) { g.fillStyle = k & 1 ? "#6b7a2c" : "#3e451c"; g.fillRect(x + Math.sin(k * 7.1 + ms / 190) * 15 * rn(k, 1, 1), y - 5 + Math.cos(k * 3.3 + ms / 150) * 10 * rn(k, 2, 2), 2, 1); } if (b.t === "tornado") for (let k = 0; k < 13; k++) { const w2 = 3 + k * 1.5, o = Math.sin(ms / 110 + k * .6) * 2.5; g.fillStyle = k % 3 ? "rgba(205,208,214,.75)" : "rgba(130,134,144,.8)"; g.fillRect(x - w2 / 2 + o, y - k * 2.4, w2, 2); } });
  if (S.volcan) { const v = S.volcan, x = (v.x + .5) * TP, y = (v.y + .5) * TP; if (ve(x, y, 30)) cosas.push([y + 2, () => { g.fillStyle = "#4a4148"; for (let k = 0; k < 13; k++) g.fillRect(x - 3 - k * .8, y - 9 + k, 6 + k * 1.6, 1); g.fillStyle = "#6a5d63"; for (let k = 0; k < 13; k++) g.fillRect(x - 3 - k * .8, y - 9 + k, 2 + k * .5, 1); g.fillStyle = v.act ? "#ffb13d" : v.t < 60 ? "#e2572b" : "#2b2529"; g.fillRect(x - 2, y - 9, 4, 2); if (v.act || v.t < 60) for (let k = 0; k < 4; k++) { const f = (F + k * 2) % 9; g.fillStyle = "rgba(74,68,72," + (.65 - f * .06) + ")"; g.fillRect(x - 3 + Math.sin(k + f) * 3, y - 13 - f * 2.4, 4 + f * .6, 3); } }]); }
  ag((S.rivales || []).filter(r => !r.fuera && r.r), (c, x, y, i) => pon("rival", "", x, y + (F & 1 ? 0 : -.5), !i));
  ag(S.refugiados, (r, x, y) => { for (let k = 0; k < Math.min(4, 1 + r.n / 8); k++) pon("gente", "", x + k * 3 - 4, y + (k & 1)); });
  ag(S.inspectores, (r, x, y) => { pon("inspector", "", x, y); });
  for (const e of S.ejercitos) { const q = raiz.QBA.afuera(e, lx(e), ly(e)); if (!q || !ve(q[0], q[1], 24)) continue; const [x, y] = q; cosas.push([y, () => { MI.ejercito(g, e, x, y, F, quieto); LU.junta(g, e, x, y, F); if (raiz.QCI && !e.vuelve) { const k = S.reinos[e.k], seco = d => { const t = S.ter[Q.idx(Math.max(0, Math.min(W - 1, Math.floor((x + d) / TP))), Math.max(0, Math.min(H - 1, Math.floor((y + 4) / TP))))]; return t > T.COSTA && t !== T.RIO; }; if (raiz.QCI.reinoSabe(k, "trabuquete") && seco(-23)) pon("catapulta", "", x - 23, y + 9); if (raiz.QCI.reinoSabe(k, "torreA") && seco(23)) pon("torreA", "", x + 23, y + 6); } }]); }
  raiz.QBA.todo(g, { cosas, encima, ve, pon, F, quieto, z });
  /* lo que dejaste en el mundo */
  if (P && raiz.QCO) for (const m of P.mar || []) { const x = (m.x + .5) * TP, y = (m.y + .5) * TP; if (ve(x, y, 30)) cosas.push([y + 2, () => marcaD(g, m, x, y, F)]); }
  /* escenas: gente reunida y una burbuja que dice de qué se trata */
  if (z >= .9 && raiz.QPL) for (const e of S.esc || []) { const x = (e.x + .5) * TP, y = (e.y + .5) * TP; if (ve(x, y, 24)) cosas.push([y + 1, () => escena(g, pon, e, x, y, F, quieto)]); }
  /* lo que comparten tus lugares: soldados que van a ayudar y familias que se mudan (compartir.js) */
  if (P && P.sol) ag(P.sol.l.filter(c => c.r), (c, x, y) => MI.ejercito(g, { k: P.reino, h: c.n, eq: .8, x: c.x, y: c.y, px: c.px, py: c.py, d: -1 }, x, y, F, quieto));
  if (P && P.mud) ag(P.mud.l, (c, x, y, i) => { pon("colono", "", x, y, i); for (let k = 0; k < Math.min(4, 1 + c.n / 4); k++) pon("gente", "", x + (i ? 7 : -7) + k * 3 * (i ? 1 : -1), y + (k & 1)); });
  if (P && P.tru) ag(P.tru.l, (c, x, y, i) => { if (c.r) pon("mia", "#4f86d0", x, y + (F & 1 ? 0 : -.5), !i); });
  if (P) { ag(P.cars, (c, x, y, i) => { if (c.r) pon("mia", "#c8493a", x, y, !i); }); for (const b of raiz.QCB.todas()) { if (b.rut) ag(b.rut, (c, x, y, i) => { if (c.r) pon("mia", "#d9a02e", x, y + (F & 1 ? 0 : -.5), !i); }); if (b.car) ag([b.car], (c, x, y, i) => { if (c.r) pon("mia", "#5fa07a", x, y + (F & 1 ? 0 : -.5), !i); }); } if (P.r && P.fila) for (let k = 1; k <= P.fila; k++) { const a = atras(P, lx(P), ly(P), k * 13); if (a && ve(a[0], a[1], 16)) cosas.push([a[1], () => pon("mia", "#c8493a", a[0], a[1] + (F + k & 1 ? 0 : -1), !a[2])]); } if (P.r) ag([P], (p, x, y, i) => { if (z >= 1) MI.escolta(g, x, y, P, F, i, quieto); pon("mia", "#c8493a", x, y + (F & 1 ? 0 : -1), !i); if (P.cam && P.cam.perro) pon("perro", "", x + (i ? 11 : -11), y + 1 + (F & 1 ? 0 : -1), i); if (z >= .9 && P.r && raiz.QCO && raiz.QCO.asuntos().length) encima.push(() => globo(g, "duda", x, y - 32, F)); }, 1); }
  cosas.sort((a, b) => a[0] - b[0]).forEach(c => c[1]()); encima.forEach(f => f());
  if (P && P.vivo && !P.obs) { const x = lx(P), y = ly(P) - (P.r ? 12 : 20) + (F & 1); g.fillStyle = "#1a1720"; g.fillRect(x - 4, y - 1, 9, 4); g.fillRect(x - 2, y + 2, 5, 3); g.fillStyle = "#ffd76a"; g.fillRect(x - 3, y, 7, 2); g.fillRect(x - 1, y + 2, 3, 1); g.fillRect(x, y + 3, 1, 1); }
  if (S.dragon) { const d = S.dragon, x = lx(d), y = ly(d) - (d.est === "duerme" ? 0 : 14); if (d.est !== "duerme") { g.fillStyle = "rgba(0,0,0,.25)"; g.fillRect(x - 8, y + 16, 16, 4); } pon(d.est === "duerme" ? "dragon1" : "dragon" + (F & 1), "", x, y, d.x < d.px); }
  LU.encima(g, vis, ms, F, z, quieto || LU.menos);
  /* efectos */
  let luzR = 0;
  fx = fx.filter(f => ms - f.i < 1500); for (const f of fx) { const x = (f.x + .5) * TP, y = (f.y + .5) * TP, p = (ms - f.i) / 1500; if (f.t === "rayo") { if (p < .1) luzR = 1; if (p < .25) { g.fillStyle = "#fffbe0"; let a = x; for (let k = 0; k < 9; k++) { a += rn(k, f.x, f.y) > .5 ? 2 : -2; g.fillRect(a, y - 40 + k * 5, 2, 6); } } continue; } if (f.t === "bandera") { for (let k = 0; k < 26; k++) { const a = k / 26 * 6.283, d = 6 + p * 34; g.fillStyle = ["#ffd76a", "#fff3c4", "#e9b94f"][k % 3]; g.globalAlpha = 1 - p; g.fillRect(Math.round(x + Math.cos(a) * d * 1.15), Math.round(y + Math.sin(a) * d * .8 - Math.sin(p * 3.14) * 6), 2, 2); } g.globalAlpha = 1; continue; } if (f.t === "batalla") MI.choque(g, x, y, p); if (f.t === "batalla" || f.t === "guerra") { g.globalAlpha = .5 * (1 - p); g.fillStyle = "#cbb99a"; for (let k = 0; k < 7; k++) g.fillRect(Math.round(x + (rn(k, f.x, 8) - .5) * 22 * (.5 + p)), Math.round(y + 2 - rn(k, f.y, 9) * 6 - p * 7), 4, 3); g.globalAlpha = 1; } const c = { batalla: ["#f3ead6", "#b8452f"], fuego: ["#ffb13d", "#e2572b"], peste: ["#a8c256", "#5d7a2c"], guerra: ["#e2b04a", "#b8452f"] }[f.t] || ["#fff", "#ccc"]; for (let k = 0; k < 10; k++) { const a = rn(k, f.x, 5) * 6.28, d = p * (14 + rn(k, f.y, 6) * 14); g.fillStyle = c[k & 1]; g.globalAlpha = 1 - p; g.fillRect(x + Math.cos(a) * d, y + Math.sin(a) * d * .7 - p * 8, 2, 2); } g.globalAlpha = 1; }
  if (sel) { const x = (sel.x + .5) * TP, y = (sel.y + .5) * TP, r = (sel.r || 7) + (F & 1); g.fillStyle = "#fff3c4"; for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { g.fillRect(x + a * r - (a > 0 ? 4 : 0), y + b * r * .85, 4, 1); g.fillRect(x + a * r - (a > 0 ? 1 : 0), y + b * r * .85 - (b > 0 ? 3 : 0), 1, 4); } }
  g.restore();
  /* nombres, en tamaño de pantalla */
  g.textAlign = "center"; g.lineJoin = "round";
  if (z >= .75) for (const s of S.pueblos) { const ar = raiz.QBA.arriba(s, z), x = ((s.x + .5) * TP - cam.x) * z + w / 2, y = ((s.y + .5) * TP - cam.y) * z + h / 2 + (ar ? -ar * z : (Math.max(12, raiz.QZ.radio(s) * .84) + (s.muro ? 5 : 2)) * z + 13); if (x < -60 || y < -20 || x > w + 60 || y > h + 30) continue; const cap = !s.ruina && S.reinos[s.k].cap === s.id; g.font = (cap ? "600 14px" : "500 12px") + ' "IBM Plex Sans",system-ui,sans-serif'; g.lineWidth = 4; g.strokeStyle = "rgba(20,17,26,.85)"; const n = s.n + (s.ruina ? " †" : ""); g.strokeText(n, x, y); g.fillStyle = s.ruina ? "#a9a49a" : cap ? "#ffe2a0" : "#f6efdf"; g.fillText(n, x, y);
      if (!s.ruina) { const av = []; if (s.peste) av.push(["#a8c256", "peste"]); if (s.mal > .2) av.push(["#d59ac2", "fiebres"]); if (s.hambre > .25) av.push(["#f0b04a", "hambre"]); if (s.ira > 60) av.push(["#ff7d5c", "revuelta"]); if (S.contratos.some(c => c.s === s.id)) av.push(["#ffe07a", "encargo"]); if (av.length && z >= 1.2) { g.font = '500 11px "IBM Plex Sans",sans-serif'; const t = av.map(a => a[1]).join(" · "); g.lineWidth = 3; g.strokeText(t, x, y + 13); g.fillStyle = av[0][0]; g.fillText(t, x, y + 13); } } }
  if (P && z >= .75) for (const b of raiz.QCB.todas()) { const x = ((b.x + .5) * TP - cam.x) * z + w / 2, y = ((b.y + .5) * TP - cam.y) * z + h / 2 + (raiz.QCP.radio(b) > 22 ? raiz.QCP.radio(b) * .84 + 4 + 13 / z : 22) * z; g.font = '600 13px "IBM Plex Sans",system-ui,sans-serif'; g.lineWidth = 4; g.strokeStyle = "rgba(20,17,26,.85)"; g.strokeText(b.n, x, y); g.fillStyle = "#ffd76a"; g.fillText(b.n, x, y); }
  /* luz de la estación y clima */
  LU.luz(g, w, h, ms, alfa, quieto || LU.menos); if (luzR && !quieto && !LU.menos) { g.fillStyle = "rgba(236,242,255,.2)"; g.fillRect(0, 0, w, h); }
  const e = Q.estacion(), c = S.clima, agua = c === "lluvia" || c === "tormenta";
  if (agua && e !== 3) { g.fillStyle = c === "tormenta" ? "rgba(18,24,46,.34)" : "rgba(28,42,66,.17)"; g.fillRect(0, 0, w, h); if (!quieto) { g.strokeStyle = "rgba(190,214,232,.42)"; g.lineWidth = 1; g.beginPath(); for (let k = 0; k < w * h / 5200; k++) { const x = (rn(k, 1, 1) * (w + 80) + ms * .06) % (w + 40) - 20, y = (rn(k, 2, 2) * h + ms * (.55 + rn(k, 3, 3) * .3)) % (h + 20) - 10; g.moveTo(x, y); g.lineTo(x + 2, y + 9); } g.stroke(); } }
  else if (e === 3 && (agua || rn(S.dia >> 3, 1, 1) > .5)) { g.fillStyle = "rgba(255,255,255,.8)"; for (let k = 0; k < w * h / 6500; k++) { const x = (rn(k, 1, 1) * w + (quieto ? 0 : Math.sin(ms / 900 + k) * 14 + ms * .012)) % w, y = (rn(k, 2, 2) * h + (quieto ? 0 : ms * (.03 + rn(k, 3, 3) * .04))) % h; g.fillRect(x, y, k % 3 ? 2 : 3, k % 3 ? 2 : 3); } }
  if (S.ceniza > 0) { g.fillStyle = "rgba(48,40,44," + Math.min(.34, .12 + S.ceniza / 300) + ")"; g.fillRect(0, 0, w, h); if (!quieto) { g.fillStyle = "rgba(190,184,184,.5)"; for (let k = 0; k < w * h / 9000; k++) g.fillRect((rn(k, 5, 5) * w + ms * .01) % w, (rn(k, 6, 6) * h + ms * .025) % h, 2, 2); } }
  if (c === "sequia") { g.fillStyle = "rgba(226,140,40,.1)"; g.fillRect(0, 0, w, h); }
}
/* una escena en el mapa. Cada persona se mueve según lo que pasa */
const BUR = {
  amor: ["#ff7d9c", ".#.#.", "#####", "#####", ".###.", "..#.."], pelea: ["#e2572b", "#...#", ".#.#.", "..#..", ".#.#.", "#...#"], triste: ["#5b8fd0", "..#..", ".###.", "#####", "#####", ".###."], musica: ["#8a5cc2", "..###", "..#.#", "..#..", "###..", "###.."],
  oro: ["#c98a1c", ".###.", "#.###", "#.###", "#####", ".###."], hambre: ["#a8652c", ".###.", "#####", "#####", "#####", "....."], risa: ["#d9822c", "#...#", ".....", "#...#", ".###.", "....."], alerta: ["#d63c2c", "..#..", "..#..", "..#..", ".....", "..#.."], duda: ["#3f7a45", ".##..", "...#.", "..#..", ".....", "..#.."]
};
/* árboles que crecen con los años, piedras que se juntan y bancas. Cada estado se dibuja una vez y se guarda */
const MARS = {};
function marcaD(g, m, x, y, F) {
  const n = m.t === "arbol" ? raiz.QCO.nivA(m) : 0, es = Q.estacion(), k = [m.t, m.q, n, es, m.st, m.to, m.fl, m.re, m.co ? F & 1 : "", m.ni, !!m.n].join("|"); let c = MARS[k];
  if (!c) {
    c = MARS[k] = document.createElement("canvas"); c.width = 44; c.height = 48; const h = c.getContext("2d"), r = (col, a, b, w, z) => { h.fillStyle = col; h.fillRect(22 + a, 40 + b, w, z); };
    if (m.t === "piedra") { r("rgba(0,0,0,.2)", -4, 3, 9, 1); if (m.st) { r("#6d7078", -6, 0, 12, 3); r("#8a8d95", -6, 0, 11, 2); r("#8a8d95", -4, -3, 8, 3); r("#a9acb3", -4, -3, 6, 2); r("#b9bcc3", -2, -6, 5, 3); r("#d8dade", -2, -6, 3, 1); r("#e6e8ea", -1, -8, 2, 2); r("#5a9a48", -5, 2, 2, 1); } else { r("#8a8d95", -2, -5, 4, 8); r("#b9bcc3", -2, -5, 2, 7); r("#d8dade", -2, -6, 3, 1); r("#5b5e66", -1, -3, 2, 1); r("#5b5e66", -1, -1, 2, 1); if (m.to) { r("#7d8088", 3, 1, 4, 2); r("#a9acb3", 4, -1, 2, 2); r("#8a8d95", -5, 1, 2, 2); } } if (m.fl) { r("#ff7d9c", -4, 2, 1, 1); r("#ffd76a", -5, 1, 1, 1); r("#fff", 3, 2, 1, 1); } }
    else if (m.t === "banca") { r("rgba(0,0,0,.2)", -5, 3, 11, 1); r("#a5703f", -5, -5, 10, 1); r("#7a4f2c", -5, -3, 10, 1); r("#c08a50", -5, -1, 10, 1); r("#7a4f2c", -5, 0, 10, 1); r("#5a3a20", -5, -5, 1, 8); r(m.re ? "#5b8fd0" : "#5a3a20", 4, -5, 1, 8); }
    else if (m.q === "toco") { r("rgba(0,0,0,.2)", -3, 3, 8, 1); r("#5a3a20", -2, 0, 5, 3); r("#7a4f2c", -2, 0, 2, 3); r("#d8b07a", -2, -1, 5, 1); r("#a5703f", 0, -1, 1, 1); }
    else if (!n) { r("#5a3a20", 0, 0, 1, 3); r("#7fc05a", -2, -1, 2, 1); r("#a8dc7a", 1, -2, 2, 1); r("#7fc05a", 0, -2, 1, 2); }
    else {
      const v = es === 3 ? ["#f4f8fa", "#d5e0e6", "#a9b8c2"] : es === 2 ? ["#f0b04a", "#d07a2c", "#9a4a20"] : es === 0 ? ["#f7c8d8", "#8fce6a", "#5a9a48"] : ["#8fce6a", "#5a9a48", "#38703a"], R = [0, 3, 5, 8, 11][n], al = [0, 3, 6, 9, 12][n], w = [0, 1, 2, 3, 4][n]; r("rgba(0,0,0,.22)", -R + 1, 3, R * 2, 1);
      r("#4a2f1a", -(w >> 1), 3 - al, w, al); r("#7a4f2c", -(w >> 1), 3 - al, Math.max(1, w >> 1), al); if (n > 2) { r("#4a2f1a", -(w >> 1) - 1, 2, 1, 1); r("#4a2f1a", -(w >> 1) + w, 2, 1, 1); }
      const cy = 3 - al - R + 2, bol = n < 2 ? [[0, 0, R]] : [[0, 0, R * .82], [-R * .5, R * .22, R * .55], [R * .5, R * .22, R * .55], [0, -R * .4, R * .6], [-R * .25, -R * .2, R * .6]];
      for (let j = -R - 1; j <= R + 1; j++) for (let i = -R - 1; i <= R + 1; i++) { if (!bol.some(b => Math.hypot(i - b[0], j - b[1]) < b[2])) continue; const l = (i * .7 + j) / R + (rn(i + 40, j + 40, n) - .5) * .7; r(l < -.55 ? v[0] : l < .3 ? v[1] : v[2], i, cy + j, 1, 1); }
      if (m.co) { const q = F & 1; r("#d8b07a", -R + 1, cy + 3, 1, al + R - 5 - cy - al + 1 > 3 ? 2 - cy - 3 : 3); r("#d8b07a", -R + 4, cy + 3, 1, 2 - cy - 3); r("#7a4f2c", -R + (q ? 0 : 1), 0, 5, 1); } if (m.ni) { r("#7a4f2c", 2, cy - 2, 4, 2); r("#1a1720", 3, cy - 3, 1, 1); } if (m.n) { r("#ffd76a", -R - 2, 2, 1, 1); r("#ff7d9c", -R - 1, 1, 1, 1); r("#fff", -R, 2, 1, 1); }
    }
  }
  g.drawImage(c, Math.round(x) - 22, Math.round(y) - 40);
}
const ROPA = ["#a5673f", "#4a6fa5", "#6d8f3c", "#b8452f", "#8a5cc2", "#d0a040", "#4f8f86"];
function escena(g, pon, e, x, y, F, quieto) {
  const X = raiz.QPL.ESC[e.k]; if (!X) return; const f = quieto ? 0 : F, i = X.i, c = e.p.map(id => { const p = Q.S.gente.find(p => p.id === id); return p ? D.ROLC[p.rol] : null; });
  for (let k = X.n - 1; k >= 0; k--) { const prot = k < 2 && c.length; let dx, dy, sal = 0; if (i === "pelea" && k < 2) { dx = (k ? 3 : -3) + ((f + k) & 1 ? (k ? -1 : 1) : 0); dy = 0; } else if (e.k === "cola") { dx = k * 5 - 12; dy = k & 1; } else if (e.k === "ninos" || e.k === "perro") { dx = k * 5 - 10 + (f % 4); dy = (k + f) & 1; } else { const a = k / Math.max(1, X.n) * 6.283 + 1; dx = Math.round(Math.cos(a) * (prot ? 3 : 8)); dy = Math.round(Math.sin(a) * (prot ? 1 : 4)); } if ((i === "musica" || i === "risa" || i === "amor") && (f + k) & 1) sal = 1; pon("persona", prot && c[k] || ROPA[(e.id + k * 3) % ROPA.length], x + dx, y + dy - sal); }
  if (X.an) pon(X.an === "ciervo" && e.q ? e.q : X.an, "", x, y + (f % 6 === 0 ? -1 : 0)); if (e.k === "perro") pon("perro", "", x + 12 + (f % 4), y); if (i === "alerta" && (e.k === "techo" || e.k === "huelga")) { g.fillStyle = f & 1 ? "#ffb13d" : "#e2572b"; g.fillRect(x - 1, y - 1, 3, 4); }
  globo(g, i, x, y - 21, f);
}
function globo(g, i, x, y, f) {
  const m = BUR[i], bx = Math.round(x) - 5, by = Math.round(y) + (f >> 1 & 1); g.fillStyle = "#1a1720"; g.fillRect(bx - 1, by - 1, 11, 10); g.fillRect(bx + 3, by + 9, 3, 2); g.fillStyle = "#fbf3df"; g.fillRect(bx, by, 9, 8); g.fillRect(bx + 4, by + 8, 1, 2); g.fillStyle = m[0]; for (let r = 0; r < 5; r++) for (let q = 0; q < 5; q++) if (m[r + 1][q] === "#") g.fillRect(bx + 2 + q, by + 2 + r - (r > 3 ? 0 : 0), 1, 1);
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
raiz.QP = { get props() { return props; }, TP, lienzo: f => f ? front : tierra, get capa() { return capa; }, set capa(c) { capa = c; }, iniciar, cuadro, icono, objeto, colorReino, sprite, reiniciar() { MI.reiniciar(); est = -1; ud = -1; fx = []; } };
})(window);
