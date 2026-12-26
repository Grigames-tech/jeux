// En ligne, quand ça se passe mal : hôte qui disparaît, connexion gelée, joueur absent, ami en retard, chrono.
// RELAIS=<dossier avec aedes et ws> node t18.js [décalage de port] [numéros des scénarios]
const { chromium } = require('playwright'), R = require('./relais.js');
const K = +process.argv[2] || 0, WEB = 8317 + K, REL = 9317 + K, U = `http://127.0.0.1:${WEB}/`, ONLY = (process.argv[3] || '').split(',').filter(Boolean);
const T0 = Date.now();
(async () => {
  const srv = await R(null, WEB, REL), b = await chromium.launch();
  let bad = 0; const ok = (n, c, x) => { if (!c) bad++; console.log(c ? '  ok  ' : 'ÉCHEC ', n, x == null ? '' : JSON.stringify(x)); };
  const till = (p, f, a, ms) => p.waitForFunction(f, a, { timeout: ms || 6000, polling: 100 }).then(() => true, () => false);
  const clk = (p, s) => p.evaluate(s => { const e = document.querySelector(s); if (!e) throw new Error('absent : ' + s); e.click(); }, s);
  const toasts = p => p.evaluate(() => [...document.querySelectorAll('.toast')].map(t => t.textContent));
  let ctxs = [];
  const joueur = async name => {
    const c = await b.newContext({ viewport: { width: 1000, height: 640 } }); ctxs.push(c);
    const p = await c.newPage(); await p.goto(U + 'vide.html');
    await p.evaluate(n => { localStorage.setItem('magnat-gfx', '"2d"'); localStorage.setItem('magnat-xmas', 'false'); localStorage.setItem('magnat-speed', '2.2'); localStorage.setItem('magnat-name', JSON.stringify(n)); }, name);
    await p.close(); const q = await c.newPage(); q.nom = name; q.ctx = c; ecoute(q); return q;
  };
  const ecoute = p => { p.on('pageerror', e => { bad++; console.log('ERR', p.nom, e.message, (e.stack || '').slice(0, 300)); }); p.on('console', m => { if (m.type() === 'error' && !/favicon|WebSocket connection/.test(m.text() + (m.location() || {}).url)) { bad++; console.log('console', p.nom, m.text().slice(0, 200)); } }); };
  // délais raccourcis : mêmes règles, attentes divisées par quatre environ
  const ouvrir = async (p, hash) => {
    if (hash != null) await p.goto(U + hash); else await p.goto(U);
    await p.evaluate(u => { M.Net.BROKERS.splice(0, 3, u, u, u); Object.assign(M.App.delay, { online: 9000, auto: 2500, lost: 5500, take: 1500, step: 1500, hold: 900 }); }, `ws://127.0.0.1:${REL}`);
    return p;
  };
  const etat = p => p.evaluate(() => { const a = M.App, s = a.st; return { mode: a.mode, term: a.term, hold: !!a.hold, link: a.link && a.link.ok, takeIn: a.takeIn, seq: s && s.seq, phase: s && s.phase, moi: a.myPid, hote: s && s.host, tour: s && s.phase === 'play' && s.players[s.turn].name, j: s && s.players.map(q => q.name + (q.ai ? '[bot]' : q.bot ? '[remplacé]' : '')).join(' ') }; });
  // chacun joue ses coups comme un humain pressé ; « qui » : les pages actives
  const jouer = async (qui, ms, stop) => {
    const t = Date.now(); let n = 0;
    while (Date.now() - t < ms) {
      for (const p of qui) n += await p.evaluate(() => {
        const c = document.querySelector('#cardshow .c-ok'); if (c) { c.click(); return 1; }
        const x = M.App.modalKind === 'deal' && document.querySelector('[data-act=dealNo]:not(:disabled)'); if (x) { x.click(); return 1; }
        const q = document.querySelector('#panel .btn.big:not(:disabled)'); if (q) { q.click(); return 1; } return 0;
      }).catch(() => 0);
      if (stop && await stop()) return n;
      await qui[0].waitForTimeout(120);
    }
    return n;
  };
  const partie = async (noms, bots, opts) => {
    const P = []; for (const n of noms) P.push(await joueur(n));
    await ouvrir(P[0]); await clk(P[0], '[data-act=create]'); await till(P[0], () => M.App.mode === 'host' && document.querySelector('#lobby.on'));
    const code = await P[0].evaluate(() => M.App.code);
    for (const p of P.slice(1)) { await ouvrir(p, '#' + code); await clk(p, '[data-act=invite-go]'); if (!await till(p, () => M.App.view && M.App.myPid && document.querySelector('#lobby.on'))) console.log('  entrée ratée', p.nom, await etat(p)); }
    for (let i = 0; i < bots; i++) await clk(P[0], '[data-act=addbot]');
    if (opts) await P[0].evaluate(o => { Object.assign(M.App.st.opts, o); }, opts);
    return { P, code };
  };
  const lancer = async P => { await clk(P[0], '[data-act=start]'); for (const p of P) await till(p, () => M.App.view && M.App.view.phase === 'play' && document.querySelector('#game.on')); };
  const memes = async (n, P) => {
    // au repos, tout le monde voit exactement la même partie
    const h = []; for (const p of P) if (await p.evaluate(() => M.App.mode === 'host')) h.push(p);
    ok(n + ' : un seul hôte', h.length === 1, h.map(p => p.nom));
    await Promise.all(h.map(p => p.evaluate(() => { M.App.botWait = Date.now() + 1e9; })));
    let egal = false, vus;
    for (let k = 0; k < 150 && !egal; k++) { await P[0].waitForTimeout(150); vus = await Promise.all(P.map(p => p.evaluate(() => (document.querySelector('#cardshow .c-ok') && document.querySelector('#cardshow .c-ok').click(), M.App.busy || M.App.queue.length ? Math.random() + '' : JSON.stringify(M.App.view))))); egal = vus.every(v => v === vus[0]); }
    ok(n + ' : même partie partout', egal, egal ? await etat(P[0]) : await Promise.all(P.map(etat)));
    if (!egal) { // qui diffère, et sur quoi
      const D = await Promise.all(P.map(p => p.evaluate(() => { const A = M.App; return { v: A.view, d: { busy: A.busy, file: A.queue.length, seq: A.view.seq, st: A.st.seq, carte: !!document.querySelector('#cardshow.on, #cardshow:not([hidden]) .c-ok'), modal: A.modalKind, cache: document.hidden, vit: A.speed } }; })));
      const diff = (x, y, k, out) => { if (JSON.stringify(x) === JSON.stringify(y)) return out; if (x && y && typeof x === 'object' && typeof y === 'object') { new Set([...Object.keys(x), ...Object.keys(y)]).forEach(i => diff(x[i], y[i], k + '.' + i, out)); return out; } out.push(k + ' : ' + JSON.stringify(x) + ' / ' + JSON.stringify(y)); return out; };
      D.forEach((x, i) => console.log('   ', P[i].nom, JSON.stringify(x.d), i ? diff(D[0].v, x.v, '', []).slice(0, 6).join(' | ') : ''));
    }
    await Promise.all(h.map(p => p.evaluate(() => { M.App.botWait = 0; })));
  };
  // quitter d'un trait : menu, « Quitter », « Oui » (sinon une offre qui s'ouvre au même moment remplace le menu)
  const quitter = p => p.evaluate(() => { const k = s => document.querySelector(s).click(); k('[data-act=menu]'); k('#modal [data-act=leave]'); k('[data-act=confirm-yes]'); });
  // le premier dans l'ordre de jeu prend la suite : ce n'est pas toujours le même
  const relais = async (Q, ms) => { const t = Date.now(); for (;;) { for (const p of Q) if ((await etat(p)).mode === 'host') return p; if (Date.now() - t > ms) return null; await Q[0].waitForTimeout(100); } };
  const fin = async () => { for (const c of ctxs) await c.close().catch(() => {}); ctxs = []; };
  const S = {};

  S[1] = async () => { console.log('--- 1. l\'hôte ferme brutalement sa page : un invité prend la suite, l\'hôte revient à sa place');
    const { P, code } = await partie(['Ana', 'Bob', 'Cleo'], 1), [a, bo, c] = P; await lancer(P);
    ok('empreintes : aucun secret dans l\'état', await bo.evaluate(() => { const t = JSON.stringify(M.App.st); return M.App.st.players.filter(p => !p.ai).every(p => /^[0-9a-f]{24}$/.test(p.k)) && !t.includes(M.App.sec); }));
    await jouer(P, 7000); await memes('avant la coupure', P);
    const av = await etat(bo), t = Date.now();
    await a.close();
    ok('invités prévenus', await till(bo, () => M.App.takeIn != null, null, 9000), await bo.evaluate(() => (document.querySelector('.notice') || {}).textContent));
    ok('un invité prend la suite', await till(bo, () => M.App.mode === 'host', null, 15000) || await c.evaluate(() => M.App.mode === 'host'), ((Date.now() - t) / 1000).toFixed(1) + ' s');
    await till(c, () => M.App.hid === M.App.hid && M.App.term >= 2, null, 5000);
    ok('la partie n\'a pas reculé', (await etat(bo)).seq >= av.seq, [av.seq, (await etat(bo)).seq]);
    await memes('après la relève', [bo, c]);
    const rempl = () => bo.evaluate(() => M.App.st.players.some(p => p.name === 'Ana' && p.bot && p.auto)), s1 = (await etat(bo)).seq, n = await jouer([bo, c], 24000, async () => await rempl() && (await etat(bo)).seq > s1 + 4); // jusqu'au tour de l'absent, quel que soit l'ordre de jeu tiré
    ok('la partie continue sans l\'hôte', await rempl() && (await etat(bo)).seq > s1 + 4, [n, s1, await etat(bo)]);
    // l'ancien hôte rouvre le jeu : « Reprendre ma partie »
    const a2 = await a.ctx.newPage(); a2.nom = 'Ana'; a2.ctx = a.ctx; ecoute(a2); await ouvrir(a2, '#' + code);
    ok('le lien propose de reprendre', await a2.evaluate(() => document.querySelector('#h-invgo .btn').textContent), await a2.evaluate(() => document.querySelector('#h-invgo .btn').textContent));
    await clk(a2, '[data-act=invite-go]');
    ok('ancien hôte : revient comme joueur', await till(a2, () => M.App.mode === 'client' && M.App.myPid && document.querySelector('#game.on'), null, 9000), await etat(a2));
    ok('sa place lui est rendue', await till(bo, () => { const p = M.App.st.players.find(q => q.name === 'Ana'); return p && !p.bot; }, null, 9000), await etat(bo));
    ok('son panneau est complet', await a2.evaluate(() => [...document.querySelectorAll('.pl')].length === 4 && !document.querySelector('.notice.warn')), await a2.evaluate(() => (document.querySelector('#panel') || {}).innerText));
    await jouer([bo, c, a2], 6000); await memes('à trois de nouveau', [bo, c, a2]);
    await a2.screenshot({ path: __dirname + '/captures/ligne-retour.png' });
  };

  S[2] = async () => { console.log('--- 2. connexion de l\'hôte gelée (téléphone endormi), puis réveil : il s\'efface devant le nouvel hôte');
    const { P } = await partie(['Ana', 'Bob', 'Cleo'], 0), [a, bo, c] = P; await lancer(P); await jouer(P, 4000);
    const cid = await a.evaluate(() => M.App.cid); srv.reseau.geler(cid); const t = Date.now();
    ok('l\'hôte voit que sa connexion est morte', await till(a, () => !M.App.link.ok && M.App.hold, null, 25000), ((Date.now() - t) / 1000).toFixed(1) + ' s');
    ok('son panneau le dit, boutons coupés', await a.evaluate(() => /Connexion perdue/.test(document.querySelector('#panel').textContent) && !document.querySelector('#panel .btn.big:not(:disabled)')), await a.evaluate(() => document.querySelector('#panel').innerText));
    const nh = await relais([bo, c], 20000); ok('un invité prend la suite', !!nh, (nh && nh.nom) + ' ' + ((Date.now() - t) / 1000).toFixed(1) + ' s');
    await jouer([bo, c], 3000);
    srv.reseau.degeler(cid);
    ok('réveillé, l\'ancien hôte redevient joueur', await till(a, () => M.App.mode === 'client' && M.App.link.ok, null, 20000), await etat(a));
    ok('sans avoir perdu sa place', await till(a, () => !!M.App.myPid && !document.querySelector('.notice.warn'), null, 6000));
    await jouer(P, 5000); await memes('après le réveil', P);
  };

  S[3] = async () => { console.log('--- 3. l\'hôte coupe deux secondes : il garde la partie ; puis il quitte : relève immédiate');
    const { P } = await partie(['Ana', 'Bob', 'Cleo'], 1), [a, bo, c] = P; await lancer(P); await jouer(P, 3000);
    for (const p of P) await p.evaluate(() => { M.App.delay.take = 4000; }); // mêmes proportions que dans le vrai jeu : l'hôte met 1,7 s à revenir (0,8 s avant de réessayer, 0,9 s d'écoute)
    const cid = await a.evaluate(() => M.App.cid); srv.reseau.couper(cid);
    ok('reconnecté tout seul', await till(a, () => M.App.link.ok && !M.App.hold, null, 12000), await etat(a));
    ok('toujours hôte', (await etat(a)).mode === 'host' && (await etat(bo)).mode === 'client');
    await jouer(P, 3000); await memes('après une micro-coupure', P);
    await clk(a, '[data-act=menu]'); ok('le menu l\'explique', await a.evaluate(() => /un autre joueur fait tourner la partie/.test(document.querySelector('#modal').textContent)));
    await clk(a, '#modal [data-act=leave]'); ok('la question aussi', await a.evaluate(() => /La partie continue/.test(document.querySelector('#modal').textContent)));
    const t = Date.now(); await clk(a, '[data-act=confirm-yes]');
    const [N, X] = (await bo.evaluate(() => M.App.st.players.filter(p => /Bob|Cleo/.test(p.name))[0].name)) === 'Bob' ? [bo, c] : [c, bo]; // le premier dans l'ordre de jeu (tiré au sort) prend la suite
    const vite = await till(N, () => M.App.mode === 'host', null, 4000); ok('relève immédiate', vite, N.nom + ' ' + (Date.now() - t) + ' ms'); if (!vite) for (const p of P) console.log('   ', p.nom, JSON.stringify(await p.evaluate(() => { const a = M.App; return { mode: a.mode, hid: a.hid, term: a.term, off: a.hostOff && { age: Date.now() - a.hostOff.t, bye: a.hostOff.bye }, vu: Date.now() - a.hostSeen, calme: Date.now() - a.quietFrom, takeIn: a.takeIn, on: [...(a.onlineSet || [])], moi: a.myPid, ordre: a.st && a.st.players.map(q => q.id + q.name + (q.out ? '!' : '')).join(), hote: a.st && a.st.host }; })));
    ok('accueil : on peut revenir', await a.evaluate(() => [...document.querySelectorAll('#h-resume .btn')].map(x => x.textContent).join()), await a.evaluate(() => [...document.querySelectorAll('#h-resume .btn')].map(x => x.textContent)));
    const auto = () => N.evaluate(() => M.App.st.players.some(p => p.name === 'Ana' && p.auto)); await jouer([bo, c], 28000, auto); ok('un bot joue pour l\'hôte parti', await auto(), await etat(N));
    await clk(a, '#h-resume .btn'); ok('il revient', await till(a, () => M.App.mode === 'client' && M.App.myPid && document.querySelector('#game.on'), null, 9000)); ok('et reprend la main', await till(N, () => M.App.st.players.every(p => p.name !== 'Ana' || !p.bot), null, 9000), await etat(N));
    // deux relèves de suite : le nouvel hôte quitte aussi
    await quitter(N);
    ok('deuxième relève', await till(X, () => M.App.mode === 'host', null, 5000) || (await etat(a)).mode === 'host', [await etat(a), await etat(X)].map(x => x.mode + ' ' + x.term));
    await jouer([a, X], 4000); await memes('après deux relèves', [a, X]);
    // troisième relève : l'hôte ne « voit » plus personne (nouvelles perdues pendant une coupure) et quitte ; les autres reprennent sans attendre
    const [H, I] = (await etat(X)).mode === 'host' ? [X, a] : [a, X]; await H.evaluate(() => { M.App.seen = {}; }); await quitter(H);
    ok('hôte qui croit être seul : relève immédiate aussi', await till(I, () => M.App.mode === 'host', null, 3500), await etat(I));
  };

  S[4] = async () => { console.log('--- 4. un invité absent : un bot joue pour lui, il reprend dès son retour ; pilote automatique ; réveil');
    const { P, code } = await partie(['Ana', 'Bob'], 0), [a, bo] = P; await lancer(P);
    const son = await bo.evaluate(() => { window.__sons = []; const f = M.sfx; M.sfx = Object.assign(n => { window.__sons.push(n); return f(n); }, f); return 1; });
    // Bob ne fait rien : Ana joue jusqu'à ce que ce soit à lui
    await jouer([a], 20000, () => a.evaluate(() => !M.App.busy && M.App.st.players[M.App.st.turn].name === 'Bob' && !M.App.st.deal));
    ok('à Bob de jouer', await a.evaluate(() => M.App.st.players[M.App.st.turn].name) === 'Bob');
    ok('bouton « Réveiller » après un moment', await till(a, () => document.querySelector('[data-act=wake]'), null, 18000), await a.evaluate(() => (document.querySelector('[data-act=wake]') || {}).textContent));
    await clk(a, '[data-act=wake]'); ok('ça sonne chez Bob', await till(bo, () => [...document.querySelectorAll('.toast')].some(t => /Ana te réveille/.test(t.textContent)), null, 3000), await toasts(bo));
    ok('bouton en pause', await a.evaluate(() => document.querySelector('[data-act=wake]').disabled));
    // Bob ferme sa page
    await bo.close(); const t = Date.now();
    ok('un bot prend sa place', await till(a, () => M.App.st.players.some(p => p.name === 'Bob' && p.bot && p.auto), null, 15000), ((Date.now() - t) / 1000).toFixed(1) + ' s');
    await jouer([a], 5000);
    const b2 = await bo.ctx.newPage(); b2.nom = 'Bob'; b2.ctx = bo.ctx; ecoute(b2); await ouvrir(b2, '#' + code); await clk(b2, '[data-act=invite-go]');
    ok('de retour : il reprend la main', await till(a, () => M.App.st.players.every(p => !p.bot), null, 9000), await etat(a));
    await till(b2, () => M.App.myPid && document.querySelector('#game.on') && !M.App.busy && M.App.view.players.every(p => !p.bot), null, 9000);
    // pilote automatique
    await clk(b2, '[data-act=menu]'); ok('menu : laisser un bot jouer', await b2.evaluate(() => /Laisser un bot jouer/.test(document.querySelector('#modal').textContent)));
    await clk(b2, '[data-act=autopilot]'); ok('le bot joue pour lui', await till(b2, () => /Un bot joue à ta place/.test(document.querySelector('#panel').textContent), null, 5000), await etat(b2));
    await b2.screenshot({ path: __dirname + '/captures/ligne-pilote.png' });
    await jouer([a], 3000); await clk(b2, '[data-act=handback]'); ok('il reprend la main', await till(b2, () => M.App.st.players.every(p => !p.bot), null, 5000));
    await jouer([a, b2], 4000); await memes('à deux', [a, b2]);
  };

  S[5] = async () => { console.log('--- 5. un ami en retard regarde, puis prend la place d\'un bot');
    const { P, code } = await partie(['Ana', 'Bob'], 2), [a, bo] = P; await lancer(P); await jouer(P, 4000);
    const d = await joueur('Dan'); await ouvrir(d, '#' + code); await clk(d, '[data-act=invite-go]');
    ok('il voit la partie', await till(d, () => document.querySelector('#game.on') && !M.App.myPid, null, 9000)); await d.waitForTimeout(400);
    ok('on lui propose les bots', await d.evaluate(() => document.querySelectorAll('[data-act=seat]').length) === 2, [await toasts(d), await d.evaluate(() => (document.querySelector('.notice') || {}).innerText)]);
    await d.screenshot({ path: __dirname + '/captures/ligne-spectateur.png' });
    const av = await a.evaluate(() => { const p = M.App.st.players.find(q => q.ai); return [p.id, p.cash]; });
    await d.evaluate(id => document.querySelector(`[data-act=seat][data-pid=${id}]`).click(), av[0]);
    ok('assis à sa place', await till(d, id => M.App.myPid === id, av[0], 5000), await etat(d));
    ok('les autres le voient', await till(bo, () => M.App.view.players.some(p => p.name === 'Dan' && !p.bot), null, 5000));
    await jouer([a, bo, d], 7000); await memes('à trois', [a, bo, d]);
  };

  S[6] = async () => { console.log('--- 6. chrono : le coup se joue tout seul, la dette aussi');
    const { P } = await partie(['Ana', 'Bob'], 0, { timer: 30 }), [a, bo] = P;
    ok('réglage dans la salle', await a.evaluate(() => { const o = document.querySelector('#o-timer'); o.value = '30'; o.dispatchEvent(new Event('change')); return M.App.st.opts.timer; }) === 30); await bo.waitForTimeout(300);
    ok('les invités le lisent', await bo.evaluate(() => /Chrono\s: 30 secondes/.test(document.querySelector('#l-opts-ro').textContent)));
    await lancer(P); await a.waitForTimeout(1500);
    ok('barre du chrono', await a.evaluate(() => !!document.querySelector('.clock')) && await bo.evaluate(() => !!document.querySelector('.clock')));
    for (let k = 0; k < 4; k++) {
      const s0 = (await etat(a)).seq; await till(a, () => !M.App.busy && !M.App.queue.length, null, 9000);
      await a.evaluate(() => { M.App.clock.t = Date.now() - 32000; });
      if (!await till(a, s => M.App.st.seq > s, s0, 5000)) { ok('coup joué par le chrono n° ' + (k + 1), false, await etat(a)); break; }
    }
    ok('le chrono joue les coups', (await etat(a)).seq > 5, await etat(a)); ok('annoncé', await a.evaluate(() => M.App.view.log.length > 2));
    await till(a, () => !M.App.busy && !M.App.queue.length, null, 9000);
    // une dette que le temps règle
    await a.evaluate(() => { const s = M.App.st, p = s.players[s.turn]; M.App.gen++; M.App.queue = []; M.App.busy = false; s.deal = null; p.cash = 10; M.E.OWNABLE.slice(0, 4).forEach(i => { s.own[i] = { o: p.id, h: 0, m: false }; }); s.step = 'debt'; s.pend = { t: 'debt', amt: 60, to: 'bank', why: 'tax', label: 'à la banque' }; s.seq++; M.App.view = JSON.parse(JSON.stringify(s)); M.App.clock = { key: s.seq, t: Date.now() - 32000 }; });
    ok('dette réglée en hypothéquant', await till(a, () => M.App.st.step !== 'debt', null, 5000) && await a.evaluate(() => M.App.st.players.every(p => !p.out) && M.E.OWNABLE.some(i => M.App.st.own[i].m)), await etat(a));
  };

  S[7] = async () => { console.log('--- 7. salle d\'attente : l\'hôte ferme, un invité la garde ouverte ; départs et arrivées');
    const { P, code } = await partie(['Ana', 'Bob', 'Cleo'], 0), [a, bo, c] = P;
    await clk(c, '[data-act=leave]'); ok('un invité part : sa place se libère', await till(a, () => M.App.st.players.length === 2, null, 3000));
    await ouvrir(c, '#' + code); await clk(c, '[data-act=invite-go]'); await till(c, () => M.App.myPid && document.querySelector('#lobby.on'));
    await a.close(); ok('l\'hôte ferme : la salle survit', await till(bo, () => M.App.mode === 'host', null, 15000), await etat(bo));
    ok('le nouvel hôte peut lancer', await bo.evaluate(() => !document.querySelector('#l-hostbox').hidden && !document.querySelector('[data-act=start]').disabled));
    ok('étiquette « hôte » au bon endroit', await c.evaluate(() => [...document.querySelectorAll('#l-players li')].filter(x => /hôte/.test(x.textContent)).map(x => x.querySelector('.nm').textContent)).then(L => L.length === 1 && L[0] === 'Bob'));
    const a2 = await a.ctx.newPage(); a2.nom = 'Ana'; a2.ctx = a.ctx; ecoute(a2); await ouvrir(a2, '#' + code); await clk(a2, '[data-act=invite-go]');
    ok('l\'ancien hôte revient comme joueur', await till(a2, () => M.App.mode === 'client' && M.App.myPid && document.querySelector('#lobby.on'), null, 9000), await etat(a2));
    await clk(bo, '[data-act=start]'); ok('la partie se lance', await till(a2, () => M.App.view.phase === 'play' && document.querySelector('#game.on')) && await till(c, () => M.App.view.phase === 'play'));
    await jouer([bo, c, a2], 4000); await memes('lancée par le nouvel hôte', [bo, c, a2]);
    // fin de partie et revanche avec le nouvel hôte
    await bo.evaluate(() => { const s = M.App.st; s.opts.limit = 20; s.round = 20; s.turn = s.players.length - 1; s.step = 'end'; s.pend = null; s.deal = null; s.players[s.turn].jail = false; s.seq++; M.App.gen++; M.App.queue = []; M.App.busy = false; M.App.view = JSON.parse(JSON.stringify(s)); });
    await bo.evaluate(() => { const s = M.App.st, r = M.E.act(s, s.players[s.turn].id, { k: 'end' }); window.__r = r.err || 'ok'; }); await bo.evaluate(() => { M.App.view = JSON.parse(JSON.stringify(M.App.st)); }); srv.reseau.couper(await bo.evaluate(() => M.App.cid));
    await jouer([bo, c, a2], 2500);
    ok('fin vue par tous', await till(a2, () => M.App.view.phase === 'over', null, 9000) && await till(c, () => M.App.view.phase === 'over', null, 3000), await bo.evaluate(() => window.__r)); await bo.waitForTimeout(1200);
    await bo.evaluate(() => { document.querySelector('[data-act=rematch]') ? 0 : (M.App.overShown = false); }); await bo.evaluate(() => { const e = document.querySelector('[data-act=rematch]'); if (e) e.click(); });
    ok('revanche : retour en salle', await till(a2, () => M.App.view.phase === 'lobby', null, 6000), await etat(bo));
  };

  for (const k of Object.keys(S)) { if (ONLY.length && !ONLY.includes(k)) continue; try { await S[k](); } catch (e) { bad++; console.log('PANNE', k, e.message.slice(0, 400)); } await fin(); }
  console.log(bad ? bad + ' problème(s)' : 'coupures et relèves : tout est bon', ((Date.now() - T0) / 1000).toFixed(1) + ' s');
  await b.close(); srv.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.log('FAIL', e.message.slice(0, 500)); process.exit(1); });
