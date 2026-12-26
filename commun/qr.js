/* Le Grand Duel — QR code du lien d'invitation : octets, correction M, versions 1 à 10 (213 caractères au plus). Aucun service extérieur, le lien ne sort pas de l'appareil. */
(function (GD) {
  'use strict';
  // Par version : octets de correction par bloc, puis [nombre de blocs, octets utiles] par groupe.
  const V = [null, [10, [1, 16]], [16, [1, 28]], [26, [1, 44]], [18, [2, 32]], [24, [2, 43]], [16, [4, 27]], [18, [4, 31]], [22, [2, 38], [2, 39]], [22, [3, 36], [2, 37]], [26, [4, 43], [1, 44]]];
  const AL = [null, [], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34], [6, 22, 38], [6, 24, 42], [6, 26, 46], [6, 28, 50]];
  const EXP = new Uint8Array(512), LOG = new Uint8Array(256);
  for (let i = 0, x = 1; i < 255; i++) { EXP[i] = EXP[i + 255] = x; LOG[x] = i; x <<= 1; if (x & 256) x ^= 285; }
  const mul = (a, b) => (a && b ? EXP[LOG[a] + LOG[b]] : 0);
  function rs(data, n) { // reste de la division par le polynôme générateur
    let g = [1]; for (let i = 0; i < n; i++) { const q = new Array(g.length + 1).fill(0); g.forEach((c, j) => { q[j] ^= c; q[j + 1] ^= mul(c, EXP[i]); }); g = q; }
    const r = data.concat(new Array(n).fill(0));
    for (let i = 0; i < data.length; i++) { const f = r[i]; if (f) for (let j = 1; j < g.length; j++) r[i + j] ^= mul(g[j], f); }
    return r.slice(data.length);
  }
  const MASK = [(y, x) => (y + x) % 2, y => y % 2, (y, x) => x % 3, (y, x) => (y + x) % 3, (y, x) => ((y >> 1) + Math.floor(x / 3)) % 2, (y, x) => y * x % 2 + y * x % 3, (y, x) => (y * x % 2 + y * x % 3) % 2, (y, x) => ((y + x) % 2 + y * x % 3) % 2];

  // Grille de vrai/faux, ou null si le texte est trop long.
  function grid(text) {
    const B = [...new TextEncoder().encode(text)]; let v = 1;
    const room = k => V[k].slice(1).reduce((s, [n, d]) => s + n * d, 0);
    while (v <= 10 && room(v) < B.length + (v < 10 ? 2 : 3)) v++;
    if (v > 10) return null;
    // données : mode octets, longueur, texte, bourrage
    const bits = [], put = (x, n) => { for (let i = n - 1; i >= 0; i--) bits.push(x >> i & 1); }, cap = room(v);
    put(4, 4); put(B.length, v < 10 ? 8 : 16); B.forEach(b => put(b, 8)); put(0, Math.min(4, cap * 8 - bits.length)); while (bits.length % 8) bits.push(0);
    const D = []; for (let i = 0; i < bits.length; i += 8) D.push(parseInt(bits.slice(i, i + 8).join(''), 2)); for (let i = 0; D.length < cap; i++) D.push(i % 2 ? 17 : 236);
    // blocs entrelacés
    const [ec, ...gr] = V[v], bl = []; let o = 0; gr.forEach(([n, d]) => { for (let i = 0; i < n; i++) { bl.push(D.slice(o, o + d)); o += d; } });
    const er = bl.map(b => rs(b, ec)), all = [], mx = Math.max(...bl.map(b => b.length));
    for (let i = 0; i < mx; i++) bl.forEach(b => { if (i < b.length) all.push(b[i]); }); for (let i = 0; i < ec; i++) er.forEach(e => all.push(e[i]));
    // motifs fixes
    const S = 17 + 4 * v, m = Array.from({ length: S }, () => new Array(S).fill(null)), set = (y, x, b) => { if (y >= 0 && x >= 0 && y < S && x < S) m[y][x] = b ? 1 : 0; };
    const eye = (Y, X) => { for (let y = -1; y < 8; y++) for (let x = -1; x < 8; x++) set(Y + y, X + x, y >= 0 && y < 7 && x >= 0 && x < 7 && (y % 6 === 0 || x % 6 === 0 || (y > 1 && y < 5 && x > 1 && x < 5))); };
    eye(0, 0); eye(0, S - 7); eye(S - 7, 0);
    AL[v].forEach(Y => AL[v].forEach(X => { if (m[Y][X] !== null) return; for (let y = -2; y < 3; y++) for (let x = -2; x < 3; x++) set(Y + y, X + x, Math.max(Math.abs(y), Math.abs(x)) !== 1); }));
    for (let i = 8; i < S - 8; i++) { m[6][i] = m[i][6] = i % 2 ? 0 : 1; }
    m[S - 8][8] = 1;
    const F = []; for (let i = 0; i < 9; i++) { F.push([8, i], [i, 8]); } for (let i = 0; i < 8; i++) F.push([8, S - 1 - i], [S - 1 - i, 8]); F.forEach(([y, x]) => { if (m[y][x] === null) m[y][x] = 0; });
    if (v > 6) { let r = v; for (let i = 0; i < 12; i++) r = r << 1 ^ (r >> 11) * 0x1f25; const q = v << 12 | r; for (let i = 0; i < 18; i++) { const b = q >> i & 1, a = S - 11 + i % 3, c = Math.floor(i / 3); m[c][a] = m[a][c] = b; } }
    // données en zigzag, puis le masque qui donne l'image la plus régulière
    const free = m.map(r => r.map(c => c === null)); let k = 0;
    for (let x = S - 1; x > 0; x -= 2) { if (x === 6) x--; for (let i = 0; i < S; i++) { const y = (x + 1 & 2) ? i : S - 1 - i; for (let j = 0; j < 2; j++) if (free[y][x - j]) { m[y][x - j] = k < all.length * 8 ? all[k >> 3] >> 7 - (k & 7) & 1 : 0; k++; } } }
    let best = null, low = Infinity;
    MASK.forEach((f, n) => {
      const g = m.map((r, y) => r.map((c, x) => (free[y][x] && !f(y, x) ? c ^ 1 : c)));
      let r = n; for (let i = 0; i < 10; i++) r = r << 1 ^ (r >> 9) * 0x537; const q = (n << 10 | r) ^ 0x5412, b = i => q >> i & 1; // format : correction M (00) et numéro du masque
      for (let i = 0; i < 6; i++) g[i][8] = b(i); g[7][8] = b(6); g[8][8] = b(7); g[8][7] = b(8); for (let i = 9; i < 15; i++) g[8][14 - i] = b(i);
      for (let i = 0; i < 8; i++) g[8][S - 1 - i] = b(i); for (let i = 8; i < 15; i++) g[S - 15 + i][8] = b(i); g[S - 8][8] = 1;
      const p = score(g, S); if (p < low) { low = p; best = g; }
    });
    return best;
  }
  function score(g, S) {
    let p = 0, dark = 0; const line = at => { let run = 0, last = -1, h = 0; for (let i = 0; i < S; i++) { const c = at(i); if (c === last) { run++; if (run === 5) p += 3; else if (run > 5) p++; } else { run = 1; last = c; } h = (h << 1 | c) & 2047; if (i > 9 && (h === 1488 || h === 93)) p += 40; } };
    for (let i = 0; i < S; i++) { line(x => g[i][x]); line(y => g[y][i]); }
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { dark += g[y][x]; if (y && x && g[y][x] === g[y - 1][x] && g[y][x] === g[y][x - 1] && g[y][x] === g[y - 1][x - 1]) p += 3; }
    return p + Math.floor(Math.abs(dark * 20 - S * S * 10) / (S * S)) * 10;
  }
  // Dessin : carrés arrondis reliés, marge blanche comprise (indispensable pour les appareils photo).
  function svg(text, title) {
    const g = grid(text); if (!g) return ''; const S = g.length, on = (y, x) => (y >= 0 && x >= 0 && y < S && x < S ? g[y][x] : 0); let d = '';
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { if (!g[y][x]) continue; let n = 1; while (on(y, x + n)) n++; d += `M${x} ${y}h${n}v1h-${n}z`; x += n; }
    return `<svg class="qr" viewBox="-4 -4 ${S + 8} ${S + 8}" shape-rendering="crispEdges" style="stroke:none" role="img" aria-label="${title || 'QR code'}"><rect x="-4" y="-4" width="${S + 8}" height="${S + 8}" fill="#fff"/><path d="${d}" fill="#2a0a14"/></svg>`;
  }
  GD.QR = { grid, svg };
})(window.GD = window.GD || {});
