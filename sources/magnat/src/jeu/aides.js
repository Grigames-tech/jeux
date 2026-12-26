/* Magnat — les coups de main : conseil au moment d'acheter, fiche d'un joueur, astuces pendant le tour des autres, ordre de jeu. */
(function (M) {
  'use strict';
  M.Aides = ({ esc, okColor, pawnPic, tileColor, groupDots, ownedBy, rentLine, LS, SWAP_IC }) => {
    const E = M.E, T = M.TILES, G = M.GROUPS, fmt = E.fmt;
    const some = (n, w) => n + ' ' + w + (n > 1 ? 's' : ''), cap = s => s.charAt(0).toUpperCase() + s.slice(1);

    /* ---------- au moment d'acheter : ce que ce terrain change, en une phrase ---------- */
    function buyHint(v, p, t) {
      const own = i => v.own[i].o, who = id => `<b>${esc(E.playerById(v, id).name)}</b>`, left = p.cash - t.price; let txt = '', good = false;
      if (t.type === 'prop') {
        const rest = E.GROUP_TILES[t.g].filter(i => i !== t.i), mine = rest.filter(i => own(i) === p.id).length, foes = [...new Set(rest.map(own).filter(o => o && o !== p.id))], n = rest.length + 1;
        if (mine === rest.length) { good = true; txt = 'Ton groupe sera <b>complet</b> : loyers doublés, et droit de construire.'; }
        else if (foes.length === 1 && rest.every(own) && !mine) { good = true; txt = `Tu bloques ${who(foes[0])}, à qui il ne manque que ce terrain.`; }
        else if (mine) txt = `Tu as déjà ${some(mine, 'terrain')} de ce groupe sur ${n}.`;
        else if (!foes.length) txt = `Groupe encore libre : ${n} terrains à réunir.`;
        else txt = foes.length > 1 ? `Groupe déjà partagé entre ${foes.map(who).join(' et ')}.` : `${who(foes[0])} a déjà un pied dans ce groupe.`;
      } else {
        const same = E.OWNABLE.filter(i => T[i].type === t.type && i !== t.i), k = same.filter(i => own(i) === p.id).length;
        if (t.type === 'rail') { good = k > 1; txt = k ? `Ce sera le ${k + 1}<sup>e</sup> : loyer de ${fmt(M.RAIL_RENT[k])} au lieu de ${fmt(M.RAIL_RENT[k - 1])} sur chacun.` : `Loyer de ${fmt(M.RAIL_RENT[0])}, et jusqu'à ${fmt(M.RAIL_RENT[3])} avec les quatre.`; }
        else { good = k > 0; txt = k ? `Tu auras les deux : loyer de ${M.UTIL_MULT[1]} fois les dés au lieu de ${M.UTIL_MULT[0]}.` : `Loyer de ${M.UTIL_MULT[0]} fois les dés, ${M.UTIL_MULT[1]} fois avec les deux.`; }
      }
      const low = left >= 0 && left < 150;
      return `<div class="bh${good ? ' good' : ''}">${t.type === 'prop' ? groupDots(v, t.i) : ''}<span>${txt}</span>${left >= 0 ? ` <em class="${low ? 'low' : ''}">Il te restera ${fmt(left)}${low ? ', c\'est peu' : ''}</em>` : ''}</div>`;
    }

    /* ---------- la fiche d'un joueur : où il en est, tout ce qu'il possède ---------- */
    // o : { tags, stats, trade (il peut recevoir une offre), mine (c'est le mien et c'est mon tour), bot (bouton de l'hôte) }
    function ficheHTML(v, pid, o) {
      const p = E.playerById(v, pid); if (!p) return '<h2>Fiche du joueur</h2><p>Ce joueur n\'est plus à la table.</p>';
      const R = E.ranking(v), k = R.indexOf(p) + 1, own = ownedBy(v, pid), st = o.stats[pid] || {}, gr = new Map(), type = i => (T[i].type === 'prop' ? T[i].g : T[i].type);
      own.forEach(i => { const g = type(i); if (!gr.has(g)) gr.set(g, []); gr.get(g).push(i); });
      const size = g => E.OWNABLE.filter(i => type(i) === g).length, label = g => (typeof g === 'number' ? G[g].name : g === 'rail' ? M.W.railT : M.W.utils);
      const L = [...gr].map(([g, l]) => ({ g, l, n: size(g), full: l.length === size(g) })).sort((a, b) => b.full - a.full || b.l.length / b.n - a.l.length / a.n || E.OWNABLE.indexOf(a.l[0]) - E.OWNABLE.indexOf(b.l[0]));
      const state = i => { const q = v.own[i]; return q.m ? '<em>hypothéqué</em>' : (q.h ? (q.h === 5 ? 'Hôtel · ' : some(q.h, 'maison') + ' · ') : '') + rentLine(v, i).replace('Loyer ', ''); };
      const num = (t, x) => `<div><dt>${t}</dt><dd>${x}</dd></div>`, played = v.phase === 'play' || v.phase === 'over';
      return `<div class="fi-h" style="--c:${okColor(p.color)};--n:${Math.max(4, ...(p.name.match(/[^\s-]+-?/g) || ['']).map(w => w.length))}"><span class="fi-p">${pawnPic(p.color, 'fi' + p.id)}</span><div><h2>${esc(p.name)}</h2><p>${p.out ? 'Hors jeu' : played ? `${k === 1 ? '1<sup>re</sup>' : k + '<sup>e</sup>'} place sur ${v.players.length}` : ''}${!p.out && played ? ` · ${p.jail ? esc(cap(M.W.to)) : 'Case « ' + esc(T[p.pos].name) + ' »'}` : ''}</p>${o.tags ? `<div class="fi-t">${o.tags}</div>` : ''}</div></div>
        <dl class="fi-n">${num('Argent', fmt(p.cash))}${num('Fortune', p.out ? '0' : fmt(E.worth(v, p)))}${num('Loyers reçus', fmt(st.got || 0))}${num('Loyers payés', fmt(st.paid || 0))}</dl>
        ${p.cards && p.cards.length ? `<p class="fi-c">Garde ${some(p.cards.length, 'carte')} « ${M.W.out} ».</p>` : ''}
        ${L.length ? L.map(({ g, l, n, full }) => `<section class="fi-g${full ? ' full' : ''}" style="--g:${tileColor(T[l[0]])}"><h3>${esc(label(g))}<span>${full ? 'Groupe complet' : l.length + ' sur ' + n}</span></h3>${l.map(i => `<button class="fi-r${v.own[i].m ? ' m' : ''}" data-deed="${i}" title="Voir le titre de propriété"><b>${esc(T[i].name)}</b><span>${state(i)}</span></button>`).join('')}</section>`).join('') : `<p class="empty">${p.out ? 'Tous ses terrains sont repartis.' : 'Aucun terrain pour le moment.'}</p>`}
        ${o.trade || o.mine || o.bot ? `<div class="row">${o.trade ? `<button class="btn" data-act="trade" data-pid="${p.id}">${SWAP_IC}Proposer un échange</button>` : ''}${o.mine && own.length ? '<button class="btn" data-act="manage">Gérer mes propriétés</button>' : ''}${o.bot || ''}</div>` : ''}`;
    }

    /* ---------- astuces : une par tour de table pendant qu'on attend, chacune une seule fois ---------- */
    const KEY = 'magnat-tips', seen = () => { const l = LS.get(KEY, []); return Array.isArray(l) ? l : null; }; // null : coupées
    const TIPS = [
      ['case', () => true, c => `${c.touch ? 'Touche' : 'Clique'} une case du plateau pour lire son titre de propriété.`],
      ['fiche', () => true, c => `${c.touch ? 'Touche' : 'Clique'} la plaque d'un joueur, en haut, pour voir sa fortune et ses terrains.`],
      ['tourne', c => c.v3, c => (c.touch ? 'Glisse un doigt pour tourner autour du plateau, écarte deux doigts pour zoomer où tu veux.' : 'Glisse la souris pour tourner autour du plateau, molette pour zoomer où tu pointes, double-clic pour recentrer.')],
      ['des', () => true, () => 'Garde le bouton des dés appuyé pour bien les secouer, lâche pour lancer.'],
      ['secoue', c => c.shake, () => 'Dans le menu, tu peux choisir de lancer les dés en secouant ton téléphone.'],
      ['rachat', () => true, () => 'Tu t\'arrêtes chez quelqu\'un ? Tu peux lui proposer de racheter son terrain, une fois et demie son prix.'],
      ['echange', c => c.trade, () => 'Les échanges sont ouverts : à ton tour, « Échanger » propose un terrain contre un autre.'],
      ['groupe', () => true, () => 'Un groupe de couleur complet double les loyers, et tu y construis sans devoir t\'y arrêter.'],
      ['reveil', c => c.online, () => 'Quelqu\'un traîne ? Le bouton « Réveiller » fait sonner et vibrer son appareil.'],
      ['absent', c => c.online, () => 'Besoin d\'une pause ? Menu, « Laisser un bot jouer à ma place ».'],
      ['auto', c => !c.auto, () => 'Le menu peut finir ton tour tout seul quand il n\'y a plus rien à faire.'],
      ['heure', () => true, () => 'L\'heure en bas avance avec la partie : regarde la lumière changer au fil des tours.'],
      ['hypo', () => true, () => 'Un terrain hypothéqué ne rapporte plus rien, mais il peut te sauver d\'une faillite.'],
      ['espace', c => !c.touch, () => 'La touche Espace appuie sur le bouton du moment : lancer, acheter, terminer.'],
      ['vitesse', c => c.v3, () => 'Trop lent ? Le bouton ×1, près du plateau, accélère les animations.']
    ];
    let now = null; // l'astuce affichée, et le tour pendant lequel elle l'est
    function tip(v, c) {
      const l = seen(); if (!l) return '';
      const key = v.gid + '/' + v.round;
      if (!now || now.key !== key) { const t = TIPS.find(([id, ok]) => !l.includes(id) && ok(c)); now = { key, id: t && t[0] }; if (t) LS.set(KEY, l.concat(t[0])); }
      const t = now.id && TIPS.find(q => q[0] === now.id);
      return t ? `<div class="tipl">${BULB}<span>${t[2](c)}</span></div>` : '';
    }
    const BULB = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1.300a4.700 4.700 0 0 0-2.700 8.500c.5.400.8.900.9 1.500h3.600c.1-.6.4-1.100.9-1.500A4.700 4.700 0 0 0 8 1.300z" fill="currentColor"/><path d="M6.300 13h3.400M6.900 14.700h2.200" stroke="currentColor" stroke-width="1.300" stroke-linecap="round"/></svg>';
    const tips = { on: () => !!seen(), set: on => LS.set(KEY, on ? [] : false) };

    /* ---------- ordre de jeu, au tout début de la partie ---------- */
    function orderHTML(v) {
      const plus = E.orderBonus(v.opts.cash), lim = v.opts.limit;
      return `<div class="cd-box ord"><span class="cd-k">Ordre de jeu</span><ol>${v.players.map((p, k) => `<li style="--c:${okColor(p.color)};--k:${k}"><i>${k + 1}</i><span class="o-p">${pawnPic(p.color, 'or' + p.id)}</span><b>${esc(p.name)}</b>${k ? `<em>+${fmt(k * plus)}</em>` : '<em class="z">commence</em>'}</li>`).join('')}</ol><span class="cd-u">${lim ? lim + ' tours' : 'Jusqu\'à la faillite'}</span></div>`;
    }
    return { buyHint, ficheHTML, tip, tips, orderHTML };
  };
})(window.M);
