// partie en ligne : relais simulé entre deux pages ; l'hôte en 3D, l'invité en vue classique
const RACINE = require('path').join(__dirname, '..');
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const pages=[],ret={};
const mk=async(gfx)=>{const c=await b.newContext({viewport:{width:1000,height:640}});const p=await c.newPage();pages.push(p);p.on('pageerror',e=>console.log('ERR',e.message));
await p.exposeFunction('__pub',async(t,m,r)=>{if(r)ret[t]=m;for(const q of pages)q.evaluate(([t,m])=>window.__rx&&window.__rx(t,m),[t,m]).catch(()=>{})});
await p.goto('file://' + RACINE + '/tests/vide.html');await p.evaluate(g=>localStorage.setItem('magnat-gfx',JSON.stringify(g)),gfx);await p.goto('file://' + RACINE + '/Magnat-LeMans-Arlon.html');
await p.evaluate(()=>{const mkL=()=>{const subs=[],l={ok:true,sub:t=>subs.push(t),pub:(t,m,r)=>{__pub(t,m,!!r);return true},close(){}};window.__rx=(t,m)=>{if(subs.includes(t)&&l.onmsg)l.onmsg(t,m)};return l};M.Net.connect=async()=>mkL();M.Net.connectAny=async()=>({m:mkL(),bi:0})});return p};
const h=await mk('3d'),g=await mk('2d');await h.waitForFunction(()=>M.V3.on,null,{timeout:40000});
const clk=(p,s)=>p.evaluate(s=>document.querySelector(s).click(),s);
await h.fill('#h-name','Hote');await clk(h,'[data-act=create]');await h.waitForTimeout(600);const code=await h.evaluate(()=>M.App.code);
await g.fill('#h-name','Pote');await g.fill('#h-code',code);await clk(g,'[data-act=join]');await g.waitForTimeout(1500);
await clk(h,'[data-act=addbot]');await clk(h,'[data-act=start]');await h.waitForTimeout(3500);
await clk(g,'#panel');await g.evaluate(()=>M.App.link.pub(M.App.base+'c',JSON.stringify({cid:M.App.cid,name:'Pote',color:'#1e6fd9',text:'😂'})));await h.waitForTimeout(900);await h.screenshot({path:RACINE + '/tests/captures/on1.png'});
await h.evaluate(()=>M.App.speed=5);await g.evaluate(()=>M.App.speed=5);let n=0;const t=Date.now();while(Date.now()-t<22000){for(const p of[h,g])n+=await p.evaluate(()=>{const c=document.querySelector('#cardshow .c-ok');if(c){c.click();return 1}const x=M.App.modalKind==='deal'&&document.querySelector('[data-act=dealNo]');if(x){x.click();return 1}const b=document.querySelector('#panel .btn.big:not(:disabled)');if(b){b.click();return 1}return 0});await h.waitForTimeout(250)}
console.log('online',n,await Promise.all([h,g].map(p=>p.evaluate(()=>[M.App.mode,M.V3.on,M.App.view.round,M.App.st.seq,M.App.view.players.map(q=>q.cash).join()]))));await g.screenshot({path:RACINE + '/tests/captures/on2.png'});await b.close()})();
