// Les memes des uns et des autres. En ligne, chaque appareil envoie les siens directement aux autres joueurs :
// rien n'est déposé sur Internet. Le salon ne sert qu'aux présentations (messages « rtc », chiffrés comme le reste).
//
// Entre deux appareils il y a un tuyau. Ce qui y passe, en JSON :
//   cat   mon catalogue : mes memes (la fiche, pas le fichier), mes situations (o : pas fini, j'en ajoute)
//   ai    j'ai aussi ceux-là : ma réserve, puis chaque meme reçu
//   d     envoie-moi ce meme (n : numéro de demande, w : f fichier ou v vignette, p : urgence, h : va le chercher pour moi)
//   p     celui-là devient plus urgent               x     laisse tomber cette demande
//   t     le voilà : sa taille et son type, puis les octets par paquets, précédés du numéro de demande
//   non   je ne l'ai pas
// Dès qu'un joueur a reçu un meme il peut le donner à son tour : celui qui les apporte n'envoie pas tout lui-même.
// Au lobby, l'hôte annonce dans sa présence (d) les cassettes qu'il va distribuer : chacun prend de l'avance.
window.K7 = window.K7 || {};
(() => {
  const K7 = window.K7, B = K7.banque, R = K7.reseau, { clamp, melanger } = K7;
  const RTC = window.RTCPeerConnection, ICE = Array.isArray(window.__ICE) ? window.__ICE : [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun.cloudflare.com:3478'] }];
  const PAQUET = 16000, PAIRS = 8, OUVRE = 14000, MUET = 9000, LOT = 100, POIDS = { f: 34e6, v: 6e5 };
  const TYPES = /^(video\/(mp4|webm)|image\/(jpeg|png|webp|gif))$/, ID = /^[\w-]{2,24}$/, T = () => performance.now(), attends = ms => new Promise(r => setTimeout(r, ms));
  const texte = (v, n) => typeof v === 'string' ? v.replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2060-\u206f\ufeff]/g, ' ').trim().slice(0, n) : '', ids = (l, n) => (Array.isArray(l) ? l.slice(0, n) : []).filter(x => typeof x === 'string' && ID.test(x));
  let room = null, moi = null, no = 1, dernier = '', donne = [], avance = [], horloge = null, plusTard = null, perte = null;
  const liens = new Map(), connus = new Map(), taches = new Map(), vus = new Map(), rates = new Map(), listes = new Map(), perdus = new Map(), apportes = new Set();
  // vivant : ouvert, et pas coupé depuis plus de trois secondes (un Wi-Fi qui tousse n'est pas un départ)
  const ouverts = () => [...liens.values()].filter(l => l.ouvert), vivant = l => l.ouvert && !(l.coupe && T() - l.coupe > 3000), dire = (l, o) => { if (l.ouvert) try { l.dc.send(JSON.stringify(o)); } catch (e) { console.warn('partage', e.message); } };

  // ---------- Les fiches : ce qu'on sait d'un meme sans avoir son fichier. Ce qui vient des autres est toujours vérifié ----------
  const enFiche = m => [m.id, m.titre, +m.duree.toFixed(2), m.g.join(' '), m.image ? 1 : 0, m.taille || 0, m.type || ''];
  function lireFiche(x) {
    if (!Array.isArray(x) || typeof x[0] !== 'string' || !ID.test(x[0])) return null;
    return { id: x[0], titre: texte(x[1], 60) || 'Sans titre', duree: clamp(+x[2] || 3, .2, 60), g: texte(x[3], 60).split(' ').filter(g => /^[a-z]{2,12}$/.test(g)).slice(0, 5), image: !!x[4], taille: clamp(+x[5] || 0, 0, POIDS.f), type: TYPES.test(x[6]) ? x[6] : '', distant: true };
  }
  function retenir(m) { if (!m || connus.get(m.id)?.titre === m.titre) return; connus.set(m.id, m); B.nommer(m); }

  // ---------- Se brancher ----------
  const signaler = (a, o) => room.emit('rtc', { a, ...o }).catch(() => { });
  function creer(id, j) {
    const pc = new RTC({ iceServers: ICE }), l = { id, j, pc, dc: null, ouvert: false, coupe: 0, ne: T(), vu: T(), file: 60000, mis: 0, t0: T(), v0: 0, a: new Set(), cat: null, neuf: null, demandes: new Map(), envois: [], refus: new Set(), parti: false, avant: [] }; liens.set(id, l);
    pc.onicecandidate = e => { if (e.candidate && l.parti) signaler(id, { k: 'c', j, c: e.candidate.toJSON() }); };
    pc.onconnectionstatechange = () => { const e = pc.connectionState; l.coupe = e === 'disconnected' ? T() : 0; if (e === 'failed' || e === 'closed') rompre(l); };
    pc.ondatachannel = e => tuyau(l, e.channel); return l;
  }
  // On attend un peu les adresses de l'appareil pour tout dire en un seul message ; les retardataires suivent un par un
  const adresses = pc => pc.iceGatheringState === 'complete' ? 0 : Promise.race([new Promise(ok => pc.addEventListener('icegatheringstatechange', () => pc.iceGatheringState === 'complete' && ok())), attends(900)]);
  async function appeler(id) {
    const l = creer(id, K7.id(6)); try { tuyau(l, l.pc.createDataChannel('k7')); await l.pc.setLocalDescription(await l.pc.createOffer()); await adresses(l.pc); if (liens.get(id) !== l) return; l.parti = true; signaler(id, { k: 'o', j: l.j, s: l.pc.localDescription.sdp }); } catch (e) { console.warn('partage', e.message); rompre(l); }
  }
  const suite = async l => { for (const c of l.avant.splice(0)) await l.pc.addIceCandidate(c).catch(() => { }); };
  async function signal(de, d) {
    let l = liens.get(de);
    if (d.k === 'o') {
      if (l && !l.ouvert && l.dc && moi < de) return; // on s'appelle en même temps : l'appel du premier compte
      if (l) fermer(l); l = creer(de, String(d.j)); await l.pc.setRemoteDescription({ type: 'offer', sdp: String(d.s) }); await suite(l); await l.pc.setLocalDescription(await l.pc.createAnswer()); await adresses(l.pc); if (liens.get(de) !== l) return; l.parti = true; signaler(de, { k: 'r', j: l.j, s: l.pc.localDescription.sdp });
    } else if (!l || l.j !== d.j) return;
    else if (d.k === 'r') { if (l.pc.signalingState === 'have-local-offer') { await l.pc.setRemoteDescription({ type: 'answer', sdp: String(d.s) }); await suite(l); } }
    else if (d.k === 'c' && d.c) { if (l.pc.remoteDescription) await l.pc.addIceCandidate(d.c); else l.avant.push(d.c); }
  }
  function tuyau(l, dc) {
    l.dc = dc; dc.binaryType = 'arraybuffer'; dc.bufferedAmountLowThreshold = l.file >> 2; dc.onclose = () => rompre(l); dc.onbufferedamountlow = () => pomper(l);
    dc.onopen = () => { if (l.ouvert) return; l.ouvert = true; rates.delete(l.id); catalogue(l); annoncer(); };
    dc.onmessage = e => { try { if (typeof e.data === 'string') message(l, JSON.parse(e.data)); else octets(l, e.data); } catch (x) { console.warn('partage', x.message); } }; if (dc.readyState === 'open') dc.onopen();
  }
  function fermer(l) { if (liens.get(l.id) === l) liens.delete(l.id); l.ouvert = false; l.envois = []; try { l.dc?.close(); l.pc.close(); } catch { /* déjà fermé */ } for (const t of l.demandes.values()) if (t.source === l) { t.source = null; t.morceaux = []; t.recu = 0; } l.demandes.clear(); }
  function rompre(l) { if (liens.get(l.id) !== l) return; if (l.ouvert) { clearTimeout(perte); perte = setTimeout(() => P.surPerte?.(), 4500); } const n = (rates.get(l.id)?.n || 0) + 1; rates.set(l.id, { n, a: T() + [1500, 5000, 15000, 45000][Math.min(n, 4) - 1] }); fermer(l); annoncer(); distribuer(); }

  // Une fois par seconde, et à chaque arrivée : qui manque, qui est parti, qu'est-ce qui traîne
  const besoin = gens => B.miens.size > 0 || gens.some(g => g.brut.b?.[0] > 0), capable = g => g.brut.b?.[2] === 1;
  function entretenir() {
    if (!room || !RTC) return; const gens = R.gens(), la = new Set(gens.map(g => g.id)), x = T(); moi = R.moi; if (!moi) return;
    // le salon peut hoqueter sans couper ce tuyau ; si les deux se taisent, c'est un départ
    for (const l of [...liens.values()]) { if (la.has(l.id)) l.vu = x; if (x - l.vu > (l.pc.connectionState === 'connected' ? 25000 : 1500) || (!l.ouvert && x - l.ne > OUVRE)) rompre(l); }
    for (const m of [vus, rates, listes]) for (const id of m.keys()) if (!la.has(id)) m.delete(id);
    if (besoin(gens)) for (const g of gens.filter(p => !p.moi && capable(p)).slice(0, PAIRS)) {
      if (!vus.has(g.id)) vus.set(g.id, x); if (liens.has(g.id)) continue; const r = rates.get(g.id); if (r && x < r.a) continue;
      if ((moi < g.id) !== (r?.n % 2 === 1) || x - Math.max(vus.get(g.id), r?.a || 0) > 9000) appeler(g.id); // un essai sur deux part de l'autre côté ; si rien ne vient, on appelle soi-même
    }
    const chef = gens.find(g => g.brut.d && !g.moi), d = chef ? ids(chef.brut.d, 60) : null; if (d && d.join() !== avance.join()) { avance = d; preparer(); }
    for (const t of taches.values()) if (t.source && (!vivant(t.source) || x - Math.max(t.vu, t.relais ? 0 : t.source.recu || 0) > (t.relais ? 24000 : MUET))) { dire(t.source, { q: 'x', n: t.n }); t.source.demandes.delete(t.n); t.essais.add(t.source.id); t.source = null; t.morceaux = []; t.recu = 0; }
      else if (!t.source && t.p < .5 && x - t.ne > (x - (perdus.get(t.id) ?? -1e6) < 30000 ? 0 : ouverts().some(relaie) ? 25000 : 4000) && !chezQui(t.id)) perdu(t); // on le regarde maintenant et plus personne ne l'a : tant pis
    distribuer();
  }
  // Mes liaisons et mon nombre de memes, dans ma présence : l'hôte sait ainsi qui peut recevoir quoi
  function annoncer() { const b = [B.miens.size, B.signature(), RTC ? 1 : 0], w = ouverts().map(l => l.id).sort(), s = JSON.stringify([b, w]); if (s !== dernier) { dernier = s; R.dire({ b, w: w.length ? w : null }); } clearTimeout(plusTard); plusTard = setTimeout(B.actualiser, 60); }
  function catalogue(l) {
    const m = [...B.miens.values()].map(enFiche), n = Math.max(1, Math.ceil(m.length / LOT)), h = [...B.recus.keys()].slice(-1200);
    for (let i = 0; i < n; i++) dire(l, { q: 'cat', i, n, m: m.slice(i * LOT, (i + 1) * LOT), ...(B.occupe && { o: 1 }), ...(!i && { s: B.situationsPerso().slice(0, 120).map(x => x.x), r: [B.reglages.demo ? 1 : 0, B.reglages.base ? 1 : 0] }) });
    for (let i = 0; i < h.length; i += 400) dire(l, { q: 'ai', l: h.slice(i, i + 400) }); // ma réserve
  }

  function message(l, o) {
    const q = o?.q;
    if (q === 'cat') {
      if (!o.i) l.neuf = { memes: new Map(), sit: (Array.isArray(o.s) ? o.s : []).slice(0, 120).map(x => texte(x, 160)).filter(x => x.length > 3), demo: o.r?.[0] !== 0, base: o.r?.[1] !== 0 }; const c = l.neuf; if (!c) return;
      for (const x of (Array.isArray(o.m) ? o.m : []).slice(0, LOT)) { const m = lireFiche(x); if (m && c.memes.size < 3000) { c.memes.set(m.id, m); retenir(m); } }
      if (o.i >= o.n - 1) { l.cat = c; l.neuf = null; l.a = new Set(c.memes.keys()); annoncer(); distribuer(); clearTimeout(l.dit); if (!o.o) l.dit = setTimeout(() => { const g = R.gens().find(p => p.id === l.id); if (g && l.cat?.memes.size && !apportes.has(l.id)) { apportes.add(l.id); P.surApport?.(g.nom, l.cat.memes.size); } }, 2200); }
    } else if (q === 'ai') { ids(o.l, 500).forEach(id => l.a.add(id)); distribuer(); }
    else if (q === 'd') servir(l, o);
    else if (q === 'p') { const e = l.envois.find(x => x.n === o.n); if (e) e.p = +o.p || 0; }
    else if (q === 'x') { l.refus.add(o.n); l.envois = l.envois.filter(x => x.n !== o.n); }
    else if (q === 't') { const t = l.demandes.get(o.n); if (!t) return; t.vu = T(); t.taille = +o.o; t.type = String(o.y); if (!(t.taille > 0 && t.taille <= POIDS[t.w]) || !TYPES.test(t.type)) refuse(l, t); }
    else if (q === 'non') { const t = l.demandes.get(o.n); if (t) refuse(l, t); }
  }
  function refuse(l, t) { l.demandes.delete(t.n); dire(l, { q: 'x', n: t.n }); if (t.source === l) { t.source = null; t.essais.add(l.id); t.morceaux = []; t.recu = 0; if (!t.relais) l.a.delete(t.id); } distribuer(); }

  // ---------- Donner ----------
  async function servir(l, { n, id, w, p, h }) {
    if (!ID.test(id) || !POIDS[w]) return; let b = await B.ici(id, w).catch(() => null); if (!b && h) b = await Promise.race([obtenir(id, w, +p || 0, true).catch(() => null), attends(20000)]);
    if (!l.ouvert || l.refus.has(n)) return; if (!b?.size) return dire(l, { q: 'non', n }); const o = new Uint8Array(await b.arrayBuffer()); if (!l.ouvert || l.refus.has(n)) return; dire(l, { q: 't', n, o: o.length, y: b.type }); l.envois.push({ n, p: +p || 0, o, i: 0 }); pomper(l);
  }
  // On garde un peu d'avance dans le tuyau (un tiers de seconde, selon son débit), pas plus : un mot ou un meme urgent passe vite.
  function mesurer(l) {
    const x = T(), v = l.mis - l.dc.bufferedAmount, dt = x - l.t0; if (dt < 300) return; // v : ce qui est vraiment sorti
    if (dt < 1500) { l.file = clamp(l.file * .4 + (v - l.v0) / dt * 330 * .6, 50000, 1e6); l.dc.bufferedAmountLowThreshold = l.file >> 2; } l.t0 = x; l.v0 = v;
  }
  function pomper(l) {
    if (!l.ouvert) return; mesurer(l); const max = Math.min(l.pc.sctp?.maxMessageSize || PAQUET, PAQUET) - 4;
    while (l.envois.length && l.dc.bufferedAmount < l.file) {
      const e = l.envois.reduce((a, b) => (b.p - a.p || b.o.length - b.i - a.o.length + a.i) < 0 ? b : a), // le plus urgent d'abord, puis le plus vite fini
        k = Math.min(e.o.length - e.i, max), m = new Uint8Array(k + 4); new DataView(m.buffer).setUint32(0, e.n); m.set(e.o.subarray(e.i, e.i + k), 4);
      try { l.dc.send(m); } catch { setTimeout(pomper, 250, l); return; } l.mis += m.length; e.i += k; if (e.i >= e.o.length) l.envois.splice(l.envois.indexOf(e), 1);
    }
  }

  // ---------- Recevoir ----------
  function octets(l, buf) {
    const n = new DataView(buf).getUint32(0), t = l.demandes.get(n); l.recu = T(); if (!t || t.source !== l || !t.taille) return; t.vu = l.recu; t.morceaux.push(new Uint8Array(buf, 4)); t.recu += buf.byteLength - 4; if (t.recu < t.taille) return;
    if (t.recu > t.taille) return refuse(l, t); l.demandes.delete(n); const b = new Blob(t.morceaux, { type: t.type }); t.morceaux = []; arrive(l, t, b).catch(e => console.warn('partage', e.message));
  }
  // Le numéro d'un meme est l'empreinte de son fichier : on vérifie que c'est bien lui avant de le garder
  async function arrive(l, t, b) {
    if (t.w === 'f' && await B.empreinte(await b.arrayBuffer()) !== t.id) { console.warn('partage', 'fichier abîmé', t.id); if (t.source === l) refuse(l, t); return; }
    if (taches.get(t.cle) === t) taches.delete(t.cle); B.recevoir(connus.get(t.id) || { id: t.id, titre: 'Cassette', duree: 4, g: [], image: /^image/.test(t.type) }, t.w, b); t.ok(b);
    if (t.w === 'f') ouverts().forEach(x => dire(x, { q: 'ai', l: [t.id] })); distribuer();
  }
  // Demande un fichier ou une vignette. p : urgence, 0 = on le regarde maintenant … 5 = quand il y aura le temps
  function obtenir(id, w, p = 2, direct = false) {
    const cle = w + id; let t = taches.get(cle);
    if (t) { if (p < t.p) { t.p = p; if (t.source) dire(t.source, { q: 'p', n: t.n, p }); else distribuer(); } if (!direct) t.direct = false; return t.promesse; }
    t = { cle, id, w, p, direct, ne: T(), vu: 0, source: null, essais: new Set(), morceaux: [], recu: 0, taille: 0, type: '', n: 0, relais: 0 }; t.promesse = new Promise((ok, non) => { t.ok = ok; t.non = non; }); t.promesse.catch(() => { }); taches.set(cle, t); distribuer(); return t.promesse;
  }
  const relaie = l => R.gens().find(g => g.id === l.id)?.brut.w?.length > 1; // branché à d'autres que moi
  function trouver(t) {
    const l = ouverts().filter(x => vivant(x) && !t.essais.has(x.id)), a = l.filter(x => x.a.has(t.id)), choisir = z => z.map(x => [x.demandes.size + Math.random(), x]).sort((x, y) => x[0] - y[0])[0]?.[1];
    if (a.length) { t.relais = 0; return choisir(a); } if (t.direct || T() - t.ne < 1200 || !l.length) { if (t.essais.size && !t.reprise) t.reprise = setTimeout(() => { t.reprise = null; t.essais.clear(); distribuer(); }, 4000); return null; }
    t.relais = 1; return choisir(l.filter(relaie)); // personne à ma portée ne l'a : un voisin branché à d'autres va le chercher
  }
  function distribuer() {
    const l = [...taches.values()], n = { f: 0, v: 0 }; l.forEach(t => { if (t.source) n[t.w]++; }); // peu de fichiers à la fois : mieux vaut en finir deux que d'en commencer dix
    const poids = t => t.w === 'v' ? 0 : connus.get(t.id)?.taille || 5e5; l.filter(t => !t.source).sort((a, b) => a.p - b.p || poids(a) - poids(b) || a.ne - b.ne).forEach(t => { // à urgence égale, les plus légers : plus de cassettes prêtes au départ
      if (n[t.w] >= (t.w === 'v' ? 12 : t.p < 2 ? 3 : 2)) return; const s = trouver(t); if (!s) return; n[t.w]++;
      t.source = s; t.n = no++; t.vu = T(); t.taille = t.recu = 0; t.morceaux = []; s.demandes.set(t.n, t); dire(s, { q: 'd', n: t.n, id: t.id, w: t.w, p: t.p, ...(t.relais && { h: 1 }) });
    });
  }
  const chezQui = id => ouverts().some(l => vivant(l) && l.a.has(id)), perdu = t => { perdus.set(t.id, T()); taches.delete(t.cle); t.non(new Error('introuvable')); };
  const abandonner = t => { taches.delete(t.cle); if (t.source) { dire(t.source, { q: 'x', n: t.n }); t.source.demandes.delete(t.n); t.source = null; } t.non(new Error('abandon')); };
  // Prendre de l'avance, au lobby, sur ce que l'hôte compte distribuer
  function preparer() { avance.forEach(id => { if (!B.aPortee(id)) { obtenir(id, 'v', 4); obtenir(id, 'f', 5); } }); }

  const P = K7.partage = {
    surApport: null, surPerte: null, get moi() { return moi; }, get liens() { return liens; }, get taches() { return taches; },
    meme: id => connus.get(id) || null, obtenir,
    presser(id, p) { if (taches.has('f' + id)) obtenir(id, 'f', p); },
    // les catalogues des joueurs branchés à moi
    catalogues: () => ouverts().map(l => l.cat).filter(Boolean),
    dispo: id => ouverts().some(l => l.a.has(id)),
    // où en est l'arrivée d'un meme, de 0 à 1 (null : rien en route)
    avancement(id) { const t = taches.get('f' + id); return t ? t.taille ? t.recu / t.taille : 0 : null; },
    // ce qui reste à recevoir avant la partie : [reçus, total]
    get avance() { return [avance.filter(id => B.aPortee(id)).length, avance.length]; },
    retenir: o => { if (o && typeof o === 'object') Object.entries(o).slice(0, 80).forEach(([id, x]) => Array.isArray(x) && retenir(lireFiche([id, ...x]))); },
    enFiche,

    // L'hôte prépare la prochaine donne au lobby, pour que les cassettes voyagent pendant qu'on s'installe
    donner(nb, memes) {
      if (!ouverts().length || !memes.some(m => !m.demo)) { if (donne.length) { donne = []; R.dire({ d: null }); } return; } const bons = new Set(memes.map(m => m.id)), n = Math.min(60, nb * 7), avant = donne.join(); donne = donne.filter(id => bons.has(id)).slice(0, n);
      if (donne.length < n) { const deja = new Set(donne); donne.push(...melanger(memes.filter(m => !deja.has(m.id))).slice(0, n - donne.length).map(m => m.id)); }
      if (donne.join() !== avant) { avance = donne; preparer(); R.dire({ d: donne }); }
    },
    get donne() { return donne; }, oublierDonne() { donne = []; avance = []; R.dire({ d: null }); },
    // La partie avance : ce dont on va avoir besoin, avec son urgence. Le reste qui n'a pas commencé peut attendre.
    prevoir(l) { const u = new Map(l.map(([id, p]) => [id, p])); for (const t of [...taches.values()]) if (t.w === 'f' && !t.source && !u.has(t.id)) abandonner(t); u.forEach((p, id) => { if (!B.aPortee(id)) { obtenir(id, 'v', Math.min(p, .5)); obtenir(id, 'f', p); } }); },

    // Les memes jouables avec ces joueurs-là (leurs pages). Quelqu'un qu'aucun tuyau n'atteint ne peut voir que ce qu'il a déjà chez lui.
    async bassin(pages) {
      const gens = () => R.gens(), relie = id => liens.get(id)?.ouvert || gens().some(g => g.id === id && (g.brut.w || []).some(w => w !== moi && liens.get(w)?.ouvert)), t = T();
      if (besoin(gens())) while (T() - t < 5000 && pages.some(id => !relie(id) && (rates.get(id)?.n || 0) < 2 && gens().some(g => g.id === id && capable(g)))) await attends(120);
      const seuls = pages.filter(id => !relie(id)), l = B.memes(); if (!seuls.length || l.every(m => m.demo)) return { memes: l, seuls: [] };
      const chez = await Promise.all(seuls.map(liste)), communs = l.filter(m => !m.demo && chez.every(s => s.has(m.id))); return { memes: communs.length >= 12 && !l.some(m => m.demo) ? communs : [...communs, ...K7.DEMOS], seuls };
    },
    // Toutes les personnes de ces pages ont-elles ce meme ? true tout de suite, sinon une promesse qui n'attend pas plus de ms
    pret(id, pages, ms = 14000) {
      if (K7.DEMOS.some(d => d.id === id)) return true; const ok = () => B.aPortee(id) && pages.every(p => { const l = liens.get(p); return !l || !vivant(l) || l.a.has(id); }); if (ok()) return true;
      if (!B.aPortee(id)) obtenir(id, 'f', 0);
      return new Promise(fini => { const t = T(), i = setInterval(() => { const d = T() - t, rien = d > 2500 && !B.aPortee(id) && !chezQui(id); if (rien) ['f', 'v'].forEach(w => { const x = taches.get(w + id); if (x && !x.source) perdu(x); }); if (rien || ok() || d > ms) { clearInterval(i); fini(); } }, 120); });
    },

    demarrer(r) {
      room = r; moi = R.moi; room.on('rtc', m => { if (RTC && m.data?.a === moi && m.peer !== moi) signal(m.peer, m.data).catch(e => console.warn('partage', e.message)); });
      room.on('liste', m => { if (m.data?.a !== moi || m.peer === moi) return; if (Array.isArray(m.data.l)) listes.get(m.peer)?.ok(new Set(ids(m.data.l, 1500))); else room.emit('liste', { a: m.peer, l: [...B.miens.keys(), ...B.recus.keys()].slice(0, 1500) }).catch(() => { }); });
      let sig = B.signature(); B.surChange(() => { if (B.occupe || B.signature() === sig) return; sig = B.signature(); ouverts().forEach(catalogue); annoncer(); entretenir(); });
      R.surChange(() => { if (!liens.size && !besoin(R.gens())) return; const s = R.gens().map(g => g.id + (g.brut.b?.[0] ? 1 : 0) + (g.brut.d?.length || '') + (g.brut.d?.[0] || '')).join(); if (s !== P.vus) { P.vus = s; entretenir(); } });
      horloge = setInterval(entretenir, 1000); addEventListener('pagehide', () => { clearInterval(horloge); [...liens.values()].forEach(fermer); }); annoncer(); entretenir();
    }
  };
  // Quelqu'un qu'on n'arrive pas à joindre directement : on lui demande au moins, par le salon, la liste de ce qu'il a
  function liste(id) { let x = listes.get(id); if (!x) { x = {}; x.p = Promise.race([new Promise(ok => { x.ok = ok; }), attends(2500).then(() => { listes.delete(id); return new Set(); })]); listes.set(id, x); room.emit('liste', { a: id }).catch(() => { }); } return x.p; }
})();
