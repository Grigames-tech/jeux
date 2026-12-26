/* Ce que le joueur garde : réglages, niveau, statistiques, trophées, objets débloqués.
   Copie locale tout de suite, et copie dans la base de l'artefact (privée) pour retrouver la même progression sur le téléphone et sur le PC. */
const PROFIL = (() => {
const lire = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } }, ecrire = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
/* mêmes clés qu'avant : les réglages et les anciens scores sont repris */
const REG = Object.assign({ music: true, sfx: true, mv: .6, sv: .85, diff: 1, stack: true, mode: 'carnage', vit: 0, lib: null }, lire('sortilege-set', {})); const garderReg = () => ecrire('sortilege-set', REG);
if (REG.mode === 'classic') REG.mode = 'classique'; if (!MOTEUR.MODES[REG.mode]) REG.mode = 'carnage'; if (!REG.lib) REG.lib = { mode: REG.mode, n: 3, adv: [], duree: 1, r: {} };
const neuf = () => ({ v: 2, nom: '', av: 'ambre', dos: 'prisme', lieu: 'auto', maj: 0, xp: 0, st: { m: 0, mg: 0, p: 0, g: 0, serie: 0, smax: 0, pio: 0, inf: 0, gros: 0, ult: 0, contre: 0, pris: 0, inter: 0, duels: 0, bombes: 0, aveugle: 0, pvs: 0, ligne: 0, ligneg: 0, modes: {} }, tr: {}, to: {}, spi: 0, de: { d: '', n: 0, max: 0, f: 0 }, vus: {} });
let D = Object.assign(neuf(), lire('sortilege-profil', {})), base = null, tSave = 0, enCours = false, encore = false, prete = false; D.st = Object.assign(neuf().st, D.st);
if (!lire('sortilege-profil', null)) { const r = lire('sortilege-rec', null); if (r) for (const [a, b] of [['classic', 'classique'], ['carnage', 'carnage']]) { const w = r[a]?.w | 0, l = r[a]?.l | 0; if (w + l) { D.st.modes[b] = { p: w + l, g: w }; D.st.p += w + l; D.st.g += w; D.xp += w * 40 + l * 15; } } }

/* ---------- niveaux ---------- */
const palier = n => 80 + 40 * (n - 1); // expérience pour passer du niveau n au suivant
function niveau(xp = D.xp) { let n = 1, x = xp; while (x >= palier(n) && n < 99) { x -= palier(n); n++; } return { n, x, max: palier(n) }; }
const TITRES = [[1, 'Apprenti'], [3, 'Lanceur de sorts'], [5, 'Mage'], [8, 'Enchanteur'], [11, 'Sorcier confirmé'], [14, 'Archimage'], [18, 'Maître du Carnage'], [23, 'Légende vivante']];
const titre = n => TITRES.filter(t => t[0] <= n).pop()[1];

/* ---------- collection : comment on obtient chaque objet ---------- */
const ACQ = {
  dos: { prisme: [], braise: ['niv', 2], maree: ['niv', 3], seve: ['niv', 4], foudre: ['niv', 6], grimoire: ['niv', 9], or: ['niv', 14], chat: ['etage', 4], hulotte: ['etage', 11], eclipse: ['etage', 12], carnage: ['tr', 'apo'], flocon: ['tr', 'noel'] },
  av: { ambre: [], ocean: [], lierre: [], volta: [], barnabe: ['etage', 1], crapaudin: ['etage', 2], braisine: ['etage', 3], mistigri: ['etage', 4], osselin: ['etage', 5], rusette: ['etage', 6], rocaille: ['etage', 7], corvus: ['etage', 8], brume: ['etage', 9], hulotte: ['etage', 11], eclipse: ['etage', 12], grelot: ['tr', 'noel'] },
  lieu: { auto: [], observatoire: [], clairiere: ['etage', 2], forge: ['etage', 3], arene: ['niv', 5], orage: ['etage', 8], lagon: ['etage', 10], noel: ['tr', 'noel'], eclipse: ['etage', 12] }
};
const a = (g, id) => { const q = ACQ[g][id]; if (!q) return false; if (!q.length) return true; return q[0] === 'niv' ? niveau().n >= q[1] : q[0] === 'etage' ? !!D.to[q[1]] : !!D.tr[q[1]]; };
const comment = (g, id) => { const q = ACQ[g][id]; return !q?.length ? '' : q[0] === 'niv' ? `Niveau ${q[1]}` : q[0] === 'etage' ? `Étage ${q[1]} de la Tour` : `Trophée « ${TROPHEES[q[1]].n} »`; };
const acquis = () => { const r = []; for (const g in ACQ) for (const id in ACQ[g]) if (a(g, id)) r.push(g + ':' + id); return r; };

