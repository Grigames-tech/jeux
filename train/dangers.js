// Les dangers de la deuxième partie : leurs règles vues par un joueur, leurs gestes et leur place à l'écran.
const Dangers = (() => {
  const { N, W, borne } = Monde, { parVoiture, commun } = Matiere, PI = Math.PI, tourne = a => Math.atan2(Math.sin(a), Math.cos(a));
  let X, chefG, tainG, langG, rougeG, mann = null, vuChef = 0, colere = 0, pasChef = 0, avChef = null, pasTain = 0, avTain = null, voixFaute = 0;
  const ORDRES = [
    { t: 'Accroupissez-vous.', e: 'Accroupis-toi', rate: () => X.moi.bas < .5 }, { t: 'Éteignez votre lanterne.', e: 'Éteins ta lanterne', rate: () => X.moi.lampe },
    { t: 'Ne bougez plus.', e: 'Ne bouge plus', rate: () => X.moi.v > .4 }, { t: 'Regardez derrière vous.', e: 'Regarde vers l’arrière', rate: () => Math.cos(X.moi.ry) > -.35 }
  ];
  function preparer(x) {
    X = x; const sc = X.sc, pose = (g, u) => { g.userData.u = u; g.visible = false; sc.add(g); return g; }; let u = parVoiture(); chefG = Effets.opaque(pose(Creatures.chef(u), u)); u = parVoiture(); tainG = pose(Creatures.tain(u), u); u = parVoiture(); langG = pose(Creatures.langue(u), u);
    rougeG = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 2.2), new THREE.ShaderMaterial({ uniforms: { uK: { value: 0 }, uT: commun.uT }, vertexShader: 'varying vec2 vU; void main(){ vU=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'precision highp float; varying vec2 vU; uniform float uK,uT; void main(){ float a=smoothstep(0.,.3,vU.x)*smoothstep(1.,.7,vU.x); a*=.55+.45*sin(vU.y*26.-uT*22.); gl_FragColor=vec4(vec3(1.,.16,.12)*a*uK*.5,1.); }', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide })); rougeG.rotation.x = -PI / 2; rougeG.visible = false; rougeG.renderOrder = 5; sc.add(rougeG);
  }
  function commence() { mann = null; vuChef = colere = 0; avChef = avTain = null; voixFaute = 0; for (const g of [chefG, tainG, langG, rougeG]) g.visible = false; }
  function etat(T, m) { // positions des monstres à cet instant
    const { w, L, moi } = X; m.ch = Math.abs((L.cuisine ?? -9) - moi.i) < 3 ? Monde.chef(w, L, T) : null; m.ta = Math.abs((L.glaces ?? -9) - moi.i) < 2 ? Monde.reflet(w, L, T) : null; m.vx = Monde.voix(w, L, T); m.lg = moi.i >= 29 ? Monde.langue(w, L, T, m.g) : null;
  }

  /* ---------- Le Chef ---------- */
  const dosChef = c => ({ x: c.x + Math.sin(c.ry) * .42, s: c.s - Math.cos(c.ry) * .42 });
  function chef(dt, T, m) {
    const { moi, L, sur, blesse } = X, c = m.ch; X.vu = 0; colere = Math.max(0, colere - dt * .8); if (!c || moi.i !== c.i) { vuChef = Math.max(0, vuChef - dt); return 0; }
    if (moi.s > .4) sur.apprend('chef'); const dx = moi.x - c.x, ds = moi.s - c.s, d = Math.hypot(dx, ds), a = Math.abs(tourne(Math.atan2(-dx, ds) - c.ry)), S = L[c.i].s0;
    const vu = !c.goute && a < (d < 1.5 ? 1.45 : .9) && d < 9 && Monde.voit(L, { x: c.x, y: 1.62, s: S + c.s }, { x: moi.x, y: moi.bas > .55 ? .55 : moi.y, s: S + moi.s }); if (vu && T > moi.gel) vuChef += dt / [1.25, .85, .55][X.w.n] * (d < 3 ? 1.5 : 1); else vuChef = Math.max(vuChef < 0 ? vuChef + dt : 0, vuChef - dt * .7);
    X.vu = borne(vuChef, 0, 1); if (vuChef >= 1) { vuChef = -3.4; colere = 1; // il se calme trois secondes : le temps de filer
      Son.joue('chef', [c.x, 1.7, -S - c.s]); blesse(1, 'chef'); }
    if (d < .66 && T > moi.gel && vuChef > -.4) { vuChef = -3.4; colere = 1; moi.vx += dx / (d || 1) * 5; moi.vs += ds / (d || 1) * 5; Son.joue('chef', [c.x, 1.7, -S - c.s]); blesse(1, 'chef'); }
    return Math.max(borne(1 - d / 7, 0, 1) * .55, X.vu);
  }

  /* ---------- Les mannequins ---------- */
  // Un seul joueur les fait bouger (le premier présent dans la voiture) ; il envoie leurs places aux autres.
  const presents = i => { const { moi, amis } = X, l = []; if (moi.etat === 'vif' && moi.i === i && !moi.cache) l.push({ c: moi.c, x: moi.x, s: moi.s, ry: moi.ry, y: moi.y, moi: 1 }); for (const a of amis.values()) if (a.vif && a.i === i) l.push({ c: a.c, x: a.x, s: a.s, ry: a.ry, y: a.bas ? .85 : 1.62, a }); return l.sort((p, q) => p.c - q.c); };
  function regarde(p, q, v) { // p regarde-t-il q ?
    const dx = q.x - p.x, ds = q.s - p.s, d = Math.hypot(dx, ds); if (d < .001 || (-Math.sin(p.ry) * dx + Math.cos(p.ry) * ds) / d < .50) return false; const o = { x: p.x, y: p.y, s: p.s }; for (const y of [1.72, 1.15]) if (!v.murs.some(k => Monde.coupe(k, o, { x: q.x, y, s: q.s }))) return true; return false;
  }
  function mannequins(dt, T, m) {
    const { L, moi, w, sur, blesse, fum } = X, i = L.costumes, v = L[i]; if (i == null || Math.abs(moi.i - i) > 2) return 0; if (!mann || mann.i !== i) mann = { i, q: v.mann.map((q, k) => ({ x: q.x, s: q.s, ry: q.ry, n: k, repos: 0, d: 0, v: 0 })) };
    const P = presents(i); if (!P.length) return 0; let peur = 0; const chefDe = P[0], V = [1.05, 1.4, 1.8][w.n];
    if (chefDe.a) { const r = chefDe.a.mann; if (r) mann.q.forEach((q, k) => { const b = r[k]; if (!b) return; const d = Math.hypot(b[0] - q.x, b[1] - q.s); if (d > 2.5) { q.x = b[0]; q.s = b[1]; } else { const f = Math.min(1, dt * 12); q.x += (b[0] - q.x) * f; q.s += (b[1] - q.s) * f; } q.ry = b[2]; q.n = b[3]; }); }
    else { const loin = q => Math.min(...P.map(p => Math.hypot(p.x - q.x, p.s - q.s))), actifs = new Set(mann.q.filter(q => T >= q.repos).sort((a, b) => loin(a) - loin(b)).slice(0, [1, 2, 3][w.n])); mann.q.forEach((q, k) => {
      if (T < q.repos || !actifs.has(q)) { q.v = 0; return; } let c = null, dc = 7.5; for (const p of P) { if (p.s < .7) continue; const d = Math.hypot(p.x - q.x, p.s - q.s); if (d < dc) { dc = d; c = p; } } if (!c || P.some(p => regarde(p, q, v))) { q.v = 0; return; }
      if (dc < .58) { if (c.a || c.touche) { q.touche = T; } return; }
      const droit = !v.murs.some(z => z.y1 > 1 && Monde.coupe(z, { x: q.x, y: .9, s: q.s }, { x: c.x, y: .9, s: c.s })); let tx = c.x, ts = c.s; if (!droit) { const e = Math.sign(c.s - q.s); ts = q.s + e * .5; tx = Monde.chemin(v, ts); if (Math.abs(q.x - tx) > .35) { ts = q.s; } } q.v = Math.min(V, q.v + dt * 7); const dx = tx - q.x, ds = ts - q.s, l = Math.hypot(dx, ds) || 1; let x = q.x + dx / l * q.v * dt, s = q.s + ds / l * q.v * dt; for (const o of mann.q) if (o !== q) { const a = x - o.x, b = s - o.s, r = Math.hypot(a, b); if (r < .5 && r > .001) { x += a / r * (.5 - r); s += b / r * (.5 - r); } }
      [x, s] = Monde.pousser(v, x, s, 1.7, false, .23); q.d += Math.hypot(x - q.x, s - q.s); q.x = x; q.s = borne(s, .8, v.len - .4); q.ry = Math.atan2(-(c.x - q.x), c.s - q.s); q.n = dc < 1.7 ? 5 : (k + Math.floor(q.d / .7)) % 5;
    }); }
    for (const [k, q] of mann.q.entries()) { const d = Math.hypot(q.x - moi.x, q.s - moi.s); if (moi.i !== i || moi.etat !== 'vif') continue; if (d < 5) peur = Math.max(peur, (1 - d / 5) * .8); q.contact = d < .66 && T > (q.repos || 0) && moi.s > .6 && !regarde({ x: moi.x, s: moi.s, ry: moi.ry, y: moi.y }, q, v) ? (q.contact || 0) + dt : 0; if (q.contact > .22) { q.contact = 0; if (blesse(1, 'mannequin')) { Son.joue('bois', [q.x, 1.2, -v.s0 - q.s]); renvoie(k, T); } } }
    if (!chefDe.a) mann.q.forEach((q, k) => { if (q.touche && T - q.touche > 120) { q.touche = 0; renvoie(k, T); } }); if (moi.i === i && moi.s > .5) sur.apprend('mannequins'); return peur;
  }
  function renvoie(k, T) { const v = X.L[mann.i], q = mann.q[k], o = v.mann[k]; for (let n = 0; n < 12; n++) X.fum.emet(q.x + (Math.random() - .5) * .5, .3 + Math.random() * 1.5, -v.s0 - q.s + (Math.random() - .5) * .5, (Math.random() - .5) * .8, .3, (Math.random() - .5) * .8, .3, .9, .9, [.35, .30, .26], .35); Object.assign(q, { x: o.x, s: o.s, ry: o.ry, repos: T + 8000, d: 0, v: 0, n: k }); for (const z of mann.q) if (z !== q) z.repos = Math.max(z.repos || 0, T + 3000); }
  const etatMannequins = () => { const { moi, L } = X; if (!mann || moi.i !== L.costumes || moi.etat !== 'vif') return null; const P = presents(mann.i); return P[0]?.moi ? mann.q.map(q => [Math.round(q.x * 100), Math.round(q.s * 100), Math.round(tourne(q.ry) * 100), q.n]) : null; };

  /* ---------- Monsieur Tain, la Voix, les trous, la langue ---------- */
  function tain(T, m) {
    const { moi, sur, blesse, faits, L } = X, r = m.ta; if (!r || moi.i !== r.i) return 0; if (moi.s > .4) sur.apprend('glaces'); const d = Math.hypot(moi.x - r.x, moi.s - r.s), repos = T < (faits.get('tain') ?? -1e9) + 5000; if (d < .56 && !repos) { if (blesse(1, 'tain')) { faits.set('tain', T); Son.joue('verre', [r.x, 1.5, -L[r.i].s0 - r.s]); } } return repos ? 0 : borne(1 - d / 4.5, 0, 1) * .8;
  }
  function voix(dt, T, m) {
    const { moi, sur, blesse, faits, L } = X, v = m.vx; if (!v || Math.abs(v.i - moi.i) > 3 || ['bar', 'fuite', 'tender', 'loco'].includes(L[moi.i].type)) return 0; const O = ORDRES[v.o], k = 'voix' + v.id;
    if (v.phase < 2 && !faits.has(k)) { faits.set(k, 1); voixFaute = 0; Son.joue('annonce', null, { o: v.o }); sur.annonce(v.o, O, Monde.VOIX[0] + Monde.VOIX[1] - v.u); } if (moi.cache) { if (v.phase === 2) faits.set(k, 3); return v.phase < 3 ? .25 : 0; }
    X.ordre = v.phase < 3 ? { ...O, o: v.o, f: v.f, phase: v.phase, ok: !O.rate() } : null; if (v.phase === 2 && faits.get(k) < 2) { voixFaute = O.rate() ? voixFaute + dt : Math.max(0, voixFaute - dt); if (voixFaute > .3) { faits.set(k, 2); Son.joue('larsen'); blesse(1, 'voix'); } } if (v.phase === 3 && faits.get(k) === 1) { faits.set(k, 3); moi.pieces += 2; Son.joue('piece'); sur.note('La Compagnie vous remercie : 2 pièces.', 'piece'); sur.exploit?.('voix'); sur.etat(); } return v.phase === 1 ? .3 : v.phase === 2 ? .5 : .2;
  }
  function trous(T) { // la voiture éventrée
    const { moi, L, sur, blesse } = X, v = L[moi.i]; if (!v.trous.length || moi.etat !== 'vif') return; if (moi.s > .5) sur.apprend('eventree'); for (const h of v.trous) if (moi.s > h.s0 + .13 && moi.s < h.s1 - .13 && moi.x > h.x0 - 1 && moi.x < h.x1 + 1 && (h.x0 < -1.5 ? moi.x < h.x1 - .08 : moi.x > h.x0 + .08)) { const b = h.s0 - .34; moi.s = b; moi.x = Monde.chemin(v, b); moi.vx = moi.vs = 0; Effets.etat.voile = 1; Son.joue('chute'); if (!blesse(1, 'chute')) return; sur.note('Tu te rattrapes au marchepied, de justesse.'); return; }
  }
  function langue(T, m) {
    const { moi, blesse, faits, sur, w } = X, l = m.lg; if (!l || moi.i !== N) return 0; const k = 'langue' + l.id; if (l.annonce && !faits.has(k)) { faits.set(k, 1); Son.joue('bave', [l.c === 0 ? -1.2 : l.c === 1 ? 1.2 : 0, 1.4, -m.g.s, 5]); sur.langue?.(l.c); }
    if (l.frappe && faits.get(k) !== 2) { const pris = l.c === 0 ? moi.x < -.42 : l.c === 1 ? moi.x > .42 : moi.bas < .5; if (faits.get(k) === 1) { faits.set(k, 1.5); Son.joue('fouet', [0, 1.4, -X.pos() + 1]); } if (pris && !w.E && !w.Y) { faits.set(k, 2); blesse(1, 'langue'); moi.vx += l.c === 0 ? 4 : l.c === 1 ? -4 : 0; } } return .5;
  }
  /* ---------- Cinéma, bains, jouets, aquarium ---------- */
  function cinema(dt, T) { // debout dans le faisceau, on gâche la séance
    const { moi, L, sur, blesse, fois } = X, v = L[moi.i]; if (v.type !== 'cinema' || moi.etat !== 'vif') { moi.gene = 0; return 0; } const dans = moi.s > 1.9 && moi.s < v.ecran.s - .1 && [0, .16].some(e => Monde.faisceau(v, moi.x, moi.y - e, moi.s)), av = moi.gene || 0; moi.gene = borne(av + (dans ? dt / [1.7, 1.25, .95][X.w.n] : -dt / 1.3), 0, 1.02);
    if (moi.gene > .30 && av <= .30 && fois('chut', 1600)) { const d = v.public.length ? v.public.reduce((a, q) => Math.abs(q.s - moi.s) < Math.abs(a.s - moi.s) ? q : a) : { x: 1, s: moi.s }; Son.joue('chut', [d.x, 1.2, -v.s0 - d.s]); sur.note('« Chut ! Baissez-vous ! »'); } X.vu = Math.max(X.vu, moi.gene); if (moi.gene >= 1) { moi.gene = .1; Son.joue('huee', [0, 1.3, -v.s0 - moi.s]); blesse(1, 'public'); } return moi.gene * .7;
  }
  function vapeur(T) { const { moi, L, w, blesse } = X, v = L[moi.i]; if (!v.jets.length || moi.etat !== 'vif') return 0; let p = 0; v.jets.forEach((q, k) => { const j = Monde.jet(w, L, moi.i, k, T), d = Math.abs(moi.s - q.s), P = [Math.sign(v.robinets[k].x) * 1.5, 1.36, -v.s0 - q.s]; if (j.a > 0 && X['jet' + k] !== 1) { X['jet' + k] = 1; Son.joue('siffle', P); } if (j.f > .5 && X['jet' + k] !== 2) { X['jet' + k] = 2; Son.joue('vapeur', P, { d: 1.2 }); } if (!j.f) X['jet' + k] = 0; if (d < 2.2 && j.f) p = Math.max(p, .4 * (1 - d / 2.2)); if (j.danger && d < .40 && moi.bas < .55 && !moi.cache) { if (blesse(1, 'vapeur')) moi.vs += (moi.s < q.s ? -1 : 1) * 4.5; } }); return p; }
  function diables(T) { const { moi, L, w, blesse } = X, v = L[moi.i]; if (!v.diables.length || moi.etat !== 'vif') return 0; let p = 0; v.diables.forEach((q, k) => { const e = Monde.diable(w, L, moi.i, k, T), dx = moi.x - q.x, ds = moi.s - q.s, d = Math.hypot(dx, ds), P = [q.x, .7, -v.s0 - q.s], n = 'dia' + k; if (e.u > 0 && e.u < 1 && d < 7 && Math.floor(e.u * 9) !== X[n]) { X[n] = Math.floor(e.u * 9); Son.joue('manivelle', P, { n: X[n] }); } if (e.f > .4 && e.u === 1 && X[n] !== 99) { X[n] = 99; if (d < 9) Son.joue('ressort', P); } if (!e.u) X[n] = -1; if (d < 2 && e.u) p = Math.max(p, .45 * e.u * (1 - d / 2.4)); if (e.danger && d < .98 && blesse(1, 'diable')) { moi.vx += dx / (d || 1) * 5; moi.vs += ds / (d || 1) * 5; } }); return p; }
  // La main dans le bassin : le brochet est-il de ce côté ?
  function brochet(T) { const { moi, L, w, blesse, sur } = X, v = L[moi.i]; if (v.type !== 'aquarium' || moi.etat !== 'vif' || w.K >> moi.i & 1) return 0; const B = v.vasque, a = Monde.brochet(w, L, moi.i, T).a, b = Math.atan2((moi.s - B.s) / B.b, (moi.x - B.x) / B.a), d = Math.abs(tourne(a - b)); X.brochet = d; const dedans = X.cible?.k === 'cle' && X.tenu > .06; if (dedans && fois2('plouf', T, 900)) Son.joue('plouf', [B.x, .7, -v.s0 - B.s]); if (dedans && d < .95) { X.lache(); Son.joue('mord', [B.x, .7, -v.s0 - B.s]); if (blesse(1, 'brochet')) sur.note('Le brochet t’a mordu. Attends qu’il soit de l’autre côté.'); } return dedans ? .5 : 0; }
  const fois2 = (k, T, d) => { if (T - (X['f_' + k] ?? -1e9) < d) return false; X['f_' + k] = T; return true; };
  function menaces(dt, T, m) { X.ordre = null; X.vu = 0; const p = [chef(dt, T, m), mannequins(dt, T, m), tain(T, m), voix(dt, T, m), langue(T, m), cinema(dt, T), vapeur(T), diables(T), brochet(T)]; trous(T); return Math.max(...p); }

  /* ---------- Gestes ---------- */
  const HEURES = h => h ? `${h} h` : '12 h';
  function cibles(add, T) {
    const { moi, w, L, sur, blesse, faits, m } = X, i = moi.i, v = L[i]; cibles2(add, T);
    if (v.type === 'cuisine') {
      const pris = w.K >> i & 1, n = w.N.at(-1) ?? -1e9; if (T - n > 14000) add('sonnette', v.sonnette.x, v.sonnette.y + .06, v.sonnette.s - .2, 'Sonner le Chef', .25, () => { w.N.push(Math.round(T)); if (w.N.length > 6) w.N.shift(); Son.joue('sonnette', [0, 1, -L[i].s0 - v.sonnette.s]); }, { r: 1.7, plus: .02 });
      const c = m?.ch; if (c && !pris && Math.hypot(c.x - moi.x, c.s - moi.s) < 1.9) { const b = dosChef(c); add('cle', b.x, .99, b.s, 'Décrocher la clé dans son dos', .5, () => { w.K |= 1 << i; Son.joue('cle'); sur.note('Tu as sa clé. File avant qu’il ne se retourne.', 'cle'); sur.exploit?.('chef'); }, { r: 1.55, plus: .12 }); }
    }
    if (v.type === 'horloge' && !(w.K >> i & 1)) {
      const h = w.A[4] % 12; add('aiguille', v.cadran.x, v.cadran.y, v.cadran.s, `Avancer l’aiguille (${HEURES(h)})`, .16, () => { w.A[4]++; Son.joue('cran', [v.cadran.x, v.cadran.y, -L[i].s0 - v.len]); }, { r: 1.7, suite: 1 });
      add('chainette', v.chainette.x, v.chainette.y, v.chainette.s, 'Tirer la chaînette du coucou', .35, () => { if (h === v.heure % 12) { w.K |= 1 << i; Son.joue('carillon', [0, 1.6, -L[i].s0 - v.len]); sur.note(`${v.heure} h pile : la porte se déverrouille.`); } else { faits.set('coucou', T); Son.joue('coucou', [v.chainette.x, 1.8, -L[i].s0 - v.len]); setTimeout(() => blesse(1, 'coucou'), 160); } }, { r: 1.7 });
    }
    if (v.type === 'aiguillage' && !(w.K >> i & 1)) v.leviers.forEach((q, k) => add('levier' + k, q.x, 1.32, q.s, 'Basculer le levier', .22, () => { w.A[k]++; Son.joue('levier', [q.x, 1.2, -L[i].s0 - q.s]); if (Monde.feux(w, v) === 31) { w.K |= 1 << i; Son.joue('debloque'); sur.note('Cinq feux verts : la porte se déverrouille.'); } }, { r: 1.75, large: .02 }));
  }
  // Ce qui se passe sous les doigts dans les nouvelles voitures
  function cibles2(add, T) {
    const { moi, w, L, sur, blesse, faits } = X, i = moi.i, v = L[i], S0 = -L[i].s0, fait = w.K >> i & 1;
    if (v.type === 'biblio' && !fait) v.livres.forEach((q, k) => add('livre' + k, q.x - q.c * .10, q.y + .15, q.s, `Tirer le livre « ${Monde.SYMB[q.sy]} »`, .55, () => { const P = [q.x, q.y, S0 - q.s]; if (q.sy === v.signe) { w.K |= 1 << i; Son.joue('page', P); setTimeout(() => Son.joue('glisse', [0, 1, S0 - v.len]), 220); sur.note('Un déclic. Le rayonnage du fond glisse sur le côté.'); } else { faits.set('livre' + k, T); Son.joue('mord', P); setTimeout(() => blesse(1, 'livre'), 140); } }, { r: 1.8 }));
    if (v.type === 'jeux' && !fait) { const J = v.jeu, b = Monde.bonneteau(w, L, i, T), joue = faits.get('mise') === b.k; if (b.phase < 2 || joue) add('tapis', J.x, J.y + .08, J.s, joue ? 'Attends la prochaine manche' : b.phase ? 'Il mélange : suis la clé des yeux' : 'Regarde sous quel gobelet est la clé', 9, () => {}, { r: 1.9, non: 1, large: .1 }); else for (let k = 0; k < 3; k++) add('gobelet' + k, J.x - J.c * .02, J.y + .07, J.s + b.places[k].s, 'Soulever ce gobelet', .22, () => { faits.set('mise', b.k); faits.set('gobelet', { t: T, k, b: b.bon }); const P = [J.x, J.y, S0 - J.s]; Son.joue('gobelet', P); if (k === b.bon) { setTimeout(() => { w.K |= 1 << i; Son.joue('cle'); sur.note('Gagné : la clé est à toi.', 'cle'); sur.etat(); }, 520); sur.exploit?.('gobelets'); } else setTimeout(() => { if (moi.pieces >= 2) { moi.pieces -= 2; Son.joue('piece', null, { n: 2 }); sur.note('Perdu. Le croupier te prend 2 pièces.', 'piece'); sur.etat(); } else { sur.note('Perdu, et tu n’as pas de quoi payer.'); blesse(1, 'croupier'); } }, 560); }, { r: 1.9 }); }
    if (v.type === 'bains' && !fait) v.robinets.forEach((q, k) => { if (!(w.C[i] >> k & 1)) add('robinet' + k, q.x, q.y, q.s, 'Fermer le robinet', 1.5, () => { w.C[i] |= 1 << k; const n = [1, 2, 4].filter(b => w.C[i] & b).length; Son.joue('vanne', [q.x, q.y, S0 - q.s]); if (n === 3) { Son.joue('debloque'); sur.note('La pression tombe : la porte se déverrouille.'); } else sur.note(`Robinet fermé. Encore ${3 - n}.`); }, { r: 1.8 }); });
  }
  const refus = v => ({ livre: ['Bloquée par un rayonnage', 'Le livre ouvert à l’entrée montre un dessin. Tire le gros livre qui porte le même au dos.'], jeu: ['Fermée à clé', 'Le croupier cache la clé sous un gobelet. Ne la quitte pas des yeux.'], robinets: [`Bloquée par la vapeur : robinets ${[1, 2, 4].filter(b => X.w.C[v.i] & b).length} sur 3`, 'Ferme les trois robinets rouges pour faire tomber la pression.'] })[v.verrou] || (v.cle?.k === 'vasque' ? ['Fermée à clé', 'La clé est au fond du bassin. Plonge la main quand le brochet est de l’autre côté.'] : null) || refus1(v);
  const refus1 = v => v.verrou === 'heure' ? ['Bloquée par l’horloge', 'Règle l’horloge de la porte sur la seule qui marche encore, puis tire la chaînette.'] : v.verrou === 'feux' ? [`Bloquée : feux verts ${[0, 1, 2, 3, 4].filter(b => Monde.feux(X.w, v) >> b & 1).length} sur 5`, 'Mets les cinq feux au vert avec les leviers.'] : v.cle?.k === 'chef' ? ['Fermée à clé', 'Le Chef porte la clé dans son dos.'] : null;

  /* ---------- Affichage ---------- */
  function dessine(dt, T, m) {
    const { moi, L, voit, accorde, point, fum, t, w, cam } = X, c = m.ch, Vc = c && voit.get(c.i); chefG.visible = !!Vc && Math.abs(moi.i - c.i) < 2;
    if (chefG.visible) {
      const S = L[c.i].s0; if (avChef) pasChef += Math.min(.3, Math.hypot(c.x - avChef.x, c.s - avChef.s)); avChef = { x: c.x, s: c.s }; let k = tourne(c.ry - (chefG.userData.a ?? c.ry)); chefG.userData.a = (chefG.userData.a ?? c.ry) + k * Math.min(1, dt * 7); chefG.position.set(c.x, 0, -S - c.s); chefG.rotation.y = chefG.userData.a; chefG.scale.setScalar(.985); chefG.anime(t, { pas: pasChef, marche: c.marche, goute: c.goute ? Math.min(1, c.g * 6, (1 - c.g) * 6) : 0, service: c.service, colere }); chefG.cle.visible = !(w.K >> c.i & 1);
      accorde(chefG.userData.u, Vc); Voitures.lumiere(Vc.v, c.x, 1.5, c.s, chefG.mat.uniforms.uObj.value); const p = chefG.louche.getWorldPosition(X.V3); point(0, p.x - Math.sin(chefG.userData.a) * .6, p.y + .1, p.z - Math.cos(chefG.userData.a) * .6, 2.2, .85, .30); if (Math.random() < dt * 9) fum.emet((Math.random() < .5 ? -1 : 1) * 1.48, 1.12, -S - 2.8 - Math.random() * 8.4, (Math.random() - .5) * .1, .55, (Math.random() - .5) * .1, .06, .34, 1.7, [.62, .60, .56], .16);
      if (Math.floor(pasChef / .55) !== X.pasC) { X.pasC = Math.floor(pasChef / .55); if (c.marche) Son.joue('pas', [c.x, .1, -S - c.s, 3], { sol: 'dalle', g: .95 }); } if (c.goute && Math.floor(T / 620) !== X.fouetC) { X.fouetC = Math.floor(T / 620); Son.joue('touille', [c.x, 1.1, -S - c.s, 2.4]); }
    } else avChef = null;
    const Vm = mann && voit.get(mann.i)?.objets.mann; if (Vm) mann.q.forEach((q, k) => { const g = Vm[k]; if (!g) return; g.position.set(q.x, 0, -q.s); g.rotation.y = q.ry; if (g.userData.n !== q.n) { g.userData.n = q.n; g.pose(q.n); } if ((X.im + k) % 6 === 0) Voitures.lumiere(L[mann.i], q.x, 1.3, q.s, g.mat.uniforms.uObj.value); if (moi.i === mann.i && Math.floor(q.d / .34) !== q.c) { q.c = Math.floor(q.d / .34); if (q.c) Son.joue('mannequin', [q.x, .2, -L[mann.i].s0 - q.s, 1.5]); } });
    const r = m.ta, Vt = r && voit.get(r.i); tainG.visible = !!Vt && !(T < (X.faits.get('tain') ?? -1e9) + 5000); if (r && Vt) { if (avTain != null) pasTain += Math.min(.3, Math.abs(r.s - avTain)); avTain = r.s; const S = L[r.i].s0; tainG.position.set(r.x, 0, -S - r.s); const a = tainG.userData.a ?? r.ry; tainG.userData.a = a + tourne(r.ry - a) * Math.min(1, dt * 4); tainG.rotation.y = tainG.userData.a; tainG.anime(t, { pas: pasTain, marche: r.marche }); accorde(tainG.userData.u, Vt); tainG.mat.uniforms.uObj.value.set(0, .4, .8, .75); if (moi.i === r.i && r.marche && Math.floor(pasTain / .62) !== X.pasT) { X.pasT = Math.floor(pasTain / .62); Son.joue('talon', [r.x, .1, -S - r.s, 1.8]); } } else avTain = null;
    const hv = L[moi.i].horloges.find(q => q.vit), tc = Math.floor(T / 1000); if (hv && tc !== X.tic) { X.tic = tc; Son.joue('tic', [hv.x, 1.4, -L[moi.i].s0 - hv.s, 1.3], { n: tc % 2 }); }
    const l = m.lg, S = X.pos(); langG.visible = !!l && moi.i >= 29; rougeG.visible = false; if (langG.visible) { const x = l.c === 0 ? -1.05 : l.c === 1 ? 1.05 : 0, k = l.annonce ? .16 + .10 * Math.sin(t * 16) : l.f, z = -m.g.s - .9, V = voit.get(N); langG.anime(t, { z, x, y: l.c === 2 ? 1.62 : 1.05, l: k, fin: -(L[N].s0 + 3.2) }); if (V) { accorde(langG.userData.u, V); langG.mat.uniforms.uObj.value.set(0, .8, .6, .8); } if (l.annonce) { rougeG.visible = true; rougeG.position.set(x, .03, -(L[N].s0 + 2.1)); rougeG.scale.set(l.c === 2 ? 2.7 : 1, 1.5, 1); rougeG.material.uniforms.uK.value = Math.min(1, l.annonce * 2); } }
  }
  const heurte = (i, x, s) => { const V = X.voit.get(i), T = X.maintenant(); if (!V?.objets.fantomes) return; for (const f of V.objets.fantomes) if (Math.abs(f.q.s - s) < .42 && x > f.q.x0 - .3 && x < f.q.x1 + .3 && T - (f.choc ?? -1e9) > 900) { f.choc = T; X.moi.heurts = (X.moi.heurts || 0) + 1; Son.joue('tinte', [x, 1.4, -X.L[i].s0 - f.q.s]); } };
  return { preparer, commence, etat, menaces, cibles, refus, dessine, etatMannequins, heurte, ORDRES, get mann() { return mann; } };
})();
