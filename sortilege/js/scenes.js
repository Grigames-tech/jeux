/* Les scènes : comment chaque événement du moteur se joue à l'écran (vols de cartes, éclats, annonces, roue, duel…). */
(() => {
const T = TABLE.T, { $, att, ici, ms, masque, carte, nomDe, moiJe, dire, annonce, parle, mine } = T, { COUL, NOM, TYPES } = CARTES, E = EFFETS, S = SON.joue;
const face = id => CARTES.face(carte(id)), dos = () => CARTES.dos(T.P.dos), pause = x => att(ms(x)), moi = () => T.P.moi;
const suiv = i => { const V = T.V; let k = i, g = 0; do k = (k + V.sens + V.n) % V.n; while (V.hors[k] && g++ < V.n); return k; };
const tu = (i, a, b) => moiJe(i) ? a : `${nomDe(i)} ${b}`, pl = (n, s = 'carte') => `${n} ${s}${n > 1 ? 's' : ''}`;
const secoue = f => { if (E.calme.matches) return; const j = $('#jeu'); j.classList.remove('sec1', 'sec2'); void j.offsetWidth; j.classList.add(f > 1 ? 'sec2' : 'sec1'); };
const vibre = p => { try { navigator.vibrate?.(p); } catch (e) {} };

/* ---------- vols de cartes ---------- */
function vol(img, de, vers, dur, o = {}) {
  if (document.hidden || E.calme.matches || dur < 40) return Promise.resolve();
  const d = document.createElement('div'), w = vers.w, h = w * 1.45; d.className = 'vol'; d.style.width = w + 'px'; d.style.height = h + 'px';
  d.innerHTML = o.flip ? `<div class="rv"><i style="background-image:url(&quot;${img}&quot;)"></i><i class="dr" style="background-image:url(&quot;${dos()}&quot;)"></i></div>` : `<i style="background-image:url(&quot;${img}&quot;)"></i>`;
  const K = [], s0 = de.w / w, mx = (de.x + vers.x) / 2 + (o.cx || 0), my = Math.min(de.y, vers.y) - (o.arc ?? 30) + Math.abs(de.y - vers.y) * .35;
  for (let i = 0; i <= 8; i++) { const t = i / 8, u = 1 - t, x = u * u * de.x + 2 * t * u * mx + t * t * vers.x, y = u * u * de.y + 2 * t * u * my + t * t * vers.y, s = (s0 + (1 - s0) * t) * (1 + Math.sin(Math.PI * t) * (o.zoom ?? .16)); K.push({ transform: `translate(${(x - w / 2).toFixed(1)}px,${(y - h / 2).toFixed(1)}px) rotate(${((de.r || 0) * u + (vers.r || 0) * t + (o.tour || 0) * t).toFixed(1)}deg) scale(${s.toFixed(3)})` }); }
  $('#vols').append(d); if (o.flip) d.firstChild.animate([{ transform: 'rotateY(180deg)' }, { transform: 'rotateY(0)' }], { duration: dur * .8, easing: 'ease-in-out', fill: 'both' });
  const a = d.animate(K, { duration: dur, easing: o.ease || 'cubic-bezier(.35,.15,.25,1)', fill: 'both' });
  return Promise.race([a.finished.catch(() => {}), att(dur + 300)]).then(() => d.remove());
}
const seq = async (l, pas, f) => { const p = []; for (let i = 0; i < l.length; i++) { p.push(f(l[i], i)); if (pas && i < l.length - 1) await pause(pas); } return Promise.all(p); };
const retire = (j, ids) => { const V = T.V; V.M[j] = V.M[j].filter(x => !ids.includes(x)); };
const maj = i => moiJe(i) ? T.main_() : T.siege(i);
/* des cartes arrivent dans une main */
async function arrive(j, ids, de, o = {}) {
  const V = T.V, m = moiJe(j), n = ids.length, d = ms(n > 12 ? 230 : n > 4 ? 270 : 340), pas = n > 24 ? 20 : n > 12 ? 32 : n > 4 ? 65 : 130, lot = n > 24 ? 3 : 1, L = []; for (let i = 0; i < n; i += lot) L.push(ids.slice(i, i + lot));
  await seq(L, pas, async (g, k) => {
    if (k % (n > 12 ? 2 : 1) === 0) S(n > 4 ? 'donne' : 'pioche'); const src = typeof de === 'function' ? de() : de; if (o.sort) o.sort(g.length);
    if (m) { V.M[j].push(...g); for (const x of g) masque.add(x); T.main_(); await Promise.all(g.map(x => vol(face(x), src, ici.main(x), d, { flip: 1, arc: 26 }))); for (const x of g) masque.delete(x); T.main_(); }
    else { await Promise.all(g.map(x => vol(dos(), src, ici.siege(j), d, { arc: 22 }))); V.M[j].push(...g); T.siege(j); }
  });
  if (V.M[j].length > 1) V.dit[j] = false;
}
const versTas = (j, x) => { const V = T.V, m = moiJe(j), de = m ? ici.main(x) : ici.siege(j), q = { id: x, ...T.biais() }; retire(j, [x]); maj(j); return { de, q, m }; };

/* ---------- panneaux ---------- */
function bandeau(j, titre, texte) { const b = document.createElement('div'); b.className = 'bandeau'; b.innerHTML = `${PERSOS.buste(T.P.S.J[j].av, 'joie')}<div><span></span><b></b><p></p></div>`; b.querySelector('span').textContent = nomDe(j); b.querySelector('b').textContent = titre; b.querySelector('p').textContent = texte || ''; $('#jeu').append(b); return att(ms(1150)).then(() => { b.classList.add('fin'); setTimeout(() => b.remove(), 260); }); }
T.fermerTout = () => { for (const i of ['#roue', '#duel', '#vision']) { const e = $(i); if (e) { e.classList.remove('on', 'fin', 'arret'); e.innerHTML = ''; } } document.querySelectorAll('.bandeau').forEach(b => b.remove()); $('#lune')?.classList.remove('on'); };

/* roue du destin */
const ORDRE_ROUE = [0, 8, 1, 6, 2, 4, 9, 5, 3, 7]; let angle = Math.random() * 360;
function etiq(i, j, v) { const a = nomDe(j).toUpperCase(), b = nomDe(v).toUpperCase(), id = MOTEUR.ROUE[i].id; return { moi4: '+4 ' + a, lui6: '+6 ' + b, echange: 'ÉCHANGE', tornade: 'TORNADE', moins2: '−2 CHACUN', gel: 'GEL ' + b, plus3: '+3 CHACUN', rien: 'RIEN', moi50: '+50 ' + a, lui50: '+50 ' + b }[id]; }
function verdict(id, j, v) {
  const a = nomDe(j), b = nomDe(v), A = moiJe(j), B = moiJe(v);
  return { moi4: ['+4 pour ' + (A ? 'toi' : a), A ? 'La roue te punit.' : 'La roue se retourne contre lui.'], lui6: ['+6 pour ' + (B ? 'toi' : b), B ? 'Aïe. La roue t’a choisi.' : 'La roue frappe le plus menaçant.'], echange: ['Échange !', `${A ? 'Tu prends' : a + ' prend'} la main de ${B ? 'toi, oui, toi' : b}.`], tornade: ['Tornade !', 'Toutes les mains s’envolent.'], moins2: ['Grand ménage', 'Chacun jette 2 cartes.'], gel: [B ? 'Tu es gelé !' : b + ' est gelé !', 'Deux tours au frais.'], plus3: ['Pluie de cartes', 'Chacun en pioche 3.'], rien: ['Rien du tout…', 'La roue se moque de vous.'], moi50: ['APOCALYPSE !', A ? 'Tu pioches 50 cartes. Désolé.' : a + ' pioche 50 cartes !'], lui50: ['APOCALYPSE !', B ? 'Tu pioches 50 cartes. Désolé.' : b + ' pioche 50 cartes !'] }[id];
}
function roue(e) {
  return new Promise(done => {
    const R = MOTEUR.ROUE, som = R.reduce((s, x) => s + x.w, 0), RR = 176, A = {}, pt = (g, r) => [(Math.sin(g * Math.PI / 180) * r).toFixed(2), (-Math.cos(g * Math.PI / 180) * r).toFixed(2)]; let a = 0, seg = '', peg = '', amp = '';
    for (const i of ORDRE_ROUE) {
      const sp = R[i].w / som * 360, a0 = a, a1 = a + sp; A[i] = [a0, a1]; a = a1; const [x0, y0] = pt(a0, RR), [x1, y1] = pt(a1, RR), t = etiq(i, e.j, e.v), noir = R[i].col === '#120006', fs = Math.min(noir ? 12 : 14.5, 172 / t.length), d = `M0 0L${x0} ${y0}A${RR} ${RR} 0 0 1 ${x1} ${y1}Z`;
      seg += `<g class="ws" data-i="${i}"><path class="wp" d="${d}" fill="${R[i].col}"/>${noir ? `<path d="${d}" fill="#ff2a4d" fill-opacity=".18"/>` : ''}<path class="wg" d="${d}"/><g transform="rotate(${((a0 + a1) / 2).toFixed(2)}) translate(0 -114) rotate(90)"><text class="wl" font-size="${fs.toFixed(1)}" fill="${noir ? '#ffd23a' : ['#ffc21a', '#a9e2ff'].includes(R[i].col) ? '#1d1240' : '#fff'}"></text></g></g>`;
      const [px, py] = pt(a0, RR - 8); peg += `<circle class="peg" cx="${px}" cy="${py}" r="4.200"/>`;
    }
    for (let k = 0; k < 24; k++) { const [bx, by] = pt(k * 15 + 7.5, 191); amp += `<circle class="bulb${k % 2 ? ' o' : ''}" cx="${bx}" cy="${by}" r="4.400"/>`; }
    const el = $('#roue'); el.innerHTML = `<div class="wbox"><p class="wcap"><b>Roue du destin</b><span></span></p><div class="wheel"><svg viewBox="-212 -228 424 440" aria-hidden="true"><defs><linearGradient id="wgold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe9a6"/><stop offset=".5" stop-color="#e2a542"/><stop offset="1" stop-color="#8a5414"/></linearGradient><radialGradient id="wshine"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset=".85" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".38"/></radialGradient></defs><circle r="199" fill="url(#wgold)"/><circle r="199" fill="none" stroke="#1d0f38" stroke-width="3"/><circle r="183" fill="#1d0f38"/>${amp}<g class="wrot" transform="rotate(${angle.toFixed(2)})">${seg}${peg}</g><circle r="176" fill="url(#wshine)"/><circle r="52" fill="url(#wgold)" stroke="#1d0f38" stroke-width="3"/><circle r="43" fill="#1d0f38"/><g transform="translate(-33 -33) scale(.66)">${CARTES.IC.prism()}</g><g transform="translate(0 -207)"><g class="wptr"><path d="M0 46L-16 6A17 17 0 1 1 16 6Z" fill="url(#wgold)" stroke="#1d0f38" stroke-width="3" stroke-linejoin="round"/><circle r="6.500" fill="#ff2a4d" stroke="#1d0f38" stroke-width="2"/></g></g></svg></div><div class="wres" role="status"><b></b><span></span></div></div>`;
    ORDRE_ROUE.forEach((i, k) => { el.querySelectorAll('.wl')[k].textContent = etiq(i, e.j, e.v); }); el.querySelector('.wcap span').textContent = tu(e.j, 'Tu fais tourner la roue…', 'fait tourner la roue…');
    const rot = el.querySelector('.wrot'), ptr = el.querySelector('.wptr'), id = R[e.i].id, [s0, s1] = A[e.i], th = s0 + (s1 - s0) * (.2 + Math.random() * .6), R0 = angle % 360, R1 = R0 + 360 * 5 + (((-th - R0) % 360) + 360) % 360, B = ORDRE_ROUE.map(i => A[i][0]), sg = r => { const L = ((-r) % 360 + 360) % 360; let k = 0; for (let j = 0; j < B.length; j++) if (L >= B[j]) k = j; return k; };
    const dur = E.calme.matches || document.hidden ? 0 : 3600 * Math.max(.6, T.P.vit); let ph = 0, t0 = 0, der = sg(R0), pa = 0, dt = 0, ouv = performance.now();
    const fin = () => { if (ph !== 2) return; ph = 3; el.classList.add('fin'); setTimeout(() => { el.classList.remove('on', 'fin', 'arret'); el.innerHTML = ''; el.onclick = null; done(); }, dur ? 380 : 0); };
    const stop = () => {
      if (ph > 1) return; ph = 2; angle = R1; rot.setAttribute('transform', `rotate(${R1.toFixed(2)})`); ptr.setAttribute('transform', ''); el.classList.add('arret'); for (const g of rot.querySelectorAll('.ws')) g.classList.add(+g.dataset.i === e.i ? 'win' : 'dim');
      const [h, t] = verdict(id, e.j, e.v), ap = id.endsWith('50'), bon = id === 'moi4' || id === 'moi50' ? !moiJe(e.j) : id === 'lui6' || id === 'lui50' || id === 'gel' ? !moiJe(e.v) : null; el.style.setProperty('--wc', ap ? '#ff3b5c' : id === 'rien' ? '#c3b6ea' : R[e.i].col); el.querySelector('.wres b').textContent = h; el.querySelector('.wres span').textContent = t; el.querySelector('.wres').classList.add('va');
      const q = el.querySelector('.wheel').getBoundingClientRect(); if (ap) { S('apocalypse'); secoue(2); E.eclat(q.x + q.width / 2, q.y + 30, 'explosion'); } else { S(bon === true ? 'bon' : bon === false ? 'mauvais' : 'bof'); E.eclat(q.x + q.width / 2, q.y + 30, 'or', { n: bon === false ? .4 : 1 }); } setTimeout(fin, dur ? (ap ? 2100 : 1600) : 50);
    };
    const pas = t => { if (ph !== 1) return; if (!t0) t0 = t; const k = dur ? Math.min(1, (t - t0) / dur) : 1, r = R0 + (R1 - R0) * (1 - (1 - k) ** 4); rot.setAttribute('transform', `rotate(${r.toFixed(2)})`); const s = sg(r); if (s !== der) { der = s; pa = -30; if (t - dt > 36) { dt = t; S('tic', 1 - k); } } pa *= .8; ptr.setAttribute('transform', `rotate(${pa.toFixed(1)})`); if (k < 1) requestAnimationFrame(pas); else stop(); };
    el.classList.remove('fin', 'arret'); el.style.setProperty('--wc', '#ffd36a'); el.classList.add('on'); el.onclick = () => { if (ph === 2) fin(); else if (performance.now() - ouv > 500) stop(); }; setTimeout(() => { if (ph) return; ph = 1; S('roue'); requestAnimationFrame(pas); }, dur ? 480 : 0); setTimeout(stop, dur + 2200);
  });
}

/* duel de mages */
const SIGNES = [['fire', 'Braise', 'bat Sève'], ['leaf', 'Sève', 'bat Marée'], ['water', 'Marée', 'bat Braise']];
function duel(e) {
  const el = $('#duel'), J = T.P.S.J, moiD = moiJe(e.a) || moiJe(e.b), c = i => `<div class="dcote" data-j="${i}">${PERSOS.portrait(J[i].av)}<b></b><div class="dcarte"><i style="background-image:url(&quot;${dos()}&quot;)"></i></div></div>`;
  el.innerHTML = `<div class="dbox"><h2>Duel de mages</h2><div class="dface">${c(e.a)}<em>VS</em>${c(e.b)}</div><p role="status"></p><div class="dchoix">${moiD ? SIGNES.map(([k, n, t], i) => `<button data-c="${i}" style="--c:${COUL[k]}">${CARTES.icone(k)}<b>${n}</b><span>${t}</span></button>`).join('') : ''}</div></div>`;
  for (const i of [e.a, e.b]) el.querySelector(`[data-j="${i}"] b`).textContent = nomDe(i); el.querySelector('p').textContent = moiD ? 'Choisis ton élément en secret.' : 'Ils choisissent leur élément…'; el.classList.add('on'); S('duel');
  el.onclick = x => { const b = x.target.closest('.dchoix button'); if (!b || el.dataset.fait) return; el.dataset.fait = 1; S('choix'); for (const y of el.querySelectorAll('.dchoix button')) y.classList.toggle('pris', y === b); T.P.agir({ a: 'choix', c: +b.dataset.c }); }; delete el.dataset.fait;
}
async function duelfin(e) {
  const el = $('#duel'); if (!el.classList.contains('on')) duel(e); el.querySelector('.dchoix').innerHTML = ''; await pause(300);
  for (const [i, c] of [[e.a, e.ca], [e.b, e.cb]]) { const d = el.querySelector(`[data-j="${i}"]`); d.classList.add('revele'); d.querySelector('.dcarte').innerHTML = `<span style="--c:${COUL[SIGNES[c][0]]}">${CARTES.icone(SIGNES[c][0])}<small>${SIGNES[c][1]}</small></span>`; }
  S('pose'); await pause(420); const p = el.querySelector('p');
  if (e.g == null) { p.textContent = 'Égalité ! Chacun pioche 1 carte.'; S('bof'); } else { const l = e.g === e.a ? e.b : e.a; el.querySelector(`[data-j="${e.g}"]`).classList.add('gagne'); el.querySelector(`[data-j="${l}"]`).classList.add('perd'); p.textContent = moiJe(e.g) ? `Gagné ! ${nomDe(l)} pioche 3 cartes.` : moiJe(l) ? 'Perdu… Tu pioches 3 cartes.' : `${nomDe(e.g)} l’emporte. ${nomDe(l)} pioche 3 cartes.`; S(moiJe(e.g) ? 'bon' : moiJe(l) ? 'mauvais' : 'duel'); const r = el.querySelector('.gagne .dcarte').getBoundingClientRect(); E.eclat(r.x + r.width / 2, r.y + r.height / 2, SIGNES[e.g === e.a ? e.ca : e.cb][0]); mine(e.g, 'joie'); mine(l, 'colere'); }
  await pause(1500); el.classList.remove('on'); el.innerHTML = '';
}

/* ---------- événements ---------- */
const TEXTE = { attaque: (j, n) => tu(j, `Tu encaisses ${pl(n)}.`, `encaisse ${pl(n)}.`), bombe: (j, n) => tu(j, `Boum ! Tu pioches ${pl(n)}.`, `saute sur la bombe : ${pl(n)}.`), oubli: (j, n) => tu(j, 'Oublié ! Tu pioches 2 cartes.', 'pioche 2 cartes de pénalité.'), averse: () => 'Il pleut des cartes !', fete: () => 'Joker ! Une carte offerte à chacun des autres.', spores: () => 'Atchoum ! Une carte de plus chacun.', maudit: (j, n) => tu(j, `Maudit : tu pioches ${pl(n)}.`, `est maudit : ${pl(n)}.`), roue: (j, n) => tu(j, `Tu pioches ${pl(n)}.`, `pioche ${pl(n)}.`), duel: (j, n) => tu(j, `Tu pioches ${pl(n)}.`, `pioche ${pl(n)}.`), defi: (j, n) => tu(j, `Tu pioches ${pl(n)}.`, `pioche ${pl(n)}.`), rate: j => tu(j, 'Raté ! Une carte de plus.', 'rate son coup et pioche.'), tour: (j, n) => moiJe(j) ? (n > 1 ? `Tu pioches ${pl(n)}.` : 'Tu pioches.') : `${nomDe(j)} pioche${n > 1 ? ' ' + pl(n) : ''}.`, resurrection: j => tu(j, 'Une main toute neuve !', 'renaît avec une main neuve.') };
T.SCENES = {
  async donne(e) {
    const P = T.P, n = P.S.J.length, z = v => Array(n).fill(v); T.V = { ...T.voir(P.S), M: e.m.map(() => []), tas: [], coul: e.coul, sens: 1, tour: null, att: 0, gel: z(0), gren: z(0), noir: z(0), hors: z(false), dit: z(false), pv: z(true), dbl: z(false), aveugle: false, bombe: null, lune: 0, elim: P.S.o.elim || 0, man: e.man, montre: false, pioche: P.S.C.length }; $('#lune').classList.remove('on'); $('#main').innerHTML = '';
    SON.lune(false); T.placer(); T.couleur(); T.tete(); T.sieges(); T.pile(); for (let i = 0; i < n; i++) mine(i, null); if (P.S.o.cible || e.man > 1) annonce('Manche ' + e.man); dire('On distribue…'); S('melange'); await pause(420);
    const L = [], mx = Math.max(...e.m.map(x => x.length)); for (let k = 0; k < mx; k++) for (let q = 1; q <= n; q++) { const i = (P.moi + q) % n; if (e.m[i][k] != null) L.push([i, e.m[i][k]]); }
    await seq(L, Math.max(18, 62 - L.length * .7), ([i, id], k) => { T.V.pioche--; if (k % 2 === 0) S('donne'); return (async () => { const V = T.V; if (i === P.moi) { V.M[i].push(id); masque.add(id); T.main_(); await vol(face(id), ici.pioche(), ici.main(id), ms(250), { flip: 1, arc: 14, zoom: .05 }); masque.delete(id); T.main_(); } else { await vol(dos(), ici.pioche(), ici.siege(i), ms(230), { arc: 14, zoom: .05 }); V.M[i].push(id); T.siege(i); } })(); });
    const q = { id: e.top, ...T.biais() }; T.V.pioche--; T.pile(); await vol(face(e.top), ici.pioche(), ici.tas(q.r, q.dx, q.dy), ms(360), { flip: 1 }); T.V.tas = [q]; T.pile(); S('pose'); E.eclat(T.G.cx, T.G.cy, e.coul); E.onde(T.G.cx, T.G.cy, COUL[e.coul], T.G.rs * .6);
    const b = P.S.J.map((p, i) => i).filter(i => i !== P.moi && P.S.J[i].bot); if (b.length && Math.random() < .8) parle(b[Math.floor(Math.random() * b.length)], 'debut', null, 1, 1); P.debutManche?.();
  },
  tour(e) { const V = T.V, a = V.tour; V.tour = e.j; V.aveugle = e.av ? e.j : false; V.noir[e.j] = 0; if (a != null && a !== e.j) mine(a, null); T.sieges(); if (moiJe(e.j)) { S('tour'); vibre(12); if (e.av) { const m = $('#main'); m.classList.add('ret'); setTimeout(() => m.classList.remove('ret'), 420); S('nuit'); } T.main_(); } else mine(e.j, 'pense', 0); bombeA(e.j); T.P.tourDe?.(e.j); },
  async pose(e) {
    const V = T.V, c = carte(e.id), av = V.aveugle === e.j; if (!moiJe(e.j)) mine(e.j, 'regarde', 700); const { de, q, m } = versTas(e.j, e.id); V.dbl[e.j] = false; if (av) V.aveugle = false;
    await vol(face(e.id), de, ici.tas(q.r, q.dx, q.dy), ms(m ? 290 : 400), { flip: !m || av, arc: m ? 60 : 24, tour: 0 }); V.tas.push(q); if (V.tas.length > 5) V.tas.shift(); V.coul = e.coul; T.pile(); T.couleur(); if (m) T.main_();
    const J = CARTES.joker(c), fort = J || !CARTES.chiffre(c); S('pose', fort ? 1.3 : 1); E.eclat(T.G.cx, T.G.cy, J ? 'prisme' : c.c, { n: fort ? 1.2 : .7 }); E.onde(T.G.cx, T.G.cy, COUL[e.coul], T.G.rs * (fort ? .75 : .55)); $('#tas').classList.remove('tape'); void $('#tas').offsetWidth; $('#tas').classList.add('tape');
    if (c.v === 'wild') { S('prisme', e.coul); annonce(NOM[e.coul], 'c-' + e.coul); await pause(260); } else if (J && c.v !== 'wheel' && c.v !== 'd50') S('prisme', e.coul);
  },
  async att(e) {
    const V = T.V, v = suiv(e.j); V.att = e.n; T.couleur(); if (e.v === 'd50') { S('apocalypse'); $('#eclair').classList.remove('va'); void $('#eclair').offsetWidth; $('#eclair').classList.add('va'); secoue(2); vibre([80, 40, 160]); E.eclat(T.G.cx, T.G.cy, 'explosion', { n: 1.6 }); annonce('Apocalypse', 'gros rouge'); mine(e.j, 'joie', 2600); mine(v, 'choc', 2600); await pause(900); parle(e.j, 'gros', v, 1, 1); annonce('+' + e.n, 'gros rouge'); return pause(700); }
    S('plus', e.n); if (e.n >= 6) secoue(e.n >= 12 ? 2 : 1); annonce('+' + e.n, e.n >= 8 ? 'gros rouge' : 'rouge'); mine(e.j, 'joie'); mine(v, 'choc'); parle(e.j, e.n >= 10 ? 'gros' : 'att', v, .42, e.n >= 10); await pause(430);
  },
  async subit(e) { dire(tu(e.j, 'Aucune parade…', 'n’a aucune parade.')); await pause(260); },
  async pioche(e) {
    const V = T.V, n = e.ids.length; if (['attaque', 'defi'].includes(e.pq)) { V.att = 0; T.couleur(); } dire((TEXTE[e.pq] || TEXTE.tour)(e.j, n)); if (n >= 10) { mine(e.j, 'choc', 1800); secoue(1); }
    await arrive(e.j, e.ids, ici.pioche, { sort: k => { V.pioche = Math.max(0, V.pioche - k); T.pile(); } }); if (e.pq !== 'tour' && e.pq !== 'resurrection') { mine(e.j, n >= 4 ? 'triste' : 'colere', n >= 8 ? 2600 : 1500); if (n >= 2) parle(e.j, n >= 10 ? 'ouille' : 'aie', null, .4, n >= 10); if (moiJe(e.j) && n >= 4) vibre(60); if (e.pq === 'attaque') await pause(160); }
  },
  async passe(e) { if (e.g) dire(tu(e.j, 'Tu gardes ta carte.', 'garde sa carte.')); else parle(e.j, 'rien', null, .22); await pause(120); },
  tiree(e) { if (moiJe(e.j)) S('choix'); },
  async saute(e) { S('skip'); annonce(moiJe(e.j) ? 'Tu passes ton tour' : 'Sablier'); mine(e.j, 'colere'); marque(e.j, 'skip'); await pause(430); },
  async sens(e) { T.V.sens = e.s; T.couleur(); S('sens'); annonce('Volte-face'); await pause(430); },
  async rejoue(e) { annonce(tu(e.j, 'Tu rejoues !', 'rejoue !')); S('recharge'); await pause(330); },
  async renvoi(e) { const a = ici.tete(e.j), b = ici.tete(e.a); T.V.att = e.n; S('miroir'); annonce('Miroir !', 'gros'); E.rayon(a.x, a.y, T.G.cx, T.G.cy, '#bfe6ff'); await pause(180); E.rayon(T.G.cx, T.G.cy, b.x, b.y, '#bfe6ff'); mine(e.j, 'joie'); mine(e.a, 'choc'); parle(e.j, 'coup', e.a, .6); await pause(480); },
  async ultime(e) { const p = ici.tete(e.j); T.V.dit[e.j] = true; S('ultime'); annonce('Ultime !', 'or'); E.eclat(p.x, p.y, 'or'); mine(e.j, 'joie'); parle(e.j, 'ult', null, 1, 1); maj(e.j); await pause(420); },
  fen(e) { S('alerte'); vibre(30); if (!moiJe(e.j)) mine(e.j, 'regarde', 1200); T.P.fenetre?.(e.j); },
  fenfin() { T.P.fenetre?.(null); },
  async contre(e) { T.P.fenetre?.(null); const p = ici.tete(e.v); S('faute'); annonce(moiJe(e.j) ? 'Bien vu !' : 'Contre !', 'rouge'); E.eclat(p.x, p.y, 'larme'); mine(e.v, 'choc'); mine(e.j, 'joie'); parle(e.j, 'vu', e.v, 1, 1); if (!moiJe(e.v)) setTimeout(() => T.P && parle(e.v, 'pris', null, .8, 1), 900); await pause(450); },
  async inter(e) { const p = ici.tete(e.j); T.V.tour = e.j; T.sieges(); S('coupe'); annonce('Interception !', 'gros'); E.rayon(p.x, p.y, T.G.cx, T.G.cy, '#ffe58a'); dire(tu(e.j, 'Tu lui coupes la parole !', 'coupe la parole à tout le monde !')); await pause(260); },
  async gel(e) { const a = ici.tete(e.j), b = ici.tete(e.a); T.V.gel[e.a] = e.n; S('gel'); E.rayon(a.x, a.y, b.x, b.y, '#a9e2ff'); annonce('Glaciation'); await pause(240); E.eclat(b.x, b.y, 'glace'); E.onde(b.x, b.y, '#a9e2ff', 90); mine(e.a, 'choc'); maj(e.a); gelMoi(); dire(tu(e.a, `Tu es gelé pour ${pl(e.n, 'tour')}.`, `est gelé pour ${pl(e.n, 'tour')}.`)); parle(e.j, 'coup', e.a, .5); await pause(480); },
  async gele(e) { const p = ici.tete(e.j); T.V.gel[e.j] = e.n; T.V.tour = e.j; T.sieges(); S('gel'); annonce(moiJe(e.j) ? 'Tu es gelé' : 'Gelé !'); dire(tu(e.j, 'Ton tour est gelé.', 'grelotte et passe son tour.')); E.eclat(p.x, p.y, 'glace', { n: .5 }); mine(e.j, 'colere'); await pause(620); gelMoi(); maj(e.j); },
  async gren(e) { const a = ici.tete(e.j), b = ici.tete(e.a); S('croa'); E.rayon(a.x, a.y, b.x, b.y, '#a8f06a'); await pause(220); E.eclat(b.x, b.y, 'poison'); T.V.gren[e.a] = 2; maj(e.a); grenMoi(); annonce('Croa !'); dire(tu(e.a, 'Tu es une grenouille : chiffres seulement, pendant 2 tours.', 'est changé en grenouille !')); parle(e.j, 'coup', e.a, .5); await pause(560); },
  degren(e) { const p = ici.tete(e.j); T.V.gren[e.j] = 0; E.eclat(p.x, p.y, 'fumee', { n: .6 }); maj(e.j); grenMoi(); },
  async noir(e) { S('nuit'); annonce('Nuit noire', 'gros'); for (const i of e.l) { T.V.noir[i] = 1; const p = ici.tete(i); E.eclat(p.x, p.y, 'fumee'); maj(i); mine(i, 'choc'); } dire(e.l.includes(moi()) ? 'Tu joueras ton prochain tour à l’aveugle.' : 'Ils joueront à l’aveugle.'); parle(e.j, 'coup', e.l[0], .4); await pause(620); },
  async rate(e) { const de = moiJe(e.j) ? ici.main(e.id) : ici.siege(e.j), c = ici.tas(0); T.V.aveugle = false; annonce('Raté !', 'rouge'); S('non'); mine(e.j, 'colere'); await vol(face(e.id), de, { ...c, y: c.y - 10 }, ms(300), { flip: 1 }); const d = document.createElement('i'); d.className = 'montre'; d.style.backgroundImage = `url("${face(e.id)}")`; $('#tas').append(d); await pause(520); d.remove(); T.main_(); },
  async donner(e) {
    const V = T.V, a = moiJe(e.de), b = moiJe(e.a); S('cadeau'); if (e.pq === 'crachat') S('croa'); if (e.pq !== 'crachat') annonce(e.pq === 'cadeau' && e.ids.length > 1 ? 'Cadeau !' : 'Surprise !'); const src = e.ids.map(x => a ? ici.main(x) : ici.siege(e.de)); retire(e.de, e.ids); maj(e.de);
    await seq(e.ids, 120, async (x, k) => { if (b) { V.M[e.a].push(x); masque.add(x); T.main_(); await vol(face(x), src[k], ici.main(x), ms(430), { flip: !a, arc: 50 }); masque.delete(x); T.main_(); } else { await vol(a ? face(x) : dos(), src[k], ici.siege(e.a), ms(430), { arc: 50 }); V.M[e.a].push(x); T.siege(e.a); } });
    const p = ici.tete(e.a); E.eclat(p.x, p.y, 'fumee', { n: .4 }); if (V.M[e.a].length > 1) V.dit[e.a] = false; mine(e.a, 'colere'); mine(e.de, 'joie'); dire(b ? `${nomDe(e.de)} t’offre ${pl(e.ids.length)}… merci ?` : tu(e.de, `Tu refiles ${pl(e.ids.length)} à ${nomDe(e.a)}.`, `refile ${pl(e.ids.length)} à ${nomDe(e.a)}.`)); parle(e.de, 'coup', e.a, .5); await pause(260);
  },
  async jeter(e) {
    const V = T.V, top = V.tas.pop(), q = { purge: ['purge', 'Purge'], rafale: ['pose', 'Rafale'], souffle: ['feu', 'Souffle ardent'], lune: ['feu', ''], roue: ['purge', ''] }[e.pq] || ['pose', '']; S(q[0]); if (q[1] && e.ids.length > (e.pq === 'rafale' ? 0 : -1)) annonce(q[1] + (e.pq === 'rafale' ? ` x${e.ids.length + 1}` : ''));
    await seq(e.ids, e.ids.length > 6 ? 40 : 75, async x => { const { de, q: b, m } = versTas(e.j, x); await vol(face(x), de, ici.tas(b.r, b.dx, b.dy), ms(300), { flip: !m, arc: 40 }); V.tas.push(b); if (V.tas.length > 5) V.tas.shift(); if (top) { V.tas.push(top); T.pile(); V.tas.pop(); } S('donne'); if (e.pq === 'lune' || e.pq === 'souffle') E.eclat(T.G.cx, T.G.cy, 'fire', { n: .6 }); });
    if (top) V.tas.push(top); T.pile(); if (e.ids.length && e.pq !== 'lune') dire(tu(e.j, `Tu te débarrasses de ${pl(e.ids.length)}${e.pq === 'rafale' ? ' de plus' : ''}.`, `se débarrasse de ${pl(e.ids.length)}${e.pq === 'rafale' ? ' de plus' : ''}.`)); if (e.ids.length > 2) mine(e.j, 'joie'); await pause(e.pq === 'lune' ? 60 : 180);
  },
  async mains(e) {
    const V = T.V, vivants = V.M.map((x, i) => i).filter(i => !V.hors[i]), nb = i => Math.min(6, V.M[i].length), p = []; const lance = (i, but, d, o = {}) => { for (let k = 0; k < nb(i); k++) { const s = ici.siege(i); p.push(pause(k * 45).then(() => vol(dos(), { ...s, x: s.x + (k - 2.5) * (moiJe(i) ? 26 : 8) }, but(k), ms(d), o))); } }; const cacher = l => { for (const i of l) if (moiJe(i)) $('#main').classList.add('cachee'); else { V.M[i] = []; T.siege(i); } };
    if (e.pq === 'echange') { S('echange'); annonce('Échange !', 'gros'); lance(e.a, () => ici.siege(e.b), 560, { arc: 70, cx: -40 }); lance(e.b, () => ici.siege(e.a), 560, { arc: 70, cx: 40 }); cacher([e.a, e.b]); await Promise.all(p); mine(e.a, 'joie'); mine(e.b, 'choc'); parle(e.a, 'coup', e.b, .6); dire(moiJe(e.a) || moiJe(e.b) ? `Tu échanges ta main avec ${nomDe(moiJe(e.a) ? e.b : e.a)}.` : `${nomDe(e.a)} et ${nomDe(e.b)} échangent leurs mains.`); }
    else if (e.pq === 'tornade') { S('tornade'); annonce('Tornade !', 'gros'); $('#anneau').classList.add('tourbillon'); secoue(1); for (const i of vivants) lance(i, k => ici.tas(k * 60), 520, { tour: 420, arc: 60 }); cacher(vivants); await Promise.all(p); await pause(420); $('#anneau').classList.remove('tourbillon'); p.length = 0; for (const i of vivants) { const s = ici.siege(i); for (let k = 0; k < Math.min(5, e.m[i].length); k++) p.push(pause(k * 40).then(() => vol(dos(), ici.tas(k * 50), s, ms(360), { tour: 200 }))); } await Promise.all(p); dire('Les mains sont mélangées et redistribuées.'); for (const i of vivants) mine(i, 'choc', 900); }
    else { S('echange'); annonce('Toutes les mains tournent !'); for (const i of vivants) lance(i, () => ici.siege(suiv(i)), 560, { arc: 40 }); cacher(vivants); await Promise.all(p); dire('Chacun récupère la main de son voisin.'); }
    V.M = e.m.map(x => [...x]); V.M.forEach((x, i) => { V.dit[i] = x.length <= 1; }); $('#main').classList.remove('cachee'); T.main_(); T.sieges(); await pause(420);
  },
  async bombe(e) { T.V.bombe = e.n; S('bombe'); T.couleur(); annonce('La mèche brûle…'); mine(e.j, 'joie'); parle(e.j, 'coup', suiv(e.j), .4); await pause(380); },
  meche(e) { T.V.bombe = e.n; T.couleur(); bombeA(e.j); S('meche', e.n <= 1 ? 1 : e.n <= 3 ? .5 : 0); if (e.n <= 1) mine(e.j, 'choc', 900); },
  async boum(e) { const p = ici.tete(e.j); T.V.bombe = null; T.V.tour = e.j; T.couleur(); T.sieges(); S('boum'); E.eclat(p.x, p.y, 'explosion'); E.eclat(p.x, p.y, 'fumee'); E.onde(p.x, p.y, '#ffb347', 170, .6, 0, 9); secoue(2); vibre([60, 30, 120]); annonce('BOUM !', 'gros rouge'); mine(e.j, 'choc', 1800); await pause(560); },
  async averse() { S('averse'); annonce('Averse !', 'gros'); for (let k = 0; k < 7; k++) E.eclat(T.G.W * (.08 + k * .14), -10, 'water', { a: Math.PI / 2, e: .5, n: .6, dl: k * .05 }); await pause(420); },
  async maudit(e) { const p = ici.tete(e.a); S('maudit'); annonce('Malédiction', 'gros'); E.eclat(p.x, p.y, 'fumee', { c: ['#7a2ad0', '#3a0a5a', '#c77aff'] }); mine(e.a, 'choc'); parle(e.j, 'coup', e.a, .6); await pause(480); },
  async roue(e) { parle(e.j, 'debut', null, 0); await roue(e); },
  duel(e) { duel(e); }, pret(e) { $(`#duel [data-j="${e.j}"]`)?.classList.add('pret'); S('tic', .4); }, duelfin,
  async pouvoir(e) { const q = MOTEUR.POUV[e.p], p = ici.tete(e.j); T.V.pv[e.j] = false; S('pouvoir'); E.eclat(p.x, p.y, 'or'); E.onde(p.x, p.y, '#ffd23a', 110); mine(e.j, 'joie'); await bandeau(e.j, q.n, q.t); },
  recharge(e) { T.V.pv[e.j] = true; const p = ici.tete(e.j); if (moiJe(e.j)) { S('recharge'); E.eclat(p.x, p.y, 'or', { n: .7 }); annonce('Pouvoir rechargé', 'or'); } },
  async coul(e) { T.V.coul = e.coul; T.couleur(); S('prisme', e.coul); E.eclat(T.G.cx, T.G.cy, e.coul, { n: 1.4 }); annonce(NOM[e.coul], 'c-' + e.coul); await pause(330); },
  async annule(e) { const p = ici.tete(e.j); T.V.att = 0; T.couleur(); S('bouclier'); E.onde(p.x, p.y, '#8fe3ff', 130, .7, 0, 9); E.eclat(p.x, p.y, 'glace'); annonce('Annulé !', 'gros'); await pause(480); },
  async devie(e) { const a = ici.tete(e.j), b = ici.tete(e.a); S('bouclier'); E.onde(a.x, a.y, '#c9d4ff', 110); E.rayon(a.x, a.y, b.x, b.y, '#ffb347'); annonce('Dévié !', 'gros'); mine(e.a, 'choc'); await pause(480); },
  double(e) { T.V.dbl[e.j] = true; maj(e.j); },
  async vision(e) {
    T.V.pioche -= e.ids.length; T.pile(); if (!moiJe(e.j)) { dire(`${nomDe(e.j)} lit dans la pioche…`); await Promise.all(e.ids.map((x, k) => vol(dos(), ici.pioche(), { ...ici.siege(e.j), x: ici.siege(e.j).x + (k - 1) * 22 }, ms(420), { arc: 20 }))); return; }
    const el = $('#vision'); el.innerHTML = `<div class="vbox"><h2>Clairvoyance</h2><p>Garde une carte, les autres retournent dans la pioche.</p><div>${e.ids.map((x, k) => `<button data-id="${x}" style="animation-delay:${k * 90}ms" aria-label="${CARTES.nom(carte(x))}"><i style="background-image:url(&quot;${face(x)}&quot;)"></i>${MOTEUR.jouable(T.P.S, e.j, x) ? '<span>Jouable</span>' : ''}</button>`).join('')}</div></div>`; el.classList.add('on'); S('prisme', T.V.coul); el.onclick = y => { const b = y.target.closest('button'); if (!b || el.dataset.f) return; el.dataset.f = 1; S('choix'); T.P.agir({ a: 'prendre', id: +b.dataset.id }); }; delete el.dataset.f;
  },
  async garde(e) { const el = $('#vision'); el.classList.remove('on'); el.innerHTML = ''; T.V.pioche += e.r; await arrive(e.j, [e.id], moiJe(e.j) ? ici.tas(0) : ici.pioche); T.pile(); },
  async rendre(e) { const m = moiJe(e.j); S('melange'); const l = T.V.M[e.j].slice(0, 9); await Promise.all(l.map((x, k) => pause(k * 35).then(() => vol(dos(), m ? ici.main(x) : ici.siege(e.j), ici.pioche(), ms(320), { arc: 50 })))); T.V.M[e.j] = []; T.V.pioche += e.n; T.pile(); maj(e.j); await pause(120); },
  async defi(e) {
    annonce('Défi !', 'gros'); S('duel'); mine(e.j, 'colere'); mine(e.par, 'choc'); dire(tu(e.j, `Tu défies ${nomDe(e.par)}.`, `défie ${moiJe(e.par) ? 'ton +4' : nomDe(e.par)}.`)); await pause(700);
    if (e.id != null) { const d = document.createElement('i'); d.className = 'montre'; d.style.backgroundImage = `url("${face(e.id)}")`; await vol(face(e.id), moiJe(e.par) ? ici.main(e.id) : ici.siege(e.par), ici.tas(0), ms(380), { flip: !moiJe(e.par) }); $('#tas').append(d); S('faute'); annonce('Tricheur !', 'rouge'); dire(tu(e.par, 'Tu avais la couleur ! C’est toi qui pioches.', 'avait la couleur ! C’est lui qui pioche.')); await pause(900); d.remove(); mine(e.par, 'triste'); parle(e.par, 'pris', null, 1, 1); }
    else { S('mauvais'); annonce('Il disait vrai'); dire(tu(e.j, 'Aucune triche. 2 cartes de plus pour toi.', 'a eu tort : 2 cartes de plus.')); mine(e.par, 'joie'); parle(e.par, 'merci', null, 1, 1); await pause(700); }
  },
  async hors(e) { const p = ici.tete(e.j); T.V.hors[e.j] = true; T.V.pioche += T.V.M[e.j].length; T.V.M[e.j] = []; T.pile(); maj(e.j); S('hors'); secoue(1); E.eclat(p.x, p.y, 'fumee', { n: 1.6 }); E.eclat(p.x, p.y, 'explosion', { n: .5 }); annonce(moiJe(e.j) ? 'Éliminé !' : `${nomDe(e.j)} est éliminé`, 'gros rouge'); parle(e.j, 'perd', null, 1, 1); mine(e.j, 'triste', 0); await pause(950); },
  async plafond(e) { T.V.elim = e.n; T.couleur(); S('plafond'); secoue(1); const p = $('#plafond'); p.classList.remove('va'); void p.offsetWidth; p.classList.add('va'); annonce(`Plafond : ${e.n} cartes`, 'rouge'); dire(`Le plafond descend. À ${e.n} cartes, on est éliminé.`); await pause(800); },
  async lune() { T.V.lune = 1; T.couleur(); S('lune'); SON.lune(true); $('#lune').classList.add('on'); annonce('Pleine lune', 'gros or'); dire('Pleine lune ! Chaque carte posée en brûle une autre.'); await pause(1400); },
  async cloche(e) { S('glas'); annonce(`Minuit dans ${e.n} tours`, 'or'); dire('À minuit, la main la plus légère gagne.'); await pause(700); },
  async minuit() { S('glas'); annonce('Minuit !', 'gros or'); await pause(900); },
  async melange(e) { const V = T.V, top = V.tas[V.tas.length - 1]; S('melange'); dire('La pioche est vide : on remélange.'); await Promise.all([0, 1, 2, 3, 4].map(k => pause(k * 50).then(() => vol(dos(), ici.tas(k * 14), ici.pioche(), ms(300), { arc: 20 })))); V.tas = top ? [top] : []; V.pioche += e.n; T.pile(); },
  async fin(e) {
    const V = T.V, P = T.P, m = P.moi, camp = i => P.S.o.eq ? i % 2 === e.g % 2 : i === e.g, ga = camp(m); V.montre = true; V.tour = null; V.att = 0; V.bombe = null; V.aveugle = false; if (e.m) V.M = e.m.map(x => [...x]); $('#lune').classList.remove('on'); SON.lune(false); T.couleur(); T.sieges(); T.rafraichir(); for (let i = 0; i < V.n; i++) mine(i, camp(i) ? 'joie' : 'triste', 0);
    S(ga ? 'gagne' : 'perd'); annonce(ga ? (e.match ? 'Victoire !' : 'Manche gagnée !') : P.S.o.eq ? 'Manche perdue' : `${nomDe(e.g)} l’emporte`, ga ? 'gros or' : 'gros'); dire(e.pq === 'dernier' ? tu(e.g, 'Dernier debout. La manche est à toi.', 'est le dernier debout.') : e.pq === 'minuit' ? tu(e.g, 'Minuit : ta main est la plus légère.', 'a la main la plus légère.') : tu(e.g, 'Plus une carte en main !', 'n’a plus une carte.')); if (ga) E.pluieConfettis(e.match ? 1.4 : .7); else { const p = ici.tete(e.g); E.eclat(p.x, p.y, 'or', { n: 1.5 }); }
    vibre(ga ? [40, 40, 40, 40, 120] : 80); const b = P.S.J.map((p, i) => i).filter(i => P.S.J[i].bot && i !== m); setTimeout(() => { if (!T.P || !b.length) return; if (P.S.J[e.g].bot) parle(e.g, 'gagne', null, 1, 1); else parle(b[Math.floor(Math.random() * b.length)], 'perd', null, 1, 1); }, 500); await pause(2100); P.finManche?.(e);
  }
};
/* petites marques posées sur un joueur */
function marque(i, ic) { const p = ici.tete(i), d = document.createElement('div'); d.className = 'marque'; d.innerHTML = CARTES.icone(ic); d.style.left = p.x + 'px'; d.style.top = p.y + 'px'; $('#jeu').append(d); setTimeout(() => d.remove(), 900); }
function bombeA(j) { const b = $('#bombe'); if (!T.V.bombe) return; const G = T.G; if (moiJe(j)) { b.style.left = G.W / 2 + 'px'; b.style.top = G.yDire - 14 + 'px'; } else { b.style.left = G.S[j].x + G.sw * .42 + 'px'; b.style.top = G.S[j].y + G.sw * .62 + 'px'; } }
const gelMoi = () => $('#jeu').classList.toggle('moigele', T.V.gel[moi()] > 0), grenMoi = () => { const g = T.V.gren[moi()] > 0, p = $('#pouv .pf'); $('#jeu').classList.toggle('moigren', g); if (p) p.outerHTML = PERSOS.portrait(g ? 'grenouille' : T.P.S.J[moi()].av); };
T.gelMoi = gelMoi; T.grenMoi = grenMoi; T.bombeA = bombeA; T.vol = vol; T.secoue = secoue;
})();
