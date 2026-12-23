"""Toca las partituras de piezas.py y las graba. Uso: python3 componer.py carpeta_salida [pieza ...]"""
import sys, os, subprocess, re, numpy as np
from scipy.signal import fftconvolve, butter, sosfilt
import instrumentos as I
from instrumentos import SR
ESC = {"dorico": [0, 2, 3, 5, 7, 9, 10], "mixolidio": [0, 2, 4, 5, 7, 9, 10], "eolico": [0, 2, 3, 5, 7, 8, 10], "frigio": [0, 1, 3, 5, 7, 8, 10]}
FUERZA = {"X": 1.0, "x": .72, "o": .46, ":": .22}
# instrumento: (ganancia, paneo -1..1, envío a la sala)
KIT = {"bombo": (.62, 0, .16), "bombo_aro": (.42, -.1, .25), "pandero_dum": (.62, -.34, .22), "pandero_tak": (.62, -.4, .24), "pandero_ka": (.5, -.3, .22), "copa_dum": (.62, .32, .2), "copa_tek": (.52, .4, .24), "copa_ka": (.44, .28, .22), "tablilla": (.34, .6, .34), "sonaja": (.26, -.65, .28), "sonaja_c": (.2, -.65, .2), "semillas": (.2, .68, .1)}
_cache = {}
def golpe(n, v, r):
    k = (n, 0 if v < .35 else 1 if v < .6 else 2, int(r.integers(9)))
    if k not in _cache:
        y = getattr(I, n)(v); y = y / np.abs(y).max()
        if k[1] < 2: y = I.filtro(y, "lowpass", 2400 if k[1] == 0 else 5200, 1); y /= np.abs(y).max()
        _cache[k] = y
    return _cache[k]

class Mesa:
    def __init__(s, seg): n = int(seg * SR); s.seco = np.zeros((2, n)); s.sala = np.zeros((2, n)); s.n = n
    def pon(s, y, t, g, pan=0, env=.2):
        i = max(0, int(t * SR)); m = min(len(y), s.n - i)
        if m <= 0: return
        a = (pan + 1) * np.pi / 4; L, R = np.cos(a) * g, np.sin(a) * g; y = y[:m]
        s.seco[0, i:i + m] += y * L; s.seco[1, i:i + m] += y * R; s.sala[0, i:i + m] += y * L * env; s.sala[1, i:i + m] += y * R * env

def lee(txt):
    """'1 . 5, -' -> [(paso, grado, octava, alteración, duración, acento)]"""
    tk = [x for x in txt.split() if x != "|"]; ev = []
    for i, x in enumerate(tk):
        if x in ".-": continue
        m = re.match(r"^([b#]?)(\d+)([',]*)(\^?)$", x); assert m, x; j = i + 1
        while j < len(tk) and tk[j] == ".": j += 1
        ev.append((i, int(m[2]), m[3].count("'") - m[3].count(","), {"b": -1, "#": 1, "": 0}[m[1]], j - i, bool(m[4])))
    return ev, len(tk)

