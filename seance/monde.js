// Le lieu et le joueur : obstacles, sols, déplacement à la première personne, regard, objets qu'on vise, gros plans, commandes clavier, souris et doigts.
const Monde = (() => {
  const { v3 } = Rendu, PAS = .40, RAYON = .25; let S = null, obst = [], sols = [], inter = [];
  function poser(s) {
    S = s; inter = [];
    obst = s.col.map(c => ({ x: c.c[0], z: -c.c[1], hx: c.d[0], hz: c.d[1], ca: Math.cos(c.a), sa: Math.sin(c.a), y0: c.z[0], y1: c.z[1], r: c.r, n: c.n, on: true, br: Math.hypot(c.d[0], c.d[1]) }));
    sols = s.sols.map(q => ({ x0: q.x[0], x1: q.x[1], a0: q.y[0], a1: q.y[1], h0: q.z[0], h1: q.z[1], axe: q.axe, n: q.n, on: true, hel: q.hel }));
  }
  const actif = (n, on) => { for (const o of obst) if (o.n === n) o.on = on; for (const q of sols) if (q.n === n) q.on = on; };
  const TAU = Math.PI * 2;
  function sol(x, z, y, marge = PAS) { // le plus haut sol accessible sous les pieds
    let h = -1e9; const a = -z;
    for (const q of sols) {
      if (!q.on) continue; let k;
      if (q.hel) { const [cx, cy, r0, r1, a0, da] = q.hel, dx = x - cx, dy = a - cy, r = Math.hypot(dx, dy); if (r < r0 || r > r1) continue; let t = (Math.atan2(dy, dx) - a0) * Math.sign(da); t = ((t % TAU) + TAU) % TAU; for (let n = t; n <= Math.abs(da) + .001; n += TAU) { k = q.h0 + (q.h1 - q.h0) * n / Math.abs(da); if (k <= y + marge && k > h) h = k; } continue; }
      if (x < q.x0 || x > q.x1 || a < q.a0 || a > q.a1) continue; const t = q.axe === 'x' ? (x - q.x0) / (q.x1 - q.x0) : (a - q.a0) / (q.a1 - q.a0); k = q.h0 + (q.h1 - q.h0) * t; if (k <= y + marge && k > h) h = k;
    }
    for (const o of obst) { if (!o.on || o.y1 > y + marge || o.y1 <= h) continue; const dx = x - o.x, dz = z - o.z, m = .08; if (o.r) { if (Math.hypot(dx, dz) < o.hx + m) h = o.y1; continue; } const lx = dx * o.ca - dz * o.sa, lz = dx * o.sa + dz * o.ca; if (Math.abs(lx) < o.hx + m && Math.abs(lz) < o.hz + m) h = o.y1; }
    return h;
  }
  function pousser(p, R, haut) { // sort le cercle des obstacles
    let t = 0; for (const o of obst) {
      if (!o.on || o.y1 <= p.y + PAS || o.y0 >= p.y + haut) continue; const dx = p.x - o.x, dz = p.z - o.z; if (Math.abs(dx) > o.br + R || Math.abs(dz) > o.br + R) continue;
      if (o.r) { const d = Math.hypot(dx, dz), m = o.hx + R; if (d < m) { const k = d > 1e-4 ? (m - d) / d : m; p.x += d > 1e-4 ? dx * k : k; p.z += d > 1e-4 ? dz * k : 0; t = 1; } continue; }
      let lx = dx * o.ca - dz * o.sa, lz = dx * o.sa + dz * o.ca; const cx = Math.max(-o.hx, Math.min(o.hx, lx)), cz = Math.max(-o.hz, Math.min(o.hz, lz)); let ex = lx - cx, ez = lz - cz, d = Math.hypot(ex, ez);
      if (d >= R) continue; t = 1; if (d > 1e-5) { const k = (R - d) / d; lx += ex * k; lz += ez * k; } else { const px = o.hx - Math.abs(lx), pz = o.hz - Math.abs(lz); if (px < pz) lx = Math.sign(lx || 1) * (o.hx + R); else lz = Math.sign(lz || 1) * (o.hz + R); }
      p.x = o.x + lx * o.ca + lz * o.sa; p.z = o.z - lx * o.sa + lz * o.ca;
    } return t;
  }
  function bouger(p, dx, dz, haut, R = RAYON) { const n = Math.max(1, Math.ceil(Math.hypot(dx, dz) / (R * .6))); for (let i = 0; i < n; i++) { p.x += dx / n; p.z += dz / n; for (let k = 0; k < 4; k++) if (!pousser(p, R, haut)) break; } }
  const libre = (x, y, z, haut) => { const q = { x, y, z }; return !pousser(q, RAYON * .8, haut); };
  function rayon(o, d, max) { // distance au premier obstacle
    let t = max; for (const b of obst) { if (!b.on || b.mou) continue; const dx = o.x - b.x, dz = o.z - b.z, ox = dx * b.ca - dz * b.sa, oz = dx * b.sa + dz * b.ca, vx = d.x * b.ca - d.z * b.sa, vz = d.x * b.sa + d.z * b.ca; let a = 0, c = t; for (const [p, v, l, h] of [[ox, vx, -b.hx, b.hx], [o.y, d.y, b.y0, b.y1], [oz, vz, -b.hz, b.hz]]) { if (Math.abs(v) < 1e-7) { if (p < l || p > h) { c = -1; break; } continue; } let i = (l - p) / v, s = (h - p) / v; if (i > s) [i, s] = [s, i]; a = Math.max(a, i); c = Math.min(c, s); if (a > c) break; } if (a <= c && a > .001 && a < t) t = a; } return t;
  }
  return { poser, actif, sol, bouger, libre, rayon, get S() { return S; }, get obst() { return obst; }, get inter() { return inter; }, set inter(l) { inter = l; }, PAS };
})();

