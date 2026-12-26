/* Le chef d'orchestre : il fait jouer les adversaires, tient les chronos, compte les exploits et enchaîne les manches.
   Seul celui qui héberge la partie (toujours le cas hors ligne) fait tourner le moteur ; un invité en ligne ne fait que regarder et envoyer ses coups. */
const PARTIE = (() => {
const M = MOTEUR, $ = s => document.querySelector(s); let P = null, tim = [], jeton = 0;
const dans = (ms, f) => { const k = jeton; tim.push(setTimeout(() => { if (k === jeton && P) f(); }, ms)); }, stop = () => { tim.forEach(clearTimeout); tim = []; jeton++; };
const VIT = [.88, .62, .4], CHANSON = { classique: 'classique', carnage: 'carnage', survie: 'survie', eclair: 'eclair', duo: 'classique' }, LIEU = { classique: 'observatoire', carnage: 'arene', survie: 'forge', eclair: 'orage', duo: 'clairiere' };
const bot = i => { const p = P.S.J[i]; return p.bot || !!P.absent?.(i); };
const ctxNeuf = () => ({ pio: 0, tours: 0, inf: 0, gros: 0, ult: 0, contre: 0, pris: 0, inter: 0, pvs: 0, pts: 0, perdues: 0, maxi: 0, duels: 0, derniere: null, pq: '', mPio: 0 });

/* ---------- ouvrir une partie ---------- */
function joueur(av, x = {}) { const f = PERSOS.INFO[av] || PERSOS.INFO.ambre; return { nom: f.court, av, pouv: f.p, bot: 1, niv: 1, ...x }; }
const moiJ = () => joueur(PROFIL.D.av, { nom: PROFIL.nom(), bot: 0 });
/* cfg : o (règles), joueurs, moi, type (libre, tour, defi, noel, ligne), ref, titre, lieu, graine, ou S pour reprendre */
function ouvrir(cfg) {
  stop(); arret = 0; const S = cfg.S ? M.rehydrater(cfg.S) : M.creer(cfg.o, cfg.joueurs, cfg.graine ?? Math.floor(Math.random() * 2 ** 31)); if (cfg.S) for (const p of S.J) p.sans ||= {};
  const lieu = cfg.lieu || (PROFIL.D.lieu !== 'auto' ? PROFIL.D.lieu : DECORS.saison() && ['classique', 'duo'].includes(S.o.mode) ? 'noel' : LIEU[S.o.mode]) || 'observatoire';
  P = { S, moi: cfg.moi || 0, noms: [], type: cfg.type || 'libre', ref: cfg.ref, titre: cfg.titre, sousTitre: cfg.sousTitre, lieu, dos: cfg.dos || PROFIL.D.dos, vit: VIT[PROFIL.REG.vit] || 1, role: cfg.role || 'local', C: { ...ctxNeuf(), ...cfg.C }, cfg, agir, tourDe, fenetre, finManche, mimes: () => ECRANS.mimes(), connu: k => !!PROFIL.D.vus[k], note: k => { if (!PROFIL.D.vus[k]) { PROFIL.D.vus[k] = 1; PROFIL.sauver(); } }, absent: cfg.absent };
  P.noms = S.J.map((p, i) => i === P.moi ? p.nom === 'Toi' ? 'Toi' : p.nom : p.nom); const j = $('#jeu'); $('#salle').style.backgroundImage = `url("${DECORS.image(lieu)}")`; DECORS.teintes(lieu, j); j.dataset.mode = S.o.mode; EFFETS.ambiance(DECORS.LIEUX[lieu].part); ECRANS.montre('jeu');
  SON.chanson(lieu === 'noel' ? 'noel' : P.type === 'tour' && P.ref >= 9 ? 'tour' : CHANSON[S.o.mode]); fenetre(null); chrono(null);
  if (S.ph === 'attente') { S.o.premier = cfg.premier ?? Math.floor(Math.random() * S.J.length); } TABLE.monter(P); if (P.role === 'invite') return P; if (S.ph === 'attente') nouvelleManche(); else if (S.ph === 'fin') finManche(S.res); else programmer(); return P;
}
function nouvelleManche() { if (!P || P.role === 'invite') return; P.C.mPio = 0; P.C.maxi = 0; diffuser(M.manche(P.S)); }

/* ---------- un coup ---------- */
function agir(a) { if (!P) return; SON.reveil(); if (P.role === 'invite') return RESEAU.action(a); faire(P.moi, a); }
function faire(j, a) { if (!P) return false; const E = M.jouer(P.S, j, a); if (!E) { TABLE.rafraichir(); return false; } diffuser(E); return true; }
function diffuser(E) { stop(); compter(E); if (P.role === 'hote') RESEAU.diffuse(E); TABLE.enfiler(E); garder(); programmer(); }
/* reçu de l'hôte */
function recevoir(E, S) { if (!P) return; P.S = M.rehydrater(S); compter(E); TABLE.enfiler(E); const k = ++jeton; TABLE.pret().then(() => { if (k === jeton && P) attenteHumaine(); }); }
function programmer() { const k = jeton; TABLE.pret().then(() => { if (k === jeton && P && !arret) planifier(); }); }
/* pause (1) ou page cachée (2) : adversaires et chronos s'arrêtent ; jamais en ligne, où les autres continuent */
let arret = 0;
function suspendre(q) { if (P?.role !== 'local') return; arret |= q; stop(); chrono(null); fenetre(null); }
function relancer(q) { if (!(arret & q)) return; arret &= ~q; if (!arret && P && P.S.ph !== 'fin') programmer(); }

/* ---------- qui doit jouer, et quand ---------- */
function attenteHumaine() { const S = P.S; if (S.ph === 'jeu' && S.o.chrono) chrono(S.tour, S.o.chrono * 1000); else chrono(null); if (S.ph === 'fen') fenetre(S.fen.j, duree(S)); }
const duree = S => (S.J[S.fen.j].bot ? 2700 : 3300) + (P.role !== 'local' ? 700 : 0);
function planifier() {
  const S = P.S, v = Math.max(.6, P.vit); if (S.ph === 'fin') return; attenteHumaine();
  if (S.ph === 'fen') {
    const d = duree(S); let b = null, t = d; S.J.forEach((p, i) => { if (p.hors || !bot(i)) return; const r = IA.reflexe(S, i); if (r != null && r < t) { t = r; b = i; } }); if (b != null) dans(t, () => faire(b, { a: b === S.fen?.j ? 'ultime' : 'contre' })); return dans(d + 60, expire);
  }
  if (S.ph === 'duel') { const { a, b, ca, cb } = S.duel; for (const [i, c] of [[a, ca], [b, cb]]) if (c == null && bot(i)) dans((700 + Math.random() * 900) * v, () => faire(i, IA.decider(S, i))); return dans(P.role === 'local' ? 20000 : 11000, expire); }
  if (S.ph === 'vision') { const j = S.vision.j; if (bot(j)) dans(800 * v, () => faire(j, IA.decider(S, j))); else if (P.role !== 'local') dans(20000, () => faire(j, { a: 'prendre', id: S.vision.ids[0] })); return; }
  const j = S.tour; if (S.o.inter) S.J.forEach((p, i) => { if (i === j || p.hors || !bot(i)) return; const q = IA.intercepter(S, i); if (q) dans(q.t * v, () => faire(i, q.act)); });
  if (bot(j)) { let t = IA.reflexion(S, j) * v; if (S.o.inter && S.J.some((p, i) => !bot(i) && p.main.some(id => M.interceptable(S, i, id)))) t = Math.max(t, 1500); if (S.J[P.moi].hors) t *= .5; return dans(t, () => robot(j)); }
  const lim = S.o.chrono ? S.o.chrono * 1000 : P.role !== 'local' ? 45000 : 0; if (lim) dans(lim + 120, () => { if (j === P.moi) TABLE.T.fermerDemande(); if (!faire(j, { a: S.tiree != null ? 'garder' : 'piocher' })) robot(j); });
}
function robot(j) { const S = P.S; if (S.ph !== 'jeu' || S.tour !== j) return; const a = IA.decider(S, j); if (IA.annonce(S, j, a)) return faire(j, { a: 'ultime' }); if (!faire(j, a)) faire(j, { a: 'piocher' }) || faire(j, { a: 'garder' }); }
function expire() { const E = M.expirer(P.S); if (E) diffuser(E); }

/* ---------- chronos visibles ---------- */
function barre(el, ms) { if (!el) return; el.style.transition = 'none'; el.style.transform = 'scaleX(1)'; void el.offsetWidth; el.style.transition = `transform ${ms}ms linear`; el.style.transform = 'scaleX(0)'; }
function chrono(j, ms) { for (const e of document.querySelectorAll('.tps')) { e.style.transition = 'none'; e.style.transform = 'scaleX(0)'; } const t = $('#temps'); t.hidden = !(P && j === P.moi); if (j == null || !P) return; if (j === P.moi) { barre(t.firstElementChild, ms); for (let s = 1; s <= 3; s++) dans(ms - s * 1000, () => SON.joue('tic', .5)); } else barre($(`#s${j} .tps`), ms); }
function fenetre(j, ms) { const i = $('#ult i'); i.style.transition = 'none'; i.style.transform = 'scaleX(0)'; if (j != null && ms) barre(i, ms); }
const tourDe = () => {};

/* ---------- exploits ---------- */
const T_ = id => PROFIL.trophee(id); // annoncé ensuite par montreTrophees
function compter(E) {
  const S = P.S, m = P.moi, C = P.C, st = PROFIL.D.st, c = id => S.C[id]; let der = null;
  for (const e of E) {
    if (e.k === 'tour' && e.j === m) C.tours++;
    else if (e.k === 'pose') { der = e; if (e.j === m) { C.derniere = c(e.id); if (c(e.id).v === 'd50') T_('apo'); } }
    else if (e.k === 'pioche') { const n = e.ids.length; if (e.j === m) { C.pio += n; C.mPio += n; C.gros = Math.max(C.gros, n); st.pio += n; st.gros = Math.max(st.gros, n); if (n >= 50) T_('prends50'); } else if ((e.pq === 'attaque' && P.att === m) || (['averse', 'spores', 'fete', 'maudit'].includes(e.pq) && der?.j === m) || (e.pq === 'bombe' && P.bombe === m)) { C.inf += n; st.inf += n; if (n >= 20) T_('deluge'); } }
    else if (e.k === 'att') P.att = e.j; else if (e.k === 'renvoi') { P.att = e.j; if (e.j === m && e.n >= 10) T_('miroir'); }
    else if (e.k === 'bombe') P.bombe = e.j; else if (e.k === 'boum') { if (e.j !== m && P.bombe === m) st.bombes++; }
    else if (e.k === 'ultime' && e.j === m) { C.ult++; st.ult++; } else if (e.k === 'contre') { if (e.j === m) { C.contre++; st.contre++; T_('contre'); } if (e.v === m) { C.pris++; st.pris++; } }
    else if (e.k === 'inter' && e.j === m) { C.inter++; st.inter++; } else if (e.k === 'pouvoir' && e.j === m) { C.pvs++; st.pvs++; PROFIL.D.vus['pv-' + e.p] = 1; }
    else if (e.k === 'duelfin' && e.g === m) { C.duels++; st.duels++; } else if (e.k === 'jeter' && e.j === m) { if (e.pq === 'purge' && e.ids.length >= 5) T_('purge5'); if (e.pq === 'rafale' && e.ids.length >= 3) T_('rafale4'); }
  }
  C.maxi = Math.max(C.maxi, S.J[m].main.length); if (E.some(e => e.k === 'pose' && e.j === m) && P.aveugleMoi) st.aveugle++; P.aveugleMoi = S.ph === 'jeu' && S.tour === m && S.aveugle; if (S.J[m].gren) C.croa = S.man; PROFIL.verifier(); montreTrophees();
}
function montreTrophees() { while (PROFIL.gagnes.length) ECRANS.toastTrophee(PROFIL.gagnes.shift()); }

/* ---------- fin de manche, fin de partie ---------- */
function finManche(r) {
  if (!P || P.fini === P.S.man) return; const S = P.S, m = P.moi, C = P.C, D = PROFIL.D, st = D.st, res = S.res || r, moiG = S.o.eq ? m % 2 === res.g % 2 : m === res.g; P.fini = S.man; C.pq = res.pq; const av = PROFIL.niveau(), cles = PROFIL.acquis(); let xp = 12;
  st.m++; if (moiG) { st.mg++; C.pts += res.pts; xp += 14; T_('premiere'); if (C.maxi >= 25) T_('revenant'); if (C.mPio === 0) T_('propre'); if (res.pq === 'minuit') T_('minuit'); if (S.lune) T_('lune'); if (res.pq === 'dernier') T_('dernier'); if (S.J[m].gren > 0 || C.croa === S.man) T_('croa'); if (res.pq === 'vide' && res.g === m && C.derniere && CARTES.joker(C.derniere)) T_('panache'); } else C.perdues++;
  const B = { r: res, moiG, match: S.match, xp0: D.xp };
  if (S.match) {
    const cl = M.classement(S), g = S.o.eq ? moiG : cl[0] === m, mo = st.modes[S.o.mode] ||= { p: 0, g: 0 }; B.cl = cl; B.g = g; st.p++; mo.p++; if (g) { st.g++; mo.g++; st.serie++; st.smax = Math.max(st.smax, st.serie); xp += 25 + 8 * (S.J.length - 2); if (S.J.length >= 6) T_('six'); if (S.o.mode === 'duo' || S.o.eq) T_('duo'); if (S.o.mode === 'eclair') T_('eclair'); } else st.serie = 0;
    xp = Math.round(xp * [.8, 1, 1.25][Math.max(...S.J.map(p => p.bot ? p.niv : 1))]); if (P.type === 'ligne') { st.ligne++; if (g) st.ligneg++; T_('ligne'); }
    if (P.type === 'tour') {
      const e = ETAGES.etage(P.ref); if (g && e.spirale) { B.record = P.ref > (D.spi || 0); D.spi = Math.max(D.spi || 0, P.ref); xp += 30; }
      else if (g) { const b = 1 | (e.b[0]?.f(C) ? 2 : 0) | (e.b[1]?.f(C) ? 4 : 0), vieux = D.to[P.ref] || 0; B.etoiles = b; B.neuves = b & ~vieux; D.to[P.ref] = vieux | b; for (const k of [1, 2, 4]) if (B.neuves & k) xp += 25; if (P.ref === 6) T_('tour6'); if (P.ref === 12) T_('tour12'); }
    }
    if (P.type === 'defi') { const j = P.ref, d = D.de; if (g && !(d.d === j && d.f)) { const h = PROFIL.jour(new Date(Date.now() - 864e5)); d.n = d.d === h && d.f ? d.n + 1 : 1; d.d = j; d.f = 1; d.max = Math.max(d.max, d.n); xp += 60; B.serie = d.n; } else if (d.d !== j) { const h = PROFIL.jour(new Date(Date.now() - 864e5)); if (d.d !== h || !d.f) d.n = 0; d.d = j; d.f = 0; } }
    if (P.type === 'noel' && g) T_('noel');
  }
  D.xp += xp; B.xp = xp; PROFIL.verifier(); B.xp1 = D.xp; B.n0 = av; B.n1 = PROFIL.niveau(); B.gains = PROFIL.acquis().filter(k => !cles.includes(k)); PROFIL.sauver(); montreTrophees(); if (S.match) oublier(); else garder(); chrono(null); ECRANS.bilan(P, B);
}
/* rejouer la même table */
function rejouer() { if (!P) return; const c = P.cfg; if (P.type === 'tour') return lancerEtage(P.ref); if (P.type === 'defi') return lancerDefi(); if (P.type === 'noel') return lancerNoel(); ouvrir({ ...c, S: null, C: null, o: P.S.o, joueurs: P.S.J.map(p => ({ nom: p.nom, av: p.av, bot: p.bot, niv: p.niv, pouv: p.pouv })), graine: undefined }); }

/* ---------- parties toutes prêtes ---------- */
const adv = (l, niv) => l.map(a => joueur(a, { niv }));
function lancerEtage(n) { const e = ETAGES.etage(n); ouvrir({ o: e.o, joueurs: [moiJ(), ...adv(e.adv, e.niv)], type: 'tour', ref: n, titre: e.spirale ? e.t : `Étage ${n}`, sousTitre: e.spirale ? 'La Spirale' : e.t, lieu: e.lieu, premier: 0 }); }
function lancerDefi() { const d = ETAGES.defi(); ouvrir({ o: d.o, joueurs: [moiJ(), ...adv(d.adv, d.niv)], type: 'defi', ref: d.jour, titre: 'Défi du jour', sousTitre: d.tw.map(t => t.n).join(' · '), lieu: d.lieu, graine: d.graine, premier: 0 }); }
function lancerNoel() { const d = ETAGES.noel(); ouvrir({ o: d.o, joueurs: [moiJ(), ...adv(d.adv, d.niv)], type: 'noel', titre: d.t, sousTitre: 'Manche unique', lieu: 'noel', dos: 'flocon', premier: 0 }); }
const CIBLES = { classique: [0, 200, 500], carnage: [0, 300, 700], survie: [0, 200, 500], eclair: [0, 200, 500], duo: [0, 200, 500] };
function regles(L) { const m = MOTEUR.MODES[L.mode], o = { mode: L.mode, ...m.o, ...(L.r?.[L.mode] || {}) }; o.cible = CIBLES[L.mode][L.duree]; return o; }
function lancerLibre() { const R = PROFIL.REG, L = R.lib, n = L.mode === 'duo' ? 3 : L.n, dispo = ECRANS.adversaires(), pris = []; for (let i = 0; i < n; i++) { let a = L.adv[i]; if (!a || !dispo.includes(a) || pris.includes(a) || a === PROFIL.D.av) { const l = dispo.filter(x => !pris.includes(x) && !L.adv.includes(x) && x !== PROFIL.D.av); a = l[Math.floor(Math.random() * l.length)] || dispo[i]; } pris.push(a); } ouvrir({ o: regles(L), joueurs: [moiJ(), ...adv(pris, R.diff)], type: 'libre' }); }

/* ---------- partie en cours : gardée pour pouvoir fermer et revenir ---------- */
const photo = () => { if (!P || P.role !== 'local' || P.S.ph === 'attente') return null; const { C, ...S } = P.S; return { S, moi: P.moi, type: P.type, ref: P.ref, titre: P.titre, sousTitre: P.sousTitre, lieu: P.lieu, dos: P.dos, C: P.C, t: Date.now() }; };
function garder() { const f = photo(); if (f && !(f.S.ph === 'fin' && f.S.match)) PROFIL.ecrire('sortilege-partie', f); }
function oublier() { PROFIL.ecrire('sortilege-partie', null); }
const enAttente = () => { const f = PROFIL.lire('sortilege-partie', null); return f?.S?.J?.length > 1 && f.S.pioche ? f : null; };
function reprendre(f = enAttente()) { if (!f) return; ouvrir({ ...f, S: f.S }); }
function quitter() { stop(); arret = 0; if (P?.role === 'local') garder(); P = null; TABLE.quitter(); chrono(null); SON.tension(false); SON.lune(false); EFFETS.vide(); }
return { ouvrir, nouvelleManche, recevoir, faire, finManche, rejouer, lancerEtage, lancerDefi, lancerNoel, lancerLibre, regles, CIBLES, joueur, moiJ, photo, reprendre, enAttente, oublier, quitter, programmer, stop, suspendre, relancer, get P() { return P; }, vitesse(v) { if (P) P.vit = VIT[v] || 1; } };
})();
