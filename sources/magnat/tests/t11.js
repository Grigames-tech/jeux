// partie entière de bots en 3D (turbo) sur un plateau, jusqu'à l'écran de fin : node t11.js <plateau> [xmas=1]
const RACINE = require('path').join(__dirname, '..');
const id=process.argv[2]||'cine',X=process.argv.includes('xmas=1'),S=RACINE + '/tests/captures/';
require('./t.js')({w:560,h:360,theme:id,xmas:X},async p=>{const T=Date.now();await p.waitForFunction(()=>M.V3.on,null,{timeout:50000});await p.evaluate(()=>{M.V3.skip=25});await p.play(3);
await p.evaluate(()=>{const s=M.App.st;s.players.forEach(q=>q.bot=true);s.opts.limit=1;s.opts.jackpot=true;M.App.speed=6;M.App.stats={}});
const t=Date.now();while(Date.now()-t<26000){await p.waitForTimeout(500);if(await p.evaluate(()=>{const c=document.querySelector('#cardshow .c-ok');if(c){window.__lu=(window.__lu||0)+1;c.click()}return M.App.view.phase=='over'}))break}
const lu=await p.evaluate(()=>window.__lu||0);if(lu)console.log('carte du joueur lue :',lu);
await p.waitForTimeout(1500);await p.waitForFunction(()=>M.App.modalKind==='over',null,{timeout:25000}).catch(()=>console.log('classement jamais ouvert'));await p.waitForTimeout(300);if(!await p.evaluate(()=>!!document.querySelector('.awards')))console.log('pas de récompenses');
console.log(id,X?'noël':'',await p.evaluate(()=>JSON.stringify([M.App.view.phase,M.App.view.round,M.App.st.seq,JSON.stringify(M.App.stats).length,[...document.querySelectorAll('.aw')].map(e=>e.textContent.trim().replace(/\s+/g,' '))])));
await p.setViewportSize({width:900,height:760});await p.waitForTimeout(900);await p.screenshot({path:S+'over-'+id+'.png'});console.log(((Date.now()-T)/1000).toFixed(1)+' s')});
