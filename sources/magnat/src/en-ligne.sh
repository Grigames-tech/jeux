#!/bin/bash
# Prépare la version à mettre en ligne : ../magnat-en-ligne.zip (index.html + image d'aperçu du lien + icône).
#   bash src/en-ligne.sh [https://adresse-du-jeu/]
# Sans adresse, tout marche déjà. Avec l'adresse : l'image d'aperçu s'affiche dans toutes les messageries, et le fichier du jeu envoie lui aussi un lien.
set -e
cd "$(dirname "$0")"
bash build.sh "${1:-}"
python3 - <<'P'
import zipfile
with zipfile.ZipFile('../magnat-en-ligne.zip', 'w', zipfile.ZIP_DEFLATED, compresslevel=9) as z:
    for src, name in (('../Magnat-LeMans-Arlon.html', 'index.html'), ('lien/apercu.jpg', 'apercu.jpg'), ('lien/icone.png', 'icone.png')):
        i = zipfile.ZipInfo(name, (2026, 12, 25, 12, 0, 0)); i.external_attr = 0o644 << 16; i.compress_type = zipfile.ZIP_DEFLATED
        z.writestr(i, open(src, 'rb').read())
P
ls -l ../magnat-en-ligne.zip | awk '{print "zip :", int($5/1024), "Ko"}'
