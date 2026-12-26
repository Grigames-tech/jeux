// Le contenu de base : les memes de démo, les noms des bots, et de quoi remplir les situations.
window.K7 = window.K7 || {};
(() => {
  const K7 = window.K7;

  const D = (id, titre, duree, g) => ({ id: 'demo-' + id, titre, duree, g, video: `memes/${id}.mp4`, affiche: `memes/${id}.jpg`, demo: true });
  K7.DEMOS = [
    D('regard', 'Le regard caméra', 3.4, ['gene', 'choc', 'peur']), D('fuite', 'La fuite', 2.9, ['fuite', 'peur']), D('bravo', 'Bravo…', 3.5, ['bravo', 'gene', 'colere']),
    D('toast', 'Le choc du toast', 2.5, ['choc', 'peur', 'joie']), D('non', 'Non. Non. Non.', 2.5, ['non', 'colere']), D('disco', 'La fièvre du salon', 4, ['joie', 'classe']),
    D('malaise', 'Le malaise', 3.2, ['malaise', 'triste', 'peur']), D('explose', 'Ça monte', 3.5, ['colere', 'joie', 'malaise']), D('blanc', 'Le gros blanc', 4, ['gene', 'bug']),
    D('pouf', 'J’étais jamais là', 2.8, ['fuite', 'gene']), D('classe', 'La classe', 3.3, ['classe', 'joie']), D('pluie', 'Seul sous la pluie', 4.2, ['triste']),
    D('moonwalk', 'Je repars', 3.5, ['fuite', 'classe']), D('bug', 'Cerveau en chargement', 3.4, ['bug', 'gene']), D('bisou', 'Le bisou', 3, ['amour', 'classe']), D('rire', 'Mort de rire', 3.4, ['joie', 'bravo'])
  ];

  K7.BOTS = [['Mamie Turbo', 'camembert'], ['Tonton Dédé', 'cactus'], ['Le Stagiaire', 'toaster'], ['Josiane', 'disco'], ['Jean-Mi', 'canard'], ['Kévin', 'pizza'], ['La Voisine', 'popcorn']];

  // {joueur} et {autre} deviennent des noms ; « que {joueur} » devient « qu’Arthur » quand il faut
  const VOYELLE = /^[aeiouyhâàéèêëîïôûœ]/i;
  const nommer = (avant, n) => !avant ? n : /^[dà]/i.test(avant) && /^Le /.test(n) ? `${avant[0] === 'D' ? 'Du' : avant[0] === 'd' ? 'du' : 'au'} ${n.slice(3)}` : avant === 'à' ? `à ${n}` : VOYELLE.test(n) ? `${avant}’${n}` : `${avant}e ${n}`; // « de Le Stagiaire » se dit « du Stagiaire »
  K7.remplir = (texte, nom = '', autre = nom) => K7.espaces(texte.replace(/(?:\b([Qq]u|[Dd]|[Jj]|[Ll])e |(à) )?\{(joueur|autre)\}/g, (m, a, b, q) => nommer(a || b, q === 'autre' ? autre : nom)));
})();
