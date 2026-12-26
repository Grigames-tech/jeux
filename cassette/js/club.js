// Le vidéoclub : le lobby du jeu. Les memes de la banque y sont rangés en jaquettes,
// la télé trône au milieu, et tout le monde attend sur la moquette.
window.K7 = window.K7 || {};
(() => {
  const K7 = window.K7, T = window.THREE, { boite, matiere, dessin, mesh, mat4, fusion, clamp, damp } = K7;
  const ROSE = '#ff4fa0', CYAN = '#45d9ff', GROS = '"Bowlby One", Impact, sans-serif', FEUTRE = '"Permanent Marker", "Comic Sans MS", cursive';

  // La moquette de salle d'arcade, celle qu'on n'oublie jamais
  const moquette = () => dessin(1024, 1024, (c, w) => {
    c.fillStyle = '#1d1644'; c.fillRect(0, 0, w, w); const r = K7.hasard(41), coul = [ROSE, CYAN, '#ffd23f', '#ff8a1f', '#13a592', '#8a55e6'];
    const partout = (x, y, f) => { for (const a of [-w, 0, w]) for (const b of [-w, 0, w]) { c.save(); c.translate(x + a, y + b); f(); c.restore(); } }; // le motif se raccorde
    for (let i = 0; i < 30; i++) {
      const x = r() * w, y = r() * w, a = r() * 7, k = coul[i % 6], t = i % 5, s = 26 + r() * 34;
      partout(x, y, () => { c.rotate(a); c.strokeStyle = c.fillStyle = k; c.lineWidth = 11; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath();
        if (t === 0) { c.moveTo(-s * 1.6, 0); for (let j = 0; j < 4; j++) c.quadraticCurveTo(-s * 1.6 + (j + .5) * s * .8, j % 2 ? 34 : -34, -s * 1.6 + (j + 1) * s * .8, 0); c.stroke(); }
        else if (t === 1) { c.moveTo(-s, s * .7); c.lineTo(0, -s * .9); c.lineTo(s, s * .7); c.closePath(); c.stroke(); }
        else if (t === 2) { c.moveTo(-s * 1.3, -10); [1, -1, 1, -1, 1].forEach((d, j) => c.lineTo(-s * 1.3 + (j + 1) * s * .52, d * 17)); c.stroke(); }
        else if (t === 3) { c.arc(0, 0, s * .62, 0, 7); c.stroke(); c.beginPath(); c.arc(0, 0, 7, 0, 7); c.fill(); }
        else c.fillRect(-s * .5, -8, s, 16); });
    }
    for (let i = 0; i < 260; i++) { const x = r() * w, y = r() * w; c.fillStyle = coul[i % 6]; c.globalAlpha = .75; c.beginPath(); c.arc(x, y, 2 + r() * 4, 0, 7); c.fill(); } c.globalAlpha = 1;
    for (let i = 0; i < 16000; i++) { c.fillStyle = r() > .5 ? 'rgba(255,255,255,.045)' : 'rgba(0,0,0,.12)'; c.fillRect(r() * w, r() * w, 2, 4); }
  }, { repeter: [3.4, 3.6] });

  // Un néon : le contour des lettres, un coeur presque blanc et une grosse lueur
  const neon = (lignes, w, h, px) => dessin(w, h, (c) => {
    c.clearRect(0, 0, w, h); c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineCap = 'round';
    lignes.forEach(({ t, y, k, x = w / 2, p = px, fin }) => { c.font = fin ? `600 ${p}px Rubik, sans-serif` : `${p}px ${GROS}`; const e = fin ? .32 : 1; [[34, 13, .5], [16, 10, .8], [5, 8, 1]].forEach(([b, l, a]) => { c.shadowColor = k; c.shadowBlur = b * (fin ? .6 : 1); c.globalAlpha = a; c.strokeStyle = k; c.lineWidth = l * e; c.strokeText(t, x, y); }); c.shadowBlur = 3; c.globalAlpha = 1; if (fin) { c.fillStyle = '#fff6fb'; c.fillText(t, x, y); } else { c.strokeStyle = '#fff6fb'; c.lineWidth = 3; c.strokeText(t, x, y); } });
  });
  const RAYONS = [['GROSSE GÊNE', ['gene', 'malaise', 'bug'], '#ffd23f'], ['GROSSE RAGE', ['colere', 'non'], '#e8442e'], ['PANIQUE', ['peur', 'fuite', 'choc'], '#45d9ff'], ['LA VIE EST BELLE', ['joie', 'amour', 'classe', 'bravo', 'triste'], '#ff4fa0']];

  K7.creerClub = () => {
    const g = new T.Group(), blanc = matiere('#efe6f7', { roughness: .55 }), sombre = matiere('#251a3d', { roughness: .6 }), noir = matiere('#17121f', { roughness: .45 }), chrome = matiere('#dfe3ea', { metalness: 1, roughness: .25 });
    // --- Sol et murs ---
    const sol = mesh(new T.PlaneGeometry(16, 17), matiere('#fff', { map: moquette(), roughness: .96, envMapIntensity: .25 }), 0, 0, 3.6); sol.rotation.x = -Math.PI / 2; sol.castShadow = false; g.add(sol);
    const tMur = dessin(512, 1024, (c, w, h) => { // mur violet, bandes arc-en-ciel à hauteur d'affiche
      const d = c.createLinearGradient(0, 0, 0, h); d.addColorStop(0, '#1b1130'); d.addColorStop(.5, '#3d2563'); d.addColorStop(1, '#2b1a48'); c.fillStyle = d; c.fillRect(0, 0, w, h);
      K7.rayures(c, 0, h * .545, w, h * .062); const r = K7.hasard(8); for (let i = 0; i < 2600; i++) { c.fillStyle = r() > .5 ? 'rgba(255,255,255,.025)' : 'rgba(0,0,0,.05)'; c.fillRect(r() * w, r() * h, 3, 3); }
    });
    [[13.4, 0, -4.2, 0], [17, -6.6, 4, Math.PI / 2], [17, 6.6, 4, -Math.PI / 2]].forEach(([l, x, z, ry]) => { const m = mesh(new T.PlaneGeometry(l, 9), matiere('#fff', { map: tMur, roughness: .85, envMapIntensity: .4 }), x, 4.5, z, false); m.receiveShadow = true; m.rotation.y = ry; g.add(m); });

    // --- Rayonnages : quatre rayons, et les nouveautés sous la télé ---
    const COL = 5, RANG = 4, PAS = .46, L = COL * PAS + .12, X = [-5.36, -3, 3, 5.36], planches = [], place = [], p = (w, h, d, x, y, z) => planches.push({ g: boite(w, h, d, .012, 2), m: mat4(x, y, z) });
    X.forEach((x, r) => {
      p(L, 3.5, .05, x, 1.8, -4.12); [-1, 1].forEach(s => p(.06, 3.56, .5, x + s * L / 2, 1.78, -3.9)); p(L, .14, .52, x, .07, -3.9);
      for (let i = 0; i < RANG; i++) { p(L, .035, .4, x, .17 + i * .82, -3.92); p(L, .07, .02, x, .2 + i * .82, -3.715); for (let c = 0; c < COL; c++) place.push({ x: x + (c - (COL - 1) / 2) * PAS, y: .53 + i * .82, z: -3.86, r }); }
      const e = mesh(new T.PlaneGeometry(L - .06, .4), new T.MeshStandardMaterial({ roughness: .6, emissive: '#fff', emissiveIntensity: .55 }), x, 3.72, -3.63, false), t = dessin(512, 84, (c, w, h) => { c.fillStyle = RAYONS[r][2]; c.fillRect(0, 0, w, h); c.fillStyle = '#231a2e'; c.textAlign = 'center'; c.textBaseline = 'middle'; let px = 54; do { c.font = `${px}px ${GROS}`; px -= 2; } while (c.measureText(RAYONS[r][0]).width > w - 44); c.fillText(RAYONS[r][0], w / 2, h / 2 + 4); }); e.material.map = e.material.emissiveMap = t; g.add(e); p(L, .46, .1, x, 3.72, -3.69);
    });
    // Le meuble du milieu : la télé dessus, les nouveautés devant
    p(3.4, 2.42, 1.15, 0, 1.21, -3.6); p(3.5, .08, 1.25, 0, 2.45, -3.58); [0, 1].forEach(i => { p(3.2, .035, .16, 0, .42 + i * .86, -2.95); for (let c = 0; c < 6; c++) place.push({ x: (c - 2.5) * .52, y: .78 + i * .86, z: -2.92, r: 4 }); });
    g.add(mesh(fusion(planches), matiere('#e9dff5', { roughness: .5 })));
    // Le magnétoscope, entre le meuble et la télé
    const vcr = new T.Group(); vcr.position.set(0, 2.64, -3.47); g.add(vcr); vcr.add(mesh(boite(2.7, .28, .95, .03), noir), mesh(boite(2.62, .2, .04, .015), matiere('#b8bcc6', { metalness: .75, roughness: .32 }), 0, 0, .475), mesh(boite(1.15, .12, .03, .01), matiere('#0d0a10', { roughness: .3 }), -.5, .01, .495, false), ...[.86, .98, 1.1].map((x, i) => mesh(boite(.075, .06, .03, .012), i > 1 ? matiere('#e8442e') : noir, x, 0, .5, false)));
    const heure = new T.Mesh(new T.PlaneGeometry(.44, .13), new T.MeshBasicMaterial({ toneMapped: false, map: dessin(176, 52, (c, w, h) => { c.fillStyle = '#04120f'; c.fillRect(0, 0, w, h); c.fillStyle = '#39ffcf'; c.font = '54px VT323, monospace'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('12:00', w / 2, h / 2 + 2); }) })); heure.position.set(.42, 0, .497); vcr.add(heure);
    const nv = mesh(new T.PlaneGeometry(2.1, .3), matiere('#fff', { roughness: .7, map: dessin(512, 74, (c, w, h) => { c.fillStyle = '#e8442e'; c.fillRect(0, 0, w, h); c.fillStyle = '#fbf0d8'; c.font = `46px ${GROS}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('NOUVEAUTÉS', w / 2, h / 2 + 3); }) }), 0, 2.21, -3.015, false); g.add(nv);

    // --- Les jaquettes : une seule grande image pour toutes, une case par meme ---
    const N = place.length, CW = 100, CH = 162, NC = 16, NL = Math.ceil(N / NC), atlas = document.createElement('canvas'), JL = .4, JH = .648; atlas.width = NC * CW; atlas.height = NL * CH; const ca = atlas.getContext('2d'), tA = new T.CanvasTexture(atlas); tA.colorSpace = T.SRGBColorSpace; tA.anisotropy = 4; tA.generateMipmaps = true;
    const geo = new T.BufferGeometry(), pos = new Float32Array(N * 12), uv = new Float32Array(N * 8), idx = []; place.forEach((q, i) => { const u = (i % NC) / NC, v = 1 - Math.floor(i / NC) / NL, a = 1 / NC, b = 1 / NL, m = .004; uv.set([u + m * a, v - b, u + a, v - b, u + a, v, u + m * a, v], i * 8); idx.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3); });
    geo.setAttribute('position', new T.BufferAttribute(pos, 3)); geo.setAttribute('uv', new T.BufferAttribute(uv, 2)); geo.setAttribute('normal', new T.BufferAttribute(new Float32Array(N * 12).map((_, i) => i % 3 === 2 ? 1 : 0), 3)); geo.setIndex(idx);
    const faces = new T.Mesh(geo, new T.MeshStandardMaterial({ map: tA, emissiveMap: tA, emissive: '#fff', emissiveIntensity: .3, roughness: .5 })), dos = new T.InstancedMesh(new T.BoxGeometry(JL, JH, .1), noir, N), m4 = new T.Matrix4(); faces.receiveShadow = true; dos.castShadow = true; faces.frustumCulled = dos.frustumCulled = false; g.add(faces, dos);
    const poser = (i, k = 0) => { const q = place[i], x = q.x, y = q.y + k * .05, z = q.z + k * .34, s = 1 + k * .22, a = JL / 2 * s, b = JH / 2 * s; pos.set([x - a, y - b, z + .052 * s, x + a, y - b, z + .052 * s, x + a, y + b, z + .052 * s, x - a, y + b, z + .052 * s], i * 12); m4.makeScale(s, s, s).setPosition(x, y, z); dos.setMatrixAt(i, m4); };
    place.forEach((q, i) => { q.k = 0; q.y += (i * 7 % 5) * .004; poser(i); });
    const peindre = q => { // une jaquette : l'image, le titre au feutre, les bandes
      const i = place.indexOf(q), x = (i % NC) * CW, y = Math.floor(i / NC) * CH, m = q.meme; ca.save(); ca.beginPath(); ca.rect(x, y, CW, CH); ca.clip(); ca.fillStyle = m ? '#231a2e' : '#2d2140'; ca.fillRect(x, y, CW, CH); if (!m) { ca.restore(); return; }
      if (q.img) K7.cadrer(ca, q.img, x, y, CW, CH - 42, true); ca.fillStyle = '#fbf0d8'; ca.fillRect(x, y + CH - 42, CW, 42); K7.rayures(ca, x, y + CH - 8, CW, 8); ca.fillStyle = '#231a2e'; ca.textAlign = 'center'; ca.textBaseline = 'middle'; let px = 17, l; do { ca.font = `${px}px ${FEUTRE}`; l = K7.lignes(ca, m.titre, CW - 8); px--; } while ((l.length > 2 || l.some(s => ca.measureText(s).width > CW - 6)) && px > 9); l.slice(0, 2).forEach((s, j) => ca.fillText(s, x + CW / 2, y + CH - 25 + (j - (Math.min(2, l.length) - 1) / 2) * (px + 1))); ca.restore();
    };
    let sale = false, tPeint = 0, signature = '';

    // --- Néons ---
    const plan = (t, w, h, x, y, z) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: t, transparent: true, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false })); m.position.set(x, y, z); g.add(m); return m; };
    const titre = plan(neon([{ t: 'CASSETTE', y: 92, k: ROSE }, { t: '-TOI !', y: 222, k: '#ffd23f' }], 760, 310, 112), 3.9, 1.59, -4.05, 4.86, -4.1), club = plan(neon([{ t: 'VIDÉOCLUB', y: 88, k: CYAN }, { t: 'OUVERT TOUTE LA NUIT', y: 204, k: ROSE, p: 48, fin: true }], 760, 270, 100), 3.7, 1.31, 4.05, 4.86, -4.1);
    const titre1 = plan(neon([{ t: 'CASSETTE', y: 66, x: 330, k: ROSE }, { t: '-TOI !', y: 66, x: 826, k: '#ffd23f' }], 1040, 132, 104), 3.7, .47, 0, 5.92, -4.1); // d'un seul trait sur un écran étroit
    const hT = K7.halo(ROSE, 5.4, .34), hC = K7.halo(CYAN, 5.2, .3); g.add(hT, hC);

    // --- Autour : distributeur de chewing-gums, machine à pop-corn, affiche, bac à soldes ---
    const gum = new T.Group(); gum.position.set(-5.35, 0, -1.35); g.add(gum); gum.add(mesh(new T.CylinderGeometry(.34, .4, .1, 26), matiere('#c22a1c', { roughness: .35 }), 0, .05, 0), mesh(new T.CylinderGeometry(.07, .1, .95, 14), matiere('#c22a1c', { roughness: .35 }), 0, .55, 0), mesh(boite(.52, .46, .46, .07), matiere('#e8442e', { roughness: .3 }), 0, 1.22, 0), mesh(new T.CylinderGeometry(.1, .1, .05, 20).rotateX(Math.PI / 2), chrome, 0, 1.24, .24));
    const billes = new T.InstancedMesh(new T.SphereGeometry(.068, 10, 8), matiere('#ffffff', { roughness: .25 }), 88), rb = K7.hasard(17); for (let i = 0; i < 88; i++) { const a = rb() * 6.28, y = rb(), d = Math.sqrt(rb()) * .34 * Math.sqrt(1 - (y * 1.5 - .92) ** 2 * .8); billes.setMatrixAt(i, mat4(Math.cos(a) * d, 1.55 + y * .48, Math.sin(a) * d)); billes.setColorAt(i, new T.Color([ROSE, CYAN, '#ffd23f', '#13a592', '#e8442e', '#fbf0d8'][i % 6])); } gum.add(billes);
    gum.add(mesh(new T.SphereGeometry(.44, 28, 20), new T.MeshStandardMaterial({ color: '#dff4ff', transparent: true, opacity: .2, roughness: .04, envMapIntensity: 2.2 }), 0, 1.85, 0, false), mesh(new T.SphereGeometry(.2, 20, 12, 0, 7, 0, 1.4), matiere('#c22a1c', { roughness: .3 }), 0, 2.17, 0));
    const pop = new T.Group(); pop.position.set(5.3, 0, -1.3); pop.rotation.y = -.35; g.add(pop); const rouge = matiere('#d62f20', { roughness: .4 }); pop.add(mesh(boite(1.05, 1.15, .8, .05), rouge, 0, .62, 0), mesh(boite(1.1, .1, .86, .03), matiere('#ffd23f'), 0, 1.22, 0), mesh(boite(1.12, .3, .88, .06), rouge, 0, 2.42, 0)); [[-.48, .36], [.48, .36], [-.48, -.36], [.48, -.36]].forEach(([x, z]) => pop.add(mesh(new T.CylinderGeometry(.025, .025, 1.1, 8), chrome, x, 1.78, z)));
    pop.add(mesh(new T.PlaneGeometry(.98, .24), matiere('#fff', { map: dessin(256, 64, (c, w, h) => { c.fillStyle = '#fbf0d8'; c.fillRect(0, 0, w, h); c.fillStyle = '#d62f20'; c.font = `42px ${GROS}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('POP-CORN', w / 2, h / 2 + 3, w - 16); }) }), 0, 2.42, .446, false));
    const grains = new T.InstancedMesh(K7.grain(), K7.matGrain(), 130), rp = K7.hasard(23); for (let i = 0; i < 130; i++) { const x = rp() * .86 - .43, z = rp() * .64 - .32; grains.setMatrixAt(i, mat4(x, 1.32 + rp() * .3 * (1 - x * x * 3), z, rp() * 6, rp() * 6, 0, 1.15)); } pop.add(grains); const marmite = mesh(new T.CylinderGeometry(.2, .15, .2, 22), chrome, 0, 2.02, 0); pop.add(marmite);
    pop.add(mesh(new T.BoxGeometry(.98, 1.04, .74), new T.MeshStandardMaterial({ color: '#fff3d8', transparent: true, opacity: .12, roughness: .05, envMapIntensity: 1.6 }), 0, 1.76, 0, false)); const hP = K7.halo('#ffcf7a', 2.2, .4); hP.position.set(0, 1.9, .3); pop.add(hP);
    const sauts = Array.from({ length: 6 }, (_, i) => { const m = mesh(K7.grain(), K7.matGrain(), 0, 0, 0, false); m.userData.p = i / 6; pop.add(m); return m; });
    const regle = mesh(new T.PlaneGeometry(1.7, 1.18), matiere('#fff', { roughness: .8, map: dessin(512, 356, (c, w, h) => { c.fillStyle = '#fbf0d8'; c.fillRect(0, 0, w, h); K7.rayures(c, 0, h - 40, w, 40); c.fillStyle = '#231a2e'; c.textAlign = 'center'; c.font = `62px ${GROS}`; c.fillText('SOYEZ SYMPA', w / 2, 104, w - 40); c.font = `58px ${FEUTRE}`; c.fillStyle = '#e8442e'; c.fillText('rembobinez', w / 2, 188, w - 40); c.fillStyle = '#231a2e'; c.font = `500 28px Rubik, sans-serif`; c.fillText('Amende : une tomate dans la figure.', w / 2, 262, w - 40); }) }), -6.56, 2.5, .3, false); regle.rotation.y = Math.PI / 2; g.add(regle);
    // L'estrade sous la télé : le deuxième rang y monte quand l'écran est étroit
    const estrade = new T.Group(); g.add(estrade); estrade.add(mesh(new T.CylinderGeometry(2.55, 2.62, .42, 56), matiere('#2f1f55', { roughness: .7 }), 0, .21, 0)); ['#e8442e', '#ff8a1f', '#ffd23f', '#13a592'].forEach((k, i) => { const m = mesh(new T.TorusGeometry(2.56 + .015 * i, .036, 8, 72), new T.MeshStandardMaterial({ color: k, emissive: k, emissiveIntensity: .45, roughness: .5 }), 0, .36 - i * .085, 0, false); m.rotation.x = Math.PI / 2; estrade.add(m); }); estrade.scale.z = .72; estrade.position.set(0, 0, -1.25);
    // Une place libre : une silhouette en carton, « c'est toi ? »
    const libre = new T.Group(), tL = dessin(300, 520, (c, w, h) => { c.clearRect(0, 0, w, h); const f = () => { c.beginPath(); c.arc(w / 2, 132, 104, .32 * Math.PI, .68 * Math.PI, true); c.bezierCurveTo(60, 250, 44, 330, 50, 400); c.lineTo(92, 400); c.lineTo(98, 500); c.lineTo(w - 98, 500); c.lineTo(w - 92, 400); c.lineTo(w - 50, 400); c.bezierCurveTo(w - 44, 330, w - 60, 250, w / 2 + 56, 220); c.closePath(); }; f(); c.fillStyle = 'rgba(27,17,48,.72)'; c.fill(); c.lineWidth = 11; c.setLineDash([26, 19]); c.lineCap = 'round'; c.strokeStyle = '#ffd23f'; c.stroke(); c.setLineDash([]); c.fillStyle = '#ffd23f'; c.font = `150px ${GROS}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('+', w / 2, 132); });
    const sil = new T.Mesh(new T.PlaneGeometry(1.16, 2.01), new T.MeshBasicMaterial({ map: tL, transparent: true, depthWrite: false, toneMapped: false })); sil.position.y = 1.02; const rond = mesh(new T.RingGeometry(.44, .52, 40), new T.MeshBasicMaterial({ color: '#ffd23f', transparent: true, opacity: .7, toneMapped: false }), 0, .02, 0, false); rond.rotation.x = -Math.PI / 2; libre.add(sil, rond); libre.visible = false; g.add(libre);

    let survol = -1; const ray = new T.Raycaster();
    return {
      groupe: g, libre, estrade, TELE: { x: .286, y: 2.77, z: -3.02, s: .84 },
      fond: (x, y) => Math.abs(x) < 1.75 && y < 2.5 ? -2.95 : y < 3.95 ? -3.62 : -4.1, // jusqu'où vole une tomate
      // Titre au-dessus de la télé sur un écran étroit, de part et d'autre sinon
      disposer(etroit) { titre1.visible = etroit; titre.visible = club.visible = hC.visible = !etroit; hT.position.set(etroit ? 0 : -4.05, etroit ? 5.9 : 4.86, -4); hC.position.set(4.05, 4.86, -4); },
      // Range les memes : chacun dans son rayon, les derniers arrivés en nouveautés
      ranger(memes) {
        const s = memes.map(m => m.id + m.titre).join('|'); if (s === signature) return; signature = s; if (!memes.length) return; const r = K7.hasard(5), neufs = memes.filter(m => !m.demo).sort((a, b) => (b.quand || 0) - (a.quand || 0)).slice(0, 12), piles = RAYONS.map(([, g]) => K7.melanger(memes.filter(m => g.includes(m.g?.[0])), r)), reste = K7.melanger(memes, r); let n = 0;
        place.forEach(q => { const l = q.r === 4 ? (neufs.length ? neufs : reste) : piles[q.r].length ? piles[q.r] : reste; q.n = l.n = (l.n ?? -1) + 1; const m = l[q.n % l.length]; if (q.meme?.id === m.id && q.meme.titre === m.titre) return; q.meme = { id: m.id, titre: m.titre }; q.img = null; peindre(q); const x = K7.banque.media(m.id, 5); if (x.affiche) { q.img = x.affiche; peindre(q); } else x.afficheChargee.then(() => { if (q.meme?.id === m.id && x.affiche) { q.img = x.affiche; peindre(q); sale = true; } }); n++; }); [...piles, neufs, reste].forEach(l => { delete l.n; }); if (n) sale = true;
      },
      viser(ndc, camera) { ray.setFromCamera(ndc, camera); const h = ray.intersectObject(faces, false)[0]; return h ? Math.floor(h.faceIndex / 2) : -1; },
      viserLibre(ndc, camera) { if (!libre.visible) return false; ray.setFromCamera(ndc, camera); return !!ray.intersectObject(sil, false)[0]; },
      survoler(i) { if (i !== survol) { survol = i; if (i >= 0) K7.sons.jouer('survol'); } return i >= 0; },
      meme: i => place[i]?.meme?.id || null,
      maj(dt, t, camera) {
        if ((tPeint -= dt) < 0 && sale) { tA.needsUpdate = true; sale = false; tPeint = .35; }
        let bouge = false; place.forEach((q, i) => { const v = i === survol ? 1 : 0; if (Math.abs(q.k - v) > .002) { q.k = damp(q.k, v, 14, dt); poser(i, q.k); bouge = true; } }); if (bouge || !geo.userData.pret) { geo.userData.pret = true; geo.attributes.position.needsUpdate = dos.instanceMatrix.needsUpdate = true; geo.computeBoundingSphere(); }
        const f = Math.sin(t * 1.7) > .985 || Math.sin(t * 23) * Math.sin(t * 3.1) > .96 ? .55 : 1; titre.material.opacity = titre1.material.opacity = f; hT.material.opacity = .34 * f; club.material.opacity = .94 + .06 * Math.sin(t * 5);
        heure.material.color.setScalar(t % 1.1 < .6 ? 1 : .25); sauts.forEach(m => { const u = (t * .9 + m.userData.p) % 1, a = m.userData.p * 17; m.position.set(Math.cos(a) * u * .32, 2.08 + Math.sin(u * Math.PI) * .16 - u * u * .6, Math.sin(a) * u * .24); m.rotation.set(t * 5 + a, t * 4, 0); });
        if (libre.visible) { sil.rotation.y = Math.atan2(camera.position.x - libre.position.x, camera.position.z - libre.position.z) - libre.rotation.y; sil.material.opacity = .86 + .14 * Math.sin(t * 2.6); rond.scale.setScalar(1 + .06 * Math.sin(t * 2.6)); }
      }
    };
  };
})();
