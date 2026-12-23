"""Instrumentos modelados para la música de Quinto Reino. Cada golpe y cada nota se calcula; no hay muestras grabadas."""
import ctypes, os, numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
SR = 44100
_l = ctypes.CDLL(os.environ.get("CUERDA", "/tmp/cuerda.so"))
_l.cuerda.argtypes = [ctypes.c_double, ctypes.c_double, ctypes.c_int] + [ctypes.c_double] * 4 + [ctypes.c_uint, ctypes.POINTER(ctypes.c_float)]
rng = np.random.default_rng(7)
hz = lambda m: 440.0 * 2 ** ((m - 69) / 12)
def filtro(x, tipo, f, orden=2): return sosfilt(butter(orden, np.array(f) / (SR / 2), tipo, output="sos"), x)
def _t(d): return np.arange(int(d * SR)) / SR
def ruido(d): return rng.standard_normal(int(d * SR))
def suaviza(x, a=.002, r=.02):
    n, m = max(1, int(a * SR)), max(1, int(r * SR)); x[:n] *= np.linspace(0, 1, n); x[-m:] *= np.linspace(1, 0, m); return x

# ---------- cueros ----------
MODOS = np.array([1, 1.594, 2.136, 2.296, 2.653, 2.918, 3.156, 3.5, 3.6, 4.06])
def cuero(f, d, tonos, caida=.5, centro=.2, golpe=.3, fg=900, vibra=0):
    """membrana circular: centro=1 deja sonar solo el modo grave, centro=0 (borde) reparte la energía en los agudos"""
    t = _t(d); y = np.zeros_like(t); tension = 1 + .16 * caida * np.exp(-t * 26)
    for i, m in enumerate(MODOS * (1 + rng.normal(0, .008, len(MODOS)))):
        a = (centro if i == 0 else (1 - centro) * tonos ** i * (.7 + .6 * rng.random())); dec = (3.2 + 2.4 * i ** 1.25) / d
        y += a * np.sin(2 * np.pi * np.cumsum(f * m * tension) / SR + rng.random() * .3) * np.exp(-t * dec)
    k = filtro(ruido(d), "lowpass", fg) * np.exp(-t * 95) * golpe * 3; y += k
    if vibra: y += filtro(ruido(d), "bandpass", [700, 3800]) * np.abs(y) * vibra * np.exp(-t * 7)   # bordón de tripa que zumba
    return suaviza(y, .0008, .03)
def bombo(v=1):
    y = cuero(58 * (1 + rng.normal(0, .01)), 1.4, .5, .9, .86, .35 + .3 * v, 420); z = cuero(116, .6, .5, .5, .7, .1, 700); y[: len(z)] += .3 * z; return y
def bombo_aro(v=1): return cuero(210, .18, .85, .2, .1, .7, 3200) * .8
def pandero_dum(v=1): return cuero(92 * (1 + rng.normal(0, .012)), .75, .55, .7, .78, .3, 800, .10)
def pandero_tak(v=1): return filtro(cuero(330 * (1 + rng.normal(0, .02)), .22, .9, .15, .12, .8, 5200, .3), "highpass", 220)
def pandero_ka(v=1): return filtro(cuero(270 * (1 + rng.normal(0, .02)), .13, .8, .1, .2, .5, 2600, .15), "highpass", 180) * .8
def copa_dum(v=1): return cuero(118 * (1 + rng.normal(0, .01)), .5, .45, 1.0, .82, .3, 900)
def copa_tek(v=1):
    t = _t(.16); y = sum(a * np.sin(2 * np.pi * f * (1 + rng.normal(0, .01)) * t) * np.exp(-t * k) for f, a, k in ((560, .5, 34), (985, .7, 42), (1710, .5, 60), (2620, .3, 85), (3900, .16, 120)))
    return suaviza(y + filtro(ruido(.16), "bandpass", [1400, 7000]) * np.exp(-t * 130) * .5, .0005, .02)
