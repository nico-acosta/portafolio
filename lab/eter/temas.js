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

  /* ===== TÍTULO: funk elegante (Fa menor) ===== */
  T.titulo = {
    bpm: 96, sw: .18, gain: 1,
    dr: unir("Khhh sHhg hgkh sHho", "khhh sHhg hhkh sgHh", "khhh sHhg hgkh sHho", "khhh sHhg hhkh sHhg", "khhh sHhg hgkh sHho", "khhh sHhg hhkh sgHh", "khhh sHhg hgkh sHho", "khhh sHhg kHhu tuts"),
    bs: unir(
      "f2! . . f2, . f3 . c3 . . f2 . ab2 . c3 eb3,", "bb1! . . bb1, . bb2 . f2 . . bb1 . d2 . f2 ab2,",
      "eb2! . . eb2, . eb3 . bb2 . . eb2 . g2 . bb2 d3,", "ab1! . . ab1, . ab2 . eb2 . . ab1 . c2 . eb2 g2,",
      "db2! . . db2, . db3 . ab2 . . db2 . f2 . ab2 c3,", "c2! . . c2, . c3 . g2 . . c2 . e2 . g2 bb2,",
      "f2! . f2, . . f3 . c3 . ab2 . f2 . g2 ab2 c3,", "c2! . . c2, . c3 . bb2 . . e2 . g2 . bb2 c3!"
    ),
    st: unir(ritmo("Fm9", COMP_A), ritmo("Bb13", COMP_A), ritmo("Ebmaj9", COMP_B), ritmo("Abmaj9", COMP_A), ritmo("Dbmaj7", COMP_B), ritmo("C7b9", COMP_A), ritmo("Fm9", COMP_B), ritmo("C7#9", COMP_C)),
    ky: unir(piano("Fm9"), piano("Bb13"), piano("Ebmaj9"), piano("Abmaj9"), piano("Dbmaj7"), piano("C7b9"), piano("Fm9"), piano("C7#9")),
    ld: unir(
      ". . c5 . f5 - - . ab5 . g5 . f5 . eb5 .", "d5 - - . f5 . ab5 . . g5 . f5 . d5 - -",
      "g5 . . bb5 - - . . d6 - - . c6 . bb5 .", "c6 - - . eb6 . c6 . . ab5 - - . . . .",
      "f5 . . ab5 . c6 . . db6 - - . c6 . ab5 .", "g5 . bb5 . db6 - - . c6 . bb5 . g5 . e5 .",
      "f5 . ab5 . c6 - - . eb6 . d6 . c6 . ab5 .", "g5 - - . e5 . g5 . bb5 . db6 - - . c6! .",
      "c6 . f6 - - . ab6 . . f6 . c6 . ab5 . f5", "d6 - - . f6 . d6 . bb5 . . d6 . f6 - -",
      "bb5 . d6 . g6 - - . f6 . d6 . bb5 . g5 .", "eb6 - - . c6 . ab5 . . c6 . eb6 - - . .",
      "db6 . c6 . ab5 . f5 . . ab5 . c6 . db6 - -", "bb5 . db6 . e6 - - . db6 . bb5 . g5 . e5 .",
      "f6 - . ab6 . c7 - - . ab6 . f6 . c6 . ab5", "g5 . bb5 . db6 . e6 - - - - - - - - -"
    )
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

  E.Temas = T;
  if (typeof module !== "undefined") module.exports = T;
})(typeof window !== "undefined" ? window : globalThis);
