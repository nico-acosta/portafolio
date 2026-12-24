/* Quinto Reino: los pueblos cambian de a poco por lo que viven. s.cam guarda cinco medidas de 0 a 100 que suben y bajan cada mes:
   g guerra, p prosperidad, f fe, s saber, m pena. Cuando una llega muy alto deja una marca en s.mar, y esa marca se queda para siempre. */
(function (raiz) {
"use strict";
const Q = raiz.QR || require("./motor.js"), V = raiz.QV || require("./vida.js"), C = raiz.QCI || require("./ciencia.js");
const lim = (v, a, b) => v < a ? a : v > b ? b : v, R = Q.rnd, K = s => Q.S.reinos[s.k];
const T = {
  g: { n: "Endurecido por la guerra", b: "Guerra", t: "Más guardia, menos sonrisas.", c: "En @ ya nadie recuerda cómo era vivir sin guardias.", m: "columna", mn: "una columna con los nombres de los caídos" },
  p: { n: "Próspero", b: "Prosperidad", t: "Circula más oro y las casas mejoran.", c: "En @ pintan las casas. Hacía años que nadie gastaba en eso.", m: "fuente", mn: "una fuente que hicieron en los años buenos" },
  f: { n: "Muy creyente", b: "Fe", t: "Llegan peregrinos y dejan oro.", c: "A @ empieza a llegar gente que viene solo a rezar.", m: "santuario", mn: "un santuario junto al camino" },
  s: { n: "Pueblo de saber", b: "Saber", t: "Aquí se descubre más rápido.", c: "En @ hasta los que venden pescado discuten de vidrios y ruedas.", m: "biblioteca", mn: "una biblioteca" },
  m: { n: "De luto", b: "Pena", t: "Nacen menos personas. La tierra descansa.", c: "En @ se habla más bajo que antes.", m: "memorial", mn: "un jardín para los que murieron" }
};
/* cuánto oro tiene la gente en un pueblo común */
function riq() { const v = Q.S.pueblos.filter(s => !s.ruina && s.pop > 1); return Math.max(.1, v.reduce((a, s) => a + s.oro / s.pop, 0) / Math.max(1, v.length)); }
const cam = s => s.cam || { g: 0, p: 20, f: 0, s: 0, m: 0 };   /* mirar no crea nada: así deshacer sigue funcionando */
/* lo que más marca al pueblo hoy, o nada si ninguna medida es alta */
const dom = s => { if (!s.cam) return ""; let k = ""; for (const x in T) if (s.cam[x] > 48 && (!k || s.cam[x] > s.cam[k])) k = x; return k; };
/* por qué sube o baja cada medida este mes: la simulación y la pantalla usan la misma lista */
function motivos(s) {
  const S = Q.S, l = [], k = K(s), pon = (x, n, t) => l.push({ x, n, t }), si = S.ejercitos.some(e => e.sitio && e.d === s.id), gu = Q.enGuerra(k), f = raiz.QC && raiz.QC.fe(s), fu = f ? s.fe[f.id] : 0, ya = s.pm || s.pop, cae = (ya - s.pop) / Math.max(1, ya);
  if (si) pon("g", 20, "está sitiado"); else if (gu) pon("g", 5, "su reino está en guerra"); else pon("g", -.7, "hay paz");
  if (s.peste) pon("p", -5, "hay peste"); else if (s.hambre > .1) pon("p", -4, "falta comida"); else if (si) pon("p", -6, "está sitiado"); else { const o = s.oro / Math.max(1, s.pop) / riq(); if (o > 1.08) pon("p", 2.2, "hay más oro que en otros pueblos"); else if (o < .94) pon("p", -1.6, "hay menos oro que en otros pueblos"); else pon("p", cam(s).p > 40 ? -.9 : .3, "vive como los demás"); }
  const of = Math.max(0, Math.min(100, (fu - .5) * 170 + (s.templo ? 12 : -25))); pon("f", lim((of - cam(s).f) * .07, -3, 3), fu > .75 ? "casi todos creen en " + f.n : fu > .5 ? "muchos creen en " + f.n : "nadie cree lo mismo");
  const o = Math.min(100, (s.inv || []).reduce((a, i) => a + 2 + C.nv(i) * 4.5, 0)); pon("s", lim((o - cam(s).s) * .05, -3, 3), "conoce " + (s.inv || []).length + " inventos");
  if (cae > .05) pon("m", Math.min(26, cae * 200), "murió o se fue mucha gente"); else if (s.peste) pon("m", 5, "hay peste"); else if (s.hambre > .2) pon("m", 3, "pasan hambre"); else pon("m", -1.5, "el tiempo pasa"); return l;
}
function mensual(s) {
  const S = Q.S, c = s.cam = cam(s), a = Object.assign({}, c); for (const m of motivos(s)) c[m.x] = lim(c[m.x] + m.n, 0, 100); s.pm = s.pop; s.mar = s.mar || [];
  for (const x in T) { if (a[x] <= 55 && c[x] > 55 && S.dia - ((s.cav || {})[x] || -9999) > 900) { (s.cav = s.cav || {})[x] = S.dia; Q.cron(T[x].c.replace("@", s.n), "pueblo"); } if (c[x] > 74 && !s.mar.some(m => m.k === x)) { s.mar.push({ k: x, d: S.dia, a: Q.anio() }); S.sucio = true; Q.cron("En " + s.n + " levantan " + T[x].mn + ".", "pueblo"); } }
}
function dia() {
  const S = Q.S; for (const s of S.pueblos) { if (s.ruina) continue; if ((S.dia + s.id * 7) % 30 === 0) mensual(s); const d = dom(s); if (!d) continue; if (d === "g") { s.gar += s.pop * .0004; s.ira = Math.min(100, s.ira + .01); } else if (d === "p") s.oro += s.pop * .012; else if (d === "f") s.oro += s.pop * .008; else if (d === "m") { if (!s.peste && s.pop > 60) s.pop -= s.pop * .00012; if (S.dia % 20 === 0) V.abonaRonda(s, 4, 1, .4); } }
}
const marca = (s, m) => (s.mar || []).some(x => T[x.k].m === m);
const API = { T, cam, dom, motivos, mensual, dia, marca }; raiz.QMU = API; if (typeof module !== "undefined") module.exports = API;
})(typeof window !== "undefined" ? window : globalThis);
