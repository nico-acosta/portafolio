"""Efectos y ambientes de Quinto Reino, modelados sin muestras grabadas.
Uso: python3 sonidos.py carpeta_salida      (antes: compilar cuerda.c, ver componer.py)
Deja efectos.mp3 (todos los efectos seguidos), mapa.js (dónde empieza y cuánto dura cada uno) y un amb_*.mp3 por ambiente.
Los ambientes son periódicos de largo L: se graban con margen a ambos lados, y el juego repite un tramo de largo L exacto, así no se nota la unión."""
import sys, os, subprocess, json, numpy as np
from scipy.signal import fftconvolve, lfilter
import instrumentos as I
from instrumentos import SR, filtro, suaviza, ruido, _t
I.rng = R = np.random.default_rng(1428)
U = R.uniform
IR = I.sala(1.1, 3600)[0]; IRG = I.sala(2.6, 3000, .03, 5)[0]
def sala(y, k=.18, ir=None, cola=.8): ir = IR if ir is None else ir; z = np.concatenate([y, np.zeros(int(cola * SR))]); return z + k * fftconvolve(z, ir)[: len(z)]
def junta(d, *l):
    y = np.zeros(int(d * SR))
    for t, x, g in l:
        i = int(t * SR); m = min(len(x), len(y) - i)
        if m <= 0: continue
        x = x[:m] * g
        if m > 900: x[-900:] *= np.linspace(1, 0, 900)   # nada se corta de golpe
        y[i:i + m] += x
    return y
def modos(d, l, ataque=.0005): t = _t(d); return suaviza(sum(a * np.sin(2 * np.pi * f * t + U(0, 6)) * np.exp(-t * k) for f, a, k in l), ataque, .02)
def norma(y, p=1.0): return y / (np.abs(y).max() + 1e-9) * p

# ---------- materiales ----------
def madera(f=420, d=.22, seco=1.0):
    y = modos(d, [(f * U(.98, 1.02), 1, 34 * seco), (f * 2.57, .5, 55 * seco), (f * 4.1, .25, 85 * seco), (f * .52, .5, 40 * seco)]); k = filtro(ruido(d), "bandpass", [300, 3600]) * np.exp(-_t(d) * 210) * .5; return y + k
def moneda(f=None, d=.5):
    f = f or U(3100, 4300); return modos(d, [(f, 1, 13), (f * 1.006, .6, 15), (f * 1.68, .7, 17), (f * 2.27, .45, 24), (f * 2.9, .25, 34)]) + filtro(ruido(d), "highpass", 5000) * np.exp(-_t(d) * 400) * .25
def metal(d=1.0, f=1.0, k=1.0): return modos(d, [(x * f * U(.985, 1.015), a, c * k) for x, a, c in ((612, .3, 5), (1130, .55, 5.5), (1147, .4, 5.2), (1890, .7, 7), (2730, .6, 8), (2755, .4, 9), (3920, .45, 11), (5230, .3, 15), (6900, .2, 20))]) + filtro(ruido(d), "bandpass", [2000, 9000]) * np.exp(-_t(d) * 90) * .8
def tierra(d=.35, f=(260, 1500)):
    t = _t(d); g = np.interp(t, np.linspace(0, d, 26), np.abs(R.normal(0, 1, 26))); return suaviza(filtro(ruido(d), "bandpass", f) * g * np.sin(np.pi * np.minimum(1, t / d)) ** .6, .01, .05)
def hojas(d=.7, dens=60):
    y = np.zeros(int(d * SR))
    for _ in range(int(dens * d)):
        n = int(U(.008, .035) * SR); i = R.integers(0, max(1, len(y) - n)); y[i:i + n] += R.standard_normal(n) * np.hanning(n) * U(.2, 1)
    return suaviza(filtro(y, "bandpass", [1500, 7500]), .05, .15)
def casco(f=1.0): d = .13; return madera(255 * f * U(.94, 1.06), d, 1.3) * .8 + filtro(ruido(d), "bandpass", [180, 1100]) * np.exp(-_t(d) * 60) * .5
def crujido(d=.35, f0=95, f1=140):
    t = _t(d); f = np.interp(t, [0, d * .5, d], [f0, f1, f0 * .85]) * (1 + .05 * np.interp(t, np.linspace(0, d, 12), R.normal(0, 1, 12))); ph = np.cumsum(f) / SR; p = np.diff(np.floor(ph), prepend=0) * U(.5, 1, len(t))
    y = sum(g * filtro(p, "bandpass", [q * .93, q * 1.07]) for q, g in ((620, 1), (1150, .8), (2150, .5))); return suaviza(norma(y) * np.sin(np.pi * t / d) ** .7, .01, .04)

