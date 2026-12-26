// Règles, génération du train et chronologie des monstres. Aucun affichage ici.
// Tout se calcule à partir d'une graine et de quelques faits datés (portes ouvertes, valises jetées…) :
// chaque joueur obtient donc le même train et les mêmes monstres, sans serveur.
// Repère d'une voiture : s = distance depuis son entrée, vers la locomotive ; x = droite (+) ou gauche (-) ; y = hauteur.
const Monde = (() => {
  const N = 30, W = 1.7, H = 2.55, GAP = .9, RAYON = .26;
  const SYMB = ['lune', 'étoile', 'sapin', 'clé', 'oiseau', 'ancre'];
  const rng = a => () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const de = (g, i, k) => rng((g ^ Math.imul(i + 1, 0x9E3779B1) ^ Math.imul(k + 7, 0x85EBCA6B)) | 0);
  const parmi = (r, a) => a[r() * a.length | 0];
  const melange = (r, a) => { for (let i = a.length - 1; i > 0; i--) { const j = r() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const borne = (x, a, b) => Math.max(a, Math.min(b, x));

  /* ---------- Fabrique des voitures ---------- */
  function voiture(i) {
    return { i, num: N - i, type: '', len: 0, s0: 0, props: [], murs: [], sacs: [], caches: [], lampes: [], dorm: [], colis: [], cases: [], chaine: [], mann: [], horloges: [], leviers: [], trous: [], livres: [], robinets: [], jets: [], ours: [], diables: [], cuves: [], colonnes: [], public: [], bateaux: [], ev: [], voie: [[0, 0]], fen: null, cle: null, verrou: null, noir: false, livree: 0, graine: 0, etat: '' };
  }
  const bloc = (v, xa, xb, sa, sb, y0, y1, k = '') => v.murs.push({ x0: Math.min(xa, xb), x1: Math.max(xa, xb), s0: Math.min(sa, sb), s1: Math.max(sa, sb), y0, y1, k });
  const prop = (v, t, o) => { v.props.push({ t, ...o }); };
  const sac = (v, x, y, s, k = 'valise', rot = 0) => v.sacs.push({ x, y, s, k, rot, lot: '', mord: false });
  const cache = (v, k, x, y, s, face, px, ps) => v.caches.push({ k, x, y, s, face, px, ps });
  const lampe = (v, k, x, y, s, i = 1) => v.lampes.push({ k, x, y, s, i });
  const G = r => r() * 1e6 | 0, trie = (a, b) => a < b ? { x0: a, x1: b } : { x0: b, x1: a };
  // Banquette : dossier en s, assise vers dir
  function banc(v, xa, xb, s, dir, o = {}) {
    prop(v, 'banc', { x0: Math.min(xa, xb), x1: Math.max(xa, xb), s, dir, ...o });
    bloc(v, xa, xb, s, s + dir * .58, 0, .5); bloc(v, xa, xb, s, s + dir * .14, 0, 1.3);
  }
  function placard(v, cote, s, k = 'placard') {
    prop(v, 'placard', { cote, s }); bloc(v, cote * 1, cote * W, s - .33, s + .33, 0, 2.1, 'cache');
    cache(v, k, cote * 1.36, 1.45, s, cote > 0 ? -Math.PI / 2 : Math.PI / 2, cote * .66, s);
  }
  const pancarte = (v, x, s, t) => prop(v, 'pancarte', { x: 0, s: t === 'eventree' ? 1.6 : 2.0, txt: t }); // pendue au plafond, juste après l'entrée
  const caisse = (v, xa, xb, sa, sb, h, y = 0) => { prop(v, 'caisse', { x0: Math.min(xa, xb), x1: Math.max(xa, xb), s0: sa, s1: sb, y, h }); bloc(v, xa, xb, sa, sb, y, y + h); };

  // face : direction du regard (0 = vers la locomotive, +90° = vers la gauche), px/ps : où l'on se tient pour y entrer
  const GEN = {
    // Voiture-lits : un couloir d'un côté, des compartiments de l'autre
    couloir(v, r, o) {
      const c = v.cote = r() < .5 ? -1 : 1, n = o.n || 4 + (r() * 2 | 0), P = 2.3, A = 1.5, xc = c * .5;
      v.len = 2 * A + n * P;
      v.fen = { w0: A + P / 2, pas: P, n, l: .55, y0: .95, y1: 1.95 };
      v.voie = [[0, 0], [A - .3, c * 1.1], [v.len - A + .3, c * 1.1], [v.len, 0]];
      const lits = o.ev ? 2 + (r() < .5 ? 1 : 0) : 1 + (r() < .6 ? 1 : 0), k0 = [];
      for (let k = 0; k < n; k++) k0.push(k < lits ? 'lit' : k === lits ? 'sieges' : k === lits + 1 ? parmi(r, ['bagages', 'ferme']) : parmi(r, ['sieges', 'bagages']));
      melange(r, k0); if (o.debut) k0.unshift(...k0.splice(k0.indexOf('lit'), 1));
      const mur = -c * (W - .03);
      for (let k = 0; k < n; k++) {
        const a = A + k * P, b = a + P, m = (a + b) / 2, t = k0[k];
        bloc(v, xc - .03, xc + .03, a, m - .45, 0, H, 'cloison'); bloc(v, xc - .03, xc + .03, m + .45, b, 0, H, 'cloison'); bloc(v, xc - .03, xc + .03, m - .45, m + .45, 2.05, H, 'cloison');
        if (t === 'ferme') { bloc(v, xc - .03, xc + .03, m - .45, m + .45, 0, 2.05, 'ferme'); prop(v, 'porteFermee', { x: xc, s: m, c, ombre: r() < .6 }); }
        else prop(v, 'encadrement', { x: xc, s: m, c });
        if (t === 'lit') {
          const x1 = mur + c * 1.78; prop(v, 'lit', { x0: Math.min(mur, x1), x1: Math.max(mur, x1), s: a + .03, haut: true });
          bloc(v, mur, x1, a + .03, a + .8, 0, .55, 'cache'); cache(v, 'lit', -c * .75, .82, a + .42, 0, -c * .55, a + 1.15);
          if (r() < .6) sac(v, -c * 1.2, 0, b - .38, parmi(r, ['valise', 'sac'])); else prop(v, 'lavabo', { x: -c * 1.35, s: b - .27, c }), bloc(v, -c * 1.05, -c * 1.65, b - .5, b - .03, 0, .85);
        } else if (t === 'sieges') {
          banc(v, mur, mur + c * 1.62, a + .04, 1, { filet: 1 }); banc(v, mur, mur + c * 1.62, b - .04, -1, { filet: 1 });
          prop(v, 'tablette', { x: -c * 1.45, s: m, c }); bloc(v, mur, mur + c * .42, m - .2, m + .2, 0, .72);
          sac(v, -c * .85, .5, a + .36, parmi(r, ['valise', 'chapeau'])); if (r() < .4) sac(v, -c * .7, .5, b - .36, 'sac');
        } else if (t === 'bagages') {
          caisse(v, mur, mur + c * .72, a + .06, a + .62, .62); sac(v, -c * 1.3, .62, a + .34, 'valise', r() * .4 - .2);
          sac(v, -c * .5, 0, a + .36, 'malle'); if (r() < .7) sac(v, -c * 1.25, 0, b - .36, 'valise', r() * .5 - .25);
        }
        lampe(v, 'plafonnier', -c * .6, 2.5, m, r() < .22 ? 0 : t === 'ferme' ? .55 : .5);
      }
      for (let k = 0; k <= n; k++) bloc(v, mur, xc, A + k * P - .03, A + k * P + .03, 0, H, 'cloison');
      prop(v, 'compartiments', { c, xc, A, P, n, sortes: k0 });
      for (let k = 0; k < n; k += 2) lampe(v, 'plafonnier', c * 1.1, 2.5, A + (k + .5) * P, .8);
      lampe(v, 'plafonnier', 0, 2.52, .8, .7); lampe(v, 'plafonnier', 0, 2.52, v.len - .8, .8);
    },

    // Voiture à places assises, en vis-à-vis
    salon(v, r, o) {
      const A = 1.4, P = 2.15, n = o.n || 5 + (r() * 2 | 0); v.len = 2 * A + n * P; v.voie = [[0, 0]];
      v.fen = { w0: A + P / 2, pas: P, n, l: .62, y0: .95, y1: 1.95 };
      const places = [];
      for (let k = 0; k < n; k++) for (const c of [-1, 1]) {
        const a = A + k * P, m = a + P / 2, q = o.dorm || o.simple ? 1 : r();
        if (q < .10) { caisse(v, c * .66, c * 1.6, a + .14, a + .86, parmi(r, [.62, .9])); caisse(v, c * .8, c * 1.62, a + 1.1, a + 1.8, parmi(r, [.9, 1.3])); sac(v, c * 1.1, 0, a + 2.02, parmi(r, ['sac', 'chapeau']), r() * .4 - .2); continue; } // une travée de bagages
        banc(v, c * .52, c * 1.66, a + .03, 1); banc(v, c * .52, c * 1.66, a + P - .03, -1); if (q < .32) { prop(v, 'tablette', { x: c * 1.45, s: m, c: -c }); bloc(v, c * 1.26, c * W, m - .2, m + .2, 0, .72); }
        places.push([k, c, 1, a + .03], [k, c, -1, a + P - .03]);
      }
      if (!o.dorm) {
        melange(r, places);
        for (let k = 0, m = 3; k < places.length && m; k++) { const [, c, d, s] = places[k]; if (v.caches.some(h => Math.abs(h.s - s) < 2.5)) continue; cache(v, 'banquette', c * 1.05, .24, s + d * .3, d > 0 ? 0 : Math.PI, c * .8, s + d * 1.02); m--; }
        let m = 3 + (r() * 2 | 0); for (const [, c, d, s] of places.reverse()) { if (!m || v.sacs.some(q => Math.abs(q.s - s) < 1 && Math.sign(q.x) === c)) continue; sac(v, c * (.85 + r() * .35), .5, s + d * .34, parmi(r, ['valise', 'valise', 'chapeau', 'sac']), r() * .5 - .25); m--; }
      }
      const c = r() < .5 ? -1 : 1; placard(v, c, .62); placard(v, -c, v.len - .62); prop(v, 'filets', { A, P, n, g: r() * 1e6 | 0 });
      for (let k = 0; k < n; k++) lampe(v, 'plafonnier', 0, 2.52, A + (k + .5) * P, r() < .15 ? 0 : .95);
      return places;
    },

    // Voiture-restaurant : on se cache sous les nappes
    resto(v, r, o) {
      const A = 1.7, P = 2.05, n = o.n || 4 + (r() * 3 | 0), c = v.cote = r() < .5 ? -1 : 1, num = [...Array(n).keys()]; v.len = 2 * A + n * P; v.voie = [[0, 0], [1, -.17 * c], [v.len - 1, -.17 * c], [v.len, 0]];
      v.fen = { w0: A + P / 2, pas: P, n, l: .68, y0: .95, y1: 1.95 };
      const caches = melange(r, [...num]).slice(0, 3), sacs = melange(r, [...num]).slice(0, 3);
      for (let k = 0; k < n; k++) {
        const m = A + (k + .5) * P;
        prop(v, 'table', { ...trie(c * .64, c * 1.67), s: m, l: .4, lampe: 1 }); bloc(v, c * .64, c * 1.67, m - .4, m + .4, 0, .78, 'nappe');
        prop(v, 'table', { ...trie(-c * 1.67, -c), s: m, l: .36 }); bloc(v, -c * 1.67, -c, m - .36, m + .36, 0, .78, 'nappe');
        for (const d of [-1, 1]) {
          for (const x of [c * .92, c * 1.4]) { prop(v, 'chaise', { x, s: m + d * .68, dir: -d }); bloc(v, x - .2, x + .2, m + d * .48, m + d * .9, 0, .95); }
          prop(v, 'chaise', { x: -c * 1.36, s: m + d * .66, dir: -d }); bloc(v, -c * 1.56, -c * 1.16, m + d * .46, m + d * .88, 0, .95);
        }
        if (caches.includes(k)) cache(v, 'nappe', c * 1.15, .42, m, c * Math.PI / 2, c * .38, m);
        if (sacs.includes(k)) sac(v, -c * 1.36, .47, m + (r() < .5 ? -1 : 1) * .66, parmi(r, ['chapeau', 'sac', 'valise']));
        lampe(v, 'table', c * 1.42, 1.02, m, .5); lampe(v, 'plafonnier', 0, 2.52, m, k % 2 ? 0 : .6);
      }
      if (c > 0) { prop(v, 'desserte', { x: 1.38, s: .75 }); bloc(v, 1.1, 1.67, .3, 1.2, 0, .95); sac(v, 1.36, .95, .75, 'chapeau'); } else { placard(v, 1, .62); sac(v, -1.36, 0, v.len - .8, 'valise', .2); }
      placard(v, -c, v.len - .62);
    },

    // Fourgon à bagages : un petit labyrinthe de caisses
    fourgon(v, r, o) {
      const A = 1.5, P = 1.8, n = o.n || 5 + (r() * 2 | 0); v.len = 2 * A + n * P; v.voie = [[0, 0]];
      let c = r() < .5 ? -1 : 1; const malles = melange(r, [...Array(n).keys()]).slice(0, 2 + (r() < .5 ? 1 : 0));
      for (let k = 0; k < n; k++) {
        const m = A + (k + .5) * P, bord = c * .55; v.voie.push([m, c * 1.12]);
        if (malles.includes(k)) {
          prop(v, 'armoire', { x: bord - c * .42, s: m }); bloc(v, bord, bord - c * .84, m - .36, m + .36, 0, 2, 'cache'); cache(v, 'malle', bord - c * .42, 1.4, m, Math.PI, bord - c * .42, m - .68);
          caisse(v, bord - c * .88, -c * W, m - .4, m + .4, parmi(r, [.8, 1.3, 1.9]));
        } else {
          const x1 = bord - c * (.7 + r() * .3), h1 = parmi(r, [.65, .9, 1.4]), h2 = parmi(r, [.9, 1.5, 2.1]);
          caisse(v, bord, x1, m - .38, m + .38, h1); caisse(v, x1 - c * .04, -c * W, m - .4, m + .4, h2);
          if (h1 < 1) sac(v, (bord + x1) / 2, h1, m, parmi(r, ['valise', 'malle', 'sac']), r() * .4 - .2);
        }
        if (k && r() < .5) sac(v, -c * 1.35, 0, m + P / 2, parmi(r, ['malle', 'valise']), Math.PI / 2);
        if (k % 2 === 0) lampe(v, 'baladeuse', c * .9, 2.1, m, r() < .3 ? 0 : .9);
        c = r() < .78 ? -c : c;
      }
      v.voie.push([v.len, 0]); lampe(v, 'baladeuse', 0, 2.15, v.len - .8, .9);
    },

    // Les dormeurs : ne pas courir, ne pas toucher les jambes
    dormeurs(v, r, o) {
      const places = GEN.salon(v, r, { n: 6, dorm: 1 }); let c = r() < .5 ? -1 : 1;
      for (const [k, cp, d, s] of places) {
        for (const [q, x] of [[0, .84], [1, 1.36]]) {
          if (r() > .62) continue;
          v.dorm.push({ x: cp * x, s: s + d * .3, dir: d, jambe: 0, allure: r() * 6 | 0, souffle: r() * 6, h: q ? 0 : 1 });
        }
      }
      // une jambe en travers de l'allée par rangée, un coup à gauche, un coup à droite
      for (let k = 0; k < 6; k++) {
        const s = 1.4 + k * 2.15 + .03; v.dorm = v.dorm.filter(z => !(Math.sign(z.x) === c && z.dir === 1 && Math.abs(z.s - s - .3) < .1 && z.h));
        v.dorm.push({ x: c * .84, s: s + .3, dir: 1, jambe: 1, px: c * .3, ps: s + .92, allure: r() * 6 | 0, souffle: r() * 6, h: 1 }); if (r() < .75) c = -c;
      }
      if (o.cle) { const z = v.dorm.filter(z => z.h && !z.jambe && z.s > 6), q = z.length ? parmi(r, z) : v.dorm.find(z => z.jambe && z.s > 6); q.cle = 1; v.cle = { k: 'dormeur', d: v.dorm.indexOf(q), x: q.x - Math.sign(q.x) * .1, y: .72, s: q.s + q.dir * .12 }; }
    },

    // Wagon postal : remettre trois colis dans la bonne case pour débloquer la porte
    postal(v, r) {
      v.len = 12.6; const c = r() < .5 ? -1 : 1; v.voie = [[0, 0], [2.6, c * .88], [9.8, c * .88], [v.len, 0]];
      prop(v, 'tri', { x0: -.42, x1: .42, s0: 3.3, s1: 9.2 }); bloc(v, -.42, .42, 3.3, 9.2, 0, .88);
      const sy = melange(r, [0, 1, 2, 3, 4, 5]);
      for (const d of [-1, 1]) { prop(v, 'casier', { cote: d, s0: 2.3, s1: 10.2 }); bloc(v, d * 1.36, d * W, 2.3, 10.2, 0, 2.15); }
      sy.forEach((y, k) => v.cases.push({ y, x: k < 3 ? -1.36 : 1.36, s: 3.6 + k % 3 * 2.65 }));
      const pose = melange(r, [[0, .88, 4.2], [0, .88, 6.2], [0, .88, 8.3], [1.35, 0, 1.6], [-1.35, 0, v.len - 1.5]]); melange(r, sy).slice(0, 3).forEach((y, k) => v.colis.push({ y, x: pose[k][0], h: pose[k][1], s: pose[k][2] }));
      for (const [x, s] of [[-1.25, .75], [1.25, v.len - .75]]) { prop(v, 'chariot', { x, s }); bloc(v, x - .4, x + .4, s - .42, s + .42, 0, .95, 'cache'); cache(v, 'chariot', x, .98, s, x > 0 ? Math.PI / 2 : -Math.PI / 2, x - Math.sign(x) * .75, s); }
      v.verrou = 'colis'; for (const s of [1, 4.2, 7, 9.8, v.len - .8]) lampe(v, 'plafonnier', 0, 2.52, s, .85);
      sac(v, 1.3, 0, 1.75, 'sac'); if (Math.abs(v.colis.find(q => q.s === 1.6)?.x || 0) > 1) v.sacs[0].x = -1.3, v.sacs[0].s = 1.8;
    },

    // Jardin d'hiver : une voiture de verre, calme
    serre(v, r) {
      v.len = 13.2; v.voie = [[0, 0]]; v.fen = { w0: 1.95, pas: 1.86, n: 6, l: .84, y0: .7, y1: 2.12 };
      for (const c of [-1, 1]) for (const [a, b] of [[1.5, 6.2], [7.2, 11.7]]) { prop(v, 'bac', { x0: c * 1.14, x1: c * W, s0: a, s1: b, g: r() * 1e6 | 0 }); bloc(v, c * 1.14, c * W, a, b, 0, .62); }
      prop(v, 'bac', { x0: -.32, x1: .32, s0: 4, s1: 6, g: 5, bas: 1 }); bloc(v, -.32, .32, 4, 6, 0, .5); prop(v, 'bac', { x0: -.32, x1: .32, s0: 8, s1: 9.6, g: 9, bas: 1 }); bloc(v, -.32, .32, 8, 9.6, 0, .5);
      const S = parmi(r, [9.1, 10.2, 4.4, 3]), a = 2.1 + r() * 1.6, b = 7.7 + r() * .5; v.orange = { x: 1.28, y: 1.3, s: S }; prop(v, 'oranger', { x: 1.42, s: S });
      cache(v, 'feuilles', -1.42, 1.1, a, -Math.PI / 2, -.82, a); cache(v, 'feuilles', 1.42, 1.1, b, Math.PI / 2, .82, b);
      prop(v, 'bancJardin', { x: -1.35, s: 6.7 }); bloc(v, -1.14, -W, 6.3, 7.1, 0, .5); sac(v, -1.38, .5, 6.7, 'chapeau');
      for (const s of [.8, 6.7, v.len - .8]) lampe(v, 'plafonnier', 0, 2.52, s, .5);
    },

    // Wagon plat : dehors, dans le vent
    plat(v, r) {
      v.len = 13.4; v.plein = true; v.voie = [[0, 0]]; let c = r() < .5 ? -1 : 1;
      for (let k = 0; k < 4; k++) {
        const m = 2.4 + k * 2.85, h = parmi(r, [1.35, 1.6, 1.9]); v.voie.push([m, c * 1.05]);
        caisse(v, c * .5, -c * 1.45, m - .55, m + .55, h); if (r() < .55) sac(v, c * -.3, h > 1.4 ? 0 : h, h > 1.4 ? m + .85 : m, 'malle', Math.PI / 2);
        c = r() < .8 ? -c : c;
      }
      v.voie.push([v.len, 0]);
      for (const d of [-1, 1]) { const trou = melange(r, [1, 2, 3, 4]).slice(0, 2); for (let k = 0; k < 6; k++) if (!trou.includes(k)) v.chaine.push([d, .1 + k * 2.2, .1 + (k + 1) * 2.2]); }
      prop(v, 'chaines', { l: v.chaine }); lampe(v, 'baladeuse', 1.25, 2.1, .4, .9); lampe(v, 'baladeuse', -1.25, 2.1, v.len - .4, .9);
    },

    // Voiture-bar : le seul endroit tranquille
    bar(v) {
      v.len = 13; v.voie = [[0, 0]]; v.fen = { w0: 2.2, pas: 2.15, n: 5, l: .62, y0: .95, y1: 1.95, cote: -1 };
      prop(v, 'comptoir', { x: .95, s0: 3.6, s1: 8.8 }); bloc(v, .72, 1.18, 3.6, 8.8, 0, 1.08); bloc(v, 1.18, W, 3.5, 3.62, 0, 1.08); bloc(v, 1.18, W, 8.78, 8.9, 0, 1.08);
      for (const s of [4.3, 5.4, 7.2, 8.2]) prop(v, 'tabouret', { x: .42, s }), bloc(v, .28, .56, s - .14, s + .14, 0, .72);
      for (const s of [3.2, 5.35, 7.5]) { banc(v, -1.66, -.95, s, 1); banc(v, -1.66, -.95, s + 1.95, -1); prop(v, 'table', { x0: -1.62, x1: -1.02, s: s + .97, l: .26, lampe: 1 }); bloc(v, -1.62, -1.02, s + .71, s + 1.23, 0, .78); lampe(v, 'table', -1.45, 1.02, s + .97, .5); }
      v.tasse = { x: .92, y: 1.15, s: 6.3 }; prop(v, 'samovar', { x: 1.42, s: 6.3 }); prop(v, 'gramophone', { x: 1.35, s: 1.2 }); bloc(v, 1.1, 1.67, .9, 1.5, 0, .8);
      sac(v, -1.35, 0, 1.3, 'malle'); sac(v, 1.3, 0, 10.6, 'valise'); sac(v, -1.35, 0, 11.6, 'sac');
      for (const s of [.9, 3.6, 6.3, 9, 12]) lampe(v, 'plafonnier', 0, 2.52, s, 1);
    },

    // La course : obstacles à contourner, poutres à passer accroupi
    fuite(v, r) {
      const A = 1.8, P = 2.65, n = 5; v.len = 2 * A + n * P; v.voie = [[0, 0]]; v.fen = { w0: A + P / 2, pas: P, n, l: .62, y0: .95, y1: 1.95 };
      let avant = ''; for (let k = 0; k < n; k++) {
        const t = avant = parmi(r, ['G', 'D', 'M', 'B'].filter(x => x !== avant)), m = A + (k + .5) * P;
        if (t === 'B') { prop(v, 'poutre', { s: m, g: r() }); bloc(v, -W, W, m - .12, m + .12, 1.02, 1.5, 'poutre'); }
        else {
          const [a, b] = t === 'G' ? [-W, .4] : t === 'D' ? [-.4, W] : [-.62, .62]; prop(v, 'obstacle', { x0: a, x1: b, s: m, k: parmi(r, ['banc', 'valises', 'caisses']), g: r() * 1e6 | 0 }); bloc(v, a, b, m - .32, m + .32, 0, 1.05);
        }
      }
      for (let k = 0; k < n; k++) lampe(v, 'plafonnier', 0, 2.52, A + (k + .5) * P, k % 2 ? .4 : .9);
    },

    // La cuisine : le Chef tourne autour de l'îlot ; la clé pend dans son dos, et la sonnette l'attire à l'entrée
    cuisine(v, r) {
      v.len = 14; v.voie = [[0, 0], [2.4, 0], [3, .85], [11, .85], [11.6, 0], [v.len, 0]]; v.fen = { w0: 3.55, pas: 2.3, n: 4, l: .5, y0: 1.28, y1: 1.98 };
      for (const [a, b] of [[3.2, 6.45], [7.55, 10.8]]) { prop(v, 'ilot', { x0: -.42, x1: .42, s0: a, s1: b, g: r() * 1e6 | 0 }); bloc(v, -.42, .42, a, b, 0, .94); }
      for (const c of [-1, 1]) { prop(v, 'fourneaux', { cote: c, s0: 2.3, s1: 11.7, g: r() * 1e6 | 0 }); bloc(v, c * 1.28, c * W, 2.3, 11.7, 0, .92); }
      v.sonnette = { x: 0, y: 1, s: 3.42 }; prop(v, 'suspendu', { s0: 3.4, s1: 10.6, g: r() * 1e6 | 0 }); pancarte(v, -1.2, 1.95, 'cuisine');
      melange(r, [[-1.45, 5.3], [1.45, 5.3], [-1.45, 8.9], [1.45, 8.9]]).slice(0, 3).forEach(([x, s], k) => sac(v, x, .92, s, k ? 'chapeau' : 'sac')); sac(v, 1.32, 0, 1.3, 'valise', .2);
      for (const s of [1.2, 4.8, 7, 9.2, 12.9]) lampe(v, 'plafonnier', 0, 2.52, s, s === 7 ? 1 : .8);
    },

    // Le vestiaire : les mannequins ne bougent que si personne ne les regarde
    costumes(v, r) {
      const A = 1.7, P = 2.15, n = 6; v.len = 2 * A + n * P; v.voie = [[0, 0]]; let c = r() < .5 ? -1 : 1;
      for (let k = 0; k < n; k++) {
        const m = A + (k + .5) * P; v.voie.push([m, c * 1.08]); prop(v, 'portant', { x0: Math.min(-c * W, c * .42), x1: Math.max(-c * W, c * .42), s: m, g: r() * 1e6 | 0 }); bloc(v, -c * W, c * .42, m - .24, m + .24, 0, 1.78);
        if (k) v.mann.push({ x: -c * (.55 + r() * .8), s: m + P / 2, ry: r() * 6.28, allure: k % 6 });
        if (r() < .55) sac(v, -c * 1.38, 0, m - P / 2 + .1, parmi(r, ['chapeau', 'malle', 'sac']), r() * .6 - .3);
        if (k % 2 === 0) lampe(v, 'baladeuse', c * .9, 2.12, m, r() < .25 ? 0 : .8); c = r() < .85 ? -c : c;
      }
      v.voie.push([v.len, 0]); pancarte(v, -Math.sign(v.voie[1][1]) * 1.15, 1.35, 'costumes'); lampe(v, 'plafonnier', 0, 2.52, v.len - .8, .7);
    },

    // Le salon des glaces : des vitres invisibles, un passager invisible. Seul le miroir dit la vérité.
    glaces(v, r) {
      const A = 1.9, P = 2.4, n = 5, c = v.cote = r() < .5 ? -1 : 1; v.len = 2 * A + n * P; v.voie = [[0, 0]]; v.miroir = { x: c * 1.64, sens: -c, s0: .7, s1: v.len - .7 }; let d = r() < .5 ? -1 : 1;
      for (let k = 0; k < n; k++) { const m = A + (k + .5) * P; v.voie.push([m, d * 1.08]); prop(v, 'vitreFantome', { x0: Math.min(-d * W, d * .55), x1: Math.max(-d * W, d * .55), s: m }); bloc(v, -d * W, d * .55, m - .05, m + .05, 0, H, 'glace'); d = r() < .7 ? -d : d; }
      v.voie.push([v.len, 0]); prop(v, 'miroirs', { c }); pancarte(v, -c * 1.2, 1.5, 'glaces'); sac(v, -c * 1.36, 0, A + P, 'valise', .2); sac(v, -c * 1.36, 0, A + P * 3, 'chapeau'); if (r() < .6) sac(v, -c * 1.36, 0, A + P * 4, 'sac');
      for (const s of [1, 4.2, 7.9, 11.6, v.len - 1]) lampe(v, 'plafonnier', 0, 2.52, s, .75);
    },

    // La salle des horloges : une seule marche encore, c'est elle qui donne l'heure de la porte
    horloge(v, r) {
      v.len = 12.6; v.voie = [[0, 0]]; v.fen = { w0: 2.55, pas: 2.5, n: 4, l: .5, y0: .95, y1: 1.95 }; const h = melange(r, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]).slice(0, 6), vie = 2 + (r() * 4 | 0);
      h.forEach((q, k) => { const c = k % 2 ? 1 : -1, s = 1.35 + (k >> 1) * 5 + (k % 2 ? 2.45 : 0); if (s < v.len - 1.2) { v.horloges.push({ x: c * 1.45, s, c, h: q, vit: 0 }); prop(v, 'comtoise', { c, s, h: q, k: v.horloges.length - 1 }); bloc(v, c * 1.18, c * W, s - .3, s + .3, 0, 2.2); } });
      const viv = v.horloges[Math.min(vie, v.horloges.length - 1)]; viv.vit = 1; v.heure = viv.h; v.verrou = 'heure'; v.cadran = { x: -1.0, y: 1.42, s: v.len - .16 }; v.chainette = { x: .95, y: 1.3, s: v.len - .16 }; prop(v, 'cadran', { x: -1.0, y: 1.42 }); prop(v, 'coucou', { x: .95 });
      pancarte(v, -.95, 2.5, 'horloge'); prop(v, 'etabli', { x0: -.36, x1: .36, s0: 5, s1: 7.2, g: r() * 1e6 | 0 }); bloc(v, -.36, .36, 5, 7.2, 0, .86); sac(v, 0, .86, 6.6, 'chapeau'); sac(v, -1.36, 0, 3.4 + r() * 1.6, 'sac'); sac(v, 1.36, 0, 9.8 + r() * .9, 'valise', .2);
      placard(v, 1, .62); for (const s of [1, 3.8, 6.2, 8.8, v.len - .8]) lampe(v, 'plafonnier', 0, 2.52, s, .75);
    },

    // Le poste d'aiguillage : quatre leviers, cinq feux, tout doit passer au vert
    aiguillage(v, r) {
      v.len = 12.4; const c = v.cote = r() < .5 ? -1 : 1; v.voie = [[0, 0], [2.4, -c * .4], [10, -c * .4], [v.len, 0]]; v.fen = { w0: 2.4, pas: 2.55, n: 4, l: .6, y0: 1.05, y1: 1.95 };
      let m, sol, dep; const F = 5, tous = 31; do { m = [0, 1, 2, 3].map(() => { let q = 0; const n = 2 + (r() * 2 | 0); while ([0, 1, 2, 3, 4].filter(b => q >> b & 1).length < n) q |= 1 << (r() * F | 0); return q; }); sol = 1 + (r() * 15 | 0); dep = tous; for (let k = 0; k < 4; k++) if (sol >> k & 1) dep ^= m[k]; const vus = new Set(); for (let q = 0; q < 16; q++) { let e = 0; for (let k = 0; k < 4; k++) if (q >> k & 1) e ^= m[k]; vus.add(e); } if (vus.size === 16 && (m[0] | m[1] | m[2] | m[3]) === tous && sol.toString(2).replace(/0/g, '').length > 1) break; } while (1);
      v.depart = dep; v.verrou = 'feux'; m.forEach((q, k) => { const s = 3.1 + k * 2; v.leviers.push({ x: c * 1.12, y: 1.05, s, m: q }); }); prop(v, 'pupitre', { c, s0: 2.3, s1: 9.9 }); bloc(v, c * .98, c * W, 2.3, 9.9, 0, .92);
      prop(v, 'plan', { c: -c, s: 6.2 }); placard(v, -c, 1.6); placard(v, -c, v.len - 1.3); sac(v, -c * 1.36, 0, 4.2, 'valise', .15); sac(v, c * 1.36, 0, 1.3, 'sac'); sac(v, -c * 1.36, 0, 8.4, 'chapeau'); pancarte(v, c * 1.2, 2, 'aiguillage');
      for (const s of [1, 3.8, 6.2, 8.8, v.len - .8]) lampe(v, 'plafonnier', 0, 2.52, s, .7);
    },

    // La voiture éventrée : un flanc arraché, des planches au-dessus des roues, et le vent
    eventree(v, r) {
      const n = 4, A = 2.2, P = 2.5, c = v.cote = r() < .5 ? -1 : 1; v.len = 2 * A + n * P; v.voie = [[0, 0]]; v.dechire = { c, s0: 1.7, s1: v.len - 1.7 }; v.fen = { w0: A + P / 2, pas: P, n, l: .6, y0: .95, y1: 1.95, cote: -c }; let d = r() < .5 ? -1 : 1;
      for (let k = 0; k < n; k++) { const a = A + k * P, b = a + 1.95, x = d * (.35 + r() * .55); v.voie.push([a, x], [b, x]); v.trous.push({ x0: -W, x1: x - .34, s0: a, s1: b }, { x0: x + .34, x1: W, s0: a, s1: b }); d = -d; }
      v.voie.push([v.len, 0]); prop(v, 'plancher', {}); pancarte(v, c * 1.2, 1.3, 'eventree'); sac(v, -c * 1.36, 0, 1.4, 'valise', .1); sac(v, -c * 1.36, 0, v.len - 1.2, 'malle', .1); lampe(v, 'plafonnier', 0, 2.52, .9, .8); lampe(v, 'baladeuse', -c * 1.2, 2.1, 6.4, .6); lampe(v, 'plafonnier', 0, 2.52, v.len - .9, .9);
    },

    // La bibliothèque : le livre ouvert de l'entrée montre un dessin ; un gros volume porte le même au dos, et c'est lui qui fait glisser le rayonnage de la sortie
    biblio(v, r) {
      const c = v.cote = r() < .5 ? -1 : 1, b = parmi(r, ['#7a4a2e', '#6a3b2a', '#8f5c36', '#54402f', '#9c6a40']), Z = [1.5, 8.3], l = 3.6; v.len = 13.4; v.voie = [[0, 0], [2.7, 0], [3.4, c * .86], [4.6, c * .9], [8.6, 0], [10, -c * .86], [11.2, 0], [v.len, 0]]; v.fen = { w0: 5.98, pas: 1.52, n: 2, l: .5, y0: .95, y1: 1.95 };
      for (const d of [-1, 1]) for (const a of Z) { prop(v, 'etagere', { c: d, s0: a, s1: a + l, g: G(r), b }); bloc(v, d * 1.41, d * W, a, a + l, 0, 2.13); }
      for (const [d, s] of [[-c, 3.4], [c, 10]]) { prop(v, 'etagereT', { ...trie(d * 1.41, -d * .30), s, g: G(r), b }); bloc(v, d * 1.41, -d * .30, s - .2, s + .2, 0, 2.13); }
      prop(v, 'lutrin', { x: -c * .86, s: 1.15, ry: c * .34, k: 0, d: 1 }); const lut = v.props.at(-1); bloc(v, -c * .60, -c * 1.12, .95, 1.4, 0, 1.2); prop(v, 'grandeTable', { x0: -.42, x1: .42, s0: 5.9, s1: 7.7, g: G(r) }); bloc(v, -.42, .42, 5.9, 7.7, 0, .77, 'nappe'); cache(v, 'table', 0, .34, 6.8, -c * Math.PI / 2, c * .78, 6.8);
      prop(v, 'fauteuil', { x: -c * 1.28, s: 6.75, ry: c * 1.25, tn: parmi(r, ['#7a3a34', '#3f6a5a', '#8a6a34', '#4a4a72']) }); bloc(v, -c * .94, -c * W, 6.4, 7.1, 0, .95); prop(v, 'globe', { x: -c * 1.32, s: 5.55 }); bloc(v, -c * 1.12, -c * 1.52, 5.35, 5.75, 0, 1); prop(v, 'echelle', { c, s: 4.5, a: 1.6, b: 5 });
      const sy = melange(r, [0, 1, 2, 3, 4, 5]), P = []; for (const d of [-1, 1]) for (const a of Z) for (const q of [.5, .95, 1.7, 2.05, 2.9, 3.25]) if (!(d === -c && Math.abs(a + q - 3.4) < .5) && !(d === c && Math.abs(a + q - 10) < .5) && !(d === c && Math.abs(a + q - 4.5) < .42)) P.push([d, a + q]);
      melange(r, P); for (const [d, s] of P) { if (v.livres.length > 5) break; if (v.livres.some(q => q.c === d && Math.abs(q.s - s) < .8)) continue; v.livres.push({ c: d, x: d * 1.352, y: parmi(r, [.894, 1.268, 1.268, 1.642]), s, sy: sy[v.livres.length] }); }
      v.signe = parmi(r, v.livres).sy; lut.k = v.signe; v.verrou = 'livre'; v.glisse = r() < .5 ? -1 : 1; placard(v, -v.glisse, 12.52); sac(v, .02, .773, 7.2, 'chapeau'); sac(v, c * 1.2, 0, 7.4, 'sac', .2); sac(v, v.glisse * 1.3, 0, 12.3, 'valise', .1);
      for (const s of [1, 3.4, 6.8, 10, 12.4]) lampe(v, 'plafonnier', 0, 2.52, s, s === 6.8 ? .9 : .7);
    },

    // La salle de jeux : trois gobelets, une clé, un croupier qui ne cligne jamais des yeux
    jeux(v, r) {
      const c = v.cote = r() < .5 ? -1 : 1, a = parmi(r, [['#2f8a5a', '#2f7a56'], ['#2f6a9a', '#c8863a'], ['#9a3040', '#2f6a6a']]); v.len = 13.8; v.voie = [[0, 0], [2.2, 0], [2.8, c * 1.12], [5.2, c * 1.12], [6.4, c * .4], [8.2, -c * .2], [9.6, -c * .1], [v.len, 0]]; v.fen = { w0: 2.55, pas: 2.2, n: 5, l: .54, y0: .95, y1: 1.95 };
      prop(v, 'billard', { x0: -.64, x1: .64, s0: 2.7, s1: 5.2, g: G(r), tn: a[0], a: a[1] }); bloc(v, -.64, .64, 2.7, 5.2, 0, .86, 'nappe'); cache(v, 'billard', 0, .36, 3.95, -c * Math.PI / 2, c * 1.02, 3.95);
      for (const [d, s] of [[-c, 7.35], [-c, 10.1]]) { prop(v, 'tableRonde', { x: d * 1.06, s, g: G(r), tn: a[0] }); bloc(v, d * .66, d * 1.46, s - .4, s + .4, 0, .76, 'nappe'); for (const q of [-1, 1]) { prop(v, 'chaise', { x: d * 1.08, s: s + q * .72, dir: -q }); bloc(v, d * .88, d * 1.28, s + q * .72 - .2, s + q * .72 + .2, 0, .95); } }
      cache(v, 'nappe', -c * 1.06, .4, 7.35, -c * Math.PI / 2, -c * .34, 7.35); prop(v, 'echiquier', { x: c * 1.24, s: 7.9, g: G(r) }); bloc(v, c * .94, c * 1.54, 7.6, 8.2, 0, .74); for (const q of [-1, 1]) { prop(v, 'chaise', { x: c * 1.24, s: 7.9 + q * .62, dir: -q }); bloc(v, c * 1.04, c * 1.44, 7.9 + q * .62 - .2, 7.9 + q * .62 + .2, 0, .95); }
      prop(v, 'cible', { c: -c, s: 12.5, g: G(r) }); prop(v, 'queues', { c: -c, s: 1.12, g: r() * 5 | 0 }); const S = 11.15; prop(v, 'bonneteau', { x: c * 1.15, s: S, c }); bloc(v, c * .87, c * W, S - .64, S + .64, 0, 1.3); v.jeu = { c, x: c * 1.07, y: .794, s: S }; v.verrou = 'jeu'; pancarte(v, c * 1.22, 1.85, 'jeux');
      sac(v, 0, 0, 6.3, 'chapeau'); sac(v, -c * 1.35, 0, 5.9, 'valise', .2); sac(v, c * 1.3, 0, 12.7, 'sac'); for (const s of [1, 6.6, 9, 12.9]) lampe(v, 'plafonnier', 0, 2.52, s, .7); lampe(v, 'aucune', 0, 1.55, 3.95, .9); lampe(v, 'aucune', c * .6, 2.1, S, .55);
    },

    // Le cinéma : on ne passe pas debout devant le film
    cinema(v, r) {
      const c = v.cote = r() < .5 ? -1 : 1, n = 6 + (r() * 2 | 0), P = 1.14, t = parmi(r, ['#b8303e', '#a83a5a', '#2f6a78', '#c07a2a', '#5a4a8a']); v.len = 3.1 + n * P + 2.7; v.voie = [[0, 0]]; v.teinte = [.86, .90, 1.0]; const libres = [];
      v.proj = { x: c * 1.0, s: 1.35 }; prop(v, 'projecteur', v.proj); bloc(v, c * .74, c * 1.28, 1.0, 1.7, 0, 1.9); v.ecran = { s: v.len - 1.35 }; prop(v, 'ecran', { s: v.ecran.s, tn: t }); bloc(v, -W, W, v.ecran.s - .05, v.ecran.s + .04, 1.0, 2.4, 'poutre');
      for (let k = 0; k < n; k++) for (const d of [-1, 1]) { const s = 3.0 + k * P; let plie = 0; for (const [j, x] of [[0, .82], [1, 1.38]]) { if (r() < .40) v.public.push({ x: d * x, s: s + .26, allure: r() * 6 | 0, souffle: r() * 6 }); else if (r() < .35) plie |= 1 << j; else libres.push([d * x, s + .27]); } prop(v, 'fauteuils', { c: d, s, tn: t, plie }); bloc(v, d * .54, d * 1.66, s - .07, s + .5, 0, 1.0); }
      melange(r, libres).slice(0, 3).forEach(([x, s], k) => sac(v, x, .455, s, k ? 'sac' : 'chapeau', r() * .5 - .25)); sac(v, -c * 1.32, 0, v.len - .7, 'valise', .2); placard(v, -c, .62); pancarte(v, -c * 1.2, 2.1, 'cinema');
      lampe(v, 'aucune', 0, 1.7, v.ecran.s - .7, 1.5); lampe(v, 'aucune', 0, 1.9, v.ecran.s - 3.6, .35); lampe(v, 'aucune', c * .9, 1.6, 1.5, .4); lampe(v, 'plafonnier', 0, 2.52, .7, .35); lampe(v, 'plafonnier', 0, 2.52, v.len - .6, .4);
    },

    // Les bains : la vapeur tient la porte ; trois robinets à fermer, trois jets à esquiver
    bains(v, r) {
      const c = v.cote = r() < .5 ? -1 : 1; v.len = 13.6; v.voie = [[0, 0], [4.4, 0], [5.2, c * 1.0], [7.9, c * 1.0], [8.7, 0], [v.len, 0]]; v.fen = { w0: 2.3, pas: 2.25, n: 5, l: .46, y0: 1.32, y1: 1.98 }; v.bassin = { x0: -.62, x1: .62, s0: 5.1, s1: 8 }; prop(v, 'bassin', v.bassin); bloc(v, -.62, .62, 5.1, 8, 0, .5);
      for (const [d, s] of [[c, 3.05], [-c, 10.35]]) { prop(v, 'baignoire', { x: d * 1.22, s, g: G(r) }); bloc(v, d * .84, d * 1.6, s - .8, s + .8, 0, .66, 'cache'); cache(v, 'bain', d * 1.22, .92, s, d * Math.PI / 2, d * .5, s); }
      v.robinets = [{ x: -c * 1.46, y: 1.2, s: 2.35 }, { x: c * 1.46, y: 1.2, s: 6.7 }, { x: c * 1.46, y: 1.2, s: 10.5 }]; v.jets = [{ s: 4.35 }, { s: 8.75 }, { s: 12.05 }]; prop(v, 'tuyaux', {}); v.mano = { x: c * 1.08, y: 1.5 }; prop(v, 'manometre', v.mano); prop(v, 'serviettes', { c: -c, s: 6.75, g: r() * 9 | 0 }); if (r() < .6) prop(v, 'serviettes', { c, s: 8.0 + .9, g: r() * 9 | 0 });
      v.verrou = 'robinets'; v.brume = 1; pancarte(v, -c * 1.22, 1.3, 'bains'); sac(v, c * 1.3, 0, 4.55, 'sac', .2); sac(v, -c * 1.3, 0, 8.6, 'chapeau'); sac(v, -c * 1.32, 0, 12.7, 'valise', .1); for (const s of [1, 3.6, 6.5, 9.5, 12.7]) lampe(v, 'plafonnier', 0, 2.52, s, .8);
    },

    // Le wagon des jouets : trois cubes à ranger, des peluches qui suivent du regard, des diables à ressort
    jouets(v, r) {
      const c = v.cote = r() < .5 ? -1 : 1; v.len = 13.4; v.voie = [[0, 0], [2.3, 0], [3.1, c * 1.0], [4.4, c * .7], [8.4, -c * .5], [10.1, -c * 1.0], [11.2, 0], [v.len, 0]];
      for (const [d, s] of [[-c, 3.1], [c, 10.1]]) { prop(v, 'cubes', { ...trie(d * W, -d * .34), s0: s - .2, s1: s + .2, h: 1.44, g: G(r) }); bloc(v, d * W, -d * .34, s - .2, s + .2, 0, 1.46); }
      const sy = melange(r, [0, 1, 2, 3, 4, 5]); sy.forEach((y, k) => v.cases.push({ y, x: k < 3 ? -1.36 : 1.36, s: 5.0 + k % 3 * 1.2 })); for (const d of [-1, 1]) { prop(v, 'rangement', { c: d, s0: 4.4, s1: 8, g: G(r) }); bloc(v, d * 1.36, d * W, 4.4, 8, 0, 1.47); }
      const pose = melange(r, [[c * 1.05, 0, 1.75], [-c * 1.2, 0, 3.75], [0, 0, 9.0], [c * 1.2, 0, 9.4], [-c * 1.05, 0, 11.3], [c * .9, 0, 11.4]]); melange(r, sy).slice(0, 3).forEach((y, k) => v.colis.push({ y, x: pose[k][0], h: pose[k][1], s: pose[k][2] })); v.cubes = 1; v.verrou = 'colis';
      v.piste = { x: 0, s: 6.2, a: .74, b: 1.5 }; prop(v, 'voie', v.piste); prop(v, 'cheval', { x: -c * 1.12, s: 1.9, ry: c * .5 }); bloc(v, -c * .86, -c * 1.38, 1.35, 2.45, 0, 1.1); prop(v, 'maison', { c, s: 12.5 }); bloc(v, c * 1.25, c * W, 11.9, 13.1, 0, 1.7);
      const T = melange(r, ['#a8703f', '#d9b27a', '#7a5236', '#8fa8b8', '#d08a9a']); v.ours = [{ x: -c * 1.18, y: 0, s: 12.5, k: 2.1, ry: c * -2.2 }, { x: c * 1.52, y: 1.47, s: 5.6, k: .82, ry: c * 1.57 }, { x: -c * 1.52, y: 1.47, s: 6.8, k: .82, ry: -c * 1.57 }, { x: c * 1.3, y: 0, s: 3.9, k: 1.35, ry: c * 2.3 }].map((q, k) => ({ ...q, tn: T[k] })); for (const q of v.ours) prop(v, 'ours', { ...q, sans: 1 }); bloc(v, -c * .8, -c * 1.56, 12.1, 12.9, 0, 1.1);
      v.diables = [{ x: c * 1.32, s: 2.45, ry: c * 1.9 }, { x: -c * 1.32, s: 9.35, ry: -c * 1.3 }]; for (const q of v.diables) { prop(v, 'diable', q); bloc(v, q.x - .21, q.x + .21, q.s - .21, q.s + .21, 0, .44); }
      prop(v, 'coffre', { x: -c * 1.22, s: .72, ry: -c * Math.PI / 2 }); bloc(v, -c * .88, -c * W, .26, 1.18, 0, .8, 'cache'); cache(v, 'coffre', -c * 1.22, .62, .72, -c * Math.PI / 2, -c * .5, .72); pancarte(v, c * 1.22, 1.1, 'jouets');
      sac(v, 0, 0, 4.0, 'chapeau'); sac(v, c * .8, 0, 12.2, 'sac', .3); for (const s of [1, 3.7, 6.3, 8.9, 12.4]) lampe(v, 'plafonnier', 0, 2.52, s, .85);
    },

    // L'aquarium : la clé est au fond du bassin, et un brochet en fait le tour
    aquarium(v, r) {
      const c = v.cote = r() < .5 ? -1 : 1; v.len = 13; v.teinte = [.58, .86, 1.0]; v.voie = [[0, 0], [2.6, -c * .5], [4, -c * .5], [5.4, c * .9], [7.6, c * .9], [8.8, -c * .5], [10.6, -c * .5], [v.len, 0]];
      for (const d of [-1, 1]) for (const [a, b] of [[1.5, 5.1], [7.9, 11.5]]) { prop(v, 'cuves', { c: d, s0: a, s1: b }); v.cuves.push({ c: d, s0: a, s1: b }); bloc(v, d * 1.18, d * W, a, b, 0, 2.3); }
      v.colonnes = [{ x: c * .34, s: 3.3, r: .24, g: G(r) }, { x: c * .34, s: 9.7, r: .24, g: G(r) }]; for (const q of v.colonnes) { prop(v, 'colonne', q); bloc(v, q.x - .3, q.x + .3, q.s - .3, q.s + .3, 0, H); }
      v.vasque = { x: 0, s: 6.5, a: .56, b: .92, g: G(r) }; prop(v, 'vasque', v.vasque); bloc(v, -.52, .52, 5.66, 7.34, 0, .76); v.verrou = 'cle'; v.cle = { k: 'vasque', x: 0, y: .46, s: 6.5 }; pancarte(v, -c * 1.24, .95, 'aquarium');
      sac(v, c * 1.4, 0, 5.75, 'sac', .1); sac(v, -c * 1.4, 0, 7.3, 'valise', .1); sac(v, c * 1.3, 0, 12.2, 'chapeau'); for (const s of [3.3, 9.7]) for (const d of [-1, 1]) lampe(v, 'aucune', d * .95, 1.5, s, .55); lampe(v, 'plafonnier', 0, 2.52, 6.5, .7); lampe(v, 'plafonnier', 0, 2.52, .8, .6); lampe(v, 'plafonnier', 0, 2.52, v.len - .8, .6);
    },

    tender(v) {
      v.len = 7; v.plein = true; v.voie = [[0, 0]];
      for (const c of [-1, 1]) { prop(v, 'charbon', { x0: c * .62, x1: c * W, s0: .5, s1: 6.6 }); bloc(v, c * .62, c * W, .4, 6.7, 0, 1.4); }
      v.charbon = { x: 0, y: 1, s: 5.4 }; lampe(v, 'baladeuse', 1.2, 2.2, 6.5, .9);
    },
    loco(v) {
      v.len = 4.4; v.voie = [[0, 0]]; v.fen = { w0: 1.9, pas: 2, n: 1, l: .55, y0: 1.05, y1: 1.95 };
      prop(v, 'chaudiere', {}); bloc(v, -W, W, 3.35, 4.4, 0, H); bloc(v, -W, -1.15, .6, 3.4, 0, .75); bloc(v, 1.15, W, .6, 3.4, 0, .75);
      v.vannes = [{ x: -1.05, y: 1.35, s: 3.3 }, { x: 0, y: 1.75, s: 3.3 }, { x: 1.05, y: 1.35, s: 3.3 }]; v.frein = { x: 1.05, y: 1.05, s: 2.3 }; v.foyer = { x: 0, y: .6, s: 3.3 };
      lampe(v, 'baladeuse', 0, 2.3, 1.2, .8);
    }
  };

  /* ---------- Ce qui peut arriver à une voiture ordinaire ---------- */
  const ETATS = {
    gel(v, r) { v.gel = 1; v.teinte = [.74, .88, 1.12]; prop(v, 'glacons', { g: G(r) }); v.lampes.forEach(l => l.i *= .85); },
    noel(v, r) { prop(v, 'guirlandes', { g: G(r), noel: 1 }); coin(v, r, (x, s) => { prop(v, 'sapin', { x, s, g: G(r), k: 1 }); bloc(v, x - .3, x + .3, s - .3, s + .3, 0, 1.5); }); },
    fete(v, r) { prop(v, 'guirlandes', { g: G(r) }); for (const [x, s] of v.props.filter(q => q.t === 'banc' || q.t === 'chaise').slice(0, 40).filter(() => r() < .16).slice(0, 4).map(q => [q.x ?? (q.x0 + q.x1) / 2, q.s])) prop(v, 'ballons', { x, s, y: 1.85, b: q => q, g: G(r) }); for (const p of v.props) if (p.t === 'ballons') p.b = 1.0; },
    abandon(v, r) { v.panne = 1; prop(v, 'toiles', { g: G(r) }); v.lampes.forEach(l => { if (r() < .42) l.i = 0; }); },
    jungle(v, r) { v.teinte = [.93, 1.0, .60]; prop(v, 'lianes', { g: G(r) }); v.lampes.forEach(l => l.i *= .8); },
    rouge(v) { v.teinte = [1.0, .20, .11]; v.lampes.forEach(l => l.i *= 1.15); },
    inonde(v, r) { v.eau = .13; v.teinte = [.84, .96, .92]; for (let k = 0; k < 5; k++) { const s = 1.2 + (v.len - 2.4) * (k + r()) / 5; v.bateaux.push({ x: chemin(v, s) + (r() - .5) * .5, s }); } },
    // Elle a fait un tour sur elle-même : le mobilier pend du plafond, les lampes poussent du sol
    envers(v, r) {
      const Y = H; v.droit = { ...v, lampes: v.lampes.map(l => ({ ...l })), props: v.props.slice() }; v.lampes.forEach((l, k) => { if (l.y > 2.2) { l.x = v.droit.lampes[k].x = k % 2 ? .36 : -.36; if (!l.i) l.i = v.droit.lampes[k].i = .8; } }); v.envers = 1; v.caches = []; v.dorm = [];
      for (const m of v.murs) [m.y0, m.y1, m.x0, m.x1] = [Y - m.y1, Y - m.y0, -m.x1, -m.x0]; for (const l of v.lampes) { l.x = -l.x; l.y = Y - l.y; if (l.y < .4) bloc(v, l.x - .13, l.x + .13, l.s - .13, l.s + .13, 0, .5); } v.fen = { ...v.fen, y0: Y - v.fen.y1, y1: Y - v.fen.y0 };
      v.sacs.forEach((q, k) => { q.y = .02 + .10 * (Math.abs(q.x) > 1.2 ? 1 : 0); q.x = (k % 2 ? 1 : -1) * (.95 + r() * .3); q.s = 1.5 + (v.len - 3) * (k + .2 + r() * .6) / v.sacs.length; q.rot = r() * 6; }); v.voie = [[0, 0]];
    }
  };
  // Un coin libre près d'une porte, là où il n'y a ni placard ni meuble
  function coin(v, r, f) { const P = melange(r, [[-1.22, .72], [1.22, .72], [-1.22, v.len - .72], [1.22, v.len - .72]]).find(([x, s]) => !v.murs.some(m => m.y0 < 1 && m.x0 < x + .36 && m.x1 > x - .36 && m.s0 < s + .36 && m.s1 > s - .36) && !v.sacs.some(q => Math.hypot(q.x - x, q.s - s) < .6) && Math.abs(chemin(v, s) - x) > .7); if (P) f(...P); }
  const VA = { gel: ['couloir', 'salon', 'resto', 'fourgon'], noel: ['salon', 'resto'], fete: ['salon', 'resto'], abandon: ['couloir', 'salon', 'resto', 'fourgon'], jungle: ['couloir', 'salon', 'resto', 'fourgon'], rouge: ['couloir', 'salon', 'resto', 'fourgon'], inonde: ['couloir', 'salon', 'resto', 'fourgon'], envers: ['salon'] };

  /* ---------- Le plan du train ---------- */
  // Tout est tiré de la graine : l'ordre des voitures, les courses, les bars, les évènements, les états, le ciel. Rien n'est à la même place deux fois.
  // Le chiffre est la première place permise : les plus méchantes attendent un peu.
  const SPECIALES = { serre: 2, postal: 2, biblio: 2, cinema: 2, jouets: 2, aquarium: 2, bains: 3, jeux: 3, horloge: 4, aiguillage: 4, dormeurs: 4, plat: 5, eventree: 6, costumes: 7, glaces: 7, cuisine: 8 }, ORDINAIRES = ['couloir', 'salon', 'resto', 'fourgon'], FAMILLE = { postal: 'tri', jouets: 'tri', plat: 'dehors', eventree: 'dehors', serre: 'calme' };
  const EVS = { ctrl: ['couloir', 'salon', 'resto', 'fourgon', 'postal', 'aiguillage', 'biblio', 'jeux', 'serre'], face: ['couloir', 'salon', 'resto'], tunnel: ['couloir', 'salon', 'resto', 'fourgon', 'horloge'], voix: ['couloir', 'salon', 'resto', 'fourgon', 'horloge', 'biblio', 'postal', 'jouets', 'dormeurs'] };
  function plan(g) {
    const r = de(g, 77, 5), P = Array.from({ length: N + 1 }, () => ({ t: '', o: {} })), met = (i, t, o = {}) => { P[i] = { t, o }; };
    met(0, parmi(r, ['couloir', 'couloir', 'salon', 'fourgon', 'resto']), { debut: 1, n: 4 }); if (P[0].t === 'fourgon') P[0].o.n = 5; if (r() < .62) P[0].o.etat = parmi(r, ['gel', 'noel', 'fete', 'jungle', 'rouge', 'abandon', 'inonde'].filter(e => VA[e].includes(P[0].t))); met(29, 'tender'); met(30, 'loco');
    const fin = 2 + (r() * 3 | 0), b1 = 8 + (r() * 4 | 0), b2 = b1 + 9 + (r() * 3 | 0); for (let k = 29 - fin; k < 29; k++) met(k, 'fuite'); met(b1, 'bar'); met(b2, 'bar');
    const course = (a, b, n) => { const j = b - a - n + 1; if (j < 1) return; const k = a + (r() * j | 0); for (let q = 0; q < n; q++) met(k + q, 'fuite'); }; course(b1 + 3, b2 - 2, 2 + (r() * 2 | 0)); if (r() < .45) (r() < .5 ? course(5, b1 - 2, 2) : course(b2 + 3, 26 - fin, 2)); // au moins une course au milieu, parfois deux
    // spéciales et ordinaires, sans jamais plus de deux de suite
    const S = melange(r, Object.keys(SPECIALES)), libres = P.map((q, i) => q.t ? -1 : i).filter(i => i > 0), voulu = 11 + (r() * 3 | 0); let pris = 0, suite = 0, sage = 0; const usage = {}, vus = P[0].t;
    libres.forEach((i, j) => {
      const av = P[i - 1].t, reste = libres.length - j, p = (voulu - pris) / reste, fam = FAMILLE[av], ok = S.filter(t => SPECIALES[t] <= i && t !== av && !(fam && FAMILLE[t] === fam)); if (i === 1) suite = 9; // la première est toujours ordinaire
      if (ok.length && pris < voulu && suite < 2 && (sage > 1 || r() < p * 1.12)) { const t = ok[0]; S.splice(S.indexOf(t), 1); met(i, t); pris++; suite++; sage = 0; return; }
      const O = ORDINAIRES.filter(t => t !== av), m = Math.min(...O.map(t => usage[t] || 0)), t = parmi(r, O.filter(t => (usage[t] || 0) <= m + (r() < .3 ? 1 : 0))); usage[t] = (usage[t] || 0) + 1; met(i, t); suite = 0; sage++;
    }); void vus;
    // évènements : les quatre se présentent un par un, dans un ordre tiré au sort, puis se mêlent
    const E = melange(r, ['ctrl', 'face', 'tunnel', 'voix']), attente = [...E]; let dernier = -9;
    for (let i = 2; i < 29 - fin; i++) { const { t, o } = P[i]; if (['bar', 'fuite', ''].includes(t)) continue; const ordi = ORDINAIRES.includes(t), possibles = q => EVS[q].includes(t); o.ev = [];
      const n = attente.find(possibles); if (n && i - dernier > (i > 9 ? 0 : 1) && (ordi || r() < .4)) { o.ev.push(n); attente.splice(attente.indexOf(n), 1); dernier = i; }
      else if (!attente.length || i > 7) { const q = E.filter(e => !attente.includes(e) && possibles(e)), max = i < b1 ? 1 : i < b2 ? 1 : 2; if (q.length && r() < (ordi ? .72 : .34)) { melange(r, q); o.ev = q.slice(0, max === 2 && r() < .55 ? 2 : 1); } } }
    // serrures, voitures sans lumière, états
    const H2 = melange(r, Object.keys(ETATS)).sort((a, b) => (a === P[0].o.etat) - (b === P[0].o.etat)); let cles = 0;
    for (let i = 1; i < 29 - fin; i++) { const { t, o } = P[i]; if (t === 'dormeurs') { o.noir = r() < .6; o.cle = r() < .6; } if (['cinema', 'costumes', 'serre'].includes(t) && r() < .4) o.cle = 1; if (!ORDINAIRES.includes(t)) continue; if (i > 1 && r() < (cles < 2 && i > 8 ? .7 : .42)) { o.cle = 1; cles++; }
      if (r() < .74) { const k = H2.findIndex(e => VA[e].includes(t) && !(e === 'envers' && (i < 4 || o.ev?.some(q => q !== 'tunnel' && q !== 'voix')))); if (k >= 0) { o.etat = H2.splice(k, 1)[0]; if (!H2.length) H2.push(...melange(r, Object.keys(ETATS))); } } if (i > 4 && !o.etat && r() < .4) o.noir = 1; }
    // le ciel, par longues bandes, et deux gares où l'on ne s'arrête pas
    const ciel = []; let q = '', reste = 0; for (let i = 0; i <= N; i++) { if (reste-- <= 0) { q = parmi(r, ['clair', 'aurore', 'aurore', 'village', 'village', 'tempete', 'clair', 'etoiles'].filter(x => x !== q)); reste = 2 + (r() * 3 | 0); } ciel.push(i >= 29 - fin + 1 ? 'aube' : q); } ciel[0] = parmi(r, ['clair', 'village', 'etoiles', 'aurore', 'tempete']);
    const quai = i => i > 1 && i < 29 - fin && !['fuite', 'plat', 'bar', 'eventree'].includes(P[i].t), g1 = melange(r, [...Array(b1).keys()].filter(quai))[0], g2 = melange(r, Array.from({ length: b2 - b1 }, (_, k) => b1 + k).filter(quai))[0];
    return { P, bars: [b1, b2], fin: 29 - fin, ciel, gares: [g1, g2].filter(x => x), livrees: Array.from({ length: 4 }, () => melange(r, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9])).flat() };
  }
  const LOTS = [['rien', 12], ['pieces', 39], ['billet', 6], ['chocolat', 11], ['petard', 8], ['carte', 18], ['thermos', 4], ['reveil', 2]];
  function tirer(r) { let q = r() * 100; for (const [k, p] of LOTS) if ((q -= p) < 0) return k; return 'rien'; }

  const cacheTrains = new Map();
  function train(g) {
    if (cacheTrains.has(g)) return cacheTrains.get(g);
    const PL = plan(g), L = []; Object.assign(L, { bars: PL.bars, fin: PL.fin, ciel: PL.ciel, gares: PL.gares }); let s0 = 0, carte = 0;
    for (let i = 0; i <= N; i++) {
      const r = de(g, i, 1), v = voiture(i), { t, o } = PL.P[i]; v.type = t; v.livree = PL.livrees[i] === PL.livrees[i - 1] ? (PL.livrees[i] + 3) % 10 : PL.livrees[i]; v.graine = r() * 999 | 0; v.noir = !!o.noir; v.cote = 1; v.ciel = PL.ciel[i];
      GEN[t](v, r, o); if (o.etat) { v.etat = o.etat; ETATS[o.etat](v, r); }
      v.s0 = s0; s0 += v.len + GAP;
      // murs des deux bouts et soufflet
      if (!v.plein) { bloc(v, -W, -.5, 0, .1, 0, H, 'bout'); bloc(v, .5, W, 0, .1, 0, H, 'bout'); }
      if (i < 29) { bloc(v, -W, -.5, v.len - .1, v.len, 0, H, 'bout'); bloc(v, .5, W, v.len - .1, v.len, 0, H, 'bout'); }
      if (i < N) { bloc(v, -W - .3, -.62, v.len, v.len + GAP, 0, H, 'soufflet'); bloc(v, .62, W + .3, v.len, v.len + GAP, 0, H, 'soufflet'); }
      if (i === 0) { bloc(v, -.5, .5, 0, .1, 0, H, 'bout'); const q = v.caches[0]; v.reveil = t === 'couloir' ? { x: q.px, s: q.ps + .15, ry: (v.cote > 0 ? -1 : 1) * 1.58 } : t === 'salon' ? { x: 0, s: 2.5, ry: (r() < .5 ? -1 : 1) * 1.15 } : { x: 0, s: .75, ry: 0 }; }
      // évènements : délai après l'ouverture de la porte qui mène ici
      let d = 3500 + r() * 2500; (o.ev || []).forEach(k => { v.ev.push({ k, d: Math.round(d), cote: v.cote * (t === 'couloir' ? 1 : r() < .5 ? -1 : 1), o: (i * 7 + r() * 4) & 3 }); d += { ctrl: 27000, face: 23000, tunnel: 17000, voix: 13000 }[k] + r() * 3000; });
      // contenu des bagages
      v.sacs.forEach(q => { q.lot = tirer(r); q.p = 1 + (r() * (i > 9 ? 4 : 3) | 0); if (i > 4 && !['bar', 'fuite', 'cuisine', 'eventree', 'aquarium'].includes(t) && r() < (v.etat === 'abandon' ? .3 : .14)) { q.mord = true; q.lot = 'rien'; } if (q.lot === 'carte') q.carte = carte++ % 8; });
      if (t === 'bar') v.sacs.forEach((q, k) => q.lot = ['billet', 'petard', 'chocolat'][k]);
      if (i === 1 && v.sacs[0]) v.sacs[0].lot = 'billet';
      if (o.cle && t !== 'dormeurs') {
        v.verrou = 'cle'; const q = v.sacs.filter(q => !q.mord);
        if (r() < .7 && q.length) { const z = parmi(r, q); z.lot = 'cle'; v.cle = { k: 'sac', b: v.sacs.indexOf(z) }; }
        else { const c = r() < .5 ? -1 : 1; v.cle = { k: 'crochet', x: c * .72, y: 1.45, s: v.len - .16 }; }
      } else if (t === 'dormeurs' && o.cle) v.verrou = 'cle';
      if (t === 'cuisine') { v.verrou = 'cle'; v.cle = { k: 'chef' }; }
      if (t === 'cuisine' || t === 'glaces' || t === 'costumes') L[t] = i;
      L.push(v);
    }
    if (cacheTrains.size > 3) cacheTrains.clear(); cacheTrains.set(g, L); return L;
  }

  /* ---------- Les faits d'une partie ---------- */
  // Les dates sont en millisecondes depuis le départ (t). D : portes, F : ce que la gueule a mangé, B/J : bagages ouverts et jetés, S : stores,
  // K : clés, C : colis, O : objets uniques, X : contrôles, Z : dormeurs réveillés, V : vannes, E : frein,
  // A : leviers et aiguille de l'horloge (compteurs), N : coups de sonnette en cuisine, Y : les huit cartes montrées, b : boucles déjà faites.
  const DUREES = [6000, 18000, 4500, 30000];
  const partie = (g, n = 1, f = 0, t = 0, r = 1, b = 0) => ({ r, id: Math.random().toString(36).slice(2, 7), g, n, f, t, b, A: [0, 0, 0, 0, 0], N: [], Y: 0, D: Array(N).fill(0), F: [], B: Array(N + 1).fill(0), J: Array(N + 1).fill(0), S: Array(N + 1).fill(0), K: 0, C: Array(N + 1).fill(0), O: 0, X: [], Z: [], V: [0, 0, 0], E: 0 });
  const premier = (a, b) => a && b ? Math.min(a, b) : a || b;
  const union = (a, b, cle, max) => { const m = new Map(); for (const x of [...a, ...b]) { const k = cle(x); if (!m.has(k)) m.set(k, x); } return [...m.values()].sort((p, q) => (p[1] ?? p) - (q[1] ?? q)).slice(-max); };
  // Fusionne deux versions des faits : l'ordre d'arrivée n'a pas d'importance, tout le monde finit d'accord.
  function fusion(a, b) {
    if (!a) return b; if (!b) return a;
    if (a.r !== b.r || a.id !== b.id) return b.r > a.r || (b.r === a.r && b.id < a.id) ? b : a;
    const ou = k => a[k].map((x, i) => x | b[k][i]);
    return { ...a, D: a.D.map((x, i) => premier(x, b.D[i])), F: union(a.F, b.F, x => x, 120), B: ou('B'), J: ou('J'), S: ou('S'), K: a.K | b.K, C: ou('C'), O: a.O | b.O, X: union(a.X, b.X, x => x.join(), 8), Z: union(a.Z, b.Z, x => x.join(), 8), V: a.V.map((x, i) => premier(x, b.V[i])), E: premier(a.E, b.E), A: a.A.map((x, i) => Math.max(x, b.A[i])), N: union(a.N, b.N, x => x, 6), Y: premier(a.Y, b.Y) };
  }
  // Ce qui arrive par le réseau n'est jamais cru sur parole.
  function propre(w) {
    const e = (x, m = 1e9) => Math.floor(Math.max(0, Math.min(m, Number(x) || 0))), l = (a, n, m) => Array.from({ length: n }, (_, i) => e(a?.[i], m)), p = (a, n) => (Array.isArray(a) ? a : []).slice(0, n).map(x => [e(x?.[0], 1e5), e(x?.[1])]);
    return { r: e(w.r, 1e6), id: String(w.id).slice(0, 8), g: e(w.g, 2 ** 31), n: e(w.n, 2), f: w.f && train(e(w.g, 2 ** 31)).bars.includes(w.f) ? w.f : 0, t: e(w.t, 1e15), D: l(w.D, N), F: (Array.isArray(w.F) ? w.F : []).slice(0, 120).map(x => e(x, 1e11)), B: l(w.B, N + 1, 65535), J: l(w.J, N + 1, 65535), S: l(w.S, N + 1, 2 ** 24), K: e(w.K, 2 ** 31), C: l(w.C, N + 1, 7), O: e(w.O, 2 ** 31), X: p(w.X, 8), Z: p(w.Z, 8), V: l(w.V, 3), E: e(w.E), A: l(w.A, 5, 999), N: (Array.isArray(w.N) ? w.N : []).slice(0, 6).map(x => e(x)), Y: e(w.Y), b: e(w.b, 99) };
  }
  const front = w => { let k = w.f; while (k < N && w.D[k]) k++; return k; };
  const entree = (w, k) => k <= w.f ? 0 : w.D[k - 1];
  function ouvrable(w, L, i) {
    const v = L[i]; if (w.K & 1 << i) return true; if (['cle', 'heure', 'livre', 'jeu'].includes(v.verrou)) return false; if (v.verrou === 'feux') return feux(w, v) === 31; if (v.verrou === 'colis' || v.verrou === 'robinets') return w.C[i] === 7; return i < N;
  }
  const feux = (w, v) => v.leviers.reduce((e, q, k) => w.A[k] & 1 ? e ^ q.m : e, v.depart);
  const mange = (w, T, k) => { w.F.push(Math.round(T) * 8 + k); w.F.sort((a, b) => a - b); };

  /* ---------- La gueule : où en est-elle à l'instant T ? ---------- */
  // Loin derrière, elle se dépêche ; tout près, elle savoure : on la sent toujours une voiture ou deux plus loin.
  const LENTE = [.22, .31, .42], COURSE = [3.1, 3.5, 3.9], FINALE = [.7, .9, 1.1], AVANCE = 46, LOIN = 26, PRES = 3, SONNEE = 20000, RECUL = 6;
  const hate = w => 1 + .07 * Math.min(8, w.b || 0); // chaque boucle, la bête a un peu plus faim
  function gueule(w, L, T) {
    let k = w.f, s = L[k].s0 - 26, t = 0, plein = 0, course = null, mode = 'lente';
    const E = []; for (let i = w.f; i < N; i++) if (w.D[i]) E.push([w.D[i], 1, i + 1]); for (const x of w.F) E.push([Math.floor(x / 8), 0, DUREES[x % 8] || 4000]); for (const x of w.V) if (x) E.push([x, 3, 0]); if (w.Y) E.push([w.Y, 4, 0]);
    E.sort((a, b) => a[0] - b[0]); E.push([Infinity, 2, 0]);
    const avancer = a => {
      while (t < a) {
        if (plein > t) { const u = Math.min(plein, a); mode = plein - t > 0 && u === a ? (mode === 'sonnee' ? 'sonnee' : 'mache') : mode; t = u; if (t >= a) return; }
        if (course) {
          if (course.t > t) { t = Math.min(course.t, a); mode = 'course'; continue; }
          const d = (course.fin - s) / course.v * 1000, u = Math.min(a, t + d, plein > t ? plein : Infinity); mode = 'course'; s += course.v * (u - t) / 1000; t = u;
          if (s >= course.fin - .01) { s = course.fin; plein = t + SONNEE; course = null; mode = 'sonnee'; } continue;
        }
        mode = 'lente'; const e = L[k].s0 - s, z = k === N || e <= PRES ? 2 : e <= LOIN ? 1 : 0, v = k === N ? FINALE[w.n] : LENTE[w.n] * (k < 3 ? .7 : 1) * [2.2, 1, .8][z] * hate(w), lim = [L[k].s0 - LOIN, L[k].s0 - PRES, Infinity][z], u = t + (lim - s) / v * 1000;
        if (u <= a) { s = lim; t = u; } else { s += v * (a - t) / 1000; t = a; }
        if (L[k].type === 'bar') s = Math.min(s, L[k].s0 - 20);
      }
    };
    for (const [te, q, x] of E) {
      avancer(Math.min(te, T)); if (te >= T) break;
      if (q === 1) {
        k = x; const f = L[k].type === 'fuite', deb = f && L[k - 1].type !== 'fuite';
        if (deb) { let z = k; while (L[z].type === 'fuite') z++; course = { t: te + 2400, v: COURSE[w.n] * Math.sqrt(hate(w)), fin: L[z].s0 - GAP - .4 }; s = Math.max(s, L[k].s0 - 14); plein = 0; }
        else s = Math.max(s, L[k].s0 - (f ? 24 : k === N ? 34 : AVANCE));
      } else if (q === 0) plein = Math.max(plein, t) + x;
      else if (q === 3) { s = Math.max(s - RECUL, L[N].s0 - 34); plein = Math.max(plein, t) + 1800; } // jet de vapeur
      else if (q === 4) return { s: Math.max(L[N].s0 - 16, s - borne((T - te) / 3000, 0, 1) * 5), mode: 'douce', reste: 0, course: false };
    }
    return { s, mode, reste: Math.max(0, plein - T), course: !!course };
  }

  /* ---------- Les autres ---------- */
  const chemin = (v, s) => { const p = v.voie; if (s <= p[0][0]) return p[0][1]; for (let i = 1; i < p.length; i++) if (s <= p[i][0]) { const u = (s - p[i - 1][0]) / (p[i][0] - p[i - 1][0]); return p[i - 1][1] + (p[i][1] - p[i - 1][1]) * u; } return p[p.length - 1][1]; };
  // La langue de la bête, pendant le combat final : 0 à gauche, 1 à droite, 2 à hauteur de tête
  const LANGUE = [1500, 420, 900];
  function langue(w, L, T, g) {
    const t = T - entree(w, N) - 7000; if (!w.D[N - 1] || t < 0 || w.E || w.Y || (g || gueule(w, L, T)).s < L[N].s0 - 24) return null; const P = [7600, 6300, 5300][w.n], k = Math.floor(t / P), u = t - k * P, c = de(w.g, N, 300 + k)() * 3 | 0, [a, b, d] = LANGUE;
    if (u > a + b + d) return null; return { c, u, id: k + 1, annonce: u < a ? u / a : 0, f: u < a ? 0 : u < a + b ? (u - a) / b : Math.min(1, 1 - (u - a - b - 260) / (d - 260)), frappe: u >= a + b * .35 && u < a + b + 160 };
  }
  // Le Chef : quatre haltes autour de l'îlot, dos tourné quand il goûte. Un coup de sonnette le fait venir à l'entrée.
  const CX = .85, CA = 2.75, CB = 11.25, CL = CB - CA, CP = 2 * (CL + 2 * CX), HALTES = [2.3, 6.4, CL + 2 * CX + 2.1, CL + 2 * CX + 6.2], HALTE = 3400, CHEF = [.72, .88, 1.08], SERVICE = 5200, US = CP - CX;
  const surTour = u => { u = (u % CP + CP) % CP; return u < CL ? { x: -CX, s: CA + u, ry: 0 } : u < CL + 2 * CX ? { x: -CX + u - CL, s: CB, ry: -Math.PI / 2 } : u < 2 * CL + 2 * CX ? { x: CX, s: CB - (u - CL - 2 * CX), ry: Math.PI } : { x: CX - (u - 2 * CL - 2 * CX), s: CA, ry: Math.PI / 2 }; };
  function ronde(ms, v) { // temps de ronde → place sur le tour
    const C = CP / v * 1000 + 4 * HALTE; let t = ms % C, u = 0; for (const h of HALTES) { const d = (h - u) / v * 1000; if (t < d) return { u: u + t * v / 1000, goute: 0 }; t -= d; u = h; if (t < HALTE) return { u, goute: 1, g: t / HALTE }; t -= HALTE; } return { u: u + t * v / 1000, goute: 0 };
  }
  function chef(w, L, T) {
    const i = L.cuisine, t0 = entree(w, i); if (i == null || (!t0 && w.f !== i) || T < t0) return null; const v = CHEF[w.n] * Math.sqrt(hate(w)); let c = 700, t = t0; // à l'entrée du joueur il s'éloigne : on voit la clé briller dans son dos
   
    for (const n of w.N) {
      if (n < t || n > T) continue; const q = ronde(c + n - t, v), d = ((US - q.u + CP * 1.5) % CP) - CP / 2, va = Math.abs(d) / (v * 1.9) * 1000 + 500, re = Math.abs(d) / v * 1000, u = T - n;
      if (u < va) { const a = borne((u - 500) / (va - 500 || 1), 0, 1), p = surTour(q.u + d * a); return { i, ...p, ry: u < 500 ? p.ry : p.ry + (d < 0 ? Math.PI : 0), marche: u >= 500, goute: 0, alerte: 1 }; }
      if (u < va + SERVICE) return { i, ...surTour(US), ry: Math.PI, marche: false, goute: 0, service: 1 };
      if (u < va + SERVICE + re) { const p = surTour(US - d * (u - va - SERVICE) / (re || 1)); return { i, ...p, ry: p.ry + (d > 0 ? Math.PI : 0), marche: 1, goute: 0 }; }
      c += n - t; t = n + va + SERVICE + re;
    }
    const q = ronde(c + T - t, v), p = surTour(q.u); return { i, ...p, ry: q.goute ? (p.x < 0 ? Math.PI / 2 : -Math.PI / 2) : p.ry, marche: !q.goute, goute: q.goute, g: q.g || 0 };
  }
  // Le passager du miroir : il va et vient, on ne le voit que dans la glace
  function reflet(w, L, T) {
    const i = L.glaces, t0 = entree(w, i); if (i == null || (!t0 && w.f !== i) || T < t0) return null; const v = L[i], V = [.75, .92, 1.15][w.n], D = v.len - 2.6, A = D / V * 1000, R = 1600, t = (T - t0) % (2 * (A + R)), a = t < R ? 0 : t < R + A ? (t - R) / A : t < 2 * R + A ? 1 : 1 - (t - 2 * R - A) / A, s = v.len - 1.3 - D * a; return { i, s, x: chemin(v, s), ry: t < R + A ? Math.PI : 0, marche: !(t < R || (t > R + A && t < 2 * R + A)) };
  }
  // La Voix : 0 accroupi, 1 lampe éteinte, 2 ne plus bouger, 3 regarder derrière soi
  const VOIX = [2400, 3400, 2600];
  function voix(w, L, T) {
    for (const e of evenements(w, L, T)) if (e.k === 'voix' && e.u < VOIX[0] + VOIX[1] + VOIX[2] + 800) { const a = VOIX[0], b = a + VOIX[1], c = b + VOIX[2]; return { i: e.i, o: e.o, u: e.u, phase: e.u < a ? 0 : e.u < b ? 1 : e.u < c ? 2 : 3, f: borne((e.u - a) / VOIX[1], 0, 1), id: e.i * 1e7 + Math.round(T - e.u) }; }
    return null;
  }
  const ou = (L, s) => { let i = 0; while (i < N && L[i + 1].s0 <= s) i++; return i; };
  const ANNONCE = 7500, PAUSE = 2600, PAS = [1.8, 2.1, 2.5];
  // Évènements en cours, du plus récent au plus ancien
  // Le trajet d'un grand gaillard : il suit le couloir et contourne les meubles. Calculé une fois par voiture, la première fois qu'il y passe
  function route(v, s) {
    let R = v.route; if (!R) {
      const DS = .1, DX = .1, nx = 29, ns = Math.round(v.len / DS) + 1, M = v.murs.filter(m => m.y0 < 1.25 && m.y1 > .25), C = new Float64Array(nx * ns).fill(1e9), P = new Int16Array(nx * ns);
      const gene = (x, q) => { let g = 0; for (const m of M) { const a = x - borne(x, m.x0, m.x1), b = q - borne(q, m.s0, m.s1), d = Math.sqrt(a * a + b * b); if (d < .34) g = Math.max(g, d < .05 ? 400 : (.34 - d) * 60); } return g + Math.max(0, Math.abs(x) - 1.3) * 80; };
      for (let j = 0; j < ns; j++) for (let i = 0; i < nx; i++) { const x = (i - 14) * DX, q = j * DS, c = gene(x, q) + Math.abs(x - chemin(v, q)) * .5; let b = j ? 1e9 : Math.abs(x) * 40, de = i; if (j) for (let k = Math.max(0, i - 3); k <= Math.min(nx - 1, i + 3); k++) { const d = k - i, z = C[(j - 1) * nx + k] + d * d * .30; if (z < b) { b = z; de = k; } } C[j * nx + i] = b + c; P[j * nx + i] = de; }
      let i = 14, m = 1e9; for (let k = 0; k < nx; k++) { const z = C[(ns - 1) * nx + k] + Math.abs(k - 14) * 4; if (z < m) { m = z; i = k; } } R = new Array(ns); for (let j = ns - 1; j >= 0; j--) { R[j] = (i - 14) * DX; i = P[j * nx + i]; }
      for (let t = 0; t < 14; t++) for (let j = 1; j < ns - 1; j++) { const x = (R[j - 1] + R[j + 1]) / 2 * .6 + R[j] * .4; if (gene(x, j * DS) <= gene(R[j], j * DS) + .6) R[j] = x; } Object.defineProperty(v, 'route', { value: R, enumerable: false });
    }
    const k = borne(s / .1, 0, R.length - 1.001), j = Math.floor(k); return R[j] + (R[j + 1] - R[j]) * (k - j);
  }

  function evenements(w, L, T) {
    const out = [], f = front(w); for (let k = f; k >= Math.max(w.f, f - 2); k--) for (const e of L[k].ev) { const u = T - entree(w, k) - e.d; if (u >= 0 && u < 60000) out.push({ ...e, i: k, u }); } return out;
  }
  function controleur(w, L, T) {
    for (const e of evenements(w, L, T)) if (e.k === 'ctrl') {
      const deb = L[e.i].s0 + L[e.i].len, v = PAS[w.n], t0 = T - e.u; let marche = e.u - ANNONCE, arret = null;
      let vu = -1; for (const [q, tx] of w.X) if (q % 64 === e.i && tx >= t0 && tx <= T) { const a = Math.max(tx, vu); marche -= Math.max(0, Math.min(tx + PAUSE, T) - a); vu = Math.max(vu, tx + PAUSE); if (T < tx + PAUSE && !arret) arret = { t: tx, j: q >> 6 }; }
      const s = deb - v * marche / 1000, fin = L[Math.max(w.f, e.i - 1)].s0 + .3; if (s < fin) continue;
      const i = ou(L, s); return { i: e.i, s, x: route(L[i], s - L[i].s0), v, annonce: marche < 0, attente: Math.max(0, -marche), arret, id: e.i * 1e7 + Math.round(t0) };
    }
    return null;
  }
  // Le train d'en face : il rattrape, reste à hauteur, repart
  const FACE = [9000, 5200, 5000];
  function enFace(w, L, T) {
    for (const e of evenements(w, L, T)) if (e.k === 'face' && e.u < FACE[0] + FACE[1] + FACE[2]) {
      const a = e.u / FACE[0], c = (e.u - FACE[0] - FACE[1]) / FACE[2], d = a < 1 ? -130 * (1 - a) ** 1.8 : c > 0 ? 130 * c ** 1.8 : 0;
      return { i: e.i, cote: e.cote, d, phase: a < 1 ? 0 : c > 0 ? 2 : 1, u: e.u, id: e.i * 1e7 + Math.round(T - e.u) };
    }
    return null;
  }
  const TUNNEL = [4000, 8000];
  function tunnel(w, L, T) {
    for (const e of evenements(w, L, T)) if (e.k === 'tunnel' && e.u < TUNNEL[0] + TUNNEL[1] + 600) { const n = e.u - TUNNEL[0]; return { i: e.i, u: e.u, noir: n < 0 ? 0 : n < TUNNEL[1] ? Math.min(1, n / 250) : Math.max(0, 1 - (n - TUNNEL[1]) / 600), danger: n > 700 && n < TUNNEL[1], id: e.i * 1e7 + Math.round(T - e.u) }; }
    return null;
  }
  // Rafales sur les wagons plats
  function vent(w, i, T) { const P = 7600, k = Math.floor(T / P), u = T - k * P - 1500, r = de(w.g, i, 100 + k); const c = r() < .5 ? -1 : 1; return { c, annonce: u > 0 && u < 1300 ? u / 1300 : 0, f: u >= 1300 && u < 3300 ? Math.sin((u - 1300) / 2000 * Math.PI) : 0 }; }
  // Porte de la voiture i : 0 fermée, 1 ouverte
  function porte(w, L, i, T, g) {
    let o = w.D[i] ? borne((T - w.D[i]) / 380, 0, 1) : 0; const s = L[i].s0 + L[i].len, c = controleur(w, L, T);
    if (!o && c) o = borne(1 - (Math.abs(c.s - s) - .5) / .8, 0, 1);
    if (o && L[i].type === 'fuite' && L[i + 1].type !== 'fuite' && g && g.s > s - 6 && g.s < s + .5) o = borne((s - 2 - g.s) / 2, 0, 1);
    return o * o * (3 - 2 * o);
  }
  const libre = (w, L, i) => L[i].type === 'fuite' || i === 29;

  /* ---------- Les pièges des nouvelles voitures ---------- */
  // Les gobelets : on montre, on mélange, on choisit
  const MONTRE = 2000, CHOIX = 4600, PASSE = [640, 520, 410], TOURS = [4, 6, 8], ECART = .235;
  function bonneteau(w, L, i, T) {
    const d = PASSE[w.n], n = TOURS[w.n], P = MONTRE + n * d + CHOIX, t = Math.max(0, T - entree(w, i)), k = Math.floor(t / P), u = t - k * P, r = de(w.g, i, 700 + k), bon = r() * 3 | 0, X = Array.from({ length: n }, () => parmi(r, [[0, 1], [1, 2], [0, 2]])), o = [0, 1, 2], j = Math.max(0, Math.min(n, Math.floor((u - MONTRE) / d))), phase = u < MONTRE ? 0 : j < n ? 1 : 2, places = [];
    for (let q = 0; q < j; q++) { const [a, b] = X[q]; [o[a], o[b]] = [o[b], o[a]]; } o.forEach((c, s) => places[c] = { s: (s - 1) * ECART, d: 0 }); if (phase === 0) places[bon].main = 1;
    if (phase === 1) { const [a, b] = X[j], f = (u - MONTRE) / d - j, q = f * f * (3 - 2 * f) * Math.PI, m = (a + b) / 2 - 1, e = (b - a) / 2, A = o[a], B = o[b]; places[A] = { s: (m - e * Math.cos(q)) * ECART, d: Math.sin(q) * .10, main: 0 }; places[B] = { s: (m + e * Math.cos(q)) * ECART, d: -Math.sin(q) * .08, main: 1 }; }
    return { k, phase, bon, places, leve: phase ? 0 : borne(Math.min((u - 150) / 300, (MONTRE - 250 - u) / 300), 0, 1), reste: P - u };
  }
  // Les jets des bains : ils sifflent, puis soufflent en travers de l'allée ; accroupi, on passe dessous
  const VAPEUR = [5600, 4900, 4200];
  function jet(w, L, i, k, T) { if (w.C[i] >> k & 1 || w.K >> i & 1) return { f: 0, a: 0, danger: false }; const u = (T + k * 1900 + i * 911) % VAPEUR[w.n]; return { a: u < 1200 ? u / 1200 : 0, f: u < 1200 ? .20 * u / 1200 : u < 2800 ? Math.min(1, .2 + (u - 1200) / 200) * Math.min(1, (2800 - u) / 260) : 0, danger: u > 1380 && u < 2640 }; }
  // Les diables à ressort : la manivelle tourne, tourne, puis…
  const RESSORT = [6200, 5400, 4600];
  function diable(w, L, i, k, T) { const u = (T + k * 2600 + i * 577) % RESSORT[w.n]; return u < 2300 ? { u: u / 2300, f: 0 } : u < 3400 ? { u: 1, f: Math.min(1, (u - 2300) / 90), v: (u - 2300) / 1000, danger: u < 2800 } : u < 4100 ? { u: 1, f: 1 - (u - 3400) / 700 } : { u: 0, f: 0 }; }
  // Le brochet tourne autour de la clé
  function brochet(w, L, i, T) { const t = T / 1000; return { a: (t * [.95, 1.2, 1.5][w.n] + .45 * Math.sin(t * .41) + i) % 6.28319, sens: 1 }; }
  // Le faisceau du projecteur : ce point est-il dans l'image ?
  function faisceau(v, x, y, s) { const P = v.proj, a = P.s + .36, k = (s - a) / (v.ecran.s - a); return k > .05 && k < .97 && Math.abs(x - P.x * (1 - k)) < .035 + 1.345 * k && Math.abs(y - 1.46 - .22 * k) < .022 + .6 * k; }

  const stores = v => !!v.fen && !v.envers && !['serre', 'loco', 'bains'].includes(v.type); // cette voiture a-t-elle des stores à baisser ?

  /* ---------- Géométrie : murs et regards ---------- */
  function coupe(m, a, b) { // le segment a→b (x, y, s) traverse-t-il la boîte ?
    let t0 = 0, t1 = 1; const A = [a.x, a.y, a.s], B = [b.x, b.y, b.s], lo = [m.x0, m.y0, m.s0], hi = [m.x1, m.y1, m.s1];
    for (let k = 0; k < 3; k++) { const d = B[k] - A[k]; if (Math.abs(d) < 1e-9) { if (A[k] < lo[k] || A[k] > hi[k]) return false; continue; } let p = (lo[k] - A[k]) / d, q = (hi[k] - A[k]) / d; if (p > q) [p, q] = [q, p]; t0 = Math.max(t0, p); t1 = Math.min(t1, q); if (t0 > t1) return false; }
    return t1 > .001 && t0 < .999;
  }
  // a et b en coordonnées du train ; on teste les murs des voitures entre les deux
  function voit(L, a, b, fermee) {
    const i0 = ou(L, Math.min(a.s, b.s)), i1 = ou(L, Math.max(a.s, b.s));
    for (let i = i0; i <= i1; i++) {
      const v = L[i], p = { x: a.x, y: a.y, s: a.s - v.s0 }, q = { x: b.x, y: b.y, s: b.s - v.s0 };
      for (const m of v.murs) if (coupe(m, p, q)) return false;
      if (i < i1 && fermee && fermee(i) < .5) return false;
    }
    return true;
  }
  // Pousse un cercle hors des murs. h : taille du joueur debout ou accroupi
  function pousser(v, x, s, h, porteFermee, rayon = RAYON) {
    for (let n = 0; n < 3; n++) {
      let bouge = false; const M = porteFermee ? [...v.murs, porteFermee > 1 ? { x0: -.66, x1: .66, s0: v.len - .38, s1: v.len, y0: 0, y1: H } : { x0: -.5, x1: .5, s0: v.len - .1, s1: v.len, y0: 0, y1: H }] : v.murs;
      for (const m of M) {
        if (m.y0 >= h || m.y1 < .3) continue; const px = borne(x, m.x0, m.x1), ps = borne(s, m.s0, m.s1), dx = x - px, ds = s - ps, d = dx * dx + ds * ds; if (d >= rayon * rayon) continue;
        bouge = true;
        if (d > 1e-9) { const l = Math.sqrt(d); x = px + dx / l * rayon; s = ps + ds / l * rayon; }
        else { const e = [[x - m.x0 + rayon, -1, 0], [m.x1 - x + rayon, 1, 0], [s - m.s0 + rayon, 0, -1], [m.s1 - s + rayon, 0, 1]].sort((p, q) => p[0] - q[0])[0]; x += e[0] * e[1]; s += e[0] * e[2]; }
      }
      if (!v.plein) x = borne(x, -W + rayon, W - rayon); if (!bouge) break;
    }
    return [x, s];
  }
  return { N, W, H, GAP, RAYON, SYMB, PAUSE, ANNONCE, FACE, TUNNEL, DUREES, rng, de, parmi, borne, train, partie, fusion, propre, front, entree, ouvrable, mange, gueule, chemin, route, ou, evenements, controleur, enFace, tunnel, vent, porte, libre, coupe, voit, pousser, feux, langue, LANGUE, chef, reflet, voix, VOIX, SERVICE, plan, bonneteau, jet, diable, brochet, faisceau, ETATS: Object.keys(ETATS), stores };
})();
if (typeof module !== 'undefined') module.exports = Monde;
