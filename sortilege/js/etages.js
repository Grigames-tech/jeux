/* Les parties toutes prêtes : la Tour (12 étages puis la Spirale), le défi du jour, le duel de Noël.
   c = ce que le joueur a fait pendant la partie (rempli par partie.js) ; b2 et b3 sont les deux étoiles bonus. */
const ETAGES = (() => {
const B = {
  peu: n => ({ t: `Pioche ${n} cartes au maximum`, f: c => c.pio <= n }), vite: n => ({ t: `Gagne en ${n} tours ou moins`, f: c => c.tours <= n }), laisse: n => ({ t: `Laisse au moins ${n} points chez les autres`, f: c => c.pts >= n }),
  special: { t: 'Termine sur une carte spéciale', f: c => c.derniere && !CARTES.chiffre(c.derniere) }, contre: { t: 'Attrape un oubli avec Contre !', f: c => c.contre > 0 }, sobre: { t: 'Gagne sans utiliser ton pouvoir', f: c => !c.pvs }, douce: { t: 'Ne pioche jamais 4 cartes d’un coup', f: c => c.gros < 4 },
  crie: { t: 'Annonce Ultime sans jamais l’oublier', f: c => c.ult > 0 && !c.pris }, attaque: n => ({ t: `Fais piocher ${n} cartes en tout`, f: c => c.inf >= n }), seche: { t: 'Gagne sans perdre une seule manche', f: c => !c.perdues }, coupe: { t: 'Réussis une interception', f: c => c.inter > 0 }, elimine: { t: 'Gagne en étant le dernier debout', f: c => c.pq === 'dernier' }
};
const L = [
  { t: 'Le potager', adv: ['barnabe'], niv: 0, o: { mode: 'classique', main: 5, cumul: 1 }, lieu: 'clairiere', d: 'Des mains de 5 cartes, pour s’échauffer. Barnabé n’est pas pressé.', b: [B.peu(4), B.crie] },
  { t: 'La marmite', adv: ['crapaudin'], niv: 0, o: { mode: 'classique', cumul: 1, dur: { d2: 3, d4: 6 } }, lieu: 'lagon', d: 'Sa bave colle aux doigts : les +2 font piocher 3 cartes, les +4 en font piocher 6.', b: [B.douce, B.attaque(6)] },
  { t: 'Le nid', adv: ['braisine', 'barnabe'], niv: 1, o: { mode: 'classique', cumul: 1, pouvoirs: 1, rafale: 1 }, lieu: 'forge', d: 'Les pouvoirs entrent en jeu, et une Rafale emporte toutes les cartes du même chiffre.', b: [B.vite(14), B.special] },
  { t: 'Le toit aux chats', adv: ['mistigri', 'rusette'], niv: 1, o: { mode: 'classique', cumul: 1, pouvoirs: 1, sept0: 1 }, lieu: 'observatoire', d: 'Ici, un 7 échange deux mains et un 0 les fait toutes tourner. Ne t’attache pas à tes cartes.', b: [B.laisse(60), B.contre] },
  { t: 'La crypte', adv: ['osselin', 'brume'], niv: 1, o: { mode: 'survie', cumul: 1, infini: 1, elim: 15, pouvoirs: 1 }, lieu: 'orage', d: 'Le plafond est à 15 cartes, et il descend. Au-delà, on t’enterre.', b: [B.elimine, B.peu(12)] },
  { t: 'La roulotte', adv: ['rusette', 'mistigri', 'crapaudin'], niv: 1, o: { mode: 'classique', cumul: 1, bluff: 1, inter: 1, pouvoirs: 1 }, lieu: 'arene', d: 'Tout le monde bluffe et se coupe la parole. Un +4 suspect ? Défie-le.', b: [B.coupe, B.laisse(80)] },
  { t: 'L’éboulis', adv: ['rocaille'], niv: 1, o: { mode: 'carnage', cumul: 1, pouvoirs: 1, rafale: 1, mains: [9, 5] }, lieu: 'forge', d: 'Rocaille commence avec 5 cartes. Toi, avec 9. Il trouve ça normal.', b: [B.attaque(12), B.sobre] },
  { t: 'La salle de classe', adv: ['corvus', 'barnabe', 'braisine'], niv: 1, o: { mode: 'eclair', cumul: 1, chrono: 6, inter: 1, pouvoirs: 1 }, lieu: 'orage', d: 'Interrogation surprise : six secondes par tour. Copier est encouragé.', b: [B.crie, B.vite(12)] },
  { t: 'Le manoir', adv: ['brume', 'osselin'], niv: 2, o: { mode: 'carnage', cumul: 1, pouvoirs: 1, rafale: 1, brume: 3 }, lieu: 'eclipse', d: 'Les bougies s’éteignent : un tour sur trois, chacun joue à l’aveugle.', b: [B.special, B.laisse(120)] },
  { t: 'Le pont suspendu', adv: ['crapaudin', 'barnabe', 'rocaille'], niv: 2, o: { mode: 'carnage', eq: 1, cumul: 1, pouvoirs: 1, rafale: 1 }, lieu: 'lagon', d: 'Deux contre deux. Barnabé joue avec toi, en face, et tu vois sa main.', b: [B.attaque(20), B.contre] },
  { t: 'L’observatoire', adv: ['hulotte'], niv: 2, o: { mode: 'carnage', cumul: 1, pouvoirs: 1, rafale: 1, cible: 200 }, lieu: 'observatoire', d: 'Maître Hulotte en duel, au meilleur niveau. Premier à 200 points.', b: [B.seche, B.attaque(40)] },
  { t: 'Le sommet', adv: ['eclipse', 'corvus', 'brume'], niv: 2, o: { mode: 'carnage', cumul: 1, pouvoirs: 1, rafale: 1, lune: 1, cible: 200, mains: [7, 5, 7, 7] }, lieu: 'eclipse', d: 'La pleine lune est déjà levée. L’Éclipse commence avec 5 cartes et ne pardonne rien.', b: [B.seche, B.laisse(300)] }
].map((e, i) => ({ ...e, n: i + 1 }));
const alea = g => () => { g = (g + 0x6D2B79F5) | 0; let t = Math.imul(g ^ g >>> 15, 1 | g); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
/* des règles tordues, piochées pour la Spirale et le défi du jour */
const TORDUS = [
  { n: 'Main lourde', t: 'Dix cartes au départ.', o: { main: 10 } }, { n: 'Poids plume', t: 'Cinq cartes au départ.', o: { main: 5 } }, { n: 'Manège', t: 'Les 7 échangent les mains, les 0 les font tourner.', o: { sept0: 1 } }, { n: 'Pleine lune', t: 'Chaque carte posée en brûle une autre.', o: { lune: 1 } },
  { n: 'Extinction des feux', t: 'Un tour sur trois se joue à l’aveugle.', o: { brume: 3 } }, { n: 'Bave collante', t: 'Les +2 valent +3 et les +4 valent +6.', o: { dur: { d2: 3, d4: 6 } } }, { n: 'Coupe-gorge', t: 'Les interceptions sont permises.', o: { inter: 1 } }, { n: 'Puits sans fond', t: 'On pioche jusqu’à trouver une carte jouable.', o: { infini: 1 } },
  { n: 'Tournée générale', t: 'Chaque joker posé offre une carte à tous les autres.', o: { fete: 1 } }, { n: 'Menteurs', t: 'On peut tricher avec un +4, et se faire défier.', o: { bluff: 1 } }
];
const TOUS = () => PERSOS.ADVERSAIRES.filter(x => !['eclipse', 'grelot'].includes(x));
const tirer = (r, l, n) => { const c = [...l], s = []; while (s.length < n && c.length) s.push(c.splice(Math.floor(r() * c.length), 1)[0]); return s; };

function spirale(n) {
  const r = alea(n * 7919 + 13), mode = tirer(r, ['classique', 'carnage', 'carnage', 'survie', 'eclair'], 1)[0], k = 1 + Math.floor(r() * 4), tw = tirer(r, TORDUS, 2), lieu = tirer(r, Object.keys(DECORS.LIEUX).filter(x => x !== 'noel'), 1)[0], o = { mode, ...MOTEUR.MODES[mode].o, pouvoirs: 1, cible: 0 }; for (const t of tw) Object.assign(o, t.o);
  return { n, spirale: 1, t: `Spirale ${n - 12}`, adv: tirer(r, r() < .25 ? [...TOUS(), 'eclipse'] : TOUS(), k), niv: 2, o, lieu, tw, d: tw.map(t => t.t).join(' '), b: [] };
}
const etage = n => n <= 12 ? L[n - 1] : spirale(n);
function defi(j = PROFIL.jour()) {
  let g = 5381; for (const c of 'sortilege' + j) g = (g * 33 ^ c.charCodeAt(0)) | 0; const r = alea(g); for (let i = 0; i < 5; i++) r();
  const mode = tirer(r, ['classique', 'carnage', 'carnage', 'survie', 'eclair', 'duo'], 1)[0], k = mode === 'duo' ? 3 : 2 + Math.floor(r() * 3), dispo = TORDUS.filter(t => !(mode === 'survie' && (t.o.infini || t.o.main === 10)) && !(mode === 'eclair' && t.o.inter)), tw = tirer(r, dispo, mode === 'carnage' ? 1 : 2), o = { mode, ...MOTEUR.MODES[mode].o, cible: 0 }; for (const t of tw) Object.assign(o, t.o); if (r() < .6) o.pouvoirs = 1;
  return { jour: j, graine: g, adv: tirer(r, TOUS(), k), niv: 1, o, tw, lieu: tirer(r, ['observatoire', 'forge', 'lagon', 'clairiere', 'orage', 'arene'], 1)[0], t: 'Défi du jour' };
}
const noel = () => ({ t: 'Le duel de Grelot', adv: ['grelot', 'mistigri'], niv: 1, o: { mode: 'classique', cumul: 1, pouvoirs: 1, rafale: 1, fete: 1, main: 8, cible: 0 }, lieu: 'noel', d: 'Chaque joker posé offre une carte à tous les autres. Joyeuses fêtes.' });
return { L, etage, defi, noel, TORDUS, B };
})();
