#!/bin/bash
# Fabrique Magnat avec son adresse et le dépose dans le dossier du site (magnat/, à la racine de l'espace « jeux »).
#   bash sources/magnat/src/publier.sh      puis enregistrer et envoyer : git add -A, git commit, git push
set -e
cd "$(dirname "$0")"
SITE="$(cd ../../.. && pwd)/magnat"
[ -f "$SITE/index.html" ] || { echo "À lancer depuis l'espace « jeux » : $SITE/index.html est introuvable."; exit 1; }
bash en-ligne.sh https://grigames-tech.github.io/jeux/magnat/
python3 -I - "$SITE" <<'P'
import sys, zipfile
zipfile.ZipFile('../magnat-en-ligne.zip').extractall(sys.argv[1])
P
echo "déposé dans $SITE"
