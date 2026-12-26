/* Les lieux où l'on joue : une salle dessinée (arche, vue, côtés), les couleurs de la table et les particules qui flottent. */
const DECORS = (() => {
/* petit hasard toujours identique, pour que le décor ne change pas d'une fois à l'autre */
const alea = g => () => (g = g * 16807 % 2147483647) / 2147483647;
const N = (x, d = 1) => +x.toFixed(d);

const LIEUX = {
  observatoire: { n: 'Observatoire', t1: '#5a35a8', t2: '#331b70', t3: '#1c0d44', bois: '#5c3420', or: '#e8b04a', mur: ['#24124f', '#0c0620'], ciel: ['#141a55', '#4a2f92', '#a95f9c'], cadre: '#120828', part: 'etoile', cote: 'biblio' },
  forge: { n: 'Forge', t1: '#a83a22', t2: '#5e1710', t3: '#2c0906', bois: '#3b2a26', or: '#ff9a3c', mur: ['#35110c', '#0e0403'], ciel: ['#3a0a05', '#c2380f', '#ffc24a'], cadre: '#170605', part: 'braise', cote: 'pilier' },
  lagon: { n: 'Lagon', t1: '#1f7fc4', t2: '#0f4585', t3: '#06204a', bois: '#1d4f63', or: '#8fe3ff', mur: ['#0c3a66', '#031124'], ciel: ['#063b78', '#0e7fb8', '#7fe6e0'], cadre: '#04182f', part: 'bulle', cote: 'corail' },
  clairiere: { n: 'Clairière', t1: '#2f8f58', t2: '#145634', t3: '#07291a', bois: '#5a3a1c', or: '#c8ec6a', mur: ['#0f3d2b', '#04130d'], ciel: ['#0d3b46', '#1e7a62', '#b8e08a'], cadre: '#05160f', part: 'luciole', cote: 'arbre' },
  orage: { n: 'Tour d’orage', t1: '#5c62a8', t2: '#2f3370', t3: '#15173a', bois: '#3a3f58', or: '#ffd23a', mur: ['#22264f', '#080918'], ciel: ['#14162f', '#3a3f78', '#7d82b8'], cadre: '#0a0b1c', part: 'pluie', cote: 'pilier' },
  arene: { n: 'Arène', t1: '#a3204a', t2: '#5c0f2c', t3: '#2a0614', bois: '#3a1a1e', or: '#ffd23a', mur: ['#3d0c20', '#0d0207'], ciel: ['#2a0412', '#8f1030', '#ff6a3a'], cadre: '#15030a', part: 'cendre', cote: 'banniere' },
  noel: { n: 'Nuit de Noël', t1: '#b3263a', t2: '#6e1226', t3: '#350812', bois: '#6b4423', or: '#ffd98a', mur: ['#1a2c5c', '#070d22'], ciel: ['#0d1b4a', '#2c5aa0', '#a9c8ee'], cadre: '#0a1024', part: 'neige', cote: 'biblio', noel: 1 },
  eclipse: { n: 'Éclipse', t1: '#4a3a66', t2: '#241738', t3: '#0d0716', bois: '#1a1224', or: '#ffc64a', mur: ['#160d24', '#030206'], ciel: ['#050309', '#1c0f2c', '#6b3a1c'], cadre: '#050308', part: 'or', cote: 'pilier' }
};

function vue(id, L) {
  const r = alea(id.length * 97 + 11), et = (n, o = .8) => { let s = ''; for (let i = 0; i < n; i++) s += `<circle cx="${N(520 + r() * 560)}" cy="${N(r() * 330)}" r="${N(.7 + r() * 1.8)}" fill="#fff" opacity="${N(o * (.35 + r() * .65), 2)}"/>`; return s; };
  const monts = (y, h, c, k = 9) => { let d = `M480 560V${y}`; for (let i = 0; i <= k; i++) d += `L${480 + i * 640 / k} ${N(y - (i % 2 ? h * (.55 + r() * .45) : r() * h * .2))}`; return `<path d="${d}V560Z" fill="${c}"/>`; };
  const sapin = (x, y, s, c) => `<path d="M${x} ${y - 90 * s}l${22 * s} ${34 * s}h${-9 * s}l${17 * s} ${26 * s}h${-10 * s}l${18 * s} ${30 * s}h${-76 * s}l${18 * s} ${-30 * s}h${-10 * s}l${17 * s} ${-26 * s}h${-9 * s}Z" fill="${c}"/>`;
  if (id === 'observatoire') return et(70) + `<circle cx="905" cy="118" r="78" fill="#ffe9b8" opacity=".12"/><circle cx="905" cy="118" r="52" fill="#ffe9b8"/><circle cx="888" cy="104" r="9" fill="#e9cf95"/><circle cx="922" cy="132" r="12" fill="#e9cf95"/><circle cx="916" cy="96" r="5" fill="#e9cf95"/><path d="M620 90l70 34" stroke="#fff" stroke-width="2.500" stroke-linecap="round" opacity=".7"/>` + monts(420, 120, '#3b2470') + monts(470, 80, '#23134d') + [560, 600, 660, 980, 1030].map((x, i) => sapin(x, 505, .8 + (i % 3) * .2, '#150a33')).join('');
  if (id === 'forge') return `<circle cx="800" cy="470" r="330" fill="#ff8a2a" opacity=".25"/><circle cx="800" cy="500" r="220" fill="#ffc24a" opacity=".35"/>` + monts(400, 170, '#5a1208', 7) + `<path d="M770 300q10 60-14 120t-20 140h130q-10-80-34-140t-6-120Z" fill="#ffd96a"/><path d="M784 300q6 70-6 120t-8 140h66q-6-80-20-140t0-120Z" fill="#fff3b8"/>` + monts(500, 60, '#2c0704');
  if (id === 'lagon') return [560, 700, 850, 980].map((x, i) => `<path d="M${x} -20L${x - 110} 560H${x + 30}L${x + 60}-20Z" fill="#fff" opacity="${.07 + i * .015}"/>`).join('') + [[620, 190, 1], [690, 240, .7], [960, 150, -1.1], [900, 300, -.8], [740, 330, .6]].map(([x, y, k]) => `<g transform="translate(${x} ${y}) scale(${k} ${Math.abs(k)})" fill="#063a66" opacity=".75"><ellipse rx="30" ry="13"/><path d="M-26 0L-48-14V14Z"/></g>`).join('') + monts(470, 90, '#0a5a86', 11) + monts(515, 60, '#063a5c', 13) + `<path d="M600 540q-14-70 6-120M620 540q4-60 30-90M1000 540q10-80-10-130M980 540q-8-50-30-80" stroke="#0b7a6a" stroke-width="12" fill="none" stroke-linecap="round"/>`;
  if (id === 'clairiere') return et(36, .7) + `<circle cx="720" cy="120" r="60" fill="#fff6c8" opacity=".9"/><circle cx="720" cy="120" r="110" fill="#fff6c8" opacity=".12"/>` + monts(410, 90, '#1c6a55', 11) + [520, 590, 650, 710, 890, 950, 1010, 1070].map((x, i) => sapin(x, 500 + (i % 2) * 20, 1.1 + (i % 3) * .3, i % 2 ? '#0f4a38' : '#0a3528')).join('') + `<path d="M480 560V500Q640 470 800 505T1120 500V560Z" fill="#06231a"/>`;
  if (id === 'orage') return [[600, 90, 150], [760, 60, 190], [940, 100, 170], [1040, 60, 130]].map(([x, y, w], i) => `<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${w * .32}" fill="${i % 2 ? '#2a2e5c' : '#1e2148'}"/>`).join('') + `<path d="M860 120L810 240H850L800 390L930 215H880L920 120Z" fill="#ffe58a"/><path d="M660 110L640 190H662L640 270" fill="none" stroke="#ffe58a" stroke-width="5" opacity=".7"/>` + monts(450, 110, '#1b1e44') + monts(505, 60, '#0f112a');
  if (id === 'arene') return `<circle cx="800" cy="190" r="86" fill="#ff4a3a"/><circle cx="800" cy="190" r="150" fill="#ff4a3a" opacity=".16"/>` + monts(400, 160, '#4d0a1e', 15) + `<path d="M480 560V430H560V400H600V430H700V390H740V430H860V390H900V430H1000V400H1040V430H1120V560Z" fill="#24040f"/>` + [540, 650, 800, 950, 1060].map(x => `<rect x="${x - 9}" y="470" width="18" height="30" rx="9" fill="#ff9a3c" opacity=".8"/>`).join('');
  if (id === 'noel') return et(50) + `<circle cx="910" cy="110" r="46" fill="#fff8df"/><circle cx="910" cy="110" r="84" fill="#fff8df" opacity=".12"/>` + monts(400, 100, '#5c86c4', 7) + `<path d="M480 560V450Q600 400 760 446T1120 430V560Z" fill="#dcebff"/>` + [[600, 446, 1], [690, 452, .8], [960, 440, 1.1]].map(([x, y, s]) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-26" y="-36" width="52" height="40" fill="#6b3a24"/><path d="M-36-34L0-66L36-34Z" fill="#fff"/><rect x="-8" y="-24" width="16" height="18" fill="#ffd36a"/><rect x="14" y="-64" width="9" height="20" fill="#4a2616"/></g>`).join('') + [540, 800, 860, 1050].map((x, i) => sapin(x, 500, .9 + (i % 2) * .4, '#17513f') + `<path d="M${x - 14} 470l14-24 14 24Z" fill="#fff" opacity=".8"/>`).join('') + `<path d="M480 560V512Q700 476 880 512T1120 500V560Z" fill="#f6fbff"/>`;
  let c = ''; for (let i = 0; i < 40; i++) { const a = i / 40 * 6.2832, q = 100 + (i % 2 ? 60 : 24) + r() * 26; c += `M${N(800 + Math.cos(a - .05) * 96)} ${N(200 + Math.sin(a - .05) * 96)}L${N(800 + Math.cos(a) * q)} ${N(200 + Math.sin(a) * q)}L${N(800 + Math.cos(a + .05) * 96)} ${N(200 + Math.sin(a + .05) * 96)}Z`; }
  return et(60, .9) + `<circle cx="800" cy="200" r="230" fill="#ffb52e" opacity=".1"/><path d="${c}" fill="#ffc64a" opacity=".8"/><circle cx="800" cy="200" r="100" fill="#fff1c4"/><circle cx="800" cy="200" r="93" fill="#050309"/>` + monts(470, 90, '#1a0d24') + monts(510, 60, '#0a0510');
}
function cotes(id, L) {
  const r = alea(id.length * 31 + 7); let s = '';
  if (L.cote === 'biblio') {
    const B = id === 'noel' ? ['#b3263a', '#1f7a4a', '#d9a441', '#2f5aa0', '#7a2438', '#e8dcc4'] : ['#8a3b52', '#2f6f86', '#c98a3a', '#5a3f9c', '#3f7f5a', '#a34a2a', '#d8c8a0'];
    for (const X of [-60, 1160]) {
      s += `<rect x="${X}" y="-10" width="500" height="920" fill="${L.cadre}"/><rect x="${X + 14}" y="-10" width="472" height="920" fill="#000" fill-opacity=".35"/>`;
      for (let y = 118; y < 900; y += 128) {
        for (let x = X + 26; x < X + 462;) { const w = 13 + r() * 20, h = 62 + r() * 40; if (r() < .1) { const c = ['#7fe6c8', '#ff8ab0', '#ffd23a'][Math.floor(r() * 3)]; s += `<g opacity=".85"><path d="M${N(x + 12)} ${y - 52}h16v18l12 22v12H${N(x)}v-12l12-22Z" fill="${c}" opacity=".5"/><path d="M${N(x + 3)} ${y - 14}h34v14H${N(x)}v-8Z" fill="${c}"/></g>`; x += 48; continue; } s += `<rect x="${N(x)}" y="${N(y - h)}" width="${N(w)}" height="${N(h)}" rx="2" fill="${B[Math.floor(r() * B.length)]}" opacity=".5"/><rect x="${N(x + 2)}" y="${N(y - h + 9)}" width="${N(w - 4)}" height="4" fill="#ffe3a0" opacity=".28"/>`; x += w + 3; }
        s += `<rect x="${X + 14}" y="${y}" width="472" height="10" fill="${L.bois}" opacity=".9"/>`;
      }
    }
  } else if (L.cote === 'pilier' || L.cote === 'banniere') {
    for (const X of [40, 270, 1210, 1440]) s += `<rect x="${X}" y="-10" width="120" height="920" fill="${L.cadre}"/><rect x="${X + 12}" y="-10" width="26" height="920" fill="#fff" fill-opacity=".05"/><rect x="${X - 14}" y="80" width="148" height="26" rx="4" fill="${L.bois}"/><rect x="${X - 8}" y="110" width="136" height="12" fill="${L.bois}" opacity=".6"/>`;
    for (const X of [215, 1385]) if (L.cote === 'banniere') s += `<path d="M${X - 50} 40H${X + 50}V330L${X} 290L${X - 50} 330Z" fill="#7a1232"/><path d="M${X - 50} 40H${X + 50}V54H${X - 50}Z" fill="${L.or}"/><g transform="translate(${X - 34} 110) scale(.68)">${CARTES.IC.skull(L.or, '#7a1232')}</g>`;
      else s += `<path d="M${X - 6} 300h12v90h-12Z" fill="${L.bois}"/><path d="M${X - 22} 280h44l-8 26h-28Z" fill="${L.bois}"/><path d="M${X} 190c22 34 28 50 20 74-6 16-34 16-40 0-6-22 6-32 20-74Z" fill="${L.or}"/><path d="M${X} 226c10 18 14 26 9 38-4 8-14 8-18 0-3-12 3-18 9-38Z" fill="#fff" opacity=".8"/><circle cx="${X}" cy="240" r="150" fill="${L.or}" opacity=".09"/>`;
  } else if (L.cote === 'arbre') {
    for (const [X, w] of [[-20, 190], [230, 110], [1260, 120], [1430, 200]]) s += `<path d="M${X} 910C${X + 20} 600 ${X + 24} 300 ${X - 20}-20H${X + w + 24}C${X + w - 10} 300 ${X + w - 14} 600 ${X + w + 26} 910Z" fill="${L.cadre}"/><path d="M${X + w * .3} 900C${X + w * .38} 600 ${X + w * .3} 300 ${X + w * .24} 0" stroke="#fff" stroke-opacity=".05" stroke-width="10" fill="none"/>`;
    for (let i = 0; i < 26; i++) { const g = i % 2, x = g ? r() * 460 : 1140 + r() * 460, y = r() * 170 - 20, q = 60 + r() * 70; s += `<circle cx="${N(x)}" cy="${N(y)}" r="${N(q)}" fill="${['#0c3a28', '#0f4a33', '#0a3022'][i % 3]}"/>`; }
    for (const [x, y, k] of [[180, 560, 1], [330, 640, .7], [1330, 600, .9], [1250, 700, .6]]) s += `<g transform="translate(${x} ${y}) scale(${k})"><circle r="90" fill="#8fffc0" opacity=".08"/><rect x="-9" y="0" width="18" height="44" rx="8" fill="#e8f7d8"/><path d="M-44 6C-44-34 44-34 44 6Z" fill="#6ff0c0"/><circle cx="-16" cy="-10" r="6" fill="#fff" opacity=".7"/><circle cx="14" cy="-16" r="8" fill="#fff" opacity=".7"/></g>`;
  } else if (L.cote === 'corail') {
    for (const X of [-40, 1180]) s += `<path d="M${X} 910V${X < 0 ? 120 : 260}Q${X + 60} 60 ${X + 150} 190T${X + 300} 260Q${X + 420} 300 ${X + 440} 520T${X + 470} 910Z" fill="${L.cadre}"/>`;
    for (const [x, y, c, k] of [[230, 430, '#ff7a8a', 1], [340, 620, '#ffb45a', .8], [1290, 480, '#c77aff', 1], [1430, 380, '#ff7a8a', .9]]) s += `<g transform="translate(${x} ${y}) scale(${k})" stroke="${c}" stroke-width="18" stroke-linecap="round" fill="none" opacity=".6"><path d="M0 110V10M0 60L-42 10M0 80L46 30M-42 10V-30M46 30V-14M0 10L-14-40M0 10L20-34"/></g>`;
  }
  return s;
}
/* la salle entière ; elle est posée en image de fond, dessinée une seule fois */
function salle(id) {
  const L = LIEUX[id] || LIEUX.observatoire, A = 'M560 540V210A240 230 0 0 1 1040 210V540Z', r = alea(77);
  let lum = ''; if (L.noel) { const C = ['#ff5a4a', '#ffd23a', '#5ae08a', '#6ab8ff']; for (let i = 0; i <= 18; i++) { const a = Math.PI + i / 18 * Math.PI, x = 800 + Math.cos(a) * 262, y = 212 + Math.sin(a) * 252; lum += `<circle cx="${N(x)}" cy="${N(y)}" r="18" fill="${C[i % 4]}" opacity=".2"/><circle cx="${N(x)}" cy="${N(y)}" r="7" fill="${C[i % 4]}"/>`; } }
  let mob = ''; if (id === 'observatoire') mob = `<g stroke="${L.or}" fill="none" opacity=".55"><path d="M500-10V70M1110-10V46" stroke-width="2"/><ellipse cx="500" cy="96" rx="58" ry="18" stroke-width="2.500"/><ellipse cx="1110" cy="74" rx="46" ry="15" stroke-width="2.500"/></g><circle cx="500" cy="92" r="19" fill="#e8885a"/><circle cx="552" cy="104" r="7" fill="#8fd0ff"/><circle cx="1110" cy="70" r="15" fill="#7a9cff"/><circle cx="1070" cy="82" r="6" fill="#ffd98a"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" width="1600" height="900" preserveAspectRatio="xMidYMin slice"><defs><radialGradient id="m" cx=".5" cy=".28" r=".85"><stop offset="0" stop-color="${L.mur[0]}"/><stop offset="1" stop-color="${L.mur[1]}"/></radialGradient><linearGradient id="c" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${L.ciel[0]}"/><stop offset=".55" stop-color="${L.ciel[1]}"/><stop offset="1" stop-color="${L.ciel[2]}"/></linearGradient><radialGradient id="h"><stop offset="0" stop-color="${L.ciel[2]}" stop-opacity=".42"/><stop offset="1" stop-color="${L.ciel[2]}" stop-opacity="0"/></radialGradient><linearGradient id="o" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${L.mur[1]}" stop-opacity=".25"/><stop offset=".5" stop-color="${L.mur[1]}" stop-opacity=".55"/><stop offset="1" stop-color="${L.mur[1]}"/></linearGradient><clipPath id="a"><path d="${A}"/></clipPath></defs>
<rect width="1600" height="900" fill="url(#m)"/>${cotes(id, L)}<ellipse cx="800" cy="300" rx="620" ry="470" fill="url(#h)"/>
<path d="M530 560V210A270 262 0 0 1 1070 210V560Z" fill="${L.cadre}"/><path d="M541 560V210A259 251 0 0 1 1059 210V560" fill="none" stroke="${L.or}" stroke-opacity=".5" stroke-width="3"/>
<g clip-path="url(#a)"><rect x="480" y="-40" width="640" height="620" fill="url(#c)"/>${vue(id, L)}</g>
<g stroke="${L.cadre}" fill="none"><path d="M800-30V540M560 250H1040M560 400H1040" stroke-width="9"/><path d="M640 30L800 250L960 30" stroke-width="7"/></g>${lum}${mob}
<rect width="1600" height="900" fill="url(#o)"/></svg>`;
}
const memo = {}; const image = id => memo[id] ||= 'data:image/svg+xml,' + encodeURIComponent(salle(id).replace(/(\.\d*?[1-9])0+(?=[^\d])/g, '$1').replace(/\n/g, ''));
/* couleurs de la table, posées en variables CSS */
const teintes = (id, el) => { const L = LIEUX[id] || LIEUX.observatoire; for (const k of ['t1', 't2', 't3', 'bois', 'or']) el.style.setProperty('--' + k, L[k]); el.style.setProperty('--mur', L.mur[1]); };
/* la fin d'année a droit à sa neige : du 1er décembre au 6 janvier */
const saison = (d = new Date()) => d.getMonth() === 11 || (d.getMonth() === 0 && d.getDate() <= 6);
return { LIEUX, image, teintes, saison };
})();
