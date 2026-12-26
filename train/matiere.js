// La matière : textures dessinées au canvas et leur relief, sculpture des formes, lumière cuite dans les sommets, et le shader commun à tout l'intérieur.
const Matiere = (() => {
  const { W, H } = Monde, rng = Monde.rng;
  const lin = h => { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255].map(x => (x / 255) ** 2.2); };
  const TITRE = '"Bowlby One",Impact,sans-serif', TEXTE = '"Barlow Semi Condensed",Arial,sans-serif';

  /* ---------- Textures : une couche par matière. Les tissus se suivent, le shader leur donne un duvet ---------- */
  const COUCHES = ['blanc', 'bois', 'marqueterie', 'marq2', 'marq3', 'parquet', 'chevrons', 'tole', 'planches', 'laiton', 'damier', 'carreaux', 'mosaique', 'plafond', 'etoiles', 'charbon', 'casier', 'livres', 'chiffres', 'affiches', 'affiches2', 'symboles', 'pancartes', 'pancartes2', 'cadran', 'neige', 'papier', 'papier2', 'papier3', 'papier4', 'valise', 'cuir', 'vitrail', 'tapis', 'tapis2', 'tapis3', 'velours', 'canaux', 'capiton', 'rideau', 'nappe', 'fourrure', 'tricot'];
  const T = Object.fromEntries(COUCHES.map((k, i) => [k, i]));
  const petit = document.createElement('canvas');
  // Bruit lisse et raccordable : nx × ny taches fondues
  function bruit(g, S, r, nx, ny, a, op = 'soft-light') {
    petit.width = nx + 2; petit.height = ny + 2; const p = petit.getContext('2d'), d = p.createImageData(nx + 2, ny + 2), v = new Uint8Array(nx * ny).map(() => r() * 255);
    for (let y = 0; y < ny + 2; y++) for (let x = 0; x < nx + 2; x++) { const i = (y * (nx + 2) + x) * 4; d.data[i] = d.data[i + 1] = d.data[i + 2] = v[(y + ny - 1) % ny * nx + (x + nx - 1) % nx]; d.data[i + 3] = 255; }
    p.putImageData(d, 0, 0); g.save(); g.globalAlpha = a; g.globalCompositeOperation = op; g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'medium'; g.drawImage(petit, -S / nx, -S / ny, S + 2 * S / nx, S + 2 * S / ny); g.restore();
  }
  const patine = (g, S, r, a = 1) => { bruit(g, S, r, 5, 5, .22 * a); bruit(g, S, r, 17, 17, .18 * a); bruit(g, S, r, 96, 96, .10 * a); };
  // Fil du bois : longues nuances fondues, quelques flammes, des pores fins
  function veines(g, S, r, f = 1, fonce = '#2a1408') {
    bruit(g, S, r, 11, 1, .42 * f); bruit(g, S, r, 40, 2, .46 * f); bruit(g, S, r, 130, 4, .34 * f); bruit(g, S, r, 256, 9, .16 * f); g.save(); g.strokeStyle = fonce; const u = S / 512;
    for (let i = 0; i < 4; i++) { const x = r() * S, y = r() * S, w = (7 + r() * 9) * u, h = (60 + r() * 90) * u; for (let k = 1; k < 6; k++) { g.globalAlpha = .055 * f; g.lineWidth = 2.2 * u; for (const dx of [-S, 0, S]) for (const dy of [-S, 0, S]) { g.beginPath(); g.moveTo(x + dx - w * k, y + dy + h * (1 + k * .5)); g.bezierCurveTo(x + dx - w * k, y + dy - h * k * .22, x + dx + w * k, y + dy - h * k * .22, x + dx + w * k, y + dy + h * (1 + k * .5)); g.stroke(); } } }
    for (let i = 0; i < 420; i++) { const x = r() * S, y = r() * S, l = (5 + r() * 22) * u; g.globalAlpha = (.05 + r() * .10) * f; g.lineWidth = (.7 + r() * .7) * u; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - .5) * 1.5 * u, y + l); g.stroke(); } g.restore();
  }
  const pixels = (g, S, f) => { const d = g.createImageData(S, S), D = d.data; for (let y = 0, i = 0; y < S; y++) for (let x = 0; x < S; x++, i += 4) { const v = f((x + .5) / S, (y + .5) / S); if (v.length) { D[i] = v[0]; D[i + 1] = v[1]; D[i + 2] = v[2]; } else D[i] = D[i + 1] = D[i + 2] = v * 255; D[i + 3] = 255; } g.putImageData(d, 0, 0); };
  const cadre = (g, x, y, w, h, c, l) => { g.strokeStyle = c; g.lineWidth = l; g.strokeRect(x, y, w, h); };
  // Moulure creusée : lumière d'un côté, ombre de l'autre
  const moulure = (g, x, y, w, h, l, a = .5) => { for (const [k, c] of [[0, `rgba(0,0,0,${a})`], [1, `rgba(255,235,200,${a * .7})`]]) { g.strokeStyle = c; g.lineWidth = l; g.beginPath(); if (k) { g.moveTo(x + w - l * .5, y + l * .5); g.lineTo(x + w - l * .5, y + h - l * .5); g.lineTo(x + l * .5, y + h - l * .5); } else { g.moveTo(x + l * .5, y + h - l * .5); g.lineTo(x + l * .5, y + l * .5); g.lineTo(x + w - l * .5, y + l * .5); } g.stroke(); } };
  const PANCARTES = { cuisine: ['SONNETTE', 'le Chef accourt'], costumes: ['VESTIAIRE', 'ne les quittez pas des yeux'], glaces: ['LES GLACES', 'fiez-vous au reflet'], horloge: ['L’HEURE', 'une seule vit encore'], aiguillage: ['CINQ FEUX VERTS', 'porte ouverte'], eventree: ['EN TRAVAUX', 'restez sur les planches'] };
  const PANCARTES2 = { cinema: ['SÉANCE UNIQUE', 'ne marchez pas dans l’image'], aquarium: ['AQUARIUM', 'ne plongez pas la main'], bains: ['LES BAINS', 'fermez les robinets'], jouets: ['JOUETS', 'rangez-les, ils se rangeront'], jeux: ['SALLE DE JEUX', 'la maison gagne toujours'], biblio: ['BIBLIOTHÈQUE', 'tirez le bon livre'], gare: ['NULLE-PART', 'arrêt supprimé'], libre: ['', ''] };
  // Case d'une pancarte dans la texture : 2 colonnes, 4 rangées ; la dernière rangée est le plan du réseau
  const casePancarte = k => { if (k === 'plan') return [.004, .004, .996, .246]; const L = Object.keys(k in PANCARTES ? PANCARTES : PANCARTES2), i = L.indexOf(k), u = i % 2 * .5, w = 1 - ((i / 2 | 0) + 1) * .25; return [u + .004, w + .004, u + .496, w + .246]; }, couchePancarte = k => k in PANCARTES2 ? 'pancartes2' : 'pancartes';
  const pancartes = (g, S, L) => { const w = S / 2, h = S / 4, u = S / 512; Object.values(L).forEach(([a, b], i) => { if (!a) return; const x = i % 2 * w, y = (i / 2 | 0) * h; g.fillStyle = i % 3 === 0 ? '#163d33' : i % 3 === 1 ? '#7c2a1e' : '#1f3350'; g.fillRect(x, y, w, h); cadre(g, x + 7 * u, y + 7 * u, w - 14 * u, h - 14 * u, '#e6c472', 3 * u); g.textAlign = 'center'; g.fillStyle = '#ffeec6'; let c = 40; do { g.font = `${--c * u}px ${TITRE}`; } while (g.measureText(a).width > w - 34 * u); g.fillText(a, x + w / 2, y + 60 * u); c = 34; do { g.font = `600 ${--c * u}px ${TEXTE}`; } while (g.measureText(b).width > w - 30 * u); g.fillText(b, x + w / 2, y + 100 * u); }); };
  // Panneau de bois incrusté : cadre mouluré, filet clair, motif au centre
  function panneau(g, S, r, motif) {
    const u = S / 512; g.fillStyle = '#8a4b2e'; g.fillRect(0, 0, S, S); veines(g, S, r, 1); g.fillStyle = '#a9663f'; g.fillRect(44 * u, 38 * u, 424 * u, 436 * u); g.save(); g.beginPath(); g.rect(44 * u, 38 * u, 424 * u, 436 * u); g.clip(); veines(g, S, r, .9); motif(u); g.restore();
    moulure(g, 30 * u, 24 * u, 452 * u, 464 * u, 14 * u, .34); g.fillStyle = 'rgba(30,10,4,.55)'; for (const [x, y, w, h] of [[30, 24, 452, 3], [30, 485, 452, 3], [30, 24, 3, 464], [479, 24, 3, 464]]) g.fillRect(x * u, y * u, w * u, h * u); cadre(g, 60 * u, 54 * u, 392 * u, 404 * u, '#d9ae62', 3.5 * u); cadre(g, 66 * u, 60 * u, 380 * u, 392 * u, 'rgba(50,20,8,.6)', 2 * u);
  }
  const semer = (S, x, y, f) => { for (const dx of [-S, 0, S]) for (const dy of [-S, 0, S]) if (x + dx > -S * .3 && x + dx < S * 1.3 && y + dy > -S * .3 && y + dy < S * 1.3) f(x + dx, y + dy); };
  const feuilleP = (g, x, y, a, l, w) => { g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(l * .5, -w, l, 0); g.quadraticCurveTo(l * .5, w, 0, 0); g.fill(); g.restore(); };
  const PEINDRE = {
    blanc(g, S, r) { g.fillStyle = '#f4f4f4'; g.fillRect(0, 0, S, S); patine(g, S, r, .5); },
    bois(g, S, r) { g.fillStyle = '#d3cac1'; g.fillRect(0, 0, S, S); veines(g, S, r, 1); },
    marqueterie(g, S, r) { // éventail et branches
      panneau(g, S, r, u => { g.save(); g.translate(256 * u, 330 * u); for (let i = -4; i <= 4; i++) { g.save(); g.rotate(i * .27); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(26 * u, -120 * u, 0, -210 * u + Math.abs(i) * 9 * u); g.quadraticCurveTo(-26 * u, -120 * u, 0, 0); g.fillStyle = i % 2 ? '#e6cc96' : '#3f6d52'; g.fill(); g.strokeStyle = '#4a2110'; g.lineWidth = 2 * u; g.stroke(); g.restore(); }
        g.beginPath(); g.arc(0, 0, 30 * u, 0, 7); g.fillStyle = '#dcae5c'; g.fill(); g.stroke(); for (const s of [-1, 1]) for (let k = 0; k < 4; k++) { g.beginPath(); g.ellipse(s * (52 + k * 34) * u, (34 + k * 9) * u, 19 * u, 8 * u, s * .5, 0, 7); g.fillStyle = k % 2 ? '#e6cc96' : '#3f6d52'; g.fill(); g.stroke(); } g.restore(); });
    },
    marq2(g, S, r) { // losange et étoile à huit branches
      panneau(g, S, r, u => { g.save(); g.translate(256 * u, 256 * u); g.strokeStyle = '#4a2110'; g.lineWidth = 2 * u; for (const [k, c] of [[1, '#5b2c18'], [.88, '#c79a5c'], [.8, '#8a4b2e']]) { g.beginPath(); g.moveTo(0, -178 * k * u); g.lineTo(150 * k * u, 0); g.lineTo(0, 178 * k * u); g.lineTo(-150 * k * u, 0); g.closePath(); g.fillStyle = c; g.fill(); g.stroke(); }
        for (let k = 0; k < 8; k++) { g.save(); g.rotate(k * Math.PI / 4); const l = (k % 2 ? 62 : 104) * u, w = (k % 2 ? 13 : 19) * u; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(0, 0); g.lineTo(s * w, -l * .32); g.lineTo(0, -l); g.closePath(); g.fillStyle = s > 0 ? '#ecd6a4' : '#a97b42'; g.fill(); g.stroke(); } g.restore(); }
        for (const [x, y] of [[-150, -160], [150, -160], [-150, 160], [150, 160]]) { g.fillStyle = '#d9ae62'; g.beginPath(); g.moveTo(x * u, (y - 22) * u); g.lineTo((x + 18) * u, y * u); g.lineTo(x * u, (y + 22) * u); g.lineTo((x - 18) * u, y * u); g.closePath(); g.fill(); g.stroke(); } g.restore(); });
    },
    marq3(g, S, r) { // paysage incrusté : lune, crête, sapins
      panneau(g, S, r, u => { g.fillStyle = '#6e4a34'; g.fillRect(66 * u, 60 * u, 380 * u, 392 * u); veines(g, S, r, .6); g.fillStyle = '#ecdcae'; g.beginPath(); g.arc(338 * u, 150 * u, 38 * u, 0, 7); g.fill(); for (const [c, y, a, f, p] of [['#b08a5e', 250, 62, .017, 1], ['#8c5f3c', 306, 40, .026, 3], ['#e4cf9e', 372, 20, .02, 5]]) { g.fillStyle = c; g.beginPath(); g.moveTo(66 * u, 452 * u); for (let x = 66; x <= 446; x += 10) g.lineTo(x * u, (y - Math.abs(Math.sin(x * f + p)) * a - Math.sin(x * f * 3.1 + p) * a * .22) * u); g.lineTo(446 * u, 452 * u); g.fill(); }
        for (const [x, y, k] of [[126, 420, 1.25], [186, 432, .85], [392, 424, 1.1], [330, 440, .7]]) for (let i = 0; i < 4; i++) { const w = (46 - i * 9) * k, Y = y - i * 30 * k; g.fillStyle = i % 2 ? '#35604a' : '#274a3a'; g.beginPath(); g.moveTo(x * u, (Y - 52 * k) * u); g.lineTo((x + w) * u, Y * u); g.lineTo((x - w) * u, Y * u); g.fill(); } });
    },
    parquet(g, S, r) { const n = 6, w = S / n; for (let i = 0; i < n; i++) { g.fillStyle = ['#c9beb2', '#bcb0a2', '#d2c7ba', '#c2b6a8', '#cec3b6', '#b8ab9d'][i]; g.fillRect(i * w, 0, w, S); } veines(g, S, r, 1.1); for (let i = 0; i < n; i++) { const x = i * w, y = (i * .37 % 1) * S; g.fillStyle = 'rgba(20,10,5,.62)'; g.fillRect(x, 0, S * .005, S); g.fillRect(x, y, w, S * .005); g.fillStyle = 'rgba(255,245,230,.22)'; g.fillRect(x + S * .005, 0, S * .004, S); } },
    chevrons(g, S, r) { // parquet en point de Hongrie : quatre bandes en épi
      const n = 4, w = S / n, p = S / 8; for (let c = 0; c < n; c++) { g.save(); g.beginPath(); g.rect(c * w, 0, w, S); g.clip(); const d = c % 2 ? 1 : -1; for (let k = -2; k < 11; k++) { g.save(); g.transform(1, d * .62, 0, 1, c * w, k * p + (d < 0 ? w * .62 : 0)); const q = ['#cabfb3', '#b6a99b', '#d6cbbe', '#c0b4a6'][(k + 8) * (c + 3) % 4]; g.fillStyle = q; g.fillRect(0, 0, w, p); g.fillStyle = 'rgba(20,10,5,.55)'; g.fillRect(0, 0, w, S * .005); g.fillStyle = 'rgba(255,245,230,.2)'; g.fillRect(0, S * .005, w, S * .004); g.restore(); } g.restore(); g.fillStyle = 'rgba(20,10,5,.55)'; g.fillRect(c * w, 0, S * .005, S); } bruit(g, S, r, 60, 60, .2); bruit(g, S, r, 200, 50, .18); bruit(g, S, r, 5, 5, .2);
    },
    tole(g, S, r) {
      const u = S / 512; g.fillStyle = '#bfc4c1'; g.fillRect(0, 0, S, S); bruit(g, S, r, 4, 5, .5); bruit(g, S, r, 14, 18, .4); bruit(g, S, r, 60, 60, .16);
      for (let i = 0; i < 17; i++) { const x = r() * S, y = (20 + r() * 250) * u, l = (70 + r() * 150) * u, w = (3 + r() * 8) * u, G = g.createRadialGradient(0, 0, 0, 0, 0, 1); G.addColorStop(0, `rgba(122,66,34,${.16 + r() * .22})`); G.addColorStop(.5, 'rgba(122,66,34,.10)'); G.addColorStop(1, 'rgba(122,66,34,0)'); for (const dx of [-S, 0, S]) { g.save(); g.translate(x + dx, y + l / 2); g.scale(w, l / 2); g.fillStyle = G; g.fillRect(-1, -1, 2, 2); g.restore(); } }
      for (const x of [0, 256]) { g.fillStyle = 'rgba(12,14,14,.55)'; g.fillRect(x * u, 0, 4 * u, S); g.fillStyle = 'rgba(255,255,255,.22)'; g.fillRect((x + 4) * u, 0, 3 * u, S); for (let y = 32; y < 512; y += 64) for (const d of [-16, 22]) { const X = (x + d + 512) % 512, G = g.createRadialGradient((X - 2) * u, (y - 2) * u, 0, X * u, y * u, 8 * u); G.addColorStop(0, '#eceeec'); G.addColorStop(.62, '#aab0ad'); G.addColorStop(.8, 'rgba(20,24,24,.5)'); G.addColorStop(1, 'rgba(20,24,24,0)'); g.fillStyle = G; g.fillRect((X - 9) * u, (y - 9) * u, 18 * u, 18 * u); } }
    },
    planches(g, S, r) { const n = 4, w = S / n; for (let i = 0; i < n; i++) { g.save(); g.beginPath(); g.rect(0, i * w, S, w); g.clip(); g.fillStyle = ['#cdbfa9', '#bfb19b', '#d5c7b1', '#c5b69f'][i]; g.fillRect(0, i * w, S, w); g.translate(S / 2, S / 2); g.rotate(Math.PI / 2); g.translate(-S / 2, -S / 2); veines(g, S, r, 1.15, '#2c1c10'); g.restore(); g.fillStyle = 'rgba(15,8,3,.78)'; g.fillRect(0, i * w, S, S * .010); g.fillStyle = 'rgba(255,240,215,.2)'; g.fillRect(0, i * w + S * .010, S, S * .006); for (const x of [.05, .93]) { const G = g.createRadialGradient(x * S, (i + .5) * w, 0, x * S, (i + .5) * w, S * .014); G.addColorStop(0, '#6a5e52'); G.addColorStop(.6, '#2e2620'); G.addColorStop(1, 'rgba(30,20,12,0)'); g.fillStyle = G; g.fillRect(x * S - S * .02, (i + .5) * w - S * .02, S * .04, S * .04); } } },
    laiton(g, S, r) { g.fillStyle = '#dedede'; g.fillRect(0, 0, S, S); bruit(g, S, r, 6, 6, .26); bruit(g, S, r, 30, 30, .12); },
    damier(g, S, r) { // marbre poli
      const q = S / 4; for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { const n = (x + y) % 2; g.save(); g.beginPath(); g.rect(x * q, y * q, q, q); g.clip(); g.fillStyle = n ? '#efe9dc' : '#505854'; g.fillRect(x * q, y * q, q, q); g.strokeStyle = n ? '#8d8878' : '#c9d0c8'; for (let k = 0; k < 5; k++) { g.globalAlpha = .10 + r() * .16; g.lineWidth = (.6 + r() * 1.8) * S / 512; g.beginPath(); let a = (x + r()) * q, b = (y + r()) * q, t = r() * 6.28; g.moveTo(a, b); for (let j = 0; j < 7; j++) { t += (r() - .5) * 1.1; g.lineTo(a += Math.cos(t) * q * .22, b += Math.sin(t) * q * .22); } g.stroke(); } g.globalAlpha = 1; g.restore(); cadre(g, x * q, y * q, q, q, 'rgba(20,18,14,.55)', S / 190); } bruit(g, S, r, 9, 9, .26); bruit(g, S, r, 40, 40, .12);
    },
    carreaux(g, S, r) { // carreaux de métro biseautés, posés en quinconce
      const nx = 6, ny = 12, L = S / nx, H = S / ny, e = S * .0042; g.fillStyle = '#a7a59a'; g.fillRect(0, 0, S, S);
      for (let j = 0; j < ny; j++) for (let i = -1; i < nx; i++) { const x0 = (i + (j % 2 ? .5 : 0)) * L, v = 226 + (rng(j * 31 + ((i + nx) % nx) * 7 + 3)() * 22 | 0); for (let k = 0; k < 7; k++) { const t = k / 6, d = e + t * S * .0075, w = v - 34 * (1 - t) ** 1.6 | 0; g.fillStyle = `rgb(${w + 5},${w + 5},${w})`; g.beginPath(); g.rect(x0 + d, j * H + d, L - 2 * d, H - 2 * d); g.fill(); } }
      bruit(g, S, r, 6, 6, .10);
    },
    mosaique(g, S, r) { const n = 16, q = S / n; g.fillStyle = '#d8d8cc'; g.fillRect(0, 0, S, S); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const b = j % 8 === 0 || j % 8 === 1 && i % 4 < 2, k = r(); g.fillStyle = b ? ['#e2b95e', '#d3a648', '#ecca7c'][k * 3 | 0] : `hsl(${168 + k * 34},${34 + k * 18}%,${44 + r() * 22}%)`; g.beginPath(); const x = i * q + q * .07, y = j * q + q * .07; g.roundRect ? g.roundRect(x, y, q * .86, q * .86, q * .12) : g.rect(x, y, q * .86, q * .86); g.fill(); } bruit(g, S, r, 12, 12, .2); },
    plafond(g, S, r) { const u = S / 512; g.fillStyle = '#ebe3d2'; g.fillRect(0, 0, S, S); patine(g, S, r, .7); for (const [x, y, w, a] of [[20, 20, 472, .20], [34, 34, 444, .14]]) { cadre(g, x * u, y * u, w * u, w * u, `rgba(120,98,62,${a})`, 5 * u); cadre(g, (x + 5) * u, (y + 5) * u, (w - 10) * u, (w - 10) * u, 'rgba(255,252,240,.6)', 3 * u); } for (const [x, y] of [[42, 42], [470, 42], [42, 470], [470, 470]]) { g.strokeStyle = 'rgba(120,98,62,.24)'; g.lineWidth = 5 * u; g.beginPath(); g.arc(x * u, y * u, 44 * u, 0, 7); g.stroke(); g.fillStyle = 'rgba(214,180,108,.35)'; g.beginPath(); g.arc(x * u, y * u, 12 * u, 0, 7); g.fill(); } },
    etoiles(g, S, r) { // plafond peint : la nuit, en or
      const u = S / 512; g.fillStyle = '#33507e'; g.fillRect(0, 0, S, S); bruit(g, S, r, 4, 4, .6); bruit(g, S, r, 13, 13, .35); cadre(g, 12 * u, 12 * u, 488 * u, 488 * u, '#e0b65e', 5 * u); const P = []; for (let i = 0; i < 22; i++) P.push([(50 + r() * 412) * u, (50 + r() * 412) * u, r()]); g.strokeStyle = 'rgba(236,206,130,.45)'; g.lineWidth = 1.6 * u; for (let i = 0; i < P.length; i++) { const q = P.filter(p => p !== P[i]).sort((a, b) => Math.hypot(a[0] - P[i][0], a[1] - P[i][1]) - Math.hypot(b[0] - P[i][0], b[1] - P[i][1]))[0]; if (i % 3) { g.beginPath(); g.moveTo(P[i][0], P[i][1]); g.lineTo(q[0], q[1]); g.stroke(); } }
      g.fillStyle = '#f4d98c'; for (const [x, y, k] of P) { const R = (4 + k * 9) * u; g.beginPath(); for (let j = 0; j < 8; j++) { const a = j * Math.PI / 4, q = j % 2 ? R * .32 : R; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.fill(); } for (let i = 0; i < 90; i++) { g.globalAlpha = .3 + r() * .5; g.beginPath(); g.arc(r() * S, r() * S, (.6 + r()) * u, 0, 7); g.fill(); } g.globalAlpha = 1;
    },
    charbon(g, S, r) { g.fillStyle = '#3a3a40'; g.fillRect(0, 0, S, S); for (let i = 0; i < 420; i++) { const x = r() * S, y = r() * S, k = (8 + r() * 26) * S / 512, c = 24 + r() * 90 | 0; for (const dx of [-S, 0, S]) for (const dy of [-S, 0, S]) { g.fillStyle = `rgb(${c},${c},${c + 6})`; g.beginPath(); for (let a = 0; a < 5; a++) g.lineTo(x + dx + Math.cos(a * 1.257 + i) * k, y + dy + Math.sin(a * 1.257 + i) * k * .8); g.fill(); } } },
    casier(g, S, r) { // casiers à courrier, en creux
      const q = S / 4, u = S / 512; g.fillStyle = '#c9a679'; g.fillRect(0, 0, S, S); veines(g, S, r, 1); for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { const X = (x + .07) * q, Y = (y + .07) * q, w = q * .86; g.save(); g.beginPath(); g.rect(X, Y, w, w); g.clip(); let G = g.createLinearGradient(0, Y, 0, Y + w); G.addColorStop(0, '#0c0603'); G.addColorStop(.55, '#22130a'); G.addColorStop(.86, '#4a2f1a'); G.addColorStop(1, '#6a4628'); g.fillStyle = G; g.fillRect(X, Y, w, w); G = g.createLinearGradient(X, 0, X + w, 0); G.addColorStop(0, 'rgba(120,80,46,.55)'); G.addColorStop(.12, 'rgba(0,0,0,0)'); G.addColorStop(.88, 'rgba(0,0,0,0)'); G.addColorStop(1, 'rgba(0,0,0,.5)'); g.fillStyle = G; g.fillRect(X, Y, w, w);
        if (r() < .78) { let X2 = X + (6 + r() * 12) * u; const n = 2 + r() * 5 | 0; for (let k = 0; k < n; k++) { const h = w * (.38 + r() * .36), l = (7 + r() * 12) * u, t = (r() - .5) * .22; g.save(); g.translate(X2, Y + w * .97); g.rotate(t); const F = g.createLinearGradient(0, -h, 0, 0); const c = [['#f1e6c8', '#a8987a'], ['#dccaa0', '#94845e'], ['#ead6b4', '#a08c6c'], ['#bccbc7', '#7e8c88'], ['#dba890', '#96705c']][r() * 5 | 0]; F.addColorStop(0, c[0]); F.addColorStop(1, c[1]); g.fillStyle = F; g.fillRect(0, -h, l, h); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(l, -h, 3 * u, h); g.restore(); X2 += l + (3 + r() * 5) * u; if (X2 > X + w - 16 * u) break; } } g.restore(); cadre(g, X - 1.5 * u, Y - 1.5 * u, w + 3 * u, w + 3 * u, 'rgba(255,226,180,.30)', 2.4 * u); }
    },
    livres(g, S, r) { // quatre rayons de reliures
      const h = S / 4, u = S / 512; for (let k = 0; k < 4; k++) { const y0 = k * h, G = g.createLinearGradient(0, y0, 0, y0 + h); G.addColorStop(0, '#0d0704'); G.addColorStop(.3, '#1c0f08'); G.addColorStop(1, '#2a180d'); g.fillStyle = G; g.fillRect(0, y0, S, h); const bas = y0 + h - 15 * u; let x = 0, penche = 0;
        while (x < S - 8 * u) { const w = Math.min(S - x, (11 + r() * 21) * u), H2 = h * (.60 + r() * .24), c = ['#7c2a24', '#2f5a48', '#26405f', '#a8752e', '#5a3a26', '#7a6a48', '#6a2f4c', '#c9b48a', '#3a4a30', '#8c4a28'][r() * 10 | 0]; if (r() < .07) { x += (10 + r() * 24) * u; continue; } g.save(); g.translate(x, bas); if (r() < .05 && !penche) { g.rotate(-.13); penche = 1; } else penche = 0; g.fillStyle = c; g.fillRect(0, -H2, w, H2); const F = g.createLinearGradient(0, 0, w, 0); F.addColorStop(0, 'rgba(0,0,0,.55)'); F.addColorStop(.28, 'rgba(255,255,255,.20)'); F.addColorStop(.6, 'rgba(0,0,0,0)'); F.addColorStop(1, 'rgba(0,0,0,.62)'); g.fillStyle = F; g.fillRect(0, -H2, w, H2); g.fillStyle = 'rgba(232,196,110,.85)'; if (w > 14 * u) { for (const t of [.12, .17, .78, .84]) g.fillRect(1.5 * u, -H2 * (1 - t), w - 3 * u, 1.8 * u); if (r() < .6) for (let j = 0; j < 3; j++) g.fillRect(w * .3, -H2 * (.62 - j * .07), w * .4, 2 * u); } else g.fillRect(1.5 * u, -H2 * .8, w - 3 * u, 1.6 * u); g.restore(); x += w + .6 * u; }
        const B = g.createLinearGradient(0, bas, 0, bas + 15 * u); B.addColorStop(0, '#c08a58'); B.addColorStop(.25, '#8a5a34'); B.addColorStop(1, '#4a2c18'); g.fillStyle = B; g.fillRect(0, bas, S, 15 * u); } bruit(g, S, r, 30, 30, .14);
    },
    chiffres(g, S) { const q = S / 4; g.fillStyle = '#163d33'; g.fillRect(0, 0, S, S); g.fillStyle = '#f3e8cd'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `${q * .82}px ${TITRE}`; for (let i = 0; i < 10; i++) g.fillText(i, (i % 4 + .5) * q, ((i / 4 | 0) + .54) * q); g.textBaseline = 'alphabetic'; },
    affiches(g, S) {
      const { d, t } = quatre(g, S);
      d(0, 0, () => { g.fillStyle = '#e9b44c'; g.fillRect(0, 0, 200, 200); g.fillStyle = '#f7ead0'; g.beginPath(); g.arc(142, 58, 28, 0, 7); g.fill(); for (const [x, y, w, c] of [[20, 60, 110, '#3b6a86'], [80, 40, 130, '#27506b']]) { g.fillStyle = c; g.beginPath(); g.moveTo(x - 60, 170); g.lineTo(x + w / 3, y); g.lineTo(x + w, 170); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(x + w / 3, y); g.lineTo(x + w / 3 - 22, y + 36); g.lineTo(x + w / 3 + 4, y + 28); g.lineTo(x + w / 3 + 20, y + 42); g.fill(); } g.fillStyle = '#7d2f22'; g.fillRect(0, 158, 200, 42); t('Col d’Argent', 188, '#f7ead0'); });
      d(1, 0, () => { g.fillStyle = '#1d5b63'; g.fillRect(0, 0, 200, 200); g.fillStyle = '#f7ead0'; g.beginPath(); g.moveTo(62, 80); g.lineTo(138, 80); g.quadraticCurveTo(134, 132, 100, 132); g.quadraticCurveTo(66, 132, 62, 80); g.fill(); g.strokeStyle = '#f7ead0'; g.lineWidth = 9; g.beginPath(); g.arc(143, 98, 14, -1.4, 1.6); g.stroke(); g.fillStyle = '#6b3119'; g.beginPath(); g.ellipse(100, 81, 35, 8, 0, 0, 7); g.fill(); g.strokeStyle = '#e9b44c'; g.lineWidth = 5; for (const x of [84, 100, 116]) { g.beginPath(); g.moveTo(x, 66); g.quadraticCurveTo(x - 12, 50, x, 38); g.quadraticCurveTo(x + 10, 26, x, 14); g.stroke(); } t('Chocolat', 164, '#e9b44c', 28); t('Morvane', 190, '#f7ead0', 24); });
      d(0, 1, () => { g.fillStyle = '#f1e6cc'; g.fillRect(0, 0, 200, 200); g.fillStyle = '#c9412c'; g.fillRect(0, 0, 200, 40); t('Baissez', 90, '#1d2f33', 34); t('les stores', 126, '#1d2f33', 34); t('à la nuit', 162, '#c9412c', 28); });
      d(1, 1, () => { g.fillStyle = '#c9412c'; g.fillRect(0, 0, 200, 200); g.fillStyle = '#f1e6cc'; g.fillRect(12, 12, 176, 176); t('Gardez', 64, '#1d2f33', 32); t('votre billet', 100, '#c9412c', 28); g.fillStyle = '#1d2f33'; g.fillRect(48, 122, 104, 44); g.fillStyle = '#f1e6cc'; g.fillRect(54, 128, 92, 32); g.fillStyle = '#1d2f33'; g.beginPath(); g.arc(130, 144, 7, 0, 7); g.fill(); });
    },
    affiches2(g, S) {
      const { d, t } = quatre(g, S);
      d(0, 0, () => { g.fillStyle = '#1c2447'; g.fillRect(0, 0, 200, 200); g.fillStyle = '#f2dfae'; g.beginPath(); g.arc(100, 74, 46, 0, 7); g.fill(); g.fillStyle = '#1c2447'; for (const [x, k] of [[82, 1], [116, -1]]) { g.beginPath(); g.arc(x, 56, 9, 0, 7); g.fill(); g.beginPath(); g.moveTo(x - 7, 64); g.lineTo(x + 7, 64); g.lineTo(x + (k > 0 ? 9 : 24), 116); g.lineTo(x - (k > 0 ? 9 : 24), 116); g.fill(); } g.lineWidth = 5; g.strokeStyle = '#1c2447'; g.beginPath(); g.moveTo(86, 74); g.lineTo(114, 72); g.stroke(); t('Bal de minuit', 152, '#f2dfae', 25); t('voiture douze', 180, '#d9746a', 20); });
      d(1, 0, () => { g.fillStyle = '#e8dcc0'; g.fillRect(0, 0, 200, 200); g.fillStyle = '#2f6b5a'; g.fillRect(20, 18, 160, 96); g.fillStyle = '#e8dcc0'; g.fillRect(30, 28, 66, 76); g.fillRect(104, 28, 66, 76); g.fillStyle = '#22303a'; g.beginPath(); g.arc(138, 62, 17, 0, 7); g.fill(); g.fillRect(120, 78, 38, 26); g.fillStyle = '#c9412c'; g.save(); g.translate(100, 66); g.rotate(-.5); g.fillRect(-96, -5, 192, 10); g.restore(); t('Ne vous penchez', 146, '#22303a', 22); t('pas : elle voit', 176, '#c9412c', 22); });
      d(0, 1, () => { g.fillStyle = '#d96f3f'; g.fillRect(0, 0, 200, 200); g.fillStyle = '#f6e7c6'; for (let k = 0; k < 9; k++) { g.beginPath(); g.moveTo(100, 104); g.arc(100, 104, 150, k * .698, k * .698 + .349); g.fill(); } g.fillStyle = '#5a2a1c'; g.beginPath(); g.ellipse(100, 100, 54, 30, 0, 0, 3.1416); g.fill(); g.fillRect(46, 94, 108, 8); g.strokeStyle = '#5a2a1c'; g.lineWidth = 5; for (const x of [80, 100, 120]) { g.beginPath(); g.moveTo(x, 84); g.quadraticCurveTo(x - 9, 72, x, 62); g.quadraticCurveTo(x + 8, 52, x, 42); g.stroke(); } g.fillStyle = '#5a2a1c'; g.fillRect(0, 146, 200, 54); t('Soupe du jour', 170, '#f6e7c6', 23); t('devinez laquelle', 192, '#f0b25a', 17); });
      d(1, 1, () => { g.fillStyle = '#f0e8d6'; g.fillRect(0, 0, 200, 200); cadre(g, 9, 9, 182, 182, '#22303a', 4); t('Perdu', 48, '#22303a', 34); g.fillStyle = '#b9a988'; g.fillRect(62, 60, 76, 74); g.fillStyle = '#22303a'; g.beginPath(); g.arc(100, 88, 15, 0, 7); g.fill(); g.beginPath(); g.ellipse(100, 130, 27, 24, 0, Math.PI, 0); g.fill(); g.fillStyle = '#b9a988'; g.beginPath(); g.arc(94, 86, 3, 0, 7); g.arc(106, 86, 3, 0, 7); g.fill(); t('un passager', 158, '#22303a', 22); t('ou deux', 180, '#c9412c', 18); });
    },
    symboles(g, S) { // six signes d'émail
      const q = S / 3; [0, 1, 2, 3, 4, 5].forEach(i => { g.save(); g.translate((i % 3 + .5) * q, ((i / 3 | 0) + .5) * q); g.scale(q / 120, q / 120); g.fillStyle = ['#23577a', '#c9412c', '#2f6b4a', '#a8761d', '#5d4b8c', '#1d3f4a'][i]; g.fillRect(-60, -60, 120, 120); g.fillStyle = '#f7edd4'; g.strokeStyle = '#f7edd4'; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath();
        if (i === 0) { g.arc(0, 0, 38, .7, 5.6); g.arc(17, 0, 30, 5.1, 1.2, true); g.fill(); } if (i === 1) { for (let k = 0; k < 10; k++) { const a = k * .6283 - 1.571, R = k % 2 ? 17 : 42; g.lineTo(Math.cos(a) * R, Math.sin(a) * R); } g.fill(); }
        if (i === 2) { for (const [y, w] of [[-42, 22], [-20, 32], [4, 40]]) { g.moveTo(0, y); g.lineTo(w, y + 32); g.lineTo(-w, y + 32); } g.fill(); g.fillRect(-6, 34, 12, 14); } if (i === 3) { g.arc(-22, 0, 15, 0, 7); g.moveTo(-7, 0); g.lineTo(40, 0); g.moveTo(24, 0); g.lineTo(24, 18); g.moveTo(38, 0); g.lineTo(38, 14); g.stroke(); }
        if (i === 4) { g.moveTo(-44, -12); g.quadraticCurveTo(-18, -34, 0, 6); g.quadraticCurveTo(18, -34, 44, -12); g.quadraticCurveTo(20, -8, 0, 32); g.quadraticCurveTo(-20, -8, -44, -12); g.fill(); } if (i === 5) { g.arc(0, -32, 9, 0, 7); g.moveTo(0, -22); g.lineTo(0, 38); g.moveTo(-18, -8); g.lineTo(18, -8); g.moveTo(-34, 14); g.quadraticCurveTo(-28, 38, 0, 38); g.quadraticCurveTo(28, 38, 34, 14); g.stroke(); } g.restore(); });
      g.fillStyle = '#f3e6c6'; g.fillRect(0, S * 2 / 3, S, S / 3); g.fillStyle = '#c3b28a'; for (let i = 0; i < 9; i++) g.fillRect(S * .06, S * (.7 + i * .031), S * .5 * (.6 + (i * .37 % .4)), S * .008); g.fillStyle = '#b3402e'; g.fillRect(S * .72, S * .7, S * .2, S * .22);
    },
    pancartes(g, S, r) {
      const h = S / 4; g.fillStyle = '#f3e6c4'; g.fillRect(0, 0, S, S); pancartes(g, S, PANCARTES);
      const y = 3 * h; g.fillStyle = '#efe0ba'; g.fillRect(0, y, S, h); cadre(g, 5, y + 5, S - 10, h - 10, '#7c5a2c', 3); g.strokeStyle = '#a8321f'; g.lineWidth = 7; g.beginPath(); g.ellipse(S / 2, y + h / 2, S * .40, h * .30, 0, 0, 7); g.stroke(); for (let i = 0; i < 30; i++) { const a = i / 30 * 6.2832; g.beginPath(); g.arc(S / 2 + Math.cos(a) * S * .40, y + h / 2 + Math.sin(a) * h * .30, i % 10 ? 4 : 7, 0, 7); g.fillStyle = '#fff6dc'; g.fill(); g.lineWidth = 2; g.strokeStyle = '#3a2412'; g.stroke(); }
      g.textAlign = 'center'; g.fillStyle = '#3a2412'; g.font = `30px ${TITRE}`; g.fillText('LIGNE CIRCULAIRE', S / 2, y + h / 2 + 4); g.font = `600 20px ${TEXTE}`; g.fillText('départ et terminus : la même gare', S / 2, y + h / 2 + 26); bruit(g, S, r, 10, 10, .14);
    },
    pancartes2(g, S, r) { g.fillStyle = '#163d33'; g.fillRect(0, 0, S, S); pancartes(g, S, PANCARTES2); bruit(g, S, r, 10, 10, .14); },
    cadran(g, S, r) { const c = S / 2; g.fillStyle = '#efe5cb'; g.fillRect(0, 0, S, S); const q = g.createRadialGradient(c, c, S * .1, c, c, S * .5); q.addColorStop(0, 'rgba(255,255,255,.5)'); q.addColorStop(1, 'rgba(120,80,30,.35)'); g.fillStyle = q; g.fillRect(0, 0, S, S); g.strokeStyle = '#2a1a10'; for (const [k, l] of [[.475, 7], [.445, 2], [.30, 2]]) { g.lineWidth = l; g.beginPath(); g.arc(c, c, S * k, 0, 7); g.stroke(); } g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#22140c'; g.font = `700 ${S * .13}px ${TEXTE}`; for (let i = 1; i <= 12; i++) { const a = i / 12 * 6.2832; g.fillText(i, c + Math.sin(a) * S * .372, c - Math.cos(a) * S * .372); } for (let i = 0; i < 60; i++) { const a = i / 60 * 6.2832; g.lineWidth = i % 5 ? 2 : 6; g.beginPath(); g.moveTo(c + Math.sin(a) * S * .45, c - Math.cos(a) * S * .45); g.lineTo(c + Math.sin(a) * S * .47, c - Math.cos(a) * S * .47); g.stroke(); } g.textBaseline = 'alphabetic'; bruit(g, S, r, 8, 8, .18); },
    neige(g, S, r) { g.fillStyle = '#eef2fb'; g.fillRect(0, 0, S, S); bruit(g, S, r, 5, 5, .35); bruit(g, S, r, 22, 22, .22); bruit(g, S, r, 130, 130, .12); },
    // Papiers peints : un fond, un motif ton sur ton, un filet clair. La couleur vient de la livrée.
    papier(g, S, r) { g.fillStyle = '#c4c4c4'; g.fillRect(0, 0, S, S); const u = S / 512, q = 64; for (let y = 8; y >= -1; y--) for (let x = -1; x < 9; x++) { const cx = (x * q + (y % 2 ? q / 2 : 0)) * u, cy = (y * q + q) * u; for (const [k, c] of [[33, '#a2a2a2'], [31, '#d6d6d6'], [25, '#b4b4b4'], [23.5, '#cbcbcb'], [15, '#aeaeae'], [13.5, '#dadada'], [6, '#f2f2f2']]) { g.beginPath(); g.arc(cx, cy, k * u, Math.PI, 0); g.fillStyle = c; g.fill(); } } patine(g, S, r, .8); },
    papier2(g, S, r) { // damas
      const u = S / 512; g.fillStyle = '#b9b9b9'; g.fillRect(0, 0, S, S); const F = (x, y, k) => { g.save(); g.translate(x, y); g.scale(k * u, k * u); g.fillStyle = '#dcdcdc'; for (const s of [-1, 1]) { g.save(); g.scale(s, 1); feuilleP(g, 0, 44, -1.2, 78, 15); feuilleP(g, 0, 30, -.62, 74, 14); feuilleP(g, 0, 4, -.05, 62, 13); feuilleP(g, 0, -18, -.75, 56, 12); feuilleP(g, 6, 60, .55, 46, 10); g.lineWidth = 5; g.strokeStyle = '#dcdcdc'; g.beginPath(); g.moveTo(0, 74); g.bezierCurveTo(58, 66, 78, 22, 52, 6); g.stroke(); g.restore(); } g.beginPath(); g.ellipse(0, -52, 13, 30, 0, 0, 7); g.fill(); g.fillStyle = '#a4a4a4'; g.beginPath(); g.ellipse(0, -48, 5, 18, 0, 0, 7); g.fill(); g.fillStyle = '#f0f0f0'; g.beginPath(); g.arc(0, 16, 8, 0, 7); g.fill(); g.restore(); };
      for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) for (const [a, b] of [[0, 0], [128, 128]]) semer(S, (i * 256 + a + 64) * u, (j * 256 + b + 64) * u, (x, y) => F(x, y, .92)); patine(g, S, r, .8);
    },
    papier3(g, S, r) { // rayures et bouquets
      const u = S / 512; for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#d8d8d8' : '#b2b2b2'; g.fillRect(i * 64 * u, 0, 64 * u, S); g.fillStyle = '#efefef'; g.fillRect((i * 64 + (i % 2 ? 4 : 57)) * u, 0, 2.4 * u, S); } for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) semer(S, (i * 128 + 96) * u, (j * 128 + (i % 2 ? 96 : 32)) * u, (x, y) => { g.fillStyle = '#969696'; for (const a of [-2.3, -1.57, -.84, .6, 2.5]) feuilleP(g, x, y, a, 24 * u, 5 * u); g.fillStyle = '#f4f4f4'; for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(x + Math.cos(k * 1.257) * 6 * u, y + Math.sin(k * 1.257) * 6 * u, 5 * u, 0, 7); g.fill(); } g.fillStyle = '#8a8a8a'; g.beginPath(); g.arc(x, y, 3.4 * u, 0, 7); g.fill(); }); patine(g, S, r, .8);
    },
    papier4(g, S, r) { // branches et baies
      const u = S / 512; g.fillStyle = '#ababab'; g.fillRect(0, 0, S, S); for (let k = 0; k < 4; k++) { const x0 = (k * 128 + 64) * u, y0 = k * 149 * u; g.lineWidth = 3.4 * u; g.strokeStyle = '#d2d2d2'; for (const dx of [-S, 0, S]) { g.beginPath(); for (let t = 0; t <= 40; t++) g.lineTo(x0 + dx + Math.sin(t / 40 * 6.2832 * 2 + k * 1.7) * 26 * u, t / 40 * S); g.stroke(); }
        for (let t = 0; t < 14; t++) { const y = (t / 14 * S + y0) % S, a = y / S * 6.2832 * 2 + k * 1.7, x = x0 + Math.sin(a) * 26 * u, s = t % 2 ? 1 : -1; semer(S, x, y, (X, Y) => { g.fillStyle = t % 3 ? '#dadada' : '#c4c4c4'; feuilleP(g, X, Y, s > 0 ? -.5 : Math.PI + .5, 48 * u, 13 * u); g.strokeStyle = '#9c9c9c'; g.lineWidth = 1.4 * u; g.beginPath(); g.moveTo(X, Y); g.lineTo(X + s * 38 * u, Y - 21 * u); g.stroke(); if (t % 3 === 0) { g.fillStyle = '#f6f6f6'; for (const [p, q] of [[0, 0], [9, 5], [2, 11]]) { g.beginPath(); g.arc(X - s * (16 + p) * u, Y + (q + 4) * u, 5.4 * u, 0, 7); g.fill(); } } }); } } patine(g, S, r, .8);
    },
    valise(g, S, r) { // cuir sanglé, surpiqûres, bords patinés
      const u = S / 512; g.fillStyle = '#cbc4bc'; g.fillRect(0, 0, S, S); bruit(g, S, r, 6, 6, .42); bruit(g, S, r, 26, 26, .28); bruit(g, S, r, 110, 110, .26); bruit(g, S, r, 220, 220, .16); const G = g.createRadialGradient(S / 2, S / 2, S * .26, S / 2, S / 2, S * .74); G.addColorStop(0, 'rgba(0,0,0,0)'); G.addColorStop(1, 'rgba(20,8,2,.42)'); g.fillStyle = G; g.fillRect(0, 0, S, S); cadre(g, 6 * u, 6 * u, 500 * u, 500 * u, 'rgba(48,30,20,.75)', 13 * u); cadre(g, 14 * u, 14 * u, 484 * u, 484 * u, 'rgba(255,236,206,.24)', 2 * u); g.setLineDash([9 * u, 7 * u]); cadre(g, 28 * u, 28 * u, 456 * u, 456 * u, '#efe2c8', 2.8 * u); g.setLineDash([]);
      for (const x of [116, 352]) { const L = g.createLinearGradient(x * u, 0, (x + 44) * u, 0); L.addColorStop(0, '#2e2119'); L.addColorStop(.14, '#76604f'); L.addColorStop(.5, '#6a5545'); L.addColorStop(.86, '#5b4839'); L.addColorStop(1, '#251a13'); g.fillStyle = L; g.fillRect(x * u, 0, 44 * u, S); g.setLineDash([8 * u, 7 * u]); g.strokeStyle = 'rgba(240,222,186,.65)'; g.lineWidth = 1.8 * u; for (const d of [6, 38]) { g.beginPath(); g.moveTo((x + d) * u, 0); g.lineTo((x + d) * u, S); g.stroke(); } g.setLineDash([]); g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect((x - 5) * u, 236 * u, 56 * u, 50 * u); g.fillStyle = '#e9cd86'; g.fillRect((x - 6) * u, 232 * u, 56 * u, 48 * u); g.fillStyle = '#fff2c6'; g.fillRect((x - 6) * u, 232 * u, 56 * u, 4 * u); g.fillStyle = '#5d4a3b'; g.fillRect((x + 6) * u, 244 * u, 32 * u, 24 * u); g.fillStyle = '#e9cd86'; g.fillRect((x + 18) * u, 236 * u, 6 * u, 30 * u); }
    },
    cuir(g, S, r) { g.fillStyle = '#d0cac4'; g.fillRect(0, 0, S, S); bruit(g, S, r, 5, 5, .5); bruit(g, S, r, 22, 22, .3); bruit(g, S, r, 90, 90, .34); bruit(g, S, r, 180, 180, .3); },
    vitrail(g, S, r) { // roseaux et lune, plomb et verre coloré
      const u = S / 512; g.fillStyle = '#e8c476'; g.fillRect(0, 0, S, S); const V = (c, P) => { g.fillStyle = c; g.strokeStyle = '#17120d'; g.lineWidth = 7 * u; g.beginPath(); P(); g.closePath(); g.fill(); g.stroke(); }; for (let k = 0; k < 8; k++) V(['#d9a04c', '#e9cf8e', '#cf8a4a', '#efe0ae'][k % 4], () => { g.moveTo(256 * u, 512 * u); const a = Math.PI * (1 + k / 8), b = Math.PI * (1 + (k + 1) / 8); g.lineTo((256 + Math.cos(a) * 620) * u, (512 + Math.sin(a) * 620) * u); g.lineTo((256 + Math.cos(b) * 620) * u, (512 + Math.sin(b) * 620) * u); });
      V('#f6efd0', () => g.arc(256 * u, 196 * u, 92 * u, 0, 7)); V('#8fc7c0', () => { g.moveTo(0, 512 * u); g.lineTo(0, 400 * u); g.bezierCurveTo(130 * u, 350 * u, 190 * u, 440 * u, 300 * u, 396 * u); g.bezierCurveTo(400 * u, 356 * u, 450 * u, 420 * u, 512 * u, 392 * u); g.lineTo(512 * u, 512 * u); }); for (const [x, h, c, d] of [[70, 330, '#3f8a62', 18], [128, 250, '#5aa873', -14], [400, 300, '#3f8a62', -20], [452, 360, '#5aa873', 14], [330, 190, '#7ab86a', 12]]) V(c, () => { g.moveTo((x - 13) * u, 512 * u); g.quadraticCurveTo((x - 10 + d) * u, (512 - h * .5) * u, (x + d * 2) * u, (512 - h) * u); g.quadraticCurveTo((x + 16 + d) * u, (512 - h * .5) * u, (x + 13) * u, 512 * u); });
      for (const [x, y] of [[106, 176], [434, 146], [360, 312]]) { V('#c4503c', () => g.ellipse(x * u, y * u, 21 * u, 34 * u, .2, 0, 7)); V('#f0b85a', () => g.arc(x * u, y * u, 9 * u, 0, 7)); } bruit(g, S, r, 9, 9, .4); bruit(g, S, r, 40, 40, .2); cadre(g, 4 * u, 4 * u, 504 * u, 504 * u, '#17120d', 12 * u);
    },
    tapis(g, S, r) { // losanges
      const u = S / 512; g.fillStyle = '#9a9a9a'; g.fillRect(0, 0, S, S); bord(g, S, '#5c5c5c', '#ececec');
      for (let k = 0; k < 4; k++) for (const x of [150, 256, 362]) { const y = k * 128 + (x === 256 ? 0 : 64); for (const d of [0, 512]) { g.save(); g.translate(x * u, (y + d) * u); g.scale(u, u); for (const [q, c] of [[1, '#e6e6e6'], [.78, '#7c7c7c'], [.56, '#c8c8c8'], [.3, '#5e5e5e']]) { g.fillStyle = c; g.beginPath(); g.moveTo(0, -46 * q); g.lineTo(30 * q, 0); g.lineTo(0, 46 * q); g.lineTo(-30 * q, 0); g.fill(); } g.restore(); } } laine(g, S, r);
    },
    tapis2(g, S, r) { // médaillons d'Orient
      const u = S / 512; g.fillStyle = '#8c8c8c'; g.fillRect(0, 0, S, S); bord(g, S, '#4e4e4e', '#d9d9d9', 1); for (const [y, k] of [[0, 1], [256, 1.12], [512, 1]]) { g.save(); g.translate(256 * u, y * u); g.scale(u * k, u * k); for (const [R, c, n] of [[116, '#5a5a5a', 12], [104, '#e4e4e4', 12], [94, '#707070', 12], [66, '#d2d2d2', 8], [56, '#4c4c4c', 8], [30, '#efefef', 6], [18, '#7e7e7e', 6]]) { g.fillStyle = c; g.beginPath(); for (let a = 0; a <= 96; a++) { const t = a / 96 * 6.2832, q = R * (1 + .075 * Math.cos(t * n)); g.lineTo(Math.cos(t) * q * .92, Math.sin(t) * q); } g.fill(); } for (let a = 0; a < 12; a++) { g.fillStyle = '#c6c6c6'; feuilleP(g, Math.cos(a * .5236) * 70, Math.sin(a * .5236) * 76, a * .5236, 22, 6); } g.restore(); }
      for (const y of [128, 384]) for (const x of [118, 394, 256]) { g.save(); g.translate(x * u, y * u); g.scale(u, u); g.fillStyle = '#cfcfcf'; for (let a = 0; a < 8; a++) feuilleP(g, 0, 0, a * .785, x === 256 ? 30 : 38, 8); g.fillStyle = '#565656'; g.beginPath(); g.arc(0, 0, 8, 0, 7); g.fill(); g.restore(); } laine(g, S, r);
    },
    tapis3(g, S, r) { // chemin rayé, clé grecque
      const u = S / 512; g.fillStyle = '#8f8f8f'; g.fillRect(0, 0, S, S); for (const [x, w, c] of [[0, 512, '#828282'], [150, 212, '#9e9e9e'], [170, 172, '#767676'], [196, 120, '#a8a8a8']]) { g.fillStyle = c; g.fillRect(x * u, 0, w * u, S); } g.fillStyle = '#4a4a4a'; g.fillRect(0, 0, 150 * u, S); g.fillRect(362 * u, 0, 150 * u, S); g.strokeStyle = '#d6d6d6'; g.lineWidth = 9 * u; for (let k = 0; k < 4; k++) for (const s of [-1, 1]) { const y = k * 128, X = q => (256 + s * q) * u, P = [[120, 0], [120, 106], [216, 106], [216, 34], [152, 34], [152, 72], [184, 72]]; g.beginPath(); P.forEach(([a, b]) => g.lineTo(X(a), (y + b + 11) * u)); g.stroke(); g.beginPath(); g.moveTo(X(120), (y + 117) * u); g.lineTo(X(120), (y + 139) * u); g.stroke(); } laine(g, S, r);
    },
    velours(g, S, r) { g.fillStyle = '#c9c9c9'; g.fillRect(0, 0, S, S); bruit(g, S, r, 4, 4, .42); bruit(g, S, r, 11, 9, .32); bruit(g, S, r, 200, 200, .20); },
    canaux(g, S, r) { pixels(g, S, u => { const x = Math.abs((u * 6) % 1 - .5) * 2; return .82 - .5 * x ** 9 - .10 * x ** 3; }); bruit(g, S, r, 5, 5, .3); bruit(g, S, r, 200, 200, .18); },
    capiton(g, S, r) { pixels(g, S, (u, v) => { const a = Math.abs(((u * 3 + v * 3) % 1 + 1) % 1 - .5) * 2, b = Math.abs(((u * 3 - v * 3) % 1 + 1) % 1 - .5) * 2, q = a * b; return .84 - .34 * Math.max(a, b) ** 10 - .10 * Math.max(a, b) ** 3 - (q > .87 ? .30 : 0) + (q > .955 ? .52 : 0); }); bruit(g, S, r, 5, 5, .3); bruit(g, S, r, 160, 160, .16); },
    rideau(g, S, r) { pixels(g, S, u => .80 + .15 * Math.cos(u * 6.2832 * 5)); bruit(g, S, r, 14, 3, .28); bruit(g, S, r, 180, 180, .18); g.fillStyle = 'rgba(255,240,200,.32)'; g.fillRect(0, S * .955, S, S * .012); },
    nappe(g, S, r) { g.fillStyle = '#efeae0'; g.fillRect(0, 0, S, S); bruit(g, S, r, 6, 6, .30); bruit(g, S, r, 26, 26, .16); const u = S / 512; g.fillStyle = 'rgba(120,104,80,.055)'; for (let i = 0; i < 128; i++) { g.fillRect(0, i * 4 * u, S, 1.6 * u); g.fillRect(i * 4 * u, 0, 1.6 * u, S); } },
    fourrure(g, S, r) { g.fillStyle = '#a8a8a8'; g.fillRect(0, 0, S, S); bruit(g, S, r, 9, 9, .4); for (let i = 0; i < 5200; i++) { const x = r() * S, y = r() * S, l = (6 + r() * 16) * S / 512; g.strokeStyle = r() < .5 ? 'rgba(30,30,30,.26)' : 'rgba(255,255,255,.28)'; g.lineWidth = (1 + r()) * S / 512; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - .5) * 6 * S / 512, y + l); g.stroke(); } },
    tricot(g, S, r) { pixels(g, S, (u, v) => { const n = 16, x = u * n, c = Math.abs(x % 1 - .5) * 2, y = (v * n * 1.25 + (1 - c) * .62) % 1, m = Math.abs(y - .5) * 2, bordC = Math.abs(c - .5) * 2; return .90 - .46 * m ** 4 - .34 * bordC ** 5 * (c > .5 ? 1 : .8); }); bruit(g, S, r, 6, 6, .25); bruit(g, S, r, 220, 220, .22); }
  };
  function quatre(g, S) { const q = S / 2; return { d: (x, y, f) => { g.save(); g.translate(x * q, y * q); g.beginPath(); g.rect(0, 0, q, q); g.clip(); g.scale(q / 200, q / 200); f(); g.restore(); }, t: (s, y, c, k = 24) => { g.fillStyle = c; g.font = `${k}px ${TITRE}`; g.textAlign = 'center'; g.fillText(s, 100, y, 186); } }; }
  function bord(g, S, c, f, frise) { const u = S / 512; for (const s of [0, 1]) { const X = (x, w) => s ? 512 - x - w : x; g.fillStyle = c; g.fillRect(X(0, 58) * u, 0, 58 * u, S); g.fillStyle = f; g.fillRect(X(46, 6) * u, 0, 6 * u, S); g.fillRect(X(6, 4) * u, 0, 4 * u, S); g.fillRect(X(64, 3) * u, 0, 3 * u, S); for (let k = 0; k < 16; k++) { g.save(); g.translate((X(27, 0)) * u, (k * 32 + 16) * u); g.scale(u, u); g.fillStyle = f; g.beginPath(); if (frise) { g.moveTo(0, -11); g.lineTo(9, 0); g.lineTo(0, 11); g.lineTo(-9, 0); } else g.arc(0, 0, 4.6, 0, 7); g.fill(); g.restore(); } } }
  const laine = (g, S, r) => { bruit(g, S, r, 7, 7, .26); bruit(g, S, r, 150, 210, .34); bruit(g, S, r, 256, 256, .30); };

  /* ---------- Relief : la pente de chaque matière, tirée d'une hauteur (dessinée, ou lue dans la teinte) ---------- */
  // [force, brillance, part du dessin dans la brillance]
  const REL = { blanc: [.5, .5, .1], bois: [.9, .56, .3], marqueterie: [1.1, .64, .2], marq2: [1.1, .64, .2], marq3: [1.1, .64, .2], parquet: [1.2, .56, .3], chevrons: [1.2, .56, .3], tole: [2.4, .5, .3], planches: [1.7, .30, .25], laiton: [.35, .74, .5], damier: [.5, .86, .1], carreaux: [1.0, .78, .5], mosaique: [1.6, .78, .3], plafond: [1.5, .30, .1], etoiles: [.9, .38, .3], charbon: [3, .45, .3], casier: [2.2, .34, .1], livres: [1.8, .42, .2], chiffres: [.7, .7, 0], affiches: [.2, .42, 0], affiches2: [.2, .42, 0], symboles: [.5, .8, 0], pancartes: [.5, .6, 0], pancartes2: [.5, .6, 0], cadran: [.4, .7, 0], neige: [1.5, .4, .3], papier: [.55, .24, .4], papier2: [.7, .26, .5], papier3: [.5, .24, .4], papier4: [.7, .24, .4], valise: [1.9, .46, .3], cuir: [2.2, .52, .3], vitrail: [1.6, .8, .2], tapis: [1.7, .08, 0], tapis2: [1.7, .08, 0], tapis3: [1.7, .08, 0], velours: [.8, .16, .1], canaux: [3.4, .18, .2], capiton: [3.6, .20, .2], rideau: [2.0, .12, 0], nappe: [1.1, .10, 0], fourrure: [2.4, .10, 0], tricot: [4.2, .06, 0] };
  // Ce qui est peint à plat n'a pas de profondeur : sans cela, les lettres se dédoublent quand on les regarde de biais
  const PLAT = new Set(['blanc', 'marqueterie', 'marq2', 'marq3', 'laiton', 'damier', 'etoiles', 'chiffres', 'affiches', 'affiches2', 'symboles', 'pancartes', 'pancartes2', 'cadran', 'papier', 'papier2', 'papier3', 'papier4', 'vitrail', 'tapis', 'tapis2', 'tapis3', 'neige', 'mosaique', 'livres']);
  function pentes(src, S, D, i, k, dem) { // src : image S×S ; D : destination ; dem : 1 ou 2, réduction
    const n = S / dem, h = new Float32Array(n * n), [f, b, v] = REL[k], F = f * n / 512 * 2.1, plat = PLAT.has(k); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { let s = 0; for (let j = 0; j < dem; j++) for (let q = 0; q < dem; q++) { const o = ((y * dem + j) * S + x * dem + q) * 4; s += src[o] * .34 + src[o + 1] * .5 + src[o + 2] * .16; } h[y * n + x] = s / (255 * dem * dem); }
    let o = i * n * n * 4; for (let y = 0; y < n; y++) { const a = y * n, u = (y + 1) % n * n, d = (y + n - 1) % n * n; for (let x = 0; x < n; x++, o += 4) { const e = (x + 1) % n, w = (x + n - 1) % n, dx = (h[a + e] - h[a + w]) * F, dy = (h[u + x] - h[d + x]) * F, l = 1 / Math.sqrt(dx * dx + dy * dy + 1), c = h[a + x]; D[o] = 127.5 - dx * l * 127; D[o + 1] = 127.5 - dy * l * 127; D[o + 2] = Math.max(0, Math.min(255, (b + v * (c - .6)) * 255)); D[o + 3] = plat ? 158 : c * 255; } }
  }
  function tableau(data, S) { const t = new THREE.DataArrayTexture(data, S, S, COUCHES.length); t.format = THREE.RGBAFormat; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t; }
  // Un générateur : une couche à la fois, pour que la barre de chargement avance
  function* textures(S, dem = 1) {
    const n = COUCHES.length, m = S / dem, data = new Uint8Array(S * S * 4 * n), rel = new Uint8Array(m * m * 4 * n), c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d', { willReadFrequently: true });
    for (let i = 0; i < n; i++) { const k = COUCHES[i]; g.setTransform(1, 0, 0, -1, 0, S); g.clearRect(0, 0, S, S); g.globalAlpha = 1; g.textAlign = 'left'; PEINDRE[k](g, S, rng(91 + i)); const d = g.getImageData(0, 0, S, S).data; data.set(d, i * S * S * 4); pentes(d, S, rel, i, k, dem); yield (i + 1) / n; }
    commun.uTex.value = tableau(data, S); commun.uRel.value = tableau(rel, m);
  }

  /* ---------- Sculpture ---------- */
  const PI2 = Math.PI / 2;
  // m : { t: matière, c: teinte, ech: mètres par motif, e: éclat, g: brillance, r: [u0, v0, u1, v1] pour coller une image, cell: finesse }
  const P = new THREE.Vector3(), Q = new THREE.Vector3(), NM = new THREE.Matrix3();
  // Adoucit les angles d'un profil : chaque sommet devient n + 1 points
  const arrondi = (pts, r, n = 3, ouvert) => { const N = pts.length, out = []; pts.forEach((v, i) => { if (ouvert && (i === 0 || i === N - 1)) { out.push(v); return; } const a = pts[(i + N - 1) % N], b = pts[(i + 1) % N], la = Math.hypot(a[0] - v[0], a[1] - v[1]), lb = Math.hypot(b[0] - v[0], b[1] - v[1]), q = v[2] ?? r, ka = Math.min(q, la * .48) / la, kb = Math.min(q, lb * .48) / lb; if (q <= 0) { out.push([v[0], v[1]]); return; } for (let k = 0; k <= n; k++) { const t = k / n, A = (1 - t) * (1 - t), B = 2 * t * (1 - t), C = t * t; out.push([(v[0] + (a[0] - v[0]) * ka) * A + v[0] * B + (v[0] + (b[0] - v[0]) * kb) * C, (v[1] + (a[1] - v[1]) * ka) * A + v[1] * B + (v[1] + (b[1] - v[1]) * kb) * C]); } }); return out; };
  // Formes modelées : union douce de boules ['e', x, y, s, rx, ry, rs] et de boudins ['c', a, b, ra, rb], creux avec k négatif. Dernier terme : le fondu
  const forme = parts => (x, y, s) => { let d = 9; for (const q of parts) { let e, k; if (q[0] === 'e') { const a = (x - q[1]) / q[4], b = (y - q[2]) / q[5], c = (s - q[3]) / q[6], l = Math.sqrt(a * a + b * b + c * c), g = Math.sqrt((a / q[4]) ** 2 + (b / q[5]) ** 2 + (c / q[6]) ** 2) || 1; e = l * (l - 1) / g; if (l < .02) e = -Math.min(q[4], q[5], q[6]); k = q[7] ?? .02; } else { const A = q[1], B = q[2], X = B[0] - A[0], Y = B[1] - A[1], Z = B[2] - A[2], t = Math.max(0, Math.min(1, ((x - A[0]) * X + (y - A[1]) * Y + (s - A[2]) * Z) / (X * X + Y * Y + Z * Z))); e = Math.hypot(x - A[0] - X * t, y - A[1] - Y * t, s - A[2] - Z * t) - q[3] - ((q[4] ?? q[3]) - q[3]) * t; k = q[5] ?? .02; }
    if (k < 0) { const h = Math.max(0, Math.min(1, .5 - .5 * (d + e) / -k)); d = d + (-e - d) * h - k * h * (1 - h); } else { const h = Math.max(0, Math.min(1, .5 + .5 * (d - e) / k)); d = d + (e - d) * h - k * h * (1 - h); } } return d; };
  // Profondeur s de la surface d'une forme, vue de face en (x, y)
  const devant = (f, x, y, s = .5) => { for (let i = 0; i < 60; i++) { const d = f(x, y, s); if (d < .0004) break; s -= d * .8; if (s < -.5) return 0; } return s; };
  class Geo {
    constructor() { this.p = []; this.n = []; this.u = []; this.c = []; this.d = []; this.e = []; this.i = []; this.occ = []; this.m = null; this.halos = []; this.gr = []; this.l = null; this.fin = 1; } // fin : finesse des rondeurs (moins de 1 pour les modèles vus de loin)
    q(n, k) { return this.fin === 1 ? n : Math.max(Math.min(n, k), Math.round(n * this.fin)); }
    avec(m, f) { const a = this.m; this.m = a ? a.clone().multiply(m) : m; NM.getNormalMatrix(this.m); f(this); this.m = a; if (a) NM.getNormalMatrix(a); return this; }
    en(x, y, s, ry, f) { return this.avec(new THREE.Matrix4().makeRotationY(ry || 0).setPosition(x, y, -s), f); }
    pt(x, y, z, a, b, c, u, v, m) {
      if (this.m) { P.set(x, y, z).applyMatrix4(this.m); Q.set(a, b, c).applyMatrix3(NM).normalize(); x = P.x; y = P.y; z = P.z; a = Q.x; b = Q.y; c = Q.z; }
      this.p.push(x, y, z); this.n.push(a, b, c); this.u.push(u, v); const k = m.k || (m.k = lin(m.c || '#ffffff')); this.c.push(k[0], k[1], k[2]); this.d.push(T[m.t || 'blanc'] + (m.pend ? Math.max(0, Math.min(.39, (m.pend - y) * .3)) : 0), 1, 1, m.e || 0); this.e.push(m.g || 0, 1); return this.p.length / 3 - 1;
    }
    face(o, a, b, m) {
      const la = Math.hypot(...a), lb = Math.hypot(...b), cell = m.cell || .34, na = Math.max(1, Math.ceil(la / cell - .2)), nb = Math.max(1, Math.ceil(lb / cell - .2)), ech = m.ech || 1;
      const n = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], l = Math.hypot(...n); if (!l) return; for (let k = 0; k < 3; k++) n[k] /= l;
      const A = a.map(x => x / la), B = b.map(x => x / lb), dot = (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2], u0 = dot(o, A), v0 = dot(o, B), base = this.p.length / 3; if (na > 1 && nb > 1) this.gr.push([base, na, nb, this.i.length]);
      for (let j = 0; j <= nb; j++) for (let i = 0; i <= na; i++) { const p = i / na, q = j / nb; this.pt(o[0] + a[0] * p + b[0] * q, o[1] + a[1] * p + b[1] * q, o[2] + a[2] * p + b[2] * q, n[0], n[1], n[2], m.r ? m.r[0] + (m.r[2] - m.r[0]) * p : (u0 + la * p) / ech, m.r ? m.r[1] + (m.r[3] - m.r[1]) * q : (v0 + lb * q) / (m.echv || ech), m); }
      for (let j = 0; j < nb; j++) for (let i = 0; i < na; i++) { const k = base + j * (na + 1) + i; this.i.push(k, k + 1, k + na + 2, k, k + na + 2, k + na + 1); }
    }
    // Boîte en (x, y, s). sans : faces à omettre parmi x- x+ y- y+ s- s+
    boite(x0, x1, y0, y1, s0, s1, m, sans = '', muet) {
      const z0 = -s1, z1 = -s0, dx = x1 - x0, dy = y1 - y0, dz = z1 - z0;
      if (!sans.includes('x+')) this.face([x1, y0, z1], [0, 0, -dz], [0, dy, 0], m); if (!sans.includes('x-')) this.face([x0, y0, z0], [0, 0, dz], [0, dy, 0], m);
      if (!sans.includes('y+')) this.face([x0, y1, z1], [dx, 0, 0], [0, 0, -dz], m); if (!sans.includes('y-')) this.face([x0, y0, z0], [dx, 0, 0], [0, 0, dz], m);
      if (!sans.includes('s-')) this.face([x0, y0, z1], [dx, 0, 0], [0, dy, 0], m); if (!sans.includes('s+')) this.face([x1, y0, z0], [-dx, 0, 0], [0, dy, 0], m);
      if (!muet) this.ombre(x0, x1, y0, y1, z0, z1);
    }
    // La même, arêtes adoucies : la lumière accroche les bords
    bloc(x0, x1, y0, y1, s0, s1, m, r = .012, sans = '', muet) {
      const lo = [x0, y0, -s1], hi = [x1, y1, -s0], D = [hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]]; r = Math.min(r, Math.min(...D) * .49); const cell = m.cell || .4, ech = m.ech || 1, p = [0, 0, 0], q = [0, 0, 0], e = [0, 0, 0];
      const pas = k => { const L = D[k], n = Math.max(1, Math.round((L - 2 * r) / cell)), t = [0]; for (let i = 0; i <= n; i++) t.push(r + (L - 2 * r) * i / n); t.push(L); return t; }, PAS = [pas(0), pas(1), pas(2)];
      for (const [nom, k, sg, a, b, sa] of [['x+', 0, 1, 2, 1, -1], ['x-', 0, -1, 2, 1, 1], ['y+', 1, 1, 0, 2, 1], ['y-', 1, -1, 0, 2, 1], ['s-', 2, 1, 0, 1, 1], ['s+', 2, -1, 0, 1, -1]]) {
        if (sans.includes(nom)) continue; const A = PAS[a], B = PAS[b], base = this.p.length / 3, na = A.length - 1, nb = B.length - 1, sb = nom === 'y+' ? -1 : 1;
        for (let j = 0; j <= nb; j++) for (let i = 0; i <= na; i++) { p[k] = sg > 0 ? hi[k] : lo[k]; p[a] = sa > 0 ? lo[a] + A[i] : hi[a] - A[i]; p[b] = sb > 0 ? lo[b] + B[j] : hi[b] - B[j]; let l = 0; for (let t = 0; t < 3; t++) { q[t] = Math.max(lo[t] + r, Math.min(hi[t] - r, p[t])); e[t] = p[t] - q[t]; l += e[t] * e[t]; } l = Math.sqrt(l) || 1; for (let t = 0; t < 3; t++) e[t] /= l; this.pt(q[0] + e[0] * r, q[1] + e[1] * r, q[2] + e[2] * r, e[0], e[1], e[2], m.r ? m.r[0] + (m.r[2] - m.r[0]) * A[i] / D[a] : sa * p[a] / ech, m.r ? m.r[1] + (m.r[3] - m.r[1]) * B[j] / D[b] : sb * p[b] / (m.echv || ech), m); }
        for (let j = 0; j < nb; j++) for (let i = 0; i < na; i++) { const c = base + j * (na + 1) + i; this.i.push(c, c + 1, c + na + 2, c, c + na + 2, c + na + 1); }
      }
      if (!muet) this.ombre(x0, x1, y0, y1, -s1, -s0);
    }
    ombre(x0, x1, y0, y1, z0, z1) { // boîte qui arrête la lumière
      if (this.m) { const b = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]; for (const x of [x0, x1]) for (const y of [y0, y1]) for (const z of [z0, z1]) { P.set(x, y, z).applyMatrix4(this.m); b[0] = Math.min(b[0], P.x); b[1] = Math.min(b[1], P.y); b[2] = Math.min(b[2], P.z); b[3] = Math.max(b[3], P.x); b[4] = Math.max(b[4], P.y); b[5] = Math.max(b[5], P.z); } this.occ.push(b); } else this.occ.push([x0, y0, z0, x1, y1, z1]);
    }
    // Profil fermé [d, y] tiré le long de x, arêtes adoucies. b : bouts bombés (coussins)
    extru(pts, x0, x1, m, bouts = true, b = 0) {
      const n = pts.length, N = []; for (let i = 0; i < n; i++) { const a = pts[i], c = pts[(i + 1) % n], dz = -(c[0] - a[0]), dy = c[1] - a[1], l = Math.hypot(dz, dy) || 1; N.push([dy / l, -dz / l]); } // [nz, ny]
      const S = N.map((q, i) => { const p = N[(i + n - 1) % n], z = p[0] + q[0], y = p[1] + q[1], l = Math.hypot(z, y) || 1; return [z / l, y / l]; });
      const nx = Math.max(1, Math.round((x1 - x0 - 2 * b) / (m.cell || .34))), ech = m.ech || 1, R = []; for (let t = 0; t <= nx; t++) R.push([x0 + b + (x1 - x0 - 2 * b) * t / nx, 0, 0]); if (b) for (const k of [1, 2]) { const a = k * Math.PI / 4, q = [b * Math.sin(a), b * (1 - Math.cos(a)), Math.sin(a)]; R.unshift([x0 + b - q[0], q[1], -q[2]]); R.push([x1 - b + q[0], q[1], q[2]]); }
      const nr = R.length, base = this.p.length / 3; let v = 0;
      for (let i = 0; i <= n; i++) { const k = i % n, q = pts[k], c = pts[(k + 1) % n]; for (const [x, e, f] of R) { const h = Math.sqrt(1 - f * f); this.pt(x, q[1] - S[k][1] * e, -q[0] - S[k][0] * e, f, S[k][1] * h, S[k][0] * h, x / ech, v / (m.echv || ech), m); } v += Math.hypot(c[0] - q[0], c[1] - q[1]); }
      for (let i = 0; i < n; i++) for (let t = 0; t < nr - 1; t++) { const k = base + i * nr + t, h = k + nr; this.i.push(k, k + 1, h + 1, k, h + 1, h); }
      if (bouts) { const B = pts.map((q, i) => [q[0] + S[i][0] * b, q[1] - S[i][1] * b]); this.plaque(B, x0, -1, m); this.plaque(B, x1, 1, m); }
    }
    // Polygone plein [d, y] dans le plan x, tourné vers d
    plaque(B, x, d, m) {
      const n = B.length, ech = m.ech || 1, q = this.p.length / 3; let creux = 0; for (let i = 0; i < n; i++) { const a = B[i], b = B[(i + 1) % n], c = B[(i + 2) % n]; if ((b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]) > 1e-7) creux = 1; } for (const [e, y] of B) this.pt(x, y, -e, d, 0, 0, e / ech, y / ech, m);
      const T3 = creux ? THREE.ShapeUtils.triangulateShape(B.map(p => new THREE.Vector2(p[0], p[1])), []) : Array.from({ length: n - 2 }, (_, i) => [0, i + 1, i + 2]); for (const [a, b, c] of T3) { const s = (B[b][0] - B[a][0]) * (B[c][1] - B[a][1]) - (B[b][1] - B[a][1]) * (B[c][0] - B[a][0]); s * d > 0 ? this.i.push(q + a, q + b, q + c) : this.i.push(q + a, q + c, q + b); }
    }
    // Forme tournée : profil [rayon, y]
    tour(x, y, s, prof, seg, m, ex = 1, ez = 1) {
      seg = this.q(seg, 6); const n = prof.length, base = this.p.length / 3; let v = 0; const NN = prof.map((p, i) => { const a = prof[Math.max(0, i - 1)], b = prof[Math.min(n - 1, i + 1)], dr = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dr, dy) || 1; return [dy / l, -dr / l]; });
      for (let i = 0; i < n; i++) { if (i) v += Math.hypot(prof[i][0] - prof[i - 1][0], prof[i][1] - prof[i - 1][1]); for (let k = 0; k <= seg; k++) { const a = k / seg * 6.28319, c = Math.cos(a), q = Math.sin(a); this.pt(x + prof[i][0] * c * ex, y + prof[i][1], -s + prof[i][0] * q * ez, NN[i][0] * c / ex, NN[i][1], NN[i][0] * q / ez, k / seg * (m.tours || 2), v / (m.ech || 1), m); } }
      for (let i = 0; i < n - 1; i++) for (let k = 0; k < seg; k++) { const a = base + i * (seg + 1) + k, b = a + seg + 1; this.i.push(a, b, b + 1, a, b + 1, a + 1); }
    }
    boule(x, y, s, rx, ry, rz, m, seg = 12) { const p = []; for (let i = 0; i <= seg / 2; i++) { const a = -Math.PI / 2 + i / (seg / 2) * Math.PI; p.push([Math.cos(a) * 1.0001, Math.sin(a) * ry]); } this.tour(x, y, s, p, seg, m, rx, rz); }
    // Tige entre deux points [x, y, s]
    tige(a, b, r0, r1, m, seg = 8, bouts) {
      const A = new THREE.Vector3(a[0], a[1], -a[2]), B = new THREE.Vector3(b[0], b[1], -b[2]), d = B.clone().sub(A), l = d.length(); if (l < 1e-6) return;
      const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); this.avec(new THREE.Matrix4().compose(A, q, new THREE.Vector3(1, 1, 1)), g => { const n = Math.abs(a[2] - b[2]) > .7 ? Math.ceil(l / .42) : 1, P = Array.from({ length: n + 1 }, (_, i) => [r0 + (r1 - r0) * i / n, l * i / n]); g.tour(0, 0, 0, bouts ? [[.0001, 0], ...P, [.0001, l]] : P, seg, m); }); // longue pièce : des anneaux, pour se tordre quand la bête aspire la voiture
    }
    // Tube souple le long d'une suite de points [x, y, s] ; r : rayon ou fonction de 0..1
    tube(pts, r, m, seg = 6, bouts = true) {
      seg = this.q(seg, 4); const n = pts.length, V = pts.map(p => new THREE.Vector3(p[0], p[1], -p[2])), t = V.map((p, i) => V[Math.min(n - 1, i + 1)].clone().sub(V[Math.max(0, i - 1)]).normalize()), R = typeof r === 'function' ? r : () => r, base = this.p.length / 3; let N = Math.abs(t[0].y) < .9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0), l = 0; const B = new THREE.Vector3();
      for (let i = 0; i < n; i++) { N.addScaledVector(t[i], -N.dot(t[i])).normalize(); B.crossVectors(t[i], N); if (i) l += V[i].distanceTo(V[i - 1]); const q = R(i / (n - 1)); for (let k = 0; k <= seg; k++) { const a = k / seg * 6.28319, c = Math.cos(a), s = Math.sin(a), x = N.x * c + B.x * s, y = N.y * c + B.y * s, z = N.z * c + B.z * s; this.pt(V[i].x + x * q, V[i].y + y * q, V[i].z + z * q, x, y, z, k / seg * (m.tours || 1), l / (m.ech || 1), m); } }
      for (let i = 0; i < n - 1; i++) for (let k = 0; k < seg; k++) { const a = base + i * (seg + 1) + k, b = a + seg + 1; this.i.push(a, a + 1, b + 1, a, b + 1, b); }
      if (bouts) for (const [i, d] of [[0, -1], [n - 1, 1]]) { const c = this.pt(V[i].x, V[i].y, V[i].z, t[i].x * d, t[i].y * d, t[i].z * d, .5, .5, m), o = base + i * (seg + 1), q = this.p.length / 3; for (let k = 0; k <= seg; k++) { const j = (o + k) * 3; this.p.push(this.p[j], this.p[j + 1], this.p[j + 2]); this.n.push(this.n[c * 3], this.n[c * 3 + 1], this.n[c * 3 + 2]); this.u.push(.5, .5); this.c.push(...this.c.slice(c * 3, c * 3 + 3)); this.d.push(...this.d.slice((o + k) * 4, (o + k) * 4 + 4)); this.e.push(...this.e.slice(c * 2, c * 2 + 2)); } for (let k = 0; k < seg; k++) d > 0 ? this.i.push(c, q + k, q + k + 1) : this.i.push(c, q + k + 1, q + k); }
    }
    // Surface libre : f(u, v) rend [x, y, s]. deux : visible des deux côtés ; inv : retournée ; uv : cadrage imposé
    surface(f, nu, nv, m, { deux, inv, uv } = {}) { // m : une matière, ou une fonction (u, v) → matière
      nu = this.q(nu, 6); nv = this.q(nv, 4); const mm = typeof m === 'function' ? m : null; if (mm) m = mm(.5, .5);
      const A = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const p = f(i / nu, j / nv); A.push([p[0], p[1], -p[2]]); } const w = nu + 1, d = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; let lu = 0, lv = 0; const mj = nv >> 1, mi = nu >> 1; for (let i = 0; i < nu; i++) lu += Math.hypot(...d(A[mj * w + i + 1], A[mj * w + i])); for (let j = 0; j < nv; j++) lv += Math.hypot(...d(A[(j + 1) * w + mi], A[j * w + mi]));
      let ferme = nu > 2; for (let j = 0; j <= nv && ferme; j++) if (Math.hypot(...d(A[j * w], A[j * w + nu])) > 1e-4) ferme = false;
      for (const k of deux ? [1, -1] : [1]) { const g = inv ? -k : k, base = this.p.length / 3; if (nu > 1 && nv > 1) this.gr.push([base, nu, nv, -1]);
        for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const a = d(A[j * w + (i < nu ? i + 1 : ferme ? 1 : nu)], A[j * w + (i ? i - 1 : ferme ? nu - 1 : 0)]), b = d(A[Math.min(nv, j + 1) * w + i], A[Math.max(0, j - 1) * w + i]), x = a[1] * b[2] - a[2] * b[1], y = a[2] * b[0] - a[0] * b[2], z = a[0] * b[1] - a[1] * b[0], l = (Math.hypot(x, y, z) || 1) * g, q = A[j * w + i], [U, V] = uv ? uv(i / nu, j / nv) : [i / nu * lu / (m.ech || 1), j / nv * lv / (m.echv || m.ech || 1)]; this.pt(q[0], q[1], q[2], x / l, y / l, z / l, U, V, mm ? mm(i / nu, j / nv) : m); }
        for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = base + j * w + i; g > 0 ? this.i.push(a, a + 1, a + w + 1, a, a + w + 1, a + w) : this.i.push(a, a + w + 1, a + 1, a, a + w, a + w + 1); } }
    }
    // Forme modelée, vue depuis le centre c (elle doit rayonner autour de lui)
    blob(c, f, R, nu, nv, m) {
      nu = this.q(nu, 8); nv = this.q(nv, 6); const base = this.p.length / 3, e = .0015, ech = m.ech || 1; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
        const a = i / nu * 6.28319, b = -PI2 + j / nv * PI2 * 2, x = Math.cos(a) * Math.cos(b), y = Math.sin(b), z = Math.sin(a) * Math.cos(b); let t = R; for (let k = 0; k < 40; k++) { const d = f(c[0] + x * t, c[1] + y * t, c[2] + z * t); if (d < .0005) break; t -= d * .85; if (t < 0) { t = 0; break; } }
        const X = c[0] + x * t, Y = c[1] + y * t, Z = c[2] + z * t; let nx = f(X + e, Y, Z) - f(X - e, Y, Z), ny = f(X, Y + e, Z) - f(X, Y - e, Z), nz = f(X, Y, Z + e) - f(X, Y, Z - e); const l = Math.hypot(nx, ny, nz) || 1; this.pt(X, Y, -Z, nx / l, ny / l, -nz / l, i / nu * R * 4.5 / ech, j / nv * R * 3 / ech, m); }
      const w = nu + 1; for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const q = base + j * w + i; this.i.push(q, q + 1, q + w + 1, q, q + w + 1, q + w); }
    }
    // Étoffe tournée qui tombe en plis : profil [rayon, y], plis plus creusés vers le bas
    jupe(x, y, s, prof, seg, m, plis = 9, amp = .06, ex = 1, ez = 1, bas = 1) {
      const n = prof.length - 1; this.surface((u, w) => { const a = u * 6.28319, k = Math.min(n - 1e-6, w * n), i = k | 0, f = k - i, r = prof[i][0] + (prof[i + 1][0] - prof[i][0]) * f, h = prof[i][1] + (prof[i + 1][1] - prof[i][1]) * f, q = 1 + amp * Math.max(0, bas - w) / bas * (Math.cos(a * plis) + .35 * Math.cos(a * plis * 2 + 1)); return [x + Math.cos(a) * r * q * ex, y + h, s + Math.sin(a) * r * q * ez]; }, seg, n * 2, m);
    }
    // Moulure le long d'un mur : profil [saillie, y] de bas en haut, tiré de s0 à s1 sur le mur du côté c
    corniche(c, pts, s0, s1, m) {
      const cell = m.cell || .7, n = Math.max(1, Math.round((s1 - s0) / cell)), ech = m.ech || 1; let v = 0;
      for (let i = 0; i < pts.length - 1; i++) { const [a, y] = pts[i], [b, Y] = pts[i + 1], l = Math.hypot(b - a, Y - y); if (l < 1e-5) continue; const nx = -c * (Y - y) / l, ny = (a - b) / l, base = this.p.length / 3; for (const [e, h, w] of [[a, y, v], [b, Y, v + l]]) for (let k = 0; k <= n; k++) { const s = s0 + (s1 - s0) * k / n; this.pt(c * (W - e), h, -s, nx, ny, 0, w / ech, s / ech, m); } for (let k = 0; k < n; k++) { const q = base + k, r = q + n + 1; c > 0 ? this.i.push(q, r + 1, q + 1, q, r, r + 1) : this.i.push(q, q + 1, r + 1, q, r + 1, r); } v += l; }
    }
    halo(x, y, s, r, c, e = 1) { if (this.m) { P.set(x, y, -s).applyMatrix4(this.m); this.halos.push([P.x, P.y, P.z, r, ...lin(c), e]); } else this.halos.push([x, y, -s, r, ...lin(c), e]); }
    fini() {
      const g = new THREE.BufferGeometry(), f = (k, a, n) => g.setAttribute(k, new THREE.BufferAttribute(a instanceof Float32Array ? a : new Float32Array(a), n)); f('position', this.p, 3); f('normal', this.n, 3); f('uv', this.u, 2); f('teinte', this.c, 3); f('data', this.d, 4); f('ext', this.e, 2); if (this.l) f('ldir', this.l, 3);
      g.setIndex(this.p.length / 3 > 65535 ? new THREE.BufferAttribute(new Uint32Array(this.i), 1) : new THREE.BufferAttribute(new Uint16Array(this.i), 1)); g.computeBoundingSphere(); return g;
    }
  }

  /* ---------- Lumière cuite : lampes avec ombres douces, creux assombris, visibilité vers la lune ---------- */
  // Un générateur, pour étaler le calcul sur plusieurs images.
  function* cuire(g, lampes, lune) {
    const B = g.occ, bacs = new Map(), n = g.p.length / 3, K = 1.5, D = g.l = new Float32Array(n * 3);
    B.forEach((b, i) => { for (let k = Math.floor(b[2] * K); k <= Math.floor(b[5] * K); k++) { if (!bacs.has(k)) bacs.set(k, []); bacs.get(k).push(i); } });
    const vus = new Int32Array(B.length); let tour = 0;
    const touche = (x, y, z, dx, dy, dz, vite) => { // distance (0..1) du premier obstacle sur le segment, 2 si rien. vite : un seul suffit
      tour++; let best = 2; const ka = Math.floor(Math.min(z, z + dz) * K), kb = Math.floor(Math.max(z, z + dz) * K), ix = 1 / (dx || 1e-9), iy = 1 / (dy || 1e-9), iz = 1 / (dz || 1e-9);
      for (let k = ka; k <= kb; k++) { const L = bacs.get(k); if (!L) continue; for (let j = 0; j < L.length; j++) { const i = L[j]; if (vus[i] === tour) continue; vus[i] = tour; const b = B[i]; let a = (b[0] - x) * ix, c = (b[3] - x) * ix, t0 = Math.min(a, c), t1 = Math.max(a, c); a = (b[1] - y) * iy; c = (b[4] - y) * iy; t0 = Math.max(t0, Math.min(a, c)); t1 = Math.min(t1, Math.max(a, c)); if (t0 > t1) continue; a = (b[2] - z) * iz; c = (b[5] - z) * iz; t0 = Math.max(t0, Math.min(a, c)); t1 = Math.min(t1, Math.max(a, c)); if (t0 <= t1 && t1 > 0 && t0 < 1 && t0 < best) { best = Math.max(0, t0); if (vite) return best; } } }
      return best;
    };
    const R9 = [[0, 1, 0, .20]]; for (let k = 0; k < 4; k++) { const a = k * 1.5708 + .4; R9.push([Math.cos(a) * .66, .75, Math.sin(a) * .66, .125]); } for (let k = 0; k < 4; k++) { const a = k * 1.5708 + 1.185; R9.push([Math.cos(a) * .93, .37, Math.sin(a) * .93, .075]); }
    const LL = lampes.filter(l => l.i > 0), J = [[.09, .02, .05], [-.06, -.03, .09], [-.03, .02, -.11]]; let t = performance.now();
    for (let v = 0; v < n; v++) {
      if (!(v & 63) && performance.now() - t > 5) { yield v / n; t = performance.now(); }
      const nx = g.n[v * 3], ny = g.n[v * 3 + 1], nz = g.n[v * 3 + 2], x = g.p[v * 3] + nx * .025, y = g.p[v * 3 + 1] + ny * .025, z = g.p[v * 3 + 2] + nz * .025; if (g.d[v * 4 + 3]) continue;
      let tx, ty, tz; if (Math.abs(ny) > .8) { tx = 1; ty = 0; tz = 0; } else { tx = nz; ty = 0; tz = -nx; const l = Math.hypot(tx, tz); tx /= l; tz /= l; } const bx = ny * tz - nz * ty, by = nz * tx - nx * tz, bz = nx * ty - ny * tx;
      let ao = 1; for (const r of R9) { const h = touche(x, y, z, (tx * r[0] + nx * r[1] + bx * r[2]) * .8, (ty * r[0] + ny * r[1] + by * r[2]) * .8, (tz * r[0] + nz * r[1] + bz * r[2]) * .8); if (h < 1) ao -= r[3] * (1 - h * .8) * .98; }
      let s = 0, dx = 0, dy = 0, dz = 0, q = 0; for (const l of LL) {
        const lx = l.x - x, ly = l.y - y, lz = -l.s - z, d2 = lx * lx + ly * ly + lz * lz; if (d2 > 42) continue; const d = Math.sqrt(d2), c = (nx * lx + ny * ly + nz * lz) / d, att = l.i / (.35 + d2 * .42) * (1 - d2 / 42);
        s += att * .12; q += att * .3; if (c <= -.05) continue; const k = 1 - .1 / d; let vu = 0; for (const j of J) if (touche(x, y, z, lx * k + j[0], ly * k + j[1], lz * k + j[2], 1) > 1) vu += .3334; if (vu) { const a = att * vu; if (c > 0) s += a * c; dx += lx / d * a; dy += ly / d * a; dz += lz / d * a; q += a * .7; }
      }
      g.d[v * 4 + 1] = s; g.d[v * 4 + 2] = Math.max(.12, ao); if (q > 1e-4) { D[v * 3] = dx / q; D[v * 3 + 1] = dy / q; D[v * 3 + 2] = dz / q; } const c = nx * lune.x + ny * lune.y + nz * lune.z; g.e[v * 2 + 1] = c > 0 && touche(x, y, z, lune.x * 3.4, lune.y * 3.4, lune.z * 3.4, 1) > 1 ? 1 : 0;
    }
    // Les grandes faces sont lissées, et chaque carreau coupé dans le sens le plus doux
    for (const [b, na, nb, i0] of g.gr) {
      const w = na + 1, C = []; for (let j = 1; j < nb; j++) for (let i = 1; i < na; i++) { const o = b + j * w + i, r = [0, 0, 0, 0, 0]; for (let y = -1; y <= 1; y++) for (let x = -1; x <= 1; x++) { const k = o + y * w + x, p = (y ? 1 : 2) * (x ? 1 : 2) / 16; r[0] += g.d[k * 4 + 1] * p; r[1] += g.d[k * 4 + 2] * p; r[2] += D[k * 3] * p; r[3] += D[k * 3 + 1] * p; r[4] += D[k * 3 + 2] * p; } C.push(o, r); }
      for (let k = 0; k < C.length; k += 2) { const o = C[k], r = C[k + 1]; g.d[o * 4 + 1] = r[0]; g.d[o * 4 + 2] = r[1]; D[o * 3] = r[2]; D[o * 3 + 1] = r[3]; D[o * 3 + 2] = r[4]; }
      if (i0 >= 0) for (let j = 0, k = i0; j < nb; j++) for (let i = 0; i < na; i++, k += 6) { const a = b + j * w + i, q = a + 1, c = a + w + 1, d = a + w, f = o => g.d[o * 4 + 1] + g.d[o * 4 + 2] * .4; if (Math.abs(f(a) - f(c)) > Math.abs(f(q) - f(d)) + .01) { g.i[k] = a; g.i[k + 1] = q; g.i[k + 2] = d; g.i[k + 3] = q; g.i[k + 4] = c; g.i[k + 5] = d; } }
    }
  }

  /* ---------- Shader ---------- */
  // Verre éclairé du dedans (lanternes) : plus lumineux sur les bords, sans rien cacher
  const VERRE = { v: `varying vec3 vN,vW; varying vec2 vU; void main(){ vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; vN=mat3(modelMatrix)*normal; vU=uv; gl_Position=projectionMatrix*viewMatrix*w;
  #ifdef MAIN
    gl_Position.z=mix(-gl_Position.w,gl_Position.z,.08);
  #endif
  }`, f: `precision highp float; varying vec3 vN,vW; varying vec2 vU; uniform vec3 uTein; uniform float uEcl; void main(){ vec3 N=normalize(vN), V=normalize(cameraPosition-vW); float n=abs(dot(N,V)), b=pow(1.-n,2.2), t=vU.y; vec3 c=mix(vec3(1.,.50,.13),vec3(1.,.80,.42),exp(-abs(t-.42)*5.))*uTein; float r=smoothstep(.90,.99,n)*0.+smoothstep(.02,.0,abs(fract(atan(N.z,N.x)*.159+.62)-.5)-.035)*.10; gl_FragColor=vec4(c*uEcl*(.05+.13*exp(-abs(t-.42)*3.2)+.34*b)+r*vec3(1.,.95,.85)*(.3+uEcl*.4),1.); }` };
  const verreClair = (mat, defs = {}) => new THREE.ShaderMaterial({ uniforms: { uTein: mat.uniforms.uTein, uEcl: mat.uniforms.uEcl }, vertexShader: VERRE.v, fragmentShader: VERRE.f, defines: defs, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  const v2 = (x = 0, y = 0) => new THREE.Vector2(x, y), v3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), v4 = (x = 0, y = 0, z = 0, w = 0) => new THREE.Vector4(x, y, z, w);
  const commun = {
    uTex: { value: null }, uRel: { value: null }, uT: { value: 0 }, uGueule: { value: 1e4 }, uFogC: { value: v3(.010, .013, .026) }, uFogD: { value: .035 }, uAmb: { value: v3(.035, .042, .07) }, uLune: { value: v3(.42, .55, .95) }, uLuneD: { value: v3(.74, .55, -.38).normalize() },
    uFace: { value: v3() }, uFaceD: { value: v3(1, .06, 0) }, uSP: { value: [v3(), v3(), v3(), v3()] }, uSD: { value: [v3(0, 0, -1), v3(0, 0, -1), v3(0, 0, -1), v3(0, 0, -1)] }, uSC: { value: [v3(), v3(), v3(), v3()] }, uPP: { value: [v3(), v3(), v3()] }, uPC: { value: [v3(), v3(), v3()] }, uExpo: { value: 1 }, uCam: { value: v3() }, uNoir: { value: 0 },
    uAval: { value: 0 }, uOmb0: { value: null }, uOmb1: { value: null }, uOmbM: { value: [new THREE.Matrix4(), new THREE.Matrix4()] }, uOmbK: { value: v2(0, 0) }, uPrises: { value: 5 }, uRelief: { value: 1 }, uReflet: { value: 1 }
  };
  const NLP = 6; // lampes qui se reflètent, les plus proches d'abord
  const parVoiture = () => ({ uLamp: { value: 1 }, uLampC: { value: v3(1, .74, .43) }, uWin: { value: v4(0, 1, 0, .5) }, uWinY: { value: v2(.95, 1.95) }, uSt: { value: new Float32Array(16) }, uS0: { value: 0 }, uLP: { value: Array.from({ length: NLP }, () => v4()) } });
  // Tons du film, et un grain infime contre les paliers de couleur
  const TON = `vec3 ton(vec3 c, vec2 p, float expo, float t){ c*=expo; c=clamp(c*(2.51*c+.03)/(c*(2.43*c+.59)+.14),0.,1.); c=pow(c,vec3(.4545)); float n=fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); return c+(n-.5)*.0075; }`;
  // Tout ce qui approche de la gueule se tord, vrille et s'étire vers elle
  const AVALE = `uniform float uGueule,uAval,uT; vec3 avale(vec3 w){ float a=uGueule-w.z; if(uAval<=0.||a>6.5) return w; float k=clamp(1.-a/6.5,0.,1.); k=k*k*(3.-2.*k)*uAval; float n=sin(w.z*5.1+w.x*7.3)*.5+sin(w.y*9.7-w.z*3.3)*.5; vec2 c=vec2(0.,1.32), d=w.xy-c; float an=k*k*.95+n*.20*k; d=mat2(cos(an),sin(an),-sin(an),cos(an))*d; d*=1.-.34*k*k+n*.09*k; w.xy=c+d; w.z+=k*k*(1.+n*.55)+sin(uT*43.+w.y*8.)*.035*k; return w; }`;
  // Ombre portée : des prises en spirale tournées à chaque point ; ombre1 n'en fait qu'une
  const OMBRE = `uniform sampler2D uOmb0,uOmb1; uniform mat4 uOmbM[2]; uniform vec2 uOmbK; uniform int uPrises;
  float ombre1(sampler2D s, mat4 m, vec3 p){ vec4 q=m*vec4(p,1.); if(q.w<=.02) return 1.; vec3 c=q.xyz/q.w*.5+.5; if(c.x<=.002||c.x>=.998||c.y<=.002||c.y>=.998||c.z>=1.) return 1.; return step(c.z,texture(s,c.xy).r); }
  float ombre(sampler2D s, mat4 m, vec3 p, float n, float r){ vec4 q=m*vec4(p,1.); if(q.w<=.02) return 1.; vec3 c=q.xyz/q.w*.5+.5; if(c.x<=.002||c.x>=.998||c.y<=.002||c.y>=.998||c.z>=1.) return 1.; float a=n*6.2832, k=0., N=float(uPrises); vec2 u=vec2(cos(a),sin(a)); for(int i=0;i<12;i++){ if(i>=uPrises) break; k+=step(c.z,texture(s,c.xy+u*r*sqrt((float(i)+.5)/N)).r); u=mat2(-.7374,.6755,-.6755,-.7374)*u; } return k/N; }`;
  const VERT = `attribute vec3 teinte,ldir; attribute vec4 data; attribute vec2 ext; uniform float uS0; ${AVALE} varying vec3 vW,vL,vN,vC,vLd; varying vec2 vUv,vE; varying vec4 vD;
  #ifdef STORE
    uniform float uSt[16]; uniform vec2 uWinY;
  #endif
  void main(){ vec3 p=position;
  #ifdef STORE
    float st=uSt[int(ext.x+.5)]; p.y = mix(uWinY.y-.03, position.y, max(.04,st));
  #endif
    vec4 w=modelMatrix*vec4(p,1.); vL=vec3(w.xy,w.z+uS0); float sw=fract(data.x+.0005); if(sw>.004){ float h=sw*3.33; w.x+=h*(.075*sin(uT*1.15+w.z*.12)+.03*sin(uT*3.1+w.z*1.7)); w.z+=h*.03*sin(uT*2.3+w.x*2.); }
  #ifndef MAIN
    w.xyz=avale(w.xyz);
  #endif
    vW=w.xyz; vN=mat3(modelMatrix)*normal; vUv=uv; vC=teinte; vD=data; vE=ext; vLd=ldir;
  #ifdef STORE
    vE=vec2(0.,1.); vLd=vec3(0.);
  #endif
    gl_Position=projectionMatrix*viewMatrix*w;
  #ifdef MAIN
    gl_Position.z=mix(-gl_Position.w,gl_Position.z,.08); // tenu en main : jamais coupé par un mur
  #endif
  }`;
  const FRAG = `precision highp float; precision highp sampler2DArray; uniform sampler2DArray uTex,uRel; uniform float uT,uGueule,uFogD,uLamp,uExpo,uSt[16],uNoir,uRelief,uReflet; uniform vec3 uFogC,uAmb,uLune,uLuneD,uFace,uFaceD,uCam,uLampC,uSP[4],uSD[4],uSC[4],uPP[3],uPC[3]; uniform vec4 uWin,uLP[${NLP}]; uniform vec2 uWinY;
  #ifdef DYN
    uniform vec4 uObj; uniform float uEcl; uniform vec3 uTein;
  #endif
  ${OMBRE}
  varying vec3 vW,vL,vN,vC,vLd; varying vec2 vUv,vE; varying vec4 vD; ${TON}
  float fenetre(vec3 p, vec3 d){ if(uWin.z<0.) return 1.; if(uWin.z==0.) return 0.; float sx=d.x>0.?1.:-1.; float t=(sx*${W.toFixed(2)}-p.x)/d.x; if(t<0.) return 0.; vec3 q=p+d*t; float s=-q.z, k=floor((s-uWin.x)/uWin.y+.5); if(k<0.||k>=uWin.z) return 0.;
    float u=abs(s-uWin.x-k*uWin.y), so=.015+.03*t; int ki=int(k); float st=uSt[sx>0.?ki:ki+8]; float h=mix(uWinY.y,uWinY.x,st), hb=mix(uWinY.x,uWinY.y,.7);
    return smoothstep(uWin.w+so,uWin.w-so,u)*smoothstep(uWinY.x-so,uWinY.x+so,q.y)*smoothstep(h+so,h-so,q.y)*(st>.96?0.:1.)*(.25+.75*smoothstep(.012,.02+so,abs(q.y-hb))); }
  float eclat(vec3 N, vec3 h, float g){ float s=exp2(2.2+8.*g); return pow(max(dot(N,h),0.),s)*min((s+6.)*.014,4.5)*g; }
  // Ce que renvoie une surface polie : les lampes, les fenêtres, et la pénombre de la voiture
  vec3 reflet(vec3 p, vec3 R, float g, float b0){ vec3 e=uLampC*uLamp*b0*mix(.04,.46,smoothstep(-.7,.9,R.y)); float ro=mix(.30,.0042,sqrt(g)); for(int i=0;i<${NLP};i++){ if(uLP[i].w<=0.) break; vec3 d=uLP[i].xyz-p; float b=dot(d,R); if(b<=.02) continue; float a=max(dot(d,d)-b*b,0.)/(b*b); e+=uLampC*uLamp*uLP[i].w*(exp(-a/ro)*mix(.3,4.2,g)+exp(-a/(ro*8.+.04))*.16*g); } return e+uLune*(.30*g)*fenetre(p,R); }
  void main(){ if(vW.z>uGueule) discard; vec3 N=normalize(vN); if(!gl_FrontFacing) N=-N; vec3 G=N, V=uCam-vW; float dist=length(V); V/=dist; float lay=floor(vD.x+.5), ao=vD.z, gl=.5; vec2 uv=vUv;
    if(uRelief>0.){ vec3 p1=dFdx(vW), p2=dFdy(vW), q1=cross(p2,G), q2=cross(G,p1); vec2 t1=dFdx(vUv), t2=dFdy(vUv); vec3 Tg=q1*t1.x+q2*t2.x, Bt=q1*t1.y+q2*t2.y; float m=max(dot(Tg,Tg),dot(Bt,Bt)); // repère de la matière, déduit de l'écran
      if(m>0.){ float im=inversesqrt(m); Tg*=im; Bt*=im; vec4 r=texture(uRel,vec3(uv,lay));
        if(uRelief>1.5&&dist<5.){ float nz=max(abs(dot(V,G)),.38), de=sqrt((dot(t1,t1)+dot(t2,t2))/max(dot(p1,p1)+dot(p2,p2),1e-12)); uv+=vec2(dot(V,Tg),dot(V,Bt))/nz*(r.a-.62)*.055*smoothstep(.10,.34,abs(dot(V,G)))*de*smoothstep(5.,3.,dist); r=texture(uRel,vec3(uv,lay)); }
        vec2 n=r.xy*2.-1.; N=normalize(Tg*n.x+Bt*n.y+G*max(sqrt(max(1.-dot(n,n),0.)),.2)); gl=r.z; } }
    vec3 tx=texture(uTex,vec3(uv,lay)).rgb, alb=vC*tx*tx; float met=lay==${T.laiton.toFixed(1)}?1.:0.; gl=clamp(gl*mix(.45,1.,clamp(vE.x,0.,1.))+.16*clamp(vE.x-1.,0.,1.),0.,.97);
    float gr=fract(52.9829189*fract(dot(gl_FragCoord.xy+fract(uT*7.13)*61.,vec2(.06711056,.00583715)))), nv=max(dot(N,V),0.), fr=pow(1.-nv,5.);
    vec3 L=uAmb*(.7+.3*N.y)*ao, sp=vec3(0.), lc=uLampC*uLamp;
  #ifdef DYN
    vec3 ld=uObj.xyz; float dd=.85, lb=uObj.w*.8, ll=uObj.w*(.36+.64*max(dot(N,ld),0.));
  #else
    float dd=length(vLd), lb=vD.y; vec3 ld=dd>.02?vLd/dd:G; float ll=lb*mix(1.,(max(dot(N,ld),0.)+.16)/(max(dot(G,ld),0.)+.16),min(dd,1.));
  #endif
    L+=lc*ll*(.5+.5*ao); sp+=lc*lb*dd*eclat(N,normalize(ld+V),gl); float ml=dot(N,uLuneD); if(ml>0.&&vE.y>.02){ float f=fenetre(vL,uLuneD)*vE.y; L+=uLune*ml*f; sp+=uLune*f*eclat(N,normalize(uLuneD+V),gl); } float fl=dot(N,uFaceD); if(uFace.r>0.&&fl>0.) L+=uFace*fl*fenetre(vL,uFaceD);
    for(int i=0;i<4;i++){ vec3 c=uSC[i]; if(c.g<=0.) continue; vec3 d=uSP[i]-vW; float r=length(d); d/=r; float a=dot(-d,uSD[i]), f=smoothstep(.74,.985,a); f=(f*f*.85+.15*smoothstep(.5,.9,a))/(1.+.13*r*r)*(r*r/(r*r+.75)); float nl=max(dot(N,d),0.);
  #ifndef MAIN
      if(f>.0006){ vec3 pb=vW+G*(.018+.004*r)+d*.02; if(i==0&&uOmbK.x>0.) f*=mix(1.,ombre(uOmb0,uOmbM[0],pb,gr,uOmbK.x),.94); else if(i==3&&uOmbK.y>0.) f*=mix(1.,ombre(uOmb1,uOmbM[1],pb,gr,uOmbK.y),.97); }
  #endif
      L+=c*f*(nl*.88+.12)*(.45+.55*ao); if(nl>0.) sp+=c*f*eclat(N,normalize(d+V),gl); }
    for(int i=0;i<3;i++){ vec3 c=uPC[i]; if(c.r+c.g<=0.) continue; vec3 d=uPP[i]-vW; float r2=dot(d,d); d/=sqrt(r2); float f=1./(1.+.55*r2), nl=max(dot(N,d),0.); L+=c*f*(nl*.8+.2)*ao; if(nl>0.) sp+=c*f*eclat(N,normalize(d+V),gl); }
    if(lay>=${T.tapis.toFixed(1)}) L*=1.+pow(1.-nv,2.6)*.75; // duvet des étoffes, à contre-jour
    vec3 col=alb*L*(1.-met*.55)+sp*mix(vec3(1.),alb*2.2,met); if(uReflet>0.&&gl>.22) col+=reflet(vL,reflect(-V,N),gl,lb)*mix(vec3(.04+.96*fr*gl)*gl,min(alb*1.5+.05,1.),met)*(.3+.7*ao);
    float e=vD.w; if(e>0.) e*=.5+.75*nv; // un globe allumé est plus vif en son cœur
  #ifdef DYN
    col+=alb*(e>0.?e*uEcl*uTein:vec3(-e));
  #else
    col+=alb*(e>0.?e*uLamp:-e);
  #endif
    col=mix(col,uFogC,1.-exp(-dist*uFogD)); gl_FragColor=vec4(ton(col,gl_FragCoord.xy,uExpo,uT),1.); }`;
  const materiau = (u, defs = {}, o = {}) => new THREE.ShaderMaterial({ uniforms: { ...commun, ...u }, vertexShader: VERT, fragmentShader: FRAG, defines: defs, side: THREE.FrontSide, ...o });
  const dynamique = (u, o = {}, defs = {}) => materiau({ ...(u || parVoiture()), uObj: { value: v4(0, 1, 0, .4) }, uEcl: { value: 1 }, uTein: { value: v3(1, 1, 1) } }, { DYN: 1, ...defs }, o);
  // Range dans u les lampes allumées les plus proches de s (position dans la voiture)
  function lampesProches(u, lampes, s) { const L = u.uLP.value, q = lampes.filter(l => l.i > 0).sort((a, b) => Math.abs(a.s - s) - Math.abs(b.s - s)); for (let k = 0; k < NLP; k++) q[k] ? L[k].set(q[k].x, q[k].y - .06, -q[k].s, Math.min(1.2, .45 + q[k].i * .5)) : L[k].set(0, 0, 0, 0); }

  // Halos et faisceaux : additifs, pour donner de l'air à la lumière
  const HALO = { v: `attribute vec4 centre; attribute vec4 lueur; uniform float uLamp; varying vec2 vP; varying vec3 vC; uniform float uGueule; void main(){ vP=position.xy; vec4 w=modelMatrix*vec4(centre.xyz,1.); float k=lueur.w>0.?lueur.w*uLamp:-lueur.w; if(w.z>uGueule) k=0.; vec4 q=viewMatrix*w; float d=length(q.xyz); vC=lueur.rgb*k*smoothstep(.2,1.4,d); q.xy+=position.xy*centre.w; q.xyz*=1.-.12/max(d,.5); gl_Position=projectionMatrix*q; }`, f: `precision highp float; varying vec2 vP; varying vec3 vC; void main(){ float r=length(vP); float a=max(0.,1.-r); a=a*a*a*.5+pow(max(0.,1.-r*3.2),2.)*.55; gl_FragColor=vec4(vC*a,1.); }` };
  function halos(liste, uLamp, uGueule = commun.uGueule) {
    if (!liste.length) return null; const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
    g.setAttribute('centre', new THREE.InstancedBufferAttribute(new Float32Array(liste.flatMap(h => h.slice(0, 4))), 4)); g.setAttribute('lueur', new THREE.InstancedBufferAttribute(new Float32Array(liste.flatMap(h => h.slice(4, 8))), 4)); g.instanceCount = liste.length;
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: { uLamp, uGueule }, vertexShader: HALO.v, fragmentShader: HALO.f, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); m.frustumCulled = false; m.renderOrder = 5; return m;
  }
  // Un dégradé de matières toutes prêtes : (0..1) → matière
  const degrade = (coul, n, o) => { const C = coul.map(c => new THREE.Color(c)), T = Array.from({ length: n + 1 }, (_, i) => { const t = i / n * (C.length - 1), k = Math.min(C.length - 2, t | 0); return { t: 'blanc', ...o, c: '#' + C[k].clone().lerp(C[k + 1], t - k).getHexString() }; }); return t => T[Math.max(0, Math.min(n, Math.round(t * n)))]; };
  return { degrade, forme, devant, verreClair, casePancarte, couchePancarte, T, W, H, lin, textures, arrondi, Geo, cuire, commun, parVoiture, lampesProches, materiau, dynamique, halos, TON, AVALE, OMBRE, TITRE, TEXTE, v2, v3, v4 };
})();
