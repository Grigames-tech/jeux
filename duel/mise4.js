// La Mise, toujours plus : 77 nouveaux thèmes (deux séries de dix questions, et trois de plus aux niveaux 8, 9 et 10),
// et une troisième série aux niveaux 1 à 7 pour les thèmes d'avant. Même format que mise.js.
(() => {
const lire = l => l.trim().split('\n').map(l => { const [q, a, alt] = l.split('|'); return { q, a: a.replace('*', ''), last: a.endsWith('*'), alt: alt ? alt.split(',') : [] }; });
const SERIE3 = {
'Harry Potter': `
Que porte Harry Potter sur le nez ?|Des lunettes|lunettes,lunettes rondes,paire de lunettes
Quel vêtement magique rend Harry invisible ?|La cape d'invisibilité|cape,cape d'invisibilité,sa cape,cape magique
Comment les sorciers appellent-ils les gens sans pouvoirs magiques ?|Les Moldus|Moldus,Moldu,Muggles,Muggle
Quel objet qui parle envoie chaque élève dans sa maison ?|Le Choixpeau magique|Choixpeau,Choixpeau magique,chapeau,chapeau magique
Quel élève blond de Serpentard est le grand rival de Harry ?|Drago Malefoy*|Drago,Malefoy,Draco Malfoy,Malfoy,Draco
Comment s'appellent les objets où Voldemort cache des morceaux de son âme ?|Les Horcruxes|Horcruxes,Horcruxe,Horcrux
Quel fantôme pleurnichard hante les toilettes des filles ?|Mimi Geignarde|Mimi,Mimi geignarde`,
'Star Wars': `
Complète la formule des Jedi : « Que la … soit avec toi »|La Force|Force
Quel droïde doré et peureux parle plus de six millions de langues ?|C-3PO|C3PO,Z-6PO,Z6PO,6PO
Comment s'appellent les soldats en armure blanche de l'Empire ?|Les stormtroopers|stormtroopers,stormtrooper,storm troopers,soldats impériaux,troupes impériales,troupes de choc,soldats de choc,troupes d'assaut
Quel acteur joue Han Solo dans les premiers films ?|Harrison Ford*|Harrison Ford,Ford
Quelles petites boules de poils armées de lances vivent sur la lune d'Endor ?|Les Ewoks|Ewoks,Ewok
Quel méchant masqué de la trilogie commencée en 2015 est le fils de Han Solo ?|Kylo Ren|Kylo,Ren,Ben Solo,Ben
Quel maître Jedi est joué par Liam Neeson dans La Menace fantôme ?|Qui-Gon Jinn|Qui-Gon,Qui Gon Jin,Jinn`,
'Marvel': `
Que tire Spider-Man avec ses poignets pour se balancer entre les immeubles ?|De la toile|toile,toiles,sa toile,toile d'araignée,toiles d'araignée,fil,fils
Quel super-héros rapetisse et commande aux fourmis ?|Ant-Man|Antman,Homme-fourmi,Scott Lang,Hank Pym
Quel mercenaire en costume rouge parle aux spectateurs et guérit de tout ?|Deadpool|Dead pool,Wade Wilson
Dans Les Gardiens de la Galaxie, comment s'appelle le raton laveur ?|Rocket|Rocket Raccoon,Rocket Racoon
Quel patron du SHIELD porte un cache-œil ?|Nick Fury*|Fury,Nick Fury
Comment s'appelle l'assistant virtuel d'Iron Man dans les premiers films ?|JARVIS|Jarvis
Que vont manger les Avengers après la bataille de New York, à la toute fin du premier film ?|Un shawarma|shawarma,shawarmas,chawarma,chawarmas,shoarma,shwarma`,
'Le Seigneur des anneaux': `
Que devient Frodon dès qu'il passe l'Anneau au doigt ?|Invisible|invisible,il devient invisible,transparent
Quelles créatures hideuses composent les armées du Mordor ?|Les Orques|Orques,Orque,Orcs,Orc
Complète la réplique du magicien sur le pont de la Moria : « Vous ne … pas ! »|Passerez|passerez,vous ne passerez pas
Dans quel pays la trilogie a-t-elle été tournée ?|La Nouvelle-Zélande|Nouvelle-Zélande,New Zealand
Quel est le titre du troisième film, récompensé par onze Oscars ?|Le Retour du roi|Retour du roi,The Return of the King
Quelle elfe jouée par Liv Tyler renonce à l'immortalité par amour ?|Arwen|Arwen Undómiel
Comment s'appelle le royaume des cavaliers, gouverné par Théoden ?|Le Rohan|Rohan,Riddermark`,
'Disney et Pixar': `
Quel canard en costume de marin pique des colères noires ?|Donald|Donald Duck
Quel ami de Porcinet et Tigrou raffole du miel ?|Winnie l'ourson|Winnie,l'ourson Winnie,Winnie the Pooh,Winnie l'ours
Quel extraterrestre bleu est adopté par la petite Lilo ?|Stitch|Stich,expérience 626
Dans La Belle et la Bête, quel chasseur vaniteux veut épouser Belle ?|Gaston
Dans Monstres et Cie, quel gros monstre bleu fait équipe avec Bob Razowski ?|Sulli|Sully,Sulley,Jacques Sullivent,Sullivent,Sullivan,James Sullivan
Quel petit dragon rouge accompagne Mulan ?|Mushu|Mouchou
Comment s'appelle le caméléon de Raiponce ?|Pascal`,
'Doctor Who': `
De quel pays vient la série Doctor Who ?|Le Royaume-Uni|Royaume-Uni,Angleterre,Grande-Bretagne,UK
Quelle chaîne diffuse Doctor Who depuis ses débuts ?|La BBC|BBC,BBC One,BBC 1
Complète la phrase de ceux qui découvrent le TARDIS : « C'est plus … à l'intérieur »|Grand|grand,spacieux
Quelle jeune vendeuse blonde devient la première compagne du Docteur en 2005 ?|Rose Tyler|Rose,Tyler
Quel accessoire de cou le Onzième Docteur trouve-t-il « cool » ?|Le nœud papillon|nœud papillon,nœud pap,papillon,bow tie
Quels guerriers clonés ont une tête de pomme de terre ?|Les Sontariens|Sontariens,Sontarien,Sontarans,Sontaran
Quelle série dérivée a pour titre une anagramme de « Doctor Who » ?|Torchwood`,
'Game of Thrones': `
Mot à mot, que veut dire « Game of Thrones » en français ?|Le jeu des trônes|jeu des trônes,jeu de trônes,jeux de trônes,jeux des trônes,jeu du trône
Quel oiseau porte les messages d'un château à l'autre ?|Le corbeau|corbeau,corbeaux,corneille
Quelles créatures de glace aux yeux bleus menacent le royaume depuis le nord ?|Les Marcheurs blancs|Marcheurs blancs,Marcheur blanc,White Walkers,White Walker,les Autres
Quelle reine blonde a eu ses enfants avec son propre frère jumeau ?|Cersei Lannister|Cersei,Cercei
Quel chef dothraki épouse Daenerys au début de la série ?|Khal Drogo|Drogo,Kal Drogo
Comment s'appelle le continent que se disputent les grandes familles ?|Westeros|Ouestéros
Quel conseiller chauve, surnommé l'Araignée, dirige un réseau d'espions ?|Varys|Lord Varys,Varis`,
'Les films d\'horreur': `
Quelle créature hante les vieux manoirs, un drap blanc sur la tête ?|Un fantôme|fantôme,fantômes,spectre,spectres,revenant
Dans quel lieu plein de tombes les morts-vivants sortent-ils de terre ?|Le cimetière|cimetière,cimetières
Quel savant donne vie à un monstre cousu avec des morceaux de cadavres ?|Frankenstein|Victor Frankenstein,docteur Frankenstein
Complète la réplique du petit garçon de Sixième Sens : « Je vois des gens qui sont … »|Morts|morts,mort,décédés
Dans quel film de 2018 une famille doit-elle vivre en silence pour échapper aux monstres ?|Sans un bruit|A Quiet Place,Quiet Place
Quelle saga montre une maison hantée à travers des caméras de surveillance ?|Paranormal Activity|Paranormal
Dans quelle saga tous les crimes sont-ils permis une nuit par an ?|American Nightmare|The Purge,La Purge,Purge`,
'Mario': `
Quelle lettre est dessinée sur la casquette de Mario ?|M|la lettre M
Dans quels conduits verts Mario se glisse-t-il pour changer d'endroit ?|Les tuyaux|tuyaux,tuyau,tuyaux verts,tubes,tube,canalisations
Quel objet rend Mario invincible pendant quelques secondes ?|L'étoile|étoile,étoiles,super étoile,étoile d'invincibilité
Comment s'appellent les petits ennemis marron que Mario écrase dès le premier niveau ?|Les Goombas|Goombas,Goomba
Quel circuit multicolore de Mario Kart flotte dans l'espace ?|La Route Arc-en-ciel|Route Arc-en-ciel,Arc-en-ciel,Rainbow Road
Quel animal prête sa queue et ses oreilles à Mario pour voler dans Super Mario Bros. 3 ?|Le raton laveur|raton laveur,raton,tanuki
Quel comédien a prêté sa voix à Mario dans les jeux jusqu'en 2023 ?|Charles Martinet*|Martinet`,
'Zelda': `
Quelle entreprise japonaise crée les jeux Zelda ?|Nintendo
Que Link casse-t-il sans gêne chez les gens pour y trouver des objets ?|Des pots|pots,pot,jarres,jarre,vases,vase,poteries,cruches,cruche
Quels volatiles attaquent Link en bande s'il les frappe trop ?|Les poules|poules,poule,cocottes,cocotte,poulets,poulet,coqs
Quelle arme revient toute seule dans la main de Link ?|Le boomerang|boomerang
Quelle toile Link déplie-t-il pour planer depuis les hauteurs ?|La paravoile|paravoile,parapente,deltaplane,parachute
Quelles petites créatures cachées crient « Yahaha ! » quand Link les trouve ?|Les Korogus|Korogus,Korogu,Koroks,Korok
Quel peuple du désert est composé presque uniquement de femmes ?|Les Gerudos|Gerudos,Gerudo`,
'Pokémon': `
Quelle partie du corps de Pikachu a la forme d'un éclair ?|La queue|queue,sa queue
Que crache Salamèche quand il attaque ?|Du feu|feu,flammes,flamme,des flammes,flammèche,flammèches
Quel gros Pokémon bloque la route en dormant ?|Ronflex|Snorlax
Quel grand Pokémon ailé trône sur la jaquette de la version Rouge ?|Dracaufeu|Dracofeu,Charizard
Quel professeur offre leur premier Pokémon aux dresseurs du Bourg Palette ?|Le professeur Chen|Chen,Professeur Chen,Samuel Chen,Professeur Oak
Quel Pokémon canard a toujours mal à la tête ?|Psykokwak|Psykokwack,Psyduck
Quel petit Pokémon porte le crâne de sa mère sur la tête ?|Osselait|Osselet,Cubone`,
'Mangas et animés': `
De quel pays viennent les mangas ?|Le Japon|Japon,du Japon
Dans quel sens se lisent les pages d'un manga ?|De droite à gauche|droite à gauche,droite vers la gauche,de la droite vers la gauche,à l'envers
De quelle couleur deviennent les cheveux d'un Super Saiyan ?|Blonds|blond,blonds,jaune,jaunes,doré,dorés
Quel chat-robot bleu venu du futur sort des gadgets de sa poche ?|Doraemon|Doraémon
Dans One Piece, quel sabreur aux cheveux verts se bat avec trois sabres ?|Zoro|Roronoa Zoro,Zorro
Quel héros chauve bat presque tous ses ennemis d'un seul coup de poing ?|Saitama|One-Punch Man,One Punch Man
Dans quel film de 2016 deux adolescents échangent-ils leurs corps en dormant ?|Your Name|Kimi no na wa`,
'L\'espace': `
Quel engin décolle après un compte à rebours pour rejoindre l'espace ?|Une fusée|fusée,fusées,navette,navette spatiale
Que faut-il voir passer dans le ciel pour avoir le droit de faire un vœu ?|Une étoile filante|étoile filante,étoiles filantes,météore
Quelle force nous garde les pieds sur Terre ?|La gravité|gravité,pesanteur,gravitation,attraction terrestre,attraction
Quel objet de l'espace attire tout, même la lumière ?|Un trou noir|trou noir,trous noirs
Quel lanceur européen au prénom féminin décolle de Guyane depuis 1979 ?|Ariane|fusée Ariane,Ariane 5,Ariane 6
Quelle planète est surnommée « l'étoile du Berger » ?|Vénus
Quelle mission lunaire a rendu célèbre la phrase « Houston, nous avons un problème » ?|Apollo 13|13,mission Apollo 13`,
'La mythologie grecque': `
Combien d'yeux a un Cyclope ?|1|un,un seul,un œil,un seul œil,1 œil
Quelle arme à trois pointes brandit le dieu des océans ?|Un trident|trident,fourche
Quelles créatures attirent les marins vers les rochers avec leur chant ?|Les Sirènes|sirènes,sirène
Quelle créature est moitié homme, moitié cheval ?|Le centaure|centaure,centaures
Quel beau jeune homme tombe amoureux de son propre reflet ?|Narcisse
Qui est condamné à pousser éternellement un rocher en haut d'une montagne ?|Sisyphe|Sysiphe,Sisiphe,Sysyphe
Quelle princesse aide Thésée à sortir du Labyrinthe avec une pelote de fil ?|Ariane|Arianne,Ariadne`,
'La géographie': `
De quel pays Bruxelles est-elle la capitale ?|La Belgique|Belgique
Quel pays est célèbre pour ses tulipes, ses moulins et ses canaux ?|Les Pays-Bas|Pays-Bas,Hollande
Quelle grande île d'Afrique est le pays des lémuriens ?|Madagascar|île de Madagascar
Quelle est la capitale de l'Irlande ?|Dublin
Quel territoire français se trouve en Amérique du Sud ?|La Guyane|Guyane,Guyane française
Quel pays tout en longueur s'étire entre la cordillère des Andes et l'océan ?|Le Chili|Chili
Quelle est la capitale du Vietnam ?|Hanoï|Hanoi,Ha Noi`,
'Le corps humain': `
Combien d'orteils a-t-on en tout ?|10|dix,10 orteils
Quelle articulation permet de plier le bras ?|Le coude|coude,coudes
Comment appelle-t-on les dents pointues, très longues chez les vampires ?|Les canines|canines,canine,crocs,croc
Comment s'appelle la partie colorée de l'œil ?|L'iris|iris
Quel muscle provoque le hoquet en se contractant tout seul ?|Le diaphragme|diaphragme
Quelle glande du cou a la forme d'un papillon ?|La thyroïde|thyroïde,glande thyroïde
Comment s'appelle le petit bout de chair qui pend au fond de la gorge ?|La luette|luette,uvule`,
'La Seconde Guerre mondiale': `
Quelle lettre, faite avec deux doigts, est devenue le signe de la victoire ?|V|la lettre V,V de la victoire
Comment appelle-t-on les Français qui luttaient en secret contre l'occupant ?|Les résistants|résistants,résistant,la Résistance,Résistance,maquisards,maquisard
Quelle capitale européenne est libérée le 25 août 1944 ?|Paris
Comment appelle-t-on les pilotes japonais qui jettent leur avion sur les navires ennemis ?|Les kamikazes|kamikazes,kamikaze
Quel film de Spielberg est célèbre pour sa scène du débarquement à Omaha Beach ?|Il faut sauver le soldat Ryan|Sauver le soldat Ryan,soldat Ryan,Saving Private Ryan
Quel industriel allemand sauve plus de mille Juifs en les embauchant dans son usine ?|Oskar Schindler*|Schindler,Oscar Schindler
Quelle ville belge les Américains défendent-ils, encerclés, pendant la bataille des Ardennes ?|Bastogne`,
'Les animaux': `
Quel animal fait « cocorico » au lever du jour ?|Le coq|coq
Quel cousin du cheval est rayé de noir et de blanc ?|Le zèbre|zèbre,zèbres
Combien de bosses a un dromadaire ?|1|une,une seule,une bosse,1 bosse,une seule bosse,un
Quel animal construit des barrages avec ses dents ?|Le castor|castor,castors
Chez quel animal marin est-ce le papa qui porte les petits dans son ventre ?|L'hippocampe|hippocampe,hippocampes,cheval de mer,syngnathe
Quel oiseau pond ses œufs dans le nid des autres ?|Le coucou|coucou,coucous
Quel mammifère marin est surnommé la licorne des mers ?|Le narval|narval,narvals`,
'L\'histoire de France': `
Quel bon roi a mis sa culotte à l'envers dans la chanson ?|Dagobert|roi Dagobert,le bon roi Dagobert,Dagobert Ier
Quel chant de la Révolution est devenu l'hymne national ?|La Marseillaise|Marseillaise
Quel mois de 1968 est resté célèbre pour ses barricades et ses pavés ?|Mai|mai 68,mai 1968,mois de mai
Quelle bataille de 1916 fait rage pendant dix mois dans la Meuse ?|Verdun|bataille de Verdun
Quelle ministre a défendu la loi de 1975 sur l'avortement ?|Simone Veil*|Veil,Simone Weil
Quel révolutionnaire surnommé « l'Incorruptible » finit sur l'échafaud en 1794 ?|Maximilien de Robespierre*|Robespierre,Maximilien Robespierre
Quelle victoire de Napoléon, en décembre 1805, est surnommée la bataille des Trois Empereurs ?|Austerlitz|bataille d'Austerlitz`,
'Le football': `
Dans quel objet l'arbitre souffle-t-il pour arrêter le jeu ?|Un sifflet|sifflet
De quelle couleur est le carton d'avertissement ?|Jaune|carton jaune
Quelle sélection européenne est surnommée les Diables Rouges ?|La Belgique|Belgique,équipe de Belgique,les Belges
Quel buteur suédois dit en 2016 être venu à Paris « comme un roi » et repartir « comme une légende » ?|Zlatan Ibrahimovic|Zlatan,Ibrahimovic,Ibra
Qui marque un but resté célèbre comme « la main de Dieu » en 1986 ?|Diego Maradona*|Maradona,Diego
Quel gardien chauve des Bleus recevait un baiser sur le crâne avant les matchs de 1998 ?|Fabien Barthez*|Barthez
Quel pays gagne l'Euro 2004 à la surprise générale ?|La Grèce|Grèce`,
'Le fromage': `
Quel petit rongeur raffole du fromage dans les dessins animés ?|La souris|souris,rat
Quel fromage orange d'origine anglaise fond dans les burgers ?|Le cheddar|cheddar
Complète le célèbre slogan : « Du pain, du vin, du … »|Boursin|boursin
Quel fromage italien crémeux entre dans le tiramisu ?|Le mascarpone|mascarpone
Quelle purée filante de l'Aubrac mélange pommes de terre et tomme fraîche ?|L'aligot|aligot
Quel fromage d'Auvergne porte le nom d'un département ?|Le cantal|cantal
Quel fromage belge à l'odeur puissante porte le nom d'une ville proche de Liège ?|Le herve|herve,fromage de Herve`,
'La bouffe': `
Quelle viennoiserie en forme de lune trempe-t-on dans son café ?|Le croissant|croissant,croissants
Quelle fève est la base du chocolat ?|Le cacao|cacao,fève de cacao
Quel dessert italien au café a un nom qui veut dire « remonte-moi » ?|Le tiramisu|tiramisu
Quel plat marocain porte le nom de son récipient en terre cuite ?|Le tajine|tajine,tajines,tagine
Quelle soupe de poissons est la spécialité de Marseille ?|La bouillabaisse|bouillabaisse
Quelle soupe de nouilles est le plat national du Vietnam ?|Le pho|pho,soupe pho,soupe tonkinoise
Quelle viande de bœuf fumée et poivrée garnit les sandwichs des delis de New York ?|Le pastrami|pastrami`,
'Internet': `
Quelle connexion sans fil demande-t-on en arrivant chez des amis ?|Le Wi-Fi|Wi-Fi,wifi,code wifi
Quelle lettre est répétée trois fois au début d'une adresse web ?|W|la lettre W,double V,www,double U
Quels petits fichiers au nom de biscuits les sites demandent-ils d'accepter ?|Les cookies|cookies,cookie
Quel robot conversationnel d'OpenAI fait sensation fin 2022 ?|ChatGPT|Chat GPT,ChatGTP,GPT
Quel animal saute des cactus dans Chrome quand la connexion est coupée ?|Un dinosaure|dinosaure,dino,T-Rex,tyrannosaure
Quel navigateur de Microsoft, longtemps moqué pour sa lenteur, a été retiré en 2022 ?|Internet Explorer|Explorer,IE
Quel navigateur au logo d'oignon donne accès au dark web ?|Tor|Tor Browser,navigateur Tor`,
'Les années 2000': `
Dans quelle ville s'effondrent les tours jumelles le 11 septembre 2001 ?|New York|New York City,NYC,Manhattan
Quel jeu d'aventure de TF1, avec ses totems et ses conseils, débute en 2001 ?|Koh-Lanta|Kohlanta
Quelle coupe de jean laissait souvent dépasser le string ?|La taille basse|taille basse,jean taille basse
Quelle danse électro fait gesticuler les ados français vers 2007 ?|La tecktonik|tecktonik,tektonik,techtonik,tecktonique,tectonique
Quelle version de Windows affichait une colline verte sous un ciel bleu ?|XP|Windows XP
Quel groupe espagnol fait danser l'été 2002 avec Aserejé ?|Las Ketchup|Ketchup,Les Ketchup
Quel téléphone à clapet ultra-plat de Motorola fait fureur à partir de 2004 ?|Le RAZR|RAZR,Razr V3,V3,Motorola Razr`,
'Les marques': `
Quelle boisson promet de « donner des ailes » ?|Red Bull|Redbull
Quelle marque de voitures a pour logo un losange ?|Renault
Quelle marque de chips en tube a pour logo un moustachu ?|Pringles|Pringle
Quelle chaîne de cafés a une sirène verte pour logo ?|Starbucks|Starbucks Coffee
Quelle marque de luxe a pour logo deux C entrelacés ?|Chanel|Coco Chanel
Quelle marque japonaise fabrique à la fois des motos et des pianos ?|Yamaha
Quelle marque de voitures de luxe porte une femme ailée au bout du capot ?|Rolls-Royce|Rolls`,
'Les jeux de société': `
Quel jeu consiste à assembler des centaines de petites pièces pour former une image ?|Le puzzle|puzzle,puzzles
Dans quel jeu faut-il faire un six pour sortir son cavalier de l'écurie ?|Les petits chevaux|petits chevaux,jeu des petits chevaux,ludo
Dans quel jeu remplit-on un camembert avec des parts de couleur ?|Trivial Pursuit|Trivial,Trivial Poursuite
Dans quel jeu retire-t-on des bâtons de bois d'une tour sans la faire tomber ?|Jenga
Dans quel jeu fait-on deviner un mot sans prononcer les mots interdits ?|Taboo|Tabou
Quel jeu aux cartes illustrées et rêveuses demande un indice ni trop clair ni trop flou ?|Dixit
Dans quel jeu pose-t-on des wagons colorés pour relier des villes entre elles ?|Les Aventuriers du rail|Aventuriers du rail,Ticket to Ride`,
'Les tubes': `
Complète le tube de Johnny Hallyday : « Allumer le … »|Le feu|feu
Quel tube de 1996 se danse en posant les mains sur la tête puis sur les hanches ?|La Macarena|Macarena
Quelle chanteuse de la Barbade chante Umbrella et Diamonds ?|Rihanna|Riri
Quelle chanteuse belge chante Balance ton quoi ?|Angèle
Quel groupe français chante L'Aventurier et J'ai demandé à la lune ?|Indochine
Quel groupe californien chante Californication et Under the Bridge ?|Red Hot Chili Peppers|Red Hot,RHCP
Quel groupe irlandais chante Zombie en 1994 ?|The Cranberries|Cranberries`,
'Les fêtes': `
Quel arbre décore-t-on à Noël ?|Le sapin|sapin,sapin de Noël,épicéa
Que souffle-t-on sur un gâteau d'anniversaire ?|Les bougies|bougies,bougie
Que fait-on sauter dans la poêle à la Chandeleur ?|Des crêpes|crêpes,crêpe
Quelle fête de la bière rassemble des millions de buveurs à Munich ?|L'Oktoberfest|Oktoberfest
Quel jour de juin a lieu la Fête de la musique ?|Le 21 juin|21 juin,21,21/06,vingt et un juin,vingt et un
Quelle ville belge est célèbre pour son carnaval et ses Gilles ?|Binche
Dans quelle ville espagnole court-on devant les taureaux à la San Fermín ?|Pampelune|Pamplona`,
'L\'apéro': `
Que dit-on en levant son verre avec ses amis ?|Santé|à la tienne,à la vôtre,tchin,tchin tchin,à votre santé,à ta santé,cheers
Avec quel objet ouvre-t-on une bouteille de vin ?|Un tire-bouchon|tire-bouchon,tire-bouchons,limonadier
Quelle graine grillée et salée se grignote à l'apéro et se tartine en beurre ?|La cacahuète|cacahuète,cacahuètes,cacahouète,cacahouètes,arachide,arachides
Quelle boisson espagnole mélange vin rouge et morceaux de fruits ?|La sangria|sangria
Quel cocktail James Bond commande-t-il « au shaker, pas à la cuillère » ?|Le vodka martini|vodka martini,martini,dry martini
Quelle liqueur verte est fabriquée par des moines près de Grenoble ?|La Chartreuse|Chartreuse,Chartreuse verte
Quel cocktail italien mélange gin, vermouth rouge et Campari ?|Le Negroni|Negroni`,
'Le sexe': `
Quel légume violet est devenu l'émoji le plus coquin ?|L'aubergine|aubergine,aubergines
Quel fruit en émoji sert à désigner une paire de fesses ?|La pêche|pêche,pêches
À quel jeu de cartes perd-on ses vêtements au lieu de ses jetons ?|Le strip-poker|strip-poker,strip poker
Quelle position très classique porte le nom d'un religieux en voyage ?|Le missionnaire|missionnaire,position du missionnaire
Quelle série Netflix suit Otis, lycéen qui donne des conseils intimes à ses camarades ?|Sex Education
Quel philosophe grec a donné son nom aux amours sans relations physiques ?|Platon|Plato
Quel virus, visé par un vaccin au collège, peut causer un cancer du col de l'utérus ?|Le papillomavirus|papillomavirus,papillomavirus humain,HPV`,
'Gros mots et argot': `
En langage familier, qu'est-ce qu'un « mec » ?|Un homme|homme,garçon,gars,type
Que veut dire « kiffer » ?|Aimer|adorer,aimer bien,aimer beaucoup,apprécier,prendre du plaisir
En argot, que sont les « clopes » ?|Des cigarettes|cigarettes,cigarette
En verlan, que veut dire « ouf » ?|Fou|fous,dingue
En argot, que veut dire « pioncer » ?|Dormir|roupiller,faire dodo
À Bruxelles, qu'est-ce qu'un « dikkenek » ?|Un vantard|vantard,frimeur,gros cou,grande gueule,prétentieux,fanfaron,crâneur,grosse tête
En vieil argot, que sont les « arpions » ?|Les pieds|pieds,pied,orteils,doigts de pied`,
'Pipi-caca': `
Que déroule-t-on pour s'essuyer les fesses ?|Le papier toilette|papier toilette,papier hygiénique,papier,PQ,papier cul,papier WC
Sur quoi s'assoit un tout-petit pour apprendre à être propre ?|Le pot|pot,petit pot,pot de chambre
Quel mot médical désigne « la courante » ?|La diarrhée|diarrhée,diarée,diarhée
Quelle statue de Bruxelles fait pipi toute la journée ?|Manneken-Pis|Manneken Pis,Manneken
Quel meuble de salle de bains, très courant en Italie, sert à se laver les fesses ?|Le bidet|bidet
Quel légume de printemps donne une odeur bizarre au pipi ?|L'asperge|asperge,asperges
Quels petits vers font gratter les fesses des enfants la nuit ?|Les oxyures|oxyures,oxyure`,
'Vices et excès': `
Quel nom donne-t-on au mal de crâne du lendemain de cuite ?|La gueule de bois|gueule de bois
Que fait-on avec une pièce sur un ticket de jeu du bureau de tabac ?|On le gratte|gratter,on gratte,gratte,le gratter,grattage
Quelle loterie européenne se tire le mardi et le vendredi ?|L'EuroMillions|EuroMillions,Euromillion
Quel péché capital pousse à entasser son argent sans jamais le dépenser ?|L'avarice|avarice,avare,radinerie
Quelle drogue fabrique Walter White dans Breaking Bad ?|La méthamphétamine|méthamphétamine,meth,crystal meth,crystal,cristal
Quelle feuille les Andins mâchent-ils contre le mal d'altitude ?|La coca|coca,feuille de coca,feuilles de coca
Quel jeu de dés fait fureur dans les casinos américains ?|Le craps|craps`,
'Minecraft': `
Sur quoi tape-t-on à mains nues en début de partie pour avoir du bois ?|Un arbre|arbre,arbres,tronc,tronc d'arbre
Que pose-t-on au mur pour éclairer une grotte et éloigner les monstres ?|Une torche|torche,torches
Quel meuble permet de passer la nuit et de fixer son point de réapparition ?|Un lit|lit,lits
Quel animal sauvage apprivoise-t-on en lui donnant des os ?|Le loup|loup,loups,chien
Quel acteur crie « Chicken jockey ! » dans le film Minecraft de 2025 ?|Jack Black*|Jack Black
Quelles ailes permettent de planer au-dessus de la carte ?|Les élytres|élytres,élytre,elytra
Quel monstre aveugle des profondeurs repère les joueurs au bruit ?|Le Warden|Warden`,
'Les Simpson': `
Combien d'enfants compte la famille Simpson ?|3|3 enfants
Sur quel meuble la famille se jette-t-elle à la fin du générique ?|Le canapé|canapé,sofa,divan
Sur quoi Bart quitte-t-il l'école dans le générique ?|Un skateboard|skateboard,skate,planche à roulettes
Complète le juron préféré d'Homer en version française : « Ouh … ! »|Pinaise|punaise
Quel garçon à lunettes et aux cheveux bleus est le meilleur ami de Bart ?|Milhouse|Milouse,Milhouse Van Houten
Quel assistant est secrètement amoureux du patron de la centrale ?|Waylon Smithers*|Smithers
Quel dessin animé ultraviolent oppose un chat et une souris dans la série ?|Itchy et Scratchy|Itchy & Scratchy,Itchy and Scratchy,Itchy,Scratchy`,
'Les comédies françaises': `
Quelle saga suit Daniel, un as du volant, dans les rues de Marseille ?|Taxi
Quelle famille très modeste gagne au loto et s'installe à Monaco ?|Les Tuche|Tuche,famille Tuche
Dans quel film Dany Boon et Benoît Poelvoorde jouent-ils deux douaniers ennemis ?|Rien à déclarer
Quel duo joue les laveurs de carreaux dans La Tour Montparnasse infernale ?|Éric et Ramzy|Ramzy et Éric,Éric & Ramzy
Dans quel film de 1995 les Inconnus découvrent-ils qu'ils ont la même mère ?|Les Trois Frères|Trois Frères,3 frère
Dans quel film de 1997 un labrador se retrouve-t-il dans le corps d'un homme ?|Didier
Dans quel film Michel Serrault joue-t-il Zaza, vedette d'un cabaret de Saint-Tropez ?|La Cage aux folles|Cage aux folles`,
'Jeux vidéo cultes': `
Avec quoi dirige-t-on son personnage sur une console ?|Une manette|manette,manettes,joystick,joypad
À quel sport joue-t-on dans la série NBA 2K ?|Le basket|basket,basket-ball,basketball
Dans quel jeu mobile lance-t-on barbares et archers à l'assaut des villages voisins ?|Clash of Clans|Clash of Clan,CoC
Quel jeu de combat très sanglant est connu pour ses « Fatality » ?|Mortal Kombat|Mortal Combat
Dans quel jeu des tournesols et des pois défendent-ils un jardin contre les morts-vivants ?|Plants vs Zombies|Plants versus Zombies,Plante vs Zombie,Plantes contre zombies
Quel jeu de tir de 1997 met James Bond en scène sur Nintendo 64 ?|GoldenEye 007|GoldenEye,GoldenEye 64
Dans quelle série de jeux mène-t-on un peuple de l'Antiquité à la conquête spatiale ?|Civilization|Civ,Civilisation,Civilizations`,
'Batman': `
À quel moment de la journée Batman sort-il combattre le crime ?|La nuit|nuit,le soir,soir
Combien de superpouvoirs possède Batman ?|Aucun|zéro,0
Comment s'appelle le repaire souterrain de Batman ?|La Batcave|Batcave,Batgrotte
Quel autre super-héros Batman affronte-t-il dans un film de 2016 ?|Superman|Clark Kent
Quelle ennemie rousse de Batman commande aux plantes ?|Poison Ivy|Ivy,Pamela Isley
Quel réalisateur a signé le film Batman de 1989 ?|Tim Burton*|Burton
Quel acteur joue Batman face au Joker de Jack Nicholson ?|Michael Keaton*|Keaton`,
'L\'Égypte antique': `
Quelle forme ont les faces d'une pyramide ?|Un triangle|triangle,triangles,triangulaire
Quel grand reptile aux dents pointues guettait les Égyptiens au bord du fleuve ?|Le crocodile|crocodile,crocodiles
Quel insecte sacré servait d'amulette aux Égyptiens ?|Le scarabée|scarabée,scarabées,bousier
Sur quelle place de Paris se dresse un obélisque venu de Louxor ?|La place de la Concorde|Concorde,place de la Concorde
Quel dieu à tête de faucon est le fils d'Isis ?|Horus
Quel organe les embaumeurs laissaient-ils en place pour le jugement du mort ?|Le cœur|cœur
Quel dieu à tête d'ibis est le patron des scribes ?|Thot|Thoth`,
'Les dinosaures': `
Que mangeaient les dinosaures herbivores ?|Des plantes|plantes,plante,herbe,de l'herbe,végétaux,feuilles,verdure
Quelle partie du corps du T. rex est ridiculement courte ?|Les bras|bras,pattes avant,pattes de devant,membres avant
Comment s'appelle le dinosaure vert et peureux de Toy Story ?|Rex
Dans quelle matière dorée est piégé le moustique de Jurassic Park ?|L'ambre|ambre
Comment s'appelle le bébé long-cou du dessin animé Le Petit Dinosaure ?|Petit-Pied|Petit Pied,Petits Pieds
Quel désert de Mongolie regorge de squelettes de dinosaures ?|Le désert de Gobi|Gobi,désert de Gobi
Quel dinosaure à collerette crache du venin dans Jurassic Park ?|Le dilophosaure|dilophosaure,dilophosaurus`,
'Les inventions': `
Quel appareil garde les aliments au frais dans la cuisine ?|Le réfrigérateur|réfrigérateur,frigo,frigidaire
Quel petit bâton s'enflamme quand on le frotte sur sa boîte ?|L'allumette|allumette,allumettes,une allumette
Quel appareil de cuisine est né par hasard des travaux d'un ingénieur sur les radars ?|Le micro-ondes|micro-ondes,four à micro-ondes,micro-onde
Quel petit papier jaune est né d'une colle ratée, trop faible ?|Le Post-it|Post-it,post-its
Quelle fermeture a été inspirée par des plantes accrochées aux poils d'un chien ?|Le Velcro|Velcro,scratch,bande Velcro
Quel objet du bureau doit-on au Hongrois László Bíró, lassé des taches d'encre ?|Le stylo à bille|stylo à bille,stylo bille,stylo,bic,stylos à bille
Quel Américain a inventé le paratonnerre ?|Benjamin Franklin*|Franklin`,
'Les Jeux olympiques': `
Sur quoi montent les trois meilleurs pour recevoir leur médaille ?|Le podium|podium,podiums
Quel métal récompense le troisième ?|Le bronze|bronze
Dans quel sport balaie-t-on la glace devant une grosse pierre ?|Le curling|curling
Qui chante L'Hymne à l'amour sur la tour Eiffel à l'ouverture des Jeux olympiques ?|Céline Dion*|Céline
Dans quelle discipline s'aligne l'équipe jamaïcaine du film Rasta Rockett ?|Le bobsleigh|bobsleigh,bob,bobsled
Quelle ville de Savoie a accueilli les Jeux d'hiver de 1992 ?|Albertville
Quelle Belge a gagné trois fois l'heptathlon olympique, de 2016 à 2024 ?|Nafissatou Thiam*|Thiam,Nafi Thiam,Nafi`,
'Le code de la route': `
Comment appelle-t-on les bandes blanches où l'on traverse la rue à pied ?|Un passage piéton|passage piéton,passage piétons,passage clouté,passage pour piétons
Qu'actionne-t-on pour prévenir qu'on va tourner ?|Le clignotant|clignotant,clignotants,clignoteur,cligno
Dans quel appareil souffle-t-on lors d'un contrôle d'alcoolémie ?|Un éthylotest|éthylotest,alcootest,éthylomètre,ballon
Quel animal bondit sur le panneau qui annonce des animaux sauvages ?|Un cerf|cerf,biche,chevreuil
En France, tous les combien d'années refait-on le contrôle technique d'une voiture ?|2 ans|2,tous les 2 ans
Combien de secondes dure environ le temps de réaction d'un conducteur attentif ?|1|une,une seconde,1 seconde,un
À combien de km/h roule-t-on au maximum dans une zone de rencontre ?|20|20 km/h`,
'Les réseaux sociaux': `
Comment appelle-t-on une photo de soi prise à bout de bras ?|Un selfie|selfie,selfies,égoportrait
Quels petits visages jaunes glisse-t-on dans ses messages ?|Les émojis|émojis,émoji,smileys,smiley,émoticônes,émoticône
Combien d'heures une story reste-t-elle en ligne ?|24|24 heures,24 h,vingt-quatre,vingt-quatre heures
Comment appelle-t-on un internaute qui provoque les autres pour s'amuser ?|Un troll|troll,trolls,trolleur
Quel défi de l'été 2014 consiste à se verser un seau d'eau glacée sur la tête ?|L'Ice Bucket Challenge|Ice Bucket Challenge,Ice Bucket,Bucket Challenge
Quel sigle anglais désigne la peur de rater quelque chose ?|FOMO|fear of missing out
Quel réseau concurrent de X a pour logo un papillon bleu ?|Bluesky|Blue Sky`,
'Les records': `
Quel est l'animal le plus haut du monde ?|La girafe|girafe,girafes
Quel est le mois le plus court de l'année ?|Février|février,mois de février
Quel animal à carapace peut vivre plus de 150 ans ?|La tortue|tortue,tortues,tortue géante
Quel champion de la sieste est le mammifère le plus lent du monde ?|Le paresseux|paresseux,aï,unau
Quel album de 1982 est le plus vendu de tous les temps ?|Thriller
Quel serpent d'Amérique du Sud est le plus lourd du monde ?|L'anaconda|anaconda,anaconda vert
Quel Français joue contre John Isner le plus long match de tennis de l'histoire, en 2010 ?|Nicolas Mahut*|Mahut`,
'L\'école': `
Avec quoi le professeur écrit-il au tableau noir ?|Une craie|craie,craies
Dans quoi range-t-on ses stylos et ses crayons ?|Une trousse|trousse,plumier
Quelle punition oblige un élève à rester au collège après les cours ?|Une heure de colle|colle,heure de colle,heures de colle,retenue
Quel instrument sert à mesurer les angles en géométrie ?|Le rapporteur|rapporteur
Quel Grec a donné son nom à un théorème sur le triangle rectangle ?|Pythagore
Quelle célèbre université du Quartier latin remonte au XIIIe siècle ?|La Sorbonne|Sorbonne
Quel film tourné dans un collège parisien a reçu la Palme d'or en 2008 ?|Entre les murs`,
'Crimes et faits divers': `
Qui défend l'accusé au tribunal ?|L'avocat|avocat,avocate,son avocat
En France, quel numéro compose-t-on pour appeler police secours ?|17|112,dix-sept
Comment appelle-t-on l'argent réclamé pour libérer un otage ?|Une rançon|rançon,rançons
Quel dessin de suspect réalise-t-on à partir des témoignages ?|Un portrait-robot|portrait-robot,portrait robot
Quelle star américaine se fait voler ses bijoux à Paris en octobre 2016 ?|Kim Kardashian*|Kardashian,Kim K
Quel poison mortel, cher aux romans policiers, sent l'amande amère ?|Le cyanure|cyanure,cyanure de potassium,acide cyanhydrique
Quel jeune hors-la-loi du Far West est abattu par Pat Garrett en 1881 ?|Billy the Kid|Billy le Kid,Billy Kid,William Bonney`,
'Le corps dégueu': `
Quelle partie du corps peut sentir le fromage quand on enlève ses baskets ?|Les pieds|pieds,pied
Que forme le sang en séchant sur une plaie, et qu'il ne faut pas gratter ?|Une croûte|croûte,croûtes
Quelle zone du corps sent mauvais quand on oublie son déodorant ?|Les aisselles|aisselles,aisselle,dessous de bras,sous les bras
Quelle petite plaie blanche fait très mal dans la bouche ?|Un aphte|aphte,aphtes,afte
Quelles veines gonflées font souffrir quand on s'assoit aux toilettes ?|Les hémorroïdes|hémorroïdes,hémorroïde
Quelle petite boule douloureuse pousse au bord de la paupière ?|Un orgelet|orgelet,compère-loriot
Quelle grosse bosse rouge et douloureuse se forme à la racine d'un poil infecté ?|Un furoncle|furoncle,furoncles,clou`,
'La drague': `
Quel bijou offre-t-on en posant un genou à terre ?|Une bague|bague,bague de fiançailles,anneau,alliance
Quel signe complice envoie-t-on en fermant une seule paupière ?|Un clin d'œil|clin d'œil,clins d'œil,un clin
Quelle fleur effeuille-t-on en disant « il m'aime, un peu, beaucoup… » ?|La marguerite|marguerite,marguerites,pâquerette
Quel mot anglais désigne la personne pour qui on craque en secret ?|Un crush|crush
Dans quel quartier de Londres Hugh Grant tombe-t-il amoureux d'une star de cinéma ?|Notting Hill
Quelle appli de rencontre, lancée en 2014, laisse les femmes écrire en premier ?|Bumble
Complète la vieille expression qui veut dire draguer : « Conter … »|Fleurette|conter fleurette`
};
for (const t of BETS) if (SERIE3[t.n]) { const m = lire(SERIE3[t.n]), h = t.q3 || []; t.q3 = [...m, h[7] || null, h[8] || null, h[9] || null]; }
const NEUFS = [
{ n: 'Stranger Things', p: 0, l: [`
Sur quelle plateforme de streaming regarde-t-on la série ?|Netflix
Quel aliment du petit déjeuner Onze dévore-t-elle sans arrêt ?|Les gaufres|gaufre,Eggo,gaufres Eggo
Comment les enfants appellent-ils le monde parallèle, sombre et plein de monstres ?|Le Monde à l'envers|Upside Down,Monde inversé,l'envers
Quel ami de Mike disparaît dès le premier épisode ?|Will Byers*|Will,William Byers,William
Quel chef de la police bourru finit par adopter Onze ?|Jim Hopper*|Jim
Quelle actrice joue Onze ?|Millie Bobby Brown*|Millie Bobby,Millie
Quelle star de Terminator joue le docteur Kay dans la saison 5 ?|Linda Hamilton*
Quels frères jumeaux ont créé la série ?|Les frères Duffer|Duffer,Matt et Ross Duffer,Duffer Brothers
Quelle chanson de film Suzie exige-t-elle d'entendre par radio dans la saison 3 ?|L'Histoire sans fin|Never Ending Story,Neverending Story
Quel acteur anglais se cache sous le maquillage du monstre de la saison 4 ?|Jamie Campbell Bower*|Campbell Bower,Jamie Campbell`, `
Dans quelle décennie se déroule l'histoire ?|Les années 80|80,années 1980,1980,80s,eighties,années quatre-vingt,années quatre-vingts,quatre-vingt,quatre-vingts
Quel moyen de transport les enfants utilisent-ils pour sillonner la ville ?|Le vélo|vélos,bicyclette,bicyclettes,BMX
À quel jeu de rôle jouent Mike et ses amis au sous-sol ?|Donjons et Dragons|Donjons & Dragons,Dungeons and Dragons,Dungeons & Dragons,D&D,DnD,D et D
Quel ami de Mike, bouclé sous sa casquette, est joué par Gaten Matarazzo ?|Dustin|Dustin Henderson
Quelle arme hérissée de clous Steve manie-t-il contre les monstres ?|Une batte de baseball|batte,batte cloutée,batte à clous
Quelle star de Beetlejuice joue Joyce, prête à tout pour retrouver son fils ?|Winona Ryder*
Quel méchant met ses victimes en transe avant de leur briser les os ?|Vecna|Henry Creel,Henry,001,numéro 1,numéro 001,numéro un
Comment s'appelle le centre commercial flambant neuf de la saison 3 ?|Starcourt|Starcourt Mall
Quel numéro est tatoué sur le bras de Kali, la « sœur » de Onze ?|008|8,numéro 8,numéro 008,Eight,08
Comment s'appelle le groupe de metal d'Eddie Munson ?|Corroded Coffin`, `
Quel club Eddie Munson dirige-t-il au lycée ?|Le Hellfire Club|Hellfire,Club Hellfire
Chez quel glacier Steve et Robin servent-ils en costume de marin ?|Scoops Ahoy|Scoop Ahoy
Sous quel titre, tiré d'une ville de Long Island, la série a-t-elle d'abord été vendue ?|Montauk|The Montauk Project`] },
{ n: 'Breaking Bad', p: 0, l: [`
Quelle maladie pousse Walter White à se lancer dans le trafic de drogue ?|Le cancer
Dans quel pays voisin se trouve le cartel qui menace Walter ?|Le Mexique
Que lance Walter de rage sur le toit de sa maison ?|Une pizza|pizzas
De quelle couleur est la drogue ultra-pure de Walter ?|Bleue|bleu
Dans quel véhicule Walter et Jesse cuisinent-ils leur première fournée ?|Un camping-car|RV,van,Winnebago
Quel acteur joue Jesse, l'associé de Walter ?|Aaron Paul*|Aron Paul,Aaron
Quel commerce les White rachètent-ils pour blanchir leur argent ?|Une station de lavage|lavage auto,lavage automobile,lavage de voitures,car wash,laverie auto,laverie automobile,laverie de voitures,centre de lavage,laverie
Quel poison mortel Walter extrait-il de graines ?|La ricine|ricin
Qui a créé la série ?|Vince Gilligan*
Quelle société cofondée par Walter vaut des milliards sans lui ?|Gray Matter|Grey Matter,Gray Matter Technologies`, `
Quel accessoire noir Walter pose-t-il sur son crâne rasé pour jouer les caïds ?|Un chapeau|pork pie,borsalino
De quelle couleur est la combinaison que Walter enfile pour cuisiner ?|Jaune
Quelle insulte anglaise Jesse place-t-il à la fin de ses phrases ?|Bitch|bitches
Comment s'appelle la femme de Walter ?|Skyler|Skyler White,Skylar
Quel patron de fast-food très poli est en réalité un baron de la drogue ?|Gus Fring*|Gustavo Fring,Gus,Gustavo
Pour quelle agence antidrogue travaille Hank, le beau-frère de Walter ?|La DEA|Drug Enforcement Administration,les stups,brigade des stups
À quel élément chimique correspond le « Br » vert du générique ?|Le brome|bromine
Comment s'appelle le vieux Salamanca qui ne communique qu'avec une sonnette ?|Hector|Hector Salamanca,Tio,Tio Salamanca,Tio Hector,Don Hector
Le recueil de quel poète, trouvé aux toilettes, permet à Hank de démasquer Walter ?|Walt Whitman*
Quel chimiste fou de café seconde Walter dans le superlabo ?|Gale Boetticher*|Gale`, `
Quel jouet rose à moitié brûlé finit dans la piscine des White ?|Un ours en peluche|ours,peluche,nounours,teddy bear,ourson
Quelle Pontiac au look improbable Walter conduit-il au début ?|L'Aztek|Pontiac Aztek,Aztec
Quel poème de Shelley donne son titre à l'un des derniers épisodes ?|Ozymandias`] },
{ n: 'Friends', p: 0, l: [`
Dans quelle ville vit la bande ?|New York|NYC,Manhattan
De quel instrument Phoebe joue-t-elle au café ?|La guitare
Quelle amie maniaque du ménage est la sœur de Ross ?|Monica|Monica Geller
De quel animal malodorant parle la chanson la plus connue de Phoebe ?|Un chat|chats,chatte,matou,cat,tu pues le chat
De quelle science Ross est-il spécialiste ?|La paléontologie|paléontologue,dinosaures
Comment s'appelle le petit singe de Ross ?|Marcel
Quelle ex de Chandler a une voix nasillarde et un rire insupportable ?|Janice|Janis
Quel groupe chante le générique, I'll Be There for You ?|The Rembrandts|Rembrandt
Dans quelle ville de l'Oklahoma Chandler est-il muté ?|Tulsa
Quel prénom Joey a-t-il donné à son fauteuil adoré ?|Rosita`, `
Combien d'amis compte la bande ?|6|6 amis
Quel ami comédien refuse de partager sa nourriture ?|Joey|Joey Tribbiani,Tribbiani
Quel métier Monica exerce-t-elle ?|Cuisinière|cuisinier,cheffe,chef,cheffe cuisinière,chef cuisinier,cuistot
Dans quelle ville Ross et Rachel se marient-ils ivres morts ?|Las Vegas|Vegas
Comment s'appelle la fille de Ross et Rachel ?|Emma|Emma Geller,Emma Geller-Green
Quelle star de Fight Club joue l'invité de Thanksgiving qui déteste Rachel ?|Brad Pitt*
Quel serveur aux cheveux décolorés est secrètement amoureux de Rachel ?|Gunther|Gunter
Quel docteur Joey joue-t-il dans un feuilleton télé ?|Drake Ramoray*|docteur Ramoray,Dr Ramoray,docteur Drake Ramoray,Dr Drake Ramoray
Quel est le deuxième prénom de Chandler ?|Muriel|Murielle
Qui a créé la série avec Marta Kauffman ?|David Crane*`, `
En quel animal Ross se déguise-t-il pour raconter Hanoukka à son fils ?|En tatou|tatou,armadillo
Quel acteur moustachu joue Richard, l'ophtalmo qui séduit Monica ?|Tom Selleck*
Sous quel faux nom Phoebe se présente-t-elle quand elle ment ?|Regina Phalange*|Regina,Regina Falange`] },
{ n: 'Kaamelott', p: 0, l: [`
Quelle coupe sacrée les chevaliers cherchent-ils désespérément ?|Le Graal|Saint Graal
Quel enchanteur du château rate presque tous ses sorts ?|Merlin
Complète la devise du chevalier gourmand : « Le gras, c'est… »|La vie|vie,c'est la vie
Comment s'appelle la reine, l'épouse d'Arthur ?|Guenièvre
Quel chevalier de Gaunes a peur de tout, même des petits animaux ?|Bohort|Bohort de Gaunes
Quel chanteur anglais joue un chef saxon dans le film de 2021 ?|Sting
Quel jeu de dés aux règles absurdes porte un nom d'oiseau très malpoli ?|Le cul de chouette
Quel acteur joue Perceval ?|Franck Pitiot*|Frank Pitiot
Quel humoriste joue le roi Loth d'Orcanie ?|François Rollin*
Quel court métrage d'Alexandre Astier a donné naissance à la série ?|Dies Irae`, `
Autour de quel meuble les chevaliers d'Arthur se réunissent-ils ?|La Table ronde|table
Quelle chaîne a diffusé la série à partir de 2005 ?|M6
Quel chevalier ne pense qu'à manger ?|Karadoc|Caradoc,Karadoc de Vannes
Comment s'appelle le beau-père d'Arthur, toujours prêt à faire la guerre ?|Léodagan|Léodagan de Carmélide
Quelle actrice, future star de HPI, joue la Dame du Lac ?|Audrey Fleurot*
En combien de « livres » la série est-elle découpée ?|6|6 livres,6 saisons
Qui demande sans arrêt « Elle est où, la poulette ? » ?|Kadoc
Quel programme court à succès la série a-t-elle remplacé en 2005 ?|Caméra Café
Quelle femme de chevalier Arthur finit-il par prendre pour reine ?|Mevanwi|Mevanwy,Dame Mevanwi,Mevanoui
Quelle Romaine Arthur a-t-il épousée en secret dans sa jeunesse ?|Aconia|Aconia Minor`, `
Quel humoriste joue le répurgateur, chasseur d'hérétiques ?|Élie Semoun*
Quel acteur joue le jurisconsulte, incollable sur les lois ?|Christian Clavier*
Sous quel nom latin Arthur est-il connu pendant sa jeunesse à Rome ?|Arturus`] },
{ n: 'Astérix et Obélix', p: 0, l: [`
Quel animal rôti Obélix dévore-t-il par dizaines ?|Le sanglier|sangliers
Quelle énorme pierre Obélix porte-t-il sur son dos ?|Un menhir|menhirs
Quel druide prépare la potion magique ?|Panoramix
Quel barde finit ligoté pendant le banquet ?|Assurancetourix
De quelle jolie blonde Obélix est-il amoureux ?|Falbala
Qui dessinait les albums à l'origine ?|Albert Uderzo*
Quel camp romain fait penser à un gâteau arrosé de rhum ?|Babaorum|Baba au rhum
Quel laissez-passer faut-il obtenir dans « la maison qui rend fou » ?|A 38|laissez-passer A 38,formulaire A 38
Quel cousin breton d'Astérix boit de l'eau chaude à cinq heures ?|Jolitorax
Quel Romain d'Obélix et Compagnie a les traits de Jacques Chirac ?|Caius Saugrenus*`, `
Complète la phrase fétiche d'Obélix : « Ils sont fous, ces… »|Romains
Qu'est-ce que les Gaulois ont peur de recevoir sur la tête ?|Le ciel
Quelle partie du Sphinx Obélix casse-t-il en l'escaladant ?|Le nez
Quel acteur joue Astérix dans les films de 1999 et de 2002 ?|Christian Clavier*
Comment s'appelle le chef du village ?|Abraracourcix
Quel scénariste a inventé Astérix avec son ami dessinateur ?|René Goscinny*
Quel poissonnier du village vend du poisson pas très frais ?|Ordralfabétix|Ordralphabétix
Quel Romain sème la discorde dans l'album La Zizanie ?|Tullius Détritus*
Dans quel journal Astérix est-il né en 1959 ?|Pilote
Quel architecte dessine les immeubles du Domaine des dieux ?|Anglaigus|Angle aigu`, `
Quel dessinateur a repris la série en 2013 ?|Didier Conrad*
Dans quel album Idéfix fait-il sa toute première apparition ?|Le Tour de Gaule|Le Tour de Gaule d'Astérix,Astérix et le Tour de Gaule
Quel espion de L'Odyssée d'Astérix a les traits de Sean Connery ?|Zérozérosix|006,zéro zéro six`] },
{ n: 'James Bond', p: 0, l: [`
Pour quel pays l'agent 007 travaille-t-il ?|Le Royaume-Uni|Angleterre,Grande-Bretagne,UK,United Kingdom,England
Quelle tenue de soirée Bond porte-t-il pour aller au casino ?|Un smoking|costume,costard,costume noir,tuxedo
Quel sigle désigne le service secret de Bond ?|Le MI6|SIS
Quelle chanteuse a reçu un Oscar pour Skyfall ?|Adele
Quel acteur anglais joue Bond de 1973 à 1985 ?|Roger Moore*
Quel écrivain a inventé James Bond ?|Ian Fleming*
Quelle actrice française joue Vesper Lynd ?|Eva Green*
Quelle famille de producteurs de la saga porte un nom de légume ?|Les Broccoli
Quel homme de main de Goldfinger tue avec son chapeau ?|Oddjob
Quel compositeur a signé la musique de onze films de la saga ?|John Barry*`, `
Qu'ont le droit de faire les agents « double zéro » ?|Tuer|permis de tuer,assassiner,tuer des gens,licence to kill
Quelle lettre sert de nom au roi des gadgets ?|Q
Quel acteur écossais est le premier Bond du cinéma ?|Sean Connery*
Quel acteur irlandais joue Bond dans GoldenEye ?|Pierce Brosnan*
Comment s'appelle la secrétaire de M, qui en pince pour Bond ?|Miss Moneypenny|Moneypenny,Eve Moneypenny
Quelle actrice française affronte Bond dans Le monde ne suffit pas ?|Sophie Marceau*
Quel tueur géant a des dents en acier ?|Requin|Jaws
Quel acteur n'a joué Bond que dans un seul film, en 1969 ?|George Lazenby*
Quelle chanteuse a interprété trois chansons de la saga, dont Goldfinger ?|Shirley Bassey*
Quelle actrice joue Tracy, que Bond épouse dans Au service secret de Sa Majesté ?|Diana Rigg*`, `
Quel pistolet est l'arme fétiche de Bond ?|Le Walther PPK|PPK,Walther,Walter PPK
Quel acteur français joue Drax, le méchant de Moonraker ?|Michael Lonsdale*|Michel Lonsdale
Quel acteur gallois a joué le roi des gadgets dans dix-sept films ?|Desmond Llewelyn*`] },
{ n: 'Jurassic Park', p: 0, l: [`
Sur quoi le parc est-il construit, au beau milieu de l'océan ?|Une île
Quelle molécule faut-il récupérer pour cloner un dinosaure ?|L'ADN|DNA
Où l'avocat se cache-t-il avant de se faire croquer ?|Aux toilettes|toilettes,toilette,WC,cabinets,chiottes,aux WC,dans les WC
Quel animal sert d'appât pour attirer le grand carnivore du parc ?|Une chèvre|chèvres,biquette,chevreau,bouc
Quel acteur dresse des raptors dans Jurassic World ?|Chris Pratt*
Quel est le titre français du deuxième film, sorti en 1997 ?|Le Monde perdu|The Lost World
Comment s'appelle le milliardaire qui a créé le parc ?|John Hammond*
Quel écrivain est l'auteur du roman d'origine ?|Michael Crichton*
Comment s'appelle l'entreprise qui clone les dinosaures ?|InGen|International Genetics
Qui a construit les dinosaures animatroniques du premier film ?|Stan Winston*`, `
Quel dinosaure géant fait trembler l'eau dans un verre à chaque pas ?|Le T. rex|tyrannosaure,tyrannosaurus,tyrannosaure rex
Que ne faut-il pas faire pour rester invisible aux yeux du grand carnivore ?|Bouger|remuer,se déplacer,faire un mouvement
Dans quelle pièce les deux enfants se cachent-ils des raptors ?|La cuisine|cuisines
Quelle star mène l'expédition de Jurassic World : Renaissance, en 2025 ?|Scarlett Johansson*
Comment s'appelle la raptor préférée d'Owen dans Jurassic World ?|Blue
Quel acteur joue le mathématicien Ian Malcolm ?|Jeff Goldblum*
Au large de quel pays d'Amérique centrale se trouve le parc ?|Le Costa Rica
Les gènes de quel animal servent à compléter ceux des dinosaures ?|La grenouille|amphibien,batracien
Quel informaticien vole les embryons ?|Dennis Nedry*
Quel est le nom espagnol du « site B », décor du deuxième film ?|Isla Sorna*`, `
Quel dinosaure hybride créé en labo s'échappe dans le premier Jurassic World ?|L'Indominus rex|Indominus
Quel réalisateur oscarisé pour Gandhi joue le fondateur du parc ?|Richard Attenborough*
Comment s'appelle le garde-chasse piégé par les raptors ?|Robert Muldoon*`] },
{ n: 'Retour vers le futur', p: 0, l: [`
Quel surnom porte le savant Emmett Brown ?|Doc|Docteur,Doc Brown
Sur quelle planche volante Marty file-t-il dans le futur ?|L'hoverboard|overboard,overbord,skate volant,skateboard volant
Quel phénomène météo frappe l'horloge et renvoie Marty en 1985 ?|La foudre|éclair,orage
Quelle brute persécute George McFly depuis le lycée ?|Biff Tannen*|Biff
Quel acteur joue le savant aux cheveux blancs ?|Christopher Lloyd*
Comment s'appelle le chien, premier voyageur temporel de l'histoire ?|Einstein
Quel nom Lorraine donne-t-elle à Marty après avoir lu l'étiquette de son slip ?|Pierre Cardin|Calvin Klein,Calvin,Pierre,Cardin
Quel rockeur chante The Power of Love ?|Huey Lewis*|Huey Lewis and the News
Quel acteur a tourné plusieurs semaines en Marty avant d'être remplacé ?|Eric Stoltz*
Quel scénariste a imaginé l'histoire avec le réalisateur ?|Bob Gale*`, `
Combien de films compte la saga ?|3|3 films
Complète le juron préféré du savant : « Nom de… »|Zeus
Quel acteur joue Marty McFly ?|Michael J. Fox*|Michael Fox
Quel carburant radioactif alimente la machine à voyager dans le temps en 1985 ?|Le plutonium
Quelle chanson de Chuck Berry Marty joue-t-il au bal du lycée ?|Johnny B. Goode|Johnny Be Good
Qui a réalisé toute la saga ?|Robert Zemeckis*
Quel nom de star du western Marty se donne-t-il au Far West ?|Clint Eastwood*
De quelle institutrice le savant tombe-t-il amoureux au Far West ?|Clara Clayton*|Clara
À quelle heure l'horloge de Hill Valley s'est-elle arrêtée pour toujours ?|22 h 04|22:04,10 h 04,10:04,22 heures 04,10 heures 04,22 h 4
Comment s'appelle le centre commercial avant que Marty n'écrase un pin ?|Twin Pines Mall|Twin Pines,Les Deux Pins,centre commercial des Deux Pins`, `
Quel groupe de rock barbu anime la fête du village au Far West ?|ZZ Top
Quel bassiste des Red Hot Chili Peppers joue Needles, le collègue de Marty ?|Flea
Comment s'appelait le chien d'Emmett Brown trente ans avant sa machine ?|Copernic|Copernicus`] },
{ n: 'Pirates des Caraïbes', p: 0, l: [`
Quel alcool Jack Sparrow réclame-t-il à longueur de film ?|Le rhum|rum
En quoi les pirates maudits se changent-ils au clair de lune ?|En squelettes|squelettes,squelette,morts-vivants,mort-vivant,zombies,zombie
Quel acteur joue Will Turner, le forgeron ?|Orlando Bloom*
Quel monstre marin géant broie les navires entre ses tentacules ?|Le Kraken|Craken
Que renferme le coffre maudit du deuxième film ?|Un cœur|coeur,cœur de Davy Jones,cœur humain
Quel membre des Rolling Stones joue le père de Jack ?|Keith Richards*
Dans quelle ville des Caraïbes Elizabeth vit-elle au début du premier film ?|Port Royal
Comment s'appelle le fidèle second de Jack, aux gros favoris gris ?|Joshamee Gibbs*|Maître Gibbs,Monsieur Gibbs
Quel acteur suédois joue le père de Will Turner ?|Stellan Skarsgård*
Combien de pièces d'or compte le trésor maudit des Aztèques ?|882|882 pièces,882 pièces d'or`, `
Que voit-on, en blanc, sur le drapeau noir des pirates ?|Une tête de mort|crâne,squelette,crâne et des os,tête de mort et des os,Jolly Roger,crâne avec des os
Quel titre Jack exige-t-il d'entendre devant son nom ?|Capitaine|Captain
Quel instrument de Jack indique ce qu'il désire le plus au monde ?|Sa boussole|boussole,compas,son compas
Quel damné des mers a une barbe faite de tentacules ?|Davy Jones*
Quelle actrice joue Elizabeth Swann ?|Keira Knightley*|Kiera Knightley
Sur quels animaux Jack prétend-il avoir quitté une île déserte ?|Des tortues|tortues de mer,tortues marines
Quel acteur australien joue Barbossa ?|Geoffrey Rush*
Quelle déesse de la mer se cache sous les traits de Tia Dalma ?|Calypso
Quel réalisateur a signé les trois premiers films ?|Gore Verbinski*
Quel compositeur, et non Hans Zimmer, est crédité pour la musique du premier film ?|Klaus Badelt*`, `
Quel acteur anglais se cache derrière la barbe de tentacules ?|Bill Nighy*
Combien de seigneurs pirates se réunissent dans Jusqu'au bout du monde ?|9|9 seigneurs
Sur quelle île est caché l'or maudit du premier film ?|Isla de Muerta|Isla de la Muerta,Isla Muerta,île de la Mort,Isla de los Muertos`] },
{ n: 'Dragon Ball', p: 0, l: [`
Que peut-on demander au dragon quand on a réuni toutes les boules ?|Un vœu|vœux,voeu,voeux,souhait,souhaits,exaucer un vœu
Sur quoi Goku se déplace-t-il quand il est enfant ?|Un nuage|nuage magique,nuage supersonique,Kinto'un,Kinton,Kintoun
Comment s'appelle le meilleur ami chauve de Goku ?|Krilin|Krillin,Kuririn,Kulilin
Comment s'appelle le premier fils de Goku ?|Gohan|Son Gohan,Sangohan
Quel tyran de l'espace a détruit la planète Vegeta ?|Freezer|Freeza,Frieza,Frizer
Quelle attaque réunit l'énergie de tous les êtres vivants ?|Le Genki Dama|Super Genki Dama,Spirit Bomb,boule d'énergie
Quel commando prend des poses ridicules avant de se battre ?|Le commando Ginyu|Ginyu,Ginyu Force,force Ginyu,forces spéciales Ginyu
Dans quelle salle peut-on s'entraîner un an en une seule journée ?|Salle de l'Esprit et du Temps|salle du temps,salle de l'esprit,l'Esprit et du Temps,salle du temps et de l'esprit
Quel manga à succès Akira Toriyama a-t-il dessiné juste avant Dragon Ball ?|Dr Slump|Docteur Slump,Slump
De quel grand roman chinois l'histoire s'inspire-t-elle au départ ?|La Pérégrination vers l'Ouest|Voyage en Occident,Voyage vers l'Ouest,Le Roi singe,Sun Wukong,Journey to the West,Voyage vers l'Occident`, `
De quelle couleur est la tenue de combat de Goku ?|Orange
Quel vieux maître pervers porte des lunettes de soleil ?|Tortue Géniale|Kamé Sennin,Maître Roshi,Muten Roshi,Muten Rôshi,Tortue,Roshi
Quelle scientifique aux cheveux bleus a inventé le radar à boules ?|Bulma
Comment s'appelle le dragon géant invoqué sur Terre grâce aux boules ?|Shenron|Shenlong
Quel monstre rose transforme les gens en friandises ?|Boo|Buu,Bou,Majin Boo,Majin Buu,Boubou,Bubu
Quel est le vrai nom saiyan de Goku ?|Kakarot|Kakarotto,Cachalot,Carot,Carotte
Quel serviteur au turban entretient le palais du Tout-Puissant ?|Mister Popo|Popo,Mr Popo,Monsieur Popo,M. Popo
Quel dieu de la Destruction ressemble à un chat violet ?|Beerus|Bills,Birus
Comment s'appelle le père de Goku ?|Bardock|Badack,Baddack
Quel comédien double Goku adulte en français dans Dragon Ball Super ?|Patrick Borg*`, `
Quel savant fou a créé les cyborgs C-17 et C-18 ?|Le docteur Gero|Gero,Dr Gero,C-20,Guero,docteur Guero
Quel tueur à gages voyage sur un pilier qu'il lance lui-même ?|Tao Pai Pai|Tao Bai Bai,Tao Paï Paï,Taopaipai,Tao
Quel maître a inventé le Mafuba pour enfermer Piccolo Daimaô ?|Mutaito|Maître Mutaito`] },
{ n: 'One Piece', p: 0, l: [`
Qu'est-ce que le « One Piece » que recherchent tous les pirates ?|Un trésor|trésors,trésor caché,trésor légendaire,trésor de Gol D. Roger,trésor du roi des pirates,butin
Quel cuisinier de l'équipage se bat uniquement avec les pieds ?|Sanji|Vinsmoke Sanji,Sanji Vinsmoke
Que ne peut plus faire celui qui a mangé un fruit du démon ?|Nager|nager dans la mer,la nage
Quel pirate roux a confié son précieux chapeau à Luffy ?|Shanks|Shanks le Roux
Comment s'appelle le squelette musicien de l'équipage ?|Brook|Brooke
Comment s'appelle le premier bateau de l'équipage ?|Le Vogue Merry|Going Merry,Merry
Quelle impératrice pirate est folle amoureuse de Luffy ?|Boa Hancock*|Boa
Dans quelle ville le roi des pirates a-t-il été exécuté ?|Loguetown
Quelle baleine attend ses amis pirates à l'entrée de Grand Line ?|Laboon
Comment s'appelle le sabre blanc qui appartenait à Kuina ?|Wado Ichimonji|Wado,Ichimonji`, `
En quelle matière est le corps de Luffy ?|En caoutchouc|caoutchouc,gomme,élastique,en gomme,latex
Comment s'appelle la navigatrice rousse de l'équipage ?|Nami
Quel animal est Chopper, le médecin de bord ?|Un renne|renne au nez bleu
Quel frère de Luffy meurt dans ses bras à Marineford ?|Ace|Portgas D. Ace,Ace aux poings ardents
Quelle archéologue fait apparaître des bras un peu partout ?|Nico Robin*|Nico
Comment s'appelait le roi des pirates, exécuté avant le début de l'histoire ?|Gol D. Roger*|Gold Roger,Gol Roger
Quel homme-poisson, ancien grand corsaire, rejoint l'équipage ?|Jinbe|Jimbei,Jinbei,Jimbe
Quel est le nom de famille du cuisinier, issu d'une lignée royale ?|Vinsmoke
Comment s'appelle la toute dernière île de Grand Line ?|Laugh Tale|Raftel,Rough Tell
Comment s'appelait le navire du roi des pirates ?|L'Oro Jackson|Oro`, `
Sur quel restaurant flottant règne le chef Zeff ?|Le Baratie|Baratié
Sur quel archipel Kuma disperse-t-il tout l'équipage ?|Sabaody|Shabondy,Shabaody,archipel Sabaody,archipel des Sabaody,archipel Shabondy
Comment s'appelle l'épée noire de Mihawk ?|Yoru`] },
{ n: 'Naruto', p: 0, l: [`
Quel plat Naruto avale-t-il bol après bol chez Ichiraku ?|Les ramens|ramen,nouilles,soupe de nouilles
Quel rival ténébreux de Naruto rêve de venger son clan ?|Sasuke|Sasuke Uchiha,Uchiha Sasuke
Dans quel village Naruto grandit-il ?|Konoha|Konohagakure,village de la Feuille,village caché de la Feuille,village caché de Konoha,village des feuilles,Konoha no Sato
Comment s'appelle le fils de Naruto ?|Boruto|Boruto Uzumaki,Bolt
Quel ninja maîtrise le sable et porte une grosse gourde sur le dos ?|Gaara|Gaara du désert
Qui a massacré presque tout le clan Uchiha en une nuit ?|Itachi|Itachi Uchiha,Uchiha Itachi
Quelle femme devient la Cinquième Hokage ?|Tsunade|Tsunade Senju,Dame Tsunade
Comment s'appelait la mère de Naruto ?|Kushina|Kushina Uzumaki,Uzumaki Kushina
Comment s'appelle l'épée vivante de Kisame ?|Samehada|Peau de requin
Quelle femme fut la toute première hôte du démon renard ?|Mito Uzumaki|Mito,Uzumaki Mito,Mito Senju`, `
Quel accessoire de ninja Naruto porte-t-il fièrement sur le front ?|Un bandeau|bandeau frontal,bandeau ninja,bandana,protège-front
Quelle ninja aux cheveux roses fait équipe avec Naruto ?|Sakura|Sakura Haruno,Haruno Sakura
Combien de queues a le démon renard enfermé dans Naruto ?|9|9 queues
Quel ninja masqué entraîne l'équipe 7 ?|Kakashi|Kakashi Hatake,Hatake Kakashi
Quelle ninja timide Naruto finit-il par épouser ?|Hinata|Hinata Hyuga,Hyuga Hinata
Quelle organisation criminelle porte des manteaux à nuages rouges ?|L'Akatsuki
Quel ermite a écrit les romans coquins que dévore le prof de l'équipe 7 ?|Jiraya|Jiraiya
Qui se cache sous le masque de Tobi ?|Obito|Obito Uchiha,Uchiha Obito
Qui fut le tout premier Hokage ?|Hashirama|Hashirama Senju,Senju Hashirama
Quel groupe japonais chante le générique Blue Bird ?|Ikimono-gakari`, `
Quel est le vrai prénom de Pain ?|Nagato|Nagato Uzumaki
Comment s'appelle le démon à une queue ?|Shukaku|Ichibi
Quelle comédienne japonaise prête sa voix à Naruto ?|Junko Takeuchi*`] },
{ n: 'GTA', p: 0, l: [`
Quel symbole s'affiche quand la police est aux trousses du joueur ?|Des étoiles|étoile
Combien de héros peut-on incarner dans l'histoire de GTA V ?|3|3 héros,3 personnages
Quelles initiales servent de surnom au héros de San Andreas ?|CJ|Carl Johnson,Carl
Quelle ville de Floride a inspiré Vice City ?|Miami|Miami Beach
Quel mot anglais s'affiche à l'écran quand on meurt ?|Wasted
Quel immigré d'Europe de l'Est est le héros de GTA IV ?|Niko Bellic*|Niko,Nico,Nico Bellic
Comment s'appelle le chien de Franklin dans GTA V ?|Chop
Quel gangster en chemise hawaïenne est le héros de Vice City ?|Tommy Vercetti*|Tommy
Quel code de San Andreas redonne vie, armure et argent ?|HESOYAM
Sous quel nom le studio Rockstar North a-t-il créé le premier épisode ?|DMA Design|DMA`, `
Que veut dire le A de GTA ?|Auto|automobile
Quel héros de GTA V est un psychopathe qui vit dans une caravane ?|Trevor|Trevor Philips,Trevor Phillips,Trévor
Quelle ville américaine a inspiré Los Santos ?|Los Angeles
En quelle année GTA V est-il sorti ?|2013|en 2013
Quel petit génie planifie les braquages dans GTA V ?|Lester|Lester Crest
Quel gangster passe une commande géante au drive dans San Andreas ?|Big Smoke|Smoke
Dans quel État fictif se déroule GTA VI ?|Leonida
Comment s'appelle le héros muet de GTA III ?|Claude|Claude Speed
Sous quel nom connaît-on le mini-jeu coquin caché dans San Andreas ?|Hot Coffee|café chaud
Quel animateur radio revient d'épisode en épisode depuis GTA III ?|Lazlow|Lazlow Jones,Lazlo`, `
Quel acteur prête sa voix au policier ripou Tenpenny ?|Samuel L. Jackson*|Samuel Jackson
Quelle ville européenne sert de décor aux extensions du premier jeu ?|Londres|London
Quel était le titre de travail du tout premier épisode ?|Race'n'Chase|Race and Chase,Race & Chase`] },
{ n: 'Les Sims', p: 0, l: [`
De quelle couleur est le losange au-dessus d'un Sim heureux ?|Vert|verte
Quelle jauge faut-il surveiller pour éviter une flaque sur le sol ?|La vessie|toilettes,aller aux toilettes,pipi,envie de pipi,WC
Quel équipement de piscine enlève-t-on pour piéger un Sim dans l'eau ?|L'échelle|échelles
Comment s'appelle la monnaie du jeu ?|Le simflouz|simflouze,simoleon,simflooz
Quel code de triche ajoute 50 000 d'un coup au compte en banque ?|motherlode
Combien de Sims peuvent vivre ensemble, au maximum, dans un même foyer ?|8|8 Sims
Quel est le nom anglais du losange qui flotte sur la tête des Sims ?|Le plumbob|plumbbob
Quelle extension du premier jeu fait entrer la magie en 2003 ?|Abracadabra|Makin' Magic
Quelle catastrophe a détruit la maison de Will Wright et inspiré le jeu ?|Un incendie|feu,incendies,feu de forêt
Quel membre du groupe Devo a composé la musique des Sims 2 ?|Mark Mothersbaugh*`, `
Que construit-on avant d'y installer ses Sims ?|Une maison|maisons,logement,villa,habitation,appartement
Quel personnage vêtu de noir vient chercher les Sims décédés ?|La Faucheuse|la Mort,Grande Faucheuse,Faucheur,Grim Reaper
Quel nom rigolo donne-t-on aux câlins coquins des Sims ?|Crac-crac|faire crac-crac,woohoo
Quel géant américain du jeu vidéo édite la série ?|Electronic Arts|EA,EA Games
Quelle série de jeux de gestion de ville a précédé Les Sims ?|SimCity
Quel studio a développé le tout premier jeu ?|Maxis
Quelle chanteuse pop a eu son kit plein de bonbons dans Les Sims 3 ?|Katy Perry*|Kate Perry
Quelle brune en robe rouge a mystérieusement disparu dans Les Sims 2 ?|Sonia Gothik*|Sonia,Bella Goth,Bella,Goth,Sonia Gothique,Gothique
Quel quartier désertique des Sims 2 attire les extraterrestres ?|Zarbville|Strangetown
Quel est le titre français de la toute première extension, en 2000 ?|Ça vous change la vie|Livin' Large,Livin' It Up`, `
Quel séducteur en série fait tourner les têtes à Montsimpa ?|Don Lothario*|Don
Quelle planète de Star Wars visite-t-on dans Les Sims 4 ?|Batuu
Quel code imprononçable permettait de s'enrichir dans le premier jeu ?|klapaucius`] },
{ n: 'Les consoles de jeu', p: 0, l: [`
Quelle marque fabrique la Switch ?|Nintendo
Quel symbole complète la croix, le rond et le carré chez PlayStation ?|Le triangle
Quelle petite console carrée de Nintendo a une poignée pour la transporter ?|La GameCube|NGC
Quelle console de Sony, sortie en 2000, est aussi un lecteur DVD ?|La PlayStation 2|PS2,Play 2
Quelle fut la première console portable de Sony ?|La PSP|PlayStation Portable
Quel accessoire de la Xbox 360 filme les gestes du joueur ?|Kinect
Quelle console rouge et noir de Nintendo fut un énorme flop en 1995 ?|Le Virtual Boy
Quel était le nom de code de la Wii avant sa sortie ?|Revolution|Nintendo Revolution
Quel ingénieur de Nintendo a créé la Game Boy ?|Gunpei Yokoi*
Quelle console de 1976 a lancé les cartouches de jeu interchangeables ?|La Channel F|Fairchild Channel F,Fairchild`, `
Sur quel appareil branche-t-on une console de salon pour jouer ?|La télé|télévision,téléviseur,TV,écran,écran de télé,poste de télé,moniteur
Comment s'appellent les petits avatars de la Wii ?|Les Mii|Miis
Quel jeu de briques était vendu avec la Game Boy ?|Tetris
Quelle console de 1996 a une manette à trois branches ?|La Nintendo 64|N64,64
Quelle console de Nintendo avait un grand écran au milieu de sa manette ?|La Wii U
Sur quelle console de Sega Sonic est-il né ?|La Mega Drive|Genesis,Sega Genesis,Sega Mega Drive
Quel signal lumineux annonçait la mort d'une Xbox 360 ?|L'anneau rouge|anneau rouge de la mort,Red Ring of Death,Red Ring,RROD,cercle rouge,ring of death,voyant rouge,lumière rouge,cercle rouge de la mort,rond rouge,led rouge,voyants rouges,3 voyants rouges,3 lumières rouges,lumières rouges
Quelle est la toute première console de salon, sortie en 1972 ?|L'Odyssey|Magnavox Odyssey,Magnavox,Odyssée
Quelle console de 1982 était vendue avec son propre écran intégré ?|La Vectrex|MB Vectrex
Quelle console portable Bandai a-t-il lancée au Japon en 1999 ?|La WonderSwan|WonderSwan Color`, `
Quel héros aux grandes oreilles était la mascotte de Sega avant Sonic ?|Alex Kidd*|Alex
Quel ingénieur japonais est surnommé le « père de la PlayStation » ?|Ken Kutaragi*
Quelle console de NEC a conquis le Japon à partir de 1987 ?|La PC Engine|TurboGrafx-16,TurboGrafx,CoreGrafx`] },
{ n: 'Les répliques cultes', p: 0, l: [`
Complète la devise des mousquetaires : « Un pour tous… »|tous pour un|et tous pour un,tous pour 1
Dans quel film crie-t-on « Je suis le maître du monde ! » ?|Titanic
Quel film a rendu culte « Jour, nuit, jour, nuit » ?|Les Visiteurs
Complète la menace du Parrain : « Une offre qu'il ne pourra pas… »|refuser
Complète le mot de passe d'OSS 117 : « Comment est votre… »|blanquette|blanquette de veau
Dans quel film répète-t-on « Jusqu'ici tout va bien » ?|La Haine
Dans quel film De Niro dit-il « C'est à moi que tu parles ? » à son miroir ?|Taxi Driver
Quel film culte s'ouvre sur « Ce flim n'est pas un flim sur le cyclimse » ?|La Classe américaine|Le Grand Détournement,La Classe américaine le Grand Détournement
Dans quel film Jean Gabin hurle-t-il « Salauds de pauvres ! » ?|La Traversée de Paris
Quel film de 1950 a rendu culte « Fasten your seat belts » ?|Ève|All About Eve`, `
Complète la réplique associée à Sherlock Holmes : « Élémentaire, mon cher… »|Watson
De quel film Disney vient « Hakuna Matata » ?|Le Roi lion|The Lion King,Lion King
Complète la réplique de Spider-Man : « Un grand pouvoir implique de grandes… »|responsabilités|responsabilité
Dans quel film entend-on « But alors, you are French ! » ?|La Grande Vadrouille
Complète l'échange de La Cité de la peur : « Vous voulez un whisky ? Juste un… »|doigt
Dans quel film dit-on « On ne laisse pas Bébé dans un coin » ?|Dirty Dancing|Dirty Dance
Dans quel film entend-on « Les cons, ça ose tout » ?|Les Tontons flingueurs
Quel amiral du Retour du Jedi hurle « C'est un piège ! » ?|Ackbar|amiral Ackbar
Quel prénom Marlon Brando hurle-t-il dans Un tramway nommé Désir ?|Stella
Dans quel film de Marcel Carné Louis Jouvet dit-il « Bizarre, bizarre » ?|Drôle de drame`, `
Dans quel film Humphrey Bogart dit-il « Nous aurons toujours Paris » ?|Casablanca
Dans quel film Jack Nicholson hurle-t-il « You can't handle the truth ! » ?|Des hommes d'honneur|A Few Good Men
Dans quel film Jean Gabin parle-t-il de mettre « les cons sur orbite » ?|Le Pacha`] },
{ n: 'Les méchants du cinéma', p: 0, l: [`
Quel pirate est l'ennemi juré de Peter Pan ?|Le capitaine Crochet|Crochet,Captain Hook,Hook
Quel vizir veut mettre la main sur la lampe d'Aladdin ?|Jafar
Quel génie chauve est l'ennemi juré de Superman ?|Lex Luthor*|Lex
Quel agent en costume se multiplie pour écraser Neo dans Matrix ?|L'agent Smith|Smith
Quel caïd cubain Al Pacino joue-t-il dans Scarface ?|Tony Montana*|Tony
Quel jeune homme trop poli tient le motel de Psychose ?|Norman Bates*|Norman
Quel acteur joue le policier corrompu et drogué de Léon ?|Gary Oldman*
Quel braqueur élégant Alan Rickman joue-t-il dans Piège de cristal ?|Hans Gruber*|Hans
Quelle admiratrice séquestre son écrivain préféré dans Misery ?|Annie Wilkes*|Annie
Quel acteur joue l'assassin de M le maudit ?|Peter Lorre*`, `
À quel objet la méchante reine de Blanche-Neige parle-t-elle ?|Un miroir|miroir magique,son miroir,glace
Quelle sorcière des mers vole la voix de la Petite Sirène ?|Ursula
Quel ennemi des X-Men contrôle le métal ?|Magneto|Erik Lehnsherr
Quel ennemi d'Austin Powers pose toujours son petit doigt sur ses lèvres ?|Le docteur Denfer|Denfer,Dr Denfer,docteur d'Enfer,Dr Evil,docteur Evil,Doctor Evil
Quel modèle de Terminator est fait de métal liquide ?|Le T-1000|1000,Terminator T-1000
Quel golden boy maniaque Christian Bale joue-t-il dans American Psycho ?|Patrick Bateman*
Quel tyran masqué règne sur la Citadelle dans Mad Max: Fury Road ?|Immortan Joe*|Immortan
Quelle infirmière règne sur les patients de Vol au-dessus d'un nid de coucou ?|Mildred Ratched*|Ratchett
Quel tueur coiffé au bol joue la vie des gens à pile ou face ?|Anton Chigurh*|Chigur,Anton
Quelle gouvernante glaciale terrorise la jeune mariée de Rebecca ?|Mrs Danvers*|Madame Danvers,Mme Danvers`, `
Quel acteur aux yeux bleus joue le tueur d'Il était une fois dans l'Ouest ?|Henry Fonda*
Quel acteur a « LOVE » et « HATE » tatoués sur les doigts dans La Nuit du chasseur ?|Robert Mitchum*
Quel nom porte la caricature d'Hitler jouée par Charlie Chaplin en 1940 ?|Adenoïd Hynkel*`] },
{ n: 'Les dessins animés cultes', p: 0, l: [`
Que mange Popeye pour devenir super costaud ?|Des épinards|épinard
Quelle petite abeille a pour ami Willy ?|Maya|Maya l'abeille
Quel poussin noir trouve que « c'est vraiment trop injuste » ?|Caliméro
Dans quel dessin animé préhistorique crie-t-on « Yabba Dabba Doo ! » ?|Les Pierrafeu|Fred Pierrafeu,Flintstones,The Flintstones
Qui pilote Goldorak ?|Actarus|Duke Fleed
De quelle marque sont les gadgets du Coyote qui chasse Bip Bip ?|Acme
Comment s'appelle le petit robot rouge d'Ulysse 31 ?|Nono|Nono le petit robot
Quel produit, versé par accident, donne leurs pouvoirs aux Super Nanas ?|L'agent chimique X|agent X,produit X,produit chimique X,Chemical X,substance X,élément X,formule X
Quel rockeur chante le générique des Zinzins de l'espace ?|Iggy Pop*|Iggy
Qui a créé les Shadoks ?|Jacques Rouxel*`, `
Quelle souris rend fou le chat Tom ?|Jerry
Quel plat les Tortues Ninja dévorent-elles dans les égouts ?|La pizza|pizzas
Que veulent conquérir Minus et Cortex chaque nuit ?|Le monde|la Terre,planète,monde entier
Quel sport pratiquent Jeanne et Serge ?|Le volley|volley-ball
Quel petit chien triste est né du crayon de Tex Avery ?|Droopy
Quel oiseau géant en or transporte les enfants des Mystérieuses Cités d'or ?|Le Grand Condor|condor,condor d'or
Quel rival d'Olive joue toujours les manches retroussées ?|Mark Landers*|Kojiro Hyuga,Mark
Quelle ado blasée de MTV vient de la série Beavis et Butt-Head ?|Daria|Daria Morgendorffer
Qui a composé le célèbre thème de La Panthère rose ?|Henry Mancini*
Quel comédien raconte les aventures des Shadoks ?|Claude Piéplu*`, `
Comment s'appelle l'homme des cavernes de Martin Mystère ?|Java
Comment s'appelle le vaisseau d'Ulysse 31 ?|L'Odysseus
Comment s'appelle le vaisseau d'Albator, le corsaire de l'espace ?|L'Atlantis|Arcadia`] },
{ n: 'Les films de Noël', p: 0, l: [`
Que fabrique Buddy avec les lutins du père Noël dans Elfe ?|Des jouets|jouet,cadeaux,cadeau,jeux
Que prépare Kevin pour accueillir les voleurs dans Maman, j'ai raté l'avion ?|Des pièges|piège,embuscades,traquenards
Comment s'appelle l'adorable boule de poils de Gremlins ?|Gizmo|Guizmo
Quel squelette élégant veut prendre la place du père Noël ?|Jack Skellington*|Jack,monsieur Jack
Quel acteur jouait le petit Kevin de Maman, j'ai raté l'avion ?|Macaulay Culkin*
Quelle actrice échange sa maison avec Kate Winslet dans The Holiday ?|Cameron Diaz*
Quel surnom se donnent les cambrioleurs de Maman, j'ai raté l'avion ?|Les Casseurs flotteurs|Casseurs,Wet Bandits,Casseurs collants
Quel futur héros de The Walking Dead brandit des pancartes dans Love Actually ?|Andrew Lincoln*
Qui a réalisé Maman, j'ai raté l'avion ?|Chris Columbus*|Christopher Columbus
Comment s'appelle l'ange gardien de George dans La vie est belle, en 1946 ?|Clarence|Clarence Odbody`, `
Quels animaux tirent le traîneau du père Noël ?|Les rennes|renne
Quel moyen de transport emmène les enfants dans Le Pôle express ?|Un train|locomotive,train à vapeur
Que ne faut-il surtout pas verser sur un mogwaï ?|De l'eau|eau,l'eau
Quelle star musclée cherche un cadeau introuvable dans La Course au jouet ?|Arnold Schwarzenegger*|Schwarzy,Schwarzie,Arnold
Quel acteur français joue le père Noël dans Santa & Cie ?|Alain Chabat*
Dans Le père Noël est une ordure, avec quoi Pierre confond-il le gilet de Thérèse ?|Une serpillière|serpillère,wassingue
Quel acteur joue le père Noël dans Les Chroniques de Noël ?|Kurt Russell*
Quelle star des Affranchis joue le plus petit des deux voleurs face à Kevin ?|Joe Pesci*
Qui a réalisé Gremlins ?|Joe Dante*
Qui a réalisé Un conte de Noël, avec Catherine Deneuve, en 2008 ?|Arnaud Desplechin*`, `
Quel acteur joue le père de famille gaffeur dans Le sapin a les boules ?|Chevy Chase*
Qui a réalisé Le père Noël est une ordure ?|Jean-Marie Poiré*
Quel chanteur de White Christmas est la vedette du film Noël blanc, en 1954 ?|Bing Crosby*`] },
{ n: 'Quentin Tarantino', p: 0, l: [`
Quelle arme japonaise la Mariée manie-t-elle dans Kill Bill ?|Un katana|sabre,sabre japonais,épée
En combien de volumes Kill Bill est-il sorti au cinéma ?|2|2 volumes,2 films,en 2,en 2 volumes
Quel acteur danse le twist avec Uma Thurman dans Pulp Fiction ?|John Travolta*
Quelle lettre ne se prononce pas dans le prénom Django ?|Le D|lettre D
Quel acteur autrichien joue le colonel SS Hans Landa ?|Christoph Waltz*|Christopher Waltz
Avec quel film Tarantino s'est-il fait connaître en 1992 ?|Reservoir Dogs
Quelle actrice joue O-Ren Ishii, la reine des yakuzas ?|Lucy Liu*|Lucy Lui
Quel acteur joue Bill dans Kill Bill ?|David Carradine*
Quel guitariste joue Misirlou, le morceau d'ouverture de Pulp Fiction ?|Dick Dale*
Quelle monteuse a travaillé sur tous les films de Tarantino jusqu'en 2009 ?|Sally Menke*`, `
Quels ennemis les héros d'Inglourious Basterds veulent-ils scalper ?|Les nazis|nazi,Allemands,soldats allemands,SS
Quelle star de Titanic joue le méchant propriétaire de Django Unchained ?|Leonardo DiCaprio*|Di Caprio,Leonardo Di Caprio,Leo DiCaprio
Quel acteur cite la Bible avant de tirer dans Pulp Fiction ?|Samuel L. Jackson*|Samuel Jackson
Quelle récompense Pulp Fiction a-t-il reçue à Cannes en 1994 ?|La Palme d'or|Palme
Quelle actrice française joue Shosanna dans Inglourious Basterds ?|Mélanie Laurent*
Quel film enferme des chasseurs de primes dans une auberge en plein blizzard ?|Les Huit Salopards|The Hateful Eight,8 salopards,The Hateful 8,huits salopards
Quelle partie du corps Mr. Blonde tranche-t-il à un policier ?|Une oreille|oreille droite
Quelle marque de cigarettes inventée revient de film en film ?|Red Apple|Red Apples
Quelle actrice joue Jackie Brown ?|Pam Grier*
Comment s'appelle le restaurant années 50 de Pulp Fiction ?|Jack Rabbit Slim's`, `
Quel code à trois chiffres ouvre la mallette de Pulp Fiction ?|666|six cent soixante-six
Quel romancier a écrit le livre qui a inspiré Jackie Brown ?|Elmore Leonard*
Dans quel vidéoclub Tarantino travaillait-il avant d'être célèbre ?|Video Archives`] },
{ n: 'Christopher Nolan', p: 0, l: [`
À quel super-héros Nolan a-t-il consacré trois films ?|Batman|Chevalier noir,Dark Knight
Quel acteur mène l'équipe de voleurs d'Inception ?|Leonardo DiCaprio*|Di Caprio,Leonardo Di Caprio,Leo DiCaprio
Quel poème d'Homère Nolan a-t-il adapté au cinéma en 2026 ?|L'Odyssée|The Odyssey
Quel film raconte l'évacuation de soldats piégés sur une plage en 1940 ?|Dunkerque|Dunkirk
Quel acteur irlandais joue Oppenheimer ?|Cillian Murphy*|Killian Murphy
La voix de quelle chanteuse française annonce le réveil dans Inception ?|Édith Piaf*|la Môme
Comment s'appelle le robot sarcastique qui accompagne Cooper ?|TARS
Dans quel film Al Pacino enquête-t-il en Alaska sans pouvoir dormir ?|Insomnia
Quel physicien, prix Nobel en 2017, a conseillé Nolan sur les trous noirs ?|Kip Thorne*
Quel directeur de la photo a reçu un Oscar pour Inception ?|Wally Pfister*`, `
Où les voleurs d'Inception entrent-ils pour dérober des secrets ?|Dans les rêves|rêve,rêves,dans un rêve,subconscient,sommeil,inconscient
Quelle arme Oppenheimer met-il au point ?|La bombe atomique|bombe nucléaire,bombe A,arme atomique,arme nucléaire,bombe
Quel film envoie des astronautes à travers un trou de ver ?|Interstellar
Quelle actrice française joue l'épouse disparue du héros d'Inception ?|Marion Cotillard*
Quel film oppose deux magiciens prêts à tout à Londres ?|Le Prestige|The Prestige
Quel chanteur de One Direction Nolan a-t-il fait tourner en 2017 ?|Harry Styles*
Une heure sur la planète de Miller vaut combien d'années sur Terre ?|7|7 ans,7 années
Quel acteur joue le héros amnésique de Memento ?|Guy Pearce*
Quel est le tout premier long métrage de Nolan ?|Following|Le Suiveur,Following le Suiveur
Dans quel court métrage un homme pourchasse-t-il un insecte à coups de chaussure ?|Doodlebug`, `
Comment s'appelle le trou noir géant près de la planète de Miller ?|Gargantua
Quel compositeur suédois a signé la musique de Tenet ?|Ludwig Göransson*
Quel directeur de la photo filme pour Nolan depuis 2014 ?|Hoyte van Hoytema*|Van Hoytema`] },
{ n: 'Steven Spielberg', p: 0, l: [`
Sur quoi Elliott et E.T. s'envolent-ils devant la Lune ?|Un vélo|son vélo,sur un vélo,sur son vélo,bicyclette,BMX,bicross,VTT
De quel animal Indiana Jones a-t-il une peur bleue ?|Le serpent|serpents
Quelle star fuit les extraterrestres avec ses enfants dans La Guerre des mondes ?|Tom Cruise*
Quel coffre sacré Indiana Jones cherche-t-il dans son premier film ?|L'Arche d'alliance|Arche,Arche perdue
Quel acteur joue le père d'Indiana Jones ?|Sean Connery*
Quel véhicule poursuit un automobiliste dans Duel ?|Un camion|camion-citerne,poids lourd,semi-remorque
Quelle actrice jouait Gertie, la petite sœur d'Elliott ?|Drew Barrymore*
Quel cinéaste français joue dans Rencontres du troisième type ?|François Truffaut*
Quel cinéaste culte joue John Ford à la fin de The Fabelmans ?|David Lynch*
Dans quel film de 1974 Spielberg filme-t-il la cavale de Goldie Hawn au Texas ?|Sugarland Express|The Sugarland Express,Sugarland`, `
Que porte toujours Indiana Jones sur la tête ?|Un chapeau|fedora,feutre,borsalino,chapeau en feutre,chapeau de cow-boy
Quelle partie du corps d'E.T. s'allume pour guérir les blessures ?|Le doigt|index,doigts,son doigt,bout du doigt,son index
Quel reporter belge Spielberg a-t-il adapté au cinéma en 2011 ?|Tintin
Quel acteur reste coincé dans un aéroport dans Le Terminal ?|Tom Hanks*
Quel compositeur signe la musique de presque tous les films de Spielberg ?|John Williams*
Quel acteur joue Oskar Schindler ?|Liam Neeson*
Quel studio Spielberg a-t-il cofondé en 1994 ?|DreamWorks|DreamWorks SKG,DreamWorks Pictures
Quel prénom portait le monstre mécanique des Dents de la mer ?|Bruce
De quel pays imaginaire vient le héros du Terminal ?|La Krakozie|Krakozhia,Krakozia
Quel film de science-fiction amateur Spielberg a-t-il tourné à 17 ans ?|Firelight`, `
Quel futur Batman joue l'enfant d'Empire du soleil ?|Christian Bale*
Quelle star d'Hollywood a joué son tout dernier rôle au cinéma dans Always ?|Audrey Hepburn|Audrey
Dans quelle ville de l'Ohio Spielberg est-il né ?|Cincinnati`] },
{ n: 'Shrek et DreamWorks', p: 0, l: [`
Quelle princesse Shrek va-t-il délivrer ?|Fiona|princesse Fiona
Quel animal est Alex, la vedette du zoo dans Madagascar ?|Un lion
À quel légume Shrek compare-t-il les ogres ?|L'oignon|oignons,ognon
Comment s'appelle le héros de Kung Fu Panda ?|Po|Po Ping,Po le panda
Quel acteur espagnol prête sa voix au Chat potté ?|Antonio Banderas*
Quel comédien français double Shrek ?|Alain Chabat*
Quel groupe chante All Star au début du premier Shrek ?|Smash Mouth
Quel fut le tout premier film d'animation du studio, en 1998 ?|Fourmiz|Antz
Quel auteur a écrit et dessiné le livre d'où vient Shrek ?|William Steig*
Quel réalisateur néo-zélandais a cosigné les deux premiers Shrek ?|Andrew Adamson*`, `
Quelle créature garde la tour de la princesse ?|Un dragon|dragonne
Quels animaux rêvent de s'évader dans Chicken Run ?|Des poules|poule,poulets,poulet
Que fait l'enfant assis sur la Lune dans le logo du studio ?|Il pêche|pêcher,pêche,pêche à la ligne,il pêche à la ligne
Comment s'appelle le royaume des parents de la princesse ?|Fort Fort Lointain|Far Far Away,Fort Lointain
Quel lémurien fêtard se proclame roi dans Madagascar ?|Le roi Julian|Julian,King Julian
Quel seigneur minuscule veut épouser la princesse dans le premier Shrek ?|Lord Farquaad*|Farkwad,Farkouad
Quel chanteur canadien chante dans Spirit, l'étalon des plaines ?|Bryan Adams*
Quel comédien double l'Âne en français ?|Med Hondo*
Quel ancien patron des studios Disney a cofondé DreamWorks ?|Jeffrey Katzenberg*
Quel humoriste devait être la voix de Shrek avant sa mort en 1997 ?|Chris Farley*`, `
Quel petit magicien arnaque Shrek dans le quatrième film ?|Tracassin|Rumpelstiltskin,nain Tracassin
Quel studio anglais a créé Chicken Run avec DreamWorks ?|Aardman|Aardman Animations
Quelle romancière a inventé l'univers de Dragons ?|Cressida Cowell*`] },
{ n: 'Vampires et loups-garous', p: 0, l: [`
Qu'est-ce qui déclenche la transformation d'un loup-garou ?|La pleine lune|lune
Que plante-t-on dans le cœur d'un vampire pour s'en débarrasser ?|Un pieu|pieux,pieu en bois
De quel vampire Bella tombe-t-elle amoureuse dans Twilight ?|Edward|Edward Cullen,Cullen
Quel chasseur de vampires est l'ennemi juré de Dracula ?|Van Helsing|Abraham Van Helsing,Helsing
Quel écrivain irlandais a créé Dracula ?|Bram Stoker*
Quel film muet de 1922 met en scène le comte Orlok ?|Nosferatu|Nosferatu le vampire
Comment appelle-t-on les loups-garous dans Underworld ?|Les Lycans|Lycanthropes
Quel serviteur de Dracula mange des insectes ?|Renfield
Quelle femme vampire l'écrivain Sheridan Le Fanu a-t-il inventée ?|Carmilla
Quel médecin de Lord Byron a écrit Le Vampire, en 1819 ?|John Polidori*|John William Polidori`, `
En quel animal volant Dracula se transforme-t-il ?|En chauve-souris|chauve-souris
Quel métal précieux tue les loups-garous ?|L'argent|balle en argent
Que fait la peau des vampires de Twilight au soleil ?|Elle brille|briller,brille,elle scintille,scintille,scintiller,elle étincelle,étincelle,brille comme des diamants,brille comme un diamant,paillettes
Quel ami de Bella se transforme en loup ?|Jacob|Jacob Black
Quel fils de Dracula porte le nom de son père à l'envers ?|Alucard
Quels frères se disputent le cœur d'Elena dans Vampire Diaries ?|Les frères Salvatore|Salvatore,Stefan et Damon,Damon et Stefan
Quelle actrice danse avec un serpent dans Une nuit en enfer ?|Salma Hayek*
Quelle romancière a écrit Entretien avec un vampire ?|Anne Rice*
Quel maquilleur a reçu un Oscar pour Le Loup-garou de Londres ?|Rick Baker*
Quel acteur allemand joue le comte Orlok en 1922 ?|Max Schreck*`, `
Dans quelle ville pluvieuse Bella s'installe-t-elle au début de Twilight ?|Forks|Forks Washington
Quel film suédois raconte l'amitié d'un garçon et d'une jeune vampire ?|Morse|Let the Right One In,Laisse-moi entrer
Quel acteur devient Le Loup-garou d'Universal en 1941 ?|Lon Chaney Jr|Lon Chaney,Chaney,Lon Chaney Junior`] },
{ n: 'Les capitales', p: 1, l: [`
Dans quelle capitale trouve-t-on Big Ben et les bus rouges à deux étages ?|Londres|London
Dans quelle capitale trouve-t-on la Grand-Place et la Commission européenne ?|Bruxelles|Brussels,Brussel
Dans quelle capitale trouve-t-on la place Rouge et le Kremlin ?|Moscou|Moscow,Moskva
Quelle est la capitale de la République tchèque ?|Prague|Praha
Quelle est la capitale de l'Autriche ?|Vienne|Wien,Vienna
Quelle ville fait office de capitale de la Suisse ?|Berne|Bern
Quelle est la capitale de la Colombie ?|Bogotá|Bogota
Quelle capitale africaine doit son nom au président américain James Monroe ?|Monrovia
Quelle est la capitale du Paraguay ?|Asunción|Asuncion,Assomption
Quelle ville nouvelle a remplacé Rangoun comme capitale de la Birmanie ?|Naypyidaw|Nay Pyi Taw,Naypyitaw,Naypidaw`, `
Dans quelle capitale descend-on l'avenue des Champs-Élysées ?|Paris
Quelle capitale européenne est célèbre pour ses canaux, ses vélos et ses coffee shops ?|Amsterdam
Quelle est la capitale de la Chine ?|Pékin|Beijing,Peking
Quelle capitale africaine était l'arrivée d'un célèbre rallye parti de Paris ?|Dakar
Dans quelle capitale la statue de la Petite Sirène est-elle assise sur un rocher ?|Copenhague|Copenhagen
Quelle capitale nordique est bâtie sur quatorze îles ?|Stockholm
Quelle est la capitale du Népal ?|Katmandou|Kathmandu,Katmandu,Kathmandou
Quelle est la capitale du Pakistan ?|Islamabad
Quelle ville a remplacé Lagos comme capitale du Nigeria en 1991 ?|Abuja
Quelle est la capitale du Kirghizistan ?|Bichkek|Bishkek`, `
Quelle est la capitale de l'Équateur ?|Quito
Quelle est la capitale de la Moldavie ?|Chisinau|Chișinău,Kichinev
Quelle est la capitale du Suriname ?|Paramaribo`] },
{ n: 'Les drapeaux', p: 1, l: [`
Quelle est la première couleur du drapeau français, côté mât ?|Le bleu|bleu,bleue
Quel pays a un drapeau blanc avec un grand rond rouge au milieu ?|Le Japon|Japon,Japan
Quel pays d'Europe a un drapeau carré, rouge avec une croix blanche ?|La Suisse|Suisse
Quel pays a un drapeau rouge avec cinq étoiles jaunes dans un coin ?|La Chine|Chine
Combien d'étoiles compte le drapeau des États-Unis ?|50|cinquante,50 étoiles,cinquante étoiles
Quel arbre vert figure au centre du drapeau du Liban ?|Le cèdre|cèdre,cèdre du Liban
Quelle nation du Royaume-Uni a un dragon rouge sur son drapeau ?|Le pays de Galles|pays de Galles,Galles,Wales
Quel pays d'Afrique a un fusil kalachnikov sur son drapeau ?|Le Mozambique|Mozambique
Quelle science étudie les drapeaux ?|La vexillologie|vexillologie
Quel pays d'Amérique du Sud a un drapeau dont le verso est différent du recto ?|Le Paraguay|Paraguay`, `
De quelle couleur est le drapeau qu'on agite pour se rendre ?|Blanc|blanche
Quel pays a un drapeau vert, blanc et rouge à trois bandes verticales, sans aucun dessin ?|L'Italie|Italie
Quel pays scandinave a un drapeau bleu à croix jaune ?|La Suède|Suède
Quelle île française a une tête de Maure sur son drapeau ?|La Corse|Corse
Quel surnom porte le drapeau du Royaume-Uni ?|L'Union Jack|Union Jack,Union Flag
Quel oiseau à deux têtes orne le drapeau de l'Albanie ?|L'aigle|aigle,aigle noir,aigle bicéphale
Quel est le seul pays dont le drapeau n'a pas quatre côtés ?|Le Népal|Népal
Quel monument est dessiné sur le drapeau du Cambodge ?|Angkor Vat|Angkor Wat,Angkor,temple d'Angkor
Quel pays avait un drapeau entièrement vert, sans aucun dessin, jusqu'en 2011 ?|La Libye|Libye,Lybie
Quelle devise en portugais est écrite sur le drapeau du Brésil ?|Ordem e Progresso|Ordre et progrès`, `
Quel pays appelle son drapeau le « Dannebrog » ?|Le Danemark|Danemark
Quel État américain garde le drapeau britannique dans un coin du sien ?|Hawaï|Hawaii,Hawai
Quel pays d'Asie centrale a dessiné le toit d'une yourte sur son drapeau ?|Le Kirghizistan|Kirghizistan,Kirghizstan,Kirghizie,Kyrgyzstan`] },
{ n: 'La Rome antique', p: 1, l: [`
Quel célèbre Romain rêve de conquérir le village d'Astérix ?|Jules César*|Julius Caesar,Caesar
Quelle langue parlaient les Romains ?|Le latin|latin
Quel animal allaite Romulus et Rémus dans la légende ?|La louve|louve,loup
Que réclamait la foule romaine : « Du pain et des… »|Des jeux|jeux,jeu,jeux du cirque
Quel empereur aurait chanté pendant que Rome brûlait, selon la légende ?|Néron|Nero
À qui César aurait-il dit « Toi aussi, mon fils » en mourant ?|Brutus|Marcus Brutus
Quel nom les Romains donnaient-ils au jour du milieu du mois, fatal à César en mars ?|Les ides|ides,ides de mars
Quel empereur a autorisé le christianisme dans l'Empire en 313 ?|Constantin|Constantin Ier,Constantin le Grand
Quel gladiateur combattait avec un filet et un trident ?|Le rétiaire|rétiaire,retiarius
Comment s'appelait le cheval adoré de l'empereur Caligula ?|Incitatus`, `
Quel grand amphithéâtre de Rome accueillait les combats de gladiateurs ?|Le Colisée|Colisée,Colosseum
Quel long vêtement drapé portaient les citoyens romains ?|La toge|toge
Quel animal donne son nom à la formation des légionnaires à l'abri sous leurs boucliers ?|La tortue|tortue
Quel esclave a mené la plus grande révolte de gladiateurs contre Rome ?|Spartacus
Dans quels établissements les Romains allaient-ils se laver et se détendre ?|Les thermes|thermes,bains,bains publics,thermes romains,therme
Sur combien de collines Rome a-t-elle été bâtie, selon la tradition ?|7|7 collines
Quel empereur est le méchant du film Gladiator, joué par Joaquin Phoenix ?|Commode|Commodus
Qui est le tout premier empereur romain ?|Auguste|Octave,Octavien,Augustus,César Auguste
Comment appelle-t-on les trois guerres entre Rome et Carthage ?|Les guerres puniques|guerres puniques,puniques,guerre punique
En quelle année tombe l'Empire romain d'Occident ?|476|en 476`, `
Quelles quatre lettres ornaient les enseignes des légions romaines ?|SPQR|S.P.Q.R.
Quel empereur philosophe a écrit les Pensées pour moi-même ?|Marc Aurèle|Marc-Aurèle,Marcus Aurelius
Quel général romain a vaincu Hannibal à Zama en 202 avant Jésus-Christ ?|Scipion l'Africain|Scipion,Scipio`] },
{ n: 'Le Moyen Âge', p: 1, l: [`
Quel guerrier en armure combattait à cheval avec une lance ?|Le chevalier|chevalier,chevaliers
Quel amuseur à grelots faisait rire le roi et sa cour ?|Le bouffon|bouffon,fou,fou du roi,bouffon du roi
Quel pont mobile relevait-on en cas d'attaque ?|Le pont-levis|pont-levis,pont levis
Comment appelle-t-on les expéditions militaires des chrétiens vers Jérusalem ?|Les croisades|croisades,croisade
Quel roi d'Angleterre était surnommé « Cœur de Lion » ?|Richard Ier|Richard,Richard Cœur de Lion,Richard 1er
Dans quelle ville de Provence les papes ont-ils vécu au XIVe siècle ?|Avignon
Quelle cérémonie, avec remise de l'épée, attendait l'écuyer à la fin de sa formation ?|L'adoubement|adoubement
Quel roi de France fait arrêter les Templiers en 1307 ?|Philippe le Bel|Philippe IV,Philippe IV le Bel,Philippe 4
Quelle femme a été reine de France, puis reine d'Angleterre ?|Aliénor d'Aquitaine|Aliénor,Éléonore d'Aquitaine
Quelle forteresse cathare tombe en 1244 après un long siège ?|Montségur`, `
Dans quel bâtiment aux murs épais vivait le seigneur ?|Le château fort|château fort,château
Quel archer habillé en vert vole aux riches pour donner aux pauvres ?|Robin des Bois|Robin Hood,Robin
Quel artisan battait le fer pour fabriquer les épées ?|Le forgeron|forgeron
Quelle épidémie a tué environ un tiers des Européens au XIVe siècle ?|La peste noire|peste,peste noire,mort noire
Quelle longue guerre a opposé la France et l'Angleterre de 1337 à 1453 ?|La guerre de Cent Ans|guerre de Cent Ans,Cent Ans
Quel marchand vénitien a raconté son voyage en Chine ?|Marco Polo*
Quel engin de siège lançait d'énormes pierres grâce à un contrepoids ?|Le trébuchet|trébuchet
Quelle longue broderie raconte la conquête de l'Angleterre par Guillaume ?|La tapisserie de Bayeux|Bayeux,tapisserie de Bayeux
Quel traité de 843 partage l'empire de Charlemagne entre ses petits-fils ?|Le traité de Verdun|Verdun,traité de Verdun
Quelle révolte de paysans éclate en 1358 autour de Paris ?|La Grande Jacquerie|Jacquerie,Grande Jacquerie`, `
Quel roi surnommé « le Bref » est le père de Charlemagne ?|Pépin|Pépin le Bref,Pépin III
Quel poète voyou a écrit la Ballade des pendus ?|François Villon*
Quel chef de guerre breton devient connétable de France en 1370 ?|Bertrand du Guesclin*|du Guesclin,Duguesclin`] },
{ n: 'La Révolution française', p: 1, l: [`
Quel accessoire poudré les nobles portaient-ils sur la tête avant la Révolution ?|Une perruque|perruque,perruques,perruque poudrée
Quel mot termine la devise : « Liberté, égalité… »|Fraternité|la fraternité
Que réclament les femmes de Paris qui marchent sur Versailles en octobre 1789 ?|Du pain|pain
Quelle unité de longueur, adoptée en France en 1795, sert presque partout dans le monde ?|Le mètre|mètre
Quel surnom donnait-on aux révolutionnaires parisiens en pantalon ?|Les sans-culottes|sans-culottes,sans culottes,sans-culotte,sans culotte
Quelle région de l'Ouest a donné son nom à la guerre civile commencée en 1793 ?|La Vendée|Vendée
Qui a poignardé Marat dans sa baignoire ?|Charlotte Corday*
Quel révolutionnaire lance à son bourreau « Tu montreras ma tête au peuple » ?|Georges Danton*
Quel orateur aurait déclaré en 1789 « Nous sommes ici par la volonté du peuple » ?|Mirabeau|comte de Mirabeau
Quel bourreau a exécuté Louis XVI ?|Charles-Henri Sanson*`, `
Complète la phrase prêtée à Marie-Antoinette : « Qu'ils mangent de la… »|Brioche|la brioche
Quel régime remplace la monarchie en France en septembre 1792 ?|La République|République,Première République,1ère République
Quel insigne rond bleu, blanc, rouge accrochait-on à son chapeau ?|La cocarde|cocarde,cocarde tricolore
Quel grand texte d'août 1789 proclame que nous naissons tous libres et égaux ?|Déclaration des droits de l'homme|droits de l'homme,DDHC,Déclaration des droits de l'homme et du citoyen
Quel bonnet rouge a inspiré les mascottes des Jeux de Paris 2024 ?|Le bonnet phrygien|phrygien,bonnet phrygien,phryge,phryges
Quel épisode d'Assassin's Creed se passe à Paris pendant la Révolution ?|Unity|Assassin's Creed Unity
Quel nom porte la période de 1793 et 1794 où des milliers de suspects sont exécutés ?|La Terreur|Terreur,Grande Terreur
Dans quelle petite ville Louis XVI est-il arrêté pendant sa fuite de 1791 ?|Varennes|Varennes-en-Argonne
Quelle autrice, pionnière du féminisme, est exécutée en 1793 ?|Olympe de Gouges*
Quel jeune révolutionnaire meurt à 26 ans sur l'échafaud, en même temps que Robespierre ?|Saint-Just|Saint Just,St Just,Louis Antoine de Saint-Just`, `
Quel mois du calendrier révolutionnaire a donné son nom à une recette de homard ?|Thermidor
Quelle victoire de septembre 1792, près d'un célèbre moulin, arrête les Prussiens ?|Valmy|bataille de Valmy
Quel ministre des Finances, très aimé du peuple, est renvoyé le 11 juillet 1789 ?|Jacques Necker*`] },
{ n: 'Napoléon', p: 1, l: [`
Où Napoléon glisse-t-il la main sur ses portraits ?|Dans son gilet|gilet,sous son gilet,veste,dans sa veste,sous sa veste,manteau,dans son manteau,redingote,chemise,habit,uniforme,costume,veston
Quel immense pays enneigé Napoléon envahit-il en 1812 ?|La Russie|Russie
Quel est le prénom de la première épouse de Napoléon ?|Joséphine|Joséphine de Beauharnais
Dans quelle ville de Corse Napoléon est-il né ?|Ajaccio
Quel acteur joue Napoléon dans le film de Ridley Scott sorti en 2023 ?|Joaquin Phoenix*
Sur quelle île de Méditerranée Napoléon est-il exilé en 1814 ?|L'île d'Elbe|Elbe,île d'Elbe
Quel surnom d'oiseau portait le fils de Napoléon ?|L'Aiglon|Aiglon
Quel maréchal, surnommé « le brave des braves », est fusillé en 1815 ?|Michel Ney*
Quelle victoire de 1800 a donné son nom à une recette de poulet ?|Marengo|bataille de Marengo
Dans quelle maison de Sainte-Hélène Napoléon finit-il ses jours ?|Longwood|Longwood House`, `
Quel titre porte Napoléon après son sacre à Notre-Dame de Paris ?|Empereur|empereur des Français
Quel grand oiseau de proie Napoléon choisit-il comme emblème ?|L'aigle|aigle,aigle impérial
Quel monument parisien en haut des Champs-Élysées Napoléon a-t-il commandé ?|L'Arc de triomphe|Arc de triomphe,Arc de triomphe de l'Étoile
Comment s'appelle le chapeau que portait Napoléon ?|Le bicorne|bicorne
Dans quel bâtiment parisien au dôme doré se trouve le tombeau de Napoléon ?|Les Invalides|Invalides,hôtel des Invalides
Quelle décoration à ruban rouge Bonaparte a-t-il créée en 1802 ?|La Légion d'honneur|Légion d'honneur
Quel recueil de lois, toujours utilisé en France, Napoléon fait-il publier en 1804 ?|Le Code civil|Code civil,Code Napoléon,Code civil des Français
Quel diplomate Napoléon aurait-il traité de « merde dans un bas de soie » ?|Charles-Maurice de Talleyrand*
Quelle défaite de 1813 est surnommée « la bataille des Nations » ?|Leipzig|bataille de Leipzig,Leipzick
Quel gouverneur anglais surveillait Napoléon à Sainte-Hélène ?|Hudson Lowe*`, `
Quel jour du calendrier révolutionnaire Bonaparte prend-il le pouvoir en 1799 ?|Le 18 Brumaire|18 Brumaire,Brumaire
Quel ministre de la Police a servi la Révolution, puis Napoléon ?|Joseph Fouché*
Quel frère de Napoléon devient roi d'Espagne ?|Joseph|Joseph Bonaparte`] },
{ n: 'Les présidents français', p: 1, l: [`
Dans quel palais travaille le président de la République ?|L'Élysée|Élysée,palais de l'Élysée
Quel président a épousé la chanteuse Carla Bruni en 2008 ?|Nicolas Sarkozy*
Combien d'années dure le mandat du président depuis 2002 ?|5|5 ans
À quel président les Guignols de l'info faisaient-ils dire « Mangez des pommes » ?|Jacques Chirac*
Quel président a donné son nom au musée parisien aux gros tuyaux colorés ?|Georges Pompidou*
Dans quel village de Haute-Marne le général de Gaulle avait-il sa maison ?|Colombey-les-Deux-Églises|Colombey,Colombay les deux églises,Colombé les deux églises,Colombey les deux église
Quel président figure sur les photos qu'OSS 117 distribue en Égypte ?|René Coty*
Quel président est assassiné à Lyon en 1894 ?|Sadi Carnot*
Quel président est tombé d'un train en pyjama en 1920 ?|Paul Deschanel*
Comment s'appelait la chienne labrador de François Mitterrand ?|Baltique|Baltic`, `
Quel président est élu pour la première fois en mai 2017 ?|Emmanuel Macron*
Comment appelle-t-on l'épouse du président, en deux mots ?|La première dame|première dame
Quel président a marqué le débat de 2012 en répétant « Moi président de la République » ?|François Hollande*
Quel surnom familial donnait-on à François Mitterrand ?|Tonton
Quelle candidate est la première femme au second tour d'une présidentielle, en 2007 ?|Ségolène Royal*
Dans quel fort de la Côte d'Azur les présidents passent-ils des vacances ?|Le fort de Brégançon|Brégançon,fort de Brégançon
Quel président jouait de l'accordéon et s'invitait à dîner chez les Français ?|Valéry Giscard d'Estaing|Giscard,Giscard d'Estaing,VGE
Qui est la première femme à diriger le gouvernement français, en 1991 ?|Édith Cresson*
Quel maréchal est président de la République de 1873 à 1879 ?|Patrice de Mac Mahon|Mac Mahon,MacMahon,Mac-Mahon
Quel président est assassiné à Paris en mai 1932 ?|Paul Doumer*`, `
Quel président était en poste pendant toute la Première Guerre mondiale ?|Raymond Poincaré*
Quel président du Sénat est devenu deux fois chef de l'État par intérim ?|Alain Poher*
Qui est le premier président de la IVe République ?|Vincent Auriol*`] },
{ n: 'La Belgique', p: 1, l: [`
Quelle spécialité dorée les Belges servent-ils en cornet avec de la mayonnaise ?|Les frites|frites,frite
Quel acteur belge est la star de Bloodsport et Kickboxer ?|Jean-Claude Van Damme|Van Damme,JCVD
Quelle mer borde les plages belges ?|La mer du Nord|mer du Nord
Comment dit-on « soixante-dix » en Belgique ?|Septante
Quel cycliste belge était surnommé « le Cannibale » ?|Eddy Merckx*|Merx,Merks
En Belgique, quelle langue est officielle avec le français et le néerlandais ?|L'allemand|allemand
Quel dessinateur bruxellois a créé les Schtroumpfs ?|Peyo|Pierre Culliford
Quel architecte, maître de l'Art nouveau, a dessiné l'hôtel Tassel à Bruxelles ?|Victor Horta*
Quelle course cycliste belge est surnommée « la Doyenne » ?|Liège-Bastogne-Liège|Liège Bastogne Liège,Liège Bastogne
Quel est le point culminant de la Belgique ?|Le signal de Botrange|Botrange,signal de Botrange`, `
Quelle pâtisserie à carreaux mange-t-on chaude, à Liège comme à Bruxelles ?|La gaufre|gaufre,gaufres
Quelle gourmandise les Belges vendent-ils en ballotins ?|Le chocolat|chocolat,chocolats,pralines,praline
Quels coquillages noirs sert-on en marmite dans les restaurants de Bruxelles ?|Les moules|moules,moule
Quel monument de Bruxelles est fait de neuf boules géantes reliées entre elles ?|L'Atomium|Atomium
Quelle ville flamande pleine de canaux est surnommée « la Venise du Nord » ?|Bruges|Brugge
Quel peintre belge a écrit « Ceci n'est pas une pipe » sous une pipe ?|René Magritte*
Quelle joueuse de tennis belge a gagné quatre fois Roland-Garros ?|Justine Henin*
En quelle année la Belgique devient-elle indépendante ?|1830|en 1830
Quel prénom portait le tout premier roi des Belges ?|Léopold|Léopold Ier,Léopold 1er,Léopold premier
Combien de jours la Belgique est-elle restée sans vrai gouvernement en 2010 et 2011 ?|541|541 jours`, `
Quel peintre d'Ostende est célèbre pour ses masques et ses squelettes ?|James Ensor*
Quelle bière de l'abbaye de Saint-Sixte a plusieurs fois été élue meilleure du monde ?|Westvleteren|Westvleteren 12,Westvleteren XII,Trappist Westvleteren
Quelle reine des Belges meurt dans un accident de voiture en Suisse en 1935 ?|Astrid|reine Astrid`] },
{ n: 'Les États-Unis', p: 1, l: [`
Dans quelle ville se trouvent Times Square et Central Park ?|New York|New York City,NYC,NY
Qui est le premier président noir des États-Unis ?|Barack Obama*
Quel match géant est la finale du championnat de football américain ?|Le Super Bowl|Super Bowl,Superbowl
Quel pont rouge franchit l'entrée de la baie de San Francisco ?|Le Golden Gate|Golden Gate,Golden Gate Bridge
Combien de présidents ont leur visage sculpté sur le mont Rushmore ?|4|4 présidents
Quelle femme noire refuse de céder sa place dans un bus de l'Alabama en 1955 ?|Rosa Parks*
Dans quel parc national jaillit le geyser Old Faithful ?|Yellowstone|parc de Yellowstone
Quelle bataille de trois jours, en juillet 1863, marque un tournant de la guerre de Sécession ?|Gettysburg|bataille de Gettysburg
Quel acteur a assassiné le président Lincoln ?|John Wilkes Booth*
Quel duo d'explorateurs traverse le pays jusqu'au Pacifique entre 1804 et 1806 ?|Lewis et Clark|Lewis and Clark,Clark et Lewis`, `
Dans quel bâtiment célèbre habite le président des États-Unis ?|La Maison-Blanche|Maison-Blanche,Maison Blanche,White House
Quel quartier de Los Angeles est la capitale mondiale du cinéma ?|Hollywood
Quel pasteur a lancé « I have a dream » en 1963 ?|Martin Luther King*|Luther King,MLK
Quelle gorge géante le fleuve Colorado a-t-il creusée en Arizona ?|Le Grand Canyon|Grand Canyon,Grand Cañon
Quelle route mythique menait de Chicago aux plages de Santa Monica ?|La Route 66|Route 66,66
Quel ancien acteur de cinéma devient président en 1981 ?|Ronald Reagan*
Quel scandale pousse Richard Nixon à démissionner en 1974 ?|Le Watergate|Watergate
Quel futur président a rédigé l'essentiel de la Déclaration d'indépendance ?|Thomas Jefferson*
Quel est le plus petit État des États-Unis ?|Le Rhode Island|Rhode Island,Road Island
Dans quelle bataille de 1876 le général Custer est-il tué par les Sioux et les Cheyennes ?|Little Bighorn|Little Big Horn`, `
Quel bateau amène les Pères pèlerins d'Angleterre en 1620 ?|Le Mayflower|Mayflower
Dans quelle ville la Déclaration d'indépendance est-elle adoptée en 1776 ?|Philadelphie|Philadelphia
Quel général à barbe blanche dirigeait la principale armée sudiste ?|Robert E. Lee*|Robert Lee`] },
{ n: 'Le Japon', p: 1, l: [`
Avec quoi mange-t-on au Japon, à la place de la fourchette ?|Des baguettes|baguettes,baguette
Quel sport japonais oppose des lutteurs géants en pagne ?|Le sumo|sumo,sumotori
Quelle montagne en forme de cône est le plus haut sommet du Japon ?|Le mont Fuji|Fuji,mont Fuji,Fujiyama
Quelle centrale nucléaire japonaise est ravagée par un tsunami en 2011 ?|Fukushima
Quel mot japonais désigne tout ce qui est adorable et mignon ?|Kawaii|kawaï,kawai
Quel en-cas japonais est une boulette de riz en triangle entourée d'algue ?|L'onigiri|onigiri,onigiris
Quel artiste japonais a dessiné La Grande Vague de Kanagawa ?|Hokusai|Katsushika Hokusai
Quelle est la plus grande île du Japon ?|Honshu|Honshou
Quelle ère de modernisation du Japon commence en 1868 ?|L'ère Meiji|Meiji,ère Meiji
Quel seigneur de guerre, trahi en 1582, a commencé l'unification du Japon ?|Oda Nobunaga|Nobunaga,Nobunaga Oda`, `
Quel long vêtement traditionnel se ferme avec une large ceinture ?|Le kimono|kimono,yukata
Quel loisir né au Japon consiste à chanter en lisant les paroles sur un écran ?|Le karaoké|karaoké
Quel art japonais consiste à plier du papier ?|L'origami|origami
Quel arbre aux fleurs roses les Japonais viennent-ils admirer au printemps ?|Le cerisier|cerisier,cerisiers,sakura,cerisier du Japon
Comment s'appelle le train à grande vitesse japonais ?|Le Shinkansen|Shinkansen
Quelle ville aux nombreux temples a été la capitale du Japon pendant plus de mille ans ?|Kyoto
Combien de rônins vengent leur maître dans la plus célèbre histoire de samouraïs ?|47|quarante-sept,47 rônins,47 ronins
Quel théâtre japonais est joué par des hommes au maquillage spectaculaire ?|Le kabuki|kabuki
Quelle technique répare la vaisselle cassée avec de la poudre d'or ?|Le kintsugi|kintsugi
Quel écrivain japonais a signé Le Pavillon d'or ?|Yukio Mishima*`, `
Quel empereur régnait sur le Japon pendant la Seconde Guerre mondiale ?|Hirohito|Showa,empereur Showa
Dans quelle ancienne capitale des daims se promènent-ils en liberté parmi les temples ?|Nara
Quelle famille de shoguns a dirigé le Japon de 1603 à 1868 ?|Les Tokugawa|Tokugawa`] },
{ n: 'La peinture', p: 1, l: [`
Avec quel outil à poils étale-t-on la peinture sur la toile ?|Le pinceau|pinceau,brosse
Quelle couleur obtient-on en mélangeant du bleu et du jaune ?|Le vert|vert,verte
Quelles fleurs jaunes Vincent van Gogh a-t-il peintes dans un vase ?|Les tournesols|tournesols,tournesol
Comment appelle-t-on un tableau qui montre des fruits, des fleurs ou des objets ?|Une nature morte|nature morte,natures mortes
Quel peintre né à Albi est célèbre pour ses affiches du Moulin Rouge ?|Henri de Toulouse-Lautrec*|Lautrec
Quel artiste américain a peint des boîtes de soupe Campbell ?|Andy Warhol*
Quel peintre français est parti vivre et peindre à Tahiti ?|Paul Gauguin*
Quel maître italien du clair-obscur a fui Rome après avoir tué un homme ?|Le Caravage|Caravage,Caravaggio
Qui a peint Le Voyageur contemplant une mer de nuages ?|Caspar David Friedrich*
Qui a peint American Gothic, avec son fermier qui tient une fourche ?|Grant Wood*`, `
Sur quelle petite planche le peintre mélange-t-il ses couleurs ?|La palette|palette
Comment appelle-t-on un tableau où le peintre se représente lui-même ?|Un autoportrait|autoportrait
Sur quel support à trois pieds le peintre pose-t-il sa toile ?|Le chevalet|chevalet
Quel artiste de rue anonyme a peint La Petite Fille au ballon ?|Banksy|Bansky
Quelle grotte de Dordogne est célèbre pour ses taureaux préhistoriques ?|Lascaux|grotte de Lascaux
Comment s'appelle la peinture du dernier repas du Christ par Léonard de Vinci ?|La Cène|Cène,The Last Supper
Qui a peint La Naissance de Vénus, avec la déesse debout sur un coquillage ?|Sandro Botticelli*
Quel peintre néerlandais a signé La Ronde de nuit ?|Rembrandt|Rembrandt van Rijn
Quelle montagne de Provence Paul Cézanne a-t-il peinte des dizaines de fois ?|La Sainte-Victoire|Sainte-Victoire,montagne Sainte-Victoire
Qui a peint Les Époux Arnolfini ?|Jan van Eyck*|Van Eyck`, `
Quel peintre a décoré le plafond de l'Opéra Garnier en 1964 ?|Marc Chagall*
Quel peintre espagnol a représenté Saturne dévorant un de ses fils ?|Francisco de Goya*
Qui a peint Carré blanc sur fond blanc ?|Kasimir Malevitch*|Malevich`] },
{ n: 'La littérature', p: 1, l: [`
Dans la fable de La Fontaine, quel animal perd la course contre la tortue ?|Le lièvre|lièvre
Dans Le Petit Prince, quel animal demande à être apprivoisé ?|Le renard|renard
Quelle petite fille est exploitée par les Thénardier dans Les Misérables ?|Cosette
Quel héros de Cervantès se bat contre des moulins à vent ?|Don Quichotte*|Don Quixote,Don Quijote
Quel poète a écrit Les Fleurs du mal ?|Charles Baudelaire*
Quelle romancière anglaise a imaginé le savant Frankenstein et sa créature ?|Mary Shelley*
Quel écrivain raconte l'histoire d'un homme changé en insecte dans La Métamorphose ?|Franz Kafka*
Quel écrivain a reçu deux fois le prix Goncourt, sous deux noms différents ?|Romain Gary*|Émile Ajar,Ajar
Quel roman de Georges Perec est écrit sans la lettre « e » ?|La Disparition|Disparition
Quel écrivain russe a signé Le Maître et Marguerite ?|Mikhaïl Boulgakov*|Bulgakov`, `
Dans quel lieu peut-on emprunter des livres gratuitement ?|La bibliothèque|bibliothèque,médiathèque
Quel animal géant le capitaine Achab poursuit-il dans Moby Dick ?|Une baleine|baleine,baleine blanche,cachalot
Combien sont en réalité les trois mousquetaires d'Alexandre Dumas ?|4|4 mousquetaires
Quel naufragé inventé par Daniel Defoe survit seul sur une île déserte ?|Robinson Crusoé*|Robinson
Quel écrivain normand a signé Le Horla et Boule de suif ?|Guy de Maupassant*
Quel est le vrai nom de Molière ?|Jean-Baptiste Poquelin*
Quel poète a tiré au revolver sur Arthur Rimbaud ?|Paul Verlaine*
Qui a écrit En attendant Godot ?|Samuel Beckett*
Quelle écrivaine est la première femme élue à l'Académie française, en 1980 ?|Marguerite Yourcenar*
Quel est le vrai nom de Voltaire ?|François-Marie Arouet*`, `
Quelle écrivaine française reçoit le prix Nobel de littérature en 2022 ?|Annie Ernaux*
Quel écrivain né en Russie a signé Lolita ?|Vladimir Nabokov*
Quel écrivain argentin, devenu aveugle, a signé Fictions et L'Aleph ?|Jorge Luis Borges*`] },
{ n: 'Les contes de fées', p: 1, l: [`
Combien de petits cochons le grand méchant loup veut-il manger ?|3|3 petits cochons,3 cochons
Quel fruit empoisonné la reine offre-t-elle à Blanche-Neige ?|Une pomme|pomme
En quel oiseau se transforme le vilain petit canard ?|Un cygne|cygne,signe
Quelle formule ouvre la caverne d'Ali Baba ?|Sésame ouvre-toi|Sésame
Que perd la Petite Sirène en échange d'une paire de jambes ?|Sa voix|voix,langue,sa langue
De quel conte vient la phrase « Anne, ma sœur Anne, ne vois-tu rien venir » ?|Barbe-Bleue|La Barbe bleue,Barbe Bleue
Quelle sorcière russe habite une cabane montée sur des pattes de poule ?|Baba Yaga|Baba-Yaga
Quel lutin file de la paille en or et fait deviner son nom à la reine ?|Rumpelstiltskin|Nain Tracassin,Tracassin,Outroupistache,Rumpelstilzchen,Grigrigredinmenufretin
Dans le conte La Reine des neiges, quelle petite fille part sauver son ami Kay ?|Gerda
Quelle autrice a écrit la version la plus connue de La Belle et la Bête ?|Madame Leprince de Beaumont*|Leprince de Beaumont,Jeanne-Marie Leprince de Beaumont`, `
Quelle petite fille croise un loup en allant chez sa grand-mère ?|Le Petit Chaperon rouge|Petit Chaperon rouge,Chaperon rouge
Quelle princesse laisse pendre ses longs cheveux du haut d'une tour ?|Raiponce|Rapunzel
Que sème le Petit Poucet pour retrouver son chemin la première fois ?|Des cailloux|cailloux,caillou,petits cailloux,cailloux blancs,pierres
Quel légume caché sous vingt matelas trahit une vraie princesse ?|Un petit pois|petit pois,pois,petits pois
Combien d'années dort la Belle au bois dormant ?|100|100 ans,un siècle
Quels frères allemands ont recueilli Hansel et Gretel et Blanche-Neige ?|Les frères Grimm|Grimm,frères Grimm,Jacob et Wilhelm Grimm
Quel écrivain danois a imaginé La Petite Fille aux allumettes ?|Hans Christian Andersen*
Quelle conteuse sauve sa vie grâce à ses récits dans Les Mille et Une Nuits ?|Shéhérazade|Schéhérazade,Sherazade
Quel Italien a écrit Les Aventures de Pinocchio ?|Carlo Collodi*
Quel psychanalyste a écrit Psychanalyse des contes de fées ?|Bruno Bettelheim*`, `
Quel mot termine la formule : « Tire la chevillette, la bobinette… »|Cherra
Vers quelle ville allemande marchent un âne, un chien, un chat et un coq musiciens ?|Brême|Bremen,Breme
Sous quel titre Charles Perrault a-t-il publié ses contes en 1697 ?|Contes de ma mère l'Oye|ma mère l'Oye,Histoires ou contes du temps passé,Contes du temps passé`] },
{ n: 'Physique et chimie', p: 1, l: [`
Comment appelle-t-on l'eau quand elle est gelée ?|La glace|glace,glaçon,glaçons
Quel gaz gonfle les ballons de fête et donne une voix aiguë ?|L'hélium|hélium
Quel phénomène fait sécher le linge au soleil ?|L'évaporation|évaporation
En quelle unité mesure-t-on l'intensité d'un bruit ?|Le décibel|décibel,décibels,dB
Quel métal radioactif sert de combustible aux centrales nucléaires ?|L'uranium|uranium
Quel quatrième état de la matière trouve-t-on dans les éclairs et les étoiles ?|Le plasma|plasma
Quel effet explique que la sirène d'une ambulance change de son quand elle passe ?|L'effet Doppler|Doppler,effet Doppler
Combien d'éléments compte le tableau périodique depuis 2016 ?|118|118 éléments
Quel physicien allemand a découvert les rayons X ?|Wilhelm Röntgen*|Roentgen
Quelle physicienne a expliqué la fission nucléaire sans recevoir le prix Nobel ?|Lise Meitner*`, `
Quel objet attire le fer ?|Un aimant|aimant,aimants
À combien de degrés Celsius l'eau gèle-t-elle ?|0|zéro,0 degré,zéro degré,0 °C,0 degrés
Quel instrument permet de voir les cellules et les microbes ?|Le microscope|microscope
Quelle est la formule du gaz qui fait les bulles des sodas ?|CO2|C02,dioxyde de carbone,gaz carbonique
Quel élément chimique compose à la fois le diamant et la mine des crayons ?|Le carbone|carbone,C
Quel chimiste aurait dit « Rien ne se perd, rien ne se crée, tout se transforme » ?|Antoine Lavoisier*
Quel alliage obtient-on en mélangeant du cuivre et de l'étain ?|Le bronze|bronze
À combien de degrés Celsius se situe environ le zéro absolu ?|-273|-273 degrés,-273.15,moins 273,moins 273 degrés,-273 °C,-273.15 degrés,-273.15 °C
Quel savant italien a donné son nom au nombre de particules contenues dans une mole ?|Amedeo Avogadro*
Quel physicien danois a proposé un célèbre modèle de l'atome en 1913 ?|Niels Bohr*`, `
Quelles particules minuscules composent les protons et les neutrons ?|Les quarks|quarks,quark
Quel est le symbole chimique du mercure ?|Hg
Quel élément chimique a pour symbole Sb ?|L'antimoine|antimoine`] },
{ n: 'Les océans', p: 1, l: [`
Qu'est-ce qui donne son goût à l'eau de mer ?|Le sel|sel
Quel animal marin était Flipper, le héros de la série télé ?|Un dauphin|dauphin,dauphins,grand dauphin
Dans quel océan le Titanic a-t-il coulé ?|L'Atlantique|Atlantique,océan Atlantique,Atlantique Nord
De quelle matière est fait le « septième continent » qui flotte dans le Pacifique ?|Le plastique|plastique,plastiques,déchets plastiques,plastic
En quelle unité mesure-t-on la vitesse d'un bateau ?|Le nœud|nœud,nœuds,noeud,noeuds
De quelles minuscules crevettes se nourrit la baleine bleue ?|Le krill|krill
Quel réalisateur est descendu seul au fond de la fosse des Mariannes en 2012 ?|James Cameron*
Quelle mer sans rivage, au milieu de l'Atlantique, est couverte d'algues ?|La mer des Sargasses|Sargasses,mer des Sargasses
Quel poisson, qu'on croyait disparu avec les dinosaures, est repêché en 1938 ?|Le cœlacanthe|cœlacanthe,coelacanthe
Quelle est la fosse la plus profonde de l'océan Atlantique ?|La fosse de Porto Rico|Porto Rico,fosse de Porto Rico,Puerto Rico`, `
Quel animal à pinces marche de côté sur la plage ?|Le crabe|crabe,crabes
Combien de bras possède une pieuvre ?|8|8 bras
Quel animal noir et blanc est la star de Sauvez Willy ?|L'orque|orque,épaulard
Quel commandant au bonnet rouge a exploré les mers à bord de la Calypso ?|Jacques-Yves Cousteau*|Cousto
Quel astre est le principal responsable des marées ?|La Lune|Lune
Quelle course à la voile fait le tour du monde en solitaire depuis Les Sables-d'Olonne ?|Le Vendée Globe|Vendée Globe
Quel grand courant chaud part du golfe du Mexique vers l'Europe ?|Le Gulf Stream|Gulf Stream
Comment s'appelle le point de l'océan le plus éloigné de toute terre ?|Le point Nemo|Nemo,point Nemo
Combien de mètres mesure un mille marin ?|1852|1852 m,1 852 m,1852 mètres,1 852 mètres
Quel Suisse atteint le fond de la fosse des Mariannes en 1960 à bord du Trieste ?|Jacques Piccard*`, `
Quel est le plus grand poisson du monde ?|Le requin-baleine|requin-baleine,requin baleine
Comment appelle-t-on les cheminées sous-marines qui crachent une eau sombre et brûlante ?|Les fumeurs noirs|fumeurs noirs,fumeur noir,sources hydrothermales,source hydrothermale
Quel navire britannique fait le tour du monde de 1872 à 1876 pour étudier les mers ?|Le Challenger|Challenger,HMS Challenger`] },
{ n: 'Volcans et météo', p: 1, l: [`
Quelle matière rouge et brûlante coule d'un volcan en éruption ?|La lave|lave,magma
Quel bruit entend-on juste après avoir vu un éclair ?|Le tonnerre|tonnerre,coup de tonnerre
Quelles lumières vertes dansent dans le ciel du Grand Nord ?|Les aurores boréales|aurores boréales,aurore boréale,aurores polaires,aurore polaire
Quelle roche volcanique flotte sur l'eau et sert à adoucir les pieds ?|La pierre ponce|ponce,pierre ponce
Quel volcan domine la ville de Catane, en Sicile ?|L'Etna|Etna
Quel nom porte un cyclone en Asie de l'Est ?|Un typhon|typhon,typhons
Quel volcan détruit la ville de Saint-Pierre, en Martinique, en 1902 ?|La montagne Pelée|Pelée,montagne Pelée,mont Pelé
Quel volcan indonésien explose en 1883 dans un bruit entendu à des milliers de kilomètres ?|Le Krakatoa|Krakatoa,Krakatau
Quelle ligne relie les points de même pression sur une carte météo ?|Une isobare|isobare,isobares
Quel volcan a provoqué « l'année sans été » de 1816 ?|Le Tambora|Tambora,mont Tambora`, `
Quel objet ouvre-t-on au-dessus de sa tête quand il pleut ?|Un parapluie|parapluie
Combien de couleurs compte l'arc-en-ciel, selon la tradition ?|7|7 couleurs
Comment appelle-t-on les billes de glace qui tombent du ciel ?|La grêle|grêle,grêlons,grêlon
Quelle célèbre échelle mesure la force des tremblements de terre ?|L'échelle de Richter|Richter,échelle de Richter,Ritcher
Quel ouragan a dévasté La Nouvelle-Orléans en 2005 ?|Katrina
Quelle présentatrice a annoncé la météo sur TF1 pendant plus de trente ans ?|Évelyne Dhéliat*
Quel vent chaud du Sahara apporte parfois du sable jusqu'en Europe ?|Le sirocco|sirocco,siroco
Quel nuage géant en forme d'enclume apporte les orages ?|Le cumulonimbus|cumulonimbus
Quelle base soviétique de l'Antarctique a relevé une température de -89,2 °C en 1983 ?|Vostok|base Vostok
Quel couple de volcanologues alsaciens meurt pendant une éruption au Japon en 1991 ?|Katia et Maurice Krafft*|Maurice et Katia Krafft`, `
Quelle échelle, de 0 à 12, mesure la force du vent ?|L'échelle de Beaufort|Beaufort,échelle de Beaufort
Quel volcan d'Hawaï est resté en éruption presque sans arrêt de 1983 à 2018 ?|Le Kilauea|Kilauea
Quel volcan des Philippines a légèrement refroidi la planète après son éruption de 1991 ?|Le Pinatubo|Pinatubo`] },
{ n: 'Les Vikings', p: 1, l: [`
Que porte un casque de Viking dans les dessins animés, mais pas dans la réalité ?|Des cornes|cornes,corne
Quelle arme à manche et à lame large les Vikings brandissaient-ils au combat ?|La hache|hache
Quel dieu borgne règne sur les dieux nordiques ?|Odin
Quelle région française doit son nom aux « hommes du Nord » ?|La Normandie|Normandie
Quelle technologie sans fil porte le surnom d'un roi danois, « Dent bleue » ?|Le Bluetooth|Bluetooth
Comment s'appelle la fin du monde dans la mythologie nordique ?|Le Ragnarök|Ragnarök,Ragnarok
Quel arbre géant relie les neuf mondes de la mythologie nordique ?|Yggdrasil|Yggdrasill
Comment s'appelle le cheval à huit pattes de la mythologie nordique ?|Sleipnir
Quel monastère anglais les Vikings pillent-ils en 793 ?|Lindisfarne
Quelle bataille de 1066 met fin aux grandes invasions vikings en Angleterre ?|Stamford Bridge|Stamford,pont de Stamford,Stanford Bridge`, `
Quel nom donne-t-on au long bateau viking à tête de dragon ?|Le drakkar|drakkar,drakar
De quelle région du nord de l'Europe venaient les Vikings ?|La Scandinavie|Scandinavie
Dans le film d'animation Dragons, quel jeune Viking devient l'ami de Krokmou ?|Harold|Hiccup
Quel palais accueille les guerriers morts au combat ?|Le Valhalla|Valhalla,Walhalla
Quelle boisson alcoolisée au miel buvaient les Vikings ?|L'hydromel|hydromel
Quelle immense île glacée Erik le Rouge a-t-il baptisée « terre verte » ?|Le Groenland|Groenland,Greenland
Quels guerriers en transe combattaient vêtus de peaux d'ours ?|Les berserkers|berserkers,berserker,berserk
Quel explorateur viking a atteint l'Amérique vers l'an 1000 ?|Leif Erikson*|Leif Eriksson,Leif
Avec quel chef viking le roi Charles le Simple passe-t-il un traité en 911 ?|Rollon|Rollo
Quel site du Canada a livré les restes d'un village viking ?|L'Anse aux Meadows|Anse aux Meadows`, `
Quel loup géant, enchaîné par les dieux, doit se libérer à la fin du monde ?|Fenrir|Fenris
Quel nom les Vikings donnaient-ils à la ville anglaise de York ?|Jorvik|Jórvík
Quel Islandais du XIIIe siècle a écrit l'Edda en prose ?|Snorri Sturluson*|Snorri`] },
{ n: 'L\'automobile', p: 1, l: [`
Que tourne le conducteur pour diriger sa voiture ?|Le volant|volant
Quel film de Pixar a pour héros la voiture Flash McQueen ?|Cars
Quelle marque française a pour logo deux chevrons ?|Citroën
Quelle petite voiture anglaise conduit Mister Bean ?|Une Mini|Mini,Austin Mini,Mini Cooper
De quel pays vient la marque Dacia ?|La Roumanie|Roumanie
Quel ingénieur allemand a donné son nom à un moteur et à un carburant ?|Rudolf Diesel*
Quelle marque milanaise a une croix et un serpent dans son logo ?|Alfa Romeo|Alfa,Alpha,Alpha Romeo
Quelle petite voiture à carrosserie en plastique roulait en Allemagne de l'Est ?|La Trabant|Trabant,Trabi
Quel ingénieur français a construit un chariot à vapeur vers 1770 ?|Joseph Cugnot*|Nicolas Joseph Cugnot
Quel designer italien a dessiné la première Golf et la DeLorean ?|Giorgetto Giugiaro*`, `
Sur quelle pédale appuie-t-on pour s'arrêter ?|Le frein|frein,pédale de frein
Quelle marque a pour logo une étoile à trois branches ?|Mercedes|Mercedes-Benz
Quelle marque italienne de voitures de sport a pour logo un taureau ?|Lamborghini|Lambo
Quelle voiture populaire au toit en toile est surnommée « la deudeuche » ?|La 2 CV|2CV,2 chevaux,deuche,Citroën 2CV
Quelle marque allemande fabrique la célèbre 911 ?|Porsche
Quelle marque allemande a un nom qui veut dire « voiture du peuple » ?|Volkswagen|VW
Quelle voiture de plage française, à carrosserie en plastique, sort en 1968 ?|La Méhari|Méhari
Quelle marque a inventé la ceinture de sécurité à trois points en 1959 ?|Volvo
Quel ingénieur allemand fait breveter la première voiture à essence en 1886 ?|Carl Benz*|Karl Benz
Quelle voiture électrique d'un pilote belge dépasse la première les 100 km/h, en 1899 ?|La Jamais contente|Jamais contente`, `
Quelle marque de voitures de luxe est née à Molsheim, en Alsace ?|Bugatti
Quel modèle de cabriolet Peugeot conduit le lieutenant Columbo ?|La 403|403,Peugeot 403
Quel constructeur américain, héros d'un film de Coppola, lance sa voiture en 1948 ?|Preston Tucker*`] },
{ n: 'Avions et trains', p: 1, l: [`
Sur quoi roulent les trains ?|Des rails|rails,rail,voie ferrée,voies ferrées,chemin de fer
Quel engin volant décolle à la verticale grâce à son grand rotor ?|L'hélicoptère|hélicoptère,hélico
Quel train relie Paris à Londres en passant sous la Manche ?|L'Eurostar|Eurostar
Quel général a donné son nom à l'aéroport de Roissy ?|Charles de Gaulle|de Gaulle,général de Gaulle,CDG
Quel train de luxe est le décor d'un célèbre crime d'Agatha Christie ?|L'Orient-Express|Orient-Express,Orient Express
Quel aviateur a donné son nom à un tournoi de tennis ?|Roland Garros*
Quelle aviatrice américaine disparaît dans le Pacifique en 1937 ?|Amelia Earhart*
Quel pilote d'essai américain franchit le mur du son en 1947 ?|Chuck Yeager*|Yaeger,Chuck Yaeger
Dans quelle gare parisienne une locomotive a-t-elle traversé la façade en 1895 ?|La gare Montparnasse|Montparnasse,gare Montparnasse
Quel pilote de l'Aéropostale survit à cinq jours de marche dans les Andes en 1930 ?|Henri Guillaumet*`, `
Dans quel lieu les avions décollent-ils et atterrissent-ils ?|L'aéroport|aéroport,aérodrome,piste
Quel train rapide français entre en service entre Paris et Lyon en 1981 ?|Le TGV|TGV,train à grande vitesse
Quel enregistreur, en réalité orange, cherche-t-on après un accident d'avion ?|La boîte noire|boîte noire,boîtes noires
Quel avion supersonique reliait Paris à New York en moins de quatre heures ?|Le Concorde|Concorde
Quel avion de ligne géant a deux étages complets de passagers ?|L'A380|A380,Airbus A380,Airbus 380,380
Quel train légendaire relie Moscou à Vladivostok ?|Le Transsibérien|Transsibérien
Qui traverse la Manche en avion pour la première fois, en 1909 ?|Louis Blériot*
Quel nom portait l'avion qui a largué la bombe atomique sur Hiroshima ?|Enola Gay
Quelle locomotive de Stephenson remporte le concours de Rainhill en 1829 ?|La Rocket|Rocket,The Rocket,la Fusée
À combien de km/h a roulé le train français qui a battu le record du monde en 2007 ?|574|575,574.8,574 km/h,575 km/h,574.8 km/h,574 km,575 km`, `
Quel surnom coloré portait le pilote allemand Manfred von Richthofen ?|Le Baron rouge|Baron rouge,Red Baron
Quelle compagnie aérienne belge a fait faillite en 2001 ?|La Sabena|Sabena
Quel avion-cargo géant, unique au monde, est détruit en Ukraine en 2022 ?|L'Antonov An-225|Antonov,An-225,Antonov 225,Mriya`] },
{ n: 'La langue française', p: 1, l: [`
Combien de lettres compte l'alphabet français ?|26|vingt-six,26 lettres
Quel signe accroche-t-on sous le c de « garçon » ?|La cédille|cédille
Quelle lettre est la plus utilisée en français ?|E|la lettre E,lettre E
Comment les Québécois disent-ils « week-end » ?|Fin de semaine|la fin de semaine
Comment appelle-t-on un mot qui se lit dans les deux sens, comme « kayak » ?|Un palindrome|palindrome
Quelle figure de style réunit deux mots contraires, comme « un silence assourdissant » ?|L'oxymore|oxymore,oxymoron
Combien de fauteuils compte l'Académie française ?|40|quarante,40 fauteuils
Quel instrument de musique est masculin au singulier et féminin au pluriel ?|L'orgue|orgue,orgues
Dans quelle ville François Ier impose-t-il le français dans les actes officiels, en 1539 ?|Villers-Cotterêts|Villers Cotterêts
Quel grammairien belge a écrit Le Bon Usage ?|Maurice Grevisse*`, `
Quel est le pluriel de « cheval » ?|Chevaux|des chevaux
Quel signe de ponctuation termine une question ?|Le point d'interrogation|point d'interrogation,interrogation
De quelle langue ancienne vient la plus grande partie des mots français ?|Le latin|latin
À quel temps est conjugué « je mangeais » ?|L'imparfait|imparfait,imparfait de l'indicatif
Quel mot désigne une répétition inutile, comme « monter en haut » ?|Un pléonasme|pléonasme,redondance,tautologie
Quel journaliste faisait plancher la France sur ses dictées télévisées ?|Bernard Pivot*
De quelle langue viennent les mots « algèbre », « alcool » et « zéro » ?|L'arabe|arabe
Comment appelle-t-on une phrase qui contient toutes les lettres de l'alphabet ?|Un pangramme|pangramme
Quel lexicographe du XIXe siècle a laissé un célèbre Dictionnaire de la langue française ?|Émile Littré*
Quel mot désigne une faute de liaison, comme « c'est pas-t-à moi » ?|Un pataquès|pataquès,cuir`, `
Quel jeu de mots coquin consiste à échanger des sons dans une phrase ?|La contrepèterie|contrepèterie,contrepet
Quel poète publie Défense et illustration de la langue française en 1549 ?|Joachim du Bellay*|du Bellay
Quel mot savant désigne un mot qu'on ne rencontre qu'une seule fois dans les textes ?|Un hapax|hapax,hapax legomenon`] },
{ n: 'Proverbes et expressions', p: 1, l: [`
Complète le proverbe : « Qui vole un œuf vole un… »|Bœuf|boeuf,un bœuf
Dans quel fruit tombe-t-on quand on s'évanouit ?|Les pommes|pommes,pomme,dans les pommes
Complète le proverbe : « Qui sème le vent récolte la… »|Tempête|la tempête
Quel animal noie-t-on quand on évite de répondre à une question ?|Le poisson|poisson
Complète l'expression : « Découvrir le pot aux… »|Roses|aux roses
Quelle épée est suspendue au-dessus de celui qui vit sous la menace ?|L'épée de Damoclès|Damoclès
Complète l'expression : « Séparer le bon grain de l'… »|Ivraie|l'ivraie
Complète l'expression : « Tomber de Charybde en… »|Scylla|Scilla,Sylla
Quel coup inattendu doit son nom à un duel de 1547 ?|Le coup de Jarnac|Jarnac,coup de Jarnac
Complète l'expression : « Passer sous les fourches… »|Caudines|fourches caudines`, `
Complète le proverbe : « Après la pluie, le beau… »|Temps|beau temps
Quel animal a-t-on dans la gorge quand on est enroué ?|Un chat|chat
Complète l'expression : « C'est l'hôpital qui se moque de la… »|Charité|la charité
Complète le proverbe : « Les cordonniers sont les plus mal… »|Chaussés|chaussé
Quel animal peigne-t-on quand on perd son temps à ne rien faire ?|La girafe|girafe
Complète le proverbe : « Faute de grives, on mange des… »|Merles|merle
Complète le proverbe : « À père avare, fils… »|Prodigue|fils prodigue
Complète l'expression : « Habiter au diable… »|Vauvert|diable Vauvert,vert,au diable vert
Complète l'expression : « Nettoyer les écuries d'… »|Augias|écuries d'Augias,Ogias
Complète l'expression : « Vouer quelqu'un aux… »|Gémonies|aux gémonies`, `
À quelles calendes renvoie-t-on ce qu'on ne fera jamais ?|Les calendes grecques|grecques,calendes grecques
Quel tonneau sans fond symbolise un travail qui n'en finit jamais ?|Le tonneau des Danaïdes|Danaïdes,tonneau des Danaïdes
Complète l'expression : « Ça tombe comme à… »|Gravelotte|à Gravelotte`] },
{ n: 'Paris', p: 1, l: [`
Quel oiseau gris envahit les places et les trottoirs de Paris ?|Le pigeon|pigeon,pigeons
Complète le célèbre surnom de Paris : « la Ville… »|Lumière|Lumières,Ville Lumière,Ville des Lumières
Quel cabaret de Pigalle est célèbre pour son french cancan ?|Le Moulin Rouge|Moulin Rouge
Quelles galeries souterraines abritent les ossements de millions de Parisiens ?|Les catacombes|catacombes,catacombe
Quel pont est le plus vieux de Paris, malgré son nom ?|Le Pont-Neuf|Pont-Neuf,Pont Neuf
Quel baron a transformé Paris sous Napoléon III ?|Georges Eugène Haussmann*|baron Haussmann,Haussman,Georges Haussmann
Quelle place aux façades de briques rouges se trouve au cœur du Marais ?|La place des Vosges|Vosges,place des Vosges
Quelle ancienne prison de l'île de la Cité a enfermé Marie-Antoinette ?|La Conciergerie|Conciergerie
Quelle rivière parisienne coule cachée sous les rues ?|La Bièvre|Bièvre
Quel architecte danois a dessiné la Grande Arche, inaugurée en 1989 ?|Johan Otto von Spreckelsen*|von Spreckelsen`, `
Quel parc d'attractions de Mickey se trouve à l'est de Paris ?|Disneyland|Disneyland Paris,Disney,Eurodisney,Euro Disney
Sur quelle butte se dresse la basilique du Sacré-Cœur ?|Montmartre|butte Montmartre
Quel quartier d'affaires aligne ses gratte-ciel à l'ouest de Paris ?|La Défense|Défense
Quelle tour de 59 étages, inaugurée en 1973, domine la rive gauche ?|La tour Montparnasse|Montparnasse,tour Montparnasse
Dans quel jardin parisien se trouve le Sénat ?|Le jardin du Luxembourg|Luxembourg,jardin du Luxembourg,Luco
Dans quel cimetière parisien se trouve la tombe de Jim Morrison ?|Le Père-Lachaise|Père-Lachaise,cimetière du Père-Lachaise
Quelle ligne de métro roule sans conducteur depuis son ouverture en 1998 ?|La ligne 14|14,ligne 14
Quelle est la devise latine de Paris ?|Fluctuat nec mergitur|fluctuat
Qui a dessiné les célèbres entrées Art nouveau du métro ?|Hector Guimard*
Quelle ruelle minuscule du Quartier latin porte un nom de félin ?|La rue du Chat-qui-Pêche|Chat-qui-Pêche,rue du Chat-qui-Pêche`, `
En quelle année ouvre la première ligne de métro ?|1900|en 1900
Quel édifice Saint Louis fait-il bâtir pour abriter la couronne d'épines ?|La Sainte-Chapelle|Sainte-Chapelle
Quel mur, détesté des habitants, entourait Paris à la fin de l'Ancien Régime ?|Le mur des Fermiers généraux|mur des Fermiers généraux,Fermiers généraux`] },
{ n: 'Les monuments du monde', p: 1, l: [`
Que brandit la statue de la Liberté dans sa main levée ?|Une torche|torche,flambeau,flamme
Dans quel palais de Londres habitait la reine Elizabeth II ?|Buckingham Palace|Buckingham,palais de Buckingham
Dans quelle ville un opéra ressemble-t-il à des voiles de bateau ?|Sydney|Sidney
Quel cercle de pierres géantes se dresse dans le sud de l'Angleterre ?|Stonehenge
Quelle cité taillée dans la roche, en Jordanie, apparaît dans Indiana Jones ?|Pétra
Quelle ancienne basilique, transformée en mosquée, domine Istanbul ?|Sainte-Sophie|Ste Sophie,Hagia Sophia,Ayasofya
Dans quelle ville basque se trouve un musée Guggenheim couvert de titane ?|Bilbao
Quel immense palais des dalaï-lamas domine Lhassa, au Tibet ?|Le Potala|Potala,palais du Potala
Quelle ville d'Éthiopie est célèbre pour ses églises creusées dans la roche ?|Lalibela
Quel site de Turquie est souvent décrit comme le plus vieux temple du monde ?|Göbekli Tepe|Göbekli`, `
Quel objet les amoureux accrochaient-ils par milliers au pont des Arts, à Paris ?|Un cadenas|cadenas,des cadenas
Dans quel minuscule État se dresse la basilique Saint-Pierre ?|Le Vatican|Vatican,Cité du Vatican
Quel mausolée de marbre blanc un empereur indien a-t-il fait bâtir pour son épouse ?|Le Taj Mahal|Taj Mahal
Sur quelle colline d'Athènes se dresse le Parthénon ?|L'Acropole|Acropole
Quel pont à deux tours s'ouvre pour laisser passer les bateaux à Londres ?|Tower Bridge|Le Tower Bridge,pont de la Tour
Quelles tours jumelles dominent Kuala Lumpur, en Malaisie ?|Les tours Petronas|Petronas,tours Petronas
Quel palais de Grenade est le chef-d'œuvre de l'art arabe en Espagne ?|L'Alhambra|Alhambra,palais de l'Alhambra
Quelle ville du Mali possède la plus grande mosquée en terre crue du monde ?|Djenné|Djenne,Jenné
Quel temple bouddhiste géant se trouve sur l'île de Java ?|Borobudur|Borobodur
Quelle forteresse du Sri Lanka est perchée au sommet d'un énorme rocher ?|Sigiriya|rocher du Lion`, `
Quel château de Bavière a inspiré celui de La Belle au bois dormant chez Disney ?|Neuschwanstein|château de Neuschwanstein
Quelle cité antique de Syrie avait pour reine Zénobie ?|Palmyre|Palmyra
Quelle statue géante de 182 mètres l'Inde a-t-elle inaugurée en 2018 ?|La statue de l'Unité|Unité,statue de l'Unité,Statue of Unity`] },
{ n: 'La Formule 1', p: 1, l: [`
De quelle couleur sont traditionnellement les Ferrari de course ?|Rouge|rouges
Quelle marque de boisson énergisante a lancé son écurie de Formule 1 en 2005 ?|Red Bull|Redbull
Quel Britannique décroche son septième titre de champion du monde en 2020 ?|Lewis Hamilton*|Lewis
Quel champion brésilien est mort au volant à Imola en 1994 ?|Ayrton Senna*
Quel pilote monégasque arrive chez Ferrari en 2019 ?|Charles Leclerc*
Quel circuit belge est célèbre pour son virage du Raidillon ?|Spa-Francorchamps|Spa,Francorchamps
Quel Finlandais, champion en 2007, est surnommé « Iceman » ?|Kimi Räikkönen*|Kimi
Quel Argentin a été cinq fois champion du monde dans les années 1950 ?|Juan Manuel Fangio*
Quelle écurie fait courir une voiture à six roues en 1976 ?|Tyrrell|Tyrel,Tyrell
Quelle Italienne marque un demi-point au Grand Prix d'Espagne 1975 ?|Lella Lombardi*`, `
Quel drapeau agite-t-on à l'arrivée d'une course ?|Le drapeau à damier|damier,drapeau à damier,noir et blanc,drapeau noir et blanc
Dans quelle principauté les pilotes frôlent-ils les rails au bord du port ?|Monaco|Monte-Carlo
Comment appelle-t-on la première place sur la grille de départ ?|La pole position|pole position,pole
Quel Néerlandais devient champion du monde pour la première fois en 2021 ?|Max Verstappen*
Quel Français a été quatre fois champion du monde ?|Alain Prost*
Quelle pièce en forme d'arceau protège la tête des pilotes depuis 2018 ?|Le halo|halo
Quel circuit italien est surnommé « le temple de la vitesse » ?|Monza
Quel Québécois, fils d'un célèbre pilote, est champion du monde en 1997 ?|Jacques Villeneuve*
Quelle écurie gagne le titre en 2009 lors de son unique saison ?|Brawn GP|Brawn
Qui est le tout premier champion du monde, en 1950 ?|Giuseppe Farina*|Nino Farina`, `
Sur quel circuit anglais se court le premier Grand Prix du championnat du monde, en 1950 ?|Silverstone
Quel pilote autrichien est sacré champion du monde à titre posthume en 1970 ?|Jochen Rindt*
Quel ingénieur anglais a fondé l'écurie Lotus ?|Colin Chapman*`] },
{ n: 'Les années 80', p: 2, l: [`
Quel casse-tête à six faces colorées rend fou tout le monde au début des années 80 ?|Le Rubik's Cube|Rubik's Cube,Rubiks Cube,Rubik Cube,Rubik's,Rubik
Quel extraterrestre au doigt lumineux veut « téléphoner maison » en 1982 ?|E.T.|ET,E.T. l'extra-terrestre,ET l'extraterrestre
Quel baladeur à cassettes de Sony se glisse dans toutes les poches ?|Le Walkman|Walkman
Quel petit écran prêté par les PTT permet de taper le 3615 ?|Le Minitel|Minitel
Comment s'appelle la voiture noire qui parle à Michael Knight dans K 2000 ?|KITT|K.I.T.T.,Kit
Quelle navette américaine explose 73 secondes après son décollage en 1986 ?|Challenger|navette Challenger
Quel duo français chante « Marcia Baïla » ?|Les Rita Mitsouko|Rita Mitsouko
Quel catcheur français géant affronte Hulk Hogan à WrestleMania III en 1987 ?|André the Giant|André le Géant,André Roussimoff,Roussimoff,le Géant Ferré,Géant Ferré
Quel navire de Greenpeace est coulé par les services secrets français en 1985 ?|Le Rainbow Warrior|Rainbow Warrior
Qui chante « Confidence pour confidence » en 1981 ?|Jean Schultheis*`, `
Quel objet rembobinait-on avec un stylo pour réécouter sa musique ?|La cassette|cassette,K7,cassette audio,une cassette
Quelle animatrice de Récré A2 part en 1987 lancer son « Club » sur TF1 ?|Dorothée
Quelles créatures ne faut-il surtout pas nourrir après minuit ?|Les Gremlins|Gremlins,Gremlin,Mogwai,les Mogwais,Gizmo
Dans quel film de 1986 Tom Cruise pilote-t-il un avion de chasse ?|Top Gun
Quel tennisman français gagne Roland-Garros en 1983 ?|Yannick Noah*
Quelle chaîne cryptée débarque à la télé française en novembre 1984 ?|Canal+|Canal Plus,Canal
Quel chanteur meurt en hélicoptère pendant le Paris-Dakar 1986 ?|Daniel Balavoine*
Quelle Belge de 13 ans gagne l'Eurovision 1986 avec « J'aime la vie » ?|Sandra Kim*
Quel concert géant de juillet 1985 se joue à la fois à Londres et à Philadelphie ?|Live Aid|Le Live Aid
Quel groupe britannique chante « Such a Shame » et « It's My Life » ?|Talk Talk`, `
Comment s'appelle He-Man dans la version française des Maîtres de l'univers ?|Musclor
Qui chante le générique français des Chevaliers du Zodiaque ?|Bernard Minet*
Quel groupe autrichien chante « Live Is Life » en 1985 ?|Opus`] },
{ n: 'Les années 90', p: 2, l: [`
Quelles cartes japonaises à collectionner envahissent les cours de récré en 1999 ?|Les Pokémon|Pokémon,cartes Pokémon,Pokemon
Quelles cinq Anglaises chantent « Wannabe » en 1996 ?|Les Spice Girls|Spice Girls
Quel petit animal virtuel japonais fallait-il nourrir dans son œuf en plastique ?|Le Tamagotchi|Tamagotchi
Quelle série montre des sauveteurs en maillot rouge qui courent au ralenti ?|Alerte à Malibu|Baywatch
Quelle brebis née en 1996 est le premier mammifère cloné à partir d'une cellule adulte ?|Dolly
Quel enfant de quatre ans cartonne en 1992 avec « Dur dur d'être bébé ! » ?|Jordy|Jordy Lemoine
Comment s'appelle le coq bleu, mascotte de la Coupe du monde 1998 ?|Footix
Quelle encyclopédie de Microsoft, vendue sur CD-ROM, servait à faire ses exposés ?|Encarta|Microsoft Encarta
Qui chante « What Is Love » en 1993 ?|Haddaway
Quel pager de France Télécom fait bipper la poche des ados à partir de 1995 ?|Le Tatoo|Tatoo,Tattoo`, `
À quel jeu faisait-on grandir un serpent sur son vieux Nokia ?|Snake|Le Snake,Serpent
Quelle princesse meurt dans un accident de voiture à Paris en 1997 ?|Diana|Lady Di,Lady Diana,Diana Spencer
Quel tunnel relie la France et l'Angleterre depuis 1994 ?|Le tunnel sous la Manche|tunnel sous la Manche,Eurotunnel,tunnel de la Manche,Manche
Quelles rondelles en carton retournait-on à la récré avec un « kini » ?|Les pogs|pogs,pog
Quel boxeur mord l'oreille d'Evander Holyfield en plein combat en 1997 ?|Mike Tyson*
Quel groupe chante « Barbie Girl » en 1997 ?|Aqua
Quel boys band français chante « Partir un jour » ?|2Be3|2 Be 3,To be three
Quel duo espagnol fait danser le monde entier avec la Macarena ?|Los del Río|Los del Rio
Quel pays se sépare en deux à l'amiable le 1er janvier 1993 ?|La Tchécoslovaquie|Tchécoslovaquie
Quel groupe chante « The Rhythm of the Night » en 1993 ?|Corona`, `
Dans quel jeu vidéo de 1995 des vers de terre s'entretuent-ils au bazooka ?|Worms
Quelle sitcom américaine suit Zack, Kelly et Screech au lycée Bayside ?|Sauvés par le gong|Sauvé par le gong,Saved by the Bell
Quel couturier annonce que la station Mir va s'écraser sur Paris en août 1999 ?|Paco Rabanne*`] },
{ n: 'Bonbons et gâteaux', p: 2, l: [`
Quel œuf en chocolat cache un jouet dans une capsule jaune ?|Le Kinder Surprise|Kinder Surprise,Kinder,œuf Kinder,Kinder œuf
Quelle marque de bonbons a pour mascotte un ours jaune au ruban rouge ?|Haribo
Quel chewing-gum rose français cachait un tatouage à lécher dans son emballage ?|Malabar|Le Malabar
Quelle tarte aux pommes caramélisée se cuit à l'envers ?|La tarte Tatin|tarte Tatin,Tatin
Quel petit gâteau bordelais au rhum et à la vanille a une croûte caramélisée ?|Le canelé|canelé,cannelé,canelés,cannelés
Sous quel nom vendait-on le Twix en France jusqu'en 1991 ?|Raider
Quelle marque de sucettes a un logo dessiné par Salvador Dalí ?|Chupa Chups
Quel bonbon belge violet en forme de cône cache un cœur de sirop ?|Le cuberdon|cuberdon,cuberdons,nez de Gand,neuzeke,chapeau de curé,chapeau-de-curé
Quel agrume parfume les petits bonbons carrés et dorés de Nancy ?|La bergamote|bergamote
Quelle sucette tout en longueur est la spécialité de Quiberon ?|La niniche|niniche,niniches`, `
Quelle confiserie de fête foraine ressemble à un nuage de sucre rose ?|La barbe à papa|barbe à papa
Quel caramel tout en longueur cache une blague dans son papier ?|Le Carambar|Carambar
Quel biscuit belge à la cannelle accompagne souvent le café ?|Le spéculoos|spéculoos,speculoos,spéculos,speculos
Quelle confiserie au miel et aux amandes fait la gloire de Montélimar ?|Le nougat|nougat
Quel biscuit rectangulaire de LU a quatre « oreilles » aux coins ?|Le Petit Beurre|Petit Beurre,Petit-Beurre,Véritable Petit Beurre,Petit LU
De quelle ville du Nord viennent les « bêtises », bonbons à la menthe ?|Cambrai
Quel gâteau garni de petits choux caramélisés porte le nom du patron des boulangers ?|Le saint-honoré|saint-honoré,saint honoré,st honoré
Quel dessert meringué couvert de fruits porte le nom d'une ballerine russe ?|La pavlova|pavlova
Quelle ville de la Meuse se dit capitale de la madeleine ?|Commercy
Quel nom se cache derrière le deuxième M de M&M's, après Mars ?|Murrie|Bruce Murrie`, `
Quel gâteau viennois au chocolat cache une couche de confiture d'abricot ?|La Sachertorte|Sachertorte,Sacher Torte,Sacher,tarte Sacher,gâteau Sacher
Quel bonbon rayé de Carpentras a la forme d'une petite pyramide ?|Le berlingot|berlingot,berlingots
Quelle confiserie bleue d'Angers imite la pierre des toits ?|Le quernon d'ardoise|quernon d'ardoise,quernon,quernons,quernons d'ardoise`] },
{ n: 'Le petit-déjeuner', p: 2, l: [`
Quel liquide blanc verse-t-on sur ses céréales ?|Le lait|lait,du lait
Comment appelle-t-on un pain au chocolat à Bordeaux ou à Toulouse ?|Une chocolatine|chocolatine
Quel acteur demande « What else ? » dans les pubs Nespresso ?|George Clooney*
Quel animal est la mascotte des céréales Coco Pops ?|Un singe|singe
Quelle bouillie de flocons d'avoine tient au corps des Écossais ?|Le porridge|porridge
Quelles céréales ont pour mascotte Tony le tigre ?|Frosties|Les Frosties,Kellogg's Frosties,Frosted Flakes
Quel Hobbit réclame un second petit-déjeuner à Aragorn ?|Pippin|Peregrin Touque,Pippin Touque,Peregrin
Quelle pâte brune et salée les Australiens tartinent-ils sur leurs toasts ?|La Vegemite|Vegemite
Quelle marque italienne au petit bonhomme moustachu fabrique la cafetière Moka ?|Bialetti
Quel plat de riz au lait de coco est le petit-déjeuner favori des Malaisiens ?|Le nasi lemak|nasi lemak`, `
Quel appareil fait sauter les tartines quand elles sont dorées ?|Le grille-pain|grille-pain,grille pain,toaster,toasteur
Quel repas du dimanche mélange petit-déjeuner et déjeuner ?|Le brunch|brunch
Quel sirop canadien arrose les pancakes ?|Le sirop d'érable|sirop d'érable,érable
Comment appelle-t-on les bâtonnets de pain qu'on trempe dans un œuf à la coque ?|Des mouillettes|mouillettes,mouillette
Quels légumes à la sauce tomate accompagnent les œufs au bacon des Anglais ?|Les haricots|haricots,haricots blancs,haricot,beans,baked beans,fayots
Quelle poudre chocolatée lancée en 1914 contient de la farine de banane ?|Banania
Quel plat du Maghreb fait cuire des œufs dans une sauce tomate épicée ?|La chakchouka|chakchouka,shakshuka,chakchuka,tchektchouka,tchoutchouka
Quelle sauce au beurre nappe les œufs Bénédicte ?|La sauce hollandaise|hollandaise,sauce hollandaise
Quel poisson fumé les Britanniques appellent-ils « kipper » ?|Le hareng|hareng
Quel médecin suisse a inventé le muesli ?|Maximilian Bircher-Benner|Bircher,Bircher-Benner,Bircher Benner,docteur Bircher,Max Bircher-Benner`, `
Quelle actrice prend son petit-déjeuner devant la vitrine de Tiffany dans Diamants sur canapé ?|Audrey Hepburn*
Quelles céréales font « Snap, Crackle, Pop » dans le bol ?|Rice Krispies|Les Rice Krispies,Rice Crispies
Quelle marque française a lancé la biscotte industrielle au début du XXe siècle ?|Heudebert`] },
{ n: 'Les fast-foods', p: 2, l: [`
Quel menu pour enfants de McDonald's est vendu avec un jouet ?|Le Happy Meal|Happy Meal
Quel sandwich commande-t-on « salade, tomate, oignon » ?|Le kebab|kebab,grec,un grec,döner kebab,doner,pita,dürüm,durum
Quelle enseigne vend le Whopper ?|Burger King|BK
Quelle saucisse frite et mystérieuse commande-t-on dans les friteries belges et du Nord ?|La fricadelle|fricadelle,fricandelle
Dans Pulp Fiction, comment appelle-t-on à Paris le quart de livre au fromage ?|Royal Cheese|Royale with cheese,Royal with cheese,Royale au fromage,Royal au fromage,Royal
Quel documentaire suit un Américain qui ne mange que du McDo pendant un mois ?|Super Size Me|Supersize me
Quelle chaîne américaine de tacos a une cloche pour logo ?|Taco Bell
Quel vendeur de machines à milk-shakes a fait de McDonald's un empire ?|Ray Kroc*
Quelle chaîne californienne imprime des références de versets bibliques sur ses emballages ?|In-N-Out Burger|In-N-Out,In N Out,In and Out,In-N-Out Burgers
Dans quelle ville de Californie les frères McDonald ouvrent-ils leur restaurant en 1940 ?|San Bernardino`, `
Quelle enseigne vend du poulet frit dans un seau en carton ?|KFC|Kentucky Fried Chicken
Quel sandwich vedette de McDo empile deux steaks et trois tranches de pain ?|Le Big Mac|Big Mac
Quelle enseigne garnit devant toi des sandwichs de 15 ou 30 centimètres ?|Subway
Quelle chaîne de burgers née en Belgique vend le Giant ?|Quick
Quelle sauce pimentée de friterie porte le nom d'un guerrier japonais ?|La sauce samouraï|samouraï,sauce samouraï,samurai
Quel paysan moustachu participe au démontage du McDo de Millau en 1999 ?|José Bové*
Quelle chaîne américaine de burgers offre des cacahuètes à volonté ?|Five Guys|5 Guys
Quelle chaîne américaine de burgers a pour logo une fillette rousse à couettes ?|Wendy's|Wendy,Wendys
Quel pays nordique a vu fermer tous ses McDonald's en 2009 ?|L'Islande|Islande
Quelle chaîne de petits burgers carrés, née en 1921, est la doyenne des fast-foods américains ?|White Castle`, `
Quel film de 2016 avec Michael Keaton raconte la naissance de l'empire McDonald's ?|Le Fondateur|The Founder,Fondateur
Quelle chaîne américaine de poulet ferme tous ses restaurants le dimanche ?|Chick-fil-A|Chick fil A,Chickfila,Chick-fil-a
Quel hebdomadaire britannique compare les monnaies grâce au prix d'un burger ?|The Economist|Economist`] },
{ n: 'Les chiens', p: 2, l: [`
Comment s'appelle le chien jaune de Mickey ?|Pluto
Quelle race est surnommée « chien saucisse » ?|Le teckel|teckel,basset,dachshund
De quelle race est Beethoven, le gros baveux du film de 1992 ?|Un saint-bernard|saint-bernard,saint bernard,st bernard
Quelle race aux pattes courtes la reine Elizabeth II adorait-elle ?|Le corgi|corgi,corgis,welsh corgi
Quel chien a attendu son maître mort pendant des années devant une gare de Tokyo ?|Hachikō|Hachiko,Hachi
De quelle race est Frank, le chien bavard de Men in Black ?|Un carlin|carlin,pug
De quelle race est Milou, le compagnon de Tintin ?|Un fox-terrier|fox-terrier,fox terrier,fox,fox à poil dur,fox-terrier à poil dur
Dans quel jeu de la NES un chien ricane-t-il quand on rate sa cible ?|Duck Hunt
Quelle race africaine est connue pour ne presque jamais aboyer ?|Le basenji|basenji
Quel chien nu du Mexique guidait les âmes des morts, selon les Aztèques ?|Le xoloitzcuintle|xoloitzcuintle,xolo,xoloitzcuintli,xolos`, `
Quelle race tachetée Cruella d'Enfer veut-elle transformer en manteau ?|Le dalmatien|dalmatien,dalmatiens
Quel chien de traîneau aux yeux souvent bleus vient de Sibérie ?|Le husky|husky,husky sibérien
Comment appelle-t-on le bout du nez d'un chien ?|La truffe|truffe
Dans Là-haut, quel animal distrait sans cesse Doug, le chien qui parle ?|Un écureuil|écureuil,écureuils
Quel savant russe faisait saliver ses chiens au son d'une cloche ?|Ivan Pavlov*
Quel chien chinois aux allures d'ourson a la langue bleue ?|Le chow-chow|chow-chow,chow chow,chowchow
Quel chien parle, boit des martinis et vit chez les Griffin ?|Brian|Brian Griffin
Comment s'appelle le chiot que John Wick reçoit de sa femme disparue ?|Daisy
Quelle race porte le nom d'un percepteur allemand du XIXe siècle ?|Le dobermann|dobermann,doberman
Dans quelle ville, près de Paris, se trouve le cimetière des chiens où repose Rintintin ?|Asnières-sur-Seine|Asnières`, `
Comment s'appelle le petit chien de Dorothy dans Le Magicien d'Oz ?|Toto
Quel chien de traîneau donne son nom à un film Disney de 2019 avec Willem Dafoe ?|Togo
Quelle formule latine avertissait les visiteurs du chien de garde à Pompéi ?|Cave canem`] },
{ n: 'Les chats', p: 2, l: [`
Quel chat gris poursuit sans fin la souris Jerry ?|Tom
Quel personnage de Shrek fait fondre ses ennemis avec ses grands yeux tristes ?|Le Chat potté|Chat potté,Chat botté,Potté,Puss in Boots
Comment s'appelle le chat de Gargamel, l'ennemi des Schtroumpfs ?|Azraël
Quelle race aux yeux bleus et au masque sombre vient de Thaïlande ?|Le siamois|siamois
Quelle race sans poils ressemble à un petit extraterrestre tout plissé ?|Le sphynx|sphynx,sphinx
Quel jeu vidéo de 2022 fait incarner un chat errant dans une ville de robots ?|Stray
Quel est le nom savant des moustaches du chat ?|Les vibrisses|vibrisses,vibrisse
Quelle chatte française est envoyée dans l'espace en 1963 ?|Félicette
Dans quelle ville belge jette-t-on des chats en peluche du haut du beffroi ?|Ypres|Ieper
Quel mot savant désigne la boule de poils qu'un chat recrache ?|Un trichobézoard|trichobézoard,bézoard,trichobezoar`, `
Quel bruit fait un chat content sur tes genoux ?|Le ronronnement|ronronnement,ronronner,ronron,il ronronne,ronrons
Quel chat noir et blanc rêve de croquer Titi ?|Grosminet|Gros Minet,Sylvestre,Sylvester
Comment s'appelle le chat noir qui parle dans Sabrina l'apprentie sorcière ?|Salem
Quel physicien a imaginé un chat à la fois mort et vivant dans sa boîte ?|Erwin Schrödinger*|Schrodinger,Schroedinger
Quel félin s'efface devant Alice en ne laissant que son sourire ?|Le chat du Cheshire|Cheshire,chat de Cheshire,Cheshire Cat,chat du comté de Chester
Comment s'appelle la chatte blanche chouchoutée par Karl Lagerfeld ?|Choupette
Quelle race française au poil gris-bleu porte le nom d'un ordre de moines ?|Le chartreux|chartreux
Comment s'appelle le chat d'Ellen Ripley dans Alien ?|Jones|Jonesy,Jonesie
Quelle race sans queue vient d'une île de la mer d'Irlande ?|Le manx|manx,chat de l'île de Man,chat de Man
Quel mot savant désigne la peur des chats ?|L'ailurophobie|ailurophobie,élurophobie,aïlourophobie,félinophobie`, `
Quel ennemi juré de James Bond caresse un chat blanc ?|Blofeld|Ernst Stavro Blofeld
Quel chat arrive en 2011 au 10 Downing Street pour chasser les souris ?|Larry
Quel compositeur britannique a signé la comédie musicale Cats ?|Andrew Lloyd Webber*`] },
{ n: 'Bricolage et jardin', p: 2, l: [`
Avec quel outil enfonce-t-on un clou ?|Un marteau|marteau
Quelle machine coupe l'herbe le dimanche matin et énerve les voisins ?|La tondeuse|tondeuse,tondeuse à gazon
Comment appelle-t-on l'engrais maison fait d'épluchures décomposées ?|Le compost|compost
Quelle petite clé coudée est fournie avec les meubles en kit ?|La clé Allen|clé Allen,clef Allen,clé à six pans,clé six pans,clé hexagonale,clé BTR,Allen,clé hexa
Avec quel outil triangulaire le maçon étale-t-il son mortier ?|La truelle|truelle
Quels saints de la mi-mai attend-on de voir passer avant de planter ses tomates ?|Les Saints de glace|saints de glace,saint de glace
Quelle fleur devient bleue ou rose selon l'acidité du sol ?|L'hortensia|hortensia,hortensias,hydrangea
Quel champignon redouté des propriétaires dévore les charpentes humides ?|La mérule|mérule
Quel assemblage de menuisier porte le nom d'une queue d'hirondelle ?|La queue d'aronde|queue d'aronde,aronde,queue d'hironde,queues d'aronde
Quel industriel américain a donné son nom à l'empreinte cruciforme des vis ?|Henry Phillips*|Henry F. Phillips,Philips`, `
Quel petit bonhomme barbu à bonnet pointu pose-t-on sur la pelouse ?|Le nain de jardin|nain de jardin,nain
Quel animal presque aveugle fait des monticules de terre dans la pelouse ?|La taupe|taupe
Quelle enseigne de bricolage porte le nom d'un célèbre enchanteur ?|Leroy Merlin|Le Roy Merlin,Merlin
Quel outil à bulle permet de poser une étagère bien droite ?|Le niveau|niveau,niveau à bulle
Quelle scie électrique à lame fine sert à découper des courbes ?|La scie sauteuse|scie sauteuse,sauteuse
De quelles couleurs est le fil de terre d'une installation électrique ?|Vert et jaune|jaune et vert,vert jaune,jaune vert,vert-jaune,jaune-vert
Quel jardinier de Louis XIV a dessiné les jardins de Versailles ?|André Le Nôtre|Le Nôtre,Lenôtre,Le Notre
Quel mélange bleu à base de cuivre protège la vigne et les tomates du mildiou ?|La bouillie bordelaise|bouillie bordelaise
Comment appelle-t-on l'art de tailler les buis en forme de boules ou d'animaux ?|L'art topiaire|topiaire,la topiaire,topiaires
Quelle maladie couvre les feuilles de courgette d'un feutrage blanc ?|L'oïdium|oïdium,oidium,maladie du blanc,le blanc,blanc`, `
Quel concours parisien récompense les bricoleurs inventeurs depuis 1901 ?|Le concours Lépine|concours Lépine,Lépine
D'après le dicton des jardiniers, quel travail du sol « vaut deux arrosages » ?|Le binage|binage,biner,un binage
Quel ciseau à bois étroit et épais sert à creuser les mortaises ?|Le bédane|bédane,bec d'âne`] },
{ n: 'L\'argent', p: 2, l: [`
Dans quel objet en forme de cochon glisse-t-on ses pièces ?|Une tirelire|tirelire,tirelires
Quel oncle de Donald nage dans une piscine de pièces d'or ?|Picsou|Balthazar Picsou,Oncle Picsou,Scrooge McDuck
Quelle célèbre cryptomonnaie est née en 2009 ?|Le bitcoin|bitcoin,bitcoins,BTC
Quel roi de légende change en or tout ce qu'il touche ?|Midas|Le roi Midas
De quelle couleur est le billet de 500 euros ?|Violet|violette,mauve,pourpre
Qui figure sur le billet de 100 dollars ?|Benjamin Franklin*
Quelle est la monnaie de la Thaïlande ?|Le baht|baht,bahts
Quel pays africain a imprimé un billet de 100 000 milliards de dollars ?|Le Zimbabwe|Zimbabwe
Quel peintre figurait sur le dernier billet de 100 francs français ?|Paul Cézanne*
Sur quelle île du Pacifique la monnaie est-elle faite d'énormes disques de pierre ?|Yap|île de Yap,îles Yap`, `
Quelle est la monnaie des États-Unis ?|Le dollar|dollar,dollars,dollar américain
Comment appelle-t-on l'argent qu'on laisse en plus au serveur ?|Le pourboire|pourboire,tip
Quelle rue de New York est le symbole mondial de la finance ?|Wall Street
Quel magazine américain publie chaque année le classement des milliardaires ?|Forbes
À quel roi antique compare-t-on une personne richissime ?|Crésus|Cresus
Quelle monnaie utilisait l'Espagne avant l'euro ?|La peseta|peseta,pesetas
Quelle banque américaine s'effondre en septembre 2008 ?|Lehman Brothers|Lehman
Sous quel pseudonyme se cache le créateur de la première cryptomonnaie ?|Satoshi Nakamoto*|Satoshi
Quel petit coquillage a longtemps servi de monnaie en Afrique et en Asie ?|Le cauri|cauri,cauris,cowrie,cowry
Quel personnage d'Oscar Roty ornait la pièce de 1 franc, puis celle de 50 centimes d'euro ?|La Semeuse|Semeuse`, `
Quel milliardaire américain est surnommé « l'Oracle d'Omaha » ?|Warren Buffett*|Buffet
Quel impôt le Français Maurice Lauré a-t-il inventé en 1954 ?|La TVA|TVA,taxe sur la valeur ajoutée
En argot, combien de nouveaux francs valait « une brique » ?|10 000|10000,dix mille,10 000 francs,dix mille francs,10000 francs`] },
{ n: 'Les métiers', p: 2, l: [`
Quel artisan se lève au milieu de la nuit pour pétrir le pain ?|Le boulanger|boulanger,boulangère,boulangers
Qui remplace les acteurs dans les scènes dangereuses ?|Un cascadeur|cascadeur,cascadeuse,cascadeurs,doublure
Au restaurant, qui conseille le vin ?|Le sommelier|sommelier,sommelière
Quel officier de justice peut venir saisir tes meubles ?|L'huissier|huissier,huissier de justice,commissaire de justice
Quel artisan pose des fers aux chevaux ?|Le maréchal-ferrant|maréchal-ferrant,maréchal ferrant,maréchal
Quel métier consiste à empailler des animaux morts ?|Taxidermiste|un taxidermiste,taxidermie,naturaliste
Quel artisan ambulant aiguise les couteaux ?|Le rémouleur|rémouleur,aiguiseur,affûteur
Quel métier exerce l'habitant de la cinquième planète dans Le Petit Prince ?|Allumeur de réverbères|allumeur de réverbère,allumeur,réverbères
Comment appelle-t-on un éleveur d'escargots ?|Un héliciculteur|héliciculteur,hélicicultrice,héliciculture
Quel spécialiste installe et entretient les cloches des églises ?|Un campaniste|campaniste`, `
Qui appelle-t-on quand une canalisation fuit ?|Le plombier|plombier,plombière
Quel médecin soigne les animaux ?|Le vétérinaire|vétérinaire,véto
Qui élève des abeilles pour récolter le miel ?|Un apiculteur|apiculteur,apicultrice
Quel surnom macabre donne-t-on à l'employé des pompes funèbres ?|Croque-mort|croque-morts,croque mort,croquemort
Quelle partie du visage désigne aussi un créateur de parfums ?|Le nez|nez
Quel artisan fabrique et répare les violons ?|Un luthier|luthier,luthière
Quel métier manuel exerçait Harrison Ford avant de percer avec Star Wars ?|Charpentier|menuisier,ébéniste
Sur un tournage, qui tient le micro au bout d'une longue tige ?|Le perchman|perchman,perchiste,perche man,perchwoman
Comment appelle-t-on l'éboueur qui voyage à l'arrière du camion ?|Un ripeur|ripeur,rippeur
Quel mot savant a été proposé pour les hommes qui exercent comme sage-femme ?|Maïeuticien|maieuticien,un maïeuticien`, `
Quel artisan fabrique des barriques ?|Un tonnelier|tonnelier
Quel objet a mis au chômage le « knocker-up » anglais, qui tapait aux fenêtres à l'aube ?|Le réveil|réveil,réveille-matin,réveil-matin
Quel nom anglais porte le chef électricien d'un tournage de film ?|Gaffer|le gaffer`] },
{ n: 'Superstitions', p: 2, l: [`
Dans quoi faut-il marcher du pied gauche pour avoir de la chance ?|Une crotte|crotte,crotte de chien,merde,une merde,caca
Quel objet ne faut-il jamais ouvrir dans une maison ?|Un parapluie|parapluie
Que jette-t-on par-dessus son épaule quand on vient d'en renverser à table ?|Du sel|sel,le sel
Dans quelle fontaine de Rome jette-t-on une pièce pour être sûr d'y revenir ?|La fontaine de Trevi|Trevi,fontaine de Trevi
Quelle couleur est bannie des théâtres français ?|Le vert|vert
Quelle plante magique hurle quand on l'arrache, selon la légende ?|La mandragore|mandragore
Quelle pièce de Shakespeare les acteurs anglais refusent-ils de nommer dans un théâtre ?|Macbeth
Quel oiseau de nuit clouait-on aux portes des granges pour éloigner le malheur ?|La chouette|chouette,effraie,chouette effraie,hibou
Quel nombre porte malheur aux Italiens ?|17|dix-sept
Quel mot savant désigne la peur du nombre 13 ?|La triskaïdékaphobie|triskaïdékaphobie,triskaidekaphobie`, `
Sous quel objet ne faut-il jamais passer dans la rue ?|Une échelle|échelle
Combien d'années de malheur promet un miroir cassé ?|7|7 ans,sept ans
Quel insecte rouge est surnommé « la bête à bon Dieu » ?|La coccinelle|coccinelle
Quel animal à longues oreilles ne faut-il jamais nommer sur un bateau ?|Le lapin|lapin,lièvre
En anglais, que doit se casser un acteur à qui on souhaite bonne chance ?|Une jambe|jambe,la jambe,leg
Combien de grains de raisin les Espagnols avalent-ils à minuit au Nouvel An ?|12|douze
Quels moines-soldats sont arrêtés dans toute la France le vendredi 13 octobre 1307 ?|Les Templiers|Templiers,Templier,ordre du Temple
Quel chiffre évite-t-on au Japon parce qu'il se prononce comme le mot « mort » ?|4|quatre
En Espagne, quel jour de la semaine porte malheur quand il tombe un 13 ?|Le mardi|mardi
Quel nom japonais porte le chat porte-bonheur à la patte levée ?|Maneki-neko|maneki neko,manekineko`, `
Quels oiseaux ne doivent jamais quitter la Tour de Londres, sous peine de voir tomber le royaume ?|Les corbeaux|corbeaux,corbeau,grands corbeaux
Quelle amulette bleue en forme d'œil protège les Turcs du mauvais sort ?|Le nazar|nazar,nazar boncuk
Quelle fleur ne faut-il jamais offrir à une comédienne de théâtre ?|L'œillet|œillet,œillets,oeillet`] },
{ n: 'Les lois absurdes', p: 2, l: [`
Quels oiseaux est-il interdit de nourrir sur la place Saint-Marc, à Venise ?|Les pigeons|pigeons,pigeon
Quelle friandise à mâcher est interdite à la vente à Singapour depuis 1992 ?|Le chewing-gum|chewing-gum,chewing gum,chewing-gums
À cause d'une loi de 1938, quel pays interdit les Kinder Surprise et leur jouet caché ?|Les États-Unis|États-Unis,USA,Etats-Unis,Amérique
Quel vêtement était encore officiellement interdit aux Parisiennes jusqu'en 2013 ?|Le pantalon|pantalon,pantalons
Quel rongeur au nom trompeur est-il interdit d'élever tout seul en Suisse, car il déprime ?|Le cochon d'Inde|cochon d'Inde,cobaye,cochons d'Inde
D'après le fisc américain, quel hors-la-loi doit déclarer la valeur de son butin ?|Le voleur|voleur,voleurs,un cambrioleur,cambrioleur,braqueur
En France, qui peut-on épouser avec l'accord du président de la République ?|Un mort|mort,une morte,un défunt,défunt,une personne décédée,personne décédée,son fiancé mort
Au Royaume-Uni, quel poisson est-il illégal de manipuler « dans des circonstances suspectes » ?|Le saumon|saumon
Quel petit royaume de l'Himalaya a interdit la télévision jusqu'en 1999 ?|Le Bhoutan|Bhoutan
Au bureau, le Code du travail français tolère le vin, la bière, le cidre et quel autre alcool ?|Le poiré|poiré`, `
Que la loi belge oblige-t-elle à faire le jour des élections législatives ?|Voter|aller voter,le vote,vote
Quelle sauce rouge n'est plus en libre-service dans les cantines françaises depuis 2011 ?|Le ketchup|ketchup
Quelle pâte à tartiner un juge français a-t-il refusée comme prénom en 2014 ?|Nutella
Dans quel récipient rond est-il interdit de garder un poisson rouge à Rome ?|Un bocal|bocal,aquarium rond,aquarium boule
Dans quel établissement, pourtant fait pour boire, une loi anglaise de 1872 interdit-elle d'être ivre ?|Un pub|pub,bar,un bar,pubs
Dans quel célèbre établissement de leur pays les Monégasques n'ont-ils pas le droit de jouer ?|Le casino|casino,casino de Monte-Carlo
Que le maire du Lavandou a-t-il interdit à ses habitants en 2000, faute de place au cimetière ?|Mourir|de mourir,décéder,la mort
Quel pays nordique a interdit la bière jusqu'au 1er mars 1989 ?|L'Islande|Islande
Quel village du Vaucluse a interdit aux soucoupes volantes d'atterrir dans ses vignes en 1954 ?|Châteauneuf-du-Pape|Chateauneuf du Pape
Quelle viande concernait la loi allemande au nom de 63 lettres, abrogée en 2013 ?|Le bœuf|bœuf,boeuf,viande bovine`, `
Que n'a-t-on pas le droit de porter au Parlement britannique depuis 1313 ?|Une armure|armure
Quel nombre célèbre l'Indiana a-t-il failli redéfinir par la loi en 1897 ?|Pi|le nombre pi,nombre pi,3.14
Quelle créature légendaire est-il interdit de tuer dans le comté américain de Skamania ?|Bigfoot|le Bigfoot,Sasquatch,Big foot`] },
{ n: 'Les vacances', p: 2, l: [`
Qu'envoie-t-on à mamie avec un « Bons baisers de la plage » au dos ?|Une carte postale|carte postale,carte,cartes postales
Quel animal gélatineux pique les baigneurs ?|La méduse|méduse,méduses
Quel personnage à plume annonce les bouchons des grands départs ?|Bison Futé|Bison
Quel poisson désigne aussi le piquet qui tient une tente ?|La sardine|sardine,sardines
Dans quel film Franck Dubosc joue-t-il Patrick Chirac, vacancier en slip de bain moulant ?|Camping
Quelle route du Midi Charles Trenet a-t-il mise en chanson ?|La Nationale 7|Nationale 7,N7,route nationale 7,RN7
Quelle station balnéaire de l'Hérault est connue pour ses immeubles en forme de pyramide ?|La Grande-Motte|Grande-Motte,Grande Motte
Qui chante « Les Vacances au bord de la mer » ?|Michel Jonasz*
Quel train de luxe emmenait les riches Anglais de Calais à la Côte d'Azur ?|Le Train bleu|Train bleu
Quel Belge a fondé le Club Med en 1950 ?|Gérard Blitz*`, `
Que se tartine-t-on sur la peau pour ne pas finir rouge comme une écrevisse ?|De la crème solaire|crème solaire,la crème solaire,écran total,crème
Comment appelle-t-on la petite boule qu'on vise à la pétanque ?|Le cochonnet|cochonnet,le petit,bouchon,le but
Sur quel site américain loue-t-on l'appartement d'un particulier depuis 2008 ?|Airbnb|Air bnb,Air B&B
Quelle marque de Decathlon vend une tente qui se monte en deux secondes ?|Quechua
En quelle année les Français obtiennent-ils leurs premiers congés payés ?|1936
Quelle île grecque aligne maisons blanches et dômes bleus au bord d'un volcan ?|Santorin|Santorini,Thira
Quel grand maladroit créé par Jacques Tati débarque au bord de la mer en 1953 ?|Monsieur Hulot|Hulot,M. Hulot
Quelle station de ski savoyarde, à 2 300 mètres, est la plus haute d'Europe ?|Val Thorens|Val-Thorens
Quel Anglais monte en 1841 ce qui est considéré comme le premier voyage organisé ?|Thomas Cook*
Quelle station balnéaire de l'Adriatique est la ville natale de Fellini ?|Rimini`, `
Dans quel film Audrey Hepburn et Gregory Peck visitent-ils la capitale italienne en Vespa ?|Vacances romaines|Roman Holiday
Quelle station balnéaire espagnole est surnommée « le Manhattan de la Méditerranée » ?|Benidorm
Quel homme politique du Front populaire a créé le billet de train à prix réduit des vacanciers ?|Léo Lagrange*`] },
{ n: 'La télé française', p: 2, l: [`
Quel vieux barbu pose ses énigmes en haut de Fort Boyard ?|Le père Fouras|père Fouras,Fouras
Quel animateur présente « N'oubliez pas les paroles » depuis 2007 ?|Nagui
Quelle série courte a révélé Jean Dujardin et Alexandra Lamy ?|Un gars une fille|Un gars et une fille
Dans quel jeu d'Alain Chabat gagne-t-on des « miams » ?|Burger Quiz
Dans quelle série d'hôpital jouent Jamel Debbouze, Éric et Ramzy ?|H|la série H
Quel pays imaginaire a eu Christophe Salengro pour président sur Canal+ ?|Le Groland|Groland
Dans quelle émission de Jacques Martin des enfants chantaient-ils devant leur idole ?|L'École des fans|École des fans
Quelle chaîne française lancée par Silvio Berlusconi cesse d'émettre en 1992 ?|La Cinq|Cinq,La 5
Quelle émission de marionnettes franco-belge était présentée par Groucha et Lola ?|Téléchat
Quelle pionnière des speakerines est la mère d'Antoine de Caunes ?|Jacqueline Joubert*`, `
Quelle actrice joue Joséphine, ange gardien ?|Mimie Mathy*
Dans quel jeu télé achète-t-on des voyelles pour deviner une phrase ?|La Roue de la fortune|Roue de la fortune,La Roue
Quel dinosaure orange raffole du gloubi-boulga ?|Casimir
Quelle émission de marionnettes se moquait de l'actualité sur Canal+ ?|Les Guignols de l'info|Les Guignols,Guignols
Dans quelle série des collègues défilent-ils devant le distributeur de boissons du bureau ?|Caméra Café
Quel jeu né en 1972 disparaît de l'antenne en 2024 ?|Des chiffres et des lettres|Chiffres et des lettres,Chiffres et lettres
Quelle dompteuse fait tourner la tête de tigre à Fort Boyard ?|Félindra
Quelle émission littéraire Bernard Pivot présente-t-il de 1975 à 1990 ?|Apostrophes|Apostrophe
Quel est le prénom du chauffeur du camion dans C'est pas sorcier ?|Marcel
Quel grand magazine d'information Pierre Lazareff lance-t-il en 1959 ?|Cinq colonnes à la une|5 colonnes à la une,Cinq colonnes`, `
Quel animateur présentait Nulle part ailleurs avec Antoine de Caunes ?|Philippe Gildas*
Quel industriel du bâtiment rachète TF1 en 1987 ?|Francis Bouygues*
Quel acteur jouait Louis la Brocante ?|Victor Lanoux*`] },
{ n: 'La mode', p: 2, l: [`
Quel pantalon en toile bleue Levi Strauss a-t-il rendu célèbre ?|Le jean|jean,jeans,blue-jean,blue jean
Quels sabots en plastique troué se portent au jardin, et parfois en ville ?|Les Crocs|Crocs,Croc
Quelle coupe, courte devant et longue derrière, porte le nom d'un animal ?|Le mulet|mulet,coupe mulet
Quel créateur de chaussures est célèbre pour ses semelles rouges ?|Christian Louboutin*
Quel magazine Anna Wintour a-t-elle dirigé pendant plus de trente ans ?|Vogue|Vogue US
Quelle ville française a donné son nom au denim ?|Nîmes
Quel couturier a signé les costumes du Cinquième Élément ?|Jean Paul Gaultier*|Gautier
Quel styliste japonais a créé le col roulé noir de Steve Jobs ?|Issey Miyake*
Quelle créatrice née à Bruxelles a inventé la robe portefeuille ?|Diane von Furstenberg*|von Furstenberg,DVF,Fürstenberg
Quelle couturière italienne a imaginé une robe homard avec Salvador Dalí ?|Elsa Schiaparelli*`, `
Quel chapeau rond et plat va avec la baguette dans le cliché du Français ?|Le béret|béret
Quel nom anglais porte la semaine des défilés ?|La Fashion Week|Fashion Week
Quelle créatrice française a popularisé la petite robe noire ?|Coco Chanel*|Gabrielle Chanel
Dans quel film Meryl Streep joue-t-elle la terrible Miranda Priestly ?|Le Diable s'habille en Prada|The Devil Wears Prada
Quel maillot deux-pièces porte le nom d'un atoll où explosaient des bombes ?|Le bikini|bikini
Quel couturier a inventé le smoking pour femme en 1966 ?|Yves Saint Laurent|Saint Laurent,YSL,Yves St Laurent
Quel couturier lance le « New Look » en 1947 ?|Christian Dior*
Quelle styliste britannique a habillé les Sex Pistols ?|Vivienne Westwood*
De quelle ville belge sont sortis les « Six », une bande de stylistes des années 80 ?|Anvers|Antwerpen
Quelle créatrice japonaise a fondé Comme des Garçons ?|Rei Kawakubo*`, `
De quel pays vient vraiment le chapeau appelé panama ?|L'Équateur|Équateur
Quelle styliste a lancé la minijupe dans le Londres des années 60 ?|Mary Quant*
Quel fondateur d'Off-White a dirigé la mode homme de Louis Vuitton de 2018 à 2021 ?|Virgil Abloh*`] },
{ n: 'Les légendes urbaines', p: 2, l: [`
Dans quel lac d'Écosse un monstre timide se cacherait-il ?|Le Loch Ness|Loch Ness,Ness
Quel animal n'aurait que trois secondes de mémoire, ce qui est faux ?|Le poisson rouge|poisson rouge,poisson
Quel animal géant est censé vivre dans les égouts de New York ?|L'alligator|alligator,alligators,crocodile,crocodiles
Quelle auto-stoppeuse fantôme disparaît juste avant le virage dangereux ?|La Dame blanche|Dame blanche
Quel petit rongeur se suiciderait en sautant des falaises, ce qui est faux ?|Le lemming|lemming,lemmings
Quel grand homme sans visage, en costume noir, est né sur un forum Internet en 2009 ?|Slender Man|Slenderman
Quelle créature viderait les chèvres de leur sang en Amérique latine ?|Le chupacabra|chupacabra,chupacabras
Quel jeu Atari a vraiment été enterré dans le désert, comme l'ont prouvé des fouilles en 2014 ?|E.T.|ET,E.T. l'extra-terrestre,ET l'extraterrestre
Quelle créature ailée aux yeux rouges aurait hanté Point Pleasant dans les années 60 ?|Mothman|le Mothman,homme-papillon,homme-phalène,homme papillon
Quelle borne d'arcade de 1981 aurait rendu fous les joueurs de Portland ?|Polybius`, `
Quelle créature poilue laisserait ses empreintes dans la neige de l'Himalaya ?|Le yéti|yéti,abominable homme des neiges
Quel triangle avalerait bateaux et avions au large de la Floride ?|Le triangle des Bermudes|triangle des Bermudes,Bermudes
Quel animal de montagne aurait deux pattes plus courtes pour tenir dans la pente ?|Le dahu|dahu,dahut
Quel organe aurait-on volé au touriste qui se réveille dans une baignoire de glaçons ?|Un rein|rein,reins
Quel nom répète-t-on trois fois devant un miroir pour faire venir un fantôme ?|Bloody Mary
Quel nom serait-il interdit de donner à un cochon en France, d'après une fausse loi ?|Napoléon
Quel film des frères Lumière aurait fait fuir des spectateurs effrayés par une locomotive ?|L'Arrivée d'un train à La Ciotat|L'Arrivée d'un train en gare de La Ciotat,L'Arrivée d'un train,Arrivée d'un train,La Ciotat
Quels bonbons qui crépitent feraient exploser l'estomac avec du soda ?|Les Pop Rocks|Pop Rocks,Frizzy Pazzy,Frizzi Pazzi,Pop Rock
Quel État américain a son « Diable », une bête ailée qui hanterait ses forêts de pins ?|Le New Jersey|New Jersey,Jersey
Quel lièvre à cornes amuse les farceurs du Wyoming ?|Le jackalope|jackalope,jackalopes`, `
Quel vaisseau fantôme est condamné à errer sur les mers sans jamais accoster ?|Le Hollandais volant|Hollandais volant,Flying Dutchman
Dans quel film de 1939 croit-on voir, à tort, un acteur pendu entre deux arbres ?|Le Magicien d'Oz|Magicien d'Oz,The Wizard of Oz
Quel nom porte la femme à la bouche fendue qui effraie les écoliers japonais ?|Kuchisake-onna|Kuchisake onna,Kuchisake`] },
{ n: 'Noël', p: 2, l: [`
Par où le père Noël passe-t-il pour entrer dans les maisons ?|La cheminée|cheminée
Quelle chanteuse revient chaque hiver avec « All I Want for Christmas Is You » ?|Mariah Carey*
Sous quelle plante s'embrasse-t-on pour se porter chance ?|Le gui|gui
Quel acteur se cache sous les poils verts du Grinch en 2000 ?|Jim Carrey*
En plus de l'or et de l'encens, quel cadeau les Rois mages apportent-ils ?|La myrrhe|myrrhe
Combien de desserts compte la tradition provençale ?|13|treize,13 desserts,treize desserts
Dans quelle ville de Gironde La Poste répond-elle aux lettres au père Noël ?|Libourne
Quel saint aurait organisé la première crèche vivante en 1223 ?|François d'Assise|Saint François d'Assise,Saint François
Quelle figurine catalane de la crèche fait caca, culotte baissée ?|Le caganer|caganer,caganers
Quelle psychanalyste a écrit la première réponse officielle du père Noël aux enfants, en 1962 ?|Françoise Dolto*`, `
Quel vêtement en laine choisit-on le plus moche possible pour le réveillon ?|Le pull|pull,pull-over,chandail,pull de Noël
De quelle couleur est le nez du renne Rudolphe ?|Rouge
Quelle ville alsacienne se proclame « capitale de Noël » ?|Strasbourg
Quel chanteur corse a chanté « Petit Papa Noël » ?|Tino Rossi*
Dans quel film Bruce Willis passe-t-il le réveillon pieds nus dans une tour ?|Piège de cristal|Die Hard
Quel vieil avare de Dickens reçoit la visite de trois esprits ?|Scrooge|Ebenezer Scrooge
Quel démon cornu punit les enfants pas sages en Autriche ?|Le Krampus|Krampus
Quel pays offre chaque année un grand sapin à la ville de Londres ?|La Norvège|Norvège
Qui a réalisé L'Étrange Noël de monsieur Jack ?|Henry Selick*
Quel village de Moselle est célèbre pour ses boules de Noël en verre soufflé ?|Meisenthal`, `
Dans quelle ville finlandaise se trouve le village officiel du père Noël ?|Rovaniemi
Quel réalisateur a signé La vie est belle, le grand classique de Noël de 1946 ?|Frank Capra*
Quel animal géant en paille finit souvent brûlé à Gävle, en Suède ?|Un bouc|bouc,une chèvre,chèvre`] },
{ n: 'La gueule de bois', p: 3, l: [`
Qu'est-ce qui cogne comme un marteau-piqueur le lendemain d'une cuite ?|La tête|tête,le crâne,crâne,mal de tête,mal de crâne
Quel jour férié sert surtout à se remettre de la Saint-Sylvestre ?|Le 1er janvier|1er janvier,1 janvier,premier janvier,jour de l'an,Nouvel An
Quel organe fait des heures sup pour éliminer l'alcool ?|Le foie|foie
Dans Very Bad Trip, à quel boxeur appartient le tigre de la salle de bains ?|Mike Tyson*
Quel dieu romain du vin a donné son nom à des fêtes très arrosées ?|Bacchus
Dans quel film danois Mads Mikkelsen boit-il un peu tous les jours, pour l'expérience ?|Drunk|Druk
À quel oiseau gourmand de raisin compare-t-on une personne soûle ?|La grive|grive,une grive
Quel filet de hareng roulé les Allemands avalent-ils après une cuite ?|Le rollmops|rollmops,rollmop
Quelle molécule toxique le corps fabrique-t-il en dégradant l'alcool ?|L'acétaldéhyde|acétaldéhyde,éthanal
Quel est le nom médical de la gueule de bois ?|La veisalgie|veisalgie`, `
Quel liquide sans goût le fêtard boit-il au litre le lendemain matin ?|De l'eau|eau,l'eau
Quel plat québécois de frites, fromage et sauce brune cale les lendemains de fête ?|La poutine|poutine
Quel médicament, tiré à l'origine de l'écorce de saule, calme le mal de crâne ?|L'aspirine|aspirine
Comment dit-on « gueule de bois » en anglais ?|Hangover|a hangover,hang over
De quelle couleur est l'éléphant de la bière belge Delirium Tremens ?|Rose
D'après l'expression, où a-t-on mal quand on a trop bu la veille ?|Aux cheveux|cheveux,les cheveux,mal aux cheveux
Dans Very Bad Trip, quel acteur joue Alan, le barbu au porte-bébé ?|Zach Galifianakis*
Quel légume les Romains mangeaient-ils pour éviter d'être malades après un banquet ?|Le chou|chou,choux
En allemand, quel animal désigne aussi la gueule de bois ?|Le chat|chat,matou,Kater,un matou
Quel remède de barman contient un jaune d'œuf cru et de la sauce piquante ?|Le Prairie Oyster|Prairie Oyster,huître des prairies,huître de prairie`, `
Comment les Québécois appellent-ils la gueule de bois ?|Un lendemain de veille|lendemain de veille,lendemain de brosse
Quel mot espagnol désigne à la fois le ressac et la gueule de bois ?|La resaca|resaca
Quel film de Billy Wilder sur un écrivain alcoolique a reçu l'Oscar du meilleur film ?|Le Poison|Poison,The Lost Weekend,Lost Weekend`] },
{ n: 'Les tueurs en série', p: 3, l: [`
Quel personnage de conte cache ses épouses mortes dans un cabinet fermé à clé ?|Barbe-Bleue|Barbe Bleue
Quel expert en taches de sang n'assassine que des assassins ?|Dexter|Dexter Morgan
Quel film de David Fincher suit un tueur obsédé par les péchés capitaux ?|Seven|Se7en
Comment appelle-t-on l'expert qui dresse le portrait psychologique d'un tueur ?|Un profileur|profileur,profiler,profileuse,profilage
Quel « cannibale de Milwaukee » a eu droit à une série Netflix en 2022 ?|Jeffrey Dahmer*
Quelle actrice a reçu un Oscar pour son rôle de tueuse dans Monster ?|Charlize Theron*
Quel compagnon d'armes de Jeanne d'Arc est exécuté à Nantes en 1440 pour ses crimes ?|Gilles de Rais*|Gilles de Retz
Quel tueur de New York signait ses lettres « le fils de Sam » ?|David Berkowitz*
Quelle cuisinière bretonne est guillotinée en 1852 pour une série d'empoisonnements ?|Hélène Jégado*
Quel enquêteur américain est crédité du terme « serial killer » ?|Robert Ressler*`, `
Dans Scream, quelle arme Ghostface brandit-il ?|Un couteau|couteau,poignard,couteau de chasse
Complète le titre d'un film avec Hannibal Lecter : « Le Silence des… »|Agneaux|les agneaux,Le Silence des agneaux
Quelle agence américaine a une équipe spécialisée dans le comportement des tueurs ?|Le FBI|FBI
Quel barbier de Londres égorge ses clients, avec Johnny Depp au cinéma ?|Sweeney Todd*
Dans quelle série Netflix interroge-t-on des tueurs en prison pour mieux les comprendre ?|Mindhunter|Mind Hunter
Quel poison était surnommé « la poudre de succession » ?|L'arsenic|arsenic
Quel fermier du Wisconsin a inspiré Norman Bates et Leatherface ?|Ed Gein*
Quel médecin anglais est condamné en 2000 pour avoir tué quinze de ses patientes ?|Harold Shipman*
Quelle marquise est exécutée en 1676 pour avoir empoisonné son père et ses frères ?|La marquise de Brinvilliers|Brinvilliers,Madame de Brinvilliers
Quel vagabond tueur de bergers est guillotiné à Bourg-en-Bresse en 1898 ?|Joseph Vacher*`, `
Quelle comtesse hongroise est accusée d'avoir tué des dizaines de servantes vers 1600 ?|Élisabeth Báthory*|Bathory,Erzsébet Báthory
Dans quelle ville écossaise Burke et Hare tuaient-ils pour vendre les corps aux médecins ?|Édimbourg|Edinburgh
Quel criminel allemand, exécuté en 1931, était surnommé « le vampire de Düsseldorf » ?|Peter Kürten*|Kuerten`] },
{ n: 'Les morts insolites', p: 3, l: [`
D'après le proverbe, qu'est-ce qui « ne tue pas » ?|Le ridicule|ridicule
Quel chanteur à paillettes est mort électrocuté dans sa salle de bains en 1978 ?|Claude François*|Cloclo
Dans quelle saga la Mort rattrape-t-elle les rescapés avec des accidents tordus ?|Destination finale|Final Destination
Quel auteur meurt en 1673 après un malaise sur scène, en plein rôle d'hypocondriaque ?|Molière|Jean-Baptiste Poquelin,Poquelin
Quel animal marin a tué Steve Irwin, le chasseur de crocodiles de la télé ?|Une raie|raie,raie pastenague,pastenague
Quel président français meurt à l'Élysée en 1899, peu après un rendez-vous galant ?|Félix Faure*
Quel musicien de Louis XIV est mort de s'être écrasé le pied avec sa canne ?|Jean-Baptiste Lully*
Quel liquide sucré et collant tue 21 personnes en inondant Boston en 1919 ?|La mélasse|mélasse
Quel tailleur saute de la tour Eiffel en 1912 pour tester son manteau-parachute ?|Franz Reichelt*
Quel empereur romain est assassiné en 217 pendant sa pause pipi au bord de la route ?|Caracalla`, `
Quelle machine à lame a raccourci Louis XVI et Marie-Antoinette ?|La guillotine|guillotine
Quel personnage de la mythologie se tue en volant trop près du soleil ?|Icare
Quel animal minuscule tue le plus d'êtres humains chaque année ?|Le moustique|moustique,moustiques
Quel mystique russe aurait été empoisonné, abattu puis jeté dans la Neva en 1916 ?|Raspoutine|Grigori Raspoutine,Rasputin
Quels prix parodiques récompensent les morts les plus stupides ?|Les Darwin Awards|Darwin Awards,Darwin Award,prix Darwin
Quelle danseuse est morte étranglée par son écharpe, prise dans une roue de voiture ?|Isadora Duncan*
Quel maître d'hôtel se tue en 1671 parce que le poisson tarde à arriver ?|François Vatel*
Quel astronome danois serait mort de ne pas avoir osé quitter la table pour uriner ?|Tycho Brahe*
Quel animal a tué le roi Alexandre Ier de Grèce en 1920, d'une simple morsure ?|Un singe|singe,macaque
Quel écrivain américain meurt en 1941 après avoir avalé un cure-dent ?|Sherwood Anderson*`, `
Quel roi de France meurt en 1498 après s'être cogné la tête à une porte basse ?|Charles VIII|Charles 8
Quel philosophe anglais serait mort d'un coup de froid en farcissant un poulet de neige ?|Francis Bacon*
Quel plat aurait tué le roi Henri Ier d'Angleterre, qui en avait abusé ?|Les lamproies|lamproies,lamproie`] },
{ n: 'La téléréalité', p: 3, l: [`
Quelle émission de M6 aide des agriculteurs célibataires à trouver quelqu'un ?|L'amour est dans le pré|amour est dans le pré,ADP
Quel animateur a présenté la première Star Academy en 2001 ?|Nikos Aliagas*|Nikos
Complète la phrase culte de Nabilla : « T'es une fille, t'as pas de… »|Shampoing|shampooing,du shampoing,shampoings
Quelle émission envoyait une mère vivre dans une autre famille ?|On a échangé nos mamans
Quel animateur a présenté Loft Story puis Secret Story ?|Benjamin Castaldi*
Quelle émission mettait à l'épreuve la fidélité des couples sous les cocotiers ?|L'Île de la tentation|Île de la tentation
Quel rockeur ouvre sa maison aux caméras de MTV en 2002 ?|Ozzy Osbourne*|Ozzy
Dans quelle ville de Seine-et-Marne se trouve le château de la Star Academy ?|Dammarie-les-Lys|Dammarie
Quel pilote de rallye-raid présente la toute première saison de Koh-Lanta ?|Hubert Auriol*
Quel producteur a créé Big Brother aux Pays-Bas en 1999 ?|John de Mol*|de Mol`, `
Dans quelle émission des coachs jugent-ils des chanteurs assis dos à la scène ?|The Voice|Voice
Quelle famille californienne, avec Kim et Kris, a filmé toute sa vie ?|Les Kardashian|Kardashian,Kardashians,Kardashian-Jenner
Quel futur président virait les candidats de The Apprentice d'un « You're fired! » ?|Donald Trump*
Avec combien d'euros par jour voyagent les candidats de Pékin Express ?|1|un,1 euro,un euro,un seul
Dans quelle émission de 2004 des stars trayaient-elles des vaches ?|La Ferme Célébrités|Ferme Célébrités,La Ferme
Quel chanteur à la barrette gagne Nouvelle Star en 2007 ?|Julien Doré*
Dans quel pays d'Asie se trouve la vraie île de Koh Lanta ?|La Thaïlande|Thaïlande
Quelle drag-queen présente Drag Race France ?|Nicky Doll*
Comment s'appelle l'assistante virtuelle qui sanctionne les candidats de Too Hot to Handle ?|Lana
Quelle famille américaine est filmée chez elle en 1971 pour An American Family ?|Les Loud|Loud,famille Loud`, `
Quelle productrice dirigeait le château dès la première Star Academy, en 2001 ?|Alexia Laroche-Joubert*|Laroche-Joubert,Laroche Joubert,Alexia
Quel homme de radio a été « La Voix » de Secret Story pendant onze saisons ?|Dominique Duforest*
Quel est le nom de l'émission suédoise qui a inspiré Koh-Lanta ?|Expédition Robinson|Expedition Robinson,Robinson`] },
{ n: 'Prisons et évasions', p: 3, l: [`
Qui surveille les détenus, un gros trousseau de clés à la ceinture ?|Le gardien|gardien,gardien de prison,gardiens,maton,matons,geôlier,surveillant,surveillants
Dans les dessins animés, que noue-t-on pour descendre par la fenêtre de sa cellule ?|Des draps|draps,drap,les draps,ses draps
Quel est le plus grand et le plus bête des frères Dalton ?|Averell
Quelle prison militaire américaine se trouve sur l'île de Cuba ?|Guantánamo|Guantanamo
Quel baron de la drogue mexicain s'évade par un tunnel creusé sous sa douche en 2015 ?|El Chapo|Joaquín Guzmán,Guzman,Chapo
Quel ancien bagnard, champion de l'évasion, devient chef de la Sûreté sous Napoléon ?|Vidocq|Eugène-François Vidocq,François Vidocq
Dans quel film Steve McQueen tente-t-il de sauter des barbelés à moto ?|La Grande Évasion|Grande Évasion,The Great Escape
Dans quelle prison californienne Johnny Cash enregistre-t-il un album culte en 1968 ?|Folsom|Folsom Prison,prison de Folsom
De quelle prison de Venise Casanova s'échappe-t-il en 1756 ?|Les Plombs|Plombs,Piombi
Avec quel complice Jacques Mesrine s'évade-t-il de la Santé en 1978 ?|François Besse*`, `
Dans les dessins animés, que scie-t-on avec la lime cachée dans le gâteau ?|Les barreaux|barreaux,barreau
Quel ancien bagnard des Misérables avait volé un pain ?|Jean Valjean*
Quelle série suit Piper Chapman dans une prison pour femmes ?|Orange Is the New Black|OITNB
Quel magicien, roi de l'évasion, se libérait d'une camisole suspendu dans le vide ?|Harry Houdini*
Dans quel film Andy Dufresne cache-t-il son tunnel derrière un poster ?|Les Évadés|The Shawshank Redemption,Shawshank
Dans quelle forteresse, au large de Marseille, le futur Monte-Cristo est-il enfermé ?|Le château d'If|château d'If,If
Quel jeu vidéo de 2018 fait évader deux détenus et se joue forcément à deux ?|A Way Out|Way Out
Quel pays avait tant de cellules vides qu'il en a loué à la Belgique, puis à la Norvège ?|Les Pays-Bas|Pays-Bas,Hollande,Pays Bas
Quel braqueur s'évade de la Santé en 1986 dans un hélicoptère piloté par sa femme ?|Michel Vaujour*
Dans quel État américain se trouve ADX Florence, la prison la plus sûre du pays ?|Le Colorado|Colorado`, `
Sur quelle île Nelson Mandela a-t-il passé dix-huit ans en prison ?|Robben Island|Robben,île de Robben
Quel futur empereur s'évade du fort de Ham en 1846, déguisé en ouvrier ?|Napoléon III|Louis-Napoléon Bonaparte,Napoléon 3,Badinguet
Quel philosophe anglais a imaginé le panoptique, la prison où l'on surveille tout ?|Jeremy Bentham*`] },
{ n: 'Les plats qui dégoûtent', p: 3, l: [`
De quel animal les Français mangent-ils les cuisses, au grand dégoût des Anglais ?|La grenouille|grenouille,grenouilles
Quel liquide rouge donne sa couleur au boudin noir ?|Le sang|sang,du sang,sang de porc
Quel plat de viande crue hachée se mange avec un jaune d'œuf et des câpres ?|Le steak tartare|steak tartare,tartare,tartare de bœuf,filet américain,américain
Quel plat écossais est une panse de brebis farcie ?|Le haggis|haggis
Quelle barre chocolatée les Écossais plongent-ils dans la friture ?|Le Mars|Mars
Quel hareng fermenté de Suède fait gonfler sa boîte et empeste à l'ouverture ?|Le surströmming|surströmming,surstromming
Quel œuf des Philippines se mange avec un embryon de canard à l'intérieur ?|Le balut|balut,balot
Que mange-t-on en vérité quand on commande des « huîtres des Rocheuses » ?|Des testicules|testicules,testicules de taureau,des testicules de taureau,des couilles,couilles,couilles de taureau
Quelle spécialité islandaise est du requin fermenté pendant des mois ?|Le hákarl|hákarl,hakarl
Quel plat du Groenland fait fermenter des oiseaux dans une peau de phoque ?|Le kiviak|kiviak,kiviaq`, `
Quelles bestioles baveuses mange-t-on avec du beurre à l'ail et au persil ?|Les escargots|escargots,escargot
Quelle bestiole velue à huit pattes mange-t-on frite au Cambodge ?|La mygale|mygale,tarentule,araignée,mygales,araignées
Quelle saucisse de Troyes, à l'odeur très franche, contient des intestins de porc ?|L'andouillette|andouillette,andouillettes
Dans Indiana Jones et le Temple maudit, quelle partie du singe sert-on en dessert ?|La cervelle|cervelle,cerveau
Quel poisson japonais peut tuer s'il est mal découpé ?|Le fugu|fugu,poisson-globe
Quelles graines de soja gluantes et malodorantes les Japonais mangent-ils au réveil ?|Le nattō|natto,nattō
Quel animal encore vivant le héros du film Old Boy dévore-t-il ?|Un poulpe|poulpe,pieuvre,une pieuvre
Quel insecte écrasé donne le colorant rouge E120 ?|La cochenille|cochenille,cochenilles
Quelle spécialité norvégienne est un poisson trempé dans la soude ?|Le lutefisk|lutefisk,lutfisk
Quelle tourte anglaise laisse dépasser des têtes de poissons ?|La stargazy pie|stargazy pie,starry gazey pie,star gazy pie`, `
Quel petit oiseau, désormais protégé, se mangeait entier, la tête sous une serviette ?|L'ortolan|ortolan,ortolans
Dans quelle ville suédoise ouvre en 2018 un musée de la nourriture dégoûtante ?|Malmö|Malmo
Quel nom porte le « caviar » mexicain fait de larves de fourmis ?|Les escamoles|escamoles,escamol`] },
{ n: 'Tatouages et poils', p: 3, l: [`
Quels poils poussent entre le nez et la bouche ?|La moustache|moustache,moustaches
Quel dessin de marin Popeye a-t-il de tatoué sur les avant-bras ?|Une ancre|ancre,ancres
Dans Prison Break, que cache l'immense tatouage de Michael Scofield ?|Le plan de la prison|plan de la prison,plan,un plan,les plans,plans de la prison
Quelle peintre mexicaine est célèbre pour ses sourcils qui se rejoignent ?|Frida Kahlo*|Frida,Khalo
Dans quel film le héros amnésique se tatoue-t-il des indices sur la peau ?|Memento
Quel homme des glaces, retrouvé dans les Alpes en 1991, portait 61 tatouages ?|Ötzi|Otzi
Quel tsar a créé un impôt sur la barbe ?|Pierre le Grand|Pierre Ier,Pierre 1er,Pierre Ier le Grand
Quelle chanteuse s'est fait tatouer « petit barbecue » en japonais par erreur en 2019 ?|Ariana Grande*|Ariana
Quel nom porte le tatouage du visage des Maoris ?|Le moko|moko,tā moko,ta moko
Quelle cafetière des Vosges était la plus célèbre femme à barbe de France vers 1900 ?|Clémentine Delait*`, `
Quel produit fondu et chaud arrache les poils d'un coup sec ?|La cire|cire
Quel détective belge créé par Agatha Christie bichonne sa moustache ?|Hercule Poirot*
Quels gangsters japonais se font tatouer presque tout le corps ?|Les yakuzas|yakuzas,yakuza
Quel mois voit les hommes se laisser pousser la moustache pour la bonne cause ?|Novembre|Movember
Quelle drag-queen barbue gagne l'Eurovision en 2014 ?|Conchita Wurst*|Conchita
Quel rasoir à l'ancienne porte le nom d'un légume ?|Le coupe-chou|coupe-chou,coupe-choux,coupe chou
De quelle langue du Pacifique vient le mot « tatouage » ?|Le tahitien|tahitien,polynésien,le polynésien
Quel nom savant porte le « syndrome du loup-garou », qui couvre le corps de poils ?|L'hypertrichose|hypertrichose
Quel mot savant désigne la chair de poule, quand les poils se dressent ?|L'horripilation|horripilation,piloérection,horripiler
Dans ZZ Top, comment s'appelle le seul membre historique sans longue barbe ?|Frank Beard*`, `
Quel animal marin possède la fourrure la plus dense du monde ?|La loutre de mer|loutre de mer,loutre,loutre marine
Quel nom japonais porte le tatouage traditionnel du pays ?|L'irezumi|irezumi,horimono
Quel slogan antiroyaliste Bernadotte, futur roi de Suède, aurait-il porté en tatouage ?|Mort aux rois|Mort au roi,Mort aux tyrans`] },
{ n: 'Boîtes et festivals', p: 3, l: [`
Quel objet couvert de petits miroirs tourne au-dessus de la piste de danse ?|La boule à facettes|boule à facettes,boule disco,boule à facette
Quel DJ français a signé « Titanium » et « Memories » ?|David Guetta*
Quel festival électro belge se tient dans la ville de Boom ?|Tomorrowland
Quel festival de metal fait trembler Clisson chaque mois de juin ?|Le Hellfest|Hellfest
Quelle boîte de New York ouvre en 1977 et accueille Andy Warhol et Bianca Jagger ?|Le Studio 54|Studio 54,54
Quel club techno de Berlin est célèbre pour sa porte presque infranchissable ?|Le Berghain|Berghain
Dans quel mouvement de foule deux camps de métalleux se foncent-ils dessus ?|Le wall of death|wall of death,mur de la mort
Quelle boîte branchée du Paris des années 80 occupait un lieu où l'on venait autrefois se laver ?|Les Bains Douches|Bains Douches,Les Bains
Quel club de Manchester, financé par le groupe New Order, ferme en 1997 ?|The Haçienda|Hacienda,Haçienda,La Hacienda
Quel fermier a loué son champ aux organisateurs de Woodstock en 1969 ?|Max Yasgur*`, `
Que se met-on dans les oreilles pour ne pas ressortir sourd d'un concert ?|Des bouchons|bouchons,bouchons d'oreilles,bouchons d'oreille,boules Quies,protections auditives
Quelle île espagnole est la capitale mondiale des boîtes de nuit ?|Ibiza|Ibiza town
Quel festival breton rassemble les foules à Carhaix ?|Les Vieilles Charrues|Vieilles Charrues
Dans quel film John Travolta danse-t-il en costume blanc sur une piste lumineuse ?|La Fièvre du samedi soir|Fièvre du samedi soir,Saturday Night Fever
Quel festival du désert du Nevada brûle un géant de bois ?|Burning Man|Le Burning Man
Quel DJ canadien mixe avec une énorme tête de souris ?|Deadmau5|deadmaus,dead mouse,deadmouse,dead mau5
Quel nom de discothèque est aussi un tube de Jean-Pierre Mader ?|Macumba|Le Macumba
Quel chanteur de Black Sabbath a popularisé le signe des cornes du diable ?|Ronnie James Dio*
Dans quelle ville américaine dynamite-t-on des disques de disco dans un stade en 1979 ?|Chicago
Dans quelle boîte de Rungis la Tecktonik est-elle née ?|Le Metropolis|Metropolis`, `
Quelle « reine de la nuit » née en Belgique a ouvert des clubs jusqu'à New York et Rio ?|Régine
Quelle petite ville du Hainaut accueille depuis 1989 l'un des plus grands festivals de Belgique ?|Dour
Dans quel pays le festival EXIT a-t-il fait danser la forteresse de Novi Sad ?|La Serbie|Serbie`] },
{ n: 'Les arnaques', p: 3, l: [`
Quel oiseau désigne la victime idéale d'un escroc ?|Le pigeon|pigeon,pigeons
En quelle matière est un chèque sans provision ?|En bois|bois,le bois
Quelle viande a-t-on trouvée dans des lasagnes « pur bœuf » en 2013 ?|Du cheval|cheval,viande de cheval
Comment appelle-t-on l'imitation illégale d'un sac ou d'une montre de marque ?|Une contrefaçon|contrefaçon,contrefaçons,contre-façon
Quel jeu de rue truqué consiste à retrouver une carte parmi trois ?|Le bonneteau|bonneteau
Sous quel nom Anna Sorokin se faisait-elle passer pour une riche héritière à New York ?|Anna Delvey*
Quel escroc réussit à vendre la tour Eiffel à un ferrailleur en 1925 ?|Victor Lustig*
À quel jeu battait ses adversaires le Turc mécanique, faux automate qui cachait un homme ?|Aux échecs|échecs,les échecs
Quel faussaire a vendu un faux Vermeer au nazi Hermann Göring ?|Han van Meegeren*|van Meegeren
Quel faux « chaînon manquant » anglais trompe les savants de 1912 à 1953 ?|L'homme de Piltdown|Piltdown,homme de Piltdown`, `
Dans quel ingrédient de cuisine se fait-on rouler quand on se fait avoir ?|La farine|farine
Quel monument égyptien désigne aussi une arnaque où les nouveaux paient les anciens ?|La pyramide|pyramide,pyramides
Quel mot anglais désigne les faux e-mails qui volent tes mots de passe ?|Le phishing|phishing,hameçonnage
Quel constructeur allemand truquait les tests antipollution de ses diesels ?|Volkswagen|VW
Quel bijou est au centre d'une escroquerie qui éclabousse Marie-Antoinette en 1785 ?|Un collier|collier,collier de la reine,collier de diamants
De quel dictateur le magazine Stern publie-t-il les faux carnets en 1983 ?|Adolf Hitler*
Quelle patronne de Theranos est condamnée en 2022 pour avoir trompé ses investisseurs ?|Elizabeth Holmes*
Quel jeu télé vaut au major Charles Ingram une condamnation pour triche, à coups de toux ?|Qui veut gagner des millions ?|Qui veut gagner des millions,Who Wants to Be a Millionaire,Millionaire
Quel article du code pénal nigérian donne son numéro aux arnaques par e-mail ?|419|article 419,l'article 419
Quel pays imaginaire l'Écossais Gregor MacGregor vendait-il à des colons vers 1820 ?|Le Poyais|Poyais`, `
Quel ministre français des escrocs ont-ils imité avec un masque en silicone ?|Jean-Yves Le Drian|Le Drian,Drian
Quel escroc est au centre du scandale politique qui éclate en France en janvier 1934 ?|Alexandre Stavisky*
Quel faussaire allemand a berné le marché de l'art avec de faux Max Ernst ?|Wolfgang Beltracchi*`] },
{ n: 'Complots et sectes', p: 3, l: [`
Quelle forme aurait la Terre, selon certains complotistes ?|Plate|plat,un disque,disque,terre plate,une galette
Quelle base secrète du Nevada cacherait des extraterrestres, selon la rumeur ?|La Zone 51|Zone 51,Area 51,51
Quelle série a pour slogan « La vérité est ailleurs » ?|X-Files|The X-Files,X Files,Aux frontières du réel
Quel mot désigne les traînées d'avion que certains croient toxiques ?|Les chemtrails|chemtrails,chemtrail
Quel Français dit avoir rencontré des extraterrestres en 1973 et a fondé son mouvement ?|Raël|Claude Vorilhon,Vorilhon
Quelle mouvance complotiste est née de messages anonymes signés d'une seule lettre en 2017 ?|QAnon|Q Anon,Q
Quel village de l'Aude devait échapper à la fin du monde de 2012, selon une rumeur ?|Bugarach
Quelle secte japonaise attaque le métro de Tokyo au gaz sarin en 1995 ?|Aum Shinrikyō|Aum,Aum Shinrikyo,secte Aum,Aoum,la secte Aum
Quelle secte californienne attendait un vaisseau caché derrière la comète Hale-Bopp ?|Heaven's Gate|Heavens Gate,La Porte du paradis,Porte du paradis
Quelle ville allemande n'existerait pas, selon un canular de 1994 ?|Bielefeld`, `
Sur quel astre l'homme n'aurait jamais marché, selon une théorie du complot ?|La Lune|Lune
Quel peuple aurait annoncé la fin du monde pour décembre 2012 ?|Les Mayas|Mayas,Maya
Dans quelle ville du Nouveau-Mexique un ovni se serait-il écrasé en 1947 ?|Roswell
Quel cinéaste aurait tourné les images d'Apollo 11 en studio, selon une rumeur ?|Stanley Kubrick*
Quelle société secrète, fondée en Bavière en 1776, tirerait encore les ficelles du monde ?|Les Illuminati|Illuminati,Illuminatis,Illuminés de Bavière
Quel gourou californien est condamné pour les meurtres commis par sa « famille » en 1969 ?|Charles Manson*
Quel programme secret de la CIA cherchait à contrôler les esprits avec du LSD ?|MK-Ultra|MKUltra,MK Ultra,Projet MK-Ultra
Quel programme de recherche en Alaska contrôlerait la météo, selon les complotistes ?|HAARP|HARP
Quelle commission conclut en 1964 qu'un tireur isolé a tué Kennedy ?|La commission Warren|Warren,commission Warren,rapport Warren
Quel empereur n'aurait jamais existé, selon la théorie du « temps fantôme » ?|Charlemagne|Charles le Grand`, `
Quelle société secrète inventée par Pierre Plantard est au cœur du Da Vinci Code ?|Le Prieuré de Sion|Prieuré de Sion,Sion
Dans quelle ville du Texas le FBI assiège-t-il la secte de David Koresh en 1993 ?|Waco
Quelle société secrète d'étudiants de Yale a accueilli les deux présidents Bush ?|Skull and Bones|Skull & Bones,Skulls and Bones`] },
{ n: 'Arlon', p: 1, l: [`
Dans quel pays se trouve la ville d'Arlon ?|La Belgique|Belgique,en Belgique,Royaume de Belgique
Quel tout petit pays commence à quelques kilomètres à l'est d'Arlon ?|Le Luxembourg|Luxembourg,Grand-Duché,Grand-Duché de Luxembourg,au Luxembourg
Géants, chars et confettis : quelle fête envahit les rues d'Arlon à la mi-carême ?|Le carnaval|carnaval,cavalcade,la cavalcade,grande cavalcade,carnaval d'Arlon
Quelle marque italienne de chocolat fabrique des Kinder dans son usine d'Arlon ?|Ferrero|groupe Ferrero,Ferrero Rocher
Quel apéritif de mai, à base de vin blanc et d'herbe des bois, fait la fierté d'Arlon ?|Le maitrank|maitrank,maitranc,maytrank,mai trank,maidrank,Maiwein,vin de mai
Quelle rivière prend sa source en plein centre d'Arlon ?|La Semois|Semois,Semoy,la Semoy
Quelle langue, cousine de l'allemand, parlaient les anciens d'Arlon ?|Le luxembourgeois|luxembourgeois,lëtzebuergesch,francique mosellan,francique,francique luxembourgeois,patois luxembourgeois,patois arlonais,arlonais
Quel nom portait Arlon à l'époque romaine ?|Orolaunum|Orolaunum vicus,Orolanum,Orolaunium
À Arlon, la tour romaine Jupiter a une sœur jumelle. Quel dieu lui donne son nom ?|Neptune|tour Neptune,la tour Neptune,le dieu Neptune
Quelle comtesse du XIIIe siècle a fondé l'abbaye de Clairefontaine, aux portes d'Arlon ?|Ermesinde|comtesse Ermesinde,Ermesinde de Luxembourg,Ermesinde II,Ermesinda,Ermesinde de Namur`, `
Quelle langue parle-t-on surtout à Arlon ?|Le français|français,french
Comment appelle-t-on les habitants d'Arlon ?|Les Arlonais|Arlonais,Arlonaise,Arlonaises,Arlonais et Arlonaises
Dans quelle région, la même que Namur et Liège, se trouve Arlon ?|La Wallonie|Wallonie,Région wallonne,en Wallonie
Comment appelle-t-on les gens d'Arlon qui vont chaque jour travailler dans le pays voisin ?|Les frontaliers|frontaliers,frontalier,travailleurs frontaliers,transfrontaliers,navetteurs,navetteur
Quelle autoroute relie Bruxelles à Arlon en passant par Namur ?|L'E411|E411,E 411,la E411,autoroute E411,A4,A 4
Quel général américain, héros de la bataille des Ardennes, a son mémorial à Arlon ?|George Patton*|Patton,général Patton,George S. Patton
Quel lieu de culte, bâti à Arlon en 1865, a été le premier du genre construit dans le pays ?|La synagogue|synagogue,une synagogue,synagogue d'Arlon
Quelle plante, surnommée « reine des bois », parfume l'apéritif typique d'Arlon ?|L'aspérule odorante|aspérule odorante,aspérule,Waldmeister,gaillet odorant
Quel historien, spécialiste de Clovis, est né à Arlon en 1847 ?|Godefroid Kurth*|Kurth,Kurt,Godefroy Kurth
Géant du folklore d'Arlon, comment s'appelle le « marieur » en patois local ?|Hellechtsmann|Hellechtsman,Hielechtsmann,Helleschtsmann,Hellichtsmann`, `
Quel Diable Rouge, passé par l'Atalanta et Leicester, est né à Arlon ?|Timothy Castagne*|Castagne,Tim Castagne
Comment s'appelle la butte d'Arlon où se dresse l'église Saint-Donat ?|La Knippchen|Knippchen,Knipchen,Knippen,Knipp,Knippschen
Quel trésor du XVIe siècle, venu du village de Fisenne, est exposé au musée Gaspar ?|Un retable|retable,le retable,retable de Fisenne,retable anversois`] },
{ n: 'Le Mans', p: 1, l: [`
Dans quel pays se trouve la ville du Mans ?|La France|France,en France
Quelle charcuterie de porc, à tartiner sur du pain, a fait la réputation du Mans ?|Les rillettes|rillettes,rillette,rillettes du Mans,rillettes de porc
Quel train met Le Mans à environ une heure de Paris ?|Le TGV|TGV,train à grande vitesse,TGV Atlantique,TGV Inoui,Inoui,Ouigo
Le Mans est la préfecture de quel département ?|La Sarthe|Sarthe,72,le 72
Comment appelle-t-on les habitants du Mans ?|Les Manceaux|Manceaux,Manceau,Mancelles,Mancelle,Manceaux et Mancelles
Comment s'appelle la longue ligne droite du circuit des 24 Heures du Mans ?|Les Hunaudières|Hunaudières,ligne droite des Hunaudières,Mulsanne,ligne droite de Mulsanne,Mulsanne Straight
Quel pionnier américain a stupéfié l'Europe en volant près du Mans en août 1908 ?|Wilbur Wright*|Wright,Wilbur,frères Wright
Quel roi d'Angleterre, mari d'Aliénor d'Aquitaine, est né au Mans en 1133 ?|Henri II|Henri 2,Henry II,Henry 2,Henri II Plantagenêt,Henri Plantagenêt,Henri II d'Angleterre
Avec quelle ville allemande Le Mans est-il lié depuis l'an 836 ?|Paderborn|Paderborne,Paderbon
Quel général a perdu la bataille du Mans face aux Prussiens en janvier 1871 ?|Alfred Chanzy*|Chanzy,général Chanzy,Antoine Chanzy`, `
Quel véhicule pilote-t-on aux célèbres 24 Heures du Mans, nées en 1923 ?|Une voiture|voiture,voitures,des voitures,automobile,automobiles,auto,autos,bagnole,voiture de course,bolide,prototype,hypercar
Depuis 1978, Le Mans a aussi ses 24 Heures sur deux roues à moteur. Avec quel engin ?|La moto|moto,motos,des motos,motocyclette
Les ruelles du vieux Mans servent de décor à un film de 1990 sur un héros au grand nez. Lequel ?|Cyrano de Bergerac|Cyrano
Dans le film Le Mans 66, quel constructeur américain défie Ferrari ?|Ford|Ford Motor Company,Ford GT40
Quelle compagnie d'assurances née au Mans promettait « zéro tracas, zéro blabla » ?|MMA|Mutuelles du Mans,Mutuelle du Mans,Mutuelles du Mans Assurances
Quel acteur, surnommé « The King of Cool », pilote dans le film Le Mans, sorti en 1971 ?|Steve McQueen*|McQueen,Mc Queen,Steve Mc Queen
Quelle dynastie de rois d'Angleterre donne son nom à la vieille ville du Mans ?|Les Plantagenêts|Plantagenêts,Plantagenêt,cité Plantagenêt,dynastie Plantagenêt
Quelle reine, veuve de Richard Cœur de Lion, a fondé l'abbaye de l'Épau, aux portes du Mans ?|Bérengère de Navarre|Bérengère,Bérangère,Bérangère de Navarre,reine Bérengère
Quel fondeur de cloches du Mans a créé L'Obéissante, un omnibus à vapeur, en 1873 ?|Amédée Bollée*|Bollée,Amédée Bollée père
Sur quelle marque française Lagache et Léonard finissent-ils en tête au Mans en 1923 ?|Chenard et Walcker|Chenard & Walcker,Chenard Walcker,Chenard et Walker,Chenard Walker,Chenard`, `
Quelles sœurs, bonnes au Mans, ont tué leur patronne et sa fille en 1933 ?|Les sœurs Papin|sœurs Papin,soeurs Papin,Papin,Christine et Léa Papin,Christine et Léa
Quel peuple gaulois a donné son nom au Mans ?|Les Cénomans|Cénomans,Cénoman,Aulerques Cénomans,Aulerques,Cenomani
Quel écrivain, chanoine au Mans, y fait commencer Le Roman comique ?|Paul Scarron*|Scarron,Scaron`] }
];
for (const { n, p, l } of NEUFS) BETS.push({ n, p, q: lire(l[0]), q2: lire(l[1]), q3: [null, null, null, null, null, null, null, ...lire(l[2])] });
})();
