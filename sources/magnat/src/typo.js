// Typographie française, au moment de fabriquer le jeu : espace insécable devant ! ? : ; » et après «, dans les textes seulement.
// Ainsi, un signe de ponctuation ne se retrouve jamais seul au début d'une ligne. Lit un fichier JS sur l'entrée, le rend sur la sortie.
const path = require('path'), { parse } = require(path.join(process.env.MAGNAT_B, 'node_modules/acorn'));
const nb = '\u00a0', voir = process.argv.includes('--voir');
const fix = s => s.replace(/« (?=\S|$)/g, '«' + nb).replace(/(?<=^|[^\s:;,{}([|&]) (?=[!?:;»](?:$|[\s<.,)»…]))/g, nb);
const src = require('fs').readFileSync(0, 'utf8'), cuts = [];
(function walk(n) {
  if (!n || typeof n !== 'object') return;
  if (Array.isArray(n)) { n.forEach(walk); return; }
  if (n.type === 'Literal' && typeof n.value === 'string') cuts.push([n.start + 1, n.end - 1]);
  if (n.type === 'TemplateElement') cuts.push([n.start, n.end]);
  for (const k in n) if (k !== 'type' && k !== 'start' && k !== 'end') walk(n[k]);
})(parse(src, { ecmaVersion: 'latest', sourceType: 'script', allowReturnOutsideFunction: true }));
let out = '', at = 0, n = 0;
cuts.sort((a, b) => a[0] - b[0]).forEach(([a, b]) => { const s = src.slice(a, b), f = fix(s); if (f === s) return; n++; if (voir) console.log(f.split(nb).join('¤').replace(/\s+/g, ' ').slice(0, 230)); out += src.slice(at, a) + f; at = b; });
if (!voir) process.stdout.write(out + src.slice(at)); else console.log('---', n);
