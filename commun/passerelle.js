/* Le Grand Duel — la passerelle entre un jeu et la salle.
   Se charge en premier dans chaque jeu, juste après canal.js :  <script src="../commun/passerelle.js" data-jeu="sortilege"></script>
   Elle donne au jeu le salon en ligne (window.claude.use('room')), lui passe le pseudo choisi dans la loge, range ses sauvegardes
   à part de celles des autres jeux, et fait passer le plein écran par la salle pour qu'il tienne d'un jeu à l'autre. */
(function () {
  'use strict';
  const jeu = document.currentScript.dataset.jeu; let S = null;
  try { S = window.parent !== window && parent.SALLE || null; } catch { }
  if (!S) { location.replace('../' + (/^#[A-Z0-9]{6}$/i.test(location.hash) ? location.hash : '#') + '/' + jeu); window.SALLE = null; return; } // page ouverte seule : on passe par l'entrée
  window.SALLE = S;

  /* ---------- les sauvegardes : tous les jeux partagent la même adresse, chacun a donc son tiroir ---------- */
  for (const zone of ['localStorage', 'sessionStorage']) {
    let V = null; try { V = window[zone]; } catch { } if (!V) continue; const pre = jeu + ':', cles = () => Object.keys(V).filter(k => k.startsWith(pre)).map(k => k.slice(pre.length));
    const B = {
      getItem: k => V.getItem(pre + k), setItem: (k, v) => V.setItem(pre + k, v), removeItem: k => V.removeItem(pre + k),
      clear: () => cles().forEach(k => V.removeItem(pre + k)), key: n => cles()[n] ?? null, get length() { return cles().length; }
    };
    try { Object.defineProperty(window, zone, { configurable: true, value: B }); } catch { }
  }

  /* ---------- le pseudo : celui de la loge, sauf si on en a choisi un autre dans ce jeu ---------- */
  const lis = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, mets = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { } }, dans = (k, c) => ({ lis: () => lis(k)?.[c], mets: n => mets(k, { ...(lis(k) || {}), [c]: n }) }), seul = k => ({ lis: () => lis(k), mets: n => mets(k, n) });
  const NOM = {
    sortilege: [dans('sortilege-profil', 'nom'), 14], noir: [seul('21noir.pseudo'), 16], train: [dans('train.opt', 'nom'), 14], cassette: [seul('k7.nom'), 14], bouge: [{ lis: () => lis('bp-moi')?.n, mets: n => { const m = lis('bp-moi'); if (m?.l) mets('bp-moi', { ...m, n }); } }, 16], seance: [dans('eclipse.moi', 'n'), 14],
    loups: [{ lis: () => { try { return localStorage.getItem('brumeval-nom'); } catch { return null; } }, mets: n => { try { localStorage.setItem('brumeval-nom', n); } catch { } } }, 18]
  }[jeu], nom = String(S.moi().nom || '').trim();
  if (NOM && nom) { const [b, n] = NOM, a = b.lis(), d = lis('salle-nom'), v = nom.slice(0, n).trim(); if (!a || a === d) { if (a !== v) b.mets(v); mets('salle-nom', v); } }

  /* ---------- le salon en ligne ---------- */
  const canaux = new Set(), ouvre = n => { const c = new GD.Canal(h => S.canal(n, h), n); canaux.add(c); return c; };
  let salle = null; const enLigne = () => new Promise(ok => { let stop = null, fini = false; const f = e => { if (fini || (e !== 'ok' && e !== 'ko')) return; fini = true; stop?.(); ok(e === 'ok' ? (salle = salle || ouvre(jeu).salle) : null); }; stop = S.surEtat(f); if (fini) stop(); });
  window.GD_ou = peer => { const l = String(peer).split('-')[0], g = l && S.gens().find(g => g.peer.split('-')[0] === l); return g && g.lieu !== jeu ? S.ouEst(g).replace(/^./, c => c.toLowerCase()) : ''; }; // « dans le couloir », « en jeu : Magnat », ou rien s'il est ici
  const telecharge = { save: ({ filename, data }) => { try { const u = URL.createObjectURL(data instanceof Blob ? data : new Blob([data])), a = document.createElement('a'); a.href = u; a.download = filename || 'image.png'; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 30e3); return Promise.resolve(); } catch (e) { return Promise.reject(e); } } };
  const donne = { room: enLigne, downloads: async () => telecharge };
  if (jeu !== 'loups') window.claude = { use: n => Promise.resolve(donne[n] ? donne[n]() : null) }; // Les Loups de Brumeval savent déjà jouer en ligne tout seuls : ils ne demandent que le salon

  /* ---------- la salle ferme le jeu, ou la page s'en va : le jeu dit d'abord au revoir (ce qu'il fait à « pagehide »), puis sa salle ferme ---------- */
  const adieux = new Set(), ajoute = window.addEventListener, auRevoir = e => { for (const f of adieux) try { f.call ? f.call(window, e) : f.handleEvent(e); } catch (x) { console.error(x); } };
  const quitte = window.GD_quitte = () => { if (!canaux.size && !salle) return; auRevoir(new Event('pagehide')); for (const c of canaux) c.leave(); canaux.clear(); salle = null; };
  addEventListener('pagehide', e => { if (e.persisted) auRevoir(e); else quitte(); });
  window.addEventListener = function (t, f, o) { if (t === 'pagehide' && f) adieux.add(f); else return ajoute.call(this || window, t, f, o); };

  /* ---------- le plein écran est celui de toute la salle ---------- */
  const D = document, H = D.documentElement, haut = () => parent.document, plein = () => { try { return !!(haut().fullscreenElement || haut().webkitFullscreenElement); } catch { return false; } };
  const entre = () => S.plein(true), sort = () => S.plein(false);
  for (const n of ['requestFullscreen', 'webkitRequestFullscreen']) if (n in H) try { H[n] = entre; Object.defineProperty(HTMLBodyElement.prototype, n, { configurable: true, value: entre }); } catch { }
  for (const n of ['exitFullscreen', 'webkitExitFullscreen']) if (n in D) try { D[n] = sort; } catch { }
  for (const n of ['fullscreenElement', 'webkitFullscreenElement']) if (n in D) try { Object.defineProperty(D, n, { configurable: true, get: () => plein() ? H : null }); } catch { }
  window.GD_plein = () => { for (const n of ['fullscreenchange', 'webkitfullscreenchange']) if ('on' + n in D) D.dispatchEvent(new Event(n)); };

  /* ---------- « Inviter » : le bouton des jeux ouvre l'invitation de la salle ---------- */
  const element = (n, f) => { if (!customElements.get(n)) customElements.define(n, class extends HTMLElement { connectedCallback() { f(this); } }); };
  element('claude-share', e => {
    e.hidden = false; if (e.dataset.pret) return; e.dataset.pret = 1;
    const vide = () => { if (!e.isConnected || e.children.length || e.textContent.trim()) return; const b = D.createElement('button'); b.type = 'button'; b.textContent = 'Inviter'; e.append(b); }; D.readyState === 'loading' ? addEventListener('DOMContentLoaded', vide) : setTimeout(vide, 0);
    e.addEventListener('click', v => { v.preventDefault(); S.inviter(); });
  });
  element('claude-header', () => { }); element('claude-people', () => { });
  // la page appartient au jeu : un doigt posé dans le jeu referme le tiroir de la salle
  addEventListener('pointerdown', () => { try { S.touche(); } catch { } }, true);
})();
