/* Magnat — vue 3D (Three.js) : plateau, pions figurines, dés physiques, caméra.
   Ne connaît pas les règles : ui.js lui dit quoi montrer. Le décor de chaque plateau est dans son fichier th-*.js. */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import lma from './th-lma.js';
import cosmo from './th-cosmo.js';
import wtf from './th-wtf.js';
import cine from './th-cine.js';
import podium from './podium.js';
import demarches from './demarches.js';

(function (M) {
  'use strict';
  const T = M.TILES, G = M.GROUPS, PI = Math.PI, HALF = 6.1;
  // Le plateau reste toujours sous la lampe ; les alentours, eux, prennent la teinte du moment (soir orangé, nuit bleue…).
  // Cette teinte voyage dans la « lumière ambiante », dont le jeu ne se sert pas : aucune matière n'est à refaire.
  {
    const H = THREE.ShaderChunk, a = 'getAmbientLightIrradiance( ambientLightColor )';
    if (H.lights_fragment_begin.includes(a)) {
      H.lights_fragment_begin = H.lights_fragment_begin.replace(a, 'vec3( 0.0 )');
      H.lights_fragment_end += `
{
	vec3 lampe = vec3( 1.0 ) - ambientLightColor * smoothstep( 7.2, 14.5, length( vViewPosition + viewMatrix[ 3 ].xyz ) );
	reflectedLight.directDiffuse *= lampe; reflectedLight.directSpecular *= lampe; reflectedLight.indirectDiffuse *= lampe; reflectedLight.indirectSpecular *= lampe;
	#ifdef USE_CLEARCOAT
		clearcoatSpecularDirect *= lampe; clearcoatSpecularIndirect *= lampe;
	#endif
}
`;
    }
  }
  const SIDE_ROT = [0, -PI / 2, PI, PI / 2];
  const V3 = M.V3 = { on: false, ready: false };
  let R, scene, cam, sun, hemi, clock = 0, last = 0, raf = 0, quality = 1, dprMax = 1, W = 1, H = 1, small = false, reduced = false;
  let board, tilesG, xmas = false, SC = null, sceneId = '', envG, propG, boardG, HS;
  const tiles = [], pawns = {}, dice = [], movers = [], tweens = [], flick = [], ticks = [], times = [];

  /* ---------- outils ---------- */
  const v3 = (x, y, z) => new THREE.Vector3(x, y, z);
  const col = c => new THREE.Color(c);
  const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
  const angDiff = (a, b) => { let d = (b - a) % (2 * PI); if (d > PI) d -= 2 * PI; if (d < -PI) d += 2 * PI; return d; };
  const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  function tex(c, o) {
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = R ? Math.min(8, R.capabilities.getMaxAnisotropy()) : 1;
    return Object.assign(t, o || {});
  }
  const std = (c, o) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.62, metalness: 0 }, o || {}));
  function mesh(geo, mat, x, y, z, o) {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x || 0, y || 0, z || 0);
    m.castShadow = !(o && o.noCast); m.receiveShadow = !(o && o.noRecv);
    return m;
  }
  // Interpolation générique : « fn(k) » de 0 à 1 ; renvoie une promesse. Un garde-fou évite d'attendre un onglet masqué.
  function tween(ms, fn, ease) {
    return new Promise(res => {
      const t = { t0: performance.now(), ms: Math.max(1, ms), fn, ease: ease || (k => k), res };
      tweens.push(t);
      setTimeout(() => { if (!t.done) { t.done = true; t.fn(1); res(); } }, ms + 120);
    });
  }
  const eOut = k => 1 - Math.pow(1 - k, 3), eBack = k => { const c = 1.9; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
  function softTex(inner, outer) {
    const c = canvas(64, 64), g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    r.addColorStop(0, inner || 'rgba(255,255,255,1)'); r.addColorStop(0.35, outer || 'rgba(255,255,255,.45)'); r.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = r; g.fillRect(0, 0, 64, 64);
    return tex(c);
  }
  // Assemble beaucoup de petits volumes en un seul maillage à couleurs de sommets (un seul appel de dessin).
  const SPH = new THREE.SphereGeometry(1, 20, 14), DOME = new THREE.SphereGeometry(1, 20, 10, 0, PI * 2, 0, PI / 2);
  const indexed = g => { if (!g.index) { const n = g.attributes.position.count, a = new Array(n); for (let i = 0; i < n; i++) a[i] = i; g.setIndex(a); } return g; };
  function Kit() {
    const parts = { matte: [], glow: [], metal: [], gloss: [] };
    const add = (geo, color, m4, kind) => {
      const g = indexed(geo.clone());
      Object.keys(g.attributes).forEach(k => { if (k !== 'position' && k !== 'normal') g.deleteAttribute(k); });
      g.applyMatrix4(m4);
      const n = g.attributes.position.count, a = new Float32Array(n * 3), c = col(color);
      for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; }
      g.setAttribute('color', new THREE.BufferAttribute(a, 3));
      parts[kind || 'matte'].push(g);
    };
    const mat = (x, y, z, ry, sx, sy, sz) => new THREE.Matrix4().compose(v3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry || 0, 0)), v3(sx || 1, sy || 1, sz || 1));
    const box1 = new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), cyl = new THREE.CylinderGeometry(1, 1, 1, 14).translate(0, 0.5, 0);
    const cone4 = new THREE.ConeGeometry(Math.SQRT1_2, 1, 4).rotateY(PI / 4).translate(0, 0.5, 0), cone = new THREE.ConeGeometry(1, 1, 12).translate(0, 0.5, 0), ico = new THREE.IcosahedronGeometry(1, 1);
    const prism = (() => { // toit à deux pans, faîte selon x
      const s = new THREE.Shape(); s.moveTo(-0.5, 0); s.lineTo(0.5, 0); s.lineTo(0, 1); s.closePath();
      return new THREE.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false }).translate(0, 0, -0.5).rotateY(PI / 2);
    })();
    const K = {
      box: (x, y, z, w, h, d, c, ry, k) => add(box1, c, mat(x, y, z, ry, w, h, d), k),
      cyl: (x, y, z, r, h, c, k, r2) => add(cyl, c, mat(x, y, z, 0, r, h, r2 || r), k),
      cone: (x, y, z, r, h, c) => add(cone, c, mat(x, y, z, 0, r, h, r)),
      pyr: (x, y, z, w, h, c, ry) => add(cone4, c, mat(x, y, z, ry, w, h, w)),
      roof: (x, y, z, w, h, d, c, ry) => add(prism, c, mat(x, y, z, ry, w, h, d)),
      // toit enneigé en hiver : le faîte est blanc, les pans restent en ardoise ou en tuile
      top: (x, y, z, w, h, d, c, ry) => { K.roof(x, y, z, w, h, d, c, ry); if (xmas) K.roof(x, y + h * 0.42, z, w * 1.03, h * 0.64, d * 0.66, '#f4f8fc', ry); },
      spike: (x, y, z, w, h, c) => { K.pyr(x, y, z, w, h, c); if (xmas) K.pyr(x, y + h * 0.45, z, w * 0.62, h * 0.6, '#f4f8fc'); },
      ball: (x, y, z, r, c, k, sy) => add(ico, c, mat(x, y, z, 0, r, sy || r, r), k),
      geo: (g, c, m, k) => add(g, c, m || new THREE.Matrix4(), k),
      // pour les autres plateaux : matrice complète, tige entre deux points, sphère et dôme lisses, anneau, profil tourné, forme découpée
      at: (x, y, z, rx, ry, rz, sx, sy, sz) => new THREE.Matrix4().compose(v3(x || 0, y || 0, z || 0), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx || 0, ry || 0, rz || 0)), v3(sx || 1, sy || sx || 1, sz || sx || 1)),
      rod: (ax, ay, az, bx, by, bz, r, c, k, r2) => { const a = v3(ax, ay, az), d = v3(bx, by, bz).sub(a), l = d.length() || 1e-4; add(r2 == null ? cyl : new THREE.CylinderGeometry(r2 / r, 1, 1, 14).translate(0, 0.5, 0), c, new THREE.Matrix4().compose(a, new THREE.Quaternion().setFromUnitVectors(v3(0, 1, 0), d.divideScalar(l)), v3(r, l, r)), k); },
      sph: (x, y, z, r, c, k, sy, sz) => add(SPH, c, mat(x, y, z, 0, r, sy || r, sz || r), k),
      dome: (x, y, z, r, c, k, sy) => add(DOME, c, mat(x, y, z, 0, r, sy || r, r), k),
      tor: (x, y, z, q, r, c, k, rx, ry, rz) => add(new THREE.TorusGeometry(q, r, 8, 28), c, K.at(x, y, z, rx, ry, rz), k),
      lathe: (pts, x, y, z, c, k, n) => add(new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), n || 24), c, mat(x, y, z), k),
      ext: (pts, depth, c, m, k) => { const s = new THREE.Shape(); pts.forEach((p, i) => (i ? s.lineTo(p[0], p[1]) : s.moveTo(p[0], p[1]))); add(new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false }).translate(0, 0, -depth / 2), c, m || new THREE.Matrix4(), k); },
      tree: (x, z, s, y) => { K.cyl(x, y || 0, z, 0.035 * s, 0.16 * s, '#6d4a2c'); K.cone(x, (y || 0) + 0.12 * s, z, 0.17 * s, 0.3 * s, xmas ? '#2f7a4c' : '#3f7f45'); K.cone(x, (y || 0) + 0.3 * s, z, 0.13 * s, 0.27 * s, xmas ? '#f2f7fc' : '#56994f'); },
      // maison : murs, toit, fenêtres allumées de chaque côté
      house: (x, z, w, h, d, wall, roof, ry, rh, y) => {
        y = y || 0; const c = Math.cos(ry || 0), s = Math.sin(ry || 0), at = (lx, lz) => [x + lx * c + lz * s, z - lx * s + lz * c];
        K.box(x, y, z, w, h, d, wall, ry); K.top(x, y + h, z, w * 1.1, rh || d * 0.62, d * 1.18, roof, ry);
        const n = Math.max(1, Math.round(w / 0.16)), f = Math.max(1, Math.round(h / 0.2));
        for (let i = 0; i < n; i++) for (let j = 0; j < f; j++) [1, -1].forEach(q => { const [wx, wz] = at((i + 0.5) / n * w - w / 2, q * (d / 2 + 0.002)); K.box(wx, y + (j + 0.28) * h / f, wz, w / n * 0.4, h / f * 0.46, 0.012, (i * 3 + j * 5 + n) % 5 ? '#ffc766' : '#51647a', ry, (i * 3 + j * 5 + n) % 5 ? 'glow' : 'matte'); });
      },
      build: () => {
        const g = new THREE.Group();
        if (parts.matte.length) g.add(mesh(mergeGeometries(parts.matte), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.72 })));
        if (parts.metal.length) g.add(mesh(mergeGeometries(parts.metal), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.34, metalness: 0.8 })));
        if (parts.gloss.length) g.add(mesh(mergeGeometries(parts.gloss), small ? new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.25 }) : new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.28, clearcoat: 0.7, clearcoatRoughness: 0.2 })));
        if (parts.glow.length) g.add(mesh(mergeGeometries(parts.glow), new THREE.MeshBasicMaterial({ vertexColors: true }), 0, 0, 0, { noCast: 1, noRecv: 1 }));
        return g;
      }
    };
    return K;
  }
  // Halo lumineux toujours tourné vers la caméra.
  function halo(inner, outer, x, y, z, sx, sy, o) { const s = new THREE.Sprite(new THREE.SpriteMaterial(Object.assign({ map: softTex(inner, outer), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false }, o || {}))); s.position.set(x, y, z); s.scale.set(sx, sy || sx, 1); return s; }
  const starPts = (a, b, n) => { const p = []; for (let i = 0; i < (n || 5) * 2; i++) { const t = PI / 2 + i * PI / (n || 5), r = i % 2 ? b : a; p.push([Math.cos(t) * r, Math.sin(t) * r]); } return p; };
  // Animation d'un décor, appelée à chaque image (et une fois tout de suite, pour la position de départ).
  function onTick(fn) { ticks.push(fn); fn(0, clock); }
  // Réglage d'un décor selon le moment de la partie : fn(avancée de 0 à 1, part de nuit de 0 à 1, teinte des alentours).
  function onTime(fn) { times.push(fn); }
  // Une matière sans éclairage (ciel, rideau…) suit la teinte des alentours.
  function follow1(m, k) { const c = m.color.clone(); onTime((p, n, o) => m.color.setRGB(c.r * (1 + (o.r - 1) * k), c.g * (1 + (o.g - 1) * k), c.b * (1 + (o.b - 1) * k))); return m; }

  /* ---------- la lumière au fil de la partie ---------- */
  // Chaque décor donne quelques moments (day) ; entre deux, tout glisse : couleur et direction du soleil, ciel, brume, teinte des alentours.
  let amb, tod = 0, todGoal = 0, night = 0; const outC = new THREE.Color(1, 1, 1), mod1 = p => ((p % 1) + 1) % 1;
  function moments(S) {
    if (S.keys) return S.keys;
    return (S.keys = (S.day || [[0, {}], [1, {}]]).map(([t, o]) => {
      const k = { sun: S.sun, hemi: S.hemi, env: S.env, bg: S.bg, out: [1, 1, 1], n: 0, ...o }, f = o.fog || (o.bg && !S.fog ? o.bg : S.fog || S.bg);
      return { t, sc: col(k.sun[0]), hc: col(k.hemi[0]), hg: col(k.hemi[1]), bg: col(k.bg), fc: col(f), v: [k.sun[1], k.sun[2], k.sun[3], k.sun[4], k.hemi[2], k.env, ...k.out, k.n] };
    }));
  }
  function light(p) {
    const K = moments(SC); let i = 0; while (i < K.length - 2 && p >= K[i + 1].t) i++;
    const a = K[i], b = K[i + 1], q = Math.min(1, Math.max(0, (p - a.t) / (b.t - a.t))), k = q * q * (3 - 2 * q), m = j => a.v[j] + (b.v[j] - a.v[j]) * k;
    sun.color.lerpColors(a.sc, b.sc, k); sun.intensity = m(0); sun.position.set(m(1), m(2), m(3)).setLength(17.7);
    hemi.color.lerpColors(a.hc, b.hc, k); hemi.groundColor.lerpColors(a.hg, b.hg, k); hemi.intensity = m(4); scene.environmentIntensity = m(5);
    scene.background.lerpColors(a.bg, b.bg, k); scene.fog.color.lerpColors(a.fc, b.fc, k);
    outC.setRGB(m(6), m(7), m(8)); amb.color.setRGB(1 - outC.r, 1 - outC.g, 1 - outC.b); night = m(9);
    times.forEach(f => f(p, night, outC));
  }
  // L'heure tourne en rond (1 = 0) : on y va toujours par le plus court chemin.
  V3.time = (p, now) => { todGoal = p; if (now || reduced || !V3.on || !SC) { tod = p; if (SC && scene.background) light(mod1(p)); /* décor pas encore bâti : il prendra la bonne heure en se montant */ } else { while (todGoal - tod > 0.5) tod++; while (todGoal - tod < -0.5) tod--; } };

  // Vide un groupe et rend la mémoire de la carte graphique.
  function free(q) { if (q.geometry && !q.isSprite) q.geometry.dispose(); if (q.isInstancedMesh) q.dispose(); [].concat(q.material || []).forEach(m => { ['map', 'emissiveMap', 'alphaMap'].forEach(k => { if (m[k]) m[k].dispose(); }); m.dispose(); }); }
  function wipe(g) { g.traverse(q => { if (q !== g) free(q); }); g.clear(); }
  // Rassemble les pièces d'un objet qui ne bougent pas l'une par rapport à l'autre : une seule pièce par matière.
  // Chaque pièce séparée coûte un ordre à la carte graphique (deux avec son ombre) : c'est ce qui essouffle un téléphone.
  function fuse(g, o) {
    o = o || {}; g.updateMatrixWorld(true);
    const inv = g.matrixWorld.clone().invert(), m4 = new THREE.Matrix4(), lots = new Map(), old = [];
    g.traverse(q => {
      if (q === g || !q.isMesh || q.isInstancedMesh) return;
      for (let a = q; a !== g; a = a.parent) if (!a.visible) return;
      old.push(q); m4.copy(inv).multiply(q.matrixWorld);
      const multi = Array.isArray(q.material), all = multi && q.geometry.index ? q.geometry.toNonIndexed() : q.geometry, flip = m4.determinant() < 0;
      (multi ? all.groups : [{ start: 0, count: all.attributes.position.count }]).forEach(r => {
        const mt = multi ? q.material[r.materialIndex] : q.material, w = new THREE.BufferGeometry(), n = r.count, C = all.attributes.color;
        ['position', 'normal'].concat(mt.map ? ['uv'] : []).forEach(k => { const a = all.attributes[k], z = a.itemSize; w.setAttribute(k, new THREE.BufferAttribute(a.array.slice(r.start * z, (r.start + n) * z), z)); });
        if (all.index) w.setIndex(Array.from(all.index.array)); else indexed(w);
        const tint = new Float32Array(n * 3), v = mt.vertexColors && C; for (let i = 0; i < n; i++) { const j = r.start + i; tint[i * 3] = mt.color.r * (v ? C.getX(j) : 1); tint[i * 3 + 1] = mt.color.g * (v ? C.getY(j) : 1); tint[i * 3 + 2] = mt.color.b * (v ? C.getZ(j) : 1); }
        w.setAttribute('color', new THREE.BufferAttribute(tint, 3)); w.applyMatrix4(m4);
        if (flip) { const t = w.index.array; for (let i = 0; i < t.length; i += 3) { const x = t[i + 1]; t[i + 1] = t[i + 2]; t[i + 2] = x; } }
        const key = [mt.type, mt.map && mt.map.uuid, mt.roughness, mt.metalness, mt.clearcoat, mt.clearcoatRoughness, mt.emissive && mt.emissive.getHex(), mt.emissiveIntensity, mt.side, mt.transparent, mt.opacity, mt.blending, mt.depthWrite, mt.fog, mt.flatShading, mt.envMapIntensity, q.castShadow, q.receiveShadow, q.renderOrder].join();
        const l = lots.get(key) || { mt, q, geos: [] }; lots.set(key, l); l.geos.push(w);
      });
    });
    const maps = new Set(); lots.forEach(l => { if (l.mt.map) maps.add(l.mt.map); });
    old.forEach(q => { q.removeFromParent(); q.geometry.dispose(); });
    lots.forEach(l => { const mt = l.mt.clone(); mt.color.set('#fff'); mt.vertexColors = true; const m = new THREE.Mesh(l.geos.length > 1 ? mergeGeometries(l.geos) : l.geos[0], mt); m.castShadow = l.q.castShadow && !o.noCast; m.receiveShadow = l.q.receiveShadow; m.renderOrder = l.q.renderOrder; g.add(m); });
    [...g.children].forEach(c => { let any = false; c.traverse(q => { if (q.isMesh || q.isSprite || q.isPoints || q.isLight) any = true; }); if (!any) g.remove(c); });
    return g;
  }


  /* ---------- géométrie du plateau ---------- */
  const span = k => (k === 1 ? [0, 1.6] : k === 11 ? [10.6, 12.2] : [1.6 + (k - 2), 2.6 + (k - 2)]);
  function gridPos(i) { return i === 0 ? [11, 11] : i < 10 ? [11, 11 - i] : i === 10 ? [11, 1] : i < 20 ? [21 - i, 1] : i === 20 ? [1, 1] : i < 30 ? [1, i - 19] : i === 30 ? [1, 11] : [i - 29, 11]; }
  const TP = T.map((t, i) => {
    const [r, c] = gridPos(i), a = span(c), b = span(r), corner = i % 10 === 0;
    return { x: (a[0] + a[1]) / 2 - HALF, z: (b[0] + b[1]) / 2 - HALF, w: a[1] - a[0], h: b[1] - b[0], side: Math.floor(i / 10), corner, rot: corner ? 0 : SIDE_ROT[Math.floor(i / 10)] };
  });
  const world = (i, lx, lz) => { const p = TP[i], c = Math.cos(p.rot), s = Math.sin(p.rot); return [p.x + lx * c + lz * s, p.z - lx * s + lz * c]; };
  function tileAt(x, z) {
    for (let i = 0; i < 40; i++) { const p = TP[i]; if (Math.abs(x - p.x) <= p.w / 2 && Math.abs(z - p.z) <= p.h / 2) return i; }
    return -1;
  }

  /* ---------- peinture du plateau ---------- */
  const SLAB = "'Alfa Slab One','Rockwell',Georgia,serif", F = { cond: "'Oswald','Arial Narrow',sans-serif", slab: SLAB, w: '400' };
  const loadSVG = s => new Promise(res => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s); });
  function wrap(g, text, max) {
    const out = []; let l = '';
    text.split(' ').forEach(w => { const n = l ? l + ' ' + w : w; if (g.measureText(n).width > max && l) { out.push(l); l = w; } else l = n; });
    out.push(l); return out;
  }
  function fitText(g, txt, x, y, max, size, font, weight) { g.font = `${weight || 600} ${size}px ${font}`; const w = g.measureText(txt).width; if (w > max) g.font = `${weight || 600} ${size * max / w}px ${font}`; g.fillText(txt, x, y); }
  // Les illustrations sont chargées d'abord (loadArt), le plateau est ensuite peint d'un coup.
  function loadArt() {
    const e = M.THEME.emb || {}, em = s => (s ? loadSVG(s.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" ')) : null);
    return Promise.all([...T.map((t, i) => loadSVG(M.artSVG(i, i % 10 ? 460 : 640, i % 10 ? 322 : 640))), em(e.lm), em(e.ar)]);
  }
  function paintBoard(g, size, imgs) {
    const u = size / 12.2, fmt = M.E.fmt, Q = SC.paint, emb = { lm: imgs[40], ar: imgs[41] };
    g.fillStyle = Q.gap; g.fillRect(0, 0, size, size);
    g.textAlign = 'center'; g.textBaseline = 'middle';
    T.forEach((t, i) => {
      const p = TP[i];
      g.save();
      g.translate((p.x + HALF) * u, (p.z + HALF) * u);
      g.rotate(-p.rot);
      const w = (p.corner ? 1.6 : 1) * u, h = 1.6 * u, x0 = -w / 2, y0 = -h / 2, L = Math.max(1, u * 0.012), k = u;
      g.beginPath(); g.rect(x0 + L, y0 + L, w - 2 * L, h - 2 * L); g.clip();
      if (typeof Q.paper === 'function') Q.paper(g, x0, y0, w, h, i, k); else { g.fillStyle = Q.paper; g.fillRect(x0, y0, w, h); }
      const im = imgs[i];
      if (p.corner) {
        if (im) g.drawImage(im, x0, y0, w, h);
        const big = (txt, x, y, s, f, rot, max) => { g.save(); g.translate(x * k, y * k); g.rotate(rot || 0); g.lineJoin = 'round'; g.font = `${F.w} ${s * k}px ${F.slab}`; const m = g.measureText(txt).width; if (m > max * k) g.font = `${F.w} ${s * k * max * k / m}px ${F.slab}`; g.lineWidth = s * k * 0.2; g.strokeStyle = Q.halo; g.strokeText(txt, 0, 0); g.fillStyle = f; g.fillText(txt, 0, 0); g.restore(); };
        const sm = (txt, x, y, s, f, rot) => { g.save(); g.translate(x * k, y * k); g.rotate(rot || 0); g.fillStyle = f; g.font = `600 ${s * k}px ${F.cond}`; g.fillText(txt, 0, 0); g.restore(); };
        SC.corner(i, big, sm, fmt, g, k);
      } else {
        const prop = t.type === 'prop', bh = prop ? 0.36 : 0, iw = 0.94, ih = iw * 0.7;
        if (prop) {
          const gr = g.createLinearGradient(0, y0, 0, y0 + bh * k), cc = G[t.g].color;
          gr.addColorStop(0, '#' + col(cc).lerp(col('#fff'), 0.16).getHexString()); gr.addColorStop(1, cc);
          g.fillStyle = gr; g.fillRect(x0, y0, w, bh * k);
          g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(x0, y0 + bh * k, w, L * 1.4);
        }
        const iy = prop ? 0.66 : 0.5; // haut de l'illustration, depuis le bord intérieur
        if (im) g.drawImage(im, -iw / 2 * k, y0 + iy * k, iw * k, ih * k);
        g.strokeStyle = Q.edge; g.lineWidth = L; g.strokeRect(-iw / 2 * k, y0 + iy * k, iw * k, ih * k);
        g.fillStyle = Q.ink;
        let fs = 0.145 * k; g.font = `600 ${fs}px ${F.cond}`;
        const name = (t.b || t.name).toUpperCase(); let ls = wrap(g, name, w * 0.93);
        const wide = Math.max(...ls.map(l => g.measureText(l).width));
        if (wide > w * 0.93) fs *= w * 0.93 / wide;
        if (ls.length > 2) { fs = Math.min(fs, 0.108 * k); }
        g.font = `600 ${fs}px ${F.cond}`; if (ls.length > 2) ls = wrap(g, name, w * 0.95);
        const mid = y0 + (bh + (iy - bh) / 2) * k + L;
        ls.forEach((l, q) => g.fillText(l, 0, mid + (q - (ls.length - 1) / 2) * fs * 1.04));
        const py = y0 + (iy + ih + (1.6 - iy - ih) / 2 - (prop ? 0.03 : 0.05)) * k;
        const sub = t.type === 'tax' ? 'PAYEZ ' + fmt(t.amount) : t.price ? fmt(t.price) : 'PIOCHEZ';
        g.font = `600 ${0.15 * k}px ${F.cond}`; g.fillStyle = t.type === 'tax' ? Q.tax : Q.ink;
        const tw = g.measureText(sub).width, fw = t.price ? 0.17 * k : 0;
        g.fillText(sub, fw ? (fw + 0.05 * k) / 2 : 0, py);
        if (fw) { const ex = -tw / 2 - fw / 2 - 0.025 * k; if (SC.emblem) SC.emblem(g, ex, py - fw * 0.36, fw, t.city); else if (emb[t.city]) g.drawImage(emb[t.city], ex - fw * 0.1, py - fw * 0.62, fw * 1.2, fw * 1.2); }
      }
      if (Q.over) Q.over(g, x0, y0, w, h, i, k);
      g.restore();
    });
    paintCenter(g, u);
  }
  // Le centre : le dessin du plateau en cours, puis le nom du jeu et le filet.
  function paintCenter(g, u) {
    const a = 1.6 * u, s = 9 * u, Q = SC.paint;
    g.save(); g.beginPath(); g.rect(a, a, s, s); g.clip();
    SC.center(g, u, a, s);
    // Le nom du jeu, lisible depuis les quatre côtés de la table
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    for (let q = 0; q < 4; q++) {
      g.save(); g.translate(6.1 * u, 6.1 * u); g.rotate(q * PI / 2);
      g.font = `${F.w} ${0.52 * u}px ${F.slab}`; g.letterSpacing = 0.05 * u + 'px';
      g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowBlur = 0.12 * u; g.shadowOffsetY = 0.03 * u;
      g.lineWidth = 0.16 * u; g.strokeStyle = Q.title[0]; g.strokeText('MAGNAT', 0, 2.36 * u);
      g.shadowColor = 'transparent'; g.lineWidth = 0.05 * u; g.strokeStyle = Q.title[1]; g.strokeText('MAGNAT', 0, 2.36 * u);
      g.fillStyle = Q.title[2]; g.fillText('MAGNAT', 0, 2.36 * u);
      g.restore();
    }
    g.letterSpacing = '0px';
    const vg = g.createRadialGradient(6.1 * u, 6.1 * u, 2 * u, 6.1 * u, 6.1 * u, 6.6 * u);
    vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, Q.vignette); g.fillStyle = vg; g.fillRect(a, a, s, s);
    g.strokeStyle = Q.gap; g.lineWidth = 0.05 * u; g.strokeRect(a, a, s, s);
    g.strokeStyle = Q.line; g.lineWidth = 0.05 * u; g.strokeRect(a + 0.12 * u, a + 0.12 * u, s - 0.24 * u, s - 0.24 * u);
    g.restore();
  }
  function mul(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  /* ---------- maquettes du centre ---------- */
  function ringPath(cx, cz, rx, rz, wob) { const p = []; for (let i = 0; i < 40; i++) { const a = i / 40 * 2 * PI, k = 1 + (wob || 0) * Math.sin(a * 3 + 0.6); p.push(v3(cx + Math.cos(a) * rx * k, 0, cz + Math.sin(a) * rz * k)); } return new THREE.CatmullRomCurve3(p, true); }
  function ribbon(curve, w, y, n, from) {
    const pos = [], up = v3(0, 1, 0);
    for (let i = 0; i < n; i++) {
      const q = k => { const t = (k % n) / n, p = curve.getPointAt(t), tg = curve.getTangentAt(t), s = v3().crossVectors(up, tg).normalize(); return [p.clone().addScaledVector(s, (from || 0) + w / 2), p.clone().addScaledVector(s, (from || 0) - w / 2)]; };
      const [a, b] = q(i), [c, d] = q(i + 1);
      [a, c, b, b, c, d].forEach(p => pos.push(p.x, y, p.z));
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); return g;
  }

  /* ---------- pions : une figurine par couleur ---------- */
  V3.TOKENS = {}; let protos = {};
  const token = color => (protos[color] || (protos[color] = sculpt(color))).clone();
  function sculpt(color) {
    const g = new THREE.Group(), c = col(color), main = new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.24, metalness: 0.35, clearcoat: 0.9, clearcoatRoughness: 0.15 });
    const dark = std('#23262d', { roughness: 0.5 }), gold = std(SC.ring || '#e9b949', { metalness: 0.95, roughness: 0.22 }), light = std('#fff4d8', { roughness: 0.4 });
    const add = (geo, mat, x, y, z, rx, ry, rz) => { const m = mesh(geo, mat, x, y, z); m.rotation.set(rx || 0, ry || 0, rz || 0); g.add(m); return m; };
    const lathe = pts => new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), 36);
    add(lathe([[0, 0], [0.27, 0], [0.285, 0.02], [0.285, 0.05], [0.25, 0.075], [0, 0.075]]), main, 0, 0, 0);
    add(new THREE.TorusGeometry(0.262, 0.012, 8, 40), gold, 0, 0.066, 0, PI / 2);
    SC.token(color, { g, y: 0.075, add, lathe, main, dark, gold, light });
    return fuse(g);
  }
  function nameTag(name, color) {
    const c = canvas(320, 72), g = c.getContext('2d'), s = new THREE.Sprite(new THREE.SpriteMaterial({ map: null, depthTest: false, transparent: true }));
    g.font = '800 34px Inter,system-ui,sans-serif'; const w = Math.min(300, g.measureText(name).width + 44);
    g.fillStyle = 'rgba(18,20,28,.86)'; g.beginPath(); g.roundRect(160 - w / 2, 8, w, 54, 27); g.fill(); g.lineWidth = 5; g.strokeStyle = color; g.stroke();
    g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(name, 160, 37, 270);
    s.material.map = tex(c); s.scale.set(1.5, 0.3375, 1); s.renderOrder = 30; return s;
  }

  /* ---------- pions sur le plateau ---------- */
  const SLOT = [[[0, 0]], [[-0.24, 0], [0.24, 0]], [[-0.24, 0.2], [0.24, 0.2], [0, -0.24]], [[-0.24, -0.22], [0.24, -0.22], [-0.24, 0.24], [0.24, 0.24]], [[-0.27, -0.24], [0.27, -0.24], [0, 0], [-0.27, 0.26], [0.27, 0.26]], [[-0.25, -0.34], [0.25, -0.34], [-0.25, 0], [0.25, 0], [-0.25, 0.34], [0.25, 0.34]]];
  // Sur un grand coin, chacun a sa place : six socles côte à côte, sans se chevaucher.
  const COIN = [[[0, 0]], [[-0.36, 0], [0.36, 0]], [[-0.37, -0.3], [0.37, -0.3], [0, 0.34]], [[-0.37, -0.37], [0.37, -0.37], [-0.37, 0.37], [0.37, 0.37]], [[-0.5, -0.5], [0.5, -0.5], [0, 0], [-0.5, 0.5], [0.5, 0.5]], [[-0.52, -0.5], [0.52, -0.5], [0, -0.17], [-0.52, 0.16], [0.52, 0.16], [0, 0.48]]];
  V3.tileXY = i => world(i, 0, 0.12);
  V3.pawnXY = (i, k, n, jail) => {
    if (i === 10 && jail) { const s = SLOT[Math.min(6, n) - 1][k] || [0, 0]; return [TP[10].x + 0.24 + s[0] * 0.95, TP[10].z - 0.24 + s[1] * 0.95]; }
    if (i === 10) return [TP[10].x - 0.5 + k * 0.32, TP[10].z + 0.58];
    if (i === 20 || i === 30 || i === 0) { const c = COIN[Math.min(6, n) - 1][k] || [0, 0]; return [TP[i].x + c[0], TP[i].z + c[1]]; }
    const s = SLOT[Math.min(6, n) - 1][k] || [0, 0];
    return world(i, s[0], 0.13 + s[1]);
  };
  V3.addPawn = (pid, color, name) => {
    if (pawns[pid]) return;
    const g = new THREE.Group(), body = new THREE.Group(), tok = token(color); body.add(tok); body.rotation.order = 'YXZ'; body.scale.setScalar(1.12); g.add(body);
    const tag = nameTag(name, color); tag.position.y = 1.02; g.add(tag);
    const halo = new THREE.Mesh(new THREE.RingGeometry(0.34, 0.46, 48).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide })); halo.position.y = 0.012; g.add(halo);
    const arrow = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.2, 4).rotateX(PI), new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.75, roughness: 0.3 })); arrow.position.y = 1.4; arrow.visible = false; g.add(arrow);
    scene.add(g); pawns[pid] = { g, body, tok, tag, halo, arrow, cur: false, big: 0, head: 0, rx: 0, rz: 0, color, name };
  };
  V3.renamePawn = (pid, name) => {
    const p = pawns[pid]; if (!p || p.name === name) return;
    p.name = name; const old = p.tag, tag = nameTag(name, p.color); tag.position.copy(old.position); p.g.remove(old); old.material.map.dispose(); old.material.dispose(); p.g.add(tag); p.tag = tag;
  };
  V3.removePawn = pid => { const p = pawns[pid]; if (!p) return; scene.remove(p.g); [p.tag, p.halo, p.arrow].forEach(free); delete pawns[pid]; };
  V3.clearPawns = () => Object.keys(pawns).forEach(V3.removePawn);
  V3.putPawn = (pid, x, z, tile, crowd) => { const p = pawns[pid]; if (!p || p.stage) return; if (crowd != null) p.crowd = crowd; p.moving = false; p.g.position.set(x, 0, z); soleil(2); if (tile != null) p.head = TP[tile].corner ? p.head : TP[tile].rot - PI / 2; };
  V3.setCur = pid => Object.keys(pawns).forEach(k => { pawns[k].cur = k === pid; });
  let PAS = null;
  // Une case de plus. leg : { first, last, n } pour enchaîner sans à-coup ; un grand saut (sortie de prison…) est le même pour tous.
  V3.hop = (pid, x, z, dur, height, leg) => {
    const p = pawns[pid]; if (!p || p.stage) return Promise.resolve();
    const a = p.g.position.clone(), h = height || 0.55; p.head = Math.atan2(x - a.x, z - a.z); p.moving = true; follow.pid = pid; follow.until = performance.now() + dur + 500;
    if (h < 1 && PAS && !reduced) {
      const l = leg || { first: true, last: true, n: 0 }, kind = ((SC.gait || {})[p.color] || [])[0];
      return tween(dur, k => {
        const [u, y, rx, rz, ry, sy] = PAS.step(kind, k, l, p); p.g.position.set(a.x + (x - a.x) * u, y, a.z + (z - a.z) * u);
        p.rx = rx; p.rz = rz; p.tok.rotation.y = k === 1 ? 0 : ry; p.body.scale.y = p.body.scale.x * sy;
        if (k === 1) { p.moving = !l.last; if (l.last) dust(x, z, 3); }
      });
    }
    return tween(dur, k => { p.g.position.set(a.x + (x - a.x) * k, 4 * h * k * (1 - k), a.z + (z - a.z) * k); const sq = k > 0.86 ? 1 - Math.sin((k - 0.86) / 0.14 * PI) * 0.16 : 1; p.body.scale.y = p.body.scale.x * sq; if (k === 1) { p.moving = false; if (h < 1) dust(x, z, 3); } });
  };

  V3.stepSfx = pid => { const p = pawns[pid]; return (p && !reduced && ((SC.gait || {})[p.color] || [])[1]) || 'step'; };
  // Début de partie : les pions tombent du ciel sur la case départ, l'un après l'autre.
  V3.arrive = ids => ids.forEach((id, i) => {
    const p = pawns[id]; if (!p) return; p.moving = true; p.g.visible = false;
    setTimeout(() => {
      if (pawns[id] !== p) return; p.g.visible = true; let hit = false;
      tween(640, k => {
        const b = k < 0.56 ? 1 - Math.pow(k / 0.56, 2) : Math.abs(Math.sin((k - 0.56) / 0.44 * PI)) * 0.07 * (1 - k); p.g.position.y = b * 7;
        const s = k > 0.56 && k < 0.78 ? 1 - Math.sin((k - 0.56) / 0.22 * PI) * 0.26 : 1; p.body.scale.y = p.body.scale.x * s;
        if (k >= 0.56 && !hit) { hit = true; dust(p.g.position.x, p.g.position.z, 8); if (M.sfx) M.sfx('step'); } if (k === 1) p.moving = false;
      });
    }, 420 + i * 150);
  });

  // Ombres de contact : une tache douce sous chaque pion et chaque dé, qui rétrécit quand il s'élève. Un seul ordre de dessin.
  let taches = null;
  function poseTaches() {
    if (!taches) { taches = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ map: softTex('rgba(0,0,0,1)', 'rgba(0,0,0,.55)'), color: '#000', transparent: true, opacity: 0.55, depthWrite: false }), 10); taches.frustumCulled = false; taches.renderOrder = 1; scene.add(taches); }
    let n = 0; const put = (x, y, z, h, s) => { if (n > 9) return; DM.position.set(x, y, z); DM.rotation.set(0, 0, 0); DM.scale.setScalar(Math.max(0.001, s * (1 - 0.6 * Math.min(1, h / 1.6)))); DM.updateMatrix(); taches.setMatrixAt(n++, DM.matrix); };
    Object.values(pawns).forEach(p => { if (!p.g.visible) return; const q = p.g.position, up = p.stage && p.stage < 4 && !p.moving; put(q.x, up ? q.y + 0.012 : 0.0135, q.z, up ? 0 : q.y, 0.98 * p.body.scale.x); });
    dice.forEach(g => { if (!g.visible) return; const q = g.position, inn = Math.max(Math.abs(q.x), Math.abs(q.z)) < 1.5; put(q.x, inn ? 0.037 : 0.0135, q.z, Math.max(0, q.y - 0.34), 1.12); });
    taches.count = n; taches.visible = n > 0; taches.instanceMatrix.needsUpdate = true;
  }

  // Secouer les dés avant de les lancer : ils s'envolent au bord de la piste et s'entrechoquent.
  const sk = { on: false, k: 0, t: 0, home: null, p: v3(), q: new THREE.Quaternion(), e: new THREE.Euler() };
  V3.rattle = on => {
    if (on && (stage || !dice[0] || !dice[0].visible)) return;
    if (on && !sk.home) sk.home = dice.map(g => [g.position.clone(), g.quaternion.clone()]);
    sk.on = !!on; follow.dice = !!on;
  };
  function rattle(dt) {
    if (!sk.home) return; sk.k = damp(sk.k, sk.on ? 1 : 0, sk.on ? 9 : 11, dt); sk.t += dt * 17;
    const a = camS.az, t = sk.t;
    dice.forEach((g, n) => {
      const s = (n ? 1 : -1) * (0.4 + 0.1 * Math.sin(t * 1.1)), f = 2.35 + 0.16 * Math.sin(t * 0.9 + n * 2), [hp, hq] = sk.home[n];
      sk.p.set(Math.sin(a) * f + Math.cos(a) * s, 1.5 + 0.24 * Math.sin(t * 1.35 + n * 1.9), Math.cos(a) * f - Math.sin(a) * s); g.position.lerpVectors(hp, sk.p, sk.k);
      sk.q.setFromEuler(sk.e.set(t * 0.42 + n * 2, t * 0.55 + n, t * 0.3)); g.quaternion.slerpQuaternions(hq, sk.q, sk.k);
    });
    soleil(1); if (!sk.on && sk.k < 0.004) { dice.forEach((g, n) => { g.position.copy(sk.home[n][0]); g.quaternion.copy(sk.home[n][1]); }); sk.home = null; sk.k = 0; }
  }

  /* ---------- cases : propriétaire, maisons, hypothèque ---------- */
  let mortTex;
  function initTiles() {
    tilesG = new THREE.Group(); board.add(tilesG);
    const c = canvas(256, 410), g = c.getContext('2d'); g.fillStyle = 'rgba(60,60,66,.62)'; g.fillRect(0, 0, 256, 410); g.translate(128, 215); g.rotate(-0.95); g.strokeStyle = '#e4463a'; g.lineWidth = 7; g.fillStyle = '#fff6e6'; g.fillRect(-150, -31, 300, 62); g.strokeRect(-150, -31, 300, 62); g.fillStyle = '#c8291d'; g.font = `700 46px ${F.cond}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('HYPOTHÉQUÉ', 0, 3); mortTex = tex(c);
    T.forEach((t, i) => {
      const p = TP[i], g2 = new THREE.Group(); g2.position.set(p.x, 0, p.z); g2.rotation.y = p.rot; tilesG.add(g2);
      const o = tiles[i] = { g: g2, h: 0, owner: null, m: false, ones: [], pulse: 0, dest: 0, destOn: false };
      const w = p.corner ? 1.6 : 1, hl = new THREE.Mesh(new THREE.PlaneGeometry(w, 1.6).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ color: '#ffd640', transparent: true, opacity: 0, depthWrite: false })); hl.position.y = 0.008; hl.visible = false; g2.add(hl); o.hl = hl;
      if (t.price) {
        o.strip = { on: false, y: 0.022, sx: 1, c: col('#fff') };
        o.mort = new THREE.Mesh(new THREE.PlaneGeometry(1, 1.6).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ map: mortTex, transparent: true, depthWrite: false })); o.mort.position.y = 0.006; o.mort.visible = false; g2.add(o.mort);
      }
    });
    strips = serie(new RoundedBoxGeometry(0.93, 0.05, 0.09, 2, 0.02), new THREE.MeshPhysicalMaterial({ color: '#fff', roughness: 0.25, clearcoat: 1 }), 40);
    // l'éclat des groupes complets : une valeur par liseré, ajoutée à la lumière qu'il renvoie
    strips.geometry.setAttribute('glow', new THREE.InstancedBufferAttribute(new Float32Array(40), 1));
    strips.material.onBeforeCompile = s => { s.vertexShader = 'attribute float glow; varying float vGlow;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vGlow = glow;'); s.fragmentShader = 'varying float vGlow;\n' + s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += vColor.rgb * vGlow;'); };
  }
  // Une série : le même objet répété, dessiné en un seul ordre.
  let strips, hs = [], stripD = true, houseD = true;
  const DM = new THREE.Object3D(), WHITE = new THREE.Color('#fff');
  function serie(geo, mat, n) { const m = new THREE.InstancedMesh(geo, mat, n); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.count = 0; m.setColorAt(0, WHITE); board.add(m); return m; }
  const put1 = (m, x, y, z, ry, sx, c) => { const n = m.count++; DM.position.set(x, y, z); DM.rotation.set(0, ry, 0); DM.scale.set(sx || 1, 1, 1); DM.updateMatrix(); m.setMatrixAt(n, DM.matrix); m.setColorAt(n, c || WHITE); return n; };
  const sent = m => { m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; m.visible = m.count > 0; };
  function layStrips() {
    stripD = false; strips.count = 0; const G = strips.geometry.attributes.glow;
    tiles.forEach((t, i) => { const q = t.strip; if (!q || !q.on) { if (q) q.n = -1; return; } const [x, z] = world(i, 0, 0.748); q.n = put1(strips, x, q.y, z, TP[i].rot, q.sx, q.c); G.array[q.n] = 0; });
    G.needsUpdate = true; sent(strips); soleil(2);
  }
  function layHouses() {
    houseD = false; hs.forEach(m => { m.count = 0; });
    tiles.forEach((t, i) => t.ones.forEach(q => { const [x, z] = world(i, q.x, -0.62), r = TP[i].rot, a = q.hotel ? 2 : 0; put1(hs[a], x, q.y, z, r); put1(hs[a + 1], x, q.y + (q.hotel ? HS.hy : HS.y), z, r, 1, t.strip.c); }));
    hs.forEach(sent); soleil(2);
  }
  function newHouses() {
    hs.forEach(m => { board.remove(m); free(m); });
    const roof = () => new THREE.MeshPhysicalMaterial(Object.assign({ color: '#fff', roughness: 0.35, clearcoat: 0.6 }, HS.mat || {}));
    hs = [serie(HS.house.geometry, HS.house.material, 160), serie(HS.roof, roof(), 160), serie(HS.hotel.geometry, HS.hotel.material, 40), serie(HS.hroof, roof(), 40)]; houseD = true;
  }
  V3.tile = (i, owner, m, h, full, quiet) => {
    const o = tiles[i]; if (!o || !o.strip) return;
    if (o.owner !== owner) {
      o.owner = owner; o.strip.on = !!owner; stripD = true;
      if (owner) { o.strip.c.set(owner); if (!quiet) { const s = o.strip; tween(520, k => { s.y = 0.022 + (1 - k) * 1.4; s.sx = 0.4 + 0.6 * k; stripD = true; }, eBack); burst(...world(i, 0, 0.3), owner, 22); } }
      o.h = -1;
    }
    if (o.full !== (!!full && !!owner)) { o.full = !!full && !!owner; stripD = true; }
    o.m = !!m; o.mort.visible = !!m;
    if (o.h !== h) {
      const grew = h > o.h && o.h >= 0; o.h = h; o.ones = []; houseD = true;
      if (h === 5) { const q = { x: 0, y: 0, hotel: true }; o.ones.push(q); if (!quiet) dropIn(q, i, 0.62); }
      else for (let k = 0; k < h; k++) { const q = { x: (k - (h - 1) / 2) * HS.step, y: 0 }; o.ones.push(q); if (grew && k === h - 1 && !quiet) dropIn(q, i, 0.62, q.x); }
    }
  };
  function dropIn(q, i, d, x) { tween(620, k => { const b = k < 0.6 ? 1 - Math.pow(k / 0.6, 2) : Math.abs(Math.sin((k - 0.6) / 0.4 * PI)) * 0.1 * (1 - k); q.y = b * 2.2; houseD = true; }); setTimeout(() => dust(...world(i, x || 0, -d), 14), 360); }
  V3.pulse = i => { if (tiles[i]) tiles[i].pulse = 1; };
  V3.dest = (i, color) => { tiles.forEach((t, k) => { if (k !== i) t.destOn = false; }); if (i != null && tiles[i]) { tiles[i].destOn = true; tiles[i].hl.material.color.set(color); beam.material.color.set(color); beam.position.set(TP[i].x, 0, TP[i].z); beam.rotation.y = TP[i].rot; beam.scale.set(TP[i].corner ? 1.6 : 1, 1, 1.6); } };
  V3.hover = i => { if (hoverI === i) return; hoverI = i; if (i >= 0) { hoverM.visible = true; hoverM.position.set(TP[i].x, 0.012, TP[i].z); hoverM.rotation.y = TP[i].rot; hoverM.scale.set(TP[i].corner ? 1.6 : 1, 1, 1.6); } else hoverM.visible = false; };
  let hoverI = -1, hoverM, beam, potG, cage, radarLamp, ladder, starM, blob = null;

  /* ---------- particules ---------- */
  const PN = 900; let pts, pPos, pCol, pV = [], pi = 0;
  function initParticles() {
    const g = new THREE.BufferGeometry(); pPos = new Float32Array(PN * 3).fill(-50); pCol = new Float32Array(PN * 3);
    g.setAttribute('position', new THREE.BufferAttribute(pPos, 3)); g.setAttribute('color', new THREE.BufferAttribute(pCol, 3));
    for (let i = 0; i < PN; i++) pV.push({ life: 0 });
    pts = new THREE.Points(g, new THREE.PointsMaterial({ size: 0.16, map: softTex(), vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); pts.frustumCulled = false; scene.add(pts);
  }
  function emit(x, y, z, vx, vy, vz, c, life, gr, drag) { const i = pi = (pi + 1) % PN; pPos[i * 3] = x; pPos[i * 3 + 1] = y; pPos[i * 3 + 2] = z; pV[i] = { vx, vy, vz, r: c.r, g: c.g, b: c.b, life, max: life, gr, drag: drag || 0 }; }
  function burst(x, z, color, n, y) { const a = col(color), w = col('#fff2c0'); for (let i = 0; i < n; i++) { const t = Math.random() * 2 * PI, s = 0.6 + Math.random() * 1.6; emit(x, y || 0.15, z, Math.cos(t) * s, 1.6 + Math.random() * 2.4, Math.sin(t) * s, i % 3 ? a : w, 0.7 + Math.random() * 0.6, 5); } }
  function dust(x, z, n) { const c = col(SC.dust); for (let i = 0; i < n; i++) { const t = Math.random() * 2 * PI, s = 0.3 + Math.random() * 0.7; emit(x + Math.cos(t) * 0.15, 0.06, z + Math.sin(t) * 0.15, Math.cos(t) * s, 0.3 + Math.random() * 0.5, Math.sin(t) * s, c, 0.35 + Math.random() * 0.3, 0.3, 2); } }
  V3.burst = (i, color, n) => burst(...world(i, 0, 0), color, n || 60);
  V3.coins = pid => { const p = pawns[pid]; if (p) burst(p.g.position.x, p.g.position.z, '#ffc93a', 26, 0.7); };
  V3.fireworks = (color, times) => {
    for (let k = 0; k < times; k++) setTimeout(() => {
      if (!V3.on) return;
      const x = (Math.random() - 0.5) * 11, z = (Math.random() - 0.5) * 9, y = 3 + Math.random() * 2, c = col(k % 2 ? color : ['#ffd75e', '#ff6b5e', '#7fd4ff', '#8ef08a'][k % 4]);
      for (let i = 0; i < 70; i++) { const u = Math.random() * 2 - 1, a = Math.random() * 2 * PI, q = Math.sqrt(1 - u * u), s = 2.4 + Math.random() * 0.7; emit(x, y, z, q * Math.cos(a) * s, u * s, q * Math.sin(a) * s, c, 1 + Math.random() * 0.6, 1.6, 1.4); }
      if (M.sfx) M.sfx('firework');
    }, k * 420);
  };
  let snow, snowN = 700; const snowT = { value: 0 };
  function initSnow() {
    const p = new Float32Array(snowN * 3); for (let i = 0; i < snowN; i++) { p[i * 3] = (Math.random() - 0.5) * 34; p[i * 3 + 1] = Math.random() * 13; p[i * 3 + 2] = (Math.random() - 0.5) * 34; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(snowN * 3).fill(1), 3));
    snow = new THREE.Points(g, new THREE.PointsMaterial({ size: 0.12, map: softTex(), vertexColors: true, transparent: true, opacity: 0.75, depthWrite: false })); snow.frustumCulled = false; snow.visible = false; scene.add(snow);
    snow.material.onBeforeCompile = s => { s.uniforms.uT = snowT; s.vertexShader = 'uniform float uT;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n float fi = float(gl_VertexID); transformed.y = mod(position.y - uT * (0.55 + mod(fi, 7.0) * 0.09) + 0.4, 13.4) - 0.4; transformed.x -= cos(uT * 0.7 + fi) * 0.257;'); };
  }

  /* ---------- décor : l'échelle et le sapin, communs à tous les plateaux ---------- */
  const cupPos = v3(0, 0, 0); let steamOn = false;

  function buildLadder(decor, o) { // l'échelle de Tom Frank, appuyée contre le plateau
    o = o || {}; ladder = new THREE.Group(); const wd = std(o.wood || '#c98f52', { roughness: 0.6 }), wd2 = std(o.rung || '#a8713a', { roughness: 0.6 });
    [-0.36, 0.36].forEach(z => { const m = mesh(new RoundedBoxGeometry(0.1, 4.3, 0.12, 2, 0.03), wd, 0, 2.15, z); ladder.add(m); });
    for (let i = 0; i < 10; i++) { const m = mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.74, 10), wd2, 0, 0.25 + i * 0.42, 0); m.rotation.x = PI / 2; ladder.add(m); }
    const c = canvas(256, 384), g = c.getContext('2d'); g.translate(256, 0); g.rotate(PI / 2); g.fillStyle = '#f4e8c8'; g.fillRect(0, 0, 384, 256); g.strokeStyle = '#a8743c'; g.lineWidth = 12; g.strokeRect(6, 6, 372, 244); g.textAlign = 'center'; g.fillStyle = '#3b2a1a'; g.font = "600 46px 'Segoe Print','Bradley Hand','Marker Felt','Comic Sans MS',cursive"; g.fillText('Voici', 192, 74); g.fillText("l'échelle de", 192, 132, 340); g.fillStyle = '#b3261e'; g.font = "700 62px 'Segoe Print','Bradley Hand','Marker Felt','Comic Sans MS',cursive"; g.fillText('Tom Frank', 192, 206, 340);
    const sg = mesh(new THREE.BoxGeometry(0.04, 1.6, 1.07), [new THREE.MeshStandardMaterial({ map: tex(c), roughness: 0.8 }), ...Array(5).fill(std('#d9c79c'))], 0.12, 1.75, 0); ladder.add(sg);
    // couchée en travers de la table, le haut posé sur le bord du plateau : la pancarte reste lisible d'en haut
    ladder.position.set(10.6, -0.42, 2.6); ladder.rotation.z = 1.18; decor.add(ladder); return fuse(ladder);
  }
  function buildXTree(decor, o) {
    o = o || {}; const Y = o.y == null ? -0.42 : o.y;
    const t = new THREE.Group(), K = Kit(), rnd = mul(3), greens = o.greens || ['#1f6b3a', '#257a43', '#2c8a4c', '#339a56'];
    K.cyl(0, 0, 0, 0.2, 0.7, '#5f3c1f');
    for (let i = 0; i < 4; i++) { const r = 1.75 - i * 0.4, y = 0.55 + i * 0.85; K.geo(new THREE.ConeGeometry(r, 1.4, 14).translate(0, 0.7, 0), greens[i], new THREE.Matrix4().makeTranslation(0, y, 0)); K.geo(new THREE.ConeGeometry(r * 0.62, 0.88, 14).translate(0, 0.96, 0), '#f3f8fc', new THREE.Matrix4().makeTranslation(0, y + 0.02, 0)); }
    const cs = o.balls || ['#ff5a4a', '#ffd75e', '#6fc8ff', '#ff9f43', '#ffffff', '#d96bff'];
    for (let i = 0; i < 44; i++) { const l = i % 4, r = (1.75 - l * 0.4) * 0.93, a = i * 2.4 + rnd(); K.ball(Math.cos(a) * r, 0.62 + l * 0.85 + 0.06, Math.sin(a) * r, 0.085, cs[i % 6], 'glow'); }
    t.add(K.build());
    const st = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = PI / 2 + i * PI / 5, r = i % 2 ? 0.15 : 0.36; if (i) st.lineTo(Math.cos(a) * r, Math.sin(a) * r); else st.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
    starM = mesh(new THREE.ExtrudeGeometry(st, { depth: 0.1, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03 }).translate(0, 0, -0.05), std(o.star || '#ffd24a', { emissive: o.glow || '#ffae1a', emissiveIntensity: 0.9, metalness: 0.4, roughness: 0.3 }), 0, 4.75, 0); t.add(starM);
    const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex('rgba(255,220,120,.7)', 'rgba(255,190,80,.2)'), blending: THREE.AdditiveBlending, depthWrite: false })); gl.position.y = 4.75; gl.scale.set(3.2, 3.2, 1); t.add(gl);
    t.position.set(-9.9, Y, -8.4); decor.add(t); if (o.gifts === false) return t;
    const P = Kit(); [[-7.6, -9.2, 1.1, 0.8, '#c8372d', '#ffd75e', 0.3], [-8.3, -7, 0.8, 0.6, '#2f6db5', '#fff', -0.4], [-11.9, -6.7, 1.0, 1.0, '#2f9e55', '#ffd75e', 0.2], [9, 8.6, 0.9, 0.7, '#8e44ad', '#ffd75e', 0.5], [10.2, 8, 0.7, 0.5, '#e3b23c', '#c8372d', -0.2]].forEach(([x, z, w, h, c, r, ry]) => { P.box(x, Y, z, w, h, w, c, ry); P.box(x, Y, z, w * 1.02, h * 1.02, w * 0.18, r, ry); P.box(x, Y, z, w * 0.18, h * 1.02, w * 1.02, r, ry); P.ball(x - 0.13, Y + h + 0.08, z, 0.15, r, null, 0.1); P.ball(x + 0.13, Y + h + 0.08, z, 0.15, r, null, 0.1); });
    decor.add(P.build()); return t;
  }

  /* ---------- dés : petite simulation physique ---------- */
  const DS = 0.62, TRAY = 1.42;
  const FN = { 1: [0, 1, 0], 6: [0, -1, 0], 2: [1, 0, 0], 5: [-1, 0, 0], 3: [0, 0, 1], 4: [0, 0, -1] }; // direction de chaque face dans le repère du dé
  const PIP = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, 1], [-1, 1], [1, -1]], 5: [[-1, -1], [1, 1], [-1, 1], [1, -1], [0, 0]], 6: [[-1, -1], [1, 1], [-1, 1], [1, -1], [-1, 0], [1, 0]] };
  function dieMat() {
    const D = Object.assign({ bg: '#fffaf0', pip: ['#45454c', '#0c0c10'], one: ['#e0483c', '#9d1f17'], mat: {} }, SC.die);
    const all = canvas(768, 512), A = all.getContext('2d');
    [2, 5, 1, 6, 3, 4].forEach((n, f) => { // +x −x +y −y +z −z
      const c = canvas(256, 256), g = c.getContext('2d'); g.fillStyle = D.bg; g.fillRect(0, 0, 256, 256); if (D.under) D.under(g, n);
      PIP[n].forEach(([a, b]) => { const r = n === 1 ? 34 : 23, x = 128 + a * 60, y = 128 + b * 60, q = g.createRadialGradient(x - r * 0.3, y - r * 0.3, 2, x, y, r); q.addColorStop(0, (n === 1 ? D.one : D.pip)[0]); q.addColorStop(1, (n === 1 ? D.one : D.pip)[1]); g.fillStyle = q; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); });
      A.drawImage(c, (f % 3) * 256, f < 3 ? 0 : 256);
    });
    return new THREE.MeshPhysicalMaterial(Object.assign({ map: tex(all), roughness: 0.22, clearcoat: 0.8, clearcoatRoughness: 0.2 }, D.mat));
  }
  // Le cube : les six faces tiennent sur une seule image (3 × 2).
  function dieGeo() { const g = new RoundedBoxGeometry(DS, DS, DS, 5, 0.09), uv = g.attributes.uv; g.groups.forEach((q, f) => { for (let i = q.start; i < q.start + q.count; i++) uv.setXY(i, (uv.getX(i) + f % 3) / 3, (uv.getY(i) + (f < 3 ? 1 : 0)) / 2); }); g.clearGroups(); return g; }
  function makeDie(mats) {
    const g = new THREE.Group(), inner = mesh(dieGeo(), mats); g.add(inner); g.userData.inner = inner; scene.add(g); return g;
  }
  const FLOOR = 0.03, dq = new THREE.Quaternion(), CORN = []; [-1, 1].forEach(a => [-1, 1].forEach(b => [-1, 1].forEach(c => CORN.push(v3(a, b, c).multiplyScalar(DS / 2)))));
  function simulate(dir) {
    const inv = 6 / (DS * DS), r = v3(), vp = v3(), imp = v3(), tmp = v3(), dt = 1 / 240, rand = (a, b) => a + Math.random() * (b - a);
    const B = [0, 1].map(k => { const side = (k ? 1 : -1) * rand(0.3, 0.55), px = v3(Math.cos(dir), 0, -Math.sin(dir)), f = v3(Math.sin(dir), 0, Math.cos(dir)); return { p: f.clone().multiplyScalar(4.2 + k * 0.5).addScaledVector(px, side).setY(1.9 + rand(0, 0.5)), v: f.clone().multiplyScalar(-rand(6.8, 8)).addScaledVector(px, rand(-0.5, 0.5)).setY(rand(1, 2.2)), q: new THREE.Quaternion().setFromEuler(new THREE.Euler(rand(0, 6), rand(0, 6), rand(0, 6))), w: px.clone().multiplyScalar(-rand(9, 15)).add(v3(rand(-5, 5), rand(-6, 6), rand(-5, 5))), inn: false }; });
    const fr = [[], []], hits = []; let still = 0, n = 0, lastHit = -1;
    const contact = (b, nx, ny, nz, depth, rc, e, mu) => {
      vp.crossVectors(b.w, rc).add(b.v); const vn = vp.x * nx + vp.y * ny + vp.z * nz;
      if (vn < 0) {
        tmp.crossVectors(rc, imp.set(nx, ny, nz)); const jn = -(1 + (vn < -0.7 ? e : 0)) * vn / (1 + inv * tmp.lengthSq());
        const tx = vp.x - vn * nx, ty = vp.y - vn * ny, tz = vp.z - vn * nz, tl = Math.hypot(tx, ty, tz);
        imp.set(nx * jn, ny * jn, nz * jn); if (tl > 1e-5) { const jt = Math.min(mu * jn, tl / (1 + inv * rc.lengthSq())); imp.x -= tx / tl * jt; imp.y -= ty / tl * jt; imp.z -= tz / tl * jt; }
        b.v.add(imp); b.w.addScaledVector(tmp.crossVectors(rc, imp), inv);
        if (jn > 0.8 && n - lastHit > 14) { hits.push([n * dt, Math.min(1, jn / 4)]); lastHit = n; }
      }
      b.p.x += nx * depth * 0.4; b.p.y += ny * depth * 0.4; b.p.z += nz * depth * 0.4;
    };
    for (; n < 240 * 4; n++) {
      B.forEach(b => {
        b.v.y -= 26 * dt; b.p.addScaledVector(b.v, dt);
        dq.set(b.w.x * dt / 2, b.w.y * dt / 2, b.w.z * dt / 2, 0).multiply(b.q); b.q.x += dq.x; b.q.y += dq.y; b.q.z += dq.z; b.q.w += dq.w; b.q.normalize();
        b.w.multiplyScalar(1 - 0.55 * dt); b.v.multiplyScalar(1 - 0.12 * dt);
        const L = TRAY; if (!b.inn && Math.max(Math.abs(b.p.x), Math.abs(b.p.z)) < L - 0.42) b.inn = true;
        CORN.forEach(c => { const rc = r.copy(c).applyQuaternion(b.q).clone(); const y = b.p.y + rc.y - FLOOR; if (y < 0) contact(b, 0, 1, 0, -y, rc, 0.36, 0.42); if (b.inn) { const x = b.p.x + rc.x, z = b.p.z + rc.z; if (x > L) contact(b, -1, 0, 0, x - L, rc, 0.45, 0.2); if (x < -L) contact(b, 1, 0, 0, -L - x, rc, 0.45, 0.2); if (z > L) contact(b, 0, 0, -1, z - L, rc, 0.45, 0.2); if (z < -L) contact(b, 0, 0, 1, -L - z, rc, 0.45, 0.2); } });
      });
      const d = tmp.subVectors(B[1].p, B[0].p).clone(), l = d.length(), m = DS * 1.28; if (l < m && l > 0) { d.divideScalar(l); const vn = v3().subVectors(B[1].v, B[0].v).dot(d); if (vn < 0) { B[1].v.addScaledVector(d, -vn * 0.7); B[0].v.addScaledVector(d, vn * 0.7); } const s = (m - l) * 0.08; B[1].p.addScaledVector(d, s); B[0].p.addScaledVector(d, -s); }
      if (n % 4 === 0) B.forEach((b, k) => fr[k].push([b.p.clone(), b.q.clone()]));
      const calm = B.every(b => b.v.length() < 0.14 && b.w.length() < 0.35); still = calm ? still + 1 : 0; if (still > 24) break;
    }
    const ok = B.every(b => { const u = v3(0, 1, 0).applyQuaternion(b.q.clone().invert()); return b.inn && Math.max(Math.abs(u.x), Math.abs(u.y), Math.abs(u.z)) > 0.992 && Math.abs(b.p.y - FLOOR - DS / 2) < 0.05 && Math.max(Math.abs(b.p.x), Math.abs(b.p.z)) < TRAY; });
    return ok && still > 24 ? { fr, hits, dur: n * dt } : null;
  }
  const upAxis = q => { const u = v3(0, 1, 0).applyQuaternion(q.clone().invert()), a = [Math.abs(u.x), Math.abs(u.y), Math.abs(u.z)], m = a.indexOf(Math.max(...a)); return v3(m === 0 ? Math.sign(u.x) : 0, m === 1 ? Math.sign(u.y) : 0, m === 2 ? Math.sign(u.z) : 0); };
  V3.setDice = d => dice.forEach((g, k) => { if (g.userData.v === d[k]) return; g.userData.v = d[k]; g.userData.inner.quaternion.setFromUnitVectors(v3(...FN[d[k]]), v3(0, 1, 0)); g.quaternion.setFromEuler(new THREE.Euler(0, k ? 0.4 : -0.3, 0)); g.position.set(k ? 0.5 : -0.5, FLOOR + DS / 2, k ? 0.12 : -0.1); });
  V3.roll = async (d, speed) => {
    const from = sk.home && sk.k > 0.3 ? dice.map(g => [g.position.clone(), g.quaternion.clone()]) : null; sk.home = null; sk.on = false; sk.k = 0; // secoués juste avant : ils partent de la main
    let s = null; for (let i = 0; i < 30 && !s; i++) s = simulate(camS.az);
    if (!s) { dice.forEach(g => { g.userData.v = 0; }); V3.setDice(d); return; }
    dice.forEach((g, k) => { const f = s.fr[k], up = upAxis(f[f.length - 1][1]); g.userData.inner.quaternion.setFromUnitVectors(v3(...FN[d[k]]), up); g.userData.v = d[k]; });
    follow.dice = true;
    const sp = 1.12 * (speed || 1), hits = s.hits.slice(), N = s.fr[0].length;
    await tween(s.dur / sp * 1000, k => {
      const t = k * s.dur; while (hits.length && hits[0][0] <= t) { const h = hits.shift(); if (M.sfx && k < 1) M.sfx('dicehit', h[1]); }
      const x = Math.min(N - 1, k * (N - 1)), i = Math.floor(x), q = x - i;
      dice.forEach((g, n) => { const a = s.fr[n][i], b = s.fr[n][Math.min(N - 1, i + 1)]; g.position.lerpVectors(a[0], b[0], q); g.quaternion.slerpQuaternions(a[1], b[1], q); if (from && t < 0.24) g.position.lerp(from[n][0], 1 - t / 0.24); });
    });
    dice.forEach(g => { const u = v3(...upAxis(g.quaternion).toArray()).applyQuaternion(g.quaternion); g.quaternion.premultiply(new THREE.Quaternion().setFromUnitVectors(u, v3(0, 1, 0))); g.position.y = FLOOR + DS / 2; burst(g.position.x, g.position.z, '#ffe9a8', 7, 0.7); });
    setTimeout(() => { follow.dice = false; }, 450);
  };

  /* ---------- cagnotte, flash, secousse ---------- */
  let potN = 0, potM = null;
  V3.pot = (amt, on) => { potN = on ? Math.min(60, Math.ceil(amt / 25)) : 0; if (potM && potM.count !== potN) { potM.count = potN; potM.visible = potN > 0; soleil(2); } };
  function newPot() {
    if (potM) { potG.remove(potM); free(potM); }
    const rnd = mul(4), P = SC.pot(rnd), piles = [[0, 0], [0.22, 0.03], [0.04, 0.22], [0.24, 0.24], [-0.02, 0.44], [0.44, 0.02]];
    potM = new THREE.InstancedMesh(P.geo, P.mat, 60); potM.castShadow = potM.receiveShadow = true; potM.frustumCulled = false; potG.add(potM); DM.scale.set(1, 1, 1);
    for (let i = 0; i < 60; i++) { const p = piles[i % 6]; DM.position.set(p[0] + (rnd() - 0.5) * 0.03, 0.02 + Math.floor(i / 6) * P.h, p[1] + (rnd() - 0.5) * 0.03); if (P.flat) DM.rotation.set(0, 0, 0); else DM.rotation.set(rnd() * 3, rnd() * 6, rnd() * 3); DM.updateMatrix(); potM.setMatrixAt(i, DM.matrix); }
    potM.count = potN; potM.visible = potN > 0;
  }
  // Fin de partie : list = joueurs du premier au dernier ; sans liste, on range tout.
  V3.podium = (list, o) => { if (!PD) return Promise.resolve(false); if (list) return PD.show(list, Object.assign({ quick: reduced }, o)); PD.clear(); return Promise.resolve(true); };
  // Une photo du podium, prise de face, à la taille demandée.
  V3.snap = (w, h) => {
    const c = new THREE.PerspectiveCamera(33, w / h, 0.5, 260), pr = R.getPixelRatio(), o = canvas(w, h), az = stage ? stage.az : camS.az, n = scene.fog.near, f = scene.fog.far, d = Math.max(8.2, 5.6 / (0.592 * w / h));
    setCam(c, 0, 1.32, 0, d, az + 0.16, 1.24); scene.fog.near = d + (SC.fogD || [7, 42])[0]; scene.fog.far = d + (SC.fogD || [7, 42])[1];
    const tg = Object.values(pawns).map(p => p.tag.scale.clone()); Object.values(pawns).forEach(p => p.tag.scale.multiplyScalar(0.86));
    R.setPixelRatio(1); R.setSize(w, h, false); sun.shadow.needsUpdate = true; R.render(scene, c); o.getContext('2d').drawImage(R.domElement, 0, 0, w, h);
    Object.values(pawns).forEach((p, i) => p.tag.scale.copy(tg[i])); scene.fog.near = n; scene.fog.far = f; R.setPixelRatio(pr); V3.resize(); return o;
  };
  V3.podiumOn = () => !!(PD && PD.on);
  V3.flash = () => { radarLamp.userData.f = 1; shake = 0.12; };
  V3.slam = () => { shake = 0.16; tween(420, k => { cage.position.y = Math.pow(1 - k, 2) * 1.2; }); setTimeout(() => dust(TP[10].x + 0.24, TP[10].z - 0.24, 18), 330); };
  let shake = 0;

  /* ---------- caméra ---------- */
  const camS = { x: 0, z: 0, d: 40, az: 0, pol: 0.8 }, user = { az: 0, pol: 0, zoom: 1, px: 0, pz: 0, t: -1e9 }, follow = { pid: null, until: 0, dice: false, mine: false }, safe = { top: 0, bottom: 0, left: 0, right: 0, panel: 0, wx: 0, wy: 0 }, base = { x: 0, z: 0, d: 20 };
  let mode = 'home', sideGoal = 0, autoCam = true, topView = false, ox = 0, oy = 0;
  const probe = new THREE.PerspectiveCamera(33, 1, 0.1, 200), PV = v3();
  function setCam(c, x, y, z, d, az, pol) { c.position.set(x + Math.sin(az) * Math.sin(pol) * d, y + Math.cos(pol) * d, z + Math.cos(az) * Math.sin(pol) * d); c.lookAt(x, y, z); }
  let fitKey = '', fitVal = [20, 0, 0], stage = null, PD = null;
  // Le podium : on s'en approche, bas, en tournant doucement autour ; il doit tenir dans la partie libre de l'écran.
  function stageFit() { const aw = Math.max(120, W - safe.left - safe.right), ah = Math.max(110, H - safe.top - safe.bottom), t = 2 * Math.tan(cam.fov * PI / 360); return Math.min(26, Math.max(6.8, (stage.list > 3 ? 5.9 : 4.4) * H / (aw * t), 4.3 * H / (ah * t))); }
  // Distance à laquelle tout le plateau tient entre la barre du haut et le panneau d'actions.
  function fit(pol) {
    const aw = Math.max(120, W - safe.left - safe.right), ah = Math.max(120, H - safe.top - safe.bottom), key = [W, H, aw, ah, pol.toFixed(2)].join();
    if (key === fitKey) return fitVal; fitKey = key;
    probe.aspect = W / H; probe.updateProjectionMatrix(); let lo = 8, hi = 90, off = 0;
    const box = d => { setCam(probe, 0, 0, 0, d, 0, pol); probe.updateMatrixWorld(); let x = 0, y0 = 9, y1 = -9; [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => { PV.set(a * 6.45, 0, b * 6.45).project(probe); x = Math.max(x, Math.abs(PV.x)); y0 = Math.min(y0, PV.y); y1 = Math.max(y1, PV.y); }); off = (y0 + y1) / 2; return x * W <= aw && (y1 - y0) / 2 * H <= ah; };
    for (let i = 0; i < 22; i++) { const m = (lo + hi) / 2; if (box(m)) hi = m; else lo = m; }
    box(hi); fitVal = [hi, off * H / 2, 0]; return fitVal;
  }
  // Le pion du joueur en cours reste toujours visible, étiquette comprise : ni sous le panneau, ni sous la barre, ni sous le portefeuille.
  // On décale la visée au sol juste ce qu'il faut (g : visée, q : pion, d : distance, tx et ty : où tombe la visée à l'écran, tag : place pour l'étiquette).
  function keepIn(g, q, d, az, pol, tx, ty, tag) {
    const s = H / (2 * Math.tan(cam.fov * PI / 360) * d), S = Math.sin(az), C = Math.cos(az), sp = Math.sin(pol), cp = Math.cos(pol), dx = q.x - g.x, dz = q.z - g.z;
    const at = y => (s * cp + y * sp / d > 0.01 ? y / (s * cp + y * sp / d) : y < 0 ? -99 : 99); // hauteur à l'écran sous la visée → recul au sol
    const lo = at(H - Math.max(safe.bottom, safe.panel) - 8 - s * 0.5 * cp - ty), hi = at(safe.top + tag + s * 1.05 * sp - ty);
    const a = Math.min(lo, Math.max(hi, dx * S + dz * C)), r = s / Math.max(0.2, 1 - a * sp / d), mg = Math.max(36, r * 0.5) + 6;
    let xr = (W - safe.right - tx - mg) / r; if (safe.wy && ty + a * r * cp - r * 1.05 * sp - 24 < safe.wy) xr = Math.min(xr, (safe.wx - tx - mg) / r);
    const b = Math.max((safe.left + mg - tx) / r, Math.min(xr, dx * C - dz * S));
    g.x = q.x - a * S - b * C; g.z = q.z - a * C + b * S;
  }
  function camera(dt, now) {
    const home = mode === 'home', pol = home ? 1.08 : topView ? 0.06 : (W < H ? 0.4 : 0.72);
    const f = fit(home ? 0.8 : pol); let gx = 0, gy = 0, sway = 0, gz = 0, gd = home ? f[0] * (W < H ? 1.05 : 0.86) : f[0], gp = pol, off = home ? 0 : f[1], k = 2.6, q = null, tag = 0;
    if (home) { sideGoal += dt * 0.045; }
    else if (stage) { gy = 1.12; gd = stageFit(); gp = 1.2; off = 0; k = 1.7; sway = reduced ? 0 : 0.4 * Math.sin((now - stage.t0) / 1000 * 0.27); }
    else {
      const p = follow.pid && pawns[follow.pid], walk = !!p && now < follow.until, auto = autoCam && !topView && !reduced;
      let near = user.zoom < 0.72 || Math.hypot(user.px, user.pz) > 0.6; // on regarde un coin du plateau de près : la caméra n'en bouge pas…
      if (near && auto && (follow.dice || walk) && now - user.t > 7000) { user.px = user.pz = 0; user.zoom = 1; near = false; } // … et reprend le jeu si on n'y touche plus
      if (!near) {
        if (auto && follow.dice) { gd = f[0] * 0.62; gp = 0.6; off = 0; k = 3.4; tag = 26; }
        else if (auto && walk) { const m = follow.mine ? 0.72 : 0.5; gx = p.g.position.x * m; gz = p.g.position.z * m; gd = f[0] * (follow.mine ? 0.6 : 0.74); gp = 0.78; off = 0; k = 3; tag = 26; }
        if (tag || (user.zoom > 0.98 && !user.px && !user.pz)) q = walk && !follow.dice ? p : Object.values(pawns).find(x => x.cur && x.g.visible);
      }
    }
    const az = (stage && !home ? stage.az + sway : sideGoal) + (home ? 0 : user.az), OX = home && W > 900 ? 0 : (safe.right - safe.left) / 2, OY = home ? 0 : (safe.bottom - safe.top) / 2 - off;
    if (!home) { base.d = gd; gd *= user.zoom; gp = Math.min(1.35, Math.max(0.03, gp + user.pol)); base.x = gx; base.z = gz; if (q) { const g = { x: gx, z: gz }; keepIn(g, q.g.position, gd, az, gp, W / 2 - OX, H / 2 - OY, tag); gx = g.x; gz = g.z; } gx += user.px; gz += user.pz; if (now - user.t < 260) k = 11; }
    camS.y = damp(camS.y || 0, gy, k, dt); camS.x = damp(camS.x, gx, k, dt); camS.z = damp(camS.z, gz, k, dt); camS.d = damp(camS.d, gd, k, dt); camS.pol = damp(camS.pol, gp, k, dt); camS.az += angDiff(camS.az, az) * (1 - Math.exp(-(drag ? 14 : 3.4) * dt));
    oy = damp(oy, OY, k, dt); ox = damp(ox, OX, k, dt);
    setCam(cam, camS.x, camS.y, camS.z, camS.d, camS.az, camS.pol);
    if (shake > 0.001) { shake *= Math.exp(-6 * dt); cam.position.x += (Math.random() - 0.5) * shake; cam.position.y += (Math.random() - 0.5) * shake; }
    cam.setViewOffset(W, H, ox, oy, W, H);
    { const q = SC.fogD || [7, 42]; scene.fog.near = camS.d + q[0]; scene.fog.far = camS.d + q[1]; } // la brume commence toujours derrière le plateau
  }
  V3.setSide = (s, instant) => { const a = SIDE_ROT[((s % 4) + 4) % 4]; if (sideGoal !== a) { sideGoal = a; user.az = 0; } if (instant) camS.az = a; };
  V3.setMode = m => { if (m === mode) return; mode = m; if (PD && PD.on) PD.clear(); if (m === 'game') { sideGoal = 0; user.az = user.pol = user.px = user.pz = 0; user.zoom = 1; } };
  V3.setAuto = v => { autoCam = v; }; V3.followMine = v => { follow.mine = v; };
  V3.toggleTop = v => { topView = v == null ? !topView : v; user.pol = 0; user.zoom = 1; user.px = user.pz = 0; return topView; };
  V3.reset = () => { user.az = user.pol = user.px = user.pz = 0; user.zoom = 1; };
  V3.safe = o => Object.assign(safe, o);
  V3.look = pid => { follow.pid = pid; follow.until = performance.now() + 1500; };

  // Souris et doigts : glisser pour tourner, molette ou pincer pour zoomer là où on pointe, clic droit ou deux doigts pour déplacer la vue, cliquer une case pour l'ouvrir.
  let drag = null; const ptr = new Map(), ray = new THREE.Raycaster(), ground = new THREE.Plane(v3(0, 1, 0), 0), nd = new THREE.Vector2();
  function pick(e) {
    nd.set(e.clientX / W * 2 - 1, 1 - e.clientY / H * 2); ray.setFromCamera(nd, cam);
    if (ladder && ray.intersectObject(ladder, true).length) return 'ladder';
    let near = null, best = 1e9; if (mode === 'game') Object.keys(pawns).forEach(id => { const q = pawns[id], y = q.g.position.y; if (!q.g.visible) return; PV.set(q.g.position.x, y + 0.45, q.g.position.z); if (ray.ray.distanceToPoint(PV) < 0.36) { const d = PV.distanceTo(cam.position); if (d < best) { best = d; near = id; } } });
    if (near) return { pawn: near };
    const p = ray.ray.intersectPlane(ground, PV); return p ? tileAt(p.x, p.z) : -1;
  }
  function bindInput(el) {
    el.addEventListener('pointerdown', e => { if (mode === 'home') return; ptr.set(e.pointerId, [e.clientX, e.clientY]); drag = { x: e.clientX, y: e.clientY, moved: ptr.size > 1, dist: 0, pan: e.button === 2 || e.shiftKey }; try { el.setPointerCapture(e.pointerId); } catch (x) { /* rien */ } });
    el.addEventListener('pointermove', e => {
      if (mode === 'home') return;
      if (!ptr.has(e.pointerId)) { if (e.pointerType === 'mouse') { const i = pick(e); V3.hover(typeof i === 'number' ? i : -1); el.style.cursor = i === 'ladder' || (i && i.pawn) || (i >= 0 && T[i].price) ? 'pointer' : 'grab'; if (V3.onHover) V3.onHover(typeof i === 'number' ? i : -1, e.clientX, e.clientY); } return; }
      ptr.set(e.pointerId, [e.clientX, e.clientY]);
      if (ptr.size === 2) { const [a, b] = [...ptr.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]), x = (a[0] + b[0]) / 2, y = (a[1] + b[1]) / 2; if (drag.dist) { pan(drag.mx, drag.my, x, y); zoom(drag.dist / d, x, y); } drag.dist = d; drag.mx = x; drag.my = y; drag.moved = true; return; }
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (!drag.moved && Math.hypot(dx, dy) < 7) return;
      if (drag.pan) { pan(drag.x, drag.y, e.clientX, e.clientY); drag.moved = true; drag.x = e.clientX; drag.y = e.clientY; if (V3.onHover) V3.onHover(-1); return; }
      drag.moved = true; drag.x = e.clientX; drag.y = e.clientY; user.az -= dx * 0.0055; user.pol = Math.max(-0.75, Math.min(0.62, user.pol - dy * 0.004)); if (V3.onHover) V3.onHover(-1);
    });
    const up = e => { const d = drag; ptr.delete(e.pointerId); if (!ptr.size) drag = null; else if (d) { const p = [...ptr.values()][0]; drag = { x: p[0], y: p[1], moved: true, dist: 0 }; } if (e.type === 'pointerup' && d && !d.moved && V3.onPick) V3.onPick(pick(e)); };
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    el.addEventListener('pointerleave', () => { V3.hover(-1); if (V3.onHover) V3.onHover(-1); });
    el.addEventListener('wheel', e => { if (mode === 'home') return; e.preventDefault(); zoom(Math.exp(Math.max(-60, Math.min(60, e.deltaY)) * 0.0022), e.clientX, e.clientY); }, { passive: false });
    el.addEventListener('contextmenu', e => { if (mode !== 'home') e.preventDefault(); });
    el.addEventListener('dblclick', () => V3.reset());
  }
  const groundAt = (x, y) => { nd.set(x / W * 2 - 1, 1 - y / H * 2); ray.setFromCamera(nd, cam); return ray.ray.intersectPlane(ground, v3()); };
  // Plus on est près, plus on peut s'écarter du centre ; de loin, la vue est toujours centrée.
  function view(x, z) { const m = Math.min(6.2, Math.max(0, 1 - user.zoom) * 14), c = n => Math.max(-m, Math.min(m, n)); user.px = c(x - base.x); user.pz = c(z - base.z); user.t = performance.now(); }
  // Le point du plateau visé par la souris (ou entre les deux doigts) ne bouge pas pendant le zoom.
  function zoom(f, x, y) { user.zoom = Math.max(0.3, Math.min(1.35, user.zoom * f)); const p = groundAt(x, y), r = base.d * user.zoom / camS.d; if (p) view(p.x + (camS.x - p.x) * r, p.z + (camS.z - p.z) * r); }
  function pan(x0, y0, x1, y1) { const a = groundAt(x0, y0), b = groundAt(x1, y1); if (a && b) view(base.x + user.px + a.x - b.x, base.z + user.pz + a.z - b.z); }

  /* ---------- points d'accroche pour les effets en HTML (billets, montants…) ---------- */
  const ANCH = { pot: [-4.1, 0.4, -4.1], bank: [0, 0.4, -8.3], 'deck-lm': [2.95, 0.3, -2.95], 'deck-ar': [-2.95, 0.3, 2.95], radar: [5.3, 0.7, -5.3], ladder: [8, 1.6, 2.6], dice: [0, 0.4, 0] };
  function rectOf(x, y, z, r) {
    cam.updateMatrixWorld(); PV.set(x, y, z).project(cam); const sx = (PV.x + 1) / 2 * W, sy = (1 - PV.y) / 2 * H, s = r * H / (2 * Math.tan(cam.fov * PI / 360) * Math.max(2, cam.position.distanceTo(v3(x, y, z))));
    return { left: sx - s, right: sx + s, top: sy - s, bottom: sy + s, width: 2 * s, height: 2 * s };
  }
  V3.anchor = k => ({ getBoundingClientRect: () => rectOf(...ANCH[k], 0.7) });
  V3.pawnAnchor = pid => ({ v3: true, remove: () => V3.removePawn(pid), getBoundingClientRect: () => { const p = pawns[pid]; return p ? rectOf(p.g.position.x, p.g.position.y + 0.75, p.g.position.z, 0.45) : rectOf(0, 0, 0, 0.5); } });

  /* ---------- boucle ---------- */
  let skipN = 0, slow = 0, frames = 0, tSum = 0, lastCb = 0, seen = 0, trial = 0, adapt = true, moved = 0, shT = 0, shD = 3; const gaps = new Uint16Array(64);
  // Les ombres du soleil sont redessinées tout de suite quand quelque chose bouge vraiment (n images), sinon de temps en temps pour le décor.
  function soleil(n) { shD = Math.max(shD, n); }
  function setQuality(q) {
    quality = q; R.setPixelRatio(Math.max(0.6, dprMax * q)); const z = q < 0.7 ? 1024 : small ? 1536 : 2048;
    if (sun.shadow.mapSize.x !== z) { sun.shadow.mapSize.set(z, z); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; } } soleil(2);
  }
  // Qualité adaptative : si l'appareil peine, la résolution baisse par paliers. Le repère est la cadence de l'écran lui-même
  // (un téléphone en économie d'énergie plafonne à 30 images par seconde : ce n'est pas une raison pour rendre l'image floue).
  function rate(now) {
    const d = now - lastCb; lastCb = now; if (!(d > 0) || d > 500 || document.hidden) return;
    gaps[Math.min(63, Math.round(d))]++; seen++; tSum += d; if (++frames < 90) return;
    const fps = 1000 * frames / tSum; frames = 0; tSum = 0; if (seen > 900) { seen = 0; for (let i = 0; i < 64; i++) seen += gaps[i] >>= 1; } if (!adapt) return;
    let k = 0, c = 0; while (k < 62 && (c += gaps[k]) < seen * 0.04 + 4) k++;
    if (fps >= Math.min(60, 1000 / Math.max(1, k)) * 0.64) { slow = 0; return; }
    if (++slow < 2) return; slow = 0; if (!trial) trial = fps;
    if (quality > 0.5) setQuality(quality - 0.17); else { adapt = false; if (fps < trial * 1.15) setQuality(1); } // trois paliers sans effet : ce n'était pas l'image, on lui rend sa netteté
  }
  function frame(now) {
    raf = 0; if (!V3.on) return; raf = requestAnimationFrame(frame); rate(now);
    // Au repos, 30 images par seconde suffisent à un téléphone : il chauffe deux fois moins. Dès que ça bouge, il en a 60.
    const calm = !tweens.length && !(stage && now - stage.t0 < 30000) && !drag && !follow.dice && shake < 0.002 && now >= follow.until && moved < 0.012;
    if (last && now - last < (calm ? (small ? 30 : 10.5) : small ? 10.5 : 0)) return;
    const real = last ? (now - last) / 1000 : 0.016, dt = Math.min(0.05, real); last = now; clock += dt; if (tweens.length) soleil(2);
    for (let i = tweens.length - 1; i >= 0; i--) { const t = tweens[i]; if (t.done) { tweens.splice(i, 1); continue; } const k = Math.min(1, Math.max(0, (now - t.t0) / t.ms)); t.fn(k === 1 ? 1 : t.ease(k)); if (k >= 1) { t.done = true; tweens.splice(i, 1); t.res(); } }
    movers.forEach((m, n) => { if (!reduced) m.t = (m.t + dt * m.sp) % 1; const p = m.curve.getPointAt(m.t), g = m.curve.getTangentAt(m.t); m.m.position.set(p.x + g.z * m.off, m.y, p.z - g.x * m.off); m.m.rotation.y = Math.atan2(g.x, g.z); if (blob) { DM.position.set(m.m.position.x, m.y + 0.004, m.m.position.z); DM.rotation.set(0, m.m.rotation.y, 0); DM.scale.set(m.bw, 1, m.bd); DM.updateMatrix(); blob.setMatrixAt(n, DM.matrix); } if (m.smoke && Math.random() < dt * 7) emit(p.x + g.x * 0.08, 0.26, p.z + g.z * 0.08, 0, 0.35, 0, smokeC, 1, -0.1, 0.4); });
    if (blob) blob.instanceMatrix.needsUpdate = true;
    if (!reduced) ticks.forEach(f => f(dt, clock));
    if (steamOn && Math.random() < dt * 4) emit(cupPos.x + (Math.random() - 0.5) * 0.5, cupPos.y, cupPos.z + (Math.random() - 0.5) * 0.5, 0, 0.4, 0, smokeC, 1.8, -0.05, 0.2);
    Object.values(pawns).forEach(p => {
      if (p.stage) { p.body.rotation.y += angDiff(p.body.rotation.y, p.head) * (1 - Math.exp(-9 * dt)); p.halo.visible = p.arrow.visible = false; p.tag.visible = true; p.tag.position.y = p.stage < 4 ? 1.36 : 1.14; const q = Math.min(1.3, Math.max(0.72, camS.d / 17)); p.tag.scale.set(1.5 * q, 0.3375 * q, 1); return; }
      p.big = damp(p.big, p.cur ? 1 : 0, 6, dt); const s = 1.12 * (1 + p.big * 0.3); p.body.scale.x = p.body.scale.z = s; if (!p.moving) { p.body.scale.y = s; p.body.position.y = p.big * (0.05 + Math.sin(clock * 2.6) * 0.035); } else p.body.position.y = 0;
      p.body.rotation.y += angDiff(p.body.rotation.y, p.head) * (1 - Math.exp(-14 * dt)); if (!p.moving) { p.rx = damp(p.rx, 0, 13, dt); p.rz = damp(p.rz, 0, 13, dt); } p.body.rotation.x = p.rx; p.body.rotation.z = p.rz; p.halo.material.opacity = p.big * (0.55 + 0.25 * Math.sin(clock * 3)); const h = 1 + p.big * 0.25 + 0.08 * Math.sin(clock * 3); p.halo.scale.set(h, 1, h); p.halo.visible = p.big > 0.02;
      p.arrow.visible = p.big > 0.3; p.arrow.position.y = 1.62 + Math.sin(clock * 3.4) * 0.07; p.arrow.rotation.y = clock * 1.8; p.tag.position.y = 1.02 + p.big * 0.24; p.tag.visible = p.cur || p.moving || !p.crowd; const q = Math.min(1.5, Math.max(0.75, camS.d / 19)); p.tag.scale.set(1.5 * q, 0.3375 * q, 1);
    });
    if (PD) PD.tick(dt, clock); rattle(dt); poseTaches();
    if (stripD) layStrips(); if (houseD) layHouses();
    let bm = 0, glowing = false;
    tiles.forEach(t => { t.pulse = Math.max(0, t.pulse - dt * 0.9); t.dest = damp(t.dest, t.destOn ? 1 : 0, 7, dt); if (t.destOn || t.dest > 0.02) bm = Math.max(bm, t.dest); const o = t.dest * (0.34 + 0.16 * Math.sin(clock * 5)) + Math.sin(Math.min(1, t.pulse) * PI) * 0.55; t.hl.visible = o > 0.01; if (t.hl.visible) { t.hl.material.opacity = o; if (t.pulse > 0 && t.dest < 0.02) t.hl.material.color.set('#ffd640'); } if (t.full && t.strip && t.strip.n >= 0) { strips.geometry.attributes.glow.array[t.strip.n] = 0.45 + 0.35 * Math.sin(clock * 2.4); glowing = true; } });
    if (glowing) strips.geometry.attributes.glow.needsUpdate = true;
    beam.visible = bm > 0.02; beam.material.opacity = bm * (0.42 + 0.1 * Math.sin(clock * 5));
    let n = 0; for (let i = 0; i < PN; i++) { const p = pV[i]; if (p.life <= 0) continue; n++; p.life -= dt; const d = Math.exp(-p.drag * dt); p.vx *= d; p.vz *= d; p.vy = p.vy * d - p.gr * dt; pPos[i * 3] += p.vx * dt; pPos[i * 3 + 1] += p.vy * dt; pPos[i * 3 + 2] += p.vz * dt; const a = Math.max(0, p.life / p.max); pCol[i * 3] = p.r * a; pCol[i * 3 + 1] = p.g * a; pCol[i * 3 + 2] = p.b * a; if (p.life <= 0) pPos[i * 3 + 1] = -50; }
    pts.visible = n > 0; if (n) { pts.geometry.attributes.position.needsUpdate = true; pts.geometry.attributes.color.needsUpdate = true; }
    if (!reduced) snowT.value = clock;
    flick.forEach(f => { const k = 0.9 + Math.sin(clock * 9 + f.ph) * 0.06 + Math.sin(clock * 23 + f.ph * 2) * 0.05; f.fl.scale.set(0.5 * k, 0.85 * k, 1); f.gl.material.opacity = (0.26 + 0.74 * night) * k; });
    const rf = radarLamp.userData; rf.f = Math.max(0, (rf.f || 0) - dt * 1.6); radarLamp.material.opacity = Math.max(rf.f, 0.12 + 0.1 * Math.sin(clock * 2)); radarLamp.scale.setScalar(0.7 + rf.f * 5);
    if (starM) starM.rotation.y = clock * 0.6;
    if (tod !== todGoal) { tod = Math.abs(todGoal - tod) < 3e-4 ? todGoal : damp(tod, todGoal, 0.8, dt); light(mod1(tod)); }
    { const { x, z, d, pol, az } = camS; camera(dt, now); moved = Math.abs(camS.x - x) + Math.abs(camS.z - z) + Math.abs(camS.d - d) * 0.3 + (Math.abs(camS.pol - pol) + Math.abs(camS.az - az)) * 4; }
    if (hold || (V3.skip && ++skipN % V3.skip)) return;
    if (shD > 0 || now - shT > (reduced ? 200 : quality < 0.7 ? 130 : small ? 60 : 30)) { sun.shadow.needsUpdate = true; shT = now; if (shD > 0) shD--; }
    R.render(scene, cam);
  }
  const smokeC = new THREE.Color(0.16, 0.16, 0.17);

  /* ---------- montage d'un décor ---------- */
  // Tout ce qu'un fichier th-*.js peut utiliser.
  const X = {
    THREE, RoundedBoxGeometry, PI, M, T, G, TP, world, HALF, F, v3, col, canvas, tex, std, mesh, softTex, halo, starPts, Kit, mul, ringPath, ribbon, wrap, tween, eOut, eBack, emit, onTick, onTime, follow: follow1, merge: mergeGeometries,
    ladder: buildLadder, xtree: buildXTree, steam: (x, y, z) => { cupPos.set(x, y, z); steamOn = true; }, shake: k => { shake = Math.max(shake, k); },
    get xmas() { return xmas; }, get home() { return mode !== 'game'; }, get small() { return small; }, get flash() { return radarLamp ? radarLamp.userData.f || 0 : 0; }
  };
  function deck(kind, x, z, ry) {
    const c = canvas(512, 352), g = c.getContext('2d'); SC.deckFace(g, kind);
    const d = new THREE.Group(), K = Kit(), at = i => new THREE.Matrix4().makeRotationY(Math.sin(i * 9) * 0.03).setPosition(Math.sin(i * 5) * 0.02, 0.015 + i * 0.032, Math.cos(i * 3) * 0.02);
    for (let i = 0; i < 7; i++) K.geo(new THREE.BoxGeometry(1.75, 0.028, 1.2), SC.deckSide || '#f3ecd9', at(i));
    const top = new THREE.Mesh(new THREE.PlaneGeometry(1.75, 1.2).rotateX(-PI / 2).translate(0, 0.0145, 0).applyMatrix4(at(6)), new THREE.MeshPhysicalMaterial({ map: tex(c), roughness: 0.4, clearcoat: 0.5 })); top.receiveShadow = true; d.add(K.build(), top);
    d.position.set(x, 0, z); d.rotation.y = ry; boardG.add(d);
  }
  // Tout ce qui dépend du plateau choisi et du décor de Noël : sol, cadre, piste de dés, coins, maquettes, objets autour.
  function buildScene() {
    [envG, propG, boardG].forEach(wipe); movers.length = flick.length = ticks.length = times.length = 0; starM = null; ladder = null; steamOn = false;
    scene.background = col(SC.bg); R.toneMappingExposure = SC.exposure || 1.02;
    SC.ground(envG);
    const fix = new THREE.Group(); boardG.add(fix);
    fix.add(mesh(new RoundedBoxGeometry(13.1, 0.4, 13.1, 4, 0.1), std(SC.frame, Object.assign({ roughness: 0.35 }, SC.frameMat || {})), 0, -0.215, 0));
    const gold = std(SC.trim, Object.assign({ metalness: 0.95, roughness: 0.28 }, SC.trimMat || {})); [[0, 6.2, 12.5, 0.07], [0, -6.2, 12.5, 0.07], [6.2, 0, 0.07, 12.5], [-6.2, 0, 0.07, 12.5]].forEach(([x, z, w, d]) => fix.add(mesh(new THREE.BoxGeometry(w, 0.05, d), gold, x, 0, z)));
    // piste de dés
    const felt = canvas(256, 256); SC.felt(felt.getContext('2d'));
    fix.add(mesh(new THREE.BoxGeometry(3.1, 0.06, 3.1), std('#fff', { map: tex(felt), roughness: 0.95 }), 0, 0, 0));
    const rim = new THREE.MeshPhysicalMaterial(Object.assign({ color: SC.rim, roughness: 0.35, clearcoat: 0.7 }, SC.rimMat || {})); [[0, 1.6, 3.4, 0.2], [0, -1.6, 3.4, 0.2], [1.6, 0, 0.2, 3.4], [-1.6, 0, 0.2, 3.4]].forEach(([x, z, w, d]) => fix.add(mesh(new RoundedBoxGeometry(w, 0.26, d, 3, 0.07), rim, x, 0.11, z)));
    [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([a, b]) => fix.add(mesh(new THREE.SphereGeometry(0.1, 16, 12), SC.knob ? std(SC.knob, SC.knobMat || {}) : gold, a * 1.6, 0.27, b * 1.6)));
    fuse(fix);
    deck('lm', 2.95, -2.95, -0.55); deck('ar', -2.95, 2.95, -0.55 + 0.1);
    cage = new THREE.Group(); SC.jail(cage, TP[10].x + 0.24, TP[10].z - 0.24); boardG.add(cage);
    const lamp = SC.gojail(boardG, TP[30].x, TP[30].z); radarLamp.position.set(lamp[0], lamp[1], lamp[2]); radarLamp.material.color.set(lamp[3] || '#fff');
    const dio = new THREE.Group(); SC.diorama(dio, movers); boardG.add(dio);
    if (movers.length) {
      blob = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ map: softTex('rgba(0,0,0,1)', 'rgba(0,0,0,.6)'), color: '#000', transparent: true, opacity: 0.5, depthWrite: false }), movers.length); blob.frustumCulled = false; blob.renderOrder = 1; dio.add(blob); const B = new THREE.Box3(), z = v3();
      movers.forEach(m => { m.m.traverse(q => { q.castShadow = false; }); m.m.updateMatrixWorld(true); B.setFromObject(m.m).getSize(z); m.bw = Math.max(0.16, z.x * 1.35); m.bd = Math.max(0.16, z.z * 1.25); });
    } else blob = null;
    SC.decor(propG, flick);
    const cs = SC.snowCols || [SC.snow || '#ffffff'], sc = snow.geometry.attributes.color; for (let i = 0; i < snowN; i++) { const c = col(cs[i % cs.length]); sc.setXYZ(i, c.r, c.g, c.b); } sc.needsUpdate = true; snow.material.size = SC.snowSize || 0.12; snow.visible = xmas;
    light(mod1(tod));
  }
  let seq = 0, hold = false, want = 'lma', boardTex, boardSize; const SCN = { lma, cosmo, wtf, cine }, made = {}, thumbC = {};
  const loadFonts = list => Promise.all(list.map(f => Promise.race([document.fonts.load(f, 'MAGNATé'), new Promise(r => setTimeout(r, 2500))]))).catch(() => { /* polices de repli */ });
  // Change de plateau : on charge les dessins et les polices, puis tout est remplacé d'un coup.
  async function loadTheme(id) {
    const my = ++seq, S = made[id] || (made[id] = SCN[id](X)), [imgs] = await Promise.all([loadArt(), loadFonts(S.fonts || [])]);
    if (my !== seq || id !== want) return false;
    SC = S; sceneId = id; F.slab = S.slab || SLAB; F.w = S.weight || '400'; V3.TOKENS = S.tokens;
    hold = true; const step = async f => { f(); await new Promise(r => setTimeout(r)); return my === seq; };
    if (!await step(() => { paintBoard(boardTex.image.getContext('2d'), boardSize, imgs); boardTex.needsUpdate = true; })) return false;
    if (!await step(buildScene)) return false;
    if (!await step(() => {
      HS = S.houses(); newHouses(); newPot();
      tiles.forEach((t, i) => { const { owner, m, h, full } = t; t.owner = null; t.h = 0; t.ones = []; if (owner) V3.tile(i, owner, m, h, full, true); });
      const old = dice[0].userData.inner.material, mat = dieMat(); dice.forEach(d => { d.userData.inner.material = mat; }); free({ material: old });
      Object.values(protos).forEach(wipe); protos = {}; M.COLORS.forEach(k => { protos[k.c] = sculpt(k.c); });
      Object.values(pawns).forEach(p => { const b = token(p.color); b.rotation.copy(p.body.rotation); b.scale.copy(p.body.scale); p.g.remove(p.body); p.body = b; p.g.add(b); });
    })) return false;
    const st = studio(); await Promise.race([R.extensions.has('KHR_parallel_shader_compile') ? Promise.all([R.compileAsync(scene, cam), R.compileAsync(st.s, st.c)]) : Promise.resolve([R.compile(scene, cam), R.compile(st.s, st.c)]), new Promise(r => setTimeout(r, 6000))]).catch(() => { /* compilés à la première image */ });
    if (my !== seq) return false;
    V3.thumbs = thumbC[id] || (thumbC[id] = thumbs(st)); soleil(3); hold = false;
    return true;
  }
  V3.setTheme = async id => {
    want = id; if (!V3.ready || (id === sceneId && !V3.loading)) return;
    const cv = R.domElement; V3.loading = true; cv.classList.add('sw');
    if (V3.on) await new Promise(r => setTimeout(r, 240));
    if (want !== id) return;
    try { if (!await loadTheme(id)) return; } catch (e) { console.error('[3D]', e); }
    V3.loading = false; cv.classList.remove('sw'); if (V3.onTheme) V3.onTheme(id);
  };

  /* ---------- mise en route ---------- */
  function ambiance() { const pm = new THREE.PMREMGenerator(R); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; pm.dispose(); }
  V3.init = async (cv, opts) => {
    reduced = !!opts.reduced; xmas = !!opts.xmas; small = Math.min(innerWidth, innerHeight) < 600;
    want = opts.theme || 'lma';
    await loadFonts(['400 40px "Alfa Slab One"', '600 40px Oswald', '800 30px Inter']);
    R = new THREE.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: !opts.force });
    dprMax = Math.min(small ? 2 : 1.75, devicePixelRatio || 1); R.setPixelRatio(dprMax); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap; R.toneMapping = THREE.NeutralToneMapping; R.toneMappingExposure = 1.02;
    scene = new THREE.Scene(); scene.fog = new THREE.Fog('#1a0f08', 26, 62);
    cam = new THREE.PerspectiveCamera(33, 1, 0.5, 260);
    ambiance();
    hemi = new THREE.HemisphereLight('#fff1dc', '#6b4a30', 0.75); amb = new THREE.AmbientLight('#000'); scene.add(hemi, amb);
    sun = new THREE.DirectionalLight('#ffe6bf', 2.5); sun.castShadow = true; sun.shadow.mapSize.setScalar(small ? 1536 : 2048); Object.assign(sun.shadow.camera, { left: -11, right: 11, top: 11, bottom: -11, near: 1, far: 40 }); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.02; sun.shadow.radius = 3; sun.shadow.autoUpdate = false; scene.add(sun);
    board = new THREE.Group(); envG = new THREE.Group(); propG = new THREE.Group(); boardG = new THREE.Group(); scene.add(envG, board, propG); board.add(boardG);
    const maxT = R.capabilities.maxTextureSize, size = Math.min(maxT, opts.tex || (small ? 3072 : 4096)); boardSize = size;
    boardTex = tex(canvas(size, size)); boardTex.anisotropy = R.capabilities.getMaxAnisotropy();
    board.add(mesh(new THREE.PlaneGeometry(12.2, 12.2).rotateX(-PI / 2), std('#fff', { map: boardTex, roughness: 0.5, envMapIntensity: 0.55 }), 0, 0, 0, { noCast: 1 }));
    radarLamp = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex('rgba(255,255,255,1)', 'rgba(255,190,150,.5)'), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false })); scene.add(radarLamp);
    potG = new THREE.Group(); potG.position.set(-4.62, 0, -4.62); board.add(potG);
    initParticles(); initTiles(); initSnow();
    hoverM = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ color: '#ffe48a', transparent: true, opacity: 0.28, depthWrite: false })); hoverM.visible = false; scene.add(hoverM);
    const bc = canvas(4, 64), bg = bc.getContext('2d'), gr = bg.createLinearGradient(0, 0, 0, 64); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(255,255,255,1)'); bg.fillStyle = gr; bg.fillRect(0, 0, 4, 64);
    const bx = new THREE.BoxGeometry(1, 1.5, 1).translate(0, 0.75, 0); beam = new THREE.Mesh(bx, [0, 1, 2, 3, 4, 5].map(i => (i === 2 || i === 3 ? null : 1))); beam.material = new THREE.MeshBasicMaterial({ map: tex(bc), transparent: true, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending });
    beam.geometry = (() => { const p = [], uv = []; [[-0.5, -0.5, 0.5, -0.5], [0.5, -0.5, 0.5, 0.5], [0.5, 0.5, -0.5, 0.5], [-0.5, 0.5, -0.5, -0.5]].forEach(([a, b, c, d]) => { p.push(a, 0, b, c, 0, d, c, 1.6, d, a, 0, b, c, 1.6, d, a, 1.6, b); uv.push(0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1); }); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); return g; })(); beam.visible = false; scene.add(beam);
    dice.push(makeDie(std('#fff')), makeDie(std('#fff'))); V3.setDice([3, 4]);
    for (let id = want; ; id = want) { await loadTheme(id); if (id === want) break; }
    PAS = demarches(X, { emit, dust });
    PD = podium(X, { pawns, dice, scene, burst, dust, emit, soleil, free, addPawn: V3.addPawn, removePawn: V3.removePawn, pot: () => potM, look: () => SC.podium || {}, side: () => Math.round((sideGoal + user.az) / (PI / 2)) * PI / 2, stage: s => { stage = s; user.az = user.pol = user.px = user.pz = 0; user.zoom = 1; } });
    bindInput(cv); addEventListener('resize', V3.resize); V3.resize();
    cv.addEventListener('webglcontextlost', e => { e.preventDefault(); if (V3.onLost) V3.onLost(); });
    cv.addEventListener('webglcontextrestored', () => { ambiance(); sun.shadow.map = null; soleil(3); V3.resize(); if (V3.onBack) V3.onBack(); });
    camS.d = 34; camS.pol = 1.0; V3.ready = true;
  };
  // Portraits des figurines, pour l'accueil, la salle d'attente et les plaques des joueurs : un petit studio avec les mêmes sortes de lampes
  // que la partie (la carte graphique réutilise ses programmes), et les six photos prises sur une seule image.
  function studio() {
    const s = new THREE.Scene(), c = new THREE.PerspectiveCamera(26, 1, 0.1, 20), l = new THREE.DirectionalLight('#fff4e0', 2.6);
    s.environment = scene.environment; s.environmentIntensity = 0.8; s.fog = new THREE.Fog('#000', 90, 100); l.position.set(-2, 3, 3); l.castShadow = true; l.shadow.mapSize.set(512, 512); l.shadow.bias = -0.002; l.shadow.normalBias = 0.01; Object.assign(l.shadow.camera, { left: -0.9, right: 0.9, top: 0.9, bottom: -0.9, near: 1, far: 9 });
    s.add(l, l.target, new THREE.HemisphereLight('#fff', '#c9b08a', 0.8)); const toks = M.COLORS.map(k => { const t = token(k.c); t.rotation.y = 0.15; s.add(t); return t; });
    return { s, c, l, toks };
  }
  function thumbs({ s, c, l, toks }) {
    const out = {}, px = 160, N = toks.length, old = R.getPixelRatio(), all = canvas(px * N, px), B = new THREE.Box3();
    R.setPixelRatio(1); R.setSize(px * N, px, false); R.setClearColor(0, 0); R.autoClear = false; R.clear(); R.setScissorTest(true);
    toks.forEach((t, i) => {
      toks.forEach(q => { q.visible = q === t; }); s.updateMatrixWorld(true); let top = 0; t.traverse(o => { if (o.isMesh) top = Math.max(top, B.setFromObject(o).max.y); }); const q = Math.max(1, top / 0.7);
      c.position.set(0.95 * q, 0.95 * q, 1.45 * q); c.lookAt(0, 0.3 * q, 0); R.setViewport(i * px, 0, px, px); R.setScissor(i * px, 0, px, px); R.render(s, c);
    });
    all.getContext('2d').drawImage(R.domElement, 0, 0); R.setScissorTest(false); R.autoClear = true; R.setPixelRatio(old); if (l.shadow.map) l.shadow.map.dispose();
    M.COLORS.forEach((k, i) => { const o = canvas(px, px); o.getContext('2d').drawImage(all, -i * px, 0); out[k.c] = o.toDataURL('image/png'); });
    V3.resize(); return out;
  }
  V3.resize = () => { if (!R) return; W = innerWidth; H = innerHeight; R.setSize(W, H, false); R.setScissor(0, 0, W, H); cam.aspect = W / H; cam.updateProjectionMatrix(); fitKey = ''; };
  V3.setXmas = async v => {
    if (!V3.ready || v === xmas) return; xmas = v; buildScene(); soleil(3);
    const g = boardTex.image.getContext('2d'); paintCenter(g, boardSize / 12.2); boardTex.needsUpdate = true;
  };
  V3.start = () => { if (!V3.ready || V3.on) return; V3.on = true; last = lastCb = 0; soleil(3); V3.resize(); raf = requestAnimationFrame(frame); };
  V3.stop = () => { V3.on = false; if (raf) cancelAnimationFrame(raf); raf = 0; };
  V3._dbg = () => ({ R, X, scene, light, pawns, get tod() { return tod; }, get night() { return night; }, cam, mem: R.info.memory, SC, sceneId, calls: R.info.render.calls, tris: R.info.render.triangles, quality, camS, simulate, dice, FN, follow, user, safe, camera });
})(window.M);