# ---------- voces: pulso glotal y resonancias que se mueven ----------
def voz(d, f0, forma, env, soplo=.08, aspera=0.0, brillo=1.0):
    """f0: [(t, hz)], forma: [(t, f1, f2, f3)], env: [(t, nivel)] con t de 0 a 1"""
    t = _t(d); u = t / d; f = np.interp(u, *zip(*f0)) * (1 + .012 * np.interp(t, np.arange(0, d + .06, .05), R.normal(0, 1, len(np.arange(0, d + .06, .05)))))
    if aspera: f = f * (1 + aspera * .25 * np.interp(t, np.arange(0, d + .01, .006), R.normal(0, 1, len(np.arange(0, d + .01, .006)))))
    ph = np.cumsum(f) / SR; fr = ph % 1; src = np.where(fr < .55, np.sin(np.pi * fr / .55) ** 2, 0) ; src = np.diff(src, prepend=0) * SR / f / 6; src = src + ruido(d) * soplo * (.4 + src.clip(0))
    paso = int(.012 * SR); y = np.zeros(len(t) + paso * 2); fm = np.array([[x[0]] + list(x[1:]) for x in forma])
    for i in range(0, len(t), paso):   # tramos que se solapan
        a, b = i, min(len(t), i + paso * 2); w = np.hanning(paso * 2)[: b - a]; p0 = max(0, a - 600); s = src[p0:b]; q = np.interp(u[a], fm[:, 0], np.arange(len(fm))); z = 0
        for j, (an, g) in enumerate(((90, 1), (130, .7 * brillo), (190, .4 * brillo))):
            fo = np.interp(u[a], fm[:, 0], fm[:, j + 1]); r = np.exp(-np.pi * an / SR); th = 2 * np.pi * fo / SR; z = z + g * lfilter([(1 - r * r) * np.sin(th)], [1, -2 * r * np.cos(th), r * r], s)
        y[a:b] += z[a - p0:] * w
    y = y[: len(t)] * np.interp(u, *zip(*env)); return suaviza(y, .004, .02)
def ladrido(f=1.0, d=.2): return norma(voz(d, [(0, 330 * f), (.25, 560 * f), (1, 250 * f)], [(0, 500, 1100, 2500), (.3, 950, 1600, 2900), (1, 450, 1000, 2500)], [(0, 0), (.08, 1), (.45, .7), (1, 0)], .35, .8, 1.5))
def aullido(f=1.0, d=2.6):
    y = voz(d, [(0, 270 * f), (.18, 470 * f), (.35, 520 * f), (.7, 500 * f), (1, 300 * f)], [(0, 380, 850, 2300), (.3, 560, 1000, 2500), (1, 400, 800, 2300)], [(0, 0), (.15, .7), (.4, 1), (.75, .75), (1, 0)], .05, .06, .6); return norma(filtro(y, "lowpass", 2600))
def balido(f=1.0, d=.75):
    y = voz(d, [(0, 330 * f), (.3, 360 * f), (1, 290 * f)], [(0, 500, 1500, 2500), (.3, 750, 1750, 2700), (1, 650, 1600, 2600)], [(0, 0), (.1, 1), (.7, .8), (1, 0)], .1, .25, 1.3); return norma(y * (.62 + .38 * np.sin(2 * np.pi * 9.5 * _t(d))))
