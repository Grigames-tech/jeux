// Les règles du jeu. Le moteur ne dessine rien : il fait évoluer un "état"
// que l'affichage suit. En ligne, seul l'hôte fait tourner le moteur.
//
// Phases : situation > choix > lecture > vote > resultat > (manche suivante) > fin
window.K7 = window.K7 || {};
(() => {
  const K7 = window.K7;
  const MAIN = 6;

  // opt : { joueurs:[{id,nom,tete,couleur,type:'humain'|'bot'}], manches, memes:[...], tirage (donne une situation {x, g} à chaque appel),
  //         enLigne (temps limité), parEcran (joueurs sur un même écran, au plus), juge (fonction ou null), z (nom de la partie), surChange,
  //         donne (les premières cassettes à distribuer, déjà en route chez les autres), dispo (ce meme est-il encore accessible ?),
  //         pret (ce meme est-il arrivé chez tout le monde ? true, ou une promesse) }
  K7.creerMoteur = opt => {
    const memes = new Map(opt.memes.map(m => [m.id, m])), r = Math.random;
    const joueurs = opt.joueurs.map(j => ({ i: j.id, n: j.nom, t: j.tete, c: j.couleur, p: 0, b: j.type === 'bot' ? 1 : 0 }));
    const mains = {}, histo = [];
    const sortis = new Set(), dispo = id => !opt.dispo || opt.dispo(id); // sortis : déjà distribués dans cette partie
    let pioche = (opt.donne || []).filter(id => memes.has(id)), cites = [], minuteur = null, fin = false, bots = [], choix = {}, votes = {}, lancers = [], sitCourante = null, verdict = null;
    const e = { z: opt.z || '', ph: 'attente', m: 0, mt: opt.manches, s: '', j: joueurs, h: mains, ok: [], d: [], k: -1, max: 0, jg: null, g: -1, n: 0 }, enPlus = Math.max(0, (opt.parEcran || 1) - 1);

    const dire = () => { e.n++; opt.surChange(JSON.parse(JSON.stringify(e))); }; // l'affichage reçoit une copie, comme par le réseau
    const apres = (ms, f) => { clearTimeout(minuteur); minuteur = setTimeout(() => { if (!fin) f(); }, ms); };
    const botApres = (ms, f) => bots.push(setTimeout(() => { if (!fin) f(); }, ms));
    const stopBots = () => { bots.forEach(clearTimeout); bots = []; };

    function piocher(main) {
      for (let essai = 0; essai < 2; essai++) {
        const i = pioche.findIndex(id => !main.includes(id) && dispo(id)); if (i >= 0) { const id = pioche.splice(i, 1)[0]; sortis.add(id); return id; }
        const pris = new Set(Object.values(mains).flat()), tout = [...memes.keys()].filter(dispo), libres = tout.filter(id => !pris.has(id)), neufs = libres.filter(id => !sortis.has(id)); if (!neufs.length) sortis.clear(); pioche = K7.melanger(neufs.length ? neufs : libres.length ? libres : tout, r);
      }
      return K7.tirer([...memes.keys()].filter(dispo), r) || K7.tirer([...memes.keys()], r);
    }
    // Celui qui apportait les memes est parti ? Les démos prennent la place de ceux que plus personne n'a
    const completer = () => { const reste = [...memes.keys()].filter(dispo).length; if (reste < memes.size && reste < joueurs.length * MAIN + 4) K7.DEMOS.forEach(d => memes.set(d.id, d)); };
    function distribuer() { completer(); const n = Math.min(MAIN, memes.size); joueurs.forEach(j => { const m = mains[j.i] = (mains[j.i] || []).filter(dispo); while (m.length < n) m.push(piocher(m)); }); }
    function reparer() { if (e.ph !== 'situation' && e.ph !== 'choix') return; let n = 0; joueurs.forEach(j => { const m = mains[j.i]; if (!choix[j.i]) m?.forEach((id, i) => { if (dispo(id)) return; completer(); m[i] = piocher(m); n++; }); }); if (n) dire(); }
    function situation() {
      sitCourante = opt.tirage(); if (!sitCourante.x.includes('{')) return K7.espaces(sitCourante.x);
      if (!cites.length) cites = K7.melanger(joueurs, r); const a = cites.pop(), b = K7.tirer(joueurs.filter(j => j !== a), r) || a; return K7.remplir(sitCourante.x, a.n, b.n); // chacun son tour d'être cité
    }
    // Affinité entre un meme et la situation, pour que les bots ne répondent pas n'importe quoi
    const affinite = (id, flou = 2.2) => { const g = memes.get(id)?.g || []; const s = sitCourante?.g || []; return s.reduce((a, x, i) => a + (g.includes(x) ? 3 - i * .7 : 0), 0) + r() * flou; };

    function manche() {
      if (e.m >= e.mt) return final();
      stopBots(); e.m++; e.s = situation(); e.d = []; e.ok = []; e.k = -1; e.jg = null; e.g = -1; choix = {}; votes = {}; verdict = null; distribuer(); e.ph = 'situation'; e.max = 0; dire();
      apres(7000 + e.s.length * 90, debutChoix); // l'affichage prévient avant, dès que la phrase est lue
    }
    function debutChoix() {
      if (e.ph !== 'situation') return; e.ph = 'choix'; e.ok = []; e.max = opt.enLigne ? 75000 + enPlus * 45000 : 0; dire();
      joueurs.filter(j => j.b).forEach(j => botApres(1600 + r() * 5200, () => jouer(j.i, mains[j.i].map(id => [affinite(id), id]).sort((a, b) => b[0] - a[0])[0][1])));
      if (e.max) apres(e.max + 1500, () => { joueurs.forEach(j => { if (!choix[j.i]) choix[j.i] = K7.tirer(mains[j.i], r); }); debutLecture(); });
    }
    function jouer(id, meme) {
      if (e.ph !== 'choix' || choix[id] || !mains[id]?.includes(meme)) return false;
      choix[id] = meme; e.ok = Object.keys(choix);
      if (joueurs.every(j => choix[j.i])) { stopBots(); dire(); apres(900, debutLecture); } else dire();
      return true;
    }
    function debutLecture() {
      if (e.ph !== 'choix') return; stopBots(); const par = new Map();
      joueurs.forEach(j => { const m = choix[j.i]; if (!par.has(m)) par.set(m, []); par.get(m).push(j.i); mains[j.i] = mains[j.i].filter(x => x !== m); });
      e.d = K7.melanger([...par].map(([m, a]) => ({ m, a })), r); lancers = e.d.map(() => ({ tomate: 0, rose: 0, popcorn: 0 })); e.ph = 'lecture'; e.k = -1; e.ok = []; suivante();
    }
    function suivante() {
      if (e.ph !== 'lecture') return; clearTimeout(minuteur); if (e.k >= e.d.length - 1) return debutVote(); e.max = 0;
      const k = e.k + 1, va = () => { if (fin || e.ph !== 'lecture' || e.k !== k - 1) return; e.k = k; dire(); apres(Math.min(memes.get(e.d[k].m)?.duree || 4, K7.banque.MAX_LECTURE) * 1000 + 7000, suivante); }; // filet de sécurité si la vidéo ne se lance pas
      const pret = opt.pret ? opt.pret(e.d[k].m) : true; if (pret === true) return va(); if (!k) dire(); pret.then(va, va); // on ne lance la cassette que quand tout le monde l'a reçue
    }
    const options = id => e.d.map((d, k) => k).filter(k => !e.d[k].a.includes(id)); // on ne vote jamais pour sa cassette
    function debutVote() {
      const libres = joueurs.map(j => [j, options(j.i)]), duel = opt.juge && e.d.length > 1;
      e.ph = 'vote'; e.ok = []; e.k = -1; e.max = 0; e.jg = duel ? { x: 1 } : null;
      // Un seul choix possible, ce n'est pas un vote : il compte d'office, sauf s'il y a un juge pour trancher
      const reel = e.d.length > 1 && libres.some(([, o]) => o.length > 1);
      libres.forEach(([j, o]) => { if (!reel) votes[j.i] = o.length && !duel ? o[0] : -1; else if (!o.length) votes[j.i] = -1; });
      e.ok = Object.keys(votes); if (duel) demanderAuJuge();
      if (reel) {
        if (opt.enLigne) e.max = 40000 + enPlus * 25000;
        joueurs.filter(j => j.b && votes[j.i] == null).forEach(j => botApres(1800 + r() * 3800, () => voter(j.i, options(j.i).map(k => [affinite(e.d[k].m, 7), k]).sort((a, b) => b[0] - a[0])[0][1])));
      }
      dire(); if (!conclure() && e.max) apres(e.max + 1500, () => { joueurs.forEach(j => { votes[j.i] ??= -1; }); if (verdict?.attente) verdict = { absent: true }; conclure(); });
    }
    function demanderAuJuge() {
      const m = e.m, v0 = verdict = { attente: true }, noms = e.d.map(d => memes.get(d.m)?.titre || '?');
      const rendre = v => {
        if (fin || e.m !== m || e.ph !== 'vote' || verdict !== v0) return;
        verdict = v && e.d[v.c] ? { c: v.c, t: String(v.t || '').slice(0, 220) } : { absent: true }; e.jg = { x: verdict.absent ? 3 : 2 }; if (!conclure()) dire();
      };
      setTimeout(rendre, 32000); opt.juge({ situation: e.s, memes: noms }).then(rendre, () => rendre());
    }
    function voter(id, k) {
      if (e.ph !== 'vote' || votes[id] != null || !options(id).includes(k)) return false;
      votes[id] = k; e.ok = Object.keys(votes);
      if (!conclure()) dire(); return true;
    }
    function conclure() {
      if (e.ph !== 'vote' || joueurs.some(j => votes[j.i] == null) || verdict?.attente) return false;
      stopBots(); dire(); apres(700, resultat); return true;
    }
    function resultat() {
      if (e.ph !== 'vote') return;
      e.d.forEach((d, k) => {
        d.v = Object.keys(votes).filter(id => votes[id] === k); d.jg = verdict?.c === k ? 1 : 0; d.l = lancers[k];
        d.plein = d.v.length >= 3 && d.v.length === joueurs.length - d.a.length ? 1 : 0; // carton plein : tous les autres ont voté pour elle
        d.pt = d.v.length + d.jg + d.plein; d.a.forEach(id => { joueurs.find(j => j.i === id).p += d.pt; }); histo.push({ m: d.m, a: d.a, pt: d.pt, l: d.l, s: e.s });
      });
      // Égalité : le public départage avec ses roses et ses tomates
      const max = Math.max(...e.d.map(d => d.pt)), cote = d => d.l.rose - d.l.tomate;
      e.g = max > 0 ? e.d.map((d, k) => ({ d, k, h: r() })).filter(x => x.d.pt === max).sort((a, b) => cote(b.d) - cote(a.d) || a.h - b.h)[0].k : -1;
      e.jg = verdict?.t ? { c: verdict.c, t: verdict.t } : null; e.ph = 'resultat'; e.ok = []; e.max = 0; dire(); if (opt.enLigne) apres(24000, manche);
    }
    function final() {
      stopBots(); e.ph = 'fin'; const cote = x => x.l.rose - x.l.tomate, or = histo.slice().sort((a, b) => b.pt - a.pt || cote(b) - cote(a))[0], to = histo.slice().sort((a, b) => b.l.tomate - a.l.tomate)[0];
      e.or = or && or.pt ? { m: or.m, a: or.a, pt: or.pt, s: or.s } : null; e.to = to && to.l.tomate ? { m: to.m, a: to.a, n: to.l.tomate } : null; e.max = 0; dire();
    }

    return {
      etat: e, demarrer: manche, jouer, voter, reparer,
      situationVue: () => { if (e.ph === 'situation') { clearTimeout(minuteur); debutChoix(); } },
      lectureFinie: k => { if (e.ph === 'lecture' && k === e.k) { clearTimeout(minuteur); suivante(); } },
      suite: () => { if (e.ph === 'resultat') { clearTimeout(minuteur); manche(); } },
      lancer: type => { if (e.ph === 'lecture' && lancers[e.k]?.[type] != null) lancers[e.k][type]++; },
      // un joueur en ligne s'en va : le tour continue sans lui
      partir: id => { const i = joueurs.findIndex(j => j.i === id); if (i < 0 || e.ph === 'fin') return; if (e.ph === 'choix' && !choix[id]) jouer(id, mains[id][0]); else if (e.ph === 'vote' && votes[id] == null) { votes[id] = -1; e.ok = Object.keys(votes); if (!conclure()) dire(); } joueurs[i].b = 1; joueurs[i].x = 1; },
      arreter() { fin = true; clearTimeout(minuteur); stopBots(); }
    };
  };
})();