def copa_ka(v=1): return copa_tek() * .55
def tablilla(v=1):
    t = _t(.12); return suaviza(sum(a * np.sin(2 * np.pi * f * t + rng.random()) * np.exp(-t * k) for f, a, k in ((1130 + rng.normal(0, 14), .8, 55), (1890, .5, 75), (3020, .28, 110))) + filtro(ruido(.12), "bandpass", [900, 5000]) * np.exp(-t * 240) * .6, .0004, .02)
def _sonaja(d, dens, dec):
    t = _t(d); y = np.zeros_like(t)
    for _ in range(dens):
        i = int(min(len(t) - 200, abs(rng.normal(0, .012)) * SR)); f = rng.uniform(4200, 11500, 5); u = t[: len(t) - i]
        y[i:] += sum(np.sin(2 * np.pi * x * u + rng.random() * 6) for x in f) * np.exp(-u * dec * rng.uniform(.7, 1.6)) * rng.uniform(.3, 1)
    return filtro(y, "highpass", 3200) / dens
def sonaja(v=1): return suaviza(_sonaja(.35, 7, 17) * .9 + filtro(ruido(.35), "bandpass", [5000, 12000]) * np.exp(-_t(.35) * 40) * .1, .001, .05)
def sonaja_c(v=1): return suaviza(_sonaja(.14, 5, 48) * .7, .002, .03)
def semillas(v=1):
    d = .11; t = _t(d); return suaviza(filtro(ruido(d), "bandpass", [2600, 8200]) * np.minimum(1, t / .018) * np.exp(-np.maximum(0, t - .018) * 48), .003, .03)
def campana(m, d=4.0):
    f = hz(m); t = _t(d); return suaviza(sum(a * np.sin(2 * np.pi * f * r * t + rng.random() * 6) * np.exp(-t * k) for r, a, k in ((.5, .25, .9), (1, .6, 1.1), (1.183, .3, 1.6), (1.506, .22, 2.0), (2, .4, 2.4), (2.514, .2, 3.6), (3.01, .14, 5), (4.1, .1, 8))), .001, .2)

# ---------- cuerdas ----------
def cuerda(m, d, t60, brillo, pos, dureza):
    n = int(d * SR); o = np.zeros(n, np.float32); _l.cuerda(hz(m), SR, n, t60, brillo, pos, dureza, int(rng.integers(1, 1 << 30)), o.ctypes.data_as(ctypes.POINTER(ctypes.c_float))); return o.astype(float)
def _cuerpo(y, picos):
    r = y.copy()
    for f, bw, g in picos: r += g * filtro(y, "bandpass", [f / bw, f * bw], 1)
    return r
def bajo(m, d, v=1):
    """bajo de tripa pulsado con el dedo: redondo, con armónicos suficientes para oírse en un parlante chico"""
    L = d + .25; y = cuerda(m, L, 2.6, .34 + .16 * v, .23, .22 + .18 * v); y = _cuerpo(y, ((95, 1.5, .8), (190, 1.4, .7), (420, 1.4, .35))); y = np.tanh(y * 1.5) / 1.2; y = y + .9 * filtro(np.tanh(y * 3), "bandpass", [260, 1300], 1)   # armónicos que el parlante del teléfono sí reproduce
    y = filtro(y, "lowpass", 2600); t = np.arange(len(y)) / SR; y *= np.where(t > d, np.exp(-(t - d) * 26), 1); y[: int(.02 * SR)] += filtro(ruido(.02), "bandpass", [300, 1800]) * np.linspace(1, 0, int(.02 * SR)) * .05; return suaviza(y, .002, .04)
def laud(m, d, v=1):
    L = d + 1.0; y = cuerda(m, L, 2.0, .62 + .14 * v, .16, .5 + .25 * v) + .8 * cuerda(m + .045, L, 1.9, .62, .19, .5); y = _cuerpo(y, ((205, 1.35, .7), (430, 1.3, .5), (980, 1.3, .3))); y = filtro(y, "lowpass", 6500); t = np.arange(len(y)) / SR; y *= np.where(t > d + .3, np.exp(-(t - d - .3) * 7), 1); return suaviza(y * .6, .001, .1)
