// Le coffre : ce qui est rangé sur cet appareil, et nulle part ailleurs (memes, vignettes, situations, réglages).
// Quatre tiroirs : « memes » (les fiches), « fichiers » et « vignettes » (les octets, avec leur type), « divers » (le reste).
// Si le navigateur refuse de ranger (navigation privée), il répond « absent » et le jeu garde tout en mémoire.
// S'il est seulement lent à ouvrir, le jeu démarre sans lui et il prévient (surRetour) quand il est là.
window.K7 = window.K7 || {};
(() => {
  const K7 = window.K7, NOM = 'gd-cassette', TIROIRS = ['memes', 'fichiers', 'vignettes', 'divers'];
  let base = null;

  function ouvrir() {
    return base ||= new Promise(ok => {
      let r, t = 0, tard = false; const fini = d => { clearTimeout(t); if (!tard) return ok(d); if (d) { base = Promise.resolve(d); K7.coffre.surRetour?.(); } };
      try { r = window.indexedDB.open(NOM, 1); } catch { return fini(null); }
      r.onupgradeneeded = () => TIROIRS.forEach(n => { if (!r.result.objectStoreNames.contains(n)) r.result.createObjectStore(n); });
      r.onsuccess = () => { const d = r.result; d.onversionchange = () => d.close(); d.onclose = () => { base = null; }; fini(d); };
      r.onerror = () => fini(null); t = setTimeout(() => { tard = true; base = null; ok(null); }, 5000); // la prochaine demande essaiera de nouveau
    });
  }
  // Un téléphone coupe parfois la liaison avec le coffre quand la page a dormi : on le rouvre et on recommence une fois
  async function avec(tiroirs, mode, f) {
    for (let essai = 0; ; essai++) {
      const d = await ouvrir(); if (!d) throw Object.assign(new Error('coffre absent'), { code: 'absent' });
      try {
        return await new Promise((ok, non) => {
          const t = d.transaction(tiroirs, mode); let v; t.oncomplete = () => ok(v); t.onerror = t.onabort = () => non(t.error || new Error('coffre')); f(n => t.objectStore(n), r => { v = r; });
        });
      } catch (e) { if (essai || e?.name === 'QuotaExceededError') throw Object.assign(new Error(e?.message || 'coffre'), { code: e?.name === 'QuotaExceededError' ? 'plein' : 'rate' }); base = null; try { d.close(); } catch { /* déjà fermée */ } }
    }
  }

  K7.coffre = {
    surRetour: null, present: () => ouvrir().then(d => !!d),
    lire: (tiroir, cle) => avec([tiroir], 'readonly', (T, rends) => { const r = T(tiroir).get(cle); r.onsuccess = () => rends(r.result); }),
    // tout un tiroir : [[clé, valeur], …]
    tout: tiroir => avec([tiroir], 'readonly', (T, rends) => { const l = []; rends(l); const c = T(tiroir).openCursor(); c.onsuccess = () => { const x = c.result; if (x) { l.push([x.key, x.value]); x.continue(); } }; }),
    // plusieurs écritures d'un coup, toutes ou aucune : [[tiroir, clé, valeur], …] ; sans valeur, on enlève
    ranger: l => avec([...new Set(l.map(x => x[0]))], 'readwrite', T => { for (const [t, k, v] of l) if (v === undefined) T(t).delete(k); else T(t).put(v, k); }),
    // demander au navigateur de ne pas faire le ménage tout seul
    async tenir() { try { return await navigator.storage?.persisted?.() || await navigator.storage?.persist?.() || false; } catch { return false; } },
    async place() { try { const e = await navigator.storage.estimate(); return Math.max(0, e.quota - e.usage); } catch { return Infinity; } }
  };
})();
