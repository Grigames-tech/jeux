/* Tout le son est fabriqué ici : musique d'ambiance générée, effets, voix des personnages. Aucun fichier audio. */
const SON = (() => {
const R = { music: true, sfx: true, mv: .6, sv: .85 };
const AU = { ctx: null, pret: false }, mtof = m => 440 * 2 ** ((m - 69) / 12), rnd = a => a[Math.floor(Math.random() * a.length)];
const A = (b, ...p) => ({ b, p });
const CHANSONS = {
  accueil: { e: 60 / 66 / 2, prog: [A(48, 55, 60, 64, 67, 71), A(45, 52, 57, 60, 64, 71), A(41, 53, 57, 60, 64, 67), A(43, 55, 59, 62, 64, 69)], g: [72, 74, 76, 79, 81, 84, 86, 88], d: .42 },
  classique: { e: 60 / 78 / 2, prog: [A(45, 57, 60, 64, 67, 71), A(41, 53, 57, 60, 64, 71), A(48, 55, 60, 62, 64, 67), A(43, 55, 59, 62, 64, 69)], g: [69, 72, 74, 76, 79, 81, 84, 86, 88], d: .5, beat: 1 },
  carnage: { e: 60 / 108 / 2, prog: [A(40, 52, 55, 59, 64, 66), A(41, 53, 57, 60, 64, 71), A(38, 50, 53, 57, 62, 65), A(36, 48, 55, 60, 64, 67)], g: [64, 65, 67, 69, 71, 72, 74, 76, 79], d: .6, beat: 2, bs: 1 },
  survie: { e: 60 / 92 / 2, prog: [A(38, 50, 53, 57, 60, 62), A(36, 48, 51, 55, 58, 62), A(34, 46, 50, 53, 57, 62), A(33, 45, 52, 55, 61, 64)], g: [62, 65, 67, 69, 72, 74, 77, 79], d: .45, beat: 2, bs: 1 },
  eclair: { e: 60 / 126 / 2, prog: [A(45, 57, 60, 64, 69, 71), A(48, 55, 60, 64, 67, 74), A(43, 55, 59, 62, 67, 69), A(41, 53, 57, 60, 65, 72)], g: [69, 72, 74, 76, 79, 81, 84, 86], d: .7, beat: 2, bs: 1 },
  tour: { e: 60 / 72 / 2, prog: [A(38, 50, 57, 62, 65, 69), A(39, 51, 58, 63, 67, 70), A(36, 48, 55, 60, 63, 67), A(38, 50, 57, 62, 66, 69)], g: [62, 65, 69, 70, 74, 77, 81, 82], d: .5, beat: 1 },
  noel: { e: 60 / 100 / 2, prog: [A(48, 55, 60, 64, 67, 72), A(45, 57, 60, 64, 69, 72), A(41, 53, 57, 60, 65, 69), A(43, 55, 59, 62, 67, 71)], g: [72, 74, 76, 79, 81, 84, 86, 88], d: .72, beat: 1, clo: 1 }
};
const MU = { on: false, pas: 0, next: 0, id: 0, last: 3, s: CHANSONS.accueil, ten: false, lune: false };

function demarrer() {
  if (AU.ctx) return; const C = window.AudioContext || window.webkitAudioContext; if (!C) return; let ctx; try { ctx = new C(); } catch (e) { return; } AU.ctx = ctx;
  const ma = ctx.createGain(); ma.gain.value = .9; const co = ctx.createDynamicsCompressor(); co.threshold.value = -16; co.knee.value = 10; co.ratio.value = 3.5; ma.connect(co); co.connect(ctx.destination);
  const ir = ctx.createBuffer(2, Math.floor(ctx.sampleRate * 2.6), ctx.sampleRate); for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 2.8); }
  const cv = ctx.createConvolver(); cv.buffer = ir; cv.connect(ma);
  const bus = () => { const vol = ctx.createGain(); vol.gain.value = 0; vol.connect(ma); const wet = ctx.createGain(); wet.gain.value = 0; wet.connect(cv); return { vol, dry: vol, wet }; }; AU.M = bus(); AU.F = bus();
  const dl = ctx.createDelay(1.5); dl.delayTime.value = MU.s.e * 3; const fb = ctx.createGain(); fb.gain.value = .33; const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2400; dl.connect(lp); lp.connect(fb); fb.connect(dl); lp.connect(AU.M.dry); lp.connect(AU.M.wet); AU.dl = dl; AU.dly = ctx.createGain(); AU.dly.gain.value = .5; AU.dly.connect(dl);
  const nb = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate), nd = nb.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1; AU.bruit = nb; volumes();
  document.addEventListener('visibilitychange', () => { if (!AU.pret) return; if (document.hidden) ctx.suspend(); else ctx.resume(); });
}
function volumes() { if (!AU.ctx) return; const t = AU.ctx.currentTime, m = R.music ? R.mv * .7 : 0, f = R.sfx ? R.sv : 0; AU.M.vol.gain.setTargetAtTime(m, t, .15); AU.M.wet.gain.setTargetAtTime(m * .55, t, .15); AU.F.vol.gain.setTargetAtTime(f, t, .05); AU.F.wet.gain.setTargetAtTime(f * .55, t, .05); }
/* les navigateurs n'autorisent le son qu'après un premier geste */
function reveil() { if (AU.pret) { if (AU.ctx.state !== 'running' && !document.hidden) AU.ctx.resume().catch(() => {}); return; } demarrer(); if (!AU.ctx) return; AU.ctx.resume().then(() => { if (AU.ctx.state === 'running' && !AU.pret) { AU.pret = true; if (R.music) lancer(); } }).catch(() => {}); }

