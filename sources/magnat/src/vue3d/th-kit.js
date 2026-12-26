/* Boîte à outils commune aux nouveaux décors : formes légères, sous-ateliers, petits assemblages prêts à bouger. */
export default X => {
  'use strict';
  const { THREE, PI, v3, Kit, onTick, M, F, canvas, tex, mesh, col } = X;
  const V2 = p => p.map(q => new THREE.Vector2(q[0], q[1]));
  const phys = (c, o) => new THREE.MeshPhysicalMaterial(Object.assign({ color: c, roughness: 0.3, clearcoat: 0.6 }, o || {}));
  const basic = (c, o) => new THREE.MeshBasicMaterial(Object.assign({ color: c }, o || {}));
  const glassMat = (c, o) => phys(c, { transparent: true, opacity: o || 0.24, roughness: 0.05, clearcoat: 1, depthWrite: false, side: THREE.DoubleSide });

  // Plus une forme est petite à l'écran, moins elle a de facettes.
  const BOX = new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), CYL = [8, 14, 28].map(n => new THREE.CylinderGeometry(1, 1, 1, n).translate(0, 0.5, 0)), CONE = [8, 14, 24].map(n => new THREE.ConeGeometry(1, 1, n).translate(0, 0.5, 0)), PYR = new THREE.ConeGeometry(Math.SQRT1_2, 1, 4).rotateY(PI / 4).translate(0, 0.5, 0);
  const SPH = [[6, 5], [10, 7], [16, 11], [28, 18]].map(([a, b]) => new THREE.SphereGeometry(1, a, b)), DOM = [[8, 3], [12, 5], [18, 7], [30, 10]].map(([a, b]) => new THREE.SphereGeometry(1, a, b, 0, PI * 2, 0, PI / 2));
  const SM = X.small ? 0.5 : 1, lv = q => { const r = q * SM; return r < 0.03 ? 0 : r < 0.085 ? 1 : r < 0.32 ? 2 : 3; }, lc = q => { const r = q * SM; return r < 0.05 ? 0 : r < 0.3 ? 1 : 2; };
  const disc = (r, h, n) => new THREE.CylinderGeometry(r, r, h, n || (r < 0.06 ? 12 : 26)).rotateX(PI / 2); // pastille tournée vers +z
  const poly = p => { const s = new THREE.Shape(); p.forEach((t, i) => (i ? s.lineTo(t[0], t[1]) : s.moveTo(t[0], t[1]))); return s; };

  // Un atelier : les formes de Kit dans un repère déplacé (m), avec, au besoin, une seule matière pour tout (one).
  function shop(K, m, one) {
    const Z = m ? m.getMaxScaleOnAxis() : 1, A = K.at, a = (g, c, q, k) => K.geo(g, c, m ? (q ? m.clone().multiply(q) : m) : q, one && k !== 'glow' ? one : k);
    return {
      at: A, geo: a, raw: K, m, one, build: K.build,
      box: (x, y, z, w, h, d, c, r, k) => a(BOX, c, A(x, y, z, 0, r || 0, 0, w, h, d), k),
      cyl: (x, y, z, r, h, c, k, r2) => a(CYL[lc(Z * Math.max(r, r2 || 0))], c, A(x, y, z, 0, 0, 0, r, h, r2 || r), k),
      cone: (x, y, z, r, h, c, k) => a(CONE[lc(Z * r)], c, A(x, y, z, 0, 0, 0, r, h, r), k),
      pyr: (x, y, z, w, h, c, r, k) => a(PYR, c, A(x, y, z, 0, r || 0, 0, w, h, w), k),
      sph: (x, y, z, r, c, k, sy, sz) => a(SPH[lv(Z * Math.max(r, sy || 0, sz || 0))], c, A(x, y, z, 0, 0, 0, r, sy || r, sz || r), k),
      dome: (x, y, z, r, c, k, sy) => a(DOM[lv(Z * r)], c, A(x, y, z, 0, 0, 0, r, sy || r, r), k),
      tor: (x, y, z, q, r, c, k, rx, ry, rz) => a(new THREE.TorusGeometry(q, r, Z * r < 0.02 ? 4 : Z * r < 0.05 ? 6 : 9, Z * q < 0.12 ? 14 : Z * q < 0.4 ? 24 : 48), c, A(x, y, z, rx, ry, rz), k),
      lathe: (p, x, y, z, c, k, n) => a(new THREE.LatheGeometry(V2(p), n || 20), c, A(x, y, z), k),
      rod: (ax, ay, az, bx, by, bz, r, c, k, r2) => { const o = v3(ax, ay, az), d = v3(bx, by, bz).sub(o), l = d.length() || 1e-4; a(r2 == null ? CYL[lc(Z * r)] : new THREE.CylinderGeometry(r2 / r, 1, 1, 12).translate(0, 0.5, 0), c, new THREE.Matrix4().compose(o, new THREE.Quaternion().setFromUnitVectors(v3(0, 1, 0), d.divideScalar(l)), v3(r, l, r)), k); },
      ext: (p, d, c, q, k) => a(new THREE.ExtrudeGeometry(p instanceof THREE.Shape ? p : poly(p), { depth: d, bevelEnabled: false, curveSegments: 10 }).translate(0, 0, -d / 2), c, q, k)
    };
  }
  const kit = one => shop(Kit(), null, one);
  // Un sous-atelier : son repère s'ajoute à celui de l'atelier où il est emboîté.
  const sub = (K, x, y, z, s, ry, rx, rz) => { const q = K.at(x, y, z, rx || 0, ry || 0, rz || 0, s || 1); return shop(K.raw || K, K.m ? K.m.clone().multiply(q) : q, K.one); };
  // Petit assemblage. lite : une seule matière brillante (moins d'appels à la carte graphique), sans ombre sauf si cast.
  function solo(f, o) { const k = kit(o && o.lite ? 'gloss' : null); f(k); const g = k.build(); if (o && (o.lite || o.noCast) && !o.cast) g.children.forEach(m => { m.castShadow = false; }); return g; }
  const LITE = { lite: 1 }, SOLID = { lite: 1, cast: 1 };
  // Flotte doucement autour de sa position de départ.
  const bob = (o, a, sp, ph, tilt) => { const y0 = o.position.y, rx = o.rotation.x, rz = o.rotation.z; onTick((dt, t) => { o.position.y = y0 + Math.sin(t * sp + ph) * a; o.rotation.x = rx + Math.sin(t * sp * 0.7 + ph) * (tilt || 0); o.rotation.z = rz + Math.cos(t * sp * 0.6 + ph) * (tilt || 0); }); return o; };
  // Texte centré qui rétrécit s'il est trop long. o : { stroke, sw, font, weight, rot, align }
  function txt(g, str, x, y, size, color, max, o) {
    o = o || {}; g.save(); g.translate(x, y); if (o.rot) g.rotate(o.rot); g.textAlign = o.align || 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    const f = q => `${o.weight || F.w} ${q}px ${o.font || F.slab}`; g.font = f(size); const m = g.measureText(str).width; if (max && m > max) { size *= max / m; g.font = f(size); }
    if (o.stroke) { g.strokeStyle = o.stroke; g.lineWidth = size * (o.sw || 0.22); g.strokeText(str, 0, 0); }
    g.fillStyle = color; g.fillText(str, 0, 0); g.restore();
  }
  // Toutes les pancartes fixes d'un décor sur une seule image : un seul appel à la carte graphique.
  // liste : { w, h, m: Matrix4, draw(g, largeur, hauteur) en pixels, both: lisible des deux côtés, px }
  function signs(px, list, o) {
    o = o || {}; const W = o.width || 1024, pos = []; let x = 0, y = 0, row = 0;
    list.forEach(q => { const w = Math.ceil(q.w * (q.px || px)), h = Math.ceil(q.h * (q.px || px)); if (x + w > W) { x = 0; y += row + 4; row = 0; } pos.push([x, y, w, h]); x += w + 4; row = Math.max(row, h); });
    const c = canvas(W, y + row), g = c.getContext('2d'), H = c.height, parts = [];
    list.forEach((q, i) => {
      const [a, b, w, h] = pos[i]; g.save(); g.translate(a, b); g.beginPath(); g.rect(0, 0, w, h); g.clip(); q.draw(g, w, h); g.restore();
      const plane = m => { const p = new THREE.PlaneGeometry(q.w, q.h), uv = p.attributes.uv; for (let k = 0; k < 4; k++) uv.setXY(k, (a + uv.getX(k) * w) / W, 1 - (b + (1 - uv.getY(k)) * h) / H); p.applyMatrix4(m); parts.push(p); };
      plane(q.m); if (q.both) plane(q.m.clone().multiply(new THREE.Matrix4().makeRotationY(PI)));
    });
    const map = tex(c), m = new THREE.Mesh(X.merge(parts), o.glow ? new THREE.MeshBasicMaterial({ map, transparent: !!o.alpha }) : new THREE.MeshStandardMaterial({ map, roughness: 0.55, transparent: !!o.alpha })); m.receiveShadow = !o.glow; return m;
  }
  // Une seule pancarte, qui peut bouger toute seule.
  const sign = (w, h, px, draw, o) => signs(px, [{ w, h, m: new THREE.Matrix4(), draw, both: o && o.both }], Object.assign({ width: Math.ceil(w * px) }, o || {}));
  return { V2, phys, basic, glassMat, disc, poly, shop, kit, sub, solo, LITE, SOLID, bob, txt, signs, sign };
};
