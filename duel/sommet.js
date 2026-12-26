// Le Sommet : questions à quatre réponses, rangées en cinq paliers de difficulté (0 : très facile, 4 : expert).
// Format : "question|bonne réponse|mauvaise|mauvaise|mauvaise". L'ordre est mélangé à l'antenne.
const SOMMET = [`
De quelle couleur est le cheval blanc d'Henri IV ?|Blanc|Noir|Gris|Alezan
Combien de jours compte une semaine ?|Sept|Cinq|Six|Huit
Dans « Le Roi lion », comment s'appelle le lionceau héros ?|Simba|Mufasa|Scar|Timon
Quelle est la capitale de la France ?|Paris|Lyon|Marseille|Bordeaux
Quel plombier moustachu est la mascotte de Nintendo ?|Mario|Sonic|Link|Kirby
Combien de pattes a une araignée ?|Huit|Six|Dix|Douze
Quel super-héros a été mordu par une araignée radioactive ?|Spider-Man|Batman|Superman|Iron Man
Quelle saison vient juste après l'hiver ?|Le printemps|L'été|L'automne|La mousson
Dans « La Reine des neiges », qui chante « Libérée, délivrée » ?|Elsa|Anna|Olaf|Raiponce
Quelle planète est surnommée la planète rouge ?|Mars|Vénus|Jupiter|Saturne
Quel est le plus grand océan du monde ?|Le Pacifique|L'Atlantique|L'océan Indien|L'Arctique
De quel pays la pizza est-elle originaire ?|L'Italie|L'Espagne|La Grèce|Les États-Unis
Quel sorcier à lunettes porte une cicatrice en forme d'éclair ?|Harry Potter|Gandalf|Merlin|Ron Weasley
Combien de joueurs une équipe de football aligne-t-elle sur le terrain ?|Onze|Neuf|Dix|Douze
Quel Pokémon jaune accompagne Sacha ?|Pikachu|Salamèche|Évoli|Rondoudou
Dans « Shrek », quel animal est le compagnon bavard de l'ogre ?|Un âne|Un chat|Un dragon|Un cochon
Quelle est la langue officielle du Brésil ?|Le portugais|L'espagnol|Le brésilien|Le français
Combien y a-t-il de minutes dans une heure ?|Soixante|Cinquante|Cent|Quatre-vingt-dix
Quel est le métier d'Indiana Jones ?|Archéologue|Pilote d'avion|Médecin|Détective
Quel réseau social a longtemps eu pour symbole un petit oiseau bleu ?|Twitter|Facebook|Snapchat|TikTok
Dans quel sport gagne-t-on Roland-Garros ?|Le tennis|Le golf|Le rugby|L'escrime
Quel est l'ingrédient principal du guacamole ?|L'avocat|Le concombre|Le petit pois|Le poivron vert
Quelle famille jaune vit à Springfield ?|Les Simpson|Les Griffin|Les Pierrafeu|Les Indestructibles
Dans « Star Wars », quelle arme lumineuse utilisent les Jedi ?|Le sabre laser|Le blaster|L'arc à plasma|Le fouet à photons
Dans quel jeu vidéo empile-t-on des blocs qui tombent pour faire des lignes ?|Tetris|Pac-Man|Pong|Snake
Combien de côtés a un triangle ?|Trois|Deux|Quatre|Cinq
Quel est le plus gros animal terrestre ?|L'éléphant|Le rhinocéros|L'hippopotame|La girafe
Qui vit dans un ananas sous la mer ?|Bob l'éponge|Nemo|Ariel|Patrick l'étoile de mer
Quel fruit jaune les singes de dessins animés adorent-ils ?|La banane|La fraise|La poire|Le citron
Dans « Toy Story », comment s'appelle le cow-boy ?|Woody|Buzz|Andy|Jessie
Combien de couleurs compte le drapeau français ?|Trois|Deux|Quatre|Cinq
Quel animal miaule ?|Le chat|Le chien|La vache|Le canard
Quel est le contraire de « chaud » ?|Froid|Tiède|Sec|Doux
Combien de mois compte une année ?|Douze|Dix|Onze|Treize
Avec quel fruit fait-on le vin ?|Le raisin|La pomme|La cerise|La prune
De quelle couleur est une émeraude ?|Verte|Rouge|Bleue|Jaune
Quel insecte fabrique le miel ?|L'abeille|La guêpe|La fourmi|La coccinelle
Quel astre éclaire la Terre pendant la journée ?|Le Soleil|La Lune|Mars|L'étoile Polaire
Combien de roues a un tricycle ?|Trois|Deux|Quatre|Une
Quelle mer borde la Côte d'Azur ?|La Méditerranée|La mer du Nord|La Manche|La mer Noire
Quel légume fait pleurer quand on l'épluche ?|L'oignon|La carotte|La courgette|Le poireau
Combien de doigts a une main ?|Cinq|Quatre|Six|Dix
Comment appelle-t-on le petit de la vache ?|Le veau|Le poulain|L'agneau|Le chevreau
Quel sport pratique-t-on sur le Tour de France ?|Le cyclisme|La course à pied|La natation|Le ski
Quel ingrédient est la base du pain ?|La farine|Le riz|Le sucre|Le beurre
Quel jour vient juste après le lundi ?|Mardi|Mercredi|Dimanche|Jeudi
Quel instrument a des touches noires et blanches ?|Le piano|La guitare|La flûte|Le tambour
Quel animal est surnommé le roi des animaux ?|Le lion|Le tigre|L'ours|L'aigle
Combien font 10 plus 10 ?|20|10|100|30
Quel oiseau ne vole pas et vit sur la banquise ?|Le manchot|La mouette|L'aigle|Le perroquet
Quelle boisson obtient-on en pressant des oranges ?|Le jus d'orange|La limonade|Le cidre|Le sirop de grenadine
Dans quel pays se trouvent les pyramides de Gizeh ?|L'Égypte|Le Mexique|Le Maroc|La Grèce
Quel métal précieux est jaune ?|L'or|L'argent|Le platine|Le fer
`, `
Comment s'appelle le héros de « The Legend of Zelda » ?|Link|Zelda|Ganon|Epona
Dans « Friends », dans quel café la bande se retrouve-t-elle ?|Central Perk|MacLaren's|Monk's Café|Luke's
Qui a peint « La Joconde » ?|Léonard de Vinci|Michel-Ange|Raphaël|Botticelli
Quel pays a la forme d'une botte ?|L'Italie|Le Portugal|La Grèce|La Croatie
Combien de cordes a une guitare classique ?|Six|Quatre|Cinq|Sept
Dans « Le Seigneur des anneaux », qui doit porter l'Anneau jusqu'au Mordor ?|Frodon|Sam|Bilbon|Aragorn
Quel groupe chantait « Bohemian Rhapsody » ?|Queen|The Beatles|Led Zeppelin|Pink Floyd
Quelle est la formule chimique de l'eau ?|H2O|CO2|O2|HO
Dans quelle ville se trouve la statue de la Liberté ?|New York|Washington|Boston|Los Angeles
Quel studio a créé « Mon voisin Totoro » ?|Le studio Ghibli|Pixar|DreamWorks|Toei Animation
Quel acteur joue Jack dans « Titanic » ?|Leonardo DiCaprio|Brad Pitt|Johnny Depp|Matt Damon
Dans « Breaking Bad », quel est le métier de Walter White au début de la série ?|Professeur de chimie|Avocat|Policier|Pharmacien
Quel hérisson bleu est la mascotte de Sega ?|Sonic|Crash|Knuckles|Rayman
Quel est le plus long fleuve de France ?|La Loire|La Seine|Le Rhône|La Garonne
En quelle année l'homme a-t-il marché sur la Lune pour la première fois ?|1969|1959|1972|1981
Dans « Game of Thrones », quelle famille a pour emblème un loup ?|Les Stark|Les Lannister|Les Targaryen|Les Baratheon
Quel organe pompe le sang dans le corps ?|Le cœur|Le foie|Les poumons|Les reins
Quel chanteur était surnommé le roi de la pop ?|Michael Jackson|Elvis Presley|Prince|Justin Timberlake
Dans « Minecraft », quelle créature verte explose près du joueur ?|Le Creeper|L'Enderman|Le zombie|Le squelette
Quelle est la monnaie du Japon ?|Le yen|Le yuan|Le won|Le baht
Quel film de Pixar met en scène un rat cuisinier à Paris ?|Ratatouille|Wall-E|Coco|Là-haut
Quel animal est le plus rapide à la course ?|Le guépard|Le lion|L'antilope|Le lévrier
Quel ennemi de Batman arbore un sourire maquillé ?|Le Joker|Le Pingouin|Double-Face|L'Épouvantail
Combien font 7 fois 8 ?|56|54|48|64
Dans quelle série des enfants d'Hawkins affrontent-ils le Monde à l'envers ?|Stranger Things|Dark|Umbrella Academy|Riverdale
Quel est le plus petit État du monde ?|Le Vatican|Monaco|Saint-Marin|Le Liechtenstein
Quel jeu a popularisé le « battle royale » avec ses danses et ses constructions ?|Fortnite|Overwatch|Minecraft|Roblox
Quelle est la capitale de l'Espagne ?|Madrid|Barcelone|Séville|Lisbonne
Quel est le plus haut sommet du monde ?|L'Everest|Le K2|Le mont Blanc|Le Kilimandjaro
Quelle bataille de 1815 marque la défaite finale de Napoléon ?|Waterloo|Austerlitz|Leipzig|Trafalgar
Quel est le plus grand pays du monde par la superficie ?|La Russie|Le Canada|La Chine|Les États-Unis
Quelle est la capitale de l'Italie ?|Rome|Milan|Naples|Venise
Quel gaz les plantes absorbent-elles pour la photosynthèse ?|Le dioxyde de carbone|L'oxygène|L'azote|L'hélium
Qui a écrit « Le Petit Prince » ?|Antoine de Saint-Exupéry|Jules Verne|Victor Hugo|Marcel Pagnol
Combien de joueurs une équipe de basket aligne-t-elle sur le terrain ?|Cinq|Six|Sept|Onze
Quel pays est le berceau des Jeux olympiques ?|La Grèce|L'Italie|L'Égypte|La France
Quelle est la capitale de l'Allemagne ?|Berlin|Munich|Francfort|Hambourg
Quel fromage italien garnit traditionnellement la pizza margherita ?|La mozzarella|Le parmesan|Le gorgonzola|La ricotta
Quel est le symbole chimique de l'oxygène ?|O|Ox|Og|Y
Que célèbre-t-on le 14 juillet en France ?|La fête nationale|L'Armistice|La fête du Travail|La fête de la Musique
Combien de temps dure un match de football, hors arrêts de jeu et prolongations ?|90 minutes|60 minutes|80 minutes|120 minutes
Quel océan sépare l'Europe de l'Amérique ?|L'Atlantique|Le Pacifique|L'océan Indien|L'Arctique
Combien de cordes a un violon ?|Quatre|Trois|Cinq|Six
Quel oiseau est le symbole de la paix ?|La colombe|L'aigle|Le cygne|L'hirondelle
Dans quel pays se trouve le Taj Mahal ?|L'Inde|Le Pakistan|La Thaïlande|L'Iran
Quel nombre s'écrit « X » en chiffres romains ?|10|5|50|100
Quelle ville française est surnommée la cité phocéenne ?|Marseille|Nice|Toulon|Montpellier
Combien d'anneaux compte le drapeau olympique ?|Cinq|Quatre|Six|Sept
À quelle température l'eau bout-elle au niveau de la mer ?|100 °C|90 °C|120 °C|50 °C
Quel écrivain a créé le personnage de Sherlock Holmes ?|Arthur Conan Doyle|Agatha Christie|Edgar Allan Poe|Maurice Leblanc
Quelle chaîne de montagnes sépare la France de l'Espagne ?|Les Pyrénées|Les Alpes|Le Jura|Les Vosges
Quel chanteur belge interprète « Papaoutai » ?|Stromae|Orelsan|Soprano|Gims
Combien de zéros y a-t-il dans un million ?|Six|Cinq|Sept|Neuf
Quel sport se joue avec un volant et une raquette ?|Le badminton|Le tennis de table|Le squash|La pelote basque
Quel est le plus grand animal du monde ?|La baleine bleue|L'éléphant d'Afrique|Le cachalot|Le requin-baleine
Quel pays a une feuille d'érable sur son drapeau ?|Le Canada|L'Irlande|Le Liban|La Suisse
Dans quel jeu fait-on un « strike » en renversant dix quilles ?|Le bowling|La pétanque|Le billard|Le croquet
Combien de côtés a un hexagone ?|Six|Cinq|Sept|Huit
Dans quel sport Teddy Riner est-il devenu champion olympique ?|Le judo|La lutte|La boxe|Le karaté
`, `
Dans « Matrix », quelle pilule Neo choisit-il ?|La rouge|La bleue|La verte|La blanche
Qui a réalisé « Pulp Fiction » ?|Quentin Tarantino|Martin Scorsese|David Fincher|Guy Ritchie
Dans « The Witcher », comment s'appelle le sorceleur ?|Geralt de Riv|Jaskier|Vesemir|Lambert
Quelle est la capitale de l'Australie ?|Canberra|Sydney|Melbourne|Perth
Quel élément chimique a pour symbole « Fe » ?|Le fer|Le fluor|Le fermium|Le francium
Dans « La Casa de Papel », quel surnom porte le cerveau du braquage ?|Le Professeur|Berlin|Tokyo|Le Docteur
Quel groupe a sorti l'album « Nevermind » en 1991 ?|Nirvana|Pearl Jam|Radiohead|Oasis
Combien de cases compte un échiquier ?|64|49|81|100
Qui a écrit « Les Misérables » ?|Victor Hugo|Émile Zola|Honoré de Balzac|Alexandre Dumas
Dans « Interstellar », qui joue le pilote Cooper ?|Matthew McConaughey|Christian Bale|Matt Damon|Ryan Gosling
Quel jeu de FromSoftware se déroule dans l'Entre-terre ?|Elden Ring|Dark Souls|Bloodborne|Sekiro
Quelle est la plus grande planète du système solaire ?|Jupiter|Saturne|Neptune|Uranus
Dans « The Office » version américaine, quelle entreprise vend du papier ?|Dunder Mifflin|Initech|Wernham Hogg|Sterling Cooper
Quel pays a remporté la Coupe du monde de football 2018 ?|La France|La Croatie|L'Allemagne|Le Brésil
Dans « Le Parrain », quel est le nom de famille de Vito ?|Corleone|Soprano|Montana|Gambino
Qui a peint « La Nuit étoilée » ?|Vincent van Gogh|Claude Monet|Paul Cézanne|Edvard Munch
Dans « Dragon Ball », quelle est la technique fétiche de Son Goku ?|Le Kamehameha|Le Rasengan|Le Final Flash|Le Makankosappo
Quel détroit sépare l'Espagne du Maroc ?|Gibraltar|Le Bosphore|Messine|Ormuz
Dans quelle ville anglaise se déroule « Peaky Blinders » ?|Birmingham|Manchester|Liverpool|Londres
Combien d'os compte le squelette d'un adulte ?|206|156|256|306
Quel jeu vidéo met en scène Joel et Ellie ?|The Last of Us|Days Gone|Uncharted|Resident Evil
Qui chante « Rolling in the Deep » ?|Adele|Amy Winehouse|Sia|Duffy
Quel réalisateur a signé « Inception » et « The Dark Knight » ?|Christopher Nolan|Denis Villeneuve|Ridley Scott|Steven Spielberg
Quelle langue compte le plus de locuteurs natifs au monde ?|Le mandarin|L'anglais|L'espagnol|L'hindi
Dans « One Piece », quel fruit du démon Luffy a-t-il mangé ?|Le fruit du Gum Gum|Le fruit du Mera Mera|Le fruit de l'Ope Ope|Le fruit du Bara Bara
Quel animal est l'emblème de la marque Lacoste ?|Un crocodile|Un lézard|Un requin|Un caméléon
En quelle année le mur de Berlin est-il tombé ?|1989|1985|1991|1979
Dans « Le Monde de Nemo », quel genre de poisson est Dory ?|Un poisson-chirurgien|Un poisson-clown|Un poisson-ange|Un poisson-lune
Quel studio développe la série « Grand Theft Auto » ?|Rockstar Games|Ubisoft|Electronic Arts|Naughty Dog
Dans la mythologie grecque, qui règne sur les Enfers ?|Hadès|Arès|Hermès|Cronos
Dans quelle ville se déroule le jeu « Cyberpunk 2077 » ?|Night City|Neo-Tokyo|Los Santos|Rapture
Dans « Le Cinquième Élément », comment s'appelle le personnage de Milla Jovovich ?|Leeloo|Korben|Ruby|Diva
Quelle est la plus grande île de la Méditerranée ?|La Sicile|La Sardaigne|Chypre|La Corse
Avec le lait de quel animal fabrique-t-on le roquefort ?|La brebis|La vache|La chèvre|La bufflonne
De quel instrument jouait Louis Armstrong ?|La trompette|Le saxophone|La clarinette|Le trombone
Quelle est la capitale du Portugal ?|Lisbonne|Porto|Faro|Coimbra
En quelle année la Révolution française a-t-elle commencé ?|1789|1799|1815|1848
Quelle planète est la plus proche du Soleil ?|Mercure|Vénus|Mars|La Terre
Qui a écrit « Le Comte de Monte-Cristo » ?|Alexandre Dumas|Victor Hugo|Jules Verne|Stendhal
Quel est le plus long fleuve d'Europe ?|La Volga|Le Danube|Le Rhin|La Loire
Combien de joueurs une équipe de handball aligne-t-elle sur le terrain, gardien compris ?|Sept|Six|Cinq|Neuf
Quelle épice donne sa couleur jaune au curry ?|Le curcuma|Le safran|Le paprika|Le gingembre
Quel scientifique a formulé la théorie de la relativité ?|Albert Einstein|Isaac Newton|Niels Bohr|Galilée
Quelle est la monnaie du Royaume-Uni ?|La livre sterling|L'euro|Le dollar|La couronne
Quel est le gaz le plus abondant dans l'air que nous respirons ?|L'azote|L'oxygène|Le dioxyde de carbone|L'argon
Dans quelle ville se trouve la Sagrada Família ?|Barcelone|Madrid|Séville|Lisbonne
Qui a composé « Les Quatre Saisons » ?|Antonio Vivaldi|Wolfgang Amadeus Mozart|Jean-Sébastien Bach|Frédéric Chopin
Quel navigateur a atteint l'Amérique en 1492 ?|Christophe Colomb|Vasco de Gama|Fernand de Magellan|Jacques Cartier
Combien de dents compte une dentition d'adulte complète, dents de sagesse comprises ?|32|28|30|36
Quel pays a pour capitale Varsovie ?|La Pologne|La Hongrie|La République tchèque|La Roumanie
Quel vent froid et sec souffle dans la vallée du Rhône ?|Le mistral|Le sirocco|Le fœhn|L'autan
Quel animal figure avec l'émeu sur les armoiries de l'Australie ?|Le kangourou|Le koala|Le dingo|Le wombat
Quel philosophe grec a été le maître de Platon ?|Socrate|Aristote|Épicure|Pythagore
Quelle vitamine la peau fabrique-t-elle grâce au soleil ?|La vitamine D|La vitamine C|La vitamine A|La vitamine B12
Quel peintre a signé « Impression, soleil levant », qui a donné son nom à l'impressionnisme ?|Claude Monet|Édouard Manet|Auguste Renoir|Edgar Degas
Combien de joueurs une équipe de volley-ball aligne-t-elle sur le terrain ?|Six|Cinq|Sept|Huit
Quelle particule de charge négative entoure le noyau de l'atome ?|L'électron|Le proton|Le neutron|Le photon
Quel est l'os le plus long du corps humain ?|Le fémur|Le tibia|L'humérus|Le péroné
Qui a peint le plafond de la chapelle Sixtine ?|Michel-Ange|Raphaël|Léonard de Vinci|Le Caravage
Quel pays a pour capitale Reykjavik ?|L'Islande|La Norvège|La Finlande|Le Danemark
Quel organe est touché par une hépatite ?|Le foie|Les reins|L'estomac|Le cœur
Quelle reine d'Égypte fut la compagne de Jules César puis de Marc Antoine ?|Cléopâtre|Néfertiti|Hatchepsout|Néfertari
Combien d'arrondissements compte Paris ?|20|16|18|24
Quel sprinteur détient le record du monde du 100 mètres depuis 2009 ?|Usain Bolt|Carl Lewis|Tyson Gay|Justin Gatlin
Quelle civilisation a bâti le Machu Picchu ?|Les Incas|Les Mayas|Les Aztèques|Les Olmèques
Quel est le seul mammifère capable de voler en battant des ailes ?|La chauve-souris|L'écureuil volant|Le phalanger volant|L'ornithorynque
À quelle famille d'animaux appartient le capybara ?|Les rongeurs|Les marsupiaux|Les primates|Les reptiles
`, `
Dans « Retour vers le futur », quelle vitesse la DeLorean doit-elle atteindre ?|88 miles à l'heure|77 miles à l'heure|99 miles à l'heure|121 miles à l'heure
Qui a composé la musique de « Star Wars » ?|John Williams|Hans Zimmer|Ennio Morricone|Howard Shore
Dans « Doctor Who », à quel mot correspond le T de TARDIS ?|Temps|Téléportation|Transport|Trajectoire
Quelle est la capitale du Canada ?|Ottawa|Toronto|Montréal|Vancouver
Dans « Ocarina of Time », comment s'appelle la fée qui accompagne Link ?|Navi|Taya|Fay|Midona
Quel est le plus petit os du corps humain ?|L'étrier|L'enclume|Le marteau|Le pisiforme
Dans « Breaking Bad », quel pseudonyme Walter White se choisit-il ?|Heisenberg|Schrödinger|Oppenheimer|Cap'n Cook
Quel film a remporté l'Oscar du meilleur film en 2020, une première pour un film non anglophone ?|Parasite|Roma|1917|Joker
Quel est le pays le plus peuplé d'Afrique ?|Le Nigeria|L'Égypte|L'Éthiopie|L'Afrique du Sud
Quel est le numéro de Pikachu dans le Pokédex ?|25|1|52|151
Qui a écrit « 1984 » ?|George Orwell|Aldous Huxley|Ray Bradbury|Philip K. Dick
Dans « Game of Thrones », comment s'appelle l'épée de Jon Snow ?|Grand-Griffe|Glace|Aiguille|Féale
Quelle est l'unité de mesure de la résistance électrique ?|L'ohm|Le volt|L'ampère|Le watt
Quel groupe a enregistré l'album « The Dark Side of the Moon » ?|Pink Floyd|Genesis|The Who|Yes
Dans « Les Évadés », quelle actrice figure sur le premier poster de la cellule d'Andy ?|Rita Hayworth|Marilyn Monroe|Ava Gardner|Raquel Welch
Quelle ville a accueilli les Jeux olympiques d'été de 2016 ?|Rio de Janeiro|Londres|Pékin|Tokyo
Dans « Portal », comment s'appelle l'intelligence artificielle qui teste le joueur ?|GLaDOS|SHODAN|HAL 9000|Cortana
Qui a peint « Guernica » ?|Pablo Picasso|Salvador Dalí|Joan Miró|Francisco de Goya
Combien de temps la lumière du Soleil met-elle environ pour atteindre la Terre ?|8 minutes|8 secondes|1 heure|1 jour
Dans « Le Seigneur des anneaux », combien d'anneaux furent donnés aux Nains ?|Sept|Trois|Neuf|Cinq
Quel acteur incarne le Joker dans « The Dark Knight » ?|Heath Ledger|Joaquin Phoenix|Jared Leto|Jack Nicholson
Quel pays compte le plus de fuseaux horaires, territoires d'outre-mer compris ?|La France|La Russie|Les États-Unis|Le Royaume-Uni
Dans « Final Fantasy VII », comment s'appelle l'antagoniste aux cheveux argentés ?|Sephiroth|Kefka|Ardyn|Seymour
Quelle est la capitale de la Turquie ?|Ankara|Istanbul|Izmir|Antalya
Dans « Kaamelott », qui interprète le roi Arthur ?|Alexandre Astier|Franck Pitiot|Jean-Christophe Hembert|Lionnel Astier
Quel métal est liquide à température ambiante ?|Le mercure|Le plomb|L'étain|Le zinc
Quelle série se déroule dans la prison de Fox River ?|Prison Break|Oz|Orange Is the New Black|Vis a vis
Qui a réalisé « Le Voyage de Chihiro » ?|Hayao Miyazaki|Isao Takahata|Makoto Shinkai|Satoshi Kon
Quel film a valu à Leonardo DiCaprio son premier Oscar du meilleur acteur ?|The Revenant|Le Loup de Wall Street|Inception|Aviator
Dans « Stranger Things », quel est le vrai prénom d'Eleven ?|Jane|Sara|Kali|Holly
Quel Pokémon porte le numéro 151 ?|Mew|Mewtwo|Dracolosse|Artikodin
Combien de cœurs possède une pieuvre ?|Trois|Un|Deux|Huit
Quel est le vrai nom du rappeur Eminem ?|Marshall Mathers|Curtis Jackson|Calvin Broadus|Shawn Carter
Dans « Naruto », comment s'appelle le démon renard scellé dans le héros ?|Kurama|Shukaku|Gyuki|Matatabi
Quel organe produit l'insuline ?|Le pancréas|Le foie|La rate|La thyroïde
Quel roi de France a régné le plus longtemps ?|Louis XIV|Louis XV|Henri IV|François Ier
Quelle est la capitale de la Nouvelle-Zélande ?|Wellington|Auckland|Christchurch|Sydney
Quel est l'élément chimique le plus abondant dans l'Univers ?|L'hydrogène|L'hélium|L'oxygène|Le carbone
En quelle année a eu lieu la bataille de Marignan ?|1515|1415|1615|1525
Quel fleuve traverse Vienne, Budapest et Belgrade ?|Le Danube|Le Rhin|L'Elbe|La Vistule
Qui a écrit « L'Étranger » ?|Albert Camus|Jean-Paul Sartre|André Gide|Boris Vian
Quel est le plus grand lac d'Afrique ?|Le lac Victoria|Le lac Tanganyika|Le lac Malawi|Le lac Tchad
Quel empereur romain a fait bâtir un mur dans le nord de l'Angleterre ?|Hadrien|Trajan|Auguste|Néron
Quelle ville a accueilli les premiers Jeux olympiques modernes, en 1896 ?|Athènes|Paris|Londres|Rome
De quelle région vient le vin de Chablis ?|La Bourgogne|Le Bordelais|L'Alsace|La vallée du Rhône
Quel est le symbole chimique de l'or ?|Au|Or|Ag|Go
Quelle « mer » est en réalité le plus grand lac du monde ?|La mer Caspienne|La mer Morte|La mer d'Aral|La mer Noire
Quel traité, signé en 1919, règle le sort de l'Allemagne après la Première Guerre mondiale ?|Le traité de Versailles|Le traité de Rome|Le traité de Vienne|Le traité de Verdun
Quel savant a découvert la pénicilline ?|Alexander Fleming|Louis Pasteur|Marie Curie|Robert Koch
Quelle est la langue officielle de l'Iran ?|Le persan|L'arabe|Le turc|L'ourdou
Quel détroit sépare l'Asie de l'Amérique ?|Le détroit de Béring|Le détroit de Magellan|Le détroit de Malacca|Le Bosphore
Qui a composé le « Boléro » ?|Maurice Ravel|Claude Debussy|Camille Saint-Saëns|Erik Satie
Quel pays a remporté la première Coupe du monde de football, en 1930 ?|L'Uruguay|Le Brésil|L'Argentine|L'Italie
En quelle année le Titanic a-t-il fait naufrage ?|1912|1905|1915|1921
Quelle est la formule chimique du sel de table ?|NaCl|KCl|NaOH|CaCO3
Quel joueur de tennis a remporté le plus de titres à Roland-Garros ?|Rafael Nadal|Björn Borg|Novak Djokovic|Roger Federer
Quelle ville était la capitale de l'Empire byzantin ?|Constantinople|Athènes|Antioche|Alexandrie
Combien de chromosomes compte une cellule humaine normale ?|46|23|44|48
Quel compositeur a écrit l'opéra « Carmen » ?|Georges Bizet|Giuseppe Verdi|Giacomo Puccini|Jacques Offenbach
Quel est le point le plus profond des océans ?|La fosse des Mariannes|La fosse de Porto Rico|La fosse des Tonga|La fosse de Java
Quel philosophe a écrit « Du contrat social » ?|Jean-Jacques Rousseau|Voltaire|Montesquieu|Denis Diderot
Combien de pays sont membres permanents du Conseil de sécurité de l'ONU ?|Cinq|Trois|Sept|Dix
Quel écrivain russe a écrit « Guerre et Paix » ?|Léon Tolstoï|Fiodor Dostoïevski|Anton Tchekhov|Alexandre Pouchkine
`, `
Dans « 2001, l'Odyssée de l'espace », quelle chanson HAL 9000 chante-t-il quand on le débranche ?|Daisy Bell|Singin' in the Rain|Blue Moon|Auld Lang Syne
Sur quelle machine est sorti le tout premier « Metal Gear », en 1987 ?|Le MSX2|La NES|La Master System|L'Amiga
Quelle est la capitale du Kazakhstan ?|Astana|Almaty|Tachkent|Bichkek
Dans « Twin Peaks », qui a tué Laura Palmer ?|Son père, Leland Palmer|Bobby Briggs|Le docteur Jacoby|Leo Johnson
Quel élément chimique a pour symbole « W » ?|Le tungstène|Le vanadium|L'ytterbium|Le tantale
Qui a réalisé « Les Sept Samouraïs » ?|Akira Kurosawa|Yasujiro Ozu|Kenji Mizoguchi|Takeshi Kitano
Dans « Doctor Who », quelle est la planète natale du Docteur ?|Gallifrey|Skaro|Trenzalore|Mondas
En quelle année la première PlayStation est-elle sortie au Japon ?|1994|1992|1996|1998
Dans quel roman Hercule Poirot apparaît-il pour la première fois ?|La Mystérieuse Affaire de Styles|Le Crime de l'Orient-Express|Le Meurtre de Roger Ackroyd|Mort sur le Nil
Quel est le plus grand désert du monde, déserts de glace compris ?|L'Antarctique|Le Sahara|Le désert de Gobi|Le désert d'Arabie
Dans « Majora's Mask », au bout de combien de jours la lune s'écrase-t-elle ?|Trois|Deux|Cinq|Sept
Qui a composé la musique de la trilogie « Le Seigneur des anneaux » ?|Howard Shore|John Williams|James Horner|Hans Zimmer
Quel pays a pour capitale Ouagadougou ?|Le Burkina Faso|Le Mali|Le Niger|Le Togo
Dans « Blade Runner », quel test distingue les réplicants des humains ?|Le test de Voight-Kampff|Le test de Turing|Le test de Rorschach|Le test de Tyrell
Qui a créé la série de jeux « Metal Gear Solid » ?|Hideo Kojima|Shigeru Miyamoto|Hidetaka Miyazaki|Shinji Mikami
Dans « Les Simpson », quel est le deuxième prénom d'Homer ?|Jay|James|John|Jebediah
Quel ordinateur a battu Garry Kasparov aux échecs en 1997 ?|Deep Blue|Watson|AlphaZero|Deep Thought
Dans le film « Shining », quel numéro porte la chambre interdite ?|237|217|313|1408
Combien de symphonies Beethoven a-t-il achevées ?|Neuf|Sept|Dix|Douze
Comment s'appelle le vaisseau du premier « Alien » ?|Le Nostromo|Le Sulaco|Le Prometheus|L'Auriga
Quel film de 1927 est considéré comme le premier long-métrage parlant ?|Le Chanteur de jazz|Metropolis|Les Lumières de la ville|Autant en emporte le vent
Qui a peint « Le Jardin des délices » ?|Jérôme Bosch|Pieter Bruegel l'Ancien|Albrecht Dürer|Jan van Eyck
Dans « Half-Life », dans quel centre de recherche travaille Gordon Freeman ?|Black Mesa|Aperture Science|Umbrella|Vault-Tec
En quelle année « Doctor Who » a-t-il été diffusé pour la première fois ?|1963|1958|1969|1975
Quel acteur a incarné le tout premier Docteur de « Doctor Who » ?|William Hartnell|Patrick Troughton|Tom Baker|Jon Pertwee
Quel pays compte le plus grand nombre d'îles au monde ?|La Suède|L'Indonésie|Les Philippines|La Norvège
Dans « Pac-Man », comment s'appelle le fantôme rouge ?|Blinky|Pinky|Inky|Clyde
Quel roman commence par « Longtemps, je me suis couché de bonne heure » ?|Du côté de chez Swann|L'Étranger|Madame Bovary|Voyage au bout de la nuit
Quel est le premier satellite artificiel, lancé en 1957 ?|Spoutnik 1|Explorer 1|Vostok 1|Luna 1
Dans « Skyrim », quel nom draconique porte le héros, l'Enfant de dragon ?|Dovahkiin|Alduin|Paarthurnax|Thu'um
Quelle est la capitale du Bhoutan ?|Thimphou|Katmandou|Dacca|Vientiane
Quel est le métal le plus abondant de la croûte terrestre ?|L'aluminium|Le fer|Le cuivre|Le titane
En quelle année Charlemagne a-t-il été couronné empereur ?|800|732|843|987
Quel mathématicien a démontré le dernier théorème de Fermat dans les années 1990 ?|Andrew Wiles|Grigori Perelman|Alexandre Grothendieck|John Nash
Quelle est la plus haute chute d'eau du monde ?|Le Salto Ángel|Les chutes Victoria|Les chutes du Niagara|Les chutes d'Iguazú
Quel écrivain a reçu le tout premier prix Nobel de littérature, en 1901 ?|Sully Prudhomme|Émile Zola|Léon Tolstoï|Rudyard Kipling
Quel pays possède le plus long littoral du monde ?|Le Canada|La Russie|L'Indonésie|La Norvège
Combien de touches compte un piano moderne standard ?|88|76|85|92
Quel roi de France a signé l'édit de Nantes en 1598 ?|Henri IV|Louis XIII|François Ier|Charles IX
Quelle est l'étoile la plus proche du Soleil ?|Proxima du Centaure|Sirius|Véga|Bételgeuse
Qui a peint « Le Radeau de la Méduse » ?|Théodore Géricault|Eugène Delacroix|Jacques-Louis David|Gustave Courbet
Quel est le plus petit pays d'Afrique continentale ?|La Gambie|Djibouti|Le Rwanda|Le Togo
Quel physicien a découvert la radioactivité en 1896 ?|Henri Becquerel|Marie Curie|Pierre Curie|Wilhelm Röntgen
Quel fleuve traverse Bagdad ?|Le Tigre|L'Euphrate|Le Jourdain|Le Nil
Quel architecte a conçu la pyramide du Louvre ?|Ieoh Ming Pei|Jean Nouvel|Renzo Piano|Norman Foster
Quelle bataille de 1066 a fait de Guillaume le Conquérant le roi d'Angleterre ?|Hastings|Azincourt|Bouvines|Crécy
Quel État souverain a la plus faible densité de population au monde ?|La Mongolie|La Namibie|L'Australie|L'Islande
Dans quelle ville Mozart est-il né ?|Salzbourg|Vienne|Prague|Munich
Quel gaz rare donne leur lumière rouge orangé aux enseignes lumineuses classiques ?|Le néon|L'argon|Le xénon|Le krypton
Quelle est la capitale de la Mongolie ?|Oulan-Bator|Bichkek|Douchanbé|Achgabat
Quel est le plus long fleuve d'Asie ?|Le Yangzi Jiang|Le Mékong|Le Gange|Le fleuve Jaune
En quelle année les pièces et les billets en euros sont-ils entrés en circulation ?|2002|1999|2000|2004
Quelle est l'unité de pression du Système international ?|Le pascal|Le bar|Le newton|Le joule
Quel peintre néerlandais a peint « La Jeune Fille à la perle » ?|Johannes Vermeer|Rembrandt|Frans Hals|Pieter de Hooch
`].map(t => t.trim().split('\n').map(l => { const [q, ...o] = l.split('|'); return { q, o }; }));

