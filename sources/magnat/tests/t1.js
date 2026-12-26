require('./t.js')({},async p=>{const t=Date.now();
await p.waitForFunction(()=>window.M.V3.on,null,{timeout:50000});console.log('prêt',Date.now()-t);await p.waitForTimeout(3000);await p.shot('h');await p.play();await p.waitForTimeout(7000);await p.shot('g');console.log(await p.evaluate(()=>{const d=M.V3._dbg();return [d.calls,d.tris,d.quality]}))});
