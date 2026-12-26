# Le petit studio du Sommet : instruments, effets et mixage, entièrement calculés (aucun échantillon, aucun enregistrement).
# Dépend de numpy, scipy, numba et de ffmpeg pour l'encodage. Les morceaux sont dans morceaux.py.
import math, os, subprocess, numpy as np, numba as nb
from scipy.signal import fftconvolve, butter, sosfilt, lfilter
from scipy.ndimage import minimum_filter1d, uniform_filter1d

SR = 44100
R = np.random.default_rng(12)
PI2 = 2 * math.pi
NOMS = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}


def N(s):  # 'F#4' -> 66
    k = NOMS[s[0]]; i = 1
    while s[i] in '#b': k += 1 if s[i] == '#' else -1; i += 1
    return k + 12 * (int(s[i:]) + 1)


def acc(s): return [N(x) for x in s.split()]
def hz(m): return 440. * 2 ** ((m - 69) / 12)
def n_(s): return int(round(s * SR))


def ligne(s, t=0.):  # 'D4:.75 r:.5 A4:1' -> [(temps, durée, note)]
    o = []
    for x in s.replace('|', ' ').split():
        a, d = x.split(':'); d = float(d)
        if a != 'r': o.append((t, d, N(a)))
        t += d
    return o


# ---------- briques ----------
@nb.njit(cache=True, fastmath=True)
def _saw(f, p):
    o = np.empty(len(f))
    for i in range(len(f)):
        d = f[i] / SR; p += d
        if p >= 1: p -= 1
        v = 2 * p - 1
        if p < d: t = p / d; v -= t + t - t * t - 1
        elif p > 1 - d: t = (p - 1) / d; v -= t * t + t + t + 1
        o[i] = v
    return o


@nb.njit(cache=True, fastmath=True)
def _svf(x, fc, q, mode):  # filtre à état variable, coupure mobile ; mode 0 bas, 1 bande, 2 haut
    a = b = 0.; o = np.empty(len(x)); k = 1 / q; m = len(fc)
    for i in range(len(x)):
        f = fc[i if m > 1 else 0]; f = 20. if f < 20 else 19000. if f > 19000 else f
        g = math.tan(math.pi * f / SR); h = 1 / (1 + g * (g + k)); u = g * h; w = g * u
        v3 = x[i] - b; v1 = h * a + u * v3; v2 = b + u * a + w * v3; a = 2 * v1 - a; b = 2 * v2 - b
        o[i] = v2 if mode == 0 else k * v1 if mode == 1 else x[i] - k * v1 - v2
    return o


@nb.njit(cache=True, fastmath=True)
def _ks(f, n, t60, s, ex):  # corde pincée
    D = SR / f - s; K = int(D); fr = D - K; g = 10 ** (-3 * D / (SR * t60)); y = np.zeros(n + K + 3); o = K + 3; e = len(ex)
    for i in range(n):
        a = y[o + i - K] * (1 - fr) + y[o + i - K - 1] * fr; b = y[o + i - K - 1] * (1 - fr) + y[o + i - K - 2] * fr
        y[o + i] = (ex[i] if i < e else 0.) + g * ((1 - s) * a + s * b)
    return y[o:]


@nb.njit(cache=True, fastmath=True)
def _echo(l, r, d, fb, lp):  # écho d'une oreille à l'autre, de plus en plus sourd
    n = len(l); a = np.zeros(n); b = np.zeros(n); p = q = 0.
    for i in range(n):
        x = l[i] + r[i]
        if i >= d: p += lp * (b[i - d] - p); q += lp * (a[i - d] - q); a[i] = x * .5 + p * fb; b[i] = q * fb
        else: a[i] = x * .5
    return a, b


@nb.njit(cache=True, fastmath=True)
def _comp(e, th, ra, at, rl):  # courbe de gain d'un compresseur
    g = np.empty(len(e)); y = 0.
    for i in range(len(e)):
        x = e[i]; y += (at if x > y else rl) * (x - y); g[i] = 1. if y <= th else (y / th) ** (1 / ra - 1)
    return g