// Question de rapidité : quatre réponses à remettre dans l'ordre. Format : "consigne|1re|2e|3e|4e", déjà dans le bon ordre.
const RAPIDE = `
Range ces planètes, de la plus proche à la plus éloignée du Soleil|Vénus|Mars|Saturne|Neptune
Range ces animaux, du plus petit au plus grand|La fourmi|La souris|Le chien|L'éléphant
Range ces films « Star Wars » par date de sortie au cinéma|Un nouvel espoir|L'Empire contre-attaque|Le Retour du Jedi|La Menace fantôme
Range ces consoles de Nintendo, de la plus ancienne à la plus récente|La Game Boy|La Nintendo 64|La Wii|La Switch
Range ces consoles, de la plus ancienne à la plus récente|La NES|La Mega Drive|La PlayStation|La Xbox
Range ces événements, du plus ancien au plus récent|La prise de la Bastille|La bataille de Waterloo|L'armistice de 1918|Le débarquement de Normandie
Range ces souverains, du plus ancien au plus récent|Clovis|Charlemagne|Louis XIV|Napoléon
Range ces animaux selon leur nombre de pattes, en commençant par le plus petit|L'autruche|Le chat|La mouche|L'araignée
Range ces villes du nord au sud|Lille|Paris|Lyon|Marseille
Range ces villes d'ouest en est|Brest|Rennes|Paris|Strasbourg
Range ces pays, du plus petit au plus grand|Monaco|La Belgique|La France|La Russie
Range ces sommets, du moins haut au plus haut|Le Vésuve|L'Etna|Le mont Blanc|L'Everest
Range ces films de Pixar par date de sortie|Toy Story|Le Monde de Nemo|Ratatouille|Vice-versa
Range ces films de Disney par date de sortie|Blanche-Neige|Cendrillon|Le Roi lion|La Reine des neiges
Range ces aventures de Harry Potter dans l'ordre|La Chambre des secrets|Le Prisonnier d'Azkaban|La Coupe de feu|Les Reliques de la mort
Range ces inventions, de la plus ancienne à la plus récente|L'imprimerie|La photographie|Le téléphone|La télévision
Range ces réseaux sociaux par date de création|Facebook|Twitter|Instagram|TikTok
Range ces notes, de la plus grave à la plus aiguë dans la gamme de do|Do|Mi|Sol|Si
Range ces durées, de la plus courte à la plus longue|La seconde|L'heure|La semaine|Le siècle
Range ces acteurs dans l'ordre où ils ont joué James Bond pour la première fois|Sean Connery|Roger Moore|Pierce Brosnan|Daniel Craig
Range ces présidents de la République dans l'ordre|Charles de Gaulle|François Mitterrand|Jacques Chirac|Nicolas Sarkozy
Range ces repas dans l'ordre de la journée|Le petit déjeuner|Le déjeuner|Le goûter|Le dîner
Range ces couleurs de l'arc-en-ciel en partant du rouge|Le rouge|Le jaune|Le vert|Le violet
Range ces mains de poker, de la plus faible à la plus forte|La paire|Le brelan|La couleur|Le carré
Range ces pièces d'échecs, de la moins forte à la plus forte|Le pion|Le cavalier|La tour|La dame
Range ces séries par date de première diffusion|Friends|Lost|Breaking Bad|Stranger Things
Range ces chanteurs, du plus anciennement né au plus récemment né|Édith Piaf|Johnny Hallyday|Céline Dion|Stromae
Range ces Pokémon dans l'ordre du Pokédex|Bulbizarre|Salamèche|Carapuce|Pikachu
Range ces longueurs, de la plus petite à la plus grande|Le millimètre|Le centimètre|Le mètre|Le kilomètre
Range ces films par date de sortie|Titanic|Matrix|Avatar|Oppenheimer
Range ces « Assassin's Creed » par date de sortie|Assassin's Creed II|Black Flag|Origins|Valhalla
Range ces jeux vidéo, du plus ancien au plus récent|Pong|Tetris|Les Sims|Minecraft
Range ces choses, de la plus froide à la plus chaude|Un glaçon|L'eau de la piscine|Un thé brûlant|Un four à pizza
Range ces pays, du moins peuplé au plus peuplé|Le Luxembourg|La Belgique|La France|L'Inde
Range ces animaux, du plus lent au plus rapide|L'escargot|La tortue|Le cheval|Le guépard
Range ces grades de l'armée de terre, du plus bas au plus haut|Caporal|Sergent|Capitaine|Général
Range ces époques, de la plus ancienne à la plus récente|La préhistoire|L'Antiquité|Le Moyen Âge|La Renaissance
Range ces monuments, du plus ancien au plus récent|Les pyramides de Gizeh|Le Colisée|Notre-Dame de Paris|La tour Eiffel
Range ces peuples de la Terre du Milieu, du plus petit au plus grand|Les Hobbits|Les Nains|Les Humains|Les Ents
Range ces sports selon le nombre de joueurs par équipe sur le terrain, en commençant par le plus petit|Le basket|Le handball|Le football|Le rugby à XV
Range ces jeux Mario par date de sortie|Super Mario Bros.|Super Mario 64|Super Mario Galaxy|Super Mario Odyssey
`.trim().split('\n').map(l => { const [q, ...o] = l.split('|'); return { q, o }; });

