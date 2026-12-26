// Le lobby : tout le monde se retrouve au vidéoclub. On ajoute un pote, un joueur sur cet
// écran ou un bot, on règle la partie, on la lance. Ici on sait qui est là ; le décor est dans club.js.
window.K7 = window.K7 || {};
(() => {
  const K7 = window.K7, T = window.THREE, { $, el, clamp, tirer, memo, pluriel } = K7;
  const PLACES = 6, PAS = .85, EMOTES = ['rire', 'danse', 'choc', 'victoire', 'colere', 'fier'];

  // Deux têtes identiques : chacun son pull
  K7.habiller = l => { const pris = new Set(), coul = K7.ui.couleur; return l.map(j => { let c = coul(j.tete); if (pris.has(c)) c = K7.TETES.map(t => t.pull).find(x => !pris.has(x) && !l.some(k => coul(k.tete) === x)) || c; pris.add(c); return { ...j, couleur: c }; }); };

  K7.creerLobby = ({ salon, lancers, doigt, lancer, rejoindre }) => {
    const UI = K7.ui, R = K7.reseau, banque = K7.banque, sons = K7.sons, PROG = K7.PROG, club = salon.club, v = new T.Vector3(), TELE = new T.Vector3(0, 4, -3);
    let ouvert = false, id0 = 'moi', locaux = [], table = { manches: memo.lire('manches', 5), juge: memo.lire('juge', false), bots: [] }, pret = false, fiche = null, compte = null;
    let liste = [], signature = '', envoye = '', nEmote = 0, nCompte = 0, minuteurs = [], connus = null, ouverture = performance.now();
    const quittees = new Set(), emotes = new Map(), comptes = new Map(), humeurs = new Map(), pair = id => id.split('~')[0];
    const plus = (ms, f) => { minuteurs.push(setTimeout(f, ms)); }, perso = id => salon.joueur(id)?.perso, juge = t => t.juge && K7.juge.dispo;

    // ---------- Qui est là ----------
    // Moi, les joueurs de mon écran, ceux qui ont ouvert la page ailleurs, puis les bots de l'hôte.
    // revanche : on compte aussi ceux qui sont restés devant le podium de ma partie
    function monde(revanche) {
      const r = R.gens(), seul = !r.some(g => g.moi), tous = seul ? [{ id: id0, moi: true, hote: true }] : r, la = tous.filter(g => g.moi || !g.ou || (revanche && g.ou === id0)), hote = la.find(g => g.hote) || la[0], maitre = revanche || hote.moi;
      const humains = la.flatMap(g => { const x = { de: g.id, moi: g.moi, pret: g.moi ? pret : g.pret, absent: !g.moi && g.absent }; return [{ ...x, id: g.id, nom: g.moi ? UI.moi.nom : g.nom, tete: g.moi ? UI.moi.tete : g.tete, hote: g === hote }, ...(g.moi ? locaux.map((p, i) => ({ ...p, id: `${g.id}~${i + 1}` })) : g.locaux).map((p, i) => ({ ...x, ...p, local: i }))]; });
      if (!maitre && hote.table) table = hote.table; // chacun garde une copie : si l'hôte s'en va, le suivant reprend tel quel
      const l = [...humains.filter(j => !j.absent), ...humains.filter(j => j.absent)].slice(0, PLACES); l.push(...table.bots.slice(0, PLACES - l.length).map(b => ({ ...b, bot: true }))); // les pulls suivent l'ordre d'arrivée, identique chez tout le monde
      const pl = K7.habiller(l); return { hote, maitre, autres: la.filter(g => !g.moi), actifs: humains.filter(j => !j.absent).length, liste: pl.sort((a, b) => !!b.moi - !!a.moi) };
    }
    // Sans juge, il faut trois cassettes pour qu'un vote ait un sens ; tout seul, on invite trois bots.
    // Ces bots d'office laissent leur place aux vrais joueurs qui arrivent, sauf si on y a touché
    const offices = () => table.bots.filter(b => b.auto).length, besoin = m => { const b = table.bots.length - offices(), h = Math.min(m.actifs, PLACES); return Math.max(0, (h === 1 && !b ? 4 : juge(table) ? 2 : 3) - h - b); }, manque = m => Math.max(0, besoin(m) - offices());
    const figer = () => { table = { ...table, bots: table.bots.map(({ auto, ...b }) => b) }; };
    function elaguer() { const m = monde(); if (compte || !m.maitre) return; let trop = offices() - besoin(m); if (trop > 0) table = { ...table, bots: table.bots.slice().reverse().filter(b => !(b.auto && trop-- > 0)).reverse() }; }
    function ajouterBot(auto) { const l = monde().liste, noms = l.map(j => j.nom), tetes = l.map(j => j.tete), b = K7.melanger(K7.BOTS), [nom, tete] = b.find(x => !noms.includes(x[0]) && !tetes.includes(x[1])) || b.find(x => !noms.includes(x[0])) || b[0]; table = { ...table, bots: [...table.bots, { id: 'b.' + K7.id(3), nom, tete, ...(auto && { auto }) }] }; }
    function composer(revanche) {
      let m = monde(revanche); for (let n = manque(m); n > 0; n--) ajouterBot(true); m = monde(revanche); const l = m.liste.filter(j => !j.absent);
      return { mode: l.some(j => !j.bot && !j.moi) ? 'ligne' : locaux.length ? 'ecran' : 'rapide', moi: id0, manches: table.manches, juge: juge(table), joueurs: l.map(({ id, nom, tete, couleur, bot }) => ({ id, nom, tete, couleur, type: bot ? 'bot' : 'humain' })) };
    }
    // Ce que les autres doivent savoir de mon côté : mes joueurs, et la table si je suis l'hôte
    function annoncer(m) { if (R.etat !== 'pret') return; const o = { l: locaux.length ? locaux.map(p => [p.nom, p.tete]) : null, ...(m.maitre && { t: [table.manches, table.juge ? 1 : 0, table.bots.map(b => [b.id.slice(2), b.nom, b.tete, ...(b.auto ? [1] : [])])] }) }, s = JSON.stringify(o); if (s !== envoye) { envoye = s; R.dire(o); } }
    function regler(o) { table = { ...table, ...o }; dessiner(); }

    // ---------- Les places ----------
    // Une rangée quand il y a la largeur ; sur un téléphone, les derniers montent sur l'estrade
    function placer(n, libre) {
      const N = n + (libre ? 1 : 0), etroit = salon.etroit(), l = [], rang = (nb, s, z, y, r) => { for (let i = 0; i < nb; i++) { const x = (i - (nb - 1) / 2) * s; l.push({ x, y, z: z + x * x * .04, ry: -x * .07, r }); } };
      if (!etroit || N <= 3) rang(N, etroit ? 1.34 : Math.min(1.6, 8.6 / N), etroit ? 1.2 : .8, 0, 0); else { const av = Math.ceil(N / 2); rang(av, 1.34, 1.5, 0, 0); rang(N - av, 1.34, -.95, .42, 1); }
      const bout = libre ? l.pop() : null; l.sort((a, b) => a.r - b.r || Math.abs(a.x) - Math.abs(b.x) || a.x - b.x); if (bout) l.push(bout); return l;
    }

    // ---------- Affichage ----------
    function dessiner(sec) {
      if (!ouvert) return; elaguer(); const m = monde(), libre = m.liste.length < PLACES, pl = placer(m.liste.length, libre); liste = m.liste; annoncer(m);
      const s = JSON.stringify([liste.map(j => [j.id, j.tete, j.couleur]), pl]); if (s !== signature || sec) { signature = s; salon.accueillir(liste.map((j, i) => ({ id: j.id, tete: j.tete, couleur: j.couleur, pos: pl[i] })), sec); humeurs.forEach((_, id) => { if (!liste.some(j => j.id === id)) humeurs.delete(id); }); }
      club.libre.visible = libre; if (libre) { const p = pl.at(-1); club.libre.position.set(p.x, p.y, p.z); } club.estrade.visible = salon.etroit(); salon.montrer(pl.flatMap(p => [[p.x - .62, p.y, p.z + .5], [p.x + .62, p.y, p.z + .5], [p.x, p.y + 2.3, p.z]]));
      liste.forEach(j => { const h = j.absent ? 'ennui' : j.pret ? 'pret' : 'repos', av = humeurs.get(j.id); if (h !== av && perso(j.id)) { humeurs.set(j.id, h); perso(j.id).ressentir(h); if (av && h === 'pret' && !j.moi) sons.jouer('ding', { f: 1180 }); } });
      if (m.maitre && m.autres.length && !compte) K7.partage.donner(liste.length, banque.memes()); etiquettes(m, libre); comptoir(m);
    }
    function etiquettes(m, libre) {
      const z = $('#etiquettes'), ajout = $('#e-ajout'), voulus = new Set(liste.map(j => j.id)); [...z.children].forEach(e => { if (e !== ajout && !voulus.has(e.dataset.id)) e.remove(); }); ajout.hidden = !libre;
      liste.forEach(j => {
        let e = [...z.children].find(x => x.dataset.id === j.id); if (!e) { e = el('button', { type: 'button', class: 'etiq', onclick() { toucher(e.dataset.id); } }, el('b'), el('small')); e.dataset.id = j.id; z.insertBefore(e, ajout); }
        const mien = j.moi || (j.bot && m.maitre), etat = [j.moi && (j.local == null ? 'toi' : 'même écran'), j.hote && m.autres.length && 'hôte', j.bot && 'bot', j.absent ? 'absent' : j.pret && 'prêt'].filter(Boolean).join(', ');
        if (e.children[0].textContent !== j.nom) e.children[0].textContent = j.nom; if (e.children[1].textContent !== etat) e.children[1].textContent = etat; e.classList.toggle('pret', !!j.pret && !j.absent); e.classList.toggle('absent', !!j.absent); e.setAttribute('aria-label', mien ? `Modifier ${j.nom}` : `Viser ${j.nom}`);
      });
    }
    function comptoir(m) {
      const go = $('#l-lancer'), [b, s] = go.children, h = Math.min(m.actifs, PLACES), nb = Math.min(PLACES - h, table.bots.length + manque(m)), regles = `${table.manches} manches`;
      document.querySelectorAll('#l-manches input').forEach(i => { i.checked = +i.value === table.manches; }); $('#l-juge input').checked = table.juge; $('#l-juge').hidden = !m.maitre || !K7.juge.dispo; $('#l-reglages').hidden = !m.maitre; $('#l-regles').hidden = m.maitre; $('#l-regles').textContent = regles;
      b.textContent = m.maitre ? 'Lancer la partie' : pret ? 'Prêt !' : 'Je suis prêt'; s.textContent = m.maitre ? (h === 1 ? `contre ${pluriel(nb, 'bot')}` : pluriel(h, 'joueur') + (nb ? ` et ${pluriel(nb, 'bot')}` : '')) : `${m.hote.nom} lance la partie`; go.classList.toggle('fait', !m.maitre && pret); if (m.maitre) go.removeAttribute('aria-pressed'); else go.setAttribute('aria-pressed', pret);
      const p = R.parties()[0], presents = m.autres.filter(g => !g.absent), attend = presents.filter(g => !g.pret), info = p ? `${p.nom} est en pleine partie.` : !presents.length ? 'Touche une jaquette, la télé ou ton perso.' : attend.length ? (m.maitre ? `On attend ${attend.map(g => g.nom).join(' et ')}.` : pret ? 'Plus qu’à attendre les autres.' : 'Dis quand tu es prêt.') : 'Tout le monde est là !';
      const i = $('#l-info'); if (i.textContent !== info) i.textContent = info; const reg = $('#l-regarder'); reg.hidden = !p; reg.onclick = p ? () => { sons.jouer('clic'); rejoindre(p.chez); } : null; go.classList.toggle('vif', m.maitre && presents.length > 0 && !attend.length);
    }

    // ---------- Panneaux ----------
    const base = j => j && (j.absent ? 'ennui' : j.pret ? 'pret' : 'repos');
    function panneau(nom) { UI.ecran(nom); cadrer(); }
    function fermer() { if (document.body.dataset.ecran === 'lobby') return; const id = fiche; fiche = null; if (vu) finirVue(); panneau('lobby'); [...$('#etiquettes').children].find(e => e.dataset.id === id)?.focus({ preventScroll: true }); }
    function ouvrirFiche(id) {
      const j = liste.find(x => x.id === id); if (!j) return; fiche = id; $('#p-titre').textContent = j.bot ? 'Ton bot' : j.local == null ? 'Ta carte de membre' : 'Joueur sur cet écran'; $('#nom').value = j.nom; marquer(j.tete); $('#p-oter').hidden = !j.bot && j.local == null; sons.jouer('clic'); panneau('fiche'); perso(id)?.ressentir('victoire', .9, base(j));
    }
    const marquer = t => [...$('#tetes').children].forEach(b => b.setAttribute('aria-checked', b.dataset.tete === t));
    function modifier(o) {
      const j = liste.find(x => x.id === fiche); if (!j) return;
      if (j.bot) { figer(); table = { ...table, bots: table.bots.map(b => b.id === j.id ? { ...b, ...o } : b) }; } else if (j.local != null) locaux = locaux.map((p, i) => i === j.local ? { ...p, ...o } : p); else { Object.assign(UI.moi, o); memo.ecrire('nom', UI.moi.nom); memo.ecrire('tete', UI.moi.tete); R.dire({ n: UI.moi.nom, h: UI.moi.tete }); }
      dessiner(); if (o.tete) { marquer(o.tete); perso(fiche)?.ressentir('victoire', .8, base(j)); }
    }
    function oter() { const j = liste.find(x => x.id === fiche); if (!j) return; if (j.bot) { figer(); table = { ...table, bots: table.bots.filter(b => b.id !== j.id) }; } else if (j.local != null) locaux = locaux.filter((_, i) => i !== j.local); sons.jouer('jet'); fermer(); dessiner(); }
    function ouvrirAjout() {
      sons.jouer('clic'); const m = monde(); $('#a-bot').hidden = !m.maitre; $('#a-ligne').textContent = R.etat === 'pret' ? 'Dès que ton pote passe la porte de ce jeu, son perso débarque ici.' : R.etat === 'absent' ? 'Impossible de joindre les autres pour l’instant : ajoute des joueurs sur cet écran, ou des bots.' : 'Connexion au jeu en ligne…'; panneau('ajout');
    }
    function ajouterLocal() { const l = monde().liste, t = K7.TETES.find(x => !l.some(j => j.tete === x.id)) || K7.TETES[0], nom = UI.NOMS.find(n => !l.some(j => j.nom === n)) || 'Zozo'; if (l.filter(j => !j.bot).length >= PLACES) return; locaux = [...locaux, { nom, tete: t.id }]; dessiner(); sons.jouer('ding'); ouvrirFiche(`${id0}~${locaux.length}`); $('#nom').select(); }

    // ---------- Toucher, lancer, faire l'andouille ----------
    function jeter(c) { lancers.lancer(UI.outil, c); R.jeter(UI.outil, c); }
    function emote() { const h = EMOTES[nEmote++ % EMOTES.length]; perso(id0)?.ressentir(h, 1.7, base(liste[0])); sons.jouer('pop'); R.dire({ e: [nEmote, h] }); }
    function toucher(id) { const j = liste.find(x => x.id === id); if (!j) return; if (j.moi || (j.bot && monde().maitre)) ouvrirFiche(id); else jeter(['j', id]); }

    // ---------- La télé du vidéoclub ----------
    // En boucle : le titre, une situation, une réponse (un meme déjà sur cet appareil, s'il y en a). On comprend le jeu sans rien lire.
    const EXEMPLES = K7.SITUATIONS.filter(x => !x.x.includes('{')); let tour = 0, sit = tirer(EXEMPLES), vu = null, extrait = null, minuterie = null;
    const puis = (ms, f) => { clearTimeout(minuterie); minuterie = setTimeout(f, ms); }, couper = () => { if (extrait) banque.arreter(extrait); extrait = vu = null; };
    function boucle() {
      couper(); const e = tour++ % 3, p = perso(id0), h = base(liste[0]);
      if (e === 0) { salon.tele.passer(PROG.accueil()); puis(tour < 3 ? 6500 : 5000, boucle); }
      else if (e === 1) { sit = tirer(EXEMPLES); salon.tele.passer(PROG.situation(sit.x, 'SITUATION', 34)); p?.ressentir('reflechir', 4, h); puis(4600, boucle); }
      else { const tous = banque.memes(), la = tous.filter(m => banque.aPortee(m.id)), l = la.length > 3 ? la : K7.DEMOS, d = tirer(l.filter(m => sit.g.includes(m.g[0]))) || tirer(l); extrait = d.id; salon.tele.passer(PROG.video(banque.media(d.id), { coin: 'RÉPONSE' }), { fait: () => extrait === d.id && banque.lire(d.id, { volume: 0, p: 4 }) }); plus(900, () => extrait === d.id && p?.ressentir(tirer(['rire', 'rire', 'choc', 'applaudir']), 2.4, h)); puis((Math.min(d.duree, 7) + .9) * 1000, boucle); }
    }
    // Une jaquette choisie, ou un coup de zapette : le meme passe avec le son
    function regarder(id) {
      if (!banque.meme(id)) return; couper(); clearTimeout(minuterie); vu = extrait = id; const m = banque.media(id); sons.jouer('neige'); sons.fond(.08); salon.nuit(.35);
      salon.tele.passer(PROG.video(m, { coin: 'PLAY' }), { neige: .2, fait: async () => { await banque.lire(id); if (vu !== id) return; liste.forEach(j => plus(500 + Math.random() * 1200, () => perso(j.id)?.ressentir(tirer(['rire', 'rire', 'choc', 'applaudir']), 1.8, base(j)))); puis(m.erreur ? 900 : Math.min(m.duree || 3, banque.MAX_LECTURE) * 1000 + 500, finirVue); } });
    }
    function finirVue() { couper(); sons.fond(.5); salon.nuit(0); tour = 0; boucle(); }
    const zapper = () => { const l = banque.memes().filter(m => m.id !== extrait); regarder((tirer(l) || K7.DEMOS[0]).id); };

    // ---------- Le départ ----------
    function decompter(fin) {
      compte = true; fiche = null; clearTimeout(minuterie); couper(); UI.ecran('depart'); UI.outils(false); sons.fond(.12); salon.nuit(.35); salon.marges(); salon.plan('club'); salon.tele.passer(PROG.decompte(PAS), { neige: .12 }); liste.forEach((j, i) => plus(i * 90, () => perso(j.id)?.ressentir('victoire', 9)));
      [0, 1, 2].forEach(i => plus(120 + i * PAS * 1000, () => { sons.jouer('ding', { f: i < 2 ? 880 : 1320 }); UI.dire(String(3 - i)); })); plus(120 + PAS * 2100, () => salon.plan('plongee')); plus(150 + PAS * 3000, fin);
    }
    function partir() {
      if (compte) return; const m = monde(); if (!m.maitre) { pret = !pret; sons.jouer(pret ? 'valide' : 'clic'); R.dire({ k: pret ? 1 : null }); return dessiner(); }
      const n = manque(m); sons.jouer('valide'); R.dire({ c: ++nCompte }); decompter(() => lancer(composer())); for (let i = 0; i < n; i++) plus(60 + i * 260, () => { ajouterBot(true); dessiner(); perso(liste.at(-1).id)?.ressentir('victoire', 9); sons.jouer('pop'); });
    }

    // ---------- Le réseau ----------
    function surReseau() {
      const id = R.moi; if (id && id !== id0) { salon.renommer(id0, id); liste.forEach(j => { if (pair(j.id) === id0) { const n = id + j.id.slice(id0.length); [...$('#etiquettes').children].forEach(e => { if (e.dataset.id === j.id) e.dataset.id = n; }); if (fiche === j.id) fiche = n; if (humeurs.has(j.id)) { humeurs.set(n, humeurs.get(j.id)); humeurs.delete(j.id); } j.id = n; } }); id0 = id; }
      const gens = R.gens(), la = gens.filter(g => !g.moi && !g.ou), neufs = connus ? la.filter(g => !connus.has(g.id)) : []; if (R.etat === 'pret') connus = new Set(la.map(g => g.id));
      if (!ouvert) { if (neufs.length) UI.alerte(`${neufs[0].nom} vient d’arriver au lobby.`); return; }
      let depart = false; gens.forEach(g => {
        if (g.moi) return; const [n, h] = g.emote; if (n !== emotes.get(g.id)) { if (emotes.has(g.id) && EMOTES.includes(h)) { perso(g.id)?.ressentir(h, 1.7, base(g)); sons.jouer('pop', { f: 420 }); } emotes.set(g.id, n); }
        if (g.compte !== comptes.get(g.id)) { if (comptes.has(g.id) && g.hote && g.compte) depart = true; comptes.set(g.id, g.compte); }
      });
      const p = R.parties().find(x => !quittees.has(x.etat.z) && x.etat.j.some(j => !j.b && pair(j.i) === id0)); if (p) return rejoindre(p.chez);
      dessiner(); if (depart && !compte) return decompter(() => plus(12000, () => { compte = null; revenir(); })); // l'hôte a lancé : sa partie arrive juste après
      if (neufs.length && !compte) { sons.jouer('ding'); UI.dire(`${neufs[0].nom} vient d’entrer.`); if (!vu) { salon.tele.passer(PROG.message(neufs[0].nom.toUpperCase(), 'VIENT D’ENTRER')); couper(); tour = 0; puis(2400, boucle); } }
    }

    // ---------- Vue ----------
    function cadrer(sec) {
      if (!ouvert) return; if (sec) dessiner(true); if (compte) return; const e = document.body.dataset.ecran, haut = salon.etroit(), m = s => haut ? { b: UI.marges('b', s) } : { g: UI.marges('g', s) };
      if (e === 'fiche') { salon.plan('membre', fiche); salon.marges(m('#fiche')); } else if (e === 'videotheque') { salon.plan('clubTele'); salon.marges(m('#videotheque')); } else if (e === 'ajout') { salon.plan('club'); salon.marges(m('#ajout')); }
      else { salon.plan('club'); salon.marges({ h: 12, b: UI.marges('b', '#comptoir') + 50 }); }
    }
    // Aux pieds, ou au-dessus de la tête pour ceux de l'estrade ; quand c'est serré on alterne, sinon les noms se marchent dessus
    let largeur = 0; const au = (x, y, z) => salon.projeter(v.set(x, y, z), innerWidth, innerHeight);
    function placerEtiquettes() {
      const L = innerWidth, l = [...$('#etiquettes').children].filter(e => !e.hidden).map(e => { const j = e.id !== 'e-ajout' && salon.joueur(e.dataset.id); return { e, g: j ? j.groupe : club.libre, c: j ? j.pos : club.libre.position, ok: j || e.id === 'e-ajout' }; }).filter(o => o.ok);
      const xs = l.map(o => o.c.x).sort((a, b) => a - b), px = au(1, 0, 1).x - au(0, 0, 1).x, alterne = !salon.etroit() && Math.min(9, ...xs.slice(1).map((x, i) => x - xs[i])) * px < 100; l.forEach(o => { o.haut = o.c.y > .25 || (alterne && xs.indexOf(o.c.x) % 2 === 1); });
      const ecart = Math.min(9, ...[true, false].flatMap(h => { const r = l.filter(o => o.haut === h).map(o => o.c.x).sort((a, b) => a - b); return r.slice(1).map((x, i) => x - r[i]); })), max = clamp(Math.round(px * ecart) - 5, 54, 150); if (Math.abs(max - largeur) > 1) { largeur = max; $('#etiquettes').style.setProperty('--max', max + 'px'); $('#etiquettes').classList.toggle('serre', max < 104); }
      for (const { e, g, haut } of l) {
        if (!haut) v.set(g.position.x, g.position.y, g.position.z + .5); else if (g === club.libre) v.set(g.position.x, g.position.y + 2.06, g.position.z); else { perso(e.dataset.id).hautTete(v); v.y += .06; }
        const p = au(v.x, v.y, v.z), d = e.offsetWidth / 2 + 4; e.style.visibility = p.devant ? '' : 'hidden'; e.style.transform = `translate(${clamp(p.x, d, L - d).toFixed(1)}px, ${p.y.toFixed(1)}px) translate(-50%, ${haut ? -100 : 0}%)`;
      }
    }
    const revenir = () => { UI.ecran('lobby'); UI.outils(true); sons.fond(.5); salon.nuit(0); humeurs.clear(); dessiner(); cadrer(); tour = 0; boucle(); };

    const phase = {
      regarder, partir,
      maj() { if (document.body.dataset.ecran === 'lobby') placerEtiquettes(); const p = perso(id0); if (p) { v.set(doigt.x, doigt.y, .5).unproject(salon.camera).sub(salon.camera.position).normalize().multiplyScalar(4.5).add(salon.camera.position); p.regarder(vu || compte || p.humeur === 'reflechir' ? TELE : v); } if (fiche) perso(fiche)?.regarder(salon.camera.position); if (vu || compte) liste.forEach(j => perso(j.id)?.regarder(TELE)); },
      clic(ndc) {
        if (compte) return; if (document.body.dataset.ecran === 'fiche' || document.body.dataset.ecran === 'ajout') return fermer(); const c = lancers.viser(ndc);
        if (c[0] === 'j') return c[1] === id0 ? emote() : jeter(c); if (c[0] === 'e') return zapper(); if (club.viserLibre(ndc, salon.camera)) return ouvrirAjout(); const i = club.viser(ndc, salon.camera); if (i >= 0 && club.meme(i)) return regarder(club.meme(i)); jeter(c);
      },
      bouge(ndc) { if (compte) return false; const c = lancers.viser(ndc), i = c[0] === 'm' ? club.viser(ndc, salon.camera) : -1; club.survoler(i); return i >= 0 || c[0] !== 'm' || club.viserLibre(ndc, salon.camera); },
      touche(k) { if (k === 'Enter' && document.body.dataset.ecran === 'lobby') partir(); },
      quitter() { ouvert = false; compte = null; minuteurs.forEach(clearTimeout); minuteurs = []; clearTimeout(minuterie); couper(); club.survoler(-1); }
    };

    // ---------- Branchements ----------
    const champ = $('#nom'); champ.addEventListener('input', () => { const j = liste.find(x => x.id === fiche); if (j) modifier({ nom: UI.nomPropre(champ.value, j.local || 0) }); }); champ.addEventListener('blur', () => { const j = liste.find(x => x.id === fiche); if (j) champ.value = j.nom; }); champ.addEventListener('keydown', e => { if (e.key === 'Enter') fermer(); });
    $('#tetes').append(...K7.TETES.map(t => { const b = el('button', { type: 'button', role: 'radio', class: 'choix-tete', 'aria-label': t.nom, title: t.nom, onclick() { sons.jouer('clic'); modifier({ tete: t.id }); } }, UI.tete(t.id)); b.dataset.tete = t.id; return b; }));
    $('#l-manches').append(...[3, 5, 8].map(n => el('label', {}, el('input', { type: 'radio', name: 'manches', value: n, onchange() { memo.ecrire('manches', n); regler({ manches: n }); } }), el('span', {}, String(n)))));
    const clic = (sel, f) => $(sel).addEventListener('click', f); $('#l-juge input').addEventListener('change', e => { memo.ecrire('juge', e.target.checked); regler({ juge: e.target.checked }); });
    clic('#l-lancer', partir); clic('#l-video', () => { sons.jouer('clic'); UI.videotheque(); panneau('videotheque'); }); clic('#p-ok', fermer); clic('#p-oter', oter); clic('#e-ajout', ouvrirAjout); clic('#a-local', ajouterLocal); clic('#a-bot', () => { figer(); ajouterBot(); sons.jouer('ding'); fermer(); dessiner(); });
    new ResizeObserver(() => { if (document.body.dataset.ecran === 'lobby') cadrer(); }).observe($('#comptoir')); // la barre grandit ou rétrécit : la vue s'adapte
    const garnir = () => { if (banque.etat === 'attente' && performance.now() - ouverture < 3000) return; club.ranger(banque.memes()); }; banque.surChange(garnir); setTimeout(garnir, 3050); garnir();

    return {
      composer, surReseau, cadrer, fermer, dessiner: () => dessiner(),
      // premier : à l'ouverture du jeu, on entre par la porte ; ensuite tout le monde est déjà en place
      ouvrir(premier) {
        ouvert = true; compte = null; pret = false; fiche = null; signature = envoye = ''; tour = 0; humeurs.clear(); salon.nuit(0); salon.tele.allumer(true); sons.musique('salon'); sons.fond(.5); K7.voix.taire(); R.brancher({ jet: (id, type, c) => { if (c[0] !== 'j' || salon.joueur(c[1])) lancers.lancer(type, c, id); } }); R.dire({ k: null, p: null, o: null });
        UI.ecran('lobby'); UI.outils(true); dessiner(!premier); cadrer(); if (!premier) { salon.plan('plongee', null, true); salon.plan('club'); } boucle(); plus(0, surReseau); return phase;
      },
      oublier(z) { quittees.add(z); },
      get liste() { return liste; }, get table() { return table; }, get moi() { return id0; },
      // Quand une nouvelle version recharge la page, on retrouve ses joueurs et le panneau ouvert
      garder: () => ({ ecran: document.body.dataset.ecran, locaux, bots: table.bots, ...UI.garder() }),
      reprendre(d) {
        if (!d || typeof d !== 'object') return; const bon = p => p && K7.TETES.some(t => t.id === p.tete); if (Array.isArray(d.locaux)) locaux = d.locaux.filter(bon).slice(0, 5).map(p => ({ nom: UI.nomPropre(p.nom), tete: p.tete })); if (Array.isArray(d.bots)) table = { ...table, bots: d.bots.filter(bon).slice(0, 5).map(b => ({ id: String(b.id), nom: UI.nomPropre(b.nom), tete: b.tete, ...(b.auto && { auto: true }) })) };
        UI.reprendre(d); dessiner(); if (d.ecran === 'videotheque') { UI.videotheque(); panneau('videotheque'); }
      }
    };
  };
})();
