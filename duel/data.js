// Questions : "question|réponse affichée|autres réponses acceptées, séparées par des virgules"
// Une * après la réponse : le nom de famille seul suffit.
// Ordre des thèmes : films, séries, jeux vidéo, pop culture, histoire-géo, sciences et arts.
// Chaque thème contient trois niveaux : facile, moyen, difficile.
const RAW_Q = [
[`
Quel film de James Cameron raconte le naufrage d'un paquebot en 1912 ?|Titanic
Quel hobbit porte l'Anneau jusqu'au Mordor dans Le Seigneur des anneaux ?|Frodon Sacquet|Frodon,Frodo,Frodo Baggins
Quel archéologue au fouet est joué par Harrison Ford ?|Indiana Jones|Indy
Dans Star Wars, qui est le père de Luke Skywalker ?|Dark Vador|Darth Vader,Vador,Anakin Skywalker,Anakin
Comment s'appelle le petit poisson que Marlin cherche dans tout l'océan ?|Nemo
Quel réalisateur a signé Jurassic Park et E.T. ?|Steven Spielberg*
Quel film de 2009 se déroule sur la lune Pandora ?|Avatar
Comment s'appelle le cow-boy de Toy Story ?|Woody
Dans Matrix, quelle est la couleur de la pilule que choisit Neo ?|Rouge
Quel super-héros se cache derrière Bruce Wayne ?|Batman
Quel acteur joue Jack Sparrow ?|Johnny Depp*
Dans quelle école de magie étudie Harry Potter ?|Poudlard|Hogwarts
Comment s'appelle le lionceau qui devient roi dans le dessin animé de 1994 ?|Simba
Quel animal est Rémy, le héros de Ratatouille ?|Un rat|rat
Dans quel film Omar Sy s'occupe-t-il d'un homme tétraplégique ?|Intouchables
Quelle voiture sert de machine à voyager dans le temps dans Retour vers le futur ?|DeLorean|DMC DeLorean,DeLorean DMC
Quel est le métier de Léon dans le film de Luc Besson ?|Tueur à gages|tueur,nettoyeur,assassin
Quel ogre vert vit dans un marais avec un âne bavard ?|Shrek
Dans quel film Jim Carrey trouve-t-il un objet qui lui donne un visage vert et des pouvoirs délirants ?|The Mask|Le Masque,Mask
Quel boxeur de Philadelphie est joué par Sylvester Stallone ?|Rocky Balboa|Rocky,Balboa
Dans quel film de Christopher Nolan Heath Ledger joue-t-il le Joker ?|The Dark Knight|Le Chevalier noir,Dark Knight,The Dark Knight Le Chevalier noir
Quelle reine chante « Libérée, délivrée » ?|Elsa
Quel agent secret porte le matricule 007 ?|James Bond*
Quelle nounou magique arrive par les airs avec son parapluie ?|Mary Poppins
Quel colosse vert furieux est l'autre visage de Bruce Banner ?|Hulk
Quel petit robot nettoie une Terre abandonnée dans un film Pixar ?|WALL-E|Wall E,Walle
Quel gorille géant grimpe en haut de l'Empire State Building ?|King Kong
Quel est le prénom du garçon oublié dans Maman, j'ai raté l'avion ?|Kevin|Kevin McCallister
Quel acteur joue le Terminator ?|Arnold Schwarzenegger*
Quelle fille de chef polynésien prend la mer avec le demi-dieu Maui ?|Vaiana|Moana
`,`
Qui a réalisé Pulp Fiction ?|Quentin Tarantino*
Quel acteur incarne Maximus dans Gladiator ?|Russell Crowe*
Quel film de Bong Joon-ho a reçu l'Oscar du meilleur film en 2020 ?|Parasite
Comment s'appelle l'ordinateur de bord de 2001, l'Odyssée de l'espace ?|HAL 9000|HAL,CARL
Dans quel hôtel se passe Shining ?|L'hôtel Overlook|Overlook
Quel réalisateur a signé Alien et Blade Runner ?|Ridley Scott*
Quelle actrice joue la Mariée dans Kill Bill ?|Uma Thurman*
Qui a composé la musique de Star Wars ?|John Williams*
Quel film de 1999 a pour première règle de ne surtout pas en parler ?|Fight Club
Quel est le prénom de l'héroïne jouée par Audrey Tautou à Montmartre en 2001 ?|Amélie|Amélie Poulain
Quel acteur joue le rôle-titre de Joker, sorti en 2019 ?|Joaquin Phoenix*
Dans Inception, quel objet Cobb fait-il tourner pour savoir s'il rêve ?|Une toupie|toupie
Quel studio japonais a produit Mon voisin Totoro ?|Studio Ghibli|Ghibli
Quel est le nom de la planète des sables dans Dune ?|Arrakis
Quel réalisateur français a signé Le Cinquième Élément ?|Luc Besson*
Quel personnage de Tom Hanks traverse les États-Unis en courant ?|Forrest Gump|Forrest
Quels humoristes sont derrière La Cité de la peur ?|Les Nuls|nuls
Dans Le Dîner de cons, avec quoi François Pignon fabrique-t-il ses maquettes ?|Des allumettes|allumettes
Quel film des frères Coen suit un amateur de bowling surnommé le Duc ?|The Big Lebowski|Big Lebowski
Quelle actrice joue Ellen Ripley dans Alien ?|Sigourney Weaver*
Quel tueur au visage brûlé attaque ses victimes dans leurs rêves ?|Freddy Krueger*|Freddy
Quel film de Damien Chazelle oppose un jeune batteur à son professeur tyrannique ?|Whiplash
Quel clown terrorise la ville de Derry dans Ça ?|Pennywise|Grippe-Sou,Grippe Sou
Quel réalisateur a signé Interstellar et Oppenheimer ?|Christopher Nolan*
Quelle actrice joue Mia dans La La Land ?|Emma Stone*
Quel tueur cannibale est joué par Anthony Hopkins ?|Hannibal Lecter*|Hannibal
Quel réalisateur a signé Beetlejuice et Edward aux mains d'argent ?|Tim Burton*
Quelle troupe a joué Les Bronzés et Le Père Noël est une ordure ?|Le Splendid|Splendid,La troupe du Splendid
Dans quel film Bill Murray revit-il sans arrêt la même journée ?|Un jour sans fin|Groundhog Day
À combien de miles à l'heure la DeLorean voyage-t-elle dans le temps ?|88
`,`
Qui a réalisé Les Sept Samouraïs ?|Akira Kurosawa*
Quel film français muet a gagné l'Oscar du meilleur film en 2012 ?|The Artist
Quel est le dernier mot de Charles Foster Kane dans Citizen Kane ?|Rosebud
Quel réalisateur soviétique a signé Stalker et Solaris ?|Andreï Tarkovski*|Tarkovsky
Dans quel film de Hitchcock un photographe immobilisé épie-t-il ses voisins ?|Fenêtre sur cour|Rear Window
Quel acteur joue Travis Bickle dans Taxi Driver ?|Robert De Niro|De Niro
Comment s'appelle le vaisseau du premier Alien ?|Le Nostromo|Nostromo
Quel film de Fritz Lang sorti en 1927 imagine une ville du futur ?|Metropolis
Qui a réalisé Mulholland Drive ?|David Lynch*
Quel directeur de la photographie a gagné l'Oscar pour Blade Runner 2049 ?|Roger Deakins*
Quel réalisateur danois a signé Drive avec Ryan Gosling ?|Nicolas Winding Refn*|Winding Refn
Quel film a remporté la Palme d'or en 2023 ?|Anatomie d'une chute
Qui a composé la musique de Psychose ?|Bernard Herrmann*
Dans quel film de Godard Jean-Paul Belmondo donne-t-il la réplique à Jean Seberg ?|À bout de souffle
Dans Blade Runner, quel test permet de repérer les réplicants ?|Voight-Kampff|test de Voight-Kampff
Quel réalisateur sud-coréen a signé Old Boy ?|Park Chan-wook|Chan-wook Park
Quel personnage joué par Skeet Ulrich se cache sous le masque de Ghostface dans le premier Scream ?|Billy Loomis*|Billy
Quel film de Sergio Leone se termine par un duel à trois dans un cimetière ?|Le Bon, la Brute et le Truand
Quelle réalisatrice a été la première femme à gagner l'Oscar de la réalisation ?|Kathryn Bigelow*
Quel film de John Carpenter se déroule dans une base en Antarctique ?|The Thing|La Chose
Quel est le titre original des Dents de la mer ?|Jaws
Quel film de Stanley Kubrick suit Alex et ses droogies ?|Orange mécanique|A Clockwork Orange
Qui a réalisé La Grande Illusion ?|Jean Renoir*
Quel film de Billy Wilder se termine par la réplique « Nobody's perfect » ?|Certains l'aiment chaud|Some Like It Hot
Quelle réalisatrice a signé Cléo de 5 à 7 ?|Agnès Varda*
Quel réalisateur suédois a signé Le Septième Sceau ?|Ingmar Bergman*
Quel film de Jane Campion a reçu la Palme d'or en 1993 ?|La Leçon de piano|The Piano
Qui a composé la musique du film Le Bon, la Brute et le Truand ?|Ennio Morricone*
Quel film de Martin Scorsese a reçu l'Oscar du meilleur film en 2007 ?|Les Infiltrés|The Departed
Quel acteur joue le pétrolier de There Will Be Blood ?|Daniel Day-Lewis|Day-Lewis,Day Lewis
`],
[`
Dans Friends, comment s'appelle le café où se retrouve la bande ?|Central Perk
Quel professeur de chimie devient Heisenberg dans Breaking Bad ?|Walter White*|Walter
Comment s'appelle la machine à voyager dans le temps de Doctor Who ?|Le TARDIS|TARDIS
Quel siège se disputent les familles de Game of Thrones ?|Le Trône de fer|Iron Throne
Dans quelle ville vivent les Simpson ?|Springfield
Dans Stranger Things, quel nom porte la fille aux pouvoirs psychiques ?|Onze|Eleven,Elfe
Quelle série coréenne fait jouer des gens endettés à « 1, 2, 3, soleil » ?|Squid Game
Quel est le métier de Gregory House ?|Médecin|docteur
Quel détective du 221B Baker Street est joué par Benedict Cumberbatch ?|Sherlock Holmes*|Sherlock
Quels ennemis du Docteur crient « Exterminer ! » ?|Les Daleks|Dalek
Dans La Casa de papel, quel peintre est représenté sur les masques ?|Salvador Dalí*
Quelle série raconte la vie de Ted, Barney, Marshall, Lily et Robin ?|How I Met Your Mother|HIMYM
Quel roi est joué par Alexandre Astier dans Kaamelott ?|Le roi Arthur|Arthur
Quel papa jaune travaille à la centrale nucléaire et adore les donuts ?|Homer Simpson|Homer
Dans The Walking Dead, quelles créatures ont envahi le monde ?|Des zombies|zombie,rôdeurs,rôdeur,morts-vivants
Quelle série Netflix avec Jenna Ortega suit la fille de la famille Addams ?|Mercredi|Wednesday
Dans quelle série Omar Sy joue-t-il un voleur passionné d'Arsène ?|Lupin
Comment s'appelle le patron gaffeur joué par Steve Carell dans The Office ?|Michael Scott*|Michael
Quel petit être vert est protégé par le Mandalorien ?|Grogu|Bébé Yoda,Baby Yoda
Quel agent du FBI fait équipe avec Dana Scully ?|Fox Mulder*
Quelle série raconte l'histoire des Targaryen avant Game of Thrones ?|House of the Dragon
Comment s'appelle le père dans la série Malcolm ?|Hal
Quelle éponge vit dans un ananas au fond de la mer ?|Bob l'éponge|Bob
Quel grand chien peureux chasse les fantômes avec Sammy ?|Scooby-Doo|Scooby,Scooby Doo
Quel justicier masqué signe d'un Z à la pointe de l'épée ?|Zorro
Quel lieutenant en imperméable parle sans arrêt de sa femme ?|Columbo
Dans quel quartier chic le Prince joué par Will Smith débarque-t-il ?|Bel-Air|Bel Air
Quelle série médicale suit le docteur Meredith Grey ?|Grey's Anatomy|Greys Anatomy
Quelle série suit les physiciens Sheldon et Leonard ?|The Big Bang Theory|Big Bang Theory
Quel enfant en anorak orange meurt sans arrêt dans South Park ?|Kenny|Kenny McCormick
`,`
Quel acteur joue le Dixième Docteur dans Doctor Who ?|David Tennant*
Dans quelle ville se déroule The Wire ?|Baltimore
Quel avocat véreux de Breaking Bad a eu droit à sa propre série ?|Saul Goodman*|Saul,Jimmy McGill
De quelle planète vient le Docteur dans Doctor Who ?|Gallifrey
Quel est le nom de famille de Tommy dans Peaky Blinders ?|Shelby
Quel est le numéro du vol Oceanic qui s'écrase dans Lost ?|815|vol 815,Oceanic 815
Pour quelle entreprise travaillent les employés de Severance ?|Lumon|Lumon Industries
Qui a créé Black Mirror ?|Charlie Brooker*
Quel acteur joue Tyrion Lannister ?|Peter Dinklage*
Quelle jeune fille est retrouvée morte au début de Twin Peaks ?|Laura Palmer*|Laura
Quel acteur joue Joel dans la série The Last of Us ?|Pedro Pascal*
Quelle est la devise de la maison Stark ?|L'hiver vient|Winter is coming
Dans quelle ville se passe Stranger Things ?|Hawkins
Dans quelle ville vit Dexter au début de sa série ?|Miami
Quelle série suit les Roy, propriétaires d'un empire des médias ?|Succession
Dans Kaamelott, qui forme un duo inséparable avec Karadoc ?|Perceval|Perceval le Gallois
Quel est le nom de code de Mathieu Kassovitz dans Le Bureau des légendes ?|Malotru
Quelle série d'animation suit un savant alcoolique et son petit-fils ?|Rick et Morty|Rick and Morty
Quelles statues de Doctor Who bougent dès qu'on ne les regarde plus ?|Les Anges pleureurs|Anges pleureurs,Weeping Angels
Qui est le chef des Sept dans The Boys ?|Homelander|Le Protecteur,Protecteur
Dans quelle série trouve-t-on l'agence de pub Sterling Cooper ?|Mad Men
Quelle actrice joue Buffy contre les vampires ?|Sarah Michelle Gellar*
Dans quelle rue habitent les héroïnes de Desperate Housewives ?|Wisteria Lane|Wisteria
Comment s'appelle la main coupée qui aide Mercredi Addams ?|La Chose|Chose,Thing
Quel détective bourré de phobies est joué par Tony Shalhoub ?|Adrian Monk*
Quelle actrice joue Daenerys Targaryen ?|Emilia Clarke*
Quelle mini-série de 2019 raconte l'explosion d'une centrale soviétique ?|Chernobyl|Tchernobyl
Quel agent est joué par Kiefer Sutherland dans 24 Heures chrono ?|Jack Bauer*
Dans quelle ville se déroule Breaking Bad ?|Albuquerque
Quel est le prénom du barman des Simpson ?|Moe|Moe Szyslak
`,`
Qui a incarné le tout premier Docteur dans Doctor Who ?|William Hartnell*
En quelle année Doctor Who a-t-elle été diffusée pour la première fois ?|1963
Qui a créé Les Soprano ?|David Chase*
Dans quel État américain se déroule la première saison de True Detective ?|Louisiane|Louisiana
Quel est le vrai prénom de Onze dans Stranger Things ?|Jane|Jane Ives,Jane Hopper
Comment s'appelle le restaurant de poulet de Gus Fring dans Breaking Bad ?|Los Pollos Hermanos|Pollos Hermanos
Quel acteur joue Omar Little dans The Wire ?|Michael K. Williams*|Michael Williams
Quel scénariste a relancé Doctor Who en 2005 ?|Russell T Davies*|Russell Davies
Qui a composé le générique de Game of Thrones ?|Ramin Djawadi*
Dans Twin Peaks, à qui l'agent Cooper s'adresse-t-il sur son dictaphone ?|Diane
Quelle compagne du Docteur est jouée par Catherine Tate ?|Donna Noble*|Donna
Comment s'appelle le groupe de hackers de Mr. Robot ?|fsociety|f society
Quel village du pays de Galles sert de décor à la série Le Prisonnier ?|Portmeirion
Quel numéro porte le héros de la série Le Prisonnier ?|6|numéro 6
Comment s'appelle la fille aînée de Don Draper dans Mad Men ?|Sally|Sally Draper
Quelle série allemande se déroule dans la ville de Winden ?|Dark
Comment s'appellent les robots ennemis des humains dans Battlestar Galactica ?|Les Cylons|Cylon
Quel est le prénom du frère de Jimmy dans Better Call Saul ?|Chuck|Charles,Chuck McGill
Quel acteur joue Harold Saxon, alias le Maître, dans Doctor Who ?|John Simm*
Quel est le prénom de Kramer dans Seinfeld ?|Cosmo
Quelle série de David Simon se passe à La Nouvelle-Orléans après Katrina ?|Treme
Dans Six Feet Under, quelle entreprise familiale tiennent les Fisher ?|Des pompes funèbres|pompes funèbres,croque-mort,croque-morts,funérarium
Qui a créé Twin Peaks avec David Lynch ?|Mark Frost*
Quelle série de Phoebe Waller-Bridge a reçu l'Emmy de la meilleure comédie en 2019 ?|Fleabag
Quel acteur joue Don Draper dans Mad Men ?|Jon Hamm*
Comment s'appelle le club de strip-tease des Soprano ?|Le Bada Bing|Bada Bing
Quelle chaîne américaine a produit Les Soprano et The Wire ?|HBO
Quelle série danoise suit la Première ministre Birgitte Nyborg ?|Borgen
Quel nom le fils de Walter White se choisit-il dans Breaking Bad ?|Flynn
Qui a créé La Quatrième Dimension en 1959 ?|Rod Serling*
`],
[`
Quel plombier moustachu est la mascotte de Nintendo ?|Mario|Super Mario
Quel Pokémon jaune accompagne Sacha ?|Pikachu
Dans quel jeu construit-on avec des blocs en évitant les Creepers ?|Minecraft
Quel hérisson bleu court à toute vitesse ?|Sonic
Comment s'appelle la princesse d'Hyrule ?|Zelda|Princesse Zelda
Comment s'appelle le héros des jeux The Legend of Zelda ?|Link
Quelle aventurière pille des tombes dans Tomb Raider ?|Lara Croft*|Lara
Quel battle royale d'Epic Games commence par un saut depuis un bus volant ?|Fortnite
Dans Pac-Man, qui poursuit le héros ?|Des fantômes|fantôme
Quel jeu de simulation de vie fait parler ses personnages en simlish ?|Les Sims|The Sims
Quelle série de jeux se passe à Liberty City, Vice City ou Los Santos ?|Grand Theft Auto|GTA
Quel frère de Mario porte du vert ?|Luigi
Quel jeu mélange foot et voitures ?|Rocket League
Quel jeu venu d'URSS consiste à emboîter des pièces de quatre carrés ?|Tetris
Quelle entreprise fabrique la PlayStation ?|Sony
Quel gorille lance des tonneaux sur Mario ?|Donkey Kong
Dans Among Us, comment appelle-t-on le traître ?|L'imposteur|imposteur,impostor
Dans quelle série de jeux incarne-t-on Geralt de Riv ?|The Witcher|Witcher,Le Sorceleur
Quel méchant à carapace enlève sans arrêt la princesse Peach ?|Bowser
Quelle série d'Ubisoft oppose des tueurs à capuche aux Templiers ?|Assassin's Creed|Assassins Creed
Quel jeu de rythme se joue avec une guitare en plastique ?|Guitar Hero|Rock Band
Quelle boule rose de Nintendo aspire ses ennemis ?|Kirby
Quel renard à deux queues est l'ami de Sonic ?|Tails
Quelle console portable Nintendo a-t-elle sortie en 1989 ?|Game Boy|La Game Boy,Gameboy
Quelle entreprise fabrique la Xbox ?|Microsoft
Quel dinosaure vert sert de monture à Mario ?|Yoshi
Comment s'appelait la série de foot devenue EA Sports FC ?|FIFA
Quel marsupial orange casse des caisses en tournant sur lui-même ?|Crash Bandicoot|Crash
Dans quelle série de jeux doit-on rembourser le raton laveur Tom Nook ?|Animal Crossing
Dans quel jeu de course se lance-t-on des carapaces et des bananes ?|Mario Kart
`,`
Quel héros blond de Final Fantasy VII porte une énorme épée ?|Cloud|Cloud Strife
Quel éditeur français a créé Rayman ?|Ubisoft
Quel scientifique à lunettes est le héros de Half-Life ?|Gordon Freeman*|Gordon
Dans Portal, quelle intelligence artificielle promet un gâteau ?|GLaDOS
Quel studio a créé Dark Souls et Elden Ring ?|FromSoftware|From Software
Dans quel jeu visite-t-on la ville sous-marine de Rapture ?|BioShock
Comment s'appelle le cheval de Link ?|Epona
Quelle chasseuse de primes est l'héroïne de Metroid ?|Samus Aran*|Samus
Qui a créé Metal Gear Solid ?|Hideo Kojima*
Quelle adolescente accompagne Joel dans The Last of Us ?|Ellie|Ellie Williams
Quel hors-la-loi incarne-t-on au début de Red Dead Redemption II ?|Arthur Morgan*|Arthur
Quelle entreprise a créé le virus T dans Resident Evil ?|Umbrella|Umbrella Corporation
Dans quel pays se trouve le studio qui a créé The Witcher 3 ?|Pologne
Quel jeu de Toby Fox permet d'épargner tous les monstres ?|Undertale
Comment s'appelle le fils de Kratos dans God of War ?|Atreus|Loki
Quel chasseur de trésors est le héros d'Uncharted ?|Nathan Drake*|Nathan,Nate
Quel studio fondé à Lyon a créé Dishonored ?|Arkane Studios|Arkane
Quel jeu d'un studio montpelliérain a été élu jeu de l'année aux Game Awards 2025 ?|Clair Obscur: Expedition 33|Clair Obscur,Expedition 33
Quelle console de Nintendo est sortie en mars 2017 ?|Nintendo Switch|Switch
Comment s'appelle la monnaie dans les jeux Zelda ?|Les rubis|rubis,rupees
Quel super-soldat en armure verte est le héros de Halo ?|Master Chief|Major,John 117
Dans Street Fighter, quel karatéka au bandeau rouge lance des Hadoken ?|Ryu
Quel petit dragon violet est devenu célèbre sur la première PlayStation ?|Spyro
Quel studio a créé World of Warcraft ?|Blizzard|Blizzard Entertainment
Dans quelle ville se déroule Resident Evil 2 ?|Raccoon City|Raccoon
Quel éditeur se cache derrière GTA et Red Dead Redemption ?|Rockstar Games|Rockstar
Quel studio a créé League of Legends ?|Riot Games|Riot
Quel jeu de ferme a été créé par une seule personne, alias ConcernedApe ?|Stardew Valley
Quelle chasseuse rousse affronte des machines dans Horizon ?|Aloy
Quel Florentin incarne-t-on dans Assassin's Creed II ?|Ezio Auditore*|Ezio
`,`
Qui a créé Tetris ?|Alekseï Pajitnov*|Alexey Pajitnov
Quel nom portait Mario dans le premier Donkey Kong ?|Jumpman
Quel studio australien a développé Hollow Knight ?|Team Cherry
Qui est le créateur de Pokémon ?|Satoshi Tajiri*
Quel jeu d'Atari sorti en 1972 simule une partie de tennis de table ?|Pong
Quelle est la dernière console de salon fabriquée par Sega ?|Dreamcast
Dans quelle ville se déroule Bloodborne ?|Yharnam
Quel Français a créé Another World ?|Éric Chahi*
Quel est le prénom du héros de Silent Hill 2 ?|James|James Sunderland,Sunderland
Quel compositeur a signé les musiques des premiers Final Fantasy ?|Nobuo Uematsu*
Comment s'appelle le vaisseau du commandant Shepard dans Mass Effect ?|Normandy|SSV Normandy
Qui dirigeait la création de Shenmue ?|Yu Suzuki*
Qui a créé Papers, Please et Return of the Obra Dinn ?|Lucas Pope*
Quel lieutenant fait équipe avec le héros de Disco Elysium ?|Kim Kitsuragi*|Kim
Quel Pokémon porte le numéro 1 du Pokédex ?|Bulbizarre|Bulbasaur
Sur quelle planète se déroule le premier Metroid ?|Zebes
Quel studio a créé Shadow of the Colossus ?|Team Ico
Quel mangaka a dessiné les personnages de Dragon Quest ?|Akira Toriyama*
Quel jeu de Jonathan Blow sorti en 2008 permet de remonter le temps ?|Braid
Dans Baldur's Gate 3, quel vampire peut rejoindre le groupe ?|Astarion
Comment s'appelle la région de Skyrim dans la version française ?|Bordeciel
Quel studio a créé Doom en 1993 ?|id Software
Quel studio parisien a créé Heavy Rain ?|Quantic Dream
Quel Français a créé Alone in the Dark ?|Frédérick Raynal*
Qui a composé l'essentiel de la musique de Chrono Trigger ?|Yasunori Mitsuda*
Dans quelle ville commence Half-Life 2 ?|Cité 17|City 17
Quelle entreprise japonaise a créé Space Invaders ?|Taito
Sous quel nom la Mega Drive est-elle sortie en Amérique du Nord ?|Genesis|Sega Genesis
Qui a créé Les Sims ?|Will Wright*
Dans quel jeu de 2019 le soleil explose-t-il toutes les 22 minutes ?|Outer Wilds
`],
[`
Quel groupe de Liverpool a chanté Let It Be ?|Les Beatles|The Beatles
Quel chanteur a sorti l'album Thriller ?|Michael Jackson*
Quel ninja blond rêve de devenir Hokage ?|Naruto|Naruto Uzumaki
Quel pirate au chapeau de paille cherche le One Piece ?|Luffy|Monkey D. Luffy
Combien de boules de cristal faut-il réunir dans Dragon Ball ?|7
Quel reporter voyage avec Milou ?|Tintin
Quel petit Gaulois moustachu boit de la potion magique ?|Astérix
Quel duo français casqué a sorti Get Lucky ?|Daft Punk
Quelle chanteuse britannique a sorti Rolling in the Deep ?|Adele
Quel super-héros a été mordu par une araignée radioactive ?|Spider-Man|Peter Parker,homme araignée
Quel groupe a chanté Bohemian Rhapsody ?|Queen
Quel est le nom de Superman quand il est journaliste ?|Clark Kent*|Clark
Quel groupe de rap marseillais a chanté Je danse le Mia ?|IAM
Quelle chanteuse a des fans appelés les Swifties ?|Taylor Swift*
Quel objet de manga tue la personne dont on y écrit le nom ?|Le Death Note|Death Note
Quel chanteur belge a sorti Alors on danse ?|Stromae
Quel site de vidéos appartient à Google ?|YouTube
De quelle couleur sont les Schtroumpfs ?|Bleu|bleus
Comment s'appelle le chien d'Obélix ?|Idéfix
Quelle poupée est jouée par Margot Robbie au cinéma en 2023 ?|Barbie
Quel réseau social avait un oiseau bleu pour logo ?|Twitter|X
Quelle chanteuse a sorti Toxic et Baby One More Time ?|Britney Spears*
Quel chat orange adore les lasagnes ?|Garfield
Quelle chanteuse colombienne a sorti Hips Don't Lie ?|Shakira
Quel chanteur jamaïcain a chanté No Woman, No Cry ?|Bob Marley*
Quel groupe coréen de sept garçons a sorti Dynamite ?|BTS
Quelle super-héroïne amazone porte un lasso magique ?|Wonder Woman
Quel roi du rock a chanté Jailhouse Rock ?|Elvis Presley*|Elvis
Quelle chanteuse québécoise a chanté My Heart Will Go On ?|Céline Dion*
Quelle application de vidéos courtes a été lancée par ByteDance ?|TikTok|Tik Tok
`,`
Qui a créé One Piece ?|Eiichiro Oda*
Quel groupe a sorti l'album Nevermind en 1991 ?|Nirvana
Quel est le prénom du héros de L'Attaque des Titans ?|Eren|Eren Jäger,Eren Yeager
Quelle chanteuse a sorti l'album Back to Black ?|Amy Winehouse*
Comment s'appelle le marteau de Thor ?|Mjöllnir|Mjolnir
Quel métal recouvre le squelette de Wolverine ?|L'adamantium|adamantium
Qui a écrit et dessiné Akira ?|Katsuhiro Otomo*
Quel groupe a sorti The Dark Side of the Moon ?|Pink Floyd
Comment s'appelle le majordome de Batman ?|Alfred|Alfred Pennyworth
Qui a créé Gaston Lagaffe ?|André Franquin*
Quel rappeur a sorti The Marshall Mathers LP ?|Eminem
Dans quelle ville vit Batman ?|Gotham City|Gotham
Quel est le prénom du frère d'Edward dans Fullmetal Alchemist ?|Alphonse|Al,Alphonse Elric
Quel duo français a sorti l'album Moon Safari ?|Air
De quel pays d'Afrique fictif Black Panther est-il le roi ?|Wakanda
Quel groupe suédois a gagné l'Eurovision 1974 avec Waterloo ?|ABBA
Quel chanteur se cachait derrière Ziggy Stardust ?|David Bowie*
Quel mème de chien shiba a donné son nom à une cryptomonnaie ?|Doge|Dogecoin
Quel est le prénom du héros de Bleach ?|Ichigo|Ichigo Kurosaki
Quel duo de rap est formé par Ademo et N.O.S ?|PNL
Quel dessinateur a créé Lucky Luke ?|Morris
Dans quel manga suit-on Gon et Kirua ?|Hunter x Hunter|Hunter Hunter,HxH
Quel groupe irlandais est mené par Bono ?|U2
Dans Dragon Ball, comment s'appelle le prince des Saiyans ?|Vegeta
Quel groupe a sorti Smoke on the Water ?|Deep Purple
Quel ennemi de Batman pose sans cesse des énigmes ?|L'Homme-Mystère|Homme Mystère,Riddler,The Riddler,Le Sphinx,Sphinx
Quel dessinateur a créé Titeuf ?|Zep
Quelle chanteuse a sorti l'album Lemonade en 2016 ?|Beyoncé
Quel groupe virtuel a été imaginé par Damon Albarn et Jamie Hewlett ?|Gorillaz
Quel héros numéro un inspire Izuku dans My Hero Academia ?|All Might|Allmight
`,`
Qui a scénarisé Watchmen ?|Alan Moore*
Quel est le vrai nom d'Hergé ?|Georges Remi*
Qui est l'auteur de Berserk ?|Kentaro Miura*
Quel album de Radiohead contient Paranoid Android ?|OK Computer
Qui a fondé le label Motown ?|Berry Gordy*
Quelle est la ville natale du groupe Daft Punk ?|Paris
Quel mangaka a créé Monster et 20th Century Boys ?|Naoki Urasawa*
Quel groupe allemand pionnier de l'électro a sorti Autobahn ?|Kraftwerk
Quel dessinateur a créé L'Incal avec Alejandro Jodorowsky ?|Moebius|Jean Giraud,Giraud
Quel batteur jouait dans Led Zeppelin ?|John Bonham*
Qui a créé Corto Maltese ?|Hugo Pratt*
Quel album des Beach Boys sorti en 1966 contient God Only Knows ?|Pet Sounds
Quel est le vrai nom du Punisher ?|Frank Castle*
Quelle autrice a créé Ranma ½ et Urusei Yatsura ?|Rumiko Takahashi*
Qui a produit l'album Thriller de Michael Jackson ?|Quincy Jones*
Quel studio d'animation est à l'origine de Neon Genesis Evangelion ?|Gainax
Quel groupe de Manchester était mené par Ian Curtis ?|Joy Division
Dans la BD Blacksad, quel animal est le détective ?|Un chat|chat,chat noir
Quel dessinateur a créé Valérian avec Pierre Christin ?|Jean-Claude Mézières*
Quel rappeur a sorti l'album Illmatic en 1994 ?|Nas
Quel album de Daft Punk contient One More Time ?|Discovery
Quel festival de 1969 a vu Jimi Hendrix jouer l'hymne américain ?|Woodstock
Quel est le vrai nom de Stromae ?|Paul Van Haver|Van Haver
Qui a écrit et dessiné Maus ?|Art Spiegelman*
Qui était le bassiste de Queen ?|John Deacon*
Quel album montre les Beatles sur un passage piéton ?|Abbey Road
Qui a créé les bandes dessinées Sin City et 300 ?|Frank Miller*
Quel musicien français a sorti l'album Oxygène en 1976 ?|Jean-Michel Jarre*
Quelle autrice a signé Persepolis ?|Marjane Satrapi*
Quel groupe a sorti Blue Monday en 1983 ?|New Order
`],
[`
Quelle est la capitale de l'Italie ?|Rome
En quelle année a eu lieu la prise de la Bastille ?|1789
Quel empereur français a perdu à Waterloo ?|Napoléon|Napoléon Bonaparte,Bonaparte,Napoléon Ier,Napoléon 1er
Quel est le plus grand océan du monde ?|Le Pacifique|Pacifique,océan Pacifique
Quelle est la capitale de l'Espagne ?|Madrid
Quel roi était surnommé le Roi-Soleil ?|Louis XIV
Quel fleuve traverse Paris ?|La Seine|Seine
Quel pays a la forme d'une botte ?|L'Italie|Italie
Quelle est la plus haute montagne du monde ?|L'Everest|Everest,mont Everest
En quelle année a commencé la Première Guerre mondiale ?|1914
Quel navigateur a atteint l'Amérique en 1492 ?|Christophe Colomb*
Quelle est la capitale du Japon ?|Tokyo
Quel mur est tombé en 1989 ?|Le mur de Berlin|Berlin,mur de Berlin
Dans quel pays se trouvent les pyramides de Gizeh ?|L'Égypte|Égypte
Quelle héroïne a été brûlée à Rouen en 1431 ?|Jeanne d'Arc|Jeanne Arc
Quel est le plus grand pays du monde par sa superficie ?|La Russie|Russie
Quelle est la capitale de l'Allemagne ?|Berlin
Quel immense désert couvre le nord de l'Afrique ?|Le Sahara|Sahara
Combien d'étoiles y a-t-il sur le drapeau européen ?|12
Quelle reine de France a été guillotinée en 1793 ?|Marie-Antoinette
Quelle ville est surnommée la cité phocéenne ?|Marseille
Dans quelle ville française court-on une célèbre course de 24 heures ?|Le Mans|Mans
Quelle est la capitale du Royaume-Uni ?|Londres|London
Sur quel continent se trouve le Brésil ?|L'Amérique du Sud|Amérique du Sud,Amérique
Quel chef gaulois a été battu à Alésia ?|Vercingétorix
En quelle année s'est terminée la Seconde Guerre mondiale ?|1945
Quelle est la capitale des États-Unis ?|Washington|Washington DC,Washington D.C.
Quel est le plus haut sommet des Alpes ?|Le mont Blanc|Mont Blanc
Quel pays a pour capitale Athènes ?|La Grèce|Grèce
Quelle région est surnommée l'île de Beauté ?|La Corse|Corse
`,`
Quelle est la capitale de l'Australie ?|Canberra
Quelle est la capitale du Canada ?|Ottawa
Quel traité a été signé en 1919 dans la galerie des Glaces ?|Le traité de Versailles|Versailles,traité de Versailles
Quel roi de France a été assassiné par Ravaillac ?|Henri IV
En quelle année a eu lieu le débarquement de Normandie ?|1944
Quelle est la capitale de la Turquie ?|Ankara
Quelle ville romaine célèbre a été ensevelie par le Vésuve ?|Pompéi|Herculanum
Quel détroit sépare l'Espagne du Maroc ?|Gibraltar|détroit de Gibraltar
Sous quel président la France a-t-elle aboli la peine de mort ?|François Mitterrand*
Quel est le plus long fleuve de France ?|La Loire|Loire
Quel pays a offert la statue de la Liberté aux États-Unis ?|La France|France
Quelle est la capitale du Portugal ?|Lisbonne|Lisboa
Quel conquérant a fondé l'Empire mongol ?|Gengis Khan|Genghis Khan,Gengis
Quel est le plus petit État du monde ?|Le Vatican|Vatican,Cité du Vatican
Qui a été le premier président de la Ve République ?|Charles de Gaulle|de Gaulle,général de Gaulle
Quelle chaîne de montagnes sépare la France de l'Espagne ?|Les Pyrénées|Pyrénées
Quel pays est entièrement entouré par l'Afrique du Sud ?|Le Lesotho|Lesotho
Quelle reine d'Égypte a séduit César et Marc Antoine ?|Cléopâtre
Quelle mer très salée se trouve entre Israël et la Jordanie ?|La mer Morte|mer Morte,Morte
Quelle est la capitale de la Nouvelle-Zélande ?|Wellington
Quel président américain a été assassiné à Dallas en 1963 ?|John F. Kennedy*|JFK,John Kennedy
Quel nom portait Istanbul quand les Ottomans l'ont prise ?|Constantinople|Byzance
Quelle est la capitale du Brésil ?|Brasilia
Quelle est la capitale du Maroc ?|Rabat
Quel fleuve traverse Le Caire ?|Le Nil|Nil
Quel roi de France a été guillotiné en 1793 ?|Louis XVI|Louis 16
Quel pays est devenu le plus peuplé du monde en 2023 ?|L'Inde|Inde
Quel canal relie la Méditerranée à la mer Rouge ?|Le canal de Suez|Canal de Suez,Suez
Qui a été le premier président noir d'Afrique du Sud ?|Nelson Mandela*
Quelle est la capitale de la Norvège ?|Oslo
`,`
Quelle est la capitale du Kazakhstan ?|Astana|Noursoultan
En quelle année les Ottomans ont-ils pris Constantinople ?|1453
Quel édit de 1598 a accordé des droits aux protestants ?|L'édit de Nantes|édit de Nantes,Nantes
Quelle est la capitale du Burkina Faso ?|Ouagadougou
Qui a été couronné empereur à Rome le jour de Noël 800 ?|Charlemagne
Quel est le lac le plus profond du monde ?|Le lac Baïkal|Baïkal,lac Baïkal
Quel général carthaginois a franchi les Alpes avec des éléphants ?|Hannibal|Hannibal Barca
Près de quelle ville Charles Martel a-t-il gagné sa bataille de 732 ?|Poitiers|Tours
Quelle est la capitale de la Mongolie ?|Oulan-Bator|Ulaanbaatar
Qui était le dernier tsar de Russie ?|Nicolas II
Quel navigateur est mort pendant le premier tour du monde, qu'il avait lancé ?|Fernand de Magellan*
Quel pays a pour capitale Thimphou ?|Le Bhoutan|Bhoutan
Quels traités de 1648 mettent fin à la guerre de Trente Ans ?|Les traités de Westphalie|Westphalie,traités de Westphalie,paix de Westphalie
Quel pays a pour capitale constitutionnelle Sucre ?|La Bolivie|Bolivie
Quel roi d'Angleterre a été décapité en 1649 ?|Charles Ier|Charles 1er,Charles I,Charles 1,Charles premier
Quelle est la capitale de l'Islande ?|Reykjavik
Quel empereur romain a fait bâtir un mur dans le nord de l'Angleterre ?|Hadrien
Quelle dynastie chinoise a précédé les Qing ?|Les Ming|Ming
Quel archipel de l'Équateur a inspiré Darwin ?|Les Galápagos|Galápagos,îles Galápagos
Quel ministre de Louis XIV a développé les manufactures ?|Jean-Baptiste Colbert*
Quel cap marque la pointe sud de l'Amérique du Sud ?|Le cap Horn|Horn,cap Horn
Quelle ville était la capitale de l'Empire inca ?|Cuzco|Cusco
En quelle année Napoléon a-t-il été sacré empereur ?|1804
Quelle bataille François Ier a-t-il gagnée en 1515 ?|Marignan|La bataille de Marignan
Quelle est la capitale de la Slovénie ?|Ljubljana
Quel pays a pour capitale Bakou ?|L'Azerbaïdjan|Azerbaïdjan
Quelle reine a régné sur le Royaume-Uni de 1837 à 1901 ?|Victoria|La reine Victoria,Reine Victoria
Quel détroit sépare la Russie de l'Alaska ?|Le détroit de Béring|Détroit de Béring,Béring
Quelle dynastie de rois de France a précédé les Capétiens ?|Les Carolingiens|Carolingiens,Carolingienne
Quelle est la capitale de Madagascar ?|Antananarivo|Tananarive
`],
[`
Quelle planète est la plus proche du Soleil ?|Mercure
Quel artiste a peint La Joconde ?|Léonard de Vinci|de Vinci,Vinci,Leonardo da Vinci
Quelle est la formule chimique de l'eau ?|H2O
Quel gaz de l'air nous est indispensable pour respirer ?|L'oxygène|oxygène,dioxygène,O2
Combien de planètes compte le Système solaire ?|8
Quel peintre s'est coupé l'oreille ?|Vincent van Gogh|Van Gogh
Quel est le plus grand animal du monde ?|La baleine bleue|baleine bleue,rorqual bleu,baleine
À quel scientifique doit-on la formule E = mc² ?|Albert Einstein*
Quelle planète est surnommée la planète rouge ?|Mars
Qui a écrit Les Misérables ?|Victor Hugo*
Combien de pattes a une araignée ?|8
Quel musée parisien a une grande pyramide de verre ?|Le Louvre|Louvre,musée du Louvre
Quel organe pompe le sang ?|Le cœur|cœur
Qui a écrit Roméo et Juliette ?|William Shakespeare*
Quel astre tourne autour de la Terre ?|La Lune|Lune
Quel compositeur devenu sourd a écrit l'Ode à la joie de la Neuvième Symphonie ?|Ludwig van Beethoven*
Quel petit héros de Saint-Exupéry vit sur un astéroïde ?|Le Petit Prince|Petit Prince
Quel animal terrestre court le plus vite ?|Le guépard|guépard
À combien de degrés Celsius l'eau bout-elle au niveau de la mer ?|100|cent,100 degrés
Quel insecte fabrique le miel ?|L'abeille|abeille,abeilles
Combien de côtés a un hexagone ?|6
Quel ingénieur a donné son nom à la grande tour de fer de Paris ?|Gustave Eiffel*
Combien de dents a un adulte, dents de sagesse comprises ?|32
Quelle étoile éclaire la Terre en plein jour ?|Le Soleil|Soleil
Quel savant grec aurait crié « Eurêka ! » dans son bain ?|Archimède
Qui a écrit La Cigale et la Fourmi ?|Jean de La Fontaine|La Fontaine
Quel auteur a écrit Le Malade imaginaire ?|Molière
Quel instrument de musique a généralement 88 touches ?|Le piano|Piano
Quel sens utilise-t-on avec son nez ?|L'odorat|Odorat
Quel est le seul mammifère capable de vraiment voler ?|La chauve-souris|Chauve-souris,Chauve souris
`,`
Quel est le symbole chimique de l'or ?|Au
Qui a peint Guernica ?|Pablo Picasso*
Quelle scientifique a reçu le Nobel de physique puis celui de chimie ?|Marie Curie*
Qui a écrit Germinal ?|Émile Zola*
Quelle est la plus grande planète du Système solaire ?|Jupiter
Qui a découvert la pénicilline ?|Alexander Fleming*
Quel est l'os le plus long du corps humain ?|Le fémur|fémur
Qui a peint Les Nymphéas ?|Claude Monet*
Qui a composé Les Quatre Saisons ?|Antonio Vivaldi*
Qui a écrit 1984 ?|George Orwell*
Quel savant a formulé la loi de la gravitation universelle ?|Isaac Newton*
Quel organe produit l'insuline ?|Le pancréas|pancréas
Qui a sculpté Le Penseur ?|Auguste Rodin*
Quel gaz est le plus présent dans l'air ?|L'azote|azote,diazote,N2
Qui a écrit L'Étranger ?|Albert Camus*
Quelle planète est célèbre pour ses anneaux très visibles ?|Saturne
Combien d'os compte le corps humain adulte ?|206
Qui a peint le plafond de la chapelle Sixtine ?|Michel-Ange|Michelangelo
Quel est le premier élément du tableau périodique ?|L'hydrogène|hydrogène,H
Quel naturaliste a écrit L'Origine des espèces ?|Charles Darwin*
Qui a peint Le Cri ?|Edvard Munch*
Qui a écrit Vingt Mille Lieues sous les mers ?|Jules Verne*
Quel est le symbole chimique du fer ?|Fe
Qui a peint La Liberté guidant le peuple ?|Eugène Delacroix*
Quelle est la planète la plus chaude du Système solaire ?|Vénus
Qui a composé La Flûte enchantée ?|Wolfgang Amadeus Mozart*
Qui a écrit Madame Bovary ?|Gustave Flaubert*
Quel savant français a mis au point un vaccin contre la rage ?|Louis Pasteur*
Quel peintre a imaginé des montres molles ?|Salvador Dalí*
Combien de chromosomes contient normalement une cellule humaine ?|46
`,`
Quelle particule, prédite en 1964, a été découverte au CERN en 2012 ?|Le boson de Higgs|boson de Higgs,Higgs
Qui a peint Les Ménines ?|Diego Velázquez*
Quel est le symbole chimique du tungstène ?|W
Qui a énoncé trois lois sur le mouvement des planètes ?|Johannes Kepler*
Qui a écrit Cent ans de solitude ?|Gabriel García Márquez*|García Márquez
Qui a composé Le Sacre du printemps ?|Igor Stravinsky*|Stravinski
Quelle est la plus grande lune de Saturne ?|Titan
Quel mathématicien a démontré le dernier théorème de Fermat ?|Andrew Wiles*
Qui a peint La Jeune Fille à la perle ?|Johannes Vermeer*
Quel architecte a conçu la Sagrada Família ?|Antoni Gaudí*
Quelle scientifique a dirigé la prise du cliché 51 de l'ADN ?|Rosalind Franklin*
Quel élément chimique porte le numéro atomique 26 ?|Le fer|fer,Fe
Qui a écrit Ulysse, paru en 1922 ?|James Joyce*
Qui a peint Le Jardin des délices ?|Jérôme Bosch*
Dans quelle constellation se trouve l'étoile Bételgeuse ?|Orion
Qui a écrit Crime et Châtiment ?|Fiodor Dostoïevski*|Dostoïevsky,Dostoyevsky
Quel physicien a énoncé le principe d'incertitude en 1927 ?|Werner Heisenberg*
Quel est le plus petit os du corps humain ?|L'étrier|étrier
Quel télescope spatial a été lancé le 25 décembre 2021 ?|James Webb*|télescope James Webb,JWST
Qui a composé les Gymnopédies ?|Erik Satie*
Quel mouvement artistique André Breton a-t-il lancé avec son manifeste de 1924 ?|Le surréalisme|surréalisme
Qui a peint Le Radeau de la Méduse ?|Théodore Géricault*
Qui a peint Le Baiser, un couple couvert d'or ?|Gustav Klimt*
Quel est le symbole chimique du potassium ?|K
Quel chimiste russe a publié un tableau périodique en 1869 ?|Dmitri Mendeleïev*
Qui a écrit À la recherche du temps perdu ?|Marcel Proust*
Qui a composé le Boléro ?|Maurice Ravel*
Quel mathématicien a aidé à percer le code de la machine Enigma ?|Alan Turing*
Quelle sculptrice a signé La Valse et L'Âge mûr ?|Camille Claudel*
Qui a peint Nighthawks, un bar vu de la rue en pleine nuit ?|Edward Hopper*
`]
];