def saw(f, p=None): return _saw(f, R.random() if p is None else p)
def pul(f, w=.5): p = R.random(); return (_saw(f, p) - _saw(f, (p + w) % 1)) * .5
def lp(x, fc, q=.707): return _svf(x, np.atleast_1d(np.asarray(fc, float)), q, 0)
def bp(x, fc, q=1.): return _svf(x, np.atleast_1d(np.asarray(fc, float)), q, 1)
def hp(x, fc, q=.707): return _svf(x, np.atleast_1d(np.asarray(fc, float)), q, 2)
def bruit(n): return R.uniform(-1, 1, n)
def T(n): return np.arange(n) / SR
def dec(n, tau): return np.exp(-T(n) / tau)
def env(n, *p): return np.interp(T(n), [a for a, _ in p], [b for _, b in p])
def ste(x, pan=0.): a = (pan + 1) * math.pi / 4; return np.stack([x * math.cos(a), x * math.sin(a)], 1) * 1.2
def fz(x, k): return np.tanh(x * k) / math.tanh(k)


def adsr(n, d, a, k, s, r):  # n : longueur totale, d : durée tenue
    t = T(n); e = np.where(t < a, t / a, s + (1 - s) * np.exp(-(t - a) / k)); i = min(n - 1, n_(d)); v = e[i]; e[i:] = v * np.exp(-(t[i:] - t[i]) / r); m = min(n, n_(.01)); e[-m:] *= np.linspace(1, 0, m); return e


# ---------- instruments : f(note, durée, force) -> stéréo ----------
def cuivre(m, d, v=.8, n=3, br=1., a=.02):  # pupitre de cuivres
    M = n_(d + .3); t = T(M); f0 = hz(m); o = np.zeros((M, 2)); e = env(M, (0, 0), (.045, 1), (.3, .62), (d, .5), (d + .1, .1), (d + .3, 0))
    for i in range(n):
        c = i - (n - 1) / 2; det = c * .075 + R.normal(0, .015); vib = .07 * np.sin(PI2 * (5 + R.random() * .6) * t + R.random() * 6) * np.clip((t - .3) / .35, 0, 1)
        f = f0 * 2 ** ((det + vib - .4 * np.exp(-t / .02)) / 12); x = saw(f) * .75 + pul(f, .4) * .35; fc = 180 + f0 * 1.1 + (700 + 4300 * v * v * br) * e
        o += ste(lp(lp(x, fc, .75), fc * 1.25, .75), c * .55 / max(1, n - 1) * 2 * .6)
    o += ste(bp(bruit(M), min(9000, f0 * 5), .7) * dec(M, .03) * .12)
    return fz(o / n * 1.6, 1.15) * adsr(M, d, a, .14, .8, .07)[:, None] * (.35 + .65 * v)


def cor(m, d, v=.7, br=1.):  # cor des Alpes : harmoniques pures, attaque ronde
    M = n_(d + .5); t = T(M); f = hz(m) * 2 ** ((-.5 * np.exp(-t / .035) + .05 * np.sin(PI2 * 4.6 * t) * np.clip((t - .5) / .6, 0, 1)) / 12); p = np.cumsum(f) / SR * PI2; e = adsr(M, d, .055, .3, .85, .13); x = np.zeros(M)
    for k in range(1, 13):
        if hz(m) * k > 9000: break
        x += np.sin(p * k + R.random() * 6) * [0, 1, .85, .62, .42, .3, .2, .15, .1, .07, .05, .035, .025][k] * np.clip(e * (.55 + v * .75 * br), 0, 1.4) ** (.4 * (k - 1))
    x += bp(bruit(M), 1200, .5) * .05 * e
    return ste(x * e * .42 * (.4 + .6 * v))


def cordes(m, d, v=.6, a=.09, r=.16, n=6, br=1.):  # ensemble de cordes
    M = n_(d + r * 4); t = T(M); o = np.zeros((M, 2)); f0 = hz(m); fc = np.full(1, (900 + 4200 * v) * br + f0)
    for i in range(n):
        f = f0 * 2 ** ((R.normal(0, .075) + .06 * np.sin(PI2 * (4.7 + R.random()) * t + R.random() * 6) * np.clip(t / .5, 0, 1)) / 12); o += ste(lp(saw(f), fc, .6), (i / (n - 1) * 2 - 1) * .85)
    for c in (0, 1): o[:, c] = hp(o[:, c], max(90, f0 * .7))
    return o / n * 1.5 * adsr(M, d, a, .5, .9, r)[:, None] * (.35 + .65 * v)


def spic(m, d=.16, v=.7): return cordes(m, d * .6, v, a=.008, r=.055, n=4, br=1.1) * 1.25  # archet sauté
def archet(v=.6, m=38): return spic(m, .13, v)


