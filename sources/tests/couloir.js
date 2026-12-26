const { ouvre, attends, clic, dit, jusque } = require('./jeu.js'), V = require('path').join(__dirname, 'photos/');
const pret = () => !!document.getElementById('launch') && !document.getElementById('launch').disabled, cl = P => P.js(() => document.body.className);
(async () => {
  const J = await ouvre(3, { grand: process.argv[2] === '3d' ? [0] : [] }), [A, B, C] = J; await Promise.all(J.map(j => j.pret())); console.log('trois pages prêtes en', J.dt(), 'ms');
  for (const j of J) await clic(j, 'couloir'); await attends(1500); console.log('salon :', await A.salle());
  await clic(C, 'd-cote'); await clic(B, 'd-bet'); console.log('Camille voit Sacha devant La Mise en', await jusque(A, () => !!document.getElementById('suivre'))); await A.photo(V + 'd2-trois.png'); console.log('Camille lit :', (await dit(A)).slice(-200)); console.log('elle suit', await clic(A, 'suivre'));
  console.log('duo formé en', await jusque(A, pret), await jusque(B, pret)); await attends(700); await A.photo(V + 'd2-porte.png'); console.log('Camille :', await dit(A, 420)); console.log('Sacha :', await dit(B, 420)); console.log('Noa :', (await dit(C)).slice(-240));
  console.log('prête', await clic(A, 'launch')); await attends(400); console.log('Sacha lit :', await B.js(() => document.getElementById('launch').innerText)); console.log(await clic(B, 'launch')); await attends(1500); await A.photo(V + 'd2-entre.png');
  console.log('plateau en', await jusque(A, () => document.body.className === 'p-gen' || document.body.className === 'p-intro'), await jusque(B, () => /p-gen|p-intro/.test(document.body.className)), '|', await A.salle()); await attends(500); console.log('Noa lit :', (await dit(C)).slice(-240));
  console.log('Camille quitte', await clic(A, 'quit')); await attends(300); console.log(await clic(A, 'bye')); console.log('Camille au couloir en', await jusque(A, () => document.body.className === 'p-lobby'), ', Sacha en', await jusque(B, () => document.body.className === 'p-lobby'), await B.js(() => document.getElementById('toast').textContent)); await attends(900); console.log(await A.salle(), '| reformés devant la porte :', await jusque(A, pret, null, 5000)); await A.photo(V + 'd2-retour.png');
  console.log(J.dt(), 'ms\n' + J.erreurs()); await J.b.close();
})().catch(e => { console.error(e); process.exit(1); });
