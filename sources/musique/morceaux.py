# Les musiques du Sommet, composées pour le jeu : une ascension. Thème en ré lydien (le « fa de cor des Alpes »),
# et des nappes de question qui changent avec l'altitude : le sentier, la forêt, la paroi, le glacier, l'arête, le sommet.
# Usage : python3 morceaux.py [dossier] [nom…]      chaque instant est calé sur les étapes du jeu (game.js)
import sys
from atelier import *

THA = 'D4:.75 A4:.75 F#4:.5 A4:1.5 D5:.5 | C#5:.75 B4:.75 G#4:.5 E4:1.5 F#4:.5 | G4:.75 B4:.75 D5:.5 B4:1.5 A4:.5 | A4:1 B4:.5 C#5:.5 E5:2'
THB = 'D5:.75 F#5:.75 D5:.5 B4:1.5 D5:.5 | E5:.75 D5:.75 B4:.5 G#4:1.5 B4:.5 | D5:1 E5:1 G5:1 E5:1 | F#5:4'
C = {k: acc(v) for k, v in {'D': 'A3 D4 F#4 A4', 'E/D': 'B3 E4 G#4 B4', 'E': 'B3 E4 G#4 B4', 'G': 'B3 D4 G4 B4', 'A': 'A3 C#4 E4 A4', 'Bm': 'B3 D4 F#4 B4', 'F#m': 'A3 C#4 F#4 A4', 'E/G#': 'G#3 B3 E4 G#4', 'E/B': 'B3 E4 G#4 B4', 'A/C#': 'C#4 E4 A4 C#5',
     'Dm': 'A3 D4 F4 A4', 'Bb': 'Bb3 D4 F4 Bb4', 'Gm': 'Bb3 D4 G4 Bb4', 'C': 'C4 E4 G4 C5', 'A7': 'A3 C#4 G4 A4', 'Eb': 'Bb3 Eb4 G4 Bb4', 'F': 'A3 C4 F4 A4', 'Dm7': 'A3 C4 F4 A4', 'Em': 'B3 E4 G4 B4', 'B': 'B3 D#4 F#4 B4', 'F#': 'A#3 C#4 F#4 A#4', 'C#m': 'C#4 E4 G#4 C#5'}.items()}
RC = {'D': 'D2', 'E/D': 'D2', 'E': 'E2', 'G': 'G1', 'A': 'A1', 'Bm': 'B1', 'F#m': 'F#2', 'E/G#': 'G#1', 'E/B': 'B1', 'A/C#': 'C#2', 'Dm': 'D2', 'Bb': 'Bb1', 'Gm': 'G1', 'C': 'C2', 'A7': 'A1', 'Eb': 'Eb2', 'F': 'F1', 'Dm7': 'D2', 'Em': 'E2', 'B': 'B1', 'F#': 'F#1', 'C#m': 'C#2'}
RC = {k: N(v) for k, v in RC.items()}
GA = [('D', 4), ('E/D', 4), ('G', 4), ('A', 4)]; GB = [('Bm', 4), ('E', 4), ('G', 2), ('A', 2), ('D', 4)]
BPM = 60 / .4125  # le tempo de l'émission : un temps dure 0,4125 s


def suite(g, b0=0.):  # grille -> (temps, durée, accord)
    for k, d in g: yield b0, d, k; b0 += d
def tr(s, k): return [(b, d, m + k) for b, d, m in (ligne(s) if isinstance(s, str) else s)]
def trg(g, k): return g, k


# ---------- éléments d'orchestre ----------
def croches(p, g, b0, v=.75, motif=(0, 0, 12, 0, 0, 12, 0, 12), k=0, pas=.5, f=basse, bus='bas', **kw):
    for b, d, c in suite(g, b0):
        for i in range(int(round(d / pas))): p.pose(bus, p.t(b + i * pas), p.j(f, RC[c] + k + motif[(int(round((b - b0) / pas)) + i) % 8], round(pas * p.bt * .86, 4), round(v * (1 if i % 2 == 0 else .8), 2), **kw), rev=.03)
def tapis(p, g, b0, f=cordes, v=.5, k=0, bus='cor', rev=.3, **kw):
    for b, d, c in suite(g, b0): p.accord(bus, f, b, d, [m + k for m in C[c]], v, rev=rev, tenue=1.02, ecart=.6, **kw)