def arpa(m, d, v=1): return suaviza(_cuerpo(cuerda(m, d + 2.2, 3.6, .7, .42, .4), ((300, 1.4, .4),)) * .7, .001, .4)
def frotada(m, d, v=1, arm=26, tipo="viola"):
    """viola baja: suma de armónicos con vibrato tardío, roce del arco y resonancias de caja"""
    L = d + .35; t = _t(L); f = hz(m); vib = 1 + .0035 * np.sin(2 * np.pi * (4.9 + rng.normal(0, .15)) * t) * np.clip((t - .5) / .8, 0, 1) + .0012 * np.cumsum(rng.normal(0, 1, len(t))) / SR ** .5 * .05; ph = 2 * np.pi * np.cumsum(f * vib) / SR; y = np.zeros_like(t)
    res = lambda x: .25 + 1.0 * np.exp(-((x - 230) / 110) ** 2) + .8 * np.exp(-((x - 480) / 170) ** 2) + .45 * np.exp(-((x - 1150) / 380) ** 2) + .15 * np.exp(-((x - 2400) / 700) ** 2)
    for k in range(1, arm + 1):
        if f * k > 5200: break
        y += np.sin(k * ph + rng.random() * 6) * (1 / k ** .95) * res(f * k) * (1 + .12 * np.sin(2 * np.pi * rng.uniform(.3, 1.2) * t + rng.random() * 6))
    y += filtro(ruido(L), "bandpass", [500, 3000]) * .035; at, re = (.16, .3) if tipo == "viola" else (1.2, 1.4); re = min(re, L * .4); at = min(at, L * .4); e = np.minimum(1, t / at) * np.clip((L - t) / re, 0, 1); return y * e ** .8 * .5
def zanfona(m, d):
    """bordón de zanfona: rueda que roza dos cuerdas casi iguales, con pulsación lenta"""
    y = frotada(m, d, 1, 34, "bordon") + .8 * frotada(m + .035, d, 1, 30, "bordon"); t = np.arange(len(y)) / SR; return y * (.85 + .15 * np.sin(2 * np.pi * .23 * t)) * .6
def flauta(m, d, v=1, desde=None):
    L = d + .12; t = _t(L); f0 = hz(m); f = np.full_like(t, f0); q = int(.045 * SR)
    if desde: f[:q] = np.linspace(hz(desde), f0, q)
    f = f * (1 + .0045 * np.sin(2 * np.pi * 5.1 * t) * np.clip((t - .28) / .5, 0, 1)); ph = 2 * np.pi * np.cumsum(f) / SR; y = np.sin(ph) + .16 * np.sin(2 * ph + .4) + .11 * np.sin(3 * ph) + .03 * np.sin(4 * ph)
    y += filtro(ruido(L), "bandpass", [max(300, f0 * .9), min(9000, f0 * 3.5)]) * (.07 + .22 * np.exp(-t * 32)); e = np.minimum(1, t / .035) * np.clip((L - t) / .1, 0, 1) * (1 - .12 * np.sin(np.pi * t / L)); return filtro(y * e, "lowpass", 5200) * .4

def sala(seg=1.9, brillo=4200, previa=.018, sem=3):
    """respuesta de una sala de piedra: primeras reflexiones y cola densa que se apaga antes en los agudos"""
    r = np.random.default_rng(sem); n = int(seg * 1.25 * SR); t = np.arange(n) / SR; ir = []
    for c in range(2):
        x = r.standard_normal(n); g = sosfilt(butter(1, 900 / (SR / 2), "lowpass", output="sos"), x) * 2.6 * np.exp(-t * 6.9 / seg); a = sosfilt(butter(2, [900 / (SR / 2), brillo / (SR / 2)], "bandpass", output="sos"), x) * np.exp(-t * 6.9 / (seg * .62)); y = (g + a) * np.minimum(1, t / .02)
        for _ in range(9): y[int(r.uniform(.006, .06) * SR)] += r.uniform(-1, 1) * 5
        y = np.concatenate([np.zeros(int(previa * SR)), y]); y = sosfilt(butter(2, 130 / (SR / 2), "highpass", output="sos"), y); ir.append(y / np.sqrt((y ** 2).sum()))
    return np.array(ir)