/* ---------- briques ---------- */
const gn = () => AU.ctx.createGain(), now = () => AU.ctx.currentTime + .01;
const env = (g, t, a, p, d) => { g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(p, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); };
const osc = (ty, f, t, fin) => { const o = AU.ctx.createOscillator(); o.type = ty; o.frequency.setValueAtTime(f, t); o.start(t); o.stop(fin); return o; };
const flt = (ty, f, q = 1) => { const x = AU.ctx.createBiquadFilter(); x.type = ty; x.frequency.value = f; x.Q.value = q; return x; };
const out = (n, bus, wet = 0, dly = 0) => { n.connect(bus.dry); if (wet) { const w = gn(); w.gain.value = wet; n.connect(w); w.connect(bus.wet); } if (dly) { const w = gn(); w.gain.value = dly; n.connect(w); w.connect(AU.dly); } };
function nappe(l, t, d) { const f = flt('lowpass', 420, .5), g = gn(); f.frequency.setValueAtTime(420, t); f.frequency.linearRampToValueAtTime(1150, t + d * .45); f.frequency.linearRampToValueAtTime(520, t + d + 2); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.03, t + Math.min(2.2, d * .4)); g.gain.setValueAtTime(.03, t + d); g.gain.linearRampToValueAtTime(0, t + d + 2.6); f.connect(g); out(g, AU.M, 1); for (const n of l) for (const dt of [-7, 7]) { const o = osc('sawtooth', mtof(n), t, t + d + 2.8); o.detune.value = dt; o.connect(f); } }
function basse(n, t, d) { const g = gn(); env(g, t, .03, .2, d); osc('sine', mtof(n), t, t + d + .1).connect(g); const g2 = gn(); g2.gain.value = .25; osc('triangle', mtof(n + 12), t, t + d + .1).connect(g2); g2.connect(g); out(g, AU.M, .15); }
function basseS(n, t, d) { const g = gn(); env(g, t, .005, .1, d); const o = osc('sawtooth', mtof(n), t, t + d + .05), f = flt('lowpass', 900); f.frequency.setValueAtTime(1000, t); f.frequency.exponentialRampToValueAtTime(180, t + d); o.connect(f); f.connect(g); out(g, AU.M, .08); }
function cloche(n, t, v, bus = AU.M, wet = .8, dly = .6) { const f = mtof(n), g = gn(); env(g, t, .004, v, 1.5); osc('sine', f, t, t + 1.7).connect(g); const g2 = gn(); env(g2, t, .002, .35, .25); osc('sine', f * 4, t, t + .4).connect(g2); g2.connect(g); out(g, bus, wet, dly); }
function grosse(t, v) { const g = gn(); env(g, t, .005, v, .28); const o = osc('sine', 120, t, t + .35); o.frequency.exponentialRampToValueAtTime(42, t + .2); o.connect(g); out(g, AU.M); }
function bruit(t, d, v, ty, f0, f1, q, bus, wet = 0) { const s = AU.ctx.createBufferSource(); s.buffer = AU.bruit; const f = flt(ty, f0, q); f.frequency.setValueAtTime(f0, t); if (f1 !== f0) f.frequency.exponentialRampToValueAtTime(f1, t + d); const g = gn(); env(g, t, .004, v, d); s.connect(f); f.connect(g); out(g, bus, wet); s.start(t, Math.random() * .5); s.stop(t + d + .05); }
function caisse(t) { bruit(t, .14, .13, 'bandpass', 1900, 1400, .8, AU.M, .3); const g = gn(); env(g, t, .002, .08, .08); osc('triangle', 210, t, t + .12).connect(g); out(g, AU.M); }
/* une note glissée : la base de presque toutes les voix */
function gliss(ty, l, t, d, v, { f, q = 1, wet = .3, vib = 0, vf = 6, bus = AU.F } = {}) { const g = gn(), o = osc(ty, l[0], t, t + d + .1); l.forEach((x, i) => i && o.frequency.linearRampToValueAtTime(x, t + d * i / (l.length - 1))); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + Math.min(.05, d * .2)); g.gain.setValueAtTime(v, t + d * .6); g.gain.linearRampToValueAtTime(0, t + d); if (vib) { const lg = gn(); lg.gain.value = vib; osc('sine', vf, t, t + d + .1).connect(lg); lg.connect(o.frequency); } if (f) { const x = flt('bandpass', f, q); o.connect(x); x.connect(g); } else o.connect(g); out(g, bus, wet); }

