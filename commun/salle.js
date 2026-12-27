/* GRIGAMES — la salle : la page qui reste ouverte pendant qu'on passe d'un jeu à l'autre.
   Elle tient le salon (qui est là, et où), affiche un jeu à la fois dans un cadre, et garde sous la main la porte du couloir,
   l'invitation et la liste des jeux. Les jeux lui parlent par window.parent.SALLE (voir passerelle.js).
   Adresse : #CODE le salon, #CODE/jeu le salon et un jeu, #/jeu un jeu sans salon imposé. */
(function () {
  'use strict';
  const GD = window.GD, JEUX = GD.JEUX, D = document, $ = id => D.getElementById(id), jeuDe = id => JEUX.find(j => j.id === id);
  const garde = { lis: (k, d = null) => { try { return JSON.parse(localStorage.getItem('gd:' + k)) ?? d; } catch { return d; } }, mets: (k, v) => { try { localStorage.setItem('gd:' + k, JSON.stringify(v)); } catch { } } };
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`), S1 = n => n > 1 ? 's' : '', TACT = matchMedia('(pointer: coarse)').matches;
  const I = { x: 'M6 6l12 12M18 6L6 18', porte: 'M6 21V4.6c0-.6.4-1.1 1-1.2l8-1.4c.6-.1 1.1.3 1.1.9V21M3.5 21h17M16.1 5H18v16M12.6 12v1.6', plus: 'M15 19v-1.5a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4V19M9 10a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7M19 8v6M22 11h-6', copie: 'M9 9h10v11H9zM5 15V4h10', envoie: 'M12 15V3M7.5 7L12 2.5 16.500 7M5 12v8h14v-8', plein: 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5', petit: 'M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5' }, ic = k => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${I[k]}"/></svg>`;
  const vues = new Map(), pause = ms => new Promise(r => setTimeout(r, ms));

  /* ---------- les jeux en travaux ---------- */
  // GD.TRAVAUX (jeux.js) : les portes fermées. L'accès admin les ouvre quand même, sur cet appareil ; « comme un joueur » le met en pause, pour voir ce que voient les autres.
  let admin = !!GD.ADMIN?.empreinte && garde.lis('admin') === GD.ADMIN.empreinte, enJoueur = admin && !!garde.lis('joueur');
  const chantier = id => (GD.TRAVAUX || []).includes(id), clos = id => chantier(id) && (!admin || enJoueur), enTravaux = id => `<b>${esc(jeuDe(id)?.t || 'Ce jeu')}</b> est en travaux. Reviens bientôt !`;
  const nettoie = t => String(t).normalize('NFD').toLowerCase().replace(/[^a-z0-9]/g, ''); // un code admin se tape comme on veut : majuscules, accents et tirets ne comptent pas
  async function donneCode(t) { // on compare des empreintes : le code lui-même n'est écrit nulle part ici
    try { const X = new TextEncoder(), k = await crypto.subtle.importKey('raw', X.encode(nettoie(t)), 'PBKDF2', false, ['deriveBits']), h = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: X.encode(GD.ADMIN.sel), iterations: GD.ADMIN.tours }, k, 256);
      if ([...new Uint8Array(h)].map(b => b.toString(16).padStart(2, '0')).join('') !== GD.ADMIN.empreinte) return false; } catch { return false; }
    garde.mets('admin', GD.ADMIN.empreinte); acces(true, false); return true;
  }
  function acces(a, j) { admin = a; enJoueur = a && j; garde.mets('joueur', enJoueur ? 1 : 0); if (!a) garde.mets('admin', ''); peindre(); previens('gens'); if (clos(jeu)) aller('duel'); }
  const lienAdmin = () => { const m = /^#admin-(.{6,80})$/i.exec(location.hash); if (m) try { history.replaceState(history.state, '', vise ? adresse() : location.pathname + location.search); } catch { } return m ? m[1] : ''; }; // le code ne reste pas dans la barre d'adresse
  const parLien = async t => { if (t) dire(await donneCode(t) ? '<b>Accès admin activé.</b> Les jeux en travaux s’ouvrent pour toi.' : 'Ce lien admin n’est plus bon.'); };

  /* ---------- le salon : qui est là ---------- */
  const L = new GD.Liaison(), qui = (() => { try { const s = sessionStorage.getItem('gd:qui') || GD.hasard(10); sessionStorage.setItem('gd:qui', s); return s; } catch { return GD.hasard(10); } })(), t0 = Date.now();
  let salon = null, gens = [], profil = garde.lis('profil', {}), jeu = '', lieu = 'loge', quoi = '', cadre = null, retour = '', attendu = '', vise = '', essais = 0, encore = 0, installe = 0, poses = new Set();
  const dis = () => salon?.presence({ id: qui, t0, nom: profil.nom || '', av: profil.av ?? 0, lk: profil.lk || null, pic: profil.pic || '', lieu, quoi }).catch(() => { });
  const propre = (p, o) => ({ peer: o.peer, moi: o.isMe, id: String(p.id || o.peer).slice(0, 20), t0: +p.t0 || 0, nom: String(p.nom || '').replace(/\s+/g, ' ').trim().slice(0, 20), av: p.av | 0, lk: Array.isArray(p.lk) ? p.lk.slice(0, 8).map(n => n | 0) : null, pic: /^data:image\/(jpeg|webp|png);base64,[A-Za-z0-9+/=]{20,14000}$/.test(p.pic) ? p.pic : '', lieu: String(p.lieu || 'loge').slice(0, 20), quoi: String(p.quoi || '').slice(0, 40) });
  const nomDe = g => g.nom || 'Quelqu’un', tete = g => g.pic ? `<img class="tete" src="${g.pic}" alt="">` : `<b class="tete">${esc((g.nom || '?')[0].toUpperCase())}</b>`;
  const ouEst = g => { const j = jeuDe(g.lieu); return j ? `En jeu : ${j.t}` : g.lieu === 'couloir' ? 'Dans le couloir' : g.lieu === 'plateau' ? `En jeu : ${g.quoi || 'sur le plateau'}` : 'Dans la loge'; };
  function recu({ peers }) {
    const avant = new Map(gens.map(g => [g.peer, g])); gens = peers.filter(p => p.presence.t0 || p.isMe).map(p => propre(p.presence, p)).sort((a, b) => a.t0 - b.t0 || (a.peer < b.peer ? -1 : 1));
    const la = gens.filter(g => !g.moi), D0 = Date.now(), neufs = la.filter(g => !avant.has(g.peer) && !(D0 - (vues.get(g.id) || 0) < 60e3)); la.forEach(g => vues.set(g.id, D0));
    if (jeu === 'duel' && lieu === 'loge') clearTimeout(recu.t), recu.t = 0; // la loge montre déjà qui est là
    else if (D0 - installe < 2500) { if (neufs.length && !recu.t) recu.t = setTimeout(() => { recu.t = 0; const l = gens.filter(g => !g.moi); if (l.length) mot(l[0], l.length > 1 ? `<b>${esc(nomDe(l[0]))}</b> et ${l.length > 2 ? l.length - 1 + ' autres sont' : '<b>' + esc(nomDe(l[1])) + '</b> sont'} déjà là` : `<b>${esc(nomDe(l[0]))}</b> est déjà là`, l.every(g => g.lieu === l[0].lieu) ? l[0].lieu : ''); }, 1300); }
    else { if (neufs.length) mot(neufs[0], neufs.length > 1 ? `<b>${esc(nomDe(neufs[0]))}</b> et ${neufs.length - 1} autre${S1(neufs.length - 1)} arrivent` : `<b>${esc(nomDe(neufs[0]))}</b> arrive ${neufs[0].lieu === 'couloir' ? 'dans le couloir' : 'dans la loge'}`);
      for (const g of la) { const a = avant.get(g.peer), j = jeuDe(g.lieu); if (a && j && a.lieu !== g.lieu && g.lieu !== jeu) mot(g, `<b>${esc(nomDe(g))}</b> ${chantier(g.lieu) ? 'teste' : 'entre dans'} <b>${esc(j.t)}</b>`, g.lieu); else if (a && !j && jeuDe(jeu) && a.lieu === jeu) mot(g, `<b>${esc(nomDe(g))}</b> repart au couloir`); }
      if (jeuDe(jeu)) for (const a of avant.values()) if (!a.moi && a.lieu === jeu && !la.some(g => g.peer === a.peer)) setTimeout(j => { if (jeu === j && !gens.some(g => g.id === a.id)) mot(a, `<b>${esc(nomDe(a))}</b> a quitté le salon`); }, 5000, jeu); } // une page rechargée revient en deux secondes
    const n = gens.length; $('combien').hidden = n < 2; $('combien').textContent = n; $('poignee').setAttribute('aria-label', `Ouvrir le menu de GRIGAMES${n > 1 ? `, ${n} personnes dans le salon` : ''}`); peindre(); previens('gens');
  }
  const quitteSalon = () => { salon?.leave(); salon = null; gens = []; };
  async function ouvre(code) { // le salon d'un code, ou un salon neuf
    clearTimeout(encore); vise = code || ''; quitteSalon(); salon = new GD.Canal(h => L.canal('salon', h), 'salon').salle; salon.onPeers(recu); dis(); peindre(); const but = vise;
    let c = ''; try { c = await L.ouvrir(code || null); } catch { } if (but !== vise) return; if (!c) { encore = setTimeout(() => ouvre(code), Math.min(60e3, 6000 * 2 ** essais++)); return peindre(); }
    essais = 0; vise = c; installe = Date.now(); garde.mets('salon', c); note(); peindre(); if ($('billet').open) billet();
  }
  async function change(code) { vise = code || ''; ferme(); await rideau(true, 'duel', code ? 'On change de salon…' : 'On ouvre un salon tout neuf…'); vide(); vues.clear(); ouvre(code); poser('duel', ''); note(true); }

  /* ---------- l'adresse ---------- */
  const lire = () => { const [c, j] = location.hash.slice(1).split('/'); return { code: GD.lireCode(c), jeu: jeuDe(j) ? j : '' }; };
  const adresse = () => '#' + vise + (jeu && jeu !== 'duel' ? '/' + jeu : ''), lien = () => location.origin + location.pathname.replace(/index\.html$/, '') + '#' + L.code;
  const note = neuf => { try { history.replaceState(neuf ? { jeu } : { ...(history.state || {}), jeu }, '', adresse()); } catch { } };
  addEventListener('popstate', () => { if (/^#admin-/i.test(location.hash)) return; const a = lire(); if (a.code && a.code !== vise) return change(a.code); if ((a.jeu || 'duel') !== jeu) aller(a.jeu || 'duel', { pop: true }); });
  addEventListener('hashchange', () => { const t = lienAdmin(); if (t) return parLien(t); const a = lire(); if (a.code && a.code !== vise) change(a.code); });

  /* ---------- le rideau et le jeu affiché ---------- */
  let geste = 0; const B = D.body.classList, MARQUE = 'GRI<strong>GAMES</strong>'; // le nom, en deux couleurs
  async function rideau(baisse, id, mot) {
    const n = ++geste; if (baisse) { const j = jeuDe(id), e = $('enseigne'); e.classList.toggle('logo', !j); e.classList.remove('long'); e.style.cssText = j ? `--t:${j.c}` : ''; $('e-titre').innerHTML = j ? esc(j.t) : MARQUE; $('e-sous').textContent = mot || (j ? j.s : 'Retour au couloir'); if (!B.contains('ferme')) { B.add('ferme'); await pause(640); } setTimeout(() => { if (n === geste) e.classList.add('long'); }, 900); }
    else { B.remove('ferme', 'debut'); }
    return n === geste;
  }
  const vide = () => { poses.clear(); if (!cadre) return; try { cadre.contentWindow.GD_quitte?.(); } catch { } cadre.remove(); cadre = null; };
  function poser(id, avant) {
    vide(); poser.clic = false; const j = jeuDe(id), n = ++poser.n; jeu = j ? id : 'duel'; retour = j ? '' : jeuDe(avant) ? avant : ''; lieu = j ? id : retour ? 'couloir' : 'loge'; quoi = ''; dis();
    D.title = j ? `${j.t} — GRIGAMES` : 'GRIGAMES'; ['--yd', '--yc'].forEach((k, i) => D.documentElement.style.setProperty(k, (j?.y?.[i] ?? 42) + '%')); B.toggle('discret', !!j); B.remove('sans');
    const f = cadre = D.createElement('iframe'); f.title = j ? j.t : 'La loge et le couloir'; f.allow = 'fullscreen; autoplay; gamepad; accelerometer; gyroscope; magnetometer; microphone; clipboard-write; screen-wake-lock';
    const pret = () => { if (n !== poser.n || pret.f) return; pret.f = true; $('poignee').hidden = false; rideau(false); if (aDire) setTimeout(() => { if (n === poser.n && aDire) dire(aDire); }, 900); try { f.focus(); f.contentWindow.focus(); } catch { } if (j && !garde.lis('vu')) setTimeout(() => { if (n === poser.n && !poser.clic) { garde.mets('vu', 1); mot(null, 'La porte du couloir reste ici'); } }, 2600); }; // déjà occupé : ce sera pour la prochaine fois
    poser.pret = pret; f.addEventListener('load', () => setTimeout(pret, j ? 260 : 1500)); setTimeout(pret, 12e3); f.src = jeu + '/' + (GD.V ? '?v=' + GD.V : ''); $('scene').replaceChildren(f);
  }
  poser.n = 0;
  async function aller(id, o = {}) {
    ferme(); id = jeuDe(id) ? id : 'duel'; if (clos(id)) { if (o.pop) note(); return dire(enTravaux(id)); } if (id === jeu) return; const avant = jeu; if (id !== 'duel' && !profil.nom && !o.quandMeme) { attendu = id; if (jeu === 'duel') return previens('gens'); id = 'duel'; } taire();
    if (!await rideau(true, id)) return; poser(id, avant);
    try { // la touche « retour » du téléphone ramène au couloir
      if (o.pop) return; if (id !== 'duel') history[avant === 'duel' ? 'pushState' : 'replaceState']({ jeu: id, d: avant === 'duel' ? 1 : history.state?.d }, '', adresse());
      else if (history.state?.d) { history.back(); await pause(400); if (jeu === 'duel' && lire().jeu) note(true); } else note(true);
    } catch { }
  }

  /* ---------- les petits mots ---------- */
  let tMot = 0; const taire = () => { clearTimeout(tMot); $('avis').hidden = true; };
  function mot(g, html, ou) { // sans joueur (g vide), c'est un simple conseil : le premier clic l'efface
    const a = $('avis'), direct = ou && ou !== jeu && (jeu !== 'duel' || lieu !== 'plateau') && jeuDe(ou) && !clos(ou) && jeu === 'duel'; if ($('tiroir').open || $('billet').open || B.contains('ferme') || (g && (aDire || Date.now() < dit))) return; mot.conseil = !g;
    a.innerHTML = `${g ? tete(g) : ''}<span>${html}${direct ? '<small>Rejoindre</small>' : ''}</span>`; a.onclick = () => { taire(); direct ? aller(ou) : tiroir(); }; a.hidden = true; void a.offsetWidth; a.hidden = false; clearTimeout(tMot); tMot = setTimeout(taire, g ? 6500 : 5200);
  }
  let aDire = '', dit = 0; const dire = html => { if (B.contains('ferme') || $('tiroir').open || $('billet').open) aDire = html; else { aDire = ''; mot(null, html); dit = Date.now() + 4500; } }; // un mot important : il attend que le rideau se lève, et les arrivées ne l'effacent pas
  let tCoupe = 0; L.surEtat(e => { // une coupure ne s'affiche que si elle dure, et que quelqu'un est là
    clearTimeout(tCoupe); if (e === 'ok') $('coupure').hidden = true; else if (e === 'coupe') tCoupe = setTimeout(() => { if (L.etat === 'coupe' && gens.length > 1) { $('coupure').textContent = 'Connexion coupée, on revient…'; $('coupure').hidden = false; } }, 3500); peindre();
  });

  /* ---------- le tiroir ---------- */
  const ferme = () => { for (const d of ['tiroir', 'billet']) if ($(d).open) $(d).close(); }, rendLaMain = () => { B.remove('ouvert'); if (!B.contains('ferme') && !$('tiroir').open && !$('billet').open) try { cadre?.focus(); cadre?.contentWindow.focus(); } catch { } };
  let sortie = ''; // on veut sortir d'une partie qui s'arrêterait pour tout le monde : on demande d'abord
  const garde2 = () => { try { return String(cadre?.contentWindow.GD_garde?.() || ''); } catch { return ''; } }, sors = id => { if (id === jeu || !garde2()) return aller(id); sortie = id; peindre(); $('tiroir').scrollTop = 0; $('t-reste')?.focus(); };
  function tiroir() { taire(); sortie = ''; if ($('billet').open) $('billet').close(); if (!$('tiroir').open) { $('tiroir').showModal(); $('tiroir').scrollTop = 0; } B.add('ouvert'); peindre(); }
  function peindre() {
    const t = $('tiroir'); if (!t.open) return; const e = L.etat, n = gens.length, plein = D.fullscreenElement || D.webkitFullscreenElement, peut = D.documentElement.requestFullscreen || D.documentElement.webkitRequestFullscreen, saisi = $('t-code')?.value || '', foyer = t.contains(D.activeElement) ? D.activeElement.id : '', h = t.scrollTop;
    const moi = gens.find(g => g.moi) || propre({ nom: profil.nom, pic: profil.pic, lieu, quoi }, { peer: 'moi', isMe: true }), autres = gens.filter(g => !g.moi);
    const html = `<div class="corps"><div class="haut"><p>${MARQUE}</p><button class="b rond plat" data-a="ferme" id="t-ferme" aria-label="Fermer le menu">${ic('x')}</button></div>
${sortie && garde2() ? `<section class="halte" role="alert"><p>${esc(garde2())}</p><div class="rang"><button class="b" data-a="reste" id="t-reste">Rester</button><button class="b plat" data-a="sors" id="t-sors">Sortir quand même</button></div></section>` : jeu !== 'duel' ? `<button class="b or" data-a="couloir" id="t-couloir">${ic('porte')}Retour au couloir</button>` : ''}
<section><h2>Dans le salon <small>${e === 'ok' ? n > 1 ? `${n} personnes` : 'personne d’autre pour l’instant' : e === 'ko' ? 'hors ligne' : 'connexion…'}</small></h2>
<ul class="gens"><li>${tete(moi)}<div><b>${esc(moi.nom || 'Toi')}</b><small>${moi.nom ? 'Toi. ' : ''}${esc(ouEst(moi))}</small></div></li>${autres.map((g, i) => `<li>${tete(g)}<div><b>${esc(nomDe(g))}</b><small>${esc(ouEst(g))}</small></div>${jeuDe(g.lieu) && g.lieu !== jeu && !clos(g.lieu) ? `<button class="b mini" data-a="jeu" data-v="${esc(g.lieu)}" id="t-r${i}">Rejoindre</button>` : ''}</li>`).join('')}</ul></section>
${e === 'ko' ? `<section><p class="note no">${vise ? 'Ce salon ne répond pas' : 'Impossible de joindre les autres'} : le relais est en panne, ou ton réseau bloque la connexion. Tu peux quand même jouer en solo.</p><div class="rang" style="margin-top:9px"><button class="b" data-a="reessaie" id="t-re">Réessayer</button>${vise ? '<button class="b" data-a="neuf" id="t-nv">Ouvrir un autre salon</button>' : ''}</div></section>` : `<button class="b" data-a="inviter" id="t-inv" ${e === 'ok' ? '' : 'disabled'}>${ic('plus')}Inviter tes potes</button>`}
<section><h2>Tous les jeux</h2><ul class="jeux">${JEUX.map(j => { const l = autres.filter(g => g.lieu === j.id).slice(0, 4), c = chantier(j.id); return `<li><button data-a="jeu" data-v="${j.id}" id="t-${j.id}" style="--t:${j.c}" ${c ? `class="${clos(j.id) ? 'clos" disabled' : 'chan"'}` : ''} ${j.id === jeu ? 'aria-current="true"' : ''}><img class="vue" src="commun/vignettes/${j.id}.webp" alt="" loading="lazy" onerror="this.remove()"><i>${l.map(tete).join('')}</i>${c ? '<em>En travaux</em>' : ''}<span><b>${esc(j.court || j.t)}</b><small>${j.n}</small></span></button></li>`; }).join('')}</ul></section>
<section><h2>Changer de salon</h2><form class="code" id="t-form"><input id="t-code" maxlength="120" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="Code à 6 caractères" aria-label="Code du salon à rejoindre"><button class="b">Rejoindre</button></form><p class="note" id="t-mal" style="margin-top:8px">${L.code ? `Tu es dans le salon <b>${L.code}</b>. Il reste le même d’une fois sur l’autre, ton lien aussi.` : ''}</p>${L.code ? '<button class="b mini plat" data-a="neuf" id="t-neuf" style="margin-top:9px">Prendre un nouveau code</button>' : ''}</section>
${admin ? `<section class="admin"><h2>Accès admin <small>sur cet appareil</small></h2><p class="note">${enJoueur ? 'En pause : tu vois exactement ce que voient les autres.' : 'Les jeux en travaux s’ouvrent pour toi. Les autres trouvent la porte fermée.'}</p><button class="b bascule" data-a="joueur" id="t-joueur" role="switch" aria-checked="${enJoueur}">Voir comme un joueur<i></i></button><button class="b mini plat" data-a="rends" id="t-rends">Retirer l’accès admin</button></section>` : ''}
${peut ? `<button class="b plat" data-a="plein" id="t-plein">${ic(plein ? 'petit' : 'plein')}${plein ? 'Quitter le plein écran' : 'Plein écran'}</button>` : ''}</div>`;
    if (html === peindre.h && t.firstChild) return; peindre.h = html; t.innerHTML = html; $('t-code').value = saisi; t.scrollTop = h; if (foyer) $(foyer)?.focus({ preventScroll: true });
  }
  $('tiroir').addEventListener('submit', async e => { e.preventDefault(); const t = $('t-code').value, c = GD.lireCode(t); if (!c && nettoie(t).length > 9 && await donneCode(t.replace(/^.*#admin-/i, ''))) { $('t-code').value = ''; ferme(); return dire('<b>Accès admin activé.</b> Les jeux en travaux s’ouvrent pour toi.'); } if (!c) { $('t-mal').innerHTML = 'Ce code n’existe pas : il a <b>6 caractères</b>, le dernier est un chiffre.'; $('t-mal').className = 'note no'; return; } $('t-code').value = ''; c === L.code ? ferme() : change(c); });

  /* ---------- le billet d'invitation ---------- */
  function billet() {
    const b = $('billet'), l = lien(); if (L.etat !== 'ok' && L.etat !== 'coupe') return tiroir();
    b.innerHTML = `<div class="talon"><div class="txt"><p class="marque">${MARQUE}</p><h2>Invite tes potes</h2><p>Envoie-leur ce lien : ils arrivent dans ton salon, et vous vous suivez d’un jeu à l’autre.</p><p class="petit">Code du salon</p><p class="lettre">${L.code}</p></div>${GD.QR.svg(l, 'QR code du lien d’invitation')}<div class="rang"><button class="b or" data-a="copie" id="b-copie">${ic('copie')}Copier le lien</button>${navigator.share && TACT ? `<button class="b" data-a="envoie">${ic('envoie')}Envoyer</button>` : ''}<button class="b plat" data-a="ferme">Fermer</button></div></div>`;
    if ($('tiroir').open) $('tiroir').close(); if (!b.open) b.showModal(); B.add('ouvert'); $('b-copie').focus();
  }
  async function copie() { const l = lien(); let ok = false; try { await navigator.clipboard.writeText(l); ok = true; } catch { const t = D.createElement('textarea'); t.value = l; t.style.cssText = 'position:fixed;opacity:0'; $('billet').append(t); t.select(); try { ok = D.execCommand('copy'); } catch { } t.remove(); } const b = $('b-copie'); if (b) { b.lastChild.textContent = ok ? 'Lien copié' : l; clearTimeout(copie.t); copie.t = setTimeout(() => { if (b.isConnected) b.lastChild.textContent = 'Copier le lien'; }, 2600); } }

  const A = { ferme, couloir: () => sors('duel'), jeu: sors, joueur: () => acces(true, !enJoueur), rends: () => acces(false), reste: ferme, sors: () => aller(sortie), inviter: billet, copie, envoie: () => navigator.share({ title: 'GRIGAMES', text: 'Viens jouer sur GRIGAMES !', url: lien() }).catch(() => { }), reessaie: () => { essais = 0; ouvre(vise); }, neuf: () => change(''), plein: () => SALLE.plein(!(D.fullscreenElement || D.webkitFullscreenElement)).catch(() => { }) };
  for (const d of [$('tiroir'), $('billet')]) { d.addEventListener('click', e => { if (e.target === d) { const r = d.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) d.close(); return; } const b = e.target.closest('[data-a]'); if (b && !b.disabled) A[b.dataset.a]?.(b.dataset.v); }); d.addEventListener('close', rendLaMain); }
  $('poignee').addEventListener('click', tiroir);

  /* ---------- ce que les jeux peuvent demander ---------- */
  const previens = (k, v) => { for (const p of [...poses]) if (p.k === k) try { p.f(v); } catch (e) { console.error(e); } }, pose = (k, f) => { const p = { k, f }; poses.add(p); return () => { poses.delete(p); }; };
  const SALLE = window.SALLE = {
    JEUX, esc, ouEst, get code() { return L.code; }, get etat() { return L.etat; }, get retour() { return retour; }, get attendu() { return attendu; }, get invite() { return arrive; },
    travaux: k => chantier(k) ? clos(k) ? 1 : 2 : 0, // en travaux : 1, fermé ; 2, fermé aux autres mais ouvert pour moi (accès admin) ; 0, ouvert à tout le monde
    surEtat: f => { const x = pose('etat', f); f(L.etat); return x; }, canal: (n, h) => L.canal(n, h),
    moi: () => ({ ...profil }), profil: p => { profil = { ...profil, ...p }; garde.mets('profil', profil); dis(); if (attendu && jeu === 'duel') previens('gens'); },
    gens: () => gens, surGens: f => { const x = pose('gens', f); f(); return x; }, lieu: (l, q = '') => { if (l === lieu && q === quoi) return; lieu = l; quoi = q; dis(); peindre(); },
    poignee: v => B.toggle('sans', !v), aller: (id, o) => aller(id, o), oublie: () => { attendu = ''; }, inviter: billet, tiroir, lien, touche: () => { poser.clic = true; if (!$('avis').hidden && (TACT || mot.conseil)) taire(); }, pret: () => poser.pret?.(), reessaie: A.reessaie,
    plein: async v => { const h = D.documentElement; if (v) { const f = h.requestFullscreen || h.webkitRequestFullscreen; if (!f) throw new Error('pas de plein écran ici'); await f.call(h, { navigationUI: 'hide' }); } else if (D.fullscreenElement || D.webkitFullscreenElement) await (D.exitFullscreen || D.webkitExitFullscreen).call(D); }
  };
  L.surEtat(e => previens('etat', e));
  for (const n of ['fullscreenchange', 'webkitfullscreenchange']) D.addEventListener(n, () => { try { cadre?.contentWindow.GD_plein?.(); } catch { } peindre(); });
  D.addEventListener('visibilitychange', () => { if (!D.hidden) L.verifie(); }); addEventListener('online', () => L.etat === 'ko' ? A.reessaie() : L.verifie());
  addEventListener('pagehide', () => L.aurevoir()); addEventListener('pageshow', e => { if (e.persisted) L.verifie(); });
  D.addEventListener('contextmenu', e => { if (e.target.closest('#poignee, #rideau')) e.preventDefault(); });

  /* ---------- on entre ---------- */
  const cle = lienAdmin(), a = lire(), arrive = !!a.code; if (clos(a.jeu)) { aDire = enTravaux(a.jeu); a.jeu = ''; } if (a.jeu && !profil.nom) attendu = a.jeu;
  B.add('debut'); ouvre(a.code || GD.lireCode(garde.lis('salon'))); poser(a.jeu && !attendu ? a.jeu : 'duel', ''); $('enseigne').classList.add('logo'); if (jeu !== 'duel') rideau(true, jeu); parLien(cle);
})();
