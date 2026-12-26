// Caméra 3D : à chaque case, de chaque côté, à toutes les tailles, le pion du joueur en cours reste visible (dés, déplacement, achat) ; zoom vers le pointeur ; la caméra reprend le jeu.
const RACINE = require('path').join(__dirname, '..');
const { chromium } = require('playwright');
(async () => {
  const T0 = Date.now(), b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); let bad = 0, n = 0;
  const ok = (l, c, x) => { if (!c) bad++; console.log(c ? '  ok  ' : 'ÉCHEC ', l, x === undefined ? '' : JSON.stringify(x)); };
  const run = async (tel, th, sizes) => {
    const c = await b.newContext({ viewport: { width: 900, height: 700 }, hasTouch: tel, isMobile: tel }), p = await c.newPage(); p.on('pageerror', e => { bad++; console.log('ERR', e.message, (e.stack || '').slice(0, 300)); });
    await p.goto('file://' + RACINE + '/tests/vide.html'); await p.evaluate(t => { const d = (k, v) => localStorage.setItem(k, JSON.stringify(v)); d('magnat-gfx', '3d'); d('magnat-theme', t); d('magnat-xmas', false); d('magnat-name', 'Maximilien'); }, th);
    await p.goto('file://' + RACINE + '/Magnat-LeMans-Arlon.html'); await p.waitForFunction(() => M.V3.on && !M.V3.loading, null, { timeout: 60000 }); await p.evaluate(() => { M.V3.skip = 1e9; });
    const clk = s => p.evaluate(s => document.querySelector(s).click(), s); await clk('[data-act=local]'); for (let i = 0; i < 3; i++) await clk('[data-act=addbot]'); await clk('[data-act=start]'); await p.waitForTimeout(300); await p.evaluate(() => document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))); await p.waitForTimeout(900);
    for (const [w, h] of sizes) {
      await p.setViewportSize({ width: w, height: h }); await p.waitForTimeout(420);
      const r = await p.evaluate(async () => {
        const A = M.App, s = A.st, me = s.players.find(q => q.name === 'Maximilien'), L = s.players.filter(q => q !== me); A.gen++; A.queue = []; A.busy = false; A.botWait = Date.now() + 1e9; const g = M.E.GROUP_TILES.find(l => l.length === 3);
        // le panneau le plus haut : un achat qui complète un groupe
        Object.assign(s, { turn: s.players.indexOf(me), deal: null, trade: null, stay: null, step: 'buy', pend: { tile: g[2] }, round: 6 }); s.own[g[0]] = { o: me.id, h: 0, m: false }; s.own[g[1]] = { o: me.id, h: 0, m: false }; s.own[g[2]].o = null; me.pos = g[2]; s.seq++; A.view = JSON.parse(JSON.stringify(s)); document.dispatchEvent(new Event('visibilitychange'));
        await new Promise(r => setTimeout(r, 120));
        const o = M.V3._dbg(), q = o.pawns[me.id], v = new o.X.THREE.Vector3(), P = document.querySelector('#panel').getBoundingClientRect(), bar = document.querySelector('.topbar').getBoundingClientRect(), W = document.querySelector('#g-wallet').getBoundingClientRect(), old = q.g.position.clone(), out = { n: 0, bad: [], worst: 1e9, loin: 0 };
        const px = (x, y, z) => { v.set(x, y, z).project(o.cam); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; }, un = o.follow.until, pid = o.follow.pid;
        for (let side = 0; side < 4; side++) { M.V3.setSide(side, true);
          for (let i = 0; i < 40; i++) { const t = o.X.TP[i]; q.g.position.set(t.x, 0, t.z);
            for (const [ph, mine] of [['dés'], ['pas', true], ['pas', false], ['repos']]) {
              o.follow.dice = ph === 'dés'; o.follow.mine = !!mine; o.follow.pid = me.id; const now = performance.now(); o.follow.until = ph === 'pas' ? now + 1e6 : 0; for (let k = 0; k < 130; k++) o.camera(0.05, now); o.cam.updateMatrixWorld();
              const a = px(t.x, 0, t.z), c = px(t.x, 1.0, t.z), side2 = innerWidth > innerHeight && innerHeight <= 520 && innerWidth >= 560; out.n++;
              const m = Math.min(a[1] - bar.bottom, c[1] - bar.bottom, side2 ? 1e9 : (a[0] > P.left - 14 && a[0] < P.right + 14 ? P.top - a[1] : 1e9), side2 ? P.left - a[0] : innerWidth - a[0], a[0], innerHeight - a[1], W.width && c[0] > W.left && c[1] < W.bottom ? -1 : 1e9);
              out.worst = Math.min(out.worst, m); if (m < (ph === 'repos' ? 0 : 4)) out.bad.push([side, i, ph, mine ? 'moi' : '', Math.round(a[0]), Math.round(a[1]), Math.round(m)].join(' '));
              if (ph === 'repos') out.loin = Math.max(out.loin, Math.hypot(o.camS.x, o.camS.z));
            } } }
        q.g.position.copy(old); o.follow.dice = false; o.follow.until = un; o.follow.pid = pid; M.V3.setSide(0, true); return Object.assign(out, { panel: Math.round(P.height) });
      });
      n += r.n; ok(`${th} ${w}x${h} : pion visible partout`, !r.bad.length, { panneau: r.panel, pire: Math.round(r.worst), decalage: +r.loin.toFixed(1), ratés: r.bad.length, ex: r.bad.slice(0, 3) });
    }
    if (!tel) { // zoom : le point visé ne bouge pas ; la caméra attend, puis reprend
      await p.setViewportSize({ width: 1366, height: 768 }); await p.waitForTimeout(500);
      const z = await p.evaluate(async () => {
        const o = M.V3._dbg(), v = new o.X.THREE.Vector3(), el = document.querySelector('#view3d canvas, canvas'), px = (x, y, z) => { o.cam.updateMatrixWorld(); v.set(x, y, z).project(o.cam); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; };
        const settle = now => { for (let k = 0; k < 130; k++) o.camera(0.05, now); }; o.follow.until = 0; M.V3.reset(); settle(performance.now()); const T = o.X.TP[13], a = px(T.x, 0, T.z), out = {};
        for (let i = 0; i < 9; i++) { el.dispatchEvent(new WheelEvent('wheel', { deltaY: -60, clientX: a[0], clientY: a[1], bubbles: true, cancelable: true })); for (let k = 0; k < 3; k++) o.camera(0.016, performance.now()); }
        settle(performance.now()); out.zoom = +o.user.zoom.toFixed(2); const b2 = px(T.x, 0, T.z); out.bouge = Math.round(Math.hypot(b2[0] - a[0], b2[1] - a[1])); out.pan = [o.user.px, o.user.pz].map(x => +x.toFixed(1));
        const pid = Object.keys(o.pawns)[0]; o.follow.pid = pid; o.follow.until = performance.now() + 1e6; o.camera(0.016, performance.now()); out.attend = o.user.zoom < 0.72; o.camera(0.016, performance.now() + 8000); out.reprend = o.user.zoom === 1 && o.user.px === 0;
        for (let i = 0; i < 6; i++) el.dispatchEvent(new WheelEvent('wheel', { deltaY: -60, clientX: a[0], clientY: a[1], bubbles: true, cancelable: true })); for (let i = 0; i < 12; i++) el.dispatchEvent(new WheelEvent('wheel', { deltaY: 60, clientX: 700, clientY: 400, bubbles: true, cancelable: true })); out.retour = [o.user.zoom, o.user.px, o.user.pz].map(x => +x.toFixed(2)); M.V3.reset(); o.follow.until = 0; return out;
      });
      ok('zoom : le point visé reste sous la souris', z.zoom < 0.4 && z.bouge <= 6, z); ok('la caméra attend, puis reprend le jeu', z.attend && z.reprend); ok('dézoomé : la vue est recentrée', z.retour[1] === 0 && z.retour[2] === 0, z.retour);
      const g = await p.evaluate(async () => { const o = M.V3._dbg(), el = document.querySelector('#view3d canvas, canvas'), P = (t, x, y, b, id) => el.dispatchEvent(new PointerEvent(t, { clientX: x, clientY: y, button: b, buttons: b === 2 ? 2 : 1, pointerId: id || 1, pointerType: id ? 'touch' : 'mouse', bubbles: true })); o.user.zoom = 0.45; for (let k = 0; k < 100; k++) o.camera(0.05, performance.now()); const az = o.user.az; P('pointerdown', 600, 400, 2); P('pointermove', 660, 430, 2); P('pointermove', 720, 460, 2); P('pointerup', 720, 460, 2); const r = [o.user.px, o.user.pz, o.user.az - az].map(x => +x.toFixed(2)); M.V3.reset(); return { r, modal: !!M.App.modalKind }; });
      ok('clic droit : la vue se déplace sans tourner', g.r[0] < -0.4 && g.r[1] < -0.2 && g.r[2] === 0 && !g.modal, g.r);
    }
    await c.close();
  };
  await Promise.all([run(false, 'lma', [[1920, 1080], [1366, 768], [1366, 650], [1100, 650], [920, 600]]), run(true, 'cine', [[390, 844], [360, 640], [844, 390], [667, 375], [768, 1024]])].map(q => q.catch(e => { bad++; console.log('FAIL', e.message.slice(0, 400)); })));
  console.log(bad ? bad + ' SOUCI(S)' : 'TOUT BON', n + ' positions', ((Date.now() - T0) / 1000).toFixed(1) + ' s'); await b.close(); process.exit(bad ? 1 : 0);
})();
