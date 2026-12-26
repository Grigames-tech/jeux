/* Magnat — moteur de règles (sans interface).
   L'état est un objet JSON ; seul l'hôte (ou la partie locale) l'exécute.
   Chaque action renvoie la liste d'événements que l'interface anime. */
(function (M) {
  'use strict';
  const T = M.TILES, G = M.GROUPS;
  const OWNABLE = T.filter(t => t.price).map(t => t.i);
  const GROUP_TILES = G.map((_, g) => T.filter(t => t.type === 'prop' && t.g === g).map(t => t.i));

  // Petits mots devant un nom : « de Bob », « d'Alex », « du Cascadeur » ; « à Bob », « au Cascadeur ». f met en forme le nom seul.
  const colle = (n, du, des, sinon, f) => { const m = /^(les?)[ \u00a0]+(?=\S)/i.exec(n), r = m ? n.slice(m[0].length) : n; return (m ? (m[1].length < 3 ? du : des) : sinon) + (f ? f(r) : r); };
  M.de = (n, f) => colle(n, 'du ', 'des ', /^(?:[aeiouàâäéèêëîïôöùûüœæ]|y(?![aeiouàâäéèêëîïôöùûüœæ]))/i.test(n) ? "d'" : 'de ', f);
  M.au = (n, f) => colle(n, 'au ', 'aux ', 'à ', f);
  const rnd = n => Math.floor(Math.random() * n);
  function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  const fmt = n => Math.round(n).toLocaleString('fr-FR') + ' ' + M.CUR;
  const byId = (s, id) => s.players.find(p => p.id === id) || null;
  const bankOrPot = s => (s.opts.jackpot ? 'pot' : 'bank');
  const bankLabel = s => (s.opts.jackpot ? 'à la cagnotte' : 'à la banque');
  const ownsGroup = (s, pid, g) => GROUP_TILES[g].every(i => s.own[i] && s.own[i].o === pid);
  const unmortCost = t => Math.ceil(t.price / 2 * 1.1 / 5) * 5;

  function newState() {
    return {
      v: 1, seq: 0, phase: 'lobby',
      // Sans échanges, une partie « jusqu'à la faillite » peut ne jamais finir : 30 tours par défaut.
      opts: { cash: 1500, jackpot: false, doubleGo: false, limit: 30, timer: 0, trade: false, theme: M.THEME.id },
      players: [], own: {}, turn: 0, step: 'roll', dice: [3, 4], dbl: 0, last: 7, pend: null,
      decks: { lm: { o: [], i: 0 }, ar: { o: [], i: 0 } }, pot: 0, round: 1, log: [], winner: null, nid: 1,
      // Case où le joueur du tour vient de s'arrêter : chez lui, il peut y construire une fois ;
      // chez un autre joueur, il peut proposer de la lui racheter.
      stay: null,
      host: null,  // en ligne : le joueur dont l'appareil fait tourner la partie
      deal: null,  // offre de rachat en attente : { from, to, tile, price }
      tries: null, // offres refusées pendant cet arrêt : { tile, n }
      trade: null, // échange proposé, en attente : { from, to, give, get, cash } (cash : ce que « from » ajoute, ou demande s'il est négatif)
      offers: 0,   // échanges proposés pendant ce tour
      gid: null,   // numéro de la partie : le palmarès de chaque appareil ne la compte qu'une fois
      hist: []     // les fortunes au fil des tours : [tours joués, fortune de chaque joueur…]
    };
  }

  function cleanName(n) { return String(n == null ? '' : n).replace(/[\u0000-\u001f]/g, '').trim().slice(0, 16); }

  function addPlayer(s, o) {
    if (s.phase !== 'lobby') throw new Error('La partie a déjà commencé.');
    if (s.players.length >= 6) throw new Error('La table est complète (6 joueurs maximum).');
    const used = new Set(s.players.map(p => p.color));
    let color = M.COLORS.some(c => c.c === o.color) ? o.color : null;
    if (!color || used.has(color)) color = (M.COLORS.find(c => !used.has(c.c)) || M.COLORS[0]).c;
    const p = {
      id: 'p' + s.nid++, name: cleanName(o.name) || 'Joueur', color, bot: !!o.bot, ai: !!o.bot, cid: o.cid || null, k: o.k || null,
      cash: 0, pos: 0, jail: false, jt: 0, cards: [], out: false,
      w: 0 // parties gagnées à cette table (revanches)
    };
    s.players.push(p);
    s.seq++;
    return p;
  }

  function removePlayer(s, id) {
    if (s.phase !== 'lobby') throw new Error('La partie a déjà commencé.');
    s.players = s.players.filter(p => p.id !== id);
    s.seq++;
  }

  function setOpts(s, o) {
    const n = (v, d, ok) => (ok.includes(+v) ? +v : d);
    s.opts = {
      cash: n(o.cash, 1500, [1000, 1500, 2000, 2500]),
      jackpot: !!o.jackpot, doubleGo: !!o.doubleGo,
      theme: M.THEMES[o.theme] ? o.theme : (s.opts && s.opts.theme) || 'lma', // le plateau : décor et textes seulement
      limit: n(o.limit, 0, [0, 20, 30, 45]),
      timer: n(o.timer, 0, [0, 30, 60, 90]), // secondes pour jouer chaque coup (0 : pas de limite)
      trade: !!o.trade // échanges de terrains entre joueurs, à tout moment de son tour
    };
    s.seq++;
  }

  function log(c, msg) {
    const L = c.s.log;
    L.push(msg);
    if (L.length > 40) L.splice(0, L.length - 40);
    c.ev.push({ k: 'log', msg });
  }

  // Commencer est un avantage (mesuré sur des dizaines de milliers de parties simulées : à 4, le premier gagne 29 % des parties,
  // le dernier 21 %). Chaque place suivante part donc avec un peu plus d'argent : 30, 50, 70 ou 80 par place
  // pour 1 000, 1 500, 2 000 ou 2 500 au départ. Toutes les places se retrouvent alors autour de 25 %.
  const orderBonus = cash => Math.round(cash / 300) * 10;

  function start(s) {
    if (s.players.length < 2) throw new Error('Il faut au moins 2 joueurs.');
    const ev = [], c = { s, ev };
    shuffle(s.players);
    const plus = orderBonus(s.opts.cash);
    s.players.forEach((p, k) => Object.assign(p, { cash: s.opts.cash + k * plus, pos: 0, jail: false, jt: 0, cards: [], out: false }));
    s.own = {};
    OWNABLE.forEach(i => { s.own[i] = { o: null, h: 0, m: false }; });
    s.decks = {
      lm: { o: shuffle(M.CARDS.lm.map((_, i) => i)), i: 0 },
      ar: { o: shuffle(M.CARDS.ar.map((_, i) => i)), i: 0 }
    };
    Object.assign(s, { phase: 'play', turn: 0, step: 'roll', dbl: 0, pend: null, pot: 0, round: 1, winner: null, log: [], stay: null, deal: null, tries: null, trade: null, offers: 0, hist: [], gid: Math.random().toString(36).slice(2, 10) });
    mark(s, 0);
    log(c, 'La partie commence ! Ordre de jeu : ' + s.players.map(p => p.name).join(', ') + `. Bonus de départ : +${fmt(plus)} par place après la première.`);
    ev.push({ k: 'start' });
    ev.push({ k: 'round', n: 1 });
    ev.push({ k: 'turn', p: s.players[0].id });
    s.seq++;
    return ev;
  }

  /* ---------- argent ---------- */
  function payTo(c, from, to, amt, why) {
    if (!(amt > 0)) return;
    const s = c.s;
    if (to === 'each') {
      const others = s.players.filter(q => !q.out && q.id !== from);
      const per = Math.floor(amt / Math.max(1, others.length));
      others.forEach(q => payTo(c, from, q.id, per, why));
      return;
    }
    if (from === 'pot') s.pot -= amt; else if (from !== 'bank') byId(s, from).cash -= amt;
    if (to === 'pot') s.pot += amt; else if (to !== 'bank') byId(s, to).cash += amt;
    c.ev.push({ k: 'pay', from, to, amt, why });
  }

  // Encaisse tout de suite si possible, sinon ouvre une dette à régler.
  function charge(c, p, amt, to, why, label) {
    if (p.cash >= amt) { payTo(c, p.id, to, amt, why); return true; }
    c.s.pend = { t: 'debt', amt, to, why, label };
    c.s.step = 'debt';
    c.ev.push({ k: 'debt', p: p.id, amt });
    log(c, `${p.name} doit ${fmt(amt)} mais n'a que ${fmt(p.cash)} : il faut vendre ou hypothéquer.`);
    return false;
  }

  /* ---------- déplacements ---------- */
  function moveBy(c, p, n) {
    const from = p.pos, to = ((from + n) % 40 + 40) % 40;
    c.s.stay = null;
    c.ev.push({ k: 'move', p: p.id, from, to, n });
    p.pos = to;
    if (n > 0 && from + n >= 40) {
      const amt = to === 0 && c.s.opts.doubleGo ? M.SALARY * 2 : M.SALARY;
      payTo(c, 'bank', p.id, amt, 'salary');
      log(c, `${p.name} passe la ligne de départ : +${fmt(amt)}.`);
    }
  }

  function moveTo(c, p, to, back) {
    const n = back ? -(((p.pos - to) % 40 + 40) % 40) : (((to - p.pos) % 40 + 40) % 40) || 40;
    if (n !== 0) moveBy(c, p, n);
  }

  function toJail(c, p) {
    const from = p.pos;
    p.pos = 10; p.jail = true; p.jt = 0;
    c.s.dbl = 0; c.s.stay = null;
    c.ev.push({ k: 'jail', p: p.id, from });
    log(c, `${p.name} est envoyé ${M.W.to}.`);
  }

  /* ---------- loyers ---------- */
  function rentOf(s, ti, dice) {
    const t = T[ti], o = s.own[ti];
    if (!o || !o.o || o.m) return 0;
    if (t.type === 'prop') return o.h ? t.rent[o.h] : t.rent[0] * (ownsGroup(s, o.o, t.g) ? 2 : 1);
    const n = OWNABLE.filter(i => T[i].type === t.type && s.own[i].o === o.o).length;
    if (t.type === 'rail') return M.RAIL_RENT[n - 1];
    return (dice || 7) * M.UTIL_MULT[n >= 2 ? 1 : 0];
  }

  /* ---------- cases ---------- */
  function land(c, p) {
    const s = c.s, t = T[p.pos];
    switch (t.type) {
      case 'prop': case 'rail': case 'util': {
        const o = s.own[t.i];
        if (!o.o) {
          s.step = 'buy'; s.pend = { t: 'buy', tile: t.i };
          c.ev.push({ k: 'offer', p: p.id, tile: t.i });
          return 'wait';
        }
        if (o.o === p.id) {
          // Chez soi : on peut y construire une maison pendant cet arrêt, même sans tout le groupe.
          if (t.type === 'prop') { s.stay = t.i; c.ev.push({ k: 'home', p: p.id, tile: t.i }); }
          return 'ok';
        }
        const owner = byId(s, o.o);
        s.stay = t.i; // chez un autre : on pourra lui proposer de racheter la case
        if (o.m) { log(c, `${t.name} est hypothéqué : pas de loyer.`); return 'ok'; }
        const rent = rentOf(s, t.i, s.last);
        if (!rent || !owner) return 'ok';
        log(c, `${p.name} paie un loyer de ${fmt(rent)} ${M.au(owner.name)} (${t.name}).`);
        return charge(c, p, rent, owner.id, 'rent', M.au(owner.name)) ? 'ok' : 'wait';
      }
      case 'tax':
        log(c, `${p.name} paie « ${t.name} » : ${fmt(t.amount)}.`);
        return charge(c, p, t.amount, bankOrPot(s), 'tax', bankLabel(s)) ? 'ok' : 'wait';
      case 'card':
        return drawCard(c, p, t.deck);
      case 'gojail':
        log(c, `${M.W.flashLog} ${p.name} file ${M.W.to}.`);
        toJail(c, p);
        return 'jail';
      case 'park':
        if (s.opts.jackpot && s.pot > 0) {
          log(c, `${p.name} remporte la cagnotte : ${fmt(s.pot)} !`);
          payTo(c, 'pot', p.id, s.pot, 'pot');
        }
        return 'ok';
      default:
        return 'ok';
    }
  }

  function drawCard(c, p, deck) {
    const s = c.s, D = s.decks[deck], held = new Set();
    s.players.forEach(q => q.cards.forEach(cd => { if (cd.deck === deck) held.add(cd.id); }));
    let id, guard = 0;
    do { id = D.o[D.i]; D.i = (D.i + 1) % D.o.length; } while (held.has(id) && ++guard < 40);
    const card = M.CARDS[deck][id];
    c.ev.push({ k: 'card', p: p.id, deck, id });
    log(c, `${p.name} pioche une carte ${M.DECK_NAME[deck]} : « ${card.text} »`);
    return applyCard(c, p, deck, id, card.fx);
  }

  function applyCard(c, p, deck, id, fx) {
    const s = c.s;
    switch (fx.t) {
      case 'money':
        if (fx.v > 0) { payTo(c, 'bank', p.id, fx.v, 'card'); return 'ok'; }
        return charge(c, p, -fx.v, bankOrPot(s), 'card', bankLabel(s)) ? 'ok' : 'wait';
      case 'go':
        moveTo(c, p, fx.to, false); return land(c, p);
      case 'back':
        moveTo(c, p, fx.to, true); return land(c, p);
      case 'rel':
        moveBy(c, p, fx.v); return land(c, p);
      case 'near': {
        let i = p.pos;
        do { i = (i + 1) % 40; } while (T[i].type !== fx.type);
        moveTo(c, p, i, false);
        return land(c, p);
      }
      case 'jail':
        toJail(c, p); return 'jail';
      case 'free':
        p.cards.push({ deck, id }); return 'ok';
      case 'repair': {
        let amt = 0;
        OWNABLE.forEach(i => { const o = s.own[i]; if (o.o === p.id && o.h) amt += o.h === 5 ? fx.hotel : o.h * fx.house; });
        if (!amt) { log(c, `${p.name} n'a aucun bâtiment : rien à payer.`); return 'ok'; }
        log(c, `Montant des travaux : ${fmt(amt)}.`);
        return charge(c, p, amt, bankOrPot(s), 'card', bankLabel(s)) ? 'ok' : 'wait';
      }
      case 'each': {
        const others = s.players.filter(q => !q.out && q.id !== p.id);
        if (fx.v > 0) {
          others.forEach(q => { const v = Math.min(fx.v, q.cash); if (v > 0) payTo(c, q.id, p.id, v, 'card'); });
          return 'ok';
        }
        return charge(c, p, -fx.v * others.length, 'each', 'card', 'à chaque joueur') ? 'ok' : 'wait';
      }
    }
    return 'ok';
  }

  /* ---------- déroulement du tour ---------- */
  const roll2 = () => [1 + rnd(6), 1 + rnd(6)];

  function after(c, r) {
    const s = c.s;
    if (r === 'wait') return;
    s.pend = null;
    const p = s.players[s.turn];
    if (r !== 'jail' && s.dbl > 0 && !p.jail && !p.out) {
      s.step = 'roll';
      c.ev.push({ k: 'again', p: p.id });
      log(c, `${p.name} rejoue grâce au double.`);
    } else {
      s.step = 'end';
    }
  }

  function doRoll(c, p) {
    const s = c.s, d = roll2(), n = d[0] + d[1], dbl = d[0] === d[1];
    s.dice = d;
    c.ev.push({ k: 'dice', p: p.id, d });
    log(c, `${p.name} fait ${d[0]} + ${d[1]} = ${n}${dbl ? ' : double !' : '.'}`);
    if (dbl) {
      s.dbl++;
      if (s.dbl >= 3) {
        log(c, `Trois doubles d'affilée : ${p.name} file ${M.W.to} !`);
        toJail(c, p);
        after(c, 'jail');
        return;
      }
    } else s.dbl = 0;
    s.last = n;
    moveBy(c, p, n);
    after(c, land(c, p));
  }

  function rollInJail(c, p) {
    const s = c.s, d = roll2(), n = d[0] + d[1];
    s.dice = d; s.dbl = 0; s.last = n;
    c.ev.push({ k: 'dice', p: p.id, d });
    if (d[0] === d[1]) {
      p.jail = false; p.jt = 0;
      log(c, `${p.name} fait un double (${d[0]} + ${d[1]}) et sort ${M.W.from} !`);
      c.ev.push({ k: 'free', p: p.id });
      moveBy(c, p, n);
      after(c, land(c, p));
      return;
    }
    p.jt++;
    if (p.jt < 3) {
      log(c, `${p.name} fait ${d[0]} + ${d[1]} : pas de double, il reste ${M.W.to} (essai ${p.jt}/3).`);
      s.step = 'end';
      return;
    }
    p.jail = false; p.jt = 0;
    log(c, `${p.name} rate son 3e essai : il paie ${fmt(M.JAIL_FINE)} pour sortir.`);
    c.ev.push({ k: 'free', p: p.id });
    if (charge(c, p, M.JAIL_FINE, bankOrPot(s), 'jail', bankLabel(s))) { moveBy(c, p, n); after(c, land(c, p)); }
    else s.pend.next = { t: 'move', n };
  }

  function nextTurn(c) {
    const s = c.s, n = s.players.length;
    s.dbl = 0; s.pend = null; s.stay = null; s.deal = null; s.tries = null; s.trade = null; s.offers = 0;
    let i = s.turn, wrap = false;
    for (let k = 0; k < n; k++) {
      i = (i + 1) % n;
      if (i === 0) wrap = true;
      if (!s.players[i].out) break;
    }
    if (wrap) {
      s.round++;
      mark(s, s.round - 1);
      if (s.opts.limit && s.round > s.opts.limit) {
        log(c, `Fin des ${s.opts.limit} tours : place au décompte des fortunes !`);
        finish(c, richest(s));
        return;
      }
      c.ev.push({ k: 'round', n: s.round }); // l'interface annonce les tours qui restent
    }
    s.turn = i;
    const p = s.players[i];
    s.step = p.jail ? 'jail' : 'roll';
    c.ev.push({ k: 'turn', p: p.id });
  }

  function worth(s, p) {
    let v = p.cash;
    OWNABLE.forEach(i => {
      const o = s.own[i];
      if (o && o.o === p.id) {
        const t = T[i];
        v += o.m ? t.price / 2 : t.price;
        if (o.h) v += o.h * G[t.g].house;
      }
    });
    return v;
  }

  // La courbe des fortunes : un relevé par tour de table. Dans une très longue partie, on n'en garde qu'un sur deux.
  function mark(s, n) {
    const H = s.hist = s.hist || [];
    if (H.length && H[H.length - 1][0] >= n) H.pop();
    H.push([n].concat(s.players.map(p => (p.out ? 0 : Math.round(worth(s, p))))));
    if (H.length > 46) s.hist = H.filter((_, i) => i % 2 === 0 || i === H.length - 1);
  }

  // Classement : le vainqueur, puis les plus fortunés, puis les ruinés (le dernier tombé d'abord).
  const ranking = s => s.players.slice().sort((a, b) => ((b.id === s.winner) - (a.id === s.winner)) || (a.out - b.out) || (a.out ? (b.f || 0) - (a.f || 0) : worth(s, b) - worth(s, a)));

  // Ce qu'un joueur peut réunir en vendant tout (bâtiments à moitié prix, hypothèques).
  function liquidity(s, pid) {
    const p = byId(s, pid);
    let v = p ? p.cash : 0;
    OWNABLE.forEach(i => {
      const o = s.own[i];
      if (o && o.o === pid) {
        const t = T[i];
        if (o.h) v += o.h * G[t.g].house / 2;
        if (!o.m) v += t.price / 2;
      }
    });
    return v;
  }

  function richest(s) {
    const alive = s.players.filter(p => !p.out).sort((a, b) => worth(s, b) - worth(s, a));
    return alive.length ? alive[0].id : null;
  }

  function finish(c, wid) {
    const s = c.s, w = byId(s, wid);
    mark(s, s.opts.limit && s.round > s.opts.limit ? s.opts.limit : s.round);
    s.phase = 'over'; s.step = 'over'; s.winner = wid; s.pend = null; s.stay = null; s.deal = null; s.trade = null;
    c.ev.push({ k: 'over', p: wid });
    log(c, w ? `${w.name} remporte la partie !` : 'Partie terminée.');
  }

  function checkOver(c) {
    const alive = c.s.players.filter(p => !p.out);
    if (alive.length <= 1) { finish(c, alive[0] ? alive[0].id : null); return true; }
    return false;
  }

  function bankrupt(c, p, to) {
    const s = c.s;
    const cred = to && to !== 'bank' && to !== 'pot' && to !== 'each' ? byId(s, to) : null;
    let refund = 0;
    OWNABLE.forEach(i => {
      const o = s.own[i];
      if (o.o === p.id && o.h) { refund += o.h * G[T[i].g].house / 2; o.h = 0; c.ev.push({ k: 'build', p: p.id, tile: i, h: 0 }); }
    });
    if (refund) payTo(c, 'bank', p.id, refund, 'sell');
    if (cred) {
      if (p.cash > 0) payTo(c, p.id, cred.id, p.cash, 'bankrupt');
      OWNABLE.forEach(i => { const o = s.own[i]; if (o.o === p.id) { o.o = cred.id; c.ev.push({ k: 'own', tile: i, o: cred.id }); } });
      cred.cards.push(...p.cards);
    } else {
      if (p.cash > 0) payTo(c, p.id, to === 'pot' ? 'pot' : 'bank', p.cash, 'bankrupt');
      OWNABLE.forEach(i => { const o = s.own[i]; if (o.o === p.id) { o.o = null; o.m = false; c.ev.push({ k: 'own', tile: i, o: null }); } });
    }
    p.f = 1 + s.players.filter(q => q.out).length; // rang de chute : le dernier ruiné est le mieux classé des ruinés
    p.cards = []; p.out = true; p.cash = 0; p.jail = false;
    s.pend = null;
    c.ev.push({ k: 'bankrupt', p: p.id, to: cred ? cred.id : null });
    log(c, `${p.name} fait faillite${cred ? ' au profit de ' + cred.name : ''} !`);
  }

  /* ---------- gestion des biens ---------- */
  function canBuild(s, pid, ti) {
    const t = T[ti], o = s.own[ti];
    if (!o || t.type !== 'prop') return 'On ne construit que sur les terrains.';
    if (o.o !== pid) return "Ce terrain n'est pas à toi.";
    const gt = GROUP_TILES[t.g];
    if (!gt.every(i => s.own[i].o === pid)) return 'Il faut posséder tout le groupe de couleur.';
    if (gt.some(i => s.own[i].m)) return 'Un terrain du groupe est hypothéqué.';
    if (o.h >= 5) return 'Il y a déjà un hôtel.';
    if (o.h > Math.min(...gt.map(i => s.own[i].h))) return 'Construis de façon équilibrée sur le groupe.';
    const p = byId(s, pid);
    if (!p || p.cash < G[t.g].house) return "Pas assez d'argent.";
    return null;
  }
  // Arrêté sur son propre terrain : une maison (ou l'hôtel) par arrêt, sans condition de groupe.
  function canBuildHere(s, pid, ti) {
    const t = T[ti], o = s.own[ti];
    if (!o || t.type !== 'prop') return 'On ne construit que sur les terrains.';
    if (o.o !== pid) return "Ce terrain n'est pas à toi.";
    if (s.stay !== ti) return 'Arrête-toi sur ce terrain (ou réunis tout le groupe) pour y construire.';
    if (o.m) return 'Ce terrain est hypothéqué.';
    if (o.h >= 5) return 'Il y a déjà un hôtel.';
    const p = byId(s, pid);
    if (!p || p.cash < G[t.g].house) return "Pas assez d'argent.";
    return null;
  }
  // Construction possible par l'une ou l'autre règle ? Renvoie null, ou la raison du refus.
  function buildErr(s, pid, ti) {
    const err = canBuild(s, pid, ti);
    if (!err) return null;
    return s.stay === ti ? canBuildHere(s, pid, ti) : err;
  }
  // Ses propres terrains du même groupe (les autres peuvent appartenir à d'autres joueurs).
  const myGroup = (s, pid, g) => GROUP_TILES[g].filter(i => s.own[i].o === pid);
  function canSell(s, pid, ti) {
    const t = T[ti], o = s.own[ti];
    if (!o || o.o !== pid) return "Ce terrain n'est pas à toi.";
    if (!o.h) return 'Aucun bâtiment à vendre.';
    if (o.h < Math.max(...myGroup(s, pid, t.g).map(i => s.own[i].h))) return 'Vends de façon équilibrée sur le groupe.';
    return null;
  }
  function canMortgage(s, pid, ti) {
    const t = T[ti], o = s.own[ti];
    if (!o || o.o !== pid) return "Ce terrain n'est pas à toi.";
    if (o.m) return 'Déjà hypothéqué.';
    if (t.type === 'prop' && myGroup(s, pid, t.g).some(i => s.own[i].h > 0)) return "Vends d'abord les bâtiments du groupe.";
    return null;
  }
  function canUnmortgage(s, pid, ti) {
    const t = T[ti], o = s.own[ti];
    if (!o || o.o !== pid) return "Ce terrain n'est pas à toi.";
    if (!o.m) return "Ce terrain n'est pas hypothéqué.";
    const p = byId(s, pid);
    if (!p || p.cash < unmortCost(t)) return "Pas assez d'argent.";
    return null;
  }

  function manage(c, p, k, ti) {
    const s = c.s, st = s.step;
    if (!['roll', 'end', 'buy', 'debt', 'jail'].includes(st)) return 'Pas maintenant.';
    if ((k === 'build' || k === 'unmortgage') && st === 'debt') return "Règle d'abord ta dette.";
    if (!T[ti] || !T[ti].price) return 'Case invalide.';
    const err = { build: buildErr, sell: canSell, mortgage: canMortgage, unmortgage: canUnmortgage }[k](s, p.id, ti);
    if (err) return err;
    const t = T[ti], o = s.own[ti];
    if (k === 'build') {
      const viaStop = !!canBuild(s, p.id, ti); // construit grâce à l'arrêt sur la case : une seule fois
      payTo(c, p.id, 'bank', G[t.g].house, 'build');
      o.h++;
      if (viaStop) s.stay = null;
      c.ev.push({ k: 'build', p: p.id, tile: ti, h: o.h });
      log(c, `${p.name} construit ${o.h === 5 ? 'un hôtel' : 'une maison'} sur ${t.name}.`);
    } else if (k === 'sell') {
      const back = G[t.g].house / 2;
      o.h--;
      payTo(c, 'bank', p.id, back, 'sell');
      c.ev.push({ k: 'build', p: p.id, tile: ti, h: o.h });
      log(c, `${p.name} revend ${o.h === 4 ? "l'hôtel" : 'une maison'} de ${t.name} (+${fmt(back)}).`);
    } else if (k === 'mortgage') {
      o.m = true;
      payTo(c, 'bank', p.id, t.price / 2, 'mort');
      c.ev.push({ k: 'mort', p: p.id, tile: ti, on: true });
      log(c, `${p.name} hypothèque ${t.name} (+${fmt(t.price / 2)}).`);
    } else {
      const v = unmortCost(t);
      payTo(c, p.id, 'bank', v, 'unmort');
      o.m = false;
      c.ev.push({ k: 'mort', p: p.id, tile: ti, on: false });
      log(c, `${p.name} lève l'hypothèque de ${t.name} (−${fmt(v)}).`);
    }
    return null;
  }

  /* ---------- rachat : seulement le terrain d'un autre joueur sur lequel on vient de s'arrêter ---------- */
  const DEAL_STEPS = ['roll', 'end']; // après avoir payé le loyer, tant qu'on n'a pas relancé les dés
  const MAX_TRIES = 1;                // prix fixe : un refus, et on retente à son prochain passage
  // Prix de rachat, fixe : une fois et demie le prix d'achat, arrondi à la dizaine (140 € → 210 €).
  const dealPrice = ti => Math.round(T[ti].price * 1.5 / 10) * 10;
  // Pourquoi le joueur pid ne peut pas proposer de racheter la case ti (null s'il le peut).
  function dealErr(s, pid, ti) {
    const t = T[ti], o = s.own[ti], p = byId(s, pid);
    if (!t || !t.price || !o) return 'Case invalide.';
    if (s.stay !== ti || !p || p.pos !== ti) return 'Arrête-toi sur ce terrain pour proposer de le racheter.';
    const owner = o.o ? byId(s, o.o) : null;
    if (!owner || owner.out) return "Ce terrain n'appartient à personne.";
    if (owner.id === pid) return 'Ce terrain est déjà à toi.';
    if (o.h) return 'Il y a des bâtiments sur ce terrain : il ne peut pas être racheté.';
    if (s.tries && s.tries.tile === ti && s.tries.n >= MAX_TRIES) return `${owner.name} a refusé : retente ta chance à ton prochain passage.`;
    if (p.cash < dealPrice(ti)) return `Il te faut ${fmt(dealPrice(ti))} pour le racheter.`;
    return null;
  }

  function propose(c, p, a) {
    const s = c.s;
    if (!DEAL_STEPS.includes(s.step)) return "Termine d'abord ton action en cours.";
    const ti = a.tile | 0, err = dealErr(s, p.id, ti);
    if (err) return err;
    const price = dealPrice(ti); // le prix envoyé par l'interface ne compte pas : il est fixe
    const owner = byId(s, s.own[ti].o);
    s.deal = { from: p.id, to: owner.id, tile: ti, price };
    c.ev.push({ k: 'deal', from: p.id, to: owner.id, tile: ti, price });
    log(c, `${p.name} propose ${fmt(price)} ${M.au(owner.name)} pour racheter ${T[ti].name}.`);
    return null;
  }

  function answerDeal(c, yes) {
    const s = c.s, d = s.deal, buyer = byId(s, d.from), seller = byId(s, d.to), t = T[d.tile], o = s.own[d.tile];
    s.deal = null;
    const end = ok => c.ev.push({ k: 'dealEnd', ok, tile: d.tile, from: d.from, to: d.to, price: d.price });
    if (!yes) {
      s.tries = { tile: d.tile, n: s.tries && s.tries.tile === d.tile ? s.tries.n + 1 : 1 };
      end(false);
      log(c, `${seller ? seller.name : 'Le propriétaire'} refuse de vendre ${t.name}.`);
      return;
    }
    if (!buyer || buyer.out || !seller || seller.out || o.o !== seller.id || o.h || buyer.cash < d.price) {
      end(false);
      log(c, `L'offre pour ${t.name} n'est plus valable.`);
      return;
    }
    end(true); // « Marché conclu ! » d'abord, puis l'argent change de main
    payTo(c, buyer.id, seller.id, d.price, 'deal');
    o.o = buyer.id;
    s.stay = null; // racheté, pas « tombé chez soi » : pas de maison gratuite dans la foulée
    c.ev.push({ k: 'own', tile: d.tile, o: buyer.id });
    log(c, `Marché conclu : ${seller.name} vend ${t.name} ${M.au(buyer.name)} pour ${fmt(d.price)}.`);
  }

  /* ---------- échanges : une option de la salle d'attente ----------
     Pendant son tour, un joueur propose à un autre des terrains contre des terrains, avec ou sans argent en plus.
     Un terrain construit ne s'échange pas ; une hypothèque suit le terrain. */
  const TRADE_STEPS = ['roll', 'end', 'jail', 'debt'], MAX_OFFERS = 3;
  const tileList = a => (Array.isArray(a) ? [...new Set(a.map(x => x | 0))].filter(i => !!T[i] && !!T[i].price).slice(0, 12) : []);
  function tradeErr(s, pid, o) {
    if (!s.opts.trade) return 'Les échanges ne sont pas activés dans cette partie.';
    const p = byId(s, pid), q = byId(s, o.to), give = tileList(o.give), get = tileList(o.get), cash = Math.round(+o.cash) || 0;
    if (!p || p.out || s.players[s.turn] !== p || !TRADE_STEPS.includes(s.step)) return 'Tu pourras proposer un échange pendant ton tour.';
    if ((s.offers || 0) >= MAX_OFFERS) return 'Trois offres dans ce tour, ça suffit : retente au prochain.';
    if (!q || q.out || q === p) return 'Choisis avec qui échanger.';
    if (!give.length && !get.length) return 'Choisis au moins un terrain.';
    if (!give.length && cash <= 0) return 'Propose quelque chose en échange.';
    if (!get.length && cash >= 0) return 'Demande quelque chose en échange.';
    if (give.some(i => s.own[i].o !== p.id) || get.some(i => s.own[i].o !== q.id)) return 'Un de ces terrains a changé de propriétaire.';
    if (give.concat(get).some(i => s.own[i].h)) return "Un terrain construit ne s'échange pas : vends d'abord les bâtiments.";
    if (cash > p.cash) return `Tu n'as que ${fmt(p.cash)}.`;
    // Endetté, on ne brade pas ses terrains à un ami avant de faire faillite : ils valent au moins leur hypothèque.
    const half = a => a.reduce((v, i) => v + T[i].price * (s.own[i].m ? 0.25 : 0.5), 0);
    if (s.step === 'debt' && half(give) > half(get) - cash) return "Avec une dette à régler, demande au moins la valeur d'hypothèque de tes terrains.";
    if (-cash > q.cash) return `${q.name} n'a que ${fmt(q.cash)}.`;
    return null;
  }
  const lot = (tiles, cash) => tiles.map(i => T[i].name).concat(cash > 0 ? [fmt(cash)] : []).join(' + ') || 'rien';
  function offerTrade(c, p, a) {
    const s = c.s, err = tradeErr(s, p.id, a);
    if (err) return err;
    const d = s.trade = { from: p.id, to: a.to, give: tileList(a.give), get: tileList(a.get), cash: Math.round(+a.cash) || 0 }, q = byId(s, d.to);
    s.offers = (s.offers || 0) + 1;
    c.ev.push({ k: 'trade', ...d });
    log(c, `${p.name} propose un échange ${M.au(q.name)} : ${lot(d.give, d.cash)} contre ${lot(d.get, -d.cash)}.`);
    return null;
  }
  function answerTrade(c, yes) {
    const s = c.s, d = s.trade, p = byId(s, d.from), q = byId(s, d.to), end = ok => c.ev.push({ k: 'tradeEnd', ok, ...d });
    s.trade = null;
    if (!yes) { end(false); log(c, `${q ? q.name : 'Le joueur'} refuse l'échange.`); return; }
    s.offers--; const err = tradeErr(s, d.from, d); s.offers++; // tout est-il encore à sa place ?
    if (err) { end(false); log(c, "L'échange n'est plus possible."); return; }
    end(true);
    if (d.cash > 0) payTo(c, p.id, q.id, d.cash, 'swap'); else payTo(c, q.id, p.id, -d.cash, 'swap');
    d.give.forEach(i => { s.own[i].o = q.id; c.ev.push({ k: 'own', tile: i, o: q.id }); });
    d.get.forEach(i => { s.own[i].o = p.id; c.ev.push({ k: 'own', tile: i, o: p.id }); });
    if (s.stay != null && d.give.concat(d.get).includes(s.stay)) s.stay = null; // la case où l'on est vient de changer de main : ni maison gratuite, ni rachat
    log(c, `Échange conclu entre ${p.name} et ${q.name} : ${lot(d.give, d.cash)} contre ${lot(d.get, -d.cash)}.`);
  }

  /* ---------- point d'entrée des actions ---------- */
  function step(c, p, a) {
    const s = c.s, st = s.step;
    // Une offre en attente met le tour en pause : on attend la réponse (ou on retire l'offre).
    if (s.deal && a.k !== 'dealCancel') return 'Attends la réponse à ton offre, ou retire-la.';
    if (s.trade && a.k !== 'tradeCancel') return 'Attends la réponse à ton échange, ou retire-le.';
    switch (a.k) {
      case 'trade':
        return offerTrade(c, p, a);
      case 'tradeCancel': {
        const d = s.trade;
        if (!d) return "Tu n'as pas d'échange en cours.";
        s.trade = null;
        c.ev.push({ k: 'tradeEnd', ok: false, cancel: true, ...d });
        log(c, `${p.name} retire son offre d'échange.`);
        return null;
      }
      case 'propose':
        return propose(c, p, a);
      case 'dealCancel': {
        const d = s.deal;
        if (!d || d.from !== p.id) return "Tu n'as pas d'offre en cours.";
        s.deal = null;
        c.ev.push({ k: 'dealEnd', ok: false, cancel: true, tile: d.tile, from: d.from, to: d.to, price: d.price });
        log(c, `${p.name} retire son offre pour ${T[d.tile].name}.`);
        return null;
      }
      case 'roll':
        if (st !== 'roll') return 'Tu ne peux pas lancer les dés maintenant.';
        doRoll(c, p);
        return null;
      case 'payJail':
        if (st !== 'jail') return "Tu n'es pas " + M.W.to + '.';
        if (p.cash < M.JAIL_FINE) return "Pas assez d'argent pour payer la caution.";
        payTo(c, p.id, bankOrPot(s), M.JAIL_FINE, 'jail');
        p.jail = false; p.jt = 0; s.step = 'roll';
        c.ev.push({ k: 'free', p: p.id });
        log(c, `${p.name} paie ${fmt(M.JAIL_FINE)} et sort ${M.W.from}.`);
        return null;
      case 'useCard':
        if (st !== 'jail') return "Tu n'es pas " + M.W.to + '.';
        if (!p.cards.length) return "Tu n'as pas de carte « " + M.W.out + ' ».';
        p.cards.pop();
        p.jail = false; p.jt = 0; s.step = 'roll';
        c.ev.push({ k: 'free', p: p.id });
        log(c, `${p.name} utilise sa carte « ${M.W.out} ».`);
        return null;
      case 'rollJail':
        if (st !== 'jail') return "Tu n'es pas " + M.W.to + '.';
        rollInJail(c, p);
        return null;
      case 'buy': {
        if (st !== 'buy') return 'Rien à acheter.';
        const t = T[s.pend.tile];
        if (p.cash < t.price) return "Pas assez d'argent.";
        payTo(c, p.id, 'bank', t.price, 'buy');
        s.own[t.i].o = p.id;
        c.ev.push({ k: 'buy', p: p.id, tile: t.i });
        log(c, `${p.name} achète ${t.name} pour ${fmt(t.price)}.`);
        s.pend = null;
        after(c, 'ok');
        return null;
      }
      case 'pass':
        if (st !== 'buy') return 'Rien à refuser.';
        log(c, `${p.name} n'achète pas ${T[s.pend.tile].name}.`);
        s.pend = null;
        after(c, 'ok');
        return null;
      case 'build': case 'sell': case 'mortgage': case 'unmortgage':
        return manage(c, p, a.k, a.tile | 0);
      case 'payDebt': {
        if (st !== 'debt') return 'Aucune dette à payer.';
        const d = s.pend;
        if (p.cash < d.amt) return `Il te manque encore ${fmt(d.amt - p.cash)}.`;
        payTo(c, p.id, d.to, d.amt, d.why);
        log(c, `${p.name} règle sa dette de ${fmt(d.amt)}.`);
        const next = d.next;
        s.pend = null;
        if (next && next.t === 'move') { moveBy(c, p, next.n); after(c, land(c, p)); }
        else after(c, 'ok');
        return null;
      }
      case 'bankrupt':
        if (st !== 'debt') return 'Tu peux encore payer.';
        bankrupt(c, p, s.pend.to);
        if (!checkOver(c)) nextTurn(c);
        return null;
      case 'end':
        if (st !== 'end') return "Termine d'abord ton action.";
        nextTurn(c);
        return null;
    }
    return 'Action inconnue.';
  }

  function act(s, pid, a) {
    if (s.phase !== 'play') return { ok: false, err: "La partie n'est pas en cours." };
    a = a || {};
    const c = { s, ev: [] };
    try {
      if (a.k === 'dealYes' || a.k === 'dealNo') {
        // Seul le joueur à qui l'offre s'adresse y répond, même si ce n'est pas son tour.
        if (!s.deal) return { ok: false, err: "Cette offre n'est plus d'actualité." };
        if (s.deal.to !== pid) return { ok: false, err: "Cette offre ne t'est pas adressée." };
        answerDeal(c, a.k === 'dealYes');
      } else if (a.k === 'tradeYes' || a.k === 'tradeNo') {
        if (!s.trade) return { ok: false, err: "Cet échange n'est plus d'actualité." };
        if (s.trade.to !== pid) return { ok: false, err: "Cet échange ne t'est pas proposé." };
        answerTrade(c, a.k === 'tradeYes');
      } else {
        const p = s.players[s.turn];
        if (!p || p.id !== pid) return { ok: false, err: "Ce n'est pas ton tour." };
        const err = step(c, p, a);
        if (err) return { ok: false, err };
      }
    } catch (e) {
      console.error(e);
      return { ok: false, err: 'Erreur interne : ' + e.message };
    }
    s.seq++;
    return { ok: true, ev: c.ev };
  }

  // Pour l'hôte : un joueur passe en pilotage automatique (ou le reprend). « auto » : parce qu'il est absent ; il retrouvera sa place dès son retour.
  function setBot(s, pid, on, auto) {
    const p = byId(s, pid), ev = [];
    if (!p || p.ai || !!p.bot === !!on) return ev;
    const was = p.auto;
    p.bot = !!on; p.auto = !!(on && auto);
    log({ s, ev }, on ? (auto ? `${p.name} est absent : un bot joue à sa place en attendant.` : `Un bot joue maintenant à la place ${M.de(p.name)}.`)
      : was ? `${p.name} est de retour et reprend la main.` : `${p.name} reprend la main.`);
    s.seq++;
    return ev;
  }
  // Un joueur arrivé en cours de partie s'assoit à la place d'un bot, avec son argent et ses terrains.
  function seat(s, pid, o) {
    const p = byId(s, pid), ev = [];
    if (s.phase !== 'play' || !p || !p.ai || p.out) return null;
    const old = p.name;
    Object.assign(p, { name: cleanName(o.name) || 'Joueur', ai: false, bot: false, auto: false, cid: o.cid, k: o.k });
    log({ s, ev }, `${p.name} arrive et prend la place ${M.de(old)}.`);
    s.seq++;
    return ev;
  }
  // Message de l'hôte dans le journal (changement d'hôte, par exemple).
  function note(s, msg) { const ev = []; log({ s, ev }, msg); s.seq++; return ev; }

  M.E = {
    newState, addPlayer, removePlayer, setOpts, start, act, setBot, seat, note,
    rentOf, canBuild, canBuildHere, buildErr, canSell, canMortgage, canUnmortgage, unmortCost,
    worth, ranking, liquidity, ownsGroup, playerById: byId, fmt, dealErr, tradeErr, lot,
    GROUP_TILES, OWNABLE, DEAL_STEPS, TRADE_STEPS, MAX_OFFERS, dealPrice, orderBonus
  };
})(window.M);
