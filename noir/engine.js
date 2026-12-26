// Règles du jeu et bot. Aucun accès à la page : tout passe par un état simple (JSON).
// L'état complet S vit chez l'hôte (ou en solo). Chaque joueur ne reçoit que view(S, p).
{
  const HAND = 6;     // cartes spéciales en main au maximum
  // Réglages : ampoules par joueur, cartes spéciales (0 sans, 1 normal, 2 à gogo), secondes par tour (0 : libre), manches avant que la mise monte
  const OPT = { b: 5, sp: 1, t: 0, m: 3 };
  const CHOIX = { b: [3, 5, 7], sp: [0, 1, 2], t: [0, 30, 15], m: [3, 1] };
  const propre = o => { const r = {}; for (const k in OPT) r[k] = CHOIX[k].includes(o?.[k]) ? o[k] : OPT[k]; return r; };

  // w : fréquence dans le tirage. table : la carte reste posée pendant la manche.
  const SP = {
    surtension: { n: 'Surtension', w: 5, table: 1, d: "L'adversaire perd 1 ampoule de plus s'il perd la manche." },
    orage:      { n: 'Orage', w: 2, table: 1, d: 'La manche coûte 2 ampoules de plus, à celui de vous deux qui perd.' },
    fusible:    { n: 'Fusible', w: 5, table: 1, d: 'Tu perds 1 ampoule de moins si tu perds la manche.' },
    torche:     { n: 'Lampe torche', w: 4, d: "Tu vois la carte cachée de l'adversaire." },
    pince:      { n: 'Pince', w: 4, d: 'Sa dernière carte visible retourne dans la pioche.' },
    regret:     { n: 'Marche arrière', w: 4, d: 'Ta dernière carte visible retourne dans la pioche.' },
    echange:    { n: 'Échange', w: 3, d: 'Vos dernières cartes visibles changent de camp.' },
    main:       { n: 'Main heureuse', w: 2, d: 'Tu pioches la meilleure carte possible pour toi.' },
    poison:     { n: 'Cadeau empoisonné', w: 3, d: "L'adversaire est obligé de piocher une carte." },
    regle17:    { n: 'Règle du 17', w: 2, table: 1, goal: 17, d: "L'objectif devient 17 pour cette manche." },
    regle24:    { n: 'Règle du 24', w: 2, table: 1, goal: 24, d: "L'objectif devient 24 pour cette manche." },
    coupure:    { n: 'Coupure', w: 3, d: "Retire la dernière carte que l'adversaire a posée sur la table." },
    baillon:    { n: 'Bâillon', w: 2, d: "L'adversaire ne peut plus jouer de carte spéciale pendant cette manche." },
    pile:       { n: 'Pile de secours', w: 1, d: 'Tu rallumes tout de suite une de tes ampoules.' }
  };
  const KEYS = Object.keys(SP);

  const shuffle = a => {
    for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  };
  const sum = cs => cs.reduce((s, c) => s + c.n, 0);
  const lastShown = cs => { const c = cs[cs.length - 1]; return c && !c.h ? c : null; };

  function pick() {
    let r = Math.random() * KEYS.reduce((s, k) => s + SP[k].w, 0);
    for (const k of KEYS) if ((r -= SP[k].w) < 0) return k;
    return KEYS[0];
  }
  const give = (p, n) => { while (n-- > 0 && p.sp.length < HAND) p.sp.push(pick()); };
  const log = (S, t, p, x) => { S.ev.push({ i: ++S.seq, t, p, x }); if (S.ev.length > 10) S.ev.shift(); };

  function newGame(names, old, opt) {
    const o = propre(opt || old?.opt), S = {
      opt: o,
      gid: Math.random().toString(36).slice(2, 9), seq: old ? old.seq : 0, ack: old ? old.ack : 0, ev: [],
      round: 0, carry: 0, first: Math.random() < .5 ? 0 : 1, loser: -1,
      P: names.map(nm => ({ nm, bulbs: o.b, sp: [], cards: [], ready: false, seen: false, gag: false }))
    };
    if (o.sp) S.P.forEach(p => give(p, o.sp + 2));
    startRound(S);
    return S;
  }

  function startRound(S) {
    S.round++;
    S.phase = 'play'; S.res = null; S.stays = 0; S.fx = [];
    S.deck = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]);
    S.turn = (S.first + S.round - 1) % 2;
    S.base = 1 + Math.floor((S.round - 1) / S.opt.m) + S.carry;
    S.P.forEach((p, i) => {
      p.cards = [{ n: S.deck.pop(), h: 1 }, { n: S.deck.pop() }];
      p.ready = p.seen = p.gag = false;
      if (S.round > 1 && S.opt.sp) give(p, S.opt.sp - 1 + (S.loser === i ? 2 : 1));
    });
    log(S, 'round', S.turn, S.round);
  }

  const goal = S => { for (let i = S.fx.length - 1; i >= 0; i--) if (SP[S.fx[i].k].goal) return SP[S.fx[i].k].goal; return 21; };
  function stake(S, p) {
    let n = S.base;
    for (const f of S.fx) {
      if (f.k === 'orage') n += 2;
      if (f.k === 'surtension' && f.p !== p) n++;
      if (f.k === 'fusible' && f.p === p) n--;
    }
    return Math.max(0, n);
  }

  // Ce que le joueur p a le droit de savoir. C'est le seul format vu par l'affichage, le bot et l'invité.
  // temoin : quelqu'un qui regarde la partie. Il est du côté du joueur p, mais aucune carte cachée ne lui est montrée.
  function view(S, p, temoin) {
    const a = S.P[p], b = S.P[1 - p], open = S.phase !== 'play', R = S.res;
    return {
      opt: S.opt, tm: temoin ? 1 : 0, tour: S.turn === p ? 0 : 1, n: S.seq,
      gid: S.gid, ack: S.ack, round: S.round, phase: S.phase, mine: S.turn === p && !open && !temoin, goal: goal(S), deck: S.deck.length, stays: S.stays,
      me: { nm: a.nm, bulbs: a.bulbs, sp: temoin ? [] : a.sp.slice(), cards: a.cards.map(c => ({ n: temoin && c.h && !open ? 0 : c.n, h: c.h | 0 })), stake: stake(S, p), seen: a.seen, gag: a.gag, ready: a.ready },
      op: { nm: b.nm, bulbs: b.bulbs, sp: b.sp.length, cards: b.cards.map(c => ({ n: c.h && !open && (temoin || !b.seen) ? 0 : c.n, h: c.h | 0 })), stake: stake(S, 1 - p), seen: b.seen, gag: b.gag, ready: b.ready },
      fx: S.fx.map(f => ({ k: f.k, i: f.i, me: f.p === p })),
      res: R && { t: [R.t[p], R.t[1 - p]], b: [R.b[p], R.b[1 - p]], goal: R.goal, w: R.w < 0 ? 0 : R.w === p ? 1 : -1, loss: R.loss, heal: R.heal, end: R.end },
      ev: S.ev.map(e => ({ i: e.i, t: e.t, me: e.p === p, x: e.x }))
    };
  }

  const total = who => sum(who.cards);
  const canDraw = v => v.mine && v.deck > 0 && total(v.me) <= v.goal;

  // Renvoie '' si la carte k est jouable, sinon la raison affichée au joueur.
  function why(v, k) {
    if (!v.mine) return "Ce n'est pas ton tour";
    if (v.me.gag) return 'Tu es bâillonné pour cette manche';
    const mineShown = lastShown(v.me.cards), hisShown = lastShown(v.op.cards);
    switch (k) {
      case 'torche': return v.op.seen ? 'Tu vois déjà sa carte' : '';
      case 'pince': return hisShown ? '' : 'Pas de carte visible en face';
      case 'regret': return mineShown ? '' : "Tu n'as pas de carte visible";
      case 'echange': return mineShown && hisShown ? '' : 'Il faut une carte visible chacun';
      case 'main': case 'poison': return v.deck ? '' : 'La pioche est vide';
      case 'regle17': case 'regle24': return v.goal === SP[k].goal ? "C'est déjà l'objectif" : '';
      case 'coupure': return v.fx.some(f => !f.me) ? '' : 'Rien à retirer sur la table';
      case 'baillon': return v.op.gag ? 'Déjà bâillonné' : '';
      case 'fusible': return v.me.stake ? '' : 'Tu ne risques déjà rien';
      case 'pile': return v.me.bulbs < v.opt.b ? '' : 'Toutes tes ampoules sont allumées';
      default: return '';
    }
  }

  function play(S, p, k) {
    const a = S.P[p], b = S.P[1 - p];
    a.sp.splice(a.sp.indexOf(k), 1);
    S.stays = 0;
    let x = k;
    const back = who => { const c = who.cards.pop(); S.deck.push(c.n); shuffle(S.deck); return c.n; };
    if (SP[k].table) S.fx.push({ k, p, i: S.seq + 1 });
    else if (k === 'torche') b.seen = true;
    else if (k === 'pince') x = k + ':' + back(b);
    else if (k === 'regret') x = k + ':' + back(a);
    else if (k === 'echange') { const c = a.cards.pop(), d = b.cards.pop(); a.cards.push(d); b.cards.push(c); }
    else if (k === 'main') {
      const room = goal(S) - sum(a.cards), sorted = S.deck.slice().sort((m, n) => m - n);
      const best = sorted.filter(n => n <= room).pop() || sorted[0];
      S.deck.splice(S.deck.indexOf(best), 1); a.cards.push({ n: best }); x = k + ':' + best;
    }
    else if (k === 'poison') { const n = S.deck.pop(); b.cards.push({ n }); x = k + ':' + n; }
    else if (k === 'coupure') { let i = S.fx.length - 1; while (S.fx[i].p === p) i--; x = k + ':' + S.fx[i].k; S.fx.splice(i, 1); }
    else if (k === 'baillon') b.gag = true;
    else if (k === 'pile') a.bulbs++;
    log(S, 'sp', p, x);
  }

  function reveal(S) {
    const T = goal(S), t = S.P.map(p => sum(p.cards)), over = t.map(n => n > T);
    let w = -1;
    if (over[0] !== over[1]) w = over[0] ? 1 : 0;
    else if (t[0] !== t[1]) w = (t[0] > t[1]) !== over[0] ? 0 : 1;   // sous l'objectif : le plus grand ; au-dessus : le plus petit
    const b = S.P.map(p => p.bulbs), R = { goal: T, t, w, b, loss: 0, heal: 0, end: false };
    if (w >= 0) {
      const l = 1 - w;
      R.loss = Math.min(S.P[l].bulbs, stake(S, l));
      S.P[l].bulbs -= R.loss;
      if (t[w] === T && S.P[w].bulbs < S.opt.b) { S.P[w].bulbs++; R.heal = 1; }
      R.end = S.P[l].bulbs === 0;
      S.carry = 0;
    } else S.carry++;
    S.loser = w < 0 ? -1 : 1 - w;
    S.phase = 'reveal'; S.res = R;
    log(S, 'reveal', w < 0 ? 0 : w, w);
  }

  // Applique une action. Renvoie false si elle est interdite : l'hôte ne fait jamais confiance à l'invité.
  function act(S, p, a, x) {
    if (a === 'ready') {
      if (S.phase !== 'reveal' || S.P[p].ready) return false;
      S.P[p].ready = true;
      if (S.P[0].ready && S.P[1].ready) {
        if (S.res.end) Object.assign(S, newGame(S.P.map(q => q.nm), S)); else startRound(S);
      }
      return true;
    }
    if (S.phase !== 'play' || S.turn !== p) return false;
    const v = view(S, p);
    if (a === 'draw') {
      if (!canDraw(v)) return false;
      const n = S.deck.pop(); S.P[p].cards.push({ n }); S.stays = 0; S.turn = 1 - p; log(S, 'draw', p, n);
      return true;
    }
    if (a === 'stay') {
      log(S, 'stay', p);
      if (++S.stays === 2) reveal(S); else S.turn = 1 - p;
      return true;
    }
    if (a === 'sp') {
      if (!SP[x] || !S.P[p].sp.includes(x) || why(v, x)) return false;
      play(S, p, x);
      return true;
    }
    return false;
  }

  // ---- Bot : il ne lit que view(S, 1), donc il ne triche pas. ----
  const LEVELS = {
    facile: { sims: 40, special: .3, gain: .45, slip: .22 },
    normal: { sims: 160, special: .75, gain: .3, slip: .05 },
    cruel:  { sims: 420, special: 1, gain: .2, slip: 0 }
  };

  // Valeur moyenne (-1 à 1) d'une situation, en tirant au hasard ce qu'il ne voit pas.
  function worth(q, move, sims) {
    let s = 0;
    const risk = (pool, t) => pool.length ? pool.filter(n => t + n > q.T).length / pool.length : 1;
    for (let i = 0; i < sims; i++) {
      const pool = shuffle(q.pool.slice());
      let m = q.m, o = q.o + (q.hid || pool.pop() || 0), stays = q.stays, turn = 1;
      if (q.push && pool.length) o += pool.pop();
      if (move === 'draw') { m += pool.pop() || 0; stays = 0; } else stays++;
      while (stays < 2) {
        const t = turn ? o : m;
        if (t < q.T && risk(pool, t) <= .45) { const n = pool.pop(); if (turn) o += n; else m += n; stays = 0; } else stays++;
        turn ^= 1;
      }
      const a = m > q.T, b = o > q.T;
      s += a !== b ? (a ? -1 : 1) : m === o ? 0 : (m > o) !== a ? 1 : -1;
    }
    return s / sims;
  }
  function best(q, sims) {
    const stay = worth(q, 'stay', sims), draw = q.m <= q.T && q.pool.length > (q.hid ? 0 : 1) ? worth(q, 'draw', sims) : -2;
    return draw > stay ? { a: 'draw', v: draw } : { a: 'stay', v: stay };
  }

  function bot(v, level) {
    const L = LEVELS[level] || LEVELS.normal, known = v.op.cards.find(c => c.h);
    const seen = [...v.me.cards, ...v.op.cards].map(c => c.n);
    const pool = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].filter(n => !seen.includes(n));
    const q = { m: total(v.me), o: sum(v.op.cards.filter(c => !c.h)), hid: known ? known.n : 0, pool, T: v.goal, stays: v.stays, push: 0 };
    const now = best(q, L.sims);
    const usable = v.me.sp.filter((k, i, a) => a.indexOf(k) === i && !why(v, k));
    if (usable.length && Math.random() < L.special) {
      const mc = lastShown(v.me.cards), oc = lastShown(v.op.cards);
      const his = v.fx.filter(f => !f.me).pop();
      let top = null;
      for (const k of usable) {
        let g = 0, alt = null;
        if (k === 'pince') alt = { ...q, o: q.o - oc.n, pool: [...pool, oc.n], stays: 0 };
        if (k === 'regret') alt = { ...q, m: q.m - mc.n, pool: [...pool, mc.n], stays: 0 };
        if (k === 'echange') alt = { ...q, m: q.m - mc.n + oc.n, o: q.o - oc.n + mc.n, stays: 0 };
        if (k === 'main') { const n = pool.filter(c => c <= q.T - q.m).pop() || pool[0]; alt = { ...q, m: q.m + n, pool: pool.filter(c => c !== n), stays: 0 }; }
        if (k === 'poison') alt = { ...q, push: 1, stays: 0 };
        if (SP[k].goal) alt = { ...q, T: SP[k].goal, stays: 0 };
        if (k === 'coupure') {
          if (SP[his.k].goal) alt = { ...q, T: 21, stays: 0 };
          else if (his.k !== 'fusible' && now.v < .2) g = .4;
          else if (his.k === 'fusible' && now.v > .4) g = .35;
        }
        if (alt) g = best(alt, L.sims).v - now.v;
        if (k === 'surtension' && now.v > .4) g = .5;
        if (k === 'orage' && now.v > .6) g = .6;
        if (k === 'fusible' && now.v < -.3) g = .5;
        if (k === 'torche' && Math.abs(now.v) < .4) g = .34;
        if (k === 'baillon' && now.v > .3 && v.op.sp > 2) g = .45;
        if (k === 'pile') g = .5;
        if (g > L.gain && (!top || g > top.g)) top = { k, g };
      }
      if (top) return { a: 'sp', x: top.k };
    }
    if (Math.random() < L.slip) return { a: canDraw(v) && Math.random() < .5 ? 'draw' : 'stay' };
    return { a: now.a === 'draw' && canDraw(v) ? 'draw' : 'stay' };
  }

  globalThis.Engine = { OPT, CHOIX, propre, SP, newGame, view, act, why, canDraw, total, bot };
}
