/* Quinto Reino: dibujos de los lugares con globo y de los adornos del paisaje (lugares.js). Solo navegador, solo mira la partida y nunca usa su azar.
   SP: un dibujo por lugar; si el lugar tiene aspecto (l.e) y existe "nombre_aspecto", se usa ese. FX: lo que se mueve en cada aspecto. */
(function (raiz) {
"use strict";
const PAL = { V: "#2f6b45", B: "#2b4a86", c: "#8fd0e0", W: "#d8cba8", x: "#2a2433", l: "#b98552", R: "#8a2f2a", q: "#d77fa1", u: "#6a5a9a" };
const SP = {
  l_cantera: ["...ggggggg....", ".gghhhhhhhgg..", "gghGGGGGGGhgg.", "ghGVVVVVVVGhgg", "ghGVccVVVVGGhg", "gGGVVVVccVVGhg", ".gGGVVVVVVGGg.", "..gGGGGGGGGg.."],
  l_cantera_seca: ["...ggggggg....", ".gghhhhhhhgg..", "gghGGGGGGGhgg.", "ghGtttTtttGhgg", "ghGtmmtTttGGhg", "gGGttkttmmtGhg", ".gGGttttktGGg.", "..gGGGGGGGGg.."],
  l_cantera_peces: ["...ggggggg....", ".gghhhhhhhgg..", "gghGGGGGGGhgg.", "ghGbbbbbbbGhgg", "ghGbobbbbbGGhg", "gGGbbbbobbbGhg", ".gGGbbbbbbGGg.", "..gGGGGGGGGg.."],
  l_tunel: ["....gggggg...", "..gghhhhhGg..", ".gghMMMMMGGg.", ".ghMmlmmlMGg.", "gghMlmmlmMGGg", "gGhMmmlmmMGGg", "gGhMlmmmlMGGg"],
  l_tunel_abierto: ["....gggggg...", "..gghhhhhGg..", ".gghxxxxxGGg.", ".ghxxxyxxxGg.", "gghxxxxxxxGGg", "gGhxmxxxmxGGg", "gGhmmmmmmmGGg"],
  l_minaviva: ["....ggggg....", "..ggghhhGGg..", ".ggmmmmmmmGg.", ".gmxxxxxxxmG.", "ggmxxaxxxxmGG", "gGmxxxxxaxmGG", "gGmxxGGGxxmGG", "...m.m.m.m..."],
  l_minaviva_abierta: ["....ggggg....", "..ggghhhGGg..", ".ggmmmmmmmGg.", ".gmxxxyxxxmG.", "ggmxxxxxxxmGG", "gGmxaxxxxxmGG", "gGmxGGGxxxmGG", "..mGmGmGmGm.."],
  l_minaviva_humo: ["....ggggg...GG", "..ggghhhGGg.gg", ".ggmmmmmmmGggg", ".gmxxxyxxxmGgg", "ggmxxxxxxxmGmm", "gGmxaaxxxxmGmn", "gGmGGGGGxxmGmm", "..mGmGmGmGm..."],
  l_bodega: ["..ggggggggg..", ".ghhhhhhhhhg.", ".ghGGGGGGGhg.", ".ghGxxxxxGhg.", ".ghGxGGGxGhg.", ".gGggggggGGg.", "..vv.....vv.."],
  l_bodega_farol: ["...........k.", "..gggggggg.y.", ".ghhhhhhhhhkg", ".ghGGGGGGGhkg", ".ghGxxoxxGhg.", ".ghGxGGGxGhg.", ".gGggggggGGg.", "..vv..ll.vv.."],
  l_molinosolo: ["..m.......", "...m...m..", "....rrm...", "...rrrr...", "...wwww...", "..twwwW...", "..wwxwW...", "..wwwwW.v.", ".vwwMwW.vv"],
  l_molinosolo_gira: ["..........", "....rr....", "...rrrr...", "...wwww...", "...wwwW...", "..wwxwW...", "..wwwwW...", "..wwMwW.a.", "..wwMwW.aa"],
  l_molinosolo_vive: ["..........", "....rr....", "...rrrr...", "...wwww...", "...wwwW...", "..wwywW...", "..wwwwW.w.", "..wwMwWkrk", ".vwwMwW.vv"],
  l_posadasola: ["...TTTTTT....", "..TTTTTTTT...", ".TTTTTTTTTTmm", "..WWWWWWWW.m.", "..WxmWWmxW.WW", "..WmxWWxmW...", "..WWWMMWWWv..", ".vWWvMMvWWvv."],
  l_posadasola_luz: ["...rrrrrr....", "..rrrrrrrr...", ".rrrrrrrrrrmm", "..wwwwwwww.m.", "..wyywwyyw.aa", "..wyywwyyw...", "..wwwMMwww...", ".qwwwMMwwwq.."],
  l_puentemedio: [".............m.", "..gggggggg...m.", "ghhhhhhhhhhg.m.", "gggGGggGGggGg..", "gG..gg..gg..G..", "gG..gg..gg.....", "gG..gg..gg.....", "GG..GG..GG....."],
  l_puentemedio_entero: ["...............", "..gggggggggggg.", "ghhhhhhhhhhhhhg", "gggGGggGGggGGgg", "gG..gg..gg..gG.", "gG..gg..gg..gG.", "gG..gg..gg..gG.", "GG..GG..GG..GG."],
  l_puentemedio_flores: ["...............", "..gggggggggggg.", "ghhhhhhhhhhhhhg", "gggGGggGGggGGgg", "gG..gg..gg..gG.", "gGbvggvbggbvgG.", "gGvbggbvggvbgG.", "GGbcGGcbGGbcGG."],
  l_fuerte: ["...k...........", "...uu..........", "...uuu....h.h.h", "h.hk.h....hhhhh", "hhhhh.....ggggg", "ggggghhhhhgggng", "gngGgggggggggGg", "gggggggxxgggggg", "gGggGggxxgGgggG", "gggggGgxxgggGgg"],
  l_fuerte_tuyo: ["...k...........", "...aa..........", "...aaa....h.h.h", "h.hk.h....hhhhh", "hhhhh.....ggggg", "ggggghhhhhgggyg", "gygGgggggggggGg", "gggggggMMgggggg", "gGggGggMMgGgggG", "gggggGgMMgggGgg"],
  l_fuerte_vive: ["...k...........", "...aa..........", "...aaa....h.h.h", "h.hk.h....hhhhh", "hhhhhwbwrwggggg", "ggggghhhhhgggyg", "gygGgggggggggGg", "gggggggMMgggggg", "gGggGggMMgGgggG", "vrvrvgvMMvrvvrv"],
  l_carruaje: ["....aaaa.....", "..mm....mm...", ".m..RRRRRRaa.", "m.m.RrrrrRRa.", ".mm.RrccrrRa.", "..m.RrccrrRa.", "....aRRRRRa..", "..v...mm.v..."],
  l_campana: ["....a....", "...rrr...", "..rrrrr..", ".rrrrrrr.", "..hxxxh..", "..hxaxh..", ".vhhhhhv.", "vvmMmMmvv"],
  l_campana_farol: ["....y....", "...yky...", "..rrrrr..", ".rrrrrrr.", "..hxxxh..", "..hxaxh..", ".vhhhhhv.", "vvmMmMmvv"],
  l_campana_zanja: ["......a......", ".....rrr.....", "....rrrrr....", "...rrrrrrr...", "....hxxxh....", "....hxaxh....", "TT..hhhhh..TT", "tTT.hhnhh.TTt", "ttTTTTTTTTTtt"],
  l_campana_casas: ["......a........", ".....rrr.......", "....rrrrr......", "...rrrrrrr.....", "....hxxxh.TTT..", ".TT.hxaxhTTTTT.", "TTTThhhhh.WWW..", ".WW.hhnhh.WbW..", ".WbWhhMhh.WbW.."],
  l_cementeriocar: ["m.....m....m....", ".m.....m....m...", "..WWW...WWW..WW.", ".WWWWW.WWWWWWWWW", ".mmmmm.mMmmm.mmm", "Mk...k.k..k.M..k", "q...m.....m..v..", ".v...m.q...m....", "...WWW...tWWt...", "..mmmmm..mmmm.v.", ".vk...k..k..kq.."],
  l_arbolhueco: ["......vvvvvv.....", "...vvvvyvvvvvv...", "..vvyvvvvvvvvvvv.", ".vvvvvvVVvvvyvvvv", ".vvVVvvvvvvvvVVvv", "vvvvvvyvvvVvvvvvv", ".vVvvvvVVvvvyvvv.", "..vvVVMMMMMVVvv..", "....vMMmmMMMv....", ".....MMMmMMM.....", ".....MMxxxMM.....", ".....MMxmxMM.....", "....MMMxmxMMM....", "...MM.MxmxM.MM..."],
  l_arbolhueco_farol: ["......vvvvvv.....", "...vvvvyvvvvvv...", "..vvyvvvvvvvvvvv.", ".vvvvvvVVvvvyvvvv", ".vvVVvvvvvvvvVVvv", "vvvvvvyvvvVvvvvvv", ".vVvvvvVVvvvyvvv.", "..vvVVMMMMMVVvv..", "....vMMmmMMMv....", ".....MMMmMMM.....", ".....MMyyyMM.....", "...yaMMyoyMM.....", "...kMMMyoyMMM....", "...MM.MyoyM.MM..."],
  l_termas: ["....ggg......", "..gghhhgg.gg.", ".ghcccccchhg.", "ghcccwccccchg", "gGccccccwccGg", ".gGcccccccGg.", "..gGGGGGGGg.."],
  l_termas_bancas: ["....ggg......", "..gghhhgg.gg.", ".ghcccccchhg.", "ghcscwcccscGg", "gGccccsccccGg", ".gGcccccccGg.", "..gGGGGGGGg..", ".mmmm...mmmm.", ".M..M...M..M."],
  l_estrella: ["...TTTTTT....", ".TTmmmmmmTT..", "TTmMMnnnMMmT.", "TmMMnxxunMMmT", "TmMMnxuxnMMmT", "TTmMMnnnMMmTT", ".TTTmmmmmTTT."],
  l_estrella_cerca: ["m...m...m...m", "mmmmmmmmmmmmm", "m..TmmmmmT..m", "..TmMnnnMmT..", "..TmnxxunmT..", "..TmnxuxnmT..", "m..TmnnnmT..m", "mmmmmm.mmmmmm", "m...m...m...m"],
  l_estrella_flores: ["m...m...m...m", "mmmmmmmmmmmmm", "m.uxvuxvuxv.m", ".xvumnnnmvux.", ".uvmnxxunmvu.", ".xvmnxuxnmvx.", "muxvmnnnmvuxm", "mmmmmm.mmmmmm", "m...m...m...m"],
  l_huesos: ["...w...w...w...w........", "..w...w...w...w...www...", ".ww..ww..ww..ww..wwwwww.", ".w...w...w...w..wwxxwwww", "wwWwwWwwWwwWwwWwwwxxwwxw", ".W...W...W...W..Wwwwwwww", ".W...W...W...W...wWwWwW.", "..W...W...W...W...w.w.w."],
  l_huesos_huevo: ["...w...w...w...w........", "..w...w...w...w...www...", ".ww..ww..ww..ww..wwwwww.", ".w...w...w...w..wwooww.w", "wwWwwWwwWwwWwwWwwwoowwxw", ".W...W...W...W..Wwwwwwww", ".W...W...W...W...wWwWwW.", "..W...W...W...W...w.w.w."],
  l_huesos_roto: ["...w...w...w...w........", "..w...w...w...w...www...", ".ww..ww..ww..ww..wwwwww.", ".w...w...w...w..wwxxwwww", "wwWwwWwwWwwWwwWwwwxxwwxw", ".W...W...W...W..Wwwwwwww", "cW.c.W.cbW...W...wWwWwW.", "cbbc..W...W...W...w.w.w."],
  l_laberinto: ["VVVVVVVVVVVVVVV", "VvvvvvvvvvvvvvV", "VvVVVVVvVVVVVvV", "VvVvvvVvVvvvVvV", "VvVvVVVvVvVvVvV", "VvVvvvvhvvVvVvV", "VvVVVVvhvVVvVvV", "VvvvvVvvvvvvVvV", "VVVVvVVVVVVVVvV", "VqvvvvvvvvvvvvV", "VVVVVVV.VVVVVVV"],
  l_huertosolo: ["..vvv...vvv...vvv.", ".vrvrv.vrvvv.vvrvr", ".vvrvv.vvrvr.vrvvv", "..vMv...vMv...vMv.", "...M.....M.....M..", "..vvv...vvv...vvv.", ".vvrvr.vrvrv.vrvvv", ".vrvvv.vvvrv.vvvrv", "..vMv...vMv...vMv.", "...M.....M.....M.."],
  l_huertosolo_cuidado: ["..vvv...vvv...vvv.", ".vrvrv.vrvvv.vvrvr", ".vvrvv.vvrvr.vrvvv", "..vMv...vMv...vMv.", "m..M..m..M..m..M.m", "mmmmmmmmmmmmmmmmmm", "m.vvv.m.vvv.m.vvvm", ".vvrvr.vrvrv.vrvvv", "..vMv...vMv...vMv.", "...M.....M...ltM.."],
  l_ermitana: ["....TT.....", "...TTTT....", "..TTTTTT...", ".TTTTTTTT..", "..mxmmMm...", "..mmmmMm.v.", ".vmmmmMm.vv"],
  l_ermitana_flores: ["....TT.....", "...TTTT....", "..TTTTTT...", ".TTTTTTTT..", "..mymmMm...", "q.mmmmMm.q.", "vqmmmmMmqvq"],
  l_ermitana_luz: ["....TT.........", "...TTTT........", "..TTTTTT.......", ".TTTTTTTT......", "..mymmMm.......", "q.mmmmMm.s.s.s.", "vqmmmmMm.b.r.a.", "........mmmmmmm"],
  l_circo: ["WWWW......WWWW.", "WrrWW....WWbbWW", "mmmmmm...mmmmmm", ".k..kM.a..k..k.", ".....r.kkk.....", "..s.rrr.MMM.s..", ".bbb.s..MmM.q..", "..b..a..M.M.q.."],
  l_circo_carpa: [".......a.......", ".......rr......", "......wrw......", ".....rwrwr.....", "....rrwrwrr....", "..rrwwrrrwwrr..", ".rrwwwrrrwwwrr.", "rrwwwrrxrrwwwrr", ".rwwwrxxxrwwwr.", ".rwwwrxyxrwwwr.", ".rwwwrxyxrwwwr."],
  l_excavacion: ["TT........TTT.", "tTT..mm.mm.tTT", "...TTTTTTTT...", "..TmmmmmmmmT..", ".TmMMMMhMMMmT.", ".TmMMMhhhMMmT.", "..TmmmmmmmmT..", "s..TTTTTTTT..s", "b............t"],
  l_excavacion_hondo: ["TTT.......TTTT", "tTTTmm.mmTTtTT", "..TTTTTTTTTT..", ".TmmmmmmmmmmT.", "TmMMnnnnnnMMmT", "TmMnnhhhhnnMmT", "TmMnhhgghhnMmT", "TmMMghnnhgMMmT", ".TmmghnnhgmmT.", "..TTTGGGGTTT.."],
  l_excavacion_templo: ["......a.......", "....hhhhh.....", "..hhhghghhh...", ".hhhghhhghhhh.", "hhhhhhhhhhhhhh", ".g.g.gyyg.g.g.", ".g.g.gyyg.g.g.", ".g.g.gyyg.g.g.", "gggggGGGGggggg"],
  l_mercadillo: ["..uuuu....RRRR..", ".uuuuuu..RRRRRR.", "uuuuuuuuRRRRRRRR", "m.y..m..m..y..m.", "mapbvm..mrahtcm.", "mmmmmm..mmmmmmm.", "..k..s...s...k..", "..y..u...n...y.."],
  l_faro: ["...rr...", "..rrrr..", "..xcxx..", ".gggggg.", "..wwww..", "..rrrr..", "..wwwW..", "..wxwW..", "..rrrR..", ".wwwwWW.", ".wwwwWW.", ".rrrrRR.", ".wwMwWW.", "gwwMwWWg"],
  l_faro_luz: ["...rr...", "..rrrr..", "..yyyy..", ".gggggg.", "..wwww..", "..rrrr..", "..wwwW..", "..wywW..", "..rrrR..", ".wwwwWW.", ".wwwwWW.", ".rrrrRR.", ".wwMwWW.", "gwwMwWWg"],
  l_estatua: ["t...hh...t", "ttttttttth", "t..hhhh..h", "t..hhhh..h", "ttttttttth", "t.hghhghGt", "t.hghhghGt", "ttttttttGt", "t..hhhh..t", "t..hg.gh.t", ".gggggggg.", "gggGGGGggg"],
  l_estatua_cara: ["....hh....", "...hxxh..h", "...hhhh..h", "...hRRh..h", "..hhhhhhhh", ".hghhghG..", ".hghhghG..", ".hhhhhhG..", "...hhhh...", "...hg.gh..", ".gggggggg.", "gggGGGGggg"],
  l_estatua_flores: ["....hh....", "...hxxh..h", "...hhhh..h", "...hRRh..h", "..hhhhhhhh", ".hghhghG..", ".hghhghG..", ".hhhhhhG..", "...hhhh...", "...hg.gh..", "qgygggqgg.", "vqvryvqrvq"],
  l_jardin: ["...vvVvvvVvv...", ".vvVhvhhVvhvvv.", "vVhhghhghhhVhvv", "vhgvvqvvvrvvghv", "hhvvrvccvvqvvhh", "vhhgvvccvvghhVv", "vVhhvhhhMMhhvvV", ".vvhVhvhMMhVhv."],
  l_jardin_abierto: ["...vvVvvvVvv...", ".vvVhvhhVvhvvv.", "vVhhghhghhhVhvv", "vhgvvqvvvrvvghv", "hhvvrvccvsqvvhh", "vhhgvsccmmghhVv", "vVhhvhhhyyhhvvV", ".vvhVhvhyyhVhvq"],
  /* adornos */
  a_estatuacaida: [".........h..", "hhh.......h.", "hxhhhhhhhhhg", "hhhghhghhgG.", ".gGGgggGGg.v"],
  a_arco: ["..hhhhhh..", ".hggggggh.", "hhG....ghh", "hg......gG", "hg......gG", "hg......gG", "hgv....vgG"],
  a_carretarota: ["m.........", ".m..WWW...", "..m.W.WWW.", "...mmmmmM.", ".kk..mMm..", "k..k....kk", ".kk.v..k.k"],
  a_barcoseco: ["......m......", "......mW.....", "......mWW....", "......m.W....", "M.....m.....M", "MmmmmmmmmmmmM", ".MmMmmxmMmmM.", "..MMmmmmmMM..", "T..TTTTTTT..T"],
  a_farolviejo: [".kkk.", ".kWk.", ".kkk.", "..k..", "..k..", "..k..", ".gkg."],
  a_altar: ["..a.r..", ".hhhhh.", "..ggg..", "..gGg..", ".ggggg.", "v.q.v.."],
  a_esqueleto: ["..w..w..w......", ".w..w..w...www.", ".w..w..w..wxwww", "wwWwwWwwWwwwwxw", ".W..W..W...w.w."],
  a_columnas: ["hhh.........", ".g...hhh....", ".h....g.....", ".g....h..hhh", ".h....g...g.", ".g..v.h...h.", "ggg..ggg.ggg"],
  a_espadapiedra: ["...a...", "..aaa..", "...h...", "...h...", ".ghhgg.", "gghhGGg", "gGgGGgG"],
  a_pozoroto: ["m.......", "mm......", "m.mm..m.", "ggg..ggg", "gxxxxxGg", "gGgGg.gg"],
  a_troncocaido: ["............lM", ".MmMmmMmMmmMlM", "MmmMmmmmMmmmMl", ".MMvMMMvvMMMMv"],
  a_cabezapiedra: ["..hhhh...", ".hhhhhg..", "hhxhxhgg.", "hhhghhgG.", "hhggghgG.", ".hRRhggG.", ".hhhhgG.v", "vvggGG.vv"],
  a_tiendarota: ["...m.....", "..mW.....", "..mWW....", ".Wm.WW.m.", "WW...WWm.", "W..kk..WW"],
  a_hongazos: ["..rrr......", ".rwrrr.....", "rrrrwrr.oo.", "..WW...oooo", "..WW....W..", "..WW.v..W.."],
  a_nidazo: ["...w.c...", "M.wwcc.M.", "mMwwccmMm", "MmMmMmMmM", ".mMMmMMm."],
  a_monolito: ["..hg.", ".hhgg", ".hggG", ".hugG", ".hguG", ".huGG", ".hggG", "vggGG"],
  a_trono: ["h.....h", "hh.h.hh", "hhhhhhG", "hhRRRhG", "ghRRRgG", "gggggGG", "gG...gG"],
  a_jaula: ["..ggg...", ".g.g.g..", "g..g..g.", "g..g..gg", "g..g...g", "ggggggGg"],
  a_espantapajaros: ["..aaa..", ".aaaaa.", "..WxW..", "a.rrr.a", "mmrrrmm", "..rrr..", "...m...", "...m..."],
  a_tumulo: ["....vvvv....", "..vvvvvvvv..", ".vvhhhhvvvv.", "vvvhxxhvVvvv", "vVvhxxhvvvVv"]
};
/* lo que se mueve: humo, vapor, luz que tiembla, gente que pasa */
const HUMO = { minaviva_humo: [12, 8], molinosolo_vive: [2, 8], posadasola_luz: [8, 9], ermitana: [6, 8], ermitana_flores: [6, 8], ermitana_luz: [3, 9], fuerte_vive: [1, 8], termas: [0, 4], termas_bancas: [0, 6] }, VAPOR = { termas: 1, termas_bancas: 1, estrella: 1 }, LUZ = { bodega_farol: [5, -5], campana_farol: [0, -8], arbolhueco_farol: [-5, -3], faro_luz: [0, -10], posadasola_luz: [0, -4], ermitana_luz: [-4, -3], excavacion_templo: [0, -3], minaviva_humo: [-1, -4], mercadillo: [0, -1], circo_carpa: [0, -2] };
/* el dibujo que le toca a un lugar: su aspecto, su capítulo o el de siempre */
const cual = l => l.e && SP["l_" + l.k + "_" + l.e] ? l.k + "_" + l.e : l.p && SP["l_" + l.k + "_p" + l.p] ? l.k + "_p" + l.p : l.k;
function pinta(g, o) {
  const { sprite, globo, cosas, encima, ve, F, z, nv, quieto, menos } = o, LP = raiz.QLP, TP = 8; if (!LP) return;
  const blit = (n, x, y) => { const s = sprite(n, "", nv); g.fillStyle = "rgba(16,14,34,.2)"; g.fillRect(Math.round(x - s.width / 2) + 1, Math.round(y) + 3, s.width, 2); g.drawImage(s, Math.round(x - s.width / 2), Math.round(y - s.height + 4)); };
  if (z >= .8) for (const a of LP.adornos()) { const x = (a.x + .5) * TP, y = (a.y + .5) * TP; if (ve(x, y, 14)) cosas.push([y, () => { blit("a_" + a.k, x, y); }]); }
  for (const l of LP.L()) { const x = (l.x + .5) * TP, y = (l.y + .5) * TP; if (!ve(x, y, 26)) continue; const k = cual(l); cosas.push([y + 1, () => {
    blit("l_" + k, x, y); if (quieto || menos) return; const H = HUMO[k];
    if (H) for (let i = 0; i < 3; i++) { const f = (F + l.id + i * 3) % 9; g.fillStyle = (VAPOR[k] ? "rgba(244,248,250," : "rgba(80,76,82,") + (.55 - f * .055) + ")"; g.fillRect(Math.round(x + (H[0] ? H[0] - 6 : (i * 5 - 5)) + f * .5), Math.round(y - H[1] - f * 1.6), 2 + (f > 4 ? 1 : 0), 2); }
    const L = LUZ[k]; if (L) { const t = (F + l.id) % 5; g.fillStyle = "rgba(255,216,110," + (.13 + t * .015) + ")"; for (const r of [8, 5]) g.fillRect(Math.round(x + L[0] - r), Math.round(y + L[1] - r * .7), r * 2, Math.round(r * 1.4)); }
    if (k === "faro_luz") { const a = F * .12, c = Math.cos(a); g.fillStyle = "rgba(255,232,150,.22)"; for (let i = 0; i < 9; i++) g.fillRect(Math.round(x + c * (5 + i * 3)) - 1, Math.round(y - 8 - i * .25 * (1 + Math.abs(c))), 3, 2 + (i >> 1)); }
    if (k === "molinosolo_gira" || k === "molinosolo_vive") { const w = (F >> 1) & 1; g.fillStyle = "#7a5230"; for (let i = 1; i < 6; i++) for (const [u, v] of w ? [[1, 1], [-1, 1], [1, -1], [-1, -1]] : [[1, 0], [-1, 0], [0, 1], [0, -1]]) g.fillRect(Math.round(x + u * i * (w ? .75 : 1)), Math.round(y - 3 + v * i * (w ? .75 : 1)), 1, 1); }
  }]);
    if (z >= .7 && LP.activo(l)) encima.push(() => globo(g, LP.KI[l.k].ic, x, y - sprite("l_" + k, "", nv).height - 9, F + l.id)); }
}
raiz.QPA = { PAL, SP, pinta, cual, humo: o => Object.assign(HUMO, o), luz: o => Object.assign(LUZ, o) };
})(window);
