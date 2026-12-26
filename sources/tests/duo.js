// un jeu 3D à deux, petite taille : node duo.js <jeu> [scénario js chez A puis chez B, séparés par ||] ; photos V/duo-<jeu>-1.png et -2.png
const { ouvre, attends } = require('./jeu.js'), V = require('path').join(__dirname, 'photos/'), [, , jeu, att = 6000, n = 2] = process.argv, fs = require('fs');
(async () => {
  const J = await ouvre(+n, { jeu, taille: [760, 430], tout3d: true, leger: true }); await Promise.all(J.map(j => j.pret())); console.log(jeu, 'ouvert', J.dt()); await attends(+att); const sc = fs.existsSync(`sc-${jeu}.js`) ? require(`./sc-${jeu}.js`) : null; if (sc) await sc(J, V); await Promise.all(J.map((j, i) => j.photo(`${V}duo-${jeu}-${i + 1}.png`))); console.log(await J[0].salle()); console.log(J.erreurs()); await J.b.close(); process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
