/* Entre amis. L'hôte fait tourner la partie ; tout passe par la « présence » de la page, que même un simple invité a le droit d'envoyer.
   Présence (4 Ko au plus) : g version, p joueur, n nom, a personnage, t0 heure d'ouverture, h table rejointe, i mes coups, m ma réaction ;
   et pour l'hôte : t la table, s l'état compact, e les derniers événements, k les coups déjà reçus de chacun.
   Ce qui arrive des autres n'est jamais cru sur parole : tout est vérifié et nettoyé avant d'être montré. */
const RESEAU = (() => {
const VERSION = 'sortilege-3', M = MOTEUR, own = (o, k) => typeof k === 'string' && Object.prototype.hasOwnProperty.call(o, k);
const ses = { lire: k => { try { return JSON.parse(sessionStorage.getItem(k)); } catch (e) { return null; } }, ecrire: (k, v) => { try { v == null ? sessionStorage.removeItem(k) : sessionStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };
const pid = ses.lire('so-pid') || Array.from({ length: 8 }, () => 'abcdefghjkmnpqrstuvwxyz23456789'[Math.floor(Math.random() * 31)]).join(''); ses.ecrire('so-pid', pid);
const t0 = Date.now(), txt = (x, n = 14) => typeof x === 'string' ? x.replace(/[\u0000-\u001f\u200b-\u200f\u2028-\u202e\u2066-\u2069]/g, '').trim().slice(0, n) : '', ent = x => Number.isFinite(x) ? Math.trunc(x) : 0, perso = a => own(PERSOS.INFO, a) ? a : 'ambre';
let room = null, etat = window.claude?.use ? 'attente' : 'absent', ici = new Map(), role = null, hote = null, T = null, bat = 0;
let anneau = [], nEv = 0, recu = new Map(), ack = {}, coups = [], nCoup = 0, reac = [0, 0], vuR = new Map(), vu = -1, partie = null, perdu = 0, dernierS = null, paquet = '';

/* ---------- compacter ---------- */
const c2 = n => n.toString(36).padStart(2, '0'), ch = l => l.map(c2).join(''), dch = s => typeof s === 'string' ? (s.match(/[0-9a-z]{2}/g) || []).map(x => parseInt(x, 36)) : [], octets = o => new TextEncoder().encode(JSON.stringify(o)).length;
const coder = e => { const r = { ...e }; if (r.ids) r.ids = ch(r.ids); if (r.m) r.m = r.m.map(ch); for (const k in r) if (r[k] == null) delete r[k]; return r; };
function lireEv(e) { if (!e || !own(TABLE.T.SCENES, e.k)) return null; const r = {}; for (const k in e) { const v = e[k]; r[k] = k === 'ids' ? dch(v) : k === 'm' ? (Array.isArray(v) ? v.map(dch) : []) : k === 'l' || k === 'det' ? (Array.isArray(v) ? v.map(ent) : []) : typeof v === 'number' ? ent(v) : typeof v === 'boolean' ? v : typeof v === 'string' && /^\w{1,14}$/.test(v) ? v : null; } for (const k of ['id', 'g']) if (!(k in r)) r[k] = null; return r; }
const etatC = S => ({ n: nEv, ma: S.man, J: S.J.map(p => [ch(p.main), p.pts, p.vict, p.dit ? 1 : 0, p.gel, p.gren, p.noir ? 1 : 0, p.hors ? 1 : 0, p.dbl ? 1 : 0, p.pv ? 1 : 0, p.sorti]), pi: S.pioche.length, ta: ch(S.tas.slice(-5)), c: CARTES.ELEM.indexOf(S.coul), d: S.sens, t: S.tour, at: S.att, rg: S.rang, ti: S.tiree, ph: S.ph, f: S.fen && S.fen.j, du: S.duel && [S.duel.a, S.duel.b], vi: S.vision && [S.vision.j, ch(S.vision.ids)], bo: S.bombe && S.bombe.n, bl: S.bluff ? S.bluff.par : null, av: S.aveugle ? 1 : 0, lu: S.lune ? 1 : 0, el: S.elim, cp: S.coups, r: S.res, mt: S.match ? 1 : 0 });
function lireEtat(t, s) {
  const n = t.J.length, C = M.rehydrater({ o: t.o, J: t.J }).C, ok = l => l.filter(i => i < C.length); if (!s || !Array.isArray(s.J) || s.J.length !== n) return null; const si = x => Number.isInteger(x) && x >= 0 && x < n ? x : 0;
  const S = { o: t.o, C, man: ent(s.ma), J: s.J.map((q, i) => ({ nom: t.J[i].n, av: t.J[i].a, bot: t.J[i].b, niv: 1, pouv: PERSOS.INFO[t.J[i].a].p, main: ok(dch(q[0])), pts: ent(q[1]), vict: ent(q[2]), dit: !!q[3], gel: ent(q[4]), gren: ent(q[5]), noir: q[6] ? 1 : 0, hors: !!q[7], dbl: !!q[8], pv: !!q[9], sorti: ent(q[10]), sans: {} })), pioche: ent(s.pi), tas: ok(dch(s.ta)), coul: CARTES.ELEM[s.c] || 'fire', sens: s.d < 0 ? -1 : 1, tour: si(s.t), att: ent(s.at), rang: ent(s.rg), tiree: Number.isInteger(s.ti) ? s.ti : null, ph: ['jeu', 'fen', 'duel', 'vision', 'fin'].includes(s.ph) ? s.ph : 'jeu', fen: Number.isInteger(s.f) ? { j: si(s.f) } : null, duel: Array.isArray(s.du) ? { a: si(s.du[0]), b: si(s.du[1]) } : null, vision: Array.isArray(s.vi) ? { j: si(s.vi[0]), ids: ok(dch(s.vi[1])) } : null, bombe: Number.isInteger(s.bo) ? { n: s.bo } : null, bluff: Number.isInteger(s.bl) ? { par: si(s.bl) } : null, aveugle: !!s.av, lune: s.lu ? 1 : 0, elim: ent(s.el), coups: ent(s.cp), match: !!s.mt, res: null };
  if (!S.tas.length) return null; if (s.r && typeof s.r === 'object') S.res = { g: si(s.r.g), pts: ent(s.r.pts), pq: txt(s.r.pq, 10), det: Array.isArray(s.r.det) ? s.r.det.map(ent) : S.J.map(() => 0) }; if (S.ph === 'fin' && !S.res) return null; return S;
}
/* la table telle qu'un autre la décrit */
function lireTable(p) {
  const t = p?.t; if (!t || !own(M.MODES, t.m) || !Array.isArray(t.J) || t.J.length < 1 || t.J.length > 6) return null; const o = { mode: t.m, main: 7, cible: 0 }; if (t.o && typeof t.o === 'object') for (const k of ['main', 'cible', 'chrono', 'elim', ...Object.keys(M.REGLES), 'eq']) if (Number.isFinite(t.o[k])) o[k] = ent(t.o[k]);
  return { p: p.p, n: txt(p.n) || 'Quelqu’un', ph: t.ph === 'jeu' ? 'jeu' : 'salon', mode: t.m, duree: Math.max(0, Math.min(2, ent(t.u))), id: ent(t.i), o, J: t.J.map(j => ({ p: j[0] || null, n: txt(j[1]) || PERSOS.INFO[perso(j[2])].court, a: perso(j[2]), b: j[3] ? 1 : 0, x: j[4] ? 1 : 0 })) };
}

/* ---------- qui est là ---------- */
const pr = p => ici.get(p)?.q, vivant = p => { const e = ici.get(p); return !!e && (e.la || Date.now() - e.t < 9000); };
function surPairs(l) {
  const now = Date.now(), vusIci = new Set(); for (const q of l) { const x = q.presence; if (q.sameTab || !x || x.g !== VERSION || typeof x.p !== 'string' || x.p === pid) continue; const a = ici.get(x.p); vusIci.add(x.p); if (a?.la === now && (+a.q.t0 || 0) > (+x.t0 || 0)) continue; ici.set(x.p, { q: x, t: now, la: now }); }
  for (const [p, e] of ici) if (!vusIci.has(p)) { e.la = 0; if (now - e.t > 60000) ici.delete(p); } if (role === 'hote') tenir(); else if (role === 'invite') suivre(); reactions(); if (ECRANS.ici === 'amis') ECRANS.amis(); const h = document.querySelector('#enligne'), n = nombre(); if (h) h.textContent = n ? `${n} ami${n > 1 ? 's' : ''} ici` : 'En ligne, 2 à 6';
}
const presents = () => [...ici.values()].filter(e => e.la).map(e => ({ p: e.q.p, n: txt(e.q.n) || 'Quelqu’un', a: perso(e.q.a) })), nombre = () => presents().length;
const tables = () => [...ici.values()].filter(e => e.la && e.q.t).map(e => lireTable(e.q)).filter(Boolean);
function reactions() { const P = PARTIE.P; if (P?.role === 'local' || !P || !T) return; T.J.forEach((j, i) => { const q = !j.b && j.p !== pid && pr(j.p); if (!q) return; const m = Array.isArray(q.m) ? q.m : [0, 0], k = ent(m[0]), neuf = vuR.has(j.p); if (vuR.get(j.p) === k) return; vuR.set(j.p, k); const x = ECRANS.MIMES[ent(m[1])]; if (neuf && k && x) { TABLE.bulle(i, x[0]); TABLE.mine(i, x[2], 1800); SON.voix(PERSOS.INFO[j.a].v); } }); }

/* ---------- envoyer ---------- */
function emettre() {
  if (!room) return; const o = { g: VERSION, p: pid, n: txt(PROFIL.D.nom) || PERSOS.INFO[PROFIL.D.av].court, a: PROFIL.D.av, t0, b: bat, h: role === 'invite' ? hote : null, i: role === 'invite' ? [t0, coups] : null, m: reac[0] ? reac : null, t: null, s: null, e: null, k: null };
  if (role === 'hote' && T) { o.t = { ph: T.ph, m: T.mode, u: T.duree, i: T.id, o: T.o, J: T.J.map(j => [j.p || 0, j.n, j.a, j.b, j.x ? 1 : 0]) }; o.k = ack; const S = PARTIE.P?.role === 'hote' && T.ph === 'jeu' ? PARTIE.P.S : null; if (S && S.ph !== 'attente') { o.s = etatC(S); let r = anneau; o.e = [nEv - r.length, r]; while (r.length > 1 && octets(o) > 3850) { r = r.slice(Math.ceil(r.length / 4)); o.e = [nEv - r.length, r]; } if (octets(o) > 3950) o.e = [nEv, []]; } }
  const j = JSON.stringify(o); if (j === paquet) return; paquet = j; room.presence(o).catch(() => { paquet = ''; });
}
const maj = () => { emettre(); if (ECRANS.ici === 'amis') ECRANS.amis(); };

/* ---------- hôte ---------- */
const siege = (x = {}) => ({ p: null, n: '', a: 'hulotte', b: 1, x: 0, ...x }), libre = () => ECRANS.adversaires().filter(a => !T.J.some(j => j.a === a));
function ouvrir() { const L = PROFIL.REG.lib; role = 'hote'; hote = null; T = { p: pid, n: '', ph: 'salon', mode: L.mode, duree: L.duree, id: 0, o: null, J: [siege({ p: pid, a: PROFIL.D.av, b: 0 })] }; regler(); garder(); maj(); }
function regler() { const L = { mode: T.mode, duree: T.duree, r: PROFIL.REG.lib.r }; T.n = txt(PROFIL.D.nom) || PERSOS.INFO[PROFIL.D.av].court; const m = T.J.find(j => j.p === pid); m.n = T.n; m.a = PROFIL.D.av; T.o = PARTIE.regles(L); if (T.mode === 'duo') { while (T.J.length < 4) T.J.push(siege({ a: libre()[0] })); while (T.J.length > 4) { let k = -1; T.J.forEach((j, i) => { if (j.b) k = i; }); T.J.splice(k < 0 ? T.J.length - 1 : k, 1); } } }
function regle(q, v) {
  if (role !== 'hote' || T.ph !== 'salon') return; if (q === 'mode' && own(M.MODES, v)) { T.mode = v; if (v !== 'duo') T.J = T.J.filter((j, i) => !j.b || i < 3); } else if (q === 'duree') T.duree = v; else if (q === 'bot+' && T.J.length < 6) { const l = libre(); T.J.push(siege({ a: l[Math.floor(Math.random() * l.length)] || 'hulotte' })); } else if (q === 'bot-' && T.J[v]?.b) T.J.splice(v, 1); else if (q === 'permute' && v > 0) { const w = v % 3 + 1; [T.J[v], T.J[w]] = [T.J[w], T.J[v]]; }
  regler(); garder(); maj();
}
/* asseoir ceux qui arrivent, marquer les absents, jouer leurs coups */
function tenir() {
  if (!T) return; let ch = false; const P = PARTIE.P?.role === 'hote' ? PARTIE.P : null, S = P?.S;
  for (const [p, e] of ici) {
    if (e.q.h !== pid || !e.la) continue; let i = T.J.findIndex(j => j.p === p); const n = txt(e.q.n) || 'Un ami', a = perso(e.q.a);
    if (i < 0) { const bots = T.J.map((j, k) => k).filter(k => T.J[k].b); if (T.ph === 'salon') { if (T.mode === 'duo' ? !bots.length : T.J.length >= 6 && !bots.length) continue; if (T.mode === 'duo' || T.J.length >= 6) T.J[bots[bots.length - 1]] = siege({ p, n, a, b: 0 }); else T.J.push(siege({ p, n, a, b: 0 })); } else { if (!bots.length || !S) continue; i = bots[0]; T.J[i] = siege({ p, n, a, b: 0 }); Object.assign(S.J[i], { nom: n, av: a, bot: 0, pouv: PERSOS.INFO[a].p }); P.noms[i] = n; TABLE.monter(P); PARTIE.programmer(); } ch = true; SON.joue('recharge'); ECRANS.toast('ami', n, T.ph === 'jeu' ? 'prend une place à table' : 's’assoit à ta table'); }
    else if (T.ph === 'salon' && (T.J[i].n !== n || T.J[i].a !== a)) { T.J[i].n = n; T.J[i].a = a; ch = true; }
  }
  for (let i = T.J.length - 1; i >= 0; i--) {
    const j = T.J[i]; if (j.b || j.p === pid) continue; const q = pr(j.p), la = vivant(j.p), parti = la && ici.get(j.p).la && q.h !== pid;
    if (T.ph === 'salon') { if (!la || parti) { if (T.mode === 'duo') T.J[i] = siege({ a: libre()[0] }); else T.J.splice(i, 1); ch = true; } continue; }
    if (parti && S) { const n = j.n; T.J[i] = { ...j, p: null, b: 1, x: 0 }; S.J[i].bot = 1; ch = true; ECRANS.toast('ami', n, 'a quitté la table. L’ordi prend sa place.'); PARTIE.programmer(); continue; }
    if (!!j.x === la) { j.x = la ? 0 : 1; ch = true; ECRANS.toast('ami', j.n, la ? 'est de retour' : 'a perdu la connexion. L’ordi joue en attendant.'); TABLE.rafraichir(); PARTIE.programmer(); }
    if (!la || !Array.isArray(q.i)) continue; let r = recu.get(j.p); if (!r || r.ep !== q.i[0]) recu.set(j.p, r = { ep: q.i[0], n: 0 }); if (!Array.isArray(q.i[1])) continue;
    for (const c of q.i[1]) { const n = ent(c?.[0]), a = c?.[1]; if (n <= r.n || !a) continue; r.n = n; ack = { ...ack, [j.p]: [r.ep, n] }; ch = true; if (P && S.ph !== 'fin') PARTIE.faire(i, { a: txt(a.a, 10), id: Number.isInteger(a.id) ? a.id : undefined, coul: txt(a.coul, 6), cible: Number.isInteger(a.cible) ? a.cible : undefined, c: Number.isInteger(a.c) ? a.c : undefined }); }
  }
  if (ch) { garder(); emettre(); }
}
const absent = i => role === 'hote' && !!T?.J[i] && !T.J[i].b && T.J[i].p !== pid && !!T.J[i].x;
function lancer() {
  if (role !== 'hote' || T.J.length < 2) return; regler(); T.ph = 'jeu'; T.id++; anneau = []; nEv = 0; T.J.forEach(j => { if (!j.b && j.p !== pid) j.x = vivant(j.p) ? 0 : 1; });
  PARTIE.ouvrir({ role: 'hote', type: 'ligne', o: T.o, moi: T.J.findIndex(j => j.p === pid), joueurs: T.J.map(j => PARTIE.joueur(j.a, { nom: j.b ? PERSOS.INFO[j.a].court : j.n, bot: j.b, niv: 1 })), titre: `Table de ${T.n}`, sousTitre: M.MODES[T.mode].n, absent }); garder(); emettre();
}
function diffuse(E) { for (const e of E) anneau.push(coder(e)); nEv += E.length; anneau = anneau.slice(-48); emettre(); garder(); }
function salon() { if (role !== 'hote') return; PARTIE.quitter(); T.ph = 'salon'; T.J = T.J.filter(j => j.b || !j.x || j.p === pid); regler(); garder(); ECRANS.amis(); maj(); }
/* l'hôte peut recharger la page sans perdre la table */
function garder() { if (role === 'hote') { const P = PARTIE.P; let S = null; if (P?.role === 'hote' && P.S.ph !== 'attente') { const { C, ...x } = P.S; S = x; } ses.ecrire('so-table', { r: 'hote', T, S, nEv, t: Date.now() }); } else ses.ecrire('so-table', role === 'invite' ? { r: 'invite', h: hote, t: Date.now() } : null); }

/* ---------- invité ---------- */
function rejoindre(p) { role = 'invite'; hote = p; T = null; partie = null; vu = -1; perdu = 0; garder(); emettre(); suivre(); ECRANS.amis(); }
function suivre() {
  const e = ici.get(hote), P = PARTIE.P?.role === 'invite' ? PARTIE.P : null; if (!e || !e.la) { perdu ||= Date.now(); if (P && Date.now() - perdu > 4000) TABLE.dire('L’hôte a perdu la connexion. On l’attend…'); if (Date.now() - perdu > 40000) partir('L’hôte est parti.'); return; } perdu = 0;
  const q = e.q, t = lireTable(q); if (!t) return partir('La table a été fermée.'); T = t; const m = t.J.findIndex(j => j.p === pid);
  if (t.ph !== 'jeu') { if (P) { PARTIE.quitter(); partie = null; ECRANS.amis(); } return; } if (m < 0 || !q.s) return;
  const s = q.s, n = ent(s.n); if (dernierS === s && P && partie === t.id) return; const S = lireEtat(t, s); if (!S) return; dernierS = s; const titre = `Table de ${t.n}`;
  if (!P || partie !== t.id || P.moi !== m || P.S.J.length !== S.J.length) { partie = t.id; vu = n; coups = []; PARTIE.ouvrir({ role: 'invite', type: 'ligne', S, moi: m, titre, sousTitre: M.MODES[t.mode].n, absent: i => !!T?.J[i]?.x }); return; }
  P.noms = S.J.map(j => j.nom); if (S.J.some((j, i) => j.av !== P.S.J[i].av)) { P.S = S; vu = n; TABLE.monter(P); PARTIE.recevoir([], S); return; }
  const k = q.k?.[pid]; if (P.attend && Array.isArray(k) && k[0] === t0 && ent(k[1]) >= P.attend) P.attend = 0;
  if (n > vu) { const d = ent(q.e?.[0]), l = Array.isArray(q.e?.[1]) ? q.e[1] : []; if (vu >= d && d + l.length >= n) { const E = l.slice(vu - d, n - d).map(lireEv).filter(Boolean); vu = n; if (E.some(x => x.k === 'donne')) ECRANS.fermer(); PARTIE.recevoir(E, S); } else { vu = n; if (S.ph !== 'fin') ECRANS.fermer(); P.S = S; TABLE.synchro(); PARTIE.recevoir([], S); if (S.ph === 'fin') PARTIE.finManche(S.res); } } else { P.S = S; TABLE.rafraichir(); }
}
function partir(t) { const P = PARTIE.P; if (P?.role === 'invite') PARTIE.quitter(); role = null; hote = null; T = null; partie = null; garder(); emettre(); ECRANS.toast('ami', 'Entre amis', t); ECRANS.amis(); }
function action(a) { const P = PARTIE.P; if (!P || role !== 'invite') return; coups = [...coups, [++nCoup, a]].slice(-6); const n = P.attend = nCoup; emettre(); TABLE.rafraichir(); setTimeout(() => { if (P.attend === n) { P.attend = 0; if (PARTIE.P === P) TABLE.rafraichir(); } }, 3500); }
const mimer = i => { reac = [reac[0] + 1, i]; emettre(); };

function quitter() { role = null; hote = null; T = null; partie = null; anneau = []; nEv = 0; ack = {}; coups = []; garder(); emettre(); }

/* ---------- connexion ---------- */
async function brancher(claude) {
  try { room = await claude.use('room'); } catch (e) { room = null; } if (!room) { etat = 'absent'; if (ECRANS.ici === 'amis') ECRANS.amis(); return; } etat = 'ok';
  const perd = () => { etat = 'absent'; room = null; if (ECRANS.ici === 'amis') ECRANS.amis(); };
  const g = ses.lire('so-table'); if (g && Date.now() - g.t < 36e5 && !PARTIE.P) { if (g.r === 'hote' && g.T) { role = 'hote'; T = g.T; nEv = ent(g.nEv); if (g.S && T.ph === 'jeu') PARTIE.ouvrir({ role: 'hote', type: 'ligne', S: g.S, moi: T.J.findIndex(j => j.p === pid), titre: `Table de ${T.n}`, sousTitre: M.MODES[T.mode].n, absent }); else { T.ph = 'salon'; ECRANS.amis(); } } else if (g.r === 'invite' && g.h) { role = 'invite'; hote = g.h; perdu = Date.now(); ECRANS.amis(); } }
  room.onPeers(c => surPairs(c.peers), perd); emettre(); setInterval(() => { bat = (bat + 1) % 1e5; emettre(); if (role === 'hote') tenir(); else if (role === 'invite') suivre(); }, 2500); if (ECRANS.ici === 'amis') ECRANS.amis();
}
return { get etat() { return etat; }, get role() { return role; }, get table() { return T; }, pid, brancher, tables, presents, nombre, ouvrir, regle, lancer, salon, rejoindre, quitter, action, diffuse, mimer, emettre: () => { if (role === 'hote' && T?.ph === 'salon') regler(); emettre(); } };
})();
