# contrôle à la mesure : équilibre grave/aigu, largeur stéréo, crêtes, instants forts, raccord des boucles
import sys, subprocess, numpy as np
from atelier import SR, sonie, n_
from scipy.signal import butter, sosfilt, resample_poly
D = 'sortie/'; B = [63, 125, 250, 500, 1000, 2000, 4000, 8000]
def lit(n): return np.frombuffer(subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', D + n + '.mp3', '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True, check=True).stdout, '<f4').reshape(-1, 2).astype(float)
REP = {'generique': [.14, .965, 1.79, 3.44, 10.04], 'candidats': [.37], 'rapide-reponses': [0, 2.3, 22.3], 'rapide-resultat': [.2, 1.9, 3.3, 4.7], 'rapide-gagnant': [0, 1.65], 'installe': [0, 1.5, 4.5, 6.5, 8.5], 'pyramide': [.7, 12.46], 'jokers': [.2, 1.9, 3.6, 5.3], 'ok1500': [.02, 6.62], 'ok48000': [.02, 6.62], 'vote': [0, 14.1], 'pub': [.41, 2.06], 'appel': [45.], 'fin': [.02, 31.37]}
BOU = {'candidats': (26.4, 28.42), 'rapide-question': (8, 10), 'q1500': (35.556, 37.0), 'q3000': (36.571, 38.4), 'q12000': (34.02, 35.6), 'q48000': (33.333, 35.4), 'q100000': (32.727, 34.4), 'q1000000': (36, 38.4), 'ok1500': (8, 24.4), 'ok3000': (8, 20.1), 'ok12000': (8, 20.1), 'ok48000': (8, 24.8), 'ok72000': (8, 21.1)}
def attaques(x):
    y = np.abs(x).max(1); h = 220; e = np.sqrt(np.add.reduceat(y ** 2, np.arange(0, len(y), h)) / h); g = np.maximum(0, np.diff(np.log(e + 1e-4), prepend=np.log(1e-4))); return g, h
if __name__ == '__main__':
    import os
    L = sys.argv[1:] or sorted(f[:-4] for f in os.listdir(D) if f.endswith('.mp3'))
    for n in L:
        x = lit(n); m = x.mean(1); tot = (x ** 2).mean() + 1e-12; o = []
        for f in B: s = butter(3, [f / 2 ** .5, min(f * 2 ** .5, SR * .49)], 'band', fs=SR, output='sos'); o.append(10 * np.log10((sosfilt(s, x, axis=0) ** 2).mean() / tot + 1e-9))
        co = np.corrcoef(x[:, 0], x[:, 1])[0, 1]; t = f"{n:16s} {len(x)/SR:6.2f}s {sonie(x):6.1f} LUFS pic {20*np.log10(np.abs(x).max()):5.1f}  " + ' '.join(f'{v:4.0f}' for v in o) + f'  corr {co:.2f}'
        if n in REP:
            g, h = attaques(x); r = []
            for a in REP[n]: i = int(a * SR / h); z = g[max(0, i - 14):i + 15]; r.append(f"{a:.2f}:{(max(0, i - 14) + z.argmax()) * h / SR - a:+.3f}")
            t += '  | ' + ' '.join(r)
        if n in BOU:
            P, E = BOU[n]; k = n_(.9); e = n_(E); q = n_(P); a = x[e - k:e]; b = x[e - q - k:e - q] if e - q - k >= 0 else None
            t += f"  | boucle {P}/{E} fichier {len(x)/SR:.2f}" + (f" écart {sonie(a) - sonie(b):+.1f} LU" if b is not None and len(a) == len(b) else ' raccord trop tôt')
        print(t)
