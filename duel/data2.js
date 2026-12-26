// Questions en plus pour La Carte et la finale : même format que data.js, cinquante de plus par thème et par niveau.
// Elles s'ajoutent à la fin de chaque liste, pour que les questions déjà vues restent connues.
(() => {
const lire = l => l.trim().split('\n').map(l => { const [q, a, alt] = l.split('|'); return { q, a: a.replace('*', ''), last: a.endsWith('*'), alt: alt ? alt.split(',') : [] }; });
[
[`
Quel ours péruvien en duffle-coat bleu débarque à Londres ?|Paddington
Quel monstre géant japonais sort de la mer pour piétiner Tokyo ?|Godzilla|Gojira
Dans quelle ville se passe Maman, j'ai encore raté l'avion ?|New York|NYC,New York City
Quel acteur joue l'agent J dans Men in Black ?|Will Smith*
Quel acteur joue Dominic Toretto dans Fast and Furious ?|Vin Diesel*
Quel acteur joue Ethan Hunt dans Mission : Impossible ?|Tom Cruise*
Quel animal de L'Âge de glace court sans cesse après son gland ?|Un écureuil|écureuil,Scrat,rat-écureuil,écureuil à dents de sabre
Comment s'appellent les petits assistants jaunes de Gru ?|Les Minions|Minions,Minion
Quel humoriste a réalisé Bienvenue chez les Ch'tis ?|Dany Boon*
Quelle marque de voiture conduit Daniel dans le premier Taxi ?|Peugeot|Peugeot 406,406,une Peugeot
Dans quel film Whoopi Goldberg se cache-t-elle parmi des bonnes sœurs ?|Sister Act|Sister Act 2
Combien de vœux le Génie accorde-t-il à Aladdin ?|3|3 vœux,trois vœux
Quel meuble cache l'entrée du monde de Narnia ?|Une armoire|armoire,penderie,garde-robe,armoire magique,placard
Quel ours chante « Il en faut peu pour être heureux » ?|Baloo|Balou
Quelle minuscule fée accompagne Peter Pan ?|Clochette|La fée Clochette,Fée Clochette,Tinker Bell
Quelle star du basket joue avec Bugs Bunny dans le Space Jam de 1996 ?|Michael Jordan*
Quel film de 1984 suit des savants devenus chasseurs de spectres ?|SOS Fantômes|Ghostbusters,S.O.S. Fantômes,Ghost Busters
Quelle comédie romantique de 1990 réunit Julia Roberts et Richard Gere ?|Pretty Woman
Quel film de 1987 fait danser Patrick Swayze et Jennifer Grey ?|Dirty Dancing
Dans quel film John Travolta chante-t-il You're the One That I Want ?|Grease
Quelle comédie musicale de 2008 est bâtie sur les chansons d'ABBA ?|Mamma Mia !|Mamma Mia
De quelle cité grecque viennent les guerriers du film 300 ?|Sparte|Sparta
Quelle héroïne de Hunger Games est jouée par Jennifer Lawrence ?|Katniss|Katniss Everdeen,Everdeen
Quelle actrice joue Hermione dans les films Harry Potter ?|Emma Watson*
Comment s'appelle le navire de Jack Sparrow ?|Le Black Pearl|Black Pearl,La Perle noire,Perle noire
Complète la réplique du Terminator : « Hasta la vista, … »|Baby|bébé
Complète la réplique de Forrest Gump : « La vie, c'est comme une boîte de … »|Chocolats|chocolat,chocolats
Quelle célibataire londonienne tient son journal intime au cinéma ?|Bridget Jones*|Bridget
Quel acteur part à Paris sauver sa fille enlevée dans Taken ?|Liam Neeson*|Liam Neason
Dans quel film Robin Williams reste-t-il coincé des années dans un jeu de société ?|Jumanji
Dans quel film un père se déguise-t-il en nounou pour voir ses enfants ?|Madame Doubtfire|Mrs Doubtfire,Mme Doubtfire,Doubtfire
Quel acteur joue Neo dans Matrix ?|Keanu Reeves*
La mort de quel animal pousse John Wick à reprendre les armes ?|Son chien|chien,un chien,chiot,son chiot,un chiot,beagle
Quel acteur joue Wolverine dans les films X-Men ?|Hugh Jackman*
Quel acteur joue Ken dans Barbie ?|Ryan Gosling*
Quel plat les Tuche adorent-ils par-dessus tout ?|Les frites|frites,frite,des frites
Quel surfeur en tee-shirt jaune passe son temps à « casser » les autres ?|Brice de Nice|Brice
Quel film de 2004 suit un surveillant qui crée une chorale dans un internat ?|Les Choristes|Choristes
Quel acteur joue 007 dans Casino Royale et Skyfall ?|Daniel Craig*
Comment s'appelle le peuple à la peau bleue dans Avatar ?|Les Na'vi|Na'vi,Navi,Navis,Les Navis
Comment s'appelle le jeune héros de Retour vers le futur ?|Marty McFly*|Marty,Marty Mc Fly
Quel étrange chocolatier ouvre son usine à Charlie ?|Willy Wonka*|Willy
Quels outils remplacent les doigts d'Edward aux mains d'argent ?|Des ciseaux|ciseaux,ciseau,paires de ciseaux
Comment s'appelle le ballon qui tient compagnie au naufragé de Seul au monde ?|Wilson
Quelle actrice est devenue célèbre à 14 ans grâce à La Boum ?|Sophie Marceau*
Complète la tirade d'Otis dans Mission Cléopâtre : « Moi, je ne crois pas qu'il y ait de bonne ou de mauvaise … »|Situation|situations
Quel gros esprit de la forêt attend le bus sous la pluie chez Miyazaki ?|Totoro
Dans quelle ville les amis de Very Bad Trip perdent-ils le marié ?|Las Vegas|Vegas
Quel ancien du Vietnam au bandeau rouge est joué par Sylvester Stallone ?|John Rambo*|Rambo
Quelle sorcière le minuscule Kirikou affronte-t-il ?|Karaba|Karaba la sorcière`,
`
Quel acteur joue Red, le prisonnier débrouillard des Évadés ?|Morgan Freeman*
La tête de quel animal finit dans le lit d'un producteur dans Le Parrain ?|Un cheval|cheval,pur-sang,cheval de course
Quel monument en ruine surgit sur la plage à la fin de La Planète des singes ?|La statue de la Liberté|statue de la Liberté,Statue of Liberty
Dans quelle ville se trouve la colocation de L'Auberge espagnole ?|Barcelone|Barcelona
Dans quel film italien un père fait-il passer un camp de concentration pour un jeu ?|La vie est belle|La vita è bella,Life Is Beautiful
Quel film envoie un orphelin de Bombay à Qui veut gagner des millions ?|Slumdog Millionaire|Slumdog
Quel prénom met le feu au dîner dans Le Prénom ?|Adolphe|Adolf
Dans La Cité de la peur, que fait Simon Jérémi quand il est content ?|Il vomit|vomit,vomir,vomi,vomis,je vomis,il gerbe,gerbe,il dégueule
Quelle devise latine enseigne le professeur du Cercle des poètes disparus ?|Carpe diem|Cueille le jour,profite du jour présent
Dans quel film Jim Carrey découvre-t-il que sa vie est une émission de télé ?|The Truman Show|Truman Show,Truman
Quel acteur joue Paul Atréides dans le Dune de 2021 ?|Timothée Chalamet*
Quelle chanteuse est protégée par Kevin Costner dans Bodyguard ?|Whitney Houston*|Whitney
De quelle pièce de Shakespeare West Side Story est-il inspiré ?|Roméo et Juliette|Romeo and Juliet
Quel criminel masqué rend fou le commissaire Juve, joué par Louis de Funès ?|Fantômas
Quelle famille s'oppose aux Le Quesnoy dans La vie est un long fleuve tranquille ?|Les Groseille|Groseille,Groseilles
Complète la réplique d'OSS 117 : « J'aime me beurrer la … »|Biscotte|biscottes
Quelle actrice italienne joue la reine dans Astérix et Obélix : Mission Cléopâtre ?|Monica Bellucci*
Quel réalisateur espagnol a signé Volver et Tout sur ma mère ?|Pedro Almodóvar*
Quel réalisateur mexicain a signé Le Labyrinthe de Pan et La Forme de l'eau ?|Guillermo del Toro*|del Toro
Quel acteur joue le roi bègue du Discours d'un roi ?|Colin Firth*
Quelle discipline oppose Jacques et Enzo dans Le Grand Bleu ?|L'apnée|apnée,plongée en apnée,plongée,plongée libre
Dans quelle ville se croisent Bill Murray et Scarlett Johansson dans Lost in Translation ?|Tokyo
Quelle future star joue la petite Mathilda dans Léon ?|Natalie Portman*
Quel acteur joue Tyler Durden, le vendeur de savon bagarreur ?|Brad Pitt*
Quel conspirateur anglais a inspiré le masque de V pour Vendetta ?|Guy Fawkes*
En quelle année le héros du premier Retour vers le futur est-il envoyé par accident ?|1955|en 1955
Quel réseau informatique veut exterminer l'humanité dans Terminator ?|Skynet
Quel redoutable critique culinaire fond devant une bouchée de ratatouille ?|Anton Ego*
Quelle actrice joue Satine, la vedette du Moulin Rouge de 2001 ?|Nicole Kidman*
Quel acteur et réalisateur a signé Gran Torino et Million Dollar Baby ?|Clint Eastwood*
Quel objet sert à tester les vendeurs dans Le Loup de Wall Street ?|Un stylo|stylo,son stylo,ce stylo,crayon
Que fait pousser Matt Damon pour survivre dans Seul sur Mars ?|Des pommes de terre|pommes de terre,pomme de terre,patates,patate
Quel génie du crime terrifie tout le monde dans Usual Suspects ?|Keyser Söze*|Keyser,Kaiser Söze,Keyser Soze
Dans quel pays nordique vire au cauchemar la fête de Midsommar ?|La Suède|Suède
Au bout de combien de jours meurt-on après avoir vu la cassette de Ring ?|7|7 jours,sept jours,une semaine
Quel vagabond à la canne et au chapeau melon est joué par Charlie Chaplin ?|Charlot|The Tramp
Quelle activité manuelle rapproche les amoureux de Ghost ?|La poterie|poterie
Que simule Sally en plein restaurant, face à Harry ?|Un orgasme|orgasme
Quel acteur à la voix cassée joue le vieux Don Vito dans Le Parrain ?|Marlon Brando*
Quel compositeur a signé les musiques de Gladiator, d'Inception et d'Interstellar ?|Hans Zimmer*
Qu'est-ce que l'autre mère de Coraline a à la place des yeux ?|Des boutons|boutons,bouton
Quelle actrice a reçu un Oscar pour son rôle d'Édith Piaf ?|Marion Cotillard*
Dans quelle fontaine de Rome se baigne Anita Ekberg dans La Dolce Vita ?|La fontaine de Trevi|Trevi,fontaine de Trevi,fontaine Trevi
Quelle actrice joue Furiosa dans Mad Max: Fury Road ?|Charlize Theron*
Complète Jean Gabin face à Michèle Morgan : « T'as d'beaux …, tu sais »|Yeux|les yeux,z'yeux
Avec quoi les Monty Python imitent-ils le galop des chevaux dans Sacré Graal ?|Des noix de coco|noix de coco,coco,noix
Quelle chanteuse joue la fille de parents sourds dans La Famille Bélier ?|Louane|Louane Emera
Quel acteur joue Edmond Dantès dans Le Comte de Monte-Cristo de 2024 ?|Pierre Niney*
Quelle actrice s'injecte un produit pour rajeunir dans The Substance ?|Demi Moore*
Comment s'appelle le trio de chanteuses de KPop Demon Hunters ?|Huntrix|Huntr/x,Huntr x,Huntrx,Hunter x`,
`
Dans quel film un fils cache-t-il à sa mère la chute du mur de Berlin ?|Good Bye Lenin !|Good Bye Lenin,Goodbye Lenin
Quel film allemand suit un agent de la Stasi qui espionne un écrivain ?|La Vie des autres|Vie des autres,Das Leben der Anderen
Quel film d'horreur espagnol suit une équipe de télé enfermée dans un immeuble ?|REC|film REC
Quel film de Bong Joon-ho traque un tueur dans la campagne coréenne des années 80 ?|Memories of Murder
Quel film de Wong Kar-wai rapproche deux voisins trompés à Hong Kong ?|In the Mood for Love|Mood for Love
Quel film d'Ang Lee fait combattre ses héros à la cime des bambous ?|Tigre et Dragon|Crouching Tiger Hidden Dragon
Quel film brésilien de 2002 raconte la guerre des gangs dans une favela de Rio ?|La Cité de Dieu|Cité de Dieu,City of God,Cidade de Deus
Dans quel film belge une équipe de tournage suit-elle un tueur joué par Benoît Poelvoorde ?|C'est arrivé près de chez vous|Man Bites Dog
Quel est le prénom du personnage de François Damiens dans Dikkenek ?|Claudy|Claudy Focan,Claudie
Quel film indien a reçu l'Oscar de la meilleure chanson avec Naatu Naatu ?|RRR
Quel film d'animation letton, sans un seul dialogue, a reçu un Oscar en 2025 ?|Flow|Flow le chat qui n'avait plus peur de l'eau
Comment s'appelle le pianiste de Casablanca, prié de jouer As Time Goes By ?|Sam
Quel acteur joue trois rôles à la fois dans Docteur Folamour ?|Peter Sellers*
Quel personnage de Truffaut est joué par Jean-Pierre Léaud dès Les Quatre Cents Coups ?|Antoine Doinel*|Antoine
Qui a réalisé Les Parapluies de Cherbourg ?|Jacques Demy*
Quel compositeur français a gagné l'Oscar pour The Grand Budapest Hotel ?|Alexandre Desplat*
Quel compositeur signe les musiques des films de Hayao Miyazaki ?|Joe Hisaishi*
Quel compositeur a signé les musiques de Rabbi Jacob et de La Boum ?|Vladimir Cosma*
Quel acteur joue l'imprévisible Tommy DeVito dans Les Affranchis ?|Joe Pesci*
Quel film de Michael Mann assoit Al Pacino et Robert De Niro à la même table ?|Heat
Quel regard légendaire Derek Zoolander finit-il par dévoiler ?|Magnum
Quels frères belges ont eu la Palme d'or pour Rosetta et L'Enfant ?|Les Dardenne|Dardenne,frères Dardenne,Jean-Pierre et Luc Dardenne,Luc et Jean-Pierre Dardenne
Dans quel pays d'Afrique se trouve le club de vacances des Bronzés ?|La Côte d'Ivoire|Côte d'Ivoire
Quel métier exerce le jour la danseuse de Flashdance ?|Soudeuse|soudeur,la soudure,soudure
Dans quel pays se déroule La Mélodie du bonheur ?|L'Autriche|Autriche
De quel pirate Les Goonies cherchent-ils le trésor ?|Willy le Borgne|One-Eyed Willy
Comment s'appelle la tour prise d'assaut dans Piège de cristal ?|Nakatomi Plaza|Nakatomi,tour Nakatomi,Nakatomi Tower
Quelle actrice joue la mère qui voyage entre les univers d'Everything Everywhere All at Once ?|Michelle Yeoh*
Quel pionnier français a tourné Le Voyage dans la Lune en 1902 ?|Georges Méliès*
Dans quel film de 1931 un tueur est-il marqué d'une lettre à la craie dans le dos ?|M le maudit|M,Maudit
Quelle actrice s'écrie « Atmosphère ! Atmosphère ! » dans Hôtel du Nord ?|Arletty
Quel maître italien de l'horreur a signé Suspiria ?|Dario Argento*
Quel réalisateur canadien a signé La Mouche et Videodrome ?|David Cronenberg*
Quel réalisateur québécois a signé Mommy et J'ai tué ma mère ?|Xavier Dolan*
Quel film a vraiment gagné l'Oscar en 2017, après l'annonce par erreur de La La Land ?|Moonlight
Sous quel nom le réalisateur Quentin Dupieux fait-il de la musique ?|Mr. Oizo*|Mister Oizo,Monsieur Oizo,Mr Oiseau
Quelle réalisatrice a reçu la Palme d'or en 2021 pour Titane ?|Julia Ducournau*
Quel explosif transportent les camionneurs du Salaire de la peur ?|La nitroglycérine|nitroglycérine,nitro
Quel trompettiste a improvisé la musique d'Ascenseur pour l'échafaud ?|Miles Davis*
Quel acteur joue Tom Ripley dans Plein Soleil, sorti en 1960 ?|Alain Delon*
Quel film des Monty Python se finit sur Always Look on the Bright Side of Life ?|La Vie de Brian|Vie de Brian,Life of Brian,Monty Python La Vie de Brian
Quel acteur joue le docteur Frank-N-Furter dans The Rocky Horror Picture Show ?|Tim Curry*
Au-dessus de quelle ville s'immobilise le vaisseau de District 9 ?|Johannesburg|Johannesbourg
Quel réalisateur japonais a signé Perfect Blue et Paprika ?|Satoshi Kon*
Dans quelle ville vit la bande de Trainspotting ?|Édimbourg|Edinburgh
Quel film de 1973 révèle l'horrible recette d'un aliment du futur ?|Soleil vert|Soylent Green
Quel comique du muet, surnommé l'homme qui ne rit jamais, a signé Le Mécano de la General ?|Buster Keaton*
Quelle chanteuse islandaise tient le premier rôle de Dancer in the Dark ?|Björk
Quel acteur joue le héros de Lawrence d'Arabie ?|Peter O'Toole*
Dans quel film de Hitchcock un avion attaque-t-il Cary Grant en pleine campagne ?|La Mort aux trousses|Mort aux trousses,North by Northwest`],
[`
Quelle actrice joue Rachel dans Friends ?|Jennifer Aniston*
Quel acteur joue le docteur Doug Ross dans Urgences ?|George Clooney*
Quel monstre à la tête en forme de fleur attaque dans Stranger Things ?|Le Démogorgon|Démogorgon
De quelle couleur sont les survêtements des joueurs de Squid Game ?|Verts|vert,verte,vertes
Quel chant italien les braqueurs de La Casa de papel entonnent-ils ?|Bella ciao
Quel ancien élève cuisine avec le professeur de chimie de Breaking Bad ?|Jesse Pinkman*|Jesse
Qu'apprennent surtout les élèves de l'école Carmen Arranz dans Un, dos, tres ?|La danse|danse,danser,à danser,danse classique
Quel mot Sheldon Cooper lance-t-il après ses blagues ?|Bazinga
Quel robot buveur et voleur est le meilleur ami de Fry dans Futurama ?|Bender|Bender Rodriguez
Quel garçon odieux de South Park porte un bonnet turquoise à pompon jaune ?|Eric Cartman*|Eric
Quelle super-héroïne parisienne fait équipe avec Chat Noir ?|Ladybug|Lady Bug,Marinette
Quels insectes empoisonnent la vie du chat Oggy ?|Les cafards|cafards,cafard,blattes,blatte
Quel policier bionique est aidé en secret par sa nièce Sophie ?|L'Inspecteur Gadget|Inspecteur Gadget,Gadget
Quels héros en combinaisons colorées pilotent des robots appelés Zords ?|Les Power Rangers|Power Rangers,Power Ranger
Quelle chanteuse a joué Hannah Montana ?|Miley Cyrus*|Miley
Quel costaud de L'Agence tous risques a une peur bleue de l'avion ?|Barracuda|B.A.,BA,Bosco,B.A. Baracus,Bosco Baracus,Mister T
Quel bricoleur de génie se tire de tout avec un couteau suisse ?|MacGyver|Mac Gyver
Quel acteur joue Walker, Texas Ranger ?|Chuck Norris*
Quel super-héros est encore lycéen dans Smallville ?|Superman|Clark Kent
Quelle reine est au cœur de The Crown ?|Élisabeth II|Elizabeth II,Elizabeth,Élisabeth,reine Elizabeth II,Lilibet
Dans quel accessoire les Peaky Blinders cachent-ils des lames de rasoir ?|Leur casquette|casquette,casquettes,leurs casquettes,béret,bérets
Quel guerrier est le héros des premières saisons de Vikings ?|Ragnar Lothbrok*|Ragnar,Ragnar Lodbrok
Quel baron de la drogue est traqué en Colombie dans Narcos ?|Pablo Escobar*
De quel jeu vidéo est tirée la série Arcane ?|League of Legends|LoL
Quel organisme change les humains en monstres dans The Last of Us ?|Un champignon|champignon,champignons,cordyceps
Quel art martial apprend-on au dojo Cobra Kai ?|Le karaté|karaté
Quel gaffeur joué par Rowan Atkinson dort avec un ours en peluche ?|Mr. Bean*|Mister Bean,Monsieur Bean
Quel surnom les internes de Seattle donnent-ils au beau docteur Shepherd ?|Docteur Mamour*|Dr Mamour,McDreamy,Dr McDreamy
Complète la réplique culte de Kaamelott : « C'est pas … »|Faux
Dans quelle ville se passe Plus belle la vie ?|Marseille
Quelle actrice joue Emily dans Emily in Paris ?|Lily Collins*
Quelle actrice joue Morgane, la femme de ménage surdouée de HPI ?|Audrey Fleurot*
Quel animal est Franklin, le petit héros vert qui va à l'école avec ses copains de la forêt ?|Une tortue|tortue,tortues
Quel singe en bottes rouges accompagne Dora l'exploratrice ?|Babouche|Boots
Que remue Samantha pour jeter un sort dans Ma sorcière bien-aimée ?|Son nez|nez,le nez,le bout de son nez,bout du nez
Quel est le prénom de la nounou d'enfer à la voix nasillarde ?|Fran|Fran Fine,Fran Drescher
Quel acteur de Breaking Bad joue aussi le père de Malcolm ?|Bryan Cranston*
Quelle actrice de Suits a épousé le prince Harry ?|Meghan Markle*|Meghan
De quelle race est Rex, le chien flic ?|Berger allemand|un berger allemand
Comment s'appelle le vaisseau de Star Trek ?|L'Enterprise|Enterprise,USS Enterprise
Quel accessoire Horatio Caine enlève-t-il et remet-il sans cesse dans Les Experts : Miami ?|Ses lunettes de soleil|lunettes de soleil,lunettes,ses lunettes,lunettes noires
Dans quel pays se déroule la série Shōgun ?|Le Japon|Japon
Quel ange déchu tient une boîte de nuit à Los Angeles dans une série avec Tom Ellis ?|Lucifer|Lucifer Morningstar,le Diable,Satan
Quelles créatures colorées gazouillent avec un écran sur le ventre ?|Les Télétubbies|Télétubbies,Teletubbies,Télétubbie,Teletubies
Quelle activité réunit les lycéens de Glee ?|La chorale|chorale,chant,le chant,chanter,club de chant,glee club
Complète la réplique de Ken le Survivant : « Tu es déjà … »|Mort
Quel détective moustachu roule en Ferrari à Hawaï ?|Magnum|Thomas Magnum
Quel roi fait bâtir son palais dans la série Versailles ?|Louis XIV|Louis 14,Roi-Soleil
Quelle arme manie Daryl dans The Walking Dead ?|Une arbalète|arbalète
Quel petit mot sert de titre à la série ultra-rapide de Kyan Khojandi ?|Bref`,
`
Quel numéro porte Gi-hun, le héros de Squid Game ?|456|joueur 456,numéro 456,le numéro 456
Quel acteur britannique joue Gregory House ?|Hugh Laurie*
Quelle maladie soupçonne-t-on sans cesse autour de Gregory House, presque toujours à tort ?|Le lupus|lupus
Comment s'appelle le bar préféré de la bande de How I Met Your Mother ?|Le MacLaren's|MacLaren's,MacLaren's Pub,MacLarens,McLaren's,McLaren
Quelle chanteuse des années 80 a retrouvé le succès grâce à Stranger Things ?|Kate Bush*
De quoi est fait le monstre qui rôde sur l'île de Lost ?|De fumée noire|fumée noire,fumée,de fumée,la fumée noire,de la fumée
Comment s'appelle le bébé chauve et courageux des Razmoket ?|Casse-Bonbon|Casse Bonbon,Casse-Bonbons,Casse-Bonbon Cornichon,Tommy,Tommy Pickles
Quel héros chauve d'Avatar, le dernier maître de l'air a une flèche sur le crâne ?|Aang
Quelle famille habite La Petite Maison dans la prairie ?|Les Ingalls|Ingalls,famille Ingalls
Quel programme maléfique affrontent les élèves de Code Lyoko ?|XANA|X.A.N.A.
Quel Chevalier du Zodiaque porte l'armure de Pégase ?|Seiya|Seiya de Pégase
Sous quel nom français connaît-on le héros de City Hunter ?|Nicky Larson*|Nicky
Quel garçon est le héros des Mystérieuses Cités d'or ?|Esteban
Quel vieux sage à longue barbe guide les enfants d'Il était une fois... la vie ?|Maestro|Le Maestro
Comment s'appelle le grimoire des sorcières de Charmed ?|Le Livre des Ombres|Livre des Ombres,Book of Shadows
Dans quelle ville se déroule The Vampire Diaries ?|Mystic Falls
Quelle mystérieuse chroniqueuse publie les potins des Bridgerton ?|Lady Whistledown*
Quel biker blond est le héros de Sons of Anarchy ?|Jax Teller*|Jax,Jackson Teller
Quel acteur joue le héros des trois premières saisons de The Witcher ?|Henry Cavill*
Quel acteur joue le docteur Watson dans Sherlock ?|Martin Freeman*
Quel commercial de Caméra Café est joué par Yvan Le Bolloc'h ?|Jean-Claude Convenant*|Jean-Claude
Quelle famille habite à côté des Bouley dans Fais pas ci, fais pas ça ?|Les Lepic|Lepic
Quel est le métier des héros de Dix pour cent ?|Agents d'acteurs|agent,agents,agents artistiques,agent artistique,agent d'acteurs,agents de stars,agent de stars,impresario
Que font les Shadoks à longueur de journée ?|Ils pompent|pomper,pompent,pompe
Quel code postal accompagne Beverly Hills dans le titre de la série ?|90210
Quelle actrice colombienne joue Gloria dans Modern Family ?|Sofía Vergara*
Quel légume cultive Dwight dans la ferme familiale de The Office ?|La betterave|betterave,betteraves,des betteraves
Quel est le prénom de l'ami de Malcolm en fauteuil roulant ?|Stevie|Stevie Kenarban
Quelle chroniqueuse est l'héroïne de Sex and the City ?|Carrie Bradshaw*|Carrie
Dans quelle ville travaille l'équipe de Grissom dans Les Experts ?|Las Vegas|Vegas
Quel chef bourru du NCIS donne des tapes derrière la tête à ses agents ?|Gibbs|Leroy Jethro Gibbs,Jethro Gibbs,Jethro
Quel tueur en série obsède Patrick Jane dans Mentalist ?|John le Rouge|Red John
Quelle romancière résout les meurtres d'Arabesque ?|Jessica Fletcher*|Jessica
Quel acteur joue Columbo ?|Peter Falk*
Quel gentleman porte le chapeau dans Chapeau melon et bottes de cuir ?|John Steed*
Quel film interactif de l'univers Black Mirror laisse choisir la suite de l'histoire ?|Bandersnatch
Quel métier exerce Carmy dans The Bear ?|Cuisinier|chef cuisinier,chef,cuistot,restaurateur
Quel sport Ted Lasso vient-il entraîner en Angleterre sans rien y connaître ?|Le football|football,foot,soccer
Quelle mini-série de 2025 suit un garçon de 13 ans arrêté pour meurtre ?|Adolescence
Dans quelle ville italienne se passe Gomorra ?|Naples|Napoli
Quelle série britannique suit des ados de Bristol, dont Tony, Cassie et Effy ?|Skins
Dans quel pays Claire est-elle projetée au XVIIIe siècle dans Outlander ?|L'Écosse|Écosse
Quel est le nom de famille de Sam et Dean dans Supernatural ?|Winchester
Complète le slogan de Heroes : « Sauvez la cheerleader, sauvez le … »|Monde
Quel métier exerce la mère d'Otis dans Sex Education ?|Sexologue|sexothérapeute,thérapeute,thérapeute sexuelle,sex thérapeute
Quel animal est Perry, l'agent secret de Phinéas et Ferb ?|Un ornithorynque|ornithorynque
Quelle substance donne leurs pouvoirs aux super-héros de The Boys ?|Le Composé V|Composé V,Compound V
Quelle actrice joue Rue dans Euphoria ?|Zendaya
Quel duo comique donne la réplique à Jamel Debbouze dans H ?|Éric et Ramzy|Ramzy et Éric
Dans quelle ville croate a été filmée la capitale de Game of Thrones ?|Dubrovnik`,
`
Quel acteur joue Philippe Rickwaert dans Baron noir ?|Kad Merad*
De quelle race est Ein, le chien de Cowboy Bebop ?|Corgi|welsh corgi,un corgi,corgi gallois,pembroke
Dans quelle ville se trouve la Bouche de l'Enfer gardée par Buffy ?|Sunnydale|Sunny Dale
Quel patron moustachu de Parks and Recreation adore la viande et déteste l'État ?|Ron Swanson*|Ron
Quelle famille ruinée est au centre d'Arrested Development ?|Les Bluth|Bluth,famille Bluth
Quel savant voyage dans le corps des autres dans Code Quantum ?|Sam Beckett*|Sam
Que faut-il toujours essayer d'abord, selon les dépanneurs de The IT Crowd ?|Éteindre et rallumer|éteindre puis rallumer,rallumer,redémarrer,redémarrer l'ordinateur,éteindre,éteindre l'ordinateur
Quelle friandise le lieutenant Kojak a-t-il toujours à la bouche ?|Une sucette|sucette,sucettes
Quel acteur partage l'affiche d'Amicalement vôtre avec Tony Curtis ?|Roger Moore*
De quel pays vient la toute première version de Skam ?|La Norvège|Norvège
Comment s'appelle le lycée chic de la série espagnole Élite ?|Las Encinas|Encinas
Dans quel pays l'héroïne coréenne de Crash Landing on You atterrit-elle par accident ?|La Corée du Nord|Corée du Nord
Quel vêtement a rendu célèbre l'enquêtrice danoise de The Killing ?|Un pull|pull,pulls,pull-over,pull en laine,chandail
Comment s'appellent les robots domestiques de la série suédoise Real Humans ?|Les Hubots|Hubots,Hubot
Quelle actrice enquête avec David Tennant dans Broadchurch ?|Olivia Colman*
Quel acteur joue l'inspecteur John Luther ?|Idris Elba*
Quelle comédie historique de la BBC réunit Rowan Atkinson et Hugh Laurie ?|Blackadder|Black Adder,La Vipère noire,Vipère noire
Quel acteur joue le pape dans The Young Pope ?|Jude Law*
Dans quelle ville du jeu et de l'alcool se passe Boardwalk Empire ?|Atlantic City
Quel flic corrompu est au centre de The Shield ?|Vic Mackey*|Vic
Quelle actrice joue Carrie Mathison dans Homeland ?|Claire Danes*
Pour quel pays espionnent les époux Jennings dans The Americans ?|L'URSS|URSS,Union soviétique,Russie,l'Union soviétique
Quel pourcentage de l'humanité disparaît d'un coup dans The Leftovers ?|2|2 %,2 pour cent,deux pour cent
Dans quelle petite ville Wanda crée-t-elle sa réalité dans WandaVision ?|Westview
Quel dessert vend-on à tous les coins de rue dans The Good Place ?|Le yaourt glacé|yaourt glacé,yaourts glacés,frozen yogurt,yaourt
Quel ancien policier devient l'homme de main de Gus Fring ?|Mike Ehrmantraut*|Mike
Quel trafiquant de The Wire suit des cours d'économie en cachette ?|Stringer Bell*|Stringer
Quelle psychiatre reçoit Tony Soprano dans son cabinet ?|Jennifer Melfi*|Docteur Melfi,Dr Melfi
Quelle secrétaire de Mad Men finit par devenir rédactrice ?|Peggy Olson*|Peggy
Quel acteur écossais joue le patriarche Logan Roy ?|Brian Cox*
À quel fruit est la tarte préférée de l'agent Cooper dans Twin Peaks ?|La cerise|cerise,cerises,aux cerises
Quel juron inventé revient sans arrêt dans Battlestar Galactica ?|Frak|Frack
Comment s'appelle le vaisseau de la série Firefly ?|Serenity
Quel doigt raide trahit les extraterrestres dans Les Envahisseurs ?|Le petit doigt|petit doigt,auriculaire
Quel savant de petite taille est l'ennemi juré des Mystères de l'Ouest ?|Docteur Loveless*|Dr Loveless,Miguelito Loveless
Complète la réplique du commissaire Bourrel : « Bon sang, mais c'est … »|Bien sûr
Que veulent devenir les jeunes héros d'Ainsi soient-ils ?|Prêtres|prêtre,curés,curé
Quelle série belge suit l'inspecteur Yoann Peeters dans un village des Ardennes ?|La Trêve|Trêve
Dans quel jeu en ligne imaginaire évoluent les héros de la websérie Noob ?|Horizon
Que manque-t-il au tueur que recherche le docteur Kimble dans Le Fugitif ?|Un bras|bras,le bras,manchot,il est manchot
Dans quelle ville au nom de planète enquête Veronica Mars ?|Neptune
Dans quelle petite ville vivent Lorelai et Rory dans Gilmore Girls ?|Stars Hollow
Quel est le nom de famille du couple avide de pouvoir de House of Cards ?|Underwood
Quel homme politique était le Tigre des Brigades du Tigre ?|Georges Clemenceau*
Dans quel musée rôde le fantôme de la série Belphégor ?|Le Louvre|Louvre,musée du Louvre
Quel nom porte la compagnie de parachutistes de Band of Brothers ?|Easy Company|Easy,compagnie Easy,E Company
Quel acteur joue Moriarty dans Sherlock et le prêtre de Fleabag ?|Andrew Scott*
Quel capitaine impassible dirige le commissariat de Brooklyn Nine-Nine ?|Raymond Holt*|Raymond
Quel acteur danois joue le cannibale de la série Hannibal ?|Mads Mikkelsen*
Quels parasites se font passer pour des dieux dans Stargate SG-1 ?|Les Goa'uld|Goa'uld,Goauld,Goaulds`],
[`
Quelle combattante chinoise enchaîne les coups de pied dans Street Fighter ?|Chun-Li|Chunli
Dans quelle série de combats Mario peut-il assommer Pikachu et Link ?|Super Smash Bros.|Super Smash Bros,Smash Bros,Smash,Smash Brothers,Super Smash Brothers,Super Smash Bros Ultimate
Quels animaux d'Ubisoft hurlent « Bwaaah ! » en envahissant la Terre ?|Les Lapins Crétins|Lapins Crétins,Lapin Crétin,lapins,lapin,Rabbids
Que manque-t-il à Rayman entre les épaules et les mains ?|Les bras|bras,ses bras,des bras
Quels animaux volent les œufs des oiseaux d'Angry Birds ?|Des cochons|cochons,cochon,cochons verts,porcs
Dans quel jeu mobile aligne-t-on des bonbons par trois ?|Candy Crush|Candy Crush Saga
Dans quel jeu mobile fuit-on un contrôleur et son chien sur des rails ?|Subway Surfers|Subway Surfer
Quel jeu mobile fait passer un oiseau entre des tuyaux verts ?|Flappy Bird|Flappy Birds
Dans quel jeu mobile tranche-t-on des pastèques du bout du doigt ?|Fruit Ninja
Quel génie d'Internet devine à quel personnage on pense ?|Akinator|Akinateur
Quel petit jeu de Windows fait repérer des bombes cachées dans une grille ?|Le Démineur|Démineur,Minesweeper
Quel jeu de tir en équipe réunit Tracer, Genji et D.Va ?|Overwatch|Overwatch 2
Quelle faction affronte l'Alliance dans World of Warcraft ?|La Horde|Horde
Avec quelle partie du corps joue-t-on à Dance Dance Revolution ?|Les pieds|pieds,pied,ses pieds,avec les pieds,jambes,les jambes
De quelle mythologie viennent les dieux des premiers God of War ?|Grecque|grec,Grèce,Grèce antique,mythologie grecque
Quelle touche du clavier fait sauter le héros dans la plupart des jeux PC ?|La barre d'espace|barre d'espace,barre espace,espace,barre d'espacement,touche espace,space,spacebar
Que ramasse Sonic par dizaines en courant ?|Des anneaux|anneaux,anneau,anneaux d'or,rings,bagues
Quel savant moustachu est l'ennemi juré de Sonic ?|Docteur Robotnik*|Dr Robotnik,Eggman,Dr Eggman,Docteur Eggman
Quel jeu en ligne français, sorti en 2004, envoie chasser des Bouftous ?|Dofus
Quel véhicule est la vedette de Farming Simulator ?|Le tracteur|tracteur,tracteurs
Quelle série de simulation automobile sort sur PlayStation depuis 1997 ?|Gran Turismo
Quelle série de courses a pour nom « besoin de vitesse » en anglais ?|Need for Speed|NFS
Quel sport pratique-t-on dans les jeux Tony Hawk ?|Le skateboard|skateboard,skate,planche à roulettes
Quelle série de foot fut longtemps la grande rivale de FIFA ?|PES|Pro Evolution Soccer,Pro Evolution,Winning Eleven,eFootball
Que construit-on dans RollerCoaster Tycoon ?|Un parc d'attractions|parc d'attractions,parc d'attraction,parc,montagnes russes,des montagnes russes
Quel animal incontrôlable incarne-t-on dans Goat Simulator ?|Une chèvre|chèvre,chèvres,bouc,biquette
Quel petit héros fait tout exploser dans des labyrinthes ?|Bomberman|Bomber man
Quels jouets ont droit à leurs jeux vidéo Star Wars, Harry Potter et Batman ?|Les LEGO|LEGO,LEGOs,briques LEGO
Dans quel type de bâtiment tout en pixels se retrouvaient les joueurs de Habbo ?|Un hôtel|hôtel
Avec quel appareil ménager Luigi capture-t-il les fantômes ?|Un aspirateur|aspirateur
Que fait-on en équipe et dans la panique dans Overcooked ?|La cuisine|cuisine,cuisiner,on cuisine,des plats
Dans quel jeu des bonshommes colorés se bousculent-ils sur des parcours d'obstacles ?|Fall Guys
Combien de joueurs compte une équipe de League of Legends ?|5|5 joueurs,cinq joueurs
Que projette-t-on partout dans Splatoon ?|De l'encre|encre,peinture,de la peinture
Dans quoi atterrit-on après un saut de la foi dans Assassin's Creed ?|Une botte de foin|botte de foin,foin,du foin,paille,de la paille,botte de paille,meule de foin,tas de foin,charrette de foin
Quelles créatures déferlent par vagues dans Left 4 Dead ?|Des zombies|zombies,zombie,infectés,des infectés,morts-vivants
Quel métier exerce-t-on dans Sea of Thieves ?|Pirate|un pirate,pirates
Quelle plateforme de Valve vend des jeux sur PC ?|Steam
Quel jeu de tennis et de bowling était offert avec la Wii ?|Wii Sports|Wii Sport
Quel rôle tient-on dans Football Manager ?|Entraîneur|entraîneur,l'entraîneur,coach,manager,sélectionneur
Quelle console a succédé à la PS4 en 2020 ?|La PS5|PS5,PlayStation 5,Play 5,Play Station 5
Combien de joueurs au maximum s'affrontent dans une bataille royale de Fortnite ?|100|cent,100 joueurs,cent joueurs
Que porte l'Agent 47 de Hitman, tatoué à l'arrière du crâne ?|Un code-barres|code-barres,code barre
Quel animal est Freddy dans Five Nights at Freddy's ?|Un ours|ours,ourson,ours en peluche
Complète la réplique des gardes de Skyrim : « J'ai pris une flèche dans le … »|Genou
Complète le cri de l'annonceur de Mortal Kombat : « Finish … ! »|Him|her
Quelle guerre sert de décor à Battlefield 1 ?|La Première Guerre mondiale|Première Guerre mondiale,Première Guerre,Grande Guerre,1re Guerre mondiale,1ère Guerre mondiale,WWI,WW1,14-18,guerre 14-18,guerre de 14-18,guerre de 14,1914-1918
Sur quelle plateforme les joueurs créent-ils des jeux comme Adopt Me ?|Roblox
Dans quelle ville se balance-t-on dans Marvel's Spider-Man, sur PlayStation ?|New York|NYC,New York City,Manhattan
À quel genre de films Red Dead Redemption rend-il hommage ?|Le western|western,westerns,Far West,films de cow-boys,cow-boys`,
`
Quel petit héros de jeux éducatifs accueillait les enfants dans sa maison et son potager ?|Adibou
Quel ninja jaune de Mortal Kombat crie « Get over here ! » ?|Scorpion
Quel jeu de tir les créateurs de League of Legends ont-ils sorti en 2020 ?|Valorant
Quel grand oiseau jaune sert de monture dans Final Fantasy ?|Le chocobo|chocobo,chocobos
Quelle série envoie Sora voyager avec Donald et Dingo ?|Kingdom Hearts
Quel jeu lâche les joueurs au hasard dans Google Street View et leur demande où ils sont ?|GeoGuessr|Geo Guesser,Geoguesser,Geo Guessr
Quel docteur japonais entraînait notre cerveau sur Nintendo DS ?|Docteur Kawashima*|Dr Kawashima
Quel professeur à haut-de-forme résout des énigmes avec le jeune Luke ?|Professeur Layton*|Hershel Layton
Quel mot hurle l'avocat Phoenix Wright en pointant du doigt ?|Objection
Quel ustensile de cuisine arrête les balles dans PUBG ?|La poêle|poêle,poêle à frire
Quelle petite créature volante et gourmande suit le héros de Genshin Impact ?|Paimon
Quelle race grouillante affronte les Terrans et les Protoss dans StarCraft ?|Les Zergs|Zergs,Zerg
Quel prince déchu devient le roi-liche dans l'univers de Warcraft ?|Arthas|Arthas Menethil
Quel petit robot bleu de Capcom récupère l'arme des boss vaincus ?|Mega Man|Megaman,Rockman
Quel célèbre vampire les Belmont combattent-ils dans Castlevania ?|Dracula|comte Dracula
Quel éditeur a donné son nom au code « haut, haut, bas, bas, gauche, droite… » ?|Konami|Konami Code
Quel monstre à la tête en métal traîne une lame géante dans Silent Hill 2 ?|Pyramid Head|Tête de pyramide,Red Pyramid Thing
Quels petits objets servent de monnaie dans Fallout ?|Des capsules|capsules,capsule,capsules de bouteille,bouchons
Quel pirate de Far Cry 3 demande quelle est la définition de la folie ?|Vaas|Vaas Montenegro
Quel jeu mobile de Supercell envoie Shelly, Colt et El Primo se battre dans l'arène ?|Brawl Stars|Brawlstars,Brawl Star
Quel ancien hors-la-loi est le héros du premier Red Dead Redemption ?|John Marston*
Quel joueur de World of Warcraft est célèbre pour avoir foncé en hurlant son nom ?|Leeroy Jenkins*|Leeroy,Leroy Jenkins,Leroy
Quel effet de ralenti a rendu célèbre Max Payne ?|Le bullet time|bullet time,bullet-time
Quel espion aux lunettes à trois lumières vertes est le héros de Splinter Cell ?|Sam Fisher*
Sous quel objet Solid Snake se cache-t-il pour tromper les gardes ?|Un carton|carton,boîte en carton,boîte
Quel acteur de The Walking Dead prête ses traits au héros de Death Stranding ?|Norman Reedus*
Quel petit robot a été élu jeu de l'année aux Game Awards 2024 ?|Astro Bot|Astro
Dans quel jeu un couple changé en poupées doit-il coopérer ?|It Takes Two
Quel studio belge a créé Baldur's Gate 3 ?|Larian
Quelle héroïne à l'aiguille incarne-t-on dans Hollow Knight: Silksong ?|Hornet
À qui Cuphead doit-il rembourser une dette de jeu ?|Au Diable|diable,le diable,satan
Quels animaux grouillent par milliers dans A Plague Tale ?|Des rats|rats,rat
Quel est le prénom de l'androïde policier de Detroit: Become Human ?|Connor
Quelle figurine le tueur de Heavy Rain laisse-t-il dans la main de ses victimes ?|Un origami|origami,origamis
Quelle arme de fortune ramasse-t-on au début de Half-Life ?|Un pied-de-biche|pied-de-biche,pied de biche
Quel robot à une seule roue ne se tait jamais dans Borderlands ?|Claptrap|Clap Trap
Quelle intelligence artificielle bleue guide le héros de Halo ?|Cortana
Quel petit robot voyage sur le dos de Ratchet ?|Clank
Quel club d'e-sport français a été cofondé par Kameto ?|Karmine Corp|Karmine,KC,KCorp,K Corp
Quel champion coréen de l'équipe T1 est surnommé le « roi démon » de League of Legends ?|Faker|Lee Sang-hyeok
Quelle console portable de Sega avait déjà un écran couleur en 1990 ?|La Game Gear|Game Gear,GameGear
Quelle vampire immense règne sur le château de Resident Evil Village ?|Lady Dimitrescu*|Alcina Dimitrescu
Quel jeu de 2024 a été surnommé « Pokémon avec des fusils » ?|Palworld|Pal World
Quel petit singe à casquette rouge accompagne Donkey Kong ?|Diddy Kong|Diddy
Quel chasseur de démons aux cheveux blancs est le héros du premier Devil May Cry ?|Dante
Près de quoi se repose-t-on dans Dark Souls ?|Un feu de camp|feu de camp,feu,un feu,feux de camp
Quelles créatures aux cheveux verts marchent droit vers le vide ?|Les Lemmings|Lemmings,Lemming
Quelle unité d'Age of Empires convertit l'ennemi en criant « Wololo » ?|Le prêtre|prêtre,prêtres,moine,moines
Quelle bête verte électrique représente le Brésil dans Street Fighter II ?|Blanka
Que peut rembobiner Max, l'héroïne de Life Is Strange ?|Le temps|temps`,
`
Quel ingénieur affronte les nécromorphes dans Dead Space ?|Isaac Clarke*|Isaac
À quelle espèce extraterrestre appartient Garrus dans Mass Effect ?|Les Turiens|Turien,Turiens,Turian
Dans quelle province se déroule Oblivion ?|Cyrodiil
Dans quelle ville américaine se passe le premier Watch Dogs ?|Chicago
Quelle reporter est l'héroïne de Beyond Good and Evil ?|Jade
Dans quelle ville du Nord se trouve le studio Ankama ?|Roubaix
Quel auteur de BD belge a imaginé le jeu Syberia ?|Benoît Sokal*
Quel apprenti pirate est le héros de Monkey Island ?|Guybrush Threepwood*|Guybrush
De quelle couleur est le tentacule qui veut dominer le monde dans Day of the Tentacle ?|Pourpre|violet,violette,mauve
Quel agent aux lunettes noires est le héros du premier Deus Ex ?|JC Denton*
Quelle intelligence artificielle démente hante System Shock ?|SHODAN
Quel soldat au bandana est le héros de Gears of War ?|Marcus Fenix*|Marcus
Quel studio finlandais a créé Max Payne et Alan Wake ?|Remedy|Remedy Entertainment
Quelle console hors de prix de SNK promettait l'arcade à la maison ?|La Neo Geo|Neo Geo,NeoGeo,Neo Geo AES
Quel téléphone de Nokia, sorti en 2003, se prenait pour une console portable ?|La N-Gage|N-Gage,NGage,N Gage
Quel jeu de 1993 abandonne le joueur sur une île mystérieuse remplie d'énigmes ?|Myst
Quel père indigne jette son fils du haut d'une falaise dans Tekken ?|Heihachi|Heihachi Mishima
Complète le célèbre conseil du vieux Peppy dans Star Fox : « Do a barrel … »|Roll
Quel garçon à la casquette et à la batte est le héros d'EarthBound ?|Ness
Quel nom de code porte l'héroïne aux yeux bandés de NieR: Automata ?|2B|2 B,YoRHa 2B
Quel yakuza au dragon tatoué dans le dos est le héros historique de la série Yakuza ?|Kazuma Kiryu*|Kazuma
Quelle guerrière d'Elden Ring jure n'avoir jamais connu la défaite ?|Malenia
Dans quel village commence le tout premier Diablo ?|Tristram
Quel studio bordelais a développé Microsoft Flight Simulator en 2020 ?|Asobo|Asobo Studio
Comment s'appellent les chats qui nous aident dans Monster Hunter ?|Les Palicos|Palicos,Palico,Felynes,Felyne
Quelle déesse japonaise prend la forme d'un loup blanc dans Ōkami ?|Amaterasu|Ammy
Quel agent de voyages du pays des morts est le héros de Grim Fandango ?|Manny Calavera*|Manny,Manuel Calavera
Quel joueur de blitzball est le héros de Final Fantasy X ?|Tidus
Quel studio danois a créé Limbo et Inside ?|Playdead|Play dead
Que met le tueur de Hotline Miami sur son visage avant d'agir ?|Un masque d'animal|masque,masque d'animal,masque animal,un masque de coq,masque de coq
Quel cofondateur de Valve est surnommé Gaben ?|Gabe Newell*
Quel ex-patron de Nintendo of America a lancé « My body is ready » en 2007 ?|Reggie Fils-Aimé|Reggie,Fils-Aimé
Quel créateur japonais est le père de Kirby et de Super Smash Bros. ?|Masahiro Sakurai*
Quelle coursière tatouée file sur les toits dans Mirror's Edge ?|Faith|Faith Connors
Quel créateur a son nom écrit devant le titre Civilization ?|Sid Meier*
Quel créateur britannique a signé Populous et Fable ?|Peter Molyneux*
Quel game designer français est le père de Rayman ?|Michel Ancel*
Quel créateur japonais a dirigé Dark Souls et Bloodborne ?|Hidetaka Miyazaki*
Quel Japonais a dirigé le premier Resident Evil ?|Shinji Mikami*
Quel musicien argentin a composé la musique de The Last of Us ?|Gustavo Santaolalla*
Quelle géante peint un nombre maudit chaque année dans Clair Obscur ?|La Peintresse|Peintresse
Que fait le héros de Sifu chaque fois qu'il meurt ?|Il vieillit|vieillit,vieillir,il prend de l'âge,il prend un coup de vieux
Dans quel royaume médiéval se déroule Kingdom Come: Deliverance ?|La Bohême|Bohême
Avec quoi Isaac tire-t-il sur les monstres dans The Binding of Isaac ?|Ses larmes|larmes,des larmes,larme
Dans quel jeu japonais fait-on rouler une boule qui colle à tout ?|Katamari Damacy|Katamari
Quel groupe californien chante le « Ya ya ya ya ya » qui ouvre Crazy Taxi ?|The Offspring|Offspring
Quel groupe joue Through the Fire and Flames, le cauchemar de Guitar Hero III ?|DragonForce|Dragon Force
Quel boss de Metal Gear Solid prétend lire dans vos pensées ?|Psycho Mantis*
Qui a créé le premier Prince of Persia, en 1989 ?|Jordan Mechner*
En quel véhicule se transforme Morgana dans Persona 5 ?|Un minibus|minibus,bus,van,un van,fourgon,camionnette,combi,voiture,minivan`],
[`
Quelle chanteuse a fait un carton avec Djadja en 2018 ?|Aya Nakamura*|Aya
Quel rappeur normand chante Basique et La Quête ?|Orelsan|Aurélien Cotentin,Orel San
Quelle chanteuse américaine a sorti Bad Guy à 17 ans ?|Billie Eilish*|Billie
Quel chanteur britannique aux cheveux roux a sorti Shape of You ?|Ed Sheeran*
Quelle rappeuse chantait La Boulette ?|Diam's|Diams,Mélanie Georgiades
Quel rappeur marseillais a réuni ses potes dans Bande organisée ?|Jul
Quel groupe ivoirien a chanté Premier Gaou ?|Magic System
Quel rappeur de la Sexion d'Assaut chante Sur ma route ?|Black M|Black Mesrimes
Quelle star de la pop a osé porter une robe en viande en 2010 ?|Lady Gaga*
Quel rocker français chantait Que je t'aime et Gabrielle ?|Johnny Hallyday*|Johnny
Quel tube des Village People se danse en formant des lettres avec les bras ?|YMCA|Y.M.C.A.
Quel tube en espagnol de Luis Fonsi a dominé l'été 2017 ?|Despacito
Complète le refrain : « Ils m'entraînent au bout de la nuit, les démons de … »|Minuit
Quels quatre frères bandits Lucky Luke renvoie-t-il toujours en prison ?|Les Dalton|Dalton,Daltons,les frères Dalton
Quel animal de BD jaune à taches noires a une queue de huit mètres ?|Le Marsupilami|Marsupilami,Marsu
Quel Gaulois est tombé dans la potion magique quand il était petit ?|Obélix
Quel sorcier chauve rêve d'attraper les Schtroumpfs ?|Gargamel
Quel humoriste en salopette a fondé les Restos du cœur ?|Coluche|Michel Colucci
Quel chien blanc dort sur le toit de sa niche rouge ?|Snoopy
Quelle matière verte affaiblit Superman ?|La kryptonite|kryptonite
Quel geste à la mode en 2016 consistait à se cacher le visage dans le coude ?|Le dab|dab,dabbing,faire un dab
Quel groupe de rock britannique a sorti Viva la Vida ?|Coldplay|Cold Play
Quel footballeur anglais a épousé une Spice Girl ?|David Beckham*
Quel présentateur de Koh-Lanta est devenu un mème avec son « Ah ! » ?|Denis Brogniart*
Quelle émission de M6 oppose des amateurs de gâteaux sous une grande tente ?|Le Meilleur Pâtissier|Meilleur Pâtissier
Quel ancien catcheur devenu star de cinéma est surnommé The Rock ?|Dwayne Johnson*|Dwayne
Quels héros à carapace portent des noms d'artistes de la Renaissance ?|Les Tortues Ninja|Tortues Ninja,TMNT,Ninja Turtles
Quel chef britannique crie sur les cuisiniers dans Hell's Kitchen ?|Gordon Ramsay*|Ramsey
Quel géant du streaming louait des DVD par courrier à ses débuts ?|Netflix
Quel chien, dans Lucky Luke, est plus bête que son ombre ?|Rantanplan
Sur quelle application venue de Lituanie revend-on ses vêtements ?|Vinted
Quel youtubeur français a organisé le GP Explorer sur le circuit du Mans ?|Squeezie|Lucas Hauchard
Quelle maison de luxe a créé le parfum N°5 ?|Chanel|Coco Chanel
Sur quel site français de petites annonces trouve-t-on de tout, du canapé à la voiture ?|Leboncoin|Le Bon Coin,bon coin
Quel lapin lance « Quoi de neuf, docteur ? » en croquant sa carotte ?|Bugs Bunny|Bugs
Quelle marque de voitures a quatre anneaux pour logo ?|Audi
Quelle marque de bonbons vend les fraises Tagada ?|Haribo
Quelle appli de musique a pour logo trois ondes dans un rond vert ?|Spotify
Quel bonhomme en pneus est la mascotte de Michelin ?|Bibendum|bonhomme Michelin
Complète le slogan : « Carglass répare, Carglass … »|Remplace
Quel tennisman suisse a gagné huit fois Wimbledon ?|Roger Federer*
Quel basketteur a rendu célèbre le numéro 23 des Chicago Bulls ?|Michael Jordan*
De quelle couleur est le maillot du leader du Tour de France ?|Jaune|maillot jaune
Quelle trompette en plastique a cassé les oreilles du monde entier au Mondial 2010 ?|La vuvuzela|vuvuzela,vouvouzela
Quelle équipe de rugby danse le haka avant ses matchs ?|Les All Blacks|All Blacks,Nouvelle-Zélande,équipe de Nouvelle-Zélande,Néo-Zélandais
En quelle année la France a-t-elle gagné sa première Coupe du monde de football ?|1998|98,en 1998
Quelle marque de piles a un lapin rose pour mascotte ?|Duracell|Energizer
Quel chef français secoue les restaurateurs dans Cauchemar en cuisine ?|Philippe Etchebest*
Quel petit objet à faire tourner entre ses doigts a envahi les écoles en 2017 ?|Le hand spinner|hand spinner,handspinner,fidget spinner,spinner
Quel chanteur canadien est devenu une star à 15 ans avec Baby ?|Justin Bieber*`,
`
Quel groupe de rap réunissait JoeyStarr et Kool Shen ?|Suprême NTM|NTM
Qui chante Résiste et Ella, elle l'a ?|France Gall*
Quel chanteur a sorti Purple Rain en 1984 ?|Prince
Quel duo électro français a pour emblème une croix lumineuse ?|Justice
Quel groupe de metal a sorti Enter Sandman et Nothing Else Matters ?|Metallica
Quel youtubeur américain a recréé Squid Game en vrai ?|MrBeast|Mr Beast,Mister Beast,Jimmy Donaldson
Quel groupe d'ados allemands a cartonné en 2005 avec Durch den Monsun ?|Tokio Hotel|Tokyo Hotel
Qui chantait Comme d'habitude avant que Sinatra n'en fasse My Way ?|Claude François*|Cloclo
Quel chanteur au bandana rouge a écrit Mistral gagnant ?|Renaud|Renaud Séchan
Quelle chanteuse a fait un tube en 2000 avec Moi… Lolita ?|Alizée
Dans quelle comédie musicale chante-t-on Les Rois du monde ?|Roméo et Juliette
Quel DJ suédois a signé Levels et Wake Me Up ?|Avicii
Quel groupe a sorti In the End ?|Linkin Park
Quel handballeur français est surnommé « Niko » ?|Nikola Karabatic*
Quel groupe a pour logo une bouche rouge qui tire la langue ?|The Rolling Stones|Rolling Stones,les Rolling Stones,Stones,les Stones
Quel groupe coréen de quatre chanteuses a sorti Kill This Love ?|Blackpink|Black Pink
Quel duo a sorti Seven Nation Army ?|The White Stripes|White Stripes,les White Stripes
Complète le tube de Larusso : « Tu m'… »|Oublieras|tu m'oublieras
En quelle année Michael Jackson est-il mort ?|2009|en 2009
Comment s'appelle le château du capitaine Haddock ?|Moulinsart|château de Moulinsart
Quel groom en costume rouge a pour meilleur ami Fantasio ?|Spirou
Quel jeu de cartes à collectionner fait s'affronter des Planeswalkers ?|Magic|Magic the Gathering,Magic l'assemblée,MTG
Quel dessinateur belge a créé Le Chat ?|Philippe Geluck*
Quel éditeur américain publie Batman et Superman ?|DC Comics|DC
Quel super-héros aveugle est avocat le jour ?|Daredevil|Matt Murdock,Dare Devil
Quelle collégienne de manga se transforme en guerrière au costume marin ?|Sailor Moon|Usagi Tsukino,Usagi,Bunny,Bunny Rivière,Bunny Tsukino
Dans quel manga un ancien voyou blond devient-il professeur ?|GTO|Great Teacher Onizuka,Onizuka
Quel animateur a présenté Questions pour un champion de 1988 à 2016 ?|Julien Lepers*
Quelle marque américaine a créé le jean 501 ?|Levi's|Levis,Levi Strauss,Levi's Strauss
Quel sport mélange ski de fond et tir à la carabine ?|Le biathlon|biathlon
Dans quelle émission « la Voix » donnait-elle des ordres aux habitants ?|Secret Story
Quel chanteur d'origine arménienne a chanté La Bohème ?|Charles Aznavour*
Quelle animatrice renvoyait les candidats du Maillon faible ?|Laurence Boccolini*
Quelle patineuse française a réussi un salto arrière aux Jeux de Nagano ?|Surya Bonaly*|Surya
Quel pilote de rallye alsacien a été neuf fois champion du monde ?|Sébastien Loeb*
Quel basketteur français de 2,24 m est arrivé en NBA en 2023 ?|Victor Wembanyama*|Wemby,Wembanyana
Avec quelle équipe Tony Parker a-t-il gagné quatre titres NBA ?|Les San Antonio Spurs|San Antonio Spurs,Spurs,San Antonio,Spurs de San Antonio
Quelle course cycliste est surnommée « l'Enfer du Nord » ?|Paris-Roubaix
Quelle nageuse française a gagné l'or du 400 mètres nage libre aux Jeux d'Athènes ?|Laure Manaudou*
Quel mannequin britannique est surnommé « la Brindille » ?|Kate Moss*
Combien de trous compte un parcours de golf classique ?|18|dix-huit,18 trous
Quelle marque de mode a une tête de Méduse pour logo ?|Versace
Quel art martial brésilien ressemble à une danse ?|La capoeira|capoeira
Quel couturier a dessiné le corset à seins coniques de Madonna ?|Jean Paul Gaultier*
Quel dessin animé français met en scène une héroïne coccinelle à Paris ?|Miraculous|Ladybug,Miraculous Ladybug,Ladybug et Chat Noir,Miraculous les aventures de Ladybug et Chat Noir
Quel chat à l'air boudeur est devenu un mème en 2012 ?|Grumpy Cat|Grumpy
Quel marathon caritatif de streamers a été cofondé par ZeratoR ?|Le Z Event|Z Event,ZEvent
Quelle peluche aux dents pointues s'accrochait à tous les sacs en 2025 ?|Labubu|Labubus
Quelle entreprise américaine fabrique la poupée Barbie ?|Mattel
Quel était le vrai prénom de Marilyn Monroe ?|Norma Jeane|Norma,Norma Jean,Norma Jeane Baker,Norma Jeane Mortenson`,
`
Quel groupe a sorti l'album Rumours en 1977 ?|Fleetwood Mac
Quel Nigérian est considéré comme le père de l'afrobeat ?|Fela Kuti*|Fela,Fela Anikulapo Kuti
Quel groupe de Manchester a sorti The Queen Is Dead ?|The Smiths|Smiths,les Smiths
Quel groupe de Bristol a sorti l'album Mezzanine ?|Massive Attack
Quel rappeur a sorti To Pimp a Butterfly en 2015 ?|Kendrick Lamar*|Kendrick
Quel collectif de rap new-yorkais réunit RZA, GZA et Method Man ?|Le Wu-Tang Clan|Wu-Tang Clan,Wu-Tang,Wutang
Quel album d'IAM contient Petit frère et Demain, c'est loin ?|L'École du micro d'argent|École du micro d'argent
Quel était le vrai nom de Freddie Mercury ?|Farrokh Bulsara*|Farrokh
Quelle chanteuse cap-verdienne était surnommée « la diva aux pieds nus » ?|Cesária Évora*|Cesaria
Quel groupe versaillais a sorti Lisztomania et 1901 ?|Phoenix
Qui chante Voyage, voyage ?|Desireless
Quel est le vrai prénom du rappeur Drake ?|Aubrey|Aubrey Graham,Aubrey Drake Graham
Quel est le vrai nom de The Weeknd ?|Abel Tesfaye*|Abel,Abel Makkonen Tesfaye
Quel chanteur d'AC/DC, mort en 1980, a été remplacé par Brian Johnson ?|Bon Scott*
Quel guitariste manouche jouait avec deux doigts valides à la main gauche ?|Django Reinhardt*|Django
Quelle marque américaine fabrique la guitare Stratocaster ?|Fender
Quel tube de Michael Jackson a un clip réalisé par Martin Scorsese ?|Bad
Complète le titre du tout premier clip diffusé par MTV : « Video Killed the … »|Radio Star|Video Killed the Radio Star
Quelle BD de Riad Sattouf raconte son enfance en Libye et en Syrie ?|L'Arabe du futur|Arabe du futur
Quelle chanteuse a gagné l'Eurovision pour la France en 1977 ?|Marie Myriam*
Quel pays Céline Dion représentait-elle quand elle a gagné l'Eurovision en 1988 ?|La Suisse|Suisse
Quel auteur belge a créé Blake et Mortimer ?|Edgar P. Jacobs*|Edgar Pierre Jacobs,EP Jacobs
Quel nom suédois se cache derrière les initiales H&M ?|Hennes & Mauritz|Hennes et Mauritz,Hennes Mauritz
Quel Américain a dessiné Calvin et Hobbes ?|Bill Watterson*
Quel dessinateur argentin a créé Mafalda ?|Quino
Quel auteur québécois a raconté Pyongyang et Jérusalem en BD ?|Guy Delisle*
Qui a signé la BD Blast et l'adaptation en BD de La Route ?|Manu Larcenet*
Quelle aventurière de Tardi enquête dans le Paris de la Belle Époque ?|Adèle Blanc-Sec|Adèle,Blanc-Sec,Blanc Sec
Dans quel supplément de journal Tintin est-il né en 1929 ?|Le Petit Vingtième|Petit Vingtième,Petit XXe,Petit 20e
Quel mangaka a signé Slam Dunk et Vagabond ?|Takehiko Inoue*
Quel père d'Astro Boy est surnommé « le dieu du manga » ?|Osamu Tezuka*
Qui a créé le manga JoJo's Bizarre Adventure ?|Hirohiko Araki*
Quel maître du manga d'horreur a signé Uzumaki et Tomie ?|Junji Ito*
Quelle mangaka a créé Nana ?|Ai Yazawa*
Quelle entreprise italienne fabrique la Vespa ?|Piaggio
Quel dessinateur a cocréé Captain America, Hulk et les X-Men ?|Jack Kirby*
Dans quelle ville Mohamed Ali a-t-il battu George Foreman en 1974 ?|Kinshasa
Quel joueur d'échecs norvégien est devenu champion du monde en 2013 ?|Magnus Carlsen*
Quel styliste anglais, mort en 2010, a popularisé le foulard à têtes de mort ?|Alexander McQueen*
Quel lieutenant au nez cassé est un héros de BD western ?|Blueberry|Lieutenant Blueberry,Mike Blueberry
Quel surfeur américain a été onze fois champion du monde ?|Kelly Slater*
Quelle perchiste a été la première femme à franchir cinq mètres ?|Yelena Isinbayeva*|Elena Isinbaïeva,Isinbaeva,Isinbaieva
Quelle joueuse de tennis a réussi le Golden Slam en 1988 ?|Steffi Graf*
Quel skieur français a gagné trois médailles d'or aux Jeux de Grenoble ?|Jean-Claude Killy*
Quel animateur américain a présenté le Late Show pendant plus de vingt ans ?|David Letterman*
Quel trombone animé donnait des conseils dans Microsoft Office ?|Clippy|Clippit,Trombine
Quelle grenouille née dans la BD Boy's Club est devenue un mème ?|Pepe|Pepe the Frog,Pépé
Quel marionnettiste a créé Kermit et le Muppet Show ?|Jim Henson*
Quelle actrice a lancé la marque de bien-être Goop ?|Gwyneth Paltrow*
En quelle année les Beatles se sont-ils séparés ?|1970|en 1970`],
[`
Quelle ville du Nord organise une immense braderie en septembre ?|Lille
Quelle ville française est célèbre pour sa moutarde ?|Dijon
Dans quel pays se trouve Marrakech ?|Le Maroc|Maroc
Quelle ville américaine est surnommée « la Grosse Pomme » ?|New York|NYC,New York City
Quelles chutes d'eau se trouvent entre le Canada et les États-Unis ?|Les chutes du Niagara|chutes du Niagara,Niagara
Quelle boisson les Britanniques boivent-ils traditionnellement à cinq heures ?|Le thé|thé,du thé,tea
Dans quel pays se trouve la Grande Muraille ?|La Chine|Chine
Quelle mer sépare la France de l'Angleterre ?|La Manche|Manche
Quelle île des Caraïbes est célèbre pour Bob Marley et le reggae ?|La Jamaïque|Jamaïque,Jamaica
Quelle langue parle-t-on au Mexique ?|L'espagnol|espagnol,castillan
Quel pays est célèbre pour la paella et le flamenco ?|L'Espagne|Espagne
Quelle ville de la Côte d'Azur accueille un grand festival de cinéma ?|Cannes
Dans quelle ville française siège le Parlement européen ?|Strasbourg
Quelle région est célèbre pour ses crêpes, ses phares et son drapeau noir et blanc ?|La Bretagne|Bretagne
Quelle chaîne de montagnes abrite les plus hauts sommets du monde ?|L'Himalaya|Himalaya
Quel fleuve traverse Lyon avant de filer vers la Méditerranée ?|Le Rhône|Rhône
Quelle région est célèbre pour ses cigognes et sa choucroute ?|L'Alsace|Alsace
Comment appelle-t-on les habitants du Danemark ?|Les Danois|Danois,Danoise
Dans quel archipel américain accueille-t-on les visiteurs avec un collier de fleurs ?|Hawaï|Hawaii
Dans quel État américain se trouve Hollywood ?|La Californie|Californie,California
Quelle île française de l'océan Indien abrite le piton de la Fournaise ?|La Réunion|Réunion,île de la Réunion
Quel pays nordique est célèbre pour ses fjords ?|La Norvège|Norvège
Quelle ville brésilienne est dominée par une immense statue du Christ ?|Rio de Janeiro|Rio
Quelle fête célèbre-t-on le 1er mai ?|La fête du Travail|fête du Travail,fête des travailleurs,fête du muguet
Sur quelle île se dressent les moaï, de grandes statues de pierre ?|L'île de Pâques|île de Pâques,Pâques,Rapa Nui
Quel État américain est célèbre pour ses cow-boys et la ville de Dallas ?|Le Texas|Texas
Quel outil servait à labourer les champs, tiré par des bœufs ?|La charrue|charrue,araire
Quel peuple du Nord naviguait sur des drakkars ?|Les Vikings|Vikings,Viking
Comment appelait-on les combattants des arènes romaines ?|Les gladiateurs|gladiateurs,gladiateur
Quel général romain a conquis la Gaule ?|Jules César*
Quelle pierre les hommes préhistoriques taillaient-ils pour faire des outils ?|Le silex|silex
Quel cousin de l'éléphant à longs poils vivait à la préhistoire ?|Le mammouth|mammouth
Quels guerriers du Japon féodal portaient un katana ?|Les samouraïs|samouraïs,samouraï,samurai
Quel peuple de l'Arctique construisait des igloos ?|Les Inuits|Inuits,Inuit,Esquimaux,Esquimau
Comment s'appelle la tente des Indiens des plaines d'Amérique ?|Le tipi|tipi,teepee
Quelle impératrice d'Autriche est jouée par Romy Schneider ?|Sissi|Élisabeth d'Autriche,Sisi
Quel président américain a été élu en 2008 ?|Barack Obama*
Quel jour férié célèbre l'armistice de 1918 ?|Le 11 novembre|11 novembre,11 novembre 1918,11/11
Comment surnommait-on les soldats français de la guerre de 14-18 ?|Les poilus|poilus,poilu
Quelle reine britannique est morte en 2022 après 70 ans de règne ?|Élisabeth II|Elizabeth II,Élisabeth,Elizabeth,la reine Elizabeth
Quel objet, pris sur une oie, servait autrefois à écrire ?|Une plume|plume,la plume,plume d'oie
Quel véhicule à chevaux les bandits du Far West attaquaient-ils ?|La diligence|diligence
Quel Indien a lutté sans violence pour l'indépendance de son pays ?|Gandhi|Mahatma Gandhi,Mohandas Gandhi
Comment appelle-t-on un soldat de l'armée romaine ?|Un légionnaire|légionnaire,légionnaires,légionnaire romain
Quel célèbre rocher de Normandie est coiffé d'une abbaye ?|Le Mont-Saint-Michel|Mont-Saint-Michel,Mont St Michel
Quelle île française des Antilles a une forme de papillon ?|La Guadeloupe|Guadeloupe
Quel roi britannique a été couronné en mai 2023 ?|Charles III|Charles,le roi Charles
Quel jour de 1944 les Alliés ont-ils débarqué en Normandie ?|Le 6 juin|6 juin,6 juin 1944,6/6
Quelle femme au bonnet phrygien symbolise la République française ?|Marianne
Quel révolutionnaire au béret étoilé finit sur des millions de tee-shirts ?|Che Guevara*|Le Che,Che,Ernesto Guevara`,
`
Quelle ville suisse abrite le siège de la Croix-Rouge et un grand jet d'eau ?|Genève|Geneva
Quel archipel portugais donne son nom à un célèbre anticyclone ?|Les Açores|Açores
Quelle est la capitale du Sénégal ?|Dakar
Quelle est la capitale de l'Écosse ?|Édimbourg|Edinburgh
Quelle capitale européenne est célèbre pour son pont Charles ?|Prague|Praha
En quelle année l'Algérie est-elle devenue indépendante ?|1962|en 1962
Quel lac se partagent la France et la Suisse ?|Le lac Léman|lac Léman,Léman,lac de Genève
Quel fleuve traverse Bordeaux ?|La Garonne|Garonne
Quelle ville française est surnommée « la Ville rose » ?|Toulouse
Quel État d'Asie est à la fois une ville et une île ?|Singapour|Singapore
De quelle ville de Guyane décollent les fusées Ariane ?|Kourou
Dans quel pays se trouve la ville de Dubaï ?|Les Émirats arabes unis|Émirats arabes unis,Émirats,les Émirats,EAU
Dans quel pays se trouvent les temples d'Angkor ?|Le Cambodge|Cambodge
Dans quel pays se trouve la Transylvanie ?|La Roumanie|Roumanie
Quel archipel espagnol comprend Tenerife et Lanzarote ?|Les Canaries|Canaries,îles Canaries
Quel canal évite aux bateaux de faire le tour de l'Amérique du Sud ?|Le canal de Panama|canal de Panama,Panama
Quel est le plus haut sommet d'Afrique ?|Le Kilimandjaro|Kilimandjaro,Kilimanjaro,mont Kilimandjaro
Quelle grande ville est à cheval sur l'Europe et l'Asie ?|Istanbul
Quel État américain a été acheté à la Russie en 1867 ?|L'Alaska|Alaska
Complète la phrase de De Gaulle à Montréal en 1967 : « Vive le Québec … »|Libre
Comment appelle-t-on les habitants de Monaco ?|Les Monégasques|Monégasques,Monégasque
Quelle ville de Normandie est célèbre pour ses falaises en forme d'arche ?|Étretat
Quel surnom porte un habitant de la Nouvelle-Zélande, comme un oiseau et un fruit ?|Kiwi|Kiwis,les Kiwis
Quel fleuve est sacré pour les hindous ?|Le Gange|Gange
Dans quel pays se trouve la centrale de Tchernobyl ?|L'Ukraine|Ukraine
Quelle ville est sainte pour les juifs, les chrétiens et les musulmans ?|Jérusalem
Quel chef des Huns a envahi la Gaule au Ve siècle ?|Attila
Quel peuple précolombien a bâti la pyramide de Chichén Itzá ?|Les Mayas|Mayas,Maya
Quel conquérant macédonien a bâti un empire jusqu'aux portes de l'Inde ?|Alexandre le Grand|Alexandre,Alexandre III
Quelle cité grecque, grande rivale d'Athènes, élevait ses garçons pour la guerre ?|Sparte
Quelle armée enterrée protège la tombe du premier empereur de Chine ?|L'armée de terre cuite|armée de terre cuite,terre cuite,guerriers de terre cuite,armée en terre cuite,soldats de terre cuite
Quelle guerre a opposé le Nord et le Sud des États-Unis ?|La guerre de Sécession|guerre de Sécession,Sécession,guerre civile américaine,guerre civile
Complète la phrase prêtée à Clovis : « Souviens-toi du vase de … »|Soissons
Quelle créature a terrorisé la Lozère au XVIIIe siècle ?|La bête du Gévaudan|bête du Gévaudan,Gévaudan
Quel roi d'Angleterre a eu six épouses ?|Henri VIII|Henry VIII
Quel pays a envoyé des soldats combattre des émeus en 1932 ?|L'Australie|Australie
Quel prisonnier mystérieux de Louis XIV cachait son visage ?|Le Masque de fer|Masque de fer,homme au masque de fer
Quel ministre a fait abolir la peine de mort en France en 1981 ?|Robert Badinter*
Quel capitaine Émile Zola défend-il dans « J'accuse » ?|Alfred Dreyfus*
Quel peuple nomade du désert porte un turban bleu ?|Les Touaregs|Touaregs,Touareg
Quelle ville a été rendue à la Chine par les Britanniques en 1997 ?|Hong Kong|Hongkong
Quelle est la capitale de la Croatie ?|Zagreb
Quelle région d'Italie a pour capitale Florence ?|La Toscane|Toscane
Quel dictateur a dirigé l'Espagne jusqu'en 1975 ?|Francisco Franco*
Quelle star du music-hall, résistante, est entrée au Panthéon en 2021 ?|Joséphine Baker*|Joséphine
Quelle militante pakistanaise a reçu le prix Nobel de la paix à 17 ans ?|Malala Yousafzai*|Malala
Quel président américain a proclamé l'émancipation des esclaves en 1863 ?|Abraham Lincoln*
Quel leader noir américain est joué par Denzel Washington dans un film de Spike Lee ?|Malcolm X
Quelle Première ministre britannique était surnommée « la Dame de fer » ?|Margaret Thatcher*
Quel pirate s'appelait en réalité Edward Teach ?|Barbe Noire|Barbe-Noire,Blackbeard`,
`
Quelle est la capitale de l'Éthiopie ?|Addis-Abeba|Addis Abeba,Addis Ababa
Quelle est la capitale de l'Arménie ?|Erevan|Yerevan,Erivan
Quelle île africaine a perdu en 1896 une guerre de moins d'une heure contre les Britanniques ?|Zanzibar
Quelle est la capitale du Liechtenstein ?|Vaduz
Quel traité de 1992 a créé l'Union européenne ?|Le traité de Maastricht|Maastricht,traité de Maastricht
Quelle ville du Rhin servait de capitale à la RFA avant la réunification ?|Bonn
Quel est le seul pays d'Amérique centrale dont la langue officielle est l'anglais ?|Le Belize|Belize
Comment s'appelait le Burkina Faso jusqu'en 1984 ?|La Haute-Volta|Haute-Volta,Haute Volta
Quel pays s'appelait autrefois Ceylan ?|Le Sri Lanka|Sri Lanka
Comment s'appelait Hô Chi Minh-Ville avant 1976 ?|Saïgon
Quelle île se partagent l'Indonésie, la Malaisie et le Brunei ?|Bornéo|Kalimantan
Quelle mer d'Asie centrale a presque disparu à cause de l'irrigation ?|La mer d'Aral|mer d'Aral,Aral
Quel fleuve traverse le Laos et finit dans un grand delta au Vietnam ?|Le Mékong|Mékong
Quel est le deuxième plus haut sommet du monde ?|Le K2|K2,mont K2,Chogori,Godwin-Austen
Quel est le point culminant de l'Amérique du Sud ?|L'Aconcagua|Aconcagua
Quel ancien esclave a mené la révolution de Saint-Domingue ?|Toussaint Louverture*|Toussaint
Comment appelle-t-on les habitants de Besançon ?|Les Bisontins|Bisontins,Bisontin
Par quelle localité de Londres passe le méridien d'origine ?|Greenwich
Quel peuple de Mésopotamie a inventé l'écriture cunéiforme ?|Les Sumériens|Sumériens,Sumer,Sumérien
Quel roi de Babylone a fait graver un célèbre code de lois ?|Hammurabi|Hammourabi
Quel défilé les 300 soldats de Léonidas ont-ils défendu contre les Perses ?|Les Thermopyles|Thermopyles
Quel président américain a ordonné de larguer la bombe atomique sur Hiroshima ?|Harry Truman*|Harry S. Truman
Quelle reine de Castille a financé le voyage de Christophe Colomb ?|Isabelle la Catholique|Isabelle Ire,Isabelle de Castille,Isabelle
Quelle impératrice de Russie correspondait avec Voltaire ?|Catherine II|Catherine la Grande,la Grande Catherine
Qui a fondé la République de Turquie en 1923 ?|Mustafa Kemal Atatürk*|Mustafa Kemal,Kemal
Quelle grande famille de banquiers dominait Florence à la Renaissance ?|Les Médicis|Médicis,Medici
Quel roi de France est mort d'un coup de lance reçu dans un tournoi ?|Henri II
Quel massacre de protestants a commencé à Paris le 24 août 1572 ?|La Saint-Barthélemy|Saint-Barthélemy,St Barthélemy,massacre de la Saint-Barthélemy
Quelle ville du désert malien est célèbre pour ses milliers de manuscrits anciens ?|Tombouctou|Timbuktu
Quel ministre des Finances Louis XIV a-t-il fait arrêter par d'Artagnan ?|Nicolas Fouquet*
Quel impôt sur le sel les Français payaient-ils sous l'Ancien Régime ?|La gabelle|gabelle
Quelle bataille navale a coûté la vie à l'amiral Nelson en 1805 ?|Trafalgar|bataille de Trafalgar
Quel corsaire né à Saint-Malo en 1773 capturait les navires anglais ?|Robert Surcouf*
Quel « roi des Français » a dû abdiquer en 1848 ?|Louis-Philippe|Louis-Philippe Ier,Louis Philippe d'Orléans
Quelle anarchiste, figure de la Commune, a été déportée en Nouvelle-Calédonie ?|Louise Michel*
Quel chancelier prussien a réalisé l'unité allemande en 1871 ?|Otto von Bismarck*
Quel chef des Chemises rouges s'est battu pour l'unité de l'Italie ?|Giuseppe Garibaldi*
Quel libérateur de l'Amérique du Sud a donné son nom à un pays ?|Simón Bolívar*
Quel Portugais a atteint l'Inde par la mer en 1498 ?|Vasco de Gama*
Quel conquistador a fait exécuter l'empereur inca Atahualpa ?|Francisco Pizarro*|Pizarre
Quel tsar a fondé Saint-Pétersbourg ?|Pierre le Grand|Pierre Ier,Pierre 1er
Quel Norvégien a atteint le pôle Sud le premier, en 1911 ?|Roald Amundsen*
Quel empereur moghol a fait bâtir le Taj Mahal ?|Shah Jahan|Chah Djahan,Shah Jehan
Quel roi des Belges a possédé le Congo à titre personnel ?|Léopold II
Quel célèbre chef sioux a rejoint le spectacle de Buffalo Bill en 1885 ?|Sitting Bull
Quel aviateur a traversé l'Atlantique en solitaire et sans escale en 1927 ?|Charles Lindbergh*
Quelle résistante a organisé l'évasion de son mari Raymond en 1943 ?|Lucie Aubrac*
Quel général a pris le pouvoir au Chili en 1973 ?|Augusto Pinochet*
Quel pays a vécu la révolution des Œillets en 1974 ?|Le Portugal|Portugal
En quelle année l'Union soviétique a-t-elle cessé d'exister ?|1991|en 1991`],
[`
Quel animal porte sa coquille sur son dos et laisse une traînée de bave ?|L'escargot|escargot,limaçon
Quel outil sert à tracer un cercle ?|Le compas|compas
Quel animal australien porte son petit dans une poche et avance en sautant ?|Le kangourou|kangourou,wallaby
Comment appelle-t-on le petit de la jument ?|Le poulain|poulain,pouliche
Quel petit nageur à queue deviendra une grenouille ?|Le têtard|têtard
En quel insecte se transforme une chenille ?|Un papillon|papillon
Quel oiseau coloré répète les mots qu'on lui apprend ?|Le perroquet|perroquet,perruche,ara,cacatoès
Quel lézard est célèbre pour changer de couleur ?|Le caméléon|caméléon
Quel petit animal couvert de piquants se roule en boule ?|Le hérisson|hérisson
Combien de bosses a un chameau ?|2|2 bosses
Quel gros animal gris porte une ou deux cornes sur le museau ?|Le rhinocéros|rhinocéros,rhino
Quel grand singe noir se frappe la poitrine ?|Le gorille|gorille
Quel arbre produit des glands ?|Le chêne|chêne
Quelle partie de la plante puise l'eau dans le sol ?|Les racines|racines,racine
En quelle saison les feuilles des arbres tombent-elles ?|L'automne|automne
Quelle boîte osseuse protège le cerveau ?|Le crâne|crâne,boîte crânienne
Quelle articulation se plie au milieu de la jambe ?|Le genou|genou
Avec quel organe goûte-t-on les aliments ?|La langue|langue,papilles
Quel sens utilise-t-on pour écouter de la musique ?|L'ouïe|ouïe,audition
Quel organe en forme de poche commence à digérer les aliments avalés ?|L'estomac|estomac
Quelle est la température normale du corps humain, en degrés Celsius ?|37|37 degrés,37 °C,37 degrés Celsius,37.2,trente-sept
Comment appelle-t-on un dessin formé par des étoiles dans le ciel ?|Une constellation|constellation
Quel grand animal blanc chasse le phoque sur la banquise ?|L'ours polaire|ours polaire,ours blanc,ours
Combien de degrés mesure un angle droit ?|90|90 degrés,90 degré,quatre-vingt-dix
Combien de grammes y a-t-il dans un kilo ?|1000|1 000,mille,1000 grammes,1000 g
Combien de côtés a un pentagone ?|5|5 côtés
En quoi se transforme l'eau quand elle bout ?|En vapeur|vapeur,vapeur d'eau,la vapeur,gaz
Quel doigt porte l'alliance ?|L'annulaire|annulaire
Quelle couleur obtient-on en mélangeant du bleu et du rouge ?|Violet|violette,le violet,mauve,pourpre
Combien font 9 fois 9 ?|81|quatre-vingt-un,quatre-vingt-une
Quel instrument mesure la température ?|Le thermomètre|thermomètre
Combien de temps met la Terre pour faire le tour du Soleil ?|Un an|1 an,une année,1 année,365 jours,365,365.25,365.25 jours,365 jours et 6 heures,12 mois,douze mois
Quel nombre célèbre commence par 3,14 ?|Pi|nombre pi
De quel instrument à vent joue-t-on en kilt, en Écosse ?|La cornemuse|cornemuse
Quelle maladie couvre les enfants de boutons qui grattent ?|La varicelle|varicelle
Quelle force naturelle fait tourner les éoliennes ?|Le vent|vent
Comment appelle-t-on l'ensemble des os du corps ?|Le squelette|squelette
Comment appelle-t-on la moitié du diamètre d'un cercle ?|Le rayon|rayon
Quel bossu sonne les cloches de Notre-Dame de Paris ?|Quasimodo
En combien de jours Phileas Fogg fait-il le tour du monde ?|80|80 jours,quatre-vingts,quatre-vingt,quatre-vingts jours
Qui a écrit Harry Potter ?|J. K. Rowling*|JK Rowling,Joanne Rowling
Quelle petite fille tombe dans le terrier d'un lapin blanc ?|Alice|Alice au pays des merveilles
Quel instrument à quatre cordes se cale sous le menton ?|Le violon|violon,alto
Qui agite une baguette devant les musiciens ?|Le chef d'orchestre|chef d'orchestre,chef
Quelle jupe légère portent les danseuses classiques ?|Le tutu|tutu
Complète la fable : « Maître Corbeau, sur un arbre perché, tenait en son bec un … »|Fromage
Complète la réplique d'Hamlet : « Être ou ne pas être, telle est la … »|Question
Complète la phrase de Neil Armstrong : « Un petit pas pour l'homme, un bond de géant pour … »|L'humanité|humanité
Quel instrument réunit une grosse caisse, une caisse claire et des cymbales ?|La batterie|batterie,drums
Quelle pierre précieuse est connue pour sa couleur rouge ?|Le rubis|rubis`,
`
Combien de pattes a un crabe, pinces comprises ?|10|10 pattes
Quel verbe désigne le cri de l'éléphant ?|Barrir|barrit,barrissement
Comment qualifie-t-on un animal qui mange de tout ?|Omnivore
Quel insecte transmet le paludisme ?|Le moustique|moustique,moustiques,anophèle
Quelle Britannique a passé sa vie à étudier les chimpanzés ?|Jane Goodall*
Quel rapace nocturne peut tourner la tête de 270 degrés ?|La chouette|chouette,hibou
Combien de poches compte l'estomac d'une vache ?|4|4 poches
Quel lézard géant vit sur quelques îles d'Indonésie ?|Le dragon de Komodo|dragon de Komodo,varan de Komodo,Komodo,varan
Quelle salamandre mexicaine peut faire repousser ses pattes ?|L'axolotl|axolotl
Combien de dents de lait a un enfant ?|20|20 dents
Quel tendon relie le mollet au talon ?|Le tendon d'Achille|tendon d'Achille,Achille
Quel petit bout d'intestin enlève-t-on souvent en urgence ?|L'appendice|appendice
Quel os relie l'épaule au sternum ?|La clavicule|clavicule
Quelle maladie frappait les marins privés de fruits frais ?|Le scorbut|scorbut
Quel trouble de la vue empêche de bien distinguer le rouge du vert ?|Le daltonisme|daltonisme,daltonien
Quelle hormone fait battre le cœur plus vite quand on a peur ?|L'adrénaline|adrénaline
Quelles cellules du sang transportent l'oxygène ?|Les globules rouges|globules rouges,globule rouge,hématies,érythrocytes
Qui a été le deuxième homme à marcher sur la Lune ?|Buzz Aldrin*
Quelle est la planète la plus éloignée du Soleil ?|Neptune
Quel physicien, joué par Eddie Redmayne au cinéma, a écrit Une brève histoire du temps ?|Stephen Hawking*
Quel surnom porte l'australopithèque découverte en Éthiopie en 1974 ?|Lucy
Dans quelle unité exprime-t-on la puissance d'un radiateur électrique ?|Le watt|watt,watts,kilowatt,kilowatts,kW
À combien de kilomètres par seconde environ voyage la lumière ?|300 000|300000,300 000 km/s,300 000 km,300 000 kilomètres,300 000 km par seconde,300 000 kilomètres par seconde,300 mille,trois cent mille,299 792
Comment appelle-t-on un nombre divisible seulement par 1 et par lui-même ?|Un nombre premier|nombre premier,premier
Combien de zéros compte un milliard ?|9|9 zéros
Quel physicien a dirigé le laboratoire de Los Alamos, où est née la bombe atomique ?|Robert Oppenheimer*|J. Robert Oppenheimer
Quel gaz forme une couche qui nous protège des ultraviolets ?|L'ozone|ozone,couche d'ozone
Quel phénomène se produit quand la Lune cache le Soleil ?|Une éclipse|éclipse,éclipse solaire,éclipse de Soleil,éclipse totale
Quelle forme géométrique a un panneau stop ?|Un octogone|octogone,octogonale,octogonal
À quel savant italien attribue-t-on la phrase « Et pourtant, elle tourne ! » ?|Galilée|Galileo,Galileo Galilei
Combien de degrés font ensemble les trois angles d'un triangle ?|180|180 degrés,cent quatre-vingts,cent quatre-vingt
Pendant quelle phase du sommeil rêve-t-on le plus ?|Le sommeil paradoxal|sommeil paradoxal,paradoxal,phase paradoxale,paradoxale,REM
Quel artiste américain dessinait des bonshommes dansants aux contours épais ?|Keith Haring*
Quel peintre est célèbre pour ses danseuses de l'Opéra ?|Edgar Degas*
Dans quel ballet de Noël Clara reçoit-elle un étrange soldat de bois ?|Casse-Noisette|Casse Noisettes
Quel écrivain belge a créé le commissaire Maigret ?|Georges Simenon*
Quelle célèbre comète revient nous voir tous les 76 ans environ ?|La comète de Halley|Halley,comète de Halley
Quel écrivain a imaginé Charlie et la Chocolaterie ?|Roald Dahl*
Qui a écrit Les Trois Mousquetaires ?|Alexandre Dumas*
Qui a écrit Orgueil et Préjugés ?|Jane Austen*
Quel écrivain a imaginé le monstre Cthulhu ?|H. P. Lovecraft*|HP Lovecraft
Qui a écrit le roman Dune ?|Frank Herbert*
Dans Le Guide du voyageur galactique, quel nombre répond à la grande question sur la vie ?|42
Quel petit poème japonais évoque la nature en 17 syllabes ?|Le haïku|haïku
Dans quel livre d'Orwell les cochons prennent-ils le pouvoir ?|La Ferme des animaux|Ferme des animaux,Animal Farm
Quel philosophe a écrit « Je pense, donc je suis » ?|René Descartes*
Complète le vers de Victor Hugo : « Demain, dès l'aube, à l'heure où blanchit la … »|Campagne
Qui a composé Le Lac des cygnes ?|Piotr Ilitch Tchaïkovski*|Tchaikovsky,Tchaikowsky,Tchaikowski
Quel compositeur polonais est célèbre pour ses nocturnes au piano ?|Frédéric Chopin*
Quel conte musical de Prokofiev associe un instrument à chaque personnage ?|Pierre et le Loup`,
`
Quel animal possède le plus gros cerveau ?|Le cachalot|cachalot
De quelle couleur est le sang d'une pieuvre ?|Bleu|bleue
Quel poisson des abysses attire ses proies avec un leurre lumineux ?|La baudroie|baudroie abyssale,baudroie des abysses,lotte,poisson-pêcheur
Quel oiseau a la plus grande envergure du monde ?|L'albatros hurleur|albatros
Quels animaux étudie un entomologiste ?|Les insectes|insectes,insecte
Combien de paires de côtes a normalement un être humain ?|12|12 paires
Quel biologiste a décrit la double hélice de l'ADN avec James Watson ?|Francis Crick*
Quel moine a découvert les lois de l'hérédité grâce à des petits pois ?|Gregor Mendel*
Quel naturaliste suédois a classé les espèces avec des noms latins ?|Carl von Linné*|Linnaeus
Quel chirurgien sud-africain a réussi la première greffe du cœur en 1967 ?|Christiaan Barnard*|Christian Barnard
Quelle suite de nombres commence par 0, 1, 1, 2, 3, 5, 8, 13 ?|La suite de Fibonacci|suite de Fibonacci,Fibonacci
Quel nombre célèbre vaut environ 1,618 ?|Le nombre d'or|nombre d'or,phi,section dorée
Quel crustacé coloré casse des coquilles à coups de poing ultra-rapides ?|La crevette-mante|crevette mante,squille,mantis shrimp,squille multicolore,mante de mer
Complète le vers de Rimbaud : « On n'est pas sérieux, quand on a … »|Dix-sept ans|17 ans,17,dix-sept
Quelle est la plus grosse lune du Système solaire ?|Ganymède
Quel astronome a placé le Soleil au centre du monde dans un livre de 1543 ?|Nicolas Copernic*|Copernicus
Quel médecin anglais a testé le premier vaccin, contre la variole ?|Edward Jenner*
Quelle star d'Hollywood a breveté en 1942 un système de guidage de torpilles ?|Hedy Lamarr*
Quelle comtesse anglaise est considérée comme la première programmeuse ?|Ada Lovelace*|Ada
Quel robot de la NASA s'est posé sur Mars en février 2021 ?|Perseverance|Percy
Quel Grec a écrit les Éléments, le livre fondateur de la géométrie ?|Euclide
Quel animal marin peut rajeunir, au point d'être dit « immortel » ?|La méduse|méduse,Turritopsis
Qui a peint Un dimanche après-midi à l'île de la Grande Jatte ?|Georges Seurat*
Quel graveur néerlandais dessinait des escaliers impossibles ?|M. C. Escher*|MC Escher,Maurits Cornelis Escher
Quel Américain peignait en laissant couler la peinture sur des toiles au sol ?|Jackson Pollock*
Dans quelle ville italienne peut-on voir le David de Michel-Ange ?|Florence|Firenze
Quel artiste a fait d'un urinoir une œuvre d'art nommée Fontaine ?|Marcel Duchamp*
Quelle architecte née à Bagdad a reçu le prix Pritzker en 2004 ?|Zaha Hadid*
Quel peintre français est célèbre pour ses tableaux « outrenoirs » ?|Pierre Soulages*
Quel artiste a emballé le Pont-Neuf en 1985 ?|Christo|Christo et Jeanne-Claude
Quel architecte a conçu la Cité radieuse de Marseille ?|Le Corbusier|Corbusier
Quel architecte a restauré Notre-Dame et Carcassonne au XIXe siècle ?|Eugène Viollet-le-Duc|Viollet-le-Duc
Quelle école d'art allemande Walter Gropius a-t-il fondée en 1919 ?|Le Bauhaus|Bauhaus
Quel architecte américain a construit la Maison sur la cascade ?|Frank Lloyd Wright*
Quel photographe a pris Le Baiser de l'hôtel de ville ?|Robert Doisneau*
Qui a écrit Le Nom de la rose ?|Umberto Eco*
Quel marsupial a des empreintes digitales presque identiques aux nôtres ?|Le koala|koala
Qui a écrit Gatsby le Magnifique ?|F. Scott Fitzgerald*|Francis Scott Fitzgerald
Quel écrivain américain a écrit Le Vieil Homme et la Mer ?|Ernest Hemingway*
Quelle romancière a publié Bonjour tristesse à 18 ans ?|Françoise Sagan*
Quelle romancière a écrit Mrs Dalloway ?|Virginia Woolf*
Quel poète italien traverse l'enfer dans La Divine Comédie ?|Dante|Dante Alighieri
Dans quel roman d'Aldous Huxley fabrique-t-on les bébés en flacons ?|Le Meilleur des mondes|Meilleur des mondes,Brave New World
Qui a écrit le roman à l'origine de Blade Runner ?|Philip K. Dick*|Philip Dick
Quel Français a écrit le roman La Planète des singes ?|Pierre Boulle*
Quel métal fond dans la main, dès 30 °C environ ?|Le gallium|gallium
Qui a composé La Traviata ?|Giuseppe Verdi*
Quel compositeur accompagne l'attaque d'hélicoptères d'Apocalypse Now ?|Richard Wagner*
Qui a composé Le Carnaval des animaux ?|Camille Saint-Saëns|Saint-Saëns
Quel compositeur a écrit le Clair de lune de la Suite bergamasque ?|Claude Debussy*`]
].forEach((t, i) => t.forEach((l, j) => Q[i][j].push(...lire(l))));
})();
