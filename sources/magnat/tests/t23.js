// Mise en page : à toutes les tailles d'écran, dans les deux vues, tous les boutons du panneau sont visibles et cliquables, rien ne déborde, le plateau reste dégagé.
// node t23.js [2d|3d] ; VOIR=dossier/ pour garder les images
const RACINE = require('path').join(__dirname, '..');
const { chromium } = require('playwright');
(async () => {
  const T0 = Date.now(), b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  let bad = 0, n = 0; const VOIR = process.env.VOIR;
  const PC = [[1920, 1080], [1536, 730], [1366, 650], [1280, 720], [1280, 600], [1024, 700], [920, 600]], TEL = [[390, 844], [360, 640], [320, 568], [844, 390], [740, 360], [667, 375], [932, 430], [768, 1024]];
  const PAN = {
    'dés': "s.step='roll'",
    'achat': "s.own[G[2]].o=null;s.step='buy';s.pend={tile:G[2]};me.pos=G[2]",
    'prison': "s.step='jail';me.jail=true;me.jt=1;me.pos=10;me.cards=[{d:'lm',id:0}]",
    'chez moi': "me.pos=G[0];s.stay=G[0];s.step='end'",
    'chez un autre': "me.pos=H[0];s.stay=H[0];s.step='end'",
    'rachat reçu': "s.turn=s.players.indexOf(L[0]);s.step='end';s.deal={from:L[0].id,to:me.id,tile:G[0],price:210}",
    'échange reçu': "s.turn=s.players.indexOf(L[0]);s.step='end';s.trade={from:L[0].id,to:me.id,give:[H[0],H[1]],get:[G[0]],cash:150}",
    'un bot joue': "s.turn=s.players.indexOf(L[1]);s.step='roll';s.round=7"
  };
  const run = async (mode, tel, th) => {
    const c = await b.newContext({ viewport: { width: 800, height: 600 }, hasTouch: tel, isMobile: tel }), p = await c.newPage(), qui = `${mode} ${tel ? 'téléphone' : 'PC'} ${th}`;
    p.on('pageerror', e => { bad++; console.log('ERR', qui, e.message, (e.stack || '').slice(0, 300)); });
    await p.goto('file://' + RACINE + '/tests/vide.html'); await p.evaluate(([t, g]) => { const d = (k, v) => localStorage.setItem(k, JSON.stringify(v)); d('magnat-gfx', g); d('magnat-theme', t); d('magnat-xmas', false); d('magnat-name', 'Maximilien'); d('magnat-speed', 2.2); }, [th, mode]);
    await p.goto('file://' + (process.env.JEU || RACINE + '/Magnat-LeMans-Arlon.html')); if (mode === '3d') { await p.waitForFunction(() => M.V3.on && !M.V3.loading, null, { timeout: 60000 }); await p.evaluate(() => { M.V3.skip = 6; }); }
    const clk = s => p.evaluate(s => document.querySelector(s).click(), s); await clk('[data-act=local]'); for (let i = 0; i < 4; i++) await clk('[data-act=addbot]'); await clk('[data-act=start]'); await p.waitForTimeout(300); await p.evaluate(() => document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))); await p.waitForTimeout(500);
    for (const [w, h] of tel ? TEL : PC) {
      await p.setViewportSize({ width: w, height: h }); await p.waitForTimeout(mode === '3d' ? 420 : 260);
      for (const k of Object.keys(PAN)) {
        await p.evaluate(f => { const A = M.App, s = A.st; A.gen++; A.queue = []; A.busy = false; A.botWait = Date.now() + 1e9; const me = s.players.find(q => q.name === 'Maximilien'), L = s.players.filter(q => q !== me), g3 = M.E.GROUP_TILES.filter(l => l.length === 3), G = g3[0], H = g3[1]; Object.assign(s, { turn: s.players.indexOf(me), deal: null, trade: null, stay: null, pend: null, offers: 0, tries: null, round: 6 }); s.opts.trade = true; me.jail = false; me.cards = []; me.cash = 1450; G.forEach(i => { s.own[i] = { o: me.id, h: 0, m: false }; }); H.forEach(i => { s.own[i] = { o: L[0].id, h: 0, m: false }; }); new Function('s', 'me', 'L', 'G', 'H', f)(s, me, L, G, H); s.seq++; A.view = JSON.parse(JSON.stringify(s)); document.dispatchEvent(new Event('visibilitychange')); }, PAN[k]);
        await p.waitForFunction(() => { const e = document.querySelector('#board'); return !e.classList.contains('turning') && !e.getAnimations().length; }, null, { timeout: 4000 }).catch(() => {}); // le plateau pivote vers le joueur : on attend qu'il soit posé
        const r = await p.evaluate(mode => {
          const R = e => { const q = e.getBoundingClientRect(); return { l: q.left, t: q.top, r: q.right, b: q.bottom, w: q.width, h: q.height }; }, pan = document.querySelector('#panel'), P = R(pan), out = [];
          if (P.h < 30) out.push('panneau absent');
          pan.querySelectorAll('.btn').forEach(e => { const q = R(e), ok = [[.5, .5], [.12, .5], [.88, .5], [.5, .15], [.5, .85]].every(([x, y]) => { const t = document.elementFromPoint(q.l + q.w * x, q.t + q.h * y); return t && (t === e || e.contains(t)); }); if (!ok) out.push('bouton caché : ' + e.innerText.trim() + ' ' + [q.l, q.t, q.r, q.b].map(Math.round)); if (e.scrollWidth > e.clientWidth + 1) out.push('texte coupé : ' + e.innerText.trim()); });
          { const L = ['.hr', '.who', '.rnd'].map(q => pan.querySelector('.ptop ' + q)).filter(Boolean).map(R); L.forEach((x, i) => L.slice(i + 1).forEach(y => { if (Math.min(x.r, y.r) - Math.max(x.l, y.l) > 1 && Math.min(x.b, y.b) - Math.max(x.t, y.t) > 1) out.push('heure, enseigne et tour se chevauchent'); })); }
          if (P.l < -1 || P.r > innerWidth + 1 || P.b > innerHeight + 1 || P.t < 0) out.push('panneau hors écran ' + [P.l, P.t, P.r, P.b].map(Math.round));
          if (document.documentElement.scrollWidth > innerWidth + 1) out.push('la page déborde en largeur : ' + document.documentElement.scrollWidth + ' ' + [...document.querySelectorAll('body *')].filter(e => { const q = R(e); if (q.r <= innerWidth + .5 || !q.w) return false; for (let a = e.parentElement; a && a !== document.body; a = a.parentElement) if (/hidden|clip|auto|scroll/.test(getComputedStyle(a).overflowX)) return false; return true; }).map(e => (e.id ? '#' + e.id : '') + '.' + (e.getAttribute('class') || e.tagName) + ' ' + Math.round(R(e).l) + '→' + Math.round(R(e).r)).slice(0, 6).join(', '));
          const land = innerWidth > innerHeight && innerHeight <= 520 && innerWidth >= 560, bar = R(document.querySelector('.topbar'));
          if (mode === '2d') { const c = document.querySelector('.center'), C = R(c), B = R(document.querySelector('#board')); if (pan.closest('.center') && (P.t < C.t - 1 || P.b > C.b + 1)) out.push('dépasse du centre du plateau'); if (land && (P.l < B.r || B.b > innerHeight + 1 || B.t < bar.b - 1)) out.push('plateau caché'); }
          else if (land) { const o = M.V3._dbg(), v = new o.X.THREE.Vector3(); o.cam.updateMatrixWorld(); window.__coins = [[-6.3, -6.3], [6.3, -6.3], [-6.3, 6.3], [6.3, 6.3]].map(([x, z]) => { v.set(x, 0, z).project(o.cam); return [Math.round((v.x + 1) / 2 * innerWidth), Math.round((1 - v.y) / 2 * innerHeight)]; }); }
          return { out, z: pan.style.zoom, h: Math.round(P.h), l: P.l, land };
        }, mode);
        n++; if (r.out.length) { bad++; console.log('ÉCHEC', qui, w + 'x' + h, k, r.out.join(' | '), r.z ? 'zoom ' + r.z : ''); }
        if (VOIR) await p.screenshot({ path: `${VOIR}${mode}-${w}x${h}-${k.replace(/[^a-zé]/g, '')}.png` });
      }
      if (mode === '3d' && w > h && h <= 520) { await p.evaluate(() => { M.V3.reset(); M.V3.skip = 0; }); /* le bord des cases : le cadre en bois, lui, peut dépasser un peu quand le pion en cours est tout au fond */ const cadre = () => { const o = M.V3._dbg(), v = new o.X.THREE.Vector3(), d = document.querySelector('#panel').getBoundingClientRect(); return { c: [[-6, -6], [6, -6], [-6, 6], [6, 6]].map(([x, z]) => { v.set(x, 0, z).project(o.cam); return [Math.round((v.x + 1) / 2 * innerWidth), Math.round((1 - v.y) / 2 * innerHeight)]; }), l: d.left, b: document.querySelector('.topbar').getBoundingClientRect().bottom, h: innerHeight }; }; let q = null, prev = ''; for (let k = 0; k < 40; k++) { await p.waitForTimeout(300); q = await p.evaluate(cadre); const t = JSON.stringify(q.c); if (k > 3 && t === prev) break; prev = t; } await p.evaluate(() => { M.V3.skip = 6; }); n++; const okc = q.c.every(([x, y]) => x > -6 && x < q.l + 6 && y > q.b - 10 && y < q.h + 2); if (!okc) { bad++; console.log('ÉCHEC', qui, w + 'x' + h, 'plateau 3D mal cadré', JSON.stringify(q)); } }
    }
    await c.close();
  };
  const only = process.argv[2], J = [['2d', false, 'lma'], ['2d', true, 'cosmo'], ['3d', true, 'wtf'], ['3d', false, 'cine']].filter(j => !only || j[0] === only);
  await Promise.all(J.map(j => run(...j).catch(e => { bad++; console.log('FAIL', j.join(' '), e.message.slice(0, 300)); })));
  console.log(bad ? bad + ' SOUCI(S)' : 'TOUT BON', n + ' vérifications', ((Date.now() - T0) / 1000).toFixed(1) + ' s'); await b.close(); process.exit(bad ? 1 : 0);
})();
