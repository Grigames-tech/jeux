// mise en scène : une partie avancée, pour juger maisons, propriétaires, prison, cagnotte
const setup=`(()=>{const A=M.App,E=M.E,s=A.st;s.opts.jackpot=true;s.pot=850;const P=s.players;P.forEach((p,i)=>{p.cash=700+i*210});
[[1,0,3],[2,0,2],[37,1,5],[39,1,4],[11,2,1],[12,2,0],[14,2,0],[4,3,0],[21,3,0],[23,3,0],[24,3,0],[35,0,0],[13,1,0]].forEach(([t,o,h])=>{s.own[t].o=P[o].id;s.own[t].h=h});s.own[4].m=true;
P[0].pos=5;P[1].pos=10;P[1].jail=true;P[2].pos=16;P[3].pos=34;s.turn=P.findIndex(p=>!p.bot);s.step='roll';s.pend=null;s.round=7;A.queue=[];A.busy=false;A.gen++;A.view=JSON.parse(JSON.stringify(s));A.botWait=Date.now()+1e6;M.Mid=1;})()`;
const [,,what]=process.argv;
const run={
 desk:[{w:1000,h:640},async p=>{await p.evaluate(()=>{M.V3.skip=30});await p.waitForTimeout(500);await p.evaluate(()=>{M.V3.skip=1});await p.waitForTimeout(700);await p.evaluate(()=>{M.V3.skip=30});await p.evaluate(()=>document.querySelector('[data-act=top3]').click());await p.waitForTimeout(3500);await p.evaluate(()=>{M.V3.skip=1});await p.waitForTimeout(700);await p.evaluate(()=>{M.V3.skip=30});await p.shot('d2');}],
 phone:[{w:390,h:780,dpr:1.5,touch:true},async p=>{await p.waitForTimeout(6000);await p.shot('p1');await p.evaluate(()=>{M.V3.skip=1e9;M.V3.onPick(39)});await p.waitForTimeout(400);await p.shot('p2')}],
 roll:[{w:1100,h:720},async p=>{await p.waitForTimeout(3500);await p.keyboard.press(' ');for(let i=0;i<4;i++){await p.waitForTimeout(1800);await p.shot('r'+i)}}],
};
const [o,fn]=run[what];
require('./t.js')(o,async p=>{await p.waitForFunction(()=>M.V3.on,null,{timeout:50000});if(what=='phone'){await p.waitForTimeout(1500);await p.shot('p0')}await p.play();await p.waitForTimeout(400);await p.evaluate(setup);await p.evaluate(()=>{M.App.botWait=Date.now()+1e6;M.App.busy=false;const o=M.App;document.dispatchEvent(new Event('visibilitychange'))});await fn(p);console.log(what,await p.evaluate(()=>[M.App.busy,document.querySelector('#panel').innerText.replace(/\\n/g,'|')]))});
