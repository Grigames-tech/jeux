// Le coin en haut à droite : le son (tout le jeu, ou la musique seule) et le plein écran.
window.K7 = window.K7 || {};
(() => {
  const K7 = window.K7, UI = K7.ui, S = K7.sons, { $ } = K7, D = document, page = D.documentElement;

  // ---------- Plein écran ----------
  // Les vieux Safari ont leurs propres noms. Là où l'appareil l'interdit (souvent sur iPhone), le bouton ne s'affiche pas.
  const demander = page.requestFullscreen || page.webkitRequestFullscreen, lever = D.exitFullscreen || D.webkitExitFullscreen;
  const refus = () => UI.alerte('Le plein écran est bloqué ici. Ouvre le jeu dans ton navigateur pour l’avoir.', 6);
  const P = K7.plein = {
    dispo: !!demander && !!(D.fullscreenEnabled || D.webkitFullscreenEnabled),
    get actif() { return !!(D.fullscreenElement || D.webkitFullscreenElement); },
    async entrer() { try { await demander.call(page, { navigationUI: 'hide' }); } catch { refus(); } },
    async sortir() { try { if (P.actif) await lever.call(D); } catch { /* déjà sorti */ } },
    basculer() { if (P.actif) P.sortir(); else P.entrer(); },
    surChange: f => ['fullscreenchange', 'webkitfullscreenchange'].forEach(n => D.addEventListener(n, f))
  };
  function majPlein() { const b = $('#b-plein'), t = P.actif ? 'Quitter le plein écran' : 'Passer en plein écran'; b.replaceChildren(UI.icone(P.actif ? 'reduire' : 'agrandir')); b.setAttribute('aria-label', t); b.title = t + ' (F)'; }

  // ---------- Son ----------
  const avant = { jeu: S.niveau('jeu') || .6, musique: S.niveau('musique') || .6 }; // où revenir quand on remet le son après l'avoir descendu à zéro
  const muet = n => n === 'jeu' ? !S.actif : !S.niveau(n);
  function regler(n, v) { S.regler(n, v); if (n === 'jeu' && v > 0) S.couper(false); majSon(); }
  function couper(n) {
    const m = muet(n), v = S.niveau(n); if (v) avant[n] = v;
    if (n === 'musique') S.regler(n, m ? avant[n] : 0); else { if (m && !v) S.regler(n, avant[n]); S.couper(!m); }
    majSon();
  }
  function majSon() {
    $('#b-son').replaceChildren(UI.icone(muet('jeu') ? 'muet' : S.niveau('jeu') < .5 ? 'bas' : 'son')); if (muet('jeu')) K7.voix.taire();
    D.querySelectorAll('.fader').forEach(f => {
      const n = f.dataset.son, m = muet(n), v = Math.round(S.niveau(n) * 100), [b, , o, c] = f.children, jeu = n === 'jeu'; f.classList.toggle('coupe', m);
      b.replaceChildren(UI.icone(jeu ? (m ? 'muet' : 'son') : m ? 'sansNote' : 'note')); b.setAttribute('aria-label', (m ? 'Remettre ' : 'Couper ') + (jeu ? 'le son' : 'la musique'));
      o.textContent = m ? 'coupé' + (jeu ? '' : 'e') : v + '\u00a0%'; c.value = v; c.style.setProperty('--v', v / 100); c.setAttribute('aria-valuetext', o.textContent);
    });
  }
  function ouvrir(v) { $('#volume').hidden = !v; $('#b-son').setAttribute('aria-expanded', v); if (v) { $('#quitter').hidden = true; $('#s-jeu').focus({ preventScroll: true }); } }

  const rendre = ev => { if (ev.detail) ev.currentTarget.blur(); }; // après un clic de souris, Entrée et Espace reviennent au jeu
  const ecrit = e => !!e.matches?.('textarea, input:not([type=range], [type=checkbox], [type=radio])');
  UI.coin = () => {
    page.classList.toggle('sans-plein', !P.dispo); $('#b-plein').hidden = !P.dispo; $('#b-plein').addEventListener('click', ev => { P.basculer(); rendre(ev); }); P.surChange(majPlein); D.addEventListener('webkitfullscreenerror', refus); majPlein();
    $('#b-son').addEventListener('click', ev => { S.reveiller(); ouvrir($('#volume').hidden); if ($('#volume').hidden) rendre(ev); });
    D.querySelectorAll('.fader').forEach(f => {
      const n = f.dataset.son, [b, , , c] = f.children; b.addEventListener('click', () => couper(n));
      c.addEventListener('input', () => regler(n, c.value / 100)); c.addEventListener('change', () => { avant[n] = c.value / 100 || avant[n]; if (n === 'jeu') S.jouer('pop'); }); // un petit bruit pour juger du volume
    });
    majSon();
    // toucher à côté referme le réglage, sans lancer de tomate ni passer la situation
    D.addEventListener('pointerdown', ev => { if ($('#volume').hidden || ev.target.closest('#volume, #b-son')) return; ouvrir(false); if (ev.target === $('#scene')) ev.stopPropagation(); }, true);
    addEventListener('keydown', ev => {
      if (ev.key === 'Escape' && !$('#volume').hidden) { ouvrir(false); $('#b-son').focus(); return ev.stopImmediatePropagation(); }
      if (ev.repeat || ev.ctrlKey || ev.metaKey || ev.altKey || ecrit(ev.target)) return; const k = ev.key.toLowerCase();
      if (k === 'm') couper('jeu'); else if (k === 'f' && P.dispo) P.basculer(); else return; ev.preventDefault();
    });
    $('#b-quitter').addEventListener('click', () => ouvrir(false));
  };
})();
