/* Quinto Reino: estadísticas de uso con Umami (solo navegador, sin cookies). QCT.
   Manda solo nombres de hechos ("Funda su base", "Juega 30 minutos"): nunca la partida, nombres ni nada escrito por quien juega.
   Cada nombre cuenta como un registro y el plan gratis da 100.000 al mes: no mandar un registro por toque ni datos extra (cada dato suma otro).
   Solo funciona en nicolasacosta.cl. Con ?yo en la dirección, este navegador deja de contarse; con ?yo=no vuelve a contarse.
   Solo mira la partida, nunca la cambia ni usa su azar. Si Umami no carga o está bloqueado, el juego sigue igual. */
(() => {
"use strict";
const ID = "9508c3f2-bea5-427f-9e43-68c3b8f922a4", SITIO = /^(www\.)?nicolasacosta\.cl$/;
const MIN = [1, 3, 5, 10, 20, 30, 45, 60, 90, 120, 180, 240], TOQ = [10, 50, 100, 250, 500, 1000, 2000, 4000];
const lee = k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, pon = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) {} };
const yo = /[?&]yo(=([^&]*))?(&|$)/.exec(location.search); let aviso = "";
if (yo) { const no = yo[2] === "no"; pon("umami.disabled", no ? null : "1"); aviso = no ? "Tus visitas se vuelven a contar" : "Listo: tus visitas no se cuentan en este navegador"; }
const va = SITIO.test(location.hostname) && !/[?&]test/.test(location.search) && !lee("umami.disabled");
let cola = [], seg = 0, toques = 0, ult = 0, S0 = null, F0 = null;
function manda(n) { if (!va) return; if (window.umami && window.umami.track) { try { window.umami.track(n); } catch (e) {} } else if (cola.length < 80) cola.push(n); }
function suelta() { const c = cola; cola = []; c.forEach(manda); }
/* hasta dónde ha llegado la partida que está abierta */
const lleva = S => ({ venta: !!(S.P.st && S.P.st.ventas > 0), base: !!S.P.base, ciudad: !!(S.P.base && S.P.base.et >= 3), reino: S.P.reino != null });
const DICE = { venta: "Hace su primera venta", base: "Funda su base", ciudad: "Su base llega a ciudad", reino: "Funda su reino" };
function entra(que) { manda({ nueva: "Empieza partida nueva", carga: "Carga su partida", mira: "Solo mira el mundo", tuto: "Tutorial: empieza" }[que]); S0 = que === "tuto" || que === "mira" ? null : window.QR.S; F0 = S0 && lleva(S0); }
function mira() {
  const S = window.QR && window.QR.S; if (!S0 || S !== S0) return;
  const f = lleva(S); for (const k in DICE) if (f[k] && !F0[k]) { F0[k] = true; manda(DICE[k]); }
}
/* minutos de verdad: con la página a la vista y algún toque en los últimos dos minutos */
function late() {
  if (document.hidden || Date.now() - ult > 120000) return; mira(); seg += 5;
  const m = seg / 60; if (MIN.includes(m)) manda("Juega " + m + (m === 1 ? " minuto" : " minutos")); else if (m % 5 === 0) manda("Sigue jugando");   /* así Umami sabe cuánto dura la visita */
}
if (va) {
  const s = document.createElement("script"); s.async = true; s.src = "https://cloud.umami.is/script.js"; s.dataset.websiteId = ID; s.onload = suelta; document.head.append(s);
  addEventListener("pointerdown", () => { ult = Date.now(); if (TOQ.includes(++toques)) manda("Hace " + toques + " toques"); }, true); addEventListener("keydown", () => { ult = Date.now(); }, true);
  const hoy = new Date().toDateString(), antes = lee("quinto-dia"); if (antes && antes !== hoy) manda("Vuelve otro día"); pon("quinto-dia", hoy);
  setInterval(late, 5000);
}
window.QCT = { entra, manda, aviso, va, paso: n => manda("Tutorial: paso " + String(n).padStart(2, "0")) };
})();
