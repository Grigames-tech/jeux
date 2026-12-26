// La 3D tient ses promesses : nombre d'ordres à la carte graphique, repos à 30 images, qualité adaptative, carte graphique perdue puis rendue.
const { chromium } = require('playwright');
(async () => {
  const t0 = Date.now(), b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  let bad = 0; const ok = (n, c, x) => { if (!c) bad++; console.log(c ? '  ok  ' : 'ÉCHEC ', n, x == null ? '' : JSON.stringify(x)); };
  const ouvre = async (w, h, tel, avant) => {
    const c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: !!tel }), p = await c.newPage();
    p.on('pageerror', e => { bad++; console.log('ERR', e.message, (e.stack || '').slice(0, 300)); }); p.on('console', m => { if (['error', 'warning'].includes(m.type()) && !/GPU stall|GL Driver|CONTEXT_LOST|Context Lost|Context Restored/i.test(m.text())) { bad++; console.log(m.type(), m.text().slice(0, 300)); } });
    await p.goto('file://' + __dirname + '/vide.html'); await p.evaluate(() => { const d = (k, v) => localStorage.setItem(k, JSON.stringify(v)); d('magnat-gfx', '3d'); d('magnat-theme', 'lma'); d('magnat-xmas', true); d('magnat-name', 'Max'); });
    if (avant) await p.addInitScript(avant);
    await p.goto('file://' + __dirname + '/../Magnat-LeMans-Arlon.html'); await p.waitForFunction(() => M.V3.on && !M.V3.loading, null, { timeout: 60000 }); return p;
  };
  const joue = async p => { await p.evaluate(() => { document.querySelector('[data-act=local]').click(); for (let i = 0; i < 3; i++) document.querySelector('[data-act=addbot]').click(); document.querySelector('[data-act=start]').click(); }); await p.waitForTimeout(700); await p.evaluate(() => { M.App.botWait = Date.now() + 1e9; }); await p.waitForTimeout(1500); };
  const garni = p => p.evaluate(() => { const A = M.App, s = A.st; A.gen++; A.queue = []; A.busy = false; const own = (i, k, h) => { s.own[i] = { o: s.players[k].id, h: h || 0, m: false }; }; [[1, 0, 2], [11, 1, 3], [12, 1, 3], [14, 1, 2], [16, 2, 5], [18, 2, 4], [19, 2, 4], [21, 3], [24, 3], [37, 3, 1], [39, 3, 2], [5, 0, 1], [13, 0], [28, 2]].forEach(x => own(...x)); s.opts.jackpot = true; s.pot = 600; s.turn = s.players.findIndex(q => !q.bot); s.step = 'roll'; s.pend = s.deal = null; s.seq++; A.view = JSON.parse(JSON.stringify(s)); document.dispatchEvent(new Event('visibilitychange')); });

  // 1. budget par plateau, en changeant de plateau en pleine partie
  const p = await ouvre(320, 240); await joue(p); await garni(p);
  for (const [t, max] of [['cosmo', 290], ['wtf', 210], ['cine', 240], ['lma', 170]]) {
    await p.evaluate(t => M.V3.setTheme(t), t); await p.waitForFunction(t => M.V3._dbg().sceneId === t && !M.V3.loading, t, { timeout: 30000 }); await p.waitForTimeout(900);
    const n = await p.evaluate(() => new Promise(r => { let m = 0, k = 0; const f = () => { m = Math.max(m, M.V3._dbg().calls); if (++k < 40) requestAnimationFrame(f); else r(m); }; f(); }));
    ok(`${t} : ordres par image, ombres comprises`, n > 40 && n <= max, n);
  }
  ok('un portrait par figurine', await p.evaluate(() => Object.keys(M.V3.thumbs).length === M.COLORS.length && Object.values(M.V3.thumbs).every(x => x.length > 3000)));
  // mémoire : dix changements de plateau ne laissent rien traîner
  const mem = () => p.evaluate(() => { const m = M.V3._dbg().mem; return [m.geometries, m.textures]; }), m0 = await mem();
  for (const t of ['cosmo', 'wtf', 'cine', 'lma', 'cosmo', 'lma', 'wtf', 'lma']) { await p.evaluate(t => M.V3.setTheme(t), t); await p.waitForFunction(t => M.V3._dbg().sceneId === t && !M.V3.loading, t, { timeout: 30000 }); }
  await p.waitForTimeout(900); const m1 = await mem(); ok('mémoire stable après huit changements', m1[0] <= m0[0] + 6 && m1[1] <= m0[1] + 4, [m0, m1]);
  // des changements demandés coup sur coup : le dernier gagne
  await p.evaluate(() => { ['cosmo', 'wtf', 'cine', 'lma', 'wtf'].forEach((t, i) => setTimeout(() => M.V3.setTheme(t), i * 60)); }); await p.waitForTimeout(400); await p.waitForFunction(() => M.V3._dbg().sceneId === 'wtf' && !M.V3.loading, null, { timeout: 30000 }).catch(() => 0);
  ok('clics rapides : le dernier plateau gagne', await p.evaluate(() => M.V3._dbg().sceneId === 'wtf' && !M.V3.loading && !document.querySelector('#gl').classList.contains('sw'))); await p.waitForTimeout(500);

  // 2. la carte graphique est reprise par le téléphone, puis rendue
  await p.evaluate(() => { window.__x = document.querySelector('#gl').getContext('webgl2').getExtension('WEBGL_lose_context'); window.__x.loseContext(); });
  ok('3D perdue : plateau classique', await p.waitForFunction(() => !M.V3.on && !document.body.classList.contains('v3'), null, { timeout: 5000 }).then(() => true, () => false));
  await p.waitForTimeout(400); await p.evaluate(() => window.__x.restoreContext());
  ok('3D rendue : elle revient seule', await p.waitForFunction(() => M.V3.on && document.body.classList.contains('v3'), null, { timeout: 8000 }).then(() => true, () => false)); await p.waitForTimeout(2500);
  const px = await p.evaluate(() => new Promise(r => requestAnimationFrame(() => { const g = document.querySelector('#gl'), c = document.createElement('canvas'); c.width = 32; c.height = 24; const x = c.getContext('2d'); M.V3._dbg().scene.onAfterRender = () => { M.V3._dbg().scene.onAfterRender = () => {}; x.drawImage(g, 0, 0, 32, 24); const d = x.getImageData(0, 0, 32, 24).data; let s = 0, v = new Set(); for (let i = 0; i < d.length; i += 4) { s += d[i] + d[i + 1] + d[i + 2]; v.add((d[i] >> 4) + ',' + (d[i + 1] >> 4)); } r([Math.round(s / 32 / 24 / 3), v.size]); }; })));
  ok('image complète après le retour', px[0] > 40 && px[1] > 12, px); await p.screenshot({ path: __dirname + '/captures/3d-retour.png' }); await p.context().close();

  // 3. qualité adaptative, avec une horloge simulée : on fait défiler les images à la main
  const pompe = () => { window.__q = []; window.__vrai = window.requestAnimationFrame.bind(window); window.requestAnimationFrame = f => { if (window.__pompe) { window.__q.push(f); return window.__q.length; } return window.__vrai(f); }; };
  // économie d'énergie : dès l'ouverture de la page, l'écran ne donne que 30 images par seconde
  const pompe30 = () => { window.__q = []; const vrai = window.requestAnimationFrame.bind(window); window.requestAnimationFrame = f => { if (window.__pompe) { window.__q.push(f); return window.__q.length; } return vrai(() => vrai(f)); }; };
  const q = await ouvre(200, 150, true, pompe30); await joue(q);
  const file = (ms, n, cap) => q.evaluate(([ms, n, cap]) => { M.V3.skip = 1e9; window.__pompe = true; let t = window.__t || performance.now() + 1e6; const L = []; for (let i = 0; i < n; i++) { const Q = window.__q; window.__q = []; const x = cap ? cap * (1 + (i % 7 === 0 ? 0.02 : 0)) : ms * (0.7 + 0.6 * ((i * 7919 % 13) / 13)) * (i % 11 === 0 ? 0.55 : 1); t += x; Q.forEach(f => f(t)); if (i % 90 === 89) L.push(+M.V3._dbg().quality.toFixed(2)); } window.__t = t; return L; }, [ms, n, cap]);
  await q.evaluate(() => new Promise(r => { window.__pompe = true; setTimeout(r, 200); }));
  const eco = await file(0, 1800, 33.35); ok('économie d\'énergie (30 images par seconde) : image toujours nette', eco.every(x => x === 1), eco.join(' '));
  await q.context().close();
  const r = await ouvre(200, 150, true, pompe); await joue(r); const file2 = (ms, n) => r.evaluate(([ms, n]) => { M.V3.skip = 1e9; window.__pompe = true; let t = window.__t || performance.now() + 1e6; const L = []; for (let i = 0; i < n; i++) { const Q = window.__q; window.__q = []; const k = M.V3._dbg().quality; t += i % 9 === 0 ? 16.7 : typeof ms === 'number' ? ms : 12 + ms[0] * k * k; Q.forEach(f => f(t)); if (i % 90 === 89) L.push(+M.V3._dbg().quality.toFixed(2)); } window.__t = t; return L; }, [ms, n]);
  await r.evaluate(() => new Promise(x => { window.__pompe = true; setTimeout(x, 200); }));
  const lourd = await file2([34], 2700); ok('image trop lourde : la résolution baisse, puis se stabilise', lourd[0] === 1 && lourd.at(-1) < 0.9 && lourd.at(-1) >= 0.5 && lourd.at(-1) === lourd.at(-5), lourd.join(' '));
  await r.context().close();
  const u = await ouvre(200, 150, true, pompe); await joue(u); await u.evaluate(() => new Promise(x => { window.__pompe = true; setTimeout(x, 200); }));
  const sature = await u.evaluate(() => { M.V3.skip = 1e9; let t = performance.now() + 1e6; const L = []; for (let i = 0; i < 2700; i++) { const Q = window.__q; window.__q = []; t += i % 9 === 0 ? 16.7 : 45; Q.forEach(f => f(t)); if (i % 90 === 89) L.push(+M.V3._dbg().quality.toFixed(2)); } return L; });
  ok('baisser l\'image n\'aide pas : on lui rend sa netteté', Math.min(...sature) <= 0.5 && sature.at(-1) === 1, sature.join(' ')); await u.context().close();

  // 4. téléphone : 30 images au repos, 60 dès que ça bouge ; ombres au ralenti au repos
  const v = await ouvre(160, 120, true, pompe); await joue(v); await v.evaluate(() => new Promise(x => { window.__pompe = true; setTimeout(x, 300); }));
  const cad = await v.evaluate(() => {
    const d = M.V3._dbg(), sun = d.scene.children.find(o => o.isDirectionalLight); let img = 0, omb = 0, val = false; Object.defineProperty(sun.shadow, 'needsUpdate', { get: () => val, set: x => { if (x) omb++; val = x; } });
    let t = performance.now() + 1e6; const tour = (n, pas, f) => { img = omb = 0; let c0; for (let i = 0; i < n; i++) { const Q = window.__q; window.__q = []; t += pas; if (f) f(i); const c = d.camS.x; Q.forEach(g => g(t)); } return [img, omb]; };
    d.scene.onBeforeRender = () => { img++; }; tour(400, 16.7); const repos = tour(120, 16.7), repos120 = tour(240, 8.35); const bouge = tour(120, 16.7, i => { d.user.az = i * 0.03; }), bouge120 = tour(240, 8.35, i => { d.user.az = i * 0.02; }); return { repos, repos120, bouge, bouge120 };
  });
  ok('au repos : 30 images par seconde', cad.repos[0] <= 62 && cad.repos[0] >= 55 && cad.repos120[0] <= 62, cad); ok('en mouvement : 60', cad.bouge[0] >= 115 && cad.bouge120[0] >= 115 && cad.bouge120[0] <= 125); ok('ombres au repos : moins de 20 par seconde', cad.repos[1] <= 40 && cad.repos[1] > 10);
  await v.context().close();
  console.log(bad ? bad + ' problème(s)' : '3D légère : tout est bon', ((Date.now() - t0) / 1000).toFixed(1) + ' s'); await b.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.log('FAIL', e.message.slice(0, 500)); process.exit(1); });
