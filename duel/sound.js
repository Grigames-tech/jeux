// Les sons sont fabriqués par le navigateur : musiques d'ambiance douces (piano électrique, nappes, réverbération),
// jingle, applaudissements et bruitages. Le Sommet a en plus ses propres morceaux, composés pour lui, dans le dossier musique/.
// Deux volumes séparés : musique et bruitages.
const SND = (() => {
  let ac = null, on = true, claps = null, hiss = null, bed = null, beat = 0, nextAt = 0, hot = false, mel = 2;
  let fxBus = null, fxDuck = null, musBus = null, duckG = null, fxRev = null, musRev = null, trkG = null, vm = .6, vf = .8, vk = .8, low = false;
  const ready = () => on && ac && ac.state === 'running';
  const hz = m => 440 * 2 ** ((m - 69) / 12);
  // Téléphone : sur iPhone et iPad, le bouton « silencieux » coupe les sons de la page mais pas la voix.
  // Une piste muette jouée en boucle les fait classer comme de la musique : ils passent alors par le volume normal.
  let keep = null, tryAt = 0;
  const iOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Mac/.test(navigator.userAgent));
  function media() {
    try { if (navigator.audioSession && navigator.audioSession.type !== 'playback') navigator.audioSession.type = 'playback'; } catch {}
    if (!iOS) return;
    try {
      if (!keep) {
        const n = 4000, b = new Uint8Array(44 + n), v = new DataView(b.buffer), w = (o, t) => [...t].forEach((c, i) => b[o + i] = c.charCodeAt(0));
        w(0, 'RIFF'); v.setUint32(4, 36 + n, true); w(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 8000, true); v.setUint32(28, 8000, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); w(36, 'data'); v.setUint32(40, n, true); b.fill(128, 44);
        keep = new Audio(URL.createObjectURL(new Blob([b], { type: 'audio/wav' }))); keep.loop = true; keep.preload = 'auto'; keep.setAttribute('playsinline', ''); keep.setAttribute('x-webkit-airplay', 'deny'); keep.disableRemotePlayback = true;
      }
      if (on && keep.paused) keep.play().catch(() => {});
    } catch {}
  }
  // Le téléphone peut mettre le son en pause (appel, voix du présentateur, appli en arrière-plan) : on le relance, et le morceau en cours avec
  function wake(kick) {
    if (!ac || !on || ac.state === 'running' || ac.state === 'closed') return;
    try { const p = ac.resume(); if (p && p.then) p.then(() => { if (on && main && !main.s) play(main); }, () => {}); if (kick) { const z = ac.createBufferSource(); z.buffer = ac.createBuffer(1, 1, 22050); z.connect(ac.destination); z.start(0); } } catch {}
  }
  function unlock() {
    try {
      media();
      if (!ac) {
        ac = new (window.AudioContext || window.webkitAudioContext)();
        const n = ac.sampleRate, lim = ac.createDynamicsCompressor(), master = ac.createGain(), end = ac.createGain();
        // Limiteur en sortie : rien ne sature, même quand plusieurs sons tombent ensemble
        lim.threshold.value = -16; lim.knee.value = 8; lim.ratio.value = 14; lim.attack.value = .002; lim.release.value = .18;
        master.gain.value = .5; end.gain.value = 1.4; master.connect(lim).connect(end).connect(ac.destination);
        fxBus = ac.createGain(); fxBus.gain.value = vf; fxDuck = ac.createGain(); fxBus.connect(fxDuck).connect(master);
        musBus = ac.createGain(); musBus.gain.value = vm; duckG = ac.createGain(); duckG.gain.value = 1; duckG.connect(musBus).connect(master); trkG = ac.createGain(); trkG.gain.value = low ? 1 - .7 * vk : 1; trkG.connect(musBus);
        // Réverbération : une salle fabriquée à partir de bruit qui s'éteint
        const ir = ac.createBuffer(2, Math.floor(n * 1.4), n);
        for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); let y = 0; for (let i = 0; i < d.length; i++) { y += ((Math.random() * 2 - 1) - y) * .35; d[i] = y * Math.exp(-i / (n * .32)) * (i < 200 ? i / 200 : 1); } }
        const room = to => { const c = ac.createConvolver(), g = ac.createGain(); c.buffer = ir; g.gain.value = .9; c.connect(g).connect(to); return c; };
        fxRev = room(fxBus); musRev = room(duckG);
        hiss = ac.createBuffer(1, n * 2, n); const h = hiss.getChannelData(0); for (let i = 0; i < h.length; i++) h[i] = Math.random() * 2 - 1;
        // Applaudissements : des centaines de claquements de mains séparés, chacun avec sa force et sa couleur
        claps = ac.createBuffer(2, n * 4, n);
        for (let ch = 0; ch < 2; ch++) {
          const d = claps.getChannelData(ch);
          for (let k = 0; k < 330; k++) {
            const s = Math.floor(Math.random() * (d.length - 2400)), a = .25 + Math.random() * .75, l = Math.floor(n * (.008 + Math.random() * .016)), c = .25 + Math.random() * .45; let y = 0;
            for (let i = 0; i < l; i++) { y += ((Math.random() * 2 - 1) - y) * c; d[s + i] += y * a * Math.exp(-i / (l * .28)); }
          }
        }
      }
      if (on) { wake(true); if (main && !main.s) play(main); }
    } catch {}
  }
  for (const ev of ['touchend', 'pointerup']) addEventListener(ev, unlock, { passive: true, capture: true }); // un toucher suffit, même hors d'un bouton
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { wake(); if (ac && iOS) media(); } });
  const outOf = (g, o) => { g.connect(o.bed ? duckG : fxBus); if (o.rv) { const s = ac.createGain(); s.gain.value = o.rv; g.connect(s).connect(o.bed ? musRev : fxRev); } };
  function tone(f, t = 0, d = .2, o = {}) {
    const s = ac.currentTime + t, w = ac.createOscillator(), g = ac.createGain(), pk = o.g ?? .16; w.type = o.type || 'sine'; w.frequency.setValueAtTime(f, s); if (o.to) w.frequency.exponentialRampToValueAtTime(o.to, s + d); if (o.det) w.detune.value = o.det;
    g.gain.value = 0; g.gain.setValueAtTime(.0001, s); g.gain.linearRampToValueAtTime(pk, s + (o.a ?? .008)); if (o.hold) g.gain.setValueAtTime(pk, s + d * o.hold); g.gain.exponentialRampToValueAtTime(.0001, s + d);
    let n = w; if (o.lp) { const l = ac.createBiquadFilter(); l.type = 'lowpass'; l.Q.value = .5; l.frequency.setValueAtTime(o.lp, s); if (o.lpTo) l.frequency.exponentialRampToValueAtTime(o.lpTo, s + d); n = w.connect(l); }
    n.connect(g); outOf(g, o); w.start(s); w.stop(s + d + .05);
  }
  function noise(t, d, o = {}) {
    const s = ac.currentTime + t, b = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), pk = o.g ?? .2; b.buffer = o.buf || hiss; b.loop = true; f.type = o.type || 'bandpass'; f.frequency.setValueAtTime(o.f || 1000, s); if (o.to) f.frequency.exponentialRampToValueAtTime(o.to, s + d); f.Q.value = o.q ?? .8;
    g.gain.value = 0; g.gain.setValueAtTime(.0001, s); g.gain.linearRampToValueAtTime(pk, s + (o.a ?? .01)); if (o.hold) g.gain.setValueAtTime(pk, s + d * o.hold); g.gain.exponentialRampToValueAtTime(.0001, s + d);
    let n = b.connect(f); if (o.lp) { const l = ac.createBiquadFilter(); l.type = 'lowpass'; l.frequency.value = o.lp; n = n.connect(l); }
    n.connect(g); outOf(g, o); b.start(s, Math.random() * 1.5); b.stop(s + d + .05);
  }
  // Instruments
  const ep = (m, t, d = .9, g = .08, o = {}) => { const f = hz(m); tone(f, t, d, { g, a: .006, rv: .4, ...o }); tone(f * 2, t, d * .5, { g: g * .22, a: .004, ...o, rv: 0 }); tone(f * 4, t, .09, { g: g * .1, a: .002, ...o, rv: 0 }); }; // piano électrique
  const pad = (ms, t, d, g = .02, o = {}) => ms.forEach((m, k) => tone(hz(m), t, d, { type: 'sawtooth', g, a: d * .3, hold: .65, lp: 750, det: k % 2 ? 6 : -6, rv: .5, ...o })); // nappe
  const bass = (m, t, d, g = .1, o = {}) => tone(hz(m), t, d, { type: 'triangle', g, a: .02, lp: 420, ...o });
  const kick = (t, g = .3, o = {}) => tone(118, t, .2, { to: 44, g, a: .004, ...o });
  const hat = (t, g = .012, o = {}) => noise(t, .035, { type: 'highpass', f: 7500, g, a: .002, ...o });
  const rim = (t, g = .03, o = {}) => noise(t, .07, { f: 1700, q: 2.2, g, a: .002, rv: .3, ...o });
  const brass = (ms, t, d, g = .045) => ms.forEach(m => { tone(hz(m), t, d, { type: 'sawtooth', g, a: .03, lp: 2200, lpTo: 650, rv: .35 }); tone(hz(m), t, d, { type: 'sawtooth', g: g * .6, a: .03, lp: 1700, lpTo: 550, det: 7 }); });
  const chord = (ms, t, d = 1, g = .06) => ms.forEach((m, k) => ep(m, t + k * .018, d, g));
  const spark = (t, g = .03) => [96, 100, 103].forEach((m, k) => tone(hz(m), t + k * .05, .5, { g, a: .004, rv: .6 })); // petite brillance, à la place d'un souffle

  const drumroll = d => { for (let t = 0, i = 0; t < d * .6; t += .055, i++) noise(t, .05, { f: i % 2 ? 1600 : 2000, q: .9, g: .02 + .06 * t / d, a: .002, lp: 5200 }); }; // petit roulement sous une fanfare
  const fx = {
    // Le couloir : un pas sur le sol, une grande porte qui s'ouvre, et l'accord quand vous êtes devant la même
    pas(v = 1) { const d = .92 + Math.random() * .16; tone(96 * d, 0, .07, { to: 58, g: .062 * v, a: .002 }); noise(0, .045, { f: 1500 * d, q: 1.3, g: .034 * v, a: .001, lp: 3600, rv: .5 }); },
    door() { kick(0, .34); noise(0, .1, { f: 700, q: 1.4, g: .16, a: .001, lp: 2600 }); tone(74, .05, 1.3, { type: 'sawtooth', to: 116, g: .045, a: .25, lp: 420, rv: .5 }); noise(.1, 1.5, { f: 380, to: 2300, q: .8, g: .1, a: .8, lp: 5200, rv: .4 }); chord([60, 67, 72, 76], .75, 1.6, .06); pad([48, 55, 64, 67], .6, 1.8, .022); spark(1, .035); },
    accord() { ep(67, 0, .5, .09); ep(72, .1, .6, .09); chord([64, 67, 72, 76], .24, 1.4, .055); kick(.24, .16); spark(.3, .025); },
    toc(v = 1) { [.7, .8, 1].forEach((a, i) => { const t = i * .17; tone(235, t, .08, { type: 'triangle', to: 150, g: .15 * a * v, a: .001, lp: 1600, rv: .25 }); noise(t, .035, { f: 2300, q: 1.6, g: .12 * a * v, a: .001, lp: 5200, rv: .3 }); }); }, // quelqu'un cloue, derrière une porte en travaux
    tap() { tone(540, 0, .06, { g: .06 }); tone(810, .035, .09, { g: .045 }); },
    deal() { for (let i = 0; i < 5; i++) noise(i * .065, .06, { f: 2200, q: 1.1, g: .035, lp: 5000 }); },
    whoosh() { noise(0, .5, { f: 300, to: 2600, q: 1.1, g: .11, a: .2, lp: 6000 }); },
    sting() { chord([60, 64, 67, 72], 0, 1.3, .07); pad([48, 55, 64], 0, 1.4, .02); kick(0, .22); spark(.08); },
    question() { ep(67, 0, .5, .08); ep(72, .12, .8, .09); kick(0, .16); },
    buzz() { tone(660, 0, .09, { g: .07 }); tone(990, .075, .2, { g: .07, rv: .3 }); },
    other() { tone(700, 0, .14, { g: .05, rv: .3 }); },
    tick() { tone(1150, 0, .045, { g: .05 }); kick(0, .16); },
    flip() { noise(0, .16, { f: 900, to: 2400, g: .075, lp: 5000 }); },
    roll() { tone(196, 0, 1.25, { to: 660, g: .065, a: 1.05, rv: .4 }); tone(294, 0, 1.25, { to: 990, g: .04, a: 1.1 }); noise(0, 1.25, { f: 500, to: 2600, q: .9, g: .06, a: 1.1, lp: 5000 }); }, // montée de suspense
    good() { [60, 64, 67, 72].forEach((m, k) => ep(m, k * .085, .7, .075)); chord([64, 67, 72, 76], .36, 1.3, .06); kick(.36, .2); fx.clap(2.2, .5); },
    bad() { tone(311, 0, .3, { type: 'triangle', g: .11, lp: 1200 }); tone(277, .24, .32, { type: 'triangle', g: .11, lp: 1100 }); tone(233, .5, .8, { type: 'triangle', g: .12, lp: 1000, to: 196, rv: .3 }); },
    flat() { tone(330, 0, .2, { g: .08 }); tone(247, .18, .45, { g: .08, rv: .3 }); },
    steal() { noise(0, .35, { f: 600, to: 3200, q: 1.4, g: .1, a: .12, lp: 6000 }); fx.good(); },
    stop() { for (let i = 0; i < 4; i++) tone(i % 2 ? 740 : 988, i * .14, .14, { type: 'triangle', g: .09 }); kick(0, .25); },
    stamp() { kick(0, .34); noise(0, .1, { f: 420, g: .1, lp: 2500 }); },
    point() { tone(hz(88), 0, .12, { g: .06 }); tone(hz(93), .07, .3, { g: .06, rv: .4 }); },
    dice() { for (let i = 0, t = 0; i < 13; i++) { t += .05 + i * .018; noise(t, .05, { f: 800 + Math.random() * 700, q: 3, g: .24, lp: 4000 }); kick(t, .08); } },
    letter() { chord([60, 64, 67, 72, 76], 0, 1.6, .07); pad([48, 55, 60, 64], 0, 1.6, .022); kick(0, .3); spark(.1, .035); },
    clap(d = 2.5, g = .5) { noise(0, d, { buf: claps, f: 1500, q: .5, g: g * .8, a: .18, hold: .5, lp: 4200, rv: .45 }); },
    ooh() { for (const n of [196, 247, 294]) tone(n, 0, 1, { type: 'sawtooth', g: .022, a: .2, lp: 650, to: n * .84, rv: .4 }); },
    laugh() { for (let i = 0; i < 6; i++) for (const n of [250, 310, 190]) tone(n - i * 8 + Math.random() * 30, i * .13, .1, { type: 'triangle', g: .022, lp: 1000 }); },
    opt(i = 0) { kick(0, .2); tone([330, 370, 415, 494][i] || 330, 0, .5, { type: 'triangle', g: .07, lp: 1800, rv: .45 }); noise(0, .18, { f: 1800, to: 500, q: 1.2, g: .035, lp: 4000 }); }, // une réponse s'affiche
    pick() { tone(392, 0, .09, { g: .07 }); tone(587, .06, .16, { g: .06, rv: .3 }); },
    ask() { noise(0, .45, { f: 450, to: 2400, q: 1, g: .1, a: .18, lp: 5000 }); ep(55, .14, 1.1, .12); }, // la question apparaît
    choose() { kick(0, .5); noise(0, .05, { f: 3000, q: 1.1, g: .3, a: .001, lp: 7000 }); tone(587, .01, .18, { type: 'triangle', g: .26, lp: 3200 }); tone(880, .085, .6, { type: 'triangle', g: .24, lp: 3800, rv: .5 }); tone(1760, .085, .35, { g: .07, rv: .5 }); }, // on choisit sa réponse
    scan(n = 0) { tone([620, 740, 830, 990][n % 4], 0, .075, { type: 'square', g: .1, lp: 2400 }); noise(0, .03, { f: 4200, g: .12, a: .001 }); }, // l'ordinateur passe les réponses en revue
    rise(d = 3.4) { tone(98, 0, d, { type: 'sawtooth', to: 294, g: .1, a: d * .9, lp: 420, lpTo: 1900, rv: .4 }); noise(0, d, { f: 300, to: 3200, q: .9, g: .12, a: d * .92, lp: 5200 }); },
    heart() { kick(0, .7); kick(.21, .45); },
    zap() { noise(0, .36, { f: 5200, to: 220, q: 1.2, g: .5, a: .003, lp: 8000 }); tone(1300, 0, .44, { type: 'sawtooth', to: 55, g: .22, lp: 4000, lpTo: 220 }); kick(.04, .8); tone(58, .05, 1, { g: .34, a: .01, rv: .35 }); }, // une réponse disparaît
    two() { chord([60, 67, 72, 76], 0, 1.8, .15); tone(hz(88), .13, 1.1, { g: .1, rv: .6 }); tone(hz(91), .26, 1.3, { g: .1, rv: .6 }); kick(0, .45); }, // l'ordinateur a fini : il en reste deux
    phone() { for (let r = 0; r < 2; r++) for (let j = 0; j < 9; j++) tone(j % 2 ? 480 : 440, r * 1.25 + j * .055, .06, { type: 'triangle', g: .075, lp: 2400 }); },
    hang() { tone(440, 0, .16, { type: 'triangle', g: .06 }); tone(330, .2, .3, { type: 'triangle', g: .06, rv: .3 }); },
    lock() { // dernier mot : coup sourd, grondement et battements de cœur
      kick(0, .42); tone(55, 0, 4.2, { type: 'sawtooth', g: .06, a: .5, hold: .8, lp: 190, rv: .4 }); tone(82.4, 0, 4.2, { type: 'sawtooth', g: .03, a: 1.2, hold: .8, lp: 260 });
      for (let i = 0; i < 4; i++) { kick(.7 + i * .85, .26); kick(.92 + i * .85, .16); }
      tone(220, 2.6, 1.6, { to: 520, g: .03, a: 1.4, rv: .5 });
    },
    safe() { chord([57, 62, 65, 69], 0, 1.6, .06); chord([62, 65, 69, 74], .3, 1.8, .06); pad([50, 57, 62], 0, 2, .022); kick(0, .26); spark(.3, .04); },
    fall() { tone(392, 0, .5, { type: 'triangle', g: .1, lp: 1300, to: 196, rv: .3 }); tone(196, .45, 1.3, { type: 'sawtooth', g: .07, lp: 500, to: 61, rv: .4 }); kick(.45, .34); },
    jingle() {
      const q = .21; [[0, [60, 64, 67], .3], [1.5, [60, 64, 67], .15], [2, [62, 65, 69], .3], [3, [64, 67, 71], .3], [4, [65, 69, 72], .55], [6, [67, 71, 74], .5], [8, [60, 64, 67, 72], 1.8]].forEach(([b, c, d]) => { brass(c, b * q, d); chord(c.map(m => m + 12), b * q, d + .3, .035); });
      [36, 36, 41, 43, 36].forEach((m, i) => bass(m, i * 2 * q, .42, .12)); for (let i = 0; i < 9; i++) { kick(i * q, i % 2 ? .08 : .24); hat(i * q + q / 2, .02); }
      spark(8 * q, .04); setTimeout(() => ready() && fx.clap(3.2, .55), 1700);
    },
    win() { fx.jingle(); setTimeout(() => ready() && fx.clap(4, .6), 600); },
    // La Mise : le tirage du thème, les jetons qu'on empile, le suspense et le gros lot
    reel(n = 0) { tone([784, 880, 988, 1175][n % 4], 0, .06, { type: 'triangle', g: .07, lp: 3200 }); noise(0, .03, { f: 3200, q: 1.4, g: .09, a: .001 }); },
    land() { kick(0, .42); chord([62, 66, 69, 74], 0, 1.5, .085); brass([50, 57, 62], 0, .55, .035); pad([50, 57, 62], 0, 1.6, .02); spark(.1, .045); noise(0, .3, { f: 5200, to: 1500, q: 1, g: .05, a: .002, lp: 8000 }); },
    chip(n = 0) { ep([62, 64, 66, 67, 69, 71, 73, 74, 76, 78][Math.min(9, n)], 0, .4, .1); noise(0, .035, { f: 2600, q: 2.2, g: .14, a: .001, lp: 6000 }); noise(.03, .03, { f: 3400, q: 2.2, g: .07, a: .001, lp: 6000 }); },
    chipTop(k = 0) { kick(0, .26 + k * .1); chord(k > 1 ? [57, 62, 65, 69, 74] : [62, 65, 69], 0, 1.1 + k * .3, .06 + k * .012); if (k) tone(55, 0, 1.3, { g: .1 * k, a: .02, rv: .3 }); if (k > 1) spark(.12, .04); },
    drop() { kick(0, .5); tone(140, 0, 1.6, { to: 34, g: .22, a: .01, rv: .35 }); noise(0, 1.1, { f: 2600, to: 160, q: .9, g: .16, a: .01, lp: 5000 }); tone(73.4, .3, 4.5, { type: 'sawtooth', g: .045, a: 1.5, hold: .8, lp: 210, rv: .4 }); },
    beats(n = 3, gap = .8) { for (let i = 0; i < n; i++) { const g = .36 + .2 * i / Math.max(1, n - 1); kick(i * gap, g); kick(i * gap + .22, g * .6); tone(49, i * gap, .3, { g: g * .2, a: .01 }); } },
    drum(d = 1.8) { for (let t = 0, i = 0; t < d; t += .052, i++) { const k = t / d; noise(t, .06, { f: i % 2 ? 1500 : 1900, q: .9, g: .03 + .24 * k * k, a: .002, lp: 5200 }); } tone(110, 0, d, { to: 220, type: 'sawtooth', g: .07, a: d * .95, lp: 300, lpTo: 1400, rv: .3 }); },
    jackpot() {
      kick(0, .5); brass([62, 66, 69], 0, .26, .05); brass([64, 67, 71], .26, .26, .05); brass([66, 69, 74], .52, .3, .05); brass([69, 74, 78], .84, 1.5, .055); chord([74, 78, 81, 86], .84, 2, .05); bass(38, 0, .5, .13); bass(45, .52, .3, .12); bass(38, .84, 1.4, .14); kick(.84, .45);
      for (let i = 0; i < 26; i++) tone(hz(86 + [0, 4, 7, 12, 16][Math.floor(Math.random() * 5)]), .9 + i * .075 + Math.random() * .04, .22, { g: .03, a: .003, rv: .5 }); // la pluie de jetons
      spark(.9, .05); fx.clap(4.6, .75);
    },
    // La Grande Soirée : la roue qui claque, les étoiles, le curseur qu'on tire
    clack(k = 0) { noise(0, .03, { f: 2100, q: 2.6, g: .2 - .06 * k, a: .001, lp: 6000 }); tone(640 - 140 * k, 0, .05, { type: 'triangle', g: .11, lp: 2600 }); },
    star(n = 0) { [[74, 81, 86], [76, 83, 88], [78, 85, 90]][n % 3].forEach((m, k) => ep(m, k * .07, 1.1, .08)); spark(.16, .04); kick(0, .16); },
    pull(n = 1) { noise(0, .5, { f: 260, to: 900 + n * 260, q: 1.6, g: .11, a: .3, lp: 3000 }); tone(98, 0, .6, { type: 'sawtooth', to: 98 + 50 * n, g: .07, a: .4, lp: 700, rv: .3 }); for (let i = 0; i < Math.min(4, n); i++) { kick(.45 + i * .11, .3); tone(330 + i * 82, .45 + i * .11, .12, { type: 'triangle', g: .1, lp: 2400 }); } },
    gala() { const q = .24; [[0, [57, 62, 66], .3], [1, [57, 62, 66], .16], [1.5, [59, 64, 67], .3], [2.5, [61, 64, 69], .3], [3.5, [62, 66, 69, 74], 1.9]].forEach(([b, c, d]) => { brass(c, b * q, d, .05); chord(c.map(m => m + 12), b * q, d + .4, .04); }); bass(38, 0, .5, .13); bass(45, 2.5 * q, .3, .12); bass(38, 3.5 * q, 1.6, .15); kick(0, .3); kick(1.5 * q, .22); kick(3.5 * q, .4); drumroll(1.4); for (let i = 0; i < 14; i++) tone(hz(86 + [0, 4, 7, 12][i % 4]), 3.5 * q + .1 + i * .06, .3, { g: .022, a: .003, rv: .6 }); setTimeout(() => ready() && fx.clap(3.4, .6), 1100); },
    // Bac barré : la craie, les ardoises qui se retournent, les jokers et les manches spéciales
    chalk(d = .5) { for (let i = 0; i < 3; i++) noise(i * d / 3, d / 3 * .8, { f: 3300 + i * 350, to: 2300, q: 3.2, g: .17, a: .012 }); tone(1700, 0, .02, { g: .05 }); },
    slate() { noise(0, .05, { f: 1400, q: 2, g: .22, a: .001, lp: 4000 }); tone(520, 0, .07, { type: 'triangle', g: .1 }); kick(0, .2); },
    love() { [72, 76, 79, 84].forEach((m, k) => ep(m, k * .09, .9, .075)); spark(.36, .045); pad([60, 64, 67], 0, 1.4, .018); },
    swap() { noise(0, .3, { f: 500, to: 3000, q: 1.2, g: .11, a: .1, lp: 6000 }); tone(660, .26, .12, { g: .075 }); tone(990, .34, .22, { g: .075, rv: .3 }); },
    peek() { [76, 75, 72].forEach((m, k) => tone(hz(m), k * .11, k > 1 ? .28 : .1, { type: 'triangle', g: .085, lp: 2400, rv: k > 1 ? .3 : 0 })); },
    trap() { kick(0, .4); chord([55, 62, 66, 71], 0, 1.6, .085); tone(hz(43), 0, 1.8, { type: 'sawtooth', g: .05, lp: 300, rv: .4 }); spark(.15, .05); },
    flash() { noise(0, .25, { f: 6000, to: 900, q: 1, g: .18, a: .002, lp: 9000 }); [79, 84, 88, 91].forEach((m, k) => ep(m, k * .05, .4, .075)); kick(.02, .4); },
    ban() { tone(196, 0, .22, { type: 'sawtooth', g: .085, lp: 900 }); tone(185, .26, .5, { type: 'sawtooth', g: .095, lp: 800, rv: .3 }); kick(0, .3); },
    bust() { kick(.02, .5); tone(233, 0, .5, { type: 'sawtooth', g: .07, lp: 900, to: 208, rv: .3 }); tone(196, .42, .5, { type: 'sawtooth', g: .07, lp: 800, to: 175, rv: .3 }); tone(156, .84, 1.5, { type: 'sawtooth', g: .08, lp: 700, to: 98, rv: .4 }); tone(49, .84, 1.6, { g: .2, a: .02 }); kick(.84, .4); fx.ooh(); }
  };
  // Musiques de fond : programmées un peu en avance, avec une mélodie qui se promène au hasard pour ne jamais tourner en boucle
  const B = { bed: 1 }, PENTA = [67, 69, 72, 74, 76, 79, 81, 84];
  const LOUNGE = [[36, [52, 55, 59, 62]], [33, [52, 55, 57, 60]], [41, [52, 53, 57, 60]], [43, [50, 53, 57, 60]]]; // Do maj9, La m7, Fa maj7, Sol sus
  // La Mise : un swing de casino pour choisir son niveau, puis trois ambiances de question, de plus en plus serrées
  const SWING = [[[38, 41, 45, 47, 50, 47, 45, 44], [53, 57, 60, 64]], [[43, 47, 50, 52, 55, 52, 50, 49], [53, 59, 64, 69]], [[36, 40, 43, 45, 48, 45, 43, 46], [52, 55, 59, 62]], [[45, 49, 52, 54, 57, 54, 52, 39], [49, 55, 58, 64]]]; // Ré m9, Sol 13, Do maj9, La 7
  const MINOR = [[38, [57, 62, 65]], [38, [57, 60, 65]], [34, [58, 62, 65]], [33, [57, 61, 64]]], VIBE = [69, 72, 74, 76, 79, 81, 84];
  const stake = lv => ({ bpm: [88, 98, 110][lv], step(i, t, hot, d) {
    const k = i % 16, bar = Math.floor(i / 16) % 4, [root, ch] = MINOR[bar];
    if (k === 0) pad(ch, t, d * 16.5, .02 + lv * .003, { ...B, lp: 500 + lv * 140 });
    if (lv === 0) { if (k === 0 || k === 8) bass(root, t, d * 3, .09, { ...B, lp: 320 }); if (k === 14) bass(root + 7, t, d * 1.5, .05, B); if (k === 4 || k === 11) ep(ch[k === 4 ? 2 : 1] + 12, t, 1.5, .03, B); if (k % 4 === 0) tone(1900, t, .03, { g: .009, ...B }); if (k % 2) hat(t, .005, B); if (k === 0) kick(t, .09, B); }
    else if (lv === 1) { if (k % 4 === 0) bass(root, t, d * 1.7, .1, { ...B, lp: 300 }); if (k % 8 === 0) kick(t, .17, B); if (k % 8 === 1) kick(t, .1, B); if (k === 6 || k === 14) ep(ch[k === 6 ? 2 : 0] + 12, t, 1.7, .034, B); if (k % 2 === 0) tone(1900, t, .03, { g: .011, ...B }); hat(t, k % 2 ? .004 : .007, B); }
    else { bass(k % 8 < 6 ? root : root + 1, t, .2, k % 2 ? .07 : .12, { ...B, lp: 320 }); if (hot ? k % 2 === 0 : k % 4 === 0) kick(t, hot ? .2 : .16, B); if (k === 0) tone(hz(root + 36), t, d * 16, { type: 'sawtooth', g: .008, a: d * 8, lp: 1400, det: 9, rv: .5, ...B }); if (k === 4 || k === 12) ep(k === 4 ? ch[2] + 12 : ch[1] + 13, t, 1.5, .036, B); tone(k % 2 ? 2400 : 1900, t, .03, { g: k % 2 ? .006 : .012, ...B }); hat(t, k % 4 === 2 ? .012 : .005, B); if (k === 12) rim(t, .02, B); }
  } });
  const LOOP = {
    mise: { bpm: 112, step(i, t, _, d) {
      const k = i % 16, [walk, ch] = SWING[Math.floor(i / 16) % 4], sw = k % 2 ? d * .3 : 0;
      if (k % 2 === 0) bass(walk[k / 2], t, d * 1.8, .1, { ...B, lp: 480 });
      if (k === 0) pad(ch, t, d * 16.5, .013, { ...B, lp: 900 });
      if (k === 3 || k === 10 || (k === 15 && Math.random() < .5)) ch.forEach((m, j) => ep(m + 12, t + sw + j * .012, .5, .026, B));
      if ([1, 4, 7, 9, 12, 14].includes(k) && Math.random() < .4) { mel = Math.max(0, Math.min(VIBE.length - 1, mel + Math.floor(Math.random() * 5) - 2)); ep(VIBE[mel], t + sw, 1.1, .045, { ...B, rv: .6 }); }
      hat(t + sw, k % 2 ? .006 : .011, B); if (k % 4 === 2) rim(t, .02, B); if (k % 8 === 0) kick(t, .09, B);
    } },
    m0: stake(0), m1: stake(1), m2: stake(2),
    gala: { bpm: 102, step(i, t, _, d) { // La Grande Soirée : un tapis rouge en musique, basse ronde, accords larges et petites cloches
      const k = i % 16, bar = Math.floor(i / 16) % 4, [root, ch] = [[38, [54, 57, 61, 64]], [35, [54, 57, 59, 62]], [43, [54, 57, 59, 62]], [45, [52, 55, 59, 61]]][bar];
      if (k === 0) pad(ch, t, d * 16.5, .021, { ...B, lp: 980 });
      if ([0, 3, 6, 8, 11, 14].includes(k)) bass(k === 14 ? root + 7 : root, t, d * 1.6, k ? .075 : .1, { ...B, lp: 420 });
      if (k === 2 || k === 5 || k === 10 || k === 13) ch.slice(1).forEach((m, j) => ep(m + 12, t + j * .014, .7, .024, B));
      if (k % 4 === 0) kick(t, .13, B); if (k % 4 === 2) hat(t, .011, B); if (k === 4 || k === 12) rim(t, .026, B);
      if ([0, 7, 9, 15].includes(k) && Math.random() < .5) { const S = [74, 76, 78, 81, 83, 86, 88]; mel = Math.max(0, Math.min(S.length - 1, mel + Math.floor(Math.random() * 5) - 2)); ep(S[mel], t, 1.5, .042, { ...B, rv: .7 }); }
    } },
    bac: { bpm: 104, step(i, t, hot, d) { // Bac barré : marimba et tic-tac de salle de classe, de plus en plus pressés quand le temps file
      const k = i % 16, [root, ch] = [[36, [60, 64, 67, 72]], [33, [57, 60, 64, 69]], [29, [57, 60, 65, 69]], [31, [59, 62, 67, 71]]][Math.floor(i / 16) % 4], lv = hot === 2 ? 2 : hot ? 1 : 0;
      const mar = (m, g) => { tone(hz(m), t, .3, { g, a: .003, rv: .35, ...B }); tone(hz(m) * 4, t, .06, { g: g * .2, a: .002, ...B }); };
      if ([0, 6, 8, 14].includes(k)) bass(k === 14 ? root + 7 : root + 12, t, d * 1.3, .1, { ...B, lp: 520 });
      if (k % 2 === 0) mar(ch[[0, 1, 2, 1, 3, 2, 1, 2][k / 2]], .066); else if (lv > 1) mar(ch[k % 4] + 12, .028);
      if (k % 4 === 0) tone(820, t, .04, { g: .022, ...B }); if (k % 4 === 2) tone(620, t, .04, { g: .02, ...B });
      if ([3, 7, 11, 15].includes(k) && Math.random() < .3) { mel = Math.max(0, Math.min(PENTA.length - 1, mel + Math.floor(Math.random() * 5) - 2)); ep(PENTA[mel], t, .9, .04, B); }
      if (lv) hat(t, k % 2 ? .006 : .011, B); if (lv > 1 && k % 4 === 0) kick(t, .14, B); if (k === 0) pad(ch.slice(0, 3), t, d * 16.5, .012, { ...B, lp: 800 });
    } },
    lobby: { bpm: 84, step(i, t, _, d) {
      const k = i % 16, [root, ch] = LOUNGE[Math.floor(i / 16) % 4];
      if (k === 0) { pad(ch, t, d * 16.5, .02, B); bass(root, t, d * 5, .085, B); }
      if (k === 10) bass(root, t, d * 3, .06, B); if (k === 14) bass(root + 7, t, d * 1.6, .045, B);
      if (k === 4 || k === 11) [ch[1] + 12, ch[3] + 12].forEach((m, j) => ep(m, t + j * .03, 1.1, .032, B));
      if ([2, 5, 8, 12, 15].includes(k) && Math.random() < .42) { mel = Math.max(0, Math.min(PENTA.length - 1, mel + Math.floor(Math.random() * 5) - 2)); ep(PENTA[mel], t, 1.4, .05, B); }
      if (k === 0 || k === 8) kick(t, .11, B); if (k === 5) kick(t, .05, B);
      if (k === 4 || k === 12) rim(t, .022, B); if (k % 2) hat(t, .007, B);
    } },
    deep: { bpm: 66, step(i, t, _, d) {
      const k = i % 16, bar = Math.floor(i / 16) % 4, root = [38, 38, 34, 36][bar];
      if (k === 0) { pad([root + 12, root + 19, root + 24, root + 27 + (bar === 2 ? 1 : 0)], t, d * 16.5, .022, { ...B, lp: 480 }); bass(root, t, d * 7, .1, { ...B, lp: 260 }); }
      if (k === 0 || k === 3) kick(t, k ? .09 : .15, B);
      if (k === 8 || k === 11) kick(t, k === 8 ? .13 : .07, B);
      if (k === 6 || k === 14) ep(k === 6 ? 74 : bar % 2 ? 77 : 69, t, 2.2, .03, B);
      if (k % 4 === 2) tone(2100, t, .025, { g: .007, ...B });
    } },
    tense: { bpm: 96, step(i, t, hot, d) {
      const k = i % 16;
      if (k === 0) pad([45, 52, 57], t, d * 16.5, .024, { ...B, lp: 520 });
      if (k % 2 === 0) bass(k % 8 < 6 ? 45 : 46, t, .24, .12, { ...B, lp: 300 });
      if (k === 4 || k === 12) ep(k === 4 ? 76 : i % 32 < 16 ? 72 : 77, t, 1.6, .036, B);
      if (k % 4 === 0) tone(1900, t, .03, { g: .012, ...B }); hat(t, k % 2 ? .004 : .008, B);
      if (hot ? k % 2 === 0 : k % 8 === 0) kick(t, hot ? .2 : .16, B);
    } }
  };
  setInterval(() => {
    if (ac && on && ac.state !== 'running' && !document.hidden && performance.now() > tryAt) { tryAt = performance.now() + 1500; wake(); }
    if (!bed || !ready()) return; const b = LOOP[bed], d = 30 / (b.bpm * (hot === 2 ? 1.42 : hot === 1 ? 1.18 : hot ? 1.3 : 1)); if (nextAt < ac.currentTime) nextAt = ac.currentTime + .06;
    while (nextAt < ac.currentTime + .4) { b.step(beat++, nextAt - ac.currentTime, hot, d); nextAt += d; }
  }, 120);
  // Morceaux du Sommet, composés pour le jeu : [volume, période de la boucle, fin de la boucle, fichier s'il sert à plusieurs morceaux], en secondes. Sans boucle, le morceau se joue une fois.
  const TRK = { candidats: [1, 26.4, 28.42], 'rapide-question': [1, 8, 10], bip: [.6, 3.1, 3.1], q1500: [1, 35.556, 37], q3000: [1, 36.571, 38.4], q12000: [1, 34.02, 35.6], q48000: [1, 33.333, 35.4], q100000: [1, 32.727, 34.4], q1000000: [1, 36, 38.4], ok1500: [1, 8, 24.4], ok3000: [1, 8, 20.1], ok12000: [1, 8, 20.1], ok48000: [1, 8, 24.8], ok72000: [1, 8, 21.1] };
  for (const n of ['generique', 'rapide-reponses', 'rapide-resultat', 'rapide-gagnant', 'rapide-fauteuil', 'installe', 'pyramide', 'jokers', 'premiere', 'vote', 'appel', 'pub', 'finpub', 'part1500', 'part48000', 'quitte', 'sirene', 'fin', 'ok200', 'ok1000000', 'ko1500', 'ko', 'ko1000000', 'mot', 'mot1000000']) TRK[n] = [1];
  // Plusieurs sommes partagent une musique : [gain, nappe de la question, victoire]
  for (const [g, q, o] of [[6000, 3000, 12000], [24000, 12000, 3000], [72000, 48000, 72000], [100000, 100000, 72000], [150000, 100000, 72000], [300000, 100000, 72000]]) { TRK['q' + g] = [...TRK['q' + q], 'q' + q]; TRK['ok' + g] = [...TRK['ok' + o], 'ok' + o]; }
  for (const g of [3000, 6000, 12000, 24000, 48000, 72000, 100000, 150000, 300000]) { TRK['mot' + g] = [1, 0, 0, 'mot']; TRK['ko' + g] = [1, 0, 0, 'ko']; }
  const LOUD = 1.5, F = n => TRK[n][3] || n, files = {}, bufs = {}; let main = null, tid = 0, chain = Promise.resolve();
  const file = f => files[f] ||= fetch('musique/' + f + '.mp3').then(r => { if (!r.ok) throw Error(f + ' ' + r.status); return r.arrayBuffer(); }).catch(e => { setTimeout(() => delete files[f], 20e3); throw e; });
  function decode(n) {
    const f = F(n), x = bufs[f] ||= { p: file(f).then(a => ac.decodeAudioData(a.slice(0))).then(b => {
      const [, P, E] = TRK[n]; x.d = b.duration;
      if (P && E < b.duration) { // raccord : la fin de la boucle se fond dans ce qui précède son début
        const r = b.sampleRate, e = Math.round(E * r), p = Math.round(P * r), k = Math.min(Math.round(.9 * r), e - p);
        for (let c = 0; c < b.numberOfChannels; c++) { const d = b.getChannelData(c); for (let i = 0; i < k; i++) { const m = i / k, at = e - k + i; d[at] = d[at] * (1 - m) + d[at - p] * m; } }
      }
      let sum = 0; for (const o of Object.values(bufs).sort((a, b) => b.at - a.at)) { sum += o.d || 0; if (sum > 210 && o !== x && o.d) for (const q in bufs) if (bufs[q] === o && q !== (main && F(main.n))) delete bufs[q]; }
      return b;
    }) }; x.at = performance.now(); x.p.catch(() => { delete bufs[f]; }); return x.p;
  }
  const fade = (g, v, s) => { const t = ac.currentTime; g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(v, t + Math.max(.01, s)); };
  function drop(m, out) { if (!m?.s) return; fade(m.g, 0, out); try { m.s.stop(ac.currentTime + out + .05); } catch {} m.s = null; }
  function play(m) { // démarre (ou rattrape) un morceau, calé sur le moment où il a été demandé
    if (!ready() && !(on && ac)) return;
    decode(m.n).then(b => {
      if (main !== m || m.s || !on) return; const [v, P, E] = TRK[m.n], lag = (performance.now() - m.t) / 1000; let off = (m.o.from || 0) + (lag > .12 ? lag : 0);
      if (P) while (off >= Math.min(E, b.duration)) off -= P; else if (off > b.duration - .2) return;
      const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; if (P) { s.loop = true; s.loopEnd = Math.min(E, b.duration); s.loopStart = Math.max(0, s.loopEnd - P); }
      g.gain.value = 0; s.connect(g).connect(trkG); m.s = s; m.g = g; m.v = v * LOUD * (m.o.v ?? 1); fade(g, m.v, m.o.fade ?? (lag > .12 ? .4 : .03)); s.start(0, Math.max(0, off));
    }, () => { if (main === m && m.o.alt) m.o.alt(); });
  }
  // track : morceau principal, un seul à la fois, le précédent s'efface. over : par-dessus, en baissant le principal pendant "dip" secondes.
  function track(n, o = {}) {
    if (n && main?.n === n && !o.again) { if (main.g && main.s && o.v !== undefined) { main.v = TRK[n][0] * LOUD * o.v; fade(main.g, main.v, .6); } return; }
    if (ac) drop(main, o.out ?? .5); main = n && TRK[n] ? { n, o, id: ++tid, t: performance.now() } : null; if (main && ac) play(main);
  }
  function over(n, o = {}) {
    if (!ready() || !TRK[n]) return; const t = performance.now();
    decode(n).then(b => {
      const lag = (performance.now() - t) / 1000, off = (o.from || 0) + (lag > .12 ? lag : 0); if (!ready() || off > b.duration - .1 || (o.len && lag > o.len)) return;
      const s = ac.createBufferSource(), g = ac.createGain(), v = TRK[n][0] * LOUD * (o.v ?? 1), T = ac.currentTime; s.buffer = b; s.playbackRate.value = o.rate || 1; g.gain.value = v; s.connect(g).connect(trkG); s.start(0, off);
      if (o.len) { g.gain.setValueAtTime(v, T + o.len * .75); g.gain.linearRampToValueAtTime(0, T + o.len); s.stop(T + o.len + .05); }
      if (o.dip && main?.g && main.s) { const q = main.g.gain, w = main.v; q.cancelScheduledValues(T); q.setValueAtTime(q.value, T); q.linearRampToValueAtTime(w * .3, T + .08); q.setValueAtTime(w * .3, T + o.dip); q.linearRampToValueAtTime(w, T + o.dip + 1.4); }
    }, () => o.alt?.());
  }
  const bedV = () => !bed ? 0 : low ? 1 - .85 * vk : 1;
  return {
    track, over, get now() { return main && { n: main.n, on: !!main.s }; },
    // Téléchargement à l'avance, un fichier après l'autre ; warm prépare aussi les morceaux imminents pour qu'ils partent sans retard
    load(list) { if (on) for (const n of list) if (TRK[n] && !files[F(n)]) chain = chain.then(() => file(F(n))).catch(() => {}); },
    warm(list) { if (on && ac) list.reduce((p, n) => p.then(() => TRK[n] && decode(n)).catch(() => {}), Promise.resolve()); },
    unlock, play(n, ...a) { if (ready() && fx[n]) try { fx[n](...a); } catch {} },
    music(n) { if (n) track(null); if (bed === n) return; bed = n; beat = 0; nextAt = 0; hot = false; if (ac) { duckG.gain.cancelScheduledValues(ac.currentTime); duckG.gain.setTargetAtTime(bedV(), ac.currentTime, n ? .25 : .12); } },
    hurry(v) { hot = v; },
    // Le présentateur parle : musique et bruitages s'effacent, d'autant plus que la voix est réglée fort (k de 0 à 1)
    duck(v, k) { if (k !== undefined) vk = Math.max(0, Math.min(1, +k)) || 0; low = !!v; if (ac) { duckG.gain.setTargetAtTime(bedV(), ac.currentTime, .12); fxDuck.gain.setTargetAtTime(low ? 1 - .5 * vk : 1, ac.currentTime, .12); trkG.gain.setTargetAtTime(low ? 1 - .7 * vk : 1, ac.currentTime, .12); } },
    vol(m, f) { vm = Math.max(0, Math.min(1, +m)) || 0; vf = Math.max(0, Math.min(1, +f)) || 0; if (ac) { musBus.gain.setTargetAtTime(vm, ac.currentTime, .03); fxBus.gain.setTargetAtTime(vf, ac.currentTime, .03); } },
    set(v) { on = v; if (ac) { if (v) { wake(); media(); if (main && !main.s) play(main); } else { if (main?.s) { try { main.s.stop(); } catch {} main.s = null; } ac.suspend(); if (keep) keep.pause(); } } },
    state: () => ({ ac: ac ? ac.state : 'none', keep: keep ? !keep.paused : null, iOS })
  };
})();