const Joueur = (() => {
  const { v3 } = Rendu, J = { p: v3(), vy: 0, ry: 0, rx: 0, acc: 0, sol: true, marche: 0, vit: 0, oeil: 1.62, fige: 0, torche: false, assis: 0 }, cam = new THREE.PerspectiveCamera(70, 1, .04, 90); cam.rotation.order = 'YXZ';
  const TACT = matchMedia('(pointer: coarse)').matches && !matchMedia('(any-pointer: fine)').matches || /[?&#]tactile/.test(location.href), touches = new Set(), joy = { id: null, x: 0, y: 0, ox: 0, oy: 0 };
  let sens = 1, inverse = false, vue = null, cible = null, survol = null, souris = { x: 0, y: 0 }, actifs = false, sansVerrou = false, transition = 0, camP = v3(), camQ = new THREE.Quaternion(), fov0 = 70, secousse = 0, toile = null, surAction = () => { }, surTouche = () => { }, bobY = 0, pasS = 0;
  const CD = { KeyW: 'av', ArrowUp: 'av', KeyS: 'ar', ArrowDown: 'ar', KeyA: 'ga', ArrowLeft: 'ga', KeyD: 'dr', ArrowRight: 'dr', ShiftLeft: 'court', ShiftRight: 'court', Space: 'saut', KeyC: 'bas', ControlLeft: 'bas' };
  const verrou = () => document.pointerLockElement === toile;
  function capturer() { if (TACT || sansVerrou || verrou() || vue || !actifs) return; try { const p = toile.requestPointerLock({ unadjustedMovement: true }); p?.catch?.(() => { try { toile.requestPointerLock()?.catch?.(() => { }); } catch { } }); } catch { try { toile.requestPointerLock(); } catch { } } }
  const relacher = () => { try { if (verrou()) document.exitPointerLock(); } catch { } touches.clear(); joy.id = null; joy.x = joy.y = 0; };
  let echecs = 0; document.addEventListener('pointerlockerror', () => { if (++echecs > 2 && !Joueur.dejaPris) sansVerrou = true; else Joueur.surVerrou?.(false); });
  document.addEventListener('pointerlockchange', () => { if (verrou()) { echecs = 0; Joueur.surVerrou?.(true); } else Joueur.surVerrou?.(false); });
  const tourner = (dx, dy, k) => { J.ry -= dx * k * sens; J.rx = Math.max(-1.45, Math.min(1.45, J.rx - dy * k * sens * (inverse ? -1 : 1))); };
  let glisse = null;
  function brancher(c) {
    toile = c;
    document.addEventListener('mousemove', e => { souris.x = e.clientX; souris.y = e.clientY; if (!actifs || vue) return; if (verrou()) { if (Math.abs(e.movementX) < 400 && Math.abs(e.movementY) < 400) tourner(e.movementX, e.movementY, .0021); } else if (glisse && glisse.id === 'souris') { tourner(e.clientX - glisse.x, e.clientY - glisse.y, .0045); glisse.x = e.clientX; glisse.y = e.clientY; glisse.d += 1; } });
    c.addEventListener('mousedown', e => { if (TACT || !actifs) return; souris.x = e.clientX; souris.y = e.clientY; if (e.button === 2 && vue) return quitterVue(); if (vue) { visée(); agir(); return; } if (verrou()) { if (e.button === 0) agir(); else if (e.button === 2) surTouche('montrer'); return; } if (e.button !== 0) return; glisse = { id: 'souris', x: e.clientX, y: e.clientY, d: 0 }; capturer(); });
    addEventListener('mouseup', () => { if (glisse?.id === 'souris') { if (sansVerrou && glisse.d < 4) agir(); glisse = null; } finAgir(); });
    c.addEventListener('contextmenu', e => e.preventDefault());
    // doigts : à gauche on marche, à droite on regarde, un appui court agit sur ce qu'on touche
    c.addEventListener('touchstart', e => { if (!actifs) return; e.preventDefault(); for (const t of e.changedTouches) { souris.x = t.clientX; souris.y = t.clientY; if (vue) { visée(); glisse = { id: t.identifier, x: t.clientX, y: t.clientY, d: 0, t: performance.now(), v: 1 }; agir(); continue; } if (t.clientX < innerWidth * .42 && joy.id === null) { joy.id = t.identifier; joy.ox = t.clientX; joy.oy = t.clientY; joy.x = joy.y = 0; joy.t = performance.now(); Joueur.surManche?.(joy.ox, joy.oy, 0, 0); } else if (!glisse) glisse = { id: t.identifier, x: t.clientX, y: t.clientY, x0: t.clientX, y0: t.clientY, d: 0, t: performance.now() }; } }, { passive: false });
    c.addEventListener('touchmove', e => { e.preventDefault(); for (const t of e.changedTouches) { if (t.identifier === joy.id) { const m = 52; let dx = t.clientX - joy.ox, dy = t.clientY - joy.oy; const d = Math.hypot(dx, dy); if (d > m) { dx *= m / d; dy *= m / d; } joy.x = dx / m; joy.y = dy / m; Joueur.surManche?.(joy.ox, joy.oy, dx, dy); } else if (glisse && t.identifier === glisse.id) { const dx = t.clientX - glisse.x, dy = t.clientY - glisse.y; glisse.d += Math.abs(dx) + Math.abs(dy); glisse.x = t.clientX; glisse.y = t.clientY; if (vue) { if (vue.glisser) vue.glisser(dx, dy); else { vue.gx = Math.max(-1, Math.min(1, (vue.gx || 0) - dx / 160)); vue.gy = Math.max(-1, Math.min(1, (vue.gy || 0) + dy / 160)); } } else tourner(dx, dy, .0052); } } }, { passive: false });
    const fin = e => { for (const t of e.changedTouches) { if (t.identifier === joy.id) { joy.id = null; joy.x = joy.y = 0; Joueur.surManche?.(null); } else if (glisse && t.identifier === glisse.id) { if (!glisse.v && glisse.d < 12 && performance.now() - glisse.t < 320) { souris.x = t.clientX; souris.y = t.clientY; toucher(); } glisse = null; finAgir(); } } }; c.addEventListener('touchend', fin); c.addEventListener('touchcancel', fin);
    addEventListener('keydown', e => {
      if (e.isComposing || e.metaKey || e.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return; if (!actifs) { surTouche(e.code, e); return; } const m = CD[e.code]; if (e.ctrlKey && !m) return;
      if (vue) { if (e.code === 'Escape' || e.code === 'KeyS' || e.code === 'ArrowDown' || e.code === 'Backspace' && !vue.touche) { e.preventDefault(); return quitterVue(); } if (!e.repeat && vue.touche?.(e)) { e.preventDefault(); return; } if (!e.repeat) surTouche(e.code, e); return; }
      if (m) { e.preventDefault(); if (m === 'saut') { if (!e.repeat) sauter(); } else touches.add(m); if (!verrou() && !sansVerrou) capturer(); return; } if (e.repeat) return; if (e.code === 'KeyE' || e.code === 'Enter') { e.preventDefault(); agir(); return; } surTouche(e.code, e);
    });
    addEventListener('keyup', e => { const m = CD[e.code]; if (m) touches.delete(m); if (e.code === 'KeyE' || e.code === 'Enter') finAgir(); }); addEventListener('blur', () => { touches.clear(); finAgir(); });
    c.addEventListener('wheel', e => { if (actifs) surTouche(e.deltaY > 0 ? 'molette+' : 'molette-'); }, { passive: true });
  }
  function sauter() { if (J.sol && !J.fige && !vue && J.acc < .5) { J.vy = 3.9; J.sol = false; Son?.pas?.('saut'); } }
  /* ---------- Ce qu'on vise ---------- */
  const O = v3(), D = v3(), Q = v3(), mat = new THREE.Matrix4(), OL = v3(), DL = v3(), ndc = new THREE.Vector2();
  function touche(q, larg) { // distance le long du rayon si l'objet est visé, sinon -1 ; larg : tolérance en mètres à 1 m
    if (q.boite) { // boîte dans le repère de son nœud
      const b = q.boite; mat.copy(b.o.matrixWorld).invert(); OL.copy(O).applyMatrix4(mat); DL.copy(D).transformDirection(mat); const m = larg * O.distanceTo(q.centre()) + .004; let a = 0, c = 9; for (const k of ['x', 'y', 'z']) { const l = b.c[k] - b.h[k] - m, h = b.c[k] + b.h[k] + m, p = OL[k], v = DL[k]; if (Math.abs(v) < 1e-7) { if (p < l || p > h) return -1; continue; } let i = (l - p) / v, s = (h - p) / v; if (i > s) [i, s] = [s, i]; a = Math.max(a, i); c = Math.min(c, s); if (a > c) return -1; } return a;
    }
    Q.copy(q.centre()).sub(O); const t = Q.dot(D); if (t < 0) return -1; const e = Math.sqrt(Math.max(0, Q.lengthSq() - t * t)); return e < q.r + larg * t ? Math.max(.01, t - q.r * .5) : -1;
  }
  function cherche(liste, port, larg) { let best = null, bs = 1e9; for (const q of liste) { if (q.si && !q.si()) continue; const t = touche(q, larg); if (t < 0 || t > (q.portee || port)) continue; const c = q.centre(); Q.copy(c).sub(O); const l = Q.length(), ang = l > .01 ? Q.angleTo(D) : 0, s = t + ang * 1.2 - (q.prio || 0); if (s < bs) { bs = s; best = q; } } return best; }
  function rayonSouris() { ndc.set(souris.x / innerWidth * 2 - 1, 1 - souris.y / innerHeight * 2); O.setFromMatrixPosition(cam.matrixWorld); D.set(ndc.x, ndc.y, .5).unproject(cam).sub(O).normalize(); }
  function visée() {
    if (vue) { rayonSouris(); cible = cherche(vue.cibles?.() || [], 6, TACT ? .035 : .008); }
    else if (J.fige) cible = null; else { O.setFromMatrixPosition(cam.matrixWorld); cam.getWorldDirection(D); cible = cherche(Monde.inter, 2.15, .0) || cherche(Monde.inter, 1.9, TACT ? .16 : .07); if (cible && !cible.travers) { const c = cible.centre(); Q.copy(c).sub(O); const l = Q.length(); if (Monde.rayon(O, Q.normalize(), l) < l - (cible.jeu ?? .45)) cible = null; } }
    if (survol !== cible) { if (survol?.eclaire) survol.eclaire(0); survol = cible; if (survol?.eclaire) survol.eclaire(1); } return cible;
  }
  function toucher() { rayonSouris(); const q = cherche(Monde.inter, 2.4, .09); if (q) { cible = q; agir(); } else if (cible) agir(); }
  let maintien = null; function agir() { if (!cible || J.fige) return; const q = cible; if (q.maintenir) { maintien = { q, t: 0 }; q.maintenir(true); return; } surAction(q); q.f?.(); } function finAgir() { if (maintien) { maintien.q.maintenir(false); maintien = null; } }
  /* ---------- Gros plan ---------- */
  const m4 = new THREE.Matrix4(), HAUT = v3(0, 1, 0); function entrerVue(o) { finAgir(); vue = o; o.q = new THREE.Quaternion().setFromRotationMatrix(m4.lookAt(o.oeil, o.cible, HAUT)); touches.clear(); joy.id = null; joy.x = joy.y = 0; Joueur.surManche?.(null); try { if (verrou()) { vue.reprendre = 1; document.exitPointerLock(); } } catch { } o.entree?.(); Joueur.surVue?.(o); }
  function quitterVue(sansReprendre) { if (!vue) return; const o = vue; vue = null; cible = null; o.sortie?.(); Joueur.surVue?.(null); if (!sansReprendre && o.reprendre) capturer(); }
  // Tout ce qui se touche doit tenir dans l'écran, même sur un téléphone tenu debout
  const qI = new THREE.Quaternion(), pV = v3(); function cadrer() {
    const l = vue.cibles?.() || [], a = cam.aspect, k = vue.cadre; if (k && k.a === a && k.n === l.length) return k.f; const b = (vue.fov || 48) * (a < 1 ? (vue.portrait || 1.45) : 1); let g = 0; qI.copy(vue.q).invert();
    for (const c of l) { pV.copy(c.centre()).sub(vue.oeil).applyQuaternion(qI); if (pV.z > -.05) continue; const e = c.r || .05; g = Math.max(g, (Math.abs(pV.x) + e) / -pV.z / a / .97, (Math.abs(pV.y) + e) / -pV.z / .90); }
    const f = Math.min(104, Math.max(b, Math.atan(g) * 360 / Math.PI)); vue.cadre = { a, n: l.length, f: k && k.a === a ? Math.max(k.f, f) : f }; return vue.cadre.f;
  }
  // En gros plan, la tête suit un peu la souris (ou le doigt)
  const eV = new THREE.Euler(0, 0, 0, 'YXZ'), qV = new THREE.Quaternion(); let lx = 0, ly = 0;
  function regardVue(dt) { const a = vue.regard ?? .05; let mx = 0, my = 0; if (!TACT) { mx = souris.x / innerWidth * 2 - 1; my = 1 - souris.y / innerHeight * 2; } else { mx = vue.gx || 0; my = vue.gy || 0; } lx += (mx * a - lx) * Math.min(1, dt * 6); ly += (my * a * .7 - ly) * Math.min(1, dt * 6); eV.set(ly, -lx, 0); return qV.copy(vue.q).multiply(dqV.setFromEuler(eV)); } const dqV = new THREE.Quaternion();
  /* ---------- À chaque image ---------- */
  const E = new THREE.Euler(0, 0, 0, 'YXZ'), qJ = new THREE.Quaternion(), pJ = v3();
  function tic(dt, t) {
    let ax = 0, az = 0; const bloque = J.fige || vue || !actifs; if (!bloque) { if (touches.has('av')) az -= 1; if (touches.has('ar')) az += 1; if (touches.has('ga')) ax -= 1; if (touches.has('dr')) ax += 1; ax += joy.x; az += joy.y; const l = Math.hypot(ax, az); if (l > 1) { ax /= l; az /= l; } if (l < .12) ax = az = 0; }
    const bas = !bloque && touches.has('bas') || J.acc > .5 && !Monde.libre(J.p.x, J.p.y, J.p.z, 1.65); J.acc += ((bas ? 1 : 0) - J.acc) * Math.min(1, dt * 11); const court = !bas && (touches.has('court') || TACT && Math.hypot(joy.x, joy.y) > .97 && performance.now() - joy.t > 900), V = (bas ? 1.35 : court ? 4.7 : 2.75) * (J.lent || 1), s = Math.sin(J.ry), c = Math.cos(J.ry), wx = (ax * c + az * s) * V, wz = (-ax * s + az * c) * V, k = Math.min(1, dt * (J.sol ? 11 : 2.5)); J.vx = (J.vx || 0) + (wx - (J.vx || 0)) * k; J.vz = (J.vz || 0) + (wz - (J.vz || 0)) * k;
    const haut = 1.72 - .62 * J.acc, x0 = J.p.x, z0 = J.p.z; if (!J.fige) Monde.bouger(J.p, J.vx * dt, J.vz * dt, haut); const vr = Math.hypot(J.p.x - x0, J.p.z - z0) / Math.max(dt, .001); J.vit += (vr - J.vit) * Math.min(1, dt * 12); J.court = court && vr > 3;
    const g = Monde.sol(J.p.x, J.p.z, J.p.y); J.vy -= 11.5 * dt; let y = J.p.y + J.vy * dt; if (g > -1e8 && y <= g + (J.sol ? .02 : 0)) { if (!J.sol && J.vy < -3) { Son?.pas?.('chute'); bobY = -.09; } y = g; J.vy = 0; J.sol = true; } else if (J.sol && g > -1e8 && J.p.y - g < .45 && J.vy <= 0) { y = Math.max(g, J.p.y - dt * 4.5); J.vy = 0; } else if (g > -1e8 && y < g) { y = g; J.vy = 0; J.sol = true; } else if (g < -1e8) { y = J.p.y; J.vy = 0; J.sol = true; } else J.sol = false; J.p.y = y;
    if (J.sol && vr > .5) { J.marche += vr * dt; const p = bas ? .95 : court ? 1.5 : 1.12; if (J.marche - pasS > p) { pasS = J.marche; Son?.pas?.(Joueur.matiere?.(J.p) || 'moquette', court ? 1 : bas ? .25 : .6); } }
    // œil
    const oe = 1.62 - .66 * J.acc - (J.assis ? .42 : 0); J.oeil += (oe - J.oeil) * Math.min(1, dt * 12); bobY += (0 - bobY) * Math.min(1, dt * 9); const am = Math.min(1, J.vit / 2.6) * (Joueur.balance ? 1 : 0), ph = J.marche * 5.2; J.lissY = J.lissY === undefined || Math.abs(J.lissY - J.p.y) > 1 ? J.p.y : J.lissY + (J.p.y - J.lissY) * Math.min(1, dt * 14);
    pJ.set(J.p.x + Math.cos(J.ry) * Math.sin(ph * .5) * .012 * am, J.lissY + J.oeil + bobY + Math.sin(ph) * .017 * am, J.p.z - Math.sin(J.ry) * Math.sin(ph * .5) * .012 * am); E.set(J.rx, J.ry, Math.sin(ph * .5) * .0022 * am); if (secousse > 0) { secousse = Math.max(0, secousse - dt * 1.6); E.x += (Math.random() - .5) * .03 * secousse; E.z += (Math.random() - .5) * .03 * secousse; } qJ.setFromEuler(E);
    transition += ((vue ? 1 : 0) - transition) * Math.min(1, dt * (vue ? 7.5 : 9)); if (!vue && transition < .002) transition = 0; if (vue) { camP.lerp(vue.oeil, transition > .98 ? 1 : Math.min(1, dt * 8)); camQ.slerp(regardVue(dt), transition > .98 ? 1 : Math.min(1, dt * 8)); } else if (transition > 0) { const f = Math.min(1, dt * 11); camP.lerp(pJ, f); camQ.slerp(qJ, f); if (camP.distanceTo(pJ) < .01) transition = 0; } if (!vue && transition === 0) { camP.copy(pJ); camQ.copy(qJ); }
    cam.position.copy(camP); cam.quaternion.copy(camQ); const f = vue ? cadrer() : fov0 * (cam.aspect < 1 ? 1.12 : 1) + (J.court ? 4 : 0); if (Math.abs(cam.fov - f) > .05) { cam.fov += (f - cam.fov) * Math.min(1, dt * 8); cam.updateProjectionMatrix(); } cam.updateMatrixWorld(); if (maintien) { maintien.t += dt; maintien.q.pendant?.(dt); if (maintien && cible !== maintien.q && !maintien.q.colle) finAgir(); } visée(); vue?.tic?.(dt, t);
  }
  function placer(p, a) { J.p.copy(p); J.vx = J.vz = J.vy = 0; J.sol = true; J.lissY = undefined; transition = 0; if (a !== undefined) { J.ry = a; J.rx = 0; } }
  const jouable = on => { actifs = on; if (!on) { relacher(); if (vue) quitterVue(1); finAgir(); if (survol?.eclaire) survol.eclaire(0); cible = survol = null; } };
  return { J, cam, TACT, brancher, tic, placer, capturer, relacher, verrou, jouable, entrerVue, quitterVue, sauter, agir, finAgir, visée, secouer: k => { secousse = Math.max(secousse, k); }, get vue() { return vue; }, get cible() { return cible; }, get actifs() { return actifs; }, touches, joy, balance: true, regler: o => { sens = o.sens ?? sens; inverse = o.inv ?? inverse; fov0 = o.fov ?? fov0; }, set surAction(f) { surAction = f; }, set surTouche(f) { surTouche = f; }, get sansVerrou() { return sansVerrou; }, rayon() { rayonSouris(); return [O, D]; } };
})();
