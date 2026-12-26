// un relais MQTT sur cette machine, pour essayer le jeu en ligne sans passer par les relais publics : node relais.mjs [port]
// il lui faut deux modules : « npm i aedes ws » ici, ou dans un autre dossier donné par RELAIS=<dossier>
// http://localhost:9001/ donne le compte des messages ; /coupe coupe toutes les connexions d'un coup
import http from 'node:http';
import { pathToFileURL } from 'node:url';
const dossier = pathToFileURL((process.env.RELAIS || import.meta.dirname) + '/node_modules/').href;
const { Aedes } = await import(dossier + 'aedes/aedes.js'), { WebSocketServer, createWebSocketStream } = await import(dossier + 'ws/wrapper.mjs');
const stat = { msgs: 0, octets: 0, clients: 0 }, a = await Aedes.createBroker();
const h = http.createServer((q, r) => { if (q.url === '/coupe') for (const c of w.clients) c.terminate(); r.setHeader('access-control-allow-origin', '*'); r.end(JSON.stringify(stat)); });
const w = new WebSocketServer({ server: h, handleProtocols: p => p.has('mqtt') ? 'mqtt' : false });
w.on('connection', s => { const f = createWebSocketStream(s); f.on('error', () => { }); a.handle(f); });
a.on('publish', (p, c) => { if (c) { stat.msgs++; stat.octets += p.payload.length; } }); a.on('client', () => stat.clients++); a.on('clientDisconnect', () => stat.clients--);
process.on('uncaughtException', e => console.log('erreur', e.message));
h.listen(+process.argv[2] || 9001, () => console.log('relais prêt'));
