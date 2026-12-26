/* Le Grand Duel — un canal : la salle partagée d'un jeu.
   Chaque page y montre son « état » (de petites données : nom, position, coups joués…), et reçoit celui des autres.
   Les jeux s'en servent par les mêmes appels qu'avant : presence, peers, onPeers, emit, on, join, leave, connected, onConnection.
   Le canal ne parle pas au réseau lui-même : la salle (liaison.js) lui donne un transport qui porte des textes.

   Messages, en JSON :  [0, n, {…}] ce qui a changé   [1, n, {…}, q] l'état entier (q : « et le tien ? »)
                        [3, sujet, donnée] un événement   [4] je m'en vais   [5, qui] redonne-moi ton état entier            */
(function () {
  'use strict';
  const POULS = 3000, ENTIER = 9000, SILENCE = 13000, SURSIS = 6000, CADENCE = 55, TROP = 24000;
  const err = (code, message) => Object.assign(new Error(message || code), { code });
  const clair = v => v !== null && typeof v === 'object' && !Array.isArray(v);

  class Canal {
    constructor(transport, nom) {
      this.nom = nom; this.fini = false;
      this.mes = {}; this.txt = {}; this.sales = new Set(); this.n = 0;      // mon état, et ce qui a changé depuis le dernier envoi
      this.env = 0; this.pleinA = 0; this.prevu = 0; this.repondre = 0;
      this.autres = new Map(); this.table = null; this.vieux = Date.now();
      this.ecoutes = new Set(); this.sujets = new Map(); this.liens = new Set(); this.filles = new Set();
      this.j = new Set(); this.l = []; this.u = new Set(); this.livre = 0; this.livreA = 0;
      this.T = transport({ recu: (qui, t) => this.recu(qui, t), lien: ok => this.lien(ok), perdu: qui => this.perdu(qui), parti: qui => this.parti(qui), tic: () => this.tic() });
      this.transport = transport; this.moi = this.T.moi;
      this.moiO = this.fiche(this.moi, {}, true);
      if (this.T.ok()) this.direPlein(1);
      const c = this;
      this.salle = {
        name: nom,
        presence: p => c.presence(p),
        peers: () => c.peers(),
        onPeers: (f, e) => c.onPeers(f, e),
        emit: (s, d) => c.emit(s, d),
        on: (s, f) => c.on(s, f),
        join: x => c.join(x),
        leave: () => c.leave(),
        connected: () => !c.fini && c.T.ok(),
        onConnection: f => c.onConnection(f)
      };
    }
    fiche(qui, presence, moi) { return Object.freeze({ peer: qui, by: qui.split('-')[0], isMe: !!moi, sameTab: !!moi, kind: 'viewer', guest: false, presence, updatedAt: Date.now() }); }

    /* ---------- ce que je montre ---------- */
    presence(patch) {
      if (this.fini) return Promise.reject(err('unavailable', 'La salle est fermée.'));
      if (!clair(patch)) return Promise.reject(err('invalid_argument', 'presence attend un objet.'));
      const o = { ...this.mes }, t = { ...this.txt }, ch = [];
      try {
        for (const k of Object.keys(patch)) {
          const v = patch[k]; if (v === undefined) continue;
          if (v === null) { if (k in o) { delete o[k]; delete t[k]; ch.push(k); } continue; }
          const s = JSON.stringify(v); if (s === undefined || t[k] === s) continue;
          o[k] = JSON.parse(s); t[k] = s; ch.push(k);
        }
      } catch (e) { return Promise.reject(err('invalid_argument', e.message)); }
      let total = 0; for (const k in t) total += t[k].length + k.length; if (total > TROP) return Promise.reject(err('too_large', 'État trop gros.'));
      if (ch.length) {
        this.mes = o; this.txt = t; ch.forEach(k => this.sales.add(k));
        this.moiO = this.fiche(this.moi, o, true); this.table = null; this.u.add(this.moi); this.prevenir(); this.envoyer();
      }
      return Promise.resolve();
    }
    envoyer() {
      if (this.prevu || !this.sales.size) return;
      const d = Math.max(0, this.env + CADENCE - Date.now()); this.prevu = Date.now() + d;
      const f = () => { if (this.prevu && !this.fini) { this.prevu = 0; this.partir(); } };
      if (d) setTimeout(f, d); else Promise.resolve().then(f);
    }
    partir() { // ce qui a changé part ; sans liaison on ne garde rien : l'état entier sera redonné au retour
      this.prevu = 0; if (!this.sales.size) return; if (!this.T.ok()) { this.sales.clear(); return; }
      const d = {}; for (const k of this.sales) d[k] = k in this.mes ? this.mes[k] : null; this.sales.clear();
      this.n = (this.n + 1) % 1e9; this.dire([0, this.n, d]);
    }
    direPlein(q) { this.sales.clear(); this.prevu = 0; this.repondre = 0; this.pleinA = Date.now(); this.n = (this.n + 1) % 1e9; this.dire([1, this.n, this.mes, q ? 1 : 0]); }
    dire(m) { this.env = Date.now(); this.T.dire(JSON.stringify(m)); }

    /* ---------- ce que montrent les autres ---------- */
    recu(qui, texte) {
      if (this.fini || qui === this.moi) return;
      let m; try { m = JSON.parse(texte); } catch { return; } if (!Array.isArray(m)) return;
      let a = this.autres.get(qui); const D = Date.now();
      if (m[0] === 4) { if (a) { if (this.u.has(qui) || this.j.has(qui)) this.livrer(); this.retire(qui); } return; } // son dernier mot d'abord, son départ ensuite
      if (!a) { a = { n: -1, txt: {}, o: null, vu: D, demande: 0, perdu: 0 }; this.autres.set(qui, a); }
      a.vu = D; a.perdu = 0;
      if (m[0] === 1 && clair(m[2])) {
        const v = m[2], p = {}, t = {}; let ch = !a.o; const vp = a.o ? a.o.presence : {};
        for (const k of Object.keys(v)) { if (k === '__proto__') continue; const s = JSON.stringify(v[k]); t[k] = s; if (a.txt[k] === s && k in vp) p[k] = vp[k]; else { p[k] = v[k]; ch = true; } }
        if (Object.keys(a.txt).length !== Object.keys(t).length) ch = true;
        a.n = m[1]; a.txt = t; if (ch) this.change(qui, a, p);
        if (m[3] && !this.repondre) this.repondre = D + 10 + Math.random() * 160, setTimeout(() => this.reponse(), this.repondre - D);
      } else if (m[0] === 0 && clair(m[2])) {
        if (!a.o) return this.redemande(qui, a);
        if (m[1] !== (a.n + 1) % 1e9) this.redemande(qui, a); a.n = m[1];
        const K = Object.keys(m[2]).filter(k => k !== '__proto__'); if (!K.length) return;
        const p = { ...a.o.presence }; for (const k of K) { const v = m[2][k]; if (v === null) { delete p[k]; delete a.txt[k]; } else { p[k] = v; a.txt[k] = JSON.stringify(v); } }
        this.change(qui, a, p);
      } else if (m[0] === 3 && typeof m[1] === 'string') {
        if (!a.o) this.redemande(qui, a);
        this.porter(m[1], m[2], a.o || this.fiche(qui, {}));
      } else if (m[0] === 5) { if (m[1] === this.moi && !this.repondre) { this.repondre = D + 5; setTimeout(() => this.reponse(), 5); } }
    }
    reponse() { if (this.repondre && !this.fini) { this.repondre = 0; if (this.T.ok()) this.direPlein(0); } }
    redemande(qui, a) { const D = Date.now(); if (D - a.demande < 900) return; a.demande = D; if (this.T.ok()) this.dire([5, qui]); }
    change(qui, a, p) { const neuf = !a.o; a.o = this.fiche(qui, p); this.table = null; if (neuf) this.j.add(qui); else if (!this.j.has(qui)) this.u.add(qui); this.prevenir(); }
    retire(qui) { const a = this.autres.get(qui); if (!a) return; this.autres.delete(qui); this.table = null; const jamais = this.j.delete(qui); this.u.delete(qui); if (a.o && !jamais) this.l.push(a.o); this.prevenir(); }
    parti(lien) { for (const k of [...this.autres.keys()]) if (k.startsWith(lien + '-')) this.retire(k); } // page fermée
    perdu(lien) { for (const [k, a] of this.autres) if (k.startsWith(lien + '-') && !a.perdu) a.perdu = Date.now(); } // sa connexion est tombée : on lui laisse quelques secondes pour revenir

    /* ---------- le pouls : appelé cinq fois par seconde par la salle, même quand l'onglet est caché ---------- */
    tic() {
      if (this.fini) return; const D = Date.now(), trou = D - this.vieux; this.vieux = D;
      if (trou > 3000) for (const a of this.autres.values()) { a.vu += trou; if (a.perdu) a.perdu += trou; } // c'est ma page qui dormait, pas eux
      if (this.prevu && D > this.prevu + 40) this.partir();
      if (this.repondre && D > this.repondre + 60) this.reponse();
      if (this.T.ok()) {
        if (D - this.pleinA > ENTIER) this.direPlein(0); else if (D - this.env > POULS) { this.n = (this.n + 1) % 1e9; this.dire([0, this.n, {}]); }
        for (const [k, a] of this.autres) if (D - a.vu > SILENCE || (a.perdu && D - a.perdu > SURSIS)) this.retire(k);
      } else for (const a of this.autres.values()) a.vu = Math.max(a.vu, D - SILENCE + 5000);
      if (this.livre && D - this.livre > 90) this.livrer();
    }
    lien(ok) {
      if (this.fini) return; if (ok) { const D = Date.now(); for (const a of this.autres.values()) { a.vu = D; if (a.perdu) a.perdu = D; } this.direPlein(1); }
      for (const f of [...this.liens]) this.appel(f, ok);
    }

    /* ---------- pour le jeu ---------- */
    peers() { if (!this.table) { const l = [this.moiO]; for (const a of this.autres.values()) if (a.o) l.push(a.o); this.table = Object.freeze(l); } return this.table; }
    prevenir() { if (this.livre) return; this.livre = Date.now(); const f = () => { if (this.livre) this.livrer(); }; if (!document.hidden) requestAnimationFrame(f); setTimeout(f, document.hidden ? 60 : 110); }
    livrer() {
      this.livre = 0; if (this.fini) return; const L = this.peers(), de = s => L.filter(p => s.has(p.peer)), joined = de(this.j), updated = de(this.u), left = this.l;
      this.j.clear(); this.u.clear(); this.l = []; this.livreA = Date.now();
      for (const e of [...this.ecoutes]) { if (e.neuf) { e.neuf = false; this.appel(e.f, { peers: L, joined: L, left: [], updated: [] }); } else if (joined.length || left.length || updated.length) this.appel(e.f, { peers: L, joined, left, updated }); }
    }
    appel(f, v) { try { f(v); } catch (e) { console.error(e); } }
    onPeers(f) { const e = { f, neuf: true }; this.ecoutes.add(e); this.prevenir(); return () => { this.ecoutes.delete(e); }; }
    onConnection(f) { this.liens.add(f); setTimeout(() => { if (this.liens.has(f) && !this.fini) this.appel(f, this.T.ok()); }, 0); return () => { this.liens.delete(f); }; }
    on(sujet, f) { if (!this.sujets.has(sujet)) this.sujets.set(sujet, new Set()); const s = this.sujets.get(sujet); s.add(f); return () => { s.delete(f); }; }
    porter(sujet, data, o) { const s = this.sujets.get(sujet); if (s) for (const f of [...s]) this.appel(f, { ...o, topic: sujet, data }); }
    emit(sujet, data) {
      if (this.fini || !this.T.ok()) return Promise.reject(err('unavailable', 'Pas de liaison.')); let s; try { s = JSON.stringify([3, String(sujet), data ?? null]); } catch (e) { return Promise.reject(err('invalid_argument', e.message)); } if (s.length > TROP) return Promise.reject(err('too_large', 'Message trop gros.'));
      this.partir(); this.env = Date.now(); this.T.dire(s); const d = JSON.parse(s)[2]; setTimeout(() => { if (!this.fini) this.porter(String(sujet), d, this.moiO); }, 0); return Promise.resolve();
    }
    join(nom) { if (this.fini) return Promise.reject(err('unavailable', 'La salle est fermée.')); const c = new Canal(h => this.T.salle(String(nom), h), String(nom)); this.filles.add(c); return Promise.resolve(c.salle); }
    leave() { if (!this.fini) { if (this.T.ok()) { this.partir(); this.dire([4]); } this.fini = true; for (const c of this.filles) c.leave(); this.T.sortir(); this.ecoutes.clear(); this.sujets.clear(); this.liens.clear(); this.autres.clear(); } return Promise.resolve(); }
  }
  (window.GD = window.GD || {}).Canal = Canal;
})();
