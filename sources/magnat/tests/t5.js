// règles : parties simulées sans affichage
require('./t.js')({w:800,h:500,gfx:'2d'},async p=>{for(const a of [[60,4,30],[40,3,0],[40,6,20,0,.3]])console.log(JSON.stringify(await p.evaluate(a=>M.Test.sim(...a.slice(0,3),8000,a[4]||0),a)));
// vue classique : partie jouée, menu, Espace
await p.play(1);await p.waitForTimeout(3500);await p.evaluate(()=>M.App.speed=8);let n=0;for(let i=0;i<40;i++){n+=await p.evaluate(()=>{const c=document.querySelector('.c-ok');if(c){c.click();return 0}const b=document.querySelector('#panel .btn.big:not(:disabled)');return b?1:0});await p.keyboard.press(' ');await p.waitForTimeout(150)}console.log('2d',n,await p.evaluate(()=>[M.App.view.round,M.App.st.seq]))});
