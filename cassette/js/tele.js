// La télé : un écran dessiné dans un canvas, passé dans un effet "tube cathodique".
window.K7 = window.K7 || {};
(() => {
  const K7 = window.K7, T = window.THREE;
  const { boite, matiere, dessin, mesh, mat4, clamp } = K7;
  const L = 880, H = 660;

  const NUANCEUR = {
    vertexShader: `varying vec2 vUv; varying vec3 vN; void main(){ vUv=uv; vN=normalize(normalMatrix*normal); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `
      uniform sampler2D map; uniform float temps, neige, defaut, allume; varying vec2 vUv; varying vec3 vN;
      float h(vec2 c){ return fract(sin(dot(c,vec2(12.9898,78.233)))*43758.5453); }
      void main(){
        vec2 u=vUv, p=vUv*2.-1.;
        // image qui s'ouvre comme un vieux tube
        float ouv=clamp(allume,0.,1.); float hy=smoothstep(.15,1.,ouv), hx=smoothstep(0.,.35,ouv);
        vec2 q=vec2(p.x/max(hx,.001),p.y/max(hy,.004)); float dedans=step(abs(q.x),1.)*step(abs(q.y),1.); u=q*.5+.5;
        float li=floor(u.y*232.), f=floor(temps*22.);
        float saute=step(.992-defaut*.42,h(vec2(li,f)));
        u.x+=saute*(h(vec2(li,f+3.))-.5)*.09*defaut;
        float bande=smoothstep(.06,0.,abs(fract(u.y*.9+temps*.21)-.5)); u.x+=bande*.004*(1.+defaut*7.);
        float ca=.0013+defaut*.009;
        vec3 c=vec3(texture2D(map,u+vec2(ca,0.)).r,texture2D(map,u).g,texture2D(map,u-vec2(ca,0.)).b);
        float n=h(vec2(floor(u.x*330.),li)+fract(temps*9.7)*61.);
        c=mix(c,vec3(.03+.8*n*n),neige); c+=(n-.5)*.028;
        c*=.9+.1*sin(u.y*232.*6.2832); c*=1.+bande*.05;
        float v=1.-dot(p*p*p*p,vec2(.34)); c*=clamp(v,0.,1.);
        c*=dedans*(1.+(1.-ouv)*3.);
        vec2 b=abs(p)-vec2(.93); float r=length(max(b,0.))-.07; float bord=1.-smoothstep(-.012,.008,r);
        // reflet du verre
        float ref=smoothstep(.62,.1,length(p-vec2(-.62,.78)))*.05+smoothstep(.012,0.,abs(p.y-.9+p.x*.12))*.0;
        vec3 fin=mix(vec3(.006,.006,.009),c*1.22,bord)+ref*vec3(1.,.93,.86)*bord;
        gl_FragColor=vec4(fin,1.);
        #include <colorspace_fragment>
      }`
  };

  // Dessine une source (vidéo, image, canvas) en entier, avec son propre flou en fond si elle est verticale
  const flou = document.createElement('canvas'); flou.width = 24; flou.height = 18;
  const xf = flou.getContext('2d');
  const taille = s => s ? [s.videoWidth || s.naturalWidth || s.width || 0, s.videoHeight || s.naturalHeight || s.height || 0] : [0, 0];
  function cadrer(c, src, x, y, w, h, remplir) {
    const [sw, sh] = taille(src); if (!sw || !sh) return false;
    if (src.tagName === 'VIDEO' && src.readyState < 2) return false;
    const rs = sw / sh, rc = w / h;
    const couvre = (cx, X, Y, W, HH) => { const k = Math.max(W / sw, HH / sh), a = W / k, b = HH / k; cx.drawImage(src, (sw - a) / 2, (sh - b) / 2, a, b, X, Y, W, HH); };
    if (remplir || Math.abs(rs / rc - 1) < .12) { couvre(c, x, y, w, h); return true; }
    couvre(xf, 0, 0, 24, 18); c.imageSmoothingEnabled = true; c.drawImage(flou, 1, 1, 22, 16, x, y, w, h);
    c.fillStyle = 'rgba(10,6,14,.42)'; c.fillRect(x, y, w, h);
    const k = Math.min(w / sw, h / sh); c.drawImage(src, x + (w - sw * k) / 2, y + (h - sh * k) / 2, sw * k, sh * k);
    return true;
  }
  K7.cadrer = cadrer;
  // Un meme dans son cadre. Une image fixe reste vivante : coup de zoom à l'arrivée, puis elle avance doucement
  function montrer(c, m, x, y, w, h) {
    const B = K7.banque, s = B.vue(m); if (!m.image || m.anime) return cadrer(c, s, x, y, w, h) || cadrer(c, m.affiche, x, y, w, h);
    const t = B.temps(m), k = 1 + .14 * t / m.duree + (m.debut ? .32 * Math.exp(-t * 13) : 0), X = x + w / 2, Y = y + h / 2 + Math.sin(t * 70) * h * .02 * Math.exp(-t * 7);
    c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.translate(X, Y); c.scale(k, k); c.translate(-X, -Y); cadrer(c, s, x, y, w, h); c.restore(); return true;
  }

  const OSD = (c, t, x, y, px, al = 'left', coul = '#fff') => { c.font = `${px}px VT323, "Courier New", monospace`; c.textAlign = al; c.textBaseline = 'alphabetic'; c.lineJoin = 'round'; c.lineWidth = Math.max(5, px * .13); c.strokeStyle = 'rgba(8,4,14,.62)'; c.strokeText(t, x + 1, y + 2); c.fillStyle = coul; c.fillText(t, x, y); };
  const triangle = (c, x, y, s, coul = '#fff') => { c.beginPath(); c.moveTo(x, y - s); c.lineTo(x + s * .9, y - s / 2); c.lineTo(x, y); c.closePath(); c.lineJoin = 'round'; c.lineWidth = 7; c.strokeStyle = 'rgba(8,4,14,.62)'; c.stroke(); c.fillStyle = coul; c.fill(); };
  const mmss = s => `0:${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

  // Quatre bandes arc-en-ciel façon jaquette de cassette vierge
  function bandes(c, w, h, y, ep, dec = 0) {
    ['#e8442e', '#ff8a1f', '#ffd23f', '#13a592'].forEach((k, i) => {
      c.strokeStyle = k; c.lineWidth = ep + 1; c.lineJoin = 'miter'; const o = i * ep;
      c.beginPath(); c.moveTo(-20, y + o); c.lineTo(w * .52 - o * .41 + dec, y + o); c.lineTo(w * .52 - o * .41 + dec + 120, y + o + 120); c.lineTo(w + 20, y + o + 120); c.stroke();
    });
  }

  // ---------- Les programmes ----------
  K7.PROG = {
    accueil: () => ({ nom: 'accueil', peindre(c, t) {
      c.fillStyle = '#231a2e'; c.fillRect(0, 0, L, H);
      bandes(c, L, H, 392, 25, Math.sin(t * .6) * 14);
      c.save(); c.translate(L / 2, 0); c.textAlign = 'center'; c.textBaseline = 'alphabetic';
      const titre = (s, y, px, x = 0) => { c.font = `${px}px "Bowlby One", Impact, sans-serif`; c.fillStyle = '#0e0a13'; c.fillText(s, x + 7, y + 8); c.fillStyle = '#fbf0d8'; c.fillText(s, x, y); };
      titre('CASSETTE', 212, 126); titre('-TOI !', 350, 150, 34);
      c.restore();
      if (t % 1.3 < .85) { triangle(c, 54, 82, 34); OSD(c, 'PLAY', 96, 84, 52); }
      OSD(c, 'SP', L - 54, 84, 52, 'right');
      OSD(c, mmss(t), L - 54, H - 48, 52, 'right');
    } }),
    // L'écran bleu du magnéto : la situation s'écrit lettre par lettre
    situation: (texte, titre, vitesse = 26) => {
      const p = { nom: 'situation', debut: null, lettres: 0, fini: false, surLettre: null, complet: false, peindre(c, t) {
        if (p.debut == null) p.debut = t;
        const n = p.complet ? texte.length : Math.floor((t - p.debut) * vitesse);
        if (n > p.lettres && p.lettres < texte.length) { p.lettres = Math.min(n, texte.length); p.surLettre?.(texte[p.lettres - 1]); }
        p.fini = p.lettres >= texte.length;
        c.fillStyle = '#1c36c9'; c.fillRect(0, 0, L, H);
        const g = c.createRadialGradient(L / 2, H / 2, 60, L / 2, H / 2, 560); g.addColorStop(0, 'rgba(96,132,255,.42)'); g.addColorStop(1, 'rgba(8,16,92,.45)'); c.fillStyle = g; c.fillRect(0, 0, L, H);
        OSD(c, titre, 54, 88, 52); OSD(c, 'AV1', L - 54, 88, 52, 'right');
        let px = 116, l; do { c.font = `${px}px VT323, "Courier New", monospace`; l = K7.lignes(c, texte, L - 120); px -= 4; } while (l.length * px * .92 > H - 230 && px > 40);
        px += 4; const lh = px * .9, y0 = H / 2 + 26 - (l.length - 1) * lh / 2 + px * .28; let reste = p.lettres, bx = 0, by = 0;
        l.forEach((s, i) => { const vu = s.slice(0, Math.max(0, reste)); const w = c.measureText(s).width, x = (L - w) / 2; if (reste > 0) { OSD(c, vu, x, y0 + i * lh, px); bx = x + c.measureText(vu).width; by = y0 + i * lh; } reste -= s.length + 1; });
        if (by && (t * 2.2 % 1 < .55 || !p.fini)) { c.fillStyle = '#fff'; c.fillRect(bx + 6, by - px * .58, px * .34, px * .62); }
      } };
      return p;
    },
    message: (gros, petit, fond = '#231a2e') => ({ nom: 'message', peindre(c, t) {
      c.fillStyle = fond; c.fillRect(0, 0, L, H); bandes(c, L, H, 470, 20, Math.sin(t) * 10);
      c.textAlign = 'center'; c.textBaseline = 'alphabetic'; let px = 128; do { c.font = `${px}px "Bowlby One", Impact, sans-serif`; px -= 4; } while (c.measureText(gros).width > L - 90 && px > 30);
      c.fillStyle = '#0e0a13'; c.fillText(gros, L / 2 + 7, 306); c.fillStyle = '#fbf0d8'; c.fillText(gros, L / 2, 298);
      if (petit) OSD(c, petit, L / 2, 392, 58, 'center', '#ffd23f');
    } }),
    // Les cassettes sont en route : deux bobines qui tournent, et où on en est
    attente: (texte, ou) => ({ nom: 'attente', peindre(c, t) {
      c.fillStyle = '#120c18'; c.fillRect(0, 0, L, H); const a = t * 3.4, p = clamp(ou?.() ?? 0, 0, 1);
      c.fillStyle = '#fbf0d8'; c.beginPath(); c.roundRect(L / 2 - 210, 150, 420, 232, 20); c.fill(); K7.rayures(c, L / 2 - 210, 334, 420, 30); c.fillStyle = '#231a2e'; c.beginPath(); c.roundRect(L / 2 - 158, 196, 316, 112, 56); c.fill();
      [-98, 98].forEach((x, i) => { c.save(); c.translate(L / 2 + x, 252); c.fillStyle = '#5b4668'; c.beginPath(); c.arc(0, 0, i ? 30 + 20 * p : 50 - 20 * p, 0, 7); c.fill(); c.rotate(a); c.fillStyle = '#fbf0d8'; c.beginPath(); c.arc(0, 0, 25, 0, 7); c.fill(); c.fillStyle = '#231a2e'; for (let n = 0; n < 6; n++) { c.rotate(Math.PI / 3); c.fillRect(-4, 13, 8, 12); } c.restore(); });
      OSD(c, texte, L / 2, 488, 62, 'center'); if (ou) { c.fillStyle = 'rgba(251,240,216,.22)'; c.fillRect(L / 2 - 210, 520, 420, 16); c.fillStyle = '#ffb02e'; c.fillRect(L / 2 - 210, 520, 420 * p, 16); }
    } }),
    // Le décompte des vieilles bobines : 3, 2, 1
    decompte: (pas = .85) => ({ nom: 'decompte', peindre(c, t) {
      const n = Math.max(1, 3 - Math.floor(t / pas)), u = t < pas * 3 ? t / pas % 1 : 1, x = L / 2, y = H / 2; c.fillStyle = '#d8cbb0'; c.fillRect(0, 0, L, H);
      c.fillStyle = '#b5a686'; c.beginPath(); c.moveTo(x, y); c.arc(x, y, 760, -Math.PI / 2, -Math.PI / 2 + u * Math.PI * 2); c.closePath(); c.fill();
      c.strokeStyle = '#231a2e'; c.lineWidth = 5; c.beginPath(); c.moveTo(0, y); c.lineTo(L, y); c.moveTo(x, 0); c.lineTo(x, H); c.stroke(); c.lineWidth = 11; [292, 250].forEach(r => { c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke(); });
      const k = 1 + .22 * Math.exp(-u * 9); c.save(); c.translate(x, y); c.scale(k, k); c.fillStyle = '#231a2e'; c.font = '360px "Bowlby One", Impact, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(n, 0, 16); c.restore();
      c.fillStyle = 'rgba(35,26,46,.5)'; for (let i = 0; i < 5; i++) { const a = Math.sin(Math.floor(t * 14) * 12.9 + i * 78) * 43758.5, r = a - Math.floor(a); c.fillRect(r * L, 0, 1.5, H); c.fillRect((r * 7 % 1) * L, (r * 13 % 1) * H, 5, 5); }
    } }),
    // Un meme en pleine lecture
    video: (media, o = {}) => ({ nom: 'video', media, peindre(c, t) {
      c.fillStyle = '#0c0910'; c.fillRect(0, 0, L, H);
      montrer(c, media, 0, 0, L, H);
      const bas = o.bandeauHaut ? 150 : H; if (o.coin && !(o.bandeau && o.bandeauHaut)) { triangle(c, 46, 78, 30); OSD(c, o.coin, 84, 80, 50); }
      const vient = media.charge && !media.video && !media.image && !media.erreur ? K7.partage.avancement(media.id) : null; // il arrive de chez un autre joueur
      if (vient != null) { c.fillStyle = 'rgba(12,9,16,.6)'; c.fillRect(0, H - 108, L, 108); OSD(c, 'ÇA ARRIVE…', 46, H - 44, 54); c.fillStyle = 'rgba(251,240,216,.25)'; c.fillRect(330, H - 70, 500, 18); c.fillStyle = '#ffb02e'; c.fillRect(330, H - 70, 500 * vient, 18); }
      else if (media.erreur) { c.fillStyle = 'rgba(12,9,16,.6)'; c.fillRect(0, H - 108, L, 108); OSD(c, 'PERDUE EN ROUTE', L / 2, H - 42, 58, 'center', '#ffb02e'); }
      else if (o.temps !== false) OSD(c, mmss(K7.banque.temps(media)), L - 46, H - 42, 50, 'right');
      if (o.bandeau) {
        c.fillStyle = '#fbf0d8'; c.fillRect(0, bas - 150, L, 150); K7.rayures(c, 0, o.bandeauHaut ? 146 : H - 168, L, 22);
        c.fillStyle = '#231a2e'; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; let px = 72; do { c.font = `${px}px "Bowlby One", Impact, sans-serif`; px -= 3; } while (c.measureText(o.bandeau).width > (o.points ? L - 310 : L - 90) && px > 24);
        c.fillText(o.bandeau, 44, bas - 44); if (o.points) { c.textAlign = 'right'; c.font = '46px "Bowlby One", Impact, sans-serif'; c.fillStyle = '#e8442e'; c.fillText(o.points, L - 44, bas - 48); }
      }
    } }),
    // Tous les memes de la manche côte à côte, pour voter
    mosaique: (medias, etat) => {
      const n = medias.length, col = n <= 2 ? n : n <= 4 ? 2 : 3, lig = Math.ceil(n / col), m = 14, hh = H - 16;
      const cases = medias.map((_, i) => { const w = (L - m * (col + 1)) / col, h = Math.min((hh - m * (lig + 1)) / lig, w * .8), y0 = (H - (lig * h + (lig - 1) * m)) / 2, dl = i >= (lig - 1) * col && n % col ? (col - n % col) * (w + m) / 2 : 0; return { x: m + (i % col) * (w + m) + dl, y: y0 + Math.floor(i / col) * (h + m), w, h }; });
      return { nom: 'mosaique', cases, peindre(c, t) {
        c.fillStyle = '#17101f'; c.fillRect(0, 0, L, H);
        medias.forEach((md, i) => {
          const k = cases[i], moi = etat.interdits?.includes(i), sel = etat.choix === i, vis = etat.survol === i;
          c.save(); c.beginPath(); c.rect(k.x, k.y, k.w, k.h); c.clip(); c.fillStyle = '#2a2036'; c.fillRect(k.x, k.y, k.w, k.h);
          montrer(c, md, k.x, k.y, k.w, k.h);
          if (moi) { c.fillStyle = 'rgba(20,12,28,.72)'; c.fillRect(k.x, k.y, k.w, k.h); OSD(c, 'TA CASSETTE', k.x + k.w / 2, k.y + k.h / 2 + 14, 44, 'center'); }
          c.restore();
          const b = 74; c.fillStyle = sel ? '#ffd23f' : '#fbf0d8'; c.fillRect(k.x, k.y, b, b * .92); c.fillStyle = '#231a2e'; c.font = '48px "Bowlby One", Impact, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(i + 1, k.x + b / 2, k.y + b * .49);
          if (sel || (vis && !moi)) { c.strokeStyle = sel ? '#ffd23f' : '#fbf0d8'; c.lineWidth = sel ? 13 : 7; c.strokeRect(k.x + 5, k.y + 5, k.w - 10, k.h - 10); }
        });
        c.textBaseline = 'alphabetic';
      } };
    }
  };

  // ---------- L'objet télé ----------
  K7.creerTele = () => {
    const g = new T.Group(), canvas = document.createElement('canvas'); canvas.width = L; canvas.height = H;
    const c = canvas.getContext('2d', { alpha: false }), tex = new T.CanvasTexture(canvas); tex.colorSpace = T.SRGBColorSpace; tex.generateMipmaps = false; tex.minFilter = tex.magFilter = T.LinearFilter;
    const uni = { map: { value: tex }, temps: { value: 0 }, neige: { value: 0 }, defaut: { value: 0 }, allume: { value: 0 } };

    const bois = dessin(512, 256, (x, w, h) => { x.fillStyle = '#6a3b22'; x.fillRect(0, 0, w, h); const r = K7.hasard(2); for (let i = 0; i < 90; i++) { x.strokeStyle = `rgba(${r() > .5 ? '34,14,6' : '176,108,62'},${.08 + r() * .16})`; x.lineWidth = 1 + r() * 4; const y = r() * h; x.beginPath(); x.moveTo(0, y); x.bezierCurveTo(w * .3, y + r() * 22 - 11, w * .7, y + r() * 22 - 11, w, y); x.stroke(); } });
    const plast = matiere('#2a2430', { roughness: .4 }), chrome = matiere('#dfe3ea', { metalness: 1, roughness: .22 });
    g.add(mesh(boite(3.96, 2.86, 1.25, .16, 5), matiere('#ffffff', { map: bois, roughness: .48 }), 0, 1.52, -.62));
    g.add(mesh(boite(3.74, 2.64, .16, .11, 4), plast, 0, 1.52, .03));
    // écran bombé
    const geo = new T.PlaneGeometry(2.82, 2.115, 26, 20), p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i) / 1.41, y = p.getY(i) / 1.0575; p.setZ(i, .1 * (1 - x * x * .55 - y * y * .45)); }
    geo.computeVertexNormals();
    const ecran = new T.Mesh(geo, new T.ShaderMaterial({ ...NUANCEUR, uniforms: uni, toneMapped: false })); ecran.position.set(-.34, 1.53, .1); g.add(ecran);
    const cadre = new T.Shape(); const rr = (s, w, h, r) => { s.moveTo(-w + r, -h); s.lineTo(w - r, -h); s.quadraticCurveTo(w, -h, w, -h + r); s.lineTo(w, h - r); s.quadraticCurveTo(w, h, w - r, h); s.lineTo(-w + r, h); s.quadraticCurveTo(-w, h, -w, h - r); s.lineTo(-w, -h + r); s.quadraticCurveTo(-w, -h, -w + r, -h); };
    rr(cadre, 1.5, 1.14, .17); const trou = new T.Path(); rr(trou, 1.345, 1.0, .15); cadre.holes.push(trou);
    g.add(mesh(new T.ExtrudeGeometry(cadre, { depth: .1, bevelEnabled: true, bevelSize: .025, bevelThickness: .03, bevelSegments: 3, curveSegments: 10 }), matiere('#17131b', { roughness: .32 }), -.34, 1.53, .1));
    // panneau de droite : boutons, haut-parleur, marque
    const pan = new T.Group(); pan.position.set(1.5, 1.52, .115); g.add(pan);
    pan.add(mesh(boite(.58, 2.36, .04, .02), matiere('#b9a98c', { metalness: .55, roughness: .42 }), 0, 0, 0));
    const boutons = [.82, .27].map((y, i) => { const b = new T.Group(); b.position.set(0, y, .05); const d = mesh(new T.CylinderGeometry(.19, .2, .11, 32), plast); d.rotation.x = Math.PI / 2; b.add(d); b.add(mesh(new T.TorusGeometry(.195, .014, 8, 32), chrome, 0, 0, .02)); b.add(mesh(boite(.045, .2, .05, .015), matiere('#fbf0d8'), 0, .06, .07)); b.rotation.z = i ? -.7 : .5; pan.add(b); return b; });
    for (let i = 0; i < 9; i++) pan.add(mesh(boite(.4, .035, .03, .012), matiere('#1c1720', { roughness: .5 }), 0, -.2 - i * .075, .02, false));
    const diode = mesh(new T.SphereGeometry(.028, 12, 10), new T.MeshBasicMaterial({ color: '#ff3b2f' }), 0, -1.02, .03, false); pan.add(diode);
    // antenne, napperon et bibelot, comme chez mamie
    const pied = mesh(boite(.5, .1, .22, .045), plast, .75, 3.0, -.7); g.add(pied);
    const tiges = [[-.5, 1.25], [.42, 1.05]].map(([rz, l]) => { const a = new T.Group(); a.position.set(.75, 3.04, -.7); a.rotation.z = -rz; const t = mesh(new T.CylinderGeometry(.011, .016, l, 8), chrome, 0, l / 2, 0); a.add(t); a.add(mesh(new T.SphereGeometry(.032, 10, 8), chrome, 0, l, 0)); g.add(a); return a; });
    const dent = dessin(256, 256, (x, w) => { x.clearRect(0, 0, w, w); x.translate(w / 2, w / 2); x.fillStyle = '#fff8ea'; x.beginPath(); for (let i = 0; i <= 180; i++) { const a = i / 180 * Math.PI * 2, r = 112 + 11 * Math.abs(Math.sin(a * 9)); x.lineTo(Math.cos(a) * r, Math.sin(a) * r); } x.fill(); x.globalCompositeOperation = 'destination-out'; [[98, 18, 6], [80, 18, 7], [58, 12, 8], [36, 8, 7]].forEach(([r, n, s]) => { for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; x.beginPath(); x.ellipse(Math.cos(a) * r, Math.sin(a) * r, s, s * .62, a, 0, 7); x.fill(); } }); });
    const nap = new T.PlaneGeometry(1.25, 1.25, 18, 18), np = nap.attributes.position; for (let i = 0; i < np.count; i++) { const y = np.getY(i); if (y < -.33) { np.setZ(i, (y + .33) * 1.0); np.setY(i, -.33 - (-.33 - y) * .12); } } nap.computeVertexNormals();
    const napp = mesh(nap, matiere('#fff', { map: dent, transparent: true, alphaTest: .4, side: T.DoubleSide, roughness: .95 }), -.72, 2.962, -.36); napp.rotation.x = -Math.PI / 2; g.add(napp);
    const boule = new T.Group(); boule.position.set(-.72, 2.97, -.5); boule.add(mesh(new T.CylinderGeometry(.17, .21, .12, 24), matiere('#b3202a', { roughness: .4 }), 0, .06, 0)); boule.add(mesh(K7.fusion([{ g: new T.CylinderGeometry(.008, .012, .16, 6), m: mat4(0, .33, 0) }, { g: new T.ConeGeometry(.05, .12, 4), m: mat4(0, .25, 0) }, { g: new T.CylinderGeometry(.035, .1, .1, 4), m: mat4(0, .17, 0) }]), matiere('#c89b45', { metalness: .6, roughness: .4 }))); const ve = mesh(new T.SphereGeometry(.2, 26, 20), new T.MeshStandardMaterial({ color: '#cfeaff', transparent: true, opacity: .2, roughness: .05, envMapIntensity: 2 }), 0, .27, 0, false); boule.add(ve); g.add(boule);

    let prog = null, suivant = null, neige = 0, defaut = 0, allume = 0, versAllume = 0, tProg = 0, tNeige = 0, mini = document.createElement('canvas'); mini.width = 8; mini.height = 6;
    const xm = mini.getContext('2d', { willReadFrequently: true }), lueur = new T.Color('#223'), cible = new T.Color(); let image = 0;
    return {
      groupe: g, ecran, boutons, lueur, L, H,
      get programme() { return prog; },
      allumer(v = true) { versAllume = v ? 1 : 0; },
      replier(v) { tiges.forEach((a, i) => { a.rotation.z = [.5, -.42][i] * (v ? 2.75 : 1); }); }, // les antennes, quand le néon est juste au-dessus
      // change de programme avec un éclat de neige entre les deux
      passer(p, o = {}) { suivant = { p, fait: o.fait }; tNeige = o.neige ?? .28; defaut = Math.max(defaut, .8); if (!tNeige) { prog = p; tProg = 0; suivant = null; o.fait?.(); } boutons[0].userData.v = (boutons[0].userData.v ?? .5) - .6; },
      secouer(v = 1) { defaut = Math.max(defaut, v); },
      maj(dt, t) {
        allume = K7.damp(allume, versAllume, versAllume ? 5 : 9, dt); boutons[0].rotation.z = K7.damp(boutons[0].rotation.z, boutons[0].userData.v ?? .5, 12, dt);
        if (suivant) { tNeige -= dt; if (tNeige <= 0) { prog = suivant.p; tProg = 0; const f = suivant.fait; suivant = null; f?.(); } }
        neige = K7.damp(neige, suivant ? 1 : 0, suivant ? 40 : 15, dt); defaut = K7.damp(defaut, 0, 2.6, dt); tProg += dt;
        if (prog) { c.save(); prog.peindre(c, tProg); c.restore(); tex.needsUpdate = true; }
        uni.temps.value = t % 100; uni.neige.value = neige; uni.defaut.value = defaut; uni.allume.value = allume;
        if (++image % 3 === 0 && prog) { // couleur moyenne de l'image : elle éclaire le salon
          xm.drawImage(canvas, 0, 0, 8, 6); const d = xm.getImageData(0, 0, 8, 6).data; let r = 0, v = 0, b = 0; for (let i = 0; i < d.length; i += 4) { r += d[i]; v += d[i + 1]; b += d[i + 2]; } const n = d.length / 4 * 255;
          cible.setRGB(r / n, v / n, b / n, T.SRGBColorSpace); if (neige > .3) cible.lerp(new T.Color(.42, .45, .52), neige);
        }
        lueur.lerp(cible, 1 - Math.exp(-14 * dt)); if (versAllume < 1) lueur.multiplyScalar(allume);
      }
    };
  };
})();
