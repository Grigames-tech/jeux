/* Magnat — les plateaux. Un plateau change les mots, les dessins, le décor et l'ambiance, jamais les prix ni les règles :
   chaque case garde son prix et son loyer, chaque carte garde son effet (seul le texte change). */
(function (M) {
  'use strict';
  const T = M.TILES, G = M.GROUPS, C = M.CARDS;
  // Espaces insécables devant la ponctuation haute, pour ne jamais couper « comme ça ! » en fin de ligne.
  const nb = s => s.replace(/ ([!?:;»])/g, '\u00a0$1').replace(/« /g, '«\u00a0');
  const EMB = {
    planet: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="6.6" fill="#ff8a3c"/><path d="M6.2 9.200q5.800 2.200 11.600 0M5.600 13.400q6.400 2.400 12.800 0" stroke="#ffc48a" stroke-width="1.500" fill="none"/><path d="M5.900 14.900C2.600 17 1 18.700 1.500 19.600c.9 1.500 7.200-.9 13.300-4.700S24 6.400 22.500 4.600c-.7-.9-3-.4-6.200 1" stroke="#7fd0ff" stroke-width="1.900" fill="none" stroke-linecap="round"/></svg>',
    sand: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4h10c0 4.500-1.700 6-3.800 8 2.100 2 3.800 3.500 3.800 8H7c0-4.500 1.700-6 3.800-8C8.700 10 7 8.500 7 4z" fill="#d8f0ff"/><path d="M8.300 7.200h7.400c-.6 1.900-2 3.100-3.700 4.600-1.700-1.500-3.100-2.700-3.700-4.600zM8 20c.3-2.700 2-3.600 4-4.700 2 1.100 3.700 2 4 4.700z" fill="#ff8a3c"/><path d="M5 1.800h14v2.700H5zM5 19.500h14v2.700H5z" fill="#8a5230"/></svg>',
    sock: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.2 2.5h8v10.2c0 1.4-.7 2.7-1.8 3.6l-4.6 4a4.4 4.4 0 0 1-6-6.4l3.2-3c.8-.7 1.2-1.7 1.2-2.8z" fill="#e0559a" stroke="#7d2350" stroke-width="1.2" stroke-linejoin="round"/><path d="M8.2 2.5h8v3h-8z" fill="#fff"/><path d="M8.2 8h8M8.1 10.6h8" stroke="#ffe08a" stroke-width="1.3"/></svg>',
    duck: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 14.5c2 1 4 .8 5.5-.8a5.4 5.4 0 1 1 9-3.4c2.300 1.300 3.600 3.300 3.600 5.400 0 3.600-3.900 5.800-9 5.800S3 19 3 14.500z" fill="#ffd62e" stroke="#a86f05" stroke-width="1.100" stroke-linejoin="round"/><path d="M17.300 7.200l4.500.9-4 2.200z" fill="#f0762b"/><circle cx="14.300" cy="7.600" r="1.100" fill="#2a1c08"/></svg>',
    vhs: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="1.500" y="5" width="21" height="14" rx="1.800" fill="#2a2630" stroke="#0e0c11" stroke-width="1"/><rect x="4" y="6.800" width="16" height="7.400" rx="1" fill="#f3ead8"/><circle cx="8.200" cy="10.500" r="2.300" fill="#2a2630"/><circle cx="15.800" cy="10.500" r="2.300" fill="#2a2630"/><circle cx="8.200" cy="10.500" r=".9" fill="#f3ead8"/><circle cx="15.800" cy="10.500" r=".9" fill="#f3ead8"/><path d="M6 16.600h12" stroke="#e0202f" stroke-width="1.500"/></svg>',
    star: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.800l3.100 6.700 7.300.9-5.400 5 1.400 7.200L12 18l-6.400 3.600L7 14.400l-5.400-5 7.300-.9z" fill="#ff3347" stroke="#7a0a16" stroke-width="1.100" stroke-linejoin="round"/></svg>'
  };

  const W0 = {
    to: 'en prison', from: 'de prison', jail: 'prison', jailName: 'Prison', out: 'Sortie de prison',
    flash: 'Flashé !', flashLog: 'Flashé par le radar !', award: 'Abonné à la prison',
    rail: ['transport', 'transports', ''], railT: 'Transports',
    utils: 'Distillerie et fabrique', utils2: 'La distillerie et la fabrique',
    park: 'Arrêt au stand', start: 'Départ', cards: 'Les cartes Le Mans et Arlon',
    fin: 'Drapeau à damier : la plus belle fortune passe la ligne en tête.'
  };

  const list = (names, o) => ({ names, short: {}, ...o });
  const TH = M.THEMES = {
    /* ================= le plateau d'origine ================= */
    lma: {
      id: 'lma', title: 'Le Mans × Arlon', ed: 'Édition Le Mans × Arlon', sub: 'Vos deux villes', kick: "Le grand jeu de l'immobilier", cur: '€',
      worlds: { lm: 'Le Mans', ar: 'Arlon' }, deck: { ...M.DECK_NAME }, bots: M.BOT_NAMES.slice(), poster: 39,
      names: T.map(t => t.name), short: {}, icons: T.map(t => t.icon), groups: G.map(g => [g.name, g.color]),
      lm: C.lm.map(c => c.text), ar: C.ar.map(c => c.text), W: W0
    },

    /* ================= Espace × Temps : un univers à nous ================= */
    cosmo: list([
      'Décollage', 'Grotte à louer', 'Nid de dinosaure', '', 'Chronotram', 'Pompe à comètes', 'Péage de la Voie lactée', "Camping de l'Astéroïde", '', 'Garage à soucoupes',
      'Boucle temporelle', 'Pyramide en kit', 'Course de chars', 'Horlogerie du Temps', 'Temple sans toit', 'Péniche stellaire', 'Planète Moquette', '', 'Planète Gelée', 'Planète Carrée',
      'Apesanteur', 'Château mal chauffé', '', 'Taverne du Dragon', "Assaut à l'échelle", 'Tandem temporel', 'Marché aux comètes', 'Usine à étoiles', 'Opéra des méduses', 'Palace en orbite',
      'Paradoxe !', 'Arlon 3000', '', "Musée de l'an 2026", 'Fin des temps', 'Fusée 24 Heures', 'Impôt sur la moustache', 'Croiseur Moustache', '', 'Planète Moustache'
    ], {
      id: 'cosmo', title: 'Espace × Temps', ed: 'Édition Espace × Temps', sub: "L'espace contre le temps", kick: "L'immobilier d'ici à là-bas, et d'hier à demain", cur: 'cr',
      worlds: { lm: 'Espace', ar: 'Temps' }, deck: { lm: 'Galaxie', ar: 'Sablier' }, emb: { lm: EMB.planet, ar: EMB.sand }, poster: 4,
      bots: ['Drelin Kevin', 'Comète pressée', 'Mousse perdu', 'Cactus zen', 'Robot Maurice', 'Méduse bavarde', 'Viking distrait', 'Pharaon grognon'],
      groups: [['Préhistoire', '#a5835c'], ['Banlieue spatiale', '#1f9ea6'], ['Antiquité', '#d1568a'], ['Planètes ratées', '#3c9d5d'], ['Moyen Âge', '#8a55c8'], ['Quartier stellaire', '#e8782a'], ['Le futur', '#2270c9'], ['Empire Moustachu', '#a31621']],
      lm: [
        "Tom Frank a branché le turbo cosmique sur la cafetière : trois secondes plus tard, vous revoilà au point de départ. Avancez jusqu'à la case Décollage.",
        'Tom Frank parie toutes vos économies sur une course de péniches stellaires… et il gagne ! Recevez 200 €.',
        'Tom Frank tend vos papiers à la douane spatiale. Ce sont les siens, et ils sont périmés. Allez directement dans la boucle, sans toucher votre salaire.',
        "Tom Frank vous a réservé une visite guidée, menottes comprises. Avancez jusqu'au Croiseur Moustache.",
        "Tom Frank vous a collé une fausse moustache : les gardes vous saluent. Avancez jusqu'à la Planète Moustache.",
        "Tom Frank a perdu le ticket de parking de votre fusée : prenez la suivante. Avancez jusqu'à la prochaine navette.",
        'Tom Frank a enclenché la marche arrière à la vitesse de la lumière. Reculez de 3 cases.',
        'Tom Frank a donné votre portefeuille à manger à un trou noir. Payez 50 €.',
        'Tom Frank vend votre vieux robot comme « antiquité du futur ». Recevez 150 €.',
        'Tom Frank fait ses créneaux en fusée, et vos toits servent de butée. Payez 25 € par maison et 100 € par hôtel.',
        "Tom Frank offre un café au gardien de la boucle. Le même, toutes les dix minutes. Carte « Coupe-boucle » : gardez-la jusqu'à ce qu'elle serve.",
        "Tom Frank a garé votre vaisseau en double file sur les anneaux de Saturne. Payez 30 € d'amende.",
        "Tom Frank lance le karaoké à l'Opéra des méduses, et c'est vous la vedette : chaque joueur vous verse 20 €.",
        'Tom Frank vous a fait élire maire de la galaxie sans vous demander. Offrez 25 € à chaque joueur.',
        "Tom Frank a gagné deux nuits avec vue sur les étoiles. On ne voit que ça. Avancez jusqu'au Palace en orbite.",
        "Tom Frank a oublié son casse-croûte dans le cockpit. Avancez jusqu'à la Fusée 24 Heures pour le récupérer."
      ],
      ar: [
        'Tom Frank remonte le temps et vous souffle les numéros du loto. Recevez 200 €.',
        'Vous prêtez un stylo à un scribe égyptien. Tom Frank le revend aux enchères quatre mille ans plus tard. Recevez 100 €.',
        "Tom Frank retrouve 50 € dans la poche d'une armure… de 1356. Recevez 50 €.",
        "Tom Frank a appuyé sur le bouton « surtout pas ». Avancez jusqu'à la Fin des temps.",
        'Tom Frank vous rembourse un café bu en 1851, sans les intérêts. Recevez 20 €.',
        'Tom Frank paie sa tournée à toutes les époques, avec votre carte. Payez 20 € à chaque joueur.',
        'Tom Frank fait visiter la préhistoire en petit train, et vous tenez la caisse : chaque joueur vous verse 15 €.',
        "Tom Frank vous a présenté à vous-même. Vous vous êtes serré la main, et le temps s'est coincé. Allez directement dans la boucle, sans toucher votre salaire.",
        "Tom Frank a trouvé le bouton « avance rapide ». Carte « Coupe-boucle » : gardez-la jusqu'à ce qu'elle serve.",
        'Tom Frank a invité des Vikings à prendre le café. Dégâts : payez 40 € par maison et 115 € par hôtel.',
        'Tom Frank a passé votre sablier à la machine. Vous avez perdu trois semaines. Payez 50 €.',
        "Tom Frank a rempli votre déclaration d'impôts de l'an 3000, avec de l'avance. Recevez 60 €.",
        "Tom Frank a oublié ses clés… il y a douze mille ans. Reculez jusqu'à la Grotte à louer.",
        "Bouchon dans le couloir du temps : Tom Frank roule devant vous, à 30 ans à l'heure. Reculez de 2 cases.",
        "Tom Frank a gagné un week-end de rêve. Il n'a pas lu la ligne « apportez votre bois ». Avancez jusqu'au Château mal chauffé.",
        'Tom Frank a laissé le Chronotram au même arrêt pendant deux siècles. Payez 30 € de stationnement.',
        'Votre vous du futur vous rend les 100 € prêtés à Tom Frank. Ne posez pas de questions. Recevez 100 €.',
        "Tom Frank a remis toutes les horloges à zéro, et tout recommence. Avancez jusqu'à la case Décollage.",
        "Tom Frank a rencontré le gardien dans trois siècles : ils sont devenus très amis. Carte « Coupe-boucle » : gardez-la jusqu'à ce qu'elle serve.",
        "Tom Frank loue son échelle aux bâtisseurs d'une pyramide, coincés au dernier étage. Recevez 50 €.",
        "Tom Frank a emprunté votre machine à remonter le temps… et vous l'a rendue avant-hier, réservoir vide. Payez 40 €.",
        'Tom Frank a égaré son échelle quelque part entre hier et la semaine prochaine. Reculez de 3 cases.',
        "L'échelle de Tom Frank est tombée d'une autre époque, à travers vos toits. Payez 25 € par maison et 100 € par hôtel.",
        "Vous montez à l'échelle de Tom Frank pour remettre l'horloge à l'heure… et vous tombez entre deux secondes. Allez directement dans la boucle, sans toucher votre salaire."
      ],
      quips: ["Tom Frank se l'est empruntée à lui-même, l'an prochain.", 'Elle a déjà servi demain.', 'Le troisième barreau date du Moyen Âge.', 'En apesanteur, elle ne sert à rien. Tom Frank y tient quand même.', "Elle monte jusqu'à mardi."],
      W: {
        to: 'dans la boucle', from: 'de la boucle', jail: 'boucle', jailName: 'Boucle temporelle', out: 'Coupe-boucle',
        flash: 'Paradoxe !', flashLog: 'Repéré par un Drelin !', award: 'Champion de la boucle', fin: 'Victoire homologuée à toutes les époques, sauf la Renaissance.',
        rail: ['navette', 'navettes', 'e'], railT: 'Navettes',
        utils: 'Horlogerie et usine à étoiles', utils2: "L'horlogerie et l'usine",
        park: 'Apesanteur', start: 'Décollage', cards: 'Les cartes Galaxie et Sablier'
      }
    }),

    /* ================= WTF ================= */
    wtf: list([
      'Départ (ou pas)', 'Chaussette orpheline', 'Tiroir à câbles', '', 'Caddie à la roue folle', 'Pigeon en costume', 'Abonnement oublié', 'Chèvre comptable', '', 'Canard philosophe',
      'Réunion', 'Coin du lit', 'Porte « Tirez »', 'Distributeur en panne', 'Petite brique par terre', 'Soucoupe de la vache', 'Glace à la moutarde', '', 'Pull en spaghettis', 'Baignoire de fondue',
      'Sieste offerte', 'Rond-point sans sortie', '', 'Parking niveau −7', "File d'attente infinie", 'Chaise de bureau turbo', 'Tour de Pise droite', 'Usine à trous de gruyère', 'Musée du Vide', 'Phare du désert',
      'Petite réunion ?', 'Groupe de la famille', '', 'Dernier yaourt du frigo', 'Code Wi-Fi de mamie', 'Escargot express', 'Amende pour bâillement', 'Lune en camembert', '', 'Échelle de Tom Frank'
    ], {
      id: 'wtf', title: 'WTF', ed: 'Édition WTF', sub: "Absolument n'importe quoi", kick: "Le grand jeu de l'immobilier (paraît-il)", cur: '🥒',
      worlds: { lm: "N'importe quoi", ar: 'Quotidien' }, deck: { lm: 'Pourquoi ?', ar: 'Ah bon ?' }, emb: { lm: EMB.duck, ar: EMB.sock }, poster: 15,
      bots: ['Jean-Cornichon', 'Mamie Turbo', 'Tata Raclette', 'Monsieur Flûte', 'Poney Bernard', 'Le Stagiaire', 'Sir Pantoufle', 'Gérard Bot'],
      groups: [['Fonds de tiroir', '#6fa23a'], ['Animaux diplômés', '#e0559a'], ['Pièges du quotidien', '#2f9fd0'], ['Cuisine expérimentale', '#dc9a12'], ['Lieux maudits', '#8653cc'], ['Monuments inutiles', '#e5532d'], ['Grands mystères', '#17917f'], ['Trésors de Tom Frank', '#2b2530']],
      lm: [
        "Tom Frank retourne le plateau pour « voir ce qu'il y a dessous ». Avancez jusqu'à la case Départ (ou pas).",
        "Tom Frank vend votre chaise comme œuvre d'art, avec vous dessus. Recevez 200 €.",
        "Tom Frank a dit : « On se fait un petit point rapide ? » Allez directement en réunion, sans toucher votre salaire.",
        "Tom Frank a commandé une fusée et une baguette. Avancez jusqu'à la Lune en camembert.",
        "Tom Frank vous autorise, exceptionnellement, à regarder son échelle. Avancez jusqu'à l'Échelle de Tom Frank.",
        "Tom Frank a échangé vos chaussures contre un véhicule. Avancez jusqu'au prochain engin.",
        'Tom Frank vous apprend le moonwalk. Reculez de 3 cases.',
        'Tom Frank a adopté un dindon à votre nom. Payez 50 € de graines.',
        'Tom Frank a inscrit votre pigeon au concours du plus beau costume : premier prix ! Recevez 150 €.',
        'Tom Frank a repeint vos toits à la béchamel. Nettoyage : payez 25 € par maison et 100 € par hôtel.',
        "Tom Frank vous signe un mot d'excuse valable dans 40 pays. Carte « J'ai piscine » : gardez-la jusqu'à ce qu'elle serve.",
        'Tom Frank a parlé à votre plante verte. Elle a commandé une pizza. Payez 30 €.',
        'Tom Frank ouvre un zoo de chaises, et vous tenez la caisse : chaque joueur vous verse 20 €.',
        'Tom Frank a promis un poney à tout le monde. Offrez plutôt 25 € à chaque joueur.',
        "Tom Frank a vu de la lumière. Dans le désert. Avancez jusqu'au Phare du désert.",
        "Tom Frank est à bord depuis mardi, et il a presque quitté la gare. Avancez jusqu'à l'Escargot express."
      ],
      ar: [
        "Tom Frank retrouve la deuxième chaussette. Un musée vous l'achète. Recevez 200 €.",
        'Vous tenez cinq minutes sans regarder votre téléphone. Tom Frank avait parié sur vous ! Recevez 100 €.',
        'Tom Frank a secoué votre canapé : recevez 50 € et une télécommande de 2004.',
        "Tom Frank l'avait noté sur un papier, rangé dans un livre, prêté à un voisin. Avancez jusqu'au Code Wi-Fi de mamie.",
        "Tom Frank a ri à votre blague. C'est rare : recevez 20 €.",
        "« C'est moi qui invite ! » dit Tom Frank en vous tendant l'addition. Payez 20 € à chaque joueur.",
        "Tom Frank fête votre anniversaire. Ce n'est pas aujourd'hui, mais personne n'ose le dire : chaque joueur vous offre 15 €.",
        'Tom Frank a répondu « à tous » avec votre adresse. Allez directement en réunion, sans toucher votre salaire.',
        "Tom Frank vous a mis le bras dans le plâtre, par sécurité. Carte « J'ai piscine » : gardez-la jusqu'à ce qu'elle serve.",
        'Tom Frank a monté vos meubles sans la notice. Il reste onze vis. Payez 40 € par maison et 115 € par hôtel.',
        'Tom Frank a accepté tous les cookies à votre place. Payez 50 € de dentiste.',
        'Tom Frank a rendu toutes vos bouteilles consignées depuis 1998. Recevez 60 €.',
        "Tom Frank a fait votre lessive, avec amour et sans méthode. Reculez jusqu'à la Chaussette orpheline.",
        'Vous dites au revoir, mais Tom Frank relance la conversation sur le pas de la porte. Reculez de 2 cases.',
        "Tom Frank conduit, et il est très sûr de lui. Avancez jusqu'au Rond-point sans sortie.",
        'Tom Frank a mis « une petite pièce » dans la machine à pinces. Trente fois. Payez 30 €.',
        'Tom Frank vous rend enfin vos 100 €, un par un, en comptant à voix haute. Recevez 100 €.',
        "Tom Frank a éteint puis rallumé le plateau. Tout remarche. Avancez jusqu'à la case Départ (ou pas).",
        "Tom Frank imite très bien la voix de votre médecin. Carte « J'ai piscine » : gardez-la jusqu'à ce qu'elle serve.",
        "Vous prêtez l'échelle de Tom Frank à une girafe qui a le vertige. Elle vous remercie : recevez 50 €.",
        'Tom Frank a réparé votre grille-pain. Il fait aussi radio, maintenant, et il facture. Payez 40 €.',
        'Tom Frank cherche son échelle. Il est monté dessus pour mieux voir. Reculez de 3 cases.',
        "L'échelle de Tom Frank a passé ses vacances chez vous, avec des amies. Payez 25 € par maison et 100 € par hôtel.",
        "Vous montez à l'échelle de Tom Frank pour fuir une réunion. Elle mène à la salle de réunion. Allez-y directement, sans toucher votre salaire."
      ],
      quips: ["Elle descend aussi. C'est très fort.", 'Attention, elle mord le mardi.', "Tom Frank l'appelle Brigitte.", "Elle mène quelque part. Personne n'a vérifié.", "Le cinquième barreau est là pour l'ambiance."],
      W: {
        to: 'en réunion', from: 'de réunion', jail: 'réunion', jailName: 'Réunion', out: "J'ai piscine",
        flash: 'Petite réunion ?', flashLog: 'Le téléphone a sonné !', award: 'Champion de la réunion', fin: 'Résultat vérifié par un cornichon assermenté.',
        rail: ['engin', 'engins', ''], railT: 'Engins',
        utils: 'Distributeur en panne et usine à trous', utils2: "Le distributeur et l'usine",
        park: 'Sieste offerte', start: 'Départ (ou pas)', cards: 'Les cartes Pourquoi ? et Ah bon ?'
      }
    }),

    /* ================= Cinéma ================= */
    cine: list([
      'Action !', 'Ninja contre Mamie', 'Le Requin de la Sarthe', '', 'Ciné-club de quartier', 'Mon voisin le mammouth', 'Popcorn hors de prix', 'Belle-maman à bord', '', 'Trois mariages et un poney',
      'Prison', 'La Cave', 'Ne réponds pas', 'Machine à fumée', 'Le Clown du grenier', 'Multiplexe', 'Le Shérif de Pontlieue', '', 'Poussière et pistolets', 'Pour une échelle de plus',
      'Entracte', 'Un prince sous le sapin', '', "Le Sapin de l'amour", 'Noël à Arlon', 'Drive-in', 'Explosion 4', 'Usine à effets spéciaux', 'Vite, très vite', 'Mission très compliquée',
      'Spoiler !', 'Planète Rillettes', '', "Ils viennent d'en haut", 'Le Robot qui rêvait', 'Salle écran géant', 'Cachet de la star', 'Autant en emporte Tom', '', 'Tom Frank, le film'
    ], {
      id: 'cine', title: 'Cinéma', ed: 'Édition Cinéma · Zougrily Movies', sub: 'Silence, ça tourne !', kick: "Le grand jeu de l'immobilier, le film", cur: '€',
      worlds: { lm: 'Blockbusters', ar: 'Séries B' }, deck: { lm: 'Tapis rouge', ar: 'Coulisses' }, emb: { lm: EMB.star, ar: EMB.vhs }, poster: 39,
      bots: ['Le Cascadeur', 'La Diva', 'Figurant n° 3', 'Le Perchman', 'La Doublure', 'Réal fatigué', 'La Scripte', 'Popcorn'],
      groups: [['Nanars', '#7c8a34'], ['Comédies', '#e0569a'], ['Horreur', '#6d3f9c'], ['Westerns', '#a85f2b'], ['Films de Noël', '#2a8a55'], ["Films d'action", '#ee7420'], ['Science-fiction', '#2b74c4'], ["Chefs-d'œuvre", '#c1121f']],
      lm: [
        "« Coupez ! On la refait ! » Tom Frank n'était pas dans le cadre. Avancez jusqu'à la case Action !",
        "Tom Frank a vendu les droits de votre vie au cinéma. C'est un film catastrophe. Recevez 200 €.",
        "Vous racontez la fin du film dans la file d'attente, et Tom Frank ne l'avait pas vu. Allez directement en prison, sans toucher votre salaire.",
        "Tom Frank remplace l'acteur principal au pied levé, et à l'échelle. Avancez jusqu'à « Autant en emporte Tom ».",
        "Avant-première mondiale, avec Tom Frank dans tous les rôles. Avancez jusqu'à « Tom Frank, le film ».",
        "Tom Frank a réservé deux places, mais il a oublié où. Avancez jusqu'à la prochaine salle.",
        'Tom Frank a marché sur la télécommande : retour rapide ! Reculez de 3 cases.',
        "Tom Frank s'est servi au buffet du tournage. C'était le décor. Payez 50 €.",
        "Tom Frank a envoyé votre film de vacances au festival : prix du public ! Recevez 150 €.",
        'Tom Frank fait ses cascades lui-même, dans vos décors. Payez 25 € par maison et 100 € par hôtel.',
        "Tom Frank connaît toutes les portes du cinéma. Carte « Sortie de secours » : gardez-la jusqu'à ce qu'elle serve.",
        "Tom Frank a mis les pieds sur le fauteuil de devant. C'était celui du directeur. Payez 30 €.",
        'Tom Frank vend vos autographes à la sortie : chaque joueur vous verse 20 €.',
        'Tom Frank lit votre discours de remerciement et oublie tout le monde. Offrez 25 € à chaque joueur pour vous faire pardonner.',
        "Tom Frank doit désamorcer la bombe et hésite entre le fil bleu et l'autre fil bleu. Avancez jusqu'à « Mission très compliquée ».",
        "Tom Frank garde votre place avec son manteau, son sac et son échelle. Avancez jusqu'à la Salle écran géant."
      ],
      ar: [
        'Votre nanar tourné avec Tom Frank devient culte au Japon. Recevez 200 €.',
        'Vous jouez un cadavre dans un téléfilm. Tom Frank vous trouve « très naturel ». Recevez 100 €.',
        'Tom Frank retrouve 50 € sous un strapontin, avec un bonbon de 1987. Recevez 50 € et gardez le bonbon.',
        "Tom Frank est coincé dans le costume du robot. Avancez jusqu'au « Robot qui rêvait » avec un tournevis.",
        'Tom Frank a parlé pendant tout le film : il vous rembourse la place. Recevez 20 €.',
        'Tom Frank a commandé du popcorn à 14 € pour toute la rangée, pourboire en plus. Payez 20 € à chaque joueur.',
        'Tom Frank organise une soirée nanars chez vous : chaque joueur vous verse 15 €.',
        "Le téléphone de Tom Frank sonne en pleine scène de silence… dans votre poche. Allez directement en prison, sans toucher votre salaire.",
        "Le gardien a pleuré devant le film de Tom Frank. Carte « Sortie de secours » : gardez-la jusqu'à ce qu'elle serve.",
        'Tom Frank a commandé de la vraie neige pour vos décors. En juillet. Payez 40 € par maison et 115 € par hôtel.',
        'Tom Frank a renversé son soda sur la caméra. Payez 50 €.',
        "Tom Frank a revendu vos lunettes 3D d'occasion, un verre à la fois. Recevez 60 €.",
        "Mamie réclame un deuxième combat, et Tom Frank arbitre. Reculez jusqu'à « Ninja contre Mamie ».",
        "Tom Frank passe devant toute la rangée en s'excusant, et écrase tous les pieds. Reculez de 2 cases.",
        "Tom Frank a fait neiger sur le plateau avec de la purée en flocons. Avancez jusqu'à « Un prince sous le sapin ».",
        "Tom Frank a loué une cassette en 1996 et ne l'a jamais rendue. À votre nom. Payez 30 €.",
        'Le producteur vous rend enfin les 100 € que Tom Frank vous devait. Recevez 100 €.',
        "Tom Frank a remonté la bobine à l'envers : tout repart du début. Avancez jusqu'à la case Action !",
        "Tom Frank a peint une fausse porte très réaliste. Carte « Sortie de secours » : gardez-la jusqu'à ce qu'elle serve.",
        "Tom Frank loue son échelle à l'équipe lumière, et vous touchez la commission. Recevez 50 €.",
        'Tom Frank a « amélioré » votre scénario au stylo rouge. Payez 40 € pour le réimprimer.',
        "L'échelle de Tom Frank est dans le champ. On refait la scène : reculez de 3 cases.",
        "L'échelle de Tom Frank a glissé contre le décor, qui est tombé sur le décor d'à côté. Payez 25 € par maison et 100 € par hôtel.",
        "Vous montez à l'échelle de Tom Frank pour voir le film gratuitement par la lucarne. Allez directement en prison, sans toucher votre salaire."
      ],
      quips: ['Cette échelle fait ses cascades elle-même.', "Elle a son nom au générique, en plus gros que toi.", 'Silence, échelle au repos.', "Tom Frank l'a refusée à trois studios.", 'Le troisième barreau est joué par une doublure.'],
      W: {
        flash: 'Spoiler !', flashLog: 'Fin du film racontée !', award: 'Spoileur en série', fin: 'Clap de fin, générique, et toute la salle se lève.',
        rail: ['salle', 'salles', 'e'], railT: 'Salles de cinéma',
        utils: 'Machine à fumée et usine à effets', utils2: 'La machine et l\'usine',
        park: 'Entracte', start: 'Action !', cards: 'Les cartes Tapis rouge et Coulisses'
      }
    })
  };
  M.THEME_IDS = ['lma', 'cosmo', 'wtf', 'cine'];
  M.LOGO_ZM = '@ZOUGRILY@'; // logo de la chaîne, pour le plateau Cinéma

  Object.values(TH).forEach(t => {
    t.W = { ...W0, ...t.W };
    if (t.id === 'lma') return;
    t.names = t.names.map((n, i) => nb(n || 'Carte ' + t.deck[T[i].deck]));
    ['lm', 'ar'].forEach(d => { t[d] = t[d].map(x => nb(x).replace(/ €/g, '\u00a0' + t.cur)); t.deck[d] = nb(t.deck[d]); });
    Object.keys(t.W).forEach(k => { if (typeof t.W[k] === 'string') t.W[k] = nb(t.W[k]); });
    t.quips = t.quips.map(nb); t.sub = nb(t.sub);
  });

  /* ---------- l'heure qu'il est ---------- */
  // Au fil de la partie, chaque plateau change de lumière et affiche son heure à lui.
  // clock(p, r, n) : p = avancée de 0 à 1, r = tour, n = rang du joueur dans le tour → [icône, texte, infobulle].
  // sky : teinte du décor autour du plateau classique, [avancée, rouge, vert, bleu, force].
  const tours = (l, r) => nb(l[(Math.max(1, r) - 1) % l.length]);
  TH.lma.clock = p => { const m = Math.round(16 * 60 + p * 1440) % 1440, h = Math.floor(m / 60); return [h >= 22 || h < 6 ? 'moon' : 'sun', h + '\u00a0h\u00a0' + String(m % 60).padStart(2, '0'), 'Comme aux 24 Heures : départ à 16 h, arrivée à 16 h le lendemain']; };
  TH.lma.sky = [[0, 0, 0, 0, 0], [0.16, 255, 150, 60, 0.12], [0.25, 255, 84, 30, 0.26], [0.33, 6, 10, 36, 0.62], [0.54, 6, 10, 36, 0.62], [0.63, 190, 110, 190, 0.2], [0.76, 0, 0, 0, 0], [1, 0, 0, 0, 0]];
  const EPOQUES = ["Aujourd'hui", 'Hier soir', "L'an 1789", 'Moyen Âge, un mardi', "L'an zéro", 'Préhistoire', 'Jurassique', 'Big Bang + 5 min', 'Juste avant', 'Nulle part', 'Après-demain', "L'an 2100", "L'an 3000", "L'an 3000 bis", 'Un jeudi de 8412', 'Fin des temps', 'Fin des temps + 1', 'Retour en 1912', "L'été 36", 'Dans 5 minutes', 'Il y a 5 minutes', 'Renaissance', 'Âge du bronze', 'Âge du café', 'Année-lumière 7', "L'an moins 52", '1999, minuit', "L'an 2999", 'Presque revenu', 'Enfin, ici'];
  TH.cosmo.clock = (p, r) => ['glass', tours(EPOQUES, r), "La station voyage : une époque par tour"];
  TH.cosmo.sky = [[0, 0, 0, 0, 0], [0.25, 255, 110, 60, 0.2], [0.5, 20, 80, 240, 0.26], [0.75, 210, 80, 220, 0.18], [1, 0, 0, 0, 0]];
  const HEURES = ['8 h 72', 'Midi moins oups', '25 h 61', 'Mardi et demi', "L'heure du goûter", 'Tard hier', 'Moins le quart', '14 h 99', 'Bientôt tout à l\'heure', 'Minuit et quart', 'Demain matin, hier', '3 h 14 159', 'Cornichon passé', '0 h pile ou face', 'Presque jamais', 'Dimanche, 8 h jeudi', '17 h et des miettes', "L'heure d'hiver, l'été", '12 h 12 h 12', 'Déjà ?', 'Encore 8 h', 'Fromage moins cinq', 'Minuit, mais fort', '22 h, version longue', 'Pile à côté', 'Vers là', "L'heure de la sieste", 'Avant-midi vingt', "L'heure de partir", 'Trop tard'];
  TH.wtf.clock = (p, r) => [p > 0.3 && p < 0.62 ? 'moon' : 'sun', tours(HEURES, r), "L'horloge a été réparée par Tom Frank"];
  TH.wtf.sky = [[0, 0, 0, 0, 0], [0.16, 255, 200, 90, 0.18], [0.26, 255, 110, 90, 0.36], [0.35, 26, 18, 84, 0.66], [0.56, 18, 26, 84, 0.66], [0.65, 255, 150, 190, 0.32], [0.78, 0, 0, 0, 0], [1, 0, 0, 0, 0]];
  TH.cine.clock = (p, r, n) => ['clap', 'Scène\u00a0' + r + ', prise\u00a0' + (1 + (r * 7 + n * 5) % 6), 'Chaque tour est une scène, avec son éclairage'];
  TH.cine.sky = [[0, 0, 0, 0, 0], [0.17, 255, 150, 50, 0.16], [0.34, 24, 50, 200, 0.32], [0.47, 24, 50, 200, 0.32], [0.6, 20, 160, 100, 0.22], [0.76, 240, 20, 90, 0.22], [0.9, 0, 0, 0, 0], [1, 0, 0, 0, 0]];

  M.THEME = TH.lma; M.W = TH.lma.W; M.CUR = TH.lma.cur;
  // Change de plateau : les tableaux du jeu gardent la même identité, tout le code qui les tient voit les nouveaux noms.
  M.setTheme = id => {
    const t = TH[id] || TH.lma;
    M.THEME = t; M.W = t.W; M.CUR = t.cur;
    T.forEach((x, i) => { x.name = t.names[i]; x.b = t.short[i] || ''; x.icon = t.icons ? t.icons[i] : 'none'; });
    G.forEach((g, i) => { g.name = t.groups[i][0]; g.color = t.groups[i][1]; });
    ['lm', 'ar'].forEach(d => { C[d].forEach((c, i) => { c.text = t[d][i]; }); M.DECK_NAME[d] = t.deck[d]; });
    M.BOT_NAMES.splice(0, M.BOT_NAMES.length, ...t.bots);
    return t;
  };
})(window.M);
