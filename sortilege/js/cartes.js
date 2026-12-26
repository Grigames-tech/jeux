/* Les cartes : éléments, valeurs, paquets par mode, dessins des faces et des dos.
   Chaque face est une petite image SVG autonome (data:), réutilisée partout. */
const CARTES = (() => {
const ELEM = ['fire', 'water', 'leaf', 'bolt'];
const NOM = { fire: 'Braise', water: 'Marée', leaf: 'Sève', bolt: 'Foudre' };
const COUL = { fire: '#ff5136', water: '#2b8cff', leaf: '#1fb36b', bolt: '#ffc21a' };
const ENCRE = { fire: '#fff', water: '#fff', leaf: '#fff', bolt: '#2a1a00' };

/* n : nom, l : légende sur la carte, t : ce qu'elle fait, x : seulement dans le Carnage, j : joker (sans élément) */
const TYPES = {
  skip: { n: 'Sablier', l: 'SABLIER', t: 'Le joueur suivant perd son tour.' },
  rev: { n: 'Volte-face', l: 'VOLTE-FACE', t: 'Le sens du jeu s’inverse. À deux joueurs, tu rejoues.' },
  d2: { n: '+2', l: '', t: 'Le joueur suivant pioche 2 cartes et passe son tour.' },
  wild: { n: 'Prisme', l: '', j: 1, t: 'Se pose sur tout. Tu choisis l’élément suivant.' },
  d4: { n: 'Prisme +4', l: '', j: 1, t: 'Comme un Prisme, et le joueur suivant pioche 4 cartes.' },
  mirror: { n: 'Miroir', l: 'MIROIR', x: 1, t: 'Renvoie n’importe quelle attaque à celui qui l’a lancée, même +50. Sans attaque en cours, tu rejoues.' },
  purge: { n: 'Purge', l: 'PURGE', x: 1, t: 'Tu jettes d’un coup toutes les cartes de cet élément de ta main.' },
  freeze: { n: 'Glaciation', l: 'GLACE', x: 1, t: 'Ta victime est gelée : elle perd ses deux prochains tours.' },
  gift: { n: 'Cadeau empoisonné', l: 'CADEAU', x: 1, t: 'Tu offres deux cartes de ta main, au hasard, à ta victime.' },
  bomb: { n: 'Bombe', l: 'BOMBE', x: 1, t: 'Une mèche s’allume et passe de joueur en joueur. Celui qui la tient quand elle explose pioche 4 cartes.' },
  frog: { n: 'Grenouille', l: 'CROA', x: 1, t: 'Ta victime devient une grenouille : pendant deux tours, elle ne peut poser que des chiffres.' },
  d10: { n: 'Avalanche +10', l: 'AVALANCHE', x: 1, j: 1, t: 'Un joker qui fait piocher 10 cartes. Il se cumule avec les +2 et les +4.' },
  d50: { n: 'Apocalypse +50', l: 'APOCALYPSE', x: 1, j: 1, t: 'Cinquante cartes. Oui, cinquante. Seul un Miroir ou un pouvoir peut te sauver.' },
  swap: { n: 'Échange', l: 'ÉCHANGE', x: 1, j: 1, t: 'Tu échanges ta main contre celle d’un joueur de ton choix.' },
  tornado: { n: 'Tornade', l: 'TORNADE', x: 1, j: 1, t: 'Toutes les mains s’envolent, se mélangent et sont redistribuées.' },
  wheel: { n: 'Roue du destin', l: 'DESTIN', x: 1, j: 1, t: 'Un effet tiré au sort, du cadeau à la catastrophe. L’élément aussi est tiré au sort.' },
  curse: { n: 'Malédiction', l: 'MAUDIT', x: 1, j: 1, t: 'Le joueur suivant pioche jusqu’à trouver l’élément que tu as choisi, puis passe son tour.' },
  rain: { n: 'Averse', l: 'AVERSE', x: 1, j: 1, t: 'Il pleut des cartes : tous les autres en piochent 2.' },
  dark: { n: 'Nuit noire', l: 'NUIT NOIRE', x: 1, j: 1, t: 'Au prochain tour, tous les autres jouent à l’aveugle, cartes retournées. Raté ? Ils piochent.' },
  duel: { n: 'Duel de mages', l: 'DUEL', x: 1, j: 1, t: 'Braise bat Sève, Sève bat Marée, Marée bat Braise. Le perdant pioche 3 cartes.' }
};
const ORDRE = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', 'skip', 'rev', 'd2', 'mirror', 'purge', 'freeze', 'gift', 'bomb', 'frog', 'wild', 'd4', 'd10', 'swap', 'curse', 'rain', 'dark', 'duel', 'tornado', 'wheel', 'd50'];

const chiffre = c => c.v.length === 1;
const joker = c => c.c === 'wild';
const points = c => c.v === 'd50' ? 100 : joker(c) ? 50 : chiffre(c) ? +c.v : 20;
const nom = c => joker(c) ? TYPES[c.v].n : (TYPES[c.v]?.n || c.v) + ' ' + NOM[c.c];
const poids = c => (joker(c) ? 4 : ELEM.indexOf(c.c)) * 100 + ORDRE.indexOf(c.v);

/* Le paquet d'un mode, toujours dans le même ordre : le numéro d'une carte suffit à la reconnaître, aussi en ligne. */
function composer(mode, n) {
  const d = [], a = (c, v, k = 1) => { for (let i = 0; i < k; i++) d.push({ id: d.length, c, v }); };
  const s = mode === 'survie';
  for (const c of ELEM) {
    a(c, '0');
    for (let i = 1; i <= 9; i++) a(c, '' + i, 2);
    a(c, 'skip', 2); a(c, 'rev', 2); a(c, 'd2', s ? 3 : mode === 'carnage' ? 1 : 2);
  }
  a('wild', 'wild', 4); a('wild', 'd4', s ? 6 : 4);
  if (mode === 'carnage') {
    for (const c of ELEM) for (const v of ['mirror', 'purge', 'purge', 'freeze', 'gift', 'bomb', 'frog']) a(c, v);
    a('wild', 'd50'); a('wild', 'd10', 2); a('wild', 'swap', 2); a('wild', 'tornado'); a('wild', 'wheel', 2);
    a('wild', 'curse', 2); a('wild', 'rain', 2); a('wild', 'dark'); a('wild', 'duel', 2);
  }
  if (s) { for (const c of ELEM) { a(c, 'mirror'); a(c, 'purge'); } a('wild', 'd10', 3); a('wild', 'curse', 3); }
  if (n >= 5 && (mode === 'carnage' || s)) for (const c of ELEM) for (let i = 1; i <= 9; i++) a(c, '' + i);
  return d;
}

/* ---------- dessins ---------- */
const G = {
  fire: '<path fill-rule="evenodd" d="M50 4C60 24 80 36 80 62C80 81 66 96 50 96S20 81 20 62C20 47 28 38 35 28C37 41 43 47 47 49C45 34 45 18 50 4ZM50 54C56 63 62 68 62 77C62 85 57 90 50 90S38 85 38 77C38 69 45 63 50 54Z"/>',
  water: '<path fill-rule="evenodd" d="M50 4C62 28 80 44 80 64C80 82 66 96 50 96S20 82 20 64C20 44 38 28 50 4ZM32 62C32 74 39 83 50 85C42 79 38 71 38 62Z"/>',
  leaf: '<path fill-rule="evenodd" d="M16 86C12 44 42 12 88 10C90 56 60 88 16 86ZM24 80C40 62 56 44 78 20L80.5 22.5C60 46 44 64 27 82.5Z"/>',
  bolt: '<path d="M60 3L20 57H46L37 97L82 39H55L67 3Z"/>'
};
/* icônes : dessinées dans un carré de 100, K = couleur principale, D = ombre */
const IC = {
  skip: (K, D) => `<path d="M18 2H82V12H76C76 34 60 42 57 50C60 58 76 66 76 88H82V98H18V88H24C24 66 40 58 43 50C40 42 24 34 24 12H18Z" fill="${K}"/><path d="M34 15H66C64 28 54 34 50 40C46 34 36 28 34 15ZM50 66C58 70 66 78 67 87H33C34 78 42 70 50 66Z" fill="${D}" fill-opacity=".5"/>`,
  rev: K => `<g fill="none" stroke="${K}" stroke-width="12" stroke-linecap="round"><path d="M17 50A33 33 0 0 1 69 23"/><path d="M83 50A33 33 0 0 1 31 77"/></g><path d="M62 2L93 24L58 42Z" fill="${K}"/><path d="M38 98L7 76L42 58Z" fill="${K}"/>`,
  mirror: K => `<path fill-rule="evenodd" d="M50 3a32 32 0 1 1 0 64a32 32 0 1 1 0-64ZM50 12a23 23 0 1 0 0 46a23 23 0 1 0 0-46Z" fill="${K}"/><circle cx="50" cy="35" r="23" fill="${K}" fill-opacity=".34"/><path d="M36 38L52 20L58 24L41 43ZM43 48L62 27L65 32L47 51Z" fill="${K}"/><rect x="43" y="65" width="14" height="32" rx="7" fill="${K}"/>`,
  purge: K => `<path transform="translate(-6 -6) scale(1.12)" d="M45 50a5 5 0 0 1 10 0a10 10 0 0 1-20 0a15 15 0 0 1 30 0a20 20 0 0 1-40 0a25 25 0 0 1 50 0" fill="none" stroke="${K}" stroke-width="8" stroke-linecap="round"/>`,
  freeze: K => `<g fill="none" stroke="${K}" stroke-width="7.5" stroke-linecap="round" stroke-linejoin="round"><path d="M50 6V94M12 28L88 72M12 72L88 28"/><path d="M38 12L50 24L62 12M38 88L50 76L62 88M12 44L28 38L24 21M88 56L72 62L76 79M12 56L28 62L24 79M88 44L72 38L76 21"/></g>`,
  gift: (K, D) => `<path d="M50 30C42 12 22 12 26 24C29 32 42 31 50 30ZM50 30C58 12 78 12 74 24C71 32 58 31 50 30Z" fill="${K}"/><rect x="10" y="30" width="80" height="18" rx="4" fill="${K}"/><rect x="16" y="50" width="68" height="44" rx="5" fill="${K}"/><rect x="43" y="30" width="14" height="64" fill="${D}" fill-opacity=".38"/>`,
  bomb: (K, D) => `<circle cx="44" cy="60" r="34" fill="${K}"/><rect x="54" y="18" width="20" height="16" rx="3" transform="rotate(38 64 26)" fill="${K}"/><path d="M70 22C76 12 84 14 86 8" fill="none" stroke="${K}" stroke-width="6" stroke-linecap="round"/><path d="M88 0L91 8L99 9L92 14L94 22L87 17L80 21L83 13L77 8L85 8Z" fill="#ffd23a"/><path d="M24 56A20 20 0 0 1 40 38" fill="none" stroke="${D}" stroke-opacity=".45" stroke-width="7" stroke-linecap="round"/>`,
  frog: (K, D) => `<path d="M50 24C78 24 95 42 95 62C95 82 74 92 50 92S5 82 5 62C5 42 22 24 50 24Z" fill="${K}"/><circle cx="25" cy="24" r="17" fill="${K}"/><circle cx="75" cy="24" r="17" fill="${K}"/><circle cx="25" cy="24" r="8" fill="${D}"/><circle cx="75" cy="24" r="8" fill="${D}"/><path d="M18 62Q50 88 82 62" fill="none" stroke="${D}" stroke-width="6" stroke-linecap="round"/><circle cx="43" cy="48" r="3" fill="${D}"/><circle cx="57" cy="48" r="3" fill="${D}"/>`,
  swap: K => `<g stroke="${K}" stroke-width="13" stroke-linecap="round"><path d="M14 34H60M86 66H40"/></g><path d="M56 10L94 34L56 58Z" fill="${K}"/><path d="M44 42L6 66L44 90Z" fill="${K}"/>`,
  tornado: K => `<path d="M10 14H90M20 30H84M32 46H78M42 62H70M48 78H62M52 92H56" fill="none" stroke="${K}" stroke-width="8.5" stroke-linecap="round"/>`,
  curse: (K, D) => `<path d="M2 50C22 20 78 20 98 50C78 80 22 80 2 50Z" fill="${K}"/><circle cx="50" cy="50" r="20" fill="${D}"/><path d="M50 32C57 42 57 58 50 68C43 58 43 42 50 32Z" fill="#ffd23a"/><path d="M50 4V16M22 10L28 21M78 10L72 21M50 96V84M22 90L28 79M78 90L72 79" stroke="${K}" stroke-width="6.5" stroke-linecap="round"/>`,
  rain: (K, D) => `<path d="M28 50A19 19 0 0 1 28 14A24 24 0 0 1 72 12A19 19 0 0 1 78 50Z" fill="${K}"/><g fill="${K}" stroke="${D}" stroke-opacity=".4" stroke-width="2"><rect x="18" y="58" width="17" height="25" rx="3" transform="rotate(14 26 70)"/><rect x="43" y="68" width="17" height="25" rx="3" transform="rotate(-8 51 80)"/><rect x="68" y="57" width="17" height="25" rx="3" transform="rotate(12 76 69)"/></g>`,
  dark: K => `<path d="M64 6A46 46 0 1 0 94 68A38 38 0 0 1 64 6Z" fill="${K}"/><path d="M78 20l3 8 8 3-8 3-3 8-3-8-8-3 8-3ZM60 44l2 5 5 2-5 2-2 5-2-5-5-2 5-2Z" fill="#ffd23a"/>`,
  duel: K => `<g stroke="${K}" stroke-width="9" stroke-linecap="round"><path d="M14 90L70 30M86 90L30 30"/></g><path d="M76 8l4 11 11 4-11 4-4 11-4-11-11-4 11-4Z" fill="#ffd23a"/><path d="M24 8l4 11 11 4-11 4-4 11-4-11-11-4 11-4Z" fill="#8fd0ff"/><path d="M50 40l3 7 7 3-7 3-3 7-3-7-7-3 7-3Z" fill="${K}"/>`,
  wheel: () => `<path d="M50 50L50 8A42 42 0 0 1 92 50Z" fill="#ff5136"/><path d="M50 50L92 50A42 42 0 0 1 50 92Z" fill="#2b8cff"/><path d="M50 50L50 92A42 42 0 0 1 8 50Z" fill="#1fb36b"/><path d="M50 50L8 50A42 42 0 0 1 50 8Z" fill="#ffc21a"/><circle cx="50" cy="50" r="42" fill="none" stroke="#fff" stroke-width="4"/><circle cx="50" cy="50" r="15" fill="#1d0f38" stroke="#fff" stroke-width="3"/>${lettres('?', 50, 57.5, 22, '#fff')}<path d="M41 0H59L50 15Z" fill="#fff"/>`,
  skull: (K, D) => `<path d="M50 6C27 6 12 22 12 43C12 56 19 65 28 69V82C28 87 31 90 36 90H64C69 90 72 87 72 82V69C81 65 88 56 88 43C88 22 73 6 50 6Z" fill="${K}"/><circle cx="35" cy="46" r="10" fill="${D}"/><circle cx="65" cy="46" r="10" fill="${D}"/><path d="M50 57L44 67H56Z" fill="${D}"/><path d="M40 76V90M50 76V90M60 76V90" stroke="${D}" stroke-width="3"/>`,
  prism: () => `<circle cx="50" cy="50" r="46" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="2"/><path transform="rotate(45 50 50)" d="M50 50L45 30L50 9L55 30ZM50 50L70 45L91 50L70 55ZM50 50L55 70L50 91L45 70ZM50 50L30 55L9 50L30 45Z" fill="#fff" fill-opacity=".55"/><path d="M50 50C38 40 39 18 50 4C61 18 62 40 50 50Z" fill="#ff5136"/><path d="M50 50C60 38 82 39 96 50C82 61 60 62 50 50Z" fill="#2b8cff"/><path d="M50 50C62 60 61 82 50 96C39 82 38 60 50 50Z" fill="#1fb36b"/><path d="M50 50C40 62 18 61 4 50C18 39 40 38 50 50Z" fill="#ffc21a"/><circle cx="50" cy="50" r="7" fill="#fff"/>`
};
/* texte en contours : x = centre, y = ligne de base, h = corps */
function lettres(t, x, y, h, f = '#fff', st = '', sw = 0, ls = 0) {
  const k = h / 100; let w = 0; const L = [...t].map(ch => { const g = LETTRES[ch] || LETTRES[' '], o = w; w += g[0] + ls; return [o, g[1]]; }); w -= ls;
  const p = L.map(([o, d]) => d ? `<path transform="translate(${o.toFixed(1)} 0)" d="${d}"/>` : '').join('');
  return `<g transform="translate(${(x - w * k / 2).toFixed(2)} ${y}) scale(${k.toFixed(4)})" fill="${f}"${st ? ` stroke="${st}" stroke-width="${(sw / k).toFixed(1)}" stroke-linejoin="round" paint-order="stroke"` : ''}>${p}</g>`;
}
const largeur = (t, h) => [...t].reduce((s, c) => s + (LETTRES[c] || LETTRES[' '])[0], 0) * h / 100;
const pose = (g, x, y, s) => `<g transform="translate(${x} ${y}) scale(${(s / 100).toFixed(3)})">${g}</g>`;
const FOND = {
  fire: ['#ff8a52', '#cf2418'], water: ['#56b6ff', '#1449c8'], leaf: ['#48d692', '#08803f'], bolt: ['#ffdf58', '#ec9200'],
  wild: ['#3b2474', '#0d0620'], carn: ['#7a0f33', '#14030b'], apo: ['#ff6a2a', '#1a0008']
};
const MOTIF = {
  fire: '<path d="M0 145V112C6 104 9 96 8 84C17 92 20 101 20 110C27 100 29 88 25 74C38 84 42 98 40 112C47 104 49 96 48 86C58 95 61 104 59 114C67 103 70 90 65 76C79 87 82 101 79 114C86 107 89 99 88 90C96 98 100 106 100 116V145Z" fill="#fff" fill-opacity=".13"/><path d="M0 145V126C8 120 12 113 12 105C22 113 25 121 25 129C32 120 35 111 33 101C45 110 49 120 47 131C55 123 59 116 58 107C68 115 72 123 70 132C78 124 82 116 82 107C92 114 100 121 100 130V145Z" fill="#7a0a06" fill-opacity=".22"/>',
  water: '<g fill="none" stroke="#fff" stroke-opacity=".2" stroke-width="1.6"><path d="M-6 92Q7 80 20 92T46 92T72 92T98 92T124 92M-16 102Q-3 90 10 102T36 102T62 102T88 102T114 102"/></g><path d="M0 112Q13 100 26 112T52 112T78 112T104 112V145H0Z" fill="#fff" fill-opacity=".13"/><path d="M0 126Q13 114 26 126T52 126T78 126T104 126V145H0Z" fill="#04206e" fill-opacity=".26"/>',
  leaf: '<g fill="#fff" fill-opacity=".14"><path d="M-6 150C-10 118 8 96 38 92C40 124 22 146-6 150Z"/><path d="M106 150C110 116 92 98 66 96C62 126 80 146 106 150Z"/><path d="M34 158C30 132 38 116 52 104C66 116 72 134 66 158Z"/></g><g fill="none" stroke="#04441f" stroke-opacity=".28" stroke-width="1.6" stroke-linecap="round"><path d="M-2 146C10 128 22 110 36 95M102 146C92 128 80 112 68 99M50 150C50 134 51 120 52 107"/></g>',
  bolt: '<path d="M-4 98L18 88L12 104L40 90L32 110L62 94L54 114L84 98L78 116L106 104V150H-4Z" fill="#fff" fill-opacity=".2"/><path d="M-4 118L20 108L14 124L44 110L38 128L68 114L62 130L104 118V150H-4Z" fill="#a34c00" fill-opacity=".2"/>',
  wild: '<g fill="#fff"><circle cx="16" cy="60" r=".9" opacity=".6"/><circle cx="84" cy="44" r="1.1" opacity=".7"/><circle cx="26" cy="108" r="1" opacity=".5"/><circle cx="78" cy="104" r=".8" opacity=".6"/><circle cx="60" cy="18" r="1" opacity=".6"/><circle cx="40" cy="128" r=".8" opacity=".5"/><circle cx="90" cy="82" r=".7" opacity=".5"/><circle cx="12" cy="88" r=".7" opacity=".6"/><circle cx="66" cy="126" r="1.1" opacity=".6"/></g>',
  carn: '<g fill="#ff2a4d" fill-opacity=".15"><path d="M-20 40L60-40H78L-20 58ZM-20 84L104-40H122L-20 102ZM-20 128L148-40H166L-20 146ZM-4 156L156-4V14L14 156ZM40 156L156 40V58L58 156ZM84 156L156 84V102L102 156Z"/></g>'
};
MOTIF.apo = MOTIF.carn;

function svgFace(c) {
  const w = joker(c), k = c.v, S = '#1d0f38'; let mid = '', cor = '', bg = w ? 'wild' : c.c, deux = true;
  const legende = (l, y, f, st, max = 80, h0 = 14) => { deux = false; return lettres(l, 50, y, Math.min(h0, h0 * max / (largeur(l, h0) + l.length * h0 * .04)), f, st, 2, 4); };
  const coinIc = (g, s = 20) => pose(g, 5.5, 8, s), coinTx = (t, h = 26) => { const hh = Math.min(h, h * 25 / largeur(t, h)); return lettres(t, 18, 9.5 + hh * .7, hh, '#fff', S, 2.6); };
  if (w) {
    if (k === 'wild' || k === 'd4') {
      mid = `<circle cx="50" cy="${k === 'd4' ? 62 : 72.5}" r="35" fill="#fff" fill-opacity=".05" stroke="#fff" stroke-opacity=".25"/>` + pose(IC.prism(), k === 'd4' ? 18 : 16, k === 'd4' ? 30 : 38.5, k === 'd4' ? 64 : 68) + (k === 'd4' ? lettres('+4', 50, 128, 34, '#fff', S, 3.6) : '');
      cor = k === 'd4' ? coinTx('+4') : pose(IC.prism(), 5, 7, 24); deux = k !== 'd4';
    } else if (k === 'd50') {
      bg = 'apo'; mid = `<rect x="8.5" y="8.5" width="83" height="128" rx="6" fill="none" stroke="#ffd23a" stroke-opacity=".9" stroke-width="1.8"/>` + `<g opacity=".4">${pose(IC.skull('#000', '#7a0010'), 12, 18, 76)}</g>` + lettres('+50', 50, 95, 46, '#fff', '#5a0012', 4.4) + legende(TYPES.d50.l, 121, '#ffe7a0', '#2a0006', 74); cor = coinTx('+50');
    } else if (k === 'd10') { bg = 'carn'; mid = `<g opacity=".6">${pose(IC.prism(), 23, 18, 54)}</g>` + lettres('+10', 50, 95, 45, '#fff', S, 4) + legende(TYPES.d10.l, 121, '#fff', '#2a0006', 78); cor = coinTx('+10'); }
    else {
      bg = 'carn';
      mid = `<circle cx="50" cy="63" r="33" fill="#000" fill-opacity=".28" stroke="#fff" stroke-opacity=".55" stroke-width="1.5"/>` + pose(IC[k]('#fff', '#3a0618'), 27, 40, 46) + legende(TYPES[k].l, 124, '#fff', '#2a0006', 80, 15); cor = coinIc(IC[k]('#fff', '#3a0618'), 22);
    }
  } else {
    const el = `<g fill="#fff">${G[c.c]}</g>`;
    mid = `<circle cx="50" cy="72.5" r="35" fill="none" stroke="#fff" stroke-opacity=".32" stroke-width="1"/><circle cx="50" cy="72.5" r="31.5" fill="#000" fill-opacity=".15" stroke="#fff" stroke-opacity=".75" stroke-width="1.6"/><g fill="#fff"><path d="M50 34.5l2.6 3-2.6 3-2.6-3ZM50 104.5l2.6 3-2.6 3-2.6-3ZM12 72.5l3-2.6 3 2.6-3 2.6ZM82 72.5l3-2.6 3 2.6-3 2.6Z" fill-opacity=".85"/></g><g opacity=".3">${pose(el, 21.5, 44, 57)}</g>`;
    if (chiffre(c)) mid += lettres(k, 50, 92.5, 57, '#fff', S, 4) + (k === '6' || k === '9' ? `<rect x="39" y="96.5" width="22" height="3.6" rx="1.8" fill="#fff" stroke="${S}" stroke-width="1.2"/>` : '');
    else if (k === 'd2') mid += lettres('+2', 50, 89.5, 48, '#fff', S, 4);
    else {
      mid += `<g opacity=".4">${pose(IC[k](S, S), 30.5, 53.5, 42)}</g>` + pose(IC[k]('#fff', S), 29, 51.5, 42) + legende(TYPES[k].l, 127, '#fff', S);
    }
    cor = (chiffre(c) ? coinTx(k, 29) : k === 'd2' ? coinTx('+2') : coinIc(IC[k]('#fff', S), 22)) + pose(el, 10.5, 32.5, 15);
  }
  const [a, b] = FOND[bg];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 145" width="200" height="290"><defs><linearGradient id="g" x1="0" y1="0" x2="${bg === 'apo' ? 0 : 1}" y2="1"><stop offset="0" stop-color="${a}"/>${bg === 'apo' ? '<stop offset=".5" stop-color="#a0001f"/>' : ''}<stop offset="1" stop-color="${b}"/></linearGradient><clipPath id="c"><rect width="100" height="145" rx="10"/></clipPath></defs><g clip-path="url(#c)"><rect width="100" height="145" fill="url(#g)"/>${MOTIF[bg]}<path d="M0 0H70L0 58Z" fill="#fff" fill-opacity=".1"/></g><rect x=".9" y=".9" width="98.2" height="143.2" rx="9.2" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="1.8"/><rect x="4.6" y="4.6" width="90.8" height="135.8" rx="6.8" fill="none" stroke="#fff" stroke-opacity=".38" stroke-width="1"/>${mid}${cor}${deux ? `<g transform="rotate(180 50 72.5)">${cor}</g>` : ''}</svg>`;
}

/* ---------- dos ---------- */
const cadre = (c, o = .5) => `<rect x="5" y="5" width="90" height="135" rx="6.5" fill="none" stroke="${c}" stroke-opacity="${o}" stroke-width="1.3"/><rect x="9.5" y="9.5" width="81" height="126" rx="4.5" fill="none" stroke="${c}" stroke-opacity="${o * .45}" stroke-width="1"/>`;
const treillis = (c, o, p = 10) => { let s = ''; for (let i = -145; i < 245; i += p) s += `M${i} 0L${i + 145} 145M${i} 145L${i + 145} 0`; return `<path d="${s}" stroke="${c}" stroke-opacity="${o}" stroke-width=".8"/>`; };
const etoile = (x, y, r, c, o = .8) => `<path d="M${x} ${y - r}l${r * .28} ${r * .72} ${r * .72} ${r * .28}-${r * .72} ${r * .28}-${r * .28} ${r * .72}-${r * .28}-${r * .72}-${r * .72}-${r * .28} ${r * .72}-${r * .28}Z" fill="${c}" fill-opacity="${o}"/>`;
const medaillon = (ic, f, tr, r = 28) => `<circle cx="50" cy="72.5" r="${r + 5}" fill="none" stroke="${tr}" stroke-opacity=".35" stroke-width="1"/><circle cx="50" cy="72.5" r="${r}" fill="${f}" stroke="${tr}" stroke-opacity=".7" stroke-width="1.5"/>${pose(ic, 50 - r * .78, 72.5 - r * .78, r * 1.56)}`;
const teinte = (el, c) => `<g fill="${c}">${G[el]}</g>`;
const DOS = {
  prisme: { n: 'Prisme', g: ['#6a2a9c', '#1e0b44'], d: () => treillis('#fff', .09) + cadre('#fff') + medaillon(IC.prism(), '#12082a', '#fff') + etoile(50, 24, 7, '#fff') + etoile(50, 121, 7, '#fff') },
  braise: { n: 'Forge', g: ['#e2492c', '#4b0a08'], d: () => MOTIF.fire + `<g transform="rotate(180 50 72.5)">${MOTIF.fire}</g>` + cadre('#ffd9a0') + medaillon(teinte('fire', '#ffb347'), '#3a0705', '#ffd9a0') },
  maree: { n: 'Lagon', g: ['#2f9be8', '#081f63'], d: () => MOTIF.water + `<g transform="rotate(180 50 72.5)">${MOTIF.water}</g>` + cadre('#c9efff') + medaillon(teinte('water', '#8fe3ff'), '#061a4d', '#c9efff') },
  seve: { n: 'Clairière', g: ['#25a365', '#04331d'], d: () => MOTIF.leaf + `<g transform="rotate(180 50 72.5)">${MOTIF.leaf}</g>` + cadre('#d8ffcf') + medaillon(teinte('leaf', '#a8f08a'), '#042815', '#d8ffcf') },
  foudre: { n: 'Orage', g: ['#4a4f8f', '#11122e'], d: () => `<path d="M30-4L16 30H28L12 66M78-4L70 24H82L66 58M24 149L36 112H24L38 82M74 149L80 118H68L86 84" fill="none" stroke="#ffd23a" stroke-opacity=".55" stroke-width="1.8" stroke-linejoin="round"/>` + cadre('#ffe58a') + medaillon(teinte('bolt', '#ffd23a'), '#0d0e26', '#ffe58a') },
  hulotte: { n: 'Plumage', g: ['#8a5a3a', '#3b2113'], d: () => { let s = ''; for (let y = 0; y < 13; y++) for (let x = 0; x < 9; x++) s += `<path d="M${x * 13 - (y % 2 ? 6.5 : 0) - 4} ${y * 12}q6.5 13 13 0" fill="none" stroke="#f3dcbc" stroke-opacity=".26" stroke-width="1.2"/>`; return s + cadre('#f3dcbc') + `<circle cx="34" cy="72.5" r="19" fill="#f3dcbc"/><circle cx="66" cy="72.5" r="19" fill="#f3dcbc"/><circle cx="34" cy="72.5" r="13" fill="#ffae1a"/><circle cx="66" cy="72.5" r="13" fill="#ffae1a"/><circle cx="34" cy="72.5" r="7" fill="#1b0f24"/><circle cx="66" cy="72.5" r="7" fill="#1b0f24"/><circle cx="31" cy="69" r="2.4" fill="#fff"/><circle cx="63" cy="69" r="2.4" fill="#fff"/><path d="M44 88H56L50 101Z" fill="#ff9a2a"/>`; } },
  chat: { n: 'Minuit', g: ['#2b1d44', '#0a0614'], d: () => { const pt = (x, y, r) => `<g transform="translate(${x} ${y}) rotate(${r})" fill="#d8b8ff" fill-opacity=".2"><ellipse cx="0" cy="3" rx="5.5" ry="4.5"/><circle cx="-5.5" cy="-3.5" r="2.2"/><circle cx="0" cy="-5.5" r="2.2"/><circle cx="5.5" cy="-3.5" r="2.2"/></g>`; return pt(24, 28, -14) + pt(74, 24, 16) + pt(50, 40, 4) + pt(22, 116, 170) + pt(76, 120, 194) + pt(50, 106, 180) + cadre('#d8b8ff') + `<path d="M14 72C22 56 42 58 46 74C36 86 20 86 14 72ZM86 72C78 56 58 58 54 74C64 86 80 86 86 72Z" fill="#c6f04a"/><path d="M31 60.5C35 68 35 78 31 84C27 78 27 68 31 60.5ZM69 60.5C73 68 73 78 69 84C65 78 65 68 69 60.5Z" fill="#0a0614"/>`; } },
  carnage: { n: 'Carnage', g: ['#a01440', '#1c0510'], d: () => MOTIF.carn + cadre('#ffd23a', .8) + medaillon(IC.skull('#ffd23a', '#2a0410'), '#2a0410', '#ffd23a') + etoile(50, 24, 7, '#ffd23a') + etoile(50, 121, 7, '#ffd23a') },
  grimoire: { n: 'Grimoire', g: ['#7a4a26', '#3a1f0e'], d: () => `<rect x="0" y="0" width="14" height="145" fill="#000" fill-opacity=".2"/>` + `<rect x="17" y="10" width="73" height="125" rx="3" fill="none" stroke="#e8c37a" stroke-width="1.6"/><rect x="21" y="14" width="65" height="117" rx="2" fill="none" stroke="#e8c37a" stroke-opacity=".5"/>` + [[100, 0, 90], [100, 145, 180]].map(([x, y, r]) => `<path transform="translate(${x} ${y}) rotate(${r})" d="M0 0H24L0 24Z" fill="#e8c37a"/>`).join('') + `<circle cx="53" cy="72.5" r="25" fill="#2a1408" stroke="#e8c37a" stroke-width="2"/>` + pose(IC.prism(), 34, 53.5, 38) + `<rect x="78" y="64" width="22" height="17" rx="3" fill="#e8c37a"/><circle cx="86" cy="72.5" r="3" fill="#3a1f0e"/>` },
  flocon: { n: 'Flocon', g: ['#2f77c4', '#0a1a48'], d: () => { let s = ''; const P = [[16, 18, 1.6], [34, 32, 1], [82, 20, 1.4], [70, 38, 1], [18, 48, 1.1], [86, 60, 1.3], [14, 92, 1.4], [84, 98, 1], [28, 112, 1.5], [70, 124, 1.6], [50, 128, 1], [50, 16, 1.2], [88, 126, 1.1], [12, 130, 1]]; for (const [x, y, r] of P) s += `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" fill-opacity=".75"/>`; return s + cadre('#fff') + medaillon(IC.freeze('#fff'), '#0d2560', '#fff', 30) + `<path d="M0 134Q14 126 28 133T56 132T82 133T100 129V145H0Z" fill="#fff" fill-opacity=".85"/>`; } },
  eclipse: { n: 'Éclipse', g: ['#1a1226', '#050308'], d: () => { let s = ''; for (let i = 0; i < 28; i++) { const a = i / 28 * Math.PI * 2, r = i % 2 ? 66 : 48; s += `M${(50 + Math.cos(a - .07) * 28).toFixed(1)} ${(72.5 + Math.sin(a - .07) * 28).toFixed(1)}L${(50 + Math.cos(a) * r).toFixed(1)} ${(72.5 + Math.sin(a) * r).toFixed(1)}L${(50 + Math.cos(a + .07) * 28).toFixed(1)} ${(72.5 + Math.sin(a + .07) * 28).toFixed(1)}Z`; } return `<path d="${s}" fill="#ffc64a" fill-opacity=".6"/>` + `<circle cx="50" cy="72.5" r="29" fill="#ffe7a0"/><circle cx="50" cy="72.5" r="26.5" fill="#07040d"/>` + cadre('#ffc64a') + `<path d="M38 68q6 5 10 1M62 68q-6 5-10 1" fill="none" stroke="#ffe7a0" stroke-width="2.2" stroke-linecap="round"/>`; } },
  or: { n: 'Trésor', g: ['#ffe08a', '#a86a12'], d: () => treillis('#fff', .28, 14) + cadre('#5a2f04', .8) + medaillon(etoile(50, 50, 46, '#ffd23a', 1) + etoile(50, 50, 22, '#fff', .9), '#5a2f04', '#5a2f04') + etoile(50, 24, 8, '#5a2f04') + etoile(50, 121, 8, '#5a2f04') }
};
const svgDos = id => { const q = DOS[id] || DOS.prisme; return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 145" width="200" height="290"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${q.g[0]}"/><stop offset="1" stop-color="${q.g[1]}"/></linearGradient><clipPath id="c"><rect width="100" height="145" rx="10"/></clipPath></defs><g clip-path="url(#c)"><rect width="100" height="145" fill="url(#g)"/>${q.d()}</g><rect x=".9" y=".9" width="98.2" height="143.2" rx="9.2" fill="none" stroke="#fff" stroke-opacity=".32" stroke-width="1.8"/></svg>`; };

const uri = s => 'data:image/svg+xml,' + encodeURIComponent(s.replace(/(\.\d*?[1-9])0+(?=[^\d])/g, '$1'));
const memo = new Map();
const face = c => { const k = c.c + c.v; if (!memo.has(k)) memo.set(k, uri(svgFace(c))); return memo.get(k); };
const dos = id => { const k = 'dos-' + id; if (!memo.has(k)) memo.set(k, uri(svgDos(id))); return memo.get(k); };
const icone = (k, K = '#fff', D = '#1d0f38') => `<svg viewBox="0 0 100 100" aria-hidden="true">${G[k] ? `<g fill="${K}">${G[k]}</g>` : IC[k](K, D)}</svg>`;

return { ELEM, NOM, COUL, ENCRE, TYPES, ORDRE, DOS, chiffre, joker, points, nom, poids, composer, face, dos, icone, G, IC };
})();