def graznido(f=1.0, d=.34): t = _t(d); y = voz(d, [(0, 430 * f), (.3, 470 * f), (1, 360 * f)], [(0, 900, 1500, 2700), (.4, 1200, 1900, 3100), (1, 900, 1500, 2700)], [(0, 0), (.1, 1), (.75, .8), (1, 0)], .5, 1.2, 1.8); return norma(y * (.6 + .4 * np.sign(np.sin(2 * np.pi * 74 * t))))
def grunido(d=1.1, f=68): t = _t(d); y = voz(d, [(0, f), (.4, f * 1.25), (1, f * .85)], [(0, 280, 700, 1900), (.5, 430, 900, 2100), (1, 260, 650, 1900)], [(0, 0), (.2, .8), (.5, 1), (1, 0)], .4, 1.6, 1.2); return norma(np.tanh(norma(y) * 2.2) * (.75 + .25 * np.sin(2 * np.pi * 23 * t)))
def relincho(d=1.35): t = _t(d); y = voz(d, [(0, 700), (.15, 1150), (.4, 1000), (1, 420)], [(0, 900, 1900, 3000), (.4, 1100, 2100, 3200), (1, 700, 1500, 2800)], [(0, 0), (.08, 1), (.5, .8), (1, 0)], .2, .35, 1.3); return norma(y * (.55 + .45 * np.sin(2 * np.pi * (11 + 3 * t) * t)))
def maullido(d=.75): return norma(voz(d, [(0, 480), (.35, 690), (1, 430)], [(0, 380, 2300, 3100), (.4, 850, 1700, 2900), (1, 450, 1000, 2700)], [(0, 0), (.15, .8), (.5, 1), (1, 0)], .05, .05, 1.1))
def trino(d=.5, base=3300, n=4):
    y = np.zeros(int(d * SR)); a = 0
    for k in range(n):
        L = U(.045, .1); t = _t(L); f = base * U(.85, 1.2) * np.exp(np.interp(t, [0, L * .5, L], np.cumsum(R.normal(0, .13, 3)))); s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.hanning(len(t)) ** .7; i = int(a * SR); m = len(s)
        if i + m > len(y): break
        y[i:i + m] += s * U(.5, 1); a += L + U(.015, .06)
    return y
VOCAL = [(730, 1250, 2500), (520, 1750, 2550), (320, 2200, 2900), (480, 900, 2450), (340, 750, 2300)]
def silaba(f, d): a, b = VOCAL[R.integers(5)], VOCAL[R.integers(5)]; return voz(d, [(0, f * U(.95, 1.1)), (1, f * U(.85, 1.05))], [(0, *a), (1, *b)], [(0, 0), (.2, 1), (.7, .8), (1, 0)], .08, .1, .9)
def grito(f, d=.8): return voz(d, [(0, f * .85), (.25, f * 1.15), (1, f * .9)], [(0, 450, 1500, 2500), (.3, 700, 1350, 2600), (1, 600, 1300, 2500)], [(0, 0), (.15, 1), (.6, .8), (1, 0)], .15, .25, 1.1)
def palma(): d = .06; f = U(900, 1700); return filtro(ruido(d), "bandpass", [f * .7, f * 1.9]) * np.exp(-_t(d) * U(80, 130))
def cuerno(m, d, v=1.0):
    t = _t(d); f = I.hz(m) * (1 - .05 * np.exp(-t * 22)) * (1 + .004 * np.sin(2 * np.pi * 5 * t) * np.clip((t - .4) / .5, 0, 1)); ph = 2 * np.pi * np.cumsum(f) / SR; e = np.minimum(1, t / .07) * np.clip((d - t) / .18, 0, 1)
    y = sum(np.sin(k * ph) * np.exp(-(k - 1) * (.62 - .3 * v * e)) for k in range(1, 15)); return suaviza(np.tanh(y * .8) * e + filtro(ruido(d), "bandpass", [400, 2500]) * .03 * e, .01, .05)
def burbuja(): d = U(.02, .07); t = _t(d); f = U(420, 1500); return np.sin(2 * np.pi * np.cumsum(f * (1 + t / d * U(.2, .7))) / SR) * np.exp(-t * 3.5 / d) * np.minimum(1, t / .002)
def chasquidos(d, dens, f=(900, 6500)):
    y = np.zeros(int(d * SR) + 4000)
    for _ in range(int(d * dens)):
        n = int(U(.001, .009) * SR) + 8; i = R.integers(0, int(d * SR)); y[i:i + n] += R.standard_normal(n) * np.exp(-np.arange(n) / n * 4) * R.pareto(2.2) * .3
    return filtro(np.clip(y[: int(d * SR)], -2.5, 2.5), "bandpass", f)

