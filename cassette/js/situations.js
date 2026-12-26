// Les situations du jeu, et la façon de les tirer au sort.
// Une ligne : les ambiances (elles aident les bots et la télé du lobby à trouver un meme à peu près juste), puis la phrase.
// {joueur} et {autre} deviennent deux personnes différentes autour de la table.
window.K7 = window.K7 || {};
(() => {
  const K7 = window.K7;

  const TEXTES = `
peur gene fuite | Ta réaction quand {joueur} s’approche de toi dans le plus simple appareil.

# Entre potes
peur fuite non | Quand {joueur} dit « fais-moi confiance ».
gene non fuite | Quand on doit se mettre par deux et que {joueur} te fixe déjà.
malaise non colere | Quand {joueur} enlève ses chaussures dans la voiture.
peur gene choc | Quand tu te réveilles et que {joueur} te regarde dormir.
joie malaise choc | Quand {joueur} propose une raclette en plein mois d’août.
peur non joie | Quand {joueur} lance « j’ai une idée » après minuit.
colere gene triste | Quand {joueur} répond à ton pavé par « ok ».
gene non choc | Quand {joueur} arrive avec exactement la même tenue que toi.
colere bravo gene | Quand {joueur} précise que c’était pour rire… une heure après.
gene bravo choc | Quand {joueur} retourne son téléphone beaucoup trop vite.
malaise peur bravo | Quand {joueur} cuisine et que l’alarme incendie donne son avis.
colere non gene | Quand {joueur} commence une phrase par « le prends pas mal, mais ».
fuite non peur | Quand {joueur} te demande un petit service « de rien du tout ».
bug malaise gene | {joueur}, le matin, avant le café.
classe joie bravo | {joueur} après deux verres de Champomy.
malaise peur bug | {joueur} au bout de dix minutes sans téléphone.
gene malaise choc | La photo que {joueur} ne veut surtout pas voir ressortir.
bug malaise choc | Dieu, le jour où il a créé {joueur}.
fuite gene non | Quand {joueur} monte sur la table et réclame le silence.
gene malaise non | Quand {joueur} chante sous la douche et que tu entends tout.
colere triste non | Quand {joueur} finit la pizza « parce que personne n’en voulait ».
choc joie bravo | Quand {joueur} paie sa tournée pour la première fois depuis 2016.
peur fuite malaise | Quand {joueur} prend le volant et demande où est le frein.
gene fuite malaise | Quand {joueur} raconte ta pire honte à des inconnus, avec les gestes.
amour malaise gene | Quand {joueur} te tient la main une seconde de trop.
peur malaise non | Quand {joueur} te dit « ouvre la bouche et ferme les yeux ».
colere non bug | Quand {joueur} t’explique ton propre métier.
classe non colere | Quand {joueur} gagne et en parle pendant trois semaines.
bravo joie classe | Quand {joueur} perd et jure que le jeu est truqué.
choc peur bug | Quand tu découvres que {joueur} garde un dossier de captures d’écran sur toi.
fuite peur gene | Quand {joueur} propose de te couper les cheveux « pour économiser ».
malaise bug non | Quand {joueur} te montre « une vidéo trop drôle » et qu’elle dure vingt minutes.
gene malaise bug | Quand {joueur} rit à ta blague avec dix minutes de retard.
choc bravo joie | Quand {joueur} sort une danse que personne n’avait demandée.
colere non fuite | Quand {joueur} t’appelle au lieu de t’envoyer un message.
non colere gene | Quand {joueur} te réveille pour te demander si tu dors.
triste colere gene | Quand {joueur} part en vacances sans toi et t’envoie une photo toutes les dix minutes.
peur choc malaise | Quand {joueur} dit « goûte ça » sans dire ce que c’est.
gene amour malaise | Quand {joueur} t’appelle « mon cœur » devant tout le monde.
bravo classe joie | Quand {joueur} arrive en retard avec une excuse digne d’un film.
malaise gene non | Quand {joueur} se coupe les ongles de pied dans le salon.
colere non triste | Quand {joueur} n’a plus de batterie et regarde ton chargeur.
colere gene bravo | Quand {joueur} répète ta blague plus fort et que tout le monde rit.
choc peur gene | Quand {joueur} se trompe de groupe et envoie un vocal sur toi.
malaise gene fuite | Quand {joueur} sort la guitare.
non malaise bug | Quand {joueur} te réexplique les règles pour la septième fois.
peur choc non | Quand {joueur} se présente à l’élection présidentielle.
choc joie classe | Quand {joueur} passe au journal de 20 h.
colere non malaise | Quand {joueur} met de l’ananas sur la pizza de tout le monde sans demander.
bug gene amour | Quand {joueur} te fait un vrai compliment et que tu cherches le piège.
gene malaise bravo | Quand {joueur} te fait écouter son projet musical.
bug peur choc | Quand {joueur} t’offre un cadeau et que la boîte bouge.
colere gene non | Quand {joueur} lit tes messages par-dessus ton épaule et commente.
gene bug choc | Quand {joueur} et {autre} portent le même pull et font comme si de rien n’était.
colere malaise fuite | Quand {joueur} et {autre} se disputent et te demandent de trancher.
choc gene bravo | Quand tu surprends {joueur} et {autre} en train de répéter une chorégraphie.
peur non fuite | Quand {joueur} et {autre} chuchotent en te regardant.
peur choc joie | Quand {joueur} et {autre} t’annoncent l’ouverture de leur restaurant.
amour joie malaise | {joueur} et {autre}, meilleure histoire d’amour de l’année.
peur fuite malaise | Quand {joueur} cherche des bras pour déménager. Au sixième. Sans ascenseur.
colere choc malaise | Quand {joueur} rend ta voiture avec « un tout petit bruit ».
non fuite peur | Quand {joueur} veut monter une entreprise avec toi.
gene choc malaise | Quand {joueur} crie ton nom complet au supermarché.
malaise gene choc | Quand {joueur} se met à pleurer devant une pub.
bug non malaise | Quand {joueur} te raconte une histoire qui n’a pas de fin.
classe bravo choc | Quand {joueur} négocie le prix d’une baguette.
peur malaise non | Quand {joueur} joue ton rôle dans le film de ta vie.
colere peur choc | Quand {joueur} devient ton chef.
gene peur malaise | Quand {joueur} écrit ton discours de mariage.
peur fuite choc | Quand ton avion décolle et que c’est {joueur} aux commandes.
peur choc non | Quand tu t’allonges pour l’opération et que c’est {joueur} avec le scalpel.
bug peur joie | Quand le prof remplaçant, c’est {joueur}.
peur fuite non | Quand ton saut à l’élastique a été préparé par {joueur}.
malaise peur choc | Quand ton tatoueur est absent et que {joueur} propose de s’en charger.
choc triste colere | Quand tu découvres que ton ex sort avec {joueur}.
peur malaise bug | Quand il faut sauver le monde et que l’équipe, c’est toi et {joueur}.
colere malaise non | Quand {joueur} squatte ton canapé « juste une nuit » depuis trois semaines.

# La famille
peur fuite triste | Quand ta mère dit « on en reparle à la maison ».
malaise amour peur | Quand ta grand-mère te ressert une quatrième fois sans demander.
gene fuite malaise | Quand ton oncle commence une phrase par « on peut plus rien dire ».
gene bug non | Quand ta tante demande « et les amours ? » devant quatorze personnes.
peur choc fuite | Quand ta mère t’appelle par ton prénom complet.
gene malaise choc | Quand ta mère commente ta photo de 2013.
joie classe bravo | Quand ta grand-mère te glisse un billet et chuchote « dis rien à ta mère ».
bug malaise peur | Quand ton père répare l’ordi « tout seul ».
colere malaise triste | Quand tes parents discutent sur le pas de la porte depuis quarante minutes et que t’as déjà ton manteau.
bug malaise amour | Quand ta grand-mère t’envoie huit minutes de vocal depuis sa poche.
choc joie bravo | Quand mamie met une raclée à tout le monde à Mario Kart.
peur gene fuite | Quand ta mère dit « tiens, j’ai rangé ta chambre ».
colere non triste | Quand ton petit cousin veut « juste regarder » ton téléphone.
gene malaise triste | Quand on te met encore à la table des enfants à Noël.
bug malaise gene | Quand tu ouvres ton cadeau de Noël et que c’est celui que tu avais offert l’an dernier.
bravo gene classe | Toi, en train d’adorer le pull tricoté par mamie.
colere choc triste | Quand quelqu’un a rangé le paquet de céréales vide dans le placard.
gene malaise choc | Quand ton père ouvre au livreur en slip.
classe joie bravo | Quand tu rallumes la box et que ta famille te prend pour un génie.
gene bug fuite | Quand on te demande au repas « et sinon, ton métier, c’est quoi exactement ? »
peur malaise gene | Quand ton père sort l’album photo devant tes amis.
choc bug gene | Quand tes parents découvrent les emojis.
triste non fuite | Quand ta mère dit « tu viens faire les courses avec moi ? Ça prendra deux minutes ».
choc malaise bravo | Quand mamie sort du coffre en tenue de ninja.

# Le boulot, l’école
fuite triste colere | Quand ton chef dit « t’as cinq minutes ? » un vendredi à 17 h 58.
malaise triste fuite | Quand quelqu’un dit « ça va être rapide » et ouvre un PowerPoint de 84 pages.
choc fuite gene | Quand ta caméra s’allume toute seule en visio.
choc fuite peur | Quand tu réalises que ton micro était allumé depuis le début.
peur bug triste | Quand le prof dit « sortez une feuille ».
gene bug fuite | Quand on te demande ton avis en réunion et que tu dormais les yeux ouverts.
joie classe bravo | Quand ton chef part en vacances pour deux semaines.
triste malaise colere | Ton état le lundi à 8 h 01.
joie classe fuite | Ton état le vendredi à 17 h 59.
peur choc fuite | Quand tu cliques sur « répondre à tous » au lieu de « répondre ».
gene malaise fuite | Quand tu croises ton ancien prof au rayon papier toilette.
colere non malaise | Quand un collègue réchauffe du poisson au micro-ondes.
classe gene bravo | Quand on te félicite pour un travail que {joueur} a fait.
peur bug triste | Quand tout le monde parle de la question 8 et que tu n’as jamais vu de question 8.
fuite peur choc | Quand l’imprimante du boulot sort ton CV devant tout le monde.
gene bug malaise | Quand on te demande tes trois qualités en entretien et que tu sèches à la première.
peur bug classe | Quand tu as écrit « maîtrise parfaite d’Excel » sur ton CV et qu’on te tend un ordi.
colere triste non | Quand la réunion aurait pu être un mail.
triste colere choc | Quand le réveil sonne et que tu venais juste de fermer les yeux.
joie classe bravo | Quand tu apprends que le prof est absent au fond de ton lit.
gene malaise fuite | Quand tu dis « bisous » à ton chef en raccrochant.
gene fuite choc | Quand tu appelles ton prof « maman » devant toute la classe.
bug malaise non | Quand un collègue dit « on se fait un brainstorming ? »
malaise non fuite | Quand on t’annonce un week-end de cohésion avec {joueur}.
colere bug choc | Quand ton ordi redémarre pour une mise à jour en plein milieu de ton travail.
gene bravo malaise | Quand tu réponds « bien reçu » sans avoir rien compris.
fuite classe peur | Quand le chef arrive et que tu fais semblant de travailler.
triste malaise gene | Quand ton pot de départ réunit trois personnes et une quiche.

# L’amour
fuite classe gene | Quand tu reconnais ton ex dans la file d’attente.
gene choc malaise | Quand ton rendez-vous arrive et que ses photos dataient de 2009.
choc peur fuite | Quand on te dit « je t’aime » au bout de douze minutes.
amour joie classe | Quand ton crush te répond avec un cœur.
triste bug gene | Quand ton crush te dit « je te considère comme ma famille ».
peur gene fuite | Quand tu likes par accident une photo de ton ex de 2017.
gene bug malaise | Quand tu dis « je t’aime » et qu’on te répond « merci ».
gene bug triste | Quand tu réponds à un coucou qui était pour la personne derrière toi.
malaise colere gene | Quand ton rendez-vous prend trois desserts et « oublie » sa carte bleue.
classe amour joie | Comment tu crois être quand ton crush passe.
bug gene malaise | Comment tu es vraiment quand ton crush passe.
peur malaise fuite | Quand les parents de ton crush te disent « on a beaucoup entendu parler de toi ».
colere triste classe | Quand ton ex se remet en couple le lendemain.
amour malaise bug | Ta vie amoureuse, résumée en un meme.
gene bug fuite | Quand un silence de quarante secondes s’installe au premier rendez-vous.
malaise gene peur | Quand on te demande en mariage dans la file d’un fast-food.
gene malaise non | Quand {joueur} tient la chandelle et pioche dans tes frites.
gene choc malaise | Quand tu te trompes de prénom. Le jour du mariage.
amour classe malaise | Toi, après avoir vidé la moitié du flacon de parfum.
triste malaise amour | La Saint-Valentin, toi et ta pizza surgelée.
peur choc gene | Quand ton crush dit « j’ai vu ton message » et que tu ne sais plus lequel.
amour gene classe | Fais ta demande en mariage à {joueur}.

# Le téléphone, Internet
peur fuite gene | Quand tu envoies la capture d’écran de la conversation… dans la conversation.
bug gene fuite | Quand tu te rends compte que tu parles à la mauvaise personne depuis dix minutes.
peur triste bug | Quand il te reste 1 % de batterie et aucune prise en vue.
choc gene joie | Quand une vidéo de toi fait un million de vues. Et que c’est la pire.
peur gene choc | Quand tu montres une photo et que la personne se met à faire défiler les autres.
colere bug non | Quand le Wi-Fi coupe à 99 % du téléchargement.
bug colere malaise | Quand le site te demande de cocher les feux rouges et que tu échoues trois fois.
peur choc fuite | Quand ton historique Internet s’affiche sur la télé du salon.
colere non triste | Quand on te laisse en « vu » mais que la personne poste des stories.
triste gene malaise | Quand tu postes une photo et que seule ta mère l’aime.
bug malaise gene | Quand il est 4 h et que tu regardes « comment tondre un lama ».
gene triste malaise | Quand tu envoies un vocal de trois minutes et qu’on te répond « haha ».
colere bug non | Quand ton mot de passe doit contenir une majuscule, un chiffre et le sang d’une licorne.
gene choc malaise | Quand ton téléphone te ressort « un souvenir » que tu as mis dix ans à oublier.
peur malaise bug | Quand la personne « est en train d’écrire »… depuis un quart d’heure.
peur choc triste | Quand ton téléphone tombe côté écran et qu’il faut le retourner.
gene fuite peur | Quand tu appelles quelqu’un par erreur et que ça décroche tout de suite.
peur choc gene | Quand tu lis « faut qu’on parle ».
choc fuite gene | Quand ta story pour les amis proches part à tout le monde.
colere bug triste | Quand le correcteur change ton message d’amour en recette de poireaux.
non colere malaise | Quand on t’ajoute à un groupe de 64 personnes.
fuite classe non | Quand tu quittes le groupe sans dire au revoir.
classe joie bravo | Quand tu gagnes une dispute sur Internet contre un inconnu.
joie classe bug | Quand tu trouves le Wi-Fi gratuit.

# Les jeux
colere triste choc | Quand tu meurs juste avant la sauvegarde.
joie classe bravo | Quand tu gagnes à un jeu dont tu viens d’inventer les règles.
colere choc non | Quand un enfant de huit ans te met 10 à 0 et t’insulte en anglais.
colere choc bug | Quand ta manette n’a plus de piles en plein combat final.
bravo colere non | Quand {joueur} meurt en premier et donne des conseils à tout le monde.
bug malaise joie | « Allez, une dernière partie. » Il est 4 h du matin.
colere choc non | Quand {joueur} te pousse dans le vide « sans faire exprès ».
peur fuite choc | Quand la musique du boss démarre et qu’il te reste deux points de vie.
triste choc colere | Quand un creeper entre dans la maison que tu construis depuis trois jours.
bug malaise non | Quand le tutoriel dure plus longtemps que le jeu.
colere bravo choc | Quand {joueur} te lance une carapace bleue à dix mètres de l’arrivée.
triste colere malaise | Quand une partie de Monopoly détruit une amitié de quinze ans.
bravo classe joie | Quand tu bats {joueur} et que tu restes digne pendant deux secondes.
colere bug peur | Quand tu perds et que ce n’est évidemment pas ta faute.

# À table
gene bug fuite | Quand le serveur te dit « bon appétit » et que tu réponds « vous aussi ».
classe gene triste | Quand tu dis « je mange juste une chips » et que le paquet est vide.
colere triste non | Quand on te pique une frite après avoir dit « non merci, j’ai pas faim ».
malaise choc peur | Quand tu trouves un cheveu dans ton assiette et que le cuisinier est chauve.
peur malaise colere | Quand tu dis « pas trop épicé » et que le serveur sourit.
joie amour classe | Quand tu vois ton plat arriver au restaurant.
triste colere choc | Quand ton plat arrive… à la table d’à côté.
triste choc colere | Quand ta glace tombe au premier coup de langue.
colere choc non | Quand quelqu’un coupe ses spaghettis devant une famille italienne.
malaise choc peur | Quand tu comprends que le lait était périmé. Après le bol.
fuite classe joie | Quand il reste une seule part de gâteau et que tout le monde se regarde.
triste malaise colere | Quand tu commences un régime le jour où la voisine fait des crêpes.
non colere malaise | Quand on te sert une raclette sans fromage, « c’est plus léger ».
choc malaise non | Quand {joueur} trempe son camembert dans le café.
triste colere bug | Quand tu ouvres la boîte de biscuits de mamie et que c’est du matériel de couture.
malaise fuite triste | Toi, après la tartiflette, quand quelqu’un propose une rando.
bug amour malaise | Toi, à 3 h du matin, devant le frigo ouvert.
choc colere malaise | Quand l’addition arrive et que {joueur} propose de diviser en parts égales.
peur choc fuite | La dernière part de pizza, quand tu la regardes.
choc non colere | Quand on te sert ta viande « bien cuite » et qu’elle a la texture d’une chaussure.
joie amour bravo | Quand quelqu’un annonce « j’ai fait trop de crêpes ».
colere malaise non | Quand on mâche la bouche ouverte à côté de toi.
malaise peur bravo | Quand tu goûtes et qu’on te demande « alors ? » avec des yeux pleins d’espoir.

# En route
peur malaise triste | Quand l’avion fait un bruit bizarre et que l’hôtesse s’attache.
colere bug malaise | Quand le GPS dit « faites demi-tour » pour la sixième fois.
gene fuite choc | Quand tu montes dans la mauvaise voiture et que tu mets ta ceinture.
colere triste non | Quand ton train a deux heures de retard à cause d’un train en retard.
gene malaise fuite | Quand tu rates ton créneau cinq fois devant une terrasse pleine.
colere non bug | Quand la voiture de devant démarre pile quand le feu repasse au rouge.
gene triste colere | Quand tu cours après le bus et que le chauffeur te regarde en partant.
malaise peur gene | Quand quelqu’un s’assoit à côté de toi dans un bus complètement vide.
peur non fuite | Quand ton chauffeur lâche le volant pour te montrer une photo de son chat.
triste colere malaise | Quand le tapis des bagages s’arrête et que ta valise n’est jamais sortie.
malaise colere non | Quand un bébé, un chien et un accordéoniste montent dans ton wagon.
malaise gene non | Quand ton voisin d’avion s’endort sur ton épaule. Et bave.
classe bug non | Quand un voyant rouge s’allume et que tu montes le son de la musique.
choc colere triste | Quand tu retrouves ta voiture avec un mot sur le pare-brise.
peur bug fuite | Quand tu demandes ton chemin et que tu n’écoutes rien de la réponse.
joie fuite classe | Quand le contrôleur descend juste avant d’arriver à toi.

# Le corps, le sport
bug gene colere | Quand le dentiste te pose une question avec les deux mains dans ta bouche.
triste malaise fuite | Toi, après trois marches d’escalier.
classe bravo joie | Toi, après UNE séance de sport.
gene malaise fuite | Quand ton ventre gargouille dans une salle silencieuse.
gene choc fuite | Quand ton pantalon craque au moment où tu te baisses.
colere malaise triste | Quand ton petit orteil rencontre le coin du lit.
malaise peur colere | Quand tu as une envie pressante et que {joueur} est aux toilettes depuis une heure.
triste gene bravo | Quand le coiffeur te montre l’arrière et que tu dis « c’est parfait ».
triste choc colere | Quand tu te vois dans le miroir après la coupe à 8 €.
choc peur triste | Quand il n’y a plus de papier. Et que tu t’en rends compte après.
gene malaise fuite | Quand tu éternues et qu’il se passe autre chose en même temps.
gene classe fuite | Quand tu charges trop lourd à la salle et que tout le monde regarde.
peur triste malaise | Quand tu cherches ton mal de tête sur Internet et qu’il te reste trois jours à vivre.
malaise colere peur | Quand {joueur} tousse sans mettre la main.
malaise bug triste | Ton énergie quand on te propose un marathon.
choc bravo joie | Quand tu touches tes pieds pour la première fois depuis 2011.
malaise gene peur | Quand le masseur dit « ah oui, quand même ».
gene fuite malaise | Quand ton maillot de bain ne survit pas au plongeon.
bug malaise gene | Quand tu fais semblant de tenir la planche au yoga.

# L’argent, les courses, la paperasse
joie classe choc | Quand tu retrouves un billet de 20 € dans un vieux jean.
triste choc fuite | Quand tu regardes ton compte en banque le 3 du mois.
colere bug non | Quand il te manque un papier pour avoir le papier qui te manque.
gene fuite triste | Quand ta carte est refusée pour une baguette.
colere choc triste | Quand la file d’à côté avance depuis que tu l’as quittée.
peur gene bug | Quand le portique sonne alors que tu n’as rien volé.
bug malaise colere | Quand le meuble est monté et qu’il reste sept vis.
gene bug fuite | Quand tu sors d’un magasin sans rien acheter et que tu cherches une démarche normale.
joie classe bug | Quand tu gagnes au loto. 2 €.
triste colere malaise | Quand ton colis est « livré » et introuvable.
non malaise gene | Quand on te propose la carte de fidélité pour la troisième fois.
choc peur triste | Quand tu additionnes toutes tes livraisons de l’année.
triste malaise bravo | Fais tes adieux à ton compte en banque.
malaise bug gene | La tête du caissier quand tu poses 14 paquets de pâtes et une perruque.
peur choc colere | Ton banquier, quand il ouvre ton dossier.
colere malaise non | Quand on te passe la musique d’attente depuis quarante-cinq minutes.
joie bravo classe | Quand c’était marqué 30 € et que ça passe à 3 € en caisse.
peur malaise fuite | Quand tu reçois une lettre des impôts et que tu la ranges sans l’ouvrir.

# La nuit, la peur
colere malaise triste | Quand tu marches sur un Lego à 3 h du matin et que tout le monde dort.
peur fuite gene | Quand on sonne à la porte et que tu n’attends personne.
peur choc fuite | Quand tu entends un bruit dans la cuisine alors qu’il n’y a que toi.
peur bug choc | Quand ton chat fixe un coin vide du salon depuis dix minutes.
peur fuite malaise | Quand l’araignée que tu surveillais n’est plus là.
peur choc malaise | Quand tu te vois dans le miroir à 4 h du matin.
fuite peur bug | Toi, entre l’interrupteur du couloir et ton lit.
peur malaise non | Quand un clown t’attend en bas de chez toi.
choc peur bug | Quand le mannequin du magasin te fait un clin d’œil.
bug choc peur | Quand tu te réveilles de la sieste et que tu ne sais plus en quelle année on est.
peur non fuite | Quand {joueur} propose une séance de spiritisme « pour rigoler ».
gene malaise bug | Quand tu te rappelles à 2 h du matin un truc gênant du CM2.
triste bug malaise | Ton cerveau, la veille d’un jour important, à 3 h du matin.
choc peur bug | Quand le fantôme du salon te demande le code du Wi-Fi.
peur bug malaise | Quand ton enceinte rit toute seule en pleine nuit.
peur choc fuite | Quand ta main dépasse du lit et que quelque chose la touche.

# Les animaux
classe amour joie | Quand le chien de tes potes te préfère à eux.
colere choc triste | Quand un pigeon te vise. Et te touche.
triste amour colere | Quand ton chat préfère le carton au cadeau à 60 €.
gene malaise bug | Quand ton chien te fixe pendant que tu es aux toilettes.
peur fuite choc | Quand l’oie du parc décide que c’est ton jour.
amour joie malaise | Quand tu parles à un bébé chien.
choc peur gene | Quand le perroquet répète ta conversation d’hier devant ta mère.
malaise choc non | Quand ton chat t’apporte une souris en cadeau. Vivante.
colere malaise fuite | Quand un moustique te chante dans l’oreille à 3 h.
bug malaise choc | Quand un cheval te regarde comme s’il savait.
bug joie peur | Ton chat, à 4 h du matin, sans aucune raison.
peur choc fuite | Quand une mouette repère ton sandwich.
malaise peur choc | Ce que ton chien voit quand tu rentres à 5 h du matin.
bug choc joie | Quand tu dis bonjour à un chat et qu’il répond « bonjour ».
colere choc bravo | Quand un écureuil te jette une noisette. Et recommence.

# N’importe quoi
choc bug peur | Quand les extraterrestres débarquent et demandent à parler à {joueur}.
triste choc bug | Quand tu voyages dans le temps et que tu tombes sur un lundi.
bug choc peur | Quand ton toi du futur arrive et te dit juste « pas ce soir ».
choc bug amour | Quand ton grille-pain t’avoue ses sentiments.
peur fuite choc | Quand les dinosaures reviennent et que {joueur} a laissé le portail ouvert.
classe joie bravo | Quand tu deviens chef de l’État et que ta première loi, c’est la sieste.
bug malaise choc | Quand tu te réveilles dans le corps de {joueur}.
peur malaise gene | Quand le Père Noël te dit « assieds-toi, faut qu’on parle ».
peur malaise colere | Quand un génie t’offre trois vœux et que {joueur} parle en premier.
choc triste bug | Quand tu apprends que ta vie est une émission et que l’audience baisse.
joie fuite classe | Quand les zombies arrivent et que {joueur} court moins vite que toi.
colere triste non | Quand la fin du monde est reportée et qu’il faut aller bosser lundi.
peur choc non | Quand tu décroches et que c’est toi, dans dix ans, en larmes.
peur malaise bug | Quand ton reflet cligne des yeux avant toi.
choc classe bug | Quand une licorne se gare en double file.
bug choc triste | Quand ton ombre s’en va sans toi.
choc malaise amour | Quand un dragon te demande ton 06.
colere gene malaise | Quand tu arrives au paradis et que c’est {joueur} à l’accueil.
colere non bug | Quand la caméra cachée dure depuis six mois.
bug peur choc | Quand le TARDIS se gare sur ta place de parking.
gene choc joie | Quand tu gagnes un voyage dans l’espace. Avec {joueur}.
choc bug gene | Quand ta statue est inaugurée et qu’elle ne te ressemble pas du tout.
choc malaise bug | Quand tu commandes un canapé et que tu en reçois un pour poupée.
peur bug malaise | Quand la voyante regarde ta main et range ses affaires.
classe bug joie | Quand tu te rends compte que tu sais voler.
choc bug colere | Quand on t’accuse d’avoir volé la tour Eiffel.
malaise bug peur | Quand le bébé te dit « bonsoir » avec une voix très grave.
triste gene bug | Quand tu passes à la télé et que ton nom à l’écran, c’est « témoin ».
choc peur non | Quand tu gagnes un crocodile à la tombola.
gene choc classe | Quand on te remet un prix et que tu n’as aucune idée pourquoi.

# La fête, les vacances
gene bug joie | Quand tout le monde te chante « joyeux anniversaire » en te fixant.
triste colere non | Quand la photo de groupe est parfaite pour tout le monde sauf toi.
gene triste bravo | Quand tu prépares ta vanne pendant dix minutes et que personne ne rit.
gene fuite bug | Quand tu fais semblant de connaître la chanson et que la musique s’arrête.
gene malaise fuite | Quand on te laisse en tête à tête avec quelqu’un que tu ne connais pas.
joie classe bravo | Quand ta chanson passe et que la piste est vide.
fuite malaise gene | Quand tu pars discrètement et que quelqu’un crie « TU T’EN VAS DÉJÀ ? »
malaise bug triste | Ton état le 1er janvier à midi.
choc gene malaise | Quand quelqu’un lance la chenille pendant la minute de silence.
triste colere malaise | Quand il pleut pendant TOUTES tes vacances.
malaise choc non | Quand « l’hôtel les pieds dans l’eau » est en fait inondé.
gene choc fuite | Quand tu débarques en costume de banane et que ce n’était pas une soirée déguisée.
colere malaise bug | Quand le voisin fait une fête sans t’inviter. Et te demande des chaises.
triste malaise gene | Quand tu organises une soirée et qu’il n’y a que {joueur}.
colere choc malaise | Quand une famille de douze personnes s’installe à 20 cm de ta serviette.
colere malaise non | Quand le camping est « très calme » et qu’une fanfare démarre à 6 h.
colere triste choc | Quand tu te caches pendant une heure et que personne ne te cherche.
bravo joie classe | Quand le DJ passe enfin un truc que tu connais.
malaise fuite gene | Quand on te tend le micro au karaoké.
choc malaise bravo | Quand ton Père Noël secret t’offre un déodorant.
malaise joie bug | Quand tu dis « je bois juste un verre d’eau et je rentre » et qu’il est 5 h.

# Le cinéma, la télé
triste gene fuite | Quand la lumière se rallume au cinéma et que tu es en train de pleurer.
colere non gene | Quand quelqu’un sort son téléphone pendant la meilleure scène du film.
colere triste malaise | Quand on te spoile la fin et qu’on ajoute « mais c’est pas grave, tu verras ».
gene malaise fuite | Quand une scène gênante démarre et que tes parents sont sur le canapé.
triste choc colere | Quand ton personnage préféré meurt au premier épisode.
colere non malaise | Quand {joueur} parle pendant tout le film puis demande « j’ai pas compris, c’est qui, lui ? »
colere choc triste | Quand ta série s’arrête sur le plus gros suspense de l’histoire.
colere choc malaise | Quand ton voisin de cinéma sort un appareil à raclette.
bug triste malaise | Quand tu mets quarante minutes à choisir un film et que tu dors au générique.
non colere choc | Quand quelqu’un dit « j’ai jamais vu Star Wars, ça a l’air nul ».
classe joie bravo | Quand tu lances une réplique de film et que quelqu’un l’a.
peur fuite non | Quand le héros dit « on se sépare, on ira plus vite ».
colere bug non | Quand le film est « inspiré d’une histoire vraie » et qu’il y a un requin fantôme.
bravo gene non | Le jury, juste après ta chanson.

# La vie, quoi
gene classe bug | Quand tu pousses une porte où c’est écrit « tirez », devant tout le monde.
fuite choc classe | Quand le livreur est à deux minutes et que tu es encore en caleçon.
gene bug fuite | Quand tu dis au revoir à quelqu’un et que vous partez dans la même direction.
gene malaise bug | Quand quelqu’un te dit « tu te souviens de moi, hein ? » et que non.
bug malaise gene | Quand on te répète trois fois la phrase et que tu réponds « ouais » au hasard.
gene joie fuite | Quand le fou rire arrive au pire moment possible.
bug gene malaise | Quand l’ascenseur s’ouvre et que quinze personnes te regardent.
gene malaise bug | Quand tu tends la main et que l’autre te fait la bise.
bug gene choc | Quand tu cherches tes lunettes. Sur ton nez.
colere gene triste | Quand ton parapluie se retourne devant l’arrêt de bus.
classe joie fuite | Quand on te dit « fais comme chez toi ».
bug malaise triste | Ton cerveau quand on te demande « tu penses à quoi ? »
classe bravo joie | Quand tu ranges UNE chaussette et que tu mérites une pause.
fuite non malaise | Quand c’est ton tour de faire la vaisselle.
colere choc bug | Quand quelqu’un a vidé ton shampoing à 14 €.
gene malaise bug | Quand le voisin te parle dans l’ascenseur. Pendant quatorze étages.
joie classe fuite | Quand un plan tombe à l’eau et que tu rêvais de rester chez toi.
choc gene malaise | Ta tête sur ta carte d’identité.
bug triste malaise | Ta semaine, en un meme.
classe joie malaise | Toi, quand tu crois que personne ne regarde.
non colere classe | Quand on te dit « souris, ça ira mieux ».
colere non malaise | Quand quelqu’un marche lentement devant toi. Sur toute la largeur.
choc joie bravo | Quand tu rattrapes ton téléphone juste avant qu’il touche le sol.
peur gene choc | Quand tu rattrapes le téléphone de {joueur}. Avec le pied.
classe bravo joie | Quand tu ouvres le bocal que personne n’arrivait à ouvrir.
colere bug triste | Quand tu mets une housse de couette et que tu finis dedans.
triste gene malaise | Quand tu racontes ton rêve et que tout le monde est parti.
joie amour classe | Quand tu enlèves enfin tes chaussures.
bug choc gene | Quand tu réalises que tu portes ton t-shirt à l’envers depuis ce matin.
colere triste malaise | Quand tu te laves les mains et que tes manches descendent.
gene bug malaise | Quand tu dis bonjour trois fois à la même personne.
non colere bug | Quand quelqu’un dit « t’as l’air fatigué » alors que tu as dormi dix heures.
peur choc fuite | Quand tu entends « c’est toi qui as fait ça ? »

# En un seul meme
joie amour malaise | Décris {joueur} en un seul meme.
bug malaise triste | Décris-toi un lundi matin.
amour triste malaise | Raconte ta dernière histoire d’amour en un seul meme.
malaise bug gene | Montre la tête que tu fais quand tu mens.
classe joie bug | Montre ta danse de la victoire.
peur choc fuite | Montre la tête que tu fais en haut du grand huit.
colere non malaise | Montre à {joueur} ce que tu penses de sa dernière idée.
classe amour malaise | Ta photo de profil sur un site de rencontre.
choc peur bug | La dernière photo prise avant la catastrophe.
classe bravo malaise | L’affiche du film de ta vie.
gene malaise choc | La photo que la police va garder de toi.
malaise classe bug | La pochette de ton premier album de rap.
joie bug classe | La mascotte de ta future entreprise.
choc gene malaise | Ton ange gardien, en train de faire son rapport.
malaise triste colere | Ton foie, un 2 janvier.
bug malaise non | Ton dernier neurone pendant l’examen.
bug malaise gene | Ton prof de maths, en lisant ta copie.
colere non malaise | Ton voisin du dessous, quand tu te mets aux claquettes.
triste malaise non | Ton réveil, quand tu le repousses pour la neuvième fois.
amour joie malaise | Ton frigo, à 3 h du matin, quand il te revoit.
malaise peur colere | Ton canapé, quand il te voit arriver avec les chips.
choc peur gene | Ta tête quand {joueur} demande « tu te rappelles ce que t’as fait hier soir ? »
classe joie amour | Le portrait officiel de {joueur} dans cent ans.
colere bug peur | Le dernier message que ton patron a envie de t’envoyer.`;

  K7.SITUATIONS = TEXTES.split('\n').filter(l => l.includes(' | ')).map(l => { const [g, x] = l.split(' | '); return { x, g: g.split(' ') }; });

  // Les phrases à trous : chaque trou se remplit au hasard, ça fait des milliers de situations différentes
  K7.MODELES = [
    { x: 'Ta réaction quand {joueur} débarque {a} {b}.', g: ['choc', 'gene', 'malaise'],
      a: ['à ton mariage', 'à ton entretien d’embauche', 'au repas de Noël', 'chez tes parents à 3 h du matin', 'en plein examen', 'à ton rendez-vous galant', 'à la piscine municipale', 'à ton boulot', 'dans ton rêve', 'chez ton dentiste', 'au tribunal', 'à la réunion parents-profs', 'dans ta salle de bain', 'à l’anniversaire de ta grand-mère', 'au cinéma'],
      b: ['en slip léopard', 'en costume de crevette', 'à cheval', 'avec un accordéon', 'avec un poney', 'en peignoir', 'avec 40 nuggets dans les poches', 'sur un tracteur', 'avec un lama en laisse', 'en armure de chevalier', 'avec un appareil à raclette', 'en moonwalk', 'en palmes et tuba', 'avec une fanfare', 'en larmes', 'en trottinette électrique', 'avec ton ex', 'avec trois valises', 'en costume de dinosaure', 'avec une perruque blonde'] },
    { x: 'Quand tu découvres que {a} {b}.', g: ['choc', 'peur', 'bug'],
      a: ['ta grand-mère', 'ton voisin', 'ton chat', 'ton prof de maths', '{joueur}', 'ton dentiste', 'ton chef', 'le facteur', 'ton banquier', 'le livreur de pizza', 'la boulangère'],
      b: ['fait du catch le week-end', 'dirige un trafic de fromage', 'te suit depuis trois semaines', 'a un million d’abonnés sur TikTok', 'connaît ton historique Internet par cœur', 's’est fait tatouer ta tête dans le dos', 'est en fait trois ratons laveurs dans un manteau', 'écrit un livre sur ta vie', 'sait tout depuis le début', 'travaille pour les extraterrestres', 'collectionne tes chaussettes perdues', 'vit dans ton grenier', 'a représenté la France à l’Eurovision', 'te filme depuis lundi'] },
    { x: 'Quand {a} t’appelle à {b} pour te parler de {c}.', g: ['bug', 'malaise', 'colere'],
      a: ['ton ex', 'ta banque', 'ton chef', 'un numéro masqué', 'ton ancien prof de sport', 'le voisin du dessus', '{joueur}', 'ton dentiste', 'ta grand-mère'],
      b: ['3 h 12 du matin', '6 h du matin un dimanche', 'minuit pile', '4 h du matin', '23 h 59'],
      c: ['ses pieds', 'tes impôts', 'la reproduction des lamas', 'la fin du monde', 'sa nouvelle trottinette', 'son régime à base de soupe', 'ton karma', 'votre avenir', 'sa collection de cailloux', 'sa passion pour les ronds-points', 'ta dernière story', 'son hamster'] },
    { x: 'Quand on te propose {a} pour {b}.', g: ['joie', 'peur', 'non'],
      a: ['10 €', 'un million d’euros', 'un kebab', 'une carte Pokémon rare', 'un poney', '43 centimes', 'un abonnement à vie au cinéma', 'une médaille en chocolat'],
      b: ['vivre un an avec {joueur}', 'manger une cuillère de mayonnaise chaude', 'traverser Ikea en slip', 'appeler ton ex en chantant', 'te raser les sourcils', 'passer la nuit dans un cimetière avec {joueur}', 'regarder {joueur} dormir pendant huit heures', 'ne plus jamais manger de fromage', 'lécher une barre de métro', 'donner ton téléphone déverrouillé à {joueur}', 'adopter {joueur}', 'dire à ton chef ce que tu penses vraiment', 'manger un piment entier', 'porter {joueur} jusqu’à la mer'] },
    { x: 'Quand tu retrouves {a} dans {b}.', g: ['choc', 'malaise', 'bug'],
      a: ['un dentier', 'une photo de toi en train de dormir', 'le caleçon de {joueur}', 'un raton laveur', 'une lettre de ton ex', 'un nugget de 2014', 'une tong toute seule', 'un mot signé {joueur}', 'un canard en plastique', 'une perruque', 'un œuf énorme', 'un micro qui tourne encore'],
      b: ['ton lit', 'ton frigo', 'ta boîte aux lettres', 'ta soupe', 'ton sac à dos', 'la voiture de tes parents', 'la poche de ton jean', 'ton lave-linge', 'ton sandwich', 'le grenier de ta grand-mère', 'ta chaussure', 'le bac à légumes'] },
    { x: 'Quand {joueur} te présente {a} et que c’est {b}.', g: ['choc', 'bug', 'gene'],
      a: ['l’amour de sa vie', 'son coach de vie', 'son avocat', 'son nouveau coloc', 'son garde du corps', 'son chirurgien', 'son associé'],
      b: ['ton ex', 'ta mère', 'un mannequin en plastique', 'un cactus', 'ton ancien prof de maths', 'un pigeon', 'un aspirateur avec des yeux collés dessus', 'toi, mais avec une moustache', 'une photo découpée dans un magazine', 'ton chef', 'un canard en costume', '{autre} avec une fausse barbe'] },
    { x: '{joueur} après {a}.', g: ['bug', 'malaise', 'joie'],
      a: ['trois cafés', 'une nuit blanche', 'un kebab à 4 h du matin', 'cinq minutes de footing', 'une heure d’embouteillage', 'un week-end chez ses parents', 'une séance de jambes', 'huit heures dans un magasin de meubles', 'une raclette prévue pour douze', 'son premier cours de yoga', 'avoir ouvert sa facture d’électricité', 'une partie de Monopoly qui a mal tourné', 'un tour de grand huit', 'avoir touché la clôture électrique', 'une rupture de stock de Nutella', 'dix minutes de zumba'] },
    { x: 'La tête {a} quand {b}.', g: ['choc', 'gene', 'malaise'],
      a: ['de ta mère', 'de ton banquier', 'de ton chat', 'du serveur', 'de ton médecin', 'de ton ange gardien', 'du vigile', 'de ton chef', 'de ton voisin', 'de la boulangère', 'de {joueur}'],
      b: ['tu commandes ta troisième pizza de la journée', 'tu dis « c’est bon, je gère »', 'tu racontes ta vie amoureuse', 'tu te mets à danser', 'tu sors en peignoir', 'tu demandes une remise en chantant', 'tu dis « j’ai arrêté le sucre »', 'tu paies tout en pièces de 5 centimes', 'tu fais semblant de parler anglais', 'tu arrives avec une chèvre'] },
    { x: 'Quand {a} te vole {b} et {c}.', g: ['colere', 'choc', 'triste'],
      a: ['une mouette', 'un pigeon', 'un écureuil', 'un raton laveur', 'une oie', 'un chien', '{joueur}', 'un enfant de quatre ans'],
      b: ['ton kebab', 'ton téléphone', 'tes clés', 'ton maillot de bain', 'ta place', 'ton goûter', 'ta chaussure', 'ta serviette'],
      c: ['te regarde droit dans les yeux', 'demande la sauce', 'revient avec ses copains', 'te dit merci', 's’en va en marchant', 'te laisse un avis une étoile'] },
    { x: 'Quand le médecin regarde {a} et dit « {b} »', g: ['peur', 'choc', 'malaise'],
      a: ['tes résultats', 'ta radio', 'ton pied', 'ton dos', 'ta langue', 'ton oreille'],
      b: ['ah.', 'oh là là.', 'c’est la première fois que je vois ça.', 'asseyez-vous.', 'je vais chercher un collègue.', 'je peux prendre une photo ?', 'vous faites quoi, cet été ?', 'il y a quelqu’un là-dedans.', 'c’est pas censé bouger, ça.', 'vous avez eu un poney ?', 'bon courage.'] },
    { x: 'Quand {a} te dit « {b} »', g: ['bug', 'choc', 'peur'],
      a: ['ton frigo', 'ta balance', 'ton GPS', 'ton aspirateur robot', 'ton enceinte connectée', 'ton grille-pain', 'ton réveil', 'ta machine à laver', 'ton miroir'],
      b: ['on en parle, d’hier soir ?', 'encore toi ?', 'appelle ta mère.', 'j’ai tout raconté à {joueur}.', 'c’est {joueur} ou moi.', 't’as pas honte ?', 'je démissionne.', 'il est temps qu’on parle de nous.', 'non.', 'j’ai vu des choses.', 'tu mérites mieux que {joueur}.'] },
    { x: 'Quand tu apprends que tu vas partager {a} avec {joueur} {b}.', g: ['peur', 'non', 'malaise'],
      a: ['une tente une place', 'un lit une place', 'un ascenseur en panne', 'un tandem', 'une brosse à dents', 'un bureau', 'un compte en banque', 'une chambre d’hôpital', 'une île déserte', 'un costume de cheval'],
      b: ['pendant trois jours', 'tout l’été', 'jusqu’à la retraite', 'pendant douze heures', 'pour toujours', '« juste cette nuit »', 'et {autre} au milieu'] },
    { x: 'Quand {joueur} se met à {a} {b}.', g: ['gene', 'choc', 'malaise'],
      a: ['danser', 'pleurer', 'hurler', 'chanter', 'ronfler', 'ramper', 'méditer', 'faire des pompes', 'aboyer', 'imiter une poule', 'applaudir'],
      b: ['en pleine minute de silence', 'au milieu du rayon surgelés', 'dans la file d’attente de la Poste', 'pendant ton discours', 'devant tes parents', 'au restaurant', 'dans l’ascenseur', 'chez le coiffeur', 'pendant l’examen', 'au feu rouge', 'dans ton salon à 4 h du matin'] },
    { x: 'Quand tu te réveilles {a} avec {b}.', g: ['choc', 'bug', 'peur'],
      a: ['dans un champ', 'en haut d’une grue', 'dans une piscine à balles', 'à Dunkerque', 'dans un musée', 'sur un radeau', 'chez {joueur}', 'dans la vitrine d’un magasin', 'au zoo, côté animaux', 'au milieu d’un rond-point'],
      b: ['une moustache dessinée au feutre', 'un tatouage « {joueur} » dans le cou', 'un poney', 'le numéro d’un certain Gérard', 'une robe de mariée sur le dos', 'un diplôme de plomberie', 'une seule chaussure', 'douze kilos de pommes de terre', 'un trophée de danse', 'une chèvre qui te lèche le visage'] },
    { x: 'Quand {joueur} te dit « {a} » {b}.', g: ['peur', 'non', 'fuite'],
      a: ['t’inquiète, je gère', 'on fait un pari ?', 'regarde ce que je sais faire', 'j’ai jamais essayé, mais bon', 'ça devrait pas exploser', 'on est bientôt arrivés', 'tu me dois un service', 'j’ai regardé un tuto', 'personne ne va le remarquer', 'tu me fais confiance ?'],
      b: ['avec une tronçonneuse à la main', 'au bord d’une falaise', 'au volant d’un bus', 'devant la police', 'avec un pansement sur la tête', 'en blouse de chirurgien', 'avec ton téléphone à la main', 'avec un casque de chantier', 'en sortant un truc noir du four'] }
  ];
  const TROUS = ['a', 'b', 'c'];
  K7.COMBIEN = K7.MODELES.reduce((n, m) => n + TROUS.reduce((p, t) => p * (m[t]?.length || 1), 1), 0); // toutes les phrases à trous possibles

  // ---------- Le tirage ----------
  // Une phrase déjà sortie attend que toutes les autres soient passées. `deja` va de la plus ancienne à la plus récente.
  const cle = x => { let h = 5381; for (const c of x) h = (h * 33 ^ c.codePointAt(0)) >>> 0; return h.toString(36); };
  K7.SITUATIONS.forEach(s => { s.cle = cle(s.x); });

  // perso : les situations ajoutées à la main ; base : garder celles du jeu ; noter : appelé avec la clé de chaque phrase qui sort
  K7.tirage = ({ perso = [], base = true, deja = [], noter, r = Math.random } = {}) => {
    const rang = new Map(deja.map((k, i) => [k, i])); let n = deja.length, avant = '';
    const sortie = s => { rang.delete(s.cle); rang.set(s.cle, n++); noter?.(s.cle); return s; };
    // au hasard parmi celles qu'on n'a jamais vues, sinon parmi la moitié la plus ancienne
    const choisir = l => { const neuves = l.filter(s => !rang.has(s.cle)); return K7.tirer(neuves.length ? neuves : [...l].sort((a, b) => rang.get(a.cle) - rang.get(b.cle)).slice(0, Math.ceil(l.length / 2)), r); };
    const miennes = perso.map(s => ({ ...s, cle: cle(s.x) }));
    function aTrous() {
      const vus = K7.MODELES.map((m, i) => ({ i, m, cle: 'm' + i })), v = choisir(vus); sortie(v); let x = v.m.x;
      for (const t of TROUS) if (v.m[t]) { const o = choisir(v.m[t].map((y, k) => ({ y, cle: `m${v.i}${t}${k}` }))); sortie(o); x = x.replace(`{${t}}`, o.y); }
      return { x, g: v.m.g };
    }
    return () => {
      const neuves = miennes.some(s => !rang.has(s.cle));
      if (miennes.length && (!base || r() < (neuves ? .45 : .15))) { avant = 'perso'; return sortie(choisir(miennes)); }
      if (avant !== 'trous' && r() < .45) { avant = 'trous'; return aTrous(); }
      avant = 'base'; return sortie(choisir(K7.SITUATIONS));
    };
  };
})();
