// Formes et matières de base, partagées par le décor et les personnages.
window.K7 = window.K7 || {};
(() => {
  const K7 = window.K7, T = window.THREE;

  // Boîte aux bords arrondis
  K7.boite = (w, h, d, r = .05, seg = 3) => {
    const n = seg * 2 + 1;
    r = Math.min(w / 2, h / 2, d / 2, r);
    const g = new T.BoxGeometry(1, 1, 1, n, n, n).toNonIndexed();
    const p = g.attributes.position, no = g.attributes.normal, uv = g.attributes.uv;
    const v = new T.Vector3(), dir = new T.Vector3(), b = new T.Vector3(w / 2 - r, h / 2 - r, d / 2 - r), demi = .5 / n;
    const s = x => x < 0 ? -1 : 1;
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      dir.set(v.x - s(v.x) * demi, v.y - s(v.y) * demi, v.z - s(v.z) * demi).normalize();
      const x = b.x * s(v.x) + dir.x * r, y = b.y * s(v.y) + dir.y * r, z = b.z * s(v.z) + dir.z * r;
      const face = Math.floor(i / (p.count / 6)); // +x -x +y -y +z -z
      if (face < 2) uv.setXY(i, .5 - (face ? -1 : 1) * z / d, .5 + y / h);
      else if (face < 4) uv.setXY(i, .5 + x / w, .5 - z / d);
      else uv.setXY(i, .5 + (face === 4 ? 1 : -1) * x / w, .5 + y / h);
      p.setXYZ(i, x, y, z);
      no.setXYZ(i, dir.x, dir.y, dir.z);
    }
    return g;
  };

  // Colle plusieurs géométries en une seule (couleur par morceau possible)
  K7.fusion = liste => {
    const pos = [], nor = [], uv = [], col = [], c = new T.Color();
    for (const { g, m, c: couleur } of liste) {
      const x = g.index ? g.toNonIndexed() : g.clone();
      if (m) x.applyMatrix4(m);
      pos.push(...x.attributes.position.array); nor.push(...x.attributes.normal.array);
      uv.push(...(x.attributes.uv ? x.attributes.uv.array : new Float32Array(x.attributes.position.count * 2)));
      c.set(couleur || '#ffffff');
      for (let i = 0; i < x.attributes.position.count; i++) col.push(c.r, c.g, c.b);
    }
    const r = new T.BufferGeometry();
    r.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    r.setAttribute('normal', new T.Float32BufferAttribute(nor, 3));
    r.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    r.setAttribute('color', new T.Float32BufferAttribute(col, 3));
    return r;
  };
  K7.mat4 = (x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) =>
    new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), new T.Vector3(sx, sy, sz));

  K7.matiere = (color, o = {}) => new T.MeshStandardMaterial({ color, roughness: .6, metalness: 0, ...o });

  // Une texture dessinée à la main dans un canvas
  K7.dessin = (w, h, peindre, o = {}) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const x = c.getContext('2d'); peindre(x, w, h);
    const t = new T.CanvasTexture(c);
    t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8;
    if (o.repeter) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(...o.repeter); }
    t.redessiner = f => { f(x, w, h); t.needsUpdate = true; };
    return t;
  };

  K7.mesh = (g, m, x = 0, y = 0, z = 0, ombre = true) => {
    const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = ombre; o.receiveShadow = ombre; return o;
  };

  // Halo doux (remplace un effet de bloom, bien plus léger)
  let halo;
  K7.halo = (couleur, taille, force = .5) => {
    halo = halo || K7.dessin(128, 128, (c, w) => {
      const g = c.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
      g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.25, 'rgba(255,255,255,.42)'); g.addColorStop(.6, 'rgba(255,255,255,.09)'); g.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = g; c.fillRect(0, 0, w, w);
    });
    const s = new T.Sprite(new T.SpriteMaterial({ map: halo, color: couleur, transparent: true, opacity: force, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false }));
    s.scale.setScalar(taille);
    return s;
  };

  // Reflets : une petite pièce lumineuse sert d'environnement aux matières brillantes
  K7.environnement = rendu => {
    const s = new T.Scene(), p = new T.PMREMGenerator(rendu);
    s.add(new T.Mesh(new T.BoxGeometry(12, 7, 12), new T.MeshBasicMaterial({ color: '#4a2c26', side: T.BackSide })));
    const panneau = (c, f, w, h, x, y, z) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(f), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
    panneau('#ffd9a8', 9, 3, 2, 4.5, 2.4, 2); panneau('#9fd4ff', 7, 3.4, 2.4, -3.5, 1.2, 4.5); panneau('#ffffff', 5, 5, 1.2, 0, 3.3, 1.5); panneau('#ff8b5a', 3, 2, 3, -5, 0, -2);
    const t = p.fromScene(s, .035).texture;
    p.dispose();
    return t;
  };
})();
