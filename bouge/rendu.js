// Bouge pas : l'image. Lumière à grande étendue, creux assombris, halos, rayons, brume, étalonnage.
/* ---------- ce que toutes les matières partagent ---------- */
const COMM = {
  uToit: { value: null }, uToE: { value: new THREE.Vector4(0, 0, 0, 64) }, // carte des toits : dessous, moins de ciel
  uBSol: { value: new THREE.Vector4(0, 1, 0, 0) }, uBCol: { value: new THREE.Color(0, 0, 0) }, // la brume se colore vers le soleil
  uBH: { value: new THREE.Vector4(0, .1, 0, 0) }, // brume basse : hauteur, amincissement, densité, part
  uMotif: { value: null }, uGr: { value: 1 }, uJr: { value: 1 }, uToA: { value: new THREE.Vector3(.76, .71, .67) }
};
(() => {
  if (typeof THREE === 'undefined') return; const C = THREE.ShaderChunk;
  C.fog_pars_vertex = '#ifdef USE_FOG\nvarying float fogDepth; varying vec3 vFogV;\n#endif\n'; C.fog_vertex = '#ifdef USE_FOG\nfogDepth=-mvPosition.z; vFogV=mvPosition.xyz;\n#endif\n';
  C.fog_pars_fragment = `#ifdef USE_FOG
uniform vec3 fogColor; varying float fogDepth; varying vec3 vFogV; uniform float fogNear,fogFar; uniform vec4 uBSol,uBH; uniform vec3 uBCol; uniform sampler2D uToit; uniform vec4 uToE; uniform vec3 uToA;
float gDed=0.; vec3 gMonde(){ return cameraPosition+vFogV*mat3(viewMatrix); }
float gSous(vec3 w){ if(uToE.x<=0.) return 0.; vec3 t=texture2D(uToit,w.xz*uToE.x+.5).rgb; return t.r*smoothstep(.35,-.1,w.y-(t.g*uToE.w+uToE.z)); }
#endif
`;
  C.fog_fragment = `#ifdef USE_FOG
float fogF=smoothstep(fogNear,fogFar,fogDepth); vec3 fDir=normalize(vFogV*mat3(viewMatrix)); float fY=cameraPosition.y+fDir.y*length(vFogV); float fB=uBH.w*(1.-exp(-fogDepth*uBH.z))*exp(-max((fY+cameraPosition.y)*.5-uBH.x,0.)*uBH.y)*(1.-gDed); fogF=1.-(1.-fogF)*(1.-clamp(fB,0.,1.));
float fS=max(dot(fDir,uBSol.xyz),0.); fS=fS*fS; gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor+uBCol*(fS*fS*.75+fS*.25)*uBSol.w,fogF);
#endif
`;
  // le ciel qu'on ne voit pas : sous un toit, la lumière d'ambiance baisse
  C.aomap_fragment += '\n#if defined(USE_FOG)\nreflectedLight.indirectDiffuse*=mix(vec3(1.),uToA,gDed); reflectedLight.indirectSpecular*=1.-.86*gDed;\n#endif\n';
  C.lights_pars_begin = 'uniform float uJr;\n' + C.lights_pars_begin; C.lights_fragment_maps = C.lights_fragment_maps.replace('iblIrradiance += getLight', 'iblIrradiance += uJr*getLight').replace('\tradiance += getLight', '\tradiance += uJr*getLight');
  // deux cartes d'ombres pour le soleil : une fine près de soi, une large pour le reste. La dernière lumière est le contre-jour
  const deux = `
#if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS == 2
float ombreSoleil(){ if(!receiveShadow) return 1.; vec3 q=vDirectionalShadowCoord[0].xyz/vDirectionalShadowCoord[0].w; vec2 e=abs(q.xy-.5); float k=smoothstep(.4,.49,max(e.x,e.y)); float a=1.,b=1.;
 if(k<1.) a=getShadow(directionalShadowMap[0],directionalLightShadows[0].shadowMapSize,directionalLightShadows[0].shadowBias,directionalLightShadows[0].shadowRadius,vDirectionalShadowCoord[0]);
 if(k>0.) b=getShadow(directionalShadowMap[1],directionalLightShadows[1].shadowMapSize,directionalLightShadows[1].shadowBias,directionalLightShadows[1].shadowRadius,vDirectionalShadowCoord[1]);
 return mix(a,b,k); }
#endif
`;
  C.shadowmap_pars_fragment += deux; C.shadowmask_pars_fragment = C.shadowmask_pars_fragment.replace('float shadow = 1.0;', 'float shadow = 1.0;\n#if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS == 2\nreturn ombreSoleil();\n#endif');
  const L = C.lights_fragment_begin, a = L.indexOf('#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )'), b = L.indexOf('#if ( NUM_RECT_AREA_LIGHTS'), bloc = L.slice(a, b);
  C.lights_fragment_begin = '#ifdef USE_FOG\ngDed=gSous(gMonde()+normal*mat3(viewMatrix)*.55);\n#endif\n' + L.slice(0, a) + `
#if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS == 2 && defined(RE_Direct)
	getDirectionalDirectLightIrradiance(directionalLights[0],geometry,directLight); directLight.color*=ombreSoleil(); RE_Direct(directLight,geometry,material,reflectedLight);
	#if NUM_DIR_LIGHTS > 2
	getDirectionalDirectLightIrradiance(directionalLights[2],geometry,directLight);
	#ifdef USE_FOG
	directLight.color*=1.-gDed;
	#endif
	RE_Direct(directLight,geometry,material,reflectedLight);
	#endif
#else
` + bloc + '\n#endif\n' + L.slice(b);
  THREE.Material.prototype.onBeforeCompile = function (s) { Object.assign(s.uniforms, COMM); };
  THREE.Material.prototype.customProgramCacheKey = function () { return this.cleP || this.onBeforeCompile.toString(); };
})();

