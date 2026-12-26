// jouer par lien : le jeu servi comme sur un site, le vrai module réseau, un vrai relais MQTT (sur cette machine).
// RELAIS=<dossier avec aedes et ws> node t17.js
const { chromium } = require('playwright'), R = require('./relais.js');
const K = +process.argv[2] || 0, WEB = 8217 + K, REL = 9217 + K, U = `http://127.0.0.1:${WEB}/`;
(async () => {
  const T0 = Date.now(), srv = await R(null, WEB, REL), b = await chromium.launch();
  let bad = 0; const ok = (n, c, x) => { if (!c) bad++; console.log(c ? '  ok  ' : 'ÉCHEC ', n, x == null ? '' : JSON.stringify(x)); };
  const ctx = async (name, o) => {
    const c = await b.newContext({ viewport: { width: 1000, height: 640 }, permissions: ['clipboard-read', 'clipboard-write'], ...(o || {}) });
    const p = await c.newPage(); await p.goto(U + 'vide.html');
    await p.evaluate(n => { localStorage.setItem('magnat-gfx', '"2d"'); localStorage.setItem('magnat-xmas', 'false'); if (n) localStorage.setItem('magnat-name', JSON.stringify(n)); }, name || null);
    await p.close(); return c;
  };
  // une page du jeu, branchée sur le relais local (les adresses publiques sont remplacées, le reste du code réseau est le vrai)
  const open = async (c, hash, keep) => {
    const p = keep || await c.newPage();
    if (!keep) { p.on('pageerror', e => { bad++; console.log('ERR', e.message, (e.stack || '').slice(0, 200)); }); p.on('console', m => { if (m.type() === 'error' && !/favicon/.test(m.text() + (m.location() || {}).url)) { bad++; console.log('console', m.text().slice(0, 200)); } }); }
    if (keep) await p.reload(); else await p.goto(U + (hash || ''));
    await p.evaluate(u => { M.Net.BROKERS.splice(0, 3, u, u, u); }, `ws://127.0.0.1:${REL}`);
    return p;
  };
  const clk = (p, s) => p.evaluate(s => { const e = document.querySelector(s); if (!e) throw new Error('absent : ' + s); e.click(); }, s);
  const till = (p, f, a, ms) => p.waitForFunction(f, a, { timeout: ms || 6000 }).then(() => true, () => false);
  const toasts = p => p.evaluate(() => [...document.querySelectorAll('.toast')].map(t => t.textContent));
  const vis = (p, s) => p.evaluate(s => { const e = document.querySelector(s); return !!e && !!e.offsetParent; }, s);
  const calm = p => till(p, () => !M.App.busy && !M.App.queue.length, null, 9000);

  // 1. l'hôte crée la partie, choisit un plateau et copie le lien
  const H = await ctx('Hote'), h = await open(H);
  ok('accueil normal sans lien', await vis(h, '[data-act=create]') && !(await vis(h, '#h-inv')));
  await clk(h, '[data-act=create]'); ok('salle d\'attente', await till(h, () => M.App.mode === 'host' && document.querySelector('#lobby.on')));
  const code = await h.evaluate(() => M.App.code);
  ok('l\'adresse porte le code', h.url() === U + '#' + code, h.url());
  await clk(h, '.th-card[data-t=wtf]'); await h.waitForTimeout(150); ok('l\'adresse suit le plateau', h.url() === U + '#' + code + '-wtf', h.url()); await clk(h, '#l-code [data-act=copyinvite]'); await h.waitForTimeout(200);
  const inv = await h.evaluate(() => navigator.clipboard.readText()), link = (inv.match(/http\S+/) || [])[0];
  ok('invitation copiée', link === U + '#' + code + '-wtf', inv);
  ok('salon : le lien d\'abord', await h.evaluate(() => [...document.querySelectorAll('#l-code .btn')].map(x => x.textContent).join(' | ') + ' / ' + document.querySelector('#l-help').textContent), await h.evaluate(() => [...document.querySelectorAll('#l-code .btn')].map(x => x.textContent)));

  // 2. un pote clique : bon plateau, un seul bouton, son pseudo, Entrée
  const G = await ctx(null), g = await open(G, '#' + code + '-wtf');
  ok('invité : bandeau, bon plateau', await g.evaluate(c => M.THEME.id === 'wtf' && document.querySelector('#h-inv').textContent.includes(c), code), await g.evaluate(() => document.querySelector('#h-inv').innerText));
  ok('invité : seulement « Rejoindre »', !(await vis(g, '[data-act=create]')) && !(await vis(g, '[data-act=join]')) && await vis(g, '[data-act=invite-go]'));
  ok('invité : le curseur attend le pseudo', await g.evaluate(() => document.activeElement.id === 'h-name'));
  await g.keyboard.press('Enter'); await g.waitForTimeout(100); ok('sans pseudo : on le demande', (await toasts(g)).some(t => /pseudo/.test(t)) && await g.evaluate(() => !M.App.mode));
  await g.keyboard.type('Pote'); await g.keyboard.press('Enter'); await g.keyboard.press('Enter'); await g.keyboard.press('Enter');
  ok('invité dans la salle', await till(g, () => M.App.view && M.App.view.phase === 'lobby' && M.App.view.players.length === 2 && document.querySelector('#lobby.on')) ,
    await g.evaluate(() => { const a = M.App; return [a.mode, a.lastSeq, a.view && a.view.players.map(p => p.name), a.link && a.link.ok, document.querySelector('.screen.on').id, document.querySelector('#h-busy').textContent]; }));
  ok('l\'hôte le voit', await till(h, () => M.App.st.players.some(p => p.name === 'Pote')));

  // 3. la partie démarre : le bonus est expliqué des deux côtés
  await clk(h, '[data-act=addbot]'); await clk(h, '[data-act=start]');
  ok('partie lancée des deux côtés', await till(g, () => M.App.view.phase === 'play' && document.querySelector('#game.on')));
  for (const [n, p] of [['hôte', h], ['invité', g]]) ok('bonus sur les plaques : ' + n, await till(p, () => [...document.querySelectorAll('.pl .plus')].some(t => /^Bonus \+100/.test(t.textContent)), null, 3000), await p.evaluate(() => [...document.querySelectorAll('.pl .pl-props')].map(x => x.textContent.trim())));
  ok('argent de départ', await g.evaluate(() => M.App.st.round === 1), await g.evaluate(() => M.App.view.players.map(p => p.name + ' ' + p.cash)));
  const gid = await g.evaluate(() => M.App.myPid);

  // 4. l'invité recharge : son retour en un clic, même place
  await open(G, null, g); ok('invité rechargé : sa partie l\'attend', await g.evaluate(() => /Ta partie t'attend/.test(document.querySelector('#h-inv').textContent) && document.querySelector('#h-invgo .btn').textContent === 'Revenir dans la partie'));
  await clk(g, '[data-act=invite-go]'); ok('même place', await till(g, id => M.App.myPid === id && document.querySelector('#game.on'), gid));

  // 5. l'invité rouvre le lien dans un nouvel onglet (messagerie) : même place, et les deux onglets vivent
  const g2 = await open(G, '#' + code + '-wtf'); ok('nouvel onglet : sa partie l\'attend', await g2.evaluate(() => /Ta partie t'attend/.test(document.querySelector('#h-inv').textContent)));
  await clk(g2, '[data-act=invite-go]'); ok('nouvel onglet : même place', await till(g2, id => M.App.myPid === id && document.querySelector('#game.on'), gid));
  await g2.waitForTimeout(1500); ok('les deux onglets restent connectés', await g.evaluate(() => M.App.link.ok) && await g2.evaluate(() => M.App.link.ok));
  ok('pas de joueur en double', await h.evaluate(() => M.App.st.players.length === 3), await h.evaluate(() => M.App.st.players.map(p => p.name)));
  await g2.close();

  // 6. l'hôte ouvre son propre lien ailleurs : la partie passe dans le nouvel onglet, l'ancien s'arrête
  const seq = await h.evaluate(() => M.App.st.seq), h2 = await open(H, '#' + code);
  ok('hôte : « Reprendre ma partie »', await h2.evaluate(() => document.querySelector('#h-invgo .btn').textContent === 'Reprendre ma partie'));
  await h2.evaluate(() => { const x = document.querySelector('[data-act=invite-go]'); x.click(); x.click(); }); ok('hôte repris (double clic)', await till(h2, () => M.App.mode === 'host' && document.querySelector('#game.on')));
  ok('ancien onglet arrêté', await till(h, () => !M.App.mode && document.querySelector('#home.on')), await toasts(h));
  ok('état repris', await till(h2, s => M.App.st && M.App.st.seq >= s && M.App.term === 2 && M.App.st.players.length === 3, seq, 5000));
  ok('l\'invité suit le nouvel onglet', await till(g, () => M.App.term === 2));
  await h2.waitForTimeout(2500); ok('connexion stable (pas de va-et-vient)', await h2.evaluate(() => M.App.link.ok && M.App.mode === 'host') && await g.evaluate(() => M.App.link.ok));

  // 7. l'hôte recharge
  await h.close(); await open(H, null, h2); await clk(h2, '[data-act=invite-go]'); ok('hôte rechargé', await till(h2, () => M.App.mode === 'host' && document.querySelector('#game.on')));

  // 8. on joue un peu, puis on compare au repos
  for (const p of [h2, g]) await p.evaluate(() => { M.App.speed = 6; });
  for (let t = Date.now(); Date.now() - t < 6000;) { for (const p of [h2, g]) await p.evaluate(() => { const c = document.querySelector('#cardshow .c-ok'); if (c) return c.click(); const n = M.App.modalKind === 'deal' && document.querySelector('[data-act=dealNo]'); if (n) return n.click(); const x = document.querySelector('#panel .btn.big:not(:disabled)'); if (x) x.click(); }); await h2.waitForTimeout(150); }
  await h2.evaluate(() => { M.App.botWait = Date.now() + 1e9; }); await calm(h2); await calm(g); await h2.waitForTimeout(400); await calm(h2); await calm(g);
  const [a, c] = await Promise.all([h2, g].map(p => p.evaluate(() => JSON.stringify(M.App.view)))); ok('même partie des deux côtés', a === c, 'manche ' + JSON.parse(a).round + ', ' + JSON.parse(a).seq + ' actions');

  // 8 bis. un message de l'hôte se perd en route : l'invité le redemande tout seul, sans attendre l'action suivante
  await g.evaluate(() => { const l = M.App.link, f = l.onmsg; window.__perdus = 0; l.onmsg = (t, x) => { if (!window.__perdus && t.endsWith('/s')) { window.__perdus++; return; } f(t, x); }; });
  const q0 = await h2.evaluate(() => { document.querySelector('[data-act=tobot]').click(); return M.App.st.seq; }), t0 = Date.now();
  ok('message perdu : rattrapé tout seul', await till(g, q => M.App.lastSeq >= q && M.App.st.players.some(p => p.bot && p.name === 'Pote'), q0, 8000) && await g.evaluate(() => window.__perdus === 1), ((Date.now() - t0) / 1000).toFixed(1) + ' s');
  await h2.evaluate(() => document.querySelector('[data-act=tobot]').click()); await till(g, () => !M.App.st.players.find(p => p.name === 'Pote').bot, null, 3000);

  // 9. un autre lien collé en pleine partie : on demande, et on peut refuser
  await g.evaluate(() => { location.hash = '#K7XQM1'; }); ok('autre lien en pleine partie : on demande', await till(g, () => M.App.modalKind === 'confirm', null, 2000), await g.evaluate(() => document.querySelector('#modal').innerText));
  ok('l\'adresse reste celle de la partie', g.url() === U + '#' + code + '-wtf', g.url()); await clk(g, '#modal .row [data-act=close]'); ok('on reste dans la partie', await g.evaluate(() => M.App.mode === 'client' && M.App.link.ok));
  await g.evaluate(() => { location.hash = '#K7XQM1-cosmo'; }); await till(g, () => M.App.modalKind === 'confirm', null, 2000); await clk(g, '[data-act=confirm-yes]');
  ok('accepté : l\'invitation s\'affiche', await till(g, () => !M.App.mode && document.querySelector('#h-inv').textContent.includes('K7XQM1') && M.THEME.id === 'cosmo', null, 2000));

  // 10. partie qui n'existe pas : message clair, l'invitation reste
  await clk(g, '[data-act=invite-go]'); ok('partie introuvable', await till(g, () => [...document.querySelectorAll('.toast')].some(t => /introuvable/.test(t.textContent)), null, 13000)); ok('l\'invitation reste à l\'écran', await vis(g, '#h-inv') && g.url().endsWith('#K7XQM1-cosmo'));
  // un lien entier collé dans la case du code
  await clk(g, '[data-act=invite-no]'); await g.evaluate(u => { const d = new DataTransfer(); d.setData('text', 'Viens jouer ! ' + u + '#ab3de1-wtf'); document.querySelector('#h-code').dispatchEvent(new ClipboardEvent('paste', { clipboardData: d, bubbles: true, cancelable: true })); }, U); ok('lien collé dans la case du code', await g.evaluate(() => document.querySelector('#h-code').value) === 'AB3DE1');
  await g.evaluate(() => { location.hash = '#K7XQM1-cosmo'; }); await g.waitForTimeout(150);
  await clk(g, '[data-act=invite-no]'); ok('« plutôt créer une partie »', await vis(g, '[data-act=create]') && !(await vis(g, '#h-inv')) && g.url() === U, await g.evaluate(() => document.querySelector('#h-resume').innerText));

  // 11. quitter exprès : l'adresse redevient celle de l'accueil
  await clk(g, '[data-act=rejoin]'); await till(g, () => M.App.mode === 'client' && document.querySelector('#game.on')); await clk(g, '[data-act=menu]').catch(() => {}); await g.waitForTimeout(100);
  ok('menu : inviter avec le lien', await g.evaluate(() => /lien d'invitation/.test((document.querySelector('#modal') || {}).textContent || '')));
  await clk(g, '#modal [data-act=leave]'); await g.waitForTimeout(100); await clk(g, '[data-act=confirm-yes]'); ok('sortie : adresse nettoyée', await till(g, () => !M.App.mode, null, 2000) && g.url() === U && await vis(g, '[data-act=create]'), g.url());

  // 12. téléphone : le bouton ouvre le menu de partage du téléphone
  const P = await ctx('Mobile', { viewport: { width: 390, height: 664 }, hasTouch: true, isMobile: true });
  await P.addInitScript(() => { navigator.share = d => { window.__share = d; return Promise.resolve(); }; });
  const m = await open(P); await clk(m, '[data-act=create]'); await till(m, () => M.App.mode === 'host' && document.querySelector('#lobby.on')); await clk(m, '#l-code [data-act=copyinvite]');
  ok('téléphone : partage natif', await m.evaluate(() => { const s = window.__share; return !!s && s.url === location.href.split('#')[0] + '#' + M.App.code; }), await m.evaluate(() => [document.querySelector('#l-code .btn').textContent, window.__share]));
  await clk(m, '#lobby [data-act=leave]'); ok('salle fermée : adresse nettoyée', m.url() === U);

  console.log(bad ? bad + ' problème(s)' : 'par lien : tout est bon', ((Date.now() - T0) / 1000).toFixed(1) + ' s');
  await b.close(); srv.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.log('FAIL', e.message.slice(0, 600)); process.exit(1); });