def trem(m, d, v=.6, vit=13., a=.1, br=1.):  # trémolo de cordes
    x = cordes(m, d, v, a=a, r=.12, n=6, br=br); t = T(len(x)); return x * (.58 + .42 * np.sin(PI2 * vit * t + R.random() * 6))[:, None]


def nappe(m, d, v=.5, br=1., a=.6, r=.6):  # nappe douce
    M = n_(d + r * 4); t = T(M); o = np.zeros((M, 2)); f0 = hz(m); fc = (350 + 1500 * v * br) * (1 + .35 * np.sin(PI2 * .11 * t + R.random() * 6)) + f0
    for i in range(5): f = np.full(M, f0 * 2 ** (R.normal(0, .06) / 12)); o += ste(lp(saw(f) if i % 2 else pul(f, .3 + R.random() * .3) * 1.3, fc, .7), (i / 2 - 1) * .9)
    for c in (0, 1): o[:, c] = hp(o[:, c], 110)
    return o / 5 * 1.3 * adsr(M, d, a, 1, .95, r)[:, None] * (.3 + .7 * v)


def choeur(m, d, v=.6, a=.18, r=.35, voy='a'):  # chœur : voix synthétiques passées dans des formants
    M = n_(d + r * 4); t = T(M); s = np.zeros((2, M)); f0 = hz(m)
    for i in range(8): f = f0 * 2 ** ((R.normal(0, .09) + .16 * np.sin(PI2 * (4.6 + R.random() * 1.2) * t + R.random() * 6) * np.clip(t / .7, .15, 1)) / 12); s[i % 2] += saw(f)
    F = {'a': [(720, 1, 5), (1150, .6, 7), (2600, .32, 9), (3400, .2, 10)], 'o': [(420, 1, 5), (800, .45, 7), (2500, .12, 9), (3300, .06, 10)]}[voy]; o = np.zeros((M, 2))
    for c in (0, 1): z = s[c] + bruit(M) * .25; o[:, c] = sum(bp(z, f, q) * g for f, g, q in F) + lp(s[c], f0 * 1.2) * .22
    w = .25; o = np.stack([o[:, 0] + o[:, 1] * w, o[:, 1] + o[:, 0] * w], 1)
    return o * .55 * adsr(M, d, a, .6, .92, r)[:, None] * (.35 + .65 * v)


def pizz(m, d=.5, v=.7, t60=None, br=1.):  # corde pincée
    f = hz(m); t60 = t60 or max(.25, 1.5 - (m - 36) * .022); M = n_(min(d + .4, t60 * 1.1)); L = int(SR / f) + 1; ex = lp(bruit(L), 700 + 5200 * v * br); ex -= ex.mean(); x = _ks(f, M, t60, .5 if f < 700 else .3, ex / (np.abs(ex).max() + 1e-9))
    x += bp(bruit(M), 1900, .8) * dec(M, .004) * .25 * v; x = x + bp(x, 230, 1.2) * .5; x *= env(M, (0, 1), (M / SR - .03, 1), (M / SR, 0)) if M > 2000 else 1
    return ste(x * .62 * (.35 + .65 * v))


def harpe(m, d=1.5, v=.6): return pizz(m, d, v, t60=max(.9, 3.4 - (m - 40) * .035), br=.75)


def marimba(m, d=.6, v=.7):
    f = hz(m); M = n_(.75); t = T(M); x = np.sin(PI2 * f * t) * dec(M, .19 * (330 / f) ** .4) + .32 * v * np.sin(PI2 * f * 3.93 * t) * dec(M, .045) + .1 * v * np.sin(PI2 * f * 9.2 * t) * dec(M, .014) + bp(bruit(M), 900, 1) * dec(M, .004) * .3
    return ste(x * .75 * (.35 + .65 * v))


def tinte(m, d=1.5, v=.6):  # glockenspiel
    f = hz(m); M = n_(1.9); t = T(M); x = sum(g * np.sin(PI2 * f * k * t + R.random()) * dec(M, q) for k, g, q in ((1, 1, .55), (2.756, .42 * v, .2), (5.404, .22 * v, .08), (8.93, .1 * v, .03)) if f * k < 17000)
    x[:n_(.0015)] *= np.linspace(0, 1, n_(.0015)); return ste(x * .5 * (.3 + .7 * v))


