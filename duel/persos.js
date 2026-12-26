// Les personnages : têtes, corps, accessoires, couleurs de tenue et danses de victoire.
// Les listes servent au jeu (choix dans la loge). PERSOS(k) fabrique les modèles 3D avec les outils du plateau, voir set.js.
const AVATARS = ['Renard', 'Robot', 'Alien', 'Pirate', 'Astronaute', 'Chat', 'Magicien', 'Panda', 'Grenouille', 'Lapin', 'Dinosaure', 'Fantôme', 'Licorne', 'Vampire', 'Requin', 'Canard'];
// Nom, couleur, version claire (projecteurs), puis deux tons pour l'écran géant
const TEINTES = [
  ['Or', '#ffc21a', '#ffd166', '#f0a800', '#a35d00'], ['Turquoise', '#19c5bb', '#5ff0e6', '#19a59d', '#0b5d5a'], ['Rouge', '#ff5a4d', '#ff9a8f', '#e2303f', '#7d1424'],
  ['Bleu', '#4a9bff', '#9cc8ff', '#2a74e0', '#10346f'], ['Violet', '#ab7bff', '#cfb2ff', '#7f43e6', '#3a1a7d'], ['Vert', '#5fd35f', '#a8f2a2', '#2f9d3f', '#125222'],
  ['Rose', '#ff7ec4', '#ffb5de', '#e0479b', '#7a1a50'], ['Orange', '#ff8f2e', '#ffbc80', '#e46a10', '#7d3404'], ['Crème', '#f6e8cf', '#fff6e6', '#b39b78', '#574633'], ['Citron', '#cdea3c', '#e6ff8a', '#93ad10', '#46540a']
];
const PROCHES = [[0, 7], [0, 9], [2, 7], [5, 9], [2, 6], [0, 8], [8, 9]]; // trop faciles à confondre d'un camp à l'autre
const jure = (a, b) => a === b || PROCHES.some(p => p.includes(a) && p.includes(b));
const teinteLibre = (c, o) => jure(c, o) ? [1, 0, 4, 3, 5, 6, 2].find(x => !jure(x, o)) : c; // la couleur voulue, ou une autre si elle ressemble trop à celle de l'adversaire
const CHAPEAUX = ['Aucun', 'Haut-de-forme', 'Couronne', 'Casquette', 'Cow-boy', 'Bonnet', 'Béret', 'Chapeau de fête', 'Toque de chef', 'Casque audio', 'Auréole', 'Bonnet de Noël'];
const LUNETTES = ['Aucune', 'Rondes', 'Soleil', 'Cœurs', 'Étoiles', 'Monocle', 'Cinéma 3D', 'Masque'];
const MOUSTACHES = ['Aucune', 'En guidon', 'Épaisse', 'Fine', 'Bouc', 'Barbe', 'Barbe blanche'];
const DANSES = ['Le L sur le front', 'Sauts de joie', 'Le disco', 'Le robot', 'La toupie', 'Le cancan', 'Les gros bras', 'La révérence'];

