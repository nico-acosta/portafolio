/* Crédito hipotecario con sistema francés (cuota constante). Sin DOM. */
(function (raiz) {
  "use strict";
  /* Tasa anual nominal en % -> tasa mensual efectiva (convención bancaria chilena: anual/12). */
  function tasaMes(anualPct) { return anualPct / 100 / 12; }
  function cuota(monto, anualPct, meses) {
    var i = tasaMes(anualPct);
    if (meses <= 0) return 0;
    if (i === 0) return monto / meses;
    return monto * i / (1 - Math.pow(1 + i, -meses));
  }
  /* Tabla de amortización. extra = pago adicional mensual a capital (opcional). */
  function tabla(monto, anualPct, meses, extra) {
    var i = tasaMes(anualPct), c = cuota(monto, anualPct, meses), saldo = monto, filas = [], intTot = 0;
    extra = extra || 0;
    for (var k = 1; k <= meses && saldo > 1e-9; k++) {
      var inter = saldo * i, amort = c - inter + extra;
      if (amort > saldo) amort = saldo;
      saldo -= amort; intTot += inter;
      filas.push({ n: k, cuota: inter + amort, interes: inter, amort: amort, saldo: Math.max(0, saldo) });
    }
    return { cuota: c, filas: filas, interesTotal: intTot, meses: filas.length };
  }
  /* Tasa interna de retorno mensual de flujos [-prestamoNeto, c, c, ...] por bisección; devuelve CAE anual %. */
  function cae(neto, flujos) {
    var lo = 0, hi = 1, f = function (r) { var v = -neto; for (var k = 0; k < flujos.length; k++) v += flujos[k] / Math.pow(1 + r, k + 1); return v; };
    if (f(0) < 0) return 0;
    for (var it = 0; it < 200; it++) { var mid = (lo + hi) / 2; if (f(mid) > 0) lo = mid; else hi = mid; }
    var r = (lo + hi) / 2; return (Math.pow(1 + r, 12) - 1) * 100;
  }
  /* Dividendo mensual total: cuota + seguros (% mensual del saldo para desgravamen; % anual del valor para incendio, aprox. constante). */
  function plan(p) {
    var monto = p.valor * (1 - p.piePct / 100), t = tabla(monto, p.tasa, p.meses, p.extra || 0), seg = [];
    var segDes = (p.desgrav || 0) / 1000, segInc = (p.incendio || 0) / 100 / 12 * p.valor;
    var flujos = [], totSeg = 0;
    t.filas.forEach(function (f, k) { var s = (k === 0 ? monto : t.filas[k - 1].saldo) * segDes + segInc; f.seguros = s; f.total = f.cuota + s; flujos.push(f.total); totSeg += s; });
    var gastosIni = p.gastos || 0, neto = monto - gastosIni;
    return { monto: monto, cuota: t.cuota, filas: t.filas, interesTotal: t.interesTotal, segurosTotal: totSeg, pagoTotal: flujos.reduce(function (a, b) { return a + b; }, 0) + gastosIni,
      ctc: flujos.reduce(function (a, b) { return a + b; }, 0) + gastosIni, cae: cae(neto, flujos), primera: t.filas.length ? t.filas[0].total : 0, meses: t.meses };
  }
  var API = { tasaMes: tasaMes, cuota: cuota, tabla: tabla, cae: cae, plan: plan };
  if (typeof module !== "undefined" && module.exports) module.exports = API; else raiz.Hipoteca = API;
})(typeof window !== "undefined" ? window : this);
