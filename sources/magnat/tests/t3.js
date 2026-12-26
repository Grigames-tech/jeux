// parties de bots en 3D (turbo) : aucune erreur, les tours avancent, la fin s'affiche
require('./t.js')({w:560,h:360},async p=>{await p.waitForFunction(()=>M.V3.on,null,{timeout:50000});await p.evaluate(()=>{M.V3.skip=25});await p.play(3);
await p.evaluate(()=>{const s=M.App.st;s.players.forEach(q=>q.bot=true);s.opts.limit=2;s.opts.jackpot=true;M.App.speed=6;M.App.stats={}});
const t=Date.now();while(Date.now()-t<28000){await p.waitForTimeout(1500);if(await p.evaluate(()=>M.App.view.phase=='over'))break}
await p.waitForTimeout(3000);await p.waitForFunction(()=>document.querySelector('.awards'),null,{timeout:6000}).catch(()=>console.log('pas de récompenses',));console.log('soak',await p.evaluate(()=>[M.App.view.phase,M.App.view.round,M.App.st.seq,JSON.stringify(M.App.stats).slice(0,200),!!document.querySelector('.awards')]));await p.setViewportSize({width:900,height:760});await p.evaluate(()=>{M.V3.skip=1e9});await p.waitForTimeout(1500);await p.shot('o1')});
