require('./t.js')({w:900,h:600},async p=>{await p.waitForFunction(()=>M.V3.on,null,{timeout:40000});await p.evaluate(()=>{M.V3.skip=20});await p.play(1);await p.waitForTimeout(5000);
const ev=(f,a)=>p.evaluate(f,a);
const r=await ev(()=>{M.App.botWait=Date.now()+1e6;const c=document.querySelector('#gl'),f=(t,x,y)=>c.dispatchEvent(new PointerEvent(t,{pointerId:5,clientX:x,clientY:y,bubbles:true,pointerType:'mouse'}));const hit=document.elementFromPoint(300,300).id;
f('pointerdown',450,300);f('pointermove',520,320);f('pointermove',560,330);f('pointerup',560,330);const u={...M.V3._dbg().user};c.dispatchEvent(new WheelEvent('wheel',{deltaY:-60,cancelable:true}));const z=M.V3._dbg().user.zoom;return {hit,u,z}});console.log(JSON.stringify(r));
await ev(()=>M.V3.reset());await p.waitForTimeout(2500);
// clic sur chaque zone : on doit retrouver des cases
console.log('cases cliquées',await ev(()=>{const c=document.querySelector('#gl'),s=new Set();for(let x=60;x<880;x+=20)for(let y=130;y<450;y+=16){c.dispatchEvent(new PointerEvent('pointerdown',{pointerId:6,clientX:x,clientY:y}));c.dispatchEvent(new PointerEvent('pointerup',{pointerId:6,clientX:x,clientY:y}));if(M.App.modalKind==='deed')s.add(M.App.modalArg);document.querySelector('#modal .m-x')?.click()}return s.size}));
await ev(()=>{const i=document.createElement('input');i.type='checkbox';i.dataset.xmas='';document.body.append(i);i.click();i.click();i.remove()});await p.waitForTimeout(1500);
await ev(()=>M.App.busy=false);await ev(()=>{const b=document.createElement('button');b.dataset.act='gfx';b.dataset.g='2d';document.body.append(b);b.click();b.dataset.g='3d';window._b=b});await p.waitForTimeout(600);console.log('classique',await ev(()=>[M.V3.on,document.querySelectorAll('.pawn').length]));await ev(()=>_b.click());await p.waitForTimeout(1500);console.log('retour 3D',await ev(()=>[M.V3.on,document.querySelectorAll('.pawn').length]));
// dés : la face demandée est bien au-dessus, simulation fiable
console.log('dés',await ev(()=>{let ok=0,t=performance.now();for(let i=0;i<60;i++)if(M.V3._dbg().simulate(0))ok++;return [ok+'/60',Math.round((performance.now()-t)/60)+' ms']}))});
