// La Mise : un thème, dix questions rangées de la plus facile (niveau 1) à la plus dure (niveau 10).
// Même format que data.js : "question|réponse affichée|autres réponses acceptées". Une * : le nom de famille seul suffit.
// p : famille du thème (0 ciné, séries et jeux ; 1 culture générale ; 2 quotidien et insolite ; 3 trash).
const BPACKS = [{ n: 'Ciné, séries, jeux', c: '#cf2b3c' }, { n: 'Culture générale', c: '#0c7d55' }, { n: 'Quotidien et insolite', c: '#b35a00' }, { n: 'Trash', c: '#7b3fc4' }];
const BETS = [
{ n: 'Harry Potter', p: 0, l: `
Dans quelle école Harry Potter apprend-il la magie ?|Poudlard|Hogwarts
Quel animal est Hedwige ?|Une chouette|chouette,harfang,harfang des neiges,hibou
Dans quelle maison de Poudlard Harry est-il réparti ?|Gryffondor|Gryffindor
Quel sport se joue sur des balais volants ?|Le Quidditch|Quidditch
Quel elfe de maison Harry libère-t-il grâce à une chaussette ?|Dobby
Quel professeur de défense contre les forces du Mal est un loup-garou ?|Remus Lupin*
Quel est le nom de la banque des sorciers ?|Gringotts
Quel est le vrai nom de Voldemort ?|Tom Jedusor|Tom Riddle,Tom Elvis Jedusor,Jedusor,Tom Marvolo Riddle,Riddle
Quelle forme prend le Patronus de Severus Rogue ?|Une biche|biche
De quoi est fait le cœur de la baguette de Harry ?|Une plume de phénix|plume de phénix,phénix,plume de Fumseck` },
{ n: 'Star Wars', p: 0, l: `
Quelle arme lumineuse utilisent les Jedi ?|Le sabre laser|sabre laser,lightsaber,sabre
Quel petit maître Jedi vert parle à l'envers ?|Yoda
Comment s'appelle le vaisseau de Han Solo ?|Le Faucon Millenium|Faucon Millenium,Millennium Falcon,Faucon Millennium
Quelle princesse est la sœur jumelle de Luke ?|Leia|Leia Organa,Princesse Leia
Sur quelle planète désertique Luke a-t-il grandi ?|Tatooine
Quel chasseur de primes livre Han Solo à Jabba ?|Boba Fett
Quel ordre commande aux clones d'éliminer les Jedi ?|L'ordre 66|ordre 66,66
Quel acteur joue Obi-Wan Kenobi dans la prélogie ?|Ewan McGregor*
Sur quelle planète de lave Anakin affronte-t-il Obi-Wan ?|Mustafar
Quel est le nom Sith du comte Dooku ?|Dark Tyranus|Darth Tyranus,Tyranus` },
{ n: 'Marvel', p: 0, l: `
Quel super-héros a été mordu par une araignée ?|Spider-Man|Spiderman,L'homme-araignée,Peter Parker
De quelle couleur est Hulk ?|Vert|verte
Quel milliardaire se cache dans l'armure d'Iron Man ?|Tony Stark*
Quel titan claque des doigts dans Avengers : Infinity War ?|Thanos
Comment s'appelle le marteau de Thor ?|Mjöllnir|Mjolnir,Mjollnir
De quel pays fictif Black Panther est-il le roi ?|Le Wakanda|Wakanda
Quel métal recouvre le squelette de Wolverine ?|L'adamantium|adamantium
Quel acteur joue Doctor Strange ?|Benedict Cumberbatch*
Quel est le vrai nom de Black Widow ?|Natasha Romanoff|Natasha Romanov,Romanoff,Natalia Romanova,Romanov
En quelle année sort le premier Iron Man, qui lance l'univers Marvel au cinéma ?|2008` },
{ n: 'Le Seigneur des anneaux', p: 0, l: `
Quel objet Frodon doit-il détruire ?|L'Anneau unique|anneau,anneau unique,un anneau
Quel magicien gris accompagne la Communauté ?|Gandalf
Quelle créature répète « mon précieux » ?|Gollum|Sméagol
Quel écrivain a inventé la Terre du Milieu ?|J. R. R. Tolkien*|JRR Tolkien
Dans quelle montagne l'Anneau doit-il être jeté ?|La Montagne du Destin|Montagne du Destin,Mont Destin,Orodruin,Mount Doom
Qui a réalisé la trilogie au cinéma ?|Peter Jackson*
Quel acteur joue Aragorn ?|Viggo Mortensen*
Comment s'appelle l'épée elfique de Frodon ?|Dard|Sting
Quelle est la capitale du Gondor ?|Minas Tirith
Comment s'appelle le cheval de Gandalf ?|Gripoil|Shadowfax` },
{ n: 'Disney et Pixar', p: 0, l: `
Quelle souris est la mascotte de Disney ?|Mickey|Mickey Mouse
Quelle reine des neiges a des pouvoirs de glace ?|Elsa
Dans Le Roi lion, qui est le père de Simba ?|Mufasa
Dans Toy Story, quel ranger de l'espace crie « Vers l'infini et au-delà » ?|Buzz l'Éclair|Buzz,Buzz Lightyear
Quel poisson bleu perd sans cesse la mémoire ?|Dory
Comment s'appelle le singe d'Aladdin ?|Abu
Quel est le premier long métrage d'animation de Disney, sorti en 1937 ?|Blanche-Neige et les Sept Nains|Blanche-Neige,Blanche Neige
Dans Là-haut, quel est le prénom du vieil homme qui fait s'envoler sa maison ?|Carl|Carl Fredricksen
Dans Ratatouille, quel chef a donné son nom au restaurant où cuisine Rémy ?|Gusteau|Auguste Gusteau,Gusteau's
Dans Monstres et Cie, quel est le vrai prénom de Bouh ?|Mary` },
{ n: 'Doctor Who', p: 0, l: `
Dans quelle cabine bleue voyage le Docteur ?|Le TARDIS|TARDIS
Quels ennemis crient « Exterminer ! » ?|Les Daleks|Daleks,Dalek
Quel outil le Docteur dégaine-t-il à tout bout de champ ?|Le tournevis sonique|tournevis sonique,sonic screwdriver,tournevis
Combien de cœurs possède le Docteur ?|2
Quelles statues ne bougent que lorsqu'on ne les regarde pas ?|Les Anges pleureurs|Anges pleureurs,Ange pleureur,Weeping Angels
Quelle est la planète d'origine du Docteur ?|Gallifrey
Quel acteur joue le Dixième Docteur ?|David Tennant*
Quelle archéologue répète « Spoilers ! » ?|River Song|River,Melody Pond
En quelle année la série est-elle diffusée pour la première fois ?|1963
Quel acteur a joué le tout premier Docteur ?|William Hartnell*` },
{ n: 'Game of Thrones', p: 0, l: `
Sur quel trône tout le monde veut-il s'asseoir ?|Le Trône de fer|Trône de fer,Iron Throne
Quelle reine est la « mère des dragons » ?|Daenerys Targaryen|Daenerys,Dany,Khaleesi
Quelle est la devise de la maison Stark ?|L'hiver vient|Winter is coming,L'hiver arrive
Quel bâtard de Winterfell rejoint la Garde de Nuit ?|Jon Snow|Jon
Quel écrivain a écrit les romans dont la série est tirée ?|George R. R. Martin*|George RR Martin
Quel acteur joue Tyrion Lannister ?|Peter Dinklage*
Quelle est la capitale des Sept Couronnes ?|Port-Réal|Port Real,King's Landing,Kings Landing
Comment s'appelle l'épée d'Arya ?|Aiguille|Needle
Dans quelle cité libre Arya apprend-elle à devenir « personne » ?|Braavos
Comment s'appelle l'épée en acier valyrien de Jon Snow ?|Grand-Griffe|Grand Griffe,Longclaw` },
{ n: 'Les films d\'horreur', p: 0, l: `
Quel clown terrifiant vit dans les égouts de Derry ?|Ça|Grippe-Sou,Pennywise,It
Dans quelle saga le tueur porte-t-il le masque blanc de Ghostface ?|Scream
Quelle poupée rousse est possédée par l'esprit d'un tueur ?|Chucky
Quel tueur aux griffes attaque ses victimes dans leurs rêves ?|Freddy Krueger|Freddy,Krueger
Quel tueur au masque de hockey sévit dans Vendredi 13 ?|Jason Voorhees|Jason
Quel écrivain a écrit Shining, Ça et Carrie ?|Stephen King*
Qui a réalisé Psychose ?|Alfred Hitchcock*
Quel est le surnom anglais du tueur de la saga Saw ?|Jigsaw|John Kramer
Dans quelle ville fictive Michael Myers sévit-il dans Halloween ?|Haddonfield
Dans le film Shining, quel numéro porte la chambre interdite ?|237` },
{ n: 'Mario', p: 0, l: `
Quel plombier moustachu porte une casquette rouge ?|Mario|Super Mario
Comment s'appelle son frère, habillé en vert ?|Luigi
Quelle princesse Mario doit-il sans cesse sauver ?|Peach|Princesse Peach
Quel gros méchant à carapace enlève la princesse ?|Bowser|Roi Koopa
Quel dinosaure vert sert de monture à Mario ?|Yoshi
Dans Mario Kart, de quelle couleur est la carapace qui vise le premier ?|Bleue|bleu,carapace bleue
Comment s'appelle le chapeau vivant de Super Mario Odyssey ?|Cappy
Qui est le créateur de Mario ?|Shigeru Miyamoto*
Dans quel jeu d'arcade de 1981 Mario apparaît-il pour la première fois ?|Donkey Kong
Comment s'appelait Mario avant de s'appeler Mario ?|Jumpman|Jump man` },
{ n: 'Zelda', p: 0, l: `
Comment s'appelle le héros en tunique verte ?|Link
Comment s'appelle la princesse qui donne son nom à la série ?|Zelda
Quel est le grand méchant récurrent de la série ?|Ganon|Ganondorf
Dans quel royaume se passent la plupart des jeux ?|Hyrule
Quelle relique dorée est formée de trois triangles ?|La Triforce|Triforce
Quel jeu Zelda est sorti en 2017 en même temps que la Switch ?|Breath of the Wild|BOTW,The Legend of Zelda Breath of the Wild
Quelle épée légendaire repousse le mal ?|L'Épée de légende|Épée de légende,Master Sword,Excalibur,Lame purificatrice
Quelle fée accompagne Link dans Ocarina of Time ?|Navi
Dans Majora's Mask, au bout de combien de jours la lune s'écrase-t-elle ?|3
En quelle année sort le tout premier The Legend of Zelda au Japon ?|1986` },
{ n: 'Pokémon', p: 0, l: `
Quel Pokémon jaune et électrique accompagne Sacha ?|Pikachu
Dans quel objet capture-t-on les Pokémon ?|Une Poké Ball|Poké Ball,Pokeball
Quel trio de méchants veut voler Pikachu ?|La Team Rocket|Team Rocket
En quoi évolue Salamèche ?|Reptincel|Charmeleon
Quel Pokémon porte le numéro 1 du Pokédex ?|Bulbizarre|Bulbasaur
Quel Pokémon légendaire a été créé à partir de l'ADN de Mew ?|Mewtwo
Combien de Pokémon compte la première génération ?|151
Dans quelle région se déroulent Pokémon Or et Argent ?|Johto
Quel est le type du tout premier champion d'arène, Pierre ?|Roche
Qui est le créateur de Pokémon ?|Satoshi Tajiri*` },
{ n: 'Mangas et animés', p: 0, l: `
Quel héros de Dragon Ball naît avec une queue de singe ?|Son Goku|Goku,Sangoku,Son Gokû
Quel ninja blond rêve de devenir Hokage ?|Naruto|Naruto Uzumaki
Dans One Piece, que veut devenir Luffy ?|Le roi des pirates|roi des pirates
Dans Death Note, que faut-il écrire dans le cahier pour tuer quelqu'un ?|Son nom|nom,le nom
Quel studio a produit Le Voyage de Chihiro ?|Le Studio Ghibli|Ghibli,Studio Ghibli
Dans L'Attaque des Titans, quel est le prénom du héros ?|Eren|Eren Jäger,Eren Jaeger,Eren Yeager
Dans Demon Slayer, comment s'appelle la sœur de Tanjiro ?|Nezuko|Nezuko Kamado
Qui est l'auteur de Dragon Ball ?|Akira Toriyama*
Qui est l'auteur de One Piece ?|Eiichiro Oda*
Dans Hunter x Hunter, comment s'appelle le pouvoir qui utilise l'aura ?|Le Nen|Nen` },
{ n: 'L\'espace', p: 1, l: `
Quelle étoile éclaire la Terre ?|Le Soleil|Soleil
Quelle planète est surnommée la planète rouge ?|Mars
Quel est le satellite naturel de la Terre ?|La Lune|Lune
Quelle est la plus grande planète du système solaire ?|Jupiter
Qui est le premier homme à avoir marché sur la Lune ?|Neil Armstrong*
Combien de planètes compte le système solaire ?|8
Quelle planète est la plus proche du Soleil ?|Mercure
Qui est le premier homme à être allé dans l'espace ?|Youri Gagarine*|Gagarin,Yuri Gagarin
Quelle grande galaxie spirale est la plus proche de la Voie lactée ?|Andromède|La galaxie d'Andromède,Andromeda
Quelle est la plus grande lune de Saturne ?|Titan` },
{ n: 'La mythologie grecque', p: 1, l: `
Qui est le roi des dieux de l'Olympe ?|Zeus
Quel héros est connu pour ses douze travaux ?|Héraclès|Hercule
Qui est le dieu de la mer ?|Poséidon
Quelle créature a des serpents à la place des cheveux ?|Méduse|La Gorgone,Gorgone,Medusa
Quelle partie du corps est le seul point faible d'Achille ?|Le talon|talon,son talon
Quel chien à trois têtes garde les Enfers ?|Cerbère
Quel monstre vivait dans le labyrinthe de Crète ?|Le Minotaure|Minotaure
Qui a volé le feu aux dieux pour le donner aux hommes ?|Prométhée
Quel titan est le père de Zeus ?|Cronos|Kronos
Quelle nymphe retient Ulysse sept ans sur son île ?|Calypso` },
{ n: 'La géographie', p: 1, l: `
Quelle est la capitale de la France ?|Paris
Sur quel continent se trouve l'Égypte ?|L'Afrique|Afrique
Quelle est la capitale de l'Italie ?|Rome
Quel est le plus grand océan du monde ?|Le Pacifique|Pacifique,océan Pacifique
Quel est le plus long fleuve de France ?|La Loire|Loire
Quel est le plus petit pays du monde ?|Le Vatican|Vatican
Quelle est la capitale de l'Australie ?|Canberra
Quelle est la capitale du Canada ?|Ottawa
Quel pays a pour capitale Oulan-Bator ?|La Mongolie|Mongolie
Quelle est la capitale du Kazakhstan ?|Astana|Nur-Sultan,Noursoultan` },
{ n: 'Le corps humain', p: 1, l: `
Quel organe pompe le sang ?|Le cœur|coeur
Combien de doigts compte une main ?|5
Avec quels organes respire-t-on ?|Les poumons|poumons,poumon
Quel est l'os le plus long du corps ?|Le fémur|fémur
Quels organes filtrent le sang pour produire l'urine ?|Les reins|reins,rein
Combien de dents compte un adulte, dents de sagesse comprises ?|32
Quel organe produit l'insuline ?|Le pancréas|pancréas
Quel est le plus petit os du corps, caché dans l'oreille ?|L'étrier|étrier,stapes
Combien d'os compte le squelette d'un adulte ?|206
Quel muscle de la mâchoire, l'un des plus puissants du corps, sert à mastiquer ?|Le masséter|masséter` },
{ n: 'La Seconde Guerre mondiale', p: 1, l: `
Quel pays Adolf Hitler dirigeait-il ?|L'Allemagne|Allemagne
En quelle année la guerre se termine-t-elle ?|1945
Quel général lance l'appel du 18 juin ?|Charles de Gaulle*|De Gaulle
En quelle année la guerre commence-t-elle ?|1939
Dans quelle région française a lieu le Débarquement du 6 juin 1944 ?|La Normandie|Normandie
Quelle base américaine le Japon attaque-t-il en décembre 1941 ?|Pearl Harbor
Sur quelle ville tombe la première bombe atomique ?|Hiroshima
Quelle bataille sur la Volga marque un tournant de la guerre en 1943 ?|Stalingrad|La bataille de Stalingrad
Quel est le nom de code du débarquement de Normandie ?|Opération Overlord|Overlord
Quel est le nom de code de l'invasion de l'URSS par l'Allemagne en 1941 ?|Opération Barbarossa|Barbarossa` },
{ n: 'Les animaux', p: 1, l: `
Quel animal miaule ?|Le chat|chat
Quel félin à crinière est surnommé le roi des animaux ?|Le lion|lion
Combien de pattes a une araignée ?|8
Quel oiseau de l'Antarctique nage mais ne vole pas ?|Le manchot|manchot,pingouin,manchot empereur
Quel est le seul mammifère capable de voler vraiment ?|La chauve-souris|chauve-souris,chauve souris
Quel est le plus gros animal du monde ?|La baleine bleue|baleine bleue,rorqual bleu,baleine
Quel mammifère pond des œufs et a un bec de canard ?|L'ornithorynque|ornithorynque
Comment appelle-t-on la femelle du sanglier ?|La laie|laie
Combien de cœurs possède une pieuvre ?|3
Quel grand félin ne peut pas rentrer complètement ses griffes ?|Le guépard|guépard` },
{ n: 'L\'histoire de France', p: 1, l: `
Quel empereur français est mort à Sainte-Hélène ?|Napoléon|Napoléon Bonaparte,Napoléon Ier,Bonaparte,Napoléon 1er
En quelle année a lieu la prise de la Bastille ?|1789
Quel roi est surnommé le Roi-Soleil ?|Louis XIV|Louis 14
Quelle héroïne est brûlée à Rouen en 1431 ?|Jeanne d'Arc
Quel roi est guillotiné en 1793 ?|Louis XVI|Louis 16
Quel chef gaulois est vaincu par César à Alésia ?|Vercingétorix
En quelle année Charlemagne est-il couronné empereur ?|800
Quel roi remporte la bataille de Marignan en 1515 ?|François Ier|François 1er,François premier,Francois 1
En quelle année les Françaises obtiennent-elles le droit de vote ?|1944
Qui est le tout premier président de la République française ?|Louis-Napoléon Bonaparte|Napoléon III,Louis Napoléon Bonaparte,Napoléon 3` },
{ n: 'Le football', p: 1, l: `
Combien de joueurs une équipe aligne-t-elle sur le terrain ?|11
Quel pays gagne la Coupe du monde 2018 ?|La France|France
Quel club joue au Parc des Princes ?|Le Paris Saint-Germain|PSG,Paris Saint-Germain,Paris SG,Paris
Quel attaquant français quitte le PSG pour le Real Madrid en 2024 ?|Kylian Mbappé*
Qui marque deux buts de la tête en finale de la Coupe du monde 1998 ?|Zinédine Zidane*|Zizou
Quel Argentin a gagné huit Ballons d'or ?|Lionel Messi*|Leo Messi
Quel pays a gagné le plus de Coupes du monde ?|Le Brésil|Brésil
Quel club français gagne la Ligue des champions en 1993 ?|L'Olympique de Marseille|OM,Marseille,Olympique de Marseille
Contre quel pays la France perd-elle la finale de la Coupe du monde 2006 ?|L'Italie|Italie
Quel Français détient le record de buts sur une seule Coupe du monde, avec 13 buts en 1958 ?|Just Fontaine*` },
{ n: 'Le fromage', p: 2, l: `
Avec quel liquide fabrique-t-on le fromage ?|Le lait|lait
Quel fromage normand rond se vend dans une boîte en bois ?|Le camembert|camembert
Quel fromage italien râpe-t-on sur les pâtes ?|Le parmesan|parmesan,parmigiano
Quel fromage fait-on fondre pour le manger avec des pommes de terre et de la charcuterie ?|La raclette|raclette
Quel fromage italien garnit la pizza ?|La mozzarella|mozzarella,mozza
De quel animal vient le lait du roquefort ?|La brebis|brebis,mouton
Quel fromage savoyard met-on dans la tartiflette ?|Le reblochon|reblochon
Quel fromage orange du Nord est surnommé « boule de Lille » ?|La mimolette|mimolette
Quel fromage de Franche-Comté se mange chaud, à la cuillère, dans sa boîte en épicéa ?|Le mont d'or|mont d'or,vacherin,vacherin du Haut-Doubs
Quel fromage sarde est célèbre pour ses asticots vivants ?|Le casu marzu|casu marzu,casgiu merzu,casu martzu` },
{ n: 'La bouffe', p: 2, l: `
Quel plat italien rond se garnit de tomate et de fromage ?|La pizza|pizza
Avec quel légume fait-on les frites ?|La pomme de terre|pomme de terre,pommes de terre,patate
De quel pays viennent les sushis ?|Le Japon|Japon
Quel fruit est l'ingrédient principal du guacamole ?|L'avocat|avocat
Quelle spécialité bretonne au sarrasin se mange salée ?|La galette|galette,galette de sarrasin,galette bretonne,crêpe
Quelle épice est la plus chère du monde ?|Le safran|safran
Quel chef lyonnais était surnommé « le pape de la gastronomie » ?|Paul Bocuse*
Quel fruit d'Asie est interdit dans certains hôtels à cause de son odeur ?|Le durian|durian
Sur quelle échelle mesure-t-on la force des piments ?|L'échelle de Scoville|Scoville,échelle de Scoville
Quelle ville de l'Aude se dit capitale mondiale du cassoulet ?|Castelnaudary` },
{ n: 'Internet', p: 2, l: `
Quel moteur de recherche est le plus utilisé au monde ?|Google
Sur quel site au logo rouge regarde-t-on des vidéos depuis 2005 ?|YouTube
Quel réseau social Mark Zuckerberg a-t-il créé en 2004 ?|Facebook
Quelle appli de vidéos courtes appartient au chinois ByteDance ?|TikTok
Quelle encyclopédie en ligne peut être modifiée par tout le monde ?|Wikipédia
Comment s'appelle Twitter depuis 2023 ?|X
Que veut dire LOL en anglais ?|Laughing out loud|Laugh out loud
De quelle race est le chien du mème « Doge » ?|Shiba inu|Shiba
Quelle chanson de Rick Astley sert à piéger les internautes ?|Never Gonna Give You Up
Qui a inventé le World Wide Web ?|Tim Berners-Lee*|Tim Berners Lee,Berners Lee` },
{ n: 'Les années 2000', p: 2, l: `
Quel téléphone Apple lance-t-il en 2007 ?|L'iPhone|iPhone
Quelle monnaie arrive dans les porte-monnaie français en 2002 ?|L'euro|euro
Quelle console de Nintendo, sortie en 2006, se joue en agitant une télécommande ?|La Wii|Wii
Sur quelle messagerie les ados s'envoyaient-ils des « wizz » ?|MSN|MSN Messenger,Windows Live Messenger
Quelle émission enferme des candidats dans un loft sur M6 en 2001 ?|Loft Story
Quelle candidate de Loft Story est restée célèbre pour la scène de la piscine ?|Loana
Quelle chanteuse gagne la première Star Academy ?|Jenifer|Jenifer Bartoli
Sur quelle plateforme de Skyrock les ados tenaient-ils leur blog ?|Skyblog|Skyblogs,Skyrock Blog
Quelle grenouille à casque de moto fait un tube avec une sonnerie de téléphone en 2005 ?|Crazy Frog
Quel logiciel pionnier du partage de MP3 est fermé par la justice en 2001 ?|Napster` },
{ n: 'Les marques', p: 2, l: `
Quelle marque a pour logo une pomme croquée ?|Apple
Quelle marque de sport a pour slogan « Just do it » ?|Nike
Quelle marque de sport a pour logo trois bandes ?|Adidas
Quel fast-food a pour mascotte le clown Ronald ?|McDonald's|McDo,Mcdonalds,Mac Donald
Quelle marque suédoise vend des meubles en kit ?|Ikea
Quelle marque dit « Parce que je le vaux bien » ?|L'Oréal|Loreal
De quel pays vient la marque Samsung ?|La Corée du Sud|Corée du Sud,Corée
Quelle marque de stylos, de briquets et de rasoirs a été fondée par Marcel Bich ?|Bic
Dans quelle ville est née la marque Michelin ?|Clermont-Ferrand|Clermont
Quel est le prénom de Kamprad, le fondateur d'Ikea ?|Ingvar` },
{ n: 'Les jeux de société', p: 2, l: `
Dans quel jeu achète-t-on la rue de la Paix ?|Le Monopoly|Monopoly
Dans quel jeu dit-on « échec et mat » ?|Les échecs|échecs,échec
Quel jeu de cartes oblige à crier son nom quand il ne reste qu'une carte ?|Le Uno|Uno
Dans quel jeu cherche-t-on qui a tué le docteur Lenoir ?|Le Cluedo|Cluedo
Dans quel jeu forme-t-on des mots avec des lettres qui valent des points ?|Le Scrabble|Scrabble
Combien de cases compte un échiquier ?|64
Dans quel jeu de rôle lance-t-on un dé à vingt faces pour affronter des dragons ?|Donjons et Dragons|Donjons & Dragons,D&D,Dungeons and Dragons,DnD
Dans quel jeu colonise-t-on une île avec du bois, de l'argile et des moutons ?|Catan|Les Colons de Catane,Colons de Catane
Combien de cartes compte un jeu de tarot ?|78
Au Monopoly français classique, quelle rue marron voisine le boulevard de Belleville ?|La rue Lecourbe|rue Lecourbe,Lecourbe` },
{ n: 'Les tubes', p: 2, l: `
Quel « roi de la pop » a chanté Thriller ?|Michael Jackson*
Quel groupe de Liverpool a chanté Yesterday ?|Les Beatles|Beatles,The Beatles
Quelle Québécoise chante la chanson du film Titanic ?|Céline Dion*
Quel duo français casqué a signé Get Lucky ?|Daft Punk
Quel groupe chante Bohemian Rhapsody ?|Queen
Quel rappeur américain se fait aussi appeler Slim Shady ?|Eminem
Quelle chanteuse britannique a sorti l'album 21 ?|Adele
Quel chanteur belge a écrit Ne me quitte pas ?|Jacques Brel*
Quel est le vrai nom de Johnny Hallyday ?|Jean-Philippe Smet|Smet,Jean Philippe Smet
Quel est le vrai nom de Stromae ?|Paul Van Haver|Van Haver` },
{ n: 'Les fêtes', p: 2, l: `
Quel jour fête-t-on Noël ?|Le 25 décembre|25 décembre,25
Quel jour tombe la fête nationale française ?|Le 14 juillet|14 juillet
Que cache-t-on dans la galette des rois ?|Une fève|fève
Quel jour fête-t-on la Saint-Valentin ?|Le 14 février|14 février
Dans quel pays célèbre-t-on le Día de los Muertos ?|Le Mexique|Mexique
Quelle fête irlandaise se célèbre le 17 mars ?|La Saint-Patrick|Saint-Patrick,Saint Patrick,St Patrick
Quelle fête américaine tombe le quatrième jeudi de novembre ?|Thanksgiving
Quel jour tombe la Chandeleur ?|Le 2 février|2 février
Quelle fête hindoue est surnommée « la fête des lumières » ?|Diwali|Divali,Dipavali
Comment s'appelle le Nouvel An juif ?|Roch Hachana|Rosh Hashana,Rosh Hashanah,Roch Hachanah` },
{ n: 'L\'apéro', p: 3, l: `
Avec quel fruit fait-on le vin ?|Le raisin|raisin
Quelle boisson anisée se boit à Marseille avec de l'eau ?|Le pastis|pastis,Ricard
Quel alcool blanc est la boisson nationale russe ?|La vodka|vodka
Quel cocktail cubain mélange rhum, menthe et citron vert ?|Le mojito|mojito
Quelle plante donne son amertume à la bière ?|Le houblon|houblon
Quel alcool mexicain est la base de la margarita ?|La tequila|tequila
Quel alcool est parfumé aux baies de genièvre ?|Le gin|gin
Quel moine aurait inventé le champagne, d'après la légende ?|Dom Pérignon|Pérignon
En France, à partir de combien de grammes d'alcool par litre de sang est-on en infraction au volant ?|0,5|0.5,0.5 g,0.5 g/l,0.5 gramme
De quelle île écossaise viennent les whiskies tourbés Lagavulin et Laphroaig ?|Islay` },
{ n: 'Le sexe', p: 3, l: `
Quel objet en latex protège des infections sexuellement transmissibles ?|Le préservatif|préservatif,capote,condom
Quel dieu romain de l'amour tire des flèches ?|Cupidon
Quelle pilule bleue est prescrite contre les pannes ?|Le Viagra|Viagra
Quel livre indien ancien est célèbre pour ses positions ?|Le Kamasutra|Kamasutra,Kama Sutra
Quel nombre désigne une célèbre position tête-bêche ?|69
Quel magazine au lapin a été fondé par Hugh Hefner ?|Playboy
Quel quartier d'Amsterdam est connu pour ses vitrines ?|Le Quartier rouge|Quartier rouge,Red Light District,De Wallen
Quel marquis a donné son nom au sadisme ?|Le marquis de Sade|Sade,Marquis de Sade
Quelle hormone est surnommée « l'hormone de l'amour » ?|L'ocytocine|ocytocine,oxytocine
Quel écrivain autrichien a donné son nom au masochisme ?|Leopold von Sacher-Masoch|Sacher-Masoch,Masoch,Sacher Masoch` },
{ n: 'Gros mots et argot', p: 3, l: `
En argot, que désigne « la thune » ?|L'argent|argent,fric,sous
En argot, qu'est-ce qu'une « bagnole » ?|Une voiture|voiture,auto
Que veut dire « meuf » ?|Femme|une femme,fille,une fille
Quel capitaine, ami de Tintin, jure « Mille sabords ! » ?|Le capitaine Haddock|Haddock,Capitaine Haddock
En verlan, qui sont les « keufs » ?|Les policiers|policiers,policier,police,flics,flic
En argot, que désigne « le pinard » ?|Le vin|vin
Quel mot de cinq lettres le général Cambronne aurait-il lâché à Waterloo ?|Merde
Quel juron québécois vient du meuble d'église où l'on range les hosties ?|Tabarnak|Tabarnac,Tabernacle
Que désignait à l'origine le mot « con » ?|Le sexe féminin|sexe féminin,sexe de la femme,vulve,vagin
Quel mot savant désigne le fait de lâcher des grossièretés de façon incontrôlable ?|La coprolalie|coprolalie` },
{ n: 'Pipi-caca', p: 3, l: `
Quel gaz bruyant s'échappe par les fesses ?|Un pet|pet,prout,flatulence
Dans quelle pièce trouve-t-on la cuvette et la chasse d'eau ?|Les toilettes|toilettes,WC,chiottes
Quel organe stocke l'urine ?|La vessie|vessie
Que produit le nez quand on est enrhumé ?|La morve|morve,mucus
Comment s'appelle la cire jaune des oreilles ?|Le cérumen|cérumen
Quel marsupial australien fait des crottes en forme de cube ?|Le wombat|wombat
Quel empereur romain a taxé l'urine et laissé son nom aux urinoirs publics ?|Vespasien
Quel est le mot savant pour les gargouillis du ventre ?|Les borborygmes|borborygmes,borborygme
Quelle échelle médicale classe les selles en sept types ?|L'échelle de Bristol|Bristol,échelle de Bristol
Quel café très cher est fait de grains digérés par une civette ?|Le kopi luwak|kopi luwak,luwak` },
{ n: 'Vices et excès', p: 3, l: `
Dans quel jeu de casino une bille tourne-t-elle sur une roue rouge et noire ?|La roulette|roulette
Quelle ville du Nevada est la capitale mondiale du jeu ?|Las Vegas|Vegas
Quelle substance du tabac rend dépendant ?|La nicotine|nicotine
Quel péché capital désigne l'excès de nourriture ?|La gourmandise|gourmandise
Dans quel jeu de cartes de casino faut-il approcher 21 sans le dépasser ?|Le blackjack|blackjack,black jack
Quel trafiquant colombien dirigeait le cartel de Medellín ?|Pablo Escobar*
Comment appelle-t-on l'interdiction de l'alcool aux États-Unis de 1920 à 1933 ?|La Prohibition|Prohibition
Quel gangster de Chicago tombe pour fraude fiscale en 1931 ?|Al Capone*
Quelle ancienne colonie portugaise en Chine rapporte plus que Las Vegas avec ses casinos ?|Macao|Macau
Combien de cases numérotées compte une roulette européenne, zéro compris ?|37` }
].map(t => ({ n: t.n, p: t.p, q: t.l.trim().split('\n').map(l => { const [q, a, alt] = l.split('|'); return { q, a: a.replace('*', ''), last: a.endsWith('*'), alt: alt ? alt.split(',') : [] }; }) }));
