// essais de la liaison et des canaux avec le relais local
const { chromium } = require('playwright'); const U = 'http://localhost:8123/essai.html', dodo = ms => new Promise(r => setTimeout(r, ms));
const HTML = `<!doctype html><meta charset=utf-8><script>window.GD_RELAIS=['ws://localhost:9001/','ws://localhost:9001/','ws://localhost:9001/']</script><script src="/commun/canal.js"></script><script src="/commun/liaison.js"></script><script>
window.J=[];window.L=new GD.Liaison();L.surEtat(e=>J.push('etat '+e));
window.va=async(code)=>{const c=await L.ouvrir(code);window.C=new GD.Canal(h=>L.canal('x',h),'x');window.R=C.salle;R.onPeers(d=>J.push('J'+d.joined.length+' L'+d.left.length+' U'+d.updated.length+' P'+d.peers.length));R.onConnection(c=>J.push('lien '+c));R.on('salut',m=>J.push('salut '+m.data+' '+m.isMe));return c};
</script>`;
(async () => {
  const b = await chromium.launch({ args: ['--disable-features=LocalNetworkAccessChecks,BlockInsecurePrivateNetworkRequests'] }), ouvre = async () => { const x = await b.newContext(), p = await x.newPage(); p.on('console', m => m.type() === 'error' && console.log('   console :', m.text())); p.on('pageerror', e => console.log('   ERREUR :', e.message)); await p.route('**/essai.html', r => r.fulfill({ contentType: 'text/html', body: HTML })); await p.goto(U); return p; };
  const A = await ouvre(), B = await ouvre(), vide = p => p.evaluate(() => J.splice(0)), etat = p => p.evaluate(() => R.peers().map(q => (q.isMe ? '*' : '') + JSON.stringify(q.presence)).join(' | '));
  const t0 = Date.now(), code = await A.evaluate(() => va(null)); console.log('code', code, Date.now() - t0, 'ms'); await A.evaluate(() => R.presence({ nom: 'A', n: 1 }));
  const t1 = Date.now(); await B.evaluate(c => va(c), code); await B.evaluate(() => R.presence({ nom: 'B' })); await B.waitForFunction(() => R.peers().length === 2); await A.waitForFunction(() => R.peers().length === 2 && R.peers()[1].presence.nom); console.log('B voit A et A voit B en', Date.now() - t1, 'ms'); await dodo(300);
  console.log('A', await etat(A), await vide(A)); console.log('B', await etat(B), await vide(B));
  await A.evaluate(() => { R.presence({ n: null, z: { a: 1 }, y: [1, 2] }); R.presence({ y: [3] }); }); await dodo(200); console.log('B après retrait/ajout', await etat(B), await vide(B));
  await A.evaluate(() => R.emit('salut', 'coucou')); await dodo(200); console.log('emit', await vide(A), await vide(B));
  // identité des objets : seul ce qui change est neuf
  console.log('identité', await B.evaluate(async () => { const a = R.peers()[1], z = a.presence.z; const m0 = R.peers(); await new Promise(r => setTimeout(r, 3500)); const pareil = R.peers()[1] === a; return { memeObjetSansChangement: pareil, tableau: m0 === R.peers() }; }));
  await A.evaluate(() => R.presence({ y: [4] })); await dodo(200); console.log('z garde le même objet', await B.evaluate(() => { const p = R.peers()[1].presence; return p.y[0]; }), await vide(B));
  // cadence : 14 envois/s de ~2,5 Ko pendant 3 s
  await B.evaluate(() => { window.K = []; R.onPeers(() => { const p = R.peers()[1]?.presence; if (p?.t) K.push(Date.now() - p.t); }); }); await A.evaluate(async () => { const gros = 'x'.repeat(2500); for (let i = 0; i < 42; i++) { R.presence({ t: Date.now(), g: gros + i }); await new Promise(r => setTimeout(r, 70)); } }); await dodo(200);
  console.log('retard moyen', await B.evaluate(() => { const l = K.splice(0); return { n: l.length, moy: Math.round(l.reduce((a, b) => a + b, 0) / l.length), max: Math.max(...l) }; })); await vide(A); await vide(B);
  // coupure du relais
  await fetch('http://localhost:9001/coupe'); await dodo(200); console.log('coupé', await A.evaluate(() => L.etat), await vide(A)); await A.evaluate(() => R.presence({ apres: 1 })); await A.waitForFunction(() => L.etat === 'ok', null, { timeout: 15000 }); await B.waitForFunction(() => R.peers()[1]?.presence.apres === 1, null, { timeout: 15000 }); await dodo(500); console.log('revenu', await etat(B), await vide(A), await vide(B));
  // sous-salle
  await A.evaluate(async () => { window.R2 = await R.join('table'); R2.presence({ t: 'A' }); }); await B.evaluate(async () => { window.R2 = await R.join('table'); R2.presence({ t: 'B' }); }); await dodo(500); console.log('table', await A.evaluate(() => R2.peers().map(p => p.presence.t)), await A.evaluate(() => R.peers().length));
  // un troisième
  const D = await ouvre(); await D.evaluate(c => va(c), code); await D.evaluate(() => R.presence({ nom: 'D' })); await dodo(600); console.log('à trois', await A.evaluate(() => R.peers().length), await B.evaluate(() => R.peers().length), await D.evaluate(() => R.peers().map(p => p.presence.nom)));
  await D.evaluate(() => R.leave()); await dodo(300); console.log('D quitte', await A.evaluate(() => R.peers().length)); await vide(A);
  await B.evaluate(() => { addEventListener('pagehide', () => L.aurevoir()); }); const t2 = Date.now(); await B.goto('about:blank'); await A.waitForFunction(() => R.peers().length === 1, null, { timeout: 20000 }).catch(() => console.log('toujours là')); console.log('B ferme sa page : parti en', Date.now() - t2, 'ms', await vide(A));
  // un code faux ne voit rien
  const E = await ouvre(); await E.evaluate(c => va(c), (code[0] === 'A' ? 'B' : 'A') + code.slice(1)); await dodo(600); console.log('autre code', await E.evaluate(() => R.peers().length)); console.log(await (await fetch('http://localhost:9001')).text());
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
