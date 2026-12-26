// Les petites photos des têtes et des projectiles (prises avec le moteur 3D du jeu),
// et le podium final en cassettes géantes.
window.K7 = window.K7 || {};
(() => {
  const K7 = window.K7, T = window.THREE, { boite, matiere, dessin, mesh, clamp } = K7;

  K7.faireImages = salon => {
    const r = salon.rendu, s = new T.Scene(), cam = new T.PerspectiveCamera(22, 1, .1, 30), img = { tetes: {}, objets: {} }; s.environment = salon.scene.environment;
    const l = new T.DirectionalLight('#fff0dc', 2.4); l.position.set(-2, 3, 4); s.add(l, new T.HemisphereLight('#ffe9d2', '#6a4a52', 1.5)); r.setPixelRatio(1); r.setSize(200, 200, false);
    const prendre = (fond, y, d, x = 0) => { s.background = new T.Color(fond); cam.position.set(x, y + .12, d); cam.lookAt(0, y, 0); r.render(s, cam); const c = document.createElement('canvas'); c.width = c.height = 160; c.getContext('2d').drawImage(r.domElement, 0, 0, 160, 160); return c.toDataURL('image/jpeg', .9); };
    r.shadowMap.enabled = false; K7.TETES.forEach(t => { const p = K7.creerPerso(t.id); s.add(p.racine); p.regarder(new T.Vector3(.4, 1.1, 6)); for (let i = 0; i < 12; i++) p.maj(.1, i * .1); const y = .55 + p.def.haut * .5; img.tetes[t.id] = prendre('#f7e3bd', y, 1.05 + p.def.haut * 2.75, .5); p.liberer(); }); r.shadowMap.enabled = true;
    return img;
  };

  K7.creerPodium = salon => {
    const g = new T.Group(); salon.scene.add(g); g.visible = false; const piles = [], coul = ['#ffd23f', '#dfe3ea', '#ff8a1f'], NB = [5, 3, 2], EP = .235, X = [0, -1.42, 1.42]; let t = 0, poses = [], tombe = 0;
    const etiq = (n, k) => dessin(512, 96, (c, w, h) => { c.fillStyle = '#fbf0d8'; c.fillRect(0, 0, w, h); K7.rayures(c, w - 90, 0, 90, h); c.fillStyle = k; c.fillRect(0, 0, 100, h); c.fillStyle = '#231a2e'; c.font = '72px "Bowlby One", Impact, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(n + 1, 50, h / 2 + 4); c.font = '44px "Permanent Marker", cursive'; c.textAlign = 'left'; c.fillText(['La meilleure', 'Presque', 'Pas mal'][n], 122, h / 2 + 2, 290); });
    NB.forEach((nb, n) => { const p = new T.Group(), r = K7.hasard(n + 4), noir = matiere('#29232f', { roughness: .45 }), map = etiq(n, coul[n]); for (let i = 0; i < nb; i++) { const c = new T.Group(); c.add(mesh(boite(1.24, EP - .008, .78, .04), noir)); c.add(mesh(new T.PlaneGeometry(1.08, .17), matiere('#fff', { map, roughness: .7 }), 0, 0, .392, false)); c.position.set((r() - .5) * .07, EP * (i + .5), (r() - .5) * .05); c.rotation.y = (r() - .5) * .13; p.add(c); } p.position.set(X[n], 0, .55); p.userData.h = nb * EP; g.add(p); piles.push(p); });
    return {
      get visible() { return g.visible; },
      // ids : du premier au dernier. Le 3e tombe d'abord, le 1er en dernier
      montrer(ids, surImpact) {
        g.visible = true; salon.table.visible = false; t = 0; tombe = 0; poses = ids.map((id, n) => ({ j: salon.joueur(id), n })).filter(x => x.j); const der = Math.min(2, poses.length - 1);
        piles.forEach((p, n) => { p.visible = n < poses.length; });
        poses.forEach(p => { p.j.pouf.visible = false; p.j.perso.debout(true); p.j.perso.assise = .47; p.j.perso.ressentir('repos'); p.j.perso.regarder(new T.Vector3(0, 1.6, 9)); if (p.n < 3) { p.x = X[p.n]; p.z = .55; p.y = piles[p.n].userData.h; p.t0 = .5 + (der - p.n) * 1.05; } else { p.x = [-2.7, 2.7, -3.5][p.n - 3]; p.z = -.35; p.y = 0; p.t0 = 0; } p.j.groupe.position.set(p.x, p.y + (p.n < 3 ? 7 : 0), p.z); p.j.groupe.rotation.y = -p.x * .1; });
        this.surImpact = surImpact;
      },
      cacher() { g.visible = false; salon.table.visible = true; poses = []; },
      maj(dt) {
        if (!g.visible) return; t += dt;
        poses.forEach(p => { if (p.n > 2) return; const u = t - p.t0, pile = piles[p.n]; pile.position.y = -pile.userData.h * (1 - K7.rebond(clamp(u / .42, 0, 1))); const v = clamp((u - .32) / .4, 0, 1); p.j.groupe.position.y = p.y + 7 * (1 - v * v); if (v >= 1 && !p.fait) { p.fait = true; p.j.perso.ressentir(p.n ? 'applaudir' : 'victoire'); this.surImpact?.(p.n, p.j); } });
      }
    };
  };
})();