# ---------- la lista de efectos: nombre -> (sonido, nivel) ----------
def frase(l, d): return junta(d, *l)
def efectos():
    E = {}
    def e(n, y, g=1.0): E[n] = (y, g)
    # interfaz: madera, cuero, papel, monedas
    e("toca", madera(620, .09, 1.6), .3); e("toca2", madera(560, .09, 1.6), .3); e("no", junta(.3, (0, madera(190, .16), 1), (.1, madera(165, .18), .8)), .5)
    e("compra", junta(.75, *[(t, moneda(), g) for t, g in ((0, .7), (.07, .9), (.17, .6))], (.2, madera(300, .2), .45)), .5)
    e("vende", junta(1.0, *[(i * .045 + U(0, .02), moneda(), U(.4, .9)) for i in range(9)], (.42, tierra(.2, (300, 2200)), .5)), .55)
    e("bolsa", junta(1.4, *[(abs(R.normal(.3, .2)), moneda(d=.45), U(.3, .8)) for i in range(20)], (0, tierra(.3, (250, 1800)), .8)), .6)
    e("papel", junta(.6, (0, suaviza(filtro(ruido(.22), "bandpass", [1800, 9000]) * np.hanning(int(.22 * SR)), .01, .05), 1), (.2, suaviza(filtro(ruido(.3), "bandpass", [1200, 7000]) * np.hanning(int(.3 * SR)) ** 2, .01, .05), .7)), .28)
    # caminos
    e("parte", junta(2.0, (0, crujido(.45), .5), *[(.25 + i * .21 + (.07 if i % 2 else 0), casco(), .8 if i % 2 == 0 else .6) for i in range(7)], (.9, crujido(.5, 80, 120), .35)), .6)
    e("llega", sala(junta(1.6, (0, I.campana(79, 1.5), .8), (.28, I.campana(74, 1.3), .9), (0, madera(240, .2), .3)), .25), .55)
    e("cascos", junta(1.3, *[(i * .15 + (.045 if i % 2 else 0), casco(1.1), .8) for i in range(8)]), .5)
    e("puerta", sala(junta(1.3, (0, crujido(.7, 70, 150), .8), (.8, madera(130, .4, .7), 1)), .3), .6)
    e("tranca", sala(junta(.9, (0, madera(150, .3), 1), (.22, madera(150, .3), .9), (.44, madera(140, .3), 1)), .3), .6)
    e("agua", junta(1.0, (0, suaviza(filtro(ruido(.8), "bandpass", [350, 3200]) * np.exp(-_t(.8) * 5), .01, .1), .8), *[(U(.05, .8), burbuja(), U(.2, .6)) for _ in range(26)]), .5)
    e("tierra", junta(1.3, (0, tierra(.35), 1), (.4, tierra(.3), .8), (.85, tierra(.35, (180, 900)), .9)), .6)
    e("piedra", junta(.9, (0, tierra(.4, (500, 3500)), .5), (.38, madera(105, .3, .8), 1), (.38, filtro(ruido(.2), "bandpass", [700, 3000]) * np.exp(-_t(.2) * 60), .6)), .7)
    e("martillo", sala(junta(1.3, *[(i * .33, madera(350, .16) * .8 + junta(.16, (0, metal(.16, 1.5, 4), .3)), 1 - i * .12) for i in range(3)]), .15), .55)
    e("yunque", sala(junta(1.6, *[(t, metal(.9, 1.35, 1.1), g) for t, g in ((0, .8), (.38, .5), (.76, .75))]), .15), .38)
    e("hacha", sala(junta(1.3, (0, madera(210, .25), 1), (0, chasquidos(.1, 200), .4), (.6, madera(200, .25), .95), (.6, chasquidos(.1, 200), .4)), .2), .6)
    e("derrumbe", sala(junta(2.2, *[(U(0, 1.1) ** 1.3, madera(U(80, 230), .3, .7), U(.3, 1)) for _ in range(22)], (0, suaviza(filtro(ruido(1.9), "lowpass", 700) * np.exp(-_t(1.9) * 2), .05, .3), 1.3)), .2), .75)
    e("hojas", hojas(.8, 90), .4)
    # campanas, música y fiesta
    e("campana", sala(I.campana(62, 3.4), .3, IRG, 1), .6); e("duelo", sala(junta(4.6, (0, I.campana(53, 3.4), 1), (2.1, I.campana(53, 2.5), .75)), .35, IRG, .8), .6)
    e("boda", sala(junta(2.9, *[(i * .2, I.campana(m, 1.5), .7) for i, m in enumerate((79, 76, 74, 72, 79, 74, 76, 72, 79))]), .25, IRG, .8), .5)
    e("fiesta", sala(junta(2.9, *[(t * .16, x(.8), g) for t, x, g in ((0, I.pandero_dum, 1), (2, I.pandero_tak, .7), (3, I.pandero_ka, .5), (4, I.pandero_dum, .8), (6, I.pandero_tak, .8), (8, I.pandero_dum, 1), (10, I.pandero_tak, .7), (11, I.pandero_tak, .6), (12, I.pandero_dum, 1))], *[(t * .16, I.flauta(m, L * .16, .8), .55) for t, m, L in ((0, 74, 2), (2, 77, 1), (3, 76, 1), (4, 74, 2), (6, 72, 2), (8, 74, 1), (9, 76, 1), (10, 77, 2), (12, 74, 3))]), .22), .6)
    e("laud", sala(junta(2.4, *[(i * .17, I.laud(m, .5, .8), .8) for i, m in enumerate((50, 57, 62, 65, 69))]), .25), .5)
    e("evento", sala(junta(1.5, (0, I.laud(57, .3, .7), .7), (.13, I.laud(62, .6, .75), .8), (0, madera(300, .15), .2)), .25), .5)
    e("duda", sala(junta(1.6, (0, I.laud(62, .3, .6), .7), (.2, I.laud(65, .3, .6), .6), (.42, I.laud(64, .7, .6), .75)), .25), .5)
    e("amor", sala(junta(2.6, *[(i * .15, I.arpa(m, .5, .7), .7) for i, m in enumerate((62, 66, 69, 74))], (.6, I.flauta(78, .35, .6), .3), (.95, I.flauta(76, .3, .6), .3), (1.25, I.flauta(74, .8, .6), .32)), .3), .5)
    e("triste", sala(junta(3.0, (0, I.frotada(65, .7), .8), (.68, I.frotada(64, .6), .8), (1.28, I.frotada(62, 1.3), .85)), .35), .45)
    e("sombra", sala(junta(2.4, (0, I.frotada(38, 2.0, 1, 16), .9), (.25, I.frotada(39, 1.6, 1, 14), .5), (0, suaviza(filtro(ruido(2.2), "bandpass", [200, 900]) * np.hanning(int(2.2 * SR)), .1, .3), .12)), .35, IRG), .5)
    e("misterio", sala(junta(2.6, *[(i * .23, I.arpa(m, .8, .6), .6) for i, m in enumerate((69, 75, 74, 81))], (0, I.frotada(50, 1.9, 1, 12), .35)), .4, IRG), .5)
    e("gloria", sala(junta(3.2, *[(t, cuerno(m, L), .5) for t, m, L in ((0, 62, .28), (.3, 62, .14), (.45, 69, .5), (1.0, 67, .22), (1.24, 69, 1.3))], *[(t, cuerno(m, L), .34) for t, m, L in ((.45, 62, .5), (1.24, 66, 1.3), (1.24, 57, 1.3))], *[(t, I.bombo(1), .8) for t in (0, .45, 1.24)], *[(1.24 + i * .07, I.pandero_tak(.6), .2 + .02 * i) for i in range(8)]), .3, IRG), .6)
    e("guerra", sala(junta(2.6, (0, cuerno(45, .9), .8), (.95, cuerno(52, 1.4), .9), (0, I.bombo(1), .6), (.95, I.bombo(1), .6)), .35, IRG), .6)
    e("tambor", sala(junta(2.2, *[(t, I.bombo(1), g) for t, g in ((0, 1), (.42, .6), (.63, .7), (.84, 1))]), .2), .65)
    cor = [(U(0, .3), norma(grito(U(130, 300), U(.6, 1.1))), U(.4, .9)) for _ in range(16)]
    e("vitores", sala(junta(1.9, *cor, *[(U(.2, 1.7), palma(), U(.3, .8)) for _ in range(90)]), .25), .5)
    e("aplauso", sala(junta(2.0, *[(min(1.9, abs(R.normal(.7, .45))), palma(), U(.3, 1)) for _ in range(190)]), .2), .42)
    e("brindis", sala(junta(1.2, *[(t, modos(.5, [(x * U(.97, 1.03), a, k) for x, a, k in ((1480, 1, 14), (2650, .6, 18), (4200, .35, 26))]) + junta(.5, (0, madera(500, .1), .3)), g) for t, g in ((0, .8), (.09, .7), (.3, .5))]), .15), .4)
    # conflicto y clima
    e("espada", sala(junta(1.2, (0, suaviza(filtro(ruido(.3), "bandpass", [2500, 9000]) * np.linspace(0, 1, int(.3 * SR)) ** 2, .05, .02), .3), (.27, metal(.9), .8)), .15), .45)
    e("batalla", sala(junta(2.0, *[(t, metal(.7, U(.8, 1.3), 1.4), g) for t, g in ((0, .8), (.24, .6), (.41, .8), (.78, .7), (1.02, .9))], *[(U(.1, 1.2), norma(grito(U(110, 190), .5)), .35) for _ in range(5)], (.15, I.bombo(1), .5), (.9, I.bombo(1), .5)), .22), .5)
    e("fuego", junta(2.2, (0, suaviza(filtro(ruido(2.2), "bandpass", [90, 900]) * np.hanning(int(2.2 * SR)) ** .5, .1, .4), .5), (0, chasquidos(2.1, 45), 1)), .55)
    t = _t(3.6); r = filtro(ruido(3.6), "lowpass", 170) * 5 * (np.exp(-t * 1.3) + .5 * np.exp(-((t - .9) / .35) ** 2) + .3 * np.exp(-((t - 1.8) / .4) ** 2)) + filtro(ruido(3.6), "bandpass", [300, 4000]) * np.exp(-t * 16) * 1.4 + filtro(ruido(3.6), "bandpass", [160, 600]) * np.exp(-t * 2.2) * .9
    e("rayo", suaviza(r, .002, .8), .8); e("peste", sala(junta(2.8, (0, I.campana(50, 2.6), .8), (.5, I.frotada(41, 1.6, 1, 10), .5)), .35, IRG), .5)
    # animales
    e("perro", sala(junta(.75, (0, ladrido(), 1), (.33, ladrido(1.05, .18), .85)), .12, cola=.4), .55); e("cachorro", sala(junta(.8, *[(i * .23, ladrido(1.7, .12), .8 - i * .1) for i in range(3)]), .12, cola=.3), .45)
    e("lobo", sala(junta(3.4, (0, aullido(), 1), (.9, aullido(1.18, 2.3), .45)), .55, IRG, 1), .5); e("zorro", sala(junta(.8, (0, ladrido(2.0, .16), .9), (.35, ladrido(2.15, .15), .7)), .2, cola=.4), .4)
    e("oveja", sala(balido(), .1, cola=.3), .45); e("oveja2", sala(junta(1.3, (0, balido(1.12, .6), .6), (.55, balido(.88, .7), .9)), .1, cola=.3), .42)
    e("cuervo", sala(junta(1.2, (0, graznido(), 1), (.45, graznido(.96), .9)), .2, cola=.5), .4); e("oso", sala(grunido(), .2, cola=.5), .65); e("jabali", sala(junta(.9, *[(i * .24, grunido(.2, 95 + i * 6), .9) for i in range(3)]), .1, cola=.3), .5)
    resop = lambda: suaviza(filtro(ruido(.5), "bandpass", [200, 1900]) * (.55 + .45 * np.sin(2 * np.pi * 24 * _t(.5))) * np.hanning(int(.5 * SR)) ** .6, .02, .1)
    e("caballo", sala(junta(1.9, (0, relincho(), .8), (1.35, resop(), .5)), .2, cola=.4), .45); e("gato", sala(maullido(), .12, cola=.3), .4)
    e("castor", junta(1.4, *[(i * .1, madera(U(700, 1000), .06, 2), .5) for i in range(7)], (.75, norma(junta(.6, (0, filtro(ruido(.5), "bandpass", [300, 2500]) * np.exp(-_t(.5) * 9), 1))), .7)), .45)
    e("pajaro", sala(junta(1.4, (0, trino(.5, 3200, 5), .8), (.7, trino(.5, 3600, 4), .6)), .25, cola=.4), .32); e("buho", sala(junta(1.7, *[(t, filtro(np.sin(2 * np.pi * np.cumsum(np.interp(_t(L), [0, L / 2, L], [330, 365, 325])) / SR) * np.hanning(int(L * SR)) ** .6, "lowpass", 900), g) for t, L, g in ((0, .3, .8), (.55, .18, .5), (.8, .6, .9))]), .12, IRG, .6), .4)
    return E

