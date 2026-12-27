# GRIGAMES

**GRIGAMES, c'est ce projet** : un seul jeu en ligne qui réunit tous les autres. Quand une conversation dit « GRIGAMES », elle parle de ce dépôt et de son site.

- Jouer : https://grigames-tech.github.io/jeux/
- Une loge, un couloir, et un jeu derrière chaque porte. À l'écran, tout s'appelle GRIGAMES, « GRI » en blanc et « GAMES » en doré : le rideau, la loge, l'enseigne du couloir, le menu, l'invitation, l'aperçu du lien.
- « Le Grand Duel » n'est plus que le nom de l'émission, sur le plateau des cinq jeux télé.
- À ne pas confondre avec les anciennes versions faites en artefacts Claude (dont un « Le Grand Duel ») : elles restent à part, et on n'y touche que sur demande.

## Ce qu'il y a dedans

| Jeu | Dossier |
| --- | --- |
| La loge, le couloir et Le Grand Duel (les cinq jeux télé) : La Grande Soirée, La Case, La Mise, Le Bac barré, Le Sommet | `duel/` |
| Magnat | `magnat/`, fabriqué à partir de `sources/magnat/` |
| Sortilège | `sortilege/` |
| Les Loups de Brumeval | `loups/` |
| Cassette-toi ! | `cassette/` |
| Bouge pas | `bouge/` |
| Le train a faim | `train/` |
| La dernière séance | `seance/` |
| 21 dans le noir | `noir/` |
| Ce que tous partagent : le salon, l'invitation, le menu, la liste des jeux | `index.html` et `commun/` |

## Les jeux en travaux

Un jeu en travaux garde sa porte dans le couloir, mais elle est barrée et personne n'y entre, sauf avec l'accès admin. Une seule ligne décide : `GD.TRAVAUX`, à la fin de `commun/jeux.js`. En enlever un jeu le rouvre à tout le monde.

L'accès admin sert à les essayer quand même. Le code n'est écrit nulle part ici, et ne doit jamais l'être : seule son empreinte est dans `commun/jeux.js`. Si le code est perdu, `python3 sources/admin.py` en fabrique un autre, à donner uniquement dans la conversation.

## Avant de modifier

Lire `sources/LISEZMOI.txt` : où trouver quoi, ajouter un jeu, publier, essayer, et ce qu'il ne faut pas faire. Pour Magnat, lire aussi `sources/magnat/LISEZMOI.txt`.

L'essentiel :

- Le site est publié depuis `main`. Jusqu'ici, tout s'y enregistre directement, sans pull request. Juste avant : `python3 sources/version.py`.
- Essayer avant d'envoyer, à plusieurs joueurs et en format téléphone, puis revérifier sur le vrai site.
- Tout est public, historique compris : aucun nom, aucune photo, aucune adresse. Les memes que les joueurs ajoutent dans Cassette-toi ne viennent jamais ici.
- Tout est original : pas d'image, de personnage, de logo ni de musique d'une œuvre connue.
- Les textes des jeux sont en français, simples et neutres : aucun genre supposé pour les joueurs.

## Pour répondre

En français, court et sans jargon : ce qui change pour les joueurs, ce qui a été essayé, ce qui reste à essayer.
