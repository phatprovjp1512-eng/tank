require('../dist/engine.js');
const assert=require('node:assert/strict');
// Classic-gun sims use an unlisted character id so power-up timings stay independent of the hero gun rules.
function sim(n=2,lives=1){
 const e=new Engine(Array.from({length:n},(_,i)=>({name:'Tank'+i,bot:false,tankId:'test-classic'})),1,lives);
 const s=e.state;
 e.itemDelay=Infinity;
 s.walls=s.walls.slice(0,4);
 s.items=[];
 for(let i=0;i<180;i++)e.step(1/60);
 assert.equal(s.phase,'play');
 return e;
}
function step(e,n,controls=[]){for(let i=0;i<n;i++)e.step(1/60,controls);}
{
 const e=sim(); const s=e.state;
 Object.assign(s.players[1],{x:560,y:96});
 step(e,1,[{fire:true}]); assert.equal(s.bullets.length,1);
 step(e,100); assert.equal(s.phase,'end'); assert.equal(s.winner,0); assert.equal(s.players[0].score,1);
}
{
 const e=sim(); const s=e.state;
 Object.assign(s.players[0],{a:Math.PI});
 step(e,1,[{fire:true}]); step(e,18);
 assert.equal(s.bullets.length,1); assert(s.bullets[0].vx>0); assert(s.events.some(ev=>ev.type==='bounce'));
 step(e,22);assert.equal(s.phase,'end'); assert.equal(s.winner,1);
}
{
 const e=sim(); const s=e.state;
 Object.assign(s.players[0],{a:Math.PI});
 s.items.push({...s.players[0],type:'shield'});
 step(e,1,[{fire:true}]); assert.equal(s.players[0].power,'shield');
 step(e,36);assert.equal(s.phase,'play');assert.equal(s.bullets.length,0);assert.equal(s.players[0].power,'');
 s.items.push({...s.players[0],type:'triple'});
 step(e,1,[{fire:true}]);assert.equal(s.bullets.length,3);
}
{
 const e=sim(); const s=e.state;
 step(e,60,[{right:true}]);assert(Math.abs(s.players[0].x-227)<1e-4);
 s.items.push({...s.players[0],type:'speed'});
 step(e,1); step(e,60,[{right:true}]); assert(Math.abs(s.players[0].x-417)<1e-4);
 step(e,520,[{right:true}]);assert.equal(s.players[0].power,''); assert.equal(s.players[0].x,931);
}
{
 const e=sim(); const s=e.state;
 step(e,55*60);assert.equal(s.phase,'round');assert.equal(s.winner,-1);
 step(e,144);assert.equal(s.phase,'countdown');assert.equal(s.round,2);assert.equal(s.items.length,0);
}
{
 const e=sim(); const s=e.state;
 Object.assign(s.players[1],{x:560,y:96,a:Math.PI});
 step(e,1,[{fire:true},{fire:true}]);step(e,105);assert.equal(s.winner,-1);assert.equal(s.phase,'round');
}
// Instant normalized 8-way movement, independent aiming, joystick and local rotation.
{
 const e=sim(); const p=e.state.players[0];
 const predicted={...p};
 const controls={up:true,right:true,a:Math.PI};
 step(e,12,[controls]);
 Engine.movePlayer(predicted,controls,0.2,e.state.walls);
 assert(Math.abs(Math.hypot(p.x-96,p.y-96)-131*0.2)<1e-5);
 assert(Math.abs(predicted.x-p.x)<1e-6&&Math.abs(predicted.y-p.y)<1e-6);
 assert.equal(p.a,Math.PI);
 assert.equal(p.body,-Math.PI/4);
 step(e,1,[{left:true}]); assert.equal(p.a,Math.PI);
 step(e,1,[{up:true}]); assert.equal(p.a,-Math.PI/2);
 step(e,1,[{moveA:Math.PI/2,a:0}]); assert.equal(p.a,0); assert.equal(p.body,Math.PI/2);
 const prev=p.y;
 step(e,1,[{down:true,turn:1}]); assert(p.y>prev&&p.a>0&&p.a<0.1);
 const angle=p.a;
 step(e,1,[{left:true,turn:0}]); assert(Math.abs(p.a-angle)<1e-6);
}
// No random pickups spawn on the map by default.
{
 const e=new Engine([{name:'A'},{name:'B'}]);
 step(e,180+60*60); assert.equal(e.state.items.length,0);
}
// The pickup spawner still works when a mode opts in with maxItems.
{
 const e=new Engine([{name:'A'},{name:'B'}],5,3,{maxItems:3});
 assert.equal(e.state.items.length,0);
 step(e,180); assert(e.itemDelay>=3&&e.itemDelay<=6);
 step(e,179); assert.equal(e.state.items.length,0);
 step(e,181); assert.equal(e.state.items.length,1);
 step(e,16*60); assert.equal(e.state.items.length,3);
 assert.equal(new Set(e.state.items.map(p=>p.type)).size,3);
 step(e,10*60); assert.equal(e.state.items.length,3);
}
// Single-use beam has the same preview reflections as the damaging shot.
{
 const e=sim(3); const s=e.state;
 const [p,q,r]=s.players;
 Object.assign(p,{x:96,y:96,a:Math.PI});
 Object.assign(q,{x:300,y:96,power:'shield',powerTime:5});
 Object.assign(r,{x:500,y:420});
 s.items.push({x:p.x,y:p.y,type:'laser'});
 step(e,1); assert.equal(p.power,'laser'); assert.equal(p.powerTime,0);
 const preview=Engine.preview(p,s.walls);
 assert(preview[1].x<20&&preview[2].x>96);
 step(e,1,[{fire:true}]);
 assert.equal(s.beams.length,1); assert.equal(s.beams[0].owner,0);
 assert(s.beams[0].points.length>preview.length);
 assert(Math.abs(preview[1].x-s.beams[0].points[1].x)<1e-5);
 assert.equal(p.power,''); assert.equal(p.alive,false);
 assert.equal(q.power,''); assert.equal(q.alive,true);
 assert(s.events.some(event=>event.type==='laser'));
 step(e,20); assert.equal(s.beams.length,0);
}
// Do not waste an item by auto-firing on pickup.
{
 const e=sim(); const s=e.state; const p=s.players[0];
 step(e,1,[{fire:true}]);
 s.items.push({x:p.x,y:p.y,type:'seeker'});
 step(e,40,[{fire:true}]); assert.equal(p.power,'seeker'); assert.equal(s.missiles.length,0);
 step(e,1); step(e,1,[{fire:true}]);
 assert.equal(p.power,''); assert.equal(s.missiles.length,1);
 assert(s.events.some(event=>event.type==='seeker'));
}
// A bouncing seeker can acquire its own shooter five seconds later.
{
 const e=sim(); const s=e.state; const p=s.players[0];
 s.items.push({x:p.x,y:p.y,type:'seeker'});
 step(e,1,[{fire:true,a:Math.PI}]);
 step(e,45); const m=s.missiles[0];
 assert(Math.cos(m.a)>0);
 step(e,251); assert.equal(m.target,-1);
 Object.assign(m,{x:235,y:96});
 step(e,5); assert.equal(m.target,0); assert(s.events.some(event=>event.type==='lock'));
 step(e,75); assert(!p.alive); assert.equal(s.missiles.length,0);
}
{
 const e=sim(); const s=e.state;
 const m={x:780,y:460,owner:0,a:0,age:4.999,id:112,target:-1};
 s.missiles.push(m);
 step(e,1); assert.equal(m.target,1);
 m.age=14.995; step(e,1); assert.equal(s.missiles.length,0);
}
{
 const e=sim(); const s=e.state; const p=s.players[0];
 s.items.push({x:p.x,y:p.y,type:'rapid'});
 step(e,60,[{fire:true}]);
 assert(s.bullets.length>=7); assert.equal(p.power,'rapid'); assert(p.powerTime<=5.1);
}
{
 const e=sim(); const s=e.state; const p=s.players[0];
 s.items.push({x:p.x,y:p.y,type:'ghost'});
 step(e,1,[{fire:true,a:Math.PI}]); step(e,39);
 assert(p.alive); assert.equal(p.power,'ghost'); assert.equal(s.bullets.length,1);
 step(e,205); assert(p.alive); assert.equal(p.power,'');
}
// Default 3 lives (3 hearts): survives 2 hits, eliminated on 3rd hit, refills on next round.
// Health and armor: every hero starts at 100 health and 50 armor, bullets deal 25,
// armor soaks damage first, the 6th hit kills, and a new round refills both bars.
{
 const C=Engine.CHARACTERS;
 assert.deepEqual(Object.keys(C).sort(),['green','red']); // Kỵ Sĩ and Boss are gone
 for(const id of ['red','green']) assert.deepEqual(C[id],{hp:100,armor:50,damage:25,armorRegen:{delay:4,rate:10}});
 assert.deepEqual(Engine.statsOf('someone-new'),{hp:100,armor:50,damage:25});
 const e=new Engine([{name:'P1',bot:false,color:1,tankId:'red'},{name:'P2',bot:false,color:0,tankId:'green'}],2);
 const s=e.state;
 e.itemDelay=Infinity; s.walls=s.walls.slice(0,4); s.items=[];
 step(e,180);
 assert.equal(s.phase,'play');
 const [a,b]=s.players;
 assert.equal(a.hp,100); assert.equal(a.maxHp,100); assert.equal(a.armor,50); assert.equal(a.maxArmor,50);
 Object.assign(b,{x:220,y:96,a:Math.PI});
 const expected=[[100,25],[100,0],[75,0],[50,0],[25,0]];
 for(const [hp,armor] of expected){
  step(e,1,[{fire:true,a:0}]); step(e,35);
  assert.equal(b.hp,hp); assert.equal(b.armor,armor); assert.equal(b.alive,true);
  step(e,25); // clear hit invuln
 }
 step(e,1,[{fire:true,a:0}]); step(e,35);
 assert.equal(b.hp,0); assert.equal(b.alive,false);
 step(e,10); assert.equal(s.phase,'round'); assert.equal(a.score,1);
 step(e,150); assert.equal(s.phase,'countdown'); assert.equal(b.hp,100); assert.equal(b.armor,50);
}
// damage(): custom amounts, armor-piercing hits, one-hit-kill rule and optional armor regen.
{
 const e=new Engine([{name:'A',bot:false,tankId:'red'},{name:'B',bot:false,tankId:'green'}],5);
 const s=e.state; e.itemDelay=Infinity; step(e,180);
 const p=s.players[0];
 e.damage(0,-1,60); assert.equal(p.armor,0); assert.equal(p.hp,90); // 50 soaked, 10 through
 p.invuln=0; e.damage(0,-1,15,{pierceArmor:true}); assert.equal(p.hp,75);
 const k=new Engine([{name:'A',bot:false,tankId:'red'},{name:'B',bot:false,tankId:'green'}],5,0,{oneHitKill:true});
 step(k,180); k.damage(1,0); assert.equal(k.state.players[1].alive,false);
 // Storm damage (no attacker) is not combat: it does not reset the out-of-combat timer.
 p.calm=1; p.invuln=0; e.damage(0,-1,15,{pierceArmor:true}); assert.equal(p.calm,1);
 // A hit from a player resets it for both victim and shooter.
 const q=s.players[1]; q.calm=3; p.calm=3; p.invuln=0;
 e.damage(0,1); assert.equal(p.calm,0); assert.equal(q.calm,0);
}
// Armor regen out of combat (Nam and Nữ: 4s calm, then 10 armor per second up to max).
// Firing a shot, taking a hit or landing one stops the regen and restarts the 4s wait.
{
 const e=new Engine([{name:'A',bot:false,tankId:'red'},{name:'B',bot:false,tankId:'green'}],5);
 const s=e.state; e.itemDelay=Infinity; s.walls=s.walls.slice(0,4); s.items=[];
 step(e,180);
 const [p,q]=s.players;
 Object.assign(p,{x:96,y:96}); Object.assign(q,{x:900,y:500});
 p.armor=0; e.engage(p);
 step(e,3*60); assert.equal(p.armor,0); assert.equal(p.regen,false); // still inside the 4s wait
 step(e,60+30); assert(p.regen); assert(p.armor>4&&p.armor<6);      // 0.5s past the wait: ~5 armor
 step(e,1,[{fire:true,a:0}]); const after=p.armor;                    // firing re-enters combat
 assert.equal(p.regen,false); assert.equal(p.calm>0&&p.calm<0.1,true);
 step(e,2*60); assert.equal(p.armor,after);                            // no regen during the new wait
 s.bullets=[]; q.invuln=0; e.damage(1,0); assert.equal(p.calm,0);      // landing a hit resets it too
 step(e,4*60+5*60+30); assert.equal(p.armor,50); assert.equal(p.regen,false); // capped at max armor
 // A character without armorRegen never refills.
 const saved=Engine.CHARACTERS.red.armorRegen; delete Engine.CHARACTERS.red.armorRegen;
 p.armor=10; e.engage(p); step(e,10*60); assert.equal(p.armor,10);
 Engine.CHARACTERS.red.armorRegen=saved;
}
// Lăn Né (design doc): Q rolls 0.3s in the move direction (aim when standing still),
// bullets fly through the roller, the gun comes back full, no turning mid-roll,
// a wall stops the roll on the spot, 0.2s before the next shot, 10s cooldown.
{
 assert.deepEqual(Engine.SKILLS,{red:'roll',green:'roll'});
 assert.deepEqual(Engine.ROLL,{time:0.3,speed:320,cooldown:10,fireDelay:0.2});
 const e=new Engine([{name:'Nam',bot:false,tankId:'red'},{name:'Nu',bot:false,tankId:'green'}],5);
 const s=e.state; e.itemDelay=Infinity; s.walls=s.walls.slice(0,4); s.items=[];
 step(e,180);
 const [p,q]=s.players;
 // Standing still: rolls toward the aim, about 96px in 0.3s, then the 10s cooldown runs.
 Object.assign(p,{x:300,y:300,a:0}); Object.assign(q,{x:700,y:500});
 step(e,1,[{skill:true,a:0}]);
 assert(p.skillTime>0.27&&p.skillTime<=0.3); assert.equal(p.rollA,0); assert(p.skillCd>9.9);
 assert(s.events.some(ev=>ev.type==='skill'));
 step(e,17,[{up:true,a:Math.PI/2}]); step(e,8);      // move input cannot steer the roll
 assert.equal(p.skillTime,0);
 assert(Math.abs(p.x-396)<2,'rolled ~96px: '+p.x); assert(Math.abs(p.y-300)<1e-6);
 step(e,1,[{skill:true,a:0}]); assert.equal(p.skillTime,0); // still on cooldown
 // Moving: rolls the way you walk, not the way you aim.
 p.skillCd=0; Object.assign(p,{x:300,y:300});
 step(e,1,[{skill:true,down:true,a:0}]);
 assert(Math.abs(p.rollA-Math.PI/2)<1e-9);
 step(e,25);
 assert(Math.abs(p.y-396)<2); assert(Math.abs(p.x-300)<1e-6);
 // No shooting during the roll and for 0.2s after it.
 p.skillCd=0; s.bullets=[];
 step(e,1,[{skill:true,a:Math.PI}]);
 const fired=()=>s.bullets.filter(b=>b.owner===0).length;
 for(let f=0;f<29;f++) step(e,1,[{fire:true,a:-Math.PI/2}]); // 0.3s roll + 0.18s
 assert.equal(fired(),0,'gun blocked during the roll and the 0.2s after');
 step(e,2,[{fire:true,a:-Math.PI/2}]); assert.equal(fired(),1);
 // Bullets fly through a rolling hero, and storm damage still lands.
 s.bullets=[]; p.skillCd=0; p.invuln=0; Object.assign(p,{x:300,y:300}); Object.assign(q,{x:300,y:200});
 step(e,1,[{skill:true,a:0}]);
 assert.equal(e.damage(0,1),false); assert.equal(p.hp,100); assert.equal(p.armor,50);
 e.damage(0,-1,15,{pierceArmor:true}); assert.equal(p.hp,85);
 step(e,30);
 // Gun comes back full: 5 bullets flying, roll, and 5 more can go out.
 s.bullets=[]; p.skillCd=0; p.cooldown=0; p.invuln=q.invuln=99; Object.assign(p,{x:480,y:96}); Object.assign(q,{x:900,y:500});
 for(let f=0;f<130;f++){p.invuln=q.invuln=99;step(e,1,[{fire:true,a:Math.PI/2}]);}
 assert.equal(fired(),5);
 step(e,1,[{skill:true,a:0}]);
 assert(s.bullets.filter(b=>b.owner===0).every(b=>b.free));
 for(let f=0;f<150;f++){p.invuln=q.invuln=99;step(e,1,[{fire:true,a:Math.PI/2}]);}
 assert.equal(s.bullets.filter(b=>b.owner===0&&!b.free).length,5);
 // Walls: rolling into a wall stops the roll right there (no sliding along it),
 // and the 0.2s gun delay starts from the stop.
 s.bullets=[]; p.skillCd=0; p.cooldown=0;
 const wall=s.walls[0]; // top border
 Object.assign(p,{x:480,y:wall.y+wall.h+40});
 const before=e.serial;
 step(e,1,[{skill:true,moveA:-Math.PI/4}]);
 let f=0; while(p.skillTime>0&&f<30){step(e,1);f++;}
 assert(f<12,'roll ended early at the wall ('+f+' frames)');
 assert(Math.abs(p.y-(wall.y+wall.h+17))<1e-6,'pressed against the wall');
 const xStop=p.x; assert(xStop<480+30,'no slide along the wall: '+xStop);
 assert(s.events.some(ev=>ev.type==='bounce'&&ev.player===0&&ev.id>before),'thud at the wall');
 assert(p.cooldown<=0.2+1e-9&&p.cooldown>0.15);
 step(e,10,[{}]); assert.equal(p.x,xStop,'stays put after stopping');
 // Rolling parallel along a wall does not count as hitting it.
 p.skillCd=0; p.cooldown=0; Object.assign(p,{x:300,y:wall.y+wall.h+17});
 step(e,1,[{skill:true,moveA:0}]); step(e,25);
 assert(Math.abs(p.x-396)<2,'full roll along the wall: '+p.x);
 // A new round resets the cooldown.
 p.skillCd=7; e.state.phase='round'; e.state.time=0.01; step(e,200);
 assert.equal(s.players[0].skillCd,0);
 // Characters without a skill ignore Q.
 const k=new Engine([{name:'X',bot:false,tankId:'test-classic'},{name:'Y',bot:false}],5);
 step(k,180); step(k,1,[{skill:true}]); assert.equal(k.state.players[0].skillTime,0);
}
// Bots: roll sideways out of an incoming bullet when Lăn Né is ready, and when armor runs
// low with nobody in sight, hold still a moment so it refills (a foe in sight is still fought).
{
 let rolled=0;
 for(let t=0;t<30&&!rolled;t++){
  const e=new Engine([{name:'Bot',bot:true,tankId:'red'},{name:'P',bot:false,tankId:'green'}],5);
  const s=e.state; e.itemDelay=Infinity; s.walls=s.walls.slice(0,4); step(e,180);
  const [b,p]=s.players; Object.assign(b,{x:480,y:300}); Object.assign(p,{x:480,y:520});
  for(let f=0;f<60&&!rolled;f++){
   if(f%20===0) s.bullets.push({id:++e.serial,x:480,y:240,vx:0,vy:295,owner:1,age:0,bounces:0,life:6});
   b.invuln=99; step(e,1);
   if(b.skillTime>0) rolled++;
  }
 }
 assert(rolled>0,'bot used Lăn Né to dodge');
 const e=new Engine([{name:'Bot',bot:true,tankId:'red'},{name:'P',bot:false,tankId:'green'}],5);
 const s=e.state; e.itemDelay=Infinity; s.walls=s.walls.slice(0,4); step(e,180);
 const [b,p]=s.players;
 Object.assign(b,{x:60,y:60}); Object.assign(p,{x:900,y:520}); // out of sight (beyond 540px)
 b.armor=5; step(e,30);
 assert.equal(e.brains[0].resting,true,'bot with low armor and no foe in sight rests');
 const x0=b.x,y0=b.y; step(e,60); assert(Math.hypot(b.x-x0,b.y-y0)<1,'resting bot holds still');
 Object.assign(p,{x:200,y:60}); step(e,30);
 assert.equal(e.brains[0].resting,false,'a foe in sight ends the rest: bots still fight');
}
// Hero guns (design doc): Nam and Nữ fire 2.5 shots per second, keep at most 5 bullets
// in flight, each bullet lives 6 seconds. The gun reloads once the 5th bullet is out, or
// as soon as any bullet disappears while others still fly: no shot, however many were
// fired, until every bullet is gone and the gun is full again (5/5).
{
 const W=Engine.WEAPONS;
 assert.deepEqual(W.red,{maxInFlight:5,rate:2.5,life:6,reloadFull:true});
 assert.deepEqual(W.green,{maxInFlight:5,rate:2.5,life:6,reloadFull:true});
 const e=new Engine([{name:'Nam',bot:false,tankId:'red'},{name:'Nu',bot:false,tankId:'green'}],5);
 const s=e.state;
 e.itemDelay=Infinity; s.walls=s.walls.slice(0,4); s.items=[];
 step(e,180);
 const [nam,nu]=s.players;
 Object.assign(nam,{x:480,y:96}); Object.assign(nu,{x:480,y:440});
 const mine=()=>s.bullets.filter(b=>b.owner===0);
 // Holding fire: first shot at once, then one every 0.4s (24 frames).
 const times=[];
 for(let f=0;f<150;f++){const n=mine().length;nam.invuln=nu.invuln=99;step(e,1,[{fire:true,a:Math.PI/2}]);if(mine().length>n)times.push(f);}
 assert.equal(times.length,5,'max 5 bullets in flight');
 for(let k=1;k<5;k++) assert(Math.abs(times[k]-times[k-1]-24)<=1,'0.4s between shots');
 assert(mine().every(b=>b.life===6));
 assert.equal(nam.reloading,true,'5th bullet out starts the reload');
 // Bullets fade one by one after ~6s; while any is still flying the gun stays locked.
 const first=mine()[0];
 for(let f=0;f<400&&first.age<5.9;f++){nam.invuln=nu.invuln=99;step(e,1);}
 nam.invuln=nu.invuln=99; step(e,10); assert(!s.bullets.includes(first));
 assert(mine().length>0&&mine().length<5);
 const left=mine().length;
 nam.invuln=nu.invuln=99; step(e,1,[{fire:true,a:Math.PI/2}]);
 assert.equal(mine().length,left,'no shot mid-reload even with free slots');
 assert.equal(nam.reloading,true);
 // Once the last bullet is gone the reload ends (with a "reloaded" event) and firing works.
 const tick=e.serial;
 for(let f=0;f<200&&mine().length;f++){nam.invuln=nu.invuln=99;step(e,1);}
 assert.equal(mine().length,0); assert.equal(nam.reloading,false);
 assert(s.events.some(ev=>ev.type==='reloaded'&&ev.player===0&&ev.id>tick));
 nam.invuln=nu.invuln=99; step(e,1,[{fire:true,a:Math.PI/2}]);
 assert.equal(mine().length,1,'gun full again');
 // Fewer than 5 fired: more shots are fine until one disappears, then the gun reloads too.
 s.bullets=[]; nam.cooldown=0; nam.reloading=false;
 for(let f=0;f<60;f++){nam.invuln=nu.invuln=99;step(e,1,[{fire:f<50,a:Math.PI/2}]);}
 assert.equal(mine().length,3); assert.equal(nam.reloading,false,'no reload while all 3 still fly');
 for(let f=0;f<20;f++){nam.invuln=nu.invuln=99;step(e,1,[{fire:true,a:Math.PI/2}]);}
 assert.equal(mine().length,4,'can add a 4th before any bullet is gone');
 for(let f=0;f<500&&mine().length===4;f++){nam.invuln=nu.invuln=99;step(e,1);}
 assert.equal(mine().length,3); assert.equal(nam.reloading,true,'first bullet gone starts the reload');
 for(let f=0;f<10;f++){nam.invuln=nu.invuln=99;step(e,1,[{fire:true,a:Math.PI/2}]);}
 assert.equal(mine().length<=3,true,'no shot while reloading, even with 2 slots free');
 for(let f=0;f<300&&mine().length;f++){nam.invuln=nu.invuln=99;step(e,1,[{fire:true,a:Math.PI/2}]);}
 assert.equal(nam.reloading,false);
 nam.invuln=nu.invuln=99; step(e,1,[{fire:true,a:Math.PI/2}]);
 assert(mine().length>=1,'fires again once the gun is full');
 // A single bullet: when it is gone the gun is already full, so there is nothing to wait for.
 s.bullets=[]; nam.cooldown=0; nam.reloading=false;
 nam.invuln=nu.invuln=99; step(e,1,[{fire:true,a:Math.PI/2}]);
 for(let f=0;f<500&&mine().length;f++){nam.invuln=nu.invuln=99;step(e,1);}
 assert.equal(nam.reloading,false);
 // Lăn Né ends a reload at once: the gun comes back full.
 s.bullets=[]; nam.cooldown=0; nam.skillCd=0;
 for(let f=0;f<130;f++){nam.invuln=nu.invuln=99;step(e,1,[{fire:true,a:Math.PI/2}]);}
 assert.equal(nam.reloading,true);
 step(e,1,[{skill:true,a:0}]); assert.equal(nam.reloading,false);
 for(let f=0;f<40;f++){nam.invuln=nu.invuln=99;step(e,1,[{fire:true,a:Math.PI/2}]);}
 assert(mine().filter(b=>!b.free).length>=1,'fires right after the roll');
}
for(let i=0;i<1000;i++) {
 const e=new Engine(Array.from({length:2+i%3},(_,i)=>({name:'player'+i,bot:true})));
 const s=e.state;
 const reached = new Set([0]); for(const n of reached) for (const next of e.links[n])reached.add(next);
 assert.equal(reached.size,135);
 for(const p of [...s.players,...s.items])for(const w of s.walls)assert(p.x+17<w.x||p.x-17>w.x+w.w||p.y+17<w.y||p.y-17>w.y+w.h);
 for(const p of s.players) {
  const x=p.x+64*Math.cos(p.a),y=p.y+64*Math.sin(p.a);
  assert(e.links[Math.floor(p.x/64)+15*Math.floor(p.y/64)].includes(Math.floor(x/64)+15*Math.floor(y/64)));
 }
 assert.equal(s.items.length,0);
}
// Giant 31x21 Battle Royale maze (12 players) + shrinking safe zone.
{
 const roster12=Array.from({length:12},(_,i)=>({name:'Hero'+i,bot:false,color:i,tankId:['red','green'][i%2]}));
 for(let m=0;m<25;m++){
  const e=new Engine(roster12,1,3,{cols:31,rows:21,zone:true,maxItems:12,roundTime:120});
  const s=e.state;
  assert.equal(s.worldW,31*64); assert.equal(s.worldH,21*64);
  assert(s.zone && s.zone.r>900 && s.zone.stage===1);
  const reached=new Set([0]); for(const n of reached) for(const next of e.links[n]) reached.add(next);
  assert.equal(reached.size,31*21);
  for(const p of s.players) for(const w of s.walls) assert(p.x+17<w.x||p.x-17>w.x+w.w||p.y+17<w.y||p.y-17>w.y+w.h);
  for(const p of s.players){
   const x=p.x+64*Math.cos(p.a),y=p.y+64*Math.sin(p.a);
   assert(e.links[Math.floor(p.x/64)+31*Math.floor(p.y/64)].includes(Math.floor(x/64)+31*Math.floor(y/64)));
  }
 }
 const e=new Engine([
  {name:'Red',bot:false,color:1,tankId:'red'},
  {name:'Green',bot:false,color:0,tankId:'green'}
 ],1,3,{cols:31,rows:21,zone:true,maxItems:12,roundTime:120});
 const s=e.state;
 e.itemDelay=Infinity; s.walls=s.walls.slice(0,4);
 const startR=s.zone.r;
 step(e,180);
 assert.equal(s.phase,'play');
 assert.equal(s.items.length,5); // initial loot scattered in Battle Royale mode
 step(e,660); // 11s -> wait(10s) expires and zone shrinks
 assert.equal(s.zone.shrinking,true);
 assert(s.zone.r<startR);
 // Red stands outside the zone, Green stays inside: only Red takes the storm tick.
 s.items=[];
 Object.assign(s.players[0],{x:24,y:24});
 s.zone.x=s.worldW/2; s.zone.y=s.worldH/2; s.zone.r=260;
 Object.assign(s.players[1],{x:s.zone.x,y:s.zone.y});
 step(e,166); // ~2.75s -> storm tick at 2.6s
 assert.equal(s.players[0].hp,85); assert.equal(s.players[0].armor,50); // storm ignores armor
 assert.equal(s.players[1].hp,100);
}
// Mega 65x45 10-minute Royale maze (2,925 cells, 12 players, no random loot, 35s first zone wait).
{
 const roster12=Array.from({length:12},(_,i)=>({name:'Hero'+i,bot:false,color:i,tankId:['red','green'][i%2]}));
 const t0=Date.now();
 for(let m=0;m<10;m++){
  const e=new Engine(roster12,1,3,{mode:'royale',cols:65,rows:45,zone:true,roundTime:600});
  const s=e.state;
  assert.equal(s.mode,'royale');
  assert.equal(s.worldW,65*64); assert.equal(s.worldH,45*64);
  assert.equal(s.zone.wait,35);
  const reached=new Set([0]); for(const n of reached) for(const next of e.links[n]) reached.add(next);
  assert.equal(reached.size,65*45);
  for(const p of s.players) for(const w of s.walls) assert(p.x+17<w.x||p.x-17>w.x+w.w||p.y+17<w.y||p.y-17>w.y+w.h);
 }
 assert(Date.now()-t0<2000,'10 mega 65x45 maps should generate quickly');
 const e=new Engine(roster12,1,3,{mode:'royale',cols:65,rows:45,zone:true,roundTime:600});
 step(e,180);
 assert.equal(e.state.phase,'play');
 assert.equal(e.state.items.length,0); // no random loot on the map
 assert.equal(Math.ceil(e.state.time),600);
 step(e,60*60); assert.equal(e.state.items.length,0);
}
// Explore Dungeon mode: 27x19 maze, 5 Treasure Chests, team friendly-fire immunity, heal on chest (no power gift), win floor at 5/5 chests.
{
 const e=new Engine([
  {name:'Hero1',bot:false,color:0,tankId:'green',team:'hero'},
  {name:'Hero2',bot:false,color:1,tankId:'red',team:'hero'},
  {name:'Guard',bot:false,color:3,tankId:'red',team:'mob'}
 ],3,3,{mode:'explore',cols:27,rows:19,zone:false,chests:5,roundTime:300});
 const s=e.state;
 assert.equal(s.mode,'explore');
 assert.equal(s.chests.length,5);
 assert.equal(s.zone,undefined);
 e.itemDelay=Infinity; s.walls=s.walls.slice(0,4);
 step(e,180);
 // Friendly fire check: Hero1 shoots Hero2 -> Hero2 takes no damage.
 Object.assign(s.players[0],{x:100,y:100,a:0});
 Object.assign(s.players[1],{x:200,y:100,a:Math.PI});
 step(e,1,[{fire:true,a:0},{},{}]);
 step(e,30);
 assert.equal(s.players[1].hp,100); assert.equal(s.players[1].armor,50);
 assert.equal(s.players[2].hp,100);
 // Chest opening heals hurt hero & increments chestsOpened; opening all 5 clears the floor!
 s.players[0].hp=50;
 for(const ch of s.chests){
  Object.assign(s.players[0],{x:ch.x,y:ch.y});
  step(e,1);
 }
 assert.equal(s.chestsOpened,5);
 assert.equal(s.players[0].hp,100); // +30 per chest, capped at max health
 assert.equal(s.players[0].power,''); // chests no longer hand out powers
 step(e,10);
 assert.equal(s.phase,'round');
 assert.equal(s.players[0].score,1);
 assert.equal(s.players[1].score,1);
}
// Quick mode: faster speedMul movement on 15x9 arena.
{
 const e=new Engine([{name:'A',bot:false},{name:'B',bot:false}],5,3,{mode:'quick',cols:15,rows:9,zone:false,speedMul:1.16,roundTime:48});
 e.itemDelay=Infinity; e.state.walls=e.state.walls.slice(0,4);
 step(e,180);
 const x0=e.state.players[0].x;
 step(e,60,[{right:true}]);
 assert(e.state.players[0].x-x0>145);
}
console.log('All checks passed: 1000 compact + 25 giant + 10 mega 65x45 Royale + Explore + Quick');


