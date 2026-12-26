// La Mise, encore plus de questions : une deuxième série de dix questions pour les thèmes qui n'en avaient qu'une,
// et pour chaque thème trois questions en plus aux niveaux 8, 9 et 10 (ceux qu'on mise le plus souvent).
// Même format que mise.js. Le jeu pioche, à chaque niveau, une question qu'on n'a pas encore eue.
(() => {
const lire = l => l.trim().split('\n').map(l => { const [q, a, alt] = l.split('|'); return { q, a: a.replace('*', ''), last: a.endsWith('*'), alt: alt ? alt.split(',') : [] }; });
const SERIE2 = {
'Minecraft': `
Quel animal rose donne de la viande de porc dans Minecraft ?|Le cochon|cochon,porc
Quel monstre vert mort-vivant brûle au lever du soleil ?|Le zombie|zombie
Quel monstre tout en os tire des flèches avec son arc ?|Le squelette|squelette
Quelle table à neuf cases sert à fabriquer ses objets ?|L'établi|établi,table de craft,crafting table,table d'artisanat
Comment s'appelle l'héroïne aux cheveux roux, l'autre personnage par défaut du jeu ?|Alex
Quelle poudre rouge sert à fabriquer des circuits ?|La redstone|redstone
Quel bloc noir violacé, presque incassable, sert à bâtir le portail du Nether ?|L'obsidienne|obsidienne
Quelle entreprise a racheté Minecraft en 2014 ?|Microsoft
Quel boss à trois têtes invoque-t-on avec du sable des âmes et trois crânes ?|Le Wither|Wither
Quel est le vrai nom de Notch, le créateur du jeu ?|Markus Persson*`,
'Les Simpson': `
Comment s'appelle le fils aîné de la famille, roi des bêtises ?|Bart
Quel est le prénom de la mère aux grands cheveux bleus ?|Marge
Quel bébé de la famille ne lâche jamais sa tétine ?|Maggie
Quelle pâtisserie ronde et glacée Homer adore-t-il ?|Le donut|donut,donuts,beignet,beignets
Dans quel type d'usine Homer travaille-t-il ?|Une centrale nucléaire|centrale nucléaire,nucléaire,centrale
Quel clown anime l'émission préférée de Bart ?|Krusty|Krusty le clown
Quel voisin très croyant agace Homer ?|Ned Flanders*
Qui tient le bar où Homer boit sa bière ?|Moe|Moe Szyslak
Qui tient l'épicerie Kwik-E-Mart ?|Apu|Apu Nahasapeemapetilon
Dans quelle émission américaine les Simpson sont-ils apparus pour la première fois, en 1987 ?|The Tracey Ullman Show|Tracey Ullman Show,Tracey Ullman`,
'Les comédies françaises': `
Dans quel film Astérix et Obélix aident-ils à bâtir un palais pour Cléopâtre ?|Mission Cléopâtre|Astérix et Obélix : Mission Cléopâtre,Astérix mission Cléopâtre,Astérix et Obélix mission Cléopâtre
Quel acteur joue Obélix dans les quatre premiers films en prises de vues réelles ?|Gérard Depardieu*
Dans Les Visiteurs, qui joue Jacquouille la Fripouille ?|Christian Clavier*
Quel acteur joue l'agent secret OSS 117 dans les films de 2006 et 2009 ?|Jean Dujardin*
Dans quel film Louis de Funès se retrouve-t-il déguisé en rabbin ?|Les Aventures de Rabbi Jacob|Rabbi Jacob
Dans quel film de 2014 les quatre filles d'un couple épousent-elles des hommes d'origines différentes ?|Qu'est-ce qu'on a fait au Bon Dieu ?|Qu'est-ce qu'on a fait au Bon Dieu,Qu est ce qu on a fait au bon dieu,Bon Dieu
Quel film de 1966, avec Bourvil et Louis de Funès, se passe pendant l'Occupation ?|La Grande Vadrouille|Grande Vadrouille
Qui a réalisé Astérix et Obélix : Mission Cléopâtre ?|Alain Chabat*
Dans Le Père Noël est une ordure, quelle spécialité « roulée sous les aisselles » offre monsieur Preskovic ?|Le doubitchou|doubitchou,doubitchous,les doubitchous
Dans La Cité de la peur, quel est le prénom du garde du corps Karamazov ?|Serge|Serge Karamazov`,
'Jeux vidéo cultes': `
Quel jeu de construction en cubes est le plus vendu de l'histoire ?|Minecraft
Dans quel jeu fait-on vivre des personnages qui parlent le simlish ?|Les Sims|Sims,The Sims
Quel jeu de 2016 fait attraper des créatures dans la rue avec son téléphone ?|Pokémon Go|Pokemon Go
Quelle série de jeux de guerre s'appelle « Call of… » ?|Call of Duty|Duty
Dans quel jeu des imposteurs sabotent-ils un vaisseau spatial ?|Among Us
Quel héros de God of War est surnommé le Fantôme de Sparte ?|Kratos
Quel soldat en armure verte est le héros de Halo ?|Master Chief|Major,Le Major,Spartan 117,John-117,John 117
Quel jeu de tennis de 1972 est le premier grand succès du jeu vidéo ?|Pong
Quel studio japonais a créé Dark Souls et Elden Ring ?|FromSoftware|From Software
Quel ingénieur soviétique a créé Tetris ?|Alekseï Pajitnov*|Alexey Pajitnov,Alexei Pajitnov`,
'Batman': `
Comment s'appelle la voiture de Batman ?|La Batmobile|Batmobile
Quel signal lumineux la police projette-t-elle dans le ciel pour appeler Batman ?|Le Bat-Signal|Bat-Signal,Batsignal,bat signal
Quelle voleuse masquée porte un costume de chat ?|Catwoman
Quel ennemi au haut-de-forme et au parapluie porte un nom d'oiseau ?|Le Pingouin|Pingouin,Penguin
Quel commissaire de police est l'allié de Batman ?|James Gordon*|Jim Gordon,commissaire Gordon
Quel acteur joue Batman dans la trilogie de Christopher Nolan ?|Christian Bale*
Quel ennemi au visage à moitié défiguré joue ses décisions à pile ou face ?|Double-Face|Double Face,Two-Face,Harvey Dent,Pile ou Face
Quelle ancienne psychiatre est devenue la complice du Joker ?|Harley Quinn|Harleen Quinzel
Quel colosse masqué brise le dos de Batman ?|Bane
Dans les comics, quel malfrat a tué les parents de Bruce Wayne ?|Joe Chill`,
'L\'Égypte antique': `
Quel félin les Égyptiens vénéraient-ils comme un animal sacré ?|Le chat|chat
Dans quel coffre décoré plaçait-on la momie ?|Le sarcophage|sarcophage
Sur quelle plante du Nil les Égyptiens écrivaient-ils ?|Le papyrus|papyrus
Quel jeune pharaon est célèbre pour son tombeau au trésor intact ?|Toutânkhamon|Toutankhamon,Tutankhamun,Toutankhamun
Quel dieu du soleil les Égyptiens vénéraient-ils ?|Rê|Râ,Ra,Re,Amon-Rê,Amon-Ra
Sur quel plateau se dressent les trois grandes pyramides ?|Gizeh|Giza,Guizeh
Quelle reine, épouse d'Akhenaton, est célèbre pour son buste exposé à Berlin ?|Néfertiti|Nefertiti
Quel dieu, tué par son frère Seth, règne sur le royaume des morts ?|Osiris
Pour quel pharaon la plus grande pyramide de Gizeh a-t-elle été construite ?|Khéops|Kheops,Khoufou
Quel architecte a conçu la pyramide à degrés de Saqqarah ?|Imhotep`,
'Les dinosaures': `
Dans quoi les bébés dinosaures naissaient-ils ?|Un œuf|oeuf,œuf,des œufs,oeufs,un oeuf,des oeufs
Comment appelle-t-on le scientifique qui étudie les fossiles ?|Un paléontologue|paléontologue,paleontologue
Quel célèbre herbivore géant avait un cou et une queue immenses ?|Le diplodocus|diplodocus,brachiosaure,brontosaure,apatosaure
Quel petit chasseur rapide et malin traque les héros de Jurassic Park ?|Le vélociraptor|vélociraptor,velociraptor,raptor
Quel reptile volant de l'époque des dinosaures a un nom qui commence par « ptéro » ?|Le ptérodactyle|ptérodactyle,pterodactyle,ptéranodon,pteranodon,ptérosaure
Quelle période vient entre le Trias et le Crétacé ?|Le Jurassique|Jurassique
Quel dinosaure cuirassé avait une massue au bout de la queue ?|L'ankylosaure|ankylosaure,ankylosaurus
Pendant quelle ère géologique les dinosaures ont-ils vécu ?|Le Mésozoïque|Mésozoïque,mesozoique,ère secondaire,secondaire
Quel animal à plumes découvert en Bavière fait le lien entre dinosaures et oiseaux ?|L'archéoptéryx|archéoptéryx,archeopteryx
Quel savant anglais a inventé le mot « dinosaure » en 1842 ?|Richard Owen*`,
'Les inventions': `
Quel engin à deux roues et à pédales s'appelait autrefois le vélocipède ?|Le vélo|vélo,bicyclette,velo
Quel instrument indique le nord grâce à une aiguille aimantée ?|La boussole|boussole
Quel inventeur a donné son nom à une marque de voitures électriques ?|Nikola Tesla*
Qui a mis au point l'imprimerie à caractères mobiles en Europe ?|Gutenberg|Johannes Gutenberg
Quel pays a inventé le papier et la poudre à canon ?|La Chine|Chine
Quel Français a inventé une écriture en relief pour les aveugles ?|Louis Braille*
Quelle scientifique a découvert le radium et le polonium ?|Marie Curie*
Quel physicien italien a inventé la pile électrique ?|Alessandro Volta*
Quel Écossais a découvert la pénicilline en 1928 ?|Alexander Fleming*
Quel Français a fixé la toute première photographie, vers 1826 ?|Nicéphore Niépce*|Niepce,Nicephore Niepce`,
'Les Jeux olympiques': `
Quel objet enflammé est porté en relais avant chaque édition ?|La flamme olympique|flamme,la flamme,torche,flambeau,flamme olympique
Quelle médaille reçoit le deuxième ?|L'argent|argent,médaille d'argent
Sur quelle distance court-on la plus célèbre course de sprint ?|100 mètres|100,100 m,cent mètres
Dans quelle ville japonaise ont eu lieu les Jeux d'été de 2021 ?|Tokyo
Quelle course d'environ 42 kilomètres clôt traditionnellement les Jeux ?|Le marathon|marathon
Quel judoka français est multiple champion olympique des poids lourds ?|Teddy Riner*
Quel nageur français a gagné quatre médailles d'or à Paris en 2024 ?|Léon Marchand*
Quelle ville américaine accueillera les Jeux d'été de 2028 ?|Los Angeles
Dans quelle ville française ont eu lieu les premiers Jeux d'hiver, en 1924 ?|Chamonix
Quel sauteur en hauteur américain a révolutionné sa discipline en 1968 en passant la barre sur le dos ?|Dick Fosbury*`,
'Le code de la route': `
De quelle couleur est le feu qui autorise à passer ?|Vert|verte
Que doit porter sur la tête un conducteur de moto ?|Un casque|casque
Quelle forme a le panneau « cédez le passage » ?|Un triangle|triangle,triangulaire,triangle pointe en bas
Quel permis faut-il pour conduire une voiture ?|Le permis B|B,permis B
À combien de km/h est limitée la vitesse sur autoroute par temps de pluie ?|110|110 km/h
À partir de quel âge peut-on commencer la conduite accompagnée ?|15 ans|15
De quelle couleur sont les panneaux de direction sur autoroute ?|Bleu|bleue,bleus
Combien de points perd-on pour un téléphone tenu en main au volant ?|3|trois
Depuis 2024, à partir de quel âge peut-on passer le permis de conduire en France ?|17 ans|17
À combien de mètres au moins avant un véhicule en panne place-t-on le triangle de présignalisation ?|30 mètres|30,30 m`,
'Les réseaux sociaux': `
Sur quel réseau fait-on défiler de courtes vidéos dans la page « Pour toi » ?|TikTok
Quel petit pouce levé sert à dire qu'on aime une publication ?|Le like|like,j'aime,un like
Quel réseau de photos et de stories a pour logo un appareil photo coloré ?|Instagram|Insta
Qui a créé Facebook ?|Mark Zuckerberg*
Quel animal était le logo de Twitter ?|Un oiseau|oiseau,un oiseau bleu,oiseau bleu
Sur quelle plateforme violette regarde-t-on des streamers en direct ?|Twitch
Quel réseau français invite à poster une photo par jour, sans filtre, à une heure surprise ?|BeReal|Be Real
Quel site américain est organisé en communautés appelées « subreddits » ?|Reddit
Quel réseau social de Google a fermé en 2019 ?|Google+|Google Plus,Google +
Dans quelle université américaine Facebook est-il né en 2004 ?|Harvard`,
'Les records': `
Quelle est la ville la plus peuplée de France ?|Paris
Quel est le plus grand félin du monde ?|Le tigre|tigre,tigre de Sibérie
Quel est le plus grand continent ?|L'Asie|Asie
Quelle est la plus haute montagne d'Europe occidentale ?|Le mont Blanc|mont Blanc
Quel sprinteur détient le record du monde du 100 mètres en 9 s 58 ?|Usain Bolt*
Quel est le continent le plus froid ?|L'Antarctique|Antarctique
Quel oiseau est l'animal le plus rapide du monde quand il plonge en piqué ?|Le faucon pèlerin|faucon pèlerin,faucon
Quelle est la plus grande île du monde ?|Le Groenland|Groenland
Quelle agglomération est la plus peuplée du monde ?|Tokyo
Quel Suédois détient le record du monde du saut à la perche ?|Armand Duplantis*|Mondo Duplantis`,
'L\'école': `
Dans quel sac range-t-on ses cahiers pour aller à l'école ?|Le cartable|cartable,sac à dos
Dans quelle classe de l'école primaire apprend-on à lire ?|Le CP|CP,cours préparatoire
Comment appelle-t-on l'endroit où l'on mange à l'école le midi ?|La cantine|cantine
Quelle classe vient juste avant le lycée ?|La troisième|troisième,3e,3ème
Sur 20, quelle note donne tout juste la moyenne ?|10|dix
Quelle est la dernière classe du lycée ?|La terminale|terminale
Quelle plateforme en ligne sert à formuler ses vœux d'études après le bac ?|Parcoursup
Quel diplôme obtient-on trois ans après le bac à l'université ?|La licence|licence
Depuis 2019, à partir de quel âge l'instruction est-elle obligatoire en France ?|3 ans|3,trois
Quel concours, plus sélectif que le CAPES, permet d'enseigner au lycée et en classes préparatoires ?|L'agrégation|agrégation,agreg`,
'Crimes et faits divers': `
Comment appelle-t-on celui qui s'introduit dans les maisons pour voler ?|Un cambrioleur|cambrioleur,voleur,un voleur
Quels bracelets en métal le policier passe-t-il aux poignets d'un suspect ?|Les menottes|menottes
Quel gentleman cambrioleur a été créé par Maurice Leblanc ?|Arsène Lupin|Lupin
Quelle organisation criminelle sicilienne est aussi appelée Cosa Nostra ?|La mafia|mafia
Comment appelle-t-on la preuve qu'on était ailleurs au moment du crime ?|Un alibi|alibi
Quelle molécule laissée sur une scène de crime permet d'identifier un suspect depuis les années 1980 ?|L'ADN|ADN
Quel tueur en série américain, exécuté en 1989, a avoué une trentaine de meurtres ?|Ted Bundy*
Quel braqueur français s'est évadé de prison en hélicoptère en 2018 ?|Rédoine Faïd*|Redoine Faid
Quel tueur jamais identifié narguait la police de San Francisco avec des messages codés ?|Le Zodiaque|Zodiaque,Zodiac,tueur du Zodiaque
Quel tueur en série américain était surnommé « le clown tueur » ?|John Wayne Gacy*`,
'Le corps dégueu': `
Que se ronge-t-on au bout des doigts quand on est stressé ?|Les ongles|ongles
Quelle petite cloque se forme sur le pied dans une chaussure neuve ?|Une ampoule|ampoule,cloque
Qu'attrape-t-on sur les dents quand on mange trop de sucre sans se les brosser ?|Une carie|carie,caries,des caries
Que rend-on par la bouche quand l'estomac se retourne ?|Du vomi|vomi,vomissement,la gerbe,gerbe,vomissure
Quel champignon donne des démangeaisons entre les orteils ?|La mycose|mycose,pied d'athlète,le pied d'athlète
Quel dépôt dur et jaunâtre le dentiste enlève-t-il des dents ?|Le tartre|tartre,plaque dentaire
Quelles bêtes microscopiques vivent dans nos matelas et mangent nos peaux mortes ?|Les acariens|acariens,acarien
Quel mot désigne les saletés jaunes au coin des yeux au réveil ?|La chassie|chassie,chassies
Quel nom savant porte la transpiration excessive ?|L'hyperhidrose|hyperhidrose
Quel mot savant désigne le fait de manger ses crottes de nez ?|La mucophagie|mucophagie`,
'La drague': `
Que s'échange-t-on sur la bouche quand on s'aime ?|Un baiser|baiser,bisou,un bisou
Comment appelle-t-on un amour soudain, dès le premier regard ?|Le coup de foudre|coup de foudre
Comment appelle-t-on deux profils qui se plaisent mutuellement sur une appli de rencontre ?|Un match|match
Quel mot anglais désigne le fait de draguer par jeu, sans intention sérieuse ?|Le flirt|flirt,flirter
Comment appelle-t-on la case « juste ami » où l'on reste coincé ?|La friendzone|friendzone,friend zone
Comment appelle-t-on l'ami qui aide à aborder quelqu'un en soirée ?|Un wingman|wingman,ailier,un ailier
Dans quel film de 2005 Will Smith joue-t-il un coach en séduction ?|Hitch|Hitch expert en séduction
Quel roman de Choderlos de Laclos met en scène les séducteurs Valmont et Merteuil ?|Les Liaisons dangereuses|Liaisons dangereuses
Quel poète a écrit « Mignonne, allons voir si la rose » ?|Pierre de Ronsard*
Dans quelle pièce de Marivaux deux promis échangent-ils leur place avec leurs valets pour s'observer ?|Le Jeu de l'amour et du hasard|Jeu de l'amour et du hasard`
};
// Trois questions de plus par thème : niveau 8, niveau 9, niveau 10.
const HAUTS = {
'Harry Potter': `
Quel sortilège de désarmement est la signature de Harry ?|Expelliarmus
Comment s'appelle le phénix de Dumbledore ?|Fumseck|Fawkes
Comment s'appelle l'elfe de maison de la famille Black ?|Kreattur|Kreacher`,
'Star Wars': `
Quelle planète glacée abrite la base rebelle au début de L'Empire contre-attaque ?|Hoth
Quel est le nom Sith de l'empereur Palpatine ?|Dark Sidious|Darth Sidious,Sidious
Quel acteur et cascadeur joue Dark Maul dans La Menace fantôme ?|Ray Park*`,
'Marvel': `
Quel est le vrai nom de Hawkeye ?|Clint Barton*
Quel métal fictif compose le bouclier de Captain America ?|Le vibranium|vibranium
Qui a réalisé le premier Avengers, sorti en 2012 ?|Joss Whedon*`,
'Le Seigneur des anneaux': `
Quel est le vrai nom de Gollum ?|Sméagol|Smeagol
Comment s'appelle la forêt des Ents ?|Fangorn
Comment s'appelle l'épée reforgée d'Aragorn ?|Andúril|Anduril`,
'Disney et Pixar': `
Dans Vice-versa, quelle émotion est toute bleue ?|Tristesse|La Tristesse,Sadness
Dans Coco, comment s'appelle le chien de Miguel ?|Dante
Quel court métrage de 1928 est le premier dessin animé sonore de Mickey ?|Steamboat Willie`,
'Doctor Who': `
Quel acteur joue le Docteur au retour de la série en 2005 ?|Christopher Eccleston*
Quel scénariste a relancé la série en 2005 ?|Russell T Davies*|Russell T. Davies,RTD
Quel acteur joue le quatrième Docteur, à la très longue écharpe ?|Tom Baker*`,
'Game of Thrones': `
Quel est le vrai nom de la Montagne ?|Gregor Clegane|Gregor
Comment s'appelle la louve géante d'Arya ?|Nymeria
Comment s'appelle la grande épée des Stark, fondue sur ordre de Tywin Lannister ?|Glace|Ice`,
'Les films d\'horreur': `
Quel réalisateur a signé Get Out et Us ?|Jordan Peele*
Dans quel film de 1968 de George Romero des morts-vivants assiègent-ils une maison ?|La Nuit des morts-vivants|Nuit des morts-vivants,Night of the Living Dead
Comment s'appelle le camp de vacances de Vendredi 13 ?|Crystal Lake|Camp Crystal Lake`,
'Mario': `
Quel est le rival maigre et violet de Luigi ?|Waluigi
Comment s'appelle le fils de Bowser ?|Bowser Jr.|Bowser Junior,Bowser Jr
Quelle princesse Mario sauve-t-il dans Super Mario Land, sur Game Boy ?|Daisy`,
'Zelda': `
Quel masque maléfique menace de faire tomber la lune sur Termina ?|Le masque de Majora|Majora,Majora's Mask,masque de Majora
Comment s'appelle l'arbre protecteur de la forêt Kokiri ?|L'Arbre Mojo|Arbre Mojo,Vénérable Arbre Mojo,Deku Tree
Comment s'appelle l'esprit de l'épée dans Skyward Sword ?|Fay|Fi`,
'Pokémon': `
Quel Pokémon fabuleux porte le numéro 151 ?|Mew
Quelle pierre fait évoluer Pikachu en Raichu ?|La Pierre Foudre|Pierre Foudre,Thunder Stone
Quel champion d'arène de Carmin-sur-Mer utilise des Pokémon Électrik ?|Major Bob|Bob,Lt. Surge,Lieutenant Surge`,
'Mangas et animés': `
Dans One Piece, quel fruit du démon Luffy a-t-il mangé ?|Le fruit du Gum Gum|Gum Gum,Gomu Gomu,fruit du Gomu Gomu,Gomu Gomu no Mi,Gum-Gum
Quel démon-renard est scellé dans le corps de Naruto ?|Kyûbi|Kyubi,Kurama
Quel mangaka a créé L'Attaque des Titans ?|Hajime Isayama*`,
'L\'espace': `
Quel télescope spatial lancé en 1990 porte le nom d'un astronome américain ?|Hubble
Quelle planète tourne presque couchée sur le côté ?|Uranus
Quelle sonde lancée en 1977 est l'objet humain le plus éloigné de la Terre ?|Voyager 1|Voyager`,
'La mythologie grecque': `
Quel musicien descend aux Enfers pour ramener son épouse Eurydice ?|Orphée|Orphee
Quelle magicienne transforme les compagnons d'Ulysse en porcs ?|Circé|Circe
Quel passeur fait traverser le fleuve des Enfers aux âmes des morts ?|Charon`,
'La géographie': `
Quelle est la capitale du Brésil ?|Brasilia|Brasília
Quel pays d'Amérique du Sud, comme le Paraguay, n'a aucun accès à la mer ?|La Bolivie|Bolivie
Quelle est la capitale du Burkina Faso ?|Ouagadougou`,
'Le corps humain': `
Quelle est la plus grosse artère du corps ?|L'aorte|aorte
Combien de paires de chromosomes possède l'être humain ?|23
Quelle petite glande du cerveau sécrète la mélatonine ?|La glande pinéale|glande pinéale,épiphyse,pinéale`,
'La Seconde Guerre mondiale': `
Quelle machine de chiffrement allemande a été percée par l'équipe d'Alan Turing ?|Enigma
Quel nom de code portait le projet américain de bombe atomique ?|Le projet Manhattan|Manhattan,projet Manhattan
Quel général américain commandait les forces alliées lors du Débarquement ?|Dwight Eisenhower*|Ike`,
'Les animaux': `
Comment appelle-t-on le petit du cerf et de la biche ?|Le faon|faon
Quel oiseau est capable de voler en arrière ?|Le colibri|colibri,oiseau-mouche
Quel animal microscopique, surnommé « ourson d'eau », résiste au vide spatial ?|Le tardigrade|tardigrade`,
'L\'histoire de France': `
En quelle année a eu lieu la bataille de Marignan ?|1515
Quel roi de France est connu sous le nom de Saint Louis ?|Louis IX|Louis 9
Lors de quelle bataille de 1415 la chevalerie française est-elle écrasée par les archers anglais ?|Azincourt|Agincourt`,
'Le football': `
Quel joueur français a remporté le Ballon d'or 2022 ?|Karim Benzema*
Dans quel stade londonien se joue la finale de la Coupe d'Angleterre ?|Wembley
Quel gardien soviétique est le seul de son poste à avoir remporté le Ballon d'or ?|Lev Yachine*|Yashin,Lev Yashin`,
'Le fromage': `
Quel fromage du Nord à croûte orangée et à l'odeur puissante vient de Thiérache ?|Le maroilles|maroilles
Quel fromage suisse se racle en rosettes avec une girolle ?|La tête de moine|tête de moine,tete de moine
Quel bleu anglais est surnommé le roi des fromages anglais ?|Le stilton|stilton`,
'La bouffe': `
Quelle sauce au beurre, à l'échalote et à l'estragon accompagne la viande grillée ?|La béarnaise|béarnaise,sauce béarnaise
Quel gâteau breton très beurré et caramélisé vient de Douarnenez ?|Le kouign-amann|kouign-amann,kouign amann,kouign aman,kouignamann
Quel chef français du début du XXe siècle a codifié la grande cuisine et le travail en brigade ?|Auguste Escoffier*`,
'Internet': `
Quel numéro d'erreur s'affiche quand une page est introuvable ?|404|erreur 404
Quel portail au point d'exclamation dominait la recherche sur le web avant Google ?|Yahoo|Yahoo!
Quel est le titre de la toute première vidéo publiée sur YouTube, en 2005 ?|Me at the zoo`,
'Les années 2000': `
Quel téléphone Nokia réputé indestructible est sorti en 2000 ?|Le 3310|3310,Nokia 3310
Quel groupe a chanté « Dragostea din tei » en 2004 ?|O-Zone|Ozone,O Zone
Quelle émission de M6 a formé le groupe L5 en 2001 ?|Popstars|Pop Stars`,
'Les marques': `
De quel pays vient la marque Lego ?|Le Danemark|Danemark
Dans quelle ville allemande se trouve le siège de BMW ?|Munich|München
Sous quel nom la marque Nike a-t-elle été fondée en 1964 ?|Blue Ribbon Sports|Blue Ribbon`,
'Les jeux de société': `
Aux échecs, quelle pièce ne se déplace qu'en diagonale ?|Le fou|fou
Dans quel jeu coopératif les joueurs luttent-ils ensemble contre quatre maladies mondiales ?|Pandemic|Pandémie
Combien de cases compte un plateau de Scrabble ?|225`,
'Les tubes': `
Quel groupe chante « Hotel California » ?|Eagles|The Eagles,Les Eagles
Quel groupe norvégien chante « Take On Me » ?|a-ha|aha,a ha
Quel est le vrai nom de Lady Gaga ?|Stefani Germanotta*|Stefani Joanne Angelina Germanotta`,
'Les fêtes': `
Quelle fête chrétienne a lieu quarante jours après Pâques ?|L'Ascension|Ascension
Quelle fête des couleurs célèbre l'arrivée du printemps en Inde ?|Holi
Quel jour, le plus solennel du calendrier juif, est appelé le Grand Pardon ?|Yom Kippour|Yom Kippur,Kippour`,
'L\'apéro': `
Quel alcool de canne à sucre est à la base de la caïpirinha ?|La cachaça|cachaça,cachaca
Quelle baie donne son parfum au gin ?|Le genièvre|genièvre,baie de genièvre,genévrier
Quelle plante de montagne aux racines amères parfume la Suze ?|La gentiane|gentiane`,
'Le sexe': `
Quelle déesse grecque de l'amour a donné son nom aux aphrodisiaques ?|Aphrodite
Quel médecin autrichien, père de la psychanalyse, a théorisé la libido ?|Sigmund Freud*
Quel médecin allemand a donné son initiale au point G ?|Ernst Gräfenberg*|Grafenberg,Ernst Grafenberg`,
'Gros mots et argot': `
En vieil argot, que sont les « mirettes » ?|Les yeux|yeux
En vieil argot, que désigne « le surin » ?|Un couteau|couteau
Quel écrivain a signé les San-Antonio, romans policiers truffés d'argot ?|Frédéric Dard*`,
'Pipi-caca': `
Quel engrais est fait d'excréments d'oiseaux marins ou de chauves-souris ?|Le guano|guano
Quel mot médical désigne le fait de faire pipi au lit en dormant ?|L'énurésie|énurésie,enuresie
Quel artiste italien a mis ses excréments en conserve en 1961 ?|Piero Manzoni*`,
'Vices et excès': `
Quel alcool vert, surnommé la « fée verte », a été interdit en France en 1915 ?|L'absinthe|absinthe
Quel escroc américain a monté une pyramide de Ponzi géante, révélée en 2008 ?|Bernard Madoff*|Bernie Madoff
Quel écrivain russe, lui-même joueur compulsif, a écrit « Le Joueur » ?|Fiodor Dostoïevski*|Dostoievski,Dostoyevsky,Fedor Dostoievski`,
'Minecraft': `
Quel matériau du Nether permet d'améliorer l'équipement en diamant ?|La netherite|netherite,débris antiques,debris antiques
Quel animal fait fuir les Creepers ?|Le chat|chat,ocelot,chats
En quelle année est sortie la version 1.0 officielle de Minecraft ?|2011`,
'Les Simpson': `
Comment s'appelle le chien de la famille en version française ?|Petit Papa Noël|Santa's Little Helper,Petit papa noel
Quel ancien acolyte de Krusty veut sans cesse tuer Bart ?|Tahiti Bob|Sideshow Bob,Bob
Quelle ville voisine et rivale les habitants de Springfield détestent-ils ?|Shelbyville`,
'Les comédies françaises': `
Dans Les Bronzés font du ski, quel personnage reste coincé toute une nuit sur un télésiège ?|Jean-Claude Dusse|Jean-Claude Dus,Dusse,Jean-Claude
Quel acteur joue François Pignon dans Le Dîner de cons ?|Jacques Villeret*
Qui a réalisé Le Dîner de cons et La Chèvre ?|Francis Veber*`,
'Jeux vidéo cultes': `
Quel soldat au bandeau est le héros de Metal Gear Solid ?|Solid Snake|Snake
Dans quelle ville sous-marine se déroule BioShock ?|Rapture
Quelle console sortie en 1998 est la dernière fabriquée par Sega ?|La Dreamcast|Dreamcast`,
'Batman': `
Quel acteur joue le héros dans The Batman, sorti en 2022 ?|Robert Pattinson*
Quel est le vrai nom du premier Robin ?|Dick Grayson|Richard Grayson,Grayson
En quelle année Batman apparaît-il pour la première fois dans Detective Comics ?|1939`,
'L\'Égypte antique': `
Quelle pierre gravée en trois écritures a permis de déchiffrer les hiéroglyphes ?|La pierre de Rosette|pierre de Rosette,Rosette
Quel pharaon a régné environ 66 ans et fait bâtir les temples d'Abou Simbel ?|Ramsès II|Ramses II,Ramsès 2,Ramses 2
Quelle femme a régné comme pharaon une vingtaine d'années, au XVe siècle avant notre ère ?|Hatchepsout|Hatshepsout,Hatshepsut,Hatchepsut`,
'Les dinosaures': `
Que signifie le mot « dinosaure » en grec ?|Terrible lézard|lézard terrible,terrible lezard,lezard terrible
Quel dinosaure avait un crâne épais en forme de dôme pour donner des coups de tête ?|Le pachycéphalosaure|pachycéphalosaure,pachycephalosaure,pachycephalosaurus
Quel nom porte le cratère laissé par l'astéroïde qui a causé leur extinction ?|Chicxulub`,
'Les inventions': `
Quels frères ont fait voler la première montgolfière en 1783 ?|Les frères Montgolfier|Montgolfier,freres Montgolfier
Quel Français a inventé la Pascaline, une machine à calculer ?|Blaise Pascal*
Quel ingénieur français a fait décoller l'Éole, un engin à moteur, en 1890 ?|Clément Ader*`,
'Les Jeux olympiques': `
En quelle année ont eu lieu les premiers Jeux olympiques modernes ?|1896
Quel athlète américain a gagné quatre médailles d'or aux Jeux de Berlin en 1936 ?|Jesse Owens*
Quel Éthiopien a gagné le marathon de Rome pieds nus en 1960 ?|Abebe Bikila*`,
'Le code de la route': `
De quelle couleur est le marquage temporaire au sol sur une zone de travaux ?|Jaune|jaunes
Combien d'années dure la période probatoire après un permis classique ?|3 ans|3,trois,trois ans
Quel est le taux d'alcool maximal pour un jeune conducteur, en gramme par litre de sang ?|0,2|0.2,0,2 g,0,20,0.20`,
'Les réseaux sociaux': `
Quelle messagerie au logo d'avion en papier a été créée par Pavel Durov ?|Telegram
Quel réseau lancé par Meta en 2023 concurrence X ?|Threads
Quel site français des années 2000 permettait de retrouver ses anciens camarades de classe ?|Copains d'avant|Copains d avant`,
'Les records': `
Quel désert du Chili est le plus aride du monde ?|L'Atacama|Atacama,désert d'Atacama
Quel est le plus grand pays d'Afrique par sa superficie ?|L'Algérie|Algérie
Quelle étendue d'eau très salée borde le point le plus bas des terres émergées ?|La mer Morte|mer Morte`,
'L\'école': `
Quelle grande école d'ingénieurs militaire est surnommée « l'X » ?|Polytechnique|École polytechnique,l'École polytechnique
Quel mot désigne un élève de première année dans une grande école ?|Un bizut|bizut,bizuth
En quelle année le baccalauréat a-t-il été créé ?|1808`,
'Crimes et faits divers': `
Quelle prison est la dernière encore située dans Paris ?|La Santé|prison de la Santé,Santé
Quel parrain de la mafia new-yorkaise était surnommé le « Teflon Don » ?|John Gotti*
Quel cerveau du casse de Nice de 1976 a laissé le message « Ni armes, ni violence et sans haine » ?|Albert Spaggiari*`,
'Le corps dégueu': `
Quel virus provoque les boutons de fièvre ?|L'herpès|herpès,herpes
Quel nom savant porte le point noir, bouchon de sébum dans un pore ?|Un comédon|comédon,comedon
Quel mot savant désigne la manie de s'arracher les cheveux ?|La trichotillomanie|trichotillomanie`,
'La drague': `
Quel mot anglais désigne le fait de laisser des miettes d'attention à quelqu'un sans jamais s'engager ?|Le breadcrumbing|breadcrumbing
Quel séducteur de Maupassant grimpe dans la société grâce aux femmes ?|Bel-Ami|Bel Ami,Georges Duroy
Quel héros de Stendhal séduit madame de Rênal ?|Julien Sorel*`
};
for (const t of BETS) {
  if (!t.q2 && SERIE2[t.n]) t.q2 = lire(SERIE2[t.n]);
  if (HAUTS[t.n]) { const h = lire(HAUTS[t.n]); t.q3 = [null, null, null, null, null, null, null, h[0], h[1], h[2]]; }
}
})();
