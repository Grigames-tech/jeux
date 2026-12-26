// l'image du lien partagé : quatre potes dans le couloir, sans interface
const { ouvre, attends, clic, jusque } = require('./jeu.js'), V = require('path').join(__dirname, 'photos/');
(async () => {
  const J = await ouvre(4, { grand: [0], taille: [1200, 630], dpr: 2 }), [A, B, C, D] = J; await Promise.all(J.map(j => j.pret()));
  for (const j of J) await clic(j, 'couloir'); await attends(1200); for (const j of [B, C, D]) await clic(j, 'd-cote'); await attends(900); await clic(B, 'd-loups'); await clic(C, 'd-loups'); await clic(D, 'd-sortilege'); await clic(A, 'd-cote'); await attends(2500);
  await clic(A, 'd-loups'); await jusque(A, () => !!document.getElementById('entrer')); await attends(1200); await clic(A, 'reculer'); await jusque(A, () => !document.getElementById('reculer')); await attends(1400); await clic(D, 'reculer'); await attends(900);
  await A.p.evaluate(() => { const s = document.createElement('style'); s.textContent = '#poignee,#avis,#coupure{display:none!important}'; document.head.append(s); }); await A.js(() => { const s = document.createElement('style'); s.textContent = 'body *:not(canvas):not(:has(canvas)){visibility:hidden!important}'; document.head.append(s); }); await attends(600);
  await A.photo(V + 'og-fond.png'); console.log(J.dt()); await J.b.close(); process.exit();
})().catch(e => { console.error(e); process.exit(1); });
