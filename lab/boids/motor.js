/* Boids (Reynolds, 1986): cohesión, separación y alineación con una cuadrícula espacial. Sin DOM. */
(function (raiz) {
  "use strict";
  var MAX = 2500;

  function Bandada(n, W, H, rnd) {
    this.rnd = rnd || Math.random; this.W = W; this.H = H; this.n = 0;
    this.x = new Float32Array(MAX); this.y = new Float32Array(MAX); this.vx = new Float32Array(MAX); this.vy = new Float32Array(MAX);
    this.cel = new Int32Array(MAX); this.orden = new Int32Array(MAX); this.ini = new Int32Array(1);
    this.p = { coh: 1, sep: 1.4, ali: 1.2, ruido: 0.3, vision: 55, vmax: 180, envuelve: true };
    this.punt = null;   /* { x, y, modo: 1 atrae | -1 repele, r } */
    this.vecinos = 0;
    this.pon(n);
  }
  Bandada.prototype.pon = function (n) {
    n = Math.max(0, Math.min(MAX, n | 0));
    for (var i = this.n; i < n; i++) {
      var a = this.rnd() * 6.2832, v = this.p.vmax * (0.5 + 0.5 * this.rnd());
      this.x[i] = this.rnd() * this.W; this.y[i] = this.rnd() * this.H; this.vx[i] = Math.cos(a) * v; this.vy[i] = Math.sin(a) * v;
    }
    this.n = n;
  };
  Bandada.prototype.reinicia = function () { var n = this.n; this.n = 0; this.pon(n); };
  Bandada.prototype.tamano = function (W, H) {
    for (var i = 0; i < this.n; i++) { this.x[i] = this.x[i] / this.W * W; this.y[i] = this.y[i] / this.H * H; }
    this.W = W; this.H = H;
  };
  Bandada.prototype.paso = function (dt) {
    var n = this.n, W = this.W, H = this.H, p = this.p, x = this.x, y = this.y, vx = this.vx, vy = this.vy, env = p.envuelve;
    if (!n) return;
    var vis = Math.min(p.vision, Math.min(W, H) / 2.5), vis2 = vis * vis, rsep = vis * 0.4, rsep2 = rsep * rsep;
    var gx = Math.max(1, Math.floor(W / vis)), gy = Math.max(1, Math.floor(H / vis)), cw = W / gx, chh = H / gy, i, j;
    var nc = gx * gy; if (this.ini.length < nc + 1) this.ini = new Int32Array(nc + 1);
    var ini = this.ini, cel = this.cel, orden = this.orden; ini.fill(0, 0, nc + 1);
    for (i = 0; i < n; i++) {
      var cx = Math.min(gx - 1, Math.max(0, (x[i] / cw) | 0)), cy = Math.min(gy - 1, Math.max(0, (y[i] / chh) | 0));
      cel[i] = cy * gx + cx; ini[cel[i] + 1]++;
    }
    for (i = 0; i < nc; i++) ini[i + 1] += ini[i];
    var pos = new Int32Array(nc); for (i = 0; i < n; i++) { orden[ini[cel[i]] + pos[cel[i]]++] = i; }
    var hW = W / 2, hH = H / 2, vmax = p.vmax, vmin = vmax * 0.45, amax = vmax * 9, totalVec = 0;
    var kAli = p.ali * 3.0, kCoh = p.coh * 2.0 * vmax / vis, kSep = p.sep * 7.0 * vmax;
    var nvx = new Float32Array(n), nvy = new Float32Array(n);
    for (i = 0; i < n; i++) {
      var c = cel[i], ci = c % gx, cj = (c / gx) | 0, sx = 0, sy = 0, svx = 0, svy = 0, cnt = 0, px = 0, py = 0;
      for (var oy = -1; oy <= 1; oy++) {
        var yy = cj + oy; if (yy < 0 || yy >= gy) { if (!env) continue; yy = (yy + gy) % gy; }
        for (var ox = -1; ox <= 1; ox++) {
          var xx = ci + ox; if (xx < 0 || xx >= gx) { if (!env) continue; xx = (xx + gx) % gx; }
          if (gx < 3 && ox !== 0 && ((ci + ox + gx) % gx === ci)) continue;
          if (gy < 3 && oy !== 0 && ((cj + oy + gy) % gy === cj)) continue;
          var cc = yy * gx + xx;
          for (var k = ini[cc]; k < ini[cc + 1]; k++) {
            j = orden[k]; if (j === i) continue;
            var dx = x[j] - x[i], dy = y[j] - y[i];
            if (env) { if (dx > hW) dx -= W; else if (dx < -hW) dx += W; if (dy > hH) dy -= H; else if (dy < -hH) dy += H; }
            var d2 = dx * dx + dy * dy; if (d2 > vis2 || d2 === 0) continue;
            cnt++; svx += vx[j]; svy += vy[j]; sx += dx; sy += dy;
            if (d2 < rsep2) { var d = Math.sqrt(d2), f = (1 - d / rsep) / d; px -= dx * f; py -= dy * f; }
          }
        }
      }
      var ax = 0, ay = 0; totalVec += cnt;
      if (cnt) {
        ax += kAli * (svx / cnt - vx[i]); ay += kAli * (svy / cnt - vy[i]);
        ax += kCoh * (sx / cnt); ay += kCoh * (sy / cnt);
        ax += kSep * px; ay += kSep * py;
      }
      if (p.ruido) { ax += (this.rnd() - 0.5) * p.ruido * vmax * 40; ay += (this.rnd() - 0.5) * p.ruido * vmax * 40; }
      var q = this.punt;
      if (q) {
        var qx = q.x - x[i], qy = q.y - y[i];
        if (env) { if (qx > hW) qx -= W; else if (qx < -hW) qx += W; if (qy > hH) qy -= H; else if (qy < -hH) qy += H; }
        var qd2 = qx * qx + qy * qy;
        if (qd2 < q.r * q.r && qd2 > 1) { var qd = Math.sqrt(qd2), g = q.modo * 14 * vmax * (1 - qd / q.r) / qd; ax += qx * g; ay += qy * g; }
      }
      var am = Math.sqrt(ax * ax + ay * ay); if (am > amax) { ax *= amax / am; ay *= amax / am; }
      nvx[i] = vx[i] + ax * dt; nvy[i] = vy[i] + ay * dt;
    }
    for (i = 0; i < n; i++) {
      var ux = nvx[i], uy = nvy[i], s = Math.sqrt(ux * ux + uy * uy);
      if (s > vmax) { ux *= vmax / s; uy *= vmax / s; } else if (s < vmin) { if (s < 1e-6) { ux = vmin; uy = 0; } else { ux *= vmin / s; uy *= vmin / s; } }
      vx[i] = ux; vy[i] = uy; x[i] += ux * dt; y[i] += uy * dt;
      if (env) { if (x[i] < 0) x[i] += W; else if (x[i] >= W) x[i] -= W; if (y[i] < 0) y[i] += H; else if (y[i] >= H) y[i] -= H; }
      else {
        if (x[i] < 0) { x[i] = -x[i]; vx[i] = Math.abs(vx[i]); } else if (x[i] > W) { x[i] = 2 * W - x[i]; vx[i] = -Math.abs(vx[i]); }
        if (y[i] < 0) { y[i] = -y[i]; vy[i] = Math.abs(vy[i]); } else if (y[i] > H) { y[i] = 2 * H - y[i]; vy[i] = -Math.abs(vy[i]); }
      }
    }
    this.vecinos = totalVec / n;
  };
  /* Orden global: 0 = cada uno va a su aire, 1 = todos van en la misma dirección */
  Bandada.prototype.orden_global = function () {
    var sx = 0, sy = 0, n = this.n; if (!n) return 0;
    for (var i = 0; i < n; i++) { var s = Math.hypot(this.vx[i], this.vy[i]) || 1; sx += this.vx[i] / s; sy += this.vy[i] / s; }
    return Math.hypot(sx, sy) / n;
  };
  var API = { Bandada: Bandada, MAX: MAX };
  if (typeof module !== "undefined" && module.exports) module.exports = API; else raiz.Boids = API;
})(typeof window !== "undefined" ? window : this);
