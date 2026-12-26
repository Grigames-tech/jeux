/* Magnat — réseau : petit client MQTT 3.1.1 sur WebSocket + minuterie fiable.
   Les messages transitent par un relais public gratuit ; le navigateur de l'hôte fait foi. */
(function (M) {
  'use strict';

  /* Minuterie pilotée par un Worker : elle continue de tourner quand l'onglet est en arrière-plan. */
  M.tick = (function () {
    const jobs = new Map();
    let seq = 0;
    function run() {
      const t = Date.now();
      jobs.forEach((j, k) => {
        if (t < j.next) return;
        if (j.once) jobs.delete(k); else j.next = t + j.ms;
        try { j.fn(); } catch (e) { console.error(e); }
      });
    }
    let alive = false, fb = null;
    const fallback = () => { if (!fb) fb = setInterval(run, 200); };
    try {
      const src = 'var iv=null;onmessage=function(){if(!iv)iv=setInterval(function(){postMessage(0)},200)};';
      const w = new Worker(URL.createObjectURL(new Blob([src], { type: 'text/javascript' })));
      w.onmessage = () => { alive = true; if (fb) { clearInterval(fb); fb = null; } run(); };
      w.onerror = fallback;
      w.postMessage(0);
      setTimeout(() => { if (!alive) fallback(); }, 1500);
    } catch (e) {
      fallback();
    }
    return {
      every(ms, fn) { const k = ++seq; jobs.set(k, { ms, fn, next: Date.now() + ms }); return k; },
      after(ms, fn) { const k = ++seq; jobs.set(k, { ms, fn, next: Date.now() + ms, once: true }); return k; },
      clear(k) { jobs.delete(k); }
    };
  })();

  // Le chiffre final du code de partie désigne le relais. EMQX en dernier : il ne renvoie pas les messages retenus
  // (le jeu s'en passe, l'hôte republie l'état à chaque arrivée, mais c'est plus lent).
  const BROKERS = [
    'wss://broker.hivemq.com:8884/mqtt',
    'wss://test.mosquitto.org:8081/mqtt',
    'wss://broker.emqx.io:8084/mqtt'
  ];
  const enc = new TextEncoder(), dec = new TextDecoder();

  function str(s) {
    const b = enc.encode(s), o = new Uint8Array(b.length + 2);
    o[0] = b.length >> 8; o[1] = b.length & 255; o.set(b, 2);
    return o;
  }
  function cat(parts) {
    const o = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
    let k = 0;
    parts.forEach(p => { o.set(p, k); k += p.length; });
    return o;
  }
  function packet(head, body) {
    const len = [];
    let x = body.length;
    do { let b = x % 128; x = Math.floor(x / 128); if (x > 0) b |= 128; len.push(b); } while (x > 0);
    return cat([new Uint8Array([head].concat(len)), body]);
  }

  const PING = new Uint8Array([0xc0, 0]);

  class Mqtt {
    constructor(url, id, will) {
      this.url = url; this.id = id; this.will = will;
      this.subs = new Set(); this.buf = new Uint8Array(0);
      this.pid = 1; this.ok = false; this.closed = false; this.retry = 0;
      this.onmsg = null; this.onstate = null; this.ws = null;
      this.sock = 0;     // numéro de la connexion en cours : les rappels d'une ancienne ne comptent plus
      this.opening = false; this.again = null; this.watch = null;
      this.lastIn = 0; this.lastOut = 0; this.asked = 0; this.limit = 6000; this.lastTick = 0;
    }

    open() {
      return new Promise((resolve, reject) => {
        const my = ++this.sock;
        let settled = false, timer = null, ws;
        const done = (err) => { if (settled) return; settled = true; this.opening = false; clearTimeout(timer); if (err) reject(err); else resolve(this); };
        this.opening = true;
        try { ws = new WebSocket(this.url, ['mqtt']); } catch (e) { done(e); return; }
        this.ws = ws; this.buf = new Uint8Array(0);
        ws.binaryType = 'arraybuffer';
        timer = setTimeout(() => { if (my === this.sock) this.sock++; try { ws.close(); } catch (e) { /* déjà fermé */ } done(new Error('délai dépassé')); }, 8000);
        ws.onopen = () => { if (my === this.sock) ws.send(this.connectPacket()); };
        ws.onmessage = e => { if (my !== this.sock) return; this.lastIn = Date.now(); this.feed(new Uint8Array(e.data), () => done()); };
        ws.onerror = () => {};
        ws.onclose = () => {
          done(new Error('connexion fermée'));
          if (my !== this.sock) return;
          const was = this.ok;
          this.ok = false;
          if (was && this.onstate) this.onstate(false);
          if (was && !this.closed) this.reconnect();
        };
      });
    }

    // Nouvel essai, de plus en plus espacé (0,8 s, 1,6 s… 10 s au plus). « now » : tout de suite.
    reconnect(now) {
      if (this.closed) return;
      if (this.again) M.tick.clear(this.again);
      const delay = now ? 0 : Math.min(10000, 800 * Math.pow(2, this.retry++));
      this.again = M.tick.after(delay, () => {
        this.again = null;
        if (this.closed || this.ok || this.opening) return;
        this.open().catch(() => { if (!this.ok && !this.opening) this.reconnect(); });
      });
    }

    /* Une connexion peut mourir sans prévenir (wifi coupé, téléphone endormi) : le navigateur met parfois plusieurs minutes à s'en
       apercevoir. On surveille donc nous-mêmes : après un silence, on demande un signe de vie au relais ; sans réponse, on se reconnecte. */
    guard() {
      const now = Date.now(), slept = this.lastTick && now - this.lastTick > 12000;
      this.lastTick = now;
      if (!this.ok) return;
      if (this.asked && this.lastIn >= this.asked) this.asked = 0;
      if (this.asked) { if (now - this.asked > this.limit) this.drop(); return; }
      if (slept || now - this.lastIn > 9000 || now - this.lastOut > 25000) this.ask(slept ? 2500 : 6000);
    }
    ask(limit) { this.asked = Date.now(); this.limit = limit; this.send(PING); }
    // Retour sur la page, réseau retrouvé : on vérifie tout de suite au lieu d'attendre.
    check() {
      if (this.closed || this.opening) return;
      if (this.ok) this.ask(2500); else { this.retry = 0; this.reconnect(true); }
    }
    drop() {
      const ws = this.ws, was = this.ok;
      this.sock++; this.ws = null; this.ok = false; this.asked = 0; this.retry = 0;
      try { ws.close(); } catch (e) { /* rien */ }
      if (was && this.onstate) this.onstate(false);
      this.reconnect(true);
    }

    connectPacket() {
      let flags = 0x02; // clean session
      const payload = [str(this.id)];
      if (this.will) { flags |= 0x04; payload.push(str(this.will.topic), str(this.will.msg)); }
      return packet(0x10, cat([str('MQTT'), new Uint8Array([4, flags, 0, 60])].concat(payload)));
    }

    feed(chunk, onConnack) {
      const b = new Uint8Array(this.buf.length + chunk.length);
      b.set(this.buf); b.set(chunk, this.buf.length);
      this.buf = b;
      for (;;) {
        if (this.buf.length < 2) return;
        let mul = 1, len = 0, i = 1, byte;
        do {
          if (i >= this.buf.length) return;
          byte = this.buf[i++];
          len += (byte & 127) * mul;
          mul *= 128;
        } while (byte & 128);
        if (this.buf.length < i + len) return;
        const head = this.buf[0], body = this.buf.slice(i, i + len);
        this.buf = this.buf.slice(i + len);
        this.handle(head, body, onConnack);
      }
    }

    handle(head, body, onConnack) {
      const type = head >> 4;
      if (type === 2) { // CONNACK
        if (body[1] !== 0) { try { this.ws.close(); } catch (e) { /* rien */ } return; }
        this.ok = true; this.retry = 0; this.asked = 0;
        this.subs.forEach(t => this.send(this.subPacket(t)));
        if (!this.watch) this.watch = M.tick.every(1500, () => this.guard());
        onConnack();
        if (this.onstate) this.onstate(true);
      } else if (type === 3) { // PUBLISH
        const qos = (head >> 1) & 3, tl = (body[0] << 8) | body[1];
        const topic = dec.decode(body.subarray(2, 2 + tl));
        let k = 2 + tl;
        if (qos > 0) {
          const id = (body[k] << 8) | body[k + 1];
          k += 2;
          this.send(new Uint8Array([qos === 1 ? 0x40 : 0x50, 2, id >> 8, id & 255]));
        }
        if (this.onmsg) {
          try { this.onmsg(topic, dec.decode(body.subarray(k))); } catch (e) { console.error(e); }
        }
      }
    }

    send(bytes) { try { if (this.ws && this.ws.readyState === 1) { this.ws.send(bytes); this.lastOut = Date.now(); return true; } } catch (e) { /* rien */ } return false; }
    subPacket(t) { const id = (this.pid++ % 65535) + 1; return packet(0x82, cat([new Uint8Array([id >> 8, id & 255]), str(t), new Uint8Array([0])])); }
    sub(t) { this.subs.add(t); if (this.ok) this.send(this.subPacket(t)); }
    pub(t, msg, retain) { if (!this.ok) return false; return this.send(packet(0x30 | (retain ? 1 : 0), cat([str(t), enc.encode(msg)]))); }

    close() {
      this.closed = true;
      if (this.watch) { M.tick.clear(this.watch); this.watch = null; }
      if (this.again) { M.tick.clear(this.again); this.again = null; }
      if (this.ok) this.send(new Uint8Array([0xe0, 0]));
      this.ok = false;
      try { this.ws.close(); } catch (e) { /* rien */ }
    }
  }

  /* Empreinte SHA-256 (24 premiers caractères). Chaque joueur en ligne garde un secret ; la partie, que tout le monde reçoit, n'en contient
     que l'empreinte. N'importe quel joueur qui prend la suite de l'hôte peut ainsi reconnaître les autres, sans connaître leur secret. */
  const H0 = [], KS = [];
  for (let n = 2; KS.length < 64; n++) {
    let prime = true;
    for (let d = 2; d * d <= n; d++) if (n % d === 0) { prime = false; break; }
    if (!prime) continue;
    if (H0.length < 8) H0.push((Math.sqrt(n) % 1) * 4294967296 | 0);
    KS.push((Math.cbrt(n) % 1) * 4294967296 | 0);
  }
  const ror = (x, n) => (x >>> n) | (x << (32 - n));
  M.hash = function (text) {
    const src = enc.encode(String(text)), n = ((src.length + 8) >> 6) + 1, W = new Int32Array(n * 16), h = H0.slice(), w = new Int32Array(64);
    src.forEach((b, i) => { W[i >> 2] |= b << (24 - (i & 3) * 8); });
    W[src.length >> 2] |= 0x80 << (24 - (src.length & 3) * 8);
    W[n * 16 - 1] = src.length * 8;
    for (let k = 0; k < n; k++) {
      for (let i = 0; i < 64; i++) {
        if (i < 16) w[i] = W[k * 16 + i];
        else {
          const a = w[i - 15], b = w[i - 2];
          w[i] = w[i - 16] + (ror(a, 7) ^ ror(a, 18) ^ (a >>> 3)) + w[i - 7] + (ror(b, 17) ^ ror(b, 19) ^ (b >>> 10)) | 0;
        }
      }
      let [a, b, c, d, e, f, g, x] = h;
      for (let i = 0; i < 64; i++) {
        const t1 = x + (ror(e, 6) ^ ror(e, 11) ^ ror(e, 25)) + ((e & f) ^ (~e & g)) + KS[i] + w[i] | 0;
        const t2 = (ror(a, 2) ^ ror(a, 13) ^ ror(a, 22)) + ((a & b) ^ (a & c) ^ (b & c)) | 0;
        x = g; g = f; f = e; e = d + t1 | 0; d = c; c = b; b = a; a = t1 + t2 | 0;
      }
      [a, b, c, d, e, f, g, x].forEach((v, i) => { h[i] = h[i] + v | 0; });
    }
    return h.map(v => (v >>> 0).toString(16).padStart(8, '0')).join('').slice(0, 24);
  };

  const ALPHA = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

  M.Net = {
    BROKERS,
    base: code => 'magnat-lma/v1/' + code + '/',
    codePart() { let s = ''; const a = new Uint8Array(5); crypto.getRandomValues(a); a.forEach(b => { s += ALPHA[b % ALPHA.length]; }); return s; },
    parseCode(raw) {
      const code = String(raw || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
      if (code.length !== 6) return null;
      const bi = +code[5] - 1;
      if (!(bi >= 0 && bi < BROKERS.length)) return null;
      return { code, bi };
    },
    async connect(bi, id, will) { return new Mqtt(BROKERS[bi], id, will).open(); },
    // Essaie les relais et garde le premier qui répond : le suivant part dès que le précédent échoue, ou s'il tarde trop. first : celui qu'on essaie d'abord.
    connectAny(id, willFor, first) {
      return new Promise((res, rej) => {
        const all = BROKERS.map((url, bi) => new Mqtt(url, id, willFor(bi))), ordre = all.map((_, i) => (i + (first || 0)) % all.length);
        let next = 0, failed = 0, won = false, timer = null;
        const go = () => {
          clearTimeout(timer);
          if (won || next >= all.length) return;
          const bi = ordre[next++], m = all[bi];
          timer = setTimeout(go, 1300);
          m.open().then(() => {
            if (won) { m.close(); return; }
            won = true; clearTimeout(timer);
            all.forEach(o => { if (o !== m) o.close(); });
            res({ m, bi });
          }, () => {
            if (won) return;
            if (++failed === all.length) rej(new Error('Aucun relais joignable')); else go();
          });
        };
        go();
      });
    }
  };
})(window.M);