def cloche(m, d=3, v=.7):  # cloche à main, accordée à la douzième
    f = hz(m); M = n_(3.4); t = T(M); x = sum(g * np.sin(PI2 * f * k * (1 + e) * t + R.random() * 6) * dec(M, q) for k, g, q in ((1, 1, 1.05), (2, .22, .7), (3.0, .62, .5), (4.2, .2, .22), (5.43, .16 * v, .12), (6.8, .1 * v, .07)) for e in (0, .0011) if f * k < 17000)
    return ste((x * .3 + hp(bruit(M), 3000) * dec(M, .006) * .12) * (.3 + .7 * v))


def verre(m, d=3, v=.5, a=.5):  # verre frotté
    M = n_(d + 1.6); t = T(M); f = hz(m); o = np.zeros((M, 2))
    for i in range(3): o += ste(sum(g * np.sin(PI2 * f * k * 2 ** (R.normal(0, .02) / 12) * t + .35 * np.sin(PI2 * (3.6 + R.random()) * t) + R.random() * 6) for k, g in ((1, 1), (2.01, .16), (3.02, .1), (4.6, .04))) * (1 + .18 * np.sin(PI2 * (.7 + R.random()) * t + R.random() * 6)), i - 1)
    return o * .16 * adsr(M, d, a, 1, .9, .42)[:, None] * (.3 + .7 * v)


def basse(m, d, v=.8, br=1.):  # basse ronde
    M = n_(d + .1); f0 = hz(m); f = np.full(M, f0); e = np.exp(-T(M) / .16); x = lp(lp(saw(f, 0.) * .8 + pul(f, .5) * .5, 160 + f0 * 1.5 + 1700 * v * br * e, .9), 260 + f0 * 2 + 2400 * v * br * e, .7)
    x = fz(x * 1.3, 1.2) + .55 * np.sin(PI2 * f0 * T(M)); return ste(x * .62 * adsr(M, d, .004, .3, .8, .025) * (.4 + .6 * v))


def sub(m, d, v=.8, a=.01): M = n_(d + .3); return ste(fz(np.sin(PI2 * hz(m) * T(M)), 1.4) * .8 * v * adsr(M, d, a, .5, .85, .08))


def arpe(m, d=.12, v=.6, br=1.):  # petite note électronique
    M = n_(d + .28); f0 = hz(m); f = np.full(M, f0); x = lp(saw(f) * .6 + pul(f * 1.004, .3) * .6, f0 + (500 + 5200 * v * br) * np.exp(-T(M) / .07), 1.3); return ste(x * .7 * adsr(M, d, .003, .11, .35, .07) * (.35 + .65 * v))


def anche(m, d, v=.6):  # accordéon musette
    M = n_(d + .16); t = T(M); f0 = hz(m); x = np.zeros((M, 2))
    for i, det in enumerate((-.13, 0, .14)): f = np.full(M, f0 * 2 ** (det / 12)); x += ste(lp(pul(f, .22 + .05 * i), 2600 + f0 * 1.5, .7), (i - 1) * .4)
    return x * .4 * adsr(M, d, .03, .2, .85, .04)[:, None] * (1 + .06 * np.sin(PI2 * 5.6 * t))[:, None] * (.35 + .65 * v)


def siffle(m, d, v=.6):  # sifflement
    M = n_(d + .12); t = T(M); f = hz(m) * 2 ** ((-.9 * np.exp(-t / .018) + .22 * np.sin(PI2 * 5.8 * t) * np.clip((t - .12) / .2, 0, 1)) / 12); x = np.sin(np.cumsum(f) / SR * PI2) + bp(bruit(M), hz(m), 6) * .1; return ste(x * .4 * adsr(M, d, .025, .3, .9, .03) * (.4 + .6 * v))


# ---------- percussions : f(force) ----------
def caisse(v=.9): M = n_(.42); t = T(M); return ste(fz(np.sin(PI2 * (47 * t + 5.6 * (1 - np.exp(-t / .032)))) * np.exp(-t / .15) + bp(bruit(M), 3400, .8) * dec(M, .0035) * .5, 1.5) * .95 * v)
def claire(v=.8, r=.13): M = n_(.4); t = T(M); x = (np.sin(PI2 * (186 * t + 1.2 * (1 - np.exp(-t / .012)))) * .55 + np.sin(PI2 * 331 * t) * .3) * dec(M, .07) + hp(bruit(M), 1500) * dec(M, r) * .62 + bp(bruit(M), 4800, .8) * dec(M, .035) * .5; return ste(fz(x, 1.3) * .75 * v)
def clap(v=.8):
    M = n_(.4); o = np.zeros((M, 2))
    for c in (0, 1):
        e = np.zeros(M)
        for k, g in ((0, .7), (.011, .8), (.023, 1.)): i = n_(k + R.random() * .003); e[i:] += np.exp(-T(M - i) / (.007 if k < .02 else .075)) * g
        o[:, c] = bp(bruit(M), 1350, .9) * e
    return o * 1.5 * v
