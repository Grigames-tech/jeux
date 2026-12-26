/* Magnat — Édition Le Mans × Arlon : plateau, cartes, constantes */
(function (M) {
  'use strict';

  M.GROUPS = [
    { name: "Villages d'Arlon", city: 'ar', color: '#6f9a3c', house: 50 },
    { name: 'Quartiers du Mans', city: 'lm', color: '#2a9fb8', house: 50 },
    { name: "Rues d'Arlon", city: 'ar', color: '#c2185b', house: 100 },
    { name: 'Rues du Mans', city: 'lm', color: '#e3a21a', house: 100 },
    { name: "Cœur d'Arlon", city: 'ar', color: '#7a4ea3', house: 150 },
    { name: 'Cœur du Mans', city: 'lm', color: '#d4512b', house: 150 },
    { name: 'Arlon antique', city: 'ar', color: '#1f6f8b', house: 200 },
    { name: 'Légendes du Mans', city: 'lm', color: '#1d1d1f', house: 200 }
  ];

  const prop = (name, g, price, rent) => ({ type: 'prop', name, g, price, rent });
  const rail = (name, city, icon) => ({ type: 'rail', name, city, price: 200, icon });
  const util = (name, city, icon) => ({ type: 'util', name, city, price: 150, icon });
  const card = deck => ({ type: 'card', deck, city: deck, name: deck === 'lm' ? 'Carte Le Mans' : 'Carte Arlon' });
  const tax = (name, amount, icon) => ({ type: 'tax', name, amount, icon });

  M.TILES = [
    { type: 'start', name: 'Départ' },
    prop('Guirsch', 0, 60, [3, 15, 45, 135, 240, 350]),
    prop('Toernich', 0, 70, [5, 25, 70, 200, 330, 450]),
    card('ar'),
    rail("Gare d'Arlon", 'ar', 'train'),
    prop('Pontlieue', 1, 100, [6, 30, 90, 260, 380, 520]),
    tax("Péage de l'A11", 100, 'toll'),
    prop('Les Sablons', 1, 110, [7, 35, 100, 280, 410, 560]),
    card('lm'),
    prop('Parc Marcel Paul', 1, 130, [9, 45, 120, 330, 470, 620]),
    { type: 'jail', name: 'Prison' },
    prop('Rue de Diekirch', 2, 140, [10, 50, 150, 420, 600, 760]),
    prop('Rue du Vicinal', 2, 150, [11, 55, 160, 450, 640, 800]),
    util('Distillerie du Maitrank', 'ar', 'glass'),
    prop('Grand-Rue', 2, 170, [13, 65, 190, 520, 720, 900]),
    rail('Tramway du Mans', 'lm', 'tram'),
    prop('Rue du Docteur Leroy', 3, 180, [14, 70, 200, 560, 760, 940]),
    card('ar'),
    prop('Boulevard René Levasseur', 3, 190, [15, 75, 210, 590, 800, 980]),
    prop('Rue des Minimes', 3, 210, [17, 85, 240, 650, 880, 1060]),
    { type: 'park', name: 'Arrêt au stand' },
    prop('Grand-Place', 4, 220, [18, 90, 270, 720, 900, 1080]),
    card('lm'),
    prop('Église Saint-Martin', 4, 230, [19, 95, 285, 750, 930, 1110]),
    prop('Place Léopold', 4, 250, [21, 105, 315, 800, 990, 1170]),
    rail('Autoroute E411', 'ar', 'road'),
    prop('Cinéma Pathé Le Mans', 5, 260, [22, 110, 330, 820, 1010, 1200]),
    util('Fabrique de rillettes', 'lm', 'jar'),
    prop('Place de la République', 5, 270, [23, 115, 345, 850, 1040, 1230]),
    prop('Cathédrale Saint-Julien', 5, 290, [25, 125, 375, 900, 1100, 1290]),
    { type: 'gojail', name: 'Flashé !' },
    prop('Thermes romains', 6, 300, [26, 130, 390, 920, 1130, 1330]),
    card('ar'),
    prop('Musée archéologique', 6, 310, [27, 135, 405, 950, 1160, 1370]),
    prop('Église Saint-Donat', 6, 330, [30, 150, 450, 1010, 1230, 1450]),
    rail('Gare du Mans', 'lm', 'train'),
    tax('Impôts belges', 200, 'tax'),
    prop('Cité Plantagenêt', 7, 360, [36, 180, 520, 1150, 1420, 1700]),
    card('lm'),
    prop('Circuit des 24 Heures', 7, 420, [45, 210, 620, 1380, 1720, 2100])
  ];
  M.TILES.forEach((t, i) => { t.i = i; if (t.type === 'prop') t.city = M.GROUPS[t.g].city; });

  M.SALARY = 200;
  M.JAIL_FINE = 50;
  M.RAIL_RENT = [25, 60, 120, 220];
  M.UTIL_MULT = [5, 12];
  M.DECK_NAME = { lm: 'Le Mans', ar: 'Arlon' };

  // Toutes les cartes racontent une aventure de Tom Frank, en bien comme en mal. Les effets gardent le même ordre
  // (les numéros de cartes ne changent pas pour une partie en cours).
  M.CARDS = {
    lm: [
      { text: "Tom Frank agite le drapeau du départ… un peu trop tôt ! Avancez jusqu'à la case Départ.", fx: { t: 'go', to: 0 } },
      { text: 'Tom Frank vous embarque comme copilote aux 24 Heures du Mans : vous gagnez votre catégorie ! Recevez 200 €.', fx: { t: 'money', v: 200 } },
      { text: "Vous pariez avec Tom Frank que vous passerez la ligne droite des Hunaudières en moins d'une minute. Le radar a gagné le pari : allez directement en prison, sans toucher votre salaire.", fx: { t: 'jail' } },
      { text: "Tom Frank vous donne rendez-vous à la Nuit des Chimères, dans le vieux Mans. Avancez jusqu'à la Cité Plantagenêt.", fx: { t: 'go', to: 37 } },
      { text: "Tom Frank vous a obtenu un baptême de piste (il connaît quelqu'un qui connaît quelqu'un). Avancez jusqu'au Circuit des 24 Heures.", fx: { t: 'go', to: 39 } },
      { text: "Tom Frank vous garde une place dans le tram : avancez jusqu'au prochain transport.", fx: { t: 'near', type: 'rail' } },
      { text: 'Tom Frank vous fait prendre un « raccourci » par la rocade… Reculez de 3 cases.', fx: { t: 'rel', v: -3 } },
      { text: "Tom Frank a commandé un pot de rillettes géant pour la fête des voisins… et c'est vous qui payez. Payez 50 €.", fx: { t: 'money', v: -50 } },
      { text: 'Tom Frank vous aide à briquer votre voiture de collection : elle fait sensation au Mans Classic. Recevez 150 €.', fx: { t: 'money', v: 150 } },
      { text: 'Tom Frank a organisé une soirée pendant les 24 Heures Motos… chez vous. Remise en état : payez 25 € par maison et 100 € par hôtel.', fx: { t: 'repair', house: 25, hotel: 100 } },
      { text: "Tom Frank a un cousin avocat au Mans. Carte « Sortie de prison » : gardez-la jusqu'à ce qu'elle serve.", fx: { t: 'free' } },
      { text: "Tom Frank vous a juré que le stationnement était gratuit place de la République. Il ne l'était pas : payez 30 € d'amende.", fx: { t: 'money', v: -30 } },
      { text: 'Tom Frank tient votre stand de rillettes au circuit et fait un tabac : chaque joueur vous verse 20 €.', fx: { t: 'each', v: 20 } },
      { text: 'Tom Frank vous a fait élire président des supporters du Mans FC : offrez 25 € à chaque joueur.', fx: { t: 'each', v: -25 } },
      { text: "Tom Frank s'improvise guide pour la visite des vitraux. Avancez jusqu'à la Cathédrale Saint-Julien.", fx: { t: 'go', to: 29 } },
      { text: "Tom Frank a oublié son sac dans le TGV : avancez jusqu'à la Gare du Mans pour le récupérer.", fx: { t: 'go', to: 35 } }
    ],
    ar: [
      { text: 'Tom Frank vous trouve un boulot de frontalier au Luxembourg : premier salaire ! Recevez 200 €.', fx: { t: 'money', v: 200 } },
      { text: 'Votre Maitrank maison bat celui de Tom Frank au concours : recevez 100 €.', fx: { t: 'money', v: 100 } },
      { text: 'En plantant un arbre avec Tom Frank, vous déterrez une pièce romaine : recevez 50 €.', fx: { t: 'money', v: 50 } },
      { text: "Tom Frank vous met au défi de grimper au belvédère du Knippchen. Avancez jusqu'à l'Église Saint-Donat.", fx: { t: 'go', to: 34 } },
      { text: 'Tom Frank vous emmène faire le plein au Luxembourg, là où c\'est le moins cher : recevez 20 € d\'économies.', fx: { t: 'money', v: 20 } },
      { text: "Fêtes du Maitrank : Tom Frank annonce à tout le monde que c'est votre tournée ! Payez 20 € à chaque joueur.", fx: { t: 'each', v: -20 } },
      { text: 'Tom Frank organise un barbecue géant à Bonnert… dans votre jardin : chaque joueur vous apporte 15 €.', fx: { t: 'each', v: 15 } },
      { text: "Vous chantez à tue-tête avec Tom Frank rue de Diekirch à 3 h du matin : la police n'apprécie pas. Allez directement en prison, sans toucher votre salaire.", fx: { t: 'jail' } },
      { text: "Tom Frank témoigne en votre faveur (et il est très convaincant). Carte « Sortie de prison » : gardez-la jusqu'à ce qu'elle serve.", fx: { t: 'free' } },
      { text: 'Tom Frank vous recommande un peintre « pas cher » pour vos façades : payez 40 € par maison et 115 € par hôtel.', fx: { t: 'repair', house: 40, hotel: 115 } },
      { text: 'Tom Frank vous fait goûter ses caramels maison : direction le dentiste. Payez 50 €.', fx: { t: 'money', v: -50 } },
      { text: "Tom Frank a rempli votre déclaration d'impôts belges : remboursement ! Recevez 60 €.", fx: { t: 'money', v: 60 } },
      { text: "Tom Frank organise une fête de village à Guirsch : reculez jusqu'à Guirsch.", fx: { t: 'back', to: 1 } },
      { text: "Coincé derrière la camionnette de Tom Frank sur l'E411 : reculez de 2 cases.", fx: { t: 'rel', v: -2 } },
      { text: "Tom Frank vous offre une gaufre sur la Grand-Place : avancez jusqu'à la Grand-Place.", fx: { t: 'go', to: 21 } },
      { text: 'Tom Frank vous a inscrit à la Confrérie du Maitrank sans vous demander : payez 30 € de cotisation.', fx: { t: 'money', v: -30 } },
      { text: "Tom Frank vous rembourse enfin les 100 € qu'il vous devait depuis l'an dernier. Recevez 100 €.", fx: { t: 'money', v: 100 } },
      { text: "Tom Frank vous dépose en voiture jusqu'à la case Départ. Merci Tom ! Avancez jusqu'à Départ.", fx: { t: 'go', to: 0 } },
      { text: "Tom Frank connaît tout le monde à Arlon, même le gardien. Carte « Sortie de prison » : gardez-la jusqu'à ce qu'elle serve.", fx: { t: 'free' } },
      { text: 'Tom Frank vous prête son échelle pour cueillir les cerises du jardin : vous revendez la récolte. Recevez 50 €.', fx: { t: 'money', v: 50 } },
      { text: "Tom Frank a emprunté votre voiture… et vous l'a rendue sans une goutte d'essence. Payez 40 €.", fx: { t: 'money', v: -40 } },
      { text: 'Tom Frank a encore égaré son échelle : vous partez à sa recherche. Reculez de 3 cases.', fx: { t: 'rel', v: -3 } },
      { text: "L'échelle de Tom Frank a glissé contre vos façades : payez 25 € par maison et 100 € par hôtel.", fx: { t: 'repair', house: 25, hotel: 100 } },
      { text: "Vous montez à l'échelle de Tom Frank pour récupérer votre ballon… dans la cour de la prison. Allez directement en prison, sans toucher votre salaire.", fx: { t: 'jail' } }
    ]
  };

  M.COLORS = [
    { c: '#d62839', n: 'Rouge' }, { c: '#1e6fd9', n: 'Bleu' }, { c: '#2a9d4b', n: 'Vert' },
    { c: '#f2b705', n: 'Jaune' }, { c: '#8e44ad', n: 'Violet' }, { c: '#f07b1a', n: 'Orange' }
  ];
  M.BOT_NAMES = ['Rillettes', 'Maitrank', 'Plantagenêt', 'Knippchen', 'Hunaudières', 'Saint-Donat', 'Pontlieue', 'Bonnert'];
  M.BILLS = [500, 100, 50, 20, 10, 5, 1];
  M.BILL_COLORS = { 1: '#efece3', 5: '#f2b7c7', 10: '#f4df74', 20: '#a6d99c', 50: '#98c6ec', 100: '#c6afe4', 500: '#f0b257' };
})(window.M = window.M || {});
