"""Fabrique un nouveau code admin : celui qui ouvre les jeux en travaux sur l'appareil où on le donne.

    python3 sources/admin.py

Le code s'affiche une seule fois, ici. Cet espace est public : on n'y range que son empreinte (GD.ADMIN, dans commun/jeux.js),
qui ne permet pas de le retrouver. Changer de code referme les jeux en travaux sur tous les appareils : il faut y redonner le nouveau.
Ensuite : python3 sources/version.py, puis publier.
"""
import hashlib, pathlib, re, secrets

MOTS = """abricot accordeon agrafe aimant algue allumette ampoule ananas ancre antenne arrosoir artichaut asperge aspirateur asticot avocat bagage baguette balai balcon baleine ballon bambou banane banjo barbecue bascule
batterie baudruche beignet belette biberon bidon bigoudi biscotte biscuit bison blaireau bobine bocal boulon bouquet boussole bouton brioche brocoli brosse brouette buffet cactus cafard caillou calamar calepin camion
canard canari canoe capuche caramel caribou carotte cartable castor caverne cerceau cerise champignon chapeau charrette chaudron chaussette cheminee chenille chocolat choucroute cigale citron citrouille clafoutis
clarinette clavier cloche cocotte coffre colibri colline comete compote concombre coquillage corbeau cornichon coton couette courgette coussin couteau crabe crapaud cravate crayon crevette crocodile croissant cuillere
cymbale dentelle domino dragon dromadaire echarpe echelle ecureuil elastique enclume entonnoir enveloppe epinard epouvantail escabeau escalier escargot etagere eventail fanfare farine fauteuil fenouil ficelle flamant
flocon flute fontaine fougere fourchette fourmi framboise fromage fusee galaxie galet gaufre gazelle gelatine genou girafe girouette glacon gomme gorille goupille grenier grenouille griffon grillon guimauve guirlande
guitare hamac hamster haricot harmonica herisson hibou hippocampe horloge huitre igloo jardin jonquille journal jumelles kangourou kayak kiwi koala lampion lanterne lasagne lavabo levier libellule licorne limace
limonade loupe lunette lutin luzerne macaron magnet maillot mammouth mandarine mangouste manivelle marmite marmotte marteau matelas melon meringue mimosa mirabelle mitaine monocle montagne mouette moufle moulin
moustache moutarde muguet mulet myrtille narval navet nenuphar noisette nougat nuage oignon olive omelette oreiller orteil otarie ouistiti ourson paillasson palourde pamplemousse pancarte panda pantoufle papillon
paprika parachute parapluie parasol passoire pastille patate pelican peluche perceuse perruque persil petanque piano pilote pingouin pinceau pintade pirogue pistache pivoine plumeau poireau poivron polochon poney
porridge potiron poulpe poussette pruneau puzzle pyjama quenelle quille radis ragout raisin raquette raton ratatouille raviole renard requin rhubarbe robinet roulotte saladier salopette salsifis sandale sardine
saxophone scarabee serviette sifflet soupiere souris spatule spirale sucette tabouret tambour tamis tapioca tapis tartine tatou taupe theiere thermos tiroir tisane toboggan tomate tondeuse tongs topinambour tortue
toupie tournesol tracteur trampoline trombone trompette truelle truffe tulipe tuyau vadrouille valise vanille velo ventilateur verrou virgule volcan wagon yaourt yoyo zebre zigzag""".split()
TOURS = 300_000

def nettoie(code):  # comme dans commun/salle.js : ni majuscules, ni tirets, ni espaces
    return re.sub('[^a-z0-9]', '', code.lower())

if __name__ == '__main__':
    code = '-'.join(secrets.choice(MOTS) for _ in range(3)) + f'-{secrets.randbelow(900) + 100}'
    sel = secrets.token_hex(8); empreinte = hashlib.pbkdf2_hmac('sha256', nettoie(code).encode(), sel.encode(), TOURS).hex()
    f = pathlib.Path(__file__).resolve().parent.parent / 'commun' / 'jeux.js'; s = f.read_text(encoding='utf8')
    s, n = re.subn(r"GD\.ADMIN = \{[^}]*\};", f"GD.ADMIN = {{ sel: '{sel}', tours: {TOURS}, empreinte: '{empreinte}' }};", s); assert n == 1, 'GD.ADMIN introuvable dans commun/jeux.js'
    f.write_text(s, encoding='utf8')
    print(f'Code admin : {code}\nLien à ouvrir une fois sur chaque appareil : https://grigames-tech.github.io/jeux/#admin-{code}')
