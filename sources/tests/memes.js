// Cassette-toi : les memes de chacun. Rangés sur l'appareil, puis envoyés directement aux autres pendant la partie.
//   node memes.js               trois joueurs, un seul apporte des memes : tout le monde doit voir chaque cassette
//   node memes.js coffre        un appareil : ajouter, recharger, tout mettre dans un fichier, tout retirer, le reprendre
//   node memes.js seul          quelqu'un qu'on ne peut pas joindre directement : la partie se joue avec les démos
//   node memes.js voisin        deux joueurs qui ne se joignent pas, mais qu'un troisième relie
//   node memes.js part          celui qui apporte les memes s'en va en pleine partie
//   BAVARD=1 pour suivre la partie. Les memes d'essai sont ceux de démo, ajoutés comme si c'étaient les miens.
const { ouvre, attends, pret, importe, etat, joue, soucis } = require('./leste.js'), fs = require('fs'), path = require('path'), os = require('os');
const CAS = process.argv[2] || 'trois', D = path.join(__dirname, '../../cassette/memes'), FICHIERS = fs.readdirSync(D).filter(f => f.endsWith('.mp4')).map(f => path.join(D, f)), N = FICHIERS.length; let rates = 0;
const verifie = (quoi, ok, plus = '') => { if (!ok) rates++; console.log(ok ? '✔' : '✘', quoi, plus); };
(async () => {
  let J;
  if (CAS === 'coffre') {
    J = await ouvre(1); const P = J[0], compte = () => P.js(() => K7.banque.miens.size); verifie(`${N} vidéos ajoutées`, await importe(P, FICHIERS).then(t => t.startsWith(N + ' memes ajoutés, rangés sur cet appareil')), await compte()); await P.js(() => K7.banque.ajouterSituation('Quand {joueur} oublie les pâtes sur le feu.'));
    await P.p.reload(); await pret(P); verifie('toujours là après avoir rechargé', await compte() === N && await P.js(() => K7.banque.situationsPerso().length) === 1);
    const [f] = await Promise.all([P.p.waitForEvent('download'), P.js(() => { document.querySelector('#l-video').click(); document.querySelector('#v-emporter').click(); })]), z = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'k7-')), 'memes.zip'); await f.saveAs(z); verifie('tout dans un fichier', fs.statSync(z).size > 1e5, Math.round(fs.statSync(z).size / 1e3) + ' ko');
    await P.js(() => { const b = document.querySelector('#v-vider'); b.click(); b.click(); }); await attends(600); verifie('tout retiré', await compte() === 0); await P.js(() => document.querySelector('#videotheque .fermer').click()); await importe(P, [z]); verifie('repris depuis le fichier', await compte() === N); fs.rmSync(path.dirname(z), { recursive: true });
  } else {
    J = await ouvre(3, { seul: { sansRtc: ['Noa'] }, voisin: { coupes: [['Camille', 'Noa']] }, part: { frein: 90000 } }[CAS]); const qui = CAS === 'part' || CAS === 'trois' ? 1 : 0; console.log(J[qui].nom, ':', await importe(J[qui], FICHIERS)); await J[qui].js(() => K7.banque.regler({ demo: false })); if (CAS === 'voisin') await attends(6000);
    let e; for (let i = 0; i < 24; i++) { e = await etat(J); if (e.every((x, i) => (x.jouables === N && x.branche) || (CAS !== 'trois' && CAS !== 'part' && i === 2))) break; await attends(500); e = null; } verifie('les autres voient le catalogue', !!e, JSON.stringify((e || await etat(J)).map(x => [x.nom, x.jouables, x.branche])));
    let parti = false, demos = 0; await J[0].js(() => document.querySelector('#l-manches input[value="3"]').click()); await J[0].js(() => document.querySelector('#l-lancer').click());
    const vu = await joue(J, { duree: CAS === 'part' ? 100000 : 70000, fin: e => e.every(x => CAS === 'part' ? x.m > 2 || x.ph === 'fin' || (x.m === 2 && x.ph === 'resultat') : x.ph === 'resultat'), chaque: async e => { demos = Math.max(demos, e[0].demos || 0); if (CAS === 'part' && !parti && e[0].ph === 'choix') { parti = true; J[1].parti = true; await J[1].x.close(); } } });
    J.forEach((j, i) => { if (!j.parti) { const l = [...vu[i]]; verifie(`${j.nom} a tout vu`, l.length > 1 && l.every(([c, x]) => x === 'jouée' || (CAS === 'part' && x !== 'prête' && c[0] === '1')), l.map(([t, x]) => `${t} : ${x}`).join(' ; ')); } }); const msg = await J[0].js(() => document.querySelector('#alerte').textContent);
    if (CAS === 'seul') verifie('l’hôte est prévenu, et tout le monde joue avec les démos', /Pas de liaison directe avec Noa/.test(msg) && demos > 0); else if (CAS === 'part') verifie('les démos ont pris la relève', demos > 0, demos); else verifie('aucune démo distribuée', demos === 0);
  }
  const s = soucis(J).filter(l => CAS !== 'part' || !/introuvable/.test(l)); verifie('aucune erreur', !s.length, s.join('\n')); await J.b.close(); process.exit(rates ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
