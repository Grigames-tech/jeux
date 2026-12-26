/* Démarches : chaque figurine avance à sa façon. La voiture roule, la fusée décolle, la méduse nage, le canard se dandine… */
export default (X, env) => {
  'use strict';
  const { PI, col } = X, { emit, dust } = env, sin = Math.sin, TAU = 2 * PI;
  // Avancée sans à-coup d'une case à l'autre : vitesse de départ a, d'arrivée b.
  const herm = (k, a, b) => { const q = k * k, c = q * k; return (c - 2 * q + k) * a + (3 * q - 2 * c) + (c - q) * b; }, sm = k => k * k * (3 - 2 * k);
  const ride = (k, l) => herm(k, l.first ? 0.25 : 1, l.last ? 0.1 : 1), air = (k, l) => (l.first && l.last ? sin(PI * k) : l.first ? sm(k) : l.last ? 1 - sm(k) : 1);
  const hopY = (k, h) => 4 * h * k * (1 - k), land = (k, f) => (k > 0.86 ? 1 - sin((k - 0.86) / 0.14 * PI) * f : 1);
  const C = { fume: col('#4a4a50'), feu: col('#ff8a2c'), braise: col('#ffd27a'), temps: col('#5fb8ff'), mais: col('#fff0c8') }, rnd = a => (Math.random() - 0.5) * a;
  // Derrière la figurine, à d de son centre.
  const back = (p, d) => [p.g.position.x - sin(p.head) * d, p.g.position.z - Math.cos(p.head) * d];
  const speed = (p, l, k) => { const nose = l.first ? -0.2 * sin(PI * k) * (1 - k) : 0, dive = l.last ? 0.26 * sin(PI * k) * k : 0; return nose + dive; };

  // k : avancée dans le temps, de 0 à 1 ; l : { first, last, n } ; renvoie [avancée, hauteur, tangage (nez en bas > 0), roulis, toupie, étirement].
  const PAS = {
    saute: (k, l) => [k, hopY(k, 0.55), 0.13 * sin(TAU * k), 0, 0, land(k, 0.16)],
    fier: (k, l) => [k, hopY(k, l.last ? 0.85 : 0.5), 0, 0, l.last ? TAU * sm(k) : 0, land(k, 0.14)],
    pop: (k, l, p) => { if (k > 0.9 && !p.popped) { p.popped = 1; for (let i = 0; i < 7; i++) emit(p.g.position.x + rnd(0.3), 0.85, p.g.position.z + rnd(0.3), rnd(1.4), 1.6 + Math.random() * 1.2, rnd(1.4), C.mais, 0.7, 5, 0.4); } else if (k < 0.5) p.popped = 0; return [k, hopY(k, 0.6), 0, 0.12 * sin(TAU * k), 0, land(k, 0.2)]; },
    toast: k => { const j = Math.max(0, (k - 0.18) / 0.82); return [j, hopY(j, 0.8), 0.18 * sin(TAU * j), 0, 0, k < 0.18 ? 1 - sin(k / 0.18 * PI / 2) * 0.24 : j > 0.86 ? land(j, 0.2) : 1.1]; },
    lourd: (k, l, p) => { if (k === 1) { const [x, z] = back(p, 0); dust(x, z, 7); X.shake(0.012); } return [k, hopY(k, 0.36), 0.1 * sin(PI * k), 0.08 * sin(TAU * k), 0, land(k, 0.3)]; },
    verre: k => [k, hopY(k, 0.42), 0, 0.27 * sin(TAU * k), 0, land(k, 0.08)],
    roule: (k, l, p) => { if (Math.random() < 0.4) { const [x, z] = back(p, 0.36); emit(x + rnd(0.2), 0.06, z + rnd(0.2), rnd(0.3), 0.25, rnd(0.3), C.fume, 0.4, 0, 1); } return [ride(k, l), 0.014 * Math.abs(sin(3 * PI * k)), speed(p, l, k), 0, 0, 1]; },
    vapeur: (k, l, p) => { if (Math.random() < 0.5) emit(p.g.position.x + sin(p.head) * 0.2, 0.86, p.g.position.z + Math.cos(p.head) * 0.2, rnd(0.2), 0.9, rnd(0.2), C.fume, 0.9, -0.2, 0.6); return [ride(k, l), 0.03 * Math.abs(sin(TAU * k)), speed(p, l, k) * 0.7, 0.03 * sin(TAU * k), 0, 1]; },
    temps: (k, l, p) => { if (Math.random() < 0.7) { const [x, z] = back(p, 0.3); emit(x + rnd(0.3), 0.1 + Math.random() * 0.6, z + rnd(0.3), 0, 0.1, 0, C.temps, 0.55, 0, 0.5); } return [ride(k, l), 0.03 * Math.abs(sin(TAU * k)), speed(p, l, k), 0, 0, 1]; },
    toupie: (k, l) => [ride(k, l), 0.05 * air(k, l), 0.15 * Math.cos(TAU * 2 * k) * air(k, l), 0.15 * sin(TAU * 2 * k) * air(k, l), l.last ? TAU * (1 - (1 - k) * (1 - k)) : TAU * k, 1],
    vole: (k, l, p) => { const a = air(k, l); if (a > 0.15) for (let i = 0; i < 2; i++) emit(p.g.position.x - sin(p.head) * 0.12 + rnd(0.12), p.g.position.y + 0.05, p.g.position.z - Math.cos(p.head) * 0.12 + rnd(0.12), rnd(0.3), -1.2, rnd(0.3), i ? C.feu : C.braise, 0.32, 0, 0.5); return [ride(k, l), 0.85 * a, 0.42 * sin(PI * Math.min(1, a * 1.0) * 0.5) * (l.last ? a : 1), 0, 0, 1 + 0.06 * a]; },
    lune: k => [k, hopY(k, 1.15), -0.24 * sin(PI * k), 0.1 * sin(TAU * k), 0, land(k, 0.1)],
    sonne: k => [k, hopY(k, 0.3), 0, 0.15 * sin(TAU * 4 * k), 0, land(k, 0.1)],
    nage: (k, l) => { const a = air(k, l); return [k - 0.09 * sin(TAU * k), 0.34 * a + 0.09 * sin(TAU * k) * a, 0.12 * a, 0.07 * sin(TAU * k), 0, 1 + 0.17 * sin(TAU * k + 0.6) * a]; },
    dandine: (k, l) => { const s = l.n % 2 ? 1 : -1; return [k, 0.13 * sin(PI * k), 0, 0.25 * s * sin(PI * k), -0.3 * s * sin(PI * k), 1]; },
    bascule: (k, l) => { const s = l.n % 2 ? 1 : -1; return [k, 0.1 * sin(PI * k), 0, 0.36 * s * sin(PI * k), 0.7 * s * sin(PI * k), 1]; },
    claque: k => [k, hopY(k, 0.3), -0.75 * sin(PI * k) * (1 - k * 0.55), 0, 0, 1],
    glisse: (k, l) => { const a = air(k, l); return [ride(k, l), 0, -0.3 * a, 0.08 * sin(TAU * k) * a, 0, 1 + 0.05 * a]; }
  };
  return { step: (kind, k, l, p) => (PAS[kind] || PAS.saute)(k, l, p) };
};
