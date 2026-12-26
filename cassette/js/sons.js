// Tous les bruitages sont fabriqués par le navigateur, aucun fichier son.
// Chaque son est une fonction (ctx, sortie, t, options) : elle sert en direct
// dans le jeu et hors ligne pour fabriquer la bande-son des memes de démo.
window.K7 = window.K7 || {};
(() => {
  const K7 = window.K7;
  const bruits = new WeakMap();

  function bruit(ctx) {
    if (!bruits.has(ctx)) {
      const b = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate), d = b.getChannelData(0);
      const r = K7.hasard(7);
      for (let i = 0; i < d.length; i++) d[i] = r() * 2 - 1;
      bruits.set(ctx, b);
    }
    return bruits.get(ctx);
  }
  function env(ctx, out, t, a, h, d, vol) {
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(vol, 0.0002), t + a);
    g.gain.setValueAtTime(Math.max(vol, 0.0002), t + a + h);
    g.gain.exponentialRampToValueAtTime(0.0001, t + a + h + d);
    g.connect(out);
    return g;
  }
  function note(ctx, out, t, { f = 440, f2, type = 'sine', a = .005, h = .05, d = .15, vol = .3 }) {
    const o = ctx.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(f, t);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + a + h + d);
    o.connect(env(ctx, out, t, a, h, d, vol));
    o.start(t); o.stop(t + a + h + d + .05);
    return o;
  }
  function souffle(ctx, out, t, { type = 'bandpass', f = 1200, f2, q = 1, a = .005, h = .02, d = .15, vol = .3 }) {
    const s = ctx.createBufferSource(); s.buffer = bruit(ctx); s.loop = true;
    const fi = ctx.createBiquadFilter(); fi.type = type; fi.Q.value = q;
    fi.frequency.setValueAtTime(f, t);
    if (f2) fi.frequency.exponentialRampToValueAtTime(f2, t + a + h + d);
    s.connect(fi); fi.connect(env(ctx, out, t, a, h, d, vol));
    s.start(t, (t * 1.37) % 1.5); s.stop(t + a + h + d + .05);
  }

  const S = {
    blip(ctx, out, t, o = {}) { note(ctx, out, t, { f: o.f || 420, type: 'square', a: .002, h: .018, d: .02, vol: o.vol || .05 }); },
    survol(ctx, out, t) { note(ctx, out, t, { f: 620, f2: 760, type: 'triangle', h: .01, d: .05, vol: .09 }); },
    clic(ctx, out, t) { souffle(ctx, out, t, { f: 2600, q: 2, h: .004, d: .03, vol: .35 }); note(ctx, out, t, { f: 210, f2: 120, h: .01, d: .05, vol: .2 }); },
    inserer(ctx, out, t) { // la cassette qui rentre dans le magnéto
      souffle(ctx, out, t, { f: 900, f2: 500, q: .8, a: .03, h: .08, d: .12, vol: .22 });
      souffle(ctx, out, t + .22, { f: 1700, q: 1.5, h: .006, d: .04, vol: .55 });
      note(ctx, out, t + .22, { f: 130, f2: 62, type: 'triangle', h: .02, d: .12, vol: .6 });
      souffle(ctx, out, t + .4, { f: 2300, q: 3, h: .004, d: .03, vol: .35 });
      note(ctx, out, t + .4, { f: 95, f2: 70, type: 'triangle', h: .01, d: .08, vol: .4 });
    },
    neige(ctx, out, t, o = {}) { souffle(ctx, out, t, { type: 'highpass', f: 1400, a: .01, h: o.d || .35, d: .08, vol: o.vol || .11 }); },
    rembobine(ctx, out, t, o = {}) {
      const d = o.d || .8, osc = note(ctx, out, t, { f: 340, type: 'sawtooth', a: .05, h: d, d: .1, vol: .035 });
      osc.frequency.linearRampToValueAtTime(1150, t + d);
      souffle(ctx, out, t, { f: 1600, f2: 5200, q: 2.5, a: .05, h: d, d: .1, vol: .1 });
    },
    jet(ctx, out, t) { souffle(ctx, out, t, { f: 500, f2: 1900, q: 1.4, a: .05, h: .03, d: .14, vol: .25 }); },
    splat(ctx, out, t) {
      souffle(ctx, out, t, { type: 'lowpass', f: 1500, f2: 240, q: 1, h: .02, d: .2, vol: .75 });
      note(ctx, out, t, { f: 190, f2: 62, type: 'sine', h: .02, d: .16, vol: .55 });
      souffle(ctx, out, t + .06, { f: 760, f2: 320, q: 3, h: .02, d: .16, vol: .35 });
    },
    pop(ctx, out, t, o = {}) { note(ctx, out, t, { f: o.f || 340, f2: (o.f || 340) * 2.3, h: .008, d: .05, vol: o.vol || .32 }); souffle(ctx, out, t, { f: 1900, q: 1, h: .002, d: .02, vol: .12 }); },
    doux(ctx, out, t) { [784, 988, 1175].forEach((f, i) => note(ctx, out, t + i * .05, { f, type: 'triangle', h: .02, d: .22, vol: .1 })); },
    ding(ctx, out, t, o = {}) { const f = o.f || 1320; note(ctx, out, t, { f, h: .02, d: .9, vol: .28 }); note(ctx, out, t, { f: f * 2.76, h: .01, d: .35, vol: .08 }); },
    tic(ctx, out, t) { souffle(ctx, out, t, { f: 3200, q: 4, h: .003, d: .02, vol: .3 }); },
    valide(ctx, out, t) { note(ctx, out, t, { f: 523, type: 'triangle', h: .05, d: .08, vol: .2 }); note(ctx, out, t + .09, { f: 784, type: 'triangle', h: .07, d: .16, vol: .22 }); },
    point(ctx, out, t, o = {}) { const f = 660 * 2 ** ((o.n || 0) * 2 / 12); note(ctx, out, t, { f, type: 'square', h: .04, d: .09, vol: .07 }); note(ctx, out, t + .07, { f: f * 1.5, type: 'square', h: .05, d: .14, vol: .07 }); },
    impact(ctx, out, t, o = {}) { // coup d'orchestre
      const b = o.f || 98;
      [1, 1.5, 2, 2.4, 3].forEach((m, i) => note(ctx, out, t, { f: b * m, type: 'sawtooth', a: .008, h: .12, d: .7, vol: .12 / (1 + i * .25) }));
      note(ctx, out, t, { f: 70, f2: 38, h: .08, d: .5, vol: .8 });
      souffle(ctx, out, t, { type: 'lowpass', f: 900, h: .03, d: .3, vol: .35 });
    },
    roulement(ctx, out, t, o = {}) { const d = o.d || 1.2; for (let x = 0; x < d; x += .038) souffle(ctx, out, t + x, { type: 'bandpass', f: 320, q: .8, h: .006, d: .035, vol: .08 + .3 * x / d }); },
    clap(ctx, out, t, o = {}) { const v = o.vol || .5; [0, .011, .023].forEach(k => souffle(ctx, out, t + k, { f: 1250, q: 1.3, h: .003, d: .02, vol: v })); souffle(ctx, out, t + .03, { f: 1100, q: .9, h: .004, d: o.echo ? .4 : .12, vol: v * .5 }); },
    applaudit(ctx, out, t, o = {}) {
      const d = o.d || 2, r = K7.hasard(o.graine || 3);
      for (let i = 0; i < d * 46; i++) { const x = r() * d, e = Math.min(1, x * 4) * Math.min(1, (d - x) * 1.6); souffle(ctx, out, t + x, { f: 900 + r() * 1100, q: 1.2, h: .003, d: .03 + r() * .03, vol: .16 * e + .001 }); }
    },
    fanfare(ctx, out, t) {
      [[523, 0, .1], [523, .13, .1], [523, .26, .1], [698, .39, .5], [880, .39, .5], [1047, .39, .5]].forEach(([f, x, h]) => {
        note(ctx, out, t + x, { f, type: 'sawtooth', a: .01, h, d: .22, vol: .07 }); note(ctx, out, t + x, { f: f / 2, type: 'square', a: .01, h, d: .2, vol: .04 });
      });
      S.impact(ctx, out, t + .39, { f: 87 });
    },
    coincoin(ctx, out, t, o = {}) {
      const f = o.f || 330, osc = ctx.createOscillator(), fi = ctx.createBiquadFilter(), g = env(ctx, out, t, .012, .05, .09, o.vol || .4);
      osc.type = 'sawtooth'; osc.frequency.setValueAtTime(f * 1.25, t); osc.frequency.exponentialRampToValueAtTime(f * .78, t + .15);
      fi.type = 'bandpass'; fi.Q.value = 4.5; fi.frequency.setValueAtTime(900, t); fi.frequency.linearRampToValueAtTime(1700, t + .05); fi.frequency.linearRampToValueAtTime(850, t + .15);
      osc.connect(fi); fi.connect(g); osc.start(t); osc.stop(t + .25);
    },
    pas(ctx, out, t, o = {}) { note(ctx, out, t, { f: o.f || 780, f2: (o.f || 780) * 1.5, type: 'sine', h: .01, d: .05, vol: .16 }); souffle(ctx, out, t, { type: 'lowpass', f: 420, h: .004, d: .04, vol: .4 }); },
    boum(ctx, out, t) { note(ctx, out, t, { f: 120, f2: 34, h: .1, d: .7, vol: .95 }); souffle(ctx, out, t, { type: 'lowpass', f: 2600, f2: 160, h: .06, d: .8, vol: .8 }); },
    criquet(ctx, out, t) { for (let i = 0; i < 4; i++) note(ctx, out, t + i * .045, { f: 4300, type: 'sine', a: .004, h: .012, d: .014, vol: .07 }); },
    goutte(ctx, out, t) { note(ctx, out, t, { f: 900, f2: 1900, h: .01, d: .06, vol: .2 }); },
    glisse(ctx, out, t, o = {}) { const osc = note(ctx, out, t, { f: o.f || 1250, f2: o.f2 || 260, type: 'sine', a: .02, h: o.d || .4, d: .12, vol: .16 }); return osc; },
    violon(ctx, out, t, o = {}) {
      const f = o.f || 440, d = o.d || .5, osc = ctx.createOscillator(), vib = ctx.createOscillator(), vg = ctx.createGain(), fi = ctx.createBiquadFilter();
      osc.type = 'sawtooth'; osc.frequency.value = f; vib.frequency.value = 5.6; vg.gain.value = f * .011; vib.connect(vg); vg.connect(osc.frequency);
      fi.type = 'lowpass'; fi.frequency.value = 2300; osc.connect(fi); fi.connect(env(ctx, out, t, .09, d * .7, .2, .13));
      osc.start(t); vib.start(t); osc.stop(t + d + .4); vib.stop(t + d + .4);
    },
    pluie(ctx, out, t, o = {}) { souffle(ctx, out, t, { type: 'highpass', f: 2600, a: .1, h: o.d || 2, d: .2, vol: .05 }); },
    bisou(ctx, out, t) { souffle(ctx, out, t, { f: 1900, f2: 3400, q: 5, a: .05, h: .03, d: .02, vol: .4 }); note(ctx, out, t + .1, { f: 900, f2: 1700, h: .006, d: .04, vol: .32 }); },
    erreur(ctx, out, t) { note(ctx, out, t, { f: 196, type: 'square', h: .16, d: .05, vol: .1 }); note(ctx, out, t + .22, { f: 147, type: 'square', h: .26, d: .08, vol: .1 }); },
    kick(ctx, out, t) { note(ctx, out, t, { f: 145, f2: 42, h: .03, d: .16, vol: .8 }); },
    caisse(ctx, out, t) { souffle(ctx, out, t, { f: 1900, q: .7, h: .01, d: .12, vol: .32 }); note(ctx, out, t, { f: 210, f2: 150, type: 'triangle', h: .01, d: .07, vol: .2 }); },
    charley(ctx, out, t, o = {}) { souffle(ctx, out, t, { type: 'highpass', f: 7200, h: .004, d: o.ouvert ? .14 : .03, vol: .12 }); },
    basse(ctx, out, t, o = {}) { note(ctx, out, t, { f: o.f || 65, type: 'triangle', a: .008, h: o.d || .16, d: .07, vol: .42 }); }
  };
  K7.bruitages = S;

  // Musiques d'ambiance : une boucle calculée une seule fois, puis rejouée
  const nt = n => 440 * 2 ** ((n - 69) / 12);
  const MUSIQUES = {
    // Bossa d'ascenseur pour le menu et le choix
    salon: { bpm: 112, mesures: 8, jouer(ctx, out, t0, tps) {
      const acc = [[60, 64, 67, 71], [57, 60, 64, 67], [62, 65, 69, 72], [55, 59, 62, 65], [64, 67, 71, 74], [57, 61, 64, 67], [62, 65, 69, 72], [55, 59, 65, 69]];
      const basse = [36, 45, 38, 43, 40, 45, 38, 43];
      const melo = [[0, 76], [1.5, 79], [2.5, 76], [4, 72], [5.5, 74], [6.5, 76], [8, 77], [9.5, 76], [10.5, 74], [12, 71], [13, 74], [14.5, 79], [16, 78], [17.5, 76], [19, 74], [20, 73], [21.5, 76], [23, 79], [24, 77], [25.5, 74], [26.5, 72], [28, 71], [30, 67]];
      acc.forEach((a, m) => {
        [0, 1.5, 3].forEach(b => a.forEach(n => note(ctx, out, t0 + (m * 4 + b) * tps, { f: nt(n), type: 'triangle', a: .012, h: .1, d: .3, vol: .034 })));
        [[0, 0], [1.5, 7], [2, 7], [3.5, 0]].forEach(([b, d]) => note(ctx, out, t0 + (m * 4 + b) * tps, { f: nt(basse[m] + d), type: 'triangle', a: .01, h: .18, d: .12, vol: .13 }));
        for (let b = 0; b < 8; b++) S.charley(ctx, atten(ctx, out, .3), t0 + (m * 4 + b / 2) * tps);
        [1, 2.5, 3.5].forEach(b => souffle(ctx, out, t0 + (m * 4 + b) * tps, { f: 1700, q: 7, h: .004, d: .03, vol: .1 }));
      });
      melo.forEach(([b, n]) => note(ctx, out, t0 + b * tps, { f: nt(n), type: 'sine', a: .02, h: .22, d: .35, vol: .06 }));
    } },
    // Funk pressé pour le vote
    vote: { bpm: 122, mesures: 4, jouer(ctx, out, t0, tps) {
      const b0 = [40, 40, 45, 43];
      for (let m = 0; m < 4; m++) {
        for (let b = 0; b < 4; b++) { S.kick(ctx, atten(ctx, out, .3), t0 + (m * 4 + b) * tps); S.charley(ctx, atten(ctx, out, .5), t0 + (m * 4 + b + .5) * tps, { ouvert: 1 }); if (b % 2) S.caisse(ctx, atten(ctx, out, .3), t0 + (m * 4 + b) * tps); }
        [0, .75, 1.5, 2.25, 2.75, 3.5].forEach((b, i) => note(ctx, out, t0 + (m * 4 + b) * tps, { f: nt(b0[m] + [0, 12, 0, 10, 12, 7][i]), type: 'triangle', h: .09, d: .07, vol: .16 }));
        [.5, 1.75, 3].forEach(b => [64, 67, 71].forEach(n => note(ctx, out, t0 + (m * 4 + b) * tps, { f: nt(n + (m === 2 ? 5 : m === 3 ? 3 : 0)), type: 'square', h: .03, d: .05, vol: .018 })));
      }
    } }
  };
  function atten(ctx, out, v) { const g = ctx.createGain(); g.gain.value = v; g.connect(out); return g; }

  // --- En direct dans le jeu ---
  let ctx = null, sortie = null, busMusique = null, busTele = null, volumeJeu = null, volumeMusique = null, actif = K7.memo.lire('son', true), piste = null, attente = null;
  const boucles = {}, CLES = { jeu: 'volume', musique: 'volume-musique' }, niveaux = {};
  for (const n in CLES) { const v = K7.memo.lire(CLES[n], 1); niveaux[n] = typeof v === 'number' && v >= 0 && v <= 1 ? v : 1; }
  const force = v => v * v; // l'oreille compte en proportions : à mi-course, ça s'entend à peu près moitié moins fort
  function ajuster() { if (!ctx) return; volumeJeu.gain.setTargetAtTime(actif ? force(niveaux.jeu) : 0, ctx.currentTime, .02); volumeMusique.gain.setTargetAtTime(force(niveaux.musique), ctx.currentTime, .02); }

  K7.sons = {
    get actif() { return actif && niveaux.jeu > 0; },
    get puissance() { return actif ? force(niveaux.jeu) : 0; }, // pour la voix de la télé, qui ne passe pas par ici
    get ctx() { return ctx; },
    get busTele() { return busTele; },
    // À appeler dans un clic : les navigateurs interdisent le son avant
    reveiller() {
      if (!ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        ctx = new AC();
        // le volume agit tout au bout, après le compresseur : sinon le haut du réglage ne s'entendrait presque pas
        volumeJeu = ctx.createGain(); volumeJeu.gain.value = actif ? force(niveaux.jeu) : 0; volumeJeu.connect(ctx.destination);
        const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 5; comp.connect(volumeJeu);
        sortie = ctx.createGain(); sortie.gain.value = .9; sortie.connect(comp);
        volumeMusique = ctx.createGain(); volumeMusique.gain.value = force(niveaux.musique); volumeMusique.connect(sortie);
        busMusique = ctx.createGain(); busMusique.gain.value = .55; busMusique.connect(volumeMusique);
        busTele = ctx.createGain(); busTele.gain.value = 1; busTele.connect(sortie);
        if (attente) { const a = attente; attente = null; this.musique(a); }
      }
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    },
    couper(v) { actif = !v; K7.memo.ecrire('son', actif); ajuster(); },
    // Le volume de tout le jeu ('jeu') ou de la musique seule ('musique'), de 0 à 1
    niveau: nom => niveaux[nom],
    regler(nom, v) { niveaux[nom] = K7.clamp(v, 0, 1); K7.memo.ecrire(CLES[nom], niveaux[nom]); ajuster(); },
    jouer(nom, options, dans = 0) {
      if (!ctx || ctx.state !== 'running' || !this.actif) return;
      try { S[nom](ctx, sortie, ctx.currentTime + .005 + dans, options); } catch (e) { console.warn('son', nom, e); }
    },
    async musique(nom) {
      if (!ctx) { attente = nom; return; }
      if (piste?.nom === nom) return;
      if (piste) { const p = piste; piste = null; if (p.g) p.g.gain.setTargetAtTime(0, ctx.currentTime, .18); setTimeout(() => { try { p.s?.stop(); } catch { /* déjà arrêtée */ } }, 1200); }
      if (!nom) return;
      const jeton = piste = { nom };
      if (!boucles[nom]) boucles[nom] = this.calculer(nom, ctx.sampleRate);
      const buf = await boucles[nom];
      if (piste !== jeton) return;
      const s = ctx.createBufferSource(), g = ctx.createGain();
      s.buffer = buf; s.loop = true; g.gain.value = 0; s.connect(g); g.connect(busMusique); s.start();
      g.gain.setTargetAtTime(1, ctx.currentTime, .4);
      Object.assign(jeton, { s, g });
    },
    // Baisse la musique quand la télé parle
    fond(v) { if (busMusique) busMusique.gain.setTargetAtTime(v, ctx.currentTime, .12); },
    calculer(nom, freq) {
      const m = MUSIQUES[nom], tps = 60 / m.bpm, duree = m.mesures * 4 * tps;
      const Off = window.OfflineAudioContext || window.webkitOfflineAudioContext;
      const off = new Off(1, Math.round((duree * 2) * freq), freq);
      m.jouer(off, off.destination, 0, tps); m.jouer(off, off.destination, duree, tps);
      return off.startRendering().then(r => { // on garde le 2e tour : les fins de notes du 1er y débordent, la boucle ne claque pas
        const n = Math.round(duree * freq), b = off.createBuffer(1, n, freq);
        b.copyToChannel(r.getChannelData(0).subarray(n, n * 2), 0); return b;
      });
    }
  };
})();
