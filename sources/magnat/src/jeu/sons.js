/* Magnat — bruitages et musique de fond synthétisés (Web Audio, aucun fichier son).
   Sons doux : notes rondes (sinus, triangle), bois feutré, pas d'aigus perçants ; une réverbération légère
   et un filtre sur la sortie arrondissent le tout. */
(function (M) {
  'use strict';
  let ctx = null, G = null, noiseBuf = null, irBuf = null;
  let muted = false, vol = 0.8, mvol = 0.45, lastMvol = 0.45;
  try {
    muted = localStorage.getItem('magnat-mute') === '1';
    const v = parseFloat(localStorage.getItem('magnat-vol'));
    if (v >= 0 && v <= 1) vol = v;
    const m = parseFloat(localStorage.getItem('magnat-music'));
    if (m >= 0 && m <= 1) mvol = m;
    if (mvol > 0) lastMvol = mvol;
  } catch (e) { /* stockage indisponible */ }
  const save = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* ignoré */ } };
  const clamp01 = v => Math.max(0, Math.min(1, +v || 0));
  // Courbes quadratiques : les curseurs paraissent réguliers à l'oreille. Au réglage par défaut,
  // la musique reste environ 8 dB sous les bruitages (mesuré en dB(A)) : on l'entend sans qu'elle gêne.
  const FX_K = 0.8, MUS_K = 1.3;
  const fxLevel = () => FX_K * vol * vol;
  const musK = () => MUS_K * ({ cosmo: 1.35, wtf: 2.7, cine: 2.2 }[M.THEME.id] || 1); // même volume perçu sur tous les plateaux
  const musLevel = () => musK() * mvol * mvol;
  const mf = n => 440 * Math.pow(2, (n - 69) / 12); // numéro de note (69 = la 440) → fréquence

  /* ---------- chaîne de sortie ---------- */
  function makeNoise(c) {
    const b = c.createBuffer(1, c.sampleRate, c.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return b;
  }
  // Réponse d'une petite salle : bruit adouci qui s'éteint en 2,4 s (réverbération chaude, sans sifflement).
  function makeIR(c) {
    const sr = c.sampleRate, len = Math.floor(sr * 2.4), b = c.createBuffer(2, len, sr);
    for (let ch = 0; ch < 2; ch++) {
      const d = b.getChannelData(ch);
      let lp = 0;
      for (let i = 0; i < len; i++) {
        lp += 0.3 * ((Math.random() * 2 - 1) - lp);
        d[i] = lp * Math.pow(1 - i / len, 2.8) * Math.min(1, i / (sr * 0.012));
      }
    }
    return b;
  }
  // bruitages ─┬─────────────────────┐
  //            └─ envoi ─ réverbération ─┤→ sortie (couper le son) → filtre doux → compresseur → haut-parleurs
  // musique ───┬─ volume ─ fondu ──────┘
  //            └─ envoi ─ réverbération
  function buildGraph(c, dest) {
    const g = {};
    g.comp = c.createDynamicsCompressor();
    g.comp.threshold.value = -18; g.comp.knee.value = 12; g.comp.ratio.value = 3;
    g.comp.attack.value = 0.005; g.comp.release.value = 0.25;
    g.soft = c.createBiquadFilter(); g.soft.type = 'lowpass'; g.soft.frequency.value = 6000; g.soft.Q.value = 0.5;
    g.out = c.createGain(); g.out.gain.value = muted ? 0 : 1;
    g.out.connect(g.soft); g.soft.connect(g.comp); g.comp.connect(dest);
    g.verb = c.createConvolver(); g.verb.buffer = irBuf;
    const wet = c.createGain(); wet.gain.value = 0.8;
    g.verb.connect(wet); wet.connect(g.out);
    g.fx = c.createGain(); g.fx.gain.value = fxLevel(); g.fx.connect(g.out);
    const fxSend = c.createGain(); fxSend.gain.value = 0.14;
    g.fx.connect(fxSend); fxSend.connect(g.verb);
    g.musIn = c.createGain(); g.musIn.gain.value = musLevel();
    g.musFade = c.createGain(); g.musFade.gain.value = 0;
    g.musIn.connect(g.musFade); g.musFade.connect(g.out);
    const musSend = c.createGain(); musSend.gain.value = 0.5;
    g.musFade.connect(musSend); musSend.connect(g.verb);
    return g;
  }

  function init() {
    if (ctx) return ctx;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    try {
      ctx = new AC();
      noiseBuf = makeNoise(ctx); irBuf = makeIR(ctx);
      G = buildGraph(ctx, ctx.destination);
    } catch (e) { ctx = null; G = null; return null; }
    return ctx;
  }
  function applyLevels() {
    if (!G) return;
    const t = ctx.currentTime;
    G.out.gain.setTargetAtTime(muted ? 0 : 1, t, 0.015);
    G.fx.gain.setTargetAtTime(fxLevel(), t, 0.015);
    G.musIn.gain.setTargetAtTime(musLevel(), t, 0.05);
  }
  // Le son ne peut démarrer qu'après un geste du joueur (règle des navigateurs) : le premier clic lance aussi la musique.
  function unlock() {
    if (!init()) return;
    if (ctx.state !== 'running') ctx.resume().then(musSync).catch(() => {});
    else musSync();
  }
  document.addEventListener('pointerdown', unlock, true);
  document.addEventListener('keydown', unlock, true);

  /* ---------- briques sonores ---------- */
  const now = () => ctx.currentTime + 0.01;
  function env(g, t0, peak, a, dur) {
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(peak, t0 + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  }
  function tone(t0, dur, o, dest) {
    const osc = ctx.createOscillator(), g = ctx.createGain();
    osc.type = o.type || 'sine';
    osc.frequency.setValueAtTime(o.f, t0);
    if (o.f2) osc.frequency.exponentialRampToValueAtTime(o.f2, t0 + (o.glide || dur));
    env(g, t0, o.g || 0.1, o.a || 0.006, dur);
    osc.connect(g);
    let last = g;
    if (o.lp) { const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = o.lp; f.Q.value = 0.5; g.connect(f); last = f; }
    last.connect(dest || G.fx);
    osc.start(t0); osc.stop(t0 + dur + 0.05);
  }
  // Note « maillet » (marimba, boîte à musique) : une fondamentale ronde et une octave légère qui s'éteint vite.
  function bell(t0, f, dur, g, dest) {
    tone(t0, dur, { f, g, a: 0.005 }, dest);
    tone(t0, dur * 0.4, { f: f * 2, g: g * 0.2, a: 0.004 }, dest);
  }
  // Cuivre doux pour les grands moments : deux dents de scie à peine désaccordées, un filtre qui s'ouvre à l'attaque
  // (le souffle du cor) puis se referme. Les aigus restent coupés sous 2,5 kHz : du panache, sans rien de strident.
  function brass(t0, dur, f, g, top, dest) {
    const ta = Math.min(0.035, dur * 0.3), td = Math.min(0.18, dur * 0.7), hi = top || 2400;
    const lp = ctx.createBiquadFilter(), v = ctx.createGain();
    lp.type = 'lowpass'; lp.Q.value = 0.8;
    lp.frequency.setValueAtTime(380, t0);
    lp.frequency.exponentialRampToValueAtTime(hi, t0 + ta + 0.03);
    lp.frequency.exponentialRampToValueAtTime(hi * 0.55, t0 + td + 0.12);
    v.gain.setValueAtTime(0.0001, t0);
    v.gain.exponentialRampToValueAtTime(g, t0 + ta);
    v.gain.exponentialRampToValueAtTime(g * 0.7, t0 + td);
    v.gain.setValueAtTime(g * 0.7, t0 + dur);
    v.gain.exponentialRampToValueAtTime(0.0001, t0 + dur + 0.3);
    lp.connect(v); v.connect(dest || G.fx);
    [-7, 7].forEach(det => {
      const o = ctx.createOscillator();
      o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = det;
      o.connect(lp); o.start(t0); o.stop(t0 + dur + 0.35);
    });
  }
  // Timbale : note grave qui s'affaisse un peu, une harmonique pour l'entendre sur un petit haut-parleur, et la mailloche.
  function timp(t0, f, g, len) {
    const d = len || 0.9;
    tone(t0, d, { f: f * 1.05, f2: f, glide: 0.08, g, a: 0.004 });
    tone(t0, d * 0.5, { f: f * 1.5, g: g * 0.3, a: 0.004 });
    noise(t0, 0.08, { type: 'lowpass', f: 420, q: 0.7, g: g * 0.7 });
  }
  function noise(t0, dur, o, dest) {
    const src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    src.buffer = noiseBuf;
    f.type = o.type || 'bandpass';
    f.frequency.setValueAtTime(o.f || 800, t0);
    if (o.f2) f.frequency.exponentialRampToValueAtTime(o.f2, t0 + dur);
    f.Q.value = o.q || 0.8;
    env(g, t0, o.g || 0.1, o.a || 0.004, dur);
    src.connect(f); f.connect(g); g.connect(dest || G.fx);
    src.start(t0, Math.random() * 0.5, dur + 0.05);
  }
  // Grognement agacé, « grrr » : deux dents de scie graves à un demi-ton l'une de l'autre (elles frottent),
  // un roulement rapide du volume (le « r » roulé), une voyelle « o » et un filtre qui s'ouvre puis se referme.
  // La hauteur retombe à la fin, comme on ronchonne. Tout reste sous 1,2 kHz : grave et feutré, jamais criard.
  function growl(t0, dur, f, g, dest) {
    const am = ctx.createGain(), vow = ctx.createBiquadFilter(), lp = ctx.createBiquadFilter(), v = ctx.createGain();
    const lfo = ctx.createOscillator(), depth = ctx.createGain();
    lfo.frequency.setValueAtTime(23, t0); lfo.frequency.linearRampToValueAtTime(30, t0 + dur);
    am.gain.value = 0.65; depth.gain.value = 0.35; // le volume roule entre 30 % et 100 %
    lfo.connect(depth); depth.connect(am.gain);
    vow.type = 'peaking'; vow.frequency.value = 520; vow.Q.value = 2; vow.gain.value = 7;
    lp.type = 'lowpass'; lp.Q.value = 1.1;
    lp.frequency.setValueAtTime(300, t0);
    lp.frequency.exponentialRampToValueAtTime(1150, t0 + dur * 0.3);
    lp.frequency.exponentialRampToValueAtTime(360, t0 + dur);
    v.gain.setValueAtTime(0.0001, t0);
    v.gain.exponentialRampToValueAtTime(g, t0 + 0.04);
    v.gain.setValueAtTime(g, t0 + dur * 0.55);
    v.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    am.connect(vow); vow.connect(lp); lp.connect(v); v.connect(dest || G.fx);
    [[1, -6], [Math.pow(2, 1 / 12), 5]].forEach(([k, det]) => {
      const o = ctx.createOscillator();
      o.type = 'sawtooth'; o.detune.value = det;
      o.frequency.setValueAtTime(f * k * 1.05, t0);
      o.frequency.exponentialRampToValueAtTime(f * k * 0.84, t0 + dur);
      o.connect(am); o.start(t0); o.stop(t0 + dur + 0.05);
    });
    lfo.start(t0); lfo.stop(t0 + dur + 0.05);
  }

  /* ---------- bruitages ---------- */
  const S = {
    roll() { // dés en bois qui roulent : petits chocs mats
      const t = now();
      for (let i = 0; i < 7; i++) {
        const d = i * 0.085 + Math.random() * 0.03, k = 1 - i / 10;
        noise(t + d, 0.05, { f: 650 + Math.random() * 550, q: 1.4, g: 0.15 * k });
        tone(t + d, 0.06, { f: 250 + Math.random() * 110, f2: 175, g: 0.07 * k });
      }
    },
    dicehit(k) { // un vrai choc de dé (plateau 3D) : plus fort si le dé tape fort
      const t = now(), f = 190 + Math.random() * 120, g = 0.06 + 0.2 * (k || 0.5);
      tone(t, 0.08, { f, f2: f * 0.6, g }); noise(t, 0.045, { f: 700 + Math.random() * 600, q: 1.2, g: g * 0.9 });
    },
    firework() { // feu d'artifice : départ feutré, gerbe qui crépite
      const t = now();
      tone(t, 0.3, { f: 95, f2: 45, g: 0.2 }); noise(t, 0.5, { type: 'lowpass', f: 1500, f2: 300, q: 0.6, g: 0.12 });
      for (let i = 0; i < 6; i++) noise(t + 0.15 + Math.random() * 0.5, 0.03, { f: 2200 + Math.random() * 1500, q: 2, g: 0.03 });
    },
    group() { // groupe de couleur complet : arpège qui monte et accord de cuivres
      const t = now();
      [60, 64, 67, 72, 76].forEach((n, k) => bell(t + k * 0.09, mf(n), 1, 0.07));
      [60, 67, 72, 76].forEach(n => brass(t + 0.5, 0.55, mf(n), 0.035, 2000));
      timp(t + 0.5, 65, 0.16);
    },
    jump() { // un pion s'élance vers le podium
      const t = now();
      noise(t, 0.34, { f: 420, f2: 1500, q: 0.9, g: 0.13, a: 0.05 }); tone(t, 0.3, { f: 240, f2: 520, type: 'triangle', g: 0.05 });
    },
    drum() { // roulement de tambour avant le vainqueur
      const t = now();
      for (let i = 0; i < 24; i++) { const d = i * 0.038, k = 0.25 + 0.75 * i / 23; noise(t + d, 0.05, { f: 900 + Math.random() * 500, q: 0.8, g: 0.1 * k }); tone(t + d, 0.05, { f: 185, f2: 150, g: 0.05 * k }); }
      timp(t + 0.94, 98, 0.2);
    },
    land() { // les dés se posent
      const t = now();
      tone(t, 0.16, { f: 150, f2: 80, g: 0.26 }); noise(t, 0.06, { type: 'lowpass', f: 900, q: 0.7, g: 0.14 });
      tone(t + 0.11, 0.14, { f: 128, f2: 70, g: 0.17 }); noise(t + 0.11, 0.05, { type: 'lowpass', f: 800, q: 0.7, g: 0.09 });
    },
    step() { // le pion se pose sur une case : petit « toc » de bois
      const t = now(), f = 420 * (0.96 + Math.random() * 0.08);
      tone(t, 0.08, { f, f2: f * 0.8, g: 0.085 }); noise(t, 0.03, { type: 'lowpass', f: 1300, q: 0.7, g: 0.045 });
    },
    /* --- les bruits de pas des figurines : aussi doux que le « toc », un par case --- */
    vroum() { const t = now(); tone(t, 0.17, { f: 88 + Math.random() * 10, f2: 132, type: 'sawtooth', g: 0.05, lp: 480 }); noise(t, 0.11, { type: 'lowpass', f: 420, q: 0.7, g: 0.05 }); },
    tchou() { const t = now(); noise(t, 0.12, { f: 1500, f2: 700, q: 0.6, g: 0.08, a: 0.012 }); tone(t, 0.07, { f: 140, f2: 95, g: 0.06 }); },
    boing() { const t = now(); tone(t, 0.2, { f: 210, f2: 430, type: 'triangle', g: 0.07 }); noise(t, 0.03, { type: 'lowpass', f: 900, q: 0.7, g: 0.04 }); },
    squish() { const t = now(); noise(t, 0.13, { type: 'lowpass', f: 900, f2: 300, q: 2, g: 0.1 }); tone(t, 0.1, { f: 250, f2: 150, g: 0.05 }); },
    clac() { const t = now(); noise(t, 0.04, { f: 1600, q: 1.1, g: 0.11 }); tone(t, 0.05, { f: 320, f2: 230, g: 0.05 }); },
    poum() { const t = now(); tone(t, 0.16, { f: 118, f2: 58, g: 0.19 }); noise(t, 0.06, { type: 'lowpass', f: 500, q: 0.7, g: 0.08 }); },
    ting() { const t = now(); bell(t, mf(88 + (Math.random() * 3 | 0) * 3), 0.4, 0.03); tone(t, 0.05, { f: 400, f2: 320, g: 0.05 }); },
    drin() { const t = now(); for (let i = 0; i < 4; i++) bell(t + i * 0.04, mf(i % 2 ? 91 : 88), 0.12, 0.024); },
    souffle() { const t = now(); noise(t, 0.21, { type: 'lowpass', f: 600, f2: 1300, q: 0.6, g: 0.09, a: 0.04 }); },
    couac() { const t = now(); tone(t, 0.12, { f: 340, f2: 215, type: 'sawtooth', g: 0.045, lp: 1300 }); tone(t, 0.12, { f: 690, f2: 430, type: 'triangle', g: 0.02 }); },
    coin() { // de l'argent qui rentre : deux notes claires et douces
      const t = now();
      bell(t, mf(76), 0.7, 0.07);
      bell(t + 0.09, mf(83), 0.9, 0.06);
    },
    paper() { // des billets qui glissent
      const t = now();
      noise(t, 0.17, { f: 520, f2: 1300, q: 1.2, g: 0.4, a: 0.025 });
      noise(t + 0.1, 0.15, { f: 680, f2: 1450, q: 1.2, g: 0.28, a: 0.025 });
    },
    buy() { // un achat : coup de tampon feutré et petit accord qui monte
      const t = now();
      tone(t, 0.12, { f: 170, f2: 120, g: 0.15 });
      [72, 76, 79].forEach((n, k) => bell(t + 0.05 + k * 0.08, mf(n), 1, 0.06));
    },
    card() { // on tire une carte
      const t = now();
      noise(t, 0.26, { type: 'lowpass', f: 500, f2: 2100, q: 0.6, g: 0.1, a: 0.03 });
      bell(t + 0.12, mf(81), 0.6, 0.035);
    },
    jail() { // la porte de la prison se referme
      const t = now();
      tone(t, 0.3, { f: 110, f2: 65, g: 0.28 }); noise(t, 0.12, { type: 'lowpass', f: 600, q: 0.8, g: 0.13 });
      tone(t + 0.18, 0.5, { f: mf(57), type: 'triangle', g: 0.07, lp: 1200 });
      tone(t + 0.4, 0.7, { f: mf(53), type: 'triangle', g: 0.07, lp: 1200 });
    },
    turn() { // à toi de jouer : petit carillon
      const t = now();
      bell(t, mf(72), 0.8, 0.06);
      bell(t + 0.14, mf(77), 1, 0.06);
    },
    build() { // une maison posée : deux coups de marteau feutrés, puis une note
      const t = now();
      [0, 0.15].forEach(d => { tone(t + d, 0.1, { f: 240, f2: 170, g: 0.17 }); noise(t + d, 0.04, { type: 'lowpass', f: 1300, q: 0.7, g: 0.07 }); });
      bell(t + 0.32, mf(79), 0.8, 0.05);
    },
    error() { tone(now(), 0.2, { f: 210, f2: 170, g: 0.12, lp: 900 }); },
    refused() { // offre refusée : coup de poing sur la table, les pions sursautent, et un « grrr » agacé
      const t = now();
      tone(t, 0.24, { f: 105, f2: 52, g: 0.26 });                    // le poing : bois grave
      noise(t, 0.08, { type: 'lowpass', f: 650, q: 0.7, g: 0.16 });   // le choc mat
      [0.07, 0.125].forEach((d, k) => { const f = 560 + k * 150; tone(t + d, 0.05, { f, f2: f * 0.8, g: 0.04 }); });
      growl(t + 0.09, 0.62, mf(43), 0.085);                          // « grrr » en sol grave, qui retombe
    },
    pop() { tone(now(), 0.1, { f: 520, f2: 760, g: 0.06, glide: 0.06 }); },
    wake() { // on te réveille : le marteau d'un vieux réveil, deux fois, adouci
      const t = now();
      [0, 0.55].forEach(d => { for (let k = 0; k < 8; k++) bell(t + d + k * 0.05, mf(k % 2 ? 84 : 88), 0.16, 0.075); });
      bell(t + 1.12, mf(79), 1, 0.06);
    },
    tick() { tone(now(), 0.05, { f: 760, f2: 620, type: 'triangle', g: 0.07, a: 0.002 }); }, // les dernières secondes du chrono
    count() { // nouveau tour de table : trois notes douces qui descendent, comme une horloge de gare
      const t = now();
      [79, 76, 72].forEach((n, k) => bell(t + k * 0.12, mf(n), 0.8, 0.05));
    },
    final() { // dernier tour : une note grave et un accord qui s'ouvre
      const t = now();
      tone(t, 1.1, { f: mf(48), type: 'triangle', g: 0.08, lp: 700 });
      [67, 72, 76, 79].forEach((n, k) => bell(t + 0.05 + k * 0.1, mf(n), 1.4, 0.05));
    },
    ladder() { // l'échelle de Tom Frank : on monte trois barreaux, toc, toc, toc
      const t = now();
      [0, 0.14, 0.28].forEach((d, k) => {
        const f = 330 * Math.pow(1.12, k);
        tone(t + d, 0.09, { f, f2: f * 0.78, g: 0.09 }); noise(t + d, 0.03, { type: 'lowpass', f: 1200, q: 0.7, g: 0.045 });
      });
    },
    debt() { // il manque de l'argent : deux notes qui descendent
      const t = now();
      tone(t, 0.4, { f: mf(67), type: 'triangle', g: 0.07, lp: 1400 });
      tone(t + 0.28, 0.6, { f: mf(63), type: 'triangle', g: 0.07, lp: 1400 });
    },
    jackpot() { // la cagnotte ! roulement de timbales, fanfare « ta-ta-ta-taaa » en do majeur et pluie de clochettes
      const t = now();
      for (let k = 0; k < 8; k++) timp(t + k * 0.045, mf(43) * (k % 2 ? 1.01 : 1), 0.035 + k * 0.011, 0.22);
      const T0 = t + 0.38;
      [0, 0.15, 0.3].forEach(d => { brass(T0 + d, 0.11, mf(67), 0.038); brass(T0 + d, 0.11, mf(62), 0.026); });
      const L = T0 + 0.46;
      timp(L, mf(36), 0.18);
      [60, 64, 67, 72].forEach(n => brass(L, 1.25, mf(n), n === 72 ? 0.043 : 0.027));
      [76, 79, 84, 88, 84, 88, 91].forEach((n, k) => bell(L + 0.2 + k * 0.085, mf(n), 1, 0.03));
    },
    flashed() { // « Flashé ! » : éclair du radar, « dam, dam, DAAAM » aux cuivres, puis le pin-pon de la police
      const t = now();
      noise(t, 0.02, { type: 'lowpass', f: 3000, q: 0.7, g: 0.12, a: 0.001 }); // le déclic du radar
      noise(t + 0.01, 0.14, { f: 1200, f2: 700, q: 0.7, g: 0.4, a: 0.004 });   // « pchit » : le flash
      tone(t, 0.14, { f: 1400, f2: 700, g: 0.03 });
      const T0 = t + 0.12;
      [0, 0.22].forEach(d => {
        brass(T0 + d, 0.15, mf(55), 0.055, 2000); brass(T0 + d, 0.15, mf(48), 0.055, 2000);
        timp(T0 + d, mf(43), 0.1);
      });
      const L = T0 + 0.46; // l'accord de la bémol majeur, grave et tenu : le coup de théâtre
      timp(L, mf(44), 0.16);
      [44, 51, 56, 60].forEach(n => brass(L, 1.05, mf(n), 0.044, 1700));
      [0, 1, 2, 3].forEach(k => tone(L + 0.8 + k * 0.32, 0.3, { f: k % 2 ? 580 : 435, type: 'triangle', g: 0.06 * (1 - k * 0.15), a: 0.03, lp: 1500 }));
    },
    win() { // victoire : arpège chaleureux puis accord tenu
      const t = now();
      [60, 64, 67, 72, 76].forEach((n, k) => bell(t + k * 0.12, mf(n), 1.4, 0.07));
      [60, 64, 67, 72].forEach(n => tone(t + 0.6, 2.2, { f: mf(n), type: 'triangle', g: 0.035, a: 0.25, lp: 1500 }));
    }
  };

  /* ---------- bruitages propres à un plateau (« plateau:nom ») ---------- */
  const quack = (t, n, g) => { growl(t, 0.13, mf(n), g || 0.07); tone(t, 0.1, { f: mf(n + 12), f2: mf(n + 9), type: 'triangle', g: (g || 0.07) * 0.5, lp: 1200 }); };
  const wah = (t, n, d, g) => { tone(t, d, { f: mf(n + 0.4), f2: mf(n - 0.7), type: 'sawtooth', g, a: 0.05, lp: 620 }); tone(t, d, { f: mf(n + 0.4), f2: mf(n - 0.7), type: 'triangle', g, a: 0.05, lp: 900 }); };
  Object.assign(S, {
    // --- Espace × Temps ---
    'cosmo:step'() { const t = now(), k = (S.tic = !S.tic); tone(t, 0.05, { f: k ? 980 : 740, f2: k ? 900 : 680, type: 'triangle', g: 0.085, a: 0.002 }); noise(t, 0.018, { f: 2200, q: 2, g: 0.05 }); }, // tic, tac
    'cosmo:buy'() { // coucou, puis la boîte à musique
      const t = now();
      bell(t, mf(79), 0.5, 0.075); bell(t + 0.2, mf(76), 0.7, 0.075);
      [72, 77, 81, 84].forEach((n, k) => bell(t + 0.48 + k * 0.06, mf(n), 1, 0.05));
    },
    'cosmo:flashed'() { // la sonnerie du réveil, le ressort, et le drame
      const t = now();
      for (let k = 0; k < 20; k++) bell(t + k * 0.045 + (k > 9 ? 0.16 : 0), mf(k % 2 ? 88 : 91), 0.12, 0.075);
      tone(t + 1.16, 0.4, { f: 170, f2: 540, type: 'triangle', g: 0.12, lp: 1200 });
      timp(t + 1.5, mf(38), 0.16); [45, 50, 53, 57].forEach((n, k) => brass(t + 1.5, 0.9, mf(n) * (k % 2 ? 0.995 : 1), 0.038, 1500));
    },
    'cosmo:jail'() { // le même bout de temps, trois fois de suite, puis la porte
      const t = now();
      for (let k = 0; k < 3; k++) { const q = t + k * 0.36; tone(q, 0.26, { f: 300, f2: 760, type: 'triangle', g: 0.08, a: 0.02, lp: 1500 }); [76, 72].forEach((n, i) => bell(q + 0.06 + i * 0.11, mf(n), 0.3, 0.045)); }
      tone(t + 1.12, 0.4, { f: 98, f2: 55, g: 0.28 }); noise(t + 1.12, 0.1, { type: 'lowpass', f: 600, q: 0.8, g: 0.14 });
    },
    // --- WTF ---
    'wtf:step'() { const t = now(), f = 430 + Math.random() * 90; tone(t, 0.08, { f, f2: f * 1.35, g: 0.075 }); },
    'wtf:buy'() { const t = now(); quack(t, 57); quack(t + 0.17, 60); [72, 76, 79].forEach((n, k) => bell(t + 0.36 + k * 0.07, mf(n), 0.8, 0.05)); },
    'wtf:build'() { const t = now(); tone(t, 0.34, { f: 150, f2: 520, type: 'triangle', g: 0.12, lp: 1100 }); tone(t + 0.3, 0.1, { f: 620, f2: 880, g: 0.06 }); },
    'wtf:group'() { const t = now(); [55, 57, 60, 62, 67].forEach((n, k) => quack(t + k * 0.13, n, 0.06)); [60, 64, 67, 72].forEach(n => brass(t + 0.72, 0.5, mf(n), 0.034, 1900)); timp(t + 0.72, 65, 0.15); },
    'wtf:flashed'() { // le téléphone sonne deux fois : c'est pour toi
      const t = now();
      [0, 0.62].forEach(d => { for (let k = 0; k < 9; k++) tone(t + d + k * 0.045, 0.055, { f: k % 2 ? 620 : 495, type: 'triangle', g: 0.085, a: 0.008, lp: 1600 }); });
      [58, 57, 56].forEach((n, k) => wah(t + 1.28 + k * 0.27, n, 0.24, 0.05)); wah(t + 2.1, 55, 0.9, 0.055);
    },
    'wtf:jail'() { const t = now(); tone(t, 0.2, { f: 130, f2: 75, g: 0.22 }); [55, 54, 53].forEach((n, k) => wah(t + 0.12 + k * 0.25, n, 0.22, 0.05)); wah(t + 0.88, 52, 0.8, 0.055); },
    // --- Cinéma ---
    'cine:buy'() { // déclic d'appareil photo, puis l'accord
      const t = now();
      noise(t, 0.03, { f: 1500, q: 1, g: 0.3 }); noise(t + 0.085, 0.04, { f: 1000, q: 1, g: 0.24 });
      [69, 72, 77, 81].forEach((n, k) => bell(t + 0.16 + k * 0.06, mf(n), 1, 0.05));
    },
    'cine:card'() { const t = now(); for (let k = 0; k < 7; k++) noise(t + k * 0.055, 0.025, { f: 900 + (k % 2) * 260, q: 1.6, g: 0.13 }); bell(t + 0.42, mf(77), 0.7, 0.035); },
    'cine:turn'() { const t = now(); noise(t, 0.035, { f: 1100, q: 0.9, g: 0.3 }); tone(t, 0.07, { f: 320, f2: 210, g: 0.14 }); bell(t + 0.12, mf(77), 1, 0.055); },
    'cine:flashed'() { // clap, puis trois coups de théâtre
      const t = now();
      noise(t, 0.04, { f: 1300, q: 0.8, g: 0.4 }); tone(t, 0.08, { f: 300, f2: 190, g: 0.2 });
      [[0.2, [50, 57], 0.16], [0.52, [49, 56], 0.16]].forEach(([d, ns, l]) => { ns.forEach(n => brass(t + d, l, mf(n), 0.055, 1900)); timp(t + d, mf(38), 0.12); });
      timp(t + 0.98, mf(36), 0.18); [44, 50, 53, 59].forEach(n => brass(t + 0.98, 1.25, mf(n), 0.044, 1700));
    }
  });

  /* ---------- musique de fond : calme, composée à la volée ----------
     Une nappe d'accords lents (fa majeur), une basse douce et quelques notes de boîte à musique posées au hasard,
     en phrases de trois mesures suivies d'une mesure de silence. Jamais deux fois tout à fait la même. */
  const BPM = { lma: 66, cosmo: 88, wtf: 104, cine: 84 }, e8 = () => 60 / (BPM[M.THEME.id] || 66) / 2; // une croche
  const CHORDS = [
    { b: 41, n: [53, 57, 60, 64] }, // fa maj7
    { b: 45, n: [55, 57, 60, 64] }, // la m7
    { b: 38, n: [53, 57, 60, 62] }, // ré m7
    { b: 34, n: [53, 57, 60, 62] }, // si bémol maj9
    { b: 36, n: [55, 57, 60, 64] }  // do 6, pour relancer le cycle un tour sur deux
  ];
  const PROG = [[0, 1, 2, 3], [0, 1, 3, 4]];
  const SCALE = [65, 67, 69, 72, 74, 77, 79, 81]; // gamme pentatonique de fa, registre médium
  const mus = { on: false, timer: 0, step: 0, next: 0, mel: 3, chord: CHORDS[0] };

  // Nappe : deux oscillateurs à peine désaccordés par note, attaque et relâche lentes, filtrés pour rester feutrés.
  function pad(t0, dur, ch) {
    const f = ctx.createBiquadFilter();
    f.type = 'lowpass'; f.frequency.value = 1100; f.Q.value = 0.4;
    f.connect(G.musIn);
    ch.n.forEach(n => [-7, 7].forEach(det => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'triangle'; o.frequency.value = mf(n); o.detune.value = det;
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(0.028, t0 + 1.8);
      g.gain.setValueAtTime(0.028, t0 + dur);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur + 2.4);
      o.connect(g); g.connect(f);
      o.start(t0); o.stop(t0 + dur + 2.5);
    }));
  }
  function tuneLma(step, t) {
    const E8 = e8();
    const inChord = step % 16, bar = Math.floor(step / 8);
    if (inChord === 0) {
      const prog = PROG[Math.floor(step / 64) % 2];
      mus.chord = CHORDS[prog[Math.floor(step / 16) % 4]];
      pad(t, 16 * E8, mus.chord);
    }
    // basse sur les temps 1 et 3 ; la quinte juste avant le changement d'accord
    // (triangle filtré : un peu d'harmoniques pour qu'on l'entende aussi sur un téléphone)
    if (step % 4 === 0) tone(t, 4 * E8 * 0.95, { f: mf(mus.chord.b + (inChord === 12 ? 7 : 0)), type: 'triangle', g: 0.085, a: 0.06, lp: 420 }, G.musIn);
    if (bar % 4 === 3) return; // une mesure de silence pour la mélodie
    const strong = step % 2 === 0;
    if (Math.random() < (strong ? 0.3 : 0.13)) {
      mus.mel = Math.max(0, Math.min(SCALE.length - 1, mus.mel + [-2, -1, -1, 0, 1, 1, 2][Math.floor(Math.random() * 7)]));
      bell(t + (strong ? 0 : 0.015), mf(SCALE[mus.mel]), 1.8, (strong ? 0.1 : 0.07) * (0.8 + Math.random() * 0.4), G.musIn);
    }
  }
  // Espace × Temps : une valse de boîte à musique au tic-tac régulier, une nappe derrière, et un coucou qui passe.
  const WALTZ = [{ b: 41, n: [57, 60, 64, 67] }, { b: 38, n: [57, 60, 65, 69] }, { b: 46, n: [58, 62, 65, 69] }, { b: 43, n: [58, 62, 65, 69] }, { b: 45, n: [60, 64, 67, 72] }, { b: 38, n: [57, 60, 65, 69] }, { b: 43, n: [58, 62, 65, 70] }, { b: 48, n: [58, 62, 64, 67] }], BOX = [72, 74, 76, 77, 79, 81, 84, 86];
  const TURN = [[0, 2, 3], [0, 3, 4, 5], [0, 4], [0, 2, 4, 5], [2, 3, 4]];
  function tuneCosmo(step, t) {
    const E8 = e8(), k = step % 6, bar = Math.floor(step / 6), ch = WALTZ[bar % 8];
    if (k === 0) { pad(t, 6 * E8, ch); tone(t, E8 * 2.4, { f: mf(ch.b), type: 'triangle', g: 0.085, a: 0.02, lp: 340 }, G.musIn); mus.hop = TURN[Math.floor(Math.random() * TURN.length)]; }
    if (k === 2 || k === 4) ch.n.slice(1).forEach(n => tone(t, 0.16, { f: mf(n), type: 'triangle', g: 0.014, a: 0.01, lp: 1200 }, G.musIn));
    if (k % 2 === 0) noise(t, 0.022, { f: (step / 2) % 2 ? 1500 : 2100, q: 5, g: 0.03, a: 0.002 }, G.musIn); // tic, tac
    if (bar % 16 === 15) { if (k === 0) bell(t, mf(79), 0.7, 0.045, G.musIn); if (k === 2) bell(t, mf(76), 1.1, 0.045, G.musIn); return; } // coucou
    if (bar % 4 === 3 && k > 2) return;
    if (mus.hop && mus.hop.includes(k)) {
      mus.mel = Math.max(0, Math.min(BOX.length - 1, mus.mel + [-2, -1, -1, 1, 1, 2][Math.floor(Math.random() * 6)]));
      const f = mf(BOX[mus.mel]); bell(t, f, 1.3, 0.05, G.musIn); bell(t + E8 * 1.5, f, 1.1, 0.014, G.musIn);
    }
  }
  // WTF : un pouet-pouet de fanfare de poche, une mélodie qui trébuche et, de temps en temps, un ressort.
  const OOM = [{ b: 48, n: [64, 67, 72] }, { b: 48, n: [64, 67, 72] }, { b: 43, n: [65, 67, 71] }, { b: 43, n: [65, 67, 71] }, { b: 45, n: [64, 69, 72] }, { b: 50, n: [66, 69, 72] }, { b: 43, n: [65, 67, 71] }, { b: 48, n: [64, 67, 72] }];
  const HOPS = [[0, 2, 3, 4, 6], [0, 1, 2, 4, 7], [0, 3, 4, 6, 7], [0, 2, 4], [1, 2, 3, 5, 6]], DAFT = [67, 69, 71, 72, 74, 76, 77, 79, 81];
  function tuneWtf(step, t) {
    const E8 = e8(), k = step % 8, bar = Math.floor(step / 8), ch = OOM[bar % 8];
    if (k === 0 || k === 4) tone(t, E8 * 1.5, { f: mf(ch.b + (k ? (ch.b === 50 ? 5 : 7) : 0) - 12), f2: mf(ch.b + (k ? (ch.b === 50 ? 5 : 7) : 0) - 12) * 0.985, type: 'triangle', g: 0.12, a: 0.012, lp: 460 }, G.musIn);
    if (k === 2 || k === 6) ch.n.forEach(n => tone(t, 0.13, { f: mf(n), type: 'triangle', g: 0.026, a: 0.006, lp: 1500 }, G.musIn));
    if (k === 0) mus.hop = HOPS[Math.floor(Math.random() * HOPS.length)];
    if (bar % 8 === 7) { if (k === 4) { tone(t, 0.5, { f: 190, f2: 560, type: 'triangle', g: 0.05, a: 0.02, lp: 1100 }, G.musIn); } return; }
    if (bar % 4 === 3 && k > 3) return;
    if (mus.hop && mus.hop.includes(k)) {
      mus.mel = Math.max(0, Math.min(DAFT.length - 1, mus.mel + [-3, -2, -1, -1, 1, 1, 2, 3][Math.floor(Math.random() * 8)]));
      const n = DAFT[mus.mel], oops = Math.random() < 0.08; // une fausse note, vite rattrapée
      if (oops) bell(t - 0.05 > ctx.currentTime ? t - 0.05 : t, mf(n - 1), 0.12, 0.04, G.musIn);
      bell(t, mf(n), 0.34, 0.062, G.musIn);
    }
  }
  // Cinéma : un petit jazz de générique, balayé, avec une contrebasse qui marche et un vibraphone qui prend son temps.
  const JAZZ = [{ b: 38, n: [60, 65, 69, 72] }, { b: 43, n: [59, 65, 69, 74] }, { b: 36, n: [59, 64, 67, 74] }, { b: 45, n: [61, 64, 67, 70] }, { b: 38, n: [60, 65, 69, 72] }, { b: 43, n: [59, 65, 68, 74] }, { b: 40, n: [59, 62, 67, 71] }, { b: 45, n: [61, 64, 67, 71] }];
  const VIBES = [62, 64, 65, 67, 69, 72, 74, 76, 77, 79];
  function tuneCine(step, t) {
    const E8 = e8(), k = step % 8, bar = Math.floor(step / 8), ch = JAZZ[bar % 8], nx = JAZZ[(bar + 1) % 8], sw = k % 2 ? E8 * 0.32 : 0; // croches ternaires
    if (k % 2 === 0) { const n = [ch.b, ch.b + (ch.b === 36 || ch.b === 43 || ch.b === 45 ? 4 : 3), ch.b + 7, nx.b + (nx.b > ch.b ? -1 : 1)][k / 2]; tone(t, E8 * 1.8, { f: mf(n), type: 'triangle', g: 0.1, a: 0.012, lp: 520 }, G.musIn); }
    if (k === 2 || k === 6) noise(t, 0.16, { f: 1900, q: 0.5, g: 0.02, a: 0.02 }, G.musIn);
    if (k === 7) noise(t + sw, 0.06, { f: 1700, q: 0.6, g: 0.011, a: 0.008 }, G.musIn);
    if (k === 0) mus.comp = Math.random() < 0.5 ? [3, 6] : Math.random() < 0.5 ? [1, 4] : [3];
    if (mus.comp && mus.comp.includes(k)) ch.n.forEach(n => tone(t + sw, 0.42, { f: mf(n), g: 0.02, a: 0.012, lp: 1300 }, G.musIn));
    if (bar % 4 === 3) return;
    if (Math.random() < (k % 2 ? 0.2 : 0.28)) {
      mus.mel = Math.max(0, Math.min(VIBES.length - 1, mus.mel + [-2, -1, -1, 1, 1, 2, 3, -3][Math.floor(Math.random() * 8)]));
      bell(t + sw, mf(VIBES[mus.mel]), 1.1, 0.062, G.musIn);
    }
  }
  const TUNES = { lma: tuneLma, cosmo: tuneCosmo, wtf: tuneWtf, cine: tuneCine };
  function schedule(step, t) {
    if (mus.tune !== M.THEME.id) { mus.tune = M.THEME.id; mus.step = step = 0; mus.mel = 3; mus.hop = mus.comp = null; }
    (TUNES[M.THEME.id] || tuneLma)(step, t);
  }
  function musTick() {
    if (!ctx || !mus.on) return;
    // On rattrape sans rejouer un retard (onglet ralenti) : au pire, quelques notes sautées.
    if (mus.next < ctx.currentTime) mus.next = ctx.currentTime + 0.05;
    const ahead = ctx.currentTime + 0.5;
    while (mus.next < ahead) { schedule(mus.step, mus.next); mus.step++; mus.next += e8(); }
  }
  function fadeTo(v, secs) {
    const f = G.musFade.gain, t = ctx.currentTime;
    f.cancelScheduledValues(t); f.setValueAtTime(f.value, t); f.linearRampToValueAtTime(v, t + secs);
  }
  function musStart() {
    if (mus.on || !ctx || ctx.state !== 'running') return;
    mus.on = true; mus.step = 0; mus.next = ctx.currentTime + 0.15;
    fadeTo(1, 4);
    musTick();
    mus.timer = setInterval(musTick, 120);
  }
  function musStop() {
    if (!mus.on) return;
    mus.on = false;
    clearInterval(mus.timer);
    fadeTo(0, 0.8);
  }
  // La musique joue si elle n'est pas à zéro, si le son n'est pas coupé et si la page est visible.
  function musSync() { if (!muted && mvol > 0 && !document.hidden) musStart(); else musStop(); }
  document.addEventListener('visibilitychange', () => { if (ctx) musSync(); });

  /* ---------- interface publique ---------- */
  function sfx(name, x) {
    if (muted || vol <= 0 || !S[name]) return;
    const f = S[M.THEME.id + ':' + name] || S[name];
    if (!init() || ctx.state !== 'running') return;
    try { f(x); } catch (e) { /* un son raté ne doit jamais bloquer le jeu */ }
  }
  sfx.unlock = unlock;
  // Couper le son coupe aussi ceux qui sont en train de jouer, et la musique.
  sfx.setMuted = v => { muted = !!v; applyLevels(); save('magnat-mute', muted ? '1' : '0'); if (ctx) musSync(); };
  sfx.isMuted = () => muted;
  sfx.setVolume = v => { vol = clamp01(v); applyLevels(); save('magnat-vol', String(Math.round(vol * 100) / 100)); };
  sfx.getVolume = () => vol;
  sfx.setMusic = v => {
    mvol = clamp01(v);
    if (mvol > 0) lastMvol = mvol;
    applyLevels();
    save('magnat-music', String(Math.round(mvol * 100) / 100));
    if (ctx) musSync();
  };
  sfx.getMusic = () => mvol;
  sfx.retune = () => { if (ctx) applyLevels(); }; // le plateau vient de changer
  sfx.lastMusic = () => lastMvol;

  // Pour les tests : rend un bruitage ou quelques secondes de musique hors ligne, sans rien jouer.
  sfx._render = function (what, secs) {
    const OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    if (!OAC) return Promise.reject(new Error('OfflineAudioContext indisponible'));
    const sr = 44100, oc = new OAC(2, Math.ceil(sr * (secs || 2)), sr);
    const keep = { ctx, G, noiseBuf, irBuf, mus: Object.assign({}, mus) };
    ctx = oc; noiseBuf = makeNoise(oc); irBuf = makeIR(oc); G = buildGraph(oc, oc.destination);
    // niveaux de référence (réglages par défaut), quels que soient ceux du joueur
    G.out.gain.value = 1; G.fx.gain.value = FX_K * 0.8 * 0.8; G.musIn.gain.value = musK() * 0.45 * 0.45;
    try {
      if (what === 'music') {
        G.musFade.gain.value = 1;
        Object.assign(mus, { on: true, step: 0, next: 0.05, mel: 3 });
        while (mus.next < (secs || 2)) { schedule(mus.step, mus.next); mus.step++; mus.next += e8(); }
      } else (S[M.THEME.id + ':' + what] || S[what])();
    } finally {
      ctx = keep.ctx; G = keep.G; noiseBuf = keep.noiseBuf; irBuf = keep.irBuf; Object.assign(mus, keep.mus);
    }
    return oc.startRendering();
  };
  sfx._names = Object.keys(S);
  sfx._state = () => ({ audio: ctx ? ctx.state : 'none', music: mus.on });
  M.sfx = sfx;
})(window.M);
