const RACINE = require('path').join(__dirname, '..');
const {chromium}=require('playwright');
module.exports=async(o,fn)=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const c=await b.newContext({viewport:{width:o.w||1280,height:o.h||800},hasTouch:!!o.touch,deviceScaleFactor:o.dpr||1});const p=await c.newPage();
p.on('pageerror',e=>console.log('ERR',e.message,(e.stack||'').slice(0,300)));p.on('console',m=>{if(['error','warning'].includes(m.type())&&!/GPU stall|GL Driver/.test(m.text()))console.log(m.type(),m.text().slice(0,300))});
// réglages de départ (vue, plateau, Noël), posés depuis une page vide du même dossier. Surtout pas avec addInitScript : écrire dans localStorage
// pendant le chargement fait perdre au navigateur de test tout le stockage au rechargement suivant, environ une fois sur trois, même sans le jeu.
await p.goto('file://' + RACINE + '/tests/vide.html');await p.evaluate(([g,t,x])=>{const d=(k,v)=>{if(v!=null)localStorage.setItem(k,JSON.stringify(v))};d('magnat-gfx',g);d('magnat-theme',t);d('magnat-xmas',x)},[o.gfx||'3d',o.theme||process.env.THEME||null,o.xmas==null?null:o.xmas]);
await p.goto('file://' + RACINE + '/Magnat-LeMans-Arlon.html');
p.shot=n=>p.screenshot({path:RACINE+'/tests/captures/'+n+'.png'});
p.play=async(n)=>{await p.fill('#h-name','Max');await p.click('[data-act=local]');for(let i=0;i<(n||3);i++)await p.click('[data-act=addbot]');await p.click('[data-act=start]')};
try{await fn(p)}catch(e){console.log('FAIL',e.message.slice(0,500))}await b.close()};
