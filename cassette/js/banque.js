// La vidéothèque : les memes de démo, les miens (rangés sur cet appareil, voir coffre.js), et ceux des autres joueurs
// du salon, qui arrivent directement de chez eux (voir partage.js). Un meme est une vidéo ou une image.
window.K7 = window.K7 || {};
(() => {
  const K7 = window.K7, claude = window.claude, coffre = K7.coffre;
  K7.utiliser = nom => { try { return claude?.use ? claude.use(nom).catch(() => null) : Promise.resolve(null); } catch { return Promise.resolve(null); } };

  const MAX_LECTURE = 12, MAX_DUREE = 60, MAX_OCTETS = 32 * 1024 * 1024, DUREE_IMAGE = 4, RESERVE = 250e6;
  // miens : ma vidéothèque ; recus : ceux des autres, gardés pour ne pas les redemander ; vrac : les fichiers qui ne sont qu'en mémoire
  const miens = new Map(), recus = new Map(), sit = new Map(), vrac = new Map(), medias = new Map(), abonnes = new Set();
  let regl = { demo: true, base: true }, etat = 'attente', range = false, occupe = false, alarme = null, alarmeA = 0;
  // Le reste du jeu est prévenu tout de suite, puis au plus deux fois par seconde quand ça change en rafale
  const prevenir = () => { if (alarme) return; const d = alarmeA + 500 - performance.now(); if (d <= 0) { alarmeA = performance.now(); abonnes.forEach(f => f()); } else alarme = setTimeout(() => { alarme = null; alarmeA = performance.now(); abonnes.forEach(f => f()); }, d); };

  // Les situations déjà sorties, de la plus ancienne à la plus récente
  let deja = K7.memo.lire('deja', []), aNoter = null; const DEJA_MAX = 1200;
  const fusion = (a, b) => { const s = new Set(b); return [...a.filter(k => !s.has(k)), ...s].slice(-DEJA_MAX); };
  function noter(k) {
    deja = fusion(deja, [k]); clearTimeout(aNoter); // une phrase à trous note plusieurs clés d'un coup : une seule écriture
    aNoter = setTimeout(() => K7.memo.ecrire('deja', deja), 400);
  }

  // ---------- Lecture d'un meme ----------
  const bac = () => K7.$('#bac') || document.body;
  function image(blob) { return new Promise((ok, non) => { const i = new Image(), u = URL.createObjectURL(blob); i.onload = () => ok(i); i.onerror = () => { URL.revokeObjectURL(u); non(new Error('image')); }; i.src = u; }); }
  async function telecharger(src) { const r = await fetch(src); if (!r.ok) throw new Error('HTTP ' + r.status + ' ' + src); return r.blob(); }
  function creerVideo(src) {
    const v = document.createElement('video'); v.muted = true; v.defaultMuted = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.preload = 'auto'; v.src = src; bac().append(v);
    return v;
  }
  const attendre = (v, ev, ms = 15000) => new Promise((ok, non) => { const f = () => { fin(); ok(); }, e = () => { fin(); non(new Error('vidéo illisible')); }, t = setTimeout(e, ms), fin = () => { clearTimeout(t); v.removeEventListener(ev, f); v.removeEventListener('error', e); }; v.addEventListener(ev, f); v.addEventListener('error', e); });
  // GIF animé : un canvas ne montre que sa première image, alors on les garde une par une (là où le navigateur sait le faire)
  async function animer(blob) {
    if (!window.ImageDecoder || !/gif|webp/.test(blob.type)) return null; let d; const l = []; let t = 0;
    try {
      d = new ImageDecoder({ data: await blob.arrayBuffer(), type: blob.type }); await d.tracks.ready; const n = d.tracks.selectedTrack.frameCount; if (n < 2) return null;
      for (let i = 0; i < Math.min(n, 300) && t < MAX_LECTURE; i++) { const { image: f } = await d.decode({ frameIndex: i }), k = Math.min(1, 480 / Math.max(f.displayWidth, f.displayHeight)), c = document.createElement('canvas'); c.width = Math.round(f.displayWidth * k); c.height = Math.round(f.displayHeight * k); c.getContext('2d').drawImage(f, 0, 0, c.width, c.height); t += Math.max(.02, (f.duration || 1e5) / 1e6); l.push({ c, fin: t }); f.close(); }
      return { l, duree: t };
    } catch { return null; } finally { d?.close(); }
  }
  function capturer(v, w = 320, h = 240) { const c = document.createElement('canvas'); c.width = w; c.height = h; K7.cadrer(c.getContext('2d'), v, 0, 0, w, h); return c; }

  // Le fichier (f) ou la vignette (v) d'un meme, s'il est sur cet appareil
  const demo = id => K7.DEMOS.find(d => d.id === id), aPortee = id => !!demo(id) || miens.has(id) || recus.has(id);
  async function ici(id, w) {
    const d = demo(id); if (d) return telecharger(w === 'v' ? d.affiche : d.video); const b = vrac.get(w + id); if (b) return b; if (!range || !aPortee(id)) return null;
    const o = await coffre.lire(w === 'v' ? 'vignettes' : 'fichiers', id); return o ? new Blob([o.b], { type: o.t }) : null;
  }
  // … sinon on le demande aux autres, avec son urgence
  async function chercher(id, w, p) { if (demo(id)) return ici(id, w); const b = await ici(id, w).catch(() => null); if (b) return b; if (!K7.partage || (miens.has(id) && !K7.partage.dispo(id))) throw new Error('introuvable'); return K7.partage.obtenir(id, w, p); }

  // p : l'urgence de la vignette, si elle doit venir de chez un autre
  function media(id, p = 1) {
    let m = medias.get(id); if (m) { m.vu = performance.now(); if (m.sans) vignette(m, p); return m; }
    m = { id, titre: B.meme(id)?.titre || 'Cassette', video: null, image: null, anime: null, debut: 0, arret: 0, boucle: false, affiche: null, son: null, gain: 1, vu: performance.now(), source: null, erreur: false };
    medias.set(id, m); vignette(m, p); return m;
  }
  function vignette(m, p) { m.sans = false; m.afficheChargee = (async () => { try { const b = await chercher(m.id, 'v', p); if (b) m.affiche ||= await image(b); } catch (e) { m.sans = !m.affiche; if (e.message !== 'abandon') console.warn('affiche', m.id, e.message); } return m; })(); } // sans : pas trouvée, on redemandera
  function charger(id, p = 2) {
    const m = media(id); if (m.charge) { if (p < 2) K7.partage?.presser(id, p); return m.charge; }
    m.erreur = false;
    return m.charge = (async () => {
      try {
        const blob = await chercher(id, 'f', p), meta = B.meme(id), img = meta ? meta.image : /^image/.test(blob.type);
        if (img) { m.image = await image(blob); m.url = m.image.src; m.anime = await animer(blob); m.duree = meta?.duree || DUREE_IMAGE; m.son = false; m.affiche ||= m.image; menage(); return m; }
        m.octets = await blob.arrayBuffer(); m.url = URL.createObjectURL(blob);
        const v = creerVideo(m.url); if (v.readyState < 2) await attendre(v, 'loadeddata'); m.video = v; m.duree = Math.min(v.duration || meta?.duree || 3, MAX_LECTURE); m.affiche ||= capturer(v);
      } catch (e) { if (!aPortee(id)) m.charge = null; if (e.message !== 'abandon') { console.warn('meme', id, e.message); m.erreur = true; } } // pas arrivé : on le redemandera s'il revient dans une main
      menage(); return m;
    })();
  }
  // On garde au plus 22 memes ouverts : les plus anciens sont libérés
  function menage() { const l = [...medias.values()].filter(m => (m.image || m.video?.paused) && !m.garde).sort((a, b) => a.vu - b.vu); while (l.length > 22) { const m = l.shift(), v = m.video; if (v) { v.remove(); v.removeAttribute('src'); v.load?.(); } URL.revokeObjectURL(m.url); medias.delete(m.id); } }

  // Une image n'a pas de son : le jeu lui en fabrique un selon son ambiance
  function bruiter(meta) {
    const g = meta?.g?.[0], s = K7.sons;
    if (g === 'amour') { s.jouer('doux'); s.jouer('bisou', null, .35); } else if (g === 'triste') [392, 349, 330].forEach((f, i) => s.jouer('violon', { f, d: i > 1 ? 1 : .42 }, i * .5));
    else { s.jouer('boum'); if (g === 'gene' || g === 'bug' || g === 'malaise') [1.1, 1.75, 2.4].forEach(x => s.jouer('criquet', null, x)); }
  }

  // Le son passe à part : même volume pour tous les memes, même s'ils sont mal enregistrés
  async function decoder(m) {
    if (m.son !== null || !m.octets) return m.son; const ctx = K7.sons.ctx; if (!ctx) return null;
    try {
      const b = await ctx.decodeAudioData(m.octets.slice(0)); let s = 0, n = 0, p = 0;
      for (let c = 0; c < b.numberOfChannels; c++) { const d = b.getChannelData(c); for (let i = 0; i < d.length; i += 7) { const a = Math.abs(d[i]); if (a > .004) { s += a * a; n++; } if (a > p) p = a; } }
      const rms = Math.sqrt(s / Math.max(1, n)); m.gain = n ? K7.clamp(.17 / Math.max(rms, .001), .25, Math.min(5, 1.05 / Math.max(p, .01) * 1.8)) : 1; m.son = b;
    } catch { m.son = false; } // pas de piste audio, ou format refusé
    m.octets = null; return m.son;
  }
  function couperSon(m) { if (m.source) { try { m.source.stop(); } catch { /* déjà fini */ } m.source = null; } }

  // Les démos complètent quand il n'y a pas assez de memes, ou tant que ceux qui en apportent ne les ont pas décochées
  const avis = (moi, eux, cle, nb) => { const l = [...(moi >= nb ? [regl[cle]] : []), ...eux.filter(c => c.n >= nb).map(c => c[cle])]; return l.length ? l.every(Boolean) : regl[cle]; };
  const eux = () => K7.partage?.catalogues() || [];

  const B = K7.banque = {
    MAX_LECTURE, miens, recus, ici, aPortee, actualiser: prevenir,
    get etat() { return etat; }, get garde() { return range; }, get reglages() { return regl; }, get occupe() { return occupe; }, // occupe : j'ajoute des memes, les autres les verront tous d'un coup à la fin
    surChange(f) { abonnes.add(f); return () => abonnes.delete(f); },
    meme: id => miens.get(id) || demo(id) || K7.partage?.meme(id) || recus.get(id) || null,
    // les memes jouables : les miens, ceux des joueurs du salon, et les démos
    memes() { const l = new Map(miens), c = eux(); c.forEach(x => x.memes.forEach((m, id) => { if (!l.has(id)) l.set(id, m); })); const p = [...l.values()]; return p.length < 8 || avis(miens.size, c.map(x => ({ n: x.memes.size, demo: x.demo })), 'demo', 8) ? [...p, ...K7.DEMOS] : p; },
    persos: () => [...miens.values()].sort((a, b) => (b.quand || 0) - (a.quand || 0)),
    situationsPerso: () => [...sit.values()].sort((a, b) => (b.quand || 0) - (a.quand || 0)),
    // une partie = un tirage ; ce qui sort est noté, pour que la partie suivante ne tombe pas dessus
    tirage() { const c = eux(), p = [...new Set([...[...sit.values()].map(s => s.x), ...c.flatMap(x => x.sit)])].map(x => ({ x, g: [] })); return K7.tirage({ perso: p, base: p.length < 5 || avis(sit.size, c.map(x => ({ n: x.sit.length, base: x.base })), 'base', 5), deja, noter }); },
    // change dès que ma vidéothèque change : les autres savent qu'il faut la relire
    signature: () => [miens.size, sit.size, regl.demo ? 1 : 0, regl.base ? 1 : 0, B.tour || 0].join('.'),
    poids: m => [...m.values()].reduce((a, x) => a + (x.taille || 0), 0),
    media, charger, empreinte: o => empreinte(o),
    // ce qu'il faut dessiner maintenant, où on en est (en secondes), et si c'est fini
    vue: m => m.video || (m.anime ? (m.anime.l.find(x => x.fin > B.temps(m) % m.anime.duree) || m.anime.l[0]).c : m.image),
    temps: m => m.video ? m.video.currentTime : m.debut ? (m.boucle ? (performance.now() - m.debut) / 1000 % m.duree : Math.min((performance.now() - m.debut) / 1000, m.duree)) : m.arret,
    fini: m => m.video ? m.video.ended || m.video.currentTime >= MAX_LECTURE - .06 : B.temps(m) >= m.duree,
    async lire(id, { boucle = false, volume = 1, p = 1 } = {}) {
      const m = media(id), jeton = m.jeton = {}; m.garde = true; couperSon(m); await charger(id, p); // si on a changé d'avis pendant le chargement, on s'arrête là
      if (m.image && m.jeton === jeton) { m.boucle = boucle; m.debut = performance.now(); if (volume > 0) bruiter(B.meme(id)); return m; }
      const v = m.video; if (!v || m.jeton !== jeton) return m; v.loop = boucle; try { v.currentTime = 0; } catch { /* pas encore prêt */ }
      const son = volume > 0 ? await decoder(m) : false; if (m.jeton !== jeton) return m;
      try { await v.play(); } catch (e) { if (e.name !== 'AbortError') console.warn('lecture', id, e.name); }
      if (son && m.jeton === jeton && !v.paused) { const ctx = K7.sons.ctx, s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = son; s.loop = boucle; g.gain.value = m.gain * volume; s.connect(g); g.connect(K7.sons.busTele); s.start(0, Math.min(v.currentTime, son.duration)); m.source = s; }
      return m;
    },
    arreter(id) { const m = medias.get(id); if (!m) return; m.jeton = null; m.garde = false; couperSon(m); m.video?.pause(); m.arret = B.temps(m); m.debut = 0; },
    toutArreter() { medias.forEach((_, id) => B.arreter(id)); },
    capturer,

    // ---------- Ajouts ----------
    // fichiers : des vidéos, des images, ou des zips qui en contiennent
    async importer(fichiers, dire) {
      const l = [...fichiers], bilan = { ok: 0, deja: 0, sit: 0, soucis: [] }, rate = (nom, e) => bilan.soucis.push(`${nom} : ${MESSAGES[e.code] || e.message || 'raté'}`);
      occupe = true; try {
        await B.connecter(); for (let i = 0; i < l.length; i++) {
          const nom = l[i].name.replace(/\.[^.]+$/, ''); dire?.(l.length > 1 ? `${i + 1} sur ${l.length} : ${nom}` : nom);
          try { if (K7.pack.est(l[i])) await deballer(l[i], dire, bilan, rate); else await un(l[i], nom, bilan); } catch (e) { rate(nom, e); if (e.code === 'plein') break; }
        }
      } finally { occupe = false; }
      if (bilan.ok) coffre.tenir(); change(); return bilan;
    },
    // toute ma vidéothèque dans un fichier, à garder ou à donner
    async emporter(dire) {
      const z = K7.pack.creer(), l = B.persos(), memes = [];
      for (let i = 0; i < l.length; i++) {
        const m = l[i], f = await ici(m.id, 'f'), v = await ici(m.id, 'v').catch(() => null); dire?.(`${i + 1} sur ${l.length}`); if (!f) continue; const nom = z.nommer(m.titre, EXT[f.type] || 'mp4'), vig = v && `vignettes/${m.id}.jpg`;
        await z.ajouter(nom, f); if (vig) await z.ajouter(vig, v); memes.push({ f: nom, ...(vig && { v: vig }), t: m.titre, d: m.duree, g: m.g, q: m.quand, ...(m.image && { i: 1 }) });
      }
      await z.ajouter(K7.pack.SOMMAIRE, new Blob([JSON.stringify({ cassette: 1, memes, situations: [...sit.values()].map(s => s.x), reglages: regl })], { type: 'application/json' })); return z.fini();
    },
    async renommer(id, titre) { titre = titre.trim().slice(0, 60); const m = miens.get(id); if (!m || !titre || titre === m.titre) return; m.titre = titre; const x = medias.get(id); if (x) x.titre = titre; change(); if (range) await coffre.ranger([['memes', id, fiche(m)]]); },
    async supprimer(id) { if (miens.delete(id)) { change(); await oublier([id]); } },
    async vider() { const l = [...miens.keys()]; miens.clear(); change(); await oublier(l); },
    async viderRecus() { const l = [...recus.keys()]; recus.clear(); prevenir(); await oublier(l); },
    async ajouterSituation(x) { x = x.trim().slice(0, 160); if (x.length < 4) return false; const id = 's' + K7.id(8); sit.set(id, { id, x, quand: Date.now() }); change(); await noterSit(); return true; },
    async supprimerSituation(id) { sit.delete(id); change(); await noterSit(); },
    async regler(p) { regl = { ...regl, ...p }; change(); if (range) await coffre.ranger([['divers', 'banque', regl]]).catch(e => console.warn('coffre', e.code)); },

    // ---------- Ce qui vient des autres ----------
    nommer(m) { const x = medias.get(m.id); if (x) x.titre = m.titre; },
    // un fichier (f) ou une vignette (v) vient d'arriver : utilisable tout de suite, et rangé pour la prochaine fois
    recevoir(m, w, blob) {
      if (miens.has(m.id)) return; vrac.set(w + m.id, blob); if (w === 'v' && !recus.has(m.id)) return; // la vignette arrive la première : elle est rangée avec son fichier
      if (w === 'f') { const { distant, ...x } = m; recus.set(m.id, { ...x, taille: blob.size, type: blob.type, quand: Date.now() }); prevenir(); }
      enFile(async () => { await auCoffre(m.id); await alleger(); });
    },

    // Ouvre le coffre et lit ce qu'il contient. S'il a tardé, ce qui a été ajouté entre-temps y va maintenant
    async connecter() {
      if (range) return; const la = await coffre.present(); if (range) return; if (la) try {
        for (const [id, o] of await coffre.tout('memes')) { const m = { id, titre: String(o.t || 'Sans titre'), duree: +o.d || 3, g: Array.isArray(o.g) ? o.g : [], image: !!o.i, quand: o.q || 0, taille: o.o || 0, type: o.y || '' }; if (o.r) { if (!miens.has(id)) recus.set(id, m); } else miens.set(id, m); }
        const [s, x] = await Promise.all([coffre.lire('divers', 'situations'), coffre.lire('divers', 'banque')]); if (Array.isArray(s)) s.forEach(o => sit.set(o.id, o)); if (x) regl = { demo: x.demo !== false, base: x.base !== false }; range = true;
      } catch (e) { console.warn('coffre', e.message); }
      etat = range ? 'pret' : 'absent'; change(); if (range) for (const k of vrac.keys()) if (k[0] === 'f') enFile(() => auCoffre(k.slice(1)));
    }
  };
  const change = () => { B.tour = (B.tour || 0) + 1; prevenir(); };
  const fiche = m => ({ t: m.titre, d: m.duree, g: m.g, q: m.quand, o: m.taille, y: m.type, ...(m.image && { i: 1 }) });
  const oublier = async l => { l.forEach(id => { vrac.delete('f' + id); vrac.delete('v' + id); }); if (range && l.length) await coffre.ranger(l.flatMap(id => [['memes', id], ['fichiers', id], ['vignettes', id]])).catch(e => console.warn('coffre', e.code)); };
  const noterSit = () => range ? coffre.ranger([['divers', 'situations', [...sit.values()]]]).catch(e => console.warn('coffre', e.code)) : null;
  // Les rangements se font l'un après l'autre, sans retarder le jeu ; si l'appareil est plein, le fichier reste en mémoire
  let file = Promise.resolve(); const enFile = f => { file = file.then(f).catch(e => console.warn('coffre', e.code || e.message)); };
  // Ce qui n'est encore qu'en mémoire est rangé pour de bon
  async function auCoffre(id) {
    const m = miens.get(id) || recus.get(id), l = [], pris = []; if (!range || !m) return;
    for (const [k, t] of [['f', 'fichiers'], ['v', 'vignettes']]) { const b = vrac.get(k + id); if (b) { l.push([t, id, { t: b.type, b: await b.arrayBuffer() }]); pris.push(k + id); } }
    if (l.length) { await coffre.ranger([['memes', id, { ...fiche(m), ...(!miens.has(id) && { r: 1 }) }], ...l]); pris.forEach(k => vrac.delete(k)); delete m.volant; }
  }
  // La réserve ne grossit pas sans fin : les plus anciens reçus s'en vont (jamais les derniers, on joue peut-être avec)
  async function alleger() { const max = range ? RESERVE : RESERVE / 2; if (B.poids(recus) < max) return; const l = [...recus.values()].sort((a, b) => a.quand - b.quand).slice(0, -80), part = []; let trop = B.poids(recus) - max * .8; for (const m of l) { if (trop <= 0) break; trop -= m.taille; recus.delete(m.id); part.push(m.id); } await oublier(part); }

  const empreinte = async o => 'm' + Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', o)).slice(0, 7), x => x.toString(16).padStart(2, '0')).join(''); // le même fichier porte le même numéro chez tout le monde
  async function garder(id, m, fichier, vignette) {
    const x = { id, ...m, taille: fichier.size, type: fichier.type }; recus.delete(id);
    if (range) try { await coffre.ranger([['memes', id, fiche(x)], ['fichiers', id, { t: fichier.type, b: await fichier.arrayBuffer() }], ['vignettes', id, { t: vignette.type, b: await vignette.arrayBuffer() }]]); } catch (e) { if (e.code === 'plein') throw e; x.volant = true; }
    if (!range || x.volant) { vrac.set('f' + id, fichier); vrac.set('v' + id, vignette); } miens.set(id, x); change(); // pas rangé : gardé en mémoire tant que la page reste ouverte
  }
  async function un(f, nom, bilan, m = {}) {
    const ext = (f.name.match(/\.([^.]+)$/)?.[1] || '').toLowerCase(), type = TYPES[ext] || f.type; if (f.size > MAX_OCTETS) throw new Error('plus de 32 Mo');
    const id = await empreinte(await f.arrayBuffer()); if (miens.has(id)) return void bilan.deja++;
    const { fichier, vignette, duree, img } = /^image\//.test(type) ? await preparerImage(f, type) : await preparerVideo(f, type); await garder(id, { titre: titrer(nom), duree: +Math.min(duree, MAX_DUREE).toFixed(2), g: [], quand: Date.now(), image: !!img, ...m }, fichier, await enJpeg(vignette, .8)); bilan.ok++;
  }
  // Un carton de memes : avec son sommaire, tout est déjà prêt (titres, vignettes, ambiances) ; sinon on prend les vidéos et les images une par une
  async function deballer(zip, dire, bilan, rate) {
    const z = await K7.pack.ouvrir(zip), l = z.sommaire ? z.sommaire.memes.map(o => ({ o, x: z.trouver(String(o?.f)) })).filter(e => e.x) : z.fichiers.filter(x => TYPES[ext(x.nom)]).map(x => ({ x })); if (!l.length) throw new Error('aucun meme dedans');
    for (let i = 0; i < l.length; i++) {
      const { o, x } = l[i], nom = x.nom.split('/').pop().replace(/\.[^.]+$/, ''), type = TYPES[ext(x.nom)]; dire?.(`${i + 1} sur ${l.length} : ${o?.t || nom}`);
      try {
        if (x.taille > MAX_OCTETS) throw new Error('plus de 32 Mo'); const f = new File([await z.lire(x, type)], x.nom.split('/').pop(), { type }), v = o?.v && z.trouver(String(o.v)), g = Array.isArray(o?.g) ? o.g.filter(k => typeof k === 'string' && /^[a-z]{2,12}$/.test(k)).slice(0, 5) : [], quand = +o?.q || Date.now() - i;
        if (!o || !v) { await un(f, nom, bilan, { g, quand, ...(o?.t && { titre: String(o.t).slice(0, 60) }) }); continue; }
        const id = await empreinte(await f.arrayBuffer()); if (miens.has(id)) { bilan.deja++; continue; } await garder(id, { titre: String(o.t || titrer(nom)).slice(0, 60), duree: K7.clamp(+o.d || 3, .2, MAX_DUREE), g, quand, image: !!o.i }, f, await z.lire(v, 'image/jpeg')); bilan.ok++;
      } catch (e) { rate(o?.t || nom, e); if (e.code === 'plein') throw e; }
    }
    const s = z.sommaire; if (Array.isArray(s?.situations)) for (const t of s.situations.slice(0, 300)) { const x = String(t).trim().slice(0, 160); if (x.length > 3 && ![...sit.values()].some(y => y.x === x)) { const id = 's' + K7.id(8); sit.set(id, { id, x, quand: Date.now() }); bilan.sit++; } } if (bilan.sit) { change(); await noterSit(); }
    if (s?.reglages && miens.size >= 8) await B.regler({ demo: s.reglages.demo !== false, base: s.reglages.base !== false });
  }
  const ext = nom => (nom.match(/\.([^.]+)$/)?.[1] || '').toLowerCase(), EXT = { 'video/mp4': 'mp4', 'video/webm': 'webm', 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/gif': 'gif' };
  const TYPES = { mp4: 'video/mp4', m4v: 'video/mp4', webm: 'video/webm', mov: 'video/quicktime', jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', gif: 'image/gif', heic: 'image/heic', heif: 'image/heic' };
  const enJpeg = (c, q) => new Promise((ok, non) => c.toBlob(b => b ? ok(b) : non(new Error('image illisible')), 'image/jpeg', q));
  async function preparerVideo(f, type) {
    if (!/^video\/(mp4|webm|quicktime)$/.test(type)) throw new Error('il faut une vidéo (MP4, MOV, WebM) ou une image (JPG, PNG, WebP, GIF)'); let fichier = f.type === type ? f : new File([f], f.name, { type });
    if (type !== 'video/webm') { // vidéos d'iPhone : même contenu qu'un MP4, seule l'étiquette au début du fichier change
      const o = new Uint8Array(await f.arrayBuffer()), mot = (i, m) => o[i] === m.charCodeAt(0) && o[i + 1] === m.charCodeAt(1) && o[i + 2] === m.charCodeAt(2) && o[i + 3] === m.charCodeAt(3), h = (o[0] << 24 | o[1] << 16 | o[2] << 8 | o[3]) >>> 0;
      for (let i = 4; i < o.length - 4; i++) if (o[i] === 104 && (mot(i, 'hvc1') || mot(i, 'hev1'))) throw new Error('format iPhone (HEVC) que tous les navigateurs ne lisent pas : convertis-la en MP4 (H.264)');
      if (type === 'video/quicktime') { if (mot(4, 'ftyp')) for (let i = 8; i < Math.min(h, 64); i += 4) if (mot(i, 'qt  ')) [109, 112, 52, 50].forEach((x, k) => { o[i + k] = x; }); fichier = new File([o], f.name, { type: 'video/mp4' }); }
    }
    const u = URL.createObjectURL(fichier), v = creerVideo(u);
    try { if (v.readyState < 2) await attendre(v, 'loadeddata').catch(() => { throw new Error('vidéo illisible ici : convertis-la en MP4 (H.264)'); }); const duree = v.duration; if (duree > MAX_DUREE) throw new Error('plus d’une minute, coupe-la d’abord'); v.currentTime = Math.min(duree * .35, 4); await attendre(v, 'seeked', 5000).catch(() => {}); return { fichier, duree, vignette: capturer(v) }; } finally { v.remove(); URL.revokeObjectURL(u); }
  }
  async function preparerImage(f, type) {
    if (/hei[cf]/.test(type)) throw new Error('format HEIC : fais-en une capture d’écran'); if (!/^image\/(jpeg|png|webp|gif)$/.test(type)) throw new Error('il faut une image JPG, PNG, WebP ou GIF');
    const i = await image(f).catch(() => { throw new Error('image illisible'); }), max = Math.max(i.naturalWidth, i.naturalHeight), vignette = capturer(i), anime = await animer(new Blob([f], { type })); let fichier = f.type === type ? f : new File([f], f.name, { type });
    if (!anime && (max > 1280 || f.size > 1.5e6)) { const k = Math.min(1, 1280 / max), c = document.createElement('canvas'); c.width = Math.round(i.naturalWidth * k); c.height = Math.round(i.naturalHeight * k); const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(i, 0, 0, c.width, c.height); fichier = await enJpeg(c, .86); }
    URL.revokeObjectURL(i.src); return { fichier, vignette, img: true, duree: anime ? K7.clamp(anime.duree * Math.ceil(3 / anime.duree), 3, MAX_LECTURE) : DUREE_IMAGE };
  }
  const titrer = n => { const t = n.replace(/[_\-.]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 40); return t ? t[0].toUpperCase() + t.slice(1) : 'Sans titre'; };
  coffre.surRetour = () => B.connecter(); const MESSAGES = { plein: 'il n’y a plus de place sur cet appareil' };
})();
