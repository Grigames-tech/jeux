/* Les personnages : portraits (avec expressions), caractère, pouvoir et répliques. */
const PERSOS = (() => {
/* Les yeux portent toutes les expressions : le SVG reçoit une classe (joie, colere, choc, triste, pense, regarde) et le style montre le bon groupe. */
const yeux = ({ x: [a, b], y, r = 10, i = 6.5, ic = '#ffae1a', p = 3.4, pc = '#1b0f24', peau, fente, plat, blanc = '#fff', trait = '#1b0f24', sc = '#3a2214', sy = 13, w = 4.5, mi = 0 }) => {
  const d = f => f(a) + f(b), q = r - 1.6;
  return `<g class="oeil">${d(x => `<circle cx="${x}" cy="${y}" r="${r}" fill="${blanc}"/>`)}<g class="pup">${d(x => `<circle cx="${x}" cy="${y}" r="${i}" fill="${ic}"/>` + (fente ? `<ellipse cx="${x}" cy="${y}" rx="${p * .5}" ry="${i * .92}" fill="${pc}"/>` : plat ? `<ellipse cx="${x}" cy="${y}" rx="${i * .82}" ry="${p * .62}" fill="${pc}"/>` : `<circle cx="${x}" cy="${y}" r="${p}" fill="${pc}"/>`) + `<circle cx="${x - i * .27}" cy="${y - i * .3}" r="${Math.max(1, i * .2)}" fill="#fff"/>`)}</g>${mi ? d(x => `<path d="M${x - r - 1} ${y - r + mi * 2 * r}H${x + r + 1}V${y - r - 2}H${x - r - 1}Z" fill="${peau}"/>`) : ''}<g class="lid">${d(x => `<ellipse cx="${x}" cy="${y}" rx="${r + 1}" ry="${r + 1}" fill="${peau}"/>`)}</g></g>`
    + `<g class="ej" fill="none" stroke="${trait}" stroke-width="3.4" stroke-linecap="round">${d(x => `<path d="M${x - q} ${y + 3}Q${x} ${y - r + 1} ${x + q} ${y + 3}"/>`)}</g>`
    + `<g class="ec">${d(x => `<circle cx="${x}" cy="${y}" r="${r + 1.8}" fill="#fff" stroke="${trait}" stroke-width="1.4"/><circle cx="${x}" cy="${y}" r="2.2" fill="#1b0f24"/>`)}</g>`
    + `<g class="es" stroke="${sc}" stroke-width="${w}" stroke-linecap="round"><path d="M${a - r - 1} ${y - sy - 1}L${a + r} ${y - sy + 6}M${b + r + 1} ${y - sy - 1}L${b - r} ${y - sy + 6}"/></g>`
    + `<g class="el" fill="#7fd3ff"><path d="M${a - 3} ${y + r - 1}c3 5 4 7 4 9.5a4 4 0 0 1-8 0c0-2.5 1-4.5 4-9.5ZM${b + 3} ${y + r - 1}c3 5 4 7 4 9.5a4 4 0 0 1-8 0c0-2.5 1-4.5 4-9.5Z"/></g>`;
};
const pts = (l, c = '#fff', o = .8) => l.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" opacity="${o}"/>`).join('');
const CIEL = pts([[20, 24, 1.3], [31, 12, .9], [12, 46, .9], [108, 52, 1], [100, 78, .9], [16, 74, .8]]);

const ap = (h1, h2, peau, ch, cape, ex, bg) => `<rect width="120" height="120" fill="${bg}"/>${CIEL}
<!--c--><path d="M14 120C16 101 36 92 60 92C84 92 104 101 106 120Z" fill="${cape}"/><path d="M42 95L60 112L78 95L60 101Z" fill="#fff" fill-opacity=".16"/><circle cx="60" cy="104" r="4.5" fill="#ffc21a"/>
<path d="M51 82H69V96Q60 103 51 96Z" fill="${peau[1]}"/><circle cx="35.5" cy="67" r="5.5" fill="${peau[1]}"/><circle cx="84.5" cy="67" r="5.5" fill="${peau[1]}"/>
<path d="M36 58C36 44 46 40 60 40S84 44 84 58V68C84 82 72 91 60 91S36 82 36 68Z" fill="${peau[0]}"/>${ch}
${yeux({ x: [50, 70], y: 67, r: 6.6, i: 4.6, ic: ex[0], p: 2.7, peau: peau[0], sc: ex[1], sy: 10, w: 3.2 })}
<circle cx="43" cy="77" r="3.8" fill="#ff6a5a" opacity=".32"/><circle cx="77" cy="77" r="3.8" fill="#ff6a5a" opacity=".32"/><path d="M58 73.5q2 1.6 4 0" stroke="${peau[1]}" stroke-width="2" fill="none" stroke-linecap="round"/>
<g class="bn"><path d="M53 80Q60 86 67 80" stroke="#5a1f1a" stroke-width="2.6" fill="none" stroke-linecap="round"/></g><g class="bj"><path d="M51 79H69Q68 88 60 88T51 79Z" fill="#7a1f24"/><path d="M53 79H67V81.5H53Z" fill="#fff"/></g><g class="bc"><ellipse cx="60" cy="83" rx="4" ry="4.6" fill="#5a1f1a"/></g>
<path d="M38 47C45 32 52 15 77 5C71 17 77 33 82 47Z" fill="${h1}"/><path d="M46 34C52 24 58 15 68 10C63 18 61 26 60 35Z" fill="#fff" fill-opacity=".14"/>
<path d="M20 51C36 43 84 43 100 51C89 57 31 57 20 51Z" fill="${h2}"/><path d="M38.5 44.5C51 48 69 48 81.5 44.5L82.5 49.5C69 53 51 53 37.5 49.5Z" fill="#ffc21a"/>`;

const D = {
hulotte: `<rect width="120" height="120" fill="#2b1a5c"/><circle cx="95" cy="25" r="11" fill="#f6e9c8"/><circle cx="100" cy="21" r="10" fill="#2b1a5c"/>${CIEL}
<!--c--><path d="M16 120C16 92 33 78 60 78C87 78 104 92 104 120Z" fill="#7d4f33"/><path d="M36 120C36 100 46 90 60 90C74 90 84 100 84 120Z" fill="#ead0a8"/>
<path d="M47 100q3 3 6 0M59 100q3 3 6 0M53 108q3 3 6 0M41 109q3 3 6 0M65 109q3 3 6 0" stroke="#b88a5f" stroke-width="1.6" fill="none" stroke-linecap="round"/>
<path d="M20 120C18 100 25 88 36 83C31 96 31 108 35 120Z" fill="#62391f"/><path d="M100 120C102 100 95 88 84 83C89 96 89 108 85 120Z" fill="#62391f"/>
<ellipse cx="60" cy="64" rx="34" ry="27" fill="#93603f"/><circle cx="47" cy="64" r="14" fill="#f3dcbc"/><circle cx="73" cy="64" r="14" fill="#f3dcbc"/>
${yeux({ x: [47, 73], y: 64, peau: '#93603f' })}<path d="M55 74L65 74L60 85Z" fill="#ff9a2a"/>
<path d="M40 43C46 30 52 14 77 4C71 16 75 30 80 43Z" fill="#167d86"/><path d="M47 30C52 22 58 14 68 9C63 17 61 24 60 31Z" fill="#fff" fill-opacity=".12"/><path d="M40 41C52 44 68 44 80 41L81 46C68 49 52 49 39 46Z" fill="#ff5136"/><path d="M21 47C36 41 84 41 99 47C88 52 32 52 21 47Z" fill="#0f5a61"/><path d="M63 22l1.6 3.4 3.7.400-2.8 2.5.800 3.7-3.3-1.9-3.3 1.9.800-3.7-2.8-2.5 3.7-.400Z" fill="#ffc21a"/>`,

mistigri: `<rect width="120" height="120" fill="#54307d"/><circle cx="90" cy="34" r="25" fill="#ffe08a"/><circle cx="98" cy="28" r="4" fill="#f0c65e"/><circle cx="84" cy="44" r="3" fill="#f0c65e"/>${CIEL}
<!--c--><path d="M20 120C22 101 38 92 60 92C82 92 98 101 100 120Z" fill="#1d1129"/>
<path d="M29 60L22 27L52 46ZM91 60L98 27L68 46Z" fill="#291838"/><path d="M32 53L29 36L45 47ZM88 53L91 36L75 47Z" fill="#d1709f"/>
<path d="M60 42C80 42 95 53 95 68C95 83 80 95 60 95S25 83 25 68C25 53 40 42 60 42Z" fill="#291838"/><path d="M25 70L13 74L26 79ZM95 70L107 74L94 79Z" fill="#291838"/>
<ellipse cx="60" cy="82" rx="14" ry="9" fill="#3a2550"/>${yeux({ x: [45, 75], y: 67, r: 11, i: 9, ic: '#c6f04a', p: 5, fente: 1, peau: '#291838', blanc: '#e7ffa8', trait: '#c6f04a', sc: '#0e0715' })}
<path d="M56 77H64L60 82Z" fill="#ff9ac2"/><g class="bn bjk"><path d="M60 82Q55 88 49 85M60 82Q65 88 71 85" stroke="#ecd9ff" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M65 86L68 85.5L67.5 91Z" fill="#fff"/></g><g class="bc"><ellipse cx="60" cy="87" rx="4.5" ry="5" fill="#7a1f3a"/></g>
<path d="M34 79L10 76M34 83L12 87M86 79L110 76M86 83L108 87" stroke="#ecd9ff" stroke-opacity=".7" stroke-width="1.5" stroke-linecap="round"/>
<path d="M44 43C48 30 48 14 32 4C54 4 70 18 78 41Z" fill="#8a4fe0"/><path d="M49 38C52 28 51 17 44 9C56 14 64 24 68 38Z" fill="#fff" fill-opacity=".12"/><path d="M42 38C54 42 68 41 77 37L79 43C68 47 53 47 42 44Z" fill="#ffc21a"/><path d="M28 47C42 40 80 38 93 44C82 52 40 54 28 47Z" fill="#5f2fb0"/>
<path d="M39 97Q60 108 81 97" stroke="#ff4f7a" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="60" cy="105" r="5.5" fill="#ffc21a"/><path d="M57 106H63M60 106V109" stroke="#7a4a00" stroke-width="1.5"/>`,

crapaudin: `<rect width="120" height="120" fill="#155a52"/>${pts([[18, 30, 5], [27, 18, 3], [103, 26, 4], [97, 13, 2.5], [108, 60, 3], [12, 62, 2.5]], '#8ff0c4', .4)}
<!--c--><path d="M6 120C8 95 30 86 60 86C90 86 112 95 114 120Z" fill="#3b8a3a"/><path d="M30 120C32 104 44 98 60 98S88 104 90 120Z" fill="#dcebaa"/>
<circle cx="35" cy="45" r="17" fill="#58ad48"/><circle cx="85" cy="45" r="17" fill="#58ad48"/><path d="M60 42C88 42 106 54 106 70C106 86 86 94 60 94S14 86 14 70C14 54 32 42 60 42Z" fill="#58ad48"/><path d="M18 74Q60 100 102 74Q96 93 60 94Q24 93 18 74Z" fill="#c9e58f"/>
${pts([[26, 64, 3], [20, 71, 2], [95, 64, 3], [100, 72, 2], [60, 50, 2.4], [52, 56, 1.8], [69, 55, 2]], '#3b8a3a', .9)}
${yeux({ x: [35, 85], y: 44, r: 12, i: 9, ic: '#ffbe3d', p: 6.4, plat: 1, peau: '#58ad48', trait: '#1d4a24', sc: '#1d4a24' })}
<circle cx="55" cy="66" r="1.5" fill="#1d4a24"/><circle cx="65" cy="66" r="1.5" fill="#1d4a24"/><g class="bn bjk"><path d="M20 73Q60 98 100 73" stroke="#1d4a24" stroke-width="3.4" fill="none" stroke-linecap="round"/></g><g class="bc"><path d="M34 80Q60 72 86 80Q78 92 60 92T34 80Z" fill="#7a1f2a"/></g>
<rect x="46" y="8" width="28" height="25" rx="3" fill="#7a3f9c"/><rect x="46" y="24" width="28" height="7" fill="#ffc21a"/><ellipse cx="60" cy="33" rx="23" ry="5" fill="#5c2c7a"/><path d="M50 12H54V22H50Z" fill="#fff" fill-opacity=".18"/>
<path d="M60 106L43 97V115ZM60 106L77 97V115Z" fill="#ff5136"/><circle cx="60" cy="106" r="5" fill="#ffc21a"/>`,

braisine: `<rect width="120" height="120" fill="#6b1526"/>${pts([[16, 34, 2], [24, 20, 1.4], [104, 30, 2], [110, 56, 1.4], [98, 14, 1.3], [12, 66, 1.6]], '#ffb347', .9)}
<!--c--><path d="M22 120C24 104 40 95 60 95C80 95 96 104 98 120Z" fill="#f0592b"/><path d="M42 120C43 106 50 101 60 101S77 106 78 120Z" fill="#ffe0a8"/><path d="M44 112H76" stroke="#e8b070" stroke-width="2"/>
<path d="M37 42C25 33 20 18 27 5C34 17 43 24 50 33ZM83 42C95 33 100 18 93 5C86 17 77 24 70 33Z" fill="#fff0cf"/><path d="M27 5C30 12 34 17 39 22L31 28C25 21 24 13 27 5ZM93 5C90 12 86 17 81 22L89 28C95 21 96 13 93 5Z" fill="#e0b878"/>
<path d="M33 58L8 44L15 62L5 70L18 74L16 86L36 76ZM87 58L112 44L105 62L115 70L102 74L104 86L84 76Z" fill="#c93a1c"/>
<path d="M60 26C79 26 91 40 91 58C91 78 78 93 60 93S29 78 29 58C29 40 41 26 60 26Z" fill="#ff7539"/><path d="M52 27L56 12L60 24L66 9L68 27Z" fill="#ffd23a"/>
<ellipse cx="60" cy="78" rx="24" ry="16" fill="#ffa268"/><circle cx="51" cy="73" r="2.6" fill="#9c2a10"/><circle cx="69" cy="73" r="2.6" fill="#9c2a10"/>
${yeux({ x: [46, 74], y: 54, r: 11, i: 7.6, ic: '#ffd23a', p: 5, fente: 1, peau: '#ff7539', sc: '#8a1f0c' })}
<g class="bn"><path d="M44 83Q60 93 76 83" stroke="#8a1f0c" stroke-width="2.8" fill="none" stroke-linecap="round"/><path d="M47 84.5L51 86.5L48.5 91Z" fill="#fff"/></g><g class="bj"><path d="M44 81H76Q73 93 60 93T44 81Z" fill="#8a1f0c"/><path d="M48 81H54L51 86ZM66 81H72L69 86Z" fill="#fff"/></g><g class="bc"><path d="M50 84Q60 78 70 84Q82 104 60 118Q38 104 50 84Z" fill="#ffb020"/><path d="M54 87Q60 83 66 87Q73 100 60 110Q47 100 54 87Z" fill="#fff2a8"/></g>`,

barnabe: `<rect width="120" height="120" fill="#235c3a"/>${pts([[14, 84, 2], [22, 96, 1.5], [104, 82, 2], [98, 98, 1.5], [10, 30, 1.6], [110, 34, 1.6]], '#d8ff8a', .8)}
<!--c--><path d="M33 120C28 98 32 74 40 62H80C88 74 92 98 87 120Z" fill="#fbecd0"/><path d="M33 120C30 104 31 90 34 78C38 96 40 108 41 120Z" fill="#e3c99c"/>
<path d="M22 62C40 76 80 76 98 62L92 72C76 80 44 80 28 72Z" fill="#dcc296"/>
<path d="M8 62C8 30 32 8 60 8S112 30 112 62C112 69 90 71 60 71S8 69 8 62Z" fill="#e8432f"/><path d="M14 52C18 30 36 14 58 13C40 22 28 38 26 60C18 58 13 56 14 52Z" fill="#fff" fill-opacity=".16"/>
<ellipse cx="33" cy="38" rx="9" ry="8" fill="#fff6e6"/><ellipse cx="65" cy="24" rx="10" ry="8" fill="#fff6e6"/><ellipse cx="91" cy="43" rx="8" ry="9" fill="#fff6e6"/><circle cx="57" cy="50" r="5.5" fill="#fff6e6"/><circle cx="77" cy="59" r="4.5" fill="#fff6e6"/><circle cx="20" cy="57" r="4.5" fill="#fff6e6"/><circle cx="41" cy="60" r="3.5" fill="#fff6e6"/>
${yeux({ x: [48, 72], y: 86, r: 7.5, i: 5.5, ic: '#7a5230', p: 3.3, peau: '#fbecd0', sc: '#8a6a3c', sy: 11, w: 3.6, mi: .13 })}
<circle cx="40" cy="96" r="4.5" fill="#ff8f7a" opacity=".55"/><circle cx="80" cy="96" r="4.5" fill="#ff8f7a" opacity=".55"/><g class="bn bjk"><path d="M54 97Q60 102 66 97" stroke="#7a4a2a" stroke-width="2.6" fill="none" stroke-linecap="round"/></g><g class="bc"><ellipse cx="60" cy="99" rx="3.6" ry="4.2" fill="#7a4a2a"/></g>
<path d="M34 107Q40 101 46 107Q53 101 60 107Q67 101 74 107Q80 101 86 107L87 120H33Z" fill="#7fb84f"/><circle cx="76" cy="112" r="3" fill="#ffe0ef"/><circle cx="76" cy="112" r="1.2" fill="#ffc21a"/>`,

osselin: `<rect width="120" height="120" fill="#33466b"/>${CIEL}
<!--c--><path d="M10 120C12 103 32 95 60 95C88 95 108 103 110 120Z" fill="#8798b5"/><path d="M10 120C12 107 24 100 38 97C32 105 30 112 30 120ZM110 120C108 107 96 100 82 97C88 105 90 112 90 120Z" fill="#b3c1d8"/><path d="M42 97Q60 112 78 97L74 94H46Z" fill="#6b7b98"/>
<path d="M60 28C38 28 28 42 28 58C28 70 34 76 40 79V90C40 94 43 96 47 96H73C77 96 80 94 80 90V79C86 76 92 70 92 58C92 42 82 28 60 28Z" fill="#f6f1e2"/><path d="M28 58C28 70 34 76 40 79V90C40 94 43 96 47 96H50C44 84 34 80 34 56Z" fill="#d9d0b8"/>
${yeux({ x: [47, 73], y: 61, r: 10, i: 4, ic: '#7fe9ff', p: 1.6, pc: '#fff', peau: '#f6f1e2', blanc: '#1f1930', trait: '#1f1930', sc: '#1f1930' })}
<path d="M60 69L55 78H65Z" fill="#1f1930"/><path d="M42 85H78M50 82V93M56.5 82V94M63.5 82V94M70 82V93" stroke="#1f1930" stroke-width="2" stroke-linecap="round"/>
<path d="M57 15C50 3 66-3 84 3C99 8 106 22 104 40C96 27 86 20 74 20C66 20 60 19 57 15Z" fill="#ff4a5f"/><path d="M66 9C80 6 92 13 98 26C88 17 78 14 68 15Z" fill="#fff" fill-opacity=".2"/>
<path d="M25 55C22 29 39 14 60 14S98 29 95 55L88 53C85 42 75 37 60 37S35 42 32 53Z" fill="#a9b9d3"/><path d="M32 53C35 42 45 37 60 37S85 42 88 53L89 47C84 36 74 32 60 32S36 36 31 47Z" fill="#7484a3"/><path d="M57 14H63V34H57Z" fill="#dfe7f4"/><circle cx="32" cy="42" r="2" fill="#dfe7f4"/><circle cx="88" cy="42" r="2" fill="#dfe7f4"/>`,

rusette: `<rect width="120" height="120" fill="#1d5560"/>${CIEL}<path d="M98 16l2.5 6 6 2.5-6 2.5-2.5 6-2.5-6-6-2.5 6-2.5Z" fill="#ffd23a"/>
<!--c--><path d="M12 120C14 101 34 92 60 97C86 92 106 101 108 120Z" fill="#7a2a78"/><path d="M42 97L60 114L78 97L60 101Z" fill="#ffc21a"/>
<path d="M29 58L18 17L54 37ZM91 58L102 17L66 37Z" fill="#f27a2c"/><path d="M18 17L25 41L39 29ZM102 17L95 41L81 29Z" fill="#2c1a28"/><path d="M33 50L30 37L44 42ZM87 50L90 37L76 42Z" fill="#ffd9b8"/>
<path d="M60 34C80 34 95 46 96 61C96 74 78 93 60 99C42 93 24 74 24 61C25 46 40 34 60 34Z" fill="#f27a2c"/><path d="M24 61C36 60 50 70 60 99C42 93 24 75 24 61ZM96 61C84 60 70 70 60 99C78 93 96 75 96 61Z" fill="#fff4e4"/>
${yeux({ x: [44, 76], y: 63, r: 8.5, i: 6.6, ic: '#3fd08a', p: 4, fente: 1, peau: '#f27a2c', sc: '#2c1a28', sy: 11, w: 3.8, mi: .2 })}
<g class="oeil"><path d="M33 59Q44 51 55 61M87 59Q76 51 65 61M33 59L28 55M87 59L92 55" stroke="#2c1a28" stroke-width="3" fill="none" stroke-linecap="round"/></g>
<ellipse cx="60" cy="86" rx="5.5" ry="4.2" fill="#2c1a28"/><g class="bn bjk"><path d="M60 90Q55 96 48 91M60 90Q65 96 74 89" stroke="#2c1a28" stroke-width="2.2" fill="none" stroke-linecap="round"/></g><g class="bc"><ellipse cx="60" cy="95" rx="4" ry="4.4" fill="#7a1f2a"/></g>
<path d="M27 50C34 33 46 27 60 27S86 33 93 50C83 42 72 40 60 40S37 42 27 50Z" fill="#d12f6e"/><path d="M89 45L106 40L101 52L110 58L92 54Z" fill="#a81f55"/>${pts([[37, 41, 2.2], [48, 35, 2.2], [60, 33, 2.6], [72, 35, 2.2], [83, 41, 2.2]], '#ffd23a', 1)}<circle cx="25" cy="66" r="4.5" fill="none" stroke="#ffd23a" stroke-width="2.2"/><circle cx="95" cy="66" r="4.5" fill="none" stroke="#ffd23a" stroke-width="2.2"/>`,

rocaille: `<rect width="120" height="120" fill="#2c3d63"/>${CIEL}<path d="M8 120L16 92L24 120ZM112 120L104 90L97 120Z" fill="#6fe6ff"/><path d="M16 92L18 120H24ZM104 90L102 120H97Z" fill="#fff" fill-opacity=".4"/>
<!--c--><path d="M12 120L20 101L40 93H80L100 101L108 120Z" fill="#6c738e"/><path d="M20 101L40 93L46 120H12Z" fill="#838aa6"/>
<path d="M26 42L42 25H79L95 41L98 77L85 95H35L22 77Z" fill="#949bb3"/><path d="M26 42L42 25H79L70 40H38Z" fill="#b8bed1"/><path d="M95 41L98 77L85 95L80 74L84 50Z" fill="#747b95"/><path d="M22 77L35 95H85L74 86H42Z" fill="#7f86a0"/>
<path d="M33 50L39 57L35 64M88 66L81 71L84 80" stroke="#565d77" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
${yeux({ x: [47, 73], y: 60, r: 9.5, i: 5.6, ic: '#7ff3ff', p: 2.2, pc: '#fff', peau: '#949bb3', blanc: '#2b3148', trait: '#2b3148', sc: '#4b526b', w: 7, sy: 12 })}
<g class="bn"><path d="M46 81H74" stroke="#2b3148" stroke-width="4.5" stroke-linecap="round"/></g><g class="bj"><path d="M44 78Q60 90 76 78" stroke="#2b3148" stroke-width="4.5" fill="none" stroke-linecap="round"/></g><g class="bc"><rect x="52" y="76" width="16" height="11" rx="3" fill="#2b3148"/></g>
<path d="M60 34L65 41L60 48L55 41Z" fill="none" stroke="#7ff3ff" stroke-width="2.4" stroke-linejoin="round"/>
<path d="M30 38C28 28 36 22 44 24C48 16 62 14 68 21C76 16 88 20 90 30C94 32 94 38 90 39C84 33 78 33 74 35C68 30 60 30 56 33C48 29 38 32 30 38Z" fill="#6fb04c"/><path d="M40 27C46 22 56 20 62 23" stroke="#9ad672" stroke-width="2.4" fill="none" stroke-linecap="round"/><g transform="translate(80 19)"><circle cx="0" cy="-4" r="3" fill="#ffd9ea"/><circle cx="4" cy="-1" r="3" fill="#ffd9ea"/><circle cx="2.5" cy="4" r="3" fill="#ffd9ea"/><circle cx="-2.5" cy="4" r="3" fill="#ffd9ea"/><circle cx="-4" cy="-1" r="3" fill="#ffd9ea"/><circle cx="0" cy="0" r="2.4" fill="#ffc21a"/></g>`,

corvus: `<rect width="120" height="120" fill="#5a2233"/><g opacity=".5"><rect x="4" y="44" width="9" height="40" fill="#c98a3a"/><rect x="14" y="50" width="8" height="34" fill="#3f7f8a"/><rect x="98" y="46" width="8" height="38" fill="#7aa04a"/><rect x="107" y="42" width="9" height="42" fill="#b8473a"/><path d="M0 84H120V88H0Z" fill="#2c0f18"/></g>
<!--c--><path d="M16 120C18 100 36 90 60 90C84 90 102 100 104 120Z" fill="#161b33"/><path d="M46 92L60 112L74 92L60 96Z" fill="#fff"/><path d="M60 102L50 97V108ZM60 102L70 97V108Z" fill="#ff5136"/>
<path d="M60 26C80 26 92 40 92 57C92 76 78 92 60 92S28 76 28 57C28 40 40 26 60 26Z" fill="#252c4d"/><path d="M28 60L16 66L29 70L20 78L33 78ZM92 60L104 66L91 70L100 78L87 78Z" fill="#252c4d"/><path d="M34 46C40 34 50 30 60 30C50 36 42 46 40 60C36 58 33 52 34 46Z" fill="#fff" fill-opacity=".08"/>
${yeux({ x: [45, 75], y: 57, r: 10.5, i: 7, ic: '#ffd95a', p: 3.8, peau: '#252c4d', trait: '#ffd95a', sc: '#0c1020' })}
<path d="M48 67Q60 57 72 67L60 97Z" fill="#f0ab35"/><path d="M50 69Q60 76 70 69L60 97Z" fill="#c97f1c"/><circle cx="56" cy="67" r="1.3" fill="#7a4a10"/><circle cx="64" cy="67" r="1.3" fill="#7a4a10"/>
<circle cx="75" cy="57" r="13.5" fill="#fff" fill-opacity=".1" stroke="#ffd23a" stroke-width="2.6"/><path d="M88 60Q98 78 88 98" stroke="#ffd23a" stroke-width="1.6" fill="none"/>
<path d="M35 28V40Q60 50 85 40V28L60 38Z" fill="#12162b"/><path d="M60 7L107 23L60 39L13 23Z" fill="#363f6e"/><path d="M60 7L107 23L60 26L13 23Z" fill="#fff" fill-opacity=".1"/><path d="M60 23L95 28V44" stroke="#ffc21a" stroke-width="2.2" fill="none"/><path d="M91 43H99L98 53H92Z" fill="#ffc21a"/>`,

brume: `<rect width="120" height="120" fill="#343a86"/>${CIEL}<path d="M0 98Q20 90 40 98T80 98T120 96V120H0Z" fill="#fff" fill-opacity=".12"/>
<!--c--><path d="M22 120C18 74 28 28 60 26C92 28 102 74 98 120Q90 108 82 118Q71 106 60 118Q49 106 38 118Q30 108 22 120Z" fill="#e6e8ff"/><path d="M22 120C18 74 28 28 60 26C40 38 34 74 38 118Q30 108 22 120Z" fill="#c3c6f5"/>
<path d="M28 68C22 32 42 14 60 14S98 32 92 68C90 50 78 40 66 42C70 46 71 50 70 54C62 46 48 42 42 46C34 50 30 58 28 68Z" fill="#a79ff0"/><circle cx="60" cy="13" r="10" fill="#a79ff0"/><path d="M53 9Q60 4 67 9M52 14Q60 9 68 14" stroke="#7d74d6" stroke-width="1.8" fill="none" stroke-linecap="round"/><path d="M44 5L60 13" stroke="#ffc21a" stroke-width="2.4" stroke-linecap="round"/><circle cx="43" cy="4.5" r="3" fill="#ff5f9a"/>
${yeux({ x: [47, 73], y: 66, r: 8.5, i: 4.8, ic: '#a996ff', p: 2, pc: '#fff', peau: '#e6e8ff', blanc: '#2b2560', trait: '#2b2560', sc: '#7d74d6', sy: 13, w: 3.4 })}
<g class="oeil"><path d="M38 60L33 57M40 57L36 53M82 60L87 57M80 57L84 53" stroke="#2b2560" stroke-width="2" stroke-linecap="round"/></g><circle cx="39" cy="77" r="4.5" fill="#b48cff" opacity=".45"/><circle cx="81" cy="77" r="4.5" fill="#b48cff" opacity=".45"/>
<g class="bn"><ellipse cx="60" cy="82" rx="3.6" ry="4.4" fill="#2b2560"/></g><g class="bj"><path d="M51 80Q60 90 69 80Z" fill="#2b2560"/></g><g class="bc"><ellipse cx="60" cy="85" rx="7" ry="9" fill="#2b2560"/></g>
<path d="M36 98Q60 108 84 98" stroke="#2b2560" stroke-width="4.5" fill="none" stroke-linecap="round"/><path d="M60 100L66 106L60 114L54 106Z" fill="#ff5f9a"/>`,

eclipse: `<rect width="120" height="120" fill="#0c0716"/>${pts([[14, 20, 1], [104, 16, 1.2], [110, 96, 1], [10, 98, 1.1], [20, 60, .7], [102, 58, .8]])}<!--c--><path d="${(() => { let s = ''; for (let i = 0; i < 24; i++) { const a = i / 24 * 6.2832, r = i % 2 ? 56 : 46; s += `M${(60 + Math.cos(a - .11) * 34).toFixed(1)} ${(61 + Math.sin(a - .11) * 34).toFixed(1)}L${(60 + Math.cos(a) * r).toFixed(1)} ${(61 + Math.sin(a) * r).toFixed(1)}L${(60 + Math.cos(a + .11) * 34).toFixed(1)} ${(61 + Math.sin(a + .11) * 34).toFixed(1)}Z`; } return s; })()}" fill="#ffb52e"/>
<circle cx="60" cy="61" r="38" fill="#ffd87a"/><circle cx="60" cy="61" r="35" fill="#1a1030"/><path d="M28 50A35 35 0 0 1 86 38A39 39 0 0 0 40 90A35 35 0 0 1 28 50Z" fill="#ffd87a" fill-opacity=".12"/>
${yeux({ x: [46, 74], y: 60, r: 8.5, i: 5.6, ic: '#ff7a2a', p: 3.6, fente: 1, peau: '#1a1030', blanc: '#fff3cf', trait: '#ffd87a', sc: '#1a1030', w: 8, sy: 11 })}
<g class="oeil"><path d="M34 48L58 59L58 48ZM86 48L62 59L62 48Z" fill="#1a1030"/></g><g class="bn"><path d="M47 78Q60 85 73 78" stroke="#ffd87a" stroke-width="2.6" fill="none" stroke-linecap="round"/></g><g class="bj"><path d="M44 75Q60 80 76 75Q71 89 60 89T44 75Z" fill="#ff7a2a"/><path d="M49 77L52 82L55 78ZM65 78L68 82L71 77Z" fill="#fff3cf"/></g><g class="bc"><ellipse cx="60" cy="81" rx="6" ry="5" fill="#ff7a2a"/></g>`,

grelot: `<rect width="120" height="120" fill="#1f5ba6"/>${pts([[14, 26, 2], [28, 14, 1.5], [106, 34, 2], [98, 60, 1.6], [12, 62, 1.7], [22, 84, 1.3], [108, 84, 1.5], [92, 12, 1.3]], '#fff', .9)}
<!--c--><circle cx="60" cy="126" r="42" fill="#eaf4ff"/><path d="M20 118A42 42 0 0 1 40 89C34 100 34 112 38 120Z" fill="#bcd6f2"/>
<circle cx="60" cy="64" r="32" fill="#fbfdff"/><path d="M28 64A32 32 0 0 0 50 94.5C38 84 34 68 40 48A32 32 0 0 0 28 64Z" fill="#cfe2f7"/>
${yeux({ x: [48, 72], y: 60, r: 5.6, i: 5.2, ic: '#232a40', p: 3, peau: '#fbfdff', blanc: '#232a40', trait: '#232a40', sc: '#6b4a2a', w: 3.6, sy: 11 })}
<circle cx="38" cy="72" r="4.5" fill="#ff8f9a" opacity=".5"/><circle cx="82" cy="72" r="4.5" fill="#ff8f9a" opacity=".5"/><path d="M57 65L92 73L58 77Q52 71 57 65Z" fill="#ff8a2a"/><path d="M66 68L70 74M74 70L77 74.5" stroke="#d8650f" stroke-width="1.6" stroke-linecap="round"/>
<g class="bn bjk">${pts([[43, 80, 1.9], [49, 85, 1.9], [57, 87, 1.9], [65, 86, 1.9], [72, 82, 1.9]], '#232a40', 1)}</g><g class="bc"><ellipse cx="59" cy="86" rx="4.5" ry="4.5" fill="#232a40"/></g>
<path d="M30 90Q60 108 90 90L92 99Q60 116 28 99Z" fill="#1fb36b"/><path d="M74 99L88 94L92 117L79 120Z" fill="#1fb36b"/><path d="M76 107L90 103M78 113L91 109" stroke="#fff" stroke-width="2.6"/>
<path d="M34 43C42 26 56 11 84 8C76 17 82 30 86 42Z" fill="#de2b41"/><path d="M46 32C54 22 63 15 74 12C66 19 63 26 62 33Z" fill="#fff" fill-opacity=".16"/><rect x="26" y="36" width="68" height="13" rx="6.5" fill="#fff"/><circle cx="86" cy="9" r="6.5" fill="#ffc21a"/><path d="M82 10H90M86 10V14" stroke="#7a4a00" stroke-width="1.5"/>`,

ambre: ap('#e2492c', '#a82a14', ['#d99a6c', '#b87548'], '<path d="M37 62C34 50 42 46 60 46S86 50 83 62C78 56 74 58 71 53C66 58 58 55 54 58C49 55 43 58 37 62Z" fill="#6b2413"/>', '#8a2a4a', ['#8a4a1a', '#4a160a'], '#5a2138'),
ocean: ap('#2b7fe0', '#14479c', ['#fbd9bd', '#e6ad87'], '<path d="M36 72C32 54 40 45 60 45S88 54 84 72L80 60C74 60 66 57 62 51C58 58 48 61 40 60Z" fill="#1c2f6b"/>', '#1c3f9c', ['#2b7fe0', '#131f4a'], '#154a78'),
lierre: ap('#23935a', '#0d5c34', ['#f0c49a', '#d09a6a'], '<path d="M37 60C36 49 44 45 60 45S84 49 83 60C80 55 76 54 72 56C70 50 62 50 60 55C56 51 50 51 48 57C44 54 40 56 37 60Z" fill="#a8642a"/><path d="M76 50C82 42 92 42 96 46C92 54 82 56 76 50Z" fill="#8fdc5a"/>', '#1c6b45', ['#3a7a3a', '#6b3a12'], '#1b5a4a'),
volta: ap('#f2a81a', '#b56a00', ['#8a5636', '#6b3d22'], '<path d="M36 62L38 48L46 53L50 45L57 52L62 44L68 52L75 46L78 53L84 49L84 62L77 57L72 61L66 56L60 61L54 56L48 61L43 57Z" fill="#fff3c4"/>', '#5a3fae', ['#d98a10', '#f5e2a0'], '#40358a'),

grenouille: `<rect width="120" height="120" fill="#1c6b4a"/>${pts([[16, 34, 3], [104, 30, 4], [108, 66, 2.5], [12, 70, 2.5]], '#8ff0c4', .35)}
<!--c--><path d="M14 120C16 101 36 94 60 94S104 101 106 120Z" fill="#6fd04a"/><path d="M36 120C38 107 48 102 60 102S82 107 84 120Z" fill="#eefcc0"/><circle cx="36" cy="44" r="18" fill="#6fd04a"/><circle cx="84" cy="44" r="18" fill="#6fd04a"/><path d="M60 44C88 44 102 56 102 72S84 96 60 96S18 88 18 72S32 44 60 44Z" fill="#6fd04a"/>
${yeux({ x: [36, 84], y: 42, r: 13, i: 9.5, ic: '#1b0f24', p: 4, peau: '#6fd04a', sc: '#2b7a24' })}<circle cx="53" cy="64" r="1.6" fill="#2b7a24"/><circle cx="67" cy="64" r="1.6" fill="#2b7a24"/><path d="M28 74Q60 96 92 74" stroke="#2b7a24" stroke-width="3.6" fill="none" stroke-linecap="round"/><path d="M58 85Q74 92 72 104Q66 108 62 102Q62 94 54 88Z" fill="#ff7a9a"/>
<path d="M46 28L44 10L53 19L60 6L67 19L76 10L74 28Z" fill="#ffc21a"/><circle cx="60" cy="22" r="2.6" fill="#ff5136"/>`
};

let n = 0;
const portrait = (id, cl = '') => { const k = 'pc' + (++n); return `<svg class="pf ${cl}" viewBox="0 0 120 120" aria-hidden="true"><defs><clipPath id="${k}"><circle cx="60" cy="60" r="58"/></clipPath></defs><g clip-path="url(#${k})">${(D[id] || D.ambre).replace(/(\.\d*?[1-9])0+(?=[^\d])/g, '$1')}</g><circle cx="60" cy="60" r="58" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="2.5"/></svg>`; };

/* p : pouvoir (voir MOTEUR.POUV), v : timbre de la voix (voir SON) */
/* buste : le personnage seul, sans son médaillon, pour l'asseoir à la table */
const buste = (id, cl = '') => `<svg class="pf bu ${cl}" viewBox="0 0 120 120" aria-hidden="true">${(D[id] || D.ambre).split('<!--c-->')[1]}</svg>`;
const INFO = {
  hulotte: { nom: 'Maître Hulotte', court: 'Hulotte', titre: 'Hibou mage et mauvais perdant', p: 'clairvoyance', v: ['hibou', 1] },
  mistigri: { nom: 'Mistigri', court: 'Mistigri', titre: 'Chat noir, tricheur assumé', p: 'neufvies', v: ['chat', 1] },
  crapaudin: { nom: 'Crapaudin', court: 'Crapaudin', titre: 'Alchimiste baveux', p: 'crachat', v: ['crapaud', 1] },
  braisine: { nom: 'Braisine', court: 'Braisine', titre: 'Petite dragonne, gros caractère', p: 'souffle', v: ['dragon', 1] },
  barnabe: { nom: 'Barnabé', court: 'Barnabé', titre: 'Champignon très détendu', p: 'spores', v: ['bulle', 1] },
  osselin: { nom: 'Sire Osselin', court: 'Osselin', titre: 'Chevalier mort depuis longtemps', p: 'resurrection', v: ['os', 1] },
  rusette: { nom: 'Rusette', court: 'Rusette', titre: 'Renarde et diseuse de mauvaise aventure', p: 'double', v: ['renard', 1] },
  rocaille: { nom: 'Rocaille', court: 'Rocaille', titre: 'Golem. Réfléchit lentement', p: 'rempart', v: ['pierre', 1] },
  corvus: { nom: 'Professeur Corvus', court: 'Corvus', titre: 'Corbeau qui corrige tout le monde', p: 'interro', v: ['corbeau', 1] },
  brume: { nom: 'Madame Brume', court: 'Brume', titre: 'Fantôme de bonne famille', p: 'brouillard', v: ['fantome', 1] },
  eclipse: { nom: 'L’Éclipse', court: 'Éclipse', titre: 'Celle qui éteint les étoiles', p: 'nuit', v: ['eclipse', 1] },
  grelot: { nom: 'Grelot', court: 'Grelot', titre: 'Bonhomme de neige, en décembre seulement', p: 'cadeaux', v: ['neige', 1] },
  ambre: { nom: 'Ambre', court: 'Ambre', titre: 'Apprentie de la Braise', p: 'etincelle', v: ['humain', 1.15] },
  ocean: { nom: 'Océan', court: 'Océan', titre: 'Apprenti de la Marée', p: 'etincelle', v: ['humain', 1] },
  lierre: { nom: 'Lierre', court: 'Lierre', titre: 'Apprenti de la Sève', p: 'etincelle', v: ['humain', .92] },
  volta: { nom: 'Volta', court: 'Volta', titre: 'Apprentie de la Foudre', p: 'etincelle', v: ['humain', 1.25] }
};
const ADVERSAIRES = ['hulotte', 'mistigri', 'crapaudin', 'braisine', 'barnabe', 'osselin', 'rusette', 'rocaille', 'corvus', 'brume', 'eclipse', 'grelot'];
const APPRENTIS = ['ambre', 'ocean', 'lierre', 'volta'];

/* debut : la manche commence ; att : il attaque ; gros : énorme attaque ; aie / ouille : il pioche un peu / énormément ; coup : carte vache ;
   ult : « Ultime » ; pris : il a oublié ; vu : il attrape quelqu'un ; rien : rien à jouer ; gagne / perd ; merci / pique : réponses aux mimiques. {n} = la victime */
const DITS = {
  hulotte: {
    debut: ['Que les éléments décident.', 'J’ai lu ta défaite dans les étoiles.', 'Hou hou… montrez-moi votre magie.'], att: ['Pioche, {n}, pioche.', 'Un petit cadeau pour {n}.', 'Les éléments m’obéissent !'],
    gros: ['Hou-hou-hou ! Bon courage, {n}.', 'Je ne suis pas désolé du tout.', 'Compte bien, {n}.'], aie: ['Grrr… mes plumes !', 'Ce n’était pas très courtois.', 'Je m’en souviendrai.'],
    ouille: ['MES PLUMES ! MES PLUMES !', 'Il me faut une plus grande table.', 'Je vais appeler mon avocat.'], coup: ['Pour ton bien, {n}. Non, je mens.', 'C’est dans le règlement. Page 412.'],
    ult: ['Ultime ! Tremblez.', 'Plus qu’une. Ultime !'], pris: ['Zut… bien vu.', 'Mes plumes m’ont trahi.'], vu: ['Hou ! On a oublié « Ultime », {n} ?', 'Je vois tout, {n}. Deux cartes.'],
    rien: ['Les cartes boudent.', 'Je passe. Profitez-en.'], gagne: ['La sagesse du hibou l’emporte.', 'Hou hou ! Encore une ?'], perd: ['Bien joué… pour cette fois.', 'Hmpf. Les étoiles mentaient.'],
    merci: ['Je sais, je sais.', 'Enfin quelqu’un de goût.'], pique: ['Je te demande pardon ?!', 'Ris, ris. Tu pleureras ensuite.'] },
  mistigri: {
    debut: ['Je joue avec mes proies. Rien de personnel.', 'Miaou. Prépare tes excuses.', 'J’ai déjà gagné, je vous laisse le découvrir.'], att: ['Attrape, {n} !', 'Oups, ma patte a glissé.', 'Va chercher, {n}.'],
    gros: ['Miaaaou ! Regarde-moi cette pile !', '{n}, tu es officiellement une litière.'], aie: ['Pas les moustaches !', 'Tu vas retrouver ça dans tes chaussures.', 'Fffff !'],
    ouille: ['Il m’en reste combien, de vies ?', 'Je vais bouder jusqu’à jeudi.'], coup: ['Je pousse ce verre du bord de la table. Et {n} avec.', 'C’était tentant.'],
    ult: ['Ultime. Et je ronronne.', 'Une carte. Ultime, les souris !'], pris: ['Je dormais. Ça compte pas.', 'Tss. Bien vu.'], vu: ['Trop lent, {n}.', 'Une petite carte oubliée ? Deux de plus.'],
    rien: ['Rien d’intéressant. Je me lèche une patte.', 'Bof.'], gagne: ['Évidemment.', 'Grattez-moi la tête, champion en approche.'], perd: ['Je t’ai laissé gagner.', 'De toute façon c’était l’heure de la sieste.'],
    merci: ['Une caresse. Une seule.', 'Continue, j’adore.'], pique: ['Je connais ton adresse, humain.', 'Tu dormiras moins bien ce soir.'] },
  crapaudin: {
    debut: ['Croa ! J’ai mis de la bave sur trois cartes.', 'Ma potion est prête. Pas vous.', 'On joue ? J’ai une mouche sur le feu.'], att: ['Avale ça, {n} !', 'Goûte ma recette, {n}.', 'Splotch !'],
    gros: ['CROAAA ! La marmite déborde, {n} !', 'Recette de grand-mère. Pour cinquante.'], aie: ['Ça gratte !', 'Beurk, qui a cuisiné ça ?', 'Mes verrues…'],
    ouille: ['J’ai plus de cartes que de verrues !', 'Il me faudrait une troisième main.'], coup: ['Un ingrédient secret : {n}.', 'Mijote un peu, {n}.'],
    ult: ['Ultime ! Croa !', 'Il reste une goutte. Ultime !'], pris: ['J’avais une mouche dans la bouche.', 'Croa… zut.'], vu: ['{n} a oublié « Ultime » ! Slurp !', 'J’ai la langue plus rapide que toi, {n}.'],
    rien: ['La soupe est vide.', 'Croa bof.'], gagne: ['À table ! J’ai gagné !', 'La potion était bonne.'], perd: ['J’ai dû oublier le sel.', 'On refait chauffer ?'],
    merci: ['Oh ! Un bisou ? Non ?', 'C’est la bave, le secret.'], pique: ['Attends que je te crache dessus.', 'Croa ? CROA ?!'] },
  braisine: {
    debut: ['JE VAIS TOUT BRÛLER ! Bonjour.', 'Vite vite vite, on joue !', 'J’ai pas fait la sieste. Méfiez-vous.'], att: ['PRENDS ÇA, {n} !', 'Fouuuh !', 'Et vlan, {n} !'],
    gros: ['BOUM ! T’AS VU ÇA, {n} ?!', 'C’est mon plus beau feu !'], aie: ['HÉ ! C’est pas juste !', 'Tu vas le regretter très fort.', 'Maman va t’entendre.'],
    ouille: ['C’EST PAS JUSTE, C’EST PAS JUSTE !', 'J’ai les pattes trop petites pour tout ça !'], coup: ['Tiens, {n}, c’est chaud !', 'Hihihi. Pardon {n}. Non.'],
    ult: ['ULTIME ! ULTIME ! ULTIME !', 'Ultime ! Personne ne bouge !'], pris: ['J’allais le dire !', 'Oh non. Oh non non non.'], vu: ['J’AI VU ! {n} a oublié !', 'Contre ! Contre contre contre, {n} !'],
    rien: ['Grmbl.', 'J’ai rien. RIEN !'], gagne: ['J’AI GAGNÉ ! Regardez-moi !', 'Je suis la plus forte des petites !'], perd: ['On recommence. Maintenant.', 'C’est la table qui penche.'],
    merci: ['Hihi ! T’es gentil. Je te brûlerai en dernier.', 'JE SAIS !'], pique: ['TU VEUX TE BATTRE ?', 'Je crache du feu, hein. Du vrai.'] },
  barnabe: {
    debut: ['Oh, une partie… quel beau temps pour ça.', 'Prenez votre temps, moi je pousse.', 'Bonjour tout le monde. Bonjour la table.'], att: ['Désolé {n}, c’est la nature.', 'Oh. Je crois que c’est pour {n}.', 'Tiens {n}, ça se mange ?'],
    gros: ['Aïe aïe aïe, {n}… respire bien.', 'Oups. C’était beaucoup.'], aie: ['Merci, c’est gentil.', 'Oh, de la lecture.', 'Ça fera de l’ombre.'],
    ouille: ['Quelle belle forêt de cartes.', 'Je vais m’asseoir. Ah, je suis déjà assis.'], coup: ['Rien de personnel, {n}.', 'Je crois que ça picote un peu.'],
    ult: ['Ultime… je crois ?', 'Ah oui, le mot. Ultime.'], pris: ['Oh, j’ai oublié. Comme d’habitude.', 'C’est bien fait pour mon chapeau.'], vu: ['Euh… {n}, il fallait dire quelque chose, non ?', 'Pardon de déranger. {n} a oublié.'],
    rien: ['Rien ne pousse ici.', 'Je passe, il fait bon.'], gagne: ['J’ai gagné ? Quelle surprise.', 'Merci à la pluie.'], perd: ['Bravo ! C’était très joli.', 'Je suis content pour toi.'],
    merci: ['Oh… tu me fais rougir le chapeau.', 'C’est gentil, ça.'], pique: ['Tu as l’air tendu. Une tisane ?', 'D’accord.'] },
  osselin: {
    debut: ['Je suis déjà mort, je n’ai rien à perdre.', 'En garde ! Enfin, assis.', 'Mes os craquent, c’est bon signe.'], att: ['Touché, {n} !', 'Pour l’honneur, {n} !', 'Une estocade !'],
    gros: ['Creuse ta tombe, {n}. Il y a de la place.', 'Voilà ce qui m’a tué, à l’époque.'], aie: ['Encore un os de cassé.', 'J’ai connu pire. En 1312.', 'Bah. Je ne sens plus rien.'],
    ouille: ['Je vais mourir une deuxième fois.', 'Ma cage thoracique déborde.'], coup: ['Rejoins-moi, {n}.', 'Un coup bas. J’en ai honte. Presque.'],
    ult: ['Ultime ! Par ma mâchoire !', 'Ultime, manants !'], pris: ['Ma mâchoire est tombée, je n’ai pas pu parler.', 'Diantre.'], vu: ['Tu as oublié « Ultime », {n}. Ça tue, l’oubli.', 'Halte, {n} ! Deux cartes.'],
    rien: ['Le vide. Je connais bien.', 'Mes poches sont vides. Je n’ai pas de poches.'], gagne: ['Victoire ! Rangez-moi dans une belle vitrine.', 'L’honneur est sauf. Le reste, moins.'], perd: ['Je retourne sous terre.', 'Beau combat. Aidez-moi à ramasser mon bras.'],
    merci: ['Tu me réchauffes le sternum.', 'Un noble cœur ! J’en avais un aussi.'], pique: ['Ta langue est mieux conservée que la mienne.', 'Je te retrouverai au cimetière.'] },
  rusette: {
    debut: ['Je vois… je vois… que tu vas perdre.', 'Coupe le paquet, mon chou. J’ai déjà regardé.', 'Les cartes ne mentent jamais. Moi, si.'], att: ['C’était écrit, {n}.', 'Une petite surprise dans ton avenir, {n}.', 'Rien dans les mains… sauf dans les tiennes, {n}.'],
    gros: ['Je l’avais prédit, {n}. À la carte près.', 'Ton avenir s’alourdit, {n}.'], aie: ['Celle-là, je ne l’avais pas vue.', 'Malin. Je note.', 'Hmm. Karma.'],
    ouille: ['Ma boule de cristal vient de se fendre.', 'Remboursez-moi.'], coup: ['Fais-moi confiance, {n}.', 'Regarde ailleurs, {n}. Voilà.'],
    ult: ['Ultime, mes agneaux.', 'Une dernière prédiction : Ultime.'], pris: ['Oh, tu apprends vite.', 'On ne la fait pas à un renard. Enfin, si.'], vu: ['Tu as oublié un petit mot, {n}.', 'Je lis dans tes pensées, {n}. C’est vide.'],
    rien: ['Les astres se taisent.', 'Je bluffe. Ou pas.'], gagne: ['C’était dans les cartes. Surtout dans ma manche.', 'Dix pièces pour la consultation.'], perd: ['Je l’avais prévu aussi, figure-toi.', 'Bien roulé, mon chou.'],
    merci: ['Flatteur. J’adore.', 'Ta ligne de vie s’allonge.'], pique: ['Je vois un accident dans ton avenir.', 'Attention, je mords.'] },
  rocaille: {
    debut: ['Moi… jouer.', 'Rocaille… prêt. Depuis mille ans.', 'Bonjour. Petits. Humains.'], att: ['{n}… prendre… caillou.', 'Boum. {n}.', 'Moi… pousser.'],
    gros: ['ÉBOULEMENT ! {n} dessous.', 'Montagne… tomber sur {n}.'], aie: ['Chatouille.', 'Moi… pas content.', 'Grrrravier.'],
    ouille: ['Moi… montagne… maintenant.', 'Trop. Cartes. Petites mains.'], coup: ['Pas bouger, {n}.', '{n}… écrasé un peu.'],
    ult: ['Ul… time.', 'Reste… un. Ultime.'], pris: ['Mot… oublié… lent.', 'Moi réfléchissais.'], vu: ['{n}… pas dire mot.', 'Moi lent. {n} plus lent.'],
    rien: ['Rien. Moi dormir.', 'Hmmm. Non.'], gagne: ['Caillou… champion.', 'Moi… gagner. Moi… danser.'], perd: ['Moi… devenir sable.', 'Bien. Toi… solide.'],
    merci: ['Toi… bon caillou.', 'Moi… ému. Mousse… pousser.'], pique: ['Toi… petit. Fragile.', 'Moi… pas comprendre. Moi… écraser.'] },
  corvus: {
    debut: ['Rangez vos affaires. Interrogation.', 'Je vous préviens, je note.', 'Silence dans le fond. La partie commence.'], att: ['Zéro pointé, {n}.', 'Copie à revoir, {n}.', 'Vous me ferez deux cartes, {n}.'],
    gros: ['Redoublement immédiat, {n}.', 'Convocation des parents, {n}.'], aie: ['C’est inadmissible.', 'Je le signale à la direction.', 'Hors sujet.'],
    ouille: ['C’est une atteinte au corps enseignant !', 'Je demande ma mutation.'], coup: ['Au coin, {n}.', 'Heure de colle pour {n}.'],
    ult: ['Ultime, avec un U majuscule.', 'Conclusion : Ultime.'], pris: ['Une… faute d’étourderie.', 'Ce n’était pas au programme.'], vu: ['{n}, on dit « Ultime ». Deux cartes, à signer.', 'Faute ! {n}, vous me la recopierez.'],
    rien: ['Je sèche. Que cela reste entre nous.', 'Passons.'], gagne: ['Vingt sur vingt. Pour moi.', 'La théorie l’emporte toujours.'], perd: ['Peut mieux faire. Je parle de moi.', 'Félicitations du jury. À contrecœur.'],
    merci: ['Bon élève.', 'Un point bonus. Un demi.'], pique: ['Carnet. Tout de suite.', 'Insolent.'] },
  brume: {
    debut: ['Ouuuh… pardon, j’ai toujours fait ça.', 'Ne vous levez pas, je traverse.', 'Il fait un froid charmant.'], att: ['Un frisson pour {n} ?', 'Ouuuuh, {n}…', 'Avec toute ma courtoisie, {n}.'],
    gros: ['{n}, vous êtes blanc comme un linge.', 'Je hante {n}, désormais.'], aie: ['Quel manque d’éducation.', 'De mon vivant, on frappait avant.', 'Oh. C’est passé à travers. Presque.'],
    ouille: ['Je m’évanouis. Littéralement.', 'Trop de cartes, je redeviens solide !'], coup: ['Un courant d’air, {n} ?', 'Je déplace juste vos affaires, {n}.'],
    ult: ['Ultime… ouuuh.', 'Une seule. Ultime, très chers.'], pris: ['Où avais-je la tête ? Ah, là-bas.', 'Oh ! Pardonnez-moi.'], vu: ['Je murmure à l’oreille de {n} : deux cartes.', '{n} a oublié. Je n’oublie rien depuis 1780.'],
    rien: ['Je ne fais que passer.', 'Néant. Mon domaine.'], gagne: ['Ma première victoire depuis ma mort.', 'Applaudissez, je vous prie. Fort, je suis loin.'], perd: ['Je reviendrai. C’est le principe.', 'Bien joué. Je vous laisse ma chaîne.'],
    merci: ['Vous me rendez presque vivante.', 'Charmant.'], pique: ['Je connais vos placards.', 'Dormez bien, surtout.'] },
  eclipse: {
    debut: ['Regardez-moi bien. C’est la dernière lumière.', 'Je dévore les étoiles. Vous serez le dessert.', 'La nuit joue en premier.'], att: ['Éteins-toi, {n}.', 'Une étoile de moins. {n}.', 'L’ombre avance.'],
    gros: ['{n}… disparais.', 'Voilà à quoi ressemble la fin, {n}.'], aie: ['Tu oses.', 'Une étincelle. Elle mourra.', 'Intéressant.'],
    ouille: ['TU VAS LE REGRETTER.', 'La nuit… recule ?'], coup: ['À genoux, {n}.', 'Plus personne ne te verra, {n}.'],
    ult: ['Ultime. Adieu, le jour.', 'Une seule ombre. Ultime.'], pris: ['Impossible.', 'Tu as de bons yeux. Pour l’instant.'], vu: ['Rien ne m’échappe, {n}.', 'Le silence est une faute, {n}.'],
    rien: ['Le vide attend.', 'Patience.'], gagne: ['Bonne nuit.', 'Et la lumière s’éteignit.'], perd: ['L’aube… déjà…', 'Garde ta lumière. Je reviendrai.'],
    merci: ['Ta flatterie ne te sauvera pas.', 'Hm.'], pique: ['Le Soleil riait aussi.', 'Ris tant qu’il fait jour.'] },
  grelot: {
    debut: ['Ho ho ho ! Ah non, c’est l’autre.', 'Joyeux duel ! Il fait bon froid, hein ?', 'Vite, avant que je fonde !'], att: ['Boule de neige pour {n} !', 'C’est cadeau, {n} !', 'Attention la tête, {n} !'],
    gros: ['AVALANCHE sur {n} ! Joyeuses fêtes !', 'La hotte s’est renversée sur {n} !'], aie: ['Brrr !', 'Ma carotte !', 'Ça, c’est pas sur ma liste.'],
    ouille: ['Je fonds ! JE FONDS !', 'Il va me falloir un traîneau.'], coup: ['{n} est sur la liste des pas sages.', 'Glagla, {n} !'],
    ult: ['Ultime ! Ding ding ding !', 'Dernier paquet : Ultime !'], pris: ['J’avais un glaçon sur la langue.', 'Saperlipopette de neige !'], vu: ['Ding ding ! {n} a oublié !', 'Pas de cadeau pour {n}. Enfin si, deux.'],
    rien: ['Hotte vide.', 'Que du charbon.'], gagne: ['Le plus beau des cadeaux !', 'Une carotte pour le champion !'], perd: ['Joyeux Noël quand même !', 'Bravo ! Je te mets sur la bonne liste.'],
    merci: ['Oh, ça me fait chaud au… aïe, non, pas chaud !', 'Tu auras une orange.'], pique: ['Charbon. Tout le sac.', 'Je te vois quand tu dors, tu sais.'] }
};
/* sans nom choisi, on tutoie : « Toi » ne devient jamais un sujet à la troisième personne */
const dit = (id, k, n = '') => { const l = DITS[id]?.[k]; if (!l) return ''; let t = l[Math.floor(Math.random() * l.length)]; if (n === 'Toi') t = t.replace('{n} a ', 'Tu as ').replace('{n} est ', 'Tu es ').replace('Je hante {n}', 'Je te hante'); return t.replace(/(^|[.!?] )?\{n\}/g, (m, d) => (d || '') + (n === 'Toi' && d == null ? 'toi' : n)); };
return { D, INFO, ADVERSAIRES, APPRENTIS, DITS, portrait, buste, dit };
})();
