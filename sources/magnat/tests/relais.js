// Relais MQTT de poche pour les tests : le vrai module réseau du jeu parle à un vrai relais, sur cette machine.
// Dépendances à installer à côté (npm i aedes ws), chemin dans RELAIS (dossier qui contient node_modules).
const path = require('path'), http = require('http'), fs = require('fs');
const dir = process.env.RELAIS || path.join(__dirname, '..', '.build');
const load = n => require(require.resolve(n, { paths: [dir] }));

// racine : dossier du site à servir ; null = le jeu fabriqué, à la racine du site, comme en ligne
module.exports = async function (racine, portWeb, portRelais) {
  const { WebSocketServer, createWebSocketStream } = load('ws');
  const A = load('aedes');
  const broker = A.Aedes && A.Aedes.createBroker ? await A.Aedes.createBroker() : (A.Aedes ? new A.Aedes() : A());
  if (broker.listen) await broker.listen();
  const relais = http.createServer(), wss = new WebSocketServer({ server: relais, handleProtocols: () => 'mqtt' });
  // Pour les tests de coupure : « couper » ferme la connexion d'un joueur sans prévenir ; « geler » la laisse ouverte, mais plus rien ne passe
  // (téléphone endormi, wifi perdu) ; « panne » refuse toute nouvelle connexion de ce joueur jusqu'au dégel.
  const socks = new Set(), glaces = new Set();
  wss.on('connection', (ws, req) => {
    const s = createWebSocketStream(ws), k = { ws, id: '' };
    socks.add(k); ws.on('close', () => socks.delete(k)); ws.on('error', () => {});
    ws.once('message', d => { try { const n = d.readUInt8(1) < 128 ? 2 : 3, at = n + 10, len = d.readUInt16BE(at); k.id = d.toString('utf8', at + 2, at + 2 + len); } catch (e) { /* pas un CONNECT */ } if ([...glaces].some(g => k.id.startsWith(g))) gele(k); });
    s.on('error', () => {}); broker.handle(s, req);
  });
  const gele = k => { k.ws.pause(); k.ws.send = (d, o, cb) => { const f = typeof o === 'function' ? o : cb; if (f) f(); }; };
  const de = id => [...socks].filter(k => k.id.startsWith(id));
  const reseau = {
    ids: () => [...socks].map(k => k.id),
    couper: id => de(id).forEach(k => k.ws.terminate()),
    geler: id => { glaces.add(id); de(id).forEach(gele); },
    degeler: id => { glaces.delete(id); de(id).forEach(k => k.ws.terminate()); }
  };
  await new Promise(r => relais.listen(portRelais, '127.0.0.1', r));
  // le jeu servi comme sur un vrai site : une page, un dossier
  const types = { '.html': 'text/html; charset=utf-8', '.jpg': 'image/jpeg', '.png': 'image/png' }, demandes = [];
  const web = http.createServer((q, r) => {
    let f = decodeURIComponent(q.url.split('?')[0]);
    demandes.push(f);
    if (f.endsWith('/')) f += 'index.html';
    const p = racine ? path.join(racine, path.normalize(f)) : { '/index.html': path.join(__dirname, '..', 'Magnat-LeMans-Arlon.html'), '/vide.html': path.join(__dirname, 'vide.html') }[f];
    if (!p || (racine && !p.startsWith(racine)) || !fs.existsSync(p)) { r.writeHead(404); r.end('absent'); return; }
    r.writeHead(200, { 'content-type': types[path.extname(p)] || 'application/octet-stream' });
    fs.createReadStream(p).pipe(r);
  });
  await new Promise(r => web.listen(portWeb, '127.0.0.1', r));
  return { broker, demandes, reseau, close: () => { wss.clients.forEach(c => c.terminate()); relais.close(); web.close(); broker.close(); } };
};
