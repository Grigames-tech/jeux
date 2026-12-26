// Outils communs aux trois salles : ce qu'on peut viser, les petits mouvements, les textures dessinées, les objets qu'on ramasse, pose ou lance.
const Scene = (() => {
  const { v3 } = Rendu, B = new THREE.Box3(), HAUT = v3(0, 1, 0), dv = v3(), dq = new THREE.Quaternion();
  const texture = c => { const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = 8; return t; };
  function boiteDe(o) { // boîte d'un nœud, dans son propre repère
    const b = new THREE.Box3(); const va = (g, m) => { for (const c of g.children) { if (c.isMesh) { if (!c.geometry.boundingBox) c.geometry.computeBoundingBox(); B.copy(c.geometry.boundingBox); if (m) B.applyMatrix4(m); b.union(B); } else if (c.userData.p0) { c.updateMatrix(); const k = c.matrix.clone(); if (m) k.premultiply(m); va(c, k); } } }; va(o, null); return { o, c: b.getCenter(v3()), h: b.getSize(v3()).multiplyScalar(.5) };
  }
  function creer(S) {
    const K = { S, inter: [], tex: {}, anim: new Map(), obj: {}, tics: [] };
    K.n = n => S.noeuds[n]; K.p = n => { const q = S.pts[n]; return Rendu.pt(...q.p); }; K.a = n => S.pts[n].a; // angle de l'atelier : 0 = regarde vers -Y, soit +Z dans le jeu
    K.devant = (n, d, h = 0, cote = 0) => { const a = K.a(n), p = K.p(n); return p.add(v3(Math.sin(a) * d + Math.cos(a) * cote, h, Math.cos(a) * d - Math.sin(a) * cote)); };
    K.texture = (ref, c) => { // plaque une toile sur toutes les matières qui portent cette référence
      let t = c; if (!(c instanceof THREE.Texture)) { if (K.tex[ref]?.image === c) { K.tex[ref].needsUpdate = true; return K.tex[ref]; } t = texture(c); } K.tex[ref] = t; for (const m of S.mats) if (m.ref === ref && (m.nomM === 'image' || m.nomM === 'ecran')) m.uniforms.uMap.value = t; return t;
    };
    K.mats = ref => S.mats.filter(m => m.ref === ref);
    /* ---------- Viser ---------- */
    const mailles = (o, l = []) => { for (const c of o.children) c.isMesh ? l.push(c) : c.userData.p0 && mailles(c, l); return l; };
    K.clic = (nom, o) => {
      const l = (Array.isArray(nom) ? nom : [nom]).map(n => typeof n === 'string' ? S.noeuds[n] : n).filter(Boolean); const cibles = l.map(n => { const b = boiteDe(n); if (o.marge) b.h.addScalar(o.marge); const c = v3(), m = mailles(n); return { ...o, nom: n.name, boite: b, noeud: n, centre: () => c.copy(b.c).applyMatrix4(n.matrixWorld), eclaire: k => { for (const q of m) q.material.uniforms.uHi.value.setRGB?.(0, 0, 0) || q.material.uniforms.uHi.value.set(k * .42, k * .30, k * .12); o.surEclat?.(k); }, si: () => n.visible && (o.si ? o.si() : true) }; }); if (!o.vue) K.inter.push(...cibles); return Array.isArray(nom) ? cibles : cibles[0];
    };
    K.zone = (p, r, o) => { const c = typeof p === 'string' ? K.p(p) : p, q = { ...o, r, centre: () => c }; if (!o.vue) K.inter.push(q); return q; };
    /* ---------- Bouger en douceur ---------- */
    K.vers = (cle, but, vit, f) => { let a = K.anim.get(cle); if (!a) { K.anim.set(cle, a = { v: but, b: but, f, k: vit }); f(but); return a; } a.b = but; a.k = vit; a.f = f; return a; }; // glisse vers une valeur ; la première fois, y va tout droit
    K.saute = (cle, v) => { const a = K.anim.get(cle); if (a) { a.v = v; a.f(v); } };
    K.effet = (duree, f, fin) => { const e = { t: 0, d: duree, f, fin }; K.tics.push(e); return e; };
    K.tic = dt => { for (const a of K.anim.values()) if (a.v !== a.b) { const d = a.b - a.v; a.v = Math.abs(d) < .0015 * Math.max(1, Math.abs(a.b)) ? a.b : a.v + d * Math.min(1, dt * a.k); a.f(a.v); } for (const e of [...K.tics]) { e.t += dt; const u = Math.min(1, e.t / e.d); e.f(u, dt); if (u >= 1) { K.tics.splice(K.tics.indexOf(e), 1); e.fin?.(); } } };
    K.tourne = (nom, axe, a, base) => { const n = typeof nom === 'string' ? S.noeuds[nom] : nom; dq.setFromAxisAngle(axe === 'x' ? dv.set(1, 0, 0) : axe === 'y' ? dv.set(0, 1, 0) : dv.set(0, 0, 1), a); n.quaternion.copy(base || n.userData.q0).multiply(dq); };
    K.decale = (nom, x, y, z) => { const n = S.noeuds[nom]; dv.set(x, y, z).applyQuaternion(n.userData.q0); n.position.copy(n.userData.p0).add(dv); };
    /* ---------- Gros plan sur un point ---------- */
    K.vue = (p, o) => { const c = typeof p === 'string' ? K.p(p) : p.clone(), a = o.a ?? (typeof p === 'string' ? K.a(p) : 0), h = o.h || 0, d = o.d || .7; return { oeil: c.clone().add(v3(Math.sin(a) * d * Math.cos(h) + Math.cos(a) * (o.cote || 0), Math.sin(h) * d, Math.cos(a) * d * Math.cos(h) - Math.sin(a) * (o.cote || 0))), cible: c, fov: 46, ...o }; };
    /* ---------- Objets qu'on ramasse ---------- */
    K.objets = (defs, places) => {
      K.places = places; for (const k in defs) { const n = S.noeuds[defs[k].noeud || k]; const o = K.obj[k] = { k, ...defs[k], titre: defs[k].n, n, repos: { p: n.position.clone(), q: n.quaternion.clone(), pa: n.parent }, loc: null, vol: null }; o.clic = K.clic(n, { txt: () => 'Ramasser ' + o.titre[0].toLowerCase() + o.titre.slice(1), prio: .35, marge: o.marge ?? .03, jeu: o.jeu ?? .6, si: () => { const l = Jeu.S?.q.ob[k]; return !o.vol && (l === 'o' ? !Regles.FILMS[Jeu.S.f].cache?.(Jeu.S, k) && (!o.si || o.si()) : Array.isArray(l) || typeof l === 'string' && l[0] === 'p' && !!Regles.FILMS[Jeu.S.f].reprend?.(Jeu.S, k, l)); }, f: () => Jeu.faire('prend', k) }); }
    };
    const qPlat = new THREE.Quaternion();
    K.poserObjets = (st, moi) => {
      for (const k in K.obj) { const o = K.obj[k], l = st.q.ob[k], cle = JSON.stringify(l); if (o.loc === cle && !(typeof l === 'string' && l[0] === 'j')) continue; o.loc = cle; const n = o.n; if (o.vol) continue; if (l === 'x') { n.visible = false; continue; } if (l === 'o') { o.repos.pa.add(n); n.position.copy(o.repos.p); n.quaternion.copy(o.repos.q); n.scale.setScalar(1); n.visible = true; o.sale = 1; continue; }
        if (Array.isArray(l)) { S.g.add(n); n.position.set(l[0], l[1] + (o.haut || .02), l[2]); qPlat.setFromAxisAngle(HAUT, (l[0] * 7 + l[2] * 13) % 6.28); n.quaternion.copy(qPlat).multiply(o.repos.q); if (o.couche) n.quaternion.copy(qPlat).multiply(o.couche); n.scale.setScalar(1); n.visible = true; o.sale = 1; continue; }
        if (l[0] === 'p') { const p = K.places(k, l.slice(1)); if (!p) { n.visible = false; continue; } (p.pa || S.g).add(n); n.position.copy(p.p); if (p.q) n.quaternion.copy(p.q); n.scale.setScalar(p.k || 1); n.visible = true; o.sale = 1; continue; }
        const j = +l.slice(1), av = Jeu.avatar(j); if (j === moi || !av) { n.visible = false; continue; } const main = av.N.avantG; if (n.parent !== main) { main.add(n); n.position.set(.02, -.30, .05); n.quaternion.copy(o.main?.q || o.repos.q); n.scale.setScalar(o.main?.k || .8); } n.visible = Object.values(K.obj).find(x => st.q.ob[x.k] === l) === o; o.sale = 1;
      }
    };
    K.voler = (k, de, l) => { const o = K.obj[k]; if (!o || !Array.isArray(l)) return; const n = o.n, a = de.clone(), b = v3(l[0], l[1] + (o.haut || .02), l[2]), h = .25 + a.distanceTo(b) * .14; o.vol = 1; S.g.add(n); n.visible = true; n.scale.setScalar(1); const q = o.repos.q; K.effet(.32 + a.distanceTo(b) * .07, u => { n.position.lerpVectors(a, b, u); n.position.y += Math.sin(u * Math.PI) * h; qPlat.setFromAxisAngle(HAUT, u * 9); n.quaternion.copy(qPlat).multiply(q); Rendu.eclairerNoeud(S, n); }, () => { o.vol = null; o.loc = null; Son.joue('poser', { p: b }); if (Jeu.S) K.poserObjets(Jeu.S, Jeu.moi); }); };
    K.vignettes = () => { for (const k in K.obj) K.obj[k].ic ||= vignette(K.obj[k].n, K.obj[k].angle); };
    /* ---------- Lumière sur ce qui bouge ---------- */
    const liste = Object.values(S.noeuds).filter(n => n.userData.mailles); let tour = 0; K.eclairer = (tout) => { const n = tout ? liste.length : Math.min(liste.length, 14); for (let i = 0; i < n; i++) { const o = liste[tour = (tour + 1) % liste.length]; if (o.visible) Rendu.eclairerNoeud(S, o); } }; K.liste = liste;
    return K;
  }
  // Petite photo d'un objet, pour le sac
  function vignette(n, ang) {
    const R = Rendu.R, k = 112, rt = new THREE.WebGLRenderTarget(k, k, { samples: 4, encoding: THREE.LinearEncoding }), sc = new THREE.Scene(), g = new THREE.Group(), par = n.parent, p = n.position.clone(), q = n.quaternion.clone(), s = n.scale.x, vis = n.visible, c0 = Rendu.C.uCam.value.clone(), tor = Rendu.C.uTC.value.map(c => c.clone()), b0 = Rendu.C.uBrume.value.w, nb = Rendu.C.uNB.value.w, ex = Rendu.C.uExp.value;
    n.visible = true; sc.add(g); g.add(n); n.position.set(0, 0, 0); n.quaternion.identity(); n.scale.setScalar(1); const bo = boiteDe(n), cam = new THREE.PerspectiveCamera(24, 1, .01, 20), r = bo.h.length() || .1; g.rotation.set(...(ang || [.75, .55, 0])); g.updateMatrixWorld(true); const c = bo.c.clone().applyMatrix4(n.matrixWorld); cam.position.set(c.x, c.y, c.z + r * 4.7); cam.lookAt(c); cam.updateMatrixWorld(); Rendu.C.uCam.value.copy(cam.position); Rendu.C.uTC.value.forEach(x => x.set(0, 0, 0)); Rendu.C.uBrume.value.w = 0; Rendu.C.uNB.value.w = 0; Rendu.C.uExp.value = 1; const sauve = []; n.traverse(o => { if (o.isMesh) { if (o.material.nomM === 'glace') { o.material.uniforms.uHi.value.set(.30, .40, .46); setTimeout(() => o.material.uniforms.uHi.value.set(0, 0, 0), 0); } const a = o.material.uniforms.uAmb.value; sauve.push([a, a.map(x => x.clone())]); [[1.5, 1.4, 1.2], [.5, .5, .6], [1.9, 1.8, 1.6], [.3, .3, .35], [1.7, 1.6, 1.4], [.3, .3, .4]].forEach((v, i) => a[i].set(...v)); } });
    const cc = R.getClearColor(new THREE.Color()), ca = R.getClearAlpha(); R.setClearColor(0, 0); R.setRenderTarget(rt); R.clear(); R.render(sc, cam); const d = new Uint8Array(k * k * 4); R.readRenderTargetPixels(rt, 0, 0, k, k, d); R.setRenderTarget(null); R.setClearColor(cc, ca); for (const [a, v] of sauve) a.forEach((x, i) => x.copy(v[i])); (par || new THREE.Group()).add(n); n.position.copy(p); n.quaternion.copy(q); n.scale.setScalar(s); n.visible = vis; Rendu.C.uCam.value.copy(c0); Rendu.C.uTC.value.forEach((x, i) => x.copy(tor[i])); Rendu.C.uBrume.value.w = b0; Rendu.C.uNB.value.w = nb; Rendu.C.uExp.value = ex; rt.dispose();
    return Dessins.toile(k, k, g2 => { const im = g2.createImageData(k, k); for (let y = 0; y < k; y++) for (let x = 0; x < k; x++) { const i = ((k - 1 - y) * k + x) * 4, j = (y * k + x) * 4; for (let e = 0; e < 3; e++) im.data[j + e] = 255 * (d[i + e] / 255) ** (1 / 2.2); im.data[j + 3] = d[i + 3]; } g2.putImageData(im, 0, 0); });
  }
  /* ---------- Un câble souple entre deux points ---------- */
  function cable(mat, seg = 22, cotes = 7, r = .008) {
    const g = new THREE.BufferGeometry(), nv = (seg + 1) * cotes, P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), ix = []; for (let i = 0; i < seg; i++) for (let j = 0; j < cotes; j++) { const a = i * cotes + j, b = i * cotes + (j + 1) % cotes, c = a + cotes, d = b + cotes; ix.push(a, c, b, b, c, d); } g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(nv * 2), 2)); g.setAttribute('uv2', new THREE.BufferAttribute(new Float32Array(nv * 2), 2)); g.setAttribute('color', new THREE.BufferAttribute(new Uint8Array(nv * 4).fill(255), 4, true)); g.setIndex(ix); const m = new THREE.Mesh(g, mat); m.frustumCulled = false; const t = v3(), u = v3(), w = v3(), q = v3(), q2 = v3();
    m.tendre = f => { for (let i = 0; i <= seg; i++) { f(i / seg, q); f(Math.min(1, i / seg + .01), q2); t.copy(q2).sub(q); if (i === seg) { f(.99, q2); t.copy(q).sub(q2); } t.normalize(); u.set(0, 0, 1); if (Math.abs(t.z) > .9) u.set(1, 0, 0); w.crossVectors(t, u).normalize(); u.crossVectors(w, t); for (let j = 0; j < cotes; j++) { const a = j / cotes * 6.2832, c = Math.cos(a), s = Math.sin(a), k = (i * cotes + j) * 3; for (const [e, x] of [[0, 'x'], [1, 'y'], [2, 'z']]) { N[k + e] = w[x] * c + u[x] * s; P[k + e] = q[x] + N[k + e] * r; } } } g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true; }; return m;
  }
  // Donne à une forme simple de three.js les attributs que nos matières attendent
  function forme(g, m) { const n = g.attributes.position.count; if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(n * 2), 2)); g.setAttribute('uv2', new THREE.BufferAttribute(new Float32Array(n * 2), 2)); g.setAttribute('color', new THREE.BufferAttribute(new Uint8Array(n * 4).fill(255), 4, true)); return new THREE.Mesh(g, m); }
  const lin = h => { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255].map(x => (x / 255) ** 2.2); };
  function matiere(S, genre, coul, o) { const m = Rendu.matiere(genre, 'm', S, o); if (coul) m.uniforms.uTeinte.value.set(...lin(coul)); return m; }
  return { creer, texture, boiteDe, vignette, cable, forme, matiere, lin };
})();