/* ---------- trophées ---------- */
const TROPHEES = {
  premiere: { n: 'Premier sort', t: 'Gagne une manche.', x: 30 }, dix: { n: 'Habitué', t: 'Gagne 10 parties.', x: 60, c: () => [D.st.g, 10] }, cinquante: { n: 'Pilier de la table', t: 'Gagne 50 parties.', x: 150, c: () => [D.st.g, 50] },
  serie3: { n: 'Intouchable', t: 'Gagne 3 parties d’affilée.', x: 60, c: () => [D.st.smax, 3] }, serie7: { n: 'Insupportable', t: 'Gagne 7 parties d’affilée.', x: 150, c: () => [D.st.smax, 7] },
  ult: { n: 'Grande gueule', t: 'Annonce Ultime 15 fois.', x: 40, c: () => [D.st.ult, 15] }, contre: { n: 'Œil de lynx', t: 'Attrape quelqu’un qui a oublié Ultime.', x: 30 }, contre15: { n: 'Police des mots', t: 'Attrape 15 oublis.', x: 90, c: () => [D.st.contre, 15] },
  apo: { n: 'Fin du monde', t: 'Pose une Apocalypse +50.', x: 50 }, prends50: { n: 'Ça pique', t: 'Pioche 50 cartes d’un coup.', x: 50 }, miroir: { n: 'Retour à l’envoyeur', t: 'Renvoie une attaque d’au moins +10 avec un Miroir.', x: 80 }, deluge: { n: 'Déluge', t: 'Fais piocher 20 cartes d’un coup.', x: 60 },
  revenant: { n: 'Revenant', t: 'Gagne une manche après avoir tenu 25 cartes.', x: 120 }, purge5: { n: 'Grand ménage', t: 'Jette 5 cartes avec une seule Purge.', x: 50 }, rafale4: { n: 'Mitraillette', t: 'Pose 4 cartes en une seule Rafale.', x: 60 },
  croa: { n: 'Prince charmant', t: 'Gagne une manche en étant une grenouille.', x: 80 }, aveugle: { n: 'Sixième sens', t: 'Réussis 5 coups à l’aveugle.', x: 60, c: () => [D.st.aveugle, 5] }, bombe: { n: 'Artificier', t: 'Trois de tes bombes explosent chez les autres.', x: 50, c: () => [D.st.bombes, 3] }, duel: { n: 'Fine baguette', t: 'Gagne 8 duels de mages.', x: 60, c: () => [D.st.duels, 8] },
  inter: { n: 'Malpoli', t: 'Réussis 10 interceptions.', x: 60, c: () => [D.st.inter, 10] }, minuit: { n: 'Cendrillon', t: 'Gagne une manche à minuit.', x: 60 }, lune: { n: 'Lunatique', t: 'Gagne une manche sous la pleine lune.', x: 40 }, dernier: { n: 'Dernier debout', t: 'Gagne une Survie en éliminant tout le monde.', x: 60 },
  panache: { n: 'Panache', t: 'Termine une manche sur un joker.', x: 40 }, propre: { n: 'Mains propres', t: 'Gagne une manche sans piocher une seule carte.', x: 90 }, six: { n: 'Seul contre tous', t: 'Gagne une partie à 6 joueurs.', x: 70 }, duo: { n: 'Frères d’armes', t: 'Gagne une partie en Duo.', x: 40 }, eclair: { n: 'Éclair de génie', t: 'Gagne une partie en Éclair.', x: 40 },
  pouvoirs: { n: 'Touche-à-tout', t: 'Utilise 8 pouvoirs différents.', x: 80, c: () => [Object.keys(D.vus).filter(k => k.startsWith('pv-')).length, 8] }, tour6: { n: 'Mi-hauteur', t: 'Termine l’étage 6 de la Tour.', x: 80 }, tour12: { n: 'Rallumer les étoiles', t: 'Bats l’Éclipse au sommet de la Tour.', x: 200 }, etoiles: { n: 'Ciel dégagé', t: 'Gagne les 36 étoiles de la Tour.', x: 250, c: () => [etoiles(), 36] },
  defi3: { n: 'Assidu', t: 'Réussis le défi du jour 3 jours de suite.', x: 60, c: () => [D.de.max, 3] }, defi7: { n: 'Incorruptible', t: 'Réussis le défi du jour 7 jours de suite.', x: 150, c: () => [D.de.max, 7] }, ligne: { n: 'La bande', t: 'Joue une partie en ligne.', x: 50 }, noel: { n: 'Ho ho ho', t: 'Bats Grelot pendant les fêtes.', x: 80 }
};
const etoiles = () => Object.values(D.to).reduce((s, b) => s + (b & 1) + (b >> 1 & 1) + (b >> 2 & 1), 0);
const gagnes = [];
function trophee(id) { if (D.tr[id] || !TROPHEES[id]) return false; D.tr[id] = Date.now(); D.xp += TROPHEES[id].x; gagnes.push(id); sauver(); return true; }
function verifier() { for (const id in TROPHEES) { const c = TROPHEES[id].c; if (c && !D.tr[id]) { const [x, m] = c(); if (x >= m) trophee(id); } } }

