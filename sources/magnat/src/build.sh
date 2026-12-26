#!/bin/bash
# Fabrique le jeu : ../Magnat-LeMans-Arlon.html (un seul fichier) à partir de page.html, style.css, jeu/, dessins/ et vue3d/.
#   bash src/build.sh [https://adresse-du-jeu/]     avec l'adresse, le fichier du jeu envoie lui aussi un lien d'invitation
# Le premier lancement télécharge Three.js, esbuild et acorn dans ../.build (npm).
set -e
cd "$(dirname "$0")"
export MAGNAT_URL="${1:-}" MAGNAT_B="${MAGNAT_B:-$(cd .. && pwd)/.build}"
mkdir -p "$MAGNAT_B"
if [ ! -d "$MAGNAT_B/node_modules/three" ] || [ ! -d "$MAGNAT_B/node_modules/acorn" ]; then
  (cd "$MAGNAT_B" && { [ -f package.json ] || echo '{"private":true}' > package.json; } && npm i --silent --no-audit --no-fund three@0.188.0 esbuild@0.28.2 acorn@8.19.2)
fi
cp vue3d/*.js "$MAGNAT_B/"
(cd "$MAGNAT_B" && npx esbuild view3d.js --bundle --minify --format=iife --charset=utf8 --outfile=v3.js --log-level=warning)
python3 assembler.py
