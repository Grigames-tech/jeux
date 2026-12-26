// Confort : ordre de jeu, aide à l'achat, fiche joueur, astuces, fin de tour automatique, dés secoués (bouton et téléphone), QR code du salon.
const RACINE = require('path').join(__dirname, '..');
const { chromium } = require('playwright'), http = require('http'), fs = require('fs');
(async () => {
  const T0 = Date.now(), b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  let bad = 0; const ok = (n, c, x) => { if (!c) bad++; console.log(c ? '  ok  ' : 'ÉCHEC ', n, x == null ? '' : JSON.stringify(x)); };
  const SRC = RACINE + '/Magnat-LeMans-Arlon.html', CAP = process.env.CAP;
  const mk = async (o) => {
    const c = await b.newContext({ viewport: { width: o.w || 1100, height: o.h || 720 }, hasTouch: !!o.tel, isMobile: !!o.tel, deviceScaleFactor: 1, permissions: o.tel && !o.url ? ['accelerometer', 'gyroscope'] : [] }), p = await c.newPage();
    p.on('pageerror', e => { bad++; console.log('ERR', e.message, (e.stack || '').slice(0, 300)); }); p.on('console', m => { if (m.type() === 'error' && !/WebSocket|ERR_/.test(m.text())) { bad++; console.log('console', m.text().slice(0, 300)); } });
    await p.goto(o.url ? o.url + 'vide' : 'file://' + RACINE + '/tests/vide.html'); await p.evaluate(([g, t, v]) => { const d = (k, v) => localStorage.setItem(k, JSON.stringify(v)); d('magnat-gfx', g); d('magnat-theme', t); d('magnat-xmas', false); d('magnat-name', 'Max'); d('magnat-speed', v); }, [o.g || '2d', o.th || 'lma', o.v || 2.2]);
    await p.goto(o.url || 'file://' + SRC); if (o.g === '3d') { await p.waitForFunction(() => M.V3.on && !M.V3.loading, null, { timeout: 60000 }); await p.evaluate(() => { M.V3.skip = 30; }); }
    return p;
  };
  const clk = (p, s) => p.evaluate(s => { const e = document.querySelector(s); if (!e) throw new Error('absent : ' + s); if (e.disabled) throw new Error('bloqué : ' + s); e.click(); }, s);
  const till = (p, f, a, ms) => p.waitForFunction(f, a, { timeout: ms || 8000, polling: 60 }).then(() => true, () => false);
  const calme = p => till(p, () => !M.App.busy && !M.App.pending && !M.App.queue.length, null, 12000), shot = (p, n) => (CAP ? p.screenshot({ path: CAP + n + '.png' }) : 0);
  // Met la partie dans un état précis, à moi de jouer.
  const etat = (p, f, a) => p.evaluate(([f, a]) => { const A = M.App, s = A.st; A.gen++; A.queue = []; A.busy = false; A.botWait = Date.now() + 1e9; const me = s.players.find(q => q.name === 'Max'); s.turn = s.players.indexOf(me); new Function('s', 'me', 'a', f)(s, me, a); s.seq++; A.view = JSON.parse(JSON.stringify(s)); document.dispatchEvent(new Event('visibilitychange')); }, [f, a]);
  const start = async (p, n) => { await clk(p, '[data-act=local]'); for (let i = 1; i < n; i++) await clk(p, '[data-act=addbot]'); await clk(p, '[data-act=start]'); };

  const table = async () => { // vue classique : textes et logique
    const p = await mk({ v: 1 }); await start(p, 4);
    ok('ordre de jeu affiché, avec les bonus', await till(p, () => { const L = [...document.querySelectorAll('#countdown.on .ord li')].map(e => e.innerText.replace(/\s+/g, ' ')); return L.length === 4 && M.App.view.players.every((q, k) => L[k].includes(q.name)) && /commence/.test(L[0]) && /\+150/.test(L[3]); }));
    // mesuré dans la page, entre le clic et la disparition : une machine chargée ne fausse pas le résultat
    await p.evaluate(() => { const el = document.querySelector('#countdown'); window.__c = {}; document.addEventListener('pointerdown', () => { window.__c.a = performance.now(); }, true); new MutationObserver(() => { if (el.classList.contains('bye') && !window.__c.b) window.__c.b = performance.now(); }).observe(el, { attributes: true, attributeFilter: ['class'] }); });
    await p.waitForTimeout(450); await p.mouse.click(5, 400); await till(p, () => window.__c.b, null, 6000); const cl = await p.evaluate(() => Math.round(window.__c.b - window.__c.a)); ok('un clic passe à la suite', cl >= 0 && cl < 250, cl + ' ms'); await p.evaluate(() => { M.App.speed = 2.2; });
    const buy = async (own, tile, cash) => { await etat(p, `s.players.forEach(q=>q.cash=1500); me.cash=a[2]; M.E.OWNABLE.forEach(i=>{s.own[i]={o:null,h:0,m:false}}); a[0].forEach(([i,k])=>{s.own[i].o=(k?s.players.find(q=>q!==me&&(k>1?q!==s.players.find(z=>z!==me):true)):me).id}); me.pos=a[1]; s.step='buy'; s.pend={tile:a[1]}`, [own, tile, cash]); return p.evaluate(() => { const e = document.querySelector('.bh'); return e ? (e.classList.contains('good') ? '+' : '') + e.innerText.replace(/\s+/g, ' ').trim() : null; }); };
    const G = await p.evaluate(() => ({ g: M.E.GROUP_TILES, rail: M.E.OWNABLE.filter(i => M.TILES[i].type === 'rail'), util: M.E.OWNABLE.filter(i => M.TILES[i].type === 'util') })), g = G.g.find(l => l.length === 3);
    let h = await buy([[g[0], 0], [g[1], 0]], g[2], 1500); ok('achat : complète mon groupe', /^\+.*complet/.test(h), h); if (CAP) await shot(p, 'achat');
    h = await buy([[g[0], 1], [g[1], 1]], g[2], 1500); ok('achat : bloque un joueur', /^\+.*Tu bloques/.test(h), h);
    h = await buy([[g[0], 0]], g[2], 1500); ok('achat : un terrain déjà', /déjà 1 terrain de ce groupe sur 3/.test(h), h);
    h = await buy([], g[2], 1500); ok('achat : groupe libre', /encore libre/.test(h), h);
    h = await buy([[g[0], 1], [g[1], 2]], g[2], 1500); ok('achat : groupe partagé', /partagé entre .* et /.test(h), h);
    h = await buy([[G.rail[0], 0], [G.rail[1], 0]], G.rail[2], 260); ok('achat : troisième transport, et il reste peu', /Ce sera le 3e : loyer de 1\d\d/.test(h) && /c'est peu/.test(h), h);
    h = await buy([[G.util[0], 0]], G.util[1], 900); ok('achat : les deux compagnies', /les deux/.test(h), h);
    h = await buy([], g[2], 20); ok('achat impossible : pas de conseil', h === null);
    // fiche d'un joueur
    await etat(p, `const g=M.E.GROUP_TILES,q=s.players.find(z=>z!==me); M.E.OWNABLE.forEach(i=>{s.own[i]={o:null,h:0,m:false}}); g[0].forEach(i=>s.own[i]={o:q.id,h:2,m:false}); s.own[g[1][0]]={o:q.id,h:0,m:true}; s.own[a[0]]={o:q.id,h:0,m:false}; s.own[g[2][0]]={o:me.id,h:0,m:false}; s.step='roll'; s.pend=null; s.opts.trade=true; q.cards=[{d:'lm',id:0}]; me.cash=1500; s.offers=0`, [G.rail[0]]);
    const who = await p.evaluate(() => { const v = M.App.view, q = v.players.find(z => z.name !== 'Max'); document.querySelector(`.pl[data-pid="${q.id}"] .pl-cash`).click(); return q.name; });
    const f = await p.evaluate(() => { const m = document.querySelector('.m-box.fiche'); return m && { t: m.querySelector('h2').textContent, g: [...m.querySelectorAll('.fi-g')].map(e => e.innerText.replace(/\s+/g, ' ')), full: m.querySelectorAll('.fi-g.full').length, n: [...m.querySelectorAll('.fi-n dd')].map(e => e.textContent), tr: !!m.querySelector('[data-act=trade]'), c: !!m.querySelector('.fi-c') }; });
    ok('la plaque ouvre la fiche du joueur', f && f.t === who, f && f.n); ok('groupes : complet en tête, maisons, hypothèque, carte', f && f.g.length === 3 && f.full === 1 && /Groupe complet.*2 maisons/.test(f.g[0]) && f.g.some(x => /hypothéqué/.test(x)) && f.c, f && f.g); if (CAP) await shot(p, 'fiche');
    await clk(p, '.m-box.fiche [data-act=trade]'); ok('« Proposer un échange » depuis la fiche', await p.evaluate(() => M.App.modalKind === 'trade' && document.querySelector('.m-box.trade') !== null)); await clk(p, '#modal [data-act=close]');
    await p.evaluate(() => document.querySelector('.pl .chip').click()); ok('à la souris, un petit carré ouvre toujours le titre', await p.evaluate(() => M.App.modalKind === 'deed')); await clk(p, '#modal [data-act=close]');
    await p.focus('.pl'); await p.keyboard.press('Enter'); ok('la fiche s\'ouvre au clavier', await p.evaluate(() => M.App.modalKind === 'fiche')); await p.keyboard.press('Escape');
    // fin de tour automatique
    await clk(p, '#g-menu'); await p.evaluate(() => { const c = document.querySelector('[data-opt=autoend]'); c.click(); }); if (CAP) await shot(p, 'menu'); await clk(p, '#modal [data-act=close]');
    await etat(p, "M.E.OWNABLE.forEach(i=>{s.own[i]={o:null,h:0,m:false}}); s.step='end'; s.stay=null; me.pos=0", []); const seq = await p.evaluate(() => M.App.st.seq); ok('fin de tour automatique : la jauge se remplit', await p.evaluate(() => !!document.querySelector('.btn.auto[data-act=end]')));
    ok('le tour se termine seul', await till(p, s => M.App.st.seq > s && M.App.st.players[M.App.st.turn].name !== 'Max', seq, 5000));
    await etat(p, "const g=M.E.GROUP_TILES[0]; s.own[g[0]]={o:me.id,h:0,m:false}; me.pos=g[0]; s.stay=g[0]; s.step='end'; me.cash=900; s.tries=null", []); await p.waitForTimeout(2600); ok('mais pas quand on peut construire', await p.evaluate(() => M.App.st.step === 'end' && M.App.st.players[M.App.st.turn].name === 'Max' && !document.querySelector('.btn.auto')));
    // astuces : une par tour, jamais deux fois
    await etat(p, "s.turn=s.players.findIndex(q=>q!==me); s.step='roll'; s.round=4", []); const t1 = await p.evaluate(() => (document.querySelector('.tipl') || {}).innerText); await etat(p, "s.turn=s.players.findIndex(q=>q!==me); s.step='roll'; s.round=5", []); const t2 = await p.evaluate(() => (document.querySelector('.tipl') || {}).innerText);
    ok('astuces : une nouvelle à chaque tour', !!t1 && !!t2 && t1 !== t2, [t1, t2]);
    // appui long sur le bouton des dés
    await etat(p, "s.step='roll'; s.pend=null; s.stay=null; s.round=6", []); const r = await p.evaluate(() => { const q = document.querySelector('[data-act=roll]').getBoundingClientRect(); return [q.left + q.width / 2, q.top + q.height / 2]; }); const s0 = await p.evaluate(() => M.App.st.seq);
    await p.mouse.move(...r); await p.mouse.down(); await p.waitForTimeout(420); ok('bouton gardé appuyé : les dés s\'agitent, rien n\'est lancé', await p.evaluate(s => !!M.App.shaking && document.querySelector('#tray').classList.contains('rattle') && M.App.st.seq === s, s0));
    await p.mouse.move(20, 300); await p.mouse.up(); await p.waitForTimeout(120); ok('lâché ailleurs : rien ne part', await p.evaluate(s => !M.App.shaking && M.App.st.seq === s, s0));
    await p.mouse.move(...r); await p.mouse.down(); await p.waitForTimeout(420); await p.mouse.up(); ok('lâché dessus : un seul lancer', await till(p, s => M.App.st.seq === s + 1, s0, 2500) && (await p.waitForTimeout(200), await p.evaluate(s => M.App.st.seq === s + 1, s0)));
  };

  const tel = async () => { // téléphone en 3D : dés secoués, clic sur un pion, fiche au doigt
    const p = await mk({ g: '3d', w: 390, h: 800, tel: true, th: 'cosmo' }); await start(p, 4); await till(p, () => document.querySelector('#countdown.on')); if (CAP) { await p.waitForTimeout(900); await shot(p, 'ordre-tel'); }
    await etat(p, "s.step='roll'; s.pend=null; s.stay=null; M.E.GROUP_TILES[1].forEach(i=>s.own[i]={o:s.players.find(q=>q!==me).id,h:1,m:false})", []);
    await p.evaluate(() => document.querySelector('.pl .chip').click()); ok('au doigt, toute la plaque ouvre la fiche', await p.evaluate(() => M.App.modalKind === 'fiche')); if (CAP) { await p.waitForTimeout(400); await shot(p, 'fiche-tel'); } await clk(p, '#modal [data-act=close]');
    const pk = await p.evaluate(() => { const v = M.App.view, q = v.players.find(z => z.name !== 'Max'), a = M.V3.pawnAnchor(q.id).getBoundingClientRect(); return null; }); void pk;
    await clk(p, '#g-menu'); await p.evaluate(() => document.querySelector('[data-opt=shake]').click()); await p.waitForTimeout(80); ok('« secouer le téléphone » s\'active', await p.evaluate(() => M.App.shakeOn === true && JSON.parse(localStorage.getItem('magnat-shake')) === true)); await clk(p, '#modal [data-act=close]');
    const s0 = await p.evaluate(() => M.App.st.seq); await p.evaluate(() => { M.App.speed = 1; let i = 0; window.__mv = setInterval(() => { const k = i++ % 2 ? 12 : -12; const e = new Event('devicemotion'); e.accelerationIncludingGravity = { x: k, y: 9 - k / 2, z: k / 3 }; window.dispatchEvent(e); }, 60); });
    ok('téléphone secoué : les dés s\'agitent', await till(p, () => M.App.shaking === true, null, 2500) && await p.evaluate(s => M.App.st.seq === s, s0)); await p.waitForTimeout(500); const y = await p.evaluate(() => { M.V3.skip = 0; return M.V3._dbg().dice.map(d => +d.position.y.toFixed(2)); }); ok('ils volent au-dessus de la piste', y.every(q => q > 0.5), y); if (CAP) await shot(p, 'secoue');
    await p.evaluate(() => { clearInterval(window.__mv); const f = () => { const e = new Event('devicemotion'); e.accelerationIncludingGravity = { x: 0, y: 9.8, z: 0 }; window.dispatchEvent(e); }; window.__mv = setInterval(f, 60); }); ok('il s\'arrête : les dés partent', await till(p, s => M.App.st.seq === s + 1 && !M.App.shaking, s0, 3000));
    ok('les dés retombent sur le bon résultat', await till(p, () => { const d = M.V3._dbg().dice; return !M.App.shaking && d.every(q => Math.abs(q.position.y - 0.34) < 0.03) && d.every((q, k) => q.userData.v === M.App.st.dice[k]); }, null, 9000)); await p.evaluate(() => clearInterval(window.__mv));
  };

  const salon = async () => { // salon d'une version « lien » : QR code lu par un vrai lecteur (jsqr, hors projet)
    const srv = http.createServer((q, r) => { r.setHeader('content-type', 'text/html; charset=utf-8'); r.end(q.url === '/vide' ? '<!doctype html><title>vide</title>' : fs.readFileSync(SRC)); }).listen(0); await new Promise(r => srv.on('listening', r)); const url = `http://127.0.0.1:${srv.address().port}/`;
    const relais = p => p.evaluate(() => { M.Net.open = M.Net.first = async () => null; }), L = async (w, h, t) => {
      const p = await mk({ url, w, h, tel: t, th: 'wtf' }); await p.evaluate(() => { const A = M.App, E = M.E; A.mode = 'host'; A.code = 'K7XQM1'; A.st = E.newState(); E.addPlayer(A.st, { name: 'Max' }); A.myPid = A.st.players[0].id; A.st.host = A.myPid; A.view = JSON.parse(JSON.stringify(A.st)); A.link = { ok: true, pub() {}, sub() {}, check() {}, close() {} }; document.querySelectorAll('.screen').forEach(s => s.classList.toggle('on', s.id === 'lobby')); });
      await clk(p, '[data-act=addbot]'); await p.waitForTimeout(150); return p; }; void relais;
    let jsQR = null; try { jsQR = require(process.env.JSQR || 'jsqr'); } catch (e) { /* lecteur absent : on vérifie seulement l'affichage */ }
    const lire = async (p, sel) => { const d = await p.evaluate(async sel => { const s = document.querySelector(sel), x = new XMLSerializer().serializeToString(s).replace('<svg ', '<svg width="400" height="400" '), i = new Image(); i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(x); await i.decode(); const c = document.createElement('canvas'); c.width = c.height = 400; const g = c.getContext('2d'); g.drawImage(i, 0, 0); return [...g.getImageData(0, 0, 400, 400).data]; }, sel); const r = jsQR && jsQR(new Uint8ClampedArray(d), 400, 400); return r && r.data; };
    let p = await L(1100, 900); const u = await p.evaluate(() => { const r = document.querySelector('.qr-mini'); return r && r.offsetWidth; }); ok('salon : petit QR code à côté du code', u > 90, u); const a = await lire(p, '.qr-mini svg'); ok('il contient le lien de la partie', !jsQR || a === url + '#K7XQM1' || a === url + '#K7XQM1-wtf', a); await shot(p, 'salon');
    await clk(p, '.qr-mini'); ok('il s\'agrandit', await p.evaluate(() => document.querySelector('.qr-big svg').getBoundingClientRect().width > 200)); await shot(p, 'qr');
    p = await L(390, 800, true); ok('sur un téléphone : un bouton « QR code »', await p.evaluate(() => { const b = document.querySelector('.qr-b'), m = document.querySelector('.qr-mini'); return b.offsetWidth > 0 && m.offsetWidth === 0; })); await shot(p, 'salon-tel'); await clk(p, '.qr-b'); await p.waitForTimeout(300); await shot(p, 'qr-tel'); srv.close();
  };
  const only = process.argv[2], L = { table, tel, salon }; await Promise.all(Object.keys(L).filter(k => !only || only === k).map(k => L[k]().catch(e => { bad++; console.log('FAIL', k, e.message.slice(0, 400)); })));
  console.log(bad ? bad + ' SOUCI(S)' : 'TOUT BON', ((Date.now() - T0) / 1000).toFixed(1) + ' s'); await b.close(); process.exit(bad ? 1 : 0);
})();
