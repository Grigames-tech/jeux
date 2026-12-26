/* La table : placement, main du joueur, sièges, boutons, gestes. Les animations des coups sont dans scenes.js.
   V est ce qu'on voit ; il suit les événements un par un, alors que P.S (l'état des règles) est déjà en avance. */
const TABLE = (() => {
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], att = ms => new Promise(r => setTimeout(r, ms));
const { ELEM, COUL, ENCRE, NOM, TYPES } = CARTES, M = MOTEUR, borne = (a, x, b) => Math.max(a, Math.min(b, x));
let P = null, V = null, G = {}, file = [], actif = false, quand = [], jeton = 0, masque = new Set(), attente = null, dernierSon = null;
const T = {}; // partagé avec scenes.js

/* ---------- état affiché ---------- */
function voir(S) {
  const n = S.J.length, q = f => S.J.map(f);
  return { n, M: q(p => [...p.main]), coul: S.coul, sens: S.sens, tour: S.ph === 'fin' ? null : S.tour, att: S.att, pioche: S.pioche.length ?? S.pioche, tas: S.tas.slice(-5).map(id => ({ id, ...biais() })), gel: q(p => p.gel), gren: q(p => p.gren), noir: q(p => p.noir), hors: q(p => p.hors), dit: q(p => p.dit), pv: q(p => p.pv), dbl: q(p => p.dbl), aveugle: S.aveugle && S.tour, bombe: S.bombe && S.bombe.n, lune: S.lune, elim: S.elim, man: S.man, montre: S.ph === 'fin' };
}
const biais = () => ({ r: Math.round((Math.random() * 2 - 1) * 15), dx: Math.round(Math.random() * 10 - 5), dy: Math.round(Math.random() * 8 - 4) });
const carte = id => P.S.C[id], nomDe = i => P.noms[i], moiJe = i => i === P.moi;
const allie = i => P.S.o.eq && i !== P.moi && i % 2 === P.moi % 2;

/* ---------- placement ---------- */
function placer() {
  if (!P || !V) return; const el = $('#jeu'), W = el.clientWidth, H = el.clientHeight; if (!W || !H) return;
  const st = getComputedStyle(el), haut = parseFloat(st.paddingTop) || 0, bas = parseFloat(st.paddingBottom) || 0, large = W > H * 1.12, plat = H < 480, k = V.n - 1;
  const cw0 = borne(48, Math.min(W * .188, (H - haut - bas) * (plat ? .15 : .128)), 122), nb = V.M[P.moi].length, parRang = W < 620 ? 10 : 18;
  const rg = Math.max(1, Math.ceil(nb / parRang) > 3 ? 3 : Math.ceil(nb / parRang)), cw = Math.round(cw0 * (rg === 1 ? 1 : rg === 2 ? .94 : .84)), ch = cw * 1.45, lev = ch * (rg === 3 ? .34 : .4);
  const hMain = ch + lev * (rg - 1) + (plat ? 16 : 30), hBarre = plat ? 46 : 54, hDire = plat ? 34 : 40, y0 = haut + (plat ? 40 : 50);
  const bMain = H - bas - 4, yBarre = bMain - hMain - hBarre, yDire = yBarre - hDire;
  let sw = borne(50, Math.min(W / (k * (large ? 1.5 : 1.06)), H * (large ? .165 : .15), 136), 136); if (plat) sw = Math.min(sw, 62); if (k === 1 && !plat) sw = Math.min(sw * 1.1, 140);
  const S = {}, or = []; for (let i = 1; i < V.n; i++) or.push((P.moi + i) % V.n);
  const mw = sw * .285, hs = sw * 1.16 + 26;
  or.forEach((i, q) => {
    let x, y;
    if (large && k >= 3 && !plat) { const a0 = [0, 0, 0, 24, 14, 9][k], a = (180 + a0 + (180 - 2 * a0) * q / (k - 1)) * Math.PI / 180; x = W / 2 + Math.cos(a) * Math.min(W * .4, 590); y = y0 + (1 + Math.sin(a)) * (yDire - y0 - hs) * .62; }
    else { const m = sw / 2 + (W < 500 ? 5 : 16), l = k === 1 ? .5 : k === 2 ? (large ? [.33, .67][q] : [.26, .74][q]) : (m + (W - 2 * m) * q / (k - 1)) / W; x = W * l; y = y0 + Math.abs(l - .5) * (plat ? 14 : k === 2 ? 22 : 62) * (k > 1 ? 1 : 0); }
    S[i] = { x, y };
  });
  const basS = large && k >= 3 && !plat ? y0 + hs * .97 : y0 + hs + (k > 2 && !plat ? 4 : 0), cy0 = (basS + yDire) / 2, rs = borne(118, Math.min(W * .56, (yDire - basS) * .98, 330), 330), cx = W / 2, pw = Math.min(cw0 * 1.04, rs * .4);
  G = { W, H, large, plat, cw, ch, rg, parRang, lev, hMain, bMain, yBarre, yDire, sw, mw, S, cx, cy: cy0, rs, pw, ph: pw * 1.45, dk: { x: cx - rs / 2 - Math.max(pw * .5, (W < 500 ? pw * .42 : 60)), y: cy0 }, k, y0 };
  if (G.dk.x < pw * .5 + 8) G.dk.x = pw * .5 + 8; const cbx = cx + rs / 2 + (W < 500 ? (W - cx - rs / 2) / 2 : 70);
  const v = (n, x) => el.style.setProperty(n, x + (typeof x === 'number' ? 'px' : ''));
  v('--cw', cw); v('--ch', ch); v('--sw', sw); v('--pw', pw); v('--rs', rs); v('--cx', cx); v('--cy', cy0); v('--dx', G.dk.x); v('--bx', cbx); v('--yb', yBarre); v('--yd', yDire); v('--hb', hBarre); v('--hd', hDire); v('--hm', hMain); v('--bm', H - bMain);
  v('--mw', mw); v('--pl', Math.min(190, k > 1 && !(large && k >= 3 && !plat) ? (W - sw) / Math.max(1, k - 1) - 6 : 190)); G.serre = k >= 4 && sw < 88 && !large; el.classList.toggle('serre', G.serre);
  const tT = Math.min(...or.map(i => S[i].y)) + sw * 1.02 + (plat ? 2 : 4), tB = yBarre + hBarre + hMain * .55; v('--tt', tT); v('--th', tB - tT); v('--tw', large ? Math.min(W * .94, 1380) : W * 1.42);
  el.classList.toggle('large', large); el.classList.toggle('plat', plat);
  for (const i of or) { const b = $(`#b${i}`), s = $(`#s${i}`); if (b) { b.style.left = s.style.left = S[i].x + 'px'; b.style.top = s.style.top = S[i].y + 'px'; b.style.zIndex = s.style.zIndex = Math.round(S[i].y); s.classList.toggle('dr', S[i].x > W * .6); } }
  main_(true); for (const i of or) siege(i); pile();
}
/* centre d'une chose à l'écran, pour les vols de cartes */
const ici = { pioche: () => ({ x: G.dk.x, y: G.dk.y, w: G.pw, r: 0 }), tas: (r = 0, dx = 0, dy = 0) => ({ x: G.cx + dx, y: G.cy + dy, w: G.pw, r }),
  siege: i => moiJe(i) ? { x: G.W / 2, y: G.bMain - G.ch * .55, w: G.cw, r: 0 } : { x: G.S[i].x, y: G.S[i].y + G.sw * 1.04, w: G.mw, r: 0 },
  tete: i => moiJe(i) ? { x: 40, y: G.yBarre + 26 } : { x: G.S[i].x, y: G.S[i].y + G.sw * .55 },
  main: id => { const o = place.get(id); return o ? { x: o.x + G.cw / 2, y: G.bMain - G.ch / 2 + o.y, w: G.cw, r: o.r } : ici.siege(P.moi); } };

/* ---------- ma main ---------- */
const place = new Map(); let ordre = [], leve = null, glisse = null, ok = new Set();
const cache = () => V.aveugle === P.moi; let hasardMain = [];
function main_(net) {
  const el = $('#main'), ids = V.M[P.moi], C = P.S.C;
  if (cache()) { hasardMain = hasardMain.filter(x => ids.includes(x)); for (const x of ids) if (!hasardMain.includes(x)) hasardMain.splice(Math.floor(Math.random() * (hasardMain.length + 1)), 0, x); ordre = hasardMain; } else { hasardMain = []; ordre = [...ids].sort((a, b) => CARTES.poids(C[a]) - CARTES.poids(C[b]) || a - b); }
  const n = ordre.length, per = Math.ceil(n / G.rg), L = G.W - (G.large ? 60 : 34), vus = new Set(ordre.map(String)); place.clear();
  for (const b of [...el.children]) if (!vus.has(b.dataset.id)) b.remove();
  ordre.forEach((id, i) => {
    const rang = Math.floor(i / per), j = i % per, m = Math.min(per, n - rang * per), e = m > 1 ? Math.min(G.cw * (G.large ? .74 : .7), (L - G.cw) / (m - 1)) : 0, o = j - (m - 1) / 2, plie = G.plat ? .5 : 1;
    const r = o * Math.min(3, 22 / m), y = Math.min(16, o * o * Math.min(1.2, 9 / m)) * plie - (G.rg - 1 - rang) * G.lev - (G.plat ? 4 : 8), x = (G.W - (G.cw + e * (m - 1))) / 2 + j * e;
    place.set(id, { x, y, r }); let b = el.querySelector(`[data-id="${id}"]`), nv = !b;
    if (nv) { b = document.createElement('button'); b.className = 'carte'; b.dataset.id = id; b.append(document.createElement('i')); }
    if (nv || net) b.classList.add('net'); b.style.zIndex = rang * 100 + j + 1; b.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${r.toFixed(2)}deg)`;
    b.firstChild.style.backgroundImage = `url("${cache() ? CARTES.dos(P.dos) : CARTES.face(C[id])}")`; b.style.visibility = masque.has(id) ? 'hidden' : '';
    b.classList.toggle('ok', ok.has(id)); b.classList.toggle('leve', leve === id); b.setAttribute('aria-label', cache() ? 'Carte retournée' : CARTES.nom(C[id]) + (ok.has(id) ? ', jouable' : ''));
    if (nv) el.append(b); if (nv || net) { void b.offsetWidth; b.classList.remove('net'); }
  });
  const ap = Math.max(1, Math.ceil(n / G.parRang) > 3 ? 3 : Math.ceil(n / G.parRang)); if (ap !== G.rg) placer();
}

/* ---------- les autres ---------- */
function asseoir() {
  const bu = $('#bustes'), si = $('#sieges'); bu.innerHTML = si.innerHTML = '';
  for (let i = 0; i < V.n; i++) {
    if (i === P.moi) continue; const b = document.createElement('div'), s = document.createElement('div'); b.className = 'buste'; b.id = 'b' + i; s.className = 'siege' + (allie(i) ? ' allie' : ''); s.id = 's' + i;
    b.innerHTML = `<i class="halo"></i>${PERSOS.buste(P.S.J[i].av)}`; s.innerHTML = `<button class="vise" aria-label=""><i></i></button><div class="ev"></div><div class="plaque"><b></b><span></span><i class="tps"></i></div><div class="etats"></div><div class="bulle" role="status"></div>`;
    s.querySelector('.plaque b').textContent = nomDe(i); s.querySelector('.vise').setAttribute('aria-label', nomDe(i)); s.querySelector('.vise').onclick = () => attente ? attente.cible?.(i) : infoJoueur(i); bu.append(b); si.append(s);
  }
}
function siege(i) {
  if (i === P.moi) return main_(); const s = $(`#s${i}`), b = $(`#b${i}`); if (!s) return; const l = V.M[i], n = l.length, ev = s.querySelector('.ev'), mw = G.mw, vu = Math.min(n, G.plat ? 7 : 11), mt = V.montre || allie(i);
  const mm = mt && n > 11 ? n : vu, pas = mm > 1 ? Math.min(mw * .44, (Math.min(G.sw * 1.1, G.W / G.k - 6) - mw * 1.2) / (mm - 1)) : 0;
  ev.innerHTML = Array.from({ length: mm }, (_, k) => { const o = k - (mm - 1) / 2; return `<i style="width:${mw.toFixed(1)}px;transform:translate(${(o * pas).toFixed(1)}px,${(o * o * Math.min(.5, 6 / mm)).toFixed(1)}px) rotate(${(o * Math.min(7, 44 / mm)).toFixed(1)}deg);background-image:url(&quot;${mt ? CARTES.face(carte(l[k])) : CARTES.dos(P.dos)}&quot;)"></i>`; }).join('');
  const pl = s.querySelector('.plaque'); pl.querySelector('span').textContent = V.hors[i] ? 'K.-O.' : n; pl.classList.toggle('peu', n <= 2 && !V.hors[i] && !V.montre);
  for (const e of [s, b]) { e.classList.toggle('actif', V.tour === i); e.classList.toggle('hors', !!V.hors[i]); e.classList.toggle('gele', V.gel[i] > 0); e.classList.toggle('noir', V.noir[i] > 0 || V.aveugle === i); }
  const gr = V.gren[i] > 0 ? 'grenouille' : P.S.J[i].av; if (b.dataset.av !== gr) { b.dataset.av = gr; b.querySelector('.pf').outerHTML = PERSOS.buste(gr); }
  const E = []; if (V.gel[i]) E.push(CARTES.icone('freeze', '#e8fbff') + (V.gel[i] > 1 ? V.gel[i] : '')); if (V.noir[i]) E.push(CARTES.icone('dark', '#d8b8ff')); if (V.dbl[i]) E.push(CARTES.icone('mirror', '#ffd23a')); if (V.bombe && V.tour === i) E.push(CARTES.icone('bomb', '#fff'));
  s.querySelector('.etats').innerHTML = E.map(x => `<span>${x}</span>`).join('') + (V.dit[i] && n === 1 ? '<em>Ultime</em>' : '') + (P.absent?.(i) ? '<em class="abs">Absent</em>' : '');
  if (G.serre) { const w = V.tour === i ? pl.offsetWidth / 2 + 4 : 0, x = G.S[i].x; pl.style.setProperty('--dpl', (w ? Math.max(0, w - x) - Math.max(0, x + w - G.W) : 0) + 'px'); } // à 5 ou 6 sur un téléphone, le nom entier tient dans l'écran
}
const sieges = () => { for (let i = 0; i < V.n; i++) if (i !== P.moi) siege(i); };

/* ---------- le centre ---------- */
function pile() {
  $('#tas').innerHTML = V.tas.map((q, k) => `<i${k === V.tas.length - 1 && CARTES.joker(carte(q.id)) ? ' class="jk"' : ''} style="background-image:url(&quot;${CARTES.face(carte(q.id))}&quot;);transform:translate(${q.dx}px,${q.dy}px) rotate(${q.r}deg)"></i>`).join('');
  const L = $('#pioche').children; [14, 5, 0].forEach((m, k) => { L[k].style.visibility = V.pioche > m ? '' : 'hidden'; L[k].style.backgroundImage = `url("${CARTES.dos(P.dos)}")`; });
}
function couleur() {
  const r = document.documentElement.style, c = V.coul; r.setProperty('--cur', COUL[c]); r.setProperty('--curE', ENCRE[c]); $('#coul').innerHTML = `<span>${CARTES.icone(c, ENCRE[c])}</span><b>${NOM[c]}</b>`;
  for (const g of $$('#boussole g')) g.classList.toggle('on', g.dataset.c === c); $('#anneau').classList.toggle('inverse', V.sens < 0);
  const o = $('#orbe'); o.hidden = !V.att; if (V.att) { o.textContent = '+' + V.att; o.dataset.f = V.att >= 20 ? 3 : V.att >= 8 ? 2 : 1; } const b = $('#bombe'); b.hidden = !V.bombe; if (V.bombe) b.dataset.m = V.bombe <= 1 ? 3 : V.bombe <= 3 ? 2 : 1;
  $('#jeu').classList.toggle('pleine', !!V.lune); const pl = $('#plafond'); pl.hidden = !V.elim; if (V.elim) { pl.querySelector('b').textContent = V.elim; pl.classList.toggle('chaud', V.M[P.moi].length >= V.elim - 5); }
}
function tete() { const S = P.S; $('#manche').innerHTML = ''; const a = document.createElement('b'), b = document.createElement('span'); a.textContent = P.titre || M.MODES[S.o.mode].n; b.textContent = S.o.cible ? `Manche ${V.man} · ${S.J[P.moi].pts} sur ${S.o.cible}` : P.sousTitre || 'Manche unique'; $('#manche').append(a, b); }

/* ---------- textes ---------- */
let tMsg = 0; const dire = t => { const m = $('#msg'); if (m.textContent !== t) { m.textContent = t; m.classList.remove('va'); void m.offsetWidth; m.classList.add('va'); } };
function annonce(t, cl = '') { const a = $('#annonce'), e = document.createElement('b'); e.className = cl; e.textContent = t; for (const x of [...a.children]) { x.classList.add('part'); setTimeout(() => x.remove(), 130); } a.append(e); setTimeout(() => e.remove(), cl.includes('gros') ? 1700 : 1150); }
const muet = {}; function bulle(i, t, ms = 2300) { if (!t) return; const b = i === P.moi ? $('#mabulle') : $(`#s${i} .bulle`); if (!b) return; b.textContent = t; b.classList.remove('va'); void b.offsetWidth; const w = b.offsetWidth, x = i === P.moi ? w : G.S[i].x, d = x - w / 2 < 8 ? 8 - x + w / 2 : x + w / 2 > G.W - 8 ? G.W - 8 - x - w / 2 : 0; b.style.setProperty('--dec', d + 'px'); b.classList.add('va'); clearTimeout(muet['b' + i]); muet['b' + i] = setTimeout(() => b.classList.remove('va'), ms); }
/* un adversaire parle : jamais tous en même temps */
let tParle = 0; function parle(i, k, v, pr = .5, f) { if (i == null || i === P.moi || !P.S.J[i].bot || P.muets) return; const t = performance.now(); if (!f && (t - tParle < 1500 || Math.random() > pr)) return; tParle = t; const p = P.S.J[i]; bulle(i, PERSOS.dit(p.av, k, v == null ? '' : nomDe(v))); SON.voix(PERSOS.INFO[p.av]?.v); }
function mine(i, cl, ms = 1500) { const s = i === P.moi ? $('#pouv .pf') : $(`#b${i} .pf`); if (!s) return; s.classList.remove('joie', 'colere', 'choc', 'triste', 'pense', 'regarde'); if (cl) s.classList.add(cl); clearTimeout(muet['m' + i]); if (cl && ms) muet['m' + i] = setTimeout(() => s.classList.remove(cl), ms); }

/* ---------- boutons et cartes jouables ---------- */
const libre = () => !actif && !file.length && !P.attend;
function rafraichir() {
  if (!P || !V) return; const S = P.S, m = P.moi, p = S.J[m], l = libre() && !attente, mt = S.ph === 'jeu' && S.tour === m && !p.hors; ok = new Set();
  if (attente?.carte) ok = new Set(p.main.filter(attente.filtre || (() => true)));
  else if (l && S.ph === 'jeu') for (const id of p.main) if (mt ? S.aveugle || M.jouable(S, m, id) : M.interceptable(S, m, id)) ok.add(id);
  $('#main').classList.toggle('montour', (l && mt) || !!attente?.carte); $('#main').classList.toggle('coupe', l && !mt && ok.size > 0); main_();
  const A = []; if (attente) { if (attente.annule) A.push(['annule', 'Annuler', '']); }
  else if (l && mt) { if (S.att) { if (S.bluff && S.o.bluff) A.push(['defier', 'Défier', 'or']); A.push(['piocher', `Piocher ${S.att}`, ok.size || S.bluff ? '' : 'or']); } else if (S.tiree != null) A.push(['garder', 'Garder', '']); }
  $('#acts').innerHTML = A.map(([a, t, c]) => `<button class="b ${c}" data-a="${a}">${t}</button>`).join('');
  $('#pioche').classList.toggle('hint', l && mt && !S.att && S.tiree == null && !ok.size && !attente); $('#pioche').classList.toggle('actif', l && mt && S.tiree == null && !attente);
  const u = $('#ult'), t = u.querySelector('b'), fe = S.ph === 'fen' && l, moiF = fe && S.fen.j === m, ct = fe && M.ennemi(S, m, S.fen.j) && !p.hors, pre = l && mt && p.main.length <= 2 && !p.dit && !attente;
  u.className = moiF || ct ? 'chaud' : pre && ok.size ? 'pret' : ''; u.disabled = !(moiF || ct || pre); t.textContent = ct ? 'Contre !' : p.dit && p.main.length <= 2 && !p.hors ? 'Ultime' : 'Ultime !'; u.classList.toggle('dit', !!(p.dit && p.main.length <= 2 && !ct && !p.hors));
  const pv = $('#pouv'), a = S.o.pouvoirs; pv.classList.toggle('sans', !a); if (a) { pv.classList.toggle('pret', l && !attente && M.pouvoirPret(S, m)); pv.classList.toggle('vide', !p.pv); pv.classList.toggle('dbl', !!p.dbl); }
  if (l && !attente) message(S, m, p, mt, fe);
  SON.tension(V.M.some((x, i) => x.length <= 2 && !V.hors[i]) && S.ph !== 'fin');
}
const astuce = { c: -1, n: 0 };
function message(S, m, p, mt, fe) {
  if (S.ph === 'fin') return; if (p.hors) return dire('Tu es éliminé. Regarde qui va craquer.');
  if (fe) return dire(S.fen.j === m ? 'Plus qu’une carte ! Annonce Ultime !' : M.ennemi(S, m, S.fen.j) ? `${nomDe(S.fen.j)} a oublié « Ultime ». Contre !` : `${nomDe(S.fen.j)} n’a plus qu’une carte.`);
  if (S.ph !== 'jeu') return; if (!mt) return dire(ok.size ? 'Tu as la même carte : coupe-lui la parole !' : `${nomDe(S.tour)} ${P.S.J[S.tour].bot ? 'réfléchit' : 'joue'}…`);
  if (S.aveugle) return dire('Nuit noire : choisis une carte sans la voir.');
  if (S.att) return dire(ok.size ? `Réponds à l’attaque, ou pioche ${S.att}.` : S.bluff && S.o.bluff ? 'A-t-il triché ? Défie-le, ou pioche.' : 'Ton pouvoir peut te sauver.');
  if (S.tiree != null) return dire('Elle est jouable. Tu la poses ?'); if (!ok.size) return dire(p.gren ? 'Croa. Aucun chiffre jouable : pioche.' : 'Rien de jouable : touche la pioche.');
  if (!P.connu?.('info') && !p.gren && !p.dbl && p.main.length > 2 && p.main.some(id => TYPES[carte(id).v])) { if (astuce.c !== S.coups) { astuce.c = S.coups; astuce.n++; } if (astuce.n > 3) P.note?.('info'); else return dire(souris.matches ? 'À toi ! Laisse la souris sur une carte pour savoir ce qu’elle fait.' : 'À toi ! Garde le doigt sur une carte pour savoir ce qu’elle fait.'); }
  dire(p.gren ? 'Croa ! Tu ne peux poser que des chiffres.' : p.dbl ? 'Double jeu : ta carte te fera rejouer.' : p.main.length === 2 && !p.dit ? 'Deux cartes : pense à annoncer Ultime !' : 'À toi de jouer.');
}

/* ---------- demander quelque chose au joueur ---------- */
function demander(o) { fermerDemande(); return new Promise(r => { attente = { ...o, fini: v => { attente = null; $('#jeu').classList.remove('viser', 'trier'); for (const s of $$('.siege')) s.classList.remove('cib'); $('#prisme').classList.remove('on'); rafraichir(); r(v); } }; o.ouvre?.(); rafraichir(); }); }
const fermerDemande = () => attente?.fini(null);
const demCoul = () => demander({ annule: 1, ouvre() { const n = {}; for (const id of V.M[P.moi]) { const c = carte(id).c; n[c] = (n[c] || 0) + 1; } $('#prisme').innerHTML = `<div class="petales" role="dialog" aria-label="Choisis l’élément">${ELEM.map(e => `<button data-e="${e}" style="--c:${COUL[e]};--e:${ENCRE[e]}">${CARTES.icone(e, ENCRE[e])}<b>${NOM[e]}</b><span>${n[e] || 0} en main</span></button>`).join('')}</div>`; $('#prisme').classList.add('on'); dire('Quel élément ?'); } });
const demCible = (l, t) => demander({ annule: 1, cible: i => { if (l.includes(i)) { SON.joue('choix'); attente.fini(i); } }, ouvre() { $('#jeu').classList.add('viser'); for (const i of l) $(`#s${i}`)?.classList.add('cib'); dire(t || 'Choisis ta victime.'); } });
const demCarte = (t, f) => demander({ annule: 1, carte: id => { SON.joue('choix'); attente.fini(id); }, filtre: f, ouvre() { $('#jeu').classList.add('trier'); dire(t); } });

/* ---------- jouer ---------- */
function refus(id, t) { SON.joue('non'); dire(t); const b = $(`#main [data-id="${id}"]`); if (b) { b.classList.remove('nie'); void b.offsetWidth; b.classList.add('nie'); } }
function pourquoi(S, id) {
  const p = S.J[P.moi], c = carte(id), t = M.dessus(S); if (S.tour !== P.moi || S.ph !== 'jeu') return S.ph === 'fen' ? 'Un instant…' : 'Ce n’est pas encore ton tour.'; if (S.tiree != null) return 'Tu viens de piocher : seule cette carte peut être posée.'; if (p.gren && !CARTES.chiffre(c)) return 'Une grenouille ne pose que des chiffres. Croa.';
  if (S.att) return S.o.cumul ? `Il faut une attaque d’au moins +${S.rang}${S.o.mode === 'carnage' || S.o.mode === 'survie' ? ', ou un Miroir' : ''}.` : 'On ne répond pas à cette attaque : pioche.'; return `Il faut ${NOM[S.coul]}${CARTES.joker(t) ? '' : ' ou ' + (CARTES.chiffre(t) ? 'un ' + t.v : TYPES[t.v].n)}.`;
}
async function poser(id) {
  const S = P.S, m = P.moi; if (attente?.carte) return ok.has(id) ? attente.carte(id) : refus(id, 'Pas celle-là.'); if (attente || !libre()) return; const mt = S.ph === 'jeu' && S.tour === m; let a = 'poser';
  if (!ok.has(id)) return refus(id, pourquoi(S, id)); if (!mt) a = 'inter';
  const act = { a, id }; leve = null; if (a === 'poser' && S.aveugle && !M.jouable(S, m, id)) return envoyer(act);
  const b = M.besoins(S, m, id), c = carte(id); if (S.aveugle && (b.coul || b.cible)) { V.aveugle = false; main_(); dire(`C’était ${CARTES.nom(c)} !`); }
  if (b.coul) { act.coul = await demCoul(); if (!act.coul) { if (S.aveugle) act.coul = ELEM[Math.floor(Math.random() * 4)]; else return; } }
  if (b.cible) { act.cible = await demCible(b.cible, { gift: 'À qui offres-tu deux cartes ?', freeze: 'Qui veux-tu geler ?', swap: 'Avec qui échanges-tu ta main ?', frog: 'Qui transformes-tu en grenouille ?', duel: 'Qui défies-tu en duel ?', 7: 'Avec qui échanges-tu ta main ?' }[c.v]); if (act.cible == null) { if (S.aveugle) act.cible = b.cible[0]; else return; } }
  envoyer(act);
}
function envoyer(a) { leve = null; cacherInfo(); P.agir(a); }
const piocher = () => { const S = P.S; if (attente || !libre() || S.ph !== 'jeu' || S.tour !== P.moi) return; if (S.tiree != null) return envoyer({ a: 'garder' }); envoyer({ a: 'piocher' }); };
function ultime() { const S = P.S; if (!libre()) return; if (S.ph === 'fen') envoyer({ a: S.fen.j === P.moi ? 'ultime' : 'contre' }); else if (!attente) envoyer({ a: 'ultime' }); }
let pvDit = null;
async function pouvoir() {
  const S = P.S, m = P.moi, id = S.J[m].pouv, q = M.POUV[id]; if (!S.o.pouvoirs || !q) return P.mimes?.(); if (attente || !libre()) return; if (!M.pouvoirPret(S, m)) { SON.joue('non'); return dire(!S.J[m].pv ? `${q.n} : déjà utilisé. Encaisse 4 cartes d’un coup pour le recharger.` : q.q === 'attaque' ? `${q.n} : ${q.t}` : S.att ? `${q.n} ne marche pas contre une attaque.` : `${q.n} : ${q.t}`); }
  if (!P.connu?.('pv-' + id) && pvDit !== id) { pvDit = id; SON.joue('choix'); return dire(`${q.n} : ${q.t} Touche encore pour l’utiliser.`); }
  const a = { a: 'pouvoir' }; if (q.b.includes('coul')) { a.coul = await demCoul(); if (!a.coul) return; }
  if (q.b.includes('carte')) { a.id = await demCarte(id === 'souffle' ? 'Quelle carte brûles-tu ?' : 'Quelle carte veux-tu refiler ?'); if (a.id == null) return; }
  if (q.b.includes('cible')) { const l = M.ennemis(P.S, m); a.cible = l.length === 1 ? l[0] : await demCible(l); if (a.cible == null) return; }
  envoyer(a);
}

/* ---------- bulles d'aide : ce que fait une carte, qui est un adversaire ---------- */
let tInfo = 0, tFin = 0; const souris = matchMedia('(hover: hover) and (pointer: fine)');
const cacherInfo = () => { clearTimeout(tInfo); clearTimeout(tFin); $('#info').classList.remove('va'); };
function montrerInfo(titre, texte, note, x, bord) {
  const el = $('#info'); el.innerHTML = '<b></b><span></span><em></em>'; el.children[0].textContent = titre; el.children[1].textContent = texte; el.children[2].textContent = note || ''; el.children[2].hidden = !note;
  const w = el.offsetWidth / 2 + 8; el.style.left = borne(w, x, G.W - w) + 'px'; el.style.top = bord.haut != null ? bord.haut + 'px' : 'auto'; el.style.bottom = bord.bas != null ? bord.bas + 'px' : 'auto'; el.classList.add('va');
}
function infoCarte(id) {
  const o = place.get(id), c = P && carte(id), q = c && TYPES[c.v], s0 = c && P.S.o.sept0 && { 7: 'Tu échanges ta main contre celle d’un joueur de ton choix.', 0: 'Toutes les mains tournent d’une place.' }[c.v]; if (!o || cache() || !(q || s0)) return cacherInfo(); clearTimeout(tFin);
  const n = P.S.o.dur?.[c.v]; montrerInfo(q ? q.n : c.v === '7' ? 'Sept' : 'Zéro', q ? (n ? q.t.replace(/\d+/, n) : q.t) : s0, '', o.x + G.cw / 2, { bas: G.H - G.bMain + G.ch * 1.24 - o.y + 8 }); P.note?.('info');
}
function infoJoueur(i) {
  const p = P.S.J[i], f = PERSOS.INFO[p.av], q = M.POUV[p.pouv], N = []; if (allie(i)) N.push('Ton allié'); if (P.S.o.cible) N.push(`${p.pts} point${p.pts > 1 ? 's' : ''}`); if (P.S.o.pouvoirs && q && !V.pv[i]) N.push('pouvoir déjà utilisé');
  montrerInfo(p.bot ? f.nom : nomDe(i), (p.bot ? '' : f.nom + '. ') + f.titre + '.' + (P.S.o.pouvoirs && q ? ` ${q.n} : ${q.a[0].toLowerCase() + q.a.slice(1)}` : ''), N.join(' · '), G.S[i].x, { haut: G.S[i].y + G.sw * 1.16 + 32 }); clearTimeout(tFin); tFin = setTimeout(cacherInfo, 4200); SON.joue('choix'); SON.voix(f.v);
}

/* ---------- gestes sur la main : toucher = jouer, glisser de côté = parcourir, garder le doigt = lire la carte, tirer vers le haut = poser ---------- */
function gestes() {
  const el = $('#main'), sous = x => { let b = null, d = 1e9; for (const id of ordre) { const o = place.get(id); if (!o) continue; if (x >= o.x - 2 && x <= o.x + G.cw + 2) { const z = Math.abs(x - (o.x + (G.rg > 1 ? G.cw / 2 : 12))); if (z < d) { d = z; b = id; } } } return b; };
  const lever = id => { if (leve === id) return; leve = id; for (const b of el.children) b.classList.toggle('leve', +b.dataset.id === id); };
  el.addEventListener('pointerdown', e => { const b = e.target.closest('.carte'); if (!b || !P || e.button) return; const id = +b.dataset.id; glisse = { id, x: e.clientX, y: e.clientY, m: 0, p: e.pointerId, avant: leve }; cacherInfo(); tInfo = setTimeout(() => { if (glisse?.m === 0) { glisse.m = 3; infoCarte(id); } }, 360); try { el.setPointerCapture(e.pointerId); } catch (x) {} if (e.pointerType !== 'mouse') lever(id); });
  el.addEventListener('pointermove', e => {
    if (!glisse || e.pointerId !== glisse.p) { if (e.pointerType === 'mouse' && !glisse) { const b = e.target.closest('.carte'), id = b ? +b.dataset.id : null; if (id !== leve) { lever(id); cacherInfo(); if (id != null) tInfo = setTimeout(() => infoCarte(id), 480); if (id != null && ok.has(id)) SON.joue('leve'); } } return; }
    const dx = e.clientX - glisse.x, dy = e.clientY - glisse.y;
    if (glisse.m !== 2 && dy < -26 && -dy > Math.abs(dx) * .9) { glisse.m = 2; cacherInfo(); const b = el.querySelector(`[data-id="${leve ?? glisse.id}"]`); glisse.id = leve ?? glisse.id; glisse.b = b; b?.classList.add('tire'); }
    if (glisse.m === 2) { const o = place.get(glisse.id), b = glisse.b; if (o && b) b.style.transform = `translate(${o.x + dx}px,${o.y + dy}px) rotate(${o.r * .3}deg) scale(1.08)`; return; }
    if (Math.abs(dx) > 9 && G.rg === 1 && e.pointerType !== 'mouse') { glisse.m = 1; const id = sous(e.clientX); if (id != null && id !== leve) { lever(id); infoCarte(id); SON.joue('leve'); } }
  });
  const fin = e => { if (!glisse || e.pointerId !== glisse.p) return; const g = glisse; glisse = null; if (e.pointerType !== 'mouse' || g.m !== 3) cacherInfo(); if (g.m === 3) { if (e.pointerType !== 'mouse') lever(null); return; } if (g.m === 2) { g.b?.classList.remove('tire'); if (e.type === 'pointerup' && e.clientY < G.bMain - G.hMain + 6) poser(g.id); else { leve = null; } main_(); return; } if (e.type === 'pointerup' && g.m === 0) { poser(g.id); if (e.pointerType !== 'mouse' && !ok.has(g.id)) lever(g.avant === g.id ? null : g.id); } };
  el.addEventListener('pointerup', fin); el.addEventListener('pointercancel', fin); el.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse' && !glisse) { lever(null); cacherInfo(); } });
  el.addEventListener('click', e => { if (e.detail === 0) { const b = e.target.closest('.carte'); if (b) poser(+b.dataset.id); } }); // clavier
  $('#jeu').addEventListener('pointerdown', e => { if (!e.target.closest('.vise,#main')) cacherInfo(); });
  $('#pioche').addEventListener('click', piocher); $('#ult').addEventListener('click', ultime); $('#pouv').addEventListener('click', pouvoir);
  $('#acts').addEventListener('click', e => { const a = e.target.closest('button')?.dataset.a; if (!a) return; if (a === 'annule') return fermerDemande(); if (a === 'piocher') return piocher(); if (libre()) envoyer({ a }); });
  /* le doigt qui vient de poser la carte envoie encore un « click » là où le choix s'ouvre : on ne compte que les touchers commencés dedans */
  let dedans = false; $('#prisme').addEventListener('pointerdown', () => { dedans = true; });
  $('#prisme').addEventListener('click', e => { const vrai = dedans || e.detail === 0, b = e.target.closest('button'); dedans = false; if (!vrai) return; if (b) { SON.joue('choix'); attente?.fini(b.dataset.e); } else fermerDemande(); });
  addEventListener('keydown', e => {
    if (!P || !$('#jeu').classList.contains('on') || document.querySelector('dialog[open]') || e.target.closest?.('input,textarea') || e.ctrlKey || e.metaKey) return; const k = e.key.toLowerCase();
    if (k === 'escape' && attente) return fermerDemande(); if (k === 'd') piocher(); else if (k === 'u' || k === 'c') ultime(); else if (k === 'p') pouvoir();
    else if (k === 'arrowleft' || k === 'arrowright') { const i = ordre.indexOf(leve), j = k === 'arrowleft' ? (i <= 0 ? ordre.length - 1 : i - 1) : (i + 1) % ordre.length; lever(ordre[j]); infoCarte(ordre[j]); SON.joue('leve'); e.preventDefault(); } else if ((k === 'enter' || k === ' ') && leve != null && (e.target === document.body || e.target.closest('#main'))) { e.preventDefault(); poser(leve); }
  });
}

/* ---------- file des événements ---------- */
async function derouler() {
  if (actif) return; actif = true; const j = jeton; rafraichir();
  while (file.length) { const e = file.shift(); try { await T.SCENES[e.k]?.(e); } catch (x) { if (j === jeton) console.error('scène', e.k, x); } if (j !== jeton) return; }
  actif = false; rafraichir(); if (V && P) sieges(); const q = quand; quand = []; for (const f of q) f();
}
function enfiler(E) { file.push(...E); derouler(); }
const pret = () => actif || file.length ? new Promise(r => quand.push(r)) : Promise.resolve();
/* durée d'une animation : réglage de vitesse, et on accélère si on est en retard */
const ms = x => x * (P?.vit || 1) * (file.length > 16 ? .45 : file.length > 8 ? .7 : 1) * (document.hidden ? .05 : 1);

function monter(p) { jeton++; actif = false; file = []; quand = []; masque.clear(); fermerDemande(); attente = null; leve = null; P = p; V = voir(p.S); $('#vols').innerHTML = ''; $('#annonce').innerHTML = ''; cacherInfo(); pvDit = null; T.fermerTout?.(); $('#pouv').innerHTML = `<i></i>${PERSOS.portrait(P.S.J[P.moi].av)}`; const q = M.POUV[P.S.J[P.moi].pouv]; $('#pouvn').textContent = P.S.o.pouvoirs && q ? q.n : ''; $('#main').innerHTML = ''; asseoir(); placer(); couleur(); tete(); sieges(); rafraichir(); }
/* se recaler d'un coup sur l'état réel (reprise, coupure réseau) */
function synchro() { jeton++; actif = false; file = []; masque.clear(); V = voir(P.S); placer(); couleur(); tete(); sieges(); rafraichir(); const q = quand; quand = []; for (const f of q) f(); }
const quitter = () => { cacherInfo(); jeton++; actif = false; file = []; quand = []; fermerDemande(); P = null; V = null; T.fermerTout?.(); };

Object.defineProperties(T, Object.getOwnPropertyDescriptors({ $, $$, att, ici, carte, nomDe, moiJe, allie, biais, main_, siege, sieges, pile, couleur, tete, dire, annonce, bulle, parle, mine, ms, placer, masque, voir, rafraichir, get P() { return P; }, get V() { return V; }, set V(x) { V = x; }, get G() { return G; }, demander, fermerDemande, get attente() { return attente; } }));
return { T, init: gestes, monter, enfiler, pret, synchro, quitter, placer: () => placer(), rafraichir, bulle: (i, t) => P && bulle(i, t, 2800), dire, mine: (i, c, m) => P && mine(i, c, m), get occupe() { return actif || file.length > 0; }, get ouvert() { return !!P; } };
})();