def charley(v=.5, r=.035): M = n_(r * 7 + .02); t = T(M); x = sum(np.sign(np.sin(PI2 * f * t + R.random() * 6)) for f in (2050, 3042, 3691, 4530, 5403, 6180)) / 6 + bruit(M) * .7; return ste(hp(hp(x, 7200), 6500) * dec(M, r) * .75 * v)
def secoue(v=.5, r=.03): M = n_(.12); return ste(hp(bp(bruit(M), 6800, .7), 4000) * env(M, (0, 0), (.018, 1), (.03, .7), (.12, 0)) * .9 * v)
def eclat(v=.8, r=1.1): # cymbale
    M = n_(r * 3.4); o = np.zeros((M, 2)); t = T(M); k = sum(np.sign(np.sin(PI2 * f * t)) for f in (811, 1203, 1777, 2531, 3407, 4513, 5231)) / 9
    for c in (0, 1): x = bruit(M) * .8 + k; o[:, c] = hp(x, 2600) * (.55 * dec(M, r * .3) + .45 * dec(M, r)) + hp(bruit(M), 7000) * dec(M, .05) * .4
    return o * .42 * v
def envers(d, v=.7): # cymbale à l'envers
    M = n_(d); x = np.stack([hp(bruit(M), 1800 + 3000 * T(M) / d) for _ in (0, 1)], 1); return x * (np.linspace(0, 1, M) ** 3)[:, None] * .4 * v
def tom(m=45, v=.8): M = n_(.6); t = T(M); f = hz(m); return ste(fz(np.sin(PI2 * (f * t + f * .035 * (1 - np.exp(-t / .035)))) * dec(M, .17) + lp(bruit(M), 1400) * dec(M, .012) * .8, 1.3) * .85 * v)
def taiko(v=.9, m=33): M = n_(1.2); t = T(M); f = hz(m); return ste(fz(np.sin(PI2 * (f * t + f * .05 * (1 - np.exp(-t / .05)))) * dec(M, .3) + .4 * np.sin(PI2 * f * 1.62 * t) * dec(M, .12) + lp(bruit(M), 900) * dec(M, .022) * 1.2, 1.6) * .95 * v)
def timbale(m, d=1., v=.8): M = n_(1.6); t = T(M); f = hz(m); return ste((sum(g * np.sin(PI2 * f * k * t + .5 * (1 - np.exp(-t / .03))) * dec(M, q) for k, g, q in ((1, 1, .5), (1.5, .6, .36), (1.98, .35, .26), (2.44, .2, .18))) + lp(bruit(M), 1100) * dec(M, .014) * .7) * .55 * v)
def bois(v=.6, m=84): M = n_(.14); t = T(M); f = hz(m); return ste((np.sin(PI2 * f * t) * dec(M, .018) + .5 * np.sin(PI2 * f * 1.53 * t) * dec(M, .01) + bp(bruit(M), f * 1.5, 1.5) * dec(M, .004)) * .7 * v)
def tic(v=.5, h=1.): M = n_(.05); return ste((bp(bruit(M), 3600 * h, 2.5) * dec(M, .0045) * 1.6 + np.sin(PI2 * 2350 * h * T(M)) * dec(M, .006) * .4) * v)
def sonnaille(v=.6, m=78): # clarine
    f = hz(m); M = n_(.7); t = T(M); return ste((sum(g * np.sin(PI2 * f * k * t + R.random() * 6) * dec(M, q) for k, g, q in ((1, 1, .13), (1.47, .7, .11), (2.09, .5, .08), (2.56, .4, .07), (3.35, .3, .05), (4.2, .2, .03))) + bp(bruit(M), 2600, 1) * dec(M, .006)) * .32 * v)
def boum(v=1., r=.9): # grand impact
    M = n_(r * 3.2); t = T(M); x = np.sin(PI2 * (31 * t + 3.4 * (1 - np.exp(-t / .07)))) * dec(M, r * .55); x = fz(x * 1.4, 1.5) + lp(bruit(M), 260) * dec(M, r * .3) * 1.6 + lp(bruit(M), 3000) * dec(M, .03) * .5; return ste(x * .8 * v)
