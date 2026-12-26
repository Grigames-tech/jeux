// Le jeu en ligne. Pas de serveur ni de code à taper : tous ceux qui ont la page
// ouverte partagent leur "présence". Au lobby, chacun annonce qui il est. En partie,
// l'hôte publie l'état et les autres publient leurs choix. Ce qui vient des autres
// est toujours vérifié avant usage.
//
// Ma présence : v version, n nom, h tête, at arrivée, a onglet caché, s où je suis (id de l'hôte que je suis,
// 1 = partie privée), k prêt, l joueurs sur mon écran, t réglages de la table, c décompte, e humeur,
// g état de la partie que j'héberge, y titres des cassettes distribuées, p mes cassettes, o mes votes, z mes lancers,
// b ma vidéothèque [combien de memes, son empreinte, sait-on se brancher], w ceux à qui je suis branché (partage.js)
window.K7 = window.K7 || {};
(() => {
  const K7 = window.K7, VERSION = 3;
  let room = null, etat = 'attente', connecte = false, mienne = null, seq = 0, jets = [], surJet = null, surEtat = null, surPerte = null, hoteVu = null, tPerte = null, dernier = '';
  const abonnes = new Set(), vus = new Map(), prevenir = () => abonnes.forEach(f => f());
  const texte = (v, n) => typeof v === 'string' ? v.replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2060-\u206f\ufeff]/g, ' ').trim().slice(0, n) : '';
  const nb = (v, d = 0) => Number.isFinite(v) ? v : d, liste = (v, n = 12) => Array.isArray(v) ? v.slice(0, n) : [];
  const tete = v => K7.TETES.some(t => t.id === v) ? v : 'k7', code = v => texte(v, 80);

  // Relit l'état publié par l'hôte sans jamais lui faire confiance
  function lireEtat(g) {
    if (!g || typeof g !== 'object' || !['situation', 'choix', 'lecture', 'vote', 'resultat', 'fin'].includes(g.ph)) return null;
    const ids = v => liste(v).map(code), j = liste(g.j, 6).map(x => ({ i: code(x?.i), n: texte(x?.n, 14) || '?', t: tete(x?.t), c: /^#[0-9a-f]{6}$/i.test(x?.c) ? x.c : '#13a592', p: nb(x?.p), b: x?.b ? 1 : 0 }));
    const jets = l => ({ tomate: nb(l?.tomate), rose: nb(l?.rose), popcorn: nb(l?.popcorn) }), h = {}; if (g.h && typeof g.h === 'object') j.forEach(x => { h[x.i] = ids(g.h[x.i]); });
    const prix = p => p && typeof p === 'object' ? { m: code(p.m), a: ids(p.a), pt: nb(p.pt), n: nb(p.n), s: texte(p.s, 200) } : null;
    const d = liste(g.d, 6).map(x => ({ m: code(x?.m), a: ids(x?.a), v: ids(x?.v), jg: x?.jg ? 1 : 0, plein: x?.plein ? 1 : 0, pt: nb(x?.pt), l: jets(x?.l) }));
    return { z: code(g.z), ph: g.ph, m: nb(g.m, 1), mt: nb(g.mt, 5), s: texte(g.s, 200), j, h, ok: ids(g.ok), d, k: Math.min(nb(g.k, -1), d.length - 1), max: nb(g.max), g: Math.min(nb(g.g, -1), d.length - 1), jg: g.jg ? { x: nb(g.jg.x), c: nb(g.jg.c, -1), t: texte(g.jg.t, 220) } : null, or: prix(g.or), to: prix(g.to), n: nb(g.n) };
  }
  const lireTable = t => Array.isArray(t) ? { manches: [3, 5, 8].includes(t[0]) ? t[0] : 5, juge: !!t[1], bots: liste(t[2], 5).map(b => ({ id: 'b.' + code(b?.[0]), nom: texte(b?.[1], 14) || 'Bot', tete: tete(b?.[2]), ...(b?.[3] && { auto: true }) })) } : null;

  const R = K7.reseau = {
    get etat() { return etat; }, get connecte() { return connecte; }, get moi() { return room?.peers().find(p => p.sameTab)?.peer || null; },
    surChange(f) { abonnes.add(f); return () => abonnes.delete(f); },
    brancher(o) { surEtat = o.etat || null; surJet = o.jet || null; surPerte = o.perte || null; },
    async preparer(nom, h) {
      room = await K7.utiliser('room'); if (!room) { etat = 'absent'; return prevenir(); }
      const finie = () => { etat = 'absent'; connecte = false; prevenir(); }; mienne = { v: VERSION, n: nom, h, at: Date.now(), a: document.hidden ? 1 : null }; R.dire({});
      room.onConnection(v => { const retour = v && !connecte && etat === 'pret'; connecte = v; if (retour) R.dire({}); prevenir(); }, finie); // connexion revenue : on se présente à nouveau
      room.onPeers(() => { try { recevoir(); } catch (e) { console.warn('réseau', e.message); } prevenir(); }, finie); etat = 'pret'; K7.partage.demarrer(room); prevenir();
    },
    // Tous ceux qui ont la page ouverte, du premier au dernier arrivé. L'hôte est le premier qui soit au lobby, devant son écran
    gens() {
      if (!room) return [];
      const l = room.peers().filter(p => p.kind === 'viewer' && p.presence?.v === VERSION).map(({ peer, sameTab, presence: o }) => ({
        id: peer, moi: sameTab, nom: texte(o.n, 14) || 'Anonyme', tete: tete(o.h), at: nb(o.at, 9e15), absent: !!o.a, ou: o.s === 1 ? 1 : code(o.s) || null, pret: !!o.k, table: lireTable(o.t), compte: nb(o.c), emote: liste(o.e, 2), brut: o,
        locaux: liste(o.l, 5).map((x, i) => ({ id: peer + '~' + (i + 1), nom: texte(x?.[0], 14) || 'Invité', tete: tete(x?.[1]) }))
      }));
      l.sort((a, b) => a.at - b.at || (a.id < b.id ? -1 : 1)); const chef = l.find(p => !p.ou && !p.absent) || l.find(p => !p.ou); l.forEach(p => { p.hote = p === chef; }); return l;
    },
    // Les parties en cours chez les autres
    parties: () => R.gens().filter(g => !g.moi && g.brut.g).map(g => ({ chez: g.id, nom: g.nom, etat: lireEtat(g.brut.g) })).filter(p => p.etat && p.etat.ph !== 'fin'),
    // Change ma présence ; une valeur null efface le champ
    dire(o) { if (!mienne) return; Object.assign(mienne, o); room?.presence(mienne).catch(x => console.warn('présence', x.message)); },
    publier(e, titres) { R.dire({ g: e, y: titres }); },
    choisir(z, m, l) { R.dire({ p: [z, m, ...l] }); },
    voter(z, m, l) { R.dire({ o: [z, m, ...l] }); },
    // Ce qu'un joueur a répondu pour cette manche (chacun peut avoir plusieurs joueurs sur son écran)
    reponse(gens, champ, id, z, m) { const [pair, n] = id.split('~'), r = gens.find(g => g.id === pair)?.brut[champ]; return Array.isArray(r) && r[0] === z && r[1] === m ? r[2 + (+n || 0)] ?? null : null; },
    // Les lancers : on garde les quatre derniers, chacun numéroté, pour n'en perdre aucun quand ça mitraille
    jeter(type, cible) { jets = [...jets, [++seq, type, ...cible]].slice(-4); R.dire({ z: jets }); },
    suivrePartie(id) { hoteVu = id; dernier = ''; clearTimeout(tPerte); tPerte = null; if (id) recevoir(); },
    lireEtat
  };

  function recevoir() {
    const gens = R.gens(), hote = hoteVu && gens.find(p => p.id === hoteVu);
    if (hoteVu) {
      if (hote?.brut.g) { clearTimeout(tPerte); tPerte = null; const e = lireEtat(hote.brut.g), cle = e && [e.z, e.n, e.ph, e.m].join('/'); if (e && cle !== dernier) { dernier = cle; surEtat?.(e, hote); } }
      else tPerte ??= setTimeout(() => { const l = R.gens().find(p => p.id === hoteVu); tPerte = null; if (hoteVu && !l?.brut.g) { hoteVu = null; surPerte?.(); } }, hote ? 900 : 8000);
    }
    for (const p of gens) if (!p.moi) for (const z of liste(p.brut.z, 4)) {
      const [n, type, ...c] = liste(z, 6), deja = vus.get(p.id) || 0; if (!Number.isFinite(n) || n <= deja) continue; const neuf = vus.has(p.id); vus.set(p.id, n);
      const cible = c[0] === 'e' ? ['e', K7.clamp(nb(c[1], .5), 0, 1), K7.clamp(nb(c[2], .5), 0, 1)] : c[0] === 'j' ? ['j', code(c[1])] : ['m', K7.clamp(nb(c[1]), -6.5, 6.5), K7.clamp(nb(c[2]), 0, 6), K7.clamp(nb(c[3]), -4.1, 6)];
      if ((neuf || n < 4) && ['tomate', 'popcorn', 'rose'].includes(type)) surJet?.(p.id, type, cible);
    }
  }
})();
