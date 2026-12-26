// Échanges de terrains : option, composition de l'offre, réponse d'un joueur ou d'un bot, chrono, dette, en ligne.
const RACINE = require('path').join(__dirname, '..');
const { chromium } = require('playwright');
(async () => {
  const T0 = Date.now(), b = await chromium.launch(), pages = [], ret = {};
  let bad = 0; const ok = (n, c, x) => { if (!c) bad++; console.log(c ? '  ok  ' : 'ÉCHEC ', n, x == null ? '' : JSON.stringify(x)); };
  // relais de poche : ce que l'un publie arrive chez tous
  const patch = p => p.evaluate(() => { const mkL = () => { const subs = [], l = { ok: true, check() {}, sub: t => { subs.push(t); __get(t).then(m => { if (m && l.onmsg) l.onmsg(t, m); }); }, pub: (t, m, r) => { __pub(t, m, !!r); return true; }, close() { subs.length = 0; } }; window.__rx = (t, m) => { if (subs.includes(t) && l.onmsg) l.onmsg(t, m); }; return l; }; M.Net.connect = async () => mkL(); M.Net.connectAny = async () => ({ m: mkL(), bi: 0 }); });
  const mk = async (w, h) => {
    const c = await b.newContext({ viewport: { width: w || 1100, height: h || 720 } }), p = await c.newPage(); pages.push(p);
    p.on('pageerror', e => { bad++; console.log('ERR', e.message, (e.stack || '').slice(0, 200)); }); p.on('console', m => { if (m.type() === 'error') { bad++; console.log('console', m.text().slice(0, 200)); } });
    await p.exposeFunction('__pub', async (t, m, r) => { if (r) ret[t] = m; for (const q of pages) q.evaluate(([t, m]) => window.__rx && window.__rx(t, m), [t, m]).catch(() => {}); }); await p.exposeFunction('__get', async t => ret[t] || null);
    await p.goto('file://' + RACINE + '/tests/vide.html'); await p.evaluate(() => { localStorage.setItem('magnat-gfx', '"2d"'); localStorage.setItem('magnat-xmas', 'false'); localStorage.setItem('magnat-speed', '2.2'); });
    await p.goto('file://' + RACINE + '/Magnat-LeMans-Arlon.html'); return p;
  };
  const clk = (p, s) => p.evaluate(s => { const e = document.querySelector(s); if (!e) throw new Error('absent : ' + s); if (e.disabled) throw new Error('bloqué : ' + s); e.click(); }, s);
  const till = (p, f, a, ms) => p.waitForFunction(f, a, { timeout: ms || 6000, polling: 60 }).then(() => true, () => false);
  const calme = p => till(p, () => !M.App.busy && !M.App.pending && !M.App.queue.length);
  // Une table connue : les groupes 1 et 2 croisés entre le premier et le deuxième joueur nommés
  const table = (p, noms) => p.evaluate(noms => {
    const A = M.App, s = A.st, q = noms.map(n => s.players.find(x => x.name === n)), O = M.E.GROUP_TILES;
    M.E.OWNABLE.forEach(i => { Object.assign(s.own[i], { o: null, h: 0, m: false }); });
    [[O[1][0], 0], [O[1][1], 0], [O[1][2], 1], [O[2][0], 1], [O[2][1], 1], [O[2][2], 0], [O[6][0], 1]].forEach(([i, k]) => { s.own[i].o = q[k].id; });
    s.own[O[6][0]].h = 1; q[0].cash = 900; q[1].cash = 700; s.players.forEach(x => { x.pos = 0; x.jail = false; });
    s.turn = s.players.indexOf(q[0]); Object.assign(s, { step: 'roll', offers: 0, trade: null, deal: null, pend: null, stay: null, round: 6 });
    s.seq++; A.botWait = Date.now() + 700;
    const c = JSON.parse(JSON.stringify(s)); if (A.mode === 'host') A.link.pub(A.base + 's', JSON.stringify({ hid: A.hid, term: A.term, v: M.PROTO, seq: s.seq, ev: [], st: s }), true);
    A.view = c; return O.slice(1, 3).concat([O[6]]);
  }, noms);
  const revoir = async p => { await p.evaluate(() => { M.App.speed = 4; document.dispatchEvent(new Event('visibilitychange')); }); await p.waitForTimeout(120); };
  const own = (p, L) => p.evaluate(L => L.map(i => { const v = M.App.view, o = v.own[i].o; return o ? v.players.find(q => q.id === o).name : null; }), L), cash = (p, n) => p.evaluate(n => M.App.view.players.find(q => q.name === n).cash, n);

  console.log('— 1. sur un seul écran');
  {
    const p = await mk(); await p.fill('#h-name', 'Max'); await clk(p, '[data-act=local]'); await p.fill('#l-hname', 'Léa'); await clk(p, '[data-act=addhuman]'); await clk(p, '[data-act=addbot]');
    ok('option décochée au départ', !(await p.isChecked('#o-trade')));
    const bot = await p.evaluate(() => M.App.st.players.find(q => q.bot).name);
    await p.check('#o-trade'); ok('option retenue', await p.evaluate(() => M.App.st.opts.trade === true));
    await clk(p, '[data-act=start]'); await calme(p); let O = await table(p, ['Max', 'Léa']); await revoir(p);
    ok('bouton « Échanger »', await p.evaluate(() => !!document.querySelector('#panel [data-act=trade]:not(:disabled)')));
    await clk(p, '#panel [data-act=trade]'); ok('la fenêtre s\'ouvre sur le joueur le plus fourni', await p.evaluate(() => document.querySelector('.tr-p.on b').textContent) === 'Léa');
    ok('terrain construit non proposé', await p.evaluate(i => document.querySelector(`.sw-c[data-tile="${i}"]`).disabled, O[2][0]));
    ok('rien de choisi : envoi bloqué', await p.evaluate(() => document.querySelector('[data-act=tr-send]').disabled));
    const y0 = await p.evaluate(() => { const m = document.querySelector('.m-box'); m.dataset.t = 'même'; return 1; });
    await clk(p, `.sw-c[data-tile="${O[1][2]}"]`); await clk(p, `.sw-c[data-tile="${O[0][2]}"]`); for (let i = 0; i < 12; i++) await clk(p, '.tr-b[data-side=get][data-n="1"]');
    ok('fenêtre mise à jour sur place', await p.evaluate(() => document.querySelector('.m-box').dataset.t === 'même') && !!y0);
    ok('argent : 100 par 10, puis par 50', await p.evaluate(() => M.App.tr.cash) === -200, await p.evaluate(() => M.App.tr.cash));
    await clk(p, '.tr-b[data-side=give][data-n="1"]'); ok('changer de côté repart de zéro', await p.evaluate(() => M.App.tr.cash) === 10);
    await clk(p, '[data-act=tr-fair]'); const juste = await p.evaluate(() => { const g = M.Bot.tradeGains(M.App.view, M.App.tr); return { cash: M.App.tr.cash, g: [Math.round(g.from), Math.round(g.to)], pos: parseFloat(document.querySelector('.tr-bar i').style.left) }; });
    ok('« Équilibrer » : les deux y gagnent autant', Math.abs(juste.g[0] - juste.g[1]) <= 12 && Math.abs(juste.pos - 50) < 3, juste);
    ok('groupes complétés annoncés', await p.evaluate(() => document.querySelectorAll('.tr-news li').length) === 2);
    await clk(p, '[data-act=tr-send]'); ok('Léa reçoit l\'offre', await till(p, () => M.App.modalKind === 'offer' && !!document.querySelector('#modal [data-act=tradeNo]:not(:disabled)')));
    ok('le tour est en pause', await p.evaluate(() => !document.querySelector('#panel .btn.big')));
    await clk(p, '#modal [data-act=tradeNo]'); await calme(p); ok('refus : rien ne bouge, fenêtre fermée', (await own(p, [O[0][2], O[1][2]])).join() === 'Léa,Max' && await p.evaluate(() => M.App.modalKind) == null && await cash(p, 'Max') === 900);
    // deuxième offre, acceptée depuis le panneau
    await clk(p, '#panel [data-act=trade]'); await clk(p, `.sw-c[data-tile="${O[1][2]}"]`); await clk(p, `.sw-c[data-tile="${O[0][2]}"]`); for (let i = 0; i < 5; i++) await clk(p, '.tr-b[data-side=give][data-n="1"]'); await clk(p, '[data-act=tr-send]');
    await till(p, () => M.App.modalKind === 'offer'); await clk(p, '#modal [data-act=close]'); await calme(p); await clk(p, '#panel [data-act=tradeYes]'); await p.waitForTimeout(100); await calme(p);
    ok('accord : terrains et argent échangés', (await own(p, O[0].concat(O[1]))).join() === 'Max,Max,Max,Léa,Léa,Léa' && await cash(p, 'Max') === 850 && await cash(p, 'Léa') === 750, [await own(p, O[0].concat(O[1])), await cash(p, 'Max'), await cash(p, 'Léa')]);
    ok('journal', await p.evaluate(() => /Échange conclu entre Max et Léa/.test(document.querySelector('#g-log').textContent)));
    // le bot : mauvaise offre refusée, bonne offre acceptée, puis plus d'offre possible dans ce tour
    O = await table(p, ['Max', bot]); await revoir(p); await p.evaluate(() => { M.App.st.offers = 1; });
    const offre = async (give, get, c) => { await p.evaluate(([bot, give, get, c]) => { const v = M.App.view; M.App.do({ k: 'trade', to: v.players.find(q => q.name === bot).id, give, get, cash: c }); }, [bot, give, get, c]); await p.waitForTimeout(80); await till(p, () => !M.App.busy && !M.App.view.trade, null, 9000); };
    await offre([O[1][2]], [O[0][2]], -600); ok('le bot refuse une offre abusive', (await own(p, [O[0][2]]))[0] === bot);
    await offre([O[1][2]], [O[0][2]], 60); ok('le bot accepte une bonne offre', (await own(p, [O[0][2], O[1][2]])).join() === 'Max,' + bot, await own(p, [O[0][2], O[1][2]]));
    ok('trois offres par tour au plus', await p.evaluate(() => document.querySelector('#panel [data-act=trade]').disabled && /Trois offres/.test(M.E.tradeErr(M.App.st, M.App.st.players[M.App.st.turn].id, { to: 'x' }))));
    // un bot propose à un joueur : il attend, puis retire son offre
    O = await table(p, [bot, 'Léa']); const dec = await p.evaluate(([bot, O]) => { const s = M.App.st, L = s.players.find(q => q.name === 'Léa').id; window.__d = M.Bot.decide; M.Bot.decide = (st, pid) => (st.offers ? null : { k: 'trade', to: L, give: [O[1][2]], get: [O[0][2]], cash: 40 }); M.App.botWait = 0; return s.players[s.turn].name === bot; }, [bot, O]); await revoir(p);
    ok('offre d\'un bot à Léa', dec && await till(p, () => M.App.modalKind === 'offer' && !M.App.busy));
    await till(p, () => (M.App.dealKey || '').endsWith('trade')); await p.evaluate(() => { M.App.dealSince -= 46000; }); ok('sans réponse, le bot retire son offre', await till(p, () => !M.App.st.trade && M.App.modalKind == null, null, 5000));
    await p.evaluate(() => { M.Bot.decide = window.__d; });
    // endetté : pas de cadeau à un ami
    O = await table(p, ['Max', 'Léa']); await p.evaluate(() => { const s = M.App.st; s.step = 'debt'; s.pend = { amt: 1500, to: 'bank', label: 'à la banque' }; }); const e = await p.evaluate(([O]) => { const s = M.App.st, L = s.players.find(q => q.name === 'Léa').id, me = s.players[s.turn].id; return [M.E.tradeErr(s, me, { to: L, give: [O[1][2]], get: [], cash: -10 }), M.E.tradeErr(s, me, { to: L, give: [O[1][2]], get: [], cash: -90 })]; }, [O]);
    ok('endetté : ni cadeau ni prix d\'ami', !!e[0] && e[1] === null, e);
    await p.close(); pages.length = 0;
  }

  console.log('— 2. en ligne');
  {
    const h = await mk(), g = await mk(); await patch(h); await patch(g);
    await h.fill('#h-name', 'Hote'); await clk(h, '[data-act=create]'); await h.waitForTimeout(400); const code = await h.evaluate(() => M.App.code);
    await g.fill('#h-name', 'Pote'); await g.fill('#h-code', code); await clk(g, '[data-act=join]'); await till(g, () => M.App.myPid);
    await h.check('#o-trade'); await clk(h, '[data-act=addbot]'); ok('l\'invité voit l\'option', await till(g, () => document.querySelector('#o-trade').checked && /Échanges entre joueurs\s: oui/.test(document.querySelector('#l-opts-ro').textContent)));
    await h.evaluate(() => { M.App.botWait = Date.now() + 1e9; }); await clk(h, '[data-act=start]'); await till(g, () => M.App.view.phase === 'play'); await calme(h); await calme(g);
    let O = await table(h, ['Pote', 'Hote']); await revoir(h); await h.evaluate(() => { const s = M.App.st; M.App.st.seq++; M.App.link.pub(M.App.base + 's', JSON.stringify({ hid: M.App.hid, term: M.App.term, v: M.PROTO || 11, seq: s.seq, ev: [], st: s }), true); });
    ok('l\'invité peut échanger', await till(g, () => !!document.querySelector('#panel [data-act=trade]:not(:disabled)')));
    await clk(g, '#panel [data-act=trade]'); await clk(g, '[data-act=tr-idea]'); const idee = await g.evaluate(() => M.App.tr); ok('« Une idée ? » propose quelque chose de valable', await g.evaluate(() => M.E.tradeErr(M.App.view, M.App.myPid, M.App.tr)) === null, idee);
    await g.evaluate(([O]) => { const v = M.App.view; Object.assign(M.App.tr, { to: v.players.find(q => q.name === 'Hote').id, give: [O[1][2]], get: [O[0][2]], cash: -50 }); }, [O]); await clk(g, '[data-act=tr-fair]'); await g.evaluate(() => { M.App.tr.cash = -50; }); await clk(g, '[data-act=tr-send]');
    ok('l\'hôte reçoit l\'offre', await till(h, () => M.App.modalKind === 'offer' && !M.App.busy)); ok('l\'invité attend', await till(g, () => /En attente de sa réponse/.test(document.querySelector('#panel').textContent)));
    await clk(h, '#modal [data-act=tradeYes]'); ok('accord vu des deux côtés', await till(h, () => !M.App.busy && !M.App.view.trade) && await till(g, () => !M.App.busy && !M.App.view.trade) && (await own(g, O[0].concat(O[1]))).join() === 'Pote,Pote,Pote,Hote,Hote,Hote' && (await own(h, O[0].concat(O[1]))).join() === 'Pote,Pote,Pote,Hote,Hote,Hote', [await cash(g, 'Pote'), await cash(h, 'Pote')]);
    ok('argent identique', await cash(g, 'Pote') === 950 && await cash(h, 'Hote') === 650);
    // l'hôte propose, le chrono de l'invité expire : refusé tout seul
    O = await table(h, ['Hote', 'Pote']); await h.evaluate(() => { M.App.st.opts.timer = 30; }); await revoir(h);
    await h.evaluate(([O]) => { const v = M.App.view; M.App.do({ k: 'trade', to: v.players.find(q => q.name === 'Pote').id, give: [O[1][2]], get: [O[0][2]], cash: 0 }); }, [O]);
    ok('l\'invité reçoit l\'offre de l\'hôte', await till(g, () => M.App.modalKind === 'offer' && !M.App.busy)); await calme(h);
    await h.evaluate(() => { M.App.clock.t -= 40000; }); ok('temps écoulé : offre refusée', await till(h, () => !M.App.st.trade, null, 4000) && await till(g, () => M.App.view && !M.App.view.trade && M.App.modalKind == null, null, 6000) && (await own(h, [O[0][2]]))[0] === 'Pote');
    // action trafiquée : un invité ne peut pas faire signer l'échange à la place de l'autre
    const t = await h.evaluate(([O]) => { const s = JSON.parse(JSON.stringify(M.App.st)), a = s.players[s.turn], b = s.players.find(q => q.name === 'Pote'); s.offers = 0; const L = []; L.push(M.E.act(s, a.id, { k: 'trade', to: b.id, give: ['x', -1, 999, O[1][2], O[1][2]], get: [O[0][2]], cash: 'abc' })); L.push(JSON.stringify(s.trade)); L.push(M.E.act(s, a.id, { k: 'tradeYes' }).err); L.push(M.E.act(s, a.id, { k: 'tradeCancel' }).ok); L.push(M.E.act(s, a.id, { k: 'trade', to: b.id, give: [O[0][2]], get: [], cash: -5 }).err); return L; }, [O]);
    ok('données bizarres nettoyées, signature réservée au destinataire', t[0].ok && JSON.parse(t[1]).give.length === 1 && JSON.parse(t[1]).cash === 0 && /pas proposé/.test(t[2]) && t[3] && /changé de propriétaire/.test(t[4]), t.slice(2));
    await h.close(); await g.close();
  }
  console.log('— 3. parties simulées avec échanges');
  { const p = await mk(700, 400); for (const id of ['lma', 'wtf']) { const r = await p.evaluate(id => { M.applyTheme(id, true); return M.Test.sim(40, 4, 30, 8000, 0.2, true); }, id); ok(id, !r.errors.length && !r.invariant && r.finished === 40 && r.trades.yes > 40, { finies: r.finished, trades: r.trades, rachats: r.deals.yes, err: r.errors }); } }
  await b.close(); console.log(bad ? `${bad} PROBLÈME(S)` : 'TOUT BON', ((Date.now() - T0) / 1000).toFixed(1) + ' s');
})();