// La page de pub : des produits qui n'existent pas. n : nom, s : slogan, m : mention en petit, c : couleurs (fond, rayons, texte), d : dessin
const ADS = [
  { n: 'Silence en boîte', s: 'Ouvrez. Profitez. Refermez vite.', m: 'Existe aussi en format belle-famille, 5 litres.', c: ['#0f766e', '#14b8a6', '#fff'], d: '<rect x="55" y="40" width="90" height="120" rx="12" fill="#e5e7eb"/><ellipse cx="100" cy="42" rx="45" ry="12" fill="#f9fafb" stroke="#9ca3af" stroke-width="3"/><rect x="55" y="70" width="90" height="60" fill="#b91c1c"/><path d="M78 100h44M86 88l28 24M114 88l-28 24" stroke="#fff" stroke-width="6" stroke-linecap="round"/>' },
  { n: 'Chaussette Solo', s: 'Vendue à l’unité, parce que l’autre est déjà perdue.', m: 'La machine à laver décline toute responsabilité.', c: ['#7c2d92', '#a855f7', '#fff'], d: '<path d="M75 30h50v78c0 10 4 14 14 22l14 12c16 14-4 34-24 22l-40-26c-10-6-14-14-14-26z" fill="#facc15"/><path d="M75 48h50M75 62h50" stroke="#b91c1c" stroke-width="8"/><path d="M118 128l26 26" stroke="#b91c1c" stroke-width="10" stroke-linecap="round"/>' },
  { n: 'Eau sèche', s: 'Ultra légère. Il suffit d’ajouter de l’eau.', m: 'Contient 0 % d’eau. Conserver à l’abri de l’humidité.', c: ['#1d4ed8', '#60a5fa', '#fff'], d: '<path d="M82 30h36v20l14 22v84a12 12 0 0 1-12 12H80a12 12 0 0 1-12-12V72l14-22z" fill="#dbeafe" opacity=".9"/><rect x="80" y="18" width="40" height="16" rx="5" fill="#f97316"/><path d="M74 112l14-8 12 8 12-8 14 8v44H74z" fill="#f5d08a"/>' },
  { n: 'Matelas Lundi', s: 'Vous ne vous lèverez plus. C’est médical.', m: 'Certificat pour l’employeur vendu séparément.', c: ['#1e3a8a', '#6366f1', '#fff'], d: '<rect x="20" y="96" width="160" height="40" rx="14" fill="#f1f5f9"/><path d="M20 118h160" stroke="#94a3b8" stroke-width="4"/><rect x="30" y="76" width="50" height="26" rx="12" fill="#fff"/><path d="M76 96c10-34 90-34 98 4v10H76z" fill="#f59e0b"/><path d="M118 40h18l-18 22h18M146 22h13l-13 16h13" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>' },
  { n: 'Parapluie d’intérieur', s: 'Enfin au sec dans votre salon.', m: 'Porte malheur dans 100 % des cas testés.', c: ['#9f1239', '#fb7185', '#fff'], d: '<path d="M20 100a80 70 0 0 1 160 0c-14-14-26-14-40 0-13-14-27-14-40 0-13-14-27-14-40 0-14-14-26-14-40 0z" fill="#fde047"/><path d="M100 30v112c0 22 28 22 28 2" stroke="#1f2937" stroke-width="7" fill="none" stroke-linecap="round"/>' },
  { n: 'GPS Têtu', s: 'Il a toujours raison. Même dans le lac.', m: 'Gilet de sauvetage fourni.', c: ['#14532d', '#22c55e', '#fff'], d: '<rect x="30" y="50" width="140" height="94" rx="14" fill="#111827"/><rect x="40" y="60" width="120" height="74" rx="6" fill="#38bdf8"/><path d="M40 112q15-10 30 0t30 0 30 0 30 0v22H40z" fill="#0369a1"/><path d="M88 108l12-34 12 34-12-8z" fill="#f43f5e"/>' },
  { n: 'Le Réveil Sympa', s: 'Il ne sonne que si vous êtes déjà debout.', m: 'Noté 5 étoiles par des gens licenciés.', c: ['#b45309', '#fbbf24', '#fff'], d: '<circle cx="100" cy="104" r="56" fill="#fff" stroke="#dc2626" stroke-width="10"/><circle cx="60" cy="48" r="16" fill="#dc2626"/><circle cx="140" cy="48" r="16" fill="#dc2626"/><path d="M78 94q8-9 16 0M106 94q8-9 16 0M84 118q16 16 32 0" stroke="#1f2937" stroke-width="6" fill="none" stroke-linecap="round"/>' },
  { n: 'Fourchette à soupe', s: 'Le premier régime qui marche vraiment.', m: 'Repas moyen constaté : 4 heures 30.', c: ['#9a3412', '#fb923c', '#fff'], d: '<path d="M30 112h140a70 52 0 0 1-140 0z" fill="#f8fafc"/><ellipse cx="100" cy="112" rx="70" ry="15" fill="#f97316"/><path d="M118 104l26-74M134 22l-6 22M146 26l-8 22M158 30l-10 22" stroke="#e5e7eb" stroke-width="6" stroke-linecap="round"/>' },
  { n: 'Cactus Câlin', s: 'Le doudou des grands garçons courageux.', m: 'Pince à épiler offerte pour deux cactus achetés.', c: ['#be185d', '#f9a8d4', '#fff'], d: '<rect x="84" y="36" width="34" height="104" rx="17" fill="#16a34a"/><path d="M84 92H66V66M118 82h18V58" stroke="#16a34a" stroke-width="18" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M68 136h66l-8 36H76z" fill="#c2410c"/><path d="M93 66v.1M109 66v.1" stroke="#052e16" stroke-width="8" stroke-linecap="round"/><path d="M93 80q8 8 16 0" stroke="#052e16" stroke-width="4" fill="none" stroke-linecap="round"/>' },
  { n: 'Raclette Canicule', s: '40 degrés dehors, 200 dans l’assiette.', m: 'Ventilateur à fromage en option.', c: ['#a16207', '#fde047', '#1c0410'], d: '<path d="M30 70h140l-14 50H44z" fill="#facc15"/><path d="M60 120c0 22 10 20 10 36M96 120c0 16 8 14 8 26M132 120c0 24 8 20 8 38" stroke="#facc15" stroke-width="14" fill="none" stroke-linecap="round"/><circle cx="70" cy="90" r="7" fill="#ca8a04"/><circle cx="112" cy="84" r="9" fill="#ca8a04"/><circle cx="140" cy="102" r="6" fill="#ca8a04"/>' },
  { n: 'Excuse Minute', s: 'Le spray qui trouve une excuse à votre place.', m: 'Parfums : panne de métro, gastro, mamie.', c: ['#4c1d95', '#22d3ee', '#fff'], d: '<rect x="70" y="72" width="60" height="96" rx="12" fill="#22d3ee"/><rect x="80" y="48" width="40" height="26" rx="6" fill="#f8fafc"/><rect x="74" y="36" width="26" height="14" rx="4" fill="#ef4444"/><path d="M62 42H30M62 34L36 20M62 50L36 64" stroke="#fff" stroke-width="5" stroke-linecap="round"/><path d="M84 110h32M84 126h22" stroke="#0e7490" stroke-width="7" stroke-linecap="round"/>' },
  { n: 'Le Sommet, le jeu', s: 'Le jeu où on peut tout perdre, même ses amis.', m: 'Vous êtes déjà en train d’y jouer. Restez assis.', c: ['#0a1d6b', '#1f5fe0', '#fff'], d: '<path d="M10 160L78 60l30 46 22-30 60 84z" fill="#4aa8ff"/><path d="M78 60l-20 30 14-6 8 10 8-12 10 8z" fill="#fff"/><path d="M130 76V34l30 12-30 12" fill="#ffc21a" stroke="#ffc21a" stroke-width="4"/>' },
  // Fausses pubs « maison » : img, une image (cut : détourée, sans cadre) ; vid, un extrait de 5 secondes (pub/x.mp4 pour l'image, pub/x.mp3 pour le son)
  { n: 'Pédi-Masque', s: 'Le soin du visage par les pieds. Résultat visible. Odeur aussi.', m: 'Chaussettes propres conseillées. Fortement.', c: ['#9d174d', '#f472b6', '#fff'], d: '<circle cx="100" cy="112" r="64" fill="#f7c9a3"/><path d="M40 88C48 48 78 38 100 38s52 10 60 50c-20-16-40-20-60-20s-40 4-60 20z" fill="#7a3f1d"/><path d="M50 104c0-24 22-34 50-34s50 10 50 34c0 30-20 50-50 50s-50-20-50-50z" fill="#a7f3d0"/><g fill="#34a37a"><path d="M72 96c0-8 5-13 10-13s9 5 8 14c-1 7-3 10-2 17 1 6-2 11-7 11s-8-5-7-11c1-7-2-11-2-18z"/><path d="M128 96c0-8-5-13-10-13s-9 5-8 14c1 7 3 10 2 17-1 6 2 11 7 11s8-5 7-11c-1-7 2-11 2-18z"/><circle cx="68" cy="79" r="3.600"/><circle cx="75" cy="75" r="4"/><circle cx="83" cy="73" r="4.600"/><circle cx="132" cy="79" r="3.600"/><circle cx="125" cy="75" r="4"/><circle cx="117" cy="73" r="4.600"/></g><path d="M80 138q20 14 40 0" stroke="#8a2c4a" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M160 40q8 8 0 16t0 16M176 34q8 8 0 16t0 16" stroke="#d9f99d" stroke-width="5" fill="none" stroke-linecap="round"/>' },
  { n: 'Séjours Mélancolie', s: 'Partez loin. Fixez l’horizon. Repensez à tout.', m: 'Coucher de soleil non garanti. Regrets inclus.', c: ['#9a3412', '#fb923c', '#fff'], d: '<rect x="14" y="20" width="172" height="150" rx="14" fill="#fbbf6b"/><path d="M14 104h172v52a14 14 0 0 1-14 14H28a14 14 0 0 1-14-14z" fill="#2b4a7a"/><circle cx="100" cy="104" r="34" fill="#fff2cf"/><path d="M14 104h172v14H14z" fill="#35588f"/><path d="M78 112h44M84 124h32M90 136h20" stroke="#ffe3a8" stroke-width="5" stroke-linecap="round"/><path d="M40 146h96M50 146v18M126 146v18M40 128h96" stroke="#1b1230" stroke-width="8" stroke-linecap="round"/><circle cx="82" cy="98" r="12" fill="#1b1230"/><path d="M66 144v-14c0-13 7-20 16-20s16 7 16 20v14z" fill="#1b1230"/><rect x="142" y="136" width="30" height="28" rx="5" fill="#7a2636"/><path d="M150 136v-8h14v8M142 149h30" stroke="#1b1230" stroke-width="4" fill="none"/>' },
  { n: 'Lunettes Je-Sais-Tout', s: 'Vous aviez raison. Maintenant, ça se voit.', m: 'Livrées avec un doigt levé, pour expliquer.', c: ['#166534', '#4ade80', '#fff'], d: '<circle cx="62" cy="108" r="36" fill="#dff3ff" stroke="#1c1430" stroke-width="11"/><circle cx="140" cy="108" r="36" fill="#dff3ff" stroke="#1c1430" stroke-width="11"/><path d="M96 100q5-8 10 0M27 98L12 84M175 98l13-14" stroke="#1c1430" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M44 96l20-14M52 112l26-18M122 96l20-14M130 112l26-18" stroke="#fff" stroke-width="6" stroke-linecap="round"/><path d="M92 150V58c0-7 4-11 10-11s10 4 10 11v84c4-7 15-7 17 0 5-5 15-3 15 5 6-2 11 2 11 9v14c0 11-9 17-22 17h-24c-15 0-29-10-29-26 0-9 5-15 12-11z" fill="#f7c9a3" stroke="#a8643c" stroke-width="4" stroke-linejoin="round"/><path d="M112 142v18M129 142v16M144 147v12" stroke="#a8643c" stroke-width="4" stroke-linecap="round"/><path d="M97 60q5-6 10 0" stroke="#fff" stroke-width="4" fill="none"/><path d="M102 34V14M76 40L64 24M128 40l12-16" stroke="#fde047" stroke-width="7" stroke-linecap="round"/>' },
  { n: 'Coach Cube', s: 'Sa méthode tient en un mot : pousse.', m: 'Résultats carrés. Abdos aussi.', c: ['#155e75', '#22d3ee', '#fff'], d: '<path d="M46 66l54-26 54 26v66l-54 28-54-28z" fill="#f97316"/><path d="M46 66l54 26 54-26-54-26z" fill="#fdba74"/><path d="M100 92v68l54-28V66z" fill="#c2410c"/><path d="M46 66l54 26 54-26v13l-54 26-54-26z" fill="#fff"/><path d="M46 73l54 26 54-26" stroke="#dc2626" stroke-width="4" fill="none"/><circle cx="66" cy="102" r="6" fill="#1c1430"/><circle cx="88" cy="112" r="6" fill="#1c1430"/><path d="M58 88l16 6M80 102l16 2" stroke="#1c1430" stroke-width="5" stroke-linecap="round"/><path d="M64 122q8 12 24 12" stroke="#1c1430" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M46 108L24 96l4-26M154 108l22-12-4-26" stroke="#f97316" stroke-width="13" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M8 62h42M150 62h42" stroke="#e5e7eb" stroke-width="7"/><path d="M12 48v28M46 48v28M154 48v28M188 48v28" stroke="#1f2937" stroke-width="11" stroke-linecap="round"/><path d="M76 146l-6 26M124 148l6 24" stroke="#c2410c" stroke-width="12" stroke-linecap="round"/><path d="M58 174h20M122 174h20" stroke="#fff" stroke-width="10" stroke-linecap="round"/>' },
  { n: 'Lessive Alibi', s: 'La tache ne part pas. Mais plus personne ne pose de questions.', m: 'Sans effet sur les témoins.', c: ['#7f1d1d', '#f87171', '#fff'], d: '<path d="M30 42h74l12 12v112a8 8 0 0 1-8 8H30a8 8 0 0 1-8-8V50a8 8 0 0 1 8-8z" fill="#facc15"/><path d="M104 42l12 12v112a8 8 0 0 1-8 8h-6z" fill="#ca8a04"/><path d="M34 88h26l5-6h8l5 6h26v6c0 14-6 20-16 20s-15-6-16-16h-5c-1 10-6 16-16 16s-17-6-17-20z" fill="#1c1430"/><path d="M42 94l10 0M82 94l10 0" stroke="#7dd3fc" stroke-width="4" stroke-linecap="round"/><path d="M50 132q18 12 36 0" stroke="#1c1430" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M36 58h52" stroke="#fff" stroke-width="10" stroke-linecap="round"/><path d="M128 78l18-8q10 10 20 0l18 8 10 24-15 7-5-9v52h-38v-52l-5 9-13-7z" fill="#fff" stroke="#cbd5e1" stroke-width="3"/><path d="M148 112c6-8 16-4 18 4s8 10 2 18-12 2-18 4-10-8-6-14 0-6 4-12z" fill="#dc2626"/><circle cx="142" cy="138" r="3.500" fill="#dc2626"/><circle cx="172" cy="112" r="3" fill="#dc2626"/>' },
  { n: 'Filtre Beauté 3000', s: 'Un clic, et même ta mère ne te reconnaît plus.', m: 'Aucun retour en arrière possible.', c: ['#1e3a8a', '#60a5fa', '#fff'], d: '<rect x="46" y="12" width="108" height="170" rx="18" fill="#111827"/><rect x="54" y="28" width="92" height="132" rx="6" fill="#f9a8d4"/><circle cx="100" cy="171" r="6" fill="#4b5563"/><path d="M84 20h32" stroke="#4b5563" stroke-width="4" stroke-linecap="round"/><path d="M100 46c26 0 34 22 32 46s-10 50-34 50-32-22-30-48 10-48 32-48z" fill="#d6a45f"/><g fill="#a97a3c"><circle cx="84" cy="64" r="3"/><circle cx="120" cy="120" r="3"/><circle cx="80" cy="112" r="2.500"/><circle cx="112" cy="58" r="2.500"/></g><ellipse cx="87" cy="86" rx="9" ry="10" fill="#fff"/><ellipse cx="114" cy="86" rx="9" ry="10" fill="#fff"/><circle cx="89" cy="88" r="5" fill="#0891b2"/><circle cx="112" cy="88" r="5" fill="#0891b2"/><path d="M78 80l-7-7M84 76l-4-9M92 76l1-9M108 76l-1-9M116 76l4-9M123 80l7-7" stroke="#1c1430" stroke-width="3.500" stroke-linecap="round"/><path d="M84 116q8-8 16-2 8-6 16 2-6 14-16 14t-16-14z" fill="#e11d48"/><circle cx="76" cy="104" r="6" fill="#fb7185" opacity=".7"/><circle cx="125" cy="104" r="6" fill="#fb7185" opacity=".7"/><path d="M30 40l5 11 11 5-11 5-5 11-5-11-11-5 11-5zM170 104l4 9 9 4-9 4-4 9-4-9-9-4 9-4z" fill="#fff"/>' },
  { n: 'Auto-école de la Dernière Chance', s: 'S’il a eu son papier, tout le monde peut l’avoir.', m: 'Piétons : merci de rester sur le trottoir.', c: ['#a16207', '#fde047', '#1c0410'], d: '<path d="M162 176V44" stroke="#6b7280" stroke-width="9" stroke-linecap="round"/><path d="M162 46q0-18 18-18" stroke="#6b7280" stroke-width="7" fill="none"/><path d="M172 28l18 8-6 8-14-8z" fill="#fff7cc"/><g transform="rotate(-24 96 120)"><path d="M22 118l14-6 18-30h62l24 28 20 6c6 2 8 6 8 12v14H22z" fill="#2563eb"/><path d="M60 90h26v20H48zM94 90h18l17 20H94z" fill="#dbeafe"/><path d="M150 124l10-4-4 12 12 2" stroke="#1c1430" stroke-width="4" fill="none" stroke-linejoin="round"/><rect x="70" y="58" width="42" height="24" rx="4" fill="#fff" stroke="#dc2626" stroke-width="4"/><path d="M84 77l7-15 7 15M86.500 72h9" stroke="#dc2626" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="54" cy="143" r="16" fill="#1c1430"/><circle cx="54" cy="143" r="6" fill="#d1d5db"/><circle cx="132" cy="143" r="16" fill="#1c1430"/><circle cx="132" cy="143" r="6" fill="#d1d5db"/><path d="M26 126h14" stroke="#fde047" stroke-width="7" stroke-linecap="round"/></g><path d="M30 178l10-34h8l10 34z" fill="#f97316"/><path d="M35 163h18" stroke="#fff" stroke-width="6"/><path d="M14 178h172" stroke="#1c1430" stroke-width="6" stroke-linecap="round"/>' },
  { n: 'Baisse-Ta-Tête', s: 'La méthode numéro 1 pour éviter les corvées.', m: 'Marche aussi quand le prof cherche un volontaire.', c: ['#3f6212', '#a3e635', '#fff'], d: '<path d="M62 104c0-30 16-46 38-46s38 16 38 46z" fill="#f7c9a3"/><path d="M60 86c2-26 18-40 40-40s38 14 40 40c-12-12-24-14-40-14s-28 2-40 14z" fill="#5b2c12"/><circle cx="86" cy="92" r="8" fill="#fff"/><circle cx="114" cy="92" r="8" fill="#fff"/><circle cx="90" cy="92" r="4" fill="#1c1430"/><circle cx="118" cy="92" r="4" fill="#1c1430"/><path d="M76 78l14-4M110 74l14 4" stroke="#5b2c12" stroke-width="5" stroke-linecap="round"/><path d="M22 122c0-16 10-22 22-22h112c12 0 22 6 22 22v50H22z" fill="#dc2626"/><path d="M22 122c0-16 10-22 22-22h112c12 0 22 6 22 22" fill="none" stroke="#991b1b" stroke-width="5"/><path d="M100 104v66" stroke="#991b1b" stroke-width="5"/><path d="M10 130c0-9 6-14 13-14s13 5 13 14v42H10zM164 130c0-9 6-14 13-14s13 5 13 14v42h-26z" fill="#ef4444"/><path d="M56 104q0-10 8-10t8 10M128 104q0-10 8-10t8 10" fill="#f7c9a3"/><path d="M168 74l14-52M176 44l-10-22h28z" stroke="#fde68a" stroke-width="6" fill="#fde68a" stroke-linejoin="round"/>' },
  { n: 'Mauvaise Foi, le parfum', s: 'Niez tout. Avec aplomb.', m: 'Tenue : jusqu’à la prochaine question gênante.', c: ['#581c87', '#c084fc', '#fff'], d: '<path d="M52 92c0-14 14-24 48-24s48 10 48 24v64c0 14-10 20-22 20H74c-12 0-22-6-22-20z" fill="#e9d5ff"/><path d="M62 112h76v42c0 8-6 12-14 12H76c-8 0-14-4-14-12z" fill="#a855f7"/><path d="M66 90c4-8 14-10 20-11" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round"/><rect x="84" y="48" width="32" height="22" rx="4" fill="#fbbf24"/><rect x="78" y="22" width="44" height="28" rx="9" fill="#1c1430"/><path d="M122 36h18" stroke="#fbbf24" stroke-width="7" stroke-linecap="round"/><g fill="#f5f3ff"><circle cx="156" cy="30" r="5"/><circle cx="170" cy="22" r="6"/><circle cx="172" cy="40" r="6"/><circle cx="186" cy="31" r="6"/></g><path d="M92 158v-26c0-5 3-8 7-8s6 3 6 8l-2 26z" fill="#f7c9a3" stroke="#8a4b2a" stroke-width="3"/><path d="M103 158l5-29c1-5 5-7 8-6s5 4 4 9l-7 26z" fill="#f7c9a3" stroke="#8a4b2a" stroke-width="3"/><path d="M95 146l14-14" stroke="#8a4b2a" stroke-width="3" stroke-linecap="round"/>' },
  { n: 'Sourcil Club', s: 'La salle de sport d’un seul muscle.', m: 'Premier haussement offert.', c: ['#111827', '#6b7280', '#fff'], d: '<circle cx="100" cy="116" r="60" fill="#f7c9a3"/><path d="M40 112c0-36 20-58 60-58s60 22 60 58l-8-24c-16-8-30-12-52-12s-38 4-52 12z" fill="#8a4b1f"/><ellipse cx="78" cy="120" rx="13" ry="14" fill="#fff"/><ellipse cx="124" cy="120" rx="13" ry="14" fill="#fff"/><circle cx="80" cy="122" r="6" fill="#1c1430"/><circle cx="122" cy="122" r="6" fill="#1c1430"/><path d="M60 104q18-6 34 2" stroke="#292524" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M104 74q22-24 46 0" stroke="#292524" stroke-width="13" fill="none" stroke-linecap="round"/><path d="M84 40h88" stroke="#d1d5db" stroke-width="7" stroke-linecap="round"/><path d="M90 20v40M166 20v40" stroke="#dc2626" stroke-width="15" stroke-linecap="round"/><path d="M76 28v24M180 28v24" stroke="#991b1b" stroke-width="10" stroke-linecap="round"/><path d="M127 60V44" stroke="#292524" stroke-width="7" stroke-linecap="round"/><path d="M84 152q18 8 34-4" stroke="#8a2c1a" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M160 92q8 10 0 14-8-4 0-14z" fill="#7dd3fc"/>' },
  { n: 'Menu Zumba', s: 'Le seul repas qui danse avant d’être mangé.', m: 'Couverts non fournis. Courbatures, si.', c: ['#b91c1c', '#fbbf24', '#fff'], d: '<path d="M48 88c0-32 24-50 52-50s52 18 52 50z" fill="#f59e0b"/><g fill="#fff3d1"><ellipse cx="80" cy="58" rx="5" ry="3"/><ellipse cx="102" cy="50" rx="5" ry="3"/><ellipse cx="122" cy="60" rx="5" ry="3"/></g><path d="M42 92q10 12 20 0t20 0 20 0 20 0 20 0 16 0l-4 12H46z" fill="#22c55e"/><rect x="46" y="102" width="108" height="16" rx="8" fill="#7c2d12"/><path d="M48 118h104l-20 12-16-8-18 10z" fill="#fde047"/><path d="M48 122h104v6c0 10-8 14-18 14H66c-10 0-18-4-18-14z" fill="#d97706"/><circle cx="84" cy="74" r="6" fill="#1c1430"/><circle cx="116" cy="74" r="6" fill="#1c1430"/><path d="M90 82q10 8 20 0" stroke="#1c1430" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M46 108L20 84M154 108l26-28M80 142l-14 32M118 142l24 22" stroke="#1c1430" stroke-width="7" stroke-linecap="round" fill="none"/><ellipse cx="14" cy="70" rx="11" ry="15" fill="#e11d48" transform="rotate(-24 14 70)"/><ellipse cx="186" cy="66" rx="11" ry="15" fill="#0ea5e9" transform="rotate(24 186 66)"/><path d="M50 176h20M138 170l16-10" stroke="#fff" stroke-width="10" stroke-linecap="round"/><path d="M30 34v22M30 34l14-5v20" stroke="#fff" stroke-width="4" fill="none"/><circle cx="26" cy="57" r="5" fill="#fff"/><circle cx="40" cy="50" r="5" fill="#fff"/>' },
  { n: 'Croisières Iceberg', s: 'Le voyage dont on ne revient pas.', m: 'Glaçons à volonté. Canot en supplément.', c: ['#0c4a6e', '#38bdf8', '#fff'], d: '<path d="M108 128l12-54 18-34 14 18 18-6 18 76z" fill="#e0f2fe"/><path d="M138 40l14 18-10 70h-34l12-54z" fill="#fff"/><path d="M104 138l22 44h34l34-44z" fill="#7dd3fc" opacity=".75"/><path d="M12 108h96l10 26H34c-12 0-20-10-22-26z" fill="#1e293b"/><path d="M12 108h97l3 8H14z" fill="#dc2626"/><rect x="26" y="84" width="66" height="24" rx="3" fill="#fff"/><rect x="36" y="66" width="44" height="18" rx="3" fill="#f1f5f9"/><g fill="#38bdf8"><circle cx="38" cy="96" r="4"/><circle cx="52" cy="96" r="4"/><circle cx="66" cy="96" r="4"/><circle cx="80" cy="96" r="4"/></g><path d="M46 66V42h12v24M64 66V46h10v20" fill="#f97316"/><path d="M52 34q-6-8 2-14t-2-14M70 38q-6-7 2-12" stroke="#cbd5e1" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M4 138q12-9 24 0t24 0 24 0 24 0 24 0 24 0 24 0 24 0" stroke="#fff" stroke-width="6" fill="none"/><path d="M110 122l12-8M112 110l8-12" stroke="#fde047" stroke-width="6" stroke-linecap="round"/><path d="M144 88h8M160 84h8M148 102q10-8 20 0" stroke="#0c4a6e" stroke-width="4" fill="none" stroke-linecap="round"/>' },
  { n: 'Fibre du Village', s: 'La très haute définition. En douze pixels.', m: 'Débit garanti les jours sans vent.', c: ['#7c2d12', '#fdba74', '#fff'], d: '<path d="M100 54L74 22M100 54l30-34" stroke="#cbd5e1" stroke-width="5" stroke-linecap="round"/><path d="M126 24c0-8 6-12 12-12 4 0 6 3 6 6l8 2-8 4c0 10-4 14-12 14-10 0-16-4-18-10z" fill="#fff"/><path d="M140 10l3-6 3 6z" fill="#dc2626"/><circle cx="141" cy="17" r="1.800" fill="#1c1430"/><rect x="20" y="52" width="160" height="116" rx="16" fill="#8a4b1f"/><rect x="32" y="64" width="112" height="90" rx="8" fill="#0f172a"/><g><path d="M36 68h26v27H36z" fill="#38bdf8"/><path d="M62 68h26v27H62z" fill="#38bdf8"/><path d="M88 68h26v27H88z" fill="#fde047"/><path d="M114 68h26v27h-26z" fill="#38bdf8"/><path d="M36 95h26v27H36z" fill="#38bdf8"/><path d="M62 95h26v27H62z" fill="#f8fafc"/><path d="M88 95h26v27H88z" fill="#f8fafc"/><path d="M114 95h26v27h-26z" fill="#292524"/><path d="M36 122h26v28H36z" fill="#22c55e"/><path d="M62 122h26v28H62z" fill="#292524"/><path d="M88 122h26v28H88z" fill="#292524"/><path d="M114 122h26v28h-26z" fill="#22c55e"/></g><circle cx="162" cy="84" r="9" fill="#fcd9a4"/><circle cx="162" cy="110" r="9" fill="#fcd9a4"/><path d="M154 132h16M154 142h16" stroke="#4a2408" stroke-width="5" stroke-linecap="round"/><path d="M48 168l-6 14M152 168l6 14" stroke="#4a2408" stroke-width="9" stroke-linecap="round"/>' },
  { n: 'Saison Blanche', s: 'La lessive qui lave plus blanc que ton palmarès.', m: 'Zéro tache. Zéro trophée.', c: ['#1d4ed8', '#93c5fd', '#fff'], d: '<rect x="22" y="24" width="156" height="150" rx="10" fill="#7c4a21"/><rect x="34" y="36" width="132" height="58" fill="#3b2110"/><rect x="34" y="104" width="132" height="58" fill="#3b2110"/><path d="M34 36l34 30M34 36l14 44M34 36l44 14M44 58q10-2 14-14M52 66q12-6 16-20" stroke="#e5e7eb" stroke-width="2.500" fill="none"/><path d="M130 92v-7h-8v-6h28v6h-8v7z" fill="#a8896a" opacity=".7"/><path d="M52 150h30v12H52z" fill="#fff"/><path d="M57 156h20" stroke="#94a3b8" stroke-width="4" stroke-linecap="round"/><path d="M106 110h40a6 6 0 0 1 6 6v46h-52v-46a6 6 0 0 1 6-6z" fill="#fff"/><path d="M100 126h52v20h-52z" fill="#3b82f6"/><path d="M126 128l3 5 6 1-4 4 1 6-6-3-6 3 1-6-4-4 6-1z" fill="#fff"/><path d="M112 110V98h28v12" fill="#93c5fd"/><circle cx="84" cy="76" r="5" fill="#1c1430"/><path d="M79 72l-6-5M79 76h-7M79 80l-6 5M89 72l6-5M89 76h7M89 80l6 5" stroke="#1c1430" stroke-width="2.500" stroke-linecap="round"/><path d="M84 36v36" stroke="#e5e7eb" stroke-width="2"/><g fill="#fff"><circle cx="164" cy="112" r="5"/><circle cx="172" cy="100" r="7"/><circle cx="160" cy="92" r="4"/></g>' },
  { n: 'Le Cactus Perroquet', s: 'Il répète tout ce que tu dis. Enfin quelqu’un qui t’écoute.', m: 'Piles et patience non fournies.', c: ['#065f46', '#34d399', '#fff'], d: '<path d="M74 140V74c0-22 10-36 28-36s28 14 28 36v66z" fill="#16a34a"/><path d="M76 116H62c-10 0-15-6-15-16V84M128 104h12c10 0 15-6 15-16V74" stroke="#16a34a" stroke-width="17" fill="none" stroke-linecap="round"/><path d="M88 52v84M102 46v92M116 52v84" stroke="#0f7a37" stroke-width="3.500" stroke-linecap="round" stroke-dasharray="5 9"/><path d="M102 40c-16-4-20-18-14-32 6 4 10 8 12 14 0-8 4-14 10-18 6 8 6 16 2 22 6-4 12-4 18-2-4 12-14 18-28 16z" fill="#dc2626"/><path d="M100 36c-2-8 0-18 8-24" stroke="#fde047" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="90" cy="70" r="11" fill="#fff"/><circle cx="118" cy="70" r="11" fill="#fff"/><circle cx="92" cy="71" r="5" fill="#1c1430"/><circle cx="116" cy="71" r="5" fill="#1c1430"/><path d="M90 84q14-10 28 0c-2 16-8 24-14 26-8-4-13-12-14-26z" fill="#fbbf24"/><path d="M92 92q12 6 24 0" stroke="#92400e" stroke-width="3.500" fill="none"/><path d="M64 138h76l-9 40H73z" fill="#c2410c"/><path d="M58 134h88v13H58z" fill="#ea580c" rx="4"/><path d="M164 50q10 10 0 22M176 42q16 18 0 38M40 58q-10 8-2 18" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/>' },
  { n: 'Ciao Kombucha', s: 'Personne ne sait ce qu’il y a dedans. Et pourtant.', m: 'Effets constatés : ça vous regarde.', c: ['#9a3412', '#fdba74', '#fff'], d: '<path d="M80 22h40v24c0 12 26 18 26 44v72c0 10-8 16-18 16H72c-10 0-18-6-18-16V90c0-26 26-32 26-44z" fill="#fde7c3" opacity=".95"/><path d="M60 98q20-10 40 0t40 0v62c0 8-6 12-14 12H74c-8 0-14-4-14-12z" fill="#c2570c"/><rect x="74" y="12" width="52" height="18" rx="6" fill="#166534"/><ellipse cx="100" cy="132" rx="28" ry="20" fill="#fff"/><circle cx="104" cy="132" r="12" fill="#16a34a"/><circle cx="104" cy="132" r="6" fill="#1c1430"/><circle cx="108" cy="127" r="3" fill="#fff"/><path d="M72 132c6-16 18-22 28-22s22 6 28 22" stroke="#7c2d12" stroke-width="6" fill="none"/><g fill="#fcd9a4"><circle cx="78" cy="112" r="4"/><circle cx="122" cy="108" r="3"/><circle cx="74" cy="156" r="5"/><circle cx="126" cy="158" r="4"/><circle cx="96" cy="162" r="3"/></g><path d="M62 88c2-18 14-24 20-34" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M30 60q8-8 0-16t0-16M170 60q-8-8 0-16t0-16" stroke="#d9f99d" stroke-width="6" fill="none" stroke-linecap="round"/>' },
  { n: 'Il-A-Pas-Tort', s: 'L’argument qui met fin à tous les débats.', m: 'Fonctionne même quand il a tort.', c: ['#3730a3', '#a5b4fc', '#fff'], d: '<g transform="rotate(-8 100 150)"><rect x="18" y="128" width="164" height="50" rx="8" fill="#fff"/><rect x="26" y="136" width="148" height="34" rx="5" fill="none" stroke="#dc2626" stroke-width="5"/><text x="100" y="163" text-anchor="middle" font-family="Bowlby One,Arial Black,sans-serif" font-size="25" fill="#dc2626">PAS TORT</text></g><path d="M56 92h88a10 10 0 0 1 10 10v16H46v-16a10 10 0 0 1 10-10z" fill="#9a5b2a"/><path d="M46 112h108v10H46z" fill="#dc2626"/><path d="M84 92c0-14-8-18-8-32 0-16 10-26 24-26s24 10 24 26c0 14-8 18-8 32z" fill="#c98445"/><path d="M86 54c2-8 8-11 14-12" stroke="#f3cfa0" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M40 74L22 62M160 74l18-12M46 52L36 34M154 52l10-18" stroke="#fde047" stroke-width="7" stroke-linecap="round"/>' }
];
