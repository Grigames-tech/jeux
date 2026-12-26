/* Le grand final : trois marches sortent de la piste de dés, les pions y sautent du troisième au premier, et il pleut de l'argent. */
export default (X, env) => {
  'use strict';
  const { THREE, PI, v3, col, canvas, tex, std, mesh, Kit, F, tween, eBack, RoundedBoxGeometry } = X;
  const { pawns, dice, scene, burst, dust, emit, soleil } = env;
  const STEP = [[0, 1.02], [-0.94, 0.7], [0.94, 0.44]], W = 0.92, FLOOR = 0.03; // centre et hauteur des marches : 1er, 2e, 3e
  const CROWD = [[-2.22, 0.85], [2.22, 0.85], [-2.3, -1.25]];                    // les suivants applaudissent autour, sans cacher les marches
  let g = null, run = 0, cone = null, rain = null, stars = [], extra = [], t0 = 0;
  const wait = ms => new Promise(r => setTimeout(r, ms)), sfx = (n, v) => { if (X.M.sfx) X.M.sfx(n, v); };

  // Une marche : le corps, un plateau qui dépasse, et son chiffre devant et derrière.
  function step(n, h, P) {
    const G = new THREE.Group(), K = Kit(), c = P.side[(n - 1) % P.side.length];
    K.geo(new RoundedBoxGeometry(W, h, 0.98, 2, 0.04).translate(0, h / 2, 0), c, null, 'gloss');
    K.geo(new RoundedBoxGeometry(W + 0.03, 0.07, 1.04, 2, 0.03).translate(0, h - 0.02, 0), P.trim, null, 'gloss');
    K.geo(new RoundedBoxGeometry(W + 0.03, 0.06, 1.04, 2, 0.025).translate(0, 0.03, 0), P.trim, null, 'gloss');
    G.add(K.build());
    const cv = canvas(256, 256), q = cv.getContext('2d'); q.textAlign = 'center'; q.textBaseline = 'middle'; q.lineJoin = 'round';
    q.font = `${F.w} 190px ${F.slab}`; q.lineWidth = 26; q.strokeStyle = P.edge; q.strokeText(n, 128, 138); q.fillStyle = P.num; q.fillText(n, 128, 138);
    const s = Math.min(0.66, h * 0.8), m = new THREE.MeshStandardMaterial({ map: tex(cv), transparent: true, roughness: 0.45, polygonOffset: true, polygonOffsetFactor: -2 });
    [1, -1].forEach(k => { const f = new THREE.Mesh(new THREE.PlaneGeometry(s, s), m); f.position.set(0, h * 0.49, k * 0.494); if (k < 0) f.rotation.y = PI; G.add(f); });
    return G;
  }
  const at = (x, z) => { const a = g.rotation.y, c = Math.cos(a), s = Math.sin(a); return [x * c + z * s, -x * s + z * c]; };

  // Un grand saut en cloche jusqu'à la marche.
  function leap(p, x, y, z, ms, high) {
    const a = p.g.position.clone(), h = high || 2.4; p.head = Math.atan2(x - a.x, z - a.z); p.moving = true;
    return tween(ms, k => {
      p.g.position.set(a.x + (x - a.x) * k, a.y + (y - a.y) * k + 4 * h * k * (1 - k), a.z + (z - a.z) * k);
      const sq = k > 0.88 ? 1 - Math.sin((k - 0.88) / 0.12 * PI) * 0.22 : 1 + Math.sin(Math.min(1, k * 1.4) * PI) * 0.1; p.body.scale.y = p.body.scale.x * sq;
      if (k === 1) { p.moving = false; p.head = g ? g.rotation.y : p.head; }
    });
  }
  // Pluie de pièces (ou de cornichons, ou de tickets) : la monnaie du plateau tombe tout autour et reste au sol.
  function pour(pot) {
    if (!pot) return;
    const n = 60, m = new THREE.InstancedMesh(pot.geometry, pot.material, n), l = [], D = new THREE.Object3D(); m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; g.add(m);
    for (let i = 0; i < n; i++) { const a = Math.random() * 2 * PI, r = 1.75 + Math.random() * 2.3; l.push({ x: Math.cos(a) * r, z: Math.sin(a) * r, y: 6 + Math.random() * 3, t: Math.random() * 2.2, w: 3 + Math.random() * 8, a: Math.random() * 6, s: Math.random() < 0.5 ? 1 : -1 }); }
    rain = { m, l, D, T: 0, done: false };
  }
  function drizzle(dt) {
    if (!rain || rain.done) return; rain.T += dt; let live = false;
    rain.l.forEach((q, i) => {
      const t = Math.max(0, rain.T - q.t), T1 = Math.sqrt(2 * q.y / 9.5), up = 1.5, T2 = 2 * up / 9.5, D = rain.D; let y = q.y - 4.75 * t * t, spin = t * q.w * q.s;
      if (t > T1) { const u = t - T1; y = u < T2 ? up * u - 4.75 * u * u : 0; spin = u < T2 ? (T1 + (1 - u / T2) * 0.0) * q.w * q.s * (1 - u / T2) : 0; if (u < T2) live = true; } else live = true;
      D.position.set(q.x, Math.max(0, y) + 0.03, q.z); D.rotation.set(spin, q.a, 0); D.scale.setScalar(t > 0 ? 1.25 : 0.0001); D.updateMatrix(); rain.m.setMatrixAt(i, D.matrix);
    });
    rain.m.instanceMatrix.needsUpdate = true; soleil(1); if (!live && rain.T > 2.4) rain.done = true;
  }
  // Le projecteur braqué sur le vainqueur.
  function spot(color) {
    const c = canvas(4, 128), q = c.getContext('2d'), l = q.createLinearGradient(0, 0, 0, 128); l.addColorStop(0, 'rgba(255,255,255,.75)'); l.addColorStop(0.7, 'rgba(255,255,255,.22)'); l.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = l; q.fillRect(0, 0, 4, 128);
    cone = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.78, 6.4, 40, 1, true).translate(0, STEP[0][1] + 3.2, 0), new THREE.MeshBasicMaterial({ map: tex(c), color: col(color).lerp(col('#fff4dc'), 0.72), transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
    cone.renderOrder = 6; g.add(cone);
  }

  // Rangement : la piste de dés revient, les pions redescendent, les ruinés repartent.
  function clear() {
    run++; extra.forEach(id => env.removePawn(id)); extra = []; stars = [];
    Object.values(pawns).forEach(p => { if (p.stage) { p.stage = 0; p.moving = false; p.g.position.y = 0; p.body.position.y = 0; p.body.scale.setScalar(1.12); } });
    dice.forEach(d => { d.visible = true; d.scale.setScalar(1); });
    if (g) { if (rain) { g.remove(rain.m); rain.m.dispose(); rain = null; } scene.remove(g); g.traverse(q => { if (q !== g) env.free(q); }); g = null; cone = null; }
    env.stage(null); soleil(3);
  }

  // list : joueurs du premier au dernier, { id, color, name }. quick : tout est déjà en place (on rouvre le classement).
  async function show(list, o) {
    o = o || {}; clear(); const my = run, live = () => my === run && g, P = Object.assign({ side: ['#1c2f4c'], trim: '#d9a93f', num: '#ffe3a0', edge: '#0c1626' }, env.look());
    g = new THREE.Group(); g.rotation.y = env.side(); scene.add(g); t0 = performance.now(); env.stage({ az: g.rotation.y, t0, list: list.length });
    list.forEach(q => { if (pawns[q.id]) return; env.addPawn(q.id, q.color, q.name); extra.push(q.id); const [x, z] = at((Math.random() < 0.5 ? -1 : 1) * 7.6, 3 + Math.random() * 2); pawns[q.id].g.position.set(x, 0, z); }); // les ruinés reviennent saluer
    list.forEach((q, i) => { pawns[q.id].stage = i + 1; });
    const steps = STEP.map(([x, h], i) => { if (!list[i]) return null; const s = step(i + 1, h, P); s.position.set(x, FLOOR, 0); g.add(s); return s; });
    const put = (q, i) => { const p = pawns[q.id]; if (!p) return; const [x, z] = i < 3 ? at(STEP[i][0], 0) : at(...CROWD[i - 3]); p.g.position.set(x, i < 3 ? FLOOR + STEP[i][1] : 0, z); p.head = g.rotation.y; p.crowd = false; };
    spot(list[0] ? list[0].color : '#fff');
    if (o.quick) { dice.forEach(d => { d.visible = false; }); list.forEach(put); stars = [list[0] && list[0].id]; cone.userData.on = true; soleil(3); return true; }
    const hide = tween(260, k => dice.forEach(d => { d.scale.setScalar(Math.max(0.001, 1 - k)); })).then(() => { if (live()) dice.forEach(d => { d.visible = false; }); });
    steps.forEach(s => { if (s) s.position.y = -1.3; });
    await hide; await wait(420); if (!live()) return false;
    // les marches, de la plus basse à la plus haute
    for (const i of [2, 1, 0]) { const s = steps[i]; if (!s) continue; sfx('build'); tween(620, k => { s.position.y = -1.3 + (FLOOR + 1.3) * k; }, eBack); const [x, z] = at(STEP[i][0], 0.6); setTimeout(() => { if (live()) dust(x, z, 12); }, 240); await wait(210); if (!live()) return false; }
    await wait(560); if (!live()) return false;
    list.slice(3).forEach((q, i) => { const p = pawns[q.id]; if (!p || !CROWD[i]) return; const [x, z] = at(...CROWD[i]); p.crowd = false; leap(p, x, 0, z, 760, 1.6).then(() => { if (live()) dust(x, z, 6); }); });
    for (const i of [2, 1]) {
      const q = list[i], p = q && pawns[q.id]; if (!p) continue; const [x, z] = at(STEP[i][0], 0); p.crowd = false; sfx('jump');
      await leap(p, x, FLOOR + STEP[i][1], z, 780, 2.2); if (!live()) return false;
      sfx('land'); burst(x, z, q.color, 34, STEP[i][1] + 0.2); await wait(420); if (!live()) return false;
    }
    if (list[0]) {
      const q = list[0], p = pawns[q.id], [x, z] = at(0, 0); p.crowd = false; sfx('drum'); await wait(list.length > 1 ? 950 : 300); if (!live()) return false;
      await leap(p, x, FLOOR + STEP[0][1], z, 980, 4.2); if (!live()) return false;
      X.shake(0.1); burst(x, z, q.color, 90, STEP[0][1] + 0.2); stars = [q.id]; cone.userData.on = true; pour(env.pot()); if (o.win) o.win();
    }
    return true;
  }

  // À chaque image : la danse du vainqueur, les saluts des autres, le projecteur.
  function tick(dt, clock) {
    if (!g) return; drizzle(dt);
    if (cone) { const o = cone.userData.on ? 0.34 + 0.05 * Math.sin(clock * 3) : 0; cone.material.opacity += (o - cone.material.opacity) * Math.min(1, dt * 3); cone.visible = cone.material.opacity > 0.01; }
    Object.values(pawns).forEach(p => {
      if (!p.stage || p.moving) return; const w = p.stage === 1, on = stars.length > 0, k = p.stage * 1.7;
      const s = (p.stage < 4 ? 1.36 : 1.15) * 1.12, sc = p.body.scale.x + (s - p.body.scale.x) * Math.min(1, dt * 5); let y = 0, sq = 1;
      if (on && w) { const c = clock * 0.95 % 1, j = c < 0.62 ? Math.sin(c / 0.62 * PI) : 0; y = j * 0.42; sq = c < 0.62 ? 1 + j * 0.08 : 1 - 0.14 * Math.sin((c - 0.62) / 0.38 * PI); p.head = g.rotation.y + Math.floor(clock * 0.95) * 2.1; }
      else if (on) { const j = Math.abs(Math.sin(clock * (p.stage < 4 ? 2.4 : 5.2) + k)); y = j * (p.stage < 4 ? 0.07 : 0.16); sq = 0.97 + j * 0.05; p.head = p.stage < 4 ? g.rotation.y + Math.sin(clock * 1.3 + k) * 0.5 : Math.atan2(-p.g.position.x, -p.g.position.z) + Math.sin(clock * 2 + k) * 0.3; }
      p.body.scale.set(sc, sc * sq, sc); p.body.position.y = y; if (on) soleil(1);
      if (w && on && Math.random() < dt * 5) { const a = Math.random() * 6.3; emit(p.g.position.x + Math.cos(a) * 0.5, p.g.position.y + Math.random() * 1.1, p.g.position.z + Math.sin(a) * 0.5, 0, 0.5, 0, col(p.color).lerp(col('#fff2c0'), 0.5), 0.9, -0.2, 0.5); }
    });
  }
  return { show, clear, tick, get on() { return !!g; } };
};
