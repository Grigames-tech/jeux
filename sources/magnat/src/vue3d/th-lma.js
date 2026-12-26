/* Décor « Le Mans × Arlon » : la table en bois, la campagne, la cathédrale et le circuit, Arlon et son train. */
export default X => {
  'use strict';
  const { THREE, RoundedBoxGeometry, PI, M, v3, col, canvas, tex, std, mesh, softTex, Kit, mul, ringPath, ribbon, F } = X;
  function emblem(g, x, y, w, city) {
    const c = city === 'lm' ? ['#1f4ea3', '#fff', '#e1393b'] : ['#1b1b1b', '#f7d21a', '#e5323b'];
    c.forEach((k, i) => { g.fillStyle = k; g.fillRect(x + i * w / 3, y, w / 3 + 0.5, w * 0.66); });
    g.strokeStyle = 'rgba(0,0,0,.4)'; g.lineWidth = w * 0.03; g.strokeRect(x, y, w, w * 0.66);
  }
  // Le centre : une carte illustrée (champs, rivière, route Le Mans → Arlon) qui accueille les maquettes.
  function center(g, u, a, s) {
    const xmas = X.xmas, rnd = mul(7);
    g.fillStyle = xmas ? '#a9c6bf' : '#7fa95f'; g.fillRect(a, a, s, s);
    const pal = xmas ? ['#c3d9d4', '#93b8a6', '#dbe8ea', '#83ab93', '#b2cec6', '#e6eff2'] : ['#8bb566', '#74a056', '#98bd6e', '#b9c777', '#6b9850', '#a9c070'];
    for (let i = 0; i < 90; i++) {
      const x = a + rnd() * s, y = a + rnd() * s, w = (0.5 + rnd() * 1.3) * u, h = (0.4 + rnd()) * u;
      g.save(); g.translate(x, y); g.rotate(rnd() * 3); g.fillStyle = pal[i % pal.length]; g.globalAlpha = 0.75;
      g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 0.1 * u); g.fill();
      g.globalAlpha = 0.12; g.strokeStyle = xmas ? '#7f9bb0' : '#3c5a28'; g.lineWidth = 0.02 * u;
      for (let q = -w / 2; q < w / 2; q += 0.11 * u) { g.beginPath(); g.moveTo(q, -h / 2); g.lineTo(q, h / 2); g.stroke(); }
      g.restore();
    }
    const river = (pts, w) => { [['rgba(255,255,255,.5)', w * 1.3], [xmas ? '#5f9fc4' : '#4f9fc4', w], [xmas ? '#c4e0ef' : '#7cc0dd', w * 0.4]].forEach(([c, lw]) => { g.strokeStyle = c; g.lineWidth = lw * u; g.lineCap = 'round'; g.beginPath(); g.moveTo(a + pts[0] * u, a + pts[1] * u); for (let i = 2; i < pts.length; i += 6) g.bezierCurveTo(...pts.slice(i, i + 6).map(q => a + q * u)); g.stroke(); }); };
    river([3.4, -0.3, 3.2, 1.2, 4.6, 1.6, 4.2, 2.6, 3.8, 3.6, 0.8, 3, -0.4, 4.6], 0.26);
    river([9.4, 4.6, 8, 4.4, 7, 5.6, 5.8, 5.4, 4.6, 5.4, 5.2, 8, 4.6, 9.4], 0.2);
    [['#3f434b', 0.24, []], ['#f6e7b0', 0.022, [0.12, 0.1]]].forEach(([c, lw, d]) => { g.strokeStyle = c; g.lineWidth = lw * u; g.setLineDash(d.map(q => q * u)); g.beginPath(); g.moveTo(a + 2.9 * u, a + 2.9 * u); g.lineTo(a + 6.1 * u, a + 6.1 * u); g.stroke(); });
    g.setLineDash([]);
  }
  function woodTex(size) {
    const c = canvas(size, size), g = c.getContext('2d'), rnd = mul(21), n = 6, ph = size / n;
    for (let p = 0; p < n; p++) {
      const base = [104 + rnd() * 22, 64 + rnd() * 14, 36 + rnd() * 9];
      g.fillStyle = `rgb(${base.map(Math.round)})`; g.fillRect(0, p * ph, size, ph);
      for (let i = 0; i < 150; i++) {
        const y = p * ph + rnd() * ph, d = rnd() < 0.6, amp = rnd() * 5, f = Math.max(1, Math.round(rnd() * 3)), q = rnd() * 6.28;
        g.strokeStyle = d ? `rgba(38,18,6,${0.05 + rnd() * 0.16})` : `rgba(220,160,100,${0.03 + rnd() * 0.08})`; g.lineWidth = 0.6 + rnd() * 2.6;
        g.beginPath(); for (let x = 0; x <= size; x += size / 48) { const yy = Math.min(p * ph + ph, Math.max(p * ph, y + Math.sin(x / size * f * 6.2832 + q) * amp)); if (x) g.lineTo(x, yy); else g.moveTo(x, yy); } g.stroke();
      }
      g.fillStyle = 'rgba(15,7,2,.75)'; g.fillRect(0, p * ph, size, size / 420);
      const jx = rnd() * size; g.fillRect(jx, p * ph, size / 420, ph);
    }
    return c;
  }
  function diorama(dio, movers) {
    const xmas = X.xmas;
    const K = Kit(), sn = (a, b) => (xmas ? b : a), roof = '#46587a', roof2 = '#a34a33', stone = '#dfc48f';
    // --- Le Mans : la cathédrale, la Cité, le circuit
    const cx = -2.95, cz = -2.95;
    K.cyl(cx, 0, cz, 1.0, 0.1, sn('#86ae62', '#8fb0a0')); K.cyl(cx, 0.1, cz, 0.92, 0.09, sn('#92b96c', '#a9c6bb'));
    const y = 0.19;
    K.box(cx + 0.1, y, cz - 0.12, 0.92, 0.42, 0.34, stone); K.top(cx + 0.1, y + 0.42, cz - 0.12, 0.96, 0.26, 0.4, roof);
    K.box(cx + 0.12, y, cz - 0.12, 0.86, 0.22, 0.58, '#d9c398');
    for (let i = 0; i < 5; i++) [-1, 1].forEach(q => { K.box(cx - 0.2 + i * 0.17, y, cz - 0.12 + q * 0.33, 0.035, 0.36, 0.09, '#cdb587'); K.box(cx - 0.12 + i * 0.17, y + 0.25, cz - 0.12 + q * 0.172, 0.06, 0.13, 0.01, '#ffcf75', 0, 'glow'); });
    K.box(cx - 0.44, y, cz - 0.12, 0.27, 0.86, 0.27, '#ead2a0'); K.spike(cx - 0.44, y + 0.86, cz - 0.12, 0.32, 0.34, roof);
    [[-1, 0], [0, 1], [0, -1], [1, 0]].forEach(([a, b]) => K.box(cx - 0.44 + a * 0.137, y + 0.56, cz - 0.12 + b * 0.137, a ? 0.01 : 0.08, 0.17, b ? 0.01 : 0.08, '#ffcf75', 0, 'glow'));
    [[-0.5, 0.4, 0.1], [-0.18, 0.5, -0.05], [0.16, 0.5, 0.08], [0.48, 0.38, -0.3]].forEach(([a, b, r], i) => K.house(cx + a, cz + b, 0.27, 0.22 + (i % 2) * 0.07, 0.22, ['#f3e4c4', '#d9a27c', '#efe9d8', '#e2b98a'][i], i % 2 ? roof2 : roof, r, 0.18, y));
    [[-0.72, -0.42], [0.62, -0.56], [0.2, -0.66], [0.74, 0.12]].forEach(([a, b]) => K.tree(cx + a, cz + b, 0.85, y));
    const track = ringPath(cx, cz, 1.36, 1.24, 0.045);
    K.geo(ribbon(track, 0.3, 0.035, 160), '#3d4047');
    K.geo(ribbon(track, 0.012, 0.04, 160), '#f7f2dd');
    for (let i = 0; i < 80; i++) { const t = (i + 0.5) / 80, p = track.getPointAt(t), tg = track.getTangentAt(t), a = Math.atan2(tg.x, tg.z); [-1, 1].forEach(q => K.box(p.x + Math.cos(a) * 0.17 * q, 0, p.z - Math.sin(a) * 0.17 * q, 0.045, 0.045, 0.1, i % 2 ? '#fff' : '#d2372b', a)); }
    K.box(cx - 0.1, 0, cz + 1.62, 1.0, 0.1, 0.13, '#b9bec7'); K.box(cx - 0.1, 0.1, cz + 1.65, 1.0, 0.1, 0.07, '#9aa1ad'); K.box(cx - 0.1, 0.36, cz + 1.62, 1.06, 0.025, 0.2, '#c8372d');
    [-0.58, -0.1, 0.38].forEach(q => K.box(cx + q, 0, cz + 1.69, 0.03, 0.37, 0.03, '#777'));
    for (let i = 0; i < 16; i++) K.ball(cx - 0.55 + i * 0.06, 0.13 + (i % 2) * 0.1, cz + 1.6 + (i % 2) * 0.05, 0.026, ['#d2372b', '#2f6db5', '#f2b705', '#fff'][i % 4]);
    // --- Arlon : la colline du Knippchen, Saint-Donat, le village, le train
    const ax = 2.95, az = 2.95;
    [[1.0, 0, 0.12], [0.84, 0.12, 0.13], [0.64, 0.25, 0.14], [0.45, 0.39, 0.12]].forEach(([r, h, e], i) => K.cyl(ax, h, az, r, e, sn(['#6f9d52', '#7cab5b', '#89b765', '#97c270'][i], ['#7ba487', '#94b8a0', '#b4d0c2', '#dcebea'][i])));
    const ay = 0.51;
    K.box(ax + 0.08, ay, az, 0.42, 0.24, 0.24, stone); K.top(ax + 0.08, ay + 0.24, az, 0.46, 0.2, 0.29, roof);
    K.box(ax - 0.2, ay, az, 0.2, 0.52, 0.2, '#f3e6c8'); K.spike(ax - 0.2, ay + 0.52, az, 0.26, 0.4, roof); K.box(ax - 0.2, ay + 0.5, az, 0.25, 0.025, 0.25, '#cbb58a');
    [-1, 1].forEach(q => { for (let i = 0; i < 3; i++) K.box(ax - 0.02 + i * 0.12, ay + 0.08, az + q * 0.122, 0.05, 0.1, 0.01, '#ffcf75', 0, 'glow'); K.box(ax - 0.2, ay + 0.34, az + q * 0.102, 0.07, 0.1, 0.01, '#ffcf75', 0, 'glow'); });
    for (let i = 0; i < 26; i++) { const a = i * 0.42 + 0.6, r = 0.97 - i * 0.022; K.box(ax + Math.cos(a) * r, Math.min(0.39, 0.12 + Math.floor((1 - r) / 0.18) * 0.135), az + Math.sin(a) * r, 0.1, 0.012, 0.16, '#e9dcb6', -a); }
    [[0.62, 0.5, 0.5, 0.12], [0.2, 0.74, 0.1, 0.12], [-0.32, 0.72, -0.3, 0.12], [-0.74, 0.3, 1.2, 0.12], [0.76, -0.2, 1.8, 0.12], [0.3, -0.74, 0.3, 0.12]].forEach(([a, b, r, h], i) => K.house(ax + a, az + b, 0.24, 0.17, 0.19, ['#f3e4c4', '#d99a7c', '#cfdcc0', '#f1ddb0'][i % 4], i % 2 ? roof2 : roof, r, 0.15, h));
    [[-0.7, -0.45], [-0.36, -0.7], [0.55, -0.45], [0.85, 0.2], [-0.9, -0.05], [-0.05, -0.55]].forEach(([a, b]) => K.tree(ax + a, az + b, 0.8, 0.12));
    const rail = ringPath(ax, az, 1.33, 1.3, 0);
    K.geo(ribbon(rail, 0.24, 0.02, 120), '#a08e74'); [-0.055, 0.055].forEach(o => K.geo(ribbon(rail, 0.018, 0.05, 120, o), '#5a5d66'));
    for (let i = 0; i < 70; i++) { const p = rail.getPointAt(i / 70), tg = rail.getTangentAt(i / 70); K.box(p.x, 0.02, p.z, 0.19, 0.018, 0.035, '#6b4a2f', Math.atan2(tg.x, tg.z)); }
    // arbres le long de la route
    const rnd = mul(5);
    for (let i = 0; i < 46; i++) { const x = -4 + rnd() * 8, z = -4 + rnd() * 8; if (Math.hypot(x - cx, z - cz) < 1.75 || Math.hypot(x - ax, z - az) < 1.65 || Math.max(Math.abs(x), Math.abs(z)) < 2.75 || Math.hypot(x - 2.95, z + 2.95) < 1.35 || Math.hypot(x + 2.95, z - 2.95) < 1.35) continue; K.tree(x, z, 0.7 + rnd() * 0.5); }
    dio.add(K.build());
    // voitures de course et petit train
    const racer = c => { const k = Kit(); k.box(0, 0.025, 0, 0.1, 0.045, 0.27, c); k.box(0, 0.07, -0.01, 0.07, 0.035, 0.1, '#1d2430'); k.box(0, 0.085, -0.125, 0.12, 0.012, 0.03, c); [[-1, 1], [1, 1], [-1, -1], [1, -1]].forEach(([a, b]) => k.box(a * 0.052, 0, b * 0.085, 0.026, 0.05, 0.055, '#16181c')); k.box(0.03, 0.04, 0.136, 0.022, 0.016, 0.006, '#fff3c0', 0, 'glow'); k.box(-0.03, 0.04, 0.136, 0.022, 0.016, 0.006, '#fff3c0', 0, 'glow'); return k.build(); };
    [['#d2372b', 0.1, 0.082, 0.05], ['#2f6db5', 0.02, 0.079, -0.05], ['#f2b705', 0.55, 0.074, 0.02]].forEach(([c, t, sp, off]) => { const m = racer(c); dio.add(m); movers.push({ m, curve: track, t, sp, off, y: 0.04 }); });
    const wag = (loco, c) => { const k = Kit(); k.box(0, 0.035, 0, 0.13, loco ? 0.09 : 0.12, 0.3, c); if (loco) { k.box(0, 0.12, -0.07, 0.13, 0.08, 0.14, c); k.box(0, 0.135, -0.07, 0.134, 0.035, 0.1, '#ffcf75', 0, 'glow'); k.cyl(0, 0.12, 0.08, 0.02, 0.07, '#222'); } else k.box(0, 0.08, 0, 0.134, 0.04, 0.24, '#ffcf75', 0, 'glow'); k.box(0, 0.015, 0, 0.1, 0.03, 0.26, '#222'); return k.build(); };
    [[1, '#c8372d'], [0, '#23508f'], [0, '#23508f']].forEach(([l, c], i) => { const m = wag(l, c); dio.add(m); movers.push({ m, curve: rail, t: 0.3 - i * 0.041, sp: 0.042, off: 0, y: 0.045, smoke: !!l }); });
  }
  function token(color, H) {
    const { g, y, add, lathe, main, dark, gold, light } = H;
    switch (color) {
      case '#d62839': { // voiture des 24 Heures (avant vers +z)
        const s = new THREE.Shape(); [[-0.33, 0.05], [0.34, 0.05], [0.35, 0.1], [0.2, 0.15], [0.1, 0.17], [0.03, 0.25], [-0.1, 0.25], [-0.2, 0.18], [-0.33, 0.17]].forEach((p, i) => (i ? s.lineTo(p[0], p[1]) : s.moveTo(p[0], p[1])));
        add(new THREE.ExtrudeGeometry(s, { depth: 0.22, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.03, bevelSegments: 3 }).translate(0, 0, -0.11).rotateY(-PI / 2), main, 0, y, 0);
        add(new RoundedBoxGeometry(0.17, 0.07, 0.16, 3, 0.02), dark, 0, y + 0.215, -0.035);
        [[-1, 1], [1, 1], [-1, -1], [1, -1]].forEach(([a, b]) => { add(new THREE.CylinderGeometry(0.075, 0.075, 0.06, 20), dark, a * 0.15, y + 0.075, b * 0.2, 0, 0, PI / 2); add(new THREE.CylinderGeometry(0.036, 0.036, 0.066, 12), gold, a * 0.15, y + 0.075, b * 0.2, 0, 0, PI / 2); });
        add(new THREE.BoxGeometry(0.34, 0.018, 0.08), dark, 0, y + 0.3, -0.3); [-0.1, 0.1].forEach(x => add(new THREE.BoxGeometry(0.015, 0.13, 0.05), dark, x, y + 0.23, -0.3));
        add(new THREE.CylinderGeometry(0.055, 0.055, 0.01, 20), light, 0, y + 0.165, 0.19, -0.35);
        break;
      }
      case '#1e6fd9': { // locomotive
        add(new RoundedBoxGeometry(0.24, 0.07, 0.58, 2, 0.02), dark, 0, y + 0.1, 0);
        add(new THREE.CylinderGeometry(0.115, 0.115, 0.36, 24), main, 0, y + 0.25, 0.08, PI / 2); add(new THREE.CylinderGeometry(0.1, 0.1, 0.02, 24), gold, 0, y + 0.25, 0.27, PI / 2);
        add(new RoundedBoxGeometry(0.25, 0.28, 0.2, 2, 0.02), main, 0, y + 0.27, -0.18); add(new RoundedBoxGeometry(0.3, 0.035, 0.26, 2, 0.012), dark, 0, y + 0.43, -0.18); add(new THREE.BoxGeometry(0.256, 0.1, 0.12), light, 0, y + 0.31, -0.18);
        add(new THREE.CylinderGeometry(0.05, 0.034, 0.14, 16), dark, 0, y + 0.42, 0.19); add(new THREE.SphereGeometry(0.05, 16, 12), gold, 0, y + 0.37, 0.05);
        [-1, 1].forEach(a => [0.18, 0.02, -0.17].forEach(z => add(new THREE.CylinderGeometry(0.07, 0.07, 0.03, 18), gold, a * 0.13, y + 0.07, z, 0, 0, PI / 2)));
        break;
      }
      case '#2a9d4b': { // verre de Maitrank
        const glass = new THREE.MeshPhysicalMaterial({ color: '#eafff0', roughness: 0.05, metalness: 0, transparent: true, opacity: 0.34, clearcoat: 1, side: THREE.DoubleSide, depthWrite: false });
        add(lathe([[0, 0], [0.16, 0], [0.16, 0.015], [0.03, 0.04], [0.025, 0.2], [0, 0.2]]), main, 0, y, 0);
        add(lathe([[0, 0.2], [0.13, 0.26], [0.185, 0.38], [0.18, 0.44], [0, 0.44]]), new THREE.MeshPhysicalMaterial({ color: '#8fd23f', roughness: 0.12, clearcoat: 1, emissive: '#3f7a10', emissiveIntensity: 0.35 }), 0, y, 0);
        const gl = add(lathe([[0.02, 0.19], [0.14, 0.25], [0.2, 0.38], [0.185, 0.56]]), glass, 0, y, 0); gl.castShadow = false;
        add(new THREE.TorusGeometry(0.185, 0.009, 8, 36), light, 0, y + 0.56, 0, PI / 2);
        const slice = add(new THREE.CylinderGeometry(0.1, 0.1, 0.022, 24), std('#f59a23', { roughness: 0.4 }), 0.18, y + 0.56, 0, PI / 2, 0, 0); slice.scale.set(1, 1, 1);
        for (let i = 0; i < 3; i++) add(new THREE.SphereGeometry(0.05, 10, 8), std('#2f9e44'), -0.08 + i * 0.035, y + 0.47, 0.03 - i * 0.05).scale.set(1.3, 0.3, 0.7);
        break;
      }
      case '#f2b705': { // coupe du vainqueur
        add(lathe([[0, 0], [0.15, 0], [0.15, 0.05], [0.11, 0.07], [0.04, 0.1], [0.035, 0.2], [0.07, 0.23], [0.16, 0.3], [0.21, 0.42], [0.22, 0.56], [0.2, 0.56], [0.18, 0.42], [0, 0.32]]), std('#f5bd1f', { metalness: 0.9, roughness: 0.2, side: THREE.DoubleSide }), 0, y, 0);
        [-1, 1].forEach(a => add(new THREE.TorusGeometry(0.1, 0.02, 10, 24, PI * 1.15), gold, a * 0.2, y + 0.43, 0, 0, 0, a > 0 ? -PI * 0.58 : PI * 0.43));
        const st = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = PI / 2 + i * PI / 5, r = i % 2 ? 0.035 : 0.08; if (i) st.lineTo(Math.cos(a) * r, Math.sin(a) * r); else st.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
        add(new THREE.ExtrudeGeometry(st, { depth: 0.02, bevelEnabled: false }), light, 0, y + 0.44, 0.195);
        break;
      }
      case '#8e44ad': { // couronne des Plantagenêt
        add(new RoundedBoxGeometry(0.42, 0.1, 0.42, 3, 0.045), main, 0, y + 0.05, 0);
        add(new THREE.SphereGeometry(0.17, 24, 16), main, 0, y + 0.25, 0).scale.y = 0.95;
        add(new THREE.CylinderGeometry(0.2, 0.185, 0.1, 32, 1, true), std('#f0be45', { metalness: 0.95, roughness: 0.2, side: THREE.DoubleSide }), 0, y + 0.18, 0);
        for (let i = 0; i < 8; i++) { const a = i * PI / 4; add(new THREE.ConeGeometry(0.05, 0.15, 4), gold, Math.cos(a) * 0.19, y + 0.29, Math.sin(a) * 0.19, 0, -a); add(new THREE.SphereGeometry(0.026, 10, 8), i % 2 ? light : std('#e0304a', { roughness: 0.15 }), Math.cos(a) * 0.19, y + 0.385, Math.sin(a) * 0.19); add(new THREE.SphereGeometry(0.018, 8, 6), std(i % 2 ? '#2f7de0' : '#e0304a', { roughness: 0.1 }), Math.cos(a) * 0.198, y + 0.18, Math.sin(a) * 0.198); }
        add(new THREE.SphereGeometry(0.04, 12, 10), gold, 0, y + 0.44, 0); add(new THREE.BoxGeometry(0.02, 0.1, 0.02), gold, 0, y + 0.5, 0); add(new THREE.BoxGeometry(0.065, 0.02, 0.02), gold, 0, y + 0.515, 0);
        break;
      }
      default: { // pot de rillettes
        add(lathe([[0, 0], [0.18, 0], [0.215, 0.04], [0.215, 0.27], [0.18, 0.33], [0.17, 0.35], [0, 0.35]]), main, 0, y, 0);
        add(new THREE.CylinderGeometry(0.205, 0.205, 0.085, 32), gold, 0, y + 0.39, 0); add(new THREE.CylinderGeometry(0.19, 0.205, 0.02, 32), light, 0, y + 0.44, 0);
        const c2 = canvas(256, 96), q = c2.getContext('2d'); q.fillStyle = '#fff8e2'; q.fillRect(0, 0, 256, 96); q.fillStyle = '#c8372d'; q.fillRect(0, 0, 256, 9); q.fillRect(0, 87, 256, 9); q.font = `400 34px ${F.slab}`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillStyle = '#7a2a1c'; q.fillText('RILLETTES', 128, 50, 230);
        add(new THREE.CylinderGeometry(0.2185, 0.2185, 0.15, 32, 1, true, -0.95, 1.9), new THREE.MeshStandardMaterial({ map: tex(c2), roughness: 0.6 }), 0, y + 0.155, 0);
      }
    }
  }
  // Petites maisons et hôtel : murs crème, fenêtres allumées, toit à la couleur du joueur.
  function houses() {
    const k = Kit(); k.box(0, 0, 0, 0.17, 0.15, 0.22, '#fbf1d8'); k.box(0.05, 0.2, 0.04, 0.035, 0.09, 0.035, '#9a5a42'); [-1, 1].forEach(q => k.box(0, 0.05, q * 0.111, 0.07, 0.065, 0.004, '#ffc766')); [-1, 1].forEach(q => k.box(q * 0.086, 0.05, 0, 0.004, 0.065, 0.08, '#ffc766')); const house = k.build().children[0];
    const h = Kit(); h.box(0, 0, 0, 0.6, 0.46, 0.26, '#fbf1d8'); h.box(0, 0, 0, 0.66, 0.05, 0.31, '#d9c398'); for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) [-1, 1].forEach(q => h.box(-0.23 + i * 0.115, 0.09 + j * 0.125, q * 0.131, 0.05, 0.07, 0.004, (i + j * 2) % 4 ? '#ffc766' : '#51647a')); const hotel = h.build().children[0];
    const s = new THREE.Shape(); s.moveTo(-0.14, 0); s.lineTo(0.14, 0); s.lineTo(0, 0.13); s.closePath();
    const roof = new THREE.ExtrudeGeometry(s, { depth: 0.2, bevelEnabled: false }).translate(0, 0, -0.1).rotateY(PI / 2);
    const hroof = new THREE.ExtrudeGeometry(s, { depth: 0.66, bevelEnabled: false }).translate(0, 0, -0.33).rotateY(PI / 2).scale(1, 1.25, 1.15);
    return { house, roof, y: 0.15, hotel, hroof, hy: 0.46, step: 0.235 };
  }
  function decor(decor, flick) {
    const xmas = X.xmas;
    const Y = -0.42, K = Kit();
    // liasses de la banque
    const bc = M.BILL_COLORS; [[500, 0], [100, 1], [50, 2], [20, 3], [10, 4]].forEach(([d, i]) => { const x = -3.6 + i * 1.75, n = 7; for (let q = 0; q < n; q++) K.box(x + Math.sin(q * 7 + i) * 0.035, Y + q * 0.045, -8.35 + Math.cos(q * 5 + i) * 0.03, 1.4, 0.042, 0.72, q % 2 ? bc[d] : '#fbf7ea', Math.sin(q * 3 + i) * 0.03); K.box(x, Y + n * 0.045, -8.35, 0.2, 0.006, 0.74, '#fff8e2'); K.cyl(x, Y + n * 0.045 + 0.002, -8.35, 0.2, 0.008, '#c89a34'); });
    decor.add(K.build());
    // tasse fumante
    const cup = new THREE.Group(), cer = std(xmas ? '#c8372d' : '#1f3f6b', { roughness: 0.25 }), lathe = pts => new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), 40);
    cup.add(mesh(lathe([[0, 0], [0.8, 0], [1.05, 0.1], [1.05, 0.13], [0.75, 0.08], [0, 0.07]]), std('#f6efe0', { roughness: 0.3 })), mesh(lathe([[0, 0.08], [0.42, 0.08], [0.56, 0.24], [0.62, 0.9], [0.57, 0.9], [0.5, 0.26], [0, 0.18]]), new THREE.MeshStandardMaterial({ color: cer.color, roughness: 0.25, side: THREE.DoubleSide })), mesh(new THREE.CylinderGeometry(0.56, 0.56, 0.02, 32), std('#3a1f10', { roughness: 0.15 }), 0, 0.76, 0));
    const hd = mesh(new THREE.TorusGeometry(0.24, 0.06, 10, 24), cer, 0.68, 0.5, 0); cup.add(hd); cup.position.set(-9.3, Y, 5.2); cup.rotation.y = 0.8; decor.add(cup); X.steam(-9.3, Y + 0.9, 5.2);
    // bougies
    [[9.2, -7.6, 1.3], [10.1, -6.9, 0.85], [-9.4, -3.4, 1.1]].forEach(([x, z, h]) => {
      const m = mesh(new THREE.CylinderGeometry(0.34, 0.36, h, 24), std('#fbe9c8', { roughness: 0.5, emissive: '#ff9a3d', emissiveIntensity: 0.25 }), x, Y + h / 2, z); decor.add(m);
      const fl = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex('rgba(255,250,220,1)', 'rgba(255,170,60,.55)'), blending: THREE.AdditiveBlending, depthWrite: false })); fl.position.set(x, Y + h + 0.22, z); fl.scale.set(0.5, 0.8, 1); decor.add(fl);
      const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex('rgba(255,190,100,.5)', 'rgba(255,150,60,.16)'), blending: THREE.AdditiveBlending, depthWrite: false })); gl.position.copy(fl.position); gl.scale.set(4, 4, 1); decor.add(gl); flick.push({ fl, gl, ph: x * 3 });
    });
    // lumières floues au loin (visibles sur l'accueil et quand on baisse la caméra)
    const bk = softTex('rgba(255,255,255,.55)', 'rgba(255,255,255,.42)'), rnd = mul(9), loin = []; X.onTime((p, n) => loin.forEach(([m, o]) => { m.opacity = o * (0.7 + 0.75 * n); }));
    for (let i = 0; i < 46; i++) { const a = rnd() * 2 * PI, r = 30 + rnd() * 12, s = new THREE.Sprite(new THREE.SpriteMaterial({ map: bk, color: ['#ffb45a', '#ffd89a', '#ff8a4a', xmas ? '#6fe08a' : '#ffc06a', xmas ? '#ff5a4a' : '#ffdca0'][i % 5], transparent: true, opacity: 0.35 + rnd() * 0.35, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); s.position.set(Math.cos(a) * r, 1.5 + rnd() * 13, Math.sin(a) * r); s.scale.setScalar(1.2 + rnd() * 2.6); decor.add(s); loin.push([s.material, s.material.opacity]); }
    X.ladder(decor);
    if (xmas) X.xtree(decor);
  }
  // Prison : une vraie cage. Flashé : un radar au bord de la route.
  function jail(cage, cx, cz) {
    const m = std('#2a2d33', { metalness: 0.7, roughness: 0.35 }), s = 0.5, K = Kit();
    for (let i = 0; i <= 6; i++) { const q = -s + i * s / 3; [[q, -s], [q, s], [-s, q], [s, q]].forEach(([a, b]) => K.cyl(cx + a, 0, cz + b, 0.018, 0.74, '#3a3e46')); }
    [0.02, 0.72].forEach(y => { [[0, -s], [0, s]].forEach(([a, b]) => K.box(cx + a, y, cz + b, s * 2 + 0.06, 0.04, 0.05, '#2a2d33')); [[-s, 0], [s, 0]].forEach(([a, b]) => K.box(cx + a, y, cz + b, 0.05, 0.04, s * 2 + 0.06, '#2a2d33')); }); cage.add(K.build()); cage.children[0].children[0].material = Object.assign(m, { vertexColors: true, color: col('#fff') });
  }
  function gojail(board, tx, tz) {
    const Q = Kit(), rx = tx + 0.52, rz = tz - 0.5; Q.cyl(rx, 0, rz, 0.03, 0.5, '#6d737d'); Q.box(rx, 0.45, rz, 0.24, 0.3, 0.2, '#d9dde4', 0.7); Q.box(rx, 0.75, rz, 0.27, 0.03, 0.23, '#c8372d', 0.7); board.add(Q.build());
    const ln = mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.04, 16).rotateX(PI / 2).rotateY(-0.87), std('#14161b', { roughness: 0.1 }), rx - 0.09, 0.61, rz + 0.075); board.add(ln);
    return [rx - 0.14, 0.62, rz + 0.13];
  }
  function deckFace(g, kind) {
    g.fillStyle = kind === 'lm' ? '#c8372d' : '#2f6db5'; g.fillRect(0, 0, 512, 352); g.strokeStyle = 'rgba(255,255,255,.12)'; g.lineWidth = 12; for (let i = -400; i < 600; i += 34) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 352, 352); g.stroke(); }
    g.strokeStyle = '#ffe3a0'; g.lineWidth = 7; g.strokeRect(24, 24, 464, 304); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.font = `400 ${kind === 'lm' ? 82 : 92}px ${F.slab}`; g.fillText(kind === 'lm' ? 'Le Mans' : 'Arlon', 256, 158, 420); g.font = `600 34px ${F.cond}`; g.fillStyle = '#ffe3a0'; g.fillText('LES AVENTURES DE TOM FRANK', 256, 246, 420);
  }
  function felt(fg) {
    fg.fillStyle = '#1f6b46'; fg.fillRect(0, 0, 256, 256); for (let i = 0; i < 9000; i++) { fg.fillStyle = Math.random() < 0.5 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.08)'; fg.fillRect(Math.random() * 256, Math.random() * 256, 1.5, 1.5); } fg.strokeStyle = 'rgba(255,217,116,.75)'; fg.lineWidth = 3; fg.strokeRect(20, 20, 216, 216);
  }
  return {
    bg: '#1a0f08', env: 0.42, exposure: 1.02, hemi: ['#fff1dc', '#6b4a30', 0.75], sun: ['#ffe6bf', 2.5, -8, 15, -5],
    // de 16 h à 16 h, comme aux 24 Heures : soir doré, nuit sous la lampe, aube rose, grand jour à l'arrivée
    day: [
      [0, {}],
      [0.16, { sun: ['#ffcf8c', 2.7, -11, 12, -6], hemi: ['#ffe0bc', '#6b4327', 0.68], bg: '#1f1009', out: [1.02, 0.84, 0.68] }],
      [0.25, { sun: ['#ff9c54', 2.85, -14, 8, -5], hemi: ['#ffc09a', '#6a3a2c', 0.56], env: 0.32, bg: '#34140a', out: [0.98, 0.5, 0.32], n: 0.25 }],
      [0.33, { sun: ['#ffd296', 2.2, -5, 15, 1], hemi: ['#a4b4ec', '#30283e', 0.5], env: 0.26, bg: '#070914', out: [0.08, 0.13, 0.32], n: 1 }],
      [0.54, { sun: ['#ffd296', 2.2, 4, 16, 1], hemi: ['#a4b4ec', '#30283e', 0.5], env: 0.26, bg: '#070914', out: [0.08, 0.13, 0.32], n: 1 }],
      [0.63, { sun: ['#ffb898', 2.6, 14, 8, -5], hemi: ['#e8d2fa', '#5f4a5e', 0.66], env: 0.36, bg: '#2a1826', out: [0.7, 0.5, 0.78], n: 0.25 }],
      [0.76, { sun: ['#fff2dc', 2.55, 10, 14, -6], bg: '#1d120c', out: [1, 0.98, 0.95] }],
      [1, {}]
    ],
    podium: { side: ['#1f3f6b'], trim: '#d9a93f', num: '#ffe3a0', edge: '#0f2036' },
    dust: '#8a7a60', snow: '#ffffff',
    ground(g) {
      const wood = tex(woodTex(X.small ? 1024 : 2048)); wood.wrapS = wood.wrapT = THREE.RepeatWrapping; wood.repeat.set(5, 5);
      g.add(mesh(new THREE.PlaneGeometry(110, 110).rotateX(-PI / 2), std('#fff', { map: wood, roughness: 0.55, envMapIntensity: 0.5 }), 0, -0.42, 0, { noCast: 1 }));
    },
    frame: '#1c2f4c', trim: '#d9a93f', rim: '#7a4623', felt,
    paint: { gap: '#1f1b16', paper: '#fdf9ee', ink: '#211d17', tax: '#b3261e', edge: 'rgba(40,30,15,.35)', halo: '#fffaf0', title: ['#1d3557', '#8a5d12', '#ffd974'], vignette: 'rgba(20,30,20,.35)', line: '#d9b04a' },
    corner(i, big, sm, fmt) {
      if (i === 0) { big('DÉPART', 0.1, -0.2, 0.36, '#c8372d', -PI / 4, 1.5); sm('RECEVEZ ' + fmt(M.SALARY), -0.12, -0.44, 0.13, '#5a4a32', -PI / 4); }
      else if (i === 10) { sm('SIMPLE VISITE', 0.1, 0.57, 0.15, '#4a4032'); sm('PRISON', -0.57, -0.1, 0.17, '#4a4032', -PI / 2); }
      else if (i === 20) { big('ARRÊT AU STAND', 0, 0.62, 0.2, '#1f6f8b', 0, 1.42); }
      else { big('FLASHÉ !', 0, 0.36, 0.32, '#c8372d', 0, 1.4); sm('ALLEZ EN PRISON', 0, 0.63, 0.13, '#fff'); }
    },
    gait: { '#d62839': ['roule', 'vroum'], '#1e6fd9': ['vapeur', 'tchou'], '#2a9d4b': ['verre', 'ting'], '#f2b705': ['fier', 'step'], '#8e44ad': ['toupie', 'step'], '#f07b1a': ['lourd', 'poum'] }, // démarche et bruit de chaque figurine
    tokens: { '#d62839': 'Voiture de course', '#1e6fd9': 'Locomotive', '#2a9d4b': 'Verre de Maitrank', '#f2b705': 'Coupe du vainqueur', '#8e44ad': 'Couronne', '#f07b1a': 'Pot de rillettes' },
    emblem, center, diorama, token, houses, decor, jail, gojail, deckFace,
    pot(rnd) { return { geo: new THREE.CylinderGeometry(0.095, 0.095, 0.035, 20), mat: std('#f3bf3a', { metalness: 0.9, roughness: 0.25 }), h: 0.036, flat: true }; }
  };
};
