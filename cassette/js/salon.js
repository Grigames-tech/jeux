// La scène : le salon où l'on joue, le vidéoclub où l'on attend (club.js), les lumières, la caméra et les places des joueurs.
window.K7 = window.K7 || {};
(() => {
  const K7 = window.K7, T = window.THREE;
  const { boite, matiere, dessin, mesh, mat4, fusion, damp, lerp, clamp } = K7;

  const papierPeint = () => dessin(256, 256, (c, w) => {
    c.fillStyle = '#a83b2b'; c.fillRect(0, 0, w, w);
    const oeuf = (x, y) => [['#8f2f24', 62, 92], ['#bd4a33', 48, 74], ['#8f2f24', 35, 57], ['#d8713f', 21, 38], ['#a83b2b', 10, 20]].forEach(([k, a, b]) => { c.fillStyle = k; c.beginPath(); c.ellipse(x, y, a, b, 0, 0, 7); c.fill(); });
    [[64, 64], [192, 192], [64, 320], [192, -64], [-64, 192], [320, 64]].forEach(([x, y]) => oeuf(x, y)); oeuf(-64, -64);
  }, { repeter: [1, 1] });

  const AFFICHES = {
    parmesan: (c, w, h) => {
      c.fillStyle = '#100d10'; c.fillRect(0, 0, w, h); const g = c.createRadialGradient(w / 2, h * .42, 20, w / 2, h * .42, 260); g.addColorStop(0, 'rgba(190,96,40,.55)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h);
      c.fillStyle = '#ffd873'; c.beginPath(); c.moveTo(82, 372); c.lineTo(330, 268); c.lineTo(330, 402); c.lineTo(82, 430); c.fill(); c.fillStyle = '#f0b944'; c.beginPath(); c.moveTo(82, 372); c.lineTo(190, 210); c.lineTo(330, 268); c.fill(); c.fillStyle = '#b9742f'; c.beginPath(); c.moveTo(330, 268); c.lineTo(346, 274); c.lineTo(346, 404); c.lineTo(330, 402); c.fill();
      c.fillStyle = '#d99a2c'; [[150, 396, 15], [240, 360, 20], [292, 330, 10], [204, 408, 9]].forEach(([x, y, r]) => { c.beginPath(); c.ellipse(x, y, r, r * .8, 0, 0, 7); c.fill(); });
      c.fillStyle = '#17121a'; c.beginPath(); c.ellipse(210, 214, 118, 20, -.06, 0, 7); c.fill(); c.beginPath(); c.moveTo(134, 206); c.quadraticCurveTo(150, 116, 212, 128); c.quadraticCurveTo(282, 112, 288, 200); c.fill(); c.fillStyle = '#b3202a'; c.fillRect(136, 186, 150, 14);
      c.fillStyle = '#fff'; c.beginPath(); c.ellipse(178, 300, 17, 12, 0, 0, 7); c.ellipse(236, 290, 17, 12, 0, 0, 7); c.fill(); c.fillStyle = '#17121a'; c.beginPath(); c.arc(182, 302, 7, 0, 7); c.arc(240, 292, 7, 0, 7); c.fill(); c.lineWidth = 9; c.strokeStyle = '#17121a'; c.lineCap = 'round'; c.beginPath(); c.moveTo(170, 342); c.quadraticCurveTo(210, 318, 254, 332); c.stroke();
      c.fillStyle = '#fbf0d8'; c.textAlign = 'center'; c.font = '700 66px "Bowlby One", Impact, sans-serif'; c.fillText('LE', w / 2, 74, w); c.font = '700 60px "Bowlby One", Impact, sans-serif'; c.fillText('PARMESAN', w / 2, 508, w - 40); c.font = '500 21px Rubik, sans-serif'; c.fillText('Une offre qu’on ne peut pas râper', w / 2, 546, w - 40);
    },
    canard: (c, w, h) => {
      c.fillStyle = '#ff7417'; c.fillRect(0, 0, w, h); c.fillStyle = '#fbf0d8'; c.beginPath(); c.moveTo(w / 2, 36); c.lineTo(w - 26, 420); c.lineTo(26, 420); c.fill();
      c.fillStyle = '#ff9a2e'; c.beginPath(); c.arc(w / 2, 300, 104, 0, 7); c.fill(); c.strokeStyle = '#ffd9a0'; c.lineWidth = 6; for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(w / 2, 300); c.lineTo(w / 2 + Math.cos(i * .698) * 92, 300 + Math.sin(i * .698) * 92); c.stroke(); }
      c.fillStyle = '#ffc928'; c.beginPath(); c.arc(w / 2, 236, 66, 0, 7); c.fill(); c.fillStyle = '#17121a'; c.beginPath(); c.ellipse(w / 2, 188, 82, 13, 0, 0, 7); c.fill(); c.beginPath(); c.arc(w / 2, 184, 52, Math.PI, 0); c.fill();
      c.fillStyle = '#fff'; c.beginPath(); c.arc(w / 2 - 24, 226, 16, 0, 7); c.arc(w / 2 + 24, 226, 16, 0, 7); c.fill(); c.fillStyle = '#17121a'; c.beginPath(); c.arc(w / 2 - 21, 229, 7, 0, 7); c.arc(w / 2 + 21, 229, 7, 0, 7); c.fill(); c.lineWidth = 4; c.strokeStyle = '#17121a'; for (let i = -3; i < 4; i++) { c.beginPath(); c.moveTo(w / 2 + 24 + i * 5, 242); c.lineTo(w / 2 + 24 + i * 7, 252); c.stroke(); }
      c.fillStyle = '#e8442e'; c.beginPath(); c.ellipse(w / 2, 262, 38, 14, 0, 0, 7); c.fill();
      c.fillStyle = '#17121a'; c.textAlign = 'center'; c.font = '700 50px "Bowlby One", Impact, sans-serif'; c.fillText('CANARD', w / 2, 470, w - 40); c.font = '700 33px "Bowlby One", Impact, sans-serif'; c.fillText('À L’ORANGE', w / 2, 508, w - 40); c.fillText('MÉCANIQUE', w / 2, 543, w - 40);
    },
    toast: (c, w, h) => {
      const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#3aa7e8'); g.addColorStop(1, '#c9efff'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; [[80, 150], [330, 96], [300, 420], [70, 392]].forEach(([x, y]) => { [[0, 0, 32], [30, 8, 25], [-30, 10, 23]].forEach(([a, b, r]) => { c.beginPath(); c.arc(x + a, y + b, r, 0, 7); c.fill(); }); });
      c.save(); c.translate(w / 2, 318); c.rotate(-.1); c.fillStyle = '#b9742f'; c.beginPath(); c.roundRect(-104, -72, 208, 176, 26); c.fill(); c.beginPath(); c.ellipse(-46, -62, 74, 48, 0, 0, 7); c.ellipse(46, -62, 74, 48, 0, 0, 7); c.fill(); c.fillStyle = '#f4d196'; c.beginPath(); c.roundRect(-88, -60, 176, 148, 18); c.fill(); c.beginPath(); c.ellipse(-42, -56, 60, 36, 0, 0, 7); c.ellipse(42, -56, 60, 36, 0, 0, 7); c.fill();
      c.fillStyle = '#ffe66b'; c.beginPath(); c.roundRect(-34, -118, 78, 44, 9); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(-32, -8, 27, 0, 7); c.arc(32, -8, 27, 0, 7); c.fill(); c.fillStyle = '#17121a'; c.beginPath(); c.arc(-26, -5, 12, 0, 7); c.arc(38, -5, 12, 0, 7); c.fill(); c.fillStyle = '#7d1626'; c.beginPath(); c.arc(0, 32, 32, 0, Math.PI); c.fill(); c.restore();
      c.fillStyle = '#e8442e'; c.textAlign = 'center'; c.font = '700 78px "Bowlby One", Impact, sans-serif'; c.fillText('TOAST', w / 2, 92, w - 40); c.fillStyle = '#17121a'; c.font = '700 60px "Bowlby One", Impact, sans-serif'; c.fillText('STORY', w / 2, 520, w - 40);
    }
  };

  K7.creerSalon = canvas => {
    const rendu = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    rendu.toneMapping = T.ACESFilmicToneMapping; rendu.toneMappingExposure = 1.12;
    rendu.shadowMap.enabled = true; rendu.shadowMap.type = T.PCFSoftShadowMap; rendu.shadowMap.autoUpdate = false; let nImage = 0;
    const scene = new T.Scene(); scene.background = new T.Color('#1a1018');
    const env = K7.environnement(rendu); scene.environment = env;
    const camera = new T.PerspectiveCamera(36, 1, .1, 60); scene.add(camera);
    const maison = new T.Group(), murs = new T.Group(); maison.add(murs); maison.visible = false; scene.add(maison); // tout le décor du salon
    const club = K7.creerClub(); scene.add(club.groupe);

    // --- Sol, murs, tapis ---
    const parquet = dessin(1024, 1024, (c, w) => {
      const r = K7.hasard(12), n = 8, h = w / n;
      for (let i = 0; i < n; i++) { let x = -r() * 300; while (x < w) { const l = 260 + r() * 260, k = r(); c.fillStyle = `hsl(${19 + k * 7},${46 + k * 8}%,${25 + k * 9}%)`; c.fillRect(x, i * h, l, h); c.save(); c.beginPath(); c.rect(x, i * h, l, h); c.clip(); for (let j = 0; j < 9; j++) { c.strokeStyle = `rgba(30,12,4,${.05 + r() * .13})`; c.lineWidth = 1 + r() * 2.5; const y = i * h + r() * h; c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x + l * .3, y + r() * 18 - 9, x + l * .6, y + r() * 18 - 9, x + l, y + r() * 8 - 4); c.stroke(); } c.restore(); c.fillStyle = 'rgba(16,6,2,.6)'; c.fillRect(x + l - 2, i * h, 3, h); x += l; } c.fillStyle = 'rgba(16,6,2,.55)'; c.fillRect(0, i * h, w, 3); }
    }, { repeter: [3.2, 3.2] });
    const sol = mesh(new T.PlaneGeometry(16, 17), matiere('#fff', { map: parquet, roughness: .5, envMapIntensity: .55 }), 0, 0, 3.6); sol.rotation.x = -Math.PI / 2; sol.castShadow = false; murs.add(sol);
    const tMur = papierPeint(), lambris = dessin(256, 256, (c, w, h) => { c.fillStyle = '#5b2f1f'; c.fillRect(0, 0, w, h); for (let i = 0; i < 4; i++) { const x = i * 64; const g = c.createLinearGradient(x, 0, x + 64, 0); g.addColorStop(0, '#3a1b11'); g.addColorStop(.08, '#6e3b27'); g.addColorStop(.9, '#5b2f1f'); g.addColorStop(1, '#2c130b'); c.fillStyle = g; c.fillRect(x, 0, 64, h); } }, { repeter: [1, 1] });
    const mur = (l, x, z, ry) => {
      const g = new T.Group(), a = tMur.clone(), b = lambris.clone(); a.repeat.set(l / 1.35, 9 / 1.35); b.repeat.set(l / 1.5, 1); a.needsUpdate = b.needsUpdate = true;
      const h = mesh(new T.PlaneGeometry(l, 9), matiere('#fff', { map: a, roughness: .95, envMapIntensity: .5 }), 0, 5.5, 0); h.castShadow = false; g.add(h);
      const m = mesh(new T.PlaneGeometry(l, 1), matiere('#fff', { map: b, roughness: .6 }), 0, .5, .02); m.castShadow = false; g.add(m);
      g.add(mesh(boite(l, .1, .1, .03), matiere('#6e3b27', { roughness: .5 }), 0, 1.03, .04, false)); g.add(mesh(boite(l, .16, .06, .02), matiere('#3a1b11', { roughness: .5 }), 0, .08, .05, false));
      g.position.set(x, 0, z); g.rotation.y = ry; murs.add(g);
    };
    mur(13.4, 0, -4.2, 0); mur(17, -6.6, 4, Math.PI / 2); mur(17, 6.6, 4, -Math.PI / 2);
    const tapis = dessin(1024, 1024, (c, w) => { c.clearRect(0, 0, w, w); c.translate(w / 2, w / 2); ['#5a1f2a', '#fbf0d8', '#13a592', '#0f7f74', '#fbf0d8', '#ffd23f', '#ff8a1f', '#e8442e', '#fbf0d8', '#5a1f2a', '#7a2a35'].forEach((k, i, l) => { c.fillStyle = k; c.beginPath(); c.arc(0, 0, (w / 2 - 4) * (1 - i / l.length * .82), 0, 7); c.fill(); }); const r = K7.hasard(3); for (let i = 0; i < 9000; i++) { c.fillStyle = r() > .5 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.07)'; const a = r() * 7, d = Math.sqrt(r()) * w / 2; c.fillRect(Math.cos(a) * d, Math.sin(a) * d, 3, 7); } });
    const ta = mesh(new T.CircleGeometry(3.25, 72), matiere('#fff', { map: tapis, roughness: 1, transparent: true, envMapIntensity: .3 }), 0, .014, .85); ta.rotation.x = -Math.PI / 2; ta.scale.set(1.12, .84, 1); ta.castShadow = false; murs.add(ta);

    // --- Meuble, télé, magnéto ---
    const noyer = matiere('#6f3d25', { roughness: .45 }), noyerF = matiere('#54291a', { roughness: .5 }), laiton = matiere('#d9a441', { metalness: .9, roughness: .3 });
    const meuble = new T.Group(); meuble.position.set(.34, 0, -2.95); maison.add(meuble);
    meuble.add(mesh(boite(5.5, .09, 1.4, .03), noyer, 0, .9, 0)); meuble.add(mesh(boite(5.4, .08, 1.34, .03), noyer, 0, .2, 0)); meuble.add(mesh(boite(5.4, .7, .06, .02), noyerF, 0, .55, -.6));
    [-2.68, -1.66, .98, 2.68].forEach(x => meuble.add(mesh(boite(.07, .72, 1.34, .02), noyer, x, .55, 0)));
    [[-2.17, .96], [1.83, 1.64]].forEach(([x, w]) => { meuble.add(mesh(boite(w, .58, .05, .02), noyer, x, .55, .62)); meuble.add(mesh(new T.SphereGeometry(.035, 14, 10), laiton, x + (x < 0 ? w / 2 - .12 : -w / 2 + .12), .55, .67)); });
    [[-2.4, .5], [2.4, .5], [-2.4, -.5], [2.4, -.5]].forEach(([x, z]) => { const p = mesh(new T.CylinderGeometry(.04, .025, .2, 10), laiton, x, .09, z); meuble.add(p); });
    const tele = K7.creerTele(); scene.add(tele.groupe);

    const mag = new T.Group(); mag.position.set(0, .4, -2.32); maison.add(mag);
    mag.add(mesh(boite(2.46, .33, .95, .03), matiere('#1f1a24', { roughness: .38 }), 0, 0, -.42)); mag.add(mesh(boite(2.42, .29, .05, .02), matiere('#b8bcc6', { metalness: .75, roughness: .32 }), 0, 0, .055));
    mag.add(mesh(boite(1.14, .17, .04, .02), matiere('#0d0a10', { roughness: .3 }), -.5, .03, .072, false));
    const volet = new T.Group(); volet.position.set(-.5, .108, .095); volet.add(mesh(boite(1.08, .15, .016, .008), matiere('#35303d', { roughness: .3 }), 0, -.075, 0, false)); mag.add(volet);
    const cad = dessin(256, 80, () => {}), cadran = mesh(boite(.5, .17, .02, .01), new T.MeshBasicMaterial({ map: cad, toneMapped: false }), .42, .03, .08, false); mag.add(cadran);
    [.78, .9, 1.02, 1.12].forEach((x, i) => mag.add(mesh(boite(.075, .06, .03, .012), i === 3 ? matiere('#e8442e') : matiere('#2a2430'), x, .06, .085, false)));
    const marque = dessin(256, 40, (c, w, h) => { c.fillStyle = '#b8bcc6'; c.fillRect(0, 0, w, h); c.fillStyle = '#1f1a24'; c.font = '700 26px Rubik, sans-serif'; c.textBaseline = 'middle'; c.fillText('MAGNÉTO 3000', 6, h / 2, w - 12); }); const mq = mesh(new T.PlaneGeometry(.4, .062), matiere('#fff', { map: marque, metalness: .4 }), .95, -.05, .082, false); mag.add(mq);
    let cadTxt = '', ouvre = 0, versOuvre = 0;
    const magneto = { groupe: mag, texte: null, ouvrir(v) { versOuvre = v ? 1 : 0; }, fente: new T.Vector3(-.5, .43, -2.22) };

    // --- Étagère de cassettes ---
    const et = new T.Group(); et.position.set(-4.75, 0, -3.82); maison.add(et);
    et.add(mesh(boite(2.5, 4.05, .06, .02), noyerF, 0, 2.05, -.24)); [-1.24, 1.24].forEach(x => et.add(mesh(boite(.08, 4.1, .56, .02), noyer, x, 2.05, 0)));
    const rv = K7.hasard(9), tr = [], cp = ['#e8442e', '#ff8a1f', '#ffd23f', '#13a592', '#2f74e0', '#8a55e6', '#fbf0d8', '#fbf0d8', '#fbf0d8', '#ff5d9e'];
    for (let e = 0; e < 6; e++) { const y = .1 + e * .79; et.add(mesh(boite(2.44, .06, .54, .02), noyer, 0, y, 0)); if (e === 5) break; let x = -1.17; while (x < 1.1) { const ep = .105 + rv() * .012; if (rv() < .045) { x += .12 + rv() * .22; continue; } const pen = rv() < .07 ? .16 : 0; tr.push([x + ep / 2, y + .33, pen, ep, cp[Math.floor(rv() * cp.length)]]); x += ep + .006 + pen * .5; } }
    const cotes = new T.InstancedMesh(new T.BoxGeometry(1, .56, .34), matiere('#2b2633', { roughness: .5 }), tr.length), etiq = new T.InstancedMesh(new T.PlaneGeometry(1, .42), matiere('#ffffff', { roughness: .85 }), tr.length);
    tr.forEach(([x, y, p, e, k], i) => { cotes.setMatrixAt(i, mat4(x, y, .02, 0, 0, p, e, 1, 1)); etiq.setMatrixAt(i, mat4(x, y, .193, 0, 0, p, e * .74, 1, 1)); etiq.setColorAt(i, new T.Color(k)); }); cotes.castShadow = cotes.receiveShadow = etiq.receiveShadow = true; et.add(cotes, etiq);

    // --- Affiches ---
    const affiche = (nom, x, y, z, ry = 0, s = 1) => { const g = new T.Group(); g.add(mesh(boite(1.08, 1.5, .04, .015), matiere('#17121a', { roughness: .4 }), 0, 0, 0)); const p = mesh(new T.PlaneGeometry(1, 1.42), matiere('#fff', { map: dessin(400, 568, AFFICHES[nom]), roughness: .7 }), 0, 0, .024, false); p.receiveShadow = true; g.add(p); g.position.set(x, y, z); g.rotation.y = ry; g.scale.setScalar(s); murs.add(g); };
    affiche('parmesan', -2.62, 3.22, -4.15); affiche('canard', 6.52, 3.1, -1.7, -Math.PI / 2, 1.15); affiche('toast', -6.52, 3.1, -1.2, Math.PI / 2, 1.15);

    // --- Fenêtre, rideaux ---
    const nuit = dessin(256, 300, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#16245c'); g.addColorStop(.7, '#4a4a9c'); g.addColorStop(1, '#b0639a'); c.fillStyle = g; c.fillRect(0, 0, w, h); const r = K7.hasard(6); c.fillStyle = '#fff'; for (let i = 0; i < 46; i++) { c.globalAlpha = .3 + r() * .7; c.fillRect(r() * w, r() * h * .6, 1.6, 1.6); } c.globalAlpha = 1; c.fillStyle = '#fff3c4'; c.beginPath(); c.arc(182, 66, 25, 0, 7); c.fill(); c.fillStyle = '#1d2b66'; c.beginPath(); c.arc(171, 60, 22, 0, 7); c.fill(); let x = 0; while (x < w) { const l = 22 + r() * 34, H = 50 + r() * 92; c.fillStyle = '#19152c'; c.fillRect(x, h - H, l, H); for (let j = 0; j < 14; j++) if (r() > .55) { c.fillStyle = r() > .3 ? '#ffcf6b' : '#8fd3ff'; c.fillRect(x + 4 + r() * (l - 12), h - H + 8 + r() * (H - 16), 5, 6); } x += l + 2; } });
    const fen = new T.Group(); fen.position.set(4.62, 2.72, -4.16); murs.add(fen);
    fen.add(mesh(new T.PlaneGeometry(1.7, 2), new T.MeshBasicMaterial({ map: nuit }), 0, 0, .01, false)); const ivoire = matiere('#f2e2c4', { roughness: .6 });
    [[0, 1.03, 1.86, .1], [0, -1.03, 1.98, .12], [0, 0, 1.76, .06]].forEach(([x, y, w, h]) => fen.add(mesh(boite(w, h, .1, .02), ivoire, x, y, .04))); [-.88, 0, .88].forEach(x => fen.add(mesh(boite(x ? .1 : .06, 2.06, .1, .02), ivoire, x, 0, .04)));
    const tr2 = mesh(new T.CylinderGeometry(.03, .03, 3, 10), laiton, 0, 1.36, .22); tr2.rotation.z = Math.PI / 2; fen.add(tr2);
    [-1.16, 1.16].forEach(x => { const gr = new T.PlaneGeometry(.78, 3.5, 40, 6), p = gr.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i) / .78 + .5, v = p.getY(i) / 3.5 + .5; p.setZ(i, Math.sin(u * 27) * .055 * (1.15 - v * .4)); p.setX(i, p.getX(i) * (1 + (1 - v) * .1)); } gr.computeVertexNormals(); fen.add(mesh(gr, matiere('#0f7f74', { side: T.DoubleSide, roughness: .9 }), x, -.42, .21)); });

    // --- Lampadaire, plante, guirlande ---
    const lampe = new T.Group(); lampe.position.set(3.12, 0, -3.35); maison.add(lampe);
    lampe.add(mesh(new T.CylinderGeometry(.26, .3, .06, 28), laiton, 0, .03, 0)); lampe.add(mesh(new T.CylinderGeometry(.022, .022, 3.05, 10), laiton, 0, 1.55, 0));
    const abat = mesh(new T.CylinderGeometry(.27, .47, .56, 36, 1, true), new T.MeshStandardMaterial({ color: '#ffcf8a', emissive: '#ff9a3c', emissiveIntensity: 1.15, side: T.DoubleSide, roughness: .9 }), 0, 3.2, 0, false); lampe.add(abat);
    const hl = K7.halo('#ffab57', 3.6, .36); hl.position.set(0, 3.15, .2); lampe.add(hl);
    const pot = new T.Group(); pot.position.set(5.75, 0, -2.75); maison.add(pot); pot.add(mesh(new T.CylinderGeometry(.34, .25, .52, 26), matiere('#e2a33b', { roughness: .5 }), 0, .26, 0)); pot.add(mesh(new T.CylinderGeometry(.31, .31, .02, 22), matiere('#2b1710'), 0, .5, 0));
    const fs = new T.Shape(); fs.moveTo(0, 0); fs.bezierCurveTo(.3, .22, .3, .7, 0, 1); fs.bezierCurveTo(-.3, .7, -.3, .22, 0, 0); const fg = new T.ShapeGeometry(fs, 12); { const p = fg.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, -((p.getY(i) - .1) ** 2) * .42 + Math.abs(p.getX(i)) * .3); fg.computeVertexNormals(); }
    const rp = K7.hasard(14); for (let i = 0; i < 15; i++) { const f = mesh(fg, matiere(i % 3 ? '#2f7d3d' : '#479a48', { side: T.DoubleSide, roughness: .55 }), 0, .46, 0); const s = .85 + rp() * .7; f.scale.set(s * .72, s, s); f.rotation.set(.12 + rp() * .75, i * 2.4, 0, 'YXZ'); pot.add(f); }
    const coulG = ['#ffd23f', '#ff5d9e', '#4fd0ff', '#ff8a1f', '#7ee081'], ampoules = [], fil = [];
    for (let i = 0; i <= 26; i++) { const u = i / 26, x = -6.3 + u * 12.6, y = 4.86 - Math.abs(Math.sin(u * Math.PI * 3)) * .42; fil.push(new T.Vector3(x, y + .07, -4.05)); if (i % 1 === 0 && i > 0 && i < 26) { const k = coulG[i % 5], a = mesh(new T.SphereGeometry(.062, 12, 10), new T.MeshBasicMaterial({ color: k, toneMapped: false }), x, y - .02, -4.03, false); a.scale.y = 1.3; const h = K7.halo(k, .72, .6); h.position.copy(a.position); murs.add(a, h); ampoules.push([a, h, new T.Color(k)]); } }
    murs.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(fil), 120, .011, 5), matiere('#17121a')));

    // --- Table basse ---
    const table = new T.Group(); table.position.set(0, 0, 1.05); maison.add(table);
    const plat = mesh(new T.CylinderGeometry(1, 1, .07, 56), noyer, 0, .42, 0); plat.scale.set(1.3, 1, .66); table.add(plat); [[-.85, .3], [.85, .3], [-.85, -.3], [.85, -.3]].forEach(([x, z]) => { const p = mesh(new T.CylinderGeometry(.035, .022, .4, 10), laiton, x, .2, z); p.rotation.z = -x * .16; table.add(p); });
    const pizza = new T.Group(); pizza.position.set(-.5, .457, .02); pizza.rotation.y = 1.25; pizza.scale.setScalar(.88); table.add(pizza);
    const carton = matiere('#c99a63', { roughness: .95 }); pizza.add(mesh(boite(.78, .05, .78, .015), carton, 0, .025, 0)); const couv = mesh(boite(.78, .035, .78, .012), carton, 0, .27, -.58); couv.rotation.x = -.95; pizza.add(couv);
    pizza.add(mesh(new T.CylinderGeometry(.33, .33, .03, 40, 1, false, .5, 5.35), matiere('#ffc64f', { roughness: .5 }), 0, .065, 0)); const cz = mesh(new T.TorusGeometry(.33, .032, 10, 40, 5.35), matiere('#cf8a3f'), 0, .073, 0); cz.rotation.set(-Math.PI / 2, 0, -1.06); pizza.add(cz);
    [[-.13, .08], [.12, .12], [0, -.14], [-.16, -.1], [.04, .2]].forEach(([x, z]) => pizza.add(mesh(new T.CylinderGeometry(.05, .05, .012, 16), matiere('#c43b28'), x, .086, z, false)));
    const bol = mesh(new T.CylinderGeometry(.27, .17, .22, 30, 1, true), matiere('#2f74e0', { roughness: .3, side: T.DoubleSide }), .42, .57, .02); table.add(bol); const tas = new T.InstancedMesh(K7.grain(), K7.matGrain(), 54), rb = K7.hasard(31); for (let i = 0; i < 54; i++) { const a = rb() * 6.28, d = i > 47 ? .32 + rb() * .2 : Math.sqrt(rb()) * .23; tas.setMatrixAt(i, mat4(.42 + Math.cos(a) * d, i > 47 ? .49 : .66 + (1 - (d / .25) ** 2) * .08, .02 + Math.sin(a) * d * (i > 47 ? .7 : 1), rb() * 6, rb() * 6, 0, .8)); } tas.castShadow = true; table.add(tas);
    [[.92, .12, '#e8442e'], [.8, -.24, '#13a592']].forEach(([x, z, k]) => { const c = new T.Group(); c.position.set(x, .455, z); c.add(mesh(new T.CylinderGeometry(.068, .068, .2, 22), matiere(k, { metalness: .5, roughness: .28 }), 0, .1, 0)); c.add(mesh(new T.CylinderGeometry(.06, .066, .02, 22), matiere('#dfe3ea', { metalness: 1, roughness: .3 }), 0, .208, 0)); table.add(c); });
    const telec = mesh(boite(.1, .04, .36, .02), matiere('#1f1a24', { roughness: .4 }), .12, .475, .3); telec.rotation.y = .5; table.add(telec);

    // --- Lumières ---
    const ciel = new T.HemisphereLight('#ffdcbb', '#4a2430', .95); scene.add(ciel);
    const cle = new T.DirectionalLight('#ffe3c2', 1.75); cle.position.set(-3.4, 6.6, 6.2); cle.target.position.set(0, .8, -.6); cle.castShadow = true; cle.shadow.mapSize.set(2048, 2048); Object.assign(cle.shadow.camera, { left: -6.2, right: 6.2, top: 5.4, bottom: -4.6, near: 1, far: 18 }); cle.shadow.bias = -.0004; cle.shadow.normalBias = .025; cle.shadow.radius = 5; scene.add(cle, cle.target);
    const lum = new T.PointLight('#ff9d4d', 26, 10, 1.7); lum.position.set(3.12, 3.05, -2.95); scene.add(lum);
    const spot = new T.SpotLight('#fff', 0, 15, 1.25, .95, 1.25); spot.position.set(0, 2.4, -2.5); spot.target.position.set(0, .5, 4); scene.add(spot, spot.target);
    const face = new T.PointLight('#fff', 0, 5, 1.5); face.position.set(0, .8, -1.5); scene.add(face);
    const lueurTele = K7.halo('#fff', 6.6, 0); lueurTele.position.set(0, 2.4, -2.2); scene.add(lueurTele);
    let nuitee = 0, versNuit = 0, disco = 0; const cAmp = new T.Color();
    // Les mêmes lumières servent aux deux lieux : on change leur couleur et leur place, jamais leur nombre (sinon tout se recompile)
    const LIEUX = {
      salon: { fond: '#1a1018', tele: { x: .34, y: .86, z: -2.72, s: 1 }, ciel: ['#ffdcbb', '#4a2430', .95], cle: ['#ffe3c2', 1.75], lum: ['#ff9d4d', 26, 10, 3.12, 3.05, -2.95], face: [null, 5, 5, 0, .8, -1.5], spot: [2.4, -2.5, 34], halo: [2.4, -2.2, 6.6, .16] },
      club: { fond: '#120b20', tele: club.TELE, ciel: ['#cbb8ff', '#6a3f86', 1.15], cle: ['#ffeadb', 1.7], lum: ['#ff4fa0', 34, 9, -4.05, 4.5, -2.7], face: ['#45d9ff', 30, 9, 4.05, 4.5, -2.7], spot: [3.8, -2.7, 30], halo: [3.8, -2.6, 5.6, .15] }
    };
    let lieu = LIEUX.salon;

    // --- Places : en V de chaque côté, plus serrées quand l'écran est étroit ---
    const serre = () => K7.lisse((camera.aspect - .62) / .85);
    const place = i => { const s = i % 2 ? 1 : -1, j = Math.floor(i / 2), a = serre(); return { x: s * lerp([.8, 1.55, .85][j], 2.62 + j * .4, a), z: lerp([.45, 1.7, 2.9][j], -1.45 + j * 1.2, a), ry: -s * lerp([.28, .5, .3][j], .82, a) }; };
    const ampleur = () => joueurs.length > 4 ? 1.13 : 1;
    const joueurs = [], partants = []; // { id, tete, couleur, perso, pouf, groupe, pos }
    const oter = j => { scene.remove(j.groupe); j.perso.liberer(); };
    function creer(p) { const perso = K7.creerPerso(p.tete, { couleur: p.couleur }), groupe = new T.Group(), pouf = K7.creerPouf(perso.couleur); groupe.add(perso.racine, pouf); scene.add(groupe); return { id: p.id, tete: p.tete, couleur: p.couleur, perso, pouf, groupe, pos: null, pas: 0 }; }
    // Met la liste en place en gardant tous les persos qu'on a déjà ; renvoie les nouveaux
    function rassembler(liste, sortie = oter) {
      const reste = joueurs.slice(), neufs = new Set(), pareil = (j, p) => j.tete === p.tete && j.couleur === p.couleur, prendre = f => { const i = reste.findIndex(f); return i < 0 ? null : reste.splice(i, 1)[0]; };
      const res = liste.map(p => prendre(j => j.id === p.id && pareil(j, p)));
      liste.forEach((p, i) => { if (!res[i]) res[i] = prendre(j => pareil(j, p) && !liste.some(q => q.id === j.id)); if (!res[i]) neufs.add(res[i] = creer(p)); res[i].id = p.id; });
      reste.forEach(sortie); joueurs.length = 0; joueurs.push(...res); return neufs;
    }
    const posture = (j, debout) => { j.pouf.visible = !debout; j.perso.debout(debout); j.perso.assise = debout ? .47 : .5; };
    // Au vidéoclub, on entre et on sort en marchant
    const porte = () => ({ x: camera.aspect < 1.05 ? 2.5 : 5.2, y: 0, z: 6.2, ry: 0 });
    function marcher(j, dt) {
      const g = j.groupe, c = j.pos, dx = c.x - g.position.x, dz = c.z - g.position.z, d = Math.hypot(dx, dz), [a, b] = j.perso.jambes; let ry = c.ry, bond = 0;
      if (d > .015) { const k = Math.min(1, dt * (2.4 + d * .55) / d); g.position.x += dx * k; g.position.z += dz * k; if (d > .12) { ry = Math.atan2(dx, dz); j.pas += dt * 12.5; bond = Math.abs(Math.sin(j.pas)) * .07; } }
      const balance = bond ? Math.sin(j.pas) * .62 : 0; a.rotation.x = damp(a.rotation.x, balance, 22, dt); b.rotation.x = damp(b.rotation.x, -balance, 22, dt);
      j.sol = damp(j.sol ?? 0, d < 1.1 ? c.y : 0, 12, dt); g.position.y = j.sol + bond; let e = (ry - g.rotation.y) % (2 * Math.PI); if (e > Math.PI) e -= 2 * Math.PI; if (e < -Math.PI) e += 2 * Math.PI; g.rotation.y += e * (1 - Math.exp(-9 * dt)); if (j.pop < 1) { j.pop = Math.min(1, j.pop + dt * 4); g.scale.setScalar(.6 + .4 * K7.rebond(j.pop)); }
      return d;
    }

    // --- Caméra : chaque plan dit ce qu'il veut voir, la distance s'adapte à l'écran ---
    const vEcran = new T.Vector3(), vCible = new T.Vector3(), vPos = new T.Vector3(), regard = new T.Vector3(0, 1.9, -1), posVue = new T.Vector3(0, 3, 10); let fovVue = 36, plan = null, coupe = true, calme = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches, tPlan = 0;
    const marge = { h: 0, b: 0, g: 0, d: 0 }, versMarge = { h: 0, b: 0, g: 0, d: 0 }; let ecranL = 1, ecranH = 1;
    const cadre = p => { const k = 2 * Math.tan(p.f * Math.PI / 360); return Math[p.dedans ? 'min' : 'max'](p.h / (k * (1 - (marge.h + marge.b) / ecranH)), p.l / (k * camera.aspect * (1 - (marge.g + marge.d) / ecranL))); };
    // Recule juste assez pour que tous ces points tiennent dans la partie libre de l'écran
    let vus = [];
    const englober = p => {
      const n = Math.hypot(...p.d), [dx, dy, dz] = p.d.map(x => x / n), q = Math.hypot(dx, dz), X = [dz / q, 0, -dx / q], Y = [-dx * dy / q, q, -dz * dy / q], Z = [dx, dy, dz], sur = (a, v) => a[0] * v[0] + a[1] * v[1] + a[2] * v[2];
      const k = Math.tan(p.f * Math.PI / 360), kx = k * camera.aspect * (1 - (marge.g + marge.d) / ecranL), ky = k * (1 - (marge.h + marge.b) / ecranH), m = [-1e9, -1e9, -1e9, -1e9];
      p.voit.forEach(v => { const x = sur(X, v), y = sur(Y, v), z = sur(Z, v); [x + kx * z, -x + kx * z, y + ky * z, -y + ky * z].forEach((a, i) => { if (a > m[i]) m[i] = a; }); });
      const z = Math.max((m[0] + m[1]) / (2 * kx), (m[2] + m[3]) / (2 * ky)), x = (m[0] - m[1]) / 2, y = (m[2] - m[3]) / 2, o = [0, 1, 2].map(i => X[i] * x + Y[i] * y + Z[i] * z);
      return { ...p, c: o.map((a, i) => a - Z[i] * 8), loin: 8 };
    };
    const PLANS = {
      // au vidéoclub : tout le monde et la télé, la télé seule, ou une personne
      club: () => ({ voit: [...vus, ...(camera.aspect < 1.05 ? [[-1.9, 6.18, -4.1], [1.9, 6.18, -4.1]] : [[-5.9, 5.55, -4.1], [5.9, 5.55, -4.1]])], d: [camera.aspect < 1.05 ? 0 : Math.sin(tPlan * .13) * .025, .1, 1], f: 36 }),
      clubTele: () => ({ c: [0, 4, -3], d: [Math.sin(tPlan * .2) * .04, .02, 1], l: 4, h: 3.1, f: 34 }),
      membre: o => { const j = joueurs.find(x => x.id === o); return j ? { c: [j.pos.x, j.pos.y + 1.12, j.pos.z], d: [.12 - j.pos.x * .05, .07, 1], l: 2.5, h: 2.5, f: 32 } : PLANS.club(); },
      // le nez dans l'écran : la même image dans les deux lieux, on passe de l'un à l'autre sans que ça se voie
      plongee: () => { tele.ecran.getWorldPosition(vEcran); return { c: vEcran.toArray(), d: [0, 0, 1], l: 1.9 * lieu.tele.s, h: 1.4 * lieu.tele.s, f: 34, dedans: true, vite: 6 }; },
      large: () => ({ c: [0, 1.9, -.8], d: [0, lerp(.3, .2, serre()), 1], l: lerp(4.4, 7.7, serre()) * ampleur(), h: 4.85 * ampleur(), f: 36 }),
      choix: () => { const a = serre(); return { c: [0, lerp(.95, 1.45, a), -1], d: [0, lerp(.3, .19, a), 1], l: lerp(4.2, 7.4, a) * ampleur(), h: lerp(7, 5.4, a) * ampleur(), f: 36 }; },
      tele: () => ({ c: [0, lerp(1.95, 2.16, serre()), -2.4], d: [0, lerp(.24, .06, serre()), 1], l: 4.1, h: 3.6, f: 34 }),
      lecture: () => ({ c: [0, lerp(1.95, 2.2, serre()), -2.4], d: [Math.sin(tPlan * .25) * .03, lerp(.32, .05, serre()), 1], l: lerp(3.6, 4.7, serre()) - Math.min(tPlan * .04, .35), h: 3.65 - Math.min(tPlan * .04, .35), f: 34 }),
      vote: () => ({ c: [0, 2.32, -2.4], d: [0, lerp(.34, .015, serre()), 1], l: 3.15, h: lerp(3.5, 3.05, serre()), f: 32 }),
      perso: o => { const j = joueurs[o]; if (!j) return PLANS.large(); const s = Math.sin(j.pos.ry), k = Math.cos(j.pos.ry); return { c: [j.pos.x, 1.45, j.pos.z], d: [s * .8 + .08, .08, k], l: 2.2, h: 2.5, f: 30 }; },
      resultat: () => ({ c: [0, lerp(1.6, 1.75, serre()), -.9], d: [0, lerp(.36, .2, serre()), 1], l: lerp(4.5, 7.3, serre()) * ampleur(), h: 4.3 * ampleur(), f: 34 }),
      public: () => ({ c: [0, 1.25, .2], d: [.32, .16, 1], l: lerp(4.4, 7.4, serre()), h: 3.4, f: 34 }),
      podium: () => ({ c: [0, 1.75, .6], d: [Math.sin(tPlan * .3) * .1, .1, 1], l: 4.6, h: lerp(6.2, 4.7, serre()), f: 34 })
    };

    const salon = {
      scene, camera, rendu, tele, magneto, table, joueurs, spot,
      get calme() { return calme; },
      plan(nom, o, sec) { plan = { nom, o }; tPlan = 0; if (sec) coupe = true; },
      get nomPlan() { return plan?.nom; },
      // pixels occupés par l'interface en haut, en bas, à gauche, à droite : la vue se décale pour rester visible
      marges(m = {}) { for (const k in versMarge) versMarge[k] = m[k] || 0; },
      get decalage() { return { x: (marge.d - marge.g) / ecranH, y: (marge.b - marge.h) / ecranH }; },
      nuit(v) { versNuit = v; },
      disco(v) { disco = v; },
      place, club, etroit: () => camera.aspect < 1.05,
      montrer(points) { vus = points; }, // au vidéoclub : ce qui doit rester à l'image
      get auClub() { return lieu === LIEUX.club; },
      lieu(nom) {
        lieu = LIEUX[nom]; const L = lieu, c = L === LIEUX.club; maison.visible = !c; club.groupe.visible = c; scene.background.set(L.fond); tele.groupe.position.set(L.tele.x, L.tele.y, L.tele.z); tele.groupe.scale.setScalar(L.tele.s); tele.groupe.updateMatrixWorld(true);
        ciel.color.set(L.ciel[0]); ciel.groundColor.set(L.ciel[1]); cle.color.set(L.cle[0]); [[lum, L.lum], [face, L.face]].forEach(([x, [k, , d, ...p]]) => { if (k) x.color.set(k); x.distance = d; x.position.set(...p); }); spot.position.set(0, ...L.spot.slice(0, 2)); lueurTele.position.set(0, ...L.halo.slice(0, 2)); lueurTele.scale.setScalar(L.halo[2]); tele.replier(c && camera.aspect < 1.05); partants.splice(0).forEach(oter);
      },
      // jusqu'où va ce qu'on lance : le mur du salon, ou les rayons du vidéoclub
      fond: (x, y) => lieu === LIEUX.club ? club.fond(x, y) : -4.1,
      // Au salon : chacun sur son pouf. liste : [{id, tete, couleur}]
      installer(liste) {
        table.position.z = lerp(2.15, 1.05, serre()); rassembler(liste); joueurs.forEach(j => { posture(j, false); j.groupe.scale.setScalar(1); j.sol = 0; }); this.ranger(true);
      },
      ranger(sec) { if (lieu !== LIEUX.club) joueurs.forEach((j, i) => { const p = place(i); if (sec || !j.pos) { j.groupe.position.set(p.x, 0, p.z); j.groupe.rotation.y = p.ry; } j.pos = p; }); },
      // Au vidéoclub : debout, chacun à la place donnée. liste : [{id, tete, couleur, pos:{x, y, z, ry}}]. Renvoie ceux qui viennent d'entrer
      accueillir(liste, sec) {
        const avant = new Map(joueurs.map(j => [j.id, j.groupe])), p0 = porte(), arrives = [];
        const neufs = rassembler(liste, j => { if (sec || liste.some(p => p.id === j.id)) oter(j); else { j.pos = p0; partants.push(j); } });
        joueurs.forEach((j, i) => {
          posture(j, true); j.pos = liste[i].pos; const g = j.groupe; if (!neufs.has(j) && !sec) return; const a = !sec && avant.get(j.id); // nouvelle tête : on la change sur place
          if (a) { g.position.copy(a.position); g.rotation.y = a.rotation.y; j.sol = a.position.y; j.pop = 0; } else if (sec) { g.position.set(j.pos.x, j.pos.y, j.pos.z); g.rotation.y = j.pos.ry; j.sol = j.pos.y; g.scale.setScalar(1); } else { g.position.set(p0.x, 0, p0.z); g.rotation.y = Math.PI; arrives.push(j.id); }
        }); return arrives;
      },
      renommer(de, vers) { joueurs.forEach(j => { if (j.id === de) j.id = vers; else if (j.id.startsWith(de + '~')) j.id = vers + j.id.slice(de.length); }); },
      // Prépare l'autre lieu pendant qu'on ne fait rien, pour que le passage ne saccade pas
      async prechauffer() { try { await rendu.compileAsync?.(scene, camera); const l = new Set(); maison.traverse(o => { const m = o.material?.map; if (m?.image) l.add(m); }); for (const m of l) { await new Promise(r => setTimeout(r, 40)); if (lieu === LIEUX.club) rendu.initTexture(m); } } catch (e) { console.warn('préchauffage', e.message); } },
      joueur: id => joueurs.find(j => j.id === id),
      taille(l, h, ratio) { ecranL = l; ecranH = h; rendu.setPixelRatio(ratio); rendu.setSize(l, h, false); camera.aspect = l / h; camera.updateProjectionMatrix(); this.ranger(true); club.disposer(camera.aspect < 1.05); tele.replier(lieu === LIEUX.club && camera.aspect < 1.05); coupe = true; },
      // passe d'un point 3D à un point de l'écran (pour les étiquettes de nom)
      projeter(v, l, h) { v.project(camera); return { x: (v.x + 1) / 2 * l, y: (1 - v.y) / 2 * h, devant: v.z < 1 }; },
      maj(dt, t) {
        tPlan += dt; for (const k in marge) marge[k] = coupe ? versMarge[k] : damp(marge[k], versMarge[k], 4, dt);
        camera.setViewOffset(ecranL, ecranH, (marge.d - marge.g) / 2, (marge.b - marge.h) / 2, ecranL, ecranH);
        if (plan) {
          let p = PLANS[plan.nom](plan.o); if (p.voit) p = englober(p); const d = p.loin || cadre(p), n = Math.hypot(...p.d);
          vCible.set(...p.c); vPos.set(p.c[0] + p.d[0] / n * d, p.c[1] + p.d[1] / n * d, p.c[2] + p.d[2] / n * d);
          if (coupe) { regard.copy(vCible); posVue.copy(vPos); fovVue = p.f; coupe = false; } else { const k = 1 - Math.exp(-(p.vite || 3.4) * dt); regard.lerp(vCible, k); posVue.lerp(vPos, k); fovVue = lerp(fovVue, p.f, k); }
          const s = calme ? 0 : .022; camera.position.set(posVue.x + Math.sin(t * .53) * s, posVue.y + Math.sin(t * .71 + 1) * s, posVue.z); camera.lookAt(regard.x, regard.y, regard.z); if (Math.abs(camera.fov - fovVue) > .01) { camera.fov = fovVue; camera.updateProjectionMatrix(); }
        }
        tele.maj(dt, t);
        nuitee = damp(nuitee, versNuit, 3, dt); const jour = 1 - nuitee * .72, L = tele.lueur;
        ciel.intensity = lieu.ciel[2] * jour; cle.intensity = lieu.cle[1] * (1 - nuitee * .8); lum.intensity = lieu.lum[1] * (1 - nuitee * .55); abat.material.emissiveIntensity = 1.15 * (1 - nuitee * .5); hl.material.opacity = .36 * (1 - nuitee * .5); scene.environmentIntensity = 1;
        spot.color.copy(L); spot.intensity = lieu.spot[2] * (1 + nuitee); if (lieu.face[0]) face.intensity = lieu.face[1] * (1 - nuitee * .55); else { face.color.copy(L); face.intensity = 5 + nuitee * 7; } lueurTele.material.color.copy(L); lueurTele.material.opacity = lieu.halo[3] + nuitee * .12;
        if (lieu === LIEUX.club) { club.maj(dt, t, camera); joueurs.forEach(j => marcher(j, dt)); for (let i = partants.length - 1; i >= 0; i--) { partants[i].perso.maj(dt, t); if (marcher(partants[i], dt) < .1) oter(partants.splice(i, 1)[0]); } }
        else ampoules.forEach(([a, h, k], i) => { const v = disco ? (Math.sin(t * 9 + i * 2.1) > 0 ? 1.5 : .25) : .85 + .15 * Math.sin(t * 1.3 + i); cAmp.copy(k).multiplyScalar(v); a.material.color.copy(cAmp); h.material.opacity = .55 * v; });
        ouvre = damp(ouvre, versOuvre, 16, dt); volet.rotation.x = -ouvre * 1.35;
        const txt = magneto.texte || (t % 1.1 < .6 ? '12:00' : ''); if (txt !== cadTxt) { cadTxt = txt; cad.redessiner((c, w, h) => { c.fillStyle = '#04120f'; c.fillRect(0, 0, w, h); c.fillStyle = '#39ffcf'; c.font = '78px VT323, monospace'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, w / 2, h / 2 + 3); }); }
        joueurs.forEach(j => j.perso.maj(dt, t));
      },
      rendre() { if (K7.ombres !== false && ++nImage % 2) rendu.shadowMap.needsUpdate = true; rendu.render(scene, camera); } // ombres une image sur deux : deux fois moins de travail, ça ne se voit pas
    };
    return salon;
  };
})();
