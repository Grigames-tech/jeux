/* Particules : une toile au fond pour l'ambiance du lieu, une toile au-dessus pour les éclats des cartes. Rien ne tourne quand il n'y a rien à dessiner. */
const EFFETS = (() => {
const calme = matchMedia('(prefers-reduced-motion: reduce)'), T = Math.PI * 2, al = (a, b) => a + Math.random() * (b - a), un = l => l[Math.floor(Math.random() * l.length)];
let fond, dev, gf, gd, W = 0, H = 0, D = 1, amb = [], genre = '', tour = 0, P = [], raf = 0, prec = 0;

function init(a, b) { fond = a; dev = b; gf = a.getContext('2d'); gd = b.getContext('2d'); taille(); addEventListener('resize', taille); document.addEventListener('visibilitychange', () => { prec = 0; relance(); }); }
function taille() { W = innerWidth; H = innerHeight; D = Math.min(2, devicePixelRatio || 1); for (const [c, d] of [[fond, 1], [dev, D]]) { c.width = W * d; c.height = H * d; } gd.setTransform(D, 0, 0, D, 0, 0); if (genre) semer(); relance(); }
const relance = () => { if (!raf && !document.hidden && (P.length || (amb.length && !calme.matches))) { prec = 0; raf = requestAnimationFrame(boucle); } };
function boucle(t) {
  raf = 0; const dt = prec ? Math.min(.05, (t - prec) / 1000) : .016; prec = t; tour++;
  if (amb.length && !calme.matches && tour % 2 === 0) dessineFond(dt * 2);
  if (P.length || dev.sale) { gd.clearRect(0, 0, W, H); dev.sale = P.length > 0; for (let i = P.length - 1; i >= 0; i--) { const p = P[i]; p.t += dt; if (p.t < 0) continue; if (p.t >= p.d) { P.splice(i, 1); continue; } bouge(p, dt); trace(p); } gd.globalAlpha = 1; gd.globalCompositeOperation = 'source-over'; }
  if (P.length || dev.sale || (amb.length && !calme.matches)) raf = requestAnimationFrame(boucle);
}

/* ---------- ambiance ---------- */
const NB = { etoile: 34, braise: 34, bulle: 22, luciole: 24, pluie: 60, cendre: 34, neige: 60, or: 34 };
function semer() { amb = Array.from({ length: Math.round((NB[genre] || 0) * Math.min(1.4, Math.max(.6, W * H / 700000))) }, () => ({ x: al(0, W), y: al(0, H), v: al(.4, 1), k: al(0, T), r: al(.6, 1) })); }
function ambiance(g) { genre = g || ''; amb = []; gf?.clearRect(0, 0, W, H); if (genre) semer(); relance(); }
function dessineFond(dt) {
  gf.clearRect(0, 0, W, H); const g = gf;
  for (const p of amb) {
    p.k += dt * p.v;
    if (genre === 'etoile') { g.globalAlpha = .1 + .5 * Math.abs(Math.sin(p.k * .8)); g.fillStyle = '#fff'; g.beginPath(); g.arc(p.x, p.y * .6, p.r * 1.3, 0, T); g.fill(); }
    else if (genre === 'braise') { p.y -= dt * 42 * p.v; p.x += Math.sin(p.k * 2) * dt * 16; g.globalAlpha = .25 + .6 * Math.abs(Math.sin(p.k * 3)); g.fillStyle = p.r > .8 ? '#ffb347' : '#ff6a2a'; g.beginPath(); g.arc(p.x, p.y, p.r * 2, 0, T); g.fill(); }
    else if (genre === 'bulle') { p.y -= dt * 34 * p.v; p.x += Math.sin(p.k * 1.6) * dt * 12; g.globalAlpha = .35; g.strokeStyle = '#c9f4ff'; g.lineWidth = 1.2; g.beginPath(); g.arc(p.x, p.y, 2 + p.r * 5, 0, T); g.stroke(); }
    else if (genre === 'luciole') { p.x += Math.cos(p.k * .9) * dt * 18; p.y += Math.sin(p.k * 1.3) * dt * 14; const a = Math.max(0, Math.sin(p.k * 1.7)); g.globalAlpha = a * .22; g.fillStyle = '#d8ff8a'; g.beginPath(); g.arc(p.x, p.y, 8, 0, T); g.fill(); g.globalAlpha = a; g.beginPath(); g.arc(p.x, p.y, 1.8, 0, T); g.fill(); }
    else if (genre === 'pluie') { p.y += dt * 560 * p.v; p.x -= dt * 90 * p.v; g.globalAlpha = .2; g.strokeStyle = '#c9d4ff'; g.lineWidth = 1.1; g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.x + 3, p.y - 15); g.stroke(); }
    else if (genre === 'cendre') { p.y += dt * 24 * p.v; p.x += Math.sin(p.k) * dt * 20; g.globalAlpha = .4; g.fillStyle = p.r > .85 ? '#ff6a4a' : '#8a5a64'; g.fillRect(p.x, p.y, 1 + p.r * 2, 1 + p.r * 2); }
    else if (genre === 'neige') { p.y += dt * 38 * p.v; p.x += Math.sin(p.k * .9) * dt * 16; g.globalAlpha = .3 + p.r * .5; g.fillStyle = '#fff'; g.beginPath(); g.arc(p.x, p.y, p.r * 2.3, 0, T); g.fill(); }
    else if (genre === 'or') { p.y -= dt * 12 * p.v; p.x += Math.sin(p.k * .7) * dt * 10; g.globalAlpha = .15 + .6 * Math.abs(Math.sin(p.k * 1.4)); g.fillStyle = '#ffc64a'; g.beginPath(); g.arc(p.x, p.y, p.r * 1.7, 0, T); g.fill(); }
    if (p.y < -12) { p.y = H + 8; p.x = al(0, W); } if (p.y > H + 14) { p.y = -8; p.x = al(0, W); } if (p.x < -12) p.x = W + 8; if (p.x > W + 12) p.x = -8;
  }
  g.globalAlpha = 1;
}

/* ---------- éclats ---------- */
const GENRES = {
  fire: { f: 'braise', n: 26, c: ['#ffd23a', '#ff8a2a', '#ff5136', '#fff2c0'], v: [60, 260], g: -130, d: [.45, 1], r: [2, 5], l: 1 },
  water: { f: 'goutte', n: 24, c: ['#8fd8ff', '#2b8cff', '#fff'], v: [120, 330], g: 620, d: [.5, .95], r: [2, 4.5] },
  leaf: { f: 'feuille', n: 20, c: ['#7be08f', '#1fb36b', '#c8ec6a'], v: [70, 240], g: 120, d: [.7, 1.3], r: [5, 9], f2: 1.6 },
  bolt: { f: 'eclair', n: 12, c: ['#fff6c8', '#ffd23a', '#ffc21a'], v: [80, 260], g: 0, d: [.18, .5], r: [12, 30], l: 1 },
  prisme: { f: 'etoile', n: 34, c: ['#ff5136', '#2b8cff', '#1fb36b', '#ffc21a', '#fff'], v: [80, 330], g: 60, d: [.6, 1.2], r: [4, 9], l: 1 },
  or: { f: 'etoile', n: 26, c: ['#ffd23a', '#fff2b0', '#ffb020'], v: [60, 280], g: 90, d: [.6, 1.2], r: [4, 9], l: 1 },
  glace: { f: 'eclat', n: 24, c: ['#e8fbff', '#a9e2ff', '#6fc4ff'], v: [90, 300], g: 260, d: [.5, 1], r: [4, 10] },
  fumee: { f: 'fumee', n: 16, c: ['#5a4a6a', '#3a2c4a', '#7a6a8a'], v: [30, 130], g: -60, d: [.7, 1.4], r: [12, 30] },
  explosion: { f: 'braise', n: 70, c: ['#fff2c0', '#ffd23a', '#ff8a2a', '#ff3a2a', '#5a2030'], v: [120, 620], g: 260, d: [.5, 1.3], r: [2, 8], l: 1 },
  poison: { f: 'fumee', n: 14, c: ['#6fd04a', '#3a9a3a', '#a8f06a'], v: [40, 150], g: -50, d: [.6, 1.2], r: [9, 22] },
  confetti: { f: 'confetti', n: 60, c: ['#ff5136', '#2b8cff', '#1fb36b', '#ffc21a', '#fff', '#c77aff'], v: [200, 620], g: 520, d: [1.4, 2.6], r: [5, 9], f2: 1.5 },
  larme: { f: 'goutte', n: 8, c: ['#8fd8ff', '#fff'], v: [60, 160], g: 420, d: [.5, .8], r: [2, 4] }
};
function eclat(x, y, g, o = {}) {
  const q = GENRES[g]; if (!q || document.hidden) return; const n = Math.round(q.n * (o.n || 1) * (calme.matches ? .3 : 1)); if (P.length > 420) return;
  for (let i = 0; i < n; i++) { const a = o.a != null ? o.a + al(-.5, .5) * (o.e || 1) : al(0, T), v = al(...q.v) * (o.v || 1); P.push({ f: q.f, x: x + al(-1, 1) * (o.l || 8), y: y + al(-1, 1) * (o.h || 8), vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: q.g, d: al(...q.d), t: -(o.dl || 0) - (o.et ? Math.random() * o.et : 0), r: al(...q.r) * (o.r || 1), c: un(o.c || q.c), k: al(0, T), w: al(-7, 7), l: q.l, fr: q.f2 || 1.1 }); }
  relance();
}
const onde = (x, y, c = '#fff', r = 90, d = .5, dl = 0, w = 5) => { if (document.hidden) return; P.push({ f: 'onde', x, y, vx: 0, vy: 0, g: 0, d, t: -dl, r, c, k: 0, w, l: 1 }); relance(); };
/* un trait de lumière d'un point à un autre */
const rayon = (x, y, x2, y2, c = '#fff', d = .45, w = 7) => { if (document.hidden) return; P.push({ f: 'rayon', x, y, x2, y2, vx: 0, vy: 0, g: 0, d, t: 0, r: w, c, k: al(0, 9), w, l: 1 }); relance(); };
function pluieConfettis(n = 1) { for (let i = 0; i < 5; i++) eclat(W * (.1 + i * .2), -20, 'confetti', { a: Math.PI / 2, e: 1.6, n: .6 * n, dl: i * .12, v: .7, et: .8 }); }

function bouge(p, dt) { if (p.f === 'onde' || p.f === 'rayon') return; p.vy += p.g * dt; const f = Math.exp(-(p.fr || 1.1) * dt); p.vx *= f; p.vy *= f; p.x += p.vx * dt; p.y += p.vy * dt; p.k += p.w * dt; if (p.f === 'feuille') p.x += Math.sin(p.k * 2) * 40 * dt; }
function trace(p) {
  const g = gd, a = 1 - p.t / p.d; g.globalCompositeOperation = p.l ? 'lighter' : 'source-over'; g.fillStyle = g.strokeStyle = p.c; g.globalAlpha = Math.min(1, a * 1.8);
  if (p.f === 'onde') { const q = 1 - (1 - p.t / p.d) ** 3; g.globalAlpha = a * .8; g.lineWidth = p.w * a + .5; g.beginPath(); g.arc(p.x, p.y, p.r * (.25 + q * .85), 0, T); g.stroke(); return; }
  if (p.f === 'rayon') { g.globalAlpha = a; g.lineCap = 'round'; for (const [w, c] of [[p.r * 2.4, p.c], [p.r * .8, '#fff']]) { g.strokeStyle = c; g.globalAlpha = a * (c === '#fff' ? 1 : .4); g.lineWidth = w * a; g.beginPath(); g.moveTo(p.x, p.y); for (let i = 1; i <= 7; i++) { const s = i / 7, o = i === 7 ? 0 : Math.sin(p.k + i * 2.3 + p.t * 30) * 9; g.lineTo(p.x + (p.x2 - p.x) * s + o, p.y + (p.y2 - p.y) * s + o); } g.stroke(); } return; }
  if (p.f === 'braise') { g.beginPath(); g.arc(p.x, p.y, p.r * (.4 + a * .7), 0, T); g.fill(); return; }
  if (p.f === 'fumee') { g.globalAlpha = a * .4; g.beginPath(); g.arc(p.x, p.y, p.r * (1.5 - a * .6), 0, T); g.fill(); return; }
  g.save(); g.translate(p.x, p.y);
  if (p.f === 'goutte') { g.rotate(Math.atan2(p.vy, p.vx)); g.beginPath(); g.ellipse(0, 0, p.r * 1.8, p.r * .8, 0, 0, T); g.fill(); }
  else if (p.f === 'feuille') { g.rotate(p.k); g.scale(1, .35 + .65 * Math.abs(Math.cos(p.k * 1.4))); g.beginPath(); g.moveTo(-p.r, 0); g.quadraticCurveTo(0, -p.r * .8, p.r, 0); g.quadraticCurveTo(0, p.r * .8, -p.r, 0); g.fill(); }
  else if (p.f === 'eclair') { g.rotate(p.k); g.lineWidth = 2.4 * a + .4; g.beginPath(); g.moveTo(-p.r, 0); g.lineTo(-p.r * .3, p.r * .3); g.lineTo(p.r * .1, -p.r * .25); g.lineTo(p.r, p.r * .1); g.stroke(); }
  else if (p.f === 'etoile') { const r = p.r * (.4 + a * .7); g.rotate(p.k * .4); g.beginPath(); for (let i = 0; i < 8; i++) { const q = i % 2 ? r * .3 : r; g.lineTo(Math.cos(i * T / 8) * q, Math.sin(i * T / 8) * q); } g.fill(); }
  else if (p.f === 'eclat') { g.rotate(p.k); g.beginPath(); g.moveTo(-p.r * .5, p.r); g.lineTo(0, -p.r); g.lineTo(p.r * .5, p.r * .6); g.fill(); }
  else if (p.f === 'confetti') { g.rotate(p.k); g.scale(1, Math.cos(p.k * 1.7)); g.fillRect(-p.r * .6, -p.r * .4, p.r * 1.2, p.r * .8); }
  g.restore();
}
return { init, ambiance, eclat, onde, rayon, pluieConfettis, calme, vide: () => { P = []; } };
})();
