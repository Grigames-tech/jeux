// Le chef d'orchestre : il suit l'état du moteur et met en scène chaque phase
// (caméra, télé, personnages, sons, interface). Une phase = un petit objet.
window.K7 = window.K7 || {};
(() => {
  const K7 = window.K7, T = window.THREE, UI = K7.ui, { $, clamp, tirer, memo } = K7;
  let salon, main, lancers, podium, lobby, L = 1, H = 1, prec = 0, t = 0, partie = null, phase = null, minuteurs = [], dernierJet = 0, nomsVisibles = false;
  const doigt = new T.Vector2(0, .1), ray = new T.Raycaster(), v = new T.Vector3(), pair = id => id.split('~')[0], TELE = new T.Vector3(0, 2.3, -2.4), PUBLIC = new T.Vector3(0, 1.5, 7);
  const sons = K7.sons, PROG = K7.PROG, banque = K7.banque, partage = K7.partage;

  const apres = (ms, f) => { const id = setTimeout(f, ms); minuteurs.push(id); return id; };
  const changer = p => { minuteurs.forEach(clearTimeout); minuteurs = []; phase?.quitter?.(); phase = p || null; };
  const tous = f => salon.joueurs.forEach(f);
  const regarder = cible => tous(j => j.perso.regarder(cible));
  const uvTele = ndc => { ray.setFromCamera(ndc, salon.camera); return ray.intersectObject(salon.tele.ecran, false)[0]?.uv || null; };

  // ---------- D'un lieu à l'autre ----------
  // La caméra plonge dans la télé et ressort de l'autre côté : c'est la même image dans les deux lieux
  function allerLobby(premier) {
    if (partie && !partie.hote && partie.e?.ph !== 'fin') lobby.oublier(partie.e?.z); arreter(); changer(null); UI.toutCacher(); nomsVisibles = false; K7.voix.taire();
    const entrer = () => { podium.cacher(); lancers.nettoyer(true); main.vider(true); banque.toutArreter(); salon.disco(false); salon.lieu('club'); phase = lobby.ouvrir(premier); };
    if (premier || salon.calme || salon.auClub) return entrer(); UI.ecran('depart'); salon.marges(); salon.plan('plongee'); salon.tele.secouer(1); sons.jouer('neige'); apres(520, entrer);
  }

  // ---------- Partie ----------
  function arreter(relance) { partie?.moteur?.arreter(); const hote = partie?.hote; partie = null; K7.reseau.brancher({}); K7.reseau.suivrePartie(null); UI.temps(null); if (!relance) { partage.prevoir([]); K7.reseau.dire({ s: null, p: null, o: null, ...(hote && { g: null, y: null }) }); } }

  // o : { mode:'rapide'|'ecran'|'ligne', joueurs:[{id, nom, tete, couleur, type}], manches, juge, moi }
  async function lancer(o) {
    arreter(true); const R = K7.reseau, ligne = o.mode === 'ligne', ici = {}; o.joueurs.forEach(j => { if (j.type !== 'bot') ici[pair(j.id)] = (ici[pair(j.id)] || 0) + 1; });
    const p = partie = { ...o, hote: true, cle: '', e: null, vues: [], miens: o.joueurs.filter(j => j.type !== 'bot' && pair(j.id) === o.moi).map(j => j.id) };
    const autres = [...new Set(o.joueurs.filter(j => j.type !== 'bot').map(j => pair(j.id)))].filter(id => id !== o.moi); let memes = banque.memes(); R.dire({ s: ligne ? o.moi : 1, k: null, ...(ligne && { t: null, l: null }) });
    if (ligne) { // avec quels memes ? Ceux de tout le monde, si les appareils ont réussi à se brancher
      const t = setTimeout(() => { if (partie === p) salon.tele.passer(PROG.attente('ON BRANCHE LES TÉLÉS…'), { neige: .2 }); }, 500), b = await partage.bassin(autres); clearTimeout(t); if (partie !== p) return; memes = b.memes;
      if (b.seuls.length) UI.alerte(`Pas de liaison directe avec ${b.seuls.map(id => o.joueurs.find(j => j.id === id)?.nom).filter(Boolean).join(' et ')} : vous jouez avec les memes que tout le monde a déjà. Envoie-${b.seuls.length > 1 ? 'leur' : 'lui'} ton fichier de memes (Vidéothèque) pour jouer avec tous.`, 12);
    }
    if (ligne) R.brancher({ jet: (id, type, c) => { lancers.lancer(type, c, id); if (partie === p && c[0] === 'e') p.moteur.lancer(type); } });
    p.moteur = K7.creerMoteur({ z: K7.id(4), joueurs: o.joueurs, manches: o.manches, memes, donne: partage.donne, dispo: id => banque.aPortee(id) || partage.dispo(id), pret: id => partage.pret(id, autres), tirage: banque.tirage(), enLigne: ligne, parEcran: Math.max(...Object.values(ici)),
      juge: o.juge ? ({ situation, memes }) => K7.juge.juger({ situation, memes, vues: p.vues }) : null, surChange(e) { if (partie !== p) return; if (ligne) R.publier(e, titres(e)); suivre(e); } });
    partage.oublierDonne(); p.moteur.demarrer();
  }
  // Les titres des cassettes en jeu partent avec l'état : même qui n'a pas le catalogue sait ce qu'il a en main
  function titres(e) { const o = {}; for (const id of new Set([...Object.values(e.h).flat(), ...e.d.map(d => d.m), e.or?.m, e.to?.m])) { const m = id && banque.meme(id); if (m && !m.demo) o[id] = partage.enFiche(m).slice(1); } return Object.keys(o).length ? o : null; }
  // Ce qu'il faut faire venir, du plus au moins urgent : ce qu'on regarde, ma main, puis celles des autres (on les verra passer)
  function prevoir(e, p) {
    const l = new Map(), k = Math.max(0, e.k), vus = e.d.map(d => d.m), miennes = p.miens.flatMap(id => e.h[id] || []); vus.slice(k).concat(vus.slice(0, k)).forEach((id, i) => l.set(id, i * .01));
    miennes.forEach(id => { if (!l.has(id)) l.set(id, 1); }); K7.melanger(Object.values(e.h).flat()).forEach(id => { if (!l.has(id)) l.set(id, 3); }); partage.prevoir([...l]);
  }
  // Suit la partie qu'un autre héberge : on y joue si on est à la table, sinon on regarde
  function rejoindre(chez) {
    const R = K7.reseau; arreter(true); partie = { mode: 'ligne', hote: false, moi: R.moi, miens: [], cle: '', e: null, vues: [] }; R.dire({ s: chez, k: null, p: null, o: null });
    R.brancher({ etat: suivre, jet: (id, type, c) => lancers.lancer(type, c, id), perte() { if (partie?.e?.ph !== 'fin') UI.alerte('L’hôte est parti, la partie s’arrête là.'); allerLobby(); } }); R.suivrePartie(chez);
  }
  // Appelé à chaque changement d'état, que la partie tourne ici ou chez l'hôte
  function suivre(e, chez) {
    const p = partie; if (!p) return; if (chez) partage.retenir(chez.brut.y); const premier = p.e?.z !== e.z; p.e = e; if (premier) { p.cle = ''; p.vues = []; p.tour = null; }
    if (!p.hote) p.miens = e.j.filter(j => !j.b && pair(j.i) === p.moi).map(j => j.i);
    if (premier || salon.joueurs.length !== e.j.length || salon.joueurs.some((j, i) => j.id !== e.j[i].i)) {
      changer(null); UI.ecran('jeu'); podium.cacher(); if (salon.auClub) { lancers.nettoyer(true); salon.lieu('salon'); salon.plan('plongee', null, true); } salon.installer(e.j.map(j => ({ id: j.i, tete: j.t, couleur: j.c })));
    }
    const cle = [e.ph, e.m, e.ph === 'lecture' ? e.k : ''].join('/');
    const mains = JSON.stringify(e.h); if (cle !== p.cle || mains !== p.mains) { p.mains = mains; prevoir(e, p); }
    if (cle !== p.cle) { p.cle = cle; if (e.max) p.limite = performance.now() + e.max; else p.limite = 0; changer(null); phase = PHASES[e.ph](e, p); } else phase?.change?.(e, p);
    if (e.ph !== 'resultat') UI.noms(e.j, { ok: e.ph === 'choix' || e.ph === 'vote' ? e.ok : [], tour: p.tour });
  }
  // Les joueurs de cet écran répondent l'un après l'autre. Renvoie le suivant, et ce qu'ils ont répondu dans l'ordre attendu par l'hôte
  const tablee = (p, lire) => { const faits = new Set(), l = []; return { plusieurs: p.miens.length > 1, suivant: () => p.miens.find(id => !lire().ok.includes(id) && !faits.has(id)), noter(id, x) { faits.add(id); l[+id.split('~')[1] || 0] = x; return Array.from(l, y => y ?? null); } }; };
  const manche = e => `MANCHE ${e.m}/${e.mt}`;
  const marges = () => ({ h: UI.marges('h', '#bandeau') });

  // Lancer une tomate, du pop-corn ou une rose
  function jeter(ndc) {
    const x = performance.now(); if (x - dernierJet < 130) return; dernierJet = x; const c = lancers.viser(ndc), o = UI.outil; lancers.lancer(o, c);
    if (partie?.mode === 'ligne') K7.reseau.jeter(o, c); if (partie?.hote && c[0] === 'e') partie.moteur.lancer(o); // seuls les tirs sur la télé comptent pour départager
  }

  const arrivee = l => l.reduce((a, id) => a + (banque.aPortee(id) ? 1 : partage.avancement(id) || 0), 0) / l.length;
  // Les cassettes choisies finissent d'arriver chez tout le monde
  function enRoute(e) {
    nomsVisibles = false; UI.temps(null); UI.noms(e.j); UI.outils(true); salon.plan('lecture'); salon.nuit(.6); regarder(TELE); tous(j => j.perso.ressentir('repos')); UI.bandeau({ manche: manche(e), texte: e.s, consigne: 'Les cassettes arrivent…' }); salon.marges({ ...marges(), b: UI.marges('b', '#outils') });
    salon.tele.passer(PROG.attente('ON REMBOBINE…', () => arrivee(e.d.map(d => d.m))), { neige: .2 }); return { clic: jeter, quitter() { UI.outils(false); } };
  }

  const PHASES = {
    // La télé pose la situation
    situation(e, p) {
      podium.cacher(); lancers.nettoyer(); main.vider(true); banque.toutArreter(); UI.toutCacher(); nomsVisibles = false; p.vues = [];
      salon.marges(); salon.plan('tele'); salon.nuit(.38); salon.disco(false); sons.musique('salon'); sons.fond(.28); tous(j => j.perso.ressentir('repos')); regarder(TELE);
      const g = PROG.situation(e.s, manche(e), 28); let fin = 0, fait = false, n = 0; g.surLettre = c => { if (c?.trim() && n++ % 2 === 0) sons.jouer('blip', { f: 330 + Math.random() * 90 }); };
      sons.jouer('neige', { d: .2 }); salon.tele.passer(g, { neige: .34, fait: () => K7.voix.dire(e.s) }); UI.dire(`${manche(e)}. ${e.s}`);
      const suite = () => { if (!g.fini) { g.complet = true; return; } if (!fait) { fait = true; p.moteur.situationVue(); } }; if (p.hote) UI.passer('Passer', suite);
      return { maj(dt) { if (!g.fini || fait || !p.hote) return; fin += dt; if (fin > 1.7 && (!K7.voix.parle || fin > 6)) suite(); }, clic() { if (p.hote) suite(); }, touche(k) { if (p.hote && (k === 'Enter' || k === ' ')) suite(); }, quitter() { K7.voix.taire(); UI.passer(null); } };
    },

    // Chacun choisit une cassette dans sa main
    choix(e, p) {
      const CHOISIS = 'Choisis ta cassette', g = PROG.situation(e.s, manche(e)); g.complet = true; const table = tablee(p, () => e); let vu = null, tVu = 0, versVu = null, qui = null, memes = [];
      salon.plan('choix'); salon.nuit(.1); sons.fond(.5); nomsVisibles = true; UI.passer(null);
      const dire = c => { UI.bandeau({ manche: manche(e), texte: e.s, consigne: c }); salon.marges(marges()); };
      const apercu = id => { if (vu === id) return; if (vu) banque.arreter(vu); vu = id; if (!id) { salon.tele.passer(g, { neige: .1 }); sons.fond(.5); return; } const m = banque.media(id); sons.jouer('neige', { d: .06, vol: .06 }); sons.fond(.1); salon.tele.passer(PROG.video(m, { coin: 'APERÇU' }), { neige: .14 }); banque.lire(id, { boucle: true, volume: .8 }); };
      const donner = id => {
        qui = id; const ids = e.h[id] || []; memes = ids.map(x => { const m = banque.media(x); m.afficheChargee.then(() => main.affiche(x, m.affiche)); return { id: x, titre: banque.meme(x)?.titre || 'Cassette effacée', affiche: m.affiche }; });
        main.distribuer(memes); UI.cartes(memes, { survol: i => { main.survoler(i); versVu = memes[i].id; tVu = 0; }, choisir: poser }); dire(CHOISIS); (async () => { for (const x of ids) { if (phase !== ph) return; await banque.charger(x, 1); } })();
      };
      const poser = i => { if (!main.active || i < 0 || i >= main.cartes.length) return; if (main.choix === i) return envoyer(); main.choisir(i); versVu = main.cartes[i].userData.meme.id; tVu = 0; [...$('#cartes').children].forEach((b, k) => b.setAttribute('aria-checked', k === i)); };
      const envoyer = () => {
        const c = main.cartes[main.choix]; if (!c || !main.active) return; const id = c.userData.meme.id, j = qui; qui = null; versVu = null; main.envoyer(); apercu(null); UI.envoyer(null); UI.cartes(null); sons.jouer('valide'); salon.joueur(j)?.perso.ressentir('fier', 1.6, 'pret');
        const l = table.noter(j, id); if (p.hote) p.moteur.jouer(j, id); else K7.reseau.choisir(e.z, e.m, l); dire(table.suivant() ? 'C’est noté' : 'On attend les autres…'); tourner(950);
      };
      const passerA = async id => { const j = e.j.find(x => x.i === id); UI.bandeau(null); if (await UI.cache(j, 'Choisis ta cassette. Les autres, on ferme les yeux.', `C’est moi, ${j.n}`) && phase === ph) donner(id); };
      const tourner = ms => { const id = table.suivant(); p.tour = table.plusieurs && id || null; UI.noms(e.j, { ok: e.ok, tour: p.tour }); if (id) apres(ms, () => table.plusieurs ? passerA(id) : donner(id)); };
      const humeurs = x => tous(j => { const pret = x.ok.includes(j.id); if (pret && !['pret', 'fier'].includes(j.perso.humeur)) { j.perso.ressentir('pret'); sons.jouer('ding', { f: 1180 }); } else if (!pret && j.perso.humeur !== 'reflechir') j.perso.ressentir('reflechir'); });
      const ph = {
        maj(dt) {
          if (p.limite) { const s = Math.ceil((p.limite - performance.now()) / 1000); UI.temps(s); }
          if (qui && main.active) { tVu += dt; const c = main.choix >= 0 ? main.cartes[main.choix].userData.meme.id : null, veut = main.survol >= 0 ? main.cartes[main.survol].userData.meme.id : c; if (veut !== versVu) { versVu = veut; tVu = 0; } if (tVu > .13 && versVu !== vu) { apercu(versVu); UI.bandeau({ consigne: versVu ? `« ${banque.meme(versVu)?.titre || '?'} »` : CHOISIS }); } }
          UI.envoyer(main.active && main.choix >= 0 ? main.ancre(L, H) : null);
        },
        bouge(ndc) { const i = main.viser(ndc); main.survoler(i); return i >= 0; }, clic(ndc, tactile) { const i = main.viser(ndc); if (tactile && i !== main.choix) main.survoler(-1); if (i >= 0) { if (i !== main.choix) poser(i); } else { const c = lancers.viser(ndc); if (c[0] === 'j') { salon.joueur(c[1])?.perso.ressentir('choc', .7, e.ok.includes(c[1]) ? 'pret' : 'reflechir'); sons.jouer('pop'); } } },
        touche(k) { const n = main.cartes.length; if (!main.active || !n) return; if (k === 'ArrowRight' || k === 'ArrowLeft') { const i = main.choix < 0 ? (k === 'ArrowRight' ? 0 : n - 1) : (main.choix + (k === 'ArrowRight' ? 1 : n - 1)) % n; main.choisir(-1); poser(i); } else if (k === 'Enter' && main.choix >= 0) envoyer(); },
        change(x) { e = x; humeurs(x); if (qui && main.active && (x.h[qui] || []).join() !== memes.map(m => m.id).join()) donner(qui); }, envoyer, // des cassettes introuvables ont été remplacées
        quitter() { if (vu) banque.arreter(vu); UI.envoyer(null); UI.cartes(null); UI.cache(null); UI.temps(null); p.tour = null; if (main.active) main.vider(); }
      };
      humeurs(e); regarder(PUBLIC); dire(!p.miens.length ? 'Tu regardes cette partie, tu joues la prochaine' : table.suivant() ? '' : 'On attend les autres…'); tourner(300);
      return ph;
    },

    // On regarde chaque réponse sans savoir de qui elle vient
    lecture(e, p) {
      if (e.k < 0) return enRoute(e, p);
      const k = e.k, d = e.d[k], m = banque.media(d.m), apres1 = e.d[k + 1]?.m; let lu = false, fini = false, tLu = 0, tFin = 0, prises = 0; nomsVisibles = false; UI.temps(null); UI.noms(e.j);
      salon.plan('lecture'); salon.nuit(.8); sons.musique(null); regarder(TELE); UI.bandeau({ manche: `N° ${k + 1}/${e.d.length}`, texte: e.s, consigne: 'Touche l’écran pour lancer' }); UI.outils(true); salon.marges({ ...marges(), b: UI.marges('b', '#outils') }); UI.dire(`Cassette numéro ${k + 1} : ${banque.meme(d.m)?.titre || ''}`);
      if (k === 0) { tous(j => j.perso.ressentir('repos')); salon.tele.passer(PROG.message(pluriel(e.d.length), 'QUI A MIS QUOI ?'), { neige: .2 }); }
      e.d.forEach(x => banque.charger(x.m, 0)); const terminer = () => { if (fini) return; fini = true; apres(750, () => { if (p.hote) p.moteur.lectureFinie(k); }); };
      apres(k ? 150 : 1100, () => main.inserer(k + 1, () => { lancers.essuyer(); sons.jouer('neige', { d: .3 }); salon.tele.passer(PROG.video(m, { coin: `N° ${k + 1}` }), { neige: .34, fait: async () => { await banque.lire(d.m, { p: 0 }); if (phase !== ph) return; lu = true; if (m.erreur || !banque.vue(m)) apres(1400, terminer); } }); }));
      // Le public réagit, et les bots jettent des trucs
      const lancerBot = (j, type) => { const c = ['e', .2 + Math.random() * .6, .25 + Math.random() * .5]; lancers.lancer(type, c, j.id); if (p.mode === 'ligne') K7.reseau.jeter(type, c); p.moteur.lancer(type); };
      const reagir = () => tous(j => { apres(500 + Math.random() * 1900, () => j.perso.ressentir(tirer(['rire', 'rire', 'rire', 'choc', 'applaudir', 'ennui', 'danse']), 1.4 + Math.random() * 1.6)); if (p.hote && e.j.find(x => x.i === j.id)?.b && Math.random() < .42) apres(900 + Math.random() * 1700, () => lancerBot(j, tirer(['tomate', 'popcorn', 'popcorn', 'rose']))); });
      const ph = { maj(dt) {
        if (fini && apres1 && tFin < 2.6 && (tFin += dt) >= 2.6) salon.tele.passer(PROG.attente('LA SUIVANTE ARRIVE…', () => arrivee([apres1])), { neige: .2 }); // quelqu'un ne l'a pas encore reçue
        if (!lu || fini) return; if (!tLu) reagir(); tLu += dt; const x = banque.vue(m); if (!x) return; if (p.hote && p.juge && prises < 3 && banque.temps(m) > (m.duree || 3) * [.12, .48, .84][prises]) { if (!prises || m.video || m.anime) (p.vues[k] ||= []).push(banque.capturer(x)); prises++; } if (banque.fini(m) || tLu > (m.duree || 3) + 5) terminer(); },
        clic: jeter, quitter() { banque.arreter(d.m); if (e.k >= e.d.length - 1) UI.outils(false); } };
      return ph;
    },

    // Le vote, sur la télé
    vote(e, p) {
      const medias = e.d.map(d => banque.media(d.m)), etat = { choix: -1, survol: -1, interdits: [] }, g = PROG.mosaique(medias, etat), table = tablee(p, () => e); let qui = null; nomsVisibles = false; UI.outils(false);
      salon.nuit(.3); sons.musique('vote'); sons.fond(.5); tous(j => j.perso.ressentir('reflechir')); sons.jouer('neige', { d: .15 }); lancers.essuyer(); salon.tele.passer(g, { neige: .24, fait: () => e.d.forEach(d => banque.lire(d.m, { boucle: true, volume: 0 })) });
      const cadrer = () => salon.marges({ ...marges(), b: UI.marges('b', '#votes') }), dire = c => { UI.bandeau({ manche: manche(e), texte: e.s, consigne: c }); cadrer(); };
      const attente = () => { UI.votes(null); etat.choix = -1; etat.interdits = []; dire(e.jg?.x === 1 && e.ok.length >= e.j.length ? 'Le juge délibère…' : e.ok.length < e.j.length ? `On compte les votes, ${e.ok.length} sur ${e.j.length}` : 'On compte les votes…'); };
      const choisir = i => { if (!qui || etat.interdits.includes(i) || i < 0) return; if (etat.choix >= 0 && etat.choix !== i) banque.lire(e.d[etat.choix].m, { boucle: true, volume: 0 }); if (etat.choix !== i) { etat.choix = i; sons.jouer('clic'); sons.fond(.1); banque.lire(e.d[i].m, { boucle: true, volume: .8 }); } afficher(); };
      const valider = () => { if (!qui || etat.choix < 0) return; const j = qui, k = etat.choix; qui = null; e.d.forEach(d => { const m = banque.media(d.m); if (m.source) banque.lire(d.m, { boucle: true, volume: 0 }); }); sons.fond(.5); sons.jouer('valide'); const l = table.noter(j, k); if (p.hote) p.moteur.voter(j, k); else K7.reseau.voter(e.z, e.m, l); tourner(500); };
      const afficher = () => { UI.votes({ titres: e.d.map(d => banque.meme(d.m)?.titre || 'Cassette effacée'), interdits: etat.interdits, choix: etat.choix, choisir, valider }); cadrer(); };
      const ouvrir = id => { qui = id; etat.choix = -1; etat.interdits = e.d.map((d, i) => d.a.includes(id) ? i : -1).filter(i => i >= 0); afficher(); dire('Vote pour la meilleure'); };
      const tourner = ms => { const id = table.suivant(); p.tour = table.plusieurs && id || null; if (!id) return attente(); if (!table.plusieurs) return ouvrir(id); attente(); apres(ms, () => passerA(id)); };
      const passerA = async id => { const j = e.j.find(x => x.i === id); etat.interdits = []; etat.choix = -1; UI.votes(null); UI.bandeau(null); if (await UI.cache(j, 'À toi de voter. Les autres, on ferme les yeux.', `C’est moi, ${j.n}`) && phase === ph) ouvrir(id); };
      const caseSous = ndc => { const uv = uvTele(ndc); if (!uv) return -1; const x = uv.x * 880, y = (1 - uv.y) * 660; return g.cases.findIndex(c => x >= c.x && x <= c.x + c.w && y >= c.y && y <= c.y + c.h); };
      const ph = { maj() { if (p.limite) UI.temps(Math.ceil((p.limite - performance.now()) / 1000)); }, bouge(ndc) { const i = qui ? caseSous(ndc) : -1; etat.survol = i; return i >= 0 && !etat.interdits.includes(i); }, clic(ndc) { choisir(caseSous(ndc)); },
        touche(k) { if (!qui) return; const n = e.d.length; if (/^[1-6]$/.test(k)) choisir(k - 1); else if (k === 'ArrowRight' || k === 'ArrowLeft') { let i = etat.choix; for (let x = 0; x < n; x++) { i = (i + (k === 'ArrowRight' ? 1 : n - 1) + (i < 0 && k === 'ArrowLeft' ? 1 : 0)) % n; if (!etat.interdits.includes(i)) break; } choisir(i); } else if (k === 'Enter') valider(); },
        change(x) { const av = e; e = x; if (x.ok.length > av.ok.length) sons.jouer('ding', { f: 990 }); if (!qui && !table.suivant()) attente(); }, quitter() { p.tour = null; e.d.forEach(d => banque.arreter(d.m)); UI.votes(null); UI.cache(null); UI.temps(null); } };
      salon.plan('vote'); tourner(400); return ph;
    },

    // Roulement de tambour, puis on découvre qui a mis quoi
    resultat(e, p) {
      const avant = {}, gains = {}; e.j.forEach(j => { gains[j.i] = 0; }); e.d.forEach(d => d.a.forEach(a => { gains[a] += d.pt; })); e.j.forEach(j => { avant[j.i] = j.p - gains[j.i]; });
      const gagnants = e.g >= 0 ? e.d[e.g].a : [], nom = id => e.j.find(j => j.i === id)?.n || '?'; let vu = null; UI.bandeau(null); UI.votes(null); UI.outils(false); UI.noms(e.j, { points: avant });
      const suspense = salon.calme ? 500 : 1500; salon.marges(); salon.plan('tele'); salon.nuit(.7); sons.musique(null); sons.jouer('roulement', { d: suspense / 1000 }); salon.tele.passer(PROG.message('VERDICT', e.jg ? 'LE JUGE A TRANCHÉ' : 'LE PUBLIC A PARLÉ'), { neige: .2 }); tous(j => j.perso.ressentir('peur')); regarder(TELE);
      const montrer = (k, volume) => { if (vu) banque.arreter(vu); const d = e.d[k], m = banque.media(d.m); vu = d.m; salon.tele.passer(PROG.video(m, { coin: k === e.g ? 'REPLAY' : `N° ${k + 1}`, temps: false, bandeauHaut: innerWidth < innerHeight * 1.05, bandeau: d.a.map(nom).join(' + '), points: '+' + d.pt }), { neige: .2 }); banque.lire(d.m, { boucle: true, volume }); };
      const suite = p.hote ? () => { sons.jouer('clic'); p.moteur.suite(); } : null; let ouvert = false;
      apres(suspense, () => {
        ouvert = true; nomsVisibles = true; salon.nuit(.08); UI.resultats(e, { suite, revoir: k => { sons.jouer('clic'); sons.fond(.06); montrer(k, .8); } }); cadrer(); salon.plan('resultat'); sons.musique('salon'); sons.fond(.3); UI.noms(e.j);
        if (e.g >= 0) { montrer(e.g, .5); sons.jouer('impact'); apres(120, () => sons.jouer('fanfare')); apres(300, () => sons.jouer('applaudit', { d: 2.2 })); const j = salon.joueur(gagnants[0]); lancers.confettis(j ? j.groupe.position.x : 0, 1.6, j ? j.groupe.position.z + .5 : 0); regarder(j ? v.set(j.groupe.position.x, 1.5, j.groupe.position.z) : TELE); }
        else { salon.tele.passer(PROG.message('ZÉRO POINT', 'PERSONNE N’A VOTÉ')); sons.jouer('erreur'); }
        tous(j => { const g = gagnants.includes(j.id); j.perso.ressentir(g ? 'victoire' : gains[j.id] ? 'applaudir' : tirer(['triste', 'ennui', 'colere', 'applaudir']), g ? 5 : 3.4, g ? 'fier' : 'repos'); if (g) j.perso.regarder(PUBLIC); }); UI.dire(e.g >= 0 ? `${gagnants.map(nom).join(' et ')} gagne la manche.` : 'Personne ne marque.');
      });
      const cadrer = () => { if (ouvert) salon.marges(innerWidth > innerHeight * 1.05 ? { d: UI.marges('d', '#resultats') } : { b: UI.marges('b', '#resultats') }); };
      return { cadrer, clic(ndc) { const c = lancers.viser(ndc); if (c[0] === 'j' && ouvert) jeter(ndc); }, touche(k) { if (k === 'Enter' && ouvert && document.activeElement === document.body) suite?.(); }, quitter() { if (vu) banque.arreter(vu); UI.resultats(null); } };
    },

    // Le podium
    fin(e, p) {
      if (p.hote && p.mode === 'ligne') partage.donner(e.j.length, banque.memes()); // la revanche voyage déjà
      UI.toutCacher(); nomsVisibles = true; lancers.nettoyer(); banque.toutArreter(); salon.nuit(.22); salon.disco(true); sons.musique('vote'); sons.fond(.6); const l = e.j.slice().sort((a, b) => b.p - a.p); UI.noms(e.j);
      const encore = p.hote ? () => { sons.jouer('clic'); lancer(lobby.composer(true)); } : null; // avec tous ceux qui sont encore là
      UI.fin(e, { encore, lobby: () => allerLobby() }); const f = $('#fin'); f.classList.add('attend'); salon.plan('podium'); salon.tele.passer(PROG.message(l[0].n.toUpperCase(), 'GAGNE LA SOIRÉE'));
      podium.montrer(l.map(j => j.i), n => { sons.jouer('impact', { f: [98, 82, 65][n] }); if (n === 0) { sons.jouer('fanfare', null, .15); sons.jouer('applaudit', { d: 3 }, .3); lancers.confettis(0, 2.4, .8); apres(1700, () => lancers.confettis(0, 2.4, .8)); f.classList.remove('attend'); cadrer(); tous(j => { if (j.perso.humeur === 'repos') j.perso.ressentir('applaudir'); }); apres(5200, () => tous(j => j.perso.ressentir('danse'))); } });
      const cadrer = () => salon.marges(innerWidth > innerHeight * 1.05 ? { d: UI.marges('d', '#fin') } : { b: UI.marges('b', '#fin') }); cadrer(); return { cadrer, clic: jeter, quitter() { f.classList.remove('attend'); podium.cacher(); salon.disco(false); } };
    }
  };
  const pluriel = n => n > 1 ? `${n} CASSETTES` : '1 CASSETTE';

  // En ligne, l'hôte lit les réponses des autres dans leur présence. Quelqu'un disparaît : un bot prend sa place
  function surReseau() {
    lobby.surReseau(); const p = partie, R = K7.reseau; if (!p?.hote || p.mode !== 'ligne') return; const gens = R.gens(); p.absents ||= new Map();
    const la = id => { const g = R.gens().find(x => x.id === pair(id)); return g && g.ou === p.moi; };
    p.joueurs.forEach(j => {
      if (j.type === 'bot' || pair(j.id) === p.moi || !p.e) return;
      if (!la(j.id)) { if (!p.absents.has(j.id)) p.absents.set(j.id, setTimeout(() => { if (partie === p && !la(j.id)) { p.moteur.partir(j.id); UI.alerte(`${j.nom} est parti.`); } }, 9000)); return; }
      if (p.absents.has(j.id)) { clearTimeout(p.absents.get(j.id)); p.absents.delete(j.id); } if (p.e.ok.includes(j.id)) return;
      const x = p.e.ph === 'choix' ? R.reponse(gens, 'p', j.id, p.e.z, p.e.m) : p.e.ph === 'vote' ? R.reponse(gens, 'o', j.id, p.e.z, p.e.m) : null; if (x != null) p.moteur[p.e.ph === 'choix' ? 'jouer' : 'voter'](j.id, x);
    });
  }

  // ---------- Boucle, entrées, démarrage ----------
  let ratio = 1, lent = 0, images = 0, avantPlein = 0;
  const finesse = () => Math.min(ratio, Math.sqrt(5e6 / Math.max(1, L * H))); // en plein écran sur un grand moniteur, 5 millions de points suffisent : plus ferait ramer sans se voir
  function mesurer() { L = innerWidth; H = innerHeight; salon.taille(L, H, finesse()); UI.poignee(); if (partie) phase?.cadrer?.(); else lobby?.cadrer(true); }
  // Si l'appareil peine, on baisse la finesse plutôt que la fluidité
  function adapter(d) { if (K7.qualiteFixe || document.hidden || d > .4) return; lent = lent * .95 + d * .05; if (++images > 70 && lent > .027) { images = 0; if (ratio > .8) { ratio = Math.max(.8, finesse() * .78); mesurer(); } else if (salon.rendu.shadowMap.enabled) { salon.rendu.shadowMap.enabled = false; salon.scene.traverse(o => { if (o.material) o.material.needsUpdate = true; }); } } }
  function placerNoms() { const z = $('#noms'); z.classList.toggle('eteint', !nomsVisibles); if (!nomsVisibles) return; const poses = [];
    for (const e of z.children) { const j = salon.joueur(e.dataset.id); if (!j) continue; j.perso.hautTete(v); v.y += .1; const p = salon.projeter(v, L, H), l = e.offsetWidth, h = e.offsetHeight; poses.push({ e, x: clamp(p.x, l / 2 + 4, L - l / 2 - 4), y: Math.max(p.y, h + 4), l, h }); }
    // de bas en haut : une étiquette qui en touche une autre monte d'un cran
    poses.sort((a, b) => b.y - a.y).forEach((a, i) => { for (const b of poses.slice(0, i)) if (Math.abs(a.x - b.x) < (a.l + b.l) / 2 + 3 && a.y > b.y - b.h - 3) a.y = b.y - b.h - 3; a.e.style.transform = `translate(${a.x.toFixed(1)}px, ${a.y.toFixed(1)}px) translate(-50%, -100%)`; }); }
  function image(x) { requestAnimationFrame(image); const d = (x - prec) / 1000, dt = clamp(d, 0, .2); prec = x; t += dt; phase?.maj?.(dt); lancers.maj(Math.min(dt, .06)); podium.maj(dt); main.maj(dt); salon.maj(dt, t); placerNoms(); salon.rendre(); adapter(d); }
  function entrees(canvas) {
    const ndc = ev => doigt.set(ev.clientX / L * 2 - 1, 1 - ev.clientY / H * 2);
    addEventListener('pointermove', ev => { if (ev.pointerType === 'mouse' || document.body.dataset.ecran !== 'jeu') ndc(ev); if (ev.pointerType === 'mouse') canvas.style.cursor = ev.target === canvas && phase?.bouge?.(doigt) ? 'pointer' : phase?.clic === jeter ? 'crosshair' : ''; if (ev.target !== canvas && phase?.bouge && ev.pointerType === 'mouse' && !$('#envoyer').contains(ev.target)) phase.bouge(v2.set(9, 9)); });
    canvas.addEventListener('pointerdown', ev => { ndc(ev); phase?.clic?.(doigt, ev.pointerType !== 'mouse'); });
    addEventListener('keydown', ev => { if (ev.key === 'Escape') { if (!$('#quitter').hidden) $('#quitter').hidden = true; else if (!partie) lobby.fermer(); return; } if (/^(INPUT|TEXTAREA)$/.test(ev.target.tagName) || (ev.target.tagName === 'BUTTON' && ['Enter', ' '].includes(ev.key))) return; if (ev.key.startsWith('Arrow') || ev.key === ' ') ev.preventDefault(); phase?.touche?.(ev.key); });
    ['pointerup', 'keydown'].forEach(n => addEventListener(n, () => sons.reveiller(), { passive: true })); document.addEventListener('visibilitychange', () => { K7.reseau.dire({ a: document.hidden ? 1 : null }); if (document.hidden) { sons.ctx?.suspend(); K7.voix.taire(); } else sons.ctx?.resume(); });
    addEventListener('resize', mesurer); K7.plein.surChange(() => { if (K7.plein.actif) avantPlein = ratio; else ratio = Math.max(ratio, avantPlein); lent = images = 0; mesurer(); }); // la finesse perdue en grand revient en petit
    canvas.addEventListener('webglcontextlost', ev => { ev.preventDefault(); K7.panne('La 3D s’est arrêtée. Recharge la page pour reprendre.'); }); $('#envoyer').addEventListener('click', () => phase?.envoyer?.());
  }
  const v2 = new T.Vector2(9, 9);

  K7.demarrer = async () => {
    const canvas = $('#scene'); ratio = Math.min(devicePixelRatio || 1, matchMedia('(pointer: coarse)').matches ? 1.6 : 2); if (K7.qualiteFixe) ratio = K7.qualiteFixe;
    await Promise.race([Promise.all(['40px "Bowlby One"', '40px "Permanent Marker"', '40px VT323', '700 40px Rubik'].map(f => document.fonts.load(f, 'Aé0'))), new Promise(r => setTimeout(r, 4000))]).catch(() => {});
    salon = K7.creerSalon(canvas); UI.images = K7.faireImages(salon); main = K7.creerMain(salon); lancers = K7.creerLancers(salon); podium = K7.creerPodium(salon); lobby = K7.creerLobby({ salon, lancers, doigt, lancer, rejoindre });
    K7.jeu = { salon, main, lancers, podium, lobby, get partie() { return partie; }, get phase() { return phase; } };
    UI.preparer({ fermer: lobby.fermer, quitter: () => allerLobby(), apercu: id => phase?.regarder?.(id) });
    entrees(canvas); salon.lieu('club'); mesurer(); allerLobby(true); prec = performance.now(); requestAnimationFrame(image); $('#charge').classList.add('parti'); setTimeout(() => { $('#charge').hidden = true; }, 500);
    K7.DEMOS.forEach(d => banque.media(d.id)); banque.connecter(); partage.surApport = (nom, n) => { if (!partie) UI.alerte(`${nom} apporte ${n > 1 ? n + ' memes' : 'un meme'}.`); }; partage.surPerte = () => partie?.moteur?.reparer(); K7.reseau.surChange(surReseau); K7.reseau.preparer(UI.moi.nom, UI.moi.tete); K7.juge.preparer().then(lobby.dessiner); setTimeout(() => salon.prechauffer(), 2500);
    const suite = window.claude?.hot; suite?.snapshot?.(lobby.garder); suite?.ready?.(lobby.reprendre);
  };
})();
