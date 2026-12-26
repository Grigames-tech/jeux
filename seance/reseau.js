// Qui est là. Chaque page publie sa présence et lit celle des autres : rien ne passe par un serveur à nous.
// Reseau.dis({...}) met à jour ce que les autres voient de moi. Reseau.pairs() rend les autres, une seule fois chacun.
const Reseau = (() => {
  const boite = { lis: k => { try { return sessionStorage.getItem(k); } catch { return null; } }, ecris: (k, v) => { try { v == null ? sessionStorage.removeItem(k) : sessionStorage.setItem(k, v); } catch { } } };
  const rid = () => Math.random().toString(36).slice(2, 10);
  let V = 1, id = boite.lis('salle.id') || rid(), room = null, etat = 'attente', liste = [], mien = {}, dernier = '', minuteur = 0, dernierEnvoi = 0, sur = () => { }, coupe = 0;
  const t1 = Date.now(), t0 = +boite.lis('salle.t0') || t1; boite.ecris('salle.id', id); boite.ecris('salle.t0', t0);
  const vus = new Map(); // dernier signe de vie de chaque page : { j, t }
  const RYTHME = 70;
  function pousse() {
    minuteur = 0; if (!room) return;
    const o = { ...mien, g: V, id, t0, t1, k: Math.floor(Date.now() / 2000), vi: document.hidden ? 0 : 1 }, j = JSON.stringify(o);
    if (j === dernier) return; dernier = j; dernierEnvoi = Date.now(); room.presence(o).catch(() => { });
  }
  function dis(patch, vite) { Object.assign(mien, patch); if (vite) { clearTimeout(minuteur); return pousse(); } if (!minuteur) minuteur = setTimeout(pousse, Math.max(0, RYTHME - (Date.now() - dernierEnvoi))); }
  function lire(l) {
    const n = Date.now(), par = new Map(); let jumeau = 0;
    for (const q of l) {
      if (q.sameTab || q.kind === 'agent') continue; const p = q.presence; if (!p || !p.id || p.bye) continue;
      const v = vus.get(q.peer); if (!v || v.p !== p) vus.set(q.peer, { p, t: n });
      if (p.id === id) { if (p.g === V && n - t1 > 5000 && +p.t1 < t1 && n - vus.get(q.peer).t < 3000) jumeau = 1; continue; } // onglet dupliqué, ou ma page d'avant qui s'efface
      const a = par.get(p.id); if (!a || +p.t1 > +a.presence.t1) par.set(p.id, q);
    }
    if (jumeau) { id = rid(); boite.ecris('salle.id', id); dernier = ''; pousse(); }
    liste = [...par.values()];
  }
  const silence = q => { const v = vus.get(q.peer); return v ? Date.now() - v.t : 1e9; };
  const mal = () => { etat = 'off'; room = null; sur(); };
  async function demarre(version, rappel) {
    V = version; sur = rappel; let r = null; try { r = await window.claude?.use?.('room'); } catch { }
    if (!r) { etat = 'off'; sur(); return; } room = r;
    r.onConnection(c => { etat = c ? 'ok' : 'attente'; coupe = c ? 0 : coupe || Date.now(); if (c) { dernier = ''; pousse(); } sur(); }, mal);
    r.onPeers(c => { lire(c.peers); sur(); }, mal); dernier = ''; pousse();
  }
  // Onglet caché : la salle ne prévient plus à chaque image, on regarde donc aussi nous-mêmes. Et un battement toutes les deux secondes.
  setInterval(() => { if (!room) return; pousse(); lire(room.peers()); sur(); }, 1000);
  addEventListener('pagehide', () => { try { room?.presence({ bye: 1 })?.catch?.(() => { }); } catch { } });
  addEventListener('pageshow', e => { if (e.persisted) { dernier = ''; room?.presence({ bye: null })?.catch?.(() => { }); pousse(); } });
  document.addEventListener('visibilitychange', () => { if (room) { dernier = ''; pousse(); } });
  const avant = (a, b) => a.t0 !== b.t0 ? a.t0 < b.t0 : a.id < b.id; // le premier arrivé tient la maison
  return {
    demarre, dis, silence, avant, rid,
    get id() { return id; }, get t0() { return t0; }, get etat() { return etat; }, get coupe() { return coupe; },
    pairs: () => liste.filter(q => q.presence.g === V), vieux: () => liste.some(q => q.presence.g !== V), un: i => liste.find(q => q.presence.g === V && q.presence.id === i) || null,
    moi: () => ({ t0, id })
  };
})();