/* ---------- musique ---------- */
function lancer() { if (!AU.pret || MU.on) return; MU.on = true; MU.pas = 0; MU.next = AU.ctx.currentTime + .15; MU.id = setInterval(avance, 60); }
function arreter() { MU.on = false; clearInterval(MU.id); }
function avance() { const c = AU.ctx; if (!c || c.state !== 'running') return; if (MU.next < c.currentTime - .5) MU.next = c.currentTime + .05; const lim = c.currentTime + .35; while (MU.next < lim) { try { pas(MU.pas, MU.next); } catch (e) {} MU.next += MU.s.e; MU.pas++; } }
function pas(s, t) {
  const g = MU.s, e = g.e, p = s % 8, me = Math.floor(s / 8), a = g.prog[Math.floor(me / 2) % 4], ten = MU.ten, dur = g.beat === 2 || MU.lune;
  if (p === 0 && me % 2 === 0) nappe(a.p, t, e * 16);
  if (g.bs) basseS(a.b + (p === 7 ? 12 : 0), t, e * .85); else { if (p === 0) basse(a.b, t, e * 5); if (p === 5 && Math.random() < .5) basse(a.b + 7, t, e * 2.5); }
  if (g.beat && me >= 1 && me % 8 !== 7) {
    if (dur) { if (p % 2 === 0) grosse(t, .2); if (p === 2 || p === 6) caisse(t); bruit(t, .04, .03, 'highpass', 7500, 7500, .7, AU.M, .2); if (ten || MU.lune) bruit(t + e / 2, .03, .025, 'highpass', 9000, 9000, .7, AU.M, .2); }
    else { if (p === 0 || p === 4) grosse(t, .16); if (p % 2 === 1) bruit(t, .05, ten ? .05 : .028, 'highpass', 7000, 7000, .7, AU.M, .2); if (ten && p % 2 === 0) bruit(t, .04, .018, 'highpass', 8000, 8000, .7, AU.M, .2); }
  }
  if (g.clo && p % 2 === 0) for (const k of [0, .02]) bruit(t + k, .09, .022, 'bandpass', 5200, 5600, 6, AU.M, .3);
  if (Math.random() < (ten ? Math.max(.82, g.d) : g.d)) { MU.last = Math.max(0, Math.min(g.g.length - 1, MU.last + rnd([-2, -1, -1, 0, 1, 1, 2]))); cloche(g.g[MU.last] + (ten && p % 4 === 0 ? 12 : 0), t, ten ? .07 : .055); }
  if (ten && p === 0) cloche(a.p[4] + 12, t, .035);
}
function chanson(id) { const s = CHANSONS[id] || CHANSONS.classique; if (MU.s === s) return; MU.s = s; MU.pas = 0; if (AU.dl) AU.dl.delayTime.setTargetAtTime(s.e * 3, AU.ctx.currentTime, .1); }