const RENDU = (() => {
  let ren = null, ok = false, W = 2, H = 2, R = null, pm = null; const AP = { q: { ms: 4, ao: 12, halo: 1, rayons: 1, env: 1 }, infos: null };
  const V2 = (x = 0, y = 0) => new THREE.Vector2(x, y), T = n => ({ value: n });
  const qs = new THREE.Scene(), qc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), qg = new THREE.BufferGeometry(); qg.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)); const qm = new THREE.Mesh(qg, null); qm.frustumCulled = false; qs.add(qm);
  const VS = 'varying vec2 v; void main(){ v=position.xy*.5+.5; gl_Position=vec4(position.xy,0.,1.); }', PR = 'precision highp float; precision highp sampler2D; varying vec2 v;\n', LZ = 'uniform vec4 P; float lz(float d){ return P.x*P.y/(P.y-d*(P.y-P.x)); }\n', IGN = 'float ign(vec2 p){ return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715)))); }\n';
  const passe = (f, u, def) => new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: PR + f, uniforms: u, defines: def || {}, depthTest: false, depthWrite: false, fog: false });
  const mAO = passe(LZ + IGN + `uniform sampler2D tD; uniform vec2 px,Pd; uniform float ray;
vec3 pos(vec2 u){ float z=lz(texture2D(tD,u).r); return vec3((u*2.-1.+Pd)*P.zw*z,-z); }
void main(){ float d0=texture2D(tD,v).r; vec3 C=pos(v); float z=-C.z; vec2 g=vec2(floor(min(z/100.,.999)*255.)/255.,fract(min(z/100.,.999)*255.)); if(d0>=.99999||z>70.){ gl_FragColor=vec4(1.,g,1.); return; }
 vec3 a=pos(v+vec2(px.x,0.))-C,b=C-pos(v-vec2(px.x,0.)),c=pos(v+vec2(0.,px.y))-C,d=C-pos(v-vec2(0.,px.y)); vec3 n=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(d.z)?c:d));
 float rs=min(ray/(z*P.w*2.),.16), an=ign(gl_FragCoord.xy)*6.2832, s=0., r2=ray*ray, as=P.w/P.z; for(int i=0;i<NS;i++){ float t=(float(i)+.6)/float(NS), th=an+float(i)*2.39996; vec2 o=vec2(cos(th)*as,sin(th))*rs*t*t; vec3 q=pos(v+o)-C; float w=dot(q,q), e=max(r2-w,0.); s+=e*e*e*max((dot(q,n)-.012-z*.0015)/(w+.012),0.); }
 float ao=max(0.,1.-s*FORCE*5./(r2*r2*r2*float(NS))); ao=mix(ao,1.,smoothstep(38.,68.,z)); ao=mix(1.,ao,smoothstep(.2,2.6,z)*.45+.55); gl_FragColor=vec4(ao,g,1.); }`, { tD: T(null), P: T(new THREE.Vector4()), px: T(V2()), Pd: T(V2()), ray: T(1.15) }, { NS: 12, FORCE: '.54' });
  const mFl = passe(`uniform sampler2D t; uniform vec2 d; void main(){ vec3 c=texture2D(t,v).rgb; float z=(c.g+c.b/255.)*100., s=c.r*.2, w=.2; for(int i=1;i<7;i++) for(int j=-1;j<2;j+=2){ vec3 q=texture2D(t,v+d*float(i*j)).rgb; float zq=(q.g+q.b/255.)*100., k=(.2-.025*float(i))*max(0.,1.-abs(zq-z)*9./(z*.35+1.)); s+=q.r*k; w+=k; } gl_FragColor=vec4(s/w,c.gb,1.); }`, { t: T(null), d: T(V2()) });
  const mClair = passe(`uniform sampler2D t,tD; uniform vec2 px; uniform float seuil; vec3 f(vec2 o){ vec3 c=min(texture2D(t,v+o*px).rgb,vec3(24.)); float m=max(c.r,max(c.g,c.b)); c*=max(m-seuil,0.)/max(m,1e-4)+.012; return c/(1.+m*.35); }
void main(){ vec3 c=f(vec2(-1.,-1.))+f(vec2(1.,-1.))+f(vec2(-1.,1.))+f(vec2(1.,1.)); float s=0.; s+=step(.99999,texture2D(tD,v+vec2(-1.,-1.)*px).r); s+=step(.99999,texture2D(tD,v+vec2(1.,1.)*px).r); s+=step(.99999,texture2D(tD,v+vec2(1.,-1.)*px).r); s+=step(.99999,texture2D(tD,v+vec2(-1.,1.)*px).r); gl_FragColor=vec4(c*.25,s*.25); }`, { t: T(null), tD: T(null), px: T(V2()), seuil: T(.96) });
  const mBas = passe(`uniform sampler2D t; uniform vec2 px; void main(){ vec4 a=texture2D(t,v)*4.; for(int i=0;i<4;i++){ vec2 o=vec2(i<2?-1.:1.,(i==0||i==2)?-1.:1.); a+=texture2D(t,v+o*px*1.5)*2.; } a+=texture2D(t,v+vec2(2.,0.)*px)+texture2D(t,v-vec2(2.,0.)*px)+texture2D(t,v+vec2(0.,2.)*px)+texture2D(t,v-vec2(0.,2.)*px); gl_FragColor=a/16.; }`, { t: T(null), px: T(V2()) });
  const mHaut = passe(`uniform sampler2D t,b; uniform vec2 px; uniform float k; void main(){ vec3 a=vec3(0.); for(int i=-1;i<2;i++) for(int j=-1;j<2;j++) a+=texture2D(t,v+vec2(float(i),float(j))*px).rgb*(i==0?2.:1.)*(j==0?2.:1.); gl_FragColor=vec4(texture2D(b,v).rgb+a/16.*k,1.); }`, { t: T(null), b: T(null), px: T(V2()), k: T(1) });
  const mRay = passe(IGN + `uniform sampler2D t; uniform vec2 s; uniform float as; void main(){ vec2 d=(s-v)/float(NR)*.92; float j=ign(gl_FragCoord.xy), a=0., w=1., n=0.; vec2 u=v+d*j; for(int i=0;i<NR;i++){ a+=texture2D(t,clamp(u,0.002,.998)).a*w; n+=w; w*=.955; u+=d; } float r=length((v-s)*vec2(as,1.)); gl_FragColor=vec4(vec3(a/n*smoothstep(1.25,.0,r)),1.); }`, { t: T(null), s: T(V2()), as: T(1) }, { NR: 22 });
  const mFin = passe(LZ + IGN + `uniform sampler2D tC,tA,tB,tR,tD; uniform vec2 pA,px; uniform vec4 uG; uniform vec3 uOm,uHa,cR; uniform float kA,kB,kR,kS;
float aoU(vec2 u){ float z=lz(texture2D(tD,u).r); vec2 g=u/pA-.5, f=fract(g), b=(floor(g)+.5)*pA; float s=0.,w=0.; for(int i=0;i<4;i++){ vec2 o=vec2(i==1||i==3?1.:0.,i>1?1.:0.); vec3 a=texture2D(tA,b+o*pA).rgb; float za=(a.g+a.b/255.)*100., k=(o.x>.5?f.x:1.-f.x)*(o.y>.5?f.y:1.-f.y)/(.03+abs(za-z)/z)+1e-5; s+=a.r*k; w+=k; } return s/w; }
void main(){ vec3 c=texture2D(tC,v).rgb;
#ifdef NET
 vec3 m=texture2D(tC,v+vec2(px.x,0.)).rgb+texture2D(tC,v-vec2(px.x,0.)).rgb+texture2D(tC,v+vec2(0.,px.y)).rgb+texture2D(tC,v-vec2(0.,px.y)).rgb; c=max(c+(min(c,vec3(1.2))-min(m*.25,vec3(1.2)))*kS,0.);
#endif
#ifdef AO
 float l0=dot(c,vec3(.3,.59,.11)), a=aoU(v); a=mix(a,1.,smoothstep(.55,1.7,l0)*.6); c*=mix(vec3(1.),mix(vec3(.13,.1,.15),vec3(1.),a),kA);
#endif
#ifdef HALO
 c+=texture2D(tB,v).rgb*kB;
#endif
#ifdef RAYONS
 c+=cR*texture2D(tR,v).r*kR;
#endif
 c*=uG.w; float mx=max(c.r,max(c.g,c.b)), e=.66, n=mx<e?mx:e+(1.-e)*(1.-exp(-(mx-e)/(1.-e))); c*=n/max(mx,1e-4); c=mix(c,vec3(n),.32*smoothstep(1.2,7.,mx));
 c=mix(c*12.92,1.055*pow(max(c,vec3(1e-5)),vec3(1./2.4))-.055,step(vec3(.0031308),c)); float l=dot(c,vec3(.3,.59,.11)); c=mix(vec3(l),c,uG.y); c+=(uOm-.5)*(1.-l)*(1.-l)*.5+(uHa-.5)*l*l*.42; c=clamp(c,0.,1.); c=mix(c,c*c*(3.-2.*c),uG.x);
 vec2 q=(v-.5)*vec2(1.12,1.); c*=1.-uG.z*smoothstep(.34,.86,length(q)); c+=(ign(gl_FragCoord.xy)-.5)/255.; gl_FragColor=vec4(c,1.); }`, { tC: T(null), tA: T(null), tB: T(null), tR: T(null), tD: T(null), P: mAO.uniforms.P, pA: T(V2()), px: T(V2()), uG: T(new THREE.Vector4(.1, 1.06, .2, 1)), uOm: T(new THREE.Vector3(.5, .5, .5)), uHa: T(new THREE.Vector3(.5, .5, .5)), cR: T(new THREE.Color(1, 1, 1)), kA: T(1), kB: T(.5), kR: T(0), kS: T(.16) }, { AO: 1, HALO: 1, RAYONS: 1, NET: 1 });
  const cible = (w, h, o = {}) => new THREE.WebGLRenderTarget(Math.max(1, w | 0), Math.max(1, h | 0), { depthBuffer: false, stencilBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: false, ...o });
  function jeu(w, h, ms) { // toutes les images de travail d'une taille
    const HF = THREE.HalfFloatType, z = { w, h, ms }, o = { type: HF, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: false, stencilBuffer: false }; const S = z.s = ms > 0 ? new THREE.WebGLMultisampleRenderTarget(w, h, o) : new THREE.WebGLRenderTarget(w, h, o); if (ms > 0) S.samples = ms; S.depthTexture = new THREE.DepthTexture(w, h, THREE.UnsignedIntType); S.depthTexture.minFilter = S.depthTexture.magFilter = THREE.NearestFilter;
    const w2 = Math.ceil(w / 2), h2 = Math.ceil(h / 2), N = { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }; z.a = cible(w2, h2, N); z.b = cible(w2, h2, N); z.bl = []; for (let i = 0; i < 6 && (h >> i + 1) > 5; i++) z.bl.push([cible(w >> i + 1, h >> i + 1, { type: HF }), i ? cible(w >> i, h >> i, { type: HF }) : null]); z.r = cible(w >> 2, h >> 2, { type: HF }); return z;
  }
  const vider = z => { if (!z) return; for (const t of [z.s, z.a, z.b, z.r, ...z.bl.flat()]) if (t) { t.depthTexture?.dispose(); t.dispose(); } };
  const tir = (m, c) => { qm.material = m; ren.setRenderTarget(c); ren.render(qs, qc); };
  const _s = new THREE.Vector3(), _d = new THREE.Vector3(), def = (m, k, b) => { if (!!m.defines[k] !== !!b) { if (b) m.defines[k] = 1; else delete m.defines[k]; m.needsUpdate = true; } };
  function suite(z, sc, cam, sortie, air, q) { // de l'image brute à l'image finie
    const P = mAO.uniforms.P.value, pm4 = cam.projectionMatrix.elements; P.set(cam.near, cam.far, 1 / pm4[0], 1 / pm4[5]); mAO.uniforms.Pd.value.set(pm4[8], pm4[9]); const D = z.s.depthTexture, F = mFin.uniforms, ao = q.ao && air.ao !== 0;
    if (ao) { const u = mAO.uniforms; if (mAO.defines.NS !== q.ao) { mAO.defines.NS = q.ao; mAO.needsUpdate = true; } u.tD.value = D; u.px.value.set(1 / z.a.width, 1 / z.a.height); u.ray.value = air.rayAO || 1.15; tir(mAO, z.a); mFl.uniforms.t.value = z.a.texture; mFl.uniforms.d.value.set(1 / z.a.width, 0); tir(mFl, z.b); mFl.uniforms.t.value = z.b.texture; mFl.uniforms.d.value.set(0, 1 / z.a.height); tir(mFl, z.a); }
    let kr = 0; if (q.rayons && air.soleil && air.rayons) { _d.set(0, 0, -1).applyQuaternion(cam.quaternion); const c = _d.dot(air.soleil); if (c > .2) { _s.copy(cam.position).addScaledVector(air.soleil, 100).project(cam); kr = air.rayons * THREE.MathUtils.smoothstep(c, .2, .75); } }
    if (q.halo || kr) { mClair.uniforms.t.value = z.s.texture; mClair.uniforms.tD.value = D; mClair.uniforms.px.value.set(.5 / z.w * 1.6, .5 / z.h * 1.6); mClair.uniforms.seuil.value = air.seuil ?? .96; tir(mClair, z.bl[0][0]); for (let i = 1; i < z.bl.length; i++) { const s = z.bl[i - 1][0]; mBas.uniforms.t.value = s.texture; mBas.uniforms.px.value.set(1 / s.width, 1 / s.height); tir(mBas, z.bl[i][0]); if (!q.halo && i === 1) break; } }
    let halo = null; if (q.halo) { halo = z.bl[z.bl.length - 1][0]; for (let i = z.bl.length - 1; i > 0; i--) { mHaut.uniforms.t.value = halo.texture; mHaut.uniforms.b.value = z.bl[i - 1][0].texture; mHaut.uniforms.px.value.set(1 / halo.width, 1 / halo.height); mHaut.uniforms.k.value = .82; tir(mHaut, z.bl[i][1]); halo = z.bl[i][1]; } }
    if (kr) { mRay.uniforms.t.value = z.bl[Math.min(1, z.bl.length - 1)][0].texture; mRay.uniforms.s.value.set(_s.x * .5 + .5, _s.y * .5 + .5); mRay.uniforms.as.value = cam.aspect; tir(mRay, z.r); }
    def(mFin, 'AO', ao); def(mFin, 'HALO', halo); def(mFin, 'RAYONS', kr > 0); F.tC.value = z.s.texture; F.tD.value = D; F.tA.value = z.a.texture; F.pA.value.set(1 / z.a.width, 1 / z.a.height); F.px.value.set(1 / z.w, 1 / z.h); F.tB.value = halo && halo.texture; F.tR.value = z.r.texture; F.kR.value = kr; F.kA.value = air.kAO ?? .9; F.kB.value = air.halo ?? .5; if (air.cSoleil) F.cR.value.copy(air.cSoleil); F.uG.value.set(air.contraste ?? .16, air.sat ?? 1.07, air.vignette ?? .22, (air.expo ?? 1) * (AP.lum || 1)); F.uOm.value.set(...(air.ombres || [.5, .5, .5])); F.uHa.value.set(...(air.clairs || [.5, .5, .5])); tir(mFin, sortie);
  }
  const NEUTRE = { rayAO: .8, halo: .4, vignette: .12, contraste: .12 };
  AP.init = r => { ren = r; ok = ren.capabilities.isWebGL2 && !!THREE.WebGLMultisampleRenderTarget && !!(ren.extensions.get('EXT_color_buffer_float') || ren.extensions.get('EXT_color_buffer_half_float')); if (ok) pm = new THREE.PMREMGenerator(ren); return ok; };
  AP.taille = (w, h) => { W = Math.max(2, w | 0); H = Math.max(2, h | 0); }; AP.niveau = q => { Object.assign(AP.q, q); vider(R); R = null; };
  AP.dessine = (sc, cam, air = NEUTRE) => { if (!ok) { ren.setRenderTarget(null); ren.render(sc, cam); AP.infos = { ...ren.info.render }; return; } if (!R || R.w !== W || R.h !== H || R.ms !== AP.q.ms) { vider(R); R = jeu(W, H, AP.q.ms); } ren.setRenderTarget(R.s); ren.render(sc, cam); AP.infos = { ...ren.info.render }; suite(R, sc, cam, null, air, AP.q); ren.setRenderTarget(null); };
  let Z = null, sor = null; AP.photo = (sc, cam, w, h, air = NEUTRE) => { // la même image, dans une feuille à part
    const b = new Uint8Array(w * h * 4); if (!sor) sor = cible(w, h); sor.setSize(w, h); if (ok) { if (!Z || Z.w !== w || Z.h !== h) { vider(Z); Z = jeu(w, h, 4); } ren.setRenderTarget(Z.s); ren.clear(); ren.render(sc, cam); AP.infos = { ...ren.info.render }; suite(Z, sc, cam, sor, air, { ...AP.q, ao: AP.q.ao || 10, halo: 1 }); } else { sor.texture.encoding = THREE.sRGBEncoding; ren.setRenderTarget(sor); ren.clear(); ren.render(sc, cam); }
    ren.readRenderTargetPixels(sor, 0, 0, w, h, b); ren.setRenderTarget(null); const o = document.createElement('canvas'); o.width = w; o.height = h; const x = o.getContext('2d'), im = x.createImageData(w, h); for (let y = 0; y < h; y++) im.data.set(b.subarray((h - 1 - y) * w * 4, (h - y) * w * 4), y * w * 4); x.putImageData(im, 0, 0); return o; };
  AP.env = (sc, flou = .02) => { if (!ok || !AP.q.env) return null; const t = pm.fromScene(sc, flou, .1, 1000); return t; };
  let salle = null; AP.salle = () => { // de quoi se refléter à l'intérieur : une pièce claire, deux grandes lampes
    if (!ok || !AP.q.env) return null; if (salle) return salle.texture; const s = new THREE.Scene(), p = (w, h, d, c, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide, fog: false })); m.position.set(x, y, z); s.add(m); }, k = (r, g, b) => new THREE.Color(r, g, b); p(20, 12, 20, k(.2, .19, .18), 0, 3, 0); p(6, .2, 3, k(5, 4.6, 4), -4, 8, 2); p(4, .2, 4, k(3, 3.2, 3.6), 5, 8, -3); p(.2, 5, 7, k(2.2, 2, 1.7), 9, 3, 3); p(20, .2, 20, k(.24, .2, .16), 0, -3, 0); salle = pm.fromScene(s, .04, .1, 100); s.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); }); return salle.texture;
  };
  let vide = null; AP.aveugle = (sc, cam) => { if (!vide) vide = cible(8, 8, { depthBuffer: true }); ren.setRenderTarget(vide); ren.render(sc, cam); ren.setRenderTarget(null); };
  const mNu = passe(`uniform vec3 s,cS,cA,cH; uniform float gr,cov;
float h1(float x){ return fract(sin(x*127.1+gr*3.7)*43758.5453); } float h2(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
float n2(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+1.),f.x),f.y); } float fb(vec2 p){ return n2(p)*.5+n2(p*2.03+7.)*.27+n2(p*4.1+3.)*.15+n2(p*8.3+1.)*.08; }
void main(){ vec2 u=v*2.-1.; float r2=dot(u,u); if(r2>1.03){ gl_FragColor=vec4(0.); return; } float ny=max((1.-r2)/(1.+r2),0.); vec3 n=normalize(vec3(u.x*(1.+ny),ny,u.y*(1.+ny))); float az=atan(n.x,n.z), el=asin(n.y); vec3 C=vec3(0.); float A=0.;
 { vec2 p=n.xz/(n.y+.16); float w=fb(p*vec2(1.1,3.4)+gr), z=fb(p*.7+gr*2.); float a=smoothstep(.5,.85,w)*smoothstep(.42,.7,z)*.42*smoothstep(.12,.4,n.y); C=mix(cS*.75,cA,.35)*a; A=a; }
 for(int i=0;i<NC;i++){ float k=float(i), q=k/float(NC), ec=mix(.13,.78,pow(h1(k+.3),1.7)), ac=(k*2.39996+h1(k+.7)*.9)-3.14159, sc=mix(.17,.42,h1(k+.11))*mix(.72,1.25,ec/.8); if(h1(k+.93)>cov) continue; float da=mod(az-ac+3.14159,6.28318)-3.14159; vec2 p=vec2(da*cos(ec),el-ec)/sc; if(abs(p.x)>1.7||p.y>1.3||p.y<-.35) continue;
  vec2 d=vec2(n2(p*3.1+k*7.)-.5,n2(p*3.1+k*7.+40.)-.5)*.2+vec2(n2(p*8.+k*3.)-.5,n2(p*8.+k*3.+20.)-.5)*.085+vec2(n2(p*19.+k)-.5,n2(p*19.+k+9.)-.5)*.035; vec2 x=p+d; vec3 N=vec3(0.); float W=0., al=0., hm=0.;
  for(int j=0;j<11;j++){ float jj=float(j), cx=(jj/10.*2.-1.)*1.02+(h1(k*13.+jj)-.5)*.2, e=1.-cx*cx*.8, r=(.17+.3*max(e,0.))*(.72+.5*h1(k*5.+jj*1.7)), cy=r*.42+max(e,0.)*.3*h1(k*3.+jj*2.3); vec2 o=x-vec2(cx,cy); float dd=dot(o,o)/(r*r); if(dd<1.3){ float hh=sqrt(max(1.-dd,0.))*r+cy*.12, w=exp(hh*16.); N+=vec3(o/r,sqrt(max(1.-dd,0.03)))*w; W+=w; al=max(al,smoothstep(1.02,.8,dd)); hm=max(hm,hh); } }
  al*=smoothstep(-.03,.09,p.y+d.y*.5); if(al<.004) continue; N=normalize(N/max(W,1e-4)+vec3((n2(p*13.+k)-.5)*.35,(n2(p*13.+k+30.)-.5)*.35,0.)); vec3 dc=vec3(sin(ac)*cos(ec),sin(ec),cos(ac)*cos(ec)), rt=normalize(cross(vec3(0.,1.,0.),dc)), up=cross(dc,rt); vec3 l=vec3(dot(s,rt),dot(s,up),-dot(s,dc)); float li=clamp(dot(N,normalize(l+vec3(0.,.35,.25)))*.62+.42,0.,1.); li=li*li*(3.-2.*li); float pb=smoothstep(-.05,.55,p.y), de=pow(max(dot(n,s),0.),6.);
  vec3 c=mix(cA*(.5+.36*pb),cS*1.16,li*(.45+.55*pb))+cS*de*(1.-al*.55)*.8; c=mix(c,cH*1.04,smoothstep(.34,.05,el)*.62); al*=smoothstep(.015,.1,el)*.97; C=C*(1.-al)+c*al; A=A*(1.-al)+al; }
 gl_FragColor=vec4(C,A); }`, { s: T(new THREE.Vector3()), cS: T(new THREE.Color()), cA: T(new THREE.Color()), cH: T(new THREE.Color()), gr: T(0), cov: T(.5) }, { NC: 26 });
  AP.nuees = o => { if (!ok) return null; const N = window.__nuees || o.N, t = cible(N, N, { type: THREE.HalfFloatType }), u = mNu.uniforms; u.s.value.copy(o.s); u.cS.value.copy(o.cS); u.cA.value.copy(o.cA); u.cH.value.copy(o.cH); u.gr.value = o.graine; u.cov.value = o.cov; tir(mNu, t); ren.setRenderTarget(null); return t; };
  Object.defineProperties(AP, { ok: { get: () => ok }, ren: { get: () => ren } }); return AP;
})();
