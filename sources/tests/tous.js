// chaque jeu s'ouvre sans erreur ni fichier manquant : node tous.js [jeu jeu…]   (GD_URL=<adresse du site>)
const { ouvre, attends } = require('./jeu.js'), V = require('path').join(__dirname, 'photos/');
(async () => {
  const L = process.argv.slice(2).length ? process.argv.slice(2) : ['duel', 'magnat', 'sortilege', 'loups', 'cassette', 'bouge', 'train', 'seance', 'noir']; let mal = 0;
  for (const jeu of L) { const J = await ouvre(1, { jeu: jeu === 'duel' ? '' : jeu, taille: [960, 540], tout3d: true, leger: true }), A = J[0]; let n = 0; A.p.on('response', () => n++); await A.pret(); await attends(jeu === 'seance' || jeu === 'loups' ? 5000 : 2500);
    const e = J.erreurs().split('\n').filter(l => !/closed before|aucune erreur|GPU|GL Driver|deprecated with r150|KHR_parallel/.test(l)), t = await A.js(() => document.body.innerText.replace(/\s+/g, ' ').trim().slice(0, 90)); if (e.length) mal++; console.log(jeu.padEnd(10), J.dt(), 'ms |', await A.js(() => location.search), '|', t, e.length ? '\n   ' + e.join('\n   ') : ''); await A.photo(V + `tous-${jeu}.png`); await J.b.close(); }
  console.log(mal ? mal + ' jeu(x) en défaut' : 'tout s’ouvre'); process.exit(mal);
})().catch(e => { console.error(e.message.slice(0, 500)); process.exit(1); });
