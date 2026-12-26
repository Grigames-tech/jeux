// Le singe : il clique n'importe où, n'importe quand, change la taille de l'écran, tape au clavier. Aucune erreur permise, et la partie doit repartir ensuite.
// node t27.js [graine] [secondes] [plateaux] ; JEU=fichier.html ; FIN=1 : beaucoup de fins de partie
const RACINE = require('path').join(__dirname, '..');
const { chromium } = require('playwright');
const G0 = +process.argv[2] || 1, SEC = +process.argv[3] || 22, PL = (process.argv[4] || 'lma,cosmo,wtf,cine').split(',');
(async () => {
  const T0 = Date.now(), b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); let bad = 0, total = 0;
  const mul = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const singe = async (th, g, tel, graine) => {
    const rnd = mul(graine), qui = `${th} ${g} ${tel ? 'téléphone' : 'PC'} (graine ${graine})`, trace = [], c = await b.newContext({ viewport: tel ? { width: 390, height: 780 } : { width: 1100, height: 680 }, hasTouch: tel, isMobile: tel, acceptDownloads: true }), p = await c.newPage();
    const err = (t, s) => { bad++; console.log('ERR', qui, t, (s || '').slice(0, 420), '\n   derniers gestes : ' + trace.slice(-9).join(' → ')); };
    p.on('pageerror', e => err(e.message, e.stack)); p.on('console', m => { if (m.type() === 'error') err('console', m.text()); });
    await p.goto('file://' + RACINE + '/tests/vide.html'); await p.evaluate(([t, g]) => { const d = (k, v) => localStorage.setItem(k, JSON.stringify(v)); d('magnat-gfx', g); d('magnat-theme', t); d('magnat-xmas', false); d('magnat-name', 'Max'); d('magnat-speed', 2.2); }, [th, g]);
    await p.goto('file://' + (process.env.JEU || RACINE + '/Magnat-LeMans-Arlon.html')); if (g === '3d') await p.waitForFunction(() => M.V3.on && !M.V3.loading, null, { timeout: 60000 });
    await p.evaluate(gr => { // le hasard du jeu suit la graine ; une promesse qui échoue sans être rattrapée compte comme une erreur
      M.V3.skip = 14; let a = gr * 7919; Math.random = () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
      window.__geste = r => { // un geste au hasard parmi ce qui est visible et vraiment cliquable
        const non = /^(fullscreen|create|join|rejoin|resume-host|copyinvite|copycode|share|qr|invite-go)$/, vis = e => { const q = e.getBoundingClientRect(); if (!q.width || !q.height || q.bottom < 0 || q.top > innerHeight || q.right < 0 || q.left > innerWidth) return false; const x = Math.min(innerWidth - 1, Math.max(0, q.left + q.width / 2)), y = Math.min(innerHeight - 1, Math.max(0, q.top + q.height / 2)), t = document.elementFromPoint(x, y); return !!t && (e === t || e.contains(t)); };
        const L = [...document.querySelectorAll('button, [role=button], label.m-chk, .tile, select, input[type=range]')].filter(e => !e.disabled && !non.test(e.dataset.act || '') && vis(e)); if (!L.length) return 'rien';
        const gros = L.filter(e => e.matches('#panel .btn.big, #cardshow .c-ok, #modal .btn.green')), e = gros.length && r() < 0.42 ? gros[Math.floor(r() * gros.length)] : L[Math.floor(r() * L.length)];
        const nom = e.dataset.act || e.id || (e.dataset.i != null ? 'case ' + e.dataset.i : '') || (e.className + '').split(' ')[0] || e.tagName;
        if (e.tagName === 'SELECT') { e.selectedIndex = Math.floor(r() * e.options.length); e.dispatchEvent(new Event('change', { bubbles: true })); } else if (e.type === 'range') { e.value = r() * 100; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); } else e.click();
        return nom;
      };
    }, graine);
    const k = s => p.evaluate(s => { const e = document.querySelector(s); if (e) e.click(); }, s); const duo = () => p.evaluate(() => { const i = document.querySelector('#l-hname'); i.value = 'Lou'; document.querySelector('[data-act=addhuman]').click(); return M.App.st.players.length; }).then(n => { if (n !== 2) { bad++; console.log('ÉCHEC', qui, 'deuxième joueur pas ajouté', n); } }); await k('[data-act=local]'); if (graine % 2) await duo(); for (let i = 0; i < 2 + (graine + 1) % 2; i++) await k('[data-act=addbot]'); await k('[data-act=start]'); await p.waitForTimeout(300); // une fois sur deux, deux joueurs sur le même appareil
    const t = Date.now(); let n = 0, parties = 0;
    while (Date.now() - t < SEC * 1000) {
      const q = rnd(); n++;
      if (q < 0.03) { const s = tel ? [[390, 780], [360, 640], [780, 390], [667, 375]] : [[1100, 680], [1280, 600], [920, 600], [700, 900]], [w, h] = s[Math.floor(rnd() * s.length)]; await p.setViewportSize({ width: w, height: h }).then(() => trace.push(w + 'x' + h), () => p.evaluate(() => document.exitFullscreen && document.exitFullscreen().catch(() => {}))); }
      else if (q < 0.09) { const K = ['Escape', 'Enter', 'Space', 'ArrowRight', 'ArrowLeft', 'Tab'][Math.floor(rnd() * 6)]; await p.keyboard.press(K); trace.push(K); }
      else if (q < (process.env.FIN ? 0.2 : 0.12)) { // presque la fin : le dernier tour, une dette, une prison
        const f = process.env.FIN ? 0 : Math.floor(rnd() * 4); await p.evaluate(f => { const A = M.App, s = A.st; if (!s || s.phase !== 'play' || A.busy || A.mode !== 'local') return; if (f === 0 && s.opts.limit) s.round = s.opts.limit; else if (f === 1) s.players[s.turn].cash = 12; else if (f === 2) { s.opts.trade = true; M.E.OWNABLE.forEach((i, k) => { const L = s.players.filter(q => !q.out); if (!s.own[i].o && k % 3) s.own[i].o = L[k % L.length].id; }); } s.seq++; A.view = JSON.parse(JSON.stringify(s)); document.dispatchEvent(new Event('visibilitychange')); }, f); trace.push(['dernier tour', 'fauché', 'tout vendu', '-'][f]); }
      else if (q < (process.env.FIN ? 0.22 : 0.15) && !tel) { await p.mouse.move(200 + rnd() * 600, 150 + rnd() * 400); await p.mouse.down({ button: rnd() < 0.3 ? 'right' : 'left' }); await p.mouse.move(200 + rnd() * 600, 150 + rnd() * 400, { steps: 3 }); await p.mouse.up({ button: 'left' }); await p.mouse.up({ button: 'right' }); await p.mouse.wheel(0, rnd() * 400 - 200); trace.push('glisser'); }
      else trace.push(await p.evaluate(s => { let a = s; const r = () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; return window.__geste(r); }, Math.floor(rnd() * 1e9)).catch(e => { err('geste', e.message); return '!'; }));
      if (n % 12 === 0 && await p.evaluate(() => document.querySelector('#home').classList.contains('on'))) { parties++; await k('[data-act=local]'); if (graine % 2) await duo(); await k('[data-act=addbot]'); await k('[data-act=addbot]'); await k('[data-act=start]'); trace.push('nouvelle partie'); }
      await p.waitForTimeout(rnd() < 0.5 ? 20 : 40 + rnd() * 260);
    }
    // le singe s'arrête : une nouvelle partie entre bots doit se lancer et avancer normalement
    await p.evaluate(() => { const c = document.querySelector('#modal [data-act=close]'); if (c) c.click(); }); trace.push('FIN DU SINGE');
    const ok = await p.evaluate(async () => { const A = M.App, W = ms => new Promise(r => setTimeout(r, ms)), k = s => { const e = document.querySelector(s); if (e) e.click(); return !!e; }, on = s => document.querySelector(s).classList.contains('on');
      for (let essai = 0; essai < 3; essai++) { // la partie peut se finir toute seule entre deux vérifications
        if (on('#game') && A.st && A.st.phase === 'over') { // la fin est décidée : l'écran doit la montrer tout seul, puis on peut rejouer
          const t = Date.now(); while (Date.now() - t < 20000 && !(A.view && A.view.phase === 'over' && document.querySelector('[data-act=rematch]'))) { k('#cardshow .c-ok'); await W(100); }
          if (!k('[data-act=rematch]')) return { fin: 'jamais affichée', vue: A.view && A.view.phase, occupe: A.busy, file: A.queue.length, fenetre: A.modalKind, panneau: document.querySelector('#panel').innerText.slice(0, 200) };
        } await W(300); if (on('#home')) { k('[data-act=local]'); await W(100); } if (on('#lobby')) { k('[data-act=addbot]'); k('[data-act=addbot]'); await W(60); k('[data-act=start]'); } await W(600);
        if (on('#game') && A.st && A.st.phase === 'play') break;
      }
      if (!on('#game') || !A.st || A.st.phase !== 'play') return { ecran: [...document.querySelectorAll('.screen.on')].map(e => e.id).join(), phase: A.st && A.st.phase, fenetre: A.modalKind };
      A.speed = 40; A.st.players.forEach(q => { q.bot = true; }); const s0 = A.st.seq, t = Date.now(); while (Date.now() - t < 24000 && A.st.seq < s0 + 8 && A.st.phase === 'play') { A.botWait = 0; k('#cardshow .c-ok'); if (!A.busy) document.dispatchEvent(new Event('visibilitychange')); await W(60); }
      return A.st.seq >= s0 + 8 || A.st.phase === 'over' ? 1 : { bloque: A.st.seq - s0, occupe: A.busy, file: A.queue.length, etape: A.st.step, fenetre: A.modalKind, dette: A.st.pend, offre: !!A.st.deal, echange: !!A.st.trade }; });
    if (ok !== 1) { bad++; console.log('ÉCHEC', qui, 'la partie ne repart pas', JSON.stringify(ok), '\n   derniers gestes : ' + trace.slice(-9).join(' → ')); }
    total += n; await c.close(); console.log('  ', qui, n + ' gestes,', parties + ' parties relancées,', trace.filter(x => x === 'rematch').length + ' revanches,', trace.filter(x => x === 'photo').length + ' photos');
  };
  // l'impatient : « 3D » touché trois fois pendant qu'elle charge, puis « Classique », puis Noël : une seule 3D, et le dernier choix compte
  const impatient = async () => {
    const c = await b.newContext({ viewport: { width: 900, height: 600 } }), p = await c.newPage(), ok = (n, v, x) => { if (!v) bad++; console.log(v ? '  ok  ' : 'ÉCHEC ', n, x == null ? '' : JSON.stringify(x)); }; p.on('pageerror', e => { bad++; console.log('ERR impatient', e.message, (e.stack || '').slice(0, 300)); }); p.on('console', m => { if (m.type() === 'error') { bad++; console.log('console', m.text().slice(0, 300)); } });
    await p.goto('file://' + RACINE + '/tests/vide.html'); await p.evaluate(() => { const d = (k, v) => localStorage.setItem(k, JSON.stringify(v)); d('magnat-gfx', '2d'); d('magnat-theme', 'lma'); d('magnat-xmas', false); d('magnat-name', 'Max'); }); await p.goto('file://' + (process.env.JEU || RACINE + '/Magnat-LeMans-Arlon.html'));
    const g = v => p.evaluate(v => { const e = document.createElement('button'); e.dataset.act = 'gfx'; e.dataset.g = v; document.body.append(e); e.click(); e.remove(); }, v), noel = v => p.evaluate(v => { const e = document.createElement('input'); e.type = 'checkbox'; e.dataset.xmas = ''; e.checked = !v; document.body.append(e); e.click(); e.remove(); }, v), etat = () => p.evaluate(() => ({ on: M.V3.on, v3: document.body.classList.contains('v3'), des: M.V3._dbg().dice.length }));
    await g('3d'); await g('3d'); await p.waitForTimeout(150); await noel(true); await g('3d'); await g('2d'); await p.waitForFunction(() => M.V3.ready, null, { timeout: 60000 }); await p.waitForTimeout(500);
    const e1 = await etat(); ok('« Classique » choisi pendant le chargement : on y reste', !e1.on && !e1.v3 && e1.des === 2, e1);
    await g('3d'); await p.waitForFunction(() => M.V3.on, null, { timeout: 8000 }).catch(() => {}); const e2 = await etat(); ok('puis « 3D » : une seule 3D, deux dés', e2.on && e2.v3 && e2.des === 2, e2); await c.close();
  };
  // la 3D arrive en pleine partie (lien ouvert pendant le chargement) : l'écran se redessine à tout moment du chargement, sans erreur
  const pendant = async () => {
    const c = await b.newContext({ viewport: { width: 900, height: 600 } }), p = await c.newPage(), err = []; p.on('pageerror', e => err.push(e.message)); p.on('console', m => { if (m.type() === 'error') err.push(m.text().slice(0, 200)); }); const ok = (n, v, x) => { if (!v) bad++; console.log(v ? '  ok  ' : 'ÉCHEC ', n, x == null ? '' : JSON.stringify(x)); };
    await p.goto('file://' + RACINE + '/tests/vide.html'); await p.evaluate(() => { const d = (k, v) => localStorage.setItem(k, JSON.stringify(v)); d('magnat-gfx', '2d'); d('magnat-theme', 'wtf'); d('magnat-xmas', false); d('magnat-name', 'Max'); }); await p.goto('file://' + (process.env.JEU || RACINE + '/Magnat-LeMans-Arlon.html'));
    const n = await p.evaluate(async () => { const k = s => document.querySelector(s).click(), W = ms => new Promise(r => setTimeout(r, ms)); k('[data-act=local]'); k('[data-act=addbot]'); k('[data-act=addbot]'); k('[data-act=start]'); M.App.speed = 40; M.App.botWait = Date.now() + 1e9; const t0 = Date.now(); do { M.App.botWait = Date.now() + 1e9; await W(50); } while ((M.App.busy || M.App.queue.length) && Date.now() - t0 < 9000); const e = document.createElement('button'); e.dataset.act = 'gfx'; e.dataset.g = '3d'; document.body.append(e); e.click(); e.remove(); let n = 0; const t = Date.now(); while (!M.V3.on && Date.now() - t < 60000) { document.dispatchEvent(new Event('visibilitychange')); if (!M.App.busy) n++; await W(4); } return n; });
    ok('la 3D se charge pendant qu\'on joue : aucune erreur', !err.length && n > 1, err.length ? err.slice(0, 3) : n + ' affichages'); err.length = 0;
    const r = await p.evaluate(async () => { const A = M.App, W = ms => new Promise(r => setTimeout(r, ms)), T = M.V3.time; M.V3.skip = 14; let n = 0; M.V3.time = () => { n++; throw new Error('exprès'); }; A.speed = 40; A.st.players.forEach(q => { q.bot = true; }); const s0 = A.st.seq, t = Date.now(); while (Date.now() - t < 20000 && A.st.seq < s0 + 5) { A.botWait = 0; await W(60); } M.V3.time = T; return { erreurs: n > 0, avance: A.st.seq - s0 }; });
    ok('une erreur d\'affichage ne fige plus la partie', r.erreurs && r.avance >= 5, r); await c.close();
  };
  await impatient(); await pendant();
  const J = PL.flatMap((t, i) => [[t, i % 2 ? '2d' : '3d', false, G0 * 100 + i], [t, i % 2 ? '3d' : '2d', true, G0 * 100 + 50 + i]]);
  await Promise.all([0, 1, 2].map(async () => { for (let j; j = J.shift();) await singe(...j).catch(e => { bad++; console.log('FAIL', j.join(' '), e.message.slice(0, 400)); }); }));
  console.log(bad ? bad + ' SOUCI(S)' : 'TOUT BON', total + ' gestes', ((Date.now() - T0) / 1000).toFixed(1) + ' s'); await b.close(); process.exit(bad ? 1 : 0);
})();
