// Tom Frank commente : phrases complètes sur chaque plateau, bon moment, pas trop souvent, jamais sur le panneau ni hors de l'écran, coupable dans le menu.
// node t26.js ; VOIR=dossier/ pour garder les images
const RACINE = require('path').join(__dirname, '..');
const { chromium } = require('playwright');
(async () => {
  const T0 = Date.now(), b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); let bad = 0; const VOIR = process.env.VOIR;
  const ok = (l, c, x) => { if (!c) bad++; console.log(c ? '  ok  ' : 'ÉCHEC ', l, x === undefined ? '' : JSON.stringify(x)); };
  const open = async (th, g, w, h) => {
    const tel = Math.min(w, h) < 600, c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: tel, isMobile: tel }), p = await c.newPage(); p.on('pageerror', e => { bad++; console.log('ERR', th, g, e.message, (e.stack || '').slice(0, 300)); });
    await p.goto('file://' + RACINE + '/tests/vide.html'); await p.evaluate(([t, g]) => { const d = (k, v) => localStorage.setItem(k, JSON.stringify(v)); d('magnat-gfx', g); d('magnat-theme', t); d('magnat-xmas', false); d('magnat-name', 'Barthélemy-Léon9'); d('magnat-speed', 2.2); }, [th, g]);
    await p.goto('file://' + RACINE + '/Magnat-LeMans-Arlon.html'); if (g === '3d') { await p.waitForFunction(() => M.V3.on && !M.V3.loading, null, { timeout: 60000 }); await p.evaluate(() => { M.V3.skip = 8; }); }
    const k = s => p.evaluate(s => document.querySelector(s).click(), s); await k('[data-act=local]'); for (let i = 0; i < 3; i++) await k('[data-act=addbot]'); await k('[data-act=start]'); await p.waitForTimeout(400); await p.evaluate(() => document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))); await p.waitForTimeout(700);
    // une situation : à moi de jouer, tout est prêt pour un gros événement
    await p.evaluate(() => { const A = M.App, s = A.st; A.gen++; A.queue = []; A.busy = false; A.botWait = Date.now() + 1e9; const me = s.players.find(q => /^Barth/.test(q.name)), L = s.players.filter(q => q !== me); s.turn = s.players.indexOf(me); s.step = 'roll'; s.round = 6; s.seq += 40; me.cash = 1500; const g = M.E.GROUP_TILES[7]; g.forEach(i => { s.own[i] = { o: L[0].id, h: 3, m: false }; }); A.view = JSON.parse(JSON.stringify(s)); document.dispatchEvent(new Event('visibilitychange')); });
    return { c, p, k };
  };
  // un vrai coup : dés choisis (3 et 4), je tombe sur un terrain à gros loyer
  const loyer = async (p, k) => { const amt = await p.evaluate(() => { const A = M.App, s = A.st, i = M.E.GROUP_TILES[7][0]; s.players[s.turn].pos = (i + 33) % 40; s.seq++; A.view = JSON.parse(JSON.stringify(s)); document.dispatchEvent(new Event('visibilitychange')); const old = Math.random, L = [2.5 / 6, 3.5 / 6]; Math.random = () => (L.length ? L.shift() : old()); document.querySelector('#panel [data-act=roll]').click(); Math.random = old; return 0; }); return amt; };

  const textes = async () => {
    const { c, p } = await open('lma', '2d', 1366, 768);
    const r = await p.evaluate(() => { const out = { n: 0, long: [], peu: [], trous: [], q: [] }; ['lma', 'cosmo', 'wtf', 'cine'].forEach(t => M.Tom.genres.forEach(k => { const L = M.Tom.liste(t, k); if (L.length < 2) out.peu.push(t + ' ' + k); L.forEach(x => { out.n++; if (x.length > 78) out.long.push(x.length + ' ' + x); if (/\{(?![pq]\})/.test(x) || (x.match(/\{p\}/g) || []).length > 1) out.trous.push(x); if (/\{q\}/.test(x) && k !== 'loyer') out.q.push(x); if (/\{p\}/.test(x) && /marche|mitemps|dernier/.test(k)) out.q.push(x); }); })); return out; });
    ok('chaque moment a ses phrases, courtes et complètes', !r.long.length && !r.peu.length && !r.trous.length && !r.q.length, r);
    ok('même coup, même phrase chez tout le monde', await p.evaluate(() => { const suite = () => { M.Tom.raz(); return [['loyer', 40], ['prison', 45], ['prison', 60], ['faillite', 64], ['loyer', 90], ['loyer', 104]].map(([k, n]) => M.Tom.dit('wtf', k, n)); }; const a = suite(), b2 = suite(); return JSON.stringify(a) === JSON.stringify(b2) && a[1] === null && a[0] && a[2] && a[3] && a[4] !== a[5] ? a : false; }));
    await c.close();
  };
  const jeu = async () => { // une vraie partie de bots en vue classique : il parle, mais pas tout le temps
    const { c, p, k } = await open('lma', '2d', 1366, 768);
    await p.evaluate(() => { const A = M.App, s = A.st; A.gen++; A.queue = []; A.busy = false; A.botWait = 0; A.speed = 60; s.opts.trade = true; s.opts.limit = 14; s.round = 1; s.players.forEach(q => { q.bot = true; }); s.seq++; A.view = JSON.parse(JSON.stringify(s)); window.__t = []; window.__f = setInterval(() => { A.botWait = 0; const e = document.querySelector('.tomf'); if (e && !e.__vu) { e.__vu = 1; window.__t.push([A.view.seq, e.querySelector('p').lastChild.textContent.length, e.innerText.replace(/\s+/g, ' ').slice(0, 90)]); } const x = document.querySelector('#cardshow .c-ok'); if (x) x.click(); }, 30); document.dispatchEvent(new Event('visibilitychange')); });
    await p.waitForFunction(() => M.App.view.phase === 'over' || M.App.view.round > 13, null, { timeout: 40000 }).catch(() => {});
    const r = await p.evaluate(() => { clearInterval(window.__f); return { seq: M.App.view.seq, round: M.App.view.round, t: window.__t }; }); ok('partie de bots : il commente, avec mesure', r.t.length >= 2 && r.t.length <= r.seq / 5, { coups: r.seq, manche: r.round, commentaires: r.t.length, ex: r.t.slice(0, 5) });
    ok('noms en toutes lettres, pas de trou', r.t.every(x => !/[{}]|undefined|null|quelqu'un</.test(x[2]))); await c.close();
  };
  const place = async (th, g, sizes) => {
    const { c, p, k } = await open(th, g, sizes[0][0], sizes[0][1]);
    for (const [w, h, journal] of sizes) {
      await p.evaluate(j => { if (document.querySelector('#g-logbox').hidden === !!j) document.querySelector('#g-logbtn').click(); }, journal);
      await p.setViewportSize({ width: w, height: h }); await p.waitForTimeout(350);
      const r = await p.evaluate(async () => {
        const A = M.App, L = M.Tom.liste(M.THEME.id, 'loyer').concat(M.Tom.liste(M.THEME.id, 'groupe')), max = L.sort((a, b2) => b2.length - a.length)[0], old = M.Tom.dit; M.Tom.dit = () => max;
        const v = A.view, me = v.players.find(q => /^Barth/.test(q.name)); A.tom('loyer', me, me); for (let k = 0; k < 80 && !document.querySelector('.tomf'); k++) await new Promise(r2 => setTimeout(r2, 50)); M.Tom.dit = old; await Promise.all([...document.querySelectorAll('.tomf')].flatMap(x => x.getAnimations()).map(x => x.finished));
        const e = document.querySelector('.tomf'); if (!e) return { absent: true }; const R = x => { const q = x.getBoundingClientRect(); return [q.left, q.top, q.right, q.bottom].map(Math.round); }, a = R(e), hit = (x, y) => Math.min(x[2], y[2]) - Math.max(x[0], y[0]) > 1 && Math.min(x[3], y[3]) - Math.max(x[1], y[1]) > 1;
        const gene = ['#panel', '.vtools .icon-btn', '#g-wallet', '.topbar', '#g-logbox'].flatMap(s => [...document.querySelectorAll(s)].filter(x => x.offsetWidth).map(x => [s, R(x)])).filter(([, q]) => hit(a, q)).map(([s, q]) => s + ' ' + q);
        return { a, gene, hors: a[0] < 0 || a[1] < 0 || a[2] > innerWidth || a[3] > innerHeight, large: a[2] - a[0], haut: a[3] - a[1], clic: getComputedStyle(e).pointerEvents };
      });
      ok(`${th} ${g} ${w}x${h}${journal ? ' journal ouvert' : ''} : bout de papier bien placé`, !r.absent && !r.hors && !r.gene.length && r.clic === 'none' && r.haut < 150, r); if (VOIR) await p.screenshot({ path: `${VOIR}${th}-${g}-${w}x${h}${journal ? '-journal' : ''}.png` });
    }
    await c.close();
  };
  const vrai = async () => { // un vrai loyer de 250 et plus, en 3D ; puis coupé dans le menu
    const { c, p, k } = await open('wtf', '3d', 1366, 768); const c0 = await p.evaluate(() => M.App.view.players[M.App.view.turn].cash); await loyer(p, k);
    ok('gros loyer : il commente', await p.waitForFunction(() => { const e = document.querySelector('.tomf'); return e && /Tom Frank/.test(e.innerText) && e.innerText; }, null, { timeout: 20000 }).then(h => h.jsonValue()).catch(() => false));
    ok('le loyer était gros', c0 - await p.evaluate(() => { const v = M.App.view; return v.players.find(q => /^Barth/.test(q.name)).cash; }) >= 250);
    ok('puis le papier s\'en va', await p.waitForFunction(() => !document.querySelector('.tomf'), null, { timeout: 12000 }).then(() => true, () => false));
    await k('#g-menu'); const m = await p.evaluate(() => { const i = document.querySelector('[data-opt=tom]'); const avant = i.checked; i.click(); return [avant, i.checked, M.App.tomOff, localStorage.getItem('magnat-tom')]; }); ok('se coupe dans le menu, et ça reste', m[0] && !m[1] && m[2] && m[3] === 'false', m);
    ok('coupé : silence', await p.evaluate(async () => { M.Tom.raz(); M.App.tom('faillite', M.App.view.players[0]); await new Promise(r => setTimeout(r, 900)); return !document.querySelector('.tomf'); })); await c.close();
  };
  const S = { textes, jeu, a: () => place('cosmo', '3d', [[1366, 768], [1100, 650], [920, 600], [1366, 768, 1]]), b: () => place('cine', '3d', [[390, 844], [360, 640], [844, 390], [667, 375]]), c: () => place('lma', '2d', [[1920, 1080], [1366, 650], [1024, 700], [1920, 1080, 1], [1366, 768, 1], [1366, 650, 1], [1280, 600, 1]]), d: () => place('wtf', '2d', [[390, 844], [320, 568], [740, 360], [390, 844, 1]]), vrai };
  const only = process.argv[2] ? process.argv[2].split(',') : Object.keys(S), J = only.slice(); await Promise.all([0, 1, 2].map(async () => { for (let j; j = J.shift();) await S[j]().catch(e => { bad++; console.log('FAIL', j, e.message.slice(0, 400)); }); }));
  console.log(bad ? bad + ' SOUCI(S)' : 'TOUT BON', ((Date.now() - T0) / 1000).toFixed(1) + ' s'); await b.close(); process.exit(bad ? 1 : 0);
})();