const Q = RAW_Q.map(th => th.map(lv => lv.trim().split('\n').map(l => {
  const [q, a, alt] = l.split('|');
  return { q, a: a.replace('*', ''), last: a.endsWith('*'), alt: alt ? alt.split(',') : [] };
})));

// Catégories du Bac barré, par ambiance.
const PACKS = [
{ n: 'Absurde', l: `
Une très mauvaise raison d'arriver en retard à un mariage
Un objet à ne jamais offrir à sa belle-mère
Ce que ton chat pense vraiment de toi
Un super-pouvoir totalement inutile
Un truc à crier en sautant en parachute
Le pire nom pour un restaurant
Une nouvelle discipline olympique
Ce qu'on retrouve sous le canapé
Un métier qui n'existera plus dans dix ans
Une odeur qui devrait être interdite
Un animal qui ferait un bon président
Le nom d'un yaourt de luxe
Une excuse pour ne pas faire la vaisselle
Le cadeau raté d'un quatrième Roi mage
Ce que les extraterrestres viendraient nous voler
Un ingrédient à ne pas mettre dans une crêpe
Le vrai secret des pyramides
Un prénom pour un cactus
Quelque chose de trop grand pour passer la porte
Une phobie très rare
Un mot doux pour un tracteur
La première chose que tu ferais en étant invisible
Un objet qu'on ne devrait pas lécher
Le nom d'une secte plutôt sympathique
Un bruit suspect au milieu de la nuit
Ce que le voisin cache dans son garage
Une loi absurde à voter d'urgence
Un sport à pratiquer en pyjama
Une arme ridicule pour affronter un dragon
Un truc à ne pas dire au douanier
Le parfum de glace le plus triste
Un motif de divorce entre deux pigeons
Une invention qui n'aurait jamais dû exister
Le titre de l'autobiographie d'un escargot
Une raison de réveiller tout l'immeuble
Ce qu'un fantôme fait de ses journées
Le nom d'un parfum pour chien
Une raison de porter plainte contre la Lune
Ce que ton frigo dit dans ton dos
Un mauvais nom pour un bateau
La spécialité d'un restaurant pour fantômes
Un diplôme parfaitement inutile
Ce qu'on apprend à l'école des pigeons
Le pire endroit pour éternuer
Un objet qui mériterait une médaille
La devise d'un pays qui n'existe pas
Un animal de compagnie pour un vampire
Ce qu'un nain de jardin fait la nuit
Une épreuve du permis de conduire une licorne
Un nom de catcheur pas du tout effrayant` },
{ n: 'Trash', l: `
Un truc à ne pas dire au premier rendez-vous
La pire chose à retrouver dans son lit au réveil
Un message à ne jamais envoyer à son ex
Une raison de se faire virer d'un bar
Quelque chose qu'on regrette le dimanche matin
Un mensonge classique sur une appli de rencontre
Un surnom qui casse l'ambiance au lit
Ce qu'on ne veut pas entendre chez le médecin
Une mauvaise idée après trois verres
Un truc à ne pas faire à un enterrement
Une cause de mort particulièrement bête
Un secret à emporter dans la tombe
Ce qu'on dit juste avant une grosse bêtise
Une chose qui tue l'ambiance en soirée
Un objet compromettant dans une valise
La pire phrase pour rompre
Un ingrédient de cocktail qui rend malade
Une vengeance mesquine contre son chef
Un tatouage qu'on regrette
Ce qu'on fait quand on croit être seul
Un endroit gênant où croiser son patron
Une insulte qui n'existe pas encore
Une dernière volonté vraiment pénible
Un truc qu'on a tous fait sans l'avouer
Une chanson à bannir des enterrements
Une bonne raison de faire semblant de dormir
Ce qu'on cache avant l'arrivée des parents
Un défaut impardonnable chez un coloc
Un accident gênant à expliquer aux urgences
Une phrase de drague qui finit en gifle
Ce que la police ne doit pas trouver chez toi
Un cadeau pour se venger de son ex
Un signe que la soirée part en vrille
Ce qu'il ne faut pas chercher sur Internet à minuit
Une mauvaise surprise dans un sandwich
Un truc qu'on fait en cachette au bureau
Une excuse pour annuler au dernier moment
Ce qu'on regarde dans le frigo des autres
Un truc qu'on a déjà volé sans le dire
La pire chose à dire en rencontrant les beaux-parents
Un bruit gênant en pleine réunion
Ce qu'on fait vraiment aux toilettes du bureau
Une raison de bloquer quelqu'un
Un mot de passe honteux
Ce qu'on trouve dans l'historique d'un ado
Une chose qu'on fait bourré et qu'on nie le lendemain
Un détail qui fait fuir au premier rendez-vous
La pire idée de déguisement
Un endroit où il ne faut surtout pas s'endormir
Une phrase qu'on regrette d'avoir dite à sa mère` },
{ n: 'Ciné et pop culture', l: `
Un objet qui aurait sauvé Jack dans Titanic
Un film à ne pas regarder avec ses parents
Un personnage qui méritait de mourir plus tôt
Un acteur ou une actrice
Un réalisateur ou une réalisatrice
Un titre de film
Un titre de série
Un jeu vidéo
Un super-héros ou un super-vilain
Un personnage de dessin animé
Un personnage de manga
Un groupe, un chanteur ou une chanteuse
Un objet culte du cinéma
Un sous-titre pour le prochain Fast and Furious
Une très mauvaise idée de film Marvel
Un endroit parfait pour un film d'horreur
Un objet que le Docteur oublie dans le TARDIS
Un méchant qui ferait un bon baby-sitter
Le métier de James Bond à la retraite
Un cours oublié à Poudlard
Ce que Dark Vador écoute dans son casque
Un remake dont personne ne veut
Un mot qu'on entend dans tous les films d'action
Un film qui fait pleurer
Une suite de trop
Un personnage avec qui partir en vacances
Un personnage à ne pas avoir comme coloc
Ce que mange un zombie végétarien
Un objet à emporter dans un film catastrophe
Un membre d'un duo célèbre
Une créature de film fantastique
Une raison de quitter la salle avant la fin
Un bon nom de vaisseau spatial
Un détail que les fans ne pardonnent pas
Un snack à interdire au cinéma
Un personnage de Disney ou de Pixar
Un méchant de film
Une réplique culte
Un personnage de jeu vidéo
Un film d'animation
Une émission de télé
Un objet magique
Un personnage de série à qui on mettrait une claque
Le titre d'un film de Noël raté
Un pouvoir de mutant bien nul
Ce que Batman fait de ses dimanches
Un très mauvais nom de Jedi
Une planète où passer ses vacances
Un métier dans l'univers de Star Wars
Une chose qu'on ne voit jamais dans les films` },
{ n: 'Classique', l: `
Un prénom
Un pays
Une ville
Un animal
Un métier
Un fruit ou un légume
Une marque
Un sport
Une partie du corps
Un vêtement ou un accessoire
Un objet de la maison
Un plat cuisiné
Une boisson
Quelque chose qui fait du bruit
Un moyen de transport
Une célébrité
Un livre ou une BD
Quelque chose de rond
Quelque chose de froid
Un objet qu'on trouve dans un sac
Une plante ou une fleur
Un personnage historique
Un mot anglais
Une qualité chez un ami
Un défaut agaçant
Un loisir
Quelque chose qui coûte cher
Un outil
Un truc qu'on trouve à la plage
Un truc qu'on trouve au supermarché
Une matière
Un verbe
Une fête ou un événement
Un dessert
Une chose qu'on fait le matin
Un cadeau de Noël
Un instrument de musique
Une couleur ou une nuance
Un oiseau
Un poisson ou un animal marin
Un fromage
Un jeu de société
Une capitale
Un fleuve ou une rivière
Un prénom de fille
Un prénom de garçon
Un insecte ou une petite bête
Un chanteur ou une chanteuse
Un meuble
Une chose qu'on trouve dans une cuisine` },
{ n: 'Quotidien', l: `
Une excuse pour arriver en retard au travail
Un truc qu'on oublie toujours en partant en vacances
Ce qu'on dit à un enfant pour qu'il se taise
Une phrase de parent
Un truc qui traîne au fond d'un sac
Une raison de râler dans les bouchons
Ce qu'on achète sans en avoir besoin
Un plat qu'on rate toujours
Une chose qu'on remet toujours à demain
Un bruit de voisin
Une bonne résolution jamais tenue
Ce qu'on fait pendant une réunion en visio
Une phrase de collègue pénible
Un cadeau qu'on refile à quelqu'un d'autre
Une raison de ne pas aller au sport
Un truc qu'on dit au téléphone pour raccrocher
Ce qu'on trouve dans le tiroir du bazar
Une chose qui énerve au supermarché
Une odeur de vacances
Un objet qu'on perd tout le temps
Une activité du dimanche soir
Ce qu'on mange quand le frigo est vide
Une phrase de prof
Un souvenir de colonie de vacances
Un truc qu'on fait en cachette des enfants
Une application qu'on ouvre trop souvent
Une chose qu'on dit au coiffeur
Un mensonge qu'on raconte à son médecin
Une raison d'appeler le plombier
Ce qu'on entend dans une salle d'attente
Un truc qui prend trop de place dans le coffre
Une chose qu'on fait quand il pleut
Un objet qu'on garde « au cas où »
Une dispute classique en couple
Une phrase de grand-mère
Un truc qu'on fait en attendant le train` },
{ n: 'Geek et Internet', l: `
Un pseudo de joueur ridicule
Une raison de rager sur un jeu vidéo
Un mot de passe trop facile
Ce qu'on tape sur Google à trois heures du matin
Un commentaire qu'on lit sous toutes les vidéos
Une arme de jeu vidéo
Un boss de fin de niveau improbable
Un site ou une application
Un nom de réseau wifi
Une excuse quand on perd une partie en ligne
Un objet à récupérer dans un coffre
Une panne qui arrive toujours au pire moment
Un mème ou une blague d'Internet
Une chose à ne jamais poster en ligne
Un métier dans un jeu de rôle
Une console ou une machine
Un titre de vidéo piège à clics
Une mise à jour dont personne ne voulait
Ce que fait vraiment une intelligence artificielle la nuit
Un personnage qu'on choisit toujours
Un mot que seuls les joueurs comprennent
Une quête secondaire complètement inutile
Un objet connecté qui ne devrait pas l'être
Un nom de robot
Une raison de redémarrer la box
Un succès à débloquer dans la vraie vie
Un emoji ou une réaction
Un super nom d'équipe
Une créature à capturer
Un bug qu'on aimerait avoir dans la vraie vie
Un message d'erreur inquiétant
Ce qu'on fait pendant un temps de chargement
Un nom de planète dans un jeu spatial
Une chose qu'on télécharge et qu'on n'ouvre jamais
Un cheat code pour la vie de tous les jours
Un streamer ou un vidéaste` }
].map(p => ({ n: p.n, l: p.l.trim().split('\n') }));
