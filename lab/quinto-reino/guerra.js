/* Quinto Reino: la guerra en un pueblo de verdad (QGU). Mira los ejércitos reales: antes (se juntan o marchan hacia el pueblo), durante (sitio) y después ("bien" si resistió, "mal" si cayó).
   S.gue[pueblo] = { id: ejército, at, df: cuánto pesó el jugador (1 es nada), n: { antes, durante, fin }: decisiones ya hechas, r: resultado, d: día en que terminó, k: quién atacó, v: de quién era, mio }.
   D(id, fase, sonido, ver(s, h, x)): decisión de dos toques; BU(id, fase, icono, ver(s, x)): burbuja; TA(id, fase, sonido, botón, detalle, ver): taberna. x = cx(s) = { e, a: reino que ataca, v: reino del pueblo antes del ataque }.
   Las decisiones no llevan peso: las lanza dia(), como mucho 1 antes, 2 durante y 1 después de cada ataque, y ocupan el turno de las de siempre. */
(function (raiz) {
"use strict";
const TB = raiz.QTB || require("./taberna.js"), PS = raiz.QPS, PL = raiz.QPL, B = raiz.QBU, { Q, R, ent, elige, lim, dist, K, vivos } = B.H, { arma, z } = PS.H, SOE = B.SO, REG = {}, FA = {};
const DURA = 150, MAXN = { antes: 1, durante: 2, fin: 1 }, gue = () => Q.S.gue || (Q.S.gue = {});
/* si van dos ejércitos al mismo pueblo manda el que ya lo sitia; si no, el primero */
const ataque = s => { const l = Q.S.ejercitos.filter(e => !e.base && !e.vuelve && e.d === s.id && e.h >= 1); return l.find(e => e.sitio) || l[0]; };
/* en qué está el pueblo: "antes", "durante", "bien", "mal" o "" */
function fase(s) { if (!s || s.ruina) return ""; const e = ataque(s); if (e) return e.sitio ? "durante" : "antes"; const g = (Q.S.gue || {})[s.id]; return g && g.r && Q.S.dia - g.d < DURA ? g.r : ""; }
const en = (s, f) => { const x = fase(s); return f === "fin" ? x === "bien" || x === "mal" : x === f; };
/* siempre devuelve dos reinos, aunque ya no haya guerra: así un texto nunca queda sin nombres */
function cx(s) { const S = Q.S, e = ataque(s), g = (S.gue || {})[s.id], otro = S.reinos.find(k => k.vivo && k.id !== s.k) || S.reinos[0]; return { e, a: e ? S.reinos[e.k] : g && g.k !== undefined ? S.reinos[g.k] : otro, v: g && g.r && g.v !== undefined ? S.reinos[g.v] : K(s) }; }
function reg(s, e) { const G = gue(); let g = G[s.id]; if (!g || e && g.id !== e.id) { g = G[s.id] = { id: e ? e.id : 0, at: 1, df: 1, n: { antes: 0, durante: 0, fin: 0 }, k: e ? e.k : undefined, v: s.k }; } return g; }
/* lo que el jugador hizo pesa en el sitio real (motor.js) */
const pesa = (s, e) => { const g = (Q.S.gue || {})[s.id]; return g && g.id === e.id ? [Math.pow(g.at, 1.5), Math.pow(g.df, 1.7)] : [1, 1]; };
const DF = (s, n) => { const e = ataque(s); if (e) { const g = reg(s, e); g.df = lim(g.df + n, .55, 2); if (n > 0) g.mio = (g.mio || 0) + 1; } }, AT = (s, n) => { const e = ataque(s); if (e) { const g = reg(s, e); g.at = lim(g.at + n, .55, 1.7); if (n > 0) g.mio = (g.mio || 0) - 1; } };
const COM = (s, n) => { const e = ataque(s); if (e) e.com += n; }, MENOS = (s, p) => { const e = ataque(s); if (e) e.h = Math.max(6, e.h * (1 - p)); }, GAR = (s, n) => { s.gar = Math.max(2, s.gar + n); }, REP = (k, n) => { if (k && k.vivo && !k.yo) Q.masRep(k.id, n); };
/* al terminar: lo llama el motor */
function fin(s, r, k, v) { if (Q.S.tuto) return; const g = reg(s, null); g.r = r; g.d = Q.S.dia; g.k = k; g.v = v; if (raiz.QLP) raiz.QLP.tras("batalla", s, { s: s.n }); if (g.mio) { if (g.mio > 0) { REP(Q.S.reinos[k], -4); if (r === "bien") REP(Q.S.reinos[v], 7); } else { REP(Q.S.reinos[v], -5); if (r === "mal") REP(Q.S.reinos[k], 6); } if (!Q.S.P.obs) Q.aviso(r === "bien" ? s.n + " resistió." + (g.mio > 0 ? " Tuviste algo que ver." : "") : s.n + " cayó." + (g.mio < 0 ? " Tuviste algo que ver." : "")); } }
/* cómo va, sin azar: repite el sitio de motor.js con valores medios. 0 cae seguro, 1 resiste seguro */
function previa(s) {
  const e = ataque(s); if (!e) return 0; const [a, d] = pesa(s, e), I = raiz.QCI, k = Q.S.reinos[e.k], g0 = Math.max(1, s.gar), kD = Q._.defensa(s) * (I ? I.resiste(s) : 1) * d / (g0 + s.pop * .045) * .045 * 1.1 * .3, kA = Q._.fuerza(e) / (e.com > 0 ? 1 : .7) * (I ? I.asedia(k, s) : 1) * a * 1.06 / e.h * .04 * 1.1 * .3; let h = e.h, g = g0, c = e.com;
  for (let i = 0; i < 150; i++) { const la = kD * (g + s.pop * .045), ld = kA * h * (c > 0 ? 1 : .7); h -= la; g -= ld * .7; g += (s.pop * .065 - g) * .0036; c -= h * .00135; if (g <= 1) return Math.max(.03, .5 - (h / e.h0 - .4) * .9); if (h < e.h0 * .4) return Math.min(.97, .5 + g / g0 * .5); }
  return .5;
}
const DICE = p => p > .62 ? "Parece que van a resistir." : p > .42 ? "Está parejo." : "Parece que va a caer.";
/* para Hoy: ataques a los que alcanzas a llegar, o que son asunto tuyo */
function avisos() {
  const S = Q.S, P = S.P, l = []; if (S.tuto || P.obs) return l;
  for (const e of S.ejercitos) { if (e.base || e.vuelve || !(e.d >= 0) || S.pueblos[e.d].ruina) continue; const s = S.pueblos[e.d], a = S.reinos[e.k], v = P.en === s.id && !P.r ? { dias: 0 } : Q.viaje(s.id); if (!v) continue; const ll = e.sitio ? 0 : Math.max(1, (e.junta || 0) + Math.ceil(((e.r && e.r.length) || 6) / 3)), mio = K(s).yo || a.yo; if (!mio && v.dias > ll + 14) continue;
    l.push({ s: s.id, o: v.dias, t: e.sitio ? s.n + " está bajo sitio" : "Un ejército " + (e.junta > 0 ? "se junta para atacar " : "marcha hacia ") + s.n, x: Math.round(e.h) + " soldados de " + a.n + ". " + (e.sitio ? "" : "Llegan en unos " + (ll === 1 ? "1 día. " : ll + " días. ")) + DICE(previa(s)) }); }
  return l.sort((a, b) => a.o - b.o).slice(0, 3);
}

/* ---------- contenido ---------- */
const D = (k, f, so, ver) => { if (REG[k]) throw new Error("repetido " + k); SOE[k] = so; FA[k] = f; REG[k] = { ver: arma(k, (S, h, c) => { const s = S.pueblos[c.s]; return s && !s.ruina ? ver(s, h, cx(s)) : null; }) }; };
const BUR = {}, BU = (k, f, i, so, ver) => { if (PL.ESC[k]) throw new Error("repetido " + k); BUR[k] = f; B.H.E(k, i, f === "durante" ? 4 : 5, 5, 0, s => en(s, f), { so }, s => ver(s, cx(s))); };
const TA = (k, f, so, bo, de, ver) => { TB.H.M(k, so, bo, de, s => en(s, f), (s, h) => ver(s, h, cx(s)), 6); TB.REG[k].hb = 1; };

/* ---------- cada día ---------- */
function dia() {
  const S = Q.S, P = S.P; if (S.tuto) return; const G = gue();
  for (const e of S.ejercitos) if (!e.base && !e.vuelve && e.d >= 0 && !S.pueblos[e.d].ruina && ataque(S.pueblos[e.d]) === e) { const g = reg(S.pueblos[e.d], e); if (e.sitio) g.si = 1; }
  for (const i in G) if (G[i].r ? S.dia - G[i].d > DURA : !ataque(S.pueblos[i])) { /* el ejército desapareció en pleno sitio (hambre, otra batalla): el pueblo resistió */ if (G[i].r) delete G[i]; else if (G[i].si && !S.pueblos[i].ruina && S.pueblos[i].k === G[i].v) fin(S.pueblos[i], "bien", G[i].k, G[i].v); else { G[i].sin = (G[i].sin || 0) + 1; if (G[i].sin > 3) delete G[i]; } }
  for (const i in G) { const s = S.pueblos[i], f = fase(s); if (!f || dist(s, P) > 26 && !P.obs || R() > (f === "durante" ? .4 : f === "antes" ? .3 : .09)) continue; const l = Object.keys(BUR).filter(k => en(s, BUR[k]) && ((S.escD || {})[k + s.id] || -999) < S.dia - 200 && ((S.escD || {})[k] || -999) < S.dia - 25).map(k => [Math.max(.02, PL.nuevo(k)), k]); if (!l.length) continue; let r = R() * l.reduce((a, x) => a + x[0], 0); const k = (l.find(x => (r -= x[0]) <= 0) || l[0])[1]; if (PL.abre(k, s, [])) { S.escD = S.escD || {}; S.escD[k] = S.escD[k + s.id] = S.dia; } }
  if (P.obs || P.r) return; const s = Q.lugar(); if (!s || s.ruina) return; const f = fase(s); if (!f) return; const g = G[s.id]; if (!g) return;
  if (!P.tab && g.ta !== f && !Q.vetado(s.k)) { g.ta = f; TB.llega(); }
  if (S.pend.length || Q.vetado(s.k)) return; const c = f === "bien" || f === "mal" ? "fin" : f; if (g.n[c] >= MAXN[c] || (g.u || 0) > S.dia - 4 || R() > .55) return;
  const l = Object.keys(REG).filter(k => en(s, FA[k])).map(k => [Q.nuevoE(k), k]).filter(x => x[0] > 0); if (!l.length) return; let r = R() * l.reduce((a, x) => a + x[0], 0); const k = (l.find(x => (r -= x[0]) <= 0) || l[0])[1]; g.n[c]++; g.u = S.dia; S.proxEv = Math.max(S.proxEv || 0, S.dia + ent(11, 22)); Q.evento(k, { s: s.id, z: z(S) });
}
raiz.QGU = { REG, FA, BUR, fase, en, cx, pesa, fin, previa, avisos, dia, ataque, H: { D, BU, TA, DF, AT, COM, MENOS, GAR, REP } };
if (typeof module !== "undefined") module.exports = raiz.QGU;
})(typeof window !== "undefined" ? window : globalThis);
