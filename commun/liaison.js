/* Le Grand Duel — la liaison entre les joueurs : une seule connexion pour toute la salle de jeux.
   Les pages se parlent par un relais public gratuit (MQTT sur WebSocket), sans compte ni serveur à soi. Tout est chiffré avec
   une clé tirée du code du salon : sans le code, on ne peut ni lire ni écrire. Chaque jeu y ouvre son canal (canal.js). */
(function () {
  'use strict';
  const GD = window.GD = window.GD || {};

  /* Une horloge tenue par un Worker : elle continue de battre quand l'onglet est caché. */
  const horloge = GD.horloge = (() => {
    const T = new Set(); let secours = 0, vivant = false;
    const bat = () => { const D = Date.now(); for (const t of [...T]) if (D >= t.a) { if (t.une) T.delete(t); else t.a = D + t.ms; try { t.f(); } catch (e) { console.error(e); } } };
    const aide = () => { secours = secours || setInterval(bat, 200); };
    try { const w = new Worker(URL.createObjectURL(new Blob(['onmessage=function(){setInterval(function(){postMessage(0)},100)}'], { type: 'text/javascript' }))); w.onmessage = () => { vivant = true; if (secours) { clearInterval(secours); secours = 0; } bat(); }; w.onerror = aide; w.postMessage(0); setTimeout(() => { if (!vivant) aide(); }, 1500); } catch { aide(); }
    const pose = (ms, f, une) => { const t = { ms, f, une, a: Date.now() + ms }; T.add(t); return () => { T.delete(t); }; };
    return { toutes: (ms, f) => pose(ms, f, false), dans: (ms, f) => pose(ms, f, true) };
  })();

  /* Le dernier chiffre du code dit par quel relais passe le salon. */
  const RELAIS = window.GD_RELAIS || ['wss://broker.hivemq.com:8884/mqtt', 'wss://test.mosquitto.org:8081/mqtt', 'wss://broker.emqx.io:8084/mqtt'];
  const LETTRES = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', enc = new TextEncoder(), dec = new TextDecoder();
  const hasard = (n, l) => Array.from(crypto.getRandomValues(new Uint8Array(n)), b => l[b % l.length]).join('');
  GD.hasard = n => hasard(n, 'abcdefghijkmnpqrstuvwxyz23456789');
  GD.lireCode = t => { const c = String(t || '').toUpperCase().replace(/[^A-Z0-9]/g, ''), r = +c[5]; return c.length === 6 && r >= 1 && r <= RELAIS.length && [...c.slice(0, 5)].every(x => LETTRES.includes(x)) ? c : null; };

  /* ---------- un petit client MQTT 3.1.1 ---------- */
  const joint = l => { const o = new Uint8Array(l.reduce((n, x) => n + x.length, 0)); let k = 0; for (const x of l) { o.set(x, k); k += x.length; } return o; };
  const chaine = s => { const b = typeof s === 'string' ? enc.encode(s) : s; return joint([Uint8Array.of(b.length >> 8, b.length & 255), b]); };
  const paquet = (tete, corps) => { const l = [tete]; let n = corps.length; do { let b = n % 128; n = Math.floor(n / 128); if (n) b |= 128; l.push(b); } while (n); return joint([Uint8Array.from(l), corps]); };
  class Mqtt {
    constructor(url, id, adieu) { Object.assign(this, { url, id, adieu, abos: new Set(), tampon: new Uint8Array(0), no: 1, ok: false, ferme: false, essais: 0, prise: 0, ouvre: false, encore: null, garde: null, vu: 0, dit: 0, demande: 0, patience: 6000, bat: 0, onmsg: null, onetat: null, ws: null }); }
    ouvrir() {
      return new Promise((oui, non) => {
        const p = ++this.prise; let regle = false, delai = 0, ws; const fin = e => { if (regle) return; regle = true; this.ouvre = false; clearTimeout(delai); e ? non(e) : oui(this); };
        this.ouvre = true; try { ws = new WebSocket(this.url, ['mqtt']); } catch (e) { return fin(e); }
        this.ws = ws; this.tampon = new Uint8Array(0); ws.binaryType = 'arraybuffer';
        delai = setTimeout(() => { if (p === this.prise) this.prise++; try { ws.close(); } catch { } fin(new Error('délai dépassé')); }, 8000);
        ws.onopen = () => { if (p === this.prise) ws.send(this.bonjour()); };
        ws.onmessage = e => { if (p !== this.prise) return; this.vu = Date.now(); this.avale(new Uint8Array(e.data), fin); };
        ws.onclose = () => { fin(new Error('connexion fermée')); if (p !== this.prise) return; const avant = this.ok; this.ok = false; if (avant) { this.onetat?.(false); if (!this.ferme) this.revenir(); } };
      });
    }
    revenir(vite) { // nouvel essai, de plus en plus espacé (0,8 s, 1,6 s… 10 s au plus)
      if (this.ferme) return; this.encore?.(); const d = vite ? 0 : Math.min(10000, 800 * 2 ** this.essais++);
      this.encore = horloge.dans(d, () => { this.encore = null; if (this.ferme || this.ok || this.ouvre) return; this.ouvrir().catch(() => { if (!this.ok && !this.ouvre) this.revenir(); }); });
    }
    /* Une connexion peut mourir sans prévenir (wifi coupé, téléphone endormi) : après un silence, on demande un signe de vie au relais, et sans réponse on se reconnecte. */
    veille() {
      const D = Date.now(), dormi = this.bat && D - this.bat > 12000; this.bat = D; if (!this.ok) return; if (this.demande && this.vu >= this.demande) this.demande = 0;
      if (this.demande) { if (D - this.demande > this.patience) this.lache(); return; } if (dormi || D - this.vu > 9000 || D - this.dit > 25000) this.sonde(dormi ? 2500 : 6000);
    }
    sonde(ms) { this.demande = Date.now(); this.patience = ms; this.envoie(Uint8Array.of(0xc0, 0)); }
    verifie() { if (this.ferme || this.ouvre) return; if (this.ok) this.sonde(2500); else { this.essais = 0; this.revenir(true); } }
    lache() { const ws = this.ws, avant = this.ok; this.prise++; this.ws = null; this.ok = false; this.demande = 0; this.essais = 0; try { ws.close(); } catch { } if (avant) this.onetat?.(false); this.revenir(true); }
    bonjour() { let d = 2; const l = [chaine(this.id)]; if (this.adieu) { d |= 4; l.push(chaine(this.adieu.sujet), chaine(this.adieu.corps)); } return paquet(0x10, joint([chaine('MQTT'), Uint8Array.of(4, d, 0, 60), ...l])); }
    avale(b, pret) {
      this.tampon = this.tampon.length ? joint([this.tampon, b]) : b;
      for (; ;) {
        const t = this.tampon; if (t.length < 2) return; let n = 0, m = 1, i = 1, x; do { if (i >= t.length) return; x = t[i++]; n += (x & 127) * m; m *= 128; } while (x & 128); if (t.length < i + n) return;
        const c = t.slice(i, i + n), h = t[0]; this.tampon = t.slice(i + n);
        if (h >> 4 === 2) { if (c[1]) { try { this.ws.close(); } catch { } continue; } this.ok = true; this.essais = 0; this.demande = 0; this.abos.forEach(s => this.envoie(this.abo(s))); this.garde = this.garde || horloge.toutes(1500, () => this.veille()); pret(); this.onetat?.(true); }
        else if (h >> 4 === 3) { const q = (h >> 1) & 3, l = (c[0] << 8) | c[1], s = dec.decode(c.subarray(2, 2 + l)); let k = 2 + l; if (q) { this.envoie(Uint8Array.of(q === 1 ? 0x40 : 0x50, 2, c[k], c[k + 1])); k += 2; } try { this.onmsg?.(s, c.subarray(k)); } catch (e) { console.error(e); } }
      }
    }
    envoie(b) { try { if (this.ws?.readyState === 1) { this.ws.send(b); this.dit = Date.now(); return true; } } catch { } return false; }
    numero() { const n = this.no = this.no % 65535 + 1; return Uint8Array.of(n >> 8, n & 255); }
    abo(s) { return paquet(0x82, joint([this.numero(), chaine(s), Uint8Array.of(0)])); }
    suivre(s) { this.abos.add(s); if (this.ok) this.envoie(this.abo(s)); }
    oublier(s) { if (this.abos.delete(s) && this.ok) this.envoie(paquet(0xa2, joint([this.numero(), chaine(s)]))); }
    publie(s, b) { return this.ok && this.envoie(paquet(0x30, joint([chaine(s), b]))); }
    fermer() { this.ferme = true; this.garde?.(); this.encore?.(); this.garde = this.encore = null; if (this.ok) this.envoie(Uint8Array.of(0xe0, 0)); this.ok = false; try { this.ws.close(); } catch { } }
  }

  /* ---------- le salon ---------- */
  async function secret(code) { // la clé du salon et l'adresse où il se retrouve, toutes deux tirées du code
    const b = await crypto.subtle.importKey('raw', enc.encode('grand-duel|' + code), 'PBKDF2', false, ['deriveBits']), s = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode('grand-duel/1'), iterations: 40000 }, b, 384));
    return { cle: await crypto.subtle.importKey('raw', s.slice(0, 32), 'AES-GCM', false, ['encrypt', 'decrypt']), lieu: 'grandduel/1/' + Array.from(s.slice(32, 44), x => x.toString(16).padStart(2, '0')).join('') + '/' };
  }
  const chiffre = async (cle, t) => { const iv = crypto.getRandomValues(new Uint8Array(12)); return joint([iv, new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, cle, enc.encode(t)))]); };
  const dechiffre = async (cle, b) => dec.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.subarray(0, 12) }, cle, b.subarray(12)));

  GD.Liaison = class {
    constructor() { this.id = GD.hasard(8); this.etat = 'essai'; this.code = ''; this.n = 0; this.canaux = new Map(); this.suivis = new Set(); this.sortie = this.entree = Promise.resolve(); this.m = null; this.S = null; this.tour = 0; horloge.toutes(200, () => { for (const s of this.canaux.values()) for (const c of [...s]) try { c.h.tic(); } catch (e) { console.error(e); } }); }
    surEtat(f) { this.suivis.add(f); f(this.etat); return () => this.suivis.delete(f); }
    met(e) { if (e === this.etat) return; const ok = e === 'ok', avant = this.etat === 'ok'; this.etat = e; if (ok !== avant) for (const s of this.canaux.values()) for (const c of [...s]) try { c.h.lien(ok); } catch (x) { console.error(x); } for (const f of [...this.suivis]) try { f(e); } catch (x) { console.error(x); } }

    /* Ouvre le salon du code donné, ou un salon neuf sur le premier relais qui répond. Rend le code, ou lève une erreur. */
    async ouvrir(code) {
      const moi = ++this.tour; this.aurevoir(); this.m?.fermer(); this.m = null; this.code = ''; this.met('essai'); if (!window.crypto?.subtle) { this.met('ko'); throw new Error('chiffrement absent'); }
      const L = code ? [+code[5] - 1] : RELAIS.map((_, i) => i), neuf = code ? '' : hasard(5, LETTRES), C = await Promise.all(L.map(async i => { const c = code || neuf + (i + 1), S = await secret(c); return { c, S, m: new Mqtt(RELAIS[i], 'gd' + GD.hasard(14), { sujet: S.lieu + '~/' + this.id, corps: await chiffre(S.cle, 'perdu') }), bye: await chiffre(S.cle, 'parti') }; }));
      return new Promise((oui, non) => {
        let suite = 0, rates = 0, pris = false, delai = 0;
        const va = () => { clearTimeout(delai); if (pris || moi !== this.tour || suite >= C.length) return; const x = C[suite++]; if (suite < C.length) delai = setTimeout(va, 1500);
          x.m.ouvrir().then(() => { if (pris || moi !== this.tour) return x.m.fermer(); pris = true; clearTimeout(delai); C.forEach(y => { if (y !== x) y.m.fermer(); }); this.prend(x); oui(x.c); }, e => { if (pris || moi !== this.tour) return; if (++rates === C.length) { this.met('ko'); non(e); } else va(); }); };
        va();
      });
    }
    prend({ c, S, m, bye }) {
      this.code = c; this.S = S; this.m = m; this.bye = bye; m.onmsg = (s, b) => this.recoit(s, b); m.onetat = ok => { if (m === this.m) this.met(ok ? 'ok' : 'coupe'); };
      m.suivre(S.lieu + '~/+'); for (const k of this.canaux.keys()) m.suivre(S.lieu + k + '/+'); this.met('ok');
    }
    recoit(sujet, b) {
      const S = this.S; if (!S || !sujet.startsWith(S.lieu)) return; const [k, qui] = sujet.slice(S.lieu.length).split('/'); if (!qui || qui.split('-')[0] === this.id) return;
      const c = new Uint8Array(b); this.entree = this.entree.then(async () => {
        if (k !== '~' && !this.canaux.has(k)) return; let t; try { t = await dechiffre(S.cle, c); } catch { return; }
        if (k === '~') { for (const s of this.canaux.values()) for (const x of [...s]) t === 'parti' ? x.h.parti(qui) : x.h.perdu(qui); return; } for (const x of [...this.canaux.get(k) || []]) x.h.recu(qui, t);
      }).catch(e => console.error(e));
    }
    dire(k, qui, t) { const { m, S } = this; if (!m?.ok) return; this.sortie = this.sortie.then(async () => { m.publie(S.lieu + k + '/' + qui, await chiffre(S.cle, t)); }).catch(e => console.error(e)); }
    /* Le transport d'un canal : h dit ce que le canal fait des messages reçus. */
    canal(nom, h) {
      const k = nom.toLowerCase().replace(/[^a-z0-9.-]/g, '_').slice(0, 60), c = { h, moi: this.id + '-' + (++this.n).toString(36) }; let s = this.canaux.get(k); if (!s) { this.canaux.set(k, s = new Set()); if (this.m && this.S) this.m.suivre(this.S.lieu + k + '/+'); } s.add(c);
      return { moi: c.moi, ok: () => this.etat === 'ok', dire: t => this.dire(k, c.moi, t), sortir: () => { s.delete(c); if (!s.size && this.canaux.get(k) === s) { this.canaux.delete(k); this.m?.oublier(this.S.lieu + k + '/+'); } }, salle: (n, g) => this.canal(k + '.' + n, g) };
    }
    verifie() { this.m?.verifie(); }
    aurevoir() { if (this.m?.ok) this.m.publie(this.S.lieu + '~/' + this.id, this.bye); } // la page se ferme : préparé d'avance, il part tout de suite
  };
})();
