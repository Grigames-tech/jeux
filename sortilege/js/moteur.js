/* Le moteur : toutes les règles, sans aucun affichage.
   jouer(S, j, action) vérifie le coup du joueur j, change l'état S et renvoie la liste des événements à montrer (ou null si c'est interdit).
   Tout le hasard vient de S.g, donc une même graine donne la même distribution. */
const MOTEUR = (() => {
const { ELEM, chiffre, joker, points, composer } = CARTES;
const RANG = { d2: 2, d4: 4, d10: 10, d50: 50 };
const VISE = new Set(['gift', 'freeze', 'swap', 'frog', 'duel']);

const MODES = {
  classique: { n: 'Classique', t: 'Les quatre éléments, dans les règles.', o: { cumul: 1, cible: 200 } },
  carnage: { n: 'Carnage', t: 'Quinze cartes déraisonnables. +50, bombes, grenouilles, roue du destin.', o: { cumul: 1, pouvoirs: 1, rafale: 1, cible: 200 } },
  survie: { n: 'Survie', t: 'À 25 cartes, tu es éliminé. Le dernier debout gagne.', o: { cumul: 1, infini: 1, elim: 25, cible: 0 } },
  eclair: { n: 'Éclair', t: 'Six secondes par tour, et n’importe qui peut te couper la parole.', o: { cumul: 1, inter: 1, chrono: 6, cible: 0 } },
  duo: { n: 'Duo', t: 'Deux contre deux. Ton allié est en face et tu vois sa main.', o: { cumul: 1, eq: 1, cible: 200 } }
};
const REGLES = {
  cumul: { n: 'Cumul', t: 'Réponds à une attaque par une attaque au moins aussi forte : tout s’additionne.' },
  pouvoirs: { n: 'Pouvoirs', t: 'Chaque mage a un pouvoir, une fois par manche. Encaisser 4 cartes d’un coup le recharge.' },
  inter: { n: 'Interception', t: 'Tu as exactement la même carte que celle du dessus ? Pose-la, même si ce n’est pas ton tour.' },
  rafale: { n: 'Rafale', t: 'Poser un chiffre entraîne toutes tes cartes du même chiffre, d’un seul coup.' },
  sept0: { n: 'Sept et zéro', t: 'Un 7 échange ta main avec un joueur. Un 0 fait tourner toutes les mains.' },
  infini: { n: 'Pioche sans fin', t: 'Sans carte jouable, tu pioches jusqu’à en trouver une.' },
  bluff: { n: 'Bluff', t: 'Un +4 posé alors qu’on avait la couleur est une triche. La victime peut défier.' }
};

/* q : 'tour' (à son tour) ou 'attaque' (pour répondre à une attaque) ; b : ce qu'il faut choisir */
/* t : dit au joueur ; a : dit d'un adversaire */
const POUV = {
  etincelle: { n: 'Étincelle', q: 'tour', b: ['coul'], t: 'Change l’élément demandé, puis joue.', a: 'Change l’élément demandé, puis joue.' },
  clairvoyance: { n: 'Clairvoyance', q: 'tour', b: [], t: 'Regarde trois cartes de la pioche et garde la meilleure.', a: 'Regarde trois cartes de la pioche et garde la meilleure.' },
  neufvies: { n: 'Neuf vies', q: 'attaque', b: [], t: 'Annule l’attaque lancée contre toi, même +50.', a: 'Peut annuler une attaque reçue, même +50.' },
  crachat: { n: 'Crachat', q: 'tour', b: ['carte', 'cible'], t: 'Refile une carte de ton choix à ta victime.', a: 'Refile une carte de son choix à sa victime.' },
  souffle: { n: 'Souffle ardent', q: 'tour', b: ['carte'], t: 'Brûle une carte, et toutes celles qui portent le même symbole.', a: 'Brûle une de ses cartes, et toutes celles du même symbole.' },
  spores: { n: 'Spores', q: 'tour', b: [], t: 'Tous tes adversaires piochent 1 carte.', a: 'Fait piocher 1 carte à tous les autres.' },
  resurrection: { n: 'Résurrection', q: 'tour', b: [], t: 'Jette ta main et repioches-en une neuve, avec 2 cartes de moins.', a: 'Jette sa main et en repioche une neuve, avec 2 cartes de moins.' },
  double: { n: 'Double jeu', q: 'tour', b: [], t: 'Ta prochaine carte te fait rejouer aussitôt.', a: 'Peut jouer deux fois de suite.' },
  rempart: { n: 'Rempart', q: 'attaque', b: [], t: 'Dévie l’attaque sur le joueur suivant.', a: 'Dévie une attaque sur le joueur suivant.' },
  interro: { n: 'Interro surprise', q: 'tour', b: ['cible'], t: 'Ta victime perd son prochain tour.', a: 'Fait perdre un tour à sa victime.' },
  brouillard: { n: 'Brouillard', q: 'tour', b: ['cible'], t: 'Ta victime jouera son prochain tour à l’aveugle.', a: 'Fait jouer sa victime à l’aveugle.' },
  nuit: { n: 'Nuit noire', q: 'tour', b: [], t: 'Tous tes adversaires joueront leur prochain tour à l’aveugle.', a: 'Fait jouer tous les autres à l’aveugle.' },
  cadeaux: { n: 'Hotte percée', q: 'tour', b: [], t: 'Une carte de ta main, au hasard, pour deux adversaires : ceux qui en ont le moins.', a: 'Offre une de ses cartes aux deux joueurs qui en ont le moins.' }
};

/* w : chances ; les effets visent celui qui tourne (j) ou le plus menaçant (v) */
const ROUE = [
  { w: 14, col: '#ff5136', id: 'moi4' }, { w: 14, col: '#2b8cff', id: 'lui6' }, { w: 11, col: '#8a5cff', id: 'echange' }, { w: 10, col: '#ff4fa3', id: 'tornade' },
  { w: 12, col: '#1fb36b', id: 'moins2' }, { w: 12, col: '#a9e2ff', id: 'gel' }, { w: 14, col: '#ffc21a', id: 'plus3' }, { w: 7, col: '#4a3d6b', id: 'rien' },
  { w: 3, col: '#120006', id: 'moi50' }, { w: 3, col: '#120006', id: 'lui50' }
];

/* ---------- outils ---------- */
function alea(S) { S.g = (S.g + 0x6D2B79F5) | 0; let t = Math.imul(S.g ^ S.g >>> 15, 1 | S.g); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
const de = (S, n) => Math.floor(alea(S) * n);
const melanger = (S, a) => { for (let i = a.length - 1; i > 0; i--) { const k = de(S, i + 1); [a[i], a[k]] = [a[k], a[i]]; } return a; };
const actifs = S => S.J.map((p, i) => i).filter(i => !S.J[i].hors);
function suivant(S, j, pas = 1) { const n = S.J.length; let i = j; for (let k = 0; k < pas; k++) { let g = 0; do i = (i + S.sens + n) % n; while (S.J[i].hors && g++ < n); } return i; }
const ennemi = (S, a, b) => a !== b && !(S.o.eq && a % 2 === b % 2);
const ennemis = (S, j) => actifs(S).filter(i => ennemi(S, j, i));
const cibles = (S, j, v) => v === 'swap' || v === '7' ? actifs(S).filter(i => i !== j) : ennemis(S, j);
const dessus = S => S.C[S.tas[S.tas.length - 1]];
/* le plus menaçant : l'adversaire qui a le moins de cartes */
function meneur(S, j) { let b = null, m = 1e9; for (let i = suivant(S, j), k = 0; k < S.J.length; k++, i = suivant(S, i)) if (ennemi(S, j, i) && !S.J[i].hors && S.J[i].main.length < m) { m = S.J[i].main.length; b = i; } return b; }

function jouable(S, j, id) {
  const p = S.J[j], c = S.C[id], t = dessus(S);
  if (S.tiree != null && S.tour === j && id !== S.tiree) return false;
  if (p.gren > 0 && !chiffre(c)) return false;
  if (S.att > 0) return c.v === 'mirror' || !!(S.o.cumul && RANG[c.v] >= S.rang);
  return joker(c) || c.c === S.coul || c.v === t.v;
}
const interceptable = (S, j, id) => { const c = S.C[id], t = dessus(S), p = S.J[j]; return !!(S.o.inter && S.ph === 'jeu' && S.tour !== j && !p.hors && !p.gel && !p.gren && !p.noir && !joker(c) && c.c === t.c && c.v === t.v && (!S.att || (c.v === 'd2' && S.o.cumul))); };
function besoins(S, j, id) {
  const c = S.C[id], der = S.J[j].main.length <= 1; let l = null;
  if (!der && (VISE.has(c.v) || (c.v === '7' && S.o.sept0))) l = cibles(S, j, c.v);
  return { coul: joker(c) && c.v !== 'wheel' && !der, cible: l && l.length > 1 ? l : null, seule: l && l.length === 1 ? l[0] : null };
}
function pouvoirPret(S, j) {
  const p = S.J[j], q = POUV[p.pouv]; if (!S.o.pouvoirs || !p.pv || !q || S.ph !== 'jeu' || S.tour !== j || S.tiree != null) return false;
  if ((q.q === 'attaque') !== (S.att > 0)) return false; const n = p.main.length;
  return p.pouv === 'crachat' || p.pouv === 'cadeaux' || p.pouv === 'souffle' ? n > 2 : p.pouv === 'resurrection' ? n > 3 : p.pouv === 'double' ? !p.dbl : p.pouv === 'clairvoyance' ? !S.aveugle : true;
}
const peutRepondre = (S, j) => S.J[j].main.some(id => jouable(S, j, id)) || !!(S.bluff && S.o.bluff) || pouvoirPret(S, j);

/* ---------- partie et manches ---------- */
function creer(o, joueurs, graine) {
  const S = { o: { mode: 'classique', main: 7, cible: 0, ...o }, g: graine | 0, man: 0, J: joueurs.map(j => ({ nom: j.nom, av: j.av, bot: j.bot ? 1 : 0, niv: j.niv ?? 1, pouv: j.pouv, pts: 0, vict: 0, main: [], sans: {} })), ph: 'attente', pioche: [], tas: [], coul: 'fire', sens: 1, tour: 0, att: 0, coups: 0 };
  S.C = composer(S.o.mode, S.J.length); return S;
}
/* après une sauvegarde ou un envoi en ligne : la liste des cartes se recalcule */
const rehydrater = S => { S.C = composer(S.o.mode, S.J.length); return S; };

function manche(S) {
  S.man++; const n = S.J.length, E = [];
  Object.assign(S, { pioche: melanger(S, S.C.map(c => c.id)), tas: [], cendres: [], coul: 'fire', sens: 1, tour: 0, att: 0, rang: 0, par: null, tiree: null, fen: null, duel: null, vision: null, bombe: null, bluff: null, aveugle: false, ouvert: false, res: null, match: false, ph: 'jeu', coups: 0, elim: S.o.elim || 0, cran: 0, lune: 0 });
  S.J.forEach((p, i) => Object.assign(p, { main: S.pioche.splice(-(S.o.mains?.[i] ?? S.o.main)), dit: false, gel: 0, gren: 0, noir: 0, hors: false, dbl: false, pv: true, rech: false, sans: {}, sorti: 0, nt: 0 }));
  let t; do { t = S.pioche.pop(); if (!chiffre(S.C[t])) S.pioche.unshift(t); } while (!chiffre(S.C[t]));
  S.tas.push(t); S.coul = S.C[t].c;
  E.push({ k: 'donne', man: S.man, m: S.J.map(p => [...p.main]), top: t, coul: S.coul });
  return debut(S, (S.man - 1 + (S.o.premier || 0)) % n, E);
}

function fin(S, g, E, pq = 'vide') {
  const camp = i => S.o.eq ? i % 2 === g % 2 : i === g; let pts = 0;
  const det = S.J.map((p, i) => { const v = camp(i) ? 0 : p.hors ? 50 : p.main.reduce((s, id) => s + points(S.C[id]), 0); pts += v; return v; });
  S.J.forEach((p, i) => { if (camp(i)) { p.pts += pts; p.vict++; } });
  S.ph = 'fin'; S.fen = S.duel = S.vision = null; S.res = { g, pts, pq, det }; S.match = !S.o.cible || S.J[g].pts >= S.o.cible;
  E.push({ k: 'fin', g, pts, pq, det, match: S.match, m: S.J.map(p => [...p.main]) }); return E;
}
function classement(S) {
  const r = S.res, L = S.J.map((p, i) => i);
  if (S.o.cible) return L.sort((a, b) => S.J[b].pts - S.J[a].pts || S.J[b].vict - S.J[a].vict);
  const camp = i => r && (S.o.eq ? i % 2 === r.g % 2 : i === r.g);
  return L.sort((a, b) => camp(b) - camp(a) || (S.J[a].hors ? 1 : 0) - (S.J[b].hors ? 1 : 0) || S.J[b].sorti - S.J[a].sorti || (r ? r.det[a] - r.det[b] : 0));
}

/* ---------- pioche ---------- */
/* dans le Carnage, attaques et cartes spéciales ne servent qu'une fois : au remélange, elles tombent en cendres (sinon une manche peut durer toujours) */
const cendre = (S, v) => v !== 'mirror' && (!!CARTES.TYPES[v]?.x || (S.o.mode === 'carnage' && !!RANG[v]));
function recycler(S, E) { const t = S.tas.pop(), r = S.tas.filter(id => !cendre(S, S.C[id].v)); S.cendres.push(...S.tas.filter(id => !r.includes(id))); S.tas = [t]; if (!r.length) return false; S.pioche = melanger(S, r); E.push({ k: 'melange', n: r.length }); return true; }
const une = (S, E) => S.pioche.length || recycler(S, E) ? S.pioche.pop() : null;
/* encaisser 4 cartes d'un coup rend le pouvoir, une fois par manche */
function recharger(S, j, n, E) { const p = S.J[j]; if (n >= 4 && S.o.pouvoirs && !p.pv && !p.rech) { p.pv = true; p.rech = true; E.push({ k: 'recharge', j }); } }
function recevoir(S, j, ids, E) {
  const p = S.J[j]; p.main.push(...ids); if (p.main.length > 1) p.dit = false; if (ids.length > 1) p.sans = {};
  if (S.elim && !p.hors && p.main.length >= S.elim && S.ph !== 'fin') eliminer(S, j, E);
}
function eliminer(S, j, E) {
  const p = S.J[j]; p.hors = true; p.sorti = S.coups; S.pioche.unshift(...melanger(S, p.main)); p.main = []; E.push({ k: 'hors', j });
  const A = actifs(S); if (A.length === 1) fin(S, A[0], E, 'dernier');
}
function tirer(S, j, n, E, pq) {
  const p = S.J[j], ids = []; if (p.hors || S.ph === 'fin') return ids;
  for (let k = 0; k < n; k++) { const id = une(S, E); if (id == null) break; ids.push(id); }
  if (!ids.length) return ids;
  E.push({ k: 'pioche', j, ids, pq });
  recharger(S, j, ids.length, E);
  recevoir(S, j, ids, E); return ids;
}
function prendre(S, j, E) { const n = S.att; S.att = 0; S.rang = 0; S.bluff = null; tirer(S, j, n, E, 'attaque'); }

/* ---------- tours ---------- */
function clore(S, E) { if (!S.ouvert) return; S.ouvert = false; const p = S.J[S.tour]; if (p.gren > 0 && --p.gren === 0 && !p.hors) E.push({ k: 'degren', j: S.tour }); }
/* Le temps passe : en Survie le plafond de cartes descend ; si la manche traîne, la pleine lune se lève (chaque carte posée en brûle une autre),
   et bien plus tard minuit sonne (la main la plus légère gagne). Durées en tours de table. */
const lune = S => (S.o.lune || (S.o.mode === 'carnage' ? 15 : 20)) * S.J.length, minuit = S => (S.o.minuit || 40) * S.J.length;
function horloge(S, j, E) {
  const n = S.J.length, t = S.coups;
  if (S.o.elim && S.cran < 6 && t >= (S.cran + 1) * 5 * actifs(S).length + S.cran * 2) {
    S.cran++; S.elim = Math.max(7, S.elim - 3); E.push({ k: 'plafond', n: S.elim });
    for (const i of actifs(S)) if (S.ph !== 'fin' && S.J[i].main.length >= S.elim) eliminer(S, i, E);
  }
  if (S.ph === 'fin') return; if (!S.lune && t >= lune(S)) { S.lune = 1; E.push({ k: 'lune' }); } const r = minuit(S) - t;
  if (r === n * 2) E.push({ k: 'cloche', n: 2 });
  if (r <= 0 && !S.att) { const v = i => S.J[i].main.length * 1000 + S.J[i].main.reduce((a, id) => a + points(S.C[id]), 0); E.push({ k: 'minuit' }); fin(S, actifs(S).reduce((a, b) => v(b) < v(a) ? b : a), E, 'minuit'); }
}
function debut(S, j, E) {
  clore(S, E); S.fen = null; S.aveugle = false; S.tiree = null; if (S.ph === 'fin') return E; horloge(S, j, E); if (S.ph === 'fin') return E;
  for (let garde = 0; garde < 80 && S.ph !== 'fin'; garde++) {
    const p = S.J[j]; if (p.hors) { j = suivant(S, j); continue; }
    S.ph = 'jeu'; S.tour = j; S.coups++;
    if (S.bombe) {
      if (--S.bombe.n <= 0) { S.bombe = null; E.push({ k: 'boum', j }); tirer(S, j, 4, E, 'bombe'); if (S.ph === 'fin') return E; if (p.hors) { j = suivant(S, j); continue; } }
      else E.push({ k: 'meche', j, n: S.bombe.n });
    }
    if (p.gel > 0) { p.gel--; E.push({ k: 'gele', j, n: p.gel }); if (S.att) prendre(S, j, E); j = suivant(S, j); continue; }
    if (S.att > 0 && !peutRepondre(S, j)) { E.push({ k: 'subit', j, n: S.att }); prendre(S, j, E); j = suivant(S, j); continue; }
    S.ouvert = true; p.nt++; if ((p.noir || (S.o.brume && p.nt % S.o.brume === 0)) && !S.att) { p.noir = 0; S.aveugle = true; }
    E.push({ k: 'tour', j, av: S.aveugle ? 1 : 0 }); return E;
  }
  return E;
}
const passer = (S, j, E) => S.ph === 'fin' ? E : debut(S, suivant(S, j), E);
const vide = (S, j) => { const n = S.J.length; for (let k = 0; k < n; k++) { const i = (j + k) % n; if (!S.J[i].hors && !S.J[i].main.length) return i; } return null; };
/* fin d'un coup : main vide, « Ultime » oublié, ou joueur suivant. brasse : les mains viennent d'être échangées */
function apres(S, j, suite, E, brasse) {
  if (S.ph === 'fin') return E; const g = vide(S, j); if (g != null) return fin(S, g, E);
  S.J.forEach((p, i) => { if (p.main.length === 1 && (i !== j || brasse)) p.dit = true; });
  const p = S.J[j]; if (!p.hors && p.main.length === 1 && !p.dit) { S.ph = 'fen'; S.fen = { j, suite }; E.push({ k: 'fen', j }); return E; }
  return debut(S, suite, E);
}

/* ---------- effets ---------- */
function attaquer(S, j, v, n, E) { S.att += n; S.rang = Math.max(S.rang, RANG[v]); S.par = j; E.push({ k: 'att', j, n: S.att, v }); }
function donner(S, j, a, ids, E, pq) { const p = S.J[j]; for (const id of ids) p.main.splice(p.main.indexOf(id), 1); E.push({ k: 'donner', de: j, a, ids, pq }); recevoir(S, a, ids, E); }
function jeter(S, j, ids, E, pq) { const p = S.J[j]; if (!ids.length) return; p.main = p.main.filter(x => !ids.includes(x)); S.tas.splice(S.tas.length - 1, 0, ...ids); E.push({ k: 'jeter', j, ids, pq }); }
const auHasard = (S, j, n) => melanger(S, [...S.J[j].main]).slice(0, n);
const mains = (S, E, pq, x) => { S.J.forEach(p => { p.sans = {}; p.dit = false; }); E.push({ k: 'mains', pq, m: S.J.map(p => [...p.main]), ...x }); };
function echanger(S, a, b, E) { const A = S.J[a], B = S.J[b]; [A.main, B.main] = [B.main, A.main]; mains(S, E, 'echange', { a, b }); }
function tornade(S, j, E) {
  const L = [], all = []; for (let i = suivant(S, j), k = 0; k < actifs(S).length; k++, i = suivant(S, i)) L.push(i);
  for (const i of L) { all.push(...S.J[i].main); S.J[i].main = []; } melanger(S, all).forEach((id, k) => S.J[L[k % L.length]].main.push(id)); mains(S, E, 'tornade', { a: j });
}
function ronde(S, j, E) { const L = actifs(S), M = {}; for (const i of L) M[suivant(S, i)] = S.J[i].main; for (const i of L) S.J[i].main = M[i]; mains(S, E, 'ronde', { a: j }); }

function roue(S, j, E) {
  let r = alea(S) * ROUE.reduce((s, e) => s + e.w, 0), i = 0; for (; i < ROUE.length - 1; i++) { r -= ROUE[i].w; if (r <= 0) break; }
  const v = meneur(S, j) ?? suivant(S, j), id = ROUE[i].id; E.push({ k: 'roue', j, i, v }); let b = false;
  if (id === 'moi4') tirer(S, j, 4, E, 'roue'); else if (id === 'moi50') tirer(S, j, 50, E, 'roue');
  else if (id === 'lui6') tirer(S, v, 6, E, 'roue'); else if (id === 'lui50') tirer(S, v, 50, E, 'roue');
  else if (id === 'echange') { echanger(S, j, v, E); b = true; } else if (id === 'tornade') { tornade(S, j, E); b = true; }
  else if (id === 'moins2') { for (const x of actifs(S)) jeter(S, x, auHasard(S, x, 2), E, 'roue'); }
  else if (id === 'gel') { S.J[v].gel += 2; E.push({ k: 'gel', j, a: v, n: S.J[v].gel }); }
  else if (id === 'plus3') for (const x of actifs(S)) tirer(S, x, 3, E, 'roue');
  return b;
}

function poserCarte(S, j, id, a, E) {
  const p = S.J[j], c = S.C[id], n = S.J.length, v = c.v, b = besoins(S, j, id), seul = actifs(S).length === 2;
  const coul = !joker(c) ? c.c : v === 'wheel' ? ELEM[de(S, 4)] : b.coul ? a.coul : ELEM.includes(a.coul) ? a.coul : S.coul;
  if (!ELEM.includes(coul)) return null; const x = b.cible ? a.cible : b.seule; if (b.cible && !b.cible.includes(x)) return null;
  const avant = S.coul, enAtt = S.att > 0;
  p.main.splice(p.main.indexOf(id), 1); S.tiree = null; S.tas.push(id); S.coul = coul; if (!joker(c)) delete p.sans[c.c];
  E.push({ k: 'pose', j, id, coul, x });
  const triche = p.main.find(q => S.C[q].c === avant); S.bluff = v === 'd4' && S.o.bluff ? { par: j, triche: triche ?? null } : null;
  if (S.o.rafale && chiffre(c)) jeter(S, j, p.main.filter(q => S.C[q].v === v), E, 'rafale');
  if (S.lune && p.main.length > 1) jeter(S, j, auHasard(S, j, 1), E, 'lune');
  const dbl = p.dbl; p.dbl = false; let suite = suivant(S, j), brasse = false;
  if (!p.main.length) { if (RANG[v]) { attaquer(S, j, v, S.o.dur?.[v] || RANG[v], E); prendre(S, suite, E); if (S.ph === 'fin') return E; } return fin(S, j, E); }

  if (v === 'skip') { E.push({ k: 'saute', j: suite }); suite = suivant(S, j, 2); }
  else if (v === 'rev') { S.sens *= -1; E.push({ k: 'sens', s: S.sens }); suite = seul ? j : suivant(S, j); }
  else if (RANG[v]) attaquer(S, j, v, S.o.dur?.[v] || RANG[v], E);
  else if (v === 'mirror') { if (enAtt) { const q = S.par; suite = q != null && q !== j && !S.J[q].hors ? q : suivant(S, j); S.par = j; E.push({ k: 'renvoi', j, a: suite, n: S.att }); } else { suite = j; E.push({ k: 'rejoue', j }); } }
  else if (v === 'purge') jeter(S, j, p.main.filter(q => S.C[q].c === c.c), E, 'purge');
  else if (v === 'freeze') { S.J[x].gel += 2; E.push({ k: 'gel', j, a: x, n: S.J[x].gel }); }
  else if (v === 'gift') donner(S, j, x, auHasard(S, j, 2), E, 'cadeau');
  else if (v === 'bomb') { S.bombe = { n: S.bombe ? Math.min(S.bombe.n, 1) + 1 : 3 + de(S, n + 2) }; E.push({ k: 'bombe', j, n: S.bombe.n }); }
  else if (v === 'frog') { S.J[x].gren = 2; E.push({ k: 'gren', j, a: x }); }
  else if (v === 'swap') { echanger(S, j, x, E); brasse = true; }
  else if (v === 'tornado') { tornade(S, j, E); brasse = true; }
  else if (v === 'wheel') brasse = roue(S, j, E);
  else if (v === 'curse') { const ids = []; let q; while (ids.length < 15 && (q = une(S, E)) != null) { ids.push(q); if (S.C[q].c === coul) break; } E.push({ k: 'maudit', j, a: suite }); if (ids.length) { E.push({ k: 'pioche', j: suite, ids, pq: 'maudit' }); recharger(S, suite, ids.length, E); recevoir(S, suite, ids, E); } suite = suivant(S, suite); }
  else if (v === 'rain') { E.push({ k: 'averse', j }); for (const i of ennemis(S, j)) tirer(S, i, 2, E, 'averse'); }
  else if (v === 'dark') { const l = ennemis(S, j); for (const i of l) S.J[i].noir = 1; E.push({ k: 'noir', j, l }); }
  else if (v === 'duel') { S.ph = 'duel'; S.duel = { a: j, b: x, ca: null, cb: null, suite, dbl }; E.push({ k: 'duel', a: j, b: x }); return E; }
  else if (v === '7' && S.o.sept0) { echanger(S, j, x, E); brasse = true; }
  else if (v === '0' && S.o.sept0) { ronde(S, j, E); brasse = true; }
  if (S.o.fete && joker(c)) for (const i of ennemis(S, j)) tirer(S, i, 1, E, 'fete');
  if (S.ph === 'fin') return E;
  if (dbl) { if (S.att && !(v === 'mirror' && enAtt)) { prendre(S, suivant(S, j), E); if (S.ph === 'fin') return E; } if (!S.att) { suite = j; E.push({ k: 'rejoue', j }); } }
  return apres(S, j, suite, E, brasse);
}

function finDuel(S, E) {
  const { a, b, ca, cb, suite, dbl } = S.duel, d = (cb - ca + 3) % 3, g = d === 1 ? a : d === 2 ? b : null; S.duel = null; S.ph = 'jeu';
  E.push({ k: 'duelfin', a, b, ca, cb, g });
  if (g == null) { tirer(S, a, 1, E, 'duel'); tirer(S, b, 1, E, 'duel'); } else tirer(S, g === a ? b : a, 3, E, 'duel');
  return apres(S, a, dbl ? a : suite, E);
}

/* ---------- pouvoirs ---------- */
function pouvoir(S, j, a, E) {
  if (!pouvoirPret(S, j)) return null; const p = S.J[j], id = p.pouv, q = POUV[id]; let x = null, c = null;
  if (q.b.includes('cible')) { const l = ennemis(S, j); x = l.length === 1 ? l[0] : a.cible; if (!l.includes(x)) return null; }
  if (q.b.includes('carte')) { c = a.id; if (!p.main.includes(c)) return null; }
  if (q.b.includes('coul') && !ELEM.includes(a.coul)) return null;
  p.pv = false; E.push({ k: 'pouvoir', j, p: id, x });
  if (id === 'etincelle') { S.coul = a.coul; E.push({ k: 'coul', j, coul: a.coul }); }
  else if (id === 'clairvoyance') { const ids = []; for (let k = 0; k < 3; k++) { const y = une(S, E); if (y != null) ids.push(y); } if (!ids.length) return E; S.ph = 'vision'; S.vision = { j, ids }; E.push({ k: 'vision', j, ids }); }
  else if (id === 'neufvies') { E.push({ k: 'annule', j, n: S.att }); S.att = 0; S.rang = 0; S.bluff = null; E.push({ k: 'tour', j, av: 0 }); }
  else if (id === 'rempart') { const y = suivant(S, j); E.push({ k: 'devie', j, a: y, n: S.att }); S.par = j; S.bluff = null; return debut(S, y, E); }
  else if (id === 'crachat') donner(S, j, x, [c], E, 'crachat');
  else if (id === 'souffle') jeter(S, j, p.main.filter(y => S.C[y].v === S.C[c].v), E, 'souffle');
  else if (id === 'spores') for (const i of ennemis(S, j)) tirer(S, i, 1, E, 'spores');
  else if (id === 'resurrection') { const n = Math.max(1, p.main.length - 2), v = p.main; p.main = []; S.pioche.unshift(...melanger(S, v)); E.push({ k: 'rendre', j, n: v.length }); tirer(S, j, n, E, 'resurrection'); }
  else if (id === 'double') { p.dbl = true; E.push({ k: 'double', j }); }
  else if (id === 'interro') { S.J[x].gel += 1; E.push({ k: 'gel', j, a: x, n: S.J[x].gel }); }
  else if (id === 'brouillard') { S.J[x].noir = 1; E.push({ k: 'noir', j, l: [x] }); }
  else if (id === 'nuit') { const l = ennemis(S, j); for (const i of l) S.J[i].noir = 1; E.push({ k: 'noir', j, l }); }
  else if (id === 'cadeaux') { const l = ennemis(S, j).sort((a, b) => S.J[a].main.length - S.J[b].main.length).slice(0, 2), ids = auHasard(S, j, Math.min(l.length, p.main.length - 1)); ids.forEach((y, k) => donner(S, j, l[k], [y], E, 'cadeau')); }
  if (S.ph === 'fin') return E; if (vide(S, j) != null) return fin(S, vide(S, j), E);
  S.J.forEach((y, i) => { if (i !== j && y.main.length === 1) y.dit = true; });
  return E;
}

/* ---------- actions ---------- */
function jouer(S, j, a) {
  const p = S.J?.[j]; if (!a || !p || p.hors || S.ph === 'fin' || S.ph === 'attente') return null; const E = [], tour = S.ph === 'jeu' && S.tour === j;
  switch (a.a) {
    case 'poser': {
      if (!tour || !p.main.includes(a.id)) return null;
      if (!jouable(S, j, a.id)) { if (!S.aveugle) return null; E.push({ k: 'rate', j, id: a.id }); tirer(S, j, 1, E, 'rate'); return passer(S, j, E); }
      return poserCarte(S, j, a.id, a, E);
    }
    case 'inter': {
      if (!p.main.includes(a.id) || !interceptable(S, j, a.id)) return null; const b = besoins(S, j, a.id); if (b.cible && !b.cible.includes(a.cible)) return null;
      S.ouvert = false; S.tour = j; S.tiree = null; S.aveugle = false; S.coups++; E.push({ k: 'inter', j }); return poserCarte(S, j, a.id, a, E);
    }
    case 'piocher': {
      if (!tour || S.tiree != null) return null; if (S.att > 0) { prendre(S, j, E); return passer(S, j, E); }
      let id = null;
      if (S.o.infini && !S.aveugle) { const ids = []; while (ids.length < 30) { const q = une(S, E); if (q == null) break; ids.push(q); id = q; if (jouable(S, j, q)) break; } if (ids.length) { E.push({ k: 'pioche', j, ids, pq: 'tour' }); recharger(S, j, ids.length, E); recevoir(S, j, ids, E); } }
      else id = tirer(S, j, 1, E, 'tour')[0] ?? null;
      if (S.ph === 'fin') return E; if (p.hors) return passer(S, j, E);
      if (id != null && !S.aveugle && jouable(S, j, id)) { S.tiree = id; E.push({ k: 'tiree', j, id }); return E; }
      p.sans[S.coul] = 1; E.push({ k: 'passe', j }); return passer(S, j, E);
    }
    case 'garder': if (!tour || S.tiree == null) return null; S.tiree = null; E.push({ k: 'passe', j, g: 1 }); return passer(S, j, E);
    case 'ultime':
      if (p.dit) return null;
      if (S.ph === 'fen' && S.fen.j === j) { p.dit = true; const s = S.fen.suite; E.push({ k: 'ultime', j }); return debut(S, s, E); }
      if (tour && p.main.length <= 2) { p.dit = true; E.push({ k: 'ultime', j }); return E; } return null;
    case 'contre': {
      if (S.ph !== 'fen' || !ennemi(S, j, S.fen.j)) return null; const { j: v, suite } = S.fen; S.ph = 'jeu'; S.fen = null; E.push({ k: 'contre', j, v }); tirer(S, v, 2, E, 'oubli'); return S.ph === 'fin' ? E : debut(S, suite, E);
    }
    case 'defier': {
      if (!tour || !S.bluff || !S.o.bluff || !S.att) return null; const { par, triche } = S.bluff, n = S.att; S.att = 0; S.rang = 0; S.bluff = null; E.push({ k: 'defi', j, par, id: triche });
      if (triche != null) { tirer(S, par, n, E, 'defi'); if (S.ph === 'fin') return E; E.push({ k: 'tour', j, av: 0 }); return E; }
      tirer(S, j, n + 2, E, 'defi'); return passer(S, j, E);
    }
    case 'pouvoir': return pouvoir(S, j, a, E);
    case 'prendre': {
      if (S.ph !== 'vision' || S.vision.j !== j || !S.vision.ids.includes(a.id)) return null; const r = S.vision.ids.filter(x => x !== a.id); S.pioche.push(...r); S.vision = null; S.ph = 'jeu';
      E.push({ k: 'garde', j, id: a.id, r: r.length }); recevoir(S, j, [a.id], E); if (S.ph === 'fin') return E; if (p.hors) return passer(S, j, E);
      if (jouable(S, j, a.id)) { S.tiree = a.id; E.push({ k: 'tiree', j, id: a.id }); return E; } E.push({ k: 'passe', j }); return passer(S, j, E);
    }
    case 'choix': {
      if (S.ph !== 'duel' || ![0, 1, 2].includes(a.c)) return null; const d = S.duel, w = d.a === j ? 'ca' : d.b === j ? 'cb' : null; if (!w || d[w] != null) return null;
      d[w] = a.c; E.push({ k: 'pret', j }); return d.ca != null && d.cb != null ? finDuel(S, E) : E;
    }
  }
  return null;
}
/* le temps est écoulé (fenêtre « Ultime » ou duel) */
function expirer(S) {
  const E = []; if (S.ph === 'fen') { const s = S.fen.suite; E.push({ k: 'fenfin', j: S.fen.j }); return debut(S, s, E); }
  if (S.ph === 'duel') { if (S.duel.ca == null) S.duel.ca = de(S, 3); if (S.duel.cb == null) S.duel.cb = de(S, 3); return finDuel(S, E); } return null;
}
return { MODES, REGLES, POUV, ROUE, RANG, creer, rehydrater, manche, jouer, expirer, jouable, interceptable, besoins, pouvoirPret, suivant, actifs, ennemi, ennemis, cibles, meneur, classement, dessus };
})();
