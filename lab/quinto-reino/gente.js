/* Quinto Reino: gente con nombre. Viajan, se enamoran, inventan, se vengan y mueren por su cuenta. */
(function (raiz) {
"use strict";
const Q = raiz.QR || require("./motor.js"), D = raiz.QD || require("./datos.js"), V = raiz.QV || require("./vida.js"), I = Q._, T = Q.T;
const { rnd, ent, elige, lim, dist, cron } = Q, { cercano, vivosP, ronda, vuelve } = V, L = () => raiz.QL;
const rolT = p => D.ROLES[p.rol][p.f ? "f" : "m"], persona = i => Q.S.gente.find(p => p.id === i && !p.muerto);
const anota = (p, t) => { p.log.push([Q.anio(), t]); if (p.log.length > 26) p.log.splice(1, 1); };
const APE = ["Montes", "Carrasco", "Vidal", "Roble", "Luna", "Farías", "Quiroga", "Salas", "Tapia", "Leiva", "Moya", "Pardo", "Rivas", "Ortega", "Zúñiga", "Bravo", "Cárcamo", "Toro"];
const iniciar = () => { for (let i = 0; i < 18; i++) nace({ edad: ent(18, 52) }); if (L()) L().iniciar(); };

/* el rol depende de lo que vive su pueblo: la peste hace médicas, la guerra hace generales */
function nace(o) {
  const S = Q.S, ps = vivosP(); if (!ps.length || S.gente.length > 30) return null; o = o || {}; const s = o.s || elige(ps), f = rnd() < .5, k = S.reinos[s.k]; let rol = o.rol;
  if (!rol) { const l = Object.keys(D.ROLES), mas = (r, n) => { while (n--) l.push(r); }; if (s.peste || s.mal > .3) mas("medica", 4); if (Q.enGuerra(k)) mas("general", 2); if (s.miedo || S.bestias.length) mas("cazadora", 2); if (s.ira > 40 || s.hambre > .1) mas("bandolera", 3); if ((s.fB || 1) < .55) mas("guarda", 2); if (s.pop > s.pop0 * 1.2) mas("exploradora", 2); const c = l.filter(r => S.gente.filter(p => p.rol === r).length < 4); rol = elige(c.length ? c : l); }
  let n; for (let i = 0; i < 40; i++) { n = elige(f ? D.REYES_F : D.REYES_M) + " " + (o.ap || elige(APE)); if (!S.gente.some(p => p.n === n || i < 30 && p.n.split(" ")[0] === n.split(" ")[0])) break; }
  const p = { id: I.nid(), n, f, rol, h: s.id, k: s.k, x: s.x, y: s.y, px: s.x, py: s.y, en: s.id, edad: o.edad || ent(18, 34), cum: ent(0, 119), fama: o.fama || ent(0, 12), val: ent(20, 80), rel: 0, log: [], am: {}, esp: ent(2, 12), boda: S.dia };
  anota(p, o.log ? o.log(p) : (s.peste ? "Creció entre enfermos en " : Q.enGuerra(k) ? "Creció oyendo tambores de guerra en " : s.hambre > .1 ? "Pasó hambre en " : (s.miedo ? "Perdió un hermano por los lobos en " : "Nació en ")) + s.n + "."); S.gente.push(p); if (L() && S.social) L().completa(p); if (raiz.QC && S.fes) { raiz.QC.completa(p); if (p.rol === "predicadora" && !p.fe) p.fe = elige(S.fes.filter(f => !f.fin)).id; } return p;
}
function muere(p, por, cul) {
  const S = Q.S; if (p.muerto) return; if (raiz.QVN && raiz.QVN.cuidado(p) && /^(de fiebre|atendiendo|a manos de la banda|en campaña|peleando contra|en la horca|en la guarida|buscando venganza|en las mazmorras|por predicar)/.test(por)) { anota(p, "Está a punto de morir " + por + ". Se salva."); p.esp = 20; return; } p.muerto = 1; anota(p, "Muere " + por + "."); if (raiz.QVN) raiz.QVN.muere(p, por); if (p.fama > 14 || p.comp) cron("Muere " + p.n + ", " + rolT(p) + ", " + por + ".", "gente"); if (p.comp) Q.aviso("Muere " + p.n + ", que viajaba contigo.");
  S.muertosF.push({ n: p.n, rol: rolT(p), fama: Math.round(p.fama), log: p.log, a: Q.anio() }); if (S.muertosF.length > 24) S.muertosF.shift();
  if (raiz.QX) raiz.QX.muere(p, cul); if (L()) L().trasMorir(p, cul); if (raiz.QU && S.fes) raiz.QU.funeral(p);
  /* quien la quería no olvida */
  for (const o of S.gente) if (!o.muerto && (o.par === p.id || (o.am[p.id] || 0) > 40 || o.ma === p.id || p.ma === o.id)) { if (o.par === p.id) o.par = 0; anota(o, "Pierde a " + p.n + "."); if (cul && !(o.tr && o.tr.includes("compasivo") && rnd() < .5) && cul.id !== o.id) { o.ven = cul; o.val = Math.min(100, o.val + 20); anota(o, "Jura vengarse de " + cul.n + "."); if (o.fama + p.fama > 25) cron(o.n + " jura vengar a " + p.n + ".", "gente"); } }
}
function irA(p, d) { if (p.en === d) return true; if (p.vi && p.en !== null && rnd() < .8) { p.esp = ent(12, 26); return false; } if (I.irA(p, Q.S.pueblos[d]) && p.r.length) { p.va = d; p.en = null; } else { p.r = null; p.esp = 9; } return false; }
function dia() {
  const S = Q.S, ps = vivosP(); if (!ps.length) return; if (S.dia % 30 === 0 && S.gente.length < 24 && rnd() < .6) nace(); if (L()) { if (!S.social) L().iniciar(); L().dia(); }
  for (const p of S.gente) {
    if (p.muerto) continue; if ((S.dia + p.cum) % Q.ANIO === 0) { p.edad++; if (p.edad > 58 && rnd() < (p.edad - 55) * .012 && !(raiz.QVN && raiz.QVN.agoniza(p))) { muere(p, "a los " + p.edad + " años, en su cama"); continue; } }
    if (p.muerto || p.cau) continue; if (p.comp) { viaja(p); continue; } if (p.lid) { const s = S.pueblos[p.en]; if (s && !s.ruina && --p.esp <= 0) { p.esp = ent(9, 20); amistades(p, s); } continue; }
    if (p.r) {
      const llega = I.mover(p, 4); if (llega) { p.en = p.va; p.esp = S.pueblos[p.en].ruina ? 1 : ent(5, 16); if (!S.pueblos[p.en].ruina) actua(p, ps); }
      else if (p.rol !== "bandolera" && p.rol !== "cazadora") for (const b of S.bandas) if (dist(b, p) < 1.8 && rnd() < .02) { muere(p, "a manos de la banda de " + b.n, { t: "banda", id: b.id, n: b.n }); break; } continue;
    }
    p.px = p.x; p.py = p.y; const s = S.pueblos[p.en]; if (!s) { const o = cercano(ps, p); p.x = o.x; p.y = o.y; p.en = o.id; continue; } if (s.ruina) { irA(p, cercano(ps, p).id); continue; }
    if (p.rol === "medica") { s.mal = Math.max(0, s.mal - .012); if (s.peste) { s.peste = Math.max(.005, s.peste - .012); if (rnd() < .001) { muere(p, "atendiendo enfermos en " + s.n); continue; } } }
    else if ((s.peste > .2 || s.mal > .5) && rnd() < .0018) { muere(p, "de fiebre en " + s.n + (s.porMal ? ", por " + s.porMal : "")); continue; }
    if (--p.esp <= 0) { p.esp = ent(8, 22); actua(p, ps); }
  }
  S.gente = S.gente.filter(p => !p.muerto);
}
/* cuando va en tu carreta */
function viaja(p) { const S = Q.S, P = S.P; Object.assign(p, { x: P.x, y: P.y, px: P.px, py: P.py, en: P.en >= 0 ? P.en : null }); const s = Q.lugar(); if (p.rol === "medica" && s && s.mal) { s.mal *= .94; if (S.dia % 10 === 0) Q.masRep(s.k, .6); } if (S.dia % 30) return; p.rel -= 1; if (p.rol === "predicadora") for (const k of Q.vivosR()) if (k.fe === p.fe) Q.masRep(k.id, 3); if (p.rol === "bardo") for (const k of Q.vivosR()) Q.masRep(k.id, 1.5); if (p.rel < -25) { deja(p.id); Q.aviso(p.n + " deja tu carreta."); } }

function pelea(p, b) {
  const S = Q.S, quien = b.n; if (p.val * .5 + p.fama * .6 + ent(0, 60) > 55 + b.vida * .35) { b.vida = 0; b.dicho = 1; p.fama += 25; anota(p, "Vence a " + quien + "."); cron(p.n + ", " + rolT(p) + " de " + S.pueblos[p.h].n + ", vence a " + quien + ".", "gente"); if (p.ven && p.ven.id === b.id) p.ven = null; return; }
  b.vida -= ent(8, 28); if (rnd() < .3) muere(p, "peleando contra " + quien, { t: "bestia", id: b.id, n: quien }); else { anota(p, "Sobrevive de milagro a " + quien + "."); p.fama += 4; }
}
function amistades(p, s) {
  const S = Q.S; if (L()) L().encuentro(p, s); if (p.muerto) return;
  /* los hijos crecen en su casa y salen al mundo ya grandes */
  if (p.par && p.edad > 38 && S.dia - (p.hijo || p.boda) > 1500 && rnd() < .3) { const o = persona(p.par); p.hijo = S.dia; if (o) o.hijo = S.dia; const h = nace({ s, rol: rnd() < .4 ? p.rol : o && rnd() < .5 ? o.rol : undefined, ap: p.n.split(" ").pop(), edad: 20, fama: 6, log: h => (h.f ? "Hija" : "Hijo") + " de " + p.n + (o ? " y " + o.n : "") + ", de " + s.n + "." }); if (h) { h.ma = p.id; h.pa = p.par || 0; if (o) { h.am[o.id] = o.am[h.id] = 55; } h.am[p.id] = p.am[h.id] = 60; cron(h.n + ", " + (h.f ? "hija" : "hijo") + " de " + p.n + ", sale a buscarse la vida.", "gente"); } }
}
/* devuelve true si la venganza ocupó el día */
function venganza(p, ps) {
  const S = Q.S, v = p.ven; if (!v || rnd() < .5) return false;
  if (v.t === "persona") { const o = persona(v.id); if (!o) { p.ven = null; return false; } p.am[o.id] = o.am[p.id] = -90; if (o.en === null || o.comp || o.cau) return false; if (o.en === p.en) { if (L()) { const e = L().EN.find(e => e.k === "duelo"); e.f(p, o, S.pueblos[p.en]); } return true; } irA(p, o.en); return true; }
  if (v.t === "bestia") { const b = S.bestias.find(b => b.id === v.id && b.vida > 0); if (!b) { p.ven = null; return false; } if (dist(b, p) < 9) pelea(p, b); else irA(p, cercano(ps, b).id); return true; }
  if (v.t === "banda") { const b = S.bandas.find(b => b.id === v.id); if (!b) { p.ven = null; return false; } if (dist(b, p) > 9) irA(p, cercano(ps, b).id); else if (rnd() < .5) { b.h = 0; p.fama += 12; p.ven = null; anota(p, "Cumple su venganza."); cron(p.n + " acaba con la banda de " + b.n + ". Era una promesa.", "gente"); } else muere(p, "buscando venganza contra " + b.n); return true; }
  const k = S.reinos[v.id]; if (!k.vivo || k.rey.n !== v.n) { p.ven = null; return false; } if (p.en !== k.cap) { irA(p, k.cap); return true; }
  if (rnd() < .3) { p.fama += 30; p.ven = null; anota(p, "Acaba con el reinado de " + v.n + "."); Q.sucesion(k, p.n + " mata a " + v.n + " de " + k.n + ". Lo había jurado."); } else if (rnd() < .5) muere(p, "en las mazmorras de " + k.n); return true;
}
const culpaRey = k => k && !k.yo ? { t: "rey", id: k.id, n: k.rey.n } : null;
const HACE = {
  cazadora(p, s, ps, r) {
    const S = Q.S, b = cercano(S.bestias.filter(b => (b.t === "coloso" || b.t === "serpiente") && b.vida > 0), p, 60); if (b && r < .6) return dist(b, p) < 9 ? pelea(p, b) : irA(p, cercano(ps, b).id);
    const d = S.dragon; if (d && d.est === "duerme" && p.fama > 45 && r < .25) { if (p.val * .6 + p.fama * .5 + ent(0, 60) > 70 + d.vida * .5) { p.fama += 60; anota(p, "Mata al dragón " + d.n + "."); cron(p.n + " sube " + (p.f ? "sola" : "solo") + " a la montaña y vuelve con un colmillo de " + d.n + ".", "gente"); V.abonaRonda(d, 5, 14); S.dragon = null; } else { d.vida -= 25; muere(p, "en la guarida de " + d.n); } return; }
    const l = S.fauna.filter(a => a.t === "lobo" && dist(a, p) < 11); if (l.length > 4 || s.miedo && l.length) { l.slice(0, 3).forEach(a => { a.muerto = 1; }); s.miedo = 0; p.fama += 2; s.st.telas += 2; return; } const m = ps.filter(o => o.miedo).sort((a, b) => b.miedo - a.miedo)[0]; irA(p, (m || elige(ps)).id);
  },
  medica(p, s, ps, r) { if (s.mal + s.peste > .15) { p.fama += 1.5; p.esp = 14; if (p.cur !== s.id) { p.cur = s.id; anota(p, "Atiende enfermos en " + s.n + "."); } return; } const e = ps.filter(o => dist(o, p) < 45).sort((a, b) => b.peste * 2 + b.mal - a.peste * 2 - a.mal)[0]; if (e && e.mal + e.peste > .12) irA(p, e.id); else if (r < .3) irA(p, elige(ps).id); },
  general(p, s, ps, r) {
    const S = Q.S, k = S.reinos[p.k]; if (!k || !k.vivo || k.yo) { p.k = s.k; return; } const e = S.ejercitos.find(e => e.k === k.id && !e.vuelve); if (e) { if (!e.gen) { e.gen = p.id; e.eq = Math.min(1.2, e.eq + .25); p.fama += 5; anota(p, "Conduce al ejército de " + k.n + "."); } p.esp = 30; if (rnd() < .1) muere(p, "en campaña por " + k.n, culpaRey(S.reinos[Object.keys(k.guerra)[0]])); return; }
    if (p.fama > 38 && (k.rey.rasgo === "cruel" || k.rey.rasgo === "borracho") && r < .12 && s.id !== k.cap && s.k === k.id && Q.independizar(s, p.n + ", " + rolT(p) + " de " + k.n + ", se rebela en " + s.n + " y se queda con el pueblo.")) { S.reinos[s.k].rey = { n: p.n, f: p.f, edad: p.edad, rasgo: "belicoso" }; p.muerto = 1; return; }
    irA(p, r < .6 ? k.cap : elige(Q.pueblosDe(k)).id);
  },
  bandolera(p, s, ps, r) { const S = Q.S, b = cercano(S.bandas, p, 14) || (r < .4 ? Q.nuevaBanda(p) : null); if (!b) return irA(p, elige(ps).id); if (b.jefe !== p.id) { b.jefe = p.id; b.n = p.n; anota(p, "Manda una banda cerca de " + s.n + "."); } b.h = Math.min(26, b.h + ent(1, 3)); p.fama += 2; if (rnd() < .1) { if (rnd() < .5) { b.h *= .5; muere(p, "en la horca de " + s.n, culpaRey(S.reinos[s.k])); } else { p.rol = elige(["general", "exploradora", "cazadora"]); p.k = s.k; anota(p, "Deja los caminos y empieza de nuevo."); cron(p.n + " deja el bandidaje. Ahora quiere ser " + rolT(p) + ".", "gente"); } } },
  inventora(p, s, ps, r) { if (r < .13) { const S = Q.S, l = Object.keys(D.INVENTOS).filter(i => !s.inv.includes(i)), pr = { letrinas: s.suc > .5, hospital: s.mal > .2, rotacion: s.fert < 9, diques: Object.keys(S.inund).length, trampas: s.miedo, acueducto: s.mal > .2 }; for (const i in pr) if (pr[i] && l.includes(i)) l.push(i, i, i); if (!l.length) return; const i = elige(l); s.inv.push(i); p.fama += 16; anota(p, "Inventa en " + s.n + ": " + D.INVENTOS[i].n.toLowerCase() + "."); cron(p.n + " construye algo nuevo en " + s.n + ": " + D.INVENTOS[i].n.toLowerCase() + ". Desde hoy, " + D.INVENTOS[i].t + ".", "gente"); } else if (r < .4) irA(p, elige(ps).id); },
  bardo(p, s, ps) { s.ira = Math.max(0, s.ira - 4); const o = elige(Q.S.gente); if (o !== p) o.fama += 1.5; if (p.rel > 10) Q.masRep(s.k, 2); p.fama += .6; irA(p, elige(ps.filter(o => dist(o, p) < 30 && o !== s).concat(ps[0])).id); },
  predicadora(p, s, ps, r) { const C = raiz.QC, f = C && C.feDe(p.fe); if (!f) { if (C && Q.S.fes.length) p.fe = elige(Q.S.fes).id; return irA(p, elige(ps).id); } C.mezcla(s.fe, f.id, .035 + p.fama * .0008); p.fama += .8; const k = Q.S.reinos[s.k]; if (!k.yo && k.fe && k.fe !== f.id && k.rey.rasgo === "cruel" && rnd() < .02) return muere(p, "por predicar en " + s.n, culpaRey(k)); if (r < .5) irA(p, elige(ps.filter(o => dist(o, p) < 34 && (o.fe && (o.fe[f.id] || 0) < .5)).concat(ps[0])).id); },
  exploradora(p, s, ps, r) {
    const S = Q.S; if (r < .03 && ps.length + S.colonos.length < V.MAXP && s.pop > 130 && s.hambre < .1) { const d = V.buscaSitio(s); if (d) { V.salenColonos(s, d, Math.round(s.pop * .18), p.n); p.fama += 14; anota(p, "Guía colonos desde " + s.n + "."); } return; }
    const l = S.sitios.find(l => !l.visto && dist(l, p) < 14); if (l && r < .07) { l.visto = 1; p.fama += 10; anota(p, "Encuentra un lugar perdido: " + l.n.toLowerCase() + "."); cron(p.n + " llega antes que nadie a un lugar perdido: " + l.n.toLowerCase() + ".", "gente"); return; } irA(p, elige(ps).id);
  },
  guarda(p, s, ps, r) { const S = Q.S; let n = 0; ronda(s, 6, q => { if (S.ter[q] === T.TALADO && rnd() < .3) { vuelve(q, T.BOSQUE); n++; } }); if (n) p.fama += n * .4; if (n > 6) anota(p, "Replanta el bosque de " + s.n + "."); if ((s.fB || 1) < .5 && r < .2 && (S.quemaA || 0) < S.dia) { S.quemaA = S.dia + ent(150, 400); s.paro = 35; s.ira += 5; anota(p, "Quema un aserradero en " + s.n + "."); cron(p.n + " incendia el aserradero de " + s.n + ". Dice que el bosque se lo pidió.", "gente"); } irA(p, ps.slice().sort((a, b) => (a.fB || 1) - (b.fB || 1))[Math.min(ps.length - 1, ent(0, 3))].id); }
};
function actua(p, ps) { const s = Q.S.pueblos[p.en]; if (!s || s.ruina || p.muerto) return; amistades(p, s); if (p.muerto || p.r || venganza(p, ps) || p.muerto) return; if (L() && L().visita(p)) return; HACE[p.rol](p, s, ps, rnd()); }

/* ---------- lo que puedes hacer con ellos ---------- */
const costoP = p => Math.round(80 + p.fama * 9);
function trato(id, q) {
  const S = Q.S, p = persona(id), P = S.P; if (!p) return { ok: 0, m: "Ya no está." }; if (q === "deja") return deja(id); if (P.r || p.en !== P.en) return { ok: 0, m: "Tienen que estar en el mismo pueblo." };
  if (q === "regalo") { if (P.oro < 40) return { ok: 0, m: "Necesitas 40." }; P.oro -= 40; p.rel = Math.min(100, p.rel + 14); return { ok: 1, m: p.n + " te lo agradece." }; }
  if (q === "extorsion") return L().extorsion(id);
  if (q === "contrata") { const c = costoP(p); if (S.gente.filter(p => p.comp).length >= 2) return { ok: 0, m: "Tu carreta ya lleva dos acompañantes." }; if (p.rel < -10) return { ok: 0, m: "No quiere saber nada de ti." }; if (P.oro < c) return { ok: 0, m: "Pide " + c + "." }; P.oro -= c; p.comp = 1; p.lid = 0; for (const o of S.gente) if (o.lid === p.id) o.lid = 0; p.rel = Math.max(10, p.rel); p.r = null; anota(p, "Se sube a la carreta de un mercader."); return { ok: 1, m: p.n + " viaja contigo." }; }
  p.rel = Math.min(100, p.rel + 1); const l = [p.log[p.log.length - 1][1]], o = p.par && persona(p.par); if (p.ven) l.push("Busca venganza contra " + p.ven.n + "."); if (o) l.push("Piensa en " + o.n + "."); const cf = L() && L().confidencia(p); if (cf) l.push(cf); return { ok: 1, m: p.n + ": " + l.join(" ") };
}
function deja(id) { const p = persona(id), S = Q.S; if (p) { p.comp = 0; const s = cercano(vivosP(), S.P); Object.assign(p, { en: s.id, x: s.x, y: s.y, px: s.x, py: s.y, esp: 12 }); p.rel -= 5; } return { ok: 1, m: "Se despiden." }; }

raiz.QG = { iniciar, dia, nace, muere, persona, rolT, trato, costoP, pelea, irA, anota };
if (typeof module !== "undefined") module.exports = raiz.QG;
})(typeof window !== "undefined" ? window : globalThis);
