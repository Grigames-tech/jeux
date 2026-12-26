/* Magnat — le bilan : classement final, petit podium, courbe des fortunes, et le palmarès gardé sur l'appareil. */
(function (M) {
  'use strict';
  M.Bilan = ({ esc, okColor, pawnPic, LS, awards }) => {
    const E = M.E, T = M.TILES, KEY = 'magnat-palmares';
    const nf = n => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '\u202f');
    const plural = (n, w) => n + ' ' + w + (n > 1 ? 's' : '');
    // Couleurs de la courbe : celles des pions, réglées pour rester lisibles sur le papier et distinctes pour un daltonien.
    const INK = { '#d62839': '#a50b23', '#1e6fd9': '#1f71db', '#2a9d4b': '#219858', '#f2b705': '#ca9d33', '#8e44ad': '#8a46a7', '#f07b1a': '#db551e' };
    const lineCol = c => INK[String(c).toLowerCase()] || okColor(c), short = (s, n) => (s.length > n ? s.slice(0, n - 1).trim() + '…' : s);

    /* ---------- lecture de l'historique : [tour, fortune de chacun] ---------- */
    const lastRound = v => { const H = v.hist || []; return H.length ? H[H.length - 1][0] : v.round; };
    function fell(v, i) { const H = v.hist || [], p = v.players[i]; if (!p || !p.out || H.length < 2) return -1; let k = H.length - 1; while (k > 0 && !H[k][i + 1]) k--; return Math.min(H.length - 1, k + 1); }
    // La phrase qui résume : depuis quand le vainqueur menait-il ?
    function story(v) {
      const H = v.hist || [], w = v.players.findIndex(p => p.id === v.winner); if (w < 0 || H.length < 4) return '';
      const n = v.players[w].name, lead = H.map(h => h.slice(1).every((x, i) => i === w || x <= h[w + 1])), end = H[H.length - 1][0];
      if (!lead[H.length - 1]) return '';
      let k = H.length - 1; while (k > 0 && lead[k - 1]) k--;
      const r = H[k][0];
      if (r <= 2) return `${n} a mené du début à la fin.`;
      if (r >= end) return `${n} a tout renversé au dernier tour !`;
      if (end - r <= 2) return `${n} a pris la tête au tour ${r}, juste avant la fin.`;
      return `${n} a pris la tête au tour ${r} et ne l'a plus lâchée.`;
    }

    /* ---------- petit podium dessiné (quand la vue 3D n'est pas là) ---------- */
    const podiumHTML = rank => `<div class="podi" aria-hidden="true">${[1, 0, 2].map(i => (rank[i] ? `<div class="po po${i + 1}" style="--c:${okColor(rank[i].color)}"><span class="po-pic">${pawnPic(rank[i].color, 'po' + i)}</span><b>${esc(rank[i].name)}</b><i>${i + 1}</i></div>` : '<div class="po"></div>')).join('')}</div>`;

    /* ---------- classement ---------- */
    function rankHTML(v, rank) {
      const games = v.players.reduce((n, p) => n + (p.w || 0), 0) + (v.winner ? 1 : 0);
      return `<ol class="rank">${rank.map(p => {
        const i = v.players.indexOf(p), k = fell(v, i), own = E.OWNABLE.filter(t => v.own[t].o === p.id), h = own.reduce((n, t) => n + (v.own[t].h === 5 ? 1 : 0), 0), m = own.reduce((n, t) => n + (v.own[t].h < 5 ? v.own[t].h : 0), 0);
        const bits = p.out ? [k > 0 ? 'tombé au tour ' + v.hist[k][0] : 'faillite'] : [own.length ? plural(own.length, 'terrain') : 'aucun terrain', h ? plural(h, 'hôtel') : '', m ? plural(m, 'maison') : '', E.fmt(p.cash) + ' en poche'].filter(Boolean);
        const w = (p.w || 0) + (p.id === v.winner ? 1 : 0);
        return `<li style="--c:${okColor(p.color)}"><span class="rk-p">${pawnPic(p.color, 'rk' + p.id)}</span><span class="rk-n"><b>${esc(p.name)}</b><small>${bits.map((b, k) => `<span>${k ? '· ' : ''}${b}</span>`).join('')}</small></span>${games > 1 && w ? `<span class="rk-w" title="Parties gagnées à cette table">${CUP}${w}</span>` : ''}<strong>${p.out ? 'Ruiné' : E.fmt(E.worth(v, p))}</strong></li>`;
      }).join('')}</ol>`;
    }
    const CUP = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 1.500h8v4.300a4 4 0 0 1-8 0z" fill="currentColor"/><path d="M4 2.700H1.700c0 2.300 1 3.500 2.600 3.700M12 2.700h2.300c0 2.300-1 3.500-2.600 3.700" fill="none" stroke="currentColor" stroke-width="1.200"/><path d="M7.200 9.500h1.600v2.600h2.400v2.400H4.800v-2.400h2.400z" fill="currentColor"/></svg>';

    const CAM = '<svg class="bi" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M3 7.500h4.200L9 4.500h6l1.800 3H21v12H3z"/><circle cx="12" cy="13" r="3.600"/></svg>';

    /* ---------- photo souvenir : le podium, le classement, la date, sur une seule image à envoyer ---------- */
    const img = src => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; });
    async function photo(v, o) {
      const W = 1080, rank = E.ranking(v), w = rank[0], rows = Math.ceil(rank.length / 2), PH = 820, H = PH + 226 + rows * 74 + 66, c = document.createElement('canvas'), g = c.getContext('2d');
      c.width = W; c.height = H; const F = o.fonts, th = M.THEME; g.textBaseline = 'middle';
      await Promise.all([`${F.w} 60px ${F.slab}`, "600 30px Oswald", "700 30px Inter"].map(f => document.fonts.load(f, 'MAGNATé').catch(() => 0)));
      const fit = (t, x, y, max, size, font, al) => { g.textAlign = al || 'left'; g.font = font(size); const m = g.measureText(t).width; if (m > max) g.font = font(size * max / m); g.fillText(t, x, y); };
      const slab = s => `${F.w} ${s}px ${F.slab}`, ui = s => `700 ${s}px Inter, system-ui, sans-serif`, uim = s => `500 ${s}px Inter, system-ui, sans-serif`;
      if (o.snap) g.drawImage(o.snap(W, PH), 0, 0, W, PH);
      else { // sans la 3D : un podium dessiné
        const q = g.createLinearGradient(0, 0, 0, PH); q.addColorStop(0, o.sky[0]); q.addColorStop(1, o.sky[1]); g.fillStyle = q; g.fillRect(0, 0, W, PH);
        const pics = await Promise.all(rank.slice(0, 3).map((p, i) => img(o.pawn(p.color, i))));
        [[1, 180, 250], [0, 423, 350], [2, 666, 170]].forEach(([i, x, h]) => { const p = rank[i]; if (!p) return; g.fillStyle = okColor(p.color); g.beginPath(); g.roundRect(x, PH - h, 240 - 6, h + 20, 18); g.fill(); g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(x, PH - h + 6, 234, 8); g.fillStyle = '#fff'; fit(String(i + 1), x + 117, PH - h / 2, 200, 110, slab, 'center'); if (pics[i]) g.drawImage(pics[i], x + 117 - 70, PH - h - 208, 140, 204); });
      }
      { const q = g.createLinearGradient(0, 0, 0, 190); q.addColorStop(0, 'rgba(10,8,14,.78)'); q.addColorStop(1, 'rgba(10,8,14,0)'); g.fillStyle = q; g.fillRect(0, 0, W, 190); }
      g.fillStyle = o.gold; g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 14; fit('MAGNAT', 48, 72, 520, 78, slab); g.shadowBlur = 0;
      g.fillStyle = 'rgba(255,255,255,.92)'; fit(th.ed, 50, 132, 560, 28, uim); fit(new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }), W - 48, 72, 420, 28, uim, 'right');
      g.fillStyle = '#fbf6e8'; g.fillRect(0, PH, W, H - PH); g.fillStyle = okColor(w.color); g.fillRect(0, PH, W, 12);
      g.fillStyle = '#23201b'; fit(w.name + ' est le grand magnat !', W / 2, PH + 84, W - 110, 62, slab, 'center');
      const st = story(v) || M.W.fin || ''; g.fillStyle = '#62584a'; fit(st, W / 2, PH + 148, W - 120, 30, uim, 'center');
      rank.forEach((p, i) => {
        const x = 48 + (i % 2) * 500, y = PH + 226 + Math.floor(i / 2) * 74; g.fillStyle = '#fff'; g.beginPath(); g.roundRect(x, y - 31, 484, 62, 14); g.fill(); g.fillStyle = okColor(p.color); g.beginPath(); g.roundRect(x, y - 31, 10, 62, [14, 0, 0, 14]); g.fill();
        g.fillStyle = '#23201b'; fit(String(i + 1), x + 42, y + 1, 40, 34, slab, 'center'); fit(p.name, x + 72, y + 1, 230, 29, ui); g.fillStyle = '#62584a'; fit(p.out ? 'Ruiné' : nf(E.worth(v, p)) + (M.CUR === '€' ? '\u00a0€' : ''), x + 466, y + 1, 160, 29, ui, 'right');
      });
      g.fillStyle = '#8a7d66'; fit(plural(lastRound(v), 'tour') + ', ' + plural(rank.length, 'joueur'), W / 2, H - 34, 800, 25, uim, 'center');
      return new Promise(r => c.toBlob(r, 'image/jpeg', 0.92));
    }

    /* ---------- courbe des fortunes ---------- */
    function curveHTML(v) {
      const H = v.hist || []; if (H.length < 3) return '';
      const s = story(v);
      return `<section class="cv"><h3>La course aux fortunes</h3><p class="cv-s">${s ? esc(s) + ' ' : ''}<small>Fortune à la fin de chaque tour, en ${M.CUR === '€' ? 'euros' : esc(M.CUR)}.</small></p><div class="cv-g"></div>
        <details class="cv-t"><summary>Voir les chiffres</summary><div class="cv-sc"><table><thead><tr><th scope="col">Tour</th>${v.players.map(p => `<th scope="col"><i style="background:${lineCol(p.color)}"></i>${esc(p.name)}</th>`).join('')}</tr></thead><tbody>${H.map(h => `<tr><th scope="row">${h[0] || 'Départ'}</th>${h.slice(1).map(x => `<td>${nf(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div></details></section>`;
    }
    function draw(box, v) {
      const H = v.hist, P = v.players, W = Math.max(250, box.clientWidth), hgt = W < 380 ? 196 : 216, L = 40, B = 24, top = 12, n0 = H[0][0], n1 = H[H.length - 1][0];
      const alive = P.map((p, i) => ({ i, name: p.name, c: lineCol(p.color), win: p.id === v.winner, end: fell(v, i) })), chars = W < 300 ? 9 : W < 420 ? 12 : 16;
      const RG = Math.min(W * 0.36, 24 + Math.max(...P.map(p => Math.min(chars, p.name.length))) * 6.6), pw = W - L - RG, ph = hgt - top - B;
      const max = Math.max(100, ...H.map(h => Math.max(...h.slice(1)))), st = [50, 100, 250, 500, 1000, 2000, 2500, 5000, 10000, 20000, 25000, 50000, 100000].find(s => max / s <= 4.6) || Math.ceil(max / 4), ym = Math.ceil(max / st) * st;
      const x = n => L + (n - n0) / Math.max(1, n1 - n0) * pw, y = f => top + (1 - f / ym) * ph;
      const xs = [1, 2, 5, 10, 15, 20, 25, 50].find(s => (n1 - n0) / s <= (W < 380 ? 5 : 7)) || Math.ceil((n1 - n0) / 5);
      let g = ''; for (let f = 0; f <= ym; f += st) g += `<line class="cv-gr${f ? '' : ' b'}" x1="${L}" x2="${L + pw}" y1="${y(f).toFixed(1)}" y2="${y(f).toFixed(1)}"/><text class="cv-ax" x="${L - 6}" y="${(y(f) + 3.5).toFixed(1)}" text-anchor="end">${nf(f)}</text>`;
      for (let n = Math.ceil(n0 / xs) * xs; n <= n1; n += xs) g += `<text class="cv-ax" x="${x(n).toFixed(1)}" y="${hgt - 7}" text-anchor="middle">${n ? n : 'Départ'}</text>`;
      const lines = alive.map(a => {
        const last = a.end > 0 ? a.end : H.length - 1; a.x = x(H[last][0]); a.y = y(H[last][a.i + 1]);
        return `<path d="M${H.slice(0, last + 1).map(h => x(h[0]).toFixed(1) + ' ' + y(h[a.i + 1]).toFixed(1)).join('L')}" stroke="${a.c}"/>`;
      });
      // Noms au bout des courbes : on les écarte quand ils se marchent dessus, un petit trait les relie à leur point.
      const lab = alive.slice().sort((a, b) => a.y - b.y || a.end - b.end), gap = 15.5; let q = -99; lab.forEach(a => { q = a.ly = Math.max(a.y, q + gap); });
      { let lim = top + ph + 2; for (let k = lab.length - 1; k >= 0; k--) { lab[k].ly = Math.min(lab[k].ly, lim); lim = lab[k].ly - gap; } }
      const lx = L + pw + 12, names = lab.map(a => `${a.end > 0 ? '' : `<path class="cv-l" d="M${(a.x + 5).toFixed(1)} ${a.y.toFixed(1)}L${lx - 1} ${a.ly.toFixed(1)}"/>`}<line x1="${lx}" x2="${lx + 9}" y1="${a.ly.toFixed(1)}" y2="${a.ly.toFixed(1)}" stroke="${a.c}" stroke-width="3" stroke-linecap="round"/><text class="cv-n${a.win ? ' w' : ''}${a.end > 0 ? ' o' : ''}" x="${lx + 14}" y="${(a.ly + 4).toFixed(1)}">${esc(short(a.name, chars))}</text>`).join('');
      const ends = alive.map(a => (a.end > 0 ? `<g class="cv-ko" transform="translate(${a.x.toFixed(1)} ${a.y.toFixed(1)})"><path class="r" d="M-3.500-3.500 3.500 3.500M3.500-3.500-3.500 3.500"/><path d="M-3.500-3.500 3.500 3.500M3.500-3.500-3.500 3.500" stroke="${a.c}"/></g>` : `<circle class="cv-d" cx="${a.x.toFixed(1)}" cy="${a.y.toFixed(1)}" r="4.500" fill="${a.c}"/>`)).join('');
      const sum = 'Courbe des fortunes. ' + alive.map(a => a.name + ' : ' + (a.end > 0 ? 'ruiné au tour ' + H[a.end][0] : nf(H[H.length - 1][a.i + 1]))).join(', ') + '.';
      box.innerHTML = `<svg width="${W}" height="${hgt}" viewBox="0 0 ${W} ${hgt}" role="img" tabindex="0" aria-label="${esc(sum)}">${g}<g class="cv-p">${lines.join('')}</g>${names}${ends}<g class="cv-h" hidden><line y1="${top}" y2="${top + ph}"/>${alive.map(a => `<circle class="cv-d" r="4.500" fill="${a.c}"/>`).join('')}</g></svg><div class="cv-tip" hidden></div>`;
      // Survol, doigt ou flèches du clavier : le tour le plus proche, avec la fortune de tout le monde.
      const svg = box.firstChild, hg = svg.querySelector('.cv-h'), ln = hg.firstChild, dots = [...hg.querySelectorAll('circle')], tip = box.lastChild; let cur = -1;
      const show = k => {
        cur = k; if (k < 0) { hg.setAttribute('hidden', ''); tip.hidden = true; return; }
        const h = H[k], px = x(h[0]); hg.removeAttribute('hidden'); ln.setAttribute('x1', px); ln.setAttribute('x2', px);
        alive.forEach((a, j) => { const on = !(a.end > 0 && k > a.end); dots[j].style.display = on ? '' : 'none'; dots[j].setAttribute('cx', px); dots[j].setAttribute('cy', y(h[a.i + 1])); });
        tip.innerHTML = `<b class="t">${h[0] ? 'Tour ' + h[0] : 'Départ'}</b>` + alive.slice().sort((a, b) => h[b.i + 1] - h[a.i + 1]).map(a => `<div><i style="background:${a.c}"></i><b>${a.end > 0 && k >= a.end ? 'ruiné' : nf(h[a.i + 1])}</b><span>${esc(short(a.name, 14))}</span></div>`).join('');
        tip.hidden = false; const tw = tip.offsetWidth; tip.style.left = Math.max(0, Math.min(W - tw, px > L + pw * 0.5 ? px - tw - 12 : px + 12)) + 'px'; tip.style.top = top + 'px';
      };
      const near = e => { const r = svg.getBoundingClientRect(), n = n0 + (e.clientX - r.left - L) / pw * (n1 - n0); let b = 0; H.forEach((h, k) => { if (Math.abs(h[0] - n) < Math.abs(H[b][0] - n)) b = k; }); return b; };
      svg.addEventListener('pointermove', e => show(near(e))); svg.addEventListener('pointerdown', e => show(near(e)));
      svg.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') show(-1); });
      svg.addEventListener('keydown', e => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (!d) return; e.preventDefault(); show(Math.max(0, Math.min(H.length - 1, (cur < 0 ? H.length - 1 : cur) + d))); });
      svg.addEventListener('blur', () => show(-1));
    }

    /* ---------- le bilan complet ---------- */
    function html(v, o) {
      const rank = E.ranking(v), w = rank[0] && rank[0].id === v.winner ? rank[0] : null;
      return `<div class="over-head">${w ? `${o.v3 ? '' : podiumHTML(rank)}<h2>${esc(w.name)} est le grand magnat !</h2><p class="fin">${esc(M.W.fin || '')}</p>` : '<h2>Partie terminée</h2>'}</div>
        ${rankHTML(v, rank)}${curveHTML(v)}${awards(v)}<div class="row over-b">${o.host ? '<button class="btn" data-act="rematch">Rejouer avec les mêmes joueurs</button>' : ''}${w ? `<button class="btn ghost" data-act="photo">${CAM}Photo souvenir</button>` : ''}<button class="btn ghost" data-act="close">Revoir le plateau</button></div>
        ${load().length ? '<div class="h-links"><button class="link" data-act="hall">Palmarès de cet appareil</button></div>' : ''}`;
    }
    function bind(root, v) {
      const box = root.querySelector('.cv-g'); if (!box) return;
      let w = 0; const go = () => { if (box.clientWidth && box.clientWidth !== w) { w = box.clientWidth; draw(box, v); } };
      go(); if (window.ResizeObserver) new ResizeObserver(go).observe(box);
    }

    /* ---------- palmarès : les parties finies sur cet appareil ---------- */
    const load = () => { const l = LS.get(KEY, []); return Array.isArray(l) ? l.filter(g => g && Array.isArray(g.p) && g.p.length) : []; };
    function record(v, mode) {
      if (!v || v.phase !== 'over' || !v.winner || !v.gid || lastRound(v) < 2) return;
      const L = load(); if (L.some(g => g.g === v.gid)) return;
      L.unshift({ g: v.gid, d: Date.now(), t: v.opts.theme || 'lma', r: lastRound(v), m: mode, p: E.ranking(v).map(p => [p.name, okColor(p.color), p.out ? 0 : Math.round(E.worth(v, p)), p.ai ? 1 : 0]) });
      LS.set(KEY, L.slice(0, 80));
    }
    function hallHTML() {
      const L = load(); if (!L.length) return '<h2>Palmarès</h2><p>Aucune partie terminée sur cet appareil pour le moment.</p>';
      const by = new Map(), id = n => n.trim().toLowerCase();
      L.slice().reverse().forEach(g => g.p.forEach(([n, c, f, ai], i) => { if (ai) return; const k = id(n), q = by.get(k) || { n, c, g: 0, w: 0, best: 0, run: 0, top: 0 }; q.n = n; q.c = c; q.g++; q.best = Math.max(q.best, f); if (!i) { q.w++; q.run++; q.top = Math.max(q.top, q.run); } else q.run = 0; by.set(k, q); }));
      const R = [...by.values()].sort((a, b) => b.w - a.w || b.w / b.g - a.w / a.g || b.best - a.best), rec = R.slice().sort((a, b) => b.best - a.best)[0], run = R.slice().sort((a, b) => b.top - a.top)[0];
      const day = d => new Date(d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
      const cur = t => (M.THEMES[t] || M.THEMES.lma).cur;
      return `<h2>Palmarès</h2><p class="hl-s">${plural(L.length, 'partie')} ${L.length > 1 ? 'terminées' : 'terminée'} sur cet appareil.${rec && rec.best ? ` Plus grosse fortune : <b>${nf(rec.best)}</b> (${esc(rec.n)}).` : ''}${run && run.top > 1 ? ` Plus longue série : <b>${esc(run.n)}</b>, ${run.top} victoires de suite.` : ''}</p>
        ${R.length ? `<table class="hl"><thead><tr><th scope="col">Joueur</th><th scope="col">Gagnées</th><th scope="col">Jouées</th><th scope="col">Record</th></tr></thead><tbody>${R.slice(0, 12).map(q => `<tr><th scope="row"><i style="background:${okColor(q.c)}"></i>${esc(q.n)}</th><td><b>${q.w}</b></td><td>${q.g}</td><td>${nf(q.best)}</td></tr>`).join('')}</tbody></table>` : ''}
        <h3>Dernières parties</h3><ul class="hl-l">${L.slice(0, 12).map(g => `<li style="--c:${okColor(g.p[0][1])}"><span class="d">${day(g.d)}</span><span class="w"><b>${esc(g.p[0][0])}</b> gagne avec ${nf(g.p[0][2])}\u00a0${esc(cur(g.t))}<small>${esc((M.THEMES[g.t] || M.THEMES.lma).title)} · ${plural(g.r, 'tour')} · contre ${g.p.slice(1).map(p => esc(p[0])).join(', ')}</small></span></li>`).join('')}</ul>
        <div class="row"><button class="btn ghost" data-act="hall-clear">Effacer le palmarès</button><button class="btn" data-act="close">Fermer</button></div>`;
    }
    return { html, bind, record, photo, hallHTML, count: () => load().length, clear: () => LS.del(KEY), CUP, story };
  };
})(window.M);
