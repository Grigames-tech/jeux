// L'antichambre, la partie, le son et le jeu en ligne. Les règles sont dans engine.js, les têtes dans creatures.js, la présence dans reseau.js.
{
  const $ = id => document.getElementById(id), E = Engine, SP = E.SP;
  const box = area => ({
    get(k, d) { try { const v = JSON.parse(area().getItem('21noir.' + k)); return v === null ? d : v; } catch { return d; } },
    set(k, v) { try { v === null ? area().removeItem('21noir.' + k) : area().setItem('21noir.' + k, JSON.stringify(v)); } catch {} }
  });
  const local = box(() => localStorage), tab = box(() => sessionStorage);
  const clean = s => String(s ?? '').replace(/\s+/g, ' ').trim().slice(0, 16) || 'Joueur';
  const plural = n => n + (n > 1 ? ' ampoules' : ' ampoule');

  // Où j'en suis : au salon (l'antichambre) ou en partie. Le premier arrivé tient la maison (hote), le suivant s'assoit en face (invite), les autres regardent (temoin).
  let phase = 'salon', role = 'hote', chef = null, invite = null, bot = false;
  let S = null, V = null;       // état complet (hôte), et ce que ce joueur a le droit de voir
  let ln = 1, pret = 0, cdT = 0, partiT = 0, face = { nm: 'La Mite', cr: 'mite', co: 0 };
  let level = local.get('niveau', 'normal'), opt = { ...E.propre(local.get('reglages', null)), z: 0 }, lastEv = 0, gid = '', waiting = 0, actN = 0;
  let rev = { key: '', step: 0 }, timers = [], botTimer = 0, away = false, tour = { k: '', t: 0 };
  let moi = local.get('tete', null); if (!moi || !Creatures.a(moi.cr)) moi = { cr: Creatures.LISTE[Math.random() * 8 | 0][0], co: Math.random() * 6 | 0 }; moi.co = moi.co | 0;
  const actif = () => phase === 'jeu', contreBot = () => actif() && bot;
  const after = (ms, f) => timers.push(setTimeout(f, ms));

  /* ---------- Son ---------- */
  const snd = {
    on: local.get('son', true), ctx: null, hum: null, beat: 0,
    boot() {
      if (this.ctx || !this.on) return;
      try {
        const c = this.ctx = new (window.AudioContext || webkitAudioContext)();
        this.out = c.createGain(); this.out.gain.value = .7; this.out.connect(c.destination);
        const b = this.buf = c.createBuffer(1, c.sampleRate, c.sampleRate), d = b.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
        const g = this.hum = c.createGain(), f = c.createBiquadFilter(); g.gain.value = 0; f.type = 'lowpass'; f.frequency.value = 260;
        for (const [hz, type] of [[50, 'sawtooth'], [100.4, 'square']]) { const o = c.createOscillator(); o.type = type; o.frequency.value = hz; o.connect(f); o.start(); }
        f.connect(g); g.connect(this.out);
      } catch { this.ctx = null; }
    },
    noise(dur, hz, vol, type = 'bandpass', at = 0) {
      if (!this.on || !this.ctx) return;
      const c = this.ctx, t = c.currentTime + at, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
      s.buffer = this.buf; f.type = type; f.frequency.value = hz; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur);
      s.connect(f); f.connect(g); g.connect(this.out); s.start(t, Math.random() * .5, dur);
    },
    tone(hz, to, dur, vol, type = 'sine', at = 0) {
      if (!this.on || !this.ctx) return;
      const c = this.ctx, t = c.currentTime + at, o = c.createOscillator(), g = c.createGain();
      o.type = type; o.frequency.setValueAtTime(hz, t); o.frequency.exponentialRampToValueAtTime(to, t + dur);
      g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur); o.connect(g); g.connect(this.out); o.start(t); o.stop(t + dur);
    },
    card() { this.noise(.08, 2400, .5); },
    knock() { this.tone(140, 60, .12, .5); this.tone(140, 60, .12, .4, 'sine', .17); },
    special() { this.tone(190, 520, .22, .12, 'sawtooth'); this.noise(.25, 900, .25); },
    pop(i = 0) { this.noise(.3, 4800, .7, 'highpass', i); this.tone(95, 30, .35, .8, 'sine', i); for (let k = 0; k < 5; k++) this.tone(2600 + Math.random() * 3200, 2400, .09, .07, 'triangle', i + .06 + k * .05); },
    light() { this.tone(320, 980, .35, .18, 'triangle'); },
    flip() { this.noise(.12, 1500, .55); this.tone(70, 48, .6, .5); },
    end(won) { won ? [220, 277, 330, 440].forEach((h, i) => this.tone(h, h, .9, .14, 'triangle', i * .16)) : (this.tone(98, 31, 2.6, .5, 'sawtooth'), this.noise(2.4, 300, .5, 'lowpass')); },
    toc() { for (const t of [0, .19, .38]) { this.tone(150, 62, .11, .55, 'sine', t); this.noise(.05, 700, .3, 'bandpass', t); } }, tic() { this.noise(.03, 3200, .16); }, tac(n) { this.tone(n ? 98 : 196, n ? 92 : 190, .5, .4, 'triangle'); this.noise(.08, 1200, .3); },
    mood(bulbs) {
      if (this.hum) this.hum.gain.value = this.on && actif() ? .06 * Math.min(1, bulbs / (V?.opt.b || 5)) : 0;
      const need = this.on && actif() && bulbs === 1;
      if (need && !this.beat) this.beat = setInterval(() => { this.tone(62, 38, .16, .55); this.tone(56, 34, .2, .4, 'sine', .22); }, 1150);
      if (!need && this.beat) { clearInterval(this.beat); this.beat = 0; }
    }
  };

  /* ---------- Dessin de la pièce ---------- */
  let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const NS = 'http://www.w3.org/2000/svg';
  function fur(cx, cy, rx, ry, n, amp) {
    let p = '';
    for (let i = 0; i < n; i++) {
      const a = i / n * 6.283, b = (i + .5) / n * 6.283, k = 1 + amp * (.6 + rnd() * .8);
      p += (i ? 'L' : 'M') + (cx + rx * Math.cos(a)).toFixed(1) + ' ' + (cy + ry * Math.sin(a)).toFixed(1) + 'L' + (cx + rx * k * Math.cos(b)).toFixed(1) + ' ' + (cy + ry * k * Math.sin(b)).toFixed(1);
    }
    return p + 'Z';
  }
  // La Mite, dans le même cadre que les têtes des joueurs
  function moth(clip = 'w') {
    seed = 7;
    const wing = 'M300 262C236 226 150 232 100 296C56 356 28 440 14 524L300 524Z';
    let hatch = '', comb = '', ruff = '';
    for (let i = 0; i < 74; i++) {
      const a = 1.62 + i / 74 * 1.42, r = 95 + rnd() * 150, l = 24 + rnd() * 95;
      hatch += `M${(290 + r * Math.cos(a)).toFixed(0)} ${(262 + r * Math.sin(a)).toFixed(0)}L${(290 + (r + l) * Math.cos(a)).toFixed(0)} ${(262 + (r + l) * Math.sin(a)).toFixed(0)}`;
    }
    const B = (t, a, b, c) => (1 - t) ** 2 * a + 2 * t * (1 - t) * b + t * t * c;
    for (let i = 1; i < 23; i++) {
      const t = i / 23, x = B(t, 272, 214, 128), y = B(t, 142, 40, 34), dx = B(Math.min(1, t + .02), 272, 214, 128) - x, dy = B(Math.min(1, t + .02), 142, 40, 34) - y;
      const n = Math.hypot(dx, dy), l = 32 * Math.sin(Math.PI * Math.min(1, t * .86 + .1)), ux = dx / n, uy = dy / n;
      comb += `M${(x - uy * l + ux * 9).toFixed(1)} ${(y + ux * l + uy * 9).toFixed(1)}L${x.toFixed(1)} ${y.toFixed(1)}L${(x + uy * l + ux * 9).toFixed(1)} ${(y - ux * l + uy * 9).toFixed(1)}`;
    }
    for (let i = 0; i < 46; i++) {
      const a = i / 46 * 6.283, r = .5 + rnd() * .22;
      ruff += `M${(300 + 118 * r * Math.cos(a)).toFixed(0)} ${(306 + 58 * r * Math.sin(a)).toFixed(0)}L${(300 + 118 * (r + .36) * Math.cos(a)).toFixed(0)} ${(306 + 58 * (r + .36) * Math.sin(a)).toFixed(0)}`;
    }
    const side = `<path d="${wing}" fill="#170506"/><path d="${hatch}" stroke="#7a1d1b" stroke-width="3.4" stroke-linecap="round" clip-path="url(#${clip})"/>
      <path d="M100 296C56 356 28 440 14 524" fill="none" stroke="#f0e4cb" stroke-width="5" stroke-dasharray="26 7 9 7"/>
      <ellipse cx="124" cy="404" rx="45" ry="52" fill="#f0e4cb"/><ellipse cx="124" cy="404" rx="35" ry="42" fill="#170506"/><ellipse cx="124" cy="406" rx="22" ry="28" fill="#c4301f"/><ellipse cx="124" cy="408" rx="9" ry="14" fill="#170506"/>
      <path d="M206 330C150 372 150 446 196 500" fill="none" stroke="#0d0203" stroke-width="17" stroke-linecap="round"/>
      <path d="M196 498l-34 20M196 498l-14 24M198 498l10 24M200 496l28 20" stroke="#0d0203" stroke-width="8" stroke-linecap="round"/>`;
    const ant = `<path d="M272 142Q214 40 128 34" fill="none" stroke="#f0e4cb" stroke-width="6" stroke-linecap="round"/><path d="${comb}" fill="none" stroke="#f0e4cb" stroke-width="3" stroke-linecap="round"/>`;
    const eye = `<ellipse cx="256" cy="200" rx="40" ry="47" fill="#f0e4cb"/><ellipse cx="256" cy="200" rx="34" ry="41" fill="#c4301f"/>
      <path d="M232 178Q256 160 280 178M225 194Q256 172 287 194M225 211Q256 190 287 211M232 227Q256 208 280 227" fill="none" stroke="#5c0f10" stroke-width="3.500"/><g class="mpup"><ellipse cx="256" cy="203" rx="12" ry="17" fill="#0d0203"/><ellipse cx="243" cy="181" rx="8" ry="10" fill="#fff6e0"/></g>`;
    const flip = s => s + `<g transform="matrix(-1 0 0 1 600 0)">${s}</g>`;
    return `<clipPath id="${clip}"><path d="${wing}"/></clipPath><g id="body">${flip(side)}
      <g class="ant" style="transform-origin:272px 142px">${ant}</g><g transform="matrix(-1 0 0 1 600 0)"><g class="ant r" style="transform-origin:272px 142px">${ant}</g></g>
      <path d="${fur(300, 306, 112, 54, 44, .3)}" fill="#f0e4cb"/><path d="${ruff}" stroke="#1a0607" stroke-width="3.500" stroke-linecap="round"/>
      <path d="${fur(300, 200, 82, 78, 40, .15)}" fill="#1a0607"/><path d="${fur(300, 158, 17, 27, 15, .34)}" fill="#f0e4cb"/>
      <path d="M300 246c2 30-24 36-24 16c0-15 20-15 20 0c0 8-10 9-10 1" fill="none" stroke="#f0e4cb" stroke-width="4.500" stroke-linecap="round"/></g><g>${flip(eye)}</g>`;
  }
  const BULB = `<svg viewBox="0 0 40 62" aria-hidden="true"><g class="on"><path d="M13 13C13 24 3 28 3 42a17 17 0 0 0 34 0C37 28 27 24 27 13Z" fill="#fff3d6"/><path d="M17 14l-3 22 4 8 2-8 2 8 4-8-3-22" fill="none" stroke="#c4301f" stroke-width="2.200"/></g>
    <g class="off"><path d="M13 13C13 20 9 23 5 30l7 3 3-7 5 10 4-9 5 6 6-4C31 23 27 20 27 13Z" fill="#6e4a42"/><path d="M17 14l-2 16M23 14l3 12" stroke="#1a0607" stroke-width="2"/></g>
    <g class="nuit"><path d="M13 13C13 24 3 28 3 42a17 17 0 0 0 34 0C37 28 27 24 27 13Z" fill="#3a1112" stroke="#8d6f5b" stroke-width="2"/><path d="M17 14l-3 22 4 8 2-8 2 8 4-8-3-22" fill="none" stroke="#8d6f5b" stroke-width="1.6"/><path d="M9 38q2-5 5-7" fill="none" stroke="#c9ab90" stroke-width="2" stroke-linecap="round"/></g>
    <rect x="12" y="0" width="16" height="14" rx="2" fill="#1a0607"/><path d="M12 5h16M12 9.500h16" stroke="#8d6f5b" stroke-width="1.600"/></svg>`;
  const bulbEl = () => { const b = document.createElement('span'); b.className = 'bulb'; b.innerHTML = BULB; return b; };
  // La tête assise en face pendant la partie
  let vis = '';
  function visage(f) { const k = f.cr + f.co; if (k === vis) return; vis = k; $('mothIn').innerHTML = f.cr === 'mite' ? moth() : `<g id="body" class="corps"><g transform="translate(33 58) scale(.89)">${Creatures.dessin(f.cr, f.co, 'capeA')}</g></g>`; }
  const POSE = { 3: [[16, 36], [50, 4], [84, 38]], 5: [[9, 40], [26, 24], [50, 4], [74, 27], [91, 37]], 7: [[6, 44], [18, 28], [33, 12], [50, 4], [67, 13], [82, 30], [94, 42]] };
  function pendre(n) {
    if ($('hang').children.length === n) return;
    $('hang').replaceChildren(...POSE[n].map(([x, l]) => { const h = document.createElement('div'); h.className = 'hb'; h.style.left = x + '%'; h.style.setProperty('--l', l + '%'); h.append(bulbEl()); return h; }));
    $('mybulbs').replaceChildren(...Array.from({ length: n }, bulbEl));
  }
  const HAUT = { 3: [11, 6, 13], 5: [15, 8, 4, 9, 14], 7: [16, 10, 6, 3, 7, 11, 15] };
  function decor() {
    [[84, 44], [13, 60], [20, 26], [70, 14], [92, 66], [5, 36], [33, 48], [77, 62], [62, 34], [26, 74], [88, 22], [40, 18], [8, 80], [68, 78]].forEach(([x, y], i) => {
      const e = document.createElement('i'); e.style.cssText = `left:${x}%;top:${y}%;--r:${(rnd() * 24 - 12).toFixed(0)}deg;--s:${(.6 + rnd() * .75).toFixed(2)};animation-delay:-${(i * 1.37 % 5).toFixed(1)}s`; $('eyes').append(e);
    });
    // Le fond de l'antichambre : la porte du fond, entrouverte sur le noir
    const O = '#f0e4cb', N = '#170506';
    const cadre = (x, y, w, h, k, d = O) => `<g transform="translate(${x} ${y})"><rect width="${w}" height="${h}" fill="${N}"/><rect x="7" y="7" width="${w - 14}" height="${h - 14}" fill="#5e1214" stroke="${O}" stroke-width="2.5"/><g transform="translate(${w / 2} ${h / 2}) scale(${w / 86})"><path d="M0-6C-10-26-34-24-32-8C-31 4-14 6-3 2C-18 6-24 18-14 24C-6 28 0 14 0 4C0 14 6 28 14 24C24 18 18 6 3 2C14 6 31 4 32-8C34-24 10-26 0-6Z" fill="${k}"/><circle cx="-19" cy="-9" r="4.5" fill="${d}"/><circle cx="19" cy="-9" r="4.5" fill="${d}"/><path d="M0-10V18M0-10Q-4-22-11-25M0-10Q4-22 11-25" stroke="${N}" stroke-width="4" stroke-linecap="round" fill="none"/></g></g>`;
    $('fond').innerHTML = `<rect y="566" width="1600" height="134" fill="#3a0c0e"/><path d="M0 566h1600" stroke="#1a0607" stroke-width="8"/>
      <rect x="694" y="214" width="212" height="360" fill="${N}"/><rect x="708" y="228" width="184" height="346" fill="#090102"/><path d="M708 228l72 30v336l-72-20z" fill="#7c181a"/><path d="M720 256l48 20v116l-48-13zM720 402l48 13v138l-48-15z" fill="#5e1214"/><circle cx="770" cy="414" r="8" fill="${O}"/>
      <g class="oeil"><ellipse cx="824" cy="366" rx="11" ry="13" fill="#e2432f"/><ellipse cx="862" cy="366" rx="11" ry="13" fill="#e2432f"/><ellipse cx="824" cy="367" rx="4" ry="7" fill="#ffe9c4"/><ellipse cx="862" cy="367" rx="4" ry="7" fill="#ffe9c4"/></g>
      <circle cx="800" cy="152" r="50" fill="${N}"/><circle cx="800" cy="152" r="42" fill="none" stroke="${O}" stroke-width="3" stroke-dasharray="2 10" stroke-linecap="round"/><text x="800" y="170" text-anchor="middle" font-family="Grenze Gotisch,serif" font-weight="800" font-size="54" fill="${O}">21</text>
      ${cadre(572, 232, 86, 104, '#c4301f')}${cadre(942, 232, 86, 104, O, '#c4301f')}${cadre(582, 366, 66, 80, O, '#c4301f')}${cadre(952, 366, 66, 80, '#c4301f')}`;
  }
  /* ---------- Humeurs et réactions ---------- */
  const GESTES = [['Rire', 'M4 14a11 9 0 0 0 22 0zM6 9q2-4 5 0M19 9q2-4 5 0', 1, ['Ha ha !', 'Trop facile.', 'Merci pour la lumière.']], ['Râler', 'M5 7l6 3M25 7l-6 3M9 13v.1M21 13v.1M8 23q7-7 14 0', 2, ['Grrr.', 'Tss.', 'Tu vas voir.']], ['Avoir peur', 'M9 8a3 3 0 1 0 .1 0M21 8a3 3 0 1 0 .1 0M10 23q2-4 5 0q3 4 5 0', 3, ['Oh non.', 'Il y a quelqu’un derrière toi.', 'J’ai entendu un truc.']], ['Faire un clin d’œil', 'M6 10h7M21 8a2.500 2.500 0 1 0 .1 0M8 18q7 7 14 0', 4, ['Fais-moi confiance.', 'Je dis rien.', 'Pioche, vas-y.']], ['Pleurer', 'M6 8l6-2M24 8l-6-2M9 13v.1M21 13v.1M22 16q-3 5 0 6q3-1 0-6M10 23q5-5 9 0', 5, ['Snif.', 'Ma lumière…', 'C’est pas juste.']], ['Toquer', 'M8 24V12a2.500 2.500 0 0 1 5 0V7a2.500 2.500 0 0 1 5 0v3a2.500 2.500 0 0 1 5 0v8q0 6-6 6zM3 6l3 3M8 2v4M3 12h3', 0, ['Toc toc.', 'Tu dors ?', 'Alors ?']]];
  let monGeste = [0, 0, 0]; const vuGeste = new Map(), humT = {};
  function humeur(cible, h, ms = 2600) { // cible : 's0', 's1' (salon) ou 'stage' (partie)
    const el = $(cible); if (!el) return; for (let i = 0; i < 6; i++) el.classList.toggle('h' + i, i === h); clearTimeout(humT[cible]); if (h) humT[cible] = setTimeout(() => humeur(cible, 0), ms);
  }
  function montre(id, [, g, l], mien) {
    const G = GESTES[g]; if (!G) return; const txt = G[3][l] || G[3][0]; snd.toc.call(g === 5 ? snd : { tone() { }, noise() { } }); if (g !== 5) snd.tone([520, 150, 700, 640, 300][g], [780, 90, 420, 820, 190][g], .22, .12, 'triangle');
    if (phase === 'salon') { const s = mien ? 0 : 1, b = $('b' + s); humeur('s' + s, G[2]); b.textContent = txt; b.classList.add('show'); clearTimeout(humT['b' + s]); humT['b' + s] = setTimeout(() => b.classList.remove('show'), 2600); }
    else if (!mien) { humeur('stage', G[2]); bulle(txt); } else dernierMot('Toi : « ' + txt + ' »');
  }
  function reagir(g) { if (Date.now() - (reagir.t || 0) < 700) return; reagir.t = Date.now(); monGeste = [monGeste[0] + 1, g, Math.random() * 3 | 0]; montre('moi', monGeste, true); Reseau.dis({ hu: monGeste }, 1); if (contreBot() && Math.random() < .6) setTimeout(() => contreBot() && speak(LINES.rep), 900); }
  const boutonsGestes = () => GESTES.map(([n, d], i) => { const b = document.createElement('button'); b.type = 'button'; b.title = n + ' (' + (i + 1) + ')'; b.setAttribute('aria-label', n); b.innerHTML = `<svg viewBox="0 0 30 30"><path d="${d}"/></svg>`; b.onclick = () => { reagir(i); }; return b; });
  const dernierMot = t => { $('last').textContent = t; };

  /* ---------- Petits morceaux d'interface ---------- */
  const ICON = {
    surtension: 'M13 2 5 14h6l-1 8 9-13h-7z', orage: 'M7 13a4 4 0 0 1 0-8 5 5 0 0 1 9.500 0A4 4 0 0 1 18 13M12 10l-3 6h5l-2 6', fusible: 'M1 12h5M18 12h5M6 7h12v10H6zM9 12c1-3 2-3 3 0s2 3 3 0',
    torche: 'M2 9h8l4-3v12l-4-3H2zM18 8l3-2M18 12h4M18 16l3 2', pince: 'M7 2C4 7 6 10 12 12l3 10M17 2c3 5 1 8-5 10L9 22', regret: 'M9 4 4 9l5 5M4 9h10a5.500 5.500 0 0 1 0 11H9',
    echange: 'M4 8h15l-4-4M20 16H5l4 4', main: 'M12 3l2.600 5.800 6.400.700-4.800 4.200 1.400 6.300L12 16.800 6.400 20l1.400-6.300L3 9.500l6.400-.700z', poison: 'M4 11h16v10H4zM3 7h18v4H3zM12 7v14M12 7C6 7 7 2 9.500 2 12 2 12 5 12 7c0-2 0-5 2.500-5S18 7 12 7',
    coupure: 'M3 3l18 18M10 3.500A6 6 0 0 1 18 9c0 1.500-.500 2.500-1.300 3.500M7 7c-1.500 3 0 5 1.500 6.500V16h6M10 20h4', baillon: 'M3 12c4-6 14-6 18 0-4 6-14 6-18 0zM8 8l8 8M16 8l-8 8', pile: 'M3 8h15v8H3zM21 11v2M7 12h6M10 9.500v5'
  };
  function icon(k) {
    if (SP[k].goal) { const i = document.createElement('i'); i.textContent = SP[k].goal; return i; }
    const s = document.createElementNS(NS, 'svg'), p = document.createElementNS(NS, 'path'); s.setAttribute('viewBox', '0 0 24 24'); p.setAttribute('d', ICON[k]); s.append(p); return s;
  }
  // Bâtons de comptage gravés sous le chiffre
  function tally(n) {
    let d = '', x = 2;
    for (let i = 1; i <= n; i++) { if (i % 5) { d += `M${x} 1v12`; x += 5; } else { d += `M${x - 22} 11L${x - 1} 3`; x += 4; } }
    return `<svg class="tally" viewBox="0 0 ${Math.max(x, 26)} 14"><path d="${d}" stroke="#b3261d" stroke-width="2.200" stroke-linecap="round" fill="none"/></svg><svg class="wing" viewBox="0 0 40 60"><ellipse cx="20" cy="30" rx="17" ry="24" fill="#f0e4cb"/><ellipse cx="20" cy="30" rx="12" ry="18" fill="#170506"/><ellipse cx="20" cy="31" rx="7" ry="11" fill="#c4301f"/></svg>`;
  }
  function hand(el, list) {
    const old = new Map([...el.children].map(c => [c.dataset.k, c]));
    const now = list.map(c => {
      let d = old.get(c.key);
      const fresh = !d;
      if (fresh) { d = document.createElement('div'); d.dataset.k = c.key; d.setAttribute('role', 'img'); }
      const was = d.classList.contains('back') || d.classList.contains('flip');
      if (d.dataset.n !== String(c.n)) { d.dataset.n = c.n; d.innerHTML = '<b></b>' + tally(c.n); d.firstChild.textContent = c.n || ''; }
      d.className = 'card' + (c.n ? '' : ' back') + (c.own ? ' own' : '') + (c.win ? ' win' : '') + (!fresh && was && c.n ? ' flip' : '');
      let em = d.querySelector('em');
      if (c.tag && !em) { em = document.createElement('em'); d.append(em); }
      if (em) c.tag ? em.textContent = c.tag : em.remove();
      d.setAttribute('aria-label', c.n ? 'Carte ' + c.n + (c.tag ? ', ' + c.tag : '') : 'Carte cachée');
      return d;
    });
    [...el.children].forEach(c => now.includes(c) || c.remove());
    now.forEach((d, i) => { if (el.children[i] !== d) el.insertBefore(d, el.children[i] || null); });
  }
  function bulbs(list, n, risk) {
    let k = 0, heal = 0;
    list.forEach((b, i) => {
      const on = i < n, was = !b.classList.contains('out');
      if (was && !on) { b.classList.add('pop'); snd.pop(k++ * .22); setTimeout(() => b.classList.remove('pop'), 500); }
      if (!was && on) heal = 1;
      b.classList.toggle('out', !on); b.classList.toggle('risk', on && i >= n - risk);
    });
    if (heal && actif()) snd.light();
    return k;
  }
  const kick = (el, c, ms) => { el.classList.remove(c); void el.offsetWidth; el.classList.add(c); setTimeout(() => el.classList.remove(c), ms); };
  let sayT = 0;
  function bulle(t) {
    $('bubble').textContent = t; $('bubble').classList.add('show');
    clearTimeout(sayT); sayT = setTimeout(() => $('bubble').classList.remove('show'), 3400);
  }
  const speak = list => { if (contreBot()) bulle(list[Math.random() * list.length | 0]); };
  const LINES = {
    start: ['Assieds-toi. Ne touche pas aux ampoules.', 'Encore quelqu’un qui sent la lumière.', 'Tu es en retard. On a déjà commencé à éteindre.'],
    draw: ['Encore une.', 'Celle-ci est tiède.', 'Mmh.'], stay: ['Je suis bien, là.', 'À toi.', 'Je reste. Je regarde.'],
    special: ['Oups.', 'Tu vas détester celle-là.', 'Je la gardais pour toi.'], hitMe: ['Tss. J’y voyais encore.', 'Tu me voles ma lumière.', 'Rends-la-moi.'],
    hitYou: ['Une de moins.', 'Tu entends ? Ils se rapprochent.', 'C’est mieux comme ça, non ?'], lastYou: ['Plus qu’une. Ne cligne pas.', 'Ils sont juste derrière toi.'], tie: ['Personne ? Alors on double.', 'La prochaine fera plus mal.'],
    win: ['Bonne nuit.'], lose: ['Non… pas le noir…'], rep: ['Tu crois que ça m’impressionne ?', 'Garde ta salive.', 'Mmh.', 'Joue.']
  };

  function show(id) { // 'lobby', 'game' ou 'over'
    for (const s of ['lobby', 'game', 'over']) $(s).hidden = s !== id; const g = id !== 'lobby'; $('opp').hidden = !g; $('bQuit').hidden = !g || role === 'temoin'; $('invite').hidden = g; $('reagir').hidden = !g || bot || role === 'temoin'; if (!g) $('round').textContent = '';
    $('app').classList.toggle('au-salon', !g); $('app').classList.toggle('partie', g); $('app').classList.toggle('temoin', g && role === 'temoin');
  }
  function light(mine, his, max) {
    $('app').style.setProperty('--ml', mine / max); $('app').style.setProperty('--ol', his / max);
    const open = Math.round(14 * (1 - mine / max) ** 1.5); [...$('eyes').children].forEach((e, i) => e.classList.toggle('open', i < open));
    $('stage').classList.toggle('gone', his === 0); snd.mood(mine);
  }

  /* ---------- Ce qui vient de se passer ---------- */
  function told(e) {
    const op = V.op.nm, [k, x] = String(e.x ?? '').split(':');
    if (e.t === 'draw') return e.me ? `Tu pioches un ${+e.x}.` : `${op} pioche un ${+e.x}.`;
    if (e.t === 'stay') return e.me ? 'Tu restes.' : `${op} reste.`;
    if (e.t === 'round') return e.me ? 'Nouvelle manche. Tu commences.' : `Nouvelle manche. ${op} commence.`;
    if (e.t === 'sp' && Object.hasOwn(SP, k)) {
      const n = +x, who = e.me ? `Tu joues ${SP[k].n}` : `${op} joue ${SP[k].n}`;
      if (k === 'pince' || k === 'regret') return `${who} : le ${n} retourne dans la pioche.`;
      if (k === 'main') return `${who} : un ${n}.`;
      if (k === 'poison') return `${who} : ${e.me ? op + ' reçoit' : 'tu reçois'} un ${n}.`;
      if (k === 'coupure' && Object.hasOwn(SP, x)) return `${who} : ${SP[x].n} est retirée.`;
      return who + '.';
    }
    return '';
  }
  function flash(e) {
    const k = String(e.x).split(':')[0]; if (!Object.hasOwn(SP, k)) return;
    $('fWho').textContent = e.me ? 'Tu joues' : V.op.nm + ' joue'; $('fName').textContent = SP[k].n;
    const full = told(e), cut = full.indexOf(' : ');
    $('fText').textContent = cut > 0 ? full[cut + 3].toUpperCase() + full.slice(cut + 4) : HIS[k] && !e.me ? HIS[k] : SP[k].d;
    $('flash').classList.toggle('his', !e.me); kick($('flash'), 'show', 2100); snd.special();
  }
  // Même effet, raconté du côté de celui qui le subit
  const HIS = {
    surtension: 'Tu perdras 1 ampoule de plus si tu perds la manche.', fusible: 'Une défaite lui coûtera 1 ampoule de moins.', torche: 'Ta carte cachée est démasquée.',
    baillon: 'Tu ne peux plus jouer de carte spéciale pendant cette manche.', pile: 'Une ampoule se rallume en face.'
  };
  function events() {
    if (V.gid !== gid) { gid = V.gid; lastEv = Math.max(0, ...V.ev.map(e => e.i)) - 1; waiting = 0; rev = { key: '', step: 0 }; $('stage').classList.remove('lean'); }
    for (const e of V.ev) if (e.i > lastEv) {
      lastEv = e.i;
      const t = told(e); if (t) $('last').textContent = t;
      if (e.t === 'draw') { snd.card(); if (!e.me && Math.random() < .3) speak(LINES.draw); }
      if (e.t === 'stay') { snd.knock(); if (!e.me && Math.random() < .3) speak(LINES.stay); }
      if (e.t === 'sp') { flash(e); if (!e.me && Math.random() < .5) speak(LINES.special); }
      if (e.t === 'round') { snd.card(); if (V.round === 1) speak(LINES.start); humeur('stage', 0); }
    }
  }

  /* ---------- Affichage de la partie ---------- */
  function render() {
    if (!V) return;
    visage(face); pendre(V.opt.b); events();
    const v = V, R = v.res, me = v.me, op = v.op, max = v.opt.b, tm = v.tm;
    if (v.phase === 'reveal') {
      const key = v.gid + v.round;
      if (rev.key !== key) {
        rev = { key, step: 0 };
        const go = (ms, step, f) => after(ms, () => { if (rev.key === key && V) { rev.step = step; render(); f && f(); } });
        go(800, 1, () => snd.flip());
        go(1900, 2, () => {
          const w = V.res.w;
          if (w < 0) kick($('stage'), 'blackout', 900); if (w > 0) kick($('stage'), 'hit', 500);
          $('stage').classList.toggle('lean', w < 0); if (!bot && w) humeur('stage', w > 0 ? (V.op.bulbs < 2 ? 3 : 2) : 1, 3000);
          speak(V.res.end ? (w > 0 ? LINES.lose : LINES.win) : w > 0 ? LINES.hitMe : w < 0 ? (V.me.bulbs === 1 ? LINES.lastYou : LINES.hitYou) : LINES.tie);
        });
        go(3300, 3, () => { if (V.res.end) { snd.end(V.res.w > 0 || V.tm); noter(V.res.w > 0); if (!bot) humeur('stage', V.res.w > 0 ? 5 : 1, 9000); } });
      }
    } else rev = { key: '', step: 0 };
    const step = v.phase === 'reveal' ? rev.step : 0, shown = step > 0;

    show(step === 3 && R.end ? 'over' : 'game');
    $('round').textContent = 'Manche ' + v.round;
    const mb = R && step < 2 ? R.b[0] : me.bulbs, ob = R && step < 2 ? R.b[1] : op.bulbs, play = v.phase === 'play';
    bulbs([...$('mybulbs').children], mb, play ? me.stake : 0);
    bulbs([...document.querySelectorAll('#hang .bulb')], ob, play ? op.stake : 0);
    light(mb, ob, max);

    hand($('opHand'), op.cards.map(c => ({ key: v.gid + v.round + (c.h ? 'o' : 'c' + c.n), n: v.phase === 'reveal' && !shown && c.h && !op.seen ? 0 : c.n, tag: c.h && c.n && play ? 'vue' : '', win: step > 1 && R.w < 0 })));
    hand($('myHand'), me.cards.map(c => ({ key: v.gid + v.round + (c.h ? 'm' : 'c' + c.n), n: c.n, own: c.h, tag: c.h && !shown && !tm ? (me.seen ? 'démasquée' : 'cachée') : '', win: step > 1 && R.w > 0 })));

    const mt = E.total(me), ot = op.cards.reduce((s, c) => s + (c.h && !shown && !op.seen ? 0 : c.n), 0);
    $('opName').textContent = op.nm;
    $('opTotal').textContent = shown || op.seen ? ot : ot + ' + ?';
    $('opInfo').textContent = !v.opt.sp ? `risque ${op.stake}` : `${op.sp} spéciale${op.sp > 1 ? 's' : ''}${op.gag ? ', bâillon' : ''} · risque ${op.stake}`;
    $('myName').textContent = tm ? me.nm : 'Ton total'; $('myTotal').textContent = tm && !shown ? mt + ' + ?' : mt; $('myTotal').classList.toggle('over', mt > v.goal);
    $('risk').textContent = tm ? 'risque ' + me.stake : me.stake ? 'Tu risques ' + me.stake : 'Aucun risque';
    $('goalN').textContent = v.goal; $('goal').classList.toggle('alt', v.goal !== 21);
    $('deck').textContent = v.deck + (v.deck > 1 ? ' cartes à piocher' : ' carte à piocher');
    $('fx').replaceChildren(...v.fx.map(f => { const s = document.createElement('span'); s.textContent = SP[f.k].n; s.className = f.me ? '' : 'his'; s.title = (f.me ? 'Posée par toi' : 'Posée par ' + op.nm) + '. ' + SP[f.k].d; return s; }));

    const busy = waiting > v.ack && role === 'invite', can = v.mine && !busy;
    $('spec').hidden = !v.opt.sp;
    const spec = $('spec'), sig = me.sp.join() + '|' + can + '|' + me.sp.map(k => E.why(v, k)).join();
    if (spec.dataset.sig !== sig) {
      const at = [...spec.children].indexOf(document.activeElement);
      spec.dataset.sig = sig;
      spec.replaceChildren(...me.sp.map(k => {
        const b = document.createElement('button'), t = document.createElement('b'), s = document.createElement('span'), no = E.why(v, k);
        b.className = 'sp'; b.type = 'button'; t.textContent = SP[k].n; s.textContent = can && no ? no + '.' : SP[k].d; b.disabled = !can || !!no;
        b.append(icon(k), t, s); b.onclick = () => doAct('sp', k); return b;
      }));
      if (!me.sp.length) { const p = document.createElement('small'); p.textContent = 'Tu n’as plus de carte spéciale. Tu en recevras une à la prochaine manche.'; spec.append(p); }
      if (at >= 0) (spec.children[Math.min(at, spec.children.length - 1)] || $('stay')).focus();
    }

    $('draw').hidden = $('stay').hidden = !play; $('next').hidden = !(step === 3 && !R.end);
    $('draw').disabled = !can || !E.canDraw(v); $('stay').disabled = !can;
    $('next').disabled = $('again').disabled = me.ready || busy;
    let m;
    if (tm && play) m = `À ${v.tour ? op.nm : me.nm} de jouer.`;
    else if (play) m = !v.mine ? op.nm + ' réfléchit…' : !v.deck ? 'La pioche est vide : reste, ou joue une carte spéciale.' : mt > v.goal ? `Tu dépasses ${v.goal} : tu ne peux plus piocher.` : v.stays ? 'En face, on reste. Si tu restes aussi, on retourne les cartes.' : 'À toi : pioche, reste ou joue une carte spéciale.';
    else if (step === 0) m = 'On retourne les cartes…';
    else if (step === 1) m = `${mt} contre ${ot}.`;
    else if (tm) m = R.w ? `${R.w > 0 ? op.nm : me.nm} perd ${plural(R.loss)}.` : `Égalité, ${mt} partout.`;
    else {
      m = R.w === 0 ? `Égalité, ${mt} partout. La prochaine manche coûte plus cher.` : R.w > 0 ? `Manche gagnée ! ${op.nm} perd ${plural(R.loss)}.` : `Manche perdue. Tu perds ${plural(R.loss)}.`;
      if (R.heal) m += R.w > 0 ? ` Pile ${R.goal} : tu en rallumes une.` : ` Pile ${R.goal} : une se rallume en face.`;
      if (me.ready) m += ` On attend ${op.nm}…`;
    }
    if ($('msg').textContent !== m) $('msg').textContent = m;
    if (!play && step > 0) $('last').textContent = `Objectif ${R.goal} : ${tm ? me.nm : 'toi'} ${R.t[0]}, ${op.nm} ${R.t[1]}.`;
    if (R && R.end && tm) { $('overT').textContent = `${R.w > 0 ? me.nm : op.nm} gagne`; $('overP').textContent = `En ${v.round} manches. Ils décident s’ils remettent ça.`; $('again').hidden = true; }
    else if (R && R.end) {
      $('again').hidden = false; $('overT').textContent = R.w > 0 ? 'Il fait noir en face' : 'Il fait noir';
      $('overP').textContent = (R.w > 0 ? `${op.nm} n'a plus d'ampoule. Tu te lèves et tu sors, ta lumière à la main.` : 'Ta dernière ampoule vient d’éclater. Quelque chose tire ta chaise en arrière.') + ` Partie terminée en ${v.round} manches.` + (me.ready ? ` On attend ${op.nm}…` : '');
    }
    $('away').hidden = !(away && !bot); chrono();
    if (away) $('awayMsg').textContent = `${op.nm} n’est plus à la table. La partie reprend toute seule à son retour.`;
  }

  /* ---------- Actions de jeu ---------- */
  function push() { // chez l'hôte, après chaque changement de la partie
    V = E.view(S, 0); annonce(1); save(); render();
    clearTimeout(botTimer);
    if (contreBot() && V.phase === 'play' && !V.mine) {
      const slow = V.ev.length && V.ev[V.ev.length - 1].t === 'sp' ? 1500 : 0;
      botTimer = setTimeout(() => { if (!contreBot() || !S) return; const m = E.bot(E.view(S, 1), level); E.act(S, 1, m.a, m.x) || E.act(S, 1, 'stay'); push(); }, 1000 + slow + Math.random() * 900);
    }
  }
  let act = null;
  function doAct(a, x) {
    if (!V || role === 'temoin') return;
    if (role === 'invite') {
      if (a !== 'salon' && waiting > V.ack) return;
      waiting = actN = Math.max(actN, V.ack) + 1; act = { g: V.gid, n: actN, a, x: x || '' }; annonce(1); render(); return;
    }
    if (!S || !E.act(S, 0, a, x)) return;
    if (bot && a === 'ready') E.act(S, 1, 'ready');
    push();
  }
  // Le temps de jeu : une barre qui fond au-dessus de la table. C'est l'hôte qui fait respecter la limite.
  function chrono() {
    const b = $('tps'), lim = V && V.phase === 'play' && V.opt.t ? V.opt.t * 1000 : 0; if (!lim || !actif()) { b.style.transform = 'scaleX(0)'; return; }
    const k = V.gid + V.round + V.tour, n = Date.now(); if (tour.k !== k) tour = { k, t: n, s: 9 }; if (away) tour.t += n - (chrono.d || n); chrono.d = n;
    const r = lim - (n - tour.t), s = Math.ceil(r / 1000); b.style.transform = `scaleX(${Math.max(0, r / lim)})`; b.classList.toggle('vite', r < 6000);
    if (V.mine && s < tour.s && s < 6 && s > 0) { tour.s = s; snd.tic(); }
    if (role === 'hote' && S && S.phase === 'play' && !(bot && S.turn) && r < (S.turn ? -1300 : 0)) { E.act(S, S.turn, 'stay'); push(); }
  }

  /* ---------- Le score de la soirée ---------- */
  const soiree = () => { const s = local.get('soiree', null); return s && s.vs && Date.now() - s.d < 36e6 ? s : { d: Date.now(), vs: {}, g: '' }; };
  function noter(gagne) { if (V.tm) return; const s = soiree(), n = bot ? 'La Mite' : V.op.nm; if (s.g === V.gid) return; const c = s.vs[n] ||= [0, 0]; c[gagne ? 0 : 1]++; s.g = V.gid; s.d = Date.now(); local.set('soiree', s); }
  const batons = n => !n ? '0' : n > 20 ? String(n) : tally(n).split('</svg>')[0] + '</svg>';

  /* ---------- L'antichambre ---------- */
  let pseudo = local.get('pseudo', ''); const monNom = () => String(pseudo).trim() ? clean(pseudo) : Creatures.nom(moi.cr), LA_MITE = { nm: 'La Mite', cr: 'mite', co: 0 };
  const fiche = q => { const p = q?.presence; return p ? { nm: clean(p.nm), cr: Creatures.a(p.cr) ? p.cr : 'chat', co: Math.max(0, Math.min(5, p.co | 0)), pr: p.pr | 0 } : null; };
  const attaches = i => Reseau.pairs().filter(q => q.presence.h === i).sort((a, b) => Reseau.avant(a.presence, b.presence) ? -1 : 1);
  const assis = () => role === 'hote' ? invite : Reseau.un(chef)?.presence.as || null, tours = () => role === 'hote' ? ln : Reseau.un(chef)?.presence.ln | 0;
  const temoins = () => { const c = role === 'hote' ? Reseau.id : chef, a = assis(); return attaches(c).filter(q => q.presence.id !== a); };
  function annonce(vite) {
    const h = role === 'hote', jeu = h && actif() && S && !bot;
    Reseau.dis({ nm: monNom(), cr: moi.cr, co: moi.co, hu: monGeste, op: opt, h: h ? null : chef, ph: phase, bt: h && actif() && bot ? 1 : 0, as: h ? invite : null, ln: h ? ln : null, pr: pret, cd: h && cdT ? ln : null, v: jeu ? E.view(S, 1) : null, w: jeu && temoins().length ? E.view(S, 0, true) : null, act: role === 'invite' ? act : null }, vite);
  }
  function poser(el, html, k = html) { if (el.dataset.k === k) return false; el.dataset.k = k; el.innerHTML = html; return true; }
  function siege(i, f, allume) {
    const el = $('s' + i), k = f ? f.cr + f.co : 'vide', t = el.querySelector('.tete'), g = el.querySelector('.guirlande'), vide = !f;
    if (t.dataset.k !== k) {
      const avant = t.dataset.k; t.dataset.k = k;
      t.innerHTML = vide ? `<svg viewBox="0 -20 600 540" preserveAspectRatio="xMidYMax meet"><path d="M196 520V250q0-96 104-96t104 96v270h-24V384H220v136z" fill="#170506"/><path d="M222 362V256q0-74 78-74t78 74v106z" fill="#3a0c0e"/><path d="M246 352V262q0-52 54-52t54 52v90z" fill="none" stroke="#7a1d1b" stroke-width="5" stroke-dasharray="4 13" stroke-linecap="round"/></svg>`
        : `<svg viewBox="0 -20 600 540" preserveAspectRatio="xMidYMax meet"><g class="corps">${f.cr === 'mite' ? '<path d="M14 520H586V800H14Z" fill="#170506"/>' + moth('ail' + i) : Creatures.dessin(f.cr, f.co, 'cape' + i)}</g></svg>`;
      if (avant && !vide && (avant === 'vide' || i)) kick(el, 'arrive', 520);
    }
    el.classList.toggle('vide', vide); if (el.classList.contains('pret') !== allume) { el.classList.toggle('pret', allume); if (allume) snd.light(); }
    const n = opt.b; if (g.children.length !== n) g.replaceChildren(...HAUT[n].map(h => { const b = bulbEl(); b.style.setProperty('--l', h + 'vh'); return b; })); [...g.children].forEach((b, j) => { b.classList.toggle('out', !allume); b.style.transitionDelay = j * .05 + 's'; });
  }
  const REG = [['b', 'Ampoules', ['3', '5', '7']], ['sp', 'Cartes spéciales', ['Sans', 'Normal', 'À gogo']], ['t', 'Temps par tour', ['Libre', '30 s', '15 s']], ['m', 'La mise monte', ['Doucement', 'Vite']]];
  function regle(k, v) { if (role === 'temoin' || opt[k] === v) return; opt = { ...opt, [k]: v, z: Date.now() }; local.set('reglages', opt); pret = 0; cdT = 0; if (role === 'hote') ln++; snd.card(); annonce(1); salon(); }
  function salon() {
    if (phase !== 'salon') return;
    const c = role === 'hote' ? null : Reseau.un(chef), tm = role === 'temoin', a = tm ? fiche(c) : { nm: monNom(), cr: moi.cr, co: moi.co, pr: pret }, b = role === 'hote' ? (invite ? fiche(Reseau.un(invite)) : bot ? LA_MITE : null) : tm ? fiche(Reseau.un(assis())) : fiche(c), n = tours();
    const p0 = !!a && a.pr === n && n > 0, p1 = !!b && (b === LA_MITE || (b.pr === n && n > 0)), part = cdT > 0;
    $('app').classList.toggle('compte', part); siege(0, a, p0 || part); siege(1, b, p1);
    const mien = !tm; for (const i of ['tPrec', 'tSuiv', 'coul']) $(i).hidden = !mien || part; $('pseudo').disabled = tm; { const w = tm && a ? a.nm : pseudo; if (document.activeElement !== $('pseudo') && $('pseudo').value !== w) $('pseudo').value = w; } $('pseudo').placeholder = tm ? '' : Creatures.nom(moi.cr);
    $('etat0').textContent = p0 ? 'Prêt' : tm ? 'Pas encore prêt' : 'C’est toi'; $('nom1').textContent = b ? b.nm : 'Chaise vide'; $('etat1').textContent = !b ? (Reseau.etat === 'ok' ? 'La porte est ouverte' : Reseau.etat === 'off' ? 'Hors ligne' : 'Connexion…') : b === LA_MITE ? 'Toujours prête' : p1 ? 'Prêt' : 'Pas encore prêt';
    const nm = b?.nm || 'Ton pote', humain = b && b !== LA_MITE, occupe = c && c.presence.bt;
    $('info').textContent = part ? 'C’est parti.' : Reseau.vieux() ? 'Quelqu’un a l’ancienne version : rechargez la page tous les deux.' : tm ? (b ? `${a.nm} et ${b.nm} s’installent. Tu regardes depuis le noir.` : 'On s’installe…') : occupe ? `${nm} finit sa partie contre La Mite.` : !b ? (Reseau.etat === 'off' ? 'Impossible de joindre les autres pour l’instant. La Mite, elle, est là.' : 'Personne en face. Invite un pote, ou appelle La Mite.') : !humain ? 'La Mite s’est assise. Choisis son humeur.' : p0 ? `On attend ${nm}.` : p1 ? `${nm} est prêt. Plus que toi.` : `${nm} est en face. Réglez la partie, puis allumez vos ampoules.`;
    const bt = $('pret'); bt.hidden = tm; bt.disabled = part; bt.textContent = b === LA_MITE ? 'Commencer' : p0 ? 'Attends, pas encore' : 'Je suis prêt'; bt.classList.toggle('non', p0 && b !== LA_MITE);
    const s = b && soiree().vs[b.nm]; poser($('ardoise'), s && !tm ? `<span>Ce soir : toi ${batons(s[0])}</span><span><i></i>${batons(s[1])}</span>` : '', s && !tm ? b.nm + s : ''); const nx = $('ardoise').querySelector('i'); if (nx) nx.replaceWith(b.nm + ' ');
    if (!$('reg').children.length) $('reg').innerHTML = REG.map(([k, t, l]) => `<div><span>${t}</span><div class="seg" role="group" aria-label="${t}">${l.map((x, i) => `<button type="button" data-k="${k}" data-v="${E.CHOIX[k][i]}">${x}</button>`).join('')}</div></div>`).join('');
    $('reg').querySelectorAll('button').forEach(q => { q.setAttribute('aria-pressed', opt[q.dataset.k] === +q.dataset.v); q.disabled = tm || part; });
    const F = $('face');
    if (tm) poser(F, '<p>La prochaine chaise libre est pour toi.</p>');
    else if (!b) { if (poser(F, `<div class="row">${Reseau.etat === 'off' ? '' : '<claude-share hidden><button class="full" type="button">Inviter un pote</button></claude-share>'}<button type="button" data-f="mite">Appeler La Mite</button></div>${Reseau.etat === 'off' ? '' : '<small>Dès que ton pote passe la porte de ce jeu, il s’assoit en face tout seul.</small>'}`)) F.querySelector('[data-f]').onclick = () => { bot = true; snd.toc(); salon(); save(); }; }
    else if (!humain) { if (poser(F, `<div class="seg" role="group" aria-label="Humeur de La Mite">${[['facile', 'Facile'], ['normal', 'Normal'], ['cruel', 'Cruel']].map(([k, t]) => `<button type="button" data-l="${k}">${t}</button>`).join('')}</div><button type="button" data-f="dehors">Renvoyer La Mite</button>`)) { F.querySelectorAll('[data-l]').forEach(q => { q.onclick = () => { level = q.dataset.l; local.set('niveau', level); salon(); }; }); F.querySelector('[data-f]').onclick = () => { bot = false; cdT = 0; salon(); save(); }; } F.querySelectorAll('[data-l]').forEach(q => q.setAttribute('aria-pressed', q.dataset.l === level)); }
    else if (poser(F, '<p style="text-align:center">Fais-lui un signe</p><div class="gestes"></div>')) F.querySelector('.gestes').append(...boutonsGestes());
    regards();
  }
  function regards() { const T = temoins(); poser($('temoins'), T.map(() => '<span><i></i><b></b></span>').join(''), T.map(q => q.presence.id + q.presence.nm).join()); $('temoins').querySelectorAll('b').forEach((e, i) => { e.textContent = clean(T[i]?.presence.nm); }); }

  /* ---------- Départ, retour ---------- */
  function vide() { timers.forEach(clearTimeout); timers = []; clearTimeout(botTimer); S = V = null; act = null; away = false; waiting = 0; gid = ''; cdT = 0; pret = 0; rev = { key: '', step: 0 }; $('away').hidden = true; $('bubble').classList.remove('show'); $('stage').classList.remove('lean', 'gone'); $('spec').dataset.sig = ''; $('bQuit').textContent = 'Quitter'; $('pgestes').hidden = true; $('tps').style.transform = 'scaleX(0)'; humeur('stage', 0); }
  function versSalon() { vide(); phase = 'salon'; if (role === 'hote') ln++; bot = false; light(1, 1, 1); snd.mood(9); show('lobby'); annonce(1); save(); salon(); }
  function commence() {
    const g = invite && Reseau.un(invite); cdT = 0; pret = 0; if (!bot && !g) return salon(); face = bot ? LA_MITE : fiche(g); phase = 'jeu'; tour.k = '';
    S = E.newGame([monNom(), face.nm], S, opt); push();
  }
  function entre(v) { const neuf = phase !== 'jeu'; if (neuf) { vide(); phase = 'jeu'; tour.k = ''; } const c = Reseau.un(chef); face = fiche(role === 'temoin' ? Reseau.un(assis()) : c) || face; V = v; if (neuf) annonce(1); save(); render(); regards(); }
  function save() { tab.set('partie', { phase, role, chef, invite, bot, S, ln, level, opt }); }
  function devenirHote() { const jeu = actif(); role = 'hote'; chef = null; invite = null; perdu = 0; if (jeu) versSalon(); else { pret = 0; annonce(1); save(); salon(); } }

  // Ce qui arrive des autres n'est jamais cru sur parole : on reconstruit une vue propre.
  function safe(v) {
    const num = (n, max = 99) => Math.max(0, Math.min(max, n | 0)), cards = a => a.slice(0, 11).map(c => ({ n: num(c.n, 11), h: num(c.h, 1) })), o = E.propre(v.opt), B = o.b;
    const who = p => ({ nm: clean(p.nm), bulbs: num(p.bulbs, B), cards: cards(p.cards), stake: num(p.stake), seen: !!p.seen, gag: !!p.gag, ready: !!p.ready });
    const R = v.res;
    return {
      opt: o, tm: num(v.tm, 1), tour: num(v.tour, 1), n: num(v.n, 1e9),
      gid: String(v.gid).slice(0, 12), ack: num(v.ack, 1e9), round: num(v.round), phase: v.phase === 'play' ? 'play' : 'reveal', mine: !!v.mine, goal: num(v.goal), deck: num(v.deck, 11), stays: num(v.stays, 2),
      me: { ...who(v.me), sp: v.me.sp.filter(k => Object.hasOwn(SP, k)).slice(0, 6) }, op: { ...who(v.op), sp: num(v.op.sp, 6) },
      fx: v.fx.filter(f => Object.hasOwn(SP, f.k)).map(f => ({ k: f.k, i: num(f.i, 1e9), me: !!f.me })),
      res: R ? { t: R.t.map(n => num(n)), b: R.b.map(n => num(n, B)), goal: num(R.goal), w: Math.sign(R.w | 0), loss: num(R.loss, B), heal: num(R.heal, 1), end: !!R.end } : null,
      ev: v.ev.slice(-10).map(e => ({ i: num(e.i, 1e9), t: String(e.t), me: !!e.me, x: typeof e.x === 'number' ? e.x : String(e.x ?? '').slice(0, 30) }))
    };
  }

  /* ---------- Qui est là, et qui s'assoit où ---------- */
  let perdu = 0, entendu = '';
  function tick() {
    const n = Date.now(), l = Reseau.pairs(), T = { t0: Reseau.t0, id: Reseau.id };
    for (const q of l) { const p = q.presence, h = p.hu; if (!Array.isArray(h)) continue; const a = vuGeste.get(p.id); vuGeste.set(p.id, h[0] | 0); if (a !== undefined && h[0] > a && (p.id === assis() || p.id === chef) && role !== 'temoin') montre(p.id, [h[0] | 0, h[1] | 0, h[2] | 0], false); }
    if (role === 'hote') {
      const o = l.filter(q => !q.presence.h && Reseau.avant(q.presence, T)).sort((a, b) => Reseau.avant(a.presence, b.presence) ? -1 : 1)[0], G = attaches(Reseau.id);
      if (phase === 'salon') {
        if (o) { if (!perdu) perdu = n; if (n - perdu > 400) { role = 'invite'; chef = o.presence.id; invite = null; bot = false; cdT = 0; pret = 0; perdu = 0; entendu = ''; snd.toc(); annonce(1); save(); return tick(); } } else perdu = 0;
        const g = G.find(q => q.presence.id === invite) || G[0], i = g?.presence.id || null;
        if (i !== invite) { if (i) { snd.toc(); bot = false; } invite = i; cdT = 0; annonce(1); save(); }
        if (g) { const z = g.presence.op; if (z && +z.z > opt.z) { opt = { ...E.propre(z), z: Math.min(n + 5000, +z.z) }; local.set('reglages', opt); ln++; pret = 0; cdT = 0; annonce(1); } const ok = pret === ln && g.presence.pr === ln; if (ok && !cdT) { cdT = n + 3000; annonce(1); } if (!ok && cdT) { cdT = 0; annonce(1); } }
      } else if (bot) { const q = G[0] || o; $('venu').hidden = !q; if (q) { const t = clean(q.presence.nm), e = $('venu').firstElementChild; if (e.textContent !== t + ' est là.') { e.textContent = t + ' est là.'; $('venu').lastElementChild.textContent = 'Jouer avec'; snd.toc(); } } }
      else if (S) {
        const g = l.find(q => q.presence.id === invite), a = g?.presence.act, la = !!g, etait = away; away = !la;
        if (la && fiche(g).cr + fiche(g).co !== face.cr + face.co) face = fiche(g);
        if (a && typeof a === 'object' && a.g === S.gid && a.n > S.ack) { S.ack = a.n | 0; if (a.a === 'salon') return versSalon(); E.act(S, 1, String(a.a), String(a.x)); push(); } else if (etait !== away) render();
        annonce(); regards();
      }
    } else {
      const c = l.find(q => q.presence.id === chef);
      if (!c) { perdu = perdu || n; if (phase === 'salon' && n - perdu > 3500) return devenirHote(); if (actif() && !away) { away = true; render(); } }
      else {
        const p = c.presence; perdu = 0; if (p.h && p.h !== Reseau.id) { chef = p.h; annonce(1); return; } if (p.h === Reseau.id) return devenirHote();
        const r = !p.as || p.as === Reseau.id ? 'invite' : 'temoin'; if (r !== role) { role = r; pret = 0; if (actif()) versSalon(); annonce(1); save(); }
        if (p.op && +p.op.z > opt.z) opt = { ...E.propre(p.op), z: Math.min(n + 5000, +p.op.z) };
        if (p.cd && p.cd === p.ln) { if (!cdT && phase === 'salon') cdT = n + 3000; } else if (phase === 'salon') cdT = 0;
        const v = role === 'temoin' ? p.w : p.v, etait = away; away = false;
        if (v && typeof v === 'object') { const j = JSON.stringify(v); if (j !== entendu || !actif()) { entendu = j; try { entre(safe(v)); } catch (e) { console.error(e); } } else if (etait) render(); } else if (actif()) { entendu = ''; versSalon(); }
      }
    }
    if (phase === 'salon') { $('venu').hidden = true; salon(); }
  }

  /* ---------- Démarrage ---------- */
  decor(); for (const i of ['s0', 's1', 'stage']) $(i).classList.add('h0');
  $('rulesSp').append(...Object.values(SP).map(s => { const d = document.createElement('div'), t = document.createElement('dt'), x = document.createElement('dd'); t.textContent = s.n; x.textContent = s.d; d.append(t, x); return d; }));
  $('coul').append(...Creatures.COUL.map(([n, c], i) => { const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', n); b.innerHTML = `<i style="background:${c}"></i>`; b.onclick = () => { moi.co = i; habille(); }; return b; }));
  function habille() { local.set('tete', moi); [...$('coul').children].forEach((b, i) => b.setAttribute('aria-pressed', i === moi.co)); annonce(); salon(); }
  const change = d => { const L = Creatures.LISTE, i = L.findIndex(q => q[0] === moi.cr); moi.cr = L[(i + d + L.length) % L.length][0]; snd.card(); habille(); };
  $('tPrec').onclick = () => change(-1); $('tSuiv').onclick = () => change(1);
  $('pseudo').value = pseudo; $('pseudo').oninput = () => { pseudo = $('pseudo').value; local.set('pseudo', pseudo); annonce(); }; $('pseudo').onkeydown = e => { if (e.key === 'Enter') $('pseudo').blur(); };
  $('reg').onclick = e => { const b = e.target.closest('[data-k]'); if (b) regle(b.dataset.k, +b.dataset.v); };
  $('pret').onclick = () => { const n = tours(); snd.boot(); if (role === 'hote' && bot && !invite) { if (!cdT) { pret = ln; cdT = Date.now() + 1500; snd.tac(0); } } else { pret = pret === n ? 0 : n; if (!pret) cdT = 0; } annonce(1); salon(); if (Reseau.etat === 'ok') tick(); };
  $('pgestes').append(...boutonsGestes()); $('bReagir').onclick = () => { const o = $('pgestes').hidden; $('pgestes').hidden = !o; $('bReagir').setAttribute('aria-expanded', o); };
  document.addEventListener('click', e => { if (!$('pgestes').hidden && !e.target.closest('#reagir')) $('pgestes').hidden = true; });
  $('venu').lastElementChild.onclick = () => { $('venu').hidden = true; versSalon(); tick(); };
  const sound = () => { $('bSound').textContent = 'Son : ' + (snd.on ? 'oui' : 'non'); $('bSound').setAttribute('aria-pressed', snd.on); }; sound();
  $('bSound').onclick = () => { snd.on = !snd.on; local.set('son', snd.on); snd.boot(); snd.mood(V ? V.me.bulbs : 5); sound(); };
  addEventListener('pointerdown', () => { snd.boot(); snd.ctx?.resume?.(); }, true);
  addEventListener('keydown', e => {
    snd.boot(); snd.ctx?.resume?.();
    if (e.ctrlKey || e.metaKey || e.altKey || e.repeat || e.target.matches('input') || $('rules').open) return;
    if (/^Digit[1-6]$/.test(e.code) && role !== 'temoin' && (actif() || assis())) return reagir(+e.code[5] - 1);
    if ($('game').hidden) return; const b = { p: 'draw', r: 'stay' }[e.key.toLowerCase()]; if (b && !$(b).hidden && !$(b).disabled) $(b).click();
  });
  // Les yeux suivent la souris dans l'antichambre
  $('salon').addEventListener('pointermove', e => { for (const i of [0, 1]) { const r = $('s' + i).getBoundingClientRect(), dx = e.clientX - r.left - r.width / 2, dy = e.clientY - r.top - r.height * .45, d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 160) * 8; $('s' + i).style.setProperty('--rx', (dx / d * k).toFixed(1) + 'px'); $('s' + i).style.setProperty('--ry', (dy / d * k).toFixed(1) + 'px'); } });
  $('bRules').onclick = () => { $('rules').showModal(); $('rules').scrollTop = 0; };
  $('draw').onclick = () => doAct('draw'); $('stay').onclick = () => doAct('stay');
  $('next').onclick = $('again').onclick = () => doAct('ready');
  const quitte = () => { if (role === 'hote') return versSalon(); if (role === 'invite' && !away) { doAct('salon'); setTimeout(() => { if (actif()) devenirHote(); }, 2500); return; } devenirHote(); };
  $('overMenu').onclick = $('awayQuit').onclick = quitte;
  $('bQuit').onclick = () => { if ($('bQuit').textContent !== 'Quitter' || !$('over').hidden) return quitte(); $('bQuit').textContent = 'Sûr ?'; setTimeout(() => { $('bQuit').textContent = 'Quitter'; }, 3000); };
  setInterval(() => { // compte à rebours, chrono de tour
    const n = Date.now(); if (phase === 'jeu') return chrono();
    const c = cdT ? Math.ceil((cdT - n) / 1000) : 0, el = $('cpt'); if (c !== partiT) { partiT = c; el.textContent = c > 0 ? c : ''; if (c > 0) { kick(el, 'on', 940); snd.tac(c === 1); } }
    if (cdT && n >= cdT && role === 'hote') commence();
  }, 100);

  let booted = false;
  function start(d) {
    if (booted) return; booted = true;
    const s = d && d.phase ? d : tab.get('partie', null); [...$('coul').children].forEach((b, i) => b.setAttribute('aria-pressed', i === moi.co)); light(1, 1, 1);
    try {
      if (s && s.opt) opt = { ...E.propre(s.opt), z: +s.opt.z || 0 }; if (s) { level = s.level || level; ln = (s.ln | 0) + 1 || 1; }
      if (s && s.role === 'hote' && s.phase === 'jeu' && s.S) { S = s.S; bot = !!s.bot; invite = s.invite; phase = 'jeu'; face = bot ? LA_MITE : { nm: S.P[1].nm, cr: 'chat', co: 0 }; away = !bot; push(); }
      else if (s && (s.role === 'invite' || s.role === 'temoin') && s.chef) { role = s.role; chef = s.chef; }
      else if (s && s.bot) bot = true;
    } catch (e) { console.error(e); role = 'hote'; chef = invite = null; versSalon(); }
    show(phase === 'jeu' ? 'game' : 'lobby'); if (phase === 'jeu') render(); else salon(); annonce(); Reseau.demarre(2, tick);
  }
  window.claude?.hot?.snapshot?.(() => tab.get('partie', null) || {});
  if (window.claude?.hot?.ready) window.claude.hot.ready(start); else start(window.claude?.hot?.data);
}
