// Le Grand Duel, les jeux télé de GRIGAMES, avec sa loge et son couloir : règles, réseau, mise en scène et interface.
// Celui qui crée la partie arbitre : son état complet (S) circule par la présence de la page,
// et son adversaire renvoie ses choix de la même façon. Un simple invité peut donc jouer.
{
/* ---------- outils ---------- */
const $ = i => document.getElementById(i);
const esc = s => String(s ?? '').replace(/[&<>"'`]/g, c => '&#' + c.charCodeAt(0) + ';');
const rid = () => Math.random().toString(36).slice(2, 10);
const rnd = a => a[Math.floor(Math.random() * a.length)];
const mix = a => a.map(x => [Math.random(), x]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
const sum = a => a.reduce((x, n) => x + (n | 0), 0);
const store = s => { // si le navigateur refuse le stockage, on garde au moins tout en mémoire le temps de la visite
  const mem = {};
  return {
    get(k) { let v = null; try { v = window[s].getItem(k); } catch {} if (v == null) v = mem[k] ?? null; try { return JSON.parse(v); } catch { return null; } },
    set(k, v) { const j = JSON.stringify(v); mem[k] = j; try { window[s].setItem(k, j); } catch {} },
    del(k) { delete mem[k]; try { window[s].removeItem(k); } catch {} }
  };
};
const loc = store('localStorage'), ses = store('sessionStorage');
const ic = d => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const I = {
  films: 'M3 9h18v11H3zM3 9l1-4 17-1v5M8 5l2 4M14 4.500l2 4.500', series: 'M3 7h18v12H3zM8 3l4 4 4-4M7 22h10', jeux: 'M7 8h10a5 5 0 0 1 0 10c-2 0-2.500-2-5-2s-3 2-5 2A5 5 0 0 1 7 8zM8 11v4M6 13h4M16 12v.1M18 14v.1',
  pop: 'M9 18V5l11-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM20 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0z', monde: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18', labo: 'M9 3h6M10 3v6L4 19a1.500 1.500 0 0 0 1.300 2h13.400A1.500 1.500 0 0 0 20 19L14 9V3M7.500 15h9',
  pie: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 12V3M12 12l7.800 4.500M12 12l-7.800 4.500', trav: 'M3 7h18v6H3zM6.5 13v7M17.5 13v7M8 7l-3.5 6M13.5 7L10 13M19 7l-3.5 6', map: 'M3.5 3.5H10V10H3.5zM14 3.5h6.5V10H14zM3.5 14H10v6.5H3.5zM14 14h6.5v6.5H14z', bac: 'M12 2l9 5v10l-9 5-9-5V7zM8.500 16L12 8l3.500 8M9.700 13.500h4.600',
  hint: 'M9 18h6M10 21h4M12 3a6 6 0 0 0-3.500 10.900c.6.5.5 1.100.5 1.600h6c0-.5-.1-1.100.5-1.600A6 6 0 0 0 12 3z', dbl: 'M4 16l5-5 3 3 8-8M15 6h5v5', lock: 'M6 11h12v9H6zM8.500 11V8a3.500 3.500 0 0 1 7 0v3', pen: 'M4 20l1-4L16 5l3 3L8 19zM13.500 7.500l3 3', steal: 'M4 8h13l-3-3M20 16H7l3 3', redo: 'M4 12a8 8 0 1 0 2.300-5.700M4 4v5h5', bet: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7.500a4.500 4.500 0 1 0 0 9 4.500 4.500 0 0 0 0-9zM12 11.400v1.200M12 3V1M21 12h2', cup: 'M7 4h10v5a5 5 0 0 1-10 0zM7 6H4c0 3 1 4.500 3.500 5M17 6h3c0 3-1 4.500-3.500 5M12 14v4M8 21h8M9 18h6', talk: 'M4 5h16v11h-8l-5 4v-4H4z', time: 'M12 4a8.500 8.500 0 1 0 0 17 8.500 8.500 0 0 0 0-17zM12 8v5l3 2M9 2h6'
};
Object.assign(I, { top: 'M3 20l6-11 4 6 2-3 6 8zM9 9V3l4 2-4 2', half: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 3v18M12 8h7.900M12 12h9M12 16h7.900', crowd: 'M5 20v-6M10 20V8M15 20v-9M20 20V5', phone: 'M6 3h4l2 5-2.500 1.500a11 11 0 0 0 5 5L16 12l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 4 5a2 2 0 0 1 2-2z', out: 'M10 4H5v16h5M14 8l4 4-4 4M18 12H9',
  star: 'M12 3l2.7 5.7 6.3.8-4.6 4.400 1.200 6.200L12 17l-5.600 3.100 1.200-6.200L3 9.500l6.300-.8z', wheel: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 3v18M4.200 7.500l15.600 9M19.800 7.500l-15.600 9', fer: 'M3 12h18M7 7l-4 5 4 5M17 7l4 5-4 5M12 7v10' });
Object.assign(I, { back: 'M11 5l-7 7 7 7M4 12h16', avant: 'M13 5l7 7-7 7M20 12H4' });
const TH = [['Films', '#cf2b3c', 'films'], ['Séries', '#7b3fc4', 'series'], ['Jeux vidéo', '#1c5fd4', 'jeux'], ['Pop culture', '#c72c82', 'pop'], ['Histoire et géo', '#b35a00', 'monde'], ['Sciences et arts', '#0c7d55', 'labo']].map(([n, c, i]) => ({ n, c, i: ic(I[i]) }));
const LV = ['Facile', 'Moyen', 'Difficile'], LEN = ['Courte', 'Normale', 'Longue'];
const TURNS = [10, 16, 22], ROUNDS = [3, 5, 7], GOAL = [20, 30, 45];
// Le Sommet : la somme en jeu à chaque marche, et les marches qui servent de palier
const LAD = [[1000, 2500, 5000, 20000, 50000, 100000, 300000, 1e6], [200, 500, 1000, 2500, 5000, 10000, 25000, 50000, 100000, 250000, 500000, 1e6], [100, 250, 500, 1000, 2000, 4000, 7500, 15000, 30000, 60000, 100000, 200000, 350000, 600000, 1e6]];
const SAFE = [[2, 5], [3, 7], [4, 9]], AB = 'ABCD';
// Musiques du Sommet : quinze niveaux de tension. Chaque marche pioche le sien, les paliers tombent toujours sur les niveaux 4 et 9.
const LVM = [[0, 2, 4, 5, 8, 9, 12, 14], [0, 2, 3, 4, 5, 6, 8, 9, 10, 12, 13, 14], [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14]], MUS = [1500, 1500, 1500, 1500, 1500, 3000, 6000, 12000, 24000, 48000, 72000, 100000, 150000, 300000, 1000000];
const lvl = (k = S.m.k) => LVM[S.m.len][Math.max(0, Math.min(S.m.N - 1, k))], lockMs = l => l < 5 ? 4400 : l === 14 ? 18e3 : 6600 + (l - 5) * 1050; // plus on monte, plus le « dernier mot » dure
// Repères calés sur les morceaux (ms) : question de rapidité, vote du public, page de pub
const FA = { from: 2300, ms: 20e3 }, FR = [200, 1900, 3300, 4700], VP = { from: 4200, ms: 9900, show: 14100 }, PB = { jin: 2600, a: 6500, b: 11700, out: 16900, end: 20400 };
const SEATED = ['lobby', 'intro', 'mfq', 'mfa', 'mfr']; // avant de s'asseoir, les candidats sont aux pupitres
const WORDS = { 100: 'Cent', 200: 'Deux cents', 250: 'Deux cent cinquante', 500: 'Cinq cents', 1000: 'Mille', 2000: 'Deux mille', 2500: 'Deux mille cinq cents', 4000: 'Quatre mille', 5000: 'Cinq mille', 7500: 'Sept mille cinq cents', 10000: 'Dix mille', 15000: 'Quinze mille', 20000: 'Vingt mille', 25000: 'Vingt-cinq mille', 30000: 'Trente mille', 50000: 'Cinquante mille', 60000: 'Soixante mille', 100000: 'Cent mille', 200000: 'Deux cent mille', 250000: 'Deux cent cinquante mille', 300000: 'Trois cent mille', 350000: 'Trois cent cinquante mille', 500000: 'Cinq cent mille', 600000: 'Six cent mille', 1000000: 'Un million d’' };
const HUSH = ['Le présentateur regarde son écran…', 'On entendrait une mouche voler…', 'Il fait durer, c’est son métier…', 'Les cœurs battent à tout rompre…', 'Toujours rien…', 'Il boit une gorgée d’eau. Vraiment ?'];
const TJ = [['Moitié-moitié', 'half', 'Retire deux mauvaises réponses'], ['Avis du public', 'crowd', 'Le public vote pour sa réponse'], ['Appel à mamie', 'phone', 'Mamie donne son avis au téléphone, sans garantie'], ['Changer de question', 'steal', 'Une autre question, du même niveau']];
const eur = n => String(n | 0).replace(/\B(?=(\d{3})+$)/g, '\u00a0') + '\u00a0€', say = n => n >= 1e6 ? 'un million d’euros' : n ? `${n | 0} euros` : 'zéro euro';
const BIC = ['films', 'monde', 'pop', 'talk'];
const DICE = 'ABCDEFGHIJLMNOPRSTUV';
const T = { intro: 40e3, pick: 25e3, theme: 5000, ask: 30e3, show: 30e3, dice: 5200, write: 120e3, heart: 45e3, vote: 75e3, mark: 3400, score: 90e3, fer: 20e3, fth: 4200, roue: 14e3, ann: 3400, epi: 35e3, bilan: 45e3, entre: 2600 };
// La Grande Soirée : longueur de chaque épreuve selon la durée choisie ; fer : questions de la finale, G : crans à parcourir
const SL = { map: [6, 8, 14], bet: [10, 15, 25], bac: [1, 2, 4], fer: [8, 10, 14], G: [7, 8, 9], min: ['environ 20 min', 'environ 30 min', 'environ 1 h'] };
const SPIN = 6600, BIL = 2600; // durée d'un tour de roue ; moment où les étoiles tombent
const COL = ['var(--c0)', 'var(--c1)']; // la couleur choisie par chaque joueur, posée par stage()
const RV = { quiz: 3200, map: 5400, vote: 6200 }; // durée des révélations, une réponse après l'autre
const DRAW = 3600, MV = '#1d0a40'; // La Mise : durée du tirage du thème, violet sombre de l'écran géant
const mtier = () => { const l = S?.q?.lvl | 0; return l > 7 ? 2 : l > 4 ? 1 : 0; }, mclimb = l => 350 + l * 150; // plus on vise haut, plus le plateau fait durer ; temps pour empiler les jetons jusqu'au niveau visé
function reelNames(q) { // les thèmes qui défilent pendant le tirage : les mêmes sur les deux écrans, et le bon pour finir
  const bp = S.set.bp?.length ? S.set.bp : [0, 1, 2, 3], pool = BETS.map((_, i) => i).filter(i => bp.includes(BETS[i].p) && i !== q.card), out = []; let r = q.card * 31 + (q.n | 0) * 7 + 3;
  for (let k = 0; k < 13 && pool.length; k++) { r = (r * 73 + 17) % 1009; out.push(BETS[pool.splice(r % pool.length, 1)[0]].n); }
  return [...out, BETS[q.card].n];
}
const MODES = {
  soir: { n: 'La Grande Soirée', i: ic(I.star), d: 'Toute une émission : trois épreuves tirées à la roue, des étoiles à gagner, et une finale inédite.', r: [['wheel', 'Trois épreuves : La Case, La Mise et le Bac barré. La roue décide de l’ordre, une épreuve après l’autre.'], ['star', 'La première rapporte 1 étoile, la deuxième 2, la troisième 3. En cas d’égalité, chacun prend les étoiles.'], ['fer', 'Pour finir, Le Bras de fer : vos étoiles vous donnent de l’avance, mais c’est la finale qui désigne qui remporte la soirée.']] },
  map: { n: 'La Case', i: ic(I.map), d: 'Douze cases à prendre, et à se voler.', r: [['map', 'À ton tour, attaque une case : libre ou déjà prise par l’autre.'], ['time', 'Vous répondez tous les deux. Si vous avez juste tous les deux, le plus rapide prend la case.'], ['cup', 'Une case vaut 1 point. Les deux cases d’un même thème font une paire : 1 point de plus. Le plus haut total gagne.']] },
  bet: { n: 'La Mise', i: ic(I.bet), d: 'Un thème, un niveau de 1 à 10 : plus c’est dur, plus ça rapporte.', r: [['bet', 'Chacun son tour : un thème tombe, tu choisis ton niveau de 1 (très facile) à 10 (pour les experts).'], ['pen', 'Bonne réponse : autant de points que ton niveau. Raté : zéro. Et quand l’autre joue, parie sur sa réponse : 1 point si tu vois juste.'], ['cup', 'Le premier à atteindre l’objectif gagne, mais l’autre a toujours droit à un dernier tour pour le dépasser.']] },
  top: { n: 'Le Sommet', i: ic(I.top), d: 'En équipe : quatre réponses, une échelle de gains, et un million tout en haut.', r: [['top', 'Vous jouez ensemble. À chaque question, l’un de vous est au fauteuil et choisit parmi quatre réponses ; l’autre lui souffle son conseil.'], ['lock', 'Pas de chrono : on valide par « C’est mon dernier mot ». Une erreur et vous retombez au dernier palier. Vous pouvez aussi vous arrêter et garder vos gains.'], ['phone', 'Quatre jokers pour toute la partie : Moitié-moitié, Avis du public, Changer de question et Appel à mamie, trente secondes au téléphone, et elle n’a pas toujours raison.']] },
  bac: { n: 'Bac barré', i: ic(I.bac), d: 'Une lettre, huit catégories absurdes, deux minutes.', r: [['bac', 'Le dé donne la lettre. Trouve une réponse pour chaque catégorie.'], ['talk', 'Les réponses sont dévoilées une par une. À toi d’accepter ou de refuser celles de l’autre.'], ['cup', 'Réponse unique : 2 points. Identique : 1 point. La dernière manche compte double.'], ['dbl', 'Des manches spéciales tombent en cours de partie : catégorie piège qui compte triple, manche éclair, lettre interdite.'], ['hint', 'Après chaque manche, donne ton coup de cœur à la réponse la plus drôle de l’autre : 1 point bonus. Et trois jokers par partie : Copieur, Coup double, Change-moi ça.']] }
};
const FER = { n: 'Le Bras de fer', i: ic(I.fer), r: [['pen', 'La même question pour vous deux, tous thèmes mélangés, et 20 secondes pour répondre.'], ['fer', 'Juste sans que l’autre trouve : tu tires le curseur de 2 crans. Juste tous les deux : 1 cran pour le plus rapide.'], ['cup', 'Amène le curseur au bout de ton côté et la soirée est à toi. Les dernières questions comptent double.']] };
const MI = k => k === 'fer' ? FER : MODES[k], cm = () => !S ? '' : S.g ? S.g.cur || 'soir' : S.set.mode; // cm : le jeu en cours, y compris dans une épreuve de la soirée
const NB = ['', 'une', 'deux', 'trois', 'quatre', 'cinq', 'six'], etl = n => `${NB[n] || n} étoile${n > 1 ? 's' : ''}`, crs = n => `${n} cran${n > 1 ? 's' : ''}`, RG = ['Première', 'Deuxième', 'Troisième'], RGL = ['première', 'deuxième', 'dernière'];
const JOK = [['Indice', 'hint', 'La première lettre et la longueur de la réponse'], ['Coup double', 'dbl', ''], ['Verrou', 'lock', '']];
const EMO = [['Bravo !', 'clap'], ['Haha !', 'laugh'], ['Trop facile', 'point'], ['Arnaque !', 'ooh'], ['Aïe…', 'flat'], ['On se dépêche ?', 'tick'], ['Par ici !', 'other'], ['Pas celle-là…', 'flat'], ['Celle-là !', 'point'], ['J’hésite…', 'tick'], ['OK, on y va !', 'pick']]; // les cinq derniers servent dans le couloir

/* ---------- comparaison des réponses ---------- */
const ART = new Set(['le', 'la', 'les', 'l', 'un', 'une', 'des', 'the']);
const ART2 = new Set([...ART, 'du', 'de', 'd', 'mon', 'ma', 'mes', 'ton', 'ta', 'tes', 'son', 'sa', 'ses', 'au', 'aux', 'leur', 'leurs', 'notre', 'nos', 'votre', 'vos']);
const NUM = { deux: 2, trois: 3, quatre: 4, cinq: 5, six: 6, sept: 7, huit: 8, neuf: 9, dix: 10, onze: 11, douze: 12, treize: 13, quatorze: 14, quinze: 15, seize: 16, vingt: 20, cent: 100 };
const ROM = { i: 1, v: 5, x: 10 };
const roman = w => { let n = 0; for (let k = 0; k < w.length; k++) n += (ROM[w[k]] < (ROM[w[k + 1]] || 0) ? -1 : 1) * ROM[w[k]]; return n; };
const flat = s => String(s ?? '').toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/œ/g, 'oe').replace(/æ/g, 'ae').replace(/&/g, ' et ').replace(/@/g, ' arobase ').replace(/[^a-z0-9]+/g, ' ').trim();
const strip = (s, set) => { const w = s.split(' '); while (w.length > 1 && set.has(w[0])) w.shift(); return w; };
const norm = s => strip(flat(s), ART).map(w => Object.hasOwn(NUM, w) ? NUM[w] : /^[ivx]{2,}$/.test(w) ? roman(w) : w).join(' ');
function lev(a, b) {
  if (Math.abs(a.length - b.length) > 3) return 9;
  let p = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) { const c = [i]; for (let j = 1; j <= b.length; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1])); p = c; }
  return p[b.length];
}
function near(u, t) {
  if (!u || !t) return false;
  if (u === t) return true;
  const cu = u.replace(/ /g, ''), ct = t.replace(/ /g, '');
  if (cu === ct) return true;
  if (/\d/.test(ct + cu)) return false;
  const L = ct.length;
  return lev(cu, ct) <= (L < 4 ? 0 : L < 8 ? 1 : L < 13 ? 2 : 3);
}
const dire = s => flat(s).replace(/^(?:(?:euh|heu|bah|ben) )*(?:je (?:dirais|pense|crois|dis) (?:que )?)?(?:(?:c est|cest|c etait|ce sont|c(?! \d)) )?/, ''); // « c'est la Belgique » vaut « la Belgique »
function right(q, txt) {
  const us = [...new Set([norm(txt), norm(dire(txt))])].filter(Boolean);
  if (!us.length || !q) return false;
  const c = [q.a, ...q.alt];
  if (q.last) c.push(q.a.split(' ').pop());
  return c.some(x => { const t = norm(x); return us.some(u => near(u, t) || (t.length > 2 && !/\d/.test(t) && u.split(' ').length <= t.split(' ').length + 2 && (' ' + u + ' ').includes(' ' + t + ' '))); });
}
const same = (a, b) => near(strip(flat(a), ART2).join(' '), strip(flat(b), ART2).join(' '));
// Contrôle automatique d'une réponse du Bac barré
function check(list, i, L) {
  const a = flat(list[i]);
  if (!a) return 'vide';
  if (strip(a, ART2)[0][0] !== L.toLowerCase()) return 'Ne commence pas par ' + L;
  const ban = S?.b?.ban; if (ban && strip(a, ART2).join(' ').includes(ban.toLowerCase())) return 'Contient la lettre ' + ban;
  for (let k = 0; k < i; k++) if (flat(list[k]) && same(list[k], list[i])) return 'Déjà utilisée plus haut';
  return '';
}
const eight = a => Array.from({ length: 8 }, (_, i) => String((a || [])[i] ?? '').slice(0, 60));
function hintOf(q) {
  const a = q.a;
  if (/^\d+$/.test(a)) return a.length > 2 ? a.slice(0, -2) + ' · ·' : `Entre ${Math.max(0, a - 2)} et ${+a + 3}`;
  if (a.length === 1) return 'Une seule lettre';
  return a.split(/([ '’-])/).map(w => w.length < 2 || ART.has(flat(w)) ? w : w[0] + '·'.repeat(w.length - 1)).join('');
}

/* ---------- tenue des joueurs ---------- */
// lk : [couleur, chapeau, lunettes, moustache, danse], des numéros dans les listes de persos.js
const okLk = l => [TEINTES, CHAPEAUX, LUNETTES, MOUSTACHES, DANSES].map((t, i) => { const v = Array.isArray(l) ? l[i] : 0; return Number.isInteger(v) && v >= 0 && v < t.length ? v : 0; }), okAv = v => Number.isInteger(v) && AVATARS[v] ? v : 0;
const lkOf = p => S?.pl?.[p]?.lk || [p, 0, 0, 0, 0], tin = p => TEINTES[lkOf(p)[0]] || TEINTES[p], WA = w => w < 0 ? { c: '#f0a800', d: '#a35d00' } : { c: tin(w)[3], d: tin(w)[4] }; // WA : l'écran géant aux couleurs d'un joueur
const guestOf = P => { const l = okLk(P.lk); l[0] = teinteLibre(l[0], S.pl[0].lk[0]); return { pid: String(P.pid).slice(0, 12), name: String(P.name || 'Adversaire').slice(0, 20), av: okAv(P.av), lk: l }; }; // ce que l'invité annonce, vérifié, et jamais la même couleur que l'hôte

/* ---------- état ---------- */
let pid = rid(), name = loc.get('gd-nom') || '', av = okAv(loc.get('gd-av') ?? Math.floor(Math.random() * AVATARS.length)), lk = okLk(loc.get('gd-look')), tab = 0, dress = false, t0 = Date.now(); // tab : le rayon ouvert dans la loge ; dress : on se change sans quitter la partie
let room = null, conn = 'wait', role = null, S = null, host = null;
let inp = { st: -1 }, mine = null, priv = {}, peers = [], offset = null, gone = 0, joined = 0, log = [], beat = 0, sentAt = 0, linkAt = 0;
const GONE = 8000, linkDown = () => !!linkAt && Date.now() - linkAt > 2500; // on ne déclare l'autre absent qu'après 8 s sans nouvelles ; linkDown : c'est ma propre liaison qui est coupée
let vol = { m: 60, f: 80, ...(loc.get('gd-vol') || {}) }, vox = { v: 60, n: '', ...(loc.get('gd-vx2') || {}) }, wantFS = false, fsT = 0;
const FS = document.documentElement, canFull = !!(FS.requestFullscreen || FS.webkitRequestFullscreen), inFS = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
let sound = loc.get('gd-son') !== false, voice = loc.get('gd-voix') === true, emo = null, emoSeen;
const me = () => role === 'guest' ? 1 : 0;
const slot = p => p === me() ? 0 : 1;
const nm = i => S?.pl?.[i]?.name || 'Adversaire';
const peerOf = id => peers.filter(p => !p.sameTab && p.presence?.pid === id).sort((a, b) => b.updatedAt - a.updatedAt)[0];
const liens = {}, sorti = id => { const q = peerOf(id); if (q) { liens[id] = q.peer.split('-')[0]; return false; } const g = liens[id] && window.SALLE?.gens().find(g => g.peer.split('-')[0] === liens[id]); return !!g && !['loge', 'couloir', 'plateau'].includes(g.lieu); }; // sorti : parti dans un grand jeu par la porte de la salle (une page rechargée, elle, repasse par la loge)
const guestPeer = () => { if (S?.bot) return bot(); const id = S?.pl?.[1]?.pid, p = id && peerOf(id); return p && p.presence.j === pid ? p : null; };
const other = () => role === 'host' ? guestPeer() : peerOf(host);
const oi = () => { const i = other()?.presence?.i; return i && S && i.st === S.st ? i : {}; };
const VER = 4, pack = () => ({ g: 2, role, pid, host, S, inp, mine, priv, log, t: Date.now() }); // VER : la version annoncée aux autres pages
const save = () => { if (!role) return; const p = pack(); if (hw) p.ou = [hw.moi.x, hw.moi.z]; ses.set('gd2', p); loc.set('gd2-' + role, p); };

/* ---------- réseau ---------- */
function wire() {
  const i = { st: inp.st };
  for (const k of ['pick', 'j', 'cnt', 'ready', 'acc', 'again', 'v', 'hint', 'sel', 'fin', 'jx', 'stop', 'o', 'oms', 'h', 'dbl', 'sw', 'cp', 'pk', 'gu', 'go']) if (inp[k] !== undefined) i[k] = inp[k];
  if (inp.done) { i.done = true; if (inp.ans !== undefined) { i.ans = String(inp.ans).slice(0, 80); i.ms = inp.ms | 0; } }
  return i;
}
function send() {
  save();
  if (!room) return;
  const h = role === 'host' && S.pl[1] && !S.bot ? JSON.parse(JSON.stringify(S)) : null;
  const p = { pid, name: name.slice(0, 20), av, lk, x: VER, w: inHall() ? hallMsg() : null, t0, h, j: role === 'guest' ? host : null, i: role ? wire() : null, b: role === 'guest' && mine ? mine : null, e: emo, r: rqMine(), k: beat }; sentAt = Date.now();
  room.presence(p).catch(() => {});
}
function pub() { if (role === 'host') { S.rev++; S.now = Date.now(); send(); } view(); }
function act(patch) { if (shown()) hold = 0; inp = { ...(inp.st === S.st ? inp : { st: S.st }), ...patch }; send(); if (role === 'host') evalHost(); view(); }
const left = () => !S?.dl ? null : S.pause != null ? S.pause : S.dl - (role === 'guest' ? Date.now() - (offset ?? 0) : Date.now());

function onPeers(list) {
  peers = list;
  if (peers.some(p => !p.isMe && p.presence?.pid === pid && p.presence.t0 < t0)) { pid = rid(); return auCouloir(''); } // l'onglet a été dupliqué : la copie devient quelqu'un d'autre
  if (role === 'guest') { const h = peerOf(host)?.presence?.h; if (h && h.pl?.[1]?.pid === pid && (!S || h.id !== S.id || h.rev !== S.rev)) take(h); }
  if (hw) hallGens();
  if (!inHall()) { const e = other()?.presence?.e; if (e && e.n !== emoSeen) { if (emoSeen !== undefined && EMO[e.k]) bubble(1, e.k); emoSeen = e.n; } else if (!e && emoSeen === undefined && other()) emoSeen = 0; }
  rqSync(); evalHost(); if (inHall()) hw.vue = true; else view();
}
function take(h) {
  const d = Date.now() - h.now, old = S;
  offset = offset === null ? d : Math.min(offset, d);
  S = h; h.pl?.forEach((x, i) => { if (x) x.lk = x.lk ? okLk(x.lk) : [i, 0, 0, 0, 0]; });
  if (inp.st !== S.st) inp = { st: S.st };
  if ((old?.st !== S.st || old?.id !== S.id) && !(hw && old?.ph === 'lobby' && S.ph === 'lobby')) direct(!old && S.ph !== 'lobby'); // en couloir, se mettre à deux ne change rien à la scène
  save();
}

/* ---------- arbitre (chez celui qui crée la partie) ---------- */
const introMs = () => S.m ? 80e3 : T.intro, el = () => S?.dl ? Math.max(0, (S.du | 0) - left()) : 1e9; // temps écoulé dans l'étape
function step(ph, ms) { S.st++; S.ph = ph; S.du = ms | 0; S.dl = ms ? Date.now() + ms : 0; S.pause = null; inp = { st: S.st }; direct(); pub(); }
function start() {
  S.first = S.first === undefined ? Math.round(Math.random()) : 1 - S.first;
  delete S.q; delete S.b; delete S.m; delete S.w; delete S.g; S.id = rid(); log = [];
  const { mode, len } = S.set;
  if (mode === 'soir') { const L = S.bot ? ['map', 'bet'] : ['map', 'bet', 'bac']; S.sx = stats(); S.g = { k: -1, n: L.length, left: mix(L), cur: '', st: [0, 0], res: [] }; }
  else deal(mode, { map: TURNS, bet: GOAL, bac: ROUNDS }[mode]?.[len]);
  S.bis = mode; step('intro', introMs());
}
const stats = () => [0, 1].map(() => ({ n: 0, ok: 0, ms: 0, vol: 0, uni: 0, non: 0 }));
function deal(mode, N) { // N : tours de La Case, points à atteindre dans La Mise, ou manches du Bac
  const { len, jok } = S.set, j = jok ? 1 : 0; S.sx = stats();
  if (mode === 'bac') S.b = { r: 0, N, won: [0, 0], pts: [0, 0], used: '', cats: [], jk: [[j, j, j], [j, j, j]], bag: [] }; // jokers : Copieur, Coup double, Change-moi ça
  else if (mode === 'top') S.m = { N: LAD[len].length, len, k: 0, cand: S.bot ? 0 : S.first, jk: [j, j, j, j], used: [], ju: 0, bis: S.bis === 'top' };
  else S.q = { kind: mode, turn: S.first, n: 0, jk: [[j, j, j], [j, j, j]], ...(mode === 'bet' ? { T: N, pts: [0, 0], used: [], card: 0, lvl: 0, gain: 0 } : { bt: mix([0, 1, 2, 3, 4, 5, 0, 1, 2, 3, 4, 5]), own: Array(12).fill(-1), lk: Array(12).fill(0), left: N, N, ext: 0 }) };
}
/* La Grande Soirée : g.k l'épreuve en cours (-1 avant la première), g.left celles qui restent, g.st les étoiles, g.res les résultats */
function wheel() { // la prochaine épreuve : celui qui est mené lance la roue
  const g = S.g; delete S.q; delete S.b; delete S.w; g.k++; g.cur = ''; if (g.left.length < 2) return spin();
  g.wh = g.left; g.by = g.st[0] === g.st[1] ? S.first : +(g.st[0] > g.st[1]); step('roue', T.roue);
}
function spin() {
  const g = S.g, n = g.left.length, j = Math.floor(Math.random() * n), th = Math.PI / 6; g.cur = g.left[j]; g.left = g.left.filter((_, i) => i !== j);
  if (n < 2) { g.wh = null; return step('tour', T.ann + 900); }
  const i = j + n * Math.floor(Math.random() * 12 / n), a = -Math.PI / 2 - (i + .2 + Math.random() * .6) * th; g.to = +(a + Math.PI * 2 * (5 + Math.floor(Math.random() * 2))).toFixed(3); step('tour', SPIN + T.ann);
}
function epreuve() { S.first = 1 - S.first; deal(S.g.cur, SL[S.g.cur][S.set.len]); step('intro', T.epi); }
function bilan(w) { // fin d'une épreuve : les étoiles, puis un trophée gardé pour le récapitulatif
  const g = S.g, v = g.k + 1, q = S.q, b = S.b; [0, 1].forEach(p => { if (w === p || w < 0) g.st[p] += v; }); const t = trophies()[0];
  g.res.push({ m: g.cur, w, s: b ? b.won[0] !== b.won[1] && b.N > 1 ? [...b.won, 1] : [...b.pts, 0] : [0, 1].map(p => q.kind === 'bet' ? q.pts[p] : mapPts(q.own, q.bt, p)), t: t ? [t.p, t.t, t.d] : null }); step('bilan', T.bilan);
}
function finale() { // Le Bras de fer : q.pos est l'avance du premier joueur, en crans
  const g = S.g, d = g.st[0] - g.st[1], a = Math.sign(d) * Math.min(3, Math.ceil(Math.abs(d) / 2)), L = S.set.len; delete S.b; delete S.w; g.k++; g.cur = 'fer'; S.first = 1 - S.first; S.sx = stats();
  S.q = { kind: 'fer', turn: S.first, n: 0, N: SL.fer[L], G: SL.G[L], pos: a, a0: a, jk: [[0, 0, 0], [0, 0, 0]], bag: [], th: 0, gets: [], who: -1, mv: 0, gain: 0, x2: 0 }; step('intro', T.epi);
}
function tirer() { // la question suivante de la finale, ou la fin
  const q = S.q; if (Math.abs(q.pos) >= q.G || (q.n >= q.N && q.pos)) return end(q.pos > 0 ? 0 : 1);
  if (!q.bag.length) { q.bag = mix([0, 1, 2, 3, 4, 5]); if (q.bag[5] === q.th) q.bag.reverse(); }
  const t = q.bag.pop(), n = q.n + 1; Object.assign(q, { n, th: t, lv: S.set.lv, i: draw(t, S.set.lv), turn: n % 2 ? S.first : 1 - S.first, j: 0, ans: null, ok: null, raw: null, ms: [0, 0], hint: [0, 0], who: -1, gets: [], dbl: -1, pr: -1, mv: 0, gain: 0, x2: n > Math.ceil(q.N * 2 / 3) ? 1 : 0 });
  step('theme', T.fth);
}
const ferNow = () => { const q = S.q; return Math.max(-q.G, Math.min(q.G, q.pos + (S.ph === 'show' && shown() ? q.mv : 0))); }, mine2 = v => me() ? -v : v; // où est le curseur ; mine2 : vu de mon côté
const askMs = () => S?.q?.kind === 'fer' ? T.fer : T.ask, dbR = b => b.r === b.N && b.N > 2; // dbR : manche du Bac qui compte double (jamais quand il n'y en a qu'une ou deux)
// La Case : chaque thème a deux cases. Tenir les deux fait une paire, qui vaut 1 point de plus.
const duos = (own, bt, p) => [0, 1, 2, 3, 4, 5].filter(t => bt.every((x, c) => x !== t || own[c] === p));
const mapPts = (own, bt, p) => own.filter(x => x === p).length + duos(own, bt, p).length;
// La Mise : pendant que l'un répond, l'autre parie sur sa réussite. Pas de pari sur le tout dernier tour, qui décide de la partie.
const lastGo = q => q.turn !== S.first && q.pts[S.first] >= q.T, canPar = q => q?.kind === 'bet' && S.set.par !== false && !lastGo(q), parOK = q => q.kind === 'bet' && (q.pr === 0 || q.pr === 1) && +!!q.raw?.[q.turn] === q.pr;
const canHit = c => S.q.own[c] !== S.q.turn && !S.q.lk[c];
function draw(t, d) {
  const seen = loc.get('gd-vu') || {}, k = t + '-' + d, all = Q[t][d].map((_, i) => i);
  let s = seen[k] || [], rest = all.filter(i => !s.includes(i));
  if (!rest.length) { s = s.slice(-6); rest = all.filter(i => !s.includes(i)); }
  const i = rnd(rest); seen[k] = [...s, i]; loc.set('gd-vu', seen);
  return i;
}
function turn() { // qui joue, et quoi
  const q = S.q;
  if (q.kind === 'map') { if (!q.bt.some((_, c) => canHit(c))) q.turn = 1 - q.turn; if (!q.bt.some((_, c) => canHit(c))) return finishMap(); return step('pick', T.pick); }
  if (q.kind === 'bet') { // un nouveau thème à chaque tour, jamais deux fois dans la partie
    const bp = S.set.bp?.length ? S.set.bp : [0, 1, 2, 3], all = BETS.map((_, i) => i).filter(i => bp.includes(BETS[i].p));
    let seen = loc.get('gd-mise') || [], rest = all.filter(i => !q.used.includes(i));
    if (!rest.length) { q.used = []; rest = all; }
    let fresh = rest.filter(i => !seen.includes(i));
    if (!fresh.length) { seen = seen.filter(i => !all.includes(i)); fresh = rest; }
    q.card = rnd(fresh); q.used.push(q.card); q.th = BETS[q.card].p; loc.set('gd-mise', [...seen, q.card]);
    q.vr = 0; // la question elle-même est tirée quand le niveau est choisi, voir bpick
    return step('pick', T.pick + DRAW);
  }
}
function ask(x, j) {
  const q = S.q, p = q.turn, use = (j === 1 || j === 2) && q.jk[p][j] ? j : 0, base = { n: q.n + 1, j: use, ans: null, ok: null, raw: null, ms: [0, 0], hint: [0, 0], who: -1, gets: [], dbl: -1, pr: -1 };
  if (use) q.jk[p][use] = 0;
  if (q.kind === 'bet') { Object.assign(q, base, { lvl: x, lv: 0, i: 0, gain: 0, vr: bpick(q.card, x) }); return step('ask', T.ask + mclimb(x)); }
  const t = q.bt[x]; Object.assign(q, base, { cell: x, th: t, lv: S.set.lv, i: draw(t, S.set.lv) });
  if (use === 1) { const c = q.bt.map((_, k) => k).filter(k => k !== x && canHit(k)); q.dbl = c.length ? rnd(c) : -1; }
  step('theme', T.theme); // La Case : le présentateur annonce d'abord la case et son thème, la question vient après
}
function outcome() {
  const q = S.q, t = q.turn, g = [];
  let w = -1;
  if (q.kind !== 'bet') {
    const ms = [0, 1].map(p => q.ok[p] ? q.ms[p] + (q.raw[p] ? 0 : 1e7) : Infinity);
    w = !q.ok[0] && !q.ok[1] ? -1 : ms[0] <= ms[1] ? 0 : 1;
    if (q.kind === 'fer') { q.gain = w < 0 ? 0 : (q.ok[0] && q.ok[1] ? 1 : 2) * (q.x2 ? 2 : 1); q.mv = w ? -q.gain : q.gain; if (w < 0) q.mv = 0; }
    else if (w >= 0 && q.own[q.cell] !== w) g.push(q.cell);
    if (q.kind === 'map' && w === t && q.dbl >= 0) g.push(q.dbl);
  } else { if (q.ok[t]) w = t; q.gain = w === t ? q.lvl * (q.j === 1 ? 2 : 1) : 0; }
  q.who = w; q.gets = g;
}
function finishMap() {
  const q = S.q, n = [0, 1].map(p => mapPts(q.own, q.bt, p));
  if (n[0] === n[1] && q.ext < 4 && q.bt.some((_, c) => canHit(c) || (q.own[c] === q.turn && !q.lk[c]))) { q.ext++; q.left = 1; return step('pick', T.pick); }
  end(n[0] === n[1] ? -1 : +(n[1] > n[0]));
}
function commit() {
  const q = S.q;
  (q.kind !== 'bet' ? [0, 1] : [q.turn]).forEach(p => { const x = S.sx[p]; x.n++; if (q.ok[p]) { x.ok++; x.ms += q.ms[p]; } });
  if (q.who >= 0 && q.who !== q.turn && q.gets.length) S.sx[q.who].vol++;
  if (q.kind === 'fer') { q.pos = Math.max(-q.G, Math.min(q.G, q.pos + q.mv)); if (q.who >= 0) S.sx[q.who].cr = (S.sx[q.who].cr | 0) + q.gain; q.mv = 0; return tirer(); }
  if (q.kind === 'map') {
    q.gets.forEach(c => q.own[c] = q.who);
    if (q.j === 2 && q.who === q.turn) q.lk[q.cell] = 1;
    q.left--; q.turn = 1 - q.turn;
    if (q.left <= 0 || q.own.every(x => x === q.own[0] && x >= 0)) return finishMap();
  } else {
    const p = q.turn, o = 1 - p, hit = q.who === p, x = S.sx[p]; if (parOK(q)) { q.pts[o]++; S.sx[o].par = (S.sx[o].par | 0) + 1; }
    if (hit) { q.pts[p] += q.gain; x.top = Math.max(x.top | 0, q.lvl); } x.lvs = (x.lvs | 0) + q.lvl;
    if (hit || q.j !== 2) { // Seconde chance : on rejoue après un raté
      q.turn = o; const a = q.pts[S.first], b = q.pts[1 - S.first];
      // tour complet : on compare. Sinon, on s'arrête tout de suite si le second ne peut plus revenir
      if (o === S.first ? Math.max(a, b) >= q.T && a !== b : a >= q.T && a - b > (q.jk[o][1] ? 20 : 10)) return end(+(q.pts[1] > q.pts[0]));
    }
  }
  turn();
}
function end(w) { S.w = w; if (S.g && S.g.cur !== 'fer') return bilan(w); if (w >= 0) S.wins[w]++; step('end'); }

/* Le Sommet : une seule échelle pour l'équipe */
const tier = k => Math.min(4, Math.floor(k * 5 / S.m.N));
const tq = () => { const m = S?.m, x = m && SOMMET[m.t]?.[m.i]; return x ? { q: x.q, o: m.ord.map(i => x.o[i]), ok: m.ord.indexOf(0) } : null; };
const bank = k => { const m = S.m, s = SAFE[m.len].filter(i => i < k).pop(); return s === undefined ? 0 : LAD[m.len][s]; }; // ce qui reste acquis si on tombe à la marche k
const seen4 = () => [0, 1, 2, 3].filter(i => !S.m.hid.includes(i));
function topDraw() { // une question du bon niveau, pas vue récemment sur cet appareil
  const m = S.m, t = tier(m.k), seen = loc.get('gd-som') || {}, free = s => SOMMET[t].map((_, i) => i).filter(i => !s.includes(i) && !m.used.includes(t + '-' + i));
  let s = seen[t] || [], rest = free(s);
  if (!rest.length) { s = s.slice(-8); rest = free(s); }
  const i = rnd(rest.length ? rest : SOMMET[t].map((_, k) => k)); seen[t] = [...s, i]; loc.set('gd-som', seen); m.used.push(t + '-' + i);
  Object.assign(m, { t, i, ord: mix([0, 1, 2, 3]), hid: [], poll: null, call: null, sel: -1, ok: null, res: '', gain: 0, re: 0, jx: -1, back: 0 });
}
function fast() { // question de rapidité : le plus rapide à tout remettre dans l'ordre prend le fauteuil
  let seen = loc.get('gd-rap') || []; const all = RAPIDE.map((_, i) => i); let rest = all.filter(i => !seen.includes(i)); if (!rest.length) { seen = seen.slice(-5); rest = all.filter(i => !seen.includes(i)); }
  const i = rnd(rest); loc.set('gd-rap', [...seen, i]); let ord; do ord = mix([0, 1, 2, 3]); while (ord.join('') === '0123');
  S.m.f = { i, ord, o: ['', ''], t: [0, 0], ok: [0, 0], w: -1 }; step('mfq', 3500 + RAPIDE[i].q.length * 45);
}
const seatUp = () => step('mseat', 8900), pyramid = () => step('mpyr', 14400 + (S.set.jok ? 6800 : 600));
function fastEnd(X) {
  const f = S.m.f; f.o = X.map(x => { const o = String(x.o ?? ''); return /^[0-3]{4}$/.test(o) && new Set(o).size === 4 ? o : ''; }); f.t = X.map((x, p) => f.o[p] ? Math.max(1, Math.min(FA.from + FA.ms, x.oms | 0)) : 0);
  f.ok = f.o.map(o => o && [...o].every((c, n) => f.ord[+c] === n) ? 1 : 0); f.w = f.ok[0] && f.ok[1] ? +(f.t[1] < f.t[0]) : f.ok[0] ? 0 : f.ok[1] ? 1 : -1;
  if (f.w >= 0 && !S.bot) S.m.cand = f.w; step('mfr', f.w < 0 ? 12e3 : 18e3);
}
function adBreak() { // deux fausses pubs, pas vues récemment sur cet appareil
  let seen = loc.get('gd-ads') || []; const all = ADS.map((_, i) => i); let rest = all.filter(i => !seen.includes(i)); if (rest.length < 2) { seen = []; rest = all; }
  S.m.ad = mix(rest).slice(0, 2); S.m.pb = 1; loc.set('gd-ads', [...seen, ...S.m.ad]); step('mpub', PB.end);
}
const callText = (pick, sure) => { // Mamie décroche : sûre d'elle, ou pas du tout
  const x = tq(), L = AB[pick], a = `la ${L}, ${x.o[pick]}`; return rnd(sure ? [
    `Allô ? Ah, celle-là, je la connais ! Pour moi c’est ${a}. Fonce, c’est la ${L}.`, `Oui allô ! Facile : ${a}. J’en mettrais ma main à couper. Réponse ${L}.`,
    `Allô mon lapin ? Attends, je baisse la télé… C’est ${a} ! Je l’ai lu chez le dentiste. Réponse ${L}.`, `Ah, enfin une question facile ! C’est ${a}. Et mange un peu, on te voit les os. Réponse ${L}.`,
    `Allô ? Je regardais justement l’émission ! C’est ${a}, j’ai déjà crié la réponse au chat. La ${L}.`
  ] : [
    `Allô ? Aïe, tu me poses une colle… Je dirais ${a}, mais ne mise pas ta maison dessus. Plutôt la ${L}.`, `Oh là… Franchement j’hésite. Mon instinct me dit ${a}, sans aucune garantie. Disons la ${L}.`,
    `Allô, qui ça ? Ah, c’est toi ! Alors… ${a} ? Ton grand-père dit non, mais il se trompe toujours. La ${L}.`, `Attends, je mets mes lunettes… Bon, au téléphone, ça ne sert à rien. Je crois que c’est ${a}. La ${L}, sans promettre.`,
    `Ouh, de mon temps, on ne demandait pas ça… Je dirais ${a}. Si c’est faux, je n’ai jamais décroché. La ${L}.`
  ]);
};
function topJoker(j) {
  const m = S.m, x = tq(), vis = seen4(), wrong = vis.filter(i => i !== x.ok); m.jk[j] = 0; m.ju++;
  if (j === 3) { topDraw(); m.jx = 3; return step('mj', 2800); }
  m.jx = j;
  if (j === 0) m.hid = [...m.hid, ...mix(wrong).slice(0, 2)];
  if (j === 1) { // le public a plutôt raison, de moins en moins quand la question se corse
    const good = Math.min(92, Math.max(14, [72, 62, 52, 42, 34][m.t] + Math.round((Math.random() - .5) * 30) + (vis.length === 2 ? 12 : 0))), r = wrong.map(() => .25 + Math.random()), R = r.reduce((a, b) => a + b, 0), p = [0, 0, 0, 0];
    let rest = 100 - good; wrong.forEach((i, n) => { const v = n === wrong.length - 1 ? rest : Math.min(rest, Math.round((100 - good) * r[n] / R)); p[i] = v; rest -= v; }); p[x.ok] = good; m.poll = p;
  }
  if (j === 2) { // Mamie a souvent raison, mais pas toujours : c'est la règle de ce joker
    const good = Math.random() < [.92, .85, .75, .65, .55][m.t] || !wrong.length;
    priv.call = { pick: good ? x.ok : rnd(wrong), sure: Math.random() < (good ? .7 : .3) }; m.call = { st: 'ring' }; sonne();
  }
  step('mj', [HF.end, 17400, 40e3][j]);
}
function callDone() { const m = S.m, c = priv.call || { pick: tq().ok, sure: true }; m.call = { st: 'ok', pick: c.pick, txt: callText(c.pick, c.sure) };
  const x = tq(); m.A = +Math.min(15, 3 + (x.q.length + seen4().reduce((n, i) => n + x.o[i].length + 6, 0)) * .06).toFixed(1); step('mtalk', m.A * 1000 + 31600); } // A : le temps de lire la question, puis 30 secondes de chrono
async function sonne() { // ça sonne, puis elle décroche
  const m = S.m, key = S.id + S.st; await new Promise(r => setTimeout(r, 6300)); if (S && S.m === m && S.id + S.st === key && S.ph === 'mj' && m.call?.st === 'ring') callDone();
}

/* Bac barré */
function round() {
  const b = S.b; b.r++; b.L = rnd([...DICE].filter(c => !b.used.includes(c))); b.used += b.L;
  b.sp = 0; if (b.r > 1 && (b.r % 2 === 0 || Math.random() < .25)) { if (!b.bag?.length) { b.bag = mix([1, 2, 3]); if (b.bag[2] === b.lsp) b.bag.reverse(); } b.sp = b.lsp = b.bag.pop(); } // manche spéciale : 1 catégorie piège, 2 éclair, 3 lettre interdite
  const n = b.sp === 2 ? 5 : 8, packs = bpacks(), seen = loc.get('gd-cat') || [], out = [];
  for (let k = 0, o = Math.floor(Math.random() * 4); out.length < n; k++) {
    const p = packs[(k + o) % packs.length], all = PACKS[p].l.map((_, i) => p * 100 + i).filter(c => !out.includes(c));
    const fresh = all.filter(c => !seen.includes(c)), c = rnd(fresh.length ? fresh : all);
    if (!fresh.length) for (const x of all) { const at = seen.indexOf(x); if (at >= 0) seen.splice(at, 1); }
    out.push(c); seen.push(c);
  }
  loc.set('gd-cat', seen);
  Object.assign(b, { cats: mix(out), a0: null, sc: [[], []], kd: [[], []], c: 0, why: {}, note: '', stop: 0, plea: 0, man: 0, trap: b.sp === 1 ? Math.floor(Math.random() * n) : -1, ban: b.sp === 3 ? rnd([...'AIORSTNLU'].filter(c => c !== b.L)) : '', dbl: [-1, -1], pk: [null, null], cq: 0, sws: [], hc: [-1, -1], bon: [0, 0] });
  step('dice', T.dice + (b.sp ? 3400 : 0));
}
const bpacks = () => { const p = (S.set.packs || []).filter(i => PACKS[i]); return p.length ? p : PACKS.map((_, i) => i); };
function swapCat(i) { // Change-moi ça : une autre catégorie, jamais vue dans la manche
  const b = S.b, seen = loc.get('gd-cat') || [], all = bpacks().flatMap(p => PACKS[p].l.map((_, k) => p * 100 + k)).filter(c => !b.cats.includes(c)), fresh = all.filter(c => !seen.includes(c)), c = rnd(fresh.length ? fresh : all);
  if (c === undefined) return false; b.cats[i] = c; loc.set('gd-cat', [...seen, c]); return true;
}
const peekOf = list => { const a = eight(list), k = a.map((x, i) => flat(x) && i < S.b.cats.length ? i : -1).filter(i => i >= 0), c = rnd(k); return k.length ? { c, a: a[c] } : null; }; // Copieur : une réponse déjà écrite, au hasard
const ansOf = p => eight(p === 0 ? S.b.a0 : role === 'host' ? priv.ga : mine?.g === S.id && mine.r === S.b.r ? mine.a : []);
const autoV = p => check(ansOf(p), S.b.c, S.b.L) ? 0 : 1;
const votes = () => { const x = [inp.st === S.st ? inp : {}, oi()]; if (me()) x.reverse(); return [0, 1].map(p => x[1 - p].v === 0 || x[1 - p].v === 1 ? x[1 - p].v : autoV(p)); };
function category(c) {
  const b = S.b; b.c = c; b.plea = 0; b.why = {}; b.note = '';
  if (!flat(ansOf(0)[c]) && !flat(ansOf(1)[c])) return mark([0, 0]);
  step('vote', T.vote);
}
function mark(v) {
  const b = S.b, c = b.c, A = [ansOf(0)[c], ansOf(1)[c]], both = v[0] && v[1] && same(A[0], A[1]);
  for (const p of [0, 1]) { const k = v[p] && flat(A[p]) ? both ? 1 : 2 : 0; b.kd[p][c] = k; b.sc[p][c] = k * (c === b.trap ? 3 : 1) * (b.dbl[p] === c ? 2 : 1); } // la catégorie piège compte triple, le Coup double double
  step('mark', T.mark);
}
function endRound() { // avant le score, chacun donne son coup de cœur à une réponse de l'autre
  if ([0, 1].some(p => ansOf(p).some(flat))) return step('heart', T.heart);
  tally();
}
function tally() {
  const b = S.b, s = [0, 1].map(p => sum(b.sc[p]) + (b.bon[p] | 0)), w = dbR(b) ? 2 : 1;
  s.forEach((n, p) => { b.pts[p] += n; S.sx[p].cdc = (S.sx[p].cdc | 0) + (b.bon[p] | 0); S.sx[p].uni += b.kd[p].filter(x => x === 2).length; S.sx[p].n += b.cats.length; S.sx[p].ok += b.sc[p].filter(Boolean).length; if (n >= s[1 - p] && n > 0) b.won[p] += w; });
  step('score', T.score);
}

/* Adversaire automatique pour l'entraînement */
let bt = { st: -1 };
function bot() {
  const now = Date.now();
  if (bt.st !== S.st || bt.id !== S.id) bt = { id: S.id, st: S.st, t: now, w: Math.random(), i: { st: S.st }, b: bt.b, a: null, adv: bt.adv };
  const e = now - bt.t, i = bt.i, q = S.q, b = S.b;
  switch (S.ph) {
    case 'intro': case 'bilan': case 'score': case 'mark': case 'mres': case 'mfr': case 'mseat': case 'mpyr': case 'mpub': if (inp.ready) i.ready = true; break;
    case 'mfa': if (e > FA.from + 4500 + bt.w * 13000 && !i.o) { const f = S.m.f; i.o = (bt.w * 97 % 1 < .55 ? [0, 1, 2, 3] : mix([0, 1, 2, 3])).map(n => f.ord.indexOf(n)).join(''); i.oms = e; } break;
    case 'roue': if (S.g.by === 1 && e > 2600) i.go = 1; break;
    case 'pick': if (q.turn !== 1) break;
      if (q.kind === 'bet') { if (e > 3200 + DRAW) i.pick ??= 2 + Math.floor(bt.w * 7); break; }
      if (e > 2600 && i.pick === undefined) {
        const c = q.bt.map((_, k) => k).filter(canHit), his = c.filter(k => q.own[k] === 0), pair = c.filter(k => q.bt.some((t, n) => n !== k && t === q.bt[k] && q.own[n] >= 0 && (q.own[n] === 1 || q.own[k] === 0))); i.pick = rnd(pair.length && bt.w * 7 % 1 < .5 ? pair : his.length && bt.w < .55 ? his : c); /* il cherche à faire ses paires et à casser les tiennes */
        if (bt.w > .8 && q.n > 3) i.j = q.jk[1][1] ? 1 : q.jk[1][2] ? 2 : undefined;
      } break;
    case 'ask': if (q.kind === 'bet' && q.turn === 0 && i.gu === undefined && e > 3500 + mclimb(q.lvl)) i.gu = bt.w < 1 - q.lvl * .09 ? 1 : 0;
      if (!i.done && (q.kind !== 'bet' || q.turn === 1) && e > (q.kind === 'fer' ? 4500 + bt.w * 11000 : 5000 + bt.w * 13000)) {
      const bet = q.kind === 'bet', L = bet ? bq(q) : Q[q.th][q.lv], at = bet ? q.lvl - 1 : q.i, ok = Math.random() < (bet ? .98 - q.lvl * .075 : [.72, .58, .45][S.set.lv]);
      Object.assign(i, { done: true, ms: e, ans: ok ? L[at].a : Math.random() < .25 ? '' : rnd(L.filter((_, k) => k !== at)).a });
    } break;
    case 'mq': if (rvCount() > 3 && (S.m.re ? e : performance.now() - rvAt) > 4500 + bt.w * 5000 && i.sel === undefined) { // L'Ordi souffle un conseil, de moins en moins fiable
      const m = S.m, x = tq(), key = m.t + '-' + m.i, vis = seen4();
      if (bt.adv?.k !== key) bt.adv = { k: key, s: Math.random() < [.9, .8, .68, .55, .42][m.t] ? x.ok : rnd([0, 1, 2, 3].filter(k => k !== x.ok)) };
      i.sel = vis.includes(bt.adv.s) ? bt.adv.s : rnd(vis);
    } break;
    case 'show': if (e > (q?.kind === 'bet' ? rev() + 1300 : 4500)) i.ready = true; break;
    case 'write':
      if (Array.isArray(bt.a)) { b.sws.forEach(([k]) => { bt.a[k] = ''; }); for (let k = b.cats.length; k < 8; k++) bt.a[k] = ''; const n = bt.a.filter(x => flat(x)).length; i.cnt = Math.min(n, Math.floor(e / (S.du > 60e3 ? 7000 : 4500))); if (inp.done && e > 4000 || e > (S.du || T.write) * .7) { i.cnt = n; i.done = true; bt.b = { g: S.id, r: b.r, a: bt.a }; } }
      break;
    case 'vote': if (e > RV.vote + 400) { i.v = autoV(0); i.ready = true; } break;
    case 'heart': if (e > 3500) { if (i.h === undefined) { const k = ansOf(0).map((a, n) => flat(a) && n < b.cats.length ? n : -1).filter(n => n >= 0); i.h = k.length ? rnd(k) : -1; } i.ready = true; } break;
    case 'end': i.again = !!inp.again; break;
  }
  return { presence: { pid: 'bot', name: nm(1), j: pid, i, b: bt.b }, updatedAt: now };
}

function evalHost() {
  if (role !== 'host' || !S) return; if (S.ph === 'lobby') return inHall() && paire();
  const now = Date.now(), g = guestPeer(), off = !S.bot && linkDown(); if (g && S.pl[1]) sorti(S.pl[1].pid);
  if (!g || off) {
    const P = !g && !off && S.pl[1] && (peerOf(S.pl[1].pid) || sorti(S.pl[1].pid)); if (P && S.ph !== 'end') { if (!evalHost.p) evalHost.p = now; else if (now - evalHost.p > 1500) { evalHost.p = 0; return auCouloir(`${nm(1)} a quitté la partie.`); } } else evalHost.p = 0; // toujours dans le salon, mais plus dans la partie
    if (S.pl[1]) {
      if (!gone) gone = now;
      else if (off || now - gone > GONE) {
        if (S.pause == null) { S.pause = S.dl ? Math.max(3000, S.dl - now) : 0; pub(); }
      }
    }
    return;
  }
  gone = 0; evalHost.p = 0;
  if (S.pause != null) { if (S.dl) S.dl = now + S.pause; S.pause = null; return pub(); }
  const X = [inp.st === S.st ? inp : {}, oi()], over = S.dl && now > S.dl, late = S.dl && now > S.dl + 2000, q = S.q, b = S.b;
  const both = k => X[0][k] && X[1][k];
  switch (S.ph) {
    case 'entre': if (over) start(); break;
    case 'intro': if (both('ready') || over) { if (S.g && S.g.k < 0) wheel(); else if (q?.kind === 'fer') tirer(); else if (b) round(); else if (S.m) S.set.rap === false ? seatUp() : fast(); else turn(); } break;
    case 'roue': if (X[S.g.by].go || over) spin(); break;
    case 'tour': if (over) epreuve(); break;
    case 'bilan': if (both('ready') || over) { if (S.g.left.length) wheel(); else finale(); } break;
    case 'mfq': if (over) step('mfa', FA.from + FA.ms); break;
    case 'mfa': { const d = p => String(X[p].o ?? '').length === 4; if ((d(0) && d(1)) || (S.dl && now > S.dl + 1200)) fastEnd(X); break; }
    case 'mfr': if (both('ready') || over) seatUp(); break;
    case 'mseat': if (both('ready') || over) { if (S.m.bis) { topDraw(); step('mq'); } else pyramid(); } break;
    case 'mpyr': if (both('ready') || over) { topDraw(); step('mq'); } break;
    case 'mpub': if (both('ready') || over) { S.m.back = 1; step('mlock', 6200); } break;
    case 'pick': {
      const x = X[q.turn].pick, ok = k => Number.isInteger(k) && (q.kind === 'bet' ? k >= 1 && k <= 10 : k >= 0 && k < 12 && canHit(k));
      if (ok(x)) ask(x, X[q.turn].j);
      else if (late) ask(q.kind === 'bet' ? 3 : rnd([...Array(12).keys()].filter(ok)), 0);
      break;
    }
    case 'theme': if (over) step('ask', askMs()); break;
    case 'ask': {
      let ch = false; const plays = p => q.kind !== 'bet' || p === q.turn; // dans La Mise, seul le joueur du tour répond
      [0, 1].forEach(p => { if (X[p].hint && q.jk[p][0] && !q.hint[p] && plays(p)) { q.jk[p][0] = 0; q.hint[p] = 1; ch = true; } });
      if ((q.kind !== 'bet' ? both('done') : X[q.turn].done) || late) {
        q.ans = X.map((x, p) => plays(p) ? String(x.ans ?? '').slice(0, 80) : ''); q.ms = X.map(x => Math.min(askMs(), Math.max(0, x.ms | 0)) || askMs());
        q.raw = q.ans.map(a => right(qq(), a)); q.ok = [...q.raw]; { const g = X[1 - q.turn].gu; q.pr = canPar(q) && (g === 0 || g === 1) ? g : -1; } outcome(); step('show', T.show);
      } else if (ch) pub();
      break;
    }
    case 'show': {
      const ok = [q.raw[0] || !!(q.ans[0] && X[1].acc), q.raw[1] || !!(q.ans[1] && X[0].acc)];
      if (ok.join() !== q.ok.join()) { q.ok = ok; outcome(); pub(); }
      if (both('ready') || over) commit();
      break;
    }
    case 'dice': if (over) step('write', b.sp === 2 ? 45e3 : T.write); break;
    case 'write':
      if (both('done') || late) {
        const m = g.presence.b; b.a0 = eight(inp.a); priv.ga = eight(m && m.g === S.id && m.r === b.r ? m.a : []);
        b.dbl = [0, 1].map(p => { const d = X[p].dbl; return b.jk[p][1] && Number.isInteger(d) && d >= 0 && d < b.cats.length && flat((p ? priv.ga : b.a0)[d]) ? d : -1; }); b.dbl.forEach((d, p) => { if (d >= 0) b.jk[p][1] = 0; }); // Coup double : la case choisie pendant l'écriture
        category(0); break;
      }
      { // jokers joués pendant l'écriture
        let ch = false; const free = !X[0].done && !X[1].done;
        for (const p of [0, 1]) {
          const x = X[p];
          if (free && b.jk[p][2] && Number.isInteger(x.sw) && x.sw >= 1 && x.sw <= b.cats.length && swapCat(x.sw - 1)) { b.jk[p][2] = 0; b.sws.push([x.sw - 1, p]); ch = true; }
          if (x.cp && b.jk[p][0] && !b.pk[p]) { // Copieur : la réponse vient de l'écran de l'autre
            let src = null;
            if (p) src = peekOf(inp.st === S.st ? inp.a : []); else if (S.bot) src = Array.isArray(bt.a) ? peekOf(bt.a) : null;
            else if (!b.cq) { b.cq = 1; ch = true; } else if (X[1].pk && typeof X[1].pk === 'object') { const c = X[1].pk.c | 0, a = String(X[1].pk.a ?? '').slice(0, 60); if (c >= 0 && c < b.cats.length && flat(a)) src = { c, a }; }
            if (src) { b.pk[p] = src; b.jk[p][0] = 0; ch = true; }
          }
        }
        if (ch) { pub(); break; }
      }
      if (S.set.stop && !b.stop) for (const p of [0, 1]) if (X[p].done && (X[p].cnt | 0) >= b.cats.length) { b.stop = p + 1; S.dl = Math.min(S.dl, now + 20e3); pub(); break; }
      break;
    case 'vote':
      if (both('ready') || late) {
        const v = votes(), ask = [0, 1].filter(p => !v[p] && !check(ansOf(p), b.c, b.L));
        if (ask.length && !b.plea && !late && !S.bot) { b.plea = 1; S.dl = now + 7000; pub(); }
        else if (!b.plea || over || !ask.length) mark(v);
      }
      break;
    case 'mark': if (both('ready') || over) { if (b.c < b.cats.length - 1) category(b.c + 1); else endRound(); } break;
    case 'heart': if (both('ready') || over) { for (const p of [0, 1]) { const h = X[p].h, o = 1 - p; b.hc[p] = Number.isInteger(h) && h >= 0 && h < b.cats.length && flat(ansOf(o)[h]) ? h : -1; if (b.hc[p] >= 0) b.bon[o] = 1; } tally(); } break;
    case 'score': if (both('ready') || over) { if (b.r < b.N) round(); else end(b.won[0] !== b.won[1] ? +(b.won[1] > b.won[0]) : b.pts[0] !== b.pts[1] ? +(b.pts[1] > b.pts[0]) : -1); } break;
    case 'end': if (both('again')) start(); break;
    case 'mq': {
      const m = S.m, c = X[m.cand];
      if ([0, 1, 2, 3].includes(c.jx) && m.jk[c.jx]) topJoker(c.jx);
      else if (c.stop === 2 && m.k > 0) { m.res = 'stop'; m.gain = LAD[m.len][m.k - 1]; step('mres', 120e3); }
      else if (c.fin && [0, 1, 2, 3].includes(c.sel) && !m.hid.includes(c.sel)) { m.sel = c.sel; step('mlock', lockMs(lvl())); }
      break;
    }
    case 'mj': if (over) { const m = S.m; if (m.jx === 2) callDone(''); else { m.re = m.jx === 3 ? 0 : 1; step('mq'); } } break;
    case 'mtalk': if (X[S.m.cand].ready || over) { S.m.re = 1; step('mq'); } break;
    case 'mlock': if (over) {
      const l = lvl(); if (S.set.pub !== false && !S.m.pb && l > 4 && (l > 7 || Math.random() < .4)) return adBreak(); // « la réponse… après la pub ! »
      const m = S.m; m.ok = m.sel === tq().ok;
      if (m.ok) { m.gain = LAD[m.len][m.k]; if (m.k === m.N - 1) m.res = 'win'; } else { m.res = 'lose'; m.gain = bank(m.k); }
      step('mres', 120e3);
    } break;
    case 'mres': if (both('ready') || over) { const m = S.m; if (m.res) end(-1); else { m.k++; if (!S.bot) m.cand = 1 - m.cand; topDraw(); step('mq'); } } break;
  }
}

/* ---------- mise en scène ---------- */
let podT = 0; // jusqu'à quand le vainqueur danse seul à l'écran, avant les résultats
let timers = [], phAt = 0, revealAt = 0, okSeen = '', drawEnd = 0, landAt = -1e9, climbAt = 0, climbEnd = 0, jsel = 0, peekAt = -1e9, bacK = {};
const rev = () => ['map', 'fer'].includes(S?.q?.kind) ? RV.map : RV.quiz + (S?.q?.kind === 'bet' ? [0, 2200, 5200][mtier()] : 0), shown = () => !['show', 'vote', 'mfr'].includes(S?.ph) || performance.now() >= revealAt;
// La voix du présentateur est celle du navigateur : son volume se règle, et elle marche aussi en plein écran.
// Dans certaines fenêtres, elle se termine sans avoir parlé : navKo, et le jeu se passe d'elle.
const synth = window.speechSynthesis, utts = new Set(); let frV = [], allV = 0, navKo = false;
function voices() { try { const q = v => (/natural|online|neural/i.test(v.name) ? 4 : 0) + (/google/i.test(v.name) ? 3 : 0) + (/paul|julie|henri|denise/i.test(v.name) ? 1 : 0) + (/^fr[-_]fr/i.test(v.lang) ? 2 : 0), a = synth?.getVoices() || []; allV = a.length; frV = a.filter(v => /^fr/i.test(v.lang)).sort((x, y) => q(y) - q(x)); } catch {} }
voices(); try { synth?.addEventListener('voiceschanged', () => { voices(); if (!$('sp').hidden) sndPanel(); }); } catch {}
const navOK = () => !!synth && !navKo && (frV.length > 0 || !allV), talks = () => voice && sound && navOK() && vox.v > 0;
const cutNav = () => { utts.forEach(u => { u.cut = true; }); if (synth?.speaking || synth?.pending) synth.cancel(); };
function utter(t, who, rate, on, off) {
  const u = new SpeechSynthesisUtterance(t), a = frV.find(v => v.name === vox.n) || frV[0], v = who ? frV.find(x => x !== a) || a : a; if (v) u.voice = v; u.lang = v?.lang || 'fr-FR'; u.rate = rate; u.pitch = who && v === a ? 1.4 : 1; u.volume = Math.max(0, Math.min(1, vox.v / 100)); utts.add(u);
  let go = false; u.onstart = () => { go = true; SND.duck(true, .2 + vox.v / 220); on?.(); };
  u.onend = u.onerror = e => { utts.delete(u); if (!synth.pending) SND.duck(false); if (!go && !u.cut && !navKo && (e.type === 'end' || /synthesis|unavailable|busy/.test(e.error))) { navKo = true; if (!$('sp').hidden) sndPanel(); } off?.(); }; synth.speak(u);
}
function speak(t, queue, who) { // queue : la phrase attend la fin de la précédente ; who : 1 pour la voix au téléphone
  SET.talk('host', 700 + t.length * 58); if (!talks()) return;
  try { if (!queue) cutNav(); (t.length > 170 ? t.match(/[^.!?…]+[.!?…]*\s*/g) || [t] : [t]).forEach(x => x.trim() && utter(x.trim(), who, 1.1)); } catch {}
}
const hush = () => { try { cutNav(); SND.duck(false); } catch {} };
function wipe() { const w = $('wipe'); w.classList.remove('go'); void w.offsetWidth; w.classList.add('go'); SND.play('whoosh'); }
function lower(p, sub) { const l = $('lower'); l.hidden = p === null; if (p === null) return; l.style.setProperty('--c', COL[p]); l.children[0].textContent = nm(p); l.children[1].textContent = sub; l.style.animation = 'none'; void l.offsetWidth; l.style.animation = ''; }
function bubble(s, k) { // s : 0 moi, 1 l'autre joueur du plateau, ou le numéro de page de quelqu'un dans le couloir
  const h = inHall(), d = !h || $('tags').hidden ? null : TAG.get(s === 0 ? 'moi' : s) || TAG.get((hw.o.get(s)?.x ?? 1e9) < hw.moi.x ? 'b0' : 'b1'), g = d?.getBoundingClientRect() || null; if (h && !g) return;
  const a = h ? null : SET.anchor(s), e = document.createElement('div'), r = h ? null : document.querySelectorAll('#hud .pl')[s]?.getBoundingClientRect(); e.className = 'bub'; e.textContent = EMO[k][0];
  const x = g ? g.left + g.width / 2 : a ? a.x : r?.width ? r.left + r.width / 2 : innerWidth * (s ? .68 : .32), y = g ? g.top - 12 : a && a.y > 120 ? a.y : (r?.bottom || 100) + 60; // dans le couloir : au-dessus du nom
  e.style.left = Math.max(90, Math.min(innerWidth - 90, x)) + 'px'; e.style.top = Math.max(110, y) + 'px'; document.body.append(e); setTimeout(() => e.remove(), 2600); SND.play(EMO[k][1]);
}
function fly(p, t) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const to = document.querySelectorAll('#hud .sc')[slot(p)]?.getBoundingClientRect(), from = document.querySelector('.ans')?.getBoundingClientRect(); if (!to || !from) return;
  const e = document.createElement('div'); e.className = 'fly'; e.style.setProperty('--t', TH[t].c); e.style.left = from.left + from.width / 2 - 22 + 'px'; e.style.top = from.top - 10 + 'px'; document.body.append(e);
  const dx = to.left + to.width / 2 - from.left - from.width / 2, dy = to.top + to.height / 2 - from.top - 12;
  e.animate([{ transform: 'scale(0)' }, { transform: 'scale(1.6) translateY(-30px) rotate(-20deg)', offset: .3 }, { transform: `translate(${dx}px,${dy}px) scale(.6) rotate(340deg)` }], { duration: 950, easing: 'cubic-bezier(.5,0,.4,1)' }).onfinish = () => { e.remove(); SND.play('point'); };
}
function flyStar(p) { // une étoile part du panneau et rejoint le score
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return; const to = document.querySelectorAll('#hud .sc')[slot(p)]?.getBoundingClientRect(), from = document.querySelector('.bst')?.getBoundingClientRect(); if (!to || !from) return;
  const e = document.createElement('div'); e.className = 'fst'; e.innerHTML = ic(I.star); e.style.left = from.left + from.width / 2 - 26 + 'px'; e.style.top = from.top + from.height / 2 - 26 + 'px'; document.body.append(e);
  e.animate([{ transform: 'scale(0) rotate(-120deg)' }, { transform: 'scale(1.7) translateY(-26px)', offset: .35 }, { transform: `translate(${to.left + to.width / 2 - from.left - from.width / 2}px,${to.top + to.height / 2 - from.top - from.height / 2}px) scale(.55) rotate(360deg)` }], { duration: 1050, easing: 'cubic-bezier(.5,0,.4,1)' }).onfinish = () => { e.remove(); SND.play('point'); };
}
function confetti(gold) {
  if (SET.ok) return SET.confetti(gold);
  for (let k = 0; k < 44; k++) { const e = document.createElement('i'); e.className = 'conf'; e.style.cssText = `left:${Math.random() * 100}vw;background:${rnd(['#ffc21a', '#19c5bb', '#fff', '#ff6b52'])};animation-duration:${2 + Math.random() * 2.5}s;animation-delay:${Math.random()}s`; document.body.append(e); setTimeout(() => e.remove(), 6000); }
}
const moods = (a, b = a) => { SET.mood(0, a); SET.mood(1, b); };
function verdict(quiet) { // ce qui se passe quand la bonne réponse tombe
  const q = S.q, m = me(), w = q.who; okSeen = q.ok.join();
  [0, 1].forEach(p => SET.mood(slot(p), w === p ? 'ok' : q.ok[p] ? 'idle' : 'no')); SET.mood('host', w < 0 ? 'no' : 'ok');
  SET.light(w < 0 ? 'fail' : 'win', w < 0 ? null : tin(w)[2]); SET.turn(w < 0 ? -1 : slot(w), 1.6);
  const steal = w >= 0 && w !== q.turn && q.gets.length;
  if (q.kind === 'fer') { SET.wall(ferWall(w < 0 ? { s: 'PERSONNE NE TIRE', f: '#ffd9d2' } : { s: `${q.gain} CRAN${q.gain > 1 ? 'S' : ''} POUR ${nm(w).toUpperCase()}` })); SET.shot('wall', true); }
  else SET.wall(w < 0 ? { k: 'text', t: 'RATÉ !', c: '#54306b', d: '#2b1440' } : { k: 'text', t: steal ? 'VOLÉ !' : q.kind === 'bet' ? '+' + q.gain : 'GAGNÉ !', s: newDuo().length ? 'ET UNE PAIRE : +1' : nm(w).toUpperCase(), ...WA(w) });
  if (quiet) return;
  const big = q.kind === 'bet' && mtier() > 1; // un gros niveau : tout le plateau fête ou encaisse
  SND.play(big ? w < 0 ? 'bust' : 'jackpot' : w === m ? steal ? 'steal' : 'good' : w < 0 ? 'flat' : 'bad'); if (w >= 0) { SET.clap(big ? 2 : 1); if (big) confetti(true); q.gets.forEach((x, k) => setTimeout(() => fly(w, q.kind === 'map' ? q.bt[x] : x), k * 350)); }
  speak(w < 0 ? `${q.kind !== 'bet' ? 'Personne' : 'Raté'} ! Il fallait répondre : ${qq()?.a}.` : steal ? `${nm(w)} vole la case !` : `${rnd(['Bien joué', 'Exact', 'Parfait', 'Bonne réponse'])}, ${nm(w)} ! C’était bien : ${qq()?.a}.`, true);
  if (q.kind === 'fer' && w >= 0) { SND.play('pull', q.gain); const f = Math.abs(ferNow()) >= q.G; speak(f ? `Et ${nm(w)} amène le curseur au bout !` : `${NB[q.gain] === 'une' ? 'Un cran' : `${NB[q.gain]} crans`} pour ${nm(w)} !`, true); }
  if (newDuo().length) { speak('Et ça fait la paire : un point de plus !', true); setTimeout(() => SND.play('two'), 1300); }
  if (parOK(q)) { speak(`${nm(1 - q.turn)} l’avait parié : un point aussi !`, true); setTimeout(() => SND.play('point'), 1300); }
}
function bq(q) { const t = BETS[q.card]; return t ? [t.q, t.q2, t.q3][q.vr | 0] || t.q : []; } // les questions du thème tiré, dans la série retenue pour ce tour
// La Mise : à chaque niveau d'un thème, plusieurs questions possibles. On prend au hasard parmi celles jamais posées sur cet appareil, sinon la plus ancienne.
const bid = (card, v, lvl) => card * 100 + v * 10 + lvl - 1;
function bpick(card, lvl) {
  const t = BETS[card], vs = [t.q, t.q2, t.q3].map((s, v) => s?.[lvl - 1] ? v : -1).filter(v => v >= 0), h = loc.get('gd-mise-q') || [], fresh = vs.filter(v => !h.includes(bid(card, v, lvl)));
  return fresh.length ? rnd(fresh) : vs.sort((a, b) => h.lastIndexOf(bid(card, a, lvl)) - h.lastIndexOf(bid(card, b, lvl)))[0] ?? 0;
}
function bseen() { // chaque appareil retient les questions et les thèmes vus, pour varier quel que soit celui qui crée la partie
  const q = S?.q; if (q?.kind !== 'bet' || !BETS[q.card]) return;
  if (S.ph === 'ask' && q.lvl) { const id = bid(q.card, q.vr | 0, q.lvl); loc.set('gd-mise-q', [...(loc.get('gd-mise-q') || []).filter(x => x !== id), id].slice(-4200)); }
  if (S.ph === 'pick' && role === 'guest') { const th = loc.get('gd-mise') || []; if (!th.includes(q.card)) loc.set('gd-mise', [...th, q.card]); }
}
const ferWall = (o = {}) => { const m = me(), p = ferNow(); return { k: 'fer', a: nm(m).toUpperCase(), b: nm(1 - m).toUpperCase(), ca: m, p: -mine2(p), G: S.q.G, c: '#7a5210', d: '#1a1006', ...(S.q.x2 ? { x2: 1 } : {}), ...o }; }; // le rail vu de mon côté : mon camp est toujours à gauche
const qq = () => !S?.q ? null : S.q.kind === 'bet' ? bq(S.q)[S.q.lvl - 1] : Q[S.q.th]?.[S.q.lv ?? S.set.lv]?.[S.q.i];
const cur = () => S.q.kind === 'bet' ? { n: BETS[S.q.card]?.n || '', c: BPACKS[S.q.th]?.c, i: ic(I[BIC[S.q.th]]) } : TH[S.q.th]; // thème en cours
// Le Sommet : rien à l'écran d'abord, puis la question quand le présentateur la lit, puis les quatre réponses une à une.
// rvN : -1 question cachée, 0 question seule, 1 à 4 réponses affichées
let rvN = 4, rvSt = -1, rvAt = 0, rvTok = 0;
const rvCount = () => S?.ph === 'mq' && rvSt === S.st ? rvN : 4;
function reveal(n, tok) {
  if (tok !== rvTok || S?.ph !== 'mq' || rvSt !== S.st || n <= rvN) return;
  rvN = Math.min(4, n); rvAt = performance.now();
  if (rvN) { SND.play('opt', rvN - 1); if (rvN === 1) SET.shot('duel'); } else { SND.play('ask'); SET.light('tense'); SET.turn(slot(S.m.cand), 1.1); $('shade').classList.remove('down'); }
  if (rvN === 4) { const c = slot(S.m.cand); timers.push(setTimeout(() => SET.shot(c ? 'p1' : 'p0'), 1500), setTimeout(() => SET.shot('pair'), 7500)); }
  hold = 0; view();
}
// Lecture à deux : chaque écran dit à l'autre où en est son présentateur ([étape, ligne commencée, ligne finie, voix d'une traite]).
// Personne ne commence une ligne avant que l'autre ait fini la précédente : les réponses tombent au même moment des deux côtés, quelles que soient les voix.
let rq = null, rqT = 0, rqAlone = false;
const rqMine = () => rq && S && rq.st === S.st && S.ph === 'mq' ? [rq.st, rq.s, rq.f] : null;
const rqOther = () => { const r = S && !S.bot ? other()?.presence?.r : null; return Array.isArray(r) && r[0] === S.st ? r : null; };
const rqPub = () => { if (!rqT) rqT = setTimeout(() => { rqT = 0; if (role) send(); }, 40); };
function rqSync() { // l'autre a commencé une ligne : elle s'affiche ici aussi, et la mienne peut suivre
  if (!rq || !S || rq.st !== S.st || rq.tok !== rvTok || S.ph !== 'mq') return;
  const o = rqOther(); if (!o) return; rqAlone = false; if (o[1] >= 1) reveal(o[1] - 1, rq.tok); rq.next();
}
function readQ(intro, x) {
  const tok = rvTok, lines = [intro, x.q, ...x.o.map((t, i) => `${AB[i]} : ${t}.`)], est = t => 900 + t.length * 62, quiet = Math.min(6500, 1800 + x.q.length * 42), later = (f, ms) => timers.push(setTimeout(() => { if (tok === rvTok) f(); }, ms));
  // s : dernière ligne commencée, f : dernière ligne finie, q : dernière ligne demandée
  const R = rq = { st: S.st, tok, s: -1, f: -1, q: -1, mode: '', fAt: performance.now(), solo: !!S.bot || !other() || rqAlone }, live = () => tok === rvTok && rq === R;
  const start = n => { if (!live() || n <= R.s) return; R.s = n; if (n) reveal(n - 1, tok); rqPub(); };
  const done = n => { if (!live() || n <= R.f) return; start(n); R.f = R.q = n; R.fAt = performance.now(); rqPub(); next(); };
  const next = R.next = () => {
    if (!live() || R.q > R.f || R.f >= 5) return; const n = R.f + 1;
    if (!R.solo && n) { // l'autre a-t-il fini la ligne d'avant ?
      const o = rqOther(); if (!(o && o[2] >= n - 1)) { if (performance.now() - R.fAt < (o ? est(lines[n - 1]) * 1.5 + 3500 : 2600)) return; R.solo = true; if (!o) rqAlone = true; }
    }
    say(n);
  };
  const mute = n => { R.mode = 'mute'; R.q = n; start(n); later(() => done(n), n === 0 ? 1600 : n === 1 ? quiet : n < 5 ? 1250 : 0); }; // sans la voix : la question, le temps de la lire, puis une réponse par seconde
  const say = n => {
    if (R.mode !== 'nav') return mute(n);
    const t = lines[n]; let ok = 0, fin = 0; R.q = n;
    const end = () => { if (fin++ || !live()) return; if (n < 5) SND.duck(true, .2 + vox.v / 220); done(n); }; // la musique reste basse entre deux lignes
    const drop = () => { if (!live() || ok || R.mode !== 'nav' || R.s >= n) return; cutNav(); mute(n); }; // une voix qui ne démarre pas : le rythme sans voix
    try { utter(t, 0, 1.08, () => { ok = 1; start(n); }, () => { if (ok) end(); else drop(); }); } catch { return drop(); }
    later(drop, 3000); later(() => { if (ok) end(); }, est(t) * 2 + 4000);
  };
  SET.talk('host', lines.reduce((n, t) => n + est(t), 0)); later(() => { R.solo = true; reveal(4, tok); }, 50e3);
  const tick = () => { if (!live() || R.f >= 5) return; next(); later(tick, 300); }; later(tick, 300);
  R.mode = talks() ? 'nav' : 'mute'; if (talks()) try { cutNav(); } catch {}
  rqPub(); next();
}
// Les lumières redescendent avec la musique ; après une bonne réponse, le panneau se replie pour laisser voir le plateau
let down = false; const DOWN = l => l < 4 ? 1300 : { 1500: 8600, 48000: 9000 }[MUS[l]] || (MUS[l] > 24000 ? 5300 : 4300); // instant où chaque musique de victoire commence à redescendre
function fall(ms, late) { down = true; if (S.ph === 'mres') document.documentElement.classList.add('fold'); const s = $('shade'); s.style.setProperty('--fall', (late ? 0 : ms * .8) + 'ms'); s.classList.add('down'); SET.plunge(late ? 80 : ms); SET.shot('fall', true); view(); }
// Moitié-moitié : l'ordinateur passe les réponses en revue, hésite, puis en efface deux
const HF = { from: 2700, stop: 6200, z1: 7000, z2: 8000, win: 9100, end: 10700 }; let hf = null;
function paintHalf() {
  if (S?.ph !== 'mj' || S.m.jx !== 0 || hf?.st !== S.st) return;
  for (let i = 0; i < 4; i++) { const b = $('o' + i), z = hf.out.includes(i); if (!b) return; b.classList.toggle('scan', hf.scan === i); b.classList.toggle('zap', z); b.classList.toggle('keep', hf.end && !z); }
  const e = $('hfb'), t = hf.end ? `Il reste ${seen4().map(i => AB[i]).join(' et ')}` : hf.out.length ? `Réponse ${AB[hf.out[hf.out.length - 1]]} : effacée !` : hf.set ? 'L’ordinateur a choisi…' : hf.go ? 'L’ordinateur cherche…' : 'Moitié-moitié : deux mauvaises réponses vont disparaître'; if (e && e.textContent !== t) e.textContent = t;
}
function direct(lateIn) {
  timers.forEach(clearTimeout); timers = []; podT = 0; rvTok++; phAt = lateIn ? -1e9 : performance.now(); lower(null); SET.hideDie(); hush(); SND.hurry(false); revealAt = 0; jsel = 0; $('shade').classList.remove('siren', 'down'); document.documentElement.classList.remove('fold'); const dim = down; down = false; CLIP.stop(); SET.here(); SET.votes(null);
  const at = (ms, f) => { if (lateIn) f(); else timers.push(setTimeout(f, ms)); }, snd = (...a) => { if (!lateIn) SND.play(...a); }, talk = (t, k) => { if (!lateIn) speak(t, k); };
  const ph = role && S ? S.ph : 'home', q = S?.q, b = S?.b, m = me(), o = 1 - m; ouSuisJe();
  SET.mood('host', 'idle'); SET.dance(0, null); SET.dance(1, null); if (!lateIn) bseen();
  if (ph !== 'lobby' && ph !== 'entre') hw = null; if (ph !== 'lobby') dress = false;
  if (ph === 'home') { SND.music('lobby'); moods('idle'); SET.turn(-1); loge(); return; }
  SET.place(ph === 'lobby' || ph === 'entre' ? 'hall' : 'stage'); stage();
  switch (ph) {
    case 'lobby': { // le couloir : une porte par jeu
      const back = S.door !== undefined; SND.music('lobby'); SET.light('normal'); moods('idle'); SET.turn(-1); if (!lateIn) wipe(); hallIn(S.door ?? -1, S.ou); if (dress) loge(); else SET.shot('hall', true);
      at(700, () => talk(back ? 'De retour dans le couloir. On change de jeu ?' : 'Bienvenue dans le couloir ! Derrière chaque porte, un jeu.')); break;
    }
    case 'entre': { // vous êtes d'accord : la porte s'ouvre en grand
      const d = PORTES[S.door] || PORTES[2]; if (!hw) hallIn(); moods('ok'); SET.hall({ door: PORTES.indexOf(d), big: [PORTES.indexOf(d)], goal: null }); SET.shot('entre', true); if (S.pl[me()].lk[0] !== lk[0]) toast(`${nm(1 - me())} porte presque la même couleur : sur le plateau, tu passes en ${TEINTES[S.pl[me()].lk[0]][0]}.`); snd('door'); at(250, () => talk(`${MODES[d.k].n} ! Entrez, on vous attend.`)); break;
    }
    case 'intro':
      if (S.m) { // Le Sommet : générique animé, entrée des candidats, puis les règles
        const G = S.m.bis ? 0 : CLIP.lenGen, L = LAD[S.m.len], cd = v => SND.track('candidats', { out: 1.2, v, alt: () => SND.music('lobby') });
        SND.music(null); SET.light('dark'); SET.turn(-1); SET.wall({ k: 'top' }); SET.shot('crane', true); moods('idle'); SET.gone();
        if (!lateIn) { wipe(); if (G) { SND.track('generique', { out: .2, alt: () => SND.play('jingle') }); CLIP.genStart(L.map(eur), SAFE[S.m.len]); } }
        at(Math.max(0, G - 450), () => { cd(1); SET.shot('crane', true); SET.light('win'); SET.clap(1.5); talk(`Bonsoir et bienvenue au Sommet ! Ce soir, ${nm(0)} et ${nm(1)} tentent de gagner un million d’euros.`); });
        at(G + 1000, () => { SET.walk(0, 'in', 2500); SET.walk(1, 'in', 2500, 250); });
        at(G + 3600, () => { SET.shot('p0', true); SET.turn(0, 1.6); SET.mood(0, 'ok'); lower(m, AVATARS[S.pl[m]?.av] || ''); }); at(G + 6100, () => { SET.shot('p1', true); SET.turn(1, 1.6); SET.mood(0, 'idle'); SET.mood(1, 'ok'); lower(o, AVATARS[S.pl[o]?.av] || ''); });
        at(G + 8700, () => { lower(null); SET.mood(1, 'idle'); SET.turn(-1); SET.light('normal'); SET.shot('host', true); cd(.5); if (lateIn) SET.here(); talk('On joue au Sommet. Voici les règles !'); }); break;
      }
      if (S.g && S.g.k >= 0) { // La Grande Soirée : présentation courte de l'épreuve qui commence, ou de la finale
        const g = S.g, fin = g.cur === 'fer', M = MI(g.cur), v = g.k + 1; if (!lateIn) wipe(); SND.music(null); moods('idle'); SET.turn(-1); SET.shot('crane', true); SET.light('dark');
        SET.wall(fin ? { k: 'text', t: 'LA FINALE', s: 'LE BRAS DE FER' } : g.cur === 'map' ? { k: 'text', t: 'LA CASE', s: 'DOUZE CASES À PRENDRE' } : { k: g.cur === 'bet' ? 'mise' : 'bac' }); snd(fin ? 'gala' : 'sting');
        at(500, () => { SET.light('win'); SET.clap(fin ? 1.8 : 1); if (fin) SET.sweep(); talk(fin ? `Voici la finale : Le Bras de fer ! Une question, deux réponses, et un curseur à tirer de son côté.` : `Place à l’épreuve : ${M.n} ! ${etl(v)} en jeu.`); });
        at(fin ? 3600 : 2900, () => { SET.light('normal'); SET.shot(fin ? 'wall' : 'host', true); SND.music('gala'); if (fin) { SET.wall(ferWall({ s: S.q.a0 ? `${Math.abs(S.q.a0)} CRAN${Math.abs(S.q.a0) > 1 ? 'S' : ''} D’AVANCE POUR ${nm(S.q.a0 > 0 ? 0 : 1).toUpperCase()}` : 'DÉPART À ÉGALITÉ' })); talk(S.q.a0 ? `Grâce à ses étoiles, ${nm(S.q.a0 > 0 ? 0 : 1)} part avec ${Math.abs(S.q.a0) > 1 ? NB[Math.abs(S.q.a0)] + ' crans' : 'un cran'} d’avance.` : 'Autant d’étoiles des deux côtés : départ à égalité !', true); } }); if (fin) at(8200, () => SET.shot('duel')); break;
      }
      SND.music(null); SET.light('dark'); SET.turn(-1); SET.wall({ k: S.g ? 'soir' : q?.kind === 'bet' ? 'mise' : b ? 'bac' : 'logo' }); SET.shot('crane', true); moods('idle'); if (!lateIn) wipe(); snd(S.g ? 'gala' : 'jingle');
      at(1300, () => { SET.light('win'); SET.clap(1.2); talk(S.g ? `Bonsoir et bienvenue dans La Grande Soirée ! ${S.g.n > 2 ? 'Trois' : 'Deux'} épreuves, une finale, et ce soir ${nm(0)} affronte ${nm(1)} !` : `Bonsoir et bienvenue au Grand Duel ! Ce soir, ${nm(0)} affronte ${nm(1)} !`); });
      at(3600, () => { SET.shot('p0', true); SET.turn(0, 1.6); SET.mood(0, 'ok'); lower(m, AVATARS[S.pl[m]?.av] || ''); });
      at(5900, () => { SET.shot('p1', true); SET.turn(1, 1.6); SET.mood(0, 'idle'); SET.mood(1, 'ok'); lower(o, AVATARS[S.pl[o]?.av] || ''); });
      at(8200, () => { lower(null); SET.mood(1, 'idle'); SET.turn(-1); SET.light('normal'); SET.shot('host', true); SET.wall({ k: 'vs', a: nm(m).toUpperCase(), b: nm(o).toUpperCase(), ca: m }); if (S.g) SND.music('gala'); talk(S.g ? 'Voici comment se passe la soirée.' : `On joue à ${MODES[S.set.mode].n}. Voici les règles !`); });
      break;
    case 'roue': { // La Grande Soirée : la roue attend qu'on la lance
      const g = S.g, v = g.k + 1; if (!lateIn) wipe(); SND.music('gala'); moods('idle'); SET.light('normal'); SET.turn(slot(g.by), 1.4); SET.wall({ k: 'roue', m: g.wh }); SET.shot('wall', true); snd('sting');
      at(300, () => talk(`${RG[g.k]} épreuve, ${etl(v)} en jeu ! ${nm(g.by)}, ${g.st[0] === g.st[1] ? 'à toi de lancer la roue.' : 'tu es derrière : à toi de lancer la roue.'}`)); break;
    }
    case 'tour': { // la roue tourne, ou la dernière épreuve est annoncée
      const g = S.g, M = MODES[g.cur], v = g.k + 1, land = () => { SET.light('win'); SET.clap(1.4); SET.sweep(); };
      SND.music(null); moods('done'); SET.turn(-1);
      if (!g.wh) { SET.light('win'); SET.shot('crane', true); SET.wall({ k: 'text', t: M.n.toUpperCase(), s: `${v} ÉTOILE${v > 1 ? 'S' : ''} EN JEU` }); if (!lateIn) wipe(); snd('letter'); SET.clap(1.4); at(400, () => talk(`Il ne reste qu’une épreuve : ${M.n}. Et elle vaut ${etl(v)} !`)); break; }
      const e0 = lateIn ? el() : 0; SET.light(e0 < SPIN ? 'tense' : 'win'); SET.wall({ k: 'roue', m: g.wh, to: g.to, ms: SPIN, at: Math.round(Math.min(SPIN, e0)) }); SET.shot('wall', true); if (lateIn) { timers.push(setTimeout(() => { land(); view(); }, Math.max(0, SPIN - e0))); break; }
      snd('whoosh'); { const th = Math.PI / 6; for (let a = th * .5, k = 0; a < g.to + Math.PI / 2; a += th, k++) { const p = (k * th) / g.to; if (p > 0 && p < 1) { const u = 1 - (1 - p) ** (1 / 3); timers.push(setTimeout(() => SND.play('clack', u), u * SPIN)); } } }
      at(SPIN - 2300, () => { SND.play('drum', 2.2); talk('Et ce sera…'); }); at(SPIN, () => { land(); snd('letter'); talk(`${M.n} !`, true); hold = 0; view(); }); break;
    }
    case 'bilan': { // les étoiles de l'épreuve
      const g = S.g, w = S.w, v = g.k + 1; if (!lateIn) wipe(); SND.music(null); SET.wall({ k: 'text', t: w < 0 ? 'ÉGALITÉ' : nm(w).toUpperCase(), s: w < 0 ? 'ÉTOILES POUR TOUS LES DEUX' : 'REMPORTE L’ÉPREUVE', ...WA(w) });
      [0, 1].forEach(p => SET.mood(slot(p), w === p || w < 0 ? 'ok' : 'no')); SET.mood('host', 'ok'); SET.light('win', w < 0 ? null : tin(w)[2]); SET.turn(w < 0 ? -1 : slot(w), 1.8); SET.shot(w < 0 ? 'duel' : slot(w) ? 'dan1' : 'dan0', true); SET.clap(1.8); snd(w === o ? 'bad' : 'win'); if (w >= 0) { at(150, () => danse(w)); at(BIL + 1500, () => danse(w, 0)); }
      at(350, () => talk(w < 0 ? `Égalité ! ${etl(v)} pour chacun.` : `${nm(w)} remporte l’épreuve, et ${etl(v)} !`));
      at(BIL, () => { if (!lateIn) { for (let n = 0; n < v; n++) timers.push(setTimeout(() => { SND.play('star', n); [0, 1].forEach(p => { if (w === p || w < 0) flyStar(p); }); }, n * 380)); } hold = 0; view(); });
      at(BIL + 1700, () => { SET.wall({ k: 'stars', a: nm(m).toUpperCase(), b: nm(o).toUpperCase(), sa: g.st[m], sb: g.st[o], ca: m }); SET.shot('wall', true); SND.music('gala'); SET.light('normal'); moods('idle'); const d = g.st[0] - g.st[1]; talk(`${g.st[0]} à ${g.st[1]}. ${g.left.length ? d ? `${nm(d > 0 ? 0 : 1)} mène, mais il reste des étoiles à prendre.` : 'Parfaite égalité !' : 'Place à la finale !'}`, true); }); break;
    }
    case 'pick': {
      const p = q.turn; SND.music('lobby'); moods('idle'); SET.light('normal'); SET.turn(slot(p), 1.3); SET.shot('duel'); snd('deal');
      if (q.kind === 'bet') { // le thème est tiré au sort devant tout le monde, puis le joueur mise
        const c = cur(), land = () => { SET.wall({ k: 'text', t: c.n.toUpperCase(), s: 'TU VISES COMBIEN ?', c: c.c, d: MV }); SET.shot('duel'); SND.music('mise'); };
        if (lateIn) { drawEnd = 0; land(); break; }
        const names = reelNames(q), N = names.length; drawEnd = performance.now() + DRAW; SND.music(null); SET.light('tense'); SET.shot('wall', true); SET.wall({ k: 'text', t: '?', s: 'TIRAGE DU THÈME', c: '#7a3ae0', d: MV }); talk(`Un thème pour ${nm(p)}…`);
        names.slice(0, -1).forEach((n, k) => at(300 + (DRAW - 300) * (k / Math.max(1, N - 1)) ** 1.7, () => { SND.play('reel', k); SET.wall({ k: 'text', t: n.toUpperCase(), now: 1, c: k % 2 ? '#7a3ae0' : '#5a22b8', d: MV }); const e = $('reel'); if (e) { e.textContent = n; e.classList.remove('tk'); void e.offsetWidth; e.classList.add('tk'); } }));
        at(DRAW, () => { drawEnd = 0; landAt = performance.now(); land(); SND.play('land'); SET.light('win', '#ffd166'); SET.sweep(); SET.clap(.6); talk(`${c.n} !`, true); hold = 0; view(); }); at(DRAW + 1100, () => SET.light('normal')); break;
      }
      SET.wall({ k: 'text', t: nm(p).toUpperCase(), s: 'ATTAQUE UNE CASE', ...WA(p) });
      at(350, () => talk(q.ext ? `Égalité ! Prolongation, ${nm(p)} attaque.` : `${nm(p)}, ${rnd(['quelle case attaques-tu ?', 'à l’attaque !', 'choisis ta case.'])}`)); break;
    }
    case 'theme': if (q.kind === 'fer') { // Le Bras de fer : le thème tombe, et la question suit aussitôt
      const t = TH[q.th], P = mine2(q.pos), hot = Math.abs(q.pos) >= q.G - 2, x2a = q.x2 && q.n === Math.ceil(q.N * 2 / 3) + 1; SND.music(q.x2 || hot ? 'm2' : 'm1'); moods('idle'); SET.light(x2a ? 'win' : 'normal'); SET.turn(-1); SET.wall(ferWall({ s: x2a ? 'TOUT COMPTE DOUBLE' : t.n.toUpperCase() })); SET.shot(q.n % 3 ? 'wall' : 'duel', true); snd(x2a ? 'flash' : 'deal');
      at(250, () => talk(`${q.n > q.N ? 'Mort subite ! ' : x2a ? 'À partir de maintenant, tout compte double ! ' : q.n === 1 ? 'Première question. ' : hot ? `Attention, ${nm(q.pos > 0 ? 0 : 1)} n’est plus très loin du bout. ` : ''}${t.n} !`)); break;
    }
    { // La Case : on prend le temps d'annoncer la case choisie avant la question
      const t = TH[q.th], p = q.turn, w = q.own[q.cell]; SND.music(null); moods('idle'); SET.light('normal'); SET.turn(slot(p), 1.4); SET.shot('wall', true); snd('sting');
      SET.wall({ k: 'text', t: t.n.toUpperCase(), s: w >= 0 ? `CASE DE ${nm(w).toUpperCase()}` : 'CASE LIBRE', c: t.c, d: '#2d0716' });
      at(350, () => talk(`${nm(p)} attaque ${w >= 0 ? `la case de ${nm(w)}` : 'une case libre'}. Le thème : ${t.n} !${q.j === 1 ? ' Avec un Coup double.' : q.j === 2 ? ' Avec le Verrou.' : ''}`));
      at(2900, () => { SET.shot(slot(p) ? 'p1' : 'p0', true); SET.mood(slot(p), 'think'); }); break;
    }
    case 'ask': {
      const t = cur(), bet = q.kind === 'bet', C = bet && !lateIn ? mclimb(q.lvl) : 0, tk = mtier(), wl = () => SET.wall({ k: 'text', t: bet ? 'NIVEAU ' + q.lvl : t.n.toUpperCase(), s: bet ? t.n.toUpperCase() : '', c: t.c, d: bet ? MV : '#2d0716' });
      moods('think'); SET.light('tense'); SET.turn(slot(q.turn), .9); climbAt = lateIn ? -1e9 : performance.now(); climbEnd = climbAt + C;
      if (q.kind === 'fer') { snd('question'); SET.wall(ferWall({ t: 20 })); SET.shot('host', true); SET.turn('both', .9); at(250, () => talk(qq()?.q || '')); at(2300, () => SET.shot('duel')); break; }
      if (!C) { snd('question'); wl(); SET.shot('host', true); }
      else { // La Mise : les jetons s'empilent un par un jusqu'au niveau visé, puis la question tombe
        SND.music(null); SET.shot(q.lvl > 2 ? 'wall' : 'host', true); SET.wall({ k: 'num', t: 1, s: 'NIVEAU', c: t.c, d: MV });
        for (let n = 1; n <= q.lvl; n++) at(200 + (n - 1) * 150, () => { SND.play('chip', n - 1); SET.wall({ k: 'num', t: n, s: 'NIVEAU', c: t.c, d: MV }); });
        at(C, () => { SND.play('chipTop', tk); wl(); SET.shot('host', true); if (tk) SET.sweep(); });
      }
      at(C + 250, () => { SND.music(bet ? 'm' + tk : 'tense'); talk((bet ? `Niveau ${q.lvl}. ` : '') + (qq()?.q || '')); }); at(C + 2300, () => SET.shot('duel')); break;
    }
    case 'show': {
      const R = rev(), two = q.kind !== 'bet', f = q.turn, tk = q.kind === 'bet' && !lateIn ? mtier() : 0, cam = slot(f) ? 'p1' : 'p0', say = (p, k) => talk(q.ans[p] ? `${nm(p)} répond : ${q.ans[p]}.` : `${nm(p)} n’a pas répondu.`, k);
      if (q.kind === 'fer') SET.wall(ferWall({ s: '…' })); SND.music(null); moods('done'); SET.light('tense'); revealAt = lateIn ? 0 : performance.now() + R; okSeen = '';
      SET.shot(slot(f) ? 'p1' : 'p0', true); SET.turn(slot(f), 1.2); at(300, () => { snd('flip'); say(f); });
      if (two) at(2700, () => { snd('flip'); SET.shot(slot(f) ? 'p0' : 'p1', true); SET.turn(1 - slot(f), 1.2); say(1 - f, true); });
      if (tk) { // La Mise, gros niveau : le plateau s'éteint, le cœur bat, le présentateur fait durer
        const pts = q.lvl * (q.j === 1 ? 2 : 1), T0 = 2500, big = tk > 1, end = R - (big ? 1900 : 1250);
        at(340, () => talk(big ? `${pts} points en jeu. ${rnd(['Tout le plateau retient son souffle.', 'C’est le moment de vérité.', 'Attention…'])}` : rnd(['Alors, bonne réponse ?', 'On regarde…', 'Est-ce que c’est ça ?']), true));
        at(T0, () => { SET.light('dark'); SET.wall({ k: 'num', t: pts, s: 'POINTS EN JEU', c: '#7a3ae0', d: MV }); if (big) { SND.play('drop'); SET.shot('wall', true); const e = $('shade'); e.style.setProperty('--fall', '1400ms'); e.classList.add('down'); } });
        at(T0 + (big ? 600 : 100), () => SND.play('beats', Math.max(1, Math.round((end - T0 - (big ? 600 : 100)) / 800)), .8));
        if (big) at(end, () => { SET.shot(cam, true); SND.play('drum', 1.9); });
      }
      if (tk < 2) at(R - 1250, () => snd('roll'));
      at(R, () => { $('shade').classList.remove('down'); verdict(lateIn); if (q.kind !== 'fer') SET.shot(q.who < 0 ? 'host' : slot(q.who) ? 'win1' : 'win0', true); const x = qq(), mine = two || f === m; const ln = (S.g ? S.g.cur : '') + q.n; if (x && !log.some(l => l.n === ln)) log.push({ n: ln, q: x.q, a: x.a, me: mine ? q.ans[m] : '', ok: mine ? q.ok[m] : true }); view(); });
      at(R + (tk > 1 ? 4600 : 3200), () => { SET.shot('duel'); moods('idle'); SET.mood('host', 'idle'); SET.light('normal'); }); break;
    }
    case 'dice': if (!lateIn) wipe(); SND.music(null); moods('idle'); SET.light('tense'); SET.turn(-1); SET.wall({ k: 'text', t: b.N < 2 ? 'UNE MANCHE' : b.r === b.N ? 'DERNIÈRE' : 'MANCHE ' + b.r, s: dbR(b) ? 'ELLE COMPTE DOUBLE' : '' }); SET.shot('dice', true); SET.roll(b.L, 2900); snd('dice');
      at(200, () => talk(dbR(b) ? 'Dernière manche, elle compte double !' : b.N < 2 ? 'Une seule manche pour tout décider. On lance le dé !' : b.r === b.N ? 'Dernière manche. On lance le dé !' : `Manche ${b.r}. On lance le dé !`)); at(2950, () => { snd('letter'); snd('chalk', .7); SET.light('win'); SET.clap(.5); SET.wall({ k: 'letter', t: b.L }); talk(`La lettre ${b.L} !`); view(); });
      if (b.sp) at(4700, () => { // manche spéciale : annoncée sur l'écran géant juste après la lettre
        const k = b.sp; snd(['', 'trap', 'flash', 'ban'][k]); SET.shot('wall', true); SET.sweep(); SET.light(k === 3 ? 'fail' : 'win');
        SET.wall({ k: 'text', t: ['', 'CATÉGORIE PIÈGE', 'MANCHE ÉCLAIR', 'LETTRE INTERDITE'][k], s: ['', 'UNE CASE COMPTE TRIPLE', '45 SECONDES · 5 CATÉGORIES', 'AUCUN ' + b.ban + ' DANS LES RÉPONSES'][k], c: ['', '#c98a00', '#e06a1f', '#c8202f'][k], d: ['', '#5a3c00', '#5a2408', '#5a0d1a'][k] });
        talk(['', 'Manche spéciale : la catégorie piège ! Une case compte triple.', 'Manche éclair ! Quarante-cinq secondes, cinq catégories.', `Lettre interdite ! Aucune réponse ne doit contenir la lettre ${b.ban}.`][k], true); view();
      });
      break;
    case 'write': SND.music('bac'); SET.light('normal'); SET.shot('wide'); SET.wall({ k: 'letter', t: b.L, ...(b.ban ? { s: 'SANS LA LETTRE ' + b.ban, f: '#ff9c8c' } : b.sp === 2 ? { s: 'MANCHE ÉCLAIR' } : b.sp === 1 ? { s: 'UNE CASE COMPTE TRIPLE' } : {}) }); moods('think'); SET.turn(-1); snd('chalk'); break;
    case 'vote': {
      SND.music(null); moods('idle'); SET.light('normal'); SET.turn(-1); SET.shot(b.c % 2 ? 'duel' : 'host', true); const trap = b.c === b.trap; SET.wall({ k: 'text', t: `${b.c + 1} SUR ${b.cats.length}`, s: trap ? 'CATÉGORIE PIÈGE : ×3' : 'DÉFENDEZ-VOUS !', ...(trap ? { c: '#c98a00', d: '#5a3c00' } : {}) }); snd(trap ? 'trap' : 'deal'); talk((trap ? 'La catégorie piège, qui compte triple. ' : '') + catName(b.cats[b.c]) + ' ?');
      const say = p => { const a = ansOf(p)[b.c], x2 = flat(a) && b.dbl[p] === b.c; snd('slate'); if (x2) snd('point'); SET.shot(slot(p) ? 'p1' : 'p0', true); SET.turn(slot(p), 1.2); SET.mood(slot(p), flat(a) ? 'ok' : 'no'); talk(flat(a) ? `${nm(p)} : ${a}.${x2 ? ' Avec un coup double !' : ''}` : `${nm(p)} n’a rien trouvé.`, true); };
      revealAt = lateIn ? 0 : performance.now() + RV.vote; at(1900, () => say(m)); at(4300, () => say(o)); at(RV.vote, () => { SET.shot('duel'); SET.turn(-1); moods('idle'); view(); }); break;
    }
    case 'mark': {
      const s = [b.sc[0][b.c], b.sc[1][b.c]], kd = [b.kd[0][b.c] | 0, b.kd[1][b.c] | 0], no = [0, 1].some(p => flat(ansOf(p)[b.c]) && !kd[p]); [0, 1].forEach(p => SET.mood(slot(p), kd[p] === 2 ? 'ok' : kd[p] ? 'done' : 'no')); SET.light(s[0] + s[1] ? 'win' : 'fail'); SET.shot('duel'); SET.wall({ k: 'text', t: `${s[m]} – ${s[o]}` });
      at(300, () => { snd('stamp'); if (s[0] + s[1]) { SET.clap(Math.max(s[0], s[1]) > 3 ? 1.2 : .5); snd('point'); } }); at(750, () => { if (no) snd('ooh'); else if (kd[0] === 1 && kd[1] === 1) snd('laugh'); }); /* le public réagit : « oooh » pour un refus, rires quand vous avez eu la même idée */ break;
    }
    case 'heart': SND.music('lobby'); moods('think'); SET.light('normal'); SET.turn(-1); SET.shot('duel', true); SET.wall({ k: 'text', t: 'COUP DE CŒUR', s: 'LA RÉPONSE LA PLUS DRÔLE', c: '#d94a7a', d: '#5a1230' }); snd('love'); talk('Place au coup de cœur ! Quelle réponse de l’autre vous a fait le plus rire ?'); break;
    case 'score': {
      const s = [0, 1].map(p => sum(b.sc[p]) + (b.bon[p] | 0)), w = s[0] === s[1] ? -1 : +(s[1] > s[0]); moods('idle'); if (w >= 0) SET.mood(slot(w), 'ok'); SET.light('win', w < 0 ? null : tin(w)[2]); SET.shot(w < 0 ? 'duel' : slot(w) ? 'win1' : 'win0', true); SET.turn(w < 0 ? -1 : slot(w), 1.6); SET.clap(1);
      SET.wall({ k: 'text', t: `${s[m]} – ${s[o]}`, s: w < 0 ? 'MANCHE PARTAGÉE' : 'MANCHE POUR ' + nm(w).toUpperCase(), ...(w < 0 ? {} : { c: tin(w)[3] }) }); snd(w === o ? 'bad' : 'good'); talk(w < 0 ? 'Manche partagée !' : `La manche est pour ${nm(w)} !`);
      [m, o].filter(p => b.hc[p] >= 0).forEach((p, k) => at(2800 + k * 4200, () => { snd('love'); SET.shot(slot(1 - p) ? 'p1' : 'p0', true); SET.mood(slot(1 - p), 'ok'); talk(`Coup de cœur de ${nm(p)} : ${ansOf(1 - p)[b.hc[p]]}. Un point bonus pour ${nm(1 - p)} !`, true); })); break;
    }
    case 'mfq': { // question de rapidité : le présentateur la lit
      const x = RAPIDE[S.m.f.i]; SND.music(null); SND.track('rapide-question', { out: 1, alt: () => SND.music('deep') }); moods('idle'); SET.light('tense'); SET.turn(-1); SET.shot('host', true); SET.wall({ k: 'text', t: 'RAPIDITÉ', s: 'QUI PRENDRA LE FAUTEUIL ?' });
      talk(`Question de rapidité ! ${x.q}.`); at(2600, () => SET.shot('duel')); break;
    }
    case 'mfa': SND.music(null); SND.track('rapide-reponses', { out: .25, alt: () => SND.music('tense') }); moods('think'); SET.light('tense'); SET.turn(-1); SET.shot('duel'); SET.sweep(); break;
    case 'mfr': { // quatre accords, quatre réponses dans le bon ordre, puis le gagnant
      const f = S.m.f, x = RAPIDE[f.i], w = f.w; SND.music(null); SND.track('rapide-resultat', { out: .2 }); moods('done'); SET.light('dark'); SET.turn(-1); SET.shot('wall', true); revealAt = lateIn ? 0 : performance.now() + (w < 0 ? 7200 : 8000);
      talk('La bonne réponse, dans l’ordre :'); FR.forEach((ms, n) => at(ms, () => { SET.wall({ k: 'text', t: x.o[n].toUpperCase(), s: ['EN PREMIER', 'PUIS', 'ENSUITE', 'ET ENFIN'][n] }); snd('flip'); }));
      at(6500, () => {
        [0, 1].forEach(p => SET.mood(slot(p), w === p ? 'ok' : 'no')); if (w < 0) { snd('flat'); SET.light('normal'); SET.shot('duel', true); SET.wall({ k: 'text', t: 'PERSONNE', s: 'LE SORT DÉCIDE' }); talk(`Personne n’a trouvé le bon ordre ! C’est donc ${nm(S.m.cand)} qui commence au fauteuil.`); return; }
        if (!lateIn) SND.track('rapide-gagnant', { out: .1, alt: () => SND.play('good') }); SET.light('win', tin(w)[2]); SET.turn(slot(w), 2); SET.shot(slot(w) ? 'win1' : 'win0', true); SET.clap(1.6); SET.wall({ k: 'text', t: nm(w).toUpperCase(), s: `EN ${(f.t[w] / 1000).toFixed(2).replace('.', ',')} SECONDES`, ...WA(w) });
        talk(`${nm(w)} a été le plus rapide, en ${(f.t[w] / 1000).toFixed(1).replace('.', ',')} secondes !${S.bot && w ? ' Mais il te laisse le fauteuil.' : ''}`);
      }); if (w >= 0) at(10300, () => { SND.track('rapide-fauteuil', { out: .6 }); SET.shot('wide'); }); at(8100, () => view()); break;
    }
    case 'mseat': { // les candidats rejoignent leurs fauteuils
      const c = S.m.cand, n = 1 - c, cam = p => slot(p) ? 'p1' : 'p0'; if (!lateIn) wipe(); SND.music(null); SND.track('installe', { out: .4, alt: () => SND.play('sting') }); moods('idle'); SET.light('dark'); SET.turn(-1); SET.wall({ k: 'top' }); SET.gone(); SET.shot('walk', true); SET.clap(2);
      talk(`${nm(c)} et ${nm(n)}, rejoignez-moi au centre du plateau !`); at(350, () => SET.walk(slot(c), 'in', 3700)); at(1400, () => { SET.light('win'); SET.walk(slot(n), 'in', 3700); });
      at(4500, () => { SET.shot(cam(c), true); SET.turn(slot(c), 1.6); SET.mood(slot(c), 'ok'); lower(c, 'Au fauteuil'); }); at(6500, () => { SET.shot(cam(n), true); SET.turn(slot(n), 1.6); SET.mood(slot(c), 'idle'); SET.mood(slot(n), 'ok'); lower(n, 'Au conseil'); });
      at(8300, () => { lower(null); moods('idle'); SET.turn(-1); SET.light('normal'); if (lateIn) SET.here(); }); break;
    }
    case 'mpyr': { // l'échelle des gains, marche après marche, puis les jokers
      const L = LAD[S.m.len], sf = SAFE[S.m.len], P = 12600 / L.length, J = 14300; SND.music(null); SND.track('pyramide', { out: 1, alt: () => SND.music('deep') }); moods('idle'); SET.light('tense'); SET.turn(-1); SET.shot('wide', true); SET.wall({ k: 'top' });
      talk(`${L.length} questions vous séparent du million. Et deux paliers : ${say(L[sf[0]])}, puis ${say(L[sf[1]])}. Ces sommes-là, une fois atteintes, sont à vous.`);
      L.forEach((v, i) => at(700 + i * P, () => { const s = sf.includes(i), top = i === L.length - 1; SET.wall({ k: 'text', t: eur(v), s: top ? 'LE SOMMET' : s ? 'PALIER' : `QUESTION ${i + 1}`, ...(top ? { c: '#e08a00', d: '#5a3200' } : s ? { c: '#12a150', d: '#075c2c' } : {}) }); if (s || top) { snd('point'); SET.clap(top ? 1 : .4); } }));
      if (S.set.jok) at(J - 300, () => { SND.track('pyramide', { v: .8 }); SET.shot('host', true); talk(`Et vous avez quatre jokers : ${TJ.map(x => x[0]).join(', ')}.`); });
      if (S.set.jok) TJ.forEach(([n], i) => at(J + i * 1400, () => { if (!lateIn) SND.over('jokers', { from: i * 1.7, len: 1.6, alt: () => SND.play('point') }); SET.wall({ k: 'text', t: n.toUpperCase(), s: `JOKER ${i + 1} SUR 4`, c: '#7b3fc4', d: '#2a1150' }); })); break;
    }
    case 'mq': {
      const m = S.m, x = tq(), c = m.cand, L = LAD[m.len], l = lvl(), neuve = m.jx === 3 && !m.re, first = m.k === 0 && !m.re && !neuve, bed = () => SND.track('q' + MUS[l], { out: 1.3, v: 1, fade: l > 4 && !first ? .06 : 1, alt: () => SND.music('deep') });
      SND.music(null); moods('think'); SET.wall({ k: 'text', t: eur(L[m.k]), s: `QUESTION ${m.k + 1} SUR ${m.N}`, c: '#1f5fe0', d: '#07184d' });
      if (m.re || lateIn) { bed(); SET.light('tense'); SET.turn(slot(c), 1.1); rvSt = S.st; rvN = 4; SET.shot('pair'); break; }
      rvSt = S.st; rvN = -1; let lead = 500; // le plateau plonge dans le noir, la question reste cachée jusqu'à ce que le présentateur la lise
      if (first) { SND.track(null, { out: 1.2 }); SND.over('premiere', { alt: () => SND.play('question') }); at(200, () => fall(5400)); at(3600, bed); lead = 4300; }
      else if (!dim && !neuve) { if (l > 4) { SND.track(null, { out: .4 }); SND.over('premiere', { from: .1, len: 4.6, alt: () => SND.play('question') }); fall(3200); at(2300, bed); lead = 2500; } else { bed(); fall(1700); lead = 900; } }
      else { bed(); down = true; $('shade').classList.add('down'); SET.turn(slot(c), 1.5); if (neuve) SET.light('dark'); }
      at(Math.max(0, lead - 100), () => SET.shot('host', true)); at(lead, () => readQ(neuve ? `Voici la nouvelle question, toujours pour ${say(L[m.k])}.` : `Question ${m.k + 1}, pour ${say(L[m.k])}.`, x)); break;
    }
    case 'mj': {
      const m = S.m, j = m.jx, B = { c: '#1f5fe0', d: '#07184d' }, keep = () => SND.track('q' + MUS[lvl()], { out: .8, alt: () => SND.music('deep') }); moods('idle'); SET.mood('host', 'ok'); SET.light('normal'); SND.music(null);
      if (j === 0) { // balayage de plus en plus lent, silence, puis deux réponses grillées l'une après l'autre
        const out = m.hid.slice(-2), red = { c: '#c8202f', d: '#5a0d1a' }; hf = { st: S.st, scan: -1, out: [], end: false }; SND.track('q' + MUS[lvl()], { v: .3, out: .8, alt: () => SND.music('deep') }); SET.light('dark'); SET.turn('both', 1.5); SET.shot('duel', true); SET.wall({ k: 'text', t: 'MOITIÉ-MOITIÉ', ...B }); snd('sting');
        at(150, () => talk('Moitié-moitié ! L’ordinateur va effacer deux mauvaises réponses.')); at(HF.from - 100, () => { hf.go = 1; paintHalf(); snd('rise', 3.5); SET.shot('wall', true); });
        for (let n = 0, p = m.i % 4, t = HF.from, g = 100; t < HF.stop; n++) { p = (p + 1 + (m.i * 7 + n * 5) % 3) % 4; const q = p; at(t, () => { hf.scan = q; paintHalf(); snd('scan', q); SET.wall({ k: 'num', t: AB[q], s: 'L’ORDINATEUR CHERCHE', c: '#1f5fe0', d: '#07184d' }); }); t += g; g *= 1.14; }
        at(HF.stop, () => { hf.scan = -1; hf.set = 1; paintHalf(); snd('heart'); SET.wall({ k: 'text', t: '…', s: 'L’ORDINATEUR A CHOISI', ...B }); });
        [HF.z1, HF.z2].forEach((ms, i) => { at(ms, () => { hf.out = out.slice(0, i + 1); paintHalf(); snd('zap'); SET.light('fail'); SET.shot(i ? 'duel' : 'wall'); SET.wall({ k: 'text', t: AB[out[i]], s: 'EFFACÉE', ...red }); }); at(ms + 380, () => SET.light('dark')); if (!i) at(ms + 620, () => snd('heart')); });
        at(HF.win, () => { hf.end = true; paintHalf(); snd('two'); SET.light('win'); SET.clap(.8); SET.shot('pair', true); SET.wall({ k: 'text', t: seen4().map(i => AB[i]).join(' OU '), s: 'IL N’EN RESTE QUE DEUX', ...B }); });
      }
      if (j === 1) { // dix secondes de vote, un boîtier par personne, puis les colonnes montent sur l'accord final
        SND.track('vote', { out: .3, alt: () => SND.play('roll') }); SET.shot('wide', true); SET.clap(1.2); SET.wall({ k: 'text', t: 'LE PUBLIC', s: 'À VOS BOÎTIERS', ...B }); talk('On demande l’avis du public ! Public, à vos boîtiers. Vous avez dix secondes.');
        at(2000, () => SET.shot('crowd', true)); at(VP.from, () => { SET.light('tense'); SET.wall({ k: 'text', t: 'VOTEZ !', ...B }); if (!lateIn) SET.votes(m.poll, VP.ms - 300); }); at(7600, () => SET.shot('pair', true)); at(10300, () => SET.shot('crowd', true)); at(12900, () => SET.shot('wall', true));
        at(VP.show, () => { SET.light('win'); SET.clap(.7); SET.wall({ k: 'poll', v: m.poll.map((v, i) => m.hid.includes(i) ? null : v), ...B }); });
      }
      if (j === 2) { SND.track('bip', { out: .5, alt: () => SND.play('phone') }); SET.shot('host', true); SET.mood('host', 'think'); SET.light('tense'); SET.wall({ k: 'text', t: 'APPEL À MAMIE', s: 'ÇA SONNE…', c: '#b3481f', d: '#4d1029' }); talk('On appelle Mamie !'); at(3300, () => SET.shot('pair', true)); }
      if (j === 3) { keep(); if (!lateIn) wipe(); snd('deal'); SET.shot('host', true); SET.wall({ k: 'text', t: 'NOUVELLE', s: 'QUESTION', ...B }); talk('On change de question !'); }
      break;
    }
    case 'mtalk': { // le présentateur relit la question à Mamie, puis trente secondes de chrono, comme à la télé
      const m = S.m, x = tq(), A0 = m.A || 8, B = { c: '#b3481f', d: '#4d1029' }; SND.music(null); SND.track('appel', { from: Math.max(0, 15 - A0), out: .2, fade: .3, alt: () => SND.music('deep') }); snd('pick'); moods('think'); SET.light('tense'); SET.shot('host', true); SET.wall({ k: 'text', t: 'MAMIE', s: 'EN LIGNE', ...B });
      talk(`Allô Mamie ? Ici le plateau du Sommet. ${nm(m.cand)} a besoin de vous. ${x.q} ${seen4().map(i => `${AB[i]} : ${x.o[i]}`).join('. ')}.`); talk(m.call.txt, true, 1);
      at(A0 * 600, () => SET.shot('pair')); at(A0 * 1000, () => { SET.light('dark'); SET.turn(slot(m.cand), 1.6); SET.shot('wall', true); }); at(A0 * 1000 + 4500, () => SET.shot('pair')); at(A0 * 1000 + 30e3, () => SET.wall({ k: 'text', t: 'COUPÉ !', s: 'LES 30 SECONDES SONT FINIES', ...B })); break;
    }
    case 'mlock': {
      const m = S.m, x = tq(), c = m.cand, l = lvl(), D = m.back ? 6200 : lockMs(l), cam = p => slot(p) ? 'p1' : 'p0'; SND.music(null);
      snd('stamp'); if (l < 5) SND.track('q1500', { out: .5, alt: () => SND.play('lock') }); else SND.track('mot' + MUS[l], { from: 18 - D / 1000, out: .12, fade: .12, alt: () => SND.play('lock') }); /* la montée dure 18 s et finit pile sur la réponse */
      moods('done'); SET.mood('host', 'think'); SET.light('dark'); SET.turn(slot(c), 1.8); SET.shot(cam(c), true);
      SET.wall({ k: 'text', t: 'RÉPONSE ' + AB[m.sel], s: m.back ? 'ALORS ?' : 'DERNIER MOT', c: '#e08a00', d: '#5a3200' }); talk(m.back ? `Nous revoilà ! Vous aviez répondu ${AB[m.sel]} : ${x.o[m.sel]}. Et la bonne réponse est…` : `Réponse ${AB[m.sel]} : ${x.o[m.sel]}. C’est votre dernier mot…`);
      if (D < 6e3) { at(D * .55, () => SET.shot('host', true)); break; }
      at(D * .28, () => SET.shot('host', true)); at(D * .5, () => { SET.shot(cam(1 - c), true); SET.turn(slot(1 - c), 1.4); }); at(D * .7, () => { SET.shot('pair', true); SET.turn(slot(c), 1.8); }); at(D * .86, () => SET.shot(cam(c), true));
      if (D > 9e3) at(D * .6, () => talk(rnd(['Vous êtes bien sûrs de vous ?', 'Je vois que ça transpire, au fauteuil…', 'Vous pouviez vous arrêter, vous savez.', 'C’est une très, très grosse somme…']))); break;
    }
    case 'mpub': { // la bonne réponse… juste après la pub
      const m = S.m, show = i => { const x = ADS[m.ad[i]]; if (!x) return; CLIP.ad(x); snd('point'); talk(`${x.n}. ${x.s}`); }; SND.music(null); SND.track(null, { out: 1.4 }); moods('idle'); SET.mood('host', 'ok'); SET.light('normal'); SET.turn(-1); SET.shot('wall', true); at(1500, () => SET.shot('host', true)); SET.wall({ k: 'text', t: 'LA RÉPONSE…', s: 'JUSTE APRÈS LA PUB' });
      talk('Et la bonne réponse… on la découvre juste après la pub !'); at(700, () => snd('ooh'));
      at(PB.jin, () => { if (!lateIn) wipe(); SND.track('pub', { alt: () => SND.play('jingle') }); }); at(PB.jin + 420, () => CLIP.ad('in')); at(PB.a, () => { SND.music('lobby'); show(0); }); at(PB.b, () => show(1));
      at(PB.out, () => { SND.music(null); SND.track('finpub', { alt: () => SND.play('jingle') }); CLIP.ad('out'); }); if (lateIn) CLIP.ad('in'); break;
    }
    case 'mres': {
      const m = S.m, x = tq(), pal = SAFE[m.len].includes(m.k), l = lvl(); SND.music(null); SET.turn(-1); SET.shot('pair', true);
      if (m.res === 'stop') { const g = lvl(m.k - 1); SND.track(g > 8 ? 'part48000' : g > 3 ? 'part1500' : 'quitte', { out: .5, alt: () => SND.play('safe') }); moods('idle'); SET.mood('host', 'ok'); SET.light('win'); SET.clap(1.6); SET.wall({ k: 'text', t: eur(m.gain), s: 'VOUS VOUS ARRÊTEZ LÀ', c: '#1f5fe0', d: '#07184d' }); talk(`Vous vous arrêtez là, avec ${say(m.gain)}. La bonne réponse était ${AB[x.ok]} : ${x.o[x.ok]}.`); at(3500, () => SET.shot('crane', true)); break; }
      if (m.ok) {
        const win = m.res === 'win'; moods('ok'); SET.mood('host', 'ok'); SET.light('win', win ? '#ffd166' : '#7dffb0'); SET.clap(win ? 3 : l > 3 ? 1.5 : 1);
        if (win) { SND.track('ok1000000', { out: .05, alt: () => SND.play('win') }); if (!lateIn) { [0, 6800, 13600].forEach(ms => timers.push(setTimeout(() => { confetti(true); SET.clap(2); }, ms))); at(2500, () => { danse(0); danse(1); }); ['dan0', 'crane', 'dan1', 'host', 'wide'].forEach((s, i) => at(2600 + i * 3300, () => { SET.shot(s, true); SET.sweep(); })); at(19e3, () => { danse(0, 0); danse(1, 0); }); } }
        else if (l < 4) { SND.track('q1500', { alt: () => SND.music('deep') }); if (!lateIn) SND.over('ok200', { dip: 1.9, alt: () => SND.play('good') }); } else { SND.track('ok' + MUS[l], { out: .06, alt: () => SND.play(pal ? 'safe' : 'good') }); if (pal) at(2300, () => { SET.light('win', '#ffd166'); SET.shot('crane', true); SET.clap(2); if (!lateIn) confetti(true); }); }
        if (!win) { const d = l < 4 ? 1900 : 5800; at(DOWN(l), () => fall(d, lateIn)); at(DOWN(l) + d * .86, () => SET.wall({ k: 'text', t: eur(LAD[m.len][m.k + 1]), s: 'PROCHAINE MARCHE', c: '#1f5fe0', d: '#07184d' })); }
        if (!win || !lateIn) SET.wall({ k: 'text', t: eur(m.gain), s: win ? 'LE SOMMET EST À VOUS' : pal ? 'PALIER ATTEINT' : 'BONNE RÉPONSE', c: '#12a150', d: '#075c2c' });
        talk(win ? 'C’est la bonne réponse ! Vous êtes au sommet : un million d’euros !' : `C’est la bonne réponse ! Vous avez ${say(m.gain)}.${pal ? ' Palier atteint : cette somme est à vous, quoi qu’il arrive.' : ''}`);
      } else { // perdu : les candidats quittent le plateau
        moods('no'); SET.mood('host', 'no'); SET.light('fail'); SND.track('ko' + MUS[l], { out: .04, alt: () => SND.play('fall') }); SET.wall({ k: 'text', t: 'PERDU', s: 'VOUS REPARTEZ AVEC ' + eur(m.gain), c: '#c8202f', d: '#5a0d1a' });
        talk(`Aïe… Ce n’est pas la bonne réponse. Il fallait répondre ${AB[x.ok]} : ${x.o[x.ok]}. Vous repartez avec ${say(m.gain)}.`);
        at(l < 5 ? 3000 : l === 14 ? 8200 : 5000, () => { SND.track('quitte', { out: .5 }); SET.light('normal'); SET.clap(1.4); SET.shot('leave', true); SET.walk(0, 'out', 4600); SET.walk(1, 'out', 4600, 600); }); at(13e3, () => SET.shot('host', true));
      }
      break;
    }
    case 'end': {
      if (S.m) {
        const z = S.m, g = z.gain, win = z.res === 'win', lost = z.res === 'lose'; if (!lateIn) wipe(); SND.music(null); record(); if (lost) SET.gone(); moods(g ? 'ok' : 'no'); SET.turn(-1);
        // la sirène annonce la fin de l'émission, puis le générique défile
        if (!lateIn) { SND.track(null, { out: .8 }); SND.over('sirene', { alt: () => SND.play('stop') }); $('shade').classList.add('siren'); } SET.light('win'); SET.shot('wide', true); SET.wall({ k: 'text', t: 'C’EST LA FIN', s: 'DE L’ÉMISSION !' }); SET.clap(1.5); talk('La sirène ! C’est la fin de cette émission.');
        at(3300, () => { $('shade').classList.remove('siren'); SND.track('fin', { alt: () => SND.play(g ? 'good' : 'flat') }); SET.mood('host', 'ok'); SET.light(g ? 'win' : 'normal'); SET.clap(2); SET.wall({ k: 'text', t: eur(g), s: win ? 'AU SOMMET !' : 'VOS GAINS', c: '#1f5fe0', d: '#07184d' });
          if (!lateIn) { if (g) confetti(win); CLIP.credits(roles()); } talk(`${nm(0)} et ${nm(1)} repartent avec ${say(g)}. Merci d’avoir joué au Sommet !`, true); });
        if (!lost) { at(9e3, () => SET.shot('pair')); at(15e3, () => SET.shot('crane', true)); } at(22e3, () => SET.shot('wide'));
        break;
      }
      if (S.g) { // La Grande Soirée : le grand final
        const w = S.w; if (!lateIn) wipe(); SND.music(null); record(); if (!lateIn) { podT = performance.now() + 10200; at(2300, () => lower(w, 'remporte La Grande Soirée')); at(10100, () => lower(null)); } SET.light('dark'); SET.turn(slot(w), 2); SET.shot('crane', true); moods('done'); SET.wall({ k: 'soir' }); snd('drum', 1.6);
        at(1700, () => { [0, 1].forEach(p => SET.mood(slot(p), w === p ? 'ok' : 'no')); SET.mood('host', 'ok'); SET.light('win', tin(w)[2]); SET.shot(slot(w) ? 'dan1' : 'dan0', true); danse(w); SET.sweep(); SET.clap(3); SET.wall({ k: 'text', t: nm(w).toUpperCase(), s: 'REMPORTE LA GRANDE SOIRÉE', c: '#c98f1a', d: '#3a2606' }); if (!lateIn) { SND.play('gala'); if (w === m) setTimeout(() => SND.play('jackpot'), 1500); [0, 3400, 6800].forEach(ms => timers.push(setTimeout(() => { confetti(true); SET.clap(2); }, ms))); } talk(`${nm(w)} remporte La Grande Soirée ! Merci à vous deux, et à très vite.`); });
        ['wide', 'crowd', slot(w) ? 'dan1' : 'dan0', 'duel', 'wide'].forEach((x, i) => at(10200 + i * 4200, () => SET.shot(x, true))); at(23e3, () => danse(w, 0)); at(8200, () => SND.music('gala')); break;
      }
      if (!lateIn) wipe(); SND.music(null); const w = S.w; record(); if (!lateIn && w >= 0) { podT = performance.now() + 7800; at(1000, () => lower(w, 'remporte le duel')); at(7700, () => lower(null)); }
      at(450, () => { [0, 1].forEach(p => SET.mood(slot(p), w === p || w < 0 ? 'ok' : 'no')); SET.mood('host', 'ok'); SET.light('win', w < 0 ? null : tin(w)[2]); SET.turn(w < 0 ? -1 : slot(w), 2); SET.shot(w < 0 ? 'duel' : slot(w) ? 'dan1' : 'dan0', true); if (w >= 0) danse(w); SET.wall({ k: 'text', t: w < 0 ? 'ÉGALITÉ' : nm(w).toUpperCase(), s: w < 0 ? 'ON REMET ÇA ?' : 'REMPORTE LE DUEL', ...WA(w) }); SET.clap(2); if (!lateIn) { snd(w === o ? 'bad' : 'win'); if (w !== o) confetti(); } talk(w < 0 ? 'Égalité parfaite ! Il va falloir une revanche.' : `${nm(w)} remporte Le Grand Duel !`); });
      at(w < 0 ? 6500 : 12500, () => { if (w >= 0) danse(w, 0); SET.shot('wide'); });
    }
  }
}
function stage() { // candidats, pupitres, couleurs et habillage de la page
  const out = !!(role && S && ['lobby', 'entre'].includes(S.ph)), room = !role || !S || (out && dress), D = out && !room ? PORTES[S.ph === 'entre' ? S.door : atOf(me())] : null, M0 = room ? '' : out ? D?.k || '' : cm(); // hors du plateau, la page prend les couleurs de la porte où l'on se trouve
  const blue = M0 === 'top', vio = M0 === 'bet', grn = M0 === 'bac', gal = M0 === 'soir' || M0 === 'fer' || (!!S?.g && ['tour', 'bilan'].includes(S.ph)); SET.look(room || out ? 'red' : gal ? 'or' : blue ? SEATED.includes(S.ph) ? 'desk' : 'blue' : vio ? 'vio' : grn ? 'grn' : 'red'); tunes(); for (const [k, on] of [['blue', blue], ['vio', vio && !gal], ['grn', grn && !gal], ['gal', gal]]) document.documentElement.classList.toggle(k, on);
  const c = room ? [lk[0], teinteLibre(1, lk[0])] : [lkOf(0)[0], lkOf(1)[0]]; if (out && !room) { c[me()] = lk[0]; const o = face2(); if (o) c[1 - me()] = o.lk[0]; else if (!S.pl[1]) c[1] = teinteLibre(1, lk[0]); } SET.cols(...c); /* dans le couloir, chacun garde sa couleur à soi */ if (stage.c !== c.join()) { stage.c = c.join(); c.forEach((n, p) => FS.style.setProperty('--c' + p, TEINTES[n][1])); }
  if (room) { SET.cand(0, av, 0, lk); SET.desk(0, { name: name || 'Toi' }); SET.cand(1, null, 1); SET.desk(1, { name: '?' }); SET.plate(name.trim(), lk[0]); return; }
  for (const p of [0, 1]) {
    const x = S.pl?.[p], k = slot(p); SET.cand(k, x ? okAv(x.av) : null, p, out && p === me() ? lk : lkOf(p));
    const q = S.q, b = S.b, big = out || !x ? '' : starH() ? '★ ' + gst(p) : q ? q.kind === 'bet' ? pts(p) : q.kind === 'fer' ? ferTxt(p) : mpts(p) : b ? (b.pts[p] | 0) + (['vote', 'mark', 'heart'].includes(S.ph) ? sum(b.sc[p]) : 0) : '';
    SET.desk(k, { name: x ? nm(p) : '?', big });
  }
}
const danse = (p, on = 1) => SET.dance(slot(p), on ? lkOf(p)[4] : null);
function loge(cut = true) { SET.place('loge'); SET.light('normal'); SET.dance(0, tab === 5 ? lk[4] : null); if (cut) SET.face(yaw = 0); SET.shot(tab > 0 && tab < 4 ? 'tete' : 'loge', cut); stage(); }

/* ---------- le couloir : on marche jusqu'à une porte ---------- */
// Tout le salon s'y retrouve. Chaque page calcule la marche de son joueur et annonce, à chaque changement, sa place, sa direction et son but.
// Les autres pages refont le même trajet et corrigent l'écart en douceur. hw.moi : moi ; hw.o : les autres, par numéro de page.
// at : la porte où l'on est arrêté, ta : depuis quand, go : prêt à entrer, dn : nombre de danses, ent : la porte qu'on est en train de passer.
let hw = null, hraf = 0, yaw = 0, ptr = null;
const still = matchMedia('(prefers-reduced-motion: reduce)').matches, jump = () => still || !SET.ok, inHall = () => !!(role && S && hw && ['lobby', 'entre'].includes(S.ph)); // jump : sans animation, on passe d'une porte à l'autre d'un coup
const lim = (v, a, b) => Math.max(a, Math.min(b, v)), r2 = v => Math.round(v * 100) / 100, lx = x => lim(x, COULOIR.x0, COULOIR.x1), lz = z => lim(z, COULOIR.z0, COULOIR.z1);
const travaux = k => window.SALLE?.travaux?.(k) | 0, clos = i => travaux(PORTES[i]?.k) === 1; // travaux : 1, la porte est fermée ; 2, fermée aux autres mais ouverte pour moi (accès admin) ; 0, ouverte à tout le monde. Voir ../commun/jeux.js
const grand = i => PORTES[i]?.jeu, nomP = i => grand(i) ? PORTES[i].t : MODES[PORTES[i].k].n, icP = i => grand(i) ? ic(grand(i).i || I.star) : MODES[PORTES[i].k].i, porteDe = id => PORTES.findIndex(d => d.k === id); // grand : la fiche du jeu, derrière une porte de l'aile des grands jeux
const autres = () => hw ? [...hw.o.values()] : [], face2 = () => { const id = S?.pl?.[1 - me()]?.pid; return autres().find(o => o.pid === id) || null; }; // face2 : l'autre joueur de mon duel
const atOf = p => !hw ? -1 : p === me() ? hw.moi.at : face2()?.at ?? -1, goOf = p => !hw ? 0 : p === me() ? hw.moi.go : S.att ? 0 : face2()?.go || 0;
const marcheur = (x, z, dir = 0) => ({ x, z, dir, mx: 0, mz: 0, g: null, v: 0, at: -1, ta: 0, go: 0, dn: 0, d0: 0, lo: 0, ent: -1, ex: 0, ez: 0, end: 0 });
const zone = (x, z) => z < 1.05 ? PORTES.findIndex(d => Math.abs(x - d.x) < d.w / 2 + .3) : -1;
const place = i => { // devant une porte : la première place libre, les deux ronds d'abord
  const d = PORTES[i], pris = autres().filter(o => o.ent < 0).map(o => o.g || [o.x, o.z]), L = COULOIR.pl.map(([a, b]) => [d.x + a, b]); return [...(L.find(([x, z]) => !pris.some(q => Math.hypot(q[0] - x, q[1] - z) < .55)) || L[L.length - 1]), i];
};
function hallIn(i = -1, ou) { // on arrive : à l'angle des deux ailes, devant la porte du jeu qu'on vient de quitter, ou à la place qu'on avait
  const d = PORTES[i], h = parseInt(pid.slice(-2), 36) % 97 / 97; hw = { t: performance.now(), moi: marcheur(...(ou || (d ? [d.x + (h - .5) * 1.7, 1.45 + h * .6] : [12.2 + (h - .5) * 2.2, 1.6 + h * .7])), d ? 0 : .25), o: new Map(), keys: new Set(), sent: '', sa: 0, sig: '', sas: null }; ptr = null;
  hallGens(); hallTick(); if (!hraf) hraf = requestAnimationFrame(hallLoop);
}
const hallLoop = () => { hraf = 0; try { hallTick(); } catch (e) { console.error(e); } if (inHall()) hraf = requestAnimationFrame(hallLoop); };
const hallMsg = () => { const A = hw.moi, g = A.g || [null, null, -1], n = v => v === null ? null : r2(v); return [S.pl[1] || role === 'guest' ? 1 : 0, r2(A.x), r2(A.z), A.mx, A.mz, n(g[0]), n(g[1]), g[2], A.at, A.go, A.dn, dress ? 1 : 0, A.ta, S.ph === 'entre' ? S.door : hw.sas ? hw.sas.i : -1, clos(A.at) ? 1 : 0]; };
function hallSend() { hw.sa = performance.now(); if (room) room.presence({ w: hallMsg() }).catch(() => {}); }
const okW = w => Array.isArray(w) && w.length > 13 && w.every((n, i) => Number.isFinite(n) || (n === null && (i === 5 || i === 6)));
function hallGens() { // qui est là, et ce que chacun annonce
  const vus = new Set();
  for (const p of peers) {
    const q = p.presence, w = q?.w; if (p.isMe || q?.x !== VER || !q.pid || q.pid === pid || !okW(w)) continue; vus.add(p.peer); let o = hw.o.get(p.peer); const k = w.join(), porte = v => PORTES[v] ? v : -1;
    if (!o) { hw.o.set(p.peer, o = marcheur(lx(w[1]), lz(w[2]))); o.id = p.peer; o.d0 = w[10]; o.emo = q.e?.n || 0; }
    if (q.lk !== o.lk0) { o.lk0 = q.lk; o.lk = okLk(q.lk); } Object.assign(o, { pid: String(q.pid).slice(0, 12), nom: String(q.name || '').slice(0, 20) || 'Quelqu’un', av: okAv(q.av), j: q.j || null, libre: !w[0] && !q.j && !w[14], hors: !!w[14] });
    if (q.e && q.e.n !== o.emo) { o.emo = q.e.n; if (EMO[q.e.k]) bubble(o.id, q.e.k); }
    if (k === o.k) continue; const x = lx(w[1]), z = lz(w[2]), X = o.x + o.ex, Z = o.z + o.ez, far = !o.k || jump() || Math.hypot(X - x, Z - z) > 4; o.k = k;
    Object.assign(o, { x, z, mx: Math.sign(w[3]), mz: Math.sign(w[4]), g: w[5] === null || w[6] === null ? null : [lx(w[5]), lz(w[6]), porte(w[7])], at: porte(w[8]), go: w[9] ? 1 : 0, dn: w[10], lo: w[11] ? 1 : 0, ta: w[12], ent: porte(w[13]), ex: far ? 0 : X - x, ez: far ? 0 : Z - z });
  }
  for (const id of [...hw.o.keys()]) if (!vus.has(id)) hw.o.delete(id);
}
const elan = o => 1 + (o.g ? lim((Math.hypot(o.g[0] - o.x, o.g[1] - o.z) - 4) * .22, 0, 1.6) : lim((o.run - .9) * .9, 0, .55)); // quand le but est loin, ou après une seconde de marche, on se met à courir ; moins vite au clavier, car l'autre écran apprend l'arrêt avec un léger retard
function stride(o, dt) { // un pas : vers son but, ou dans la direction des flèches
  let dx = o.mx, dz = o.mz, n = Math.hypot(dx, dz); o.run = n && !o.g ? (o.run || 0) + dt : 0; const vit = COULOIR.pas * elan(o), st = vit * dt;
  if (o.g) { dx = o.g[0] - o.x; dz = o.g[1] - o.z; n = Math.hypot(dx, dz); if (jump() || n <= st + .01) { if (n > .15) o.dir = Math.atan2(dx, dz); [o.x, o.z] = o.g; o.g = null; o.v = 0; return; } }
  o.v = n ? vit : 0; if (!n) return; o.dir = Math.atan2(dx, dz); o.x = lx(o.x + dx / n * st); o.z = lz(o.z + dz / n * st);
}
const vers = o => PORTES[o.at] ? o.x < PORTES[o.at].x - .1 ? 2.85 : o.x > PORTES[o.at].x + .1 ? -2.85 : Math.PI : o.dir; // devant une porte, on la regarde
function goTo(g) { const A = hw?.moi; if (!A || S.ph !== 'lobby' || dress || hw.sas || (g[2] >= 0 && A.at === g[2])) return; A.mx = A.mz = 0; hw.keys.clear(); A.g = g; hallTick(); }
function aim(x, y) { const h = SET.pick(x, y); if (!h) return; if (hw) hw.file = -1; if (h.door >= 0) goTo(place(h.door)); else goTo([h.x, h.z, -1]); }
const passe = (o, d, cote, u) => { const e = u * u * (3 - 2 * u); o.de = o.de || [o.x + o.ex, o.z + o.ez]; return [o.de[0] + (d.x + cote * .55 - o.de[0]) * e, o.de[1] + (-4.1 - o.de[1]) * e, Math.PI, u > 0 && u < 1 ? 2.4 : 0]; }; // passer une porte : u, de 0 à 1
function hallTick() { // appelé à chaque image, et cinq fois par seconde même quand l'onglet est caché
  if (!inHall()) return tags(false); const now = performance.now(), dt = Math.min(1.2, (now - hw.t) / 1000), A = hw.moi, L = autres(), moi = TEINTES[lk[0]][1], big = [], la = [], duel = S.ph === 'entre' ? PORTES[S.door] || PORTES[2] : null, P = duel && !S.bot ? face2() : null; hw.t = now; // P : l'autre joueur du duel, quand la porte s'ouvre pour nous deux
  // les autres
  for (const o of L) {
    if (o === P) continue; if (o.ent >= 0) { o.te = o.te || now; o.u = lim((now - o.te) / 1950, 0, 1); if (o.u < 1) big.push(o.ent); continue; } o.te = 0; o.de = null; o.u = 0;
    stride(o, dt); if (o.at >= 0) o.dir = vers(o); o.ex *= Math.exp(-7 * dt); o.ez *= Math.exp(-7 * dt);
  }
  // moi
  if (S.ph === 'lobby' && !hw.sas) {
    if (!dress) {
      const k = hw.keys, x = k.has('r') - k.has('l'), z = k.has('d') - k.has('u'); if (x || z) { A.mx = x; A.mz = z; A.g = null; hw.file = -1; } else A.mx = A.mz = 0;
      if (ptr?.w && now - ptr.t > 150) { ptr.t = now; aim(ptr.x, ptr.y); } // doigt maintenu : on continue à marcher vers lui
    } else { A.g = null; A.mx = A.mz = 0; }
    const g = A.g; if ((g || A.mx || A.mz) && A.at >= 0) { A.at = -1; A.go = 0; } if (g || A.mx || A.mz) A.end = 0; stride(A, dt);
    if (g && !A.g && g[2] >= 0) { // arrivé devant une porte
      A.at = g[2]; A.ta = Math.round(Date.now() / 50) / 20; A.dir = vers(A); if (!grand(A.at)) mode(A.at); if (hw.file === A.at) { hw.file = -1; if (grand(A.at)) entrer(A.at); }
    } else if (!A.g && !A.mx && !A.mz && !dress) {
      const i = A.at < 0 ? zone(A.x, A.z) : -1, trop = L.find(o => o.ent < 0 && !o.v && !o.g && Math.hypot(o.x - A.x, o.z - A.z) < .5 && (A.at < 0 || o.at < 0 || o.ta < A.ta || (o.ta === A.ta && o.pid < pid)));
      if (i >= 0) A.g = place(i); else if (trop) A.g = A.at >= 0 ? place(A.at) : [lx(A.x + (A.x < trop.x ? -.9 : .9)), A.z, -1]; // tout près d'une porte, on s'y range ; et on ne reste pas l'un dans l'autre
    }
  }
  // qui danse
  for (const o of [A, ...L]) { const id = o === A ? 0 : o.id; if (o.dn !== o.d0) { o.d0 = o.dn; o.end = now + 4600; SET.dance(id, null); SET.dance(id, (o === A ? lk : o.lk)[4]); } if (o.end && (now > o.end || o.v)) { o.end = 0; SET.dance(id, null); } }
  const say = [A.mx, A.mz, A.g, A.at, A.go, A.dn, dress, hw.sas?.i, S.ph, role, !!S.pl[1], A.v ? '' : [r2(A.x), r2(A.z)]] + ''; if (say !== hw.sent ? now - hw.sa > 60 : A.v && now - hw.sa > 400) { hw.sent = say; hallSend(); }
  // la scène
  if (!dress) {
    const rond = (o, c) => { if (o.at < 0) return; const x = o.x - PORTES[o.at].x, z = o.z; la.push([o.at, z < .7 ? x < 0 ? 0 : 1 : -1, c]); };
    let p = [A.x, A.z, A.dir, A.v];
    if (duel) { // les deux passent la porte ensemble
      const u = lim((el() / 1000 - (S.bot ? 1.15 : .35)) / 1.95, 0, 1), B = S.bot ? hw.ordi = hw.ordi || marcheur(duel.x + (A.x < duel.x ? 1 : -1) * COULOIR.pose, COULOIR.zp) : P, s = B && B.x < A.x ? 1 : -1; big.push(S.door); p = passe(A, duel, s, u); if (S.bot) { const q = passe(B, duel, -s, u); SET.put(1, q[0], q[1], u ? q[2] : vers({ ...B, at: S.door }), q[3]); } else if (P) { P.u = u; P.cote = -s; }
    } else if (hw.sas) { const u = lim((now - hw.sas.t - 250) / 1500, 0, 1); big.push(hw.sas.i); p = passe(A, PORTES[hw.sas.i], 0, u); } else rond(A, moi);
    SET.put(0, ...p); const ids = new Set();
    for (const o of L) { if (o.lo || o.u >= 1) continue; ids.add(o.id); SET.passant(o.id, o.av, o.lk); if (o === P || o.ent >= 0) SET.put(o.id, ...passe(o, PORTES[o === P ? S.door : o.ent], o.cote || 0, o.u)); else { SET.put(o.id, o.x + o.ex, o.z + o.ez, o.dir, o.v); rond(o, TEINTES[o.lk[0]][1]); } }
    SET.reste(ids); const open = [...new Set(la.map(q => q[0]))].filter(i => !clos(i) && (grand(i) || la.filter(q => q[0] === i).length > 1));
    SET.hall({ la, big, open, ordi: !!(duel && S.bot), goal: A.g && A.g[2] < 0 && !jump() ? [A.g[0], A.g[1], moi] : null, ...(A.at >= 0 && !duel ? { door: A.at } : {}) }); if (!duel) SET.shot(hw.sas ? 'entre' : A.at >= 0 ? 'porte' : 'hall');
  }
  if (S.ph === 'lobby') paire(); if (!inHall()) return; if (hw.vue && now - (hw.vt || 0) > 120) { hw.vue = false; hw.vt = now; view(); }
  const al = A.x > COULOIR.m + (hw.al ? -.4 : .4); if (al !== hw.al) { if (hw.al !== undefined && !dress) SND.play('toc', .5); hw.al = al; } // al : on est du côté des grands jeux
  const B = face2(), sig = [A.at, A.go, al, B?.at ?? -1, B?.go | 0, !!S.att].join(); if (sig !== hw.sig) { const was = hw.sig.split(','); hw.sig = sig; if (B && !S.att && (was[3] === '-1' || was[5] === 'true')) SND.play('accord'); else if (A.at >= 0 && +was[0] !== A.at) SND.play('pick'); view(); }
  tags(S.ph === 'lobby' && !hw.sas);
}
const mode = i => { const k = PORTES[i].k; if (role !== 'host' || S.set.mode === k || clos(i)) return; S.set.mode = k; loc.set('gd-set', S.set); };

/* ---------- qui joue avec qui ---------- */
// Devant une porte télé, les duos se forment tout seuls : le premier arrivé arbitre, le deuxième le rejoint. Dès que l'un des deux s'éloigne, chacun redevient libre.
const muets = new Map(), duels = {}; // muets : qui n'a pas répondu, et jusqu'à quand on le laisse tranquille ; duels : les parties gagnées contre chacun, [moi, l'autre]
const partie = () => { // ma partie, avec personne en face pour l'instant
  const set = { mode: 'map', lv: 1, len: 1, packs: [0, 1, 2, 3], bp: [0, 1, 2, 3], jok: true, stop: true, rap: true, pub: true, ...(loc.get('gd-set') || {}) };
  if (!(set.pk >= 2)) { set.packs = [...new Set([...(set.packs || []), 4, 5])].filter(i => PACKS[i]).sort(); set.pk = 2; } // les nouvelles familles de catégories sont cochées d'office la première fois
  if (!Object.hasOwn(MODES, set.mode) || travaux(set.mode) === 1) set.mode = 'map';
  return { ver: VER, id: rid(), rev: 0, st: 1, ph: 'lobby', dl: 0, pause: null, now: Date.now(), set, pl: [{ pid, name, av, lk }, null], wins: [0, 0], bot: false };
};
function seul(mot) { // je redeviens libre, sans bouger de ma place
  role = 'host'; host = null; mine = null; priv = {}; offset = null; inp = { st: 1 }; log = []; emoSeen = undefined; gone = 0; S = partie(); if (hw) { hw.moi.go = 0; if (hw.moi.at >= 0 && !grand(hw.moi.at)) mode(hw.moi.at); } pub(); if (mot) toast(mot);
}
function auCouloir(mot, i = S?.door ?? -1, ou) { // retour au couloir, devant la porte i
  loc.del('gd2-host'); loc.del('gd2-guest'); role = 'host'; host = null; mine = null; hw = null; dress = false; priv = {}; inp = { st: 1 }; gone = 0; tunes.k = ''; down = false; $('shade').classList.remove('siren'); offset = null; log = []; emo = null; emoSeen = undefined;
  S = partie(); if (PORTES[i]) S.door = i; if (ou) S.ou = ou; hold = 0; direct(); delete S.ou; pub(); if (mot) toast(mot); scrollTo(0, 0);
}
function paire() {
  const A = hw.moi, now = Date.now(), tele = A.at >= 0 && !grand(A.at) && !clos(A.at) && !dress;
  if (role === 'guest') { // je suis arrivé en deuxième : la partie est chez l'autre
    const P = peerOf(host), h = P?.presence?.h, moi = h?.pl?.[1]?.pid === pid, o = autres().find(q => q.pid === host);
    if (!tele || !P || !o || o.at !== A.at) return seul(); if (S.att ? !moi && (h?.pl?.[1] || now - joined > 3500) : !moi) { muets.set(host, now + (S.att ? 9e3 : 0)); seul(); } return;
  }
  if (S.pl[1]) { // j'arbitre, et quelqu'un est avec moi
    const P = guestPeer(), o = face2(); if (!tele || !P || !o || o.at !== A.at) { S.pl[1] = null; A.go = 0; S.wins = [0, 0]; return pub(); }
    const G = guestOf(P.presence); if (JSON.stringify(G) !== JSON.stringify(S.pl[1])) { S.foe = G.name; S.pl[1] = G; return pub(); }
    if (goOf(0) && goOf(1)) { S.set.mode = PORTES[A.at].k; loc.set('gd-set', S.set); S.door = A.at; step('entre', T.entre); } return;
  }
  if (!tele) return; const L = autres().filter(o => o.at === A.at && o.ent < 0 && !o.lo), avant = (a, b) => a.ta - b.ta || (a.pid < b.pid ? -1 : 1);
  const c = peers.find(p => !p.isMe && p.presence?.j === pid && L.some(o => o.id === p.peer));
  if (c) { const G = guestOf(c.presence); S.pl[1] = G; S.foe = G.name; S.wins = [...(duels[G.name] || [0, 0])]; mode(A.at); return pub(); }
  if (now / 1000 - A.ta < .5) return; const F = [...L.filter(o => o.libre && !(muets.get(o.pid) > now)), { ta: A.ta, pid }].sort(avant), r = F.findIndex(o => o.pid === pid);
  if (r % 2) { // je suis le deuxième d'un duo : je rejoins le premier
    const o = F[r - 1]; role = 'guest'; host = o.pid; mine = null; offset = null; log = []; joined = now; inp = { st: -1 }; emoSeen = undefined; gone = 0; A.go = 0; S = { ...S, att: 1, rev: -1, pl: [{ pid: o.pid, name: o.nom, av: o.av, lk: o.lk }, { pid, name, av, lk }], wins: [0, 0] }; send(); view();
  }
}
const reste = () => S.bot || (role === 'host' ? !!guestPeer() : peerOf(host)?.presence?.h?.pl?.[1]?.pid === pid); // l'autre joueur est-il encore dans la partie ?
function entrer(i) { // une porte de grand jeu : elle s'ouvre, on passe, le rideau tombe et le jeu se charge
  const j = grand(i); if (!j || hw.sas || clos(i)) return; const A = hw.moi; A.go = 1; hw.sas = { i, t: performance.now() }; SND.play('door'); tags(false); hallTick(); view(); setTimeout(() => { if (hw?.sas) window.SALLE?.aller(j.id); }, jump() ? 60 : 900);
  setTimeout(() => { if (hw?.sas) { hw.sas = null; hw.moi.go = 0; hw.moi.de = null; view(); } }, 9000); // si la salle n'a pas pu l'ouvrir
}

/* ---------- les noms au-dessus des têtes ---------- */
const TAG = new Map();
function tags(on) { // une flèche au bord de l'écran pour ceux qui sont plus loin
  const e = $('tags'); if (!on || dress || !SET.ok) { if (!e.hidden) e.hidden = true; return; } e.hidden = false; const R = frame.box || { x: 0, y: 50, w: innerWidth, h: innerHeight }, l = R.x + 44, r = R.x + R.w - 14, vus = new Set(), bords = [[], []];
  const pose = (id, t, c, X, Y, cls, z) => { let d = TAG.get(id); if (!d) { d = document.createElement('div'); e.append(d); TAG.set(id, d); } vus.add(id); const k = 'tag' + cls; if (d.className !== k) d.className = k; if (d.textContent !== t) d.textContent = t; d.style.setProperty('--c', c); d.style.zIndex = z; d.style.transform = `translate(${Math.round(X)}px,${Math.round(Math.max(R.y + 26, Y))}px)`; };
  for (const o of [hw.moi, ...autres()]) {
    const moi = o === hw.moi; if (!moi && (o.ent >= 0)) continue; const a = o.lo ? null : SET.anchor(moi ? 0 : o.id, true), c = TEINTES[(moi ? lk : o.lk)[0]][1], n = moi ? name : o.nom;
    if (!moi && (!a || a.x < l || a.x > r)) { bords[o.x < hw.moi.x ? 0 : 1].push([n + (o.lo ? ' · dans la loge' : ''), c]); continue; } if (a) pose(moi ? 'moi' : o.id, n + (o.go ? ' · OK' : ''), c, a.x, a.y, o.go ? ' pret' : '', Math.round(o.z * 10) + 10);
  }
  bords.forEach((L, i) => { if (L.length) pose('b' + i, L.length > 3 ? L.slice(0, 2).map(q => q[0]).join(', ') + ` +${L.length - 2}` : L.map(q => q[0]).join(', '), L.length > 1 ? '#ffe9c4' : L[0][1], i ? r : l, R.y + R.h * .5, i ? ' off' : ' off g', 60); });
  for (const [id, d] of TAG) if (!vus.has(id)) { d.remove(); TAG.delete(id); }
}
SET.onstep = (x, moi) => { if (inHall()) { const v = moi ? 1 : .35 * lim(1.3 - Math.abs(x - hw.moi.x) / 7, 0, 1); if (v > .04) SND.play('pas', v); } };
// Musiques à télécharger (load) et à préparer (warm) un peu avant leur moment, pour qu'elles partent pile à l'heure
function tunes() {
  if (!role || !S || S.set?.mode !== 'top') return; const ph = S.ph, m = S.m, k = ph + (m?.k ?? ''); if (tunes.k === k) return; tunes.k = k;
  const R = ['rapide-question', 'rapide-reponses', 'rapide-resultat', 'rapide-gagnant', 'rapide-fauteuil'], J = ['bip', 'appel', 'vote'], set = i => [...(i < 4 ? ['ok200'] : ['ok' + MUS[i]]), ...(i > 4 ? ['mot' + MUS[i]] : []), 'ko' + MUS[i]];
  if (ph === 'lobby') { SND.load(['generique', 'candidats', ...R, 'installe', 'pyramide', 'jokers', 'premiere', 'q1500', 'ok200', 'ko1500']); SND.warm(['generique', 'candidats']); }
  else if (ph === 'intro') { SND.load([...R, 'installe', 'pyramide', 'jokers', 'premiere', 'q1500', ...set(0)]); SND.warm(['candidats', 'rapide-question']); }
  else if (ph === 'mfq' || ph === 'mfa') SND.warm(R.slice(1)); else if (ph === 'mfr') SND.warm(['installe']);
  else if (ph === 'mseat') SND.warm(m.bis ? ['premiere', 'q1500'] : ['pyramide', 'jokers']); else if (ph === 'mpyr') SND.warm(['premiere', 'q1500', 'ok200']);
  else if (ph === 'mq') { const l = lvl(), n = lvl(m.k + 1); SND.load(['q' + MUS[l], ...set(l), 'quitte', ...(S.set.jok ? J : []), 'q' + MUS[n], ...set(n), ...(l > 2 ? ['part1500', 'pub', 'finpub'] : []), ...(l > 7 ? ['part48000'] : []), 'sirene', 'fin']); SND.warm([...set(l), ...(l > 4 ? ['pub'] : [])]); }
  else if (ph === 'mres') SND.warm(m.res ? ['sirene', 'fin'] : ['q' + MUS[lvl(m.k + 1)]]);
}
const roles = () => { // générique de fin
  const m = S.m, n = m.res === 'win' ? m.N : m.k; return [['Le Sommet'], ['Au fauteuil', nm(0)], [S.bot ? 'Au conseil' : 'Au fauteuil aussi, chacun son tour', nm(1)], ['À la présentation', 'Une télé avec un nœud papillon'], ['Au téléphone', 'Mamie'], ...(m.f && m.f.w >= 0 ? [['Doigts les plus rapides', nm(m.f.w)]] : []), ['Dans le public', '130 figurants qui applaudissent tout'], ['Maquillage', 'Aucun, et ça se voit'], ['Verre d’eau du présentateur', 'Toujours plein'], ...(m.pb ? [['Publicités', 'Des marques qui n’existent pas']] : []), ['Bonnes réponses', `${n} sur ${m.N}`], ['Jokers grillés', String(m.ju | 0)], ['Le chèque', eur(m.gain)], ['Aucun million d’euros', 'n’a été versé pendant cette émission'], ['Merci d’avoir joué !']];
};
const owns = () => { const q = S.q, a = [...q.own]; if (S.ph === 'show' && shown()) q.gets.forEach(c => a[c] = q.who); return a; };
const own = p => owns().filter(x => x === p).length;
const mpts = p => mapPts(owns(), S.q.bt, p), newDuo = () => { const q = S.q; if (q.kind !== 'map' || q.who < 0) return []; const a = [...q.own]; q.gets.forEach(c => a[c] = q.who); const b = duos(q.own, q.bt, q.who); return duos(a, q.bt, q.who).filter(t => !b.includes(t)); }; /* paires complétées à ce tour */
// La Grande Soirée : étoiles affichées (celles de l'épreuve n'arrivent qu'au moment où elles tombent), avance au Bras de fer
const starH = () => !!S?.g && (['roue', 'tour', 'bilan', 'intro'].includes(S.ph) || (S.ph === 'end'));
const gst = p => (S.g.st[p] | 0) - (S.ph === 'bilan' && el() < BIL && (S.w === p || S.w < 0) ? S.g.k + 1 : 0);
const ferTxt = p => { const v = p ? -ferNow() : ferNow(); return v > 0 ? '+' + v : v < 0 ? '−' + -v : '0'; };
const rope = (from, to = from, cls = '') => { // le rail : mon camp à gauche, celui de l'autre à droite
  const q = S.q, m = me(), o = 1 - m, G = q.G, pc = v => (50 - 50 * mine2(v) / G).toFixed(2) + '%', lead = to === 0 ? 'au centre' : `à ${crs(Math.abs(to))} du centre, côté ${nm(to > 0 ? 0 : 1)}`;
  return `<div class="rope ${cls}" role="img" aria-label="Curseur ${esc(lead)}, sur ${G | 0}"><b style="--c:${COL[m]}">${esc(nm(m))}</b><div class="rail" style="--l:${COL[m]};--r:${COL[o]};--a:${pc(from)};--b:${pc(to)}">${Array.from({ length: 2 * G - 1 }, (_, i) => `<i class="${i === G - 1 ? 'mid' : ''}" style="left:${((i + 1) * 50 / G).toFixed(2)}%"></i>`).join('')}<span class="kn">${ic(I.star)}</span></div><b class="r" style="--c:${COL[o]}">${esc(nm(o))}</b></div>`;
};
const strs = (n, cls = '') => `<span class="strs ${cls}" role="img" aria-label="${etl(n | 0)}">${Array.from({ length: n | 0 }, (_, k) => `<i style="--k:${k}">${ic(I.star)}</i>`).join('')}</span>`;
const WCL = { map: '#c62a3a', bet: '#7436da', bac: '#24834f', fer: '#a06c12' };
const evBar = () => { const g = S.g, n = g.n | 0, L = Array.from({ length: n + 1 }, (_, i) => { const r = g.res[i], k = i === n ? 'fer' : r ? r.m : i === g.k && g.cur ? g.cur : ''; return `<li class="${i < g.k || (i === g.k && S.ph === 'bilan') ? 'l' : i === g.k ? 'n' : ''}" style="--t:${k ? WCL[k] : '#ffffff1f'}">${k ? MI(k).i : '<b>?</b>'}<small>${i === n ? 'Finale' : etl(i + 1).replace(/^\S+/, i + 1)}</small></li>`; }); return `<ol class="evb" aria-label="Déroulé de la soirée">${L.join('')}</ol>`; }; // le fil de la soirée
const pts = p => S.q.pts[p] + (S.ph === 'show' && shown() ? (S.q.who === p ? S.q.gain : 0) + (p !== S.q.turn && parOK(S.q) ? 1 : 0) : 0);
function record() { // palmarès gardé sur cet appareil
  if (S.m) { loc.set('gd-top', Math.max(loc.get('gd-top') | 0, S.m.gain | 0)); return; }
  const m = me(), n = nm(S.bot ? 1 : 1 - m); duels[n] = [S.wins[m] | 0, S.wins[1 - m] | 0]; const P = loc.get('gd-pal') || {}; if (P.last === S.id) return; const r = Object.hasOwn(P, '_' + n) ? P['_' + n] : [0, 0, 0]; r[S.w < 0 ? 2 : S.w === m ? 0 : 1]++; P['_' + n] = r; P.last = S.id; loc.set('gd-pal', P);
}

/* ---------- affichage ---------- */
let lastKey = '', toastT = 0, hold = 0, selAt = -1e9;
const spx = b => ['', 'Catégorie piège : la case dorée compte triple', 'Manche éclair : 45 secondes, 5 catégories', `Lettre interdite : aucun ${b.ban} dans les réponses`][b.sp | 0];
const opg = c => `<small>${esc(nm(1 - me()))}</small><span>${Array.from({ length: S.b.cats.length }, (_, i) => `<i class="${i < c ? 'l' : ''}"></i>`).join('')}</span>`; // où en est l'autre, sans voir ses réponses
function bacLive() { // Bac barré, pendant l'écriture : l'autre avance, une catégorie change, une réponse est copiée
  const b = S.b, m = me(), o = 1 - m, x = oi(), n = b.cats.length;
  if (bacK.st !== S.st || bacK.id !== S.id) bacK = { st: S.st, id: S.id, cats: [...b.cats], cnt: 0, pk: 0, pkd: 0 };
  const c = x.done ? n : Math.min(n, x.cnt | 0), e = $('opg');
  if (e && e.dataset.k !== '' + c) { e.dataset.k = c; e.innerHTML = opg(c); }
  if (c > bacK.cnt && !inp.done) SND.play('chalk', .25); bacK.cnt = c;
  b.cats.forEach((k, i) => { // Change-moi ça : la case concernée repart de zéro, chez les deux joueurs
    if (k === bacK.cats[i]) return; bacK.cats[i] = k; const by = (b.sws || []).filter(w => w[0] === i).pop()?.[1];
    if (inp.st === S.st) { if (Array.isArray(inp.a)) { inp.a[i] = ''; inp.cnt = inp.a.filter(Boolean).length; } if (inp.dbl === i) inp.dbl = -1; }
    const f = $('a' + i); if (f) f.value = ''; SND.play('swap'); toast(`${by === m ? 'Tu changes' : nm(o) + ' change'} une catégorie : « ${catName(k)} »`); hold = 0; send(); view();
  });
  const pk = b.pk || [];
  if (pk[m] && !bacK.pk) { bacK.pk = 1; peekAt = performance.now(); SND.play('peek'); hold = 0; view(); setTimeout(() => { hold = 0; view(); }, 6100); }
  if (pk[o] && !bacK.pkd) { bacK.pkd = 1; SND.play('peek'); toast(`${nm(o)} a copié sur toi et a vu ta réponse « ${pk[o].a} » !`); }
  if (role === 'guest' && b.cq && !pk[0] && inp.pk === undefined) { const src = peekOf(inp.st === S.st ? inp.a : []); if (src) { inp = { ...(inp.st === S.st ? inp : { st: S.st }), pk: src }; send(); } }
}
const catName = c => PACKS[Math.floor(c / 100)]?.l[c % 100] || 'Catégorie';
const face = p => { const x = S?.pl?.[p], s = x ? SET.pic(okAv(x.av), lkOf(p)) : ''; return s ? `<img src="${s}" alt="">` : `<span class="no-pic">${esc(nm(p)[0] || '?')}</span>`; };
// Portraits de la loge : ils arrivent un par un, sans bloquer la page
const picQ = new Map(); let picR = 0;
const picK = (a, l) => [a, l[0] | 0, l[1] | 0, l[2] | 0, l[3] | 0].join('-');
function img(a, l) { const u = SET.pic(a, l, true), k = picK(a, l); if (!u && SET.ok) { picQ.set(k, [a, l]); if (!picR) picR = requestAnimationFrame(picGo); } return `<img data-p="${k}" ${u ? `src="${u}"` : ''} alt="">`; }
function picGo() { picR = 0; const t = performance.now(); for (const [k, [a, l]] of picQ) { picQ.delete(k); const u = SET.pic(a, l); if (u) document.querySelectorAll(`img[data-p="${k}"]`).forEach(e => { e.src = u; }); if (performance.now() - t > 9) break; } if (picQ.size) picR = requestAnimationFrame(picGo); }
// Les gens du salon : leur tête, leurs noms, et où ils sont
const salon = () => (window.SALLE?.gens() || []).filter(g => !g.moi), nomG = g => esc(g.nom || 'Quelqu’un'), noms = L => L.length > 3 ? `<b>${nomG(L[0])}</b>, <b>${nomG(L[1])}</b> et ${L.length - 2} autres` : L.map((g, i) => `${i ? i === L.length - 1 ? ' et ' : ', ' : ''}<b>${nomG(g)}</b>`).join('');
const tete = g => { const s = SET.ok ? SET.pic(okAv(g.av), okLk(g.lk)) : ''; return s ? `<img src="${s}" alt="">` : `<span class="no-pic">${nomG(g)[0]}</span>`; }, tetes = (L, moi) => L.length || moi ? `<span class="wh" aria-hidden="true">${moi ? tete({ nom: name, av, lk }) : ''}${L.slice(0, 3).map(tete).join('')}${L.length > 3 ? `<i>+${L.length - 3}</i>` : ''}</span>` : '';
const phrase = L => { // où est tout le monde, en une phrase
  const ou = new Map(); for (const g of L) { const j = grand(porteDe(g.lieu)), k = j ? `dans <b>${esc(j.t)}</b>` : g.lieu === 'plateau' ? `sur le plateau, à <b>${esc(g.quoi)}</b>` : g.lieu === 'couloir' ? 'dans le couloir' : 'dans la loge'; ou.set(k, [...(ou.get(k) || []), g]); }
  return [...ou].map(([k, l]) => `${noms(l)} ${l.length > 1 ? 'sont' : 'est'} ${k}`).join(', ') + '.';
};
const RAYONS = [ // nom, liste, choix en cours, dessin
  ['Perso', () => AVATARS, () => av, 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM9 10v.1M15 10v.1M8 14.5c2 2.5 6 2.5 8 0'],
  ['Chapeau', () => CHAPEAUX, () => lk[1], 'M2.5 18h19M7 18V5h10v13M7 14h10'],
  ['Lunettes', () => LUNETTES, () => lk[2], 'M2 9.5l2 1.5M22 9.5L20 11M7.5 9a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7zM16.5 9a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7zM11 12h2'],
  ['Moustache', () => MOUSTACHES, () => lk[3], 'M12 10.5C10.5 8 7 8 5.5 10.5 4.5 12.300 3 12.5 2 11.700c.5 3.5 4 5 7 4 1.5-.5 2.5-1.5 3-2.700.5 1.200 1.5 2.200 3 2.700 3 1 6.5-.5 7-4-1 .8-2.5.6-3.5-1.200C17 8 13.5 8 12 10.5z'],
  ['Tenue', () => TEINTES.map(t => t[0]), () => lk[0], 'M8 4L2.5 7l2 4L7 10v10h10V10l2.5 1 2-4L16 4c-1 2.5-7 2.5-8 0z'],
  ['Danse', () => DANSES, () => lk[4], 'M9 18V6l11-2v12M9 18a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0zM20 16a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0z']],
  RI = [-1, 1, 2, 3, 0, 4]; // les rayons de la loge, et leur place dans la tenue
const opt = (on, a, v, txt, dis) => `<button class="o" id="o-${a}-${v}" data-a="${a}" data-v="${v}" aria-pressed="${!!on}" ${dis ? 'disabled' : ''}>${txt}</button>`;
function toast(t) { $('toast').textContent = t; $('toast').hidden = false; clearTimeout(toastT); toastT = setTimeout(() => $('toast').hidden = true, 5000); }
const cap = (t, s = '', x = '') => `<div class="cap"><div><h2>${t}</h2>${s ? `<p>${s}</p>` : ''}</div>${x}</div>`;
const readyBtn = (txt = 'Continuer') => `<button class="go" id="ready" data-a="ready" ${inp.ready ? 'disabled' : ''}>${inp.ready ? 'On attend ' + esc(nm(1 - me())) : txt}</button>`;
const oready = () => `<small class="${oi().ready ? 'ok' : 'hint'}">${esc(nm(1 - me()))} ${oi().ready ? 'est prêt à continuer' : 'n’a pas encore validé'}</small>`;
const steps = (n, c) => `<div class="step" role="img" aria-label="Étape ${c + 1} sur ${n}">${Array.from({ length: n }, (_, i) => `<i class="${i < c ? 'l' : i === c ? 'n' : ''}"></i>`).join('')}</div>`;
const jokers = () => { const q = S.q, m = me(); if (!S.set.jok) return ''; const map = q.kind === 'map', d = ['', map ? 'Gagne aussi une case au hasard' : 'Points doublés si tu as juste', map ? 'La case gagnée devient imprenable' : 'Si tu rates, tu rejoues avec un autre thème'], n = ['', 'Coup double', map ? 'Verrou' : 'Seconde chance'], i = ['', 'dbl', map ? 'lock' : 'redo']; return `<div class="joks">${[1, 2].map(j => `<button id="jk${j}" data-a="jok" data-v="${j}" aria-pressed="${inp.j === j}" ${q.jk[m][j] && inp.pick === undefined ? '' : 'disabled'} title="${d[j]}">${ic(I[i[j]])}<span>${n[j]}${q.jk[m][j] ? `<br><small>${d[j]}</small>` : ' : utilisé'}</span></button>`).join('')}</div>`; };
const bar = (from, ms) => { const e = el(); return `<div class="tbar"><i style="animation-duration:${ms}ms;animation-delay:${Math.round(from - e)}ms"></i></div>`; }; // temps qui file, recalé si l'écran se redessine
const skip = (txt = 'Passer') => `<div class="foot"><button id="skp" data-a="ready" data-t="${txt}">${txt}</button></div>`;
// Le Sommet : la question, ses quatre réponses, l'échelle, et ce que chacun peut faire selon le moment
function topHTML(ph) {
  const m = S.m, x = tq(), c = m.cand, my = c === me(), L = LAD[m.len], o = oi(), I0 = inp.st === S.st ? inp : {}, res = ph === 'mres', rv = rvCount(), open = ph === 'mq' && rv > 3, read = ph === 'mq' && rv < 4, half = ph === 'mj' && m.jx === 0, pal = SAFE[m.len].includes(m.k);
  const selC = open ? (my ? I0.sel : o.sel) : m.sel >= 0 ? m.sel : undefined, selP = open ? (my ? o.sel : I0.sel) : undefined; // choix du fauteuil, conseil du partenaire
  if (ph === 'mq' && rv < 0) return `<div class="soon"><b>Question ${m.k + 1}</b><span>pour ${eur(L[m.k])}</span><em aria-hidden="true"><i></i><i></i><i></i></em></div>`;
  const opts = x.o.map((t, i) => {
    const hid = m.hid.includes(i), off = i >= rv, cls = [off ? 'off' : '', i === rv - 1 && ph === 'mq' && performance.now() - rvAt < 500 ? 'new' : '', hid && !half ? 'gone' : '', !hid && i === selC && !res ? 'sel' : '', open && i === I0.sel && performance.now() - selAt < 450 ? 'hit' : '', ph === 'mlock' && i === m.sel ? 'lockd' : '', res && i === x.ok ? 'good' : '', res && i === m.sel && m.ok === false ? 'bad' : ''].join(' ');
    return `<button id="o${i}" data-a="sel" data-v="${i}" class="${cls}" style="--k:${i};--r1:${12 + (i * 37 + m.i * 13) % 44}%;--r2:${10 + (i * 53 + m.i * 7) % 52}%;--r3:${14 + (i * 29 + m.i * 19) % 40}%" ${open && !hid && !I0.fin ? '' : 'disabled'}>${m.poll && !hid ? `<i class="poll" style="--w:${m.poll[i] | 0}%"></i>` : ''}<b>${AB[i]}</b><span>${off || (hid && !half) ? '' : esc(t)}</span>${!hid && !off && i === selP ? `<em class="adv">${my ? esc(nm(1 - c)) : 'Ton conseil'}</em>` : ''}${!hid && !['mj', 'mtalk'].includes(ph) && m.call?.st === 'ok' && m.call.pick === i ? '<em class="adv cl">Mamie</em>' : ''}${m.poll && !hid ? `<small class="pc">${m.poll[i] | 0} %</small>` : ''}</button>`;
  }).join('');

  const jk = S.set.jok ? `<div class="tj">${TJ.map(([n, i, d], j) => `<button id="tj${j}" data-a="tj" data-v="${j}" title="${d}" class="${m.jk[j] ? '' : 'used'}" ${open && my && m.jk[j] && !I0.fin && I0.jx === undefined ? '' : 'disabled'}>${ic(I[i])}${n}</button>`).join('')}</div>` : '';
  let foot;
  if (read) foot = jk + `<p class="ban rd">${rv ? 'Les réponses arrivent…' : 'Écoutez bien la question…'}</p>`;
  else if (open) foot = jk + (!my ? `<p class="locked">${o.stop === 1 ? `${esc(nm(c))} hésite à s’arrêter là…` : `${esc(nm(c))} est au fauteuil. Touche une réponse pour lui souffler ton conseil.`}</p>`
    : I0.stop === 1 ? `<div class="foot"><b>Vous repartiriez avec ${eur(L[m.k - 1])}. On s’arrête vraiment ?</b><div class="row"><button id="st0" data-a="tstop" data-v="0">Non, on continue</button><button id="st2" data-a="tstop" data-v="2" class="go">Oui, on s’arrête</button></div></div>`
    : `<div class="foot">${m.k ? `<button id="st1" data-a="tstop" data-v="1" style="display:flex;gap:8px;align-items:center">${ic(I.out)}S’arrêter avec ${eur(L[m.k - 1])}</button>` : '<small class="hint">Pas de chrono : prenez votre temps, et parlez-en entre vous.</small>'}<button class="go" id="fin" data-a="fin" ${Number.isInteger(I0.sel) && !I0.fin ? '' : 'disabled'}>C’est mon dernier mot</button></div>`);
  else if (ph === 'mj') foot = m.jx === 1 ? `<p class="ban vb"><span>Public, à vos boîtiers…</span><span>Le public vote</span><span>Le public a parlé !</span></p>${bar(VP.from, VP.ms)}` : m.jx === 2 ? `<div class="call"><span class="ringing">${ic(I.phone)}</span><p class="ban">Appel à mamie : ça sonne…</p></div>` : jk + '<p class="ban" id="hfb">Moitié-moitié : deux mauvaises réponses vont disparaître</p>';
  else if (ph === 'mtalk') foot = `<div class="foot"><small class="hint">${my ? 'Raccroche quand ton idée est faite.' : `${esc(nm(c))} raccrochera quand son idée sera faite.`}</small>${my ? `<button class="go" id="ready" data-a="ready" ${inp.ready ? 'disabled' : ''}>Raccrocher</button>` : ''}</div>`;
  else if (ph === 'mlock') foot = `<p class="ban lk">${m.back ? 'Retour plateau' : 'Dernier mot'} : réponse ${AB[m.sel]}…</p><p class="hint hushed" id="hsh"></p>`;
  else foot = `<p class="ban ${m.res === 'stop' ? '' : m.ok ? 'good' : 'bad'}">${m.res === 'stop' ? `Vous vous arrêtez avec ${eur(m.gain)}` : m.res === 'win' ? `Le sommet est à vous : ${eur(m.gain)} !` : m.ok ? `Bonne réponse ! ${eur(m.gain)}${pal ? ' : palier atteint, cette somme est acquise' : ''}` : `Mauvaise réponse… Vous repartez avec ${eur(m.gain)}`}</p><div class="foot">${oready()}${readyBtn(m.res ? 'Voir le résultat' : 'Question suivante')}</div>`;
  const live = ph === 'mtalk', A0 = m.A || 8, e0 = live ? el() / 1000 : 0;
  const call = m.call?.st === 'ok' ? `<div class="callbox ${live ? 'live' : ''}" style="--d:${live ? Math.max(0, A0 - e0).toFixed(2) : 0}s">${live ? `<div class="dial" style="--d:${(A0 - e0).toFixed(2)}s"><svg viewBox="0 0 92 92" aria-hidden="true"><circle cx="46" cy="46" r="40"/><circle cx="46" cy="46" r="40" pathLength="1"/></svg><b id="tsec">30</b></div>` : ''}<div>${live ? `<p><b>Le présentateur :</b> Allô Mamie ? ${esc(nm(c))} a besoin de vous…</p>` : ''}<p class="c2"><b>Mamie, au téléphone :</b> ${live ? `« ${esc(m.call.txt)} »`.split(' ').map((w, k) => `<span class="w" style="--k:${k}">${w}</span>`).join(' ') : `« ${esc(m.call.txt)} »`}</p></div></div>` : '';
  let nc = 0; const sp = talks() ? 60 : 36, el0 = performance.now() - rvAt, plate = ph === 'mq' && rv === 0 ? `<p class="plate say">${x.q.split(' ').map(w => { const d = nc * sp + 150 - el0; nc += w.length + 1; return `<span style="--d:${Math.round(d)}ms">${esc(w)} </span>`; }).join('')}</p>` : `<p class="plate">${esc(x.q)}</p>`; // les mots arrivent au rythme de la lecture
  return `<div class="top ${m.re ? 're' : ''}"><div class="tq ${ph === 'mq' && rv === 0 ? 'in' : ''}"><div class="band" style="--t:#1f5fe0"><span>${ic(I.top)}Question ${m.k + 1} sur ${m.N | 0}${pal ? ' · palier' : ''}</span><span>Pour ${eur(L[m.k])} · acquis : ${eur(bank(m.k))}</span></div>${plate}<div class="q4 ${half ? 'half' : ''} ${ph === 'mj' && m.jx === 1 ? 'vote' : ''}">${opts}</div>${call}${foot}</div></div>`;
}

const parHTML = (q, t) => { const g = inp.st === S.st ? inp.gu : undefined, n = esc(nm(t)); return `<div class="par"><p><b>${g === undefined ? `Pendant que ${n} réfléchit, parie sur sa réponse` : g ? `Tu paries sur ${n}` : `Tu paries contre ${n}`}</b><small>${g === undefined ? '1 point pour toi si tu vois juste.' : `Verdict dans un instant : 1 point si ${g ? 'c’est juste' : 'c’est raté'}.`}</small></p><div class="row"><button id="gu1" data-a="par" data-v="1" class="y" aria-pressed="${g === 1}" ${g === undefined ? '' : 'disabled'}>${ic('M5 13l5 5L19 7')}Ça passe</button><button id="gu0" data-a="par" data-v="0" class="n" aria-pressed="${g === 0}" ${g === undefined ? '' : 'disabled'}>${ic('M6 6l12 12M18 6L6 18')}Ça casse</button></div></div>`; };
// Trophées de fin de partie : qui s'est distingué, et pourquoi
function trophies() {
  const q = S.q, b = S.b, X = S.sx, L = [], cmp = (t, f, d, min = 0, low) => { const [x, y] = [f(0), f(1)]; if (x === y || x === null || y === null || !(Math.max(x, y) > min)) return; const p = (x > y) !== !!low ? 0 : 1; L.push({ p, t, d: d(p ? y : x) }); }, S1 = n => n > 1 ? 's' : '', av = p => X[p].ok > 1 ? X[p].ms / X[p].ok / 1000 : null, dec = n => String(+n.toFixed(1)).replace('.', ',');
  if (q?.kind === 'map') { cmp('Pickpocket', p => X[p].vol | 0, n => `${n} case${S1(n)} volée${S1(n)}`); cmp('Collection complète', p => duos(q.own, q.bt, p).length, n => `${n} paire${S1(n)} en main`); }
  if (q?.kind === 'bet') { cmp('Casse-cou', p => X[p].n ? X[p].lvs / X[p].n : 0, n => `niveau ${dec(n)} visé en moyenne`); cmp('Exploit du jour', p => X[p].top | 0, n => `une question de niveau ${n} réussie`, 4); cmp('Boule de cristal', p => X[p].par | 0, n => `${n} pari${S1(n)} gagné${S1(n)}`); }
  if (q?.kind === 'fer') cmp('Bras en acier', p => X[p].cr | 0, n => `${n} cran${S1(n)} gagné${S1(n)} dans la finale`);
  if (q) { cmp('Tête bien pleine', p => X[p].n > 1 ? X[p].ok / X[p].n : null, n => `${Math.round(n * 100)} % de bonnes réponses`); cmp('Plus vite que son ombre', av, n => `${dec(n)} s par bonne réponse`, 0, true); }
  if (b) { cmp('Unique en son genre', p => X[p].uni | 0, n => `${n} réponse${S1(n)} que personne d’autre n’a eue${S1(n)}`); cmp('Chouchou du plateau', p => X[p].cdc | 0, n => `${n} coup${S1(n)} de cœur reçu${S1(n)}`); cmp('Inspiration sans fin', p => X[p].ok | 0, n => `${n} réponses acceptées`); }
  return L.slice(0, 4);
}
const cheque = n => `<div class="chq"><div class="c1"><b>Banque du Sommet</b><span>Chèque n° ${String(S.id).toUpperCase()}</span></div><p class="cw"><small>Payez contre ce chèque</small><i>${WORDS[n] || eur(n)}${n === 1e6 ? 'euros' : ' euros'}</i></p><div class="amt">${eur(n)}</div><p class="cw"><small>À l’ordre de</small><i>${esc(nm(0))} et ${esc(nm(1))}</i></p><div class="sg"><small>Signature</small><svg viewBox="0 0 220 60" aria-hidden="true"><path pathLength="1" d="M8 44C20 8 34 6 32 30s-16 22-10 8 34-34 38-14-12 24-4 16 14-22 22-20-6 22 4 20 14-30 24-28-8 26 2 26 16-20 24-20 2 18 12 16 18-12 46-18"/></svg></div><span class="stp">Valable en applaudissements</span></div>`;
const V = {
  home() { // la loge : pseudo, perso et tenue, puis direction le couloir
    const inr = !!role, la = salon(), va = inr ? null : grand(porteDe(window.SALLE?.attendu));
    const old = inr ? null : [loc.get('gd2-host'), loc.get('gd2-guest')].filter(o => o?.S && Date.now() - o.t < 4 * 36e5 && !['lobby', 'entre', 'end'].includes(o.S.ph) && Object.hasOwn(MODES, o.S.set?.mode) && travaux(o.S.set.mode) !== 1 && !peerOf(o.pid) && (o.role === 'host' ? o.S.bot || peerOf(o.S.pl?.[1]?.pid) : peerOf(o.host))).sort((a, b) => b.t - a.t)[0];
    const net = conn === 'off' ? '<div class="foot"><p class="no" style="flex:1 1 240px">Impossible de joindre les autres pour l’instant. Tu peux quand même jouer en solo.</p><button id="re" data-a="reessaie">Réessayer</button></div>' : '';
    const P = loc.get('gd-pal') || {}, pal = Object.entries(P).filter(([k]) => k[0] === '_').sort((a, b) => sum(b[1]) - sum(a[1])).slice(0, 4);
    const [rn, L, on] = RAYONS[tab], cell = (n, i) => `<button id="g${i}" data-a="wear" data-v="${i}" aria-pressed="${on() === i}" aria-label="${n}" title="${n}" ${tab === 4 ? `style="--t:${TEINTES[i][1]}"` : ''}>${tab === 5 ? n : tab === 4 ? '<i></i>' : SET.ok ? img(tab ? av : i, tab ? [lk[0], tab === 1 ? i : 0, tab === 2 ? i : 0, tab === 3 ? i : 0] : [0, 0, 0, 0]) : n}</button>`;
    const vest = `<div class="vest"><div class="tabs" role="group" aria-label="Rayons de la loge">${RAYONS.map(([n, , , d], i) => `<button id="tab${i}" data-a="tab" data-v="${i}" aria-pressed="${tab === i}">${ic(d)}<span>${n}</span></button>`).join('')}</div><p class="sel"><span>${rn} : <b>${L()[on()]}</b></span><button id="rnd" data-a="hasard">${ic(I.redo)}Au hasard</button></p><div class="garde g${tab}" role="group" aria-label="${rn}">${L().map(cell).join('')}</div></div>`;
    const ps = `<label class="ps"><b>Ton pseudo</b><input type="text" id="nom" maxlength="20" autocomplete="off" value="${esc(name)}" placeholder="Comment t’appelle-t-on ?"></label>`;
    if (inr) return [JSON.stringify([av, lk, tab, SET.ok]), () => `${cap('Dans ta loge', 'Une nouvelle tenue, et tu repars dans le couloir.')}${ps}${vest}<button class="go" id="undress" data-a="undress">Retour au couloir</button>`];
    return [JSON.stringify([conn, av, lk, tab, SET.ok, old?.t, pal, va?.id, la.map(g => [g.nom, g.av, g.lk, g.lieu, g.quoi])]), () => `
<div class="logo">GRI<strong>GAMES</strong></div>
${ps}${vest}
${la.length ? `<div class="la">${tetes(la)}<p>${phrase(la)}</p></div>` : ''}
<div class="row acts">${va ? `<button class="go" id="va" data-a="va">Rejoindre ${esc(va.court || va.t)}</button><button id="couloir" data-a="couloir">Aller au couloir</button>` : '<button class="go" id="couloir" data-a="couloir">Entrer</button>'}${old ? `<button id="resume" data-a="resume" data-v="${esc(old.role)}">Reprendre contre ${esc(old.S.pl?.[old.role === 'host' ? 1 : 0]?.name || 'mon adversaire')}</button>` : ''}</div>${net}
${conn === 'off' ? '' : `<div class="foot"><p class="hint" style="flex:1 1 220px;font-size:14px">${la.length ? 'Vous vous retrouvez dans le couloir, et derrière chaque porte.' : 'Une seule adresse pour tous tes jeux. Envoie ton lien à tes potes : ils te rejoignent ici.'}</p><button id="inv" data-a="inviter">Inviter</button></div>`}
${pal.length ? `<details><summary>Ton palmarès des jeux télé</summary><ul class="list" style="margin-top:8px">${pal.map(([k, r]) => `<li><b>${esc(k.slice(1))}</b><span>${r[0] | 0} victoire${r[0] > 1 ? 's' : ''}, ${r[1] | 0} défaite${r[1] > 1 ? 's' : ''}${r[2] ? `, ${r[2] | 0} nul${r[2] > 1 ? 's' : ''}` : ''}</span></li>`).join('')}</ul></details>` : ''}`];
  },
  lobby() { // le couloir : une barre pour marcher, puis le panneau de la porte devant laquelle on est
    const A = hw?.moi || marcheur(0, 0), m = me(), o = 1 - m, i = A.at, D = PORTES[i], al = !!hw?.al, G = autres().filter(q => !q.lo && q.ent < 0), la = salon(), dedans = n => grand(n) ? la.filter(g => g.lieu === PORTES[n].k) : la.filter(g => g.lieu === 'plateau' && g.quoi === nomP(n)), devant = n => G.filter(q => q.at === n);
    const two = !!S.pl[1] && !S.att, key = JSON.stringify([PORTES.map(d => travaux(d.k)), i, al, role, !!S.att, two, A.go, goOf(o), hw?.sas?.i, S.set, S.pl, S.wins, SET.ok, conn, autres().map(q => [q.nom, q.av, q.lk, q.at, q.go, q.lo, q.ent, q.libre]), la.map(g => [g.nom, g.av, g.lk, g.lieu, g.quoi])]);
    const portes = cls => { // les portes de l'aile où l'on est, et un chemin vers l'autre
      const P = PORTES.map((d, n) => { if (!!grand(n) !== al) return ''; const L = [...devant(n), ...dedans(n)]; return `<button id="d-${d.k}" data-a="door" data-v="${n}" style="--t:${d.c};--u:${d.d}" class="${i === n ? 'ici' : ''}${['', ' clos', ' chan'][travaux(d.k)]}" aria-label="${esc(nomP(n))}${travaux(d.k) ? ', en travaux' : ''}${L.length ? ` : ${L.map(q => esc(q.nom || 'Quelqu’un')).join(', ')}` : ''}">${icP(n)}<b>${esc(nomP(n))}</b>${tetes(L, i === n)}</button>`; }).join('');
      const L = PORTES.flatMap((d, n) => !!grand(n) === al ? [] : [...devant(n), ...dedans(n)]), lien = `<button id="d-cote" class="cote" data-a="aile" data-v="${al ? 0 : 1}" aria-label="${al ? 'Aller aux jeux télé' : 'Aller aux grands jeux'}">${ic(al ? I.back : I.avant)}<b>${al ? 'Jeux télé' : 'Grands jeux'}</b>${tetes(L)}</button>`;
      return `<div class="portes ${cls}${al ? ' al' : ''}" role="group" aria-label="${al ? 'Les grands jeux' : 'Les jeux télé'}">${al ? lien + P : P + lien}</div>`; };
    const inv = conn === 'ok' ? '<button id="inv" data-a="inviter">Inviter</button>' : conn === 'off' ? '<button id="re" data-a="reessaie">Se reconnecter</button>' : '', neu = V.lobby.i !== i;
    if (!D) return [key, () => { V.lobby.i = -1; let t, b = '';
      const s = G.find(q => q.at >= 0 && !grand(q.at) && !clos(q.at) && q.libre && devant(q.at).length === 1), g = la.find(q => grand(porteDe(q.lieu)) && !clos(porteDe(q.lieu)));
      if (s) { t = `<b>${esc(s.nom)}</b> attend quelqu’un devant <b>${esc(nomP(s.at))}</b>.`; b = `<button class="go" id="suivre" data-a="door" data-v="${s.at}">Jouer avec ${esc(s.nom)}</button>`; }
      else if (g) { const n = porteDe(g.lieu), L = dedans(n); t = `${noms(L)} ${L.length > 1 ? 'sont' : 'est'} dans <b>${esc(grand(n).t)}</b>.`; b = `<button class="go" id="suivre" data-a="file" data-v="${n}">Rejoindre</button>`; }
      else if (!la.length) t = conn === 'off' ? 'Hors ligne pour l’instant : contre L’Ordi et en solo, tout reste ouvert.' : 'Choisis une porte. Tes potes te rejoignent ici avec ton lien.';
      else t = al ? 'Un grand jeu derrière chaque porte. Entrez à plusieurs : vous vous retrouvez à l’intérieur.' : 'Les jeux télé se jouent à deux : mettez-vous devant la même porte.';
      return `<div class="barre">${portes('')}<div class="foot"><div class="txts"><p>${t}</p><p class="hint keys">${matchMedia('(pointer: coarse)').matches ? 'Touche une porte, ou le sol pour te promener.' : 'Flèches ou clic pour marcher, barre d’espace pour danser.'}</p></div><div class="row">${b || (la.length ? '' : inv)}<button id="danser" data-a="danse">Danser</button><button id="dress" data-a="dress">Changer de tenue</button></div></div></div>`; }];
    const J = grand(i), chan = travaux(D.k) === 2 ? '<p class="trav">En travaux : la porte est fermée pour les autres, et ouverte pour toi.</p>' : '';
    if (clos(i)) return [key, () => { V.lobby.i = i; const L = dedans(i); return `<div class="porte gj ferme ${neu ? 'neu' : ''}" style="--t:${D.c};--u:${D.d}">${portes('mini')}
<div class="cap"><div class="ti">${icP(i)}<h2>${esc(J ? J.t : MODES[D.k].n)}</h2></div><button id="reculer" data-a="reculer">Reculer</button></div>
${J ? `<div class="aff"><img src="../commun/vignettes/${J.id}.webp" alt="" onerror="this.parentNode.remove()"></div>` : ''}
<div class="trav" id="travaux">${ic(I.trav)}<p><b>En travaux</b>${J ? 'Ce jeu revient bientôt' : 'Cette émission revient bientôt'}, encore mieux qu’avant.</p></div>
<p class="phr">${esc(J ? J.s + '.' : MODES[D.k].d)}</p>${L.length ? `<div class="la">${tetes(L)}<p>${noms(L)} ${L.length > 1 ? 'font' : 'fait'} des essais à l’intérieur.</p></div>` : ''}</div>`; }];
    if (J) return [key, () => { V.lobby.i = i; const L = dedans(i), B = devant(i); // un grand jeu : qui y est déjà, et on entre
      return `<div class="porte gj ${neu ? 'neu' : ''}" style="--t:${D.c};--u:${D.d}">${portes('mini')}
<div class="cap"><div class="ti">${icP(i)}<h2>${esc(J.t)}</h2></div><button id="reculer" data-a="reculer">Reculer</button></div>
<div class="aff"><img src="../commun/vignettes/${J.id}.webp" alt="" onerror="this.parentNode.remove()"></div>
<p class="phr">${esc(J.s)}. <b>${esc(J.n)}</b></p>${chan}
${L.length ? `<div class="la">${tetes(L)}<p>${noms(L)} ${L.length > 1 ? 'sont' : 'est'} à l’intérieur.</p></div>` : ''}${B.length ? `<div class="la">${tetes(B)}<p>${noms(B)} ${B.length > 1 ? 'sont' : 'est'} devant la porte avec toi${L.length ? '' : ' : entrez ensemble, vous vous retrouvez à l’intérieur'}.</p></div>` : ''}
<div class="row acts"><button class="go" id="entrer" data-a="entrer" data-v="${i}" ${hw?.sas ? 'disabled' : ''}>${hw?.sas ? 'La porte s’ouvre…' : 'Entrer'}</button>${inv}</div></div>`; }];
    const s = { ...S.set, mode: D.k }, d = role === 'guest', top = s.mode === 'top', soir = s.mode === 'soir', M = MODES[D.k], hint = t => `<p class="hint" style="font-size:14px;margin-top:6px">${t}</p>`, no = esc(S.pl[o]?.name || ''), E = devant(i).filter(q => !q.hors && q.pid !== S.pl[o]?.pid), duo = !two && !S.att && E.filter(q => !q.libre).length > 1 ? E.filter(q => !q.libre) : null; // duo : deux autres personnes jouent déjà ensemble devant cette porte
    const fs = (t, x, y = '') => `<fieldset><legend>${t}</legend><div class="opts">${x}</div>${y}</fieldset>`, yn = (on, a) => opt(on, a, 1, 'Avec', d) + opt(!on, a, 0, 'Sans', d);
    const F = { // chaque réglage, une seule fois : les modes et la soirée piochent dedans
      th: () => fs(soir ? 'Thèmes de La Mise' : 'Thèmes', BPACKS.map((p, i) => opt((s.bp || [0, 1, 2, 3]).includes(i), 'bp', i, `${p.n} <small>(${BETS.filter(t => t.p === i).length})</small>`, d)).join('')),
      lv: () => fs(soir ? 'Difficulté de La Case et de la finale' : 'Difficulté', LV.map((l, i) => opt(s.lv === i, 'lv', i, l, d)).join('')),
      len: () => fs('Durée', LEN.map((l, i) => opt(s.len === i, 'len', i, `${l} <small>(${soir ? SL.min[i] : s.mode === 'bet' ? GOAL[i] + ' points' : top ? LAD[i].length + ' questions' : s.mode === 'map' ? TURNS[i] + ' tours' : ROUNDS[i] + ' manches'})</small>`, d)).join('')),
      par: () => fs(soir ? 'Paris dans La Mise' : 'Paris pendant le tour de l’autre', yn(s.par !== false, 'parr')),
      cat: () => fs(soir ? 'Bac barré : catégories' : 'Catégories', PACKS.map((p, i) => opt(s.packs.includes(i), 'packs', i, `${p.n} <small>(${p.l.length})</small>`, d)).join('')),
      stop: () => fs(soir ? 'Bac barré : règle du stop' : 'Règle du stop', opt(s.stop, 'stop', 1, 'Oui', d) + opt(!s.stop, 'stop', 0, 'Non', d), hint('Remplis toutes les cases et valide : l’autre n’a plus que 20 secondes.')),
      jok: x => fs('Jokers', yn(s.jok, 'jokr'), x ? hint(x) : ''),
      rap: () => fs('Question de rapidité', yn(s.rap !== false, 'rap')), pub: () => fs('Page de pub en plein suspense', yn(s.pub !== false, 'pub'))
    };
    const opts = () => soir ? F.len() + F.lv() + F.jok() + (!two ? hint('Contre L’Ordi, la soirée se joue sans le Bac barré.') : '') + `<details><summary>Régler chaque épreuve</summary><div class="dts">${F.th() + F.par() + F.cat() + F.stop()}</div></details>`
      : s.mode === 'bet' ? F.th() + F.len() + F.par() + F.jok() : s.mode === 'bac' ? F.len() + F.cat() + F.stop() + F.jok('Copieur, Coup double et Change-moi ça : un de chaque par joueur et par partie.')
      : top ? F.len() + F.jok() + F.rap() + F.pub() : F.lv() + F.len() + F.jok();
    const li = (p, on, t) => `<li class="${on ? 'on' : 'la'}" style="--c:${COL[p]}">${face(p)}<div><b>${p === m ? 'Toi' : no}</b><small>${t}</small></div></li>`, ordi = D.k !== 'bac', L = dedans(i);
    return [key, () => { V.lobby.i = i; return `<div class="porte ${neu ? 'neu' : ''}" style="--t:${D.c};--u:${D.d}">${portes('mini')}
<div class="cap"><div class="ti">${M.i}<h2>${esc(M.n)}</h2></div><button id="reculer" data-a="reculer">Reculer</button></div><p>${M.d}</p>${chan && (two || S.att) ? chan : ''}
${two || S.att ? `<ul class="qui">${li(m, A.go, A.go ? 'C’est quand tu veux !' : 'Devant la porte')}${li(o, goOf(o), S.att ? 'On vous met ensemble…' : goOf(o) ? 'C’est quand tu veux !' : 'Devant la porte')}</ul>
<button class="${A.go ? 'att' : 'go'}" id="launch" data-a="launch" ${two ? '' : 'disabled'}>${S.att ? 'Un instant…' : A.go ? goOf(o) ? 'On entre…' : `On attend ${no}` : goOf(o) ? `${no} n’attend que toi : entrer !` : 'Entrer sur le plateau'}</button>`
  : `<div class="nego${chan ? ' chan' : ''}"><p>${chan ? 'En travaux : la porte est fermée pour les autres. Teste avec L’Ordi, ou avec quelqu’un qui a aussi l’accès admin.' : duo ? `${noms(duo)} vont jouer ici. Dès que quelqu’un d’autre arrive, vous formez votre propre duel.` : G.length ? `${noms(G)} ${G.length > 1 ? 'sont' : 'est'} dans le couloir. ${G.length > 1 ? 'Le premier qui se met ici joue avec toi.' : 'Dès que vous êtes ici tous les deux, vous jouez ensemble.'}` : 'Ce jeu se joue à deux : la première personne qui se met devant cette porte joue avec toi.'}</p><div class="row">${G.length ? '<button id="ici" data-a="react" data-v="6">Par ici !</button>' : inv}${ordi ? '<button class="go" id="ordi" data-a="ordi">Jouer contre L’Ordi</button>' : ''}</div>${ordi ? '' : '<p class="hint">Contre L’Ordi, essaie une autre porte : le Bac barré a besoin de quelqu’un pour discuter les réponses.</p>'}</div>`}
${L.length ? `<div class="la">${tetes(L)}<p>${noms(L)} ${L.length > 1 ? 'y jouent' : 'y joue'} en ce moment.</p></div>` : ''}
${two && !top && S.wins[0] + S.wins[1] ? `<p class="hint"><b>Parties gagnées :</b> toi ${S.wins[m] | 0}, ${no} ${S.wins[o] | 0}</p>` : ''}
<div class="regs">${d ? `<p class="hint">Les réglages se font chez ${no}.</p>` : ''}${opts()}</div>
<details><summary>Comment ça se joue ?</summary><ul class="rules un">${M.r.map(([n, t]) => `<li>${ic(I[n])}<span>${t}</span></li>`).join('')}</ul></details></div>`; }];
  },
  entre() { const d = PORTES[S.door] || PORTES[2], M = MODES[d.k]; return ['', () => `<div class="thm" style="--t:${d.c}">${M.i}<b>${esc(M.n)}</b></div>`]; },
  intro() {
    const g = S.g, k = cm(), M = MI(k), fin = k === 'fer', ep = !!g && g.k >= 0;
    let R = M.r, sub = 'Les règles en trois points'; if (S.g && !ep) { sub = 'Voici comment se passe la soirée'; if (g.n < 3) R = [['wheel', 'Deux épreuves : La Case et La Mise. La roue décide de l’ordre.'], ['star', 'La première rapporte 1 étoile, la deuxième 2. En cas d’égalité, chacun prend les étoiles.'], R[2]]; }
    if (ep && !fin) { const N = SL[k][S.set.len]; sub = `Épreuve ${g.k + 1} sur ${g.n | 0} · ${etl(g.k + 1)} en jeu`; R = k === 'map' ? [...R.slice(0, 2), ['cup', `${N} tours en tout. Une case vaut 1 point, et les deux cases d’un même thème font une paire : 1 point de plus.`]] : k === 'bet' ? [...R.slice(0, 2), ['cup', `Le premier à ${N} points gagne, mais l’autre a toujours droit à un dernier tour pour le dépasser.`]] : [...R.slice(0, 2), ['cup', `Réponse unique\u00a0: 2 points. Identique\u00a0: 1 point. ${N < 2 ? 'Une seule manche : tout se joue là.' : N < 3 ? 'Deux manches, et les points départagent en cas d’égalité.' : 'La dernière manche compte double.'}`]]; }
    if (fin) sub = `Finale · ${S.q.N | 0} questions maximum, ${S.q.G | 0} crans`;
    return [JSON.stringify([inp.ready, oi().ready]), () => `${cap(esc(M.n), sub, ep ? evBar() : '')}${fin ? rope(S.q.a0) + `<p class="hint" style="text-align:center">${S.q.a0 ? `${Math.max(...g.st) | 0} étoile${Math.max(...g.st) > 1 ? 's' : ''} à ${Math.min(...g.st) | 0}\u00a0: ${(S.q.a0 > 0 ? 0 : 1) === me() ? 'tu pars' : esc(nm(1 - me())) + ' part'} avec ${crs(Math.abs(S.q.a0))} d’avance.` : 'Autant d’étoiles des deux côtés : le curseur part du centre.'}</p>` : ''}<ul class="rules">${R.map(([i, t], k) => `<li style="--k:${k}">${ic(I[i])}<span>${t}</span></li>`).join('')}</ul><div class="foot">${oready()}${readyBtn('C’est parti')}</div>`];
  },
  roue() { // La Grande Soirée : on lance la roue
    const g = S.g, my = g.by === me(), v = g.k + 1;
    return [JSON.stringify([inp.go]), () => `${cap(`${RG[g.k]} épreuve\u00a0: ${etl(v)} en jeu`, my ? g.st[0] === g.st[1] ? 'C’est toi qui lances la roue.' : 'Tu es derrière au score : c’est toi qui lances la roue.' : `C’est ${esc(nm(g.by))} qui lance la roue.`, evBar())}<div class="foot rl"><div class="wch">${g.wh.map(m => `<span style="--t:${WCL[m]}">${MODES[m].i}${esc(MODES[m].n)}</span>`).join('')}</div>${my ? `<button class="go big" id="go" data-a="go" ${inp.go ? 'disabled' : ''}>Lancer la roue</button>` : ''}</div>`];
  },
  tour() { // elle tourne, puis l'épreuve tombe
    const g = S.g, M = MODES[g.cur], ok = !g.wh || el() >= SPIN - 60, v = g.k + 1;
    return ['' + ok, () => ok ? `<div class="thm" style="--t:${WCL[g.cur]}">${M.i}<b>${esc(M.n)}</b><span>${g.wh ? RG[g.k] : 'Dernière'} épreuve · ${etl(v)} en jeu</span></div>` : `<div class="soon"><b>La roue tourne…</b><em aria-hidden="true"><i></i><i></i><i></i></em></div>`];
  },
  bilan() { // fin d'une épreuve : le score, les étoiles, le trophée
    const g = S.g, w = S.w, m = me(), o = 1 - m, v = g.k + 1, r = g.res[g.k], on = el() >= BIL, tr = r?.t, wh = w < 0 ? -1 : w, u = r?.m === 'bac' ? r.s[2] ? ['manche', 'manches'] : ['point', 'points'] : ['point', 'points'];
    return [JSON.stringify([inp.ready, oi().ready, on]), () => `${cap(w < 0 ? 'Égalité\u00a0: des étoiles pour tous les deux' : w === m ? 'Tu remportes l’épreuve !' : `${esc(nm(o))} remporte l’épreuve`, `${esc(MODES[r.m].n)} : ${r.s[m] | 0} à ${r.s[o] | 0}, en ${u[1]}`, evBar())}<div class="bst ${on ? 'on' : ''}">${strs(v)}<b>${`+${v} étoile${v > 1 ? 's' : ''}`} ${wh < 0 ? 'chacun' : `pour ${wh === m ? 'toi' : esc(nm(wh))}`}</b></div>
${tr ? `<ul class="tro one"><li style="--k:0;--c:${COL[tr[0]]}">${face(tr[0])}<div><b>${esc(tr[1])}</b><small>${esc(nm(tr[0]))} : ${esc(tr[2])}</small></div></li></ul>` : ''}<div class="foot">${oready()}${readyBtn(g.left.length ? 'Épreuve suivante' : 'En route pour la finale')}</div>`];
  },
  betPick() { // La Mise : le thème est tiré, le joueur du tour choisit son niveau
    const q = S.q, t = q.turn, m = me(), my = t === m, c = cur(), o = 1 - t, dbl = my && inp.j === 1;
    const last = t !== S.first && q.pts[S.first] >= q.T && q.pts[t] <= q.pts[S.first], need = q.pts[o] - q.pts[t], tie = q.pts[0] === q.pts[1] && q.pts[0] >= q.T;
    const sub = last ? `Dernière chance : ${my ? esc(nm(o)) + ' a atteint' : 'tu as atteint'} l’objectif. ${my ? `Il te faut ${need + 1} point${need ? 's' : ''} pour passer devant${need ? `, ${need} pour égaliser` : ''}.` : `Il lui faut ${need + 1} point${need ? 's' : ''} pour passer devant.`}` : tie ? 'Égalité au-dessus de l’objectif : on continue jusqu’à ce qu’un tour vous départage.' : my ? `Premier à ${q.T | 0} points. Plus tu vises haut, plus la question est dure, et plus elle rapporte.` : `Premier à ${q.T | 0} points. C’est son tour : le tien arrive juste après.`;
    const dr = performance.now() < drawEnd; // le tirage du thème est encore en cours
    if (dr) return ['tirage', () => cap(my ? 'On tire ton thème…' : `On tire le thème de ${esc(nm(t))}…`, sub) + `<div class="band" style="--t:#5a22b8"><span>${ic(I.bet)}Tirage au sort</span><span>Thème</span></div><p class="plate reel"><b id="reel">?</b></p>
<div class="lvls off" aria-hidden="true">${Array.from({ length: 10 }, (_, k) => `<button disabled style="--k:${k};--h:${150 - k * 16}"><b>${k + 1}</b><small>+${k + 1} pt${k ? 's' : ''}</small></button>`).join('')}</div><p class="hint" style="text-align:center;font-size:14px">1 : très facile · 10 : pour les experts</p>`];
    return [JSON.stringify([inp.pick, inp.j]), () => cap(my ? 'À toi ! Tu vises combien ?' : `${esc(nm(t))} choisit son niveau`, sub, my ? jokers() : '') + `<div class="band" style="--t:${c.c}"><span>${c.i}${esc(BPACKS[q.th].n)}</span><span>Thème</span></div><p class="plate land${performance.now() - landAt < 500 ? ' new' : ''}">${esc(c.n)}</p>
<div class="lvls ${my ? '' : 'wait'}">${Array.from({ length: 10 }, (_, k) => `<button id="t${k + 1}" data-a="pick" data-v="${k + 1}" style="--k:${k};--h:${150 - k * 16}" class="${inp.pick === k + 1 ? 'picked' : ''}" ${my && inp.pick === undefined ? '' : 'disabled'} aria-label="Niveau ${k + 1}, ${(k + 1) * (dbl ? 2 : 1)} points"><b>${k + 1}</b><small>+${(k + 1) * (dbl ? 2 : 1)} pt${k || dbl ? 's' : ''}</small></button>`).join('')}</div><p class="hint" style="text-align:center;font-size:14px">1 : très facile · 10 : pour les experts</p>`];
  },
  pick() {
    if (S.q.kind === 'bet') return V.betPick();
    const q = S.q, t = q.turn, my = t === me(), own = owns();
    const ttl = my ? 'À toi ! Touche une case à attaquer' : `${esc(nm(t))} cherche une case à attaquer`;
    const sub = q.ext ? 'Prolongation : cette question peut tout décider.' : `Encore ${q.left | 0} tour${q.left > 1 ? 's' : ''}. ${my ? 'Deux cases du même thème font une paire : 1 point de plus.' : 'Prépare-toi à défendre.'}`, D = [0, 1].map(p => duos(own, q.bt, p));
    return [JSON.stringify([inp.pick, inp.j]), () => cap(ttl, sub, my ? jokers() : '') + `<div class="map ${my ? '' : 'wait'}">${q.bt.map((x, c) => { const w = own[c], lk = q.lk[c]; return `<button id="t${c}" data-a="pick" data-v="${c}" style="--k:${c};--t:${TH[x]?.c};--c:${COL[w] || ''}" class="${w < 0 ? '' : w === me() ? 'mine' : 'his'} ${inp.pick === c ? 'picked' : ''} ${w >= 0 && D[w].includes(x) ? 'duo' : ''}" ${my && inp.pick === undefined && canHit(c) ? '' : 'disabled'}>${TH[x]?.i}<span>${TH[x]?.n}</span>${w >= 0 ? `<span class="tag" aria-label="à ${esc(nm(w))}">${SET.ok ? face(w) : ''}</span>` : ''}${lk ? `<span class="lk" aria-label="verrouillée">${ic(I.lock)}</span>` : ''}${w >= 0 && D[w].includes(x) ? '<span class="du">Paire +1</span>' : ''}</button>`; }).join('')}</div>`];
  },
  theme() { // La Case : la case attaquée et son thème, annoncés avant la question
    const q = S.q, t = TH[q.th], p = q.turn, m = me(); if (q.kind === 'fer') return ['', () => `${cap(q.n > q.N ? 'Mort subite' : `Question ${q.n | 0} sur ${q.N | 0}`, q.n > q.N ? 'Le curseur est au centre : le premier à tirer gagne la soirée.' : q.x2 ? 'Tout compte double jusqu’à la fin.' : '')}${rope(q.pos)}<div class="thm" style="--t:${t.c}">${t.i}<b>${esc(t.n)}</b><span>${q.x2 ? '<b class="x2">×2</b> ' : ''}Vous répondez en même temps</span></div>`];
    const w = q.own[q.cell];
    return ['', () => `${cap(p === m ? 'Tu attaques !' : `${esc(nm(p))} attaque !`, w < 0 ? 'Une case libre est en jeu.' : w === m ? 'C’est ta case : défends-la.' : `La case de ${esc(nm(w))} est en jeu.`)}<div class="thm" style="--t:${t.c}">${t.i}<b>${esc(t.n)}</b><span>La question arrive…</span></div>`];
  },
  mfq() { const x = RAPIDE[S.m.f.i]; return ['', () => `<div class="band" style="--t:#1f5fe0"><span>${ic(I.time)}Question de rapidité</span><span>Le plus rapide prend le fauteuil</span></div><p class="plate">${esc(x.q).split(' ').map((w, k) => `<span style="--k:${k}">${w} </span>`).join('')}</p><p class="hint" style="text-align:center">Les quatre réponses arrivent : touche-les dans le bon ordre, le plus vite possible.</p>`]; },
  mfa() { // quatre réponses à toucher dans l'ordre
    const f = S.m.f, x = RAPIDE[f.i], o = inp.st === S.st ? inp.o || '' : '', full = o.length === 4;
    return [JSON.stringify([o, inp.oms]), () => `<div class="band" style="--t:#1f5fe0"><span>${ic(I.time)}Question de rapidité</span><span><b id="tsec">20</b> s</span></div>${bar(FA.from, FA.ms)}<p class="plate" style="font-size:clamp(18px,2.6vw,26px)">${esc(x.q)}</p><div class="q4 in ord">${f.ord.map((r, p) => { const n = o.indexOf(String(p)); return `<button id="r${p}" data-a="ord" data-v="${p}" style="--k:${p}" class="${n >= 0 ? 'sel' : ''} ${n >= 0 && n === o.length - 1 ? 'new' : ''}" ${full || n >= 0 ? 'disabled' : ''}><b>${n >= 0 ? n + 1 : '·'}</b><span>${esc(x.o[r])}</span></button>`; }).join('')}</div><div class="foot"><small class="hint">${full ? `C’est envoyé${inp.oms ? ` en ${(inp.oms / 1000).toFixed(2).replace('.', ',')} s` : ''} ! On attend ${esc(nm(1 - me()))}.` : o ? 'La quatrième valide tout de suite.' : 'Touche la première réponse, puis la deuxième, la troisième et la dernière.'}</small>${o && !full ? '<button id="ox" data-a="ordx">Effacer</button>' : ''}</div>`];
  },
  mfr() {
    const f = S.m.f, x = RAPIDE[f.i], m = me(), w = f.w, who = p => p === m ? 'Toi' : esc(nm(p)), hit = (p, n) => f.o[p] ? f.ord[+f.o[p][n]] === n : null, mk = v => v === null ? '<i class="mk">–</i>' : `<i class="mk ${v ? 'y' : 'n'}" aria-label="${v ? 'juste' : 'faux'}">${ic(v ? 'M5 13l5 5L19 7' : 'M6 6l12 12M18 6L6 18')}</i>`;
    return [JSON.stringify([inp.ready, oi().ready]), () => `<div class="band" style="--t:#1f5fe0"><span>${ic(I.time)}${esc(x.q)}</span></div><ol class="rk"><li class="hd"><span></span><span></span><small>${who(m)}</small><small>${who(1 - m)}</small></li>${x.o.map((t, n) => `<li style="--s:${FR[n]}ms"><b>${n + 1}</b><span>${esc(t)}</span>${mk(hit(m, n))}${mk(hit(1 - m, n))}</li>`).join('')}</ol>
<p class="ban wn ${w < 0 ? '' : 'good'}">${w < 0 ? `Personne n’a le bon ordre : le sort ${S.m.cand === m ? 't’envoie' : `envoie ${esc(nm(S.m.cand))}`} au fauteuil` : `${w === m ? 'Tu es le plus rapide' : `${esc(nm(w))} est le plus rapide`} : ${(f.t[w] / 1000).toFixed(2).replace('.', ',')} s${f.ok[1 - w] ? `, contre ${(f.t[1 - w] / 1000).toFixed(2).replace('.', ',')} s` : ''}${S.bot && w ? '. Beau joueur, il te laisse le fauteuil' : ''} !`}</p><div class="foot wn">${oready()}${readyBtn('Au fauteuil !')}</div>`];
  },
  mseat() { return ['', () => skip()]; },
  mpyr() { // la pyramide des gains s'allume de bas en haut, au rythme de la musique
    const L = LAD[S.m.len], sf = SAFE[S.m.len], N = L.length;
    return ['', () => `${cap('L’échelle des gains', `${N} questions, deux paliers : ce qui est atteint est acquis.`)}<div class="pyw ${S.set.jok ? '' : 'solo'}"><ol class="pyr">${L.map((v, i) => `<li class="${sf.includes(i) ? 'safe' : ''} ${i === N - 1 ? 'sum' : ''}" style="--w:${1 - i / (N - 1)};--s:${Math.round(700 + i * 12600 / N)}ms"><span>${i + 1}</span><b>${eur(v)}</b></li>`).reverse().join('')}</ol>${S.set.jok ? `<ul class="pj">${TJ.map(([n, i, d], j) => `<li style="--s:${14300 + j * 1400}ms">${ic(I[i])}<b>${n}</b><small>${d}</small></li>`).join('')}</ul>` : ''}</div>${skip('Passer la présentation')}`];
  },
  mpub() { return ['', () => skip('Passer la pub')]; },
  mq() { const o = oi(); return [JSON.stringify([inp.sel, inp.fin, inp.stop, inp.jx, o.sel, o.stop, rvCount()]), () => topHTML('mq')]; },
  mj() { return ['', () => S.m.jx === 3 ? cap('On change de question…', 'Une nouvelle question du même niveau arrive.') : topHTML('mj')]; },
  mtalk() { return ['' + inp.ready, () => topHTML('mtalk')]; },
  mlock() { return ['', () => topHTML('mlock')]; },
  mres() { return [JSON.stringify([inp.ready, oi().ready]), () => topHTML('mres')]; },
  ask() {
    const q = S.q, x = qq(), t = q.turn, my = t === me(), map = q.kind === 'map', bet = q.kind === 'bet', fer = q.kind === 'fer', th = cur(), plays = !bet || my;
    const stake = bet ? `Niveau ${q.lvl | 0} ${my ? 'pour toi' : 'pour ' + esc(nm(t))} : ${q.lvl * (q.j === 1 ? 2 : 1)} point${q.lvl > 1 || q.j === 1 ? 's' : ''} en jeu` : fer ? `${q.n > q.N ? 'Mort subite' : `Question ${q.n | 0} sur ${q.N | 0}`}${q.x2 ? ' · <b class="x2">×2</b>' : ''}` : 'Le plus rapide des deux prend la case';
    return [JSON.stringify([inp.done, oi().done, inp.gu]), () => `${fer ? rope(q.pos, q.pos, 'sm') : ''}<div class="band" style="--t:${th.c}"><span>${th.i}${esc(th.n)}</span><span>${stake}${q.j === 1 ? `${ic(I.dbl)}` : q.j === 2 ? ic(I[map ? 'lock' : 'redo']) : ''}</span></div>
${bet ? `<div class="stk" style="--d0:${Math.max(0, (climbAt + 200 - performance.now()) / 1000).toFixed(2)}s" role="img" aria-label="Niveau ${q.lvl | 0} sur 10">${Array.from({ length: 10 }, (_, k) => `<i class="${k < q.lvl ? 'on' : ''}${k + 1 === q.lvl ? ' top' : ''}" style="--k:${k}">${k + 1}</i>`).join('')}</div>` : ''}<p class="plate" style="--d:${Math.max(0, (climbEnd - performance.now()) / 1000).toFixed(2)}s">${esc(x.q).split(' ').map((w, k) => `<span style="--k:${k}">${w} </span>`).join('')}</p><p id="hint" style="text-align:center"></p>
${!plays && canPar(q) ? parHTML(q, t) : !plays ? `<p class="locked">${oi().done ? `${esc(nm(t))} a répondu.` : `${esc(nm(t))} réfléchit… Ton tour arrive juste après.`}</p>` : inp.done ? `<p class="locked">${inp.ans ? `Ta réponse : <b>${esc(inp.ans)}</b>` : 'Tu n’as pas répondu.'}</p>` : `<div class="row"><input type="text" id="rep" maxlength="80" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Ta réponse" placeholder="Écris ta réponse" value="${esc(inp.ans || '')}">${S.set.jok && !fer ? `<button id="hb" data-a="hint" style="min-height:50px;display:flex;gap:8px;align-items:center">${ic(I.hint)}Indice</button>` : ''}<button class="go" id="ok" data-a="answer">Valider</button></div>`}`];
  },
  show() {
    const q = S.q, x = qq(), m = me(), o = 1 - m, w = q.who, t = q.turn, map = q.kind !== 'bet', bet = q.kind === 'bet', fer = q.kind === 'fer', got = q.gets.length, who = p => p === m ? 'Tu' : esc(nm(p));
    const msg = !map ? w >= 0 ? `${w === m ? 'Tu gagnes' : esc(nm(w)) + ' gagne'} ${q.gain | 0} point${q.gain > 1 ? 's' : ''}${q.j === 1 ? ', doublés !' : ''}` : q.j === 2 ? `Raté, mais ${t === m ? 'tu rejoues' : esc(nm(t)) + ' rejoue'} : Seconde chance !` : t === m ? 'Raté, pas de point cette fois' : `Raté pour ${esc(nm(t))}`
      : fer ? w < 0 ? 'Personne ne tire le curseur' : `${w === m ? 'Tu gagnes' : esc(nm(w)) + ' gagne'} ${crs(q.gain | 0)}${q.x2 ? ' <b class="x2">×2</b>' : ''}`
      : w < 0 ? 'Personne ne marque' : !got ? `${w === m ? 'Tu défends' : esc(nm(w)) + ' défend'} la case` : w !== t ? w === m ? 'Volé ! La case est à toi' : `${esc(nm(w))} te vole la case` : `${w === m ? 'Tu gagnes' : esc(nm(w)) + ' gagne'} ${got > 1 ? 'deux cases' : 'la case'}`;
    const nd = newDuo(), card = (p, f) => `<div class="slot"><div class="card flip${f}" style="--c:${COL[p]}"><small>${p === m ? 'Toi' : esc(nm(p))}${q.ans[p] ? `, en ${(q.ms[p] / 1000).toFixed(1).replace('.', ',')} s` : ''}</small><b>${q.ans[p] ? esc(q.ans[p]) : 'Pas de réponse'}</b><span class="rev ${q.ok[p] ? 'ok' : 'no'}">${q.ok[p] ? q.raw[p] ? 'Juste' : 'Acceptée par l’adversaire' : 'Raté'}</span>${p === o && !q.raw[p] && q.ans[p] && !S.bot ? `<button id="acc" data-a="acc" class="late">${inp.acc ? 'Finalement, refuser' : 'Accepter quand même'}</button>` : ''}</div></div>`;
    return [JSON.stringify([q.ok, inp.acc, inp.ready, oi().ready]), () => `<div class="seq${bet ? ' k' + mtier() : ''}" style="--f1:.3s;--f2:2.7s;--rv:${rev() / 1000}s"><p style="text-align:center"><b>${esc(x.q)}</b></p><div class="two ${map ? '' : 'one'}">${map ? card(m, t === m ? 1 : 2) + card(o, t === m ? 2 : 1) : card(t, 1)}</div><div class="stack">${bet && mtier() ? `<p class="pot" style="--hb:${Math.max(1, Math.round((rev() - 2900) / 800))}"><b>${q.lvl * (q.j === 1 ? 2 : 1)}</b> points en jeu · niveau ${q.lvl | 0}</p>` : ''}<p class="sus" aria-hidden="true">Et la bonne réponse est…</p><p class="ans rev">${esc(x.a)}</p></div><p class="res rev">${msg}</p>${fer ? rope(q.pos, Math.max(-q.G, Math.min(q.G, q.pos + q.mv)), 'mv') : ''}${nd.length ? `<p class="bonus rev">Paire ${esc(TH[nd[0]].n)} : 1 point de plus !</p>` : ''}${bet && (q.pr === 0 || q.pr === 1) ? `<p class="bonus rev ${parOK(q) ? '' : 'off'}">${t === m ? esc(nm(o)) + ' avait parié' : 'Tu avais parié'} que ça ${q.pr ? 'passait' : 'cassait'} : ${parOK(q) ? 'pari gagné, +1 point' : 'pari perdu'}</p>` : ''}<div class="foot late">${oready()}${readyBtn()}</div></div>`];
  },
  dice() {
    const b = S.b, e = el(), L = e > 3000, sp = b.sp && e > 4700 ? b.sp : 0;
    return ['' + L + sp, () => `<div class="row" style="justify-content:center">${L ? `<div class="letter">${esc(b.L)}</div>` : ''}${sp === 3 ? `<div class="letter lx">${esc(b.ban)}</div>` : ''}<h2>${dbR(b) ? 'Dernière manche, elle compte double' : b.N < 2 ? 'Manche unique' : `Manche ${b.r | 0} sur ${b.N | 0}`}</h2></div>${sp ? `<p class="spx s${sp}">${spx(b)}</p>` : ''}`];
  },
  write() {
    const b = S.b, a = eight(inp.st === S.st ? inp.a : []), m = me(), o = 1 - m, x = oi(), n = b.cats.length, jk = S.set.jok && b.jk ? b.jk[m] : [0, 0, 0], free = !inp.done && !x.done, pk = b.pk?.[m], pkOn = !!pk && performance.now() < peekAt + 6000, d = inp.st === S.st && Number.isInteger(inp.dbl) ? inp.dbl : -1, wait = !!inp.cp && !pk, sel = inp.done ? 0 : jsel;
    const J = !inp.done && S.set.jok && b.jk ? `<div class="joks">
<button id="bj0" data-a="bjk" data-v="0" ${jk[0] && !inp.cp ? '' : 'disabled'}>${ic(I.steal)}<span>Copieur${jk[0] ? `<br><small>${wait ? 'Ça arrive…' : 'Voir une réponse de ' + esc(nm(o))}</small>` : ' : utilisé'}</span></button>
<button id="bj1" data-a="bjk" data-v="1" aria-pressed="${sel === 1}" ${jk[1] ? '' : 'disabled'}>${ic(I.dbl)}<span>Coup double${jk[1] ? `<br><small>${d >= 0 ? 'Posé sur la case ' + (d + 1) : 'Une réponse compte double'}</small>` : ' : utilisé'}</span></button>
<button id="bj2" data-a="bjk" data-v="2" aria-pressed="${sel === 2}" ${jk[2] && free ? '' : 'disabled'}>${ic(I.redo)}<span>Change-moi ça${jk[2] ? `<br><small>${free ? 'Remplacer une catégorie' : 'Trop tard : quelqu’un a fini'}</small>` : ' : utilisé'}</span></button></div>` : '';
    return [JSON.stringify([inp.done, b.cats, jk, sel, d, pkOn, free, wait]), () => `<div class="row"><div class="letter">${esc(b.L)}</div>${b.ban ? `<div class="letter lx" title="Lettre interdite">${esc(b.ban)}</div>` : ''}<div style="flex:1"><h2>${b.N < 2 ? 'Manche unique' : b.r === b.N ? 'Dernière manche' : `Manche ${b.r | 0} sur ${b.N | 0}`}</h2><p class="hint">${b.ban ? `Chaque réponse commence par ${esc(b.L)}, sans aucun ${esc(b.ban)}.` : `Une réponse qui commence par ${esc(b.L)} pour chaque catégorie.`}</p></div><div class="opg" id="opg" style="--c:${COL[o]}">${opg(x.done ? n : Math.min(n, x.cnt | 0))}</div></div>
${b.sp ? `<p class="spx s${b.sp}">${spx(b)}</p>` : ''}<p class="stop" id="stop" hidden></p>${pkOn ? `<p class="peek">${ic(I.steal)}<span>Copié ! Pour « ${esc(catName(b.cats[pk.c]))} », ${esc(nm(o))} a écrit <b>${esc(pk.a)}</b></span></p>` : ''}${sel ? `<p class="spx">${sel === 1 ? 'Coup double : touche la réponse qui comptera double si elle est acceptée.' : 'Change-moi ça : touche la catégorie à remplacer, pour vous deux. La case repart de zéro.'}</p>` : ''}
<div class="fields">${b.cats.map((c, i) => `<label for="a${i}" style="--k:${i}" class="${i === b.trap ? 'trap' : ''}${d === i ? ' dbl' : ''}"><span>${esc(catName(c))}${i === b.trap ? ' <b class="x3">×3</b>' : ''}${d === i ? ' <b class="x2">×2</b>' : ''}</span>${inp.done ? `<span class="locked">${esc(a[i]) || '—'}</span>` : sel ? `<button class="jf" id="jf${i}" data-a="jf" data-v="${i}">${sel === 2 ? 'Changer cette catégorie' : d === i ? 'Retirer le ×2' : a[i] ? `Doubler « ${esc(a[i])} »` : 'Doubler cette case'}</button>` : `<input type="text" id="a${i}" data-i="${i}" maxlength="60" autocomplete="off" spellcheck="false" placeholder="${esc(b.L)}…" value="${esc(a[i])}">`}</label>`).join('')}</div>
<div class="foot">${J || `<small class="hint">${S.set.stop ? 'Toutes les cases remplies ? Valide pour déclencher le stop.' : 'Réponse unique : 2 points. Identique : 1 point.'}</small>`}${inp.done ? '' : '<button class="go" id="done" data-a="done">J’ai fini</button>'}</div>`];
  },
  vote() {
    const b = S.b, m = me(), o = 1 - m, A = [ansOf(0)[b.c], ansOf(1)[b.c]], v = votes(), bad = check(ansOf(o), b.c, b.L), badM = check(ansOf(m), b.c, b.L), e = !flat(A[o]);
    const state = p => { const k = p === m ? badM : bad; return k === 'vide' ? '' : v[p] ? '<span class="ok late">Acceptée</span>' : `<span class="no late">${k || 'Refusée'}</span>`; };
    const off = p => v[p] ? '' : 'off';
    return [JSON.stringify([v, inp.ready, oi().ready, b.plea]), () => `<div class="seq" style="--f1:1.9s;--f2:4.3s;--rv:${RV.vote / 1000 - .6}s">${steps(b.cats.length, b.c)}<p class="plate${b.c === b.trap ? ' trap' : ''}" style="font-size:clamp(18px,2.6vw,26px)">${esc(catName(b.cats[b.c]))}${b.c === b.trap ? ' <b class="x3">Piège ×3</b>' : ''}</p><div class="two">
<div class="slot"><div class="card flip1" style="--c:${COL[m]}"><small>Toi${flat(A[m]) && b.dbl?.[m] === b.c ? ' <b class="x2">Coup double ×2</b>' : ''}</small><b class="${off(m)}">${esc(A[m]) || 'Rien'}</b>${state(m)}</div></div>
<div class="slot"><div class="card flip2" style="--c:${COL[o]}"><small>${esc(nm(o))}${flat(A[o]) && b.dbl?.[o] === b.c ? ' <b class="x2">Coup double ×2</b>' : ''}</small><b class="${off(o)}">${esc(A[o]) || 'Rien'}</b>${state(o)}</div></div></div>
${b.plea ? `<p class="stop">Dernières secondes pour plaider et changer d’avis</p>` : ''}
<div class="foot late"><small class="${oi().ready ? 'ok' : 'hint'}">${esc(nm(o))} ${oi().ready ? 'a tranché' : 'lit ta réponse'}</small><div class="row">${e ? `<button class="go" id="vy" data-a="vote" data-v="1" ${inp.ready ? 'disabled' : ''}>Suivant</button>` : `<button id="vn" data-a="vote" data-v="0" aria-pressed="${inp.v === 0}" class="o" style="min-height:54px">Refuser</button><button id="vy" data-a="vote" data-v="1" aria-pressed="${inp.v === 1}" class="go" ${inp.v === 1 ? 'disabled' : ''}>${bad ? 'Accepter quand même' : 'Accepter'}</button>`}</div></div></div>`];
  },
  mark() {
    const b = S.b, m = me(), o = 1 - m, A = [ansOf(0)[b.c], ansOf(1)[b.c]], s = p => b.sc[p][b.c] | 0, kd = p => b.kd?.[p]?.[b.c] | 0, mul = p => (b.c === b.trap ? 3 : 1) * (b.dbl?.[p] === b.c ? 2 : 1);
    const card = p => `<div class="card" style="--c:${COL[p]}"><small>${p === m ? 'Toi' : esc(nm(p))}</small><b class="${s(p) ? '' : 'off'}">${esc(A[p]) || 'Rien'}</b><div class="row"><span class="pts">+${s(p)}</span>${kd(p) && mul(p) > 1 ? `<b class="x3">${kd(p)} × ${mul(p)}</b>` : ''}${flat(A[p]) ? `<span class="stamp ${kd(p) ? 'ok' : 'no'}">${kd(p) === 2 ? 'Unique' : kd(p) ? 'Identique' : 'Refusée'}</span>` : ''}</div></div>`;
    return [JSON.stringify([inp.ready, oi().ready]), () => `${steps(b.cats.length, b.c)}<p style="text-align:center"><b>${esc(catName(b.cats[b.c]))}</b>${b.c === b.trap ? ' <b class="x3">Piège ×3</b>' : ''}</p><div class="two">${card(m)}${card(o)}</div>`];
  },
  heart() { // coup de cœur : la réponse de l'autre qui t'a le plus fait rire, acceptée ou non
    const b = S.b, m = me(), o = 1 - m, A = ansOf(o), L = b.cats.map((_, i) => i).filter(i => flat(A[i])), h = inp.st === S.st && Number.isInteger(inp.h) ? inp.h : -1;
    return [JSON.stringify([h, inp.ready, oi().ready]), () => `${cap('Ton coup de cœur', L.length ? `Quelle réponse de ${esc(nm(o))} t’a le plus fait rire ? Elle lui rapporte 1 point bonus, même si elle a été refusée.` : `${esc(nm(o))} n’a rien écrit cette manche : pas de coup de cœur possible.`)}
<div class="hl">${L.map((i, k) => `<button id="h${i}" data-a="heart" data-v="${i}" aria-pressed="${h === i}" style="--k:${k}" ${inp.ready ? 'disabled' : ''}><small>${esc(catName(b.cats[i]))}</small><b>${esc(A[i])}</b></button>`).join('')}</div>
<div class="foot">${oready()}${readyBtn(h >= 0 ? 'Valider mon coup de cœur' : L.length ? 'Aucune ne le mérite' : 'Continuer')}</div>`];
  },
  score() {
    const b = S.b, m = me(), o = 1 - m, A = [ansOf(0), ansOf(1)], s = [0, 1].map(p => sum(b.sc[p]) + (b.bon?.[p] | 0)), hc = b.hc || [-1, -1], cell = (p, i) => `<td>${A[p][i] ? `<span class="${b.sc[p][i] ? '' : 'off'}">${esc(A[p][i])}</span>` : '—'} <b class="${b.sc[p][i] ? 'ok' : 'no'}">${b.sc[p][i] | 0}</b>${hc[1 - p] === i ? ' <b class="hrt">♥ +1</b>' : ''}</td>`;
    return [JSON.stringify([inp.ready, oi().ready]), () => `${cap(s[m] > s[o] ? 'La manche est pour toi' : s[m] < s[o] ? `La manche est pour ${esc(nm(o))}` : 'Manche partagée', `${s[m]} point${s[m] > 1 ? 's' : ''} contre ${s[o]}${hc[0] >= 0 || hc[1] >= 0 ? ', coups de cœur compris' : ''}${dbR(b) ? '. Cette manche comptait double.' : ''}`, readyBtn(b.r < b.N ? 'Manche suivante' : 'Voir le résultat'))}
<table class="tab"><tr><th></th><th>Toi</th><th>${esc(nm(o))}</th></tr>${b.cats.map((c, i) => `<tr style="--k:${i}"><td>${esc(catName(c))}${i === b.trap ? ' <b class="x3">×3</b>' : ''}</td>${cell(m, i)}${cell(o, i)}</tr>`).join('')}</table>`];
  },
  end() {
    const m = me(), o = 1 - m, w = S.w, q = S.q, b = S.b, X = S.sx, avg = p => X[p].ok ? X[p].ms / X[p].ok / 1000 : 0;
    const la = reste(), btn = t => `<div class="row"><button id="back" data-a="lobby" class="${la ? '' : 'go'}" style="min-height:54px">Retour au couloir</button>${la ? `<button class="go" id="again" data-a="again" ${inp.again ? 'disabled' : ''}>${inp.again ? 'On attend ' + esc(nm(o)) : t}</button>` : ''}</div>`, vide = la ? '' : `<p class="hint">${esc(nm(o))} a quitté le plateau.</p>`;
    if (S.m) { // Le Sommet : on gagne ou on perd ensemble
      const t = S.m, ok = t.res === 'win' ? t.N : t.k, best = Math.max(loc.get('gd-top') | 0, t.gain | 0);
      return [JSON.stringify([inp.again, oi().again, la]), () => `${cap(t.res === 'win' ? 'Vous êtes au sommet !' : t.res === 'stop' ? 'Vous repartez avec vos gains' : t.gain ? 'Chute… mais pas les mains vides' : 'Chute… et rien dans les poches', `${esc(nm(0))} et ${esc(nm(1))} repartent avec :`, btn('Rejouer'))}${oi().again && !inp.again ? `<p class="ok">${esc(nm(o))} veut rejouer</p>` : ''}${vide}
${t.gain ? cheque(t.gain) : `<div class="gain">${eur(t.gain)}</div>`}<p class="hint" style="text-align:center">${ok | 0} bonne${ok > 1 ? 's' : ''} réponse${ok > 1 ? 's' : ''} sur ${t.N | 0} · ${t.ju | 0} joker${t.ju > 1 ? 's' : ''} utilisé${t.ju > 1 ? 's' : ''} · Record sur cet appareil : ${eur(best)}</p>`];
    }
    if (S.g) { // La Grande Soirée : le récapitulatif
      const g = S.g, tf = trophies()[0], L = [...g.res.filter(r => r.t).map(r => r.t), ...(tf ? [[tf.p, tf.t, tf.d]] : [])].slice(0, 4), Z = -mine2(q.pos);
      return [JSON.stringify([inp.again, oi().again, la]), () => `${cap(w === m ? 'La soirée est à toi !' : `${esc(nm(o))} remporte la soirée`, `Soirées et duels gagnés : toi ${S.wins[m] | 0}, ${esc(nm(o))} ${S.wins[o] | 0}`, btn('Nouvelle soirée'))}${oi().again && !inp.again ? `<p class="ok">${esc(nm(o))} veut une nouvelle soirée</p>` : ''}${vide}
<ul class="eps">${g.res.map((r, k) => `<li style="--k:${k};--t:${WCL[r.m]}">${MODES[r.m].i}<div><b>${esc(MODES[r.m].n)}</b><small>${r.s[m] | 0} à ${r.s[o] | 0}</small></div><span class="ew">${r.w < 0 ? face(m) + face(o) : face(r.w)}${strs(k + 1)}</span></li>`).join('')}<li class="fin" style="--k:${g.res.length};--t:${WCL.fer}">${FER.i}<div><b>${FER.n}</b><small>${q.n | 0} question${q.n > 1 ? 's' : ''}, ${Math.abs(Z) >= q.G ? 'jusqu’au bout du rail' : `${crs(Math.abs(Z))} d’avance`}</small></div><span class="ew">${face(w)}${ic(I.cup)}</span></li></ul>
${L.length ? `<ul class="tro">${L.map((x, k) => `<li style="--k:${k};--c:${COL[x[0]]}">${face(x[0])}<div><b>${esc(x[1])}</b><small>${esc(nm(x[0]))} : ${esc(x[2])}</small></div></li>`).join('')}</ul>` : ''}
${log.length ? `<details><summary>Revoir les ${log.length} questions</summary><ul>${log.map(l => `<li>${esc(l.q)} <b class="${l.ok ? 'ok' : 'no'}">${esc(l.a)}</b>${l.ok ? '' : l.me ? ` (toi : ${esc(l.me)})` : ''}</li>`).join('')}</ul></details>` : ''}`];
    }
    const tro = trophies(), rows = q ? [['Points', ...[m, o].map(p => q.kind === 'bet' ? q.pts[p] : mpts(p))], ...(q.kind === 'map' ? [['Cases tenues', ...[m, o].map(own)]] : []), ...(q.kind === 'bet' ? [['Plus haut niveau réussi', ...[m, o].map(p => X[p].top | 0)], ['Niveau moyen visé', ...[m, o].map(p => X[p].n ? +(X[p].lvs / X[p].n).toFixed(1) : 0)]] : []), ['Bonnes réponses', ...[m, o].map(p => X[p].ok | 0)], ...(q.kind === 'map' ? [['Vols réussis', ...[m, o].map(p => X[p].vol | 0)]] : []), ['Secondes par bonne réponse', ...[m, o].map(p => +avg(p).toFixed(1))]]
      : [['Manches', b.won[m], b.won[o]], ['Points', b.pts[m], b.pts[o]], ['Réponses uniques', X[m].uni, X[o].uni]];
    return [JSON.stringify([inp.again, oi().again, la]), () => `${cap(w < 0 ? 'Égalité parfaite' : w === m ? 'Tu remportes le duel !' : `${esc(nm(o))} remporte le duel`, `Parties gagnées : toi ${S.wins[m] | 0}, ${esc(nm(o))} ${S.wins[o] | 0}`, btn('Revanche'))}${oi().again && !inp.again ? `<p class="ok">${esc(nm(o))} veut une revanche</p>` : ''}${vide}
${tro.length ? `<ul class="tro">${tro.map((x, k) => `<li style="--k:${k};--c:${COL[x.p]}">${face(x.p)}<div><b>${x.t}</b><small>${esc(nm(x.p))} : ${x.d}</small></div></li>`).join('')}</ul>` : ''}
<div class="bars">${rows.map(([n, x, y]) => { const M = Math.max(x, y, 1e-6); return `<div class="bar"><p>${n}</p><b>${String(+x).replace('.', ',')}</b><i style="--c:${COL[m]};--w:${100 * x / M}%"></i><i style="--c:${COL[o]};--w:${100 * y / M}%"></i><b>${String(+y).replace('.', ',')}</b></div>`; }).join('')}</div>
${log.length ? `<details><summary>Revoir les ${log.length} questions</summary><ul>${log.map(l => `<li>${esc(l.q)} <b class="${l.ok ? 'ok' : 'no'}">${esc(l.a)}</b>${l.ok ? '' : l.me ? ` (toi : ${esc(l.me)})` : ''}</li>`).join('')}</ul></details>` : ''}`];
  }
};
function hud() {
  const on = role && S && S.pl?.[1] && !['lobby', 'entre', 'mfq', 'mfr', 'mseat', 'mpyr', 'mpub'].includes(S.ph) && (S.ph !== 'intro' || (!!S.g && S.g.k >= 0)); $('hud').hidden = !on; document.documentElement.classList.toggle('live', !!on); if (!on) { hud.k = ''; return; }
  const m = me(), L = [m, 1 - m], q = S.q, b = S.b, k = S.id + L.map(p => [nm(p), S.pl[p].av, lkOf(p)]) + SET.ok;
  if (hud.k !== k) {
    hud.k = k; hud.s = [];
    const pl = (p, r) => `<section class="pl ${r ? 'r' : ''}" style="--c:${COL[p]}">${face(p)}${S.g ? '<span class="ets" hidden></span>' : ''}<div><b>${esc(nm(p))}</b><small class="st"></small></div><div class="sc"></div></section>`;
    $('hud').innerHTML = pl(L[0]) + '<div class="clock" id="clock" role="timer"><svg viewBox="0 0 92 92" aria-hidden="true"><circle cx="46" cy="46" r="40"/><circle cx="46" cy="46" r="40" pathLength="1" stroke-dasharray="1"/></svg><span></span></div>' + pl(L[1], 1);
  }
  L.forEach((p, i) => {
    if (S.g) { const e = document.querySelectorAll('#hud .ets')[i], t = starH() ? '' : '★ ' + gst(p); if (e && e.textContent !== t) { e.textContent = t; e.hidden = !t; } }
    const h = S.m ? '' : starH() ? `<span class="num gs">${gst(p)}${ic(I.star)}</span>` : q?.kind === 'fer' ? `<span class="num">${ferTxt(p)}<small>${Math.abs(ferNow()) > 1 ? 'crans' : 'cran'}</small></span>` : q ? q.kind === 'bet' ? `<span class="num">${pts(p)}<small>sur ${q.T | 0}</small></span>` : `<span class="num">${mpts(p)}<small>${mpts(p) > 1 ? 'points' : 'point'}</small></span>` : `<div class="lamps" role="img" aria-label="${b.won[p] | 0} manches gagnées">${Array.from({ length: (b.N | 0) + 1 }, (_, n) => `<i class="${n < b.won[p] ? 'l' : ''}"></i>`).join('')}</div>`;
    if (hud.s[i] !== h) { const e = document.querySelectorAll('#hud .sc')[i]; e.innerHTML = h; if (hud.s[i] !== undefined) { e.classList.remove('pop'); void e.offsetWidth; e.classList.add('pop'); } hud.s[i] = h; }
  });
}
function ladder() { // Le Sommet : l'échelle des gains, à droite de l'écran
  const e = $('lad'), on = !!(role && S?.m && S.pl?.[1] && ['mq', 'mj', 'mtalk', 'mlock', 'mres'].includes(S.ph)); document.documentElement.classList.toggle('haslad', on); e.hidden = !on; if (!on) { ladder.k = ''; return; }
  const m = S.m, L = LAD[m.len], sf = SAFE[m.len], won = S.ph === 'mres' && m.ok && m.res !== 'stop', next = won && down && !m.res, at = won ? next ? m.k + 1 : m.k : m.k, k = [S.id, m.k, won, next, S.ph === 'mres' && m.res].join(); if (ladder.k === k) return; ladder.k = k;
  e.innerHTML = `<ol>${L.map((v, i) => `<li class="${i < m.k || (won && i === m.k) ? 'done' : ''} ${won && !next && i === m.k ? 'hit' : ''} ${i === at && !(won && !next) ? S.ph === 'mres' && m.res === 'lose' ? 'cur lost' : next ? 'cur nxt' : 'cur' : ''} ${sf.includes(i) || i === L.length - 1 ? 'safe' : ''} ${Math.abs(i - Math.max(1, Math.min(L.length - 2, at))) > 1 ? 'far' : ''}"><span>${i + 1}</span><b>${eur(v)}</b></li>`).reverse().join('')}</ol>`;
}
function status(p) { // petit mot sous chaque nom
  const i = p === me() ? (inp.st === S.st ? inp : {}) : oi(), q = S.q, b = S.b;
  switch (S.ph) {
    case 'intro': return i.ready ? ['Prêt', 1] : ['Lit les règles', 0];
    case 'roue': return S.g.by === p ? ['Lance la roue', 1] : ['', 0];
    case 'bilan': return S.w === p || S.w < 0 ? [`+${S.g.k + 1} étoile${S.g.k ? 's' : ''}`, 1] : ['', 0];
    case 'pick': return q.turn === p ? ['Choisit', 1] : ['Attend', 0];
    case 'theme': return q.kind === 'fer' ? ['Se prépare', 0] : q.turn === p ? ['Attaque', 1] : ['Défend', 0];
    case 'mfa': { const n = String(i.o ?? '').length; return n > 3 ? ['C’est envoyé', 1] : n ? [`${n} sur 4`, 0] : ['Réfléchit…', 0]; }
    case 'mq': case 'mj': case 'mtalk': case 'mlock': return S.m.cand === p ? ['Au fauteuil', 1] : ['Conseille', 0];
    case 'ask': return q.kind === 'bet' && q.turn !== p ? i.gu !== undefined ? ['A parié', 1] : [canPar(q) ? 'Parie…' : 'Regarde', 0] : i.done ? ['A répondu', 1] : [p === me() ? 'À toi de répondre' : 'Réfléchit…', 0];
    case 'write': return i.done ? ['A fini', 1] : [`${Math.min(b.cats.length, i.cnt | 0)} sur ${b.cats.length}`, 0];
    case 'heart': return i.ready ? ['A choisi', 1] : ['Choisit…', 0];
    case 'vote': case 'mark': case 'score': { const n = (b.pts[p] | 0) + (S.ph === 'score' ? 0 : sum(b.sc[p])); return [n + (n > 1 ? ' points' : ' point'), 0]; }
    case 'show': return q.kind === 'map' || !shown() ? ['', 0] : q.who === p ? ['Marque', 1] : ['', 0];
    case 'end': return S.w === p ? ['Vainqueur', 1] : ['', 0];
  }
  return ['', 0];
}
function view() {
  try {
    const waitS = role === 'guest' && !S, ph = role && S ? S.ph === 'lobby' && dress ? 'home' : Object.hasOwn(V, S.ph) ? S.ph : 'home' : 'home';
    stage(); hud(); ladder(); FS.classList.toggle('devant', !waitS && ph === 'lobby' && atOf(me()) >= 0);
    const nom = ['home', 'lobby', 'entre'].includes(ph) ? 'GRI<strong>GAMES</strong>' : 'Le\u00a0Grand <strong>Duel</strong>'; if (nom !== view.nom) $('marque').innerHTML = view.nom = nom; // sur le plateau, l'émission garde son nom
    if (waitS) { if (lastKey !== 'join') { lastKey = 'join'; document.body.className = 'p-lobby'; $('panel').innerHTML = cap('On te remet dans la partie…', 'On retrouve ton adversaire.'); } }
    else if (ph === 'intro' && S.intro !== S.st && performance.now() < introAt() || (ph === 'end' && performance.now() < podT)) { if (lastKey !== 'gen' + S.st) { lastKey = 'gen' + S.st; document.body.className = 'p-gen'; $('panel').innerHTML = `<div class="foot"><button id="pass" data-a="pass">Passer</button></div>`; $('panel').classList.remove('fresh'); } }
    else {
      const [k, html] = V[ph](), base = ph === 'lobby' ? ph : [role, ph, S?.st, S?.id].join('|'), key = base + '|' + k;
      if (key !== lastKey) {
        const fresh = !lastKey.startsWith(base + '|');
        if (fresh || performance.now() >= hold) {
          const a = document.activeElement, id = a?.id, sel = a?.selectionStart, val = $('nom')?.value, det = $('panel').querySelector('details')?.open, gs = $('panel').querySelector('.garde');
          lastKey = key; document.body.className = 'p-' + ph; const P = $('panel'); P.classList.remove('fresh'); P.innerHTML = html(); if (det && P.querySelector('details')) P.querySelector('details').open = true;
          if (val !== undefined && $('nom')) $('nom').value = val; const gn = P.querySelector('.garde'); if (gn) { if (gs?.className === gn.className) gn.scrollLeft = gs.scrollLeft; else { const e = gn.querySelector('[aria-pressed=true]'); if (e) gn.scrollLeft = e.offsetLeft - gn.clientWidth / 2 + e.offsetWidth / 2; } } /* la rangée ne revient pas au début à chaque choix */
          if (fresh) { void P.offsetWidth; P.classList.add('fresh'); hold = performance.now() + (ph === 'show' ? rev() + 1000 : ph === 'mfr' ? 8050 : ph === 'vote' ? RV.vote + 300 : ph === 'mark' ? 900 : ph === 'home' || ph === 'lobby' ? 0 : 750); const f = $('rep') || $('a0'); if (f && innerWidth > 700) f.focus({ preventScroll: true }); if (role) scrollTo(0, 0); }
          else if (id && $(id)) { const n = $(id); n.focus({ preventScroll: true }); if (sel != null) try { n.setSelectionRange(sel, sel); } catch {} }
        }
      }
    }
    const game = !!(role && S?.pl?.[1]) && !dress;
    $('quit').hidden = !role || S?.ph === 'lobby'; $('emo').hidden = inHall() ? dress || S.ph === 'entre' || !autres().length : !game || S.bot; if ($('emo').hidden) $('em').hidden = true;
    $('snd').setAttribute('aria-pressed', sound); for (const b of [$('full'), $('full2')]) if (b) { b.hidden = !canFull; b.setAttribute('aria-pressed', inFS()); } if ($('mute')) { $('mute').setAttribute('aria-pressed', sound); $('mute').textContent = sound ? 'Son activé' : 'Son coupé'; }
 $('vox').setAttribute('aria-pressed', voice && !navKo); $('vox').hidden = !synth || navKo;
    small(); frame();
  } catch (e) { console.error(e); }
}
let introT = 0, introSt = -1;
const introAt = () => { if (introSt !== S.id) { introSt = S.id; introT = performance.now() + (left() > introMs() - 3000 ? S.m ? (S.m.bis ? 0 : CLIP.lenGen) + 8700 : 8200 : 0); } return introT; };
function frame() { // dit à la caméra quelle zone reste visible
  const p = $('panel').getBoundingClientRect(), h = $('hud'), top = h.hidden ? 52 : h.getBoundingClientRect().bottom, cr = cred, side = (innerWidth > 980 || innerWidth >= 600 && innerHeight <= 520) && (document.body.className === 'p-home' || FS.classList.contains('devant'));
  if (!cr.hidden) { cr.style.top = Math.max(40, top) + 'px'; cr.style.height = Math.max(90, p.top - Math.max(40, top) - 8) + 'px'; }
  const lr = document.documentElement.classList.contains('haslad') && innerWidth > 820 ? innerWidth - $('lad').getBoundingClientRect().left : 0;
  SET.free(frame.box = side ? { x: 0, y: 40, w: Math.max(260, p.left), h: innerHeight - 40 } : { x: 0, y: Math.max(40, top), w: innerWidth - lr, h: Math.max(120, Math.min(innerHeight, p.top) - Math.max(40, top) - 6) });
}
let lastSec = null;
function small() { // ce qui bouge sans tout redessiner
  const l = left(), sec = l === null ? null : Math.max(0, Math.ceil(l / 1000)), c = S && !$('hud').hidden ? $('clock') : null, ph = S?.ph, hot = sec !== null && sec <= 5 && ['pick', 'ask', 'write'].includes(ph) && !$('hud').hidden;
  if (c) {
    c.lastElementChild.textContent = sec === null ? '' : sec > 99 ? Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0') : sec; c.classList.toggle('long', sec > 99); c.classList.toggle('hot', hot); c.style.visibility = sec === null || S.m || ['mark', 'dice', 'theme', 'tour'].includes(ph) ? 'hidden' : '';
    c.querySelector('circle+circle').style.strokeDashoffset = 1 - Math.min(1, Math.max(0, (l || 0) / ((ph === 'write' && S.du) || (ph === 'ask' ? askMs() : ph === 'intro' && S.g ? T.epi : T[ph]) || 1)));
    document.querySelectorAll('#hud .st').forEach((e, i) => { const [t, on] = status(i ? 1 - me() : me()); if (e.textContent !== t) e.textContent = t; e.classList.toggle('on', !!on); });
  }
  $('shade').classList.toggle('hot', hot && ['ask', 'write'].includes(ph) && !inp.done);
  if (sec !== lastSec) {
    lastSec = sec;
    if (ph === 'ask' && sec !== null && S.pause == null && sec <= 24) SET.wall(S.q?.kind === 'fer' ? ferWall({ t: sec, hot: sec <= 5 }) : { k: 'num', t: sec, hot: sec <= 5, c: sec <= 5 ? '#e2303f' : cur()?.c, d: S.q?.kind === 'bet' ? MV : '#2d0716' });
    if (hot && ['ask', 'write'].includes(ph)) SND.play('tick');
    if (ph === 'ask') SND.hurry(sec <= 10); if (ph === 'write') { SND.hurry(sec <= 10 ? 2 : sec <= 30 ? 1 : false); if (sec === 30 && S.du > 60e3 && S.pause == null) speak('Plus que trente secondes !'); }
  }
  if (S && ['ask', 'write'].includes(ph)) { const x = oi(); SET.mood(0, inp.done ? 'done' : 'think'); SET.mood(1, x.done ? 'done' : 'think'); if (x.done && small.d !== S.st) { small.d = S.st; SND.play('other'); } }
  if (ph === 'ask' && $('hint')) { const ok = (inp.hint || S.q.hint?.[me()]) && qq(), t = ok ? 'Indice : ' + hintOf(qq()) : ''; if ($('hint').textContent !== t) $('hint').textContent = t; if ($('hb')) $('hb').hidden = !S.q.jk[me()][0] || !!inp.hint || !!S.q.hint?.[me()]; }
  if (ph === 'write') bacLive();
  if (ph === 'write' && $('stop')) { const s = S.b.stop; $('stop').hidden = !s || inp.done; if (s && small.s !== S.st) { small.s = S.st; SND.play('stop'); SET.shot(slot(s - 1) ? 'p1' : 'p0', true); speak(`Stop ! ${nm(s - 1)} a tout rempli. Plus que vingt secondes !`); } if (s) $('stop').textContent = `Stop ! ${nm(s - 1)} a tout rempli`; }
  if (ph === 'show' && shown() && okSeen && okSeen !== S.q.ok.join()) { verdict(true); SND.play('point'); }
  // Le Sommet : chronos à l'écran, bouton « passer », petites phrases du dernier mot
  if (S?.m) {
    paintHalf(); if (ph === 'mq') { const k = S.st + '/' + oi().sel; if (small.o !== k) { small.o = k; if (Number.isInteger(oi().sel) && rvCount() > 3) SND.play('other'); } } // l'autre vient de toucher une réponse
    const e = el(), n = ph === 'mfa' ? Math.min(20, Math.ceil((FA.from + FA.ms - e) / 1000)) : ph === 'mtalk' ? Math.min(30, Math.ceil((S.m.A || 8) + 30 - e / 1000)) : ph === 'mj' && S.m.jx === 1 && e > VP.from && e < VP.show ? Math.min(10, Math.ceil((VP.show - e) / 1000)) : null, go = ph === 'mtalk' ? e / 1000 >= (S.m.A || 8) && n > 0 : ph === 'mfa' ? e >= FA.from : true;
    if (n !== null && $('tsec') && $('tsec').textContent !== String(Math.max(0, n))) $('tsec').textContent = Math.max(0, n);
    if (n !== null && n > 0 && go && small.n !== ph + n && S.pause == null) { small.n = ph + n; SET.wall({ k: 'num', t: n, s: ph === 'mj' ? 'VOTEZ !' : ph === 'mtalk' ? 'MAMIE EN LIGNE' : 'RAPIDITÉ', hot: n <= 5, c: n <= 5 ? '#e2303f' : ph === 'mtalk' ? '#b3481f' : '#1f5fe0', d: ph === 'mtalk' ? '#4d1029' : '#07184d' }); }
    const k = $('skp'); if (k) { const w = ph === 'mpub' ? Math.ceil((PB.a + 5000 - e) / 1000) : 0, tx = inp.ready ? 'On attend ' + nm(1 - me()) : w > 0 ? `Passer la pub dans ${Math.min(9, w)}` : k.dataset.t; if (k.textContent !== tx) k.textContent = tx; k.disabled = !!inp.ready || w > 0; k.hidden = ph === 'mpub' && e < PB.a; }
    if (ph === 'mlock' && $('hsh')) { const i = Math.floor(e / 3300), tx = i < 1 || S.du < 6e3 ? '' : HUSH[(i + S.m.i) % HUSH.length]; if ($('hsh').textContent !== tx) $('hsh').textContent = tx; }
  }
  let t = '', p = '';
  if (role && S && !['lobby', 'entre', 'end'].includes(ph) && S.pl?.[1]) {
    if (role === 'host' && S.pause != null) { t = `Liaison perdue avec ${nm(1)}`; p = 'La partie est en pause. Elle reprend toute seule dès que la liaison revient.'; }
    if (role === 'guest' && gone && Date.now() - gone > GONE) { t = `Liaison perdue avec ${nm(0)}`; p = 'La partie reprend toute seule dès que la liaison revient.'; }
    if (t && linkDown()) { t = 'Ta connexion est coupée'; p = 'Reconnexion en cours… La partie reprend toute seule dès qu’elle revient.'; }
  }
  $('veil').hidden = !t; $('vt').textContent = t; $('vp').textContent = p;
}

/* ---------- actions ---------- */
function resume(p) { // la page a été rechargée, ou on revient à une partie laissée en plan
  if (['lobby', 'entre'].includes(p.S?.ph) || (p.S && (!Object.hasOwn(MODES, p.S.set?.mode) || travaux(p.S.set.mode) === 1))) return auCouloir('', -1, Array.isArray(p.ou) && p.ou.every(Number.isFinite) ? [lx(p.ou[0]), lz(p.ou[1])] : undefined);
  if (p.S) p.S.pl?.forEach((x, i) => { if (x) { x.lk = x.lk ? okLk(x.lk) : [i, 0, 0, 0, 0]; x.av = okAv(x.av); } });
  role = p.role; pid = p.pid; host = p.host; S = p.S; inp = p.inp || { st: -1 }; mine = p.mine; priv = p.priv || {}; log = p.log || []; offset = null; joined = Date.now(); gone = 0; emoSeen = undefined; hw = null; dress = false;
  if (role === 'host') { if (S.pause == null) S.pause = S.dl ? Math.max(5000, S.dl - Date.now()) : 0; direct(true); pub(); }
  else { S = null; send(); view(); }
}
// Ce que la salle montre de moi aux autres jeux : pseudo, tête et tenue ; et l'endroit où je suis
const carte = () => { const n = name.trim(); if (!n) return; const k = [n, av, lk].join(); if (carte.k === k) return; carte.k = k; window.SALLE?.profil({ nom: n, av, lk, pic: SET.ok ? SET.mini(av, lk) : '' }); };
const ouSuisJe = () => window.SALLE?.lieu(...(!role || !S || dress ? ['loge'] : ['lobby', 'entre'].includes(S.ph) ? ['couloir'] : ['plateau', MODES[S.set.mode]?.n || '']));
const named = () => { name = (($('nom')?.value ?? name) || '').trim().slice(0, 20); if (!name) { toast('Choisis d’abord un pseudo.'); $('nom')?.focus(); return false; } loc.set('gd-nom', name); carte(); return true; };
const grab = () => { // brouillon de la phase en cours
  if (S?.ph === 'ask' && $('rep')) return { ans: $('rep').value.trim() };
  if (S?.ph === 'write' && $('a0')) { const a = Array.from({ length: 8 }, (_, i) => $('a' + i)?.value.trim() ?? ''); return { a, cnt: a.filter(Boolean).length }; }
  return {};
};
function finish() {
  const g = grab();
  if (S.ph === 'write') mine = { g: S.id, r: S.b.r, a: eight(g.a || inp.a) };
  if (S.ph === 'ask') g.ms = Math.round(Math.min(askMs(), Math.max(1, askMs() - (left() ?? 0))));
  hold = 0; SND.play('buzz'); act({ ...g, done: true });
}
const A = {
  snd() { const e = $('sp'); $('em').hidden = true; e.hidden = !e.hidden; if (!e.hidden) sndPanel(); $('snd').setAttribute('aria-expanded', !e.hidden); },
  img(v) { loc.set('gd-img', v); SET.quality(v); sndPanel(); },
  mute() { sound = !sound; loc.set('gd-son', sound); SND.set(sound); if (!sound) hush(); view(); },
  full() {
    const no = () => { wantFS = false; toast('Le plein écran est bloqué ici. Ouvre la page seule dans ton navigateur pour l’utiliser.'); };
    wantFS = !inFS(); clearTimeout(fsT); $('refs').hidden = true;
    try { const d = document, p = inFS() ? (d.exitFullscreen || d.webkitExitFullscreen).call(d) : (FS.requestFullscreen || FS.webkitRequestFullscreen).call(FS); if (p?.catch) p.catch(no); } catch { no(); }
    $('sp').hidden = true;
  },
  vox() { voice = !voice; loc.set('gd-voix', voice); if (voice) speak('Bonsoir, et bienvenue au Grand Duel !'); else hush(); view(); },
  help() { const d = $('rules'); d.innerHTML = `<div class="foot" style="margin-bottom:14px"><h2>Les règles</h2><button data-a="shut">Fermer</button></div>` + [...(travaux('soir') === 1 ? [] : [MODES.soir, FER]), ...Object.values(MODES).slice(1)].map((m, n) => `${n ? '' : '<section><h3>La loge et le couloir</h3><p>Dans ta <b>loge</b>, choisis ton pseudo, ton perso, sa tenue et sa danse de victoire. Fais glisser ton perso pour le voir sous tous les angles. Ensuite, direction le <b>couloir</b> : chaque porte mène à un jeu. Marchez avec les flèches, un clic ou le doigt. À gauche, les <b>jeux télé</b> du Grand Duel se jouent à deux : mettez-vous devant la même porte, et quand vous êtes prêts, elle s’ouvre. Les réglages du jeu se font devant sa porte. À droite, derrière chaque porte des <b>grands jeux</b>, un jeu entier : entrez, et vous vous retrouvez à l’intérieur. La petite porte, au bord de l’écran, ramène toujours au couloir.</p></section>'}<section><h3>${m === FER ? 'La finale de la soirée\u00a0: ' : ''}${m.n}</h3><ul class="rules">${m.r.map(([i, t]) => `<li>${ic(I[i])}<span>${t}</span></li>`).join('')}</ul></section>`).join('') + `<section><h3>Les jokers des duels</h3><p>Un de chaque par partie. <b>Indice</b> montre la première lettre et la longueur. Dans La Case, <b>Coup double</b> te donne une case de plus et <b>Verrou</b> rend la case gagnée imprenable. Dans La Mise, <b>Coup double</b> double les points et <b>Seconde chance</b> te fait rejouer aussitôt si tu rates.</p></section><section><h3>Les paires et les paris</h3><p>Dans <b>La Case</b>, chaque thème a deux cases : tenir les deux fait une paire, qui rapporte 1 point de plus tant que tu la gardes. Dans <b>La Mise</b>, pendant que l’autre réfléchit, parie : « Ça passe » ou « Ça casse ». Si tu vois juste, tu marques 1 point. Il n’y a pas de pari sur la toute dernière réponse d’une partie, et ils se coupent dans les réglages.</p></section><section><h3>Au clavier</h3><p><b>Entrée</b> pour continuer, les <b>flèches</b> pour marcher dans le couloir et la <b>barre d’espace</b> pour y danser, les chiffres <b>1 à 9</b> et <b>0</b> pour viser un niveau dans La Mise, et <b>A, B, C, D</b> pour choisir une réponse au Sommet.</p></section><section><h3>Les jokers du Sommet</h3><p>Ils sont à l’équipe, une fois chacun. <b>Moitié-moitié</b> retire deux mauvaises réponses. <b>Avis du public</b> montre le vote de la salle, moins fiable quand la question se corse. <b>Changer de question</b> en apporte une autre du même niveau. <b>Appel à mamie</b> : le présentateur lui lit la question au téléphone, et elle a trente secondes pour donner son avis… qui n’est pas toujours le bon.</p></section><section><h3>Le déroulé du Sommet</h3><p>La <b>question de rapidité</b> décide qui prend le fauteuil en premier : quatre réponses à toucher dans le bon ordre, le plus vite possible. Ensuite, plus vous montez, plus le présentateur fait durer le « dernier mot », et il peut même lancer la pub avant la réponse. Les deux se coupent dans les réglages de la partie.</p></section><section><h3>Une réponse refusée à tort ?</h3><p>Les fautes de frappe passent. Si le jeu refuse une bonne réponse, ton adversaire peut l’accepter quand même.</p></section>`; d.showModal?.(); },
  shut() { $('rules').close(); },
  emo() { $('sp').hidden = true; const e = $('em'); e.innerHTML = EMO.map(([t], k) => [t, k]).filter(([, k]) => inHall() ? k > 5 || k === 1 : k < 6).map(([t, k]) => `<button data-a="react" data-v="${k}">${t}</button>`).join(''); e.hidden = !e.hidden; $('emo').setAttribute('aria-expanded', !e.hidden); },
  react(v) { $('em').hidden = true; if (!EMO[v]) return; emo = { k: +v, n: Date.now() }; bubble(0, +v); send(); },
  quit() { if (!S || ['lobby', 'entre', 'end'].includes(S.ph) || !reste() || S.bot) return auCouloir(); const d = $('rules'); d.innerHTML = `<section><h2>Quitter la partie ?</h2><p>Elle s’arrêtera pour vous deux, et vous vous retrouverez dans le couloir.</p></section><div class="row"><button class="go" data-a="shut">Continuer à jouer</button><button data-a="bye" id="bye" style="min-height:54px">Quitter</button></div>`; d.showModal?.(); },
  bye() { $('rules').close(); auCouloir(); },
  ping() { if (room && role) { beat = (beat + 1) % 1e6; send(); } toast('On relance la liaison…'); },
  tab(v) { tab = +v; hold = 0; loge(false); if (tab > 0 && tab < 4) SET.face(yaw = 0); view(); },
  wear(v) { // on essaie : perso, accessoire, couleur ou danse
    if (tab) lk = lk.map((x, i) => i === RI[tab] ? +v : x); else av = +v; loc.set('gd-av', av); loc.set('gd-look', lk); if (tab === 5) { SET.dance(0, null); SET.dance(0, lk[4]); }
    SET.mood(0, 'ok'); clearTimeout(A.t); A.t = setTimeout(() => { if (!role || dress) SET.mood(0, 'idle'); carte(); }, 900); view();
  },
  hasard() { const r = t => Math.floor(Math.random() * t.length); av = r(AVATARS); lk = [r(TEINTES), r(CHAPEAUX), Math.random() < .5 ? 0 : r(LUNETTES), Math.random() < .5 ? 0 : r(MOUSTACHES), r(DANSES)]; const t = tab; tab = 0; SND.play('swap'); A.tab(t); A.wear(t ? lk[RI[t]] : av); },
  dress() { if (!inHall() || S.ph !== 'lobby' || hw.sas) return; dress = true; tab = 0; const x = hw.moi; x.at = -1; x.go = 0; tags(false); loge(); hold = 0; ouSuisJe(); hallTick(); view(); },
  undress() { // on revient dans le couloir avec sa nouvelle tenue
    if (!named()) return; dress = false; S.pl[me()] = { ...S.pl[me()], name, av, lk }; ouSuisJe();
    SET.place('hall'); SET.light('normal'); SET.dance(0, null); SET.mood(0, 'idle'); SET.shot('hall', true); hold = 0; hw.t = performance.now(); if (role === 'host') pub(); else send(); stage(); hallTick(); view();
  },
  couloir() { if (!named()) return; window.SALLE?.oublie(); auCouloir(); }, // de la loge au couloir
  va() { if (!named()) return; const X = window.SALLE, id = X?.attendu; X?.oublie(); if (id) X.aller(id); else A.couloir(); }, // de la loge au jeu où l'on est attendu
  inviter() { window.SALLE?.inviter(); }, reessaie() { conn = 'wait'; window.SALLE?.reessaie(); view(); },
  door(v) { if (inHall() && PORTES[v]) { hw.file = -1; goTo(place(+v)); } },
  file(v) { if (!inHall() || !grand(+v)) return; if (hw.moi.at === +v) return entrer(+v); hw.file = +v; goTo(place(+v)); }, // rejoindre quelqu'un dans un grand jeu : on y va, et on entre
  aile(v) { if (inHall()) { hw.file = -1; goTo([COULOIR.m + (+v ? 5.2 : -5.200), 1.9, -1]); } }, // d'une aile à l'autre
  reculer() { const x = hw?.moi; if (x?.at >= 0) goTo([x.x, 2.7, -1]); },
  danse() { const x = hw?.moi; if (!x || S.ph !== 'lobby' || dress || hw.sas || x.v) return; x.dn++; hallTick(); },
  entrer(v) { if (inHall() && S.ph === 'lobby' && !dress) entrer(v === undefined ? hw.moi.at : +v); },
  ordi() { // seul devant une porte télé : L'Ordi tombe du ciel sur le rond d'à côté
    const x = hw?.moi; if (!inHall() || S.ph !== 'lobby' || dress || !(x.at >= 0) || grand(x.at) || clos(x.at) || PORTES[x.at].k === 'bac' || S.pl[1] || S.att) return;
    S.bot = true; S.pl[1] = { pid: 'bot', name: 'L’Ordi', av: av === 1 ? 2 : 1, lk: [teinteLibre(1, lk[0]), 0, 0, 0, Math.floor(Math.random() * DANSES.length)] }; S.wins = [...(duels['L’Ordi'] || [0, 0])]; mode(x.at); S.set.mode = PORTES[x.at].k; S.door = x.at; hw.ordi = null; SND.play('buzz'); step('entre', T.entre + 1000);
  },
  resume(v) { const p = loc.get('gd2-' + v); if (p) resume(p); },
  set(k, v) { S.set[k] = v; loc.set('gd-set', S.set); pub(); },
  lv(v) { A.set('lv', +v); }, len(v) { A.set('len', +v); }, stop(v) { A.set('stop', v === '1'); }, jokr(v) { A.set('jok', v === '1'); }, rap(v) { A.set('rap', v === '1'); }, pub(v) { A.set('pub', v === '1'); }, parr(v) { A.set('par', v === '1'); },
  bp(v) { const p = S.set.bp || [0, 1, 2, 3], n = +v, r = p.includes(n) ? p.filter(x => x !== n) : [...p, n].sort(); if (r.length) A.set('bp', r); else toast('Garde au moins une famille de thèmes.'); },
  packs(v) { const p = S.set.packs, n = +v, r = p.includes(n) ? p.filter(x => x !== n) : [...p, n].sort(); if (r.length) A.set('packs', r); else toast('Garde au moins une ambiance.'); },
  launch() { const x = hw?.moi; if (!inHall() || S.ph !== 'lobby' || dress || !(x.at >= 0) || grand(x.at) || !S.pl[1] || S.att) return; x.go = x.go ? 0 : 1; if (x.go) SND.play('buzz'); hold = 0; hallTick(); view(); }, // prêt à entrer, ou finalement pas
  lobby() { auCouloir(); },
  pass() { if (S?.ph === 'end') { podT = 0; hold = 0; lower(null); return view(); } introT = 0; direct(true); hold = 0; view(); },
  jok(v) { inp.j = inp.j === +v ? undefined : +v; hold = 0; view(); },
  pick(v) { if (S.q.turn === me() && performance.now() >= drawEnd) { hold = 0; act({ pick: +v }); } },
  hint() { act({ hint: true }); $('rep')?.focus(); },
  go() { if (S.ph === 'roue' && S.g.by === me() && !inp.go) { hold = 0; SND.play('whoosh'); act({ go: 1 }); } },
  answer() { if (!$('rep').value.trim()) { toast('Écris une réponse d’abord.'); $('rep').focus(); return; } finish(); },
  done() { finish(); },
  bjk(v) { // jokers du Bac barré : 0 Copieur (tout de suite), 1 Coup double et 2 Change-moi ça (on désigne ensuite une case)
    if (S.ph !== 'write' || inp.done) return; const k = +v, o = 1 - me();
    if (k === 0) { if ((oi().cnt | 0) < 1) return toast(`${nm(o)} n’a encore rien écrit : attends un peu avant de copier.`); jsel = 0; hold = 0; act({ cp: 1 }); }
    else { jsel = jsel === k ? 0 : k; hold = 0; view(); }
  },
  jf(v) { if (S.ph !== 'write' || inp.done) return; const i = +v, k = jsel; jsel = 0; hold = 0; if (k === 1) act({ dbl: inp.dbl === i ? -1 : i }); else if (k === 2) act({ sw: i + 1 }); else view(); },
  heart(v) { if (S.ph === 'heart' && !inp.ready) { hold = 0; act({ h: inp.h === +v ? -1 : +v }); } },
  par(v) { if (S.ph === 'ask' && canPar(S.q) && S.q.turn !== me() && !(inp.st === S.st && inp.gu !== undefined)) { hold = 0; act({ gu: +v }); } },
  acc() { if (shown()) act({ acc: !inp.acc }); },
  vote(v) { if (!shown()) return; hold = 0; act({ v: $('vn') ? +v : undefined, ready: true }); },
  ready() { if (shown()) act({ ready: true }); },
  again() { act({ again: true }); },
// Le Sommet
  ord(v) { if (S.ph !== 'mfa') return; const o = inp.st === S.st ? inp.o || '' : ''; if (o.length > 3 || o.includes(v)) return; const n = o + v; SND.play(n.length > 3 ? 'buzz' : 'pick'); hold = 0; act(n.length > 3 ? { o: n, oms: Math.round(Math.max(1, Math.min(FA.from + FA.ms, el(), performance.now() - phAt))) } : { o: n }); },
  ordx() { if (S.ph === 'mfa' && (inp.o || '').length < 4) { hold = 0; act({ o: '' }); } },
  sel(v) { if (S.ph !== 'mq' || (inp.st === S.st && inp.fin)) return; SND.play('choose'); selAt = performance.now(); act({ sel: +v }); },
  fin() { if (S.ph === 'mq' && S.m.cand === me() && Number.isInteger(inp.sel)) act({ fin: true }); },
  tj(v) { if (S.ph === 'mq' && S.m.cand === me() && S.m.jk[+v]) act({ jx: +v }); },
  tstop(v) { if (S.ph === 'mq' && S.m.cand === me()) act({ stop: +v }); }
};
document.addEventListener('click', e => {
  SND.unlock();
  const b = e.target.closest('[data-a]');
  if (!b) { if (!e.target.closest('#em')) $('em').hidden = true; if (!e.target.closest('#sp')) $('sp').hidden = true; if (e.target === $('rules')) $('rules').close(); return; }
  if (!b.disabled && Object.hasOwn(A, b.dataset.a)) { if (b.dataset.a !== 'sel') SND.play('tap'); A[b.dataset.a](b.dataset.v); }
});
document.addEventListener('keydown', e => {
  SND.unlock();
  if (e.isComposing || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
  if (role && S && !$('rules').open && !/^(INPUT|SELECT|TEXTAREA|BUTTON|SUMMARY)$/.test(e.target.tagName)) { // sans souris : Entrée pour continuer, 1 à 0 pour viser un niveau, A à D pour répondre au Sommet
    const k = e.key.toLowerCase(), hit = id => { const b = $(id); if (b && !b.disabled && !b.hidden && b.offsetParent) { e.preventDefault(); b.click(); } };
    if (k === 'enter') return ['ready', 'pass', 'skp', 'go', 'launch', 'entrer'].forEach(hit);
    if (k === ' ' && S.ph === 'lobby' && !dress && !e.target.closest?.('button:focus-visible,summary')) { e.preventDefault(); return A.danse(); }
    if (S.ph === 'pick' && S.q?.kind === 'bet' && /^\d$/.test(k)) return hit('t' + (+k || 10));
    if (S.ph === 'mq' && /^[a-d1-4]$/.test(k)) return hit('o' + ('abcd'.indexOf(k) >= 0 ? 'abcd'.indexOf(k) : +k - 1));
  }
  if (e.key !== 'Enter') return;
  if (e.target.id === 'rep') A.answer();
  else if (e.target.id === 'nom') { if (dress) A.undress(); else if (window.SALLE?.attendu) A.va(); else A.couloir(); }
  else if (e.target.dataset?.i) { const n = $('a' + (+e.target.dataset.i + 1)); if (n) n.focus(); else $('done')?.focus(); }
});
// Dans le couloir : flèches ou ZQSD (la place des touches, quel que soit le clavier), clic ou doigt sur la scène. Dans la loge, on fait tourner son perso.
const KEYS = { ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', ArrowUp: 'u', KeyW: 'u', ArrowDown: 'd', KeyS: 'd' };
document.addEventListener('keydown', e => {
  const k = KEYS[e.code]; if (!k || !inHall() || S.ph !== 'lobby' || dress || e.ctrlKey || e.metaKey || e.altKey || $('rules').open || /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) return;
  e.preventDefault(); const x = hw.moi; if (hw.sas) return; if (k === 'u' && x.at >= 0) { if (!e.repeat && !x.go) grand(x.at) ? A.entrer() : A.launch(); return; } if (hw.keys.has(k)) return; ptr = null; hw.keys.add(k); hallTick(); // devant une porte, avancer veut dire entrer
});
document.addEventListener('keyup', e => { const k = KEYS[e.code]; if (k && hw?.keys.delete(k)) hallTick(); });
addEventListener('blur', () => { hw?.keys.clear(); ptr = null; });
{
  const cv = $('cam'), off = () => { ptr = null; }; let hv = 0;
  cv.addEventListener('pointerdown', e => {
    if (e.button) return; if (document.activeElement?.id === 'nom') document.activeElement.blur(); const x = e.clientX, y = e.clientY;
    if (inHall() && S.ph === 'lobby' && !dress) { ptr = { w: 1, x, y, t: performance.now() + 220 }; aim(x, y); } else if (SET.at === 'loge') ptr = { x, a: yaw }; else return; try { cv.setPointerCapture(e.pointerId); } catch {}
  });
  cv.addEventListener('pointermove', e => {
    if (ptr?.w) { ptr.x = e.clientX; ptr.y = e.clientY; } else if (ptr) SET.face(yaw = ptr.a + (e.clientX - ptr.x) * .013);
    else if (e.pointerType === 'mouse' && inHall() && !dress && performance.now() - hv > 70) { hv = performance.now(); cv.style.cursor = SET.pick(e.clientX, e.clientY)?.door >= 0 ? 'pointer' : 'default'; } else if (SET.at === 'loge') cv.style.cursor = 'grab';
  });
  for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) cv.addEventListener(n, off);
}
document.addEventListener('pointerover', e => { const b = e.target.closest?.('.map button'), all = document.querySelectorAll('.map button'); if (!all.length) return; const t = b && S?.q?.bt?.[+b.dataset.v]; all.forEach(x => x.classList.toggle('twin', !!b && x !== b && S.q.bt[+x.dataset.v] === t)); });
document.addEventListener('input', e => {
  if (e.target.id === 'vm' || e.target.id === 'vf') { vol[e.target.id[1]] = +e.target.value; loc.set('gd-vol', vol); SND.vol(vol.m / 100, vol.f / 100); return; }
  if (e.target.id === 'vv') { vox.v = +e.target.value; loc.set('gd-vx2', vox); if (!vox.v) hush(); return; }
  if (e.target.id === 'nom') { name = e.target.value.slice(0, 20); loc.set('gd-nom', name.trim()); stage(); return; }
  if (!S || inp.done) return;
  if (inp.st !== S.st) inp = { st: S.st };
  const c = inp.cnt; Object.assign(inp, grab());
  if (S.ph === 'write' && c !== inp.cnt) { if (inp.cnt > (c | 0)) SND.play('point'); send(); small(); return; }
  save();
});
function tick() {
  if (hw) hallTick();
  if (role && S) {
    const l = left();
    if (['ask', 'write'].includes(S.ph) && S.pause == null && l !== null && l <= 0 && !inp.done && !(role === 'guest' && gone) && (S.ph !== 'ask' || S.q.kind !== 'bet' || S.q.turn === me())) finish();
    if (role === 'guest' && S.ph !== 'lobby') {
      const h = peerOf(host), now = Date.now();
      if ((!h || linkDown()) && !(sorti(host) && S.ph !== 'end')) { if (!gone) gone = now; tick.p = 0; } else { gone = 0; if (sorti(host) ? S.ph === 'end' : h.presence.h?.pl?.[1]?.pid === pid || S.ph === 'end') tick.p = 0; else if (!tick.p) tick.p = now; else if (now - tick.p > 1500) { tick.p = 0; return auCouloir(`${nm(0)} a quitté la partie.`); } } // toujours dans le salon, mais plus dans la partie
    }
  } else if (role === 'guest' && Date.now() - joined > 9000) return auCouloir('Cette partie n’est plus ouverte.');
  if (room && role && Date.now() - sentAt > 2500) { beat = (beat + 1) % 1e6; send(); } // signe de vie régulier : si la liaison a sauté, l'autre nous retrouve tout seul
  evalHost(); if (role) view(); else small();
}
document.addEventListener('change', e => { if (e.target.id === 'vf') SND.play('good'); if (e.target.id === 'vv' && voice && vox.v) speak('Voilà le volume de ma voix.'); if (e.target.id === 'vsel') { vox.n = e.target.value; loc.set('gd-vx2', vox); hush(); if (voice) setTimeout(() => speak('Bonsoir ! Voici ma voix.'), 120); } });
// Réglages du son : musique, bruitages, voix du présentateur, plein écran
function sndPanel() {
  const can = navOK(), cur = frV.find(v => v.name === vox.n) || frV[0];
  const im = loc.get('gd-img') || 'auto'; $('sp').innerHTML = `<button id="mute" data-a="mute" class="o" aria-pressed="${sound}">${sound ? 'Son activé' : 'Son coupé'}</button><label for="vm">Musique<input type="range" id="vm" min="0" max="100" step="5" value="${vol.m | 0}"></label><label for="vf">Bruitages et applaudissements<input type="range" id="vf" min="0" max="100" step="5" value="${vol.f | 0}"></label>`
    + (can ? `<label for="vv">Voix du présentateur<input type="range" id="vv" min="0" max="100" step="5" value="${vox.v | 0}"></label>${frV.length > 1 ? `<label for="vsel">Qui présente ?<select id="vsel">${frV.map(v => `<option value="${esc(v.name)}" ${v === cur ? 'selected' : ''}>${esc(v.name.replace(/^Microsoft\s+/i, '').replace(/\s+-\s+.*$/, ''))}</option>`).join('')}</select></label>` : ''}${voice ? '' : '<p class="hint">La voix est coupée : active-la avec le bouton Voix, en haut.</p>'}` : '')
    + (SET.ok ? `<fieldset><legend>Image</legend><div class="opts">${opt(im === 'auto', 'img', 'auto', 'Auto')}${opt(im === 'max', 'img', 'max', 'Belle')}${opt(im === 'min', 'img', 'min', 'Légère')}</div><p class="hint">Auto s’adapte à ton appareil. Choisis Légère si le jeu rame.</p></fieldset>` : '')
    + `<button id="full2" data-a="full" aria-pressed="${inFS()}" ${canFull ? '' : 'hidden'}>Plein écran</button>`;
}
// Plein écran perdu sans l'avoir demandé : on propose d'y revenir
for (const n of ['fullscreenchange', 'webkitfullscreenchange']) document.addEventListener(n, () => {
  clearTimeout(fsT); const lost = !inFS() && wantFS; $('refs').hidden = !lost;
  if (lost) { fsT = setTimeout(() => { $('refs').hidden = true; wantFS = false; }, 20e3); }
  view();
});
setInterval(tick, 200);
addEventListener('scroll', () => frame(), { passive: true }); addEventListener('resize', () => frame());

/* ---------- démarrage ---------- */
async function boot() {
  const X = window.SALLE, moi = X?.moi() || {}; SND.set(sound); SND.vol(vol.m / 100, vol.f / 100);
  if (moi.nom) name = moi.nom.slice(0, 20); if (moi.nom && Array.isArray(moi.lk)) { av = okAv(moi.av); lk = okLk(moi.lk); }
  try { await Promise.race([Promise.all([document.fonts.load('40px "Bowlby One"'), document.fonts.load('700 20px Rubik')]), new Promise(r => setTimeout(r, 1800))]); } catch {}
  SET.quality(loc.get('gd-img') || 'auto'); SET.init($('cam')); carte();
  const p = ses.get('gd2'), d = X?.retour ? porteDe(X.retour) : -1; // d : la porte du grand jeu qu'on vient de quitter
  if (name.trim() && d >= 0) auCouloir('', d); else if (name.trim() && p?.role && Date.now() - p.t < 4 * 36e5) resume(p); else direct();
  view(); X?.pret(); X?.surGens(() => view());
  document.addEventListener('visibilitychange', () => { if (!document.hidden) back(); }); addEventListener('online', back); addEventListener('pageshow', back);
  if (!X) { conn = 'off'; return view(); } X.surEtat(e => { if (e === 'ok') relie(); else if (e === 'ko') { conn = 'off'; view(); } });
}
const back = () => { if (room && role) { beat = (beat + 1) % 1e6; send(); } };
async function relie() { // le salon répond : on s'y montre
  if (room) { conn = 'ok'; return view(); } if (relie.o) return; relie.o = true; try { room = await window.claude.use('room'); } catch { room = null; } relie.o = false; if (!room) { conn = 'off'; return view(); }
  conn = 'ok'; room.onPeers(c => onPeers(c.peers)); room.onConnection(c => { linkAt = c ? 0 : linkAt || Date.now(); if (c) { conn = 'ok'; back(); } evalHost(); view(); }); joined = Date.now(); send(); view();
}
boot();
}
