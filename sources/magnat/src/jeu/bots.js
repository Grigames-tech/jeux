/* Magnat — joueurs ordinateur : une décision à la fois, prise sur l'état courant. */
(function (M) {
  'use strict';
  const T = M.TILES, G = M.GROUPS, E = M.E;
  // Groupes les plus rentables (souvent visités après la prison) en premier.
  const GROUP_PRIORITY = [3, 2, 5, 4, 1, 6, 7, 0];
  // Intérêt d'un groupe quand il s'agit de racheter : 1 pour le meilleur, un peu moins à chaque rang.
  const GROUP_W = G.map((_, g) => 1 - 0.06 * Math.max(0, GROUP_PRIORITY.indexOf(g)));

  const owned = (s, pid) => E.OWNABLE.filter(i => s.own[i].o === pid);
  const countType = (s, pid, type) => E.OWNABLE.filter(i => T[i].type === type && s.own[i].o === pid).length;
  // A-t-il un groupe complet où il reste des maisons à poser ?
  const hasBuildable = (s, pid) => G.some((_, g) => {
    const gt = E.GROUP_TILES[g];
    return E.ownsGroup(s, pid, g) && !gt.some(i => s.own[i].m) && gt.some(i => s.own[i].h < 5);
  });

  function reserve(s, pid) {
    let r = 110;
    for (let g = 0; g < G.length; g++) {
      const gt = E.GROUP_TILES[g], o = s.own[gt[0]].o;
      if (o && o !== pid && E.ownsGroup(s, o, g) && gt.some(i => s.own[i].h > 0)) r += 70;
    }
    return Math.min(r, 450);
  }

  function shouldBuy(s, pid, t) {
    const p = E.playerById(s, pid);
    if (p.cash < t.price) return false;
    const left = p.cash - t.price, res = reserve(s, pid);
    if (t.type === 'prop') {
      const gt = E.GROUP_TILES[t.g];
      const mine = gt.filter(i => s.own[i].o === pid).length;
      const others = gt.map(i => s.own[i].o).filter(o => o && o !== pid);
      if (mine === gt.length - 1) return true;                                   // complète le groupe
      if (others.length === gt.length - 1 && new Set(others).size === 1) return left >= 30; // bloque un adversaire
      return left >= res;
    }
    if (t.type === 'rail') return left >= res * 0.8;
    return left >= res + 120;
  }

  function manage(s, pid) {
    const p = E.playerById(s, pid), res = reserve(s, pid);
    for (const g of GROUP_PRIORITY) {
      const gt = E.GROUP_TILES[g];
      if (!E.ownsGroup(s, pid, g) || gt.some(i => s.own[i].m)) continue;
      if (p.cash - G[g].house < res) continue;
      const min = Math.min(...gt.map(i => s.own[i].h));
      if (min >= 5) continue;
      const ti = gt.find(i => s.own[i].h === min && !E.canBuild(s, pid, i));
      if (ti != null) return { k: 'build', tile: ti };
    }
    // Arrêté sur un de ses terrains : une maison de plus, s'il reste de quoi voir venir.
    if (s.stay != null && !E.canBuildHere(s, pid, s.stay) && p.cash - G[T[s.stay].g].house >= res + 60) return { k: 'build', tile: s.stay };
    const morts = owned(s, pid).filter(i => s.own[i].m).sort((a, b) => {
      const ga = T[a].type === 'prop' && E.ownsGroup(s, pid, T[a].g) ? 0 : 1;
      const gb = T[b].type === 'prop' && E.ownsGroup(s, pid, T[b].g) ? 0 : 1;
      return ga - gb || T[a].price - T[b].price;
    });
    for (const ti of morts) {
      if (p.cash - E.unmortCost(T[ti]) >= res + 150) return { k: 'unmortgage', tile: ti };
    }
    return null;
  }

  function liquidate(s, pid) {
    const p = E.playerById(s, pid), need = s.pend.amt;
    if (p.cash >= need) return { k: 'payDebt' };
    if (E.liquidity(s, pid) < need) return { k: 'bankrupt' };
    const mine = owned(s, pid);
    const value = i => {
      const t = T[i];
      if (t.type === 'util') return 0;
      if (t.type === 'rail') return 1;
      return E.ownsGroup(s, pid, t.g) ? 3 : 2;
    };
    const morts = mine.filter(i => !E.canMortgage(s, pid, i)).sort((a, b) => value(a) - value(b) || T[a].price - T[b].price);
    if (morts.length) return { k: 'mortgage', tile: morts[0] };
    const sells = mine.filter(i => !E.canSell(s, pid, i)).sort((a, b) => s.own[b].h - s.own[a].h);
    if (sells.length) return { k: 'sell', tile: sells[0] };
    return { k: 'bankrupt' };
  }

  /* ---------- rachats ---------- */
  // Prix en dessous duquel le propriétaire pid refuse de céder la case ti à l'acheteur buyer.
  // Il garde ce qui compte : un groupe presque ou tout complet, plusieurs transports.
  function askPrice(s, pid, buyer, ti) {
    const t = T[ti], o = s.own[ti], p = E.playerById(s, pid);
    let factor = 1.5;
    if (t.type === 'prop') {
      const gt = E.GROUP_TILES[t.g];
      const buyerHas = gt.filter(i => i === ti || s.own[i].o === buyer).length;
      const mine = gt.filter(i => s.own[i].o === pid).length;
      if (mine === gt.length) factor = 3.5;              // il casserait son groupe complet
      else if (buyerHas === gt.length) factor = 3;       // l'acheteur compléterait son groupe
      else if (mine >= 2) factor = 2;
    } else if (t.type === 'rail') {
      factor = 1.25 + 0.25 * countType(s, pid, 'rail');
    } else factor = 1.4;
    if (p && p.cash < 150) factor *= 0.8; // à court d'argent, il se laisse convaincre plus vite
    return Math.round((o.m ? t.price * 0.6 : t.price) * factor);
  }

  // Offre de rachat reçue (prix fixe : 1,5 × le prix d'achat) : le bot vend si ce prix couvre ce que le terrain vaut pour lui.
  function dealReply(s, pid) {
    const d = s.deal;
    if (!d || d.to !== pid) return null;
    return d.price >= askPrice(s, pid, d.from, d.tile) ? 'dealYes' : 'dealNo';
  }

  /* Rachat proposé par un bot : seulement quand le terrain sert son jeu (compléter un groupe, s'en approcher,
     prendre pied dans un bon groupe encore libre, réunir des transports ou les deux services publics) et qu'il
     lui reste de quoi voir venir. Et pas à chaque
     passage : la décision est tirée au sort une fois par arrêt, et chaque refus refroidit l'envie de redemander. */
  const MEM = new WeakMap(); // par partie : décisions prises à chaque arrêt, refus essuyés, joueurs sollicités
  function memOf(s) {
    let m = MEM.get(s);
    if (!m) MEM.set(s, m = { stop: new Map(), no: new Map(), asked: new Map(), wait: null });
    return m;
  }

  // Envie (de 0 à 1) de proposer le rachat de la case ti, avant de deviner la réponse du propriétaire.
  function dealWish(s, pid, ti) {
    const t = T[ti], me = E.playerById(s, pid), o = s.own[ti], res = reserve(s, pid);
    let w = 0, floor = res, completes = false;
    if (t.type === 'prop') {
      const gt = E.GROUP_TILES[t.g];
      const mine = gt.filter(i => s.own[i].o === pid).length;
      if (mine === gt.length - 1) { w = 0.9; floor = res * 0.5; completes = true; }  // complète son groupe : il pourra construire
      else if (mine >= 1 && mine === gt.length - 2) {                                  // il ne lui manquera plus qu'une case
        const rest = gt.find(i => i !== ti && s.own[i].o !== pid), ro = s.own[rest].o;
        w = 0.6 * GROUP_W[t.g] * (!ro ? 1.2 : ro === o.o ? 0.8 : 0.55);               // la dernière est-elle encore à la banque ?
      } else if (!mine && GROUP_PRIORITY.indexOf(t.g) < 4 && gt.every(i => i === ti || !s.own[i].o)) {
        w = 0.12 * GROUP_W[t.g]; floor = res + 200;                                    // un pied dans un bon groupe encore libre
      }
    } else if (t.type === 'rail') {
      w = [0, 0.35, 0.5, 0.7][countType(s, pid, 'rail')] || 0; floor = res * 0.8;
    } else if (countType(s, pid, 'util')) { w = 0.25; floor = res + 120; }
    if (!w) return 0;
    if (o.m && !completes) w *= 0.5;                          // hypothéqué : il faudra encore payer pour le lever
    if (!completes && hasBuildable(s, pid)) floor += 100;     // des maisons à poser : l'argent y sert mieux
    const left = me.cash - E.dealPrice(ti);
    if (left < floor) return 0;
    if (left >= floor + 400) w *= 1.25;
    // Partie au décompte des fortunes : payer 1,5 × le prix fait baisser sa fortune, à éviter près de la fin.
    if (s.opts.limit) {
      const roundsLeft = s.opts.limit - s.round + 1;
      if (roundsLeft <= 2) return 0;
      if (roundsLeft <= 5) w *= completes ? 0.75 : 0.4;
    }
    return Math.min(0.9, w);
  }

  // Réponse à sa dernière offre : un refus est retenu, pour moins insister la fois suivante.
  function noteAnswer(s, m) {
    const w = m.wait, q = m.tw;
    if (q) { m.tw = null; if (s.own[q.tile].o === q.to) { const k = 't' + q.pid + '|' + q.to + '|' + q.tile; m.no.set(k, (m.no.get(k) || 0) + 1); } }
    if (!w || s.deal) return;
    m.wait = null;
    if (s.tries && s.tries.tile === w.tile && s.own[w.tile].o !== w.pid) {
      const k = w.pid + '|' + w.tile;
      m.no.set(k, (m.no.get(k) || 0) + 1);
    }
  }

  function wantDeal(s, pid, opts) {
    const ti = s.stay;
    if (ti == null || !E.DEAL_STEPS.includes(s.step) || E.dealErr(s, pid, ti)) return null;
    const m = memOf(s), sellerId = s.own[ti].o, seller = E.playerById(s, sellerId);
    if (!seller || (opts && opts.canAsk && !opts.canAsk(seller))) return null; // propriétaire absent : inutile de lui écrire
    const key = pid + '|' + ti + '|' + s.round;
    let go = m.stop.get(key);
    if (go === undefined) {
      let w = dealWish(s, pid, ti);
      if (w > 0) {
        if (askPrice(s, sellerId, pid, ti) > E.dealPrice(ti)) w *= seller.bot ? 0.25 : 0.75; // il refusera sans doute : on tente parfois
        w *= Math.pow(0.35, m.no.get(pid + '|' + ti) || 0);                                  // déjà refusé : on insiste moins
        if (!seller.bot && s.round - (m.asked.get(sellerId) || -9) < 2) w *= 0.4;            // un joueur déjà sollicité il y a peu
      }
      go = w > 0 && Math.random() < w;
    }
    m.stop.set(key, false); // une seule offre par arrêt
    if (!go) return null;
    m.asked.set(sellerId, s.round);
    m.wait = { pid, tile: ti };
    return { k: 'propose', tile: ti };
  }

  /* ---------- échanges (option) ---------- */
  // Ce que valent les terrains d'un joueur pour lui, si « who(i) » donne le propriétaire de chaque case : un groupe complet vaut
  // bien plus que ses terrains séparés, un groupe bientôt complet un peu plus. À l'approche du décompte, seul le prix compte encore.
  function estate(s, pid, who) {
    const left = s.opts.limit ? s.opts.limit - s.round + 1 : 99, hope = Math.min(1, left / 12);
    let v = 0;
    G.forEach((g, n) => {
      const gt = E.GROUP_TILES[n], mine = gt.filter(i => who(i) === pid), free = gt.filter(i => !who(i)).length;
      if (!mine.length) return;
      const k = mine.length === gt.length ? 2.5 * GROUP_W[n] : mine.length === gt.length - 1 ? (free ? 1.5 : 1.3) * GROUP_W[n] : mine.length + free === gt.length ? 1.05 : 0.95;
      mine.forEach(i => { v += T[i].price * (1 + (k - 1) * hope) * (s.own[i].m ? 0.62 : 1) + s.own[i].h * g.house * 0.9; });
    });
    const rails = E.OWNABLE.filter(i => T[i].type === 'rail' && who(i) === pid), utils = E.OWNABLE.filter(i => T[i].type === 'util' && who(i) === pid);
    rails.forEach(i => { v += 200 * (1 + [0, 0.1, 0.25, 0.45][rails.length - 1] * hope) * (s.own[i].m ? 0.62 : 1); });
    utils.forEach(i => { v += 150 * (utils.length > 1 ? 1.1 : 0.9) * (s.own[i].m ? 0.62 : 1); });
    return v;
  }
  // Ce que l'argent vaut : sous sa réserve de sécurité, chaque euro compte davantage.
  const purse = (cash, res) => cash - Math.max(0, res - cash) * 0.5;
  // Ce que chacun gagne (ou perd) à un échange : { from, to }.
  function tradeGains(s, d) {
    const now = i => s.own[i].o, then = i => (d.give.includes(i) ? d.to : d.get.includes(i) ? d.from : now(i));
    const gain = (pid, plus) => { const c = E.playerById(s, pid).cash, r = reserve(s, pid) * 0.7; return estate(s, pid, then) - estate(s, pid, now) + purse(c + plus, r) - purse(c, r); };
    // Aider l'autre à compléter un groupe est dangereux : c'est aussi chez lui qu'on tombera.
    const threat = pid => E.GROUP_TILES.reduce((v, gt, g) => (gt.every(i => then(i) === pid) && !gt.every(i => now(i) === pid) ? v + gt.reduce((a, i) => a + T[i].price, 0) * 0.8 * GROUP_W[g] : v), 0);
    return { from: gain(d.from, -d.cash) - threat(d.to), to: gain(d.to, d.cash) - threat(d.from) };
  }
  // Un bot accepte s'il y gagne, et si l'autre n'y gagne pas beaucoup plus que lui.
  const fair = (mine, his) => mine >= Math.max(15, his * 0.38);
  function tradeReply(s, pid) {
    const d = s.trade;
    if (!d || d.to !== pid) return null;
    const g = tradeGains(s, d), me = E.playerById(s, pid);
    return fair(g.to, g.from) && me.cash + d.cash >= Math.min(me.cash, reserve(s, pid) * 0.6) ? 'tradeYes' : 'tradeNo';
  }

  // Les bons échanges pour un joueur, du meilleur au moins bon : un terrain qui avance un de ses groupes, contre ce qui lui sert moins,
  // un peu d'argent, ou les deux. ok(joueur) : à qui on peut le proposer ; weight(joueur, terrain) : l'envie de le faire.
  function seekTrades(s, pid, ok, weight) {
    const me = E.playerById(s, pid), res = reserve(s, pid), bare = id => owned(s, id).filter(i => !s.own[i].h), near = (id, i) => {
      if (T[i].type !== 'prop') return T[i].type === 'rail' && countType(s, id, 'rail') >= 1;
      return E.GROUP_TILES[T[i].g].filter(k => k !== i && s.own[k].o === id).length >= Math.max(1, E.GROUP_TILES[T[i].g].length - 2);
    };
    const spare = bare(pid).filter(i => T[i].type !== 'prop' || !E.ownsGroup(s, pid, T[i].g)), found = [];
    s.players.forEach(q => {
      if (q.out || q.id === pid || (ok && !ok(q))) return;
      bare(q.id).filter(i => near(pid, i) && (T[i].type !== 'prop' || !E.ownsGroup(s, q.id, T[i].g))).forEach(w => {
        let best = null;
        [[]].concat(spare.map(i => [i])).forEach(give => {
          if (give.length && T[give[0]].type === 'prop' && T[give[0]].g === T[w].g) return;
          const d = { from: pid, to: q.id, give, get: [w], cash: 0 }, g = tradeGains(s, d);
          // de quoi intéresser l'autre, arrondi à la dizaine
          let c = Math.max(20 - g.to, (0.42 * g.from - g.to) / 1.42);
          c = Math.max(give.length ? -q.cash + 150 : 10, Math.ceil(c / 10) * 10);
          if (c > 0 && me.cash - c < res * 0.8) return;
          d.cash = c;
          const h = tradeGains(s, d);
          if (h.from < 60 || !fair(h.to, h.from) || E.tradeErr(s, pid, d)) return;
          const score = h.from * (weight ? weight(q, w) : 1);
          if (score > 60 && (!best || score > best.score)) best = { score, d };
        });
        if (best) found.push(best);
      });
    });
    return found.sort((x, y) => y.score - x.score).map(x => x.d);
  }
  function wantTrade(s, pid, opts) {
    if (!s.opts.trade || s.offers || s.trade || !['roll', 'end'].includes(s.step) || (s.opts.limit && s.opts.limit - s.round < 2)) return null;
    const m = memOf(s), key = 't' + pid + '|' + s.round;
    if (m.stop.has(key)) return null;
    m.stop.set(key, false);
    if (Math.random() > 0.22) return null; // pas à chaque tour : la table doit pouvoir réagir
    const d = seekTrades(s, pid,
      q => !(opts && opts.canAsk && !opts.canAsk(q)) && (q.bot || s.round - (m.asked.get('t' + q.id) || -9) >= 3), // un joueur n'est pas harcelé
      (q, w) => Math.pow(0.4, m.no.get('t' + pid + '|' + q.id + '|' + w) || 0) * (q.bot ? 1 : 0.9))[0];
    if (!d) return null;
    m.asked.set('t' + d.to, s.round);
    m.tw = { pid, to: d.to, tile: d.get[0] };
    return { k: 'trade', to: d.to, give: d.give, get: d.get, cash: d.cash };
  }
  // L'argent qui partage au mieux le gain entre les deux joueurs (bouton « Équilibrer »).
  function balance(s, d) {
    const p = E.playerById(s, d.from), q = E.playerById(s, d.to);
    let best = 0, gap = Infinity;
    for (let c = d.get.length && d.give.length ? -Math.floor(q.cash / 10) * 10 : d.get.length ? 10 : -Math.floor(q.cash / 10) * 10; c <= (d.get.length ? p.cash : -10); c += 10) {
      const g = tradeGains(s, { ...d, cash: c }), k = Math.abs(g.from - g.to);
      if (k < gap - 0.01 || (k < gap + 0.01 && Math.abs(c) < Math.abs(best))) { gap = k; best = c; }
    }
    return best;
  }

  // opts.canAsk(joueur) : peut-on lui faire une offre (un joueur hors ligne ne répondrait pas) ?
  function decide(s, pid, opts) {
    if (s.phase !== 'play') return null;
    const p = s.players[s.turn];
    if (!p || p.id !== pid) return null;
    if (s.deal || s.trade) return null; // une offre attend sa réponse : celui qui l'a faite patiente
    noteAnswer(s, memOf(s));
    switch (s.step) {
      case 'jail': {
        if (p.cards.length) return { k: 'useCard' };
        let housesOut = 0;
        E.OWNABLE.forEach(i => { const o = s.own[i]; if (o.o && o.o !== pid) housesOut += o.h; });
        if (housesOut < 6 && p.cash >= M.JAIL_FINE + reserve(s, pid)) return { k: 'payJail' };
        return { k: 'rollJail' };
      }
      case 'roll': return wantDeal(s, pid, opts) || wantTrade(s, pid, opts) || manage(s, pid) || { k: 'roll' };
      case 'buy': return shouldBuy(s, pid, T[s.pend.tile]) ? { k: 'buy' } : { k: 'pass' };
      case 'debt': return liquidate(s, pid);
      case 'end': return wantDeal(s, pid, opts) || wantTrade(s, pid, opts) || manage(s, pid) || { k: 'end' };
    }
    return null;
  }

  M.Bot = { decide, dealReply, tradeReply, tradeGains, seekTrades, balance };
})(window.M);
