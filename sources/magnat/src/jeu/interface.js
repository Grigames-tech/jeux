/* Magnat — interface : écrans, plateau, animations, parties locales et en ligne */
(function (M) {
  'use strict';
  const E = M.E, T = M.TILES, G = M.GROUPS, fmt = E.fmt;
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const gras = n => '<b>' + esc(n) + '</b>', Au = (n, f) => M.au(n, f).replace(/^./, c => c.toUpperCase()); // « À Alex », « Au Cascadeur »
  const clone = o => JSON.parse(JSON.stringify(o));
  const sleep = ms => new Promise(r => setTimeout(r, ms / (App.speed || 1)));
  const V3 = M.V3 || { on: false };
  const sfx = n => M.sfx(n);
  const reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const okColor = c => /^#[0-9a-f]{6}$/i.test(c) ? c : '#777777';
  function mkStore(area) {
    return {
      get(k, d) { try { const v = area().getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
      set(k, v) { try { area().setItem(k, JSON.stringify(v)); } catch (e) { /* stockage plein ou bloqué */ } },
      del(k) { try { area().removeItem(k); } catch (e) { /* idem */ } }
    };
  }
  const LS = mkStore(() => localStorage), SS = mkStore(() => sessionStorage);
  function rid(n) { const a = new Uint8Array(n); crypto.getRandomValues(a); let s = ''; a.forEach(b => { s += 'abcdefghjkmnpqrstuvwxyz23456789'[b % 31]; }); return s; }
  // Portrait de la figurine 3D quand on l'a, sinon le pion dessiné.
  function pawnPic(color, uid) { const t = V3.thumbs && V3.thumbs[okColor(color)]; return t ? `<img class="tok" src="${t}" alt="" draggable="false">` : pawnSVG(color, uid); }
  function shade(hex, amt) {
    const n = parseInt(hex.slice(1), 16), f = amt < 0 ? 0 : 255, p = Math.abs(amt);
    const ch = v => Math.round((f - v) * p + v);
    return '#' + ((1 << 24) | (ch(n >> 16) << 16) | (ch((n >> 8) & 255) << 8) | ch(n & 255)).toString(16).slice(1);
  }

  const App = M.App = {
    mode: null, st: null, view: null, mine: new Set(), myPid: null,
    queue: [], busy: false, pending: false, gen: 0,
    link: null, code: null, bi: 0, base: '', cid: null, sec: null,
    lastSeq: -1, term: -1, hid: null, seen: {}, left: {}, done: {}, onlineSet: new Set(), hostSeen: 0, botWait: 0, beat: 0,
    tileEls: [], pawnEls: {}, diceEls: [], built: false, pawnSize: 30,
    modalKind: null, modalArg: null, overShown: false, color: null, timers: [],
    rot: 0 // quarts de tour du plateau (préférence d'affichage, gardée d'une partie à l'autre)
  };

  /* ================= icônes et illustrations ================= */
  const sv = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const ICON = {
    train: sv('<rect x="5" y="2.5" width="14" height="14.5" rx="3.5"/><path d="M5 10h14M8.5 6h7"/><circle cx="8.6" cy="13.4" r="1.1" fill="currentColor"/><circle cx="15.4" cy="13.4" r="1.1" fill="currentColor"/><path d="M8 17l-2.5 4.5M16 17l2.5 4.5M7 20h10"/>'),
    tram: sv('<path d="M8.5 2.5h7M12 2.5v3"/><rect x="5" y="5.5" width="14" height="12" rx="3"/><path d="M5 11h14"/><circle cx="8.6" cy="14.3" r="1" fill="currentColor"/><circle cx="15.4" cy="14.3" r="1" fill="currentColor"/><path d="M8 17.5l-2 4M16 17.5l2 4"/>'),
    road: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="1.5" y="5" width="21" height="14" rx="2.6" fill="#1f7a3e"/><rect x="2.8" y="6.3" width="18.4" height="11.4" rx="1.8" fill="none" stroke="#fff" stroke-width="1"/><text x="12" y="15.3" text-anchor="middle" font-family="Oswald,Arial Narrow,sans-serif" font-weight="600" font-size="8.2" fill="#fff">E411</text></svg>',
    glass: sv('<path d="M7 3h10l-1 7a4 4 0 0 1-8 0z"/><path d="M7.5 6.5h9"/><path d="M12 14v6M8.5 21h7"/><path d="M16.6 3.4c1.6-.9 3-.4 3.5.8-1.4.6-2.6.2-3.5-.8z" fill="currentColor"/>'),
    jar: sv('<g class="lid"><rect x="6" y="3" width="12" height="3.5" rx="1"/></g><path d="M6.8 6.5h10.4v12.3a2.2 2.2 0 0 1-2.2 2.2H9a2.2 2.2 0 0 1-2.2-2.2z"/><path d="M6.8 11h10.4v5H6.8z" fill="currentColor" fill-opacity=".2"/>'),
    toll: sv('<path d="M4 21V8.5"/><rect x="2.5" y="5" width="3" height="4" rx=".6"/><g class="arm"><path d="M5.5 9.5h15" stroke-width="2.6"/><path d="M8 9.5l1.4-1.6M11.5 9.5l1.4-1.6M15 9.5l1.4-1.6M18.5 9.5l1.4-1.6" stroke-width="1.2"/></g><path d="M2 21h5"/>'),
    tax: sv('<path d="M6 2.5h9l3.5 3.5v15.5H6z"/><path d="M15 2.5V6h3.5"/><path d="M14.5 11.6a3 3 0 1 0 0 4M9 13h4.5M9 14.8h4"/>'),
    flag: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 21.5V2.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><g class="cloth"><rect x="5.6" y="3" width="14.4" height="10" fill="#fff" stroke="currentColor" stroke-width="1"/><path fill="currentColor" d="M5.6 3h3.6v3.33H5.6zM12.8 3h3.6v3.33h-3.6zM9.2 6.33h3.6v3.34H9.2zM16.4 6.33H20v3.34h-3.6zM5.6 9.67h3.6V13H5.6zM12.8 9.67h3.6V13h-3.6z"/></g></svg>',
    tower: sv('<path d="M9 21V9.5h6V21"/><path d="M8.2 9.5 12 3l3.8 6.5"/><path d="M12 3V1.5"/><path d="M5 21v-6h4M19 21v-6h-4M3.5 21h17"/><path d="M11 13.5h2v2.5h-2z"/>'),
    tire: sv('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4.2"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1"/>'),
    radar: sv('<rect x="3" y="6.5" width="11" height="7" rx="1.5"/><circle cx="7.2" cy="10" r="1.8"/><path d="M8.5 13.5v8M5.5 21.5h6"/><g class="beam"><path d="M17 7.5l3-1.5M17 10h3.5M17 12.5l3 1.5" stroke-width="1.8"/></g>'),
    arrow: '<svg viewBox="0 0 60 18" aria-hidden="true"><path d="M57 9H9" stroke="currentColor" stroke-width="3.6" stroke-linecap="round"/><path d="M14.5 2.5 4 9l10.5 6.5" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    key: sv('<circle cx="8" cy="12" r="4"/><path d="M12 12h9M18 12v3M21 12v2.5"/>'),
    bot: sv('<rect x="5" y="8" width="14" height="11" rx="3"/><path d="M12 8V4.5M9.5 4.5h5"/><circle cx="9.5" cy="13" r="1.2" fill="currentColor"/><circle cx="14.5" cy="13" r="1.2" fill="currentColor"/><path d="M9.5 16.5h5M3 12v3M21 12v3"/>'),
    sound: sv('<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/>'),
    mute: sv('<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M16 9.5l5 5M21 9.5l-5 5"/>'),
    soundLow: sv('<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6"/>'),
    music: sv('<path d="M9 17.5V5.8l10-2.3v12"/><circle cx="6.5" cy="17.5" r="2.5"/><circle cx="16.5" cy="15.5" r="2.5"/>'),
    musicOff: sv('<path d="M9 17.5V5.8l10-2.3v12"/><circle cx="6.5" cy="17.5" r="2.5"/><circle cx="16.5" cy="15.5" r="2.5"/><path d="M3.5 3.5l17 17"/>'),
    menu: sv('<path d="M4 7h16M4 12h16M4 17h16"/>'),
    log: sv('<path d="M4 5h16v11H10l-4.5 4v-4H4z"/><path d="M8 9h8M8 12.2h5.5"/>'),
    full: sv('<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/>'),
    unfull: sv('<path d="M9 4v5H4M20 9h-5V4M15 20v-5h5M4 15h5v5"/>')
  };

  // Illustration animée (ciel étoilé, nuages, oiseaux, fenêtres qui s'allument, voiture de course sur la route).
  const ROAD = 'M232 216C300 200 360 210 420 198S520 196 560 190';
  const STARS = [[38, 18, 1.4], [96, 42, 1.1], [150, 14, 1.5], [212, 32, 1.1], [270, 10, 1.3], [404, 24, 1.5], [460, 46, 1.1], [522, 14, 1.3], [588, 36, 1.2], [622, 10, 1.4]]
    .map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('');
  const CLOUD = (k, x, y, s) => `<g class="a-cloud ${k}"><g transform="translate(${x} ${y}) scale(${s})"><ellipse rx="30" ry="6.5"/><ellipse cx="-9" cy="-5" rx="13" ry="7"/><ellipse cx="9" cy="-6.5" rx="15" ry="8.5"/></g></g>`;
  // Voiture dessinée autour de l'origine (roues posées sur la route), pour pouvoir suivre le tracé.
  const CAR = '<path class="a-beam" d="M25 -6.4l30-6v11.5z"/>' +
    '<path d="M-26 -5.9c3-5 9-7 16-7.5l14-.5c6 0 10 2 13 4.5l8 2c2.5.6 2.5 3 0 3.5H-25c-2 0-2.5-1-1-2z"/>' +
    '<circle class="a-wheel" cx="-15" cy="-3.4" r="3.4"/><circle class="a-wheel" cx="15" cy="-3.4" r="3.4"/><circle class="a-tail" cx="-25.2" cy="-4.6" r="1.1"/>';
  const carHTML = () => reduced ? `<g class="a-car" transform="translate(356 209.4)">${CAR}</g>`
    : `<g class="a-car" opacity="0">${CAR}<animateMotion path="${ROAD}" dur="11s" repeatCount="indefinite" rotate="auto" calcMode="linear" keyPoints="0;1;1" keyTimes="0;.4;1"/>` +
      '<animate attributeName="opacity" values="0;1;1;0;0" keyTimes="0;.03;.37;.4;1" dur="11s" repeatCount="indefinite"/></g>';
  // Chaque copie de l'illustration a ses propres dégradés : un dégradé logé dans un écran masqué ne s'affiche pas ailleurs.
  const art = id => (M.WIDE && M.WIDE[M.THEME.id] ? M.WIDE[M.THEME.id](id) : artLma(id));
  const artLma = id => '<svg class="art" viewBox="0 0 640 220" preserveAspectRatio="xMidYMax slice" aria-hidden="true">' +
    `<defs><linearGradient id="sky-${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#22325a"/><stop offset=".52" stop-color="#b9452f"/><stop offset="1" stop-color="#f4ac42"/></linearGradient>` +
    `<radialGradient id="glow-${id}"><stop offset="0" stop-color="#ffd98a" stop-opacity=".6"/><stop offset="1" stop-color="#ffd98a" stop-opacity="0"/></radialGradient></defs>` +
    `<rect class="a-sky" width="640" height="220" fill="url(#sky-${id})"/>` +
    `<g class="a-stars">${STARS}</g>` +
    `<circle class="a-glow" cx="322" cy="170" r="96" fill="url(#glow-${id})"/>` +
    '<circle class="a-sun" cx="322" cy="170" r="46"/>' +
    CLOUD('k1', 0, 58, 1) + CLOUD('k2', 0, 96, 0.75) +
    '<g class="a-birds"><g transform="translate(0 66)"><path d="M0 0q5-5 10 0q5-5 10 0"/><path d="M26 -9q4-4 8 0q4-4 8 0"/><path d="M16 11q3.5-3.5 7 0q3.5-3.5 7 0"/></g></g>' +
    '<path class="a-far" d="M0 180C90 162 170 174 260 168S420 152 500 162 600 152 640 158V220H0Z"/>' +
    '<g class="a-sil">' +
    '<path d="M0 186H330V220H0Z"/>' +
    '<path d="M4 186V166h20v-7h11v7h34v-7h11v7h34v-7h11v7h34v-7h11v7h20v20Z"/>' +
    '<path d="M14 166v-17l9-9 9 9v17zM34 166v-21l8-8 8 8v21zM236 166v-15l8-8 8 8v15zM255 166v-19l8-8 8 8v19zM274 166v-13l7-7 7 7v13z"/>' +
    '<path d="M60 166v-42l44-22 44 22v42z"/>' +
    '<path d="M82 124V72h24v52z"/><path d="M80 72l14-16 14 16z"/><path d="M93 56v-9h2v9z"/>' +
    '<path d="M148 166v-56l23-20 23 20v56z"/>' +
    '<path d="M194 166v-34h8v34zM194 124c10 0 17 7 19 18h-6c-2-7-6-11-13-12zM207 166v-26h7v26zM205 112l5-11 5 11z"/>' +
    '<path d="M142 110l4-12 4 12zM186 110l4-12 4 12z"/>' +
    '</g>' +
    '<g class="a-win"><circle cx="104" cy="140" r="7"/><rect x="90" y="90" width="8" height="14"/><rect x="166" y="122" width="10" height="18"/><rect x="154" y="128" width="6" height="12"/><rect x="182" y="128" width="6" height="12"/></g>' +
    '<g class="a-sil">' +
    '<path d="M330 220V196c40-6 70-30 110-44s70-26 100-24 70 24 100 40V220Z"/>' +
    '<path d="M402 172v-12l7-7 7 7v12zM420 166v-14l7-7 7 7v14zM440 158v-14l7-7 7 7v14zM600 168v-14l6-6 6 6v14zM618 174v-12l6-6 6 6v12z"/>' +
    '<path d="M478 140v-22l26-14 26 14v22z"/>' +
    '<path d="M530 140V66h20v74z"/><path d="M527 66l13-24 13 24z"/><path d="M539 42v-8h2v8z"/><path d="M524 72h32v4h-32z"/>' +
    '<path d="M566 158v-24h16v24zM564 134h20v-5h-4v3h-3v-3h-3v3h-3v-3h-3v3h-4z"/>' +
    '</g>' +
    '<g class="a-win w2"><rect x="536" y="84" width="8" height="12"/><rect x="536" y="104" width="8" height="12"/><rect x="498" y="124" width="12" height="10"/></g>' +
    `<path class="a-road" d="${ROAD}"/><path class="a-dash" d="${ROAD}"/>` +
    carHTML() +
    '</svg>';

  const RULES = () => `<h2>Règles du jeu</h2>
    <ul class="rules">
      <li><b>Ordre de jeu</b> : tiré au sort. Commencer est un avantage, donc chaque place suivante reçoit un bonus au départ (${fmt(E.orderBonus(1500))} par place quand on part avec ${fmt(1500)}).</li>
      <li>Chacun son tour : lance les dés et avance ton pion. À chaque passage sur <b>${M.W.start}</b>, tu touches ${fmt(M.SALARY)}.</li>
      <li><b>Terrain libre</b> : tu peux l'acheter. Sinon, il reste à la banque.</li>
      <li><b>Terrain d'un adversaire</b> : tu lui paies un loyer, doublé s'il possède tout le groupe de couleur.</li>
      <li><b>Maisons et hôtels</b> : quand tu t'arrêtes sur un de tes terrains, tu peux y construire une maison, même sans le groupe complet. Avec tout le groupe de couleur, tu construis quand tu veux pendant ton tour, de façon équilibrée. Un hôtel remplace 4 maisons.</li>
      <li><b>${M.W.railT}</b> : loyer selon le nombre possédé (${M.RAIL_RENT.map(fmt).join(' / ')}). <b>${M.W.utils}</b> : ${M.UTIL_MULT[0]} × les dés, ${M.UTIL_MULT[1]} × si tu as les deux.</li>
      <li><b>Racheter un terrain</b> : quand tu t'arrêtes sur le terrain d'un autre joueur, tu peux lui proposer de te le vendre (dans le panneau, après le loyer). Le prix est fixe : une fois et demie son prix d'achat. Il accepte ou refuse ; s'il refuse, tu retenteras à ton prochain passage. Un terrain avec des maisons ne se rachète pas. Les bots aussi font des offres, quand un terrain les arrange (pour compléter un groupe, par exemple) ; sans réponse au bout de 45 secondes, ils la retirent.</li>
      <li><b>Échanges</b> (option à cocher dans la salle d'attente) : pendant ton tour, propose à un autre joueur des terrains contre des terrains, avec ou sans argent. Un terrain construit ne s'échange pas ; une hypothèque suit le terrain. Trois offres par tour au plus. Le bouton « Une idée ? » te souffle un échange qui arrange tout le monde.</li>
      <li><b>Double</b> : tu rejoues. Trois doubles d'affilée : ${M.W.jail} !</li>
      <li><b>${M.W.jailName}</b> : paie ${fmt(M.JAIL_FINE)}, utilise une carte « ${M.W.out} » ou tente un double (3 essais).</li>
      <li><b>Besoin d'argent</b> : revends des maisons (moitié prix) ou hypothèque des terrains (moitié de leur prix, +10 % pour lever l'hypothèque). Un terrain hypothéqué ne rapporte rien.</li>
      <li><b>Faillite</b> : si tu ne peux pas payer, tes biens vont à ton créancier. Le dernier joueur en lice gagne.</li>
    </ul>
    <h3>Astuces</h3>
    <ul class="rules small">
      <li><b>Plateau 3D</b> : glisse pour tourner autour, molette ou deux doigts pour zoomer là où tu pointes, clic droit pour déplacer la vue, double-clic pour recentrer. La caméra suit l'action toute seule ; ça se coupe dans le menu, comme la 3D.</li>
      <li>La touche <b>Espace</b> appuie sur le bouton du moment (lancer, acheter, terminer). Le bouton ×1 accélère les animations.</li>
      <li>Une carte tirée reste affichée : touche « J'ai lu » ou la carte quand tu as fini de la lire.</li>
      <li>Touche une case pour voir sa carte de propriété (prix, loyers, propriétaire), ou la plaque d'un joueur, en haut, pour voir sa fiche.</li>
      <li>Garde le bouton des dés appuyé pour les secouer. Sur un téléphone, le menu permet même de les lancer en secouant l'appareil.</li>
      <li>L'heure affichée avance avec la partie : la lumière du décor change au fil des tours.</li>
      <li>Menu : fin de tour automatique, vibrations, astuces, vitesse. En ligne, « Réveiller » fait sonner chez quelqu'un qui traîne, et un bot prend la place d'un absent.</li>
      <li>Le bouton son, en haut, règle les effets sonores et la musique de fond, chacun avec son curseur.</li>
      <li><b>Tom Frank</b> commente les grands moments de la partie. Personne ne lui a rien demandé. Ça se coupe dans le menu.</li>
      <li>Le journal de la partie et la discussion sont cachés : le bouton bulle, en haut, les affiche ou les cache. Une pastille rouge signale un nouveau message.</li>
      <li>Le bouton plein écran (ou le menu) cache les barres du navigateur. Le décor de Noël se coupe dans le menu.</li>
      <li>${M.W.cards} racontent toutes une aventure de Tom Frank.</li>
      <li><b>Plateaux</b> : l'hôte choisit le décor dans la salle d'attente. Les noms, les cartes et l'ambiance changent ; les prix et les règles restent les mêmes.</li>
    </ul>`;

  /* ================= petits composants ================= */
  function pawnSVG(color, uid) {
    color = okColor(color);
    const id = 'pg' + uid.replace(/[^a-z0-9]/gi, '');
    return `<svg viewBox="0 0 40 58" aria-hidden="true"><defs><radialGradient id="${id}" cx="36%" cy="26%" r="82%"><stop offset="0" stop-color="${shade(color, 0.5)}"/><stop offset=".42" stop-color="${color}"/><stop offset="1" stop-color="${shade(color, -0.5)}"/></radialGradient></defs><ellipse cx="20" cy="54" rx="15" ry="3.6" fill="rgba(0,0,0,.32)"/><path d="M6.5 49.5c0-3.3 3.6-5.6 8.6-6.6L18 28h4l2.9 14.9c5 1 8.6 3.3 8.6 6.6 0 2.6-6 4.4-13.5 4.4S6.5 52.1 6.5 49.5z" fill="url(#${id})"/><ellipse cx="20" cy="27.6" rx="7.6" ry="2.8" fill="url(#${id})"/><circle cx="20" cy="16.5" r="8.8" fill="url(#${id})"/><ellipse cx="16.6" cy="12.4" rx="3.3" ry="2.3" fill="#fff" opacity=".55"/></svg>`;
  }
  let miniSeq = 0;
  const pawnMini = p => `<span class="pm">${pawnPic(p.color, 'm' + (miniSeq++))}</span>`;
  const flag = c => (c && M.THEME.emb ? `<i class="emb" title="${M.THEME.worlds[c]}">${M.THEME.emb[c]}</i>` : c ? `<i class="flag ${c === 'lm' ? 'fr' : 'be'}" title="${c === 'lm' ? 'Le Mans' : 'Arlon'}"></i>` : '');
  const tileColor = t => (t.type === 'prop' ? G[t.g].color : t.type === 'rail' ? '#4b5260' : '#9a8558');
  const ownedBy = (v, pid) => E.OWNABLE.filter(i => v.own[i] && v.own[i].o === pid);

  function billsOf(n) {
    const keep = { 500: 400, 100: 100, 50: 40, 20: 20, 10: 10, 5: 5, 1: 0 }, out = {};
    let rem = Math.max(0, Math.floor(n));
    M.BILLS.forEach(d => { const c = d === 1 ? rem : Math.max(0, Math.floor((rem - keep[d]) / d)); out[d] = c; rem -= c * d; });
    return out;
  }
  const billFor = amt => M.BILLS.find(d => amt >= d * 1.5) || 1;
  const billHTML = (d, extra) => `<i class="bill"${extra || ''} style="--c:${M.BILL_COLORS[d]}"><b>${d}</b><b class="sm">${d}</b></i>`;

  function toast(msg, cls, ms) {
    const t = document.createElement('div');
    t.className = 'toast ' + (cls || '');
    t.textContent = msg;
    $('#toasts').appendChild(t);
    setTimeout(() => t.classList.add('out'), ms || 2800);
    setTimeout(() => t.remove(), (ms || 2800) + 500);
  }

  // Bandeau au milieu du plateau. « cls » : une couleur pour les grands moments (gold, red) ; « ms » : sa durée.
  function banner(msg, cls, ms) {
    const b = $('#banner');
    if (!b) return;
    ms = ms || 1500;
    b.textContent = msg;
    b.className = 'banner' + (cls ? ' ' + cls : '') + (String(msg).length > 25 ? ' long' : '');
    b.style.setProperty('--bd', ms + 'ms');
    void b.offsetWidth;
    b.classList.add('on');
    clearTimeout(App.bannerT);
    App.bannerT = setTimeout(() => b.classList.remove('on'), ms);
  }

  // Tout début de partie : l'ordre de jeu, les bonus, et les pions qui tombent sur la case départ. Un clic passe à la suite.
  async function opening(fast) {
    const v = App.view, el = $('#countdown'); App.ordered = v.gid; if (!el || fast) return;
    el.className = 'countdown first'; el.innerHTML = Aides.orderHTML(v); void el.offsetWidth; el.classList.add('on'); sfx('count');
    if (V3.on && !reduced) V3.arrive(v.players.map(p => p.id));
    clearTimeout(App.cdT);
    const dur = 2700 + v.players.length * 130; let skip;
    const tap = new Promise(r => { skip = r; }), t0 = Date.now(), on = () => { if (Date.now() - t0 > 350) skip(); };
    document.addEventListener('pointerdown', on); document.addEventListener('keydown', on);
    await Promise.race([sleep(dur), tap]);
    document.removeEventListener('pointerdown', on); document.removeEventListener('keydown', on);
    el.classList.add('bye'); App.cdT = setTimeout(() => { el.className = 'countdown'; }, 320);
  }
  // Au début de chaque tour de table, dans une partie à durée limitée : combien de tours avant le décompte.
  async function countdown(n, fast) {
    const v = App.view, lim = v && v.opts ? v.opts.limit : 0, el = $('#countdown');
    if (!lim || !el || fast || (n === 1 && App.ordered === v.gid)) return; // au premier tour, l'ordre de jeu l'a déjà dit
    const left = lim - n + 1;
    if (left < 1) return;
    let kick = 'Il reste', unit = 'tours', lvl = '';
    if (left === lim) kick = 'Partie en';
    else if (left <= 5) { kick = 'Plus que'; unit = 'tours !'; lvl = left <= 2 ? 'hot' : 'warm'; }
    const num = left === 1
      ? '<span class="cd-n word">Dernier tour</span>'
      : `<span class="cd-n${left < lim ? ' flip' : ''}">${left < lim ? `<i class="cd-old">${left + 1}</i>` : ''}<i class="cd-new">${left}</i></span>`;
    el.className = 'countdown ' + (left === 1 ? 'last' : lvl);
    el.innerHTML = `<div class="cd-box"><span class="cd-k">${left === 1 ? 'Attention' : kick}</span>${num}<span class="cd-u">${left === 1 ? 'la plus grosse fortune gagne' : unit}</span></div>`;
    void el.offsetWidth;
    el.classList.add('on');
    sfx(left === 1 ? 'final' : 'count');
    // Même durée que l'animation CSS ; la suite (bandeau « À toi de jouer ») arrive pendant qu'il s'efface.
    const dur = left === 1 ? 2300 : lvl ? 1900 : 1600;
    clearTimeout(App.cdT);
    App.cdT = setTimeout(() => el.classList.remove('on'), dur + 50);
    await sleep(dur - 200);
  }

  /* ================= easter egg : l'échelle de Tom Frank ================= */
  // Appuyée contre le bord droit du plateau, quand il reste de la place à côté (écran d'ordinateur).
  const LADDER_SVG = (() => {
    const A = [12, 8], D = [48, 304], W = 28, P = t => [A[0] + D[0] * t, A[1] + D[1] * t];
    let rungs = '';
    for (let k = 0; k < 10; k++) { const [x, y] = P(0.06 + k * 0.094); rungs += `<path d="M${x.toFixed(1)} ${y.toFixed(1)}h${W}"/>`; }
    const rails = `<path d="M${A[0]} ${A[1]}l${D[0]} ${D[1]}"/><path d="M${A[0] + W} ${A[1]}l${D[0]} ${D[1]}"/>`, [fx, fy] = P(1);
    const hand = "'Segoe Print','Bradley Hand','Marker Felt','Comic Sans MS',cursive";
    return `<svg viewBox="0 0 126 322" aria-hidden="true">` +
      `<ellipse cx="${fx + W / 2}" cy="${fy + 3}" rx="34" ry="5" fill="rgba(0,0,0,.35)"/>` +
      `<g fill="none" stroke-linecap="round"><g stroke="#5f3c1b" stroke-width="7.4">${rails}</g><g stroke="#c89155" stroke-width="4.8">${rails}</g>` +
      `<g stroke="#a8743c" stroke-width="4.4">${rungs}</g></g>` +
      `<g transform="rotate(-4 82 152)"><rect x="38" y="122" width="86" height="62" rx="3" fill="rgba(0,0,0,.28)" transform="translate(2 3)"/>` +
      `<rect x="38" y="122" width="86" height="62" rx="3" fill="#f4e8c8"/><rect x="70" y="116" width="24" height="11" rx="1.5" fill="rgba(255,252,240,.8)" transform="rotate(7 82 121)"/>` +
      `<g font-family="${hand}" text-anchor="middle" fill="#3b2a1a"><text x="81" y="142" font-size="13">Voici</text>` +
      `<text x="81" y="158" font-size="13" textLength="72" lengthAdjust="spacingAndGlyphs">l'échelle de</text>` +
      `<text x="81" y="176" font-size="15.5" font-weight="700" fill="#b3261e" textLength="76" lengthAdjust="spacingAndGlyphs">Tom Frank</text></g></g></svg>`;
  })();
  // ‑ : trait d'union insécable, pour que « lui-même » ne soit pas coupé en fin de ligne.
  const LADDER_QUIPS = [
    "Pas touche : c'est l'échelle de Tom Frank !",
    "Tom Frank l'a fabriquée lui‑même. Paraît‑il.",
    'Attention, le troisième barreau est fragile.',
    'Tom Frank la prête… mais il la veut propre.',
    'Un jour, Tom Frank montera tout en haut.'
  ];
  const quips = () => M.THEME.quips || LADDER_QUIPS;
  function placeLadder() {
    const lad = $('#ladder'), wrap = $('.board-wrap'), col = $('.g-boardcol');
    if (!lad || !wrap || !col) return;
    if (!lad.firstChild) lad.innerHTML = LADDER_SVG + '<span class="lad-bubble" aria-live="polite"></span>';
    const side = (col.getBoundingClientRect().width - wrap.offsetWidth) / 2; // place libre de chaque côté du plateau centré
    const h0 = Math.min(wrap.offsetHeight * 0.5, 360), w0 = h0 * 126 / 322, need = w0 + 6;
    // Pas tout à fait assez de place à droite : on décale un peu le plateau vers la gauche, en gardant une marge.
    const shift = side >= need ? 0 : Math.max(0, Math.min(need - side, side - 10));
    const w = Math.min(w0, side + shift - 6), h = w * 322 / 126;
    if (V3.on) { lad.hidden = true; wrap.style.marginRight = ''; return; }
    // Assez grande pour qu'on lise la pancarte, et seulement sur un écran large (pas sur téléphone).
    const ok = !narrow.matches && w >= 100 && $('#game').classList.contains('on');
    lad.hidden = !ok;
    wrap.style.marginRight = ok && shift ? Math.round(shift * 2) + 'px' : '';
    if (ok) { lad.style.width = Math.round(w) + 'px'; lad.style.height = Math.round(h) + 'px'; }
  }
  function say(anchor, text) {
    const r = anchor.getBoundingClientRect(), el = document.createElement('div');
    el.className = 'say'; el.textContent = text;
    el.style.left = Math.min(innerWidth - 200, Math.max(60, r.left + r.width / 2)) + 'px'; el.style.top = Math.max(120, r.top) + 'px';
    $$('.say').forEach(x => x.remove()); $('#fx').appendChild(el);
    setTimeout(() => el.remove(), 2800);
  }
  function ladderQuip() {
    if (V3.on) { App.quip = ((App.quip == null ? -1 : App.quip) + 1) % quips().length; say(V3.anchor('ladder'), quips()[App.quip]); sfx('ladder'); return; }
    const lad = $('#ladder'), b = lad && $('.lad-bubble', lad);
    if (!b) return;
    App.quip = ((App.quip == null ? -1 : App.quip) + 1) % quips().length;
    b.textContent = quips()[App.quip];
    lad.classList.remove('wob', 'talk'); void lad.offsetWidth; lad.classList.add('wob', 'talk');
    sfx('ladder');
    clearTimeout(App.quipT);
    App.quipT = setTimeout(() => lad.classList.remove('talk'), 2800);
  }

  /* ================= décor de Noël : neige, guirlande, sapin (se coupe dans le menu) ================= */
  // Neige qui tombe derrière le jeu, sur toute la fenêtre : quelques dizaines de flocons, surtout petits, qui ondulent.
  const Snow = (() => {
    let cv = null, ctx = null, flakes = [], raf = 0, w = 0, h = 0, last = 0, on = false;
    const flake = anyY => {
      const r = 0.8 + Math.pow(Math.random(), 2.2) * 2.8;
      return { x: Math.random() * w, y: anyY ? Math.random() * h : -6, r, vy: 14 + r * 12 + Math.random() * 10, a: 0.35 + Math.random() * 0.5, ph: Math.random() * 6.28, amp: 6 + Math.random() * 16, sp: 0.4 + Math.random() * 0.9 };
    };
    function draw(dt) {
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < flakes.length; i++) {
        let f = flakes[i];
        if (dt) { f.y += f.vy * dt; f.ph += f.sp * dt; if (f.y > h + 6) f = flakes[i] = flake(false); }
        ctx.globalAlpha = f.a;
        ctx.beginPath();
        ctx.arc(f.x + Math.sin(f.ph) * f.amp, f.y, f.r, 0, 6.2832);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    function size() {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      w = window.innerWidth; h = window.innerHeight;
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = '#fff';
      const n = Math.round(Math.min(110, Math.max(22, w * h / 13000)));
      while (flakes.length < n) flakes.push(flake(true));
      flakes.length = n;
      flakes.forEach(f => { if (f.x > w) f.x = Math.random() * w; });
      draw(0); // animations réduites : la neige reste immobile
    }
    function frame(t) {
      raf = 0;
      if (!on) return;
      const dt = last ? Math.min(0.05, (t - last) / 1000) : 0;
      last = t;
      draw(dt);
      raf = requestAnimationFrame(frame);
    }
    return {
      start() {
        cv = cv || $('#snow');
        ctx = ctx || (cv && cv.getContext ? cv.getContext('2d') : null);
        if (!ctx) return;
        on = true;
        cv.hidden = false;
        size();
        if (!reduced && !raf) { last = 0; raf = requestAnimationFrame(frame); }
      },
      stop() {
        on = false;
        if (raf) cancelAnimationFrame(raf);
        raf = 0;
        if (cv) cv.hidden = true;
      },
      resize() { if (on) size(); }
    };
  })();

  // Guirlande sous la barre du haut : un feston tous les 170 px environ, des ampoules qui scintillent doucement.
  const BULBS = ['#e8493d', '#f6c344', '#3fae5a', '#4a8fe0', '#f08a3c', '#d65db1'];
  function buildGarland(force) {
    const g = $('#garland'), bar = $('.topbar');
    if (!g || !bar) return;
    if (!App.xmas) { g.innerHTML = ''; g.dataset.w = ''; return; }
    const w = Math.round(bar.offsetWidth);
    if (!w || (!force && g.dataset.w === String(w) && g.firstChild)) return;
    g.dataset.w = String(w);
    const n = Math.max(2, Math.round(w / 170)), seg = w / n, sag = narrow.matches ? 8 : 12, top = 2, H = top + sag + 16, f = x => x.toFixed(1);
    let d = `M0 ${top}`, bulbs = '', k = 0;
    for (let i = 0; i < n; i++) {
      const x0 = i * seg, x1 = x0 + seg, cx = x0 + seg / 2, cy = top + sag * 2;
      d += `Q${f(cx)} ${cy} ${f(x1)} ${top}`;
      [0.2, 0.4, 0.6, 0.8].forEach(t => {
        const u = 1 - t, x = u * u * x0 + 2 * u * t * cx + t * t * x1, y = u * u * top + 2 * u * t * cy + t * t * top + 1, c = BULBS[k % BULBS.length];
        bulbs += `<g class="gb" style="animation-delay:-${((k * 0.53) % 3).toFixed(2)}s" transform="translate(${f(x)} ${f(y)})"><circle cy="5.6" r="6.2" fill="${c}" opacity=".22"/><rect x="-1.7" y="-1.4" width="3.4" height="3" rx=".7" fill="#4a4a3a"/><ellipse cy="5.6" rx="2.9" ry="4.2" fill="${c}"/><ellipse cx="-.9" cy="4.3" rx=".8" ry="1.4" fill="#fff" opacity=".6"/></g>`;
        k++;
      });
    }
    g.innerHTML = `<svg width="${w}" height="${H}" viewBox="0 0 ${w} ${H}" aria-hidden="true"><path d="${d}" fill="none" stroke="#264d2c" stroke-width="1.8" stroke-linecap="round"/>${bulbs}</svg>`;
  }

  // Le sapin de la colonne de droite : trois étages enneigés, guirlandes d'ampoules, étoile, cadeaux au pied.
  function treeSVG() {
    const f = x => x.toFixed(1), LIGHTS = ['#ff6b5e', '#ffd75e', '#7fd4ff', '#ffffff', '#ff9f43'];
    const scallop = (y1, hw) => {
      let d = '';
      for (let i = 0; i < 4; i++) d += `Q${f(100 + hw - hw / 2 * (i + 0.5))} ${y1 + 9} ${f(100 + hw - hw / 2 * (i + 1))} ${y1}`;
      return d;
    };
    let tree = '', k = 0;
    [[118, 222, 74], [78, 168, 56], [40, 114, 38]].forEach(([y0, y1, hw]) => {
      tree += `<path d="M100 ${y0}L${100 + hw} ${y1}${scallop(y1, hw)}Z" fill="url(#xt-g)"/>`;
      tree += `<path d="M${100 + hw} ${y1}${scallop(y1, hw)}" fill="none" stroke="#f4f8ff" stroke-width="4.5" stroke-linecap="round"/>`;
      tree += `<path d="M${f(100 - hw * 0.22)} ${f(y0 + (y1 - y0) * 0.22)}L${f(100 - hw * 0.6)} ${f(y0 + (y1 - y0) * 0.6)}" stroke="#f4f8ff" stroke-width="3" stroke-linecap="round" opacity=".8"/>`;
      const y = y0 + (y1 - y0) * 0.6, w = hw * 0.6 + 6, x0 = 100 - w, x1 = 100 + w, cy = y + 12;
      tree += `<path d="M${f(x0)} ${f(y - 2)}Q100 ${f(cy)} ${f(x1)} ${f(y - 6)}" fill="none" stroke="#e8c15a" stroke-width="1.6" opacity=".9"/>`;
      for (let i = 1; i <= 5; i++) {
        const t = i / 6, u = 1 - t, lx = u * u * x0 + 2 * u * t * 100 + t * t * x1, ly = u * u * (y - 2) + 2 * u * t * cy + t * t * (y - 6) + 2, c = LIGHTS[k % LIGHTS.length];
        tree += `<g class="xt-b" style="animation-delay:-${((k * 0.61) % 3.2).toFixed(2)}s"><circle cx="${f(lx)}" cy="${f(ly)}" r="6" fill="${c}" opacity=".25"/><circle cx="${f(lx)}" cy="${f(ly)}" r="3.1" fill="${c}"/></g>`;
        k++;
      }
    });
    let star = '';
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 5.6 : 13; star += (i ? 'L' : 'M') + f(100 + r * Math.cos(a)) + ' ' + f(36 + r * Math.sin(a)); }
    const gift = (x, y, w, h, paper, ribbon) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="${paper}"/><rect x="${x + w / 2 - 3}" y="${y}" width="6" height="${h}" fill="${ribbon}"/><rect x="${x}" y="${y + h * 0.36}" width="${w}" height="5" fill="${ribbon}"/>` +
      `<path d="M${x + w / 2} ${y}c-6-8-14-6-12-1 2 4 12 1 12 1zm0 0c6-8 14-6 12-1-2 4-12 1-12 1z" fill="${ribbon}"/>`;
    return '<svg viewBox="0 0 200 262" preserveAspectRatio="xMidYMax meet" aria-hidden="true">' +
      '<defs><linearGradient id="xt-g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2f8a4c"/><stop offset="1" stop-color="#17532d"/></linearGradient>' +
      '<radialGradient id="xt-s"><stop offset="0" stop-color="#fff6c8"/><stop offset=".45" stop-color="#ffd75e" stop-opacity=".45"/><stop offset="1" stop-color="#ffd75e" stop-opacity="0"/></radialGradient></defs>' +
      '<ellipse cx="100" cy="254" rx="86" ry="8" fill="rgba(0,0,0,.25)"/><rect x="91" y="220" width="18" height="32" rx="3" fill="#6b4226"/>' + tree +
      `<circle class="xt-glow" cx="100" cy="36" r="24" fill="url(#xt-s)"/><path d="${star}Z" fill="#ffd75e" stroke="#d99a1e" stroke-width="1.2" stroke-linejoin="round"/>` +
      gift(30, 224, 36, 28, '#c8372d', '#f6c344') + gift(132, 232, 40, 20, '#2f6db5', '#f4f8ff') + gift(110, 238, 20, 14, '#e3b23c', '#c8372d') + '</svg>';
  }
  function buildTree() {
    const el = $('#xtree');
    if (!el) return;
    if (!App.xmas) el.innerHTML = '';
    else if (!el.firstChild) el.innerHTML = treeSVG();
  }
  function setXmas(on, keep) {
    App.xmas = !!on;
    document.body.classList.toggle('xmas', App.xmas);
    if (!keep) LS.set('magnat-xmas', App.xmas);
    if (App.xmas) Snow.start(); else Snow.stop();
    buildGarland(true);
    buildTree();
    if (V3.ready) V3.setXmas(App.xmas);
  }

  function show(id) {
    toggleVolPop(false); toggleEmotes(false); hideTip();
    if (V3.ready) { V3.setMode(id === 'game' ? 'game' : 'home'); requestAnimationFrame(viewTools); }
    showDay();
    $$('.screen').forEach(s => s.classList.toggle('on', s.id === id));
    if (id !== 'game') document.body.classList.remove('fin3');
    if (id === 'game') { buildBoard(); requestAnimationFrame(() => { fitTopbar(); sizeBoard(); placeAll(); placeLadder(); }); setTimeout(placeLadder, 500); }
    else { const lad = $('#ladder'); if (lad) lad.hidden = true; }
  }

  async function copy(text, okMsg) {
    try { await navigator.clipboard.writeText(text); toast(okMsg); return; } catch (e) { /* repli */ }
    const ta = document.createElement('textarea');
    ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); toast(okMsg); } catch (e) { toast('Copie impossible : ' + text); }
    ta.remove();
  }

  /* ================= plateau ================= */
  function gridPos(i) {
    if (i === 0) return [11, 11];
    if (i < 10) return [11, 11 - i];
    if (i === 10) return [11, 1];
    if (i < 20) return [21 - i, 1];
    if (i === 20) return [1, 1];
    if (i < 30) return [1, i - 19];
    if (i === 30) return [1, 11];
    return [i - 29, 11];
  }
  const sideOf = i => (i % 10 === 0 ? 'c' : i < 10 ? 'b' : i < 20 ? 'l' : i < 30 ? 't' : 'r');

  // Les nouveaux plateaux : le dessin de la case, et le texte par-dessus.
  function cornerPic(t) {
    const pic = `<div class="tc-art">${M.artSVG(t.i)}</div>`, W = M.W, up = x => esc(x.toUpperCase());
    switch (t.type) {
      case 'start': return `<div class="corner start tc">${pic}<div class="tc-t"><div class="c-big sm">${up(t.name)}</div><div class="c-sub">Recevez ${fmt(M.SALARY)} à chaque passage</div></div></div>`;
      case 'jail': return `<div class="corner jail tc">${pic}<div class="cell"><span>${up(W.jailName)}</span></div><div class="visit v-b">SIMPLE VISITE</div></div>`;
      case 'park': return `<div class="corner park tc">${pic}<div class="tc-t"><div class="c-big sm">${up(t.name)}</div><div class="c-sub" id="park-sub">Pause gratuite</div></div></div>`;
      default: return `<div class="corner gojail tc">${pic}<div class="tc-t"><div class="c-big sm">${up(t.name)}</div><div class="c-sub">Allez ${esc(W.to)}</div></div></div>`;
    }
  }
  function cornerHTML(t) {
    if (M.THEME.id !== 'lma') return cornerPic(t);
    switch (t.type) {
      case 'start': return `<div class="corner start"><div class="checker"></div><div class="c-rot"><div class="c-sub">Recevez ${fmt(M.SALARY)} à chaque passage</div><div class="c-big">DÉPART</div></div><div class="c-arrow">${ICON.arrow}</div></div>`;
      case 'jail': return '<div class="corner jail"><div class="cell"><div class="bars"></div><span>EN PRISON</span></div><div class="visit v-b">SIMPLE VISITE</div></div>';
      case 'park': return `<div class="corner park"><div class="c-ic">${ICON.tire}</div><div class="c-big sm">ARRÊT AU STAND</div><div class="c-sub" id="park-sub">Pause gratuite</div></div>`;
      default: return `<div class="corner gojail"><div class="c-ic">${ICON.radar}</div><div class="c-big sm">FLASHÉ !</div><div class="c-sub">Allez en prison</div></div>`;
    }
  }

  function tileHTML(t) {
    const side = sideOf(t.i), [r, c] = gridPos(t.i);
    let inner;
    if (side === 'c') inner = cornerHTML(t);
    else if (t.type === 'prop') inner = `<div class="band" style="--g:${G[t.g].color}"><div class="bld"></div></div><div class="txt"><div class="nm">${esc(t.name)}</div><div class="ill">${M.artSVG(t.i)}</div><div class="pr">${flag(t.city)}${fmt(t.price)}</div></div>`;
    else {
      const sub = t.type === 'tax' ? 'Payez ' + fmt(t.amount) : t.price ? fmt(t.price) : '';
      if (M.THEME.id !== 'lma') return tileWrap(t, `<div class="txt sp pic"><div class="nm">${esc(t.name)}</div><div class="ill">${M.artSVG(t.i)}</div><div class="pr">${t.type === 'card' ? 'Piochez' : (t.type === 'tax' ? '' : flag(t.city)) + sub}</div></div>`, side, r, c);
      const ic = t.type === 'card' ? (t.deck === 'lm' ? 'flag' : 'tower') : t.icon;
      inner = `<div class="txt sp"><div class="nm">${esc(t.name)}</div><div class="ic${t.type === 'card' ? ' cd-' + t.deck : ''}">${ICON[ic] || ''}</div><div class="pr">${t.type === 'card' || t.type === 'tax' ? '' : flag(t.city)}${sub}</div></div>`;
    }
    return tileWrap(t, inner, side, r, c);
  }
  function tileWrap(t, inner, side, r, c) {
    const extra = t.price ? '<div class="own"></div><div class="stamp">Hypothéqué</div>' : '';
    return `<div class="tile ${side} ty-${t.type}" data-i="${t.i}" style="grid-area:${r}/${c}"${t.price ? ' tabindex="0" role="button"' : ''} aria-label="${esc(t.name)}"><div class="ti">${inner}${extra}</div></div>`;
  }

  function buildBoard() {
    if (App.built) return;
    const board = $('#board');
    board.insertAdjacentHTML('afterbegin', T.map(tileHTML).join(''));
    App.boardEl = board;
    App.tileEls = $$('.tile', board);
    $('.c-art').innerHTML = art('board');
    $('#decks').innerHTML = ['lm', 'ar'].map(d => `<div class="deck ${d}">${deckBack(d)}<span class="deck-l">Carte ${M.DECK_NAME[d]}</span></div>`).join('');
    $('#tray').innerHTML = `<div class="die" id="d1">${dieHTML()}</div><div class="die" id="d2">${dieHTML()}</div>`;
    App.diceEls = [$('#d1'), $('#d2')];
    App.built = true;
    setDiceStatic([3, 4]);
  }

  function sizeBoard() {
    fitPanel();
    if (V3.on) safeArea();
    if (!App.boardEl) return;
    const w = App.boardEl.offsetWidth;
    App.pawnSize = Math.max(14, w * 0.04);
    $('#pawns').style.setProperty('--ps', App.pawnSize + 'px');
  }

  function updateTile(i) {
    const el = App.tileEls[i], v = App.view;
    if (!el) return;
    const o = v && v.own ? v.own[i] : null, owner = o && o.o ? E.playerById(v, o.o) : null;
    el.classList.toggle('owned', !!owner);
    el.classList.toggle('mort', !!(o && o.m));
    if (owner) el.style.setProperty('--o', okColor(owner.color)); else el.style.removeProperty('--o');
    if (V3.ready) V3.tile(i, owner ? okColor(owner.color) : null, !!(o && o.m), o ? o.h : 0, !!owner && T[i].type === 'prop' && E.ownsGroup(v, owner.id, T[i].g), !V3.on || !App.busy || document.hidden);
    const b = el.querySelector('.bld');
    if (b) {
      const h = o ? o.h : 0, html = h === 5 ? '<i class="hotel"></i>' : '<i class="house"></i>'.repeat(h);
      if (b.innerHTML !== html) b.innerHTML = html;
    }
  }

  function pulseTile(i) {
    if (V3.on) V3.pulse(i);
    const el = App.tileEls[i];
    if (!el) return;
    el.classList.remove('pulse'); void el.offsetWidth; el.classList.add('pulse');
  }

  /* ================= animations d'ambiance ================= */
  // De temps en temps, une case brille ou une icône bouge : le plateau vit, sans gêner les coups en cours.
  function play(el, cls, ms) {
    if (!el || el.classList.contains(cls)) return;
    el.classList.add(cls);
    setTimeout(() => el.classList.remove(cls), ms);
  }
  function spark(t) {
    const s = document.createElement('i');
    s.className = 'spark';
    s.style.left = (18 + Math.random() * 64) + '%';
    s.style.top = (18 + Math.random() * 64) + '%';
    t.appendChild(s);
    setTimeout(() => s.remove(), 950);
  }
  const pick = a => a[Math.floor(Math.random() * a.length)];
  function ambient() { /* seulement sur le plateau classique */
    clearTimeout(App.ambT);
    App.ambT = setTimeout(ambient, 2600 + Math.random() * 3600); // moins souvent qu'avant : un plateau vivant mais calme
    if (reduced || document.hidden || App.busy || !App.built || !$('#game').classList.contains('on')) return;
    if (V3.on) return;
    if (Math.random() < 0.45) {
      // Une propriété (de préférence déjà achetée) brille ou fait une étincelle.
      const props = App.tileEls.filter(el => el.classList.contains('ty-prop') && !el.classList.contains('mort'));
      const owned = props.filter(el => el.classList.contains('owned'));
      const t = pick(owned.length && Math.random() < 0.6 ? owned : props);
      if (!t) return;
      if (Math.random() < 0.5) play(t, 'amb-shine', 1150); else spark(t);
    } else {
      // Une icône s'anime selon ce qu'elle montre : barrière, pot, drapeau, transport…
      const ic = pick($$('.tile .ic', App.boardEl));
      if (!ic) return;
      const cls = $('.arm', ic) ? 'amb-lift' : $('.lid', ic) ? 'amb-lid' : $('.cloth', ic) ? 'amb-wave' : ic.closest('.ty-rail') ? 'amb-chug' : 'amb-tilt';
      play(ic, cls, 1700);
    }
  }

  /* ================= pions ================= */
  const SLOTS = [[[0, 0]], [[-0.62, 0], [0.62, 0]], [[-0.7, 0.32], [0.7, 0.32], [0, -0.5]], [[-0.6, -0.48], [0.6, -0.48], [-0.6, 0.5], [0.6, 0.5]],
    [[-0.8, -0.48], [0, -0.48], [0.8, -0.48], [-0.42, 0.5], [0.42, 0.5]], [[-0.8, -0.48], [0, -0.48], [0.8, -0.48], [-0.8, 0.5], [0, 0.5], [0.8, 0.5]]];

  // Coordonnées dans le repère du plateau (indépendantes du défilement et des transformations).
  function tileBox(i) {
    const el = App.tileEls[i];
    return { x: el.offsetLeft, y: el.offsetTop, w: el.offsetWidth, h: el.offsetHeight };
  }
  // Une animation ne se termine pas toujours dans un onglet masqué : on n'attend jamais plus que prévu.
  const fin = (a, ms) => Promise.race([a.finished.catch(() => {}), sleep(ms)]);
  function tileCenter(i) {
    if (V3.on) return V3.tileXY(i);
    const r = tileBox(i); return [r.x + r.w / 2, r.y + r.h * 0.58]; }

  /* ================= rotation du plateau =================
     Le plateau tourne par quarts de tour ; le centre (dés, cartes, boutons) et les pions tournent en sens inverse
     pour rester face à l'écran. Les positions des pions restent calculées dans le repère du plateau. */
  function quarter() { return ((App.rot % 4) + 4) % 4; }
  // Un déplacement voulu à l'écran, exprimé dans le repère du plateau.
  function unrot(x, y) { return [[x, y], [y, -x], [-x, -y], [-y, x]][quarter()]; }
  // Hauteur à l'écran : le pion le plus bas passe devant les autres.
  function depth(x, y) { const w = App.boardEl ? App.boardEl.offsetWidth : 1000; return [y, x, w - y, w - x][quarter()]; }
  function turnBoard(dir) {
    const b = App.boardEl;
    if (!b) return;
    App.rot += dir;
    b.style.setProperty('--rot', App.rot * 90 + 'deg');
    // Le plateau se soulève pendant qu'il tourne : ses coins ne débordent jamais du cadre.
    b.classList.add('turning');
    clearTimeout(App.turnT);
    App.turnT = setTimeout(() => b.classList.remove('turning'), 360);
    if (App.busy) Object.values(App.pawnEls).forEach(el => setPawn(el, +el.dataset.x || 0, +el.dataset.y || 0));
    else placeAll();
  }

  /* Rotation automatique : le côté du plateau où se trouve son pion vient en bas de l'écran.
     Côtés : 0 = bas (cases 1 à 9), 1 = gauche (11 à 19), 2 = haut (21 à 29), 3 = droite (31 à 39). */
  const bottomSide = () => (4 - quarter()) % 4;
  function sideFor(pos) {
    if (pos % 10) return Math.floor(pos / 10);
    // Un coin touche deux côtés : on garde la vue actuelle si elle convient, sinon on montre le côté qui suit.
    const c = pos / 10, b = bottomSide();
    return b === c || b === (c + 3) % 4 ? b : c;
  }
  // Le pion que le plateau suit : le sien en ligne, celui du joueur humain dont c'est le tour sur un seul écran.
  function followed() {
    const v = App.view;
    if (!v || v.phase !== 'play') return null;
    if (App.mode === 'local') { const cur = v.players[v.turn]; return cur && !cur.bot && !cur.out && App.mine.has(cur.id) ? cur : null; }
    const me = App.myPid ? E.playerById(v, App.myPid) : null;
    return me && !me.out ? me : null;
  }
  async function autoTurn(fast) {
    if (V3.on) {
      const q = followed();
      V3.setAuto(App.autoRot !== false);
      if (!App.autoRot || !q) return;
      const c = q.pos / 10;
      App.side3 = q.pos % 10 ? Math.floor(q.pos / 10) : App.side3 === c || App.side3 === (c + 3) % 4 ? App.side3 : c % 4;
      V3.setSide(App.side3);
      return;
    }
    if (!App.autoRot || !App.boardEl) return;
    const p = followed();
    if (!p) return;
    let d = ((4 - sideFor(p.pos)) % 4 - quarter() + 4) % 4;
    if (!d) return;
    if (d === 3) d = -1;
    turnBoard(d);
    placeAll();
    if (!fast && !reduced) await sleep(760);
  }
  // Rotation automatique coupée : le plateau reprend son orientation d'origine (Départ en bas à droite).
  function straighten() {
    if (V3.on) { V3.setAuto(false); App.side3 = 0; V3.setSide(0); V3.reset(); return; }
    const q = quarter();
    if (q && App.boardEl) { turnBoard(q === 3 ? 1 : -q); placeAll(); }
  }

  function pawnXY(pid, pos, jail) {
    const v = App.view, r = V3.on ? null : tileBox(pos);
    const same = v.players.filter(q => !q.out && q.pos === pos && (pos !== 10 || !!q.jail === !!jail));
    const n = Math.max(1, same.length), k = Math.max(0, same.findIndex(q => q.id === pid));
    if (V3.on) return V3.pawnXY(pos, k, n, jail);
    const sl = (SLOTS[Math.min(n, 6) - 1] || SLOTS[0])[k] || [0, 0], s = App.pawnSize * 0.6;
    if (pos === 10 && !jail) return visitXY(r, n, k, sl, s);
    let cx = r.x + r.w / 2, cy = r.y + r.h * 0.6;
    // En prison, le pion reste dans la cellule, debout, quel que soit le sens du plateau.
    if (pos === 10) { const [dx, dy] = unrot(-0.03, 0.11); cx = r.x + r.w * (0.65 + dx); cy = r.y + r.h * (0.35 + dy); }
    // Plusieurs pions sur une case : même disposition à l'écran, quel que soit le sens du plateau.
    const [ox, oy] = unrot(sl[0] * s, sl[1] * s);
    return [cx + ox, cy + oy];
  }
  // « Simple visite » : la bande en L autour de la cellule. Les pions se placent sur la partie la plus basse
  // à l'écran, pour qu'ils restent debout sur la case sans dépasser du plateau.
  function visitXY(r, n, k, sl, s) {
    const q = quarter(), vert = q === 1 || q === 2;
    const sx = q === 1 ? 0.15 : q === 2 ? 0.85 : 0.5, sy = 0.9; // point visé, en fraction de la case vue à l'écran
    const [bx, by] = [[sx, sy], [sy, 1 - sx], [1 - sx, 1 - sy], [1 - sy, sx]][q];
    const gap = Math.min(0.28, 0.75 / Math.max(1, n - 1)) * r.h;
    const [dx, dy] = vert ? unrot(0, -k * gap) : unrot(sl[0] * s, sl[1] * s * 0.4);
    return [r.x + bx * r.w + dx, r.y + by * r.h + dy];
  }

  function ensurePawns() {
    const v = App.view, layer = $('#pawns');
    v.players.forEach(p => {
      let el = App.pawnEls[p.id];
      if (p.out) { if (el) { el.remove(); delete App.pawnEls[p.id]; } return; }
      if (el && el.v3) V3.renamePawn(p.id, p.name);
      if (!el && V3.on) { V3.addPawn(p.id, okColor(p.color), p.name); App.pawnEls[p.id] = Object.assign(V3.pawnAnchor(p.id), { pid: p.id }); return; }
      if (!el) {
        el = document.createElement('div');
        el.className = 'pawn';
        el.dataset.pid = p.id;
        el.style.setProperty('--pc', okColor(p.color)); // couleur de l'aura quand c'est son tour
        el.innerHTML = `<div class="aura"></div><div class="pi">${pawnSVG(p.color, 'b' + p.id)}</div>`;
        layer.appendChild(el);
        App.pawnEls[p.id] = el;
      }
    });
    Object.keys(App.pawnEls).forEach(id => { if (!E.playerById(v, id)) { App.pawnEls[id].remove(); delete App.pawnEls[id]; } });
  }

  function setPawn(el, x, y) {
    if (el.v3) { V3.putPawn(el.pid, x, y); return; }
    el.style.transform = `translate(${x}px,${y}px)`;
    el.dataset.x = x; el.dataset.y = y;
    el.style.zIndex = 10 + Math.round(depth(x, y));
  }

  function placeAll() {
    const v = App.view;
    if (!v || !App.built || v.phase === 'lobby') return;
    ensurePawns();
    const cur = v.phase === 'play' ? v.players[v.turn] : null;
    if (V3.on) V3.setCur(cur ? cur.id : null);
    v.players.forEach(p => {
      const el = App.pawnEls[p.id];
      if (!el) return;
      const [x, y] = pawnXY(p.id, p.pos, p.jail);
      if (el.v3) { V3.putPawn(p.id, x, y, p.pos, v.players.some(q => q !== p && !q.out && q.pos === p.pos)); return; }
      setPawn(el, x, y);
      el.classList.toggle('cur', !!cur && cur.id === p.id);
    });
  }

  function hop(el, x1, y1, dur, height, leg) {
    dur /= App.speed || 1;
    if (el.v3) return V3.hop(el.pid, x1, y1, dur, height ? 2.6 : 0.55, leg);
    const x0 = +el.dataset.x || 0, y0 = +el.dataset.y || 0, h = height || App.pawnSize * 0.7;
    const [lx, ly] = unrot(0, -h); // le saut monte toujours vers le haut de l'écran
    const a = el.animate([
      { transform: `translate(${x0}px,${y0}px)` },
      { transform: `translate(${(x0 + x1) / 2 + lx}px,${(y0 + y1) / 2 + ly}px)`, offset: 0.5 },
      { transform: `translate(${x1}px,${y1}px)` }
    ], { duration: dur, easing: 'ease-in-out' });
    setPawn(el, x1, y1);
    return fin(a, dur + 80);
  }

  /* --- la case où le pion va s'arrêter : un halo doux à la couleur du joueur, du lancer jusqu'à l'arrivée --- */
  function markDest(i, color) {
    if (V3.on) { V3.dest(i, okColor(color)); return; }
    const el = App.tileEls[i] || null;
    if (App.destEl && App.destEl !== el) App.destEl.classList.remove('dest', 'dest-out');
    App.destEl = el;
    if (!el) return;
    el.style.setProperty('--hc', okColor(color));
    el.classList.remove('dest-out');
    el.classList.add('dest');
  }
  function clearDest() {
    if (V3.ready) V3.dest(null);
    const el = App.destEl;
    if (!el) return;
    App.destEl = null;
    el.classList.add('dest-out'); // il s'éteint en douceur
    setTimeout(() => { if (App.destEl !== el) el.classList.remove('dest', 'dest-out'); }, 650);
  }
  // Après un lancer de dés : la case d'arrivée du déplacement qui suit (la prison après trois doubles), s'il y en a un.
  function destAfter(evs, i) {
    for (let k = i + 1; k < evs.length; k++) {
      const x = evs[k];
      if (x.k === 'move') return { p: x.p, to: x.to };
      if (x.k === 'jail') return { p: x.p, to: 10 };
      if (x.k === 'dice' || x.k === 'turn' || x.k === 'card') return null;
    }
    return null;
  }

  async function movePawn(e, fast) {
    const v = App.view, p = E.playerById(v, e.p), el = App.pawnEls[e.p];
    if (!p) return;
    const steps = Math.abs(e.n), dir = e.n < 0 ? -1 : 1;
    if (fast || !el) { clearDest(); p.pos = e.to; placeAll(); return; }
    markDest(e.to, p.color); // aussi pour les cartes qui déplacent (« Avancez jusqu'à… », « Reculez de 3 cases »)
    const dur = V3.on ? (steps > 12 ? 130 : 215) : steps > 12 ? 105 : 160;
    if (V3.on) V3.followMine(App.mine.has(p.id) && !p.bot);
    let pos = e.from;
    for (let s = 0; s < steps; s++) {
      if (document.hidden) break;
      pos = (pos + dir + 40) % 40;
      p.pos = pos;
      const [x, y] = s === steps - 1 ? pawnXY(p.id, pos, false) : tileCenter(pos);
      await hop(el, x, y, dur, 0, { first: s === 0, last: s === steps - 1, n: s });
      sfx(V3.on ? V3.stepSfx(p.id) : 'step');
    }
    p.pos = e.to;
    placeAll();
    clearDest();
  }

  async function jailPawn(e, fast) {
    const v = App.view, p = E.playerById(v, e.p), el = App.pawnEls[e.p];
    if (!p) return;
    // Tombé sur « Flashé ! » : sa propre musique, le radar crépite, et le pion attend le grand coup de cuivres
    // pour filer en prison (il y arrive quand la sirène démarre). Les autres cas (carte, trois doubles) restent sobres.
    const flashed = !!T[e.from] && T[e.from].type === 'gojail';
    p.pos = 10; p.jail = true;
    sfx(flashed ? 'flashed' : 'jail');
    if (!fast) mood(p, '😱', 0.8);
    const slam = () => {
      if (V3.on) { V3.slam(); return; }
      const cell = $('.corner.jail .cell');
      if (cell) { cell.classList.remove('slam'); void cell.offsetWidth; cell.classList.add('slam'); }
    };
    if (fast || !el) { clearDest(); slam(); placeAll(); return; }
    markDest(10, p.color);
    if (flashed) { radarFlash(); banner(M.W.flash, 'red', 1900); await sleep(560); }
    else slam();
    const [x, y] = pawnXY(p.id, 10, true);
    await hop(el, x, y, 760, App.pawnSize * 3);
    if (flashed) slam();
    placeAll();
    clearDest();
    await sleep(300);
  }

  // Le radar crépite deux fois et l'écran blanchit un instant, comme sous un flash. Un seul éclair, jamais en boucle.
  function radarFlash() {
    const c = V3.on ? null : $('.corner.gojail');
    if (V3.on) V3.flash();
    if (c) {
      c.classList.remove('snap'); void c.offsetWidth; c.classList.add('snap');
      clearTimeout(App.snapT);
      App.snapT = setTimeout(() => c.classList.remove('snap'), 1100);
    }
    const r = (V3.on ? V3.anchor('radar') : c || document.body).getBoundingClientRect(), f = document.createElement('div');
    f.className = 'camflash';
    if (r && r.width) {
      f.style.setProperty('--fx', Math.round(r.left + r.width / 2) + 'px');
      f.style.setProperty('--fy', Math.round(r.top + r.height * 0.3) + 'px');
    }
    $('#fx').appendChild(f);
    setTimeout(() => f.remove(), 900);
  }

  /* ================= dés ================= */
  const FACE = { 1: [0, 0], 2: [0, -90], 3: [-90, 0], 4: [90, 0], 5: [0, 90], 6: [0, 180] };
  const PIPS = { 1: ['c'], 2: ['tl', 'br'], 3: ['tl', 'c', 'br'], 4: ['tl', 'tr', 'bl', 'br'], 5: ['tl', 'tr', 'c', 'bl', 'br'], 6: ['tl', 'tr', 'ml', 'mr', 'bl', 'br'] };
  const diceRot = [{ x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: 0 }];

  function dieHTML() {
    let f = '';
    for (let n = 1; n <= 6; n++) f += `<div class="face f${n}">${PIPS[n].map(p => `<i class="p-${p}"></i>`).join('')}</div>`;
    return `<div class="dsh"></div><div class="cube">${f}<div class="core cx"></div><div class="core cy"></div><div class="core cz"></div></div>`;
  }

  function setDiceStatic(d) {
    if (V3.ready && d) V3.setDice(d);
    if (!App.diceEls.length || !d) return;
    App.diceEls.forEach((el, k) => {
      const cube = el.querySelector('.cube'), r = diceRot[k], [bx, by] = FACE[d[k]] || FACE[1];
      if (r.v === d[k]) return;
      r.x = bx; r.y = by; r.z = k ? 12 : -9; r.v = d[k];
      cube.classList.add('nt');
      cube.style.transform = `rotateZ(${r.z}deg) rotateX(${r.x}deg) rotateY(${r.y}deg)`;
      void cube.offsetWidth;
      cube.classList.remove('nt');
    });
  }

  async function rollDice(d, fast) {
    if (V3.on && !fast) { await V3.roll(d, App.speed); await sleep(160); return; }
    if (fast || !App.diceEls.length) { setDiceStatic(d); return; }
    const tray = $('#tray').getBoundingClientRect();
    sfx('roll');
    App.diceEls.forEach((el, k) => {
      const cube = el.querySelector('.cube'), r = diceRot[k], [bx, by] = FACE[d[k]];
      r.x = 360 * (Math.ceil(r.x / 360) + 2 + (Math.random() * 2 | 0)) + bx;
      r.y = 360 * (Math.ceil(r.y / 360) + 2 + (Math.random() * 2 | 0)) + by;
      r.z = Math.random() * 50 - 25; r.v = d[k];
      cube.style.transform = `rotateZ(${r.z}deg) rotateX(${r.x}deg) rotateY(${r.y}deg)`;
      el.style.translate = `${(Math.random() * 16 - 8).toFixed(1)}px ${(Math.random() * 12 - 6).toFixed(1)}px`;
      const sx = -tray.width * (0.75 + k * 0.12), sy = tray.height * (Math.random() * 0.8 - 0.4);
      el.animate([
        { transform: `translate(${sx}px,${sy}px) scale(1.55)`, opacity: 0.3 },
        { transform: `translate(${sx * 0.32}px,${sy * 0.25}px) scale(1.12)`, opacity: 1, offset: 0.42 },
        { transform: `translate(${sx * 0.1}px,${-sy * 0.08}px) scale(1.05)`, offset: 0.66 },
        { transform: 'translate(0,0) scale(1)' }
      ], { duration: 1180, easing: 'cubic-bezier(.22,.7,.3,1)' });
    });
    await sleep(1150);
    sfx('land');
    await sleep(150);
  }

  /* ================= cartes ================= */
  const deckIc = d => (M.THEME.emb ? M.THEME.emb[d] : ICON[d === 'lm' ? 'flag' : 'tower']);
  function deckBack(d) {
    return `<div class="db ${d}"><div class="db-in">${deckIc(d)}<span>${M.DECK_NAME[d]}</span></div></div>`;
  }

  // Attend un clic (ou Entrée, Espace, Échap). Sans durée, on attend aussi longtemps qu'il faut.
  function waitCard(el, ms) {
    return new Promise(res => {
      let t = null;
      const done = () => { clearTimeout(t); el.removeEventListener('click', done); document.removeEventListener('keydown', key, true); res(); };
      const key = ev => { if (ev.key === 'Enter' || ev.key === ' ' || ev.key === 'Escape') { ev.preventDefault(); ev.stopPropagation(); done(); } };
      if (ms != null) t = setTimeout(done, ms);
      el.addEventListener('click', done);
      document.addEventListener('keydown', key, true);
    });
  }

  // Sa propre carte reste affichée jusqu'au clic sur « J'ai lu ». Celle des autres se ferme seule, après le temps de la lire.
  async function showCard(e, skip) {
    const card = M.CARDS[e.deck][e.id], p = E.playerById(App.view, e.p);
    sfx('card');
    if (skip) return;
    const mine = !!p && App.mine.has(p.id) && !p.bot;
    const read = mine ? null : Math.min(8000, 3000 + card.text.length * 32);
    const box = $('#cardshow');
    box.className = 'cardshow on ' + e.deck;
    box.style.setProperty('--read', (read || 0) + 'ms');
    box.innerHTML = `<div class="card3d"><div class="cface cback">${deckBack(e.deck)}</div><div class="cface cfront"><div class="chead">${deckIc(e.deck)}<span>Carte ${M.DECK_NAME[e.deck]}</span></div><p>${esc(card.text)}</p><div class="cfoot">${p ? 'Piochée par ' + esc(p.name) : ''}</div>${mine ? '' : '<i class="c-time"></i>'}</div></div>` +
      (mine ? '<button class="btn big green c-ok" type="button">J\'ai lu</button>' : '<p class="c-hint">Touche la carte pour la fermer</p>');
    const c3 = box.firstChild, deckEl = V3.on ? V3.anchor('deck-' + e.deck) : $('.deck.' + e.deck);
    if (deckEl && !reduced) {
      const dr = deckEl.getBoundingClientRect(), cr = c3.getBoundingClientRect();
      const dx = dr.left + dr.width / 2 - (cr.left + cr.width / 2), dy = dr.top + dr.height / 2 - (cr.top + cr.height / 2);
      const sc = Math.max(0.2, dr.width / cr.width);
      await fin(c3.animate([
        { transform: `translate(${dx}px,${dy}px) scale(${sc}) rotateY(0deg)` },
        { transform: 'translate(0,0) scale(1.06) rotateY(150deg)', offset: 0.72 },
        { transform: 'translate(0,0) scale(1) rotateY(180deg)' }
      ], { duration: 760, easing: 'cubic-bezier(.3,.7,.3,1)', fill: 'forwards' }), 900);
    }
    box.classList.add('timing');
    const ok = $('.c-ok', box);
    if (ok) ok.focus({ preventScroll: true });
    const lim = mine && App.view.opts.timer ? App.view.opts.timer * 1000 : read;
    await waitCard(box, document.hidden ? 0 : lim);
    if (!reduced) await fin(c3.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 240, fill: 'forwards' }), 320);
    box.className = 'cardshow';
    box.innerHTML = '';
  }

  /* ================= argent ================= */
  function moneyAnchor(who) {
    if (V3.on && (who === 'bank' || who === 'pot')) return V3.anchor(who);
    if (who === 'bank') return $('.c-logo');
    if (who === 'pot') return $('#pot') && !$('#pot').hidden ? $('#pot') : $('.c-logo');
    const el = $(`.pl[data-pid="${who}"] .pl-cash`), box = $('#g-players');
    if (!el || !box) return $('.c-logo');
    // Plaque hors de la partie visible de la bande (elle défile sur téléphone) : les billets visent le bord le plus proche.
    return {
      getBoundingClientRect() {
        const r = el.getBoundingClientRect(), b = box.getBoundingClientRect();
        const left = Math.max(b.left, Math.min(b.right - r.width, r.left));
        return { left, right: left + r.width, top: r.top, bottom: r.bottom, width: r.width, height: r.height };
      }
    };
  }

  function flyMoney(from, to, amt) { flyBetween(moneyAnchor(from), moneyAnchor(to), amt); }
  // Billets qui volent d'un élément à l'autre (pions, joueurs, centre du plateau). « many » : une vraie pluie de billets.
  function flyBetween(A, B, amt, many) {
    if (!A || !B) return;
    const a = A.getBoundingClientRect(), b = B.getBoundingClientRect();
    const n = many ? Math.max(3, Math.min(9, Math.ceil(amt / 50))) : Math.max(1, Math.min(6, Math.ceil(amt / 150)));
    const den = billFor(many ? amt / n : amt), layer = $('#fx');
    for (let k = 0; k < n; k++) {
      const el = document.createElement('div');
      el.className = 'fly';
      el.innerHTML = billHTML(den);
      layer.appendChild(el);
      const x0 = a.left + a.width / 2 - 29, y0 = a.top + a.height / 2 - 16, x1 = b.left + b.width / 2 - 29, y1 = b.top + b.height / 2 - 16;
      const mx = (x0 + x1) / 2 + (Math.random() - 0.5) * 90, my = Math.min(y0, y1) - 50 - Math.random() * 50;
      const r0 = Math.random() * 40 - 20, r1 = Math.random() * 300 - 150;
      el.animate([
        { transform: `translate(${x0}px,${y0}px) rotate(${r0}deg) scale(.6)`, opacity: 0 },
        { transform: `translate(${mx}px,${my}px) rotate(${(r0 + r1) / 2}deg) scale(1)`, opacity: 1, offset: 0.45 },
        { transform: `translate(${x1}px,${y1}px) rotate(${r1}deg) scale(.5)`, opacity: 0.15 }
      ], { duration: 720 + k * 40, delay: k * 70, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'both' }).finished.then(() => el.remove(), () => el.remove());
    }
  }

  // Un titre de propriété qui change de main : la petite carte file d'un joueur à l'autre.
  function flyDeed(i, from, to) {
    const A = moneyAnchor(from), B = moneyAnchor(to);
    if (!A || !B || reduced || document.hidden) return;
    const a = A.getBoundingClientRect(), b = B.getBoundingClientRect(), el = document.createElement('div');
    el.className = 'fly fdeed';
    el.style.setProperty('--g', tileColor(T[i]));
    el.innerHTML = `<i></i><b>${esc(T[i].name)}</b>`;
    $('#fx').appendChild(el);
    const x0 = a.left + a.width / 2 - 48, y0 = a.top + a.height / 2 - 28, x1 = b.left + b.width / 2 - 48, y1 = b.top + b.height / 2 - 28, up = Math.max(y0, y1) + 130;
    el.animate([
      { transform: `translate(${x0}px,${y0}px) rotate(-14deg) scale(.4)`, opacity: 0 },
      { transform: `translate(${(x0 * 3 + x1) / 4}px,${up}px) rotate(-5deg) scale(1.1)`, opacity: 1, offset: 0.3 },
      { transform: `translate(${(x0 + x1 * 3) / 4}px,${up}px) rotate(5deg) scale(1.1)`, opacity: 1, offset: 0.72 },
      { transform: `translate(${x1}px,${y1}px) rotate(14deg) scale(.4)`, opacity: 0.2 }
    ], { duration: 1150 / (App.speed || 1), easing: 'cubic-bezier(.45,0,.3,1)', fill: 'both' }).finished.then(() => el.remove(), () => el.remove());
  }

  function floatText(anchor, text, cls) {
    if (!anchor) return;
    const r = anchor.getBoundingClientRect(), el = document.createElement('div');
    el.className = 'floaty ' + cls;
    el.textContent = text;
    el.style.left = r.left + r.width / 2 + 'px';
    el.style.top = r.top + 'px';
    $('#fx').appendChild(el);
    setTimeout(() => el.remove(), 1400);
  }

  function tweenCash(pid, from, to) {
    const el = $(`.pl[data-pid="${pid}"] .pl-cash`);
    if (!el) return;
    const bonus = $('.plus', el.parentNode); // l'argent bouge : la mention « Bonus » n'a plus de sens
    if (bonus) { bonus.className = 'none'; bonus.textContent = 'Aucun terrain'; }
    const t0 = performance.now(), dur = 600;
    const step = now => {
      const k = Math.min(1, (now - t0) / dur), v = Math.round(from + (to - from) * (1 - Math.pow(1 - k, 3)));
      el.textContent = fmt(v);
      if (k < 1 && el.isConnected) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  // Grosse étiquette « −120 € » au-dessus d'un pion (ou d'un autre élément).
  function bigMoney(anchor, text, label, cls) {
    if (!anchor) return;
    const r = anchor.getBoundingClientRect(), el = document.createElement('div');
    el.className = 'bigmoney ' + cls;
    el.innerHTML = `<b>${esc(text)}</b>${label ? `<small>${esc(label)}</small>` : ''}`;
    el.style.top = Math.round(r.top + r.height * 0.15) + 'px';
    $('#fx').appendChild(el);
    // centré sur le pion, mais jamais coupé par le bord de l'écran (pion dans un coin, sur téléphone)
    const half = el.offsetWidth / 2 + 6, x = r.left + r.width / 2;
    el.style.left = Math.round(Math.max(half, Math.min(innerWidth - half, x))) + 'px';
    setTimeout(() => el.remove(), 2300);
  }

  // Ce que l'on paie en tombant sur une case : la somme s'affiche sur le plateau et les billets filent au bénéficiaire.
  const PAY_LABEL = { rent: 'Loyer', tax: 'Taxe', card: 'Carte', jail: 'Caution', deal: 'Rachat', swap: 'Échange' };
  async function boardPay(e, payer, payee, before) {
    const A = App.pawnEls[payer.id];
    const B = payee ? App.pawnEls[payee.id] || moneyAnchor(payee.id) : moneyAnchor(e.to);
    if (e.why === 'rent' || e.why === 'tax') pulseTile(payer.pos);
    const to = payee ? ({ deal: 'à ', swap: 'avec ' }[e.why] || 'pour ') + payee.name : e.to === 'pot' ? 'pour la cagnotte' : 'pour la banque';
    bigMoney(A, '−' + fmt(e.amt), PAY_LABEL[e.why] + ' ' + to, 'minus');
    sfx('paper');
    tweenCash(payer.id, before[payer.id], payer.cash);
    renderWallet();
    await sleep(480);
    flyBetween(A, B, e.amt, true);
    await sleep(820);
    if (payee) {
      bigMoney(B, '+' + fmt(e.amt), '', 'plus');
      tweenCash(payee.id, before[payee.id], payee.cash);
      floatText(moneyAnchor(payee.id), '+' + fmt(e.amt), 'plus');
      sfx('coin');
      if (V3.on) V3.coins(payee.id);
      if (e.why === 'rent' && e.amt >= 100) { mood(payer, pick3(['😭', '😡', '💸', '😱']), 0.75); mood(payee, pick3(['😎', '🤑', '😂']), 0.5); }
    }
    await sleep(payee ? 900 : 450);
    if (payee && e.why === 'rent' && e.amt >= 250) tom('loyer', payer, payee); else if (payer.cash >= 0 && payer.cash < 50) tom('fauche', payer);
  }

  async function animPay(e, fast) {
    const v = App.view, P = id => E.playerById(v, id);
    const before = {};
    [e.from, e.to].forEach(w => { const p = P(w); if (p) before[w] = p.cash; });
    if (e.from === 'pot') v.pot -= e.amt; else if (P(e.from)) P(e.from).cash -= e.amt;
    if (e.to === 'pot') v.pot += e.amt; else if (P(e.to)) P(e.to).cash += e.amt;
    if (!fast && e.from === 'pot' && e.why === 'pot' && P(e.to) && App.pawnEls[e.to]) { await jackpot(e, P(e.to), before); return; }
    renderPot();
    if (fast) { renderPlayers(); renderWallet(); return; }
    const payer = P(e.from);
    // Les cartes « chaque joueur » font plusieurs petits paiements : on garde l'animation courte pour elles.
    if (payer && PAY_LABEL[e.why] && App.pawnEls[payer.id] && !(e.why === 'card' && P(e.to))) {
      floatText(moneyAnchor(payer.id), '−' + fmt(e.amt), 'minus');
      await boardPay(e, payer, P(e.to), before);
      return;
    }
    // Argent reçu de la banque (salaire, carte, cagnotte) : la somme apparaît aussi au-dessus du pion.
    const gainer = P(e.to);
    if (gainer && (e.from === 'bank' || e.from === 'pot') && App.pawnEls[gainer.id]) bigMoney(App.pawnEls[gainer.id], '+' + fmt(e.amt), '', 'plus small');
    flyMoney(e.from, e.to, e.amt);
    sfx(e.to !== 'bank' && e.to !== 'pot' && (e.from === 'bank' || e.from === 'pot') ? 'coin' : 'paper');
    [e.from, e.to].forEach(w => {
      const p = P(w);
      if (!p) return;
      tweenCash(w, before[w], p.cash);
      floatText(moneyAnchor(w), (w === e.to ? '+' : '−') + fmt(e.amt), w === e.to ? 'plus' : 'minus');
    });
    renderWallet();
    await sleep(520);
  }

  // La cagnotte remportée : fanfare, bandeau doré, pluie de billets de la cagnotte jusqu'au pion, confettis dorés.
  const GOLD = ['#f2b705', '#ffd75e', '#d4a63a', '#fff1b8', '#ffffff', '#3fb866'];
  async function jackpot(e, p, before) {
    const pawn = App.pawnEls[p.id];
    sfx('jackpot');
    pulseTile(p.pos);
    banner('Cagnotte !', 'gold', 2300);
    await sleep(380); // le roulement de timbales ; les billets partent avec la fanfare
    flyBetween(moneyAnchor('pot'), pawn, e.amt, true);
    renderPot();
    bigMoney(pawn, '+' + fmt(e.amt), 'Cagnotte', 'plus gold');
    confetti(60, GOLD);
    if (V3.on) V3.coins(p.id);
    mood(p, '🤑', 1);
    tweenCash(p.id, before[p.id], p.cash);
    floatText(moneyAnchor(p.id), '+' + fmt(e.amt), 'plus');
    renderWallet();
    await sleep(1700); tom('cagnotte', p);
  }

  /* ================= panneaux latéraux ================= */
  function isOnline(pid) {
    if (App.mode === 'local') return true;
    const p = App.view && E.playerById(App.view, pid);
    if (!p || p.ai || pid === App.myPid) return true;
    if (App.mode === 'host') return seenOn(pid);
    // Avant le premier battement de cœur de l'hôte, on ne sait rien : on suppose tout le monde en ligne.
    return !App.gotBeat || App.onlineSet.has(pid);
  }

  function renderPlayers() {
    const v = App.view, box = $('#g-players');
    if (!v || !box) return;
    const cur = v.phase === 'play' ? v.players[v.turn] : null;
    const plus = v.phase === 'play' && v.round === 1 ? E.orderBonus(v.opts.cash) : 0;
    box.innerHTML = v.players.map((p, k) => {
      const chips = ownedBy(v, p.id).map(i => {
        const o = v.own[i];
        return `<i class="chip${o.m ? ' m' : ''}" data-deed="${i}" style="--c:${tileColor(T[i])}" title="${esc(T[i].name)}${o.h ? ' · ' + (o.h === 5 ? 'hôtel' : o.h + ' maison' + (o.h > 1 ? 's' : '')) : ''}${o.m ? ' · hypothéqué' : ''}">${o.h ? (o.h === 5 ? 'H' : o.h) : ''}</i>`;
      }).join('');
      const tags = [], nc = p.cards.length;
      if (p.bot) tags.push(`<span class="tag bot${p.ai ? '' : ' sub'}" title="${p.ai ? 'Joueur bot' : 'Un bot joue à sa place'}" aria-label="${p.ai ? 'bot' : 'remplacé par un bot'}">${ICON.bot}</span>`); // une petite tête de robot : le nom garde la place
      if (App.mine.has(p.id) && App.mode !== 'local') tags.push('<span class="tag me">toi</span>');
      if (p.w) tags.push(`<span class="tag win" title="Parties gagnées à cette table">${Bilan.CUP}${p.w}</span>`);
      if (p.jail) tags.push('<span class="tag jail">' + M.W.jail + '</span>');
      if (nc) tags.push(`<span class="tag key" title="Carte « ${M.W.out} »${nc > 1 ? ' ×' + nc : ''}">${ICON.key}${nc > 1 ? '×' + nc : ''}</span>`);
      if (!p.out && !isOnline(p.id)) tags.push('<span class="tag off">absent</span>');
      const botBtn = App.mode === 'host' && p.id !== App.myPid && !p.out && v.phase === 'play' && !p.ai
        ? `<button class="mini" data-act="tobot" data-pid="${p.id}" title="${p.bot ? 'Rendre la main au joueur' : 'Confier ce joueur à un bot'}" aria-label="${p.bot ? 'Rendre la main' : 'Confier à un bot'}">${ICON.bot}</button>` : '';
      // Une plaque par joueur dans la barre du haut : le nom, l'argent en grand (en rouge quand il en reste peu), les terrains.
      return `<div class="pl${cur && cur.id === p.id ? ' cur' : ''}${p.out ? ' out' : ''}" data-pid="${p.id}" role="button" tabindex="0" aria-label="Fiche ${esc(M.de(p.name))}, ${fmt(p.cash)}" style="--c:${okColor(p.color)}">
        <div class="pl-pawn">${pawnPic(p.color, 'l' + p.id)}</div>
        <div class="pl-main"><div class="pl-name"><b title="${esc(p.name)}">${esc(p.name)}</b>${tags.join('')}${botBtn}</div>
        <div class="pl-cash${!p.out && p.cash < 100 ? ' low' : ''}${p.cash >= 1e4 ? ' xl' : ''}">${fmt(p.cash)}</div>
        <div class="pl-props">${p.out ? '<span class="gone">Faillite</span>' : chips || (plus && k && p.cash === v.opts.cash + k * plus ? `<span class="plus" title="Commencer est un avantage : chaque place suivante reçoit un bonus de départ">Bonus +${fmt(k * plus)}</span>` : '<span class="none">Aucun terrain</span>')}</div></div></div>`;
    }).join('');
    fitTopbar();
    // Quand la bande défile (téléphone, nombreux joueurs), la plaque du joueur dont c'est le tour vient au milieu.
    if (cur && cur.id !== App.plCur) {
      App.plCur = cur.id;
      const el = $(`.pl[data-pid="${cur.id}"]`, box);
      if (el && box.scrollWidth > box.clientWidth + 1) {
        const r = el.getBoundingClientRect(), b = box.getBoundingClientRect();
        box.scrollBy({ left: Math.round(r.left + r.width / 2 - (b.left + b.width / 2)), behavior: reduced ? 'auto' : 'smooth' });
      }
    }
  }

  // Les joueurs à côté des boutons s'il y a la place, sinon sur une seconde ligne ; le plateau suit tout seul (CSS).
  function fitTopbar() {
    const bar = $('.topbar'), box = $('#g-players');
    if (!bar || !box || !$('#game').classList.contains('on')) return;
    bar.classList.remove('rows');
    if (!narrow.matches && box.scrollWidth > box.clientWidth + 1) bar.classList.add('rows'); // sur téléphone, le CSS prévoit déjà la seconde ligne
    buildGarland();
  }

  function walletPlayer() {
    const v = App.view;
    if (!v || v.phase === 'lobby') return null;
    if (App.mode === 'local') {
      const cur = v.players[v.turn];
      if (cur && !cur.bot && !cur.out) { App.lastHuman = cur.id; return cur; }
      return App.lastHuman ? E.playerById(v, App.lastHuman) : v.players.find(p => !p.bot) || null;
    }
    return App.myPid ? E.playerById(v, App.myPid) : null;
  }

  function renderWallet() {
    const el = $('#g-wallet'), p = walletPlayer();
    if (!el) return;
    if (!p || p.out) { el.hidden = true; return; }
    el.hidden = false;
    const b = billsOf(p.cash);
    el.innerHTML = `<div class="w-head"><span>Portefeuille ${esc(M.de(p.name))}</span><b>${fmt(p.cash)}</b></div><div class="w-bills">${M.BILLS.filter(d => b[d]).map(d => {
      const n = Math.min(b[d], 5);
      let s = '';
      for (let k = 0; k < n; k++) s += billHTML(d, ` data-k="${k}"`).replace('style="', `style="top:${k * 3}px;left:${k * 1.5}px;`);
      return `<div class="stack" style="height:${32 + (n - 1) * 3}px">${s}<span class="cnt">×${b[d]}</span></div>`;
    }).join('') || '<span class="none">Plus un sou en poche…</span>'}</div>`;
  }

  function renderLog() {
    const v = App.view, el = $('#g-log');
    if (!el || !v) return;
    el.innerHTML = v.log.slice().reverse().map(m => `<p>${esc(m)}</p>`).join('');
  }
  function addLog(msg) {
    const el = $('#g-log');
    if (!el) return;
    const p = document.createElement('p');
    p.textContent = msg;
    p.className = 'new';
    el.prepend(p);
    while (el.children.length > 40) el.lastChild.remove();
  }

  function renderPot() {
    const v = App.view, el = $('#pot'), sub = $('#park-sub');
    if (!el || !v) return;
    const on = !!(v.opts && v.opts.jackpot);
    el.hidden = !on;
    if (on) el.innerHTML = `<span>Cagnotte</span><b>${fmt(v.pot || 0)}</b>`;
    if (V3.ready) V3.pot(v.pot || 0, on);
    if (V3.on && on) el.hidden = false;
    if (sub) sub.textContent = on ? 'Cagnotte : ' + fmt(v.pot || 0) : 'Pause gratuite';
  }

  function updateNet() {
    setLog(App.logOpen, true); // le libellé du bouton dépend du mode (pas de discussion sur un seul écran)
    const el = $('#g-net'), code = $('#g-code'), chatTab = $('[data-tab="chat"]');
    if (chatTab) {
      const off = App.mode === 'local';
      chatTab.hidden = off;
      if (off && chatTab.classList.contains('on')) $('[data-tab="log"]').click();
    }
    if (!el) return;
    if (App.mode === 'local' || !App.mode) { el.hidden = true; if (code) code.hidden = true; return; }
    el.hidden = false;
    if (code) { code.hidden = false; code.textContent = SALLE ? 'Inviter' : App.code; }
    let cls = 'ok', txt = 'En ligne';
    if (!App.link || !App.link.ok || App.hold) { cls = 'warn'; txt = 'Reconnexion…'; }
    else if (App.mode === 'client' && silence() > DELAY.lost) { cls = 'bad'; txt = 'Hôte absent'; }
    el.className = 'net ' + cls;
    el.textContent = txt;
  }

  /* ================= panneau d'actions ================= */
  function miniDeed(t) {
    const head = t.type === 'prop' ? `<i class="md-band" style="--g:${G[t.g].color}"></i>` : (ICON[t.icon] ? `<i class="md-ic">${ICON[t.icon]}</i>` : '');
    const line = t.type === 'prop' ? `Loyer ${fmt(t.rent[0])} · avec hôtel ${fmt(t.rent[5])}` : t.type === 'rail' ? `Loyer ${fmt(M.RAIL_RENT[0])} à ${fmt(M.RAIL_RENT[3])}` : `Loyer ${M.UTIL_MULT[0]} × les dés`;
    return `${head}<i class="o-ill">${M.artSVG(t.i)}</i><span class="md-t"><b>${esc(t.name)}</b><small>${line}</small></span>`;
  }

  const DIE_IC = '<svg class="die-ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="5" fill="#fffaf0" stroke="#7a4c08" stroke-width="1.4"/><g fill="#3a2300"><circle cx="7.4" cy="7.4" r="2"/><circle cx="16.6" cy="16.6" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="16.6" cy="7.4" r="2"/><circle cx="7.4" cy="16.6" r="2"/></g></svg>';
  /* ---------- le moment de la partie : lumière du décor et heure affichée ---------- */
  const TIME_IC = {
    sun: '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="3.2" fill="currentColor"/><path d="M8 .9v2M8 13.100v2M.9 8h2M13.100 8h2M3 3l1.400 1.400M11.600 11.600 13 13M13 3l-1.400 1.400M4.400 11.600 3 13" stroke="currentColor" stroke-width="1.600" stroke-linecap="round"/></svg>',
    moon: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M13.600 10.300A6.200 6.200 0 0 1 5.700 2.400a6.200 6.200 0 1 0 7.900 7.900z" fill="currentColor"/></svg>',
    glass: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.500 1.500h9M3.500 14.500h9M4.500 1.500c0 4 3.500 4.500 3.500 6.500s-3.500 2.500-3.500 6.500M11.500 1.500c0 4-3.500 4.500-3.500 6.500s3.500 2.500 3.500 6.500" fill="none" stroke="currentColor" stroke-width="1.500" stroke-linecap="round"/><path d="M5.600 13.700h4.800L8 10.600z" fill="currentColor"/></svg>',
    clap: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 7h12v7H2z" fill="currentColor"/><path d="M2 5.800 13.400 2.500" stroke="currentColor" stroke-width="2.200"/><path d="m4.700 3.700 1.300 2M8 2.800l1.300 2M11.300 1.900l1.300 2" stroke="#fff" stroke-width="1"/></svg>'
  };
  // Avancée de la partie, de 0 à 1 (sans limite de tours, une journée en dure 24). À l'accueil, le décor suit l'heure qu'il est vraiment.
  function dayOf(v) {
    if (!v || v.phase === 'lobby') { const d = new Date(); return ((d.getHours() * 60 + d.getMinutes()) / 1440 + 1 / 3) % 1; }
    const lim = (v.opts && v.opts.limit) || 0, r = v.round - 1 + (v.phase === 'play' ? v.turn / Math.max(1, v.players.length) : 0);
    return lim ? Math.min(1, r / lim) : (r % 24) / 24;
  }
  function showDay() {
    const p = dayOf($('#game').classList.contains('on') ? App.view : null), K = M.THEME.sky, el = $('#tod');
    if (V3.time) V3.time(p);
    if (!K || !el) return;
    let i = 0; while (i < K.length - 2 && p >= K[i + 1][0]) i++;
    const a = K[i], b = K[i + 1], k = Math.min(1, Math.max(0, (p - a[0]) / (b[0] - a[0]))), m = j => a[j] + (b[j] - a[j]) * k, f = m(4), w = (a[4] * (1 - k) + b[4] * k) || 1;
    // on mélange les couleurs selon leur force : un décor sans teinte n'assombrit pas la suivante
    const c = j => Math.round((a[j] * a[4] * (1 - k) + b[j] * b[4] * k) / w);
    el.style.setProperty('--tod', `rgba(${c(1)}, ${c(2)}, ${c(3)}, ${f.toFixed(3)})`);
  }
  function renderControls() {
    const v = App.view, el = $('#panel');
    if (!el || !v || v.phase === 'lobby') return;
    if (v.phase === 'over') {
      const w = E.playerById(v, v.winner);
      if (w) el.style.setProperty('--neon', okColor(w.color)); else el.style.removeProperty('--neon');
      el.innerHTML = `<div class="who${w ? ' neon' : ''}">${w ? pawnMini(w) + `<span>${esc(w.name)} remporte la partie !</span>` : '<span>Partie terminée</span>'}</div><div class="row">${App.mode !== 'client' ? '<button class="btn" data-act="rematch">Rejouer</button>' : ''}<button class="btn ghost" data-act="showover">Classement</button><button class="btn ghost" data-act="leave">Quitter</button></div>`;
      return;
    }
    const p = v.players[v.turn];
    if (!p) return;
    const mine = App.mine.has(p.id) && !p.bot, idle = !App.busy && !App.pending && !cutOff(), name = esc(p.name);
    const lim = v.opts && v.opts.limit, last = lim && v.round >= lim;
    const [tic, ttx, tti] = M.THEME.clock(dayOf(v), v.round, v.turn);
    let h = `<div class="ptop"><div class="hr" title="${esc(tti)}">${TIME_IC[tic]}<span>${esc(ttx)}</span></div><div class="who neon"${neonDelay(p)}>${pawnMini(p)}<span>${mine ? (App.mode === 'local' ? `${Au(name)}&nbsp;de&nbsp;jouer` : 'À toi de jouer !') : `Au tour ${M.de(name)}`}</span></div>`;
    h += `<div class="rnd${last ? ' last' : ''}" title="${lim ? 'À la fin du dernier tour, la plus grosse fortune gagne' : 'Partie jusqu\'à la faillite'}">${last ? 'Dernier tour' : 'Tour ' + v.round + (lim ? ' / ' + lim : '')}</div></div>`;
    el.style.setProperty('--neon', okColor(p.color));
    h += clockBar(v) + notice(v);
    if (v.deal || v.trade) {
      h += v.deal ? dealPanel(v, v.deal, idle) : tradePanel(v, v.trade, idle);
    } else if (!mine) {
      h += `<div class="sub">${p.bot ? (p.ai ? 'Le bot réfléchit…' : 'Un bot joue à sa place…') : !isOnline(p.id) ? 'Il est absent : un bot va jouer à sa place.' : 'En attente de son action…'}</div>` + wakeBtn(v) + (App.mine.size ? Aides.tip(v, { v3: V3.on, touch, online: App.mode !== 'local', trade: !!v.opts.trade, shake: canMove && !App.shakeOn, auto: App.autoEnd }) : '');
    } else {
      const B = (k, label, cls, dis) => `<button class="btn ${cls || ''}" data-act="${k}"${dis || !idle ? ' disabled' : ''}>${label}</button>`;
      const swap = v.opts.trade && E.TRADE_STEPS.includes(v.step) && v.players.some(q => !q.out && ownedBy(v, q.id).length) ? B('trade', SWAP_IC + 'Échanger', 'ghost', v.offers >= E.MAX_OFFERS) : '';
      const mg = (ownedBy(v, p.id).length ? B('manage', 'Mes propriétés', 'ghost') : '') + swap;
      switch (v.step) {
        case 'roll':
          h += herePanel(v, p, idle) + visitPanel(v, p, idle);
          h += `<div class="row">${B('roll', DIE_IC + 'Lancer les dés', 'big')}${mg}</div>`;
          if (v.dbl > 0) h += '<div class="sub">Double ! Relance les dés.</div>';
          break;
        case 'jail':
          h += `<div class="sub">Tu es ${M.W.to} : essai ${p.jt + 1} sur 3.</div><div class="row">${B('rollJail', 'Tenter un double', 'big')}${B('payJail', 'Payer ' + fmt(M.JAIL_FINE), '', p.cash < M.JAIL_FINE)}${p.cards.length ? B('useCard', 'Utiliser ma carte', 'green') : ''}${mg}</div>`;
          break;
        case 'buy': {
          const t = T[v.pend.tile], can = p.cash >= t.price;
          h += `<button class="offer" data-deed="${t.i}" title="Voir le titre de propriété">${miniDeed(t)}</button><!--bh--><div class="row">${B('buy', 'Acheter ' + fmt(t.price), 'big green', !can)}${B('pass', 'Ne pas acheter', 'ghost')}${mg}</div>`;
          h = h.replace('<!--bh-->', can ? Aides.buyHint(v, p, t) : '');
          if (!can) h += `<div class="sub warn">Il te manque ${fmt(t.price - p.cash)} : hypothèque un terrain pour acheter.</div>`;
          break;
        }
        case 'debt': {
          const d = v.pend, miss = Math.max(0, d.amt - p.cash);
          h += `<div class="sub warn">Tu dois ${fmt(d.amt)} ${esc(d.label || '')}. ${miss ? 'Il te manque ' + fmt(miss) + '.' : 'Tu as assez, règle ta dette.'}</div><div class="row">${B('payDebt', 'Payer ' + fmt(d.amt), 'big', miss > 0)}${B('manage', 'Vendre / hypothéquer', 'ghost')}${swap}${B('bankrupt', 'Faire faillite', 'danger')}</div>`;
          if (E.liquidity(v, p.id) < d.amt) h += '<div class="sub">Même en vendant tout, tu ne pourras pas payer.</div>';
          break;
        }
        case 'end':
          h += herePanel(v, p, idle) + visitPanel(v, p, idle);
          h += `<div class="row">${B('end', 'Terminer mon tour', 'big' + autoEnd(v, p, idle))}${mg}</div>`;
          break;
      }
    }
    el.innerHTML = h;
    fitPanel(); room3d();
  }

  /* --- ce que le panneau dit de plus en ligne : coupure, relève de l'hôte, bot qui joue pour moi, spectateur --- */
  const cutOff = () => App.mode === 'host' ? App.hold : App.mode === 'client' && (!App.link || !App.link.ok || App.takeIn != null);
  function notice(v) {
    if (App.mode === 'local' || !App.mode) return '';
    if (!App.link || !App.link.ok || App.hold) {
      return '<div class="notice warn"><span class="spinner"></span><span>Connexion perdue : on se reconnecte…</span></div>';
    }
    if (App.takeIn != null) {
      return `<div class="notice warn"><span class="spinner"></span><span>L'hôte ne répond plus. ${App.takeIn ? `La partie reprend dans ${App.takeIn} s` : 'Un joueur prend la suite'}…</span></div>`;
    }
    const me = App.myPid ? E.playerById(v, App.myPid) : null;
    if (me && me.bot && !me.ai && !me.out) return '<div class="notice"><span>Un bot joue à ta place.</span><button class="btn small green" data-act="handback">Reprendre la main</button></div>';
    if (!me && App.mode === 'client') {
      const free = v.players.filter(p => p.ai && !p.out);
      return '<div class="notice"><span>Tu regardes la partie.' + (free.length ? ' Prends la place d\'un bot :' : '') + '</span>' +
        (free.length ? '<div class="seats">' + free.map(p => `<button class="btn small ghost" data-act="seat" data-pid="${p.id}">${pawnMini(p)}${esc(p.name)}</button>`).join('') + '</div>' : '') + '</div>';
    }
    return '';
  }
  // Un joueur (humain, en ligne) se fait attendre : on peut faire sonner son appareil.
  const WAKE_AFTER = 12000;
  function lateFriend(v) {
    const p = App.mode !== 'local' ? awaited(v) : null;
    return p && !p.bot && !App.mine.has(p.id) && isOnline(p.id) && App.clock && Date.now() - App.clock.t > WAKE_AFTER ? p : null;
  }
  function wakeBtn(v) {
    const p = lateFriend(v);
    if (!p) return '';
    const done = Date.now() - (App.wokeAt || 0) < 10000;
    return `<div class="row"><button class="btn small ghost" data-act="wake" data-pid="${p.id}"${done ? ' disabled' : ''}>${done ? '⏰ Ça sonne chez ' + esc(p.name) + '…' : '⏰ Réveiller ' + esc(p.name)}</button></div>`;
  }
  // Barre du chrono : elle se vide jusqu'à la fin du temps. Redessinée en cours de route, elle reprend où elle en était.
  function clockBar(v) {
    const left = timeLeft(v), lim = v.opts.timer;
    if (left == null || App.busy) return '';
    return `<div class="clock" style="--d:${lim}s;--ig:${(left - lim).toFixed(2)}s" title="Temps pour jouer : ${lim} s"><i></i></div>`;
  }

  // Néon du joueur dont c'est le tour : il « s'allume » quand le tour change. Le panneau est souvent redessiné,
  // alors on reprend l'animation où elle en était au lieu de la relancer.
  const NEON_MS = 1100;
  function neonDelay(p) {
    if (App.neonPid !== p.id) { App.neonPid = p.id; App.neonT = Date.now(); }
    const dt = Date.now() - (App.neonT || 0);
    return dt < NEON_MS && !reduced ? ` data-ignite style="--ig:-${dt}ms"` : '';
  }

  // Arrêté sur le terrain d'un autre joueur : on peut lui proposer de nous le vendre, à prix fixe.
  function visitPanel(v, p, idle) {
    const i = v.stay, o = i != null && v.own ? v.own[i] : null;
    if (!o || !o.o || o.o === p.id || p.pos !== i) return '';
    const owner = E.playerById(v, o.o), t = T[i];
    if (!owner || owner.out) return '';
    const err = E.dealErr(v, p.id, i);
    const head = `<div class="rachat"><div class="rachat-t">Tu es sur <b>${esc(t.name)}</b>, chez <b>${esc(owner.name)}</b>${o.m ? ' (hypothéqué)' : ''}.</div>`;
    if (err) return head + `<small class="rachat-err">${esc(err)}</small></div>`;
    return head + `<button class="btn green" data-act="propose" data-tile="${i}"${idle ? '' : ' disabled'}>Le racheter · ${fmt(E.dealPrice(i))}</button>` +
      `<small class="rachat-k">Prix fixe : une fois et demie son prix d'achat (${fmt(t.price)}). ${esc(owner.name)} accepte ou refuse.</small></div>`;
  }

  // Offre de rachat en cours, vue par l'acheteur, le vendeur ou les autres joueurs.
  function dealPanel(v, d, idle) {
    const from = E.playerById(v, d.from), to = E.playerById(v, d.to), t = T[d.tile];
    if (!from || !to || !t) return '';
    const forMe = App.mine.has(to.id) && !to.bot, byMe = App.mine.has(from.id) && !from.bot, dis = idle ? '' : ' disabled';
    let h = `<button class="offer" data-deed="${t.i}" title="Voir le titre de propriété">${miniDeed(t)}</button>`;
    if (forMe) {
      h += `<div class="sub deal-q"><b>${esc(from.name)}</b> ${App.mode === 'local' ? `veut racheter ce terrain ${M.au(to.name, gras)}` : 'veut te racheter ce terrain'} pour <b>${fmt(d.price)}</b> (prix fixe ; acheté ${fmt(t.price)}).</div>` +
        `<div class="row"><button class="btn green" data-act="dealYes"${dis}>Accepter · +${fmt(d.price)}</button><button class="btn ghost" data-act="dealNo"${dis}>Refuser</button>` +
        (byMe ? `<button class="btn ghost" data-act="dealCancel"${dis}>Retirer l'offre</button>` : '') + '</div>';
    } else if (byMe) {
      h += `<div class="sub">Offre envoyée ${M.au(to.name, gras)} : <b>${fmt(d.price)}</b>. ${to.bot ? 'Le bot réfléchit…' : 'En attente de sa réponse…'}</div>` +
        `<div class="row"><button class="btn ghost" data-act="dealCancel"${dis}>Retirer l'offre</button></div>` + wakeBtn(v);
    } else {
      h += `<div class="sub"><b>${esc(from.name)}</b> veut racheter ce terrain ${M.au(to.name, gras)} pour <b>${fmt(d.price)}</b>.</div>` + wakeBtn(v);
    }
    return h;
  }

  /* ================= échanges de terrains (option de la salle d'attente) ================= */
  const SWAP_IC = '<svg class="swap-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8h15M15 4l4 4-4 4M20 16H5M9 12l-4 4 4 4"/></svg>';
  // Un point par terrain du groupe, à la couleur de son propriétaire : on voit d'un coup d'œil qui tient quoi.
  function groupDots(v, i) {
    const t = T[i];
    if (t.type !== 'prop' || !v.own) return '';
    return '<span class="gd">' + E.GROUP_TILES[t.g].map(k => {
      const o = v.own[k].o ? E.playerById(v, v.own[k].o) : null;
      return `<i class="${k === i ? 'me' : ''}${o ? ' on' : ''}"${o ? ` style="--o:${okColor(o.color)}"` : ''} title="${esc(T[k].name)} : ${o ? esc(o.name) : 'libre'}"></i>`;
    }).join('') + '</span>';
  }
  // Les groupes qu'un échange complète ou casse.
  function tradeNews(v, d, me) {
    const now = i => v.own[i].o, then = i => (d.give.includes(i) ? d.to : d.get.includes(i) ? d.from : now(i)), out = [];
    E.GROUP_TILES.forEach((gt, g) => [d.from, d.to].forEach(pid => {
      const had = gt.every(i => now(i) === pid), has = gt.every(i => then(i) === pid), p = E.playerById(v, pid);
      if (had === has || !p) return;
      const who = pid === me ? 'pour toi' : 'pour ' + esc(p.name), dot = `<i style="--g:${G[g].color}"></i>`;
      out.push(`<li class="${(pid === me) === has ? 'up' : 'down'}">${dot}<span>${has ? 'Groupe complet' : 'Groupe cassé'} ${who} : <b>${esc(G[g].name)}</b></span></li>`);
    }));
    return out.length ? `<ul class="tr-news">${out.join('')}</ul>` : '';
  }
  // L'avis du jeu : à qui l'échange profite le plus. Une aide, pas une règle.
  function tradeMeter(v, d, me) {
    const g = M.Bot.tradeGains(v, d), mine = me === d.to ? g.to : g.from, his = me === d.to ? g.from : g.to, him = esc((E.playerById(v, me === d.to ? d.from : d.to) || {}).name);
    const k = Math.max(-1, Math.min(1, (mine - his) / (Math.abs(mine) + Math.abs(his) + 80)));
    const say = mine < -20 && his < 15 ? 'Personne n\'y gagne vraiment.' : mine < -20 ? `Tu y perds, ${him} y gagne.` : his < 15 ? `${him} n'y gagne rien : il y a peu de chances que ça passe.`
      : mine > his * 2.6 ? `Très bon pour toi, bien moins pour ${him}.` : his > mine * 2.6 ? `Bien meilleur pour ${him} que pour toi.` : 'Équilibré : tout le monde y gagne.';
    return `<div class="tr-meter"><div class="tr-bar" aria-hidden="true"><i style="left:${(50 + k * 44).toFixed(1)}%"></i></div><div class="tr-ends"><span>${him}</span><span>toi</span></div><small>${say}</small></div>`;
  }
  const cashLine = n => (n > 0 ? `<div class="tm cash"><span>+ ${fmt(n)}</span></div>` : '');
  // Un terrain dans un résumé d'échange (on peut l'ouvrir pour lire sa carte).
  const tradeMini = (v, i) => `<button class="tm" data-deed="${i}" style="--g:${tileColor(T[i])}" title="Voir le titre de propriété"><i></i><span>${esc(T[i].name)}${v.own[i].m ? ' <em>hypothéqué</em>' : ''}</span></button>`;
  const tradeSide = (v, title, tiles, cash) => `<div class="tr-side"><small>${title}</small>${tiles.map(i => tradeMini(v, i)).join('')}${cashLine(cash)}</div>`;
  function tradeSum(v, d, me) { // me : celui qui lit (ses gains à droite)
    const a = E.playerById(v, d.from), b = E.playerById(v, d.to), f = me === d.to;
    const L = f ? ['Tu donnes', d.get, -d.cash] : [me ? 'Tu donnes' : esc(a.name) + ' donne', d.give, d.cash];
    const Q = f ? ['Tu reçois', d.give, d.cash] : [me ? 'Tu reçois' : esc(b.name) + ' donne', d.get, -d.cash];
    return `<div class="tr-sum">${tradeSide(v, ...L)}<span class="tr-x">${SWAP_IC}</span>${tradeSide(v, ...Q)}</div>`;
  }

  function tradePanel(v, d, idle) {
    const from = E.playerById(v, d.from), to = E.playerById(v, d.to);
    if (!from || !to) return '';
    const forMe = App.mine.has(to.id) && !to.bot, byMe = App.mine.has(from.id) && !from.bot, dis = idle ? '' : ' disabled';
    if (forMe) {
      return `<div class="sub deal-q"><b>${esc(from.name)}</b> ${App.mode === 'local' ? `propose un échange ${M.au(to.name, gras)}` : 'te propose un échange'}.</div>` + tradeSum(v, d, App.mode === 'local' ? null : to.id) +
        `<div class="row"><button class="btn green" data-act="tradeYes"${dis}>Accepter</button><button class="btn ghost" data-act="tradeNo"${dis}>Refuser</button><button class="btn ghost" data-act="tr-see">Détails</button>` +
        (byMe ? `<button class="btn ghost" data-act="tradeCancel"${dis}>Retirer l'offre</button>` : '') + '</div>';
    }
    return `<div class="sub">${byMe ? `Échange proposé ${M.au(to.name, gras)}. ${to.bot ? 'Le bot réfléchit…' : 'En attente de sa réponse…'}` : `<b>${esc(from.name)}</b> propose un échange ${M.au(to.name, gras)}.`}</div>` + tradeSum(v, d, byMe ? from.id : null) +
      (byMe ? `<div class="row"><button class="btn ghost" data-act="tradeCancel"${dis}>Retirer l'offre</button></div>` : '') + wakeBtn(v);
  }

  // Fenêtre de celui à qui on propose un échange.
  function offerHTML() {
    const v = App.view, d = v && v.trade, from = d && E.playerById(v, d.from), to = d && E.playerById(v, d.to);
    if (!from || !to) return "<h2>Proposition d'échange</h2><p>Cette proposition n'est plus d'actualité.</p>";
    const forMe = App.mine.has(to.id) && !to.bot, dis = !App.busy && !App.pending ? '' : ' disabled';
    return `<h2>${App.mode === 'local' ? `${esc(to.name)}, un échange ?` : 'On te propose un échange'}</h2><div class="tr-by">${pawnMini(from)}<span><b>${esc(from.name)}</b> te propose :</span></div>` + tradeSum(v, d, to.id) + tradeNews(v, d, to.id) + tradeMeter(v, d, to.id) +
      (forMe ? `<div class="row"><button class="btn green big" data-act="tradeYes"${dis}>Accepter</button><button class="btn ghost" data-act="tradeNo"${dis}>Refuser</button></div>` : '');
  }

  // Fenêtre où l'on compose son offre. App.tr : l'échange en préparation, vu par le joueur dont c'est le tour.
  function openTrade(pid, tile) {
    const v = App.view, p = v && v.phase === 'play' ? v.players[v.turn] : null;
    if (!p || !App.mine.has(p.id) || p.bot || !v.opts.trade) return;
    const L = v.players.filter(q => !q.out && q.id !== p.id), rich = L.slice().sort((a, b) => ownedBy(v, b.id).length - ownedBy(v, a.id).length)[0];
    const to = L.some(q => q.id === pid) ? pid : App.tr && L.some(q => q.id === App.tr.to) && ownedBy(v, App.tr.to).length ? App.tr.to : rich && rich.id;
    if (!to) return;
    App.tr = { from: p.id, to, give: [], get: tile != null && v.own[tile].o === to ? [tile] : [], cash: 0, idea: 0 };
    openModal('trade');
  }
  function tradeCard(v, i, side, on) {
    const t = T[i], o = v.own[i];
    return `<button class="sw-c${on ? ' on' : ''}" data-act="tr-tile" data-side="${side}" data-tile="${i}" aria-pressed="${!!on}"${o.h ? ' disabled title="Construit : il faut d\'abord vendre les bâtiments"' : ''} style="--g:${tileColor(t)}"><i></i><span><b>${esc(t.name)}</b><small>${o.h ? 'construit' : fmt(t.price)}${o.m ? ' · hypothéqué' : ''}</small>${groupDots(v, i)}</span></button>`;
  }
  function tradeHTML() {
    const v = App.view, p = v && v.phase === 'play' ? v.players[v.turn] : null, d = App.tr, q = d && E.playerById(v, d.to);
    if (!p || !d || !q || d.from !== p.id || v.trade) return '<h2>Échanger des terrains</h2><p>Tu pourras proposer un échange pendant ton tour.</p>';
    const L = v.players.filter(x => !x.out && x.id !== p.id), any = d.give.length || d.get.length;
    const col = (who, side, title, none) => {
      const own = ownedBy(v, who.id);
      return `<div class="tr-col"><h3>${title}</h3>${own.length ? own.map(i => tradeCard(v, i, side, d[side].includes(i))).join('') : `<p class="empty">${none}</p>`}</div>`;
    };
    const err = E.tradeErr(v, p.id, d), busy = App.busy || App.pending, dis = busy ? ' disabled' : '';
    const purse = (side, who) => {
      const n = Math.max(0, side === 'give' ? d.cash : -d.cash), b = (k, off) => `<button class="tr-b" data-act="tr-cash" data-side="${side}" data-n="${k}"${off ? ' disabled' : ''} aria-label="${k > 0 ? 'Plus' : 'Moins'} d'argent">${k > 0 ? '+' : '−'}</button>`;
      return `<div class="tr-purse${n ? ' on' : ''}">${b(-1, !n)}<span><small>${side === 'give' ? 'Tu ajoutes' : 'Tu reçois'}</small><b>${fmt(n)}</b></span>${b(1, n >= who.cash)}</div>`;
    };
    return `<h2>Échanger des terrains</h2><div class="tr-who" role="group" aria-label="Avec qui ?">` + L.map(x => `<button class="tr-p${x.id === d.to ? ' on' : ''}" data-act="tr-who" data-pid="${x.id}" aria-pressed="${x.id === d.to}" style="--c:${okColor(x.color)}">${pawnMini(x)}<span><b>${esc(x.name)}</b><small>${fmt(x.cash)}</small></span></button>`).join('') + '</div>' +
      `<div class="tr-cols">${col(p, 'give', 'Tu donnes', 'Tu n\'as encore aucun terrain.')}${col(q, 'get', 'Tu reçois', esc(q.name) + ' n\'a aucun terrain.')}</div>` +
      `<div class="tr-foot"><div class="tr-cash">${purse('give', p)}${purse('get', q)}</div>` +
      (any ? tradeNews(v, d, p.id) + tradeMeter(v, d, p.id) : '<p class="tr-tip">Touche les terrains à donner et à recevoir, puis ajoute de l\'argent si besoin.</p>') +
      `<div class="row"><button class="btn green big" data-act="tr-send"${err || busy ? ' disabled' : ''}>Proposer ${esc(M.au(q.name))}</button>` +
      `<button class="btn ghost" data-act="tr-fair"${any ? '' : ' disabled'}${dis}>Équilibrer</button><button class="btn ghost" data-act="tr-idea"${dis}>Une idée ?</button></div>` +
      (any && err ? `<small class="here-err">${esc(err)}</small>` : '') + '</div>';
  }
  function editTrade(k, d) {
    const t = App.tr, v = App.view, p = t && E.playerById(v, t.from);
    if (!t || !p) return;
    if (k === 'tr-who') { if (t.to !== d.pid) Object.assign(t, { to: d.pid, get: [], cash: Math.max(0, t.cash) }); }
    else if (k === 'tr-tile') { const L = t[d.side], i = +d.tile, n = L.indexOf(i); if (n < 0) L.push(i); else L.splice(n, 1); }
    else if (k === 'tr-cash') { // par 10, puis par 50, puis par 100 : on arrive vite à la somme voulue
      const give = d.side === 'give', max = (give ? p : E.playerById(v, t.to)).cash, n = Math.max(0, give ? t.cash : -t.cash), up = +d.n > 0;
      const st = (up ? n < 100 : n <= 100) ? 10 : (up ? n < 500 : n <= 500) ? 50 : 100, x = Math.max(0, Math.min(max, up ? Math.floor(n / st) * st + st : Math.ceil(n / st) * st - st));
      t.cash = x ? (give ? x : -x) : 0;
    }
    else if (k === 'tr-fair') t.cash = M.Bot.balance(v, t);
    else if (k === 'tr-idea') { // les meilleurs échanges que voit le jeu, l'un après l'autre
      const L = M.Bot.seekTrades(v, p.id);
      if (!L.length) { toast('Pas d\'idée pour l\'instant : personne n\'a encore un terrain qui t\'avance vraiment.'); return; }
      const x = L[t.idea++ % L.length];
      Object.assign(t, { to: x.to, give: x.give.slice(), get: x.get.slice(), cash: x.cash });
    }
    sfx('pop');
    renderModal();
  }

  // Arrêté sur son propre terrain : on peut y construire tout de suite.
  // Fin de tour automatique (au choix, dans le menu) : rien à construire ni à racheter, le tour se termine seul après un instant.
  function autoEnd(v, p, idle) {
    const key = v.gid + ':' + v.seq, on = App.autoEnd && idle && !herePanel(v, p, idle) && !visitPanel(v, p, idle) && !ownedBy(v, p.id).some(i => T[i].type === 'prop' && !E.buildErr(v, p.id, i));
    if (!on) return '';
    if (App.aeK !== key) {
      App.aeK = key; clearTimeout(App.aeT);
      const go = () => {
        const w = App.view; if (App.aeK !== key || !w || w.seq !== v.seq || w.step !== 'end') return;
        if (App.modalKind || App.busy || App.pending) { App.aeT = setTimeout(go, 900); return; } // il regarde quelque chose : on attend
        App.do({ k: 'end' });
      };
      App.aeT = setTimeout(go, 2200);
    }
    return ' auto';
  }
  function herePanel(v, p, idle) {
    const i = v.stay, o = i != null && v.own ? v.own[i] : null;
    if (!o || o.o !== p.id || p.pos !== i || o.h >= 5) return '';
    const t = T[i], err = E.buildErr(v, p.id, i);
    const now = o.h ? ` (${o.h} maison${o.h > 1 ? 's' : ''})` : '';
    return `<div class="here"><div class="here-t">Tu es sur ton terrain <b>${esc(t.name)}</b>${now} : tu peux y construire.</div>` +
      `<button class="btn green" data-act="build" data-tile="${i}"${err || !idle ? ' disabled' : ''}>${o.h === 4 ? 'Construire un hôtel' : 'Construire une maison'} · ${fmt(G[t.g].house)}</button>` +
      (err ? `<small class="here-err">${esc(err)}</small>` : '') + '</div>';
  }

  /* ================= fenêtres ================= */
  // Ligne du barème qui s'applique en ce moment (terrain possédé, non hypothéqué) : -1 s'il n'y en a pas.
  function rentRow(v, i) {
    const t = T[i], o = v && v.own ? v.own[i] : null;
    if (!o || !o.o || o.m || v.phase === 'lobby') return -1;
    if (t.type === 'prop') return o.h ? o.h + 1 : E.ownsGroup(v, o.o, t.g) ? 1 : 0;
    const n = E.OWNABLE.filter(k => T[k].type === t.type && v.own[k].o === o.o).length;
    return t.type === 'rail' ? n - 1 : n >= 2 ? 1 : 0;
  }

  function deedHTML(i) {
    const t = T[i], v = App.view, o = v && v.own ? v.own[i] : null, now = rentRow(v, i);
    // Barème des loyers : la ligne en vigueur est en gras, avec une étiquette « actuel ».
    const rows = list => '<table class="rents">' + list.map(([label, val], k) => k === now
      ? `<tr class="cur"><td>${label}<em>actuel</em></td><td>${val}</td></tr>`
      : `<tr><td>${label}</td><td>${val}</td></tr>`).join('') + '</table>';
    let head, body;
    if (t.type === 'prop') {
      const r = t.rent, hc = G[t.g].house;
      head = `<div class="d-head" style="--g:${G[t.g].color}"><small>Titre de propriété · ${esc(G[t.g].name)}</small><h3>${esc(t.name)}</h3></div>`;
      body = rows([['Terrain nu', fmt(r[0])], ['Avec tout le groupe', fmt(r[0] * 2)], ...[1, 2, 3, 4].map(k => [`Avec ${k} maison${k > 1 ? 's' : ''}`, fmt(r[k])]), ['Avec un hôtel', fmt(r[5])]]) +
        `<p class="d-note">Prix ${fmt(t.price)} · maison ${fmt(hc)} · hôtel ${fmt(hc)} + 4 maisons<br>Hypothèque ${fmt(t.price / 2)} · levée ${fmt(E.unmortCost(t))}</p>`;
    } else if (t.type === 'rail') {
      head = `<div class="d-head plain">${ICON[t.icon] ? `<div class="d-ic">${ICON[t.icon]}</div>` : ''}<h3>${esc(t.name)}</h3></div>`;
      body = rows(M.RAIL_RENT.map((r, k) => [`${k + 1} ${M.W.rail[k ? 1 : 0]} possédé${M.W.rail[2]}${k ? 's' : ''}`, fmt(r)])) + `<p class="d-note">Prix ${fmt(t.price)} · hypothèque ${fmt(t.price / 2)}</p>`;
    } else {
      head = `<div class="d-head plain">${ICON[t.icon] ? `<div class="d-ic">${ICON[t.icon]}</div>` : ''}<h3>${esc(t.name)}</h3></div>`;
      body = rows([['Une seule de ces deux cases', `${M.UTIL_MULT[0]} × les dés`], [M.W.utils2, `${M.UTIL_MULT[1]} × les dés`]]) +
        `<p class="d-note">Le loyer dépend du total des dés.<br>Prix ${fmt(t.price)} · hypothèque ${fmt(t.price / 2)}</p>`;
    }
    let foot = '';
    if (o && v.phase !== 'lobby') {
      const owner = o.o ? E.playerById(v, o.o) : null;
      const state = owner ? `${pawnMini(owner)}<span>${Au(owner.name, gras)}${o.h ? ' · ' + (o.h === 5 ? 'un hôtel' : o.h + ' maison' + (o.h > 1 ? 's' : '')) : ''}${o.m ? ' · hypothéqué, pas de loyer' : ''}</span>` : '<span>Encore à la banque</span>';
      foot = `<div class="d-own">${state}</div>`;
      const cur = v.phase === 'play' ? v.players[v.turn] : null;
      if (owner && cur && cur.id === owner.id && App.mine.has(owner.id) && !owner.bot) {
        foot += `<div class="d-acts">${manageButtons(v, owner, i)}</div>`;
        if (t.type === 'prop' && o.h < 5 && !E.ownsGroup(v, owner.id, t.g) && v.stay !== i) foot += '<p class="d-hint">Pour construire ici : arrête-toi sur cette case, ou réunis tout le groupe de couleur.</p>';
      } else if (owner && cur && owner.id !== cur.id && App.mine.has(cur.id) && !cur.bot && !owner.out) {
        if (v.opts.trade && !v.trade && !v.deal && !o.h && E.TRADE_STEPS.includes(v.step)) foot += `<div class="d-acts"><button class="btn small" data-act="trade" data-pid="${owner.id}" data-tile="${i}">${SWAP_IC}Proposer un échange</button></div>`;
        foot += `<p class="d-hint">${v.stay === i && cur.pos === i ? `Tu es arrêté ici : tu peux le racheter ${fmt(E.dealPrice(i))} depuis le panneau du plateau.` : `Rachetable ${fmt(E.dealPrice(i))} quand tu t'arrêtes dessus.`}</p>`;
      }
    }
    return head + `<div class="d-ill">${M.artSVG(i)}</div><div class="d-body">${body}${foot}</div>`;
  }

  // Fenêtre du propriétaire : quelqu'un veut lui racheter un terrain.
  function dealHTML() {
    const v = App.view, d = v && v.deal;
    if (!d) return "<h2>Offre de rachat</h2><p>Cette offre n'est plus d'actualité.</p>";
    const from = E.playerById(v, d.from), to = E.playerById(v, d.to), t = T[d.tile];
    if (!from || !to || !t) return '<h2>Offre de rachat</h2>';
    const forMe = App.mine.has(to.id) && !to.bot, idle = !App.busy && !App.pending, dis = idle ? '' : ' disabled';
    let h = `<h2>Offre de rachat</h2><button class="offer" data-deed="${t.i}" title="Voir le titre de propriété">${miniDeed(t)}</button>` +
      `<p class="deal-txt"><b>${esc(from.name)}</b> veut racheter <b>${esc(t.name)}</b> ${M.au(to.name, gras)} pour <b>${fmt(d.price)}</b>.<br><small>Prix fixe : une fois et demie le prix d'achat (${fmt(t.price)})${v.own[t.i].m ? ' · terrain hypothéqué' : ''}</small></p>`;
    if (forMe) h += `<div class="row"><button class="btn green" data-act="dealYes"${dis}>Accepter · +${fmt(d.price)}</button><button class="btn ghost" data-act="dealNo"${dis}>Refuser</button></div>`;
    return h;
  }

  function manageButtons(v, p, i) {
    const t = T[i], o = v.own[i], idle = !App.busy && !App.pending;
    const debt = v.step === 'debt' ? "Règle d'abord ta dette." : null;
    const B = (k, label, err) => `<button class="btn small${k === 'mortgage' || k === 'sell' ? ' ghost' : ''}" data-act="${k}" data-tile="${i}"${err || !idle ? ' disabled' : ''} title="${esc(err || '')}">${label}</button>`;
    let h = '';
    if (t.type === 'prop') {
      const hc = G[t.g].house;
      // Construction : avec tout le groupe, ou sur le terrain où l'on vient de s'arrêter.
      if (o.h < 5 && (E.ownsGroup(v, p.id, t.g) || v.stay === i)) h += B('build', (o.h === 4 ? '+ Hôtel ' : '+ Maison ') + fmt(hc), debt || E.buildErr(v, p.id, i));
      if (o.h > 0) h += B('sell', '− Vendre ' + fmt(hc / 2), E.canSell(v, p.id, i));
    }
    h += o.m ? B('unmortgage', 'Lever l\'hypothèque ' + fmt(E.unmortCost(t)), debt || E.canUnmortgage(v, p.id, i)) : B('mortgage', 'Hypothéquer +' + fmt(t.price / 2), E.canMortgage(v, p.id, i));
    return h;
  }

  function rentLine(v, i) {
    const t = T[i];
    if (t.type === 'util') {
      const n = E.OWNABLE.filter(k => T[k].type === 'util' && v.own[k].o === v.own[i].o).length;
      return `Loyer ${M.UTIL_MULT[n >= 2 ? 1 : 0]} × les dés`;
    }
    return 'Loyer ' + fmt(E.rentOf(v, i, 7));
  }

  function manageHTML() {
    const v = App.view, p = v && v.phase === 'play' ? v.players[v.turn] : null;
    if (!p || !App.mine.has(p.id) || p.bot) return "<h2>Mes propriétés</h2><p>Tu pourras gérer tes biens pendant ton tour.</p>";
    const mine = ownedBy(v, p.id);
    let h = `<h2>Mes propriétés</h2><p class="m-cash">Argent : <b>${fmt(p.cash)}</b>${v.step === 'debt' ? ` · dette : <b>${fmt(v.pend.amt)}</b>` : ''}</p>`;
    if (!mine.length) return h + '<p class="empty">Tu ne possèdes encore aucun terrain.</p>';
    h += '<p class="help">Maisons : sur le terrain où tu viens de t\'arrêter, ou partout sur un groupe de couleur complet.</p>';
    h += '<div class="mg">' + mine.map(i => {
      const t = T[i], o = v.own[i];
      const st = [o.h === 5 ? 'Hôtel' : o.h ? o.h + ' maison' + (o.h > 1 ? 's' : '') : '', o.m ? 'Hypothéqué' : '', t.type === 'prop' && E.ownsGroup(v, p.id, t.g) ? 'Groupe complet' : '', v.stay === i ? 'Tu es dessus : tu peux construire' : ''].filter(Boolean).join(' · ');
      return `<div class="mg-row${o.m ? ' m' : ''}"><i class="mg-sw" style="--c:${tileColor(t)}"></i><div class="mg-t"><b>${esc(t.name)}</b><small>${st || rentLine(v, i)}</small></div><div class="mg-a">${manageButtons(v, p, i)}</div></div>`;
    }).join('') + '</div>';
    return h;
  }

  const Aides = M.Aides({ esc, okColor, pawnPic, tileColor, groupDots, ownedBy, rentLine, LS, SWAP_IC });
  const touch = window.matchMedia('(pointer: coarse)').matches, canMove = touch && typeof DeviceMotionEvent !== 'undefined';
  const Bilan = M.Bilan({ esc, okColor, pawnPic, LS, awards: v => awardsHTML(v) });
  const overHTML = () => Bilan.html(App.view, { host: App.mode !== 'client', v3: V3.on });

  function menuHTML() {
    return `<h2>Menu</h2><div class="menu-list">
      <button class="btn ghost" data-act="rules">Règles du jeu</button>
      ${fsOK() ? `<button class="btn ghost" data-act="fullscreen">${fsEl() ? 'Quitter le plein écran' : 'Passer en plein écran'}</button>` : ''}
      <div class="m-vol"><span class="lbl">Effets sonores</span>${volRowHTML()}<span class="lbl m-gap">Musique</span>${musRowHTML()}</div>
      <div class="m-seg"><span>Affichage</span><button class="btn small ghost${V3.on ? ' on' : ''}" data-act="gfx" data-g="3d">3D</button><button class="btn small ghost${V3.on ? '' : ' on'}" data-act="gfx" data-g="2d">Classique</button></div>
      <div class="m-seg"><span>Vitesse des animations</span>${[1, 1.5, 2.2].map((x, k) => `<button class="btn small ghost${App.speed === x ? ' on' : ''}" data-act="speed" data-s="${x}">${['Normale', 'Rapide', 'Turbo'][k]}</button>`).join('')}</div>
      <label class="m-chk"><input type="checkbox" data-autorot${App.autoRot ? ' checked' : ''}> ${V3.on ? "La caméra suit l'action et mon pion" : 'Tourner le plateau automatiquement vers mon pion'}</label>
      <label class="m-chk"><input type="checkbox" data-opt="autoend"${App.autoEnd ? ' checked' : ''}> Finir mon tour tout seul quand il n'y a plus rien à faire</label>
      ${canMove ? `<label class="m-chk"><input type="checkbox" data-opt="shake"${App.shakeOn ? ' checked' : ''}> Secouer le téléphone pour lancer les dés</label>` : ''}
      ${touch && navigator.vibrate ? `<label class="m-chk"><input type="checkbox" data-opt="buzz"${App.buzz !== false ? ' checked' : ''}> Vibrer quand c'est à moi</label>` : ''}
      <label class="m-chk"><input type="checkbox" data-opt="tips"${Aides.tips.on() ? ' checked' : ''}> Astuces pendant le tour des autres</label>
      <label class="m-chk"><input type="checkbox" data-opt="tom"${App.tomOff ? '' : ' checked'}> Tom Frank commente la partie</label>
      <label class="m-chk"><input type="checkbox" data-xmas${App.xmas ? ' checked' : ''}> Décor de Noël : neige, guirlande et sapin</label>
      ${seatsHTML()}
      ${App.mode !== 'local' && App.code ? `${SITE && !SALLE ? '<button class="btn ghost" data-act="qr">Montrer le QR code</button>' : ''}<button class="btn ghost" data-act="${SITE ? 'copyinvite' : 'copycode'}">${SALLE ? 'Inviter tes potes' : SITE ? canShare ? 'Envoyer le lien d\'invitation' : 'Copier le lien d\'invitation' : 'Copier le code ' + esc(App.code)}</button>` : ''}
      <button class="btn danger" data-act="leave">Quitter la partie</button></div>
      <p class="help">${App.mode === 'host' ? (others().length ? 'Si tu quittes, un autre joueur fait tourner la partie et un bot joue ton pion. Tu pourras revenir.' : 'Si tu quittes, la partie est mise en pause. Tu pourras la reprendre depuis l\'accueil.') : App.mode === 'client' ? 'Tu pourras revenir avec le même code depuis l\'accueil.' : 'La partie est sauvegardée sur cet appareil.'}</p>`;
  }

  // Qui joue : soi-même ou un bot. En ligne, chacun décide pour son pion ; sur un seul écran, pour tous les joueurs de la table.
  function seatsHTML() {
    const v = App.view;
    if (!v || v.phase !== 'play') return '';
    const L = v.players.filter(p => !p.ai && !p.out && (App.mode === 'local' || p.id === App.myPid));
    if (!L.length) return '';
    return `<div class="m-seats"><span class="lbl">${App.mode === 'local' ? 'Qui joue ?' : 'Tu t\'absentes ?'}</span>` + L.map(p =>
      `<button class="btn ghost" data-act="autopilot" data-pid="${p.id}" data-on="${p.bot ? '' : '1'}">${App.mode === 'local' ? (p.bot ? 'Rendre la main ' + esc(M.au(p.name)) : 'Un bot joue pour ' + esc(p.name)) : p.bot ? 'Reprendre la main' : 'Laisser un bot jouer à ma place'}</button>`).join('') + '</div>';
  }

  function ficheHTML(pid) {
    const v = App.view, p = v && E.playerById(v, pid), cur = v && v.phase === 'play' ? v.players[v.turn] : null, my = cur && App.mine.has(cur.id) && !cur.bot, tags = [];
    if (!p) return '<h2>Fiche du joueur</h2><p>Ce joueur n\'est plus à la table.</p>';
    if (App.mine.has(p.id) && App.mode !== 'local') tags.push('<span class="tag me">toi</span>');
    if (App.mode !== 'local' && v.host === p.id) tags.push('<span class="tag">hôte</span>');
    if (p.bot) tags.push(`<span class="tag">${p.ai ? 'bot' : 'un bot joue à sa place'}</span>`);
    if (!p.out && !isOnline(p.id)) tags.push('<span class="tag off">absent</span>');
    if (p.w) tags.push(`<span class="tag win">${Bilan.CUP}${p.w} ${p.w > 1 ? 'victoires' : 'victoire'}</span>`);
    return Aides.ficheHTML(v, pid, {
      tags: tags.join(''), stats: App.stats || {}, mine: my && cur === p,
      trade: my && cur !== p && !p.out && v.opts.trade && !v.trade && !v.deal && E.TRADE_STEPS.includes(v.step) && v.offers < E.MAX_OFFERS && (ownedBy(v, p.id).length || ownedBy(v, cur.id).length),
      bot: App.mode === 'host' && p.id !== App.myPid && !p.out && v.phase === 'play' && !p.ai ? `<button class="btn ghost" data-act="tobot" data-pid="${p.id}">${p.bot ? 'Lui rendre la main' : 'Confier à un bot'}</button>` : ''
    });
  }

  function openModal(kind, arg) {
    toggleVolPop(false);
    App.modalKind = kind; App.modalArg = arg;
    renderModal();
    $('#modal').classList.add('on');
    const f = $('#modal .m-box [data-act]:not([disabled]), #modal .m-x');
    if (f) f.focus({ preventScroll: true });
  }
  function closeModal() {
    const was = App.modalKind;
    App.modalKind = null;
    document.body.classList.remove('fin3');
    if (was === 'over' && V3.on) { V3.podium(null); safeArea(); placeAll(); }
    const m = $('#modal');
    m.classList.remove('on');
    m.innerHTML = '';
  }
  function renderModal() {
    if (!App.modalKind) return;
    const k = App.modalKind;
    let html = '';
    if (k === 'deed') html = deedHTML(App.modalArg);
    else if (k === 'manage') html = manageHTML();
    else if (k === 'deal') html = dealHTML();
    else if (k === 'offer') html = offerHTML();
    else if (k === 'trade') html = tradeHTML();
    else if (k === 'rules') html = RULES() + rulesOpts();
    else if (k === 'over') html = overHTML();
    else if (k === 'hall') html = Bilan.hallHTML();
    else if (k === 'fiche') html = ficheHTML(App.modalArg);
    else if (k === 'qr') html = `<h2>Scanne pour rejoindre</h2><div class="qr-big">${M.QR.svg(inviteURL(), 'QR code du lien d\'invitation')}</div><p>Ouvre l'appareil photo d'un téléphone et vise le carré : la partie <b>${esc(App.code)}</b> s'ouvre toute seule.</p><div class="row"><button class="btn" data-act="copyinvite">${canShare ? 'Envoyer le lien' : 'Copier le lien'}</button><button class="btn ghost" data-act="close">Fermer</button></div>`;
    else if (k === 'menu') html = menuHTML();
    else if (k === 'confirm') html = `<h2>${esc(App.modalArg.title)}</h2><p>${esc(App.modalArg.text)}</p><div class="row"><button class="btn danger" data-act="confirm-yes">${esc(App.modalArg.yes || 'Confirmer')}</button><button class="btn ghost" data-act="close">Annuler</button></div>`;
    html = `<button class="m-x" data-act="close" aria-label="Fermer">×</button>${html}`;
    // Même fenêtre : on la met à jour sur place, sans la faire clignoter, sans perdre ni la position ni le bouton choisi au clavier.
    const box = $('#modal > .m-box');
    if (box && box.dataset.k === k) {
      const y = box.scrollTop, a = box.contains(document.activeElement) ? document.activeElement.dataset : null;
      const pos = ['.tr-cols', '.tr-who', '.d-body'].map(s => { const e = $(s, box); return e && [s, e.scrollTop, e.scrollLeft]; }); // téléphone couché : ces parties défilent à l'intérieur
      box.innerHTML = html; box.scrollTop = y; pos.forEach(q => { const e = q && $(q[0], box); if (e) { e.scrollTop = q[1]; e.scrollLeft = q[2]; } });
      if (a && a.act) { const f = $$('[data-act]', box).find(b => ['act', 'tile', 'side', 'pid', 'n', 's', 'g', 'k'].every(x => b.dataset[x] === a[x])); if (f) f.focus({ preventScroll: true }); }
    } else $('#modal').innerHTML = `<div class="m-box ${k}" data-k="${k}" role="dialog" aria-modal="true">${html}</div>`;
    if (k === 'menu') syncSound();
    // En 3D, le bilan se range sur le côté : le podium reste visible.
    $('#modal').classList.toggle('side', k === 'over' && V3.on);
    document.body.classList.toggle('fin3', k === 'over' && V3.on);
    if (k === 'over') { Bilan.bind($('#modal'), App.view); if (V3.on) { safeArea(); requestAnimationFrame(safeArea); } }
  }
  function rulesOpts() {
    const o = (App.view || App.st || {}).opts;
    if (!o) return '';
    const items = [`Plateau : ${(M.THEMES[o.theme] || M.THEME).title}`, `Argent de départ : ${fmt(o.cash)}, puis +${fmt(E.orderBonus(o.cash))} par place dans l'ordre de jeu`, o.jackpot ? `Cagnotte sur « ${M.W.park} » : oui` : 'Cagnotte : non', o.doubleGo ? `Salaire doublé pile sur « ${M.W.start} » : oui` : 'Salaire doublé : non', o.limit ? `Durée : ${o.limit} tours, puis la plus grosse fortune gagne` : "Durée : jusqu'à la faillite", o.timer ? `Chrono : ${o.timer} secondes pour jouer chaque coup` : 'Chrono : non', o.trade ? 'Échanges entre joueurs : oui, trois offres par tour au plus' : 'Échanges entre joueurs : non'];
    return `<h3>Règles de cette partie</h3><ul class="rules small">${items.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`;
  }
  function confirmBox(title, text, yes, fn) { App.confirmFn = fn; openModal('confirm', { title, text, yes }); }

  function confetti(n, palette) {
    const layer = $('#fx'), cols = palette || ['#d62839', '#1e6fd9', '#2a9d4b', '#f2b705', '#8e44ad', '#f07b1a', '#ffffff'];
    for (let k = 0; k < (n || 110); k++) {
      const c = document.createElement('i');
      c.className = 'conf';
      c.style.left = Math.random() * 100 + 'vw';
      c.style.background = cols[k % cols.length];
      c.style.animationDelay = (Math.random() * 0.9).toFixed(2) + 's';
      c.style.animationDuration = (2.3 + Math.random() * 1.8).toFixed(2) + 's';
      c.style.setProperty('--r', Math.round(Math.random() * 900 - 450) + 'deg');
      c.style.setProperty('--x', Math.round(Math.random() * 160 - 80) + 'px');
      layer.appendChild(c);
      setTimeout(() => c.remove(), 5200);
    }
  }

  /* ================= rendu complet + file d'animations ================= */
  // Fenêtres qui suivent l'état de la partie : on les redessine à chaque mise à jour.
  const LIVE_MODALS = ['deed', 'manage', 'deal', 'offer', 'trade', 'fiche'];
  function renderAll() {
    const v = App.view;
    if (!v) return;
    if (v.phase === 'lobby') { renderLobby(); return; }
    if ((App.modalKind === 'deal' && !v.deal) || (App.modalKind === 'offer' && !v.trade)) closeModal();
    if (App.modalKind === 'trade') { const p = v.phase === 'play' ? v.players[v.turn] : null; if (!p || !App.tr || App.tr.from !== p.id || v.trade || !E.TRADE_STEPS.includes(v.step)) closeModal(); }
    buildBoard();
    E.OWNABLE.forEach(updateTile);
    placeAll();
    setDiceStatic(v.dice);
    renderPlayers(); renderWallet(); renderLog(); renderControls(); renderPot(); updateNet(); showDay();
    if (LIVE_MODALS.includes(App.modalKind)) renderModal();
    if (!App.busy) autoTurn(true);
    if (v.phase === 'over' && !App.overShown) {
      App.overShown = true;
      finale(v);
    }
  }
  /* ---------- le grand final ---------- */
  const podiumList = v => E.ranking(v).map(p => ({ id: p.id, color: okColor(p.color), name: p.name }));
  function finale(v) {
    const list = podiumList(v), win = () => { sfx('win'); confetti(); if (V3.on) V3.fireworks(list[0].color, 14); };
    Bilan.record(v, App.mode);
    if (!V3.on || !v.winner) { win(); showOver(900); return; }
    if (reduced) win();
    document.body.classList.add('fin3'); // le panneau se cache : pas question d'annoncer le vainqueur avant le podium
    V3.podium(list, { win }).then(ok => { if (ok) showOver(reduced ? 900 : 1900); else if (App.modalKind !== 'over') document.body.classList.remove('fin3'); });
  }
  // Une image à envoyer aux autres : partage du téléphone si possible, sinon téléchargement.
  async function souvenir(btn) {
    const v = App.view; if (!v || v.phase !== 'over' || App.shooting) return;
    App.shooting = true; if (btn) btn.disabled = true;
    try {
      const cs = getComputedStyle(document.body), fam = cs.getPropertyValue('--slab') || 'serif', w = getComputedStyle($('.tb-logo') || document.body).fontWeight, it = v.opts.theme === 'cine' ? 'italic ' : '';
      const b = await Bilan.photo(v, {
        fonts: { slab: fam, w: it + w }, gold: { cosmo: '#ffc58a', wtf: '#ffdf4d', cine: '#ffffff' }[v.opts.theme] || '#ffd974', sky: { cosmo: ['#1a1650', '#4a2a78'], wtf: ['#7fd0fa', '#ffd0e4'], cine: ['#2a0c14', '#8a0f22'] }[v.opts.theme] || ['#24416a', '#c8782e'],
        snap: V3.on && V3.podiumOn() ? V3.snap : null, pawn: (c, i) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(pawnSVG(c, 'ph' + i).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="280" height="408" '))
      });
      if (!b) throw new Error('image vide');
      const name = 'magnat-' + new Date().toISOString().slice(0, 10) + '.jpg', f = window.File ? new File([b], name, { type: 'image/jpeg' }) : null;
      if (f && navigator.canShare && navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f] }); return; } catch (e) { if (e && e.name === 'AbortError') return; } }
      const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 30000);
      toast('Photo enregistrée dans tes téléchargements.');
    } catch (e) { console.warn('[photo]', e); toast("La photo n'a pas pu être faite."); } finally { App.shooting = false; if (btn) btn.disabled = false; }
  }
  // Le bilan s'ouvre quand la place est libre (on ne coupe pas quelqu'un qui lit les règles).
  function showOver(ms) {
    clearTimeout(App.overT);
    App.overT = setTimeout(() => { if (!App.view || App.view.phase !== 'over' || App.modalKind === 'over') return; if (App.modalKind) showOver(1200); else openModal('over'); }, ms);
  }

  function enqueue(ev, st) {
    App.queue.push({ ev: ev || [], st });
    if (!App.busy) run();
  }

  const sur = f => { try { f(); } catch (err) { console.error(err); } }; // une erreur d'affichage ne doit jamais figer la partie
  async function run() {
    const gen = App.gen;
    App.busy = true;
    sur(renderControls);
    while (App.queue.length && gen === App.gen) {
      const job = App.queue.shift();
      if (!App.view || App.view.phase === 'lobby' || job.st.phase === 'lobby') { App.stats = {}; App.view = clone(job.st); sur(renderAll); continue; }
      for (let i = 0; i < job.ev.length; i++) {
        const e = job.ev[i];
        if (gen !== App.gen) return;
        const fast = reduced || document.hidden || App.queue.length > 2;
        // Des dés lancés : on sait déjà où le pion va s'arrêter, la case s'illumine dès qu'ils retombent.
        try { App.destAhead = e.k === 'dice' ? destAfter(job.ev, i) : null; tally(e); await anim(e, fast); } catch (err) { if (gen === App.gen) console.error(err); }
      }
      if (gen !== App.gen) return;
      App.view = clone(job.st);
      sur(renderAll);
      LS.set('magnat-stats', { k: statKey(), s: App.stats });
    }
    App.busy = false;
    App.botWait = Math.max(App.botWait || 0, Date.now() + 650);
    sur(() => { startClock(); callMe(); });
    sur(renderControls);
    if (LIVE_MODALS.includes(App.modalKind)) sur(renderModal);
  }

  async function anim(e, fast) {
    const v = App.view, P = id => E.playerById(v, id);
    switch (e.k) {
      case 'log': addLog(e.msg); return;
      case 'start': await opening(fast); return;
      case 'dice': {
        v.dice = e.d;
        const ahead = App.destAhead, p = ahead && P(ahead.p);
        await rollDice(e.d, fast);
        if (p && !fast) markDest(ahead.to, p.color);
        return;
      }
      case 'move': {
        await movePawn(e, fast);
        const f = followed();
        if (f && f.id === e.p) await autoTurn(fast);
        return;
      }
      case 'pay': await animPay(e, fast); return;
      case 'jail': {
        await jailPawn(e, fast); renderPlayers(); if (!fast) tom('prison', P(e.p));
        const f = followed();
        if (f && f.id === e.p) await autoTurn(fast);
        return;
      }
      case 'home': {
        pulseTile(e.tile);
        const p = P(e.p);
        if (!fast && p && App.mine.has(p.id) && !p.bot) { sfx('pop'); banner('Chez toi !'); await sleep(500); }
        return;
      }
      case 'free': {
        const p = P(e.p), el = App.pawnEls[e.p];
        if (p) { p.jail = false; p.jt = 0; }
        renderPlayers();
        if (p && el && !fast) { const [x, y] = pawnXY(p.id, p.pos, false); await hop(el, x, y, 420); }
        placeAll();
        return;
      }
      // Avec « animations réduites », la carte s'affiche quand même (sans la retourner) : il faut pouvoir la lire.
      case 'card': await showCard(e, document.hidden || App.queue.length > 2); return;
      case 'offer': pulseTile(e.tile); return;
      case 'buy': if (!fast) flyDeed(e.tile, 'bank', e.p); v.own[e.tile].o = e.p; updateTile(e.tile); pulseTile(e.tile); renderPlayers(); if (!fast) { sfx('buy'); await sleep(450); } await groupDone(e.tile, e.p, fast); return;
      case 'build': v.own[e.tile].h = e.h; updateTile(e.tile); renderPlayers(); if (!fast) { sfx('build'); pulseTile(e.tile); await sleep(280); if (e.h === 5) tom('hotel', P(v.own[e.tile].o)); } return;
      case 'mort': v.own[e.tile].m = e.on; updateTile(e.tile); renderPlayers(); if (!fast) { sfx('paper'); await sleep(250); } return;
      case 'own':
        if (!fast && e.o && v.own[e.tile].o) { flyDeed(e.tile, v.own[e.tile].o, e.o); await sleep(300); }
        v.own[e.tile].o = e.o;
        if (!e.o) { v.own[e.tile].m = false; v.own[e.tile].h = 0; }
        updateTile(e.tile);
        if (e.o) { const p = P(e.o); if (!fast) { pulseTile(e.tile); if (V3.on && p) V3.burst(e.tile, okColor(p.color), 16); } renderPlayers(); await groupDone(e.tile, e.o, fast); }
        return;
      case 'debt': if (!fast) sfx('debt'); return;
      case 'turn': {
        const idx = v.players.findIndex(p => p.id === e.p), p = v.players[idx];
        if (idx >= 0) v.turn = idx;
        placeAll(); renderPlayers(); renderWallet();
        await autoTurn(fast);
        if (!p || fast) return;
        const mine = App.mine.has(p.id) && !p.bot;
        if (mine) { sfx('turn'); banner(App.mode === 'local' ? Au(p.name) + ' !' : 'À toi de jouer !'); }
        await sleep(mine ? 500 : 250);
        return;
      }
      case 'late': { const p = P(e.p); if (fast || !p) return; sfx('debt'); banner(App.mine.has(p.id) && App.mode !== 'local' ? 'Temps écoulé !' : 'Temps écoulé pour ' + p.name, 'red', 1700); await sleep(900); return; }
      case 'again': if (!fast) { banner('Double ! On rejoue'); await sleep(650); } return;
      case 'round': await countdown(e.n, fast); if (!fast) tomRound(e.n); return;
      case 'deal': {
        pulseTile(e.tile);
        v.deal = { from: e.from, to: e.to, tile: e.tile, price: e.price }; // la fenêtre peut s'ouvrir tout de suite
        const to = P(e.to);
        App.botWait = Math.max(App.botWait || 0, Date.now() + 1500); // un bot « réfléchit » avant de répondre
        if (fast) return;
        sfx('pop');
        if (to && App.mine.has(to.id) && !to.bot) openModal('deal');
        else banner('Offre de rachat');
        await sleep(400);
        return;
      }
      case 'dealEnd': {
        v.deal = null;
        renderControls();
        if (App.modalKind === 'deal') closeModal();
        pulseTile(e.tile);
        if (fast) return;
        if (e.ok) { sfx('buy'); banner('Marché conclu !'); await sleep(700); tom('marche'); }
        else if (!e.cancel) { mood(P(e.to), '😤', 1); mood(P(e.from), '😒', 0.8); sfx('refused'); banner('Offre refusée', 'red huff', 1700); await sleep(900); }
        return;
      }
      case 'trade': {
        v.trade = { from: e.from, to: e.to, give: e.give, get: e.get, cash: e.cash };
        e.give.concat(e.get).forEach(pulseTile);
        const to = P(e.to);
        App.botWait = Math.max(App.botWait || 0, Date.now() + 2600); // le temps de lire l'offre avant que le bot réponde
        if (fast) return;
        sfx('pop');
        if (to && App.mine.has(to.id) && !to.bot) openModal('offer');
        else banner('Échange proposé');
        await sleep(400);
        return;
      }
      case 'tradeEnd': {
        v.trade = null;
        renderControls();
        if (App.modalKind === 'offer') closeModal();
        if (fast) return;
        if (e.ok) {
          sfx('buy'); mood(P(e.to), '🤝', 1); banner('Échange conclu !');
          await sleep(800); tom('marche');
        } else if (!e.cancel) { mood(P(e.to), '🙅', 1); mood(P(e.from), '😒', 0.8); sfx('refused'); banner('Échange refusé', 'red huff', 1700); await sleep(900); }
        return;
      }
      case 'bankrupt': {
        const p = P(e.p);
        if (p) { p.out = true; p.cash = 0; }
        ensurePawns(); renderPlayers();
        if (!fast && p) { sfx('jail'); banner(p.name + ' fait faillite !'); await sleep(1200); tom('faillite', p); }
        return;
      }
      default: return;
    }
  }

  /* ================= plateaux : tout ce qui change avec le décor ================= */
  function applyTheme(id, force) {
    if (!M.THEMES[id]) id = 'lma';
    if (M.THEME.id === id && !force) return;
    const t = M.setTheme(id), k0 = M.THEME_IDS.indexOf(id);
    M.THEME_IDS.forEach(k => document.body.classList.toggle('th-' + k, k === id));
    document.title = 'Magnat — ' + t.ed;
    document.querySelector('meta[name="theme-color"]').content = { cosmo: '#171038', wtf: '#5a2a86', cine: '#1a0a10' }[id] || '#3f2717';
    $('.lid-kicker').innerHTML = id === 'cine' ? `<img class="zm" src="${M.LOGO_ZM}" alt="Zougrily Movies"><span>présente</span>` : esc(t.kick);
    $('.lid-ed').textContent = id === 'cine' ? 'Édition Cinéma' : t.ed;
    $('.c-logo span').textContent = id === 'cine' ? 'Édition Cinéma' : t.ed;
    $('.lid-foot').innerHTML = `<span>${flag('lm')} ${esc(t.worlds.lm)}</span><span class="sep">×</span><span>${esc(t.worlds.ar)} ${flag('ar')}</span>`;
    $('.ed-dots').innerHTML = M.THEME_IDS.map((k, i) => `<button class="${i === k0 ? 'on' : ''}" data-act="theme" data-t="${k}" title="${esc(M.THEMES[k].title)}" aria-label="Plateau ${esc(M.THEMES[k].title)}" aria-pressed="${i === k0}"></button>`).join('');
    $$('#o-cash option').forEach(o => { o.textContent = fmt(+o.value); });
    $('#t-park').textContent = t.W.park; $('#t-start').textContent = t.W.start;
    $('.lid-art').innerHTML = art('lid');
    // Plateau classique : on le redessine, tout de suite s'il est à l'écran, sinon à la prochaine partie.
    if (App.built) {
      $$('#board > .tile').forEach(x => x.remove());
      App.built = false; App.tileEls = [];
      if ($('#game').classList.contains('on')) buildBoard();
    }
    renderColors();
    if (App.modalKind === 'rules') renderModal();
    if (App.code) syncHash();
    M.sfx.retune();
    if (V3.setTheme) V3.setTheme(id);
  }
  // Accueil : le plateau choisi sera celui de la prochaine partie (l'hôte peut encore changer dans la salle d'attente).
  function homeTheme(id) { LS.set('magnat-theme', id); sfx('card'); applyTheme(id); }
  // Les figurines du nouveau décor sont prêtes : on met à jour les portraits.
  function themeReady() {
    renderColors();
    if (!App.view) return;
    if (App.view.phase === 'lobby') renderLobby(); else if (!App.busy) renderAll(); else renderPlayers();
  }

  /* ================= réactions, récompenses, groupe complet ================= */
  const pick3 = a => a[Math.floor(Math.random() * a.length)];
  const EMOTES = ['😂', '😭', '😡', '🤑', '😎', '👏', '🎉', '🙏'];
  function emote(pid, ch) {
    const el0 = App.pawnEls[pid];
    if (!el0 || document.hidden) return;
    const r = el0.getBoundingClientRect(), el = document.createElement('div');
    el.className = 'emo'; el.textContent = ch;
    el.style.left = Math.max(34, Math.min(innerWidth - 34, r.left + r.width / 2)) + 'px'; el.style.top = Math.max(150, r.top) + 'px';
    $('#fx').appendChild(el);
    setTimeout(() => el.remove(), 2450);
  }
  // Les bots réagissent à ce qui leur arrive. « chance » : pas à chaque fois, sinon c'est lassant.
  /* --- Tom Frank commente les grands moments : un mot sur un bout de papier, qui s'en va tout seul (se coupe dans le menu) --- */
  const TOM_IC = '<svg viewBox="0 0 24 38" aria-hidden="true"><g fill="none" stroke-linecap="round"><path d="M6.500 36L9 2M17.500 36L15 2" stroke="#8a5a2b" stroke-width="2.600"/><path d="M8.800 8h6.400M8.400 14h7.200M7.900 20h8.200M7.500 26h9M7.100 32h9.800" stroke="#b9803f" stroke-width="2.200"/></g></svg>';
  const tomBye = () => { clearTimeout(App.tomT); $$('.tomf').forEach(x => x.remove()); };
  function tom(k, p, q) {
    const v = App.view; if (App.tomOff || !v || v.phase !== 'play' || document.hidden || !$('#game').classList.contains('on')) return;
    const t = M.Tom.dit(M.THEME.id, k, v.seq || 0); if (!t) return;
    const nom = x => (x ? '<b>' + esc(x.name) + '</b>' : 'quelqu\'un');
    tomBye(); App.tomT = setTimeout(() => {
      const el = document.createElement('div'), lad = $('#ladder'); el.className = 'tomf'; el.setAttribute('role', 'status');
      el.innerHTML = TOM_IC + '<p><i>Tom Frank</i>« ' + esc(t).replace('{p}', () => nom(p)).replace('{q}', () => nom(q)) + ' »</p>';
      const ty = Math.round($('.topbar').getBoundingClientRect().bottom); el.style.setProperty('--ty', ty + 'px');
      if (!V3.on && (narrow.matches || !$('#g-logbox').hidden)) { const c = $('.center').getBoundingClientRect(); el.classList.add('mid'); Object.assign(el.style, { left: Math.round(c.left + c.width / 2) + 'px', top: Math.round(Math.max(c.top, ty) + 5) + 'px', maxWidth: Math.round(Math.min(300, c.width - 8)) + 'px' }); } // plateau classique, sur téléphone ou journal ouvert : sur le bandeau du centre, ni sur les cases ni sur la discussion
      $('#game').appendChild(el);
      if (lad && !lad.hidden) { lad.classList.remove('wob'); void lad.offsetWidth; lad.classList.add('wob'); }
      App.tomT = setTimeout(() => { el.classList.add('bye'); App.tomT = setTimeout(() => el.remove(), 400); }, 2800 + t.length * 55);
    }, 600);
  }
  App.tom = tom;
  // À chaque manche : le dernier tour, la mi-temps, ou quelqu'un d'autre qui passe devant.
  function tomRound(n) {
    const v = App.view, lim = v.opts.limit, left = lim - n + 1, top = E.ranking(v)[0];
    if (lim && left === 1) tom('dernier'); else if (lim >= 10 && left === Math.floor(lim / 2)) tom('mitemps'); else if (top && App.tomTop && App.tomTop !== top.id && n >= 4) tom('tete', top);
    App.tomTop = top && top.id;
  }

  function mood(p, ch, chance) { if (p && p.bot && Math.random() < chance) emote(p.id, ch); }
  function toggleEmotes(open) {
    let el = $('#emopop');
    if (open === undefined) open = !el;
    if (el) el.remove();
    if (!open) return;
    el = document.createElement('div'); el.id = 'emopop'; el.className = 'emopop';
    el.innerHTML = EMOTES.map(x => `<button data-act="emote" data-e="${x}" aria-label="Réagir ${x}">${x}</button>`).join('');
    document.body.appendChild(el);
  }
  async function groupDone(i, pid, fast) {
    const t = T[i], v = App.view, p = E.playerById(v, pid);
    if (!p || t.type !== 'prop' || !E.ownsGroup(v, pid, t.g)) return;
    E.GROUP_TILES[t.g].forEach(k => { updateTile(k); if (!fast) { pulseTile(k); if (V3.on) V3.burst(k, okColor(p.color), 40); } });
    if (fast) return;
    sfx('group'); mood(p, '🤩', 1);
    banner(G[t.g].name + ' : groupe complet !', 'gold', 2200);
    await sleep(1500); tom('groupe', p);
  }

  const statKey = () => (App.code || 'local') + '|' + (App.view ? App.view.players.map(p => p.id + p.name).join() : '');
  function stat(pid) { const s = App.stats = App.stats || {}; return s[pid] = s[pid] || { got: 0, paid: 0, jail: 0, buy: 0, build: 0, card: 0, max: 0, dbl: 0, km: 0 }; }
  function tally(e) {
    if (e.k === 'pay' && e.why === 'rent') { if (e.from !== 'bank') { const a = stat(e.from); a.paid += e.amt; a.max = Math.max(a.max, e.amt); } stat(e.to).got += e.amt; }
    else if (e.k === 'jail') stat(e.p).jail++;
    else if (e.k === 'buy') stat(e.p).buy++;
    else if (e.k === 'build' && App.view) { const o = App.view.own[e.tile]; if (o && o.o && e.h > o.h) stat(o.o).build++; }
    else if (e.k === 'card') stat(e.p).card++;
    else if (e.k === 'again' && App.view) { const p = App.view.players[App.view.turn]; if (p) stat(p.id).dbl++; }
    else if (e.k === 'move') stat(e.p).km += Math.abs(e.n || 0);
  }
  function awardsHTML(v) {
    const S = App.stats || {}, best = (k, min) => v.players.filter(p => S[p.id] && S[p.id][k] >= min).sort((a, b) => S[b.id][k] - S[a.id][k])[0];
    const plural = (n, w) => n + ' ' + w + (n > 1 ? 's' : '');
    const W = M.W, list = [['got', '💰', 'Roi des loyers', x => fmt(x) + ' encaissés', 1], ['paid', '💸', 'Meilleur locataire', x => fmt(x) + ' de loyers payés', 1], ['build', '🏗️', 'Grand bâtisseur', x => plural(x, 'construction'), 1], ['jail', '🚔', W.award, x => plural(x, 'séjour'), 1], ['card', '🪜', 'Pote de Tom Frank', x => plural(x, 'carte') + (x > 1 ? ' piochées' : ' piochée'), 1], ['dbl', '🎲', 'Main chanceuse', x => plural(x, 'double'), 1], ['max', '🤕', 'La plus grosse claque', x => 'un loyer de ' + fmt(x), 1], ['km', '👟', 'Grand marcheur', x => plural(x, 'case') + ' parcourues', 2]]
      .map(([k, ic, n, f, min]) => { const p = best(k, min); return p ? `<div class="aw"><i>${ic}</i><div><b style="color:${shade(okColor(p.color), -0.3)}">${esc(p.name)}</b><small>${n} · ${f(S[p.id][k])}</small></div></div>` : ''; }).filter(Boolean).slice(0, 8);
    return list.length ? `<div class="awards">${list.join('')}</div>` : '';
  }

  /* ================= vue 3D : mise en route, outils, survol ================= */
  function safeArea() {
    const bar = $('.topbar'), n = narrow.matches, o = App.modalKind === 'over' ? $('#modal .m-box') : null;
    const s = { top: (bar ? bar.offsetHeight : 80) + (n ? 6 : 14), bottom: n ? 200 : 158, left: n ? 4 : 20, right: n ? 4 : 20 };
    if (land.matches) { const d = $('#dock').getBoundingClientRect(); s.top = (bar ? bar.offsetHeight : 48) + 2; s.bottom = 6; s.left = 6; s.right = (o ? o.offsetWidth : d.width ? innerWidth - d.left : innerWidth * 0.36) + 6; }
    else if (o && n) s.bottom = o.offsetHeight + 4; else if (o) { s.right = o.offsetWidth + 34; s.bottom = 26; } // le bilan est ouvert : le podium se cadre à côté
    V3.safe(s); room3d();
  }
  // Place que prennent vraiment le panneau (il grandit pour un achat, un échange…) et le portefeuille : la caméra garde le pion visible à côté.
  function room3d() {
    if (!V3.on) return; const r = $('#panel').getBoundingClientRect(), w = $('#g-wallet').getBoundingClientRect();
    V3.safe({ panel: !land.matches && r.height && r.top > innerHeight * 0.3 ? Math.round(innerHeight - r.top) + 6 : 0, wx: w.width ? w.left : 0, wy: w.width ? w.bottom : 0 });
  }
  function use3d(on) {
    clearTimeout(App.gfxT); // le dernier choix compte
    if (on === V3.on) return;
    if (App.busy) { App.gfxT = setTimeout(() => use3d(on), 250); return; }
    Object.keys(App.pawnEls).forEach(id => App.pawnEls[id].remove());
    App.pawnEls = {};
    document.body.classList.toggle('v3', on);
    if (on) { V3.setMode($('#game').classList.contains('on') ? 'game' : 'home'); V3.setAuto(App.autoRot !== false); V3.start(); requestAnimationFrame(() => requestAnimationFrame(() => document.body.classList.add('v3in'))); }
    else { V3.stop(); document.body.classList.remove('v3in'); hideTip(); }
    placePanel(); viewTools(); renderColors();
    if (App.view && App.view.phase !== 'lobby') { fitTopbar(); renderAll(); requestAnimationFrame(() => { sizeBoard(); placeAll(); placeLadder(); }); }
    else if (App.view) renderLobby();
    if (App.modalKind === 'menu') renderModal();
  }
  let boot = null; // un seul démarrage à la fois, même si on touche « 3D » dix fois pendant qu'elle charge
  async function boot3d(force) {
    if (!V3.init) return;
    App.want3 = true;
    try {
      if (!V3.ready && !boot) {
        V3.onPick = i => { if (i && i.pawn) { hideTip(); openModal('fiche', i.pawn); } else if (i === 'ladder') ladderQuip(); else if (i >= 0 && T[i].price && App.view) { hideTip(); openModal('deed', i); } };
        V3.onHover = showTip;
        // un téléphone reprend parfois sa carte graphique (appli en arrière-plan) : plateau classique en attendant, puis la 3D revient seule
        V3.onLost = () => { App.gfxLost = V3.on; if (V3.on) toast('La 3D fait une pause : plateau classique en attendant.'); use3d(false); };
        V3.onBack = () => { if (App.gfxLost) { App.gfxLost = false; use3d(true); } };
        V3.onTheme = themeReady;
        boot = V3.init($('#gl'), { reduced, xmas: App.xmas, force, theme: M.THEME.id });
      }
      await boot; V3.setXmas(App.xmas); // le décor de Noël a pu changer pendant le chargement
      if (App.want3) use3d(true); // sauf si on a choisi « Classique » entre-temps
    } catch (err) {
      boot = null;
      console.warn('[3D]', err);
      if (force) toast('La 3D ne marche pas sur cet appareil : plateau classique.', 'err');
    }
  }
  function viewTools() {
    const el = $('#vtools');
    if (!el) return;
    const game = V3.on && $('#game').classList.contains('on');
    el.innerHTML = !game ? '' : (App.mode !== 'local' ? '<button class="icon-btn" data-act="emotes" title="Réagir" aria-label="Réagir">😂</button>' : '') +
      `<button class="icon-btn${App.speed > 1 ? ' on' : ''}" data-act="speed" title="Vitesse des animations" aria-label="Vitesse des animations">×${App.speed === 2.2 ? 2 : String(App.speed).replace('.', ',')}</button>` +
      `<button class="icon-btn${App.top3 ? ' on' : ''}" data-act="top3" title="Vue de dessus" aria-label="Vue de dessus">${sv('<path d="M12 3 21 7.5 12 12 3 7.5z"/><path d="M3 12l9 4.5 9-4.5M3 16.5 12 21l9-4.5"/>')}</button>` +
      `<button class="icon-btn" data-act="recam" title="Recentrer la caméra" aria-label="Recentrer la caméra">${sv('<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="1.6" fill="currentColor"/><path d="M12 2v5M12 17v5M2 12h5M17 12h5"/>')}</button>`;
  }
  function setSpeed(x) { App.speed = x; LS.set('magnat-speed', x); viewTools(); if (App.modalKind === 'menu') renderModal(); }
  function hideTip() { const el = $('#tip'); if (el) el.classList.remove('on'); App.tipI = -1; }
  function showTip(i, x, y) {
    const el = $('#tip'), v = App.view;
    if (!el || i < 0 || !v || !T[i].price || App.modalKind) { hideTip(); return; }
    if (App.tipI !== i) {
      App.tipI = i;
      const t = T[i], o = v.own[i], ow = o && o.o ? E.playerById(v, o.o) : null;
      el.style.setProperty('--g', tileColor(t));
      el.innerHTML = `<div class="t-art">${M.artSVG(i)}</div><div class="t-b"><b>${esc(t.name)}</b>` + (ow ? `${o.m ? 'Hypothéqué : aucun loyer' : rentLine(v, i)}${o.h ? ' · ' + (o.h === 5 ? 'hôtel' : o.h + ' maison' + (o.h > 1 ? 's' : '')) : ''}<div class="t-o" style="--o:${okColor(ow.color)}"><i></i>${esc(ow.name)}</div>` : `À vendre · ${fmt(t.price)}`) + '</div>';
      el.classList.add('on');
    }
    el.style.left = Math.min(innerWidth - 246, x + 18) + 'px'; el.style.top = Math.max(96, Math.min(innerHeight - 200, y - 90)) + 'px';
  }

  /* ================= hôte et partie locale : exécuter les actions ================= */
  function commit(ev) {
    if (App.mode === 'host') publish(ev);
    enqueue(ev, clone(App.st));
    save();
  }

  function publish(ev) {
    if (App.mode !== 'host' || !App.link || !App.st || App.hold) return;
    App.link.pub(App.base + 's', JSON.stringify({ hid: App.hid, term: App.term, v: PROTO, seq: App.st.seq, ev: ev || [], st: App.st }), true);
  }

  function save() {
    if (App.mode === 'local' && App.st) LS.set('magnat-local', { st: App.st });
    else if (App.mode === 'host' && App.st) LS.set('magnat-host', { code: App.code, bi: App.bi, st: App.st, sec: App.sec, term: App.term, hid: App.hid, hostPid: App.myPid, cid: App.cid });
  }

  App.do = function (a) {
    const v = App.view;
    if (!v || v.phase !== 'play') return;
    const p = v.players[v.turn];
    if (!p || !App.mine.has(p.id) || p.bot) { toast("Ce n'est pas ton tour.", 'err'); return; }
    sendAct(p.id, a);
  };
  // Réponse à une offre de rachat : c'est le vendeur qui agit, même hors de son tour.
  App.reply = function (yes) {
    const v = App.view, d = v && v.phase === 'play' ? v.trade || v.deal : null;
    const to = d ? E.playerById(v, d.to) : null;
    if (!to || !App.mine.has(to.id) || to.bot) return;
    sendAct(to.id, { k: (v.trade ? 'trade' : 'deal') + (yes ? 'Yes' : 'No') });
  };

  function sendAct(pid, a) {
    if (App.busy) return;
    if (App.mode === 'client') {
      if (App.pending) return;
      App.pending = true;
      // « n » : un numéro par action, pour pouvoir la renvoyer si elle s'est perdue sans qu'elle soit jouée deux fois.
      App.sent = { m: { t: 'act', cid: App.cid, sec: App.sec, pid, a, n: rid(8) }, t: Date.now(), n: 1 };
      send('a', App.sent.m);
      renderControls();
      if (App.modalKind) renderModal();
      return;
    }
    if (App.hold) { toast('Connexion perdue : on se reconnecte, un instant…', 'err'); return; }
    const r = E.act(App.st, pid, a);
    if (!r.ok) { toast(r.err, 'err'); sfx('error'); return; }
    commit(r.ev);
  }

  function botFallback(s) {
    return ({ roll: { k: 'roll' }, end: { k: 'end' }, buy: { k: 'pass' }, debt: { k: 'bankrupt' }, jail: { k: 'rollJail' } })[s.step] || { k: 'end' };
  }

  // Un bot qui a fait une offre à un joueur attend sa réponse au plus ce temps-là, puis la retire.
  const DEAL_WAIT = 45000;
  // Un bot ne fait une offre qu'à quelqu'un qui peut lui répondre : un bot, un joueur de cet écran ou un invité en ligne.
  const botOpts = { canAsk: q => !!q && (q.bot || isOnline(q.id)) };

  function botTick() {
    const s = App.st;
    if (!s || App.mode === 'client' || !App.mode || s.phase !== 'play' || App.hold) return;
    if (App.busy || App.queue.length || Date.now() < App.botWait) return;
    // Offre de rachat ou échange en cours : un bot répond ; un bot qui a fait l'offre attend la réponse, mais pas indéfiniment.
    if (s.deal || s.trade) {
      const d = s.trade || s.deal, k = s.trade ? 'trade' : 'deal', to = E.playerById(s, d.to), from = E.playerById(s, d.from);
      let r = null;
      if (to && to.bot) r = E.act(s, to.id, { k: M.Bot[k + 'Reply'](s, to.id) || k + 'No' });
      else if (from && from.bot) {
        const key = s.seq + '|' + k;
        if (App.dealKey !== key) { App.dealKey = key; App.dealSince = Date.now(); }
        if (Date.now() - App.dealSince < DEAL_WAIT && botOpts.canAsk(to)) return;
        r = E.act(s, from.id, { k: k + 'Cancel' });
        if (r.ok) toast(`${from.name} retire son offre : pas de réponse.`);
      }
      if (!r) return;
      if (!r.ok) { console.warn('[bot]', r.err); App.botWait = Date.now() + 3000; return; }
      App.botWait = Date.now() + 600;
      commit(r.ev);
      return;
    }
    const p = s.players[s.turn];
    if (!p || !p.bot) return;
    let a = M.Bot.decide(s, p.id, botOpts) || botFallback(s);
    let r = E.act(s, p.id, a);
    if (!r.ok) {
      console.warn('[bot]', r.err, a);
      r = E.act(s, p.id, botFallback(s));
      if (!r.ok) { App.botWait = Date.now() + 3000; return; }
    }
    App.botWait = Date.now() + 450;
    commit(r.ev);
  }

  /* ================= réseau : hôte ================= */
  /* ----- le jeu par lien : sur le web, l'adresse porte le code de la partie (…/#K7XQM1), il suffit de l'envoyer ----- */
  // Dans Le Grand Duel, le jeu s'ouvre à l'intérieur de la salle commune : elle sait qui est là, elle porte l'invitation, et c'est par elle
  // que le code de la partie passe d'un pote à l'autre. Tout seul, à sa propre adresse, le jeu garde son lien à lui.
  const SALLE = (() => { try { return window.parent !== window && parent.SALLE || null; } catch (e) { return null; } })();
  const TOP = SALLE ? parent.document : document;
  const WEB = !SALLE && /^https?:$/.test(location.protocol);
  const SITE = SALLE ? SALLE.lien() : WEB ? location.origin + location.pathname : '@SITE@'; // vide dans un fichier tant que le jeu n'a pas d'adresse
  const canShare = !!SITE && !!navigator.share && window.matchMedia('(pointer: coarse)').matches; // téléphone : le menu de partage
  const tag = (code, theme) => code + (theme && theme !== 'lma' ? '-' + theme : ''); // K7XQM1-wtf : le code, puis le plateau
  const inviteURL = () => SITE + '#' + tag(App.code, M.THEME.id);
  function readHash() {
    if (SALLE) { // un pote du salon tient une partie : c'est l'invitation
      for (const g of SALLE.gens()) {
        const [code, theme] = String(g.quoi || '').split('-'), pc = !g.moi && g.lieu === 'magnat' ? M.Net.parseCode(code) : null;
        if (pc && pc.code !== App.sansInvite) return { code: pc.code, theme: M.THEMES[theme] ? theme : null, qui: String(g.nom || '').trim().slice(0, 16) || 'Un pote' };
      }
      return null;
    }
    if (!WEB) return null;
    const [code, theme] = (location.hash || '').slice(1).split('-'), pc = M.Net.parseCode(code);
    return pc && { code: pc.code, theme: M.THEMES[theme] ? theme : null };
  }
  const homeThemeId = () => (readHash() || {}).theme || LS.get('magnat-theme', 'lma');
  function setHash(t) {
    if (SALLE) { SALLE.lieu('magnat', t && App.mode && App.mode !== 'local' ? t : ''); return; } // le code de ma partie, pour ceux du salon
    if (!WEB) return;
    try { history.replaceState(null, '', location.pathname + location.search + (t ? '#' + t : '')); } catch (e) { /* tant pis */ }
  }
  const syncHash = () => setHash(App.code && tag(App.code, M.THEME.id));
  function invite() {
    if (SALLE) { SALLE.inviter(); return; }
    const text = `Viens jouer à Magnat, édition ${M.THEME.title} !`;
    if (!SITE) copy(`${text} Ouvre le jeu, clique sur « Rejoindre » et tape le code ${App.code}`, 'Invitation copiée !');
    else if (canShare) navigator.share({ title: 'Magnat', text, url: inviteURL() }).catch(e => { if (!e || e.name !== 'AbortError') copy(inviteURL(), 'Lien copié !'); });
    else copy(`${text} Clique ici : ${inviteURL()}`, 'Lien d\'invitation copié !');
  }
  // Un autre lien collé dans l'onglet : à l'accueil on affiche l'invitation, en pleine partie on demande d'abord.
  function onHash() {
    const pc = readHash();
    if (!App.mode) { applyTheme(homeThemeId()); refreshResume(); return; }
    syncHash();
    if (pc && pc.code === App.code) return;
    if (pc) confirmBox('Changer de partie ?', `Tu quittes la partie en cours pour rejoindre la partie ${pc.code}.`, 'Changer', () => { setHash(tag(pc.code, pc.theme)); leave(true); });
  }

  // Ma place dans une partie en ligne. Elle est gardée dans l'onglet et dans le navigateur : un lien rouvert dans un nouvel onglet
  // (messageries, téléphone qui a fermé la page) rend la même place, tout de suite.
  function seat(code, name) {
    const here = SS.get('magnat-cli-' + code, null);
    if (here) return here;
    const s = (LS.get('magnat-seats', null) || {})[code];
    if (!s || !s.cid || Date.now() - s.t > 3 * 864e5) return null;
    return name == null || String(s.name).toLowerCase() === name.toLowerCase() ? s : null; // autre pseudo : autre joueur
  }
  function keepSeat(code, v) {
    SS.set('magnat-cli-' + code, v);
    const key = code + v.cid + v.pid;
    if (App.seatKey === key) return;
    App.seatKey = key;
    const all = LS.get('magnat-seats', null) || {};
    all[code] = { ...v, name: App.name, t: Date.now() };
    Object.keys(all).sort((a, b) => all[b].t - all[a].t).slice(6).forEach(k => delete all[k]);
    LS.set('magnat-seats', all);
  }

  // Un seul onglet tient la partie : si l'hôte la rouvre ailleurs (son propre lien, par exemple), l'ancien onglet passe la main.
  let tabs = null;
  try {
    tabs = new BroadcastChannel('magnat');
    tabs.onmessage = e => {
      if (!e.data || !e.data.take || App.mode !== 'host' || App.code !== e.data.take) return;
      reset(); closeModal(); applyTheme(homeThemeId()); show('home'); setBusy(null); refreshResume();
      toast('Ta partie continue dans un autre onglet.', '', 6000);
    };
  } catch (e) { /* navigateur ancien : rien à faire */ }

  // Arrivée par un lien : l'accueil propose d'abord d'entrer dans cette partie, ou de la reprendre si c'est la mienne.
  function renderInvite() {
    const pc = readHash(), h = LS.get('magnat-host', null);
    const mine = !!pc && !!h && !!h.st && h.code === pc.code, back = !!pc && !mine && !!seat(pc.code);
    App.invite = pc ? { code: pc.code, mine } : null;
    document.body.classList.toggle('invited', !!pc);
    $('#h-inv').hidden = $('#h-invgo').hidden = !pc;
    if (!pc) return;
    $('#h-code').value = pc.code;
    $('#h-inv').innerHTML = pc.qui ? `<span>${mine || back ? 'Ta partie continue avec' : 'On t\'attend dans la partie de'}</span><b class="nom">${esc(pc.qui)}</b>`
      : `<span>${mine || back ? 'Ta partie t\'attend' : 'On t\'attend dans la partie'}</span><b>${esc(pc.code)}</b>`;
    $('#h-invgo').innerHTML = `<button class="btn big green" data-act="invite-go">${mine ? 'Reprendre ma partie' : back ? 'Revenir dans la partie' : 'Rejoindre la partie'}</button>` +
      '<button class="link" data-act="invite-no">Plutôt créer une partie ou jouer contre des bots</button>';
  }
  function inviteGo() {
    const i = App.invite;
    if (!i) return;
    if (i.mine) hostResume(); else clientJoin(i.code);
  }

  /* ================= réseau =================
     Un joueur fait tourner la partie sur son appareil : l'hôte. Les autres lui envoient leurs actions et reçoivent l'état complet.
     Si l'hôte disparaît, un invité prend la suite avec le dernier état reçu ; l'hôte qui revient retrouve sa place, comme simple joueur.
     « term » compte les relèves : l'état au numéro le plus élevé fait foi, partout. */
  // Version des échanges : tout le monde doit avoir la même version du jeu.
  const PROTO = 11;
  const DELAY = App.delay = {
    online: 16000, // sans nouvelles depuis ce temps-là : joueur hors ligne
    auto: 10000,   // on attend encore ce temps-là un joueur absent dont c'est le tour, puis un bot joue pour lui
    lost: 13000,   // silence de l'hôte : on le dit absent
    take: 7000,    // … et on prend la suite après ce délai
    step: 4000,    // écart entre deux candidats à la relève : un seul se lance
    hold: 1500     // de retour d'une coupure, l'hôte écoute d'abord si quelqu'un l'a remplacé
  };
  const sealed = sec => M.hash('magnat|' + App.code + '|' + sec);
  const seenOn = pid => Date.now() - (App.seen[pid] || 0) < DELAY.online;
  const byCid = (s, cid) => s.players.find(p => p.cid === cid && !p.ai) || null;
  // Les autres humains de la partie, chacun sur son appareil.
  const mates = s => (s ? s.players.filter(p => p.cid && !p.ai && p.id !== App.myPid) : []);
  // Cet état ou ce battement de cœur vient-il d'un hôte plus récent (1), du même (0) ou d'un ancien (-1) ?
  function rankOf(m) {
    const t = m.term || 0, a = m.hid || '', b = App.hid || '';
    if (t !== App.term) return t > App.term ? 1 : -1;
    return a === b ? 0 : !a ? -1 : !b || a < b ? 1 : -1;
  }
  const send = (k, o) => !!App.link && App.link.pub(App.base + k, JSON.stringify(o));
  const reply = (cid, err, soft) => send('r', { to: cid, err, soft }); // soft : une information, pas un refus

  function onNet(topic, raw) {
    const k = topic.slice(App.base.length);
    if (App.mode === 'host' && (k === 's' || k === 'h') && raw.startsWith(`{"hid":"${App.hid}"`)) return; // l'écho de mes propres messages
    if (k === 's' && raw === '') { if (App.mode === 'client' && App.view && App.view.phase === 'lobby') { toast("L'hôte a fermé la partie.", 'err'); leave(); } return; }
    let m;
    try { m = JSON.parse(raw); } catch (e) { return; }
    if (!m || typeof m !== 'object') return;
    switch (k) {
      case 'c': onChat(m); return;
      case 's': onState(m); return;
      case 'h': onBeat(m); return;
      case 'p': if (App.mode === 'host') hostSees(m); return;
      case 'a': if (App.mode === 'host' && !App.hold) hostAsked(m); return;
      case 'r': if (App.mode === 'client' && m.to === App.cid) {
        App.pending = false; App.sent = null; App.joins = 9;
        if (m.err) { toast(String(m.err).slice(0, 160), m.soft ? '' : 'err', 4500); sfx(m.soft ? 'pop' : 'error'); }
        renderControls();
        if (App.modalKind) renderModal();
      }
    }
  }

  function wire() {
    App.link.onmsg = onNet;
    App.link.onstate = ok => {
      updateNet();
      App.quietFrom = Date.now(); App.hostOff = null; // le silence de l'hôte se compte à partir du moment où je suis de nouveau connecté
      if (App.mode === 'host') { if (ok) hostBack(0); else if (mates(App.st).length) { App.hold = true; renderControls(); } }
      else if (ok) sendJoin(); else renderControls();
    };
    ['s', 'h', 'c', 'a', 'p', 'r'].forEach(k => App.link.sub(App.base + k));
    App.quietFrom = App.tickAt = Date.now();
    App.timers.push(M.tick.every(1000, netTick));
  }
  function netTick() {
    const t = Date.now(), slept = t - App.tickAt > 8000; // l'appareil s'est endormi : ce que je crois savoir des autres n'est plus à jour
    App.tickAt = t;
    if (slept) { App.quietFrom = t; if (App.mode === 'host') hostBack(2500); }
    App.beat++;
    if (App.mode === 'host') { if (App.beat % 4 === 0) heartbeat(); hostWatch(); }
    else if (App.mode === 'client') { if (App.beat % 4 === 0) presence(); clientWatch(); }
  }
  // La page redevient visible, le réseau revient : on vérifie la connexion sans attendre.
  function wakeUp() { if (App.link) App.link.check(); keepAwake(); }

  /* ----- hôte ----- */
  function hostSees(m) {
    const p = typeof m.pid === 'string' && App.st ? E.playerById(App.st, m.pid) : null;
    if (!p || p.ai || p.cid !== m.cid) return;
    if (m.bye) { // il ferme la page (1) ou il quitte la partie (2) : inutile d'attendre qu'il se taise
      App.seen[p.id] = 0;
      if (m.bye === 2 && App.st.phase === 'lobby') { E.removePlayer(App.st, p.id); toast(p.name + ' est parti'); lobbyChanged(); }
      else if (m.bye === 2) App.left[p.id] = 1;
      heartbeat();
      return;
    }
    const was = seenOn(p.id);
    App.seen[p.id] = Date.now(); delete App.left[p.id];
    if (!was) heartbeat();
  }
  function hostAsked(m) {
    if (m.t === 'join') hostJoin(m);
    else if (m.t === 'sync') publish([]);
    else if (m.t === 'act') hostAct(m);
    else if (m.t === 'auto') hostAuto(m);
    else if (m.t === 'seat') hostSeat(m);
  }
  const ids = m => ({ cid: String(m.cid || '').slice(0, 24), k: m.sec ? sealed(String(m.sec).slice(0, 48)) : '' });
  function seated(p) { App.seen[p.id] = Date.now(); delete App.left[p.id]; publish([]); save(); refreshAfterLobbyChange(); heartbeat(); }

  function hostJoin(m) {
    const s = App.st, { cid, k } = ids(m);
    if (!s || !cid || !k) return;
    // Un ancien fichier ne connaît pas les nouvelles règles : la partie planterait chez lui.
    if (m.v !== PROTO) { reply(cid, "Ton jeu n'est pas à jour : recharge la page, ou demande le nouveau fichier Magnat à l'hôte, puis rejoins la partie."); return; }
    let p = byCid(s, cid);
    if (p && p.k !== k) { reply(cid, 'Identifiant déjà utilisé.'); return; }
    if (p) { App.seen[p.id] = Date.now(); delete App.left[p.id]; publish([]); heartbeat(); return; }
    if (m.pid && (p = E.playerById(s, m.pid)) && !p.ai && p.k === k) { p.cid = cid; s.seq++; seated(p); return; }
    if (s.phase === 'lobby') {
      try { p = E.addPlayer(s, { name: m.name, color: m.color, cid, k }); } catch (e) { reply(cid, e.message); return; }
      seated(p);
      sfx('pop');
      toast(p.name + ' a rejoint la partie');
      return;
    }
    // Même pseudo qu'un joueur hors ligne : c'est lui, sur un autre appareil.
    const name = String(m.name || '').trim().toLowerCase();
    p = s.players.find(q => !q.out && !q.ai && q.id !== App.myPid && q.cid && q.name.toLowerCase() === name && !seenOn(q.id));
    if (p) { p.k = k; p.cid = cid; s.seq++; seated(p); toast(p.name + ' a repris sa place'); return; }
    publish([]); heartbeat();
    reply(cid, s.phase === 'play' && s.players.some(q => q.ai && !q.out) ? 'La partie a déjà commencé : regarde-la, ou prends la place d\'un bot.' : 'La partie a déjà commencé : tu la regardes en spectateur.', true);
  }

  const owns = (p, m) => !!p && !p.ai && !!p.k && p.k === ids(m).k;
  function hostAct(m) {
    const s = App.st, p = s && E.playerById(s, m.pid);
    if (!owns(p, m)) { reply(m.cid, 'Action refusée.'); return; }
    App.seen[p.id] = Date.now(); delete App.left[p.id];
    if (m.n && App.done[p.id] === m.n) { publish([]); return; } // déjà fait : c'est ma réponse qui s'était perdue
    if (p.bot && p.auto) commit(E.setBot(s, p.id, false));
    if (p.bot) { reply(m.cid, 'Un bot joue ton pion : touche « Reprendre la main ».'); return; }
    const r = E.act(s, p.id, m.a || {});
    if (!r.ok) { reply(m.cid, r.err); return; }
    App.done[p.id] = m.n;
    commit(r.ev);
  }
  // Un joueur confie son pion à un bot (il s'absente), ou reprend la main.
  function hostAuto(m) {
    const p = App.st && E.playerById(App.st, m.pid);
    if (!owns(p, m)) return;
    const ev = E.setBot(App.st, p.id, !!m.on);
    if (ev.length) commit(ev); else publish([]);
  }
  // Un ami arrive en cours de partie : il prend la place d'un bot.
  function hostSeat(m) {
    const s = App.st, { cid, k } = ids(m), p = s && E.playerById(s, m.pid);
    if (!p || !cid || !k || byCid(s, cid)) return;
    const ev = E.seat(s, p.id, { name: m.name, cid, k });
    if (!ev) { reply(cid, 'Cette place n\'est plus libre.'); publish([]); return; }
    App.seen[p.id] = Date.now();
    commit(ev); heartbeat();
    toast(`${p.name} arrive dans la partie !`); sfx('pop');
  }

  function heartbeat() {
    if (App.mode !== 'host' || !App.link || !App.st || App.hold) return;
    const on = App.st.players.filter(p => isOnline(p.id)).map(p => p.id);
    send('h', { hid: App.hid, term: App.term, t: Date.now(), on, q: App.st.seq });
    const key = on.join(',');
    if (key !== App.lastOn) { App.lastOn = key; if (App.st.phase === 'lobby') renderLobby(); else { renderPlayers(); renderControls(); } }
  }

  // Chaque seconde : un absent dont c'est le tour est remplacé par un bot ; dès qu'il revient, il retrouve sa place.
  function hostWatch() {
    const s = App.st;
    if (!s || s.phase !== 'play' || App.hold) return;
    s.players.forEach(p => {
      if (p.ai || p.out || !p.bot || !p.auto || !seenOn(p.id)) return;
      commit(E.setBot(s, p.id, false));
      toast(p.name + ' est de retour'); sfx('pop');
    });
    const p = awaited(s), gone = p && !p.ai && !p.bot && p.id !== App.myPid && !seenOn(p.id);
    if (!gone) { App.missing = null; return; }
    if (App.missing !== p.id) { App.missing = p.id; App.missAt = Date.now(); }
    if (App.left[p.id] || Date.now() - App.missAt >= DELAY.auto) { App.missing = null; commit(E.setBot(s, p.id, true, true)); }
  }

  // De retour d'une coupure : avant de continuer, on demande si quelqu'un a pris la suite. Sans réponse, la partie est toujours à nous.
  function hostBack(more) {
    if (App.mode !== 'host' || !App.link || !App.link.ok) return;
    if (!mates(App.st).length) { App.hold = false; publish([]); heartbeat(); renderControls(); return; }
    App.hold = true; renderControls();
    send('a', { t: 'sync' });
    const gen = App.gen;
    M.tick.clear(App.holdT);
    App.holdT = M.tick.after(DELAY.hold + (more || 0), () => {
      if (gen !== App.gen || App.mode !== 'host' || !App.link.ok) return;
      App.hold = false;
      publish([]); heartbeat();
      if (App.st.phase === 'lobby') renderLobby(); else renderControls();
    });
  }
  // Un autre hôte, d'un rang plus élevé : il a pris la suite pendant mon absence. Je redeviens un joueur comme les autres.
  function stepDown(m) {
    const pid = App.myPid;
    M.tick.clear(App.holdT);
    Object.assign(App, { mode: 'client', hold: false, term: -1, hid: null, lastSeq: -1, pending: false, gotBeat: false, savedPid: pid, hostSeen: Date.now(), quietFrom: Date.now(), hostOff: null });
    LS.del('magnat-host'); LS.set('magnat-lastjoin', { code: App.code });
    App.seatKey = null; keepSeat(App.code, { cid: App.cid, sec: App.sec, pid });
    sendJoin();
    if (m.st) onState(m);
    toast('La partie a continué pendant ton absence : tu retrouves ta place.', '', 5000);
    updateNet();
  }

  const newHid = cid => cid + '.' + rid(4); // un numéro par prise en main : deux onglets du même joueur ne se confondent pas
  const hostWill = (hid, code) => ({ topic: M.Net.base(code) + 'h', msg: JSON.stringify({ hid, off: 1 }) }); // envoyé par le relais si ma connexion casse
  async function hostCreate() {
    const name = homeName();
    if (!name) return;
    setBusy('Connexion au relais en ligne…');
    const cid = 'h' + rid(10), hid = newHid(cid), part = M.Net.codePart();
    let conn;
    try { conn = await M.Net.connectAny(cid, bi => hostWill(hid, part + (bi + 1)), SALLE && SALLE.code ? +SALLE.code[5] - 1 : 0); } // d'abord le relais du salon : tout le monde y est déjà
    catch (e) { setBusy(null); toast('Aucun relais joignable. Vérifie ta connexion internet.', 'err'); return; }
    reset();
    Object.assign(App, { mode: 'host', cid, hid, term: 1, sec: rid(20), link: conn.m, bi: conn.bi, code: part + (conn.bi + 1) });
    App.base = M.Net.base(App.code);
    App.st = E.newState();
    const me = E.addPlayer(App.st, { name, color: App.color, cid, k: sealed(App.sec) });
    App.myPid = App.st.host = me.id; App.mine = new Set([me.id]);
    wire();
    publish([]); heartbeat(); save();
    setBusy(null);
    App.view = clone(App.st);
    show('lobby'); renderLobby(); syncHash();
  }

  async function hostResume() {
    let d = LS.get('magnat-host', null);
    if (!d || !d.st || !$('#h-busy').hidden) return;
    setBusy('Reconnexion à ta partie…');
    if (tabs) { tabs.postMessage({ take: d.code }); await new Promise(r => setTimeout(r, 150)); d = LS.get('magnat-host', null) || d; } // l'autre onglet s'arrête, on reprend son dernier état
    let link;
    const hid = newHid(d.cid);
    try { link = await M.Net.connect(d.bi, d.cid, hostWill(hid, d.code)); }
    catch (e) { setBusy(null); toast('Relais injoignable, réessaie dans un instant.', 'err'); return; }
    reset();
    const sec = d.sec || (d.secrets && d.secrets[d.hostPid]) || rid(20);
    Object.assign(App, { mode: 'host', hold: true, cid: d.cid, hid: d.hid || d.cid, term: d.term || 0, sec, link, code: d.code, bi: d.bi, myPid: d.hostPid });
    App.base = M.Net.base(d.code);
    App.mine = new Set([d.hostPid]);
    App.st = d.st;
    // Partie d'une version d'avant : les secrets deviennent des empreintes.
    if (d.secrets) App.st.players.forEach(p => { if (d.secrets[p.id]) p.k = sealed(d.secrets[p.id]); });
    { const me = E.playerById(App.st, d.hostPid); if (me) { me.k = sealed(sec); me.cid = d.cid; } }
    App.st.host = d.hostPid;
    syncHash();
    const gen = App.gen, took = new Promise(res => { App.gotState = () => { App.gotState = null; res(true); }; M.tick.after(DELAY.hold, () => res(false)); });
    wire();
    send('a', { t: 'sync' });
    const other = await took; // quelqu'un a pris la suite : son état est arrivé, on est entré comme joueur
    if (gen !== App.gen) return;
    App.gotState = null;
    setBusy(null);
    if (other || App.mode !== 'host') return;
    App.term++; App.hid = hid; App.hold = false;
    App.st.seq += 1;
    publish([]); heartbeat(); save();
    enterCurrent();
  }

  // Un ancien hôte s'est réveillé et a publié son vieil état : je remontre où on en est.
  function defend() {
    if (App.hold || Date.now() - (App.defended || 0) < 2000) return;
    App.defended = Date.now();
    publish([]); heartbeat();
  }

  /* ----- invité ----- */
  function onBeat(m) {
    const c = rankOf(m), out = m.off || m.bye;
    if (App.mode === 'host') {
      if (!out) { if (c > 0) stepDown(m); else if (c < 0) defend(); }
      return;
    }
    if (out) { if (m.hid === App.hid) { App.hostOff = { t: Date.now(), bye: !!m.bye }; updateNet(); clientWatch(); } return; }
    if (c < 0) return;
    if (c > 0) { askState(Infinity); return; } // un nouvel hôte dont je n'ai pas encore l'état
    App.gotBeat = true; App.hostSeen = Date.now(); App.hostOff = null;
    App.onlineSet = new Set(Array.isArray(m.on) ? m.on : []);
    updateNet();
    if (m.q > App.lastSeq) askState(m.q);
  }

  // L'hôte annonce une partie plus avancée que la mienne : l'état s'est perdu en route, je le redemande.
  function askState(q) {
    if (App.resync) return;
    const gen = App.gen, term = App.term;
    App.resync = M.tick.after(700, () => {
      App.resync = null;
      if (gen === App.gen && App.link && (q === Infinity ? term === App.term : q > App.lastSeq)) send('a', { t: 'sync' });
    });
  }

  function onState(m) {
    if (!m.st || typeof m.seq !== 'number' || !Array.isArray(m.st.players)) return;
    const c = rankOf(m);
    if (App.mode === 'host') { if (c > 0) stepDown(m); else if (c < 0) defend(); return; }
    if (c < 0 || (c === 0 && m.seq <= App.lastSeq)) return;
    App.old = m.v !== PROTO;
    if (App.old && !App.warnedV) { App.warnedV = true; toast("L'hôte n'a pas la même version du jeu : rechargez la page tous les deux, ou envoyez-vous le dernier fichier Magnat.", 'err'); }
    const contiguous = c === 0 && App.lastSeq >= 0 && m.seq === App.lastSeq + 1;
    App.lastSeq = m.seq; App.term = m.term || 0; App.hid = m.hid || '';
    App.st = m.st;
    App.pending = false; App.sent = null;
    App.hostSeen = Date.now(); App.hostOff = null;
    const me = byCid(m.st, App.cid);
    if (App.myPid && !me && m.st.phase === 'lobby' && !App.gotState) { toast("L'hôte t'a retiré de la salle d'attente.", 'err'); leave(); return; }
    App.myPid = me ? me.id : null;
    App.mine = new Set(me ? [me.id] : []);
    if (me) keepSeat(App.code, { cid: App.cid, sec: App.sec, pid: me.id });
    applyTheme(m.st.opts && m.st.opts.theme); // avant d'afficher quoi que ce soit : tout le monde voit le même plateau
    if (App.gotState) App.gotState();
    updateNet();
    if (m.st.phase === 'lobby') {
      App.stats = {};
      App.view = clone(m.st);
      App.overShown = false;
      if (App.modalKind === 'over') closeModal();
      if (!$('#lobby').classList.contains('on')) show('lobby');
      renderLobby();
      return;
    }
    if (!$('#game').classList.contains('on')) {
      show('game');
      App.view = clone(m.st);
      App.overShown = m.st.phase === 'over';
      renderAll();
      startClock(); callMe();
      // L'état affiché est déjà le bon : on ne rejoue que l'annonce du tour.
      if (contiguous && Array.isArray(m.ev)) enqueue(m.ev.filter(e => e.k === 'turn'), m.st);
      return;
    }
    enqueue(contiguous && Array.isArray(m.ev) ? m.ev : [], m.st);
  }

  const presence = bye => send('p', { cid: App.cid, pid: App.myPid, bye });
  function sendJoin() { send('a', { t: 'join', v: PROTO, cid: App.cid, sec: App.sec, name: App.name, color: App.color, pid: App.myPid || App.savedPid || null }); }

  // Depuis combien de temps l'hôte se tait, alors que moi je suis bien connecté.
  function silence() {
    const t = Date.now(), q = t - Math.max(App.hostSeen, App.quietFrom), off = App.hostOff;
    return off ? Math.max(q, t - off.t + DELAY.lost + (off.bye ? DELAY.take : 0)) : q;
  }
  // Ceux qui peuvent prendre la suite, dans l'ordre de la table : d'abord les joueurs en ligne.
  function heirs(s) {
    const on = p => (p.id === App.myPid || App.onlineSet.has(p.id) ? 0 : 1);
    return s.players.filter(p => p.cid && !p.ai && (p.id !== s.host || p.id === App.myPid)).sort((a, b) => on(a) - on(b) || a.out - b.out);
  }
  function clientWatch() {
    const s = App.st, was = App.takeIn;
    App.takeIn = null;
    // Mon action est partie il y a un moment, sans réponse : elle s'est peut-être perdue, je la renvoie telle quelle (l'hôte ne la jouera qu'une fois).
    if (App.pending && App.sent && App.link.ok && Date.now() - App.sent.t > 2600) {
      if (App.sent.n < 3) { App.sent.n++; App.sent.t = Date.now(); send('a', App.sent.m); }
      else { App.pending = false; App.sent = null; renderControls(); if (App.modalKind) renderModal(); toast("Pas de réponse de l'hôte… réessaie.", 'err'); }
    }
    if (s && s.phase === 'lobby' && !App.myPid && App.link.ok && (App.joins || 0) < 4 && App.beat % 3 === 0) { App.joins = (App.joins || 0) + 1; sendJoin(); }
    if (!s || !App.link.ok || App.old || silence() < DELAY.lost) { if (was != null) renderControls(); return; }
    const r = heirs(s).findIndex(p => p.id === App.myPid);
    if (r >= 0) {
      const left = DELAY.lost + DELAY.take + r * DELAY.step - silence();
      if (left <= 0) { takeOver(); return; }
      App.takeIn = Math.ceil(left / 1000);
    } else App.takeIn = 0;
    if (App.takeIn !== was) { updateNet(); if (s.phase === 'lobby') renderLobby(); else renderControls(); }
  }

  // L'hôte ne répond plus : cet appareil fait tourner la partie à sa place, à partir du dernier état reçu.
  function takeOver() {
    const s = clone(App.st), me = E.playerById(s, App.myPid), old = s.host === App.myPid ? null : E.playerById(s, s.host), on = App.onlineSet, t = Date.now();
    if (!me) return;
    App.st = s;
    App.seen = {}; App.left = {}; App.done = {};
    s.players.forEach(p => { if (p.cid && p.id !== me.id && p.id !== s.host && on.has(p.id)) App.seen[p.id] = t; });
    if (old && App.hostOff && App.hostOff.bye) App.left[old.id] = 1;
    Object.assign(App, { mode: 'host', term: App.term + 1, hid: newHid(App.cid), hostOff: null, hold: false, pending: false, sent: null, takeIn: null, lastOn: null });
    s.host = me.id; s.seq = App.lastSeq;
    const gone = old ? old.name : 'L\'hôte';
    const ev = E.note(s, `${gone} n'est plus là : ${me.name} fait maintenant tourner la partie.`);
    LS.del('magnat-lastjoin');
    if (s.phase === 'lobby') { publish([]); save(); App.view = clone(s); renderLobby(); } else commit(ev);
    heartbeat(); updateNet();
    toast(`${gone} n'est plus là : la partie continue sur ton appareil.`, '', 5000);
    sfx('pop');
  }

  async function clientJoin(raw) {
    if (!$('#h-busy').hidden) return; // connexion déjà en cours
    const pc = M.Net.parseCode(raw);
    if (!pc) { toast('Code invalide : 6 caractères, par exemple K7XQM1.', 'err'); return; }
    const name = homeName();
    if (!name) return;
    setBusy('Connexion à la partie ' + pc.code + '…');
    const saved = seat(pc.code, name);
    const cid = saved ? saved.cid : 'c' + rid(10), sec = saved ? saved.sec : rid(20);
    let link;
    try { link = await M.Net.connect(pc.bi, cid + rid(4), null); } // identifiant de connexion unique : deux onglets du même joueur ne se coupent pas
    catch (e) { setBusy(null); toast('Impossible de joindre le relais. Vérifie ta connexion.', 'err'); return; }
    reset();
    Object.assign(App, { mode: 'client', link, cid, sec, code: pc.code, bi: pc.bi, name, savedPid: saved ? saved.pid : null });
    App.base = M.Net.base(pc.code);
    // On se présente tout de suite : l'hôte répond en republiant l'état (utile si le relais ne garde pas le dernier état).
    const got = new Promise(res => { App.gotState = () => { App.gotState = null; res(true); }; setTimeout(() => res(false), 10000); });
    wire();
    sendJoin();
    if (!(await got)) {
      App.gotState = null;
      setBusy(null);
      leave(true);
      toast("Partie introuvable : vérifie le code et que l'hôte a bien le jeu ouvert.", 'err');
      return;
    }
    setBusy(null);
    LS.set('magnat-lastjoin', { code: pc.code });
    syncHash();
  }

  // Laisser un bot jouer à sa place, ou reprendre la main.
  function autopilot(pid, on) {
    const s = App.st, p = s && E.playerById(s, pid);
    if (!p || p.ai || p.out || !!p.bot === !!on) return;
    if (App.mode === 'client') send('a', { t: 'auto', cid: App.cid, sec: App.sec, pid, on });
    else { commit(E.setBot(s, pid, on)); if (App.mode === 'local') App.mine = new Set(s.players.filter(q => !q.ai).map(q => q.id)); }
  }
  function takeSeat(pid) {
    if (App.mode !== 'client' || App.myPid) return;
    send('a', { t: 'seat', cid: App.cid, sec: App.sec, pid, name: App.name });
  }

  /* ----- « c'est à toi » : même onglet caché, même téléphone posé ----- */
  // Celui qu'on attend : le joueur à qui une offre s'adresse, sinon celui dont c'est le tour.
  function awaited(v) {
    if (!v || v.phase !== 'play') return null;
    return E.playerById(v, v.trade ? v.trade.to : v.deal ? v.deal.to : (v.players[v.turn] || {}).id);
  }
  function callMe() {
    const v = App.view, p = awaited(v), mine = !!p && App.mine.has(p.id) && !p.bot && App.mode !== 'local';
    const key = mine ? v.round + '|' + v.turn + '|' + (v.trade ? 't' : v.deal ? 'd' : '') : null;
    if (key === App.called) return;
    App.called = key;
    if (!mine) { ringTitle(false); return; }
    if (document.hidden) { sfx('turn'); ringTitle(true); }
    buzz([45]);
  }
  function buzz(p) { try { if (navigator.vibrate && App.buzz !== false && window.matchMedia('(pointer: coarse)').matches) navigator.vibrate(p); } catch (e) { /* refusé */ } }
  // Le titre de l'onglet clignote tant qu'on n'est pas revenu dessus.
  let ringT = null, title0 = '';
  function ringTitle(on) {
    if (!on) { if (ringT) { M.tick.clear(ringT); ringT = null; TOP.title = title0; } return; }
    if (ringT) return;
    title0 = TOP.title;
    let k = 0;
    ringT = M.tick.every(900, () => { TOP.title = ++k % 2 ? '🔔 À toi de jouer !' : title0; });
    TOP.title = '🔔 À toi de jouer !';
  }
  // « Réveiller » un joueur qui tarde : une sonnerie chez lui, pas plus d'une fois toutes les dix secondes.
  function wakePlayer(pid) {
    if (!App.link || Date.now() - (App.wokeAt || 0) < 10000) return;
    App.wokeAt = Date.now();
    const me = App.myPid && App.view ? E.playerById(App.view, App.myPid) : null;
    send('c', { cid: App.cid, name: me ? me.name : App.name || 'Un spectateur', wake: pid });
    renderControls();
    M.tick.after(10100, renderControls);
  }
  function onWake(m) {
    const v = App.view, p = v && v.phase === 'play' && typeof m.wake === 'string' ? E.playerById(v, m.wake) : null;
    if (!p || Date.now() - (App.rungAt || 0) < 3000) return;
    App.rungAt = Date.now();
    emote(p.id, '⏰');
    if (!App.mine.has(p.id)) { sfx('pop'); return; }
    sfx('wake'); buzz([120, 80, 120, 80, 200]);
    if (document.hidden) ringTitle(true);
    const el = $('#dock .panel') || $('#panel');
    if (el) { el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); }
    toast(`${String(m.name || 'Quelqu\'un').slice(0, 16)} te réveille : c'est à toi !`, 'wake', 4500);
  }
  // L'écran du téléphone reste allumé pendant la partie.
  let lock = null;
  async function keepAwake() {
    const want = !document.hidden && !!App.view && App.view.phase === 'play' && $('#game').classList.contains('on');
    if (!navigator.wakeLock || !!lock === want) return;
    if (!want) { const l = lock; lock = null; l.release().catch(() => {}); return; }
    try { lock = await navigator.wakeLock.request('screen'); lock.addEventListener('release', () => { lock = null; }); } catch (e) { lock = null; }
  }

  /* ----- le chrono (option de la partie) : passé le délai, le coup se joue tout seul ----- */
  function startClock() {
    const v = App.view, key = v && v.phase === 'play' ? v.seq : null;
    if (App.clock && App.clock.key === key) return;
    App.clock = { key, t: Date.now() };
  }
  function timeLeft(v) { // en secondes, ou null
    const lim = v && v.opts && v.opts.timer, p = lim ? awaited(v) : null;
    return p && !p.bot && App.clock ? lim - (Date.now() - App.clock.t) / 1000 : null;
  }
  function clockTick() {
    if (!App.mode || App.busy || cutOff()) return;
    const s = App.mode === 'client' ? App.view : App.st, left = timeLeft(s);
    if (left == null) return;
    const p = awaited(s), sec = Math.ceil(left);
    if (sec > 0 && sec <= 5 && sec !== App.ticked && App.mine.has(p.id)) { App.ticked = sec; sfx('tick'); }
    if (App.mode === 'client' || left > -1.2) return; // un peu de marge pour un clic de dernière seconde
    const ev = [{ k: 'late', p: p.id }];
    for (let n = 0; n < 40; n++) {
      const a = s.trade ? { k: 'tradeNo' } : s.deal ? { k: 'dealNo' } : s.step === 'debt' ? M.Bot.decide(s, p.id) || { k: 'bankrupt' } : botFallback(s), r = E.act(s, p.id, a);
      if (!r.ok) { console.warn('[chrono]', r.err); break; }
      ev.push(...r.ev);
      if (s.step !== 'debt' || awaited(s) !== p) break;
    }
    if (ev.length > 1) commit(ev);
  }

  /* ================= journal et discussion : masqués au départ, le bouton du haut les affiche ================= */
  function setLog(open, keep) {
    App.logOpen = !!open;
    const box = $('#g-logbox'), btn = $('#g-logbtn');
    if (box) box.hidden = !App.logOpen;
    if (btn) {
      const what = App.mode && App.mode !== 'local' ? 'le journal et la discussion' : 'le journal';
      const t = (App.logOpen ? 'Masquer ' : 'Afficher ') + what;
      btn.classList.toggle('on', App.logOpen);
      btn.setAttribute('aria-expanded', App.logOpen ? 'true' : 'false');
      if (btn.title !== t) { btn.title = t; btn.setAttribute('aria-label', t); }
      if (App.logOpen) btn.classList.remove('unread');
    }
    if (App.logOpen) {
      // la discussion était déjà l'onglet ouvert : les nouveaux messages sont lus
      const tab = $('[data-tab="chat"]');
      if (tab && tab.classList.contains('on')) { tab.classList.remove('unread'); const l = $('#chat-list'); if (l) l.scrollTop = l.scrollHeight; }
    }
    if (!keep) LS.set('magnat-log', App.logOpen);
  }

  /* ================= plein écran ================= */
  const fsEl = () => TOP.fullscreenElement || TOP.webkitFullscreenElement || null;
  const fsOK = () => !!(TOP.fullscreenEnabled || TOP.webkitFullscreenEnabled);
  function toggleFull() {
    const d = document.documentElement, refused = () => toast('Le navigateur a refusé le plein écran.', 'err');
    if (SALLE) { SALLE.plein(!fsEl()).catch(refused); return; }
    try {
      if (fsEl()) {
        const x = document.exitFullscreen || document.webkitExitFullscreen, r = x && x.call(document);
        if (r && r.catch) r.catch(() => {});
        return;
      }
      const req = d.requestFullscreen || d.webkitRequestFullscreen;
      if (!req) { toast("Le plein écran n'est pas disponible sur cet appareil.", 'err'); return; }
      const r = req.call(d);
      if (r && r.catch) r.catch(refused);
    } catch (e) { refused(); }
  }
  function syncFull() {
    const b = $('#g-full'), on = !!fsEl();
    if (b) {
      b.hidden = !fsOK(); // iPhone : pas de plein écran pour une page, le bouton disparaît
      b.innerHTML = on ? ICON.unfull : ICON.full;
      b.title = on ? 'Quitter le plein écran' : 'Plein écran';
      b.setAttribute('aria-label', b.title);
      b.classList.toggle('on', on);
    }
    if (App.modalKind === 'menu') renderModal();
    fitTopbar();
  }

  /* ================= chat ================= */
  function onChat(m) {
    if (m.wake) { onWake(m); return; }
    if (typeof m.text !== 'string' || !m.text.trim()) return;
    const list = $('#chat-list');
    if (!list) return;
    const row = document.createElement('p'), nm = document.createElement('b'), tx = document.createElement('span');
    nm.textContent = String(m.name || '?').slice(0, 16);
    nm.style.color = shade(okColor(m.color), -0.25);
    tx.textContent = ' ' + m.text.slice(0, 200);
    row.append(nm, tx);
    list.appendChild(row);
    while (list.children.length > 80) list.firstChild.remove();
    list.scrollTop = list.scrollHeight;
    const only = m.text.trim();
    if (EMOTES.includes(only)) {
      const v = App.view, p = v && v.players && (v.players.find(q => q.cid && q.cid === m.cid) || v.players.find(q => q.name === m.name));
      if (p) emote(p.id, only);
      if (m.cid !== App.cid) sfx('pop');
      return;
    }
    if (m.cid === App.cid) return;
    const tab = $('[data-tab="chat"]');
    if (tab && !tab.classList.contains('on')) tab.classList.add('unread');
    // Discussion masquée : une pastille sur le bouton du haut, et le message s'affiche un instant en haut de l'écran.
    if (!App.logOpen) {
      const btn = $('#g-logbtn');
      if (btn) btn.classList.add('unread');
      if (tab) tab.classList.add('unread');
      const t = m.text.trim();
      toast(String(m.name || '?').slice(0, 16) + ' : ' + (t.length > 90 ? t.slice(0, 90) + '…' : t));
    }
    sfx('pop');
  }
  function sendChat(text) {
    text = text.trim().slice(0, 200);
    if (!text || !App.link) return;
    const me = App.myPid && App.st ? E.playerById(App.st, App.myPid) : null;
    App.link.pub(App.base + 'c', JSON.stringify({ cid: App.cid, name: me ? me.name : App.name || 'Spectateur', color: me ? me.color : '#777777', text }));
  }

  /* ================= salle d'attente ================= */
  function refreshAfterLobbyChange() {
    if (App.st && App.st.phase === 'lobby') { App.view = clone(App.st); renderLobby(); } else if (App.st) { App.view = clone(App.st); renderAll(); }
  }

  function renderLobby() {
    const s = App.mode === 'client' ? App.view : App.st;
    if (!s) return;
    const host = App.mode !== 'client', local = App.mode === 'local';
    applyTheme(s.opts && s.opts.theme);
    renderThemes(host);
    const codeBox = $('#l-code');
    codeBox.hidden = local;
    if (SALLE) codeBox.innerHTML = '<span>Ceux du salon te rejoignent d\'un clic. Les autres ont besoin du lien.</span><div class="row"><button class="btn small" data-act="copyinvite">Inviter tes potes</button></div>';
    else if (!local) codeBox.innerHTML = `${SITE ? `<button class="qr-mini" data-act="qr" title="Agrandir le QR code" aria-label="Agrandir le QR code">${M.QR.svg(inviteURL())}</button>` : ''}<span>Code de la partie</span><b>${esc(App.code)}</b><div class="row">${SITE ? `<button class="btn small" data-act="copyinvite">${canShare ? 'Envoyer le lien' : 'Copier le lien d\'invitation'}</button><button class="btn small ghost" data-act="copycode">Copier le code</button><button class="btn small ghost qr-b" data-act="qr">QR code</button>`
      : '<button class="btn small" data-act="copycode">Copier le code</button><button class="btn small ghost" data-act="copyinvite">Copier une invitation</button>'}</div>`;
    $('#l-title').textContent = local ? 'Partie sur cet écran' : "Salle d'attente";
    $('#l-help').textContent = local ? 'Ajoute les joueurs assis devant cet écran et, si tu veux, des bots. 2 à 6 joueurs.'
      : host ? (SALLE ? 'Tes potes passent la porte de Magnat, et ils sont là. Tu peux compléter la table avec des bots.' : SITE ? 'Envoie le lien à tes potes : ils cliquent, tapent leur pseudo, et ils sont là. Tu peux compléter la table avec des bots.' : 'Envoie ce code à tes potes : ils ouvrent le jeu, tapent leur pseudo, puis le code dans « Rejoindre ». Tu peux compléter la table avec des bots.')
        : App.takeIn != null ? `L'hôte ne répond plus. ${App.takeIn ? `Dans ${App.takeIn} s, tu prends sa suite` : 'Un autre joueur prend sa suite'}…`
          : App.myPid ? "Tu es bien dans la salle. La partie démarre quand l'hôte la lance." : "On demande une place à l'hôte…";
    const rows = s.players.map(p => {
      const tags = [];
      if (!local && s.host === p.id) tags.push('<span class="tag">hôte</span>');
      if (p.bot) tags.push('<span class="tag">bot</span>');
      if (p.cid && p.cid === App.cid && !local) tags.push('<span class="tag me">toi</span>');
      if (!local && !p.bot && !isOnline(p.id)) tags.push('<span class="tag off">hors ligne</span>');
      if (p.w) tags.push(`<span class="tag win" title="Parties gagnées à cette table">${Bilan.CUP}${p.w}</span>`);
      const kick = host && p.id !== App.myPid && (local ? s.players.length > 1 : true) ? `<button class="x" data-act="kick" data-pid="${p.id}" aria-label="Retirer ${esc(p.name)}">×</button>` : '';
      return `<li style="--c:${okColor(p.color)}"><span class="pm">${pawnPic(p.color, 'lb' + p.id)}</span><span class="nm">${esc(p.name)}</span>${tags.join('')}${kick}</li>`;
    });
    for (let k = s.players.length; k < 6; k++) rows.push('<li class="free"><span class="pm"></span><span class="nm">Place libre</span></li>');
    $('#l-players').innerHTML = rows.join('');
    $('#l-hostbox').hidden = !host;
    $('#l-wait').hidden = host;
    $('#l-addhuman').hidden = !local;
    const o = s.opts;
    $('#o-cash').value = String(o.cash); $('#o-jackpot').checked = !!o.jackpot; $('#o-double').checked = !!o.doubleGo; $('#o-limit').value = String(o.limit); $('#o-timer').value = String(o.timer || 0); $('#o-trade').checked = !!o.trade;
    $$('#l-opts select, #l-opts input').forEach(i => { i.disabled = !host; });
    $('#l-opts-ro').innerHTML = host ? '' : rulesOpts();
    const full = s.players.length >= 6;
    $('[data-act="addbot"]').disabled = full;
    const addH = $('[data-act="addhuman"]');
    if (addH) addH.disabled = full;
    $('[data-act="start"]').disabled = s.players.length < 2;
    $('#l-count').textContent = s.players.length < 2 ? 'Il faut au moins 2 joueurs (ajoute un bot pour tester).' : `${s.players.length} joueurs à la table.`;
  }

  // Les quatre plateaux, en affiches. L'hôte clique ; les invités voient le choix en direct.
  function renderThemes(host) {
    const cur = M.THEME.id;
    $('#l-themes').innerHTML = `<div class="lbl">Plateau${host ? '' : ' choisi par l\'hôte'}</div><div class="th-list">` + M.THEME_IDS.map(id => {
      const t = M.THEMES[id];
      return `<button class="th-card${id === cur ? ' on' : ''}" data-act="theme" data-t="${id}"${host ? '' : ' disabled'} aria-pressed="${id === cur}"><i>${M.artOf(id, t.poster)}</i><b>${esc(t.title)}</b><small>${esc(t.sub)}</small></button>`;
    }).join('') + '</div>';
  }
  function lobbyTheme(id) {
    const s = App.st;
    if (!s || App.mode === 'client' || s.phase !== 'lobby' || !M.THEMES[id] || s.opts.theme === id) return;
    LS.set('magnat-theme', id);
    E.setOpts(s, { ...s.opts, theme: id });
    // Les bots prennent les noms du nouveau plateau.
    const all = new Set(M.THEME_IDS.flatMap(k => M.THEMES[k].bots)), used = new Set(s.players.filter(p => !all.has(p.name)).map(p => p.name)), names = M.THEMES[id].bots.filter(n => !used.has(n));
    s.players.forEach(p => { if (p.bot && all.has(p.name) && names.length) p.name = names.shift(); });
    sfx('card');
    lobbyChanged();
  }

  function lobbyChanged() {
    if (App.mode === 'host') publish([]);
    save();
    App.view = clone(App.st);
    renderLobby();
  }

  function addBot() {
    const s = App.st, used = new Set(s.players.map(p => p.name));
    const name = (M.BOT_NAMES.find(n => !used.has(n)) || 'Bot ' + (s.players.length + 1));
    try { E.addPlayer(s, { name, bot: true }); } catch (e) { toast(e.message, 'err'); return; }
    lobbyChanged();
  }

  function addHuman() {
    const inp = $('#l-hname'), name = inp.value.trim();
    if (!name) { toast('Donne un pseudo au joueur.', 'err'); inp.focus(); return; }
    try { E.addPlayer(App.st, { name }); } catch (e) { toast(e.message, 'err'); return; }
    inp.value = '';
    lobbyChanged();
  }

  function readOpts() {
    E.setOpts(App.st, { cash: $('#o-cash').value, jackpot: $('#o-jackpot').checked, doubleGo: $('#o-double').checked, limit: $('#o-limit').value, timer: $('#o-timer').value, trade: $('#o-trade').checked, theme: App.st.opts.theme });
    lobbyChanged();
  }

  function startGame() {
    let ev;
    try { ev = E.start(App.st); } catch (e) { toast(e.message, 'err'); return; }
    if (App.mode === 'local') App.mine = new Set(App.st.players.filter(p => !p.bot).map(p => p.id));
    App.overShown = false; App.stats = {};
    App.view = clone(App.st);
    App.view.log = []; // le message d'ouverture arrive avec les événements
    show('game');
    renderAll();
    commit(ev);
  }

  function rematch() {
    const old = App.st, s = E.newState();
    E.setOpts(s, old.opts);
    s.nid = old.nid;
    s.seq = old.seq + 1; s.host = old.host;
    old.players.forEach(p => s.players.push({ id: p.id, name: p.name, color: p.color, bot: !!p.ai, ai: !!p.ai, cid: p.cid, k: p.k, cash: 0, pos: 0, jail: false, jt: 0, cards: [], out: false, w: (p.w || 0) + (old.winner === p.id ? 1 : 0) }));
    App.st = s;
    App.overShown = false;
    closeModal();
    lobbyChanged();
    show('lobby');
  }

  function enterCurrent() {
    const s = App.st;
    if (App.mode === 'local') App.mine = new Set(s.players.filter(p => !p.ai).map(p => p.id));
    applyTheme(s.opts && s.opts.theme);
    App.view = clone(s);
    if (s.phase === 'lobby') { show('lobby'); renderLobby(); return; }
    App.overShown = s.phase === 'over';
    { const k = LS.get('magnat-stats', null); App.stats = k && k.k === statKey() ? k.s || {} : {}; }
    show('game');
    renderAll();
    startClock(); callMe();
  }

  /* ================= accueil ================= */
  function setBusy(msg) {
    const el = $('#h-busy');
    el.textContent = msg || '';
    el.hidden = !msg;
    $$('#home button').forEach(b => { b.disabled = !!msg; });
  }

  function homeName() {
    const v = $('#h-name').value.trim().slice(0, 16);
    if (!v) { toast("Choisis d'abord ton pseudo.", 'err'); $('#h-name').focus(); return null; }
    LS.set('magnat-name', v);
    App.name = v;
    return v;
  }

  function renderColors() {
    $('#h-colors').innerHTML = M.COLORS.map(c => `<button class="sw${c.c === App.color ? ' on' : ''}" data-act="color" data-c="${c.c}" title="${c.n}" aria-label="Pion ${c.n}" aria-pressed="${c.c === App.color}">${pawnPic(c.c, 'h' + c.n)}</button>`).join('');
    const tn = V3.thumbs && V3.TOKENS[App.color];
    $('#h-tok').textContent = tn ? 'Ta figurine : ' + tn.toLowerCase() : '';
  }

  function refreshResume() {
    renderInvite();
    $('#h-hall').hidden = !Bilan.count();
    const h = LS.get('magnat-host', null), l = LS.get('magnat-local', null), j = LS.get('magnat-lastjoin', null), out = [], inv = App.invite && App.invite.code;
    if (h && h.st && h.st.phase !== 'over' && h.code !== inv) out.push(`<button class="btn ghost" data-act="resume-host">Reprendre ma partie en ligne · ${esc(h.code)}</button>`);
    if (l && l.st && l.st.phase === 'play') out.push('<button class="btn ghost" data-act="resume-local">Reprendre la partie sur cet écran</button>');
    if (j && j.code && j.code !== inv && !(h && h.code === j.code)) out.push(`<button class="btn ghost" data-act="rejoin" data-code="${esc(j.code)}">Revenir dans la partie ${esc(j.code)}</button>`);
    $('#h-resume').innerHTML = out.join('');
  }

  function reset() {
    App.gen++;
    clearTimeout(App.aeT); clearTimeout(App.overT); shakeDice(false); document.body.classList.remove('fin3'); tomBye(); M.Tom.raz(); App.tomTop = null;
    if (App.link) { try { App.link.close(); } catch (e) { /* rien */ } }
    App.timers.forEach(k => M.tick.clear(k));
    M.tick.clear(App.holdT); ringTitle(false);
    Object.assign(App, {
      mode: null, st: null, view: null, mine: new Set(), myPid: null, queue: [], busy: false, pending: false,
      link: null, code: null, base: '', sec: null, lastSeq: -1, term: -1, hid: null, seen: {}, left: {}, done: {}, onlineSet: new Set(), hostSeen: 0, gotBeat: false,
      hold: false, hostOff: null, takeIn: null, sent: null, missing: null, old: false, beat: 0, lastOn: null, clock: null, called: null,
      overShown: false, timers: [], savedPid: null, lastHuman: null, gotState: null, joins: 0, ordered: null, aeK: null, byMove: false
    });
    Object.keys(App.pawnEls).forEach(id => App.pawnEls[id].remove());
    App.pawnEls = {};
    const chat = $('#chat-list'), tab = $('[data-tab="chat"]'), lb = $('#g-logbtn');
    if (chat) chat.innerHTML = '';
    if (tab) tab.classList.remove('unread');
    if (lb) lb.classList.remove('unread');
    App.plCur = null;
    App.destEl = null; App.side3 = 0; App.stats = {};
    if (V3.ready) V3.dest(null);
    App.dealKey = null; // le chrono d'une offre de bot ne survit pas à la partie
    $$('.tile.dest').forEach(t => t.classList.remove('dest', 'dest-out'));
  }

  const others = () => (App.mode === 'host' ? mates(App.st).filter(p => seenOn(p.id)) : []); // ceux qui peuvent continuer sans moi
  function leave(keep) { // keep : on n'est pas parti exprès, l'invitation reste à l'écran
    const s = App.st;
    if (App.mode === 'host' && App.link && s) {
      if (others().length && App.link.ok && !App.hold) { // je laisse la partie au joueur suivant, qui prend la suite tout de suite
        if (s.phase === 'lobby') E.removePlayer(s, App.myPid);
        else { App.seatKey = null; keepSeat(App.code, { cid: App.cid, sec: App.sec, pid: App.myPid }); LS.set('magnat-lastjoin', { code: App.code }); }
        publish([]);
        send('h', { hid: App.hid, term: App.term, bye: 1 });
        LS.del('magnat-host');
      } else if (s.phase === 'lobby') {
        App.link.pub(App.base + 's', '', true); // efface la salle d'attente du relais
        LS.del('magnat-host');
      } else if (s.phase === 'over') LS.del('magnat-host');
      else if (mates(s).length) send('h', { hid: App.hid, term: App.term, bye: 1 }); // je ne vois plus personne, mais si quelqu'un est là quand même, il prend la suite sans attendre
    } else if (App.mode === 'client' && !keep && App.myPid) {
      presence(2);
      if (s && s.phase === 'lobby') LS.del('magnat-lastjoin');
    }
    if (App.mode === 'local' && App.st && App.st.phase !== 'play') LS.del('magnat-local');
    if (!keep) setHash(null);
    reset();
    closeModal();
    applyTheme(homeThemeId());
    show('home');
    setBusy(null);
    refreshResume();
  }

  /* ================= événements ================= */
  function onAction(k, d) {
    switch (k) {
      case 'roll': if (Date.now() < (App.noRoll || 0)) return; // falls through
      case 'end': case 'buy': case 'pass': case 'payJail': case 'useCard': case 'rollJail': case 'payDebt':
        App.do({ k }); return;
      case 'build': case 'sell': case 'mortgage': case 'unmortgage':
        App.do({ k, tile: +d.tile }); return;
      case 'bankrupt':
        confirmBox('Faire faillite ?', 'Tu quittes la partie : tes biens et ton argent reviennent à ton créancier.', 'Je fais faillite', () => App.do({ k: 'bankrupt' }));
        return;
      case 'manage': openModal('manage'); return;
      case 'propose': App.do({ k: 'propose', tile: +d.tile }); return; // prix fixe, calculé par l'hôte
      case 'dealYes': case 'dealNo': App.reply(k === 'dealYes'); return;
      case 'dealCancel': App.do({ k: 'dealCancel' }); return;
      case 'trade': openTrade(d.pid, d.tile == null ? null : +d.tile); return;
      case 'tr-who': case 'tr-tile': case 'tr-cash': case 'tr-fair': case 'tr-idea': editTrade(k, d); return;
      case 'tr-send': { const t = App.tr; if (t) App.do({ k: 'trade', to: t.to, give: t.give, get: t.get, cash: t.cash }); return; }
      case 'tr-see': openModal('offer'); return;
      case 'tradeYes': case 'tradeNo': App.reply(k === 'tradeYes'); return;
      case 'tradeCancel': App.do({ k: 'tradeCancel' }); return;
      case 'ladder': ladderQuip(); return;
      case 'theme-prev': case 'theme-next': { const L = M.THEME_IDS; homeTheme(L[(L.indexOf(M.THEME.id) + (k === 'theme-next' ? 1 : L.length - 1)) % L.length]); return; }
      case 'theme': if (App.st) lobbyTheme(d.t); else homeTheme(d.t); return;
      case 'gfx': LS.set('magnat-gfx', d.g); if (d.g === '2d') { App.want3 = App.gfxLost = false; use3d(false); } else boot3d(true); return;
      case 'speed': setSpeed(d.s ? +d.s : App.speed === 1 ? 1.5 : App.speed === 1.5 ? 2.2 : 1); return;
      case 'top3': App.top3 = V3.toggleTop(); viewTools(); return;
      case 'recam': V3.reset(); if (App.top3) { App.top3 = V3.toggleTop(false); viewTools(); } return;
      case 'emotes': toggleEmotes(); return;
      case 'emote': sendChat(d.e); toggleEmotes(false); return;
      case 'close': closeModal(); return;
      case 'confirm-yes': { const fn = App.confirmFn; App.confirmFn = null; closeModal(); if (fn) fn(); return; }
      case 'menu': openModal('menu'); return;
      case 'log': setLog(!App.logOpen); return;
      case 'fullscreen': if (App.modalKind === 'menu') closeModal(); toggleFull(); return;
      case 'rules': openModal('rules'); return;
      case 'showover': clearTimeout(App.overT); if (V3.on && !V3.podiumOn()) V3.podium(podiumList(App.view), { quick: true }); openModal('over'); return;
      case 'hall': openModal('hall'); return;
      case 'fiche': openModal('fiche', d.pid); return;
      case 'qr': openModal('qr'); return;
      case 'photo': souvenir($('#modal [data-act="photo"]')); return;
      case 'hall-clear': App.confirmFn = () => { Bilan.clear(); refreshResume(); toast('Palmarès effacé.'); }; openModal('confirm', { title: 'Effacer le palmarès ?', text: 'Toutes les parties enregistrées sur cet appareil seront oubliées.', yes: 'Effacer' }); return;
      case 'sound': {
        const s = M.sfx;
        if (s.isMuted() || s.getVolume() === 0) { s.setMuted(false); if (s.getVolume() === 0) s.setVolume(0.5); sfx('pop'); }
        else s.setMuted(true);
        syncSound();
        return;
      }
      case 'music': { // couper la musique, ou la remettre à son dernier niveau
        const s = M.sfx;
        if (s.getMusic() > 0 && !s.isMuted()) s.setMusic(0);
        else { if (s.isMuted()) s.setMuted(false); if (s.getMusic() === 0) s.setMusic(s.lastMusic() || 0.45); }
        syncSound();
        return;
      }
      case 'volpop': toggleVolPop(); return;
      case 'copycode': copy(App.code, 'Code copié !'); return;
      case 'copyinvite': invite(); return;
      case 'leave':
        if (App.st && App.st.phase === 'play' && App.mode !== 'local') confirmBox('Quitter la partie ?', App.mode === 'host' && !others().length ? 'La partie est mise en pause. Tu pourras la reprendre depuis l\'accueil.' : 'La partie continue : un bot joue ton pion en attendant. Tu pourras revenir quand tu veux, tu retrouveras ta place.', 'Quitter', () => leave());
        else leave();
        return;
      case 'tobot': { const p = App.mode === 'host' && E.playerById(App.st, d.pid); if (p) autopilot(p.id, !p.bot); return; }
      case 'autopilot': closeModal(); autopilot(d.pid, !!d.on); return;
      case 'handback': autopilot(App.myPid, false); return;
      case 'seat': takeSeat(d.pid); return;
      case 'wake': wakePlayer(d.pid); return;
      case 'rematch': if (App.mode !== 'client') rematch(); return;
      // accueil
      case 'color': App.color = d.c; LS.set('magnat-color', d.c); renderColors(); return;
      case 'create': hostCreate(); return;
      case 'invite-go': inviteGo(); return;
      case 'invite-no': if (SALLE && App.invite) App.sansInvite = App.invite.code; setHash(null); applyTheme(homeThemeId()); refreshResume(); return;
      case 'join': clientJoin($('#h-code').value); return;
      case 'rejoin': $('#h-code').value = d.code; clientJoin(d.code); return;
      case 'local': {
        const name = homeName();
        if (!name) return;
        reset();
        App.mode = 'local';
        App.st = E.newState();
        E.addPlayer(App.st, { name, color: App.color });
        App.view = clone(App.st);
        show('lobby'); renderLobby();
        return;
      }
      case 'resume-host': hostResume(); return;
      case 'resume-local': { const s = LS.get('magnat-local', null); if (!s || !s.st) return; setHash(null); reset(); App.mode = 'local'; App.st = s.st; enterCurrent(); return; }
      case 'home-rules': openModal('rules'); return;
      // salle d'attente
      case 'addbot': if (App.mode !== 'client') addBot(); return;
      case 'addhuman': if (App.mode === 'local') addHuman(); return;
      case 'kick': {
        if (App.mode === 'client') return;
        try { E.removePlayer(App.st, d.pid); } catch (e) { toast(e.message, 'err'); return; }
        lobbyChanged();
        return;
      }
      case 'start': if (App.mode !== 'client') startGame(); return;
    }
  }

  /* ================= son : volume ================= */
  function soundIcon() {
    const v = M.sfx.getVolume();
    return M.sfx.isMuted() || (v === 0 && M.sfx.getMusic() === 0) ? ICON.mute : v < 0.45 ? ICON.soundLow : ICON.sound;
  }
  // Chaque ligne« couper + curseur + valeur », remplie par syncSound (dans la bulle du bouton son et dans le menu).
  // Le bouton des effets coupe tout le son ; celui de la musique ne coupe que la musique.
  function volRowHTML() {
    return '<div class="volrow"><button class="vol-mute" data-act="sound"></button>' +
      '<input type="range" min="0" max="100" step="5" data-vol aria-label="Volume des effets sonores"><output class="vol-v"></output></div>';
  }
  function musRowHTML() {
    return '<div class="musrow"><button class="vol-mute" data-act="music"></button>' +
      '<input type="range" min="0" max="100" step="5" data-mus aria-label="Volume de la musique"><output class="vol-v"></output></div>';
  }
  function syncSound(src) {
    const s = M.sfx, m = s.isMuted(), v = Math.round(s.getVolume() * 100), mv = Math.round(s.getMusic() * 100), off = m || v === 0;
    const b = $('#g-sound');
    if (b) {
      b.innerHTML = soundIcon();
      b.title = m ? 'Son coupé' : 'Effets ' + (v ? v + ' %' : 'coupés') + ' · musique ' + (mv ? mv + ' %' : 'coupée');
      b.setAttribute('aria-label', 'Régler le son et la musique');
    }
    $$('.volrow').forEach(r => {
      const mb = $('.vol-mute', r), inp = $('input[data-vol]', r), out = $('.vol-v', r);
      mb.innerHTML = off ? ICON.mute : v < 45 ? ICON.soundLow : ICON.sound;
      mb.setAttribute('aria-label', off ? 'Activer le son' : 'Couper le son');
      mb.title = mb.getAttribute('aria-label');
      if (inp !== src) inp.value = m ? 0 : v;
      out.textContent = off ? 'Coupé' : v + ' %';
    });
    $$('.musrow').forEach(r => {
      const mb = $('.vol-mute', r), inp = $('input[data-mus]', r), out = $('.vol-v', r), moff = m || mv === 0;
      mb.innerHTML = moff ? ICON.musicOff : ICON.music;
      mb.setAttribute('aria-label', moff ? 'Remettre la musique' : 'Couper la musique');
      mb.title = mb.getAttribute('aria-label');
      if (inp !== src) inp.value = m ? 0 : mv;
      out.textContent = moff ? 'Coupée' : mv + ' %';
    });
  }
  function placeVolPop() {
    const pop = $('#volpop'), btn = $('#g-sound');
    if (!pop || pop.hidden || !btn) return;
    const r = btn.getBoundingClientRect(), w = pop.offsetWidth;
    const left = Math.max(8, Math.min(window.innerWidth - w - 8, r.right - w));
    pop.style.top = Math.round(r.bottom + 9) + 'px';
    pop.style.left = Math.round(left) + 'px';
    pop.style.setProperty('--ax', Math.round(left + w - (r.left + r.width / 2) - 6) + 'px');
  }
  function toggleVolPop(open) {
    const pop = $('#volpop'), btn = $('#g-sound');
    if (!pop || !btn) return;
    if (open === undefined) open = pop.hidden;
    if (!open && pop.hidden) return;
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (!open) { pop.hidden = true; pop.innerHTML = ''; return; }
    pop.innerHTML = '<div class="vp-head">Effets sonores</div>' + volRowHTML() + '<div class="vp-head vp-gap">Musique</div>' + musRowHTML();
    pop.hidden = false;
    syncSound();
    placeVolPop();
    const i = $('input[data-vol]', pop);
    if (i) i.focus({ preventScroll: true });
  }

  // Réglages du menu, gardés sur l'appareil.
  function setOpt(k, on, el) {
    if (k === 'autoend') { App.autoEnd = on; LS.set('magnat-autoend', on); App.aeK = null; clearTimeout(App.aeT); if (App.view && !App.busy) renderControls(); }
    else if (k === 'buzz') { App.buzz = on; LS.set('magnat-buzz', on); if (on) buzz([60]); }
    else if (k === 'tips') { Aides.tips.set(on); if (App.view && !App.busy) renderControls(); }
    else if (k === 'tom') { App.tomOff = !on; LS.set('magnat-tom', on); if (!on) tomBye(); }
    else if (k === 'shake') askShake(on).then(ok => { App.shakeOn = on && ok; LS.set('magnat-shake', App.shakeOn); if (el) el.checked = App.shakeOn; if (on && !ok) toast('Le téléphone refuse l\'accès au mouvement.', 'err'); });
  }

  /* --- secouer les dés : bouton gardé appuyé, ou téléphone secoué pour de vrai --- */
  const rollBtn = () => { const v = App.view, b = $('#panel [data-act="roll"]'); return b && !b.disabled && v && v.phase === 'play' && v.step === 'roll' && !App.modalKind ? b : null; };
  function shakeDice(on) {
    if (!!on === !!App.shaking) return;
    App.shaking = on; if (V3.on) V3.rattle(on); else $('#tray') && $('#tray').classList.toggle('rattle', on);
    clearInterval(App.shkT); if (on) { const b = () => { sfx('dicehit', 0.12 + Math.random() * 0.4); buzz([9]); }; b(); App.shkT = setInterval(b, 105); }
  }
  function holdDice() {
    let id = null, t = 0;
    const free = () => { clearTimeout(t); id = null; };
    document.addEventListener('pointerdown', e => { const b = e.target.closest && e.target.closest('#panel [data-act="roll"]'); if (!b || b.disabled || e.button > 0) return; id = e.pointerId; clearTimeout(t); t = setTimeout(() => { if (id !== null && rollBtn()) shakeDice(true); }, 230); });
    document.addEventListener('pointerup', e => {
      if (e.pointerId !== id) return; free(); if (!App.shaking) return;
      const b = rollBtn(), r = b && b.getBoundingClientRect(), ok = r && e.clientX > r.left - 24 && e.clientX < r.right + 24 && e.clientY > r.top - 24 && e.clientY < r.bottom + 24;
      shakeDice(false); App.noRoll = Date.now() + 350; if (ok) App.do({ k: 'roll' }); // lâché ailleurs : les dés reviennent à leur place
    });
    document.addEventListener('pointercancel', e => { if (e.pointerId === id) { free(); shakeDice(false); } });
    document.addEventListener('contextmenu', e => { if (e.target.closest && e.target.closest('#panel [data-act="roll"]')) e.preventDefault(); }); // appui long : pas de menu du téléphone
  }
  // iPhone : le mouvement demande une autorisation, donnée depuis un geste.
  async function askShake(on) {
    if (!on) return true; if (!canMove) return false;
    try { return !DeviceMotionEvent.requestPermission || (await DeviceMotionEvent.requestPermission()) === 'granted'; } catch (e) { return false; }
  }
  let mv = null; // { x, y, z, n : secousses, t : la dernière }
  function onMotion(e) {
    if (!App.shakeOn) return; const a = e.accelerationIncludingGravity; if (!a || a.x == null) return;
    const now = Date.now(), d = mv ? Math.abs(a.x - mv.x) + Math.abs(a.y - mv.y) + Math.abs(a.z - mv.z) : 0, q = mv && now - mv.t < 700 ? mv : { n: 0, t: 0 };
    if (d > 17) { q.n++; q.t = now; } mv = { x: a.x, y: a.y, z: a.z, n: q.n, t: q.t };
    if (App.byMove) { if (now - mv.t > 260) { App.byMove = false; mv.n = 0; shakeDice(false); if (rollBtn()) App.do({ k: 'roll' }); } } // il s'arrête : les dés partent
    else if (mv.n >= 3 && !App.shaking && rollBtn()) { App.byMove = true; shakeDice(true); }
  }
  function bind() {
    holdDice(); if (canMove) window.addEventListener('devicemotion', onMotion);
    document.addEventListener('click', e => {
      const vp = $('#volpop');
      if (vp && !vp.hidden && !e.target.closest('#volpop, #g-sound')) toggleVolPop(false);
      const b = e.target.closest('[data-act]');
      if (b) { if (!b.disabled) onAction(b.dataset.act, b.dataset); return; }
      const pl = e.target.closest('.pl');
      const deed = e.target.closest('[data-deed]');
      if (pl && !(deed && !touch)) { openModal('fiche', pl.dataset.pid); return; } // sur un téléphone, les petits carrés sont trop fins : toute la plaque ouvre la fiche
      if (deed) { openModal('deed', +deed.dataset.deed); return; }
      const tile = e.target.closest('.tile');
      if (tile && T[+tile.dataset.i].price) { openModal('deed', +tile.dataset.i); return; }
      if (e.target.id === 'modal') closeModal();
      const tab = e.target.closest('[data-tab]');
      if (tab) {
        $$('[data-tab]').forEach(t => t.classList.toggle('on', t === tab));
        tab.classList.remove('unread');
        $$('.tabp').forEach(p => p.classList.toggle('on', p.id === 'g-' + tab.dataset.tab));
        if (tab.dataset.tab === 'chat') { const l = $('#chat-list'); l.scrollTop = l.scrollHeight; $('#chat-in').focus(); }
      }
    });
    // Curseur de volume : on entend le niveau pendant qu'on le règle.
    document.addEventListener('input', e => {
      const t = e.target;
      if (!t || !t.matches) return;
      if (t.matches('input[data-mus]')) { // la musique se règle en l'écoutant, sans bip par-dessus
        const mv = +t.value / 100;
        M.sfx.setMusic(mv);
        if (mv > 0 && M.sfx.isMuted()) M.sfx.setMuted(false);
        syncSound(t);
        return;
      }
      if (!t.matches('input[data-vol]')) return;
      const v = +t.value / 100;
      M.sfx.setVolume(v);
      if (v > 0 && M.sfx.isMuted()) M.sfx.setMuted(false);
      syncSound(t);
      const now = Date.now();
      if (now - (App.volTick || 0) > 140) { App.volTick = now; sfx('step'); }
    });
    document.addEventListener('change', e => {
      const t = e.target;
      if (!t || !t.matches) return;
      if (t.matches('input[data-vol]')) sfx('coin');
      else if (t.matches('input[data-xmas]')) setXmas(t.checked);
      else if (t.matches('input[data-opt]')) setOpt(t.dataset.opt, t.checked, t);
      else if (t.matches('input[data-autorot]')) {
        App.autoRot = t.checked;
        LS.set('magnat-autorot', App.autoRot);
        if (!App.autoRot) straighten();
        else if (!App.busy) autoTurn(true);
      }
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && !$('#volpop').hidden) { toggleVolPop(false); $('#g-sound').focus(); return; }
      if (e.key === 'Escape' && App.modalKind) closeModal();
      // Espace : le bouton principal du moment (lancer les dés, acheter, terminer…), sans viser à la souris.
      if (e.key === ' ' && !App.modalKind && !e.repeat && $('#game').classList.contains('on') && !e.target.closest('input, textarea, select, button, .tile, .pl') && !$('#cardshow').classList.contains('on')) {
        const b = $('#panel .btn.big:not(:disabled)');
        if (b) { e.preventDefault(); b.click(); }
      }
      if ((e.key === 'Enter' || e.key === ' ') && e.target.classList && (e.target.classList.contains('tile') || e.target.classList.contains('pl'))) { e.preventDefault(); e.target.click(); }
    });
    $('#h-code').addEventListener('keydown', e => { if (e.key === 'Enter') clientJoin(e.target.value); });
    $('#h-name').addEventListener('keydown', e => { if (e.key === 'Enter' && App.invite) inviteGo(); });
    $('#h-code').addEventListener('paste', e => { // un lien entier collé ici : on n'en garde que le code
      const m = /#([a-z0-9]{6})(?![a-z0-9])/i.exec((e.clipboardData || { getData: () => '' }).getData('text'));
      if (m) { e.preventDefault(); e.target.value = m[1].toUpperCase(); }
    });
    if (WEB) window.addEventListener('hashchange', onHash);
    if (SALLE) SALLE.surGens(() => { // un pote ouvre ou quitte une partie : l'accueil suit
      if (App.mode || !$('#home').classList.contains('on')) return;
      const i = readHash(), k = JSON.stringify(i); if (k === App.salleK) return;
      App.salleK = k; if (i && i.theme) applyTheme(i.theme); refreshResume();
    });
    $('#h-code').addEventListener('input', e => { e.target.value = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6); });
    $('#l-hname').addEventListener('keydown', e => { if (e.key === 'Enter') addHuman(); });
    $$('#l-opts select, #l-opts input').forEach(i => i.addEventListener('change', () => { if (App.mode !== 'client') readOpts(); }));
    $('#chat-form').addEventListener('submit', e => { e.preventDefault(); const i = $('#chat-in'); sendChat(i.value); i.value = ''; });
    window.addEventListener('resize', () => { placeVolPop(); Snow.resize(); clearTimeout(App.rsT); App.rsT = setTimeout(() => { fitTopbar(); sizeBoard(); placeAll(); placeLadder(); }, 120); });
    // Le plateau change de taille sans que la fenêtre bouge (barre des joueurs sur une ou deux lignes, plein écran…) :
    // pions et échelle suivent.
    if (window.ResizeObserver) new ResizeObserver(() => { clearTimeout(App.roT); App.roT = setTimeout(() => { sizeBoard(); placeAll(); placeLadder(); }, 40); }).observe($('#board'));
    if (SALLE) window.GD_plein = syncFull;
    document.addEventListener('fullscreenchange', syncFull);
    document.addEventListener('webkitfullscreenchange', syncFull);
    document.addEventListener('visibilitychange', () => { if (document.hidden) return; ringTitle(false); if (App.view && !App.busy) renderAll(); wakeUp(); });
    window.addEventListener('online', wakeUp);
    window.addEventListener('pageshow', e => { if (e.persisted) wakeUp(); });
    // Page fermée ou rechargée : on prévient, pour que les autres n'attendent pas (sans effet si le navigateur n'en laisse pas le temps).
    window.addEventListener('pagehide', () => { if (App.mode === 'client' && App.myPid) presence(1); });
  }

  // Sur écran étroit, les boutons d'action passent sous le plateau.
  const LAND = '(orientation: landscape) and (max-height: 520px) and (min-width: 560px)', land = window.matchMedia(LAND); // téléphone couché : à côté du plateau
  const narrow = window.matchMedia('(max-width: 899px), ' + LAND);
  function placePanel() {
    const p = $('#panel'), dest = narrow.matches || V3.on ? $('#dock') : $('.c-panel');
    if (p && dest && p.parentNode !== dest) dest.appendChild(p);
    fitPanel();
  }
  // Le panneau d'action doit toujours tenir en entier, boutons compris : au centre du plateau (vue classique) ou à côté (téléphone couché).
  // Le panneau se resserre, puis le bandeau MAGNAT cède sa place, puis le tout rétrécit un peu.
  function fitPanel() {
    const p = $('#panel'), box = p && p.parentNode, top = $('.c-top'); if (!p || !App.view || !$('#game').classList.contains('on')) return;
    p.classList.remove('tight', 'duo'); p.style.zoom = ''; top.classList.remove('off');
    const side = box.id === 'dock', c = side ? null : box.closest('.center'); if (side ? !land.matches : !c || !c.clientHeight) { top.style.removeProperty('--lk'); return; }
    const over = () => (side ? p.offsetHeight - innerHeight + $('.topbar').offsetHeight + 12 : box.offsetTop + box.offsetHeight + parseFloat(getComputedStyle(c).paddingBottom) - c.clientHeight);
    const bar = $('.ptop', p); // un nom long : l'heure et le tour passent au-dessus de l'enseigne, au lieu de se glisser dessous
    if (!side && bar && $('.who', bar).scrollWidth + 16 + 2 * Math.max(...$$('.hr, .rnd', bar).map(e => e.scrollWidth)) > bar.clientWidth) p.classList.add('duo');
    if (side) { if (over() > 1) p.classList.add('tight'); }
    else {
      const k = () => top.clientHeight / (c.clientWidth / 9.05 * 1.5); // hauteur du bandeau, rapportée à celle que demande le logo
      if (k() < 1 || over() > 1) p.classList.add('tight');
      if (k() < 0.55 || over() > 1) top.classList.add('off'); else top.style.setProperty('--lk', Math.min(1, k()).toFixed(2));
    }
    const o = over(); if (o > 1) p.style.zoom = Math.max(0.68, 1 - o / p.offsetHeight - 0.006).toFixed(3);
  }

  function init() {
    $('.lid-art').innerHTML = art('lid');
    placePanel();
    if (narrow.addEventListener) narrow.addEventListener('change', placePanel); else narrow.addListener(placePanel);
    if (SALLE) { // le pseudo de la loge, sauf si on en a choisi un autre ici
      const v = String(SALLE.moi().nom || '').trim().slice(0, 16), a = LS.get('magnat-name', '');
      if (v && (!a || a === LS.get('magnat-loge', ''))) { LS.set('magnat-name', v); LS.set('magnat-loge', v); }
      document.body.classList.add('salle'); $('[data-act="create"]').textContent = 'Jouer entre potes';
    }
    $('#h-name').value = LS.get('magnat-name', '');
    App.color = LS.get('magnat-color', M.COLORS[0].c);
    if (!M.COLORS.some(c => c.c === App.color)) App.color = M.COLORS[0].c;
    applyTheme(homeThemeId(), true);
    App.autoRot = LS.get('magnat-autorot', true) !== false;
    App.autoEnd = LS.get('magnat-autoend', false) === true; App.tomOff = LS.get('magnat-tom', true) === false; App.buzz = LS.get('magnat-buzz', true) !== false; App.shakeOn = canMove && LS.get('magnat-shake', false) === true;
    const hash = (location.hash || '').slice(1);
    if (M.Net.parseCode(hash)) $('#h-code').value = hash.toUpperCase();
    if (SITE) { $('#g-code').dataset.act = 'copyinvite'; $('#g-code').title = 'Inviter avec le lien'; }
    if (readHash() && !$('#h-name').value && window.matchMedia('(pointer: fine)').matches) $('#h-name').focus(); // invité sur ordinateur : il tape son pseudo, Entrée, et il y est
    refreshResume();
    syncSound();
    $('#g-menu').innerHTML = ICON.menu;
    $('#g-logbtn').innerHTML = ICON.log;
    setLog(LS.get('magnat-log', false) === true, true); // masqués tant qu'on ne les a pas affichés
    syncFull();
    setXmas(LS.get('magnat-xmas', true) !== false, true); // décor de Noël, sauf si on l'a coupé dans le menu
    bind();
    ambient();
    App.speed = [1, 1.5, 2.2].includes(LS.get('magnat-speed', 1)) ? LS.get('magnat-speed', 1) : 1;
    if (LS.get('magnat-gfx', '3d') !== '2d') setTimeout(() => boot3d(LS.get('magnat-gfx', '') === '3d'), 60);
    M.tick.every(160, botTick);
    M.tick.every(500, clockTick);
    M.tick.every(2000, () => {
      keepAwake();
      if (SALLE) setHash(App.code && !(App.view && App.view.phase === 'over') ? tag(App.code, M.THEME.id) : null); // partie finie : on n'y invite plus
      if (!App.mode || App.mode === 'local') return;
      updateNet();
      const v = App.view;
      if (!v || v.phase !== 'play') return;
      if (App.mode === 'client' && !App.busy) renderPlayers();
      const late = lateFriend(v), id = late && !App.busy ? late.id : null;
      if (id !== App.lateId) { App.lateId = id; renderControls(); }
    });
  }

  /* ================= tests automatiques (console : M.Test.sim()) ================= */
  M.Test = {
    // dealP : probabilité qu'un joueur arrêté chez un autre propose de lui racheter le terrain (0 = jamais). trade : échanges permis.
    sim(n, players, limit, maxActs, dealP, trade) {
      n = n || 50; players = players || 4; limit = limit || 0; maxActs = maxActs || 40000; dealP = dealP || 0;
      // deals.bot / botYes : offres faites d'elles-mêmes par les bots, et celles qui ont été acceptées.
      const out = { games: n, finished: 0, unfinished: 0, errors: [], rounds: [], invariant: 0, acts: 0, deals: { made: 0, yes: 0, blocked: 0, bot: 0, botYes: 0 }, trades: { made: 0, yes: 0 }, cards: 0, tomFrank: 0, roundEv: 0 };
      // Toutes les cartes doivent parler de Tom Frank.
      Object.keys(M.CARDS).forEach(d => M.CARDS[d].forEach((c, i) => { if (!/Tom Frank/.test(c.text)) out.errors.push('carte sans Tom Frank : ' + d + i); }));
      const watch = (r, s) => r.ev.forEach(e => {
        if (e.k === 'card') { out.cards++; if (/Tom Frank/.test(M.CARDS[e.deck][e.id].text)) out.tomFrank++; }
        if (e.k === 'round') { out.roundEv++; if (e.n !== s.round) out.errors.push('tour annoncé ' + e.n + ' ≠ ' + s.round); }
      });
      for (let g = 0; g < n; g++) {
        const s = E.newState();
        E.setOpts(s, { cash: 1500, limit, jackpot: g % 2 === 1, doubleGo: g % 3 === 0, trade: !!trade });
        for (let k = 0; k < players; k++) E.addPlayer(s, { name: 'Bot' + k, bot: true });
        E.start(s);
        let acts = 0, byBot = false;
        while (s.phase === 'play' && acts < maxActs) {
          const p = s.players[s.turn];
          // Une offre attend sa réponse : le tour est en pause, l'acheteur patiente, le propriétaire (bot) répond.
          if (s.deal) {
            const d = s.deal, buyer = E.playerById(s, d.from), seller = E.playerById(s, d.to);
            if (d.price !== E.dealPrice(d.tile)) { out.errors.push('prix non fixe : ' + d.price); break; }
            if (E.act(s, buyer.id, { k: 'roll' }).ok) { out.errors.push('le tour continue pendant une offre'); break; }
            if (M.Bot.decide(s, buyer.id) !== null) { out.errors.push("l'acheteur n'attend pas la réponse"); break; }
            const ti = d.tile, cb = buyer.cash, cs = seller.cash, ans = M.Bot.dealReply(s, seller.id);
            const r = E.act(s, seller.id, { k: ans });
            if (!r.ok) { out.errors.push('réponse : ' + r.err); break; }
            watch(r, s);
            if (ans === 'dealYes') {
              out.deals.yes++;
              if (byBot) out.deals.botYes++;
              if (s.own[ti].o !== buyer.id || buyer.cash !== cb - d.price || seller.cash !== cs + d.price) { out.invariant++; out.errors.push('rachat mal réglé'); break; }
            }
            acts++;
            continue;
          }
          if (s.trade) { // échange proposé : même attente, puis tout doit tomber juste
            const d = s.trade, a = E.playerById(s, d.from), b = E.playerById(s, d.to), sum = a.cash + b.cash, ca = a.cash;
            if (E.act(s, a.id, { k: s.step === 'end' ? 'end' : 'roll' }).ok) { out.errors.push('le tour continue pendant un échange'); break; }
            const k = M.Bot.tradeReply(s, b.id), r = E.act(s, b.id, { k });
            if (!r.ok) { out.errors.push('échange : ' + r.err); break; }
            watch(r, s); acts++;
            if (k === 'tradeYes') out.trades.yes++;
            const ok = k === 'tradeYes';
            if (a.cash + b.cash !== sum || a.cash !== ca - (ok ? d.cash : 0) || d.give.some(i => s.own[i].o !== (ok ? b : a).id) || d.get.some(i => s.own[i].o !== (ok ? a : b).id)) { out.invariant++; out.errors.push('échange mal réglé'); break; }
            continue;
          }
          // Comme un humain arrêté chez un autre joueur : une offre au hasard (dealP), à laquelle le propriétaire répondra.
          if (dealP && s.stay != null && E.DEAL_STEPS.includes(s.step) && s.own[s.stay].o && s.own[s.stay].o !== p.id && Math.random() < dealP) {
            const ti = s.stay;
            if (E.dealErr(s, p.id, ti)) { out.deals.blocked++; }
            else {
              const r = E.act(s, p.id, { k: 'propose', tile: ti, price: 1 }); // le prix envoyé doit être ignoré
              if (!r.ok) { out.errors.push('offre : ' + r.err); break; }
              out.deals.made++; byBot = false; acts++;
              continue;
            }
          }
          const a = M.Bot.decide(s, p.id);
          if (!a) { out.errors.push('aucune décision @' + s.step); break; }
          const r = E.act(s, p.id, a);
          if (!r.ok) { out.errors.push(r.err + ' ← ' + JSON.stringify(a) + ' @' + s.step); break; }
          if (a.k === 'propose') { out.deals.made++; out.deals.bot++; byBot = true; }
          if (a.k === 'trade') out.trades.made++;
          watch(r, s);
          acts++;
          if (s.players.some(q => q.cash < 0) || s.pot < 0) { out.invariant++; break; }
        }
        out.acts += acts;
        if (s.phase === 'over') { out.finished++; out.rounds.push(s.round); } else out.unfinished++;
      }
      out.rounds.sort((a, b) => a - b);
      out.medianRounds = out.rounds.length ? out.rounds[Math.floor(out.rounds.length / 2)] : null;
      out.rounds = out.rounds.length ? [out.rounds[0], out.rounds[out.rounds.length - 1]] : [];
      out.errors = out.errors.slice(0, 8);
      return out;
    }
  };

  M.applyTheme = applyTheme;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})(window.M);
