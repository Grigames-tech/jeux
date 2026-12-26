// Charge three.js (la copie livrée avec le jeu), puis les fichiers du jeu dans l'ordre. location.search : le numéro de version donné par la salle.
window.K7 = window.K7 || {};
(() => {
  const K7 = window.K7, $ = s => document.querySelector(s);
  const TROIS = ['js/three.min.js'];
  const FICHIERS = ['util', 'sons', 'outils3d', 'personnages', 'tele', 'club', 'salon', 'contenu', 'situations', 'cassettes', 'lancers', 'podium', 'coffre', 'pack', 'banque', 'moteur', 'reseau', 'partage', 'juge', 'interface', 'coin', 'lobby', 'jeu'];
  const script = src => new Promise((ok, non) => { const s = document.createElement('script'); s.src = src; s.async = false; s.onload = ok; s.onerror = () => { s.remove(); non(new Error('introuvable : ' + src)); }; document.head.append(s); });

  // Un souci : on le dit clairement, avec un bouton pour recommencer
  K7.panne = texte => { const c = $('#charge'); c.hidden = false; c.classList.remove('parti'); c.classList.add('panne'); $('#charge-texte').textContent = texte; $('#charge-encore').hidden = false; };
  $('#charge-encore').addEventListener('click', () => location.reload());

  (async () => {
    const c = document.createElement('canvas'), gl = c.getContext('webgl2') || c.getContext('webgl'); gl?.getExtension('WEBGL_lose_context')?.loseContext(); if (!gl) return K7.panne('Ce navigateur n’affiche pas la 3D. Essaie avec Chrome, Firefox ou Safari à jour.');
    for (const u of TROIS) { if (window.THREE) break; try { await script(u); } catch (e) { console.warn(e.message); } }
    if (!window.THREE) return K7.panne('Le moteur 3D n’a pas pu se charger. Vérifie ta connexion.');
    try { await Promise.all(FICHIERS.map(f => script(`js/${f}.js${location.search}`))); await K7.demarrer(); } catch (e) { console.error(e); K7.panne('Le jeu n’a pas démarré. Recharge la page.'); }
  })();
})();
