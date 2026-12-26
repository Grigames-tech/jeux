// recharger en pleine partie télé : l'invité, puis l'hôte, puis quitter et reprendre — node recharge.js [map|bet|top]
const { ouvre, attends, clic, dit, jusque } = require('./jeu.js'), m = process.argv[2] || 'map', cl = P => P.js(() => document.body.className).catch(() => '?');
(async () => {
  const J = await ouvre(2, { grand: [] }), [A, B] = J; await Promise.all(J.map(j => j.pret())); for (const j of J) await clic(j, 'couloir'); await attends(700); for (const j of J) await clic(j, 'd-' + m); const ok = () => { const b = document.getElementById('launch'); return !!b && !b.disabled; }; await jusque(A, ok); await jusque(B, ok); await clic(A, 'launch'); await clic(B, 'launch');
  const jeu = P => jusque(P, () => !/p-(home|lobby|entre|gen)/.test(document.body.className), null, 15000); console.log('en jeu', await jeu(A), await jeu(B), '|', await cl(A), await cl(B)); for (const j of J) await clic(j, 'ready'); await attends(3500); console.log('avant :', await cl(A), await cl(B), '|', (await dit(A, 160)));
  const re = async (P, n) => { const t = Date.now(); await P.p.reload(); await P.p.waitForFunction(() => window.SALLE?.etat === 'ok', null, { timeout: 20000 }); await P.pret(); const d = await jusque(P, () => !/p-(home|lobby|entre)/.test(document.body.className), null, 9000); console.log(n, 'recharge : de retour en', Date.now() - t, d, '|', await cl(P), await P.salle()); };
  await re(B, 'Sacha (invité)'); await attends(1500); console.log('Camille voit :', await cl(A), (await dit(A, 200))); console.log('Sacha voit :', (await dit(B, 200)));
  await re(A, 'Camille (hôte)'); await attends(1500); console.log('Camille :', await cl(A), (await dit(A, 200))); console.log('Sacha :', await cl(B), (await dit(B, 200)));
  for (let i = 0; i < 3; i++) { const c = await cl(A), d = await jusque(A, c => document.body.className !== c, c, 26000); await attends(450); console.log('la partie avance :', c, '→', await cl(A), '/', await cl(B), d); }
  console.log('salon', await A.salle(), '||', await B.salle());
  console.log(J.dt(), J.erreurs().split('\n').filter(l => !/WebGL|3D indis|three-128|api\.init|at boot|closed before/.test(l)).join('\n')); await J.b.close(); process.exit();
})().catch(e => { console.error(e); process.exit(1); });
