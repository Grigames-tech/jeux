/* Les adversaires : ils ne voient que leur main, la table et le nombre de cartes des autres (jamais les cartes cachées).
   niv : 0 Apprenti, 1 Mage, 2 Archimage. Le caractère (CARAC) change leur façon de jouer. */
const IA = (() => {
const { ELEM, chiffre, joker, points } = CARTES, M = MOTEUR;
/* agr : attaque tôt ; gar : garde ses jokers ; oub : oublie « Ultime » ; vif : réflexes ; ran : rancunier ; tri : triche au +4 */
const CARAC = {
  hulotte: { agr: 1, gar: 1.1, oub: .9, vif: 1, ran: 1, tri: .4 }, mistigri: { agr: 1.1, gar: 1.3, oub: .7, vif: 1.5, ran: .6, tri: .7 }, crapaudin: { agr: 1.3, gar: .8, oub: 1.2, vif: .8, ran: 1, tri: .3 },
  braisine: { agr: 1.8, gar: .5, oub: 1.4, vif: 1.2, ran: 1.6, tri: .5 }, barnabe: { agr: .5, gar: 1, oub: 1.8, vif: .6, ran: .1, tri: 0 }, osselin: { agr: .9, gar: .9, oub: 1.1, vif: .9, ran: .4, tri: .2 },
  rusette: { agr: 1.1, gar: 1.2, oub: .6, vif: 1.4, ran: .8, tri: 1 }, rocaille: { agr: .8, gar: 1, oub: .8, vif: .55, ran: 1.3, tri: 0 }, corvus: { agr: 1, gar: 1.4, oub: .3, vif: 1.1, ran: .9, tri: .1 },
  brume: { agr: 1, gar: 1, oub: 1, vif: 1, ran: .7, tri: .5 }, eclipse: { agr: 1.5, gar: 1.2, oub: .1, vif: 1.5, ran: 1.2, tri: .8 }, grelot: { agr: .8, gar: .9, oub: 1.1, vif: .9, ran: .3, tri: .1 }
};
const car = p => CARAC[p.av] || CARAC.hulotte;
const hz = n => Math.random() * n;
const compte = (S, l) => { const r = { fire: 0, water: 0, leaf: 0, bolt: 0 }; for (const id of l) { const c = S.C[id]; if (!joker(c)) r[c.c]++; } return r; };
const menace = n => n <= 1 ? 6 : n === 2 ? 4.2 : n === 3 ? 2.6 : n <= 5 ? 1.5 : 1;

/* l'élément à demander : celui qu'on a le plus, en évitant ceux que le suivant n'a pas prouvé posséder */
function element(S, j, sauf) {
  const p = S.J[j], r = {}, v = S.J[M.suivant(S, j)], reste = p.main.filter(x => x !== sauf);
  if (p.niv === 0 && Math.random() < .5) return ELEM[Math.floor(hz(4))];
  for (const e of ELEM) r[e] = hz(.6);
  for (const id of reste) { const c = S.C[id]; if (!joker(c)) r[c.c] += chiffre(c) ? 1 : 1.5; }
  if (p.niv === 2) for (const e in v.sans) r[e] += v.main.length <= 3 ? 3 : 1.5;
  if (S.o.eq) { const al = S.J[(j + 2) % 4]; if (al.main.length <= 3) for (const id of al.main) { const c = S.C[id]; if (!joker(c)) r[c.c] += 2; } }
  return ELEM.reduce((a, b) => r[b] > r[a] ? b : a);
}
function victime(S, j, l, v) {
  const p = S.J[j], k = car(p); let b = l[0], m = -1e9;
  for (const i of l) {
    const q = S.J[i]; let s = v === 'swap' || v === '7' ? -q.main.length * 10 + (S.o.eq && !M.ennemi(S, j, i) ? 6 : 0) : menace(q.main.length) * 4;
    if (p.rancune === i) s += 7 * k.ran; if (i === M.suivant(S, j)) s += 2; if ((v === 'freeze' || v === 'interro') && q.gel) s -= 8; if (v === 'frog' && q.gren) s -= 12;
    s += hz(p.niv === 0 ? 22 : p.niv === 1 ? 6 : 2); if (s > m) { m = s; b = i; }
  }
  return b;
}
/* note d'une carte jouable */
function note(S, j, id) {
  const p = S.J[j], c = S.C[id], v = c.v, k = car(p), n = p.main.length, sv = M.suivant(S, j), deux = M.actifs(S).length === 2;
  const ms = S.J[sv].main.length, en = M.ennemis(S, j), mini = Math.min(...en.map(i => S.J[i].main.length)), reste = p.main.filter(x => x !== id), cpt = compte(S, reste);
  let s = hz(p.niv === 0 ? 26 : p.niv === 1 ? 8 : 2.5) + 10; const urg = mini <= 2 ? 1.6 : mini <= 4 ? 1.1 : .8;
  s += Math.min(20, points(c)) * .22 * urg;
  if (joker(c)) { s -= (n > 3 ? 17 : n === 3 ? 7 : 0) * k.gar * (mini <= 2 ? .35 : 1); if (n <= 2) s += 12; }
  else { s += Math.min(5, cpt[c.c]) * 2.1; if (c.c !== S.coul) s += (cpt[c.c] - cpt[S.coul]) * 1.4; if (!cpt[c.c] && n > 2) s -= 4; if (p.niv === 2 && S.J[sv].sans[c.c]) s += ms <= 3 ? 8 : 3; }
  if (S.o.rafale && chiffre(c)) s += reste.filter(x => S.C[x].v === v).length * 7;
  const A = k.agr * menace(ms);
  switch (v) {
    case 'skip': s += 2.5 * A + (deux ? 6 : 0) + (deux && n === 2 ? 14 : 0); break;
    case 'rev': if (deux) s += 2.5 * A + 6 + (n === 2 ? 14 : 0); else { S.sens *= -1; const av = S.J[M.suivant(S, j)].main.length; S.sens *= -1; s += (av - ms) * 1.6 + 1; } break;
    case 'd2': s += 4 * A; break;
    case 'd4': s += 6.5 * A; if (S.o.bluff && cpt[S.coul]) s -= 16 * (1.1 - k.tri); break;
    case 'd10': s += 12 * A; break;
    case 'd50': s += 40 + 12 * A; break;
    case 'mirror': s += 3 + (n === 2 ? 14 : 0); if (p.niv > 0 && n > 3 && mini > 2) s -= 7; break;
    case 'purge': s += (cpt[c.c] - 1) * 6.5; break;
    case 'freeze': s += 4 + 3.4 * k.agr * menace(mini); break;
    case 'gift': s += 11 + 2 * menace(mini); break;
    case 'bomb': s += 4 * k.agr; break;
    case 'frog': s += 3 + 2.6 * k.agr * menace(mini); break;
    case 'swap': s += (n - 1 - mini) * 7 - 5; break;
    case 'tornado': s += (n - 1 - S.J.filter(q => !q.hors).reduce((a, q) => a + q.main.length, 0) / M.actifs(S).length) * 4 - 3; break;
    case 'wheel': s += n > mini ? 9 : 0; break;
    case 'curse': s += 5 * A; break;
    case 'rain': s += 6 + 2 * en.length + 2 * menace(mini); break;
    case 'dark': s += 5 + en.length * 1.5 + 2 * menace(mini); break;
    case 'duel': s += 3 + menace(mini); break;
    case '7': if (S.o.sept0) { const m = Math.min(...M.actifs(S).filter(i => i !== j).map(i => S.J[i].main.length)); s += (n - 1 - m) * 6; } break;
    case '0': if (S.o.sept0) { S.sens *= -1; const q = S.J[M.suivant(S, j)].main.length; S.sens *= -1; s += (n - 1 - q) * 5; } break;
  }
  if (S.o.eq) { const al = S.J[(j + 2) % 4]; if (al.main.length <= 2) { if (v === 'skip' || RANG4[v]) s += 3; if (!joker(c) && al.main.some(x => S.C[x].c === c.c || joker(S.C[x]))) s += 7; } }
  return s;
}
const RANG4 = { d2: 1, d4: 1, d10: 1, d50: 1 };
const coup = (S, j, id, a = 'poser') => { const b = M.besoins(S, j, id); return { a, id, ...(b.coul ? { coul: element(S, j, id) } : {}), ...(b.cible ? { cible: victime(S, j, b.cible, S.C[id].v) } : {}) }; };

function pouvoirUtile(S, j) {
  if (!M.pouvoirPret(S, j)) return null; const p = S.J[j], n = p.main.length, id = p.pouv, en = M.ennemis(S, j), mini = Math.min(...en.map(i => S.J[i].main.length)), ok = p.main.some(x => M.jouable(S, j, x)), f = p.niv === 0 ? .45 : p.niv === 1 ? .8 : 1; let u = 0; const a = { a: 'pouvoir' };
  const lourd = l => l.reduce((m, x) => { const w = points(S.C[x]) + (M.jouable(S, j, x) ? -6 : 4) - (joker(S.C[x]) ? 45 : 0); return w > m[0] ? [w, x] : m; }, [-99, l[0]])[1];
  if (id === 'neufvies' || id === 'rempart') u = S.att >= 4 ? 1 : S.att >= 2 && n <= 4 ? .8 : .25;
  else if (id === 'etincelle') { u = ok ? 0 : .95; a.coul = element(S, j); if (!compte(S, p.main)[a.coul]) u = 0; }
  else if (id === 'clairvoyance') u = ok ? 0 : .95;
  else if (id === 'crachat') { u = n > 3 ? .5 : .9; a.id = lourd(p.main); a.cible = victime(S, j, en, 'gift'); }
  else if (id === 'souffle') { const g = {}; for (const x of p.main) (g[S.C[x].v] ||= []).push(x); const l = Object.values(g).filter(x => !joker(S.C[x[0]])).sort((x, y) => y.length - x.length)[0]; if (l && l.length < n) { a.id = l[0]; u = l.length > 1 ? .95 : n <= 4 ? .6 : .2; } }
  else if (id === 'spores') u = mini <= 3 ? 1 : .3; else if (id === 'resurrection') u = n >= 8 ? .9 : n >= 6 && !ok ? .7 : 0;
  else if (id === 'double') u = p.main.filter(x => M.jouable(S, j, x)).length >= 2 ? (n <= 4 ? 1 : .5) : 0; else if (id === 'interro') { u = mini <= 2 ? 1 : .25; a.cible = victime(S, j, en, 'interro'); }
  else if (id === 'brouillard') { u = mini <= 3 ? .95 : .3; a.cible = victime(S, j, en, 'dark'); } else if (id === 'nuit') u = mini <= 4 ? 1 : .4; else if (id === 'cadeaux') u = n > 4 ? .6 : .9;
  return Math.random() < u * f ? a : null;
}

/* le coup à jouer maintenant */
function decider(S, j) {
  const p = S.J[j], k = car(p);
  if (S.ph === 'vision') { const l = S.vision.ids; return { a: 'prendre', id: l.reduce((b, x) => { const w = y => (M.jouable(S, j, y) ? 30 : 0) + (joker(S.C[y]) ? 14 : 0) + points(S.C[y]) * -.2; return w(x) > w(b) ? x : b; }) }; }
  if (S.ph === 'duel') return { a: 'choix', c: Math.floor(hz(3)) };
  if (S.tiree != null) { const c = S.C[S.tiree]; return joker(c) && p.niv === 2 && p.main.length > 3 && Math.min(...M.ennemis(S, j).map(i => S.J[i].main.length)) > 3 && Math.random() < .5 * k.gar ? { a: 'garder' } : coup(S, j, S.tiree); }
  if (S.aveugle) return { a: 'poser', ...coup(S, j, p.main[Math.floor(hz(p.main.length))]) };
  const pv = pouvoirUtile(S, j); if (pv) return pv;
  const l = p.main.filter(x => M.jouable(S, j, x));
  if (S.att) {
    const mir = l.find(x => S.C[x].v === 'mirror'), par = l.filter(x => S.C[x].v !== 'mirror').sort((a, b) => M.RANG[S.C[a].v] - M.RANG[S.C[b].v])[0];
    if (S.bluff && S.o.bluff && !par && !mir) { const q = S.J[S.bluff.par], pr = Math.min(.8, q.main.length * .09) * (p.niv === 0 ? .6 : 1); if (Math.random() < pr) return { a: 'defier' }; }
    if (l.length && (p.niv > 0 || S.att >= 6 || Math.random() < .65)) return coup(S, j, mir != null && (S.att >= 4 || par == null) ? mir : par);
    return { a: 'piocher' };
  }
  if (!l.length) return { a: 'piocher' };
  if (p.niv === 0 && Math.random() < .5) return coup(S, j, l[Math.floor(hz(l.length))]);
  let b = l[0], m = -1e9; for (const x of l) { const s = note(S, j, x); if (s > m) { m = s; b = x; } }
  if (p.niv > 0 && m < -8 && p.main.length > 3 && Math.random() < .5) return { a: 'piocher' };
  return coup(S, j, b);
}
/* annonce-t-il « Ultime » avant de poser son avant-dernière carte ? */
const annonce = (S, j, act) => { const p = S.J[j]; return act.a === 'poser' && S.ph === 'jeu' && S.tour === j && p.main.length === 2 && !p.dit && Math.random() > [.42, .2, .06][p.niv] * car(p).oub; };
/* temps de réflexion, en ms */
function reflexion(S, j) { const p = S.J[j], n = p.main.filter(x => M.jouable(S, j, x)).length; return (520 + hz(520) + Math.min(4, n) * 90 + (S.att ? 260 : 0)) / Math.sqrt(car(p).vif); }
/* pendant la fenêtre « Ultime » : dans combien de temps ce joueur réagit (null = il ne voit rien) */
function reflexe(S, j) {
  const p = S.J[j], v = S.fen.j, k = car(p); if (v === j) return Math.random() < .35 ? 1500 + hz(1300) : null;
  if (!M.ennemi(S, j, v)) return null; const n = M.ennemis(S, v).length; return Math.random() < [.4, .62, .85][p.niv] / Math.sqrt(n) ? ([2100, 1500, 1050][p.niv] + hz(1100)) / Math.sqrt(k.vif) : null;
}
/* interception : la carte à glisser et le délai */
function intercepter(S, j) {
  if (!S.o.inter) return null; const p = S.J[j], id = p.main.find(x => M.interceptable(S, j, x)); if (id == null || Math.random() > [.3, .55, .85][p.niv]) return null;
  return { act: coup(S, j, id, 'inter'), t: ([1150, 800, 560][p.niv] + hz(500)) / Math.sqrt(car(p).vif) };
}
return { CARAC, decider, annonce, reflexion, reflexe, intercepter };
})();