def toca(p):
    r = np.random.default_rng(p["semilla"]); I.rng = np.random.default_rng(p["semilla"] + 100); esc = ESC[p["modo"]]; gr = p["grupos"]; S = sum(gr); paso = p["paso"]; sw = p.get("vaiven", 0)
    tot = sum(x[0] for x in p["forma"]); fin = tot * S * paso; M = Mesa(fin + 7); mezcla = p.get("mezcla", {}); inicios = set(np.cumsum([0] + gr[:-1]).tolist())
    def T(b, s): e = int(s); return .15 + (b * S + s) * paso + (sw * paso if e % 2 else 0)
    def nota(g, o, alt, base): g -= 1; return base + esc[g % 7] + 12 * (g // 7 + o) + alt
    def pega(n, b, s, v, g=1.0, hum=.005):
        g *= max(1, v / 1.1); v = float(np.clip(v * r.normal(1, .07), .05, 1.1)); G, pan, env = KIT[n]; M.pon(golpe(n, v, r), T(b, s) + r.normal(0, hum), G * g * v ** 1.25 * mezcla.get(n, 1) * mezcla.get("perc", 1), pan, env)
    B = 0
    for si, (nb, capas, ac, dyn) in enumerate(p["forma"]):
        ac = [int(x) for x in ac.split()]; capas = capas.split(); dyn = tuple(v * (1.45 if "solo" in capas and not any(c.startswith("g") for c in capas) else 1) for v in dyn) if isinstance(dyn, tuple) else dyn * (1.45 if "solo" in capas and not any(c.startswith("g") for c in capas) else 1); d2 = dyn if isinstance(dyn, tuple) else (dyn, dyn); ultima = si == len(p["forma"]) - 1
        niv = lambda b: d2[0] + (d2[1] - d2[0]) * b / max(1, nb - 1)
        for c in capas:
            if c in p["ritmos"]:
                for b in range(nb):
                    ult = b % 8 == 7 or b == nb - 1; med = b % 4 == 3 and not ult
                    for ins, pat in p["ritmos"][c].items():   # cada instrumento con su fila
                        fila = pat.replace(" ", "").replace("|", ""); assert len(fila) % S == 0, (p["id"], c, ins, len(fila)); k = b % (len(fila) // S) * S
                        for s in range(S):
                            ch = fila[k + s]
                            if ult and not ultima and s >= S - gr[-1] and ins not in ("bombo", "semillas", "sonaja_c"): continue
                            if ch == ".":
                                if ins in ("pandero_ka", "copa_ka") and r.random() < p.get("fantasmas", .1): pega(ins, B + b, s, .2, niv(b))
                                continue
                            if ch == ":" and r.random() < .18: continue
                            pega(ins, B + b, s, FUERZA[ch] * (1.06 if s in inicios else .97), niv(b) * p.get("sube", {}).get(c, 1))
                    if ult and not ultima and any(i.startswith(("pandero", "copa")) for i in p["ritmos"][c]) and c == next(x for x in capas if x in p["ritmos"]):   # redoble de cierre
                        q = gr[-1]; a = S - q; fam = "copa" if any(i.startswith("copa") for i in p["ritmos"][c]) else "pandero"; tk = fam + ("_tek" if fam == "copa" else "_tak"); tipo = int(r.integers(3))
                        for i in range(q):
                            v = .35 + .5 * (i + 1) / q
                            if tipo == 0: pega(tk if i % 2 == 0 else fam + "_ka", B + b, a + i, v, niv(b))
                            elif tipo == 1: pega(fam + "_dum" if i in (0, q - 1) else fam + "_ka", B + b, a + i, v, niv(b))
                            elif i % 2 == 0 or i == q - 1: pega(tk, B + b, a + i, v, niv(b)); pega("pandero_dum", B + b, a + i, v * .6, niv(b))
                    if med and r.random() < .6: pega("tablilla", B + b, S - 1, .5, niv(b)); pega("tablilla", B + b, S - 2, .35, niv(b))
            elif c == "solo":   # pregunta y respuesta entre tambores, sobre un pulso de bombo
                CEL = {2: ["Dk", "T.", "kT", "D."], 3: ["D.k", "DkT", "T.k", ".kT", "D.."], 4: ["D..k", "DkTk", "..Tk", "T.Tk", "D.T.", "kTk."]}
                for b2 in range(0, nb, 4):
                    mot = [[str(r.choice(CEL[2 if q == 2 else 3 if q == 3 else 4])) if q < 6 else "".join(str(r.choice(CEL[3])) for _ in range(q // 3)) for q in gr] for _ in range(2)]
                    for b in range(b2, min(nb, b2 + 4)):
                        x = b - b2; cel = list(mot[x % 2]); fam = "copa" if x < 2 else "pandero"
                        if x == 3: cel[-1] = "T" * len(cel[-1])
                        for s, ch in enumerate("".join(cel)):
                            if ch != ".": pega(fam + {"D": "_dum", "k": "_ka", "T": "_tek" if fam == "copa" else "_tak"}[ch], B + b, s, {"D": .95, "k": .42, "T": .8}[ch], niv(b) * 1.05)
                        pega("bombo", B + b, 0, .9, niv(b)); [pega("sonaja_c", B + b, s, .5, niv(b)) for s in inicios]
                        if x % 2: pega("tablilla", B + b, S - gr[-1], .6, niv(b))
            elif c == "bordon":
                for b in range(0, nb, 4):
                    L = min(4, nb - b) * S * paso; [M.pon(I.zanfona(p["tono"] + 12 * o + i, L + 1.0), T(B + b, 0) - .3, g * niv(b) * mezcla.get("bordon", 1), pan, .5) for i, o, g, pan in ((0, 0, .06, -.4), (7, 0, .06, .4), (0, 1, .05, 0))]
            elif c == "campana": M.pon(I.campana(p["tono"] + 24), T(B, 0), .1 * d2[0], .2, .8)
            else:
                ins, base, rel, frases = p["voces"][c]
                for b in range(nb):
                    f = frases[(b // p.get("cada", {}).get(c, 4)) % len(frases)] if rel else frases[0]; ev, L = lee(f); assert L % S == 0, (p["id"], c, L, f); k = b % (L // S)
                    sh = ac[b % len(ac)] - 1 if rel else 0
                    if sh >= 4: sh -= 7
                    for (i, g, o, alt, dur, acc) in ev:
                        if i // S != k: continue
                        s = i % S; m = nota(g + sh + 70, o - 10, alt, p["tono"] + base); v = (1.0 if acc else .82 if s in inicios else .66) * r.normal(1, .05); D = dur * paso; t = T(B + b, s) + r.normal(0, .004); q = niv(b)
                        if ins == "bajo": M.pon(I.bajo(m, min(D * .96, 3), v), t, .5 * v * q * mezcla.get("bajo", 1), 0, .07)
                        elif ins == "laud": M.pon(I.laud(m, min(D, 1.6), v), t, .36 * v * q * mezcla.get("laud", 1), .22, .35)
                        elif ins == "arpa": M.pon(I.arpa(m, min(D, 3), v), t, .52 * v * q * mezcla.get("arpa", 1), -.42, .5)
                        elif ins == "viola": M.pon(I.frotada(m, D, v), t - .06, .15 * q * mezcla.get("viola", 1), -.2, .55)
                        elif ins == "flauta": M.pon(I.flauta(m, D * .94, v), t, .21 * q * mezcla.get("flauta", 1), .12, .7)
        B += nb
    # final: un golpe y la nota madre que se apaga sola
    pega("bombo", tot, 0, .9, .9); pega("pandero_dum", tot, 0, .7, .9); pega("sonaja", tot, 0, .7); M.pon(I.bajo(p["tono"], 3.4, .8), T(tot, 0), .5 * mezcla.get("bajo", 1), 0, .1); M.pon(I.laud(p["tono"] + 24, 1.6, .7), T(tot, 0), .14, .2, .5); M.pon(I.arpa(p["tono"] + 31, 3, .7), T(tot, 0) + .02, .14, -.3, .5)
    ir = I.sala(*p.get("sala", (1.7, 4200))); y = M.seco + np.array([fftconvolve(M.sala[c], ir[c])[: M.n] for c in (0, 1)]) * 1.0
    y = sosfilt(butter(2, 36 / (SR / 2), "highpass", output="sos"), y, axis=1);
    y = y - .3 * sosfilt(butter(1, 120 / (SR / 2), "lowpass", output="sos"), y, axis=1) + .55 * sosfilt(butter(1, 1100 / (SR / 2), "highpass", output="sos"), y, axis=1);   # ecualización final: menos retumbe, más aire
    pot = (y ** 2).mean(0); a = 1 / (.08 * SR)
    from scipy.signal import lfilter
    e = np.sqrt(lfilter([a], [1, a - 1], pot)) + 1e-6; um = np.sqrt((y ** 2).mean()) * 1.3; g = np.minimum(1, (e / um) ** -.4); y = y * g; y = np.tanh(y / np.abs(y).max() * 1.5) / 1.5
    f = int(3 * SR); y[:, -f:] *= np.linspace(1, 0, f) ** 1.5; return y
def graba(p, dest):
    y = toca(p); w = f"/tmp/{p['id']}.wav"; (np.clip(y.T * .9, -1, 1) * 32767).astype("<i2").tofile(w + ".raw")
    ent = ["ffmpeg", "-hide_banner", "-y", "-f", "s16le", "-ar", str(SR), "-ac", "2", "-i", w + ".raw"]; lu = float(re.findall(r"I:\s+(-[\d.]+) LUFS", subprocess.run(ent + ["-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr)[-1])
    g = p.get("lufs", -18) - lu; af = f"volume={g:.2f}dB,alimiter=limit=0.84:level=false:attack=4:release=90"; subprocess.run(ent + ["-af", af, w], capture_output=True, check=True)
    subprocess.run(["ffmpeg", "-hide_banner", "-y", "-i", w, "-c:a", "libmp3lame", "-q:a", "5", "-metadata", "title=" + p["n"], "-metadata", "artist=Quinto Reino", os.path.join(dest, p["id"] + ".mp3")], capture_output=True, check=True); os.remove(w + ".raw")
    print(p["id"], p["n"], f"{y.shape[1] / SR / 60:.2f} min", f"LUFS previo {lu}", f"{os.path.getsize(os.path.join(dest, p['id'] + '.mp3')) / 1e6:.1f} MB", flush=True)
if __name__ == "__main__":
    from piezas import PIEZAS
    os.makedirs(sys.argv[1], exist_ok=True)
    for p in PIEZAS:
        if len(sys.argv) < 3 or p["id"] in sys.argv[2:]: graba(p, sys.argv[1])