# ---------- ambientes: todo se suma en círculo, así el final empalma con el comienzo ----------
L = 18.0; N = int(L * SR)
def anillo(*l):
    y = np.zeros(N)
    for t, x, g in l: i = (int(t * SR) + np.arange(len(x))) % N; np.add.at(y, i, x * g)
    return y
def color(baja, alta, pend=0.0):
    """ruido periódico: se arma en frecuencia, con una caída suave fuera de la banda"""
    f = np.fft.rfftfreq(N, 1 / SR); f[0] = 1; h = 1 / np.sqrt(1 + (baja / f) ** 6) / np.sqrt(1 + (f / alta) ** 4) * f ** pend; h[0] = 0; y = np.fft.irfft(h * np.exp(1j * R.uniform(0, 2 * np.pi, len(f))), N); return y / y.std()
def lento(ciclos, piso=.3):
    """envolvente periódica que respira"""
    t = np.arange(N) / N * 2 * np.pi; y = sum(np.sin(k * t + U(0, 6)) / k ** .3 for k in ciclos); y = (y - y.min()) / (y.max() - y.min()); return piso + (1 - piso) * y
def poisson(dens, f): return [f(U(0, L)) for _ in range(int(dens * L))]
def ambientes():
    A = {}
    aves = lambda dens, lo=2500, hi=4400: poisson(dens, lambda t: (t, sala(trino(U(.25, .7), U(lo, hi), R.integers(2, 7)), .5, IRG, .5), U(.08, .45) ** 1.3))
    A["bosque"] = color(700, 5200, -.4) * .035 * lento((1, 2, 3, 5), .3) + anillo(*aves(1.1)) * .5 + anillo(*poisson(.12, lambda t: (t, E["cuervo"][0], .05)))
    A["campo"] = color(300, 2600, -.5) * .035 * lento((1, 2, 3), .35) + anillo(*aves(.45, 3000, 5000)) * .35 + color(3800, 5600) * .004 * lento((2, 3, 7), .1)
    A["rio"] = color(350, 2600, -.3) * .06 * lento((3, 5, 7, 11), .75) + anillo(*poisson(38, lambda t: (t, burbuja(), U(.02, .12))))
    ola = sum(np.roll(np.interp(np.arange(N) / SR, [0, 1.6, 2.6, 6.5, L], [0, .5, 1, 0, 0]), int(k * N / 3 + U(-.6, .6) * SR)) for k in range(3)); A["olas"] = color(120, 1500, -.5) * .12 * (.12 + ola) + color(1500, 6000) * .025 * ola ** 2
    v = lento((1, 2, 3, 4), .25); A["viento"] = color(90, 420, -.4) * .1 * v + color(420, 900, -.2) * .045 * v ** 2 * lento((3, 5, 8), .1) + color(900, 1500) * .01 * v ** 3
    b = []
    for _ in range(17):   # murmullo: gente que habla sin que se entienda
        f = U(95, 150) if R.random() < .55 else U(170, 250); t = U(0, 2); g = U(.25, 1) ** 1.4
        while t < L:
            for _ in range(R.integers(3, 11)): d = U(.09, .2); b.append((t, silaba(f * U(.92, 1.12), d), g)); t += d * U(.85, 1.1)
            t += U(.4, 2.6)
    m = norma(filtro(anillo(*b), "lowpass", 2100)); m[: 2000] *= 1
    A["pueblo"] = m * .3 + color(200, 900, -.4) * .008 + anillo(*[(U(0, L), sala(junta(1.6, *[(i * .42, metal(.5, 1.4, 1.8), 1) for i in range(4)]), .4), .025) for _ in range(2)], *[(U(0, L), sala(junta(1.2, *[(i * .3, madera(340, .15), 1) for i in range(4)]), .4), .06) for _ in range(3)], *poisson(1.6, lambda t: (t, madera(U(150, 380), .12), U(.01, .05))), *[(U(0, L), E["perro"][0], .035), (U(0, L), E["oveja"][0], .03), (U(0, L), E["cascos"][0], .06)])
    A["lluvia"] = color(900, 7000, -.15) * .055 * lento((1, 2, 5), .8) + color(150, 700, -.3) * .02 + anillo(*poisson(60, lambda t: (t, burbuja() * .6 + 0, U(.01, .07))))
    def canto(f, pul, rep): t = _t(pul * rep + .02); return np.sin(2 * np.pi * f * t) * np.clip(np.sin(np.pi * ((t % pul) / pul)), 0, 1) ** 2 * (t < pul * rep)
    A["grillos"] = anillo(*[(k * p + o, canto(f, .021, 3), g) for f, p, o, g in ((4350, L / 29, .1, .05), (4620, L / 25, .4, .035), (4180, L / 33, .2, .025), (4900, L / 22, .3, .015)) for k in range(int(round(L / p)))]) + color(120, 500, -.4) * .008
    tt = np.arange(N) / SR; cig = lambda f, r, c: color(f * .93, f * 1.07) * (.5 + .5 * np.sign(np.sin(2 * np.pi * round(r * L) / L * tt))) * lento(c, .05); A["cigarras"] = filtro(np.tile(cig(5200, 38, (1, 2, 3)) * .03 + cig(6100, 46, (2, 3)) * .018, 2), "highpass", 2500)[N:] + color(300, 1800, -.5) * .008
    A["fogata"] = anillo((0, chasquidos(L, 14), .5)) * .5 + color(80, 420, -.3) * .035 * lento((3, 5, 7, 9), .55)
    cr = lambda t: (t, sala(norma(np.sin(2 * np.pi * U(480, 900) * _t(.32)) * np.clip(np.sin(2 * np.pi * U(26, 38) * _t(.32)), 0, 1) ** 2 * np.hanning(int(.32 * SR))), .3), U(.03, .12)); A["pantano"] = anillo(*poisson(1.3, cr), *poisson(5, lambda t: (t, burbuja(), U(.02, .07)))) + color(200, 1200, -.5) * .015
    pas = L / 44; A["ruedas"] = color(60, 340, -.3) * .055 * lento((11, 22, 9), .5) + anillo(*[(i * pas + (.06 if i % 2 else 0), casco(), .11 * U(.7, 1)) for i in range(44)], *[(i * L / 9 + U(-.2, .2) + .3, crujido(U(.3, .5), U(75, 100), U(110, 150)), .05) for i in range(9)], *poisson(5, lambda t: (t % L, tierra(.08, (500, 2500)), U(.01, .05))))
    return A

