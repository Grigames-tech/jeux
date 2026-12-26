// Le rendu : charge les décors cuits (salles/*.json), les matières, et dessine l'image avec lumières par groupe, lampe torche, reflets et lueurs.
const Rendu = (() => {
  const T3 = THREE, v2 = (x = 0, y = 0) => new T3.Vector2(x, y), v3 = (x = 0, y = 0, z = 0) => new T3.Vector3(x, y, z), v4 = () => new T3.Vector4();
  const NIVEAUX = [{ n: 'legere', ech: 0, omb: 0, lueur: 0, miroir: 0, env: 64 }, { n: 'moyenne', ech: 4, omb: 512, lueur: 1, miroir: 0, env: 128 }, { n: 'belle', ech: 4, omb: 1024, lueur: 1, miroir: 1, env: 128 }];
  let R, N = NIVEAUX[2], anis = 1, echelle = 1, leger = false; const noir = new T3.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1), blanc = new T3.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1), plat = new T3.DataTexture(new Uint8Array([128, 128, 150, 255]), 1, 1); for (const t of [noir, blanc, plat]) t.needsUpdate = true;
  const vide6 = new T3.CubeTexture(Array.from({ length: 6 }, () => { const c = document.createElement('canvas'); c.width = c.height = 1; return c; })); vide6.needsUpdate = true;
  // Réglages communs à toutes les matières : le jeu les change à chaque image
  const C = { uT: { value: 0 }, uCam: { value: v3() }, uTP: { value: [v3(), v3(), v3(), v3()] }, uTD: { value: [v3(0, 0, -1), v3(0, 0, -1), v3(0, 0, -1), v3(0, 0, -1)] }, uTC: { value: [v3(), v3(), v3(), v3()] }, uOmb: { value: null }, uOmbM: { value: new T3.Matrix4() }, uOmbK: { value: 0 }, uLar: { value: 1 }, uBrume: { value: new T3.Vector4(.01, .02, .025, 0) }, uExp: { value: 1 }, uNB: { value: new T3.Vector4(0, 0, 0, 0) }, uGene: { value: 1 } };

  /* ---------- Matières ---------- */
  // t : mètres par motif (déjà dans les UV), m : métal, r : facteur de rugosité, e : velouté, n : force du relief
  const MAT = { noyer: { r: 1, n: .8 }, acajou: { r: 1, n: .8 }, parquet: { n: .9 }, planche: {}, damier: { sol: 1, r: .8 }, marbre: { r: .9 }, marbrevert: { r: .9 }, moquette: { e: .5 }, papier: { n: .7 }, papierrouge: { n: .7 }, velours: { e: 1.1, n: .6 }, platre: { n: .6 }, beton: {}, peinture: { n: .7 }, laiton: { m: .62, r: .9 }, acier: { m: .55 }, fonte: { m: .25 }, rouille: {}, tole: {}, grille: { m: .3 }, pierre: {}, faience: {}, cuir: { n: .8 }, toile: { e: .25 }, feuille: {}, liege: {}, corde: {}, uni: { nu: 1 }, ecran: { nu: 1 }, noir: { nu: 1 }, glace: { nu: 1, m: 1, r: .02 }, image: { nu: 1 }, verre: { nu: 1, verre: 1, e: .035 }, lueur: { nu: 1 }, eau: { nu: 1 } };
  const imgs = new Map(), attente = [];
  function image(url, o = {}) {
    if (imgs.has(url)) return imgs.get(url); const t = new T3.Texture(); t.wrapS = t.wrapT = o.fixe ? T3.ClampToEdgeWrapping : T3.RepeatWrapping; t.minFilter = o.fixe ? T3.LinearFilter : T3.LinearMipmapLinearFilter; t.generateMipmaps = !o.fixe; t.anisotropy = o.fixe ? 1 : anis; if (o.srgb) t.encoding = T3.sRGBEncoding; if (o.brut) { t.minFilter = t.magFilter = T3.NearestFilter; t.generateMipmaps = false; } t.flipY = o.flip !== false; t.colorSpace = 0;
    attente.push(new Promise((ok, non) => { const i = new Image(); i.onload = () => { t.image = i; if (leger && !o.brut && i.width > 512) try { const c = document.createElement('canvas'), k = Math.max(512, i.width / 2) / i.width; c.width = i.width * k; c.height = i.height * k; const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(i, 0, 0, c.width, c.height); t.image = c; i.onerror = null; i.src = ''; } catch { t.image = i; } t.needsUpdate = true; Rendu.charge.fait++; Rendu.surCharge?.(); ok(); }; i.onerror = () => { Rendu.charge.fait++; non(new Error('image ' + url)); }; Rendu.charge.total++; i.src = url; })); imgs.set(url, t); return t;
  }
  const VS = `precision highp float; precision highp int; in vec3 position,normal; in vec2 uv,uv2; in vec4 color; uniform mat4 modelMatrix,viewMatrix,projectionMatrix; out vec3 vP,vN; out vec2 vU,vL; out vec4 vC;
    #ifdef SOMMET
    uniform sampler2D uL0,uL1,uL2,uL3,uL4; uniform vec3 uW[5]; out vec3 vI;
    #endif
    #ifdef DEFORME
    uniform float uT; DEFORME
    #endif
    void main(){ vec3 p=position; vec3 n=normal;
    #ifdef DEFORME
    deforme(p,n);
    #endif
    vec4 w=modelMatrix*vec4(p,1.); vP=w.xyz; vN=mat3(modelMatrix)*n; vU=uv; vL=uv2; vC=color;
    #ifdef SOMMET
    vI=vec3(0.); vec3 l;
    #define G(t,i) l=textureLod(t,uv2,0.).rgb; vI+=l*l*uW[i];
    GROUPES
    #endif
    gl_Position=projectionMatrix*viewMatrix*w; }`;
  const LUM = `uniform vec3 uTP[4],uTD[4],uTC[4]; uniform sampler2D uOmb; uniform mat4 uOmbM; uniform float uOmbK,uLar;
    float ombre(vec3 p){ if(uOmbK<=0.) return 1.; vec4 q=uOmbM*vec4(p,1.); vec3 c=q.xyz/q.w*.5+.5; if(q.w<=0.||c.z>1.||any(lessThan(c.xy,vec2(0.)))||any(greaterThan(c.xy,vec2(1.)))) return 1.; float j=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584)))), s=0.; mat2 m=mat2(cos(j*6.28),sin(j*6.28),-sin(j*6.28),cos(j*6.28)); for(int i=0;i<5;i++){ vec2 d=m*(vec2(float(i==1)-float(i==2),float(i==3)-float(i==4))+.18)*uOmbK*1.5; s+=step(c.z-.0009,texture(uOmb,c.xy+d).r); } return s*.2; }`;
  const FS = `precision highp float; precision highp int; in vec3 vP,vN; in vec2 vU,vL; in vec4 vC; layout(location=0) out vec4 oC; uniform vec3 uCam; uniform float uT,uExp; uniform vec4 uBrume; uniform vec3 uTeinte,uHi; uniform vec4 uM,uNB; uniform float uGene,uAl; uniform float uRel; uniform sampler2D uMap,uNr; uniform samplerCube uEnv; uniform float uEnvK; uniform vec3 uB0,uB1,uBP; uniform vec3 uAmb[6]; uniform vec3 uW[5]; ${LUM}
    #ifdef CARTE
    uniform sampler2D uL0,uL1,uL2,uL3,uL4;
    #endif
    #ifdef SOMMET
    in vec3 vI;
    #endif
    #ifdef MIROIR
    uniform sampler2D uMir; uniform vec2 uEcran;
    #endif
    #ifdef PLUS
    PLUS
    #endif
    void main(){ vec3 N=normalize(vN); if(!gl_FrontFacing) N=-N; vec3 G=N, V=normalize(uCam-vP); vec2 uv=vU; vec4 tc=vC; float ao=clamp(tc.a,0.,1.); vec3 base=pow(max(tc.rgb,vec3(0.)),vec3(2.2))*uTeinte; float ru=uM.y;
    #ifdef NU
    #ifdef IMAGE
    base*=texture(uMap,uv).rgb;
    #endif
    #else
    base*=texture(uMap,uv).rgb; vec3 nr=texture(uNr,uv).rgb; ru=clamp(nr.b*uM.y,.03,1.); vec2 dn=(nr.rg*2.-1.)*uRel; vec3 q0=dFdx(vP),q1=dFdy(vP); vec2 s0=dFdx(uv),s1=dFdy(uv); vec3 a1=cross(q1,N),a0=cross(N,q0); vec3 tg=a1*s0.x+a0*s1.x, bt=a1*s0.y+a0*s1.y; float mx=max(dot(tg,tg),dot(bt,bt)); if(mx>0.){ float k=inversesqrt(mx); N=normalize(N+tg*k*dn.x+bt*k*dn.y); }
    #endif
    vec3 I=vec3(0.);
    #ifdef CARTE
    vec3 l;
    #define G(t,i) l=texture(t,vL).rgb; I+=l*l*uW[i];
    GROUPES
    #elif defined(SOMMET)
    I=vI;
    #else
    vec3 sg=step(vec3(0.),G), g2=G*G; I=g2.x*mix(uAmb[1],uAmb[0],sg.x)+g2.y*mix(uAmb[3],uAmb[2],sg.y)+g2.z*mix(uAmb[5],uAmb[4],sg.z); I*=ao*ao*.75+ao*.25;
    #endif
    
    #ifdef VERRE
    if(dot(N,V)<0.) N=-N;
    #endif
    float nv=clamp(dot(N,V),.001,1.), metal=uM.x; vec3 F0=mix(vec3(.045),base,metal), dif=base*(1.-metal); vec3 c=dif*I;
    c+=uM.z*base*I*pow(1.-nv,2.5);
    float occ=clamp(dot(I,vec3(.45)),0.,1.); vec3 Rf=reflect(-V,N); vec3 F=F0+(max(vec3(1.-ru),F0)-F0)*pow(1.-nv,5.);
    if(uEnvK>0.){ vec3 rd=Rf; if(uB1.x>uB0.x){ rd+=vec3(1.3e-5,1.1e-5,.9e-5); vec3 a=(uB1-vP)/rd,b=(uB0-vP)/rd,m=max(a,b); float t=min(min(m.x,m.y),m.z); rd=vP+rd*t-uBP; } vec3 e=textureLod(uEnv,vec3(-rd.x,rd.yz),ru*5.5).rgb; float k=mix(1.,occ*1.3+.04,.75)*ao;
    #ifdef MIROIR
    vec2 sc=gl_FragCoord.xy/uEcran+(N.xz-G.xz)*.05; sc.x=1.-sc.x; vec4 mi=textureLod(uMir,sc,ru*3.); e=mix(e,mi.rgb,.92); k=max(k,.75);
    #endif
    c+=e*F*k*uEnvK*(1.-ru*ru*.65); }
    for(int i=0;i<4;i++){ if(uTC[i].r+uTC[i].g+uTC[i].b<=0.) continue; vec3 L=uTP[i]-vP; float d2=max(dot(L,L),1e-6),d=sqrt(d2); L/=d; float a=dot(-L,uTD[i]); if(i==0) a=1.-(1.-a)*uLar; if(a<.80) continue; float co=smoothstep(.82,.97,a)*.8+smoothstep(.955,.985,a)*.5, nl=max(dot(N,L),0.)*step(-.1,dot(G,L)); if(nl<=0.) continue; float at=co/(1.+.10*d2)*nl; if(i==0) at*=ombre(vP+G*.012); vec3 H=L+V; H*=inversesqrt(max(dot(H,H),1e-6)); float rr=max(ru*ru,.02), nh=clamp(dot(N,H),0.,1.), D=rr*rr/(3.14*pow(nh*nh*(rr*rr-1.)+1.,2.)); c+=uTC[i]*at*(dif+min(D*.25,6.)*(F0+(1.-F0)*pow(1.-clamp(dot(H,V),0.,1.),5.))*step(.001,nl)); }
    #ifdef LUEUR
    c=base*uM.w;
    #endif
    #ifdef VERRE
    float fr=.05+.95*pow(1.-nv,5.); vec3 e2=textureLod(uEnv,vec3(-Rf.x,Rf.yz),1.).rgb; oC=vec4(e2*fr*(.45+uM.z*6.)*(1.-uM.x)+base*I*uM.z+uHi*.4,clamp(fr+.05,0.,1.)); oC.rgb*=uExp; if(!(oC.r+oC.g+oC.b<1e4)) oC=vec4(0.); return;
    #endif
    #ifdef PLUS
    plus(c,base,I,N,V);
    #endif
    c+=uHi*(.10+.9*pow(1.-nv,2.2)); if(uNB.w>0.&&dot(uNB.xyz,vP)>uNB.w-10.){ float y=dot(c,vec3(.3,.59,.11)); c=vec3(1.04,1.,.93)*y*uGene; }
    float fd=1.-exp(-uBrume.w*length(uCam-vP)); c=mix(c,uBrume.rgb,fd)*uExp; if(!(c.r+c.g+c.b<1e4)) c=vec3(0.); oC=vec4(max(c,vec3(0.)),1.);
    #ifdef ALPHA
    oC.a=uAl;
    #endif
    }`;
  const cle = new Map();
  // Une matière prête à l'emploi : genre 'c' carte de lumière, 's' sommets, 'm' mobile (éclairé par les sondes)
  function matiere(nom, genre, salle, o = {}) {
    const [b, ref] = nom.split(':'), d = MAT[b] || MAT.uni, G = salle.groupes.length, def = {}; def[genre === 'c' ? 'CARTE' : genre === 's' ? 'SOMMET' : 'SONDE'] = 1; if (d.nu) def.NU = 1; if (b === 'image' || b === 'ecran') def.IMAGE = 1; if (b === 'lueur' || b === 'ecran') def.LUEUR = 1; if (d.verre) def.VERRE = 1; if (d.sol && o.miroir && N.miroir) def.MIROIR = 1; if (o.defs) Object.assign(def, o.defs);
    const gr = Array.from({ length: G }, (_, i) => `G(uL${i},${i})`).join('\n'), u = { ...C, uTeinte: { value: v3(1, 1, 1) }, uM: { value: new T3.Vector4(d.m || 0, d.nu ? (b === 'glace' ? .03 : b === 'noir' ? .35 : .55) : d.r || 1, d.e || 0, o.eclat ?? (b === 'lueur' ? 5 : 1.6)) }, uRel: { value: d.n ?? 1 }, uMap: { value: blanc }, uNr: { value: plat }, uW: salle.uW, uAmb: { value: Array.from({ length: 6 }, () => v3(.1, .1, .1)) }, uEnv: salle.uEnv, uEnvK: salle.uEnvK, uB0: { value: v3() }, uB1: { value: v3() }, uBP: { value: v3() }, uMir: { value: noir }, uEcran: { value: v2(1, 1) }, uHi: { value: v3() }, uAl: { value: 1 } };
    if (!d.nu) { u.uMap.value = image(`mat/${b}.jpg`, { srgb: 1 }); u.uNr.value = image(`mat/${b}_n.jpg`); }
    for (let i = 0; i < 5; i++) u['uL' + i] = { value: genre === 'c' ? salle.cartes[o.zone]?.[i] || noir : genre === 's' ? salle.som[i] || noir : noir };
    if (def.MIROIR) { u.uMir = miroirs.u; u.uEcran = miroirs.e; }
    const zb = salle.boites?.[o.zone]; if (zb) { u.uB0.value.copy(zb.a); u.uB1.value.copy(zb.b); u.uBP.value.copy(zb.p); }
    const m = new T3.RawShaderMaterial({ glslVersion: T3.GLSL3, uniforms: { ...u, ...(o.u || {}) }, defines: def, vertexShader: VS.replace('GROUPES', gr).replace(/DEFORME(?= *\n *#endif\n *void)/, o.deforme || ''), fragmentShader: FS.replace('GROUPES', gr).replace(/PLUS(?= *\n *#endif\n *void)/, o.plus || ''), side: o.double || d.verre ? T3.DoubleSide : T3.FrontSide, transparent: !!d.verre, depthWrite: !d.verre });
    if (d.verre) { m.blending = T3.CustomBlending; m.blendSrc = T3.OneFactor; m.blendDst = T3.OneMinusSrcAlphaFactor; } m.forceSinglePass = true; m.nomM = b; m.ref = ref; return m;
  }
  /* ---------- Charger un décor ---------- */
  // Dans salles/*.json, la géométrie est en nombres lisibles : positions, UV, lumière et triangles en écarts successifs, normales et couleurs par numéro dans leur liste.
  const cumul = (a, k) => { for (let i = k; i < a.length; i++) a[i] += a[i - k]; return a; };
  const pt = (x, y, z) => v3(x, z, -y); // repère de l'atelier → repère du jeu
  async function charger(nom, o = {}) {
    Rendu.charge.total++; const d = await (await fetch(`salles/${nom}.json`)).json(); Rendu.charge.fait++; Rendu.surCharge?.();
    const S = { nom, d, groupes: d.groupes, uW: { value: Array.from({ length: 5 }, () => v3()) }, uEnv: { value: vide6 }, uEnvK: { value: 0 }, cartes: {}, som: [], max: {}, poids: {}, g: new T3.Group(), noeuds: {}, mats: [], zones: {}, col: d.col, sols: d.sols, pts: d.pts, boites: o.boites || {} };
    for (const z in d.cartes) S.cartes[z] = d.cartes[z].map(([f]) => image('salles/' + f, { fixe: 1 })); S.som = d.som.l.map(([f]) => image('salles/' + f, { fixe: 1, brut: 1 })); S.mxC = d.cartes; S.mxS = d.som.l;
    const e = d.geo, P = cumul(Int32Array.from(e.p), 3), U = cumul(Int32Array.from(e.u), 2), L = cumul(Int32Array.from(e.l), 2), I = cumul(Int32Array.from(e.i), 1), No = e.normales, Co = new Uint8Array(d.n[0] * 4); for (let i = 0; i < d.n[0]; i++) { const k = d.palette[e.c[i * 2]]; Co[i * 4] = k >> 16; Co[i * 4 + 1] = k >> 8 & 255; Co[i * 4 + 2] = k & 255; Co[i * 4 + 3] = e.c[i * 2 + 1]; }
    const nv = d.n[0], pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), uv = new Float32Array(nv * 2), lu = new Float32Array(nv * 2);
    for (let i = 0; i < nv; i++) { pos[i * 3] = P[i * 3] / 2000; pos[i * 3 + 1] = P[i * 3 + 2] / 2000; pos[i * 3 + 2] = -P[i * 3 + 1] / 2000; const q = e.n[i] * 3; nor[i * 3] = No[q] / 127; nor[i * 3 + 1] = No[q + 2] / 127; nor[i * 3 + 2] = -No[q + 1] / 127; uv[i * 2] = U[i * 2] / 1024; uv[i * 2 + 1] = U[i * 2 + 1] / 1024; lu[i * 2] = L[i * 2] / 65535; lu[i * 2 + 1] = L[i * 2 + 1] / 65535; }
    for (const [k, q] of Object.entries(d.noeuds)) { const g = new T3.Group(); g.name = k; g.position.set(q.p[0], q.p[2], -q.p[1]); g.quaternion.set(q.q[0], q.q[2], -q.q[1], q.q[3]); if (q.s) g.scale.setScalar(q.s); g.userData = { ...q, p0: g.position.clone(), q0: g.quaternion.clone() }; S.noeuds[k] = g; }
    for (const [k, q] of Object.entries(d.noeuds)) (q.pa ? S.noeuds[q.pa] : S.g).add(S.noeuds[k]);
    // La carte de lumière a été écrite avec sa première ligne en v = 0 : on la lit sans la retourner
    for (const z in S.cartes) S.cartes[z].forEach(t => { t.flipY = false; });
    for (const m of d.mailles) {
      const [v0, vn] = m.v, [i0, in_] = m.i, g = new T3.BufferGeometry(), at = (a, k) => new T3.BufferAttribute(a.subarray(v0 * k, (v0 + vn) * k), k); g.setAttribute('position', at(pos, 3)); g.setAttribute('normal', at(nor, 3)); g.setAttribute('uv', at(uv, 2)); g.setAttribute('uv2', at(lu, 2)); g.setAttribute('color', new T3.BufferAttribute(Co.subarray(v0 * 4, (v0 + vn) * 4), 4, true)); g.setIndex(new T3.BufferAttribute(vn > 65535 ? new Uint32Array(I.subarray(i0, i0 + in_)) : new Uint16Array(I.subarray(i0, i0 + in_)), 1)); g.computeBoundingSphere();
      const nm = d.mats[m.m], sp = o.speciales?.[nm] || {}, ma = matiere(nm, m.k, S, { zone: m.z || d.noeuds[m.o]?.z, double: m.d, miroir: o.miroir, ...sp }); S.mats.push(ma); const q = new T3.Mesh(g, ma); q.userData.zone = m.z || d.noeuds[m.o]?.z; q.matrixAutoUpdate = false; if (ma.transparent) q.renderOrder = 5; if (nm.startsWith('verre') || nm.startsWith('lueur')) q.userData.sansOmbre = 1;
      if (m.o) { S.noeuds[m.o].add(q); (S.noeuds[m.o].userData.mailles ||= []).push(q); } else { (S.zones[m.z] ||= new T3.Group()).add(q); }
    }
    for (const z in S.zones) S.g.add(S.zones[z]); S.sondes = []; for (const q of d.sondes) S.sondes.push({ ...q, a: Uint8Array.from(q.d) }); d.geo = d.sondes = null;
    S.lumiere = (gr, k, coul) => { S.poids[gr] = coul ? [k * coul[0], k * coul[1], k * coul[2]] : [k, k, k]; }; for (const g of S.groupes) S.lumiere(g, 1); maj(S); return S;
  }
  // Applique le poids de chaque groupe de lampes. Les cartes sont rangées de 0 à leur maximum, d'où le facteur.
  function maj(S) {
    S.groupes.forEach((g, i) => { S.uW.value[i].fromArray(S.poids[g]); });
    for (const m of S.mats) { const f = m.uniforms; if (m.defines.CARTE || m.defines.SOMMET) { if (!m.poidsP) { m.poidsP = Array.from({ length: 5 }, () => v3()); f.uW = { value: m.poidsP }; m.mx = m.defines.CARTE ? S.mxC[m.zoneC ?? zoneDe(S, m)] : S.mxS; } S.groupes.forEach((g, i) => m.poidsP[i].copy(S.uW.value[i]).multiplyScalar(m.mx?.[i]?.[1] || 0)); } if (m.defines.LUEUR && m.ref && S.poids[m.ref]) { const p = S.poids[m.ref]; f.uTeinte.value.set(p[0], p[1], p[2]); } }
  }
  const zoneDe = (S, m) => { for (const z in S.zones) for (const q of S.zones[z].children) if (q.material === m) return m.zoneC = z; return ''; };
  // Lumière ambiante au point p, d'après les sondes : six directions
  const tmp = Array.from({ length: 6 }, () => v3());
  function ambiance(S, p, dest) {
    const x = p.x, y = -p.z, z = p.y; let q = null, best = 1e9; for (const s of S.sondes) { const d = Math.max(s.o[0] - x, x - s.f[0], 0) + Math.max(s.o[1] - y, y - s.f[1], 0) + Math.max(s.o[2] - z, z - s.f[2], 0); if (d < best) { best = d; q = s; } } if (!q) return;
    const f = [x, y, z].map((v, i) => Math.max(0, Math.min(q.n[i] - 1.001, (v - q.o[i]) / (q.f[i] - q.o[i]) * (q.n[i] - 1)))), i0 = f.map(Math.floor), t = f.map((v, i) => v - i0[i]), nb = q.n[0] * q.n[1] * q.n[2]; for (const a of tmp) a.set(0, 0, 0);
    for (let k = 0; k < 8; k++) { const dx = k & 1, dy = k >> 1 & 1, dz = k >> 2, w = (dx ? t[0] : 1 - t[0]) * (dy ? t[1] : 1 - t[1]) * (dz ? t[2] : 1 - t[2]); if (w < .002) continue; const j = ((i0[2] + dz) * q.n[1] + i0[1] + dy) * q.n[0] + i0[0] + dx; for (let g = 0; g < S.groupes.length; g++) { const W = S.uW.value[g]; if (W.x + W.y + W.z <= 0) continue; for (let c = 0; c < 6; c++) { const o = ((g * nb + j) * 6 + c) * 3, r = q.a[o] / 255, v = q.a[o + 1] / 255, b = q.a[o + 2] / 255; tmp[c].x += r * r * w * W.x * q.m; tmp[c].y += v * v * w * W.y * q.m; tmp[c].z += b * b * w * W.z * q.m; } } }
    // ordre des sondes : +x -x +y -y +z -z (atelier) ; du shader : +x -x +y -y +z -z (jeu), avec y jeu = z atelier et z jeu = -y atelier
    dest[0].copy(tmp[0]); dest[1].copy(tmp[1]); dest[2].copy(tmp[4]); dest[3].copy(tmp[5]); dest[4].copy(tmp[3]); dest[5].copy(tmp[2]);
  }
  const wp = v3(); function eclairerNoeud(S, g, o) { g.getWorldPosition(wp); if (o) wp.add(o); const l = g.userData.mailles; if (!l) return; ambiance(S, wp, l[0].material.uniforms.uAmb.value); for (let i = 1; i < l.length; i++) l[i].material.uniforms.uAmb.value = l[0].material.uniforms.uAmb.value; }

  /* ---------- Reflets : une image du lieu tout autour d'un point, et le miroir du sol ---------- */
  const cubes = new Map(); function capter(S, sc, p, cle_ = S.nom) { let c = cubes.get(cle_); if (!c) { const f = () => { const rt = new T3.WebGLCubeRenderTarget(N.env, { type: T3.HalfFloatType, generateMipmaps: true, minFilter: T3.LinearMipmapLinearFilter }); return { rt, cam: new T3.CubeCamera(.05, 60, rt) }; }; c = { l: [f(), f()], i: 0 }; cubes.set(cle_, c); } c.i ^= 1; const q = c.l[c.i], k = S.uEnvK.value, e = C.uExp.value, b = C.uBrume.value.w, m = miroirs.u.value; S.uEnvK.value = 0; S.uEnv.value = vide6; miroirs.u.value = noir; C.uExp.value = 1; C.uBrume.value.w = 0; q.cam.position.copy(p); q.cam.update(R, sc); S.uEnv.value = q.rt.texture; S.uEnvK.value = k || 1; C.uExp.value = e; C.uBrume.value.w = b; miroirs.u.value = m; }
  const miroirs = { u: { value: null }, e: { value: v2(1, 1) }, rt: null }, camM = new T3.PerspectiveCamera(), rM = new T3.Matrix4();
  function miroirSol(sc, cam, y, avant, apres) { // image retournée du monde sous le plan y
    const w = l * .5 | 0, a = h * .5 | 0; if (!miroirs.rt || miroirs.rt.width !== w || miroirs.rt.height !== a) { miroirs.rt?.dispose(); miroirs.rt = new T3.WebGLRenderTarget(w, a, { type: T3.HalfFloatType, generateMipmaps: true, minFilter: T3.LinearMipmapLinearFilter, magFilter: T3.LinearFilter }); miroirs.u.value = miroirs.rt.texture; }
    camM.copy(cam, false); camM.matrixAutoUpdate = false; rM.set(1, 0, 0, 0, 0, -1, 0, 2 * y, 0, 0, 1, 0, 0, 0, 0, 1); camM.matrixWorld.multiplyMatrices(rM, cam.matrixWorld); camM.matrixWorldInverse.copy(camM.matrixWorld).invert(); camM.projectionMatrix.copy(cam.projectionMatrix); // la réflexion retourne l'image : on la rend à l'envers de gauche à droite
    camM.projectionMatrix.elements[0] *= -1; camM.projectionMatrix.elements[8] *= -1; const c0 = C.uCam.value.clone(); C.uCam.value.setFromMatrixPosition(camM.matrixWorld); avant?.(); const m = miroirs.u.value; miroirs.u.value = noir; R.setRenderTarget(miroirs.rt); R.render(sc, camM); miroirs.u.value = m; apres?.(); C.uCam.value.copy(c0);
  }

  /* ---------- Image finale ---------- */
  const tri = new T3.BufferGeometry(); tri.setAttribute('position', new T3.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); const scP = new T3.Scene(), camP = new T3.OrthographicCamera(-1, 1, 1, -1, 0, 1), page = new T3.Mesh(tri); page.frustumCulled = false; scP.add(page);
  const passe = (u, f, o) => new T3.RawShaderMaterial({ glslVersion: T3.GLSL3, uniforms: u, vertexShader: 'in vec3 position; out vec2 vU; void main(){ vU=position.xy*.5+.5; gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: 'precision highp float; in vec2 vU; layout(location=0) out vec4 oC; ' + f, depthTest: false, depthWrite: false, ...o }), joue = (m, c) => { page.material = m; R.setRenderTarget(c); R.render(scP, camP); };
  const mBas = passe({ uI: { value: null }, uP: { value: v2() }, uS: { value: 0 } }, 'uniform sampler2D uI; uniform vec2 uP; uniform float uS; vec3 k(vec2 d){ vec3 c=texture(uI,vU+d*uP).rgb; if(!(c.r+c.g+c.b<6e4)) return vec3(0.); c=clamp(c,vec3(0.),vec3(24.)); if(uS>0.){ float b=max(c.r,max(c.g,c.b)); c*=smoothstep(uS,uS*3.,b); } return c; } void main(){ vec3 c=k(vec2(0.))*.25; for(int i=0;i<4;i++){ vec2 d=vec2(i<2?-1.:1.,(i==0||i==2)?-1.:1.); c+=k(d)*.125+(k(d*vec2(2.,0.))+k(d*vec2(0.,2.)))*.03125; } oC=vec4(c,1.); }');
  const mHaut = passe({ uI: { value: null }, uP: { value: v2() } }, 'uniform sampler2D uI; uniform vec2 uP; void main(){ vec3 c=texture(uI,vU).rgb*.25; for(int i=0;i<4;i++){ vec2 d=vec2(i<2?-1.:1.,(i==0||i==2)?-1.:1.); c+=texture(uI,vU+d*uP).rgb*.0625+(texture(uI,vU+vec2(d.x,0.)*uP).rgb+texture(uI,vU+vec2(0.,d.y)*uP).rgb)*.0625; } oC=vec4(c*.9,1.); }', { blending: T3.AdditiveBlending, transparent: true });
  const F = { uI: { value: null }, uB: { value: null }, uBK: { value: .06 }, uT: C.uT, uVig: { value: .35 }, uGrain: { value: .03 }, uNB: { value: 0 }, uVoile: { value: 0 }, uTon: { value: v3(1, 1, 1) }, uSat: { value: 1 }, uChoc: { value: 0 }, uPeur: { value: 0 }, uOnde: { value: 0 }, uExpo: { value: 1 }, uFlash: { value: 0 }, uCont: { value: 1 } };
  const mFin = passe(F, `uniform sampler2D uI,uB; uniform float uBK,uT,uVig,uGrain,uNB,uVoile,uSat,uChoc,uPeur,uOnde,uExpo,uFlash,uCont; uniform vec3 uTon;
    vec3 aces(vec3 x){ return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); } float h(vec2 p){ return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5); }
    void main(){ vec2 u=vU,c=u-.5; float r2=dot(c,c); u+=uOnde*vec2(sin(u.y*18.+uT*1.7),cos(u.x*14.+uT*1.3))*.004; u+=c*uChoc*.1*sin(r2*18.-uT*24.)*r2; vec2 ab=c*(.0012+uPeur*.006+uChoc*.012)*min(1.,r2*4.); vec3 a=vec3(texture(uI,u+ab).r,texture(uI,u).g,texture(uI,u-ab).b); if(uBK>0.) a+=texture(uB,u).rgb*uBK; a*=uExpo*uTon; a*=1.-uVig*smoothstep(.10,.62,r2)*1.5; a=aces(a*.92); a=pow(a,vec3(1./2.2)); a=mix(vec3(.5),a,uCont); float y=dot(a,vec3(.3,.59,.11)); a=mix(vec3(y),a,uSat*(1.-uNB)); if(uNB>0.){ float t=floor(uT*18.); float ray=smoothstep(.0012,.0,abs(vU.x-h(vec2(t,1.))))*step(.82,h(vec2(t,2.))); a=mix(a,vec3(y)*vec3(1.02,1.,.96)*(.94+.06*h(vec2(t,3.)))+ray*.18,uNB); }
      a*=1.-uPeur*.45*smoothstep(.1,.5,r2)*(.8+.2*sin(uT*7.)); a+=uFlash*(1.-a); a*=1.-uVoile; float gr=fract(52.9829189*fract(dot(gl_FragCoord.xy+fract(uT*3.7)*47.,vec2(.06711056,.00583715))))-.5; a+=gr*uGrain*(1.-uVoile); oC=vec4(a,1.); }`);
  let l = 1, h = 1, rt = null, mips = [], demi, ombre = null; const camO = new T3.PerspectiveCamera(66, 1, .12, 22), mProf = new T3.ShaderMaterial({ colorWrite: false, side: T3.DoubleSide });
  const D = v2(); function taille() { R.getDrawingBufferSize(D); if (rt && D.x === l && D.y === h) return; l = D.x; h = D.y; rt?.dispose(); mips.forEach(m => m.dispose()); mips = []; rt = new T3.WebGLRenderTarget(l, h, { type: demi, samples: Math.min(N.ech, R.capabilities.maxSamples || 0), minFilter: T3.LinearFilter }); if (N.lueur) for (let k = 0, a = l / 2, b = h / 2; k < 6 && Math.min(a, b) > 8; k++, a /= 2, b /= 2) mips.push(new T3.WebGLRenderTarget(a | 0, b | 0, { type: demi, depthBuffer: false, minFilter: T3.LinearFilter })); miroirs.e.value.set(l, h); }
  const liberer = S => { if (S) for (const z in S.cartes) for (const t of S.cartes[z]) t.dispose(); }; // la carte graphique oublie la salle qu'on vient de quitter ; elle la reprendra au besoin
  function init(canvas, niveau = 2, mobile) { leger = !!mobile; R = new T3.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: !!window.__photo }); R.outputEncoding = T3.LinearEncoding; R.toneMapping = T3.NoToneMapping; R.autoClear = true; R.setClearColor(0, 1); T3.ColorManagement && (T3.ColorManagement.enabled = false); anis = Math.min(8, R.capabilities.getMaxAnisotropy()); demi = R.extensions.has('EXT_color_buffer_float') || R.extensions.has('EXT_color_buffer_half_float') ? T3.HalfFloatType : T3.UnsignedByteType; N = NIVEAUX[niveau]; return R; }
  function regler(n) { N = NIVEAUX[n]; rt?.dispose(); rt = null; ombre?.dispose(); ombre = null; C.uOmbK.value = 0; }
  function dimension(w, a, dpr) { R.setPixelRatio(dpr * echelle); R.setSize(w, a, false); rt && taille(); }
  function dessiner(sc, cam, o = {}) {
    taille(); C.uCam.value.setFromMatrixPosition(cam.matrixWorld);
    if (o.ombre && N.omb && C.uTC.value[0].lengthSq() > 0) { if (!ombre) { ombre = new T3.WebGLRenderTarget(N.omb, N.omb, { minFilter: T3.NearestFilter, magFilter: T3.NearestFilter }); ombre.depthTexture = new T3.DepthTexture(N.omb, N.omb, T3.UnsignedIntType); C.uOmb.value = ombre.depthTexture; } camO.position.copy(C.uTP.value[0]); wp.copy(camO.position).add(C.uTD.value[0]); camO.up.set(0, 1, 0); if (Math.abs(C.uTD.value[0].y) > .98) camO.up.set(1, 0, 0); camO.lookAt(wp); camO.updateMatrixWorld(); C.uOmbM.value.multiplyMatrices(camO.projectionMatrix, camO.matrixWorldInverse); const caches = []; sc.traverse(q => { if (q.userData.sansOmbre && q.visible) { q.visible = false; caches.push(q); } }); sc.overrideMaterial = mProf; C.uOmb.value = null; R.setRenderTarget(ombre); R.render(sc, camO); sc.overrideMaterial = null; for (const q of caches) q.visible = true; C.uOmb.value = ombre.depthTexture; C.uOmbK.value = 1 / N.omb; } else C.uOmbK.value = 0;
    if (o.miroir !== undefined && N.miroir) miroirSol(sc, cam, o.miroir, o.avantMiroir, o.apresMiroir);
    R.setRenderTarget(rt); R.render(sc, cam);
    if (mips.length) { let s = rt.texture, w = l, a = h; mips.forEach((m, i) => { mBas.uniforms.uI.value = s; mBas.uniforms.uP.value.set(1 / w, 1 / a); mBas.uniforms.uS.value = i ? 0 : o.seuil ?? .9; joue(mBas, m); s = m.texture; w = m.width; a = m.height; }); R.autoClear = false; for (let i = mips.length - 1; i > 0; i--) { mHaut.uniforms.uI.value = mips[i].texture; mHaut.uniforms.uP.value.set(1 / mips[i].width, 1 / mips[i].height); joue(mHaut, mips[i - 1]); } R.autoClear = true; F.uB.value = mips[0].texture; }
    F.uBK.value = mips.length ? o.lueur ?? .09 : 0; F.uI.value = rt.texture; joue(mFin, o.cible || null);
  }
  return { init, liberer, regler, dimension, dessiner, charger, maj, ambiance, eclairerNoeud, capter, matiere, image, C, F, MAT, pt, v3, noir, blanc, attente, charge: { fait: 0, total: 0 }, surCharge: null, passe, joue, get R() { return R; }, get niveau() { return NIVEAUX.indexOf(N); }, set echelle(e) { echelle = e; }, get echelle() { return echelle; }, taille, miroirs };
})();
