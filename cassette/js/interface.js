// L'interface par-dessus la 3D : vidéothèque, étiquettes, votes, résultats. Le lobby a son fichier.
// Elle ne connaît pas les règles : elle affiche ce qu'on lui donne et signale les clics.
window.K7 = window.K7 || {};
(() => {
  const K7 = window.K7, { $, el, memo, pluriel } = K7;

  const TRACES = {
    son: 'M4 9v6h4l5 4V5L8 9H4Zm12.5 3a4 4 0 0 0-2-3.5v7a4 4 0 0 0 2-3.5Zm-2-7.6v2.2a6 6 0 0 1 0 10.8v2.2a8 8 0 0 0 0-15.2Z',
    bas: 'M4 9v6h4l5 4V5L8 9H4Zm12.5 3a4 4 0 0 0-2-3.5v7a4 4 0 0 0 2-3.5Z',
    muet: 'M4 9v6h4l5 4V5L8 9H4Zm17 .9-1.4-1.4-2.1 2.1-2.1-2.1L14 9.9l2.1 2.1-2.1 2.1 1.4 1.4 2.1-2.1 2.1 2.1 1.4-1.4-2.1-2.1L21 9.9Z',
    note: 'M10 3v10.6a4 4 0 1 0 2 3.4V7.5h6V3h-8Z',
    sansNote: 'M6 4v9.6a3.6 3.6 0 1 0 2 3.2V8h5V4H6Zm15 5.9-1.4-1.4-2.1 2.1-2.1-2.1L14 9.9l2.1 2.1-2.1 2.1 1.4 1.4 2.1-2.1 2.1 2.1 1.4-1.4-2.1-2.1L21 9.9Z',
    agrandir: 'M4 4h6v2.4H6.4V10H4V4Zm10 0h6v6h-2.4V6.4H14V4ZM4 14h2.4v3.6H10V20H4v-6Zm13.6 0H20v6h-6v-2.4h3.6V14Z',
    reduire: 'M7.6 4H10v6H4V7.6h3.6V4ZM14 4h2.4v3.6H20V10h-6V4ZM4 14h6v6H7.6v-3.6H4V14Zm10 0h6v2.4h-3.6V20H14v-6Z',
    fermer: 'M18.3 7.1 16.9 5.7 12 10.6 7.1 5.7 5.7 7.1l4.9 4.9-4.9 4.9 1.4 1.4 4.9-4.9 4.9 4.9 1.4-1.4-4.9-4.9 4.9-4.9Z',
    coche: 'M9.5 17.9 3.8 12.2l2-2 3.7 3.7 8.7-8.7 2 2L9.5 17.9Z',
    lire: 'M7 4.5v15L19.5 12 7 4.5Z', stop: 'M6 6h12v12H6V6Z',
    poubelle: 'M9 3h6l1 2h4v2H4V5h4l1-2ZM6 9h12l-1 12H7L6 9Zm3.5 2.5.4 7h1.4l-.3-7H9.5Zm3.5 0-.3 7h1.4l.4-7H13Z',
    inviter: 'M13.5 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM2 20c0-3.5 3.3-6 7.5-6 1.2 0 2.4.2 3.4.6A6 6 0 0 0 12 18v2H2Zm15-7h2v3h3v2h-3v3h-2v-3h-3v-2h3v-3Z'
  };
  const SVG = 'http://www.w3.org/2000/svg';
  const icone = nom => { const s = document.createElementNS(SVG, 'svg'), p = document.createElementNS(SVG, 'path'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); s.setAttribute('class', 'ico'); p.setAttribute('d', TRACES[nom]); s.append(p); return s; };
  const NOMS = ['Zaza', 'Bibou', 'Polo', 'Gégé', 'Loulou', 'Nono', 'Kiki', 'Dédé'];
  const nomPropre = (v, i = 0) => String(v || '').replace(/\s+/g, ' ').trim().slice(0, 14) || NOMS[i % NOMS.length];

  const UI = K7.ui = {
    images: { tetes: {} }, icone, outil: 'tomate', NOMS, nomPropre,
    tete: (id, cls = 'tete') => el('img', { class: cls, src: UI.images.tetes[id] || '', alt: '', width: 48, height: 48 }),
    couleur: id => (K7.TETES.find(t => t.id === id) || K7.TETES[0]).pull,
    ecran(nom) { document.body.dataset.ecran = nom; document.querySelectorAll('[data-pour]').forEach(e => { e.hidden = !e.dataset.pour.split(' ').includes(nom); }); UI.poignee(); },
    // La poignée du Grand Duel, au bord gauche, se range quand un panneau passerait dessous
    poignee() { window.SALLE?.poignee?.(![...document.querySelectorAll('.feuille')].some(f => f.getClientRects().length && f.getBoundingClientRect().left < 34)); },
    // place prise par les panneaux, pour que la 3D se cadre dans ce qui reste
    marges(cote, sel) { const e = $(sel); if (!e || e.hidden) return 0; const r = e.getBoundingClientRect(); return cote === 'h' ? r.bottom : cote === 'b' ? innerHeight - r.top : cote === 'd' ? innerWidth - r.left : r.right; },
    dire(t) { $('#annonce').textContent = t; },
    alerte(t, sec = 5) { const a = $('#alerte'); a.textContent = t; a.hidden = false; clearTimeout(a.minuteur); a.minuteur = setTimeout(() => { a.hidden = true; }, sec * 1000); }
  };

  const moi = UI.moi = { nom: nomPropre(memo.lire('nom', ''), Math.floor(Math.random() * NOMS.length)), tete: memo.lire('tete', 'k7') };
  if (!K7.TETES.some(t => t.id === moi.tete)) moi.tete = 'k7';

  UI.preparer = actions => {
    const clic = (sel, f) => $(sel).addEventListener('click', f);
    document.querySelectorAll('.fermer').forEach(b => { b.append(icone('fermer')); b.addEventListener('click', actions.fermer); });
    // coin : son et plein écran (coin.js), quitter
    UI.coin();
    const bq = $('#b-quitter'), q = $('#quitter'); bq.append(icone('fermer')); bq.addEventListener('click', () => { q.hidden = !q.hidden; if (!q.hidden) $('#q-oui').focus(); }); clic('#q-non', () => { q.hidden = true; bq.focus(); }); clic('#q-oui', () => { q.hidden = true; actions.quitter(); });
    document.querySelectorAll('.inviter').forEach(b => b.prepend(icone('inviter')));
    // outils à lancer
    $('#outils').querySelectorAll('button').forEach(b => b.addEventListener('click', () => { UI.outil = b.dataset.outil; K7.sons.jouer('clic'); $('#outils').querySelectorAll('button').forEach(x => x.setAttribute('aria-checked', x === b)); }));
    // vidéothèque
    const onglets = [['#v-onglet-memes', '#v-memes'], ['#v-onglet-sit', '#v-sit']]; onglets.forEach(([b, z]) => clic(b, () => onglets.forEach(([b2, z2]) => { $(b2).setAttribute('aria-selected', b2 === b); $(z2).hidden = z2 !== z; })));
    const depot = $('#v-depot'), fichier = $('#v-fichier'), ajouter = async f => {
      if (!f.length || depot.classList.contains('occupe')) return; depot.classList.add('occupe'); const etat = $('#v-etat'); etat.className = 'etat'; etat.textContent = 'J’ouvre…'; const { ok, deja, soucis } = await K7.banque.importer(f, t => { etat.textContent = t; }); depot.classList.remove('occupe');
      etat.replaceChildren(...[ok && el('span', { class: 'bien' }, pluriel(ok, 'meme ajouté', 'memes ajoutés') + (K7.banque.garde ? `, ${ok > 1 ? 'rangés' : 'rangé'} sur cet appareil.` : ', le temps que la page reste ouverte.')), deja && el('span', {}, deja > 1 ? `${deja} étaient déjà là.` : 'Un était déjà là.'), ...soucis.slice(0, 6).map(s => el('span', { class: 'souci' }, s)), soucis.length > 6 && el('span', { class: 'souci' }, `… et ${soucis.length - 6} de plus.`)].filter(Boolean)); if (ok) K7.sons.jouer('valide'); fichier.value = '';
    };
    fichier.addEventListener('change', () => ajouter(fichier.files)); ['dragover', 'dragenter'].forEach(n => document.addEventListener(n, e => { e.preventDefault(); if (document.body.dataset.ecran === 'videotheque') depot.classList.add('survol'); })); ['dragleave', 'drop'].forEach(n => document.addEventListener(n, () => depot.classList.remove('survol')));
    document.addEventListener('drop', e => { e.preventDefault(); if (document.body.dataset.ecran === 'videotheque') ajouter([...e.dataTransfer.files]); });
    $('#v-form').addEventListener('submit', async e => { e.preventDefault(); const c = $('#v-nouvelle'); if (await K7.banque.ajouterSituation(c.value)) { c.value = ''; K7.sons.jouer('valide'); } c.focus(); });
    $('#v-demo').addEventListener('change', e => K7.banque.regler({ demo: e.target.checked })); $('#v-base').addEventListener('change', e => K7.banque.regler({ base: e.target.checked }));
    // deux gestes pour ce qui efface : le bouton demande d'abord si c'est sûr
    const deuxFois = (sel, f) => { const b = $(sel), t = b.textContent; let m = null; const calme = () => { clearTimeout(m); m = null; b.textContent = t; }; b.addEventListener('click', () => { if (m) { calme(); f(); } else { b.textContent = 'Vraiment ?'; m = setTimeout(calme, 3200); } }); };
    deuxFois('#v-vider', () => K7.banque.vider()); deuxFois('#v-recus-vider', () => K7.banque.viderRecus());
    clic('#v-emporter', async () => {
      const b = $('#v-emporter'), t = b.textContent; if (b.disabled) return; b.disabled = true;
      try { const z = await K7.banque.emporter(x => { b.textContent = x; }), d = await K7.utiliser('downloads'); await d.save({ filename: 'mes-memes-cassette-toi.zip', data: z }); } catch (e) { console.warn('emporter', e.message); UI.alerte('Le fichier n’a pas pu être préparé.'); } b.disabled = false; b.textContent = t;
    });
    UI.apercu = actions.apercu; K7.banque.surChange(() => { compter(); if (document.body.dataset.ecran === 'videotheque') UI.videotheque(); }); compter();
  };
  const compter = () => { const [ici, tout] = K7.partage.avance, n = pluriel(K7.banque.memes().length, 'meme'); $('#l-video-n').textContent = ici < tout ? `${n}, ça arrive : ${Math.round(100 * ici / tout)} %` : n; };

  // Ce qu'on était en train d'écrire, gardé quand une nouvelle version recharge la page
  UI.garder = () => ({ sit: $('#v-nouvelle').value, onglet: $('#v-sit').hidden ? 0 : 1 });
  UI.reprendre = d => { if (d.sit) $('#v-nouvelle').value = String(d.sit); if (d.onglet) $('#v-onglet-sit').click(); };

  // ---------- Vidéothèque ----------
  // Une vignette ne se charge qu'en arrivant à l'écran : il peut y en avoir des centaines
  const guet = window.IntersectionObserver ? new IntersectionObserver(l => l.forEach(e => { if (e.isIntersecting) { guet.unobserve(e.target); e.target.peindre(); } }), { rootMargin: '240px' }) : null;
  const vignette = id => { const c = el('canvas', { width: 128, height: 96, class: 'vignette' }); c.peindre = () => { const m = K7.banque.media(id), p = () => { if (m.affiche) K7.cadrer(c.getContext('2d'), m.affiche, 0, 0, 128, 96); }; p(); if (!m.affiche) m.afficheChargee.then(p); }; if (guet) guet.observe(c); else c.peindre(); return c; };
  UI.vignette = vignette; const lignesV = new Map(); UI.videotheque = () => { dessinerVideos(); dessinerSituations(); };
  function dessinerVideos() {
    const b = K7.banque, l = b.persos(), z = $('#v-liste'); $('#v-demo').checked = b.reglages.demo; $('#v-base').checked = b.reglages.base; $('#v-vide').hidden = l.length > 0; const venus = K7.partage.catalogues().reduce((a, c) => a + c.memes.size, 0); $('#v-vide').textContent = 'Aucun meme à toi pour l’instant' + (venus ? `, mais les autres joueurs en apportent ${venus}.` : ' : le jeu tourne avec les 16 memes de démo.'); $('#v-session').hidden = b.etat === 'attente';
    const mo = m => { const x = b.poids(m) / 1e6; return x < 1 ? 'moins d’un Mo' : `${Math.round(x)} Mo`; }, r = b.recus.size;
    $('#v-session').textContent = !b.garde ? 'Ton navigateur ne veut rien garder (navigation privée ?) : tes memes partiront quand tu fermeras la page.' : (l.length ? `${pluriel(l.length, 'meme')} à toi, ${mo(b.miens)}, sur cet appareil seulement. ` : 'Tes memes restent sur cet appareil. ') + 'En ligne, ils vont tout droit chez les autres joueurs, sans être publiés nulle part.';
    $('#v-outils').hidden = !l.length; $('#v-recus').hidden = !r; $('#v-recus-n').textContent = `${pluriel(r, 'meme reçu', 'memes reçus')} des autres joueurs, ${mo(b.recus)}, ${r > 1 ? 'gardés' : 'gardé'} pour ne pas ${r > 1 ? 'les' : 'le'} retélécharger.`;
    for (const [id, li] of lignesV) if (!l.some(m => m.id === id)) { li.remove(); lignesV.delete(id); }
    l.forEach((m, i) => { let li = lignesV.get(m.id); if (!li) { li = ligneVideo(m); lignesV.set(m.id, li); } else { const c = li.querySelector('input'); if (document.activeElement !== c) c.value = m.titre; } if (z.children[i] !== li) z.insertBefore(li, z.children[i] || null); });
    const d = $('#v-demos'); if (!d.children.length) d.append(...K7.DEMOS.map(m => el('button', { type: 'button', class: 'demo', onclick() { UI.apercu(m.id); } }, vignette(m.id), el('span', {}, m.titre)))); $('#v-demos-bloc').classList.toggle('eteint', !b.reglages.demo && l.length >= 8);
  }
  function ligneVideo(m) {
    const oter = el('button', { type: 'button', class: 'mini', 'aria-label': 'Supprimer ' + m.titre, onclick() { if (!oter.dataset.sur) { oter.dataset.sur = 1; oter.classList.add('sur'); oter.textContent = 'Supprimer ?'; setTimeout(() => { delete oter.dataset.sur; oter.classList.remove('sur'); oter.replaceChildren(icone('poubelle')); }, 3200); } else K7.banque.supprimer(m.id).catch(() => UI.alerte('Suppression impossible pour l’instant.')); } }, icone('poubelle'));
    return el('li', {}, el('button', { type: 'button', class: 'voir', 'aria-label': 'Regarder ' + m.titre, onclick() { UI.apercu(m.id); } }, vignette(m.id), icone('lire')), el('input', { value: m.titre, maxLength: 40, autocomplete: 'off', 'aria-label': 'Titre du meme', onchange() { K7.banque.renommer(m.id, this.value).catch(() => UI.alerte('Le titre n’a pas été enregistré.')); } }), oter);
  }
  function dessinerSituations() {
    const l = K7.banque.situationsPerso(); const vide = $('#v-sit-vide'); vide.hidden = l.length > 0; vide.textContent = `Aucune situation à toi pour l’instant. Le jeu en a déjà ${K7.SITUATIONS.length} à lui, plus ${K7.COMBIEN.toLocaleString('fr-FR')} qu’il fabrique avec des phrases à trous.`; $('#v-sit-liste').replaceChildren(...l.map(s => el('li', {}, el('span', {}, s.x), el('button', { type: 'button', class: 'mini', 'aria-label': 'Supprimer cette situation', onclick() { K7.banque.supprimerSituation(s.id); } }, icone('poubelle')))));
  }

  // ---------- Pendant la partie ----------
  UI.bandeau = (o) => { const b = $('#bandeau'); b.hidden = !o; if (!o) return; if (o.manche) $('#b-manche').textContent = o.manche; if (o.texte != null && $('#b-texte').textContent !== o.texte) $('#b-texte').textContent = o.texte; if (o.consigne != null && $('#b-consigne').textContent !== o.consigne) $('#b-consigne').textContent = o.consigne; };
  UI.temps = s => { const e = $('#b-temps'); e.hidden = s == null; if (s != null) { const n = Math.max(0, s), x = `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}`; if (e.textContent !== x) { e.textContent = x; e.classList.toggle('urgent', s <= 10); if (s <= 5 && s > 0) K7.sons.jouer('tic'); } } };
  UI.outils = v => { $('#outils').hidden = !v; }; // tomate, pop-corn, rose : au lobby et pendant les vidéos
  UI.passer = (t, f) => { const b = $('#passer'); b.hidden = !t; if (t) { b.textContent = t; b.onclick = f; } };
  UI.envoyer = p => { const b = $('#envoyer'); if (!p) { b.hidden = true; return; } b.hidden = false; const l = b.offsetWidth / 2 + 8; b.style.transform = `translate(${K7.clamp(p.x, l, innerWidth - l).toFixed(1)}px, ${Math.max(60, p.y).toFixed(1)}px) translate(-50%, -100%)`; };
  // Boutons cachés sous les cassettes 3D : pour le clavier et les lecteurs d'écran
  UI.cartes = (memes, o = {}) => { const z = $('#cartes'); z.replaceChildren(...(memes || []).map((m, i) => el('button', { type: 'button', role: 'radio', 'aria-checked': 'false', onfocus() { o.survol?.(i); }, onclick() { o.choisir?.(i); } }, m.titre))); };
  UI.votes = o => {
    const z = $('#votes'); z.hidden = !o; if (!o) { z.replaceChildren(); return; }
    z.replaceChildren(el('div', { class: 'numeros', role: 'radiogroup', 'aria-label': 'Cassettes' }, o.titres.map((t, i) => el('button', { type: 'button', role: 'radio', class: 'numero', 'aria-checked': i === o.choix, disabled: o.interdits.includes(i), 'aria-label': `Numéro ${i + 1}, ${t}${o.interdits.includes(i) ? ', ta cassette' : ''}`, onclick() { o.choisir(i); } }, String(i + 1)))), el('button', { type: 'button', class: 'btn', id: 'v-valider', disabled: o.choix < 0, onclick: o.valider }, o.choix < 0 ? 'Choisis la meilleure' : `Je vote pour la n° ${o.choix + 1}`));
  };
  UI.noms = (joueurs, o = {}) => {
    const z = $('#noms'), garde = new Set(joueurs.map(j => j.i)); [...z.children].forEach(e => { if (!garde.has(e.dataset.id)) e.remove(); });
    joueurs.forEach(j => {
      let e = [...z.children].find(x => x.dataset.id === j.i); if (!e) { e = el('div', { class: 'nom' }, el('b', {}, j.n), el('i', {}, '0'), el('em', {}, icone('coche'))); e.dataset.id = j.i; z.append(e); }
      e.classList.toggle('pret', !!o.ok?.includes(j.i)); e.classList.toggle('actif', o.tour === j.i); const p = e.children[1], v = String(o.points?.[j.i] ?? j.p); if (p.textContent !== v) { if (p.textContent !== '0' || v !== '0') { p.classList.remove('saute'); void p.offsetWidth; p.classList.add('saute'); } p.textContent = v; }
    });
  };
  UI.cache = (j, texte, bouton) => new Promise(ok => {
    const c = $('#cache'); if (!j) { c.hidden = true; return ok(false); } $('#k-tete').src = UI.images.tetes[j.t]; $('#k-nom').textContent = j.n; $('#k-texte').textContent = texte; const b = $('#k-ok'); b.textContent = bouton; c.hidden = false; b.focus({ preventScroll: true }); b.onclick = () => { c.hidden = true; K7.sons.jouer('clic'); ok(true); };
  });

  // Le verdict : une ligne par cassette, de la plus aimée à la moins aimée
  UI.resultats = (e, o) => {
    const z = $('#resultats'); z.hidden = !e; UI.poignee(); if (!e) return; const nom = id => e.j.find(j => j.i === id), l = e.d.map((d, k) => ({ d, k })).sort((a, b) => (b.k === e.g) - (a.k === e.g) || b.d.pt - a.d.pt);
    $('#r-liste').replaceChildren(...l.map(({ d, k }) => el('li', { class: k === e.g ? 'gagne' : '' }, el('button', { type: 'button', class: 'voir', 'aria-label': 'Revoir ' + (K7.banque.meme(d.m)?.titre || 'ce meme'), onclick() { o.revoir(k); } }, vignette(d.m), el('span', { class: 'no' }, String(k + 1))),
      el('div', { class: 'qui' }, el('strong', {}, d.a.map(a => nom(a)?.n || '?').join(' + ')), el('span', { class: 'marqueur' }, K7.banque.meme(d.m)?.titre || 'Cassette effacée'), el('span', { class: 'voix' }, d.v.map(v => nom(v) && UI.tete(nom(v).t)), d.jg ? el('b', { class: 'jaune' }, 'juge') : null, d.plein ? el('b', {}, 'carton plein') : null, d.a.length > 1 ? el('b', {}, 'même cerveau') : null, !d.v.length && !d.jg ? el('small', {}, d.l.tomate > 2 ? `${d.l.tomate} tomates` : 'aucune voix') : null)), el('span', { class: 'pts' }, '+' + d.pt))));
    const j = $('#r-juge'); j.hidden = !e.jg?.t; if (e.jg?.t) { $('#r-juge-texte').textContent = e.jg.t; } const b = $('#r-suite'); b.hidden = !o.suite; b.textContent = e.m >= e.mt ? 'Voir le podium' : 'Manche suivante'; b.onclick = o.suite; $('#r-attente').hidden = !!o.suite;
  };
  UI.fin = (e, o) => {
    const z = $('#fin'); z.hidden = !e; UI.poignee(); if (!e) return; const nom = l => l.map(i => e.j.find(j => j.i === i)?.n || '?').join(' et '), l = e.j.slice().sort((a, b) => b.p - a.p); const g = l.filter(j => j.p === l[0].p);
    $('#f-titre').textContent = g.length > 1 ? `${g.map(j => j.n).join(' et ')} à égalité` : `${l[0].n} gagne la soirée`; $('#f-liste').replaceChildren(...l.map((j, i) => el('li', {}, UI.tete(j.t), el('span', { class: 'marqueur' }, j.n), el('span', { class: 'pts' }, pluriel(j.p, 'point')))));
    const prix = []; if (e.or) prix.push(el('p', {}, el('b', { class: 'or' }, 'Cassette d’or'), ` ${nom(e.or.a)} avec « ${K7.banque.meme(e.or.m)?.titre || '?'} »`)); if (e.to) prix.push(el('p', {}, el('b', { class: 'tomate' }, 'Tomate d’or'), ` ${nom(e.to.a)}, ${pluriel(e.to.n, 'tomate')} sur « ${K7.banque.meme(e.to.m)?.titre || '?'} »`)); $('#f-prix').replaceChildren(...prix);
    const b = $('#f-encore'); b.hidden = !o.encore; b.onclick = o.encore; $('#f-lobby').onclick = o.lobby;
  };
  UI.toutCacher = () => { UI.bandeau(null); UI.temps(null); UI.outils(false); UI.passer(null); UI.envoyer(null); UI.cartes(null); UI.votes(null); UI.resultats(null); UI.fin(null); UI.cache(null); UI.noms([]); $('#quitter').hidden = true; };
})();