def montee(d, v=.7, a=300, b=7000, note=None): # souffle qui grimpe
    M = n_(d); k = np.linspace(0, 1, M); o = np.zeros((M, 2))
    for c in (0, 1): o[:, c] = bp(bruit(M), a * (b / a) ** k, 1.4)
    if note: f = hz(note) * 2 ** (k ** 1.6 * 2); o += ste(lp(saw(f) + saw(f * 1.007), 500 + 5000 * k, 1) * .3)
    return o * (k ** 2.2)[:, None] * .75 * v
def souffle(d, v=.6, a=5000, b=250, q=1.): # souffle qui retombe
    M = n_(d); k = np.linspace(0, 1, M); o = np.stack([bp(bruit(M), a * (b / a) ** (k ** .7), q) for _ in (0, 1)], 1); return o * (np.sin(math.pi * np.clip(k, 0, 1) ** .55) ** 1.5)[:, None] * .6 * v
def vent(d, v=.5, c=520): # vent d'altitude
    M = n_(d); o = np.zeros((M, 2)); kn = max(4, int(d / .9)); x = np.linspace(0, kn - 1, M)
    for ch in (0, 1): L = np.interp(x, np.arange(kn), R.random(kn)); L = uniform_filter1d(L, n_(.5)); G = uniform_filter1d(np.interp(x, np.arange(kn), R.random(kn)), n_(.6)); o[:, ch] = bp(bruit(M), c * (.6 + 1.5 * L), 2.4) * (.25 + G) + bp(bruit(M), c * 3.1 * (.7 + L), 5) * G * .35
    return o * .9 * v