def mp3(y, ruta, sr, cal):
    subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-ar", str(sr), "-c:a", "libmp3lame"] + cal + [ruta], input=y.astype("<f4").tobytes(), check=True)
if __name__ == "__main__":
    dest = sys.argv[1]; os.makedirs(dest, exist_ok=True); E = efectos(); pista = [np.zeros(int(.1 * SR))]; mapa = {}; pos = .1
    for n, (y, g) in E.items():
        y = filtro(y, "highpass", 45); y = norma(y); fin = np.nonzero(np.abs(y) > .004)[0][-1] + 1; y = suaviza(y[:fin].copy(), .0005, .03) * g   # se corta el silencio del final
        mapa[n] = [round(pos, 3), round(len(y) / SR, 3)]; pista += [y, np.zeros(int(.15 * SR))]; pos += len(y) / SR + int(.15 * SR) / SR; E[n] = (y / g, g)
    mp3(np.concatenate(pista), dest + "/efectos.mp3", 44100, ["-b:a", "96k"]); amb = {}
    for n, y in ambientes().items():
        y = y / np.sqrt((y ** 2).mean()) * .07; y = np.tanh(y * 1.4) / 1.4; m = int(.4 * SR); mp3(np.concatenate([y[-m:], y, y[:m]]), f"{dest}/amb_{n}.mp3", 32000, ["-b:a", "56k"]); amb[n] = round(float(np.abs(y).max()), 2)
    open(dest + "/mapa.js", "w").write("/* hecho por tools/musica/sonidos.py: [segundo en que empieza, duración] de cada efecto en efectos.mp3 */\nwindow.QSON = " + json.dumps({"L": L, "E": mapa, "A": list(amb)}, separators=(",", ":")) + ";\n")
    print(len(mapa), "efectos", round(pos, 1), "s"); print(amb)
