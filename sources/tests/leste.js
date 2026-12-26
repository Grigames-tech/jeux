// Cassette-toi à plusieurs, en pages légères (petite image, peu d'images par seconde) : assez pour suivre une partie entière.
// Les appareils se branchent directement entre eux, comme en vrai ; on peut ralentir, couper ou supprimer ces liaisons.
//   frein : octets par seconde et par liaison     sansRtc : ['Noa'] ne sait pas se brancher     coupes : [['Camille', 'Noa']] n'arrivent pas à se joindre
const { chromium } = require('playwright'), lance = chromium.launch.bind(chromium);
chromium.launch = o => lance({ ...o, args: o.args.map(a => a.startsWith('--disable-features=') ? a + ',WebRtcHideLocalIpsWithMdns' : a) });
const jeu = require('./jeu.js'), attends = exports.attends = jeu.attends;
const dedans = ([pas, frein, sansRtc, coupes]) => {
  window.__ICE = []; if (!/\/cassette\//.test(location.pathname)) return; window.K7 = { qualiteFixe: .25 }; const raf = window.requestAnimationFrame.bind(window); window.requestAnimationFrame = f => setTimeout(() => raf(f), pas);
  const nom = () => { try { return JSON.parse(localStorage.getItem('gd:profil') || parent.localStorage.getItem('gd:profil')).nom; } catch { return ''; } }, moi = nom(); if (sansRtc.includes(moi)) window.RTCPeerConnection = undefined;
  if (frein && window.RTCDataChannel) {
    const P = RTCDataChannel.prototype, send = P.send, d = Object.getOwnPropertyDescriptor(P, 'bufferedAmount');
    P.send = function (m) { const q = this.__q ||= { l: [], n: 0, d: 0 }, t = typeof m === 'string' ? m.length : m.byteLength; q.l.push([m, t]); q.n += t; q.h ||= setInterval(() => { if (this.readyState !== 'open') return clearInterval(q.h); q.d = Math.min(q.d + frein / 20, frein / 4); const av = q.n; while (q.l.length && q.d > 0) { const [m, t] = q.l.shift(); q.n -= t; q.d -= t; send.call(this, m); } if (av > this.bufferedAmountLowThreshold && q.n <= this.bufferedAmountLowThreshold) this.onbufferedamountlow?.(); }, 50); };
    Object.defineProperty(P, 'bufferedAmount', { configurable: true, get() { return (this.__q?.n || 0) + d.get.call(this); } });
  }
  const eux = coupes.filter(c => c.includes(moi)).map(c => c.find(x => x !== moi)); if (!eux.length) return; let c = null;
  Object.defineProperty(window, 'claude', { configurable: true, get: () => c, set(v) { c = { ...v, use: n => v.use(n).then(r => { if (n !== 'room' || !r) return r; const sourd = p => eux.includes(r.peers().find(x => x.peer === p)?.presence?.n); return { ...r, emit: (t, d) => t === 'rtc' && sourd(d.a) ? Promise.resolve() : r.emit(t, d) }; }) }; } });
};
exports.ouvre = async (n, o = {}) => { const J = await jeu.ouvre(n, { jeu: 'cassette', taille: [640, 420], ...o, init: [dedans, [o.pas || 120, o.frein || 0, o.sansRtc || [], o.coupes || []]] }); await Promise.all(J.map(exports.pret)); return J; };
exports.pret = P => P.pret().then(() => P.js(() => new Promise(r => { const f = () => window.K7?.jeu && K7.banque.etat !== 'attente' ? r() : setTimeout(f, 150); f(); })));
// ajoute des fichiers par le vrai bouton de la Vidéothèque et rend le compte affiché
exports.importe = async (P, l) => { await P.js(() => { document.querySelector('#l-video').click(); document.querySelector('#v-etat').textContent = ''; }); await (await P.cadre().$('#v-fichier')).setInputFiles(l); await P.js(() => new Promise(r => { const g = () => !document.querySelector('#v-depot').classList.contains('occupe') ? r() : setTimeout(g, 60); setTimeout(g, 200); })); const t = await P.js(() => document.querySelector('#v-etat').innerText.replace(/\n/g, ' / ')); await P.js(() => document.querySelector('#videotheque .fermer').click()); return t; };
exports.etat = J => Promise.all(J.map(j => j.js(() => { const B = K7.banque, P = K7.partage; return { nom: K7.ui.moi.nom, miens: B.miens.size, recus: B.recus.size, jouables: B.memes().length, branche: [...P.liens.values()].filter(l => l.ouvert).length }; })));
// chacun prend une cassette et vote au hasard ; chaque(phases) à chaque tour ; s'arrête quand fin(phases) est vrai. Rend ce que chacun a vu à la télé
exports.joue = async (J, { duree = 60000, fin = () => false, chaque = () => { } } = {}) => {
  const t0 = Date.now(), vu = J.map(() => new Map()); let dit = '';
  while (Date.now() - t0 < duree) {
    const e = await Promise.all(J.map(j => j.parti ? null : j.js(() => { const e = K7.jeu.partie?.e; if (!e) return { ph: document.body.dataset.ecran }; const B = K7.banque, m = e.k >= 0 && e.d[e.k] ? B.media(e.d[e.k].m) : null, main = Object.values(e.h).flat(); return { ph: e.ph, m: e.m, k: e.k, la: main.filter(B.aPortee).length + '/' + main.length, demos: main.filter(x => /^demo-/.test(x)).length, tele: m && { t: m.titre, etat: m.erreur ? 'perdue' : m.video ? (m.video.paused ? 'prête' : 'jouée') : m.image ? 'jouée' : 'en route' } }; }).catch(() => null)));
    e.forEach((x, i) => { if (x?.tele) { const cle = x.m + '.' + (x.k + 1) + ' ' + x.tele.t, av = vu[i].get(cle); if (av !== 'jouée') vu[i].set(cle, x.tele.etat); } }); const x = e.map((x, i) => x ? `${J[i].nom} ${x.ph}${x.m ? ' ' + x.m : ''}${x.k >= 0 ? '.' + (x.k + 1) : ''}` : '').filter(Boolean).join(', '); const z = x + ' | ' + e.map(x => x ? (x.la || '') + (x.tele ? ' ' + x.tele.etat : '') : '').join(' | '); if (z !== dit) { dit = z; if (process.env.BAVARD) console.log(String(Date.now() - t0).padStart(6), z); }
    await chaque(e.map(x => x || { ph: 'parti' })); if (fin(e.filter(Boolean))) break;
    await Promise.all(J.map(j => j.parti ? 0 : j.js(() => { const p = K7.jeu.partie, e = p?.e, ph = K7.jeu.phase, main = K7.jeu.main; if (!e) return; if (e.ph === 'choix' && main.active && main.cartes.length && !window.__attend) { window.__attend = 1; for (let k = Math.floor(Math.random() * main.cartes.length); k >= 0; k--) ph.touche('ArrowRight'); setTimeout(() => { window.__attend = 0; ph.touche('Enter'); }, 800); } if (e.ph === 'vote') { const b = [...document.querySelectorAll('#votes .numero:not([disabled])')], v = document.querySelector('#v-valider'); if (v && !v.disabled) v.click(); else b[Math.floor(Math.random() * b.length)]?.click(); } if (e.ph === 'resultat' && p.hote) document.querySelector('#r-suite')?.click(); }).catch(() => { }))); await attends(400);
  }
  return vu;
};
exports.soucis = J => [...new Set(J.flatMap(j => j.err))].filter(l => !/build\/three|KHR_parallel/.test(l));
