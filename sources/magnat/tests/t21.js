// Fin de partie : podium 3D, bilan, courbe, palmarès, série de victoires, photo ; et le temps qui passe (lumière et heure).
const RACINE = require('path').join(__dirname, '..');
const { chromium } = require('playwright');
(async () => {
  const T0 = Date.now(), b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  let bad = 0; const ok = (n, c, x) => { if (!c) bad++; console.log(c ? '  ok  ' : 'ÉCHEC ', n, x == null ? '' : JSON.stringify(x)); };
  const mk = async (g, th, w, h) => {
    const c = await b.newContext({ viewport: { width: w || 1100, height: h || 720 }, acceptDownloads: true }), p = await c.newPage();
    p.on('pageerror', e => { bad++; console.log('ERR', e.message, (e.stack || '').slice(0, 300)); }); p.on('console', m => { if (m.type() === 'error') { bad++; console.log('console', m.text().slice(0, 300)); } });
    await p.goto('file://' + RACINE + '/tests/vide.html'); await p.evaluate(([g, t]) => { const d = (k, v) => localStorage.setItem(k, JSON.stringify(v)); d('magnat-gfx', g); d('magnat-theme', t); d('magnat-xmas', false); d('magnat-name', 'Max'); }, [g, th]);
    await p.goto('file://' + (process.env.JEU || RACINE + '/Magnat-LeMans-Arlon.html'));
    if (g === '3d') { await p.waitForFunction(() => M.V3.on && !M.V3.loading, null, { timeout: 60000 }); await p.evaluate(() => { M.V3.skip = 30; }); }
    return p;
  };
  const clk = (p, s) => p.evaluate(s => { const e = document.querySelector(s); if (!e) throw new Error('absent : ' + s); if (e.disabled) throw new Error('bloqué : ' + s); e.click(); }, s);
  const till = (p, f, a, ms) => p.waitForFunction(f, a, { timeout: ms || 8000, polling: 80 }).then(() => true, () => false);
  // Joue toute la partie d'un trait dans le moteur, puis donne le résultat à l'interface.
  const fin = (p, lim) => p.evaluate(lim => {
    const A = M.App, E = M.E, s = A.st; A.gen++; A.queue = []; A.busy = false; A.botWait = Date.now() + 1e9; s.opts.limit = lim; s.players.forEach(q => { q.bot = true; }); let n = 0;
    while (s.phase === 'play' && n++ < 60000) { let pid = s.players[s.turn].id, a; if (s.deal) { pid = s.deal.to; a = { k: M.Bot.dealReply(s, pid) }; } else a = M.Bot.decide(s, pid); const o = E.act(s, pid, a); if (!o.ok) throw new Error(o.err); }
    s.players.forEach(q => { if (!q.ai) q.bot = false; }); s.seq += 1000; A.view = JSON.parse(JSON.stringify(s)); document.dispatchEvent(new Event('visibilitychange'));
    return { out: s.players.filter(q => q.out).length, win: E.playerById(s, s.winner).name, rank: E.ranking(s).map(q => q.name), hist: s.hist.length };
  }, lim);
  const start = async (p, n) => { await clk(p, '[data-act=local]'); for (let i = 1; i < n; i++) await clk(p, '[data-act=addbot]'); await clk(p, '[data-act=start]'); await p.waitForTimeout(250); };

  const plat = async () => { // vue classique : la logique du bilan
    const p = await mk('2d', 'lma'); ok('accueil sans palmarès au début', await p.evaluate(() => document.querySelector('#h-hall').hidden));
    await start(p, 4); const h0 = await p.evaluate(() => document.querySelector('.hr').innerText.replace(/\s/g, ' ')); ok('la partie part à 16 h', h0 === '16 h 00', h0);
    ok('une teinte du soir au tour 8', await p.evaluate(() => { const A = M.App; const r = A.st.round; A.busy = false; A.view.round = 8; document.dispatchEvent(new Event('visibilitychange')); const c = document.querySelector('#tod').style.getPropertyValue('--tod'); A.view.round = r; return /rgba\(255, \d+, \d+, 0\.\d+\)/.test(c) ? c : false; }));
    const r1 = await fin(p, 20); ok('le bilan s\'ouvre seul', await till(p, () => M.App.modalKind === 'over' && document.querySelector('#modal .cv-p path')));
    const d = await p.evaluate(() => { const q = s => [...document.querySelectorAll('#modal ' + s)]; return { rank: q('.rank .rk-n b').map(e => e.textContent), podi: q('.podi .po b').length, paths: q('.cv-p path').length, tr: q('.cv-t tbody tr').length, side: document.querySelector('#modal').classList.contains('side'), nan: /NaN|undefined/.test(document.querySelector('#modal').innerHTML), st: document.querySelector('.cv-s').textContent }; });
    ok('classement dans l\'ordre', JSON.stringify(d.rank) === JSON.stringify(r1.rank), d.rank); ok('podium dessiné, une courbe par joueur, tableau complet', d.podi === 3 && d.paths === 4 && d.tr === r1.hist, [d.podi, d.paths, d.tr]); ok('rien de cassé dans le texte', !d.nan && !d.side, d.st.slice(0, 80));
    await p.focus('.cv-g svg'); await p.keyboard.press('ArrowLeft'); const tip = await p.evaluate(() => { const t = document.querySelector('.cv-tip'); return t.hidden ? null : t.innerText.replace(/\n/g, ' '); }); ok('courbe : infobulle au clavier', /Tour 1\d/.test(tip || ''), tip);
    const bx = await p.evaluate(() => { const e = document.querySelector('.cv-g svg'); e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); return [r.left + 60, r.top + 80]; }); await p.mouse.move(bx[0], bx[1]); ok('courbe : infobulle à la souris', await p.evaluate(() => /Tour [0-3]\b|Départ/.test(document.querySelector('.cv-tip').innerText)));
    const dl = p.waitForEvent('download', { timeout: 15000 }); await clk(p, '#modal [data-act=photo]'); ok('photo souvenir', /magnat-.*\.jpg/.test((await dl).suggestedFilename()));
    // revanche : la série compte, l'éditeur du palmarès aussi
    await clk(p, '#modal [data-act=rematch]'); const w = await p.evaluate(() => ({ lob: document.querySelector('#lobby').classList.contains('on'), cups: [...document.querySelectorAll('#l-players .tag.win')].map(e => e.textContent), w: M.App.st.players.map(q => [q.name, q.w || 0]) }));
    ok('revanche : une victoire au compteur du vainqueur', w.lob && w.cups.length === 1 && w.cups[0] === '1' && w.w.find(x => x[1] === 1)[0] === r1.win, w.w);
    await clk(p, '[data-act=start]'); await p.waitForTimeout(250); ok('la coupe est sur la plaque pendant la partie', await p.evaluate(() => document.querySelectorAll('#g-players .tag.win').length === 1)); const r2 = await fin(p, 0); await till(p, () => M.App.modalKind === 'over' && document.querySelector('#modal .cv-p path'));
    const e = await p.evaluate(() => ({ ko: document.querySelectorAll('.cv-ko').length, tx: [...document.querySelectorAll('.rank strong')].map(x => x.textContent), cups: document.querySelectorAll('.rk-w').length })); ok('jusqu\'à la faillite : ruinés classés et courbes arrêtées', r2.out === 3 && e.ko === 3 && e.tx.slice(1).every(x => x === 'Ruiné') && e.cups >= 1, e);
    await clk(p, '#modal [data-act=hall]'); const hl = await p.evaluate(() => ({ rows: document.querySelectorAll('.hl tbody tr').length, games: document.querySelectorAll('.hl-l li').length, t: document.querySelector('.hl-s').innerText })); ok('palmarès : deux parties, une ligne par vrai joueur', hl.rows === 1 && hl.games === 2, hl);
    await p.evaluate(() => { M.App.view = JSON.parse(JSON.stringify(M.App.view)); document.dispatchEvent(new Event('visibilitychange')); }); ok('une même partie n\'est comptée qu\'une fois', await p.evaluate(() => JSON.parse(localStorage.getItem('magnat-palmares')).length === 2));
    await clk(p, '#modal [data-act=hall-clear]'); await clk(p, '#modal [data-act=confirm-yes]'); ok('palmarès effacé', await p.evaluate(() => !localStorage.getItem('magnat-palmares')));
  };
  const relief = async (th, w, h) => { // vue 3D : le podium
    const p = await mk('3d', th, w, h), n = th + ' : '; await start(p, 5); const f = await fin(p, th === 'lma' ? 0 : 20);
    ok(n + 'podium monté, vainqueur en haut', await till(p, () => M.V3.podiumOn() && M.App.modalKind === 'over', null, 26000));
    await till(p, () => getComputedStyle(document.querySelector('#dock')).visibility === 'hidden', null, 4000);
    const g = await p.evaluate(() => { const o = M.V3._dbg(), v = M.App.view, P = o.pawns, r = M.E.ranking(v).map(q => P[q.id]); return { y: r.map(q => +q.g.position.y.toFixed(2)), st: r.map(q => q.stage), dice: o.dice.map(d => d.visible), side: document.querySelector('#modal').classList.contains('side'), dock: getComputedStyle(document.querySelector('#dock')).visibility, podi: document.querySelectorAll('.podi').length, calls: o.calls }; });
    ok(n + 'hauteurs 1er > 2e > 3e > sol', g.y[0] > g.y[1] && g.y[1] > g.y[2] && g.y[2] > g.y[3] && g.y[3] === 0, g.y); ok(n + 'dés rangés, bilan sur le côté', !g.dice[0] && !g.dice[1] && g.side && g.dock === 'hidden' && !g.podi, g.calls + ' appels');
    await p.evaluate(() => document.dispatchEvent(new Event('visibilitychange'))); ok(n + 'un rafraîchissement ne fait pas descendre les pions', await p.evaluate(() => { const o = M.V3._dbg(); return o.pawns[M.App.view.winner].g.position.y > 0.9; }));
    await clk(p, '#modal [data-act=close]'); const c = await p.evaluate(() => { const o = M.V3._dbg(), v = M.App.view; return { on: M.V3.podiumOn(), dice: o.dice.every(d => d.visible), pawns: Object.keys(o.pawns).length, alive: v.players.filter(q => !q.out).length, y: Object.values(o.pawns).map(q => q.g.position.y) }; });
    ok(n + '« Revoir le plateau » range tout', !c.on && c.dice && c.pawns === c.alive && c.y.every(y => y === 0), c); await clk(p, '[data-act=showover]'); await p.waitForTimeout(200); ok(n + '« Classement » remet le podium en place', await p.evaluate(() => { const o = M.V3._dbg(); return M.V3.podiumOn() && o.pawns[M.App.view.winner].g.position.y > 0.9 && M.App.modalKind === 'over'; }));
    const dl = p.waitForEvent('download', { timeout: 20000 }); await clk(p, '#modal [data-act=photo]'); ok(n + 'photo du podium', !!(await dl)); 
    // quelqu'un clique « Rejouer » ou « Revoir le plateau » pendant que le podium se monte : à n'importe quel moment, aucune erreur
    const coupe = await p.evaluate(async () => { const L = M.App.view.players.map(q => ({ id: q.id, color: q.color, name: q.name })), out = []; M.V3.skip = 6; for (const d of [0, 120, 300, 480, 700, 760, 820, 900, 980, 1060, 1150, 1400, 2100, 3000, 3900]) { const r = M.V3.podium(L).then(x => (x === false ? 'ok' : 'monté'), e => 'ERR ' + e.message); await new Promise(z => setTimeout(z, d)); M.V3.podium(null); out.push(d + ' ms ' + await Promise.race([r, new Promise(z => setTimeout(() => z('sans fin'), 6000))])); } M.V3.skip = 30; return out.filter(x => !/ ok$/.test(x)); });
    ok(n + 'podium interrompu à tout moment : aucune erreur', !coupe.length, coupe);
    await clk(p, '#modal [data-act=rematch]'); await p.waitForTimeout(150); ok(n + 'revanche : plus de podium', await p.evaluate(() => !M.V3.podiumOn() && document.querySelector('#lobby').classList.contains('on')));
    return f;
  };
  const only = process.argv[2]; await Promise.all([!only || only === '2d' ? plat() : 0, !only || only === '3d' ? relief('lma').then(() => relief('wtf', 390, 800)) : 0].map(q => Promise.resolve(q).catch(e => { bad++; console.log('FAIL', e.message.slice(0, 400)); })));
  console.log(bad ? bad + ' SOUCI(S)' : 'TOUT BON', ((Date.now() - T0) / 1000).toFixed(1) + ' s'); await b.close(); process.exit(bad ? 1 : 0);
})();
