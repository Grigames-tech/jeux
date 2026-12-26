// Le singe en ligne : trois joueurs et un bot, chacun clique au hasard ; connexions coupées, pages rechargées, départs et retours.
// À la fin, tout le monde doit voir exactement la même partie, avec un seul hôte, et elle doit encore avancer.
// RELAIS=<dossier avec aedes et ws> node t28.js [graine] [secondes] [décalage de port] ; TROIS=Bob : ce joueur est en 3D
const { chromium } = require('playwright'), R = require('./relais.js');
const G0 = +process.argv[2] || 1, SEC = +process.argv[3] || 40, K = +process.argv[4] || 20, WEB = 8317 + K, REL = 9317 + K, U = `http://127.0.0.1:${WEB}/`;
(async () => {
  const T0 = Date.now(), srv = await R(null, WEB, REL), b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); let bad = 0, n = 0; const trace = [];
  const ok = (l, c, x) => { if (!c) bad++; console.log(c ? '  ok  ' : 'ÉCHEC ', l, x == null ? '' : JSON.stringify(x)); };
  const mul = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }, rnd = mul(G0 * 1000 + 7);
  const err = (q, t) => { bad++; console.log('ERR', q, t, '\n   derniers gestes : ' + trace.slice(-10).join(' → ')); };
  const ecoute = (p, nom) => { p.on('pageerror', e => err(nom, e.message + ' ' + (e.stack || '').slice(0, 300))); p.on('console', m => { if (m.type() === 'error' && !/favicon|WebSocket/.test(m.text() + (m.location() || {}).url)) err(nom, m.text().slice(0, 300)); }); };
  const regle = async p => { // relais de test, délais raccourcis en gardant les proportions ; un geste au hasard
    await p.evaluate(u => {
      M.Net.BROKERS.splice(0, 3, u, u, u); Object.assign(M.App.delay, { online: 9000, auto: 2500, lost: 6500, take: 4000, step: 2000, hold: 900 }); M.App.speed = 2.2; M.V3.skip = 14;
      window.__geste = a => { // ni « quitter », ni ce qui sort de la page : les départs sont décidés par le test
        const r = () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
        const non = /^(fullscreen|create|join|rejoin|resume-host|copyinvite|copycode|share|photo|leave|quit|confirm-yes|gfx|local|invite-go|invite-no|kick)$/, vis = e => { const q = e.getBoundingClientRect(); if (!q.width || !q.height || q.bottom < 0 || q.top > innerHeight || q.right < 0 || q.left > innerWidth) return false; const x = Math.min(innerWidth - 1, Math.max(0, q.left + q.width / 2)), y = Math.min(innerHeight - 1, Math.max(0, q.top + q.height / 2)), t = document.elementFromPoint(x, y); return !!t && (e === t || e.contains(t)); };
        const L = [...document.querySelectorAll('button, [role=button], label.m-chk, .tile, input[type=range]')].filter(e => !e.disabled && !non.test(e.dataset.act || '') && vis(e)); if (!L.length) return 'rien';
        const gros = L.filter(e => e.matches('#panel .btn.big, #cardshow .c-ok, #modal .btn.green')), e = gros.length && r() < 0.5 ? gros[Math.floor(r() * gros.length)] : L[Math.floor(r() * L.length)];
        if (e.type === 'range') { e.value = r() * 100; e.dispatchEvent(new Event('input', { bubbles: true })); } else e.click();
        return e.dataset.act || e.id || (e.className + '').split(' ')[0] || e.tagName;
      };
    }, `ws://127.0.0.1:${REL}`);
  };
  const joueur = async nom => {
    const c = await b.newContext({ viewport: { width: 1000, height: 640 } }), p = await c.newPage(); await p.goto(U + 'vide.html'); await p.evaluate(([n, g]) => { const d = (k, v) => localStorage.setItem(k, JSON.stringify(v)); d('magnat-gfx', g); d('magnat-xmas', false); d('magnat-speed', 2.2); d('magnat-name', n); }, [nom, nom === process.env.TROIS ? '3d' : '2d']); await p.close(); const J = { nom, c, p: null }; await ouvrir(J, ''); return J;
  };
  const ouvrir = async (J, hash) => { const q = await J.c.newPage(); ecoute(q, J.nom); await q.goto(U + hash); await regle(q); J.p = q; return q; };
  const clk = (p, s) => p.evaluate(s => { const e = document.querySelector(s); if (e) e.click(); return !!e; }, s), till = (p, f, a, ms) => p.waitForFunction(f, a, { timeout: ms || 9000, polling: 100 }).then(() => true, () => false);
  const etat = p => p.evaluate(() => { const A = M.App, s = A.st; return { mode: A.mode, term: A.term, seq: s && s.seq, phase: s && s.phase, moi: A.myPid, hote: s && s.host, ecran: ['home', 'lobby', 'game'].find(i => document.getElementById(i).classList.contains('on')), lien: !!(A.link && A.link.ok), attente: !!A.hold, takeIn: A.takeIn }; });
  // revenir dans la partie par le lien, comme un joueur qui rouvre la page
  const revenir = async (J, code) => { for (let i = 0; i < 3; i++) { if (!J.p || J.p.isClosed()) await ouvrir(J, '#' + code); const e = await etat(J.p); if (e.ecran !== 'home') return true; await clk(J.p, '[data-act=invite-go], [data-act=rejoin], #h-resume .btn'); if (await till(J.p, () => !document.getElementById('home').classList.contains('on'), null, 6000)) return true; await J.p.close(); } return false; };

  const P = [await joueur('Ana'), await joueur('Bob'), await joueur('Cleo')]; await clk(P[0].p, '[data-act=create]'); await till(P[0].p, () => M.App.mode === 'host' && document.querySelector('#lobby.on')); const code = await P[0].p.evaluate(() => M.App.code);
  for (const J of P.slice(1)) { await J.p.close(); await ouvrir(J, '#' + code); await clk(J.p, '[data-act=invite-go]'); await till(J.p, () => M.App.myPid && document.querySelector('#lobby.on')); }
  await clk(P[0].p, '[data-act=addbot]'); await P[0].p.evaluate(() => { M.App.st.opts.trade = true; }); await clk(P[0].p, '[data-act=start]'); for (const J of P) await till(J.p, () => M.App.view && M.App.view.phase === 'play' && document.querySelector('#game.on'));
  const t = Date.now(), quoi = { coupe: 0, recharge: 0, parti: 0 };
  while (Date.now() - t < SEC * 1000) {
    const J = P[Math.floor(rnd() * 3)], q = rnd(); n++;
    try {
      if (!J.p || J.p.isClosed() || (await etat(J.p)).ecran === 'home') { if (rnd() < 0.3) { await revenir(J, code); trace.push(J.nom + ' revient'); } }
      else if (q < 0.008) { srv.reseau.couper(await J.p.evaluate(() => M.App.cid)); quoi.coupe++; trace.push(J.nom + ' COUPURE'); }
      else if (q < (J.nom === process.env.TROIS ? 0.04 : 0.013)) { await J.p.close(); quoi.recharge++; trace.push(J.nom + ' FERME SA PAGE'); }
      else if (q < (J.nom === process.env.TROIS ? 0.044 : 0.017)) { await J.p.evaluate(() => { const k = s => { const e = document.querySelector(s); if (e) e.click(); }; k('[data-act=menu]'); k('#modal [data-act=leave]'); k('[data-act=confirm-yes]'); }); quoi.parti++; trace.push(J.nom + ' QUITTE'); }
      else trace.push(J.nom + ' ' + await J.p.evaluate(a => window.__geste(a), Math.floor(rnd() * 1e9)));
    } catch (e) { if (!/closed|destroyed/.test(e.message)) err(J.nom, e.message.slice(0, 300)); }
    await new Promise(r => setTimeout(r, 15 + rnd() * 90));
  }
  // le calme : tout le monde revient, on regarde si c'est bien la même partie
  for (const J of P) ok(J.nom + ' est dans la partie', await revenir(J, code), await etat(J.p));
  const Q = P.map(J => J.p); await Promise.all(Q.map(p => p.evaluate(() => { const c = document.querySelector('#modal [data-act=close]'); if (c) c.click(); })));
  let hotes = [], egal = false, vus = []; for (let i = 0; i < 160 && !(egal && hotes.length === 1); i++) { // les relèves en cours se terminent
    await new Promise(r => setTimeout(r, 200)); hotes = (await Promise.all(Q.map(etat))).filter(e => e.mode === 'host'); await Promise.all(Q.map(p => p.evaluate(() => { if (M.App.mode === 'host') M.App.botWait = Date.now() + 1500; const c = document.querySelector('#cardshow .c-ok'); if (c) c.click(); })));
    vus = await Promise.all(Q.map(p => p.evaluate(() => (M.App.busy || M.App.queue.length ? Math.random() + '' : JSON.stringify(M.App.view))))); egal = vus.every(v => v === vus[0]);
  }
  ok('un seul hôte', hotes.length === 1, await Promise.all(Q.map(etat))); ok('la même partie partout', egal);
  const chaque = await Promise.all(Q.map(p => p.evaluate(() => !!M.App.myPid))); ok('chacun a sa place', chaque.every(Boolean), chaque);
  const s0 = (await etat(Q[0])).seq, fini = () => etat(Q[0]).then(e => e.phase !== 'play'); for (let i = 0; i < 200 && (await etat(Q[0])).seq < s0 + 6 && !await fini(); i++) { for (const p of Q) await p.evaluate(() => { const k = s => { const e = document.querySelector(s); if (e && !e.disabled) { e.click(); return 1; } return 0; }; k('#cardshow .c-ok') || (['deal', 'trade'].includes(M.App.modalKind) && k('#modal [data-act=close]')) || k('#panel [data-act=handback]') || k('#panel [data-act=dealNo]') || k('#panel [data-act=tradeNo]') || k('#panel .btn.big:not(:disabled)') || k('#panel .btn:not(:disabled):not([data-act=manage]):not([data-act=trade])'); }); await new Promise(r => setTimeout(r, 120)); }
  ok('elle avance encore', (await etat(Q[0])).seq >= s0 + 6 || await fini(), [s0, await etat(Q[0]), await Q[0].evaluate(() => { const s = M.App.st; return { tour: s.players[s.turn].name, etape: s.step, dette: s.pend, offre: s.deal, echange: !!s.trade, panneau: document.querySelector('#panel').innerText.slice(0, 200) }; })]);
  console.log(bad ? bad + ' SOUCI(S)' : 'TOUT BON', n + ' gestes', JSON.stringify(quoi), 'manche ' + await Q[0].evaluate(() => M.App.view.round), ((Date.now() - T0) / 1000).toFixed(1) + ' s'); if (bad) console.log('   derniers gestes : ' + trace.slice(-25).join(' → '));
  await b.close(); srv.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.log('FAIL', e.message.slice(0, 500)); process.exit(1); });