/* ---------- effets ---------- */
const F = () => AU.F;
const FX = {
  bouton() { cloche(84, now(), .06, F(), .4, 0); }, choix() { const t = now(); cloche(79, t, .06, F(), .4, 0); cloche(86, t + .05, .05, F(), .4, 0); },
  leve() { const t = now(), g = gn(); env(g, t, .001, .03, .03); osc('sine', 2100, t, t + .05).connect(g); out(g, F()); },
  pose(k = 1) { const t = now(); bruit(t, .07, .42, 'lowpass', 3200, 700, .7, F()); const g = gn(); env(g, t, .003, .5 * k, .13); const o = osc('sine', 190, t, t + .2); o.frequency.exponentialRampToValueAtTime(55, t + .13); o.connect(g); out(g, F()); },
  donne() { bruit(now(), .08, .2, 'bandpass', 5200, 1600, 1.4, F()); }, pioche() { bruit(now(), .18, .28, 'bandpass', 4800, 900, 1.1, F(), .2); },
  melange() { const t = now(); for (let i = 0; i < 16; i++) bruit(t + i * .032 + Math.random() * .012, .03, .16, 'bandpass', 2600 + Math.random() * 2400, 2200, 2.2, F()); },
  skip() { const t = now(); [0, .13].forEach(o => { const g = gn(); env(g, t + o, .002, .12, .05); osc('triangle', 1500, t + o, t + o + .1).connect(g); out(g, F(), .3); }); [88, 84, 81, 76].forEach((n, i) => cloche(n, t + .25 + i * .06, .13, F(), .6, 0)); },
  sens() { const t = now(); bruit(t, .3, .26, 'bandpass', 500, 4200, 1.6, F(), .3); bruit(t + .22, .3, .22, 'bandpass', 4200, 500, 1.6, F(), .3); [76, 81, 88].forEach((n, i) => cloche(n, t + .1 + i * .07, .1, F(), .6, 0)); },
  plus(n) { const t = now(), G = n > 2, g = gn(); env(g, t, .005, .7, G ? .8 : .5); const o = osc('sine', 95, t, t + 1); o.frequency.exponentialRampToValueAtTime(32, t + (G ? .7 : .45)); o.connect(g); out(g, F(), .3); bruit(t, G ? .45 : .25, .32, 'lowpass', 1800, 180, .6, F(), .3); const s = gn(); env(s, t, .01, .07, .35); const w = osc('sawtooth', 520, t, t + .5); w.frequency.exponentialRampToValueAtTime(90, t + .4); w.connect(s); out(s, F(), .4); (G ? [76, 79, 83, 88] : [76, 83]).forEach((m, i) => cloche(m + Math.min(12, n), t + .08 + i * .06, .12, F(), .7, 0)); },
  prisme(c) { const t = now(), r = { fire: 64, water: 60, leaf: 62, bolt: 65 }[c] || 60; [0, 4, 7, 12, 16].forEach((k, i) => cloche(r + k + 12, t + i * .055, .14, F(), .9, 0)); bruit(t, .6, .05, 'highpass', 6000, 9000, .5, F(), .6); },
  ultime() { const t = now(); [72, 76, 79, 84, 88, 91].forEach((n, i) => cloche(n, t + i * .045, .16, F(), .9, 0)); const g = gn(); env(g, t, .02, .06, .45); const o = osc('triangle', 300, t, t + .6); o.frequency.exponentialRampToValueAtTime(1500, t + .45); o.connect(g); out(g, F(), .6); },
  faute() { const t = now();[[330, 290, 0], [250, 170, .18]].forEach(([a, b, o]) => { const g = gn(); env(g, t + o, .01, .07, .25); const s = osc('square', a, t + o, t + o + .35); s.frequency.exponentialRampToValueAtTime(b, t + o + .25); const f = flt('lowpass', 1600); s.connect(f); f.connect(g); out(g, F(), .2); }); },
  alerte() { const t = now(); [0, .11, .22].forEach((o, i) => cloche(84 + i * 3, t + o, .12, F(), .5, 0)); },
  gagne() { const t = now(); [60, 64, 67, 72, 76, 79, 84].forEach((n, i) => cloche(n, t + i * .085, .17, F(), .9, 0)); [60, 64, 67, 72].forEach(n => { const g = gn(); env(g, t + .6, .4, .035, 2.2); const o = osc('sawtooth', mtof(n), t + .6, t + 3.4), f = flt('lowpass', 1400); o.connect(f); f.connect(g); out(g, F(), 1); }); },
  perd() { const t = now(); [69, 65, 62, 57, 53].forEach((n, i) => { const g = gn(); env(g, t + i * .2, .01, .12, .5); osc('triangle', mtof(n), t + i * .2, t + i * .2 + .6).connect(g); out(g, F(), .6); }); },
  non() { const t = now(); [0, .11].forEach(o => { const g = gn(); env(g, t + o, .004, .22, .09); const s = osc('triangle', 150, t + o, t + o + .13); s.frequency.exponentialRampToValueAtTime(105, t + o + .1); s.connect(g); out(g, F()); }); },
  tour() { const t = now(); cloche(81, t, .06, F(), .7, 0); cloche(88, t + .08, .05, F(), .7, 0); },
  tic(v = 0) { const t = now(), g = gn(); env(g, t, .001, .09, .035); const o = osc('square', 1200 + v * 900, t, t + .06), f = flt('bandpass', 2300); o.connect(f); f.connect(g); out(g, F(), .15); },
  apocalypse() { const t = now(); let g = gn(); env(g, t, .01, .9, 1.8); const o = osc('sine', 70, t, t + 2); o.frequency.exponentialRampToValueAtTime(24, t + 1.6); o.connect(g); out(g, F(), .4); bruit(t, 1.4, .45, 'lowpass', 2400, 90, .7, F(), .5); gliss('sawtooth', [640, 810, 470, 810, 470], t, 1.5, .045, { wet: .5 }); [40, 47, 52, 55, 59].forEach(n => { const g2 = gn(); env(g2, t + .15, .5, .03, 2); const o2 = osc('sawtooth', mtof(n + 12), t + .15, t + 2.8); o2.detune.value = Math.random() * 14 - 7; const f2 = flt('lowpass', 900); o2.connect(f2); f2.connect(g2); out(g2, F(), 1); }); },
  roue() { const t = now(); bruit(t, .7, .28, 'bandpass', 260, 3200, 1.3, F(), .3); [72, 79, 84, 91].forEach((n, i) => cloche(n, t + i * .05, .08, F(), .6, 0)); },
  bon() { const t = now(); [67, 72, 76, 79, 84, 88].forEach((n, i) => cloche(n, t + i * .07, .15, F(), .9, 0)); bruit(t, .8, .06, 'highpass', 6000, 10000, .5, F(), .6); },
  mauvais() { const t = now();[[0, 62], [.3, 61], [.6, 60], [.9, 59]].forEach(([o, n], i) => gliss('sawtooth', [mtof(n - 12), mtof(n - 12)], t + o, i === 3 ? 1 : .26, .12, { vib: i === 3 ? 5 : 0, f: 700, q: .7 })); },
  bof() { const t = now(); [79, 76, 72].forEach((n, i) => cloche(n, t + i * .1, .12, F(), .8, 0)); },
  echange() { const t = now(); bruit(t, .35, .3, 'bandpass', 600, 5000, 1.5, F(), .3); bruit(t + .3, .35, .3, 'bandpass', 5000, 600, 1.5, F(), .3); },
  tornade() { const t = now(), s = AU.ctx.createBufferSource(); s.buffer = AU.bruit; const f = flt('bandpass', 400, 3); f.frequency.setValueAtTime(400, t); for (let i = 1; i <= 8; i++) f.frequency.linearRampToValueAtTime(i % 2 ? 2600 : 500, t + i * .18); const g = gn(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.35, t + .2); g.gain.linearRampToValueAtTime(0, t + 1.5); s.connect(f); f.connect(g); out(g, F(), .5); s.start(t); s.stop(t + 1.6); },
  gel() { const t = now(); [96, 91, 100, 93, 98].forEach((n, i) => cloche(n, t + i * .05, .09, F(), 1, 0)); bruit(t, .5, .06, 'highpass', 8000, 12000, .5, F(), .8); },
  purge() { const t = now(), g = gn(); env(g, t, .01, .25, .5); const o = osc('sine', 900, t, t + .6); o.frequency.exponentialRampToValueAtTime(120, t + .5); o.connect(g); out(g, F(), .4); bruit(t, .5, .2, 'lowpass', 3000, 300, .8, F(), .4); },
  feu() { const t = now(); bruit(t, .8, .32, 'lowpass', 900, 2600, .8, F(), .3); bruit(t + .1, .5, .12, 'highpass', 3000, 6000, .6, F(), .3); },
  cadeau() { const t = now(); [84, 88, 91].forEach((n, i) => cloche(n, t + i * .06, .1, F(), .7, 0)); gliss('sine', [300, 900, 200], t + .25, .4, .16); },
  miroir() { const t = now(); [0, 1].forEach(i => { const s = t + i * .09, f = mtof(96 - i * 5), g = gn(); env(g, s, .002, .14, .7); const o = osc('sine', f, s, s + .8), mg = gn(); mg.gain.value = f * .8; osc('sine', f * 1.41, s, s + .8).connect(mg); mg.connect(o.frequency); o.connect(g); out(g, F(), .7); }); bruit(t, .3, .15, 'bandpass', 6000, 800, 1.2, F(), .4); },
  bombe() { const t = now(); bruit(t, .5, .16, 'highpass', 4000, 7000, .7, F(), .2); gliss('sine', [220, 170], t + .1, .2, .2); }, meche(v = 0) { const t = now(); bruit(t, .16, .07, 'highpass', 5000, 7000, .7, F()); FX.tic(v); },
  boum() { const t = now(), g = gn(); env(g, t, .004, .95, 1); const o = osc('sine', 110, t, t + 1.2); o.frequency.exponentialRampToValueAtTime(26, t + .8); o.connect(g); out(g, F(), .4); bruit(t, .9, .55, 'lowpass', 3800, 120, .7, F(), .5); },
  croa() { const t = now(); [0, .2].forEach((o, i) => gliss('sawtooth', [150 - i * 20, 210 - i * 20, 120], t + o, .16, .22, { f: 620, q: 2, vib: 26, vf: 34 })); },
  averse() { const t = now(); for (let i = 0; i < 14; i++) { const s = t + i * .045 + Math.random() * .03; gliss('sine', [1100 + Math.random() * 900, 500 + Math.random() * 300], s, .07, .07); } bruit(t, .9, .08, 'highpass', 2500, 4000, .6, F(), .3); },
  nuit() { const t = now(); [45, 51, 57, 60].forEach(n => gliss('sawtooth', [mtof(n), mtof(n - 1)], t, 1.4, .05, { f: 480, q: .8, wet: .9 })); bruit(t, 1.1, .1, 'lowpass', 900, 120, .8, F(), .6); },
  maudit() { const t = now(); [57, 60, 63, 66].forEach((n, i) => gliss('triangle', [mtof(n + 12), mtof(n + 11)], t + i * .06, .9, .07, { vib: 12, vf: 7, wet: .8 })); },
  duel() { const t = now(); bruit(t, .22, .2, 'bandpass', 900, 5200, 2, F(), .3); [0, 1].forEach(i => { const g = gn(), s = t + .2; env(g, s, .001, .1, .6); osc('square', 1250 + i * 430, s, s + .7).connect(g); const f = flt('bandpass', 2600, 2); g.connect(f); out(f, F(), .6); }); },
  pouvoir() { const t = now(); gliss('sawtooth', [180, 760], t, .4, .06, { f: 1100, q: .8, wet: .5 }); [72, 79, 84, 91, 96].forEach((n, i) => cloche(n, t + .25 + i * .04, .12, F(), 1, 0)); },
  recharge() { const t = now(); [79, 84, 91].forEach((n, i) => cloche(n, t + i * .06, .08, F(), .8, 0)); },
  bouclier() { const t = now(); [64, 71, 76, 83].forEach((n, i) => cloche(n, t + i * .03, .14, F(), 1, 0)); gliss('sine', [900, 340], t, .35, .14, { wet: .5 }); },
  hors() { const t = now(); [57, 53, 50, 45].forEach((n, i) => gliss('sawtooth', [mtof(n), mtof(n) * .97], t + i * .16, .26, .1, { f: 600, q: .7 })); bruit(t + .64, .5, .3, 'lowpass', 700, 90, .8, F(), .4); },
  plafond() { const t = now(); bruit(t, .7, .4, 'lowpass', 300, 90, 1, F(), .4); const g = gn(); env(g, t + .55, .004, .8, .5); const o = osc('sine', 90, t + .55, t + 1.2); o.frequency.exponentialRampToValueAtTime(34, t + 1); o.connect(g); out(g, F(), .4); },
  glas() { const t = now(); [0, .9].forEach(o => { [52, 59, 64.3, 71].forEach((n, i) => cloche(n, t + o, [.2, .1, .08, .05][i], F(), 1, 0)); }); },
  lune() { const t = now(); [33, 45, 52, 57, 64].forEach((n, i) => gliss('sawtooth', [mtof(n), mtof(n)], t + i * .05, 2.4, .05, { f: 700, q: .5, wet: 1 })); [81, 88, 93, 100].forEach((n, i) => cloche(n, t + .3 + i * .12, .1, F(), 1, 0)); },
  coupe() { const t = now(); bruit(t, .12, .35, 'bandpass', 6500, 1500, 1.4, F(), .2); [88, 95].forEach((n, i) => cloche(n, t + i * .05, .14, F(), .5, 0)); },
  etoile(i = 0) { const t = now(); [76, 83, 88].forEach((n, k) => cloche(n + i * 2, t + k * .05, .16, F(), .8, 0)); }, compte() { const t = now(), g = gn(); env(g, t, .001, .05, .03); osc('square', 1500, t, t + .05).connect(g); out(g, F()); },
  niveau() { const t = now(); [60, 67, 72, 76, 79, 84, 88, 91].forEach((n, i) => cloche(n, t + i * .06, .16, F(), 1, 0)); }
};
/* ---------- voix ---------- */
const VOIX = {
  hibou(k) { const t = now(); gliss('sine', [560 * k, 470 * k], t, .28, .15, { vib: 9, vf: 5.5, wet: .5 }); gliss('sine', [520 * k, 430 * k], t + .4, .46, .15, { vib: 9, vf: 5.5, wet: .5 }); },
  chat(k) { const t = now(); gliss('sawtooth', [520 * k, 860 * k, 780 * k, 430 * k], t, .5, .3, { f: 1300, q: 1.6 }); },
  crapaud(k) { const t = now(); [0, .22].forEach((o, i) => gliss('sawtooth', [140 * k, 190 * k, 105 * k], t + o, .18, .32, { f: 520, q: 2, vib: 24, vf: 32 })); },
  dragon(k) { const t = now(); gliss('sawtooth', [230 * k, 340 * k, 200 * k], t, .42, .26, { f: 800, q: 1.2, vib: 22, vf: 24 }); bruit(t + .1, .35, .12, 'bandpass', 700, 1900, 1, F(), .2); },
  bulle(k) { const t = now(); [0, .12, .22].forEach((o, i) => gliss('sine', [300 * k + i * 90, 720 * k + i * 120], t + o, .08, .15)); },
  os() { const t = now(); for (let i = 0; i < 7; i++) { const g = gn(), s = t + i * .055 + Math.random() * .02; env(g, s, .001, .16, .035); osc('triangle', 700 + Math.random() * 900, s, s + .06).connect(g); out(g, F(), .2); } },
  renard(k) { const t = now(); [0, .15].forEach((o, i) => gliss('triangle', [760 * k, 1350 * k, 700 * k], t + o, .11, .16)); },
  pierre() { const t = now(); bruit(t, .55, .42, 'lowpass', 260, 110, 1.2, F(), .2); gliss('sine', [72, 52], t, .5, .4); },
  corbeau(k) { const t = now(); [0, .24].forEach(o => { gliss('sawtooth', [620 * k, 540 * k, 470 * k], t + o, .19, .22, { f: 1500, q: 1.3, vib: 60, vf: 48 }); }); },
  fantome(k) { const t = now(); gliss('sine', [420 * k, 640 * k, 520 * k, 380 * k], t, .95, .11, { vib: 16, vf: 5.2, wet: 1 }); },
  eclipse(k) { const t = now(); [55, 82.5, 110].forEach((f, i) => gliss('sawtooth', [f * k, f * k * .94], t, .9, .11, { f: 380, q: .8, wet: 1 })); },
  neige() { const t = now(); for (let i = 0; i < 5; i++) for (const n of [96, 100, 103]) cloche(n, t + i * .1, .035, F(), .5, 0); },
  humain(k) { const t = now(); [0, .1, .19].slice(0, 2 + Math.round(Math.random())).forEach((o, i) => gliss('triangle', [300 * k + Math.random() * 80, 350 * k + Math.random() * 120], t + o, .085, .2, { f: 900, q: .8 })); }
};
const joue = (n, a) => { if (!AU.pret || !R.sfx) return; try { FX[n](a); } catch (e) {} };
const voix = (v, dl = 0) => { if (!AU.pret || !R.sfx || !v) return; setTimeout(() => { try { VOIX[v[0]]?.(v[1] || 1); } catch (e) {} }, dl); };
function regler(o) { const m = R.music; Object.assign(R, o); volumes(); if (AU.pret) { if (R.music && !MU.on) lancer(); else if (!R.music && m) arreter(); } }
return { R, reveil, regler, joue, voix, chanson, tension: v => { MU.ten = !!v; }, lune: v => { MU.lune = !!v; } };
})();
