// Petits outils partagés par tous les fichiers du jeu.
window.K7 = window.K7 || {};
(() => {
  const K7 = window.K7;

  K7.clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  K7.lerp = (a, b, t) => a + (b - a) * t;
  K7.damp = (a, b, vitesse, dt) => a + (b - a) * (1 - Math.exp(-vitesse * dt));
  K7.lisse = t => { t = K7.clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  K7.rebond = t => { t = K7.clamp(t, 0, 1); const c = 1.9; return 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2; };

  // Hasard reproductible (même graine = même résultat)
  K7.hasard = graine => () => {
    graine |= 0; graine = graine + 0x6D2B79F5 | 0;
    let t = Math.imul(graine ^ graine >>> 15, 1 | graine);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
  K7.tirer = (liste, r = Math.random) => liste[Math.floor(r() * liste.length)];
  K7.melanger = (liste, r = Math.random) => {
    const a = liste.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  };
  K7.id = (n = 8) => Array.from({ length: n }, () => 'abcdefghjkmnpqrstuvwxyz23456789'[Math.floor(Math.random() * 31)]).join('');

  // DOM : le texte passe toujours par textContent, jamais par du HTML
  K7.$ = sel => document.querySelector(sel);
  K7.el = (tag, props = {}, ...enfants) => {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) {
      if (v == null || v === false) continue;
      if (k === 'class') e.className = v;
      else if (k === 'style') Object.assign(e.style, v);
      else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
      else if (k in e && k !== 'list' && k !== 'form') e[k] = v;
      else e.setAttribute(k, v);
    }
    for (const c of enfants.flat()) if (c != null && c !== false) e.append(c);
    return e;
  };

  // Petits réglages gardés dans le navigateur (pseudo, tête, volume)
  K7.memo = {
    lire(cle, defaut) { try { const v = localStorage.getItem('k7.' + cle); return v == null ? defaut : JSON.parse(v); } catch { return defaut; } },
    ecrire(cle, v) { try { localStorage.setItem('k7.' + cle, JSON.stringify(v)); } catch { /* navigation privée */ } }
  };

  // Espaces insécables : jamais un « ? » ou un guillemet tout seul en bout de ligne
  K7.espaces = t => String(t).replace(/« /g, '«\u00a0').replace(/ ([»?!:;€%])/g, '\u00a0$1').replace(/(\d) (h|cm)\b/g, '$1\u00a0$2');

  // Découpe un texte en lignes pour un canvas
  K7.lignes = (ctx, texte, largeur) => {
    const res = []; let ligne = '';
    for (const mot of K7.espaces(texte).split(/[^\S\u00a0\u202f]+/)) {
      const essai = ligne ? ligne + ' ' + mot : mot;
      if (ctx.measureText(essai).width > largeur && ligne) { res.push(ligne); ligne = mot; }
      else ligne = essai;
    }
    if (ligne) res.push(ligne);
    return res;
  };

  K7.pluriel = (n, mot, plus = mot + 's') => n + ' ' + (n > 1 ? plus : mot);
})();
