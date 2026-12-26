#!/usr/bin/env python3
"""Le numéro de version des pages. À lancer avant chaque envoi :  python3 sources/version.py

Les navigateurs gardent les fichiers en mémoire quelques minutes. Pour que personne ne joue avec un mélange d'ancien et de
neuf, chaque fichier .js et .css porte une empreinte dans son adresse (jeu.js?v=1a2b3c4d) : elle change dès que le fichier
change. La salle (index.html) porte celle de tout le site, et la donne aux jeux qu'elle ouvre.
Relancer le script sans rien changer ne modifie rien.
"""
import hashlib, re, sys
from pathlib import Path

RACINE = Path(sys.argv[1] if len(sys.argv) > 1 else Path(__file__).resolve().parent.parent)
PAGES = [p for p in sorted(RACINE.glob('*/index.html')) if p.parent.name not in ('magnat', 'sources')]
LIEN = re.compile(r'(<(?:script|link)\b[^>]*?\b(?:src|href)=")(?!https?:|data:)([^"?#]+\.(?:js|css))(?:\?v=\w*)?(")')
empreinte = lambda *morceaux: hashlib.sha1(b''.join(morceaux)).hexdigest()[:8]
change = 0

def ecrit(page, texte):
    global change
    if texte != page.read_text(encoding='utf-8'):
        page.write_text(texte, encoding='utf-8'); change += 1

def marque(page):
    def un(m):
        f = (page.parent / m[2]).resolve()
        if not f.is_file(): sys.exit(f'{page} demande un fichier absent : {m[2]}')
        return f'{m[1]}{m[2]}?v={empreinte(f.read_bytes())}{m[3]}'
    ecrit(page, LIEN.sub(un, page.read_text(encoding='utf-8')))

for p in PAGES: marque(p)
salle = RACINE / 'index.html'
marque(salle)
tout = [f.read_bytes() for f in sorted(RACINE.rglob('*')) if f.suffix in ('.html', '.js', '.css') and f != salle and not {'.git', 'sources'} & set(f.relative_to(RACINE).parts)]
v = empreinte(*tout)
t = salle.read_text(encoding='utf-8')
ligne = f"<script>window.GD = {{ V: '{v}' }};</script>"
t = re.sub(r"<script>window\.GD = \{ V: '\w*' \};</script>", ligne, t) if 'window.GD = { V:' in t else t.replace('<script src="commun/jeux.js', ligne + '\n<script src="commun/jeux.js', 1)
ecrit(salle, t)
print(f'version {v} · {len(PAGES) + 1} pages, {change} modifiée(s)')
