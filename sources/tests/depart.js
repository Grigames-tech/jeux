// la première personne s'en va par la porte en pleine partie : que voit l'autre ? node depart.js <jeu>
const { ouvre, attends, jusque } = require('./jeu.js'), V = require('path').join(__dirname, 'photos/'), [, , jeu] = process.argv, fs = require('fs');
const bouton = (j, t) => j.js(t => { const R = new RegExp(t, 'i'), e = [...document.querySelectorAll('button,[data-a]')].find(e => e.getClientRects().length && !e.disabled && (R.test(e.innerText.replace(/\s+/g, ' ').trim()) || R.test(e.id))); if (!e) return 'pas de ' + t + ' : ' + [...document.querySelectorAll('button')].filter(e => e.getClientRects().length).map(e => e.innerText.trim().replace(/\s+/g, ' ')).filter(Boolean).slice(0, 14).join(' / '); e.click(); return 'ok ' + e.innerText.trim().replace(/\s+/g, ' ').slice(0, 30); }, t);
const dit = (j, n = 420) => j.js(n => document.body.innerText.replace(/\s+/g, ' ').slice(0, n), n).catch(e => e.message.slice(0, 80));
const SC = {
  noir: async ([A, B]) => { await attends(1500); for (const j of [A, B]) console.log(j.nom, await bouton(j, 'Je suis prêt')); await attends(6500); },
  cassette: async ([A, B]) => { await attends(1500); console.log(await bouton(A, 'Lancer la partie')); await attends(6000); },
  sortilege: async ([A, B]) => { await attends(1200); await bouton(A, 'amis'); await attends(900); console.log('A', await bouton(A, 'Ouvrir une table')); await attends(900); await bouton(B, 'amis'); await attends(1200); console.log('B', await dit(B, 200)); console.log('B', await bouton(B, "s.asseoir|rejoindre|s.installer|entrer")); await attends(1500); console.log('A', await dit(A, 300)); console.log('A lance', await bouton(A, 'lancer|commencer|distribuer|c.est parti|jouer')); await attends(7000); }
};
(async () => {
  const leger = ['noir', 'sortilege'].includes(jeu), J = await ouvre(2, { jeu, taille: [760, 430], tout3d: !leger, leger: true }), [A, B] = J; await Promise.all(J.map(j => j.pret())); await attends(1500); const L = console.log, s = SC[jeu] || (async J => { console.log = () => { }; await require(`./sc-${jeu}.js`)(J, V); console.log = L; }); await s(J);
  console.log('EN PARTIE | A', await dit(A, 200), '\n   | B', await dit(B, 200)); await A.p.evaluate(() => SALLE.aller('duel', { quandMeme: true })); const t0 = Date.now();
  for (const t of [900, 2500, 9000]) { await attends(t); console.log('+' + Math.round((Date.now() - t0) / 1000) + ' s B', await dit(B, 330), '  [salle :', await B.p.evaluate(() => { const e = document.getElementById('avis'); return e && !e.hidden ? e.innerText.replace(/\s+/g, ' ') : '-'; }) + ']'); } await B.photo(V + `part-${jeu}.png`); console.log(await B.salle());
  console.log(J.dt(), J.erreurs().split('\n').filter(l => !/WebGL|closed before|three-128|api\.init|at boot|deprecated/.test(l)).join('\n')); await J.b.close(); process.exit();
})().catch(e => { console.error(e); process.exit(1); });
