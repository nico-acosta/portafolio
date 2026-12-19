/* Éter: música funk original, una pista por escena. Cada paso es una semicorchea; 16 pasos = 1 compás. */
(function (raiz) {
  "use strict";
  var E = raiz.Eter = raiz.Eter || {}, T = {};
  var rep = function (s, n) { var a = []; for (var i = 0; i < n; i++) a.push(s); return a.join(" | "); };
  var unir = function () { return Array.prototype.slice.call(arguments).join(" | "); };
  var calla = ". . . . . . . . . . . . . . . .";
  /* acompañamientos de acorde: ritmos de stab (X = acorde) */
  var ritmo = function (ac, pat) { return pat.replace(/X/g, ac); };
  var COMP_A = ". . X . . X . . . X . . X . . .", COMP_B = ". . X . . X . . . X . X . X . .", COMP_C = "X . . X . . X . . X . . X . X .";
  var piano = function (ac) { return ac + " - - - - - - - - - " + ac + ", - - - - -"; };

  /* ===== VILLA BRASA: funk soleado y relajado (F mayor) ===== */
  T.pueblo = {
    bpm: 100, sw: .22, gain: 1,
    dr: unir(
      "Khhh sHhg hgkh sHho", "khhh sHhg hhkh sgHh", "khhh sHhg hgkh sHho", "khhh sHhg hhkh sHhg",
      "khhh sHhg hgkh sHho", "khhh sHhg hhkh sgHh", "khhh sHhg hgkh sHho", "khhh sHhg kHhu tuts"
    ),
    bs: unir(
      "f2! . . f2, . f3 . c3 . . f2 . a2 . c3 e3,",
      "d2! . . d2, . d3 . a2 . . d2 . f2 . a2 c3,",
      "g2! . . g2, . g3 . d3 . . g2 . bb2 . d3 f3,",
      "c2! . . c2, . c3 . g2 . . c2 . e2 . g2 bb2,",
      "f2! . f2, . . f3 . c3 . a2 . f2 . g2 a2 c3,",
      "a2! . . a2, . a3 . e3 . . a2 . c3 . e3 g3,",
      "bb1! . . bb1, . bb2 . f2 . . bb1 . d2 . f2 a2,",
      "c2! . . c2, . c3 . bb2 . . e2 . g2 . bb2 c3!"
    ),
    st: unir(
      ritmo("Fmaj7", COMP_A), ritmo("Dm9", COMP_A), ritmo("Gm9", COMP_B), ritmo("C13", COMP_A),
      ritmo("Fmaj7", COMP_B), ritmo("Am7", COMP_A), ritmo("Bbmaj7", COMP_B), ritmo("C13", COMP_C)
    ),
    ky: unir(piano("Fmaj9"), piano("Dm9"), piano("Gm9"), piano("C13"), piano("Fmaj9"), piano("Am7"), piano("Bbmaj9"), piano("C13")),
    ld: unir(
      ". . a4 . c5 . . a4 . . g4 . a4 . c5 .",
      "d5 - - . c5 . a4 . . f4 . . e4 . f4 .",
      ". bb4 . d5 . . c5 . bb4 . . a4 . g4 . .",
      "e5 - - . . . c5 . bb4 . . g4 . . . .",
      ". . a4 . c5 . . a4 . . c5 . f5 - - -",
      "e5 . . d5 . c5 . . a4 . c5 . e5 . d5 .",
      "d5 . . c5 . bb4 . . a4 . bb4 . d5 - - -",
      "c5 . bb4 . g4 . e4 . . . g4 . bb4 . c5! .",
      "f5 . . e5 . c5 . a4 . . c5 . . a4 . c5",
      "d5 . . f5 . . a5 - - . g5 . f5 . d5 .",
      "bb4 . d5 . . f5 . . g5 - - . f5 . d5 .",
      "e5 . g5 . bb5 - - . . . g5 . e5 . c5 .",
      "a5 - . g5 . f5 . . c5 . a4 . . c5 . f5",
      "e5 . g5 . . e5 . c5 . . a4 . c5 . e5 .",
      "d5 . f5 . . d5 . bb4 . . d5 - - . f5 .",
      "e5 . . c5 . bb4 . g4 . . c5! - - - - -"
    )
  };

  /* ===== COMBATE: funk-rock acelerado (La menor) ===== */
  var AM = ritmo("Am7", "X . . X . . X . . X . . X . X ."), D9 = ritmo("D9", "X . . X . . X . . X . . X . X ."), F9 = ritmo("F9", "X . . X . . X . . X . . X . X ."), E7 = ritmo("E7#9", "X . . X . . X . . X . . X . X .");
  var BR = function (ac) { return ac + " - . . . . " + ac + " - . . . . . . . ."; };
  T.combate = {
    bpm: 138, sw: .12, gain: 1,
    dr: unir(
      "Khhh shhg hkkh shgh", "khhh shhg hkkh shgh", "khhh shhg hkkh shoh", "khhh shhg hkkh sgsg",
      "khhh shhg hkkh shgh", "khhh shhg hkkh shgh", "khhh shhg hkkh shoh", "khhh shhg ttuu sstt"
    ),
    bs: unir(
      "a1! a1, . a2 . a1, a1, . g2 . a1! . e2 . g2 a2!",
      "a1! . a1, . a2 . . a1, . a1 . c2 . e2 g2 a2,",
      "d2! . d2, . d3 . . d2, . a2 . c3 . d3 . c3",
      "d2! . d2, . d3 . f#2 . a2 . . d2 . f#2 a2 c3",
      "a1! a1, . a2 . a1, a1, . g2 . a1! . e2 . g2 a2!",
      "a1! . a1, . a2 . . a1, . a1 . c2 . e2 g2 a2,",
      "f2! . f2, . f3 . f2, . c3 . eb3 . f3 . eb3 .",
      "e2! . e2, . e3 . . g2 . . e2 . g#2 . b2 d3!"
    ),
    st: unir(AM, AM, D9, D9, AM, AM, F9, E7),
    br: unir(rep(calla, 4), BR("Am7"), BR("Am7"), BR("F9"), BR("E7#9")),
    ld: unir(
      "a4 . c5 . e5 . . a5 - . g5 . e5 . c5 .",
      "a4 . c5 . e5 . . g5 - . e5 . d5 . c5 .",
      "d5 . f#5 . a5 . . f#5 . . d5 . e5 - - -",
      "f#5 . a5 . c6 - - . a5 . f#5 . d5 . . .",
      "a4 . c5 . e5 . . a5 - . g5 . e5 . c5 .",
      "e5 . g5 . a5 . . c6 - . b5 . a5 . g5 .",
      "a5 - . g5 . f5 . . c5 . . a4 . c5 . f5",
      "g#5 . b5 . d6 - - . b5 . g#5 . e5 - - -",
      "e5 e5 . . a5 . e5 . . c5 . . e5 . . .",
      "e5 e5 . . g5 . e5 . . d5 . c5 . a4 . .",
      "f#5 f#5 . . a5 . f#5 . . d5 . . f#5 . a5 .",
      "c6 - - . a5 . . f#5 . d5 . . e5 . f#5 .",
      "e5 e5 . . a5 . e5 . . c5 . . e5 . . .",
      "e5 e5 . . a5 . e5 . g5 . a5 . c6 - - .",
      "a5 . . f5 . . c5 . . a4 . c5 . f5 a5 c6",
      "b5 - - . g#5 - - . e5 . g#5 . b5 - - -"
    )
  };

  var BRK = function (ac) { return ac + " . . " + ac + " - . . . " + ac + " . " + ac + " - . . . ."; };
  var LARGO = function (ac) { return ac + " - - - - - - - . . . . " + ac + " - - -"; };
  var R = function (ac) { return ritmo(ac, COMP_C); };

  /* ===== BOSQUE: movido, breakbeat y metales (Re menor, con sustitución tritonal Eb9 -> A7b9) ===== */
  T.bosque = {
    bpm: 124, sw: .15, gain: 1,
    dr: unir("k.hh sghk .hkh sghs", "k.hh sghk .hkh sghs", "k.hh sghk ..kh sgsg", "k.hh sghk .hkh sghs",
             "Khhh sghk .hkh sghs", "k.hh sghk .hkh sghs", "k.hh sghk ..kh sgsg", "k.hh sghk ttuu sstt"),
    bs: unir(
      "d2! . d3 . d2, . . a2 . d2 . f2 . a2 c3 d3!",
      "d2! . . d2, . d3 . c3 . a2 . f2 . g2 a2 c3,",
      "bb1! . bb2 . bb1, . . f2 . bb1 . d2 . f2 . a2",
      "a1! . a2 . a1, . . c#2 . e2 . g2 . c3 . bb2",
      "d2! . d3 . d2, . . a2 . d2 . f2 . a2 c3 d3!",
      "f2! . f3 . f2, . . c3 . f2 . ab2 . c3 . d3",
      "eb2! . eb3 . eb2, . . bb2 . eb2 . g2 . bb2 . db3",
      "a1! . a2 . a1, . . c#2 . e2 . g2 bb2 a2 e2 a1!"
    ),
    st: unir(R("Dm9"), R("Dm9"), R("Bbmaj7"), R("A7#9"), R("Dm9"), R("Fm6"), R("Eb9"), R("A7b9")),
    br: unir(rep(calla, 2), BRK("Bbmaj7"), BRK("A7#9"), rep(calla, 1), LARGO("Fm6"), BRK("Eb9"), BRK("A7b9")),
    ld: unir(
      "f5 . . a5 . g5 . f5 . . d5 . . f5 . .", "e5 . . g5 . f5 . e5 . . c5 . . e5 - .",
      "d5 . f5 . a5 - - . g5 . f5 . d5 . bb4 .", "c#5 . e5 . g5 . . c6 - . bb5 . g5 . e5 .",
      "f5 . . a5 . g5 . f5 . . d5 . . f5 . a5", "ab5 . . c6 . bb5 . ab5 . . f5 . . ab5 - .",
      "g5 . bb5 . db6 - - . bb5 . g5 . eb5 . . .", "c#6 . bb5 . a5 . g5 . e5 . c#5 . e5 - - -",
      "d6 . . a5 . f5 . . a5 . d6 . . a5 . f5", "e6 . . c6 . g5 . . c6 . e6 - - . . .",
      "d6 . f6 . d6 . bb5 . . f5 . bb5 . d6 . f6", "e6 . c6 . a5 . g5 . e5 . . g5 . a5 - -",
      "f6 - . e6 . d6 . a5 . . f5 . a5 . d6 .", "c6 . ab5 . f5 . ab5 . c6 . f6 - - . . .",
      "bb5 . g5 . eb5 . g5 . bb5 . db6 . eb6 - - -", "a5 . . g5 . e5 . c#5 . . e5 . a5 - - -"
    )
  };

  /* ===== MINA: funk oscuro, medio tiempo, bajo con wah lento ===== */
  T.mina = {
    bpm: 92, sw: .1, gain: 1,
    dr: unir("k.h. ..h. s.h. .ghh", "k.h. .gh. s.h. g.hh", "k.h. ..h. s.h. .ghh", "k.h. .gh. s.h. g.ho",
             "k.h. ..h. s.h. .ghh", "k.h. .gh. s.h. g.hh", "k.h. ..h. s.h. .ghh", "k.h. .gh. skh. tuts"),
    bs: unir(
      "d2! . . . . . d2, . . . . d2 . f2 . a2", "d2! . . d2, . . . . d3 . . c3 . a2 . f2",
      "eb2! . . . . . eb2, . . . bb2 . . g2 . bb2", "eb2! . . eb2, . . . . eb3 . . d3 . bb2 . g2",
      "d2! . . . . . d2, . . . . d2 . f2 . a2", "bb1! . . . . . bb1, . . . f2 . . d2 . f2",
      "eb2! . . . . . eb2, . . . g2 . bb2 . d3 .", "a1! . . a1, . . c#2 . e2 . g2 . bb2 . a2 e2"
    ),
    ky: unir(piano("Dm9"), piano("Dm9"), piano("Ebmaj9"), piano("Ebmaj9"), piano("Dm9"), piano("Bbmaj7"), piano("Ebmaj7"), piano("A7b9")),
    st: unir(rep(calla, 4), ritmo("Dm9", ". . . . . . X . . . . . . . . ."), ritmo("Bbmaj7", ". . . . . . X . . . . . . . . ."), ritmo("Ebmaj7", ". . . . . . X . . . X . . . . ."), ritmo("A7b9", ". . . . . . X . . . X . X . . .")),
    ld: unir(
      rep(calla, 8),
      "a5 - - - - - - - f5 - - - d5 - - -", "e5 - - - - - . . c5 - - - - - . .",
      "g5 - - - - - - - eb5 - - - g5 - - -", "g5 - - - - - - - . . . . . . . .",
      "a5 - - - f5 - - - d5 - - - e5 - - -", "d5 - - - - - - - bb4 - - - - - - -",
      "g5 - - - eb5 - - - bb4 - - - g4 - - -", "c#5 - e5 - g5 - bb5 - a5 - - - - - - -"
    )
  };

  /* ===== JEFE: máxima intensidad, sustitución tritonal y puente en otra tonalidad (Mi menor -> Sol menor) ===== */
  var DJ = ["Khhh shgh kkhh sgsg", "khhh shgh hkkh sgsg", "khhh shgh kkhh sgsg", "khhh shgh khhk stus"];
  T.jefe = {
    bpm: 152, sw: .1, gain: 1,
    dr: unir(DJ[0], DJ[1], DJ[0], DJ[3], DJ[0], DJ[1], DJ[0], "khhh shgh ttuu ssss", DJ[0], DJ[1], DJ[0], "khhh shgh ttuu ssss"),
    bs: unir(
      "e2! e2, . e3 . e2, e2, . d3 . e2! . g2 . b2 d3!", "e2! . e2, . e3 . . e2, . b2 . d3 . e3 d3 b2,",
      "c2! c2, . c3 . c2, c2, . bb2 . c2! . e2 . g2 bb2!", "bb1! . bb1, . bb2 . . bb1, . f2 . ab2 . bb2 ab2 f2,",
      "e2! e2, . e3 . e2, e2, . d3 . e2! . g2 . b2 d3!", "g1! g1, . g2 . g1, g1, . f2 . g1! . b1 . d2 f2!",
      "f1! f1, . f2 . f1, f1, . eb2 . f1! . a1 . c2 eb2!", "b1! . b1, . b2 . . b1, . d#2 . f#2 . a2 . b2!",
      "g1! g1, . g2 . g1, g1, . f2 . g1! . bb1 . d2 f2!", "eb2! eb2, . eb3 . eb2, eb2, . db3 . eb2! . g2 . bb2 db3!",
      "d2! d2, . d3 . d2, d2, . c3 . d2! . f#2 . a2 c3!", "b1! . b1, . b2 . . b1, . d#2 . f#2 . a2 . b2!"
    ),
    st: unir(R("Em9"), R("Em9"), R("C9"), R("Bb9"), R("Em9"), R("G7"), R("F9"), R("B7#9"), R("Gm9"), R("Eb9"), R("D7#9"), R("B7#9")),
    br: unir(LARGO("Em9"), LARGO("Em9"), BRK("C9"), BRK("Bb9"), LARGO("Em9"), BRK("G7"), BRK("F9"), BRK("B7#9"), BRK("Gm9"), BRK("Eb9"), BRK("D7#9"), LARGO("B7#9")),
    ld: unir(
      "e5 g5 b5 e6 - . d6 b5 . g5 . e5 g5 b5 . .", "e5 g5 b5 d6 - . b5 g5 . e5 . g5 b5 d6 e6 -",
      "c6 e6 g6 - . e6 c6 . bb5 . g5 . c6 . bb5 .", "bb5 d6 f6 - . d6 bb5 . ab5 . f5 . bb5 d6 f6 ab6",
      "e6 - . d6 b5 g5 . e5 g5 b5 . e6 - d6 b5 g5", "g5 b5 d6 f6 - . d6 b5 . g5 . b5 d6 f6 g6 -",
      "f5 a5 c6 eb6 - . c6 a5 . f5 . a5 c6 eb6 f6 -", "b5 d#6 f#6 a6 - - - . f#6 d#6 b5 . d6 . b5 .",
      "bb5 d6 f6 g6 - . f6 d6 . bb5 . d6 f6 g6 bb6 -", "g5 bb5 db6 eb6 - . db6 bb5 . g5 . bb5 db6 eb6 g6 -",
      "f#5 a5 c6 f6 - . c6 a5 . f#5 . a5 c6 f6 f#6 -", "d#6 f#6 a6 - - - - - - . . . b5! . . ."
    )
  };

  /* ===== CASAS Y POSADA: lounge funk suave ===== */
  T.casa = {
    bpm: 88, sw: .25, gain: 1,
    dr: unir("k.h. ghh. s.h. ghhk", "k.h. .hh. s.h. ghh.", "k.h. ghh. s.h. ghhk", "k.h. .hh. s.h. ghh.", "k.h. ghh. s.h. ghhk", "k.h. .hh. s.h. ghh.", "k.h. ghh. s.h. ghhk", "k.h. .hh. s.h. ghhg"),
    bs: unir(
      "c2! . . c2, . . e2 . g2 . . a2 . g2 e2 .", "a1! . . a1, . . c2 . e2 . . g2 . e2 c2 .",
      "d2! . . d2, . . f2 . a2 . . c3 . a2 f2 .", "g1! . . g1, . . b1 . d2 . . f2 . e2 d2 .",
      "e2! . . e2, . . g2 . b2 . . d3 . b2 g2 .", "a1! . . a1, . . c#2 . e2 . . g2 . e2 c#2 .",
      "d2! . . d2, . . f2 . a2 . . c3 . a2 f2 .", "g1! . . g1, . . b1 . d2 . . f2 . ab2 f2 d2"
    ),
    ky: unir(piano("Cmaj9"), piano("Am9"), piano("Dm9"), piano("G13"), piano("Em7"), piano("A7b9"), piano("Dm9"), piano("G7#9")),
    st: unir(ritmo("Cmaj9", ". . . . . . X . . . . . . . X ."), ritmo("Am9", ". . . . . . X . . . . . . . X ."), ritmo("Dm9", ". . . . . . X . . . . . . . X ."), ritmo("G13", ". . . . . . X . . . . . . . X ."),
             ritmo("Em7", ". . . . . . X . . . . . . . X ."), ritmo("A7b9", ". . . . . . X . . . . . . . X ."), ritmo("Dm9", ". . . . . . X . . . . . . . X ."), ritmo("G7#9", ". . . . . . X . . . X . X . . .")),
    ld: unir(
      "e5 . . g5 - - . . b5 - - . a5 . g5 .", "e5 . . c5 - - . . e5 . g5 . a5 - - -",
      "f5 . . a5 - - . . c6 - - . bb5 . a5 .", "g5 - - . e5 . f5 . . d5 - - . . . .",
      "g5 . . b5 - - . . d6 - - . b5 . g5 .", "e5 . c#5 . e5 - - . g5 . bb5 - - . a5 .",
      "f5 . a5 . d6 - - - . . c6 . a5 . f5 .", "d5 . f5 . ab5 - - . g5 - - - - - - -"
    )
  };

  /* ===== TÍTULO: groove afrolatino de tambores y bajo (Re menor, 108 BPM, 48 compases) ===== */
  var Z = "................", zr = function (n) { return rep(Z, n); };
  var KA = "k.h.g.k.h.k.g.h.", KB = "k.h.g.k.h.k.g.hk", KF = "k.h.g.kgh.kgtttu", KC = "K.h.g.k.o.k.g.hk", KR = "k.......k.k.tutu";
  var T1 = "..xx..qz..xxx.qz", T2 = "x.xx.xqzx.xxx.qz", T3 = "xxqzxxqzxxqzxqzz";
  var CL = unir("l.....l.....l...", "....l...l......."), SH = "mmMmmmMmmmMmmmMm", COW = "b..b..b.b..b.b..";
  var BA = "d2! . . d2, . . a2 . . d2 . . f2 . a2 .", BB = "d2! . d2, . . a2 . d3 . . c3 . a2 . f2 .", BC = "d2! d2, . d3 . a2, . c3 . d2! . f2 a2 . c3 d3!";
  var BAg = "g1! . . g1, . . d2 . . g1 . . bb1 . d2 .", BBg = "g1! . g1, . . d2 . g2 . . f2 . d2 . bb1 .", BCg = "g1! g1, . g2 . d2, . f2 . g1! . bb1 d2 . f2 g2!";
  var BAa = "a1! . . a1, . . e2 . . a1 . . c#2 . e2 .", BBa = "a1! . a1, . . e2 . a2 . . g2 . e2 . c#2 .", BCa = "a1! a1, . a2 . e2, . g2 . a1! . c#2 e2 . g2 a2!";
  var BAe = "e2! . . e2, . . b2 . . e2 . . g2 . b2 .", BBe = "e2! . e2, . . b2 . e3 . . d3 . b2 . g2 .", BCe = "e2! e2, . e3 . b2, . d3 . e2! . g2 b2 . d3 e3!";
  var BBm = "a1! . a1, . . e2 . a2 . . g2 . e2 . c2 .", BCm = "a1! a1, . a2 . e2, . g2 . a1! . c2 e2 . g2 a2!", BBb = "b1! . b1, . . f#2 . b2 . . a2 . f#2 . d#2 .", BCb = "b1! b1, . b2 . f#2, . a2 . b1! . d#2 f#2 . a2 b2!";
  var MON = function (ac) { return ritmo(ac, "X . . X . . X . X . . X . . X ."); };
  var FR = function (a, b, c, d) { return unir(MON(a), MON(b), MON(c), MON(d)); };
  var DM = FR("Dm9", "Dm9", "Gm9", "A7b9"), EM = FR("Em9", "Em9", "Am9", "B7b9");
  var L1 = "d4 . . f4 . . a4 . . . . . . . . .", L2 = "f4 . . a4 . . c5 - - . . . . . . .", L3 = ". . . . bb3 . . d4 . . g4 - - . . .", L4 = "e4 . . g4 . . c#5 - - - - . . . . .";
  var N1 = "d4 . . f4 . . a4 . . g4 . . f4 . d4 .", N2 = "f4 . . a4 . . c5 - - . . . . . . .", N3 = ". . . g4 . . bb4 . . a4 . . g4 . d4 .", N4 = "e4 . . g4 . . c#5 - - - - . . . . .";
  var FRASE = function (a, b, c, d) { return unir(a, b, c, d); };
  T.titulo = {
    bpm: 108, sw: .1, gain: .8, leadTipo: "suave", brassOct: 0,
    dr: unir(
      zr(4),
      KA, KA, KA, KB,
      KA, KB, KA, KF,
      KA, KB, KA, KB, KA, KB, KA, KF,
      ".... .... .... ....", ".... .... .... ....", ".... .... .... ....", KR,
      KC, KB, KA, KB, KA, KB, KA, KF,
      KC, KB, KB, KB, KB, KB, KB, KF,
      KA, KA, KA, KB, zr(4)
    ),
    pc: unir(
      T1, T1, T2, T3,
      T1, T1, T1, T2,
      T2, T1, T2, T1,
      T2, T1, T2, T1, T2, T1, T2, T3,
      T3, T3, T3, T3,
      T2, T1, T2, T1, T2, T1, T2, T3,
      T2, T2, T2, T3, T2, T2, T2, T3,
      T1, T1, T1, T2, T1, T1, T1, T1
    ),
    pb: rep(CL, 24),
    pe: unir(
      rep(SH, 20), zr(4), rep(SH, 8), rep(COW, 8), rep(SH, 8)
    ),
    bs: unir(
      rep(calla, 4),
      BA, BA, BAg, BAa,
      BA, BB, BBg, BBa,
      BA, BB, BBg, BBa, BC, BA, BCg, BCa,
      BC, BC, BCg, BCa,
      BA, BB, BBg, BBa, BC, BB, BCg, BCa,
      BC, BB, BCg, BCa, BC, BC, BCg, BCa,
      BA, BB, BAg, BAa, BA, BB, BAg, BAa
    ),
    st: unir(rep(calla, 8), DM, DM, DM, rep(calla, 4), DM, DM, DM, DM, rep(calla, 8)),
    br: unir(rep(calla, 16), BRK("Dm9"), BRK("Dm9"), BRK("Gm9"), LARGO("A7b9"), rep(calla, 8),
             BRK("Dm9"), BRK("Dm9"), BRK("Gm9"), LARGO("A7b9"), BRK("Dm9"), BRK("Dm9"), BRK("Gm9"), LARGO("A7b9"),
             BRK("Dm9"), BRK("Dm9"), BRK("Gm9"), LARGO("A7b9"), rep(calla, 8)),
    ld: unir(rep(calla, 24), FRASE(L1, L2, L3, L4), FRASE(L1, L2, L3, L4), FRASE(N1, N2, N3, N4), FRASE(N1, N2, N3, N4), rep(calla, 8))
  };

  /* ===== JINGLES ===== */
  T.victoria = {
    bpm: 112, sw: .15, una: 1, gain: 1,
    dr: unir("Khhh shgh kkhh sgsg", "khhh shgh kkhh sgsg", "khhh shgh kkhh sgsg", "Khhh h... .... ...."),
    bs: unir("f2! . f2, . f3 . . f2, . a2 . c3 . f3 . c3", "bb1! . bb1, . bb2 . . bb1, . d2 . f2 . ab2 . f2", "g2! . g2, . . d3 . c3 . c2 . . e2 . g2 bb2", "f2! . . . f3 . . . c3 . a2 . f2 - - -"),
    st: unir(ritmo("F", COMP_C), ritmo("Bb9", COMP_C), ritmo("Gm7", ". . X . . X . . . . X . . X . ."), ritmo("F6", "X - - - - - - - - - - - - - - -")),
    br: unir(BRK("F"), BRK("Bb9"), BRK("C13"), LARGO("F6")),
    ld: unir("c6 . a5 . c6 . f6 - . . e6 . d6 . c6 .", "d6 . bb5 . d6 . f6 - . . e6 . d6 . bb5 .", "d6 . g5 . bb5 . d6 - e6 . . g6 . e6 . c6", "a5 . c6 . f6 - - - - - - - - - - -")
  };
  T.derrota = {
    bpm: 70, sw: .1, una: 1, gain: 1,
    dr: unir("k... .... s... ....", "k... .... s... ....", "k... .... s... ....", "k... .... .... ...."),
    bs: unir("a1! . . . . . a1, . . . e2 . . . . .", "d2! . . . . . d2, . . . a2 . . . . .", "f2! . . . . . f2, . . . c3 . . . . .", "e2! . . . . . . . g#2 . . . b2 - - -"),
    ky: unir(piano("Am9"), piano("Dm9"), piano("Fmaj7"), piano("E7b9")),
    ld: unir("e5 - - - - - - - c5 - - - a4 - - -", "d5 - - - - - - - f5 - - - e5 - - -", "c5 - - - a4 - - - f4 - - - a4 - - -", "g#4 - - - b4 - - - e5 - - - - - - -")
  };

  /* ===== CAMPAMENTO DE GARRA ROJA: funk sucio de bandidos, shuffle (Mi menor) ===== */
  T.campamento = {
    bpm: 116, sw: .3, gain: 1,
    dr: unir("k.hg shhg k.hk shhg", "k.hg shhg k.hk shhg", "k.hg shhg k.hk shog", "k.hg shhg k.hk shhg", "k.hg shhg k.hk shhg", "k.hg shhg k.hk shhg", "k.hg shhg k.hk shog", "k.hg shhg ttuu sstt"),
    bs: unir(
      "e2! . e2, . . g2 . e2 . b2 . . a2 . g2 e2", "e2! . . e2, . d3 . b2 . g2 . . a2 . b2 d3,",
      "a1! . a1, . . c2 . a1 . e2 . . d2 . c2 a1", "a1! . . a1, . e2 . g2 . a2 . . g2 . e2 c2,",
      "c2! . c2, . . e2 . c2 . g2 . . bb2 . g2 e2", "b1! . b1, . . d#2 . b1 . f#2 . . a2 . f#2 d#2",
      "e2! . e2, . . g2 . e2 . b2 . . a2 . g2 e2", "b1! . . b1, . d#2 . f#2 . a2 . . c3 . bb2 f#2,"
    ),
    st: unir(ritmo("Em7", COMP_B), ritmo("Em7", COMP_A), ritmo("Am7", COMP_B), ritmo("Am7", COMP_A), ritmo("C9", COMP_B), ritmo("B7#9", COMP_B), ritmo("Em7", COMP_B), ritmo("B7b9", COMP_C)),
    br: unir(rep(calla, 4), BRK("C9"), BRK("B7#9"), LARGO("Em7"), BRK("B7b9")),
    ld: unir(
      "b4 . . d5 . e5 - . . g5 . e5 . d5 . b4", "e5 . . g5 . b5 - - . a5 . g5 . e5 . .",
      "a4 . . c5 . e5 - . . d5 . c5 . a4 . .", "c5 . e5 . g5 - - . e5 . c5 . a4 . . .",
      "g5 . . e5 . c5 . . bb4 . c5 . e5 - - -", "d#5 . f#5 . a5 - - . g5 . f#5 . d#5 . b4 .",
      "b4 . d5 . e5 . g5 . b5 - - . a5 . g5 .", "f#5 . a5 . c6 - - . bb5 . f#5 . d#5 - - -"
    )
  };

  /* ===== TEMA DE YSOLDE: noble y marcial, pero con groove (Re mayor) ===== */
  var MARCHA = function (ac) { return ac + " . " + ac + " . " + ac + " - . . " + ac + " . . . " + ac + " - - -"; };
  T.ysolde = {
    bpm: 108, sw: .15, gain: 1,
    dr: unir("Khhh sHhs hkhh sHgs", "khhh sHhs hkhh sHgs", "khhh sHhs hkhh sHgs", "khhh sHhs hkhh sHgs", "khhh sHhs hkhh sHgs", "khhh sHhs hkhh sHgs", "khhh sHhs hkhh sHgs", "khhh sHhs kHhu tuts"),
    bs: unir(
      "d2! . . d2, . d3 . a2 . . d2 . f#2 . a2 c#3,", "b1! . . b1, . b2 . f#2 . . b1 . d2 . f#2 a2,",
      "e2! . . e2, . e3 . b2 . . e2 . g2 . b2 d3,", "a1! . . a1, . a2 . e2 . . a1 . c#2 . e2 g2,",
      "d2! . d2, . . d3 . a2 . f#2 . d2 . e2 f#2 a2,", "f#2! . . f#2, . f#3 . c#3 . . f#2 . a2 . c#3 e3,",
      "g2! . . g2, . g3 . d3 . . g2 . b2 . d3 f#3,", "a1! . . a1, . a2 . c3 . . e2 . g2 . c3 a2!"
    ),
    st: unir(R("Dmaj7"), R("Bm9"), R("Em9"), R("A13"), R("Dmaj7"), R("F#m7"), R("Gmaj7"), R("A7#9")),
    br: unir(MARCHA("Dmaj7"), MARCHA("Bm9"), MARCHA("Em9"), MARCHA("A13"), MARCHA("Dmaj7"), MARCHA("F#m7"), MARCHA("Gmaj7"), LARGO("A7#9")),
    ld: unir(
      "f#5 - . a5 . d6 - - . c#6 . a5 . f#5 . .", "d6 - . b5 . f#5 . . a5 . b5 - - . . .",
      "g5 - . b5 . e6 - - . d6 . b5 . g5 . .", "e5 . g5 . a5 . c#6 - . e6 - - - - - -",
      "d6 - . a5 . f#5 . d5 . f#5 . a5 . d6 - -", "c#6 - . a5 . f#5 . . a5 . c#6 - - . . .",
      "b5 - . d6 . g6 - - . f#6 . d6 . b5 . .", "c6 . e6 . g6 . a6 - - - - - - - - -"
    )
  };

  /* ===== FORJA DE BRANN: ritmo de yunque (Do menor) ===== */
  T.forja = {
    bpm: 100, sw: .2, gain: 1,
    dr: unir("kht. sht. khtk shtu", "kht. sht. khtk shtu", "kht. sht. khtk shtu", "kht. shtt khtk shtu", "Kht. sht. khtk shtu", "kht. sht. khtk shtu", "kht. sht. khtk shtu", "kht. sht. ttuu sstt"),
    bs: unir(
      "c2! . . c2, . eb2 . . g2 . c2 . bb1 . c2 .", "c2! . c3 . c2, . eb2 . g2 . bb2 . g2 . eb2 c2",
      "f2! . . f2, . a2 . . c3 . f2 . eb3 . c3 a2", "f2! . f3 . f2, . a2 . c3 . eb3 . c3 . a2 f2",
      "c2! . . c2, . eb2 . . g2 . c2 . bb1 . c2 .", "ab1! . . ab1, . c2 . . eb2 . ab1 . g2 . eb2 c2",
      "g1! . . g1, . b1 . . d2 . g1 . ab2 . f2 d2", "g1! . g2 . g1, . b1 . d2 . f2 . bb2 . g2! ."
    ),
    st: unir(ritmo("Cm7", COMP_B), ritmo("Cm7", COMP_A), ritmo("F9", COMP_B), ritmo("F9", COMP_A), ritmo("Cm7", COMP_B), ritmo("Abmaj7", COMP_A), ritmo("G7b9", COMP_B), ritmo("G7#9", COMP_C)),
    ld: unir(
      "g5 . g5 . . eb5 . . g5 . bb5 - . g5 . .", "c6 . bb5 . g5 . eb5 . g5 . . . c5 - - -",
      "a5 . a5 . . f5 . . a5 . c6 - . a5 . .", "eb6 . c6 . a5 . f5 . a5 . . . f5 - - -",
      "g5 . g5 . . eb5 . . g5 . bb5 - . g5 . .", "ab5 . c6 . eb6 - - . c6 . ab5 . eb5 - - -",
      "d6 . ab5 . g5 . f5 . d5 . ab4 . g4 - - -", "b5 . d6 . f6 - - . ab6 . g6 . d6 . b5 ."
    )
  };

  /* ===== MINA PROFUNDA: oscura, escasa, con destellos arpegiados (Sib menor) ===== */
  T.mina2 = {
    bpm: 84, sw: .08, gain: 1,
    dr: unir("k... ..h. s... .g.h", "k... ..h. s... .g.h", "k... ..h. s... .g.h", "k... ..h. s... .gth", "k... ..h. s... .g.h", "k... ..h. s... .g.h", "k..h ..h. s... .g.h", "k... ..h. s.k. tuts"),
    bs: unir(
      "bb1! . . . . . . bb1, . . . . db2 . . f2", "bb1! . . bb1, . . . . bb2 . . ab2 . f2 . db2",
      "gb1! . . . . . . gb1, . . . . bb1 . . db2", "gb1! . . gb1, . . . . gb2 . . f2 . db2 . bb1",
      "eb2! . . . . . . eb2, . . . . gb2 . . bb2", "db2! . . . . . . db2, . . . . f2 . . ab2",
      "f2! . . f2, . . ab2 . . . cb3 . . a2 . .", "f2! . . f2, . . a2 . . . c3 . gb3 . e3 ."
    ),
    ky: unir(piano("Bbm9"), piano("Bbm9"), piano("Gbmaj7"), piano("Gbmaj7"), piano("Ebm9"), piano("Dbmaj7"), piano("Fdim7"), piano("F7b9")),
    ar: unir(ritmo("Bbm9", ". . . . . . . . X . . . . X . ."), ritmo("Bbm9", ". . . . X . . . . . . . X . . ."), ritmo("Gbmaj7", ". . . . . . . . X . . . . X . ."), ritmo("Gbmaj7", ". . . . X . . . . . . . X . . ."),
             ritmo("Ebm9", ". . . . . . . . X . . . . X . ."), ritmo("Dbmaj7", ". . . . X . . . . . . . X . . ."), ritmo("Fdim7", ". . . . . . . . X . . . . X . ."), ritmo("F7b9", ". . . . X . . . X . . . X . . .")),
    ld: unir(
      rep(calla, 4),
      "bb5 - - - - - - - ab5 - - - gb5 - - -", "f5 - - - - - - - ab5 - - - db6 - - -",
      "cb6 - - - ab5 - - - f5 - - - ab5 - - -", "c6 - - - gb5 - - - e5 - - - - - - -"
    )
  };

  /* ===== JEFE FINAL (Recolector-7): acentos 3-3-3-3-2-2 y ascenso cromático Re -> Re b -> Mi -> Fa ===== */
  var gA = function (r, u) { return [r + "!", ".", ".", r + "!", ".", ".", r + "!", ".", ".", r + "!", ".", ".", u + "!", ".", r + "!", "."].join(" "); };
  var gB = function (r, u, m3, p5, m7) { return [r + "!", r + ",", ".", u, ".", r + ",", r + ",", ".", m7, ".", r + "!", ".", m3, ".", p5, m7 + "!"].join(" "); };
  var AC = function (ac) { return ritmo(ac, "X . . X . . X . . X . . X . X ."); };
  T.jefe_final = {
    bpm: 160, sw: .08, gain: 1,
    dr: unir("Khhs hhkh hshh khsh", "Khhh shgh kkhh sgsg", "Khhs hhkh hshh khsh", "khhh shgh kkhh sgsg", "Khhs hhkh hshh khsh", "khhh shgh kkhh sgsg", "Khhs hhkh hshh khsh", "khhh shgh kkhh sgsg", "Khhs hhkh hshh khsh", "khhh shgh kkhh sgsg", "Khhs hhkh hshh khsh", "khhh shgh ttuu ssss"),
    bs: unir(
      gA("d2", "d3"), gB("d2", "d3", "f2", "a2", "c3"), gA("eb2", "eb3"), gB("eb2", "eb3", "gb2", "bb2", "db3"),
      gA("e2", "e3"), gB("e2", "e3", "g2", "b2", "d3"), gA("f2", "f3"), gB("f2", "f3", "ab2", "c3", "eb3"),
      "d2! d2, . d3 . d2, d2, . c3 . d2! . f2 . a2 c3!", "bb1! bb1, . bb2 . bb1, bb1, . ab2 . bb1! . d2 . f2 ab2!",
      "a1! a1, . a2 . a1, a1, . g2 . a1! . c#2 . e2 g2!", "a1! . a1, . a2 . . a1, . c#2 . e2 . g2 bb2 a2!"
    ),
    st: unir(AC("Dm9"), AC("Dm9"), AC("Ebm9"), AC("Ebm9"), AC("Em9"), AC("Em9"), AC("Fm9"), AC("Fm9"), AC("Dm9"), AC("Bb9"), AC("A7#9"), AC("A7b9")),
    br: unir(LARGO("Dm9"), BRK("Dm9"), BRK("Ebm9"), BRK("Ebm9"), BRK("Em9"), BRK("Em9"), BRK("Fm9"), BRK("Fm9"), LARGO("Dm9"), BRK("Bb9"), BRK("A7#9"), LARGO("A7b9")),
    ld: unir(
      "d5 f5 a5 d6 - . c6 a5 . f5 . d5 f5 a5 . .", "e5 g5 bb5 e6 - . d6 bb5 . g5 . e5 g5 bb5 d6 -",
      "eb5 gb5 bb5 eb6 - . db6 bb5 . gb5 . eb5 gb5 bb5 . .", "f5 ab5 cb6 f6 - . eb6 cb6 . ab5 . f5 ab5 cb6 eb6 -",
      "e5 g5 b5 e6 - . d6 b5 . g5 . e5 g5 b5 . .", "f#5 a5 c6 f#6 - . e6 c6 . a5 . f#5 a5 c6 e6 -",
      "f5 ab5 c6 f6 - . eb6 c6 . ab5 . f5 ab5 c6 . .", "g5 bb5 db6 g6 - . f6 db6 . bb5 . g5 bb5 db6 f6 -",
      "a5 - - . f5 . d5 . a5 - - . d6 - - .", "bb5 . d6 . f6 - - . ab6 . f6 . d6 . bb5 .",
      "c#6 . e6 . g6 . c7 - - . bb6 . g6 . e6 .", "bb6 . a6 . g6 . e6 . c#6 . a5 . e5 - - -"
    )
  };

  /* ===== PISTAS CORTAS Y TEMAS QUIETOS ===== */
  T.posada = {
    bpm: 76, sw: .3, gain: 1,
    dr: unir("k.h. ..h. s.h. g.h.", "k.h. ..h. s.h. g.h.", "k.h. ..h. s.h. g.h.", "k.h. ..h. s.h. g.ho", "k.h. ..h. s.h. g.h.", "k.h. ..h. s.h. g.h.", "k.h. ..h. s.h. g.h.", "k.h. ..h. s.h. g.ho"),
    bs: unir(
      "eb2! . . . . . eb2, . . . bb2 . . . g2 .", "c2! . . . . . c2, . . . g2 . . . eb2 .", "f2! . . . . . f2, . . . c3 . . . ab2 .", "bb1! . . . . . bb1, . . . f2 . . . d2 .",
      "g1! . . . . . g1, . . . d2 . . . bb1 .", "c2! . . . . . c2, . . . e2 . . . gb2 .", "f2! . . . . . f2, . . . c3 . . . ab2 .", "bb1! . . . . . bb1, . . . d2 . . ab2 . f2"
    ),
    ky: unir(piano("Ebmaj9"), piano("Cm9"), piano("Fm9"), piano("Bb13"), piano("Gm7"), piano("C7b9"), piano("Fm9"), piano("Bb7#9")),
    ld: unir(
      "g5 - - - - - bb5 - - - g5 - - . . .", "eb5 - - - - - g5 - - - c6 - - - - -", "f5 - - - ab5 - - - c6 - - - bb5 - - -", "d6 - - - - - - - f5 - - - - - - .",
      "d5 - - - g5 - - - bb5 - - - a5 - - -", "gb5 - - - bb5 - - - db6 - - - c6 - - -", "ab5 - - - f5 - - - c5 - - - ab4 - - -", "f5 - - - ab5 - - - d6 - - - - - - -"
    )
  };
  T.cristal = {
    bpm: 90, sw: .1, una: 1, gain: 1,
    bs: unir("c2! . . . . . . . g2 . . . . . . .", "f2! . . . . . . . c3 . . . . . . ."),
    ky: unir(piano("Cmaj9"), piano("Fmaj9")),
    ar: unir(ritmo("Cmaj9", "X . . . X . . . X . . . X . . ."), ritmo("Fmaj9", "X . . . X . . . X . . . X . . .")),
    ld: unir("e6 . g6 . c7 - - - - - - - - - - -", "a6 . c7 . f6 - - - - - - - - - - -")
  };
  T.nivel = {
    bpm: 128, sw: .1, una: 1, gain: 1,
    dr: unir("Khhh shgh kkhh ssss", "Khhh h... .... ...."),
    bs: unir("c2! . c2, . c3 . . c2, . e2 . g2 . c3 . g2", "f2! . . . g2 . . . c3 - - - - - - -"),
    st: unir(ritmo("C", COMP_C), calla),
    br: unir(BRK("C"), LARGO("C")),
    ld: unir("c6 e6 g6 c7 - . g6 e6 c7 - - - - - - -", "e7 . c7 . g6 . c7 - - - - - - - - -")
  };
  T.secreto = {
    bpm: 100, sw: .1, una: 1, gain: 1,
    bs: unir("c2! . . . . . . . . . . . c2, . . .", "c2! - - - - - - - - - - - - - - -"),
    ky: unir(piano("C7#9"), piano("Cmaj9")),
    ar: unir(ritmo("C7#9", "X . . . X . . . X . . . X . . ."), ritmo("Cmaj9", "X . . . . . . . . . . . . . . .")),
    ld: unir("c5 . d5 . e5 . gb5 . ab5 . bb5 . c6 - - -", "e6 - - - - - - - c6 - - - - - - -")
  };
  T.mision = {
    bpm: 120, sw: .12, una: 1, gain: 1,
    dr: unir("Khhh shgh kkhh sgsg", "Khhh h... .... ...."),
    bs: unir("g2! . g2, . g3 . . g2, . b2 . d3 . g3 . d3", "g2! . . . d3 . . . g2 - - - - - - -"),
    st: unir(ritmo("G", COMP_C), calla),
    br: unir(BRK("G"), LARGO("G6")),
    ld: unir("d6 . g6 . b6 - . g6 . d6 . b5 . d6 . g6", "g6 - - - - - - - - - - - - - - -")
  };

  /* ===== CRÉDITOS: popurrí de los temas principales (104 BPM) ===== */
  var trozo = function (txt, a, n) { return txt.split(" | ").slice(a, a + n).join(" | "); };
  var SECC = [["titulo", 12], ["pueblo", 0], ["bosque", 0], ["combate", 0], ["jefe_final", 0], ["titulo", 28]];
  var medley = function (k, vacio) { return SECC.map(function (q) { var src = T[q[0]][k]; return src ? trozo(src, q[1], 4) : vacio; }).join(" | "); };
  T.creditos = {
    bpm: 104, sw: .18, gain: 1,
    dr: medley("dr", rep("................", 4)), pc: medley("pc", rep("................", 4)), pb: medley("pb", rep("................", 4)), pe: medley("pe", rep("................", 4)), bs: medley("bs"), st: medley("st", rep(calla, 4)), ky: medley("ky", rep(calla, 4)),
    br: medley("br", rep(calla, 4)), ld: medley("ld", rep(calla, 4))
  };

  /* catálogo para el reproductor: orden, nombre, escena y tonalidad */

  /* ===== CAPÍTULO 2: generador de pistas funk (secciones de compases) ===== */
  var CHR = ["c", "c#", "d", "eb", "e", "f", "f#", "g", "ab", "a", "bb", "b"];
  var GR = { "1": 0, "b2": 1, "2": 2, "b3": 3, "3": 4, "4": 5, "b5": 6, "5": 7, "b6": 8, "6": 9, "b7": 10, "7": 11, "8": 12, "9": 14, "b9": 13, "10": 15, "11": 17, "12": 19 };
  var cromaDe = function (r) { var m = /^([A-Ga-g])([#b]?)/.exec(r), b = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 }[m[1].toLowerCase()]; return (b + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0) + 12) % 12; };
  var nom = function (abs) { return CHR[((abs % 12) + 12) % 12] + Math.floor(abs / 12); };
  var bajoDe = function (tpl, croma, oct) { return tpl.split(" ").map(function (t) { var m = /^(b?\d+)([!,]?)$/.exec(t); return m && GR[m[1]] !== undefined ? nom(12 * oct + croma + GR[m[1]]) + m[2] : t; }).join(" "); };
  var lineaDe = function (fr, croma, oct) { return fr.split(" ").map(function (t) { var m = /^s(-?\d+)([!,]?)$/.exec(t); return m ? nom(12 * oct + croma + (+m[1])) + m[2] : t; }).join(" "); };
  var DK = {
    funk: ["khhh sHhg hgkh sHho", "khhh sHhg hhkh sgHh", "khhh sHhg hgkh sHho", "khhh sHhg hhkh sHhg"],
    drive: ["KHhk sHhg kHhk sHkh", "khhk sHhg khhk sHgh", "KHhk sHhg kHhk sHkh", "khhk sHhg kHhk sHgu"],
    lento: ["k..h s..h k.hk s..h", "k..h s.gh k.hk s..h"],
    ocho: ["k.h. s.h. k.hk s.h.", "k.h. s.hk k.h. s.h."],
    tambor: [KA, KB, KA, KB], seco: ["k...s...k.k.s..."]
  };
  var FILLS = { funk: "khhh sHhg kHhu tuts", drive: "kHhk sHkh ktuk stts", lento: "k..h s..h ktkt ssss", ocho: "k.h. s.h. k.ht stst", tambor: KF, seco: "k...s...k.k.stts" };
  var STAB = { a: ". . X . . X . . . X . . X . . .", b: ". . X . . X . . . X . X . X . .", c: "X . . X . . X . . X . . X . X .", d: "X . . X . . X . X . . X . . X .", e: ". . . . . . X . . . . . . . X .", f: "X . . . . . . . . . X . . . . ." };
  var BRH = { a: ". . . . X . . . . . . . X . . .", b: "X . . . . . X . . . . . X . X .", c: ". . X . . . . . . . X . . . . ." };
  var BT = {
    a: ["1! . . 1, . . 5 . . 1 . . b3 . 5 .", "1! . 1, . . 5 . 8 . . b7 . 5 . b3 ."],
    b: ["1! 1, . 8 . 5, . b7 . 1! . b3 5 . b7 8!", "1! 1, . 8 . 5, . b7 . 1! . 5 b7 . 8 b7"],
    c: ["1! . . . . . 1, . . . b3 . . . 5 .", "1! . . . . . 1, . . . 1, . . b7 . 5"],
    d: ["1! . 3 . 5 . 6 . 8 . 6 . 5 . 3 .", "1! . 5 . 8 . 6 . 5 . 3 . 2 . 5 ."],
    e: ["1! . . 1, . 1, . . 8 . 1, . b7 . 5 .", "1! . . 1, . 1, . . 8 . 5, . b3 . 5 b7"],
    f: ["1! . . . 1, . . . 1! . . . 5 . b7 ."]
  };
  var pista = function (c) {
    var L = { dr: [], pc: [], pb: [], pe: [], bs: [], st: [], ky: [], br: [], ld: [] }, tc = cromaDe(c.tonica), n = 0;
    c.sec.forEach(function (s) {
      for (var i = 0; i < s.n; i++, n++) {
        var ch = s.prog[i % s.prog.length], rc = cromaDe(/^[A-G][#b]?/.exec(ch)[0]), ult = i === s.n - 1, par = i % 2;
        L.dr.push(s.dr ? (ult && s.fill ? FILLS[s.dr] : DK[s.dr][i % DK[s.dr].length]) : Z);
        L.pc.push(s.pc ? [T1, T2, T1, T3][i % 4] : Z); L.pb.push(s.pb ? CL.split(" | ")[par] : Z); L.pe.push(s.pe === "sh" ? SH : s.pe === "cow" ? COW : Z);
        L.bs.push(s.bs ? bajoDe(BT[s.bs][i % BT[s.bs].length], rc, c.octB || 2) : calla);
        L.st.push(s.st ? ritmo(ch, STAB[s.st]) : calla); L.ky.push(s.ky ? piano(ch) : calla);
        L.br.push(s.br ? ritmo(ch, BRH[s.br]) : calla);
        L.ld.push(s.ld && c.leads[s.ld] ? lineaDe(c.leads[s.ld][i % c.leads[s.ld].length], tc, c.octL || 4) : calla);
      }
    });
    var o = { bpm: c.bpm, sw: c.sw, gain: c.gain || .85 };
    if (c.leadTipo) o.leadTipo = c.leadTipo; if (c.brassOct !== undefined) o.brassOct = c.brassOct;
    Object.keys(L).forEach(function (k) { o[k] = L[k].join(" | "); });
    return o;
  };
  var P4 = function (a, b, c2, d2) { return [a, b, c2, d2]; };

  /* camino de Alba: viaje, sol mixolidio */
  T.camino = pista({
    bpm: 112, sw: .16, gain: .85, tonica: "g", leadTipo: "suave", brassOct: 0,
    leads: {
      a: ["s7 . . s9 - - s12 . s9 . s7 . . . . .", "s4 . . s7 - - s9 . . s7 - - . . . .", "s9 . . s12 - - s14 . s12 . s9 . s7 . s4 .", "s7 - - - - - . . . . . . . . . ."],
      b: ["s12 . . s14 - - s16 . s14 . s12 . s9 . . .", "s9 . . s12 - - s14 . . s12 - - . . . .", "s7 . s9 . s12 - - . s14 . s12 . s9 . s7 .", "s9 - - - - - . . . . . . . . . ."]
    },
    sec: [
      { n: 4, prog: ["G9"], dr: null, pc: 1, pb: 1, pe: "sh", bs: "c" },
      { n: 8, prog: ["G9", "G9", "C9", "G9", "G9", "C9", "D7", "D7"], dr: "funk", fill: 1, pc: 1, pb: 1, pe: "sh", bs: "a", st: "a", ky: 1 },
      { n: 8, prog: ["C9", "C9", "G9", "G9", "Bb9", "C9", "D7", "D7"], dr: "funk", fill: 1, pc: 1, pb: 1, pe: "sh", bs: "d", st: "b", ky: 1, br: "a", ld: "a" },
      { n: 4, prog: ["G9"], dr: null, pc: 1, pb: 1, pe: "cow", bs: "c" },
      { n: 8, prog: ["G9", "G9", "C9", "G9", "G9", "C9", "D7", "D7"], dr: "funk", fill: 1, pc: 1, pb: 1, pe: "sh", bs: "e", st: "c", ky: 1, br: "b", ld: "b" },
      { n: 4, prog: ["C9", "D7", "G9", "G9"], dr: "funk", fill: 1, pc: 1, pb: 1, pe: "sh", bs: "d", st: "a", ky: 1, br: "a" }
    ]
  });

  /* Alba: ciudad luminosa y ceremonial, la dórico */
  T.alba = pista({
    bpm: 106, sw: .2, gain: .85, tonica: "a", leadTipo: "suave", brassOct: 0,
    leads: {
      a: ["s12 . . s15 - - s19 . s17 . s15 . s12 . . .", "s10 . . s12 - - s15 . . s12 - - . . . .", "s14 . . s17 - - s19 . s17 . s14 . s12 . s10 .", "s12 - - - - - . . . . . . . . . ."],
      b: ["s19 . . s17 - - s15 . s17 . s19 . s22 - - .", "s17 . . s15 - - s12 . . s15 - - . . . .", "s14 . s15 . s17 - - . s19 . s17 . s15 . s12 .", "s14 - - - - - . . . . . . . . . ."]
    },
    sec: [
      { n: 4, prog: ["Am9", "Am9", "D13", "D13"], dr: null, pc: 1, pb: 1, bs: "c", ky: 1 },
      { n: 8, prog: ["Am9", "Am9", "D13", "D13", "Fmaj9", "Em7", "Dm9", "E7b9"], dr: "funk", fill: 1, pc: 1, pb: 1, pe: "sh", bs: "a", st: "b", ky: 1 },
      { n: 8, prog: ["Fmaj9", "Em7", "Am9", "Am9", "Dm9", "E7b9", "Am9", "E7b9"], dr: "funk", fill: 1, pc: 1, pb: 1, pe: "sh", bs: "d", st: "a", ky: 1, br: "b", ld: "a" },
      { n: 4, prog: ["Am9", "Dm9"], dr: "ocho", pc: 0, pb: 1, pe: "cow", bs: "c", ky: 1 },
      { n: 8, prog: ["Am9", "Am9", "D13", "D13", "Fmaj9", "Em7", "Dm9", "E7b9"], dr: "funk", fill: 1, pc: 1, pb: 1, pe: "sh", bs: "e", st: "c", ky: 1, br: "b", ld: "b" },
      { n: 4, prog: ["Dm9", "E7b9", "Am9", "Am9"], dr: "funk", fill: 1, pc: 1, pb: 1, pe: "sh", bs: "d", st: "a", ky: 1, br: "a" }
    ]
  });

  /* cloacas: agua oscura, mi menor, bajo hondo */
  T.cloacas = pista({
    bpm: 92, sw: .12, gain: .85, tonica: "e", octB: 1, leadTipo: "suave", brassOct: 0,
    leads: { a: ["s12 . . . . . s15 - - . . . s14 . . .", ". . . . s10 - - . . . . . . . . .", "s12 . . . . . s15 - - . . s17 - - - .", ". . . . s14 - - - . . . . . . . ."] },
    sec: [
      { n: 4, prog: ["Em9"], dr: null, pc: 0, pb: 1, pe: null, bs: "c", ky: 1 },
      { n: 8, prog: ["Em9", "Em9", "Cmaj7", "Bm7", "Em9", "Em9", "Am9", "Bm7"], dr: "lento", fill: 1, pc: 1, pb: 1, pe: "sh", bs: "c", st: "e", ky: 1 },
      { n: 8, prog: ["Em9", "Em9", "Cmaj7", "Bm7", "Am9", "Bm7", "Em9", "B7b9"], dr: "lento", fill: 1, pc: 1, pb: 1, pe: "sh", bs: "a", st: "e", ky: 1, ld: "a" },
      { n: 4, prog: ["Em9", "Cmaj7"], dr: null, pc: 1, pb: 1, bs: "f", ky: 1 },
      { n: 8, prog: ["Em9", "Em9", "Cmaj7", "Bm7", "Em9", "Em9", "Am9", "B7b9"], dr: "ocho", fill: 1, pc: 1, pb: 1, pe: "cow", bs: "e", st: "d", ky: 1, br: "c", ld: "a" },
      { n: 4, prog: ["Em9"], dr: "lento", fill: 1, pc: 0, pb: 1, bs: "c", ky: 1 }
    ]
  });

  /* castillo: sigilo elegante y tenso, do# menor */
  T.castillo = pista({
    bpm: 100, sw: .08, gain: .85, tonica: "c#", octB: 1, leadTipo: "suave", brassOct: 0,
    leads: { a: [". . . . s12 - - . . . . . s11 . s12 .", ". . . . s15 - - . . . . . . . . .", "s12 . . . . . s11 - - . . . s9 . . .", "s11 - - - - - . . . . . . . . . ."] },
    sec: [
      { n: 4, prog: ["C#m9"], dr: "ocho", pc: 0, pb: 1, bs: "c", ky: 1 },
      { n: 8, prog: ["C#m9", "C#m9", "Amaj7", "G#7b9", "C#m9", "C#m9", "F#m9", "G#7b9"], dr: "ocho", fill: 1, pc: 1, pb: 1, pe: "sh", bs: "e", st: "e", ky: 1 },
      { n: 8, prog: ["C#m9", "Amaj7", "Bmaj7", "G#7b9", "C#m9", "F#m9", "G#7b9", "G#7b9"], dr: "funk", fill: 1, pc: 1, pb: 1, pe: "sh", bs: "a", st: "d", ky: 1, ld: "a" },
      { n: 4, prog: ["C#m9", "F#m9"], dr: null, pc: 1, pb: 1, bs: "f", ky: 1 },
      { n: 8, prog: ["C#m9", "C#m9", "Amaj7", "G#7b9", "C#m9", "C#m9", "F#m9", "G#7b9"], dr: "funk", fill: 1, pc: 1, pb: 1, pe: "cow", bs: "b", st: "c", ky: 1, br: "c", ld: "a" },
      { n: 4, prog: ["C#m9"], dr: "ocho", fill: 1, pc: 0, pb: 1, bs: "c", ky: 1 }
    ]
  });

  /* Cámara del Éter: pulso rápido, si menor */
  T.camara = pista({
    bpm: 120, sw: .06, gain: .85, tonica: "b", octB: 1, brassOct: 0, leadTipo: "suave",
    leads: { a: ["s12 . s12 . s15 - - . s14 . s12 . s10 . . .", "s12 . s12 . s17 - - . s15 . s14 . s12 . . .", "s19 . . s17 - - s15 . s14 . s12 - - . . .", "s10 - - - s12 - - - s14 - - - . . . ."] },
    sec: [
      { n: 4, prog: ["Bm9"], dr: "drive", pc: 1, pb: 1, pe: "sh", bs: "e" },
      { n: 8, prog: ["Bm9", "Bm9", "Gmaj7", "F#7b9", "Bm9", "Bm9", "Em9", "F#7b9"], dr: "drive", fill: 1, pc: 1, pb: 1, pe: "sh", bs: "b", st: "d", ky: 1 },
      { n: 8, prog: ["Bm9", "Gmaj7", "Em9", "F#7b9", "Bm9", "Gmaj7", "F#7b9", "F#7b9"], dr: "drive", fill: 1, pc: 1, pb: 1, pe: "sh", bs: "e", st: "b", ky: 1, br: "b", ld: "a" },
      { n: 4, prog: ["Bm9", "Gmaj7"], dr: null, pc: 1, pb: 1, pe: "cow", bs: "f" },
      { n: 8, prog: ["Bm9", "Bm9", "Gmaj7", "F#7b9", "Bm9", "Bm9", "Em9", "F#7b9"], dr: "drive", fill: 1, pc: 1, pb: 1, pe: "sh", bs: "b", st: "c", ky: 1, br: "b", ld: "a" },
      { n: 4, prog: ["Bm9", "Em9", "F#7b9", "F#7b9"], dr: "drive", fill: 1, pc: 1, pb: 1, pe: "sh", bs: "e", st: "d", br: "a" }
    ]
  });

  /* Ardan, el alquimista: tenso y brillante, re menor */
  T.ardan = pista({
    bpm: 124, sw: .08, gain: .85, tonica: "d", octB: 1, brassOct: 0,
    leads: { a: ["s12 . s12 s15 - - s17 . s15 . s12 . s10 . . .", "s14 . s14 s17 - - s19 . s17 . s14 . s12 . . .", "s17 . . s15 - - s14 . s12 . s10 - - . . .", "s12 - - s14 - - s15 - - s17 - - . . . ."] },
    sec: [
      { n: 4, prog: ["Dm9"], dr: "tambor", pc: 1, pb: 1, pe: "sh", bs: "b" },
      { n: 8, prog: ["Dm9", "Dm9", "Bb13", "A7b9", "Dm9", "Dm9", "Gm9", "A7b9"], dr: "drive", fill: 1, pc: 1, pb: 1, pe: "sh", bs: "b", st: "d", ky: 1, br: "b" },
      { n: 8, prog: ["Dm9", "Bb13", "Gm9", "A7b9", "Dm9", "Bb13", "A7b9", "A7b9"], dr: "drive", fill: 1, pc: 1, pb: 1, pe: "sh", bs: "e", st: "b", ky: 1, br: "b", ld: "a" },
      { n: 4, prog: ["Dm9", "Gm9"], dr: null, pc: 1, pb: 1, pe: "cow", bs: "f" },
      { n: 8, prog: ["Dm9", "Dm9", "Bb13", "A7b9", "Dm9", "Dm9", "Gm9", "A7b9"], dr: "drive", fill: 1, pc: 1, pb: 1, pe: "sh", bs: "b", st: "c", ky: 1, br: "b", ld: "a" },
      { n: 4, prog: ["Dm9", "Bb13", "A7b9", "A7b9"], dr: "drive", fill: 1, pc: 1, pb: 1, pe: "sh", bs: "e", st: "d", br: "a" }
    ]
  });

  /* Varek, el Duque: épico, mi menor, percusión y bajo a fondo */
  T.varek = pista({
    bpm: 128, sw: .04, gain: .85, tonica: "e", octB: 1, brassOct: 0,
    leads: {
      a: ["s12 . s12 s15 - - s19 . s17 . s15 . s12 . s10 .", "s14 . s14 s17 - - s21 . s19 . s17 . s14 . s12 .", "s19 . . s22 - - s19 . s17 . s15 - - . . .", "s12 - - s15 - - s17 - - s19 - - . . . ."],
      b: ["s24 . . s22 - - s19 . s22 . s24 - - . . .", "s26 . . s24 - - s22 . s19 . s17 - - . . .", "s19 . s22 . s24 - - . s26 . s24 . s22 . s19 .", "s24 - - - - - . . . . . . . . . ."]
    },
    sec: [
      { n: 4, prog: ["Em9"], dr: "tambor", pc: 1, pb: 1, pe: "sh", bs: "b" },
      { n: 8, prog: ["Em9", "Em9", "Cmaj9", "B7b9", "Em9", "Em9", "Am9", "B7b9"], dr: "drive", fill: 1, pc: 1, pb: 1, pe: "sh", bs: "b", st: "d", ky: 1, br: "b" },
      { n: 8, prog: ["Em9", "Cmaj9", "Am9", "B7b9", "Em9", "Cmaj9", "B7b9", "B7b9"], dr: "drive", fill: 1, pc: 1, pb: 1, pe: "sh", bs: "e", st: "b", ky: 1, br: "b", ld: "a" },
      { n: 4, prog: ["Em9", "Am9"], dr: null, pc: 1, pb: 1, pe: "cow", bs: "f" },
      { n: 8, prog: ["Em9", "Em9", "Cmaj9", "B7b9", "Em9", "Em9", "Am9", "B7b9"], dr: "drive", fill: 1, pc: 1, pb: 1, pe: "sh", bs: "b", st: "c", ky: 1, br: "b", ld: "b" },
      { n: 8, prog: ["Em9", "Cmaj9", "Am9", "B7b9", "Em9", "Cmaj9", "B7b9", "B7b9"], dr: "drive", fill: 1, pc: 1, pb: 1, pe: "sh", bs: "e", st: "d", ky: 1, br: "b", ld: "b" },
      { n: 4, prog: ["Em9", "Am9", "B7b9", "Em9"], dr: "tambor", fill: 1, pc: 1, pb: 1, pe: "sh", bs: "b", st: "d", br: "a" }
    ]
  });

  /* amanecer: epílogo, fa mayor, cálido */
  T.amanecer = pista({
    bpm: 98, sw: .2, gain: .85, tonica: "f", leadTipo: "suave", brassOct: 0,
    leads: {
      a: ["s12 . . s16 - - s19 . s17 . s16 . s12 . . .", "s14 . . s17 - - s21 . . s19 - - . . . .", "s16 . . s19 - - s21 . s19 . s17 . s14 . s12 .", "s12 - - - - - . . . . . . . . . ."]
    },
    sec: [
      { n: 4, prog: ["Fmaj9", "Fmaj9", "Bbmaj9", "C13"], dr: null, pc: 0, pb: 1, bs: "c", ky: 1 },
      { n: 8, prog: ["Fmaj9", "Dm9", "Gm9", "C13", "Fmaj9", "Am9", "Bbmaj9", "C13"], dr: "funk", fill: 1, pc: 1, pb: 1, pe: "sh", bs: "d", st: "a", ky: 1, ld: "a" },
      { n: 8, prog: ["Bbmaj9", "C13", "Am9", "Dm9", "Gm9", "C13", "Fmaj9", "Fmaj9"], dr: "funk", fill: 1, pc: 1, pb: 1, pe: "sh", bs: "d", st: "b", ky: 1, br: "a", ld: "a" },
      { n: 4, prog: ["Fmaj9", "C13"], dr: null, pc: 0, pb: 1, bs: "c", ky: 1 }
    ]
  });

  /* ===== CAPÍTULO 3: costa ===== */
  var LDS = function (a, b2) { return { a: a, b: b2 }; };
  T.puerto = pista({
    bpm: 114, sw: .18, gain: .85, tonica: "bb", leadTipo: "suave", brassOct: 0,
    leads: LDS(["s12 . . s16 - - s19 . s17 . s16 . s14 . s12 .", "s10 . . s14 - - s17 - - s16 . . . . . .", "s17 . . s19 - - s22 . s21 . s19 . s17 . s16 .", "s14 - - - - - . . . . . . . . . ."],
      ["s24 . . s22 - - s19 . s17 . s19 . s22 - - .", "s21 . . s19 - - s17 . . s16 - - . . . .", "s17 . s19 . s21 - - . s22 . s21 . s19 . s17 .", "s19 - - - - - . . . . . . . . . ."]),
    sec: [
      { n: 4, prog: ["Bb9"], dr: null, pc: 1, pb: 1, pe: "sh", bs: "c" },
      { n: 8, prog: ["Bb9", "Bb9", "Eb9", "Bb9", "Bb9", "Eb9", "F7", "F7"], dr: "funk", fill: 1, pc: 1, pb: 1, pe: "sh", bs: "d", st: "a", ky: 1 },
      { n: 8, prog: ["Eb9", "Eb9", "Bb9", "Bb9", "Gm9", "Cm9", "F7", "F7"], dr: "funk", fill: 1, pc: 1, pb: 1, pe: "sh", bs: "a", st: "b", ky: 1, br: "a", ld: "a" },
      { n: 4, prog: ["Bb9"], dr: null, pc: 1, pb: 1, pe: "cow", bs: "c" },
      { n: 8, prog: ["Bb9", "Bb9", "Eb9", "Bb9", "Bb9", "Eb9", "F7", "F7"], dr: "funk", fill: 1, pc: 1, pb: 1, pe: "sh", bs: "e", st: "c", ky: 1, br: "b", ld: "b" },
      { n: 4, prog: ["Eb9", "F7", "Bb9", "Bb9"], dr: "funk", fill: 1, pc: 1, pb: 1, pe: "sh", bs: "d", st: "a", ky: 1, br: "a" }
    ]
  });
  T.costa = pista({
    bpm: 108, sw: .14, gain: .85, tonica: "d", leadTipo: "suave", brassOct: 0,
    leads: LDS(["s12 . . s15 - - s17 . s19 . s17 . s15 . s12 .", "s10 . . s12 - - s15 - - . . . s14 . . .", "s17 . . s19 - - s22 . s21 . s19 . s17 . s15 .", "s12 - - - - - . . . . . . . . . ."],
      ["s24 . . s22 - - s19 . s21 . s22 - - . . .", "s19 . . s17 - - s15 . . s17 - - . . . .", "s15 . s17 . s19 - - . s22 . s21 . s19 . s17 .", "s17 - - - - - . . . . . . . . . ."]),
    sec: [
      { n: 4, prog: ["Dm9"], dr: null, pc: 1, pb: 1, pe: "sh", bs: "c" },
      { n: 8, prog: ["Dm9", "Dm9", "G9", "G9", "Dm9", "Dm9", "Bbmaj9", "A7"], dr: "funk", fill: 1, pc: 1, pb: 1, pe: "sh", bs: "a", st: "b", ky: 1 },
      { n: 8, prog: ["Dm9", "Bbmaj9", "Gm9", "A7", "Dm9", "G9", "Bbmaj9", "A7"], dr: "funk", fill: 1, pc: 1, pb: 1, pe: "sh", bs: "d", st: "a", ky: 1, br: "a", ld: "a" },
      { n: 4, prog: ["Dm9", "Gm9"], dr: "ocho", pc: 1, pb: 1, pe: "cow", bs: "c", ky: 1 },
      { n: 8, prog: ["Dm9", "Dm9", "G9", "G9", "Dm9", "Dm9", "Bbmaj9", "A7"], dr: "funk", fill: 1, pc: 1, pb: 1, pe: "sh", bs: "e", st: "c", ky: 1, br: "b", ld: "b" },
      { n: 4, prog: ["Bbmaj9", "A7", "Dm9", "Dm9"], dr: "funk", fill: 1, pc: 1, pb: 1, pe: "sh", bs: "d", st: "a", ky: 1 }
    ]
  });
  T.faro = pista({
    bpm: 102, sw: .1, gain: .85, tonica: "f#", octB: 1, leadTipo: "suave", brassOct: 0,
    leads: LDS([". . . . s12 - - . . . . . s14 . s12 .", ". . . . s15 - - . . . s14 . . . . .", "s12 . . . . . s14 - - . . . s17 - - .", "s15 - - - - - . . . . . . . . . ."], [""]),
    sec: [
      { n: 4, prog: ["F#m9"], dr: "ocho", pc: 0, pb: 1, bs: "c", ky: 1 },
      { n: 8, prog: ["F#m9", "F#m9", "Dmaj7", "C#7b9", "F#m9", "F#m9", "Bm9", "C#7b9"], dr: "ocho", fill: 1, pc: 1, pb: 1, pe: "sh", bs: "e", st: "e", ky: 1 },
      { n: 8, prog: ["F#m9", "Dmaj7", "Emaj7", "C#7b9", "F#m9", "Bm9", "C#7b9", "C#7b9"], dr: "funk", fill: 1, pc: 1, pb: 1, pe: "sh", bs: "a", st: "d", ky: 1, ld: "a" },
      { n: 4, prog: ["F#m9", "Bm9"], dr: null, pc: 1, pb: 1, bs: "f", ky: 1 },
      { n: 8, prog: ["F#m9", "F#m9", "Dmaj7", "C#7b9", "F#m9", "F#m9", "Bm9", "C#7b9"], dr: "funk", fill: 1, pc: 1, pb: 1, pe: "cow", bs: "b", st: "c", ky: 1, br: "c", ld: "a" },
      { n: 4, prog: ["F#m9"], dr: "ocho", fill: 1, pc: 0, pb: 1, bs: "c", ky: 1 }
    ]
  });
  T.moraga = pista({
    bpm: 126, sw: .08, gain: .85, tonica: "g", octB: 1, brassOct: 0, leadTipo: "suave",
    leads: LDS(["s12 . s12 s15 - - s17 . s15 . s12 . s10 . . .", "s14 . s14 s17 - - s19 . s17 . s14 . s12 . . .", "s19 . . s17 - - s15 . s14 . s12 - - . . .", "s12 - - s14 - - s15 - - s17 - - . . . ."], [""]),
    sec: [
      { n: 4, prog: ["Gm9"], dr: "tambor", pc: 1, pb: 1, pe: "sh", bs: "e" },
      { n: 8, prog: ["Gm9", "Gm9", "Eb9", "D7b9", "Gm9", "Gm9", "Cm9", "D7b9"], dr: "drive", fill: 1, pc: 1, pb: 1, pe: "sh", bs: "b", st: "d", ky: 1, br: "b" },
      { n: 8, prog: ["Gm9", "Eb9", "Cm9", "D7b9", "Gm9", "Eb9", "D7b9", "D7b9"], dr: "drive", fill: 1, pc: 1, pb: 1, pe: "sh", bs: "e", st: "b", ky: 1, br: "b", ld: "a" },
      { n: 4, prog: ["Gm9", "Cm9"], dr: null, pc: 1, pb: 1, pe: "cow", bs: "f" },
      { n: 8, prog: ["Gm9", "Gm9", "Eb9", "D7b9", "Gm9", "Gm9", "Cm9", "D7b9"], dr: "drive", fill: 1, pc: 1, pb: 1, pe: "sh", bs: "b", st: "c", ky: 1, br: "b", ld: "a" },
      { n: 4, prog: ["Gm9", "Eb9", "D7b9", "D7b9"], dr: "drive", fill: 1, pc: 1, pb: 1, pe: "sh", bs: "e", st: "d", br: "a" }
    ]
  });
  T.sifon = pista({
    bpm: 130, sw: .04, gain: .85, tonica: "c", octB: 1, brassOct: 0, leadTipo: "suave",
    leads: LDS(["s12 . s12 s15 - - s19 . s17 . s15 . s12 . s10 .", "s14 . s14 s17 - - s21 . s19 . s17 . s14 . s12 .", "s19 . . s22 - - s19 . s17 . s15 - - . . .", "s12 - - s15 - - s17 - - s19 - - . . . ."],
      ["s24 . . s22 - - s19 . s22 . s24 - - . . .", "s26 . . s24 - - s22 . s19 . s17 - - . . .", "s19 . s22 . s24 - - . s26 . s24 . s22 . s19 .", "s24 - - - - - . . . . . . . . . ."]),
    sec: [
      { n: 4, prog: ["Cm9"], dr: "tambor", pc: 1, pb: 1, pe: "sh", bs: "b" },
      { n: 8, prog: ["Cm9", "Cm9", "Abmaj9", "G7b9", "Cm9", "Cm9", "Fm9", "G7b9"], dr: "drive", fill: 1, pc: 1, pb: 1, pe: "sh", bs: "b", st: "d", ky: 1, br: "b" },
      { n: 8, prog: ["Cm9", "Abmaj9", "Fm9", "G7b9", "Cm9", "Abmaj9", "G7b9", "G7b9"], dr: "drive", fill: 1, pc: 1, pb: 1, pe: "sh", bs: "e", st: "b", ky: 1, br: "b", ld: "a" },
      { n: 4, prog: ["Cm9", "Fm9"], dr: null, pc: 1, pb: 1, pe: "cow", bs: "f" },
      { n: 8, prog: ["Cm9", "Cm9", "Abmaj9", "G7b9", "Cm9", "Cm9", "Fm9", "G7b9"], dr: "drive", fill: 1, pc: 1, pb: 1, pe: "sh", bs: "b", st: "c", ky: 1, br: "b", ld: "b" },
      { n: 8, prog: ["Cm9", "Abmaj9", "Fm9", "G7b9", "Cm9", "Abmaj9", "G7b9", "G7b9"], dr: "drive", fill: 1, pc: 1, pb: 1, pe: "sh", bs: "e", st: "d", ky: 1, br: "b", ld: "b" },
      { n: 4, prog: ["Cm9", "Fm9", "G7b9", "Cm9"], dr: "tambor", fill: 1, pc: 1, pb: 1, pe: "sh", bs: "b", st: "d", br: "a" }
    ]
  });

  E.TemasInfo = [
    ["titulo", "Tambores en Brasa", "Pantalla de título", "Re menor", "Percusión afrolatina y bajo protagonista, con sección de ruptura y casi sin melodía."],
    ["pueblo", "Brasa al Sol", "Villa Brasa", "Fa mayor", "Soleado y relajado, bajo caminante."],
    ["casa", "Sobremesa", "Casas y almacén", "Do mayor", "Lounge funk con piano eléctrico."],
    ["posada", "Último trago", "Posada El Fuelle", "Mib mayor", "Balada funk, escobillas y notas largas."],
    ["forja", "Yunque y chispas", "Forja de Brann", "Do menor", "Golpes de yunque en la batería."],
    ["bosque", "Sombras con ritmo", "Bosque Sombrío", "Re menor", "Breakbeat, metales y sustitución tritonal."],
    ["campamento", "Peaje y pólvora", "Campamento de Garra Roja", "Mi menor", "Shuffle sucio de bandidos."],
    ["ysolde", "Guardia con groove", "Tema de Ysolde", "Re mayor", "Marcha noble con bajo funky."],
    ["mina", "Eco en la veta", "Mina Vieja (nivel 1)", "Re menor", "Dark funk en medio tiempo."],
    ["mina2", "Fondo de cristal", "Mina Vieja (nivel 2)", "Sib menor", "Escaso, oscuro, con destellos arpegiados."],
    ["combate", "Pólvora y acero", "Combate", "La menor", "Funk-rock acelerado."],
    ["jefe", "Núcleo en llamas", "Jefes", "Mi menor", "Puente en Sol menor y sustituciones."],
    ["jefe_final", "Recolector-7", "Jefe final", "Re menor, sube por semitonos", "Acentos 3-3-3-3-2-2 y ascenso cromático."],
    ["creditos", "Éter, gracias por jugar", "Créditos", "Varias", "Popurrí de los temas principales."],
    ["cristal", "Luz verde", "Cristal de guardado", "Do mayor", "Jingle breve y luminoso."],
    ["nivel", "¡Subes de nivel!", "Subida de nivel", "Do mayor", "Fanfarria corta."],
    ["mision", "Misión cumplida", "Misión completada", "Sol mayor", "Fanfarria alegre."],
    ["secreto", "Pasaje oculto", "Secreto descubierto", "Do, escala de tonos enteros", "Misterioso y brillante."],
    ["victoria", "¡Victoria!", "Fin de combate", "Fa mayor", "Jingle de victoria."],
    ["derrota", "El éter se apaga", "Derrota", "La menor", "Jingle lento y triste."],
    ["camino", "Rumbo al Oeste", "Camino de Alba", "Sol mixolidio", "Groove de viaje con bajo caminante, percusión y metales."],
    ["alba", "Luces de Alba", "Ciudad de Alba", "La dórico", "Funk ceremonial y brillante, con piano eléctrico y metales."],
    ["cloacas", "Aguas Negras", "Cloacas de Alba", "Mi menor", "Bajo hondo y percusión seca, ambiente húmedo y tenso."],
    ["castillo", "Pasos en el Mármol", "Castillo de Alba", "Do sostenido menor", "Sigilo elegante: hi-hat nervioso y acordes de piano."],
    ["camara", "Núcleo Latiente", "Cámara del Éter", "Si menor", "Pulso rápido, bajo de semicorcheas y metales cortantes."],
    ["ardan", "Alquimia Roja", "Jefe: Maestro Ardan", "Re menor", "Tenso y brillante, con melodía de pulso y metales."],
    ["varek", "Corona de Éter", "Jefe final: Duque Varek", "Mi menor", "Épico: percusión afrolatina y bajo a fondo."],
    ["amanecer", "Amanecer en Alba", "Epílogo del capítulo 2", "Fa mayor", "Cálido y relajado, cierre del capítulo."],
    ["puerto", "Brisa Salobre", "Puerto Salobre", "Si bemol mixolidio", "Groove de puerto con metales y bajo caminante, aire de calipso."],
    ["costa", "Arena y Neón", "Costa del Norte", "Re dórico", "Funk de playa: percusión ligera, piano eléctrico y bajo móvil."],
    ["faro", "Luz Hueca", "Faro Hueco", "Fa sostenido menor", "Sigilo húmedo, hi-hat nervioso y acordes de piano."],
    ["moraga", "Abordaje", "Jefa: Capitana Moraga", "Sol menor", "Percusión afrolatina rápida, bajo de semicorcheas y metales cortantes."],
    ["sifon", "Sifón Voraz", "Jefe final: El Sifón", "Do menor", "Épico y mecánico: tambores, bajo a fondo y melodía de pulso."]
  ];

  E.Temas = T;
  if (typeof module !== "undefined") module.exports = T;
})(typeof window !== "undefined" ? window : globalThis);
