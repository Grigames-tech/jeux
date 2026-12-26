// Les joueurs : un corps commun et huit têtes d'objets, avec des humeurs animées.
window.K7 = window.K7 || {};
(() => {
  const K7 = window.K7, T = window.THREE;
  const { boite, fusion, mat4, matiere, dessin, mesh, clamp, damp } = K7;

  K7.TETES = [
    { id: 'k7', nom: 'Cassette', pull: '#e8442e' },
    { id: 'popcorn', nom: 'Pop-corn', pull: '#2f74e0' },
    { id: 'cactus', nom: 'Cactus', pull: '#ff8a1f' },
    { id: 'toaster', nom: 'Grille-pain', pull: '#ffd23f' },
    { id: 'canard', nom: 'Canard', pull: '#8a55e6' },
    { id: 'camembert', nom: 'Camembert', pull: '#13a592' },
    { id: 'disco', nom: 'Boule disco', pull: '#ff5d9e' },
    { id: 'pizza', nom: 'Pizza', pull: '#46a83f' }
  ];

  const sph = (r, a = 20, b = 16) => new T.SphereGeometry(r, a, b);
  const rayures = (c, x, y, w, h) => ['#e8442e', '#ff8a1f', '#ffd23f', '#13a592'].forEach((k, i) => { c.fillStyle = k; c.fillRect(x, y + i * h / 4, w, h / 4 + .5); });
  K7.rayures = rayures;

  // Grain de pop-corn, réutilisé dans le décor et les lancers
  let grain;
  K7.grain = () => grain = grain || fusion([
    { g: sph(.062, 9, 7), m: mat4(0, 0, 0), c: '#fff4d2' }, { g: sph(.05, 8, 6), m: mat4(.052, .02, .012), c: '#ffeebb' },
    { g: sph(.052, 8, 6), m: mat4(-.045, .024, .02), c: '#fff8e4' }, { g: sph(.046, 8, 6), m: mat4(.004, .056, -.012), c: '#fff4d2' },
    { g: sph(.04, 8, 6), m: mat4(.01, -.03, .046), c: '#f7c765' }, { g: sph(.044, 8, 6), m: mat4(-.01, .01, -.05), c: '#ffeebb' }
  ]);
  let matGrain;
  K7.matGrain = () => matGrain = matGrain || matiere('#ffffff', { vertexColors: true, roughness: .85 });

  // ---------- Les têtes ----------
  // Chaque fabrique remplit le groupe et décrit où poser le visage.
  const FAB = {
    k7(g) {
      const noir = matiere('#2b2633', { roughness: .42 });
      g.add(mesh(boite(1.16, .74, .28, .055), noir, 0, .4, 0));
      const etiq = dessin(512, 150, (c, w, h) => {
        c.fillStyle = '#fbf0d8'; c.fillRect(0, 0, w, h); rayures(c, 0, h - 40, w, 40);
        c.fillStyle = '#2b2633'; c.font = '700 62px "Permanent Marker", "Comic Sans MS", cursive'; c.textAlign = 'center'; c.textBaseline = 'middle';
        c.fillText('NE PAS EFFACER', w / 2, 54, w - 40);
      });
      g.add(mesh(new T.PlaneGeometry(1, .23), matiere('#fff', { map: etiq, roughness: .8 }), 0, .625, .143, false));
      g.add(mesh(boite(.94, .34, .02, .01), matiere('#1a171f', { roughness: .25 }), 0, .335, .137, false));
      const bobines = [-1, 1].map(s => {
        const b = new T.Group(); b.position.set(s * .25, .34, .148);
        b.add(mesh(new T.TorusGeometry(.158, .016, 8, 26), matiere('#fbf0d8'), 0, 0, 0, false));
        for (let i = 0; i < 6; i++) { const d = mesh(new T.BoxGeometry(.03, .045, .02), matiere('#fbf0d8'), 0, 0, 0, false); d.position.set(Math.cos(i * Math.PI / 3) * .178, Math.sin(i * Math.PI / 3) * .178, 0); d.rotation.z = i * Math.PI / 3 + Math.PI / 2; b.add(d); }
        g.add(b); return b;
      });
      return { yeux: { x: .25, y: .34, z: .14 }, bouche: { y: .125, z: .15, k: .72 }, paup: '#3d3647', haut: .8, anim(dt, t, h) { const v = h === 'rire' || h === 'danse' ? 7 : h === 'choc' ? -10 : .5; bobines.forEach(b => b.rotation.z -= v * dt); } };
    },
    popcorn(g) {
      const tex = dessin(512, 64, (c, w, h) => { for (let i = 0; i < 16; i++) { c.fillStyle = i % 2 ? '#fff6e6' : '#e2372b'; c.fillRect(i * w / 16, 0, w / 16 + 1, h); } });
      const seau = mesh(new T.CylinderGeometry(.44, .33, .7, 36, 1, true), matiere('#fff', { map: tex, roughness: .7, side: T.DoubleSide }), 0, .36, 0);
      seau.rotation.y = Math.PI / 16; g.add(seau);
      g.add(mesh(new T.CylinderGeometry(.33, .33, .02, 30), matiere('#e2372b'), 0, .02, 0));
      const bord = mesh(new T.TorusGeometry(.44, .022, 8, 40), matiere('#fff6e6'), 0, .71, 0); bord.rotation.x = Math.PI / 2; g.add(bord);
      const n = 58, tas = new T.InstancedMesh(K7.grain(), K7.matGrain(), n), r = K7.hasard(5);
      for (let i = 0; i < n; i++) { const a = r() * 6.28, d = Math.sqrt(r()) * .4; tas.setMatrixAt(i, mat4(Math.cos(a) * d, .7 + (1 - (d / .43) ** 2) * .19 + r() * .05, Math.sin(a) * d, r() * 6, r() * 6, r() * 6, 1.05 + r() * .35)); }
      tas.castShadow = true; g.add(tas);
      const sauteurs = Array.from({ length: 5 }, (_, i) => { const m = mesh(K7.grain(), K7.matGrain(), 0, .8, 0); m.userData = { a: i * 1.3, p: i * .19 }; m.visible = false; g.add(m); return m; });
      return { yeux: { x: .165, y: .44, z: .355 }, bouche: { y: .19, z: .385, k: .95 }, paup: '#c42c22', haut: .98, anim(dt, t, h) {
        const oui = h === 'rire' || h === 'choc' || h === 'victoire' || h === 'danse';
        sauteurs.forEach(m => { const k = (t * 1.5 + m.userData.p * 5) % 1; m.visible = oui; m.position.set(Math.cos(m.userData.a) * k * .42, .82 + Math.sin(k * Math.PI) * .42 - k * .1, Math.sin(m.userData.a) * k * .42); m.rotation.set(t * 6, t * 5, 0); });
      } };
    },
    cactus(g) {
      const vert = matiere('#ffffff', { vertexColors: true, roughness: .75 });
      const cotes = (geo, rayon) => {
        const p = geo.attributes.position, col = [], c = new T.Color(), f = new T.Color('#2f7d3d'), cl = new T.Color('#6cc258');
        for (let i = 0; i < p.count; i++) {
          const x = p.getX(i), z = p.getZ(i), a = Math.atan2(z, x), d = Math.hypot(x, z), k = Math.cos(a * 11);
          const m = 1 + .055 * k * clamp(d / rayon, 0, 1); p.setX(i, x * m); p.setZ(i, z * m);
          c.copy(f).lerp(cl, .5 + .5 * k); col.push(c.r, c.g, c.b);
        }
        geo.setAttribute('color', new T.Float32BufferAttribute(col, 3)); geo.computeVertexNormals(); return geo;
      };
      g.add(mesh(cotes(new T.CapsuleGeometry(.37, .34, 12, 66), .37), vert, 0, .5, 0));
      const bras = new T.MeshStandardMaterial({ color: '#4c9f49', roughness: .75 });
      [[-1, .3, .3], [1, .42, .26]].forEach(([s, y, l]) => {
        const c = new T.CatmullRomCurve3([new T.Vector3(s * .3, y, 0), new T.Vector3(s * .5, y + .01, 0), new T.Vector3(s * .565, y + .09, 0), new T.Vector3(s * .57, y + l, 0)]);
        g.add(mesh(new T.TubeGeometry(c, 16, .088, 12), bras)); g.add(mesh(sph(.088, 14, 10), bras, s * .57, y + l, 0));
      });
      const ep = new T.InstancedMesh(new T.ConeGeometry(.009, .075, 5), matiere('#fff3d0'), 84), r = K7.hasard(11); let n = 0;
      for (let i = 0; i < 11; i++) for (let j = 0; j < 7; j++) {
        const a = i * 2 * Math.PI / 11, y = .22 + j * .1 + r() * .03; if (Math.sin(a) > .72 && y < .74) continue;
        ep.setMatrixAt(n++, new T.Matrix4().compose(new T.Vector3(Math.cos(a) * .405, y, Math.sin(a) * .405), new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(Math.cos(a), .3, Math.sin(a)).normalize()), new T.Vector3(1, 1, 1)));
      }
      ep.count = n; g.add(ep);
      const fleur = new T.Group(); fleur.position.set(.1, 1.02, .06); fleur.rotation.set(.25, 0, -.2);
      for (let i = 0; i < 7; i++) { const p = mesh(sph(.085, 10, 8), matiere('#ff5d9e', { roughness: .7 })); p.scale.set(1, .32, .55); p.position.set(Math.cos(i * .9) * .085, .02, Math.sin(i * .9) * .085); p.rotation.y = -i * .9; p.rotation.z = .35; fleur.add(p); }
      fleur.add(mesh(sph(.05, 10, 8), matiere('#ffd23f'), 0, .05, 0)); g.add(fleur);
      return { yeux: { x: .165, y: .59, z: .32 }, bouche: { y: .335, z: .4, k: .95 }, paup: '#3d8f42', haut: 1.12, anim(dt, t) { fleur.rotation.z = -.2 + Math.sin(t * 2.1) * .12; } };
    },
    toaster(g) {
      const menthe = matiere('#69cdb8', { roughness: .3 }), chrome = matiere('#e9eef2', { roughness: .16, metalness: 1 });
      g.add(mesh(boite(1.06, .7, .54, .16, 5), menthe, 0, .42, 0)); g.add(mesh(boite(1.1, .1, .58, .045), chrome, 0, .07, 0));
      const forme = new T.Shape(); forme.moveTo(-.29, -.24); forme.lineTo(.29, -.24); forme.lineTo(.29, .1); forme.bezierCurveTo(.4, .2, .33, .33, .16, .32); forme.lineTo(-.16, .32); forme.bezierCurveTo(-.33, .33, -.4, .2, -.29, .1); forme.lineTo(-.29, -.24);
      const pain = new T.ExtrudeGeometry(forme, { depth: .06, bevelEnabled: true, bevelSize: .018, bevelThickness: .018, bevelSegments: 2 }); pain.translate(0, 0, -.03);
      const mie = matiere('#f4d196', { roughness: .9 }), croute = matiere('#b9742f', { roughness: .85 });
      const toasts = [-.12, .12].map(z => { g.add(mesh(boite(.8, .02, .13, .01), matiere('#20303a', { roughness: .4 }), 0, .772, z, false)); const m = new T.Mesh(pain, [mie, croute]); m.castShadow = true; m.position.set(0, .56, z); m.scale.setScalar(.95); g.add(m); return m; });
      const levier = mesh(boite(.09, .07, .16, .025), chrome, .575, .6, 0); g.add(levier);
      let saut = 0;
      return { yeux: { x: .19, y: .49, z: .235 }, bouche: { y: .235, z: .285, k: 1 }, paup: '#4fae9b', haut: 1.02, anim(dt, t, h) {
        const vise = h === 'choc' || h === 'victoire' ? 1 : h === 'rire' || h === 'danse' ? .55 + .45 * Math.sin(t * 13) : .12;
        saut = damp(saut, vise, vise > saut ? 26 : 8, dt);
        toasts.forEach((m, i) => { m.position.y = .5 + saut * .34 + (i ? .02 : 0); m.rotation.z = saut * (i ? .07 : -.08); });
        levier.position.y = .3 + saut * .34;
      } };
    },
    canard(g) {
      const jaune = matiere('#ffc928', { roughness: .5 }), orange = matiere('#ff7417', { roughness: .45 });
      const t = mesh(sph(.47, 36, 28), jaune, 0, .47, 0); t.scale.set(1, .97, .95); g.add(t);
      const haut = mesh(sph(.24, 22, 14), orange, 0, .375, .47); haut.scale.set(1.05, .27, .95); g.add(haut);
      const dedans = mesh(sph(.19, 16, 12), matiere('#7d1626'), 0, .335, .43, false); dedans.scale.set(1.05, .32, .9); g.add(dedans);
      const bas = new T.Group(); bas.position.set(0, .345, .33); const m = mesh(sph(.21, 20, 12), orange, 0, -.02, .115); m.scale.set(1, .2, .92); bas.add(m); g.add(bas);
      [-1, 1].forEach(s => { const j = mesh(sph(.075, 14, 10), matiere('#ff9d5c', { roughness: .8 }), s * .33, .36, .315, false); j.scale.set(1, .7, .35); j.rotation.y = s * .75; g.add(j); });
      [[-.07, .3, .5], [0, 0, .62], [.08, -.35, .48]].forEach(([x, rz, l]) => { const p = mesh(new T.CapsuleGeometry(.04, .13 * l * 2, 4, 10), jaune, x, .95 + .05 * l, -.02); p.rotation.z = rz; p.rotation.x = -.25; g.add(p); });
      let o = 0; const V = { sourire: .12, ouvert: 1, o: .75, plat: 0, triste: .02, dents: .3 };
      return { yeux: { x: .17, y: .6, z: .335 }, bouche: null, paup: '#e8ae12', haut: 1.08, anim(dt, temps, h, b) { o = damp(o, V[b] ?? 0, 22, dt); bas.rotation.x = o * .62; dedans.scale.y = .2 + o * .55; dedans.position.y = .345 - o * .05; } };
    },
    camembert(g) {
      const R = .52, a0 = .42, a1 = 1.42, f = new T.Shape();
      f.absarc(0, 0, R, a1, a0 + Math.PI * 2, false); f.lineTo(.06, .19); f.closePath();
      const geo = new T.ExtrudeGeometry(f, { depth: .24, bevelEnabled: true, bevelSize: .035, bevelThickness: .045, bevelSegments: 4, curveSegments: 40 }); geo.translate(0, 0, -.12);
      const croute = dessin(256, 256, (c, w) => { c.fillStyle = '#fbf3df'; c.fillRect(0, 0, w, w); const r = K7.hasard(4); for (let i = 0; i < 260; i++) { c.fillStyle = `rgba(214,184,128,${r() * .16})`; c.beginPath(); c.ellipse(r() * w, r() * w, 4 + r() * 20, 2 + r() * 6, r() * 3, 0, 7); c.fill(); } }, { repeter: [1, 1] });
      const m = new T.Mesh(geo, [matiere('#fff', { map: croute, roughness: .9 }), matiere('#efdcb1', { roughness: .85 })]); m.castShadow = m.receiveShadow = true; m.position.y = .52; g.add(m);
      const pate = matiere('#ffd873', { roughness: .45 });
      [[a0, 1], [a1, -1]].forEach(([a, s]) => { const x = Math.cos(a) * R, y = Math.sin(a) * R, l = Math.hypot(x - .06, y - .19), p = mesh(new T.BoxGeometry(l * .94, .012, .25), pate, (x + .06) / 2, .52 + (y + .19) / 2, 0, false); p.rotation.z = Math.atan2(y - .19, x - .06); p.position.x -= Math.sin(p.rotation.z) * .036 * s; p.position.y += Math.cos(p.rotation.z) * .036 * s; g.add(p); });
      const goutte = mesh(sph(.06, 12, 10), pate, .13, .73, .12); goutte.scale.set(.8, 1.5, .7); g.add(goutte);
      return { yeux: { x: .175, y: .53, z: .115 }, bouche: { y: .29, z: .172, k: 1 }, paup: '#e6d2a4', haut: 1.08, anim(dt, t, h) { goutte.scale.y = 1.5 + Math.sin(t * 1.7) * .35; } };
    },
    disco(g) {
      // facettes carrées, chacune avec son éclat
      const geo = new T.SphereGeometry(.49, 26, 17).toNonIndexed(), col = [], r = K7.hasard(21), c = new T.Color();
      for (let i = 0; i < geo.attributes.position.count; i += 3) { if (i % 6 === 0 || i < 78) { const k = r(); c.set(k > .93 ? '#ffb3d4' : k > .86 ? '#a9ecff' : k > .8 ? '#ffe9a0' : '#e6ecff').multiplyScalar(.5 + r() * .75); } for (let j = 0; j < 3; j++) col.push(c.r, c.g, c.b); }
      geo.setAttribute('color', new T.Float32BufferAttribute(col, 3)); geo.computeVertexNormals();
      const b = mesh(geo, new T.MeshStandardMaterial({ vertexColors: true, metalness: .82, roughness: .16, flatShading: true, envMapIntensity: 2.4 }), 0, .5, 0); b.rotation.y = .12; g.add(b);
      g.add(mesh(new T.CylinderGeometry(.1, .13, .08, 18), matiere('#d8dde8', { metalness: 1, roughness: .2 }), 0, 1.01, 0));
      const an = mesh(new T.TorusGeometry(.055, .014, 8, 18), matiere('#d8dde8', { metalness: 1, roughness: .2 }), 0, 1.09, 0); g.add(an);
      const ecl = [['#ff5d9e', -.33, .82, .28], ['#7fe3ff', .36, .74, .27], ['#ffe07a', .3, .2, .35], ['#b79bff', -.38, .26, .29]].map(([c, x, y, z], i) => { const h = K7.halo(c, .3, .8); h.position.set(x, y, z); h.userData.p = i * 1.7; g.add(h); return h; });
      return { yeux: { x: .175, y: .56, z: .4 }, bouche: { y: .3, z: .475, k: .95 }, paup: '#aab6d6', haut: 1.14, anim(dt, t, h) { const v = h === 'danse' || h === 'victoire' ? 5 : 1.4; ecl.forEach(e => e.scale.setScalar(.1 + .3 * Math.max(0, Math.sin(t * v + e.userData.p)) ** 3)); } };
    },
    pizza(g) {
      const f = new T.Shape(); f.moveTo(-.55, .34); f.lineTo(.55, .34); f.quadraticCurveTo(.5, .2, .4, .06); f.lineTo(.09, -.55); f.quadraticCurveTo(0, -.68, -.09, -.55); f.lineTo(-.4, .06); f.quadraticCurveTo(-.5, .2, -.55, .34);
      const geo = new T.ExtrudeGeometry(f, { depth: .08, bevelEnabled: true, bevelSize: .03, bevelThickness: .035, bevelSegments: 3 }); geo.translate(0, 0, -.04);
      const fro = dessin(256, 256, (c, w) => { c.fillStyle = '#ffc64f'; c.fillRect(0, 0, w, w); const r = K7.hasard(8); for (let i = 0; i < 130; i++) { c.fillStyle = ['rgba(255,236,160,.5)', 'rgba(232,120,40,.28)', 'rgba(255,246,205,.4)'][i % 3]; c.beginPath(); c.ellipse(r() * w, r() * w, 6 + r() * 22, 4 + r() * 12, r() * 3, 0, 7); c.fill(); } }, { repeter: [1, 1] });
      const m = new T.Mesh(geo, [matiere('#fff', { map: fro, roughness: .5 }), matiere('#e5a13c', { roughness: .7 })]); m.castShadow = m.receiveShadow = true; m.position.y = .68; g.add(m);
      const cr = mesh(new T.CapsuleGeometry(.105, .98, 8, 18), matiere('#cf8a3f', { roughness: .8 }), 0, 1.04, 0); cr.rotation.z = Math.PI / 2; g.add(cr);
      [[-.36, .93, .1], [.37, .88, .095], [.02, .24, .09]].forEach(([x, y, r]) => { const p = mesh(new T.CylinderGeometry(r, r, .035, 22), matiere('#c43b28', { roughness: .55 }), x, y, .082, false); p.rotation.x = Math.PI / 2; g.add(p); });
      const feuille = mesh(sph(.075, 12, 8), matiere('#3f9b3a', { roughness: .6 }), .14, .4, .09, false); feuille.scale.set(1, .5, .2); feuille.rotation.z = .6; g.add(feuille);
      const coul = [[-.29, .5], [.2, .36], [-.14, .22]].map(([x, y], i) => { const c = mesh(new T.CapsuleGeometry(.032, .09, 4, 10), matiere('#ffc64f', { roughness: .4 }), x, y, .02); c.userData.p = i; g.add(c); return c; });
      return { yeux: { x: .165, y: .78, z: .04 }, bouche: { y: .545, z: .1, k: .85 }, paup: '#eeae37', haut: 1.2, anim(dt, t) { coul.forEach(c => c.scale.y = 1 + .35 * Math.sin(t * 1.4 + c.userData.p * 2)); } };
    }
  };

  // ---------- Le visage ----------
  const noirMat = () => new T.MeshStandardMaterial({ color: '#17131c', roughness: .25 });
  function visage(def, tete) {
    // relief du front au-dessus de chaque œil : les sourcils glissent dessus au lieu de flotter
    const solides = [], ray = new T.Raycaster(), n = new T.Vector3(); tete.updateMatrixWorld(true); tete.traverse(m => { if (m.isMesh && !m.isInstancedMesh) solides.push(m); });
    const relief = s => { const l = []; for (let y = .15; y < .42; y += .03) { ray.set(new T.Vector3(s * def.yeux.x, def.yeux.y + y, 3), new T.Vector3(0, 0, -1)); const c = ray.intersectObjects(solides, false)[0]; if (!c || c.point.z < def.yeux.z - .3) break; n.copy(c.face.normal).transformDirection(c.object.matrixWorld); l.push({ y, z: c.point.z - def.yeux.z, rx: -Math.asin(clamp(n.y, -.9, .9)) * .8, ry: Math.atan2(n.x, Math.max(.2, n.z)) * .8 }); } return l.length ? l : [{ y: .19, z: .05, rx: 0, ry: 0 }]; };
    const v = new T.Group(); tete.add(v);
    const blanc = matiere('#ffffff', { roughness: .22 }), noir = noirMat(), paupMat = matiere(def.paup, { roughness: .6, side: T.DoubleSide });
    const yeux = [-1, 1].map(s => {
      const o = new T.Group(); o.position.set(s * def.yeux.x, def.yeux.y, def.yeux.z);
      const plat = new T.Group(); plat.scale.z = .72; o.add(plat);
      plat.add(mesh(sph(.142, 26, 20), blanc, 0, 0, 0, false));
      const pup = new T.Group();
      const p = mesh(sph(.072, 20, 14), noir, 0, 0, 0, false); p.scale.z = .3; pup.add(p);
      const ec = mesh(sph(.021, 10, 8), new T.MeshBasicMaterial({ color: '#fff' }), .026, .03, .02, false); ec.scale.z = .4; pup.add(ec);
      plat.add(pup);
      const pa = mesh(new T.SphereGeometry(.15, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), paupMat, 0, 0, 0, false); plat.add(pa);
      const so = mesh(new T.CapsuleGeometry(.021, .15, 4, 10), noir, 0, .215, .06, false); so.rotation.z = Math.PI / 2; o.add(so);
      v.add(o); return { o, pup, pa, so, s, front: relief(s) };
    });
    const B = {};
    if (def.bouche) {
      const b = new T.Group(); b.position.set(0, def.bouche.y, def.bouche.z); b.scale.setScalar(def.bouche.k); v.add(b);
      const fond = new T.MeshStandardMaterial({ color: '#4a0f1c', roughness: .6, side: T.DoubleSide }), langue = matiere('#ff6f7d', { side: T.DoubleSide });
      const arc = (inv) => { const m = mesh(new T.TorusGeometry(.13, .02, 8, 22, Math.PI * .8), noir, 0, inv ? -.12 : .1, 0, false); m.rotation.z = inv ? Math.PI * .1 : Math.PI * 1.1; const g = new T.Group(); g.add(m); return g; };
      B.sourire = arc(false); B.triste = arc(true);
      const grand = new T.Group(), d = new T.Shape(); d.moveTo(-.17, .075); d.quadraticCurveTo(0, .115, .17, .075); d.bezierCurveTo(.175, -.09, .09, -.16, 0, -.16); d.bezierCurveTo(-.09, -.16, -.175, -.09, -.17, .075);
      grand.add(mesh(new T.ShapeGeometry(d, 18), fond, 0, 0, 0, false));
      const l = new T.Shape(); l.absellipse(0, -.105, .088, .052, 0, 7); grand.add(mesh(new T.ShapeGeometry(l, 16), langue, 0, 0, .004, false));
      const de = new T.Shape(); de.moveTo(-.135, .078); de.quadraticCurveTo(0, .108, .135, .078); de.lineTo(.12, .035); de.quadraticCurveTo(0, .058, -.12, .035); grand.add(mesh(new T.ShapeGeometry(de, 10), new T.MeshStandardMaterial({ color: '#fff', side: T.DoubleSide }), 0, 0, .005, false));
      B.ouvert = grand;
      const rond = new T.Group(), r = mesh(new T.CircleGeometry(.085, 28), fond, 0, -.02, 0, false); r.scale.y = 1.25; rond.add(r); const ro = mesh(new T.TorusGeometry(.085, .014, 8, 28), noir, 0, -.02, 0, false); ro.scale.y = 1.25; rond.add(ro); B.o = rond;
      const plat = new T.Group(), pl = mesh(new T.CapsuleGeometry(.019, .19, 4, 10), noir, 0, 0, 0, false); pl.rotation.z = Math.PI / 2; plat.add(pl); B.plat = plat;
      const gr = new T.Group(); gr.add(mesh(boite(.33, .125, .02, .05), matiere('#fff'), 0, 0, 0, false)); [-.09, -.03, .03, .09].forEach(x => gr.add(mesh(new T.BoxGeometry(.008, .11, .006), noir, x, 0, .011, false))); gr.add(mesh(new T.BoxGeometry(.3, .007, .006), noir, 0, 0, .011, false)); B.dents = gr;
      Object.values(B).forEach(x => { x.visible = false; b.add(x); });
    }
    return { v, yeux, B };
  }

  // ---------- Les humeurs ----------
  // o : ouverture des paupières (1 fermé, 0 ouvert), y : taille des yeux, s : inclinaison des sourcils, h : hauteur des sourcils
  const HUM = {
    repos: { o: .2, y: 1, s: 0, h: 0, b: 'sourire' }, rire: { o: .98, y: 1, s: -.2, h: .05, b: 'ouvert' }, choc: { o: -.1, y: 1.28, s: -.18, h: .1, b: 'o' },
    applaudir: { o: .25, y: 1, s: -.1, h: .03, b: 'ouvert' }, ennui: { o: .41, y: 1, s: .04, h: -.03, b: 'plat' }, reflechir: { o: .27, y: 1, s: .22, h: 0, b: 'plat' },
    pret: { o: .22, y: 1, s: -.12, h: .03, b: 'sourire' }, victoire: { o: .05, y: 1.12, s: -.2, h: .08, b: 'ouvert' }, triste: { o: .36, y: 1, s: -.5, h: 0, b: 'triste' },
    peur: { o: 0, y: 1.18, s: -.42, h: .06, b: 'dents' }, colere: { o: .28, y: 1, s: .5, h: -.05, b: 'dents' }, danse: { o: .4, y: 1, s: -.12, h: .04, b: 'ouvert' }, fier: { o: .38, y: 1, s: .12, h: 0, b: 'sourire' }
  };
  const REPOS = [-.21, .14, .37, .21, .14, .37];
  function mains(h, t, p) { // positions des mains [gx gy gz dx dy dz] selon l'humeur
    const c = Math.sin(t * 13 + p);
    switch (h) {
      case 'rire': return [-.08, .27, .33, .27, .16 + .1 * Math.abs(Math.sin(t * 8 + p)), .42];
      case 'choc': case 'peur': return [-.5, .72 + .02 * c, .24, .5, .72 - .02 * c, .24];
      case 'applaudir': { const e = .055 + .13 * Math.abs(Math.sin(t * 9 + p)); return [-e, .42, .46, e, .42, .46]; }
      case 'reflechir': return [-.05, .2, .38, .16, .6 + .015 * Math.sin(t * 5), .48];
      case 'pret': return [-.21, .14, .37, .46, .62 + .02 * Math.sin(t * 4), .34];
      case 'victoire': return [-.52, 1.1 + .1 * Math.sin(t * 12 + p), .1, .52, 1.1 + .1 * Math.cos(t * 12 + p), .1];
      case 'triste': return [-.08, .12, .32, .08, .12, .32];
      case 'colere': return [-.34, .3 + .03 * c, .3, .34, .3 - .03 * c, .3];
      case 'fier': return [-.33, .2, .12, .33, .2, .12];
      case 'danse': return [-.45, .5 + .42 * Math.sin(t * 7.2 + p), .25, .45, .5 - .42 * Math.sin(t * 7.2 + p), .25];
      default: return REPOS;
    }
  }

  K7.creerPerso = (teteId, o = {}) => {
    const def0 = K7.TETES.find(x => x.id === teteId) || K7.TETES[0], couleur = o.couleur || def0.pull;
    const racine = new T.Group(), corps = new T.Group(); racine.add(corps);
    const pull = matiere(couleur, { roughness: .85 }), jean = matiere('#2e3a5c', { roughness: .9 }), gant = matiere('#fff4e2', { roughness: .6 }), semelle = matiere('#fff4e2');
    const torse = mesh(new T.CapsuleGeometry(.245, .2, 10, 26), pull, 0, .26, 0); torse.scale.set(1.08, 1, .9); corps.add(torse);
    const col = mesh(new T.TorusGeometry(.13, .045, 10, 24), pull, 0, .5, 0); col.rotation.x = Math.PI / 2; corps.add(col);
    // jambes assises / debout
    const chaussure = (x, y, z) => { const c = new T.Group(); c.add(mesh(boite(.17, .12, .28, .055), pull, 0, 0, .03)); c.add(mesh(boite(.18, .045, .3, .02), semelle, 0, -.06, .03)); c.position.set(x, y, z); return c; };
    const assis = new T.Group(), debout = new T.Group(); corps.add(assis, debout);
    [-1, 1].forEach(s => {
      const cu = mesh(new T.CapsuleGeometry(.092, .24, 6, 14), jean, s * .14, .08, .2); cu.rotation.x = Math.PI / 2; assis.add(cu);
      assis.add(mesh(new T.CapsuleGeometry(.078, .24, 6, 14), jean, s * .15, -.13, .37)); assis.add(chaussure(s * .15, -.34, .41));
      const j = new T.Group(); j.position.set(s * .125, .06, 0); j.add(mesh(new T.CapsuleGeometry(.088, .3, 6, 14), jean, 0, -.2, 0)); j.add(chaussure(0, -.43, .05)); debout.add(j);
    });
    debout.visible = false;
    const tete = new T.Group(); tete.position.y = .52; corps.add(tete);
    const forme = new T.Group(); tete.add(forme);
    const def = FAB[def0.id](forme), vis = visage(def, forme);
    // mains et bras
    const main = s => { const m = new T.Group(); const p = mesh(sph(.105, 18, 14), gant); p.scale.set(1, .92, .82); m.add(p); const pc = mesh(new T.CapsuleGeometry(.036, .06, 4, 10), gant, -s * .035, .095, .03); pc.rotation.z = s * .35; m.add(pc); corps.add(m); return m; };
    const mg = main(-1), md = main(1), gBras = new T.CylinderGeometry(.058, .05, 1, 12); gBras.translate(0, .5, 0);
    const brasG = mesh(gBras, pull), brasD = mesh(gBras, pull); corps.add(brasG, brasD);
    const M = REPOS.slice(), haut = new T.Vector3(0, 1, 0), v1 = new T.Vector3(), v2 = new T.Vector3(), cible = new T.Vector3(0, 1.2, 5);
    const phase = Math.random() * 6; let hum = 'repos', bouche = null, vieBouche = 0, clin = 2 + Math.random() * 3, yaw = 0, pit = 0, rol = 0, ouv = .2, taille = 1, sIncl = 0, sHaut = 0, dy = 0, px = 0, py = 0, basc = 0, jusqua = 0, apres = 'repos';

    const poser = (m, bras, i) => { m.position.set(M[i], M[i + 1], M[i + 2]); v1.set(i ? .235 : -.235, .4, .02); v2.copy(m.position).sub(v1); const l = v2.length(); bras.position.copy(v1); bras.scale.y = Math.max(.05, l - .05); bras.quaternion.setFromUnitVectors(haut, v2.normalize()); };

    const perso = {
      racine, corps, tete, forme, def, id: def0.id, couleur, mains: [mg, md], jambes: debout.children, fige: false,
      get humeur() { return hum; },
      // humeur('rire', 2, 'repos') : rire pendant 2 s puis repos
      ressentir(h, duree, ensuite = 'repos') { hum = HUM[h] ? h : 'repos'; jusqua = duree || 0; apres = ensuite; },
      regarder(v) { cible.copy(v); },
      debout(oui) { assis.visible = !oui; debout.visible = oui; },
      hautTete(out) { return out.set(0, def.haut + .02, 0).applyMatrix4(forme.matrixWorld); },
      maj(dt, t) {
        if (jusqua > 0 && (jusqua -= dt) <= 0) hum = apres;
        const H = HUM[hum], k = 11;
        // regard : la tête tourne, puis les pupilles finissent le mouvement
        v1.copy(cible); corps.worldToLocal(v1); v1.y -= .95;
        const vy = Math.atan2(v1.x, v1.z), vp = -Math.atan2(v1.y, Math.hypot(v1.x, v1.z));
        let tYaw = clamp(vy, -1.05, 1.05) * .82, tPit = clamp(vp, -.5, .5) * .6, tRol = 0, tDy = 0, tBasc = 0;
        const x = t + phase;
        if (hum === 'rire') { tDy = Math.abs(Math.sin(x * 9)) * .085; tPit -= .24 + Math.sin(x * 9) * .1; tRol = Math.sin(x * 4.3) * .13; tBasc = -.1; }
        else if (hum === 'choc') { tBasc = -.16; tDy = .02; tRol = Math.sin(x * 34) * .015; }
        else if (hum === 'peur') { tBasc = -.12; tRol = Math.sin(x * 38) * .035; tDy = -.04; }
        else if (hum === 'victoire') { tDy = Math.abs(Math.sin(x * 6.4)) * .3; tRol = Math.sin(x * 6.4) * .16; tPit -= .12; }
        else if (hum === 'danse') { tDy = Math.abs(Math.sin(x * 7.2)) * .13; tRol = Math.sin(x * 7.2) * .24; tYaw += Math.sin(x * 3.6) * .4; }
        else if (hum === 'triste') { tPit += .36; tBasc = .1; tDy = -.035; tYaw *= .3; }
        else if (hum === 'reflechir') { tRol = .15; tPit -= .07; tYaw += .1; }
        else if (hum === 'applaudir') { tDy = Math.abs(Math.sin(x * 9)) * .03; tRol = Math.sin(x * 4.5) * .05; }
        else if (hum === 'ennui') { tRol = .1 + Math.sin(x * .7) * .04; tPit += .1; }
        else if (hum === 'colere') { tRol = Math.sin(x * 40) * .02; tPit += .08; tBasc = .06; }
        else if (hum === 'fier') { tPit -= .16; tBasc = -.06; }
        tDy += Math.sin(x * 2.1) * .008;
        if (!perso.fige) {
          yaw = damp(yaw, tYaw, 7, dt); pit = damp(pit, tPit, 10, dt); rol = damp(rol, tRol, 14, dt); dy = damp(dy, tDy, 20, dt); basc = damp(basc, tBasc, 8, dt);
          tete.rotation.set(pit, yaw, rol); corps.rotation.x = basc; corps.position.y = (perso.assise || 0) + dy; torse.scale.y = 1 + dy * .25 + Math.sin(x * 2.1) * .012;
        }
        // yeux
        px = damp(px, clamp(vy - yaw, -.8, .8), 13, dt); py = damp(py, clamp(-(vp - pit), -.6, .6), 13, dt);
        clin -= dt; const cl = clin < 0 ? Math.sin(clamp(-clin / .15, 0, 1) * Math.PI) : 0; if (clin < -.15) clin = 1.6 + Math.random() * 4;
        ouv = damp(ouv, H.o, 18, dt); taille = damp(taille, H.y, 16, dt); sIncl = damp(sIncl, H.s, 14, dt); sHaut = damp(sHaut, H.h, 14, dt);
        const f = Math.max(ouv, cl);
        vis.yeux.forEach(e => {
          e.pup.position.set(clamp(px * .085, -.052, .052) - e.s * .006, clamp(py * .085, -.045, .045), .118); e.pa.rotation.x = K7.lerp(-1.15, 1.52, clamp(f, 0, 1));
          e.o.scale.setScalar(taille); e.so.rotation.z = Math.PI / 2 - e.s * -sIncl + (hum === 'reflechir' && e.s > 0 ? .2 : 0); const F = e.front, y = clamp((.215 + sHaut + (hum === 'reflechir' && e.s > 0 ? .045 : 0)) * taille, F[0].y, F[F.length - 1].y), i = Math.min(F.length - 1, Math.floor((y - F[0].y) / .03 + 1e-6)), a = F[i], b = F[i + 1] || a, u = (y - a.y) / .03; e.so.position.set(0, y / taille, (a.z + (b.z - a.z) * u + .012) / taille); e.so.rotation.x = a.rx + (b.rx - a.rx) * u; e.so.rotation.y = a.ry + (b.ry - a.ry) * u;
        });
        if (H.b !== bouche) { if (vis.B[bouche]) vis.B[bouche].visible = false; bouche = H.b; if (vis.B[bouche]) vis.B[bouche].visible = true; vieBouche = 0; }
        vieBouche += dt; const vb = vis.B[bouche]; if (vb) { const e = .6 + .4 * K7.rebond(vieBouche / .16); vb.scale.set(e, e * (hum === 'rire' ? 1 + .18 * Math.sin(x * 18) : hum === 'victoire' ? 1.1 : 1), e); }
        // mains
        const c = mains(hum, x, phase); if (!perso.mainsLibres) for (let i = 0; i < 6; i++) M[i] = damp(M[i], c[i], k, dt);
        poser(mg, brasG, 0); poser(md, brasD, 3);
        def.anim?.(dt, t, hum, bouche);
      },
      placerMains(...p) { perso.mainsLibres = p.length === 6; if (perso.mainsLibres) p.forEach((v, i) => M[i] = v); },
      liberer() { racine.removeFromParent(); racine.traverse(n => { if (n.isMesh && n.geometry !== grain) { n.geometry.dispose?.(); [n.material].flat().forEach(m => m?.map?.dispose()); } }); }
    };
    return perso;
  };

  // Le pouf sur lequel chacun s'assoit
  K7.creerPouf = couleur => {
    const pts = [[0, 0], [.4, 0], [.53, .05], [.585, .16], [.57, .28], [.49, .385], [.36, .425], [.2, .405], [0, .395]].map(([x, y]) => new T.Vector2(x, y));
    const g = new T.Group(), c = new T.Color(couleur).multiplyScalar(.62);
    const m = mesh(new T.LatheGeometry(new T.SplineCurve(pts).getPoints(26), 36), matiere(c, { roughness: .95 })); g.add(m);
    const lisere = mesh(new T.TorusGeometry(.572, .014, 8, 44), matiere(c.clone().multiplyScalar(1.5), { roughness: .8 }), 0, .21, 0, false); lisere.rotation.x = Math.PI / 2; g.add(lisere);
    return g;
  };
})();