/* ---------- sauvegarde ---------- */
/* deux copies se rejoignent sans rien perdre : on garde le plus avancé de chaque côté */
function fusion(x, y) {
  const r = { ...neuf(), ...x }; if (!y) return r; const mx = (p, q) => { const o = { ...p }; for (const k in q) o[k] = typeof q[k] === 'number' ? Math.max(+o[k] || 0, q[k]) : q[k] && typeof q[k] === 'object' ? mx(o[k] || {}, q[k]) : o[k] ?? q[k]; return o; };
  r.st = mx(x.st || {}, y.st || {}); r.xp = Math.max(x.xp || 0, y.xp || 0); r.spi = Math.max(x.spi || 0, y.spi || 0); r.tr = { ...(y.tr || {}), ...(x.tr || {}) }; r.vus = { ...(y.vus || {}), ...(x.vus || {}) }; r.to = { ...(x.to || {}) }; for (const k in y.to || {}) r.to[k] = (r.to[k] || 0) | y.to[k];
  const dx = x.de || {}, dy = y.de || {}; r.de = { ...((dy.d || '') > (dx.d || '') || (dy.d === dx.d && dy.f > dx.f) ? dy : dx) }; r.de.max = Math.max(dx.max || 0, dy.max || 0); if ((y.maj || 0) > (x.maj || 0)) for (const k of ['nom', 'av', 'dos', 'lieu', 'maj']) if (y[k]) r[k] = y[k]; return r;
}
function sauver() { ecrire('sortilege-profil', D); clearTimeout(tSave); tSave = setTimeout(envoyer, 1500); }
async function envoyer() { if (!base || !prete) return; if (enCours) { encore = true; return; } enCours = true; try { const s = await base.get(); if (s.exists) { D = fusion(D, JSON.parse(JSON.stringify(s.data()))); ecrire('sortilege-profil', D); } await base.set(JSON.parse(JSON.stringify(D))); } catch (e) {} enCours = false; if (encore) { encore = false; envoyer(); } }
async function brancher(claude, apres) {
  try {
    const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]); if (!db || !user) return; const id = await user.id(); if (!id) return; const ref = db.doc(`data/users/${id}/profil`), s = await ref.get(); if (!s.exists && s.metadata?.fromCache) return; base = ref; prete = true;
    if (s.exists) { const av = JSON.stringify(D); D = fusion(D, JSON.parse(JSON.stringify(s.data()))); D.st = Object.assign(neuf().st, D.st); ecrire('sortilege-profil', D); if (JSON.stringify(D) !== av) apres?.(); if (JSON.stringify(D) !== JSON.stringify(s.data())) envoyer(); } else if (D.xp || D.maj) envoyer();
  } catch (e) {}
}
/* le jour local, qui change à 4 h du matin : une soirée qui déborde reste la même journée */
const jour = (d = new Date()) => { const x = new Date(d.getTime() - 4 * 36e5); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`; };
return { get D() { return D; }, REG, garderReg, lire, ecrire, niveau, titre, ACQ, a, comment, acquis, TROPHEES, trophee, verifier, gagnes, etoiles, sauver, brancher, jour, choisir(k, v) { D[k] = v; D.maj = Date.now(); sauver(); }, nom: () => D.nom || 'Toi' };
})();
