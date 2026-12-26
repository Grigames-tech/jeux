# Assemble les fichiers du jeu en une seule page HTML (appelé par build.sh).
import base64, os, re, subprocess
lire = lambda p: open(p, encoding='utf8').read()
typo = lambda js: subprocess.run(['node', 'typo.js'], input=js, capture_output=True, text=True, check=True, encoding='utf8').stdout  # espaces insécables dans les textes
b64 = lambda p, t: f'data:image/{t};base64,' + base64.b64encode(open(p, 'rb').read()).decode()

site = os.environ.get('MAGNAT_URL', '').strip()
assert not site or re.fullmatch(r'https://[A-Za-z0-9./_~-]+', site), 'adresse invalide : ' + site
if site and not site.endswith('/'): site += '/'

vue3d = '/* Three.js (licence MIT, © Three.js Authors) et la vue 3D du jeu */\n' + lire(os.path.join(os.environ['MAGNAT_B'], 'v3.js'))
scripts = [
    typo(lire('jeu/donnees.js')),                                                       # plateau, prix, cartes, réglages
    typo(lire('jeu/plateaux.js')).replace('@ZOUGRILY@', b64('lien/zougrily.webp', 'webp')),  # les quatre éditions : mots, couleurs, ambiance
    '\n'.join(lire(f'dessins/{t}.js') for t in ('lma', 'cosmo', 'wtf', 'cine')),   # une illustration par case
    typo(lire('jeu/moteur.js')),                                                        # les règles
    typo(lire('jeu/bots.js')),
    lire('jeu/sons.js'),
    lire('jeu/reseau.js'),
    lire('jeu/qr.js'),                                                            # QR code du lien d'invitation
    typo(lire('jeu/aides.js')),                                                         # conseils d'achat, fiche joueur, astuces, ordre de jeu
    typo(lire('jeu/tom.js')),                                                           # Tom Frank commente les grands moments
    typo(lire('jeu/bilan.js')),                                                         # fin de partie : classement, courbe, palmarès
    vue3d,
    typo(lire('jeu/interface.js')).replace('@SITE@', site),
]
for t in scripts: assert '</script' not in t.lower()
insecable = lambda m: '>' + re.sub(r'(?<=\S) (?=[!?:;»](?:\s|$))', '\u00a0', m.group(1)).replace('« ', '«\u00a0') + '<'
haut, corps = lire('page.html').split('<body', 1)
page = (haut + '<body' + re.sub(r'>([^<>]+)<', insecable, corps)).replace('@ICONE@', b64('lien/icone-64.png', 'png')).replace('@SITE@', site)
if site: page = page.replace('<meta name="twitter:card"', f'<meta property="og:url" content="{site}">\n<meta name="twitter:card"')
page = page.replace('@STYLE@', lire('style.css')).replace('@SCRIPTS@', '\n'.join(f'<script>\n{t}\n</script>' for t in scripts))
for m in ('@STYLE@', '@SCRIPTS@', '@SITE@', '@ICONE@', '@ZOUGRILY@'): assert m not in page, m
open('../Magnat-LeMans-Arlon.html', 'w', encoding='utf8').write(page)
print(len(page.encode()) // 1024, 'Ko')