const PERSOS = k => {
  const { T, M, C, glow, mesh, paint, rbox } = k, S = (r, a = 28, b = 22) => new T.SphereGeometry(r, a, b), cone = (r, l, n = 18) => new T.ConeGeometry(r, l, n), cyl = (a, b, h, n = 24, o = false) => new T.CylinderGeometry(a, b, h, n, 1, o);
  const oval = (m, sx, sy, sz, x, y, z, p, n = 20) => { const o = mesh(S(1, n, Math.round(n * .75)), m, x, y, z, p); o.scale.set(sx, sy, sz); return o; };
  const dark = (h, v) => '#' + new T.Color(h).multiplyScalar(v).getHexString();

  /* ---------- visages ---------- */
  const E = (g, c, ...a) => { g.fillStyle = c; a.forEach(([x, y, rx, ry = rx, rot = 0]) => { g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, 7); g.fill(); }); };
  const tri = (g, c, ...a) => { g.fillStyle = c; a.forEach(p => { g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(p[2], p[3]); g.lineTo(p[4], p[5]); g.closePath(); g.fill(); }); };
  const lines = (g, c, w, ...a) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; a.forEach(p => { g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.stroke(); }); };
  const STY = [
    { ink: '#2a0a14', base(g) { E(g, '#fff2e0', [78, 168, 62, 56, .3], [178, 168, 62, 56, -.3]); E(g, '#2a0a14', [128, 128, 15, 11]); } },
    { ink: '#5ff2ff', led: 1 },
    { ink: '#10160c', big: 1 },
    { ink: '#2a0a14', patch: 1, base(g) { E(g, '#4a2413', [128, 206, 108, 66]); E(g, '#e9b08a', [128, 150, 44, 26]); } },
    { ink: '#2a0a14' },
    { ink: '#1b1420', white: '#ffe27a', mouth: '#f3eef6', base(g) { for (const s of [-1, 1]) for (const y of [-12, 4, 20]) lines(g, '#e9e4ee', 4, [128 + s * 44, 140 + y * .4, 128 + s * 112, 132 + y * 1.3]); tri(g, '#ff9fa8', [114, 122, 142, 122, 128, 138]); } },
    { ink: '#2a0a14', base(g) { E(g, '#f7f3ee', [128, 224, 112, 80], [90, 148, 44, 14, -.2], [166, 148, 44, 14, .2]); lines(g, '#f7f3ee', 10, [58, 62, 104, 56], [152, 56, 198, 62]); } },
    { ink: '#14141a', white: '#fff', base(g) { E(g, '#1d1d24', [80, 96, 34, 42, .5], [176, 96, 34, 42, -.5], [128, 130, 14, 10]); } },
    { ink: '#16240f', bulb: 1, wide: 1.55, base(g) { E(g, '#dff2a4', [128, 206, 124, 74]); E(g, '#2c5a1c', [114, 112, 5, 7], [142, 112, 5, 7]); E(g, '#ff9a7a90', [46, 150, 20, 15], [210, 150, 20, 15]); } },
    { ink: '#3a2230', base(g) { E(g, '#ffffff', [100, 168, 42, 36], [156, 168, 42, 36]); E(g, '#ffb3bf80', [48, 138, 20, 15], [208, 138, 20, 15]); g.fillStyle = '#fff'; g.strokeStyle = '#c9bcc4'; g.lineWidth = 3; g.fillRect(114, 164, 28, 28); g.strokeRect(114, 164, 14, 28); g.strokeRect(128, 164, 14, 28); E(g, '#ff8fa3', [128, 130, 14, 10]); } },
    { ink: '#12281f', white: '#fff7d0', wide: 1.25, base(g) { E(g, '#d3f2b0', [128, 190, 104, 60]); E(g, '#1f5c46', [112, 134, 5, 7], [144, 134, 5, 7]); E(g, '#2a8765', [44, 40, 12], [214, 52, 9], [196, 26, 7], [66, 20, 7]); tri(g, '#fff', [92, 164, 106, 168, 98, 184], [150, 168, 164, 164, 158, 184]); } },
    { ink: '#2a2550', tall: 1, wide: .7, base(g) { E(g, '#ff9ecb80', [52, 142, 20, 15], [204, 142, 20, 15]); } },
    { ink: '#4a2a5a', base(g) { E(g, '#ffd3ea', [128, 186, 82, 52]); E(g, '#d987b4', [112, 136, 5, 6], [144, 136, 5, 6]); E(g, '#ff9ecb70', [44, 138, 18, 14], [212, 138, 18, 14]); lines(g, '#4a2a5a', 6, [60, 76, 48, 66], [66, 68, 56, 54], [196, 76, 208, 66], [190, 68, 200, 54]); } },
    { ink: '#8a1226', white: '#fff', mouth: '#4a0c1c', base(g) { E(g, '#c7a8cc90', [82, 104, 34, 28], [174, 104, 34, 28]); g.fillStyle = '#1b1420'; g.beginPath(); g.moveTo(0, 0); g.lineTo(256, 0); g.lineTo(256, 58); g.quadraticCurveTo(186, 10, 128, 60); g.quadraticCurveTo(70, 10, 0, 58); g.fill(); lines(g, '#1b1420', 9, [56, 62, 102, 72], [200, 62, 154, 72]); tri(g, '#fff', [102, 162, 116, 166, 108, 186], [140, 166, 154, 162, 148, 186]); } },
    { ink: '#14202c', white: '#fff', wide: 1.4, base(g) { E(g, '#f2f6fa', [128, 214, 126, 84]); lines(g, '#4a6785', 6, [16, 96, 24, 116, 16, 136], [32, 92, 41, 114, 32, 136], [240, 96, 232, 116, 240, 136], [224, 92, 215, 114, 224, 136]); for (let i = 0; i < 7; i++) tri(g, '#fff', [80 + i * 14, 164, 94 + i * 14, 164, 87 + i * 14, 180]); lines(g, '#8fa6bb', 2.5, [80, 164, 87, 180, 94, 164, 101, 180, 108, 164, 115, 180, 122, 164, 129, 180, 136, 164, 143, 180, 150, 164, 157, 180, 164, 164, 171, 180, 178, 164]); } },
    { ink: '#2a1a08', beak: 1, base(g) { E(g, '#ff8f3a70', [48, 142, 20, 15], [208, 142, 20, 15]); } }
  ];
  const HOST = { ink: '#2a0a14', tv: 1 };
  function drawFace(p, s, mood, shut, talk, q) {
    const { g } = p; g.clearRect(0, 0, 256, 224);
    if (s.led || s.tv) { g.fillStyle = s.led ? '#101a2b' : '#fff3cf'; g.fillRect(0, 0, 256, 224); if (s.tv) { g.fillStyle = '#0000000d'; for (let y = 0; y < 224; y += 8) g.fillRect(0, y, 256, 3); } }
    s.base?.(g);
    const pen = g => { g.strokeStyle = g.fillStyle = s.ink; g.lineCap = 'round'; g.lineJoin = 'round'; g.lineWidth = 11; };
    const eye = (g, x, y, k) => {
      pen(g);
      if (s.patch && k === 0) { g.fillStyle = '#17121a'; g.beginPath(); g.ellipse(x, y, 30, 25, 0, 0, 7); g.fill(); g.lineWidth = 7; g.strokeStyle = '#17121a'; g.beginPath(); g.moveTo(x - 50, y - 40); g.lineTo(x + 70, y - 34); g.stroke(); return; }
      g.beginPath();
      if (shut && mood !== 'ok' && mood !== 'no') { g.moveTo(x - 16, y); g.lineTo(x + 16, y); g.stroke(); return; }
      if (mood === 'ok') { g.strokeStyle = s.bulb ? s.ink : s.white || s.ink; if (s.white && !s.bulb && s.white === '#fff' && s !== STY[7]) g.strokeStyle = s.ink; g.arc(x, y + 10, 19, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); return; }
      if (mood === 'no') { g.strokeStyle = s.white && [STY[5], STY[7]].includes(s) ? s.white : s.ink; g.moveTo(x - 15, y - 13); g.lineTo(x + 15, y + 13); g.moveTo(x + 15, y - 13); g.lineTo(x - 15, y + 13); g.stroke(); return; }
      const r = s.big ? 30 : s.tall ? 27 : 17, ox = mood === 'think' ? 8 : 0, oy = mood === 'think' ? -9 : 0, still = s.big || s.tall;
      if (s.white) { g.fillStyle = s.white; g.ellipse(x, y, 24, 24, 0, 0, 7); g.fill(); g.fillStyle = s.ink; g.beginPath(); g.ellipse(x + ox, y + oy, 11, 15, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x + ox + 4, y + oy - 6, 4, 0, 7); g.fill(); g.fillStyle = s.ink; }
      else if (s.led) { g.fillRect(x - 17 + ox, y - 20 + oy, 34, mood === 'done' ? 20 : 40); }
      else { g.ellipse(x + (still ? 0 : ox), y + (still ? 0 : oy), s.big ? 25 : s.tall ? 17 : 15, r + 2, s.big ? (k ? -.35 : .35) : 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x + ox + 5, y + oy - 8, s.big ? 8 : 5, 0, 7); g.fill(); g.fillStyle = s.ink; }
      if (mood === 'done' && !s.led) { g.lineWidth = 9; g.beginPath(); g.moveTo(x - 24, y - 20 + (k ? -6 : 6)); g.lineTo(x + 24, y - 20 + (k ? 6 : -6)); g.stroke(); }
    };
    if (s.bulb && q) { const e = q.g; e.setTransform(1, 0, 0, 1, 0, 0); e.fillStyle = '#fffbe6'; e.fillRect(0, 0, 128, 128); e.translate(64, 64); e.scale(1.75, 1.75); eye(e, 0, 0, 1); q.t.needsUpdate = true; } else [82, 174].forEach((x, k) => eye(g, x, 92, k));
    if (!s.beak) {
      const my = 158; g.save(); g.translate(128, my); g.scale(s.wide || 1, 1); g.translate(-128, -my); pen(g); g.strokeStyle = g.fillStyle = s.mouth || s.ink; g.lineWidth = 9; g.beginPath();
      if (talk > .12) { g.ellipse(128, my, 24, 6 + talk * 20, 0, 0, 7); g.fill(); g.fillStyle = '#e2303f'; g.beginPath(); g.ellipse(128, my + talk * 10, 14, talk * 9, 0, 0, 7); g.fill(); }
      else if (mood === 'ok') { g.moveTo(90, my - 8); g.quadraticCurveTo(128, my + 52, 166, my - 8); g.closePath(); g.fill(); if (!s.led) { g.fillStyle = '#e2303f'; g.beginPath(); g.ellipse(128, my + 12, 18, 8, 0, 0, 7); g.fill(); } }
      else if (mood === 'no') { g.moveTo(98, my + 14); g.quadraticCurveTo(128, my - 14, 158, my + 14); g.stroke(); }
      else if (mood === 'think') { g.moveTo(114, my); g.lineTo(148, my - 5); g.stroke(); }
      else if (mood === 'done') { g.moveTo(100, my - 2); g.quadraticCurveTo(134, my + 20, 160, my - 10); g.stroke(); }
      else { g.moveTo(100, my - 4); g.quadraticCurveTo(128, my + 18, 156, my - 4); g.stroke(); }
      g.restore();
    }
    p.t.needsUpdate = true;
  }
  function faceOn(r) { // calotte qui épouse l'avant de la tête
    const p = paint(256, 224), g = new T.SphereGeometry(r, 22, 18, Math.PI / 2 - .82, 1.64, Math.PI / 2 - .7, 1.44);
    return { p, m: new T.Mesh(g, new T.MeshStandardMaterial({ map: p.t, transparent: true, roughness: .6 })) };
  }
  function screenOn(w, h) { const p = paint(256, 224); return { p, m: new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: p.t })) }; }

  /* ---------- têtes ---------- */
  const PEAU = ['#ee7a2d', '#a9bccd', '#8bd156', '#e9b08a', '#f0c19c', '#4b4757', '#f0c9a8', '#fbfaf6', '#6cc24a', '#efe8e2', '#3fae85', '#f5f7ff', '#fff1fa', '#e9e0ee', '#6c93b8', '#ffd447'];
  const TOP = [.68, .82, .86, .52, .62, .68, 1.24, .56, .56, 1.12, .7, .62, .86, .52, .82, .66]; // haut de la tête, oreilles comprises : pour cadrer les portraits
  const MANE = ['#ff7ec4', '#b48bff', '#6fd6ff', '#ffe27a'];
  function headOf(av) { // h : la tête, f : le visage, own : ce qu'un chapeau remplace, sway : ce qui se balance
    const h = new T.Group(), own = new T.Group(), sway = [], col = PEAU[av]; h.add(own); let f;
    if (av === 1) {
      mesh(rbox(.94, .8, .74, .16), M(col, { metalness: .4, roughness: .35 }), 0, 0, 0, h);
      f = screenOn(.74, .58); f.m.position.z = .376; h.add(f.m);
      const an = new T.Group(); an.position.y = .39; own.add(an); mesh(cyl(.025, .025, .3, 8), M('#5b6b7a'), 0, .14, 0, an); mesh(S(.08), glow('#ff5040', 1.4), 0, .31, 0, an); sway.push([an, 'z', 0, .1]);
      for (const s of [-1, 1]) mesh(cyl(.13, .13, .12, 16), M('#e2303f'), s * .51, 0, 0, h).rotation.z = Math.PI / 2;
    } else {
      const r = av === 4 ? .38 : .46; mesh(S(r), M(col, av === 11 ? { emissive: C('#8f9dff'), emissiveIntensity: .16 } : {}), 0, 0, 0, h);
      f = faceOn(av === 11 ? .494 : r * 1.012); h.add(f.m);
      if (av === 2) h.scale.set(1, 1.14, 1); if (av === 8) h.scale.set(1.08, .92, 1);
    }
    for (const s of [-1, 1]) {
      if (av === 0 || av === 5) { const e = new T.Group(); e.position.set(s * .27, .45, -.02); e.rotation.z = -s * .35; h.add(e); mesh(cone(.18, .38), M(col), 0, 0, 0, e); mesh(cone(.1, .24), M(av ? '#ff9fa8' : '#4a1c10'), 0, -.02, .095, e); }
      if (av === 7) mesh(S(.16), M('#1d1d24'), s * .35, .37, -.02, h);
      if (av === 2) { const a = new T.Group(); a.position.set(s * .12, .41, 0); a.rotation.z = -s * .4; h.add(a); mesh(cyl(.02, .02, .3, 8), M(col), 0, .15, 0, a); mesh(S(.075), glow('#d8ff5a', .9), 0, .32, 0, a); sway.push([a, 'z', -s * .4, .12]); }
      if (av === 8) { mesh(S(.175), M(col), s * .23, .35, .1, h); const g = new T.SphereGeometry(.18, 18, 14, Math.PI / 2 - .86, 1.72, Math.PI / 2 - .86, 1.72); f.q = f.q || paint(128, 128); const m = mesh(g, new T.MeshStandardMaterial({ map: f.q.t, roughness: .35 }), s * .23, .36, .1, h); m.rotation.y = s * .1; }
      if (av === 9) { const a = new T.Group(); a.position.set(s * .17, .36, -.05); a.rotation.z = -s * .13; h.add(a); if (s < 0) { oval(M(col), .105, .4, .07, 0, .36, 0, a); oval(M('#ffb3bf'), .06, .3, .04, 0, .36, .045, a); } else { oval(M(col), .105, .25, .07, 0, .2, 0, a); oval(M('#ffb3bf'), .06, .18, .04, 0, .2, .045, a); const b = new T.Group(); b.position.set(0, .4, 0); b.rotation.z = -2; a.add(b); oval(M(col), .1, .22, .07, 0, .15, 0, b); } sway.push([a, 'x', 0, .1]); }
      if (av === 12) { const e = new T.Group(); e.position.set(s * .28, .43, -.02); e.rotation.z = -s * .4; h.add(e); mesh(cone(.1, .26), M(col), 0, 0, 0, e); mesh(cone(.055, .17), M('#ff9ecb'), 0, -.01, .055, e); }
      if (av === 13) { const e = mesh(cone(.1, .3), M(col), s * .5, .05, -.02, h); e.rotation.z = -s * 1.05; e.scale.z = .45; }
      if (av === 14) { const e = oval(M(col), .2, .05, .1, s * .5, -.2, -.04, h); e.rotation.z = s * .5; }
    }
    if (av === 3) { const b = mesh(new T.SphereGeometry(.485, 28, 14, 0, 7, 0, 1.12), M('#c8202f'), 0, .02, -.01, h); b.rotation.x = -.16; const n = mesh(S(.08), M('#c8202f'), .46, .12, -.18, h); n.scale.set(1, .8, .8); mesh(new T.TorusGeometry(.06, .016, 8, 18), M('#ffc21a', { metalness: .7, roughness: .3 }), -.47, -.12, .02, h); }
    if (av === 4) { const g = new T.SphereGeometry(.58, 32, 20, 0, Math.PI * 2, .85, Math.PI - .85); g.rotateX(Math.PI / 2); mesh(g, M('#f4f5f8', { side: T.DoubleSide, roughness: .35 }), 0, 0, 0, h); mesh(new T.TorusGeometry(.436, .05, 12, 40), M('#ffc21a', { roughness: .35 }), 0, 0, .383, h); mesh(new T.TorusGeometry(.4, .08, 12, 36), M('#c9ced8'), 0, -.46, 0, h).rotation.x = Math.PI / 2; for (const s of [-1, 1]) mesh(S(.1), M('#e2303f'), s * .58, 0, 0, h); }
    if (av === 6) { mesh(cyl(.66, .66, .04, 32), M('#4d35a0'), 0, .24, 0, own).rotation.x = -.1; mesh(cone(.42, .98), M('#5a40b8'), 0, .72, -.06, own).rotation.x = -.12; mesh(cyl(.4, .425, .1, 28), M('#ffc21a'), 0, .31, -.01, own).rotation.x = -.1; mesh(new T.OctahedronGeometry(.09), glow('#ffe27a', 1), .12, .72, .24, own); }
    if (av === 10) for (let i = 0; i < 7; i++) { const a = -.5 + i * .36, l = [.13, .2, .25, .26, .22, .17, .12][i], c = mesh(cone(.1, l, 12), M('#ff9f3a'), 0, Math.cos(a) * (.44 + l / 2), -Math.sin(a) * (.44 + l / 2), i < 4 ? own : h); c.rotation.x = -a; c.scale.x = .5; }
    if (av === 11) { const g = new T.LatheGeometry([[.05, .46], [.2, .43], [.36, .3], [.462, .02], [.47, -.16], [.5, -.32], [.57, -.5]].map(p => new T.Vector2(...p)), 40), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const y = P.getY(i); if (y < -.4) { const a = Math.atan2(P.getZ(i), P.getX(i)); P.setY(i, y + .07 * Math.sin(a * 7)); } } g.computeVertexNormals(); mesh(g, M(col, { side: T.DoubleSide, emissive: C('#8f9dff'), emissiveIntensity: .16 }), 0, 0, -.012, h); const t = mesh(cone(.12, .26), M(col, { emissive: C('#8f9dff'), emissiveIntensity: .16 }), .02, .53, -.05, own); t.rotation.z = -.35; }
    if (av === 12) { const c = new T.Group(); c.position.set(0, .42, .2); c.rotation.x = .38; h.add(c); mesh(cone(.075, .46), M('#ffc21a', { metalness: .55, roughness: .28 }), 0, .2, 0, c); [.06, .16, .26].forEach((y, i) => { const t = mesh(new T.TorusGeometry(.068 - i * .016, .012, 8, 20), M('#fff1c4'), 0, y, 0, c); t.rotation.x = Math.PI / 2; t.rotation.y = .25; });
      [[-.13, .42, .24, .11], [.02, .46, .06, .15], [-.1, .44, -.1, .16], [.1, .42, -.16, .15], [0, .32, -.32, .17], [-.09, .14, -.42, .16], [.09, .02, -.44, .15], [0, -.16, -.43, .15], [-.05, -.34, -.38, .13]].forEach(([x, y, z, r], i) => mesh(S(r, 16, 12), M(MANE[i % 4]), x, y, z, h)); }
    if (av === 13) { const b = mesh(new T.SphereGeometry(.478, 28, 14, 0, 7, 0, 1.02), M('#1b1420', { roughness: .3 }), 0, .008, -.01, h); b.rotation.x = -.3; }
    if (av === 14) { const s = new T.Shape(); s.moveTo(-.22, 0); s.lineTo(.2, 0); s.quadraticCurveTo(-.02, .1, -.16, .44); s.quadraticCurveTo(-.24, .2, -.22, 0); const g = new T.ExtrudeGeometry(s, { depth: .05, bevelEnabled: true, bevelThickness: .02, bevelSize: .02, bevelSegments: 2 }); g.translate(0, 0, -.025); const m = mesh(g, M(col), 0, .38, -.02, own); m.rotation.y = -Math.PI / 2; }
    if (av === 15) { oval(M('#ff8a1f', { roughness: .4 }), .21, .055, .17, 0, -.09, .47, h); f.jaw = oval(M('#e06a10', { roughness: .4 }), .16, .04, .13, 0, -.155, .44, h); [[0, .5, 0, 0], [.07, .48, .02, -.5], [-.07, .47, -.02, .5]].forEach(([x, y, z, r]) => { mesh(cone(.045, .22, 10), M('#f2b92a'), x, y, z, own).rotation.z = r; }); }
    return { h, f, own, sway };
  }

  /* ---------- accessoires ---------- */
  const NOIR = '#17131c', PH = { 1: [.4, .98, 0], 3: [.33, 1.02, -.01], 4: [.44, 1.13, 0], 8: [.47, .95, -.1], 9: [.31, .92, .1], 12: [.33, .98, -.06], 11: [.3, 1.04, 0] }; // hauteur, taille et recul du chapeau
  const PL = { 1: [.133, .052, .405, 1], 2: [.133, .05, .465, 1.3], 4: [.11, .041, .39, .83], 8: [.23, .37, .3, 1.12] }, PM = { 1: [-.115, .41, 1], 4: [-.08, .39, .83], 15: [-.035, .56, .82], 8: [-.1, .47, 1.1], 11: [-.09, .475, 1.05, -.38] }; // écart des yeux, hauteur, avancée, taille ; puis hauteur, avancée, taille de la moustache
  const ring = (R, r, m, x, y, z, p, n = 36) => mesh(new T.TorusGeometry(R, r, 10, n), m, x, y, z, p), flatRing = (...a) => { const o = ring(...a); o.rotation.x = Math.PI / 2; return o; };
  const HATS = [null,
    (g, c) => { mesh(cyl(.52, .52, .035, 36), M(NOIR, { roughness: .35 }), 0, 0, 0, g); mesh(cyl(.37, .345, .54, 30), M(NOIR, { roughness: .35 }), 0, .27, 0, g); mesh(cyl(.353, .353, .11, 30), M(c), 0, .075, 0, g); },
    g => { const o = M('#ffc21a', { metalness: .75, roughness: .22, side: T.DoubleSide }); mesh(cyl(.38, .345, .17, 30, true), o, 0, .07, 0, g); flatRing(.35, .03, o, 0, 0, 0, g); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, x = Math.sin(a) * .38, z = Math.cos(a) * .38; const p = mesh(cone(.075, .2, 4), o, x, .25, z, g); p.rotation.y = a; mesh(S(.035, 12, 9), o, x, .36, z, g); mesh(S(.035, 12, 9), glow(['#ff4d5e', '#4aa8ff', '#63e695', '#c38bff'][i % 4], .8), Math.sin(a) * .372, .07, Math.cos(a) * .372, g); } },
    (g, c) => { const o = mesh(new T.SphereGeometry(.415, 28, 14, 0, 7, 0, Math.PI / 2), M(c), 0, -.04, -.03, g); o.scale.set(1, .86, 1.04); const v = mesh(new T.CylinderGeometry(.36, .36, .03, 30, 1, false, -Math.PI / 2, Math.PI), M(dark(c, .62)), 0, -.03, .24, g); v.scale.set(1, 1, 1.05); v.rotation.x = .12; mesh(S(.045, 12, 9), M(dark(c, .62)), 0, .32, -.03, g); },
    g => { const m = M('#a8703a', { side: T.DoubleSide, roughness: .75 }), b = new T.CylinderGeometry(.68, .68, .035, 44, 1), P = b.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i); P.setY(i, P.getY(i) + .62 * x * x * (1 - .5 * Math.abs(z)) - .22 * z * z); } b.computeVertexNormals(); mesh(b, m, 0, 0, 0, g).scale.z = .92; const k = mesh(cyl(.27, .36, .4, 28), m, 0, .19, 0, g); k.scale.z = .84; oval(M('#8a5628', { roughness: .8 }), .08, .05, .2, 0, .39, 0, g); mesh(cyl(.362, .372, .08, 28), M('#3a2010'), 0, .05, 0, g).scale.z = .85; mesh(S(.045, 12, 9), M('#ffc21a', { metalness: .7, roughness: .3 }), 0, .05, .32, g); },
    (g, c) => { const o = mesh(new T.SphereGeometry(.41, 28, 14, 0, 7, 0, Math.PI / 2), M(c, { roughness: .95 }), 0, .02, -.02, g); o.scale.y = 1.05; flatRing(.365, .09, M(dark(c, .7), { roughness: .95 }), 0, .02, -.02, g).scale.z = .8; mesh(S(.13, 18, 14), M('#fff7ea', { roughness: 1 }), 0, .5, -.02, g); },
    g => { const m = M('#b3202f', { roughness: .85 }), o = oval(m, .54, .13, .5, -.1, .1, -.03, g, 28); o.rotation.z = .2; mesh(cyl(.33, .34, .07, 28), M('#7d1424', { roughness: .85 }), 0, .01, 0, g); mesh(cyl(.02, .025, .1, 8), m, -.13, .25, -.03, g); },
    (g, c) => { const a = M(c), b = M('#fff7ea'); for (let i = 0; i < 6; i++) { const r0 = .27 * (1 - i / 6), r1 = .27 * (1 - (i + 1) / 6); mesh(cyl(Math.max(.004, r1), r0, .117, 26), i % 2 ? b : a, 0, .06 + i * .115, 0, g); } mesh(S(.085, 14, 10), M('#ff7ec4', { roughness: 1 }), 0, .76, 0, g); g.rotation.z = -.14; },
    g => { const m = M('#ffffff', { roughness: .9 }); mesh(cyl(.35, .335, .3, 30), m, 0, .13, 0, g); for (let i = 0; i < 7; i++) { const a = i * Math.PI * 2 / 7; mesh(S(.19, 16, 12), m, Math.sin(a) * .26, .38, Math.cos(a) * .26, g); } mesh(S(.27, 18, 14), m, 0, .43, 0, g); },
    (g, c, y0) => { const m = M('#23202c', { roughness: .35 }); mesh(new T.TorusGeometry(.505, .042, 10, 36, Math.PI), m, 0, -y0 + .03, -.02, g); for (const s of [-1, 1]) { mesh(cyl(.17, .17, .11, 24), m, s * .5, -y0 - .01, -.02, g).rotation.z = Math.PI / 2; mesh(cyl(.115, .115, .13, 24), M(c), s * .512, -y0 - .01, -.02, g).rotation.z = Math.PI / 2; } },
    g => { flatRing(.27, .036, glow('#ffe27a', 1.5), 0, .36, -.03, g).rotation.x = Math.PI / 2 - .16; },
    g => { const r = M('#d3202f', { roughness: .85 }), w = M('#fffaf2', { roughness: 1 }); flatRing(.365, .09, w, 0, .03, -.02, g); mesh(cyl(.21, .37, .3, 26), r, 0, .18, -.02, g); const b = new T.Group(); b.position.set(0, .32, -.02); b.rotation.z = -.75; g.add(b); mesh(cyl(.1, .215, .24, 22), r, 0, .1, 0, b); const e = new T.Group(); e.position.y = .21; e.rotation.z = -.85; b.add(e); mesh(cyl(.03, .1, .24, 18), r, 0, .1, 0, e); mesh(S(.1, 16, 12), w, 0, .26, 0, e); }
  ];
  const heart = () => { const s = new T.Shape(); s.moveTo(0, -.1); s.bezierCurveTo(-.16, .02, -.11, .13, -.05, .11); s.quadraticCurveTo(-.01, .1, 0, .055); s.quadraticCurveTo(.01, .1, .05, .11); s.bezierCurveTo(.11, .13, .16, .02, 0, -.1); return s; }, star5 = r => { const s = new T.Shape(); for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, d = i % 2 ? r * .5 : r; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * d, Math.sin(a) * d); } s.closePath(); return s; };
  const slab = (s, d = .02) => { const g = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelThickness: .008, bevelSize: .008, bevelSegments: 2, curveSegments: 14 }); g.translate(0, 0, -d / 2); return g; };
  const branch = (g, m, ex, w) => { for (const s of [-1, 1]) { const b = mesh(new T.BoxGeometry(.018, .022, .34), m, s * w, .015, -.16, g); b.rotation.y = s * .12; } mesh(new T.BoxGeometry(Math.max(.04, ex * 2 - .17), .02, .02), m, 0, .02, .01, g); };
  const EYES = [null,
    (g, x) => { const m = M('#2a1c18', { metalness: .4, roughness: .3 }), v = new T.MeshStandardMaterial({ color: C('#cfeaff'), transparent: true, opacity: .22, roughness: .05, depthWrite: false }); for (const s of [-1, 1]) { ring(.105, .015, m, s * x, 0, .02, g); mesh(new T.CircleGeometry(.1, 26), v, s * x, 0, .02, g); } branch(g, m, x, x + .11); },
    (g, x) => { const m = M('#0d0b12', { metalness: .6, roughness: .12 }); for (const s of [-1, 1]) { const l = oval(m, .118, .095, .03, s * x, -.015, .02, g); l.rotation.z = -s * .12; } branch(g, m, x, x + .11); mesh(new T.BoxGeometry(x * 2, .024, .025), m, 0, .055, .02, g); },
    (g, x) => { const m = M('#ff4d86', { roughness: .15, metalness: .2 }); for (const s of [-1, 1]) mesh(slab(heart()), m, s * x, -.005, .025, g).scale.setScalar(1.12); branch(g, m, x, x + .1); },
    (g, x) => { const m = M('#ffc21a', { roughness: .15, metalness: .5 }); for (const s of [-1, 1]) mesh(slab(star5(.15)), m, s * x, -.005, .025, g); branch(g, m, x, x + .1); },
    (g, x) => { const m = M('#ffc21a', { metalness: .75, roughness: .22 }); ring(.11, .017, m, x, 0, .02, g); mesh(new T.CircleGeometry(.1, 26), new T.MeshStandardMaterial({ color: C('#e6f6ff'), transparent: true, opacity: .25, roughness: .05, depthWrite: false }), x, 0, .02, g); for (let i = 0; i < 7; i++) mesh(S(.012, 8, 6), m, x + .1 + i * .012, -.05 - i * .045 + .004 * i * i, .02 - i * .02, g); },
    (g, x) => { const m = M('#ffffff', { roughness: .6 }); for (const s of [-1, 1]) { mesh(rbox(.25, .19, .03, .03), m, s * x, 0, .015, g); mesh(new T.PlaneGeometry(.19, .13), new T.MeshStandardMaterial({ color: C(s < 0 ? '#e8283c' : '#1fb6d6'), roughness: .2 }), s * x, 0, .033, g); } branch(g, m, x, x + .12); },
    (g, x) => { const m = M(NOIR, { side: T.DoubleSide, roughness: .5 }), s = new T.Shape(); s.moveTo(-x - .17, .07); s.quadraticCurveTo(0, .13, x + .17, .07); s.quadraticCurveTo(x + .2, -.05, x + .04, -.12); s.quadraticCurveTo(.04, -.09, 0, -.04); s.quadraticCurveTo(-.04, -.09, -x - .04, -.12); s.quadraticCurveTo(-x - .2, -.05, -x - .17, .07); for (const d of [-1, 1]) { const h = new T.Path(); h.absellipse(d * x, 0, .078, .07, 0, Math.PI * 2, true, 0); s.holes.push(h); } const G = new T.ShapeGeometry(s, 24), P = G.attributes.position; for (let i = 0; i < P.count; i++) P.setZ(i, .03 - .75 * Math.max(0, Math.abs(P.getX(i)) - .06) ** 2); G.computeVertexNormals(); mesh(G, m, 0, 0, .012, g); }
  ];
  const curl = (pts, r, m, g) => mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p))), 22, r, 9), m, 0, 0, 0, g);
  const HAIR = [null,
    g => { const m = M('#3a1c10', { roughness: .7 }); for (const s of [-1, 1]) { oval(m, .1, .045, .04, s * .075, 0, .02, g).rotation.z = -s * .16; curl([[s * .13, -.01, .015], [s * .2, -.02, -.01], [s * .25, .02, -.04], [s * .25, .07, -.045], [s * .215, .075, -.03]], .017, m, g); } },
    g => { const m = M('#6b3a1c', { roughness: .9 }); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) oval(m, .062, .075 - i * .008, .045, s * (.035 + i * .052), -.02 - i * .012, .02 - i * .014, g, 14).rotation.z = -s * .25; },
    g => { const m = M(NOIR, { roughness: .4 }); for (const s of [-1, 1]) curl([[s * .015, .012, .02], [s * .08, -.002, .014], [s * .15, -.03, -.012]], .013, m, g); },
    g => { const m = M('#3a1c10', { roughness: .8 }); for (const s of [-1, 1]) curl([[s * .01, .012, .02], [s * .07, .004, .014], [s * .11, -.05, -.004], [s * .1, -.13, -.02]], .016, m, g); oval(m, .07, .1, .06, 0, -.235, -.055, g); },
    g => { const m = M('#5a2f16', { roughness: .95 }); for (const s of [-1, 1]) oval(m, .09, .034, .035, s * .07, 0, .014, g).rotation.z = -s * .2; for (let i = 0; i < 9; i++) { const a = (i - 4) * .29, r = .13; oval(m, .1, .13, .09, Math.sin(a) * .36, -.2 - .1 * Math.cos(a), -.11 + .02 * Math.cos(a) - .3 * (1 - Math.cos(a)), g, 14); } },
    g => { const m = M('#fffdf6', { roughness: 1 }); for (const s of [-1, 1]) { oval(m, .1, .045, .04, s * .075, 0, .018, g).rotation.z = -s * .22; } for (let i = 0; i < 9; i++) { const a = (i - 4) * .29; oval(m, .11, .17, .1, Math.sin(a) * .36, -.21 - .1 * Math.cos(a), -.1 + .02 * Math.cos(a) - .3 * (1 - Math.cos(a)), g, 14); } [[-.12, -.42, -.1, .14], [.12, -.42, -.1, .14], [0, -.46, -.07, .16], [0, -.6, -.1, .12]].forEach(([x, y, z, r]) => mesh(S(r, 16, 12), m, x, y, z, g)); }
  ];
  function wear(H, av, l) { // pose chapeau, lunettes et moustache sur une tête ; l : { c, h, l, m }
    const c = TEINTES[l.c]?.[1] || TEINTES[0][1], add = (f, pos, s, ...a) => { const g = new T.Group(); g.position.set(...pos); g.scale.setScalar(s); f(g, ...a); H.h.add(g); return g; };
    if (HATS[l.h]) { const [y, s, z] = PH[av] || [.3, 1, 0]; H.own.visible = l.h === 9 ? av !== 6 : l.h === 10; const g = add(HATS[l.h], [0, y, z], s, c, y / s); if (l.h < 9 || l.h > 10) g.rotation.x = -.07; if (av === 4 && l.h === 9) g.scale.setScalar(1.24); }
    if (EYES[l.l]) { const [x, y, z, s] = PL[av] || [.133, .05, .455, 1]; add(EYES[l.l], [0, y, z], s, x / s); }
    if (HAIR[l.m]) { const [y, z, s, r] = PM[av] || [-.09, .462, 1]; add(HAIR[l.m], [0, y, z], s).rotation.x = r || 0; }
    return H;
  }

  /* ---------- corps ---------- */
  function bodyOf(color, av, host) { // up : le buste, qui plie à la taille ; b : son contenu ; arms, legs : les membres
    const up = new T.Group(), b = new T.Group(), low = new T.Group(), suit = M(av === 4 ? '#f4f5f8' : color), pant = M(av === 4 ? '#d5dae6' : dark(color, host ? .8 : .42)), shoe = M(av === 4 ? '#c9ced8' : '#1d1318', { roughness: .3 }), glove = M('#fff7ea'), sh = o => { o.castShadow = true; return o; };
    up.position.y = .6; b.position.y = -.6; up.add(b);
    sh(mesh(cyl(.3, .42, .94, 26), suit, 0, 1.05, 0, b)); const hip = sh(mesh(new T.SphereGeometry(.42, 24, 10, 0, 7, Math.PI / 2, Math.PI / 2), pant, 0, .585, 0, b)); hip.scale.y = .5;
    if (av === 4) mesh(rbox(.36, .26, .1, .05), M(color), 0, 1.16, .34, b);
    else { mesh(new T.TorusGeometry(.25, .06, 10, 28), glove, 0, 1.5, 0, b).rotation.x = Math.PI / 2; if (!host) for (const y of [1.24, 1.02, .8]) mesh(S(.032, 12, 9), glove, 0, y, .415 - (y - .58) * .128, b); }
    const arms = [-1, 1].map(s => { const a = { s, u: sh(mesh(cyl(.095, .1, 1, 14), suit, 0, 0, 0, b)), e: mesh(S(.095, 14, 10), suit, 0, 0, 0, b), f: sh(mesh(cyl(.085, .095, 1, 14), suit, 0, 0, 0, b)), h: new T.Group() }; mesh(S(.13, 16, 12), glove, 0, 0, 0, a.h); b.add(a.h); mesh(S(.1, 14, 10), suit, s * .385, 1.4, 0, b);
      const L = a.L = new T.Group(); L.visible = false; L.position.set(0, .05, .03); a.h.add(L); mesh(cyl(.045, .05, .24, 12), glove, 0, .16, 0, L); mesh(S(.045, 12, 9), glove, 0, .28, 0, L); const p = mesh(cyl(.042, .048, .18, 12), glove, .14, .0, 0, L); p.rotation.z = Math.PI / 2; mesh(S(.042, 12, 9), glove, .23, .0, 0, L); return a; });
    const legs = [-1, 1].map(s => { const h = new T.Group(), kn = new T.Group(); h.position.set(s * .17, .6, 0); low.add(h); sh(mesh(cyl(.115, .1, .3, 14), pant, 0, -.14, 0, h)); kn.position.y = -.29; h.add(kn); mesh(S(.1, 14, 10), pant, 0, 0, 0, kn); sh(mesh(cyl(.095, .082, .24, 14), pant, 0, -.11, 0, kn)); const f = sh(oval(shoe, .115, .08, .185, 0, -.235, .055, kn, 16)); f.name = 'pied'; return { h, k: kn }; });
    // queues et capes : on les voit de dos, dans le couloir
    const tail = new T.Group(); tail.position.set(0, .74, -.36); b.add(tail); const sk = PEAU[av]; let sway = null;
    if (!host) {
      if (av === 0) { const q = new T.Group(); q.rotation.x = -.75; tail.add(q); oval(M(sk), .14, .34, .14, 0, .26, 0, q); oval(M('#fff2e0'), .1, .14, .1, 0, .54, 0, q); sway = q; }
      if (av === 5) { const q = new T.Group(); tail.add(q); curl([[0, 0, .02], [0, .02, -.16], [0, .16, -.28], [.03, .36, -.27], [.08, .5, -.2]], .045, M(sk), q); sway = q; }
      if (av === 7 || av === 9) mesh(S(.13, 16, 12), M(av === 9 ? '#ffffff' : '#fbfaf6', { roughness: 1 }), 0, 0, -.04, tail);
      if (av === 10) { const q = new T.Group(); q.rotation.x = -1.95; tail.add(q); mesh(cone(.2, .62), M(sk), 0, .28, 0, q); for (let i = 0; i < 4; i++) { const c = mesh(cone(.06, .13, 10), M('#ff9f3a'), 0, .06 + i * .13, -.19 + i * .04, q); c.rotation.x = -1.3; } sway = q; }
      if (av === 12) { const q = new T.Group(); q.rotation.x = -.35; tail.add(q); MANE.forEach((c, i) => oval(M(c), .07, .26, .08, (i - 1.5) * .07, -.12, -.06 - (i % 2) * .05, q, 14)); sway = q; }
      if (av === 14) { const s = new T.Shape(); s.moveTo(0, -.02); s.quadraticCurveTo(.2, .1, .34, .34); s.quadraticCurveTo(.14, .2, .1, .04); s.quadraticCurveTo(.14, -.12, .3, -.24); s.quadraticCurveTo(.12, -.16, 0, -.02); const q = new T.Group(); tail.add(q); mesh(slab(s, .03), M(sk), 0, 0, 0, q).rotation.y = Math.PI / 2; sway = q; }
      if (av === 15) { const c = mesh(cone(.12, .28), M(sk), 0, .1, -.08, tail); c.rotation.x = -.8; }
      if (av === 6 || av === 13) for (const [r, c] of [[0, av === 13 ? '#17131c' : '#4d35a0'], [-.012, av === 13 ? '#b3202f' : '#ffc21a']]) { const g = new T.CylinderGeometry(.35 + r, .56 + r, 1.18, 26, 1, true, Math.PI / 2 + .32, Math.PI - .64); mesh(g, M(c, { side: T.DoubleSide, roughness: .7 }), 0, .92, -.02, b).castShadow = true; }
      if (av === 13) for (const [r, c] of [[0, '#17131c'], [-.012, '#b3202f']]) mesh(new T.CylinderGeometry(.58 + r, .33 + r, .4, 26, 1, true, Math.PI / 2 - .25, Math.PI + .5), M(c, { side: T.DoubleSide, roughness: .7 }), 0, 1.66, -.03, b);
    }
    return { up, b, low, arms, legs, tail, sway };
  }
  const UP = new T.Vector3(0, 1, 0), v1 = new T.Vector3();
  const seg = (m, a, b) => { v1.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); const l = v1.length() || .001; m.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); m.scale.y = l; m.quaternion.setFromUnitVectors(UP, v1.multiplyScalar(1 / l)); };
  const bend = (a, e, h) => { seg(a.u, [a.s * .4, 1.4, 0], e); seg(a.f, e, h); a.e.position.set(e[0], e[1], e[2]); a.h.position.set(h[0], h[1], h[2]); }; // coude en e, main en h
  const reach = (s, x, z) => { const c = Math.cos(z), d = [Math.sin(z), -c * Math.cos(x), -c * Math.sin(x)]; return [[s * .4 + d[0] * .3, 1.4 + d[1] * .3, d[2] * .3], [s * .4 + d[0] * .58, 1.4 + d[1] * .58, d[2] * .58]]; }; // bras tendu, d'après deux angles

  /* ---------- danses de victoire ---------- */
  // Chaque danse donne une pose selon le temps : e0 h0 e1 h1 (coudes et mains), l (hanche avant-arrière, hanche côté, genou, pour les deux jambes),
  // t (buste), hd (tête), x y z et r (tout le corps). Les chorégraphies sont inventées pour ce jeu.
  const sn = Math.sin, cs = Math.cos, PI = Math.PI, cl = v => v < 0 ? 0 : v > 1 ? 1 : v, sm = v => { v = cl(v); return v * v * (3 - 2 * v); }, HIP = s => [[s * .8, 1.2, -.08], [s * .42, .95, .17]], mixv = (a, b, u) => a.map((v, i) => v + (b[i] - v) * u);
  const DN = [
    t => { // le L sur le front : petits sauts, une jambe après l'autre, puis on se penche vers le perdant
      const b = t * 2.5, i = Math.floor(b), f = b - i, s = i % 2 ? 1 : -1, u = sn(f * PI), c = i % 12, lean = sm(b % 12 < 8 ? 0 : b % 12 < 8.6 ? (b % 12 - 8) / .6 : b % 12 > 11.4 ? (12 - b % 12) / .6 : 1), hop = u * (1 - lean);
      return { e0: [-.74, 1.76, .3], h0: [-.13 + .02 * sn(t * 9), 2.2, .5], e1: mixv([.66, 1.12, .12 + .12 * s * u], HIP(1)[0], lean), h1: mixv([.84, 1.02 + .3 * u, .34], HIP(1)[1], lean), el: 1,
        l: s < 0 ? [-.55 * hop, -1.0 * hop, .5 * hop, .1, 0, .22 * hop] : [.1, 0, .22 * hop, -.55 * hop, 1.0 * hop, .5 * hop], y: .17 * hop, x: s * .07 * hop, r: [0, .1 * s * hop + lean * .35 * sn(t * 11), -s * .12 * hop], t: [.34 * lean, 0, 0], hd: [-.18 * lean, 0, .16 * sn(t * (c > 7 ? 11 : 5))] };
    },
    t => { // sauts de joie, avec un tour complet une fois sur quatre
      const b = t * 1.75, i = Math.floor(b), f = b - i, a = cl((f - .22) / .78), u = sn(a * PI), q = f < .22 ? sn(f / .22 * PI) : 0;
      return { e0: mixv([-.62, 1.15, .1], [-.66, 1.85, .05], u), h0: mixv([-.6, .95, .3], [-.86, 2.38, .1], u), e1: mixv([.62, 1.15, .1], [.66, 1.85, .05], u), h1: mixv([.6, .95, .3], [.86, 2.38, .1], u), l: [-.5 * q - .2 * u, -.62 * u, 1.0 * q + .7 * u, -.5 * q - .2 * u, .62 * u, 1.0 * q + .7 * u], y: .66 * u - .12 * q, r: [0, i % 4 === 3 ? PI * 2 * sm(a) : 0, 0], t: [.16 * q, 0, 0], hd: [-.2 * u, 0, 0] };
    },
    t => { // le disco : un doigt vers le plafond, puis vers le sol
      const b = t * 2.05, i = Math.floor(b), f = sm((b - i) * 2.4), m = i % 16 < 8 ? 1 : -1, up = i % 2 ? 1 - f : f, w = sn(b * PI), A = [mixv([.1, 1.18, .42], [.74, 1.86, .12], up), mixv([-.36, 1.0, .5], [1.0, 2.36, .2], up)], B = HIP(-1), fl = v => [-v[0], v[1], v[2]];
      return { e0: m > 0 ? B[0] : fl(A[0]), h0: m > 0 ? B[1] : fl(A[1]), e1: m > 0 ? A[0] : fl(B[0]), h1: m > 0 ? A[1] : fl(B[1]), l: [-.34 * cl(w), -.12, .6 * cl(w), -.34 * cl(-w), .12, .6 * cl(-w)], x: .1 * w, y: -.03 * Math.abs(w), r: [0, .12 * w, -.05 * w], t: [0, m * .28 * (up - .5), .08 * w], hd: [-.22 * up + .1, m * .4 * (up - .3), 0] };
    },
    t => { // le robot : des poses nettes, un cran à la fois
      const b = t * 2.1, i = Math.floor(b), u = cl((b - i) * 6), K = [[[-.74, 1.4, 0], [-.74, 1.86, .06], [.74, 1.4, 0], [.74, .94, .06], .45, .5], [[-.74, 1.4, 0], [-.74, .94, .06], [.74, 1.4, 0], [.74, 1.86, .06], -.45, -.5], [[-.56, 1.28, .26], [-.34, 1.3, .74], [.56, 1.28, .26], [.34, 1.3, .74], 0, .6], [[-.74, 1.42, 0], [-1.12, 1.46, 0], [.56, 1.28, .26], [.34, 1.3, .74], .3, -.6], [[-.56, 1.28, .26], [-.34, 1.3, .74], [.74, 1.42, 0], [1.12, 1.46, 0], -.3, .5], [[-.7, 1.3, .1], [-.2, 1.24, .52], [.7, 1.3, .1], [.2, 1.44, .52], 0, 0]], a = K[(i + 5) % 6], z = K[i % 6], g = n => mixv(a[n], z[n], u), q = n => a[n] + (z[n] - a[n]) * u, st = i % 2;
      return { e0: g(0), h0: g(1), e1: g(2), h1: g(3), l: [st ? -.42 * u : -.42 * (1 - u), 0, st ? .7 * u : .7 * (1 - u), st ? -.42 * (1 - u) : -.42 * u, 0, st ? .7 * (1 - u) : .7 * u], r: [0, q(4), 0], t: [0, 0, 0], hd: [0, q(5), i % 3 ? 0 : .22 * u], y: .02 * (1 - u), robot: 1 };
    },
    t => { // la toupie : on tourne, on tourne… et on a la tête qui tourne
      const c = t % 5.2, w = sm(c / .5), sp = cl((c - .5) / 2.7), g = sp > 0 && sp < 1 ? 1 : 0, o = sm((c - .5) / .4) * (1 - sm((c - 2.9) / .4)), dz = sm((c - 3.1) / .4) * (1 - sm((c - 4.8) / .4)), k = sn(t * 6.5);
      return { e0: mixv(mixv([-.7, 1.2, .1], [-.72, 1.46, 0], o), [-.72, 1.24, .1], dz), h0: mixv(mixv([-.2, 1.2, .5], [-1.1, 1.52, 0], o), [-1.0, 1.2 + .16 * k, .2], dz), e1: mixv(mixv([.7, 1.2, .1], [.72, 1.46, 0], o), [.72, 1.24, .1], dz), h1: mixv(mixv([.2, 1.2, .5], [1.1, 1.52, 0], o), [1.0, 1.2 - .16 * k, .2], dz), l: [-1.0 * o, 0, 1.6 * o, .02, .08 * dz * k, .1 * dz], y: .05 * o, x: .09 * dz * k, r: [0, -.7 * w * (1 - g) * (c < .5 ? 1 : 0) + PI * 2 * 6 * (1 - (1 - sp) ** 1.7), .13 * dz * k], t: [0, 0, .1 * dz * sn(t * 6.5 + 1)], hd: [.16 * dz * sn(t * 5), 0, .3 * dz * cs(t * 5)] };
    },
    t => { // le cancan : grands lancers de jambe, mains sur les hanches
      const b = t * 2.2, i = Math.floor(b), f = b - i, s = i % 2, kick = sn(cl(f * 1.25) * PI), sp = i % 8 > 5 ? sm((b % 8 - 6) / 2) * PI * 2 : 0, A = HIP(-1), B = HIP(1), big = Math.floor(i / 2) % 2 ? 2.0 : 1.35;
      return { e0: A[0], h0: A[1], e1: B[0], h1: B[1], l: s ? [-big * kick, 0, big > 1.5 ? .1 : 1.5 * kick, .06, 0, .16 * (1 - kick)] : [.06, 0, .16 * (1 - kick), -big * kick, 0, big > 1.5 ? .1 : 1.5 * kick], y: .13 * sn(f * PI), r: [-.14 * kick, sp + .75 * sn(b * PI / 4), 0], t: [-.1 * kick, (s ? .14 : -.14) * kick, 0], hd: [-.08, -.45 * sn(b * PI / 4), .08 * sn(b * PI)] };
    },
    t => { // les gros bras : on gonfle, on embrasse son biceps
      const c = t % 7.2, p = .5 + .5 * sn(t * 9), a = c < 2.4 ? 0 : c < 4.6 ? 1 : 2, u = sm((c - [0, 2.4, 4.6][a]) / .3), K = [[[-.76, 1.52, .04], [-.6, 1.98 + .05 * p, .1], [.76, 1.52, .04], [.6, 1.98 + .05 * p, .1]], [[-.72, 1.2, .12], [-.5, 1.0, .3], [.74, 1.62, .16], [.5, 2.04, .3]], [[-.72, 1.18, .22], [-.2, 1.08 - .04 * p, .54], [.72, 1.18, .22], [.2, 1.08 - .04 * p, .54]]], x = K[(a + 2) % 3], z = K[a], g = n => mixv(x[n], z[n], u);
      return { e0: g(0), h0: g(1), e1: g(2), h1: g(3), l: [-.12, -.2, .24 + .06 * p, -.12, .2, .24 + .06 * p], y: -.04, r: [0, a === 1 ? -.3 * u : 0, 0], t: [a === 2 ? .2 * u : -.06, 0, 0], hd: a === 1 ? [-.04, .75 * u, c > 3.2 ? -.18 * sm((c - 3.2) / .3) : 0] : [a === 2 ? -.1 : -.06, .1 * sn(t * 3), 0], fat: 1 + .22 * p * (a === 1 ? .6 : 1) };
    },
    t => { // la révérence : on salue bien bas, puis le public à gauche et à droite, et un baiser
      const c = t % 7, bow = sm(c / .7) * (1 - sm((c - 1.7) / .6)), wv = sm((c - 2.2) / .4) * (1 - sm((c - 5) / .4)), ks = sm((c - 5.1) / .3) * (1 - sm((c - 6.5) / .4)), out = sm((c - 5.7) / .4), w = sn(t * 9), sd = c < 3.7 ? -1 : 1, R = reach(1, -.12, .16), L = reach(-1, -.12, -.16);
      const mx = (n, o) => { let v = o; const P = [[[-.72, 1.42, -.2], [-1.0, 1.5, -.42], [.6, 1.16, .26], [.05, 1.2, .5]], [[-.72, 1.3, .1], [-.42, .95, .17], [.72, 1.72, .1], [.84 + .14 * w, 2.26, .2]], [[-.62, 1.16, .12], [-.42, .95, .17], [.6, 1.42 + .1 * out, .4], [.06 + .6 * out, 1.72 - .1 * out, .56 + .3 * out]]]; v = mixv(v, P[0][n], bow); v = mixv(v, P[1][n], wv); return mixv(v, P[2][n], ks); };
      return { e0: mx(0, L[0]), h0: mx(1, L[1]), e1: mx(2, R[0]), h1: mx(3, R[1]), l: [.34 * bow, 0, .3 * bow, -.1 * bow, 0, .24 * bow], y: -.03 * bow, r: [0, sd * .45 * wv, 0], t: [.95 * bow, 0, 0], hd: [.25 * bow, 0, .08 * w * wv] };
    }
  ];
  const dance = (id, t) => ({ x: 0, y: 0, z: 0, r: [0, 0, 0], t: [0, 0, 0], hd: [0, 0, 0], l: [0, 0, 0, 0, 0, 0], ...(DN[id] || DN[0])(t) });
  return { STY, HOST, PEAU, TOP, drawFace, faceOn, screenOn, headOf, wear, bodyOf, bend, reach, dance, mixv, dark };
};
