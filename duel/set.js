// Le plateau en 3D : décor, lumières, caméras, public, présentateur et candidats.
// Tout passe par l'objet SET. Sans WebGL, chaque fonction est sans effet et le jeu reste jouable.
// Les personnages viennent de persos.js, la loge et le couloir de coulisses.js.
const SET = (() => {
  const no = () => {};
  const api = { ok: false, init: no, shot: no, mood: no, cand: no, desk: no, wall: no, light: no, look: no, turn: no, clap: no, free: no, roll: no, hideDie: no, talk: no, confetti: no, walk: no, here: no, gone: no, votes: no, sweep: no, plunge: no, anchor: () => null, quality: no, q: 0, cols: no, place: no, at: '', put: no, face: no, dance: no, passant: no, reste: no, hall: no, pick: () => null, pic: () => '', plate: no, onstep: no };
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let T, R, scene, cam, W = 1, H = 1, dx = 3.1;

  /* ---------- petits outils ---------- */
  const C = h => new T.Color(h).convertSRGBToLinear();
  const shiny = new Set(); // les matières qui reflètent le studio : leur reflet suit la lumière du plateau
  const M = (c, o = {}) => { const m = new T.MeshStandardMaterial({ color: C(c), roughness: .5, metalness: .05, ...o }); shiny.add(m); return m; };
  // L'opacité d'une matière opaque ne se voit pas à l'écran : elle dit seulement combien elle rayonne (1 pas du tout, 0 à fond), voir makeFx
  const glow = (c, i = 1) => new T.MeshStandardMaterial({ color: C('#000'), emissive: C(c), emissiveIntensity: i, opacity: .12 });
  const mesh = (g, m, x = 0, y = 0, z = 0, p) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); if (p) p.add(o); return o; };
  const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
  const ease = x => x < 0 ? 0 : x > 1 ? 1 : 1 - Math.pow(1 - x, 3);
  // Deux habillages : le plateau rouge et or, et le plateau bleu du Sommet. En bleu, on passe des pupitres (présentation,
  // question de rapidité) aux fauteuils, avec la console et le présentateur en face : seat dit si les fauteuils sont là.
  let blue = false, vio = false, grn = false, or = false, seat = false, cons = null, fp = null; const tints = [];
  const toVio = c => { const h = {}, o = c.clone(); c.getHSL(h); if (h.h < .075 || h.h > .86) o.setHSL(.752, Math.min(1, h.s * .92), Math.min(1, h.l * 1.06)); return o; }; /* le rouge du plateau passe au violet, l'or reste or */
  const toGrn = c => { const h = {}, o = c.clone(); c.getHSL(h); if (h.h < .075 || h.h > .86) o.setHSL(.405, Math.min(1, h.s * .66), h.l * .7); return o; }; /* et au vert tableau pour le Bac barré */
  const toOr = c => { const h = {}, o = c.clone(); c.getHSL(h); if (h.h < .075 || h.h > .86) { if (h.l > .4) o.setHSL(.088, .9, h.l * .62); else o.setHSL(.075, .5, h.l * .2); } return o; }; /* noir et or pour la Grande Soirée : le rouge vif devient or, le rouge sombre presque noir */
  const tint = (col, blue) => { tints.push([col, col.clone(), C(blue), toVio(col), toGrn(col), toOr(col)]); return col; };
  const MT = (red, blue, o) => { const m = M(red, o); tint(m.color, blue); return m; };
  const glowT = (red, blue, i) => { const m = glow(red, i); tint(m.emissive, blue); return m; };
  function paint(w, h) {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 4;
    return { c, g: c.getContext('2d'), t, w, h };
  }
  function rbox(w, h, d, r = .12) {
    const b = Math.min(.06, r * .8), s = new T.Shape(), a = w / 2 - b, e = h / 2 - b;
    s.moveTo(-a + r, -e); s.lineTo(a - r, -e); s.quadraticCurveTo(a, -e, a, -e + r); s.lineTo(a, e - r); s.quadraticCurveTo(a, e, a - r, e);
    s.lineTo(-a + r, e); s.quadraticCurveTo(-a, e, -a, e - r); s.lineTo(-a, -e + r); s.quadraticCurveTo(-a, -e, -a + r, -e);
    const g = new T.ExtrudeGeometry(s, { depth: d - 2 * b, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 3, curveSegments: 6 });
    g.translate(0, 0, -(d - 2 * b) / 2); return g;
  }
  function fit(g, txt, max, size, font = '"Bowlby One","Arial Black",sans-serif') {
    do { g.font = `${size}px ${font}`; size -= 4; } while (g.measureText(txt).width > max && size > 12);
  }

  let PE; // les personnages

  /* ---------- pupitres et candidats ---------- */
  const CI = [0, 1], COL = CI.map(i => TEINTES[i][1]), slots = [];
  api.cols = (a, b) => { [a, b].forEach((c, i) => { if (CI[i] !== c && TEINTES[c]) { CI[i] = c; COL[i] = TEINTES[c][1]; wallDrawn = 0; } }); };
  function makeSlot(k) {
    const g = new T.Group(), s = { g, k, mood: 'idle', av: null, born: 0, talk: 0, blink: 0, next: 2, pose: [-.75, 0, -.75, 0, 0, 0, 0, 0], spot: 0, spotT: 0, px: 0, pz: 0, dir: 0, v: 0, ph: 0, dw: 0, fz: -.62 };
    s.body = mesh(rbox(2, 1.02, .85, .16), M('#777'), 0, .52, 0, g); s.body.castShadow = true;
    const top = mesh(rbox(2.2, .12, 1.04, .05), M('#fff7ea', { roughness: .3 }), 0, 1.08, 0, g); top.castShadow = true;
    s.scr = paint(512, 224); const scr = mesh(new T.PlaneGeometry(1.72, .75), new T.MeshBasicMaterial({ map: s.scr.t, opacity: .8 }), 0, .54, .432, g);
    s.bar = mesh(new T.BoxGeometry(2, .05, .06), glow('#fff', 1), 0, .05, .43, g);
    s.light = new T.SpotLight(C('#fff'), 0, 16, .36, .7, 1.2); s.light.position.set(0, 7.5, 3); s.light.target = g; g.add(s.light);
    const cv = paint(8, 128); const gr = cv.g.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, '#fff'); gr.addColorStop(1, '#000'); cv.g.fillStyle = gr; cv.g.fillRect(0, 0, 8, 128);
    const cg = new T.CylinderGeometry(.12, 1.25, 6.6, 28, 1, true);
    s.cone = mesh(cg, new T.MeshBasicMaterial({ color: C('#fff'), alphaMap: cv.t, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide }), 0, 4.1, -.4, g);
    s.desk = [s.body, top, scr, s.bar];
    const ch = s.chair = new T.Group(), dk = M('#101c44', { metalness: .5, roughness: .35 }); ch.position.z = -.62; ch.visible = false; g.add(ch);
    mesh(new T.CylinderGeometry(.44, .5, .06, 28), dk, 0, .03, 0, ch); mesh(new T.CylinderGeometry(.07, .07, .5, 12), M('#c9d6ee', { metalness: .8, roughness: .25 }), 0, .3, 0, ch);
    mesh(new T.CylinderGeometry(.5, .44, .14, 28), dk, 0, .55, 0, ch).castShadow = true;
    const bk = mesh(rbox(.95, 1, .12, .1), dk, 0, 1.1, -.44, ch); bk.rotation.x = -.1; bk.castShadow = true;
    s.ring = mesh(new T.TorusGeometry(.5, .028, 8, 40), glow('#7fd0ff', 1.5), 0, .47, 0, ch); s.ring.rotation.x = Math.PI / 2;
    scene.add(g); slots[k] = s; api.desk(k, { name: '', big: '' });
  }
  // Les autres, dans le couloir : une fiche légère par personne, sans pupitre ni projecteur, rangée sous le numéro de sa page
  const gens = new Map(), qui = k => typeof k === 'string' ? gens.get(k) : slots[k]; let ngens = 2;
  api.passant = (id, av, l) => {
    if (!api.ok) return; let s = gens.get(id); if (!s) { gens.set(id, s = { k: ngens++, autre: true, g: new T.Group(), mood: 'idle', born: clock - .45, talk: 0, blink: 0, next: 2, pose: [-.75, 0, -.75, 0, 0, 0, 0, 0], px: 0, pz: 0, dir: 0, v: 0, ph: 0, dw: 0, fz: -.62 }); CO.hall.add(s.g); }
    const key = [av, ...l.slice(0, 4)].join(); if (key === s.key) return; s.key = key; if (s.fig) { s.g.remove(s.fig); free(s.fig); } s.col = TEINTES[l[0]][1]; habille(s, av, l[0], l); s.fig.position.z = 0; tasse(s);
  };
  api.reste = ids => { for (const [id, s] of gens) if (!ids.has(id)) { CO.hall.remove(s.g); if (s.fig) free(s.fig); gens.delete(id); } }; // les autres sont partis
  function habille(s, av, c, l) { // le personnage de s, avec sa tenue
    const same = s.av != null, fig = new T.Group(), B = PE.bodyOf(s.col, av), H = PE.wear(PE.headOf(av), av, { c, h: l[1] | 0, l: l[2] | 0, m: l[3] | 0 }), h = H.h; s.av = av;
    h.position.y = av === 4 ? 2.02 : 1.93; h.traverse(o => { if (o.isMesh && !o.material.transparent) o.castShadow = true; }); B.b.add(h);
    s.top = Math.min(1.5, new T.Box3().setFromObject(h).max.y - h.position.y); fig.add(B.up, B.low); fig.position.z = -.62; s.g.add(fig);
    Object.assign(s, { fig, B, H, head: h, face: H.f, born: same || s.autre ? clock - .45 : clock, drawn: '', P: null });
  }
  // Chaque morceau rigide d'un passant ne fait plus qu'une forme, peinte point par point : une quinzaine d'objets à afficher par personne au lieu de soixante
  const PEINT = {};
  function tasse(s) {
    const { B, H } = s, vifs = [H.h, H.f.m, H.f.jaw, B.sway, ...H.sway.map(q => q[0]), ...B.arms.flatMap(a => [a.u, a.e, a.f, a.h]), ...B.legs.map(g => g.k)]; vifs.forEach(o => { if (o) o.userData.live = true; }); s.fig.updateMatrixWorld(true);
    for (const root of [B.b, H.h, B.sway, ...H.sway.map(q => q[0]), ...B.legs.flatMap(g => [g.h, g.k])]) {
      if (!root) continue; const inv = root.matrixWorld.clone().invert(), G = new Map(), A = new T.Matrix4(), n3 = new T.Matrix3(), v = new T.Vector3();
      (function go(o) { if (o !== root && (o.userData.live || !o.visible)) return; const m = o.material; if (o.isMesh && m.isMeshStandardMaterial && !m.map && !m.transparent) { const k = [m.emissive.getHex() ? m.uuid : '', m.metalness > .4 ? 1 : 0, m.side].join('|'); if (!G.has(k)) G.set(k, []); G.get(k).push(o); } o.children.forEach(go); })(root);
      G.forEach((L, k) => {
        if (L.length < 2) return; const P = [], N = [], K = [], I = [], m0 = L[0].material, em = m0.emissive.getHex(); let ombre = false;
        L.forEach(o => { const g = o.geometry, p = g.attributes.position, n = g.attributes.normal, b = P.length / 3, c = o.material.color; A.multiplyMatrices(inv, o.matrixWorld); n3.getNormalMatrix(A); const flip = A.determinant() < 0, id = g.index?.array, q = id ? id.length : p.count; ombre = ombre || o.castShadow;
          for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(A); P.push(v.x, v.y, v.z); v.fromBufferAttribute(n, i).applyMatrix3(n3).normalize(); N.push(v.x, v.y, v.z); K.push(c.r, c.g, c.b); }
          for (let i = 0; i < q; i += 3) { const t = [0, 1, 2].map(j => b + (id ? id[i + j] : i + j)); if (flip) t.reverse(); I.push(...t); }
          g.dispose(); if (!em) { shiny.delete(o.material); } if (o.children.length) { o.geometry = new T.BufferGeometry(); } else o.parent.remove(o); });
        const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('color', new T.Float32BufferAttribute(K, 3)); g.setIndex(I);
        const m = em ? m0 : PEINT[k] || (PEINT[k] = M('#fff', { vertexColors: true, roughness: k.split('|')[1] === '1' ? .28 : .55, metalness: k.split('|')[1] === '1' ? .65 : .05, side: m0.side })); if (!em) m.userData.commun = true; const o = new T.Mesh(g, m); o.castShadow = ombre; root.add(o);
      });
    }
  }
  // p : le joueur, pour sa couleur ; lk : sa tenue [couleur, chapeau, lunettes, moustache, danse]
  api.cand = (k, av, p, lk) => {
    const s = slots[k]; if (!s) return;
    if (p !== undefined && s.col !== COL[p]) { const c = s.col = COL[p]; s.pl = p; s.body.material.color.copy(C(c)); s.bar.material.emissive.copy(C(c)); s.ring.material.emissive.copy(C(c)); s.light.color.copy(C(c)).lerp(C('#fff'), .55); s.cone.material.color.copy(C(c)).lerp(C('#fff'), .4); }
    const l = lk || [], key = av == null ? null : [av, s.col, l[1] | 0, l[2] | 0, l[3] | 0].join('|'); if (key === s.key) return;
    s.key = key; if (s.fig) { s.g.remove(s.fig); free(s.fig); s.fig = null; }
    if (av == null) { s.av = null; s.dn = null; return; }
    habille(s, av, p === undefined ? CI[0] : CI[p], l);
  };
  const free = g => g.traverse(o => { if (o.isMesh) { o.geometry.dispose(); [].concat(o.material).forEach(m => { if (m.userData.commun) return; shiny.delete(m); m.map?.dispose(); m.dispose(); }); } }); // rend la mémoire d'un personnage qu'on ne montre plus
  api.desk = (k, o) => {
    const s = slots[k]; if (!s) return; const key = JSON.stringify(o) + s.col; if (s.dk === key) return; s.dk = key; s.nm = o.name;
    const { g, w, h, t } = s.scr; g.fillStyle = '#2d0716'; g.fillRect(0, 0, w, h); g.fillStyle = s.col || '#fff'; g.fillRect(0, h - 16, w, 16);
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff';
    const big = o.big != null && o.big !== ''; fit(g, o.name || '', w - 50, big ? 62 : 88); g.fillText(o.name || '', w / 2, big ? 54 : h / 2 - 6);
    if (big) { g.fillStyle = s.col || '#fff'; fit(g, String(o.big), w - 60, 104); g.fillText(String(o.big), w / 2, 140); }
    t.needsUpdate = true; if (fans[k] && (fans[k].n !== o.name || fans[k].c !== s.col)) fanSign(k, o.name || '');
  };
  api.mood = (k, m) => { const s = k === 'host' ? host : qui(k); if (s) { if (s.mood !== m) s.since = clock; s.mood = m; } };
  api.talk = (k, ms) => { const s = k === 'host' ? host : slots[k]; if (s) s.talk = clock + ms / 1000; };
  api.turn = (k, v = 1) => slots.forEach(s => s.spotT = k === 'both' || s.k === k ? v : 0);

  let host;
  function makeHost() {
    const g = new T.Group(), fig = new T.Group(); g.position.set(0, 0, -2.1);
    const pod = mesh(new T.CylinderGeometry(1.15, 1.3, .42, 48), MT('#8f1a30', '#0d2a7a'), 0, .21, 0, g); pod.receiveShadow = true; mesh(new T.TorusGeometry(1.16, .035, 8, 64), glowT('#ffd27a', '#7fd0ff', 1.3), 0, .42, 0, g).rotation.x = Math.PI / 2;
    const B = PE.bodyOf('#23182b', 1, true), b = B.b; fig.add(B.up, B.low); fig.position.y = .42;
    mesh(new T.PlaneGeometry(.26, .62), M('#fff7ea'), 0, 1.12, .42, b).rotation.x = -.14;
    for (const s of [-1, 1]) { const c = mesh(new T.ConeGeometry(.11, .2, 4), M('#ffc21a'), s * .12, 1.43, .34, b); c.rotation.z = s * Math.PI / 2; c.rotation.x = .2; }
    const h = new T.Group(); h.position.y = 2.06; mesh(rbox(1.24, .96, .74, .2), M('#ff6b52', { roughness: .4 }), 0, 0, 0, h).castShadow = true;
    mesh(rbox(1.08, .8, .06, .12), M('#7a1428'), 0, 0, .36, h); const f = PE.screenOn(.92, .68); f.m.position.z = .398; h.add(f.m);
    for (const s of [-1, 1]) { const a = mesh(new T.CylinderGeometry(.018, .018, .5, 8), M('#fff7ea', { metalness: .6, roughness: .3 }), s * .16, .68, 0, h); a.rotation.z = -s * .5; mesh(new T.SphereGeometry(.07, 16, 12), glow(s < 0 ? '#ffc21a' : '#19c5bb', 1.2), s * .28, .9, 0, h); }
    b.add(h); g.add(fig); scene.add(g);
    g.scale.setScalar(.86); host = { g, fig, B, head: h, top: .75, face: f, mood: 'idle', talk: 0, born: -9, next: 3, blink: 0, pose: [-.5, 0, -.5, 0, 0, 0, 0, 0], host: 1, drawn: '', dw: 0 };
  }
  // pose : [bras gauche x, z, bras droit x, z, tête x, y, z, hauteur]
  function poseOf(s, t) {
    const w = Math.sin(t * 1.7 + (s.k || 0) * 2), e = t - (s.since || 0);
    switch (s.mood) {
      case 'think': return [-.8, 0, -2.25, -.5, -.06, .16 * w, .14, 0];
      case 'done': return [-1.05, .1, -1.05, -.1, .06 * Math.max(0, Math.sin(t * 4)), 0, 0, 0];
      case 'ok': return [-2.9 + .25 * Math.sin(t * 13), -.25, -2.9 - .25 * Math.sin(t * 13), .25, -.12, 0, .1 * Math.sin(t * 6.5), calm ? 0 : Math.abs(Math.sin(t * 6.5)) * .26];
      case 'no': return [-.15, 0, -.15, 0, .42, e < 1.4 ? .4 * Math.sin(t * 9) : 0, 0, -.06];
      default: return s.host ? (t < s.talk ? [-.9 + .35 * Math.sin(t * 3.1), -.35, -1.15 - .35 * Math.sin(t * 2.3), .35, .05 * w, .13 * Math.sin(t * .9), .04 * w, 0] : [-.35, -.1, -.35, .1, 0, .08 * w, 0, 0]) : [-.75, 0, -.75, 0, .03 * w, .1 * Math.sin(t * .7 + s.k), .03 * w, 0];
    }
  }
  // Les candidats entrent et sortent à pied, depuis le fond du plateau. w : marche en cours, hid : parti en coulisses
  api.walk = (k, dir, ms = 3400, delay = 0) => { const s = slots[k]; if (!s || !api.ok) return; if (calm) { s.hid = dir === 'out'; s.w = null; return; } s.hid = false; s.w = { out: dir === 'out', t0: clock + delay / 1000, ms: ms / 1000 }; };
  api.here = () => slots.forEach(s => { s.w = null; s.hid = false; }); api.gone = () => slots.forEach(s => { s.w = null; s.hid = true; });
  function stepFig(s, t) {
    const f = s.fig; f.visible = !s.hid; if (!s.w) { f.position.x = 0; f.position.z = -.62; f.rotation.set(0, 0, 0); return 0; }
    const raw = (t - s.w.t0) / s.w.ms, u = Math.max(0, Math.min(1, raw)); if (raw >= 1) { if (s.w.out) s.hid = true; s.w = null; f.visible = !s.hid; if (!s.hid) { f.position.x = 0; f.position.z = -.62; f.rotation.set(0, 0, 0); } return 0; }
    if (raw < 0) { if (!s.w.out) f.visible = false; return 0; }
    const side = seat ? -1 : s.k ? 1 : -1, A = new T.Vector3(side * (seat ? 6.3 + s.k * 1.1 : 6.3), 0, seat ? -4.7 - s.k * .5 : -4.7), m = new T.Vector3(side * (seat ? 3.6 : 4.6), 0, seat ? -2.6 + s.k * .5 : -1.6); s.g.worldToLocal(A); s.g.worldToLocal(m);
    const at = v => { const e = v * v * (3 - 2 * v), i = 1 - e; return [i * i * A.x + 2 * i * e * m.x, i * i * A.z + 2 * i * e * m.z + e * e * -.62]; }, k = s.w.out ? 1 - u : u, p = at(k), n = at(Math.max(0, Math.min(1, k + (s.w.out ? -.02 : .02))));
    f.position.x = p[0]; f.position.z = p[1]; const dir = Math.atan2(n[0] - p[0], n[1] - p[1]), end = s.w.out ? Math.min(1, u * 6) : Math.min(1, (1 - u) * 5); f.rotation.y = dir * end; f.rotation.z = .07 * Math.sin(t * 9) * end; return end;
  }
  // Hors du plateau : dans la loge on pose sur le podium, dans le couloir on marche. Le jeu donne la place, la direction et la vitesse
  api.put = (k, x, z, dir, v = 0) => { const s = qui(k); if (s) { s.px = x; s.pz = z; if (dir != null) s.dir = dir; s.v = v; } };
  api.face = a => { yaw = a; }; let yaw = 0;
  function stepOut(s, t, dt) {
    const f = s.fig; f.visible = true; f.position.x = f.position.z = 0; f.rotation.x = f.rotation.z = 0; if (place === 'loge') { s.g.position.set(0, .17, 0); s.g.rotation.y = 0; s.ry = calm ? yaw : damp(s.ry || 0, yaw, 9, dt); f.rotation.y = s.ry; return 0; }
    s.g.position.set(s.px, 0, s.pz); s.g.rotation.y = 0; const d = Math.atan2(Math.sin(s.dir - (s.ry || 0)), Math.cos(s.dir - (s.ry || 0))); s.ry = (s.ry || 0) + d * (1 - Math.exp(-11 * dt)); f.rotation.y = s.ry; s.ph += (s.v > 3.7 ? 3.7 * (s.v / 3.7) ** .45 : s.v) * dt * 2.75; /* quand on court, de plus grandes enjambées */ const pas = Math.floor(s.ph / Math.PI + .5); if (pas !== s.pas) { s.pas = pas; if (s.v > .5) api.onstep(s.px, s.k === 0); } return Math.min(1, s.v / 2);
  }
  // Danse de victoire : sur le plateau, on saute d'abord par-dessus son pupitre. id vide : on arrête
  api.dance = (k, id) => { const s = qui(k); if (!s) return; if (id == null) { s.dn = null; return; } if (s.dn?.id === id) return; s.dn = { id, t0: clock }; s.last = s.dn; };
  function animFig(s, t, dt) {
    if (!s.fig) return; const { arms, legs, up, sway } = s.B, off = place !== 'stage' && !s.host, go = s.host ? 0 : off ? stepOut(s, t, dt) : stepFig(s, t), run = go > .15, ph = off ? s.ph : t * 9, sw = Math.sin(ph), q = s.pose;
    const p = run ? [-.35 + .8 * sw * go, -.08, -.35 - .8 * sw * go, .08, .04, 0, 0, Math.abs(Math.cos(ph)) * .1 * go] : poseOf(s, t); for (let i = 0; i < 8; i++) q[i] = damp(q[i], p[i], run ? 26 : s.mood === 'ok' ? 18 : 9, dt);
    const sit = seat && !off && !s.host && !s.w, L = run ? [-.75 * sw * go, 0, .95 * Math.max(0, Math.cos(ph)) * go, .75 * sw * go, 0, .95 * Math.max(0, -Math.cos(ph)) * go] : sit ? [-1.5, -.1, 1.42 + .1 * Math.sin(t * 1.3), -1.5, .1, 1.42 - .1 * Math.sin(t * 1.3)] : [0, 0, 0, 0, 0, 0], lg = s.lg = (s.lg || L).map((v, i) => damp(v, L[i], run ? 26 : 9, dt));
    const w = s.dw = calm ? (s.dn ? 1 : 0) : damp(s.dw, s.dn && !run ? 1 : 0, 9, dt), D = w > .004 && s.last ? PE.dance(s.last.id, calm ? .35 : t - s.last.t0) : null, mx = (a, b) => a + (b - a) * w;
    [[-1, q[0], q[1], 'e0', 'h0'], [1, q[2], q[3], 'e1', 'h1']].forEach(([sd, x, z, e, h], i) => { let [E, F] = PE.reach(sd, x, z); if (D) { E = PE.mixv(E, D[e], w); F = PE.mixv(F, D[h], w); } PE.bend(arms[i], E, F); const g = D?.fat ? mx(1, D.fat) : 1; arms[i].u.scale.x = arms[i].u.scale.z = g; });
    arms[0].L.visible = !!D?.el && w > .5; const T0 = D ? D.t : [0, 0, 0], H = D ? D.hd : [0, 0, 0], l = D ? D.l : lg; up.rotation.set(T0[0] * w + (run ? .1 * go : 0), T0[1] * w, T0[2] * w); s.head.rotation.set(D ? mx(q[4], H[0]) : q[4], D ? mx(q[5], H[1]) : q[5], D ? mx(q[6], H[2]) : q[6]);
    legs.forEach((g, i) => { g.h.rotation.set(mx(lg[i * 3], l[i * 3]), 0, mx(lg[i * 3 + 1], l[i * 3 + 1])); g.k.rotation.x = mx(lg[i * 3 + 2], l[i * 3 + 2]); });
    if (!calm) { if (sway) sway.rotation.z = .16 * Math.sin(t * (run ? 9 : 2.6) + (s.k || 0)) + (D ? .2 * Math.sin(t * 8) * w : 0); s.H?.sway.forEach(([o, ax, a, b]) => { o.rotation[ax] = a + b * (.35 * Math.sin(t * 2.3) + (run || D ? Math.sin(t * 9) : 0)); }); }
    const a = t - s.born, drop = s.host || a > 1 || calm ? 0 : a < .45 ? 4.5 * (1 - (a / .45) ** 2) : .35 * Math.abs(Math.sin((a - .45) * 9)) * (1 - a); let hop = 0;
    if (seat && !s.host) s.chair.position.y = damp(s.chair.position.y, s.dn ? -1.75 : 0, 5, dt); /* le fauteuil descend sous le plateau pendant la danse */
    if (!off && !s.host && !s.w) { const to = s.dn ? (seat ? .85 : 1.4) : -.62; if (to !== s.fz) { s.fj = { a: s.fz, t0: t }; s.fz = to; } let z = s.fz; if (s.fj) { const u = calm ? 1 : (t - s.fj.t0) / .72; if (u < 1) { z = s.fj.a + (s.fz - s.fj.a) * soft((u - .12) / .76); hop = (seat ? .7 : 1.75) * Math.sin(u * Math.PI) ** .6; } else s.fj = null; } s.fig.position.z = z; }
    s.fig.position.y = (s.host ? .42 : 0) + q[7] + drop + hop + (D ? D.y * w : 0); if (D) { s.fig.position.x += D.x * w; s.fig.rotation.x += D.r[0] * w; s.fig.rotation.y += D.r[1] * w; s.fig.rotation.z += D.r[2] * w; } s.fig.scale.y = 1 + .012 * Math.sin(t * 2.2 + (s.k || 0));
    if (t > s.next) { s.blink = t + .13; s.next = t + 1.8 + Math.random() * 3.5; }
    const talk = t < s.talk ? Math.round(Math.abs(Math.sin(t * 11) * Math.sin(t * 5.3)) * 5) / 5 : 0, md = s.dn && s.mood === 'idle' ? 'ok' : s.mood, key = md + (t < s.blink) + talk;
    if (key !== s.drawn) { s.drawn = key; PE.drawFace(s.face.p, s.host ? PE.HOST : PE.STY[s.av], md, t < s.blink, talk, s.face.q); if (s.face.jaw) s.face.jaw.rotation.x = talk * .5 + (md === 'ok' ? .28 : 0); }
  }

  /* ---------- écran géant ---------- */
  let wp, wall = { k: 'logo' }, wallAt = 0, wallDrawn = 0; const WK = 1.5; // finesse de l'image du mur
  const safe = { t: 0, b: 1, l: 0, r: 1 }; // part du mur que rien ne cache : sous le bandeau des scores, au-dessus ou à côté de la tête du présentateur
  function seeWall(dt) {
    const v = tmp.v, y = (Y, x = 0, z = -5.35) => { v.set(x, Y, z).project(cam); return (1 - v.y) / 2 * H; }; cam.updateMatrixWorld();
    const a = y(6.16), b = y(1.74), d = Math.max(1, b - a), hp = host.g.position, hy = y(2.72, hp.x, hp.z), hx = v.x, wx = (y(3.9, 1.9), v.x), wc = (y(3.9), v.x);
    let tp = Math.max(0, Math.min(.6, (box.y - a) / d)), bt = Math.min(1, (Math.min(Math.abs(hx - wc) < Math.abs(wx - wc) ? hy : 1e9, box.y + box.h) - a) / d);
    if (bt - tp < .34) bt = Math.min(1, tp + .34);
    const wl = (y(3.9, -4.27, -4.73), v.x), wr = (y(3.9, 4.27, -4.73), v.x), ww = Math.max(.01, wr - wl), hw = Math.abs((y(2.5, hp.x + .62, hp.z), v.x) - hx), px = q => (q / W * 2 - 1 - wl) / ww; let lf = Math.max(0, px(box.x)), rt = Math.min(1, px(box.x + box.w)); const hc = (hx - wl) / ww, hh = hw / ww;
    if (hc > .68 && hc - hh < rt) rt = hc - hh; else if (hc < .32 && hc + hh > lf) lf = hc + hh; if (rt - lf < .4 || rt < .4 || lf > .6) { lf = 0; rt = 1; }
    const go = { t: tp, b: bt, l: lf, r: rt }; for (const k in go) safe[k] = dt === 0 ? go[k] : damp(safe[k], go[k], 6, dt);
  }
  let ferA = null; // Le Bras de fer : d'où part le curseur, où il va, depuis quand
  api.wall = w => { if (JSON.stringify(w) !== JSON.stringify(wall)) { if (w.k === 'fer') { const was = ferA && wall.k === 'fer' ? ferPos(clock) : w.p; if (!ferA || ferA.to !== w.p || wall.k !== 'fer') ferA = { from: was, to: w.p, at: clock }; if (wall.k === 'fer') w = { ...w, now: 1 }; } if (w.now) wallAt = clock - 1; else if (w.k !== 'num' || wall.k !== 'num') wallAt = clock; else wallAt = clock - .25; wall = w; wallDrawn = 0; } };
  const ferPos = t => { const u = Math.max(0, Math.min(1, (t - ferA.at) / 1.3)), e = u * u * (3 - 2 * u); return ferA.from + (ferA.to - ferA.from) * e; };
  const WC = { map: ['#d8303f', '#b3202f'], bet: ['#7f43e6', '#6229c2'], bac: ['#2f9d63', '#1f7a4a'] }, WN = { map: 'CARTE', bet: 'MISE', bac: 'BAC' };
  api.spin = (to, u) => to * (1 - (1 - u) ** 3); // l'angle de la roue, de 0 à 1 du temps : le même calcul sur les deux écrans
  function drawWall(t) {
    const { g } = wp, w = 768, h = 400, a = ease((t - wallAt) / .45), zs = Math.min(1, (safe.b - safe.t) / .84, Math.max(.6, (safe.r - safe.l) * 1.08)), cy = (safe.t + safe.b) / 2 * h, cx = (safe.l + safe.r) / 2 * w, c1 = wall.c || (blue ? '#1f5fe0' : vio ? '#7a3ae0' : grn ? '#2f7d55' : or ? '#a8751a' : '#e2303f'), c2 = wall.d || (blue ? '#0a1d6b' : vio ? '#2a0f5c' : grn ? '#17442f' : or ? '#1d1206' : '#9d1730');
    g.setTransform(WK, 0, 0, WK, 0, 0); g.globalAlpha = 1; g.fillStyle = c2; g.fillRect(0, 0, w, h);
    g.save(); g.translate(cx, cy + 20); g.rotate(calm ? 0 : t * (grn ? .025 : .07)); g.fillStyle = c1; if (grn) g.globalAlpha = .3;
    for (let i = 0; i < 12; i++) { g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, w, i * Math.PI / 6, i * Math.PI / 6 + Math.PI / 12); g.fill(); } g.restore();
    const rg = g.createRadialGradient(cx, cy, 20, cx, cy, w * .6); rg.addColorStop(0, '#ffffff30'); rg.addColorStop(1, '#00000066'); g.fillStyle = rg; g.fillRect(0, 0, w, h);
    if (grn) { g.globalAlpha = 1; g.strokeStyle = '#ffffff2e'; g.lineWidth = 5; g.setLineDash([26, 9, 5, 9]); g.strokeRect(22, 22, w - 44, h - 44); g.setLineDash([]); g.fillStyle = '#ffffff12'; for (let i = 0, r = 7; i < 46; i++) { r = (r * 73 + 41) % 1013; const x = r / 1013 * w, y = (r * 7 % 997) / 997 * h; g.fillRect(x, y, 30 + r % 90, 3 + r % 4); } }
    g.save(); g.translate(cx, cy); g.scale(zs * (.5 + .5 * a), zs * (.5 + .5 * a)); g.globalAlpha = a; g.textAlign = 'center'; g.textBaseline = 'middle';
    const mx = W / H < .8 ? w * (['host', 'dice', 'p0', 'p1'].includes(shot) ? .5 : vio && shot === 'wall' ? .62 : .84) : (w * (safe.r - safe.l) - 56) / zs;
    const deux = s => { // un nom trop long pour tenir en gros sur une ligne passe sur deux lignes, coupé au plus équilibré
      const v = s.split(' '); if (v.length < 2) return null; fit(g, s, mx, 138); if (parseInt(g.font) >= 60) return null;
      let b = null; for (let i = 1; i < v.length; i++) { const l = [v.slice(0, i).join(' '), v.slice(i).join(' ')], m = Math.max(g.measureText(l[0]).width, g.measureText(l[1]).width); if (!b || m < b.m) b = { m, l }; } return b.l; };
    const put = (s, y, size, col, max = mx) => { fit(g, s, max, size); g.lineJoin = 'round'; g.lineWidth = Math.max(8, size * .13); g.strokeStyle = blue ? '#03103a' : vio ? '#170636' : grn ? '#0a2015' : or ? '#160c02' : '#2d0716'; g.strokeText(s, 0, y + size * .04); g.fillStyle = col; g.fillText(s, 0, y); };
    const star = (x, y, r, c = '#ffc21a', rot = 0) => { g.beginPath(); for (let i = 0; i < 10; i++) { const q = -Math.PI / 2 + rot + i * Math.PI / 5, d = i % 2 ? r * .46 : r; g.lineTo(x + Math.cos(q) * d, y + Math.sin(q) * d); } g.closePath(); g.lineJoin = 'round'; g.lineWidth = r * .3; g.strokeStyle = '#160c02'; g.stroke(); g.fillStyle = c; g.fill(); };
    if (wall.k === 'soir') { // le nom de l'émission, sous trois étoiles qui s'allument
      [[-96, -124, 27], [0, -138, 35], [96, -124, 27]].forEach(([x, y, r], i) => { const k = calm ? 1 : ease((t - wallAt - .25 - i * .22) / .5); if (k > 0) star(x, y, r * k * (calm ? 1 : 1 + .07 * Math.sin(t * 2.6 + i * 1.9)), '#ffc21a', (1 - k) * 2); });
      put('LA GRANDE', -58, 74, '#fff', 540); put('SOIRÉE', 102, 152, '#ffc21a', 620);
    }
    else if (wall.k === 'roue') { // la roue des épreuves : on voit son arc, l'aiguille est en haut
      const n = 12, th = Math.PI * 2 / n, R0 = 400, y0 = 274, u = wall.ms ? Math.min(1, (wall.at + (t - wallAt) * 1000) / wall.ms) : 0, ang = wall.ms ? api.spin(wall.to, u) : calm ? 0 : .1 * Math.sin(t * .9), done = wall.ms && u >= 1, blink = done && !calm && Math.floor(t * 5) % 2, at = ((-Math.PI / 2 - ang) / th % n + n) % n, win = Math.floor(at);
      g.globalAlpha = 1; g.save(); g.translate(0, y0); g.rotate(ang);
      for (let i = 0; i < n; i++) { const m = wall.m[i % wall.m.length], c = WC[m] || WC.map; g.fillStyle = done && i === win ? blink ? '#fff0c0' : c[0] : c[Math.floor(i / wall.m.length) % 2]; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, R0, i * th, (i + 1) * th); g.closePath(); g.fill(); if (done && i !== win) { g.fillStyle = '#0008'; g.fill(); } g.strokeStyle = '#ffd166'; g.lineWidth = 5; g.stroke();
        g.save(); g.rotate((i + .5) * th + Math.PI / 2); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '44px "Bowlby One","Arial Black",sans-serif'; g.lineJoin = 'round'; g.lineWidth = 7; g.strokeStyle = '#0007'; g.strokeText(WN[m], 0, -312); g.fillStyle = done && i === win && blink ? '#2a1804' : '#fff'; g.fillText(WN[m], 0, -312); g.restore(); }
      g.lineWidth = 24; g.strokeStyle = '#8a5a12'; g.beginPath(); g.arc(0, 0, R0 + 4, 0, 7); g.stroke(); g.lineWidth = 5; g.strokeStyle = '#ffe08a'; g.beginPath(); g.arc(0, 0, R0 + 15, 0, 7); g.stroke();
      for (let i = 0; i < 48; i++) { const q = i * Math.PI / 24; g.fillStyle = (i + Math.floor(t * 7)) % 3 ? '#ffc21a' : '#fff7d6'; g.beginPath(); g.arc(Math.cos(q) * (R0 + 4), Math.sin(q) * (R0 + 4), 6, 0, 7); g.fill(); }
      g.fillStyle = '#2a1a06'; g.beginPath(); g.arc(0, 0, 150, 0, 7); g.fill(); g.lineWidth = 9; g.strokeStyle = '#ffd166'; g.stroke(); g.restore();
      const kick = wall.ms && u < 1 && !calm ? (1 - at % 1) * .42 * Math.min(1, (1 - u) * 6) : 0; g.save(); g.translate(0, y0 - R0 - 26); g.rotate(-kick); g.fillStyle = '#fff'; g.strokeStyle = '#160c02'; g.lineWidth = 9; g.lineJoin = 'round'; g.beginPath(); g.moveTo(-27, -22); g.lineTo(27, -22); g.lineTo(0, 62); g.closePath(); g.stroke(); g.fill(); g.restore();
    }
    else if (wall.k === 'stars') { // les étoiles de chacun, face à face
      [[-1, wall.a, wall.sa, wall.ca], [1, wall.b, wall.sb, 1 - wall.ca]].forEach(([sd, n, v, c]) => { g.save(); g.translate(sd * 178, 0); put(n, -112, 58, COL[c], 310); g.translate(-56, 34); put(String(v), 0, 168, '#fff', 150); g.translate(112, -4); star(0, 0, 52 * (calm ? 1 : 1 + .06 * Math.sin(t * 3 + sd))); g.restore(); });
      put('–', 30, 90, '#ffe9c4', 80);
    }
    else if (wall.k === 'fer') { // le bras de fer : un rail, un curseur, chacun tire de son côté
      const p = ferPos(t), X = 296, G = wall.G, near = Math.abs(p) >= G - 2; g.globalAlpha = a;
      [[-1, wall.a, wall.ca], [1, wall.b, 1 - wall.ca]].forEach(([sd, n, c]) => { g.save(); g.translate(sd * 204, 0); put(n, -112, 52, COL[c], 230); g.restore(); });
      g.lineCap = 'round'; g.lineWidth = 58; g.strokeStyle = '#160c02'; g.beginPath(); g.moveTo(-X, 6); g.lineTo(X, 6); g.stroke(); g.lineWidth = 44;
      [[-X, 0, wall.ca], [X, 0, 1 - wall.ca]].forEach(([x0, x1, c]) => { g.strokeStyle = COL[c]; g.globalAlpha = a * .5; g.beginPath(); g.moveTo(x0, 6); g.lineTo(x1, 6); g.stroke(); }); g.globalAlpha = a;
      const px = p / G * X; g.lineCap = 'butt'; g.strokeStyle = COL[p < 0 ? wall.ca : 1 - wall.ca]; g.beginPath(); g.moveTo(0, 6); g.lineTo(px, 6); g.stroke();
      g.fillStyle = '#ffffffb0'; for (let i = -G; i <= G; i++) { const x = i / G * X; g.fillRect(x - (i ? 2 : 4), i ? -4 : -18, i ? 4 : 8, i ? 20 : 48); }
      const r = 40 * (calm || !near ? 1 : 1 + .1 * Math.sin(t * 9)); g.fillStyle = '#160c02'; g.beginPath(); g.arc(px, 6, r + 8, 0, 7); g.fill(); g.fillStyle = '#fff7e0'; g.beginPath(); g.arc(px, 6, r, 0, 7); g.fill(); star(px, 8, r * .62);
      if (wall.t != null) put(String(wall.t), -112, 100, wall.hot ? '#ff9385' : '#fff', 160); if (wall.s) put(wall.s, 118, 58, wall.f || '#ffc21a', 640);
      if (wall.x2) { g.save(); g.translate(0, wall.t != null ? 112 : -62); put('×2', 0, wall.t != null ? 72 : 50, '#ffc21a', 140); g.restore(); }
    }
    else if (wall.k === 'logo') { put('LE GRAND', -66, 104, '#fff'); put('DUEL', 62, 176, '#ffc21a'); }
    else if (wall.k === 'bac') { // le nom du jeu à la craie, « BAC » barré d'un grand trait
      put('BAC', -58, 210, '#fff', 520); put('BARRÉ', 108, 96, '#ffe08a', 420); const k = calm ? 1 : ease((t - wallAt - .35) / .5);
      g.strokeStyle = '#ff8a7a'; g.lineCap = 'round'; g.lineWidth = 15; g.beginPath(); g.moveTo(-262, -18); g.lineTo(-262 + 524 * k, -18 - 70 * k); g.stroke(); g.lineWidth = 5; g.strokeStyle = '#ffffff66'; g.beginPath(); g.moveTo(-262, -26); g.lineTo(-262 + 524 * k, -26 - 70 * k); g.stroke();
    }
    else if (wall.k === 'mise') { // le nom du jeu entre deux piles de jetons
      const chip = (x, y, r, c) => { g.fillStyle = '#0006'; g.beginPath(); g.ellipse(x, y + r * .22, r, r * .42, 0, 0, 7); g.fill(); g.fillStyle = c; g.beginPath(); g.ellipse(x, y, r, r * .42, 0, 0, 7); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = r * .1; g.setLineDash([r * .3, r * .3]); g.beginPath(); g.ellipse(x, y, r * .8, r * .33, 0, 0, 7); g.stroke(); g.setLineDash([]); };
      [-1, 1].forEach(sd => { for (let i = 0; i < 5; i++) chip(sd * 338, 150 - i * 26, 64, ['#ffc21a', '#b58bff', '#fff1dc', '#7a3ae0', '#ffc21a'][i]); for (let i = 0; i < 3; i++) chip(sd * 250, 172 - i * 26, 50, ['#b58bff', '#ffc21a', '#fff1dc'][i]); });
      put('LA', -84, 92, '#fff', 300); put('MISE', 40, 196, '#ffc21a', 470);
    }
    else if (wall.k === 'num') { put(String(wall.t), wall.s ? -22 : 6, wall.s ? 250 : 300, wall.hot ? '#ffd9d2' : '#fff'); if (wall.s) put(wall.s, 140, 48, '#ffe9c4'); }
    else if (wall.k === 'top') { // une montagne de lumière, et le nom du jeu
      const P = (pts, c) => { g.fillStyle = c; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.fill(); };
      P([[-390, 210], [-190, 10], [-60, 210]], '#1546c2'); P([[60, 210], [215, -10], [400, 210]], '#1546c2'); P([[-260, 210], [0, -165], [0, 210]], '#4aa8ff'); P([[0, 210], [0, -165], [260, 210]], '#1c55cf');
      P([[0, -165], [-62, -76], [-30, -92], [-8, -62], [0, -84]], '#fff'); P([[0, -165], [0, -84], [22, -60], [38, -88], [62, -76]], '#cfe4ff'); put('LE', -22, 74, '#fff'); put('SOMMET', 92, 158, '#ffc21a');
    }
    else if (wall.k === 'poll') { // résultat du vote : quatre colonnes qui montent
      const up = calm ? 1 : ease((t - wallAt - .1) / 1.1); g.globalAlpha = 1;
      wall.v.forEach((v, i) => { if (v == null) return; const x = -270 + i * 180, h = Math.max(6, v * 2.5 * up); g.fillStyle = '#00000055'; g.fillRect(x - 52, -125, 104, 250); g.fillStyle = VC[i]; g.fillRect(x - 52, 125 - h, 104, h); });
      wall.v.forEach((v, i) => { if (v == null) return; g.save(); g.translate(-270 + i * 180, 0); put('ABCD'[i], 162, 56, '#fff', 120); put(Math.round(v * up) + ' %', Math.max(-150, 100 - v * 2.5 * up), 46, '#fff', 150); g.restore(); });
    }
    else if (wall.k === 'letter') { const k = grn && !calm ? ease((t - wallAt - .1) / .7) : 1; g.save(); if (k < 1) { g.beginPath(); g.rect(-200, -220, 400 * k, 440); g.clip(); } put(wall.t, wall.s ? -18 : 10, wall.s ? 280 : 320, grn ? '#fff7d6' : '#ffc21a'); g.restore(); if (grn) { g.strokeStyle = '#ffe08a'; g.lineCap = 'round'; g.lineWidth = 9; g.beginPath(); g.moveTo(-130, wall.s ? 122 : 172); g.lineTo(-130 + 260 * k, (wall.s ? 122 : 172) - 8 * k); g.stroke(); } if (wall.s) put(wall.s, 168, 50, wall.f || '#ffe9c4'); }
    else if (wall.k === 'vs') { put(wall.a, -108, 92, COL[wall.ca]); put('CONTRE', -4, 50, '#fff'); put(wall.b, 98, 92, COL[1 - wall.ca]); }
    else {
      const y = wall.s ? -34 : 4, c = wall.f || '#fff', l = deux(String(wall.t || ''));
      if (l) { g.font = '40px "Bowlby One","Arial Black",sans-serif'; fit(g, g.measureText(l[0]).width > g.measureText(l[1]).width ? l[0] : l[1], mx, wall.s ? 82 : 104); const z = parseInt(g.font); put(l[0], y - z * .56, z, c); put(l[1], y + z * .56, z, c); }
      else put(wall.t || '', y, 138, c);
      if (wall.s) put(wall.s, 92, 52, '#ffe9c4');
    }
    g.restore(); g.globalAlpha = 1; g.fillStyle = '#00000016'; for (let y = 0; y < h; y += 4) g.fillRect(0, y, w, 1.4);
    wp.t.needsUpdate = true;
  }

  /* ---------- décor ---------- */
  let rim, lensM, bulbs, bulbN, beams = [], crowdH, crowdB, seats = [], clapT = 0, hemi, key, back, conf, confV = [], confT = -99, die, dieF = [];
  const L = { hemi: .6, key: 1.25, op: .06, sp: 1, c: null }, Lt = { hemi: .6, key: 1.25, op: .06, sp: 1, c: null };
  let lightK = 'normal', lightC;
  const lamps = (kind, color) => place === 'loge' ? [.74, 1.12, 0, 1, '#ffe0b0'] : place === 'hall' ? [.6, 1.02, 0, 1, '#ffd9a0'] : (or ? { normal: [.6, 1.25, .08, 1, '#ffe3a8'], tense: [.22, .7, .13, .45, '#ffb03a'], win: [.8, 1.5, .15, 3.2, color || '#ffe08a'], fail: [.27, .64, .08, .3, '#ff6b5a'], dark: [.04, .03, .22, 2.4, '#fff1cf'] }
    : grn ? { normal: [.62, 1.2, .06, 1, '#fff3d6'], tense: [.24, .7, .12, .45, '#7fe0a8'], win: [.78, 1.42, .13, 3.2, color || '#ffe08a'], fail: [.27, .64, .08, .3, '#ff6b5a'], dark: [.05, .04, .2, 2.4, '#e6fff0'] }
    : vio ? { normal: [.58, 1.2, .07, 1, '#ffe2b0'], tense: [.22, .68, .13, .45, '#9a5cff'], win: [.78, 1.45, .14, 3.2, color || '#ffd166'], fail: [.26, .62, .08, .3, '#ff4a5a'], dark: [.05, .04, .2, 2.4, '#e9d6ff'] }
    : blue ? { normal: [.5, 1.05, .09, .8, '#8fc4ff'], tense: [.2, .62, .15, .4, '#3d6bff'], win: [.75, 1.4, .14, 3.2, color || '#9fe0ff'], fail: [.24, .6, .1, .3, '#ff4a5a'], dark: [.05, .05, .2, 2.2, '#bfe0ff'] }
    : { normal: [.62, 1.25, .055, 1, '#ffd9a0'], tense: [.26, .75, .1, .45, '#ff5a48'], win: [.75, 1.4, .13, 3.2, color || '#ffd166'], fail: [.3, .7, .06, .3, '#7f95ff'], dark: [.04, .03, .17, 2.4, '#fff1d6'] })[kind];
  api.light = (kind, color) => {
    if (kind === 'fail' && lightK !== 'fail') oohT = clock; lightK = kind; lightC = color; dive = null; fillT = blue || vio || grn || or ? { normal: 1, win: 1, tense: .45, fail: .16, dark: 0 }[kind] ?? 1 : 1;
    const v = lamps(kind, color); if (v && Lt.c) { [Lt.hemi, Lt.key, Lt.op, Lt.sp] = v; Lt.c.copy(C(v[4])); }
  };
  // La musique redescend, la lumière aussi : les arches s'éteignent de haut en bas, des cercles de lumière tombent des cintres
  // et tous les faisceaux plongent ensemble sur les deux fauteuils. fill : jusqu'où les arches sont allumées (0 en bas, 1 en haut)
  let dive = null, fallD = 5, fill = 1, fillT = 1, wm = null; const rigs = [], soft = v => { v = v < 0 ? 0 : v > 1 ? 1 : v; return v * v * (3 - 2 * v); };
  api.plunge = (ms = 5800) => {
    if (!api.ok) return; const c = lightK === 'win' ? lightC : null; lightK = 'dark'; lightC = undefined; fallD = ms / 1000; dive = { t0: clock, d: fallD, a: lamps('win', c), z: lamps('dark') }; dive.ca = C(dive.a[4]); dive.cz = C(dive.z[4]);
    beams.forEach(b => { b.r0 = [b.rotation.x, b.rotation.z]; }); api.turn('both', 1.7);
  };
  api.clap = (n = 1) => { clapT = Math.max(clapT, n); };
  // Vote du public : chacun allume son boîtier à la couleur de sa réponse, petit à petit, selon les pourcentages donnés
  const VC = ['#ffc21a', '#19c5bb', '#ff6b52', '#b58bff']; let box3, boxV = null;
  api.votes = (p, ms = 9600) => {
    if (!api.ok) return; if (!p) { boxV = null; box3.visible = false; return; }
    const tot = p.reduce((a, n) => a + (n || 0), 0) || 1; boxV = { t0: clock, n: 0, v: seats.map(() => { let r = Math.random() * tot, i = 0; while (i < 3 && (r -= p[i] || 0) > 0) i++; return [i, (.03 + .95 * Math.random() ** .8) * ms / 1000]; }) }; box3.visible = true;
    const off = C('#0b1430'); seats.forEach((_, i) => box3.setColorAt(i, off)); box3.instanceColor.needsUpdate = true;
  };
  // Les projecteurs plongent sur les fauteuils, comme au début d'une question
  let sweepT = -99; api.sweep = () => { if (!calm) sweepT = clock; };
  function floorDraw() {
    const g = fp.g, P = blue ? ['#4aa8ff', '#1546c2', '#061040', '#7fd0ff', '#e6f4ff'] : vio ? ['#b07cff', '#6a2bc4', '#1c0a3d', '#ffc21a', '#fff1dc'] : grn ? ['#4fae7c', '#1f6b45', '#0b2418', '#ffe08a', '#fff7e0'] : or ? ['#c9962e', '#4a3110', '#120b04', '#ffd166', '#fff4d8'] : ['#ff6b52', '#d32a3c', '#6d1229', '#ffc21a', '#fff1dc'];
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; const cg = g.createRadialGradient(512, 512, 60, 512, 512, 512); cg.addColorStop(0, P[0]); cg.addColorStop(.35, P[1]); cg.addColorStop(1, P[2]); g.fillStyle = cg; g.fillRect(0, 0, 1024, 1024);
    g.translate(512, 512); g.fillStyle = '#ffffff14'; for (let i = 0; i < 24; i += 2) { g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 512, i * Math.PI / 12, (i + 1) * Math.PI / 12); g.fill(); }
    [130, 250, 372, 480].forEach((r, i) => { g.strokeStyle = i % 2 ? P[3] : P[4]; g.lineWidth = i % 2 ? 6 : 12; g.globalAlpha = .75; g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke(); });
    fp.t.needsUpdate = true;
  }
  api.look = k => {
    const b1 = k === 'blue' || k === 'desk', v1 = k === 'vio', g1 = k === 'grn', o1 = k === 'or', s1 = k === 'blue'; if (!api.ok || (b1 === blue && v1 === vio && g1 === grn && o1 === or && s1 === seat)) return; const was = blue ? 2 : vio ? 3 : grn ? 4 : or ? 5 : 1; blue = b1; vio = v1; grn = g1; or = o1; seat = s1; const now = blue ? 2 : vio ? 3 : grn ? 4 : or ? 5 : 1; // red, blue (fauteuils), desk (bleu avec pupitres), vio (casino violet et or), grn (tableau vert et craie), or (gala noir et or)
    if (was !== now) { tints.forEach(x => x[0].copy(x[now])); floorDraw(); if (Q > 2) scene.environment = envOf(); }
    furnish();
    api.light(lightK, lightC); wallDrawn = 0; bulbs.last = -1; cut = true; size();
  };
  // Les lieux : le studio, la loge et le couloir. Un seul est visible ; les personnages et les lumières passent de l'un à l'autre
  let place = 'stage', studio, CO = null, hc = { door: 2, x: 0, ordi: false };
  const furnish = () => { const st = place === 'stage'; slots.forEach(s => { s.desk.forEach(o => o.visible = st && !seat); s.chair.visible = st && seat; s.g.visible = st || s.k === 0 || (place === 'hall' && hc.ordi); }); if (cons) cons.visible = seat; };
  api.place = n => {
    if (!api.ok || n === place) return; place = api.at = n; studio.visible = n === 'stage'; CO.loge.visible = n === 'loge'; CO.hall.visible = n === 'hall'; slots.forEach(s => { s.dn = null; s.dw = 0; s.w = null; s.hid = false; s.fj = null; s.fz = -.62; s.ry = 0; s.cone.visible = false; if (s.fig) { s.fig.position.set(0, 0, -.62); s.fig.rotation.set(0, 0, 0); } });
    furnish(); api.light(n === 'stage' ? lightK : 'normal', n === 'stage' ? lightC : undefined); if (n !== 'stage') { [L.hemi, L.key, L.op, L.sp] = [Lt.hemi, Lt.key, Lt.op, Lt.sp]; back.color.copy(C(n === 'loge' ? '#ffc98a' : '#ff9a5c')); if (conf) conf.visible = false; } cut = true; size();
  };
  api.hall = o => { if (!CO) return; if ('door' in o) hc.door = o.door; if ('ordi' in o && o.ordi !== hc.ordi) { hc.ordi = o.ordi; if (o.ordi && slots[1].fig) slots[1].born = clock; furnish(); } CO.set(o); };
  api.plate = (n, c) => CO?.plate(n, TEINTES[c][1]);
  api.pick = (x, y) => { if (!CO || place !== 'hall') return null; const r = new T.Raycaster(); r.setFromCamera({ x: x / W * 2 - 1, y: 1 - y / H * 2 }, cam); return CO.pick(r); };
  let crowdR, crowdA, crowdHands, faceTx, oohT = -9; const fans = [], poles = [];
  function makeCrowd() {
    const skin = ['#f2c7a0', '#d99a6c', '#8d5a3a', '#f6d7bd', '#5f3a26', '#e8b48c'], cloth = ['#19c5bb', '#ffc21a', '#ff6b52', '#f4e9dc', '#3b4a9c', '#c62539', '#5a3a6a', '#4f9d5c', '#e88fb4'], hair = ['#1c1410', '#4a2a18', '#8a5a2c', '#d9a441', '#2a1c2c', '#a8a29a', '#7a2a1c', '#141414'];
    for (const s of [-1, 1]) for (let r = 0; r < 5; r++) {
      mesh(new T.BoxGeometry(1.05, .6 + r * .6, 12.6), MT(r % 2 ? '#4a0d1f' : '#5f1228', r % 2 ? '#081a52' : '#0b2370'), s * (8.7 + r * 1.05), -.3 + r * .3 - .3, -1.2, far);
      mesh(new T.BoxGeometry(.05, .045, 12.6), glowT('#ff8a5c', '#5aa8ff', .8), s * (8.7 + r * 1.05 - .53), .27 + r * .6 - .3, -1.2, far); // liseré lumineux au bord de chaque gradin
      for (let c = 0; c < 13; c++) { const x = s * (8.6 + r * 1.05), z = -6.8 + c * .93 + Math.random() * .25; seats.push([x, .28 + r * .6 - .3, z, s, Math.random() * 6.3, .75 + Math.random() * .5, Math.atan2(-x, 1.2 - z) + (Math.random() - .5) * .3, .92 + Math.random() * .16, Math.random() < .42, .42 + Math.random() * .42, Math.random() < .08 ? .001 : 1]); }
    }
    const n = seats.length, L = p => p.map(([x, y]) => new T.Vector2(x, y));
    // visages : deux yeux et un sourire, peints sur l'avant de la tête
    const f = faceTx = paint(256, 128), g = f.g; g.fillStyle = '#fff'; g.fillRect(0, 0, 256, 128); g.fillStyle = '#1c1014'; for (const x of [54, 74]) { g.beginPath(); g.ellipse(x, 58, 3.2, 5, 0, 0, 7); g.fill(); } g.strokeStyle = '#5a1c1c'; g.lineWidth = 2.6; g.lineCap = 'round'; g.beginPath(); g.arc(64, 68, 8, .25, Math.PI - .25); g.stroke(); g.fillStyle = '#ff7a6a40'; for (const x of [46, 82]) { g.beginPath(); g.arc(x, 69, 5, 0, 7); g.fill(); }
    crowdB = new T.InstancedMesh(new T.LatheGeometry(L([[.3, 0], [.31, .16], [.29, .34], [.25, .48], [.16, .58], [.08, .62], [.075, .7]]), 14), M('#fff', { roughness: .85 }), n);
    crowdH = new T.InstancedMesh(new T.SphereGeometry(.23, 18, 14), M('#fff', { map: f.t, roughness: .7 }), n);
    crowdR = new T.InstancedMesh(new T.SphereGeometry(.247, 16, 9, 0, Math.PI * 2, 0, Math.PI * .56), M('#fff', { roughness: .8 }), n);
    const arm = new T.CylinderGeometry(.062, .05, .42, 8); arm.translate(0, -.21, 0); crowdA = new T.InstancedMesh(arm, M('#fff', { roughness: .85 }), n * 2);
    const hd = new T.SphereGeometry(.07, 8, 6); hd.translate(0, -.45, 0); crowdHands = new T.InstancedMesh(hd, M('#fff', { roughness: .7 }), n * 2);
    seats.forEach((_, i) => { const sk = C(skin[i * 7 % 6]), cl = C(cloth[(i * 5 + (i >> 3)) % 9]); crowdH.setColorAt(i, sk); crowdB.setColorAt(i, cl); crowdR.setColorAt(i, C(hair[(i * 11 + (i >> 2)) % 8])); for (const k of [0, 1]) { crowdA.setColorAt(i * 2 + k, cl); crowdHands.setColorAt(i * 2 + k, sk); } });
    [crowdB, crowdH, crowdR, crowdA, crowdHands].forEach(m => { m.frustumCulled = false; far.add(m); });
    // pancartes de supporters, à gauche pour le premier candidat, à droite pour le second
    [[-9.65, 1.95, 1.1], [9.65, 1.95, .2]].forEach(([x, y, z], k) => { const t = paint(384, 176), h = new T.Group(); h.position.set(x, y, z); h.rotation.y = Math.atan2(-x, 6 - z); const c = mesh(rbox(1.5, .7, .06, .06), M('#fff'), 0, .42, 0, h), b = mesh(new T.PlaneGeometry(1.4, .62), new T.MeshBasicMaterial({ map: t.t, opacity: .9 }), 0, .42, .036, h); mesh(new T.CylinderGeometry(.025, .025, .9, 6), M('#caa46a'), 0, -.2, 0, h); h.visible = false; h.y0 = y; far.add(h); fans[k] = { h, t, n: null }; });
  }
  function fanSign(k, name) {
    const f = fans[k], on = !!name && name !== 'Toi'; f.n = name; f.c = slots[k]?.col; f.h.visible = on; if (!on) return; const { g, w, h, t } = f.t, c = slots[k]?.col || COL[k];
    g.fillStyle = '#fffaf0'; g.fillRect(0, 0, w, h); g.strokeStyle = c; g.lineWidth = 14; g.strokeRect(7, 7, w - 14, h - 14); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#2d0716'; g.font = '40px "Bowlby One","Arial Black",sans-serif'; g.fillText('ALLEZ', w / 2, 48); g.fillStyle = TEINTES[CI[slots[k]?.pl ?? k]][4]; fit(g, name.toUpperCase(), w - 50, 74); g.fillText(name.toUpperCase(), w / 2, 116); t.needsUpdate = true;
  }
  // Chacun est assis face au plateau. Applaudissements : la moitié tape dans ses mains, l'autre lève les bras
  function crowdStep(t) {
    const a = crowdStep.a || (crowdStep.a = { m: new T.Matrix4(), b: new T.Matrix4(), l: new T.Matrix4(), e: new T.Euler(), q: new T.Quaternion(), p: new T.Vector3(), s: new T.Vector3() }), pw = calm ? 0 : Math.min(1, clapT * 1.6), oh = t - oohT < 2.2 ? Math.min(1, (t - oohT) * 5, (2.2 - (t - oohT)) * 3) : 0;
    seats.forEach((p, i) => {
      const y = p[1] + .02 * Math.sin(t * 1.6 + p[4]) + pw * (p[8] ? .24 : .08) * Math.abs(Math.sin(t * 7 * p[5] + p[4])), nod = .05 * Math.sin(t * .8 + p[4]);
      a.q.setFromEuler(a.e.set(oh * -.12, p[6], 0, 'YXZ')); a.b.compose(a.p.set(p[0], y, p[2]), a.q, a.s.set(p[7], p[7], p[7] * .84)); crowdB.setMatrixAt(i, a.b);
      a.b.compose(a.p, a.q, a.s.set(p[7], p[7], p[7])); a.l.makeRotationFromEuler(a.e.set(nod - oh * .1, 0, .06 * Math.sin(t * .6 + p[4] * 2))); a.l.setPosition(0, .82, .02); a.m.multiplyMatrices(a.b, a.l); crowdH.setMatrixAt(i, a.m);
      a.l.makeRotationFromEuler(a.e.set(nod - p[9], 0, 0)); a.l.scale(a.s.set(p[10], p[10] * (1 + p[4] * .02), p[10])); a.l.setPosition(0, .83, -.004); a.m.multiplyMatrices(a.b, a.l); crowdR.setMatrixAt(i, a.m);
      for (const k of [0, 1]) {
        const s = k ? 1 : -1, w = Math.sin(t * 13 * p[5] + p[4]), up = p[8] ? [-2.75 + .25 * w, s * -.3 + .2 * Math.sin(t * 6 * p[5] + p[4])] : [-1.55, s * (-.42 + .3 * Math.max(0, w))], rx = -.75 + (up[0] + .75) * pw, rz = s * -.22 + (up[1] + s * .22) * pw;
        a.l.makeRotationFromEuler(a.e.set(rx + (-2.45 - rx) * oh, 0, rz + (s * -.62 - rz) * oh, 'ZXY')); a.l.setPosition(s * .25, .5, .04); a.m.multiplyMatrices(a.b, a.l); crowdA.setMatrixAt(i * 2 + k, a.m); crowdHands.setMatrixAt(i * 2 + k, a.m);
      }
    });
    [crowdB, crowdH, crowdR, crowdA, crowdHands].forEach(m => m.instanceMatrix.needsUpdate = true);
    fans.forEach((f, k) => { f.h.position.y = f.h.y0 + (calm ? 0 : .04 * Math.sin(t * 1.9 + k * 2) + pw * .2 * Math.abs(Math.sin(t * 5.6 + k))); f.h.rotation.z = calm ? 0 : .06 * Math.sin(t * 1.3 + k * 3) + pw * .12 * Math.sin(t * 5.6 + k); });
  }
  // Au fond et sur les côtés : un grand rideau de studio, un ciel de petites lumières et des colonnes lumineuses
  let starM;
  function makeBack() {
    const d = paint(1024, 256), g = d.g; for (let x = 0; x < 1024; x += 2) { const v = .5 + .5 * Math.sin(x / 1024 * Math.PI * 2 * 48 + 1.4 * Math.sin(x / 1024 * Math.PI * 2 * 7)); g.fillStyle = `rgb(${[0, 0, 0].map(() => Math.round(50 + 150 * v ** 1.6)).join()})`; g.fillRect(x, 0, 2, 256); }
    const v = g.createLinearGradient(0, 0, 0, 256); v.addColorStop(0, '#000000f2'); v.addColorStop(.45, '#000000b0'); v.addColorStop(.86, '#00000018'); v.addColorStop(1, '#00000060'); g.fillStyle = v; g.fillRect(0, 0, 1024, 256);
    const curt = MT('#a3203c', '#1a44b8', { map: d.t, side: T.BackSide, roughness: 1, metalness: 0, fog: false, emissive: C('#c22a48'), emissiveMap: d.t, emissiveIntensity: .42 }); tint(curt.emissive, '#2a5ce0'); poles.c = curt;
    mesh(new T.CylinderGeometry(23, 23, 15, 72, 1, true, Math.PI * .44, Math.PI * 1.12), curt, 0, 6.6, 1, far);
    const P = [], N = 620; for (let i = 0; i < N; i++) { const a = Math.PI * (.46 + 1.08 * Math.random()), r = 22.6, y = 3.5 + 10 * Math.random() ** .8; P.push(Math.sin(a) * r, y, Math.cos(a) * r + 1); }
    const sg = new T.BufferGeometry(); sg.setAttribute('position', new T.Float32BufferAttribute(P, 3)); starM = new T.PointsMaterial({ color: C('#ffe2b8'), size: .2, transparent: true, opacity: .8, depthWrite: false, blending: T.AdditiveBlending, fog: false }); tint(starM.color, '#bfe0ff'); far.add(new T.Points(sg, starM));
    const b = paint(16, 256); b.t.wrapT = T.RepeatWrapping; b.g.fillStyle = '#000'; b.g.fillRect(0, 0, 16, 256); for (let i = 0; i < 16; i++) { const l = 1 - Math.abs(i % 8 - 3.5) / 4; b.g.fillStyle = `rgba(255,255,255,${(.12 + .88 * l ** 1.5).toFixed(2)})`; b.g.fillRect(0, i * 16 + 2, 16, 12); } poles.t = b.t;
    const pm = new T.MeshBasicMaterial({ map: b.t, color: C('#ff9a5c'), opacity: .3 }); tint(pm.color, '#4aa8ff'); poles.m = pm;
    for (const s of [-1, 1]) [[14.9, -5.4, 7.2], [15.2, -2, 6.6], [15.4, 1.4, 6], [15.5, 4.8, 5.4]].forEach(([x, z, h]) => { mesh(new T.CylinderGeometry(.34, .42, h + .3, 12), M('#17080e', { metalness: .6, roughness: .35 }), s * x, h / 2 - .6, z, far); const o = mesh(new T.PlaneGeometry(.34, h - .4), pm, s * (x - .4), h / 2 - .5, z + .32, far); o.rotation.y = -s * .85; });
  }

  /* ---------- image : halos, reflets, qualité ---------- */
  // Qualité : 5 tout, 4 reflets allégés, 3 sans reflets, 2 sans halos, 1 définition réduite et sans ombres, 0 une image sur deux
  let Q = 5, pref = 'auto', fx = null, refl = null, mcam, far, under, floorM = null, envs = {}, L0 = 1; const store = k => { try { return localStorage.getItem(k); } catch { return null; } };
  const coarse = matchMedia('(pointer: coarse)').matches;
  function setQ(n) {
    n = Math.max(0, Math.min(5, n)); const shadow = n > 1, env = n > 2, flip = R.shadowMap.enabled !== shadow || !!scene.environment !== env; Q = api.q = n;
    ratio = Math.min(devicePixelRatio || 1, n > 4 ? 1.75 : n > 3 ? 1.25 : 1) * (n < 2 ? .7 : 1); skip = n < 1 ? 1 : 0; R.shadowMap.enabled = shadow; scene.environment = env ? envOf() : null;
    if (flip) scene.traverse(o => { if (o.material) [].concat(o.material).forEach(m => m.needsUpdate = true); }); size();
  }
  api.quality = v => { if (!api.ok) { pref = v; return; } pref = v; pace.c = 0; setQ(v === 'max' ? 5 : v === 'min' ? 1 : v !== 'auto' ? +v || 0 : Math.min(coarse ? 3 : 5, store('gd-q') === null ? 5 : +store('gd-q') + 1)); };
  // En mode automatique, on descend d'un cran dès que l'image rame. Un écran bridé à 30 images par seconde n'est pas une image qui rame.
  function pace(raw) {
    if (pref !== 'auto' || raw > 1) return; const p = pace; if (p.w !== 0) { p.w = Math.max(0, (p.w ?? 2.5) - raw); return; } /* on ne juge ni le chargement, ni l'instant qui suit un changement */ p.n = (p.n | 0) + 1; p.s = (p.s || 0) + raw; if (raw > (Q > 2 ? .026 : .032)) p.b = (p.b | 0) + 1;
    if (p.n < 90 && !(p.s > 2.5 && p.n > 8)) return; const avg = p.s / p.n, bad = p.b > p.n * .6; p.n = p.s = p.b = 0;
    if (p.c === 1) { p.c = 2; if (avg > .036) setQ(2); return; }
    if (!bad || Q < 1 || (p.c === 2 && avg < .036)) return;
    if (Q === 2 && !p.c && Math.abs(avg - .0333) < .0015) { p.c = 1; setQ(coarse ? 3 : 5); return; }
    setQ(avg > .09 ? Math.min(Q - 1, 1) : Q - 1); p.w = 1; try { localStorage.setItem('gd-q', Q); } catch {}
  }
  // Ce que les surfaces brillantes reflètent : un studio miniature, avec ses rampes de projecteurs, aux couleurs du plateau
  function envOf() {
    const k = blue ? 'b' : vio ? 'v' : grn ? 'g' : 'r'; if (envs[k]) return envs[k];
    const [amb, side, top, warm] = { r: ['#3a0a18', '#ff5a48', '#ffe9cf', '#ffc21a'], b: ['#06154a', '#3f8cff', '#e4f1ff', '#7fd0ff'], v: ['#150632', '#7a3ae0', '#fff0dc', '#ffc21a'], g: ['#071a11', '#2f7d55', '#fffbe6', '#ffe08a'] }[k];
    const s = new T.Scene(), bx = (w, h, d, c, i, x, y, z) => { const m = new T.MeshBasicMaterial({ color: C(c).multiplyScalar(i), side: T.DoubleSide }); mesh(new T.BoxGeometry(w, h, d), m, x, y, z, s); };
    bx(30, 16, 30, amb, 1, 0, 5, 0); bx(9, .2, 2.4, top, 7, 0, 11, 7); bx(2, .2, 9, top, 3, -9, 11, 0); bx(2, .2, 9, top, 3, 9, 11, 0); bx(12, 5, .2, side, 1.5, 0, 4, -13); bx(.2, 7, .7, warm, 5, -13, 4, 3); bx(.2, 7, .7, warm, 5, 13, 4, 3); bx(.2, 7, .7, side, 5, -13, 4, -4); bx(.2, 7, .7, side, 5, 13, 4, -4);
    const g = new T.PMREMGenerator(R), t = g.fromScene(s, .035).texture; g.dispose(); return envs[k] = t;
  }
  const FSV = 'varying vec2 v; void main() { v = uv; gl_Position = vec4(position.xy, 0., 1.); }';
  function makeFx() {
    const o = { minFilter: T.LinearFilter, magFilter: T.LinearFilter, format: T.RGBAFormat, stencilBuffer: true }, small = () => new T.WebGLRenderTarget(4, 4, { ...o, depthBuffer: false, stencilBuffer: false });
    const main = R.capabilities.isWebGL2 ? new T.WebGLMultisampleRenderTarget(4, 4, o) : new T.WebGLRenderTarget(4, 4, o); main.texture.encoding = T.sRGBEncoding;
    const mat = (u, f) => new T.ShaderMaterial({ uniforms: Object.fromEntries(Object.entries(u).map(([k, value]) => [k, { value }])), vertexShader: FSV, fragmentShader: 'varying vec2 v;' + f, depthTest: false, depthWrite: false });
    fx = { main, a: small(), b: small(), c: small(), d: small(), cam: new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), sc: new T.Scene() };
    // ce qui rayonne est marqué par une opacité basse : on n'étale que cela, jamais les visages ni les chemises blanches
    fx.pick = mat({ t: null, p: new T.Vector2() }, 'uniform sampler2D t; uniform vec2 p; vec3 g(vec2 o) { vec4 c = texture2D(t, v + o * p); return c.rgb * c.rgb * (1. - c.a); } void main() { gl_FragColor = vec4((g(vec2(-1., -1.)) + g(vec2(1., -1.)) + g(vec2(-1., 1.)) + g(vec2(1., 1.))) * .25, 1.); }');
    fx.blur = mat({ t: null, p: new T.Vector2() }, 'uniform sampler2D t; uniform vec2 p; void main() { vec3 c = texture2D(t, v).rgb * .2; c += (texture2D(t, v + p * 1.4).rgb + texture2D(t, v - p * 1.4).rgb) * .19; c += (texture2D(t, v + p * 3.3).rgb + texture2D(t, v - p * 3.3).rgb) * .13; c += (texture2D(t, v + p * 5.2).rgb + texture2D(t, v - p * 5.2).rgb) * .08; gl_FragColor = vec4(c, 1.); }');
    fx.mix = mat({ t: null, a: null, b: null, k: 1, s: 0 }, 'uniform sampler2D t, a, b; uniform float k, s; float h(vec2 q) { return fract(sin(dot(q, vec2(12.9898, 78.233))) * 43758.5453); } void main() { vec3 c = texture2D(t, v).rgb, l = sqrt(max(texture2D(a, v).rgb * 1.1 + texture2D(b, v).rgb * 1.7, 0.)) * k; c = 1. - (1. - c) * (1. - clamp(l * .62, 0., 1.)); float y = dot(c, vec3(.3, .59, .11)); c = mix(vec3(y), c, 1.1); c = mix(c, c * c * (3. - 2. * c), .28); vec2 q = v - .5; c *= 1. - dot(q, q) * .42; gl_FragColor = vec4(c + (h(gl_FragCoord.xy + s) - .5) / 128., 1.); }');
    fx.q = new T.Mesh(new T.PlaneGeometry(2, 2), fx.mix); fx.q.frustumCulled = false; fx.sc.add(fx.q);
    refl = new T.WebGLRenderTarget(4, 4, { ...o, minFilter: R.capabilities.isWebGL2 ? T.LinearMipmapLinearFilter : T.LinearFilter, generateMipmaps: R.capabilities.isWebGL2 }); refl.texture.encoding = T.sRGBEncoding; mcam = new T.PerspectiveCamera(); mcam.matrixAutoUpdate = false;
  }
  function fxSize() {
    if (!fx) return; const w = Math.max(8, Math.round(W * ratio)), h = Math.max(8, Math.round(H * ratio)), f = (r, k) => r.setSize(Math.max(4, Math.round(w / k)), Math.max(4, Math.round(h / k)));
    if (Q > 2) { f(fx.main, 1); f(fx.a, 4); f(fx.b, 4); f(fx.c, 12); f(fx.d, 12); } if (Q > 3) { const k = Math.min(1, (Q > 4 ? 1100 : 640) / w); refl.setSize(Math.round(w * k), Math.round(h * k)); }
    if (floorM) { floorM.u.rs.value.set(w, h); floorM.u.rk.value = Q > 3 ? 1 : 0; }
  }
  const pass = (m, to, u) => { for (const k in u) { const v = m.uniforms[k]; if (v.value?.isVector2) v.value.set(...u[k]); else v.value = u[k]; } fx.q.material = m; R.setRenderTarget(to); R.render(fx.sc, fx.cam); };
  function draw(t) {
    const hid = place === 'stage' ? [far, under] : place === 'hall' ? CO.off : null;
    if (Q > 3 && hid) { // le plateau vu dans le sol : même caméra, retournée sous le plancher
      const S = draw.s || (draw.s = [new T.Matrix4().makeScale(1, -1, 1), new T.Matrix4().makeScale(-1, 1, 1)]); cam.updateMatrixWorld();
      mcam.matrix.copy(S[0]).multiply(cam.matrixWorld).multiply(S[1]); mcam.matrixWorldNeedsUpdate = true; mcam.projectionMatrix.copy(cam.projectionMatrix); mcam.projectionMatrix.elements[8] *= -1; mcam.projectionMatrixInverse.copy(mcam.projectionMatrix).invert(); mcam.near = cam.near; mcam.far = cam.far;
      hid.forEach(o => o.visible = false); R.setRenderTarget(refl); R.render(scene, mcam); hid.forEach(o => o.visible = true); R.shadowMap.autoUpdate = false; floorM.u.rk.value = 1;
    } else floorM.u.rk.value = 0;
    if (Q < 3) { R.setRenderTarget(null); R.render(scene, cam); R.shadowMap.autoUpdate = true; return; }
    R.setRenderTarget(fx.main); R.render(scene, cam); R.shadowMap.autoUpdate = true;
    const { a, b, c, d } = fx; pass(fx.pick, a, { t: fx.main.texture, p: [1 / fx.main.width, 1 / fx.main.height] }); pass(fx.blur, b, { t: a.texture, p: [1 / a.width, 0] }); pass(fx.blur, a, { t: b.texture, p: [0, 1 / a.height] });
    pass(fx.blur, d, { t: a.texture, p: [1 / c.width, 0] }); pass(fx.blur, c, { t: d.texture, p: [0, 1 / c.height] }); pass(fx.mix, null, { t: fx.main.texture, a: a.texture, b: c.texture, s: calm ? 0 : t % 7 });
  }
  function build() {
    far = new T.Group(); under = new T.Group(); scene.add(far, under); makeBack();
    scene.background = C('#1c0410'); scene.fog = new T.Fog(C('#1c0410'), 34, 80); tint(scene.background, '#030a1f'); tint(scene.fog.color, '#030a1f');
    hemi = new T.HemisphereLight(C('#ffe6d6'), C('#5a1024'), .6); key = new T.SpotLight(C('#fff3e0'), 1.25, 40, .62, .6, .6);
    key.position.set(0, 11, 13); key.target.position.set(0, 1, -1); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.bias = -.0015; key.shadow.camera.near = 5; key.shadow.camera.far = 30;
    back = new T.PointLight(C('#ff5a48'), 1.1, 16, 1.4); back.position.set(0, 3, -3.6); rim = new T.DirectionalLight(C('#ffd9b0'), .55); rim.position.set(0, 7, -9); scene.add(hemi, key, key.target, back, rim); tint(rim.color, '#a9cdff'); tint(hemi.color, '#d6e6ff'); tint(hemi.groundColor, '#0a1a4a');
    // sol
    const f = fp = paint(1024, 1024); floorDraw();
    floorM = M('#cfcfcf', { map: f.t, roughness: .3, metalness: .12 });
    floorM.u = { rt: { value: refl.texture }, rs: { value: new T.Vector2(1, 1) }, rk: { value: 0 } }; floorM.onBeforeCompile = s => { Object.assign(s.uniforms, floorM.u); s.fragmentShader = 'uniform sampler2D rt; uniform vec2 rs; uniform float rk;\n' + s.fragmentShader.replace('#include <encodings_fragment>', `#include <encodings_fragment>
      if (rk > 0.) { vec2 q = gl_FragCoord.xy / rs; q.x = 1. - q.x; vec3 r = vec3(0.); for (int i = -2; i < 3; i++) { float f = float(i); r += texture2D(rt, q + vec2(f * .0012, f * .0034), 1.6).rgb * (.3 - abs(f) * .05); } float n = 1. - clamp(dot(normalize(normal), normalize(vViewPosition)), 0., 1.); gl_FragColor.rgb = 1. - (1. - gl_FragColor.rgb) * (1. - clamp(r * r * (.3 + .75 * n * n) * rk, 0., 1.)); }`); };
    const st = mesh(new T.CylinderGeometry(7.4, 7.4, .3, 72), [MT('#a01b32', '#0d2a7a'), floorM, M('#400')], 0, -.15, 0, under); st.receiveShadow = true;
    mesh(new T.TorusGeometry(7.4, .05, 8, 120), glowT('#ffd27a', '#7fd0ff', 1.5), 0, -.03, 0, under).rotation.x = Math.PI / 2;
    mesh(new T.CylinderGeometry(9, 9.2, .3, 72), MT('#6d1229', '#0a1d5c'), 0, -.45, 0, under); mesh(new T.TorusGeometry(9, .04, 8, 120), glowT('#ff6b52', '#3aa0ff', 1.2), 0, -.32, 0, under).rotation.x = Math.PI / 2;
    mesh(new T.CircleGeometry(60, 48), MT('#24060f', '#02061a', { roughness: .8 }), 0, -.6, 0, under).rotation.x = -Math.PI / 2;
    // console centrale du Sommet
    cons = new T.Group(); cons.position.set(.25, 0, .55); cons.visible = false; scene.add(cons);
    mesh(new T.CylinderGeometry(.34, .5, .95, 28), M('#0d1c4d', { metalness: .5, roughness: .35 }), 0, .475, 0, cons).castShadow = true;
    mesh(new T.CylinderGeometry(.8, .8, .07, 40), M('#16306e', { metalness: .6, roughness: .25 }), 0, .98, 0, cons).castShadow = true;
    mesh(new T.TorusGeometry(.8, .03, 8, 56), glow('#7fd0ff', 1.6), 0, 1, 0, cons).rotation.x = Math.PI / 2; mesh(new T.CylinderGeometry(.56, .56, .02, 40), glow('#2f7fe6', .9), 0, 1.02, 0, cons);
    // écran géant
    wp = paint(768 * WK, 400 * WK); wp.t.wrapS = T.RepeatWrapping; wp.t.repeat.x = -1;
    mesh(new T.CylinderGeometry(14, 14, 4.5, 40, 1, true, Math.PI - .31, .62), wm = new T.MeshBasicMaterial({ map: wp.t, side: T.BackSide, opacity: .72 }), 0, 3.95, 8.6, scene);
    const fr = new T.MeshStandardMaterial({ color: C('#000'), emissive: C('#ffd27a'), emissiveIntensity: .9, side: T.BackSide, opacity: .3 }); tint(fr.emissive, '#7fd0ff'); mesh(new T.CylinderGeometry(14.06, 14.06, 4.86, 40, 1, true, Math.PI - .327, .654), fr, 0, 3.95, 8.6, scene);
    // arches en anneaux
    const rings = [[7.1, 8.1, '#ff6b52', -6.4, '#2f7fe6'], [8.1, 9.2, '#c62539', -6.9, '#1546c2'], [9.2, 10.4, '#ff6b52', -7.4, '#2f7fe6'], [10.4, 11.8, '#8f1a30', -7.9, '#0d2a7a'], [11.8, 14, '#5a1024', -8.4, '#07184d']], B = [];
    mesh(new T.CircleGeometry(7.1, 64, 0, Math.PI), MT('#7a1530', '#0b2166'), 0, -.1, -6.9, scene);
    rings.forEach(([a, b, c, z, bl], i) => { mesh(new T.RingGeometry(a, b, 72, 1, 0, Math.PI), MT(c, bl, { side: T.DoubleSide }), 0, -.1, z, scene); mesh(new T.TorusGeometry(a, .07, 8, 80, Math.PI), M('#fff1dc'), 0, -.1, z + .05, scene); if (i < 3) for (let k = 0; k < 34; k++) { const t = Math.PI * (k + .5) / 34; B.push([Math.cos(t) * (a + b) / 2, Math.sin(t) * (a + b) / 2 - .1, z + .1, k + i * 2]); } });
    bulbN = B; bulbs = new T.InstancedMesh(new T.SphereGeometry(.13, 10, 8), new T.MeshBasicMaterial({ opacity: 0 }), B.length); const m = new T.Matrix4(); B.forEach((b, i) => { m.setPosition(b[0], b[1], b[2]); bulbs.setMatrixAt(i, m); bulbs.setColorAt(i, C('#ffc21a')); }); scene.add(bulbs);
    // faisceaux
    const av = paint(4, 128), gr = av.g.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, '#fff'); gr.addColorStop(.5, '#555'); gr.addColorStop(1, '#000'); av.g.fillStyle = gr; av.g.fillRect(0, 0, 4, 128);
    mesh(new T.BoxGeometry(20, .12, .12), M('#1a1016'), 0, 9.4, -3.2, scene); mesh(new T.BoxGeometry(20, .12, .12), M('#1a1016'), 0, 9.8, -2.8, scene);
    lensM = new T.MeshBasicMaterial({ color: C('#fff3da'), opacity: 0, fog: false });
    for (let i = 0; i < 8; i++) {
      const gg = new T.ConeGeometry(1.25, 11, 24, 1, true); gg.translate(0, -5.5, 0);
      const b = mesh(gg, new T.MeshBasicMaterial({ color: C('#ffd9a0'), alphaMap: av.t, transparent: true, opacity: .06, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, fog: false }), -8 + i * 16 / 7, 9.3, -3.1, scene);
      mesh(new T.CylinderGeometry(.16, .24, .4, 14), M('#1a1016'), b.position.x, 9.35, -3.1, scene); mesh(new T.CircleGeometry(.2, 18), lensM, b.position.x, 9.14, -3.1, scene).rotation.x = Math.PI / 2; beams.push(b);
    }
    for (let i = 0; i < 3; i++) { const r = mesh(new T.TorusGeometry(4.7, .075, 8, 90), new T.MeshBasicMaterial({ color: C('#bfe0ff'), transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending, fog: false }), -.1, 9, .2, scene); r.rotation.x = Math.PI / 2; r.visible = false; rigs.push(r); }
    // public
    makeCrowd();
    box3 = new T.InstancedMesh(new T.BoxGeometry(.07, .2, .26), new T.MeshBasicMaterial({ fog: false }), seats.length); { const bm = new T.Matrix4(), off = C('#0b1430'); seats.forEach((p, i) => { bm.makeTranslation(p[0] - p[3] * .4, p[1] + .42, p[2]); box3.setMatrixAt(i, bm); box3.setColorAt(i, off); }); } box3.material.opacity = .2; box3.visible = false; far.add(box3);
    // confettis
    conf = new T.InstancedMesh(new T.PlaneGeometry(.13, .2), new T.MeshBasicMaterial({ side: T.DoubleSide }), 260); const cc = ['#ffc21a', '#19c5bb', '#fff1dc', '#ff6b52'];
    for (let i = 0; i < 260; i++) { conf.setColorAt(i, C(cc[i % 4])); confV.push([(Math.random() - .5) * 13, Math.random() * 6, (Math.random() - .5) * 9 + 1, Math.random() * 6, 1.4 + Math.random() * 1.4]); } conf.visible = false; conf.frustumCulled = false; scene.add(conf);
    makeDie(); studio = new T.Group(); [...scene.children].forEach(o => { if (!o.isLight && o !== key.target) studio.add(o); }); scene.add(studio);
  }
  function outside() { // les coulisses, construites avec les mêmes outils
    CO = COULISSES({ T, M, C, glow, mesh, paint, rbox, fit, damp, calm, mirror: (c, o) => { const m = M(c, o); m.onBeforeCompile = floorM.onBeforeCompile; return m; } }); [CO.loge, CO.hall, CO.wing].forEach(bake); [CO.loge, CO.hall].forEach(g => { g.visible = false; scene.add(g); }); CO.hall.add(CO.wing); CO.off = [...CO.floors, ...CO.soft];
    document.fonts?.ready.then(() => { CO.redraw(); slots.forEach(s => { s.dk = ''; }); });
  }
  // Regroupe ce qui ne bouge pas en un seul objet par matière : beaucoup moins de travail à chaque image
  function bake(root) {
    root.updateMatrixWorld(true); const G = new Map(), n3 = new T.Matrix3(), v = new T.Vector3();
    (function go(o) { if (o.userData.live) return; const m = o.material; if (o.isMesh && o.visible && !m.length && !m.transparent) { const c = q => q ? [q.r, q.g, q.b].map(x => x.toFixed(4)).join() : '', k = [m.live ? m.uuid : [m.type, c(m.color), c(m.emissive), m.emissiveIntensity, m.roughness, m.metalness, m.map?.uuid, m.emissiveMap?.uuid, m.side, m.opacity].join(), o.castShadow, o.receiveShadow].join('|'); if (!G.has(k)) G.set(k, []); G.get(k).push(o); } o.children.forEach(go); })(root);
    G.forEach(L => {
      if (L.length < 2) return; const P = [], N = [], U = [], I = [];
      L.forEach(o => { const g = o.geometry, p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv, b = P.length / 3, flip = o.matrixWorld.determinant() < 0; n3.getNormalMatrix(o.matrixWorld); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld); P.push(v.x, v.y, v.z); v.fromBufferAttribute(n, i).applyMatrix3(n3).normalize(); N.push(v.x, v.y, v.z); U.push(u ? u.getX(i) : 0, u ? u.getY(i) : 0); } const id = g.index ? g.index.array : null, c = id ? id.length : p.count; for (let i = 0; i < c; i += 3) { const t = [0, 1, 2].map(k => b + (id ? id[i + k] : i + k)); if (flip) t.reverse(); I.push(...t); } });
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setIndex(I); const m = new T.Mesh(g, L[0].material); m.castShadow = L[0].castShadow; m.receiveShadow = L[0].receiveShadow; root.add(m); L.forEach(o => { o.geometry.dispose(); if (o.children.length) { o.geometry = new T.BufferGeometry(); o.material = L[0].material; } else o.parent.remove(o); });
    });
  }
  function makeDie() {
    const LET = 'ABCDEFGHIJLMNOPRSTUV', a = paint(1280, 1024), g = a.g, cw = 256;
    const geo = new T.IcosahedronGeometry(1, 0), uv = geo.attributes.uv, pos = geo.attributes.position;
    g.textAlign = 'center'; g.textBaseline = 'middle';
    for (let f = 0; f < 20; f++) {
      const x = f % 5 * cw, y = Math.floor(f / 5) * cw; g.fillStyle = f % 2 ? '#e2303f' : '#cf2437'; g.fillRect(x, y, cw, cw); g.fillStyle = '#fff'; g.font = '92px "Bowlby One","Arial Black",sans-serif'; g.fillText(LET[f], x + cw / 2, y + cw * .6);
      const P = [0, 1, 2].map(k => new T.Vector3().fromBufferAttribute(pos, f * 3 + k)), c = P[0].clone().add(P[1]).add(P[2]).divideScalar(3), n = c.clone().normalize(), up = P[0].clone().sub(c).normalize();
      const pts = [[.5, .02], [.04, .84], [.96, .84]], rightward = new T.Vector3().crossVectors(up, n); // droite vue de face
      const second = P[1].clone().sub(c).dot(rightward) < 0 ? [1, 2] : [2, 1];
      [0, second[0], second[1]].forEach((q, k) => { const s = k === 0 ? pts[0] : pts[k]; uv.setXY(f * 3 + q, (x + s[0] * cw) / 1280, 1 - (y + s[1] * cw) / 1024); });
      const M4 = new T.Matrix4().makeBasis(rightward.clone().normalize(), up, n); dieF[f] = new T.Quaternion().setFromRotationMatrix(M4).invert();
    }
    uv.needsUpdate = true; a.t.needsUpdate = true;
    die = new T.Group(); const d = mesh(geo, new T.MeshStandardMaterial({ map: a.t, roughness: .28, metalness: .05, flatShading: true }), 0, 0, 0, die); d.castShadow = true;
    die.add(new T.LineSegments(new T.EdgesGeometry(geo), new T.LineBasicMaterial({ color: C('#ffd27a') }))); die.d = d; die.visible = false; scene.add(die);
    api.roll = (L, ms) => { die.L = LET.indexOf(L); die.t0 = clock; die.ms = ms / 1000; die.visible = true; die.ax = new T.Vector3(Math.random() - .5, 1, Math.random() - .5).normalize(); };
    api.hideDie = () => { die.visible = false; };
  }
  api.confetti = gold => { if (!conf || calm) return; const cc = gold ? ['#ffc21a', '#ffe27a', '#fff1dc', '#f0a800'] : ['#ffc21a', '#19c5bb', '#fff1dc', '#ff6b52']; for (let i = 0; i < 260; i++) conf.setColorAt(i, C(cc[i % 4])); conf.instanceColor.needsUpdate = true; confT = clock; conf.visible = true; };

  /* ---------- caméras ---------- */
  let shot = 'wide', shotAt = 0, cut = true, pos, look, want, clock = 0, box = { x: 0, y: 0, w: 1, h: 1 }, boxT = null;
  const SHOTS = {
    home: t => W / H < .8 ? [[-dx + .1, 1.5, .1], [.3 + .1 * Math.sin(t * .35), .07, 1], 3.1, 3.5] : [[-dx + .95, 2.15, -.4], [-.3 + .07 * Math.sin(t * .35), .015, 1], 4.3, 4.5], // le candidat au premier plan, le logo derrière lui
    wide: t => [[0, 2.3, -1], [.1 * Math.sin(t * .2), .13, 1], 2 * dx + 3.4, 5],
    duel: t => [[0, 2.3, -.2], [.2 * Math.sin(t * .17), .04, 1], 2 * dx + 2.5, 4.8],
    crane: t => { const k = ease(t / 2.8); return [[0, 2.6 - .6 * k, -1], [1.1 * (1 - k), .95 - .83 * k, 1], 19 - (19 - 2 * dx - 3.4) * k, 5]; },
    p0: t => [[-dx, 1.55, .1], [.62 - t * .05, .02, 1], 2.5, 2.3],
    p1: t => [[dx, 1.55, .1], [-.62 + t * .05, .02, 1], 2.5, 2.3],
    host: t => [[0, 2.15, -2.1], [.08 * Math.sin(t * .6), -.02, 1], 3, 3.3],
    wall: t => [[0, 3.9, -5], [0, .02, 1], 7.6 - Math.min(1, t * .4), 4.5],
    dice: () => [[0, 1.55, 3.4], [0, .1, 1], 3, 2.7],
    win0: t => [[-dx, 1.55, .1], [.75 * Math.sin(t * .4), .1, 1], 2.8, 2.7],
    win1: t => [[dx, 1.55, .1], [-.75 * Math.sin(t * .4), .1, 1], 2.8, 2.7]
  };
  // Danse du gagnant, en pied devant son pupitre ; puis la loge, le couloir qui suit le joueur, une porte, et l'entrée
  const dan = k => t => [[k ? dx : -dx, 1.62, 1.9], [(k ? -1 : 1) * (.42 + .2 * Math.sin(t * .35)), .07, 1], W / H < .8 ? 3.3 : 4, 3.7]; SHOTS.dan0 = dan(0); SHOTS.dan1 = dan(1);
  SHOTS.loge = t => [[0, 1.86, 0], [.07 * Math.sin(t * .3), .05, 1], 3.2, 4.25];
  SHOTS.tete = t => [[0, 2.3, .1], [.1 * Math.sin(t * .4), .03, 1], 2.1, 2.15];
  SHOTS.hall = () => { const s = slots[0], w = W / H < .8 ? 5.4 : 12.4, h = 5.6, tan = Math.tan(cam.fov * Math.PI / 360), D = Math.max(h * H / (Math.max(90, box.h) * 2 * tan), w * H / (Math.max(120, box.w) * 2 * tan)), v = (D + 1.7) * 2 * tan * W / H, l = (box.x + box.w / 2) / W * v, r = v - l, a = COULOIR.l - .1 + l, b = COULOIR.r + .1 - r; hc.x = Math.max(Math.min(s.px + (Math.abs(Math.sin(s.dir)) > .5 ? Math.sin(s.dir) * Math.min(s.v, 6) * .5 : 0), b), a); return [[a > b ? (COULOIR.l + COULOIR.r) / 2 : hc.x, 1.88, -.9], [0, .095, 1], w, h]; };
  SHOTS.porte = t => [[PORTES[hc.door].x, 2.05, -.9], [.07 * Math.sin(t * .25), .07, 1], hc.door === 2 ? 6.4 : 5.6, 4.9];
  SHOTS.entre = t => { const k = soft(t / 2.5) ** 1.6; return [[PORTES[hc.door].x, 2.05 - .45 * k, -.9 - 1.9 * k], [0, .07 - .05 * k, 1], 5.6 - 2.5 * k, 4.9 - 2.2 * k]; };
  SHOTS.pair = SHOTS.duel;
  SHOTS.crowd = t => [[W / H < .8 ? -8.8 : -9.4, 1.9, -1.1 + t * .1], [1, .2, .42], 5.6, 4]; // le public, côté gauche
  // Plateau du Sommet : les deux fauteuils à gauche, le présentateur en face, de l'autre côté de la console
  const at3 = k => { if (k === 'host') return [host.g.position.x, 1.95, host.g.position.z]; const s = slots[k], r = s.g.rotation.y; return [s.g.position.x - .62 * Math.sin(r), 1.6, s.g.position.z - .62 * Math.cos(r)]; };
  const SEATS = {
    wide: t => [[0, 2.1, 0], [.12 * Math.sin(t * .2), .16, 1], 10, 5.2],
    walk: t => { const k = ease(t / 4.5); return [[-3.4 + 1.7 * k, 1.45, -2.2 + 2.7 * k], [.5 - .25 * k, .12, 1], 6.4 - 1.6 * k, 4.2 - .8 * k]; },
    leave: t => { const k = ease(t / 5); return [[-2.4 - 1.4 * k, 1.5, -.4 - 2 * k], [.45, .2, 1], 6.2, 4.2]; },
    duel: t => [[-.35, 1.75, .2], [.14 * Math.sin(t * .17), .07, 1], 6.8, 4.3],
    pair: t => { const a = at3(0), b = at3(1); return [[(a[0] + b[0]) / 2, 1.62, (a[2] + b[2]) / 2], [.42 + .08 * Math.sin(t * .3), .06, 1], 4.4, 3]; },
    p0: t => [at3(0), [.6 - t * .03, .04, 1], 2.5, 2.3],
    p1: t => [at3(1), [.2 - t * .02, .04, 1], 2.5, 2.3],
    fall: t => { const k = soft(t / (fallD * .92)); return [[-.35 * k, 4.4 - 2.65 * k, .2 * k], [.55 - .5 * k, .34 - .27 * k, 1], 12.4 - 5.6 * k, 6.6 - 2.3 * k]; },
    host: t => [at3('host'), [-.55 + .06 * Math.sin(t * .6), 0, 1], 2.9, 3.2],
    win0: t => [at3(0), [.55 + .3 * Math.sin(t * .4), .1, 1], 2.8, 2.7],
    win1: t => [at3(1), [.2 + .25 * Math.sin(t * .4), .1, 1], 2.8, 2.7],
    dan0: t => [[-.6, 1.5, 1], [.25 * Math.sin(t * .3), .08, 1], 5.6, 3.9], dan1: t => [[-.6, 1.5, 1], [.25 * Math.sin(t * .3), .08, 1], 5.6, 3.9]
  };
  api.shot = (n, c) => { if (n === shot && !c) return; shot = n; shotAt = clock; if (c || calm) cut = true; };
  api.free = r => { boxT = r; };
  function frameCam(dt) {
    if (!boxT) boxT = { x: 0, y: 0, w: W, h: H };
    for (const k of ['x', 'y', 'w', 'h']) box[k] = cut ? boxT[k] : damp(box[k], boxT[k], 7, dt);
    const [l, d, w, h] = ((seat && SEATS[shot]) || SHOTS[shot] || SHOTS.wide)(clock - shotAt), tan = Math.tan(cam.fov * Math.PI / 360);
    const D = Math.max(h * H / (Math.max(90, box.h) * 2 * tan), w * H / (Math.max(120, box.w) * 2 * tan));
    const Lk = want.set(...l), dir = new T.Vector3(...d).normalize().multiplyScalar(Math.min(D, 46)), P = dir.add(Lk);
    if (cut) { pos.copy(P); look.copy(Lk); cut = false; } else { const k = 1 - Math.exp(-3.4 * dt); pos.lerp(P, k); look.lerp(Lk, k); }
    cam.position.copy(pos); if (cam.position.y < .35) cam.position.y = .35; cam.lookAt(look);
    cam.setViewOffset(W, H, W / 2 - box.x - box.w / 2, H / 2 - box.y - box.h / 2, W, H);
  }
  api.anchor = (k, top) => { const s = k === 'host' ? host : qui(k); if (!s?.fig || !api.ok) return null; const v = new T.Vector3(0, top ? s.top + .16 : .75, 0); s.head.localToWorld(v); v.project(cam); return v.z < 1 ? { x: (v.x + 1) / 2 * W, y: (1 - v.y) / 2 * H } : null; };

  /* ---------- boucle ---------- */
  let last = 0, ratio = 1, skip = 0;
  function size() {
    W = innerWidth; H = innerHeight; cam.aspect = W / H; dx = W / H < .8 ? 1.62 : W / H < 1.15 ? 2.2 : 3.1;
    const nx = W / H < .8 ? .78 : 1;
    if (place === 'stage') slots.forEach((s, k) => { if (seat) { s.g.position.set((k ? -2.3 : -1) * nx, 0, k ? 0 : 1.25); s.g.rotation.y = k ? .8 : .95; } else { s.g.position.set(k ? dx : -dx, 0, .6); s.g.rotation.y = (k ? -1 : 1) * .22; } });
    if (host) { host.g.position.set(seat ? 2.1 * nx : 0, 0, seat ? .45 : -2.1); host.g.rotation.y = seat ? -.95 : 0; } if (cons) cons.position.x = .25 * nx; R.setPixelRatio(ratio); R.setSize(W, H, false); cam.updateProjectionMatrix(); fxSize();
  }
  const tmp = { m: null, q: null, e: null, s: null, v: null };
  function loop(now) {
    requestAnimationFrame(loop);
    const raw = (now - last) / 1000; if (skip && raw < .03) return; last = now; const dt = Math.min(.5, Math.max(.001, raw)); clock += dt; // temps réel, même si l'affichage rame
    pace(raw);
    const t = clock, { m, q, e, s: sc, v } = tmp;
    const st = place === 'stage', du = dive ? (t - dive.t0) / dive.d : 2, lv = dive ? 1 - soft((du - .16) / .74) : 1;
    if (dive) { ['hemi', 'key', 'op', 'sp'].forEach((k, i) => { Lt[k] = dive.z[i] + (dive.a[i] - dive.z[i]) * lv; }); Lt.c.copy(dive.cz).lerp(dive.ca, lv); fill = lv; } else fill = damp(fill, fillT, 4.5, dt);
    wm.color.setScalar(damp(wm.color.r, dive && du < 1 ? .22 + .78 * lv : 1, 8, dt));
    rigs.forEach((r, i) => { const a = (du * 1.3 - .12 - i * .13) / .72; r.visible = !!dive && !calm && a > 0 && a < 1.5; if (!r.visible) return; const q = Math.max(0, (a - 1) / .5); r.position.y = 9.4 * (1 - soft(a)) + .06; r.scale.set(1 + q * .55, 1 + q * .55, 1); r.material.opacity = Math.min(1, a * 6) * (1 - q); r.material.color.copy(L.c); });
    for (const k of ['hemi', 'key', 'op', 'sp']) L[k] = damp(L[k], Lt[k], dive ? 9 : 4, dt); L.c.lerp(Lt.c, 1 - Math.exp(-4 * dt));
    hemi.intensity = L.hemi * (Q > 2 ? .62 : 1); key.intensity = L.key; rim.intensity = .12 + L.hemi * .7; { const v = .12 + L.hemi * .8; if (Math.abs(v - L0) > .004) { L0 = v; shiny.forEach(m => m.envMapIntensity = v); } } poles.c.emissiveIntensity = .1 + .5 * Math.min(1, L.hemi); starM.opacity = .5 + .4 * Math.min(1, L.hemi * 1.4) + (calm ? 0 : .12 * Math.sin(t * 1.7)); poles.m.opacity = .3; if (!calm) poles.t.offset.y = -t * .11 * L.sp; lensM.color.copy(L.c); if (st) back.color.lerp(C(wall.c || (blue ? '#3d6bff' : vio ? '#9a5cff' : grn ? '#58d08f' : or ? '#ffb84a' : '#ff5a48')), .08); back.intensity = .4 + L.hemi; { const x = place === 'hall' ? look.x : 0; key.position.set(st ? 0 : x + 2.2, st ? 11 : 8.4, st ? 13 : 10.5); key.target.position.set(x, 1, st ? -1 : place === 'loge' ? 0 : -.8); if (st) back.position.set(0, 3, -3.6); else if (place === 'loge') { back.position.set(0, 2.7, -1.5); back.intensity = 1.25; } else back.position.set(back.position.x, 2.6, -1.1); }
    if (!st) CO.step(t, dt, back, hc.x);
    if (st) beams.forEach((b, i) => { b.material.opacity = L.op; b.material.color.copy(L.c); if (!calm) {
      const a = t - sweepT, e = a > 5 ? 0 : a < 1.5 ? ease(a / 1.5) : ease((5 - a) / 2.2), spin = a < 1.5 ? 1 - ease(a / 1.5) : 0, tx = seat ? -1.4 : 0, tz = .6; // plongée des faisceaux
      const az = Math.atan((tx + (i - 3.5) * .28 - b.position.x) / 9.3), ax = -Math.atan((tz - b.position.z) / 9.3);
      if (dive) { // les faisceaux se lèvent vers la salle, puis retombent tous ensemble, les bords d'abord
        const o = soft(du / .13), k = soft((du - .15 - .035 * (3.5 - Math.abs(i - 3.5))) / .62), x0 = b.r0[0] + (-1.75 - b.r0[0]) * o, z0 = b.r0[1] + ((i - 3.5) * .2 - b.r0[1]) * o;
        b.rotation.x = x0 + (ax - x0) * k; b.rotation.z = z0 + (az - z0) * k; b.material.opacity = .1 + .16 * Math.min(1, du * 5); return;
      }
      const zT = (.42 * Math.sin(t * .5 * L.sp + i * 1.3)) * (1 - e) + (az + 1.1 * spin * (i % 2 ? 1 : -1)) * e, xT = (.25 + .3 * Math.sin(t * .37 * L.sp + i)) * (1 - e) + ax * e;
      b.rotation.z = damp(b.rotation.z, zT, 7, dt); b.rotation.x = damp(b.rotation.x, xT, 7, dt); b.material.opacity = L.op + .13 * e;
    } });
    if (st && boxV) { // boîtiers du public
      const a = t - boxV.t0; let ch = 0; boxV.v.forEach((v, i) => { if (v[1] !== null && a > v[1]) { box3.setColorAt(i, C(VC[v[0]])); v[1] = null; ch = 1; } }); if (ch) box3.instanceColor.needsUpdate = true;
    }
    if (st && (Math.floor(t * 8) !== bulbs.last || Math.abs(fill - bulbs.f) > .015)) { bulbs.last = Math.floor(t * 8); bulbs.f = fill; const on = C(blue ? '#cfeaff' : grn ? '#fff3c4' : '#ffe08a'), off = C(blue ? '#1d3f8f' : vio ? '#6a2bc4' : grn ? '#2f7d55' : or ? '#7a5215' : '#a4552a'), out = C(vio ? '#12063a' : grn ? '#06170f' : or ? '#0c0702' : '#071440'), top = fill * 10.1; bulbN.forEach((b, i) => bulbs.setColorAt(i, b[1] > top ? out : (b[3] + bulbs.last) % 3 ? on : off)); bulbs.instanceColor.needsUpdate = true; }
    clapT = Math.max(0, clapT - dt * .3);
    if (st && (!crowdH.done || clapT > 0 || t - oohT < 2.3 || Math.floor(t * 12) !== crowdH.last)) {
      crowdH.last = Math.floor(t * 12); crowdH.done = 1;
      crowdStep(t);
    }
    slots.forEach(s => { animFig(s, t, dt); s.spot = damp(s.spot, st ? s.spotT : place === 'hall' ? .34 : s.k ? 0 : .42, 6, dt); s.light.intensity = s.spot * 1.5; s.cone.material.opacity = s.spot * .16; s.cone.visible = st && s.spot > .02; s.bar.material.emissiveIntensity = .5 + s.spot * 1.6; });
    if (st) animFig(host, t, dt); else if (place === 'hall') gens.forEach(s => animFig(s, t, dt));
    if (st && (t - wallDrawn > (calm ? 1 : .07) || t - wallAt < .5 || (wall.k === 'roue' && wall.ms) || (wall.k === 'fer' && t - ferA.at < 1.5))) { wallDrawn = t; drawWall(t); }
    if (st && die.visible) {
      const k = (t - die.t0) / die.ms, hop = k < 1 ? Math.abs(Math.sin(k * Math.PI * 2.6)) * (1 - k) * 1.5 : 0; die.position.set(0, 1.45 + hop, 3.4);
      const aim = dieF[die.L] || dieF[0]; q.setFromAxisAngle(die.ax, (1 - Math.min(1, k)) ** 2 * 26); die.d.quaternion.copy(calm ? aim : q.multiply(aim)); die.children[1].quaternion.copy(die.d.quaternion); die.scale.setScalar(.95 * (k > 1 ? 1 + .06 * Math.sin((k - 1) * 14) * Math.exp(-(k - 1) * 6) : Math.min(1, k * 6)));
    }
    if (conf.visible) { const a = t - confT; if (a > 7) conf.visible = false; else { confV.forEach((c, i) => { const y = 7.5 + c[1] - a * c[4] * 1.7; e.set(a * 4 + c[3], a * 3 + c[3], c[3]); q.setFromEuler(e); v.set(c[0] + Math.sin(a * 2 + c[3]) * .4, Math.max(-.2, y), c[2]); m.compose(v, q, sc); conf.setMatrixAt(i, m); }); conf.instanceMatrix.needsUpdate = true; } }
    const jump = cut; frameCam(dt); if (st) seeWall(jump ? 0 : dt); draw(t);
  }
  // Portraits à la demande, avec la tenue du joueur : rendus à part, puis gardés en mémoire
  const shots = new Map(); let sn = null;
  api.pic = (av, lk = [], peek) => { // peek : seulement s'il est déjà prêt
    if (!T || !sn) return ''; const c = lk[0] | 0, k = [av, HATC.has(lk[1] | 0) ? c : '', lk[1] | 0, lk[2] | 0, lk[3] | 0].join(); if (shots.has(k)) return shots.get(k); if (peek) return '';
    const H = PE.wear(PE.headOf(av), av, { c, h: lk[1] | 0, l: lk[2] | 0, m: lk[3] | 0 }), h = H.h, N = sn.N; PE.drawFace(H.f.p, PE.STY[av], 'idle', false, 0, H.f.q); const top = Math.min(1.32, Math.max(.62, new T.Box3().setFromObject(h).max.y)); h.rotation.y = .22; sn.s.add(h);
    const size = Math.max(1.34, top + .66), y = top + .06 - size / 2, d = size / 2 / Math.tan(13 * Math.PI / 180); sn.c.position.set(0, y + .05, d); sn.c.lookAt(0, y, 0); const was = R.getRenderTarget(); R.setRenderTarget(sn.t); R.render(sn.s, sn.c); R.readRenderTargetPixels(sn.t, 0, 0, N, N, sn.b); R.setRenderTarget(was); sn.s.remove(h); free(h);
    const im = sn.g.createImageData(N, N); for (let r = 0; r < N; r++) im.data.set(sn.b.subarray((N - 1 - r) * N * 4, (N - r) * N * 4), r * N * 4); for (let i = 3; i < im.data.length; i += 4) im.data[i] = 255; sn.g.putImageData(im, 0, 0); sn.o.drawImage(sn.a, 0, 0, N / 2, N / 2); const u = sn.k.toDataURL('image/jpeg', .9); shots.set(k, u); sn.p.drawImage(sn.a, 0, 0, 80, 80); shots.set('mini' + k, sn.p.canvas.toDataURL('image/jpeg', .82)); return u;
  };
  api.mini = (av, lk) => { api.pic(av, lk); return shots.get('mini' + [av, HATC.has(lk[1] | 0) ? lk[0] | 0 : '', lk[1] | 0, lk[2] | 0, lk[3] | 0].join()) || ''; }; // la même en tout petit : elle voyage jusqu'aux autres joueurs
  const HATC = new Set([1, 3, 5, 7, 9]); // les chapeaux qui prennent la couleur de la tenue
  function studioPhoto() {
    const N = 288, a = document.createElement('canvas'), k = document.createElement('canvas'), s = new T.Scene(); a.width = a.height = N; k.width = k.height = N / 2; s.background = C('#f7d9c4'); s.add(new T.HemisphereLight(C('#fff'), C('#c98'), .95)); const d = new T.DirectionalLight(C('#fff'), .75); d.position.set(2, 3, 4); s.add(d);
    const t = new T.WebGLRenderTarget(N, N, { format: T.RGBAFormat }); t.texture.encoding = T.sRGBEncoding; const o = k.getContext('2d'); o.imageSmoothingQuality = 'high'; const m = document.createElement('canvas'); m.width = m.height = 80; const p = m.getContext('2d'); p.imageSmoothingQuality = 'high'; sn = { N, a, g: a.getContext('2d'), k, o, p, s, t, b: new Uint8Array(N * N * 4), c: new T.PerspectiveCamera(26, 1, .1, 20) };
  }
  api.init = cv => {
    T = window.THREE; if (!T) return false;
    try {
      R = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' }); R.outputEncoding = T.sRGBEncoding; R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.22; R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
      scene = new T.Scene(); cam = new T.PerspectiveCamera(32, 1, .3, 120); pos = new T.Vector3(0, 3, 14); look = new T.Vector3(); want = new T.Vector3();
      Object.assign(tmp, { m: new T.Matrix4(), q: new T.Quaternion(), e: new T.Euler(), s: new T.Vector3(1, 1, 1), v: new T.Vector3() }); L.c = C('#ffd9a0'); Lt.c = C('#ffd9a0');
      R.debug.checkShaderErrors = !!window.GD_TEST; PE = PERSOS({ T, M, C, glow, mesh, paint, rbox }); studioPhoto(); makeFx(); build(); outside(); makeSlot(0); makeSlot(1); makeHost(); studio.add(host.g); size(); addEventListener('resize', size); api.ok = true; if (window.GD_TEST) api.test = { R, scene, cam, slots, gens }; api.at = place; api.quality(pref); requestAnimationFrame(loop); setTimeout(() => { try { R.compile(scene, cam); } catch {} }, 900); /* les trois décors sont prêts avant qu'on y entre */
    } catch (e) { console.warn('3D indisponible', e); api.ok = false; }
    return api.ok;
  };
  return api;
})();
