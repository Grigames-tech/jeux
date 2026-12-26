// Les têtes des joueurs, dessinées en SVG dans le même cadre que La Mite (600 × 520).
// Creatures.dessin(sorte, couleur) rend le dessin ; l'humeur se choisit avec la classe h0 à h5 du parent.
const Creatures = (() => {
  const N = '#170506', N2 = '#0d0203', O = '#f0e4cb', O2 = '#cdb79d', R = '#c4301f', R2 = '#7a1d1b';
  const COUL = [['Rouge', '#c4301f', '#741815'], ['Moutarde', '#dc9c2c', '#83500f'], ['Vert', '#4b8f68', '#1d4a36'], ['Bleu', '#4a7fba', '#1d3d63'], ['Violet', '#8f57a8', '#472456'], ['Os', '#e3d3b3', '#8d7a5c']];
  const LISTE = [['chat', 'Le Chat'], ['corbeau', 'Le Corbeau'], ['renard', 'La Renarde'], ['chouette', 'La Chouette'], ['lapin', 'Le Lapin'], ['cerf', 'Le Cerf'], ['poisson', 'La Baudroie'], ['crapaud', 'Le Crapaud']];
  const HUMEURS = ['calme', 'joie', 'colère', 'peur', 'clin d’œil', 'tristesse'];
  let g = 7; const r = () => (g = g * 16807 % 2147483647) / 2147483647, f1 = n => n.toFixed(1);
  const mir = s => s + `<g transform="matrix(-1 0 0 1 600 0)">${s}</g>`;
  const P = (d, c, x = '') => `<path d="${d}" fill="${c}" ${x}/>`, L = (d, c, w, x = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`, E = (x, y, a, b, c, z = '') => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${c}" ${z}/>`;
  // Une masse de poils : contour en dents de scie irrégulières
  function poil(cx, cy, rx, ry, n, amp) { let p = ''; for (let i = 0; i < n; i++) { const a = i / n * 6.283, b = (i + .5) / n * 6.283, k = 1 + amp * (.6 + r() * .8); p += (i ? 'L' : 'M') + f1(cx + rx * Math.cos(a)) + ' ' + f1(cy + ry * Math.sin(a)) + 'L' + f1(cx + rx * k * Math.cos(b)) + ' ' + f1(cy + ry * k * Math.sin(b)); } return p + 'Z'; }
  // Des hachures qui rayonnent autour d'un point
  function traits(cx, cy, r0, r1, a0, a1, n, l0, l1) { let p = ''; for (let i = 0; i < n; i++) { const a = a0 + (a1 - a0) * (i + r() * .7) / n, q = r0 + r() * (r1 - r0), l = l0 + r() * (l1 - l0); p += `M${f1(cx + q * Math.cos(a))} ${f1(cy + q * Math.sin(a))}L${f1(cx + (q + l) * Math.cos(a))} ${f1(cy + (q + l) * Math.sin(a))}`; } return p; }
  const fraise = (y, rx, ry, c = O) => { let d = ''; for (let i = 0; i < 46; i++) { const a = i / 46 * 6.283, q = .5 + r() * .22; d += `M${f1(300 + rx * q * Math.cos(a))} ${f1(y + ry * q * Math.sin(a))}L${f1(300 + rx * (q + .36) * Math.cos(a))} ${f1(y + ry * (q + .36) * Math.sin(a))}`; } return P(poil(300, y, rx, ry, 44, .3), c) + L(d, N, 3.5); };
  // Les yeux : iris, pupille mobile, et une paupière par humeur (peau : couleur autour de l'œil)
  function oeil(x, y, a, b, o = {}) {
    const iris = o.iris || R, peau = o.peau || N, trait = o.trait || O, fente = o.fente, pa = fente ? a * .16 : a * .34, pb = fente ? b * .62 : b * .4, s = o.s || 1;
    const ferme = (d, w = 6) => E(x, y, a + 1.5, b + 1.5, peau) + L(d, trait, w), arc = `M${x - a * .8} ${y + b * .2}Q${x} ${y - b * .75} ${x + a * .8} ${y + b * .2}`;
    return `<g class="o${o.cote || 0}">${E(x, y, a, b, trait)}${E(x, y, a * .85, b * .86, iris)}<g class="pup">${E(x, y + b * .04, pa, pb, N2)}${E(x - a * .3 * s, y - b * .36, a * .2, b * .2, '#fff6e0')}</g><g class="tout">${E(x, y, a * .85, b * .86, iris)}${E(x, y, a * .14, b * .15, N2)}</g>
      <g class="joie">${ferme(arc)}</g><g class="col">${P(`M${x - a - 3} ${y - b - 4}H${x + a + 3}V${y - (o.cote ? b * .75 : -b * .1)}L${x - a - 3} ${y - (o.cote ? -b * .1 : b * .75)}Z`, peau)}</g><g class="tri">${P(`M${x - a - 3} ${y - b - 4}H${x + a + 3}V${y - (o.cote ? -b * .05 : b * .8)}L${x - a - 3} ${y - (o.cote ? b * .8 : -b * .05)}Z`, peau)}</g><g class="cil">${ferme(`M${x - a * .8} ${y}H${x + a * .8}`, 5)}</g></g>`;
  }
  const yeux = (x, y, a, b, o = {}) => oeil(x, y, a, b, { ...o, cote: 0 }) + oeil(600 - x, y, a, b, { ...o, cote: 1 });
  // Les corps : une cape hachurée, un gilet, des plumes
  const CAPE = 'M302 262C236 232 156 238 108 298C62 360 34 442 20 524L302 524Z';
  const cape = (c, c2, clip) => `<clipPath id="${clip}"><path d="${CAPE}"/></clipPath>` + mir(P(CAPE, N) + L(traits(290, 262, 96, 250, 1.62, 3.02, 70, 24, 116), c2, 3.6, `clip-path="url(#${clip})"`) + L('M108 298C62 360 34 442 20 524', c, 6, 'stroke-dasharray="26 8 9 8"'));
  const bras = c => mir(L('M208 336C156 378 156 448 200 500', c, 19) + L('M200 498l-32 18M200 498l-13 22M202 498l9 22M204 496l26 18', c, 8));
  const veste = (c, c2) => mir(P(CAPE, c2) + P('M300 262C250 240 176 244 130 290C96 336 72 420 62 524H214Z', c)) + P('M300 524L216 300Q300 250 384 300Z', O) + mir(P('M300 524L214 292L190 330L232 366L212 388Z', N)) + [400, 446, 492].map(y => E(300, y, 6, 6, N)).join('');
  const noeud = (y, c) => mir(P(`M300 ${y}l-54-26q-10 26 0 52z`, c) + L(`M288 ${y}l-26-9M288 ${y + 3}l-26 10`, N, 3)) + E(300, y, 12, 14, N) + E(300, y, 7, 9, c);
  const plumes = (c, c2, clip) => { let d = '', e = ''; for (let j = 0; j < 7; j++) for (let i = -1; i < 9; i++) { const x = 20 + i * 38 + (j % 2) * 19, y = 292 + j * 38; d += `M${x} ${y}q19 40 38 0`; if ((i + j) % 3 === 0) e += `M${x + 6} ${y + 2}q13 26 26 0z`; } return `<clipPath id="${clip}"><path d="${CAPE}"/></clipPath>` + mir(P(CAPE, N) + `<g clip-path="url(#${clip})">${P(e, c2)}${L(d, c, 4)}</g>`); };
  let num = 0;
  const TETES = {
    chat(c, c2, k) {
      const or = mir(P('M214 154L198 40Q206 26 222 40L286 112Z', N) + P('M222 122L214 64L256 112Z', c2));
      return cape(c, c2, k) + bras(N2) + or + P('M232 96l-12-20 24 8z', '#5e1012', 'class="trou"') + P(poil(300, 190, 104, 82, 46, .1), N) + L('M300 118v26M280 122l6 22M320 122l-6 22', c2, 5) + mir(L('M212 214L128 200M212 226L122 230M214 238L134 260', O, 3.4)) + P('M286 226h28l-14 15z', c) + L('M300 241v9M300 250q-14 15-30 5M300 250q14 15 30 5', O, 4.5) + yeux(252, 186, 37, 39, { iris: c, fente: 1 }) + P('M206 262Q300 312 394 262L388 288Q300 336 212 288Z', c) + L('M212 274Q300 322 388 274', c2, 4) + E(300, 318, 21, 23, O) + E(300, 318, 21, 5, N) + E(300, 330, 4, 6, N);
    },
    corbeau(c, c2, k) {
      return plumes(c2, '#3a1012', k) + mir(P(poil(214, 296, 70, 26, 16, .34), N)) + mir(P('M302 352Q250 318 214 330Q222 372 236 404Q268 372 302 362Z', c) + L('M290 352Q250 334 222 346M286 362Q256 362 236 388', c2, 4)) + P(poil(300, 192, 88, 88, 34, .2), N) + L(traits(300, 192, 40, 78, 3.5, 5.9, 22, 10, 26), '#4d1214', 4) + P('M262 206Q300 180 338 206Q334 276 300 350Q266 276 262 206Z', O) + P('M300 350Q266 276 262 206Q282 193 300 192Z', O2) + L('M267 236Q300 268 333 236', N, 4) + E(286, 220, 4, 7, N, 'transform="rotate(14 286 220)"') + E(314, 220, 4, 7, N, 'transform="rotate(-14 314 220)"') + yeux(244, 178, 31, 31, { iris: c }) + P('M232 118h136l6-14H226z', N2) + P('M244 106L252 24h96l8 82z', N2) + P('M249 74h102l3 26H246z', c) + L('M256 34l-4 34', '#5a1a1b', 4);
    },
    renard(c, c2, k) {
      const or = mir(P('M206 160L186 34Q192 22 206 32L290 118Z', c) + P('M196 84L186 34Q192 22 206 32L232 58Z', N) + P('M222 128L210 78L256 112Z', N));
      return cape(c, c2, k) + bras(N2) + fraise(306, 116, 52) + or + P('M196 158Q300 66 404 158Q418 214 366 240Q330 262 318 284Q300 300 282 284Q270 262 234 240Q182 214 196 158Z', c) + mir(P('M192 168Q176 214 236 242Q270 262 284 286Q298 246 268 226Q222 216 192 168Z', O) + L('M200 214l-16 12M212 228l-14 14M228 238l-10 14', O, 6)) + P('M278 272Q300 258 322 272Q320 292 300 296Q280 292 278 272Z', N) + E(293, 273, 6, 4, '#fff6e0') + yeux(246, 184, 32, 27, { iris: '#f7d774', peau: c, trait: N, fente: 1 }) + mir(L('M214 158Q240 142 270 160', N, 6)) + L('M300 112v34M288 116l4 24M312 116l-4 24', c2, 4);
    },
    chouette(c, c2, k) {
      return plumes(c, c2, k) + mir(P('M222 134L180 58Q240 78 278 116Z', N) + L('M214 104l-16-26M232 108l-14-22', c, 5)) + P(poil(300, 188, 106, 92, 40, .09), N) + L(traits(300, 188, 78, 90, 0, 6.28, 44, 8, 18), c2, 4) + P('M300 152C286 104 196 108 196 184C196 244 262 270 300 288C338 270 404 244 404 184C404 108 314 104 300 152Z', O) + L(traits(248, 188, 48, 54, 0, 6.28, 30, 4, 9) + traits(352, 188, 48, 54, 0, 6.28, 30, 4, 9), O2, 3) + P('M300 196Q318 206 314 236Q306 254 300 262Q294 254 286 236Q282 206 300 196Z', N) + L('M300 206v40', c, 4) + yeux(248, 188, 42, 42, { iris: c, peau: O, trait: N, s: 1 }) + noeud(306, c);
    },
    lapin(c, c2, k) {
      const o1 = P('M252 132C206 98 194 26 216 -10C238 -36 270 6 280 118Z', O) + P('M252 116C224 84 216 34 228 12C240 0 258 34 264 108Z', '#d97a68'), o2 = P('M348 132C372 92 400 58 436 62C474 68 486 112 474 158C466 176 450 168 448 150C442 112 412 112 396 128Q372 140 348 132Z', O) + P('M448 150C442 112 412 112 396 128C420 84 462 86 462 146Q458 160 448 150Z', '#d97a68');
      return veste(c, c2) + bras(N2).replace(/#0d0203/g, O2) + o1 + o2 + P(poil(300, 196, 92, 84, 44, .07), O) + mir(L('M222 216l-66-10M222 228l-70 8M226 240l-62 24', N, 3)) + mir(E(262, 246, 34, 26, '#fff8e6')) + P('M286 222h28l-14 16z', '#d97a68') + L('M300 238v12', N, 4) + P('M283 262h34v30q-17 8-34 0z', '#fff', `stroke="${N}" stroke-width="3.5"`) + L('M300 262v32', N, 3) + yeux(250, 184, 29, 34, { peau: O, trait: N }) + noeud(314, N) + L('M232 420q40 34 74 8', '#f7d774', 4) + E(308, 432, 17, 17, '#f7d774') + E(308, 432, 12, 12, O) + L('M308 432v-8M308 432l6 3', N, 2.6);
    },
    cerf(c, c2, k) {
      const bois = mir(L('M262 118C250 70 208 62 178 20M226 74C204 78 176 70 150 84M246 92C236 60 244 30 232 2M204 52C192 40 188 20 192 -6', N, 15) + L('M262 118C250 70 208 62 178 20M226 74C204 78 176 70 150 84M246 92C236 60 244 30 232 2M204 52C192 40 188 20 192 -6', O, 8)), amp = [[178, 20], [150, 84], [422, 20], [450, 84]].map(([x, y]) => `<g class="lum">${E(x, y + 20, 26, 26, '#ffeecd', 'opacity=".22"')}${L(`M${x} ${y}v9`, N, 3)}${E(x, y + 19, 9, 11, '#fff3d6')}</g>`).join('');
      return cape(c, c2, k) + bras(N2) + bois + amp + mir(P('M236 150Q184 138 162 166Q192 190 238 178Z', N) + P('M228 156Q196 150 180 166Q204 178 230 172Z', c2)) + P('M300 108C246 108 224 142 232 182C240 214 264 226 268 262C270 296 282 316 300 316C318 316 330 296 332 262C336 226 360 214 368 182C376 142 354 108 300 108Z', O) + mir(P('M300 108C246 108 224 142 232 182C240 214 264 226 268 262C258 226 262 204 270 188C246 176 244 132 300 108Z', O2)) + L('M300 124v52M290 136l-8 22M310 136l8 22', O2, 4) + mir(P('M284 268q14 4 10 28q-14-6-10-28z', N) + L('M276 306l6 8M288 312l3 8', N, 4)) + yeux(256, 188, 24, 27, { iris: N, peau: O, trait: N }).replace(/#fff6e0/g, c) + mir(P('M300 318L206 286Q190 330 222 366Z', c) + L('M286 326L216 304M288 334l-60 6', c2, 4)) + E(300, 330, 12, 14, '#f7d774');
    },
    poisson(c, c2, k) {
      let ec = ''; for (let j = 0; j < 5; j++) for (let i = 0; i < 7; i++) ec += `M${206 + i * 30 + j % 2 * 15} ${126 + j * 22}q12 15 25 0`;
      const haut = [...Array(9)].map((_, i) => `M${196 + i * 24} ${212 + Math.sin(i / 8 * 3.14) * 13}l11 ${30 + (i * 7 % 13)}l11 ${-30 - (i * 7 % 13)}z`).join(''), bas = [...Array(8)].map((_, i) => `M${212 + i * 23} ${292 + Math.sin(i / 7 * 3.14) * 15}l10 ${-28 - (i * 5 % 14)}l11 ${28 + (i * 5 % 14)}z`).join('');
      return cape(c, c2, k) + bras(N2) + mir(P('M176 216Q112 176 92 214Q120 226 104 250Q132 250 126 278Q160 280 184 262Z', c2) + L('M170 226L104 214M170 238L112 250M174 250L132 274', c, 4)) + `<clipPath id="${k}e"><path d="M184 222C174 142 238 100 300 100C362 100 426 142 416 222Z"/></clipPath>` + P('M176 222C166 134 232 92 300 92C368 92 434 134 424 222C424 296 366 332 300 332C234 332 176 296 176 222Z', c) + L(ec, c2, 4, `clip-path="url(#${k}e)"`) + P('M184 214Q300 246 416 214Q420 292 300 312Q180 292 184 214Z', N2) + P(haut, O) + P(bas, O) + L('M184 214Q300 246 416 214', c2, 6) + `<g class="leurre">${L('M300 96C302 30 356 -6 396 22', N, 11) + L('M300 96C302 30 356 -6 396 22', c, 5)}<g class="lum">${E(400, 48, 44, 44, '#ffeecd', 'opacity=".2"')}${E(400, 48, 27, 27, '#ffeecd', 'opacity=".3"')}</g>${P('M391 20h18v14h-18z', N)}${E(400, 48, 13, 17, '#fff3d6')}</g>` + yeux(244, 164, 31, 31, { iris: '#f7d774', peau: c, trait: N }) + mir(L('M214 122Q240 108 272 128', c2, 7));
    },
    crapaud(c, c2, k) {
      const verr = [[210, 214, 9], [230, 238, 6], [392, 216, 8], [370, 240, 6], [300, 142, 7], [280, 158, 5], [322, 160, 6], [196, 240, 5], [408, 242, 6]].map(([x, y, q]) => E(x, y, q, q, c2)).join('');
      return veste(N, N2) + bras(N2).replace(/#0d0203/g, c) + mir(E(224, 128, 52, 50, c)) + P('M166 214C168 144 230 128 300 128C370 128 432 144 434 214C438 286 376 312 300 312C224 312 162 286 166 214Z', c) + P('M184 238Q300 296 416 238Q410 302 300 306Q190 302 184 238Z', O) + verr + L('M172 226Q300 296 428 226', N, 7) + L('M178 214q-10 8-8 20M422 214q10 8 8 20', N, 5) + E(286, 206, 4, 5, N) + E(314, 206, 4, 5, N) + yeux(224, 122, 36, 34, { iris: '#f7d774', peau: c, trait: N }) + fraise(326, 128, 34) + E(300, 330, 14, 14, c === '#e3d3b3' ? R : '#f7d774');
    }
  };
  function dessin(sorte, coul = 0, id = 'c' + ++num) { g = 7; const [, c, c2] = COUL[coul] || COUL[0]; return P('M20 520H580V800H20Z', sorte === 'lapin' ? c2 : sorte === 'crapaud' ? N2 : N) + (TETES[sorte] || TETES.chat)(c, c2, id); }
  const svg = (sorte, coul, cadre = '0 -20 600 540') => `<svg viewBox="${cadre}" aria-hidden="true">${dessin(sorte, coul)}</svg>`;
  return { LISTE, COUL, HUMEURS, dessin, svg, nom: k => (LISTE.find(l => l[0] === k) || LISTE[0])[1], a: k => !!TETES[k], poil, traits };
})();
