// Textes : aucun mot coupé en deux d'une ligne à l'autre, aucun texte rogné, sur tous les écrans, du petit téléphone au PC, avec un pseudo de 16 lettres.
// node t25.js [plateaux] [tailles]
const RACINE = require('path').join(__dirname, '..');
const { chromium } = require('playwright');
const MOTS = () => {
  const out = new Set(), W = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), r = document.createRange(), nom = e => (e.id ? '#' + e.id : '') + (e.getAttribute('class') ? '.' + e.getAttribute('class').split(' ')[0] : e.tagName.toLowerCase());
  for (let t; t = W.nextNode();) {
    const e = t.parentElement; if (!e || !t.data.trim() || /^(SCRIPT|STYLE|NOSCRIPT|OPTION)$/.test(e.tagName) || !e.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
    const m = /[^\s\-–—·×\/]{2,}/g; let k;
    while (k = m.exec(t.data)) { r.setStart(t, k.index); r.setEnd(t, k.index + k[0].length); const R = [...r.getClientRects()].filter(q => q.width > .5); if (R.length > 1 && Math.abs(R[0].top - R[R.length - 1].top) > 3 && !e.closest('svg')) out.add('coupé ' + nom(e.parentElement) + ' ' + nom(e) + ' « ' + k[0] + ' »'); }
    const c = getComputedStyle(e); if (/hidden|clip/.test(c.overflowX) && c.textOverflow !== 'ellipsis' && e.scrollWidth > e.clientWidth + 1) out.add('rogné ' + nom(e) + ' « ' + t.data.trim().slice(0, 30) + ' »');
  }
  const m = document.querySelector('#modal.on .m-box'); if (m && m.scrollWidth > m.clientWidth + 1) out.add('fenêtre trop large ' + m.className + ' ' + m.scrollWidth + '>' + m.clientWidth);
  return [...out];
};
(async () => {
  const T0 = Date.now(), b = await chromium.launch(); let bad = 0, n = 0; const NOM = 'Barthélemy-Léon9';
  const run = async (th, w, h) => {
    const tel = Math.min(w, h) < 600, c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: tel, isMobile: tel }), p = await c.newPage(), qui = `${th} ${w}x${h}`;
    p.on('pageerror', e => { bad++; console.log('ERR', qui, e.message, (e.stack || '').slice(0, 300)); });
    await p.goto('file://' + RACINE + '/tests/vide.html'); await p.evaluate(([t, nm]) => { const d = (k, v) => localStorage.setItem(k, JSON.stringify(v)); d('magnat-gfx', '2d'); d('magnat-theme', t); d('magnat-xmas', false); d('magnat-name', nm); d('magnat-speed', 2.2); }, [th, NOM]);
    await p.goto('file://' + (process.env.JEU || RACINE + '/Magnat-LeMans-Arlon.html'));
    const k = s => p.evaluate(s => { const e = document.querySelector(s); if (!e) throw new Error('absent ' + s); e.click(); }, s), vu = async (nom, ms) => { await p.waitForTimeout(ms || 160); const m = await p.evaluate(MOTS); n++; if (m.length) { bad++; console.log('ÉCHEC', qui, nom, m.join(' | ').slice(0, 600)); } if (process.env.VOIR) await p.screenshot({ path: process.env.VOIR + th + '-' + w + '-' + nom.replace(/[^a-zA-Z]/g, '') + '.png' }); }, ferme = () => p.evaluate(() => { const x = document.querySelector('#modal [data-act=close]'); if (x) x.click(); });
    const etat = f => p.evaluate(([f, NM]) => { const A = M.App, s = A.st; A.gen++; A.queue = []; A.busy = false; A.botWait = Date.now() + 1e9; const me = s.players.find(q => q.name === NM), L = s.players.filter(q => q !== me); s.turn = s.players.indexOf(me); s.deal = s.trade = null; new Function('s', 'me', 'G', 'L', f)(s, me, M.E.GROUP_TILES, L); s.seq++; A.view = JSON.parse(JSON.stringify(s)); document.dispatchEvent(new Event('visibilitychange')); }, [f, NOM]);
    await vu('accueil', 500); await k('[data-act=local]'); for (let i = 0; i < 3; i++) await k('[data-act=addbot]'); await vu('salon', 300); await k('[data-act=start]'); await vu('ordre', 500);
    await p.evaluate(() => document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))); await p.waitForTimeout(500);
    await etat("s.opts.trade=true;G[0].forEach(i=>s.own[i]={o:me.id,h:3,m:false});G[1].forEach(i=>s.own[i]={o:L[0].id,h:1,m:false});G[2].slice(0,2).forEach(i=>s.own[i]={o:L[1].id,h:0,m:false});s.own[G[3][0]]={o:me.id,h:0,m:true};G[4].forEach(i=>s.own[i]={o:L[2].id,h:0,m:false});me.pos=G[0][1];s.stay=me.pos;s.step='end';s.round=4;"); await vu('chez moi');
    await etat("s.step='buy';s.pend={tile:G[2][2]};me.pos=G[2][2];"); await vu('achat');
    await etat("s.step='jail';me.jail=true;me.jt=1;me.pos=10;me.cards=[{d:'lm',id:0}];s.pend=null"); await vu('prison');
    await etat("me.jail=false;me.pos=G[4][0];s.step='end';s.stay=me.pos;s.offers=0;"); await vu('chez un autre');
    await etat("s.turn=s.players.indexOf(L[2]);s.step='end';s.trade={from:L[2].id,to:me.id,give:[G[4][0],G[4][1]],get:[G[3][0]],cash:150}"); await vu('offre'); await p.evaluate(() => { const x = document.querySelector('#panel [data-act^=trade]:not(.green)'); if (x) x.click(); }); await vu('détail de l\'offre'); await ferme();
    await etat("s.step='roll';s.offers=0"); await k('#g-menu'); await vu('menu'); await ferme();
    for (let i = 0; i < 4; i++) { await p.evaluate(i => document.querySelectorAll('.pl')[i].click(), i); await vu('fiche ' + i); await ferme(); }
    for (const g of [0, 3, 5, 7]) { await p.evaluate(g => { const x = document.createElement('button'); x.dataset.deed = M.E.GROUP_TILES[g][0]; document.body.appendChild(x); x.click(); x.remove(); }, g); await vu('titre ' + g); await ferme(); }
    await k('[data-act=trade]'); await p.evaluate(() => document.querySelectorAll('.sw-c:not([disabled])').forEach((e, i) => i < 2 && e.click())); await vu('échange'); await ferme();
    await k('[data-act=manage]'); await vu('propriétés'); await ferme(); await k('#g-logbtn'); await vu('journal', 300); await k('.tab-x');
    await k('#g-menu'); await p.evaluate(() => (document.querySelector('#modal [data-act=rules]') || document.querySelector('.tb-rules')).click()); await vu('règles'); await ferme(); await k('#g-sound'); await vu('son'); await k('#g-sound');
    await p.evaluate(async () => { const A = M.App, E = M.E; A.gen++; A.queue = []; const s = A.st; s.step = 'roll'; s.stay = null; s.pend = null; s.opts.limit = 12; s.players.forEach(q => { q.was = q.bot; q.bot = true; }); let g = 0; while (s.phase === 'play' && g++ < 9000) { const q = s.players[s.turn]; let a, pid = q.id; if (s.deal) { pid = s.deal.to; a = { k: M.Bot.dealReply(s, pid) }; } else if (s.trade) { pid = s.trade.to; a = { k: M.Bot.tradeReply(s, pid) }; } else a = M.Bot.decide(s, pid); const o = E.act(s, pid, a); if (!o.ok) throw new Error('coup refusé ' + JSON.stringify([a, o.err])); } s.players.forEach(q => { q.bot = q.was; }); s.seq += 1000; A.busy = false; A.view = JSON.parse(JSON.stringify(s)); document.dispatchEvent(new Event('visibilitychange')); });
    const fini = await p.waitForFunction(() => M.App.modalKind === 'over', null, { timeout: 9000 }).then(() => true, () => false); if (!fini) { bad++; console.log('ÉCHEC', qui, 'bilan absent'); } await vu('bilan', 500);
    await ferme(); await p.evaluate(() => { const x = document.querySelector('[data-act=hall]'); if (x) x.click(); }); await vu('palmarès'); await c.close();
  };
  const P = (process.argv[2] || 'lma,cosmo,wtf,cine').split(','), Z = (process.argv[3] || '320x568,390x844,740x360,1366x768').split(',').map(z => z.split('x').map(Number)), J = Z.flatMap(([w, h]) => P.map(t => [t, w, h]));
  await Promise.all([0, 1, 2].map(async () => { for (let j; j = J.shift();) await run(...j).catch(e => { bad++; console.log('FAIL', j.join(' '), e.message.slice(0, 400)); }); }));
  console.log(bad ? bad + ' SOUCI(S)' : 'TOUT BON', n + ' écrans', ((Date.now() - T0) / 1000).toFixed(1) + ' s'); await b.close(); process.exit(bad ? 1 : 0);
})();
