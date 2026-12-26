// Tomates, pop-corn, roses et confettis : le public réagit en direct.
window.K7 = window.K7 || {};
(() => {
  const K7 = window.K7, T = window.THREE;
  const { matiere, dessin, mesh, clamp } = K7;

  K7.creerLancers = salon => {
    const vols = [], restes = [], ray = new T.Raycaster(), a = new T.Vector3(), b = new T.Vector3();
    const groupe = new T.Group(); salon.scene.add(groupe);
    const gTomate = new T.SphereGeometry(.13, 18, 14), mTomate = matiere('#e3241b', { roughness: .25 }), gQueue = new T.ConeGeometry(.07, .05, 6), mVert = matiere('#2f8f3a');
    const gTige = new T.CylinderGeometry(.013, .013, .52, 6), gPetale = new T.SphereGeometry(.075, 12, 10), mRose = matiere('#e8264a', { roughness: .5 });
    const FAB = {
      tomate() { const g = new T.Group(); const s = mesh(gTomate, mTomate); s.scale.y = .86; g.add(s, mesh(gQueue, mVert, 0, .115, 0)); return g; },
      rose() { const g = new T.Group(); g.add(mesh(gTige, mVert, 0, -.2, 0)); [[0, .08, 0, 1], [.05, .06, .02, .8], [-.05, .06, .01, .8], [0, .06, .055, .8], [0, .055, -.05, .8]].forEach(([x, y, z, s]) => { const p = mesh(gPetale, mRose, x, y, z); p.scale.setScalar(s); g.add(p); }); const f = mesh(gPetale, mVert, .06, -.16, 0); f.scale.set(1, .25, .5); f.rotation.z = .5; g.add(f); return g; },
      popcorn() { return mesh(K7.grain(), K7.matGrain()); }
    };
    // taches de tomate
    const taches = [1, 2, 3].map(n => dessin(256, 256, (c, w) => {
      const r = K7.hasard(n * 13); c.clearRect(0, 0, w, w); c.translate(w / 2, w * .42); c.fillStyle = '#d3170f'; c.beginPath(); for (let i = 0; i <= 26; i++) { const an = i / 26 * Math.PI * 2, d = 50 + r() * 44 * (i % 2); c.lineTo(Math.cos(an) * d, Math.sin(an) * d * .92); } c.fill();
      for (let i = 0; i < 13; i++) { const an = r() * 7, d = 70 + r() * 48; c.beginPath(); c.arc(Math.cos(an) * d, Math.sin(an) * d * .9, 3 + r() * 9, 0, 7); c.fill(); }
      for (let i = 0; i < 4; i++) { const x = -42 + i * 27 + r() * 10, l = 60 + r() * 70; c.beginPath(); c.roundRect(x, 10, 8 + r() * 6, l, 6); c.fill(); c.beginPath(); c.arc(x + 6, 12 + l, 8 + r() * 3, 0, 7); c.fill(); }
      c.fillStyle = 'rgba(255,120,80,.6)'; c.beginPath(); c.ellipse(-16, -14, 26, 17, -.4, 0, 7); c.fill(); c.fillStyle = '#ffd98a'; for (let i = 0; i < 11; i++) { c.beginPath(); c.ellipse((r() - .5) * 78, (r() - .5) * 62, 4.5, 2.8, r() * 3, 0, 7); c.fill(); }
    }));
    const gTache = new T.PlaneGeometry(1, 1);

    // --- Viser : renvoie une cible transportable en réseau ---
    // ['e', u, v] écran, ['j', id] joueur, ['m', x, y, z] décor
    function viser(ndc) {
      ray.setFromCamera(ndc, salon.camera);
      const e = ray.intersectObject(salon.tele.ecran, false)[0], de = e ? e.distance : 1e9; let meilleur = null, dj = 1e9;
      salon.joueurs.forEach(j => { j.perso.hautTete(a); a.y -= j.perso.def.haut * .5; const s = new T.Sphere(a.clone(), .5); if (ray.ray.intersectSphere(s, b)) { const d = b.distanceTo(ray.ray.origin); if (d < dj) { dj = d; meilleur = j; } } });
      if (meilleur && dj < de) return ['j', meilleur.id];
      if (e) return ['e', +e.uv.x.toFixed(3), +e.uv.y.toFixed(3)];
      const o = ray.ray.origin, d = ray.ray.direction, k = d.z < 0 ? (-4.1 - o.z) / d.z : 0, z = salon.fond(o.x + d.x * k, o.y + d.y * k), t = Math.min(d.z < 0 ? (z - o.z) / d.z : 1e9, d.y < 0 ? (.02 - o.y) / d.y : 1e9, d.x > 0 ? (6.5 - o.x) / d.x : d.x < 0 ? (-6.5 - o.x) / d.x : 1e9);
      a.copy(d).multiplyScalar(t).add(o); return ['m', +a.x.toFixed(2), +a.y.toFixed(2), +a.z.toFixed(2)];
    }
    function point(c, out) {
      if (c[0] === 'e') { const x = (c[1] - .5) * 2, y = (c[2] - .5) * 2; return salon.tele.ecran.localToWorld(out.set(x * 1.41, y * 1.0575, .1 * (1 - x * x * .55 - y * y * .45) + .02)); }
      if (c[0] === 'j') { const j = salon.joueur(c[1]); if (j) { j.perso.hautTete(out); out.y -= j.perso.def.haut * .48; return out; } return out.set(0, 1, 0); }
      return out.set(+c[1] || 0, +c[2] || 0, +c[3] || 0);
    }
    function lancer(type, cible, deQui) {
      if (!FAB[type]) return; const depart = new T.Vector3(), j = deQui && salon.joueur(deQui);
      if (j) { j.perso.hautTete(depart); depart.y -= .3; } else salon.camera.localToWorld(depart.set((Math.random() - .5) * 1.2, -1.15, -1.7));
      const n = type === 'popcorn' ? 8 : 1; K7.sons.jouer('jet');
      for (let i = 0; i < n; i++) { const o = FAB[type](), fin = point(cible, new T.Vector3()); if (n > 1) fin.add(b.set((Math.random() - .5) * .7, (Math.random() - .5) * .6, 0)); o.position.copy(depart); if (type === 'popcorn') o.scale.setScalar(1.5); groupe.add(o); vols.push({ o, type, cible, p0: depart.clone(), p1: fin, t: -i * .018, d: .42 + Math.random() * .06, h: .55 + Math.random() * .3, rot: new T.Vector3(Math.random() * 14 - 7, Math.random() * 10 - 5, Math.random() * 14 - 7), premier: i === 0 }); }
      while (vols.length + restes.length > 150) { const r = restes.shift(); if (!r) break; r.o.removeFromParent(); }
    }
    function impact(v) {
      const { o, type, cible } = v, sol = cible[0] === 'm' && cible[2] < .1;
      if (type === 'tomate') {
        o.removeFromParent(); K7.sons.jouer('splat');
        const m = new T.MeshStandardMaterial({ map: K7.tirer(taches), transparent: true, depthWrite: false, roughness: .3, polygonOffset: true, polygonOffsetFactor: -2 }), t = mesh(gTache, m, 0, 0, 0, false); t.scale.setScalar(.62 + Math.random() * .3); t.rotation.z = Math.random() * .8 - .4;
        const j = cible[0] === 'j' && salon.joueur(cible[1]);
        if (j) { t.scale.multiplyScalar(.8); t.position.set((Math.random() - .5) * .3, j.perso.def.haut * .5 + (Math.random() - .5) * .3, .56); t.renderOrder = 3; j.perso.forme.add(t); j.perso.ressentir('choc', .5, 'colere'); setTimeout(() => j.perso.humeur === 'colere' && j.perso.ressentir('repos'), 1900); }
        else { t.position.copy(v.p1); if (cible[0] === 'e') { t.position.z += .05; salon.tele.secouer(.9); } else if (sol) { t.rotation.x = -Math.PI / 2; t.position.y = .03; } else if (Math.abs(cible[1]) > 6.4) t.rotation.y = cible[1] > 0 ? -Math.PI / 2 : Math.PI / 2; groupe.add(t); }
        restes.push({ o: t, t: 0, vie: 4.2, glisse: j || sol ? 0 : .1, fondu: true });
        for (let i = 0; i < 6; i++) { const g = mesh(gTomate, mTomate, v.p1.x, v.p1.y, v.p1.z + .05, false); g.scale.setScalar(.16 + Math.random() * .2); groupe.add(g); restes.push({ o: g, t: 0, vie: .9, v: new T.Vector3((Math.random() - .5) * 3, Math.random() * 2.6, Math.random() * 1.8) }); }
      } else {
        if (v.premier) K7.sons.jouer(type === 'rose' ? 'doux' : 'pop');
        const j = v.premier && cible[0] === 'j' && salon.joueur(cible[1]); if (j) j.perso.ressentir(type === 'rose' ? 'fier' : 'rire', 1.6);
        restes.push({ o, t: 0, vie: type === 'rose' ? 5 : 2.6, v: new T.Vector3((Math.random() - .5) * 1.4, .6 + Math.random() * 1.2, sol ? 0 : .9 + Math.random() * 1.1), r: v.rot, rebond: true, petit: true });
      }
    }

    // --- Confettis ---
    const N = 170, coul = ['#e8442e', '#ff8a1f', '#ffd23f', '#13a592', '#4fd0ff', '#ff5d9e', '#fbf0d8'], conf = new T.InstancedMesh(new T.PlaneGeometry(.1, .065), new T.MeshStandardMaterial({ side: T.DoubleSide, roughness: .5 }), N), C = Array.from({ length: N }, () => ({ p: new T.Vector3(0, -9, 0), v: new T.Vector3(), r: Math.random() * 6, w: 0, vie: 0 }));
    C.forEach((_, i) => conf.setColorAt(i, new T.Color(coul[i % coul.length]))); conf.frustumCulled = false; conf.visible = false; salon.scene.add(conf); const m4 = new T.Matrix4(), eu = new T.Euler(), qu = new T.Quaternion(), un = new T.Vector3(1, 1, 1), zero = new T.Vector3(0, 0, 0);
    function confettis(x = 0, y = 2, z = 0) { conf.visible = true; C.forEach((c, i) => { const s = i % 2 ? 1 : -1; c.p.set(x + s * 1.6, y - .8, z); c.v.set(-s * (1 + Math.random() * 3.4), 4 + Math.random() * 4.6, (Math.random() - .35) * 3.4); c.w = 4 + Math.random() * 9; c.vie = 3.2 + Math.random() * 1.6; }); K7.sons.jouer('pop', { f: 190 }); }

    return {
      viser, lancer, confettis,
      essuyer() { restes.forEach(r => { r.vie = Math.min(r.vie, r.t + .6); }); }, // coup d'éponge avant l'image suivante
      nettoyer(tout) { vols.splice(0).forEach(v => v.o.removeFromParent()); restes.splice(0).forEach(r => r.o.removeFromParent()); if (tout) { conf.visible = false; C.forEach(c => { c.vie = 0; }); } }, // tout : les confettis aussi, quand on change de lieu
      maj(dt) {
        for (let i = vols.length - 1; i >= 0; i--) { const v = vols[i]; v.t += dt; if (v.t < 0) continue; const u = clamp(v.t / v.d, 0, 1); v.o.position.lerpVectors(v.p0, v.p1, u); v.o.position.y += Math.sin(u * Math.PI) * v.h; v.o.rotation.x += v.rot.x * dt; v.o.rotation.y += v.rot.y * dt; v.o.rotation.z += v.rot.z * dt; if (u >= 1) { vols.splice(i, 1); impact(v); } }
        for (let i = restes.length - 1; i >= 0; i--) {
          const r = restes[i]; r.t += dt; if (r.glisse) r.o.position.y -= r.glisse * dt * Math.max(0, 1 - r.t / 3.4);
          if (r.v) { r.v.y -= 9 * dt; r.o.position.addScaledVector(r.v, dt); if (r.r) { r.o.rotation.x += r.r.x * dt; r.o.rotation.z += r.r.z * dt; } if (r.rebond && r.o.position.y < .07) { r.o.position.y = .07; r.v.y *= -.34; r.v.x *= .6; r.v.z *= .6; r.r?.multiplyScalar(.4); if (Math.abs(r.v.y) < .3) r.v.y = 0; } }
          const reste = r.vie - r.t; if (r.fondu) r.o.material.opacity = clamp(reste / .9, 0, 1); else if (reste < .3) r.o.scale.multiplyScalar(.82);
          if (reste <= 0) { r.o.removeFromParent(); if (r.fondu) r.o.material.dispose(); restes.splice(i, 1); }
        }
        if (conf.visible) { let vivants = 0; C.forEach((c, i) => { c.vie -= dt; if (c.vie > 0) { vivants++; c.v.y -= 6.4 * dt; const f = Math.exp(-1.5 * dt); c.v.multiplyScalar(f); if (c.v.y < -1.15) c.v.y = -1.15; c.p.addScaledVector(c.v, dt); c.p.x += Math.sin(c.vie * 5 + i) * .006; if (c.p.y < .03) c.p.y = .03; else c.r += c.w * dt; } m4.compose(c.p, qu.setFromEuler(eu.set(c.r, c.r * .7, c.r * .4)), c.vie > .25 ? un : zero); conf.setMatrixAt(i, m4); }); conf.instanceMatrix.needsUpdate = true; if (!vivants) conf.visible = false; }
      }
    };
  };
})();
