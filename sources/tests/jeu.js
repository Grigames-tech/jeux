// plusieurs joueurs dans le même salon : const { ouvre } = require('./jeu.js'); const J = await ouvre(3, { grand: [0] })
// à lancer d'abord, chacun dans sa fenêtre : node serveur.js ../.. 8123   et   node relais.mjs 9001   (GD_URL=<adresse> pour essayer un autre site)
const { chromium } = require('playwright'); require('fs').mkdirSync(require('path').join(__dirname, 'photos'), { recursive: true }); const NOMS = ['Camille', 'Sacha', 'Noa', 'Charlie', 'Alix', 'Lou'];
exports.ouvre = async (n, o = {}) => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--disable-features=LocalNetworkAccessChecks', '--autoplay-policy=no-user-gesture-required', '--disable-renderer-backgrounding', '--disable-background-timer-throttling', '--disable-backgrounding-occluded-windows'] }), J = [], t0 = Date.now(); let code = o.code || '';
  const une = async i => {
    const g = !o.grand || o.grand.includes(i), [w, h] = g ? o.taille || [1280, 720] : [360, 300], x = await b.newContext({ viewport: { width: w, height: h }, ...(w < 1000 && g ? { hasTouch: true, isMobile: true, deviceScaleFactor: o.dpr || 2 } : { deviceScaleFactor: g ? o.dpr || 1 : 1 }), permissions: ['clipboard-write', 'clipboard-read'] }), p = await x.newPage(), err = [];
    p.on('console', m => { if (m.type() === 'error' || (m.type() === 'warning' && !/GPU stall|GL Driver|swiftshader/i.test(m.text()))) err.push(m.type() + ' ' + m.text().slice(0, 260)); }); p.on('pageerror', e => err.push('PAGE ' + (e.stack || e.message).slice(0, 500))); p.on('response', r => { if (r.status() >= 400) err.push(r.status() + ' ' + r.url().slice(0, 160)); });
    if (o.init) await x.addInitScript(...o.init);
    await x.addInitScript(([nom, i, leger, plat, vierge]) => { { const W = window.WebSocket; window.WebSocket = new Proxy(W, { construct: (t, [u, ...r]) => new t(/^wss:/.test(u) ? 'ws://localhost:9001/' : u, ...r) }); } window.GD_TEST = 1; window.__TEST = 1; window.__MQ = ['ws://localhost:9001/a', 'ws://localhost:9001/b', 'ws://localhost:9001/c']; window.GD_RELAIS = ['ws://localhost:9001/', 'ws://localhost:9001/', 'ws://localhost:9001/']; if (window.top === window && !vierge && !localStorage.getItem('gd:profil')) { localStorage.setItem('gd:profil', JSON.stringify({ nom, av: (i * 2 + 1) % 7, lk: [i * 2 % 8, i + 1, i % 3, 0, i] })); if (leger) localStorage.setItem('duel:gd-img', '"min"'); } if (plat) { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, ...a) { return /webgl/.test(t) ? null : g.call(this, t, ...a); }; } }, [NOMS[i], i, !g || o.leger, !g && !o.tout3d, !!o.vierge?.includes(i)]); // les pages secondaires se passent de 3D : elles vont vite
    const cadre = () => p.frames().find(f => f !== p.mainFrame() && /\/duel\/|\/\w+\//.test(f.url())), js = (c, a) => { const f = cadre(); return f.evaluate(c, a); };
    await p.goto(`${process.env.GD_URL || 'http://localhost:8123/'}${o.page || ''}#${code}${o.jeu ? '/' + o.jeu : ''}`); await p.waitForFunction(() => window.SALLE?.etat === 'ok', null, { timeout: 40000 }); if (!code) code = await p.evaluate(() => SALLE.code);
    J[i] = { p, x, err, js, cadre, nom: NOMS[i], photo: f => p.screenshot({ path: f }), pret: () => p.waitForFunction(() => !document.body.classList.contains('ferme'), null, { timeout: 50000 }), salle: () => p.evaluate(() => SALLE.gens().map(g => `${g.nom}@${g.lieu}${g.quoi ? '(' + g.quoi + ')' : ''}`).join(', ')) };
  };
  await une(0); await Promise.all(Array.from({ length: n - 1 }, (_, i) => une(i + 1)));
  J.b = b; J.code = code; J.dt = () => Date.now() - t0; J.erreurs = () => J.map(j => j.nom + ' : ' + ([...new Set(j.err)].slice(0, 8).join('\n   ') || 'aucune erreur')).join('\n'); return J;
};
const attends = exports.attends = ms => new Promise(r => setTimeout(r, ms));
exports.clic = (P, id) => P.js(i => { const e = document.getElementById(i); if (!e) return 'pas de ' + i; if (e.disabled) return i + ' inactif'; e.click(); return 'ok'; }, id);
exports.dit = (P, n = 330) => P.js(n => document.getElementById('panel').innerText.replace(/\s+/g, ' ').slice(0, n), n);
exports.jusque = async (P, f, a, ms = 12000) => { const t = Date.now(); while (Date.now() - t < ms) { if (await P.js(f, a).catch(() => 0)) return Date.now() - t; await attends(120); } return 'JAMAIS'; };

