// La Mise, suite : une deuxième série de dix questions pour chaque thème de mise.js (même ordre, du niveau 1 au niveau 10),
// puis des thèmes en plus. Même format que mise.js. Le jeu alterne les deux séries d'un thème pour ne pas reposer les mêmes questions.
(() => {
const lire = l => l.trim().split('\n').map(l => { const [q, a, alt] = l.split('|'); return { q, a: a.replace('*', ''), last: a.endsWith('*'), alt: alt ? alt.split(',') : [] }; });
const SERIE2 = {
'Harry Potter': `
Quel est le prénom du meilleur ami roux de Harry ?|Ron|Ronald,Ron Weasley
Quelle marque en forme d'éclair Harry porte-t-il sur le front ?|Une cicatrice|cicatrice
Quel géant barbu est le garde-chasse de Poudlard ?|Hagrid|Rubeus Hagrid
Qui dirige Poudlard quand Harry y entre ?|Albus Dumbledore*
Quelle petite balle dorée et ailée l'attrapeur doit-il saisir au Quidditch ?|Le Vif d'or|Vif d'or,Golden Snitch,Snitch
Dans quelle prison les sorciers sont-ils enfermés ?|Azkaban
Comment s'appelle le serpent de Voldemort ?|Nagini
Quelle potion permet de prendre l'apparence de quelqu'un d'autre ?|Le Polynectar|Polynectar,Polyjuice
Comment s'appelle l'hippogriffe que Harry et Hermione sauvent de l'exécution ?|Buck|Buckbeak
Quel est le nom de jeune fille de Lily, la mère de Harry ?|Evans|Lily Evans`,
'Star Wars': `
Quel est le prénom du héros Skywalker de la première trilogie ?|Luke|Luke Skywalker
Quel méchant en armure noire respire bruyamment ?|Dark Vador|Darth Vader,Vador,Vader
Quel grand compagnon poilu copilote le Faucon Millenium ?|Chewbacca|Chewie
Quel petit droïde bleu et blanc communique par bips ?|R2-D2|R2D2,R2 D2,D2-R2,D2R2
Quelle station spatiale peut détruire une planète entière ?|L'Étoile de la Mort|Étoile de la Mort,Étoile noire,Death Star
Quel est le vrai nom de Dark Vador ?|Anakin Skywalker|Anakin
Qui a créé Star Wars ?|George Lucas*
Quelle planète-capitale de la République est entièrement recouverte par une ville ?|Coruscant
Quel acteur prête sa voix à Dark Vador en version originale ?|James Earl Jones*
Quelle est la planète natale de Chewbacca ?|Kashyyyk|Kashyyk,Kashyk`,
'Marvel': `
Quel héros porte un bouclier rond aux couleurs de l'Amérique ?|Captain America|Steve Rogers
Quel dieu nordique blond manie un marteau ?|Thor
Quel frère adoptif de Thor est le dieu de la malice ?|Loki
Quel arbre vivant ne sait dire que « Je s'appelle… » ?|Groot
Quel est le vrai nom de Spider-Man ?|Peter Parker
Quel acteur joue Iron Man au cinéma ?|Robert Downey Jr|Robert Downey,Downey Jr,Downey,Robert Downey Junior
Quel scénariste, célèbre pour ses apparitions dans les films, a cocréé Spider-Man et les X-Men ?|Stan Lee*
Combien y a-t-il de Pierres d'Infinité ?|6
Quel est le vrai nom du Soldat de l'Hiver ?|Bucky Barnes|James Buchanan Barnes,Bucky,James Barnes,Barnes
Sur quelle lune Thanos est-il né ?|Titan`,
'Le Seigneur des anneaux': `
Comment s'appellent les petits êtres aux pieds poilus qui vivent dans la Comté ?|Les Hobbits|Hobbits,Hobbit,Semi-hommes
Quel fidèle jardinier accompagne Frodon jusqu'au bout ?|Sam|Samsagace,Sam Gamegie,Samwise,Sam Gamgee
Quel elfe archer blond fait partie de la Communauté ?|Legolas
Quel nain à la hache fait partie de la Communauté ?|Gimli
Quel seigneur des ténèbres a forgé l'Anneau unique ?|Sauron
Quel oncle de Frodon a trouvé l'Anneau dans Le Hobbit ?|Bilbon|Bilbon Sacquet,Bilbo,Bilbo Baggins
Combien de membres compte la Communauté de l'Anneau ?|9
Quel magicien blanc trahit les siens pour servir Sauron ?|Saroumane|Saruman
Quel acteur joue Gollum en capture de mouvement ?|Andy Serkis*
Comment s'appelle l'araignée géante qui attaque Frodon ?|Arachne|Shelob,Araigne`,
'Disney et Pixar': `
Quelle princesse perd sa pantoufle de verre à minuit ?|Cendrillon|Cinderella
Quel pantin de bois voit son nez s'allonger quand il ment ?|Pinocchio
Quel éléphanteau vole grâce à ses grandes oreilles ?|Dumbo
Dans La Reine des neiges, comment s'appelle le bonhomme de neige ?|Olaf
Dans Toy Story, comment s'appelle le cow-boy ?|Woody
Dans Le Monde de Nemo, quelle espèce de poisson est Nemo ?|Un poisson-clown|poisson-clown,poisson clown,clown
Dans Le Roi lion, comment s'appelle le frère de Mufasa ?|Scar
Qui est la méchante de La Belle au bois dormant ?|Maléfique|Maleficent
Quel est le tout premier long métrage de Pixar, sorti en 1995 ?|Toy Story
Dans Les Indestructibles, quelle créatrice de costumes interdit les capes ?|Edna Mode|Edna`,
'Doctor Who': `
De quelle couleur est le TARDIS ?|Bleu|bleue
Quels robots humanoïdes argentés veulent « mettre à niveau » les humains ?|Les Cybermen|Cybermen,Cyberman,Cyberhommes
À quel peuple appartient le Docteur ?|Les Seigneurs du Temps|Seigneurs du Temps,Seigneur du Temps,Time Lords,Time Lord
Comment appelle-t-on le changement de corps du Docteur quand il meurt ?|La régénération|régénération
Quel ennemi juré du Docteur est lui aussi un Seigneur du Temps ?|Le Maître|Maître,The Master,Missy
Quelle compagne du Dixième Docteur devient « la femme la plus importante de l'univers » ?|Donna Noble|Donna
Quel acteur joue le Onzième Docteur ?|Matt Smith*
Quelle actrice devient en 2017 la première femme à jouer le Docteur ?|Jodie Whittaker*
Qui est le créateur des Daleks dans la série ?|Davros
Sur quelle planète sont nés les Daleks ?|Skaro`,
'Game of Thrones': `
Quelles créatures crachant du feu Daenerys élève-t-elle ?|Des dragons|dragons,dragon
Quelle famille a pour emblème un loup ?|Les Stark|Stark
Quel grand rempart de glace protège le royaume au nord ?|Le Mur|Mur,The Wall
Quelle famille blonde et riche a pour emblème un lion ?|Les Lannister|Lannister
Quel jeune roi cruel meurt empoisonné à son propre mariage ?|Joffrey|Joffrey Baratheon
Quel garçon d'écurie ne sait dire que son propre nom ?|Hodor
Quelle actrice joue Daenerys ?|Emilia Clarke*
Comment surnomme-t-on le massacre des Stark pendant un mariage ?|Les Noces pourpres|Noces pourpres,Red Wedding,Noces rouges
Quel est le vrai prénom de Jon Snow, révélé à la fin de la série ?|Aegon|Aegon Targaryen
Quelle est la devise de la maison Greyjoy ?|Nous ne semons pas|We do not sow,On ne sème pas`,
'Les films d\'horreur': `
Quelle créature suce le sang et craint l'ail ?|Le vampire|vampire,vampires,Dracula
Quel monstre couvert de bandelettes sort de son sarcophage ?|La momie|momie
Comment appelle-t-on les morts-vivants qui dévorent les vivants ?|Les zombies|zombies,zombie,morts-vivants
Quel comte vampire vit en Transylvanie ?|Dracula|Comte Dracula
Dans quel film de 1973 une fillette possédée fait-elle tourner sa tête ?|L'Exorciste|Exorciste,The Exorcist
Quelle poupée de porcelaine hantée vient de la saga Conjuring ?|Annabelle
Quel film de 1999 suit des étudiants perdus en forêt, caméra à l'épaule ?|Le Projet Blair Witch|Projet Blair Witch,Blair Witch,The Blair Witch Project
Quel acteur joue Jack Torrance dans Shining ?|Jack Nicholson*
Quel réalisateur a créé Freddy Krueger et la saga Scream ?|Wes Craven*
Dans Massacre à la tronçonneuse, quel est le surnom du tueur au masque de peau ?|Leatherface|Face de cuir`,
'Mario': `
De quelle couleur est la casquette de Luigi ?|Verte|vert
Que ramasse Mario pour gagner une vie au bout de cent ?|Des pièces|pièces,pièce,pièces d'or
Quel objet fait grandir Mario ?|Un champignon|champignon,super champignon
Quel petit personnage à tête de champignon sert la princesse Peach ?|Toad
Quel rival grimaçant de Mario s'habille en jaune et violet ?|Wario
Quel gorille à cravate rouge est une star de Nintendo ?|Donkey Kong|DK
Dans quel royaume vit la princesse Peach ?|Le Royaume Champignon|Royaume Champignon,Mushroom Kingdom
Quelle princesse de l'espace apparaît dans Super Mario Galaxy ?|Harmonie|Rosalina
En quelle année sort Super Mario Bros. sur NES au Japon ?|1985
Quel compositeur a écrit le thème de Super Mario Bros. ?|Koji Kondo*`,
'Zelda': `
De quelle couleur est la tunique de Link dans la plupart des jeux ?|Verte|vert
Avec quoi Link se protège-t-il des coups ?|Un bouclier|bouclier
Que perd Link quand il est touché ?|Des cœurs|cœurs,coeurs,coeur,cœur,un cœur
Quelle monnaie utilise-t-on à Hyrule ?|Les rubis|rubis,rupees
Comment s'appelle la jument de Link ?|Epona
Quel jeu de 2023 est la suite de Breath of the Wild ?|Tears of the Kingdom|TOTK,Zelda Tears of the Kingdom
Quel peuple aquatique a pour princesse Ruto ?|Les Zoras|Zoras,Zora
Dans Twilight Princess, quelle créature chevauche Link changé en loup ?|Midona|Midna
Dans The Wind Waker, comment s'appelle le bateau parlant de Link ?|Le Lion rouge|Lion rouge,King of Red Lions
Dans Link's Awakening, sur quelle île Link s'échoue-t-il ?|Cocolint|Koholint`,
'Pokémon': `
De quelle couleur est Pikachu ?|Jaune
Quel est le prénom du héros du dessin animé en français ?|Sacha|Ash
Quel Pokémon de départ est une petite tortue bleue ?|Carapuce|Squirtle
Quel Pokémon rose endort tout le monde en chantant ?|Rondoudou|Jigglypuff
En quoi évolue Pikachu avec une Pierre Foudre ?|Raichu
Quel Pokémon chat qui parle accompagne Jessie et James ?|Miaouss|Meowth
Quel Pokémon peut évoluer en Aquali, Voltali ou Pyroli ?|Évoli|Evoli,Eevee
Quelle carpe inutile évolue en Léviator ?|Magicarpe|Magikarp
Quelle ville de Kanto abrite la tour Pokémon et ses fantômes ?|Lavanville|Lavender Town
Quel est le numéro de Pikachu dans le Pokédex ?|25`,
'Mangas et animés': `
Dans One Piece, quel chapeau porte Luffy ?|Un chapeau de paille|chapeau de paille,paille
Combien de Dragon Balls faut-il réunir pour invoquer le dragon ?|7
Quel est le métier de Naruto ?|Ninja|shinobi
Dans Dragon Ball, quel prince des Saiyans est le rival de Goku ?|Vegeta|Végéta
Quel détective lycéen est rajeuni en enfant à lunettes ?|Conan|Détective Conan,Conan Edogawa,Shinichi Kudo,Shinichi
Dans My Hero Academia, comment appelle-t-on les super-pouvoirs ?|Les Alters|Alters,Alter,Quirks,Quirk
Quel réalisateur a signé Mon voisin Totoro et Princesse Mononoké ?|Hayao Miyazaki*
Dans Fullmetal Alchemist, quel est le prénom du frère dont l'âme habite une armure ?|Alphonse|Al,Alphonse Elric
Dans Death Note, quel dieu de la mort adore les pommes ?|Ryuk
Qui est l'auteur de Naruto ?|Masashi Kishimoto*`,
'L\'espace': `
Sur quelle planète vivons-nous ?|La Terre|Terre
Quelle planète est entourée de grands anneaux ?|Saturne
Comment appelle-t-on une personne qui voyage dans l'espace ?|Un astronaute|astronaute,cosmonaute,spationaute
Quelle galaxie abrite notre système solaire ?|La Voie lactée|Voie lactée,Milky Way
Quelle agence spatiale américaine a envoyé des hommes sur la Lune ?|La NASA|NASA
Quel Français a séjourné deux fois dans la Station spatiale internationale, en 2016 et en 2021 ?|Thomas Pesquet*
Quelle planète naine a perdu son statut de planète en 2006 ?|Pluton
Quelle chienne est le premier être vivant mis en orbite, en 1957 ?|Laïka|Laika
Quelle est l'étoile la plus proche du Soleil ?|Proxima du Centaure|Proxima Centauri,Proxima
Quel volcan de Mars est le plus haut du système solaire ?|Olympus Mons|Mont Olympe,Olympus`,
'La mythologie grecque': `
Sur quelle montagne vivent les dieux grecs ?|L'Olympe|Olympe,mont Olympe
Quel dieu règne sur les Enfers ?|Hadès
Quel cheval ailé est né du sang de Méduse ?|Pégase|Pegasus
Quelle déesse de l'amour est née de l'écume ?|Aphrodite
Quel héros rusé met dix ans à rentrer à Ithaque ?|Ulysse|Odysseus
Quelle déesse de la sagesse est sortie tout armée du crâne de Zeus ?|Athéna
Qui ouvre la jarre qui libère tous les maux de l'humanité ?|Pandore
Quel héros tranche la tête de Méduse ?|Persée
Quel artisan construit le Labyrinthe, puis des ailes de cire pour s'en évader ?|Dédale
Quel fleuve des Enfers le passeur Charon fait-il traverser aux morts ?|Le Styx|Styx,Achéron`,
'La géographie': `
Quelle est la capitale de l'Espagne ?|Madrid
Quel pays a la forme d'une botte ?|L'Italie|Italie
Quelle est la plus haute montagne du monde ?|L'Everest|Everest,mont Everest
Quel est le plus grand pays du monde ?|La Russie|Russie
Quel fleuve traverse Londres ?|La Tamise|Tamise,Thames
Quel est le pays le plus peuplé du monde depuis 2023 ?|L'Inde|Inde
Quelle est la capitale de la Turquie ?|Ankara
Quel détroit sépare l'Espagne du Maroc ?|Le détroit de Gibraltar|Gibraltar,détroit de Gibraltar
Quelle est la capitale de la Nouvelle-Zélande ?|Wellington
Quel est le lac le plus profond du monde ?|Le lac Baïkal|Baïkal,Baikal,lac Baikal`,
'Le corps humain': `
Combien d'yeux a un être humain ?|2
Quel organe permet de penser ?|Le cerveau|cerveau
Quel liquide rouge circule dans les veines ?|Le sang|sang
Quel est le plus grand organe du corps humain ?|La peau|peau
Combien de sens attribue-t-on classiquement à l'être humain ?|5
Quel organe produit la bile et filtre les toxines ?|Le foie|foie
Quelle protéine des globules rouges transporte l'oxygène ?|L'hémoglobine|hémoglobine
Combien de vertèbres cervicales a-t-on dans le cou ?|7
Quel groupe sanguin est dit donneur universel ?|O négatif|O-,O neg,O moins,O
Quel petit os du cou, en forme de U, n'est relié à aucun autre os ?|L'os hyoïde|hyoïde,os hyoide,hyoide`,
'La Seconde Guerre mondiale': `
Quel dictateur dirigeait l'Allemagne nazie ?|Adolf Hitler*
Quel pays a largué les bombes atomiques sur le Japon ?|Les États-Unis|États-Unis,USA,Etats-Unis,Amérique
Quel Premier ministre britannique promet « du sang, de la peine, des larmes et de la sueur » ?|Winston Churchill*
Quelle adolescente juive a écrit son journal cachée à Amsterdam ?|Anne Frank
Quel maréchal dirige le régime de Vichy ?|Philippe Pétain*
Quel dictateur dirige l'Italie fasciste ?|Benito Mussolini*
Quelle deuxième ville japonaise est frappée par une bombe atomique ?|Nagasaki
Quel préfet unifie la Résistance avant de mourir en 1943 ?|Jean Moulin*
Dans quelle ville allemande les dirigeants nazis sont-ils jugés après la guerre ?|Nuremberg|Nürnberg
Dans quelle ville de Crimée Churchill, Roosevelt et Staline se réunissent-ils en février 1945 ?|Yalta`,
'Les animaux': `
Quel animal aboie ?|Le chien|chien
Quel animal a un très long cou ?|La girafe|girafe
Quel animal a une trompe ?|L'éléphant|éléphant
Quel animal noir et blanc se nourrit de bambou ?|Le panda|panda,panda géant
Comment appelle-t-on le petit de la vache ?|Le veau|veau
Quel est le plus grand oiseau du monde ?|L'autruche|autruche
Quel poisson remonte les rivières pour pondre là où il est né ?|Le saumon|saumon
Quel est le plus grand reptile du monde ?|Le crocodile marin|crocodile marin,crocodile,crocodile de mer
Quel mammifère est le seul à être couvert d'écailles ?|Le pangolin|pangolin
Comment appelle-t-on le petit du lièvre ?|Le levraut|levraut`,
'L\'histoire de France': `
Quel monument parisien en fer a été construit pour l'Exposition universelle de 1889 ?|La tour Eiffel|tour Eiffel,Eiffel
Dans quel château vivait Louis XIV ?|Versailles|Château de Versailles
Quelle reine, épouse de Louis XVI, est guillotinée en 1793 ?|Marie-Antoinette|Marie Antoinette
Quel général devient le premier président de la Ve République ?|Charles de Gaulle|De Gaulle,Général de Gaulle
Quel roi aurait dit « Paris vaut bien une messe » ?|Henri IV|Henri 4
En quelle année est signé l'armistice de la Première Guerre mondiale ?|1918
Quel roi des Francs est baptisé à Reims vers 496 ?|Clovis
Quel cardinal, ministre de Louis XIII, a fondé l'Académie française ?|Richelieu|Cardinal de Richelieu
En quelle année est signé l'édit de Nantes ?|1598
Quelle bataille de 1214 voit triompher Philippe Auguste ?|Bouvines|La bataille de Bouvines`,
'Le football': `
Quel joueur a le droit de prendre le ballon avec les mains ?|Le gardien|gardien,gardien de but,goal
De quelle couleur est le carton qui expulse un joueur ?|Rouge
Combien de minutes dure un match, hors prolongations ?|90|90 minutes,90 min
Quel Portugais est surnommé CR7 ?|Cristiano Ronaldo|Ronaldo
Quel pays a gagné la Coupe du monde 2022 ?|L'Argentine|Argentine
Quel club espagnol joue au stade Santiago-Bernabéu ?|Le Real Madrid|Real Madrid,Real
Qui est le sélectionneur des Bleus champions du monde en 2018 ?|Didier Deschamps*
Quel Brésilien, triple champion du monde, était surnommé « le Roi » ?|Pelé
Quel club anglais a pour hymne You'll Never Walk Alone ?|Liverpool
Quel pays a organisé et gagné la toute première Coupe du monde, en 1930 ?|L'Uruguay|Uruguay`,
'Le fromage': `
Quel animal donne le lait du fromage de chèvre ?|La chèvre|chèvre
Quel fromage à trous associe-t-on à la Suisse ?|L'emmental|emmental,gruyère
Quelle marque de fromage a pour emblème une vache hilare ?|La vache qui rit|vache qui rit
Quel plat consiste à tremper du pain dans du fromage fondu ?|La fondue|fondue,fondue savoyarde
Quel fromage grec blanc met-on dans les salades ?|La feta|feta,féta
Quel petit fromage rond enrobé de cire rouge glisse-t-on dans les cartables ?|Le Babybel|Babybel
Quel fromage bleu italien porte le nom d'une ville proche de Milan ?|Le gorgonzola|gorgonzola
Quel fromage du Jura est traversé par une raie noire ?|Le morbier|morbier
Quel fromage de Bourgogne à croûte orange est réputé pour son odeur ?|L'époisses|époisses,epoisses
Quelle enzyme, tirée de l'estomac du veau, fait cailler le lait ?|La présure|présure`,
'La bouffe': `
Quel aliment les poules pondent-elles ?|Des œufs|œufs,oeufs,oeuf,œuf
Avec quel fruit fait-on le cidre ?|La pomme|pomme,pommes
Quel sandwich américain glisse un steak haché dans un pain rond ?|Le hamburger|hamburger,burger
De quel pays viennent les tacos et les burritos ?|Le Mexique|Mexique
Quel plat espagnol de riz jaune se cuisine dans une grande poêle ?|La paella|paella,paëlla
Avec quel pois fait-on le houmous ?|Le pois chiche|pois chiche,pois chiches
Quelle pâte verte et piquante accompagne les sushis ?|Le wasabi|wasabi
Quelle spécialité lyonnaise en forme de fuseau se prépare souvent au brochet ?|La quenelle|quenelle,quenelles
Quel gâteau en forme de roue rend hommage à une course cycliste ?|Le paris-brest|paris-brest,paris brest
Quel « cinquième goût », après le sucré, le salé, l'acide et l'amer, a été identifié au Japon ?|L'umami|umami`,
'Internet': `
Quelle messagerie verte au logo de téléphone appartient à Meta ?|WhatsApp
Quel symbole trouve-t-on dans toutes les adresses e-mail ?|L'arobase|arobase,@,arobas
Sur quel site commande-t-on des colis à l'entreprise fondée par Jeff Bezos ?|Amazon
Quelle appli de photos au logo d'appareil coloré appartient à Meta ?|Instagram|Insta
Sur quelle plateforme violette regarde-t-on des streams de jeux vidéo ?|Twitch
Comment appelle-t-on un message indésirable envoyé en masse ?|Un spam|spam,pourriel
Quelle application au fantôme jaune fait disparaître les messages ?|Snapchat|Snap
Quel site d'enchères en ligne a été lancé en 1995 ?|eBay
Quel youtubeur suédois a longtemps eu la chaîne individuelle la plus suivie du monde ?|PewDiePie
Quel ancêtre d'Internet a été créé par l'armée américaine en 1969 ?|ARPANET`,
'Les années 2000': `
Quel sorcier à lunettes triomphe au cinéma à partir de 2001 ?|Harry Potter
Quel petit baladeur blanc Apple lance-t-il en 2001 ?|L'iPod|iPod
Quel ogre vert devient une star du cinéma d'animation en 2001 ?|Shrek
Quel Français donne un coup de tête à Materazzi en finale de la Coupe du monde 2006 ?|Zinédine Zidane|Zidane,Zizou
Quelle console portable à deux écrans Nintendo lance-t-il en 2004 ?|La Nintendo DS|Nintendo DS,DS
Quel film de James Cameron aux extraterrestres bleus sort en 2009 ?|Avatar
Quelle émission de TF1 fait chanter des élèves dans un château à partir de 2001 ?|Star Academy|Star Ac,La Star Academy
Quel groupe féminin issu de Popstars chante « Toutes les femmes de ta vie » ?|L5|L 5
Quelle très jeune chanteuse triomphe en 2005 avec « Un monde parfait » ?|Ilona|Ilona Mitrecey
Quel site racheté par News Corp en 2005 était alors le premier réseau social du monde ?|MySpace|My Space`,
'Les marques': `
Quelle marque de soda a une étiquette rouge et blanche ?|Coca-Cola|Coca,Coca Cola
Quelle marque fabrique la PlayStation ?|Sony
Quelle marque de voitures a pour logo un lion ?|Peugeot
Quelle marque de vêtements a pour logo un crocodile ?|Lacoste
Quelle pâte à tartiner aux noisettes est fabriquée par Ferrero ?|Nutella
Quelle marque de voitures a pour logo un cheval cabré ?|Ferrari
Quelle marque de luxe a pour initiales LV ?|Louis Vuitton|Vuitton
De quel pays vient la marque Nokia ?|La Finlande|Finlande
Quelle marque de sport a été fondée par Rudolf Dassler, le frère du fondateur d'Adidas ?|Puma
Que signifie le nom Lego en danois ?|Joue bien|leg godt,jouer bien,bien jouer`,
'Les jeux de société': `
Quel petit cube à six faces lance-t-on pour tirer un nombre au hasard ?|Un dé|dé,dés
Dans quel jeu aligne-t-on quatre jetons de sa couleur ?|Puissance 4|Puissance Quatre
Dans quel jeu pose-t-on bout à bout des pièces marquées de points, du double blanc au double six ?|Les dominos|dominos,domino
Dans quel jeu opère-t-on un patient sans toucher les bords ?|Docteur Maboul|Dr Maboul,Maboul
Dans quel jeu devine-t-on le personnage de l'adversaire en posant des questions sur son visage ?|Qui est-ce ?|Qui est-ce,Qui est ce
Dans quel jeu coule-t-on les navires adverses en annonçant des cases ?|La bataille navale|bataille navale,Touché-coulé,touché coulé
Dans quel jeu d'ambiance des villageois cherchent-ils les loups cachés parmi eux ?|Les Loups-garous de Thiercelieux|Loups-garous,Loup-garou,Loups garous de Thiercelieux,Loup garou
Dans quel jeu de conquête du monde attaque-t-on des territoires à coups de dés ?|Risk
Dans quel jeu japonais pose-t-on des pierres noires et blanches sur un goban ?|Le go|go,jeu de go
Au Scrabble français, combien de points vaut la lettre Z ?|10`,
'Les tubes': `
Quelle chanteuse colombienne chante Waka Waka ?|Shakira
Quel groupe suédois chante Dancing Queen ?|ABBA
Quel chanteur belge chante Alors on danse ?|Stromae
Quelle chanteuse française chante La Vie en rose ?|Édith Piaf*
Quel chanteur coréen fait danser le monde avec Gangnam Style en 2012 ?|Psy
Quel groupe de rock australien chante Highway to Hell ?|AC/DC|ACDC,AC DC
Quel chanteur français chante Les Lacs du Connemara ?|Michel Sardou*
Quelle chanteuse française chante Désenchantée ?|Mylène Farmer*
Quel groupe britannique chante Wonderwall ?|Oasis
Quel est le vrai nom de famille d'Elton John ?|Dwight|Reginald Dwight`,
'Les fêtes': `
Qui apporte les cadeaux à Noël ?|Le père Noël|père Noël,papa Noël,Santa Claus
Quel jour fête-t-on le Nouvel An ?|Le 1er janvier|1er janvier,1 janvier,premier janvier
Qu'est-ce que les enfants cherchent dans le jardin à Pâques ?|Des œufs|œufs,oeufs,oeuf,œuf,œufs en chocolat,chocolats,des chocolats
Quelle fête du 31 octobre voit les enfants réclamer des bonbons ?|Halloween
Quel jour accroche-t-on des poissons dans le dos des gens ?|Le 1er avril|1er avril,1 avril,premier avril
Quelle fleur offre-t-on le 1er mai ?|Le muguet|muguet
Quelle fête juive des lumières dure huit jours en décembre ?|Hanoukka|Hanouka,Hanoucca,Hanukkah
Comment s'appelle la fête qui marque la fin du ramadan ?|L'Aïd el-Fitr|Aïd el-Fitr,Aid el Fitr,Aïd,Aid,Aïd al-Fitr
Quel saint fête-t-on le 6 décembre dans l'est de la France ?|Saint Nicolas|Nicolas,Saint-Nicolas
Quel jour tombe traditionnellement l'Épiphanie ?|Le 6 janvier|6 janvier`,
'L\'apéro': `
Quelle boisson mousseuse se sert en pinte ?|La bière|bière
Quel vin pétillant fait-on sauter le bouchon pour fêter quelque chose ?|Le champagne|champagne
Quel petit fruit vert ou noir se grignote à l'apéro et donne de l'huile ?|L'olive|olive,olives
Quel biscuit salé en forme de nœud vient d'Alsace ?|Le bretzel|bretzel
Quel alcool des Antilles est fait à partir de canne à sucre ?|Le rhum|rhum
Quel cocktail orange mélange Aperol, prosecco et eau gazeuse ?|Le Spritz|Spritz,Aperol Spritz
Quel apéritif mélange vin blanc et crème de cassis ?|Le kir|kir
Quel cocktail mélange vodka et jus de tomate ?|Le Bloody Mary|Bloody Mary
Quelle ville de Charente a donné son nom à une célèbre eau-de-vie de vin ?|Cognac
Quel est le cépage unique du chablis ?|Le chardonnay|chardonnay`,
'Le sexe': `
Comment appelle-t-on un baiser avec la langue ?|Un french kiss|french kiss,une pelle,pelle,galoche,patin,baiser langoureux
Quelle fête des amoureux tombe le 14 février ?|La Saint-Valentin|Saint-Valentin,Saint Valentin
Quelle application de rencontres fait glisser les profils à droite ou à gauche ?|Tinder
Quel moyen de contraception se prend chaque jour en comprimé ?|La pilule|pilule
Quel mot désigne le point culminant du plaisir ?|L'orgasme|orgasme
Quel roman érotique d'E. L. James raconte l'histoire de Christian Grey ?|Cinquante nuances de Grey|50 nuances de Grey,Fifty Shades of Grey,50 nuances,Cinquante nuances
Quel point érogène porte l'initiale d'un gynécologue allemand ?|Le point G|point G,G
Quel séducteur vénitien du XVIIIe siècle a laissé son nom aux hommes à femmes ?|Casanova|Giacomo Casanova
Quelle maladie sexuellement transmissible était surnommée « la vérole » ?|La syphilis|syphilis
Quel chercheur américain a publié en 1948 un célèbre rapport sur la sexualité ?|Alfred Kinsey*`,
'Gros mots et argot': `
En argot, qu'est-ce qu'un « boulot » ?|Un travail|travail,job,emploi,taf,métier
Que veut dire « bouffer » ?|Manger|se nourrir
En argot, que sont les « godasses » ?|Les chaussures|chaussures,chaussure,souliers
En verlan, que veut dire « relou » ?|Lourd|pénible,chiant
En argot, que désigne « le pif » ?|Le nez|nez
Que veut dire « avoir la dalle » ?|Avoir faim|faim,avoir très faim
En argot, qu'est-ce qu'un « clébard » ?|Un chien|chien
En argot, que veut dire « se faire la malle » ?|S'enfuir|partir,fuir,s'échapper,se barrer,s'en aller,filer,se sauver
En argot, que sont les « esgourdes » ?|Les oreilles|oreilles,oreille
Quel argot des bouchers a donné le mot « loufoque » ?|Le louchébem|louchébem,louchebem,loucherbem`,
'Pipi-caca': `
Quel liquide jaune sort quand on fait pipi ?|L'urine|urine,pipi,pisse
Que porte un bébé pour ne pas salir ses vêtements ?|Une couche|couche,couches
Quel bruit fait-on après avoir bu trop vite une boisson gazeuse ?|Un rot|rot,roter,éructation,renvoi
Quel liquide coule de la bouche quand on bave ?|La salive|salive,bave
Comment appelle-t-on le fait d'avoir du mal à aller à la selle ?|La constipation|constipation,être constipé,constipé
Quel insecte roule des boules de crotte ?|Le bousier|bousier,scarabée
Quel gaz à effet de serre les vaches rejettent-elles en rotant et en pétant ?|Le méthane|méthane
Quel mot savant désigne l'action de faire pipi ?|La miction|miction
Quel roi de France recevait ses courtisans assis sur sa chaise percée ?|Louis XIV|Louis 14
Comment appelle-t-on le premier caca noir et collant du nouveau-né ?|Le méconium|méconium,meconium`,
'Vices et excès': `
Quel jeu de cartes se joue en bluffant avec des jetons ?|Le poker|poker
Dans quel établissement trouve-t-on des machines à sous ?|Le casino|casino
Quel petit rouleau de tabac fume-t-on ?|Une cigarette|cigarette,clope
Quelle boisson noire et excitante contient de la caféine ?|Le café|café
Combien y a-t-il de péchés capitaux ?|7
Quel péché capital consiste à ne rien vouloir faire ?|La paresse|paresse
Quelle plante fume-t-on sous forme de joint ?|Le cannabis|cannabis,chanvre,marijuana,weed,beuh,herbe
De quelle fleur tire-t-on l'opium ?|Le pavot|pavot
Quel courtier, « loup de Wall Street », a inspiré le film avec Leonardo DiCaprio ?|Jordan Belfort*
Quel escroc italien a donné son nom à la fraude de la pyramide financière ?|Charles Ponzi*`
};
const NOUVEAUX = [
{ n: 'Minecraft', p: 0, l: `
De quelle forme sont les blocs de Minecraft ?|Des cubes|cubes,cube,carrée,carré,cubique
Quel monstre vert explose en s'approchant du joueur ?|Le Creeper|Creeper
Avec quel outil mine-t-on la pierre ?|Une pioche|pioche
Comment s'appelle le personnage par défaut, en tee-shirt bleu ?|Steve
Quel minerai bleu clair sert à fabriquer les meilleures armures avant la netherite ?|Le diamant|diamant,diamants
Quelle dimension de lave et de feu rejoint-on par un portail en obsidienne ?|Le Nether|Nether
Quel grand monstre noir se téléporte et déteste qu'on le regarde ?|L'Enderman|Enderman
Quel boss affronte-t-on dans l'End ?|L'Ender Dragon|Ender Dragon,Dragon de l'End,dragon
Quel studio suédois a créé Minecraft ?|Mojang|Mojang Studios
Quel est le pseudonyme de Markus Persson, le créateur de Minecraft ?|Notch` },
{ n: 'Les Simpson', p: 0, l: `
De quelle couleur est la peau des Simpson ?|Jaune
Quel est le prénom du père de famille ?|Homer
De quel instrument joue Lisa ?|Le saxophone|saxophone,saxo
De quelle couleur sont les cheveux de Marge ?|Bleus|bleu
Dans quelle ville vivent les Simpson ?|Springfield
Quelle marque de bière boit Homer ?|La Duff|Duff
Quel riche patron dirige la centrale nucléaire ?|Monsieur Burns|Burns,M. Burns,Montgomery Burns,Mr Burns
Qui est le créateur des Simpson ?|Matt Groening*
Que signifie le J de Homer J. Simpson ?|Jay
En quelle année la série démarre-t-elle aux États-Unis ?|1989` },
{ n: 'Les comédies françaises', p: 0, l: `
Quel film de 2008 envoie Kad Merad travailler dans le Nord ?|Bienvenue chez les Ch'tis|Bienvenue chez les Chtis,Les Ch'tis,Chtis
Dans Les Visiteurs, de quelle époque viennent Godefroy et Jacquouille ?|Le Moyen Âge|Moyen Âge,Moyen Age,médiévale
Quel acteur joue le gendarme de Saint-Tropez ?|Louis de Funès|De Funès,Louis de Funes,de Funes,Funès
Dans quelle série de films Jean Dujardin joue-t-il l'agent secret Hubert Bonisseur de La Bath ?|OSS 117|OSS
Dans Intouchables, quel acteur joue Driss ?|Omar Sy
Dans quel film François Pignon est-il invité à un dîner par Pierre Brochant ?|Le Dîner de cons|Dîner de cons,Diner de cons
Dans Astérix et Obélix : Mission Cléopâtre, quel architecte est joué par Jamel Debbouze ?|Numérobis|Numerobis
Quelle troupe a signé Le père Noël est une ordure et Les Bronzés ?|Le Splendid|Splendid,troupe du Splendid
Dans La Grande Vadrouille, quel acteur partage l'affiche avec Louis de Funès ?|Bourvil
Dans La Cité de la peur, quel film d'horreur Odile Deray vient-elle défendre à Cannes ?|Red is Dead` },
{ n: 'Jeux vidéo cultes', p: 0, l: `
Dans quel jeu empile-t-on des briques qui tombent pour faire des lignes ?|Tetris
Quel hérisson bleu court très vite ?|Sonic
Quelle boule jaune mange des pastilles en fuyant des fantômes ?|Pac-Man|Pacman,Pac Man
Dans quel jeu de battle royale saute-t-on d'un bus volant ?|Fortnite
Quelle série de jeux de foot d'EA Sports s'appelle EA Sports FC depuis 2023 ?|FIFA
Quelle série de Rockstar permet de voler des voitures à Los Santos ?|GTA|Grand Theft Auto,GTA V,GTA 5
Quelle aventurière explore les tombeaux dans Tomb Raider ?|Lara Croft|Lara
Dans quelle série incarne-t-on le sorceleur Geralt de Riv ?|The Witcher|Witcher,The Witcher 3,Le Sorceleur
Dans quelle série affronte-t-on les créatures d'Umbrella Corporation ?|Resident Evil|Biohazard
Quel créateur japonais a signé Metal Gear Solid et Death Stranding ?|Hideo Kojima*` },
{ n: 'Batman', p: 0, l: `
Quel animal est l'emblème de Batman ?|La chauve-souris|chauve-souris,chauve souris
Dans quelle ville Batman combat-il le crime ?|Gotham|Gotham City
Quel ennemi au sourire de clown est le pire rival de Batman ?|Le Joker|Joker
Quel jeune acolyte accompagne Batman ?|Robin
Quel est le vrai nom de Batman ?|Bruce Wayne
Comment s'appelle le majordome de Bruce Wayne ?|Alfred|Alfred Pennyworth
Quel acteur joue le Joker dans The Dark Knight ?|Heath Ledger*
Quel réalisateur a signé la trilogie The Dark Knight ?|Christopher Nolan*
Dans quel asile sont enfermés les criminels fous de Gotham ?|Arkham|Asile d'Arkham,Arkham Asylum
Quel dessinateur a créé Batman avec Bill Finger en 1939 ?|Bob Kane*` },
{ n: 'L\'Égypte antique', p: 1, l: `
Quels grands monuments pointus servaient de tombeaux aux pharaons ?|Les pyramides|pyramides,pyramide
Quel fleuve traverse l'Égypte ?|Le Nil|Nil
Comment appelle-t-on le roi de l'Égypte antique ?|Le pharaon|pharaon
Comment appelle-t-on un corps embaumé et entouré de bandelettes ?|Une momie|momie
Quelle statue à corps de lion et tête humaine garde les pyramides de Gizeh ?|Le Sphinx|Sphinx
Quelle reine d'Égypte a séduit César puis Marc Antoine ?|Cléopâtre
Comment appelle-t-on l'écriture en dessins des Égyptiens ?|Les hiéroglyphes|hiéroglyphes,hiéroglyphe
Quel dieu à tête de chacal préside à l'embaumement ?|Anubis
Quel Français a déchiffré les hiéroglyphes en 1822 ?|Jean-François Champollion*
Quel archéologue britannique a découvert le tombeau de Toutânkhamon en 1922 ?|Howard Carter*` },
{ n: 'Les dinosaures', p: 1, l: `
Quel dinosaure carnivore géant est surnommé T. rex ?|Le tyrannosaure|tyrannosaure,Tyrannosaurus rex,Tyrannosaurus,T-Rex
Quel film de Steven Spielberg fait revivre les dinosaures dans un parc en 1993 ?|Jurassic Park
Quel dinosaure portait trois cornes sur la tête ?|Le tricératops|tricératops,triceratops
Qu'est-ce qui est tombé du ciel et aurait causé la disparition des dinosaures ?|Une météorite|météorite,astéroïde,un astéroïde,comète
Comment appelle-t-on les restes pétrifiés d'animaux disparus ?|Des fossiles|fossiles,fossile
Quel dinosaure portait de grandes plaques sur le dos et des piques au bout de la queue ?|Le stégosaure|stégosaure,stegosaurus
Quels animaux d'aujourd'hui descendent directement des dinosaures ?|Les oiseaux|oiseaux,oiseau
Il y a environ combien de millions d'années les dinosaures ont-ils disparu ?|66|65,66 millions,65 millions,66 millions d'années,65 millions d'années
Quel grand dinosaure à voile dorsale était encore plus long que le T. rex ?|Le spinosaure|spinosaure,spinosaurus
Dans quel pays se trouve le cratère de Chicxulub, laissé par la météorite ?|Le Mexique|Mexique` },
{ n: 'Les inventions', p: 1, l: `
Quel objet rond a révolutionné le transport il y a plus de 5 000 ans ?|La roue|roue
Quelle invention popularisée par Edison éclaire nos maisons ?|L'ampoule|ampoule,ampoule électrique,lampe
Quel appareil Graham Bell a-t-il fait breveter en 1876 ?|Le téléphone|téléphone
Quels frères français ont inventé le cinématographe ?|Les frères Lumière|Lumière,frères Lumière,Auguste et Louis Lumière
Quels frères américains ont fait voler le premier avion à moteur en 1903 ?|Les frères Wright|Wright,frères Wright
Quelle invention de Gutenberg a permis de reproduire les livres en série ?|L'imprimerie|imprimerie,presse à imprimer,presse,caractères mobiles
Quel savant français a mis au point le vaccin contre la rage ?|Louis Pasteur*
Quel inventeur suédois de la dynamite a donné son nom à des prix ?|Alfred Nobel*
Quel préfet a imposé les boîtes à ordures aux Parisiens dans les années 1880 ?|Eugène Poubelle*
Quel médecin français a inventé le stéthoscope en 1816 ?|René Laennec*` },
{ n: 'Les Jeux olympiques', p: 1, l: `
Combien d'anneaux compte le drapeau olympique ?|5
De quel métal est la médaille du vainqueur ?|L'or|or
Tous les combien d'années ont lieu les Jeux d'été ?|4 ans|4,quatre ans,tous les 4 ans
Quelle ville a accueilli les Jeux d'été 2024 ?|Paris
Quel sprinteur jamaïcain détient le record du monde du 100 mètres ?|Usain Bolt*
Dans quel pays sont nés les Jeux olympiques antiques ?|La Grèce|Grèce
Quel Français a relancé les Jeux olympiques modernes ?|Pierre de Coubertin|Coubertin,de Coubertin,baron de Coubertin
Quel nageur américain a gagné 23 médailles d'or olympiques ?|Michael Phelps*
Dans quelle ville ont lieu les premiers Jeux modernes, en 1896 ?|Athènes
Quelle gymnaste roumaine obtient le premier 10 parfait de l'histoire en 1976 ?|Nadia Comaneci*` },
{ n: 'Le code de la route', p: 2, l: `
De quelle couleur est le feu qui oblige à s'arrêter ?|Rouge
Que doit-on attacher en montant en voiture ?|La ceinture|ceinture,ceinture de sécurité
Quel panneau rouge à huit côtés oblige à marquer l'arrêt ?|Le stop|stop,panneau stop
De quel côté de la route roule-t-on en France ?|À droite|droite
À combien de km/h est limitée la vitesse en ville, sauf indication contraire ?|50|50 km/h
À combien de km/h est limitée la vitesse sur autoroute par temps sec ?|130|130 km/h
Combien de points compte un permis de conduire complet ?|12
Quelle lettre colle-t-on à l'arrière de la voiture d'un jeune conducteur ?|A|lettre A,la lettre A
Combien de points a-t-on sur son permis probatoire le jour où on l'obtient ?|6
À l'examen du code, combien de fautes au maximum peut-on faire sur 40 questions ?|5` },
{ n: 'Les réseaux sociaux', p: 2, l: `
Sur quel réseau envoie-t-on des « snaps » ?|Snapchat|Snap
Comment appelle-t-on le symbole # placé devant un mot-clé ?|Un hashtag|hashtag,mot-dièse,dièse,croisillon
Sur quel réseau professionnel affiche-t-on son CV ?|LinkedIn
Comment appelle-t-on une personne payée pour vanter des produits à ses abonnés ?|Un influenceur|influenceur,influenceuse
Quel milliardaire a racheté Twitter en 2022 ?|Elon Musk*
Comment s'appelle la maison mère de Facebook, Instagram et WhatsApp ?|Meta
Quel réseau permet d'épingler des images sur des tableaux d'inspiration ?|Pinterest
Quelle plateforme de discussion, d'abord conçue pour les joueurs, s'organise en serveurs ?|Discord
Quelle application de vidéos de six secondes a fermé en 2017 ?|Vine
Quelle appli de playback a fusionné avec TikTok en 2018 ?|Musical.ly|Musically,Musical ly` },
{ n: 'Les records', p: 2, l: `
Quel livre recense les records du monde chaque année ?|Le Guinness des records|Guinness,Guinness Book,Livre Guinness des records,Guinness World Records,Livre des records
Quel est le plus grand désert chaud du monde ?|Le Sahara|Sahara
Quel fleuve d'Amérique du Sud a le plus gros débit du monde ?|L'Amazone|Amazone
Dans quelle ville se trouve la plus haute tour du monde, le Burj Khalifa ?|Dubaï|Dubai
Quel est le pays le plus visité au monde par les touristes ?|La France|France
Quelle est la planète la plus chaude du système solaire ?|Vénus|Venus
Quel est l'endroit le plus profond des océans ?|La fosse des Mariannes|fosse des Mariannes,Mariannes
Quelle Française est morte en 1997 à 122 ans, record de longévité ?|Jeanne Calment*
Dans quel pays se trouve le Salto Ángel, la plus haute chute d'eau du monde ?|Le Venezuela|Venezuela
Quel Cubain détient le record du monde de saut en hauteur depuis 1993 ?|Javier Sotomayor*` },
{ n: 'L\'école', p: 2, l: `
Dans quelle pièce les élèves suivent-ils les cours ?|La salle de classe|salle de classe,classe
Comment appelle-t-on la pause dans la cour entre deux cours ?|La récréation|récréation,récré
Quel examen passe-t-on à la fin du lycée ?|Le baccalauréat|baccalauréat,bac
Quelle classe suit le CM2 ?|La sixième|sixième,6e,6ème
Quel diplôme passe-t-on à la fin du collège ?|Le brevet|brevet,brevet des collèges,DNB
Quel empereur « a eu cette idée folle d'inventer l'école », selon la chanson ?|Charlemagne
Jusqu'à quel âge l'instruction est-elle obligatoire en France ?|16 ans|16
Quel ministre a rendu l'école gratuite, laïque et obligatoire dans les années 1880 ?|Jules Ferry*
Quel empereur a créé le baccalauréat en 1808 ?|Napoléon|Napoléon Ier,Napoléon Bonaparte,Bonaparte,Napoléon 1er
Comment s'appelle la première année de classe préparatoire littéraire ?|L'hypokhâgne|hypokhâgne,hypokhagne` },
{ n: 'Crimes et faits divers', p: 3, l: `
Comment appelle-t-on quelqu'un qui a tué plusieurs personnes, l'une après l'autre ?|Un tueur en série|tueur en série,serial killer
Que relève la police au bout des doigts pour identifier un suspect ?|Les empreintes digitales|empreintes digitales,empreintes,empreinte
Quel tableau de Léonard de Vinci est volé au Louvre en 1911 ?|La Joconde|Joconde,Mona Lisa
Quel détective de fiction vit au 221B Baker Street ?|Sherlock Holmes|Sherlock,Holmes
Quel tueur de Londres n'a jamais été identifié en 1888 ?|Jack l'Éventreur|Jack l'Eventreur,Jack the Ripper
Sur quelle île-prison de la baie de San Francisco Al Capone a-t-il été enfermé ?|Alcatraz
Quel couple de braqueurs américains meurt criblé de balles en 1934 ?|Bonnie et Clyde|Bonnie and Clyde,Bonnie & Clyde
Quel « ennemi public numéro un » est abattu par la police à Paris en 1979 ?|Jacques Mesrine*
Quel tueur de veuves, surnommé le Barbe-Bleue de Gambais, est guillotiné en 1922 ?|Henri Désiré Landru*
Quel médecin parisien a assassiné des dizaines de personnes sous l'Occupation en leur promettant de fuir ?|Marcel Petiot*` },
{ n: 'Le corps dégueu', p: 3, l: `
Qu'est-ce qui pousse sur le visage des ados et qu'on a envie de percer ?|Un bouton|bouton,boutons,acné,de l'acné
Quelles petites bêtes grattent la tête des écoliers ?|Les poux|poux,pou
Quel liquide salé sort de la peau quand on a chaud ?|La sueur|sueur,transpiration
Comment appelle-t-on les petites peaux blanches qui tombent des cheveux ?|Les pellicules|pellicules,pellicule
Quel liquide jaunâtre sort d'une plaie infectée ?|Le pus|pus
Quelle excroissance contagieuse attrape-t-on souvent sous le pied à la piscine ?|Une verrue|verrue,verrue plantaire
Quel ver parasite, long de plusieurs mètres, peut vivre dans l'intestin ?|Le ténia|ténia,ver solitaire
Quelle maladie de peau, due à un acarien qui creuse des sillons, démange surtout la nuit ?|La gale|gale
Quel est le nom médical de la mauvaise haleine ?|L'halitose|halitose
Comment appelle-t-on les petites boules blanches malodorantes qui se forment dans les amygdales ?|Le caséum|caséum,caseum` },
{ n: 'La drague', p: 3, l: `
Quelle fleur rouge offre-t-on pour dire « je t'aime » ?|La rose|rose,roses,rose rouge
Quel organe dessine-t-on pour symboliser l'amour ?|Le cœur|cœur,coeur
Comment appelle-t-on un rendez-vous amoureux, en anglais ?|Un date|date
Qu'est-ce qu'on « se prend » quand on se fait repousser ?|Un râteau|râteau,rateau,un vent,vent,une veste,veste
Comment appelle-t-on le fait de disparaître du jour au lendemain sans répondre aux messages ?|Le ghosting|ghosting,ghoster
Dans quelle ville italienne se trouve le balcon de Juliette ?|Vérone|Verone,Verona
Quel héros d'Edmond Rostand souffle ses mots d'amour à un autre, sous un balcon ?|Cyrano de Bergerac|Cyrano
Quel séducteur espagnol de légende finit entraîné en enfer par une statue ?|Don Juan|Dom Juan,Don Giovanni
Quel poète romain a écrit L'Art d'aimer, manuel de séduction antique ?|Ovide
Quelle carte imaginaire du XVIIe siècle, inventée par Mlle de Scudéry, représente les étapes de l'amour ?|La carte de Tendre|carte de Tendre,carte du Tendre,Tendre` }
];
for (const t of BETS) if (SERIE2[t.n]) t.q2 = lire(SERIE2[t.n]);
for (const t of NOUVEAUX) BETS.push({ n: t.n, p: t.p, q: lire(t.l) });
})();
