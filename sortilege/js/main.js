/* Démarrage : décor de l'anneau, branchements, son, puis l'accueil. */
{
const $ = s => document.querySelector(s);
/* runes, flèches et boussole de l'anneau */
{ let s = '<circle cx="100" cy="100" r="70" fill="none" stroke="#fff" stroke-opacity=".22" stroke-dasharray="2 5"/>'; for (let i = 0; i < 60; i++) { const a = i / 60 * Math.PI * 2, c = Math.cos(a), n = Math.sin(a), f = (x, y = 1) => x.toFixed(y); s += i % 5 ? `<path d="M${f(100 + c * 74)} ${f(100 + n * 74)}L${f(100 + c * 80)} ${f(100 + n * 80)}" stroke="#fff" stroke-opacity=".3" stroke-width="1.200"/>` : `<rect x="${f(98 + c * 77)}" y="${f(98 + n * 77)}" width="4" height="4" fill="#fff" fill-opacity=".5" transform="rotate(45 ${f(100 + c * 77)} ${f(100 + n * 77)})"/>`; } $('#runes').innerHTML = s;
  document.querySelectorAll('#fleches path').forEach((p, i) => { const a = 45 + i * 90, r = a * Math.PI / 180; p.setAttribute('transform', `translate(${(100 + Math.cos(r) * 90).toFixed(1)} ${(100 + Math.sin(r) * 90).toFixed(1)}) rotate(${a + 90}) scale(1.3)`); });
  const P = { fire: [100, 10], water: [190, 100], leaf: [100, 190], bolt: [10, 100] }; $('#boussole').innerHTML = CARTES.ELEM.map(k => `<g data-c="${k}" class="${k}" style="--c:${CARTES.COUL[k]}" transform="translate(${P[k]})"><circle r="10.500"/><g class="g" transform="translate(-6.500 -6.500) scale(.13)">${CARTES.G[k]}</g></g>`).join(''); $('#bombe').innerHTML = CARTES.icone('bomb', '#2a2036', '#fff'); }
EFFETS.init($('#fond'), $('#fx')); TABLE.init(); SON.regler(PROFIL.REG);
for (const t of ['pointerdown', 'pointerup', 'keydown']) addEventListener(t, SON.reveil, { capture: true });
let tR = 0; const replace = () => { clearTimeout(tR); tR = setTimeout(() => TABLE.placer(), 60); }; addEventListener('resize', replace); addEventListener('orientationchange', replace); new ResizeObserver(replace).observe($('#jeu'));
ECRANS.init();
document.addEventListener('visibilitychange', () => document.hidden ? PARTIE.suspendre(2) : PARTIE.relancer(2)); // téléphone verrouillé : la partie attend
/* une nouvelle version de la page recharge tout le monde : on revient là où on en était */
const demarre = d => { if (d?.S?.J && d.S.pioche && d.vu) PARTIE.reprendre(d); else ECRANS.accueil(); };
window.claude?.hot?.snapshot?.(() => { const f = PARTIE.photo(); return f ? { ...f, vu: $('#jeu').classList.contains('on') } : {}; });
if (window.claude?.hot?.ready) window.claude.hot.ready(demarre); else demarre(window.claude?.hot?.data ?? {});
if (window.claude?.use) { PROFIL.brancher(window.claude, () => ECRANS.rafraichir()); RESEAU.brancher(window.claude); }
}
