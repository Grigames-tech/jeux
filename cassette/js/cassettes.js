// Les cassettes en 3D, la main du joueur, et le vol jusqu'au magnéto.
window.K7 = window.K7 || {};
(() => {
  const K7 = window.K7, T = window.THREE;
  const { boite, matiere, dessin, mesh, damp, lerp, lisse, clamp } = K7;
  let gCorps, gEtiq, mNoir, mFen;

  function peindreEtiquette(c, w, h, o) {
    c.fillStyle = '#fbf0d8'; c.fillRect(0, 0, w, h);
    if (o.numero) { // cassette anonyme pendant la diffusion
      K7.rayures(c, 0, h - 62, w, 62); c.fillStyle = '#231a2e'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '150px "Bowlby One", Impact, sans-serif'; c.fillText('N° ' + o.numero, w / 2, 112); return;
    }
    const pw = 232;
    if (o.affiche) K7.cadrer(c, o.affiche, 0, 0, pw, h, true); else { c.fillStyle = '#3a2c4a'; c.fillRect(0, 0, pw, h); }
    c.fillStyle = '#231a2e'; c.fillRect(pw, 0, 6, h); K7.rayures(c, pw + 6, h - 44, w - pw, 44);
    c.strokeStyle = 'rgba(35,26,46,.16)'; c.lineWidth = 2; for (let y = 62; y < h - 50; y += 44) { c.beginPath(); c.moveTo(pw + 20, y); c.lineTo(w - 14, y); c.stroke(); }
    c.fillStyle = '#231a2e'; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; let px = 62, l; const lw = w - pw - 32;
    do { c.font = `${px}px "Permanent Marker", "Comic Sans MS", cursive`; l = K7.lignes(c, o.titre, lw); px -= 2; } while ((l.length * px * 1.05 > h - 74 || l.some(x => c.measureText(x).width > lw)) && px > 18);
    const lh = (px + 2) * 1.06, y0 = (h - 44) / 2 - (l.length - 1) * lh / 2 + px * .36; l.forEach((x, i) => c.fillText(x, pw + 20, y0 + i * lh));
  }

  K7.creerCassette = o => {
    gCorps = gCorps || boite(1.06, .6, .15, .035); gEtiq = gEtiq || new T.PlaneGeometry(.985, .53);
    mNoir = mNoir || matiere('#29232f', { roughness: .42 }); mFen = mFen || matiere('#fbf0d8', { roughness: .6 });
    const g = new T.Group(), corps = mesh(gCorps, mNoir); g.add(corps);
    const tex = dessin(540, 290, (c, w, h) => peindreEtiquette(c, w, h, o));
    const mat = new T.MeshStandardMaterial({ map: tex, roughness: .7, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: .34 }), face = mesh(gEtiq, mat, 0, 0, .0765, false); g.add(face);
    [-.24, .24].forEach(x => { const b = mesh(new T.CylinderGeometry(.095, .095, .01, 20), mFen, x, 0, -.078, false); b.rotation.x = Math.PI / 2; g.add(b); });
    g.userData = { corps, tex, mat, rafraichir(n) { Object.assign(o, n); tex.redessiner((c, w, h) => peindreEtiquette(c, w, h, o)); } };
    g.liberer = () => { g.removeFromParent(); tex.dispose(); mat.dispose(); };
    return g;
  };

  // La main : les cassettes sont accrochées à la caméra, en éventail en bas de l'écran
  K7.creerMain = salon => {
    const groupe = new T.Group(); salon.camera.add(groupe);
    const lampe = new T.PointLight('#fff1dd', 7, 7, 1.4); lampe.position.set(0, 1.2, -1.6); salon.camera.add(lampe);
    const D = 4, cartes = [], vols = [], ray = new T.Raycaster(), v = new T.Vector3(), q = new T.Quaternion();
    let survol = -1, choix = -1, active = false;

    function cible(i) {
      const n = cartes.length, a = salon.camera.aspect, hh = D * Math.tan(salon.camera.fov * Math.PI / 360), hw = hh * a, deux = a < .95 && n > 3;
      const par = deux ? Math.ceil(n / 2) : n, lg = deux ? Math.floor(i / par) : 0, k = deux ? i % par : i, nb = deux && lg ? n - par : par, u = k - (nb - 1) / 2;
      const w = Math.min(hw * 1.9 / par, deux ? hh * .52 : hh * .72), s = w / 1.12, h = .6 * s;
      let x = u * w, y = -hh + h * .62 + (deux ? (1 - lg) * h * 1.12 : 0) + hh * (deux ? .075 : .03), z = -D, r = deux ? 0 : -u * .035; if (!deux) y -= u * u * .013 * w;
      let e = s; if (i === survol && active) { y += h * .1; e *= 1.06; z += .12; r *= .4; } if (i === choix) { y += h * (deux ? .16 : .26); e *= 1.13; z += .3; r = 0; }
      return { x, y, z, r, e };
    }
    const main = {
      cartes, get survol() { return survol; }, get choix() { return choix; }, get active() { return active; },
      distribuer(memes) { // memes : [{id, titre, affiche}]
        this.vider(true); memes.forEach((m, i) => { const c = K7.creerCassette({ titre: m.titre, affiche: m.affiche }); c.userData.meme = m; c.position.set((i - memes.length / 2) * .5, -3.4, -D); c.rotation.z = (Math.random() - .5) * 1.2; c.userData.attente = i * .07; c.traverse(o => { o.castShadow = false; o.renderOrder = 5; }); cartes.push(c); groupe.add(c); });
        active = true; survol = choix = -1; K7.sons.jouer('jet');
      },
      affiche(id, img) { cartes.forEach(c => { if (c.userData.meme.id === id) c.userData.rafraichir({ affiche: img }); }); },
      viser(ndc) { if (!active) return -1; ray.setFromCamera(ndc, salon.camera); const h = ray.intersectObjects(cartes, true)[0]; return h ? cartes.findIndex(c => { let o = h.object; while (o && o !== c) o = o.parent; return !!o; }) : -1; },
      survoler(i) { if (i !== survol) { survol = i; if (i >= 0) K7.sons.jouer('survol'); return true; } return false; },
      choisir(i) { if (!active || i < 0 || i >= cartes.length) return; choix = i; K7.sons.jouer('clic'); },
      // position écran du haut de la carte choisie : le bouton « Envoyer » s'y accroche
      ancre(l, h) { const c = cartes[choix]; if (!c) return null; v.set(0, .3, .1); c.localToWorld(v); return salon.projeter(v, l, h); },
      envoyer(vers) { const c = cartes[choix]; if (!c) return; active = false; cartes.splice(choix, 1); choix = survol = -1; this.voler(c, vers); this.vider(); },
      vider(sec) { active = false; survol = choix = -1; cartes.splice(0).forEach((c, i) => { if (sec) c.liberer(); else { c.userData.part = i * .03; vols.push({ c, t: 0, d: .5, sortie: true, y: c.position.y }); } }); },
      // vol en cloche jusqu'à la fente du magnéto, puis la cassette est avalée
      voler(c, fin, o = {}) {
        salon.scene.attach(c); const f = salon.magneto.fente, s0 = c.scale.x;
        vols.push({ c, t: 0, d: o.duree || .72, p0: c.position.clone(), q0: c.quaternion.clone(), s0, f, fin, qf: new T.Quaternion().setFromEuler(new T.Euler(-Math.PI / 2, 0, 0)) }); K7.sons.jouer('jet');
      },
      // une cassette anonyme arrive du bas de l'écran (diffusion)
      inserer(numero, fin) { const c = K7.creerCassette({ numero }); groupe.add(c); c.position.set(0, -1.75, -3.4); c.scale.setScalar(.72); c.rotation.set(-.2, 0, (numero % 2 ? 1 : -1) * .2); this.voler(c, fin, { duree: .8 }); },
      maj(dt) {
        const dec = salon.decalage, hh = D * Math.tan(salon.camera.fov * Math.PI / 360); groupe.position.set(dec.x * hh, -dec.y * hh, 0); // la main reste au milieu de l'écran même quand la vue se décale
        cartes.forEach((c, i) => { if (c.userData.attente > 0) { c.userData.attente -= dt; return; } const t = cible(i), k = 13; c.position.set(damp(c.position.x, t.x, k, dt), damp(c.position.y, t.y, k, dt), damp(c.position.z, t.z, k, dt)); c.rotation.z = damp(c.rotation.z, t.r, k, dt); c.rotation.y = damp(c.rotation.y, i === survol && i !== choix ? .12 : 0, 9, dt); c.rotation.x = damp(c.rotation.x, i === choix ? 0 : -.1, 9, dt); c.scale.setScalar(damp(c.scale.x, t.e, k, dt)); const vif = i === choix ? .5 : choix >= 0 ? .2 : .34; c.userData.mat.emissiveIntensity = damp(c.userData.mat.emissiveIntensity, vif, 9, dt); });
        for (let i = vols.length - 1; i >= 0; i--) {
          const o = vols[i]; o.t += dt; const u = clamp(o.t / o.d, 0, 1);
          if (o.sortie) { o.c.position.y = o.y - lisse(u) * 2.4; if (u >= 1) { o.c.liberer(); vols.splice(i, 1); } continue; }
          const va = clamp(u / .72, 0, 1), e = lisse(va), av = clamp((u - .72) / .28, 0, 1), f = o.f; if (u > .5) salon.magneto.ouvrir(true);
          v.set(f.x, f.y, f.z + .78); o.c.position.lerpVectors(o.p0, v, e); o.c.position.y += Math.sin(va * Math.PI) * .55; o.c.position.z -= lisse(av) * 1.05;
          q.copy(o.q0).slerp(o.qf, lisse(va * 1.15)); o.c.quaternion.copy(q); o.c.scale.setScalar(lerp(o.s0, .98, e));
          if (av > 0 && !o.son) { o.son = true; K7.sons.jouer('inserer'); }
          if (u >= 1) { o.c.liberer(); vols.splice(i, 1); setTimeout(() => salon.magneto.ouvrir(false), 120); o.fin?.(); }
        }
        lampe.intensity = damp(lampe.intensity, cartes.length ? 7 : 0, 6, dt);
      }
    };
    return main;
  };
})();
