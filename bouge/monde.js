// Bouge pas : tout ce qui se voit en 3D (figurines, objets, décors). Rien n'est chargé de l'extérieur, tout est fabriqué ici.
/* ---------- petits outils ---------- */
const alea = s => { let a = 1779033703; for (const c of String(s)) a = Math.imul(a ^ c.charCodeAt(0), 3432918353), a = a << 13 | a >>> 19; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
const COUL = { rouge: '#d63a2f', orange: '#f2762e', jaune: '#f4bf2c', vert: '#43924f', turquoise: '#1fa596', bleu: '#2f6ccb', violet: '#7a4bbf', rose: '#e8759f', marron: '#7a4b2b', beige: '#dcc49d', gris: '#8b9097', noir: '#2a2730', blanc: '#f4f0e6', kaki: '#7d7b47', bordeaux: '#7d2136', or: '#dba92f', acier: '#aab3bd', nuit: '#22315a' };
const COULN = Object.keys(COUL);

/* ---------- matières et formes ---------- */
const M3 = new Map(), GE = new Map();
/* de quoi est faite une pièce, d'après sa couleur : 1 bois, 2 tissu, 3 pierre, 4 métal, 5 peint. Le grain suit la plus grande longueur */
let SANS = 0; const _h = {}; function genre(c, o) { if (o.includes('e') || o.includes('v')) return 0; if (o.includes('t')) return 2; if (o.includes('m')) return 4; new THREE.Color(c).getHSL(_h); const H = _h.h * 360; if (H > 14 && H < 27.5 && _h.s > .485 && _h.l > .42 && _h.l < .62) return 3; return H > 14 && H < 46 && _h.s > .18 && _h.s < .8 && _h.l > .1 && _h.l < .7 ? 1 : _h.s < .16 ? _h.l > .87 ? 5 : 3 : 5; }
let grT = null; function grainT() { // quatre grains sans couture dans une seule image
  if (grT) return grT; const W = 512, r = alea('grains'), n = (g, h) => { const p = new Float32Array(g * h).map(() => r()); return (u, v) => { u = u * g; v = v * h; const i = Math.floor(u), j = Math.floor(v); let a = u - i, b = v - j; a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b); const q = (x, y) => p[((y % h) + h) % h * g + ((x % g) + g) % g]; return (q(i, j) * (1 - a) + q(i + 1, j) * a) * (1 - b) + (q(i, j + 1) * (1 - a) + q(i + 1, j + 1) * a) * b; }; };
  const b1 = n(72, 5), b2 = n(150, 9), b3 = n(4, 3), b4 = n(9, 4), s = [n(6, 6), n(13, 13), n(29, 29), n(61, 61), n(127, 127)], m1 = n(5, 190), m2 = n(3, 90), t1 = n(90, 90), d = new Uint8Array(W * W * 4);
  for (let y = 0, k = 0; y < W; y++) for (let x = 0; x < W; x++, k += 4) { const u = x / W, v = y / W, w = b3(u, v) * .9 + b4(u, v) * .25, a = .5 + .5 * Math.sin((u * 11 + w * 1.5) * 6.2832); d[k] = 255 * (.34 * b1(u, v) + .3 * b2(u, v) + .36 * a * a); d[k + 1] = 255 * (.5 + .2 * Math.sin(u * 6.2832 * 64) * (((y >> 2) & 1) ? 1 : -1) + .5 * (t1(u, v) - .5)); const f = s[0](u, v) * .3 + s[1](u, v) * .22 + s[2](u, v) * .2 + s[3](u, v) * .16 + s[4](u, v) * .12; d[k + 2] = 255 * Math.max(0, Math.min(1, (f - .5) * 1.5 + .5 - Math.max(0, s[3](u, v) - .8) * 1.6)); d[k + 3] = 255 * (.5 * m1(u, v) + .25 * m2(u, v) + .25 * s[1](u, v)); }
  grT = new THREE.DataTexture(d, W, W, THREE.RGBAFormat); grT.wrapS = grT.wrapT = THREE.RepeatWrapping; grT.magFilter = THREE.LinearFilter; grT.minFilter = THREE.LinearMipmapLinearFilter; grT.generateMipmaps = true; grT.anisotropy = 8; grT.needsUpdate = true; return grT;
}
function mat(c, o = '') { // o : m métal, l lisse, e lumineux, v verre, f facettes, d deux faces
  const k = c + '|' + o; let m = M3.get(k); if (m) return m;
  const col = new THREE.Color(c).convertSRGBToLinear(), p = { color: col, roughness: .9, metalness: 0 };
  if (o.includes('m')) { p.roughness = .38; p.metalness = .25; }
  if (o.includes('l')) p.roughness = .4;
  if (o.includes('e')) { p.emissive = col; p.emissiveIntensity = .85; }
  if (o.includes('v')) { p.transparent = true; p.opacity = .32; p.roughness = .08; p.depthWrite = false; }
  if (o.includes('f')) p.flatShading = true;
  if (o.includes('d')) p.side = THREE.DoubleSide;
  M3.set(k, m = new THREE.MeshStandardMaterial(p)); m.userData = { c: col, o, g: genre(c, o) }; return m;
}
let FIN = 3; // finesse des arrondis : 3 de près, 1 pour les grands décors
const ge = (k, f) => { let g = GE.get(k); if (!g) GE.set(k, g = f()); return g; };
function arrondi(w, h, d, r, n = FIN) { // boîte aux arêtes rondes
  const g = new THREE.BoxGeometry(1, 1, 1, n * 2 + 1, n * 2 + 1, n * 2 + 1), p = g.attributes.position, N = g.attributes.normal, v = new THREE.Vector3(), c = new THREE.Vector3();
  r = Math.min(r, w / 2, h / 2, d / 2); const s = 2 * n + 1, q = (t, L) => { const k = Math.round((t + .5) * s), i = L / 2 - r; return k <= n ? -i - r * (1 - k / n) : i + r * ((k - n - 1) / n); };
  for (let i = 0; i < p.count; i++) {
    v.set(q(p.getX(i), w), q(p.getY(i), h), q(p.getZ(i), d));
    c.set(Math.max(-w / 2 + r, Math.min(w / 2 - r, v.x)), Math.max(-h / 2 + r, Math.min(h / 2 - r, v.y)), Math.max(-d / 2 + r, Math.min(d / 2 - r, v.z)));
    v.sub(c); if (v.lengthSq() < 1e-9) v.set(N.getX(i), N.getY(i), N.getZ(i)); v.normalize(); N.setXYZ(i, v.x, v.y, v.z); v.multiplyScalar(r).add(c); p.setXYZ(i, v.x, v.y, v.z);
  }
  return g;
}
const mk = (g, m, x, y, z) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = !m.transparent; o.receiveShadow = true; return o; };
// y désigne toujours le bas de la pièce, sauf pour les boules et les anneaux
const B = (w, h, d, c, x = 0, y = 0, z = 0, o) => mk(ge('b' + [w, h, d], () => new THREE.BoxGeometry(w, h, d)), mat(c, o), x, y + h / 2, z);
const R = (w, h, d, c, x = 0, y = 0, z = 0, r = .08, o) => mk(ge('r' + [w, h, d, r, FIN], () => arrondi(w, h, d, r)), mat(c, o), x, y + h / 2, z);
const C = (a, b, h, c, x = 0, y = 0, z = 0, n = 16, o) => mk(ge('c' + [a, b, h, n], () => new THREE.CylinderGeometry(a, b, h, n)), mat(c, o), x, y + h / 2, z);
const K = (r, h, c, x = 0, y = 0, z = 0, n = 12, o) => mk(ge('k' + [r, h, n], () => new THREE.ConeGeometry(r, h, n)), mat(c, o), x, y + h / 2, z);
const S = (r, c, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1, o, n = FIN > 1 ? 18 : 10) => { const m = mk(ge('s' + [r, n], () => new THREE.SphereGeometry(r, n, Math.ceil(n * .7))), mat(c, o), x, y, z); m.scale.set(sx, sy, sz); return m; };
const BOULE = S;
const I = (r, c, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1, o = 'f', n = 0) => { const m = mk(ge('i' + [r, n], () => new THREE.IcosahedronGeometry(r, n)), mat(c, o), x, y, z); m.scale.set(sx, sy, sz); return m; };
const T = (a, r, c, x = 0, y = 0, z = 0, rx = 0, ry = 0, arc = Math.PI * 2, o) => { const m = mk(ge('t' + [a, r, arc, FIN > 1], () => new THREE.TorusGeometry(a, r, FIN > 1 ? 8 : r / a < .08 ? 4 : 6, FIN > 1 ? 28 : Math.max(9, Math.min(26, Math.round(11 + a * 12))), arc)), mat(c, o), x, y, z); m.rotation.set(rx, ry, 0); return m; };
const rot = (o, x = 0, y = 0, z = 0) => { o.rotation.set(x, y, z); return o; };
const at = (o, x, y, z, ry = 0, s = 1) => { o.position.set(x, y, z); o.rotation.y = ry; o.scale.setScalar(s); return o; };
const G3 = (...a) => { const g = new THREE.Group(); a.flat(9).forEach(x => x && g.add(x)); return g; };
const L = (c, i, d, x, y, z) => { const o = new THREE.Object3D(); o.position.set(x, y, z); o.userData = { lum: { c, i, d }, libre: true }; return o; };
const libre = o => { o.userData.libre = true; return o; };
function toile(w, h, dessin, k) { // image peinte dans la page ; k sert à ne la peindre qu'une fois
  const f = () => { const c = document.createElement('canvas'); c.width = w; c.height = h; dessin(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = 4; return t; };
  return k ? ge('T' + k, f) : f();
}
function plan(w, h, tex, x = 0, y = 0, z = 0, o = {}) {
  const m = new THREE.Mesh(ge('p' + [w, h], () => new THREE.PlaneGeometry(w, h)), new (o.feu ? THREE.MeshBasicMaterial : THREE.MeshStandardMaterial)({ map: tex, transparent: !!o.t, side: o.d ? THREE.DoubleSide : THREE.FrontSide, ...(o.feu ? {} : { roughness: .85 }), ...(o.t ? { alphaTest: .02 } : {}) }));
  m.position.set(x, y + h / 2, z); m.receiveShadow = !o.feu; m.userData.libre = true; m.userData.jeter = true; return m;
}
function ecrire(txt, w, h, o = {}) { // panneau avec du texte, ajusté à la largeur
  const W = 512, H = Math.round(512 * h / w), t = toile(W, H, (c) => {
    if (o.bg !== null) { c.fillStyle = o.bg || '#f4f0e6'; c.fillRect(0, 0, W, H); if (o.bord) { c.strokeStyle = o.bord; c.lineWidth = 14; c.strokeRect(7, 7, W - 14, H - 14); } }
    let s = H * (o.k || .56); const f = () => c.font = `${o.g || 700} ${s}px ${o.f || 'Caprasimo, "Arial Black", sans-serif'}`; f(); while (c.measureText(txt).width > W * .88 && s > 12) { s -= 2; f(); }
    c.fillStyle = o.c || '#2a1a14'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, W / 2, H * .53);
  });
  return plan(w, h, t, o.x, o.y, o.z, { feu: o.feu, t: o.bg === null, d: o.d });
}
/* fusion : une seule pièce par sorte de matière, la couleur est portée par les sommets */
const CM = new Map(), PLATG = new WeakMap(), _v = new THREE.Vector3(), _n = new THREE.Matrix3(), ROUGE = { s: .84, m: .32, l: .28, v: .05 }; let GR = 0;
const sorte = m => { const u = m.userData; if (!u || !u.c) return ''; if (u.t) return 't:' + u.t; const o = u.o; return (o.includes('v') ? 'v' : o.includes('e') ? 'e' : o.includes('m') ? 'm' : o.includes('l') ? 'l' : 's') + (o.includes('d') ? 'd' : ''); };
/* ce qui soulève les objets posés : apesanteur (x), secousse (y), onde de choc (centre, rayon, force). aO : le pied de chaque objet */
const ONDUL = { uTO: { value: 0 }, uFl: { value: new THREE.Vector4() }, uOn: { value: new THREE.Vector4() } };
const ondule = s => { Object.assign(s.uniforms, COMM, ONDUL); s.vertexShader = 'attribute vec3 aO; uniform float uTO; uniform vec4 uFl, uOn;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nif (aO.z > .5) { float ph = aO.x * 1.7 + aO.y * 2.3, d = (distance(aO.xy, uOn.xy) - uOn.z) * .8; transformed.y += uFl.x * (.55 + .35 * sin(uTO * 1.4 + ph)) + uFl.y * abs(sin(uTO * 17. + ph)) * .26 + uOn.w * exp(-d * d); transformed.xz += uFl.y * .06 * vec2(sin(uTO * 43. + ph), cos(uTO * 37. + ph)); }'); };
const souleve = (x, z) => { const T = ONDUL.uTO.value, f = ONDUL.uFl.value, o = ONDUL.uOn.value, ph = x * 1.7 + z * 2.3, d = (Math.hypot(x - o.x, z - o.y) - o.z) * .8; return f.x * (.55 + .35 * Math.sin(T * 1.4 + ph)) + f.y * Math.abs(Math.sin(T * 17 + ph)) * .26 + o.w * Math.exp(-d * d); };
const VENT = { uVt: { value: 0 }, uVf: { value: 1 } };
const GRAINF = `vec4 gT=texture2D(uMotif,vG.xy); float gQ=vG.z, gV=gQ<.5?.5:gQ<1.5?gT.r:gQ<2.5?gT.g:gQ<3.5?gT.b:gQ<4.5?gT.a:mix(gT.b,.5,.35), gA=(gQ<.5?0.:gQ<1.5?.66:gQ<2.5?.34:gQ<3.5?.5:gQ<4.5?.34:.3)*uGr; diffuseColor.rgb*=1.+(gV-.5)*gA;`;
const RELIEFF = `{ float fa=smoothstep(15.,2.5,length(vViewPosition))*(gQ<.5?0.:gQ<1.5?.011:gQ<2.5?.004:gQ<3.5?.013:.005)*uGr; if(fa>0.){ vec3 dX=dFdx(-vViewPosition),dY=dFdy(-vViewPosition),qA=cross(dY,normal),qB=cross(normal,dX); float de=dot(dX,qA); normal=normalize(abs(de)*normal-sign(de)*(clamp(dFdx(gV),-.09,.09)*qA+clamp(dFdy(gV),-.09,.09)*qB)*fa); } }`;
const matiereS = s => { ondule(s); s.vertexShader = 'attribute float aG; varying vec3 vG;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvG=vec3(uv,aG);'); s.fragmentShader = 'uniform sampler2D uMotif; uniform float uGr; varying vec3 vG;\n' + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n' + GRAINF).replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor*(1.+(.5-gV)*gA),.05,1.);').replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + RELIEFF); };
const feuillageS = s => { ondule(s); Object.assign(s.uniforms, VENT); s.vertexShader = 'uniform float uVt,uVf;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
vec3 vP=(modelMatrix*vec4(position,1.)).xyz;
#ifdef USE_INSTANCING
vP=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;
#endif
{ float a=uVt*1.7+vP.x*.35+vP.z*.27; transformed+=vec3(sin(a)*.05+sin(uVt*5.3+vP.x*2.1+vP.y*1.7)*.018,sin(uVt*4.1+vP.z*2.3)*.014,cos(a*.8)*.04+cos(uVt*4.7+vP.z*1.9)*.018)*uVf; }`); s.fragmentShader = s.fragmentShader.replace('#include <alphatest_fragment>', 'diffuseColor.a=(diffuseColor.a-.42)/max(fwidth(diffuseColor.a),.0001)+.5; diffuseColor.a=min(diffuseColor.a,1.)*smoothstep(.45,1.5,length(vViewPosition)); if(diffuseColor.a<.05) discard;').replace('#include <normal_fragment_begin>', 'float faceDirection=1.; vec3 normal=normalize(vNormal); vec3 geometryNormal=normal;').replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n#ifdef USE_FOG\nreflectedLight.indirectDiffuse+=diffuseColor.rgb*uBCol*.14*(.4+.6*pow(max(dot(normalize(vFogV*mat3(viewMatrix)),uBSol.xyz),0.),3.));\n#endif'); };
const FEUILLES = new Set(['t:feuillage', 't:aiguilles', 't:palme']); let profF = null;
const habille = (o, k) => { o.castShadow = k[0] !== 'v' && k[0] !== 'e'; o.receiveShadow = k[0] !== 'e'; if (k[0] === 'v') o.renderOrder = 3; if (FEUILLES.has(k)) { profF = profF || {}; o.customDepthMaterial = profF[k] || (profF[k] = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: motif(k.slice(2)), alphaTest: .42, side: THREE.DoubleSide })); } return o; };
function matSorte(k) {
  let m = CM.get(k); if (m) return m; const d = k.endsWith('d') && k.length === 2 ? THREE.DoubleSide : THREE.FrontSide, a = k[0]; COMM.uMotif.value = grainT();
  if (FEUILLES.has(k)) { m = new THREE.MeshStandardMaterial({ vertexColors: true, map: motif(k.slice(2)), roughness: .78, side: THREE.DoubleSide, envMapIntensity: .5 }); m.alphaToCoverage = true; m.onBeforeCompile = feuillageS; m.cleP = 'feuillage'; }
  else if (k.startsWith('t:')) { const n = k.slice(2), re = RELIEFS[n] || [1, .92]; m = new THREE.MeshStandardMaterial({ vertexColors: true, map: motif(n), normalMap: relief(n), normalScale: new THREE.Vector2(re[0], re[0]), roughness: re[1], envMapIntensity: .8 }); m.onBeforeCompile = ondule; m.cleP = 'motif'; }
  else if (a === 'e') { m = new THREE.MeshBasicMaterial({ vertexColors: true, side: d, color: new THREE.Color(1.55, 1.5, 1.4) }); m.onBeforeCompile = ondule; m.cleP = 'lum'; }
  else { m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: ROUGE[a], metalness: a === 'm' ? .55 : 0, side: d, envMapIntensity: a === 's' ? .7 : 1.15, ...(a === 'v' ? { transparent: true, opacity: .3, depthWrite: false } : {}) }); m.onBeforeCompile = a === 'v' ? ondule : matiereS; m.cleP = a === 'v' ? 'verre' : 'matiere'; }
  m.userData = { sorte: k }; CM.set(k, m); return m;
}
const plate = g => { let q = PLATG.get(g); if (!q) { q = g.index ? g.toNonIndexed() : g.clone(); q.computeVertexNormals(); PLATG.set(g, q); } return q; };
class Tas { // des sommets qu'on empile
  constructor(uv) { this.n = this.m = 0; this.P = new Float32Array(768); this.N = new Float32Array(768); this.C = new Float32Array(768); this.U = new Float32Array(512); this.G = new Float32Array(256); this.O = null; this.I = new Uint32Array(768); }
  place(n, m) { const g = (A, k) => { if (k <= A.length) return A; const B = new A.constructor(Math.max(k, A.length * 2)); B.set(A); return B; }; const q = this.n + n; this.P = g(this.P, q * 3); this.N = g(this.N, q * 3); this.C = g(this.C, q * 3); this.U = g(this.U, q * 2); this.G = g(this.G, q); if (this.O) this.O = g(this.O, q * 3); this.I = g(this.I, this.m + m); }
  geo(g, mx, c, ty = 0) { // une forme de three.js, avec sa place, sa couleur et ce dont elle est faite (-1 : un motif)
    const co = g.attributes.color, p = g.attributes.position, no = g.attributes.normal, u = g.attributes.uv, ix = g.index, n = p.count, m = ix ? ix.count : n, e = mx.elements; this.place(n, m); _n.getNormalMatrix(mx); const b = _n.elements;
    for (let i = 0, k = this.n * 3; i < n; i++, k += 3) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = no.getX(i), f = no.getY(i), h = no.getZ(i); this.P[k] = e[0] * x + e[4] * y + e[8] * z + e[12]; this.P[k + 1] = e[1] * x + e[5] * y + e[9] * z + e[13]; this.P[k + 2] = e[2] * x + e[6] * y + e[10] * z + e[14]; const X = b[0] * a + b[3] * f + b[6] * h, Y = b[1] * a + b[4] * f + b[7] * h, Z = b[2] * a + b[5] * f + b[8] * h, l = Math.hypot(X, Y, Z) || 1; this.N[k] = X / l; this.N[k + 1] = Y / l; this.N[k + 2] = Z / l; if (co) { this.C[k] = c.r * co.getX(i); this.C[k + 1] = c.g * co.getY(i); this.C[k + 2] = c.b * co.getZ(i); } else { this.C[k] = c.r; this.C[k + 1] = c.g; this.C[k + 2] = c.b; } }
    if (ty < 0) { if (u) for (let i = 0, k = this.n * 2; i < n; i++, k += 2) { this.U[k] = u.getX(i); this.U[k + 1] = u.getY(i); } } else if (ty > 0) {
      if (!g.boundingBox) g.computeBoundingBox(); const bb = g.boundingBox, s0 = Math.hypot(e[0], e[1], e[2]), s1 = Math.hypot(e[4], e[5], e[6]), s2 = Math.hypot(e[8], e[9], e[10]), d0 = (bb.max.x - bb.min.x) * s0, d1 = (bb.max.y - bb.min.y) * s1, d2 = (bb.max.z - bb.min.z) * s2, L = d1 >= d0 && d1 >= d2 ? 1 : d0 >= d2 ? 0 : 2, t = ty === 2 ? .8 : ty === 3 ? 1.5 : 1.35; GR = (GR * 1.37 + .313) % 1; const w = [0, 0, 0];
      for (let i = 0, k = this.n * 2; i < n; i++, k += 2) { w[0] = p.getX(i) * s0; w[1] = p.getY(i) * s1; w[2] = p.getZ(i) * s2; const a = Math.abs(no.getX(i)), f = Math.abs(no.getY(i)), h = Math.abs(no.getZ(i)), N = a > f && a > h ? 0 : f > h ? 1 : 2; if (N === L) { this.U[k] = w[(L + 1) % 3] / t + GR; this.U[k + 1] = w[(L + 2) % 3] / t; } else { this.U[k] = w[3 - N - L] / t + GR; this.U[k + 1] = w[L] / t + GR * 1.7; } this.G[this.n + i] = ty; }
    } if (ty <= 0) this.G.fill(0, this.n, this.n + n);
    for (let i = 0; i < m; i++) this.I[this.m + i] = this.n + (ix ? ix.getX(i) : i); this.n += n; this.m += m;
  }
  tas(t, e, b, k0 = 1, o = null) { // un autre tas, déplacé : e matrice 4, b matrice des normales, o le pied de l'objet
    const n = t.n, m = t.m; this.place(n, m); const P = this.P, N = this.N, C = this.C;
    for (let i = 0, k = this.n * 3, q = n * 3; i < q; i += 3, k += 3) { const x = t.P[i], y = t.P[i + 1], z = t.P[i + 2], a = t.N[i], f = t.N[i + 1], h = t.N[i + 2]; P[k] = e[0] * x + e[4] * y + e[8] * z + e[12]; P[k + 1] = e[1] * x + e[5] * y + e[9] * z + e[13]; P[k + 2] = e[2] * x + e[6] * y + e[10] * z + e[14]; const X = b[0] * a + b[3] * f + b[6] * h, Y = b[1] * a + b[4] * f + b[7] * h, Z = b[2] * a + b[5] * f + b[8] * h, l = Math.hypot(X, Y, Z) || 1; N[k] = X / l; N[k + 1] = Y / l; N[k + 2] = Z / l; C[k] = t.C[i] * k0; C[k + 1] = t.C[i + 1] * k0; C[k + 2] = t.C[i + 2] * k0; }
    if (o) { if (!this.O) this.O = new Float32Array(this.P.length); for (let k = this.n * 3, q = k + n * 3; k < q; k += 3) { this.O[k] = o[0]; this.O[k + 1] = o[1]; this.O[k + 2] = 1; } }
    this.U.set(t.U.subarray(0, n * 2), this.n * 2); this.G.set(t.G.subarray(0, n), this.n); for (let i = 0; i < m; i++) this.I[this.m + i] = this.n + t.I[i]; this.n += n; this.m += m;
  }
  fini() { const q = new THREE.BufferGeometry(), A = (a, k) => new THREE.BufferAttribute(a.slice(0, this.n * k), k); q.setAttribute('position', A(this.P, 3)); q.setAttribute('normal', A(this.N, 3)); q.setAttribute('color', A(this.C, 3)); q.setAttribute('uv', A(this.U, 2)); q.setAttribute('aG', A(this.G, 1)); if (this.O) q.setAttribute('aO', A(this.O, 3)); q.setIndex(new THREE.BufferAttribute(this.n < 65536 ? Uint16Array.from(this.I.subarray(0, this.m)) : this.I.slice(0, this.m), 1)); return q; }
}
function compiler(g) { // range un groupe d'objets par sortes ; ce qui est « libre » reste à part
  g.updateMatrixWorld(true); const inv = g.matrixWorld.clone().invert(), cl = {}, reste = [];
  const va = o => { const mx = o.matrixWorld.clone().premultiply(inv); if (o.userData.libre) { reste.push([o, mx]); return; } if (o.isMesh) { const k = sorte(o.material); if (!k) reste.push([o, mx]); else { const f = o.material.userData.o?.includes('f'), t = cl[k] = cl[k] || new Tas(k[1] === ':'); t.geo(f ? plate(o.geometry) : o.geometry, mx, o.material.userData.c, k[1] === ':' ? -1 : SANS && o.material.userData.g !== 2 && o.material.userData.g !== 4 ? 0 : o.material.userData.g || 0); } } for (const e of o.children) va(e); };
  for (const o of g.children) va(o); return { cl, reste };
}
function fuse(g) {
  const { cl, reste } = compiler(g); while (g.children.length) g.remove(g.children[0]);
  for (const k in cl) { const o = habille(new THREE.Mesh(cl[k].fini(), matSorte(k)), k); o.userData.jeterGeo = true; g.add(o); }
  for (const [o, mx] of reste) { o.parent?.remove(o); mx.decompose(o.position, o.quaternion, o.scale); g.add(o); }
  return g;
}
const jeter = g => g.traverse(o => { if (o.userData.jeterGeo) o.geometry.dispose(); if (o.userData.jeter && o.material) { if (o.material.map && !o.userData.gardeTex) o.material.map.dispose(); o.material.dispose(); } });

/* ---------- figurines ---------- */
// Une allure est une petite liste de nombres : [peau, coiffure, couleur des cheveux, haut, bas, tenue, chapeau, poils, lunettes, corpulence, main, espèce]
const PEAU = ['#f7d6bd', '#ecbd95', '#d59d72', '#ab744d', '#7b4c31', '#523223', '#8dba6b', '#a690cf', '#cdd8dd', '#7fb0cc'];
const CHEV = ['#231a17', '#4b2e1d', '#8b5b2f', '#d8a545', '#ecdcae', '#c14d2c', '#9b9b9d', '#f3f1ec', '#3d6fcf', '#d3528f'];
const COIF = ['chauve', 'court', 'raie', 'mulet', 'bouclé', 'long', 'crête', 'couronne', 'chignon', 'bol'];
const TENU = ['simple', 'costume', 'robe', 'armure', 'tablier', 'uniforme', 'toge', 'haillons', 'combinaison', 'cape', 'peau', 'polo'];
const CHAP = ['aucun', 'casquette', 'bonnet', 'haut-de-forme', 'melon', 'cowboy', 'couronne', 'casque', 'capuche', 'toque', 'tricorne', 'képi', 'chantier', 'antennes', 'perruque', 'os', 'laurier', 'bandana', 'cornes', 'magicien'];
const POIL = ['aucun', 'moustache', 'barbe', 'bouc', 'longue'];
const LUNE = ['aucune', 'rondes', 'noires'];
const CORP = ['normal', 'costaud', 'mince', 'petit'];
const MAIN = ['rien', 'épée', 'bâton', 'plateau', 'balai', 'lanterne', 'parapluie', 'micro', 'valise', 'tasse', 'bouquet', 'clé', 'téléphone', 'parchemin'];
const ESPE = ['humain', 'enfant', 'monstre', 'fantôme', 'robot', 'squelette', 'chien', 'chat', 'cochon', 'cheval', 'vache', 'poule', 'rat', 'loup', 'ours', 'dinosaure', 'dragon'];

function visage(peau, hum, lun, clin) { // les expressions, peintes puis posées sur la tête
  return toile(256, 256, c => {
    const X = [92, 164], y = 106, r = 33, R2 = 13, ombre = 'rgba(60,25,15,.22)';
    if (clin) { c.strokeStyle = '#2b1712'; c.lineWidth = 7; c.lineCap = 'round'; for (const x of X) { c.beginPath(); c.arc(x, y - 6, 22, .25, Math.PI - .25); c.stroke(); } }
    else for (const [i, x] of X.entries()) {
      c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.strokeStyle = ombre; c.lineWidth = 3; c.stroke();
      const d = { peur: [0, 0, 9], surpris: [0, -4, 11], malin: [9, 3, 13], colere: [i ? -7 : 7, 4, 13], triste: [0, 7, 13] }[hum] || [i ? -4 : 4, 2, R2];
      c.fillStyle = '#1d1310'; c.beginPath(); c.arc(x + d[0], y + d[1], d[2], 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(x + d[0] - 4, y + d[1] - 5, d[2] * .3, 0, 7); c.fill();
      if (hum === 'malin' || hum === 'colere' || hum === 'neutre' || hum === 'triste') { // paupière
        c.save(); c.beginPath(); c.arc(x, y, r + 2, 0, 7); c.clip(); c.fillStyle = peau; const s = i ? -1 : 1;
        c.translate(x, y); c.rotate(hum === 'colere' ? s * .42 : hum === 'triste' ? -s * .4 : hum === 'malin' ? 0 : 0); c.fillRect(-60, -80, 120, hum === 'malin' ? 72 : hum === 'colere' ? 66 : hum === 'triste' ? 60 : 56); c.fillStyle = ombre; c.fillRect(-60, hum === 'malin' ? -11 : hum === 'colere' ? -17 : hum === 'triste' ? -23 : -27, 120, 4); c.restore();
      }
    }
    c.strokeStyle = '#3a1c14'; c.lineWidth = 9; c.lineCap = 'round'; // sourcils
    const s = { colere: [10, -12], triste: [-12, 8], peur: [-14, 2], surpris: [-16, -16], malin: [2, -12], content: [-8, -8] }[hum] || [0, 0];
    c.beginPath(); c.moveTo(X[0] - 26, 62 - s[0] * .4); c.lineTo(X[0] + 22, 60 + s[0]); c.stroke(); c.beginPath(); c.moveTo(X[1] - 22, 60 + (hum === 'malin' ? s[1] : s[0])); c.lineTo(X[1] + 26, 62 - s[0] * .4); c.stroke();
    c.fillStyle = '#5b1a1a'; c.strokeStyle = '#4a1d18'; c.lineWidth = 7; c.beginPath(); // bouche
    if (hum === 'content') { c.arc(128, 186, 30, 0, Math.PI); c.closePath(); c.fill(); c.fillStyle = '#fff'; c.fillRect(103, 186, 50, 9); }
    else if (hum === 'surpris' || hum === 'peur') { c.ellipse(128, 202, hum === 'peur' ? 22 : 14, hum === 'peur' ? 13 : 19, 0, 0, 7); c.fill(); if (hum === 'peur') { c.fillStyle = '#fff'; c.fillRect(110, 196, 36, 6); } }
    else if (hum === 'colere') { c.moveTo(102, 208); c.quadraticCurveTo(128, 190, 154, 208); c.stroke(); }
    else if (hum === 'triste') { c.moveTo(106, 210); c.quadraticCurveTo(128, 194, 150, 210); c.stroke(); }
    else if (hum === 'malin') { c.moveTo(108, 200); c.quadraticCurveTo(138, 208, 156, 188); c.stroke(); }
    else { c.moveTo(110, 200); c.lineTo(146, 200); c.stroke(); }
    if (lun) { c.lineWidth = lun === 2 ? 8 : 7; c.strokeStyle = lun === 2 ? '#111' : '#3b2a20'; for (const x of X) { c.beginPath(); c.arc(x, y, r + 5, 0, 7); if (lun === 2) { c.fillStyle = 'rgba(12,12,16,.92)'; c.fill(); c.fillStyle = '#ffffff55'; c.fillRect(x - 18, y - 20, 14, 6); } else { c.fillStyle = 'rgba(190,230,255,.16)'; c.fill(); } c.stroke(); } c.beginPath(); c.moveTo(X[0] + r + 5, y); c.lineTo(X[1] - r - 5, y); c.stroke(); c.beginPath(); c.moveTo(X[0] - r - 5, y); c.lineTo(20, y - 6); c.moveTo(X[1] + r + 5, y); c.lineTo(236, y - 6); c.stroke(); }
  }, 'v' + [peau, hum, lun, clin ? 1 : 0]);
}
const pli = (g, y) => { const o = new THREE.Group(); o.position.y = y; o.add(g); return o; };
function coiffe(i, c, h) { // cheveux : h vrai quand un chapeau les cache en partie
  const p = [];
  if (i === 0) return p;
  if (i === 7) { p.push(R(1, .34, .86, c, 0, .2, -.02, .17)); return p; }
  if (i === 4) { if (!h) for (const [x, y, z, r] of [[-.36, .74, .1, .24], [0, .86, .16, .27], [.36, .74, .1, .24], [-.3, .82, -.22, .26], [.3, .82, -.22, .26], [0, .94, -.1, .27]]) p.push(S(r, c, x, y, z)); for (const x of [-.46, .46]) p.push(S(.2, c, x, .5, -.08), S(.17, c, x, .28, -.14)); p.push(S(.3, c, 0, .45, -.36, 1.3, 1.2, .7)); return p; }
  p.push(R(.99, .3, .66, c, 0, .32, -.13, .14)); if (!h) p.push(R(1, .34, .88, c, 0, .6, -.01, .16));
  if (i === 2 && !h) p.push(rot(R(.66, .2, .3, c, .12, .68, .36, .1), .1, 0, .16), rot(R(.3, .16, .26, c, -.34, .7, .34, .08), .1, 0, -.24));
  if (i === 1 && !h) p.push(R(.86, .15, .2, c, 0, .7, .36, .07));
  if (i === 3) { p.push(R(.78, .62, .2, c, 0, -.08, -.42, .1)); if (!h) p.push(R(.7, .16, .24, c, 0, .84, .22, .08)); }
  if (i === 5) p.push(R(.2, .82, .56, c, -.48, -.12, -.12, .1), R(.2, .82, .56, c, .48, -.12, -.12, .1), R(.94, .92, .2, c, 0, -.2, -.4, .1));
  if (i === 6 && !h) for (let k = 0; k < 5; k++) p.push(rot(K(.13, .46, c, 0, .82 - Math.abs(k - 1.6) * .05, .34 - k * .18, 6), .3 - k * .24));
  if (i === 8) p.push(S(.24, c, 0, h ? .3 : 1.06, h ? -.5 : -.12));
  if (i === 9) p.push(R(1.04, .44, .9, c, 0, .42, -.02, .16), h ? null : R(.98, .2, .16, c, 0, .52, .4, .07));
  return p;
}
function chapeau(i, c) {
  const y = .72, F = {
    1: () => [R(1.02, .3, .92, c, 0, y - .02, -.02, .16), R(.78, .07, .42, c, 0, y, .56, .03)],
    2: () => [R(1.02, .42, .92, c, 0, y - .1, -.02, .2), R(1.05, .14, .95, COUL.blanc, 0, y - .12, -.02, .06), S(.13, COUL.blanc, 0, y + .4, -.02)],
    3: () => [C(.7, .7, .06, '#26232b', 0, y + .02, 0, 24), C(.42, .4, .72, '#26232b', 0, y + .05, 0, 24), C(.425, .41, .12, COUL.rouge, 0, y + .08, 0, 24)],
    4: () => [C(.62, .62, .05, '#2c2723', 0, y + .02, 0, 24), S(.43, '#2c2723', 0, y + .06, 0, 1, .95, 1), C(.435, .435, .09, '#7d2136', 0, y + .07, 0, 24)],
    5: () => [S(.84, '#8a5a34', 0, y + .06, 0, 1, .09, .72), rot(R(.18, .08, .9, '#8a5a34', -.76, y + .06, 0, .04), 0, 0, -.5), rot(R(.18, .08, .9, '#8a5a34', .76, y + .06, 0, .04), 0, 0, .5), R(.66, .42, .56, '#8a5a34', 0, y + .06, 0, .15), R(.68, .09, .58, '#40271a', 0, y + .1, 0, .04)],
    6: () => [C(.46, .4, .24, COUL.or, 0, y, 0, 10, 'm'), ...[0, 1, 2, 3, 4, 5, 6, 7].map(k => K(.11, .26, COUL.or, Math.sin(k * .785) * .42, y + .2, Math.cos(k * .785) * .42, 5, 'm')), S(.06, COUL.rouge, 0, y + .14, .45), S(.06, COUL.bleu, .3, y + .14, .33), S(.06, COUL.bleu, -.3, y + .14, .33)],
    7: () => [R(1.06, .78, .96, COUL.acier, 0, .24, -.06, .28, 'm'), B(.1, .5, .1, '#dfe4e8', 0, .46, .45, 'm'), rot(R(.12, .5, .5, COUL.rouge, 0, 1, -.1, .06), .2)],
    8: () => [R(1.1, .92, .84, c, 0, .02, -.12, .3), rot(K(.34, .5, c, 0, .72, -.4, 10), -.9)],
    9: () => [C(.44, .44, .3, COUL.blanc, 0, y, 0, 20), ...[0, 1, 2, 3, 4, 5].map(k => S(.27, COUL.blanc, Math.sin(k * 1.05) * .26, y + .42, Math.cos(k * 1.05) * .26)), S(.3, COUL.blanc, 0, y + .5, 0)],
    10: () => [R(1.18, .1, 1, '#2b2530', 0, y + .02, 0, .04), R(.74, .3, .7, '#2b2530', 0, y + .06, 0, .13), rot(R(.86, .4, .1, '#2b2530', -.34, y + .04, .34, .05), -.1, -.75), rot(R(.86, .4, .1, '#2b2530', .34, y + .04, .34, .05), -.1, .75), rot(R(1.1, .4, .1, '#2b2530', 0, y + .04, -.46, .05), .1), S(.07, COUL.or, .3, y + .28, .5)],
    11: () => [C(.42, .46, .34, c, 0, y, 0, 20), C(.44, .44, .06, '#1c1a20', 0, y + .02, 0, 20), R(.62, .05, .34, '#1c1a20', 0, y + .02, .5, .02), S(.07, COUL.or, 0, y + .2, .43)],
    12: () => [S(.52, COUL.jaune, 0, y + .02, 0, 1, .8, 1), C(.66, .66, .05, COUL.jaune, 0, y + .02, .06, 24), R(.14, .1, .96, '#e0a81d', 0, y + .32, 0, .04)],
    13: () => [R(.8, .1, .3, '#2a2730', 0, y + .02, 0, .04), ...[-.26, .26].flatMap(x => [rot(C(.025, .025, .5, '#2a2730', x * 1.3, y + .08, 0, 6), 0, 0, -x), S(.1, COUL.turquoise, x * 1.75, y + .6, 0, 1, 1, 1, 'e')])],
    14: () => [R(1.12, .56, 1, '#efe9dc', 0, .5, -.05, .24), ...[-.56, .56].flatMap(x => [0, 1, 2, 3].map(k => S(.2, '#efe9dc', x, .62 - k * .24, -.04))), ...[-.3, 0, .3].map(x => S(.22, '#efe9dc', x, 1.02, .1)), R(.8, 1, .3, '#efe9dc', 0, -.4, -.4, .14)],
    15: () => [rot(C(.05, .05, .8, COUL.blanc, 0, y + .05, .02, 8), 0, 0, Math.PI / 2), ...[-.42, .42].flatMap(x => [S(.09, COUL.blanc, x, y + .5, .02), S(.09, COUL.blanc, x, y + .39, .02)])],
    16: () => [0, 1, 2, 3, 4, 5, 6, 7, 8].map(k => rot(S(.15, '#5f8f3f', Math.sin(k * .55 - 2.2) * .5, y + .02, Math.cos(k * .55 - 2.2) * .44, .5, .3, 1.1), 0, k * .55 - .6, 0)),
    17: () => [R(1.02, .26, .92, c, 0, y - .06, -.02, .12), S(.1, c, .5, y, -.3), rot(R(.12, .36, .06, c, .56, y - .4, -.32, .03), 0, 0, .3)],
    18: () => [-1, 1].flatMap(s => [rot(K(.13, .5, '#efe3c6', s * .4, y - .02, 0, 8), 0, 0, -s * .5)]),
    19: () => [C(.74, .74, .05, c, 0, y + .02, 0, 24), K(.44, 1.05, c, 0, y + .04, 0, 18), S(.09, COUL.jaune, .1, y + .5, .3, 1, 1, 1, 'e'), S(.06, COUL.jaune, -.12, y + .28, .36, 1, 1, 1, 'e')]
  };
  return F[i] ? F[i]() : [];
}
function enMain(i) {
  const F = {
    1: () => [C(.05, .05, .24, '#5b3a22', 0, -.12, 0, 8), R(.36, .07, .1, COUL.or, 0, .1, 0, .03), B(.12, .95, .035, '#d7dee4', 0, .16, 0, 'm')],
    2: () => [C(.045, .06, 1.7, '#6b4527', 0, -.7, 0, 8), S(.13, COUL.turquoise, 0, 1.08, 0, 1, 1, 1, 'e')],
    3: () => [C(.36, .33, .05, '#c9ced4', 0, .1, .1, 20, 'm'), S(.17, '#c9824b', -.05, .28, .08, 1.2, .8, 1), S(.07, '#5f8f3f', .16, .2, .16)],
    4: () => [C(.035, .035, 1.5, '#b98a52', 0, -.75, 0, 8), R(.46, .3, .16, '#e0c070', 0, -1.02, 0, .05)],
    5: () => [T(.12, .02, '#2a2730', 0, -.06, 0), C(.13, .15, .3, '#ffd98a', 0, -.46, 0, 8, 'e'), C(.16, .1, .08, '#2a2730', 0, -.17, 0, 8), C(.17, .17, .05, '#2a2730', 0, -.5, 0, 8), L('#ffb45a', .7, 6, 0, -.3, .2)],
    6: () => [C(.025, .025, 1.1, '#2a2730', 0, -.1, 0, 6), K(.7, .36, COUL.bleu, 0, .85, 0, 10)],
    7: () => [C(.05, .04, .3, '#2a2730', 0, -.08, 0, 8), S(.1, '#8b9097', 0, .28, 0)],
    8: () => [R(.62, .44, .2, '#7a4b2b', 0, -.62, 0, .05), T(.12, .025, '#3b2417', 0, -.16, 0, 0, 0, Math.PI)],
    9: () => [C(.12, .1, .2, COUL.blanc, 0, 0, .08, 14), T(.07, .02, COUL.blanc, .14, .1, .08)],
    10: () => [K(.16, .36, '#5f8f3f', 0, -.1, .06, 8), ...[[-.1, .3, .1], [.1, .32, .05], [0, .38, .16], [0, .3, -.03]].map((p, k) => S(.1, [COUL.rose, COUL.jaune, COUL.rouge, COUL.violet][k], ...p))],
    11: () => [B(.09, .5, .05, '#aab3bd', 0, -.05, .05, 'm'), T(.1, .04, '#aab3bd', 0, .52, .05)],
    12: () => [R(.18, .34, .04, '#1d1b22', 0, 0, .1, .02), B(.14, .26, .01, '#8fd3ff', 0, .04, .125, 'e')],
    13: () => [rot(C(.07, .07, .5, '#ecdcb4', 0, -.05, .08, 10), 0, 0, 1.3), T(.075, .02, COUL.rouge, .02, .17, .08, 0, 1.4)]
  };
  return F[i] ? F[i]() : [];
}
function quadrupede(e, c) {
  const D = { chien: [.95, .5, .5, '#b07a45', .32, .5], chat: [.8, .42, .4, '#8a6a58', .26, .46], cochon: [1.1, .72, .7, '#eda3a5', .22, .58], cheval: [1.5, .8, .64, '#8a5a34', .82, .54], vache: [1.55, .95, .8, '#f0ebe0', .48, .64], rat: [.66, .36, .38, '#8b8580', .12, .4], loup: [1.2, .62, .54, '#5a5f6b', .44, .58], ours: [1.5, 1.05, .94, '#5b3d28', .36, .74], dinosaure: [1.7, .95, .86, '#5fa05a', .56, .78], dragon: [1.8, 1, .9, '#a83232', .52, .82] }[e], [w, h, d, c0, j, t] = D, k = c || c0;
  const f = new THREE.Color(k).multiplyScalar(.72).getStyle(), g = [R(d, h, w, k, 0, j, 0, .22)], tete = [];
  for (const x of [-1, 1]) for (const z of [-1, 1]) g.push(C(.1 + d * .06, .09 + d * .05, j + .12, f, x * d * .32, 0, z * w * .34, 8));
  const hy = j + h * .78, hz = w * .5;
  tete.push(R(t, t * .92, t * .95, k, 0, 0, 0, .16), R(t * .56, t * .44, t * .5, e === 'cochon' ? '#f3b9ba' : k, 0, t * .06, t * .56, .1));
  if (e === 'cochon') tete.push(C(.12, .12, .05, '#d9868a', 0, t * .14, t * .8, 12)), rot(tete[2], Math.PI / 2);
  else tete.push(S(.06, '#1d1310', 0, t * .4, t * .8));
  for (const s of [-1, 1]) { tete.push(S(.085, '#fff', s * t * .22, t * .66, t * .46), S(.045, '#1d1310', s * t * .22, t * .66, t * .46 + .05)); if (e === 'dragon' || e === 'vache') tete.push(rot(K(.07, .26, '#efe3c6', s * t * .34, t * .86, 0, 8), 0, 0, -s * .5)); if (e !== 'dinosaure') tete.push(rot(K(.11, .24, f, s * t * .36, t * .8, -.04, 6), 0, 0, -s * .25)); }
  const T2 = G3(tete); T2.position.set(0, hy, hz + t * .18); if (e === 'cheval' || e === 'dinosaure' || e === 'dragon') { g.push(rot(R(.34, .9, .42, k, 0, j + h * .5, w * .44, .14), .35)); T2.position.set(0, hy + .55, hz + .42); }
  g.push(rot(C(.05, .08, w * .5, f, 0, j + h * .3, -w * .62, 8), -.9)); if (e === 'dinosaure' || e === 'dragon') { g.push(rot(K(.3, 1.3, k, 0, j - .1, -w * .72, 10), -1.9)); for (let i = 0; i < 5; i++) g.push(K(.12, .3, e === 'dragon' ? COUL.jaune : COUL.orange, 0, j + h - .02, w * .36 - i * .32, 4)); }
  if (e === 'dragon') for (const s of [-1, 1]) g.push(rot(S(.95, '#7d2136', s * 1.05, j + h * 1.25, -.1, 1, .05, .55), .1, s * .3, s * .6), rot(S(.6, '#c4524a', s * .95, j + h * 1.12, .12, 1, .05, .4), .1, s * .3, s * .6));
  if (e === 'vache') g.push(S(.3, '#3a2c28', .2, j + h * .8, .1, 1, .8, 1.2), S(.26, '#3a2c28', -.26, j + h * .6, -.4, 1, 1, 1));
  return [g, T2];
}
function figurine(l) { SANS = 1; try { return figurine1(l); } finally { SANS = 0; } }
function figurine1(l) {
  const a = Array.from({ length: 12 }, (_, i) => l?.[i] | 0), esp = ESPE[a[11]] || 'humain', racine = new THREE.Group(), corps = new THREE.Group(); racine.add(corps);
  const f = { g: racine, corps, l: a, esp, hum: 'neutre', anim: 'idle', t0: 0, ph: (a[1] * 7 + a[3] * 3 + a[0]) % 6, h: 2.45 };
  if (ESPE.indexOf(esp) >= 6 && esp !== 'poule') { const [c, t] = quadrupede(esp, a[3] ? COUL[COULN[a[3] - 1]] : 0); corps.add(fuse(G3(c))); f.tete = pli(fuse(t.clone()), 0); f.tete.position.copy(t.position); f.tete.children[0].position.set(0, 0, 0); corps.add(f.tete); f.bete = 1; f.h = t.position.y + .9; return f; }
  if (esp === 'poule') { corps.add(fuse(G3(S(.4, COUL.blanc, 0, .62, 0, .9, .95, 1.15), S(.24, COUL.blanc, 0, 1.08, .26), rot(K(.08, .2, COUL.orange, 0, 1, .5, 6), Math.PI / 2), S(.09, COUL.rouge, 0, 1.33, .28), S(.06, COUL.rouge, 0, .93, .46), rot(K(.2, .4, COUL.blanc, 0, .7, -.46, 6), -1), S(.04, '#1d1310', -.13, 1.13, .44), S(.04, '#1d1310', .13, 1.13, .44), C(.03, .03, .26, COUL.orange, -.12, 0, 0, 6), C(.03, .03, .26, COUL.orange, .12, 0, 0, 6)))); f.bete = 1; f.h = 1.6; return f; }
  if (esp === 'fantôme') { const m = '#eef4f5'; corps.add(fuse(G3(R(.98, 1.5, .84, m, 0, .5, 0, .42), ...[-.32, 0, .32].map(x => K(.2, .4, m, x, .2, 0, 8)), rot(R(.2, .6, .22, m, -.6, 1, .1, .1), 0, 0, -.9), rot(R(.2, .6, .22, m, .6, 1, .1, .1), 0, 0, .9), S(.1, '#1d1310', -.18, 1.5, .4, 1, 1.5, .4), S(.1, '#1d1310', .18, 1.5, .4, 1, 1.5, .4), S(.12, '#1d1310', 0, 1.18, .42, 1, 1.2, .3)))); corps.children[0].children.forEach(o => { o.material = o.material.clone(); o.material.transparent = true; o.material.opacity = .86; }); f.flotte = 1; f.h = 2.3; return f; }
  const mon = esp === 'monstre', rob = esp === 'robot', sq = esp === 'squelette', peau = rob ? '#9fb0bd' : sq ? '#efe9d8' : mon && a[0] < 6 ? PEAU[6] : PEAU[a[0]] || PEAU[1], ch = CHEV[a[2]] || CHEV[0];
  const haut = rob ? '#7f919f' : COUL[COULN[a[3]]] || COUL.bleu, bas = COUL[COULN[a[4]]] || COUL.nuit, ten = TENU[a[5]] || 'simple', L2 = [1, 1.2, .86, .96][a[9]] || 1, om = new THREE.Color(haut).multiplyScalar(.78).getStyle();
  const jupe = ten === 'robe' || ten === 'toge', plein = ten === 'combinaison', cj = plein ? haut : ten === 'armure' ? '#8b95a0' : ten === 'peau' || ten === 'toge' ? peau : bas;
  const jambe = s => pli(fuse(G3(R(.3, .56, .32, cj, 0, -.56, 0, .09), R(.33, .17, .5, ten === 'polo' ? '#8a5a34' : ten === 'peau' ? peau : '#2c2220', 0, -.66, .07, .07), ten === 'polo' ? R(.31, .12, .34, '#f4f0e6', 0, -.5, 0, .05) : null)), .66);
  f.jg = jambe(-1); f.jd = jambe(1); f.jg.position.x = -.2 * L2; f.jd.position.x = .2 * L2;
  const w = .92 * L2, tp = [jupe ? C(.36 * L2, .62 * L2, 1.12, haut, 0, .16, 0, 18) : null, R(w, .84, .56 * (L2 > 1 ? 1.2 : 1), ten === 'peau' ? '#9a6b3c' : haut, 0, .6, 0, .2)];
  if (ten === 'costume') tp.push(B(.3, .5, .03, COUL.blanc, 0, .9, .27), B(.11, .46, .04, COUL.rouge, 0, .86, .285), rot(B(.14, .56, .04, om, -.16, .84, .275), 0, 0, -.22), rot(B(.14, .56, .04, om, .16, .84, .275), 0, 0, .22));
  if (ten === 'armure') tp.push(R(w * 1.06, .5, .64, COUL.acier, 0, .92, 0, .2, 'm'), S(.24, COUL.acier, -.52 * L2, 1.32, 0, 1, .8, 1, 'm'), S(.24, COUL.acier, .52 * L2, 1.32, 0, 1, .8, 1, 'm'), R(w * 1.04, .12, .6, '#5b3a22', 0, .72, 0, .04), R(.18, .16, .05, COUL.or, 0, .7, .3, .03, 'm'));
  if (ten === 'tablier') tp.push(R(.66, .84, .05, COUL.blanc, 0, .5, .3, .02), R(.34, .2, .04, '#d9d3c6', 0, .66, .335, .02));
  if (ten === 'uniforme') tp.push(R(w * 1.03, .11, .6, '#1c1a20', 0, .72, 0, .04), B(.12, .1, .03, COUL.or, 0, .73, .3), ...[.92, 1.08, 1.24].map(y => S(.035, COUL.or, 0, y, .29)), R(.26, .08, .34, COUL.or, -.42 * L2, 1.4, 0, .03), R(.26, .08, .34, COUL.or, .42 * L2, 1.4, 0, .03));
  if (ten === 'toge') tp.push(rot(R(.26, 1.2, .66, om, 0, .5, 0, .1), 0, 0, .62));
  if (ten === 'haillons') tp.push(B(.2, .2, .03, '#a08a62', -.2, .8, .275), rot(B(.18, .16, .03, '#6b5a40', .2, 1.08, .275), 0, 0, .3), ...[-.3, -.1, .12, .32].map(x => K(.12, .24, haut, x, .42, .16, 4)));
  if (ten === 'cape') tp.push(R(1.02 * L2, 1.24, .1, COUL.rouge, 0, .28, -.36, .05), R(1 * L2, .16, .6, COUL.rouge, 0, 1.32, -.02, .07), S(.07, COUL.or, 0, 1.38, .3));
  if (ten === 'peau') tp.push(rot(R(.2, .98, .62, '#7a5230', 0, .5, 0, .08), 0, 0, .5), S(.05, '#3b2417', -.24, .8, .27), S(.06, '#3b2417', .2, .74, .27), S(.05, '#3b2417', .06, 1.16, .27));
  if (ten === 'polo') tp.push(R(.42, .1, .3, om, 0, 1.36, .16, .04), B(.05, .24, .03, COUL.blanc, 0, 1.12, .275), R(w * 1.02, .1, .6, '#40271a', 0, .62, 0, .04), R(.46, .24, .16, COUL.orange, 0, .58, .34, .08), B(.3, .02, .02, '#2a1a14', 0, .7, .425));
  if (rob) tp.push(R(.5, .34, .04, '#26323b', 0, .92, .28, .03), S(.05, COUL.rouge, -.12, 1.1, .31, 1, 1, .6, 'e'), S(.05, COUL.vert, .06, 1.1, .31, 1, 1, .6, 'e'));
  if (sq) for (let i = 0; i < 3; i++) tp.push(R(.6, .06, .03, peau, 0, .82 + i * .16, .28, .02));
  f.torse = fuse(G3(tp));
  const manche = ten === 'peau' || ten === 'toge' ? peau : ten === 'armure' ? COUL.acier : haut, bras = s => { const p = pli(fuse(G3(R(.24, .46, .26, manche, 0, -.44, 0, .1), ten === 'polo' || ten === 'simple' ? R(.2, .3, .22, peau, 0, -.6, 0, .08) : null, S(.15, rob ? '#5d6b76' : peau, 0, -.62, .02))), 1.32); p.position.x = s * (w / 2 + .1); return p; };
  f.bg = bras(-1); f.bd = bras(1);
  if (a[10]) { const o = fuse(G3(enMain(a[10]))); o.position.set(0, -.62, .12); o.rotation.x = a[10] === 8 || a[10] === 5 ? 0 : .5; f.bd.children[0].add(o); f.tient = a[10]; }
  const cache = !!a[6] && ![6, 13, 15, 16, 18].includes(a[6]), tt = [R(.94, .88, .82, peau, 0, 0, 0, .3)];
  if (!rob && !sq) tt.push(S(.095, new THREE.Color(peau).multiplyScalar(.93).getStyle(), 0, .36, .45, 1, .9, 1), S(.13, peau, -.49, .4, -.02, .6, 1, .8), S(.13, peau, .49, .4, -.02, .6, 1, .8));
  if (rob) tt.push(C(.04, .04, .2, '#5d6b76', 0, .86, 0, 6), S(.09, COUL.rouge, 0, 1.12, 0, 1, 1, 1, 'e'), R(.12, .2, .2, '#5d6b76', -.5, .3, 0, .05), R(.12, .2, .2, '#5d6b76', .5, .3, 0, .05));
  else if (!sq && a[6] !== 14 && a[6] !== 8) tt.push(...coiffe(a[1], ch, cache));
  if (mon) tt.push(rot(K(.13, .44, '#efe3c6', -.36, .78, .02, 8), 0, 0, .4), rot(K(.13, .44, '#efe3c6', .36, .78, .02, 8), 0, 0, -.4), K(.05, .14, '#fff', -.15, .16, .42, 5), K(.05, .14, '#fff', .15, .16, .42, 5));
  const po = a[7]; if (po === 1) tt.push(rot(S(.17, ch, -.13, .255, .45, 1.25, .52, .55), 0, 0, .26), rot(S(.17, ch, .13, .255, .45, 1.25, .52, .55), 0, 0, -.26));
  if (po === 2 || po === 4) tt.push(R(.92, .34, .72, ch, 0, -.1, .1, .15), rot(S(.16, ch, -.13, .25, .45, 1.2, .45, .5), 0, 0, .2), rot(S(.16, ch, .13, .25, .45, 1.2, .45, .5), 0, 0, -.2)); if (po === 4) tt.push(rot(K(.36, .9, ch, 0, -.78, .3, 10), Math.PI)); if (po === 3) tt.push(rot(K(.14, .3, ch, 0, -.2, .36, 8), Math.PI));
  tt.push(...chapeau(a[6], COUL[COULN[a[3]]] === COUL.blanc ? COUL.bleu : om));
  f.tete = pli(fuse(G3(tt)), 1.46); f.peau = peau; f.lun = a[8];
  f.vis = new THREE.Mesh(ge('p.78', () => new THREE.PlaneGeometry(.8, .8)), new THREE.MeshBasicMaterial({ map: visage(peau, 'neutre', a[8]), transparent: true })); f.vis.position.set(0, .44, .417); f.vis.userData.jeter = true; f.vis.userData.gardeTex = true; f.tete.add(f.vis);
  if (sq || rob) f.vis.material.map = visage(peau, 'neutre', 0);
  corps.add(f.jg, f.jd, f.torse, f.bg, f.bd, f.tete); const e = esp === 'enfant' ? .72 : mon ? 1.28 : a[9] === 3 ? .8 : a[9] === 2 ? 1.05 : 1; corps.scale.setScalar(e); f.h = 2.5 * e + (a[6] === 3 || a[6] === 19 ? .7 * e : 0); f.e = e;
  return f;
}
function humeur(f, h, clin) { if (!f.vis) return; const k = h + (clin ? 1 : 0); if (f.vk === k) return; f.vk = k; f.vis.material.map = visage(f.peau, h, f.lun, clin); f.vis.material.needsUpdate = true; }
// Les gestes : appelé à chaque image avec le temps en secondes
function bouge(f, t) {
  const p = t + f.ph, a = f.anim, u = t - f.t0, c = f.corps, sn = Math.sin; c.position.set(0, 0, 0); c.rotation.set(0, 0, 0);
  if (f.bete || f.flotte) { c.position.y = f.flotte ? .25 + sn(p * 1.7) * .1 : a === 'marche' ? Math.abs(sn(p * 9)) * .08 : 0; if (f.tete) f.tete.rotation.set(sn(p * 1.3) * .08, sn(p * .7) * .22, 0); if (a === 'saut' && u < .6) c.position.y += sn(u / .6 * Math.PI) * .8; return; }
  let bg = [sn(p * 1.6) * .05, 0, -.1], bd = [-sn(p * 1.6) * .05 - (f.tient && f.tient !== 8 ? .7 : 0), 0, .1], jg = 0, jd = 0, tx = sn(p * 1.1) * .03, ty = sn(p * .53) * .16, tz = 0, h = f.hum;
  c.position.y = Math.abs(sn(p * 1.6)) * .018;
  if (a === 'marche') { const s = sn(p * 9.5); jg = s * .7; jd = -s * .7; bg[0] = -s * .6; bd[0] = s * .6 - (f.tient ? .4 : 0); c.position.y = Math.abs(sn(p * 9.5)) * .09; c.rotation.z = s * .05; ty = 0; }
  else if (a === 'saut') { const k = Math.min(1, u / .65); c.position.y = sn(k * Math.PI) * 1.1; bg = [0, 0, -2.2]; bd = [0, 0, 2.2]; jg = -.4 * sn(k * Math.PI); jd = .4 * sn(k * Math.PI); h = 'content'; if (k >= 1) f.anim = 'idle'; }
  else if (a === 'joie') { const s = sn(p * 9); bg = [0, 0, -2.6 + s * .25]; bd = [0, 0, 2.6 - s * .25]; c.position.y = Math.abs(sn(p * 6)) * .28; h = 'content'; ty = 0; }
  else if (a === 'danse') { const s = sn(p * 7), q = sn(p * 3.5); bg = [-.6 + s * .5, 0, -1.2 - s * .8]; bd = [-.6 - s * .5, 0, 1.2 - s * .8]; c.rotation.z = q * .16; c.rotation.y = sn(p * 1.75) * .7; c.position.y = Math.abs(s) * .12; jg = s * .3; jd = -s * .3; h = 'content'; }
  else if (a === 'chute') { const k = Math.min(1, u / .5), e = k < 1 ? k * k : 1 + sn(Math.min(1, (u - .5) / .3) * Math.PI) * -.06; c.rotation.x = -e * 1.5; c.position.y = .38 * k + sn(k * Math.PI) * .5; c.position.z = -k * .3; bg = [0, 0, -2.4 * k]; bd = [0, 0, 2.4 * k]; jg = -.5 * k; jd = -.2 * k; h = u > 1.5 ? 'triste' : 'peur'; ty = 0; }
  else if (a === 'peur') { const s = sn(p * 38) * .02; bg = [-2.5, 0, .35]; bd = [-2.5, 0, -.35]; c.position.x = s; h = 'peur'; ty = sn(p * 5) * .2; }
  else if (a === 'salut') { bd = [0, 0, 2.5 + sn(p * 9) * .35]; h = h === 'neutre' ? 'content' : h; }
  else if (a === 'fier') { bg = [0, 0, -.75]; bd = [0, 0, .75]; f.bg.children[0].rotation.z = 0; h = 'malin'; tx = -.12; }
  else if (a === 'parle') { tx = sn(p * 7) * .07; ty = sn(p * 2.2) * .12; bd = [-.9 + sn(p * 4) * .3, 0, .35]; bg = [-.3 + sn(p * 3.1) * .2, 0, -.2]; }
  else if (a === 'rire') { tx = -.3 + Math.abs(sn(p * 10)) * .16; c.position.y = Math.abs(sn(p * 10)) * .06; bg = [-1, 0, .5]; bd = [-1, 0, -.5]; h = 'content'; ty = 0; }
  else if (a === 'pose') { bg = [0, 0, -.12]; bd = [0, 0, 2.6]; h = 'content'; ty = 0; tz = .12; }
  else if (a === 'assis') { jg = jd = -1.45; c.position.y = -.3; ty = sn(p * .53) * .25; }
  if (f.ctx) { bg = f.ctx.bg || bg; bd = f.ctx.bd || bd; }
  f.jg.rotation.x = jg; f.jd.rotation.x = jd; f.bg.rotation.set(...bg); f.bd.rotation.set(...bd); f.tete.rotation.set(tx, ty, tz);
  humeur(f, h, (p % 4.3) < .13 && h !== 'peur');
}

/* ---------- objets ---------- */
const TETES = []; // la tête des joueurs, accrochée un peu partout
const tete = i => TETES[i % (TETES.length || 1)] || toile(8, 8, c => { c.fillStyle = '#9a8f78'; c.fillRect(0, 0, 8, 8); }, 'vide').image;
const portrait = (w, h, x, y, z, or = COUL.or, i = 0) => { const t = new THREE.CanvasTexture(tete(i)); t.encoding = THREE.sRGBEncoding; const p = plan(w * .84, h * .84, t, x, y + h * .08, z + .045); return [R(w, h, .08, or, x, y, z, .03, 'm'), p]; };
const fenetres = (w, h, nx, ny, mur, vit, k, al = .5) => toile(512, Math.round(512 * h / w), (c, W, H) => { const r = alea(k); c.fillStyle = mur; c.fillRect(0, 0, W, H); for (let i = 0; i < 260; i++) { c.fillStyle = r() > .5 ? '#ffffff0a' : '#0000000c'; c.fillRect(r() * W, r() * H, 20 + r() * 60, 4 + r() * 10); } const a = W / nx, b = H / ny; for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const x = i * a + a * .24, y = j * b + b * .2, u = a * .52, v = b * .6; c.fillStyle = '#00000030'; c.fillRect(x - 5, y - 4, u + 12, v + 12); c.fillStyle = '#efe9dc'; c.fillRect(x - 6, y - 6, u + 12, v + 12); const on = r() < al; c.fillStyle = on ? vit : '#34506b'; c.fillRect(x, y, u, v); if (on && r() > .5) { c.fillStyle = '#00000022'; c.fillRect(x, y, u, v * .34); } c.fillStyle = '#efe9dc'; c.fillRect(x + u / 2 - 2, y, 4, v); c.fillRect(x, y + v * .45, u, 4); if (r() > .6) { c.fillStyle = ['#c14d2c', '#43924f', '#e8759f'][r() * 3 | 0]; c.fillRect(x - 4, y + v - 6, u + 8, 10); } } }, 'f' + [w, h, nx, ny, mur, vit, k, al]);
const rayures = (a, b, n = 8) => toile(256, 64, (c, W, H) => { for (let i = 0; i < n; i++) { c.fillStyle = i % 2 ? a : b; c.fillRect(i * W / n, 0, W / n + 1, H); } }, 'ray' + a + b + n);
function rideau(w, h, c, n = 9, amp = .07) { const g = new THREE.PlaneGeometry(w, h, n * 8, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin((p.getX(i) / w + .5) * n * Math.PI * 2) * amp * (p.getY(i) < 0 ? 1.15 : .75)); g.computeVertexNormals(); const m = new THREE.Mesh(g, mat(c, 'd')); m.castShadow = m.receiveShadow = true; m.userData.libre = true; m.userData.jeterGeo = true; return m; }
const flamme = (x, y, z, s = 1) => { const g = G3(K(.2 * s, .56 * s, '#ff8a2b', 0, 0, 0, 7, 'e'), K(.12 * s, .36 * s, '#ffe27a', 0, .02 * s, .06 * s, 7, 'e')); g.position.set(x, y, z); g.userData = { libre: true, feu: 1 }; return g; };
const livres = (w, h, d, r) => { const o = []; let x = -w / 2; while (x < w / 2 - .06) { const e = .06 + r() * .08, t = h * (.62 + r() * .34); o.push([e, t, x + e / 2, [COUL.bordeaux, COUL.nuit, COUL.kaki, COUL.marron, COUL.turquoise, COUL.beige][r() * 6 | 0]]); x += e + .008; } return o; };

function cabine(o = {}) { // la machine : une vieille cabine photo de gare
  const g = new THREE.Group(), blanc = '#f3ede0', or = '#ef5f28', p = [];
  p.push(R(3.7, .16, 1.9, '#3a2c28', 0, 0, 0, .05), R(3.6, .5, 1.8, blanc, 0, 3.24, 0, .14), R(.2, 3.3, 1.8, blanc, -1.7, .1, 0, .06), R(1.86, 3.3, 1.8, blanc, .87, .1, 0, .06), B(1.6, 3.1, .08, '#5c8f98', -.84, .16, -.82), B(1.6, .08, 1.6, '#6a5a52', -.84, .14, 0));
  p.push(R(3.64, .16, 1.84, or, 0, 3.06, 0, .05), R(1.84, .1, 1.84, or, .87, .42, 0, .04), R(1.84, .06, 1.84, '#f4bf2c', .87, .56, 0, .03));
  p.push(C(.05, .05, 1.62, '#c9ced4', 0, 0, 0, 10, 'm')); const tr = p[p.length - 1]; tr.rotation.z = Math.PI / 2; tr.position.set(-.84, 3, .82);
  for (const x of [-1.2, -.48]) p.push(C(.05, .05, .62, '#aab3bd', x, .16, -.1, 10, 'm'), C(.28, .28, .1, '#2a2730', x, .76, -.1, 18));
  p.push(R(.72, .96, .06, '#aab3bd', .5, 1.86, .9, .03, 'm'), B(.6, .82, .02, '#cfe6ee', .5, 1.93, .93, 'l'));
  p.push(R(.36, .56, .1, '#2a2730', 1.38, .92, .9, .04), B(.22, .4, .03, '#0f0d12', 1.38, 1, .945), S(.045, COUL.vert, 1.38, 1.58, .93, 1, 1, .6, 'e'), R(.4, .22, .06, '#e8e0d0', .5, 1.2, .91, .03), B(.2, .03, .02, '#2a2730', .5, 1.32, .945));
  g.add(fuse(G3(p)));
  const enseigne = ecrire('PHOTOS', 3.1, .4, { bg: '#fff6da', c: or, feu: 1, k: .92, x: 0, y: 3.29, z: .912 }); g.add(enseigne);
  const bandes = toile(256, 300, (c, W, H) => { c.fillStyle = '#efe7d6'; c.fillRect(0, 0, W, H); for (let i = 0; i < 2; i++) { c.save(); c.translate(26 + i * 118, 16 + i * 8); c.rotate(i ? .05 : -.04); c.fillStyle = '#fff'; c.shadowColor = '#0005'; c.shadowBlur = 8; c.fillRect(0, 0, 82, 262); c.shadowBlur = 0; for (let k = 0; k < 4; k++) { c.fillStyle = ['#5c8f98', '#c9a27a', '#8a6f8f', '#7c8f5c'][(k + i) % 4]; c.fillRect(7, 7 + k * 63, 68, 57); const q = TETES[(k + i) % (TETES.length || 1)]; if (q) c.drawImage(q, q.width * .1, 0, q.width * .8, q.height * .67, 7 + (k === 2 ? 18 : 0), 7 + k * 63, 68 - (k === 2 ? 18 : 0), 57); else { c.fillStyle = '#ecbd95'; c.beginPath(); c.arc(41, 36 + k * 63, 15, 0, 7); c.fill(); c.fillStyle = '#4b2e1d'; c.fillRect(27, 20 + k * 63, 28, 9); } } c.restore(); } });
  g.add(plan(.72, .86, bandes, 1.38, 1.76, .906));
  const r = rideau(1.56, 2.1, or, 8, .055); r.position.set(-.84, 1.95, .84); g.add(r); g.userData.rideau = r;
  g.add(L('#ffd9a0', .9, 5, -.84, 2.5, .2)); if (o.pieds) { // des jambes sous le rideau
    g.userData.pieds = o.pieds.map(([x, bas, ch, sock, z], i) => { const j = G3(...[-.13, .13].map(d => { const q = fuse(G3(R(.2, .56, .22, bas, 0, 0, 0, .07), sock ? R(.21, .15, .23, '#f4f0e6', 0, 0, 0, .05) : null, R(.24, .13, .42, ch, 0, -.1, .08, .06))); q.position.set(d, .3, 0); return q; })); j.position.set(x, 0, z ?? .45); g.add(j); return j; });
  }
  return g;
}

const OBJ = {
  /* nature */
  sapin: () => [C(.16, .22, .6, '#5b3a22', 0, 0, 0, 8), K(.66, 2.5, '#1f4a30', 0, .5, 0, 8, 't'), ...[[1.2, 1, 10, 0], [1.05, 1.42, 10, 1], [.88, 1.85, 9, 2], [.68, 2.3, 8, 1], [.46, 2.72, 7, 2], [.28, 3.05, 6, 1]].map(([a, y, n, k]) => branches(a, y, n, ['#2f6b45', '#397a50', '#458b5e'][k])), K(.08, .5, '#458b5e', 0, 2.95, 0, 6)],
  arbre: () => [C(.17, .27, 1.5, '#6b4527', 0, 0, 0, 8), feuil(1, '#5f9a48', 0, 2.3, 0, 1.15, 1, 1, 32), feuil(.7, '#72ad54', .7, 1.95, .3, 1, .9, 1, 24), feuil(.7, '#528a3f', -.7, 2, .1, 1, .9, 1, 24)].flat(),
  arbremort: () => [C(.12, .3, 2.2, '#4d3f3a', 0, 0, 0, 7, 'f'), rot(C(.04, .1, 1.3, '#4d3f3a', .45, 1.7, 0, 6), 0, 0, -.8), rot(C(.04, .09, 1.1, '#4d3f3a', -.4, 1.5, .1, 6), .2, 0, .9), rot(C(.03, .06, .7, '#4d3f3a', .9, 2.5, 0, 5), 0, 0, .3), rot(C(.03, .07, .9, '#4d3f3a', -.05, 2.1, -.1, 5), -.4, 0, .15)],
  buisson: () => [feuil(.5, '#5f9a48', 0, .36, 0, 1.2, .85, 1, 22, .56), feuil(.36, '#72ad54', .5, .28, .12, 1, .9, 1, 16, .6), feuil(.34, '#528a3f', -.5, .26, .1, 1, .9, 1, 16, .6)].flat(),
  rocher: () => [I(.7, '#8b867d', 0, .4, 0, 1.2, .8, 1), I(.4, '#7a756d', .7, .22, .3), I(.28, '#9b968c', -.65, .16, .35)],
  champignon: () => [C(.16, .22, .7, '#f0e6d2', 0, 0, 0, 10), S(.55, COUL.rouge, 0, .72, 0, 1, .7, 1), ...[[.2, 1.02, .28], [-.25, .98, .25], [0, 1.1, -.1], [.38, .85, -.05]].map(p => S(.09, COUL.blanc, ...p)), C(.08, .1, .3, '#f0e6d2', .6, 0, .25, 8), S(.22, COUL.orange, .6, .32, .25, 1, .7, 1)],
  cactus: () => [C(.24, .26, 1.9, '#4f8a4b', 0, 0, 0, 10), S(.24, '#4f8a4b', 0, 1.9, 0), rot(C(.14, .14, .5, '#4f8a4b', .4, .8, 0, 8), 0, 0, 1.57), C(.14, .14, .6, '#4f8a4b', .62, 1.02, 0, 8), S(.14, '#4f8a4b', .62, 1.62, 0), rot(C(.13, .13, .5, '#4f8a4b', -.4, 1.1, 0, 8), 0, 0, 1.57), C(.13, .13, .4, '#4f8a4b', -.6, 1.32, 0, 8), S(.13, '#4f8a4b', -.6, 1.72, 0), S(.09, COUL.rose, 0, 2.14, 0)],
  palmier: () => [...[0, 1, 2, 3, 4].map(k => rot(C(.13, .17, .66, k % 2 ? '#a87b4a' : '#9a6e40', .06 * k * k * .7, k * .58, 0, 8), 0, 0, -.05 * k)), ...palmes(9, 2.92, k => [1.9 + k % 3 * .16, .8, ['#57a35a', '#4b9150', '#6bb060'][k % 3], .62 - k % 3 * .22, 1.7], .66), S(.14, '#6b4527', .6, 2.78, .16), S(.14, '#6b4527', .82, 2.76, -.1)],
  fougere: () => palmes(9, .02, k => [1.15 + k % 3 * .14, .46, ['#4b9150', '#3d7a45', '#5da35c'][k % 3], 1.25 - k % 3 * .22, 1.75]),
  oeuf: () => [S(.5, '#efe0b9', 0, .56, 0, 1, 1.25, 1), S(.12, '#7fae5e', .3, .8, .36, 1, 1, .4), S(.1, '#7fae5e', -.26, .5, .42, 1, 1, .4), S(.09, '#7fae5e', .05, 1.02, .34, 1, 1, .5), T(.52, .12, '#8a6a3c', 0, .1, 0, Math.PI / 2), T(.6, .1, '#a07c48', 0, .06, 0, Math.PI / 2)],
  os: () => [0, 1, 2, 3].map(k => { const t = T(.95 - k * .12, .09, '#efe6d0', 0, .1, -k * .55, 0, 0, Math.PI); return t; }).concat(rot(C(.1, .1, 2.3, '#e3d8bd', 0, -.15, -.8, 8), Math.PI / 2), I(.42, '#efe6d0', .3, .34, 1, 1, .8, 1.2, 'l', 2), S(.1, '#1d1310', .16, .42, 1.42), S(.1, '#1d1310', .46, .42, 1.42)),
  statue: () => [B(1.1, .5, 1.1, '#8f8a80'), B(.86, .16, .86, '#a39d92', 0, .5, 0), R(.7, .9, .46, '#b3ada1', 0, .9, 0, .16), S(.32, '#b3ada1', 0, 2.1, 0), rot(R(.18, .8, .2, '#b3ada1', .52, 1.4, 0, .07), 0, 0, 2.6), R(.18, .7, .2, '#b3ada1', -.46, 1, 0, .07), R(.62, .4, .44, '#a39d92', 0, .62, 0, .08)],
  /* ville */
  immeuble: (r, v = 0) => { const h = [6.4, 5.2, 7][v % 3], m = ['#c98b63', '#d8c4a0', '#9fb0b0', '#b8695a'][v % 4]; return [B(3.7, h, 1.5, m), B(3.9, .3, 1.7, '#efe9dc', 0, h, 0), plan(3.7, h - 1.4, fenetres(3.7, h - 1.4, 4, Math.round((h - 1.4) / 1.35), m, '#ffdf9a', 'im' + v), 0, 1.4, .76), B(3.74, .14, 1.6, '#efe9dc', 0, 1.3, 0), R(.95, 1.25, .08, ['#2f5a4a', '#7d2136', '#22315a'][v % 3], -1, 0, .76, .04), B(1.7, .95, .06, '#34506b', .7, .2, .76, 'l'), B(1.8, .1, .1, '#efe9dc', .7, .12, .78)]; },
  vitrine: (r, v = 0, x) => { const c = [COUL.rouge, COUL.turquoise, COUL.bleu][v % 3]; return [B(5, 4.4, 1.5, '#e4d6b8'), B(5.2, .3, 1.7, '#efe9dc', 0, 4.4, 0), B(4.6, 1.9, .08, '#cdeaf0', 0, .5, .76, 'l'), B(4.8, .5, .12, c, 0, 0, .76), ...[-2.3, -.78, .78, 2.3].map(q => B(.12, 2.4, .14, c, q, .1, .78)), B(4.8, .62, .2, c, 0, 2.55, .76), ecrire(x || 'CHEZ RIEN', 4.4, .5, { bg: null, c: '#fff6da', x: 0, y: 2.6, z: .87, k: .86 }), rot(plan(4.9, 1, rayures(c, '#fff6da', 14), 0, 1.98, 1.22, { d: 1 }), -1.12), ...[-1.5, 0, 1.5].map((q, i) => R(.5, .5 + i * .1, .3, [COUL.jaune, COUL.rose, COUL.orange][i], q, .6, .5, .06))]; },
  lampadaire: () => [C(.14, .2, .3, '#2c3138', 0, 0, 0, 10), C(.06, .08, 3.5, '#2c3138', 0, .2, 0, 10), rot(C(.05, .05, .9, '#2c3138', .38, 3.35, 0, 8), 0, 0, -1.2), R(.5, .14, .28, '#2c3138', .84, 3.78, 0, .05), R(.4, .06, .2, '#fff0c0', .84, 3.73, 0, .02, 'e'), L('#ffd08a', .85, 8, .84, 3.5, .3)],
  voiture: (r, v = 0) => { const c = [COUL.rouge, COUL.jaune, COUL.turquoise, COUL.blanc][v % 4]; return [R(3.2, .62, 1.5, c, 0, .32, 0, .2, 'l'), R(1.8, .62, 1.34, c, -.12, .86, 0, .24, 'l'), R(1.86, .4, 1.1, '#31465a', -.12, .94, 0, .1, 'l'), R(1.5, .4, 1.38, '#31465a', -.12, .94, 0, .1, 'l'), ...[-1, 1].flatMap(x => [-1, 1].map(z => { const o = C(.33, .33, .22, '#1c1a20', x * .98, 0, z * .7, 18); o.rotation.x = Math.PI / 2; o.position.y = .33; return o; })), ...[-1, 1].flatMap(x => [-1, 1].map(z => { const o = C(.16, .16, .24, '#c9ced4', x * .98, 0, z * .7, 12, 'm'); o.rotation.x = Math.PI / 2; o.position.y = .33; return o; })), R(.08, .16, .26, '#fff0c0', 1.6, .56, .46, .03, 'e'), R(.08, .16, .26, '#fff0c0', 1.6, .56, -.46, .03, 'e'), R(.08, .14, .26, COUL.rouge, -1.6, .58, .46, .03, 'e'), R(.12, .14, 1.4, '#c9ced4', 1.6, .3, 0, .04), R(.12, .14, 1.4, '#c9ced4', -1.6, .3, 0, .04)]; },
  poubelle: () => [R(.72, 1, .66, '#3f7a52', 0, .1, 0, .08), rot(R(.78, .12, .74, '#356846', 0, 1.1, 0, .05), .08), C(.1, .1, .1, '#1c1a20', -.28, 0, -.2, 10), C(.1, .1, .1, '#1c1a20', .28, 0, -.2, 10), R(.3, .3, .02, COUL.blanc, 0, .5, .34, .02)],
  banc: () => [...[0, 1, 2].map(k => R(1.9, .08, .16, '#a9713f', 0, .48, -.18 + k * .19, .03)), ...[0, 1].map(k => R(1.9, .16, .07, '#a9713f', 0, .72 + k * .22, -.32 - k * .04, .03)), ...[-.75, .75].flatMap(x => [B(.09, .5, .5, '#2c3138', x, 0, 0), rot(B(.09, .6, .08, '#2c3138', x, .46, -.3), -.12)])],
  feu: () => [C(.07, .1, 2.5, '#2c3138', 0, 0, 0, 10), R(.42, 1.14, .34, '#22262c', 0, 2.4, 0, .1), S(.13, COUL.rouge, 0, 3.32, .16, 1, 1, .6, 'e'), S(.13, '#7a5a1a', 0, 2.97, .16, 1, 1, .6), S(.13, '#1f5a34', 0, 2.62, .16, 1, 1, .6)],
  panneau: (r, v, x) => [C(.06, .07, 2, '#8b9097', 0, 0, 0, 8, 'm'), R(1.9, .74, .08, COUL.bleu, 0, 1.6, .04, .06), ecrire(x || 'TOUTES DIRECTIONS', 1.7, .56, { bg: null, c: '#fff', y: 1.69, z: .095, f: 'Figtree, Arial, sans-serif', k: .5 })],
  caddie: () => [...[-.3, .3].flatMap(x => [B(.04, .5, .9, '#c9ced4', x, .56, 0, 'm'), S(.08, '#2a2730', x, .08, .36), S(.08, '#2a2730', x, .08, -.36), B(.04, .5, .04, '#c9ced4', x, .1, -.36, 'm')]), B(.62, .04, .9, '#c9ced4', 0, .54, 0, 'm'), B(.62, .5, .04, '#c9ced4', 0, .56, .44, 'm'), B(.7, .06, .06, COUL.rouge, 0, 1.12, -.52), R(.3, .4, .3, COUL.jaune, -.1, .6, .1, .05), S(.17, COUL.vert, .15, .74, -.1), R(.2, .46, .2, COUL.bleu, .14, .6, .26, .05)],
  distributeur: () => [R(1.3, 2.4, .9, COUL.rouge, 0, .06, 0, .1), B(.82, 1.5, .04, '#fff3d0', -.14, .66, .45, 'e'), ...[0, 1, 2, 3].flatMap(j => [0, 1, 2].map(i => C(.08, .08, .24, [COUL.vert, COUL.orange, COUL.bleu, COUL.violet][(i + j) % 4], -.4 + i * .26, .74 + j * .36, .5, 10))), R(.2, .6, .05, '#2a2730', .46, 1.2, .45, .02), B(.8, .2, .04, '#1c1a20', -.14, .3, .45), L('#ffcf9a', .5, 4, 0, 1.4, 1)],
  abribus: () => [B(3, .1, 1.4, '#2c3138', 0, 2.6, 0), ...[-1.4, 1.4].map(x => B(.1, 2.6, .1, '#2c3138', x, 0, -.6)), B(2.8, 2, .04, '#bfe0ea', 0, .5, -.6, 'v'), R(2, .1, .4, '#a9713f', 0, .5, -.3, .04), B(1, 1.7, .1, '#efe9dc', 1.42, .6, 0), rot(plan(.9, 1.5, toile(8, 8, c => { c.fillStyle = COUL.jaune; c.fillRect(0, 0, 8, 8); }, 'aff'), 1.36, .7, 0), 0, -Math.PI / 2)],
  plante: () => [C(.3, .22, .5, '#c1673a', 0, 0, 0, 14), C(.33, .33, .09, '#d07a4c', 0, .43, 0, 14), C(.27, .27, .03, '#4a3526', 0, .48, 0, 12), ...palmes(11, .46, k => [.86 + k % 4 * .11, .4, ['#4b9150', '#3d7a45', '#5da35c'][k % 3], 1.42 - k % 4 * .17, 1.35])],
  cone: () => [R(.56, .07, .56, '#2a2730', 0, 0, 0, .03), C(.05, .22, .74, COUL.orange, 0, .06, 0, 14), C(.105, .145, .16, COUL.blanc, 0, .36, 0, 14)],
  rayon: r => { const o = [B(2.9, 2.6, .12, '#d5d2c8', 0, 0, -.4), B(.1, 2.6, .8, '#d5d2c8', -1.45, 0, 0), B(.1, 2.6, .8, '#d5d2c8', 1.45, 0, 0)]; for (let j = 0; j < 4; j++) { o.push(B(2.9, .07, .8, '#efece2', 0, .1 + j * .64, 0)); let x = -1.3; while (x < 1.2) { const w = .16 + r() * .2; o.push(R(w, .24 + r() * .24, .3, Object.values(COUL)[r() * 12 | 0], x + w / 2, .17 + j * .64, .12, .03)); x += w + .05; } } return o; },
  caisse: () => [R(2, .95, .9, '#d5d2c8', 0, 0, 0, .08), R(1.4, .06, .5, '#2a2730', -.2, .95, 0, .02), R(.5, .4, .4, '#3a4048', .62, .98, -.1, .05), B(.36, .22, .02, '#9fe3a8', .62, 1.08, .11, 'e'), S(.17, COUL.vert, -.5, 1.14, 0), R(.24, .3, .2, COUL.jaune, -.1, 1, .05, .03)],
  frigo: () => [R(1.1, 2.3, .9, '#e9eef0', 0, 0, 0, .12, 'l'), B(1.02, .03, .02, '#b9c2c7', 0, 1.5, .45), R(.06, .5, .07, '#8b9097', .4, 1.65, .47, .02, 'm'), R(.06, .6, .07, '#8b9097', .4, .75, .47, .02, 'm'), R(.18, .14, .02, COUL.rouge, -.2, 1.8, .46, .02), R(.2, .26, .015, COUL.jaune, -.3, 1.05, .46, .01)],
  rame: () => [R(12, 3, 1.3, '#dfe6e4', 0, .3, 0, .16, 'l'), B(12.02, .34, 1.32, COUL.turquoise, 0, .62, 0), ...[-4.5, -1.5, 1.5, 4.5].flatMap(x => [B(1.1, 2.2, .04, COUL.turquoise, x, .5, .655), B(.42, .9, .05, '#ffe7a8', x - .26, 1.5, .66, 'e'), B(.42, .9, .05, '#ffe7a8', x + .26, 1.5, .66, 'e')]), ...[-3, 0, 3].map(x => B(1.5, .95, .05, '#ffe7a8', x, 1.45, .655, 'e')), B(12, .12, 1.4, '#59636f', 0, .22, 0), L('#ffe2a0', .5, 9, 0, 2, 1.6)],
  clim: () => [B(1.2, .9, .8, '#b9bdc0', 0, .12, 0), T(.3, .04, '#6b7178', 0, .58, .42), C(.05, .05, .06, '#6b7178', 0, .55, .42, 8), B(1.3, .12, .9, '#6b7178')],
  cheminees: () => [B(1.5, 1.2, .8, '#b8695a'), ...[-.45, 0, .45].map(x => C(.16, .19, .5, '#c98b63', x, 1.2, 0, 12)), C(.03, .03, 2.2, '#2c3138', 1.2, 0, 0, 6), ...[0, 1, 2].map(k => B(.9 - k * .22, .04, .04, '#2c3138', 1.2, 1.5 + k * .26, 0))],
  /* intérieur */
  table: () => [R(1.9, .12, 1.1, '#a9713f', 0, .92, 0, .05), ...[-.78, .78].flatMap(x => [-.4, .4].map(z => C(.06, .05, .92, '#7a4b2b', x, 0, z, 8))), C(.14, .1, .2, COUL.blanc, -.4, 1.04, .1, 14), C(.22, .16, .08, COUL.turquoise, .4, 1.04, -.05, 16)],
  chaise: () => [R(.56, .08, .56, '#a9713f', 0, .52, 0, .03), ...[-.22, .22].flatMap(x => [B(.07, .52, .07, '#7a4b2b', x, 0, .22), B(.07, 1.2, .07, '#7a4b2b', x, 0, -.22)]), R(.5, .3, .06, '#a9713f', 0, .84, -.22, .03)],
  canape: (r, v = 0) => { const c = [COUL.orange, COUL.turquoise, COUL.bordeaux][v % 3]; return [R(2.5, .5, 1, c, 0, .16, 0, .14), R(2.5, .8, .32, c, 0, .5, -.4, .14), R(.32, .66, 1, c, -1.2, .2, 0, .14), R(.32, .66, 1, c, 1.2, .2, 0, .14), R(.98, .2, .7, c, -.52, .58, .1, .09), R(.98, .2, .7, c, .52, .58, .1, .09), rot(R(.42, .42, .16, COUL.jaune, -.8, .74, -.08, .07), -.2, .2)]; },
  tele: () => [R(1.8, .46, .56, '#7a4b2b', 0, 0, 0, .05), R(1.5, 1.06, .5, '#3a3036', 0, .46, 0, .12), B(1.1, .82, .02, '#8fd3ff', -.12, .58, .255, 'e'), C(.05, .05, .04, COUL.or, .58, 1.2, .26, 10), rot(C(.015, .015, .6, '#aab3bd', -.2, 1.5, 0, 5), 0, 0, .5), rot(C(.015, .015, .6, '#aab3bd', .2, 1.5, 0, 5), 0, 0, -.5), L('#9fd8ff', .5, 4, 0, 1, 1)],
  lit: () => [R(1.9, .4, 2.6, '#7a4b2b', 0, .1, 0, .06), R(1.8, .34, 2.4, COUL.blanc, 0, .44, .04, .12), R(1.84, .2, 1.6, COUL.bleu, 0, .66, .4, .08), R(.7, .2, .44, '#fff', -.42, .76, -.86, .09), R(.7, .2, .44, '#fff', .42, .76, -.86, .09), R(2, 1.3, .14, '#7a4b2b', 0, .1, -1.3, .06)],
  baldaquin: () => [R(2.2, .5, 2.8, '#4a2e22', 0, .1, 0, .06), R(2.05, .34, 2.6, COUL.bordeaux, 0, .54, .04, .12), R(1.6, .22, .5, '#efe9dc', 0, .82, -.95, .1), ...[-1.02, 1.02].flatMap(x => [-1.3, 1.3].map(z => C(.08, .08, 3.4, '#4a2e22', x, 0, z, 8))), R(2.4, .3, 3, COUL.bordeaux, 0, 3.3, 0, .06), ...[-1.02, 1.02].map(x => { const q = rideau(.8, 2.8, COUL.bordeaux, 4, .06); q.position.set(x * .72, 1.95, 1.34); return q; })],
  armoire: () => [R(1.7, 2.8, .8, '#6b4329', 0, 0, 0, .08), R(1.86, .18, .92, '#55331f', 0, 2.76, 0, .05), B(.03, 2.4, .02, '#3a2215', 0, .2, .41), R(.66, 2.1, .04, '#7d5033', -.4, .36, .4, .03), R(.66, 2.1, .04, '#7d5033', .4, .36, .4, .03), S(.05, COUL.or, -.09, 1.4, .45), S(.05, COUL.or, .09, 1.4, .45)],
  biblio: r => { const o = [B(2.6, 3.4, .1, '#4a2e22', 0, 0, -.28), B(.12, 3.4, .66, '#55331f', -1.3, 0, 0), B(.12, 3.4, .66, '#55331f', 1.3, 0, 0), R(2.8, .16, .76, '#55331f', 0, 3.36, 0, .04)]; for (let j = 0; j < 5; j++) { o.push(B(2.6, .07, .62, '#6b4329', 0, .08 + j * .66, 0)); for (const [e, t, x, c] of livres(2.4, .52, .3, r)) o.push(B(e, t, .34, c, x, .15 + j * .66, .06)); } return o; },
  comptoir: () => [R(3.4, 1.1, .8, '#7a4b2b', 0, 0, 0, .06), R(3.6, .12, 1, '#a9713f', 0, 1.1, 0, .04), ...[-1.2, 0, 1.2].map(x => R(.9, .7, .04, '#8a5a34', x, .2, .4, .04)), ...[-1.3, -1, -.5].map((x, i) => C(.07, .1, .4, [COUL.vert, COUL.marron, COUL.turquoise][i], x, 1.22, -.1, 10)), C(.14, .12, .26, '#ffe27a', .5, 1.22, .1, 12), C(.14, .12, .26, '#ffe27a', .9, 1.22, 0, 12)],
  cheminee: () => [B(2.6, 2.1, .9, '#8f8a80'), B(1.5, 1.3, .3, '#1f1613', 0, .05, .36), R(3, .22, 1.1, '#a39d92', 0, 2.05, .06, .05), B(1.8, 2.2, .7, '#85807a', 0, 2.2, -.06), rot(C(.09, .09, 1.1, '#5b3a22', -.05, 0, .5, 8), 0, 0, 1.45), flamme(0, .14, .52, 1.5), flamme(.3, .12, .5, 1), flamme(-.32, .12, .52, 1.1), C(.1, .12, .34, COUL.or, -1.1, 2.27, .1, 10, 'm'), L('#ff9a45', 1.2, 8, 0, .8, 1.3)],
  horloge: () => [R(.8, 3.1, .6, '#5b3a22', 0, 0, 0, .06), R(1, .5, .74, '#6b4329', 0, 2.9, 0, .1), B(.44, 1.4, .02, '#2a1a14', 0, .7, .3), C(.02, .02, .9, COUL.or, 0, 1.1, .34, 6), S(.13, COUL.or, 0, 1.1, .35, 1, 1, .4, 'm'), rot(C(.3, .3, .04, '#f7eed8', 0, 0, 0, 22), Math.PI / 2), rot(B(.03, .22, .01, '#2a1a14', 0, 2.5, .335), 0, 0, .5), rot(B(.03, .17, .01, '#2a1a14', 0, 2.5, .335), 0, 0, -1.4)].map((o, i) => (i === 5 && o.position.set(0, 2.52, .31), o)),
  portrait: (r, v = 0) => [...portrait(1.3, 1.56, 0, 1.5, 0, COUL.or, v), C(.05, .05, 1.5, '#55331f', -.4, 0, -.08, 6), C(.05, .05, 1.5, '#55331f', .4, 0, -.08, 6), R(1.2, .1, .3, '#55331f', 0, 1.42, .02, .03)],
  tableau: (r, v = 0) => portrait(1.2, 1.44, 0, 0, 0, COUL.or, v),
  tapis: () => [R(4.4, .05, 2.6, COUL.bordeaux, 0, 0, 0, .02), R(3.9, .06, 2.1, '#a33a44', 0, 0, 0, .02), R(3.3, .07, 1.5, COUL.bordeaux, 0, 0, 0, .02), S(.5, COUL.or, 0, .05, 0, 1.4, .06, .7)],
  piano: () => [R(2.3, 1.5, .8, '#2b2028', 0, .06, 0, .06, 'l'), R(2.3, .12, .5, '#2b2028', 0, .86, .5, .04, 'l'), B(2.06, .05, .34, COUL.blanc, 0, .97, .54), ...Array.from({ length: 12 }, (_, i) => B(.07, .05, .2, '#17141a', -.94 + i * .17, 1.01, .47)), R(.9, .1, .5, '#5b3a22', 0, .5, 1.2, .04), C(.05, .05, .5, '#5b3a22', 0, 0, 1.2, 8)],
  bureau: () => [R(2.2, .1, 1, '#a9713f', 0, .9, 0, .04), R(.6, .86, .9, '#8a5a34', -.74, .04, 0, .04), R(.6, .86, .9, '#8a5a34', .74, .04, 0, .04), R(.7, .52, .08, '#3a4048', .1, 1.1, -.1, .03), B(.6, .42, .02, '#8fd3ff', .1, 1.15, -.05, 'e'), R(.4, .04, .3, '#efe9dc', -.6, 1, .1, .01), R(.36, .05, .28, '#f7f4ea', -.58, 1.04, .12, .01), C(.08, .07, .18, COUL.rouge, .8, 1, .1, 12)],
  lampe: () => [C(.22, .26, .06, '#2a2730', 0, 0, 0, 16), C(.03, .03, 1.9, COUL.or, 0, .04, 0, 8, 'm'), C(.26, .46, .5, '#ffe2a6', 0, 1.86, 0, 18, 'e'), L('#ffc987', .9, 7, 0, 2.1, .4)],
  escalier: () => [...[0, 1, 2, 3, 4, 5, 6].map(k => B(2.4, .34, .5, k % 2 ? '#7a4b2b' : '#85543a', 0, k * .34, -k * .42)), ...[-1.2, 1.2].flatMap(x => [...[0, 2, 4, 6].map(k => C(.05, .05, 1, '#55331f', x, k * .34 + .34, -k * .42, 6)), rot(R(.12, .12, 3.6, '#55331f', x, 2.3, -1.2, .04), .68)])],
  porte: () => [R(1.5, 2.7, .2, '#55331f', 0, 0, 0, .05), R(1.16, 2.4, .1, '#8a5a34', 0, .04, .1, .04), R(.9, .9, .04, '#7a4b2b', 0, .2, .16, .03), R(.9, .8, .04, '#7a4b2b', 0, 1.36, .16, .03), S(.07, COUL.or, .42, 1.22, .2, 1, 1, 1, 'm')],
  miroir: () => [R(1.1, 2.1, .1, COUL.or, 0, .1, 0, .1, 'm'), R(.86, 1.8, .04, '#bfe0ea', 0, .25, .05, .08, 'l'), rot(B(.08, 2, .08, '#7a4b2b', 0, 0, -.4), .2)],
  bougies: () => [C(.24, .3, .08, COUL.or, 0, 0, 0, 14, 'm'), C(.04, .05, 1.3, COUL.or, 0, .06, 0, 8, 'm'), R(.9, .06, .06, COUL.or, 0, 1.3, 0, .02, 'm'), ...[-.42, 0, .42].flatMap(x => [C(.05, .05, .34, '#f7f0dc', x, 1.36, 0, 10), flamme(x, 1.7, 0, .42)]), L('#ffb45a', .9, 6, 0, 2, .4)],
  lustre: () => [C(.03, .03, 1.4, COUL.or, 0, 4.2, 0, 6), T(.8, .05, COUL.or, 0, 4.1, 0, Math.PI / 2), ...[0, 1, 2, 3, 4, 5].flatMap(k => [C(.045, .045, .22, '#f7f0dc', Math.sin(k * 1.047) * .8, 4.14, Math.cos(k * 1.047) * .8, 8), flamme(Math.sin(k * 1.047) * .8, 4.36, Math.cos(k * 1.047) * .8, .36)]), S(.16, COUL.or, 0, 4.1, 0), L('#ffc472', .9, 9, 0, 3.9, 0)],
  /* royaume */
  maison: (r, v = 0) => { const m = ['#f0e4c8', '#e6cfa4', '#dcc9b0'][v % 3], b = '#5b3a22', t = ['#b4553a', '#7a5a8a', '#4f7a8a'][v % 3]; const toit = mk(ge('toit', () => { const s = new THREE.Shape(); s.moveTo(-1.9, 0); s.lineTo(0, 1.9); s.lineTo(1.9, 0); const g = new THREE.ExtrudeGeometry(s, { depth: 2.4, bevelEnabled: false }); g.translate(0, 0, -1.2); return g; }), mat(t, 'f'), 0, 2.7, 0); return [B(3.1, 2.7, 1.9, m), toit, B(3.2, .14, 2, b, 0, 1.36, 0), ...[-1.5, 0, 1.5].map(x => B(.14, 2.7, .08, b, x, 0, .96)), rot(B(.12, 1.8, .06, b, -.75, 1.2, .97), 0, 0, .75), rot(B(.12, 1.8, .06, b, .75, 1.2, .97), 0, 0, -.75), R(.8, 1.2, .1, '#7a4b2b', -.75, 0, .97, .05), B(.7, .6, .06, '#ffdf9a', .75, .5, .97, 'e'), B(.8, .08, .1, b, .75, .44, .99), B(.5, .9, .5, '#8f8a80', .9, 3.4, -.3)]; },
  etal: (r, v = 0) => [B(2.6, .9, 1, '#8a5a34'), B(2.7, .1, 1.1, '#a9713f', 0, .9, 0), ...[-1.25, 1.25].flatMap(x => [-.45, .45].map(z => C(.05, .05, 2.6, '#5b3a22', x, 0, z, 6))), rot(plan(2.9, 1.5, rayures([COUL.rouge, COUL.vert, COUL.bleu][v % 3], '#fff6da', 10), 0, 1.86, .1, { d: 1 }), -1.15), ...Array.from({ length: 14 }, (_, i) => S(.14, [COUL.rouge, COUL.orange, COUL.vert, COUL.jaune][(i / 4 | 0) % 4], -1.05 + (i % 7) * .34, 1.12, i < 7 ? -.2 : .2))],
  puits: () => [C(.86, .9, .84, '#8f8a80', 0, 0, 0, 14, 'f'), C(.64, .64, .06, '#1f3a4a', 0, .8, 0, 14), T(.78, .12, '#a39d92', 0, .86, 0, Math.PI / 2), ...[-.78, .78].map(x => B(.12, 1.7, .12, '#5b3a22', x, .8, 0)), rot(C(.07, .07, 1.7, '#7a4b2b', 0, 0, 0, 8), 0, 0, Math.PI / 2), K(1.15, .7, '#b4553a', 0, 2.4, 0, 4, 'f'), C(.18, .14, .28, '#7a4b2b', .1, 1.4, 0, 10)].map((o, i) => (i === 5 && o.position.set(0, 2.1, 0), o)),
  tour: () => [C(1.05, 1.2, 4.4, '#a39d92', 0, 0, 0, 14), C(1.3, 1.15, .5, '#8f8a80', 0, 4.4, 0, 14), ...[0, 1, 2, 3, 4, 5, 6].map(k => B(.34, .4, .34, '#8f8a80', Math.sin(k * .9) * 1.12, 4.9, Math.cos(k * .9) * 1.12)), K(1.1, 1.7, '#3f5f8a', 0, 4.9, 0, 14), C(.03, .03, .8, '#5b3a22', 0, 6.5, 0, 5), B(.5, .3, .03, COUL.rouge, .27, 6.95, 0), B(.3, .7, .1, '#2a2730', 0, 2.6, 1.08), B(.3, .7, .1, '#2a2730', 0, 1, 1.14)],
  chateau: () => [B(9, 4, 1.4, '#a39d92'), ...Array.from({ length: 12 }, (_, i) => B(.42, .46, 1.4, '#a39d92', -4.2 + i * .77, 4, 0)), R(2.2, 2.9, .3, '#5b3a22', 0, 0, .62, .1), ...[-.8, -.4, 0, .4, .8].map(x => B(.08, 2.6, .05, '#2a2730', x, .1, .8)), T(1.15, .2, '#8f8a80', 0, 2.7, .66, 0, 0, Math.PI), ...[-3.9, 3.9].flatMap(x => [C(1.15, 1.2, 5.6, '#b0a99c', x, 0, .3, 16), C(1.35, 1.2, .44, '#8f8a80', x, 5.6, .3, 16), K(1.35, 2.1, '#3f5f8a', x, 6, .3, 16), B(.26, .7, .1, '#ffdf9a', x, 3.2, 1.46, 'e')]), ...[-2.2, 2.2].map(x => R(.8, 1.7, .05, COUL.rouge, x, 1.8, .74, .03)), ...[-2.2, 2.2].map(x => S(.18, COUL.or, x, 2.8, .77, 1, 1, .2))],
  trone: () => [B(3, .26, 2.2, '#8f8a80'), B(2.4, .26, 1.7, '#a39d92', 0, .26, -.1), R(1.5, .24, 1.1, COUL.or, 0, .96, 0, .08, 'm'), R(1.3, .16, .9, COUL.rouge, 0, 1.18, .04, .07), R(1.5, 2.5, .24, COUL.or, 0, .9, -.52, .1, 'm'), R(1.1, 1.7, .1, COUL.rouge, 0, 1.4, -.4, .05), ...[-.72, .72].flatMap(x => [R(.2, .9, 1, COUL.or, x, .56, 0, .06, 'm'), S(.17, COUL.or, x, 3.44, -.52)]), K(.3, .5, COUL.or, 0, 3.36, -.52, 5)],
  banniere: (r, v = 0) => [C(.06, .07, 4, '#5b3a22', 0, 0, 0, 8), rot(C(.04, .04, 1.4, '#5b3a22', 0, 0, 0, 6), 0, 0, Math.PI / 2), R(1.2, 2.1, .05, [COUL.rouge, COUL.bleu, COUL.violet][v % 3], 0, 1.6, .06, .02), rot(K(.6, .5, [COUL.rouge, COUL.bleu, COUL.violet][v % 3], 0, 1.12, .06, 4), Math.PI, 0, 0), S(.26, COUL.or, 0, 2.7, .1, 1, 1, .2), S(.1, COUL.or, 0, 4.06, 0)].map((o, i) => (i === 1 && o.position.set(0, 3.72, .06), o)),
  tonneau: () => [C(.36, .36, .28, '#8a5a34', 0, 0, 0, 14), C(.46, .36, .28, '#8a5a34', 0, .26, 0, 14), C(.36, .46, .28, '#8a5a34', 0, .54, 0, 14), C(.32, .36, .26, '#8a5a34', 0, .8, 0, 14), C(.43, .43, .06, '#3f444b', 0, .3, 0, 14), C(.43, .43, .06, '#3f444b', 0, .72, 0, 14), C(.28, .28, .03, '#6b4329', 0, 1.05, 0, 14)],
  caissebois: () => [B(.9, .84, .9, '#a9713f'), ...[-.41, .41].flatMap(x => [B(.1, .88, .1, '#7a4b2b', x, 0, .43), B(.1, .88, .1, '#7a4b2b', x, 0, -.43)]), B(.94, .1, .94, '#7a4b2b'), B(.94, .1, .94, '#7a4b2b', 0, .78, 0), rot(B(.09, 1, .03, '#7a4b2b', 0, -.08, .455), 0, 0, .78)],
  charrette: () => [B(2, .12, 1.2, '#8a5a34', 0, .66, 0), ...[-.55, .55].map(z => B(2, .4, .08, '#a9713f', 0, .78, z)), B(.08, .4, 1.2, '#a9713f', -1, .78, 0), ...[-.7, .7].flatMap(z => [T(.52, .07, '#5b3a22', .1, .54, z), ...[0, 1, 2].map(k => rot(B(.05, 1, .05, '#5b3a22', .1, .04, z), 0, 0, k * 1.05))]), rot(B(1.6, .08, .08, '#7a4b2b', 1.7, .5, .3), 0, 0, -.2), rot(B(1.6, .08, .08, '#7a4b2b', 1.7, .5, -.3), 0, 0, -.2), I(.5, '#e0c070', -.2, 1, 0, 1.4, .8, .9, 'f', 1)],
  feucamp: () => [...[0, 1, 2, 3, 4, 5, 6].map(k => I(.17, '#8b867d', Math.sin(k * .9) * .62, .1, Math.cos(k * .9) * .62)), rot(C(.08, .08, 1.1, '#5b3a22', 0, -.3, 0, 7), .9, 0, 1.2), rot(C(.08, .08, 1.1, '#6b4527', 0, -.3, 0, 7), -.9, 1, 1.2), flamme(0, .16, 0, 1.7), flamme(.2, .12, .1, 1.1), flamme(-.2, .12, -.05, 1.1), L('#ff9a45', 1.4, 8, 0, .9, .3)],
  chaudron: () => [S(.62, '#2c2a31', 0, .72, 0, 1, .86, 1), T(.52, .08, '#3a3740', 0, 1.14, 0, Math.PI / 2), C(.5, .5, .06, '#7fce5a', 0, 1.1, 0, 18, 'e'), S(.12, '#a5e67e', .14, 1.18, .1, 1, 1, 1, 'e'), S(.08, '#a5e67e', -.18, 1.17, -.1, 1, 1, 1, 'e'), ...[0, 1, 2].map(k => C(.06, .05, .34, '#2c2a31', Math.sin(k * 2.1) * .4, 0, Math.cos(k * 2.1) * .4, 6)), flamme(0, .02, .2, .8), rot(C(.03, .03, 1, '#a9713f', .3, 1, 0, 6), 0, 0, -.5), L('#9fe67a', .7, 5, 0, 1.6, .4)],
  torche: () => [C(.06, .08, 2.2, '#5b3a22', 0, 0, 0, 8), C(.16, .1, .24, '#3f444b', 0, 2.14, 0, 10), flamme(0, 2.32, 0, 1.1), L('#ff9a45', 1.1, 8, 0, 2.7, .3)],
  barreaux: () => [B(4.2, .16, .16, '#3f444b', 0, 3, 0), B(4.2, .12, .16, '#3f444b'), B(4.2, .1, .12, '#3f444b', 0, 1.6, 0), ...Array.from({ length: 12 }, (_, i) => C(.05, .05, 3, '#4b5159', -2 + i * .364, 0, 0, 8, 'm')), R(.4, .5, .14, '#2c3138', .55, 1.2, .06, .03)],
  coffre: () => [R(1.2, .56, .8, '#8a5a34', 0, 0, 0, .05), rot(C(.4, .4, 1.2, '#7a4b2b', 0, 0, 0, 16), 0, 0, Math.PI / 2), ...[-.46, .46].map(x => B(.12, .6, .84, COUL.or, x, 0, 0, 'm')), R(.24, .28, .08, COUL.or, 0, .4, .42, .03, 'm'), S(.04, '#2a1a14', 0, .52, .47)].map((o, i) => (i === 1 && o.position.set(0, .56, 0), o)),
  tente: (r, v = 0) => [mk(ge('tente', () => { const s = new THREE.Shape(); s.moveTo(-1.5, 0); s.lineTo(0, 2.2); s.lineTo(1.5, 0); const g = new THREE.ExtrudeGeometry(s, { depth: 2.2, bevelEnabled: false }); g.translate(0, 0, -1.1); return g; }), mat([COUL.beige, COUL.rouge, COUL.bleu][v % 3], 'f'), 0, 0, 0), mk(ge('tente2', () => { const s = new THREE.Shape(); s.moveTo(-.5, 0); s.lineTo(0, 1.5); s.lineTo(.5, 0); return new THREE.ShapeGeometry(s); }), mat('#2a1a14'), 0, .01, 1.11), C(.04, .04, 2.5, '#5b3a22', 0, 0, 1.08, 6)],
  epeeroc: () => [I(.8, '#8b867d', 0, .4, 0, 1.3, .8, 1.1), rot(B(.16, 1.2, .05, '#dfe6ea', 0, .9, 0, 'm'), 0, 0, .06), R(.6, .1, .14, COUL.or, -.06, 2, 0, .03, 'm'), C(.05, .05, .32, '#7a4b2b', -.08, 2.08, 0, 8), S(.08, COUL.rouge, -.1, 2.44, 0, 1, 1, 1, 'e'), L('#cfe6ff', .6, 5, 0, 1.8, .8)],
  /* manoir */
  tombe: (r, v = 0) => [R(.94, 1.2, .24, '#7d8582', 0, 0, 0, .1), C(.47, .47, .24, '#7d8582', 0, 0, 0, 18), B(1.2, .16, .5, '#6a716e'), R(.98, .16, 1.5, '#5b4a3a', 0, 0, .9, .07), v % 3 === 1 ? ecrire('PAS LÀ', .78, .26, { bg: null, c: '#3a413f', y: .82, z: .13 }) : ecrire(['RIP', '', 'OUPS'][v % 3], .7, .3, { bg: null, c: '#3a413f', y: .78, z: .13 })].map((o, i) => (i === 1 && (o.rotation.x = Math.PI / 2, o.position.set(0, 1.18, 0)), o)),
  cercueil: () => [mk(ge('cerc', () => { const s = new THREE.Shape([[-.35, -1.2], [.35, -1.2], [.6, .5], [.38, 1.2], [-.38, 1.2], [-.6, .5]].map(p => new THREE.Vector2(...p))); const g = new THREE.ExtrudeGeometry(s, { depth: .5, bevelEnabled: true, bevelSize: .04, bevelThickness: .04, bevelSegments: 1 }); g.rotateX(-Math.PI / 2); return g; }), mat('#5b3a22', 'f'), 0, .06, 0), B(.12, .04, 1.3, COUL.or, 0, .6, -.1, 'm'), B(.6, .04, .12, COUL.or, 0, .6, -.36, 'm')],
  grillefer: () => [...[-1, 1].flatMap(s => [B(.7, 3, .7, '#6a716e', s * 2.1, 0, 0), B(.9, .2, .9, '#7d8582', s * 2.1, 3, 0), S(.32, '#7d8582', s * 2.1, 3.5, 0), ...Array.from({ length: 6 }, (_, i) => C(.035, .035, 2.4 + Math.sin(i / 5 * Math.PI / 2) * .6, '#26282d', s * (.2 + i * .27), 0, 0, 6)), ...Array.from({ length: 6 }, (_, i) => K(.07, .2, '#26282d', s * (.2 + i * .27), 2.4 + Math.sin(i / 5 * Math.PI / 2) * .6, 0, 5)), B(1.6, .06, .06, '#26282d', s * .9, .4, 0), B(1.6, .06, .06, '#26282d', s * .9, 1.9, 0)])],
  manoir: () => [B(8, 4.4, 1.6, '#4f4a55'), B(2.6, 6, 1.9, '#5a5461', 0, 0, .1), ...[-2.9, 2.9].map(x => K(2, 2, '#2e2a35', x, 4.4, 0, 4, 'f')).map(o => (o.rotation.y = Math.PI / 4, o)), rot(K(1.9, 2.4, '#2e2a35', 0, 6, .1, 4, 'f'), 0, Math.PI / 4), plan(8, 4.2, fenetres(8, 4.2, 9, 3, '#4f4a55', '#ffd27a', 'mano', .22), 0, .1, .81), B(2.6, 6, .04, '#5a5461', 0, 0, 1.06), R(1.2, 2, .1, '#2a1a14', 0, 0, 1.1, .06), T(.62, .1, '#7d8582', 0, 1.95, 1.1, 0, 0, Math.PI), C(.52, .52, .06, '#ffd27a', 0, 0, 0, 20, 'e'), ...[-.9, .9].map(x => C(.12, .14, 2.4, '#7d8582', x, 0, 1.3, 10)), B(2.4, .2, .8, '#7d8582', 0, 2.4, 1.3)].map((o, i) => { if (o.material === mat('#ffd27a', 'e')) { o.rotation.x = Math.PI / 2; o.position.set(0, 4.3, 1.1); } return o; }),
  citrouille: () => [S(.42, COUL.orange, 0, .36, 0, 1.15, .86, 1.1), C(.05, .07, .2, '#4b6b34', 0, .68, 0, 7), K(.1, .14, '#ffe27a', -.16, .4, .43, 3, 'e'), K(.1, .14, '#ffe27a', .16, .4, .43, 3, 'e'), R(.34, .08, .04, '#ffe27a', 0, .2, .44, .02, 'e'), L('#ffb45a', .6, 4, 0, .5, .8)],
  /* autres époques */
  colonne: () => [B(1, .24, 1, '#e8dfca'), C(.36, .42, 3.6, '#f2ead8', 0, .24, 0, 14), C(.5, .36, .24, '#e8dfca', 0, 3.84, 0, 14), B(1.06, .24, 1.06, '#e8dfca', 0, 4.08, 0)],
  ruine: () => [B(1, .24, 1, '#e8dfca'), C(.38, .42, 1.5, '#f2ead8', 0, .24, 0, 14), rot(C(.36, .38, 1.5, '#f2ead8', 1.1, 0, .4, 14), 0, .6, 1.57), I(.3, '#e8dfca', -.7, .2, .5)].map((o, i) => (i === 2 && o.position.set(1.4, .4, .5), o)),
  temple: () => [B(9, .3, 2, '#d9cfb8'), B(8.4, .3, 1.8, '#e8dfca', 0, .3, 0), ...[-3.5, -2.1, -.7, .7, 2.1, 3.5].map(x => C(.32, .38, 3.2, '#f2ead8', x, .6, .4, 14)), B(8, 3.2, .4, '#c9b996', 0, .6, -.5), B(8.4, .5, 1.8, '#e8dfca', 0, 3.8, 0), mk(ge('fronton', () => { const s = new THREE.Shape(); s.moveTo(-4.3, 0); s.lineTo(0, 1.5); s.lineTo(4.3, 0); const g = new THREE.ExtrudeGeometry(s, { depth: 1.7, bevelEnabled: false }); g.translate(0, 0, -.85); return g; }), mat('#e8dfca', 'f'), 0, 4.3, 0), S(.4, COUL.or, 0, 4.8, .86, 1, 1, .15), B(1.4, 2.4, .1, '#5b3a22', 0, .6, -.28)],
  amphore: () => [C(.12, .2, .16, '#b4683c', 0, 0, 0, 12), S(.42, '#c1743f', 0, .66, 0, 1, 1.2, 1), C(.16, .2, .4, '#c1743f', 0, 1.06, 0, 12), C(.24, .18, .1, '#b4683c', 0, 1.44, 0, 12), T(.17, .035, '#b4683c', -.28, 1.16, 0), T(.17, .035, '#b4683c', .28, 1.16, 0), C(.425, .425, .1, '#2a1a14', 0, .68, 0, 18)],
  saloon: (r, v, x) => [B(7, 4.6, 1.4, '#b07f4e'), ...Array.from({ length: 12 }, (_, i) => B(.03, 4.6, .02, '#8a5a34', -3.2 + i * .58, 0, .71)), B(7.3, .3, 1.7, '#7a4b2b', 0, 4.5, 0), B(4.6, .9, .2, '#efe0b9', 0, 3.4, .74), ecrire(x || 'SALOON', 4.2, .66, { bg: null, c: '#7d2136', y: 3.52, z: .85, k: .9 }), B(7.4, .14, 1.9, '#8a5a34', 0, 2.6, 1.1), ...[-3.4, -1.2, 1.2, 3.4].map(q => C(.09, .09, 2.6, '#7a4b2b', q, 0, 1.9, 8)), B(7.4, .16, 2, '#9a6b3c', 0, 0, 1.2), ...[-.42, .42].map(q => R(.78, 1.1, .08, '#7a4b2b', q, .9, .76, .05)), ...[-2.4, 2.4].map(q => B(1.2, 1.1, .05, '#ffdf9a', q, 1, .73, 'e'))],
  roue: () => [T(.8, .09, '#7a4b2b', 0, .88, 0), ...[0, 1, 2, 3].map(k => rot(B(.07, 1.56, .07, '#8a5a34', 0, .1, 0), 0, 0, k * .785)), C(.16, .16, .2, '#5b3a22', 0, 0, 0, 10)].map((o, i) => (i === 5 && (o.rotation.x = Math.PI / 2, o.position.set(0, .88, 0)), o)),
  mat: () => [C(.18, .24, 7, '#7a4b2b', 0, 0, 0, 12), rot(C(.09, .09, 5, '#7a4b2b', 0, 0, 0, 8), 0, 0, Math.PI / 2), (() => { const g = new THREE.PlaneGeometry(4.4, 2.8, 12, 6), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.cos(p.getX(i) / 4.4 * Math.PI) * .7 * Math.cos(p.getY(i) / 2.8 * 2.2)); g.computeVertexNormals(); const m = new THREE.Mesh(g, mat('#efe6d0', 'd')); m.position.set(0, 3.9, .1); m.castShadow = true; m.userData = { libre: true, jeterGeo: true }; return m; })(), S(.42, '#2a2730', 0, 4.05, .84, 1, .9, .1), rot(B(1.3, .13, .04, '#2a2730', 0, 3.4, .84), 0, 0, .5), rot(B(1.3, .13, .04, '#2a2730', 0, 3.4, .84), 0, 0, -.5)].map((o, i) => (i === 1 && o.position.set(0, 5.4, 0), o)),
  barre: () => [B(.6, 1, .5, '#7a4b2b'), T(.66, .07, '#8a5a34', 0, 1.6, .3), ...[0, 1, 2, 3].map(k => rot(C(.04, .04, 1.8, '#a9713f', 0, .7, .3, 7), 0, 0, k * .785)), S(.14, COUL.or, 0, 1.6, .34, 1, 1, .6, 'm')],
  canon: () => [rot(C(.2, .3, 1.6, '#2c3138', 0, 0, 0, 14, 'm'), 1.4), B(.6, .3, 1.1, '#7a4b2b', 0, .3, -.1), ...[-.4, .4].flatMap(x => [-.35, .3].map(z => { const o = C(.24, .24, .12, '#5b3a22', x, 0, z, 12); o.rotation.z = Math.PI / 2; o.position.y = .24; return o; })), S(.15, '#1c1a20', .9, .15, .3), S(.15, '#1c1a20', 1.14, .15, .1), S(.15, '#1c1a20', 1.02, .38, .2)].map((o, i) => (i === 0 && o.position.set(0, .78, .2), o)),
  bastingage: () => [B(14, .16, .24, '#a9713f', 0, 1.1, 0), B(14, .3, .2, '#7a4b2b'), ...Array.from({ length: 22 }, (_, i) => C(.05, .08, .8, '#8a5a34', -6.8 + i * .65, .3, 0, 7))],
  arcade: (r, v = 0) => { const c = [COUL.violet, COUL.bleu, COUL.rouge][v % 3]; return [R(1, 2.3, .9, c, 0, 0, 0, .08), R(1.06, .4, .96, '#1c1a20', 0, 1.96, .02, .05), ecrire(['CACHE 3000', 'PIOUT PIOUT', 'SUPER RIEN'][v % 3], .86, .26, { bg: null, c: COUL.jaune, feu: 1, y: 2.03, z: .51 }), rot(B(.78, .66, .03, '#7ff0d8', 0, 1.2, .43, 'e'), -.18), rot(R(1, .12, .5, '#2a2730', 0, .96, .56, .04), .2), S(.07, COUL.rouge, -.24, 1.16, .62), C(.02, .02, .14, '#aab3bd', -.24, 1.02, .62, 6), S(.04, COUL.jaune, .1, 1.08, .62), S(.04, COUL.vert, .24, 1.08, .62), L('#8ff0e0', .5, 4, 0, 1.5, 1.2)]; },
  dj: () => [R(3, 1.2, .9, '#2a2433', 0, 0, 0, .08), ...[-1, -.5, 0, .5, 1].map((x, i) => B(.36, .7, .03, [COUL.rose, COUL.turquoise, COUL.jaune, COUL.violet, COUL.orange][i], x, .24, .46, 'e')), ...[-.8, .8].flatMap(x => [C(.36, .36, .06, '#1c1a20', x, 1.2, 0, 22), C(.12, .12, .07, COUL.orange, x, 1.2, 0, 14)]), R(.5, .1, .5, '#3a3440', 0, 1.2, 0, .03), ...[-2.1, 2.1].flatMap(x => [R(.9, 2.2, .8, '#1f1b26', x, 0, 0, .06), rot(C(.3, .3, .05, '#4a4454', x, 0, 0, 18), Math.PI / 2), rot(C(.2, .2, .05, '#4a4454', x, 0, 0, 18), Math.PI / 2)])].map(o => (o.rotation.x === Math.PI / 2 && o.position.set(o.position.x, o.geometry.parameters.radiusTop > .25 ? .7 : 1.6, .41), o)),
  boule: () => [C(.02, .02, 1.6, '#8b9097', 0, 4.4, 0, 5), I(.55, '#dfe8f2', 0, 4, 0, 1, 1, 1, 'fme', 2), L('#ff7ad0', .9, 9, -2, 3.6, 1), L('#5fd8ff', .9, 9, 2, 3.6, 1)],
  console: () => [R(2.6, .9, .9, '#4a5866', 0, 0, 0, .1), rot(R(2.7, .1, .9, '#2c3742', 0, .92, .02, .03), .35), ...Array.from({ length: 10 }, (_, i) => S(.06, [COUL.rouge, COUL.vert, COUL.jaune, COUL.turquoise][i % 4], -1.1 + i * .245, 1.1 - (i % 2) * .08, .1 + (i % 2) * .22, 1, .6, 1, 'e')), R(1.5, .9, .08, '#2c3742', 0, 1.3, -.36, .05), B(1.34, .74, .02, '#7fe0ff', 0, 1.38, -.31, 'e'), L('#7fe0ff', .6, 5, 0, 1.8, .8)],
  capsule: () => [C(.8, .9, .4, '#4a5866', 0, 0, 0, 20), C(.7, .7, 2.3, '#9fe8f0', 0, .4, 0, 20, 'v'), C(.9, .8, .4, '#4a5866', 0, 2.7, 0, 20), T(.74, .06, COUL.turquoise, 0, .48, 0, Math.PI / 2, 0, Math.PI * 2, 'e'), S(.3, '#8dba6b', 0, 1.5, 0, 1, 1.2, 1), S(.07, '#1d1310', -.1, 1.6, .26), S(.07, '#1d1310', .12, 1.6, .26), L('#7ff0e0', .6, 5, 0, 1.6, .9)],
  portail: () => [T(1.5, .2, '#4a5866', 0, 1.6, 0), T(1.32, .07, COUL.turquoise, 0, 1.6, .1, 0, 0, Math.PI * 2, 'e'), C(1.3, 1.3, .03, '#6a4bd0', 0, 0, 0, 30, 'e'), C(.8, .8, .05, '#a98bff', 0, 0, 0, 24, 'e'), B(1.6, .3, .9, '#3a4652'), L('#a98bff', 1, 7, 0, 1.7, 1.2)].map((o, i) => ((i === 2 || i === 3) && (o.rotation.x = Math.PI / 2, o.position.set(0, 1.6, 0)), o)),
  tourneon: (r, v = 0) => { const c = [COUL.turquoise, COUL.rose, COUL.jaune][v % 3], h = [6.5, 5, 7.4][v % 3]; return [B(2.8, h, 1.4, '#2b2f45'), plan(2.8, h, fenetres(2.8, h, 5, Math.round(h * 1.6), '#2b2f45', c, 'neo' + v, .55), 0, 0, .71), B(.1, h, .1, c, -1.42, 0, .72, 'e'), B(.1, h, .1, c, 1.42, 0, .72, 'e'), ...[1, 2].map(k => B(3, .08, 1.5, c, 0, h * k / 3, 0, 'e'))]; },
  hublot: () => [rot(C(1.3, 1.3, .2, '#7d8b98', 0, 0, 0, 30), Math.PI / 2), T(1.2, .12, '#aab7c2', 0, 1.6, .1), plan(2.2, 2.2, toile(256, 256, (c, W) => { const r = alea('hub'); const g = c.createRadialGradient(170, 90, 10, 128, 128, 190); g.addColorStop(0, '#4a4fb0'); g.addColorStop(1, '#0b0d26'); c.fillStyle = g; c.beginPath(); c.arc(128, 128, 126, 0, 7); c.fill(); for (let i = 0; i < 90; i++) { c.fillStyle = '#fff'; c.globalAlpha = r(); c.fillRect(r() * W, r() * W, 2, 2); } c.globalAlpha = 1; c.fillStyle = '#e0935a'; c.beginPath(); c.arc(86, 164, 40, 0, 7); c.fill(); c.strokeStyle = '#f2cfa0'; c.lineWidth = 7; c.beginPath(); c.ellipse(86, 164, 66, 14, -.4, 0, 7); c.stroke(); c.globalCompositeOperation = 'destination-in'; c.beginPath(); c.arc(128, 128, 126, 0, 7); c.fill(); }, 'hublot'), 0, .5, .12, { feu: 1, t: 1 })].map((o, i) => (i === 0 && o.position.set(0, 1.6, 0), o)),
  haie: () => [R(2.8, 1, .7, '#3a6b37', 0, 0, 0, .14), ...[-1.15, -.58, 0, .58, 1.15].flatMap((x, k) => feuil(.52, k % 2 ? '#4f8a4b' : '#5a9a52', x, .68, 0, 1.05, .98, .95, 15, .6)), ...[-1, 0, 1].map(x => S(.09, COUL.rose, x + .2, .95, .5))],
  topiaire: () => [C(.34, .26, .5, '#c1673a', 0, 0, 0, 14), C(.06, .06, .5, '#6b4527', 0, .5, 0, 7), feuil(.52, '#4f8a4b', 0, 1.36, 0, 1, 1, 1, 30, .36), feuil(.36, '#5f9a48', 0, 2.1, 0, 1, 1, 1, 22, .4), feuil(.2, '#72ad54', 0, 2.6, 0, 1, 1, 1, 14, .5)].flat(),
  fontaine: () => [C(1.5, 1.6, .5, '#d9cfb8', 0, 0, 0, 24), C(1.32, 1.32, .06, '#6fc0d6', 0, .48, 0, 24, 'l'), C(.2, .3, 1.1, '#e8dfca', 0, .4, 0, 12), C(.8, .3, .24, '#e8dfca', 0, 1.4, 0, 20), C(.7, .7, .04, '#6fc0d6', 0, 1.62, 0, 20, 'l'), C(.03, .1, .8, '#bfe8f2', 0, 1.6, 0, 8, 'v'), S(.16, '#e8dfca', 0, 1.8, 0)],
  cabine: () => { const c = cabine(); c.scale.setScalar(.92); return [c]; }
};
const ANIME = new Set(['cabine']); // pièces à ne pas fondre en un seul bloc
// Les objets que le maître du jeu peut poser au milieu d'une scène
const tache = (c, r, W, H, n, col, a, b) => { for (let i = 0; i < n; i++) { c.fillStyle = col[r() * col.length | 0]; c.globalAlpha = .12 + r() * .3; const s = a + r() * b; c.beginPath(); c.ellipse(r() * W, r() * H, s, s * (.4 + r() * .5), r() * 3, 0, 7); c.fill(); } c.globalAlpha = 1; };
const lames = (c, r, W, H, base, n, v) => { const h = H / n; for (let j = 0; j < n; j++) { let x = -r() * 200; while (x < W) { const w = 160 + r() * 200; c.fillStyle = base[r() * base.length | 0]; c.fillRect(x, j * h, w - 3, h - 3); c.strokeStyle = '#00000014'; for (let k = 0; k < 4; k++) { c.beginPath(); const y = j * h + r() * h; c.moveTo(x, y); c.bezierCurveTo(x + w * .3, y + 5, x + w * .6, y - 5, x + w, y); c.stroke(); } x += w; } } };
const SOL = {
  bitume: ['#4d5058', '#33353b', (c, r, W, H) => { tache(c, r, W, H, 200, ['#5e616a', '#3d4047'], 4, 20); c.fillStyle = '#e8e2d0'; for (let i = 0; i < 6; i++) c.fillRect(40 + i * 175, H * .7, 90, 12); c.fillStyle = '#b9b2a4'; c.fillRect(0, 0, W, H * .36); c.strokeStyle = '#0000001c'; c.lineWidth = 3; for (let i = 0; i < 12; i++) { c.beginPath(); c.moveTo(i * 90, 0); c.lineTo(i * 90, H * .36); c.stroke(); } c.beginPath(); c.moveTo(0, H * .18); c.lineTo(W, H * .18); c.stroke(); c.fillStyle = '#d8d0c0'; c.fillRect(0, H * .345, W, 14); }],
  beton: ['#b3aea3', '#7d796f', (c, r, W, H) => { tache(c, r, W, H, 160, ['#c4bfb3', '#9b968a'], 8, 40); c.strokeStyle = '#0002'; c.lineWidth = 4; for (let i = 1; i < 6; i++) { c.beginPath(); c.moveTo(i * W / 6, 0); c.lineTo(i * W / 6, H); c.stroke(); } for (let i = 1; i < 4; i++) { c.beginPath(); c.moveTo(0, i * H / 4); c.lineTo(W, i * H / 4); c.stroke(); } }],
  parking: ['#5a5d64', '#3d3f45', (c, r, W, H) => { tache(c, r, W, H, 200, ['#6b6e76', '#494b52'], 4, 26); c.fillStyle = '#f4f0e6'; for (let i = 0; i < 7; i++) c.fillRect(30 + i * 160, 0, 10, H * .42); c.font = '700 90px Figtree, Arial'; c.globalAlpha = .7; c.fillText('P', 480, H * .8); c.globalAlpha = 1; }],
  paves: ['#8f8576', '#5f574b', (c, r, W, H) => { c.fillStyle = '#6f6658'; c.fillRect(0, 0, W, H); for (let j = 0; j < 16; j++) for (let i = -1; i < 20; i++) { c.fillStyle = ['#a0957f', '#8f8473', '#b0a58f', '#877c6b'][r() * 4 | 0]; const x = i * 54 + (j % 2) * 27, y = j * H / 16; c.beginPath(); const w = 46 + r() * 5, h = H / 16 - 7; c.moveTo(x + 9, y); c.arcTo(x + w, y, x + w, y + h, 11); c.arcTo(x + w, y + h, x, y + h, 11); c.arcTo(x, y + h, x, y, 11); c.arcTo(x, y, x + w, y, 11); c.fill(); } }],
  herbe: ['#7aa84f', '#7a5a3a', (c, r, W, H) => { tache(c, r, W, H, 260, ['#8dbb5c', '#699644', '#97c566'], 10, 50); for (let i = 0; i < 420; i++) { c.strokeStyle = r() > .5 ? '#a6cf73' : '#5b863a'; c.lineWidth = 2.4; const x = r() * W, y = r() * H; c.beginPath(); c.moveTo(x, y); c.lineTo(x + r() * 8 - 4, y - 9 - r() * 6); c.stroke(); } for (let i = 0; i < 46; i++) { c.fillStyle = ['#fff', '#f4d35e', '#e8759f'][r() * 3 | 0]; c.beginPath(); c.arc(r() * W, r() * H, 4, 0, 7); c.fill(); } c.strokeStyle = '#c9a873'; c.lineWidth = 120; c.lineCap = 'round'; c.globalAlpha = .55; c.beginPath(); c.moveTo(W * .5, H + 40); c.bezierCurveTo(W * .42, H * .7, W * .62, H * .4, W * .5, -40); c.stroke(); c.globalAlpha = 1; }],
  mousse: ['#3f5a44', '#33281f', (c, r, W, H) => { tache(c, r, W, H, 300, ['#4b6b50', '#34493a', '#5a7a56'], 10, 50); for (let i = 0; i < 160; i++) { c.fillStyle = ['#8a6a3c', '#6f4f2f', '#a07c48'][r() * 3 | 0]; c.save(); c.translate(r() * W, r() * H); c.rotate(r() * 6); c.beginPath(); c.ellipse(0, 0, 9, 4, 0, 0, 7); c.fill(); c.restore(); } }],
  terre: ['#a87f55', '#6f4f33', (c, r, W, H) => { tache(c, r, W, H, 260, ['#b98f63', '#936c45', '#c49c70'], 8, 44); tache(c, r, W, H, 60, ['#7d776c'], 4, 8); }],
  sable: ['#e6c98d', '#b8935a', (c, r, W, H) => { tache(c, r, W, H, 160, ['#efd8a3', '#d8b878'], 16, 60); c.strokeStyle = '#cda76488'; c.lineWidth = 4; for (let j = 0; j < 14; j++) { c.beginPath(); for (let x = 0; x <= W; x += 20) c.lineTo(x, j * H / 14 + Math.sin(x / 70 + j) * 9); c.stroke(); } }],
  parquet: ['#a9713f', '#5b3a22', (c, r, W, H) => { c.fillStyle = '#6b4329'; c.fillRect(0, 0, W, H); lames(c, r, W, H, ['#b07a47', '#a56d3b', '#ba8450', '#9c6636'], 13); }],
  planches: ['#7a5638', '#3f2a1c', (c, r, W, H) => { c.fillStyle = '#3b281b'; c.fillRect(0, 0, W, H); lames(c, r, W, H, ['#7d5939', '#6f4e32', '#886343', '#64462c'], 10); }],
  damier: ['#e9e2d2', '#4a4038', (c, r, W, H) => { for (let j = 0; j < 10; j++) for (let i = 0; i < 16; i++) { c.fillStyle = (i + j) % 2 ? '#e9e2d2' : '#3b3840'; c.fillRect(i * W / 16, j * H / 10, W / 16 + 1, H / 10 + 1); } tache(c, r, W, H, 40, ['#fff', '#000'], 20, 60); }],
  carrelage: ['#efe6d2', '#8a8070', (c, r, W, H) => { for (let j = 0; j < 10; j++) for (let i = 0; i < 16; i++) { c.fillStyle = (i + j) % 2 ? '#f3ead6' : '#d9694a'; c.fillRect(i * W / 16, j * H / 10, W / 16 - 2, H / 10 - 2); } }],
  blanccarre: ['#e4e7e4', '#8b9097', (c, r, W, H) => { c.fillStyle = '#c4cac8'; c.fillRect(0, 0, W, H); for (let j = 0; j < 9; j++) for (let i = 0; i < 14; i++) { c.fillStyle = r() > .9 ? '#d3dad8' : '#e9ece9'; c.fillRect(i * W / 14 + 1, j * H / 9 + 1, W / 14 - 4, H / 9 - 4); } }],
  dalles: ['#77736c', '#46433e', (c, r, W, H) => { c.fillStyle = '#4f4c46'; c.fillRect(0, 0, W, H); for (let j = 0; j < 7; j++) { let x = -r() * 90; while (x < W) { const w = 90 + r() * 90; c.fillStyle = ['#7f7b73', '#716d66', '#8b877e', '#696560'][r() * 4 | 0]; c.fillRect(x + 3, j * H / 7 + 3, w - 7, H / 7 - 7); x += w; } } tache(c, r, W, H, 60, ['#5b6b4b', '#3b3833'], 10, 30); }],
  moquette: ['#7d2b3c', '#3a1720', (c, r, W, H) => { for (let j = 0; j < 14; j++) for (let i = 0; i < 22; i++) { const x = i * W / 22 + (j % 2) * W / 44, y = j * H / 14 + 20; c.fillStyle = '#94404f'; c.beginPath(); c.ellipse(x, y, 13, 20, 0, 0, 7); c.fill(); c.fillStyle = '#d2a24a'; c.beginPath(); c.arc(x, y, 4, 0, 7); c.fill(); } }],
  metal: ['#5b6874', '#333c45', (c, r, W, H) => { for (let j = 0; j < 5; j++) for (let i = 0; i < 8; i++) { c.fillStyle = ['#63717e', '#586571', '#6c7a87'][r() * 3 | 0]; c.fillRect(i * W / 8 + 2, j * H / 5 + 2, W / 8 - 5, H / 5 - 5); c.fillStyle = '#3d4852'; for (const [a, b] of [[12, 12], [W / 8 - 16, 12], [12, H / 5 - 16], [W / 8 - 16, H / 5 - 16]]) { c.beginPath(); c.arc(i * W / 8 + a, j * H / 5 + b, 4, 0, 7); c.fill(); } } c.fillStyle = '#7ff0e0'; c.globalAlpha = .7; c.fillRect(0, H * .52, W, 7); c.globalAlpha = 1; }],
  piste: ['#4a2f6a', '#1f1730', (c, r, W, H) => { for (let j = 0; j < 8; j++) for (let i = 0; i < 13; i++) { c.fillStyle = ['#e0489a', '#3fc0d6', '#f4bf2c', '#7a4bbf', '#2b2140', '#2b2140'][r() * 6 | 0]; c.fillRect(i * W / 13 + 3, j * H / 8 + 3, W / 13 - 6, H / 8 - 6); } }],
  jardin: ['#c9b58c', '#7a5a3a', (c, r, W, H) => { tache(c, r, W, H, 200, ['#d8c59d', '#b9a479'], 6, 20); c.fillStyle = '#6f9f4d'; for (const [x, y, w, h] of [[0, 0, .3, .55], [.7, 0, .3, .55], [0, .78, .26, .22], [.74, .78, .26, .22]]) { c.fillRect(x * W, y * H, w * W, h * H); } tache(c, r, W, H * .5, 50, ['#7fb35a'], 10, 20); }]
};
const MUR = {
  papier: (c, r, W, H) => { c.fillStyle = '#4b5a4e'; c.fillRect(0, 0, W, H); for (let j = 0; j < 7; j++) for (let i = 0; i < 26; i++) { const x = i * W / 26 + (j % 2) * W / 52, y = j * H * .11 + 24; c.fillStyle = '#5f7061'; c.beginPath(); c.moveTo(x, y - 26); c.bezierCurveTo(x + 22, y - 8, x + 14, y + 16, x, y + 24); c.bezierCurveTo(x - 14, y + 16, x - 22, y - 8, x, y - 26); c.fill(); c.fillStyle = '#8a7a4a'; c.beginPath(); c.arc(x, y, 4, 0, 7); c.fill(); } c.fillStyle = '#5b3a28'; c.fillRect(0, H * .68, W, H * .32); c.fillStyle = '#6f4932'; for (let i = 0; i < 18; i++) c.fillRect(i * W / 18 + 8, H * .74, W / 18 - 16, H * .2); c.fillStyle = '#7d5439'; c.fillRect(0, H * .67, W, 12); },
  bois: (c, r, W, H) => { c.fillStyle = '#4a2f1e'; c.fillRect(0, 0, W, H); for (let i = 0; i < 26; i++) { c.fillStyle = ['#8a5e3a', '#7f5533', '#946743'][r() * 3 | 0]; c.fillRect(i * W / 26 + 1, 0, W / 26 - 4, H); } c.fillStyle = '#5b3a22'; c.fillRect(0, H * .08, W, 26); c.fillRect(0, H * .9, W, 40); },
  pierre: (c, r, W, H) => { c.fillStyle = '#5f5b54'; c.fillRect(0, 0, W, H); for (let j = 0; j < 9; j++) { let x = -r() * 80; while (x < W) { const w = 70 + r() * 80; c.fillStyle = ['#8f8a80', '#827d74', '#9b968b', '#77736a'][r() * 4 | 0]; c.fillRect(x + 3, j * H / 9 + 3, w - 6, H / 9 - 6); x += w; } } tache(c, r, W, H, 40, ['#4b5a3b', '#3b3833'], 8, 26); },
  cachot: (c, r, W, H) => { MUR.pierre(c, r, W, H); c.fillStyle = '#1b2a2d88'; c.fillRect(0, 0, W, H); },
  brique: (c, r, W, H) => { c.fillStyle = '#8f7a6a'; c.fillRect(0, 0, W, H); for (let j = 0; j < 20; j++) for (let i = -1; i < 24; i++) { c.fillStyle = ['#b4614a', '#a65640', '#c06c53'][r() * 3 | 0]; c.fillRect(i * W / 23 + (j % 2) * W / 46 + 2, j * H / 20 + 2, W / 23 - 4, H / 20 - 4); } },
  peint: (c, r, W, H) => { c.fillStyle = '#efc98a'; c.fillRect(0, 0, W, H); c.fillStyle = '#e2b573'; for (let i = 0; i < 30; i++) c.fillRect(i * W / 30, 0, W / 60, H * .8); c.fillStyle = '#f6ecd6'; c.fillRect(0, H * .9, W, H * .1); },
  bureau: (c, r, W, H) => { c.fillStyle = '#cfd8d4'; c.fillRect(0, 0, W, H); c.fillStyle = '#6f9aa0'; c.fillRect(0, H * .55, W, H * .45); c.fillStyle = '#efe9dc'; c.fillRect(0, H * .54, W, 10); c.fillRect(0, H * .93, W, H * .07); },
  carreaux: (c, r, W, H) => { c.fillStyle = '#cfd6d2'; c.fillRect(0, 0, W, H); for (let j = 0; j < 14; j++) for (let i = 0; i < 40; i++) { c.fillStyle = j === 9 ? '#1fa596' : r() > .93 ? '#e0e6e2' : '#f1f4ef'; c.fillRect(i * W / 40 + 1, j * H / 14 + 1, W / 40 - 3, H / 14 - 3); } },
  metal: (c, r, W, H) => { c.fillStyle = '#6b7a88'; c.fillRect(0, 0, W, H); for (let i = 0; i < 12; i++) { c.fillStyle = i % 2 ? '#768694' : '#61707d'; c.fillRect(i * W / 12 + 3, 10, W / 12 - 6, H - 20); } c.fillStyle = '#7ff0e0'; c.fillRect(0, H * .3, W, 9); c.fillStyle = '#ef5f28'; c.fillRect(0, H * .84, W, 16); },
  dore: (c, r, W, H) => { c.fillStyle = '#f4ecd8'; c.fillRect(0, 0, W, H); c.strokeStyle = '#d2a33c'; c.lineWidth = 9; for (let i = 0; i < 9; i++) { const x = i * W / 9; c.strokeRect(x + 22, 30, W / 9 - 44, H * .56); c.strokeRect(x + 22, H * .72, W / 9 - 44, H * .2); c.beginPath(); c.arc(x + W / 18, 30, 22, 0, Math.PI); c.stroke(); } c.fillStyle = '#d2a33c'; c.fillRect(0, 0, W, 14); c.fillRect(0, H * .66, W, 12); },
  club: (c, r, W, H) => { c.fillStyle = '#271b3d'; c.fillRect(0, 0, W, H); for (let i = 0; i < 40; i++) { c.fillStyle = ['#e0489a', '#3fc0d6', '#f4bf2c', '#7a4bbf'][r() * 4 | 0]; c.globalAlpha = .75; const x = r() * W, y = r() * H; c.save(); c.translate(x, y); c.rotate(r() * 6); r() > .5 ? c.fillRect(-30, -4, 60, 8) : (c.beginPath(), c.moveTo(0, -22), c.lineTo(20, 14), c.lineTo(-20, 14), c.fill()); c.restore(); } c.globalAlpha = 1; },
  grotte: (c, r, W, H) => { c.fillStyle = '#5b4a44'; c.fillRect(0, 0, W, H); tache(c, r, W, H, 300, ['#6f5b52', '#483a36', '#7d685d'], 20, 70); }
};
// heure : [haut du ciel, bas du ciel, lointain, proche, lumière, force, ambiance haute, ambiance basse, force ambiante]
const HEURE = {
  jour: ['#5fb0e4', '#fbe9c6', '#a6cbd2', '#7fa9a6', '#fff0cf', 1.12, '#e4f3ff', '#b79c78', .62],
  soir: ['#4a4f97', '#ffab74', '#c0708a', '#6a3d6a', '#ffb37a', 1.05, '#ffd9c0', '#6f4d62', .52],
  nuit: ['#101b3d', '#4566a0', '#34497c', '#1a2749', '#b4ccff', .78, '#9db6ee', '#2f3048', .5],
  orage: ['#2c323e', '#8b989c', '#5d6a73', '#3b454f', '#d8e4ea', .72, '#c2d0d6', '#3f4248', .52],
  brume: ['#1d2f33', '#8db3a6', '#5f857c', '#2d4845', '#d6efe2', .7, '#b9d9cb', '#2a3a37', .54]
};
function piece(nom, o = {}) { // fabrique un objet prêt à poser
  const r = alea(nom + (o.v | 0) + (o.k || '')), f = OBJ[nom]; if (!f) return null;
  const g = G3(f(r, o.v | 0, o.x)); return ANIME.has(nom) ? g : fuse(g);
}
