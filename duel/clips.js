// Les séquences plein écran du Sommet, calées sur les musiques : générique d'ouverture, page de pub, générique de fin.
// Tout est dessiné derrière le panneau de jeu et ne bloque jamais un clic.
const CLIP = (() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, $ = i => document.getElementById(i);
  const esc = s => String(s ?? '').replace(/[&<>"'`]/g, c => '&#' + c.charCodeAt(0) + ';');
  const out = x => x <= 0 ? 0 : x >= 1 ? 1 : 1 - (1 - x) ** 3, lerp = (a, b, k) => a + (b - a) * k, cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  let raf = 0, gen = null;

  /* ---------- générique d'ouverture ---------- */
  // La musique bat à 145 : un temps dure 0,4125 s. Les sommes tombent sur les temps, le logo sur le début d'une mesure.
  const B = .4125, T0 = .14, CLIMB = 8, HIT = 24, END = 32.2;
  const lenGen = Math.round((T0 + END * B) * 1000);
  function genStart(sums, safe, from = 0) {
    genStop(); const c = $('gen'); c.hidden = false; c.style.opacity = 1;
    let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    gen = { c, g: c.getContext('2d'), t0: performance.now() - from, sums, safe, stars: Array.from({ length: 110 }, () => [rnd(), rnd() * 1.6, .4 + rnd() * 1.5, rnd() * 6]), far: Array.from({ length: 9 }, (_, i) => [i / 8, .25 + rnd() * .4]), mid: Array.from({ length: 7 }, (_, i) => [i / 6, .2 + rnd() * .5]), sp: Array.from({ length: 70 }, () => [rnd() * 6.283, .3 + rnd(), .5 + rnd()]) };
    const f = () => { if (!gen) return; if (!draw()) return genStop(); raf = requestAnimationFrame(f); }; f();
  }
  function genStop() { cancelAnimationFrame(raf); if (gen) { gen.c.hidden = true; gen = null; } }
  function draw() {
    const { c, g, t0, sums, safe, stars, far, mid, sp } = gen, r = Math.min(devicePixelRatio || 1, 1.5), W = innerWidth, H = innerHeight; let t = (performance.now() - t0) / 1000; if (t * 1000 > lenGen) return false; if (calm) t = T0 + (HIT + 4) * B;
    if (c.width !== Math.round(W * r) || c.height !== Math.round(H * r)) { c.width = Math.round(W * r); c.height = Math.round(H * r); }
    g.setTransform(r, 0, 0, r, 0, 0); const b = (t - T0) / B, N = sums.length, per = (HIT - 1 - CLIMB) / N, nb = cl((b - CLIMB) / per, 0, N), n = Math.floor(nb), hit = b - HIT, u = Math.min(W / 900, H / 620);
    const up = cl((n + out((nb - n) * 1.6)) / N), cam = hit > 0 ? 1 : up, MH = H * 1.75, base = H * 1.08, top = base - MH, cy = lerp(0, -top + H * .3, cam), big = '"Bowlby One","Arial Black",Impact,sans-serif'; // cy : la caméra monte
    const sky = g.createLinearGradient(0, 0, 0, H), k = cam; sky.addColorStop(0, k < .5 ? '#020617' : '#04103a'); sky.addColorStop(1, `rgb(${lerp(18, 12, k)},${lerp(70, 40, k)},${lerp(190, 130, k)})`); g.globalAlpha = 1; g.fillStyle = sky; g.fillRect(0, 0, W, H);
    for (const [x, y, s, p] of stars) { const Y = (y * H + cy * .12) % (H * 1.05); g.globalAlpha = .35 + .5 * Math.abs(Math.sin(t * 1.6 + p)); g.fillStyle = '#dbeafe'; g.beginPath(); g.arc(x * W, Y, s * u + .4, 0, 7); g.fill(); }
    // projecteurs
    g.globalCompositeOperation = 'lighter'; const on = cl(b / 3);
    for (let i = 0; i < 6; i++) { const x = W * (i + .5) / 6, a = Math.sin(t * (.7 + i * .07) + i * 1.9) * .55, L = H * 1.5, w = .07; const gr = g.createLinearGradient(x, H, x + Math.sin(a) * L, H - Math.cos(a) * L); gr.addColorStop(0, '#5fb0ff'); gr.addColorStop(1, '#1f5fe000'); g.fillStyle = gr; g.globalAlpha = .2 * on * (1 - .55 * cl(hit)); g.beginPath(); g.moveTo(x, H + 20); g.lineTo(x + Math.sin(a - w) * L, H - Math.cos(a - w) * L); g.lineTo(x + Math.sin(a + w) * L, H - Math.cos(a + w) * L); g.fill(); }
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
    const range = (pts, off, hh, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(-20, H + 10); pts.forEach(([x, y], i) => { const X = lerp(-60, W + 60, x); g.lineTo(X, H + off - y * hh); if (i < pts.length - 1) g.lineTo(lerp(-60, W + 60, x + .5 / (pts.length - 1)), H + off - y * hh * .45); }); g.lineTo(W + 20, H + 10); g.fill(); };
    range(far, cy * .3, H * .75, '#12388f'); range(mid, cy * .55, H * .6, '#0d2a73');
    // la montagne
    const X0 = W / 2, hw = Math.max(W * .62, H * .62), Y = y => y + cy, ax = X0, ay = Y(top), by = Y(base); const face = (pts, col) => { g.fillStyle = col; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill(); };
    face([[ax, ay], [X0 - hw, by], [X0 + hw * .12, by]], '#2d6fe8'); face([[ax, ay], [X0 + hw * .12, by], [X0 + hw, by]], '#123a9c'); face([[ax, ay], [X0 - hw * .45, by], [X0 - hw * .1, by]], '#4a8ffb');
    const sn = MH * .17, sx = hw * .17; face([[ax, ay], [X0 - sx, ay + sn], [X0 - sx * .55, ay + sn * .86], [X0 - sx * .22, ay + sn * 1.16], [X0 + sx * .02, ay + sn * .9]], '#ffffff'); face([[ax, ay], [X0 + sx * .02, ay + sn * .9], [X0 + sx * .35, ay + sn * 1.2], [X0 + sx * .6, ay + sn * .88], [X0 + sx, ay + sn]], '#c9defc');
    // le chemin de lumière et les sommes
    const P = i => { const y = lerp(base - H * .16, top + MH * .03, i / N), q = (y - top) / MH; return [X0 + (i % 2 ? 1 : -1) * Math.min(hw * q * .5, W * .27) * (i === N ? 0 : 1), Y(y)]; };
    if (b > CLIMB - 1) { g.lineJoin = g.lineCap = 'round'; const path = w => { g.lineWidth = w; g.beginPath(); for (let i = 0; i <= n; i++) { const [x, y] = P(i); i ? g.lineTo(x, y) : g.moveTo(x, y); } if (n < N) { const a = P(n), z = P(n + 1), q = out((nb - n) * 1.8); g.lineTo(lerp(a[0], z[0], q), lerp(a[1], z[1], q)); } g.stroke(); }; g.globalAlpha = .35; g.strokeStyle = '#ffc21a'; path(16 * u); g.globalAlpha = 1; g.strokeStyle = '#ffe27a'; path(5 * u); }
    g.textAlign = 'center'; g.textBaseline = 'middle';
    for (let i = 0; i < n; i++) { // chaque somme éclate sur son temps
      const [x, y] = P(i); if (y > H + 60 || y < -60) continue; const a = cl((nb - i) * per / 1.2), s = a < 1 ? 1 + .6 * Math.sin(a * Math.PI) * (1 - a) + (a - 1) * .5 : 1, sf = safe.includes(i), fs = (sf ? 34 : 27) * Math.max(.72, u) * s; g.font = `${fs}px ${big}`; const tx = sums[i], w = g.measureText(tx).width + fs * 1.1, h = fs * 1.7; g.globalAlpha = hit > 0 ? 1 - cl(hit) : 1;
      g.fillStyle = sf ? '#ffc21a' : '#07153d'; g.strokeStyle = sf ? '#fff' : '#7fd0ff'; g.lineWidth = 3; g.beginPath(); const R = h / 2, L = x - w / 2; g.moveTo(L + R, y - R); g.arcTo(L + w, y - R, L + w, y + R, R); g.arcTo(L + w, y + R, L, y + R, R); g.arcTo(L, y + R, L, y - R, R); g.arcTo(L, y - R, L + w, y - R, R); g.fill(); g.stroke(); g.fillStyle = sf ? '#1c0410' : '#fff'; g.fillText(tx, x, y + fs * .05);
      if (a < 1) { g.globalAlpha = (1 - a) * .8; g.strokeStyle = '#fff'; g.lineWidth = 4 * (1 - a) + 1; g.beginPath(); g.ellipse(x, y, w * (.5 + a * .7), h * (.5 + a * 1.1), 0, 0, 7); g.stroke(); }
    }
    g.globalAlpha = 1;
    const word = (tx, y, size, col, s = 1, al = 1) => { g.save(); g.globalAlpha = al; g.translate(W / 2, y); g.scale(s, s); let f = size; do { g.font = `${f}px ${big}`; f -= 3; } while (g.measureText(tx).width > W * .92 && f > 12); g.lineJoin = 'round'; g.lineWidth = f * .17; g.strokeStyle = '#03103a'; g.strokeText(tx, 0, f * .05); g.fillStyle = col; g.fillText(tx, 0, 0); g.restore(); return f; };
    if (b < CLIMB) { [['CE SOIR', 0], ['EN DIRECT', 2], ['DU PLATEAU', 4]].forEach(([tx, at], i) => { const a = b - at; if (a > 0) word(tx, H * (.34 + i * .14), 82 * u, i === 1 ? '#ffc21a' : '#fff', 1 + .5 * (1 - out(a * 1.2)), cl(a * 3) * (1 - cl((b - CLIMB + .9) / .9))); }); }
    if (hit > -.2) { // le sommet : éclat, rayons, logo
      const a = out(hit / 1.1), yl = H * .44; g.save(); g.translate(W / 2, ay); g.rotate(t * .12); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 14; i++) { g.globalAlpha = .13 * a; g.fillStyle = i % 2 ? '#ffc21a' : '#7fd0ff'; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, Math.hypot(W, H) * a, i * Math.PI / 7, i * Math.PI / 7 + .24); g.fill(); } g.restore();
      for (const [an, sp1, ds] of sp) { const q = hit * B * ds; if (q > 1.6 || hit < 0) continue; g.globalAlpha = 1 - q / 1.6; g.fillStyle = sp1 > .8 ? '#fff' : '#ffc21a'; const d = sp1 * 620 * u * out(q / 1.6); g.beginPath(); g.arc(W / 2 + Math.cos(an) * d, yl + Math.sin(an) * d * .7 + q * q * 90, 4.5 * u * (1 - q / 1.8) + .6, 0, 7); g.fill(); }
      const sc = 1 + 1.9 * (1 - out(hit / .9)) + (hit > .9 ? .03 * Math.sin(hit * 1.1) : 0), al = cl(hit * 4 + .8); word('LE', yl - 118 * u, 92 * u, '#fff', sc, al); const f = word('SOMMET', yl + 8 * u, 190 * u, '#ffc21a', sc, al);
      if (hit > 1.4 && hit < 5) { const q = (hit - 1.4) / 3.2; g.save(); g.font = `${f}px ${big}`; g.globalCompositeOperation = 'lighter'; const x = lerp(-W * .5, W * .5, q), gr = g.createLinearGradient(x - 70 * u, 0, x + 70 * u, 40 * u); gr.addColorStop(0, '#fff0'); gr.addColorStop(.5, '#fff'); gr.addColorStop(1, '#fff0'); g.translate(W / 2, yl + 8 * u); g.scale(sc, sc); g.fillStyle = gr; g.globalAlpha = .75; g.fillText('SOMMET', 0, 0); g.restore(); }
      if (hit > 2) word('QUATRE RÉPONSES, UN MILLION TOUT EN HAUT', yl + 148 * u, 27 * u, '#fff', 1, cl((hit - 2) / 1.2)); const fl = 1 - cl(hit / 1.6); if (hit > 0 && fl > 0) { g.globalAlpha = fl * .85; g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); }
    }
    g.globalAlpha = 1; c.style.opacity = cl((lenGen / 1000 - t) / .55); return true;
  }

  /* ---------- page de pub ---------- */
  function ad(x) { // x : null (rien), 'in' ou 'out' (jingle), ou un produit de la liste ADS
    const e = $('ad'); if (!x) { e.hidden = true; e.innerHTML = ''; return; } e.hidden = false;
    if (x === 'in' || x === 'out') { e.className = 'jin ' + x; e.style.cssText = ''; e.innerHTML = `<i></i><i></i><i></i><b>${x === 'in' ? 'Publicité' : 'Fin de la pub'}</b>`; return; }
    e.className = 'prod'; e.style.cssText = `--a:${x.c[0]};--b:${x.c[1]};--t:${x.c[2]}`;
    e.innerHTML = `<div class="rays"></div><div class="pk"><svg viewBox="0 0 200 190" aria-hidden="true">${x.d}</svg><div><h2>${esc(x.n)}</h2><p>${esc(x.s)}</p><small>${esc(x.m)}</small></div></div>`;
  }

  /* ---------- générique de fin ---------- */
  function credits(rows) { // rows : [rôle, nom]
    const e = $('cred'); if (!rows || calm) { e.hidden = true; e.innerHTML = ''; return; }
    e.hidden = false; e.innerHTML = `<div>${rows.map(([a, b]) => b === undefined ? `<h3>${esc(a)}</h3>` : `<p><small>${esc(a)}</small><b>${esc(b)}</b></p>`).join('')}</div>`;
  }
  return { genStart, genStop, lenGen, ad, credits, stop() { genStop(); ad(null); credits(null); } };
})();
