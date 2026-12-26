// Le carton à cassettes : un fichier .zip tout simple qui contient des memes, pour les porter d'un appareil à l'autre.
// Dedans : les vidéos et les images avec leur titre pour nom, leurs vignettes, et « memes.json » qui dit qui est quoi.
// N'importe quel autre zip rempli de vidéos ou d'images s'ouvre aussi.
window.K7 = window.K7 || {};
(() => {
  const K7 = window.K7, SOMMAIRE = 'memes.json';
  const TABLE = Uint32Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ n >>> 1 : n >>> 1; return n >>> 0; });
  const crc = o => { let c = 0xffffffff; for (let i = 0; i < o.length; i++) c = TABLE[(c ^ o[i]) & 255] ^ c >>> 8; return (c ^ 0xffffffff) >>> 0; };
  const illisible = () => new Error('zip illisible');

  // Lire : on ne charge que le sommaire du zip, puis chaque fichier à son tour
  async function ouvrir(zip) {
    const fin = new DataView(await zip.slice(Math.max(0, zip.size - 65557)).arrayBuffer()); let i = fin.byteLength - 22; while (i >= 0 && fin.getUint32(i, true) !== 0x06054b50) i--; if (i < 0) throw illisible();
    const taille = fin.getUint32(i + 12, true), debut = fin.getUint32(i + 16, true); if (debut === 0xffffffff || debut + taille > zip.size) throw illisible();
    const s = new DataView(await zip.slice(debut, debut + taille).arrayBuffer()), l = [];
    for (let p = 0; p + 46 <= s.byteLength && s.getUint32(p, true) === 0x02014b50;) {
      const n = s.getUint16(p + 28, true), nom = new Uint8Array(s.buffer, p + 46, n); let t; try { t = new TextDecoder('utf-8', { fatal: true }).decode(nom); } catch { t = new TextDecoder('windows-1252').decode(nom); }
      if (!/\/$|(^|\/)(__MACOSX\/|\.)/.test(t)) l.push({ nom: t, methode: s.getUint16(p + 10, true), serre: s.getUint32(p + 20, true), taille: s.getUint32(p + 24, true), ou: s.getUint32(p + 42, true) });
      p += 46 + n + s.getUint16(p + 30, true) + s.getUint16(p + 32, true);
    }
    const lire = async (x, type = '') => {
      const e = new DataView(await zip.slice(x.ou, x.ou + 30).arrayBuffer()); if (e.byteLength < 30 || e.getUint32(0, true) !== 0x04034b50) throw illisible();
      const p = x.ou + 30 + e.getUint16(26, true) + e.getUint16(28, true), b = zip.slice(p, p + x.serre); let o;
      if (x.methode === 0) o = await b.arrayBuffer(); else if (x.methode === 8 && window.DecompressionStream) o = await new Response(b.stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer(); else throw new Error('zip protégé ou trop spécial');
      return new Blob([o], { type });
    };
    const j = l.find(x => x.nom === SOMMAIRE || x.nom.endsWith('/' + SOMMAIRE)), racine = j ? j.nom.slice(0, -SOMMAIRE.length) : '', par = new Map(l.map(x => [x.nom, x])); let sommaire = null;
    if (j) try { const o = JSON.parse(await (await lire(j)).text()); if (Array.isArray(o?.memes)) sommaire = o; } catch { /* sommaire abîmé : on prend les fichiers comme ils viennent */ }
    return { fichiers: l.filter(x => x !== j), sommaire, trouver: nom => par.get(racine + nom), lire };
  }

  // Écrire : les fichiers sont posés tels quels, sans les serrer (une vidéo l'est déjà)
  function creer() {
    const morceaux = [], fiches = [], enc = new TextEncoder(), pris = new Set(); let ou = 0;
    const tete = (sig, n, c, t, central) => { const v = new DataView(new ArrayBuffer(central ? 46 : 30)); let p = 0; const u2 = x => { v.setUint16(p, x, true); p += 2; }, u4 = x => { v.setUint32(p, x, true); p += 4; }; u4(sig); if (central) u2(20); u2(20); u2(0x0800); u2(0); u2(0); u2(0x5b21); u4(c); u4(t); u4(t); u2(n); u2(0); if (central) { u2(0); u2(0); u2(0); u4(0); u4(central.ou); } return v.buffer; };
    return {
      async ajouter(nom, blob) { const o = new Uint8Array(await blob.arrayBuffer()), n = enc.encode(nom), c = crc(o); morceaux.push(tete(0x04034b50, n.length, c, o.length), n, blob); fiches.push([tete(0x02014b50, n.length, c, o.length, { ou }), n]); ou += 30 + n.length + o.length; },
      // un nom de fichier lisible partout, et jamais deux fois le même
      nommer(titre, ext) { const b = titre.replace(/[\\/:*?"<>|\u0000-\u001f]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 60).replace(/[. ]+$/, '') || 'Meme'; let n = b, k = 2; while (pris.has(n.toLowerCase())) n = `${b} (${k++})`; pris.add(n.toLowerCase()); return `memes/${n}.${ext}`; },
      fini() { const t = fiches.reduce((a, [f, n]) => a + f.byteLength + n.length, 0), v = new DataView(new ArrayBuffer(22)); v.setUint32(0, 0x06054b50, true); v.setUint16(8, fiches.length, true); v.setUint16(10, fiches.length, true); v.setUint32(12, t, true); v.setUint32(16, ou, true); return new Blob([...morceaux, ...fiches.flat(), v.buffer], { type: 'application/zip' }); }
    };
  }

  K7.pack = { SOMMAIRE, ouvrir, creer, est: f => /\.zip$/i.test(f.name || '') || /^application\/(x-)?zip/.test(f.type || '') };
})();