def perles(p, g, b0, f=arpe, v=.5, k=12, motif=(0, 2, 1, 3, 2, 1, 3, 2), pas=.25, bus='arp', rev=.2, echo=.2, br=None, d_=.8):
    n = 0
    for b, d, c in suite(g, b0):
        for i in range(int(round(d / pas))):
            kw = {} if br is None else {'br': round(br(b - b0 + i * pas), 1)}; m = C[c][motif[n % len(motif)] % 4] + 12 * (motif[n % len(motif)] // 4) + k
            p.pose(bus, p.t(b + i * pas), p.j(f, m, round(pas * p.bt * d_, 4), round(v * (1 if n % 4 == 0 else .75), 2), **kw), pan=.45 * math.sin(n * .9), rev=rev, echo=echo); n += 1
def coups(p, g, b0, motif=(0, .75, 1.5), d=.42, v=.8, k=0, bus='cui', f=cuivre, rev=.22, **kw):  # accords plaqués en 3-3-2
    for b, dd, c in suite(g, b0):
        for m in motif:
            if m < dd: p.accord(bus, f, b + m, d, [x + k for x in C[c]], v, rev=rev, **kw)
def plein(p, b0, nb, v=.8, haut=1., fut='x...x...x...x..o', cl='....x.......x...', ch='o-X-o-X-o-X-o-Xo'):
    p.rythme('bat', caisse, fut, b0, nb, v=v); p.rythme('bat', claire, cl, b0, nb, v=v * .9, rev=.14); p.rythme('bat', clap, cl, b0, nb, v=v * .55, rev=.2); p.rythme('cym', charley, ch, b0, nb, v=.55 * haut, pan=.25); p.rythme('cym', secoue, 'x-o-x-o-', b0, nb, v=.4 * haut, pan=-.35)
def roulement(p, b0, nb, v0=.2, v1=.9, pas=.125, f=claire, bus='bat', rev=.15, **k):
    n = int(round(nb / pas))
    for i in range(n): p.pose(bus, p.t(b0 + i * pas), p.j(f, round((v0 + (v1 - v0) * (i / n) ** 1.6) * (1 if i % 2 == 0 else .8), 1), **k), rev=rev)
def rtimb(p, b0, nb, m, v0=.15, v1=.8, pas=.125):
    n = int(round(nb / pas))
    for i in range(n): p.pose('per', p.t(b0 + i * pas), p.j(timbale, m, 1., round(v0 + (v1 - v0) * (i / n) ** 1.7, 1)), .8, rev=.3)
def impact(p, b, v=1., m=26, cy=1.): 
    t = p.t(b); p.pose('fx', t, boum(v), rev=.12); p.pose('per', t, timbale(m + 12, 1, v), rev=.35); 
    if cy: p.pose('cym', t, eclat(v * cy, 1.3), rev=.15)


def descente(p, t, d=5.8):  # les lumières retombent : cascade de harpe, du majeur vers le mineur, et un souffle
    ha = acc('D6 C#6 A5 G#5 F#5 E5 D5 C#5 A4 G#4 F#4 E4 D4 C4 A3 G3 F3 D3 C3 A2 F2 D2')
    for i, m in enumerate(ha): p.pose('des', t + d * .84 * (i / len(ha)) ** .92, p.j(harpe, m, 1.6, round(.75 - .015 * i, 2)), pan=.5 * math.sin(i * .7), rev=.45, echo=.25)
    n = n_(d); k = np.linspace(0, 1, n)
    for m, a in ((62, 26), (69, 31), (74, 38)): f = hz(1) * 0 + 440 * 2 ** ((m - (m - a) * k ** 1.5 - 69) / 12); x = lp(saw(f) + saw(f * 1.006), 300 + 2600 * (1 - k) ** 1.5, .8); p.pose('des', t, ste(x) * env(n, (0, 0), (.25, .5), (d * .7, .35), (d, 0))[:, None] * .3, rev=.4)
    p.pose('fx', t, souffle(d, .55), .8, rev=.2); p.pose('fx', t + d * .86, boum(.55, .9), rev=.25)
def camp(p, t, n):  # le camp de base : nappe grave, braises, cœur calme (boucle de 8 s)
    for i in range(n):
        a = t + 8 * i
        if a > p.d + .5: break
        for m, v in ((38, .45), (45, .4), (53, .25)): p.pose('cam', a, p.j(nappe, m, 8., v, br=.5, a=1., r=.9), .8, rev=.25)
        for u in (0, 2, 4, 6): p.pose('cam', a + u, p.j(coeur, .5), .9, rev=.08)
        for u, m in ((1.0, 74), (1.5, 81), (5., 77), (5.5, 76)): p.pose('cam', a + u, p.j(tinte, m, 1., .4), .5, rev=.6, echo=.4)
        for u in (.7, 2.6, 3.1, 4.9, 6.8): p.pose('cam', a + u + .02 * R.random(), p.j(tic, .25, .7), .6, pan=R.uniform(-.6, .6), rev=.4)
def victoire(p, th, g, b0=0., k=0, ch=0., v=.9, bat=True):  # le thème à pleine voix
    p.joue('cui', cuivre, tr(th, 12 + k), v, .85, b0=b0, rev=.28, echo=.12, br=1.15, n=3); p.joue('cui', cuivre, tr(th, k), v, .9, b0=b0, rev=.25); p.joue('mel', tinte, tr(th, 24 + k), .6, b0=b0, rev=.4)
    coups(p, g, b0, v=v * .8, k=k); tapis(p, g, b0, v=.6, k=k + 12); tapis(p, g, b0, v=.5, k=k); croches(p, g, b0, k=k)
    if ch: tapis(p, g, b0, f=choeur, v=ch, k=k, bus='cho', rev=.4)
    if bat: plein(p, b0, sum(d for _, d in g))


# ---------- ouverture ----------
def generique():  # trois mots, seize marches, le logo au temps 24, relais au temps 32
    p = Piste(15.4, BPM, .14)
    for b, c, ba in ((0, 'D3 A3 D4 A4 D5', 26), (2, 'E3 B3 E4 G#4 B4', 26), (4, 'G3 D4 G4 B4 D5', 26), (6, 'A3 E4 A4 C#5 E5', 33)):
        p.accord('cui', cuivre, b, 1.15, acc(c), .78 + .03 * b, rev=.35, echo=.15); p.pose('bas', p.t(b), basse(ba + 12, .75, .9)); impact(p, b, .9, ba, .8)
        for i, m in enumerate(acc('D6 A5 F#5 D5')): p.pose('mel', p.t(b + 1 + i * .25), p.j(tinte, m + (2 if b == 2 else 0), 1., .5), rev=.5, echo=.4)
    perles(p, [('D', 2), ('E/D', 2), ('G', 2), ('A', 2)], 0, v=.5, br=lambda b: .3 + b * .1); p.joue('cor', trem, [(0, 8, 74), (0, 8, 81)], .35, rev=.3)
    p.rythme('cym', charley, 'o-x-', 2, 6, v=.45); p.pose('fx', p.t(4.), montee(4 * p.bt, .75, note=50), rev=.2); roulement(p, 6.5, 1.5, .25, .9)
    for i, m in enumerate((50, 50, 47, 47, 45, 43)): p.pose('per', p.t(6.5 + i * .25), tom(m, .7), pan=.4 - i * .16, rev=.2)
    g = [('D', 2), ('E', 2), ('F#m', 2), ('E/G#', 2), ('A', 2), ('E/B', 2), ('A/C#', 2), ('E/D', 2)]; esc = acc('D4 E4 F#4 G#4 A4 B4 C#5 D5 E5 F#5 G#5 A5 B5 C#6 D6 E6')
    plein(p, 8, 14, .85); croches(p, g, 8, .8); perles(p, g, 8, v=.6, br=lambda b: .6 + b * .05); tapis(p, g, 8, v=.55, k=12); impact(p, 8, .8, 26, .9)
    for i, m in enumerate(esc):
        b = 8 + i; v = .62 + .022 * i; p.pose('cui', p.t(b), cuivre(m, .27, v, br=1.1), rev=.25, echo=.18); p.pose('cui', p.t(b), cuivre(m - 12, .27, v), .8, rev=.2); p.pose('mel', p.t(b), p.j(cloche, m + 12, 2, round(v, 1)), .9, rev=.4); p.pose('mel', p.t(b), p.j(tinte, m + 12, 1, round(v, 1)), .7, rev=.3)
        p.pose('per', p.t(b), p.j(timbale, 38 if i % 2 == 0 else 45, 1, round(.35 + .03 * i, 1)), .7, rev=.2)
    roulement(p, 18, 5.4, .15, 1., .25); roulement(p, 22, 1.4, .5, 1., .125); p.pose('fx', p.t(18), montee(5.5 * p.bt, 1., note=50), rev=.15); p.pose('fx', p.t(20.5), envers(3 * p.bt, 1.), rev=.1)
    gl = [('D', 4), ('G', 2), ('A', 2)]; impact(p, 24, 1.15, 26, 1.2); p.pose('fx', p.t(24), eclat(.9, 1.8), rev=.3)
    p.joue('cui', cuivre, ligne('D5:.75 A5:.75 F#5:.5 A5:1.5 D6:.5 | B5:.75 A5:.75 G5:.5 E5:1 A5:1'), .95, b0=24, rev=.3, echo=.15, br=1.2); p.joue('cui', cuivre, ligne('D4:.75 A4:.75 F#4:.5 A4:1.5 D5:.5 | B4:.75 A4:.75 G4:.5 E4:1 A4:1'), .9, b0=24, rev=.25)
    p.accord('cui', cuivre, 24, 3.6, acc('D3 A3 D4 F#4'), .85, rev=.3); p.accord('cui', cuivre, 28, 1.8, acc('G3 B3 D4 G4'), .8, rev=.3); p.accord('cui', cuivre, 30, 1.9, acc('A3 C#4 E4 A4'), .85, rev=.3); p.pose('bas', p.t(24), basse(26, 1.5, 1.)); croches(p, gl, 24, .8)
    tapis(p, gl, 24, v=.7, k=12); tapis(p, gl, 24, f=choeur, v=.7, bus='cho', rev=.4); perles(p, gl, 24, v=.6); plein(p, 24, 7, .9); rtimb(p, 30, 2, 45, .3, .9); roulement(p, 31, 1, .4, .9)
    for i, m in enumerate(acc('D7 A6 F#6 D6 A6 F#6 D6 A5')): p.pose('mel', p.t(24 + i * .25), p.j(cloche, m, 2, .6), rev=.5, echo=.4)
    impact(p, 32, .7, 26, .8); p.accord('cui', cuivre, 32, 1.5, acc('D3 A3 D4 F#4 A4'), .7, rev=.4)
    p.mix({'bat': -16.5, 'cym': -25, 'bas': -18, 'cui': -14.5, 'cor': -23, 'arp': -25, 'mel': -22, 'per': -21, 'fx': -20, 'cho': -24}, 2.4, pompe=('bas', 'cor', 'arp', 'cho')); return p.sort('generique', -12.5, 15.2, .8, dos=DOS)


def candidats():  # boucle de seize mesures, une levée de 0,37 s avant le premier temps
    p = Piste(29.4, BPM, .37); GC = [('Bm', 4), ('G', 4), ('D', 4), ('A', 4)]
    roulement(p, -.75, .75, .5, .9, .25)
    def corps(b0):
        impact(p, b0, .75, 26, .8); plein(p, b0, 31, .8); plein(p, b0 + 32, 16, .6, .8, 'x.....x.x.......', '....x.......x...'); plein(p, b0 + 48, 14, .8); roulement(p, b0 + 60, 4, .15, .85, .25)
        croches(p, GA + GB, b0, .8); croches(p, GC, b0 + 32, .7, (0, 7, 12, 7, 0, 7, 12, 14)); croches(p, GC, b0 + 48, .8)
        p.joue('cui', cuivre, ligne(THA), .72, b0=b0, rev=.25, echo=.12); p.joue('cui', cuivre, tr(THA, -12), .6, .6, b0=b0, rev=.2); p.joue('cui', cuivre, ligne(THB), .78, b0=b0 + 16, rev=.25, echo=.12); p.joue('cui', cuivre, tr(THB, -12), .65, .7, b0=b0 + 16, rev=.2)
        coups(p, GA + GB, b0, (.5, 1.25, 2.5, 3.25), .3, .55, bus='gui', f=pizz, rev=.1); tapis(p, GB, b0 + 16, v=.5, k=12); tapis(p, GC + GC, b0 + 32, v=.45); perles(p, GA + GB, b0, v=.4, br=lambda b: .5 + .3 * math.sin(b * .2)); perles(p, GC + GC, b0 + 32, f=marimba, v=.6, k=0, motif=(0, 1, 2, 3, 2, 3, 1, 2), pas=.5, bus='mel', rev=.2, echo=.25)
        p.joue('cor2', cor, ligne('B3:2 F#4:2 | D4:3 B3:1 | A3:2 F#4:2 | E4:4'), .75, b0=b0 + 32, rev=.4, echo=.35); p.joue('cor2', cor, ligne('F#4:2 B4:2 | D5:3 B4:1 | A4:2 F#4:1 A4:1 | C#5:4'), .8, b0=b0 + 48, rev=.4, echo=.35); p.joue('mel', tinte, ligne('r:2 F#6:.5 D6:.5 r:1 | r:2 G6:.5 D6:.5 r:1 | r:2 A6:.5 F#6:.5 r:1 | r:2 C#6:.5 E6:.5 A6:1'), .5, b0=b0 + 48, rev=.4, echo=.3)
        p.pose('fx', p.t(b0 + 28), souffle(1.6, .4), rev=.2); p.pose('fx', p.t(b0 + 60), montee(4 * p.bt, .7), rev=.15)
    corps(0); corps(64)
    p.mix({'bat': -17, 'cym': -26, 'bas': -18.5, 'cui': -17, 'cor': -24, 'cor2': -20, 'arp': -26, 'gui': -24, 'mel': -23, 'per': -26, 'fx': -26}, 1.8, pompe=('bas', 'cor', 'arp')); return p.sort('candidats', -14, 28.6, .15, dos=DOS)


# ---------- question de rapidité ----------
def rapide_question():  # boucle de 8 s à 120 : pizzicati et tic-tac
    p = Piste(10.4, 120, 0); G = [('Dm', 4), ('Dm', 4), ('Bb', 4), ('A7', 4)]
    def corps(b0):
        p.rythme('tic', bois, 'x...', b0, 16, .25, .55, m=86, rev=.2); p.rythme('tic', bois, '..x.', b0, 16, .25, .4, m=81, rev=.2); p.rythme('tic', tic, 'o-o-', b0, 16, .25, .4, rev=.1)
        for b, d, c in suite(G, b0):
            for i, (o, q) in enumerate(((0, .9), (.75, .6), (1.5, .8), (2.5, .7), (3.25, .6), (3.5, .7))): p.pose('piz', p.t(b + o), p.j(pizz, RC[c] + (0, 0, 7, 12, 10, 7)[i], .4, q), rev=.2)
            p.accord('spi', spic, b + 1, .3, [m for m in C[c][:3]], .5); p.accord('spi', spic, b + 3, .3, [m for m in C[c][:3]], .55)
        p.joue('cor2', cor, ligne('D4:.75 A4:.75 F4:.5 A4:2 | r:4 | D4:.75 F4:.75 Bb4:.5 A4:2 | G4:1 E4:1 C#4:2'), .5, b0=b0, rev=.45, echo=.4); p.rythme('bat', taiko, 'x.......o.......', b0, 16, .25, .6, rev=.3); p.pose('cor', p.t(b0), p.j(trem, 74, 8., .3), rev=.3); p.pose('cor', p.t(b0), p.j(trem, 81, 8., .25), rev=.3)
    corps(0); corps(16)
    p.mix({'tic': -27, 'piz': -20, 'spi': -24, 'cor2': -23, 'cor': -29, 'bat': -24}, 1.6); return p.sort('rapide-question', -17.5, 10.2, .1, dos=DOS)


def rapide_reponses():  # 2,3 s d'élan, puis vingt secondes de course
    p = Piste(25, 120, 2.3); G = [('Dm', 8), ('Bb', 8), ('Gm', 8), ('A7', 8), ('Dm', 4), ('A7', 4)]
    for i, c in enumerate(('D3 A3 D4 F4', 'E3 A3 E4 G4', 'F3 C4 F4 A4', 'A3 C#4 G4 A4')): t = i * .575; p.accord('cui', cuivre, p_b(p, t), .7, acc(c), .7 + .07 * i, rev=.25); p.pose('per', t, timbale(38 + (0, 2, 3, 7)[i], 1, .8), rev=.3); p.pose('fx', t, boum(.5 + .1 * i, .5), rev=.1)
    p.pose('fx', 0, montee(2.25, .7), rev=.1); impact(p, 0, .9, 26, .9)
    p.rythme('bat', caisse, 'x...', 0, 40, v=.75); p.rythme('bat', claire, '....x...', 8, 24, v=.5, rev=.15); p.rythme('bat', claire, '..x...x.', 32, 6, v=.5, rev=.15); p.rythme('cym', charley, 'x-o-', 8, 32, v=.45); p.rythme('cym', secoue, 'xooo', 16, 24, v=.4)
    p.rythme('tic', bois, 'x...', 0, 40, v=.55, m=88, rev=.15); p.rythme('tic', bois, '..x.', 0, 40, v=.45, m=83, rev=.15); p.rythme('tic', tic, 'xoxo', 24, 16, .25, .5)
    croches(p, G, 0, .75, (0, 0, 12, 0, 0, 12, 0, 10)); perles(p, G, 0, v=.55, br=lambda b: .35 + b * .02); perles(p, G[2:], 16, f=spic, v=.6, k=0, bus='spi', echo=0)
    for i, (a, b) in enumerate(((62, 69), (62, 70), (62, 70), (64, 69), (65, 74), (67, 73))): p.accord('cor', trem, sum(x[1] for x in G[:i]), G[i][1], [a + 12, b + 12], .3 + .08 * i, rev=.3)
    p.joue('cor2', cor, ligne('r:8 | F4:.75 D4:.75 Bb3:.5 D4:2 r:4 | G4:.75 Bb4:.75 D5:.5 Bb4:2 r:4 | A4:.75 C#5:.75 E5:.5 G5:2 E5:4'), .7, rev=.35, echo=.3)
    roulement(p, 36, 4, .15, .95, .125); rtimb(p, 36, 4, 45, .2, .9); p.pose('fx', p.t(33), montee(7 * p.bt, 1., note=50), rev=.1)
    impact(p, 40, 1.1, 26, 1.1); p.accord('cui', cuivre, 40, 1.1, acc('D3 A3 D4 A4 D5'), .95, rev=.4, echo=.2)
    p.mix({'cui': -18, 'per': -22, 'fx': -21, 'bat': -18, 'cym': -27, 'tic': -25, 'bas': -19, 'arp': -22, 'spi': -22, 'cor': -23, 'cor2': -21}, 1.7, pompe=('bas', 'arp', 'cor')); return p.sort('rapide-reponses', -14, 24.4, .9, dos=DOS)
def p_b(p, t): return (t - p.t0) / p.bt


def rapide_resultat():  # quatre accords (0,2 / 1,9 / 3,3 / 4,7), puis la révélation à 6,5
    p = Piste(7.4, 120, 0)
    for i, (t, c, b) in enumerate(((.2, 'D4 A4 F5', 38), (1.9, 'F4 C5 A5', 41), (3.3, 'G4 D5 Bb5', 43), (4.7, 'A4 E5 G5 C#6', 45))):
        x = acc(c); p.accord('acc', cloche, p_b(p, t), 3, x, .7, rev=.45); p.accord('acc', pizz, p_b(p, t), 2, [m - 12 for m in x], .8, rev=.3); p.accord('cui', cuivre, p_b(p, t), 1.6, [m - 12 for m in x], .42 + .08 * i, rev=.35); p.pose('fx', t, boum(.55 + .1 * i, .6), rev=.2); p.pose('bas', t, basse(b - 12 if b > 40 else b, 1., .7)); p.pose('fx', t, souffle(1., .3), rev=.3)
    for i in range(13): p.pose('tic', i * .5, bois(.4 + .02 * i, 86 if i % 2 == 0 else 81), rev=.25)
    p.accord('cor', trem, 0, 9.4, acc('D4 A4'), .35, rev=.3); p.accord('cor', trem, 9.4, 3.6, acc('E4 G4 C#5 A5'), .6, a=.4, rev=.3); rtimb(p, 9.6, 3.4, 45, .1, .9); roulement(p, 11, 2, .1, .8, .125); p.pose('fx', 4.9, montee(1.6, .8, note=57), rev=.1)
    p.mix({'acc': -19, 'cui': -20, 'fx': -21, 'bas': -21, 'tic': -28, 'cor': -23, 'per': -21, 'bat': -23}, 2.); return p.sort('rapide-resultat', -16, 6.75, .22, dos=DOS)


def rapide_gagnant():
    p = Piste(5, BPM, 0); g = [('G', 2), ('A', 2), ('D', 4)]; impact(p, 0, .9, 31, 1.); victoire(p, 'D5:1 E5:1 G5:1 E5:1 | F#5:4', g, 0, -12 + 12, 0, .85, False); plein(p, 0, 4, .8); roulement(p, 3, 1, .4, .9, .125); impact(p, 4, 1., 26, 1.1)
    for i, m in enumerate(acc('D6 F#6 A6 D7')): p.pose('mel', p.t(4 + i * .25), tinte(m, 1, .6), rev=.5, echo=.3)
    p.mix({'cui': -15, 'mel': -23, 'cor': -22, 'bas': -19, 'bat': -18, 'cym': -23, 'fx': -20, 'per': -21}, 2.); return p.sort('rapide-gagnant', -13, 4.7, .8, dos=DOS)


def rapide_fauteuil():  # transition vers les fauteuils
    p = Piste(9.4, 116, 0); g = [('G', 4), ('A', 4), ('Bm', 4), ('E/D', 4)]
    plein(p, 0, 15, .7, .8, 'x.....x.x..o....', '....x.......x...'); croches(p, g, 0, .75, (0, 0, 12, 0, 7, 0, 12, 10)); coups(p, g, 0, (.5, 1.5, 2.75), .3, .6, bus='gui', f=pizz, rev=.12); coups(p, g, 0, (0, 2.5), .3, .6)
    p.joue('mel', marimba, ligne('D5:.5 B4:.5 G4:.5 B4:.5 D5:1 r:1 | E5:.5 C#5:.5 A4:.5 C#5:.5 E5:1 r:1 | F#5:.5 D5:.5 B4:.5 D5:.5 F#5:1 D5:1 | G#5:.5 E5:.5 B4:.5 E5:.5 G#5:2'), .7, rev=.2, echo=.25); p.joue('cor2', cor, ligne('r:2 D4:.75 B3:.75 G3:.5 | r:2 E4:.75 C#4:.75 A3:.5 | r:2 F#4:.75 D4:.75 B3:.5 | E4:4'), .7, rev=.35, echo=.3); tapis(p, g, 0, v=.4)
    p.pose('fx', p.t(12), envers(4 * p.bt, .6)); p.accord('mel', cloche, 16, 3, acc('D5 A5 D6'), .6, rev=.5)
    p.mix({'bat': -18, 'cym': -27, 'bas': -19, 'gui': -23, 'cui': -21, 'mel': -20, 'cor2': -21, 'cor': -25, 'fx': -28}, 1.7, pompe=('bas', 'cor')); return p.sort('rapide-fauteuil', -15, 9., 1., dos=DOS)


# ---------- entrée au centre du plateau, échelle des gains, jokers ----------
def installe():  # 0 noir, 1,5 lumière, 4,5 le fauteuil, 6,5 le conseil, 8,5 fin (un temps = 0,5 s)
    p = Piste(10.6, 120, 0); impact(p, 0, .8, 23, .6); p.accord('cor', trem, 0, 3, acc('B3 F#4 B4'), .45, a=.5, rev=.3); rtimb(p, 1, 2, 35, .1, .8); p.pose('fx', .3, montee(1.2, .5))
    g = [('D', 3), ('E/D', 3), ('G', 4), ('A', 4)]; impact(p, 3, 1., 26, 1.); tapis(p, g, 3, v=.65, k=12); tapis(p, g, 3, v=.55); tapis(p, g, 3, f=choeur, v=.5, bus='cho', rev=.4)
    p.joue('cui', cuivre, ligne('D4:1 A4:1 F#4:1 | A4:1 B4:1 G#4:1 | B4:1.5 D5:.5 G5:2 | E5:1.5 A4:.5 C#5:1 E5:1'), .8, b0=3, rev=.35, echo=.15); p.joue('cor2', cor, ligne('D3:3 | D3:3 | G3:4 | A3:4'), .8, b0=3, rev=.4)
    for b in (9, 13): impact(p, b, .85, 31 if b == 9 else 33, .9); 
    p.rythme('per', taiko, 'x..x..x.', 3, 14, .5, .6, rev=.3); p.rythme('bat', claire, 'o-ooo-oo', 9, 7, .25, .45, rev=.25); roulement(p, 16, 1, .3, .9, .125); croches(p, g, 3, .7, (0, 0, 0, 12, 0, 0, 0, 12), pas=.5)
    impact(p, 17, 1.05, 26, 1.1); p.accord('cui', cuivre, 17, 2.4, acc('D3 A3 D4 F#4 A4 D5'), .9, rev=.4); p.accord('cho', choeur, 17, 2.4, acc('D4 F#4 A4 D5'), .7, rev=.4); p.pose('bas', p.t(17), basse(38, 1.2, .9)); p.accord('mel', cloche, 17, 3, acc('D5 A5 D6 F#6'), .7, rev=.5)
    p.mix({'cui': -16, 'cor2': -21, 'cor': -20, 'cho': -23, 'per': -19, 'bat': -24, 'cym': -23, 'fx': -20, 'bas': -20, 'mel': -23}, 2.6); return p.sort('installe', -13.5, 10.3, 1.1, dos=DOS)


def pyramide():  # une marche toutes les 0,84 s à partir de 0,7 ; le sommet à 12,46 ; puis nappe pour les jokers
    p = Piste(23.4, 60 / .42, .7); esc = acc('D3 E3 F#3 G#3 A3 B3 C#4 D4 E4 F#4 G#4 A4 B4 C#5 D5'); g = [('D', 4), ('E/D', 4), ('F#m', 4), ('E/D', 4), ('A', 4), ('E', 4), ('A/C#', 4)]
    p.pose('fx', 0, envers(.7, .5)); p.pose('fx', 0, boum(.5, .6), rev=.2)
    for i, m in enumerate(esc[:-1]):
        b = i * 2; v = .45 + .035 * i; p.pose('cui', p.t(b), cuivre(m, .62, v), rev=.3, echo=.15); p.pose('mel', p.t(b), cloche(m + 24, 3, v), rev=.45, echo=.25); p.pose('mel', p.t(b), tinte(m + 36 if m < 60 else m + 24, 1, v), .6, rev=.4); p.pose('per', p.t(b), timbale(38, 1, .35 + .04 * i), rev=.3); p.pose('fx', p.t(b), boum(.3 + .035 * i, .5), rev=.1)
        if i > 6: p.pose('cui', p.t(b), cuivre(m - 12, .62, v), .8, rev=.25)
    perles(p, g, 0, v=.5, motif=(0, 1, 2, 3, 4, 3, 2, 1), pas=.25, br=lambda b: .3 + b * .035); croches(p, g[:7], 0, .6, (0,) * 8, k=0); tapis(p, g, 0, v=.45); tapis(p, g[3:], 12, v=.55, k=12); tapis(p, g[4:], 16, f=choeur, v=.55, bus='cho', rev=.4)
    p.rythme('cym', charley, 'o-x-', 8, 20, v=.45); p.rythme('bat', caisse, 'x...', 8, 19, v=.6); p.rythme('bat', claire, '....x...', 16, 8, v=.5, rev=.2); roulement(p, 24, 3.7, .15, .95, .125); rtimb(p, 24, 4, 45, .2, .9); p.pose('fx', p.t(20), montee(7.9 * p.bt, .9, note=50), rev=.1)
    impact(p, 28, 1.15, 26, 1.2); p.accord('cui', cuivre, 28, 3.4, acc('D3 A3 D4 F#4 A4 D5'), .95, rev=.4); p.accord('cho', choeur, 28, 3.6, acc('D4 F#4 A4 D5 F#5'), .8, rev=.45); p.accord('cor', cordes, 28, 3.6, acc('D5 F#5 A5 D6'), .7, rev=.35); p.pose('bas', p.t(28), basse(26, 1.4, 1.))
    for i, m in enumerate(acc('D7 A6 F#6 D6 A6 F#6 D6 A5')): p.pose('mel', p.t(28 + i * .5), p.j(cloche, m, 2, .6), rev=.5, echo=.4)
    for k in range(5):  # nappe calme sous la présentation des jokers (14 à 23 s)
        b = 32 + k * 4; c = ('D', 'E/D', 'G', 'A', 'D')[k]; p.accord('cam', nappe, b, 4.2, C[c][:3], .45, br=.8, rev=.35)
        for i in range(8): p.pose('cam', p.t(b + i * .5), p.j(harpe, C[c][(0, 1, 2, 3, 2, 1, 2, 1)[i]] + 12, .8, .45), .7, pan=.4 * math.sin(i), rev=.35, echo=.2)
    p.mix({'cui': -16, 'mel': -21, 'per': -22, 'fx': -20, 'arp': -23, 'bas': -21, 'cor': -21, 'cho': -22, 'cym': -26, 'bat': -21, 'cam': -20}, 2.5, pompe=('bas', 'arp')); return p.sort('pyramide', -13.5, 23., 1.6, zone=(0, 14), dos=DOS)


def jokers():  # quatre signaux de 1,7 s, chacun une marche plus haut
    p = Piste(7.4, 120, 0)
    for i, (r, c) in enumerate(((62, 'D5 F#5 A5 D6'), (64, 'E5 G#5 B5 E6'), (66, 'F#5 A5 C#6 F#6'), (69, 'A5 C#6 E6 A6'))):
        t = i * 1.7; x = acc(c)
        for k, m in enumerate([y - 24 for y in x] + [y - 12 for y in x] + x[:2]): p.pose('har', t + .012 * k * 1.6, harpe(m, 1., .6 + .03 * k), pan=-.5 + .1 * k, rev=.25)
        p.accord('mel', cloche, p_b(p, t + .2), 2, x, .75, rev=.35, echo=.2); p.accord('cui', cuivre, p_b(p, t + .2), .5, [m - 12 for m in x], .65, rev=.25); p.pose('fx', t + .2, boum(.6, .4), rev=.1); p.pose('fx', t, montee(.2, .5)); p.pose('cym', t + .2, eclat(.5, .5), rev=.1); p.pose('bas', t + .2, basse(r - 24, .5, .8))
    p.mix({'har': -20, 'mel': -19, 'cui': -17, 'fx': -20, 'cym': -26, 'bas': -20}, 1.2); return p.sort('jokers', -14, 6.9, .3, dos=DOS)


def premiere():  # le plateau plonge dans le noir (5,4 s) ; aussi pour les grandes questions, coupé à 4,6 s
    p = Piste(7.2, 100, 0); p.pose('fx', 0, boum(1.1, 1.3), rev=.2); p.accord('cui', cuivre, 0, 2.2, acc('D2 A2 D3 Eb3'), .8, rev=.4); p.pose('per', 0, timbale(38, 1, 1.), rev=.4); p.pose('cym', 0, eclat(.7, 1.5), rev=.3); d = 5.4; n = n_(d); k = np.linspace(0, 1, n)
    for m, a in ((74, 38), (69, 33), (81, 45), (62, 26)): f = 440 * 2 ** ((m - (m - a) * k ** 1.3 - 69) / 12); x = lp(saw(f) + saw(f * 1.007), 260 + 3000 * (1 - k) ** 1.3, .9); p.pose('glis', 0, ste(x) * env(n, (0, 0), (.1, .7), (d * .75, .5), (d, 0))[:, None] * .3, rev=.45)
    for i in range(20): p.pose('mel', .15 + 4.6 * (i / 20) ** .95, tinte(98 - 2 * i, 1, .55 - .012 * i), pan=.6 * math.sin(i * 1.1), rev=.5, echo=.35)
    p.pose('fx', 0, souffle(5.4, .7, 6000, 160), rev=.2); p.pose('fx', 2.2, grondement(3.6, .6)); p.pose('fx', 5., boum(.7, 1.), rev=.3)
    p.mix({'fx': -18, 'cui': -20, 'per': -20, 'cym': -25, 'glis': -19, 'mel': -23}, 2.8); return p.sort('premiere', -13.5, 6.6, 1.2, dos=DOS)


# ---------- les nappes de question : plus on monte, plus l'air se fait rare ----------
def oiseau(v=.4):
    o = np.zeros((n_(.9), 2)); t = 0.; f = R.uniform(3000, 4200)
    for _ in range(int(R.integers(2, 6))): M = n_(R.uniform(.05, .1)); k = np.linspace(0, 1, M); h = f * (1 + R.uniform(-.12, .3) * np.sin(math.pi * k)); x = np.sin(np.cumsum(h) / SR * PI2) * np.sin(math.pi * k) ** 1.5; i = n_(t); o[i:i + M] += ste(x * v)[:max(0, len(o) - i)]; t += R.uniform(.09, .17)
    return o
def q1500():  # le sentier : pizzicati, marimba, oiseaux et une clarine au loin
    p = Piste(38, 108, 0); G = [('Dm7', 4), ('Dm7', 4), ('G', 4), ('G', 4), ('Bb', 4), ('C', 4), ('Dm7', 4), ('A7', 4)] * 2; sw = .22
    def corps(b0):
        for b, d, c in suite(G, b0):
            r = RC[c]
            for o, k, q in ((0, 0, .85), (1.5, 7, .55), (2.5, 0, .7), (3.5, 12 if r < 36 else -5, .5)): p.pose('con', p.t(b + o), p.j(pizz, r, .7, q) if k == 0 else p.j(pizz, r + k, .7, q), rev=.15)
            for i, (k, q) in enumerate(((0, .7), (None, 0), (1, .45), (2, .6), (None, 0), (1, .45), (3, .65), (2, .35))):
                if k is not None: p.pose('piz', p.t(b + (i + (sw if i % 2 else 0)) * .5), p.j(pizz, C[c][k], .35, q), pan=-.3 + .12 * i, rev=.22)
            p.accord('nap', nappe, b, 4.1, [m - 12 for m in C[c][1:]], .3, br=.7, rev=.25)
        p.rythme('per', secoue, 'o-x-', b0, 64, .5, .45, pan=.3, swing=sw); p.rythme('per', bois, '..x...x.' + '..x..ox.', b0, 64, .5, .35, m=84, pan=-.4, rev=.25, swing=sw); p.rythme('gro', caisse, 'x....o..', b0, 64, .5, .5)
        for k in (0, 32):
            p.joue('mar', marimba, ligne('F5:.5 D5:.5 r:.5 Bb4:.5 D5:1 r:1 | G5:.5 E5:.5 r:.5 C5:.5 E5:1 r:1 | A4:.5 D5:.5 F5:.5 E5:.5 r:.5 D5:.5 A4:1 | C#5:.5 E5:.5 G5:.5 E5:.5 C#5:1 r:1'), .6, b0=b0 + 16 + k, rev=.25, echo=.2)
            p.joue('mar', tinte, ligne('r:3 A5:.5 D6:.5 | r:4 | r:3 B5:.5 D6:.5 | r:4'), .4, .8, b0=b0 + k, rev=.45, echo=.4)
        p.joue('sif', siffle, ligne('A5:.75 C6:.25 D6:1 r:2 | r:1 C6:.5 A5:.5 G5:2 | B5:.75 D6:.25 G5:1 r:2 | r:4'), .5, b0=b0 + 32, rev=.4, echo=.3)
        for b in (6, 22.4, 38.7, 54.5): p.pose('oie', p.t(b0 + b), oiseau(), pan=R.uniform(-.8, .8), rev=.6)
        for b in (15, 15.5, 47, 47.75, 48.2): p.pose('oie', p.t(b0 + b), p.j(sonnaille, .4, 78), .8, pan=.6, rev=.5)
    corps(0); corps(64)
    p.mix({'con': -23, 'piz': -25, 'nap': -31, 'per': -33, 'gro': -30, 'mar': -25, 'sif': -32, 'oie': -38}, 1.6); return p.sort('q1500', -20, 37.2, .1, dos=DOS)


def q3000():  # la forêt, à la tombée du jour : archets sautés en 3-3-2, cor au loin, une chouette
    p = Piste(39.4, 105, 0); G = [('Dm', 4), ('Dm', 4), ('Dm', 4), ('Bb', 4), ('Gm', 4), ('Gm', 4), ('Bb', 4), ('A7', 4)] * 2
    def chouette(b):
        for u, d, v in ((0, .28, .5), (.55, .12, .3), (.72, .5, .5)): M = n_(d + .1); t = T(M); x = np.sin(PI2 * (392 * t + 9 * np.sin(math.pi * np.clip(t / d, 0, 1)))) * np.sin(math.pi * np.clip(t / d, 0, 1)) ** .7 + bp(bruit(M), 420, 8) * .15; p.pose('nui', p.t(b) + u, ste(x * v * .5), pan=.7, rev=.8)
    def corps(b0):
        for n, (b, d, c) in enumerate(suite(G, b0)):
            r = RC[c]; r = r + 12 if r < 34 else r
            for i in range(8): p.pose('spi', p.t(b + i * .5), p.j(spic, (r, r + 12)[i in (3, 6)], .16, (.8, .42, .42, .74, .42, .42, .7, .5)[i]), rev=.2)
            p.pose('sub', p.t(b), p.j(sub, RC[c], round(1.4 * p.bt, 3), .8), rev=0)
        perles(p, G, b0, v=.42, k=12, motif=(0, 2, 1, 2, 3, 2, 1, 2), br=lambda b: .22 + .3 * (.5 - .5 * math.cos(b * PI2 / 32)), echo=.3)
        p.rythme('bat', taiko, 'x.....o...x.....', b0, 64, .25, .6, rev=.3); p.rythme('per', secoue, '--o-', b0, 64, .25, .4, pan=.3); p.rythme('per', bois, '......x.......o.', b0, 64, .25, .35, m=79, pan=-.5, rev=.4)
        for k in (0, 32): p.joue('cor2', cor, ligne('D4:.75 A4:.75 F4:.5 A4:2 | G4:1 Bb4:1 A4:2 | r:4 | r:2 C#4:1 E4:1'), .5, b0=b0 + 16 + k, rev=.55, echo=.4)
        p.joue('aig', cordes, [(0, 28, 81), (28, 4, 82), (32, 28, 81), (60, 4, 82)], .28, b0=b0, a=2., r=.6, rev=.4, tenue=1.); p.joue('aig', cordes, [(16, 16, 74), (48, 16, 74)], .25, b0=b0, a=2., r=.6, rev=.4, tenue=1.)
        chouette(b0 + 9); chouette(b0 + 41.5); p.pose('nui', p.t(b0), vent(64 * p.bt, .3, 420), rev=0) if b0 == 0 else None
    corps(0); corps(64); p.pose('nui', p.t(62), vent(8, .3, 420), rev=0)
    p.mix({'spi': -23, 'sub': -25, 'arp': -28, 'bat': -25, 'per': -35, 'cor2': -27, 'aig': -32, 'nui': -36}, 2.2); return p.sort('q3000', -19.5, 38.6, .1, dos=DOS)


def q12000():  # la paroi : sept croches par mesure, le piolet marque le pas
    p = Piste(36.4, 60 / .27, 0, 7); G = ['Dm', 'Dm', 'Eb', 'Dm', 'Bb', 'A7'] * 3
    def piolet(v): M = n_(.5); t = T(M); return ste((sum(g * np.sin(PI2 * f * t + R.random() * 6) * dec(M, q) for f, g, q in ((2093, 1, .05), (3271, .8, .09), (4866, .6, .06), (6912, .4, .03))) + hp(bruit(M), 2500) * dec(M, .005)) * .3 * v)
    def corps(b0):
        for n, c in enumerate(G):
            b = b0 + n * 7; r = 38; h = {'Eb': 1, 'Bb': 8, 'A7': 7}.get(c, 0)
            for i, (k, q) in enumerate(((0, .85), (12, .4), (0, .7), (12, .4), (0, .8), (13 if c in ('Eb', 'A7') else 15, .5), (12, .55))): p.pose('spi', p.t(b + i), p.j(spic, r + k, .14, q), rev=.2); p.pose('spi', p.t(b + i), p.j(spic, C[c][i % 4] + 12, .12, q * .5), .5, pan=.4, rev=.25)
            p.pose('sub', p.t(b), p.j(sub, r - 12 + (h if h < 6 else h - 12), .5, .85)); p.pose('sub', p.t(b + 4), p.j(sub, r - 12 + (h if h < 6 else h - 12), .5, .7))
            for i, q in ((0, .8), (2, .4), (4, .7)): p.pose('pio', p.t(b + i), p.j(piolet, q), pan=-.35, rev=.5, echo=.25)
            p.pose('bat', p.t(b), p.j(taiko, .7), rev=.3); p.pose('bat', p.t(b + 4), p.j(taiko, .5), rev=.3); p.rythme('per', secoue, '-o-o-oo', b, 7, 1, .4, pan=.4)
            if n % 6 == 5: [p.pose('bat', p.t(b + 4 + i * .5), tom((52, 50, 48, 45, 43, 41)[i], .5 + .05 * i), pan=.4 - .15 * i, rev=.25) for i in range(6)]
            if n % 3 == 2: p.pose('cui', p.t(b), cuivre(38, 6 * p.bt, .4, a=.8, br=.7), rev=.4); p.pose('cui', p.t(b), cuivre(39 if n % 6 == 2 else 45, 6 * p.bt, .4, a=.8, br=.7), rev=.4)
        for k in range(3): p.joue('cor2', cor, ligne('D4:2 A4:2 Bb4:3 | A4:2 F4:2 Eb4:3 | D4:7'), .5, b0=b0 + k * 42 + 7, rev=.5, echo=.35) if k != 1 else p.joue('cor2', cor, ligne('F4:2 A4:2 D5:3 | Eb5:2 D5:2 Bb4:3 | A4:7'), .55, b0=b0 + k * 42 + 7, rev=.5, echo=.35)
        for k, m in enumerate((74, 75, 77)): p.pose('aig', p.t(b0 + k * 42), p.j(trem, m, 42 * p.bt, .3, a=1.2), rev=.35); p.pose('aig', p.t(b0 + k * 42), p.j(trem, m + 7, 42 * p.bt, .25, a=1.2), rev=.35)
    corps(0); corps(126); p.pose('ven', 0, vent(36.4, .4, 480), rev=0)
    p.mix({'spi': -22, 'sub': -24, 'pio': -31, 'bat': -24, 'per': -35, 'cui': -27, 'cor2': -26, 'aig': -31, 'ven': -37}, 2.4); return p.sort('q12000', -19, 35.8, .1, dos=DOS)


def q48000():  # le glacier : verre frotté, gouttes, glace qui craque, une pulsation sourde
    p = Piste(36.4, 72, 0); W = [acc('D4 E4 G#4 C5'), acc('D4 F#4 Bb4 C5'), acc('C4 E4 F#4 Bb4'), acc('D4 E4 G#4 Bb4'), acc('C#4 E4 G4 Bb4')]; g = [74, 76, 80, 84, 86, 88, 92, 94]
    def corps(b0):
        for n in range(10):
            b = b0 + n * 4; w = W[n // 2]
            if n % 2 == 0: p.accord('ver', verre, b, 8.4, [m + 12 for m in w], .55, a=1.2, rev=.5); p.accord('ver', verre, b + 4, 4, [w[3] + 24], .4, a=1.5, rev=.6)
            for i in range(8): p.pose('sub', p.t(b + i * .5), p.j(sub, 26 if n < 6 else 34 - 12 + 1 if n > 7 else 34 - 12 + 0, .22, (.9, .3, .5, .3, .75, .3, .5, .35)[i]), rev=.05); p.pose('tic', p.t(b + i * .5), p.j(tic, (.5, .25)[i % 2], .8), pan=.5 * (-1) ** i, rev=.4)
            for o in (0, 2.75): p.pose('bat', p.t(b + o), p.j(taiko, .6 if o == 0 else .4, 31), rev=.45)
            rr = np.random.default_rng(100 + n)
            for _ in range(5): p.pose('gou', p.t(b + rr.integers(0, 16) * .25), p.j(tinte, int(rr.choice(g)), 1., round(rr.uniform(.3, .65), 1)), pan=rr.uniform(-.8, .8), rev=.6, echo=.5)
            if n % 2: p.pose('gla', p.t(b + rr.uniform(.5, 3)), craque(.8), pan=rr.uniform(-.7, .7), rev=.6)
        for k, (a, z) in enumerate(((86, 87), (88, 86), (90, 91))): M = n_(9); u = np.linspace(0, 1, M); f = 440 * 2 ** ((a + (z - a) * u - 69) / 12); p.pose('ver', p.t(b0 + 6 + k * 12), ste(np.sin(np.cumsum(f) / SR * PI2) * np.sin(math.pi * u) ** 1.3 * .12), pan=.5 - k * .5, rev=.6)
        p.joue('cor2', cor, ligne('D3:3 G#3:5 | r:8 | C3:3 F#3:5 | r:8 | C#3:3 G3:5'), .4, b0=b0, rev=.6, echo=.3)
    corps(0); corps(40); p.pose('ven', 0, vent(36.4, .5, 620), rev=0)
    p.mix({'ver': -24, 'sub': -24, 'tic': -36, 'bat': -26, 'gou': -28, 'gla': -36, 'cor2': -29, 'ven': -32}, 3.2, delai=.625, fb=.5); return p.sort('q48000', -20, 35.6, .1, dos=DOS)


def q100000():  # l'arête : cinq temps, le vide des deux côtés
    p = Piste(35.6, 110, 0, 5); K = [(69, 70), (71, 72), (73, 74), (75, 76)]
    def corps(b0):
        for n in range(12):
            b = b0 + n * 5; a, z = K[n // 3]
            for i, q in enumerate((.95, 0, .4, .8, 0, .4, .85, 0, .5, .35)):
                if q: p.pose('bat', p.t(b + i * .5), p.j(taiko, q, 31 if i in (0, 6) else 36), rev=.35)
            for i in range(20):
                m = (0, 0, 1, 0, 0, 0, 6, 0, 0, 1, 0, 0, 0, 1, 0, 0, 6, 5, 1, 0)[i]; p.pose('spi', p.t(b + i * .25), p.j(spic, 38 + m, .1, (.75, .35, .45, .35)[i % 4] * (1.15 if m else 1)), rev=.2)
            p.rythme('tic', tic, 'x-o-', b, 5, .25, .45, h=1.2, rev=.25, pan=-.3); p.pose('sub', p.t(b), p.j(sub, 26, 1.3, .9)); p.pose('sub', p.t(b + 3), p.j(sub, 26 + (1 if n % 3 == 2 else 0), .8, .8)); p.pose('coe', p.t(b + 1.5), p.j(coeur, .6), rev=.1); p.pose('coe', p.t(b + 4), p.j(coeur, .5), rev=.1)
            if n % 3 == 0: p.accord('aig', trem, b, 15.2, [a, z, a + 12], .38 + .04 * (n // 3), a=1.5, rev=.35)
            if n % 3 == 2: p.accord('cui', cuivre, b, 4.6, acc('D2 Ab2 Eb3'), .5, a=1.2, rev=.4); p.pose('cui', p.t(b + 4.5), cuivre(39, .2, .8), rev=.4)
            if n % 4 == 1: p.accord('clo', cloche, b + 2, 3, acc('Ab4 D5 Eb5'), .5, rev=.6, echo=.35)
        for o in (17, 47): p.pose('ven', p.t(b0 + o), grondement(5.5, .9), rev=.2)
    corps(0); corps(60); p.pose('ven', 0, vent(35.6, .7, 700), rev=0)
    p.mix({'bat': -22, 'spi': -23, 'tic': -34, 'sub': -24, 'coe': -28, 'aig': -25, 'cui': -25, 'clo': -30, 'ven': -29}, 2.6, delai=.5); return p.sort('q100000', -18.5, 34.6, .1, dos=DOS)


def q1000000():  # le sommet : presque plus d'air, un cœur, des voix, le thème qui se cherche
    p = Piste(39.6, 100, 0); K = ['D3 A3 E4 F4', 'Bb2 F3 E4 A4', 'G2 D3 Bb3 E4', 'A2 E3 Bb3 D4']  # un temps = 0,6 s, quatre accords de quinze temps
    def corps(b0):
        for n, c in enumerate(K):
            b = b0 + n * 15; p.accord('cho', choeur, b, 15, acc(c), .45, a=1.8, r=.9, voy='o', rev=.55); p.pose('sub', p.t(b), p.j(sub, acc(c)[0] - (12 if n else 12), 8.6, .7, a=1.), rev=0); p.accord('ver', verre, b, 14, [m + 24 for m in acc(c)[2:]], .5, a=2.5, rev=.6)
        for i in range(30): p.pose('coe', p.t(b0 + i * 2), p.j(coeur, .8 if i % 5 else .95), rev=.12)
        p.joue('mel', cloche, ligne('D5:3 A5:3 F5:2 A5:7 | G5:3 F5:3 E5:2 A4:7 | Bb4:3 D5:3 G5:2 E5:7 | D5:3 E5:3 Bb5:2 A5:7'), .5, b0=b0, rev=.65, echo=.45); p.joue('mel', tinte, ligne('r:8 D6:7 | r:8 E6:7 | r:8 Bb5:7 | r:8 D6:7'), .3, b0=b0, rev=.6, echo=.5)
        p.pose('clo', p.t(b0), cloche(50, 3, .9), rev=.7); p.pose('clo', p.t(b0 + 30), cloche(43 + 12, 3, .8), rev=.7)
    corps(0); corps(60); p.pose('ven', 0, vent(39.6, .8, 560), rev=0)
    p.mix({'cho': -24, 'sub': -26, 'ver': -30, 'coe': -23, 'mel': -28, 'clo': -30, 'ven': -26}, 3.6, delai=.9, fb=.5); return p.sort('q1000000', -20, 38.6, .1, dos=DOS)


# ---------- le dernier mot : tout monte et se coupe net à 18 s, à l'instant de la réponse ----------
def mot():
    p = Piste(19, 100, 0); K = [(62, 63), (62, 65), (64, 65), (65, 68), (67, 68), (68, 71), (70, 71), (73, 74), (74, 77), (76, 77)]
    for i, k in enumerate(K): p.accord('cor', trem, i * 3, 3.05, [k[0], k[1], k[0] + 12], .28 + .055 * i, rev=.3); p.pose('fx', p.t(i * 3), boum(.35 + .055 * i, .7), rev=.2); p.accord('cui', cuivre, i * 3, 2.9, [38, 39 if i % 2 else 45], .25 + .05 * i, a=.5, br=.8, rev=.3)
    for i in range(30): p.pose('coe', p.t(i), p.j(coeur, round(.55 + .014 * i, 2)), rev=.08) if i % 2 == 0 or i > 17 else None
    for b0, b1, s in ((0, 15, 1), (15, 25, .5), (25, 30, .25)): [p.pose('tic', p.t(b0 + i * s), p.j(bois, round(.35 + .015 * (b0 + i * s), 2), 88 if i % 2 == 0 else 83), rev=.2) for i in range(int((b1 - b0) / s))]
    p.rythme('spi', archet, 'xoxo', 12, 18, .25, .5, m=38, rev=.15); p.rythme('spi', archet, 'xoxo', 20, 10, .25, .6, m=50, rev=.15); rtimb(p, 24, 6, 38, .1, .95); roulement(p, 26, 4, .05, .95, .125); p.pose('fx', p.t(23), montee(7 * p.bt, 1.1, note=50), rev=.05); p.pose('ven', 0, vent(18, .6, 600))
    p.mix({'cor': -20, 'fx': -21, 'cui': -21, 'coe': -23, 'tic': -28, 'spi': -22, 'per': -21, 'bat': -23, 'ven': -32}, 1.5); return p.sort('mot', -14.5, 18.06, .06, .05, dos=DOS)


def mot1000000():  # pour le million : la montée, puis une seconde de vide et un seul battement
    p = Piste(19, 100, 0); K = ['D3 Eb4 A4', 'D3 F4 Ab4', 'E3 G4 Bb4', 'F3 Ab4 B4', 'G3 Bb4 C#5', 'Ab3 B4 D5', 'Bb3 C#5 E5', 'C#4 E5 G5', 'D4 F5 Ab5']; X = 28.4
    for i, c in enumerate(K): d = min(3.1, X - i * 3); w = acc(c); p.accord('cho', choeur, i * 3, d, w, .35 + .06 * i, a=.35, r=.1, rev=.35); p.accord('cor', trem, i * 3, d, [w[1], w[2], w[1] + 12], .3 + .06 * i, rev=.25); p.pose('clo', p.t(i * 3), cloche(50 if i % 2 == 0 else 51, 3, .5 + .05 * i), rev=.5); p.pose('fx', p.t(i * 3), boum(.4 + .07 * i, .8), rev=.2); p.accord('cui', cuivre, i * 3, d - .1, [26 + 12, 33 + (i % 3)], .25 + .07 * i, a=.6, rev=.3)
    b = 0.
    while b < X - .3: p.pose('coe', p.t(b), p.j(coeur, round(.6 + .014 * b, 2)), rev=.08); b += 2 - 1.2 * b / X
    p.rythme('spi', archet, 'xoxo', 12, X - 12, .25, .55, m=38, rev=.1); rtimb(p, 20, X - 20, 38, .1, 1.); roulement(p, 24, X - 24, .05, 1., .125); p.pose('fx', p.t(20), montee((X - 20) * p.bt, 1.2, note=50), rev=.03); p.pose('ven', 0, vent(X * p.bt, .8, 640))
    p.pose('fin', p.t(X) + .02, ste(np.sin(PI2 * hz(98) * T(n_(1))) * dec(n_(1), .5) * .12), rev=.2); p.pose('fin', p.t(X) + .32, coeur(1.), rev=.15)
    p.mix({'cho': -20, 'cor': -21, 'clo': -26, 'fx': -20, 'cui': -21, 'coe': -23, 'spi': -23, 'per': -21, 'bat': -23, 'ven': -30, 'fin': -24}, 1.3); return p.sort('mot1000000', -14.5, 18.06, .06, .05, dos=DOS)


# ---------- bonnes réponses ----------
def ok200():  # par-dessus la nappe du sentier : trois notes et une clarine
    p = Piste(3, BPM, 0); g = [('D', 2)]
    for b, m in ((0, 74), (.75, 81), (1.5, 86)): p.pose('mel', p.t(b), cloche(m, 2, .8), rev=.3, echo=.2); p.pose('mel', p.t(b), marimba(m - 12, .6, .8), rev=.2); p.accord('cui', cuivre, b, .4 if b < 1.5 else 1.6, [m - 24, m - 17, m - 12], .7, rev=.25); p.pose('per', p.t(b), timbale(38, 1, .6), rev=.2)
    p.pose('cym', p.t(1.5), eclat(.6, .7), rev=.1); p.pose('fx', p.t(1.5), boum(.5, .4)); p.pose('mel', p.t(2), sonnaille(.6, 86), .6, pan=.4, rev=.4)
    p.mix({'mel': -18, 'cui': -18, 'per': -22, 'cym': -25, 'fx': -23}, 1.4); return p.sort('ok200', -14, 2.7, .5, dos=DOS)


def gagne(nom, th, g, fin, ch=0., k=0, intro=None, v=.88, fini='D', lufs=-13):  # fanfare jusqu'à « fin », descente de 5,8 s, camp de base en boucle
    p = Piste(fin + 5.8 + 10.6, BPM, .02); L = sum(d for _, d in g); impact(p, 0, 1.05, RC[g[0][0]] - 12 + k if RC[g[0][0]] > 36 else RC[g[0][0]] + k, 1.1); victoire(p, th, g, 0, k, ch, v, False); plein(p, 0, L - 1, .85); roulement(p, L - 1, 1, .4, .95, .125); rtimb(p, L - 2, 2, 45, .2, .9)
    impact(p, L, 1.1, 26, 1.2); d = (fin + .35 - p.t(L)) / p.bt; w = [m + k for m in acc('D3 A3 D4 F#4 A4 D5')]; p.accord('cui', cuivre, L, d, w, .9, rev=.4); p.accord('cor', cordes, L, d, [m + 12 for m in w[2:]], .65, rev=.4); p.pose('bas', p.t(L), basse(26 + k, min(1.5, d * p.bt), 1.))
    if ch: p.accord('cho', choeur, L, d, w[2:], ch + .1, rev=.45)
    for i, m in enumerate(acc('D6 F#6 A6 D7 A6 F#6 D6 A5')): p.pose('mel', p.t(L + i * .25), p.j(cloche, m + k, 2, .6), rev=.5, echo=.35)
    descente(p, fin); camp(p, fin + 5.8, 2)
    p.mix({'cui': -14.5, 'mel': -23, 'cor': -21, 'cho': -21, 'bas': -18.5, 'bat': -17, 'cym': -23, 'fx': -21, 'per': -21, 'des': -23, 'cam': -27}, 2.4, pompe=('bas', 'cor', 'cho')); return p.sort(nom, lufs, fin + 5.8 + 10.2, .1, zone=(0, fin), dos=DOS)
def ok1500(): return gagne('ok1500', THA, GA, 8.6, .55)
def ok3000(): return gagne('ok3000', THB.split('|')[2] + '|' + THB.split('|')[3], [('G', 2), ('A', 2)], 4.3)
def ok12000(): return gagne('ok12000', ' | '.join(THA.split('|')[:1] + ['B4:.75 C#5:.75 E5:.5']), [('D', 4), ('A', 2)], 4.3, .4)
def ok48000(): return gagne('ok48000', THB, GB[:4] + [('E/D', 4)], 9., .7, lufs=-12.5)
def ok72000(): return gagne('ok72000', ' | '.join([THB.split('|')[1], THB.split('|')[2]]), [('E', 4), ('G', 2), ('A', 2)], 5.3, .65, lufs=-12.8)


def ok1000000():  # le million : thème entier, puis un ton plus haut, et les cloches
    p = Piste(29.5, BPM, .02); impact(p, 0, 1.2, 26, 1.3); victoire(p, THA, GA, 0, 0, .65, .9); victoire(p, THB, GB[:4] + [('A', 4)], 16, 0, .7, .92); impact(p, 16, 1., 23, 1.)
    roulement(p, 30, 2, .3, 1., .125); p.pose('fx', p.t(28), montee(4 * p.bt, .9, note=50)); impact(p, 32, 1.2, 28, 1.3); g2 = [('Bm', 4), ('E', 4), ('G', 2), ('A', 2)]; victoire(p, ' | '.join(THB.split('|')[:3]), g2, 32, 2, .8, .95); roulement(p, 43, 1, .4, 1., .125); rtimb(p, 42, 2, 47, .3, 1.)
    impact(p, 44, 1.3, 28, 1.4); w = acc('E3 B3 E4 G#4 B4 E5'); p.accord('cui', cuivre, 44, 11, w, .95, rev=.4); p.accord('cho', choeur, 44, 12, [m + 12 for m in w[1:5]], .85, r=.8, rev=.5); p.accord('cor', cordes, 44, 12, [m + 12 for m in w[2:]], .75, r=.8, rev=.4); p.pose('bas', p.t(44), basse(28, 2.4, 1.)); p.joue('cor2', cor, ligne('E4:.75 B4:.75 G#4:.5 B4:1.5 E5:.5 | F#5:.75 E5:.75 B4:.5 E5:4'), .9, b0=46, rev=.5, echo=.3)
    for i in range(40): p.pose('mel', p.t(44 + i * .25), p.j(cloche, acc('E6 B6 G#6 E7 B6 F#6 G#6 B5')[i % 8], 2, round(.75 - .012 * i, 1)), pan=.5 * math.sin(i), rev=.5, echo=.3)
    for b in (0, 4, 8, 12): p.pose('per', p.t(44 + b), p.j(timbale, 40 if b % 8 == 0 else 47, 1, .8), rev=.4); p.pose('cym', p.t(44 + b), eclat(.7 - b * .04, 1.4), rev=.3)
    rtimb(p, 44, 4, 40, .5, .3)
    p.mix({'cui': -14.5, 'mel': -21.5, 'cor': -20, 'cor2': -20, 'cho': -19.5, 'bas': -18.5, 'bat': -17, 'cym': -22, 'fx': -21, 'per': -20}, 2.8, pompe=('bas', 'cor', 'cho')); return p.sort('ok1000000', -12, 27.6, 3.2, dos=DOS)


# ---------- mauvaises réponses et départs ----------
def ko1500():  # on trébuche sur le sentier
    p = Piste(3.6, 120, 0)
    for i, m in enumerate((65, 61, 58, 53, 50)): t = (0, .3, .6, .82, 1.)[i]; p.pose('piz', t, pizz(m, .6, .9), rev=.25); p.pose('piz', t, marimba(m, .5, .7), rev=.2); p.pose('cui', t, cuivre(m - 12, .22 if i < 4 else .9, .6), rev=.25)
    for i in range(7): p.pose('per', 1.05 + (i / 7) ** .8 * .8, tom(int(52 - i * 2), .7 - .06 * i), pan=.5 - .15 * i, rev=.2)
    p.pose('fx', 1., boum(.8, .5)); p.pose('per', 1.9, sonnaille(.8, 74), pan=.5, rev=.4); p.pose('per', 2.15, sonnaille(.4, 74), pan=.6, rev=.5)
    M = n_(.9); k = np.linspace(0, 1, M); f = 440 * 2 ** ((50 - 12 * k ** 1.2 - 69) / 12); p.pose('cui', 1., ste(lp(saw(f) + saw(f * 1.01), 1400 - 900 * k, 1) * (1 - k) * .5), rev=.2)
    p.mix({'piz': -18, 'cui': -18, 'per': -20, 'fx': -21}, 1.3); return p.sort('ko1500', -14, 3.2, .4, dos=DOS)


def ko(nom='ko', d=5.4, g=0):  # l'avalanche
    p = Piste(d + 1, 100, 0); p.accord('cui', cuivre, 0, 2.6 + g, acc('D2 A2 Eb3 Ab3 D4'), 1., rev=.4); p.pose('fx', 0, boum(1.2, 1.4), rev=.2); p.pose('cym', 0, eclat(1., 1.4), rev=.2); p.pose('per', 0, timbale(38, 1, 1.), rev=.3); L = d - 1.2; r2 = np.random.default_rng(3)
    if g: p.accord('cho', choeur, 0, 3.5, acc('D4 Ab4 Eb5 A5'), .9, r=.6, rev=.5)
    M = n_(L); k = np.linspace(0, 1, M)
    for m, a in ((74, 30), (75, 31), (68, 26)): f = 440 * 2 ** ((m - (m - a) * k ** .9 - 69) / 12); p.pose('glis', .12, ste(lp(saw(f) + saw(f * 1.008), 300 + 4200 * (1 - k) ** 1.6, .9)) * env(M, (0, 0), (.05, .8), (L * .7, .5), (L, 0))[:, None] * .3, rev=.3)
    for i in range(int(26 * L / 4.2)): u = r2.random() ** 1.1 * L; p.pose('roc', .2 + u, tom(int(56 - 24 * u / L + r2.integers(-3, 4)), .85 - .5 * u / L), pan=r2.uniform(-.8, .8), rev=.3)
    for i in range(int(16 * L / 4.2)): u = r2.random() * L * .8; n = n_(.18); p.pose('roc', .25 + u, ste(bp(bruit(n), r2.uniform(300, 1500), 1.2) * dec(n, .03) * (1 - .6 * u / L)), pan=r2.uniform(-.9, .9), rev=.35)
    p.pose('ven', .1, grondement(L + .6, 1.1), rev=.15); p.pose('ven', .5, souffle(L, .6, 3000, 200), rev=.2); p.pose('fx', L + .1, boum(.8, 1.), rev=.35); p.pose('cui', L + .1, cuivre(26, 1., .5), rev=.4)
    if g: p.accord('cor', trem, 5, 6, acc('D4 F4 Ab4'), .4, a=.8, rev=.4); p.pose('mel', 5.4, cloche(50, 3, .8), rev=.6)
    p.mix({'cui': -17, 'fx': -18, 'cym': -23, 'per': -20, 'cho': -20, 'glis': -20, 'roc': -20, 'ven': -21, 'cor': -26, 'mel': -25}, 2.4); return p.sort(nom, -13.5, d, .5, dos=DOS)
def ko1000000(): return ko('ko1000000', 8.6, 1.4)


def quitte():  # on redescend dans la vallée, sans se presser
    p = Piste(15.6, 100, 0); g = [('G', 4), ('A', 4), ('F#m', 4), ('Bm', 4), ('G', 2), ('A', 2)]
    for b, d, c in suite(g): 
        for i in range(int(d * 2)): p.pose('gui', p.t(b + i * .5), p.j(pizz, C[c][(0, 2, 1, 3, 2, 1, 3, 2)[i]], .8, .6 if i % 2 else .75), pan=.25 * math.sin(i * 1.7), rev=.25)
        p.pose('con', p.t(b), p.j(pizz, RC[c] + (12 if RC[c] < 34 else 0), 1.2, .8), rev=.15)
        if d > 2: p.pose('con', p.t(b + 2.5), p.j(pizz, RC[c] + (12 if RC[c] < 34 else 0) + 7, .8, .55), rev=.15)
    tapis(p, g, 0, v=.45); p.joue('cor2', cor, ligne('D4:.75 G4:.75 B4:.5 D5:2 | C#5:.75 B4:.75 A4:.5 E4:2 | F#4:.75 A4:.75 C#5:.5 A4:2 | B4:1 A4:.5 F#4:.5 D4:2 | B3:1 D4:1 C#4:1 E4:1'), .7, rev=.4, echo=.25)
    p.rythme('bat', caisse, 'x.....o.', 0, 20, .5, .5); p.rythme('bat', secoue, 'o-x-', 0, 20, .5, .5, pan=.3); p.rythme('bat', clap, '..x...x.', 0, 20, .5, .35, rev=.3)
    p.accord('gui', harpe, 20, 5, acc('D3 A3 D4 F#4 A4 D5'), .7, rev=.4); p.accord('cor', cordes, 20, 4, acc('A3 D4 F#4 A4'), .5, r=.6, rev=.4); p.pose('con', p.t(20), pizz(38, 2, .8)); p.pose('cor2', p.t(20), cor(62, 2.2, .6), rev=.5); p.pose('gui', p.t(21), tinte(86, 1, .5), rev=.6, echo=.4)
    p.mix({'gui': -19, 'con': -21, 'cor': -24, 'cor2': -18, 'bat': -24}, 2.2); return p.sort('quitte', -15, 15.2, 1.6, dos=DOS)


def part1500():  # on s'arrête là, avec le sourire
    p = Piste(13.4, 116, 0); g = [('Bm', 4), ('E', 4), ('G', 2), ('A', 2), ('D', 4), ('G', 2), ('A', 2)]; impact(p, 0, .7, 35, .8); plein(p, 0, 19, .7, .8, 'x.....x.x.o.....'); croches(p, g, 0, .75, (0, 0, 12, 0, 0, 7, 12, 7)); coups(p, g, 0, (.5, 1.5, 2.5, 3.5), .3, .6, bus='gui', f=pizz, rev=.12)
    p.joue('cui', cuivre, ligne(THB.replace('F#5:4', 'F#5:2 D5:1 A4:1') + ' | B4:1 D5:1 C#5:1 E5:1'), .7, rev=.3, echo=.15); p.joue('mel', marimba, tr(THB.replace('F#5:4', 'F#5:2 D5:1 A4:1'), 0), .6, rev=.2, echo=.2); tapis(p, g, 0, v=.5)
    impact(p, 20, .9, 26, 1.); p.accord('cui', cuivre, 20, 3., acc('D3 A3 D4 F#4 A4 D5'), .8, rev=.4); p.accord('mel', cloche, 20, 3, acc('D5 A5 D6 F#6'), .7, rev=.5); p.pose('bas', p.t(20), basse(26, 1.2, .9)); p.accord('cor', cordes, 20, 3.4, acc('D5 F#5 A5'), .55, r=.5, rev=.4)
    p.mix({'bat': -18, 'cym': -25, 'bas': -19, 'gui': -23, 'cui': -16.5, 'mel': -21, 'cor': -23, 'fx': -23, 'per': -23}, 2., pompe=('bas', 'cor')); return p.sort('part1500', -14, 12.9, 1.4, dos=DOS)


def part48000():  # partir avec une fortune
    p = Piste(17.4, 100, 0); g = [('D', 4), ('E/D', 4), ('G', 4), ('A', 2), ('Bm', 2), ('G', 2), ('A', 2)]; impact(p, 0, .9, 26, 1.); tapis(p, g, 0, v=.65, k=12); tapis(p, g, 0, v=.55); tapis(p, g, 0, f=choeur, v=.55, bus='cho', rev=.45); croches(p, g, 0, .65, (0, 0, 12, 0, 0, 0, 12, 0))
    p.joue('cui', cuivre, ligne('D4:.75 A4:.75 F#4:.5 A4:1.5 D5:.5 | C#5:.75 B4:.75 G#4:.5 E4:1.5 F#4:.5 | G4:.75 B4:.75 D5:.5 B4:1.5 A4:.5 | C#5:1 E5:1 D5:1 F#5:1 | G5:1 D5:1 E5:1 C#5:1'), .82, rev=.35, echo=.15); p.joue('cor2', cor, tr('D4:.75 A4:.75 F#4:.5 A4:1.5 D5:.5 | C#5:.75 B4:.75 G#4:.5 E4:1.5 F#4:.5 | G4:.75 B4:.75 D5:.5 B4:1.5 A4:.5', -12), .7, rev=.4)
    p.rythme('per', taiko, 'x..x..x.', 0, 20, .5, .6, rev=.3); p.rythme('bat', claire, 'o-ooo-ox', 8, 11, .25, .4, rev=.25); roulement(p, 18, 2, .15, .9, .125); rtimb(p, 18, 2, 45, .2, .9); impact(p, 20, 1.1, 26, 1.2); p.accord('cui', cuivre, 20, 5, acc('D3 A3 D4 F#4 A4 D5'), .9, rev=.4); p.accord('cho', choeur, 20, 5.4, acc('D4 F#4 A4 D5'), .75, r=.6, rev=.5); p.accord('cor', cordes, 20, 5.4, acc('D5 F#5 A5 D6'), .65, r=.6, rev=.4); p.pose('bas', p.t(20), basse(26, 1.8, 1.))
    for i, m in enumerate(acc('D6 F#6 A6 D7 A6 F#6 D6 A5')): p.pose('mel', p.t(20 + i * .25), p.j(cloche, m, 2, .6), rev=.5, echo=.35)
    p.mix({'cui': -15, 'cor2': -21, 'cor': -20, 'cho': -21, 'bas': -20, 'per': -20, 'bat': -24, 'cym': -23, 'fx': -21, 'mel': -23}, 2.6); return p.sort('part48000', -13, 16.8, 2., dos=DOS)


# ---------- jokers ----------
def vote():  # 4,2 s d'annonce, 9,9 s de vote, le résultat à 14,1
    p = Piste(18.6, 60 / .525, 0); g = [('G', 4), ('A', 4)]; impact(p, 0, .8, 31, .9); plein(p, 0, 7, .7, .8, 'x..x..x.x...x...'); croches(p, g, 0, .7); coups(p, g, 0, (0, .75, 1.5, 2.5), .3, .6); p.joue('mel', marimba, ligne('D5:.5 G5:.5 B5:.5 G5:.5 D5:.5 B4:.5 D5:1 | E5:.5 A5:.5 C#6:.5 A5:.5 E5:1 r:1'), .7, rev=.2, echo=.2); roulement(p, 7, 1, .3, .9, .125)
    q = Piste(18.6, 60 / .55, 4.2); q.b = p.b; q.rv = p.rv; q.ec = p.ec; q.kk = p.kk; h = [('Bm', 4), ('G', 4), ('D', 4), ('E', 4), ('A', 2)]
    q.rythme('bat', caisse, 'x...', 0, 18, v=.7); q.rythme('bat', clap, '....x...', 0, 16, v=.6, rev=.25); q.rythme('bat', clap, 'x.x.xxxx', 16, 2, v=.6, rev=.25); q.rythme('tic', bois, 'x.o.', 0, 18, v=.55, m=88, rev=.15); q.rythme('tic', tic, '-o-o', 0, 18, v=.5); croches(q, h, 0, .7, (0, 0, 12, 0, 0, 12, 0, 12)); perles(q, h, 0, v=.5, br=lambda b: .3 + b * .06); tapis(q, h, 0, v=.45, k=12); perles(q, h, 0, f=pizz, v=.6, k=0, pas=.5, bus='gui', echo=.1)
    for i, m in enumerate((62, 62, 64, 64, 66, 66, 67, 67, 69, 69, 71, 71, 73, 73, 74, 76, 78, 81)): q.pose('mel', q.t(i), q.j(marimba, m, .5, round(.5 + .02 * i, 1)), rev=.2, echo=.15)
    roulement(q, 14, 4, .1, .9, .125); q.pose('fx', q.t(12), montee(6 * q.bt, .8, note=50))
    t = 14.1; q.pose('fx', t, boum(.9, .8), rev=.15); q.pose('cym', t, eclat(.9, 1.2), rev=.2); b = (t - 4.2) / q.bt; q.accord('cui', cuivre, b, 2.6, acc('D3 A3 D4 F#4 A4 D5'), .85, rev=.35); q.accord('cor', cordes, b, 4, acc('D5 F#5 A5'), .55, r=.6, rev=.4); q.pose('bas', t, basse(38, 1., .9))
    for i, m in enumerate(acc('D6 F#6 A6 D7')): q.pose('mel', t + i * .12, cloche(m, 2, .6), rev=.5, echo=.3)
    q.mix({'bat': -17.5, 'cym': -25, 'bas': -19, 'cui': -18, 'mel': -20, 'tic': -26, 'arp': -24, 'cor': -23, 'gui': -24, 'fx': -21, 'per': -23}, 1.7, pompe=('bas', 'arp', 'cor')); return q.sort('vote', -14.5, 17.8, 1.6, dos=DOS)


def bip():  # la tonalité, pendant que ça sonne chez Mamie
    n = n_(3.1); t = T(n); x = (np.sin(PI2 * 440 * t) + .35 * np.sin(PI2 * 880 * t + 1) + .15 * np.sin(PI2 * 1320 * t)) * env(n, (0, 0), (.012, 1), (1.4, 1), (1.42, 0)); x = bp(fz(x, 2), 900, .6) + bruit(n) * .004; p = Piste(3.1); p.pose('b', 0, ste(x * .5), rev=.03); p.mix({'b': -18}, .5); p.o = p.o[:n_(3.1)]; return p.sort('bip', -18, 3.1, .02, dos=DOS)


def appel():  # la valse de Mamie : jusqu'à 15 s le présentateur lit, puis trente secondes, une mesure par seconde
    p = Piste(48, 180, 0, 3); H = ['Dm', 'Dm', 'Gm', 'Gm', 'A7', 'A7', 'Dm', 'Dm', 'Bb', 'Bb', 'F', 'F', 'Gm', 'A7', 'Dm', 'A7']; V = {'Dm': (50, 57, 62, 65), 'Gm': (43, 58, 62, 67), 'A7': (45, 57, 61, 67), 'Bb': (46, 58, 62, 65), 'F': (41, 57, 60, 65)}
    MEL = 'A4:1 D5:1 F5:1 | E5:2 D5:1 | Bb4:1 D5:1 G5:1 | F5:3 | E5:1 C#5:1 A4:1 | G4:2 A4:1 | F5:1 E5:1 D5:1 | A4:3 | D5:1 F5:1 Bb5:1 | A5:2 F5:1 | C5:1 F5:1 A5:1 | G5:2 F5:1 | Bb5:1 A5:1 G5:1 | E5:1 C#5:1 E5:1 | D5:3 | r:1 A4:1 C#5:1'
    def aiguilles(m, v):
        for o, q in ((0, .8), (.5, .4), (1, .6), (2, .6), (2.5, .35)): p.pose('tri', p.t(m * 3 + o) + R.normal(0, .004), p.j(tic, round(v * q, 2), 1.5), pan=.3, rev=.15); p.pose('tri', p.t(m * 3 + o) + .03, p.j(tic, round(v * q * .6, 2), 1.9), pan=.4, rev=.15)
    for m in range(45):
        c = H[(m + 1) % 16] if m < 15 else H[(m - 15) % 16]; r, *w = V[c]; u = m - 15; f = .5 if m < 15 else .62 + .3 * u / 30
        p.pose('con', p.t(m * 3), p.j(pizz, r if r > 42 else r + 12, .7, round(min(.95, f + .15), 2)), rev=.15)
        for o in (1, 2): p.accord('anc', anche, m * 3 + o, .45, w, round(f * .7, 2), rev=.15); p.accord('piz', pizz, m * 3 + o, .5, [x for x in w], round(f * .7, 2), rev=.15)
        aiguilles(m, .45)
        if u >= 0:
            p.pose('hor', p.t(m * 3), p.j(bois, round(.5 + .012 * u, 2), 86 if u % 2 == 0 else 81), rev=.25)
            if u >= 20: p.pose('hor', p.t(m * 3) + .5, p.j(bois, .5, 88), rev=.2)
            if u >= 25: p.pose('hor', p.t(m * 3), p.j(timbale, 38, 1, round(.4 + .1 * (u - 25), 1)), .9, rev=.3); [p.pose('hor', p.t(m * 3) + .25 * i, p.j(bois, .45, 90), rev=.2) for i in (1, 3)]
    p.joue('mel', anche, ligne(MEL), .55, b0=45, rev=.2, echo=.1); p.joue('mel', anche, ligne(MEL), .65, b0=93, rev=.2, echo=.1); p.joue('mel2', siffle, tr(MEL, 12), .4, b0=93, rev=.3)
    p.pose('cor', 30, trem(74, 15., .4, a=6), rev=.3); p.pose('cor', 35, trem(77, 10., .45, a=5), rev=.3); p.pose('fx', 41, montee(4, .7, note=50), rev=.1)
    p.pose('fx', 45, boum(.7, .4), rev=.1); [p.pose('hor', 45 + i * .02, tic(.9, .6 + .2 * i), rev=.1) for i in range(3)]; p.accord('piz', pizz, 135, 2, acc('D3 A3 D4 F4'), .9, rev=.3)
    n = n_(.22)
    for i in range(3): p.pose('fx', 45.45 + i * .45, ste(np.sin(PI2 * 440 * T(n)) * env(n, (0, 0), (.01, .25), (.2, .25), (.22, 0))), rev=.05)
    p.mix({'con': -21, 'anc': -25, 'piz': -26, 'tri': -35, 'hor': -25, 'mel': -21, 'mel2': -31, 'cor': -28, 'fx': -26}, 1.4); return p.sort('appel', -16.5, 47.2, .3, zone=(15, 45), dos=DOS)


# ---------- la pub, la sirène, le générique de fin ----------
def pub():  # le panneau « Publicité » tombe au premier temps (0,4125 s)
    p = Piste(4.9, BPM, .4125); g = [('D', 2), ('G', 1), ('A', 1), ('D', 4)]; p.pose('fx', 0, montee(.41, .6, 600, 8000)); roulement(p, -.5, .5, .5, .9, .125); impact(p, 0, .8, 26, .9); plein(p, 0, 4, .8); croches(p, g[:3], 0, .8); coups(p, g[:3], 0, (0, .5, 1.5), .3, .75)
    p.joue('sif', siffle, ligne('A5:.5 D6:.5 F#6:.5 A6:.5 G6:.5 E6:.5 C#6:.5 E6:.5 | D6:2'), .7, rev=.25, echo=.2); p.joue('mel', marimba, ligne('A4:.5 D5:.5 F#5:.5 A5:.5 G5:.5 E5:.5 C#5:.5 E5:.5 | D5:1'), .8, rev=.2); p.joue('mel', tinte, ligne('A6:.5 D7:.5 F#7:.5 A7:.5 G7:.5 E7:.5 C#7:.5 E7:.5 | D7:1'), .5, .6, rev=.3)
    impact(p, 4, .9, 26, 1.); p.accord('cui', cuivre, 4, 1.6, acc('D4 F#4 A4 D5'), .85, rev=.3); p.pose('bas', p.t(4), basse(38, .6, .9)); [p.pose('mel', p.t(4.5 + i * .25), tinte(m, 1, .6), rev=.4, echo=.3) for i, m in enumerate(acc('A6 D7 F#7'))]
    p.mix({'fx': -22, 'bat': -17, 'cym': -24, 'bas': -19, 'cui': -17, 'sif': -18, 'mel': -19, 'per': -22}, 1.3, pompe=('bas',)); return p.sort('pub', -13.5, 3.9, .5, dos=DOS)
def finpub():
    p = Piste(4.4, BPM, 0); g = [('A', 2), ('G', 1), ('A', 1)]; impact(p, 0, .8, 33, .9); plein(p, 0, 4, .8); croches(p, g, 0, .8); coups(p, g, 0, (0, .5, 1.5), .3, .75); p.joue('sif', siffle, ligne('A6:.5 F#6:.5 D6:.5 A5:.5 B5:.5 D6:.5 E6:.5 C#6:.5 | D6:1.5'), .7, rev=.25, echo=.2); p.joue('mel', marimba, ligne('A5:.5 F#5:.5 D5:.5 A4:.5 B4:.5 D5:.5 E5:.5 C#5:.5 | D5:1'), .8, rev=.2)
    impact(p, 4, .9, 26, 1.); p.accord('cui', cuivre, 4, 1.4, acc('D4 F#4 A4 D5'), .85, rev=.3); p.pose('bas', p.t(4), basse(38, .6, .9)); p.pose('fx', p.t(4.5), souffle(1.4, .5), rev=.2)
    p.mix({'fx': -22, 'bat': -17, 'cym': -24, 'bas': -19, 'cui': -17, 'sif': -18, 'mel': -20, 'per': -22}, 1.3, pompe=('bas',)); return p.sort('finpub', -13.5, 3.5, .7, dos=DOS)


def sirene():  # la corne de brume du refuge : deux appels
    p = Piste(4.4, 120, 0)
    for t, d in ((.02, 1.15), (1.5, 1.6)):
        for m, q in ((38, 1.), (45, .7), (50, .55), (57, .25)): p.pose('cor', t, cor(m, d, 1., 1.6), q, rev=.5, echo=.3); p.pose('cui', t, cuivre(m, d, .75, n=4, br=.7, a=.05), q, rev=.4)
        p.pose('fx', t, boum(.6, .5), rev=.2)
    p.mix({'cor': -15, 'cui': -18, 'fx': -23}, 2.8, delai=.42); return p.sort('sirene', -12.5, 3.9, .8, dos=DOS)


def fin():  # générique de fin : vingt mesures, dernier accord à 31,4 s
    p = Piste(36.4, BPM, .02); GC = [('Bm', 4), ('G', 4), ('D', 4), ('A', 4)]; impact(p, 0, 1., 26, 1.1); victoire(p, THA, GA, 0, 0, 0, .8); perles(p, GA + GB, 0, v=.45); victoire(p, THB, GB, 16, 0, .4, .82); roulement(p, 31, 1, .3, .9, .125)
    plein(p, 32, 15, .65, .8, 'x.....x.x.......'); croches(p, GC, 32, .7, (0, 7, 12, 7, 0, 7, 12, 14)); tapis(p, GC, 32, v=.5); perles(p, GC, 32, f=marimba, v=.6, k=0, motif=(0, 1, 2, 3, 2, 3, 1, 2), pas=.5, bus='mel', rev=.2, echo=.25); p.joue('cor2', cor, ligne('F#4:2 B4:2 | D5:3 B4:1 | A4:2 F#4:1 A4:1 | C#5:4'), .85, b0=32, rev=.4, echo=.35); p.joue('sif', siffle, ligne('r:8 | F#5:1 A5:1 D6:2 | C#6:1 B5:1 A5:2'), .5, b0=32, rev=.35, echo=.25)
    p.pose('fx', p.t(44), montee(4 * p.bt, .8)); roulement(p, 46, 2, .2, .95, .125); impact(p, 48, 1.05, 26, 1.1); victoire(p, THA, GA, 48, 0, .55, .88); perles(p, GA, 48, v=.5); g = [('Bm', 4), ('E', 4), ('G', 2), ('A', 2)]; victoire(p, ' | '.join(THB.split('|')[:3]), g, 64, 0, .65, .9); roulement(p, 75, 1, .4, 1., .125); rtimb(p, 74, 2, 45, .3, 1.)
    impact(p, 76, 1.2, 26, 1.3); w = acc('D3 A3 D4 F#4 A4 D5'); p.accord('cui', cuivre, 76, 5.4, w, .92, rev=.4); p.accord('cho', choeur, 76, 6, w[2:], .75, r=.7, rev=.5); p.accord('cor', cordes, 76, 6, [m + 12 for m in w[2:]], .7, r=.7, rev=.4); p.pose('bas', p.t(76), basse(26, 2., 1.))
    for i in range(14): p.pose('mel', p.t(76 + i * .25), p.j(cloche, acc('D6 A6 F#6 D7 A6 E6 F#6 A5')[i % 8], 2, .6), pan=.5 * math.sin(i), rev=.5, echo=.3)
    p.mix({'cui': -15.5, 'mel': -22, 'cor': -21.5, 'cor2': -18, 'cho': -22, 'bas': -18.5, 'bat': -17, 'cym': -24, 'fx': -22, 'per': -22, 'arp': -25, 'sif': -26}, 2.2, pompe=('bas', 'cor', 'arp', 'cho')); return p.sort('fin', -13, 35.4, 2.2, dos=DOS)


TOUT = [generique, candidats, rapide_question, rapide_reponses, rapide_resultat, rapide_gagnant, rapide_fauteuil, installe, pyramide, jokers, premiere, q1500, q3000, q12000, q48000, q100000, q1000000, mot, mot1000000, ok200, ok1500, ok3000, ok12000, ok48000, ok72000, ok1000000, ko1500, ko, ko1000000, quitte, part1500, part48000, vote, bip, appel, pub, finpub, sirene, fin]
DOS = sys.argv[1] if len(sys.argv) > 1 else '.'
def fait(f):
    import time, traceback, zlib, atelier; t = time.time(); g = np.random.default_rng(zlib.crc32(f.encode())); atelier.R = g; globals()['R'] = g
    try: return globals()[f]() + f'  ({time.time() - t:.0f} s)'
    except Exception: return f + ' : ' + traceback.format_exc()
if __name__ == '__main__':
    from multiprocessing import Pool
    os.makedirs(DOS, exist_ok=True); L = [f.__name__ for f in TOUT if len(sys.argv) < 3 or f.__name__ in [a.replace('-', '_') for a in sys.argv[2:]]]
    with Pool(4, maxtasksperchild=4) as q:
        for r in q.imap_unordered(fait, L): print(r, flush=True)