def grondement(d, v=.7): M = n_(d); x = lp(lp(bruit(M), 110), 160) * 7; m = uniform_filter1d(np.abs(lp(bruit(M), 9)) * 6, n_(.08)); return ste(x * m) * env(M, (0, 0), (d * .3, 1), (d * .6, .8), (d, 0))[:, None] * v
def craque(v=.5): # glace qui craque
    M = n_(.5); x = np.zeros(M)
    for _ in range(int(R.integers(4, 9))): i = int(R.integers(0, M // 2)); k = M - i; x[i:] += bp(bruit(k), 1800 + 4200 * R.random(), 3) * dec(k, .003 + .01 * R.random()) * R.random()
    M2 = n_(.35); t = T(M2); x[:M2] += np.sin(PI2 * (900 * t + 260 * (1 - np.exp(-t / .02)))) * dec(M2, .05) * .4; return ste(x * v)
def coeur(v=.8): # battement de cœur
    M = n_(.75); t = T(M); x = np.zeros(M)
    for a, g in ((0, 1), (.21, .72)): i = n_(a); u = T(M - i); x[i:] += g * np.sin(PI2 * (43 * u + 1.6 * (1 - np.exp(-u / .02)))) * np.exp(-u / .075)
    return ste(fz(x, 1.5) * v)


# ---------- effets ----------
def salle(rt, pre=.012, clair=1., seed=5):
    g = np.random.default_rng(seed); M = n_(rt * 1.25); o = np.zeros((M + n_(pre), 2)); t = np.arange(M) / SR
    for a, b, k, w in ((60, 250, 1.1, .8), (250, 1000, 1., 1.), (1000, 4000, .78, .9 * clair), (4000, 9000, .5, .6 * clair), (9000, 15000, .3, .35 * clair)):
        s = butter(2, [a, b], 'band', fs=SR, output='sos')
        for c in (0, 1): o[n_(pre):, c] += sosfilt(s, g.normal(0, 1, M)) * np.exp(-6.9 * t / (rt * k)) * w / math.sqrt((b - a) / 8000)
    o[n_(pre):] *= np.minimum(1, t / .02)[:, None] ** .5
    for k in range(9): i = n_(.006 + .062 * g.random()); o[i, int(g.integers(0, 2))] += g.choice([-1, 1]) * 9 * (1 - k * .08)
    return o / math.sqrt((o ** 2).sum() / 2)


SALLES = {}
def reverb(x, rt, **k):
    if not np.any(x): return x
    h = SALLES.setdefault((rt, tuple(k.items())), None)
    if h is None: h = SALLES[(rt, tuple(k.items()))] = salle(rt, **k)
    return np.stack([fftconvolve(x[:, c], h[:, c])[:len(x)] for c in (0, 1)], 1)


def _k(x):  # pondération K (sonie, ITU-R BS.1770)
    def bq(kind, G, Q, f):
        A = 10 ** (G / 40); w = PI2 * f / SR; al = math.sin(w) / (2 * Q); c = math.cos(w); s = math.sqrt(A)
        if kind == 'shelf': b = [A * ((A + 1) + (A - 1) * c + 2 * s * al), -2 * A * ((A - 1) + (A + 1) * c), A * ((A + 1) + (A - 1) * c - 2 * s * al)]; a = [(A + 1) - (A - 1) * c + 2 * s * al, 2 * ((A - 1) - (A + 1) * c), (A + 1) - (A - 1) * c - 2 * s * al]
        else: b = [(1 + c) / 2, -(1 + c), (1 + c) / 2]; a = [1 + al, -2 * c, 1 - al]
        return np.array(b) / a[0], np.array(a) / a[0]
    for z in (('shelf', 4., .7071752, 1500.), ('hp', 0, .5003270, 38.13547)): b, a = bq(*z); x = lfilter(b, a, x, axis=0)
    return x


def sonie(x):
    y = _k(x) ** 2; L = n_(.4); H = n_(.1); c = np.cumsum(np.vstack([np.zeros((1, 2)), y]), 0)
    if len(x) < L: z = np.array([y.mean(0).sum()])
    else: i = np.arange(0, len(x) - L + 1, H); z = ((c[i + L] - c[i]) / L).sum(1)
    l = -.691 + 10 * np.log10(z + 1e-12); k = l > -70
    if not k.any(): return -99.
    g = -.691 + 10 * np.log10(z[k].mean()) - 10; k &= l > g; return float(-.691 + 10 * np.log10(z[k].mean()))


def limite(x, plaf=.89):
    p = np.abs(x).max(1); L = n_(.004); g = np.minimum(1, plaf / np.maximum(p, 1e-9)); g = minimum_filter1d(g, 2 * L + 1); g = uniform_filter1d(g, L); 
    e = np.empty_like(g); a = math.exp(-1 / (.09 * SR)); return x * _relache(g, a)[:, None]


@nb.njit(cache=True, fastmath=True)
def _relache(g, a):
    o = np.empty(len(g)); y = 1.
    for i in range(len(g)): y = g[i] if g[i] < y else 1 - (1 - y) * a if 1 - (1 - y) * a < g[i] else g[i]; o[i] = y
    return o


# ---------- mixage ----------
class Piste:
    # Des bus (batterie, basse, cuivres…) dont on règle la sonie au mixage : sans oreille, c'est la mesure qui équilibre.
    def __init__(s, d, bpm=120., t0=0., sig=4):
        s.d = d; s.n = n_(d + 4); s.b = {}; s.rv = {}; s.ec = {}; s.kk = []; s.bt = 60 / bpm; s.t0 = t0; s.sig = sig; s.mem = {}
    def t(s, b): return s.t0 + b * s.bt  # temps musical -> secondes
    def pose(s, bus, t, x, g=1., pan=0., rev=.18, echo=0.):  # t en secondes
        i = n_(t); x = x * g
        if pan: x = np.stack([x[:, 0] * math.cos(max(0, pan) * 1.4), x[:, 1] * math.cos(min(0, pan) * 1.4)], 1)
        if i < 0: x = x[-i:]; i = 0
        k = min(len(x), s.n - i)
        if k <= 0: return
        for D, q in ((s.b, 1.), (s.rv, rev), (s.ec, echo)):
            if q: 
                if bus not in D: D[bus] = np.zeros((s.n, 2))
                D[bus][i:i + k] += x[:k] * q
    def j(s, f, *a, var=3, **k):  # joue un instrument en gardant quelques variantes en mémoire
        key = (f.__name__, a, tuple(sorted(k.items())), int(R.integers(0, var)))
        if key not in s.mem: s.mem[key] = f(*a, **k)
        return s.mem[key]
    def joue(s, bus, f, notes, v=.7, g=1., pan=0., rev=.18, echo=0., tenue=.92, b0=0., acc_=None, **k):  # notes : [(temps, durée, note)], en temps musicaux
        for i, (b, d, m) in enumerate(notes): s.pose(bus, s.t(b0 + b), s.j(f, m, round(d * s.bt * tenue, 4), (acc_[i % len(acc_)] * v if acc_ else v), **k), g, pan, rev, echo)
    def accord(s, bus, f, b, d, ms, v=.7, g=1., rev=.2, echo=0., tenue=.95, ecart=.35, **k):
        for i, m in enumerate(ms): s.pose(bus, s.t(b), s.j(f, m, round(d * s.bt * tenue, 4), v, **k), g / math.sqrt(len(ms)) * 1.3, (i / max(1, len(ms) - 1) * 2 - 1) * ecart, rev, echo)
    def rythme(s, bus, f, motif, b0, nb, pas=.25, v=.8, g=1., pan=0., rev=.08, echo=0., swing=0., **k):  # motif : 'x..o' (x fort, o doux, - très doux)
        L = len(motif)
        for i in range(int(round(nb / pas))):
            c = motif[i % L]
            if c in '. ': continue
            q = {'x': 1., 'X': 1.15, 'o': .62, '-': .36}[c] * v; t = max(0, s.t(b0 + (i + (swing if i % 2 else 0)) * pas) + R.normal(0, .0018))
            s.pose(bus, t, s.j(f, round(q, 2), **k), g, pan, rev, echo)
            if f is caisse: s.kk.append(t)
    def mix(s, niv, rt=2.2, delai=None, pompe=(), clair=1., fb=.42, colle=2.2, air=.5, creux=.22):  # niv : bus -> sonie visée
        o = np.zeros((s.n, 2)); rv = np.zeros((s.n, 2)); ec = np.zeros((s.n, 2)); s.sol = {}
        duck = np.ones(s.n)
        for t in s.kk: i = n_(t); k = min(n_(.26), s.n - i); duck[i:i + k] = np.minimum(duck[i:i + k], 1 - .5 * np.exp(-T(k) / .075)) if k > 0 else duck[i:i + k]
        for bus, x in s.b.items():
            l = sonie(x[:n_(s.d)]); q = 10 ** ((niv.get(bus, -20) - l) / 20) if l > -90 else 0; d = duck[:, None] if bus in pompe else 1; o += x * q * d; s.sol[bus] = round(l, 1)
            if bus in s.rv: rv += s.rv[bus] * q * d
            if bus in s.ec: ec += s.ec[bus] * q
        if np.any(ec): a, b = _echo(ec[:, 0], ec[:, 1], n_(delai or s.bt * .75), fb, .32); e = np.stack([hp(a, 250), hp(b, 250)], 1); o += e; rv += e * .3
        w = reverb(rv, rt, clair=clair); o += np.stack([hp(w[:, 0], 170), hp(w[:, 1], 170)], 1)
        o = np.stack([hp(y, 27) - bp(y, 400, .7) * creux + hp(y, 2800) * air for y in (o[:, 0], o[:, 1])], 1)  # moins de médium qui bouche, plus d'air en haut
        e = np.sqrt(np.maximum(0, uniform_filter1d((o ** 2).mean(1), n_(.012)))); th = np.sqrt(np.mean(o ** 2)) * 1.5 + 1e-9
        s.o = o * _comp(e, th, colle, 1 - math.exp(-1 / (.018 * SR)), 1 - math.exp(-1 / (.16 * SR)))[:, None]; return s
    def sort(s, nom, lufs, fin=None, fondu=.05, deb=0., zone=None, dos='.', kb=96):  # zone : partie sur laquelle on mesure la sonie
        fin = fin or s.d; x = s.o[:n_(fin)].copy(); k = n_(fondu); x[-k:] *= (np.cos(np.linspace(0, math.pi, k)) * .5 + .5)[:, None]
        if deb: k = n_(deb); x[:k] *= np.linspace(0, 1, k)[:, None]
        a, b = zone or (0, fin); z = slice(n_(a), n_(b))
        for _ in range(4): x = fz(x * 10 ** ((lufs - sonie(x[z])) / 20), .55) if _ == 0 else limite(x * 10 ** ((lufs - sonie(x[z])) / 20))
        w = (np.clip(x, -1, 1) * 32767).astype('<i2').tobytes(); f = os.path.join(dos, nom + '.mp3')
        subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', '-f', 's16le', '-ar', str(SR), '-ac', '2', '-i', '-', '-c:a', 'libmp3lame', '-b:a', f'{kb}k', '-joint_stereo', '1', '-map_metadata', '-1', f], input=w, check=True)
        s.x = x; return f"{nom:16s} {fin:6.2f} s  sonie {sonie(x[z]):6.1f}  pic {20 * math.log10(np.abs(x).max() + 1e-9):5.1f} dB  {os.path.getsize(f) // 1024:4d} Ko  bus {s.sol}"
