// règles : parties simulées sur chaque plateau (argument : liste de plateaux)
const L=(process.argv[2]||'lma,cosmo,wtf,cine').split(',');
require('./t.js')({w:700,h:400,gfx:'2d'},async p=>{for(const id of L)for(const a of [[40,4,30,0],[25,3,0,0],[25,6,20,.3]]){const t=Date.now();const r=await p.evaluate(([id,a])=>{M.applyTheme(id,true);return M.Test.sim(a[0],a[1],a[2],8000,a[3])},[id,a]);console.log(id,JSON.stringify(r).slice(0,330),((Date.now()-t)/1000).toFixed(1)+' s')}});
