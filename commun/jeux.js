/* GRIGAMES — les jeux de la salle. Un jeu = un dossier à côté de index.html, une ligne ici : sa porte arrive toute seule dans le couloir (pour la décorer : duel/grands.js).
   t : son titre (court : pour les boutons), de : « l'équipe de… », s : sa phrase, n : combien on peut être.
   c : sa couleur, e : celle du texte posé dessus, d : le fond de son enseigne, p : l'enseigne sur deux lignes, coupée à la barre,
   i : son petit dessin au trait (24 × 24), pour les boutons.
   y : hauteur de la poignée de porte, en pour cent, là où elle ne couvre aucun bouton de ce jeu : [écran debout, écran couché]. Sans lui : 42. */
(window.GD = window.GD || {}).JEUX = [
  { id: 'magnat', t: 'Magnat', de: 'de', s: 'Le jeu de plateau où l’on achète tout', n: '1 à 6 joueurs', c: '#f2902c', e: '#2a1204', d: '#8a2f0a', y: [33, 66], i: 'M3 11.5L12 4l9 7.5M5.5 9.500V20h13V9.500M10 20v-6h4v6' },
  { id: 'sortilege', t: 'Sortilège', de: 'de', s: 'Des cartes, des sorts et des coups bas', n: '1 à 6 joueurs', c: '#b06cff', e: '#1d0838', d: '#3f1a9c', y: [34.5, 46], i: 'M6 3h12v18H6zM12 7.500l1.300 2.900 3.200.3-2.400 2.100.7 3.100L12 14.300l-2.800 1.600.7-3.100-2.400-2.100 3.200-.3z' },
  { id: 'loups', t: 'Les Loups de Brumeval', de: 'des', court: 'Loups de Brumeval', s: 'Un village, la nuit, et des menteurs', n: '1 à 10 joueurs', c: '#6fa8ff', e: '#081a3a', d: '#182a78', p: 'LES LOUPS|DE BRUMEVAL', y: [34, 42], i: 'M4 3.500L8.500 7h7L20 3.500V12l-3 5-5 4-5-4-3-5zM9 12v.1M15 12v.1M12 17v.1' },
  { id: 'cassette', t: 'Cassette-toi !', de: 'de', s: 'Une situation gênante, une cassette pour répondre', n: '1 à 6 joueurs', c: '#ff5fa8', e: '#3a0620', d: '#8f1452', y: [42, 56], i: 'M3 6h18v12.500H3zM8.500 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM15.500 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM7 18.500l1.500-2.500h7l1.500 2.500' },
  { id: 'bouge', t: 'Bouge pas', de: 'de', s: 'Cache-cache, déguisé en tonneau ou en poule', n: '1 ou 2 joueurs', c: '#8ede4e', e: '#12300a', d: '#1f6420', i: 'M7.500 3h9c2.300 5.500 2.300 12.500 0 18h-9c-2.300-5.500-2.300-12.500 0-18zM6 8.500h12M6 15.500h12M10.500 12v.1M13.500 12v.1' },
  { id: 'train', t: 'Le train a faim', de: 'du', court: 'Train a faim', s: 'Trente voitures de nuit, et rien n’y dort', n: '1 à 4 joueurs', c: '#ff6a3d', e: '#360e02', d: '#8a210a', p: 'LE TRAIN|A FAIM', y: [35, 42], i: 'M6 3.500h12V17H6zM6 11h12M9 14v.1M15 14v.1M8 17l-2.500 4M16 17l2.500 4M9.500 7h5' },
  { id: 'seance', t: 'La dernière séance', de: 'de', s: 'Trois salles d’où il faut sortir', n: '1 à 4 joueurs', c: '#35c8d8', e: '#04292e', d: '#0b5562', p: 'LA DERNIÈRE|SÉANCE', i: 'M3.500 9.500h17V20h-17zM3.500 9.500L5 5l15.500-1.500V9.500M9 4.700L7.500 9.500M14.500 4.100L13 9.500' },
  { id: 'noir', t: '21 dans le noir', de: 'de', s: 'Un duel de cartes sous les ampoules', n: '1 ou 2 joueurs', c: '#f4d9a0', e: '#2c1c04', d: '#4a3818', p: '21 DANS|LE NOIR', y: [30.5, 20], i: 'M12 3c-4 4.500-7.500 7-7.500 10.500a3.800 3.800 0 0 0 6.500 2.700L9.500 20.500h5L13 16.200a3.800 3.800 0 0 0 6.500-2.700C19.500 10 16 7.500 12 3z' }
];

/* En travaux : ces portes sont fermées, avec une barrière de chantier devant. Pour rouvrir un jeu, l'enlever de cette ligne.
   Les jeux télé : soir (La Grande Soirée), map (La Case), bet (La Mise), top (Le Sommet), bac (Bac barré). Les autres : le nom de leur dossier. */
GD.TRAVAUX = ['soir', 'train', 'seance', 'noir'];
/* L'accès admin ouvre quand même ces jeux, sur l'appareil où le code a été donné. Ici, seulement l'empreinte du code (en changer : python3 sources/admin.py). */
GD.ADMIN = { sel: 'cabd005e30fc5f90', tours: 300000, empreinte: 'e021a27e19b5a4120cecba40a6c7c3bbe70a8d5682e60abac75136b0895b606d' };
