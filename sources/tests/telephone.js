// un grand jeu ouvert depuis la salle, au téléphone, debout puis couché : node telephone.js <jeu> [étape js]
const { ouvre, attends } = require('./jeu.js'), V = require('path').join(__dirname, 'photos/'), [, , jeu, et = ''] = process.argv;
(async () => {
  const J = await ouvre(1, { jeu, taille: [390, 760], tout3d: true, dpr: 1 }), A = J[0]; await A.pret(); await attends(2600);
  if (et) { console.log('→', String(await A.js(new Function('return (' + et + ')')).catch(e => e.message)).slice(0, 200)); await attends(1800); }
  await A.photo(V + `t-${jeu}-1.png`); await A.p.setViewportSize({ width: 812, height: 375 }); await attends(1500); await A.photo(V + `t-${jeu}-2.png`);
  const m = await A.js(() => { const s = document.scrollingElement; return `${innerWidth}×${innerHeight}, page ${s.scrollWidth}×${s.scrollHeight}`; }), q = await A.p.evaluate(() => { const r = document.getElementById('poignee').getBoundingClientRect(); return `poignée ${Math.round(r.top)}-${Math.round(r.bottom)}`; });
  console.log(jeu, J.dt(), m, q, J.erreurs().slice(0, 300)); await J.b.close(); process.exit();
})().catch(e => { console.error(jeu, e.message.slice(0, 300)); process.exit(1); });
