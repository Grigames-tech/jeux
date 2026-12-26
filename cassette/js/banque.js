// La vidéothèque : memes de démo + memes ajoutés, stockés avec la page.
// Un meme est une vidéo ou une image. Il est téléchargé puis gardé en mémoire, son compris.
window.K7 = window.K7 || {};
(() => {
  const K7 = window.K7, claude = window.claude;
  const utiliser = nom => { try { return claude?.use ? claude.use(nom).catch(() => null) : Promise.resolve(null); } catch { return Promise.resolve(null); } };
  K7.utiliser = utiliser;

  const MAX_LECTURE = 12, MAX_DUREE = 60, MAX_OCTETS = 32 * 1024 * 1024, DUREE_IMAGE = 4;
  const perso = new Map(), sit = new Map(), medias = new Map(), abonnes = new Set();
  let db = null, assets = null, regl = { demo: true, base: true }, etatDb = 'attente';
  const prevenir = () => abonnes.forEach(f => f());

  // Les situations déjà sorties, de la plus ancienne à la plus récente : dans la base si on peut, sinon dans ce navigateur
  let deja = K7.memo.lire('deja', []), aNoter = null; const DEJA_MAX = 1200;
  const fusion = (a, b) => { const s = new Set(b); return [...a.filter(k => !s.has(k)), ...s].slice(-DEJA_MAX); };
  function noter(k) {
    deja = fusion(deja, [k]); clearTimeout(aNoter); // une phrase à trous note plusieurs clés d'un coup : une seule écriture
    aNoter = setTimeout(() => { K7.memo.ecrire('deja', deja); db?.doc('reglages/deja').set({ l: deja.join(' ') }).catch(() => {}); }, 400);
  }
  const url = a => '/_blob/' + a;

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

  function media(id) {
    let m = medias.get(id); if (m) { m.vu = performance.now(); return m; }
    const meta = B.meme(id); m = { id, titre: meta?.titre || 'Cassette effacée', video: null, image: null, anime: null, debut: 0, arret: 0, boucle: false, affiche: null, son: null, gain: 1, vu: performance.now(), source: null, erreur: !meta };
    medias.set(id, m);
    m.afficheChargee = (async () => { try { if (meta?.vignette) m.affiche = meta.vignette; else if (meta?.affiche) m.affiche = await image(await telecharger(meta.affiche)); } catch (e) { console.warn('affiche', id, e.message); } return m; })();
    return m;
  }
  function charger(id) {
    const m = media(id); if (m.charge) return m.charge;
    return m.charge = (async () => {
      const meta = B.meme(id); if (!meta) return m;
      try {
        const blob = meta.fichier || await telecharger(meta.video);
        if (meta.image) { m.image = await image(blob); m.url = m.image.src; m.anime = await animer(blob); m.duree = meta.duree || DUREE_IMAGE; m.son = false; await m.afficheChargee; m.affiche ||= m.image; menage(); return m; }
        m.octets = await blob.arrayBuffer(); m.url = URL.createObjectURL(blob);
        const v = creerVideo(m.url); if (v.readyState < 2) await attendre(v, 'loadeddata'); m.video = v; m.duree = Math.min(v.duration || meta.duree || 3, MAX_LECTURE); await m.afficheChargee; if (!m.affiche) m.affiche = capturer(v);
      } catch (e) { console.warn('meme', id, e.message); m.erreur = true; }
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

  const B = K7.banque = {
    MAX_LECTURE,
    get etat() { return etatDb; }, get peutAjouter() { return !!assets && !!db; }, get reglages() { return regl; },
    surChange(f) { abonnes.add(f); return () => abonnes.delete(f); },
    meme: id => perso.get(id) || K7.DEMOS.find(d => d.id === id),
    // les memes jouables ; les démos complètent s'il n'y en a pas assez
    memes({ partage = false } = {}) { const p = [...perso.values()].filter(m => !partage || !m.session); return regl.demo || p.length < 8 ? [...p, ...K7.DEMOS] : p; },
    persos: () => [...perso.values()].sort((a, b) => (b.quand || 0) - (a.quand || 0)),
    situationsPerso: () => [...sit.values()].sort((a, b) => (b.quand || 0) - (a.quand || 0)),
    // une partie = un tirage ; ce qui sort est noté dans la base, pour que la partie suivante ne tombe pas dessus
    tirage() { const p = [...sit.values()].map(s => ({ x: s.x, g: [] })); return K7.tirage({ perso: p, base: regl.base || p.length < 5, deja, noter }); },
    media, charger,
    // ce qu'il faut dessiner maintenant, où on en est (en secondes), et si c'est fini
    vue: m => m.video || (m.anime ? (m.anime.l.find(x => x.fin > B.temps(m) % m.anime.duree) || m.anime.l[0]).c : m.image),
    temps: m => m.video ? m.video.currentTime : m.debut ? (m.boucle ? (performance.now() - m.debut) / 1000 % m.duree : Math.min((performance.now() - m.debut) / 1000, m.duree)) : m.arret,
    fini: m => m.video ? m.video.ended || m.video.currentTime >= MAX_LECTURE - .06 : B.temps(m) >= m.duree,
    async lire(id, { boucle = false, volume = 1 } = {}) {
      const m = media(id), jeton = m.jeton = {}; m.garde = true; couperSon(m); await charger(id); // si on a changé d'avis pendant le chargement, on s'arrête là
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
    async importer(fichiers, dire) {
      const l = [...fichiers]; let ok = 0; const soucis = [];
      for (let i = 0; i < l.length; i++) {
        const nom = l[i].name.replace(/\.[^.]+$/, ''); dire?.(`${i + 1} sur ${l.length} : ${nom}`);
        try {
          const ext = (l[i].name.match(/\.([^.]+)$/)?.[1] || '').toLowerCase(), type = TYPES[ext] || l[i].type; if (l[i].size > MAX_OCTETS) throw new Error('plus de 32 Mo');
          const { fichier, vignette, duree, img } = /^image\//.test(type) ? await preparerImage(l[i], type) : await preparerVideo(l[i], type), id = 'm' + K7.id(6), titre = titrer(nom), quand = Date.now();
          if (assets && db) {
            const a = await assets.upload(fichier, { type: fichier.type }), jpg = await enJpeg(vignette, .8), p = await assets.upload(jpg, { type: 'image/jpeg' });
            const doc = { t: titre, a: a.id, p: p.id, d: +Math.min(duree, MAX_DUREE).toFixed(2), q: quand, ...(img && { k: 'i' }) }; await db.doc('memes/' + id).set(doc); perso.set(id, { ...depuisDoc(id, doc), vignette });
          } else perso.set(id, { id, titre, duree, g: [], fichier, vignette, session: true, quand, image: !!img });
          ok++; prevenir();
        } catch (e) { soucis.push(`${nom} : ${MESSAGES[e.code] || e.message || 'raté'}`); }
      }
      return { ok, soucis };
    },
    async renommer(id, titre) { titre = titre.trim().slice(0, 60); const m = perso.get(id); if (!m || !titre || titre === m.titre) return; m.titre = titre; const x = medias.get(id); if (x) x.titre = titre; if (!m.session && db) await db.doc('memes/' + id).update({ t: titre }); prevenir(); },
    async supprimer(id) { const m = perso.get(id); if (!m) return; if (!m.session && db) await db.doc('memes/' + id).delete(); perso.delete(id); prevenir(); if (!m.session && assets) for (const a of [m.actif, m.actifAffiche]) if (a) await assets.delete(a).catch(() => {}); },
    async ajouterSituation(x) { x = x.trim().slice(0, 160); if (x.length < 4) return false; const id = 's' + K7.id(8), s = { id, x, quand: Date.now() }; sit.set(id, s); prevenir(); if (db) { try { await db.doc('situations/' + id).set({ x, q: s.quand }); } catch (e) { s.session = true; console.warn(e.code); } } else s.session = true; return true; },
    async supprimerSituation(id) { const s = sit.get(id); sit.delete(id); prevenir(); if (db && s && !s.session) await db.doc('situations/' + id).delete().catch(() => {}); },
    async regler(p) { regl = { ...regl, ...p }; prevenir(); if (db) await db.doc('reglages/banque').set(regl).catch(e => console.warn(e.code)); },

    async connecter() {
      const [d, a] = await Promise.all([utiliser('db'), utiliser('assets')]); db = d; assets = a;
      if (!db) { etatDb = 'absent'; prevenir(); return; }
      const minuteur = setTimeout(() => { if (etatDb === 'attente') { etatDb = 'lent'; prevenir(); } }, 10000);
      const fini = () => { clearTimeout(minuteur); etatDb = 'pret'; prevenir(); }, rate = e => { clearTimeout(minuteur); console.warn('db', e.code); etatDb = 'erreur'; prevenir(); };
      db.collection('memes').onSnapshot(s => { const vus = new Set(); s.docs.forEach(x => { const o = x.data(); if (o?.a) { vus.add(x.id); perso.set(x.id, { ...perso.get(x.id), ...depuisDoc(x.id, o) }); } }); perso.forEach((m, id) => { if (!m.session && !vus.has(id) && !s.metadata.hasPendingWrites) perso.delete(id); }); if (!s.metadata.fromCache) fini(); else prevenir(); }, rate);
      db.collection('situations').onSnapshot(s => { const vus = new Set(); s.docs.forEach(x => { const o = x.data(); if (o?.x) { vus.add(x.id); sit.set(x.id, { id: x.id, x: String(o.x), quand: o.q }); } }); sit.forEach((v, id) => { if (!v.session && !vus.has(id) && !s.metadata.hasPendingWrites) sit.delete(id); }); prevenir(); }, rate);
      db.doc('reglages/banque').onSnapshot(s => { if (s.exists) { const o = s.data(); regl = { demo: o.demo !== false, base: o.base !== false }; prevenir(); } }, rate);
      db.doc('reglages/deja').onSnapshot(s => { const l = s.exists ? s.data().l : ''; if (typeof l !== 'string' || !l || s.metadata.hasPendingWrites) return; const v = l.split(' '), vus = new Set(v); deja = fusion(v, deja.filter(k => !vus.has(k))); }, () => {});
    }
  };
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
  const depuisDoc = (id, o) => ({ id, titre: String(o.t || 'Sans titre'), image: o.k === 'i', duree: +o.d || (o.k === 'i' ? DUREE_IMAGE : 3), g: Array.isArray(o.g) ? o.g : [], video: url(o.a), affiche: o.p ? url(o.p) : null, actif: o.a, actifAffiche: o.p, quand: o.q || 0 });
  const titrer = n => { const t = n.replace(/[_\-.]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 40); return t ? t[0].toUpperCase() + t.slice(1) : 'Sans titre'; };
  const MESSAGES = { too_large: 'plus de 32 Mo', quota_or_state: 'la vidéothèque est pleine', rate_limited: 'trop d’envois d’un coup, réessaie dans une minute', not_granted: 'tu n’as pas le droit d’ajouter ici', store_unavailable: 'stockage indisponible, réessaie', upstream_error: 'l’envoi a échoué, réessaie', invalid_argument: 'tu n’as pas le droit d’ajouter ici', quota_exceeded: 'la vidéothèque est pleine' };
})();
